"""The roads to 60, talent by talent. python3 tools/roads/build.py writes roads.html, the walk-through under More, and roads/<id>.html,
the road at the foot of the Build tab (road.js puts it there). Both come from plans.js, which Build reads too, so the talents,
the rotation and the numbers are the same everywhere. It stops if the points don't match the plans in index.html. The
landscapes are in art.py, the pictograms in glyphs.py and the pictures that explain below (all drawn here). It needs node.
  --check        change nothing, and say whether the pages are up to date
  --single FILE  a copy of the walk-through that stands alone: its typeface inside, no way back to the app, and the
                 characters where they were at Blizzard's last read"""
import base64, collections, html, json, math, os, re, subprocess, sys
import art
from glyphs import GL

JOBS = [('dam', 'Damage'), ('man', 'Mana'), ('ali', 'Staying alive'), ('com', 'Comfort'), ('tol', 'Toll')]

E = lambda s: html.escape(s, quote=True)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
SINGLE = sys.argv[2] if sys.argv[1:2] == ['--single'] else ''
SRC = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
CHARS = json.load(open(os.path.join(ROOT, 'config/char.json'), encoding='utf-8'))
# whose road it is, by class, and where each character's last read is, for the flag on the road (none until it has a surname)
WHO, READ = {'Shaman': CHARS['name']}, {CHARS['name']: 'data/char/current.json'}
for a in CHARS['alts']:
    WHO[a['cls']] = a['name']
    if a.get('surname'): READ[a['name']] = 'data/char/%s.json' % ''.join(c for c in a['name'].lower() if c.isalnum())
PLANS = json.loads(subprocess.run(['node', '-e', 'global.window = {}; require(process.argv[1]); process.stdout.write(JSON.stringify(window.WOWF_PLANS))', os.path.join(ROOT, 'plans.js')], capture_output=True, text=True, check=True).stdout)
ROADS = [dict(p['road'], id=p['id'], cls=c, who=WHO.get(c, c), name=p['n'], plan=p['plan'], rot=p['rot']) for c, l in PLANS.items() for p in l]
TC = json.loads(re.search(r'<script[^>]*id="tc-data"[^>]*>(.*?)</script>', SRC, re.S).group(1))['data']
NM = dict(JOBS)
# ground: (road, road's edge, text)
ROADC = dict(e1=('#c2614c', '#6c1d20', 0), e2=('#d98b31', '#b8701f', 1), e3=('#4b56a0', '#1b2049', 0), e4=('#24577a', '#091f31', 0), r1=('#23878f', '#07444b', 0), r2=('#1f6683', '#082a3c', 0),
             a1=('#7f9a56', '#1f4529', 0), a2=('#2f7a66', '#0a2f2b', 0), a3=('#6a4aa6', '#2a1950', 0), a4=('#46327e', '#120a28', 0), d1=('#b2382f', '#4d0f18', 0), d2=('#6b2a42', '#180913', 0),
             c1=('#c58248', '#3f1a0b', 0), c2=('#86a04c', '#1f2f10', 0), c3=('#4d6d96', '#0b1626', 0), c4=('#5fa394', '#10332f', 0), b1=('#94694a', '#1f110a', 0), b2=('#5d6494', '#11132a', 0))
# what the colours stand for on a road where they mean something else
WORD = {'restoration': {'dam': 'Healing'}, 'bear': {'dam': 'Threat', 'com': 'Control'}}
TALENT = {c: {x[3].replace("'", '’') for x in d['t']} for c, d in TC.items()}
def parts(cls, n):
    """The talents a stop is about: usually one, sometimes two (“Demonic Sacrifice and Demonic Pact”)."""
    return [n] if n in TALENT[cls] else n.split(' and ')


slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace('’', '')).strip('-')
used = set()


def gl(n):
    used.add(n)
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#g-%s"/></svg>' % n


def med(n, cls=''):
    return '<span class="med%s">%s</span>' % (cls and ' ' + cls, gl(n))


# ---------------------------------------------------------------- pictures that explain
def bars(cap, rows, top=None, note=''):
    """rows: (label, value, text, colour)"""
    top = top or max(r[1] for r in rows)
    return '<figure class="bars"><figcaption>%s</figcaption>%s%s</figure>' % (E(cap), ''.join('<div class="b"><span>%s</span><b>%s</b><i style="--w:%.1f%%;--c:%s"></i></div>' % (E(l), E(t), 100 * v / top, c) for l, v, t, c in rows), '<p class="nt">%s</p>' % E(note) if note else '')


def f_focus():
    return bars('Mana for one enemy, at level 30', [('Without it', 490, '490', 'var(--tol)'), ('With it', 283, '283', 'var(--man)')])


