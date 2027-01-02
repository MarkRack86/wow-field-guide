"""The Trader's rules, one trade at a time: how long to list, how many, which trades, and what each kind really made.

Each trade is picked on the prices of a read at about 6am or 10pm, and bought at the next read's price. It's listed
at the page's selling price. In each hour when the cheapest listing was at that price or over, TAKE of what sold that hour counts as
his. (Where the history has the whole price ladder, from 23 Dec, that matches what sold once everything cheaper had gone.) What an
auction doesn't sell loses its share of the deposit. After three days the rest goes at the going price, or to a vendor.

Usage: python3 tools/backtest/listing.py      (a few seconds; needs numpy and the repo's whole history)
"""
from history import *  # noqa: F401,F403

TAKE, RATE, CUT = .45, {2: .05, 8: .2, 24: .6}, .95  # RATE: the deposit, as a share of what a vendor pays
VISITS = (6, 22)
HERBS = [ix[i] for i in (2447, 765, 2449, 785, 2450, 2452, 3820, 2453, 3355, 3369, 3356, 3357, 3818, 3821, 3358, 3819, 4625, 8831, 8836, 8838, 8839, 8845, 8846,
                         13464, 13463, 13465, 13466, 13467, 13468) if i in ix]


def play(j, h, n, cost, price, plan):
    """One stack of n, bought at cost each and listed from hour h. plan: [(hours to wait, hours to list), ...].
    Returns the return on the money, the share sold at the price, and the deposits lost against the cost."""
    left, cash, lost = n, 0., 0.
    for wait, long in plan:
        h += wait
        sold = min(left, TAKE * (SALES[h + 1:h + 1 + long, j] * (LOW[h + 1:h + 1 + long, j] >= price)).sum())
        cash += sold * price * CUT
        left -= sold
        lost += left * RATE[long] * V[j]
        h += long
    going = LOW[h, j] if LOW[h, j] == LOW[h, j] else .85 * cost
    return (cash + left * max(going * CUT * .97, V[j]) - lost) / (n * cost) - 1, 1 - left / n, lost / (n * cost)


DAILY = [(0, 24)] * 3  # listed for a day, up to three times


def visits(ahead):
    for t in range(nT - 1):
        if HR[t] in VISITS and hour[t] + ahead + 2 < H and T[t + 1] - T[t] < 5400 and np.isfinite(TARGET[t]).any():
            yield t


def flips(least=.25, deposit=True):
    """Buy low, sell high: (read, item, cost, selling price, what it promises)."""
    for t in visits(74):
        ok = (DAY[t] >= 100) & (QTY[t] >= 20) & (P[t] >= 50) & (VB > P[t]) & (TARGET[t] * CUT / P[t] - 1 >= least) & (P[t + 1] <= P[t] * 1.1)
        for j in np.where(ok)[0]:
            gain = TARGET[t, j] * CUT - P[t, j]
            if (RATE[24] * V[j] < gain) == deposit:
                yield t, j, max(P[t, j], P[t + 1, j]), TARGET[t, j], gain / P[t, j]


def unit(t, i):
    p = P[t, ix[i]] if i in ix else np.nan
    return np.nanmin([VBUY.get(i, np.nan), p])


def crafts(least=.2, known=None):
    """Buy the reagents, make it, and sell at the lower of today's price and the selling price."""
    for t in visits(74):
        for rid, r in RX.items():
            if (known and rid not in known) or r[2] not in ix or not all(i in ix or i in VBUY for i, _ in r[4]):
                continue
            j = ix[r[2]]
            if not (DAY[t, j] >= 20 and P[t, j] > 0) or any(not QTY[t, ix[i]] >= 20 for i, _ in r[4] if i in ix and i not in VBUY):
                continue
            cost, then = [sum(unit(x, i) * c for i, c in r[4]) / r[3] for x in (t, t + 1)]
            price = np.nanmin([P[t, j], TARGET[t, j]])
            if np.isfinite(cost + then) and price * CUT > V[j] and price * CUT / cost - 1 >= least and RATE[24] * V[j] < price * CUT - cost:
                yield t, j, max(cost, then), price, price * CUT / cost - 1


def shops(least=.25):
    """Buy from a vendor, and sell at the page's selling price."""
    for t in visits(74):
        for i, v in VBUY.items():
            if i in ix and DAY[t, ix[i]] >= 20 and TARGET[t, ix[i]] * CUT / v - 1 >= least and RATE[24] * V[ix[i]] < TARGET[t, ix[i]] * CUT - v:
                yield t, ix[i], v, TARGET[t, ix[i]], TARGET[t, ix[i]] * CUT / v - 1


