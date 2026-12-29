"""The Druid. Questing alone it's a bear to 19 and a cat from 20, scored like solo.py: the kill, the run to the next enemy, the
healing, eating and drinking each kill costs, and how big a fight you could win. Its second spec is a bear for dungeons, scored
half on threat (one enemy, a boss and a pack of three) and half on how long it lasts without a heal.

  python3 druid.py           both plans at every fifth level
  python3 druid.py styles    questing as a cat, a bear or a Balance caster
  python3 druid.py orders    other ways to spend the points: from 20 and from 41 alone, and the whole of the bear's plan
  python3 druid.py worth     what each talent adds when it's taken (the numbers on the talent walk-through)
  python3 druid.py climb     `climb` for build.js: damage a second alone, and threat a second on one enemy
  python3 druid.py rotation  how much each choice in the two rotations matters
  python3 druid.py packs     several enemies at once: cat or bear when alone, and switching targets when tanking
  python3 druid.py search    a search over every order for the cat, for comparison
  python3 druid.py guides    two published levelling orders against the plan
  python3 druid.py tanks     the bear beside the simulator's own Warrior and Paladin at 60, in blue dungeon gear of the same item level (needs bin/tanks60)

It needs bin/lvld and druid_spells.txt: see README.md. No Druid has been read below level 60, so its attributes there follow the
curve that fits both characters that were (levelling.patch). What the simulator can't show is a judgement: Feral Charge is
allowed 1.3 seconds a kill, and nothing in a dungeon; stealth, stuns and roots are left out.
"""
import collections, json, math, os, pickle, re, subprocess, sys, time
from apl import D, TD, C, cmp, AND, OR, NOT, aura, cast, pre, left, legal, ranks, runs, sid, top, tstr
RANKS = ranks('druid_spells.txt') if os.path.exists(D + 'druid_spells.txt') else {}
BOOKS = {31018, 25298, 25297, 25299}      # ranks only a book teaches
T = TD['Druid']['t']
NAME = [x[3] for x in T]
SOLO, TANK = ([NAME[i] for i in TD['Druid'][k]] for k in ('lv', 'hv'))
for s in (SOLO, TANK): assert legal('Druid', s) is None and len(s) == 51


def rank(n, L):
    c = [x for x in RANKS[n] if x[0] <= L and x[1] not in BOOKS]
    return max(c)[1] if c else None
def upto(seq, L): return dict(collections.Counter(seq[:max(0, L - 9)]))
def less(t, n, r): return {k: v - (r if k == n else 0) for k, v in t.items() if v - (r if k == n else 0) > 0}
def pc(a, b): return 100 * (a / b - 1)
def at(t, L):
    """a table's row at a level, between the levels listed"""
    ks = sorted(t); a = max([k for k in ks if k <= L] or ks[:1]); b = min([k for k in ks if k >= L] or ks[-1:]); f = (L - a) / (b - a) if b > a else 0
    if isinstance(t[a], dict): return {k: round(t[a].get(k, 0) * (1 - f) + t[b].get(k, 0) * f, 1) for k in {**t[a], **t[b]}}
    return t[a] * (1 - f) + t[b] * f


# ---------- What it wears: as much of everything as Brakka's gear in enh.py, shared out for a cat, and leather's armour ----------
GEAR = {10: dict(str=3, agi=3, sta=4, int=2, spi=2, armor=180), 15: dict(str=6, agi=6, sta=7, int=4, spi=5, armor=300), 20: dict(str=10, agi=9, sta=11, int=6, spi=8, armor=430),
        25: dict(str=14, agi=13, sta=15, int=8, spi=10, ap=4, armor=580), 30: dict(str=22, agi=19, sta=22, int=9, spi=12, ap=6, armor=750), 32: dict(str=25, agi=22, sta=27, int=11, spi=14, ap=6, armor=800),
        35: dict(str=33, agi=29, sta=37, int=14, spi=17, ap=8, armor=900), 40: dict(str=45, agi=41, sta=54, int=20, spi=22, ap=10, armor=1050), 45: dict(str=58, agi=54, sta=71, int=26, spi=27, ap=14, armor=1200),
        50: dict(str=73, agi=69, sta=90, int=32, spi=32, ap=20, crit=7, armor=1380), 55: dict(str=90, agi=84, sta=110, int=39, spi=37, ap=30, crit=14, hit=5, armor=1560), 60: dict(str=108, agi=100, sta=130, int=48, spi=43, ap=40, crit=28, hit=15, armor=1750)}
CASTER = {10: dict(int=4, sta=4, spi=3, armor=180), 15: dict(int=8, sta=7, spi=6, sp=2, armor=300), 20: dict(int=13, sta=12, spi=10, sp=6, armor=430), 25: dict(int=19, sta=16, spi=13, sp=11, armor=580), 30: dict(int=26, sta=22, spi=17, sp=18, armor=750),
          35: dict(int=36, sta=33, spi=21, sp=27, armor=900), 40: dict(int=48, sta=46, spi=26, sp=38, armor=1050), 45: dict(int=60, sta=58, spi=30, sp=52, armor=1200), 50: dict(int=73, sta=72, spi=34, sp=68, armor=1380),
          55: dict(int=88, sta=92, spi=38, sp=92, armor=1560), 60: dict(int=108, sta=112, spi=44, sp=135, crit=14, hit=10, armor=1750)}
