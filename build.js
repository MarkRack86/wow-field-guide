/* Build tab: what to do next for your character, then the best rotation, gear, potions and food for its two specs, and the class
   quests, each on a line that opens. Under those comes the spec's road to 60, talent by talent (road.js draws it).
   Talent plans come from the page's tc-data ("lv" is the first spec, "hv" the second), everything else about a spec from
   plans.js, and gear, potions, food and stat weights from gear-data.js. The numbers were worked out from 23 to 31 Dec 2026 in
   WoWSims Forever (https://github.com/wowsims/forever) at levels 11 to 60: see "How the builds were worked out" in CLAUDE.md. */
(function () {
  'use strict';
  var root = document.getElementById('bb-root'), top = document.getElementById('bb-top'), sky = document.getElementById('bb-scene'), panel = document.getElementById('panel-best');
  var M = window.WOWF_M, G = window.WOWF_GEAR, DB = window.WOWF_DB, LOOK = window.WOWF_LOOK, ROAD = window.WOWF_ROAD;
  if (!root || !top || !M || !G || !DB || !LOOK || !window.WOWF_PLANS) return;
  var esc = M.esc, money = M.money, store = M.store, row = LOOK.row;

  /* ---------- The specs: every plan, its rotation and its road are in plans.js ---------- */
  var LV = [10, 12, 14, 16, 18, 20, 22, 24, 25, 26, 28, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 44, 45, 46, 48, 50, 52, 54, 56, 58, 60];
  var SPECS = window.WOWF_PLANS;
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
  /* The headline when there's nothing to do next: one for every level, or [from, to, headline] for each stretch. */
  function headAt(sp, L) { return typeof sp.head === 'string' ? sp.head : sp.head.filter(function (h) { return L >= h[0] && L <= h[1]; }).concat(sp.head.slice(-1))[0][2]; }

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
  /* What a talent does, at the rank you'd be buying: the words are the road's (plans.js). */
  function doesOf(sp, n, r) {
    var name = n.replace(/'/g, '’'), left = r || 1, hit = null;
    sp.road.chapters.forEach(function (c) {
      c.stops.forEach(function (x) { if (typeof x !== 'string' && left > 0 && (x[0] === name || x[0].split(' and ').indexOf(name) >= 0)) { hit = x; left -= x[1]; } });
    });
    return hit ? hit[8] : '';
  }
  function group(next) {
    var out = [];
    next.forEach(function (x) { var l = out[out.length - 1]; if (l && l.n === x.n) { l.to = x.lvl; l.r = x.r; } else out.push({ n: x.n, from: x.lvl, to: x.lvl, r: x.r, max: x.max, text: x.text }); });
    return out;
  }
  function steps(l) { return '<ol class="steps">' + l.map(function (x) { return '<li' + (x[3] ? ' class="done"' : '') + '><span class="lv">' + esc(x[0]) + '</span><span>' + x[1] + '<span class="note">' + esc(x[2]) + '</span></span></li>'; }).join('') + '</ol>'; }
  /* The Talents line: how you're doing against the plan. It goes to the road at the foot of the page. */
  function talentLine(S) {
    if (!S || !ROAD) return '';
    var free = S.points - S.total, val = !S.first ? (S.L < 40 ? 'From level 40' : '') : !S.synced ? '' : !S.next.length ? 'All done' : free > 0 ? M.plural(free, 'point') + ' to spend' : (S.extra.length ? 'Off plan' : 'On plan') + ', next at ' + S.next[0].lvl;
    return LOOK.go('Talents', esc(val || 'Your road to 60'), 'data-goto="build" data-at="#bb-road-h" id="bb-talents"');
  }
  /* Where you are on the road to 60, in words. The road itself is drawn by road.js. */
  function roadSay(sp, S) {
    var free = S.points - S.total, h = '';
    if (!S.first) return '<p>' + (S.L < 40 ? 'Your second spec opens at level 40. Put all 31 points in at once, in any order the tree allows.' : 'Put the first 31 points in at once, in any order the tree allows. From 41 the road shows the order.') + '</p>';
    if (!S.synced) return '';
    if (S.extra.length) {
      h = '<p>' + esc('You have ' + M.listAnd(S.extra) + ' that the plan takes later or not at all. That’s fine to keep.' + (S.next.length ? ' From where you are, take these next:' : '')) + '</p>';
      if (S.next.length) h += steps(group(S.next).slice(0, 5).map(function (x) {
        var now = x.from - 9 <= S.points;
        if (now && x.to - 9 > S.points) now = false, x.lab = 'Up to ' + x.to;
        return [now ? 'Now' : x.lab || (x.from === x.to ? 'At ' + x.from : x.from + '–' + x.to), '<b>' + esc(x.n) + '</b> ' + x.r + '/' + x.max, doesOf(sp, x.n, x.r) || x.text];
      }));
      return h;
    }
    return '<p>' + esc('Your ' + M.plural(S.total, 'point') + (S.total === 1 ? ' matches' : ' match') + ' the plan. ' + (!S.next.length ? 'That’s every point in it.' : free > 0 ? 'You have ' + M.plural(free, 'point') + ' to spend now: ' + S.next[0].n + ' is next.' : 'Next is ' + S.next[0].n + ', at level ' + S.next[0].lvl + '.')) + '</p>';
  }

  /* ---------- Rotation ---------- */
  function rotRow(sp, L) {
    var A = Math.max(L, Math.min.apply(null, sp.rot.map(function (r) { return r[0]; }))), on = sp.rot.filter(function (r) { return A >= r[0] && A <= r[1]; }), tips = sp.tips.filter(function (t) { return A >= t[0] && A <= t[1]; }), at = {}, hd = HANDY[cls()], name = {};
    on.forEach(function (r) { name[r[2]] = 1; });
    /* what's coming: a new attack, or a change with a short name of its own */
    sp.rot.filter(function (r) { return r[4] || !name[r[2]]; }).map(function (r) { return [r[0], r[4] || r[2]]; }).concat(SOON[cls()] || []).forEach(function (r) { if (r[0] > L && r[0] <= L + 10 && (!at[r[0]] || at[r[0]].indexOf(r[1]) < 0)) (at[r[0]] = at[r[0]] || []).push(r[1]); });
    var h = '<p class="note">' + (A > L ? 'From level ' + A + ', when this spec opens. ' : '') + 'Use the first one that’s ready.</p><ol class="pins">' + on.map(function (r) { return '<li><b>' + esc(r[2]) + '</b><span>' + esc(r[3]) + '</span></li>'; }).join('') + '</ol>';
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
    var n = S && S.first && S.synced && S.next[0], free = n ? S.points - S.total : 0, out = { h: headAt(sp, L), p: sp.sum, facts: [], also: '' };
    var gaps = rows.filter(function (x) { return x.gain != null && x.gain >= 0.5 && x.p.set.length; }).map(getNow).filter(function (o) { return o && o.g >= 0.5; }).sort(function (a, b) { return b.g - a.g; }), g = gaps[0], shown = {};
    function noun(x) { return x.slot === 'RANGED' && RANGED[cls()] ? [RANGED[cls()].toLowerCase()] : NOUN[x.slot]; }
    function gearSay() {
      var x = g.x, buy, own = g.id === x.p.set[0].id ? ownMake(x) : '', t = G.items[g.id][0] + from(g.id, g.p) + '.' + own;
      if (g.p) shown[x.slot] = 1;
      buy = buyNow(sp, rows, L, shown)[0];
      if (buy) t += ' Or buy ' + G.items[buy.id][0] + (buy.slot === x.name ? '' : ' (' + buy.slot.toLowerCase() + ')') + ' for ' + money(buy.p) + ' today: +' + pctOf(buy.g, sp.k, L) + '%.';
      return t;
    }
    if (free > 0) { out.h = 'Spend ' + (free > 1 ? 'your ' + free + ' talent points' : 'your talent point'); out.p = 'Next in the plan: ' + n.n + ' ' + n.r + '/' + n.max + '.' + (free > 1 && S.next[free - 1] ? ' After ' + free + ' points you’ll have ' + S.next[free - 1].n + ' ' + S.next[free - 1].r + '/' + S.next[free - 1].max + '.' : '') + ' ' + doesOf(sp, n.n, n.r); }
    else if (g && g.g * perPoint(sp.k, L) >= 2 && (L >= 40 || S && S.first)) {  /* a second spec opens at 40, so its gear can wait */
      var w = noun(g.x), had = g.x.worn.items.length;
      out.h = (had ? 'Swap your ' : 'Get ' + (w[1] ? '' : /^[aeiou]/.test(w[0]) ? 'an ' : 'a ')) + w[0] + (sp.k === 'bear' ? ' to tank ' + pctOf(g.g, sp.k, L) + '% better' : ' for ' + pctOf(g.g, sp.k, L) + '% more ' + word(sp.k)); out.p = gearSay();
    } else if (n) { out.h = 'Next: ' + n.n + ', at level ' + n.lvl; out.p = doesOf(sp, n.n, n.r) || sp.sum; }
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
    LOOK.scene(sky, { kind: 'climb', now: a, to: 60, at: v, stops: sp.marks, foot: [n + ' ' + unit, '' + Math.round(v(60))],
      say: function (l, x) { var t = x / v(a); return '<b>Level ' + l + '</b><br>About ' + Math.round(x) + ' ' + unit + (l > a ? ',<br>' + (t >= 1.95 ? t.toFixed(1) + ' times' : Math.round((t - 1) * 100) + '% more than') + ' level ' + a : ''); },
      label: 'The road from level ' + a + ' to 60 with this plan: ' + n + ' ' + unit + ' now, ' + Math.round(v(60)) + ' at 60.' + (sp.marks.some(function (q) { return q[0] > a; }) ? ' On the way: ' + M.listAnd(sp.marks.filter(function (q) { return q[0] > a; }).map(function (q) { return q[1] + ' at ' + q[0]; })) + '.' : '') });
  }
  function render() {
    var l = specs(), sp = spec(), L = M.charLevel();
    if (!l) {
      top.innerHTML = '<div class="hero-text"><h1>No build yet</h1><p class="lede">' + esc('This page has builds for Shamans, Warlocks and Druids. Ask Claude to work one out for your ' + cls() + '.') + '</p></div>';
      root.innerHTML = ''; LOOK.scene(sky, { kind: 'low' });
      if (ROAD) ROAD.show(null);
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
      LOOK.lines([talentLine(S), rotRow(sp, L), gearRow(sp, gl, show, rows), kitRow(sp, L, kit), questRow(L),
        row('How it was worked out', '', '<p>' + esc(sp.sum) + '</p><p>' + esc(sp.proof) + '</p>' + (sp.vs ? '<h4>' + esc(sp.vs[0]) + '</h4><p>' + esc(sp.vs[1]) + '</p>' : '') + '<h4>Where it differs from the guides</h4><ul class="dots">' + sp.differ.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
          '<p class="note">The picture shows ' + (sp.k === 'resto' ? 'how much one mana bar heals in a three-minute fight' : sp.k === 'demo' ? 'damage a second while someone else holds the enemy, averaged over short and long fights' : sp.k === 'bear' ? 'the threat you make each second on one enemy in a dungeon' : 'damage a second alone, against one enemy of your level') + ', in ordinary gear for each level. Simulated from 23 to 31 Dec 2026 with <a href="https://github.com/wowsims/forever" target="_blank" rel="noopener">WoWSims Forever</a>, an open simulator that reads its spells and items from Blizzard’s game files (build ' + esc(G.build || '') + '), with the hotfixes up to 22 Dec. I scaled it down to your levels; the project itself only covers level 60, so treat small differences as ties.</p>', { h: 3, keep: 'b-how' })]) + '</div>');
    if (ROAD) ROAD.show({ id: sp.id, lede: sp.road.lede, say: S ? roadSay(sp, S) : '', now: L >= (sp.from || 10) ? L : 0, mine: S && S.first && S.synced && !S.extra.length ? S.total : null });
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
    if (ROAD) l.forEach(function (sp) {  /* each talent on the road, after the same talent's place in the trees */
      var had = {};
      sp.road.chapters.forEach(function (c) { c.stops.forEach(function (x) {
        if (typeof x === 'string' || had[x[0]]) return; had[x[0]] = 1;
        out.push({ t: x[0], k: 'Road to 60', s: 'why it’s in the ' + sp.n + ' plan', w: 0.3, go: function () { if (spec().k !== sp.k) { specK = sp.k; store.set('wowf-bbspec', specK); render(); } window.wowfGo('build'); ROAD.find(sp.id, x[0]); } });
      }); });
    });
    out.push({ t: 'Potions, elixirs and food', k: 'Build', s: 'what to drink and eat at your level', go: go('#bb-kit') });
    return out;
  });
})();
