"""Landscapes for the talent walk-through: flat, screen-printed shapes, one light direction in each scene."""
import math, random

W = 1600
_id = [0]


def uid(p='c'):
    _id[0] += 1
    return '%s%d' % (p, _id[0])


def f(v):
    s = '%.1f' % v
    return s[:-2] if s.endswith('.0') else s


def pts(ps):
    return ' '.join(f(x) + ',' + f(y) for x, y in ps)


def poly(ps, fill, **k):
    return '<polygon points="%s" fill="%s"%s/>' % (pts(ps), fill, attrs(k))


def attrs(k):
    if k.get('class') == 'pulse' and 'opacity' in k:   # the movement sets opacity, so the shape keeps its own
        k = dict(k); o = k.pop('opacity'); k['fill-opacity'] = k['stroke-opacity'] = o
    return ''.join(' %s="%s"' % (a.replace('_', '-'), v) for a, v in k.items())


def path(d, fill='none', **k):
    return '<path d="%s" fill="%s"%s/>' % (d, fill, attrs(k))


def circ(x, y, r, fill, **k):
    return '<circle cx="%s" cy="%s" r="%s" fill="%s"%s/>' % (f(x), f(y), f(r), fill, attrs(k))


def ell(x, y, rx, ry, fill, **k):
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"%s/>' % (f(x), f(y), f(rx), f(ry), fill, attrs(k))


def rect(x, y, w, h, fill, r=0, **k):
    return '<rect x="%s" y="%s" width="%s" height="%s" fill="%s"%s%s/>' % (f(x), f(y), f(w), f(h), fill, ' rx="%s"' % f(r) if r else '', attrs(k))


def g(inner, **k):
    return '<g%s>%s</g>' % (attrs(k), inner)


def smooth(ps):
    """Catmull-Rom through the points, as cubic curves."""
    d = 'M%s %s' % (f(ps[0][0]), f(ps[0][1]))
    for i in range(len(ps) - 1):
        p0 = ps[i - 1] if i else ps[0]
        p1, p2 = ps[i], ps[i + 1]
        p3 = ps[i + 2] if i + 2 < len(ps) else p2
        d += 'C%s %s %s %s %s %s' % tuple(f(v) for v in (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]))
    return d


def grad(stops, x2=0, y2=1):
    i = uid('g')
    return i, '<linearGradient id="%s" x1="0" y1="0" x2="%s" y2="%s">%s</linearGradient>' % (i, x2, y2, ''.join('<stop offset="%s" stop-color="%s"/>' % (o, c) for o, c in stops))


def sky(H, stops):
    i, d = grad(stops)
    return '<defs>%s</defs>' % d + rect(0, 0, W, H, 'url(#%s)' % i)


def clip(shape, inner):
    i = uid('k')
    return '<clipPath id="%s">%s</clipPath><g clip-path="url(#%s)">%s</g>' % (i, shape, i, inner)


def hills(seed, base, amp, H, fill, waves=3.0, step=80, edge=None):
    r = random.Random(seed)
    a, b, c = (r.uniform(0, 6.28) for _ in range(3))
    ps = [(x, base - amp * (.55 * math.sin(waves * x / W * 6.28 + a) + .3 * math.sin(waves * 1.9 * x / W * 6.28 + b) + .15 * math.sin(waves * 3.7 * x / W * 6.28 + c))) for x in range(-step, W + 2 * step, step)]
    d = smooth(ps)
    out = path(d + 'L%d %dL%d %dZ' % (W + step, H, -step, H), fill)
    if edge:
        out += path(d, 'none', stroke=edge, stroke_width=5, stroke_opacity=.55)
    return out


def mesa(x0, x1, top, base, lit, shade, seed=1, band=None, rim=None, cap=0):
    """A flat-topped rock with cliffs, a ledge and a skirt of rubble. Lit from the left."""
    r = random.Random(seed)
    h = base - top
    w = x1 - x0
    sk = min(.55 * h, .5 * w)
    j = lambda s: r.uniform(-s, s)
    L = [(x0, top), (x0 - 5, top + .1 * h), (x0 - 7 + j(3), top + .3 * h), (x0 - 17, top + .36 * h), (x0 - 21 + j(4), top + .6 * h), (x0 - 24 - .28 * sk, top + .76 * h), (x0 - 24 - sk, base)]
    R = [(x1, top + cap), (x1 + 6, top + .12 * h), (x1 + 9 + j(3), top + .33 * h), (x1 + 20, top + .38 * h), (x1 + 23 + j(4), top + .62 * h), (x1 + 26 + .28 * sk, top + .77 * h), (x1 + 26 + sk, base)]
    T = [(x0 + w * t, top + cap * t + j(3) + (5 if k % 2 else 0)) for k, t in enumerate((.18, .34, .5, .7, .86))]
    ps = L[::-1] + T + R
    s = '<polygon points="%s"/>' % pts(ps)
    cut = x0 + w * r.uniform(.56, .66)
    sh = [(cut, top - 9), (cut + 6, top + .2 * h), (cut - 10, top + .37 * h), (cut + 4, top + .6 * h), (cut - .1 * sk, top + .78 * h), (cut - .3 * sk, base), (x1 + 80 + sk, base), (x1 + 80 + sk, top - 9)]
    inner = poly(sh, shade)
    if band:
        for t, hh in ((.13, .045), (.24, .03), (.47, .04)):
            inner += rect(x0 - 60, top + t * h, w + 140, hh * h, band, opacity=.5)
    if rim:
        inner += poly([(x0 - 12, top - 9), (x0 + 9, top - 9), (x0 + 3, top + .3 * h), (x0 - 8, top + .36 * h), (x0 - 12, top + .6 * h), (x0 - 34, top + .6 * h), (x0 - 34, top)], rim)
    for k in range(3):
        x = x0 + w * (.12 + .15 * k) + j(6)
        inner += rect(x, top + .1 * h, 4, .22 * h, shade, opacity=.55)
    return poly(ps, lit) + clip(s, inner)


def cloud(x, y, s, top, under, flat=True):
    blobs = [(-92, 0, 34), (-50, -26, 44), (4, -44, 58), (62, -22, 44), (104, 2, 30)]
    sh = ''.join(circ(x + a * s, y + b * s, r * s, '#000') for a, b, r in blobs) + rect(x - 126 * s, y - 4 * s, 262 * s, 38 * s, '#000', 19 * s)
    sh = sh.replace(' fill="#000"', '')
    i = uid('k')
    body = ''.join(circ(x + a * s, y + b * s, r * s, top) for a, b, r in blobs) + rect(x - 126 * s, y - 4 * s, 262 * s, 38 * s, top, 19 * s)
    low = ''.join(circ(x + a * s + 10 * s, y + (b + 34) * s, r * s * .92, under) for a, b, r in blobs) + rect(x - 126 * s, y + 14 * s, 262 * s, 30 * s, under)
    return body + '<clipPath id="%s">%s</clipPath><g clip-path="url(#%s)">%s</g>' % (i, sh, i, low)


def bank(seed, y, depth, fill, n=13, spread=1.0):
    """A bank of storm cloud hanging from the top of the picture."""
    r = random.Random(seed)
    out = rect(0, -10, W, y + 10, fill)
    for k in range(n):
        x = W * (k + .5) / n + r.uniform(-40, 40)
        out += ell(x, y + r.uniform(-.2, .25) * depth, W / n * .82 * spread, depth * r.uniform(.6, 1.05), fill)
    return out


def bolt(x, y, x2, y2, w, fill, seed=1, n=6, **k):
    r = random.Random(seed)
    c = []
    for i in range(n + 1):
        t = i / n
        o = 0 if i in (0, n) else (1 if i % 2 else -1) * r.uniform(.09, .15) * (y2 - y)
        c.append((x + (x2 - x) * t + o, y + (y2 - y) * t + (r.uniform(-.03, .03) * (y2 - y) if 0 < i < n else 0)))
    L = [(px - w * (1 - i / n) * .5, py) for i, (px, py) in enumerate(c)]
    R = [(px + w * (1 - i / n) * .5 + (1 if i < n else 0), py + 3) for i, (px, py) in enumerate(c)]
    return poly(L + R[::-1], fill, **k)


def stars(seed, n, H, fill='#fff', top=0):
    r = random.Random(seed)
    out = ''
    for k in range(n):
        s = r.choice((1.3, 1.3, 1.8, 2.4))
        out += circ(r.uniform(0, W), top + r.uniform(0, 1) ** 1.3 * H, s, fill, opacity=f(r.uniform(.45, 1)) if False else '%.2f' % r.uniform(.45, 1))
    return out


def sparkle(x, y, s, fill, **k):
    return path('M%s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sZ' % tuple(f(v) for v in (x, y - s, x, y, x + s, y, x, y, x, y + s, x, y, x - s, y, x, y, x, y - s)), fill, **k)


def flame(x, y, h, c1, c2, c3):
    def one(s, dy, fill):
        w = h * .36 * s
        hh = h * s
        yy = y - dy
        return path('M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ' % tuple(f(v) for v in (
            x, yy, x - w * 1.2, yy, x - w * 1.25, yy - hh * .42, x - w * .45, yy - hh * .62,
            x - w * .5, yy - hh * .46, x - w * .05, yy - hh * .5, x + w * .05, yy - hh,
            x + w * .5, yy - hh * .78, x + w * .35, yy - hh * .6, x + w * .72, yy - hh * .5,
            x + w * 1.25, yy - hh * .25, x + w * .95, yy, x, yy)), fill)
    return one(1, 0, c1) + one(.7, h * .01, c2) + one(.4, h * .01, c3)


def campfire(x, y, s, glow='#ffb347'):
    out = ell(x, y + 4 * s, 150 * s, 26 * s, glow, opacity=.22) + ell(x, y + 4 * s, 86 * s, 15 * s, glow, opacity=.35)
    out += g(rect(x - 48 * s, y - 9 * s, 96 * s, 15 * s, '#5a2a1c', 7 * s), transform='rotate(9 %s %s)' % (f(x), f(y))) + g(rect(x - 48 * s, y - 9 * s, 96 * s, 15 * s, '#7c3d24', 7 * s), transform='rotate(-9 %s %s)' % (f(x), f(y)))
    out += g(flame(x, y - 4 * s, 92 * s, '#ff7a2f', '#ffb32e', '#fff0b8'), **{'class': 'flick'})
    return out