def f_loop():
    def m(x, y, r, g, job):
        return '<circle cx="%d" cy="%d" r="%d" fill="#17131c" stroke="var(--%s)" stroke-width="4"/><svg x="%d" y="%d" width="%d" height="%d" viewBox="0 0 48 48" style="--job:var(--%s);color:#fff4e3"><use href="#g-%s"/></svg>' % (x, y, r, job, x - r * .72, y - r * .72, r * 1.44, r * 1.44, job, g)
    for n in ('dodge', 'parry', 'storm-blades'): used.add(n)
    arc = lambda r, a0, a1: 'M%.1f %.1fA%d %d 0 1 1 %.1f %.1f' % (246 + r * math.cos(a0), 96 + r * math.sin(a0), r, r, 246 + r * math.cos(a1), 96 + r * math.sin(a1))
    s = '<svg viewBox="0 0 330 206" role="img" aria-label="Stormstrike comes back after 8 seconds. A dodge or a parry makes it ready at once.">'
    s += '<path d="%s" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13.200"/>' % arc(62, -1.1, 4.0)
    s += '<path class="dash" d="M62 40C112 40 142 58 172 76" fill="none" stroke="var(--ali)" stroke-width="6" stroke-linecap="round"/><path class="dash" d="M62 152C112 152 142 134 172 116" fill="none" stroke="var(--ali)" stroke-width="6" stroke-linecap="round"/>'
    s += '<path d="M186 84l-19 -1l9 -15zM186 108l-19 1l9 15z" fill="var(--ali)"/>'
    s += m(246, 96, 46, 'storm-blades', 'dam') + m(34, 40, 25, 'dodge', 'ali') + m(34, 152, 25, 'parry', 'ali')
    s += '<g fill="currentColor" font-size="17" font-weight="600"><text x="68" y="24">You dodge</text><text x="68" y="184">You parry</text><text x="246" y="22" text-anchor="middle">8 seconds</text></g><g font-size="19" font-weight="800" fill="var(--ali2)"><text x="70" y="92">Ready</text><text x="70" y="113">at once</text></g></svg>'
    return '<figure>%s<p class="nt">Dodges are why Anticipation comes later. Parries come from Spirit Weapons, next.</p></figure>' % s


def f_charge():
    steps = ''.join('<div class="s%d"><i style="height:%d%%"></i><span>%s</span></div>' % (k, 100 - 20 * k, ('%.1f s' % (2.5 - .5 * k)) if k < 5 else 'Free') for k in range(1, 6))
    used.add('spiral')
    s = '<figure class="stairs" style="--c:var(--dam)"><figcaption>Lightning Bolt’s cast time, by stacks</figcaption><div class="sr">%s</div><div class="orbs" aria-hidden="true">%s</div></figure>' % (steps, ''.join('<span>%s</span>' % ('<b></b>' * k) for k in range(1, 6)))
    return s + bars('What all five points add', [('An ordinary enemy', 5, '+5%', 'var(--dam)'), ('An elite, 25 seconds', 11, '+11%', 'var(--dam)'), ('A boss, two minutes', 19.2, '+19%', 'var(--dam)')])


def f_cast():
    steps = ''.join('<div class="s%d"><i style="height:%d%%"></i><span>%s</span></div>' % (k, 100 - 20 * k, ('%.1f s' % (2 - .4 * k)) if k < 5 else 'Instant') for k in range(1, 6))
    return '<figure class="stairs" style="--c:var(--dam)"><figcaption>Corruption’s cast time, by level</figcaption><div class="sr">%s</div><div class="lv" aria-hidden="true">%s</div></figure>' % (steps, ''.join('<span>%d</span>' % l for l in range(10, 15)))


def f_choice():
    rows = [('Time to kill, alone', 0, 'No change', ''), ('Health lost on each enemy', -14, '−14%', 'good'), ('Biggest fight you can win', 17, '+17%', 'good'), ('Damage in dungeons', -6, '−6%', 'bad')]
    return '<figure class="div"><figcaption>This plan at 60, against those nine points on damage</figcaption>%s</figure>' % ''.join('<div class="d %s"><span>%s</span><b>%s</b><i style="--l:%.1f%%;--w:%.1f%%"></i></div>' % (c, E(l), t, 50 + min(v, 0) * 2.5, abs(v) * 2.5) for l, v, t, c in rows)


def f_jars():
    def jar(x, frac, val, lab, k):
        y0, y1 = 178, 40
        y = y0 - (y0 - y1) * frac
        body = 'M%d 26H%dV40C%d 52 %d 62 %d 84V150C%d 172 %d 180 %d 180H%dC%d 180 %d 172 %d 150V84C%d 62 %d 52 %d 40Z' % (x + 32, x + 88, x + 88, x + 112, x + 112, x + 112, x + 100, x + 82, x + 38, x + 20, x + 8, x + 8, x + 8, x + 32, x + 32)
        wave = 'M%d %.1fq15 -7 30 0t30 0t30 0t30 0t30 0V190H%dZ' % (x - 14, y, x - 14)
        return '<clipPath id="jar%d"><path d="%s"/></clipPath><path d="%s" fill="#17131c" fill-opacity=".38"/><g clip-path="url(#jar%d)"><path class="slosh" d="%s" fill="var(--man)"/><path class="slosh" d="%s" fill="#a9dcff" fill-opacity=".45" transform="translate(9 5)"/></g><path d="%s" fill="none" stroke="#fff4e3" stroke-width="4" stroke-linejoin="round"/><path d="M%d 26h72" stroke="#fff4e3" stroke-width="7" stroke-linecap="round"/><path d="M%d 88V142" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><text x="%d" y="212" text-anchor="middle" font-size="25" font-weight="800">%s</text><text x="%d" y="233" text-anchor="middle" font-size="16">%s</text>' % (k, body, body, k, wave, wave, body, x + 24, x + 22, x + 60, val, x + 60, lab)
    return '<figure><figcaption>Healing from one mana bar at 40, over three minutes</figcaption><svg viewBox="0 0 300 242" class="jars" fill="currentColor" role="img" aria-label="8,400 healing with no talents, 23,000 with the 31 points">%s%s</svg></figure>' % (jar(12, 8.4 / 23, '8,400', 'no talents', 1), jar(168, 1, '23,000', 'with these 31', 2))


