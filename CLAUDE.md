# Working on the WoW Forever Field Guide

- This repo is the master copy of the app, its data and its settings. GitHub Pages serves it at https://markrack86.github.io/wow-field-guide/, the copy Mark uses, mostly on his phone. The old Claude artifact (slug 69624e23-a1ad-49b9-8860-2ba9743e5b49) isn't used any more: don't publish to it or read from it.
- To change the app: pull main, edit here, test, commit and push straight to main (the owner approved direct pushes; no pull requests). GitHub Pages serves it from main.
- The repo is public. The Blizzard keys must never appear in it, in commit messages, or in `data/status.json`. They live only in the repo's Actions secrets (`BNET_ID`, `BNET_SECRET`).
- `data/` is written by the GitHub Actions refresh (`tools/ci_refresh.py`), apart from `updates.json` and `market-notes.json`, which Claude's morning check writes. Don't hand-edit the rest except to fix a mistake.
- Before pushing a change to the page:
  1. Run `python3 tools/stamp.py`. It marks `style.css` and each script in `index.html` with a hash of its contents, so a browser never mixes a new page with an old script (GitHub Pages lets a browser keep a file for ten minutes).
  2. Serve the folder with `python3 -m http.server 8765 --bind 127.0.0.1`, and run `NODE_PATH=$(npm root -g) node tools/test/page.js`, then `edge.js` and `roads.js` the same way. `page.js` goes through every page as Brakka, as Dexxis and as the Druid at 320, 390 and 1100 pixels, with normal and the largest text, lines closed and open, and works the main controls (`WHO=druid` or `WHO=,dexxis` in front runs only those). `edge.js` covers a first visit, a visit after five hours, an alt Blizzard hasn't found, another class, no data, late prices, a page left open, and names and labels for a screen reader. `roads.js` covers the talent walk-through. All three should end in "all … passed".
  3. Look at pictures of what changed, in light and in dark, on a phone width and at 1100 pixels.
