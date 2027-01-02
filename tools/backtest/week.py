"""The week in prices, for WEEK in trade.js: each two-hour stretch of the week (UK time) against the seven days around it, in percent.

It averages the items of a kind, then the weeks, and smooths lightly: each stretch is half itself and a quarter each neighbour.

Usage: python3 tools/backtest/week.py
"""
from history import *  # noqa: F401,F403

HERBS = (2447, 765, 2449, 785, 2450, 2452, 3820, 2453, 3355, 3369, 3356, 3357, 3818, 3821, 3358, 3819, 4625, 8831, 8836, 8838, 8839, 8845, 8846, 13464, 13463,
         13465, 13466, 13467, 13468)
KINDS = {"all": ids, "herbs": HERBS, "cloth": (2589, 2592, 4306, 4338, 14047, 14256), "potions": {r[2] for r in RX.values() if r[1] == "alch"},
         "dust": (10940, 10938, 10939, 10978, 10998, 11083, 11082, 11084, 11134, 11138, 11137, 11135, 11139, 11174, 11177, 11176, 11175, 11178, 16202, 14343,
                  16204, 16203, 14344)}

if __name__ == "__main__":
    print(span())
    busy, log, near = (np.nanmedian(DAY, 0) >= 100) & (np.nanmedian(P, 0) >= 20), np.log(P), np.full((nT, nI), np.nan)
    for t in range(nT):
        k = np.abs(T - T[t]) <= 84 * 3600
        if T[t] - T[0] >= 82.5 * 3600 and T[-1] - T[t] >= 82.5 * 3600:
            m = np.nanmean(log[k], 0)
            m[np.isfinite(log[k]).sum(0) < 100] = np.nan
            near[t] = np.clip(log[t] - m, -.8, .8)
    out = {}
    for name, kind in KINDS.items():
        pick = busy & np.isin(ids, list(kind))
        each = np.array([np.nanmean(near[t, pick]) if np.isfinite(near[t, pick]).any() else np.nan for t in range(nT)])
        grid, half = np.zeros(84), np.full((2, 84), np.nan)
        for s in range(84):
            k = (WD == s // 12) & (HR // 2 == s % 12) & np.isfinite(each)
            weeks = [d.isocalendar()[1] for d in np.array(uk, dtype=object)[k]]
            grid[s] = np.mean([each[k][np.array(weeks) == w].mean() for w in set(weeks)])
            for i, part in enumerate((T < np.median(T), T >= np.median(T))):
                half[i, s] = np.nanmean(each[k & part]) if (k & part).any() else np.nan
        both = np.isfinite(half).all(0)
        grid = .5 * grid + .25 * np.roll(grid, 1) + .25 * np.roll(grid, -1)
        out[name] = (100 * (np.exp(grid - grid.mean()) - 1)).round().astype(int).reshape(7, 12).tolist()
        print("%-8s %3d items; the first half of the days against the second: correlation %.2f" % (name, pick.sum(), np.corrcoef(half[:, both])[0, 1]))
    print("var WEEK = " + json.dumps(out, separators=(",", ":")) + ";")