def totem(x, y, s, wood='#7a3f2b', dark='#4b2223', paint='#3fa7d6', ivory='#f8e6c6', glow='#c9f4ff'):
    """A carved pole of three heads. Our own design: a sleeper, a bird and a storm face. x is the middle, y the foot."""
    q = lambda a, b: (x + a * s, y + b * s)
    out = ell(x + 46 * s, y + 2 * s, 130 * s, 15 * s, '#000', opacity=.22)
    # wings behind
    for sg in (-1, 1):
        base = [(sg * 40, -262), (sg * 96, -300), (sg * 176, -306), (sg * 166, -280), (sg * 140, -276), (sg * 150, -254), (sg * 118, -254), (sg * 124, -232), (sg * 92, -234), (sg * 84, -212), (sg * 40, -204)]
        out += poly([q(a, b) for a, b in base], wood if sg < 0 else dark)
        out += poly([q(a, b) for a, b in [(sg * 40, -262), (sg * 96, -300), (sg * 176, -306), (sg * 170, -294), (sg * 98, -286), (sg * 40, -248)]], paint if sg < 0 else '#2a7fae')
    # pole
    body = '<path d="M%s %sL%s %sQ%s %s %s %sL%s %sQ%s %s %s %sL%s %sZ"/>' % tuple(f(v) for v in (*q(-58, 0), *q(-52, -380), *q(-50, -402), *q(-30, -404), *q(30, -404), *q(50, -402), *q(52, -380), *q(58, 0)))
    out += body.replace('/>', ' fill="%s"/>' % wood)
    inn = poly([q(14, -420), q(80, -420), q(80, 20), q(20, 20)], dark, opacity=.75)
    inn += ''.join(rect(x - 70 * s, y + b * s, 140 * s, 9 * s, dark) for b in (-136, -272))
    inn += ''.join(rect(x - 70 * s, y + (b + 9) * s, 140 * s, 5 * s, ivory, opacity=.55) for b in (-136, -272))
    out += clip(body, inn)
    # sleeper
    for sg in (-1, 1):
        out += path('M%s %sQ%s %s %s %s' % tuple(f(v) for v in (*q(sg * 40, -92), *q(sg * 26, -78), *q(sg * 12, -92))), 'none', stroke=ivory, stroke_width=f(7 * s), stroke_linecap='round')
    out += path('M%s %sL%s %sL%s %sL%s %sZ' % tuple(f(v) for v in (*q(-38, -52), *q(38, -52), *q(30, -22), *q(-30, -22))), dark) + poly([q(-34, -52), q(-24, -36), q(-14, -52), q(-4, -36), q(6, -52), q(16, -36), q(26, -52), q(34, -52)], ivory)
    out += rect(x - 60 * s, y - 118 * s, 120 * s, 10 * s, paint)
    # bird
    for sg in (-1, 1):
        out += circ(*q(sg * 27, -222), 14 * s, ivory) + circ(*q(sg * 27, -220), 7 * s, dark)
    out += poly([q(-17, -212), q(17, -212), q(0, -164)], '#ffb52e') + poly([q(0, -212), q(17, -212), q(0, -164)], '#d98418')
    out += poly([q(-46, -248), q(-10, -234), q(-10, -242), q(-46, -258)], ivory) + poly([q(46, -248), q(10, -234), q(10, -242), q(46, -258)], ivory)
    # storm face
    for sg in (-1, 1):
        out += circ(*q(sg * 25, -336), 26 * s, glow, opacity=.28, **{'class': 'pulse'}) + poly([q(sg * 44, -350), q(sg * 9, -334), q(sg * 14, -322), q(sg * 40, -326)], glow)
        out += path('M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ' % tuple(f(v) for v in (*q(sg * 34, -392), *q(sg * 60, -420), *q(sg * 92, -424), *q(sg * 98, -466), *q(sg * 118, -416), *q(sg * 82, -384), *q(sg * 48, -372))), ivory if sg < 0 else '#d9c3a0')
    out += path('M%s %sL%s %sL%s %sL%s %sL%s %sL%s %sZ' % tuple(f(v) for v in (*q(-30, -304), *q(30, -304), *q(24, -286), *q(8, -294), *q(-8, -286), *q(-24, -294))), ivory)
    out += poly([q(-9, -404), q(0, -446), q(9, -404)], paint) + poly([q(-26, -404), q(-19, -430), q(-9, -404)], paint) + poly([q(26, -404), q(19, -430), q(9, -404)], '#2a7fae')
    return out


def cactus(x, y, s, c='#3e6b52', d='#2c4f40'):
    out = ''
    for px, py, w, h in ((0, 0, 20, 112), (-34, -40, 14, 44), (32, -54, 14, 40)):
        out += rect(x + (px - w / 2) * s, y + (py - h) * s, w * s, h * s, c, w * s / 2) + rect(x + (px + w * .08) * s, y + (py - h) * s, w * .42 * s, h * s, d, w * s * .21)
    out += rect(x - 40 * s, y - 50 * s, 40 * s, 13 * s, c, 6 * s) + rect(x, y - 64 * s, 38 * s, 13 * s, d, 6 * s)
    return out


def bush(x, y, s, c, d):
    return ell(x, y, 40 * s, 17 * s, d) + circ(x - 18 * s, y - 9 * s, 17 * s, c) + circ(x + 6 * s, y - 16 * s, 20 * s, c) + circ(x + 25 * s, y - 6 * s, 15 * s, d)


def road(points, w0, w1, fill, dash=None):
    """A road seen going away: points from the far end to the near end, its width growing from w0 to w1."""
    n = len(points)
    L, R = [], []
    for i, (x, y) in enumerate(points):
        w = w0 + (w1 - w0) * (i / (n - 1)) ** 1.6
        L.append((x - w / 2, y))
        R.append((x + w / 2, y))
    d = smooth(L) + 'L' + smooth(R[::-1])[1:] + 'Z'
    out = path(d, fill)
    if dash:
        for i in range(n - 1):
            (a, b), (c, e) = points[i], points[i + 1]
            t0, t1 = .3, .7
            w = (w0 + (w1 - w0) * ((i + .5) / (n - 1)) ** 1.6) * .07
            p = [(a + (c - a) * t0 - w, b + (e - b) * t0), (a + (c - a) * t0 + w, b + (e - b) * t0), (a + (c - a) * t1 + w * 1.3, b + (e - b) * t1), (a + (c - a) * t1 - w * 1.3, b + (e - b) * t1)]
            out += poly(p, dash)
    return out


def wolf(x, y, s, fill, **k):
    """A wolf at full run, facing right. Box about 260 by 130; x, y is the middle of its back foot line."""
    p = [(258, -92), (246, -84), (236, -80), (226, -78), (216, -70), (208, -56), (214, -44), (232, -30), (250, -14), (262, -10), (258, -2), (244, -4), (222, -20), (200, -34), (192, -36), (196, -20), (184, -4), (170, 4), (158, 4), (164, -4), (176, -14), (178, -26), (166, -40),
         (140, -42), (112, -42), (92, -36), (74, -26), (52, -8), (34, 4), (20, 6), (20, -2), (34, -8), (48, -24), (52, -36), (40, -26), (22, -16), (4, -4), (-8, -4), (-6, -12), (10, -20), (30, -36), (44, -56), (50, -66), (30, -66), (6, -62), (-18, -54), (-38, -44), (-30, -58), (-8, -72), (18, -80), (46, -84),
         (80, -90), (120, -92), (160, -96), (186, -104), (198, -116), (204, -130), (212, -118), (220, -128), (226, -114), (238, -106), (250, -100)]
    d = smooth([(x + (a - 110) * s, y + b * s) for a, b in p])
    return path(d + 'Z', fill, **k)


def birds(x, y, s, c):
    out = ''
    for a, b, k in ((0, 0, 1), (46, -18, .8), (78, 10, .66)):
        out += path('M%s %sq%s %s %s %sq%s %s %s %s' % tuple(f(v) for v in (x + a * s, y + b * s, 9 * k * s, -12 * k * s, 18 * k * s, 0, 9 * k * s, -12 * k * s, 18 * k * s, 0)), 'none', stroke=c, stroke_width=f(3.4 * k * s), stroke_linecap='round')
    return out


def tent(x, y, s):
    return poly([(x - 82 * s, y), (x, y - 104 * s), (x + 82 * s, y)], '#c9573c') + poly([(x, y - 104 * s), (x + 82 * s, y), (x + 24 * s, y)], '#8c332f') + poly([(x - 20 * s, y), (x, y - 72 * s), (x + 22 * s, y)], '#2a1626') + poly([(x - 8 * s, y - 112 * s), (x + 2 * s, y - 100 * s), (x + 12 * s, y - 116 * s), (x + 4 * s, y - 92 * s), (x - 4 * s, y - 92 * s)], '#f3dcb4')


def deadtree(x, y, h, c, seed=3, lean=0., leaves=None, depth=6):
    r = random.Random(seed)
    out, tips = [], []

    def br(x, y, a, l, w, d):
        x2, y2 = x + math.cos(a) * l, y + math.sin(a) * l
        cx, cy = x + math.cos(a + r.uniform(-.35, .35)) * l * .55, y + math.sin(a) * l * .5
        out.append('<path d="M%s %sQ%s %s %s %s" stroke-width="%s"/>' % (f(x), f(y), f(cx), f(cy), f(x2), f(y2), f(w)))
        if d == 0:
            tips.append((x2, y2))
            return
        n = 2 if d > 1 or r.random() < .7 else 3
        for k in range(n):
            br(x2, y2, a + (k - (n - 1) / 2) * r.uniform(.62, .98) + r.uniform(-.14, .14), l * r.uniform(.66, .82), w * .66, d - 1)
    br(x, y, -math.pi / 2 + lean, h * .3, h * .085, depth - 1)
    s = '<g fill="none" stroke="%s" stroke-linecap="round">%s</g>' % (c, ''.join(out))
    if leaves:
        a, b = leaves
        for i, (tx, ty) in enumerate(tips):
            s += circ(tx, ty, h * r.uniform(.035, .06), a if i % 3 else b)
    return s


def mushroom(x, y, h, cap, under, stem='#e8dcc6', stem2='#b9a98f', spot='#fff3c9', glow=None, lean=0):
    w = h * .92
    tx = x + lean * h
    top = y - h
    out = ''
    if glow:
        out += ell(tx, top + h * .22, w * .95, h * .42, glow, opacity=.16, **{'class': 'pulse'})
    out += path('M%s %sQ%s %s %s %sL%s %sQ%s %s %s %sZ' % tuple(f(v) for v in (x - h * .09, y, x - h * .05 + lean * h * .3, y - h * .5, tx - h * .07, top + h * .2, tx + h * .07, top + h * .2, x + h * .07 + lean * h * .3, y - h * .5, x + h * .11, y)), stem)
    out += path('M%s %sQ%s %s %s %sL%s %sQ%s %s %s %sZ' % tuple(f(v) for v in (x + h * .02, y, x + h * .02 + lean * h * .3, y - h * .5, tx + h * .01, top + h * .2, tx + h * .07, top + h * .2, x + h * .07 + lean * h * .3, y - h * .5, x + h * .11, y)), stem2)
    out += ell(tx, top + h * .24, w * .5, h * .085, under)
    d = 'M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sQ%s %s %s %sZ' % tuple(f(v) for v in (tx - w * .53, top + h * .25, tx - w * .5, top - h * .02, tx - w * .2, top - h * .1, tx, top - h * .1, tx + w * .2, top - h * .1, tx + w * .5, top - h * .02, tx + w * .53, top + h * .25, tx, top + h * .12, tx - w * .53, top + h * .25))
    out += path(d, cap)
    out += clip('<path d="%s"/>' % d, path('M%s %sC%s %s %s %s %s %sL%s %sZ' % tuple(f(v) for v in (tx + w * .1, top - h * .14, tx + w * .34, top, tx + w * .3, top + h * .16, tx + w * .1, top + h * .3, tx + w * .7, top + h * .3)), '#000', opacity=.2) + ''.join(ell(tx + a * w, top + b * h, c * w, c * w * .72, spot, opacity=.85) for a, b, c in ((-.3, .1, .055), (-.12, -.01, .075), (.14, .04, .05), (.32, .13, .06), (.02, .12, .035))))
    return out


