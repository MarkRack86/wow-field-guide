/* Build tab: the best talents, rotation, gear, potions and food for each character's two specs, and the class quests.
   Talent plans come from the page's tc-data ("lv" is the first spec, "hv" the second). Gear, potions, food and stat weights
   come from gear-data.js. The rotations, reasons and test results below were worked out on 23 Dec 2026 in WoWSims Forever
   (https://github.com/wowsims/forever) at levels 11 to 60: see "How the builds were worked out" in CLAUDE.md. */
(function () {
  'use strict';
  var root = document.getElementById('bb-root'), M = window.WOWF_M, G = window.WOWF_GEAR, DB = window.WOWF_DB;
  if (!root || !M || !G || !DB) return;
  var esc = M.esc, money = M.money, store = M.store;

  /* ---------- The specs ----------
     why: a talent's reason. rot: [from level, to level, what, how, a shorter name for "Coming up"]. tips: [from, to, heading, text]. */
  var SPECS = {
    Shaman: [
      { k: 'enh', n: 'Enhancement', role: 'Questing and damage', plan: 'lv', stat: 'S',
        sum: 'A slow two-handed weapon with Windfury Weapon. It is also the strongest Shaman damage spec at 60: 14% ahead of Elemental in raid gear.',
        why: {
          'Thundering Strikes': '5% more critical strikes, on spells and swings.',
          'Mental Dexterity': 'Every point of Intellect gives a point of attack power.',
          'Improved Lightning Shield': 'Lightning Shield is about a tenth of your damage while you’re being hit.',
          'Elemental Weapons': 'A small gain: about 1% with Windfury Weapon, 3% with Rockbiter. It mostly opens the next row.',
          'Shamanistic Focus': 'Shocks and Lightning Shield cost 45% less.',
          'Stormstrike': 'Your best button, every 8 seconds.',
          'Improved Ghost Wolf': 'Ghost Wolf is instant and works indoors. It adds no damage, but it saves the most time.',
          'Flurry': 'Faster swings after a critical hit.',
          'Improved Stormstrike': 'Half your mana regeneration keeps going for 15 seconds after each Stormstrike.',
          'Spirit Weapons': 'You can parry, and you draw less threat in groups.',
          'Mental Quickness': 'Spell damage equal to 30% of your Intellect. It beats three more points of Flurry by about 2%.',
          'Maelstrom Weapon': 'The biggest gain in the plan: about 12% more damage for all five, with free instant Lightning Bolts. Finish it before anything else.',
          'Rage of the Farseer': '30% faster attacks for 25 seconds, every 3 minutes.',
          'Tidal Focus': '5% more hits with everything. It takes the place of hit rating on your gear.',
          'Mindfulness': 'Mana keeps coming in while you fight.',
          'Concussion': 'A little more shock and Lightning Bolt damage.',
          'Call of Flame': '15% more from Flame Shock and Searing Totem, and Flame Shock lasts 9 seconds longer.',
          'Elemental Devastation': 'The best place for the last point.'
        },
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
          [25, 60, 'Low on mana', 'Stop Earth Shock first, below about a third. Stormstrike and Flame Shock give the most damage for their mana.'],
          [1, 60, 'Pulling', 'Pull with a shock, not a Lightning Bolt: casting one first lost 4 to 9% damage and cost more mana.'],
          [12, 60, 'Several enemies', 'Fire Nova, and Magma Totem from 26, do most of your damage to packs. Earthbind Totem slows them.'],
          [1, 60, 'In trouble', 'Healing Wave between swings, or Ghost Wolf from 20 to get away.']
        ],
        proof: 'Tested at every level from 31 to 60. Against this page’s old plan it does up to 4% more damage in the thirties. A popular guide order, which takes Tidal Focus before Maelstrom Weapon, was 7 to 12% behind in the forties.',
        differ: ['Most guides rank Intellect low. For you a point is worth three quarters of a point of Strength at 30, and as much as Strength from 35, because Mental Dexterity and Mental Quickness turn it into attack power and spell damage.',
          'One guide skips Maelstrom Weapon while levelling. It’s the best talent in the tree.',
          'Hit rating does almost nothing against enemies of your level once you have Tidal Focus at 45.'] },
      { k: 'resto', n: 'Restoration', role: 'Healing dungeons', plan: 'hv', stat: 'H',
        sum: 'Your second spec. It opens at 40 with 31 points, which is exactly enough for Riptide.',
        why: {
          'Improved Healing Wave': 'Healing Wave is half a second faster.',
          'Mindfulness': 'Half your mana regeneration keeps going while you cast: 30 to 45% more healing over a three-minute fight.',
          'Tidal Focus': 'Heals cost 10% less.',
          'Water Shield': 'Mana back when you crit or get hit.',
          'Ancestral Healing': 'Your critical heals give the tank up to 25% more armour.',
          'Mana Tide Totem': 'One point for about a fifth more healing in a long fight, and mana for the whole group.',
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
          [1, 60, 'Healing Wave', 'Your main heal, at its highest rank. With these talents it heals 25 to 45% more for the same mana than Lesser Healing Wave.'],
          [40, 60, 'Chain Heal', 'When three people are hurt. Start on someone with Riptide for 50% more.'],
          [20, 60, 'Lesser Healing Wave', 'Only when a Healing Wave would land too late.'],
          [33, 60, 'Nature’s Swiftness, then Healing Wave', 'Your emergency button. Keep it for one.'],
          [25, 60, 'Mana Tide Totem', 'At about half mana, not when you’re empty.']
        ],
        tips: [
          [10, 60, 'Between pulls', 'Drink early. You run out of mana long before you run out of time to cast.']
        ],
        proof: 'Worked out from Blizzard’s spell numbers: how much each talent adds to the healing one mana bar gives over three minutes. The simulator doesn’t cover healing.',
        differ: ['One popular order takes Nature’s Swiftness before Healing Way. Healing Way adds more than any other talent, so it comes first here, at 30 to 32.'] }
    ],
    Warlock: [
      { k: 'aff', n: 'Affliction', role: 'Questing', plan: 'lv', stat: 'SP',
        sum: 'Damage over time while your wand does the rest. The best of the three trees up to level 24, and the easiest on mana all the way.',
        why: {
          'Improved Corruption': 'Corruption gets faster with each point, and instant at level 14.',
          'Suppression': '5% more hits with spells and your wand: the best five points after Improved Corruption.',
          'Improved Bane of Agony': '10% more from Bane of Agony.',
          'Pandemic': 'Damage-over-time crits do double damage.',
          'Nightfall': 'Free instant Shadow Bolts.',
          'Malevolence': '5% more critical strikes with Shadow spells.',
          'Siphon Life': 'A third damage-over-time spell, which heals you.',
          'Improved Life Tap': 'More mana for the same health.',
          'Improved Drains': 'It starts to pay once Wrack and the drains are your filler.',
          'Shadow Mastery': '10% more Shadow damage.',
          'Wrack': 'Your new filler at 40: Corruption, Siphon Life and Bane of Agony tick twice as fast while you channel it.',
          'Soul Siphon': 'Up to 36% more from Wrack with all three on the target.',
          'Unholy Power': 'Your demon does 10% more.',
          'Fel Vitality': '15% more mana.',
          'Improved Shadow Bolt': 'Each Shadow Bolt crit raises your Shadow damage for 12 seconds.',
          'Demonic Embrace': 'A little more Stamina.'
        },
        rot: [
          [10, 60, 'Demon', function (L) { return L >= 20 ? 'Voidwalker when you’re alone and want it to hold the enemy. Succubus otherwise: 10 to 20% more damage.' : 'Voidwalker to hold the enemy while you’re alone.'; }],
          [4, 60, 'Corruption', 'First on every enemy that will live 9 seconds.'],
          [8, 60, 'Bane of Agony', 'Straight after. It hits harder the longer it runs, so skip it on enemies that die in under 12 seconds.'],
          [30, 60, 'Siphon Life', 'On enemies that will live 15 seconds.'],
          [1, 60, 'Immolate', function (L) { return L >= 40 ? 'Skip it now: Wrack is a better use of the time and the mana.' : 'On tougher enemies. It adds about 6% damage, but you use 50 to 100% more mana.'; }],
          [25, 60, 'Shadow Bolt on Shadow Trance', 'Only when Nightfall makes it instant.'],
          [1, 39, 'Wand', 'Everything else is wand time. It does as much damage as Shadow Bolt for no mana.'],
          [40, 60, 'Wrack', 'Your filler whenever your damage-over-time spells are up: 20% more damage than the wand at 40, and 60% more by 60.'],
          [6, 60, 'Life Tap', 'Below about 20% mana, while your health is good.']
        ],
        tips: [
          [20, 60, 'Elites and bosses', 'Curse of the Elements too, if the fight lasts over half a minute. A curse and a bane can be up together.'],
          [10, 39, 'Your wand', 'It’s your most important item until 40. One point of wand damage a second is worth about 4½ spell power.'],
          [4, 60, 'Several enemies', 'Corruption and Bane of Agony on everything your demon holds. Fear one that comes for you, but look first: feared enemies run into others.'],
          [10, 60, 'Soul Shards', 'Drain Soul on an enemy as it dies gives one. Your Healthstone, Soulstone and demons need them.'],
          [12, 60, 'In trouble', 'Health Funnel heals your demon, and Drain Life heals you.']
        ],
        proof: 'Tested at every level from 11 to 60. It does up to 6% more damage than this page’s old plan.',
        differ: ['Guides take Improved Drains, Soul Harvest and Fel Concentration in the teens. They add nothing while your wand is your filler.',
          'Guides often fill with Shadow Bolt. Up to 40 your wand does as much for no mana.',
          'If you don’t mind drinking, Destruction with Conflagrate does 4 to 12% more damage from 25 to 39, for 30 to 80% more mana.'] },
      { k: 'demo', n: 'Demonology', role: 'Dungeons and raids', plan: 'hv', stat: 'SP',
        sum: 'From level 35 it does 15 to 35% more damage to one enemy than Affliction, as long as someone else holds it. Use it as your second spec at 40, or respec around 31 if you mostly run dungeons.',
        why: {
          'Unholy Power': 'Your demon does 10% more.',
          'Improved Imp': 'Firebolt hits 30% harder.',
          'Fel Vitality': '15% more mana for you and your demon.',
          'Demonic Sacrifice': 'Leads to Soul Link now, and matters for its own sake at 40.',
          'Demonic Energies': 'Life Tap feeds your demon too.',
          'Demonic Embrace': 'More Stamina, on the way to the next row.',
          'Demonic Brand': 'Searing Pain marks the enemy, and your Imp’s next six hits do extra damage.',
          'Demonic Knowledge': 'Spell damage equal to your level, for you and your demon.',
          'Soul Link': '3% more damage, and your demon takes 30% of the damage you take.',
          'Master Demonologist': '10% more Fire damage with the Imp out.',
          'Demonic Pact': 'Sacrifice the Succubus for 15% more Fire damage and keep the Imp out as well.',
          'Suppression': 'Two points for 2% more hits.',
          'Bane': 'Immolate is half a second faster.',
          'Aftermath': 'Immolate hits 50% harder at the start.',
          'Ruin': 'Your Fire crits do double damage.',
          'Agonizing Flames': '10% more Searing Pain crits and damage.'
        },
        rot: [
          [10, 60, 'Demon', function (L) { return L >= 40 ? 'Summon the Succubus, use Demonic Sacrifice, then summon the Imp: 15% more Fire damage and the Imp together.' : 'Imp. It stays at range, and Blood Pact helps your group.'; }],
          [26, 60, 'Searing Pain', 'It puts Demonic Brand on the enemy for 10 seconds. Never let it drop.'],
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
        proof: 'Tested against Affliction and Destruction at every level. In the latest raid tests (22 Dec) it’s also the best Warlock spec: 1,148 damage a second, against 1,097 for Affliction and 1,080 for Destruction.',
        differ: ['Several guides rank Affliction first for raids. The simulator puts Demonology 5% ahead of it since the December hotfixes.'] }
    ]
  };
  /* Also coming up, by class; [level, what]. */
  var SOON = { Shaman: [[12, 'Fire Nova'], [20, 'Ghost Wolf'], [26, 'Magma Totem'], [32, 'Chain Lightning'], [40, 'mail armour'], [40, 'riding (about 100 gold)'], [40, 'your second spec']],
    Warlock: [[20, 'the Succubus'], [30, 'the Felhunter'], [40, 'the Felsteed (a free mount)'], [40, 'your second spec']] };
  var HANDY = {
    Shaman: ['Astral Recall is a second hearthstone, with a 15-minute cooldown.', 'Totems only work near you, so place them as the fight starts.', 'Improved Ghost Wolf makes Ghost Wolf instant, which speeds up every herb run.',
      'Water Breathing lets you pick Stranglekelp without coming up for air.'],
    Warlock: ['A curse and a bane can be on the same enemy together.', 'Your Enchanting makes your wands, and staves and off-hands only you can use. Your Tailoring makes cloth armour and bags.',
      'Your Enchanting also turns green items you don’t need into dust and essences. The Cloth & dust tab shows what they fetch.']
  };

  /* ---------- Class quests, Horde side ----------
     The quest names in “quotes” in a title, and those in `now`, are matched with your quest log. Ticks you make yourself are kept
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
    ]
  };
  var SLOTS = [['TWO', 'Weapon'], ['HEAD', 'Head'], ['NECK', 'Neck'], ['SHOULDER', 'Shoulders'], ['BACK', 'Back'], ['CHEST', 'Chest'], ['WRIST', 'Wrists'],
    ['HANDS', 'Hands'], ['WAIST', 'Waist'], ['LEGS', 'Legs'], ['FEET', 'Feet'], ['FINGER', 'Rings'], ['TRINKET', 'Trinkets'], ['RANGED', 'Wand']];
  var WNAME = { S: 'Strength', I: 'Intellect', A: 'Agility', T: 'Stamina', P: 'Spirit', AP: 'attack power', SP: 'spell power', H: 'healing', SS: 'shadow damage', SF: 'fire damage', SN: 'nature damage',
    CR: '1% crit', HR: '1% hit', HA: '1% haste', MP: 'mana per 5 sec', DPS: 'weapon damage a second', WD: 'wand damage a second' };
  var TXT = [['S', 'Str'], ['A', 'Agi'], ['T', 'Sta'], ['I', 'Int'], ['P', 'Spi'], ['AP', 'attack power'], ['SP', 'spell power'], ['H', 'healing'], ['SS', 'shadow damage'], ['SF', 'fire damage'],
    ['SN', 'nature damage'], ['MP', 'mana per 5 sec']], PCT = [['CR', 'crit'], ['HR', 'hit'], ['HA', 'haste']];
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
    return v + (k === 'enh' && slot === 'TWO' ? (G.xr || {})[id] || 0 : 0);  /* what its speed, procs and uses did in the simulator */
  }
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
        else if (v != null && s === 'MAIN_HAND' && (spec() || {}).k === 'enh' && st && st.SPD) v += (G.xr || {})[x[0]] || 0;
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
    if (slot === 'TWO' && k !== 'enh') {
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
  function lv(a, b) { return a === b ? 'Level ' + a : 'Levels ' + a + '–' + b; }
  function talentHtml(sp, S) {
    if (!S) return '';
    var h = '<div class="block" id="bb-talents"><h3>Talents</h3>', free = S.points - S.total;
    if (S.first && S.synced) {
      if (S.extra.length) h += '<p><span class="chip bad">Off plan</span> ' + esc('You have ' + M.listAnd(S.extra) + ' that the plan takes later or not at all. That’s fine to keep: the list below carries on from where you are.') + '</p>';
      else h += '<p><span class="chip ok">On plan</span> ' + esc('Your ' + M.plural(S.total, 'point') + (S.total === 1 ? ' matches' : ' match') + ' it.' + (free > 0 ? ' You have ' + M.plural(free, 'point') + ' to spend now.' : '')) + '</p>';
      if (S.next.length) {
        h += '<ol class="bb-next">' + group(S.next).slice(0, 5).map(function (x) {
          var now = x.from - 9 <= S.points;
          if (now && x.to - 9 > S.points) now = false, x.lab = 'Up to level ' + x.to;
          return '<li><span class="bb-lv">' + (now ? 'Now' : esc(x.lab || lv(x.from, x.to))) + '</span><span><b>' + esc(x.n) + '</b> ' + x.r + '/' + x.max + '<span class="note bb-why">' + esc(whyOf(sp, x.n) || x.text) + '</span></span></li>';
        }).join('') + '</ol>';
      } else h += '<p>You have every point in the plan.</p>';
    } else if (!S.first) h += '<p class="note">' + esc('Your second spec opens at level 40. ' + (sp.k === 'demo' ? 'Before that it means a respec.' : 'Put all 31 points in at once, in any order the tree allows.')) + '</p>';
    h += '<details class="more" data-keep="bb-order"' + (S.first && S.synced ? '' : ' open') + '><summary>The full order, 10 to 60</summary><div class="more-body"><ol class="bb-next">' + S.runs.map(function (x) {
      return '<li' + (S.first && S.synced && x.to < S.L ? ' class="done"' : '') + '><span class="bb-lv">' + esc(x.from === x.to ? '' + x.from : x.from + '–' + x.to) + '</span><span><b>' + esc(x.n) + '</b> ' + x.r + '/' + x.max + '<span class="note bb-why">' + esc(whyOf(sp, x.n) || x.text) + '</span></span></li>';
    }).join('') + '</ol><p><button type="button" class="linkish" data-goto="talents">Open the talent calculator</button></p></div></details></div>';
    return h;
  }

  /* ---------- Rotation ---------- */
  function rotHtml(sp, L) {
    var on = sp.rot.filter(function (r) { return L >= r[0] && L <= r[1]; }), soon = sp.rot.map(function (r) { return [r[0], r[4] || r[2]]; }).concat(SOON[cls()] || []).filter(function (r) { return r[0] > L && r[0] <= L + 10; }), tips = sp.tips.filter(function (t) { return L >= t[0] && L <= t[1]; });
    var h = '<div class="block" id="bb-rot"><h3>Rotation at level ' + L + '</h3><p class="note">In this order: use the first one that’s ready.</p><ol class="bb-rot">' +
      on.map(function (r) { return '<li><b>' + esc(r[2]) + '</b><span>' + esc(txt(r[3], L)) + '</span></li>'; }).join('') + '</ol>';
    if (tips.length) h += '<dl class="rot">' + tips.map(function (t) { return '<div><dt>' + esc(t[2]) + '</dt><dd>' + esc(t[3]) + '</dd></div>'; }).join('') + '</dl>';
    var at = {}; soon.forEach(function (r) { (at[r[0]] = at[r[0]] || []).push(r[1]); });
    if (soon.length) h += '<p class="note">' + esc('Coming up: ' + Object.keys(at).map(function (l) { return M.listAnd(at[l]) + ' at ' + l; }).join('; ') + '.') + '</p>';
    var hd = HANDY[cls()];
    if (hd) h += '<details class="more" data-keep="bb-handy"><summary>Handy to know</summary><div class="more-body"><ul>' + hd.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></details>';
    return h + '</div>';
  }

  /* ---------- Gear ---------- */
  function statTxt(id, slot) {  /* a caster's staff or dagger is only as good as its stats, so its damage stays out */
    var r = G.items[id], s = r[3], out = r[6] && ((spec() || {}).k === 'enh' || slot === 'RANGED') ? [r[6] + ' damage a second' + (r[7] ? ', ' + r[7].toFixed(1) + ' speed' : '')] : [];
    TXT.forEach(function (t) { if (s[t[0]]) out.push('+' + s[t[0]] + ' ' + t[1]); });
    PCT.forEach(function (t) { if (s[t[0]]) out.push('+' + s[t[0]] + '% ' + t[1]); });
    return out.join(', ');
  }
  function priceOf(id) { var p = M.gearPrices(), v = p && p.p && p.p[id]; return v > 0 ? v : null; }
  function itemHtml(id, gain, slot) {
    var r = G.items[id], p = r[5] ? priceOf(id) : null;
    return '<span class="bb-item q' + esc(r[1]) + '">' + esc(r[0]) + '</span>' + (gain ? ' ' + gain : '') +
      '<span class="mk-sub">' + esc([r[2] > 1 ? (r[4][0].indexOf('Quest') === 0 ? 'About level ' : 'Level ') + r[2] : '', statTxt(id, slot) || 'works by its effect'].filter(Boolean).join(' · ')) + '</span>' +
      '<span class="mk-sub">' + esc(r[4].join(', or ')) + (p ? ' · <b class="bb-ah">' + money(p) + ' on the Auction House now</b>' : r[5] && M.gearPrices() ? ' · none listed right now' : '') + '</span>';
  }
  function gainChip(d, k, L) {
    var p = d * perPoint(k, L);
    if (d < 0.5) return '';
    return '<span class="chip ok"><span class="nc">+' + (p >= 0.95 ? Math.round(p) : p.toFixed(1)) + '%</span><span class="vh"> ' + (k === 'resto' ? 'healing' : 'damage') + '</span></span>';
  }
  function gearRows(sp, L) {
    var w = weights(sp.k, L), mine = L === M.charLevel();
    return SLOTS.filter(function (s) { return s[0] !== 'RANGED' || (cls() === 'Warlock' ? true : best(sp.k, 'RANGED', L, w).length > 0); }).map(function (s) {
      var p = pick(sp.k, s[0], L, w), n = worn(s[0], w), v = p.set.reduce(function (a, x) { return a + x.v; }, 0);
      var name = s[0] === 'RANGED' && cls() === 'Shaman' ? 'Totem' : s[1];
      return { slot: s[0], name: name, p: p, worn: n, v: v, gain: n.known && mine ? v - n.v : null };
    }).filter(function (x) { return x.p.set.length || x.worn.items.length; });
  }
  function gearHtml(sp, L, rows) {
    var mineL = M.charLevel(), mine = L === mineL, w = weights(sp.k, L), synced = chSync() && chSync().gear, lv2 = [mineL, Math.min(60, mineL + 5), Math.min(60, mineL + 10), 60].filter(function (x, i, a) { return a.indexOf(x) === i; });
    var known = rows.some(function (x) { return x.gain != null; }), h = '<div class="block" id="bb-gear"><h3>Best gear at level ' + L + '</h3>';
    h += '<fieldset class="seg compact"><legend class="vh">Show gear for level</legend><div class="seg-opts bb-lvls">' + lv2.map(function (x) {
      return '<label class="seg-opt"><input class="vh" type="radio" name="bblvl" value="' + x + '"' + (x === L ? ' checked' : '') + '><span class="seg-box">' + (x === mineL ? 'Now' : 'At ' + x) + '</span></label>';
    }).join('') + '</div></fieldset>';
    h += '<p class="note">' + esc(mine && known ? 'Biggest gains first, against what ' + (chSync().name || 'you') + ' has on.' : 'The best you can wear at this level, from quests, dungeons, crafting and the Auction House.') + (L === 60 ? ' Raid drops are left out.' : '') + '</p>';
    var list = rows.slice();
    if (mine && known) list.sort(function (a, b) { return (b.gain == null ? -1 : b.gain) - (a.gain == null ? -1 : a.gain); });
    h += '<ul class="bb-gear">' + list.map(function (x) {
      var done = mine && x.gain != null && x.gain < 0.5, cur = x.worn.items, set = x.p.set;
      var row = '<li' + (done ? ' class="done"' : '') + '><div class="bb-slot"><span class="kv-name">' + esc(x.name) + '</span>' + (synced && mine ? '<span class="note">' + (cur.length ? 'Now: ' + esc(M.listAnd(cur.map(function (c) { return c.n; }))) : '<b>Empty now</b>') + '</span>' : '') + '</div>';
      if (done) return row + '<p class="note">Nothing better at your level.</p></li>';
      var own = {}; cur.forEach(function (c) { own[c.id] = 1; });
      set.forEach(function (i, n) { row += '<div class="bb-pick">' + itemHtml(i.id, n === 0 && x.gain != null ? gainChip(x.gain, sp.k, L) : '', x.slot) + (own[i.id] && mine ? '<span class="mk-sub"><b>You have it.</b></span>' : '') + '</div>'; });
      if (x.p.rest.length) row += '<details class="more bb-alt" data-keep="bb-' + x.slot + '"><summary>Other good ones</summary><div class="more-body">' + x.p.rest.map(function (i) {
        var base = x.gain != null ? i.v - (cur.length > 1 ? Math.min.apply(null, cur.map(function (c) { return c.v; })) : cur[0] ? cur[0].v : 0) : 0;
        return '<div class="bb-pick">' + itemHtml(i.id, x.gain != null ? gainChip(base, sp.k, L) : '', x.slot) + '</div>';
      }).join('') + '</div></details>';
      return row + '</li>';
    }).join('') + '</ul>';
    /* the weights behind it */
    var order = Object.keys(w).filter(function (k) { return WNAME[k] && w[k] >= 0.1 && k !== 'T' && k !== sp.stat && !(k === 'SP' && sp.k === 'resto') && !(k === 'H'); }).sort(function (a, b) { return w[b] - w[a]; });
    h += '<details class="more" data-keep="bb-weights"><summary>What each stat is worth</summary><div class="more-body"><p>' + esc('In points of ' + (sp.k === 'resto' ? 'healing' : WNAME[sp.stat]) + ', at level ' + L + '. One point is about ' + (perPoint(sp.k, L)).toFixed(2) + '% more ' + (sp.k === 'resto' ? 'healing' : 'damage') + '.') + '</p><ul class="bb-w">' +
      order.map(function (k) { return '<li><span>' + esc(WNAME[k].charAt(0).toUpperCase() + WNAME[k].slice(1)) + '</span><b>' + (w[k] >= 10 ? Math.round(w[k]) : w[k].toFixed(1)) + '</b></li>'; }).join('') +
      '</ul><p class="note">Items with random stats, like “of the Bear”, aren’t here. Score one yourself with these numbers.</p></div></details>';
    return h + '</div>';
  }

  /* ---------- Potions and food ----------
     A kit row is [id, name, level, kind, stats, minutes, cooking recipe]. Kinds: e elixir, s scroll, k flask, f food, o weapon
     oil, p a 30-second potion, h health, m mana. For each stat only your strongest elixir or scroll counts, and only one
     elixir's 2% crit; a flask, food, an oil and your totems all add to them. */
  var KTXT = { S: 'Strength', A: 'Agility', I: 'Intellect', P: 'Spirit', T: 'Stamina', AP: 'attack power', SP: 'spell damage and healing', SD: 'spell damage', H: 'healing', SS: 'Shadow damage', SF: 'Fire damage',
    SN: 'Nature damage', MP: 'mana every 5 seconds', PD: 'damage on every hit', HP: 'health' };
  var RXBY = {};  /* the recipe that makes an item */
  Object.keys(M.RX).forEach(function (rid) { RXBY[M.RX[rid][2]] = rid; });
  function mixes() { return M.hasProf('Alchemy'); }
  function kitW(k, L) {
    var w = weights(k, L), o = {};
    ['S', 'A', 'I', 'P', 'AP', 'SP', 'H', 'SS', 'SF', 'SN', 'MP', 'CR'].forEach(function (s) { if (w[s]) o[s] = w[s]; });
    if (k !== 'resto') o.SD = w.SP;
    if (k === 'enh') o.PD = w.DPS / 3;  /* a swing about every three seconds */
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
    var oil = sp.k === 'enh' ? null : best('o'), flask = best('k');  /* no oil for Enhancement: it would replace the weapon imbue */
    if (oil && oil.g * pp >= 0.5) out.keep.push(oil);
    var f = best('f'), mine = best('f', function (x) { return x.c.cook; });
    if (f && f.g > 0) out.food.push(f);
    if (mine && mine.g > 0 && mine !== f) out.food.push(mine);
    var burst = best('p'), top1 = function (kind, s) { return all.filter(function (x) { return x.k === kind && x.st[s] && x.c.ok; }).sort(function (a, b) { return b.st[s] - a.st[s]; })[0]; };
    if (flask && flask.g * pp >= 0.5) out.use.push(flask);
    if (burst && burst.g > 0) out.use.push(burst);
    ['h:HEAL', 'm:MANA', 'e:HP'].forEach(function (t) { var x = top1(t.slice(0, 1), t.slice(2)); if (x) out.use.push(x); });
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
  function kitRow(x, sp, L, why) {
    var c = x.c, t = [];
    if (c.cook) t.push('You can cook it.');
    if (c.make != null && (c.buy == null || c.make < c.buy)) t.push('Make it for ' + money(Math.round(c.make)) + (c.buy != null ? ', against ' + money(c.buy) + ' to buy.' : '.'));
    else if (c.buy != null) t.push(money(c.buy) + ' each on the Auction House' + (c.qty < 10 ? ', only ' + c.qty + ' listed' : '') + (c.make != null ? ', cheaper than making it.' : '.'));
    var name = M.NAMES[x.id] ? '<button type="button" class="mk-item" data-item="' + x.id + '">' + esc(x.n) + '</button>' : esc(x.n);
    return '<li><div class="bb-pick"><span class="bb-item">' + name + '</span>' + (x.g ? '<span>' + gainChip(x.g, sp.k, L) + (x.value ? ' <span class="chip gold">Best value</span>' : '') + '</span>' : '') + '<span class="mk-sub">' + esc((why ? why + ' ' : '') + doseText(x) + '. ' + t.join(' ')) + '</span></div></li>';
  }
  function kitHtml(sp, L) {
    if (!M.isLoaded() || !M.latest()) return '';
    var k = kitFor(sp, L), pp = perPoint(sp.k, L), on = k.keep.concat(k.food.slice(0, 1)), tot = on.reduce(function (a, x) { return a + x.g; }, 0) * pp, hour = 0;
    on.forEach(function (x) { hour += (x.c.min || 0) * 60 / x.min; });
    var h = '<div class="block" id="bb-kit"><h3>Potions and food at level ' + L + '</h3>';
    if (on.length) h += '<p class="note">' + esc('All of these work together: about ' + Math.round(tot) + '% more ' + (sp.k === 'resto' ? 'healing' : 'damage') + (hour >= 1 ? ' for about ' + money(Math.round(hour)) + ' an hour' : '') + '. Save them for elites and dungeons.' +
      (mixes() ? ' Amounts include your Mixology: elixirs you drink are a quarter stronger and last twice as long.' : '')) + '</p>';
    h += '<ul class="bb-gear">' + k.keep.map(function (x) { return kitRow(x, sp, L, ''); }).join('') + k.food.map(function (x, i) { return kitRow(x, sp, L, i ? 'Or, from your own Cooking:' : 'Food:'); }).join('') + '</ul>';
    if (k.none) h += '<p class="note">' + esc(k.none.n + ' would add ' + doseText(k.none).replace(/^\+/, '') + ', but none is listed right now.') + '</p>';
    h += '<p class="note">' + esc('Any food you eat also gives 5% more experience from kills while it lasts.' + (sp.k === 'enh' ? ' Skip sharpening stones and oils: they’d replace your weapon imbue.' : '')) + '</p>';
    if (k.use.length) h += '<details class="more" data-keep="bb-use"><summary>For emergencies and big fights</summary><div class="more-body"><ul class="bb-gear">' + k.use.map(function (x) { return kitRow(x, sp, L, ''); }).join('') + '</ul><p class="note">' +
      esc('Potions share one cooldown' + (cls() === 'Warlock' ? ', but your Healthstone doesn’t use it' : '') + '.') + '</p></div></details>';
    var fish = M.profSkill('Fishing');
    if (fish && fish.sk >= 20) h += '<p class="note">' + esc('At a campfire, your Fishing can place a Fish Bowl (a Raw Brilliant Smallfish and an Empty Vial): 8% more of every stat for an hour, once you’ve sat by the fire for a minute. It doesn’t stack with Blessing of Kings.') + '</p>';
    return h + '</div>';
  }

  /* ---------- Class quests ---------- */
  var QD = store.get('wowf-cqdone', {}) || {};
  function cqState(q) {
    var k = (cls() + '-' + q.t).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80), c = chSync(), n = (/“([^”]+)”/.exec(q.t) || [])[1], now = (c && c.qnow) || [], done = (c && c.qdone) || [];
    var log = now.indexOf(n) >= 0 || (q.now || []).some(function (x) { return now.indexOf(x) >= 0; }) ? 'now' : n && done.indexOf(n) >= 0 ? 'done' : '';
    return { q: q, key: k, log: log, done: QD[k] === true || (QD[k] !== false && log === 'done') };
  }
  function quests() { return (CQ[cls()] || []).map(cqState); }
  function openQuests(L) { return quests().filter(function (x) { return !x.done && x.q.l <= L; }); }
  function questHtml(L) {
    var all = quests(), open = openQuests(L), next = all.filter(function (x) { return !x.done && x.q.l > L; }), done = all.filter(function (x) { return x.done; });
    if (!all.length) return '';
    function row(x, lab) {
      return '<li class="' + (x.done ? 'done' : '') + '"><span class="lv">Lv ' + x.q.l + '</span><div class="cq-body"><div class="cq-head"><p class="cq-title">' + esc(x.q.t) + (lab ? ' <span class="kind' + (x.log === 'now' ? ' now' : '') + '">' + lab + '</span>' : '') + '</p>' +
        '<label class="cq-tick"><input type="checkbox" data-cq="' + esc(x.key) + '"' + (x.done ? ' checked' : '') + '> Done</label></div>' + (x.done ? '' : '<p>' + esc(x.q.b) + '</p>') + '</div></li>';
    }
    var h = '<div class="block" id="bb-cq"><h3>Class quests</h3>';
    if (open.length) h += '<ol class="cq">' + open.map(function (x) { return row(x, x.log === 'now' ? 'In your quest log' : 'Open now'); }).join('') + '</ol>';
    else h += '<p>' + esc(next.length ? 'None open at your level. The next is at ' + next[0].q.l + ': ' + next[0].q.t + '.' : 'You’ve done them all.') + '</p>';
    if (next.length) h += '<details class="more" data-keep="bb-cqnext"><summary>Later (' + next.length + ')</summary><div class="more-body"><ol class="cq">' + next.map(function (x) { return row(x, ''); }).join('') + '</ol></div></details>';
    if (done.length) h += '<details class="more" data-keep="bb-cqdone"><summary>Done (' + done.length + ')</summary><div class="more-body"><ol class="cq">' + done.map(function (x) { return row(x, ''); }).join('') + '</ol></div></details>';
    return h + '</div>';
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
  function pct(sp, L, g) { var c = perPoint(sp.k, L) * g; return '+' + (c >= 0.95 ? Math.round(c) : c.toFixed(1)) + '%'; }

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
  /* What changed while you were away, when something did. Price moves are on the Herbs tab. */
  function sinceHtml() {
    var c = M.isLoaded() ? M.changes() : null, t = [];
    if (!c || (!c.up.length && !c.hotfix)) return '';
    if (c.up.length) t.push(esc(M.listAnd(c.up)));
    if (c.hotfix) t.push('<button type="button" class="linkish" data-goto="updates">new hotfix notes</button>');
    return '<p class="note">' + esc('Since ' + M.when(c.at) + ': ') + M.listAnd(t) + '.</p>';
  }
  function topHtml(sp, S, rows, L) {
    var h = '<div class="now-box bb-do"><p class="label">Do this next</p>' + sinceHtml() + '<ul class="plain">', n = S && S.first && S.synced && S.next[0], free = S ? S.points - S.total : 0;
    var gaps = rows.filter(function (x) { return x.gain != null && x.gain >= 0.5 && x.p.set.length; }).map(getNow).filter(function (o) { return o && o.g >= 0.5; }).sort(function (a, b) { return b.g - a.g; }).slice(0, 2);
    if (n) h += '<li><b>' + (free > 0 ? 'Spend your talent ' + (free > 1 ? 'points' : 'point') + ':' : 'Next talent, at ' + n.lvl + ':') + '</b> ' + esc(n.n + ' ' + n.r + '/' + n.max) + '</li>';
    gaps.forEach(function (o) {
      var x = o.x, r = G.items[o.id], p = o.p, c = perPoint(sp.k, L) * o.g;
      h += '<li><b>' + esc(x.worn.items.length ? 'Replace your ' + (x.slot === 'TWO' ? 'weapon' : x.name.toLowerCase()) + ':' : 'Fill your empty ' + x.name.toLowerCase() + ' slot:') + '</b> ' + esc(r[0] + ', about +' + (c >= 0.95 ? Math.round(c) : c.toFixed(1)) + '% ' + (sp.k === 'resto' ? 'healing' : 'damage') + '. ' + (p ? money(p) + ' on the Auction House now' : r[4][0]) + '.' + (o.id === x.p.set[0].id ? ownMake(x) : '')) + '</li>';
    });
    var shown = {}; gaps.forEach(function (o) { if (o.p) shown[o.x.slot] = 1; });
    var buy = buyNow(sp, rows, L, shown);
    if (buy.length) h += '<li><b>Buy today:</b> ' + buy.map(function (b, i) {
      return esc(G.items[b.id][0] + ' (' + b.slot.toLowerCase() + ')') + ' for <b class="bb-ah">' + money(b.p) + '</b>, about ' + pct(sp, L, b.g) + (i ? '' : ' ' + (sp.k === 'resto' ? 'healing' : 'damage'));
    }).join('; ') + '.</li>';
    var q = openQuests(M.charLevel()).sort(function (a, b) { return (b.log === 'now' ? 1 : 0) - (a.log === 'now' ? 1 : 0); })[0];
    if (q) h += '<li><b>Class quest:</b> ' + esc(q.q.t + (q.log === 'now' ? ', in your quest log.' : ', open now.')) + ' <button type="button" class="linkish" data-goto="build" data-at="#bb-cq">Where to go</button></li>';
    ((M.ch() || {}).profs || []).forEach(function (p) {
      var o = { sk: +p[1] || 0, max: +p[2] || 0 }, t = M.rankHint(o, M.charLevel(), p[0]);
      if (t && t.go) h += '<li><b>' + esc(p[0]) + ':</b> ' + esc(t.t.charAt(0).toLowerCase() + t.t.slice(1)) + '</li>';
    });
    if (!/<li>/.test(h)) h += '<li>' + esc(sp.sum) + '</li>';
    return h + '</ul></div>';
  }
  function render() {
    var l = specs(), sp = spec(), c = M.ch(), L = M.charLevel();
    if (!l) {
      root.innerHTML = '<div class="intro"><h2>Build</h2><p>' + esc('This tab has builds for Shamans and Warlocks. Ask Claude to work one out for your ' + cls() + '.') + '</p></div>';
      return;
    }
    var gl = viewL && viewL >= 1 ? viewL : L, S = talentState(sp), rows = gearRows(sp, L), show = gl === L ? rows : gearRows(sp, gl);
    var h = '<div class="intro"><p class="label">' + esc((c && c.name && c.cls === cls() ? c.name + ' · ' : '') + 'level ' + L + ' ' + cls()) + '</p><h2>' + esc(sp.n) + '</h2><p>' + esc(sp.sum) + '</p></div>';
    h += '<fieldset class="seg"><legend class="vh">Spec</legend><div class="seg-opts two">' + l.map(function (x) {
      return '<label class="seg-opt"><input class="vh" type="radio" name="bbspec" value="' + x.k + '"' + (x.k === sp.k ? ' checked' : '') + '><span class="seg-box">' + esc(x.n) + '<small>' + esc(x.role) + '</small></span></label>';
    }).join('') + '</div></fieldset>';
    h += topHtml(sp, S, rows, L) + '<div class="bb-jump" role="group" aria-label="Jump to">' + [['talents', 'Talents'], ['rot', 'Rotation'], ['gear', 'Gear'], ['kit', 'Potions and food'], ['cq', 'Class quests']].map(function (x) {
      return '<button type="button" data-goto="build" data-at="#bb-' + x[0] + ' h3">' + x[1] + '</button>'; }).join('') + '</div>' +
      talentHtml(sp, S) + rotHtml(sp, L) + gearHtml(sp, gl, show) + kitHtml(sp, L) + questHtml(L);
    h += '<details class="more" data-keep="bb-how"><summary>How this was worked out</summary><div class="more-body"><p>' + esc(sp.proof) + '</p><p><b>Where it differs from the guides</b></p><ul>' + sp.differ.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
      '<p class="note">Simulated on 23 Dec 2026 with <a href="https://github.com/wowsims/forever" target="_blank" rel="noopener">WoWSims Forever</a>, an open simulator that reads its spells and items from Blizzard’s game files (build ' + esc(G.build || '') + '), with the hotfixes up to 22 Dec. I scaled it down to your levels; the project itself only covers level 60, so treat small differences as ties. Gains are for one enemy of your level.</p></div></details>';
    root.innerHTML = h;
    if (window.wowfApplyOpen) window.wowfApplyOpen(root);
  }
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.hasAttribute('data-cq')) {
      var k = t.getAttribute('data-cq'); QD[k] = !!t.checked; store.set('wowf-cqdone', QD); render();
      var x = root.querySelector('[data-cq="' + k + '"]'); if (x && x.offsetParent) x.focus({ preventScroll: true });
      return;
    }
    if (t.name === 'bbspec') { specK = t.value; store.set('wowf-bbspec', specK); render(); var a = root.querySelector('input[name="bbspec"]:checked'); if (a) a.focus({ preventScroll: true }); }
    if (t.name === 'bblvl') { viewL = +t.value === M.charLevel() ? 0 : +t.value; render(); var b = root.querySelector('input[name="bblvl"]:checked'); if (b) b.focus({ preventScroll: true }); }
  });
  var soon = null;
  function later() { clearTimeout(soon); soon = setTimeout(render, 30); }
  ['wowf:char-changed', 'wowf:prices'].forEach(function (e) { document.addEventListener(e, later); });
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
          out.push({ t: r[0], k: 'Gear', s: 'level ' + r[2] + ' · ' + r[4][0], go: function () { specK = sp.k; viewL = Math.max(M.charLevel(), r[2]) === M.charLevel() ? 0 : Math.max(M.charLevel(), r[2]); render(); window.wowfGo('build', document.getElementById('bb-gear')); } });
        });
      });
    });
    var L = M.charLevel(), go = function (sel) { return function () { window.wowfGo('build', document.querySelector(sel)); }; };
    quests().forEach(function (x) { out.push({ t: x.q.t, k: 'Class quest', s: 'level ' + x.q.l + (x.done ? ', done' : ''), go: go(x.done || x.q.l > L ? '#bb-cq' : '[data-cq="' + x.key + '"]') }); });
    out.push({ t: 'Potions, elixirs and food', k: 'Build', s: 'what to drink and eat at your level', go: go('#bb-kit') });
    return out;
  });
})();
