"""The words on roads.html. The numbers come from tools/sim/worth.py and dungeon.py; build.py checks the points against the app's plans.
A stop: (talent, points spent here, first level, last level, job, pictogram, number, unit, what it does, why it's there, options).
What it does is Blizzard's wording cut short, at the rank you have there; it's shown in bold above the reason."""
CALL = ('My call', '')

ROADS = [
    dict(
        id='enhancement', who='Brakka', name='Enhancement', cls='Shaman', plan='lv', hero='e1',
        head='Kill first, then stay alive',
        lede='Up to 45, the best defence is a dead enemy, so nearly every point is damage or mana. After that, the damage talents left hardly speed up a kill, so the points go on mana, dodge and health.',
        total='All 51 together, alone at 60: kills 1.7 times as fast, and half the health lost on each enemy.',
        trees=[('Enhancement', 1, 7), ('Restoration', 2, 3)],
        chapters=[
            dict(g='e1', sign='10–24', h='The cheap road to Stormstrike', p='Stormstrike needs 15 points beneath it. These are the best 15 on offer, give or take one choice I’d now make differently.', stops=[
                ('Thundering Strikes', 5, 10, 14, 'dam', 'thunder', '+5%', 'damage', '5% more critical strikes, with swings and spells.', 'They pay again later, when every melee crit sets off Flurry.', {}),
                ('Mental Dexterity', 3, 15, 17, 'dam', 'eye-blade', '+8%', 'damage', 'Attack power equal to your Intellect.', 'You want Intellect for the mana anyway. Now it hits for you as well.', {}),
                ('Improved Lightning Shield', 2, 18, 19, 'tol', 'orbs', '+1%', 'damage', 'Lightning Shield does 10% more damage.', 'The best of what’s left up here. These two points open the third row at 20.', {}),
                ('Elemental Weapons', 3, 20, 22, 'tol', 'axe', '+1%', 'damage', 'Windfury Weapon is 40% stronger, and Rockbiter Weapon 20%.', 'That sounds bigger than it is. It’s the one I’d change: Anticipation’s dodge is worth more here. It isn’t worth paying for a respec, but take it if you ever do one.', {}),
                ('Shamanistic Focus', 1, 23, 23, 'man', 'half-drop', '−42%', 'mana for each kill', 'Shocks and Lightning Shield cost 45% less mana.', 'One point halves the time you spend drinking.', dict(big=1, fig='focus')),
                ('Improved Lightning Shield', 1, 24, 24, 'tol', 'orbs', '', '', 'Lightning Shield now does 15% more.', 'The last point it takes to open row four.', dict(small=1)),
            ]),
            dict(g='e2', sign='25–34', h='Stormstrike, and what readies it again', p='The heart of the plan: your best hit, and the talents that bring it round again sooner.', stops=[
                ('Stormstrike', 1, 25, 25, 'dam', 'storm-blades', '+22%', 'damage', 'An extra weapon hit every 8 seconds. Your next Earth Shock or Lightning Bolt hits 20% harder.', 'No other single point comes close.', dict(big=1)),
                ('Improved Ghost Wolf', 2, 26, 27, 'com', 'wolf', *CALL, 'Ghost Wolf is instant, and works indoors.', 'It adds no damage at all, but you’ll use it between almost every fight.', {}),
                ('Flurry', 2, 28, 29, 'dam', 'slashes', '+2%', 'damage', 'After a melee crit, your next three swings come 12% faster.', 'Two points open the next row. The other three can wait until 52.', {}),
                ('Improved Stormstrike', 2, 30, 31, 'man', 'bolt-loop', '−20%', 'mana for each kill', 'Each Stormstrike keeps half your mana regeneration going for 15 seconds. A dodge or a parry readies Stormstrike at once.', 'The mana helps now. The second half is why dodging and parrying get points later.', dict(big=1, fig='loop', here='Brakka is here: level 30 on 29 December.')),
                ('Spirit Weapons', 1, 32, 32, 'ali', 'parry', '−7%', 'health lost', 'You can parry, and your attacks draw 30% less threat.', 'That’s fewer hits taken, and each parry readies Stormstrike, so you also do 2% more damage.', {}),
                ('Mental Quickness', 2, 33, 34, 'dam', 'eye-bolt', '+3%', 'damage', 'Spell damage equal to 30% of your Intellect.', 'On ordinary enemies it beats two more points of Flurry, and Rage of the Farseer needs it at 40.', {}),
            ]),
            dict(g='e3', sign='35–45', h='The storm breaks', p='Eleven points of pure damage. With all your talents, a kill at 45 takes 9 seconds instead of 17.', stops=[
                ('Maelstrom Weapon', 5, 35, 39, 'dam', 'spiral', '+6 to 19%', 'damage', 'Your swings charge up your next Lightning Bolt. Each charge, up to five, makes it 20% quicker and cheaper and 15% stronger.', 'At five charges it’s instant and free. Charging takes time, so the longer the fight, the more it gives.', dict(big=1, fig='charge')),
                ('Rage of the Farseer', 1, 40, 40, 'dam', 'farseer', '+9%', 'in the fight you use it', '30% faster attacks for 25 seconds, every 3 minutes.', 'One point for whichever fight looks worst.', {}),
                ('Tidal Focus', 5, 41, 45, 'dam', 'aim', '+5%', 'damage', '5% more hits, with attacks and spells.', 'From here on you can ignore hit rating on your gear.', {}),
            ]),
            dict(g='e4', sign='46–60', h='Stop drinking, stop dying', p='Nine of these points could buy damage instead: Concussion, Call of Flame and Elemental Devastation. I tested both.', fig='choice', stops=[
                ('Mindfulness', 3, 46, 48, 'man', 'drop-flow', '−24%', 'mana for each kill', 'Half your mana regeneration keeps going while you cast.', 'It comes on top of what Improved Stormstrike gives, so you stop to drink less.', {}),
                ('Anticipation', 3, 49, 51, 'ali', 'dodge', '−9%', 'health lost', 'You dodge 6% more often.', 'It looks like a tank’s talent. But each dodge readies Stormstrike, so you do 2% more damage too.', {}),
                ('Flurry', 3, 52, 54, 'dam', 'slashes', '+2%', 'damage', 'After a melee crit, those three swings now come 30% faster.', 'The best damage still on offer.', {}),
                ('Improved Reincarnation', 2, 55, 56, 'ali', 'rise', '+4%', 'health', '4% more health. You can rise from the dead every 40 minutes instead of every hour, with more health and mana.', 'Dying costs you less, and the health helps in every fight.', {}),
                ('Water Shield', 1, 57, 57, 'man', 'drop-ring', '−59%', 'mana for each kill', 'A shield that gives back 2% of your mana when you’re hit or land a spell crit.', 'For when you’re running low. Kills take about 15% longer while it’s up, so go back to Lightning Shield once you’ve recovered.', {}),
                ('Toughness', 3, 58, 60, 'ali', 'heart-plate', '+4%', 'health', '6% more Stamina.', 'Nothing clever: a cushion for the fights that go wrong.', {}),
            ]),
        ],
        passed=[
            ('Concussion and Call of Flame', 'The damage choice above. If you end up mostly in dungeons at 60, swap them in for up to 6% more.'),
            ('Reverberation', 'Faster shocks kill 3.5% sooner, then you lose the time again drinking.'),
            ('Ancestral Knowledge', '10% more Intellect sounds ideal. Alone it adds under 1% damage, for five points.'),
        ]),
    dict(
        id='restoration', who='Brakka', name='Restoration', cls='Shaman', plan='hv', hero='r1',
        head='Make every drop of mana count',
        lede='A healer runs out of mana long before running out of time. So half the points make each heal bigger or faster, and most of the rest keep the mana coming.',
        total='The first 31, at level 40: one mana bar heals 2.7 times as much.',
        trees=[('Restoration', 2, 7), ('Enhancement', 1, 1)],
        chapters=[
            dict(g='r1', sign='40', h='31 points at once', p='Your second spec opens at 40 with exactly enough points for Riptide. It’s only for dungeons, so nothing here was picked for fighting alone.', fig='jars', stops=[
                'Bigger, faster heals',
                ('Healing Way', 3, 0, 40, 'dam', 'heart-plus', '+25%', 'from Healing Wave', 'Healing Wave heals 25% more.', 'That’s your main heal, for the same mana. Riptide needs it as well.', {}),
                ('Improved Healing Wave', 5, 0, 40, 'dam', 'wave-fast', '+25%', 'healing a second', 'Healing Wave is half a second quicker.', 'It’s the heal you cast most.', {}),
                ('Purification', 5, 0, 40, 'dam', 'pure', '+38%', 'healing a second', 'Every heal is 10% bigger, and Healing Wave and Chain Heal are half a second quicker.', 'Bigger and faster at once: nothing else does as much when somebody’s dropping.', {}),
                ('Tidal Mastery', 5, 0, 40, 'dam', 'wave-star', '+3%', 'healing', '5% more critical heals.', 'Each one also returns mana through Water Shield, and toughens the tank through Ancestral Healing.', {}),
                ('Riptide', 1, 0, 40, 'dam', 'riptide', '+22%', 'from one mana bar', 'An instant heal that keeps healing for 15 seconds. Chain Heal does 50% more when you cast it on that person.', 'Nothing you have heals more for its mana.', dict(big=1)),
                'Mana that lasts',
                ('Mindfulness', 3, 0, 40, 'man', 'drop-flow', '+33%', 'from one mana bar', 'Half your mana regeneration keeps going while you cast.', 'Over three minutes, no other talent stretches your mana as far.', dict(big=1)),
                ('Mana Tide Totem', 1, 0, 40, 'man', 'tide-totem', '+13%', 'from one mana bar', 'A totem that gives your group mana for 12 seconds, every 5 minutes.', 'One point, and it tops up everybody, not just you.', {}),
                ('Tidal Focus', 5, 0, 40, 'man', 'aim', '+11%', 'from one mana bar', 'Every heal costs 10% less mana.', 'Nothing to press and nothing to time: it works on every cast.', {}),
                ('Water Shield', 1, 0, 40, 'man', 'drop-ring', '+2%', 'from one mana bar', 'A shield that gives back 2% of your mana when you crit or get hit.', 'The number is with nobody hitting you. It’s more when somebody is.', {}),
                'For emergencies',
                ('Nature’s Swiftness', 1, 0, 40, 'ali', 'leaf', *CALL, 'Every 3 minutes, one Nature spell is instant.', 'Save it for a Healing Wave, the moment somebody is about to die.', {}),
                ('Ancestral Healing', 1, 0, 40, 'ali', 'heart-shield', *CALL, 'A critical heal gives the person 8% more armour for 15 seconds.', 'Your tank takes less from every swing after it.', {}),
            ]),
            dict(g='r2', sign='41–60', h='Comfort first, then crits', p='The big talents are in. What’s left is small, so the first five points make the job easier.', stops=[
                ('Ancestral Healing', 2, 41, 42, 'ali', 'heart-shield', *CALL, 'Now it’s 25% more armour.', 'With more crits still to come, the tank has it more of the time.', {}),
                ('Healing Focus', 3, 43, 45, 'com', 'anchor', *CALL, 'A 70% chance that a hit doesn’t slow your heal.', 'I moved this up from 58. It costs under 2% healing along the way.', {}),
                ('Thundering Strikes', 5, 46, 50, 'dam', 'thunder', '+3%', 'healing', '5% more critical strikes, heals included.', 'The same talent as in your questing plan, doing a different job.', {}),
                ('Ancestral Knowledge', 5, 51, 55, 'man', 'scroll', '+4%', 'from one mana bar', '10% more Intellect.', 'A bigger mana bar, and a few more crits.', {}),
                ('Restorative Totems', 5, 56, 60, 'man', 'spring-totem', '+2%', 'from one mana bar', 'Mana Spring Totem gives 25% more, and Healing Stream Totem 50% more.', 'The number is only your share: the whole group gets them.', {}),
            ]),
        ],
        passed=[
            ('Mental Quickness', '6% more from every mana bar, but it sits behind 20 points in Enhancement.'),
            ('Totemic Focus', 'Cheaper totems. You only put one down every minute or two.'),
            ('Natural Grace', '15% less threat. Only worth it if enemies keep turning on you.'),
        ]),
    dict(
        id='affliction', who='Dexxis', name='Affliction', cls='Warlock', plan='lv', hero='a1',
        head='Let it rot while the wand works',
        lede='Your spells keep hurting an enemy while you do something else. Until 46 that something is your wand, which costs no mana, so you hardly ever stop to drink.',
        total='All 51 together, alone at 60: a kill takes 17 seconds instead of 38.',
        trees=[('Affliction', 0, 7), ('Demonology', 1, 2)],
        chapters=[
            dict(g='a1', sign='10–19', h='Corruption on the run', p='Ten points and two talents. Both help from the first point.', stops=[
                ('Improved Corruption', 5, 10, 14, 'dam', 'corrupt', '+10%', 'damage', 'Corruption casts two seconds quicker, and does 10% more damage.', 'That makes it instant from 14. Then you can cast it as you walk, on one enemy after another.', dict(big=1, fig='cast', here='Dexxis is here: level 12 on 29 December.')),
                ('Suppression', 5, 15, 19, 'dam', 'aim-eye', '+3%', 'damage', '5% more hits, and 20% less threat.', 'Your wand counts too. And with less threat, the Voidwalker keeps hold of enemies more easily.', {}),
            ]),
            dict(g='a2', sign='20–34', h='Three spells ticking, one wand shooting', p='Siphon Life needs 20 points beneath it, so the small talents come first. Most of them grow once Wrack arrives.', fig='ticks', stops=[
                ('Improved Bane of Agony', 2, 20, 21, 'dam', 'thorns', '+1%', 'damage', 'Bane of Agony does 10% more damage.', 'It’s your second spell. It hits harder the longer it runs, so quick kills waste most of it.', {}),
                ('Pandemic', 3, 22, 24, 'dam', 'spores', '+1%', 'now, +3% at 60', 'Your ticking spells do double damage when they crit.', 'You don’t crit much yet, so this grows with your gear.', {}),
                ('Nightfall', 2, 25, 26, 'dam', 'moon', '+2%', 'damage', 'Each Corruption tick has a 4% chance to make your next Shadow Bolt instant.', 'It’s the only time you’ll cast one.', {}),
                ('Malevolence', 3, 27, 29, 'dam', 'crown-eye', '+1%', 'now, +3% at 60', '3% more critical strikes with Shadow spells.', 'That’s just what Pandemic wants. Two more points follow after Siphon Life.', {}),
                ('Siphon Life', 1, 30, 30, 'dam', 'heart-drain', '+6%', 'damage', 'A new ticking spell: 30 seconds of damage that heals you as it goes.', 'Your third, for one quick cast. Wrack needs it too.', {}),
                ('Malevolence', 2, 31, 32, 'dam', 'crown-eye', '', '', 'Now it’s 5% more critical strikes.', 'The last two points.', dict(small=1)),
                ('Grim Reach', 2, 33, 34, 'com', 'reach', *CALL, 'Affliction spells reach 36 yards instead of 30.', 'The next row needs two more points here, and nothing else on offer helps while you use a wand. From further back, fewer enemies join in.', {}),
            ]),
            dict(g='a3', sign='35–43', h='Wrack, but not for everything yet', p='Wrack is the prize at the bottom of the tree. It’s also very thirsty.', stops=[
                ('Shadow Mastery', 5, 35, 39, 'dam', 'eclipse', '+4%', 'now, +7% at 60', '10% more damage from every Shadow spell.', 'It grows when Wrack takes over from the wand.', {}),
                ('Wrack', 1, 40, 40, 'dam', 'beam', '+21%', 'on elites', 'A six-second beam of Shadow damage. While you channel it, your other three spells tick twice as fast.', 'It drinks about half your mana on each enemy, so until 46 save it for elites.', dict(big=1, fig='wrack')),
                ('Soul Siphon', 3, 41, 43, 'dam', 'gem', '+10%', 'on elites', 'Wrack does 12% more damage for each of your three spells on the enemy.', 'That’s 36% more with all three running.', {}),
            ]),
            dict(g='a4', sign='44–60', h='Feed it, and stay standing', p='From 46 Wrack replaces the wand on every enemy: it’s quicker even with the drinking. The rest of the points pay for it.', fig='cross', stops=[
                ('Improved Life Tap', 2, 44, 45, 'man', 'tap', '+20%', 'mana from Life Tap', 'Life Tap gives 20% more mana for the same health.', 'It comes just before Wrack needs it.', {}),
                ('Fel Concentration', 3, 46, 48, 'com', 'hourglass', *CALL, 'A 70% chance that a hit doesn’t cut Wrack short.', 'A broken channel is wasted mana.', {}),
                ('Demonic Embrace', 5, 49, 53, 'ali', 'heart-horns', '+10%', 'health', '15% more Stamina.', 'For a Warlock, health is spare mana too, through Life Tap.', {}),
                ('Improved Voidwalker', 3, 54, 56, 'ali', 'void', *CALL, 'The Voidwalker’s taunts, its self-healing and its shield are 30% stronger.', 'It holds enemies better, and you get a bigger shield when you have to sacrifice it.', {}),
                ('Fel Vitality', 3, 57, 59, 'man', 'drop-horns', '+15%', 'mana', '15% more mana for you, and 15% more health and mana for your demon.', 'Wrack spends the mana, and the Voidwalker needs the health.', {}),
                ('Unholy Power', 1, 60, 60, 'dam', 'demon', '', '', 'Your demon does 2% more damage.', 'One point left over.', dict(small=1)),
            ]),
        ],
        passed=[
            ('Improved Drains and Soul Harvest', 'Popular early picks. They add nothing while the wand is your filler.'),
            ('Improved Shadow Bolt', 'You only cast Shadow Bolt when Nightfall makes it instant, so five points add 0.3%.'),
            ('Amplify Curse', 'One stronger Bane of Agony every 3 minutes. On an ordinary enemy you’d never notice.'),
        ]),
    dict(
        id='demonology', who='Dexxis', name='Demonology', cls='Warlock', plan='hv', hero='d1',
        head='Two demons, one fire',
        lede='This one is for dungeons, where somebody else holds the enemy. You and your Imp burn it down together, with about a third more damage than Affliction at 40.',
        total='The first 31, at level 40: more than twice the damage you’d do without them.',
        trees=[('Demonology', 1, 7), ('Destruction', 2, 4), ('Affliction', 0, 1)],
        chapters=[
            dict(g='d1', sign='40', h='31 points at once', p='Dexxis’s second spec opens at 40 too, with exactly enough points for Demonic Pact. Nothing here was picked for fighting alone.', stops=[
                'Fire for both of you',
                ('Demonic Knowledge', 3, 0, 40, 'dam', 'tome', '+32%', 'damage', 'Spell damage equal to your level, for you and your demon.', 'At 40 that’s more than your gear gives you.', dict(big=1, fig='tome')),
                ('Demonic Brand', 3, 0, 40, 'dam', 'brand', '+18%', 'damage', 'Searing Pain marks the enemy, and your demon’s next six hits do extra damage. It also halves Searing Pain’s threat.', 'Your filler sets up the Imp, and the tank keeps hold of the enemy.', dict(big=1, fig='brand')),
                ('Master Demonologist', 5, 0, 40, 'dam', 'crown', '+8%', 'damage', 'With the Imp out, you both do 10% more Fire damage.', 'Most of what the two of you cast is fire.', {}),
                ('Improved Imp', 3, 0, 40, 'dam', 'imp', '+7%', 'damage', 'The Imp’s Firebolt hits 30% harder.', 'The Imp never stops casting it.', {}),
                ('Demonic Sacrifice and Demonic Pact', 2, 0, 40, 'dam', 'pair', '+6%', 'damage', 'Sacrifice the Succubus for 15% more Fire damage. The Pact keeps that bonus when you call another demon.', 'So you have the bonus and the Imp as well.', dict(big=1, fig='pact')),
                ('Unholy Power', 5, 0, 40, 'dam', 'demon', '+4%', 'damage', 'Your demon does 10% more damage.', 'The Imp does about two fifths of your damage, so it’s worth five points.', {}),
                ('Decimation', 2, 0, 40, 'dam', 'skull', '+2%', 'now, +6% at 60', 'Searing Pain does 6% more. Soul Fire is ready every 6 seconds, and below 35% health it’s 40% quicker and needs no Soul Shard.', 'A small gain until you learn Soul Fire at 48.', dict(fig='soul')),
                'Keep the Imp burning',
                ('Demonic Energies', 2, 0, 40, 'man', 'share', '+25%', 'damage on a boss', 'Life Tap gives your demon as much mana as you, and your spells heal it.', 'Without this, the Imp runs dry in a long fight.', {}),
                ('Fel Vitality', 3, 0, 40, 'man', 'drop-horns', '+15%', 'mana', '15% more mana for you and your demon, and 15% more health for the demon.', 'More casting before either of you runs out.', {}),
                'Share the pain',
                ('Soul Link', 1, 0, 40, 'ali', 'chain', '−30%', 'damage taken', 'Your demon takes 30% of every hit on you, and you both do 3% more damage.', 'It saves you when something gets past the tank, and Demonic Pact needs it.', {}),
                ('Demonic Embrace', 2, 0, 40, 'ali', 'heart-horns', '+4%', 'health', '6% more Stamina.', 'This spec pays for its mana with health, through Life Tap.', {}),
            ]),
            dict(g='d2', sign='41–60', h='The long road to Agonizing Flames', p='The best talent left sits behind 15 points in Destruction. That leaves two to spare.', fig='flames', stops=[
                ('Suppression', 2, 41, 42, 'dam', 'aim-eye', '+2%', 'damage', '2% more hits, and 8% less threat.', 'The two spare points. They go first because they help from the start.', {}),
                ('Bane', 5, 43, 47, 'dam', 'flame-fast', '+1%', 'now, +4% at 60', 'Immolate casts half a second quicker, and Soul Fire two seconds.', 'It pays from 48, when you have Soul Fire.', {}),
                ('Aftermath', 5, 48, 52, 'tol', 'blast', '+2%', 'damage', 'Immolate’s first hit does 50% more damage.', 'Five points on the way to the next row.', {}),
                ('Ruin', 5, 53, 57, 'dam', 'meteor', '+1%', 'now, +3% at 60', 'Your fire spells do double damage when they crit.', 'It pays once the next talent brings the crits.', {}),
                ('Agonizing Flames', 3, 58, 60, 'dam', 'flames', '+8%', 'damage', '10% more damage from every fire spell, and 10% more crits for Searing Pain.', 'Rain of Fire on packs counts too. This is what the last 15 points were for.', dict(big=1)),
            ]),
        ],
        passed=[
            ('Improved Corruption', 'With more Suppression, it would be up to 2% ahead from 44 to 57, then 6% behind at 60.'),
            ('Improved Shadow Bolt', 'The raid classic. This spec casts Searing Pain instead, so it adds nothing.'),
            ('Cataclysm', 'Cheaper fire. Life Tap already covers the mana.'),
        ]),
]
JOBS = [('dam', 'Damage'), ('man', 'Mana'), ('ali', 'Staying alive'), ('com', 'Comfort'), ('tol', 'Toll')]
