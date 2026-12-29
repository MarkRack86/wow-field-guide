/* Build tab: what to do next for your character, then the best talents, rotation, gear, potions and food for its two specs,
   and the class quests, each on a line that opens.
   Talent plans come from the page's tc-data ("lv" is the first spec, "hv" the second). Gear, potions, food and stat weights
   come from gear-data.js. The rotations, reasons and test results below were worked out from 23 to 29 Dec 2026 in WoWSims Forever
   (https://github.com/wowsims/forever) at levels 11 to 60: see "How the builds were worked out" in CLAUDE.md. */
(function () {
  'use strict';
  var root = document.getElementById('bb-root'), top = document.getElementById('bb-top'), sky = document.getElementById('bb-scene'), panel = document.getElementById('panel-best');
  var M = window.WOWF_M, G = window.WOWF_GEAR, DB = window.WOWF_DB, LOOK = window.WOWF_LOOK;
  if (!root || !top || !M || !G || !DB || !LOOK) return;
  var esc = M.esc, money = M.money, store = M.store, row = LOOK.row;

  /* ---------- The specs ----------
     head: the headline when there's nothing to do next (or a function of the level). road: the stops on the picture, [level, what]. climb: what the plan does at
     each level in LV (damage a second; for healing, thousands healed from one mana bar in three minutes; for the bear, threat a second),
     from tools/sim/climb.py and druid.py.
     why: a talent's reason. swaps: [from, to, heading, text], other ways to spend the points, shown with the talents. rot: [from level, to level, what, how, a shorter name for "Coming up"]. tips: [from, to, heading, text].
     vs: [heading, text], how it compares with other classes in the same job. */
  var LV = [10, 12, 14, 16, 18, 20, 22, 24, 25, 26, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 44, 45, 46, 48, 50, 52, 54, 56, 58, 60];
  var SPECS = {
    Shaman: [
      { k: 'enh', n: 'Enhancement', role: 'Questing and damage', plan: 'lv', stat: 'S',
        head: 'A slow weapon and Windfury', road: [[20, 'Ghost Wolf'], [25, 'Stormstrike'], [30, 'Windfury Weapon'], [32, 'Windfury Totem'], [35, 'Maelstrom Weapon'], [40, 'Rage of the Farseer'], [45, 'Tidal Focus'], [48, 'Mindfulness'], [51, 'Anticipation'], [57, 'Water Shield']],
        climb: [30, 34, 40, 42, 47, 49, 53, 63, 90, 94, 99, 117, 120, 127, 130, 133, 164, 186, 187, 189, 192, 212, 220, 226, 248, 250, 286, 308, 320, 327, 357, 360, 428],
        sum: 'A slow two-handed weapon with Windfury Weapon. With the dungeon talents it’s also the strongest Shaman damage spec at 60: 14% ahead of Elemental in raid gear.',
        why: {
          'Thundering Strikes': '5% more critical strikes, on spells and swings.',
          'Mental Dexterity': 'Every point of Intellect gives a point of attack power.',
          'Improved Lightning Shield': 'Lightning Shield is about a tenth of your damage while you’re being hit.',
          'Elemental Weapons': 'A small gain: about 1% with Windfury Weapon, 3% with Rockbiter. It mostly opens the next row.',
          'Shamanistic Focus': 'Shocks and Lightning Shield cost 45% less. No other talent saves you as much drinking.',
          'Stormstrike': 'Your best button, every 8 seconds, and the biggest gain in the plan: about 22% more damage for one point.',
          'Improved Ghost Wolf': 'Ghost Wolf is instant and works indoors. It adds no damage, but it saves the most time.',
          'Flurry': 'Faster swings after a critical hit.',
          'Improved Stormstrike': 'Half your mana regeneration keeps going for 15 seconds after each Stormstrike.',
          'Spirit Weapons': 'You can parry: about 8% less health lost on each enemy, and each parry resets Stormstrike. In groups you draw less threat.',
          'Mental Quickness': 'Spell damage equal to 30% of your Intellect. It beats three more points of Flurry by about 2%.',
          'Maelstrom Weapon': 'Free instant Lightning Bolts. All five points add about 6% damage on an ordinary enemy, 12% on an elite and 19% on a boss. Finish it before anything else.',
          'Rage of the Farseer': '30% faster attacks for 25 seconds, every 3 minutes.',
          'Tidal Focus': '5% more hits with everything. It takes the place of hit rating on your gear.',
          'Mindfulness': 'Mana keeps coming in while you fight, so you stop to drink less.',
          'Anticipation': '6% more dodge. You lose about 8% less health on each enemy, and each dodge resets Stormstrike.',
          'Improved Reincarnation': 'You can rise from the dead every 40 minutes instead of every hour, with more health and mana. 4% more health the rest of the time.',
          'Water Shield': 'For when you’re low on mana: use it instead of Lightning Shield, and your mana lasts at least three times as long.',
          'Toughness': '6% more Stamina, for the fights that go wrong.'
        },
        swaps: [
          [23, 48, 'Next time you respec', 'Swap Elemental Weapons with Anticipation: dodge at 20 to 22, Elemental Weapons at 49 to 51. Each dodge resets Stormstrike, so alone you lose about 8% less health and kill 1 to 2% faster. It’s a small gain, so don’t pay for a respec just for this.'],
          [49, 60, 'Mostly dungeons at 60?', 'Dodge and health do nothing for you when someone else holds the enemy. Put Concussion 5, Call of Flame 3 and Elemental Devastation 1 in place of Anticipation, Improved Reincarnation, Water Shield and Toughness: up to 6% more damage.']
        ],
        rot: [
          [1, 60, 'Before the fight', function (L) { return (L >= 8 ? 'Lightning Shield up. ' : '') + (L >= 30 ? 'Windfury Weapon on a weapon slower than about 2.8 seconds a swing; Rockbiter Weapon on a faster one.' : 'Rockbiter Weapon on your weapon.'); }],
          [32, 60, 'Windfury Totem', 'In any fight over 15 seconds: about 10% more damage. It works alongside Windfury Weapon, and helps your group’s melee too.'],
          [35, 60, 'At 5 Maelstrom stacks: Lightning Bolt', 'It’s instant and nearly free. Wait for all five: casting at 3 or 4 did 3 to 10% less damage in long fights.', 'free Lightning Bolts from Maelstrom Weapon'],
          [10, 60, 'Flame Shock', 'First, if the enemy will live 9 seconds or more. Put it back when it runs out.'],
          [25, 60, 'Stormstrike', 'Every time it’s ready.'],
          [4, 60, 'Earth Shock', function (L) { return 'Every other time your shocks are ready' + (L >= 25 ? ', best straight after Stormstrike, which adds 20% to it.' : '.'); }],
          [10, 60, 'Searing Totem', 'In fights over 15 seconds: about 4% more damage. Strength of Earth Totem adds only 1 or 2%, so keep it for groups.'],
          [40, 60, 'Rage of the Farseer', 'On elites and bosses, whenever it’s ready.']
        ],
        tips: [
          [4, 60, 'Quick kills', 'Skip Flame Shock and the totems. Earth Shock, Stormstrike, Earth Shock.'],
          [25, 56, 'Low on mana', 'Stop Earth Shock first, below about a third. Stormstrike and Flame Shock give the most damage for their mana.'],
          [57, 60, 'Low on mana', 'Put up Water Shield instead of Lightning Shield. Each enemy takes about 15% longer, but your mana lasts at least three times as long.'],
          [1, 60, 'Pulling', 'Pull with a shock, not a Lightning Bolt: casting one first lost 4 to 9% damage and cost more mana.'],
          [12, 60, 'Several enemies', 'Fire Nova, and Magma Totem from 26, do most of your damage to packs. Earthbind Totem slows them.'],
          [1, 60, 'In trouble', 'Healing Wave between swings, or Ghost Wolf from 20 to get away.']
        ],
        proof: 'Tested alone against one enemy of your level, at every level from 31 to 60: the kill, the walk to the next, the eating and drinking, and how big a fight you could win. Up to 45, damage talents protect you about as well as dodge would, because enemies die sooner. After that, this order kills as fast as one built only for damage, and by 60 you lose 14% less health on each enemy. A popular guide order, which takes Tidal Focus before Maelstrom Weapon, did 7 to 12% less damage in the forties.',
        differ: ['Most guides rank Intellect low. For you a point is worth three quarters of a point of Strength at 30, and as much as Strength from 35, because Mental Dexterity and Mental Quickness turn it into attack power and spell damage.',
          'One guide skips Maelstrom Weapon while levelling. It’s the best talent in the tree.',
          'Anticipation looks like a tank’s talent. But with Improved Stormstrike each dodge resets Stormstrike, so alone it adds about 2% damage as well.',
          'Hit rating does almost nothing against enemies of your level once you have Tidal Focus at 45. Expertise is the one to look for: alone, each 1% takes away a dodge and a parry, and that’s about 2% more damage.'] },
      { k: 'resto', n: 'Restoration', role: 'Healing dungeons', plan: 'hv', stat: 'H',
        head: 'Healing opens at 40, with Riptide', road: [], from: 40,
        climb: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 23, 27, 28, 28, 33, 36, 37, 45, 46, 57, 61, 62],
        sum: 'Your second spec, for dungeons only. It opens at 40 with 31 points: exactly enough for Riptide. Save the Intellect and healing gear you find on the way.',
        why: {
          'Improved Healing Wave': 'Healing Wave is half a second faster.',
          'Mindfulness': 'Half your mana regeneration keeps going while you cast: a fifth to a third more healing from each mana bar.',
          'Tidal Focus': 'Heals cost 10% less.',
          'Water Shield': 'Mana back when you crit or get hit.',
          'Ancestral Healing': 'Your critical heals give the tank up to 25% more armour.',
          'Mana Tide Totem': 'One point for 12 to 16% more healing from each mana bar, and mana for the whole group.',
          'Tidal Mastery': '5% more critical heals.',
          'Healing Way': 'The best healing talent there is: 25% more from Healing Wave for three points.',
          'Nature’s Swiftness': 'An instant Healing Wave for emergencies.',
          'Purification': '10% more healing, and Healing Wave and Chain Heal are half a second faster.',
          'Riptide': 'Your best heal for its mana, and Chain Heal does 50% more on that target.',
          'Thundering Strikes': '5% more critical heals.',
          'Ancestral Knowledge': '10% more Intellect.',
          'Restorative Totems': 'Better Mana Spring and Healing Stream totems for the group.',
          'Healing Focus': 'Being hit rarely slows your heals.'
        },
        rot: [
          [20, 60, 'Before the fight', function (L) { return 'Water Shield up' + (L >= 26 ? ', Mana Spring Totem down.' : ', Healing Stream Totem down.'); }],
          [40, 60, 'Riptide', 'On the tank whenever it’s ready. Nothing heals more for its mana.'],
          [1, 60, 'Healing Wave', 'Your main heal, at its highest rank. With these talents it heals about 45% more for the same mana than Lesser Healing Wave.'],
          [40, 60, 'Chain Heal', 'When three people are hurt. Start on someone with Riptide for 50% more.'],
          [20, 60, 'Lesser Healing Wave', 'Only when a Healing Wave would land too late.'],
          [33, 60, 'Nature’s Swiftness, then Healing Wave', 'Your emergency button. Keep it for one.'],
          [25, 60, 'Mana Tide Totem', 'At about half mana, not when you’re empty.']
        ],
        tips: [
          [10, 60, 'Between pulls', 'Drink early. You run out of mana long before you run out of time to cast.']
        ],
        proof: 'Nothing in this plan was picked for fighting alone. It’s worked out from Blizzard’s spell numbers: how much each talent adds to the healing one mana bar gives over three minutes. The simulator doesn’t cover healing. Healing Focus is there for comfort: it comes at 43, for under 2% less healing until 57.',
        differ: ['One popular order takes Nature’s Swiftness before Healing Way. Healing Way adds more than any other talent, so it comes first here, at 30 to 32.'] }
    ],
    Warlock: [
      { k: 'aff', n: 'Affliction', role: 'Questing', plan: 'lv', stat: 'SP',
        head: 'Spells tick while your wand works', road: [[14, 'instant Corruption'], [20, 'the Succubus'], [25, 'Nightfall'], [30, 'Siphon Life'], [40, 'Wrack (for elites)'], [46, 'Wrack for every fight'], [53, 'Demonic Embrace']],
        climb: [16, 17, 25, 27, 34, 36, 37, 48, 49, 50, 52, 61, 61, 62, 62, 64, 66, 67, 74, 82, 82, 84, 84, 95, 97, 138, 148, 163, 172, 190, 213, 228, 258],
        sum: 'Damage over time while your wand does the rest, so you hardly stop to drink. It’s the best of the three trees up to level 24. From 46, Wrack takes over from the wand.',
        why: {
          'Improved Corruption': 'Corruption gets faster with each point, and instant at level 14.',
          'Suppression': '5% more hits with spells and your wand: the best five points after Improved Corruption.',
          'Improved Bane of Agony': '10% more from Bane of Agony.',
          'Pandemic': 'Damage-over-time crits do double damage.',
          'Nightfall': 'Now and then Corruption makes your next Shadow Bolt instant.',
          'Malevolence': '5% more critical strikes with Shadow spells.',
          'Siphon Life': 'A third damage-over-time spell, which heals you.',
          'Grim Reach': 'Start from 36 yards instead of 30, so fewer enemies join in. Nothing else on offer here adds anything yet.',
          'Improved Life Tap': '20% more mana for the same health.',
          'Shadow Mastery': '10% more Shadow damage.',
          'Wrack': 'Corruption, Siphon Life and Bane of Agony tick twice as fast while you channel it. Keep it for elites until 46.',
          'Soul Siphon': 'Up to 36% more from Wrack with all three on the target.',
          'Fel Concentration': 'Hits rarely cut Wrack or your drains short, so you waste less mana.',
          'Demonic Embrace': '15% more Stamina: about 10% more health, for you or for Life Tap.',
          'Improved Voidwalker': 'Your Voidwalker holds enemies better, and its shield is 30% stronger when you sacrifice it.',
          'Fel Vitality': '15% more mana for you, and 15% more health for your demon.',
          'Unholy Power': 'Your demon does 2% more, for the last point.'
        },
        rot: [
          [10, 60, 'Demon', function (L) { return L >= 20 ? 'Voidwalker when you’re alone: it takes the hits, and once you count eating you get through quests as fast as with the Succubus. Succubus in a group: 10 to 20% more damage.' : 'Voidwalker to hold the enemy while you’re alone.'; }],
          [4, 60, 'Corruption', 'First on every enemy that will live 9 seconds.'],
          [8, 60, 'Bane of Agony', 'Straight after. It hits harder the longer it runs, so skip it on enemies that die in under 12 seconds.'],
          [30, 60, 'Siphon Life', 'On enemies that will live 15 seconds.'],
          [1, 60, 'Immolate', function (L) { return L >= 40 ? 'Skip it now. On tougher enemies, Wrack is a better use of the time and the mana.' : 'On tougher enemies. It adds about 6% damage, but you use 50 to 100% more mana.'; }],
          [25, 60, 'Shadow Bolt on Shadow Trance', 'Only when Nightfall makes it instant.'],
          [40, 45, 'Wrack', 'On elites and bosses, instead of your wand: 20 to 30% more damage.', 'Wrack (for elites)'],
          [1, 45, 'Wand', function (L) { return L >= 40 ? 'Everything else is wand time. Wrack does more damage, but it uses nearly half your mana on each enemy, so with the drinking it’s no quicker yet.' : 'Everything else is wand time. It does as much damage as Shadow Bolt for no mana.'; }],
          [46, 60, 'Wrack', 'Your filler whenever your damage-over-time spells are up. It uses about a third of your mana on each enemy. When you run low, go back to your wand.', 'Wrack for every fight'],
          [6, 60, 'Life Tap', 'Below about 20% mana, while your health is good.']
        ],
        tips: [
          [20, 60, 'Elites and bosses', 'Curse of the Elements too, if the fight lasts over half a minute. A curse and a bane can be up together.'],
          [10, 45, 'Your wand', 'It’s your most important item until 46. One point of wand damage a second is worth about 5 spell power.'],
          [4, 60, 'Several enemies', 'Corruption and Bane of Agony on everything your demon holds. Fear one that comes for you, but look first: feared enemies run into others.'],
          [10, 60, 'Soul Shards', 'Drain Soul on an enemy as it dies gives one. Your Healthstone, Soulstone and demons need them.'],
          [12, 60, 'In trouble', 'Health Funnel heals your demon, and Drain Life heals you.']
        ],
        proof: 'Tested alone against one enemy of your level, at every level from 11 to 60, counting the eating and drinking after each kill. The simulator can’t show how well a Voidwalker holds an enemy, how far you stand, or hits cutting Wrack short, so the talents for those are my judgement. They cost about 1% in a quest fight.',
        differ: ['Guides take Improved Drains, Soul Harvest and Fel Concentration in the teens. They add nothing while your wand is your filler. Fel Concentration comes at 46 here, when Wrack takes over.',
          'Guides often fill with Shadow Bolt. Up to 40 your wand does as much for no mana.',
          'If you don’t mind drinking, Destruction with Conflagrate does 4 to 12% more damage from 25 to 39, for 30 to 80% more mana.'] },
      { k: 'demo', n: 'Demonology', role: 'Dungeons and raids', plan: 'hv', stat: 'SP',
        head: 'The strongest in a group from 35', road: [[20, 'Demonic Sacrifice'], [25, 'Demonic Brand'], [33, 'Soul Link'], [40, 'Demonic Pact'], [48, 'Soul Fire']],
        climb: [12, 13, 15, 16, 28, 33, 37, 41, 50, 54, 60, 77, 88, 99, 104, 109, 118, 123, 128, 139, 144, 162, 177, 185, 197, 201, 231, 261, 269, 280, 308, 343, 413],
        sum: 'For dungeons only. From level 35 it does 20 to 55% more damage to one enemy than Affliction, as long as someone else holds it. Use it as your second spec at 40, or respec around 31 if you mostly run dungeons.',
        why: {
          'Unholy Power': 'Your demon does 10% more.',
          'Improved Imp': 'Firebolt hits 30% harder.',
          'Fel Vitality': '15% more mana for you and your demon.',
          'Demonic Sacrifice': 'Leads to Soul Link now, and matters for its own sake at 40.',
          'Demonic Energies': 'Life Tap feeds your demon too.',
          'Demonic Embrace': 'A little more health, which is what Life Tap spends.',
          'Decimation': 'Searing Pain does 6% more. From 48, once an enemy is below 35% health, Soul Fire is quick and costs no Soul Shard.',
          'Demonic Brand': 'Searing Pain marks the enemy, and your Imp’s next six hits do extra damage.',
          'Demonic Knowledge': 'Spell damage equal to your level, for you and your demon.',
          'Soul Link': '3% more damage, and your demon takes 30% of the damage you take.',
          'Master Demonologist': '10% more Fire damage with the Imp out.',
          'Demonic Pact': 'Sacrifice the Succubus for 15% more Fire damage and keep the Imp out as well.',
          'Suppression': 'Two points for 2% more hits.',
          'Bane': 'Immolate is half a second faster, and from 48 Soul Fire is two seconds faster.',
          'Aftermath': 'Immolate hits 50% harder at the start.',
          'Ruin': 'Your Fire crits do double damage.',
          'Agonizing Flames': '10% more damage from every fire spell, and 10% more Searing Pain crits.'
        },
        rot: [
          [10, 60, 'Demon', function (L) { return L >= 40 ? 'Summon the Succubus, use Demonic Sacrifice, then summon the Imp: 15% more Fire damage and the Imp together.' : 'Imp. It stays at range, and Blood Pact helps your group.'; }],
          [20, 60, 'Packs: Rain of Fire', 'On three or more enemies, once the tank has them. On four it does about 70% more damage than burning them down one at a time.', 'Rain of Fire for packs'],
          [26, 60, 'Searing Pain', 'It puts Demonic Brand on the enemy for 10 seconds. Never let it drop.'],
          [48, 60, 'Soul Fire', 'Once the enemy is below 35% health, Searing Pain sets off Decimation. Cast Soul Fire each time it’s ready: it takes 2.4 seconds then, and costs no Soul Shard.', 'Soul Fire without a Soul Shard'],
          [4, 60, 'Corruption', 'Keep it up.'],
          [8, 60, 'Bane of Agony', 'Keep it up in fights over 12 seconds.'],
          [10, 60, 'Immolate', 'Keep it up.'],
          [1, 60, 'Searing Pain again', 'It’s your filler, and Demonic Brand halves its threat.'],
          [6, 60, 'Life Tap', 'Early and often: this spec burns mana.']
        ],
        tips: [
          [20, 60, 'Bosses', 'Curse of the Elements as well: up to 8% more damage in fights over half a minute.'],
          [30, 60, 'Alone', 'Stay Affliction for questing. With a Voidwalker out this build loses its lead.']
        ],
        proof: 'Tested with somebody else holding the enemies, one at a time and in packs of two to five. It was compared with Affliction and Destruction at every level. In the latest raid tests (22 Dec) it’s also the best Warlock spec: 1,148 damage a second, against 1,097 for Affliction and 1,080 for Destruction.',
        differ: ['Several guides rank Affliction first for raids. The simulator puts Demonology 5% ahead of it since the December hotfixes.'] }
    ],
    Druid: [
      { k: 'cat', n: 'Feral cat', role: 'Questing', plan: 'lv', stat: 'S',
        head: function (L) { return L < 20 ? 'A bear until 20, then a cat' : 'Quest as a cat'; }, road: [[16, 'Swipe'], [20, 'Cat Form'], [24, 'Rake'], [30, 'Travel Form'], [40, 'Shifting Power'], [46, 'Naturalist'], [56, 'Nature’s Majesty']],
        climb: [14, 16, 16, 18, 22, 49, 53, 66, 78, 80, 89, 111, 112, 113, 115, 120, 143, 144, 145, 155, 157, 180, 175, 179, 183, 189, 240, 254, 259, 276, 315, 350, 406],
        sum: 'From 20, nothing else a Druid can do is as quick alone. Killing an enemy, recovering and running to the next takes a cat 20 to 23 seconds, a caster at least 27 and a bear at least 30.',
        why: {
          'Ferocity': 'Claw, Rake, Maul and Swipe cost 5 less energy or rage: 4% more damage as a bear, and 7 to 12% as a cat.',
          'Feral Swiftness': 'A cat runs 30% faster, which gets you through quests 8 to 9% quicker from level 20. 4% more dodge from the start.',
          'Thick Hide': 'More armour: about 5% less health lost as a bear, and 2% as a cat.',
          'Feral Charge': 'Leap to the next enemy: about 5% quicker through quests. In Bear Form it roots the enemy and stops a spell.',
          'Sharpened Claws': '6% more critical strikes: 7% more damage.',
          'Savage Fury': 'Claw and Rake hit 10% harder: 7% more damage.',
          'Predatory Strikes': 'Attack power worth one and a half times your level: 8% more damage.',
          'Blood Frenzy': 'Critical hits give an extra combo point: 3% more damage now, 9% by 60.',
          'Leader of the Pack': '3% more critical strikes for you and your group: 4% more damage.',
          'Natural Instinct': 'Critical hits do more: 2% more damage now, 5% by 60.',
          'Predatory Discipline': 'Ferocious Bite keeps the energy you have left. It adds little until 40, then about 6%, and it opens Shifting Power.',
          'Feral Instinct': 'One point, to open Rend and Tear. You’re also a little harder to spot when you prowl.',
          'Rend and Tear': '15% more damage to anything that’s bleeding, and Rake keeps it bleeding: 9% more in all.',
          'Shifting Power': 'Turns mana into 40 energy. Alone you have the mana for it in about two fights out of five: 8% more damage.',
          'Heart of the Wild': 'More Strength as a cat and more Stamina as a bear. It adds only 2% damage, but it opens Naturalist.',
          'Naturalist': 'Everything you do hits 10% harder. Alone that makes each kill about a seventh shorter, because you start every fight with full energy.',
          'Genesis': 'Rake and Rip do 10% more: 3% in all. It opens the next row.',
          'Nature’s Majesty': '4% more critical strikes: 8% more damage.',
          'Nature’s Reach': '4% more hits: 5% more damage. It takes the place of hit rating on your gear.',
          'Natural Shapeshifter': 'The last point: Shifting Power and changing form cost 10% less mana.'
        },
        rot: [
          [1, 60, 'Before you set off', function (L) { return 'Mark of the Wild' + (L >= 6 ? ' and Thorns' : '') + (L >= 20 ? ', then Cat Form. Stay in it: you can eat and drink as a cat.' : L >= 10 ? ', then Bear Form. Stay in it: you can eat and drink as a bear.' : '.'); }],
          [1, 9, 'Moonfire', 'Once on each enemy, from level 4.'],
          [1, 9, 'Wrath', 'Everything else until Bear Form comes at 10.'],
          [12, 19, 'Enrage', 'Three seconds before you pull, so you start with some rage.'],
          [18, 60, 'Faerie Fire', 'On the way in. It costs nothing in a form, and it takes off some of their armour: 3 to 5% more damage.'],
          [10, 19, 'Maul', 'Your main attack, whenever you have the rage.'],
          [16, 19, 'Swipe', 'When you have 25 rage to spare.'],
          [24, 60, 'Rake', 'Keep it on the enemy until it’s nearly dead. Without it you do 9 to 17% less damage.'],
          [20, 60, 'Rip', function (L) { return L >= 24 ? 'At four combo points, if the enemy will live another 8 seconds. In a long fight it’s 7 to 20% more damage than biting.' : 'At three combo points, if the enemy will live another 4 seconds.'; }],
          [24, 60, 'Ferocious Bite', 'At four points when Rip isn’t worth it, or at two when the enemy is nearly dead.'],
          [40, 60, 'Shifting Power', 'At 55 energy or less. On elites and bosses use it every time: 15 to 19% more damage. On ordinary enemies, only while you have mana to spare.'],
          [20, 60, 'Claw', 'Whenever nothing above is ready. It builds your combo points.']
        ],
        tips: [
          [16, 60, 'Three or more enemies', 'Bear Form and Swipe. It takes longer than killing them one at a time as a cat, but you lose 10 to 35% less health. Against one or two, stay a cat.'],
          [10, 60, 'Low on health', 'Eat without leaving your form. Healing yourself means leaving it, and going back costs over half your base mana, so heal when you’re down to about half.'],
          [14, 60, 'In trouble', 'Change to Bear Form and use Bash: while the enemy is stunned, leave the form and heal. Any change of form also frees you from roots and slows.'],
          [20, 60, 'In a group', 'Get behind the enemy and carry on with Claw. Use Shred only when Clearcasting makes it free.'],
          [20, 60, 'Your weapon', 'In a form only its damage a second counts, not its speed. Carry whichever two-hander hits hardest.']
        ],
        proof: 'Tested alone against one enemy of your level, at every level from 10 to 60: the kill, the run to the next, the healing, eating and drinking, and how big a fight you could win. Two things are my own estimates. One is your attributes below 60: they follow Brakka’s and Dexxis’s, because no Druid of yours has been read yet. The other is Feral Charge, which I count as 1.3 seconds saved on each enemy.',
        differ: ['Guides often start with Furor, which gives back energy when you change form. Alone you hardly ever change, so it adds nothing. One popular order that starts with it, and leaves Ferocity and Savage Fury to the end, takes 8 to 19% longer on each enemy from level 20.',
          'Guides say to Shred from behind. With these talents Claw does as much or more even there, because it costs so much less energy.',
          'Opening from Prowl isn’t worth it on ordinary enemies. Ravage adds 5% at best in a short fight, and you walk to every enemy 30% slower.',
          'In the original game a form ignored your weapon. Here you hit as hard as your weapon does, so it’s the first slot to keep up.'] },
      { k: 'bear', n: 'Bear tank', role: 'Tanking dungeons', plan: 'hv', stat: 'T',
        head: 'Tank dungeons as a bear, from 40', road: [[45, 'Heart of the Wild'], [50, 'Naturalist'], [55, 'Rend and Tear']], from: 40,
        climb: [33, 42, 45, 51, 59, 66, 68, 77, 103, 108, 173, 227, 233, 224, 234, 263, 314, 316, 318, 321, 325, 361, 390, 388, 408, 421, 447, 502, 536, 579, 623, 692, 865],
        sum: 'For dungeons only. The 31 points you have at 40 are exactly enough for Lacerate, Primal Bite and all your dodge. Bears tank well: next to a Warrior or Paladin in the same gear, they make a little less threat and need a little more healing.',
        why: {
          'Ferocity': 'Swipe, Maul and Primal Bite cost 5 less rage: 14% more threat on a pack, 5% on one enemy.',
          'Feral Swiftness': '4% more dodge: you last 5% longer.',
          'Thick Hide': 'More armour: you last 6% longer.',
          'Feral Instinct': 'Swipe hits 30% harder: 19% more threat on a pack.',
          'Savage Fury': 'Swipe and Maul hit 10% harder: 7% more threat on a pack. Lacerate needs it too.',
          'Sharpened Claws': '6% more critical strikes: 7 to 9% more threat.',
          'Feral Charge': 'Gets you to a loose enemy at once, and stops a spell. The simulator can’t show that, so it’s my call.',
          'Lacerate': 'Your best button on one enemy: a third more threat, and nearly half as much again on a boss.',
          'Predatory Strikes': 'Attack power worth one and a half times your level: 4 to 5% more threat.',
          'Blood Frenzy': 'Every critical hit gives 5 rage: 4 to 5% more threat.',
          'Leader of the Pack': '3% more critical strikes for the whole group, and 4% more threat for you.',
          'Natural Reaction': '10% more dodge, and 5 rage each time: you last 13% longer, with 4 to 7% more threat.',
          'Primal Bite': 'A big bite every 6 seconds: 11% more threat on one enemy or a boss.',
          'Heart of the Wild': '20% more Stamina as a bear: you last 13% longer.',
          'Naturalist': 'Everything hits 10% harder: 9 to 10% more threat.',
          'Rend and Tear': '15% more damage to anything that’s bleeding, and Lacerate keeps it bleeding: 10% more threat on one enemy.',
          'Natural Instinct': 'Critical hits do more: 2 to 3% more threat.',
          'Shredding Attacks': 'Lacerate costs 3 less rage: 5 to 6% more threat on one enemy.'
        },
        rot: [
          [10, 60, 'Before the pull', function (L) { return 'Mark of the Wild on everyone and Thorns on you.' + (L >= 12 ? ' Enrage three seconds before you go: about 11% more threat in a short fight.' : '') + (L >= 18 ? ' Pull with Faerie Fire.' : ''); }],
          [10, 60, 'Demoralizing Roar', 'Early in every fight. It costs 3% of your threat and takes about a fifth off what they do to you.'],
          [16, 60, 'Packs: Swipe', 'Your main attack on three or more. It hits three of them, so move to another enemy after each one and none gets away.', 'Swipe for packs'],
          [40, 60, 'Primal Bite', 'Every time it’s ready. On a pack, only when you have rage left after Swipe.'],
          [40, 60, 'Lacerate', 'Your main attack on one enemy. It stacks to five: carry on after that, because the threat keeps coming.'],
          [10, 60, 'Maul', function (L) { return L >= 40 ? 'Only above 50 rage. Used sooner it takes the rage from Lacerate, and you lose up to 6% of your threat.' : 'Your main attack on one enemy.'; }]
        ],
        tips: [
          [10, 39, 'Before 40', 'Your questing talents will do for dungeons: just stay in Bear Form. You hold a pack nearly as well as this build would. On one enemy it’s 40 to 46% less threat from level 30, because you have no Lacerate.'],
          [16, 60, 'Four or more enemies', 'This is where bears have to work. Stay on one target and the fourth enemy gets almost no threat, so the healer pulls it. Change target with every Swipe and all four stay on you.'],
          [10, 27, 'One gets loose', 'Growl brings it back, every 8 seconds.'],
          [28, 60, 'Some get loose', 'Growl brings one back, and Feral Charge gets you to it. Challenging Roar brings all of them back for 6 seconds, once in 10 minutes.'],
          [36, 43, 'In trouble', 'Frenzied Regeneration turns your rage into health for 10 seconds.'],
          [44, 60, 'In trouble', 'Barkskin takes a fifth off physical damage for 15 seconds, once a minute. Frenzied Regeneration turns your rage into health.']
        ],
        proof: 'Tested in dungeon conditions at every level from 40 to 60: one enemy, a pack of three, and a boss. Half the score is threat, and half is how long you’d last without a heal. What Feral Charge and Demoralizing Roar are worth is my own reckoning.',
        vs: ['Against a Warrior or a Paladin', 'At 60 I put the bear beside the simulator’s own Warrior and Paladin tanks, all in blue dungeon gear of the same level. It makes 5 to 25% less threat than they do on one enemy, but holds three as evenly as the Paladin. Against packs their shields soak up far more: with no healer, the Paladin lasts nearly three times as long. The harder the hits, the closer it gets: it goes down 12 to 22% sooner on a dungeon boss, and outlasts them both on a raid boss. With raid buffs its threat is within 5% of the Warrior’s.'],
        differ: ['Some guides leave out Natural Reaction and put nine points in Balance. That makes the same threat, but you go down 11 to 12% sooner. Blizzard raised Natural Reaction to 10% dodge on 7 December.',
          'The simulator’s own bear build differs from this one by two points: it takes Predatory Discipline and Shifting Power, for when you play as a cat. Blood Frenzy in their place is 5% more threat.',
          'Guides use Maul from about 35 rage. Waiting for 50 leaves more for Lacerate and Primal Bite: about 2% more threat on one enemy.'] }
    ]
  };
  /* Also coming up, by class; [level, what]. */
  var SOON = { Shaman: [[12, 'Fire Nova'], [20, 'Ghost Wolf'], [26, 'Magma Totem'], [32, 'Chain Lightning'], [40, 'mail armour'], [40, 'riding (about 100 gold)'], [40, 'your second spec']],
    Warlock: [[20, 'the Succubus'], [30, 'the Felhunter'], [40, 'the Felsteed (a free mount)'], [40, 'your second spec']],
    Druid: [[10, 'Bear Form'], [14, 'Bash'], [16, 'Aquatic Form'], [20, 'Cat Form'], [26, 'Dash'], [30, 'Travel Form'], [36, 'Frenzied Regeneration'], [40, 'Dire Bear Form'], [40, 'Innervate'], [40, 'your second spec'], [44, 'Barkskin']] };
  var HANDY = {
    Shaman: ['Astral Recall is a second hearthstone, with a 15-minute cooldown.', 'Totems only work near you, so place them as the fight starts.', 'Improved Ghost Wolf makes Ghost Wolf instant, which speeds up every herb run.',
      'Water Breathing lets you pick Stranglekelp without coming up for air.'],
    Warlock: ['A curse and a bane can be on the same enemy together.', 'Your Enchanting makes your wands, and staves and off-hands only you can use. Your Tailoring makes cloth armour and bags.',
      'Your Enchanting also turns green items you don’t need into dust and essences. The Cloth & dust tab shows what they fetch.'],
    Druid: ['Teleport: Moonglade comes with the Bear Form quest and has no cooldown. Most of your class quests go there.', 'Travel Form, from 30, is 40% faster than running, anywhere outdoors. It’s instant, so use it for every errand.']
  };

  /* ---------- Class quests, Horde side ----------
     The quest names in “quotes” in a title, and those in `now`, are matched with your quest log; `fin` names a chain's last quests. Ticks you make yourself are kept
     in this browser (wowf-cqdone) under the class and title, so changing a title loses its tick. */
  var CQ = {
    Shaman: [
      { l: 4, t: 'Earth totem: “Call of Earth”', b: 'Orcs and Trolls: Canaga Earthcaller in Durotar. Tauren: Seer Ravenfeather in Mulgore. It stays in your starting zone.' },
      { l: 10, t: 'Fire totem: “Call of Fire”', b: 'Your Shaman trainer starts it (Swart in Razor Hill, Narm Skychaser in Bloodhoof Village, or the Orgrimmar and Thunder Bluff trainers), then Kranal Fiss on the hill north of the Crossroads in The Barrens. Expect a fair amount of walking between Durotar and The Barrens.' },
      { l: 20, t: 'Water totem: “Call of Water”', b: 'Your Shaman trainer sends you to Islen Waterseer, on the coast south of Ratchet. The route covers The Barrens, the Thousand Needles pass, Hillsbrad Foothills, Ashenvale and Silverpine Forest: one to two hours, so give it a whole session.' },
      { l: 30, t: 'Air totem: “Call of Air”', b: 'Searn Firewarder in Orgrimmar or Xanis Flameweaver in Thunder Bluff sends you to Prate Cloudseer in Thousand Needles. One step, no fighting.' },
      { l: 30, t: 'Class weapon', b: '“Call of Air” opens the Rage of the Storm chain: Razorfen Kraul, Twisted Totems from four zones, Thousand Needles and Alterac Mountains. Choose Rage of the Storm for Enhancement: 16 Strength and a 3.6 swing suit Windfury. Everyone also gets the Elementalist’s Guard shield. It’s meant for a group of Shamans at 30 to 35.' }
    ],
    Warlock: [
      { l: 10, t: 'Voidwalker', now: ['Creature of the Void'], b: 'Orcs and Trolls: Ophek in Razor Hill, then Gan’rul Bloodeye in Orgrimmar, with a trip to Skull Rock. Undead: Ageron Kargal in Brill, then Carendin Halgar in the Undercity.' },
      { l: 20, t: 'Succubus or Incubus', b: 'Orcs start with Gan’rul or Cazul, Undead with Carendin; as a Troll, ask Gan’rul first. The routes run through Silverpine Forest, the Wetlands, Ratchet and Fallen Sky Lake. You also get a Small Soul Pouch.' },
      { l: 30, t: 'Felhunter', b: 'Your trainer sends you to Strahad Farsan’s tower in Ratchet. Collect three book pieces in Hillsbrad Foothills, Thousand Needles and the Wetlands, visit Jorah Annison in the Undercity, then summon in Ratchet. You also get a Box of Souls.' },
      { l: 40, t: 'Felsteed', b: 'Zevrost in Orgrimmar or Kaal Soulreaper in the Undercity starts it, then Strahad Farsan in Ratchet teaches Summon Felsteed on the spot: a free mount, with Apprentice Riding.' },
      { l: 60, t: 'Dreadsteed', b: 'A long chain that ends with a ritual in Dire Maul, for an epic summoned mount. It teaches Journeyman Riding when you finish it.' }
    ],
    Druid: [
      { l: 10, t: 'Bear Form', now: ['Heeding the Call', 'Great Bear Spirit', 'Back to Thunder Bluff', 'Body and Heart', 'The Great Ursera Spirit', 'Strength and Mercy'], fin: ['Body and Heart', 'Strength and Mercy'],
        b: 'Do it as soon as you’re 10. Tauren: Turak Runetotem in Thunder Bluff, the Great Bear Spirit in Moonglade, then a fight at the Moonkin Stone in The Barrens, west of Camp Taurajo. Skyborne: Lotheluum Starbreeze on Zephras Isle, then a bear in a cave on the cliff top.' },
      { l: 14, t: 'Cure Poison', now: ['Lessons Anew', 'Power over Poison'], fin: ['Power over Poison'], b: 'Turak Runetotem again, by way of Moonglade, the Crossroads and a pool on Dreadmist Peak in The Barrens.' },
      { l: 16, t: 'Aquatic Form', now: ['A Lesson to Learn', 'Trial of the Lake', 'Trial of the Sea Lion', 'Aquatic Form'], fin: ['Aquatic Form'],
        b: 'Turak Runetotem sends you to Moonglade, to dive in the lake for a bauble. Then find two halves of a pendant under water, off the coast of Silverpine Forest and in the Sludge Fen in The Barrens. One reward is the Idol of Shifting Tides, which takes 40 mana off every change of form.' },
      { l: 20, t: 'Cat Form', now: ['The Great Cat Spirit', 'The Great Windborne Cat Spirit', 'To Thunder Bluff'], fin: ['To Thunder Bluff'],
        b: 'Do it the moment you reach 20. Turak Runetotem sends you to the cat spirit in the south of Moonglade, then for three relics in the Stormrage Barrow Dens. Touch the statue inside, out of any form, and it hides you for five minutes: enough to walk past everything.' },
      { l: 50, t: 'Class reward from the Sunken Temple', now: ['Bloodpetal Poison', 'A Better Ingredient'], fin: ['A Better Ingredient'], b: 'Torwa Pathfinder in Un’Goro Crater starts it, and it ends inside the temple. Choose the Grizzled Pelt: 17 Strength, 16 Agility and 13 Stamina suit a cat and a bear.' }
    ]
  };
  var SLOTS = [['TWO', 'Weapon'], ['HEAD', 'Head'], ['NECK', 'Neck'], ['SHOULDER', 'Shoulders'], ['BACK', 'Back'], ['CHEST', 'Chest'], ['WRIST', 'Wrists'],
    ['HANDS', 'Hands'], ['WAIST', 'Waist'], ['LEGS', 'Legs'], ['FEET', 'Feet'], ['FINGER', 'Rings'], ['TRINKET', 'Trinkets'], ['RANGED', 'Wand']];
  var RANGED = { Shaman: 'Totem', Druid: 'Idol' };  /* what goes in the ranged slot, when it isn't a wand */
  var FORM = { cat: 1, bear: 1 };  /* these fight in a form: a weapon's damage a second counts, but not its speed */
  var WNAME = { S: 'Strength', I: 'Intellect', A: 'Agility', T: 'Stamina', P: 'Spirit', AP: 'attack power', SP: 'spell power', H: 'healing', SS: 'shadow damage', SF: 'fire damage', SN: 'nature damage',
    CR: '1% crit', HR: '1% hit', HA: '1% haste', MP: 'mana per 5 sec', DPS: 'weapon damage a second', WD: 'wand damage a second', DO: '1% dodge', EX: '1% Expertise', DE: 'Defense', ARM: '10 armour' };
  var TXT = [['S', 'Str'], ['A', 'Agi'], ['T', 'Sta'], ['I', 'Int'], ['P', 'Spi'], ['AP', 'attack power'], ['SP', 'spell power'], ['H', 'healing'], ['SS', 'shadow damage'], ['SF', 'fire damage'],
    ['SN', 'nature damage'], ['MP', 'mana per 5 sec']], PCT = [['CR', 'crit'], ['HR', 'hit'], ['EX', 'Expertise'], ['HA', 'haste']], TANK = [['ARM', 'armour'], ['DE', 'Defense']];
  /* What to call each slot in a sentence: [name, 1 if it's plural]. */
  var NOUN = { TWO: ['weapon'], HEAD: ['helm'], NECK: ['necklace'], SHOULDER: ['shoulders', 1], BACK: ['cloak'], CHEST: ['chest piece'], WRIST: ['bracers', 1], HANDS: ['gloves', 1], WAIST: ['belt'], LEGS: ['leggings', 1], FEET: ['boots', 1],
    FINGER: ['rings', 1], TRINKET: ['trinkets', 1], RANGED: ['wand'] };
  var PREP = { 'Before the fight': 1, 'Demon': 1, 'Packs: Rain of Fire': 1, 'Before you set off': 1, 'Enrage': 1, 'Faerie Fire': 1, 'Before the pull': 1, 'Demoralizing Roar': 1, 'Packs: Swipe': 1 }, SHORT = { 'At 5 Maelstrom stacks: Lightning Bolt': 'Lightning Bolt at 5 stacks', 'Nature’s Swiftness, then Healing Wave': 'Nature’s Swiftness' };
  var specK = store.get('wowf-bbspec', ''), viewL = 0;

  function cls() { return window.WOWF_CHAR().cls; }
  function specs() { return SPECS[cls()] || null; }
  function spec() { var l = specs(); if (!l) return null; for (var i = 0; i < l.length; i++) if (l[i].k === specK) return l[i]; return l[0]; }
  function chSync() { var c = M.ch(); return c && !c.stub && c.cls === cls() ? c : null; }
  function txt(v, L) { return typeof v === 'function' ? v(L) : v; }

  /* ---------- Weights: what a stat is worth at a level, between the levels tested ---------- */
  function lerp(t, L) {
    var ks = Object.keys(t).map(Number).sort(function (a, b) { return a - b; }), a = ks[0], b = ks[ks.length - 1];
    ks.forEach(function (k) { if (k <= L) a = k; });
    for (var i = ks.length - 1; i >= 0; i--) if (ks[i] >= L) b = ks[i];
    if (L <= ks[0]) b = a = ks[0];
    var f = b > a ? (L - a) / (b - a) : 0, x = t[a], y = t[b], out = {};
    if (typeof x === 'number') return x * (1 - f) + y * f;
    Object.keys(x).concat(Object.keys(y)).forEach(function (k) { out[k] = (x[k] || 0) * (1 - f) + (y[k] || 0) * f; });
    return out;
  }
  function weights(k, L) { return lerp(G.w[k], L); }
  function perPoint(k, L) { return lerp(G.pct[k], L); }
  function sum(st, w, slot) {
    var v = 0;
    Object.keys(st || {}).forEach(function (k) {
      if (k === 'DPS') v += st[k] * (slot === 'RANGED' ? w.WD || 0 : w.DPS || 0);
      else if (k === 'SPD') v += slot === 'TWO' ? st[k] * (w.SPD || 0) : 0;
      else v += st[k] * (w[k] || 0);
    });
    return v;
  }
  /* A gear-data row is [name, quality, level, stats, sources, 1 if it can be sold, weapon damage a second, speed, 3 for mail]. */
  function scoreId(id, k, w, slot) {
    var r = G.items[id], x = (G.x[k] || {})[id], v = r ? sum(r[3], w, slot) : 0;
    if (!r) return 0;
    if (x) return x + (r[3].T || 0) * (w.T || 0);
    if (r[6]) v += r[6] * (slot === 'RANGED' ? w.WD || 0 : w.DPS || 0) + (slot === 'TWO' ? (r[7] || 0) * (w.SPD || 0) : 0);
    return v + (slot === 'TWO' ? extra(k, id) : 0);
  }
  /* What a weapon's speed, procs and uses did in the simulator (for a Druid, only its procs and uses). */
  function extra(k, id) { return ((G.xr || {})[k] || {})[id] || 0; }
  function best(k, slot, L, w) {
    var shaman = k === 'enh' || k === 'resto';
    return ((G.pool[k] || {})[slot] || []).filter(function (id) { var r = G.items[id]; return r && r[2] <= L && !(shaman && L < 40 && r[8] === 3); })
      .map(function (id) { return { id: id, v: scoreId(id, k, w, slot) }; }).filter(function (x) { return x.v > 0.3; })
      .sort(function (a, b) { return b.v - a.v; });
  }
  /* What your character has on in a slot, scored the same way. Needs the stats the refresh saves with each item. */
  function worn(slot, w) {
    var c = chSync(), g = c && c.gear, keys = slot === 'TWO' ? ['MAIN_HAND', 'OFF_HAND'] : [slot], out = { items: [], v: 0, known: !!g };
    if (!g) return out;
    keys.forEach(function (s) {
      (g[s] || []).forEach(function (x) {
        var st = x[2], v = st && typeof st === 'object' ? sum(st, w, s === 'MAIN_HAND' ? 'TWO' : s) : G.items[x[0]] ? scoreId(x[0], (spec() || {}).k, w, s === 'MAIN_HAND' ? 'TWO' : s) : null;
        var ex = (G.x[(spec() || {}).k] || {})[x[0]];
        if (ex) v = ex + ((st || {}).T || 0) * (w.T || 0);
        else if (v != null && s === 'MAIN_HAND' && st && st.SPD) v += extra((spec() || {}).k, x[0]);
        if (v == null) out.known = false;
        out.items.push({ id: x[0], n: x[1] || 'Item ' + x[0], v: v || 0 }); out.v += v || 0;
      });
    });
    return out;
  }
  /* The best pick for a slot: one item, two rings or trinkets, or for a caster the better of a staff and a one-hander with an off hand. */
  function pick(k, slot, L, w) {
    var b, m, o;
    if (slot === 'FINGER' || slot === 'TRINKET') { b = best(k, slot, L, w); return { set: b.slice(0, 2), rest: b.slice(2, 7) }; }
    b = best(k, slot, L, w);
    if (slot === 'TWO' && k !== 'enh' && !FORM[k]) {
      m = best(k, 'MAIN', L, w); o = best(k, 'OFF_HAND', L, w);
      var two = b[0] ? b[0].v : 0, duo = (m[0] ? m[0].v : 0) + (o[0] ? o[0].v : 0);
      return duo > two ? { set: [m[0], o[0]].filter(Boolean), rest: b.slice(0, 2).concat(m.slice(1, 3), o.slice(1, 3)) } : { set: b.slice(0, 1), rest: b.slice(1, 4).concat(m.slice(0, 1), o.slice(0, 1)) };
    }
    return { set: b.slice(0, 1), rest: b.slice(1, 6) };
  }

  /* ---------- Talents ---------- */
  function talentState(sp) {
    var D = DB.data[cls()], plan = D && D[sp.plan], c = chSync(), L = M.charLevel(), have = {}, total = 0;
    if (!plan) return null;
    if (c && Array.isArray(c.talents)) c.talents.forEach(function (t) { (t[2] || []).forEach(function (x) { have[x[0]] = (have[x[0]] || 0) + (+x[1] || 0); total += +x[1] || 0; }); });
    var T = D.t, first = specs()[0].k === sp.k, runs = [], cnt = {};
    plan.forEach(function (i, n) {
      cnt[i] = (cnt[i] || 0) + 1;
      var last = runs[runs.length - 1];
      if (last && last.i === i) { last.to = n + 10; last.r = cnt[i]; } else runs.push({ i: i, from: n + 10, to: n + 10, r: cnt[i], n: T[i][3], max: T[i][4], text: T[i][10] });
    });
    var out = { runs: runs, T: T, synced: !!(c && c.talents), first: first, total: total, points: Math.max(0, L - 9), L: L, extra: [], next: [] };
    if (!out.synced || !first) return out;
    /* the plan's points you don't have yet, in order, each with the level it comes at for you */
    var want = {}, seen = {};
    plan.slice(0, total).forEach(function (i) { want[T[i][3]] = (want[T[i][3]] || 0) + 1; });
    Object.keys(have).forEach(function (n) { var x = have[n] - (want[n] || 0); if (x > 0) out.extra.push(n + (x > 1 ? ' ×' + x : '')); });
    plan.forEach(function (i) {
      var n = T[i][3]; seen[n] = (seen[n] || 0) + 1;
      if (seen[n] <= (have[n] || 0) || total + out.next.length >= 51) return;
      out.next.push({ n: n, r: seen[n], max: T[i][4], lvl: Math.max(total + out.next.length + 10, 10), text: T[i][10] });
    });
    return out;
  }
  function whyOf(sp, n) { return sp.why[n] || sp.why[n.replace(/'/g, '’')] || ''; }
  function group(next) {
    var out = [];
    next.forEach(function (x) { var l = out[out.length - 1]; if (l && l.n === x.n) { l.to = x.lvl; l.r = x.r; } else out.push({ n: x.n, from: x.lvl, to: x.lvl, r: x.r, max: x.max, text: x.text }); });
    return out;
  }
  function steps(l) { return '<ol class="steps">' + l.map(function (x) { return '<li' + (x[3] ? ' class="done"' : '') + '><span class="lv">' + esc(x[0]) + '</span><span>' + x[1] + '<span class="note">' + esc(x[2]) + '</span></span></li>'; }).join('') + '</ol>'; }
  function talentRow(sp, S) {
    if (!S) return '';
    var h = '', val = 'Levels 10 to 60', free = S.points - S.total, mine = S.first && S.synced;
    if (mine) {
      if (S.extra.length) h += '<p>' + esc('You have ' + M.listAnd(S.extra) + ' that the plan takes later or not at all. That’s fine to keep: the list below carries on from where you are.') + '</p>';
      else h += '<p>' + esc('Your ' + M.plural(S.total, 'point') + (S.total === 1 ? ' matches' : ' match') + ' the plan.' + (free > 0 ? ' You have ' + M.plural(free, 'point') + ' to spend now.' : '')) + '</p>';
      val = free > 0 && S.next.length ? M.plural(free, 'point') + ' to spend' : S.next.length ? (S.extra.length ? 'Off plan' : 'On plan') + ', next at ' + S.next[0].lvl : 'All done';
      if (S.next.length) h += steps(group(S.next).slice(0, 5).map(function (x) {
        var now = x.from - 9 <= S.points;
        if (now && x.to - 9 > S.points) now = false, x.lab = 'Up to ' + x.to;
        return [now ? 'Now' : x.lab || (x.from === x.to ? 'At ' + x.from : x.from + '–' + x.to), '<b>' + esc(x.n) + '</b> ' + x.r + '/' + x.max, whyOf(sp, x.n) || x.text];
      }));
      else h += '<p>You have every point in the plan.</p>';
    } else if (!S.first) { h += '<p>' + esc('Your second spec opens at level 40. ' + (sp.k === 'demo' ? 'Before that it means a respec.' : 'Put all 31 points in at once, in any order the tree allows.')) + '</p>'; val = 'From level 40'; }
    var all = steps(S.runs.map(function (x) { return [x.from === x.to ? '' + x.from : x.from + '–' + x.to, '<b>' + esc(x.n) + '</b> ' + x.r + '/' + x.max, whyOf(sp, x.n) || x.text, mine && x.to < S.L]; }));
    var sw = (sp.swaps || []).filter(function (x) { return S.L >= x[0] && S.L <= x[1]; });
    if (sw.length) h += '<dl class="kv">' + sw.map(function (x) { return '<div><dt>' + esc(x[2]) + '</dt><dd>' + esc(x[3]) + '</dd></div>'; }).join('') + '</dl>';
    h += mine ? '<details class="more" data-keep="bb-order"><summary>The full order, 10 to 60</summary><div class="more-body">' + all + '</div></details>' : all;
    return row('Talents', esc(val), h + '<p><button type="button" class="linkish" data-goto="talents">Open the talent trees</button></p>', { h: 3, keep: 'b-talents', id: 'bb-talents' });
  }

  /* ---------- Rotation ---------- */
  function rotRow(sp, L) {
    var on = sp.rot.filter(function (r) { return L >= r[0] && L <= r[1]; }), tips = sp.tips.filter(function (t) { return L >= t[0] && L <= t[1]; }), at = {}, hd = HANDY[cls()];
    sp.rot.map(function (r) { return [r[0], r[4] || r[2]]; }).concat(SOON[cls()] || []).forEach(function (r) { if (r[0] > L && r[0] <= L + 10) (at[r[0]] = at[r[0]] || []).push(r[1]); });
    var h = '<p class="note">Use the first one that’s ready.</p><ol class="pins">' + on.map(function (r) { return '<li><b>' + esc(r[2]) + '</b><span>' + esc(txt(r[3], L)) + '</span></li>'; }).join('') + '</ol>';
    if (tips.length) h += '<details class="more" data-keep="b-tips"><summary>' + esc(M.listAnd(tips.map(function (t, i) { return i && !/^Soul/.test(t[2]) ? t[2].charAt(0).toLowerCase() + t[2].slice(1) : t[2]; }))) + '</summary><div class="more-body"><dl class="kv">' + tips.map(function (t) { return '<div><dt>' + esc(t[2]) + '</dt><dd>' + esc(t[3]) + '</dd></div>'; }).join('') + '</dl></div></details>';
    if (Object.keys(at).length || hd) h += '<details class="more" data-keep="b-soon"><summary>Coming up, and handy to know</summary><div class="more-body"><ul class="dots">' + Object.keys(at).map(function (l) { return '<li>' + esc('At ' + l + ': ' + M.listAnd(at[l]) + '.') + '</li>'; }).join('') + (hd || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></details>';
    var val = on.filter(function (r) { return !PREP[r[2]]; }).slice(0, 3).map(function (r) { return SHORT[r[2]] || r[2]; }).join(', ');
    return row('Rotation', esc(val), h, { h: 3, keep: 'b-rot', id: 'bb-rot' });
  }

  /* ---------- Gear ---------- */
  function statTxt(id, slot) {  /* a caster's staff or dagger is only as good as its stats, so its damage stays out */
    var r = G.items[id], s = r[3], k = (spec() || {}).k, out = r[6] && (k === 'enh' || FORM[k] || slot === 'RANGED') ? [r[6] + ' damage a second' + (r[7] && !FORM[k] ? ', ' + r[7].toFixed(1) + ' speed' : '')] : [];
    TXT.forEach(function (t) { if (s[t[0]]) out.push('+' + s[t[0]] + ' ' + t[1]); });
    PCT.concat(FORM[k] ? [['DO', 'dodge']] : []).forEach(function (t) { if (s[t[0]]) out.push('+' + s[t[0]] + '% ' + t[1]); });
    if (k === 'bear') TANK.forEach(function (t) { if (s[t[0]]) out.push('+' + s[t[0]] + ' ' + t[1]); });
    return out.join(', ');
  }
  function priceOf(id) { var p = M.gearPrices(), v = p && p.p && p.p[id]; return v > 0 ? v : null; }
  function qname(id) { var r = G.items[id]; return '<span class="q' + esc(r[1]) + '">' + esc(r[0]) + '</span>'; }
  /* An item's level and stats, then where it comes from and what one costs now. */
  function itemFacts(id, slot) {
    var r = G.items[id], p = r[5] ? priceOf(id) : null, st = statTxt(id, slot), src = r[4].join(', or ');
    if (p) src = src.replace(/: (watch the Auction House|buy it)/g, '');  /* the price that follows says the same */
    return '<p class="note">' + esc((r[2] > 1 ? (r[4][0].indexOf('Quest') === 0 ? 'About level ' : 'Level ') + r[2] + ': ' : '') + (st || 'works by its effect')) + '</p>' +
      '<p>' + esc(src) + '.' + (p ? ' <b class="up">' + money(p) + ' on the Auction House now.</b>' : r[5] && M.gearPrices() ? ' None listed right now.' : '') + '</p>';
  }
  /* A bear's percentages are half threat and half how long it lasts. */
  function word(k) { return k === 'resto' ? 'healing' : k === 'bear' ? 'better at tanking' : 'damage'; }
  function pctOf(d, k, L) { var p = d * perPoint(k, L); return p >= 0.95 ? Math.round(p) : p.toFixed(1); }
  function gain(d, k, L) { return d < 0.5 ? '' : '<b class="up">+' + pctOf(d, k, L) + '%</b><span class="vh"> ' + word(k) + '</span>'; }
  function gearRows(sp, L) {
    var w = weights(sp.k, L), mine = L === M.charLevel();
    return SLOTS.filter(function (s) { return s[0] !== 'RANGED' || (cls() === 'Warlock' ? true : best(sp.k, 'RANGED', L, w).length > 0); }).map(function (s) {
      var p = pick(sp.k, s[0], L, w), n = worn(s[0], w), v = p.set.reduce(function (a, x) { return a + x.v; }, 0);
      var name = s[0] === 'RANGED' && RANGED[cls()] || s[1];
      return { slot: s[0], name: name, p: p, worn: n, v: v, gain: n.known && mine ? v - n.v : null };
    }).filter(function (x) { return x.p.set.length || x.worn.items.length; });
  }
  function gearRow(sp, L, rows, now) {
    var mineL = M.charLevel(), mine = L === mineL, w = weights(sp.k, L), synced = chSync() && chSync().gear, lv2 = [mineL, Math.min(60, mineL + 5), Math.min(60, mineL + 10), 60].filter(function (x, i, a) { return a.indexOf(x) === i; });
    var known = rows.some(function (x) { return x.gain != null; }), list = rows.slice(), h = '';
    if (lv2.length > 1) h += '<fieldset><legend class="vh">Show gear for level</legend><div class="seg">' + lv2.map(function (x) {
      return '<label class="seg-opt"><input class="vh" type="radio" name="bblvl" value="' + x + '"' + (x === L ? ' checked' : '') + '><span class="seg-box">' + (x === mineL ? 'Now' : 'At ' + x) + '</span></label>';
    }).join('') + '</div></fieldset>';
    h += '<p class="note">' + esc((mine && known ? 'Biggest gains first, against what ' + (chSync().name || 'you') + ' has on.' : 'The best you can wear at level ' + L + ', from quests, dungeons, crafting and the Auction House.') + (L === 60 ? ' Raid drops are left out.' : '')) + '</p>';
    if (mine && known) list.sort(function (a, b) { return (b.gain == null ? -1 : b.gain) - (a.gain == null ? -1 : a.gain); });
    h += '<div class="sub" id="bb-slots">' + list.map(function (x) {
      var cur = x.worn.items, set = x.p.set, own = {}, has = M.listAnd(cur.map(function (c) { return c.n; }));
      cur.forEach(function (c) { own[c.id] = 1; });
      if (mine && x.gain != null && x.gain < 0.5) return '<div class="plainrow soft"><span class="slot">' + esc(x.name) + '</span>' + esc(has || 'Nothing') + ': nothing better at your level</div>';
      var b = synced && mine ? '<p>' + (cur.length ? 'You’re wearing ' + esc(has) + '.' : 'This slot is empty.') + '</p>' : '';
      b += set.map(function (i) { return (set.length > 1 ? '<h4>' + qname(i.id) + '</h4>' : '') + itemFacts(i.id, x.slot) + (own[i.id] && mine ? '<p><b>You have it.</b></p>' : ''); }).join('');
      var alts = x.p.rest.map(function (i) {
        var base = x.gain != null ? i.v - (cur.length > 1 ? Math.min.apply(null, cur.map(function (c) { return c.v; })) : cur[0] ? cur[0].v : 0) : 0;
        return '<li><div class="alt"><span>' + qname(i.id) + '</span><span>' + (x.gain != null ? gain(base, sp.k, L) : '') + '</span></div>' + itemFacts(i.id, x.slot) + '</li>';
      });
      if (alts.length) b += '<h4>Also good</h4><ul class="alts">' + alts.slice(0, 3).join('') + '</ul>';
      if (alts.length > 3) b += '<details class="more" data-ses="ga-' + x.slot + '"><summary>' + (alts.length - 3) + ' more</summary><div class="more-body"><ul class="alts">' + alts.slice(3).join('') + '</ul></div></details>';
      return row('<span class="slot">' + esc(x.name) + '</span>' + M.listAnd(set.map(function (i) { return qname(i.id); })), x.gain != null ? gain(x.gain, sp.k, L) : '', b, { ses: 'g-' + x.slot });
    }).join('') + '</div>';
    /* the weights behind it */
    var val = function (k) { return w[k] * (k === 'ARM' ? 10 : 1); };
    var order = Object.keys(w).filter(function (k) { return WNAME[k] && val(k) >= 0.1 && k !== 'T' && k !== sp.stat && !(k === 'SP' && sp.k === 'resto') && !(k === 'H'); }).sort(function (a, b) { return val(b) - val(a); });
    h += '<details class="more" data-keep="bb-weights"><summary>What each stat is worth</summary><div class="more-body"><p>' + esc('In points of ' + (sp.k === 'resto' ? 'healing' : WNAME[sp.stat]) + ', at level ' + L + '. One point is about ' + (perPoint(sp.k, L)).toFixed(2) + '% ' + (sp.k === 'bear' ? 'better: half of that is threat, and half is how long you last.' : 'more ' + word(sp.k) + '.')) + '</p><dl class="led">' +
      order.map(function (k) { return '<div><dt>' + esc(WNAME[k].charAt(0).toUpperCase() + WNAME[k].slice(1)) + '</dt><dd>' + (val(k) >= 10 ? Math.round(val(k)) : val(k).toFixed(1)) + '</dd></div>'; }).join('') +
      '</dl><p class="note">' + (w.EX ? 'Expertise means enemies dodge and parry fewer of your attacks. ' : '') + 'Items with random stats, like “of the Bear”, aren’t here. Score one yourself with these numbers.</p></div></details>';
    var up = now.filter(function (x) { return x.gain != null && x.gain >= 0.5; }).sort(function (a, b) { return b.gain - a.gain; }), any = now.some(function (x) { return x.gain != null; });
    return row('Gear', up.length ? M.plural(up.length, 'upgrade') + ', up to ' + gain(up[0].gain, sp.k, mineL) : any ? 'Nothing better yet' : 'The best in each slot', h, { h: 3, keep: 'b-gear', id: 'bb-gear' });
  }

  /* ---------- Potions and food ----------
     A kit row is [id, name, level, kind, stats, minutes, cooking recipe]. Kinds: e elixir, s scroll, k flask, f food, o weapon
     oil, p a 30-second potion, h health, m mana. For each stat only your strongest elixir or scroll counts, and only one
     elixir's 2% crit; a flask, food, an oil and your totems all add to them. */
  var KTXT = { S: 'Strength', A: 'Agility', I: 'Intellect', P: 'Spirit', T: 'Stamina', AP: 'attack power', SP: 'spell damage and healing', SD: 'spell damage', H: 'healing', SS: 'Shadow damage', SF: 'Fire damage',
    SN: 'Nature damage', MP: 'mana every 5 seconds', PD: 'damage on every hit', HP: 'health', ARM: 'armour' };
  var RXBY = {};  /* the recipe that makes an item */
  Object.keys(M.RX).forEach(function (rid) { RXBY[M.RX[rid][2]] = rid; });
  function mixes() { return M.hasProf('Alchemy'); }
  function kitW(k, L) {
    var w = weights(k, L), o = {};
    ['S', 'A', 'I', 'P', 'AP', 'SP', 'H', 'SS', 'SF', 'SN', 'MP', 'CR'].forEach(function (s) { if (w[s]) o[s] = w[s]; });
    if (k !== 'resto') o.SD = w.SP;
    if (k === 'enh' || FORM[k]) o.PD = w.DPS / (k === 'enh' ? 3 : k === 'cat' && L >= 20 ? 1 : 2.5);  /* a swing about every three seconds; a cat's every second, a bear's every two and a half */
    if (k === 'bear') { o.T = w.T; o.HP = w.T / (L >= 45 ? 18 : 15); o.ARM = w.ARM / (L < 40 ? 2.8 : 4.6); }  /* a form multiplies the armour you wear, but not a potion's */
    return o;
  }
  /* A row as you'd drink it: an alchemist's elixirs and flasks are a quarter stronger and last twice as long (Mixology). */
  function dose(r) {
    var mix = mixes() && (r[3] === 'e' || r[3] === 'k'), st = {};
    Object.keys(r[4]).forEach(function (s) { st[s] = mix && s !== 'CR' ? Math.floor(r[4][s] * 1.25) : r[4][s]; });
    return { id: r[0], n: r[1], l: r[2], k: r[3], st: st, min: r[5] * (mix ? 2 : 1), cook: r[6], mix: mix };
  }
  /* What one costs: the lower of buying it and making it, when you know how. */
  function costOf(x) {
    var n = M.now(x.id), rid = RXBY[x.id], e = rid && M.rxState(rid) === 'known' ? M.rxEval(rid) : null, make = e && !e.miss ? (e.herbs + e.other) / M.RX[rid][3] : null, buy = n && n.price != null ? n.price : null;
    var out = { buy: buy, qty: n ? n.qty : 0, make: make, cook: !!(x.cook && M.knowsRecipe(x.cook)) };
    out.min = make != null && (buy == null || make < buy) ? make : buy;
    out.ok = out.min != null || out.cook;
    return out;
  }
  function kitFor(sp, L) {
    var w = kitW(sp.k, L), pp = perPoint(sp.k, L), all = G.kit.filter(function (r) { return r[2] <= L; }).map(dose), has = {}, out = { keep: [], food: [], use: [] };
    function worth(x, on) { var v = 0; Object.keys(x.st).forEach(function (s) { if (w[s]) v += (s === 'CR' ? (on.CR ? 0 : x.st.CR) : Math.max(0, x.st[s] - (on[s] || 0))) * w[s]; }); return v; }
    all.forEach(function (x) { x.c = costOf(x); });
    /* Elixirs and scrolls: the best one, then the best to add to it, while each still adds 1% (or half a percent for under
       2s an hour). Of those nearly as good as the best (80%), the cheapest to keep up. */
    var pool = all.filter(function (x) { return (x.k === 'e' || x.k === 's') && x.c.ok; }), hourly = function (x) { return x.c.min / x.min; };
    for (var i = 0; i < 5; i++) {
      var l = pool.map(function (x) { return { x: x, g: worth(x, has) }; }).filter(function (o) { return o.g * pp >= (hourly(o.x) * 60 <= 200 ? 0.5 : 1); }).sort(function (a, b) { return b.g - a.g; });
      if (!l.length) break;
      var top = l.filter(function (o) { return o.g >= l[0].g * 0.8; }).sort(function (a, b) { return hourly(a.x) - hourly(b.x); })[0];
      Object.keys(top.x.st).forEach(function (s) { has[s] = Math.max(has[s] || 0, top.x.st[s]); });
      top.x.g = top.g; out.keep.push(top.x);
    }
    out.keep.sort(function (a, b) { return b.g - a.g; });
    function best(kind, test) {
      return all.filter(function (x) { return x.k === kind && x.c.ok && (!test || test(x)); }).map(function (x) { x.g = worth(x, {}); return x; })
        .sort(function (a, b) { return b.g - a.g || (a.c.min || 0) - (b.c.min || 0); })[0];
    }
    var oil = sp.k === 'enh' || FORM[sp.k] ? null : best('o'), flask = best('k');  /* no oil for Enhancement: it would replace the weapon imbue. A form has no use for one */
    if (oil && oil.g * pp >= 0.5) out.keep.push(oil);
    var f = best('f'), mine = best('f', function (x) { return x.c.cook; });
    if (f && f.g > 0) out.food.push(f);
    if (mine && mine.g > 0 && mine !== f) out.food.push(mine);
    var burst = best('p'), top1 = function (kind, s) { return all.filter(function (x) { return x.k === kind && x.st[s] && x.c.ok; }).sort(function (a, b) { return b.st[s] - a.st[s]; })[0]; };
    if (flask && flask.g * pp >= 0.5) out.use.push(flask);
    if (burst && burst.g > 0) out.use.push(burst);
    ['h:HEAL', 'm:MANA', 'e:HP'].forEach(function (t) { var x = top1(t.slice(0, 1), t.slice(2)); if (x && out.keep.indexOf(x) < 0) out.use.push(x); });
    /* A stronger one for your level that nobody is selling. */
    var want = all.filter(function (x) { return (x.k === 'e' || x.k === 's') && !x.c.ok && worth(x, has) * pp >= 0.5; }).sort(function (a, b) { return worth(b, has) - worth(a, has); })[0];
    out.none = want || null;
    /* The one that gives most for what it costs an hour. */
    var paid = out.keep.concat(out.food.slice(0, 1)).filter(function (x) { return x.c.min > 0; }).sort(function (a, b) { return b.g * b.min / b.c.min - a.g * a.min / a.c.min; });
    if (paid.length > 2) paid[0].value = true;
    return out;
  }
  function lasts(m) { return m >= 60 ? (m === 60 ? 'an hour' : m / 60 + ' hours') : m >= 1 ? m + ' minutes' : Math.round(m * 60) + ' seconds'; }
  function doseText(x) {
    if (x.st.HEAL) return 'About ' + x.st.HEAL.toLocaleString('en-GB') + ' health at once';
    if (x.st.MANA) return 'About ' + x.st.MANA.toLocaleString('en-GB') + ' mana at once';
    return Object.keys(x.st).map(function (s) { return s === 'CR' ? x.st[s] + '% crit' : '+' + x.st[s] + ' ' + KTXT[s]; }).join(' and ') + ' for ' + lasts(x.min);
  }
  /* One to drink or eat: what it adds, what it does, and the cheapest way to get it. */
  function kitLine(x, sp, L, why) {
    var c = x.c, t = c.cook ? 'You can cook it' : c.make != null && (c.buy == null || c.make < c.buy) ? 'Make it: ' + money(Math.round(c.make)) : c.buy != null ? money(c.buy) + ' to buy' + (c.qty < 10 ? ', only ' + c.qty + ' listed' : '') : '';
    var name = M.NAMES[x.id] ? '<button type="button" class="mk-item" data-item="' + x.id + '"><b>' + esc(x.n) + '</b></button>' : '<b>' + esc(x.n) + '</b>';
    return '<li><div class="alt"><span>' + name + (x.value ? ' <span class="chip is-good">Best value</span>' : '') + '</span><span>' + (x.g ? gain(x.g, sp.k, L) : '') + '</span></div><p class="note">' + esc((why ? why + ' ' : '') + doseText(x) + '. ' + (t ? t + '.' : '')) + '</p></li>';
  }
  function kitSum(sp, L, k) {
    var on = k.keep.concat(k.food.slice(0, 1)), tot = on.reduce(function (a, x) { return a + x.g; }, 0) * perPoint(sp.k, L), hour = 0;
    on.forEach(function (x) { hour += (x.c.min || 0) * 60 / x.min; });
    return on.length ? { pct: Math.round(tot), hour: hour >= 1 ? money(Math.round(hour)) : '' } : null;
  }
  function kitRow(sp, L, k) {
    if (!k) return '';
    var s = kitSum(sp, L, k), fish = M.profSkill('Fishing'), t = [], h = '';
    if (s) h += '<p>' + esc('All of these work together. Save them for elites and dungeons.') + '</p>';
    h += '<ul class="alts">' + k.keep.map(function (x) { return kitLine(x, sp, L, ''); }).join('') + k.food.map(function (x, i) { return kitLine(x, sp, L, i ? 'Or, from your own Cooking:' : 'Food:'); }).join('') + '</ul>';
    if (k.use.length) h += '<details class="more" data-keep="bb-use"><summary>For emergencies and big fights</summary><div class="more-body"><ul class="alts">' + k.use.map(function (x) { return kitLine(x, sp, L, ''); }).join('') + '</ul></div></details>';
    if (mixes()) t.push('Amounts include your Mixology: elixirs you drink are a quarter stronger and last twice as long.');
    t.push('Any food you eat also gives 5% more experience from kills while it lasts.');
    if (sp.k === 'enh') t.push('Skip sharpening stones and oils: they’d replace your weapon imbue.');
    if (k.use.length) t.push('Potions share one cooldown' + (cls() === 'Warlock' ? ', but your Healthstone doesn’t use it' : '') + '.');
    if (k.none) t.push(k.none.n + ' would add ' + doseText(k.none).replace(/^\+/, '') + ', but none is listed right now.');
    if (fish && fish.sk >= 20) t.push('At a campfire, your Fishing can place a Fish Bowl (a Raw Brilliant Smallfish and an Empty Vial): 8% more of every stat for an hour, once you’ve sat by the fire for a minute. It doesn’t stack with Blessing of Kings.');
    h += '<details class="more" data-keep="b-kitnotes"><summary>Good to know</summary><div class="more-body"><ul class="dots">' + t.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>';
    return row('Potions and food', s ? '<b class="up">+' + s.pct + '%</b>' + (s.hour ? ' for ' + s.hour + ' an hour' : '') : 'Nothing worth it yet', h, { h: 3, keep: 'b-kit', id: 'bb-kit' });
  }

  /* ---------- Class quests ---------- */
  var QD = store.get('wowf-cqdone', {}) || {};
  function cqState(q) {
    var k = (cls() + '-' + q.t).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80), c = chSync(), n = (/“([^”]+)”/.exec(q.t) || [])[1], now = (c && c.qnow) || [], done = (c && c.qdone) || [];
    var log = now.indexOf(n) >= 0 || (q.now || []).some(function (x) { return now.indexOf(x) >= 0; }) ? 'now' : n && done.indexOf(n) >= 0 || (q.fin || []).some(function (x) { return done.indexOf(x) >= 0; }) ? 'done' : '';
    return { q: q, key: k, log: log, done: QD[k] === true || (QD[k] !== false && log === 'done') };
  }
  function quests() { return (CQ[cls()] || []).map(cqState); }
  function openQuests(L) { return quests().filter(function (x) { return !x.done && x.q.l <= L; }); }
  function questRow(L) {
    var all = quests(), open = openQuests(L), next = all.filter(function (x) { return !x.done && x.q.l > L; }), done = all.filter(function (x) { return x.done; });
    if (!all.length) return '';
    function one(x, lab) {
      return '<li' + (x.done ? ' class="done"' : '') + '><label class="tick"><input type="checkbox" data-cq="' + esc(x.key) + '"' + (x.done ? ' checked' : '') + '><span class="cq-title">' + esc(x.q.t) + '</span></label>' +
        '<p class="note">' + esc(lab || 'Level ' + x.q.l + '.') + (x.done ? '' : ' ' + esc(x.q.b)) + '</p></li>';
    }
    function list(l, lab) { return '<ol class="cq">' + l.map(function (x) { return one(x, lab ? lab(x) : ''); }).join('') + '</ol>'; }
    var h = open.length ? list(open, function (x) { return x.log === 'now' ? 'In your quest log.' : 'Open now, from level ' + x.q.l + '.'; }) : '<p>' + esc(next.length ? 'None open at your level.' : 'You’ve done them all.') + '</p>';
    if (next.length) h += '<details class="more" data-keep="bb-cqnext"><summary>Later (' + next.length + ')</summary><div class="more-body">' + list(next) + '</div></details>';
    if (done.length) h += '<details class="more" data-keep="bb-cqdone"><summary>Done (' + done.length + ')</summary><div class="more-body">' + list(done) + '</div></details>';
    return row('Class quests', open.length ? open.length + ' to do' : next.length ? 'Next at ' + next[0].q.l : 'All done', h, { h: 3, keep: 'b-cq', id: 'bb-cq' });
  }

  /* Something nearly as good that you can make yourself. */
  function ownMake(x) {
    var mine = ['Tailoring', 'Enchanting', 'Alchemy'].filter(M.hasProf).map(function (p) { return 'Made with ' + p; }), need = x.worn.v + x.gain * 0.75;
    if (x.slot === 'FINGER' || x.slot === 'TRINKET' || !mine.length || mine.indexOf(G.items[x.p.set[0].id][4][0]) >= 0) return '';
    var o = x.p.rest.filter(function (i) { return i.v >= need && G.items[i.id][4].some(function (t) { return mine.indexOf(t) >= 0; }); })[0];
    return o ? ' Or make ' + G.items[o.id][0] + ' yourself: nearly as good.' : '';
  }

  /* The two best upgrades listed right now, for no more than the money on the Trader tab. In each slot, the cheapest one
     that gives at least 80% of the best gain on sale. `not` holds the items already named above it. */
  function buyNow(sp, rows, L, not) {
    var w = weights(sp.k, L), cap = M.store.get('wowf-gold', 50000), out = [];
    rows.forEach(function (x) {
      if (x.gain == null) return;
      var two = x.slot === 'FINGER' || x.slot === 'TRINKET', it = x.worn.items, own = it.map(function (c) { return c.id; });
      var base = two ? (it.length < 2 ? 0 : Math.min(it[0].v, it[1].v)) : x.worn.v;
      var l = best(sp.k, x.slot, L, w).map(function (i) { return { id: i.id, slot: x.name, g: i.v - base, p: G.items[i.id][5] ? priceOf(i.id) : null }; })
        .filter(function (i) { return i.p && i.p <= cap && i.g * perPoint(sp.k, L) >= 0.5 && own.indexOf(i.id) < 0; });
      if (!l.length || not[x.slot]) return;
      var top = l[0].g;
      out.push(l.filter(function (i) { return i.g >= top * 0.8; }).sort(function (a, b) { return a.p - b.p; })[0]);
    });
    return out.sort(function (a, b) { return b.g - a.g; }).slice(0, 2);
  }
  /* The best upgrade for a slot that you can go and get: listed for no more than the money on the Trader tab, or from a
     quest, a boss, a vendor or a craft. */
  function getNow(x) {
    var pair = x.p.set.length > 1, l = pair ? x.p.set : x.p.set.concat(x.p.rest), cap = store.get('wowf-gold', 50000);
    for (var i = 0; i < l.length; i++) {
      var r = G.items[l[i].id], p = r[5] ? priceOf(l[i].id) : null;
      if (p > cap) p = null;
      if (p || !/^World drop/.test(r[4][0])) return { x: x, id: l[i].id, p: p, g: pair ? x.gain : l[i].v - x.worn.v };
    }
    return null;
  }

  /* ---------- The tab ---------- */
  /* Where an item comes from, to follow its name in a sentence. */
  function from(id, p) {
    var t = G.items[id][4][0], m;
    if (p) return ', listed for ' + money(p) + ' on the Auction House now';
    if ((m = /^Quest: (.+?)(?: \(([^()]+)\))?$/.exec(t))) return ', from the quest “' + m[1] + '”' + (m[2] ? ' (' + m[2] + ')' : '');
    if ((m = /^(.+): ordinary enemies$/.exec(t))) return ', from ordinary enemies (' + m[1] + ')';
    if (/^(Made with|Sold by|Friendly|Honored|Revered|Exalted|World drop)/.test(t)) return ': ' + t.charAt(0).toLowerCase() + t.slice(1);
    return ', from ' + t;
  }
  /* What changed while you were away, when something did. Price moves are on the Herbs tab. */
  function sinceHtml() {
    var c = M.isLoaded() ? M.changes() : null, t = [];
    if (!c || (!c.up.length && !c.hotfix)) return '';
    if (c.up.length) t.push(esc(M.listAnd(c.up)));
    if (c.hotfix) t.push('<button type="button" class="linkish" data-goto="updates">new hotfix notes</button>');
    return '<p class="note">' + esc('Since ' + M.when(c.at) + ': ') + M.listAnd(t) + '.</p>';
  }
  /* The headline: spend a point, change the item that gains most, or wait for the next talent. */
  function headline(sp, S, rows, L) {
    var n = S && S.first && S.synced && S.next[0], free = n ? S.points - S.total : 0, out = { h: txt(sp.head, L), p: sp.sum, facts: [], also: '' };
    var gaps = rows.filter(function (x) { return x.gain != null && x.gain >= 0.5 && x.p.set.length; }).map(getNow).filter(function (o) { return o && o.g >= 0.5; }).sort(function (a, b) { return b.g - a.g; }), g = gaps[0], shown = {};
    function noun(x) { return x.slot === 'RANGED' && RANGED[cls()] ? [RANGED[cls()].toLowerCase()] : NOUN[x.slot]; }
    function gearSay() {
      var x = g.x, buy, own = g.id === x.p.set[0].id ? ownMake(x) : '', t = G.items[g.id][0] + from(g.id, g.p) + '.' + own;
      if (g.p) shown[x.slot] = 1;
      buy = buyNow(sp, rows, L, shown)[0];
      if (buy) t += ' Or buy ' + G.items[buy.id][0] + (buy.slot === x.name ? '' : ' (' + buy.slot.toLowerCase() + ')') + ' for ' + money(buy.p) + ' today: +' + pctOf(buy.g, sp.k, L) + '%.';
      return t;
    }
    if (free > 0) { out.h = 'Spend ' + (free > 1 ? 'your ' + free + ' talent points' : 'your talent point'); out.p = 'Next in the plan: ' + n.n + ' ' + n.r + '/' + n.max + '.' + (free > 1 && S.next[free - 1] ? ' After ' + free + ' points you’ll have ' + S.next[free - 1].n + ' ' + S.next[free - 1].r + '/' + S.next[free - 1].max + '.' : '') + ' ' + (whyOf(sp, n.n) || ''); }
    else if (g && g.g * perPoint(sp.k, L) >= 2 && (L >= 40 || S && S.first)) {  /* a second spec opens at 40, so its gear can wait */
      var w = noun(g.x), had = g.x.worn.items.length;
      out.h = (had ? 'Swap your ' : 'Get ' + (w[1] ? '' : /^[aeiou]/.test(w[0]) ? 'an ' : 'a ')) + w[0] + (sp.k === 'bear' ? ' to tank ' + pctOf(g.g, sp.k, L) + '% better' : ' for ' + pctOf(g.g, sp.k, L) + '% more ' + word(sp.k)); out.p = gearSay();
    } else if (n) { out.h = 'Next: ' + n.n + ', at level ' + n.lvl; out.p = whyOf(sp, n.n) || sp.sum; }
    if (free > 0 && g) out.facts.push(['+' + pctOf(g.g, sp.k, L) + '%', esc(G.items[g.id][0] + ', your biggest upgrade')]);
    else if (n && out.h.indexOf('Next') !== 0) out.facts.push(['Level ' + n.lvl, esc('Your next talent: ' + n.n)]);
    else if (S && !S.first && L < 40) out.facts.push(['Level 40', 'When your second spec opens']);
    return out;
  }
  function at(sp) {
    return function (l) {
      if (l <= LV[0]) return sp.climb[0] * l / LV[0];
      for (var i = 1; i < LV.length; i++) if (LV[i] >= l) { var f = (l - LV[i - 1]) / (LV[i] - LV[i - 1]); return sp.climb[i - 1] * (1 - f) + sp.climb[i] * f; }
      return sp.climb[LV.length - 1];
    };
  }
  /* The road to 60: what the plan does at each level, and the next things that change how you play. */
  function drawRoad(sp, L) {
    var v = at(sp), a = Math.max(L, sp.from || 1), heal = sp.k === 'resto', unit = heal ? 'thousand healed from one mana bar' : sp.k === 'bear' ? 'threat a second' : 'damage a second', n = Math.round(v(a));
    LOOK.scene(sky, { kind: 'climb', now: a, to: 60, at: v, stops: sp.road, foot: [n + ' ' + unit, '' + Math.round(v(60))],
      say: function (l, x) { var t = x / v(a); return '<b>Level ' + l + '</b><br>About ' + Math.round(x) + ' ' + unit + (l > a ? ',<br>' + (t >= 1.95 ? t.toFixed(1) + ' times' : Math.round((t - 1) * 100) + '% more than') + ' level ' + a : ''); },
      label: 'The road from level ' + a + ' to 60 with this plan: ' + n + ' ' + unit + ' now, ' + Math.round(v(60)) + ' at 60.' + (sp.road.some(function (q) { return q[0] > a; }) ? ' On the way: ' + M.listAnd(sp.road.filter(function (q) { return q[0] > a; }).map(function (q) { return q[1] + ' at ' + q[0]; })) + '.' : '') });
  }
  function render() {
    var l = specs(), sp = spec(), L = M.charLevel();
    if (!l) {
      top.innerHTML = '<div class="hero-text"><h1>No build yet</h1><p class="lede">' + esc('This page has builds for Shamans, Warlocks and Druids. Ask Claude to work one out for your ' + cls() + '.') + '</p></div>';
      root.innerHTML = ''; LOOK.scene(sky, { kind: 'low' });
      return;
    }
    var gl = viewL && viewL >= 1 ? viewL : L, S = talentState(sp), rows = gearRows(sp, L), show = gl === L ? rows : gearRows(sp, gl), H = headline(sp, S, rows, L), kit = M.isLoaded() && M.latest() ? kitFor(sp, L) : null, ks = kit && kitSum(sp, L, kit);
    top.innerHTML = '<fieldset><legend class="vh">Spec</legend><div class="seg">' + l.map(function (x) {
      return '<label class="seg-opt"><input class="vh" type="radio" name="bbspec" value="' + x.k + '"' + (x.k === sp.k ? ' checked' : '') + '><span class="seg-box">' + esc(x.n) + '</span></label>';
    }).join('') + '</div></fieldset><div class="hero-text"><h1>' + esc(H.h) + '</h1><p class="lede">' + esc(H.p) + '</p></div>';
    drawRoad(sp, L);
    if (ks) H.facts.push(['+' + ks.pct + '%', esc('From potions and food' + (ks.hour ? ', for about ' + ks.hour + ' an hour' : ''))]);
    var q = openQuests(L).sort(function (a, b) { return (b.log === 'now' ? 1 : 0) - (a.log === 'now' ? 1 : 0); }), later = quests().filter(function (x) { return !x.done && x.q.l > L; })[0], qn = function (x) { return (/“([^”]+)”/.exec(x.q.t) || [])[1] || x.q.t; };
    if (q.length) H.facts.push([M.plural(q.length, 'quest'), esc('For your class. ' + qn(q[0]) + (q[0].log === 'now' ? ' is in your log' : ' is open now'))]);
    else if (later) H.facts.push(['Level ' + later.q.l, esc('Your next class quest: ' + qn(later))]);
    var also = sinceHtml();
    ((M.ch() || {}).profs || []).forEach(function (p) {
      var t = M.rankHint({ sk: +p[1] || 0, max: +p[2] || 0 }, L, p[0]);
      if (t && t.go) also += '<p class="note"><b>' + esc(p[0]) + ':</b> ' + esc(t.t.charAt(0).toLowerCase() + t.t.slice(1)) + '</p>';
    });
    LOOK.fill(root, LOOK.facts(H.facts) + (also ? '<div class="also">' + also + '</div>' : '') + '<div class="split gap"><h2>' + esc('Your build at ' + L) + '</h2>' +
      LOOK.lines([talentRow(sp, S), rotRow(sp, L), gearRow(sp, gl, show, rows), kitRow(sp, L, kit), questRow(L),
        row('How it was worked out', '', '<p>' + esc(sp.sum) + '</p><p>' + esc(sp.proof) + '</p>' + (sp.vs ? '<h4>' + esc(sp.vs[0]) + '</h4><p>' + esc(sp.vs[1]) + '</p>' : '') + '<h4>Where it differs from the guides</h4><ul class="dots">' + sp.differ.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
          '<p class="note">The picture shows ' + (sp.k === 'resto' ? 'how much one mana bar heals in a three-minute fight' : sp.k === 'demo' ? 'damage a second while someone else holds the enemy, averaged over short and long fights' : sp.k === 'bear' ? 'the threat you make each second on one enemy in a dungeon' : 'damage a second alone, against one enemy of your level') + ', in ordinary gear for each level. Simulated from 23 to 29 Dec 2026 with <a href="https://github.com/wowsims/forever" target="_blank" rel="noopener">WoWSims Forever</a>, an open simulator that reads its spells and items from Blizzard’s game files (build ' + esc(G.build || '') + '), with the hotfixes up to 22 Dec. I scaled it down to your levels; the project itself only covers level 60, so treat small differences as ties.</p>', { h: 3, keep: 'b-how' })]) + '</div>');
  }
  panel.addEventListener('change', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.hasAttribute('data-cq')) {
      var k = t.getAttribute('data-cq'); QD[k] = !!t.checked; store.set('wowf-cqdone', QD); render();
      var x = root.querySelector('[data-cq="' + k + '"]'); if (x && x.offsetParent) x.focus({ preventScroll: true });
      return;
    }
    if (t.name === 'bbspec') { specK = t.value; store.set('wowf-bbspec', specK); render(); var a = panel.querySelector('input[name="bbspec"]:checked'); if (a) a.focus({ preventScroll: true }); }
    if (t.name === 'bblvl') { viewL = +t.value === M.charLevel() ? 0 : +t.value; render(); var b = root.querySelector('input[name="bblvl"]:checked'); if (b) b.focus({ preventScroll: true }); }
  });
  var soon = null;
  function later() { clearTimeout(soon); soon = setTimeout(render, 30); }
  ['wowf:char-changed', 'wowf:prices', 'wowf:gold'].forEach(function (e) { document.addEventListener(e, later); });
  render();
  window.WOWF_BUILD = { pick: pick, weights: weights, rows: gearRows, talents: talentState, kit: kitFor, specs: SPECS };
  window.WOWF_SEARCH = window.WOWF_SEARCH || [];
  window.WOWF_SEARCH.push(function () {
    var l = specs(), out = [], seen = {};
    if (!l) return out;
    l.forEach(function (sp) {
      Object.keys(G.pool[sp.k]).forEach(function (s) {
        G.pool[sp.k][s].forEach(function (id) {
          if (seen[id]) return; seen[id] = 1;
          var r = G.items[id];
          out.push({ t: r[0], k: 'Gear', s: 'level ' + r[2] + ', ' + r[4][0], go: function () { specK = sp.k; viewL = Math.max(M.charLevel(), r[2]) === M.charLevel() ? 0 : Math.max(M.charLevel(), r[2]); render(); window.wowfGo('build', document.getElementById('bb-gear')); } });
        });
      });
    });
    var go = function (sel) { return function () { window.wowfGo('build', document.querySelector(sel)); }; };
    quests().forEach(function (x) { out.push({ t: x.q.t, k: 'Class quest', s: 'level ' + x.q.l + (x.done ? ', done' : ''), go: go('[data-cq="' + x.key + '"]') }); });
    out.push({ t: 'Potions, elixirs and food', k: 'Build', s: 'what to drink and eat at your level', go: go('#bb-kit') });
    return out;
  });
})();