def stone(x, y, w, h, lit, shade, seed=1, rune=None):
    r = random.Random(seed)
    j = lambda s: r.uniform(-s, s)
    ps = [(x - w * .5, y), (x - w * .47 + j(5), y - h * .5), (x - w * .36, y - h * .93 + j(6)), (x - w * .1, y - h), (x + w * .3, y - h * .95 + j(6)), (x + w * .46 + j(4), y - h * .55), (x + w * .5, y)]
    s = '<polygon points="%s"/>' % pts(ps)
    c = x + w * r.uniform(.02, .14)
    inner = poly([(c, y - h * 1.1), (c + 5, y - h * .6), (c - 7, y - h * .3), (c + 3, y), (x + w, y), (x + w, y - h * 1.1)], shade)
    if rune:
        rx, ry, z = x - w * .16, y - h * .56, w * .2
        inner += path('M%s %sL%s %sM%s %sL%s %sL%s %s' % tuple(f(v) for v in (rx, ry - z * 1.3, rx, ry + z * 1.3, rx - z * .8, ry - z * .4, rx, ry + z * .3, rx + z * .8, ry - z * .7)), 'none', stroke=rune, stroke_width=f(w * .055), stroke_linecap='round', **{'class': 'pulse'})
    return poly(ps, lit) + clip(s, inner)


def spire(x, y, w, h, body, shade, roof, roof2, win, lean=0):
    """A round tower with a pointed roof."""
    t = y - h
    out = poly([(x - w * .5, y), (x - w * .4 + lean, t), (x + w * .4 + lean, t), (x + w * .5, y)], body) + poly([(x + w * .08, y), (x + w * .06 + lean, t), (x + w * .4 + lean, t), (x + w * .5, y)], shade)
    out += poly([(x - w * .66 + lean, t + 6), (x + lean * 1.5 + w * .04, t - w * 1.55), (x + w * .66 + lean, t + 6)], roof) + poly([(x + w * .06 + lean, t + 6), (x + lean * 1.5 + w * .04, t - w * 1.55), (x + w * .66 + lean, t + 6)], roof2)
    for a, b in win:
        out += path('M%s %sv%sa%s %s 0 0 1 %s 0v%sz' % tuple(f(v) for v in (x + a * w - w * .07 + lean * (1 - (y - (y - h * b)) / h * 0), y - h * b, -w * .16, w * .07, w * .07, w * .14, w * .16)), '#d6ff8f', **{'class': 'pulse'})
    return out


def imp(x, y, s, body='#d8432f', dark='#9b2430', eye='#ffe27a'):
    """A small demon of our own: big ears, two short horns, a thin tail, one hand holding a flame. Faces left."""
    q = lambda a, b: (x + a * s, y + b * s)
    out = ell(x, y + 2 * s, 42 * s, 7 * s, '#000', opacity=.3)
    out += path('M%s %sC%s %s %s %s %s %s' % tuple(f(v) for v in (*q(16, -24), *q(60, -8), *q(62, -52), *q(46, -62))), 'none', stroke=dark, stroke_width=f(5 * s), stroke_linecap='round') + poly([q(38, -58), q(46, -80), q(56, -58)], dark)
    for sg, c in ((1, dark), (-1, body)):
        out += path('M%s %sQ%s %s %s %sL%s %s' % tuple(f(v) for v in (*q(sg * 8, -30), *q(sg * 20, -22), *q(sg * 12, -8), *q(sg * 16 - 6, 0))), 'none', stroke=c, stroke_width=f(9 * s), stroke_linecap='round', stroke_linejoin='round')
    out += ell(*q(0, -40), 19 * s, 22 * s, body) + path('M%s %sA%s %s 0 0 1 %s %sZ' % tuple(f(v) for v in (*q(4, -61), 19 * s, 22 * s, *q(4, -19))), dark)
    out += path('M%s %sQ%s %s %s %s' % tuple(f(v) for v in (*q(-13, -48), *q(-34, -44), *q(-38, -62))), 'none', stroke=body, stroke_width=f(7 * s), stroke_linecap='round')
    out += path('M%s %sQ%s %s %s %s' % tuple(f(v) for v in (*q(14, -48), *q(30, -38), *q(22, -28))), 'none', stroke=dark, stroke_width=f(7 * s), stroke_linecap='round')
    out += poly([q(-22, -82), q(-58, -100), q(-28, -68)], body) + poly([q(22, -82), q(58, -98), q(28, -68)], dark)
    out += poly([q(-16, -96), q(-22, -120), q(-5, -100)], '#f6dfb8') + poly([q(16, -96), q(22, -120), q(5, -100)], '#c9ab7f')
    out += ell(*q(0, -78), 29 * s, 24 * s, body) + path('M%s %sA%s %s 0 0 1 %s %sQ%s %s %s %sZ' % tuple(f(v) for v in (*q(8, -101), 29 * s, 24 * s, *q(8, -55), *q(17, -78), *q(8, -101))), dark)
    out += poly([q(-20, -86), q(-5, -80), q(-7, -74), q(-18, -76)], eye) + poly([q(16, -86), q(3, -80), q(5, -74), q(14, -76)], eye)
    out += path('M%s %sQ%s %s %s %sL%s %sL%s %sL%s %sL%s %sZ' % tuple(f(v) for v in (*q(-16, -68), *q(-2, -58), *q(12, -68), *q(7, -64), *q(3, -67), *q(-3, -62), *q(-9, -67))), '#3a0d18')
    out += g(flame(x - 39 * s, y - 62 * s, 42 * s, '#ff7a2f', '#ffc23e', '#fff3c4'), **{'class': 'flick'})
    return out


def succubus_shape(x, y, s, fill, **k):
    """A winged shade, only an outline in the smoke: two wings, horns and a trailing tail."""
    q = lambda a, b: '%s %s' % (f(x + a * s), f(y + b * s))
    d = 'M' + q(0, -96) + 'C' + ' '.join((q(16, -96), q(18, -72), q(10, -66))) + 'C' + ' '.join((q(26, -60), q(22, -34), q(14, -20))) + 'C' + ' '.join((q(12, 4), q(6, 14), q(0, 34))) + 'C' + ' '.join((q(-6, 14), q(-12, 4), q(-14, -20))) + 'C' + ' '.join((q(-22, -34), q(-26, -60), q(-10, -66))) + 'C' + ' '.join((q(-18, -72), q(-16, -96), q(0, -96))) + 'Z'
    out = path(d, fill, **k)
    for sg in (-1, 1):
        out += path('M' + q(sg * 12, -58) + 'C' + ' '.join((q(sg * 40, -112), q(sg * 86, -118), q(sg * 108, -96))) + 'C' + ' '.join((q(sg * 92, -88), q(sg * 88, -74), q(sg * 90, -58))) + 'C' + ' '.join((q(sg * 74, -64), q(sg * 62, -54), q(sg * 60, -36))) + 'C' + ' '.join((q(sg * 46, -46), q(sg * 28, -42), q(sg * 14, -26))) + 'Z', fill, **k)
        out += path('M' + q(sg * 8, -90) + 'C' + ' '.join((q(sg * 16, -104), q(sg * 26, -104), q(sg * 24, -122))) + 'C' + ' '.join((q(sg * 38, -102), q(sg * 24, -88), q(sg * 12, -80))) + 'Z', fill, **k)
    return out


def embers(seed, n, x0, x1, y0, y1, cols):
    r = random.Random(seed)
    return ''.join(circ(r.uniform(x0, x1), r.uniform(y0, y1), r.choice((2, 2.6, 3.6, 4.6)), r.choice(cols), opacity='%.2f' % r.uniform(.5, 1), **({'class': 'drift'} if k % 3 == 0 else {})) for k in range(n))


def mist(y, h, fill, o=.5, seed=2):
    r = random.Random(seed)
    return ''.join(ell(W * (k + .5) / 7 + r.uniform(-60, 60), y + r.uniform(-.25, .25) * h, r.uniform(190, 300), h * r.uniform(.28, .5), fill, opacity=o) for k in range(7))


def svg(H, inner, label, cls=''):
    return '<svg class="%s" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMax slice" role="img" aria-label="%s">%s</svg>' % (cls, W, H, label, inner)


# ---------------------------------------------------------------- scenes

G = dict(e1='#8a2b2a', e2='#f2b04e', e3='#262c5e', e4='#0e2a40', r1='#0b5a63', r2='#0c3950', a1='#2c5c37', a2='#0f3f3a', a3='#3a2468', a4='#1c1238', d1='#6d1822', d2='#25101f', c1='#7b3a1c', c2='#47622a', c3='#1f3350', c4='#2f6a63', b1='#4a2c1d', b2='#2b2f45')


def e1():
    H = 640
    s = sky(H, [(0, '#ef6f57'), (.45, '#f9a67c'), (.78, '#ffdca6')])
    s += circ(590, 356, 92, '#fff1cb') + circ(590, 356, 140, '#fff1cb', opacity=.25)
    s += bank(5, 40, 76, '#7d3f5e', 12) + bank(9, 14, 58, '#5a2c50', 12)
    s += bolt(1128, 74, 1082, 376, 26, '#fff6dc', 4, 7, **{'class': 'flash'}) + bolt(1104, 214, 1180, 330, 13, '#fff6dc', 8, 5, **{'class': 'flash'})
    s += mesa(80, 330, 330, 500, '#eb9b78', '#d88567', 3) + mesa(1010, 1240, 372, 500, '#e58f70', '#d27a60', 6) + mesa(1360, 1560, 316, 500, '#eb9b78', '#d88567', 8)
    s += hills(3, 478, 12, H, '#d9755a', 2)
    s += mesa(-60, 190, 372, 556, '#cc543f', '#a23f3a', 11, '#b6473a', '#ea7a57') + mesa(1210, 1470, 352, 560, '#cc543f', '#a23f3a', 13, '#b6473a', '#ea7a57') + mesa(452, 566, 420, 548, '#c64f3c', '#9c3c38', 17, '#b04438', '#e6744f')
    s += hills(8, 540, 10, H, '#ad3d36', 2.2)
    s += road([(676, 528), (720, 540), (700, 556), (640, 578), (610, 606), (640, 648)], 10, 150, '#f3b98c')
    s += cactus(1150, 588, .82, '#5b6b46', '#43523a') + cactus(372, 578, .62, '#5b6b46', '#43523a')
    s += path('M-20 604Q300 574 520 610T1000 600T1620 590V650H-20Z', G['e1'])
    s += totem(900, 614, 1.12)
    s += bush(1240, 616, 1.1, '#6f2a30', '#4e1c25') + bush(300, 622, 1.2, '#6f2a30', '#4e1c25')
    return svg(H, s, 'A carved totem beside a road through red mesas at dawn, with lightning in the distance.', 'hero')


def e2():
    H = 420
    s = sky(H, [(0, '#2487c4'), (.7, '#a9def0'), (1, '#e4f6ee')])
    s += circ(1040, 74, 44, '#fff7d8') + cloud(620, 118, .92, '#ffffff', '#d3ecf4') + cloud(1230, 150, .62, '#ffffff', '#d3ecf4') + cloud(220, 92, .7, '#ffffff', '#d3ecf4')
    s += mesa(40, 260, 216, 330, '#eda67a', '#db8d66', 4) + mesa(1290, 1520, 200, 330, '#eda67a', '#db8d66', 7)
    # a rock arch
    s += path('M520 336C530 250 560 196 640 176C720 154 830 158 890 184C950 210 968 262 980 336L892 336C884 280 852 244 790 238C716 230 664 262 640 336Z', '#dd7f42') + path('M890 184C950 210 968 262 980 336L892 336C884 280 852 244 790 238C846 224 880 206 890 184Z', '#b85f33') + path('M546 236C566 204 600 186 640 176C720 154 830 158 890 184C880 192 872 196 862 200C800 182 720 182 654 200C606 212 572 226 546 236Z', '#f29a5c')
    s += rect(700, 172, 5, 34, '#b85f33') + rect(786, 170, 5, 40, '#b85f33') + rect(606, 214, 5, 46, '#b85f33')
    s += hills(6, 330, 9, H, '#e58c3f', 2.4)
    s += cactus(1130, 356, .8, '#4f7d56', '#3a6046') + cactus(440, 348, .55, '#4f7d56', '#3a6046')
    s += path('M-20 366Q240 340 560 368T1100 358T1620 366V430H-20Z', G['e2'])
    s += wolf(756, 384, 1.02, '#dff6ff', opacity=.95) + ''.join(path('M%d %dh%d' % (a, b, c), 'none', stroke='#ffffff', stroke_width=6, stroke_linecap='round', opacity=.85) for a, b, c in ((520, 306, 74), (486, 330, 92), (530, 354, 62)))
    s += birds(980, 96, 1.1, '#17567f')
    return svg(H, s, 'A pale wolf runs past a rock arch at midday.')