def essences(least=.15):
    """Three lesser essences make a greater one, and back: bought, converted, and sold at the lower of today's price and the selling price."""
    for t in visits(74):
        for a, b in ((10938, 10939), (10998, 11082), (11134, 11135), (11174, 11175), (16202, 16203)):
            for i, o, take, give in ((a, b, 3, 1), (b, a, 1, 3)):
                if i in ix and o in ix and DAY[t, ix[o]] >= 20:
                    cost, then = [P[x, ix[i]] * take / give for x in (t, t + 1)]
                    price = np.nanmin([P[t, ix[o]], TARGET[t, ix[o]]])
                    if np.isfinite(cost + then) and price * CUT / cost - 1 >= least and RATE[24] * V[ix[o]] < price * CUT - cost:
                        yield t, ix[o], max(cost, then), price, price * CUT / cost - 1


def bargains():
    """A few listings 40% or more under the usual cheapest, if they're still there an hour later."""
    seen = []
    for t in visits(74):
        k = np.array([np.where(day == d)[0][-1] for d in days[days < day[t]][-7:]], int)
        if len(k) < 3:
            continue
        low, mid = np.nanmedian(MIN[k], 0), np.nanmedian(MED[k], 0)
        for j in np.where((MIN[t] <= .6 * low) & ~(MED[t] < .8 * mid) & (VB > MIN[t]))[0]:
            price = np.nanmin([TARGET[t, j], low[j]])
            gain = max(price * CUT, V[j]) - MIN[t, j]
            if gain * min(NMIN[t, j], 20) < 100 or RATE[24] * V[j] >= gain:
                continue
            seen.append(MIN[t + 1, j] <= MIN[t, j] * 1.02)
            if seen[-1]:
                yield t, j, MIN[t + 1, j], price, gain / MIN[t, j]
    print("   still there an hour later: %.2f of %d" % (np.mean(seen), len(seen)))


def size(t, j, share):
    return max(1, share * (DAY[t, j] if DAY[t, j] == DAY[t, j] else 100))


def kept(kind, share, budget=5000.):
    """With 50s in each trade at most: the profit made, as a share of the profit the page promised."""
    made = promised = 0.
    for t, j, c, s, gain in kind:
        n = min(share * DAY[t, j], budget / (c + RATE[24] * V[j]), 400)
        if n >= 1:
            promised += n * s * CUT * gain / (1 + gain)
            made += n * c * play(j, hour[t] + 1, n, c, s, DAILY)[0]
    return made / promised


def say(name, r):
    x = np.array([q[0] for q in r])
    print("   %-34s n %5d  made %+5.1f%%  middle one %+5.1f%%  made money %.2f  sold at the price %.2f  deposits lost %4.1f%%" % (
        name, len(x), 100 * np.clip(x, -1, 3).mean(), 100 * np.median(x), (x > 0).mean(), np.mean([q[1] for q in r]), 100 * np.mean([q[2] for q in r])))


