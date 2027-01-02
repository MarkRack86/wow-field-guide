#!/usr/bin/env python3
"""Build data/latest.json, the one file the page loads.

It holds the last 60 days of prices, the last day of hourly reads, the character, the last 24 sell-speed samples (a
day of hourly reads) and each item's usual daily range, as {"v": 1, "built": "<UTC time>", "docs": {"prices/2026-11-09": {...}, "char/current": {...}, ...}}.
Each key is the path of a file under data/, but for the ones made here. "char/roster" is the list the character switch shows.
"hourly/recent" is {"at": newest snapshot, "t": [snapshot times, oldest first], "b": {"<item id>": [price at each, or null]}},
the price being what the cheapest 20 cost each. "range/recent" is {"days": n, "m": {"<item id>": [target, high, low]}}: the
price the cheapest listing reached on nine of the last ten days or so (the 10th percentile of the last seven full days'
highs), and the usual day's high and low. The Trader tab sells at the target: see "The Trader's rules" in CLAUDE.md.
"range/days" is {"d": [days, oldest first], "m": {"<item id>": [low, high, low, high, ...]}}: each day's range, with null for a
day without a price, for the items that could be worth a trade: cheap enough today, or made by a recipe or sold by a vendor and
selling every day. The Trader's charts are drawn from it.

Usage: python3 tools/build_latest.py [repo folder]
"""
import datetime
import glob
import json
import os
import re
import sys

PRICE_DAYS, SPEED_SAMPLES, HOURLY_SPAN = 60, 24, datetime.timedelta(hours=24, minutes=30)


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(text)
    os.replace(tmp, path)


def compact(obj):
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=False)


def pretty(obj, ind=0):
    """JSON with one entry per line wherever a line would be long, so files read well on GitHub."""
    sp = "  " * ind
    if isinstance(obj, dict) and obj and len(compact(obj)) > 90:
        rows = [sp + "  " + json.dumps(k, ensure_ascii=False) + ": " + pretty(v, ind + 1) for k, v in obj.items()]
        return "{\n" + ",\n".join(rows) + "\n" + sp + "}"
    if isinstance(obj, list) and obj and len(compact(obj)) > 90:
        return "[\n" + ",\n".join(sp + "  " + pretty(x, ind + 1) for x in obj) + "\n" + sp + "]"
    return compact(obj)


def save_pretty(path, obj):
    text = pretty(obj) + "\n"
    assert json.loads(text) == obj
    write(path, text)


def when(text):
    try:
        return datetime.datetime.fromisoformat(str(text).replace("Z", "+00:00"))
    except ValueError:
        return None


def hourly(root):
    """Each item's price at every hourly read in about the last day, for the hourly line in the herb look-up."""
    reads = []
    for path in glob.glob(os.path.join(root, "data", "hourly", "*.json")):
        d = load(path)
        t = when(d.get("snap") or d.get("at"))
        if t and isinstance(d.get("m"), dict):
            reads.append((t, d["m"]))
    if not reads:
        return None
    reads.sort(key=lambda r: r[0])
    reads = [r for r in reads if r[0] >= reads[-1][0] - HOURLY_SPAN]
    ids = sorted({k for _, m in reads for k in m}, key=lambda k: int(k) if k.isdigit() else 0)
    b = {k: [m[k][3] if isinstance(m.get(k), list) and len(m[k]) > 3 else None for _, m in reads] for k in ids}
    stamp = [t.strftime("%Y-%m-%dT%H:%M:%SZ") for t, _ in reads]
    return {"at": stamp[-1], "t": stamp, "b": {k: v for k, v in b.items() if any(x is not None for x in v)}}


def quantile(v, q):
    v = sorted(v)
    k = (len(v) - 1) * q
    i = int(k)
    return v[i] + (v[min(i + 1, len(v) - 1)] - v[i]) * (k - i)


def ranges(root):
    """The price each item's cheapest listing reached on most of the last seven full days, and its usual high and low."""
    files = [load(p) for p in sorted(glob.glob(os.path.join(root, "data", "range", "*.json")))]
    today = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    files = [f for f in files if f.get("d", "") < today and f.get("n", 0) >= 12][-7:]
    out = {}
    for k in {k for f in files for k in f["m"]}:
        v = [f["m"][k] for f in files if k in f["m"]]
        if len(v) >= 5:
            out[k] = [int(quantile([x[1] for x in v], .1)), int(quantile([x[1] for x in v], .5)), int(quantile([x[0] for x in v], .5))]
    return {"days": len(files), "m": {k: out[k] for k in sorted(out, key=int)}} if out else None


