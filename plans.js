/* What each spec does, how to play it and why it has each talent. The Build tab reads this file as it is (build.js, road.js), and
   tools/roads/build.py makes the talent walk-through from it (roads.html, and the road on Build), so the two always say the same.
   After changing anything here, run python3 tools/roads/build.py.

   k, id: its short name in the app, and its road's name. plan: its talent order in index.html's tc-data. stat: the stat its gear is
   weighed in. from: the level it opens at (the second specs, for dungeons only). head: the headline when there's nothing to do
   next, or [from level, to level, headline] for each stretch. marks: the stops on Build's picture, [level, what]. climb: what the
   plan does at each level in build.js's LV (damage a second; for healing, thousands healed from one mana bar in three minutes;
   for the bear, threat a second), from tools/sim/climb.py and druid.py.
   rot: the rotation, first thing first, [from level, to level, what, how, a shorter name for "Coming up"]. Words that change
   with the level get a row for each stretch. tips: [from, to, heading, text]. vs: [heading, text], beside other classes.
   road: the walk-through. A stop is [talent, points spent here, first level, last level (0 and 40 when all 31 go in at once), job,
   pictogram, number, unit, what it does, why it's there, options]: what it does is Blizzard's wording cut short, at the rank
   you have there. Jobs: dam damage, healing or threat; man mana; ali staying alive; com comfort; tol a toll, to open the next
   row. The numbers come from tools/sim/worth.py, dungeon.py and druid.py. "My call" means the simulator can't show it. Options:
   big, small, and fig, a picture in tools/roads/build.py. A line of text among the stops is a heading. passed: talents left out. */
