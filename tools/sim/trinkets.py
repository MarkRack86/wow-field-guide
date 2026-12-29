"""Trinkets and totems for Enhancement, Affliction and Demonology: turns what misc.py and misc_wl.py measured (misc_enh.json and
misc_wl.json, each one's gain at each level, in points of the main stat) into the values in tools/gear_sim.json.

A use counts for how often it's ready: three minutes over its cooldown, and a little more for the short ones. An item's plain stats always count in full. Until 29 Dec
they were scaled down with the use, which put trinkets like Vigilance Charm and Behemoth Bones too low.
"""
import json, os, sys
from apl import D
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..'))
from weights import score, weights
ITEMS = {i['id']: i for i in json.load(open(D + 'wsfD/assets/database/db.json'))['items']}
CODE = {'0': ('S', 1), '1': ('A', 1), '3': ('I', 1), '5': ('SP', 1), '9': ('SF', 1), '11': ('SS', 1), '13': ('P', 1), '14': ('AP', 1), '17': ('HR', 10), '18': ('CR', 14), '19': ('HA', 10), '21': ('EX', 10), '31': ('MP', 1)}
BEHIND = {30: 4.8, 35: 6.5, 40: 8.3, 45: 10.6, 50: 11.6, 55: 13, 60: 14.6}    # Expertise from behind, where misc.py stood


def plain(i):
    o = ((i.get('scalingOptions') or {}).get('0') or {}).get('stats') or {}; s = {}
    for k, v in o.items():
        if k in CODE: s[CODE[k][0]] = s.get(CODE[k][0], 0) + v / CODE[k][1]
    return s


def ready(i): cd = max([(e.get('onUse') or {}).get('cooldownMs', 0) for e in i.get('itemEffects') or []] + [0]) / 1000; return {90: .83, 120: .78, 180: .67}.get(cd, min(1, 180 / cd)) if cd else 1


path = os.path.join(HERE, '..', 'gear_sim.json'); G = json.load(open(path))
for spec, f in (('enh', 'misc_enh.json'), ('aff', 'misc_wl.json'), ('demo', 'misc_wl.json')):
    got = {}
    for k, rows in json.load(open(D + f)).items():
        sp, _, L = k.split('|'); L = int(L)
        if sp != spec: continue
        for v, i in rows:
            s = plain(ITEMS.get(i, {})); w = weights(spec, L); p = score(s, w); there = p - s.get('EX', 0) * (w.get('EX', 0) - BEHIND.get(L, 0)) if 'EX' in s else p
            r = ready(ITEMS.get(i, {})); got.setdefault(str(i), []).append(p + max(0, v - there) * r if r < 1 or 'EX' in s else v)
    new = {i: round(sum(v) / len(v), 1) for i, v in got.items()}; new = {i: v for i, v in new.items() if v >= 1.5}; old = G[spec]
    print(spec, 'dropped', [ITEMS[int(i)]['name'] for i in old if i not in new], '| new', [ITEMS[int(i)]['name'] for i in new if i not in old], '| changed', '; '.join('%s %s to %s' % (ITEMS[int(i)]['name'], old[i], new[i]) for i in new if i in old and abs(new[i] - old[i]) > .15))
    G[spec] = new
if sys.argv[1:] == ['save']: json.dump(G, open(path, 'w'), indent=1, ensure_ascii=False)
