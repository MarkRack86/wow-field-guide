#!/usr/bin/env python3
"""Read game data from Blizzard's API for building the app's tables: professions and their recipes, items, and a
character's public summary. It changes nothing: it only prints, one tagged JSON line per thing.

Run by the "Look up game data" workflow (.github/workflows/game-data.yml), which has the Blizzard keys.
Its inputs arrive as environment variables:
  PROFS  profession names or ids, separated by commas (e.g. "Tailoring,Enchanting"): every recipe with its
         reagents and what it makes. Prints PROF, TIER and RECIPE lines.
  ITEMS  item ids, separated by spaces or commas. Prints ITEM lines.
  QUESTS  quest ids: their titles, areas and levels (QUEST lines).
  SPELLS, CREATURES  spell or creature ids: their names (SPELL and CREATURE lines).
  CHARS  characters as name-surname, separated by commas (e.g. "Dexxis-Keltorra"). Prints a CHAR line with the
         public summary (level, race, class, faction, professions and skill, talent points per tree), or CHAR-MISSING.
  PATHS  raw API paths for exploring, separated by spaces, each as namespace:path
         (e.g. "static:/data/wow/profession/index"). Prints RAW lines (cut at 4,000 characters).
  WATCH  minutes to watch for the next Auction House snapshot. Asks for the headers alone every 15 seconds and prints a
         CLOCK line when anything changes: the time, how each way of asking answered, and when the snapshot was taken.
It never prints the keys or the token.
"""
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, ROOT)
import refresh  # noqa: E402  (token(), curl(), API)

STATIC, PROFILE = "static-forever-eu", "profile-forever-eu"


def fetch(tok, path, ns):
    sep = "&" if "?" in path else "?"
    url = refresh.API + path + sep + "namespace=" + ns + "&locale=en_GB"
    code = "?"
    for _ in range(3):
        try:
            out = refresh.curl(["-H", "Authorization: Bearer " + tok, "-w", "\n%{http_code}", url], 30)
        except RuntimeError as e:
            code = "error " + str(e)[:60]
            continue
        body, code = out.rsplit("\n", 1)
        if code == "200":
            return code, json.loads(body)
        if code == "404":
            break
    return code, None


def text(v):
    if isinstance(v, dict):
        if "name" in v:
            return text(v["name"])
        return v.get("en_GB") or v.get("en_US") or next((x for x in v.values() if isinstance(x, str)), "")
    return v if isinstance(v, str) else ""


def out(tag, obj):
    print(tag + " " + json.dumps(obj, separators=(",", ":"), ensure_ascii=False), flush=True)


def ref_id(v):
    return (v or {}).get("id") if isinstance(v, dict) else None


def recipe_row(d, prof, tier, cat):
    """What the app needs from a recipe, plus every other top-level key's name so a new field gets noticed."""
    q = d.get("crafted_quantity") or {}
    made = d.get("crafted_item") or d.get("horde_crafted_item") or d.get("alliance_crafted_item")
    return {
        "id": d.get("id"), "name": text(d.get("name")), "prof": prof, "tier": tier, "cat": cat,
        "item": ref_id(made), "item_name": text(made) if made else "",
        "qty": q.get("value") or q.get("minimum") or 1, "qmax": q.get("maximum"),
        "reagents": [[ref_id(r.get("reagent")), r.get("quantity"), text(r.get("reagent"))] for r in d.get("reagents") or []],
        "desc": text(d.get("description"))[:200],
        "rank": d.get("rank"),
        "keys": sorted(k for k in d.keys() if k not in ("_links", "id", "name", "media", "crafted_item", "reagents",
                                                       "crafted_quantity", "description", "rank")),
    }