window.WOWF_PLANS = {
  Shaman: [
    {
      k: 'enh', id: 'enhancement', n: 'Enhancement', role: 'Questing and damage', plan: 'lv', stat: 'S',
      head: 'A slow weapon and Windfury',
      marks: [[20, 'Ghost Wolf'], [25, 'Stormstrike'], [30, 'Windfury Weapon'], [32, 'Windfury Totem'], [35, 'Maelstrom Weapon'], [40, 'Rage of the Farseer'], [45, 'Tidal Focus'], [48, 'Mindfulness'], [51, 'Anticipation'], [57, 'Water Shield']],
      climb: [30, 32, 39, 41, 45, 47, 52, 62, 89, 91, 96, 114, 118, 121, 124, 126, 154, 176, 178, 179, 180, 204, 210, 213, 237, 238, 275, 296, 304, 311, 337, 342, 405],
      sum: 'A slow two-handed weapon with Windfury Weapon. With the dungeon talents it’s also the strongest Shaman damage spec at 60: 14% ahead of Elemental in raid gear.',
      rot: [
        [1, 7, 'Before the fight', 'Rockbiter Weapon on your weapon.'],
        [8, 29, 'Before the fight', 'Lightning Shield up. Rockbiter Weapon on your weapon.'],
        [30, 60, 'Before the fight', 'Lightning Shield up. Windfury Weapon on a weapon slower than about 2.8 seconds a swing; Rockbiter Weapon on a faster one.', 'Windfury Weapon'],
        [32, 60, 'Windfury Totem', 'In any fight over 15 seconds: about 10% more damage. It works alongside Windfury Weapon, and helps your group’s melee too.'],
        [35, 60, 'At 5 Maelstrom stacks: Lightning Bolt', 'It’s instant and free. Wait for all five: casting at 3 or 4 did 3 to 10% less damage in long fights.', 'free Lightning Bolts from Maelstrom Weapon'],
        [10, 60, 'Flame Shock', 'First, if the enemy will live 9 seconds or more. Put it back when it runs out.'],
        [25, 60, 'Stormstrike', 'Every time it’s ready.'],
        [4, 24, 'Earth Shock', 'Every other time your shocks are ready.'],
        [25, 60, 'Earth Shock', 'Every other time your shocks are ready, best straight after Stormstrike, which adds 20% to it.'],
        [10, 60, 'Searing Totem', 'In fights over 15 seconds: about 4% more damage. Strength of Earth Totem adds only 1 or 2%, so keep it for groups.'],
        [40, 60, 'Rage of the Farseer', 'On elites and bosses, whenever it’s ready.']
      ],
      tips: [
        [4, 24, 'Quick kills', 'Skip Flame Shock and the totems: just Earth Shock.'],
        [25, 60, 'Quick kills', 'Skip Flame Shock and the totems. Earth Shock, Stormstrike, Earth Shock.'],
        [25, 56, 'Low on mana', 'Stop Earth Shock first, below about a third. Stormstrike and Flame Shock give the most damage for their mana.'],
        [57, 60, 'Low on mana', 'Put up Water Shield instead of Lightning Shield. Kills take about 15% longer, but each one uses half the mana or less.'],
        [1, 60, 'Pulling', 'Pull with a shock, not a Lightning Bolt: casting one first lost 4 to 9% damage and cost more mana.'],
        [12, 60, 'Several enemies', 'Fire Nova, and Magma Totem from 26, do most of your damage to packs. Earthbind Totem slows them.'],
        [1, 60, 'In trouble', 'Healing Wave between swings, or Ghost Wolf from 20 to get away.']
      ],
      proof: 'Tested alone against one enemy of your level, at every level from 31 to 60: the kill, the walk to the next, the eating and drinking, and how big a fight you could win. Up to 45, damage talents protect you about as well as dodge would, because enemies die sooner. After that, this order kills as fast as one built only for damage, and by 60 you lose 14% less health on each enemy. A popular guide order, which takes Tidal Focus before Maelstrom Weapon, does 7 to 11% less damage from 40 to 44.',
      differ: [
        'Most guides rank Intellect low. For you a point is worth three quarters of a point of Strength at 30, and as much as Strength from 35, because Mental Dexterity and Mental Quickness turn it into attack power and spell damage.',
        'One guide skips Maelstrom Weapon while levelling. Nothing else you could take at 35 adds as much damage.',
        'Anticipation looks like a tank’s talent. But with Improved Stormstrike each dodge resets Stormstrike, so alone it adds about 2% damage as well.',
        'Hit rating does almost nothing against enemies of your level once you have Tidal Focus at 45. Expertise is the one to look for: alone, each 1% takes away a dodge and a parry, and that’s about 2% more damage.'
      ],
      road: {
        hero: 'e1', head: 'Kill first, then stay alive',
        lede: 'Up to 45, the best defence is a dead enemy, so nearly every point is damage or mana. After that, the damage talents left hardly speed up a kill, so the points go on mana, dodge and health.',
        total: 'All 51 together, alone at 60: kills 1.7 times as fast, and half the health lost on each enemy.',
        trees: [['Enhancement', 1, 7], ['Restoration', 2, 3]],
        chapters: [
          { g: 'e1', from: 10, to: 24, h: 'The cheap road to Stormstrike',
            p: 'Stormstrike needs 15 points beneath it. These are the best 15 on the way there, but one of them is worth changing once you’re past 30.',
            stops: [
              ['Thundering Strikes', 5, 10, 14, 'dam', 'thunder', '+5%', 'damage', '5% more critical strikes, with swings and spells.', 'They pay again later, when every melee crit sets off Flurry.', {}],
              ['Mental Dexterity', 3, 15, 17, 'dam', 'eye-blade', '+8%', 'damage', 'Attack power equal to your Intellect.', 'You want Intellect for the mana anyway. Now it hits for you as well.', {}],
              ['Improved Lightning Shield', 2, 18, 19, 'tol', 'orbs', '+1%', 'damage', 'Lightning Shield does 10% more damage.', 'The best of what’s left up here. These two points open the third row at 20.', {}],
              ['Elemental Weapons', 3, 20, 22, 'tol', 'axe', '+3%', 'until 30, then +0.5%', 'Windfury Weapon is 40% stronger, and Rockbiter Weapon 20%.', 'It pays while Rockbiter is on your weapon, and hardly at all once it’s Windfury. If you respec after 30, take Anticipation here and these at 49 to 51: alone you lose about 8% less health. Don’t pay for a respec just for this.', {}],
              ['Shamanistic Focus', 1, 23, 23, 'man', 'half-drop', '−42%', 'mana for each kill', 'Shocks and Lightning Shield cost 45% less mana.', 'One point halves the time you spend drinking.', { big: 1, fig: 'focus' }],
              ['Improved Lightning Shield', 1, 24, 24, 'tol', 'orbs', '', '', 'Lightning Shield now does 15% more.', 'The last point it takes to open row four.', { small: 1 }]
            ] },
          { g: 'e2', from: 25, to: 34, h: 'Stormstrike, and what readies it again',
            p: 'The heart of the plan: your best hit, and the talents that bring it round again sooner.',
            stops: [
              ['Stormstrike', 1, 25, 25, 'dam', 'storm-blades', '+25%', 'damage', 'An extra weapon hit every 8 seconds. Your next Earth Shock or Lightning Bolt hits 20% harder.', 'No other single point comes close.', { big: 1 }],
              ['Improved Ghost Wolf', 2, 26, 27, 'com', 'wolf', 'My call', '', 'Ghost Wolf is instant, and works indoors.', 'It adds no damage at all, but you’ll use it between almost every fight.', {}],
              ['Flurry', 2, 28, 29, 'dam', 'slashes', '+2%', 'damage', 'After a melee crit, your next three swings come 12% faster.', 'Two points open the next row. The other three can wait until 52.', {}],
              ['Improved Stormstrike', 2, 30, 31, 'man', 'bolt-loop', '−19%', 'mana for each kill', 'Each Stormstrike keeps half your mana regeneration going for 15 seconds. A dodge or a parry readies Stormstrike at once.', 'The mana helps now. The second half is why dodging and parrying get points later.', { big: 1, fig: 'loop' }],
              ['Spirit Weapons', 1, 32, 32, 'ali', 'parry', '−7%', 'health lost', 'You can parry, and your attacks draw 30% less threat.', 'That’s fewer hits taken, and each parry readies Stormstrike, so you also do 2% more damage.', {}],
              ['Mental Quickness', 2, 33, 34, 'dam', 'eye-bolt', '+3%', 'damage', 'Spell damage equal to 30% of your Intellect.', 'On ordinary enemies it beats two more points of Flurry, and Rage of the Farseer needs it at 40.', {}]
            ] },
          { g: 'e3', from: 35, to: 45, h: 'The storm breaks',
            p: 'Eleven points of pure damage. With all your talents, a kill at 45 takes 10 seconds instead of 18.',
            stops: [
              ['Maelstrom Weapon', 5, 35, 39, 'dam', 'spiral', '+5 to 19%', 'damage', 'Your swings build stacks for your next Lightning Bolt. Each stack, up to five, makes it 20% quicker and cheaper and 15% stronger.', 'At five stacks it’s instant and free. Building them takes time, so the longer the fight, the more it gives.', { big: 1, fig: 'charge' }],
              ['Rage of the Farseer', 1, 40, 40, 'dam', 'farseer', '+9%', 'in the fight you use it', '30% faster attacks for 25 seconds, every 3 minutes.', 'One point for whichever fight looks worst.', {}],
              ['Tidal Focus', 5, 41, 45, 'dam', 'aim', '+5%', 'damage', '5% more hits, with attacks and spells.', 'From here on you can ignore hit rating on your gear.', {}]
            ] },
          { g: 'e4', from: 46, to: 60, h: 'Stop drinking, stop dying',
            p: 'Nine of these points could buy damage instead: Concussion, Call of Flame and Elemental Devastation. I tested both.', fig: 'choice',
            stops: [
              ['Mindfulness', 3, 46, 48, 'man', 'drop-flow', '−23%', 'mana for each kill', 'Half your mana regeneration keeps going while you cast.', 'It comes on top of what Improved Stormstrike gives, so you stop to drink less.', {}],
              ['Anticipation', 3, 49, 51, 'ali', 'dodge', '−9%', 'health lost', 'You dodge 6% more often.', 'It looks like a tank’s talent. But each dodge readies Stormstrike, so you do 2% more damage too.', {}],
              ['Flurry', 3, 52, 54, 'dam', 'slashes', '+2%', 'damage', 'After a melee crit, those three swings now come 30% faster.', 'The best damage still on offer.', {}],
              ['Improved Reincarnation', 2, 55, 56, 'ali', 'rise', '+4%', 'health', '4% more health. You can rise from the dead every 40 minutes instead of every hour, with more health and mana.', 'Dying costs you less, and the health helps in every fight.', {}],
              ['Water Shield', 1, 57, 57, 'man', 'drop-ring', '−59%', 'mana for each kill', 'A shield that gives back 2% of your mana when you’re hit or land a spell crit.', 'For when you’re running low. Kills take about 15% longer while it’s up, so go back to Lightning Shield once you’ve recovered.', {}],
              ['Toughness', 3, 58, 60, 'ali', 'heart-plate', '+4%', 'health', '6% more Stamina.', 'Nothing clever: a cushion for the fights that go wrong.', {}]
            ] }
        ],
        passed: [
          ['Concussion and Call of Flame', 'The damage choice above. If you end up mostly in dungeons at 60, take Concussion 5, Call of Flame 3 and Elemental Devastation 1 in place of Anticipation, Improved Reincarnation, Water Shield and Toughness: up to 6% more damage.'],
          ['Reverberation', 'Faster shocks kill 3.5% sooner, then you lose the time again drinking.'],
          ['Ancestral Knowledge', '10% more Intellect sounds ideal. Alone it adds under 1% damage, for five points.']
        ]
      }
    },
    {
      k: 'resto', id: 'restoration', n: 'Restoration', role: 'Healing dungeons', plan: 'hv', stat: 'H', from: 40,
      head: 'Healing opens at 40, with Riptide',
      marks: [],
      climb: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 23, 27, 28, 28, 33, 36, 37, 45, 46, 57, 61, 62],
      sum: 'Your second spec, for dungeons only. It opens at 40 with 31 points: exactly enough for Riptide. Save the Intellect and healing gear you find on the way.',
      rot: [
        [40, 60, 'Before the fight', 'Water Shield up, Mana Spring Totem down.'],
        [40, 60, 'Riptide', 'On the tank whenever it’s ready. Nothing heals more for its mana.'],
        [40, 60, 'Healing Wave', 'Your main heal, at its highest rank. With these talents it heals about 45% more for the same mana than Lesser Healing Wave.'],
        [40, 60, 'Chain Heal', 'When three people are hurt. Start on someone with Riptide for 50% more.'],
        [40, 60, 'Lesser Healing Wave', 'Only when a Healing Wave would land too late.'],
        [40, 60, 'Nature’s Swiftness, then Healing Wave', 'Your emergency button. Keep it for one.'],
        [40, 60, 'Mana Tide Totem', 'At about half mana, not when you’re empty.']
      ],
      tips: [
        [40, 60, 'Between pulls', 'Drink early. You run out of mana long before you run out of time to cast.']
      ],
      proof: 'Nothing in this plan was picked for fighting alone. It’s worked out from Blizzard’s spell numbers: how much each talent adds to the healing one mana bar gives over three minutes. The simulator doesn’t cover healing. Healing Focus is there for comfort: it comes at 43, for under 2% less healing until 57.',
      differ: [
        'Guides give an order for the first 31 points. You put them all in at once, so it only matters which ones they are.'
      ],
      road: {
        hero: 'r1', head: 'Make every drop of mana count',
        lede: 'A healer runs out of mana long before running out of time. So half the points make each heal bigger or faster, and most of the rest keep the mana coming.',
        total: 'The first 31, at level 40: one mana bar heals 2.7 times as much.',
        trees: [['Restoration', 2, 7], ['Enhancement', 1, 1]],
        chapters: [
          { g: 'r1', from: 40, to: 40, h: '31 points at once',
            p: 'Your second spec opens at 40 with exactly enough points for Riptide. It’s only for dungeons, so nothing here was picked for fighting alone.', fig: 'jars',
            stops: [
              'Bigger, faster heals',
              ['Healing Way', 3, 0, 40, 'dam', 'heart-plus', '+25%', 'from Healing Wave', 'Healing Wave heals 25% more.', 'That’s your main heal, for the same mana. Riptide needs it as well.', {}],
              ['Improved Healing Wave', 5, 0, 40, 'dam', 'wave-fast', '+25%', 'healing a second', 'Healing Wave is half a second quicker.', 'It’s the heal you cast most.', {}],
              ['Purification', 5, 0, 40, 'dam', 'pure', '+38%', 'healing a second', 'Every heal is 10% bigger, and Healing Wave and Chain Heal are half a second quicker.', 'Bigger and faster at once: nothing else does as much when somebody’s dropping.', {}],
              ['Tidal Mastery', 5, 0, 40, 'dam', 'wave-star', '+3%', 'healing', '5% more critical heals.', 'Each one also returns mana through Water Shield, and toughens the tank through Ancestral Healing.', {}],
              ['Riptide', 1, 0, 40, 'dam', 'riptide', '+22%', 'from one mana bar', 'An instant heal that keeps healing for 15 seconds. Chain Heal does 50% more when you cast it on that person.', 'Nothing you have heals more for its mana.', { big: 1 }],
              'Mana that lasts',
              ['Mindfulness', 3, 0, 40, 'man', 'drop-flow', '+33%', 'from one mana bar', 'Half your mana regeneration keeps going while you cast.', 'Over three minutes, no other talent stretches your mana as far.', { big: 1 }],
              ['Mana Tide Totem', 1, 0, 40, 'man', 'tide-totem', '+13%', 'from one mana bar', 'A totem that gives your group mana for 12 seconds, every 5 minutes.', 'One point, and it tops up everybody, not just you.', {}],
              ['Tidal Focus', 5, 0, 40, 'man', 'aim', '+11%', 'from one mana bar', 'Every heal costs 10% less mana.', 'Nothing to press and nothing to time: it works on every cast.', {}],
              ['Water Shield', 1, 0, 40, 'man', 'drop-ring', '+2%', 'from one mana bar', 'A shield that gives back 2% of your mana when you crit or get hit.', 'The number is with nobody hitting you. It’s more when somebody is.', {}],
              'For emergencies',
              ['Nature’s Swiftness', 1, 0, 40, 'ali', 'leaf', 'My call', '', 'Every 3 minutes, one Nature spell is instant.', 'Save it for a Healing Wave, the moment somebody is about to die.', {}],
              ['Ancestral Healing', 1, 0, 40, 'ali', 'heart-shield', 'My call', '', 'A critical heal gives the person 8% more armour for 15 seconds.', 'Your tank takes less from every swing after it.', {}]
            ] },
          { g: 'r2', from: 41, to: 60, h: 'Comfort first, then crits',
            p: 'The big talents are in. What’s left is small, so the first five points make the job easier.',
            stops: [
              ['Ancestral Healing', 2, 41, 42, 'ali', 'heart-shield', 'My call', '', 'Now it’s 25% more armour.', 'With more crits still to come, the tank has it more of the time.', {}],
              ['Healing Focus', 3, 43, 45, 'com', 'anchor', 'My call', '', 'A 70% chance that a hit doesn’t slow your heal.', 'I moved this up from 58. It costs under 2% healing along the way.', {}],
              ['Thundering Strikes', 5, 46, 50, 'dam', 'thunder', '+3%', 'healing', '5% more critical strikes, heals included.', 'The same talent as in your questing plan, doing a different job.', {}],
              ['Ancestral Knowledge', 5, 51, 55, 'man', 'scroll', '+4%', 'from one mana bar', '10% more Intellect.', 'A bigger mana bar, and a few more crits.', {}],
              ['Restorative Totems', 5, 56, 60, 'man', 'spring-totem', '+2%', 'from one mana bar', 'Mana Spring Totem gives 25% more, and Healing Stream Totem 50% more.', 'The number is only your share: the whole group gets them.', {}]
            ] }
        ],
        passed: [
          ['Mental Quickness', '6% more from every mana bar, but it sits behind 20 points in Enhancement.'],
          ['Totemic Focus', 'Cheaper totems. You only put one down every minute or two.'],
          ['Natural Grace', '15% less threat. Only worth it if enemies keep turning on you.']
        ]
      }
    }
  ],
  Warlock: [
    {
      k: 'aff', id: 'affliction', n: 'Affliction', role: 'Questing', plan: 'lv', stat: 'SP',
      head: 'Spells tick while your wand works',
      marks: [[14, 'instant Corruption'], [20, 'the Succubus'], [25, 'Nightfall'], [30, 'Siphon Life'], [40, 'Wrack (for elites)'], [46, 'Wrack for every fight'], [53, 'Demonic Embrace']],
      climb: [16, 17, 25, 27, 34, 36, 37, 48, 49, 50, 52, 61, 61, 62, 62, 64, 66, 67, 74, 82, 82, 84, 84, 95, 97, 138, 148, 163, 172, 190, 213, 228, 258],
      sum: 'Damage over time while your wand does the rest, so you hardly stop to drink. It’s the best of the three trees up to level 24. From 46, Wrack takes over from the wand.',
      rot: [
        [10, 19, 'Demon', 'Voidwalker to hold the enemy while you’re alone.'],
        [20, 60, 'Demon', 'Voidwalker when you’re alone: it takes the hits, and once you count eating you get through quests as fast as with the Succubus. Succubus in a group: 10 to 20% more damage.'],
        [4, 60, 'Corruption', 'First on every enemy that will live 9 seconds.'],
        [8, 60, 'Bane of Agony', 'Straight after. It hits harder the longer it runs, so skip it on enemies that die in under 12 seconds.'],
        [30, 60, 'Siphon Life', 'On enemies that will live 15 seconds.'],
        [1, 39, 'Immolate', 'On tougher enemies. It adds about 6% damage, but you use 50 to 100% more mana.'],
        [25, 60, 'Shadow Bolt on Shadow Trance', 'Only when Nightfall makes it instant.'],
        [40, 45, 'Wrack', 'On elites and bosses, instead of your wand: 20 to 30% more damage.', 'Wrack (for elites)'],
        [1, 39, 'Wand', 'Everything else is wand time. It does as much damage as Shadow Bolt for no mana.'],
        [40, 45, 'Wand', 'Everything else is wand time. Wrack does more damage, but it uses nearly half your mana on each enemy, so with the drinking it’s no quicker yet.'],
        [46, 60, 'Wrack', 'Your filler whenever your damage-over-time spells are up. It uses about a third of your mana on each enemy. When you run low, go back to your wand.', 'Wrack for every fight'],
        [6, 60, 'Life Tap', 'Below about 20% mana, while your health is good.']
      ],
      tips: [
        [20, 60, 'Elites and bosses', 'Curse of the Elements too, if the fight lasts over half a minute. A curse and a bane can be up together.'],
        [10, 45, 'Your wand', 'It’s your most important item until 46. One point of wand damage a second is worth about 5 spell power.'],
        [4, 60, 'Several enemies', 'Corruption and Bane of Agony on everything your demon holds. Fear one that comes for you, but look first: feared enemies run into others.'],
        [40, 60, 'Immolate', 'Leave it out from here. On tougher enemies, Wrack is a better use of the time and the mana.'],
        [10, 60, 'Soul Shards', 'Drain Soul on an enemy as it dies gives one. Your Healthstone, Soulstone and demons need them.'],
        [12, 60, 'In trouble', 'Health Funnel heals your demon, and Drain Life heals you.']
      ],
      proof: 'Tested alone against one enemy of your level, at every level from 11 to 60, counting the eating and drinking after each kill. The simulator can’t show how well a Voidwalker holds an enemy, how far you stand, or hits cutting Wrack short, so the talents for those are my judgement. They cost about 1% in a quest fight.',
      differ: [
        'Guides take Improved Drains, Soul Harvest and Fel Concentration in the teens. They add nothing while your wand is your filler. Fel Concentration comes at 46 here, when Wrack takes over.',
        'Guides often fill with Shadow Bolt. Up to 40 your wand does as much for no mana.',
        'If you don’t mind drinking, Destruction with Conflagrate does 4 to 12% more damage from 25 to 39, for 30 to 80% more mana.'
      ],
      road: {
        hero: 'a1', head: 'Let it rot while the wand works',
        lede: 'Your spells keep hurting an enemy while you do something else. Until 46 that something is your wand, which costs no mana, so you hardly ever stop to drink.',
        total: 'All 51 together, alone at 60: a kill takes 17 seconds instead of 38.',
        trees: [['Affliction', 0, 7], ['Demonology', 1, 2]],
        chapters: [
          { g: 'a1', from: 10, to: 19, h: 'Corruption on the run',
            p: 'Ten points and two talents. Both help from the first point.',
            stops: [
              ['Improved Corruption', 5, 10, 14, 'dam', 'corrupt', '+10%', 'damage', 'Corruption casts two seconds quicker, and does 10% more damage.', 'That makes it instant from 14. Then you can cast it as you walk, on one enemy after another.', { big: 1, fig: 'cast' }],
              ['Suppression', 5, 15, 19, 'dam', 'aim-eye', '+3%', 'damage', '5% more hits, and 20% less threat.', 'Your wand counts too. And with less threat, the Voidwalker keeps hold of enemies more easily.', {}]
            ] },
          { g: 'a2', from: 20, to: 34, h: 'Three spells ticking, one wand shooting',
            p: 'Siphon Life needs 20 points beneath it, so the small talents come first. Most of them grow once Wrack arrives.', fig: 'ticks',
            stops: [
              ['Improved Bane of Agony', 2, 20, 21, 'dam', 'thorns', '+1%', 'damage', 'Bane of Agony does 10% more damage.', 'It’s your second spell. It hits harder the longer it runs, so quick kills waste most of it.', {}],
              ['Pandemic', 3, 22, 24, 'dam', 'spores', '+1%', 'now, +3% at 60', 'Your ticking spells do double damage when they crit.', 'You don’t crit much yet, so this grows with your gear.', {}],
              ['Nightfall', 2, 25, 26, 'dam', 'moon', '+2%', 'damage', 'Each Corruption tick has a 4% chance to make your next Shadow Bolt instant.', 'It’s the only time you’ll cast one.', {}],
              ['Malevolence', 3, 27, 29, 'dam', 'crown-eye', '+1%', 'now, +3% at 60', '3% more critical strikes with Shadow spells.', 'That’s just what Pandemic wants. Two more points follow after Siphon Life.', {}],
              ['Siphon Life', 1, 30, 30, 'dam', 'heart-drain', '+6%', 'damage', 'A new ticking spell: 30 seconds of damage that heals you as it goes.', 'Your third, for one quick cast. Wrack needs it too.', {}],
              ['Malevolence', 2, 31, 32, 'dam', 'crown-eye', '', '', 'Now it’s 5% more critical strikes.', 'The last two points.', { small: 1 }],
              ['Grim Reach', 2, 33, 34, 'com', 'reach', 'My call', '', 'Affliction spells reach 36 yards instead of 30.', 'The next row needs two more points here, and nothing else on offer helps while you use a wand. From further back, fewer enemies join in.', {}]
            ] },
          { g: 'a3', from: 35, to: 43, h: 'Wrack, but not for everything yet',
            p: 'Wrack is the prize at the bottom of the tree. It’s also very thirsty.',
            stops: [
              ['Shadow Mastery', 5, 35, 39, 'dam', 'eclipse', '+4%', 'now, +7% at 60', '10% more damage from every Shadow spell.', 'It grows when Wrack takes over from the wand.', {}],
              ['Wrack', 1, 40, 40, 'dam', 'beam', '+21%', 'on elites', 'A six-second beam of Shadow damage. While you channel it, your other three spells tick twice as fast.', 'It uses nearly half your mana on each enemy, so until 46 save it for elites.', { big: 1, fig: 'wrack' }],
              ['Soul Siphon', 3, 41, 43, 'dam', 'gem', '+10%', 'on elites', 'Wrack does 12% more damage for each of your three spells on the enemy.', 'That’s 36% more with all three running.', {}]
            ] },
          { g: 'a4', from: 44, to: 60, h: 'Feed it, and stay standing',
            p: 'From 46 Wrack replaces the wand on every enemy: it’s quicker even with the drinking. The rest of the points pay for it.', fig: 'cross',
            stops: [
              ['Improved Life Tap', 2, 44, 45, 'man', 'tap', '+20%', 'mana from Life Tap', 'Life Tap gives 20% more mana for the same health.', 'It comes just before Wrack needs it.', {}],
              ['Fel Concentration', 3, 46, 48, 'com', 'hourglass', 'My call', '', 'A 70% chance that a hit doesn’t cut Wrack short.', 'A broken channel is wasted mana.', {}],
              ['Demonic Embrace', 5, 49, 53, 'ali', 'heart-horns', '+10%', 'health', '15% more Stamina.', 'For a Warlock, health is spare mana too, through Life Tap.', {}],
              ['Improved Voidwalker', 3, 54, 56, 'ali', 'void', 'My call', '', 'The Voidwalker’s taunts, its self-healing and its shield are 30% stronger.', 'It holds enemies better, and you get a bigger shield when you have to sacrifice it.', {}],
              ['Fel Vitality', 3, 57, 59, 'man', 'drop-horns', '+15%', 'mana', '15% more mana for you, and 15% more health and mana for your demon.', 'Wrack spends the mana, and the Voidwalker needs the health.', {}],
              ['Unholy Power', 1, 60, 60, 'dam', 'demon', '', '', 'Your demon does 2% more damage.', 'One point left over.', { small: 1 }]
            ] }
        ],
        passed: [
          ['Improved Drains and Soul Harvest', 'Popular early picks. They add nothing while the wand is your filler.'],
          ['Improved Shadow Bolt', 'You only cast Shadow Bolt when Nightfall makes it instant, so five points add 0.3%.'],
          ['Amplify Curse', 'One stronger Bane of Agony every 3 minutes. On an ordinary enemy you’d never notice.']
        ]
      }
    },
    {
      k: 'demo', id: 'demonology', n: 'Demonology', role: 'Dungeons and raids', plan: 'hv', stat: 'SP', from: 40,
      head: 'Demonology opens at 40, for dungeons',
      marks: [[48, 'Soul Fire'], [57, 'Ruin']],
      climb: [12, 13, 15, 16, 28, 33, 37, 41, 50, 54, 60, 77, 88, 99, 104, 109, 118, 123, 128, 139, 144, 162, 177, 185, 197, 201, 231, 261, 269, 280, 308, 343, 413],
      sum: 'Your second spec, for dungeons only. It opens at 40 with 31 points: exactly enough for Demonic Pact. From there to 60 it does 20 to 40% more damage to one enemy than Affliction, as long as someone else holds it.',
      rot: [
        [40, 60, 'Demon', 'Summon the Succubus, use Demonic Sacrifice, then summon the Imp: 15% more Fire damage and the Imp together.'],
        [40, 60, 'Packs: Rain of Fire', 'On three or more enemies, once the tank has them. On four it does about 70% more damage than burning them down one at a time.'],
        [40, 60, 'Searing Pain', 'It puts Demonic Brand on the enemy for 10 seconds. Never let it drop.'],
        [48, 60, 'Soul Fire', 'Once the enemy is below 35% health, Searing Pain sets off Decimation. Cast Soul Fire each time it’s ready: it takes 2.4 seconds then, and costs no Soul Shard.', 'Soul Fire without a Soul Shard'],
        [40, 60, 'Corruption', 'Keep it up.'],
        [40, 60, 'Bane of Agony', 'Keep it up in fights over 12 seconds.'],
        [40, 60, 'Immolate', 'Keep it up.'],
        [40, 60, 'Searing Pain again', 'It’s your filler, and Demonic Brand halves its threat.'],
        [40, 60, 'Life Tap', 'Early and often: this spec burns mana.']
      ],
      tips: [
        [40, 60, 'Bosses', 'Curse of the Elements as well: up to 8% more damage in fights over half a minute.'],
        [40, 60, 'Alone', 'Stay Affliction for questing. With a Voidwalker out this build loses its lead.']
      ],
      proof: 'Tested with somebody else holding the enemies, one at a time and in packs of two to five. It was compared with Affliction and Destruction at every level. In the latest raid tests (22 Dec) it’s also the best Warlock spec: 1,148 damage a second, against 1,097 for Affliction and 1,080 for Destruction.',
      differ: [
        'Several guides rank Affliction first for raids. The simulator puts Demonology 5% ahead of it since the December hotfixes.'
      ],
      road: {
        hero: 'd1', head: 'Two demons, one fire',
        lede: 'This one is for dungeons, where somebody else holds the enemy. You and your Imp burn it down together, with about a third more damage than Affliction at 40.',
        total: 'The first 31, at level 40: more than twice the damage you’d do without them.',
        trees: [['Demonology', 1, 7], ['Destruction', 2, 4], ['Affliction', 0, 1]],
        chapters: [
          { g: 'd1', from: 40, to: 40, h: '31 points at once',
            p: 'Your second spec opens at 40 with exactly enough points for Demonic Pact. It’s only for dungeons, so nothing here was picked for fighting alone.',
            stops: [
              'Fire for both of you',
              ['Demonic Knowledge', 3, 0, 40, 'dam', 'tome', '+32%', 'damage', 'Spell damage equal to your level, for you and your demon.', 'At 40 that’s more than your gear gives you.', { big: 1, fig: 'tome' }],
              ['Demonic Brand', 3, 0, 40, 'dam', 'brand', '+18%', 'damage', 'Searing Pain marks the enemy, and your demon’s next six hits do extra damage. It also halves Searing Pain’s threat.', 'Your filler sets up the Imp, and the tank keeps hold of the enemy.', { big: 1, fig: 'brand' }],
              ['Master Demonologist', 5, 0, 40, 'dam', 'crown', '+8%', 'damage', 'With the Imp out, you both do 10% more Fire damage.', 'Most of what the two of you cast is fire.', {}],
              ['Improved Imp', 3, 0, 40, 'dam', 'imp', '+7%', 'damage', 'The Imp’s Firebolt hits 30% harder.', 'The Imp never stops casting it.', {}],
              ['Demonic Sacrifice and Demonic Pact', 2, 0, 40, 'dam', 'pair', '+6%', 'damage', 'Sacrifice the Succubus for 15% more Fire damage. The Pact keeps that bonus when you call another demon.', 'So you have the bonus and the Imp as well.', { big: 1, fig: 'pact' }],
              ['Unholy Power', 5, 0, 40, 'dam', 'demon', '+4%', 'damage', 'Your demon does 10% more damage.', 'The Imp does about two fifths of your damage, so it’s worth five points.', {}],
              ['Decimation', 2, 0, 40, 'dam', 'skull', '+2%', 'now, +6% at 60', 'Searing Pain does 6% more. Soul Fire is ready every 6 seconds, and below 35% health it’s 40% quicker and needs no Soul Shard.', 'A small gain until you learn Soul Fire at 48.', { fig: 'soul' }],
              'Keep the Imp burning',
              ['Demonic Energies', 2, 0, 40, 'man', 'share', '+25%', 'damage on a boss', 'Life Tap gives your demon as much mana as you, and your spells heal it.', 'Without this, the Imp runs dry in a long fight.', {}],
              ['Fel Vitality', 3, 0, 40, 'man', 'drop-horns', '+15%', 'mana', '15% more mana for you and your demon, and 15% more health for the demon.', 'More casting before either of you runs out.', {}],
              'Share the pain',
              ['Soul Link', 1, 0, 40, 'ali', 'chain', '−30%', 'damage taken', 'Your demon takes 30% of every hit on you, and you both do 3% more damage.', 'It saves you when something gets past the tank, and Demonic Pact needs it.', {}],
              ['Demonic Embrace', 2, 0, 40, 'ali', 'heart-horns', '+4%', 'health', '6% more Stamina.', 'This spec pays for its mana with health, through Life Tap.', {}]
            ] },
          { g: 'd2', from: 41, to: 60, h: 'The long road to Agonizing Flames',
            p: 'The best talent left sits behind 15 points in Destruction. That leaves two to spare.', fig: 'flames',
            stops: [
              ['Suppression', 2, 41, 42, 'dam', 'aim-eye', '+2%', 'damage', '2% more hits, and 8% less threat.', 'The two spare points. They go first because they help from the start.', {}],
              ['Bane', 5, 43, 47, 'dam', 'flame-fast', '+1%', 'now, +4% at 60', 'Immolate casts half a second quicker, and Soul Fire two seconds.', 'It pays from 48, when you have Soul Fire.', {}],
              ['Aftermath', 5, 48, 52, 'tol', 'blast', '+2%', 'damage', 'Immolate’s first hit does 50% more damage.', 'Five points on the way to the next row.', {}],
              ['Ruin', 5, 53, 57, 'dam', 'meteor', '+1%', 'now, +3% at 60', 'Your fire spells do double damage when they crit.', 'It pays once the next talent brings the crits.', {}],
              ['Agonizing Flames', 3, 58, 60, 'dam', 'flames', '+8%', 'damage', '10% more damage from every fire spell, and 10% more crits for Searing Pain.', 'Rain of Fire on packs counts too. This is what the last 15 points were for.', { big: 1 }]
            ] }
        ],
        passed: [
          ['Improved Corruption', 'With more Suppression, it would be up to 2% ahead from 44 to 57, then 6% behind at 60.'],
          ['Improved Shadow Bolt', 'The raid classic. This spec casts Searing Pain instead, so it adds nothing.'],
          ['Cataclysm', 'Cheaper fire. Life Tap already covers the mana.']
        ]
      }
    }
  ],
  Druid: [
    {
      k: 'cat', id: 'cat', n: 'Feral cat', role: 'Questing', plan: 'lv', stat: 'S',
      head: [[1, 19, 'A bear until 20, then a cat'], [20, 60, 'Quest as a cat']],
      marks: [[16, 'Swipe'], [20, 'Cat Form'], [24, 'Rake'], [30, 'Travel Form'], [40, 'Shifting Power'], [46, 'Naturalist'], [56, 'Nature’s Majesty']],
      climb: [14, 16, 16, 18, 22, 49, 53, 66, 78, 80, 89, 111, 112, 113, 115, 120, 143, 144, 145, 155, 157, 180, 175, 179, 183, 189, 240, 254, 259, 276, 315, 350, 406],
      sum: 'From 20, nothing else a Druid can do is as quick alone. Killing an enemy, recovering and running to the next takes a cat 20 to 23 seconds, a caster at least 27 and a bear at least 30.',
      rot: [
        [1, 5, 'Before you set off', 'Mark of the Wild.'],
        [6, 9, 'Before you set off', 'Mark of the Wild and Thorns.'],
        [10, 19, 'Before you set off', 'Mark of the Wild and Thorns, then Bear Form. Stay in it: you can eat and drink as a bear.'],
        [20, 60, 'Before you set off', 'Mark of the Wild and Thorns, then Cat Form. Stay in it: you can eat and drink as a cat.'],
        [1, 9, 'Moonfire', 'Once on each enemy, from level 4.'],
        [1, 9, 'Wrath', 'Everything else until Bear Form comes at 10.'],
        [12, 19, 'Enrage', 'Three seconds before you pull, so you start with some rage.'],
        [18, 60, 'Faerie Fire', 'On the way in. It costs nothing in a form, and it takes off some of their armour: 3 to 5% more damage.'],
        [10, 19, 'Maul', 'Your main attack, whenever you have the rage.'],
        [16, 19, 'Swipe', 'When you have 25 rage to spare.'],
        [24, 60, 'Rake', 'Keep it on the enemy until it’s nearly dead. Without it you do 9 to 17% less damage.'],
        [20, 23, 'Rip', 'At three combo points, if the enemy will live another 4 seconds.'],
        [24, 60, 'Rip', 'At four combo points, if the enemy will live another 8 seconds. In a long fight it’s 7 to 20% more damage than biting.'],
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
      differ: [
        'Guides often start with Furor, which gives back energy when you change form. Alone you hardly ever change, so it adds nothing. One popular order that starts with it, and leaves Ferocity and Savage Fury to the end, takes 8 to 19% longer on each enemy from level 20.',
        'Guides say to Shred from behind. With these talents Claw does as much or more even there, because it costs so much less energy.',
        'Opening from Prowl isn’t worth it on ordinary enemies. Ravage adds 5% at best in a short fight, and you walk to every enemy 30% slower.',
        'In the original game a form ignored your weapon. Here you hit as hard as your weapon does, so it’s the first slot to keep up.'
      ],
      road: {
        hero: 'c1', head: 'Four paws are faster',
        lede: 'You start out as a bear. At 20 you learn to be a cat, and from then on you kill, recover and run to the next enemy quicker than anything else a Druid can do.',
        total: 'All 51 together, alone at 60: a kill takes 11 seconds instead of 21, and costs you half the health.',
        trees: [['Feral Combat', 1, 7], ['Restoration', 2, 2], ['Balance', 0, 2]],
        chapters: [
          { g: 'c1', from: 10, to: 19, h: 'A bear, for now',
            p: 'Bear Form comes from a quest at 10. You’re slow but hard to kill, and all ten of these points still count once you’re a cat.',
            stops: [
              ['Ferocity', 5, 10, 14, 'dam', 'paw-claws', '+4%', 'now, +12% at 60', 'Claw, Rake, Maul and Swipe cost 5 less energy or rage.', 'It’s worth three times as much to a cat, because Claw is most of what you do.', {}],
              ['Feral Swiftness', 2, 15, 16, 'com', 'paw-fast', '−8%', 'time for each enemy, from 20', 'You run 30% faster as a cat, and dodge 4% more.', 'The dodge is all a bear gets from it. A cat spends nearly as long running as fighting, so nothing else here saves you as much time.', { big: 1 }],
              ['Thick Hide', 3, 17, 19, 'ali', 'hide', '−5%', 'health lost', 'More armour for every level you have, in any form.', 'As a cat it’s about 2%. It also takes ten points to open the next row, and these are the last three.', {}]
            ] },
          { g: 'c2', from: 20, to: 29, h: 'Now you’re a cat',
            p: 'Do the Cat Form quest the moment you reach 20. This is what it changes that day.', fig: 'styles',
            stops: [
              ['Feral Charge', 1, 20, 20, 'com', 'pounce', 'My call', '', 'Leap behind an enemy up to 25 yards away, every 30 seconds. As a bear you also root it and stop its spell.', 'I count it as 1.3 seconds saved on each enemy: about 5% quicker through a quest.', {}],
              ['Sharpened Claws', 2, 21, 22, 'dam', 'claw-sharp', '+7%', 'damage', '6% more critical strikes in a form.', 'Blood Frenzy needs it, and pays you a second time for every crit.', {}],
              ['Savage Fury', 2, 23, 24, 'dam', 'fangs', '+7%', 'damage', 'Claw, Rake, Maul and Swipe hit 10% harder.', 'Between them, Claw and Rake start every fight and fill most of it.', {}],
              ['Predatory Strikes', 3, 25, 27, 'dam', 'paw-burst', '+8%', 'damage', 'Attack power equal to one and a half times your level.', 'It makes everything hit harder, and it grows every time you level.', {}],
              ['Blood Frenzy', 2, 28, 29, 'dam', 'pips', '+3%', 'now, +9% at 60', 'A critical hit that builds combo points gives you one more.', 'Your next Ferocious Bite comes sooner. The more you crit, the better it gets.', {}]
            ] },
          { g: 'c3', from: 30, to: 40, h: 'Keep it bleeding',
            p: 'Rake leaves a bleed on everything you fight. These points make that count, and find a use for the mana a cat never touches.',
            stops: [
              ['Leader of the Pack', 1, 30, 30, 'dam', 'pack', '+4%', 'damage', '3% more critical strikes for you and everyone in your group.', 'A lot for one point, and your groups will thank you.', {}],
              ['Natural Instinct', 2, 31, 32, 'dam', 'cat-eye', '+2%', 'now, +5% at 60', 'The extra damage from a critical hit goes up by 20%.', 'It builds on every point of crit you have. Your heals get stronger too.', {}],
              ['Predatory Discipline', 1, 33, 33, 'dam', 'bite-keep', '+0.5%', 'now, +6% from 40', 'Ferocious Bite stops using up the energy you have left.', 'That energy goes on your next Claw. Shifting Power needs it as well.', {}],
              ['Feral Instinct', 1, 34, 34, 'tol', 'two-eyes', '', '', 'Swipe hits 10% harder, and you’re a little harder to spot when you prowl.', 'The last point it takes to reach Rend and Tear.', { small: 1 }],
              ['Rend and Tear', 5, 35, 39, 'dam', 'torn', '+9%', 'damage', '15% more damage to anything that’s bleeding.', 'Rake goes on first, so nearly everything after it hits harder.', { big: 1, fig: 'bleed' }],
              ['Shifting Power', 1, 40, 40, 'dam', 'mana-bolt', '+8%', 'damage', 'Turns about half your base mana into 40 energy, every 8 seconds.', 'A cat has mana and nothing to spend it on. Alone it covers this in about two fights out of five, so elites and bosses come first.', { big: 1, fig: 'shift' }]
            ] },
          { g: 'c4', from: 41, to: 60, h: 'Help from the other two trees',
            p: 'What’s left in Feral is for bears, and for a Shred you can’t use alone. Restoration and Balance both have more for a cat, once you’ve paid to get in.',
            stops: [
              ['Heart of the Wild', 5, 41, 45, 'tol', 'heart-leaf', '+2%', 'damage', '10% more Strength as a cat, and 20% more Stamina as a bear.', 'Small for a cat, but it’s the way to the next talent. Your bear gets a lot tougher.', {}],
              ['Naturalist', 5, 46, 50, 'dam', 'leaf-sun', '+16%', 'damage', 'Everything you do hits 10% harder.', 'Alone it’s worth more than 10%, because you start every fight with a full bar of energy, and that goes further too.', { big: 1, fig: 'full' }],
              ['Genesis', 5, 51, 55, 'tol', 'sprout', '+3%', 'damage', 'Rake and Rip do 10% more damage.', 'The way in to Balance. It pays a little as you go.', {}],
              ['Nature’s Majesty', 2, 56, 57, 'dam', 'antlers', '+8%', 'damage', '4% more critical strikes.', 'Each one brings an extra combo point, thanks to Blood Frenzy.', {}],
              ['Nature’s Reach', 2, 58, 59, 'dam', 'root-reach', '+5%', 'damage', '4% more hits.', 'Enemies of your level make you miss about one swing in twenty. This nearly puts an end to that, so skip hit on your gear.', {}],
              ['Natural Shapeshifter', 1, 60, 60, 'man', 'shapes', '+2%', 'damage', 'Shifting Power and changing form cost 10% less mana.', 'One point left over, for a few more Shifting Powers.', { small: 1 }]
            ] }
        ],
        passed: [
          ['Furor', 'It gives back energy when you change form. Alone you stay a cat, so it does nothing. Many guides start with it.'],
          ['Shredding Attacks', 'Cheaper Shreds. You can only Shred from behind, and an enemy you fight alone faces you.'],
          ['Natural Reaction', '10% dodge, instead of the points in Balance. By 60 it’s 5% worse: quicker kills save you more than dodging does.']
        ]
      }
    },
    {
      k: 'bear', id: 'bear', n: 'Bear tank', role: 'Tanking dungeons', plan: 'hv', stat: 'T', from: 40,
      head: 'Tank dungeons as a bear, from 40',
      marks: [[45, 'Heart of the Wild'], [50, 'Naturalist'], [55, 'Rend and Tear']],
      climb: [33, 42, 45, 51, 59, 66, 68, 77, 103, 108, 173, 227, 233, 224, 234, 263, 314, 316, 318, 321, 325, 361, 390, 388, 408, 421, 447, 502, 536, 579, 623, 692, 865],
      sum: 'For dungeons only. The 31 points you have at 40 are exactly enough for Lacerate, Primal Bite and all your dodge. Bears tank well: next to a Warrior or Paladin in the same gear, they make a little less threat and need a little more healing.',
      rot: [
        [10, 11, 'Before the pull', 'Mark of the Wild on everyone and Thorns on you.'],
        [12, 17, 'Before the pull', 'Mark of the Wild on everyone and Thorns on you. Enrage three seconds before you go: about 11% more threat in a short fight.', 'Enrage'],
        [18, 60, 'Before the pull', 'Mark of the Wild on everyone and Thorns on you. Enrage three seconds before you go: about 11% more threat in a short fight. Pull with Faerie Fire.', 'Faerie Fire'],
        [10, 60, 'Demoralizing Roar', 'Early in every fight. It costs 3% of your threat and takes about a fifth off what they do to you.'],
        [16, 60, 'Packs: Swipe', 'Your main attack on three or more. It hits three of them, so move to another enemy after each one and none gets away.', 'Swipe for packs'],
        [40, 60, 'Primal Bite', 'Every time it’s ready. On a pack, only when you have rage left after Swipe.'],
        [40, 60, 'Lacerate', 'Your main attack on one enemy. It stacks to five: carry on after that, because the threat keeps coming.'],
        [10, 39, 'Maul', 'Your main attack on one enemy.'],
        [40, 60, 'Maul', 'Only above 50 rage. Used sooner it takes the rage from Lacerate, and you lose up to 6% of your threat.']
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
      differ: [
        'Some guides leave out Natural Reaction and put nine points in Balance. That makes the same threat, but you go down 11 to 12% sooner. Blizzard raised Natural Reaction to 10% dodge on 7 December.',
        'The simulator’s own bear build differs from this one by two points: it takes Predatory Discipline and Shifting Power, for when you play as a cat. Blood Frenzy in their place is 5% more threat.',
        'Guides use Maul from about 35 rage. Waiting for 50 leaves more for Lacerate and Primal Bite: about 2% more threat on one enemy.'
      ],
      road: {
        hero: 'b1', head: 'Keep every eye on you',
        lede: 'This one is for dungeons. A tank has two jobs: make enough threat that nothing turns on your friends, and stay standing. Every point here does one or the other.',
        total: 'The first 31, at level 40: three times the threat on one enemy, twice as much on a pack, and you last a quarter longer.',
        trees: [['Feral Combat', 1, 7], ['Restoration', 2, 2]],
        chapters: [
          { g: 'b1', from: 40, to: 40, h: '31 points at once',
            p: 'Your second spec opens at 40, with exactly enough points for Lacerate, Primal Bite and all your dodge. Is a bear a good tank? Yes, though it works harder on packs. Here it is at 60, against the other two.', fig: 'tanks',
            stops: [
              'Threat on one enemy',
              ['Lacerate', 1, 0, 40, 'dam', 'lacerate', '+33%', 'threat, +46% on a boss', 'A new attack: a bleed that stacks five times and makes a lot of threat.', 'Each one hits harder than the last. Keep going after five, because it’s still the best use of your rage.', { big: 1, fig: 'stack' }],
              ['Primal Bite', 1, 0, 40, 'dam', 'bear-bite', '+11%', 'threat', 'A big bite every 6 seconds, with a lot of threat.', 'Use it every time it’s ready, before anything else.', {}],
              ['Sharpened Claws', 2, 0, 40, 'dam', 'claw-sharp', '+9%', 'threat', '6% more critical strikes in a form.', 'Blood Frenzy turns each of them into rage.', {}],
              ['Predatory Strikes', 3, 0, 40, 'dam', 'paw-burst', '+5%', 'threat', 'Attack power equal to one and a half times your level.', 'Everything hits harder, on one enemy or many.', {}],
              ['Blood Frenzy', 2, 0, 40, 'dam', 'pips', '+4%', 'threat', 'Every critical hit gives you 5 rage.', 'Rage is what you make threat with.', {}],
              ['Leader of the Pack', 1, 0, 40, 'dam', 'pack', '+4%', 'threat', '3% more critical strikes for the whole group.', 'Everyone gets it, and Primal Bite needs it.', {}],
              'Threat on a pack',
              ['Feral Instinct', 3, 0, 40, 'dam', 'swipe', '+19%', 'threat on a pack', 'Swipe hits 30% harder.', 'On three or more enemies, Swipe is nearly all you do. It hits three at most, so move to another target after each one.', { big: 1, fig: 'four' }],
              ['Ferocity', 5, 0, 40, 'dam', 'paw-claws', '+14%', 'threat on a pack', 'Swipe, Maul and Primal Bite cost 5 less rage.', 'A Swipe costs 15 instead of 20, so you can swing it a third more often.', {}],
              ['Savage Fury', 2, 0, 40, 'dam', 'fangs', '+7%', 'threat on a pack', 'Swipe and Maul hit 10% harder.', 'It does nothing for you on one enemy, but Lacerate needs it.', {}],
              'Staying on your feet',
              ['Natural Reaction', 5, 0, 40, 'ali', 'bear-dodge', '+13%', 'longer alive', '10% more dodge, and 5 rage each time you dodge.', 'The only talent that does both jobs at once: that rage is 4 to 7% more threat.', { big: 1 }],
              ['Thick Hide', 3, 0, 40, 'ali', 'hide', '+6%', 'longer alive', 'More armour for every level you have.', 'You can’t block or parry, so armour has to take the edge off every hit that lands.', {}],
              ['Feral Swiftness', 2, 0, 40, 'ali', 'paw-fast', '+5%', 'longer alive', '4% more dodge, and a cat that runs 30% faster.', 'You’re here for the dodge. The speed is handy on the way back after a wipe.', {}],
              'Getting to them',
              ['Feral Charge', 1, 0, 40, 'com', 'pounce', 'My call', '', 'Charge an enemy up to 25 yards away, hold it still for 4 seconds and stop its spell.', 'For the one that runs at your healer, and the one that won’t stop casting.', {}]
            ] },
          { g: 'b2', from: 41, to: 60, h: 'Health first, then threat',
            p: 'The dungeons after 40 hit harder, so health comes next. After that it’s threat all the way.',
            stops: [
              ['Heart of the Wild', 5, 41, 45, 'ali', 'heart-leaf', '+13%', 'longer alive', '20% more Stamina as a bear.', 'Nothing left in the trees does more for your healer.', { big: 1 }],
              ['Naturalist', 5, 46, 50, 'dam', 'leaf-sun', '+10%', 'threat', 'Everything you do hits 10% harder.', 'It counts everywhere: one enemy, a pack or a boss.', {}],
              ['Rend and Tear', 5, 51, 55, 'dam', 'torn', '+10%', 'threat on one enemy', '15% more damage to anything that’s bleeding.', 'Lacerate keeps your target bleeding. It does nothing on a pack, so it waits until here.', {}],
              ['Natural Instinct', 2, 56, 57, 'dam', 'cat-eye', '+2%', 'threat', 'The extra damage from a critical hit goes up by 20%.', 'A little more on everything.', {}],
              ['Shredding Attacks', 3, 58, 60, 'dam', 'gash-less', '+6%', 'threat on one enemy', 'Lacerate costs 3 less rage.', 'The last three points go on the attack you use most.', {}]
            ] }
        ],
        passed: [
          ['Nine points in Balance', 'A popular choice in place of Natural Reaction. The threat is the same, but you go down 11 to 12% sooner.'],
          ['Predatory Discipline and Shifting Power', 'Cat talents. The simulator’s own bear takes them. Blood Frenzy in their place is 5% more threat.'],
          ['Brutal Impact', 'A longer Bash, more often. It does nothing for your threat or your health.']
        ]
      }
    }
  ]
};