def made_or_sold(root, docs):
    """What the recipes in market.js make and what vendors sell, when ten or more sold in the samples kept. Never worth stopping
    the refresh for: without it, those charts show a dot for each day instead of a bar."""
    try:
        with open(os.path.join(root, "market.js"), encoding="utf-8") as f:
            js = f.read()
        rx, shop = (json.loads(re.search(r"\n  var %s = (\{.*\});\n" % name, js).group(1)) for name in ("RX", "VBUY"))
        ids, sold = {str(r[2]) for r in rx.values()} | set(shop), {}
        for d in (v for k, v in docs.items() if k.startswith("speed/")):
            for k, n in d["u"].items():
                sold[k] = sold.get(k, 0) + n
        return {k for k in ids if sold.get(k, 0) >= 10}
    except Exception as e:  # noqa: BLE001
        print("No list of crafts and vendor goods: %s" % type(e).__name__)
        return set()


def range_days(root, recent, today, also=()):
    """Each day's range for the items whose target is well above today's price, and for those in also: the ones the Trader may show."""
    files = [load(p) for p in sorted(glob.glob(os.path.join(root, "data", "range", "*.json")))]
    price = {k: v[3] if isinstance(v, list) and len(v) > 3 else None for k, v in ((today or {}).get("m") or {}).items()}
    pick = [k for k, v in ((recent or {}).get("m") or {}).items() if price.get(k) and (v[0] * .95 / price[k] >= 1.1 or k in also)]
    if not files or not pick:
        return None
    return {"d": [f["d"] for f in files], "m": {k: [x for f in files for x in (f["m"].get(k) or [None, None])] for k in pick}}


def build(root):
    docs = {}
    for path in sorted(glob.glob(os.path.join(root, "data", "prices", "*.json")))[-PRICE_DAYS:]:
        docs["prices/" + os.path.basename(path)[:-5]] = load(path)
    recent = hourly(root)
    if recent:
        docs["hourly/recent"] = recent
    for path in sorted(glob.glob(os.path.join(root, "data", "speed", "*.json")))[-SPEED_SAMPLES:]:
        docs["speed/" + os.path.basename(path)[:-5]] = load(path)
    recent = ranges(root)
    if recent:
        docs["range/recent"] = recent
        newest = max((k for k in docs if k.startswith("prices/")), default="")
        days = range_days(root, recent, docs.get(newest), made_or_sold(root, docs))
        if days:
            docs["range/days"] = days
    for name in ("book", "gear"):
        path = os.path.join(root, "data", name, "now.json")
        if os.path.exists(path):
            docs[name + "/now"] = load(path)
    path = os.path.join(root, "data", "char", "current.json")
    if os.path.exists(path):
        docs["char/current"] = load(path)
    # The characters the page can switch between: the main one, then each alt in config/char.json, with the
    # class and professions to show until Blizzard has synced the alt. Each synced alt is its own doc, char/<slug>.
    cfg = load(os.path.join(root, "config", "char.json")) if os.path.exists(os.path.join(root, "config", "char.json")) else {}
    roster = [{"slug": "", "name": cfg.get("name") or "", "surname": cfg.get("surname") or ""}]
    for alt in (cfg or {}).get("alts") or []:
        slug = "".join(ch for ch in (alt.get("name") or "").lower() if ch.isalnum())[:30]
        if not slug:
            continue
        roster.append({"slug": slug, "name": alt.get("name") or "", "surname": alt.get("surname") or "",
                       "cls": alt.get("cls") or "", "faction": alt.get("faction") or "", "profs": alt.get("profs") or []})
        path = os.path.join(root, "data", "char", slug + ".json")
        if os.path.exists(path):
            docs["char/" + slug] = load(path)
    if roster[0]["name"]:
        docs["char/roster"] = {"chars": roster}
    out = {"v": 1, "built": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "docs": docs}
    write(os.path.join(root, "data", "latest.json"), compact(out) + "\n")
    return out


if __name__ == "__main__":
    root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    out = build(root)
    kinds = {}
    for key in out["docs"]:
        kinds[key.split("/")[0]] = kinds.get(key.split("/")[0], 0) + 1
    print("Wrote data/latest.json:", ", ".join(f"{n} {k}" for k, n in sorted(kinds.items())))