WEAPON = {10: 15444, 15: 1484, 20: 15424, 25: 3822, 30: 6687, 32: 3855, 35: 6327, 40: 271801, 45: 279480, 50: 279480, 55: 11907, 60: 18420}   # only its damage a second counts in a form
MARK = {10: (3, 88), 20: (5, 142), 30: (8, 203), 40: (11, 263), 50: (14, 324), 60: (16, 385)}      # Mark of the Wild: every attribute, armour
def gear(L, kind='cat'):
    """With your own Mark of the Wild. A form multiplies worn armour only, so for a bear the buff's armour is scaled down to match."""
    g = dict(at(CASTER if kind == 'bal' else GEAR, L)); a, ar = MARK[max(k for k in MARK if k <= L)]
    for k in ('str', 'agi', 'sta', 'int', 'spi'): g[k] = g.get(k, 0) + a
    g['armor'] += ar / (1 if kind != 'bear' else 2.8 if L < 40 else 4.6)
    return g
def tank_gear(L):
    g = gear(L, 'bear'); g['sta'] = round(g['sta'] * 1.25, 1); g['armor'] = round(g['armor'] * 1.08); g['str'] = round(g['str'] * .95, 1)
    return g
def weapon(L): return WEAPON[max(k for k in WEAPON if k <= L)]
MOB = {}      # level: (health, damage a second), Blizzard's creature values
for m in re.finditer(r'(\d+): +\{Health: ([\d.]+), Armor: ([\d.]+), AutoAttackDps: ([\d.]+)', open(D + 'wsfD/sim/core/base_stats_auto_gen.go').read() if os.path.exists(D + 'wsfD') else ''): MOB[int(m[1])] = (float(m[2]), float(m[4]))


# ---------- Running the simulator ----------
def setup(tag, L, kind, plist, prep=(), race='RaceTauren'):
    spec = {'cat': 'feralCatDruid', 'bear': 'feralBearDruid', 'bal': 'balanceDruid'}[kind]
    d = {'apiVersion': 2, 'player': {'apiVersion': 2, 'name': 'P', 'race': race, 'class': 'ClassDruid', 'equipment': {'items': []}, 'consumables': {}, 'buffs': {}, spec: {'options': {'classOptions': {}}}, 'distanceFromTarget': 5, 'reactionTimeMs': 100,
         'rotation': {'type': 'TypeAPL', 'prepullActions': list(prep), 'priorityList': plist}}, 'raidBuffs': {}, 'partyBuffs': {}, 'debuffs': {}}
    os.makedirs('/tmp/druid', exist_ok=True); path = '/tmp/druid/%s_%d_%s.json' % (tag, L, abs(hash(json.dumps(d, sort_keys=True))))
    json.dump(d, open(path, 'w')); return path
def run(L, jobs, exe='lvld'):
    r = subprocess.run([D + 'bin/' + exe], input='\n'.join(json.dumps(j) for j in jobs), capture_output=True, text=True, env=dict(os.environ, SIM_LEVEL=str(L)))
    if r.returncode: print(r.stderr[-1500:])
    out = [json.loads(x) for x in r.stdout.splitlines() if x.startswith('{')]
    for x in out:
        if 'error' in x: raise SystemExit(x['name'] + ': ' + x['error'][:400])
    return {x['name']: x for x in out}
def job(name, L, f, t, kind, **kw): return dict(dict(name=name, file=f, talents=tstr('Druid', {a: b for a, b in t.items() if b}), stats=gear(L, kind), weapon=weapon(L), hits=True, front=True, sheet=True), **kw)


# ---------- The rotations ----------
def cp(op, n): return cmp(op, {'currentComboPoints': {}}, C(n))
def energy(op, n): return cmp(op, {'currentEnergy': {}}, C(n))
def rage(op, n): return cmp(op, {'currentRage': {}}, C(n))
def dot_up(i): return {'dotIsActive': {'spellId': {'spellId': i}}}
def on_it(i): return {'auraIsActive': {'sourceUnit': {'type': 'Target'}, 'auraId': {'spellId': i}}}
def maybe(p, i, cond=None):
    if i: p.append(cast(i, cond))
def cat(L, t=None, opener=None, rake=4, rip=8, rip_cp=4, bite=4, last=2, shift=True, fire=True):
    """Faerie Fire on the way in, Rake, Claw to four points, then Rip if it will live eight seconds and Ferocious Bite if not. rake and
    rip: the seconds left a bleed needs. last: points worth biting with as it dies. opener: Ravage or Pounce from Prowl."""
    r = {n: rank(n, L) for n in ('Claw', 'Rake', 'Shred', 'Ravage', 'Pounce', 'Rip', 'FerociousBite', 'FaerieFire', 'Prowl')}; p, pp = [], []
    if opener and r[opener]:
        pp.append(pre(r['Prowl'], -1)); p.append(cast(r[opener], aura(r['Prowl'])))
        if opener == 'Pounce': p.append(cast(r['Shred'], on_it(r['Pounce'])))
    elif fire and r['FaerieFire']: pp.append(pre(r['FaerieFire'], -1.4))
    b, x = r['FerociousBite'], r['Rip']
    if b: p.append(cast(b, AND(cp('OpGe', last), left('OpLe', 1.2))))
    if shift: p.append(cast(1322605, energy('OpLe', 55)))
    maybe(p, x, AND(cp('OpGe', rip_cp), NOT(dot_up(x)), left('OpGe', rip)))
    if b: p.append(cast(b, AND(cp('OpGe', bite), OR(left('OpLt', rip), dot_up(x)))))
    else: maybe(p, x, AND(cp('OpGe', 3), NOT(dot_up(x)), left('OpGe', 4)))
    if rake: maybe(p, r['Rake'], AND(NOT(dot_up(r['Rake'])), left('OpGe', rake), NOT(aura(16870))))      # Clearcasting goes on Claw
    p.append(cast(r['Claw'])); return p, pp
