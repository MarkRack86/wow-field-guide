# How the builds were tested

The Build tab's talents, rotations, stat weights and gear scores come from [WoWSims Forever](https://github.com/wowsims/forever)
(MIT licence), an open simulator whose spells and items are read from Blizzard's game files. It only covers level 60, so
`levelling.patch` lets it run at any level. These are the working scripts from 23 to 29 Dec 2026, kept so the tests can be run
again after a big hotfix. The page doesn't use them.

## Setting it up

1. Clone the simulator twice: `wsf` (untouched) and `wsfL` (patched). The tests used commit `4286fef`, game build 1.60.1.71619.
2. In `wsfL`: `git apply levelling.patch`, copy `lvl_main.go.txt` to `cmd/lvl/main.go`, generate the protobuf code (`make proto`), then
   `go build -tags with_db -o ../bin/lvl ./cmd/lvl` (and the same binary as `../bin/lvlw`). In `wsf`, copy `dump_main.go.txt` to
   `cmd/dump/main.go` and run it on `sim/shaman/spell_data_auto_gen.go` and the Warlock one, to get `shaman_spells.txt` and `warlock_spells.txt`:
   every rank's level, cost and damage.
3. For the Druid, clone it a third time as `wsfD`, at commit `af82f56` (its Druid was still changing in late December), and `git apply druid.patch`,
   which has everything in `levelling.patch` as well. Copy `lvl_main.go.txt` to `cmd/lvl/main.go` and `lvl_tanks.go.txt` to `cmd/lvl/tanks.go`, make the
   protobuf code, then `go build -tags with_db -o ../bin/lvld ./cmd/lvl` and `go build -tags with_db,tanks -o ../bin/tanks60 ./cmd/lvl`. The second one
   adds the simulator's own Warrior and Paladin tanks, which only load at level 60. Run `cmd/dump` on `sim/druid/spell_data_auto_gen.go` to get
   `druid_spells.txt`. `lvld` gives the Shaman and the Warlock exactly the same numbers as the older copies do, so next time one copy will do for all three.
4. The scripts expect all of it under `/home/claude/wowf/sim` (change `D` in `apl.py`), and read the talent trees from this repo's `index.html`.

## What the patch changes

- The character's level comes from `SIM_LEVEL`. Base stats run between the level 60 table and what Blizzard's API gave for Brakka
  at 30 (Shaman) and Dexxis at 11 (Warlock). With Brakka's gear the simulator gives his real attack power and crit.
- Spell ranks above that level are dropped, demons and enemies are scaled to it, and the enemy is one of the same level.
- `druid.patch` adds the Druid: Bear Form below 40, Omen of Clarity from 20, Faerie Fire and Demoralizing Roar at the rank you've learned, no
  ranks from books below 60, and attacks from in front. Blizzard's API has never shown us a Druid below 60, so its attributes there follow the
  curve that fits Brakka's and Dexxis's. When Mark's Druid is linked, check that curve against it, and run `druid.py` again if it's more than
  a few percent out.

## The scripts

- `enh.py`, `beam.py`, `local60.py`, `recheck.py`: Enhancement talent orders. `beam.py` tries every next point at each level and keeps the
  best ten sets. Each set is scored on fights of 12, 25 and 120 seconds (40/30/30).
- The Shaman's tests stood behind the enemy. On 29 Dec the two orders were run again with it facing him, as it does alone: kills take 3 to 6% longer,
  and the comparison between them doesn't change. The Druid's tests all have the enemy facing it (`front` in a job).
- `rotgrid.py`, `imbue.py`: rotations and weapon imbues. `weights.py`: what each stat is worth.
- `wl.py`, `wbeam.py`, `wb2.py`, `ww.py`, `demo3.py`, `cmp.py`: the same for the Warlock's three trees.
- `weapfit.py`, `weapres.py`, `misc.py`, `misc_wl.py`: every two-hander, trinket, totem and wand, for `tools/gear_sim.json`.
- `tipcmp.py`: compares every number in the Talents page's text, for all nine classes, with the game's current wording (rounding aside).
- `solo.py` (Enhancement) and `wsolo.py` (Affliction), 29 Dec: the same talents scored for questing alone, after Mark asked whether the builds
  went too far for raw damage. They count the kill, the walk to the next enemy, the eating and drinking, and (Enhancement) how big a fight you
  could win. These decide the two questing plans now; `beam.py` and the others score damage alone, in fights of up to two minutes.
- `dungeon.py`, 29 Dec: Demonology for dungeons only, with Soul Fire while Decimation is up, and packs of two to five. It decides that plan now;
  `demo3.py` and the searches never cast Soul Fire, so they missed what Decimation adds from 48.
- `worth.py`: what each talent adds when it's taken, for the talent walk-through (`roads.html`).
- `climb.py`: damage a second at each level with the finished plans, for the landscape at the top of the Build tab (`climb` in `build.js`).
- `druid.py`, 29 Dec: both of the Druid's plans. The cat is scored like `solo.py`, alone, as a bear up to 19. The bear is for dungeons only: half
  threat (one enemy, a boss, a pack of three) and half how long it lasts without a heal. Its docstring lists what else it does, such as `tanks`,
  the bear beside a Warrior and a Paladin (their set-ups are in `tanks/`), and `guides`, two published levelling orders against ours.
- `trinkets.py`, 29 Dec: turns what `misc.py` and `misc_wl.py` measured into the trinket and totem values in `tools/gear_sim.json`.
- `druid_gear.py`: what each stat, trinket, idol and weapon is worth to the cat and the bear, for `tools/weights.py` and `tools/gear_sim.json`.
- `heal.py`, `healw.py`: Restoration, worked out from the spell numbers, because the simulator doesn't cover healing.

The patches, the `.go.txt` files and the set-ups in `tanks/` build on WoWSims Forever's code: Copyright (c) 2022 wowsims team, used under
the [MIT licence](https://github.com/wowsims/forever/blob/master/LICENSE).
