"""What each stat, trinket, idol and weapon is worth to the cat and the bear, for tools/weights.py and tools/gear_sim.json.

  python3 druid_gear.py weights     a point of each stat, by level: for the cat, percent of a Strength point; for the bear, what it does
                                    for threat and for how long you last (the page's values are half of each, with Stamina as 1)
  python3 druid_gear.py items       trinkets, idols, and weapons with procs; writes items_druid.json

The cat's fights are half a quest kill, then 25 seconds and two minutes. A use with a long cooldown counts for how often it's ready.
"""
import collections, json, math, re, sys
from druid import *
A = D + 'wsfD/assets/database/'
STEP = {'S': 'str', 'A': 'agi', 'AP': 'ap', 'T': 'sta', 'CR': 'crit', 'HR': 'hit', 'HA': 'haste', 'ARM': 'armor', 'DO': 'dodge', 'DE': 'def', 'EX': 'exp'}
def steps(L, names):
    """{stat: (what to add, how many points of the page's stat that is)}"""
    s = max(8, L * .5); size = {'S': s, 'A': s, 'T': s, 'AP': 2 * s, 'CR': 28, 'HR': 20, 'HA': 20, 'ARM': 300, 'DO': 24, 'DE': 20, 'EX': 20}; per = {'CR': 14, 'HR': 10, 'HA': 10, 'DO': 12, 'EX': 10}
    return {n: (({'wdps': 6}, 6) if n == 'DPS' else ({STEP[n]: size[n]}, size[n] / per.get(n, 1))) for n in names}
def plus(g, d): return {k: g.get(k, 0) + d.get(k, 0) for k in {**g, **d} if k != 'wdps'}
def cat_jobs(L, sets, n=1.0, use=False):
    """{name: job keywords} -> {name: damage in the three fights}"""
    t = upto(SOLO, L); T0 = solo(L, {'x': t}, 2000)['x']['T'] if L >= 20 else 20; cd = [{'action': {'autocastOtherCooldowns': {}}}] if use else []; J = []
    f = {}
    for k in (0, 1): p, pp = cat(L, shift=bool(k)) if L >= 20 else bear(L, t); f[k] = setup('g', L, 'cat' if L >= 20 else 'bear', cd + p, pp)
    for k, kw in sets.items():
        for i, (d, m) in enumerate(((T0, 24000), (25, 12000), (120, 4000))): J.append(job('%s|%d' % (k, i), L, f[min(i, 1)], t, 'cat' if L >= 20 else 'bear', dur=d, iters=int(m * n), **kw))
    R = run(L, J); return {k: [R['%s|%d' % (k, i)]['dps'] for i in range(3)] for k in sets}
def bear_jobs(L, sets, n=1.0, use=False):
    """{name: job keywords} -> {name: [ln threat on one, a boss, a pack, ln how long it lasts against a pack, a boss]}"""
    t = upto(TANK, L); J = []; cd = [{'action': {'autocastOtherCooldowns': {}}}] if use else []
    for k, kw in sets.items():
        for s, m, d, e in FIGHTS: p, pp = tank(L, t, n=m); J.append(job('%s|%s' % (k, s), L, setup('gb', L, 'bear', cd + p, pp), t, 'bear', dur=d, iters=int((9000 if d < 60 else 4000) * n), targets=m, elite=e, moblvl=1 if L < 60 else 0, **dict(dict(stats=tank_gear(L)), **kw)))
    R = run(L, J); life = lambda r, k: math.log(r['sheet']['hp'] / max(1, r['dtps'] - k * (r.get('heal') or 0)))      # healing counts for less than it does: some of it lands on full health
    return {k: [math.log(R[k + '|one']['tps']), math.log(R[k + '|boss']['tps']), math.log(R[k + '|pack']['tps']), life(R[k + '|pack'], .5), life(R[k + '|boss'], .3)] for k in sets}
def threat(v): return .25 * v[0] + .25 * v[1] + .5 * v[2]
def lasting(v): return .6 * v[3] + .4 * v[4]
ONE = {'cat': {10: .69, 14: .59, 19: .45, 20: .37, 24: .354, 30: .227, 35: .191, 40: .154, 45: .148, 50: .122, 55: .113, 60: .089}, 'bear': {30: .399, 40: .234, 45: .208, 50: .171, 55: .146, 60: .122}}    # percent more for a point of the main stat