def lanes(rows, H, label, beam=None, end=20.0, axis=(10, 20)):
    """rows: (name, cast time or None, [tick times, or (time, size)], colour)"""
    X = lambda t: 6 + 308 * t / end
    s = '<svg viewBox="0 0 320 %d" class="lanes" role="img" aria-label="%s">' % (H, E(label))
    y = 0
    for n, c0, ts, col in rows:
        s += '<text x="0" y="%d" font-size="16" font-weight="600" fill="currentColor">%s</text><path d="M6 %dH314" stroke="currentColor" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>' % (y + 15, E(n), y + 31)
        if n == 'Wrack' and beam:
            for a, b in beam:
                s += '<rect x="%.1f" y="%d" width="%.1f" height="16" rx="8" fill="%s"/><path d="M%.1f %dq%.1f -10 %.1f 0t%.1f 0t%.1f 0t%.1f 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.500"/>' % (X(a), y + 23, X(b) - X(a) - 3, col, X(a) + 8, y + 31, *([(X(b) - X(a) - 19) / 8] + [(X(b) - X(a) - 19) / 4] * 4))
        else:
            if c0 is not None:
                s += '<rect x="%.1f" y="%d" width="7" height="18" rx="3" fill="currentColor"/>' % (X(c0) - 3.5, y + 22)
            s += ''.join('<circle class="tk" cx="%.1f" cy="%d" r="%s" fill="%s" style="--t:%.2fs"/>' % (X(t), y + 31, r, col, t / end * 8) for t, r in [q if isinstance(q, tuple) else (q, 6) for q in ts])
        y += 46
    s += '<g font-size="15" fill="currentColor" fill-opacity=".85"><text x="0" y="%d">0</text><text x="%.1f" y="%d" text-anchor="middle">%d s</text><text x="%.1f" y="%d" text-anchor="%s">%d s</text></g>' % (y + 12, X(axis[0]), y + 12, axis[0], X(axis[1]), y + 12, 'end' if axis[1] == end else 'middle', axis[1])
    return s + '<path class="play" d="M6 18V%d" stroke="currentColor" stroke-opacity=".8" stroke-width="2.500"/></svg>' % (y - 6)


def rng(a, b, d):
    out = []
    while a <= b + 1e-6:
        out.append(round(a, 2))
        a += d
    return out


def f_ticks():
    r = [('Corruption', 0, rng(3, 18, 3), 'var(--dam)'), ('Bane of Agony', 1.5, rng(3.5, 19.5, 2), 'var(--dam)'), ('Siphon Life', 3, rng(6, 18, 3), 'var(--dam)'), ('Wand', None, rng(4.8, 19.5, 1.7), 'var(--tol)')]
    return '<figure><figcaption>One enemy at level 30: every dot is damage</figcaption>%s<p class="nt">Three quick casts, then the wand does the rest.</p></figure>' % lanes(r, 200, 'Corruption ticks every 3 seconds, Bane of Agony every 2, Siphon Life every 3, while the wand fires.')


def f_wrack():
    b = [(4.5, 10.5), (10.5, 16.5)]

    def tick(cast, d):
        out, t, need = [], cast, d
        while t < 20:
            step = need if t < 4.5 or t >= 16.5 else need / 2
            if t < 4.5 < t + step:
                left = need - (4.5 - t)
                t2 = 4.5 + left / 2
            elif t < 16.5 < t + step:
                left = need - (16.5 - t) * 2
                t2 = 16.5 + left
            else:
                t2 = t + step
            if t2 > 19.8: break
            out.append(round(t2, 2))
            t = t2
        return out
    r = [('Corruption', 0, tick(0, 3), 'var(--dam)'), ('Bane of Agony', 1.5, tick(1.5, 2), 'var(--dam)'), ('Siphon Life', 3, tick(3, 3), 'var(--dam)'), ('Wrack', None, [], 'var(--vio)')]
    return '<figure><figcaption>The same 20 seconds with Wrack</figcaption>%s</figure>' % lanes(r, 200, 'While Wrack is channelled the other three spells tick twice as often.', b) + bars('Mana used on each enemy, at 40', [('Wand', 11, '11%', 'var(--tol)'), ('Wrack', 47, '47%', 'var(--man)')], 100)