def bear(L, t, swipe=25):
    """Alone, before the cat."""
    p, pp = [], []
    if L >= 12: pp.append(pre(rank('Enrage', L), -3))
    if L >= 18: pp.append(pre(rank('FaerieFire', L), -1.4))
    if t.get('Primal Bite'): p.append(cast(rank('PrimalBite', L)))
    if t.get('Lacerate'): p.append(cast(rank('Lacerate', L), left('OpGe', 2)))
    p.append(cast(rank('Maul', L), rage('OpGe', 10)))
    if not t.get('Lacerate'): maybe(p, rank('Swipe', L), rage('OpGe', swipe))
    return p, pp
def caster(L, t, filler='wrath'):
    p, pp = [], []; w, s, m = rank('Wrath', L), rank('Starfire', L), rank('Moonfire', L)
    if s: pp.append(pre(s, -3.5 + .1 * t.get('Starlight Wrath', 0)))
    p.append(cast(m, AND(NOT(dot_up(m)), left('OpGe', 6))))
    if t.get('Eclipse') and s and filler == 'wrath': p.append(cast(s, aura(408255)))
    p.append(cast(s if filler == 'starfire' and s else w)); return p, pp
def tank(L, t, n=1, maul=50, lacerate=True, roar=True, bite_first=False, tab=False):
    """One enemy: Primal Bite, Lacerate, and Maul only above 50 rage. Three or more: Swipe, and Primal Bite when there's rage to spare."""
    p, pp = [], []; sw, dr = rank('Swipe', L), rank('DemoralizingRoar', L); bite = bool(t.get('Primal Bite')) and L >= 40; lac = lacerate and t.get('Lacerate') and L >= 25
    if L >= 12: pp.append(pre(rank('Enrage', L), -3))
    if L >= 18: pp.append(pre(rank('FaerieFire', L), -1.4))
    if roar: p.append(cast(dr, AND(NOT(on_it(dr)), left('OpGe', 8))))
    if bite and (n < 3 or bite_first): p.append(cast(rank('PrimalBite', L)))
    if n >= 3 and sw: p.append({'action': {'strictSequence': {'actions': [{'changeTarget': {'newTarget': {'type': 'NextTarget'}}}, {'castSpell': sid(sw)}]}}} if tab else cast(sw))
    if lac: p.append(cast(rank('Lacerate', L)))
    elif n < 3: maybe(p, sw, rage('OpGe', 25))
    if bite and n >= 3 and not bite_first: p.append(cast(rank('PrimalBite', L)))
    p.append(cast(rank('Maul', L), rage('OpGe', maul if L >= 25 else 15))); return p, pp


# ---------- Questing alone ----------
WALK, LOOT = 12.0, 3.0      # seconds between enemies at a normal run, and how much of that is looting and turning
CHARGE = 1.3                # what Feral Charge saves of it, on average: it's ready three pulls in four
SAFER = 0.15                # as in solo.py
REACH = 4.0                 # seconds an enemy takes to reach a caster
DRINK = {10: 35, 15: 44, 25: 62, 35: 83, 45: 122}; FOOD = {10: 22, 15: 30, 25: 40, 35: 58, 45: 90}
REGROWTH = [(12, 87, 1.8, 17, 13, 70), (18, 164, 2.5, 23, 22, 125), (24, 235, 3.1, 29, 32, 170), (30, 311, 3.6, 35, 42, 210), (36, 394, 4.1, 41, 52, 250), (42, 504, 4.7, 47, 68, 305), (48, 645, 5.3, 53, 88, 370), (54, 817, 6, 59, 113, 445), (60, 1021, 6.8, 65, 142, 525)]
TOUCH = [(8, 100, 1.3, 13, 2.0, 55), (14, 201, 1.9, 19, 2.5, 110), (20, 362, 2.7, 25, 3.0, 190), (26, 546, 3.5, 31, 3.5, 280), (32, 707, 4, 37, 3.5, 350), (38, 898, 4.5, 43, 3.5, 425), (44, 1173, 5.2, 49, 3.5, 520), (50, 1516, 5.9, 55, 3.5, 630), (56, 1920, 6.6, 61, 3.5, 755)]
def base_mana(L): x = (L - 1) / 59; return 60 + 1184 * (.55 * x + .45 * x * x)
def mana_back(spi): return .25 * min(spi, 50) + .125 * max(spi - 50, 0)
def health_back(spi): return (5 / 36 * min(spi, 50) + 1 / 16 * max(spi - 50, 0)) * 1.517 / 2.02
def heals(L, t, sp):
    g = 1 + .02 * t.get('Gift of Nature', 0)
    return [((b + p * (min(L, mx) - lv) + .286 * sp + 7 * (tick + .071 * sp)) * g, c, 2.0) for lv, b, p, mx, tick, c in REGROWTH if lv <= L] + \
           [((b + p * (min(L, mx) - lv) + sp) * g, c, s - .1 * t.get('Naturalist', 0)) for lv, b, p, mx, s, c in TOUCH if lv <= L]
