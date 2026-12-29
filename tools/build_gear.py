#!/usr/bin/env python3
"""Build the Build tab's tables from WoWSims Forever's item database, which comes from Blizzard's game files.

  python3 tools/build_gear.py /path/to/wowsims-forever /path/to/quest-levels.json

It needs a checkout of https://github.com/wowsims/forever (MIT licence: the page links back to it) and a file of the
level each quest opens at, {"quest id": level} (from AllTheThings' db/Camelot, https://github.com/ATTWoWAddon/AllTheThings).
It writes:
  gear-data.js          for each spec, every item that is among the best for its slot at some level, with its stats and
                        where a Horde character gets it; every elixir, scroll, flask, oil, potion and cookable food, with
                        its stats and level; and the stat weights from tools/weights.py. The page picks the best for your
                        level from it.
  tools/gear_items.json the items in it that can be sold: the refresh reads their prices, for the "buy now" upgrades.
Trinkets and totems that work by an effect can't be scored from stats, and neither can a two-hander's speed, procs and
uses (or, for a Druid, a weapon's procs), so tools/gear_sim.json holds what each added in WoWSims at the levels tested (see "How the builds were worked out" in CLAUDE.md).
tools/cooking.json is {"food's item id": recipe id}, from Blizzard's API, so the page can say which foods you can cook.
"""
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from weights import PER_POINT, WEIGHTS, score, weights  # noqa: E402

SIM, QLV = sys.argv[1], {int(k): v for k, v in json.load(open(sys.argv[2])).items()}
A = os.path.join(SIM, "assets/database/")
DB, LEFT = json.load(open(A + "db.json")), json.load(open(A + "leftover_db.json"))
ITEMS = {i["id"]: i for i in (LEFT.get("items", LEFT) if isinstance(LEFT, dict) else LEFT)}
ITEMS.update({i["id"]: i for i in DB["items"]})
ZONES = {z["id"]: z["name"] for z in DB["zones"]}
NPCS = {n["id"]: n["name"] for n in DB["npcs"]}
FACTIONS = {f["id"]: f["name"] for f in DB["factions"]}
SIMX = json.load(open(os.path.join(ROOT, "tools/gear_sim.json")))
PROF = {1: "Alchemy", 2: "Blacksmithing", 3: "Enchanting", 4: "Engineering", 5: "Herbalism", 6: "Inscription",
        8: "Leatherworking", 9: "Mining", 10: "Skinning", 11: "Tailoring"}
QUAL = {0: "P", 1: "C", 2: "U", 3: "R", 4: "E"}
STAT = {"0": "S", "1": "A", "2": "T", "3": "I", "5": "SP", "6": "SA", "7": "SF", "8": "SR", "9": "SH", "10": "SN",
        "11": "SS", "13": "P", "14": "AP", "31": "MP", "27": "ARM", "28": "ARM", "22": "DE"}
ARMOUR = {1: "HEAD", 2: "NECK", 3: "SHOULDER", 4: "BACK", 5: "CHEST", 6: "WRIST", 7: "HANDS", 8: "WAIST", 9: "LEGS",
          10: "FEET", 11: "FINGER", 12: "TRINKET"}
RAIDS = {"Hyjal Summit", "The Barrow Deeps", "Onyxia's Lair", "Molten Core", "Blackwing Lair"}
ALLIANCE = {"The League of Arathor", "Theramore Expeditionary Force", "Silverwing Sentinels", "Stormpike Guard"}
NOT_HORDE = {"The Stockade", "The Hall of Thanes"}  # inside Stormwind and Ironforge
STANDING = {5: "Friendly", 6: "Honored", 7: "Revered", 8: "Exalted"}
VENDOR = {"Kelm Hargunth": "Warsong Gulch supply officer, the Barrens", "Rutherford Twing": "Arathi Basin supply officer, Arathi Highlands",
          "Creeg Bothunk": "Darkspear Raiders supply officer, the Barrens"}
SPECS = {"enh": ("Shaman", 28), "resto": ("Shaman", 28), "aff": ("Warlock", 10), "demo": ("Warlock", 28),
         "cat": ("Druid", 10), "bear": ("Druid", 28)}