def f_cross():
    P = [(40, 36.0, 37.9), (50, 37.7, 33.9), (60, 40.3, 33.4)]
    return '<figure class="pairs"><figcaption>Seconds for each enemy, drinking included</figcaption>%s</figure>' % ''.join('<div class="p"><em>%d</em><div class="b%s"><span>Wand</span><b>%.0f</b><i style="--w:%.1f%%;--c:var(--tol)"></i></div><div class="b%s"><span>Wrack</span><b>%.0f</b><i style="--w:%.1f%%;--c:var(--vio)"></i></div></div>' % (l, ' win' if a < b else '', a, a / 44 * 100, ' win' if b < a else '', b, b / 44 * 100) for l, a, b in P)


def f_tome():
    return bars('Spell damage at level 40', [('From a typical set of gear', 36, '36', 'var(--tol)'), ('From this talent', 40, '40', 'var(--dam)')])


def f_brand():
    used.update(('brand', 'imp'))
    return '<figure class="hits"><div class="row">%s<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H18M12 5l8 7l-8 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="fl">%s</span></div><p class="nt">One Searing Pain, then six burning Firebolts. Cast it again before the mark runs out at 10 seconds.</p></figure>' % (med('brand'), ''.join('<svg viewBox="-21 -46 42 48" aria-hidden="true" style="--t:%.2fs">%s</svg>' % (k * .28, art.flame(0, 0, 44, '#ff7a2f', '#ffb62e', '#fff0b8')) for k in range(6)))


def f_pact():
    a = '<svg viewBox="-120 -130 240 180" aria-hidden="true">%s%s</svg>' % (art.circ(0, -46, 82, '#ff7a2f', opacity=.9) + art.circ(0, -46, 64, '#ffb63f'), art.succubus_shape(0, 2, .96, '#6d1230'))
    b = '<svg viewBox="-120 -150 240 180" aria-hidden="true">%s</svg>' % art.imp(10, 18, 1.34)
    return '<figure class="pact"><div><span>%s</span><b>Sacrificed</b><p>15%% more Fire damage</p></div><i aria-hidden="true">+</i><div><span>%s</span><b>At your side</b><p>Firebolts, and 10%% more Fire damage</p></div></figure>' % (a, b)


def f_flames():
    return bars('What each talent adds at 60', [('Suppression, 2 points', 1.9, '+2%', 'var(--dam)'), ('Bane, 5 points', 4.2, '+4%', 'var(--dam)'), ('Aftermath, 5 points', 1.7, '+2%', 'var(--tol)'), ('Ruin, 5 points', 3.1, '+3%', 'var(--dam)'), ('Agonizing Flames, 3 points', 8.3, '+8%', 'var(--dam)')])


def f_soul():
    return bars('Soul Fire’s cast time, from 48', [('On its own', 6, '6.0 s', 'var(--tol)'), ('With Bane, further down', 4, '4.0 s', 'var(--dam)'), ('And Decimation', 2.4, '2.4 s', 'var(--dam)')])


def f_styles():
    rows = [('As a cat', 12.9, 1.0, 8.6), ('As a caster', 16.6, 4.4, 12.0), ('As a bear', 25.5, 1.5, 12.0)]
    col = ('var(--dam)', 'var(--man)', 'var(--tol)')
    return '<figure class="bars segs"><figcaption>Seconds for each enemy at 20, alone</figcaption>%s<p class="lg">%s</p></figure>' % (''.join('<div class="b"><span>%s</span><b>%.0f</b><i>%s</i></div>' % (n, sum(v), ''.join('<u style="width:%.1f%%;background:%s"></u>' % (x / 39 * 100, c) for x, c in zip(v, col))) for n, *v in rows), ''.join('<span><i style="background:%s"></i>%s</span>' % (c, t) for c, t in zip(col, ('Fighting', 'Recovering', 'Running'))))


def f_bleed():
    size = lambda d: round((d / 6.5) ** .5, 1)
    r = [('Rake', 0, [(t, size(d)) for t, d in ((0.35, 166), (3, 70), (6, 70), (9, 61))], 'var(--dam)'), ('Claw', None, [(t, size(d)) for t, d in ((1, 161), (3, 164), (5.3, 332), (9.3, 127))], 'var(--dam)'),
         ('Ferocious Bite', None, [(4, size(802))], 'var(--dam)'), ('Swings', None, [(t, size(d)) for t, d in ((0.1, 43), (2, 107), (3, 47), (4, 51), (5, 52), (6, 52), (7, 49), (8, 88), (9, 47), (10, 96), (11, 52))], 'var(--tol)')]
    return '<figure><figcaption>One fight at 40, hit by hit</figcaption>%s<p class="nt">Eleven seconds from the simulator. The bigger the dot, the bigger the hit. While Rake is bleeding, every one is 15%% bigger.</p></figure>' % lanes(r, 200, 'Rake bleeds to the end. Claws build up to one big Ferocious Bite after four seconds, and swings land about once a second.', end=11.5, axis=(5, 10))


