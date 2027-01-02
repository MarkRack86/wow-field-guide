# How the Trader's rules were tested

The scripts replay every hourly price and sell-speed sample this repo has ever saved. On 2 Jan 2027 that was 1,169 reads of 904 items, from
11 Nov 2026. They read git history, so they need all of it (`git fetch --unshallow`), and numpy. None of them changes anything.

| Script | What it tests, and what it's for on the page |
|---|---|
| `history.py` | The prices as tables, with the page's own sums (price, a day's sales, selling price, usual price). The others import it |
| `listing.py` | One trade at a time: how many to list (`SIZES`), how long (`LENS` and the words beside it), how often each kind made money (`WON`) and how much of its promise it kept (`KEEP`), your own goods, spikes, herbs from the weekend, overnight trades, and whether a big listing moves the price |
| `fit.py` | The formulas for the share that sells within 2, 8, 24 and 72 hours (`SOLD`), and for how often buying low to sell high made money (`made()`) |
| `week.py` | The week in prices (`WEEK`) |
| `purse.py` | 5g played for a fortnight from each of 29 starting dates, under the page's rules and with each one changed in turn: money in each trade, auction length, ranking, one in five at a higher price |

How a trade is replayed: it's picked on one read, at about 6am or 10pm, and bought at the next read's price. It's listed at the page's
selling price. In each hour when the cheapest listing was at that price or over, 45% of what sold that hour counts as ours. What an
auction doesn't sell loses its deposit. After three days the rest goes at the going price, or to a vendor.

What to keep in mind:

- There are only seven weeks of prices, from a young market, and nobody else was after the same trades. Believe which rule did better, not
  how much it made. `python3 tools/backtest/purse.py 0.2` plays a harder market, where 20% of what sells is ours: the same rules come out
  ahead.
- Starting dates a day apart share most of their days, so 23 of 29 is weaker evidence than it sounds.
- How fast things sell is worked out from what vanished between two reads (`pair` in `refresh.py`), leaving out auctions that look
  cancelled or expired. It's an estimate.

The scripts before these (`bt2.py` to `bt9.py`, last seen in commit `07fdd601`) left out the deposits lost and how many could have sold,
which made buying low to sell high look better than it was.