def item_row(d):
    pv = d.get("preview_item") or {}
    stats = [[(s.get("type") or {}).get("type"), s.get("value")] for s in pv.get("stats") or []]
    spells = [text((s.get("spell") or {})) + ": " + (s.get("description") or "")[:160] for s in pv.get("spells") or []]
    need = pv.get("requirements") or {}
    return {
        "id": d.get("id"), "name": text(d.get("name")), "q": (d.get("quality") or {}).get("type"),
        "cls": text(d.get("item_class")), "sub": text(d.get("item_subclass")), "inv": (d.get("inventory_type") or {}).get("type"),
        "bind": (pv.get("binding") or {}).get("type"), "stack": d.get("max_count") if d.get("is_stackable") else 1,
        "lvl": d.get("level"), "req": d.get("required_level"), "sell": d.get("sell_price"), "buy": d.get("purchase_price"),
        "armor": ((pv.get("armor") or {}).get("value")), "stats": stats, "spells": spells,
        "dps": ((pv.get("weapon") or {}).get("dps") or {}).get("value"),
        "spd": ((pv.get("weapon") or {}).get("attack_speed") or {}).get("value"),
        "for": [text(x) for x in ((need.get("playable_classes") or {}).get("links") or [])],
        "need": sorted(k for k in need if k not in ("level", "playable_classes")),
        "uniq": bool(pv.get("unique_equipped")), "set": text((pv.get("set") or {}).get("item_set") or {}) if pv.get("set") else "",
    }


def watch(tok, minutes):
    """When does a new snapshot come out? Asks two light ways: the headers alone (HEAD), and "only if it's newer" (If-Modified-Since)."""
    url = refresh.API + "/data/wow/ruleset/%d/auctions/%d/commodities?namespace=dynamic-forever-eu&locale=en_GB" % (refresh.RULESET, refresh.DEFAULT_HOUSE)
    auth, hf, seen, lm = ["-H", "Authorization: Bearer " + tok], "/tmp/wowf_watch.txt", None, None
    end = time.time() + 60 * min(25, float(minutes))
    while time.time() < end:
        row = []
        for how in (["-I"], ["-H", "If-Modified-Since: " + lm] if lm else []):
            open(hf, "w").close()
            t0 = time.time()
            try:
                code = refresh.curl(auth + how + ["-D", hf, "-o", "/dev/null", "-w", "%{http_code} %{size_download}", url], 60)
            except RuntimeError as e:
                code = "error " + str(e)[:60]
            row.append((code, refresh.last_modified(hf), round(time.time() - t0, 1)))
        now = [(r[0].split(" ")[0], r[1]) for r in row]
        if now != seen:
            out("CLOCK", {"at": time.strftime("%H:%M:%S", time.gmtime()), "head": row[0], "newer": row[1]})
            seen = now
        lm = lm or row[0][1] or row[1][1]
        time.sleep(15)
    out("CLOCK", {"at": time.strftime("%H:%M:%S", time.gmtime()), "done": True})


