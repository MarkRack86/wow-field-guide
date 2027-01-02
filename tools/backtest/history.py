"""Every hourly price and sell-speed sample this repo has ever saved, as tables the other scripts here test rules on.

It reads them from git history (data/hourly keeps only two days), so it needs the whole history: git fetch --unshallow.
Rows are reads (T, oldest first), columns are items (ids). Prices are in copper. Nothing here writes to the repo.
"""
import datetime as dt
import json
import os
import re
import subprocess
import warnings
from zoneinfo import ZoneInfo

import numpy as np

warnings.filterwarnings("ignore")
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
UK = ZoneInfo("Europe/London")


def git(*args):
    return subprocess.run(["git", "-C", ROOT] + list(args), capture_output=True, text=True, check=True).stdout


def saved(folder):
    """The last version ever committed of each file in a folder, deleted ones too: {path: contents}."""
    last, commit = {}, None
    for line in git("log", "--reverse", "--diff-filter=AM", "--name-only", "--format=@%H", "--", folder).splitlines():
        if line.startswith("@"):
            commit = line[1:]
        elif line.strip():
            last[line.strip()] = commit
    p = subprocess.Popen(["git", "-C", ROOT, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    out = {}
    for path in sorted(last):
        p.stdin.write((last[path] + ":" + path + "\n").encode())
        p.stdin.flush()
        head = p.stdout.readline().split()
        if len(head) == 3:
            out[path] = json.loads(p.stdout.read(int(head[2])))
            p.stdout.read(1)
    p.stdin.close()
    return out


def seconds(text):
    return dt.datetime.fromisoformat(text.replace("Z", "+00:00")).timestamp()


def table(name):
    """One of market.js's tables (NAMES, SELL, VBUY, RX)."""
    js = open(os.path.join(ROOT, "market.js"), encoding="utf-8").read()
    return json.loads(re.search(r"\n  var " + name + r" = (\{.*\});\n", js).group(1))


NAMES = {int(k): v for k, v in table("NAMES").items()}
SELL = {int(k): v for k, v in table("SELL").items()}
VBUY = {int(k): v for k, v in table("VBUY").items()}
RX = table("RX")

_reads = sorted(saved("data/hourly").values(), key=lambda d: d.get("snap") or d["at"])
T = np.array([seconds(d.get("snap") or d["at"]) for d in _reads])
ids = sorted({int(i) for d in _reads for i in d["m"]})
ix = {i: k for k, i in enumerate(ids)}
nT, nI = len(T), len(ids)
_a = np.full((nT, nI, 5), np.nan)
for _k, _d in enumerate(_reads):
    for _i, _v in _d["m"].items():
        _a[_k, ix[int(_i)], :] = [np.nan if z is None else z for z in (_v + [None] * 5)[:5]]
# the cheapest listing, the middle one, how many are listed, what the cheapest 20 cost each, how many are at the cheapest price
MIN, MED, QTY, P20, NMIN = [_a[:, :, k] for k in range(5)]
P = np.where(np.isfinite(P20) & ~(P20 > MED * 3), P20, np.where(np.isfinite(MIN), MIN, MED))  # the page's price
V = np.array([SELL.get(i, 0) for i in ids], float)  # what a vendor pays
VB = np.array([VBUY.get(i, np.inf) for i in ids])  # what a vendor charges
uk = [dt.datetime.fromtimestamp(t, UK) for t in T]
HR, WD = np.array([d.hour for d in uk]), np.array([d.weekday() for d in uk])
day = (T // 86400).astype(int)
days = np.unique(day)

# units sold in the hour up to each read, and a day's sales from the last 24 reads
SOLD = np.full((nT, nI), np.nan)
_speed = {round(seconds(d["at"])): d for d in saved("data/speed").values()}
for _t in range(nT):
    _d = _speed.get(round(T[_t]))
    if _d:
        SOLD[_t] = 0
        for _i, _u in _d["u"].items():
            if int(_i) in ix:
                SOLD[_t, ix[int(_i)]] = _u * 60 / _d["w"]
DAY = np.full((nT, nI), np.nan)
for _t in range(nT):
    _x = SOLD[max(0, _t - 23):_t + 1]
    _m = np.nanmean(_x, 0) * 24
    _m[np.isfinite(_x).sum(0) < 4] = np.nan
    DAY[_t] = _m

# the page's selling price (the 10th percentile of the last seven full days' highs of the cheapest listing), and its usual
# price (the middle of the last seven days' last reads)
_n = np.array([(day == d).sum() for d in days])
_hi = np.array([np.nanmax(MIN[day == d], 0) for d in days])
_end = np.array([P[np.where(day == d)[0][-1]] for d in days])
TARGET, USUAL = np.full((nT, nI), np.nan), np.full((nT, nI), np.nan)
for _d in days:
    _k = np.where((days < _d) & (_n >= 12))[0][-7:]
    if len(_k) >= 5:
        _s = np.nanquantile(_hi[_k], .1, 0)
        _s[np.isfinite(_hi[_k]).sum(0) < 5] = np.nan
        TARGET[day == _d] = _s
    if len(_k) >= 3:
        USUAL[day == _d] = np.nanmedian(_end[_k], 0)

# the same by the hour, so that a wait can be counted in hours: at[h] is the read for hour h, or -1
hour = np.round((T - T[0]) / 3600).astype(int)
H = hour[-1] + 1
at = np.full(H + 200, -1)
at[hour] = np.arange(nT)
LOW, SALES = np.full((H + 200, nI), np.nan), np.zeros((H + 200, nI))  # the cheapest listing and the units sold, each hour
LOW[hour], SALES[hour] = MIN, np.nan_to_num(SOLD)
for _h in range(1, H):
    if at[_h] < 0:
        LOW[_h] = LOW[_h - 1]  # a missed read: the price stands, and nothing counts as sold
CLOCK = np.array([dt.datetime.fromtimestamp(T[0] + h * 3600, UK).hour for h in range(H + 200)])


def money(c):
    c, sign = abs(int(round(c))), "-" if c < 0 else ""
    parts = [(c // 10000, "g"), (c // 100 % 100, "s"), (c % 100, "c")]
    return sign + (" ".join("%d%s" % p for p in parts if p[0]) or "0c")


def span():
    return "%d reads of %d items, %s to %s" % (nT, nI, uk[0].strftime("%d %b"), uk[-1].strftime("%d %b %Y"))


if __name__ == "__main__":
    print(span())
