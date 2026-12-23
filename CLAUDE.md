# Working on the WoW Forever Field Guide

- This repo is the master copy of the app, its data and its settings. GitHub Pages serves it at https://markrack86.github.io/wow-field-guide/, the copy Mark uses. The Claude artifact (https://claude.ai/artifact/E1mdPnaspxNLvMJSv5sWrk, slug 69624e23-a1ad-49b9-8860-2ba9743e5b49) is no longer updated (Mark's call, 12 Nov 2026): don't publish to it. Its database is still read for settings.
- To change the app: pull main, edit here, test, commit and push straight to main (the owner approved direct pushes; no pull requests). GitHub Pages serves it from main.
- The repo is public. The Blizzard keys must never appear in it, in commit messages, or in `data/status.json`. They live only in the repo's Actions secrets (`BNET_ID`, `BNET_SECRET`).
- `data/` is written by the GitHub Actions refresh (`tools/ci_refresh.py`). Don't hand-edit it except to fix a mistake. `config/` holds settings that Claude's sync copies from the artifact's database.
- Test before pushing: serve the folder (`python3 -m http.server`) and load it in headless Chrome, as Brakka and as Dexxis, at 390 and 1100 pixels wide. Check the three main tabs first (Build: both specs, the gear levels, "Do this next"; Herbs & potions; Trader: change the money), then More and every page on it, the search, and the character switch. No page errors, and nothing wider than the screen.
- Status, 14 Nov 2026: the refresh reads at five to every hour, day and night (Mark's call: the repo is public, so Actions minutes cost nothing). One run (`tools/ci_refresh.py --hourly`) reads hourly for about five hours, then its last step starts the next run with `gh workflow run refresh.yml -f chain=true`, which skips its first read if prices are under 40 minutes old. GitHub's own schedule (every 3 hours) only restarts the chain if it stops; while a run is going it waits in the queue and is replaced. Since 21 Dec every run checks out the newest `main` (`ref: main`): a run that had waited in the queue used to start from its old commit, and then couldn't push any of its reads. Each read also works out sell speed from the previous read's listings (kept in the run, and in the Actions cache between runs). Phone alerts were dropped on 14 Nov (Mark's call), and so was the Gold tab's watchlist: the page no longer reads `config/watch.json` (`refresh.py` still takes it, for an alert count nothing shows). The Claude scheduled task "WoW Forever sync" runs at 04:52 and 19:52 UK: it copies newer settings from the artifact's database into config/, checks the hourly reads arrived, nudges the refresh (pushes the time to config/refresh-request) if the newest read is over 90 minutes old, and does the morning hotfix check in data/updates.json. Publishing to the Claude artifact stopped on 12 Nov.
- A running refresh keeps the code it started with until it hands over (up to about five hours). After a push that changes `refresh.py`, `tools/ci_refresh.py` or the workflow, a run waits in the queue; to apply the change at once, cancel the running "Refresh prices and character" run, and the queued one starts and reads straight away.

## The main tabs (since 23 Dec 2026)

Mark asked for three things front and centre: the best build, the best use of herbs and potions, and a trading assistant. Everything else moved under **More**; nothing was deleted, and he decides what to prune.

- The tab bar has four tabs: Build (`#build`), Herbs & potions (`#stock`, called Cloth & dust for Dexxis), Trader (`#trade`) and More (`#more`). The other pages keep their panels and tokens. Their tab buttons are still in the tab list, hidden, with the class `tab-sub`; `selectTab` lights More and shows the "‹ More" line (`#crumb`) for them. The old Build tab is now the Class guide (`#class`), with its panel still `#panel-build`. After four hours away the page opens on Build.
- `build.js` draws Build: the two specs per class in `SPECS` (reasons, rotation steps with the levels they apply to, tips, what was tested). Talent orders are `lv` and `hv` in `index.html`'s `tc-data`, shared with the Talents page. A class without specs gets a pointer to the Class guide.
- `gear-data.js` is made by `tools/build_gear.py` (its docstring says how); don't edit it by hand. It holds every item that is among the best for its slot at some level, where a Horde character gets it, and the stat weights. The page scores items itself, for the level shown.
- `trade.js` draws Herbs & potions and Trader from what `market.js` shares as `window.WOWF_M`.
- `refresh.py` holds the stat weights (`WEIGHTS`, by spec and level) and reads its list of wearable items from `tools/gear_items.json`. Rating to 1%, at every level: 14 for crit, 10 for hit and haste (Blizzard's own table).
- New data: `data/range/<day>.json` (each item's lowest and highest cheapest-listing price that UTC day, 14 days kept), `data/book/now.json` (what the cheapest 100 and 500 cost each) and `data/gear/now.json` (today's price of wearable items). `build_latest.py` turns the ranges into `range/recent`.
- The page fetches its data again when it comes back into view, if its copy is over ten minutes old.

## How the builds were worked out

Mark asked for the builds to be worked out from Blizzard's numbers, not copied from guides. On 23 Dec 2026 they were tested in WoWSims Forever (https://github.com/wowsims/forever, MIT; the Build tab links to it), whose spells and items are read from Blizzard's game files, scaled down to each level. `tools/sim/README.md` has the method and the scripts.

- Enhancement: Mental Quickness and Maelstrom Weapon before the rest of Flurry; Call of Flame over Elemental Devastation at the end. Windfury Totem adds about 10% from 32, Searing Totem 4%. Intellect is worth as much as Strength from 35.
- Affliction: Suppression right after Improved Corruption. The wand is the filler until Wrack at 40, and is the most important item.
- Demonology (Dexxis's second spec): Imp out, Searing Pain and Demonic Brand, Succubus sacrificed from 40. 15 to 35% ahead of Affliction from 35 to 60 when someone else tanks.
- Restoration: from the spell numbers (the simulator has no healing). Healing Way first, as soon as its row opens.
- The Talents page's trees and numbers were brought up to date for all nine classes from the same data (`tools/sim/tipcmp.py` compares them). Only the Shaman and Warlock plans were tested again; the page says the others are from launch week.
- When a hotfix changes a Shaman or Warlock spell, talent or demon, the morning check adds a line to that day's entry in `data/updates.json`: "Shaman: the Build tab was worked out before this change, so its numbers may be a little off." Test the builds again when Mark next asks for work on the app, then remove the line.

## The Trader's rules

They come from a back-test on this repo's hourly prices, 12 Nov to 23 Dec 2026 (`tools/backtest/`).

- Sell at the target: the 10th percentile of the last seven full days' highs of the cheapest listing. Buy when that, less the 5% cut, is 15% or more over the cost, with 100 sold a day, 20 listed, 50c or more, and no vendor selling it cheaper. 81% of 3,681 such trades made money; the last two weeks were weaker (73%), so `odds()` is marked down by 6 points.
- Crafts count what they make at the lower of today's price and the target (`safeNet` in `market.js`), everywhere on the page: ranking by the price of the moment picked spikes.
- No trade takes more than half the money entered, or more than half a day's sales.

## Characters: Brakka and his alts (added 12 Dec 2026)

- `config/char.json` lists the main character (`name`, `surname`) and `alts`, each with `name`, `surname`, and `cls` and `profs` for the page to use until Blizzard has synced it. Dexxis Zultano is a Warlock with Tailoring and Enchanting (the surname is from Mark's character screen, 13 Dec; Zoltano was a guess). Blizzard's API lists a character only from level 10, after a logout: on 13 Dec Dexxis was level 9, so the API answered 404 and the page used the stub. `tools/game_data.py` (the **Look up game data** workflow, `chars` input) prints a character's public summary to test a name.
- `refresh.py` syncs each alt to `out/alts/<slug>.json` (slug: the first name in lower case), with the gear check scored for the alt's class; `tools/ci_refresh.py` files it in `data/char/<slug>.json` and adds `alts` to `data/status.json`; `tools/build_latest.py` adds `char/<slug>` and `char/roster` to `data/latest.json`. The page falls back to `config/char.json` for the roster until the refresh has added it.
- In the page, `index.html` keeps the choice in `wowf-who` and reloads on a switch. Browser keys that belong to one character get `@<slug>` for an alt (the `PER` list in `index.html`; `window.WOWF_KEY` in `market.js`). Brakka's keys are unchanged. The repo's `config/gear.json` and `config/quests.json` are Brakka's; an alt keeps its own in the browser.
- An alt Blizzard hasn't found is a stub: class and professions from the roster, level and skills from the masthead (`wowf-skills`).
- The Gold tab follows the character's professions: recipes in `RX` cover Alchemy, First Aid, Tailoring and Enchanting (the last two built on 12 Dec from Blizzard's recipe data, AllTheThings' Forever sources via Forever Tradeskilling, Questie's NPC names and CraftETA's Merchant's Favor list; Enchanting's bind-on-pickup staves, orbs and wands are left out because they can't be sold). Own materials (`myMats()` in `market.js`) are herbs for a herbalist, cloth by level for a tailor, and disenchanting results by level for an enchanter. The Herb zones tab is removed for a character without Herbalism. The Consumables tab has a caster kit for Warlocks (`KIT_CASTER` in `plans.js`).
- Recipe amounts are in three tables in `market.js`: `RX` (What to craft), `CR` (by the item made) and `RCP` (the skill-up routes). On 21 Dec the 26 Alchemy recipes that Blizzard's 11 Dec hotfixes changed were corrected in all three (and Thorium Greatmace in `RCP`), and every recipe in them then matched Blizzard's data. When a hotfix changes a recipe, update all three; the **Look up game data** workflow (`profs` input) prints the current amounts.

## The extra tabs: `plans.js` (added 15 Nov 2026)

Consumables, Camp, Blueprints and Legacy are first versions built from Mark's list of ideas. Map (15 Nov, replacing a Bags tab Mark dropped) is a link card that opens Wowhead's Forever world map in a new tab, with flight paths, boats, zeppelins, dungeons and raids switched on. Wowhead blocks its pages in frames on other sites (Mark saw a grey box on 15 Nov), so don't try an iframe again. `market.js` shares its prices, recipes and character with them as `window.WOWF_M` and fires `wowf:prices` after each price render; `tools/build_offline.py` inlines `plans.js` too.

- Their facts are tables at the top of each section of `plans.js` (`KIT`, `FOOD`, `CAMP`, `SEEDS`, `LEG`, `PRESET`, `SCARCE`), each with a Sources line shown on its tab. Values marked Classic come from Classic data for recipes Forever kept; check a tooltip before relying on them.
- Not published yet, so the tabs say so or ask: herbs per Greenhouse pick and Greenhouses per craft, what Unusual and Scarce seeds grow, each food's stat, the levels for Lesser Frenzy Potion and Elixir of Strength, Legacy tier point requirements, and the Legacy respec price (10 gold in one beta, rising per reset in another). Update the tables when guides confirm them.
- What Mark enters stays in his browser (`wowf-kit-target`, `wowf-camp`, `wowf-bp-have`, `wowf-legacy`); Blizzard's data has no blueprints, so that tab can't fill itself.

## The Updates tab: `data/updates.json`

Claude's daily hotfix check edits only this file and `data/market-notes.json` (below), never `index.html`. The page escapes everything, so write plain text only.

- `checked`: when the check last ran, in UTC, like `2026-11-10T05:37:00Z`. The page shows it in UK time on the Updates tab, in the masthead and in the footer.
- `entries`: newest first, with future events (like raids opening) at the bottom. Each entry has:
  - `date`: `YYYY-MM-DD`, or `null` when there's no exact date
  - `label`: the date as shown, like `Tue 10 Nov`
  - `chips`: tags such as `["Hotfixes"]`
  - `state`: `"new"` for entries added by today's check, `"due"` for something expected today, otherwise `""`
  - `title`
  - `blocks`: a list of `{"heading": "...", "items": ["..."]}` (heading optional), `{"heading": "By class", "byClass": [["Shaman", "..."]]}` or `{"note": "..."}`
- `sources`: the footer's "Updates and timers" links, newest first, as `{"title": "...", "url": "https://..."}`.

The page shows the newest ten entries, plus anything due or still to come, and the first five lines of each list; the rest wait behind a button. So put the lines that matter most first.

Each run:
- Add new entries at the top with state `"new"`.
- Clear `"new"` and `"due"` from older entries, along with any "Expected" or "Due today" chip.
- If an announced fix has shipped, say so in the new entry and delete the old announcement.
- Update `checked`, even when nothing is new.
- Write plain British English in short sentences. Start a class-specific bullet with the class name, like "Shaman: ...": the page moves your class's lines to the top and highlights them.
- Run `python3 tools/check_updates.py` before committing.
- Then do the Gold tab's "Why" notes, below.

## The Gold tab's "Why" notes: `data/market-notes.json`

The Gold tab says why a price moved sharply (Big moves, Selling high and Under-priced listings). The page works out what the listings show by itself: new to the Auction House, far more or fewer listed than usual, few listed, or most of them at one price. This file adds the causes the data can't show. Plain text only: the page escapes it, and the repo is public.

- `checked`: when the notes were last checked, in UTC, like `2026-11-13T05:37:00Z`.
- `notes`: newest first. Each has `ids` (item ids, as in market.js's `NAMES`), `date` (`YYYY-MM-DD`, when written), `text` (one to three short sentences), and may have `source` (a short name, like "Blizzard") with `url` (https). The page shows an item's newest note from the last 30 days, with the source and date.

Each morning run, after the Updates check:
- Run `python3 tools/market_moves.py`. It lists the big moves, the under-priced listings and Brakka's herbs and potions selling high, with listed counts and whether a note covers each item.
- For the biggest moves with no note (about the top ten, and every under-priced listing), look for a clear cause in Blizzard's hotfix notes and the news: a drop rate, vendor, recipe or quest change, a new use, an event. Add a note only when a source supports it. Write "No hotfix has changed it" only after checking Blizzard's latest hotfix list. Don't guess about buyouts or individual sellers; the page already reports the listed counts.
- Replace a note when its cause changes, and delete notes older than 30 days.
- Update `checked` even when nothing is new, and run `python3 tools/check_notes.py` before committing.