def recover(L, q, t, kind):
    """(seconds of rest a kill, seconds of running): you heal, eat or drink once you've lost 55% of your health, whichever mix is quickest.
    Mana comes back the whole time you're in a form. You can eat and drink in one, but healing means leaving it, and going back costs 55% of
    base mana."""
    go = LOOT + (WALK - LOOT) / (1 + (.15 * t.get('Feral Swiftness', 0) if kind == 'cat' else 0)) - (CHARGE if kind == 'cat' and t.get('Feral Charge') else 0)
    lost = max(0, q['lost'] - health_back(q['spi']) * go); inform = kind != 'bal'; back = .55 * base_mana(L) * (1 - .1 * t.get('Natural Shapeshifter', 0)) if inform else 0
    regen = mana_back(q['spi']); income = regen * (go + (q['T'] if inform else q['T'] * .17 * t.get('Reflection', 0))); best = 1e9; n = max(1.0, .55 * q['hp'] / max(lost, 1e-6))
    for h, cost, secs in heals(L, t, .125 * q['int'] * t.get('Natural Instinct', 0)):
        for i in range(21):
            x = i / 20; k = x * lost * n / h; need = max(0, (k * cost + (back if k else 0) + (regen * min(5 + secs * k, 20) if k else 0)) / n + q['spent'] - income)
            sit = max(need / DRINK[max(a for a in DRINK if a <= L)], (1 - x) * lost / FOOD[max(a for a in FOOD if a <= L)])
            best = min(best, sit + (k * secs + (.9 if back and k else 0) + (1.5 if sit else 0)) / n)
    return best, go
def finish(L, q, t, kind):
    q['rest'], q['run'] = recover(L, q, t, kind); q['cycle'] = q['T'] + q['run'] + q['rest']; q['size'] = max(.01, q['dps'] * q['hp'] / q['dtps'] / MOB[L][0]); q['score'] = math.log(q['cycle']) - SAFER * math.log(q['size']); return q
ROT = {'cat': cat, 'bear': bear, 'bal': caster}
def quest(L, sets, n=6000, dur=None):
    """{name: (kind, talents, rotation keywords)} -> {name: dict(T, dps, dtps, hp, lost, spent, rest, run, cycle, size, score)}"""
    Ts = {k: dur or 11.0 for k in sets}
    for step in range(1 if dur else 3):
        R = run(L, [job(k, L, setup('q', L, kind, *ROT[kind](L, t, **kw)), t, kind, dur=Ts[k], iters=n if dur or step == 2 else 600) for k, (kind, t, kw) in sets.items()])
        if not dur: Ts = {k: max(4.0, MOB[L][0] / R[k]['dps']) for k in sets}
    out = {}
    for k, r in R.items():
        kind, t, kw = sets[k]; T = MOB[L][0] / r['dps']; s = r['sheet']
        q = dict(T=T, dps=r['dps'], dtps=r['dtps'], hp=s['hp'], spi=s['spi'], int=s['int'], spent=max(0, r['mana_spent'] - (r['mana_gain'] if kind == 'bal' else 0)) * T / Ts[k], lost=r['dtps'] * max(0, T - (REACH if kind == 'bal' else 0)), f=0)
        out[k] = finish(L, q, t, kind)
    return out
def solo(L, sets, n=6000, dur=None):
    """The page's way of questing: a bear to 19, then a cat that uses Shifting Power on as many enemies (`f`) as its mana pays for."""
    if L < 20: return quest(L, {k: ('bear', t, {}) for k, t in sets.items()}, n, dur)
    S = {}
    for k, t in sets.items():
        S[k + '|0'] = ('cat', t, dict(shift=False))
        if t.get('Shifting Power'): S[k + '|1'] = ('cat', t, {})
    R = quest(L, S, n, dur); out = {}
    for k, t in sets.items():
        a, b = R[k + '|0'], R.get(k + '|1')
        out[k] = min((finish(L, dict({x: a[x] * (1 - i / 10) + (b or a)[x] * i / 10 for x in a}, f=i / 10), t, 'cat') for i in range(11 if b else 1)), key=lambda q: q['score'])
    return out


