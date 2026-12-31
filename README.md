# WoW Forever Field Guide

A companion app for World of Warcraft: Forever, set up for Brakka Keltorra (Orc Shaman, EU Normal, Horde) and his alts: Dexxis (Troll Warlock, Tailoring and Enchanting) and a Druid. Three tabs do the work: the best build for each character's two specs, the best use of herbs and potions, and a trading assistant on live Auction House prices. The switch at the top of the page picks the character, and every tab follows it. The talent calculator, skill-up routes, herb zones, zones and dungeons, Legacy planner and patch notes are under **More**, with an illustrated walk through the reasons for every talent.

**Live app:** https://markrack86.github.io/wow-field-guide/

## How it works

- **Refresh.** `.github/workflows/refresh.yml` runs `refresh.py` with the Blizzard API keys from this repo's encrypted Actions secrets (`BNET_ID`, `BNET_SECRET`). Each run reads Blizzard's latest hourly Auction House snapshot and the characters, saves them under `data/`, works out how fast things sell from this snapshot and the previous read's, and commits to main. It takes about a minute.
- **When it runs.** Every hour, day and night, about a minute after Blizzard takes its hourly snapshot (a quarter past, at the end of 2026: the minute moves when its servers restart, and the refresh follows it). One run (`tools/ci_refresh.py --hourly`) reads, waits for the next snapshot and reads again for about five hours, and then starts the next run, which carries on: GitHub stops a job after six hours. GitHub's own schedule is only a backup that restarts the chain if it ever stops, because it often runs hours late or not at all. Claude's "WoW Forever sync" task also checks twice a day and nudges it (a push to `config/refresh-request`) if the newest read is more than 90 minutes old. To read now, open the **Actions** tab, pick **Refresh prices and character**, and choose **Run workflow**; if a run is already going, the new one waits for it to finish. To stop the reads, choose **Disable workflow** there.
- **Cost.** Nothing: Actions minutes are free for public repositories, and each read adds only about 20 to 30 KB to the repository once GitHub packs it.
- **Data.** `data/latest.json` holds everything the page loads: the prices, the last day of hourly reads and the characters. `data/updates.json` holds the Updates tab's notes. `data/status.json` says how the last refresh went.
- **Site.** GitHub Pages serves `index.html` and the scripts beside it straight from main. Browsers may keep a file for ten minutes, so `tools/stamp.py` marks the scripts and the stylesheet with a hash of their contents: run it after changing one.
- **Builds.** The talents, rotations, stat weights, gear scores and potions were worked out in [WoWSims Forever](https://github.com/wowsims/forever) (MIT licence), an open simulator that reads its spells and items from Blizzard's game files. `gear-data.js` is made from its item database, with quest levels from [AllTheThings](https://github.com/ATTWoWAddon/AllTheThings). `tools/sim/README.md` has the method.
- **Characters.** `config/char.json` names the main character and its alts (`alts`: name, surname, and the class and professions to show until Blizzard has synced the alt). Each refresh reads every one; an alt's sync goes to `data/char/<name>.json` (and `char/<name>` in `data/latest.json`, beside `char/roster`, the list the switch shows). Forever looks characters up by name and surname, and Blizzard lists a character only after a logout. An alt with no surname isn't looked up. Until then the page uses the level and skills you set with the button beside the characters.
- **Settings.** What you set stays in your browser: quest ticks, Legacy loadouts and your own talent builds separately for each character, the money to trade with and the price chart for both.
- **Claude.** Claude's sync task, at about 4.52am and 7.52pm UK time, checks the hourly reads are arriving (and restarts them if not), and each morning adds hotfix notes to `data/updates.json` and the reasons behind big price moves to `data/market-notes.json`. `CLAUDE.md` has the working notes.

## Files

| Path | What it is |
|---|---|
| `index.html` | The page: the tabs, the talent calculator, zones and dungeons, timers, search and patch notes |
| `style.css`, `look.js`, `fonts/` | The look: every style, the lines that open and the landscapes, and the typeface (Overpass, SIL Open Font License) |
| `market.js` | Loads the data and holds the item, recipe, route and herb tables; draws the price chart, Skill-up and Herb zones |
| `plans.js` | Every spec: its headline, rotation, tips, test results and its road to 60, talent by talent |
| `build.js`, `gear-data.js` | The Build tab, drawn from `plans.js`, and its table of gear, potions, food and stat weights (made by `tools/build_gear.py`) |
| `road.js`, `roads/` | The road to 60 at the foot of the Build tab, one file for each spec |
| `trade.js` | The Herbs & potions and Trader tabs |
| `legacy.js` | The Legacy planner |
| `roads.html`, `tools/roads/` | The talent walk-through under More, and the script and art that make it and `roads/` from `plans.js` (typeface: National Park, SIL Open Font License) |
| `refresh.py` | The refresh script (Python 3 standard library plus `curl`) |
| `tools/ci_refresh.py` | What the workflow runs: refresh, file the results, commit; with `--hourly`, again after each of Blizzard's hourly snapshots for about five hours, then the next run takes over |
| `tools/build_latest.py` | Rebuilds `data/latest.json` |
| `data/prices/` | One file per day of Auction House prices (each hourly read replaces that day's) |
| `data/hourly/` | Each hourly read's prices, kept for two days |
| `data/range/`, `data/book/now.json`, `data/gear/now.json` | Each item's low and high for the last 14 days, what the cheapest 100 and 500 cost now, and today's prices for wearable items |
| `data/char/current.json` | Level, gear, professions, quests, reputations and talents (the main character; an alt's is `data/char/<name>.json`) |
| `data/speed/` | Sell-speed samples: what sold between two hourly reads |
| `data/updates.json`, `data/market-notes.json` | The hotfix and patch notes, and why prices moved, written by Claude's daily check (formats in `CLAUDE.md`); `tools/check_updates.py` and `tools/check_notes.py` check them before they're committed |
| `tools/build_gear.py`, `tools/weights.py` | Make `gear-data.js`, from WoWSims Forever's item database and the stat weights |
| `tools/gear_items.json`, `tools/gear_sim.json`, `tools/cooking.json` | The wearable items the refresh reads prices for, what trinkets, totems, idols and two-handers did in the simulator, and the recipe for each food |
| `tools/game_data.py` | Run by the **Look up game data** workflow: prints professions and their recipes, items, or a character's public summary from Blizzard's API, for building the app's tables. It changes nothing |
| `tools/sim/`, `tools/backtest/` | How the builds and the trading rules were tested |
| `tools/test/`, `tools/stamp.py` | The page's tests (Playwright), and the script that marks files with a hash of their contents |
| `config/char.json` | The characters |

Pages dropped on 23 December 2026 (Gold, Today, Class guide, Consumables, Camp, Blueprints, Map, and the classes nobody here plays) are in the repo's history, last seen in commit `a6ac3a4`.

## Run the refresh yourself

```
BNET_ID=<client id> BNET_SECRET=<client secret> python3 tools/ci_refresh.py --no-git
```

The Blizzard keys must never be committed: this repo is public. They live only in **Settings → Secrets and variables → Actions**.
