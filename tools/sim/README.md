# How the builds were tested

The Build tab's talents, rotations, stat weights and gear scores come from [WoWSims Forever](https://github.com/wowsims/forever)
(MIT licence), an open simulator whose spells and items are read from Blizzard's game files. It only covers level 60, so
`levelling.patch` lets it run at any level. These are the working scripts from 23 Dec 2026, kept so the tests can be run
again after a big hotfix. The page doesn't use them.

## Setting it up

1. Clone the simulator twice: `wsf` (untouched) and `wsfL` (patched). The tests used commit `4286fef`, game build 1.60.1.71619.
2. In `wsfL`: `git apply levelling.patch`, copy `lvl_main.go.txt` to `cmd/lvl/main.go`, generate the protobuf code (`make proto`), then
   `go build -tags with_db -o ../bin/lvl ./cmd/lvl` (and the same binary as `../bin/lvlw`). In `wsf`, copy `dump_main.go.txt` to
   `cmd/dump/main.go` and run it on `sim/shaman/spell_data_auto_gen.go` and the Warlock one, to get `shaman_spells.txt` and `warlock_spells.txt`:
   every rank's level, cost and damage.
3. The scripts expect all of it under `/home/claude/wowf/sim` (change `D` in `apl.py`), and read the talent trees from this repo's `index.html`.

## What the patch changes

- The character's level comes from `SIM_LEVEL`. Base stats run between the level 60 table and what Blizzard's API gave for Brakka
  at 30 (Shaman) and Dexxis at 11 (Warlock). With Brakka's gear the simulator gives his real attack power and crit.
- Spell ranks above that level are dropped, demons and enemies are scaled to it, and the enemy is one of the same level.

## The scripts

- `enh.py`, `beam.py`, `local60.py`, `recheck.py`: Enhancement talent orders. `beam.py` tries every next point at each level and keeps the
  best ten sets. Each set is scored on fights of 12, 25 and 120 seconds (40/30/30).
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
- `heal.py`, `healw.py`: Restoration, worked out from the spell numbers, because the simulator doesn't cover healing.

`levelling.patch`, `lvl_main.go.txt` and `dump_main.go.txt` build on WoWSims Forever's code: Copyright (c) 2022 wowsims team, used under
the [MIT licence](https://github.com/wowsims/forever/blob/master/LICENSE).
