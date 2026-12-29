"""Our own pictograms for the talents, 48 by 48. Ivory is currentColor, the accent is the job's colour."""
import math
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.') if '.' in '%.1f' % v else '%.1f' % v
I, J = 'currentColor', 'var(--job)'


def P(d, c=I, **k): return '<path d="%s" fill="%s"%s/>' % (d, c, A(k))
def S(d, c=I, w=3, **k): return '<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"%s/>' % (d, c, w, A(k))
def C(x, y, r, c=I, **k): return '<circle cx="%s" cy="%s" r="%s" fill="%s"%s/>' % (f(x), f(y), f(r), c, A(k))
def R(x, y, r, c=I, w=3, **k): return '<circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="%s"%s/>' % (f(x), f(y), f(r), c, w, A(k))
def A(k): return ''.join(' %s="%s"' % (a.replace('_', '-'), v) for a, v in k.items())
def T(s, x=0, y=0, z=1, r=0): return '<g transform="translate(%s %s) scale(%s) rotate(%s)">%s</g>' % (f(x), f(y), z, r, s)
def poly(ps, c=I, **k): return '<polygon points="%s" fill="%s"%s/>' % (' '.join(f(x) + ',' + f(y) for x, y in ps), c, A(k))


# shapes, each drawn about 0,0 in a box of about 24
def heart(c=I): return P('M0 11C-14 2 -12 -10 -5.5 -10C-2 -10 0 -7 0 -5C0 -7 2 -10 5.500 -10C12 -10 14 2 0 11Z', c)
def drop(c=I): return P('M0 -13C5 -5 9 -1 9 4A9 9 0 0 1 -9 4C-9 -1 -5 -5 0 -13Z', c)
def fire(c=I, c2=None):
    s = P('M0 13C-10 13 -11 3 -5 -3C-5 0 -3 1 -2 0C-4 -6 0 -9 1 -14C6 -9 5 -6 8 -3C12 2 10 13 0 13Z', c)
    return s + (P('M0 13C-5 13 -5 7 -1 3C0 6 2 5 2 2C6 6 5 13 0 13Z', c2) if c2 else '')
def bolt(c=I): return P('M3 -14L-8 2H-1L-4 14L8 -3H1Z', c)
def shield(c=I): return P('M0 -13L11 -9V0C11 7 5 11 0 14C-5 11 -11 7 -11 0V-9Z', c)
def blade(c=I, h=J): return P('M0 -18L4 -13V7H-4V-13Z', c) + P('M0 -18L4 -13V7H0Z', '#000', opacity=.2) + P('M-8 7H8V10.500H-8Z', h) + P('M-1.800 10.500H1.800V17H-1.800Z', c)
def burst(n, a, b, c=I, off=0): return poly([((a if k % 2 == 0 else b) * math.sin(math.pi * k / n + off), -(a if k % 2 == 0 else b) * math.cos(math.pi * k / n + off)) for k in range(2 * n)], c)
def eye(c=I, inner=''): return P('M-17 0C-10 -11 10 -11 17 0C10 11 -10 11 -17 0Z', c) + C(0, 0, 7.500, '#17131c') + inner
def horns(c=I, z=1): return T(P('M-6 0C-16 -2 -17 -12 -12 -19C-12 -11 -8 -8 -3 -6Z', c) + P('M6 0C16 -2 17 -12 12 -19C12 -11 8 -8 3 -6Z', c), 0, 0, z)
def demon(c=I, e=J, h=I): return horns(h) + P('M0 14C-7 11 -11 5 -10 -4C-7 -8 7 -8 10 -4C11 5 7 11 0 14Z', c) + P('M-7.500 -1L-1.500 2L-3 5L-7 3.500Z', e) + P('M7.500 -1L1.500 2L3 5L7 3.500Z', e)
def pole(c=I, a=J): return P('M-7 -17H7L8.500 17H-8.500Z', c) + P('M-9 -7H9V-4H-9ZM-9 5H9V8H-9Z', '#17131c') + P('M-7 -17L-13 -21L-9 -11ZM7 -17L13 -21L9 -11Z', a) + C(-3, -12, 1.700, '#17131c') + C(3, -12, 1.700, '#17131c') + C(-3, .500, 1.700, '#17131c') + C(3, .500, 1.700, '#17131c') + P('M-4 12H4V14H-4Z', '#17131c')
def curl(c=I, w=4): return S('M-17 10C-16 -6 -4 -15 7 -11C15 -8 15 2 8 3C3 3 2 -3 6 -4', c, w)
def around(r, a0, a1, c=J, w=3.2, head=5):
    x0, y0 = r * math.cos(a0), r * math.sin(a0); x1, y1 = r * math.cos(a1), r * math.sin(a1)
    big = 1 if (a1 - a0) % (2 * math.pi) > math.pi else 0
    t = a1 + math.pi / 2
    tip = (x1 + head * math.cos(t), y1 + head * math.sin(t))
    n = (math.cos(a1), math.sin(a1))
    return S('M%s %sA%s %s 0 %d 1 %s %s' % (f(x0), f(y0), f(r), f(r), big, f(x1), f(y1)), c, w) + poly([(x1 + n[0] * head, y1 + n[1] * head), tip, (x1 - n[0] * head, y1 - n[1] * head)], c)