def f_shift():
    return bars('What it adds at 40', [('Ordinary enemies, two in five', 8, '+8%', 'var(--dam)'), ('An elite, 25 seconds', 18, '+18%', 'var(--dam)'), ('A boss, one minute', 15, '+15%', 'var(--dam)')])


def f_full():
    return bars('Seconds to kill an enemy at 50', [('Without it', 13.3, '13.3', 'var(--tol)'), ('With it', 11.5, '11.5', 'var(--dam)')])


def f_tanks():
    names = ('Bear', 'Warrior', 'Paladin')
    rows = [('Threat a second on one enemy', (814, 986, 990), ''), ('On three: threat on the one you hit least', (276, 100, 283), ''), ('Lasts against three, with no healer', (81, 106, 232), ' s'), ('Lasts against a dungeon boss', (149, 172, 170), ' s'), ('Lasts against a raid boss', (67, 55, 42), ' s')]
    return '<figure class="vs">%s<p class="nt">All three in blue dungeon gear of the same level, with no buffs. Shields soak up packs, so that’s where a Paladin has it easy. With raid buffs, the bear’s threat is within 5%% of the Warrior’s.</p></figure>' % ''.join('<figcaption>%s</figcaption>%s' % (c, ''.join('<div class="v%s"><span>%s</span><i style="--w:%.1f%%"></i><b>%d%s</b></div>' % (' me' if k == 0 else '', n, 100 * x / max(v), x, u) for k, (n, x) in enumerate(zip(names, v)))) for c, v, u in rows)


def columns(cap, vals, names, top, hot=()):
    return '<figure class="colm"><figcaption>%s</figcaption><div class="sr" style="--n:%d">%s</div><div class="lv" style="--n:%d" aria-hidden="true">%s</div></figure>' % (E(cap), len(vals), ''.join('<div><i style="height:%.0f%%%s"></i><span>%s</span></div>' % (max(2, 82 * v / top), ';--c:#ff6a55' if k in hot else '', t) for k, (v, t) in enumerate(vals)), len(vals), ''.join('<span>%s</span>' % n for n in names))


def f_stack():
    return columns('Weapon damage on top, for each Lacerate', [(20 * k, '%d%%' % (20 * k)) for k in range(6)], ('1st', '2nd', '3rd', '4th', '5th', '6th+'), 100)


def f_four():
    a, b = (236, 114, 114, 12), (127, 126, 109, 109)
    return '<div class="two">%s%s</div><p class="nt">Threat a second on each of four enemies, at 40. The one in red is on its way to your healer.</p>' % (columns('Staying on one', [(v, str(v)) for v in a], '1234', 236, (3,)), columns('A new target each Swipe', [(v, str(v)) for v in b], '1234', 236))


FIG = {k[2:]: v for k, v in globals().items() if k.startswith('f_')}


# ---------------------------------------------------------------- the road
def road_svg(d, cls=''):
    a = 50 + d
    p = 'M50 -1V0C50 25 %d 25 %d 50S50 75 50 100V101' % (a, a)
    return '<svg class="rd%s" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ed" d="%s"/><path class="su" d="%s"/></svg>' % (cls, p, p)


def here_of(r):
    """[level, words] for the flag on a page that stands alone: where the character was at Blizzard's last read."""
    try:
        c = json.load(open(os.path.join(ROOT, READ[r['who']]), encoding='utf-8'))
        return c['level'], '%s is here: level %d.' % (c['name'], c['level'])
    except (KeyError, OSError, ValueError):
        return 0, ''


def stop(r, s, k, seen, lvl):
    n, pts, a, z, job, g, num, unit, does, why, o = s
    sid = '%s-%s' % (r['id'], slug(n))
    if sid in seen: sid += '-%d' % z
    seen.append(sid)
    d = 19 if k % 2 else -19
    st = ''.join('<span class="st%s" style="--x:%.2f">%s</span>' % (' tol' if job == 'tol' else '', (1 if d > 0 else -1) * math.sin(math.pi * (i + .5) / pts) ** 2, a + i if a else '') for i in range(pts))
    cls = 'stop' + (' big' if o.get('big') else '') + (' small' if o.get('small') else '') + ('' if a else ' once')
    call = num == 'My call'
    nm = '<p class="num%s">%s</p>' % (' call' if call else '', ('<b>%s</b>%s' % (E(num), ' ' + E(unit) if unit else ''))) if num else ''
    where = '%d point%s, %s. %s.' % (pts, '' if pts == 1 else 's', 'at level 40' if not a else 'level %d' % a if a == z else 'levels %d to %d' % (a, z), WORD.get(r['id'], {}).get(job, NM[job]))
    fig = '<div class="fg">%s</div>' % FIG[o['fig']]() if o.get('fig') else ''
    at, words = here_of(r) if SINGLE else (0, '')
    here = '<p class="here"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M7 3L21 7.500L7 12Z" fill="#e2482f"/></svg>%s</p>' % E(words) if a and a <= at <= z else ''
    return '<li class="%s" id="%s" data-n="%s" data-a="%d" data-z="%d" style="--job:var(--%s)"><div class="tr" aria-hidden="true">%s%s</div><div class="bd"><div class="hd">%s<div><h%d>%s</h%d>%s</div></div><p class="vh">%s</p><p class="does">%s</p><p class="why">%s</p>%s</div>%s</li>' % (
        cls, sid, E(n), a or 10, z, job, road_svg(d), st, med(g), lvl, E(n), lvl, nm, where, E(does), E(why), here, fig)


