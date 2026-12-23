# How the Trader's rules were tested

`extract.py` reads every hourly price from this repo's git history (927 reads of 843 items, 12 Nov to 23 Dec 2026). The others test
rules on it: buy at the first read, sell within 24 or 48 hours at the target price if the cheapest listing gets there, or at the last
price seen if not, and pay the 5% cut. One trade per item per day at most.

- `bt6.py`: the main rule and its settings. `bt9.py`: how it did by size of gain, amount listed and distance from the usual price, which
  is where the odds in `trade.js` come from.
- `bt8.py`: crafts and essence conversions.

They are working scripts, with their paths written in. Run them again after a month or two and update `odds()` and `reach()` in `trade.js`.