def arrow(x0, y0, x1, y1, c=J, w=3.2, h=5):
    a = math.atan2(y1 - y0, x1 - x0); bx, by = x1 - h * math.cos(a), y1 - h * math.sin(a)
    return S('M%s %sL%s %s' % (f(x0), f(y0), f(bx), f(by)), c, w) + poly([(x1, y1), (bx - h * .8 * math.sin(a), by + h * .8 * math.cos(a)), (bx + h * .8 * math.sin(a), by - h * .8 * math.cos(a))], c)
def mid(s, z=1, r=0, x=24, y=24): return T(s, x, y, z, r)
def lines(*a, c=J, w=3): return ''.join(S('M%s %sh%s' % (f(x), f(y), f(l)), c, w) for x, y, l in a)
wolf = P('M38 27L31 24C30 19 28 15 27 8L22 13C18 12 13 14 11 19C9 26 6 31 5 41C10 36 13 38 15 34C18 39 22 38 24 34C28 36 33 35 36 32L41 31Z', I) + P('M22 21L28 23L23 25.500Z', J) + P('M38 27L41 31L36.500 31Z', '#17131c')

# the Druid's shapes: a paw print (with claws in their own colour), a cat's head and a bear's, and three gashes
K = '#17131c'
def paw(c=I, cl=None):
    s = P('M0 14C-9 14 -12 8 -8 3C-6 0 -5 -3 0 -3S6 0 8 3C12 8 9 14 0 14Z', c) + ''.join('<ellipse cx="%s" cy="%s" rx="3.4" ry="4.8" fill="%s" transform="rotate(%s %s %s)"/>' % (x, y, c, r, x, y) for x, y, r in ((-12.5, -1.5, -26), (-5, -9, -9), (5, -9, 9), (12.5, -1.5, 26)))
    return s + (''.join(P('M%s %sl%s %sl%s %sZ' % q, cl) for q in ((-17, -5, -3, -8, 6.5, 5), (-7.6, -14.4, 1, -8, 4.4, 7.2), (3.2, -13.6, 3.6, -8.4, 1.8, 7.6), (13.6, -7, 6.2, -5.6, -2.6, 8)) ) if cl else '')
def cathead(c=I, e=J): return P('M-13 -15L-6 -8.500H6L13 -15C16 -6 15 5 9 10C5 13.500 -5 13.500 -9 10C-15 5 -16 -6 -13 -15Z', c) + P('M-9.500 -1.500Q-5 -4.500 -2.500 1Q-7 3 -9.500 -1.500ZM9.500 -1.500Q5 -4.500 2.500 1Q7 3 9.500 -1.500Z', e) + P('M-2.400 5H2.400L0 8Z', K)
def bearhead(c=I, e=J, mouth=False):
    s = C(-11, -10, 5.4, c) + C(11, -10, 5.4, c) + C(-11, -10, 2.4, K) + C(11, -10, 2.4, K) + P('M0 -14C10 -14 15 -7 14 1C13 10 7 15 0 15S-13 10 -14 1C-15 -7 -10 -14 0 -14Z', c)
    s += P('M-9.500 -5L-3 -1.600L-4.600 1L-8.600 -.600ZM9.500 -5L3 -1.600L4.600 1L8.600 -.600Z', e)
    return s + (P('M-7.500 5H7.500L5 13H-5Z', K) + P('M-6.500 5L-4 10L-1.800 5ZM6.500 5L4 10L1.800 5Z', c) + P('M-3 1.800H3L0 4.400Z', K) if mouth else P('M-3.600 3.600Q0 1.600 3.600 3.600L0 7.400Z', K) + S('M0 7.400V10M-3.600 11.400Q0 9 3.600 11.400', K, 1.6))