if __name__ == '__main__':
    if sys.argv[1:] == ['weights']:
        for L in (10, 14, 18, 20, 24, 30, 35, 40, 45, 50, 55, 60):
            st = steps(L, ('S', 'A', 'AP', 'CR', 'HR', 'EX', 'HA', 'DPS')); g = gear(L, 'cat' if L >= 20 else 'bear'); R = cat_jobs(L, dict({'base': {}}, **{k: dict(stats=plus(g, d), wdps=d.get('wdps', 0)) for k, (d, _) in st.items()})); b = R['base']
            per = {k: sum(w * pc(x, y) for w, x, y in zip((.5, .3, .2), R[k], b)) / m for k, (_, m) in st.items()}; print('cat L%d, a point of Strength %.3f%% | ' % (L, per['S']) + ' '.join('%s %.2f' % (k, v / per['S']) for k, v in per.items()), flush=True)
        for L in (30, 40, 45, 50, 55, 60):
            st = steps(L, ('S', 'A', 'T', 'AP', 'CR', 'HR', 'EX', 'HA', 'DPS', 'ARM', 'DO', 'DE')); g = tank_gear(L); R = bear_jobs(L, dict({'base': {}}, **{k: dict(stats=plus(g, d), wdps=d.get('wdps', 0)) for k, (d, _) in st.items()})); b = R['base']
            per = {k: (100 * (threat(R[k]) - threat(b)) / m, 100 * (lasting(R[k]) - lasting(b)) / m) for k, (_, m) in st.items()}; tot = {k: (x + y) / 2 for k, (x, y) in per.items()}
            print('bear L%d, a point of Stamina %.3f%% | ' % (L, tot['T']) + ' '.join('%s %.3f (threat %.3f, life %.3f)' % (k, tot[k] / tot['T'], *per[k]) for k in per), flush=True)
    else:
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from weights import score, weights
        DB, L2 = json.load(open(A + 'db.json')), json.load(open(A + 'leftover_db.json')); L2 = L2.get('items', L2) if isinstance(L2, dict) else L2; ALL = {i['id']: i for i in L2}; ALL.update({i['id']: i for i in DB['items']}); ZONE = {z['id']: z['name'] for z in DB['zones']}
        QLV = {int(k): v for k, v in json.load(open(D + 'att_qlv.json')).items()}; RAID = {'Hyjal Summit', 'The Barrow Deeps', "Onyxia's Lair", 'Molten Core', 'Blackwing Lair'}
        opt = lambda i: (i.get('scalingOptions') or {}).get('0') or {}; dps_of = lambda i: (opt(i).get('weaponDamageMin', 0) + opt(i).get('weaponDamageMax', 0)) / 2 / i['weaponSpeed'] if i.get('weaponSpeed') else 0
        def req(i):
            if (i.get('reqLvl') or 0) > 1: return i['reqLvl']
            q = [QLV[s['quest']['id']] for s in i.get('sources') or [] if 'quest' in s and s['quest'].get('faction') != 1 and s['quest'].get('id') in QLV]
            if q: return max(1, min(q), (opt(i).get('ilvl') or 7) - 7)
            return max(1, (opt(i).get('ilvl') or 6) - 5) if {next(iter(s)) for s in i.get('sources') or []} & {'soldBy', 'rep', 'quest'} else 99
        def got(i):
            c = i.get('classAllowlist') or []
            if c and 11 not in c or (i.get('phase') or 1) > 1 or re.search(r'\b(Test|QA|Deprecated|Monster|OLD|Unused|zzOLD)\b', i['name']): return False
            return any(not (next(iter(s)) == 'drop' and ZONE.get(s['drop'].get('zoneId')) in RAID) and not (next(iter(s)) in ('quest', 'soldBy') and s[next(iter(s))].get('faction') == 1) for s in i.get('sources') or [])
        cool = lambda i: max([(e.get('onUse') or {}).get('cooldownMs', 0) for e in i.get('itemEffects') or []] + [0]) / 1000; ready = lambda i, gap: min(1, gap / cool(i)) if cool(i) else 1
        CODE = {'0': ('S', 1), '1': ('A', 1), '2': ('T', 1), '14': ('AP', 1), '17': ('HR', 10), '18': ('CR', 14), '19': ('HA', 10), '21': ('EX', 10), '22': ('DE', 1), '25': ('DO', 12), '27': ('ARM', 1), '28': ('ARM', 1)}
        def stats(i): 
            s = collections.Counter()
            for k, v in (opt(i).get('stats') or {}).items():
                if k in CODE: s[CODE[k][0]] += v / CODE[k][1]
            return s
        worn = [i for i in ALL.values() if got(i) and req(i) <= 60 and (i.get('type') == 12 or i.get('type') == 14 and i.get('rangedWeaponType') == 6)]
        arms = [i for i in ALL.values() if got(i) and req(i) <= 60 and i.get('type') == 13 and i['id'] not in (9449, 7682) and (i.get('itemEffects') or i.get('procRate')) and (i.get('weaponType') in (4, 8) if i.get('handType') == 4 else i.get('weaponType') in (2, 3, 4) and i.get('handType') != 3)]    # the Manual Crowd Pummeler's haste has three charges; the Torturing Poker's effect hasn't been checked in a form
        out = {'cat': collections.defaultdict(list), 'bear': collections.defaultdict(list), 'catWeapons': {}, 'bearWeapons': {}}; slot = lambda i: 'Trinket1' if i['type'] == 12 else 'Ranged'
        for L in (20, 25, 30, 35, 40, 45, 50, 55, 60):
            here = {str(i['id']): dict(gear={slot(i): i['id']}) for i in worn if L - 14 <= req(i) <= L}
            for k, fn, least in (('cat', cat_jobs, 20), ('bear', bear_jobs, 40)):
                if L < least or not here: continue
                R = fn(L, dict({'base': {}}, **here), .6, True); b = R['base']
                for x in here:
                    i = ALL[int(x)]; v = R[x]; plain = stats(i); sta = plain.pop('T', 0) * at(ONE['bear'], L)
                    if k == 'cat': f = lambda a, b_: .5 * pc(v[0], b[0]) * a + .3 * pc(v[1], b[1]) * b_ + .2 * pc(v[2], b[2]); whole, used = f(1, 1), f(ready(i, 22), ready(i, 60))
                    else: d = [100 * (p - q) for p, q in zip(v, b)]; f = lambda r: (threat([d[0] * r, d[1], d[2] * r]) + lasting([0, 0, 0, d[3] * r, d[4]])) / 2; whole, used = f(1) - sta, f(ready(i, 45)) - sta * f(ready(i, 45)) / (f(1) or 1)
                    p = score(plain, weights(k, L)); whole, used = whole / at(ONE[k], L), used / at(ONE[k], L)    # its plain stats always count; only the rest waits for the cooldown
                    out[k][x].append(whole if ready(i, 1) == 1 else p + max(0, whole - p) * (used / whole if whole > 0 else 0))
        for L in (22, 28, 34, 40, 46, 52, 58, 60):
            S = {str(i['id']): dict(weapon=i['id']) for i in arms if (L - 6 < req(i) <= L if L < 60 else req(i) > 58)}; own = ALL[weapon(L)]
            for k, fn, least in (('cat', cat_jobs, 20), ('bear', bear_jobs, 40)):
                if L < least or not S: continue
                w = weights(k, L); worth = lambda i: score(dict(stats(i), DPS=dps_of(i)), w); R = fn(L, dict({'base': {}}, **S), .5); b = R['base']
                for x in S:
                    v = R[x]; g = sum(a * pc(p, q) for a, p, q in zip((.5, .3, .2), v, b)) if k == 'cat' else (threat([100 * (p - q) for p, q in zip(v, b)]) + lasting([100 * (p - q) for p, q in zip(v, b)])) / 2
                    d = g / at(ONE[k], L) - (worth(ALL[int(x)]) - worth(own))
                    if abs(d) >= 2: out[k + 'Weapons'][x] = round(d, 1)
        for k in ('cat', 'bear'): out[k] = {x: round(sum(v) / len(v), 1) for x, v in out[k].items() if sum(v) / len(v) >= 1.5}
        json.dump(out, open('items_druid.json', 'w'))
        for k, v in out.items(): print(k, len(v), '; '.join('%s %s' % (ALL[int(x)]['name'], y) for x, y in sorted(v.items(), key=lambda z: -z[1])[:16]))