OWN = {"Shaman": ("Alchemy", "Herbalism"), "Warlock": ("Tailoring", "Enchanting"), "Druid": ()}  # the Druid's professions aren't known yet
CLASS_ID = {"Shaman": 7, "Warlock": 9, "Druid": 11}
# What each class can wear and wield, by the database's numbers: armour (0 none, 1 cloth, 2 leather, 3 mail), two-handers and
# one-handers (1 axe, 2 dagger, 3 fist, 4 mace, 8 staff, 9 sword), and what goes in the ranged slot (5 wand, 6 idol, 8 totem).
WEAR = {"Shaman": ((0, 1, 2, 3), (1, 4, 8), (1, 2, 3, 4), 8), "Warlock": ((0, 1), (8,), (2, 9), 5), "Druid": ((0, 1, 2), (4, 8), (2, 3, 4), 6)}


def opts(i):
    return (i.get("scalingOptions") or {}).get("0") or {}


def stats(i):
    """Stats in the page's codes: SP counts for damage and healing, H is healing on top, ratings are percentages."""
    s, out = opts(i).get("stats") or {}, {}
    for k, v in s.items():
        if k in STAT:
            out[STAT[k]] = out.get(STAT[k], 0) + v
    if s.get("4", 0) > s.get("5", 0):
        out["H"] = s["4"] - s.get("5", 0)
    for k, code, per in (("17", "HR", 10), ("18", "CR", 14), ("19", "HA", 10), ("21", "EX", 10), ("25", "DO", 12)):
        if s.get(k):
            out[code] = round(s[k] / per, 1)
    return {k: v for k, v in out.items() if v}


def dps(i):
    o = opts(i)
    return round((o.get("weaponDamageMin", 0) + o.get("weaponDamageMax", 0)) / 2 / i["weaponSpeed"], 1) if i.get("weaponSpeed") else 0


def req(i):
    if (i.get("reqLvl") or 0) > 1:
        return i["reqLvl"]
    q = [QLV[s["quest"]["id"]] for s in i.get("sources") or []
         if "quest" in s and s["quest"].get("faction") != 1 and s["quest"].get("id") in QLV]
    if q:  # a quest can open well before you can finish it: its reward's item level says roughly when
        return max(1, min(q), (opts(i).get("ilvl") or 7) - 7)
    kinds = {next(iter(s)) for s in i.get("sources") or []}
    return max(1, (opts(i).get("ilvl") or 6) - 5) if kinds & {"soldBy", "rep", "quest"} else 99


# Ordinary creatures the database names for items that really drop anywhere in the world.
ANYONE = {"Shore Crawler", "Cinderscale Warrior", "Jaedenar Hunter", "Redridge Basher", "Stormhide"}


def sources(i, cls):
    """Where a Horde character gets it, as short text, best way first; None for places it can't use."""
    out = []
    for s in i.get("sources") or []:
        k = next(iter(s))
        v = s[k] if isinstance(s[k], dict) else {}
        zone = ZONES.get(v.get("zoneId")) or ""
        if k == "drop":
            who = NPCS.get(v.get("npcId")) or v.get("otherName") or ""
            if zone in RAIDS or zone in NOT_HORDE:
                continue
            if who == "World Drop" or who in ANYONE or not zone:
                out.append((2, "World drop: watch the Auction House"))
            elif who in ("Trash", "Multiple NPCs", ""):
                out.append((1, zone + ": ordinary enemies"))
            else:
                out.append((0, who + ", " + zone))
        elif k == "quest" and v.get("faction") != 1:
            out.append((0, "Quest: " + (v.get("name") or "?") + (" (" + zone + ")" if zone else "")))
        elif k == "crafted":
            p = PROF.get(v.get("profession"), "")
            if i.get("bindType") == 1 and p not in OWN[cls]:
                continue  # binds to its maker, and you don't have the profession
            out.append((1, "Made with " + p + ("" if i.get("bindType") == 1 or p in OWN[cls] else ": buy it")))
        elif k == "soldBy" and v.get("faction") != 1:
            n = v.get("npcName") or "a vendor"
            out.append((1, "Sold by " + (VENDOR[n] if n in VENDOR else n + (", " + zone if zone else ""))))
        elif k == "rep":
            f = FACTIONS.get(v.get("repFactionId")) or ""
            if f and f not in ALLIANCE:
                out.append((1, STANDING.get(v.get("repLevel"), "Reputation") + " with " + f))
    out.sort(key=lambda x: x[0])
    seen, txt = set(), []
    for _, t in out:
        if t not in seen:
            seen.add(t)
            txt.append(t)
    return txt