def e3():
    H = 420
    s = sky(H, [(0, '#1a1f49'), (.55, '#5b4683'), (1, '#d27c86')])
    s += bank(21, 74, 62, '#3b3870', 11) + bank(23, 40, 60, '#2a2a5c', 11)
    # the maelstrom: a turning funnel
    s += path('M552 112C600 190 720 236 762 290Q800 304 838 290C880 236 1000 190 1048 112Z', '#5d5298') + path('M860 128C850 200 838 250 820 294L838 290C880 236 1000 190 1048 112Z', '#47407f')
    for k, (y, w, c) in enumerate(((112, 250, '#7f74b8'), (150, 196, '#9a8dcb'), (186, 146, '#7f74b8'), (220, 104, '#b8abde'), (252, 70, '#9a8dcb'), (282, 44, '#d6cdf0'))):
        s += ell(800 + 9 * math.sin(k * 1.3), y, w, 25 - k * 2.2, c, **{'class': 'turn'}) + ell(800 + 9 * math.sin(k * 1.3), y - 5, w * .76, 15 - k * 1.5, '#2a2a5c')
    s += bolt(1050, 96, 1010, 322, 22, '#eafcff', 5, 6, **{'class': 'flash'}) + bolt(1034, 206, 1112, 300, 11, '#eafcff', 9, 4, **{'class': 'flash'}) + bolt(548, 100, 590, 306, 17, '#eafcff', 13, 6, **{'class': 'flash2'})
    s += mesa(200, 420, 214, 340, '#54407c', '#3f3168', 3) + mesa(1130, 1390, 236, 340, '#54407c', '#3f3168', 6)
    s += hills(9, 336, 9, H, '#3c3269', 2.3)
    s += mesa(960, 1066, 316, 384, '#3b2f66', '#2d2654', 12, None, '#8a7cc0') + mesa(470, 640, 300, 384, '#3b2f66', '#2d2654', 15, None, '#8a7cc0')
    r = random.Random(4)
    s += '<g stroke="#a7b8ea" stroke-width="2.6" stroke-linecap="round" opacity=".5">' + ''.join('<path d="M%d %dl-12 40"/>' % (r.uniform(0, W), r.uniform(110, 330)) for _ in range(70)) + '</g>'
    s += path('M-20 370Q300 348 640 374T1240 364T1620 372V430H-20Z', G['e3'])
    return svg(H, s, 'A storm funnel turns above dark mesas while lightning strikes.')


def e4():
    H = 420
    s = sky(H, [(0, '#0a1830'), (.55, '#1b4a72'), (1, '#6fb0b4')]) + stars(3, 90, 210, '#fdf6df')
    s += circ(1010, 104, 50, '#fdf3d4') + circ(1032, 92, 46, '#0f2744')
    s += sparkle(600, 70, 14, '#fff') + sparkle(1240, 150, 10, '#fff') + sparkle(330, 118, 9, '#fff')
    # the far peak, with a light on it
    s += poly([(560, 320), (700, 176), (742, 200), (800, 128), (866, 206), (900, 190), (1040, 320)], '#2f6484') + poly([(800, 128), (866, 206), (900, 190), (1040, 320), (820, 320), (842, 250), (806, 214)], '#22506e') + poly([(800, 128), (772, 164), (790, 172), (804, 160), (822, 176), (834, 168)], '#dff1f0')
    s += circ(800, 122, 26, '#ffd27a', opacity=.35, **{'class': 'pulse'}) + circ(800, 122, 8, '#ffe9b0')
    s += mesa(60, 330, 236, 330, '#1f4b68', '#183d57', 4) + mesa(1200, 1470, 224, 330, '#1f4b68', '#183d57', 9)
    s += rect(0, 312, W, 60, '#2f7a90') + ''.join(rect(a, b, c, 4, '#a9e0dc', 2, opacity=.55) for a, b, c in ((700, 322, 190), (640, 334, 120), (820, 338, 160), (760, 350, 90), (300, 330, 110), (1210, 336, 130), (1000, 326, 70)))
    s += path('M-20 366Q200 336 520 360T900 372T1300 352T1620 362V430H-20Z', '#123247') + path('M-20 388Q300 366 640 388T1240 380T1620 388V430H-20Z', G['e4'])
    s += tent(612, 388, .86) + campfire(792, 392, .8)
    return svg(H, s, 'A tent and a campfire by a lake at night, with a light on the far summit.')


def r1():
    H = 640
    s = sky(H, [(0, '#7fd0dc'), (.6, '#d4f2e8'), (1, '#f6f6dc')])
    s += circ(1060, 130, 54, '#fff8dc') + cloud(420, 138, .84, '#ffffff', '#cfeaec') + cloud(1290, 200, .7, '#ffffff', '#cfeaec')
    s += mesa(60, 340, 270, 520, '#eda083', '#d9866e', 4) + mesa(1240, 1530, 250, 520, '#eda083', '#d9866e', 7)
    # the cliff and its fall
    cl = [(330, 640), (352, 470), (396, 330), (420, 226), (520, 206), (700, 214), (706, 246), (900, 246), (906, 210), (1080, 200), (1190, 226), (1216, 330), (1262, 470), (1290, 640)]
    s += poly(cl, '#c8573f') + poly([(1080, 200), (1190, 226), (1216, 330), (1262, 470), (1290, 640), (1010, 640), (1030, 470), (1010, 340), (1040, 240)], '#9a3d38')
    s += ''.join(rect(a, b, c, 9, '#a9463a', 4, opacity=.7) for a, b, c in ((420, 300, 190), (392, 396, 230), (930, 296, 90), (374, 486, 260), (920, 410, 100)))
    s += path('M414 232Q470 196 540 208T704 216L702 238Q620 226 540 236T414 250Z', '#6fae63') + path('M902 214Q1000 188 1090 200T1196 230L1194 250Q1100 218 1000 224T904 236Z', '#5a9857')
    s += path('M704 236Q800 226 902 236L908 566L692 566Z', '#2fb3b4') + ''.join(rect(a, 238, w, 330, c, 6) for a, w, c in ((718, 26, '#9deee2'), (764, 14, '#d8fbf3'), (796, 40, '#7fe0d8'), (852, 18, '#d8fbf3'), (884, 9, '#9deee2')))
    s += g(''.join(rect(a, b, 7, h, '#ffffff', 3, opacity=.8) for a, b, h in ((742, 280, 60), (786, 360, 74), (842, 300, 54), (876, 400, 66), (728, 440, 52), (816, 470, 60))), **{'class': 'fall'})
    s += path('M-20 552Q320 520 640 552T1100 548T1620 540V650H-20Z', '#1b8f97') + ell(800, 566, 210, 30, '#d8fbf3') + ''.join(circ(a, b, c, '#ffffff') for a, b, c in ((690, 560, 24), (724, 570, 30), (770, 574, 26), (812, 576, 32), (860, 572, 28), (904, 564, 26), (930, 570, 15), (664, 572, 14)))
    s += ''.join(rect(a, b, c, 5, '#bff3e8', 2, opacity=.7) for a, b, c in ((560, 590, 120), (930, 596, 150), (700, 610, 100), (820, 622, 170), (380, 588, 80), (1130, 580, 90)))
    # banks with green
    s += path('M-20 520Q160 500 300 540T470 640H-20Z', '#3f8a57') + path('M-20 552Q130 540 250 576T380 640H-20Z', '#2c6b48') + path('M1620 510Q1420 500 1300 546T1130 640H1620Z', '#3f8a57') + path('M1620 552Q1470 540 1360 580T1230 640H1620Z', '#2c6b48')
    for a, b, z in ((470, 600, 1), (1140, 600, 1.05), (520, 616, .8)):
        s += ''.join(path('M%s %sQ%s %s %s %s' % tuple(f(v) for v in (a, b + 24, a + t * 12 * z, b - 26 * z, a + t * 34 * z, b - (46 - abs(t) * 9) * z)), 'none', stroke='#6fae63', stroke_width=f(8 * z), stroke_linecap='round') for t in (-2, -1, 0, 1, 2))
    s += totem(1010, 616, .62, '#2f7f8a', '#1c5563', '#9deee2', '#f3fff4', '#eafffb')
    s += path('M-20 616Q300 596 640 620T1240 612T1620 616V650H-20Z', G['r1'])
    return svg(H, s, 'A waterfall drops from a red cliff into a green pool, with a blue totem on the bank.', 'hero')


def r2():
    H = 420
    s = sky(H, [(0, '#e9786a'), (.5, '#f9b483'), (.8, '#ffe0ae')])
    s += circ(820, 268, 70, '#fff3cf') + cloud(480, 110, .7, '#ffd3b0', '#f3a98f') + cloud(1190, 84, .8, '#ffd3b0', '#f3a98f')
    s += mesa(240, 470, 196, 296, '#d8705c', '#b85450', 5) + mesa(1080, 1330, 186, 296, '#d8705c', '#b85450', 9)
    s += rect(0, 288, W, 140, '#2b8593') + poly([(760, 288), (880, 288), (930, 430), (700, 430)], '#ffe0ae', opacity=.55) + ''.join(rect(a, b, c, 5, '#ffe9c4', 2, opacity=.7) for a, b, c in ((742, 304, 160), (770, 322, 110), (720, 340, 190), (560, 316, 90), (980, 312, 120), (430, 340, 120), (1100, 346, 150), (260, 312, 80), (1330, 318, 90)))
    for a, b, z in ((560, 356, 1), (690, 330, .7), (930, 338, .8), (1030, 366, 1.05), (452, 334, .7), (1190, 336, .66)):
        s += ell(a, b + 5 * z, 50 * z, 9 * z, '#ffd27a', opacity=.35) + path('M%s %sh%sl%s %sh%sz' % tuple(f(v) for v in (a - 21 * z, b, 42 * z, -6 * z, -38 * z, -30 * z)), '#ffcf70') + rect(a - 24 * z, b - 2 * z, 48 * z, 8 * z, '#a34b3c', 4 * z) + ell(a, b - 14 * z, 8 * z, 12 * z, '#fff6d8', **{'class': 'pulse'})
    s += path('M-20 392Q260 370 600 394T1200 386T1620 392V430H-20Z', G['r2'])
    for a, n in ((300, 6), (1300, 7), (1370, 5), (236, 4)):
        s += ''.join(path('M%d 404Q%d 350 %d %d' % (a + k * 13, a + k * 13 + 4, a + k * 13 + (k % 3 - 1) * 14, 316 + (k * 17) % 34), 'none', stroke='#0f4a52', stroke_width=6, stroke_linecap='round') for k in range(n))
    return svg(H, s, 'Lanterns float on a lake at sunset.')