# ---------- Tanking a dungeon ----------
FIGHTS = (('one', 1, 30, 3.0), ('pack', 3, 25, 2.4), ('boss', 1, 90, 4.0))      # enemies, seconds, how much harder they hit than an ordinary enemy
def hold(L, sets, n=1500, kw=None):
    """{name: talents} -> {name: {fight: dict(tps, low, lasts, hp, dtps)}}. low is the threat on the enemy with the least. Demoralizing Roar's
    cut in their damage isn't in here: the simulator's creatures have no attack power to lose."""
    J = []
    for k, t in sets.items():
        for s, m, d, e in FIGHTS: J.append(job('%s|%s' % (k, s), L, setup('t', L, 'bear', *tank(L, t, n=m, **(kw or {}).get(k, {}))), t, 'bear', stats=tank_gear(L), dur=d, iters=n if d < 60 else n // 2, targets=m, elite=e, moblvl=1 if L < 60 else 0))
    out = collections.defaultdict(dict)
    for k, r in run(L, J).items(): a, s = k.rsplit('|', 1); out[a][s] = dict(tps=r['tps'], low=(r['threat'] or [0])[0], all=r['threat'], lasts=r['sheet']['hp'] / r['dtps'], hp=r['sheet']['hp'], dtps=r['dtps'], dps=r['dps'])
    return out
def value(q): return .125 * math.log(q['one']['tps']) + .125 * math.log(q['boss']['tps']) + .25 * math.log(q['pack']['tps']) + .5 * (.6 * math.log(q['pack']['lasts']) + .4 * math.log(q['boss']['lasts']))


# ---------- What was compared ----------
F20 = 'Ferocity 5, Feral Swiftness 2, Thick Hide 3, '
F40 = F20 + 'Feral Charge 1, Sharpened Claws 2, Savage Fury 2, Predatory Strikes 3, Blood Frenzy 2, Leader of the Pack 1, Natural Instinct 2, Predatory Discipline 1, Feral Instinct 1, Rend and Tear 5, Shifting Power 1, '
EARLY = {'Savage Fury first': F20 + 'Savage Fury 2, Sharpened Claws 2, Feral Charge 1, Predatory Strikes 3, Blood Frenzy 2, Leader of the Pack 1, Natural Instinct 2, Predatory Discipline 1, Feral Instinct 1, Rend and Tear 5, Shifting Power 1',
         'Blood Frenzy first': F20 + 'Feral Charge 1, Sharpened Claws 2, Savage Fury 2, Blood Frenzy 2, Predatory Strikes 3, Leader of the Pack 1, Natural Instinct 2, Predatory Discipline 1, Feral Instinct 1, Rend and Tear 5, Shifting Power 1',
         'Heart of the Wild and Naturalist before Rend and Tear': F20 + 'Feral Charge 1, Sharpened Claws 2, Savage Fury 2, Predatory Strikes 3, Blood Frenzy 2, Leader of the Pack 1, Natural Instinct 2, Heart of the Wild 5, Naturalist 3'}
LATE = {k: F40 + v for k, v in {'Natural Shapeshifter instead of Nature’s Reach': "Heart of the Wild 5, Naturalist 5, Genesis 5, Nature's Majesty 2, Natural Shapeshifter 3", 'Natural Shapeshifter at 51': "Heart of the Wild 5, Naturalist 5, Natural Shapeshifter 3, Genesis 5, Nature's Majesty 2", 'Balance first': "Genesis 5, Nature's Majesty 2, Nature's Reach 2, Heart of the Wild 5, Naturalist 5, Natural Shapeshifter 1",
        'dodge first': 'Natural Reaction 5, Heart of the Wild 5, Naturalist 5, Natural Shapeshifter 3, Feral Instinct 2', 'dodge instead of Balance': 'Heart of the Wild 5, Naturalist 5, Natural Reaction 5, Natural Shapeshifter 3, Feral Instinct 2'}.items()}
TANKS = {k: 'Ferocity 5, Feral Swiftness 2, Feral Instinct 3, Thick Hide 3, Savage Fury 2, Sharpened Claws 2, Feral Charge 1, Lacerate 1, Blood Frenzy 2, Leader of the Pack 1, ' + v for k, v in {
         'health at 40, Primal Bite at 49': 'Heart of the Wild 5, Naturalist 4, Predatory Strikes 3, Natural Reaction 5, Primal Bite 1, Naturalist 1, Rend and Tear 5, Natural Instinct 2, Shredding Attacks 3', 'Rend and Tear at 40, dodge at 46': 'Predatory Strikes 3, Rend and Tear 5, Primal Bite 1, Heart of the Wild 5, Natural Reaction 5, Naturalist 5, Natural Instinct 2, Shredding Attacks 3',
         'Rend and Tear before Naturalist': 'Predatory Strikes 3, Natural Reaction 5, Primal Bite 1, Heart of the Wild 5, Rend and Tear 5, Naturalist 5, Natural Instinct 2, Shredding Attacks 3', 'Shredding Attacks at 46': 'Predatory Strikes 3, Natural Reaction 5, Primal Bite 1, Heart of the Wild 5, Shredding Attacks 3, Naturalist 5, Rend and Tear 5, Natural Instinct 2'}.items()}
def plans(d):
    out = {k: runs('Druid', v) for k, v in d.items()}
    for k, s in out.items(): assert legal('Druid', s) is None, (k, legal('Druid', s))
    return out
def taken(seq, first):
    """{level to measure at: [(talent, points)]}: the level each talent is finished at, or `first`"""
    out = collections.defaultdict(list); i = 0
    while i < len(seq):
        j = i
        while j + 1 < len(seq) and seq[j + 1] == seq[i]: j += 1
        out[max(first, 10 + j)].append((seq[i], j - i + 1)); i = j + 1
    return sorted(out.items())


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else ''
    if what == 'styles':
        BEAR = runs('Druid', 'Ferocity 5, Thick Hide 3, Feral Swiftness 2, Savage Fury 2, Sharpened Claws 2, Feral Charge 1, Lacerate 1, Predatory Strikes 3, Blood Frenzy 2, Leader of the Pack 1, Natural Instinct 2, Feral Instinct 1, Rend and Tear 5, Primal Bite 1, Natural Reaction 5, Heart of the Wild 5, Naturalist 5, Shredding Attacks 3, Feral Instinct 2')
        BAL = runs('Druid', "Starlight Wrath 5, Nature's Majesty 2, Moonglow 3, Moon and Stars 2, Nature's Splendor 1, Improved Starfire 2, Vengeance 5, Nature's Grace 1, Eclipse 3, Insect Swarm 1, Genesis 5, Moonkin Form 1, Nature's Focus 5, Naturalist 5, Reflection 3, Nature's Reach 2, Gift of Nature 5")
        for L in (10, 12, 15, 18, 20, 25, 30, 35, 40, 45, 50, 55, 60):
            R = quest(L, {'bear': ('bear', upto(BEAR, L), {}), 'Wrath': ('bal', upto(BAL, L), {}), 'Starfire': ('bal', upto(BAL, L), dict(filler='starfire'))}, 2500)
            if L >= 20: R = {**solo(L, {'cat': upto(SOLO, L)}, 2500), **R}
            print('L%d ' % L + ' | '.join('%s: kill %.1fs, rest %.1fs, cycle %.1fs, fight size %.1f' % (k, q['T'], q['rest'], q['cycle'], q['size']) for k, q in R.items()), flush=True)
    elif what == 'orders':
        for title, d, seq, levels, fn, worse in (('alone, 20 to 40', EARLY, SOLO, range(20, 41, 2), lambda L, S: {k: q['score'] for k, q in solo(L, S, 9000).items()}, 1), ('alone, 43 to 60', LATE, SOLO, (43, 45, 47, 49, 50, 52, 54, 56, 58, 60), lambda L, S: {k: q['score'] for k, q in solo(L, S, 16000).items()}, 1),
                                                 ('tanking, 40 to 60', TANKS, TANK, (40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60), lambda L, S: {k: value(q) for k, q in hold(L, S, 3000).items()}, -1)):
            P = dict(plans(d), plan=seq); print(title + ': how much worse than the plan, percent')
            for L in levels: r = fn(L, {k: upto(s, L) for k, s in P.items()}); print('   L%d ' % L + ' | '.join('%s %+.1f' % (k, 100 * worse * (r[k] - r['plan'])) for k in d), flush=True)
    elif what == 'worth':
        for L, b in taken(SOLO, 10):
            t = upto(SOLO, L); R = solo(L, dict({'plan': t}, **{n: less(t, n, r) for n, r in b}), 30000); p = R['plan']
            for n, r in b: q = R[n]; print('solo L%d %-22s %d: damage %+.1f%%, health lost a kill %+.1f%%, cycle %+.1f%%, fight size %+.0f%%' % (L, n, r, pc(p['dps'], q['dps']), pc(p['lost'] / p['hp'], q['lost'] / q['hp']), pc(p['cycle'], q['cycle']), pc(p['size'], q['size'])), flush=True)
        for L in (40, 50, 60):
            t = upto(SOLO, L); R = run(L, [job('%s|%d' % (k, d), L, setup('sp', L, 'cat', *cat(L, shift=k)), t, 'cat', dur=d, iters=12000 if d < 30 else 5000) for k in (True, False) for d in (25, 60)])
            print('     Shifting Power at %d, used every time it’s ready: %+.0f%% in 25 seconds, %+.0f%% in a minute' % (L, *[pc(R['True|%d' % d]['dps'], R['False|%d' % d]['dps']) for d in (25, 60)]))
        for seq, first in ((TANK, 40),):
            for L, b in taken(seq, first):
                t = upto(seq, L); R = hold(L, dict({'plan': t}, **{n: less(t, n, r) for n, r in b}), 9000); p = R['plan']
                for n, r in b: q = R[n]; print('tank L%d %-22s %d: threat on one %+.1f%%, a boss %+.1f%%, a pack %+.1f%% (the least on any %+.1f%%); lasts %+.1f%% longer' % (L, n, r, pc(p['one']['tps'], q['one']['tps']), pc(p['boss']['tps'], q['boss']['tps']), pc(p['pack']['tps'], q['pack']['tps']), pc(p['pack']['low'], q['pack']['low']), pc(p['pack']['lasts'], q['pack']['lasts'])), flush=True)
    elif what == 'climb':
        LV = [10, 12, 14, 16, 18, 20, 22, 24, 25, 26, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 44, 45, 46, 48, 50, 52, 54, 56, 58, 60]
        print('cat', [round(solo(L, {'p': upto(SOLO, L)}, 12000)['p']['dps']) for L in LV]); print('bear', [round(hold(L, {'p': upto(TANK, L)}, 3000)['p']['one']['tps']) for L in LV])
    elif what == 'rotation':
        V = {'plan': {}, 'no Rake': dict(rake=0), 'no Rip': dict(rip=99), 'bite at 3': dict(bite=3), 'bite at 5': dict(bite=5, rip_cp=5), 'Ravage first': dict(opener='Ravage'), 'Pounce first': dict(opener='Pounce'), 'no Faerie Fire': dict(fire=False)}
        for L in (24, 30, 36, 42, 50, 60):
            for d in (12, 25, 60):
                R = quest(L, {k: ('cat', upto(SOLO, L), dict(v, shift=False)) for k, v in V.items()}, 6000, dur=d); a = R['plan']['dps']; print('cat L%d, %d seconds: ' % (L, d) + ' | '.join('%s %+.1f%%' % (k, pc(q['dps'], a)) for k, q in R.items() if k != 'plan'), flush=True)
        V = {'plan': {}, 'no Lacerate': dict(lacerate=False), 'no Demoralizing Roar': dict(roar=False), 'Maul from 25 rage': dict(maul=25), 'never Maul': dict(maul=999), 'pack: Primal Bite first': dict(bite_first=True)}
        for L in (40, 50, 60):
            R = hold(L, {k: upto(TANK, L) for k in V}, 2500, V); a = R['plan']; print('bear L%d: ' % L + ' | '.join('%s: one %+.0f%%, boss %+.0f%%, pack %+.0f%%, the least on any %+.0f%%' % (k, *[pc(q[x][y], a[x][y]) for x, y in (('one', 'tps'), ('boss', 'tps'), ('pack', 'tps'), ('pack', 'low'))]) for k, q in R.items() if k != 'plan'), flush=True)
    elif what == 'packs':
        print('Alone, against several enemies of your level at once: seconds, and health lost. The cat kills them one at a time; the bear Swipes.')
        for L in (22, 26, 30, 35, 40, 45, 50, 60):
            t = upto(SOLO, L); c = solo(L, {'c': t}, 3000)['c']; R = run(L, [job(str(n), L, setup('p', L, 'bear', *tank(L, t, n=n)), t, 'bear', dur=30, iters=1500, targets=n) for n in (1, 2, 3, 4)]); s = 'L%d' % L
            for n in (1, 2, 3, 4):
                r = R[str(n)]; secs = n * MOB[L][0] / r['dps']; s += ' | %d: cat %.0fs %.0f%%, bear %.0fs %.0f%%' % (n, c['T'] * n, 100 * c['lost'] * n * (n + 1) / 2 / c['hp'], secs, 100 * r['dtps'] * secs * (n + 1) / (2 * n) * (1.15 if n > 1 else 1) / r['sheet']['hp'])
            print(s, flush=True)
        print('Tanking: threat a second on each enemy, staying on one or switching with each Swipe')
        for L in (40, 50, 60):
            t = upto(TANK, L); R = run(L, [job('%d|%d' % (n, tab), L, setup('tab', L, 'bear', *tank(L, t, n=n, tab=bool(tab))), t, 'bear', stats=tank_gear(L), dur=25, iters=800, targets=n, elite=2.4, moblvl=1 if L < 60 else 0) for n in (3, 4, 5) for tab in (0, 1)])
            for n in (3, 4, 5): print('   L%d, %d enemies: %s staying, %s switching' % (L, n, *[[round(x) for x in R['%d|%d' % (n, tab)]['threat']] for tab in (0, 1)]), flush=True)
    elif what == 'guides':
        G = plans({'Furor first (Maxroll’s, as timesaver.gg lists it)': "Furor 5, Feral Swiftness 2, Feral Instinct 3, Feral Charge 1, Sharpened Claws 2, Shredding Attacks 2, Predatory Discipline 1, Predatory Strikes 3, Blood Frenzy 1, Leader of the Pack 1, Natural Instinct 2, Blood Frenzy 1, Shredding Attacks 1, Rend and Tear 5, Shifting Power 1, Heart of the Wild 5, Naturalist 5, Genesis 5, Nature's Majesty 2, Savage Fury 2, Ferocity 1",
                   'Furor at 13 (guided.news)': "Ferocity 3, Furor 5, Feral Swiftness 2, Sharpened Claws 2, Savage Fury 2, Feral Charge 1, Predatory Discipline 1, Blood Frenzy 2, Predatory Strikes 2, Leader of the Pack 1, Natural Instinct 2, Predatory Strikes 1, Ferocity 1, Rend and Tear 5, Shifting Power 1, Genesis 5, Nature's Majesty 2, Nature's Reach 2, Heart of the Wild 5, Naturalist 5, Natural Shapeshifter 1"})
        for L in (14, 18, 20, 24, 28, 30, 36, 40, 46, 50, 55, 60):
            R = solo(L, dict({k: upto(s, L) for k, s in G.items()}, plan=upto(SOLO, L)), 9000); p = R['plan']; print('L%d ' % L + ' | '.join('%s: each kill %+.1f%% longer, each enemy %+.1f%% longer in all, %+.1f%% more health lost' % (k, pc(R[k]['T'], p['T']), pc(R[k]['cycle'], p['cycle']), pc(R[k]['lost'] / R[k]['hp'], p['lost'] / p['hp'])) for k in G), flush=True)
    elif what == 'tanks':
        S, HERE, t, J = D + 'wsfD/ui/specs/', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tanks'), upto(TANK, 60), []
        FIVE = dict(arcaneIntellect=True, markOfTheWild=True, powerWordFortitude=True, battleShout=1, leaderOfThePack=True); RAID = dict(FIVE, prayerOfSpirit=True, graceOfAirTotem=1, windfuryTotem=True)
        BUFFS = {'no buffs': ('', {}), 'dungeon buffs': ('raid_buffs:\n  arcane_intellect, mark_of_the_wild, power_word_fortitude\n  battle_shout 1\n  leader_of_the_pack\n', dict(raidBuffs=FIVE)),
                 'raid buffs': ('buffs:\n  greater_blessing_of_kings\n  greater_blessing_of_might 1\n\nraid_buffs:\n  arcane_intellect, prayer_of_spirit, mark_of_the_wild, power_word_fortitude\n  grace_of_air_totem 1\n  windfury_totem\n  battle_shout 1\n  leader_of_the_pack\n\n'
                                'debuffs:\n  judgement_of_the_crusader, curse_of_elements\n  curse_of_recklessness, faerie_fire, expose_armor, sunder_armor\n',
                                dict(raidBuffs=RAID, player=dict(buffs=dict(greaterBlessingOfKings=True, greaterBlessingOfMight=1)), debuffs=dict(judgementOfTheCrusader=2, curseOfElements=True, curseOfRecklessness=True, faerieFire=True, exposeArmor=True, sunderArmor=True)))}
        KINDS = (('one', 1, 30, 3, 0), ('three', 3, 25, 2.4, 0), ('dungeon boss', 1, 90, 4, 0), ('raid boss', 1, 180, 8, 3))      # enemies, seconds, how hard they hit, levels above you
        for b, (siml, extra) in BUFFS.items():
            F = {}
            for k, folder in (('bear', 'druid/feralbear/'), ('paladin', 'paladin/protection/')):
                F[k] = S + folder + 'cmp_%s.siml' % b.split()[0]; open(F[k], 'w').write(open(HERE + '/%s.siml' % k).read() + '\n' + siml)
            w = json.load(open(HERE + '/warrior.json')); w['player'].update(extra.get('player', {})); w.update({k: v for k, v in extra.items() if k != 'player'}); F['warrior'] = S + 'warrior/protection/cmp_%s.json' % b.split()[0]; json.dump(w, open(F['warrior'], 'w'))
            for k, f in F.items():
                for n, m, d, e, up in KINDS: J.append(dict(name='%s|%s|%s' % (b, k, n), file=f, dur=d, iters=1200, hits=True, front=True, sheet=True, targets=m, elite=e, moblvl=up, **(dict(talents=tstr('Druid', t), rot=setup('tk', 60, 'bear', *tank(60, t, n=m))) if k == 'bear' else {})))
        R = run(60, J, 'tanks60')
        for b in BUFFS:
            for n, *_ in KINDS: print('%s, %s: ' % (b, n) + ' | '.join('%s: threat %.0f (the least on any %.0f), lasts %.0fs' % (k, q['tps'], q['threat'][0], q['sheet']['hp'] / q['dtps']) for k in ('bear', 'warrior', 'paladin') for q in [R['%s|%s|%s' % (b, k, n)]]))
    elif what == 'search':
        SKIP = {'Starlight Wrath', 'Moonglow', 'Moon and Stars', 'Improved Entangling Roots', "Nature's Splendor", 'Insect Swarm', 'Vengeance', 'Improved Starfire', 'Overgrowth', "Nature's Grace", 'Eclipse', 'Dreamstate', 'Moonkin Form', 'Brutal Impact', 'Lacerate', 'Primal Bite', "Nature's Focus", 'Reflection', 'Subtlety',
                'Gift of Nature', 'Bloom', 'Tranquil Spirit', 'Improved Rejuvenation', 'Swiftmend', "Nature's Swiftness", 'Living Spirit', 'Improved Tranquility', 'Improved Regrowth', 'Wild Growth', 'Furor', 'Shredding Attacks'}      # nothing for a cat alone, or not in the simulator
        def ok(d):
            for k in range(3):
                rows = collections.Counter()
                for x in T:
                    if x[0] == k and d.get(x[3]): rows[x[1]] += d[x[3]]
                if any(sum(v for q, v in rows.items() if q < r) < (r - 1) * 5 for r in rows): return False
            return not any(d.get(x[3]) and x[5] >= 0 and d.get(T[x[5]][3], 0) < x[6] for x in T)
        beam = [(0.0, frozenset(collections.Counter(runs('Druid', F20.rstrip(', '))).items()), [])]
        for L in range(20, 61):
            cand = {}
            for tot, s, path in beam:
                for x in T:
                    if x[3] in SKIP or dict(s).get(x[3], 0) >= x[4]: continue
                    e = dict(s); e[x[3]] = e.get(x[3], 0) + 1; fe = frozenset(e.items())
                    if ok(e) and (fe not in cand or cand[fe][0] > tot): cand[fe] = (tot, path + [x[3]])
            ks = list(cand); T0 = solo(L, {'x': upto(SOLO, L)}, 1500)['x']['T']; r1 = solo(L, {str(i): dict(k) for i, k in enumerate(ks)}, 2500, T0)
            near = sorted(range(len(ks)), key=lambda i: cand[ks[i]][0] + r1[str(i)]['score'])[:22]; r2 = solo(L, {**{str(i): dict(ks[i]) for i in near}, 'now': upto(SOLO, L)}, 14000, T0); b = min(q['score'] for q in r2.values())
            beam = sorted(((cand[ks[i]][0] + r2[str(i)]['score'] - b, ks[i], cand[ks[i]][1]) for i in near), key=lambda z: z[0])[:18]; q = r2[str(ks.index(beam[0][1]))]
            print('L%d search: cycle %.1fs, fight size %.1f | the plan: %.1fs, %.1f | %s' % (L, q['cycle'], q['size'], r2['now']['cycle'], r2['now']['size'], ' > '.join(beam[0][2][-6:])), flush=True)
    else:
        for L in (10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60):
            q = solo(L, {'p': upto(SOLO, L)}, 8000)['p']; s = 'L%d alone: kill %.1fs, rest %.1fs, cycle %.1fs, loses %.0f%% of its health a kill, fight size %.1f' % (L, q['T'], q['rest'], q['cycle'], 100 * q['lost'] / q['hp'], q['size'])
            if L >= 40: r = hold(L, {'p': upto(TANK, L)}, 2000)['p']; s += ' | tanking: %.0f threat a second on one, %.0f on a boss, %s on three; lasts %.0fs against three' % (r['one']['tps'], r['boss']['tps'], [round(x) for x in r['pack']['all']], r['pack']['lasts'])
            print(s, flush=True)
