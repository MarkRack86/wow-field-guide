"""A whole purse, played day after day under the Trader's rules, and under each rule changed in turn.

It starts with 5g at 10pm on every day that leaves a full fortnight of prices, visits at 6am and 10pm, collects what sold, lists the rest
again, and buys the best trades the page would show. Goods not sold after three days go at the going price, or to a vendor. Purses that
start a day apart live through nearly the same days, so what counts is how many of them do better, not the amounts: those are on paper,
as if nobody else were after the same trades.

Usage: python3 tools/backtest/purse.py      (a minute or two)
"""
import sys

from fit import *  # noqa: F401,F403

START, DAYS_ON = 50000., 14
KNOWN = {str(r) for n in ("current", "dexxis") for p in json.load(open(os.path.join(ROOT, "data", "char", n + ".json"), encoding="utf-8"))["profs"] for r in p[3] or []}
MADE = (1.06, .25, -.31, 1.34)
KEEP = {"flip": .44, "craft": .6, "shop": .75}  # what each kind kept of the profit it promised (flips: times made())
LOT = {"flip": .1, "craft": .2, "shop": .2}  # the most listed at once, of a day's sales


class Rules:
    """parts: each trade takes 1/parts of the purse. lot: the most listed at once (see LOT). long: hours an auction runs. days: how long
    before the rest is sold off. high: the share of a stack put up at half as much again. minus: how much of the deposit is taken off a
    trade's profit when they're ranked."""
    def __init__(self, **k):
        self.parts, self.lot, self.long, self.days, self.visits, self.high = 10, LOT, 24, 3, VISITS, 0
        self.kinds, self.deposit, self.minus = ("flip", "craft", "shop"), True, 1
        self.__dict__.update(k)


def offers(r, q, t, purse):
    """The trades on show at read q, bought at read t: [score, item, how many, cost, selling price, kind], best first."""
    out, budget = [], purse / r.parts

    def add(kind, j, cost, pay, price, least, odds=1.):
        gain, dep = price * CUT - cost, RATE[r.long] * V[j]
        n = min(int(r.lot[kind] * DAY[q, j]), int(budget / (cost + dep)))
        if n >= 1 and gain / cost >= least and (not r.deposit or RATE[24] * V[j] < gain):
            out.append(((gain - dep * r.minus) * n * KEEP[kind] * odds, j, n, pay, price, kind))

    if "flip" in r.kinds:
        for j in np.where((DAY[q] >= 100) & (QTY[q] >= 20) & (P[q] >= 50) & (VB > P[q]) & (TARGET[q] * CUT / P[q] - 1 >= .25) & (P[t] <= P[q] * 1.1))[0]:
            f = facts(q, j, TARGET[q, j])
            add("flip", j, P[q, j], max(P[q, j], P[t, j]), TARGET[q, j], .25, 1 / (1 + np.exp(-(MADE[0] + MADE[1] * f[0] + MADE[2] * f[3] + MADE[3] * f[4]))))
    if "shop" in r.kinds:
        for i, v in VBUY.items():
            if i in ix and DAY[q, ix[i]] >= 20 and TARGET[q, ix[i]] > 0:
                add("shop", ix[i], v, v, TARGET[q, ix[i]], .25)
    if "craft" in r.kinds:
        for rid in KNOWN & set(RX):
            made, get, use = RX[rid][2], RX[rid][3], RX[rid][4]
            if made not in ix or not DAY[q, ix[made]] >= 20 or not all(i in VBUY or i in ix and QTY[q, ix[i]] >= 20 for i, _ in use):
                continue
            cost, pay = [sum(unit(x, i) * c for i, c in use) / get for x in (q, t)]
            price = np.nanmin([P[q, ix[made]], TARGET[q, ix[made]]])
            if np.isfinite(cost + pay) and pay <= cost * 1.15 and price * CUT > V[ix[made]]:
                add("craft", ix[made], cost, max(cost, pay), price, .2)
    return sorted(out, key=lambda o: -o[0])