def a1():
    H = 640
    s = sky(H, [(0, '#b9d3a0'), (.55, '#e3ecc0'), (1, '#f8f3d2')])
    s += circ(1100, 150, 74, '#cbb2ea') + circ(1078, 136, 13, '#b79ade') + circ(1122, 172, 18, '#b79ade') + circ(1120, 124, 8, '#b79ade')
    s += hills(2, 408, 34, H, '#b5cf94', 2.2) + mist(410, 60, '#f8f3d2', .55, 3)
    s += spire(640, 392, 48, 104, '#7f8f86', '#6b7b76', '#6a4aa8', '#54398b', ((-.12, .62),)) + spire(690, 396, 34, 66, '#7f8f86', '#6b7b76', '#6a4aa8', '#54398b', ())
    s += hills(5, 462, 32, H, '#86b066', 1.8, edge='#c5dd93') + mist(470, 54, '#eef2c6', .45, 7)
    s += hills(11, 528, 24, H, '#548a4c', 1.6, edge='#9fcb74')
    s += road([(664, 420), (690, 434), (660, 452), (600, 474), (590, 500), (650, 534), (730, 572), (740, 648)], 6, 150, '#e9dfae')
    s += path('M-20 596Q240 556 560 600T1060 590T1620 578V650H-20Z', '#3c7340')
    s += deadtree(1010, 612, 380, '#3a2b4d', 12, -.1, ('#7b4fc9', '#a67ee6'), 6)
    # lantern on the tree, a crooked fence, motes
    s += path('M902 402v36', 'none', stroke='#3a2b4d', stroke_width=5) + ell(902, 462, 44, 44, '#d6ff8f', opacity=.28, **{'class': 'pulse'}) + path('M886 440h32l5 34h-42z', '#e6ffb0') + rect(882, 434, 40, 8, '#3a2b4d', 3) + rect(880, 472, 44, 8, '#3a2b4d', 3)
    for a, t in ((420, -5), (480, 4), (540, -3), (360, 6)):
        s += g(rect(a - 7, 540, 14, 78, '#5d4a3e', 3) + rect(a + 1, 540, 6, 78, '#46362f', 2), transform='rotate(%d %d 616)' % (t, a))
    s += g(rect(336, 558, 230, 11, '#6d584a', 4), transform='rotate(-2 450 560)') + g(rect(340, 588, 224, 11, '#5d4a3e', 4), transform='rotate(2 450 590)')
    s += embers(5, 26, 560, 1220, 260, 560, ['#7b4fc9', '#a67ee6', '#d6ff8f'])
    s += path('M-20 622Q320 604 660 626T1240 618T1620 620V650H-20Z', G['a1'])
    return svg(H, s, 'A crooked tree with violet leaves and a green lantern beside a road over misty hills.', 'hero')


def a2():
    H = 420
    s = sky(H, [(0, '#0f3b3a'), (.6, '#2f7a60'), (1, '#9fce86')])
    s += ''.join(poly([(a, 0), (a + 70, 0), (a + 170, 420), (a + 40, 420)], '#e8ffb8', opacity=.1) for a in (420, 700, 980))
    r = random.Random(8)
    for k in range(17):
        x = k * 100 + r.uniform(-24, 24)
        s += rect(x, 0, r.uniform(16, 34), 350, '#1f5a4c')
    s += hills(4, 330, 14, H, '#1c5a49', 2.2)
    for k in range(9):
        x = k * 200 + r.uniform(-30, 30)
        s += rect(x, 0, r.uniform(34, 56), 380, '#154a42')
    s += mushroom(560, 392, 236, '#8e5bd6', '#5b3795', glow='#d9b8ff', lean=-.05) + mushroom(1010, 396, 272, '#c55bb4', '#823a80', glow='#ffc4f0', lean=.05) + mushroom(790, 398, 146, '#e2f58a', '#9db64c', spot='#ffffff', glow='#f0ffb0') + mushroom(410, 394, 112, '#c55bb4', '#823a80', lean=.06) + mushroom(1210, 392, 134, '#8e5bd6', '#5b3795', lean=-.06) + mushroom(690, 402, 78, '#8e5bd6', '#5b3795') + mushroom(250, 396, 170, '#8e5bd6', '#5b3795', lean=.04) + mushroom(1390, 398, 180, '#c55bb4', '#823a80', lean=-.03)
    s += embers(15, 30, 360, 1260, 90, 380, ['#e2f58a', '#f6ffd2', '#d9b8ff'])
    s += path('M-20 384Q260 362 620 386T1220 378T1620 384V430H-20Z', G['a2'])
    return svg(H, s, 'Giant glowing mushrooms in a dark green forest.')


def a3():
    H = 420
    s = sky(H, [(0, '#33205f'), (.5, '#8d54a4'), (.85, '#f4a484')]) + stars(8, 34, 120, '#fdeeff')
    s += circ(800, 306, 80, '#ffd9b0')
    s += hills(7, 318, 18, H, '#6d4394', 2.0) + hills(9, 344, 12, H, '#54347d', 1.6)
    s += stone(652, 374, 56, 168, '#3c2a63', '#2b1d4c', 5) + stone(950, 374, 56, 164, '#3c2a63', '#2b1d4c', 8)
    s += rect(616, 192, 370, 28, '#46316f', 8) + rect(616, 207, 370, 13, '#2f2054', 6)
    # the beam: channelled from one stone to the other
    one = 'M540 288C612 258 668 318 740 288S868 258 940 288S1034 312 1062 286'
    two = 'M540 288C612 320 668 258 740 288S868 320 940 288S1034 264 1062 286'
    s += path(one, 'none', stroke='#b7f36a', stroke_width=26, stroke_linecap='round', opacity=.28, **{'class': 'pulse'}) + path(one, 'none', stroke='#dcff9e', stroke_width=10, stroke_linecap='round') + path(two, 'none', stroke='#f7ffe2', stroke_width=5, stroke_linecap='round', opacity=.9)
    s += stone(506, 392, 106, 214, '#5a4189', '#3a2866', 3, '#dcff9e') + stone(1096, 392, 108, 226, '#5a4189', '#3a2866', 11, '#dcff9e')
    s += stone(300, 388, 84, 146, '#4b3577', '#33235c', 14) + stone(1310, 388, 88, 160, '#4b3577', '#33235c', 16)
    s += circ(540, 288, 30, '#dcff9e', opacity=.4, **{'class': 'pulse'}) + circ(1062, 286, 30, '#dcff9e', opacity=.4, **{'class': 'pulse'}) + circ(540, 288, 12, '#fbffee') + circ(1062, 286, 12, '#fbffee')
    s += path('M-20 384Q280 364 620 386T1220 378T1620 384V430H-20Z', G['a3'])
    s += ''.join(path('M%d 392q%d -26 %d -34' % (a, b, c), 'none', stroke='#6d4394', stroke_width=5, stroke_linecap='round') for a, b, c in ((640, 3, -8), (652, 2, 6), (664, 4, 18), (930, -2, -12), (942, 2, 4), (954, 4, 16)))
    return svg(H, s, 'A green beam runs between two standing stones at dusk.')


def a4():
    H = 420
    s = sky(H, [(0, '#150f30'), (.6, '#43307a'), (1, '#8d63b4')]) + stars(12, 80, 240, '#f4ecff')
    s += circ(800, 184, 132, '#e8dbff') + circ(752, 150, 20, '#d3c0f4') + circ(842, 224, 30, '#d3c0f4') + circ(858, 130, 12, '#d3c0f4') + circ(764, 238, 11, '#d3c0f4')
    s += hills(5, 322, 22, H, '#352560', 2.0)
    s += path('M560 400Q640 300 720 292H890Q980 300 1060 400Z', '#241843')
    s += spire(800, 306, 92, 176, '#2d1f52', '#201540', '#1a1136', '#120b28', ((-.16, .74), (.14, .5), (-.12, .28)), 5) + spire(706, 306, 52, 98, '#2d1f52', '#201540', '#1a1136', '#120b28', ((0, .56),), -4) + spire(894, 306, 58, 124, '#2d1f52', '#201540', '#1a1136', '#120b28', ((0, .64), (.02, .3)), 6)
    s += rect(690, 276, 220, 34, '#2d1f52') + ''.join(rect(692 + k * 27, 266, 14, 14, '#2d1f52') for k in range(9))
    for a, b, z in ((620, 120, 1), (676, 88, .7), (1010, 104, .9), (962, 70, .6)):
        s += path('M%s %sq%s %s %s %sq%s %s %s %sq%s %s %s %sq%s %s %s %sq%s %s %s %sz' % tuple(f(v * z if i > 1 else v) for i, v in enumerate((a, b, 10, -14, 20, -2, 6, -5, 12, 0, 10, -12, 20, 2, -10, -2, -14, 8, -12, -8, -38, -8))), '#150f30')
    s += deadtree(470, 392, 190, '#1a1136', 7, .12, None, 5) + deadtree(1150, 392, 170, '#1a1136', 9, -.14, None, 5)
    s += path('M-20 384Q280 366 620 388T1220 380T1620 386V430H-20Z', G['a4'])
    return svg(H, s, 'A crooked tower on a hill in front of a huge pale moon.')


def d1():
    H = 640
    s = sky(H, [(0, '#3a0f22'), (.45, '#a52a26'), (.8, '#f98439')])
    s += bank(31, 26, 60, '#2c0a1c', 12)
    s += poly([(-20, 520), (120, 400), (210, 452), (330, 350), (470, 480), (560, 430), (690, 520)], '#8e2428') + poly([(920, 520), (1050, 420), (1140, 470), (1290, 336), (1420, 452), (1500, 410), (1640, 520)], '#8e2428') + hills(6, 500, 14, H, '#73192a', 2.2)
    # the portal
    s += circ(800, 372, 196, '#ffb03b', opacity=.2, **{'class': 'pulse'}) + circ(800, 372, 150, '#ff7a2f') + circ(800, 372, 128, '#ffb63f') + circ(800, 372, 100, '#ffe08a')
    s += g(''.join(path('M800 372m0 -%d a%d %d 0 0 1 %d %d' % (r_, r_, r_, r_, r_), 'none', stroke=c, stroke_width=w, stroke_linecap='round', transform='rotate(%d 800 372)' % t) for r_, c, w, t in ((140, '#ffe9a8', 7, 10), (140, '#ffe9a8', 7, 190), (112, '#ff8a34', 9, 80), (112, '#ff8a34', 9, 260), (84, '#ffb63f', 9, 150), (84, '#ffb63f', 9, 330))), **{'class': 'spin'})
    s += succubus_shape(800, 416, 1.18, '#7d1230')
    # two great horns hold it
    for sg, a, b, c in ((-1, '#5b1a2c', '#e8c9a0', '#3d1020'), (1, '#3d1020', '#b98f6b', '#2c0a18')):
        X = lambda v: f(800 + sg * v)
        s += path('M%s 560C%s 560 %s 420 %s 330C%s 236 %s 176 %s 150C%s 214 %s 268 %s 344C%s 430 %s 512 %s 560Z' % (X(250), X(282), X(286), X(262), X(238), X(186), X(96), X(150), X(180), X(196), X(206), X(170), X(150)), a)
        s += path('M%s 246C%s 210 %s 172 %s 150C%s 190 %s 222 %s 262Z' % (X(214), X(182), X(140), X(96), X(136), X(162), X(180)), b)
        s += ''.join(path('M%s %dQ%s %d %s %d' % (X(x1), y1, X((x1 + x2) / 2), y1 + 16, X(x2), y1 - 3), 'none', stroke=c, stroke_width=7, stroke_linecap='round') for x1, x2, y1 in ((202, 256, 346), (206, 268, 410), (194, 276, 474)))
    s += ell(800, 566, 330, 40, '#4e1020') + ell(800, 562, 300, 32, 'none', stroke='#ffb63f', stroke_width=6, **{'class': 'pulse'}) + ell(800, 562, 246, 24, 'none', stroke='#ff7a2f', stroke_width=4) + ''.join(path('M%s %sl9 -9l9 9' % (f(800 + 273 * math.cos(t) - 9), f(566 + 28 * math.sin(t))), 'none', stroke='#ffe08a', stroke_width=4) for t in [k * 6.283 / 14 for k in range(14)])
    s += path('M-20 606Q300 580 620 612T1160 602T1620 598V650H-20Z', G['d1'])
    s += path('M1002 614Q1010 560 1066 556Q1130 552 1142 614Z', '#3d1020') + path('M1070 556Q1130 552 1142 614H1078Q1092 580 1070 556Z', '#2c0a18')
    s += imp(1066, 562, 1.24)
    s += embers(22, 34, 430, 1180, 120, 560, ['#ffb63f', '#ffe08a', '#ff7a2f'])
    return svg(H, s, 'An imp sits beside a burning portal held by two great horns; a winged shape waits inside.', 'hero')