def tree(r, name, t, rows, first):
    d = TC[r['cls']]
    plan = [d['t'][i][3] for i in d[r['plan']]]
    out, line = '', ''
    glyphs = {}
    for c in r['chapters']:
        for s in c['stops']:
            if not isinstance(s, str):
                for x in parts(r['cls'], s[0]): glyphs.setdefault(x.replace('’', "'"), (s[5], s[4], s[0]))
    glyphs.update({'Demonic Sacrifice': ('rite', 'dam', 'Demonic Sacrifice and Demonic Pact'), 'Demonic Pact': ('pair', 'dam', 'Demonic Sacrifice and Demonic Pact')} if r['id'] == 'demonology' else {})
    for x in d['t']:
        if x[0] != t or x[1] > rows: continue
        c = plan.count(x[3])
        if c:
            g, job, sn = glyphs[x[3]]
            used.add(g)
            out += '<a class="nd%s" href="#%s-%s" style="grid-area:%d/%d;--job:var(--%s)" aria-label="%s, %d point%s">%s<i aria-hidden="true">%d</i></a>' % (' tol' if job == 'tol' else '', r['id'], slug(sn), x[1], x[2], job, E(x[3].replace("'", '’')), c, '' if c == 1 else 's', gl(g), c)
            if x[5] >= 0 and plan.count(d['t'][x[5]][3]):
                q = d['t'][x[5]]
                line += '<path d="M%.2f %.2fL%.2f %.2f"/>' % (q[2] - .5, q[1] - .5, x[2] - .5, x[1] - .5)
        else:
            out += '<span class="nd off" style="grid-area:%d/%d" aria-hidden="true"></span>' % (x[1], x[2])
    return '<div class="tree" style="--n:%d"><h3>%s</h3><div class="gr"><svg viewBox="0 0 4 %d" preserveAspectRatio="none" aria-hidden="true">%s</svg>%s</div></div>' % (rows, name, rows, line, out)


def jobs_of(r):
    c = dict.fromkeys(NM, 0)
    for ch in r['chapters']:
        for s in ch['stops']:
            if not isinstance(s, str): c[s[4]] += s[1]
    return c


def style(g):
    a, b, dark = ROADC[g]
    return '--g:%s;--road:%s;--edge:%s%s' % (art.G[g], a, b, ';--t:#2a1210;--t2:#54301a;--tk:rgba(42,18,16,.2);--box:rgba(255,244,227,.34);--ali2:#14532d' if dark else '')


def ribbon(r):
    cells = []
    for ch in r['chapters']:
        for s in ch['stops']:
            if not isinstance(s, str): cells += [s[4]] * s[1]
    return '<div class="rib" aria-hidden="true">%s</div>' % ''.join('<i class="%s"></i>' % c for c in cells)


def fight(r, L):
    """The rotation at a level, in the same words as the Build tab's."""
    on = [x for x in r['rot'] if x[0] <= L <= x[1]]
    return '<details class="fight"><summary>How you fight at %d</summary><p>Use the first one that’s ready.</p><ol>%s</ol></details>' % (L, ''.join('<li><b>%s</b> %s</li>' % (E(x[2]), E(x[3])) for x in on))


def sign(ch):
    return 'At 40' if ch['from'] == ch['to'] else '%d–%d' % (ch['from'], ch['to'])


def way(r, ch, seen, lvl):
    """The stops of one chapter."""
    grouped = any(isinstance(s, str) for s in ch['stops'])
    h = '<ol class="way">%s' % ('<li class="pic"><div class="tr" aria-hidden="true">%s</div><div class="fg">%s</div></li>' % (road_svg(19), FIG[ch['fig']]()) if ch.get('fig') else '')
    k = 0
    for s in ch['stops']:
        if isinstance(s, str):
            h += '<li class="grp"><div class="tr" aria-hidden="true">%s</div><h%d>%s</h%d></li>' % (road_svg(0), lvl, E(s), lvl)
        else:
            h += stop(r, s, k, seen, lvl + 1 if grouped else lvl)
            k += 1
    return h + '</ol>'


def key(r):
    c = jobs_of(r)
    nm = dict(NM, **WORD.get(r['id'], {}))
    note = dict(tol='Toll: opens the next row')
    return '<ul class="key">%s</ul>' % ''.join('<li><i class="dot %s"></i><b>%d</b> %s</li>' % (j, c[j], note.get(j, nm[j])) for j in NM if c[j])