def play_on(r, h0):
    cash, held, done = START, [], []
    for h in range(h0, h0 + 24 * DAYS_ON + 1):
        if CLOCK[h] not in r.visits:
            continue
        t = at[h] if at[h] >= 0 else at[h - 1]
        if t < 1:
            continue
        for g in held:  # what sold since the last visit
            for x in range(g["seen"] + 1, min(h, g["till"]) + 1):
                if LOW[x, g["j"]] >= g["price"] and g["up"] > 0:
                    k = min(g["up"], TAKE * SALES[x, g["j"]])
                    g["up"] -= k
                    g["n"] -= k
                    cash += k * (g["price"] * CUT + g["dep"])
                    g["got"] += k * g["price"] * CUT
            g["seen"] = h
            if h >= g["till"]:
                g["got"] -= g["up"] * g["dep"]  # the deposit on what didn't sell
                g["up"] = 0
        keep = []
        for g in held:
            j, going = g["j"], MIN[t, g["j"]] if MIN[t, g["j"]] > 0 else .85 * g["cost"]
            if g["n"] < 1e-6:
                done.append(g["got"] > g["paid"])
            elif h < g["till"]:
                keep.append(g)
            elif h - g["since"] >= 24 * r.days or not TARGET[t, j] > 0 or V[j] >= CUT * TARGET[t, j]:
                fetch = g["n"] * max(V[j], going * CUT * .97)
                cash += fetch
                done.append(g["got"] + fetch > g["paid"])
            else:  # list it again, at the day's selling price
                g["price"] = np.nanmin([P[t, j], TARGET[t, j]]) if g["kind"] == "craft" else max(TARGET[t, j] * g["times"], going)
                g["dep"] = V[j] * RATE[r.long]
                g["up"] = min(g["n"], cash / g["dep"]) if g["dep"] else g["n"]
                cash -= g["up"] * g["dep"]
                g["till"] = h + r.long
                keep.append(g)
        held = keep
        worth = cash + sum(g["n"] * max(V[g["j"]], (MIN[t, g["j"]] if MIN[t, g["j"]] > 0 else g["cost"]) * CUT * .97) + g["up"] * g["dep"] / 2 for g in held)
        if h < h0 + 24 * (DAYS_ON - 1) and at[h - 1] >= 0 and np.isfinite(TARGET[t]).any():
            seen = {g["j"] for g in held}
            for _, j, n, cost, price, kind in offers(r, at[h - 1], t, worth):
                dep = V[j] * RATE[r.long]
                n = min(n, int(cash / (cost + dep)))
                if j in seen or n * cost < 100:
                    continue
                seen.add(j)
                cash -= n * (cost + dep)
                for times, part in ((1, 1 - r.high), (1.5, r.high)) if kind != "craft" else ((1, 1),):
                    if part:
                        held.append(dict(j=j, n=n * part, up=n * part, cost=cost, paid=n * part * cost, price=price * times, times=times, dep=dep, kind=kind, since=h, till=h + r.long, seen=h, got=0.))
    return worth, np.mean(done) if done else np.nan


if __name__ == "__main__":
    if len(sys.argv) > 1:
        TAKE = float(sys.argv[1])  # a harder market: python3 tools/backtest/purse.py 0.2
    print(span())
    starts = [hour[t] for t in range(nT) if HR[t] == 22 and np.isfinite(TARGET[t]).sum() > 50 and hour[t] + 24 * DAYS_ON < H]
    base = np.array([play_on(Rules(), h) for h in starts])
    print("%d starts. The page's rules: 5g becomes %s in a fortnight (the middle one; the worst %s), and %.0f%% of trades made money" % (
        len(starts), money(np.median(base[:, 0])), money(base[:, 0].min()), 100 * np.nanmean(base[:, 1])))
    for name, r in (("half the gold in each trade", Rules(parts=2)), ("a quarter in each", Rules(parts=4)), ("an eighth in each", Rules(parts=8)), ("a fourteenth in each", Rules(parts=14)),
                    ("8-hour auctions", Rules(long=8)), ("2-hour auctions", Rules(long=2)), ("sold off after two days", Rules(days=2)), ("sold off after five days", Rules(days=5)),
                    ("half as many listed at once", Rules(lot={k: v / 2 for k, v in LOT.items()})), ("up to half a day's sales listed", Rules(lot=dict.fromkeys(LOT, .5))), ("trades with a bigger deposit too", Rules(deposit=False)),
                    ("ranked by the profit alone", Rules(minus=0)),
                    ("one in five at half as much again", Rules(high=.2)), ("buy low, sell high alone", Rules(kinds=("flip",))), ("crafts and vendor goods alone", Rules(kinds=("craft", "shop"))),
                    ("one visit, at 10pm", Rules(visits=(22,))), ("one visit, at 6am", Rules(visits=(6,))),
                    ("the page before 2 Jan: half the gold in each, half a day's sales, two days", Rules(parts=2, lot=dict.fromkeys(LOT, .5), days=2, deposit=False, minus=0))):
        x = np.array([play_on(r, h) for h in starts])
        print("  %-68s middle %-11s worst %-11s does better from %2d of %d starts; %.0f%% made money" % (
            name, money(np.median(x[:, 0])), money(x[:, 0].min()), (x[:, 0] > base[:, 0]).sum(), len(starts), 100 * np.nanmean(x[:, 1])), flush=True)