def main():
    tok = refresh.token()
    if os.environ.get("WATCH", "").strip():
        watch(tok, os.environ["WATCH"])
    pool = ThreadPoolExecutor(max_workers=8)

    for spec in os.environ.get("PATHS", "").split():
        ns, _, path = spec.partition(":")
        ns = {"static": STATIC, "profile": PROFILE, "dynamic": "dynamic-forever-eu"}.get(ns, ns)
        code, d = fetch(tok, path, ns)
        print("RAW %s %s %s %s" % (ns, path, code, json.dumps(d, separators=(",", ":"), ensure_ascii=False)[:4000] if d else ""), flush=True)

    profs = [p.strip() for p in os.environ.get("PROFS", "").split(",") if p.strip()]
    if profs:
        code, idx = fetch(tok, "/data/wow/profession/index", STATIC)
        print("profession index: %s" % code, flush=True)
        known = {text(p.get("name")).lower(): p.get("id") for p in (idx or {}).get("professions") or []}
        out("PROFS", {k: v for k, v in sorted(known.items())})
        for p in profs:
            pid = int(p) if p.isdigit() else known.get(p.lower())
            if not pid:
                print("no profession %r" % p, flush=True)
                continue
            code, pd = fetch(tok, "/data/wow/profession/%d" % pid, STATIC)
            tiers = (pd or {}).get("skill_tiers") or []
            out("PROF", {"id": pid, "name": text((pd or {}).get("name")), "code": code, "type": ((pd or {}).get("type") or {}).get("type"),
                         "tiers": [[t.get("id"), text(t.get("name"))] for t in tiers],
                         "keys": sorted((pd or {}).keys())})
            for t in tiers:
                code, td = fetch(tok, "/data/wow/profession/%d/skill-tier/%d" % (pid, t.get("id")), STATIC)
                cats = (td or {}).get("categories") or []
                out("TIER", {"prof": pid, "id": t.get("id"), "name": text((td or {}).get("name")), "code": code,
                             "min": (td or {}).get("minimum_skill_level"), "max": (td or {}).get("maximum_skill_level"),
                             "cats": [[text(c.get("name")), len(c.get("recipes") or [])] for c in cats],
                             "keys": sorted((td or {}).keys())})
                jobs = [(text(c.get("name")), r.get("id")) for c in cats for r in c.get("recipes") or []]
                res = pool.map(lambda j: fetch(tok, "/data/wow/recipe/%d" % j[1], STATIC), jobs)
                for (cat, rid), (code, rd) in zip(jobs, res):
                    if rd:
                        out("RECIPE", recipe_row(rd, pid, t.get("id"), cat))
                    else:
                        out("RECIPE-MISSING", {"id": rid, "code": code, "prof": pid, "cat": cat})

    ids = [int(x) for x in re.split(r"[\s,]+", os.environ.get("ITEMS", "")) if x.isdigit()]
    if ids:
        for i, (code, d) in zip(ids, pool.map(lambda i: fetch(tok, "/data/wow/item/%d" % i, STATIC), ids)):
            if d:
                out("ITEM", item_row(d))
            else:
                out("ITEM-MISSING", {"id": i, "code": code})

    ids = [int(x) for x in re.split(r"[\s,]+", os.environ.get("QUESTS", "")) if x.isdigit()]
    for i, (code, d) in zip(ids, pool.map(lambda i: fetch(tok, "/data/wow/quest/%d" % i, STATIC), ids)):
        if d:
            rq = d.get("requirements") or {}
            out("QUEST", {"id": i, "title": text(d.get("title")), "area": text(d.get("area")), "min": rq.get("min_character_level"),
                          "faction": text(rq.get("faction"))})
        else:
            out("QUEST-MISSING", {"id": i, "code": code})

    for env, path, tag in (("SPELLS", "/data/wow/spell/%d", "SPELL"), ("CREATURES", "/data/wow/creature/%d", "CREATURE")):
        ids = [int(x) for x in re.split(r"[\s,]+", os.environ.get(env, "")) if x.isdigit()]
        for i, (code, d) in zip(ids, pool.map(lambda i: fetch(tok, path % i, STATIC), ids)):
            if d:
                out(tag, {"id": i, "name": text(d.get("name")), "desc": text(d.get("description"))[:200],
                          "type": text(d.get("type")), "family": text(d.get("family"))})
            else:
                out(tag + "-MISSING", {"id": i, "code": code})

    for c in [x.strip() for x in os.environ.get("CHARS", "").split(",") if x.strip()]:
        slug = "/profile/wow/character/" + c.lower()
        code, p = fetch(tok, slug, PROFILE)
        if not p:
            out("CHAR-MISSING", {"who": c, "code": code})
            continue
        _, pr = fetch(tok, slug + "/professions", PROFILE)
        _, sp = fetch(tok, slug + "/specializations", PROFILE)
        profs_out = []
        for grp in ("primaries", "secondaries"):
            for x in (pr or {}).get(grp, []) or []:
                for t in x.get("tiers", []) or [x]:
                    if t.get("skill_points") is not None:
                        profs_out.append([text(x.get("profession")), t.get("skill_points"), t.get("max_skill_points")])
        trees = []
        for g in (sp or {}).get("specialization_groups", []) or []:
            if g.get("is_active"):
                trees = [[s.get("specialization_name"), s.get("spent_points")] for s in g.get("specializations", []) or []]
        out("CHAR", {"who": c, "name": p.get("name"), "surname": p.get("surname"), "level": p.get("level"),
                     "race": text(p.get("race")), "cls": text(p.get("character_class")), "faction": text(p.get("faction")),
                     "ruleset": text(p.get("ruleset")), "profs": profs_out, "talents": trees})


if __name__ == "__main__":
    main()