# ---------- What to eat and drink ----------
KIT_STAT = {0: "S", 1: "A", 2: "T", 3: "I", 4: "H", 5: "SD", 7: "SF", 10: "SN", 11: "SS", 13: "P", 14: "AP", 29: "HP", 31: "MP", 37: "PD", 38: "ARM"}
KIT_KIND = {11: "e", 4: "s", 2: "k", 3: "f", 6: "o", 1: "p"}  # elixir, scroll, flask, food, weapon oil, potion


def tip_text(x):
    """A tooltip's text, with the numbers at their base values."""
    if isinstance(x, str):
        return x
    if isinstance(x, list):
        return "".join(tip_text(y) for y in x)
    n = x.get("n") if isinstance(x, dict) else None
    if isinstance(n, dict):
        n = (n.get("fx") or {}).get("b", "?")
    return str(n if n is not None else "")


def minutes(t):
    """How long an effect lasts, from its tooltip: "for 1 hour", "Lasts 2 min", "for 15 min"."""
    m = re.findall(r"(?:for|Lasts)(?: for)? (\d+(?:\.\d+)?) (hour|hr|min|sec)", t)
    return round(float(m[-1][0]) * {"hour": 60, "hr": 60, "min": 1, "sec": 1 / 60}[m[-1][1]], 1) if m else 0


def kit():
    """[id, name, level, kind, stats, minutes, cooking recipe] for each thing worth eating, drinking or using.
    Stats in the page's codes, plus SD (spell damage, not healing), PD (damage on every hit), HP, and for potions HEAL and
    MANA (the average restored). Kinds are KIT_KIND's, with potions split into h (health), m (mana) and p (a short boost)."""
    tips = json.load(open(A + "tooltips.json"))
    cook = {int(k): v for k, v in json.load(open(os.path.join(ROOT, "tools/cooking.json"))).items()}
    out = []
    for c in DB["consumables"]:
        k, name = KIT_KIND.get(c.get("type")), c["name"]
        if not k or c.get("classAllowlist") or BAD.search(name) or re.search(r"Draught|Perishable|Restored|Expiring|Combat |Moonshine|Stout", name):
            continue
        effect = (c.get("itemEffects") or [{}])[0].get("buffId")
        t = tip_text((tips["spells"].get(str(effect)) or {}).get("d", ""))
        st = {KIT_STAT[i]: int(v) for i, v in enumerate(c["unitStats"]["stats"]) if v and i in KIT_STAT}
        if k in "ef" and (m := re.search(r"crit\w*(?: \w+)* by (\d)%|(\d)% Critical Strike", t)):
            st["CR"] = int(m.group(1) or m.group(2))
        if k == "o" and (m := re.search(r"spell damage and healing by up to (\d+)", t)):
            st["SP"] = int(m.group(1))
        if k == "o" and (m := re.search(r"restores (\d+) mana to the caster every 5 seconds and increases healing(?: done)? by up to (\d+)", t)):
            st.update(MP=int(m.group(1)), H=int(m.group(2)))
        if k == "p" and (m := re.fullmatch(r"Restores (\d+) to (\d+) (health|mana)\.", t)):
            k = "h" if m.group(3) == "health" else "m"
            st["HEAL" if k == "h" else "MANA"] = (int(m.group(1)) + int(m.group(2)) + 1) // 2
        if not st or (k == "s" and not set(st) - {"T", "ARM"}) or (k == "p" and not set(st) & {"AP", "SD", "H"}) or (k == "f" and c["id"] not in cook):
            continue  # nothing to count, a scroll whose price we don't read, a potion for another class, or food you can't cook
        lvl = (tips["items"].get(str(c["id"])) or {}).get("r") or 1
        out.append([c["id"], name, lvl, k, st, minutes(t)] + ([cook[c["id"]]] if k == "f" else []))
    return sorted(out, key=lambda r: (r[3], r[2], r[0]))


BAD = re.compile(r"\b(Test|QA|Deprecated|Monster|OLD|Unused|zzOLD)\b")


def slot_for(i, cls):
    """Which slot it fills for this class, or None when the class can't use it."""
    t = i.get("type")
    c = i.get("classAllowlist") or []
    if BAD.search(i["name"]) or (c and CLASS_ID[cls] not in c) or (i.get("phase") or 1) > 1:
        return None
    armour, two, one, ranged = WEAR[cls]
    if t in ARMOUR:
        a = i.get("armorType") or 0
        if t not in (2, 4, 11, 12) and a not in armour:
            return None
        return ARMOUR[t]
    if t == 13:
        w, h = i.get("weaponType"), i.get("handType")
        if h == 4:
            return "TWO" if w in two else None
        if h == 3:
            return "OFF_HAND" if w == 5 or (w == 7 and cls == "Shaman") else None
        return "MAIN" if w in one else None
    if t == 14:
        return "RANGED" if i.get("rangedWeaponType") == ranged else None
    return None


