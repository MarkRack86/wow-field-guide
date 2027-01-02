"""The formulas behind the Trader's odds: SOLD and made() in trade.js.

SOLD: how much of a small stack (5% of a day's sales) sells at a price within 2, 8, 24 and 72 hours. made(): how often a trade to buy
low and sell high made money. Both are logistic curves over what the page knows about an item: the selling price against today's, how
many are listed against a day's sales, today's price against the usual one, and the vendor's price against today's.

Usage: python3 tools/backtest/fit.py      (a minute or two)
"""
from listing import *  # noqa: F401,F403

HOURS = (2, 8, 24, 72)


def curve(x, y, w, ridge=1e-4):
    a, b = np.c_[np.ones(len(x)), x], np.zeros(x.shape[1] + 1)
    for _ in range(60):
        z = 1 / (1 + np.exp(-a @ b))
        b -= np.linalg.solve((a * (w * z * (1 - z))[:, None]).T @ a + ridge * w.sum() * np.diag(np.r_[1e-9, np.ones(len(b) - 1)]),
                             a.T @ (w * (z - y)) + ridge * w.sum() * np.r_[0, b[1:]])
    return b


def guess(b, x):
    return 1 / (1 + np.exp(-(b[0] + x @ b[1:])))


def facts(t, j, price):
    """What stand() in trade.js works out, and the time of day."""
    x, late = max(0, np.log(price / P[t, j])), CLOCK[hour[t] + 1]
    return [x, max(0, x - .1), max(0, x - .35), np.log(np.clip(QTY[t, j] / DAY[t, j], .05, 30)),
            np.log(np.clip(P[t, j] / USUAL[t, j], .3, 3)) if USUAL[t, j] > 0 else 0, min(1, V[j] / P[t, j]), float(late >= 18 or late < 1)]


def shares(t, j, price):
    h = hour[t] + 1
    got = np.cumsum(SALES[h + 1:h + 73, j] * (LOW[h + 1:h + 73, j] >= price)) * TAKE / size(t, j, .05)
    return [min(1, got[n - 1]) for n in HOURS]


if __name__ == "__main__":
    print(span())
    rng, x, y, own, when, won = np.random.default_rng(7), [], [], [], [], []
    for t in range(nT - 1):
        if hour[t] + 76 >= H or T[t + 1] - T[t] > 5400 or not np.isfinite(TARGET[t]).any():
            continue
        # any item at today's price and at two higher ones, then the page's own trades
        some = np.where((DAY[t] >= 20) & (QTY[t] >= 10) & (P[t] >= 20) & (VB > P[t]))[0]
        for j in rng.choice(some, min(len(some), 60), replace=False):
            for up in (1, rng.choice([1.08, 1.15, 1.25]), rng.choice([1.4, 1.6, 1.9, 2.4])):
                x.append(facts(t, j, P[t, j] * up)), y.append(shares(t, j, P[t, j] * up)), own.append(0), when.append(t)
        for j in np.where((DAY[t] >= 100) & (QTY[t] >= 20) & (P[t] >= 50) & (VB > P[t]) & (TARGET[t] * CUT / P[t] - 1 >= .15) & (P[t + 1] <= P[t] * 1.1))[0]:
            x.append(facts(t, j, TARGET[t, j])), y.append(shares(t, j, TARGET[t, j])), own.append(1), when.append(t)
            if RATE[24] * V[j] < TARGET[t, j] * CUT - P[t, j]:
                won.append((x[-1], play(j, hour[t] + 1, size(t, j, .05), P[t + 1, j], TARGET[t, j], DAILY)[0] > 0))
    x, y, own, when = np.array(x), np.array(y), np.array(own) == 1, np.array(when)
    w = np.where(own, 2 * (~own).sum() / own.sum(), 1.)
    early, out = when < np.median(when), {}
    for k, n in enumerate(HOURS):
        f = x if n < 24 else x[:, :6]
        b, first = curve(f, y[:, k], w), curve(f[early], y[early, k], w[early])
        out[n] = [float(c) for c in b.round(2)] + [0] * (8 - len(b))
        said, cut = guess(b, f[own]), np.quantile(guess(b, f[own]), [0, .1, .3, .5, .7, .9, 1])
        print("%2d hours: said > was, from the least likely tenth to the likeliest: %s | later half %.2f, from the first half's curve %.2f" % (
            n, "  ".join("%.2f > %.2f" % (said[(said >= a) & (said <= c)].mean(), y[own, k][(said >= a) & (said <= c)].mean()) for a, c in zip(cut[:-1], cut[1:])),
            y[own & ~early, k].mean(), guess(first, f[own & ~early]).mean()))
    print("var SOLD = " + json.dumps(out).replace('"', "") + ";")
    a, r = np.array([q[0] for q in won])[:, [0, 3, 4]], np.array([q[1] for q in won], float)
    b = curve(a, r, np.ones(len(r)))
    said, cut = guess(b, a), np.quantile(guess(b, a), [0, .1, .3, .5, .7, .9, 1])
    print("made money: " + "  ".join("%.2f > %.2f" % (said[(said >= p) & (said <= q)].mean(), r[(said >= p) & (said <= q)].mean()) for p, q in zip(cut[:-1], cut[1:])))
    print("made(): %s  (constant, selling price against today's, listed against a day's sales, today's price against the usual one)" % b.round(2).tolist())