def page_road(r, nxt):
    first = r['chapters'][0]['g']
    seen, h = [], ''
    h += '<article class="road" id="%s" style="%s" aria-label="%s, %s"%s>' % (r['id'], style(first), r['who'], r['name'], '' if SINGLE or r['who'] not in READ else ' data-read="%s"' % READ[r['who']])
    h += '<header class="top"><div class="sc">%s</div><div class="in intro"><div><h1>%s</h1><p class="lede">%s</p></div>' % (art.SCENES[r['hero']](), E(r['head']), E(r['lede']))
    trees = [tree(r, n, t, rows, k == 0) for k, (n, t, rows) in enumerate(r['trees'])]
    h += '<div class="map" role="group" aria-label="The talent trees. Pick a talent to read why it is there.">%s<div class="side">%s%s</div><p class="tot">%s</p><p class="how">On the road below, each stone is one point, coloured by its job. <b>Bold text</b> says what the talent does, and the text under it why it’s there. <b>My call</b> marks a choice the simulator can’t measure.</p></div></div></header>' % (trees[0], ''.join(trees[1:]), key(r), E(r['total']))
    for ci, ch in enumerate(r['chapters']):
        h += '<section class="ch" style="%s">' % style(ch['g'])
        if ci: h += '<div class="sc">%s</div>' % art.SCENES[ch['g']]()
        h += '<div class="in"><div class="hdr"><div class="tr mk"><span class="plate">%s</span></div><div class="hb"><h2>%s</h2><p>%s</p></div></div>%s%s</div></section>' % (sign(ch), E(ch['h']), E(ch['p']), way(r, ch, seen, 3), fight(r, ch['to']))
    last = r['chapters'][-1]['g']
    h += '<section class="ch past" style="%s"><div class="in"><h2>Roads not taken</h2><ul class="planks">%s</ul><a class="next" href="#%s"><span>%s</span><b>%s, %s</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H19M12 5l8 7l-8 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></section></article>' % (
        style(last), ''.join('<li><b>%s</b><p>%s</p></li>' % (E(a), E(b)) for a, b in r['passed']), nxt['id'], 'Next road' if nxt is not ROADS[0] else 'Back to the first road', nxt['who'], nxt['name'])
    return h


def defs():
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>%s</defs></svg>' % ''.join('<symbol id="g-%s" viewBox="0 0 48 48">%s</symbol>' % (n, GL[n]) for n in sorted(used))


def rem(css):
    """The app sets the text size on the page's root, so type is in rem there: 17px at the ordinary size is 1.0625rem."""
    return re.sub(r'(font(?:-size)?:)([^;}]*)', lambda m: m[1] + re.sub(r'(\d+(?:\.\d+)?)px', lambda x: '%grem' % (float(x[1]) / 16), m[2]), css)


def fragment(r):
    """The road at the foot of the Build tab: the stones in a row, then a band for each chapter, which opens. road.js puts it in
    the page, in a tree of its own (a shadow root), so its styles and the app's never meet."""
    used.clear()
    seen, h = [], '<div class="tally"><div class="in">%s%s<p>%s</p><p class="nt">Each stone is a point, coloured by its job. <b>My call</b> marks a choice the simulator can’t measure.</p></div></div>' % (ribbon(r), key(r), E(r['total']))
    for ch in r['chapters']:
        names = []
        for s in ch['stops']:
            if not isinstance(s, str) and s[0] not in names: names.append(s[0])
        scene = re.sub(r' role="img" aria-label="[^"]*"', ' aria-hidden="true"', art.SCENES[ch['g']]())
        h += '<details class="ch" style="%s" data-a="%d" data-z="%d"><summary><span class="sc">%s</span><span class="in cap"><span class="plate">%s</span><span class="ti"><h3>%s</h3><b class="state"></b><span class="names">%s</span></span></span></summary><div class="in"><p class="say">%s</p>%s%s<button type="button" class="shut">Close %s</button></div></details>' % (
            style(ch['g']), ch['from'], ch['to'], scene, sign(ch), E(ch['h']), E(', '.join(names)), E(ch['p']), way(r, ch, seen, 4), fight(r, ch['to']), sign(ch) if ch['from'] < ch['to'] else 'level %d' % ch['to'])
    h += '<details class="ch past" style="%s"><summary><span class="in cap"><span class="ti"><h3>Roads not taken</h3><span class="names">%s</span></span></span></summary><div class="in"><ul class="planks">%s</ul></div></details>' % (
        style(r['chapters'][-1]['g']), E(', '.join(a for a, b in r['passed'])), ''.join('<li><b>%s</b><p>%s</p></li>' % (E(a), E(b)) for a, b in r['passed']))
    return '<style>\n%s\n%s</style>%s%s' % (rem(CSS).replace(':root{', ':host{').replace('"National Park"', 'Overpass'), BUILDCSS, defs(), h)


CSS = open(os.path.join(HERE, 'roads.css'), encoding='utf-8').read()
BUILDCSS = open(os.path.join(HERE, 'build.css'), encoding='utf-8').read()
JS = open(os.path.join(HERE, 'roads.js'), encoding='utf-8').read()