def d2():
    H = 420
    s = sky(H, [(0, '#1a0b1d'), (.55, '#6a1b36'), (1, '#f0602f')]) + stars(5, 40, 120, '#ffe3c9')
    s += bank(41, 18, 44, '#2a0d22', 12)
    # the volcano
    s += circ(800, 122, 110, '#ff8a34', opacity=.22, **{'class': 'pulse'})
    s += path('M380 372C540 340 640 240 712 132Q738 118 760 126Q800 138 842 124Q868 118 890 134C960 246 1070 342 1230 372Z', '#3b1428') + path('M842 124Q868 118 890 134C960 246 1070 342 1230 372H900C930 300 880 230 842 124Z', '#280c1e')
    s += path('M712 132Q738 118 760 126Q800 138 842 124Q868 118 890 134Q850 156 800 152Q746 154 712 132Z', '#ffb63f') + path('M786 150C778 200 806 226 790 268C776 304 812 330 800 372H846C846 330 818 306 826 266C834 226 812 200 818 150Z', '#ff7a2f') + path('M797 152C792 204 816 226 804 268C794 304 822 330 818 372H832C834 330 806 304 814 266C822 226 802 204 808 152Z', '#ffe08a')
    s += path('M740 142C724 196 690 214 676 262C668 292 640 306 620 340L640 344C662 316 690 302 698 266C708 224 744 200 754 144Z', '#e2502b')
    s += flame(800, 138, 92, '#ff7a2f', '#ffb63f', '#fff0b8').replace('<path', '<path class="flick"', 1)
    # a meteor
    s += g(poly([(1028, 150), (1262, -12), (1284, 12), (1056, 178)], '#ff7a2f', opacity=.55) + poly([(1032, 156), (1208, 32), (1222, 46), (1052, 172)], '#ffe08a', opacity=.8) + circ(1040, 166, 23, '#3b1428') + path('M1021 155A23 23 0 0 1 1051 146Q1034 154 1028 180Z', '#ffb63f'), **{'class': 'fallin'})
    s += hills(12, 362, 10, H, '#3d1226', 2.2)
    s += ''.join(path('M%d 384q30 -12 60 0t60 0t60 0' % a, 'none', stroke='#ff7a2f', stroke_width=7, stroke_linecap='round') for a in (420, 1010)) + ''.join(path('M%d 384q30 -12 60 0t60 0t60 0' % a, 'none', stroke='#ffe08a', stroke_width=2.6, stroke_linecap='round') for a in (420, 1010))
    s += path('M-20 392Q300 372 640 394T1240 386T1620 392V430H-20Z', G['d2'])
    s += embers(27, 26, 480, 1160, 60, 360, ['#ffb63f', '#ffe08a', '#ff7a2f'])
    return svg(H, s, 'A volcano pours lava at night while a meteor falls.')


# ---------------------------------------------------------------- the Druid

def closed(ps, k=.16):
    """A smooth closed outline through the points."""
    n = len(ps)
    d = 'M%s %s' % (f(ps[0][0]), f(ps[0][1]))
    for i in range(n):
        p0, p1, p2, p3 = ps[i - 1], ps[i], ps[(i + 1) % n], ps[(i + 2) % n]
        d += 'C%s %s %s %s %s %s' % tuple(f(v) for v in (p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]))
    return d + 'Z'


def at(x, y, s, t, *v):
    """A path written in a figure's own units, placed at x, y and scaled by s."""
    return t % tuple(f(z) for a, b in zip(v[::2], v[1::2]) for z in (x + a * s, y + b * s))


LEAP = [(262, -82), (256, -94), (245, -102), (231, -107), (214, -108), (196, -106), (178, -103), (142, -108), (110, -106), (80, -100), (56, -94), (36, -84), (14, -88), (-12, -100), (-38, -106), (-62, -100), (-78, -84), (-84, -70), (-78, -67), (-69, -79), (-56, -90), (-38, -94), (-14, -87), (6, -74), (16, -62),
        (4, -48), (-16, -35), (-40, -25), (-60, -17), (-72, -7), (-65, 1), (-46, -2), (-20, -11), (8, -22), (28, -29), (18, -16), (2, -2), (-11, 10), (-6, 17), (9, 13), (30, -2), (50, -20), (68, -39), (92, -48), (122, -52), (152, -54),
        (174, -45), (198, -29), (224, -16), (246, -12), (254, -19), (246, -27), (224, -34), (206, -46), (200, -56), (222, -51), (248, -44), (270, -44), (275, -53), (262, -60), (238, -64), (222, -69), (238, -71), (254, -72)]
PROWL = [(272, -52), (268, -64), (257, -73), (243, -78), (226, -78), (208, -84), (190, -98), (174, -102), (156, -92), (128, -84), (96, -82), (66, -86), (42, -90), (22, -84), (6, -72), (-16, -66), (-40, -62), (-62, -50), (-78, -34), (-96, -30), (-108, -38), (-114, -34), (-104, -22), (-82, -22), (-64, -32), (-46, -46), (-18, -52), (2, -52),
         (2, -38), (-10, -24), (-14, -10), (-22, -1), (-14, 4), (4, 3), (10, -8), (18, -22), (40, -36), (52, -26), (44, -8), (50, 3), (68, 4), (72, -4), (66, -12), (74, -32), (100, -40), (134, -42), (160, -40),
         (150, -24), (140, -8), (146, 3), (164, 4), (168, -4), (170, -16), (186, -34), (198, -34), (214, -20), (226, -4), (238, 4), (254, 1), (252, -8), (240, -16), (230, -34), (232, -46), (250, -44), (264, -45)]


def cat(x, y, s, fill, pose=LEAP, eye='#ffcf5a', turn=0):
    """A long wild cat of our own, facing right: LEAP at full stretch or PROWL low to the ground."""
    ear = ((222, -103), (226, -122), (238, -121), (243, -112), (243, -100)), ((200, -104), (202, -121), (213, -122), (220, -113), (221, -104))
    dx, dy = (0, 0) if pose is LEAP else (4, 28)
    o = path(closed([(x + a * s, y + b * s) for a, b in pose]), fill)
    for q in ear:
        (a, b), (c, d), (e, h), (i, j), (k, m) = [(u + dx, v + dy) for u, v in q]
        o += path(at(x, y, s, 'M%s %sQ%s %s %s %sQ%s %s %s %sZ', a, b, c, d, e, h, i, j, k, m), fill)
    o += ell(x + (243 + dx) * s, y + (-89 + dy) * s, 4.4 * s, 3 * s, eye)
    return g(o, transform='rotate(%s %s %s)' % (turn, f(x + 90 * s), f(y - 60 * s))) if turn else o


BEAR = [(286, -78), (280, -92), (262, -100), (248, -112), (243, -126), (233, -129), (226, -120), (214, -124), (196, -138), (172, -150), (148, -150), (122, -140), (94, -138), (62, -142), (34, -136), (12, -118), (2, -92), (-2, -62), (-10, -34), (-12, -12), (-6, 0), (14, 2), (30, -2), (28, -12), (30, -30), (44, -46),
        (60, -42), (62, -22), (58, -4), (66, 2), (92, 2), (98, -6), (94, -22), (100, -42), (122, -48), (146, -48), (152, -30), (148, -6), (154, 2), (182, 2), (190, -6), (186, -24), (194, -46), (206, -52), (214, -34), (212, -8), (218, 2), (246, 2), (254, -6), (248, -26), (246, -50), (252, -64), (268, -66), (282, -70)]


def bear(x, y, s, fill, shade=None, eye='#ffcf5a'):
    """A bear walking to the right."""
    d = closed([(x + a * s, y + b * s) for a, b in BEAR])
    o = path(d, fill)
    if shade: o += clip('<path d="%s"/>' % d, path(at(x, y, s, 'M%s %sC%s %s %s %s %s %sL%s %sL%s %sZ', -30, -70, 60, -62, 170, -84, 300, -74, 300, 20, -30, 20), shade))
    return o + ell(x + 262 * s, y - 90 * s, 3.6 * s, 3.2 * s, eye)