def gash(c=I, n=3, gap=9): return ''.join(P('M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ' % tuple(map(f, (30 + d, 6, 31 + d, 18, 24 + d, 32, 12 + d, 42, 19 + d, 30, 24 + d, 18, 30 + d, 6))), c) for d in [gap * (k - (n - 1) / 2) for k in range(n)])
def leaf(c=I, v=K): return P('M0 -14C10 -9 12 4 0 13C-12 4 -10 -9 0 -14Z', c) + S('M0 -8V17M0 -1L5 -5M0 -1L-5 -5M0 5L5 1M0 5L-5 1', v, 1.8)

GL = {
    # Shaman
    'thunder': mid(burst(8, 21, 11, J)) + mid(blade(), .98, 42),
    'eye-blade': mid(eye(I, P('M0 -7L2.600 -3.500V5.500H-2.600V-3.500Z', J)), 1.18) + S('M24 40v4M12 37l-2 4M36 37l2 4M24 8v-4M12 11l-2 -4M36 11l2 -4', J, 2.6),
    'orbs': R(24, 24, 14, I, 2.4, stroke_dasharray='4 4') + ''.join(C(24 + 14 * math.cos(a), 24 + 14 * math.sin(a), 6.4, J) for a in (-1.571, .524, 2.618)) + mid(bolt(), .72),
    'axe': S('M15 43L31 9', I, 4) + P('M27 9C36 5 43 10 43 21C38 18 33 19 29 22L23 20Z', I) + P('M43 21C38 18 33 19 29 22L27 21.300C33 15 38 14 42 14Z', '#000', opacity=.2) + S('M6 14c5 -4 8 3 13 0M4 23c5 -4 8 3 12 0M7 32c4 -3 5 2 8 0', J, 2.8),
    'half-drop': mid(drop(I), 1.42, 0, 24, 26) + '<g opacity=".999">' + P('M11.300 28.500C13 22 19 16 24 7.500C29 16 35 22 36.700 28.500Z', '#17131c') + '</g>' + S('M24 8.500C30 18 36 23 36.500 29.500M24 8.500C18 18 12 23 11.500 29.500', J, 2.4, stroke_dasharray='3 4') + S('M8 29.500h32', J, 2.6),
    'storm-blades': mid(blade(), 1.26, 42, 23, 26) + mid(blade(), 1.26, -42, 25, 26) + mid(bolt(J), .98, 0, 24, 13),
    'wolf': T(wolf, 2, -1, 1) + lines((3, 14, 7), (1, 21, 6)),
    'slashes': ''.join(P('M%s %sC%s %s %s %s %s %sC%s %s %s %s %s %sZ' % tuple(map(f, (30 + d, 5 + e, 28 + d, 18 + e, 18 + d, 30 + e, 6 + d, 38 + e, 20 + d, 34 + e, 32 + d, 22 + e, 30 + d, 5 + e))), c) for d, e, c in ((-4, -2, I), (4, 2, J), (12, 6, I))),
    'bolt-loop': mid(bolt(), 1.0) + mid(around(18, -1.1, 3.9)),
    'parry': mid(shield(I), 1.22, 0, 20, 25) + mid(blade(J, I), .95, 52, 28, 23) + mid(burst(4, 7, 2.4, I), 1, 0, 39, 11),
    'eye-bolt': mid(eye(I, T(bolt(J), 0, 0, .5)), 1.18) + S('M24 8v-4M12 11l-3 -4M36 11l3 -4M24 40v4M12 37l-3 4M36 37l3 4', J, 2.6),
    'spiral': S('M24 25C22 22 26 19 29 22C33 27 27 33 21 31C12 28 13 16 22 13C34 9 42 20 39 31', I, 4) + S('M9 17C6 30 14 41 27 41', J, 4) + C(39, 31, 2.6, J) + C(27, 41, 2.6, J),
    'farseer': mid(eye(I, C(0, 0, 4, J)), 1.05, 0, 24, 30) + ''.join(poly([(24 + 14 * math.sin(a) - 2.2 * math.cos(a), 27 - 14 * math.cos(a) - 2.2 * math.sin(a)), (24 + 24 * math.sin(a), 27 - 24 * math.cos(a)), (24 + 14 * math.sin(a) + 2.2 * math.cos(a), 27 - 14 * math.cos(a) + 2.2 * math.sin(a))], J) for a in (-1.05, -.52, 0, .52, 1.05)),
    'aim': R(24, 24, 17, I, 3) + R(24, 24, 9.5, I, 3) + C(24, 24, 4, J) + S('M24 3v8M24 37v8M3 24h8M37 24h8', J, 3),
    'drop-flow': mid(drop(I), 1.2, 0, 24, 21) + S('M8 38c4 -4 8 -4 12 0s8 4 12 0s6 -4 9 -1', J, 3.4) + S('M20 26a6 6 0 0 0 5 5', '#17131c', 2.4),
    'dodge': mid(blade(), 1.0, 0, 33, 24) + S('M8 42C6 26 12 12 25 8', J, 3.4) + poly([(31, 6), (22.5, 3), (24, 12.5)], J) + C(9, 42, 3.2, J),
    'rise': P('M9 33A15 15 0 0 1 39 33Z', J) + S('M5 33h38M12 39h24M18 44.500h12', I, 3) + arrow(24, 27, 24, 4, I, 3.6, 7),
    'drop-ring': R(24, 25, 18, I, 2.8) + mid(drop(J), 1.0, 0, 24, 25) + C(24, 7, 4, I) + C(8.4, 34, 4, I) + C(39.600, 34, 4, I),
    'heart-plate': mid(heart(I), 1.72) + S('M10.500 20.500h27M14 28.500h20', '#17131c', 2.6) + ''.join(C(x, y, 1.9, J) for x, y in ((16, 15), (32, 15), (24, 24.500), (24, 34))),
    'wave-fast': mid(curl(I, 4.6), 1.05, 0, 27, 25) + lines((3, 15, 9), (2, 23, 7), (3, 31, 6)) + S('M9 41c5 -4 9 -4 14 0s9 4 14 0', J, 3),
    'heart-shield': mid(shield(I), 1.55) + mid(heart(J), .98, 0, 24, 24),
    'tide-totem': mid(pole(), .98) + S('M4 40c3 -3 6 -3 9 0M35 40c3 -3 6 -3 9 0M4 32c2 -2 4 -2 6 0M38 32c2 -2 4 -2 6 0', J, 2.8),
    'wave-star': mid(curl(I, 4.6), 1.05, 0, 22, 28) + mid(burst(5, 9, 4, J), 1, 0, 37, 12),
    'heart-plus': mid(heart(I), 1.72) + P('M21 15h6v6h6v6h-6v6h-6v-6h-6v-6h6Z', J, transform='translate(0 -1)'),
    'leaf': P('M42 7C24 6 11 14 11 28C11 33 14 36 18 36C33 36 41 24 42 7Z', I) + S('M37 12C26 18 17 27 9 42', J, 3) + lines((2, 14, 8), (1, 21, 6)),
    'pure': mid(drop(I), 1.15, 0, 24, 25) + ''.join(S('M%s %sL%s %s' % tuple(map(f, (24 + 17 * math.cos(a), 25 + 17 * math.sin(a), 24 + 22 * math.cos(a), 25 + 22 * math.sin(a)))), J, 3) for a in [k * math.pi / 4 for k in range(8)]) + mid(burst(4, 6, 1.8, J), 1, 0, 24, 29),
    'riptide': P('M3 41C4 22 14 8 29 8C40 8 46 16 44 23C42 17 35 15 31 19C27 23 30 29 36 29C31 34 22 31 22 23C15 29 15 36 18 41Z', I) + S('M20 41c4 -4 8 -4 12 0s8 4 12 0', J, 3.4),
    'anchor': R(24, 9, 4.5, I, 3) + S('M24 14v27M14 21h20', I, 3.8) + S('M8 30C9 38 16 42 24 42S39 38 40 30', J, 3.8) + poly([(8, 25), (3, 33), (13, 32)], J) + poly([(40, 25), (45, 33), (35, 32)], J),
    'scroll': P('M11 8H35V40H11Z', I) + C(11, 11, 4.6, J) + C(37, 37, 4.6, J) + P('M33 32.500H37A4.600 4.600 0 0 1 37 41.500H13V32.500Z', J, opacity=.95) + S('M17 16h12M17 22h12M17 28h8', '#17131c', 2.4),
    'spring-totem': mid(pole(), .98) + T(drop(J), 7, 33, .5) + T(drop(J), 41, 33, .5) + T(drop(J), 6, 18, .36) + T(drop(J), 42, 18, .36),
    # Warlock
    'corrupt': ''.join(mid(P('M0 0C-9 -3 -11 -14 -3 -19C6 -22 12 -14 7 -9C7 -13 1 -14 0 -10C-1 -6 3 -4 0 0Z', I if k else J), 1, 120 * k) for k in (1, 2, 0)) + C(24, 24, 4.2, '#17131c') + C(24, 24, 2, J),
    'aim-eye': mid(eye(I, C(0, 0, 3.4, J)), 1.0) + S('M24 4v9M24 35v9M4 24h3M41 24h3', J, 3) + S('M7 12C16 4 32 4 41 12M7 36C16 44 32 44 41 36', I, 2.8),
    'thorns': R(24, 24, 12.5, I, 4.4) + ''.join(mid(poly([(-3.4, -13), (0, -22), (3.4, -13)], J), 1, 45 * k) for k in range(8)) + ''.join(mid(poly([(-2.6, -11), (0, -4.5), (2.6, -11)], I), 1, 45 * k + 22.5) for k in range(8)),
    'spores': S('M24 24L24 9M24 24L11 33M24 24L37 33', I, 3) + C(24, 24, 7.4, J) + ''.join(C(x, y, r, I) + C(x + 1.500, y - 1.500, r * .36, '#17131c') for x, y, r in ((24, 9, 6.6), (11, 34, 6.6), (37, 34, 6.6))),
    'moon': P('M31 6A19 19 0 1 0 42 32A16 16 0 0 1 31 6Z', I) + mid(bolt(J), .82, 0, 35, 19),
    'crown-eye': mid(eye(I, P('M0 -6.500L2.400 0L0 6.500L-2.400 0Z', J)), 1.12, 0, 24, 29) + poly([(10, 20), (6, 6), (18, 17)], J) + poly([(20, 16), (24, 2), (28, 16)], J) + poly([(38, 20), (42, 6), (30, 17)], J),
    'heart-drain': mid(heart(I), 1.3, 0, 17, 18) + S('M24 27C28 36 34 38 41 34', J, 3.2) + T(drop(J), 40, 38, .56) + S('M12 18l5 -6l1 7l5 -4', '#17131c', 2.2),
    'reach': arrow(7, 41, 42, 6, I, 4.2, 10) + S('M5 27l4 4M12 20l4 4M19 13l4 4', J, 3.2) + C(7, 41, 4.4, J),
    'eclipse': mid(burst(12, 21.5, 13.5, J)) + C(24, 24, 12.8, '#17131c') + P('M24 11.200A12.800 12.800 0 0 1 24 36.800A17 17 0 0 0 24 11.200Z', I),
    'beam': S('M9 24C15 12 21 36 27 24S36 18 39 24', J, 4.4) + S('M9 24C15 36 21 12 27 24S36 30 39 24', I, 3) + C(8, 24, 6.400, I) + mid(burst(8, 9.5, 4.2, I), 1, 0, 40, 24) + C(8, 24, 2.6, J),
    'gem': P('M24 19L34 28L24 45L14 28Z', J) + P('M24 19L34 28L24 45Z', '#000', opacity=.22) + S('M13 5C9 11 17 13 19 18M24 3C20 8 28 11 24 15M36 5C40 11 31 13 29 18', I, 3),
    'tap': mid(heart(J), .92, 0, 13.5, 25) + mid(drop(I), .84, 0, 35, 25.5) + S('M13 11C19 5 29 5 34 9', I, 3) + poly([(38, 13), (30.500, 12), (35.500, 5.500)], I) + S('M35 41C29 46 19 46 14 42', J, 3) + poly([(10, 38), (17.500, 38.500), (12.500, 45.500)], J),
    'hourglass': P('M11 5H37V9H11ZM11 39H37V43H11Z', I) + P('M14 9H34C34 18 27 20 27 24S34 30 34 39H14C14 30 21 28 21 24S14 18 14 9Z', I, opacity=.35) + P('M17 13H31C30 18 26 20 24 23C22 20 18 18 17 13ZM24 27C27 30 31 32 32 39H16C17 32 21 30 24 27Z', J),
    'heart-horns': mid(horns(J, 1.05), 1, 0, 24, 22) + mid(heart(I), 1.42, 0, 24, 28),
    'void': P('M24 5C35 5 38 14 38 23C44 24 44 34 38 36L41 44L34 40L30 45L24 40L18 45L14 40L7 44L10 36C4 34 4 24 10 23C10 14 13 5 24 5Z', I) + P('M15 19L22 22L20 25.500L15.500 24ZM33 19L26 22L28 25.500L32.500 24Z', J),
    'drop-horns': mid(horns(I, 1.0), 1, 0, 24, 19) + mid(drop(J), 1.3, 0, 24, 28) + P('M22.500 23h3v4h4v3h-4v4h-3v-4h-4v-3h4Z', '#17131c'),
    'demon': mid(demon(), 1.18, 0, 24, 26),
    'imp': T(fire(J, I), 24, 11, .72) + P('M24 42C15 42 12 35 12 29L2 19L15 21C19 17 29 17 33 21L46 19L36 29C36 35 33 42 24 42Z', I) + P('M17 27L22 30L20.500 32.500L17 31ZM31 27L26 30L27.500 32.500L31 31Z', J) + S('M19 36.500q5 3.500 10 0', '#17131c', 2),
    'rite': mid(blade(), 1.05, 180, 24, 20) + S('M8 42C8 35 14 36 15 30C19 33 17 37 20 40M40 42C40 35 34 36 33 30C29 33 31 37 28 40', J, 3.2) + S('M8 44h32', I, 3),
    'share': mid(horns(I, .6), 1, 0, 24, 13) + C(24, 16, 6.500, I) + T(drop(J), 24, 34, .86) + mid(around(20, 2.5, 4.25, J, 3, 4.6)) + mid(around(20, -.6, 1.15, J, 3, 4.6)),
    'brand': R(24, 24, 18, I, 3.4) + P('M24 10L36 32H12Z', I, opacity=.25) + S('M24 10L36 32H12Z', I, 2.6) + mid(fire(J), .72, 0, 24, 26),
    'tome': P('M24 15C18 10 10 10 4 12V40C10 38 18 38 24 43C30 38 38 38 44 40V12C38 10 30 10 24 15Z', I) + S('M24 15V43', '#17131c', 2.2) + mid(horns(J, .72), 1, 0, 24, 12) + S('M9 20c4 -1 7 -1 10 1M9 27c4 -1 7 -1 10 1M39 20c-4 -1 -7 -1 -10 1M39 27c-4 -1 -7 -1 -10 1', '#17131c', 2.2),
    'chain': '<g transform="rotate(-45 24 24)"><rect x="3" y="16.500" width="24" height="15" rx="7.500" fill="none" stroke="currentColor" stroke-width="4.600"/><rect x="21" y="16.500" width="24" height="15" rx="7.500" fill="none" stroke="var(--job)" stroke-width="4.600"/><path d="M19.500 16.500H22" stroke="currentColor" stroke-width="4.600" fill="none"/></g>',
    'crown': P('M6 38L4 14L15 24L24 7L33 24L44 14L42 38Z', I) + P('M6 38L5.300 31H42.700L42 38Z', J) + C(4, 13, 3, J) + C(24, 6, 3, J) + C(44, 13, 3, J),
    'pair': T(demon(I, '#17131c', I), 15, 20, .84) + T(demon(J, '#17131c', J), 33, 31, .84),
    'flame-fast': mid(fire(I, J), 1.28, 0, 29, 25) + lines((2, 17, 11), (1, 26, 9), (3, 35, 10)),
    'blast': mid(burst(10, 22, 12, J)) + mid(burst(9, 13.5, 7, I, .2)) + C(24, 24, 3.4, '#17131c'),
    'meteor': P('M44 3L24 14L18 24L25 31L34 24Z', J) + P('M44 3L29 20L25 31L34 24Z', '#000', opacity=.18) + C(16, 33, 12, I) + P('M16 21A12 12 0 0 1 16 45A16 16 0 0 0 16 21Z', '#000', opacity=.2) + S('M10 29l5 3l-2 5l5 3', '#17131c', 2.2),
    'skull': P('M24 5C36 5 42 13 42 22C42 28 39 31 36 33V40H12V33C9 31 6 28 6 22C6 13 12 5 24 5Z', I) + C(16.500, 23, 5.200, '#17131c') + C(31.500, 23, 5.200, '#17131c') + T(fire(J), 16.500, 24, .34) + T(fire(J), 31.500, 24, .34) + P('M24 28L26.500 33H21.500Z', '#17131c') + S('M18 36v4M24 36v4M30 36v4', '#17131c', 2.2),
    'flames': T(fire(J), 11, 29, .82) + T(fire(J), 37, 29, .82) + mid(fire(I, J), 1.45, 0, 24, 24),
    # Druid
    'paw-claws': mid(paw(I, J), 1.18, 0, 24, 28),
    'paw-fast': mid(paw(I), 1.12, 18, 29, 26) + lines((2, 15, 9), (1, 24, 7), (3, 33, 9)),
    'hide': P('M24 4L30 9L40 7L38 17L44 25L37 31L38 41L29 39L24 45L19 39L10 41L11 31L4 25L10 17L8 7L18 9Z', J) + P('M24 11L29 14L35 13L34 19L38 25L33 29L34 35L28 34L24 38L20 34L14 35L15 29L10 25L14 19L13 13L19 14Z', I) + S('M19 21l2.500 3l2.500 -3M24 27l2.500 3l2.500 -3M17 28l2 2.500l2 -2.500M28 20l2 2.500l2 -2.500', K, 2),
    'pounce': S('M8 30C10 10 32 4 39 21', J, 3.6, stroke_dasharray='.1 6.2') + poly([(41.5, 29), (33.5, 22), (43.5, 18.5)], J) + mid(paw(I), .72, -14, 11, 36) + S('M27 42h17M31 37h9', I, 3.2),
    'claw-sharp': P('M12 42C6 30 9 13 25 5C40 2 45 13 42 24C38 16 31 15 26 20C20 26 21 36 12 42Z', I) + P('M12 42C6 30 9 13 25 5C15 14 13 28 12 42Z', '#000', opacity=.2) + mid(burst(4, 10, 2.8, J), 1, 0, 36, 36),
    'fangs': P('M4 9H44V17C40 17 39 20 37 31C34 24 33 18 30 18H18C15 18 14 24 11 31C9 20 8 17 4 17Z', I) + P('M8 40V35C11 35 13 33 16 26C18 32 20 35 24 35S30 32 32 26C35 33 37 35 40 35V40Z', J),
    'paw-burst': mid(burst(9, 22, 14.5, J)) + mid(paw(K), 1.06, 0, 24, 25.5) + mid(paw(I), .86, 0, 24, 25),
    'pips': T(drop(J), 24, 15, .98) + P('M21.600 14h2.900v-2.900h2.200v2.900h2.900v2.200h-2.900v2.900h-2.200v-2.900h-2.900Z', K, transform='translate(-1.600 -.400)') + ''.join(C(x, 38, 4.2, I) for x in (6, 15, 24, 33)) + C(42, 38, 4.2, J) + S('M6 38h36', I, 1.6, opacity=.5),
    'pack': mid(cathead(J, K), .58, -6, 10.5, 13) + mid(cathead(J, K), .58, 6, 37.5, 13) + mid(cathead(I, J), .96, 0, 24, 31),
    'cat-eye': mid(P('M-20 0C-12 -13 12 -13 20 0C12 13 -12 13 -20 0Z', I) + C(0, 0, 9.5, J) + P('M0 -9.500C3 -4 3 4 0 9.500C-3 4 -3 -4 0 -9.500Z', K), 1.0, 0, 24, 25) + S('M9 9l4 4M24 5v5M39 9l-4 4', I, 2.8),
    'bite-keep': R(24, 24, 19, I, 3) + P('M10.500 15Q16.500 10 22.500 15C24 23 21 32 13 36.500C15 30 9.500 25 10.500 15Z', I) + T(bolt(J), 31, 25, .98),
    'two-eyes': P('M4 15Q14 13 21 25Q9 28 4 15ZM44 15Q34 13 27 25Q39 28 44 15Z', J) + S('M13 18v5M35 18v5', K, 2.6) + S('M6 43C7 37 6 34 4 31M14 43C14 38 16 35 18 33M24 43V34M34 43C34 38 32 35 30 33M42 43C41 37 42 34 44 31', I, 2.8),
    'torn': gash(I) + T(drop(J), 9, 40, .42) + T(drop(J), 40, 34, .5) + T(drop(J), 35, 43, .34),
    'mana-bolt': T(drop(J), 14, 25, .86) + T(bolt(I), 34, 24, 1.0) + S('M15 8C21 3 29 3 34 7', I, 2.8) + poly([(38, 11), (30.5, 10), (35.5, 3.5)], I) + S('M33 41C28 45 20 45 15 41', J, 2.8) + poly([(11, 37), (18.5, 38), (13.5, 44.5)], J),
    'heart-leaf': mid(heart(I), 1.72) + mid(leaf(J), .78, 28, 24, 24),
    'leaf-sun': mid(burst(12, 22, 16, J)) + C(24, 24, 15, K) + mid(leaf(I), .9, 24, 24, 24),
    'sprout': P('M23 30C10 31 5 23 5 13C17 13 23 19 23 30Z', I) + P('M25 26C25 14 32 7 44 7C44 19 37 26 25 26Z', J) + S('M24 41V25', I, 3.4) + P('M9 43C13 36 35 36 39 43Z', I),
    'antlers': S('M20 42C19 31 9 28 8 8M9 19L3 14M12 26L18 13M28 42C29 31 39 28 40 8M39 19L45 14M36 26L30 13', I, 3.8) + mid(burst(5, 7.5, 3.2, J), 1, 0, 24, 33),
    'root-reach': R(33, 15, 11.5, I, 3) + C(33, 15, 4.2, J) + S('M4 44C12 42 13 33 20 31S27 24 30 18', J, 3.6) + P('M13 36C6 36 4 31 4 27C10 27 13 30 13 36ZM20 32C20 39 25 41 30 41C30 35 26 32 20 32Z', J),
    'shapes': mid(around(20, -2.7, -.5, J, 3, 4.6)) + mid(around(20, .45, 2.65, J, 3, 4.6)) + mid(paw(I), .82, 0, 24, 25),
    'lacerate': gash(I) + ''.join(C(6 + 5.6 * k, 6.5, 2.1, J) for k in range(3)) + ''.join(C(6 + 5.6 * k, 12.5, 2.1, J) for k in range(2)),
    'bear-bite': mid(bearhead(I, J, True), 1.36, 0, 24, 25),
    'bear-dodge': mid(bearhead(I, J), 1.0, 0, 24, 26) + mid(around(20.5, 2.6, 5.9, J, 3.2, 5)),
    'swipe': P('M3 27C7 9 33 2 45 17C34 12 17 14 10 31Z', I) + P('M9 38C13 24 33 17 43 25C33 24 20 28 16 40Z', I, opacity=.55) + ''.join(C(x, y, 4, J) for x, y in ((22, 42), (33, 38), (42, 32.5))),
    'gash-less': T(gash(I, 2, 11), -5, 1, .96) + R(37, 34, 8.5, J, 3) + S('M33.500 34h7', J, 3),
}