def check():
    """Every talent, level and count on the page has to be the app's plan."""
    for r in ROADS:
        d = TC[r['cls']]
        plan = [d['t'][i][3] for i in d[r['plan']]]
        tot = collections.Counter()
        for c in r['chapters']:
            for s in c['stops']:
                if isinstance(s, str): continue
                n = parts(r['cls'], s[0])
                n = [x.replace('’', "'") for x in (n if len(n) > 1 else n * s[1])]
                tot.update(n)
                if s[2] and plan[s[2] - 10:s[3] - 9] != n: sys.exit('%s: %s is not at %d to %d in the plan' % (r['id'], s[0], s[2], s[3]))
        if tot != collections.Counter(plan): sys.exit('%s: %s' % (r['id'], dict((tot - collections.Counter(plan)) + (collections.Counter(plan) - tot))))


def build():
    check()
    roads = ''.join(page_road(r, ROADS[(i + 1) % len(ROADS)]) for i, r in enumerate(ROADS))
    # the tabs: a character's two roads one above the other on a phone, all in a row on a wide screen
    tab = {'enhancement': '#a83a30', 'restoration': '#0f7680', 'affliction': '#3a7a47', 'demonology': '#a3281f', 'cat': '#a34a17', 'bear': '#7a4a2c'}
    nav = '<nav class="nav" aria-label="The six plans"><div class="tabs">%s</div></nav><div class="ribs">%s</div>' % (''.join('<a href="#%s" data-r="%s" style="--c:%s;--k:%d;--l:%d"><span>%s</span> %s</a>' % (r['id'], r['id'], tab[r['id']], i // 2 + 1, i % 2 + 1, r['who'], r['name']) for i, r in enumerate(ROADS)), ''.join('<div class="rb" data-r="%s">%s</div>' % (r['id'], ribbon(r)) for r in ROADS))
    foot = '''<footer class="foot"><div class="in"><h2>Where the numbers come from</h2>
<div class="cols"><p>Each number compares the plan with and without that talent, at the level you finish it. The talents Brakka already has were measured at 30, and the first 31 points of a second spec at 40.</p>
<p>Enhancement and Affliction were tested alone, against one enemy of your level that’s facing you. Demonology had somebody else holding the enemy, averaged over a short fight and a two-minute one. Restoration comes from Blizzard’s spell numbers over a three-minute fight, because the simulator doesn’t cover healing.</p>
<p>The cat was tested alone too, as a bear up to 19. The bear was tested in a dungeon, on one enemy, a pack of three and a boss: its numbers are threat, or how long it lasts without a healer. A Druid’s own attributes below 60 are an estimate, because I haven’t seen one of yours yet.</p>
<p><b>My call</b> means the simulator can’t show it, so it’s judgement. That covers threat, range, travel and interrupted spells. Treat anything under 1% as a tie.</p></div>
<p class="src">Tested from 23 to 31 December 2026 in <a href="https://github.com/wowsims/forever">WoWSims Forever</a>, which reads its spells from Blizzard’s game files, with the hotfixes up to 22 December.</p></div></footer>'''
    font = 'fonts/national-park.woff2'
    if SINGLE: font = 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(ROOT, font), 'rb').read()).decode()
    extra = '' if SINGLE else '<link rel="icon" href="icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icon-180.png"><meta name="theme-color" content="#17131c">\n'
    home = '' if SINGLE else '<div class="home"><a href="./#more">More</a></div>'
    head = '''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>Six roads to 60</title>
<meta name="claude:search" content="An illustrated walk through six World of Warcraft: Forever talent builds: Enhancement and Restoration Shaman, Affliction and Demonology Warlock, Feral cat and Bear tank Druid. Each build is a winding road from level 10 to 60, with a coloured stone for every talent point, the reason it is there and what it adds. Also a talent guide, levelling build explainer, talent tree map.">
<meta name="viewport" content="width=device-width, initial-scale=1">
%s<style>
@font-face{font-family:"National Park";src:url(%s) format("woff2");font-weight:200 800;font-display:swap}
%s</style></head><body>
''' % (extra, font, CSS)
    out = head + defs() + home + nav + '<main>' + roads + '</main>' + foot + '<script>\n' + JS + '</script></body></html>'
    return out


if __name__ == '__main__':
    pages = {SINGLE or os.path.join(ROOT, 'roads.html'): build()}
    if not SINGLE: pages.update({os.path.join(ROOT, 'roads', r['id'] + '.html'): fragment(r) for r in ROADS})
    old = [f for f, t in pages.items() if not os.path.exists(f) or open(f, encoding='utf-8').read() != t]
    if '--check' in sys.argv:
        if old: sys.exit('Out of date: %s. Run python3 tools/roads/build.py' % ', '.join(os.path.basename(f) for f in old))
        sys.exit(print('The roads are up to date.'))
    for f in old:
        os.makedirs(os.path.dirname(os.path.abspath(f)), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(pages[f])
    print('; '.join('%s %.0f KB' % (os.path.basename(f), len(t.encode()) / 1024) for f, t in pages.items()))