- The refresh reads every hour, day and night (Mark's call: the repo is public, so Actions minutes cost nothing), about a minute after Blizzard takes its hourly Auction House snapshot (since 31 Dec, when he asked for fresher prices; until then it read at five to the hour). The snapshot was at a quarter past then, and can be read within seconds, but its minute moves when Blizzard's servers restart (37 past in early December, then 2 past). So each read is timed from the last snapshot, and asks "anything newer?" every 30 seconds until the next is out (`peek` in `refresh.py`; Blizzard's API answers If-Modified-Since, not HEAD). `python3 tools/test/clock.py` runs the clock through pretend days: run it after any change to the timing. One run (`tools/ci_refresh.py --hourly`) reads hourly for about five hours, then its last step starts the next run with `gh workflow run refresh.yml -f chain=true`, which skips its first read if prices are under 40 minutes old. GitHub's own schedule (every 3 hours) only restarts the chain if it stops; while a run is going it waits in the queue and is replaced. Every run checks out the newest `main` (`ref: main`): a run that had waited in the queue used to start from its old commit, and then couldn't push any of its reads. Each read also works out sell speed from the previous read's listings (kept in the run, and in the Actions cache between runs).
- A running refresh keeps the code it started with until it hands over (up to about five hours). After a push that changes `refresh.py`, `tools/ci_refresh.py` or the workflow, a run waits in the queue; to apply the change at once, cancel the running "Refresh prices and character" run, and the queued one starts and reads straight away.
- The Claude scheduled task "WoW Forever sync" runs at 04:52 and 19:52 UK: it checks the hourly reads arrived, nudges the refresh (pushes the time to `config/refresh-request`) if the newest read is over 90 minutes old, and in the morning does the hotfix check (`data/updates.json`) and the "Why" notes (`data/market-notes.json`).

## What's in the app (slimmed down on 23 Dec 2026)

Mark asked for three things front and centre, then agreed to prune the rest. The tab bar has four tabs: Build (`#build`), Herbs & potions (`#stock`, called Cloth & dust for Dexxis), Trader (`#trade`) and More (`#more`). A character without Herbalism, Alchemy, Tailoring or Enchanting has no Herbs & potions, and one without Herbalism has no Herb zones (`noUse` in `index.html`): so the Druid has neither until his professions are known. More leads to Talents, Skill-up, Herb zones (Brakka only), World, Legacy and Updates, and to the talent walk-through, a page of its own (`roads.html`, see below); their tab buttons are in the tab list, hidden, with the class `tab-sub`, `selectTab` lights More for them, and each has a "More" button (`.crumb`) at its top. After four hours away the page opens on Build.

- Dropped, with Mark's agreement: the Today, Gold, Class guide, Consumables, Camp, Blueprints and Map pages, the other seven classes (the Druid came back on 29 Dec), the class and faction pickers, professions neither character has, the Sources list, the watchlist and alerts, the settings copied from the old Claude artifact, and the single-file offline copy. What was worth keeping moved: class quests, potions and food, and "since your last visit" to Build; the glance, the look-up and the recipe sums to Herbs & potions; the price chart, big moves and how the Auction House works to Trader. **The last version with the old pages is commit `a6ac3a4`**, if he wants one back. Old links (`#gold`, `#today`...) go to the tab that took the content over (`ALIAS` in `index.html`).
- `index.html` has the page, the talent calculator (data in `tc-data`: Shaman, Warlock and Druid only), zones, dungeons, timers, search and Updates. `style.css` has all the styles, and `look.js` the shared parts and the landscapes (see The look, below). `market.js` loads `data/latest.json`, holds the item, recipe, route and herb tables, draws the price chart, Skill-up and Herb zones, and shares its sums as `window.WOWF_M`. `build.js` draws Build. `trade.js` draws Herbs & potions and Trader. `legacy.js` draws Legacy. They redraw on `wowf:prices` (after a data load, or a change of skill), `wowf:char-changed` (a change of level), `wowf:gold` (the money to trade with) and `wowf:scale` (the text size).
- The page takes class and faction from the character; only the level can be changed. That, the text size, an alt's skills and when everything was last read are behind the button beside the characters (`#set-btn` opens `#mast-set`). A line appears under the characters (`#late-note`) only when prices are over three hours old or didn't load. It fetches its data again when it comes back into view, if its copy is over ten minutes old.
- What Mark sets stays in his browser: quest ticks (`wowf-cqdone`), Legacy loadouts (`wowf-legacy`), the money to trade with (`wowf-gold`), the chart (`wowf-mkchart`), his own talent builds (`wowf-tc`), which lines are open (`wowf-open`).

## The look (24 Dec 2026)

Mark liked what the app did but found it dense to read, and didn't like the design. It was redrawn as a survey map of the road to 60. Keep to these when changing a page:

- **The answer first.** Each page opens with a headline (`h1`) that says what to do now, a sentence or two (`.lede`), a landscape, and up to three figures (`.facts`). Under that come lines that open (`details.row` in a `.lines` box): closed, a line is a name and one value.
- **Detail stays inside the lines.** Something new goes inside a line unless he needs it at a glance. Numbers go in a short list (`dl.led`) or bars (`.bars`), not in a sentence. Say each thing once: if the figures at the top show it, the line below doesn't repeat it.
- **The landscapes are drawn from real numbers** by `scene()` in `look.js`: `climb` (Build: damage a second from his level to 60, with the next stops), `peaks` (Herbs & potions: what each herb is worth, with its best use on a flag), `trade` (Trader: the item's last week and the trade), and `low`, which is only scenery. `label` describes each for a screen reader. `climb` in `SPECS` (`build.js`) holds the damage at the levels in `LV`, from `tools/sim/climb.py` (alone against one enemy for the questing specs; for the bear it's threat a second, from `druid.py climb`); `road` holds the stops, `[level, name]`.
- **The class sets the land and the accent** (`data-cls` on `<html>`): red rock and blue for a Shaman, green hills and violet for a Warlock, a fir forest and orange for a Druid. Every colour is a token at the top of `style.css`, light and dark, and text has at least 4.5:1 contrast. The type is Overpass, kept in `fonts/` (SIL Open Font License), so the page asks no other site for it.
- **Few boxes.** Bands run edge to edge, one white box holds the lines, and controls are pills (`.seg`, `.ask`, `.stepper`, `.switch`, `.btn`). No boxes inside boxes.
- `LOOK.row(name, value, body, {h, keep, ses, id, cls, attr, open})` makes a line. `keep` remembers whether it's open in his browser, `ses` only until the page closes. `LOOK.fill(el, html)` redraws a box and leaves its lines as he had them, so use it rather than `innerHTML` for anything with lines in it.
- `money()` joins its parts with non-breaking spaces, so prices don't split over two lines.

## Tables to keep up

- **An item to track:** add its id to `ITEMS` in `refresh.py`, and its name and vendor price to `NAMES` and `SELL` in `market.js`. The **Look up game data** workflow (`items` input) prints both from Blizzard. When more than 25 items appear on the same day, the page treats them as a batch and doesn't call them new to the Auction House.
- **A recipe:** `RX` in `market.js` (or `RCP` for one only the skill-up routes use, `MADE` for anything else worth making). Each recipe is in one place only. When a hotfix changes one, correct it there; the workflow's `profs` input prints the current amounts. On 23 Dec every name and vendor price was checked against Blizzard's data.
- **Class quests:** `CQ` in `build.js`, Horde side. Quests in Blizzard's log tick themselves when the title has the quest's name in “quotes”. Renaming a title loses its tick.
- **Gear, potions and food:** `gear-data.js` is made by `tools/build_gear.py` (its docstring says how); don't edit it by hand. It holds every item among the best for its slot at some level with where a Horde character gets it, `kit` (elixirs, scrolls, flasks, oils, potions and cookable food), and the stat weights from `tools/weights.py`. It also writes `tools/gear_items.json`, the item ids the refresh reads prices for. The page scores items itself, for the level shown.
- `data/range/<day>.json` has each item's lowest and highest cheapest-listing price that UTC day (14 days kept), `data/book/now.json` what the cheapest 100 and 500 cost each, and `data/gear/now.json` today's price of wearable items. `tools/build_latest.py` turns the ranges into `range/recent` (the sell targets) and `range/days` (each day's low and high, only for items that could be worth trading, for the Trader's landscape).

## How the builds were worked out

Mark asked for the builds to be worked out from Blizzard's numbers, not copied from guides. On 23 Dec 2026 they were tested in WoWSims Forever (https://github.com/wowsims/forever, MIT; the Build tab links to it), whose spells and items are read from Blizzard's game files, scaled down to each level. `tools/sim/README.md` has the method and the scripts.

- **The two questing plans are for playing alone, not for damage alone.** On 29 Dec Mark asked whether comfort and survival counted, and they hadn't: the search skipped those talents and mixed in two-minute fights. `tools/sim/solo.py` and `wsolo.py` now score the whole cycle (the kill, 12 seconds' walk, eating and drinking) and how big a fight you could win. When two choices are within 1%, take the one that's safer or saves drinking. What the simulator can't show (threat, range, hits cutting a channel short, Reincarnation) is a judgement, and the page says so.
- Enhancement: Mental Quickness and Maelstrom Weapon before the rest of Flurry. Up to 45 damage talents are as safe as dodge, because enemies die sooner. From 46: Mindfulness, Anticipation (each dodge resets Stormstrike), Flurry, Improved Reincarnation, Water Shield, Toughness. Against the damage-only order that's the same speed alone, 14% less health lost a kill at 60, and up to 6% less damage in a dungeon; `swaps` in `SPECS` has the dungeon version and the respec tip. Windfury Totem adds about 10% from 32, Searing Totem 4%. Intellect is worth as much as Strength from 35.
- Affliction: Suppression right after Improved Corruption. The wand is the filler until 46 and the most important item until then: from 40 Wrack does more damage, but uses nearly half the mana bar on each enemy, so with the drinking it's no quicker. From 44: Improved Life Tap, Fel Concentration, Demonic Embrace, Improved Voidwalker, Fel Vitality. Grim Reach fills 33 and 34, where nothing else adds anything.
- **The second specs, Restoration, Demonology and the bear, are for dungeons only** (Mark, 29 Dec: "not for soloing"). Nothing goes in them for fighting alone.
- Demonology (Dexxis's second spec): Imp out, Searing Pain and Demonic Brand, Succubus sacrificed from 40. 20 to 55% ahead of Affliction from 35 to 60 when someone else tanks. On 29 Dec two points moved from Demonic Embrace to Decimation: 2% more damage at 40, and 5 to 9% from 48, when it makes Soul Fire quick and free of Soul Shards below 35% health. The search had missed it, because its rotation never cast Soul Fire. Two points of Demonic Embrace stay, because Life Tap spends health. Rain of Fire is best on three or more enemies (`tools/sim/dungeon.py`).
- Affliction isn't a drain-tanking build: the Voidwalker holds the enemy. Mark asked on 29 Dec, so it was tested: with the enemy on you and Drain Life as the filler, each enemy takes 4 to 24% longer once drinking is counted. It heals back everything, and comes closest at 35 to 40.
- Restoration: from the spell numbers (the simulator has no healing). `climb` is what one mana bar heals in three minutes, in thousands (until 29 Dec it held a mixed score by mistake). Healing Way first, as soon as its row opens. Healing Focus at 43, for comfort: under 2% less healing until 57.
- **Druid** (29 Dec, for Mark: a solo levelling spec, and a dungeon tank if Druids are good at it). `tools/sim/druid.py` tested both. No Druid of his has been read yet, so its attributes below 60 are an estimate.
  - Feral cat, alone: a bear until 19, then a cat, which takes 20 to 23 seconds for each enemy, rest and run included; a caster takes at least 27 and a bear at least 30. Rake, then Claw, and Ferocious Bite at five points. Claw does as much as Shred even from behind. Guides that start with Furor and leave Ferocity until last take 8 to 19% longer on each kill from 20.
  - Bear tank: at 60, in blue dungeon gear of the same level, it makes 5 to 25% less threat than the simulator's own Warrior and Paladin, holds three enemies as evenly as the Paladin, and goes down 12 to 22% sooner on a dungeon boss without a heal. On packs a Paladin lasts nearly three times as long. It outlasts them both on a raid boss, and with raid buffs its threat is within 5% of the Warrior's. Swipe hits three at most, so on four or more, change target with each one.
  - What the simulator can't show: Feral Charge is counted as 1.3 seconds a kill for the cat and nothing for the bear; stealth, stuns and roots are left out.
- Rating to 1%, at every level: 14 for crit, 10 for hit, haste and Expertise, 12 for dodge (Blizzard's own table).
- Expertise (`EX`) has counted in the gear list since 29 Dec. With the enemy facing you, each 1% takes away a dodge and a parry: about 2% more damage for Enhancement, 1% for the cat and 2% more threat for the bear. Only a few items have it, nearly all from 35 up.
- A trinket's use counts for how often it's ready, but its plain stats always count in full (`tools/sim/trinkets.py`). Until 29 Dec they were scaled down together, which put trinkets like Vigilance Charm and Behemoth Bones too low.
- Potions and food: for each stat only the strongest elixir or scroll counts, and only one elixir's 2% crit; a flask, food, an oil and totems add to them (the simulator's ruling R-0054). An alchemist's own elixirs and flasks are a quarter stronger and last twice as long (Mixology). Enhancement gets no oils or stones, because they'd replace the weapon imbue, and a Druid none either, because they do nothing in a form. The page picks the best first, then what adds most to it, and of two nearly equal ones the cheaper to keep up (`kitFor` in `build.js`).
- A trinket, idol or weapon's extra (`xr` in `gear-data.js`) is kept for each spec, because a bear and a cat get different things from the same one.
- Two traps in the item data: a use can have limited charges (the Manual Crowd Pummeler's haste works three times, so it counts at its stats alone), and a few world drops are credited to one ordinary creature (`ANYONE` in `tools/build_gear.py`).
- When a hotfix changes a Shaman, Warlock or Druid spell, talent or demon, the morning check adds a line to that day's entry in `data/updates.json`: "Shaman: the Build tab was worked out before this change, so its numbers may be a little off." Test the builds again when Mark next asks for work on the app, then remove the line.

## The talent walk-through: `roads.html`

Mark asked on 29 Dec to be talked through the reason for every talent, as visually as possible, and wanted the result under More. It's one page with six roads, one for each plan (four until the Druid came, later that day): a stone for every point, coloured by its job. On a phone the tabs are in two rows, a column for each character, and scroll away; only the ribbon of coloured points stays at the top. Each talent has what it adds, what it does in bold (Mark asked for that on every one), and why it's there. It opens on the road of the character you came from.

- It's made by `python3 tools/roads/build.py`, so don't edit `roads.html` by hand. The words and numbers are in `content.py`, the pictures that explain in `build.py`, the landscapes in `art.py`, the pictograms in `glyphs.py`. All the drawings are our own: no Blizzard art. The lettering is National Park (SIL Open Font License), in `fonts/`.
- **When a plan changes, change `content.py` too.** `build.py` stops if a talent, a level or a count differs from the plans in `index.html`. The numbers come from `tools/sim/worth.py` (`dungeon.py` for Demonology, `druid.py worth` for the Druid): the plan with a talent against the plan without it. A talent the simulator can't show says "My call".
- The names on the tabs come from `config/char.json`, by class. The flag showing where each character is comes from `data/char/` when the page opens; a character with no surname yet has none.
- It has its own look, the same in light and dark: every chapter is a flat colour taken from its landscape.

## The Trader's rules

They come from a back-test on this repo's hourly prices, 12 Nov to 23 Dec 2026 (`tools/backtest/`).

- Sell at the target: the 10th percentile of the last seven full days' highs of the cheapest listing. Buy when that, less the 5% cut, is 15% or more over the cost, with 100 sold a day, 20 listed, 50c or more, and no vendor selling it cheaper. 81% of 3,681 such trades made money; the last two weeks were weaker (73%), so `odds()` is marked down by 6 points.
- Crafts count what they make at the lower of today's price and the target (`safeNet` in `market.js`), everywhere on the page: ranking by the price of the moment picked spikes.
- No trade takes more than half the money entered, or more than half a day's sales.

## Characters: Brakka and his alts

- `config/char.json` lists the main character (`name`, `surname`) and `alts`, each with `name`, `surname`, and `cls` and `profs` for the page to use until Blizzard has synced it. Blizzard's API lists a character only from level 10, after a logout. `tools/game_data.py` (the **Look up game data** workflow, `chars` input) prints a character's public summary to test a name.
- `refresh.py` syncs each alt to `out/alts/<slug>.json` (slug: the first name in lower case); `tools/ci_refresh.py` files it in `data/char/<slug>.json` and adds `alts` to `data/status.json`; `tools/build_latest.py` adds `char/<slug>` and `char/roster` to `data/latest.json`. A character's `gear` is `{slot: [[item id, name, {stat: value}], ...]}`, scored by `build.js`.
- `index.html` keeps the choice in `wowf-who` and reloads on a switch. Browser keys that belong to one character get `@<slug>` for an alt (the `PER` list in `index.html`; `window.WOWF_KEY` in `market.js`). Brakka's keys are unchanged.
- **The Druid is a placeholder until Mark gives his name**: an alt called Druid with no surname, so the refresh doesn't look it up, and he sets the level himself. To link it: put the name, surname and professions in `config/char.json`, change `druid` in `tools/test/page.js` to the new short name, run `python3 tools/build_latest.py` and `python3 tools/roads/build.py`, and test. Then check the estimate above against his real attributes (`tools/sim/README.md`).
- An alt Blizzard hasn't found is a stub: class and professions from the roster, level and skills from the boxes behind the button beside the characters (`wowf-skills`).
- Herbs & potions follows the character's professions: recipes in `RX` cover Alchemy, First Aid, Tailoring and Enchanting. Own materials (`myMats()` in `market.js`) are herbs for a herbalist, cloth by level for a tailor, and disenchanting results by level for an enchanter.
- A character of another class gets a note on Build and Talents saying what's missing. To add a class: its trees and plan in `tc-data` (commit `a6ac3a4` has all nine), its specs in `SPECS`, `SOON`, `HANDY` and `CQ` in `build.js`, its weights and gear pool in `tools/`, its land (`RIDGE`, `land` in `look.js`) and colours (`style.css`), and its roads (`tools/roads/`). The Druid's commit on 29 Dec shows all of it.

## The Updates tab: `data/updates.json`

Claude's daily hotfix check edits only this file and `data/market-notes.json` (below), never `index.html`. The page escapes everything, so write plain text only.

- `checked`: when the check last ran, in UTC, like `2026-11-10T05:37:00Z`. The page shows it in UK time on the Updates page, behind the button beside the characters, and in the footer.
- `entries`: newest first, with future events (like raids opening) at the bottom. Each entry has:
  - `date`: `YYYY-MM-DD`, or `null` when there's no exact date
  - `label`: the date as shown, like `Tue 10 Nov`
  - `chips`: tags such as `["Hotfixes"]`. The page no longer shows them, so new entries can leave them out.
  - `state`: `"new"` for entries added by today's check, `"due"` for something expected today, otherwise `""`
  - `title`
  - `blocks`: a list of `{"heading": "...", "items": ["..."]}` (heading optional), `{"heading": "By class", "byClass": [["Shaman", "..."]]}` or `{"note": "..."}`

Each entry is one line that opens: closed, it shows only the date and the title, so make the title say what changed in plain words ("Food and drink restore 25% more mana", not "Hotfixes"). The newest ten show, plus anything due or still to come; the rest wait behind a button.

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
