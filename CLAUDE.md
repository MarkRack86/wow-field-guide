# Working on the WoW Forever Field Guide

- This repo is the master copy of the app, its data and its settings. GitHub Pages serves it at https://markrack86.github.io/wow-field-guide/, the copy Mark uses, mostly on his phone. The old Claude artifact (slug 69624e23-a1ad-49b9-8860-2ba9743e5b49) isn't used any more: don't publish to it or read from it.
- To change the app: pull main, edit here, test, commit and push straight to main (the owner approved direct pushes; no pull requests). GitHub Pages serves it from main.
- The repo is public. The Blizzard keys must never appear in it, in commit messages, or in `data/status.json`. They live only in the repo's Actions secrets (`BNET_ID`, `BNET_SECRET`).
- `data/` is written by the GitHub Actions refresh (`tools/ci_refresh.py`), apart from `updates.json` and `market-notes.json`, which Claude's morning check writes. Don't hand-edit the rest except to fix a mistake.
- Test before pushing: serve the folder (`python3 -m http.server`) and load it in headless Chrome, as Brakka and as Dexxis, at 320, 390 and 1100 pixels wide: the three main tabs (Build: both specs, the gear levels, ticking a class quest; Herbs & potions: the look-up, opening a recipe; Trader: change the money, add an item to the chart), then every page under More, the search, and the character switch. Open every section too. No page errors, and nothing wider than the screen.
- The refresh reads at five to every hour, day and night (Mark's call: the repo is public, so Actions minutes cost nothing). One run (`tools/ci_refresh.py --hourly`) reads hourly for about five hours, then its last step starts the next run with `gh workflow run refresh.yml -f chain=true`, which skips its first read if prices are under 40 minutes old. GitHub's own schedule (every 3 hours) only restarts the chain if it stops; while a run is going it waits in the queue and is replaced. Every run checks out the newest `main` (`ref: main`): a run that had waited in the queue used to start from its old commit, and then couldn't push any of its reads. Each read also works out sell speed from the previous read's listings (kept in the run, and in the Actions cache between runs).
- A running refresh keeps the code it started with until it hands over (up to about five hours). After a push that changes `refresh.py`, `tools/ci_refresh.py` or the workflow, a run waits in the queue; to apply the change at once, cancel the running "Refresh prices and character" run, and the queued one starts and reads straight away.
- The Claude scheduled task "WoW Forever sync" runs at 04:52 and 19:52 UK: it checks the hourly reads arrived, nudges the refresh (pushes the time to `config/refresh-request`) if the newest read is over 90 minutes old, and in the morning does the hotfix check (`data/updates.json`) and the "Why" notes (`data/market-notes.json`).

## What's in the app (slimmed down on 23 Dec 2026)

Mark asked for three things front and centre, then agreed to prune the rest. The tab bar has four tabs: Build (`#build`), Herbs & potions (`#stock`, called Cloth & dust for Dexxis), Trader (`#trade`) and More (`#more`). More leads to Talents, Skill-up, Herb zones (Brakka only), World, Legacy and Updates; their tab buttons are in the tab list, hidden, with the class `tab-sub`, and `selectTab` lights More and shows the "‹ More" line (`#crumb`) for them. After four hours away the page opens on Build.

- Dropped, with Mark's agreement: the Today, Gold, Class guide, Consumables, Camp, Blueprints and Map pages, the other seven classes, the class and faction pickers, professions neither character has, the Sources list, the watchlist and alerts, the settings copied from the old Claude artifact, and the single-file offline copy. What was worth keeping moved: class quests, potions and food, and "since your last visit" to Build; the glance, the look-up and the recipe sums to Herbs & potions; the price chart, big moves and how the Auction House works to Trader. **The last version with the old pages is commit `a6ac3a4`**, if he wants one back. Old links (`#gold`, `#today`...) go to the tab that took the content over (`ALIAS` in `index.html`).
- `index.html` has the page, the talent calculator (data in `tc-data`: Shaman and Warlock only), zones, dungeons, timers, search and Updates. `market.js` loads `data/latest.json`, holds the item, recipe, route and herb tables, draws the price chart, Skill-up and Herb zones, and shares its sums as `window.WOWF_M`. `build.js` draws Build. `trade.js` draws Herbs & potions and Trader. `legacy.js` draws Legacy. They redraw on `wowf:prices` (after a data load, or a change of skill) and `wowf:char-changed` (a change of level).
- The page takes class and faction from the character; only the level can be changed, under the title. It fetches its data again when it comes back into view, if its copy is over ten minutes old.
- What Mark sets stays in his browser: quest ticks (`wowf-cqdone`), Legacy loadouts (`wowf-legacy`), the money to trade with (`wowf-gold`), the chart (`wowf-mkchart`), his own talent builds (`wowf-tc`).

## Tables to keep up

- **An item to track:** add its id to `ITEMS` in `refresh.py`, and its name and vendor price to `NAMES` and `SELL` in `market.js`. The **Look up game data** workflow (`items` input) prints both from Blizzard. When more than 25 items appear on the same day, the page treats them as a batch and doesn't call them new to the Auction House.
- **A recipe:** `RX` in `market.js` (or `RCP` for one only the skill-up routes use, `MADE` for anything else worth making). Each recipe is in one place only. When a hotfix changes one, correct it there; the workflow's `profs` input prints the current amounts. On 23 Dec every name and vendor price was checked against Blizzard's data.
- **Class quests:** `CQ` in `build.js`, Horde side. Quests in Blizzard's log tick themselves when the title has the quest's name in “quotes”. Renaming a title loses its tick.
- **Gear, potions and food:** `gear-data.js` is made by `tools/build_gear.py` (its docstring says how); don't edit it by hand. It holds every item among the best for its slot at some level with where a Horde character gets it, `kit` (elixirs, scrolls, flasks, oils, potions and cookable food), and the stat weights from `tools/weights.py`. It also writes `tools/gear_items.json`, the item ids the refresh reads prices for. The page scores items itself, for the level shown.
- `data/range/<day>.json` has each item's lowest and highest cheapest-listing price that UTC day (14 days kept), `data/book/now.json` what the cheapest 100 and 500 cost each, and `data/gear/now.json` today's price of wearable items. `tools/build_latest.py` turns the ranges into `range/recent`.

## How the builds were worked out

Mark asked for the builds to be worked out from Blizzard's numbers, not copied from guides. On 23 Dec 2026 they were tested in WoWSims Forever (https://github.com/wowsims/forever, MIT; the Build tab links to it), whose spells and items are read from Blizzard's game files, scaled down to each level. `tools/sim/README.md` has the method and the scripts.

- Enhancement: Mental Quickness and Maelstrom Weapon before the rest of Flurry; Call of Flame over Elemental Devastation at the end. Windfury Totem adds about 10% from 32, Searing Totem 4%. Intellect is worth as much as Strength from 35.
- Affliction: Suppression right after Improved Corruption. The wand is the filler until Wrack at 40, and is the most important item.
- Demonology (Dexxis's second spec): Imp out, Searing Pain and Demonic Brand, Succubus sacrificed from 40. 15 to 35% ahead of Affliction from 35 to 60 when someone else tanks.
- Restoration: from the spell numbers (the simulator has no healing). Healing Way first, as soon as its row opens.
- Rating to 1%, at every level: 14 for crit, 10 for hit and haste (Blizzard's own table).
- Potions and food: for each stat only the strongest elixir or scroll counts, and only one elixir's 2% crit; a flask, food, an oil and totems add to them (the simulator's ruling R-0054). An alchemist's own elixirs and flasks are a quarter stronger and last twice as long (Mixology). Enhancement gets no oils or stones, because they'd replace the weapon imbue. The page picks the best first, then what adds most to it, and of two nearly equal ones the cheaper to keep up (`kitFor` in `build.js`).
- Two traps in the item data: a use can have limited charges (the Manual Crowd Pummeler's haste works three times, so it counts at its stats alone), and a few world drops are credited to one ordinary creature (`ANYONE` in `tools/build_gear.py`).
- When a hotfix changes a Shaman or Warlock spell, talent or demon, the morning check adds a line to that day's entry in `data/updates.json`: "Shaman: the Build tab was worked out before this change, so its numbers may be a little off." Test the builds again when Mark next asks for work on the app, then remove the line.

## The Trader's rules

They come from a back-test on this repo's hourly prices, 12 Nov to 23 Dec 2026 (`tools/backtest/`).

- Sell at the target: the 10th percentile of the last seven full days' highs of the cheapest listing. Buy when that, less the 5% cut, is 15% or more over the cost, with 100 sold a day, 20 listed, 50c or more, and no vendor selling it cheaper. 81% of 3,681 such trades made money; the last two weeks were weaker (73%), so `odds()` is marked down by 6 points.
- Crafts count what they make at the lower of today's price and the target (`safeNet` in `market.js`), everywhere on the page: ranking by the price of the moment picked spikes.
- No trade takes more than half the money entered, or more than half a day's sales.

## Characters: Brakka and his alts

- `config/char.json` lists the main character (`name`, `surname`) and `alts`, each with `name`, `surname`, and `cls` and `profs` for the page to use until Blizzard has synced it. Blizzard's API lists a character only from level 10, after a logout. `tools/game_data.py` (the **Look up game data** workflow, `chars` input) prints a character's public summary to test a name.
- `refresh.py` syncs each alt to `out/alts/<slug>.json` (slug: the first name in lower case); `tools/ci_refresh.py` files it in `data/char/<slug>.json` and adds `alts` to `data/status.json`; `tools/build_latest.py` adds `char/<slug>` and `char/roster` to `data/latest.json`. A character's `gear` is `{slot: [[item id, name, {stat: value}], ...]}`, scored by `build.js`.
- `index.html` keeps the choice in `wowf-who` and reloads on a switch. Browser keys that belong to one character get `@<slug>` for an alt (the `PER` list in `index.html`; `window.WOWF_KEY` in `market.js`). Brakka's keys are unchanged.
- An alt Blizzard hasn't found is a stub: class and professions from the roster, level and skills from the boxes under the title (`wowf-skills`).
- Herbs & potions follows the character's professions: recipes in `RX` cover Alchemy, First Aid, Tailoring and Enchanting. Own materials (`myMats()` in `market.js`) are herbs for a herbalist, cloth by level for a tailor, and disenchanting results by level for an enchanter.
- A character of another class gets a note on Build and Talents saying what's missing. To add a class: its trees and plan in `tc-data` (commit `a6ac3a4` has all nine), its specs in `SPECS`, `SOON`, `HANDY` and `CQ` in `build.js`, and its weights and gear pool in `tools/`.

## The Updates tab: `data/updates.json`

Claude's daily hotfix check edits only this file and `data/market-notes.json` (below), never `index.html`. The page escapes everything, so write plain text only.

- `checked`: when the check last ran, in UTC, like `2026-11-10T05:37:00Z`. The page shows it in UK time under the title, on the Updates page and in the footer.
- `entries`: newest first, with future events (like raids opening) at the bottom. Each entry has:
  - `date`: `YYYY-MM-DD`, or `null` when there's no exact date
  - `label`: the date as shown, like `Tue 10 Nov`
  - `chips`: tags such as `["Hotfixes"]`
  - `state`: `"new"` for entries added by today's check, `"due"` for something expected today, otherwise `""`
  - `title`
  - `blocks`: a list of `{"heading": "...", "items": ["..."]}` (heading optional), `{"heading": "By class", "byClass": [["Shaman", "..."]]}` or `{"note": "..."}`

The page shows the newest ten entries, plus anything due or still to come, and the first five lines of each list; the rest wait behind a button. So put the lines that matter most first.

Each run:
- Add new entries at the top with state `"new"`.
- Clear `"new"` and `"due"` from older entries, along with any "Expected" or "Due today" chip.
- If an announced fix has shipped, say so in the new entry and delete the old announcement.
- Update `checked`, even when nothing is new.
- Write plain British English in short sentences. Start a class-specific bullet with the class name, like "Shaman: ...": the page moves your class's lines to the top and highlights them.
- Run `python3 tools/check_updates.py` before committing.
- Then do the "Why" notes, below.

## The "Why" notes: `data/market-notes.json`

The Trader says why a price moved sharply (on each trade, in "Big moves, and why" and under the price chart). The page works out what the listings show by itself: new to the Auction House, far more or fewer listed than usual, few listed, or most of them at one price. This file adds the causes the data can't show. Plain text only: the page escapes it, and the repo is public.

- `checked`: when the notes were last checked, in UTC, like `2026-11-13T05:37:00Z`.
- `notes`: newest first. Each has `ids` (item ids, as in market.js's `NAMES`), `date` (`YYYY-MM-DD`, when written), `text` (one to three short sentences), and may have `source` (a short name, like "Blizzard") with `url` (https). The page shows an item's newest note from the last 30 days, with the source and date.

Each morning run, after the Updates check:
- Run `python3 tools/market_moves.py`. It lists the big moves, the under-priced listings and Brakka's herbs and potions selling high, with listed counts and whether a note covers each item.
- For the biggest moves with no note (about the top ten, and every under-priced listing), look for a clear cause in Blizzard's hotfix notes and the news: a drop rate, vendor, recipe or quest change, a new use, an event. Add a note only when a source supports it. Write "No hotfix has changed it" only after checking Blizzard's latest hotfix list. Don't guess about buyouts or individual sellers; the page already reports the listed counts.
- Replace a note when its cause changes, and delete notes older than 30 days.
- Update `checked` even when nothing is new, and run `python3 tools/check_notes.py` before committing.