if __name__ == "__main__":
    print(span())
    buy = list(flips())
    half = np.median([e[0] for e in buy])

    print("\nHow many: buy low, sell high, by how much of a day's sales is listed at once")
    for share in (.05, .1, .2, .3, .5):
        say("%d%% of a day's sales" % (share * 100), [play(j, hour[t] + 1, size(t, j, share), c, s, DAILY) for t, j, c, s, _ in buy])
    for name, kind in (("crafts", list(crafts())), ("vendor goods", list(shops()))):
        print("   %s, 5, 10, 20, 30 and 50%%: made %s" % (name, " ".join("%+.0f%%" % (100 * np.clip([play(j, hour[t] + 1, size(t, j, share), c, s, DAILY)[0] for t, j, c, s, _ in kind], -1, 3).mean()) for share in (.05, .1, .2, .3, .5))))

    print("\nHow long: the same trades, a tenth of a day's sales, listed again at each visit for three days")
    plans = {"24 hours": {6: DAILY, 22: DAILY}, "8 hours": {6: [(0, 8), (8, 8)] * 3, 22: [(0, 8), (0, 8), (8, 8), (0, 8), (8, 8), (0, 8)]},
             "2 hours": {6: [(0, 2), (14, 2), (6, 2), (14, 2), (6, 2), (14, 2)], 22: [(0, 2), (6, 2), (14, 2), (6, 2), (14, 2), (6, 2)]}}
    for name, plan in plans.items():
        say(name, [play(j, hour[t] + 1, size(t, j, .1), c, s, plan[HR[t]]) for t, j, c, s, _ in buy])
    print("   sold at the price within 2, 8, 24, 48 and 72 hours: " + "  ".join("%.3f" % np.mean(
        [min(1, TAKE * (SALES[hour[t] + 2:hour[t] + 2 + n, j] * (LOW[hour[t] + 2:hour[t] + 2 + n, j] >= s)).sum() / size(t, j, .05)) for t, j, c, s, _ in buy]) for n in (2, 8, 24, 48, 72)))
    print("   at half as much again, within 24 and 72 hours: " + "  ".join("%.3f" % np.mean(
        [min(1, TAKE * (SALES[hour[t] + 2:hour[t] + 2 + n, j] * (LOW[hour[t] + 2:hour[t] + 2 + n, j] >= 1.5 * s)).sum() / size(t, j, .01)) for t, j, c, s, _ in buy]) for n in (24, 72)))

    print("\nHow big a deposit: buy low, sell high, by a day's deposit against the profit on each one")
    every = buy + list(flips(.25, False))
    ratio = np.array([RATE[24] * V[j] / (s * CUT * g / (1 + g)) for t, j, c, s, g in every])
    made = {name: np.array([play(j, hour[t] + 1, size(t, j, .1), c, s, plan[HR[t]])[0] for t, j, c, s, _ in every]) for name, plan in plans.items()}
    for lo, hi in ((0, .25), (.25, .5), (.5, 1), (1, 99)):
        k = (ratio >= lo) & (ratio < hi)
        print("   %.2f of it or more (n %4d): %s" % (lo, k.sum(), "  ".join("%s %+.1f%%" % (name, 100 * np.clip(r[k], -1, 3).mean()) for name, r in made.items())))

    print("\nEach kind of trade, a tenth of a day's sales, 24 hours at a time for three days")
    for name, kind in (("buy low, sell high", buy), ("... a day's deposit over the profit", flips(.25, False)), ("crafts", crafts()), ("vendor goods", shops()), ("essences", essences()), ("bargains", bargains())):
        kind = list(kind)
        r = [play(j, hour[t] + 1, size(t, j, .1), c, s, DAILY) for t, j, c, s, _ in kind]
        say(name, r)
        print("      with 50s in each, kept %.2f of the profit promised; later half of the days: made %+.0f%%, made money %.2f" % (
            kept(kind, .2 if name in ("crafts", "vendor goods") else .1),
            100 * np.clip([q[0] for q, e in zip(r, kind) if e[0] >= half], -1, 3).mean(), np.mean([q[0] > 0 for q, e in zip(r, kind) if e[0] >= half])))
    weeks = {}
    for (t, j, c, s, _) in buy:
        weeks.setdefault(uk[t].isocalendar()[1], []).append(play(j, hour[t] + 1, size(t, j, .1), c, s, DAILY)[0] > 0)
    print("   buy low, sell high, made money by week: " + " ".join("%.2f" % np.mean(v) for v in weeks.values()))

    print("\nYour own goods, a twentieth of a day's sales, listed at the cheapest price of the moment: sold within 2, 8 and 24 hours")
    for name, kind in (("everything", range(nI)), ("herbs", HERBS)):
        r = [[min(1, TAKE * (SALES[h + 1:h + 1 + n, j] * (LOW[h + 1:h + 1 + n, j] >= LOW[h, j])).sum() / size(t, j, .05)) for n in (2, 8, 24)]
             for t in range(nT - 1) for h in [hour[t]] if HR[t] in VISITS and h + 26 < H for j in kind if DAY[t, j] >= 100 and QTY[t, j] >= 20 and LOW[h, j] > 0]
        print("   %-10s %s" % (name, "  ".join("%.2f" % x for x in np.mean(r, 0))))

    print("\nSpikes: how things stood three days after being well over their usual price")
    for lo, hi in ((.3, .5), (.5, 99)):
        r = np.concatenate([P[at[hour[t] + 72]][k] / P[t][k] - 1 for t in range(nT) if HR[t] in VISITS and hour[t] + 72 < H and at[hour[t] + 72] >= 0
                            for k in [(DAY[t] >= 100) & (QTY[t] >= 20) & (P[t] >= 20) & (P[t] / USUAL[t] - 1 >= lo) & (P[t] / USUAL[t] - 1 < hi) & np.isfinite(P[at[hour[t] + 72]])]])
        print("   %d%% over or more: n %d, the middle one %+.0f%%, and %.2f of them lower" % (100 * lo, len(r), 100 * np.median(r), (r < 0).mean()))

    print("\nHerbs from the weekend: bought at 10pm, listed for a day from 6am on Wednesday, 5% of a day's sales of each")
    for name, wd, wait in (("Friday", 4, 104), ("Saturday", 5, 80)):
        weeks = []
        for t in range(nT - 1):
            h = hour[t] + wait
            if WD[t] == wd and HR[t] == 22 and h + 25 < H:
                r = [play(j, h, size(t, j, .05), np.nanmax(P[t:t + 2, j]), LOW[h, j], [(0, 24)])[0] for j in HERBS if DAY[t, j] >= 100 and QTY[t, j] >= 20 and P[t, j] >= 20 and VB[j] > P[t, j] and LOW[h, j] > 0]
                weeks.append(np.clip(r, -1, 3).mean())
        print("   bought on %s: made %+.0f%% on average, up on %d of %d  (%s)" % (name, 100 * np.mean(weeks), sum(w > 0 for w in weeks), len(weeks), " ".join("%+.0f%%" % (100 * w) for w in weeks)))
    own = [100 * (np.exp(np.nanmedian(np.log(P[at[hour[t] + 82], HERBS] / P[t, HERBS]))) - 1) for t in range(nT) if WD[t] == 5 and HR[t] == 22 and hour[t] + 82 < H and at[hour[t] + 82] >= 0]
    print("   the same herb on Wednesday at 8am against Saturday at 10pm, the middle herb each week: " + " ".join("%+.0f%%" % x for x in own) + ", average %+.0f%%" % np.mean(own))

    print("\nOvernight: bought at 10pm, listed from 6am to 2pm at 10% more than was paid, and the rest sold at the 2pm price")
    for name, kind in (("everything", range(nI)), ("herbs", HERBS)):
        nights = []
        for t in range(nT - 1):
            if HR[t] == 22 and hour[t] + 18 < H:
                r = [play(j, hour[t] + 8, size(t, j, .05), np.nanmax(P[t:t + 2, j]), P[t, j] * 1.1, [(0, 8)])[0] for j in kind if DAY[t, j] >= 100 and QTY[t, j] >= 20 and P[t, j] >= 20 and VB[j] > P[t, j]]
                nights.append(np.clip(r, -1, 3).mean())
        print("   %-10s made %+.1f%% a night, and lost on %d of %d nights" % (name, 100 * np.mean(nights), sum(n < 0 for n in nights), len(nights)))

    print("\nDoes a big listing push the price down? Six hours later, against an hour when little was put up (same price level, supply and time of day)")
    added = np.full((nT, nI), np.nan)
    added[1:] = (QTY[1:] - QTY[:-1] + np.nan_to_num(SOLD[1:])) / DAY[1:]
    added[1:][np.diff(T) > 5400] = np.nan
    log, before = np.log(P), np.full((nT, nI), np.nan)
    later = np.full((nT, nI), np.nan)
    for t in range(25, nT):
        before[t] = log[t - 1] - np.nanmean(log[t - 25:t - 1], 0)
        u = at[hour[t] + 6]
        if u >= 0:
            later[t] = log[u] - log[t - 1]
    ok = (DAY >= 100) & (QTY >= 20) & (P >= 20) & (VB[None, :] > P) & np.isfinite(added + later + before) & (np.abs(before) < .3)
    key = np.floor((np.clip(before, -.3, .299) + .3) / .05) * 1000 + np.floor(np.log(np.clip(QTY / DAY, .05, 20)) + 3) * 50 + HR[:, None] // 4
    quiet = {k: np.clip(later[ok & (added < .02) & (key == k)], -1, 1) for k in np.unique(key[ok & (added < .02)])}
    quiet = {k: v.mean() for k, v in quiet.items() if len(v) >= 30}
    for lo, hi in ((.05, .1), (.1, .25), (.25, .5), (.5, 99)):
        m = ok & (added >= lo) & (added < hi)
        d = np.clip(later[m], -1, 1) - np.array([quiet.get(k, np.nan) for k in key[m]])
        print("   %3d%% of a day's sales or more put up in the hour: %+.1f%% (n %d)" % (lo * 100, 100 * np.nanmean(d), np.isfinite(d).sum()))