def bear_front(x, y, s, c='#5a3522', d='#3f2418', lt='#7d4d30', muz='#b78a62', eye='#ffcf5a', claw='#f6e3c0', nose='#1d1216'):
    """The same bear, much closer and facing you. x is the middle, y the ground."""
    P = lambda t, *v: at(x, y, s, t, *v)
    C6 = 'C%s %s %s %s %s %s'
    o = ell(x, y + 4 * s, 236 * s, 20 * s, '#000', opacity=.28)
    o += path(P('M%s %s' + C6 * 3 + 'Z', -150, -6, -226, -120, -196, -322, -64, -348, -24, -356, 24, -356, 64, -348, 196, -322, 226, -120, 150, -6), d)
    body = P('M%s %s' + C6 * 3 + 'L%s %s' + C6 * 2 + 'Z', -176, -8, -208, -110, -184, -262, -84, -292, -40, -304, 40, -304, 84, -292, 184, -262, 208, -110, 176, -8, 64, -8, 70, -70, 44, -98, 0, -98, -44, -98, -70, -70, -64, -8)
    o += path(body, c) + clip('<path d="%s"/>' % body, path(P('M%s %s' + C6 + 'L%s %sL%s %sZ', 58, -320, 86, -220, 96, -110, 92, 20, 260, 20, 260, -320), d, opacity=.75))
    for sg in (-1, 1):
        o += path(P('M%s %s' + C6 * 3 + 'Z', sg * 52, -10, sg * 48, -44, sg * 96, -58, sg * 122, -54, sg * 164, -54, sg * 194, -40, sg * 192, -10, sg * 192, 8, sg * 52, 8, sg * 52, -10), lt if sg < 0 else c)
        for k in range(4):
            a = sg * (74 + 30 * k)
            o += path(P('M%s %sQ%s %s %s %sQ%s %s %s %sZ', a - 10, -22, a - 14, 2, a - 3 * sg, 14, a + 12, 2, a + 10, -22), claw if sg < 0 else '#dcc39b')
    for sg in (-1, 1):
        o += circ(x + sg * 66 * s, y - 282 * s, 30 * s, c if sg < 0 else d) + circ(x + sg * 65 * s, y - 279 * s, 16 * s, muz if sg < 0 else '#8d6847')
    head = P('M%s %s' + C6 * 4 + 'Z', 0, -306, 58, -306, 96, -268, 94, -222, 94, -178, 58, -128, 0, -126, -58, -128, -94, -178, -94, -222, -96, -268, -58, -306, 0, -306)
    o += path(head, lt) + clip('<path d="%s"/>' % head, path(P('M%s %s' + C6 + 'L%s %sL%s %sZ', 26, -320, 52, -250, 44, -190, 20, -110, 130, -110, 130, -320), c))
    o += path(P('M%s %s' + C6 * 4 + 'Z', 0, -222, 30, -222, 46, -196, 46, -170, 46, -140, 24, -122, 0, -122, -24, -122, -46, -140, -46, -170, -46, -196, -30, -222, 0, -222), muz) + path(P('M%s %s' + C6 * 2 + 'L%s %sZ', 10, -221, 34, -218, 46, -196, 46, -170, 46, -142, 28, -124, 6, -122, 16, -170), '#96704d')
    o += path(P('M%s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sZ', -24, -206, 0, -218, 24, -206, 20, -186, 0, -180, -20, -186, -24, -206), nose) + path(P('M%s %sL%s %s', 0, -182, 0, -168), 'none', stroke=nose, stroke_width=f(5 * s), stroke_linecap='round')
    o += path(P('M%s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sZ', -32, -160, -16, -168, 0, -164, 16, -168, 32, -160, 22, -134, 0, -132, -22, -134, -32, -160), '#4a1420') + path(P('M%s %sQ%s %s %s %sZ', -12, -135, 0, -150, 12, -135), '#c8505a')
    for sg in (-1, 1):
        o += path(P('M%s %sL%s %sL%s %sZ', sg * 26, -162, sg * 20, -144, sg * 13, -165), claw)
        o += ell(x + sg * 38 * s, y - 232 * s, 17 * s, 13 * s, nose) + circ(x + sg * 37 * s, y - 231 * s, 9.5 * s, eye, **{'class': 'pulse'}) + circ(x + sg * 36 * s, y - 231 * s, 4 * s, nose)
        o += path(P('M%s %sL%s %sL%s %sL%s %sZ', sg * 14, -238, sg * 60, -260, sg * 62, -248, sg * 16, -226), lt if sg < 0 else c)
    return o


def trunk(x, w, y, c, d, top=-10, seed=1):
    """The foot of a very big tree, its top out of the picture."""
    r = random.Random(seed)
    o = path('M%s %sC%s %s %s %s %s %sL%s %sC%s %s %s %s %s %sZ' % tuple(f(v) for v in (x - w * .42, top, x - w * .46, y * .5, x - w * .5, y * .78, x - w * .86, y, x + w * .86, y, x + w * .5, y * .78, x + w * .46, y * .5, x + w * .42, top)), c)
    o += path('M%s %sC%s %s %s %s %s %sL%s %sC%s %s %s %s %s %sZ' % tuple(f(v) for v in (x + w * .08, top, x + w * .12, y * .5, x + w * .06, y * .8, x + w * .2, y, x + w * .86, y, x + w * .5, y * .78, x + w * .46, y * .5, x + w * .42, top)), d)
    for k in range(5):
        a, b = x + w * r.uniform(-.34, .02), r.uniform(.08, .7) * y
        o += path('M%s %sq%s %s 0 %s' % tuple(f(v) for v in (a, b, w * .05, y * .06, y * .13)), 'none', stroke=d, stroke_width=f(w * .035), stroke_linecap='round')
    return o


def leaves(seed, y, depth, cols, n=26, r0=34, r1=66):
    """Foliage along the top edge."""
    r = random.Random(seed)
    o = rect(0, -10, W, max(1, y - depth * .4 + 10), cols[0])
    for k in range(n * 2):
        o += circ(W * (k % n + .5) / n + r.uniform(-34, 34), y + r.uniform(-1, .5) * depth, r.uniform(r0, r1), cols[0 if k < n else 1 + k % (len(cols) - 1)])
    return o


def fern(x, y, s, c, n=5):
    return ''.join(path('M%s %sQ%s %s %s %s' % tuple(f(v) for v in (x, y, x + t * 15 * s, y - 40 * s, x + t * 38 * s, y - (52 - abs(t) * 12) * s)), 'none', stroke=c, stroke_width=f(7 * s), stroke_linecap='round') for t in [k - (n - 1) / 2 for k in range(n)])


def c1():
    H = 640
    s = sky(H, [(0, '#f2b45a'), (.5, '#fbdc92'), (1, '#fdf1c6')])
    s += circ(940, 300, 170, '#fff6d6', opacity=.45) + circ(940, 300, 118, '#fffaf0')
    s += ''.join(trunk(a, b, 470, '#e2b066', '#d9a257', seed=k) for k, (a, b) in enumerate(((330, 40), (520, 34), (640, 26), (760, 30), (1120, 34), (1190, 26), (1330, 44)))) + mist(470, 70, '#fdf1c6', .6, 4)
    s += ''.join(trunk(a, b, 545, '#a8612f', '#8c4b26', seed=k + 20) for k, (a, b) in enumerate(((210, 92), (468, 66), (1262, 78), (1500, 100))))
    s += leaves(5, 34, 60, ('#c4622a', '#d97f2f', '#eaa23c', '#b4501f'), 24, 30, 60)
    s += path('M-20 540Q260 512 560 540T1120 532T1620 524V650H-20Z', '#a5582a')
    s += road([(842, 536), (850, 548), (810, 562), (742, 582), (690, 604), (640, 650)], 14, 210, '#e9bd7a')
    s += path('M-20 590Q200 566 420 590T640 650H-20Z', '#8b4521') + path('M1620 566Q1360 552 1160 586T960 650H1620Z', '#8b4521')
    s += rect(866, 540, 250, 42, '#6b3a20', 20) + rect(866, 562, 250, 20, '#54290f', 10) + ell(870, 561, 17, 21, '#d9a066') + ell(870, 561, 10, 13, '#b67b45') + ell(870, 561, 4, 6, '#d9a066')
    s += bear(424, 604, .86, '#5a2f1c', '#46220f') + cat(800, 520, 1.12, '#2b1a14', LEAP, '#ffd76a', -7)
    s += ''.join(path('M%d %dh%d' % q, 'none', stroke='#fffaf0', stroke_width=6, stroke_linecap='round', opacity=.85) for q in ((640, 404, 66), (612, 432, 84), (650, 460, 52)))
    s += trunk(60, 190, 640, '#6b3219', '#4f220f', seed=44) + trunk(1560, 170, 640, '#6b3219', '#4f220f', seed=47)
    s += fern(330, 628, 1.05, '#b06a26') + fern(1240, 624, 1.1, '#b06a26') + fern(1170, 634, .8, '#8f5320')
    s += embers(3, 20, 420, 1200, 120, 520, ['#eaa23c', '#d97f2f', '#c4622a'])
    s += path('M-20 624Q300 606 640 628T1240 618T1620 624V650H-20Z', G['c1'])
    return svg(H, s, 'A bear ambles along a forest road at dawn. Ahead of it a long black cat leaps a fallen log.', 'hero')


def c2():
    H = 420
    s = sky(H, [(0, '#8fc9c0'), (.55, '#dcebb2'), (1, '#f7f2c2')])
    s += circ(812, 190, 124, '#fffbe2') + circ(812, 190, 176, '#fffbe2', opacity=.35)
    s += ''.join(rect(a, 0, b, 420, '#b7d39a') for a, b in ((300, 22), (430, 16), (560, 24), (1010, 18), (1120, 26), (1260, 16), (1390, 22))) + hills(5, 330, 20, H, '#a9c98a', 2.6)
    # two great trees with a branch each, and the gap between them
    s += trunk(330, 150, 420, '#7a5a38', '#5f4329', seed=3) + trunk(1290, 160, 420, '#7a5a38', '#5f4329', seed=6)
    s += path('M392 262C470 246 540 262 636 246C660 242 668 256 648 262C560 288 470 288 390 306Z', '#6c4d30') + path('M392 286C470 276 560 276 648 262C560 290 470 290 390 306Z', '#533a22')
    s += path('M1226 306C1140 296 1060 318 968 300C946 296 948 312 968 318C1060 344 1140 336 1226 352Z', '#6c4d30') + path('M1226 334C1140 324 1060 338 968 316C1060 346 1140 338 1226 352Z', '#533a22')
    for a, b, r_ in ((640, 238, 26), (612, 224, 20), (580, 236, 22), (974, 292, 26), (1004, 280, 20), (1036, 294, 22), (656, 262, 18), (962, 316, 18)):
        s += circ(a, b, r_, '#5f8d3a' if r_ > 21 else '#86ad47')
    s += cat(700, 232, 1.06, '#22301a', LEAP, '#ffd76a', 6)
    s += leaves(9, 6, 44, ('#4d7a33', '#6a9840', '#8db54c', '#3e682c'), 22, 24, 50)
    s += ''.join(path('M%d 0C%d 60 %d 90 %d %d' % (a, a + 14, a - 12, a + 4, b), 'none', stroke='#4d7a33', stroke_width=5, stroke_linecap='round') for a, b in ((470, 130), (520, 96), (1080, 120), (1140, 156)))
    s += path('M-20 372Q260 352 600 374T1160 366T1620 372V430H-20Z', '#5f7d34') + fern(560, 398, .9, '#7f9a45') + fern(1060, 398, .8, '#7f9a45') + fern(800, 402, .7, '#7f9a45')
    s += path('M-20 392Q300 374 640 396T1240 386T1620 392V430H-20Z', G['c2'])
    return svg(H, s, 'High in the trees, a cat leaps from one branch to the next across the sun.')


def c3():
    H = 420
    s = sky(H, [(0, '#0c1a33'), (.6, '#2a4c78'), (1, '#7a9fb8')]) + stars(17, 80, 220, '#f2f7ff')
    s += circ(800, 122, 74, '#eef5ff') + circ(776, 104, 12, '#cfdff0') + circ(826, 146, 17, '#cfdff0') + circ(830, 96, 8, '#cfdff0') + circ(800, 122, 120, '#eef5ff', opacity=.12)
    def firs(seed, y, h0, h1, c, n):
        r = random.Random(seed); o = ''
        for k in range(n):
            x, h = W * (k + .5) / n + r.uniform(-20, 20), r.uniform(h0, h1); w = h * .42; ps = [(x, y - h)]
            for j in range(1, 5): ps += [(x + w * .5 * (.3 + .7 * j / 4), y - h + h * j / 4), (x + w * .5 * (.3 + .7 * j / 4) * .5, y - h + h * j / 4 - 2)]
            o += poly(ps + [(2 * x - a, b) for a, b in ps[::-1]], c)
        return o
    s += firs(3, 330, 110, 190, '#3d6288', 26) + mist(320, 50, '#7a9fb8', .4, 6) + firs(8, 356, 90, 170, '#234465', 22)
    s += path('M-20 346Q260 326 600 350T1160 340T1620 346V430H-20Z', '#1b3854')
    s += stone(610, 366, 74, 170, '#4c6b8c', '#355272', 4, '#a5f0ff') + stone(1000, 366, 78, 186, '#4c6b8c', '#355272', 9, '#a5f0ff') + stone(500, 372, 60, 116, '#3f5d7e', '#2b4766', 12) + stone(1106, 372, 64, 126, '#3f5d7e', '#2b4766', 15)
    s += cat(660, 384, 1.1, '#0b1526', PROWL, '#ffd76a')
    s += ''.join(circ(a, b, 3.4, '#ffd76a', **{'class': 'pulse'}) for a, b in ((352, 338), (366, 338), (1262, 330), (1276, 330), (1200, 352), (1212, 352)))
    s += fern(560, 398, .9, '#2c4d3f') + fern(1070, 400, 1, '#2c4d3f') + fern(440, 402, .8, '#23403a')
    s += path('M-20 392Q300 378 640 396T1240 388T1620 392V430H-20Z', G['c3'])
    return svg(H, s, 'A cat prowls between standing stones in a moonlit clearing. Other eyes shine in the firs.')