def row_score(i, spec, lvl, slot):
    s, x = dict(stats(i)), SIMX.get(spec, {}).get(str(i["id"]))
    if i.get("weaponSpeed"):
        s["WD" if slot == "RANGED" else "DPS"] = dps(i)
        if slot == "TWO":
            s["SPD"] = i["weaponSpeed"]
    w = weights(spec, lvl)
    if x:  # tested in the simulator, stats and all: only Stamina is missing from that
        return x + s.get("T", 0) * w.get("T", 0)
    more = SIMX.get(spec + "Weapons", {}).get(str(i["id"]), 0) if slot in ("TWO", "MAIN") else 0
    return score(s, w) + more


def main():
    items, pool = {}, {}
    for spec, (cls, first) in SPECS.items():
        by = {}
        for i in ITEMS.values():
            slot = slot_for(i, cls)
            if spec in ("enh", "cat", "bear") and slot in ("MAIN", "OFF_HAND"):
                continue  # Windfury Weapon wants a two-hander, and in a form one always beats a one-hander with an off hand
            r = req(i) if slot else 99
            if r > 60:
                continue
            src = sources(i, cls)
            if src:
                by.setdefault(slot, []).append((r, i, src))
        pool[spec] = {}
        for slot, rows in by.items():
            keep = set()
            for lvl in range(first, 61):
                ok = [(row_score(i, spec, lvl, slot), i["id"]) for r, i, _ in rows
                      if r <= lvl and not (cls == "Shaman" and i.get("armorType") == 3 and lvl < 40)]
                ok = sorted([x for x in ok if x[0] > 0.3], reverse=True)
                # the best few of any kind, and the best you can go and get (not a lucky world drop)
                keep |= {x[1] for x in ok[:5]}
                sure = [x[1] for x in ok if not next(s for r, i, s in rows if i["id"] == x[1])[0].startswith("World drop")]
                keep |= set(sure[:3])
            pool[spec][slot] = sorted(keep)
            for r, i, src in rows:
                if i["id"] in keep:
                    s = stats(i)
                    s = {k: (round(v, 1) if v % 1 else int(v)) for k, v in s.items()}
                    row = [i["name"], QUAL.get(i.get("quality"), "C"), r, s, src[:2], 0 if i.get("bindType") == 1 else 1]
                    if i.get("weaponSpeed"):
                        row += [dps(i), i["weaponSpeed"]]
                    elif i.get("armorType") == 3:
                        row += [0, 0, 3]
                    items[i["id"]] = row
    x = {sp: {k: v for k, v in SIMX.get(sp, {}).items() if int(k) in items} for sp in SPECS}
    out = {"v": 1, "made": SIMX.get("made"), "build": SIMX.get("build"),
           "w": WEIGHTS, "pct": PER_POINT, "x": x,
           "xr": {sp: {k: v for k, v in SIMX.get(sp + "Weapons", {}).items() if sp == "enh" or int(k) in items} for sp in SPECS if sp + "Weapons" in SIMX}, "items": items, "pool": pool, "kit": kit()}
    txt = ("/* The best gear by slot and level, and what to eat and drink, for the Build tab. Made by tools/build_gear.py from WoWSims Forever's item database\n"
           "   (https://github.com/wowsims/forever, MIT), which is read from Blizzard's game files. Don't edit by hand. */\n"
           "window.WOWF_GEAR = " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n")
    open(os.path.join(ROOT, "gear-data.js"), "w", encoding="utf-8").write(txt)
    print("gear-data.js: %d items, %d to eat, drink or use, %d KB" % (len(items), len(out["kit"]), len(txt) // 1024))
    for sp in SPECS:
        print("  ", sp, {k: len(v) for k, v in pool[sp].items()})

    sell = sorted(k for k, r in items.items() if r[5])
    json.dump(sell, open(os.path.join(ROOT, "tools/gear_items.json"), "w"), separators=(",", ":"))
    print("tools/gear_items.json: %d items" % len(sell))


if __name__ == "__main__":
    main()