def c4():
    H = 420
    i, d = grad([(0, '#f7c679'), (.42, '#fbe3ae'), (.56, '#8fb6c8'), (1, '#1d3a63')], 1, 0)
    s = '<defs>%s</defs>' % d + rect(0, 0, W, H, 'url(#%s)' % i)
    s += g(stars(4, 60, 220, '#ffffff'), transform='translate(860 0) scale(.5 1)') + circ(520, 128, 62, '#fff8e0') + circ(520, 128, 92, '#fff8e0', opacity=.35) + path('M1096 66A54 54 0 1 0 1142 134A46 46 0 1 1 1096 66Z', '#eef5ff')
    s += hills(6, 288, 9, H, '#86a78c', 2.6) + rect(0, 300, W, 130, '#4f9a97') + rect(800, 300, 800, 130, '#2b6176', opacity=.75)
    s += ''.join(rect(a, b, c, 5, e, 2, opacity=.7) for a, b, c, e in ((430, 318, 150, '#fff3cf'), (470, 334, 90, '#fff3cf'), (400, 350, 120, '#fff3cf'), (1040, 318, 110, '#d9ecff'), (1080, 334, 70, '#d9ecff'), (1010, 350, 120, '#d9ecff'), (230, 326, 80, '#fff3cf'), (1290, 330, 90, '#d9ecff')))
    # the tree: one half in the sun, the other under the moon
    crown = ((800, 116, 104), (706, 150, 78), (894, 150, 78), (640, 196, 56), (960, 196, 56), (760, 74, 66), (846, 72, 66), (800, 178, 96))
    day = ''.join(circ(a, b, c, '#6d9b3f') for a, b, c in crown); night = ''.join(circ(a, b, c, '#22506a') for a, b, c in crown)
    s += path('M744 392C780 330 772 250 758 196L842 196C828 250 820 330 856 392C884 402 900 404 930 408H670C700 404 716 402 744 392Z', '#6b4426') + path('M800 196H842C828 250 820 330 856 392C884 402 900 404 930 408H800Z', '#2b2a3a')
    s += clip('<rect x="500" y="0" width="300" height="420"/>', day + ''.join(circ(a, b, c, '#8fbb50') for a, b, c in ((690, 126, 40), (752, 60, 34), (636, 180, 28), (770, 130, 30)))) + clip('<rect x="800" y="0" width="300" height="420"/>', night + ''.join(circ(a, b, c, '#357391') for a, b, c in ((850, 58, 34), (902, 130, 38), (956, 184, 26), (838, 130, 28))))
    s += ''.join(circ(a, b, 5, '#ffe08a') for a, b in ((668, 180), (716, 110), (742, 188), (690, 160))) + ''.join(circ(a, b, 4.6, '#bfe9ff', **{'class': 'pulse'}) for a, b in ((932, 176), (884, 108), (858, 186), (912, 148)))
    s += path('M-20 392Q300 372 640 394T1240 386T1620 392V430H-20Z', G['c4']) + fern(560, 402, .8, '#7fb06a') + fern(1046, 402, .8, '#3c7f8a')
    return svg(H, s, 'A great tree by a lake, one half in sunlight and the other under the moon.')


def torch(x, y, s, side=1):
    o = circ(x, y - 40 * s, 96 * s, '#ffb347', opacity=.16, **{'class': 'pulse'}) + poly([(x - 9 * s, y - 8 * s), (x + 9 * s, y - 8 * s), (x + 5 * s, y + 66 * s), (x - 5 * s, y + 66 * s)], '#4a2a18') + rect(x - 15 * s, y - 14 * s, 30 * s, 12 * s, '#8b8f98', 3 * s)
    return o + g(flame(x, y - 10 * s, 70 * s, '#ff7a2f', '#ffb32e', '#fff0b8'), **{'class': 'flick'})


def b1():
    H = 640
    s = sky(H, [(0, '#2b1712'), (1, '#5a2f1c')])
    r = random.Random(12)
    # the wall, course by course
    for row in range(13):
        y = -8 + row * 48
        x = -60 + (row % 2) * 46 - r.uniform(0, 20)
        while x < W + 40:
            w = r.uniform(78, 118)
            s += rect(x + 2, y + 2, w - 4, 44, r.choice(('#6d4a38', '#64432f', '#77523d', '#5d3d2c')), 5)
            x += w
    s += rect(0, 0, W, H, '#2b1712', opacity=.28)
    # the arch and the dark behind it, drawn full size and brought in a little so the torches fit on a phone
    s += '<g transform="translate(800 640) scale(.84) translate(-800 -640)">'
    s += path('M430 640V300C430 120 600 34 800 34S1170 120 1170 300V640Z', '#8f6a4f') + path('M488 640V312C488 164 626 92 800 92S1112 164 1112 312V640Z', '#120a0c')
    for k in range(11):
        t = math.pi * (1 - (k + .5) / 11) ; t0 = math.pi * (1 - k / 11)
        a, b = 800 + 312 * math.cos(t0), 312 - 220 * math.sin(t0); c, e = 800 + 370 * math.cos(t0), 300 - 266 * math.sin(t0)
        if k: s += path('M%s %sL%s %s' % (f(a), f(b), f(c), f(e)), 'none', stroke='#5d3d2c', stroke_width=5)
    s += ''.join(rect(a, y, 58, 4, '#5d3d2c') for a in (430, 1112) for y in (360, 420, 480, 540, 600)) + poly([(764, 24), (836, 24), (824, 100), (776, 100)], '#b58a66') + path('M786 44Q800 34 814 44L808 78Q800 86 792 78Z', '#5d3d2c')
    s += ''.join(circ(a, b, 4.2, '#ff5a3c', **{'class': 'pulse'}) for a, b in ((556, 300), (572, 300), (1030, 262), (1046, 262), (620, 214), (634, 214), (1010, 372), (1024, 372), (570, 414), (586, 414)))
    s += circ(800, 420, 300, '#ffb347', opacity=.1)
    s += bear_front(800, 612, 1.46) + '</g>'
    s += torch(446, 330, 1.2) + torch(1154, 330, 1.2)
    s += path('M-20 612Q300 596 640 618T1240 608T1620 612V650H-20Z', G['b1'])
    s += ''.join(poly([(a, 622), (a + 18 * z, 622 - 22 * z), (a + 46 * z, 622 - 16 * z), (a + 56 * z, 622)], c) for a, z, c in ((470, 1, '#8f6a4f'), (526, .7, '#77523d'), (1070, 1.1, '#8f6a4f'), (1130, .7, '#77523d')))
    s += embers(31, 22, 400, 1200, 120, 420, ['#ffb63f', '#ffe08a', '#ff7a2f'])
    return svg(H, s, 'A great bear fills a stone gateway between two torches. Red eyes wait in the dark behind it.', 'hero')


def b2():
    H = 420
    s = sky(H, [(0, '#232650'), (.6, '#30345f'), (1, '#4d4f7a')])
    r = random.Random(6)
    s += path('M-20 -10H1620V70' + ''.join('L%d %d' % (W - k * 80 - r.uniform(10, 50), 40 + (90 if k % 2 else 0) * r.uniform(.4, 1.1)) for k in range(20)) + 'L-20 60Z', '#12132a')
    # crystals, and a chasm with a bridge
    def crystal(x, y, h, c, d, lean=0):
        return poly([(x - h * .16, y), (x - h * .12 + lean, y - h * .8), (x + lean * 1.2, y - h), (x + h * .13 + lean, y - h * .78), (x + h * .17, y)], c) + poly([(x + h * .02, y), (x + lean * 1.2, y - h), (x + h * .13 + lean, y - h * .78), (x + h * .17, y)], d)
    s += path('M-20 420V262Q180 236 400 268L560 300L610 420Z', '#2b2d52') + path('M1620 420V250Q1420 230 1210 266L1040 300L990 420Z', '#2b2d52')
    s += circ(470, 226, 110, '#7be0e6', opacity=.13, **{'class': 'pulse'}) + crystal(452, 282, 116, '#7be0e6', '#3f9fb0', -10) + crystal(494, 290, 74, '#a8f0ee', '#5bbcc6', 14) + crystal(418, 280, 58, '#5bbcc6', '#33829a', -12)
    s += circ(1140, 226, 110, '#c79bff', opacity=.13, **{'class': 'pulse'}) + crystal(1150, 278, 126, '#c79bff', '#8a63cf', 12) + crystal(1106, 288, 76, '#e0c6ff', '#a881e4', -10) + crystal(1190, 274, 60, '#a881e4', '#7450b8', 12)
    s += path('M560 300Q800 352 1040 300', 'none', stroke='#0f1020', stroke_width=16) + ''.join(rect(a, 300 + 26 * math.sin(math.pi * (a - 560) / 480) - 5, 22, 15, '#7a5638' if k % 2 else '#6b492e', 3) for k, a in enumerate(range(566, 1030, 26)))
    s += path('M560 262Q800 318 1040 262', 'none', stroke='#a37d56', stroke_width=5) + ''.join(path('M%d %sV%s' % (a, f(262 + 28 * math.sin(math.pi * (a - 560) / 480)), f(302 + 26 * math.sin(math.pi * (a - 560) / 480))), 'none', stroke='#a37d56', stroke_width=3.4) for a in range(600, 1030, 52)) + rect(552, 248, 14, 60, '#5d4028', 3) + rect(1034, 248, 14, 60, '#5d4028', 3)
    s += bear(636, 322, .78, '#5a3522', '#432517')
    # what it is holding: a pack on the far side
    for a, b, z in ((986, 292, 1), (1040, 282, 1.1), (1086, 294, .9), (1010, 262, .8)):
        s += path('M%s %sC%s %s %s %s %s %sS%s %s %s %sZ' % tuple(f(v) for v in (a - 24 * z, b + 12, a - 28 * z, b - 44 * z, a - 12 * z, b - 56 * z, a, b - 56 * z, a + 28 * z, b - 44 * z, a + 24 * z, b + 12)), '#0f1020') + ''.join(circ(a + e * z, b - 34 * z, 3.6 * z, '#ff5a3c', **{'class': 'pulse'}) for e in (-8, 6))
    s += mist(392, 46, '#8d86c8', .22, 9)
    s += path('M-20 398Q300 382 640 402T1240 394T1620 398V430H-20Z', G['b2'])
    return svg(H, s, 'Deep underground a bear holds a rope bridge against a pack with red eyes.')


SCENES = dict(e1=e1, e2=e2, e3=e3, e4=e4, r1=r1, r2=r2, a1=a1, a2=a2, a3=a3, a4=a4, d1=d1, d2=d2, c1=c1, c2=c2, c3=c3, c4=c4, b1=b1, b2=b2)
