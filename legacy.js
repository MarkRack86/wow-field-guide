/* Legacy, under More: two loadouts to plan, and whether Bountiful Harvest is worth a respec. Prices and your character come
   from market.js (window.WOWF_M); what you choose stays in your browser.
   Tiers, ranks and prerequisites are from Warcraft Wiki (https://warcraft.wiki.gg/wiki/Legacy_System), effects from Warcraft
   Tavern (https://www.warcrafttavern.com/forever/guides/legacy/), Bountiful Harvest's 20% a rank from Mobalytics
   (https://mobalytics.gg/wow-forever/guides/legacy-system-guide), and the respec price from Gamerblurb
   (https://gamerblurb.com/guides/wow-forever-how-to-reset-legacy-points). */
(function () {
  'use strict';
  var M = window.WOWF_M, panel = document.getElementById('panel-legacy');
  if (!M || !panel) return;
  var esc = M.esc, money = M.money, nm = M.nm, store = M.store, plural = M.plural;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function skill(name) { var p = M.profSkill(name); return p ? p.sk : 0; }
  /* Redraw without losing the button you were on. */
  function keepFocus(root, fn) {
    var a = document.activeElement, key = a && root.contains(a) ? a.getAttribute('data-k') : null, b;
    fn();
    if (key && (b = root.querySelector('[data-k="' + key + '"]'))) b.focus();
  }

  /* [tree, tier, perk, ranks, needs, effect] */
  var LEG = [
    ['Professions', 1, 'Working Overtime', 5, '', 'A 4% better chance of a skill-up from any primary, secondary or class tradeskill.'],
    ['Professions', 1, 'Bountiful Harvest', 5, '', '20% more Scarce materials from Mining, Herbalism and Skinning, each rank.'],
    ['Professions', 2, 'Bartering', 2, '', 'Vendor items cost 5% less gold.'],
    ['Professions', 2, 'Performance Bonus', 3, 'Bountiful Harvest', 'A 5% chance of double Merchant’s Favor when you hand in a crate.'],
    ['Professions', 3, 'Master Chef', 1, '', 'Cooking recipes have a 10% chance to make one more.'],
    ['Professions', 3, 'Dedicated Study', 1, 'Bartering', '+1 skill in your lowest primary or secondary tradeskill.'],
    ['Professions', 3, 'Luremaster', 2, '', 'A 25% chance of an extra fish while a lure is on.'],
    ['Adventure', 1, 'Well Rested', 5, '', 'Rested experience builds 4% faster and its cap is 4% higher.'],
    ['Adventure', 1, 'Thrill of Adventure', 5, '', 'Kills restore 1% of your health and mana over 10 seconds (not in dungeons, raids or battlegrounds).'],
    ['Adventure', 2, 'High Alert', 2, '', 'See stealth as if you were a level higher, each rank.'],
    ['Adventure', 2, 'Talented', 5, 'Well Rested', 'Talent points start a level sooner each rank: from level 9 at rank 1 to level 5 at rank 5. Still 51 in all.'],
    ['Adventure', 2, 'Field Guide', 3, '', 'The camp items’ cooldown is 8% shorter.'],
    ['Adventure', 2, 'Field Medicine', 2, '', 'Recently Bandaged is 5 seconds shorter (not in dungeons, raids or battlegrounds).'],
    ['Adventure', 3, 'Frequent Flier', 3, 'Field Guide', 'Flight paths cost half and fly 20% faster.'],
    ['Resourcefulness', 1, 'Gourmand', 3, '', 'Food buffs last 33% longer.'],
    ['Resourcefulness', 1, 'The Quick and the Dead', 2, '', 'Run 5% faster while dead; helpful spells cost nothing for a minute after you’re raised.'],
    ['Resourcefulness', 1, 'Reinforce', 5, '', '8% less durability lost when you die.'],
    ['Resourcefulness', 2, 'For Great Honor', 5, '', '2% more Honor Points.'],
    ['Resourcefulness', 2, 'Permanence', 2, 'Gourmand', 'Long party and raid buffs from class abilities, and camp rest benefits, last 50% longer.'],
    ['Resourcefulness', 2, 'Diplomat', 5, '', '2% more reputation.'],
    ['Resourcefulness', 3, 'Reagent Economy', 1, 'The Quick and the Dead', 'Class abilities need no vendor reagents, and Tier 1 camp items need no materials.']
  ];
  var CAP = 16, TREES = ['Professions', 'Adventure', 'Resourcefulness'];
  var PRESET = {
    lvl: { 'Well Rested': 5, 'Talented': 5, 'Thrill of Adventure': 5, 'Field Guide': 1 },
    gath: { 'Bountiful Harvest': 5, 'Working Overtime': 5, 'Performance Bonus': 3, 'Bartering': 2, 'Dedicated Study': 1 }
  };
  var LGS = store.get('wowf-legacy', null);
  if (!LGS || !LGS.lvl || !LGS.gath) LGS = { cur: 'lvl', lvl: JSON.parse(JSON.stringify(PRESET.lvl)), gath: JSON.parse(JSON.stringify(PRESET.gath)) };
  function perk(name) { return LEG.filter(function (p) { return p[2] === name; })[0]; }
  function used(set) { return Object.keys(set).reduce(function (a, k) { return a + (set[k] || 0); }, 0); }
  function dependents(set, name) { return LEG.filter(function (p) { return p[4] === name && (set[p[2]] || 0) > 0; }); }
  function renderLegacyStatus() {
    var el = $('#lg-status');
    var L = M.charLevel(), fa = skill('First Aid'), ck = skill('Cooking'), near = [], top = 0;
    var r = store.get('wowf-roster', null), other = (r && Array.isArray(r.chars) ? r.chars : []).filter(function (c) { return c && c.slug !== M.who && +c.level >= 25; })[0];
    if (L < 25) near.push('level 25 (you’re ' + L + ')');
    ['Alchemy', 'Tailoring', 'Enchanting', 'Blacksmithing', 'Leatherworking', 'Engineering'].forEach(function (n) {
      var v = skill(n); top = Math.max(top, v);
      if (v && v < 150) near.push(n + ' 150 (you’re ' + v + ')');
    });
    var done = L >= 25 || top >= 150 || !!other, sec = [];
    if (fa && fa < 150) sec.push('First Aid 150 (you’re ' + fa + ')');
    if (ck && ck < 150) sec.push('Cooking 150 (you’re ' + ck + ')');
    el.innerHTML = '<p>' + esc(done ? (L < 25 && top < 150 && other ? 'Legacy Points count across your account, and ' + other.name + ' is level ' + other.level + ', so Legacy should already be open. ' : 'You’ve likely earned your first Legacy Point. ') + 'Open Legacy with Y, or the Legacy button in the menu.' :
      'Legacy opens with your first Legacy Point, from level 25 on any character or 150 in a non-gathering tradeskill. Nearest for you: ' + M.listAnd(near) + '.') + '</p>' +
      (sec.length ? '<p class="note">' + esc('Guides also list First Aid and Cooking at 150, 225 and 300: ' + M.listAnd(sec) + '.') + '</p>' : '') +
      '<p class="note">Points are earned across your account (65 so far) and spent per character, up to 16 each at launch. A respec happens at your class trainer.</p>';
  }
  function renderLegacy() {
    var trees = $('#lg-trees');
    var set = LGS[LGS.cur], u = used(set);
    $$('input[name="lgset"]').forEach(function (r) { r.checked = r.value === LGS.cur; });
    $('#lg-used').textContent = 'This loadout uses ' + u + ' of ' + CAP + ' points.' + (u === CAP ? ' That’s the cap.' : '');
    keepFocus(trees, function () {
      trees.innerHTML = TREES.map(function (tr) {
        var pts = LEG.filter(function (p) { return p[0] === tr; }).reduce(function (a, p) { return a + (set[p[2]] || 0); }, 0);
        return '<div class="pl-tree"><h4>' + esc(tr) + ' <span class="pl-why">' + esc(plural(pts, 'point')) + '</span></h4>' + LEG.filter(function (p) { return p[0] === tr; }).map(function (p) {
          var r = set[p[2]] || 0, needOk = !p[4] || (set[p[4]] || 0) > 0, canUp = r < p[3] && u < CAP && needOk, deps = dependents(set, p[2]), canDown = r > 0 && !(r === 1 && deps.length);
          var key = p[2].replace(/[^a-z]/gi, '');
          return '<div class="pl-perk' + (r ? ' on' : '') + '"><span class="pl-perk-n">' + esc(p[2]) + '<span class="pl-why">' + esc('Tier ' + p[1] + (p[4] ? ' · needs ' + p[4] : '')) + '</span></span>' +
            '<span class="pl-steps"><button type="button" class="pl-step" data-lg="' + esc(p[2]) + '" data-d="-1" data-k="m' + key + '" aria-disabled="' + !canDown + '" aria-label="' + esc('One less ' + p[2]) + '"' + (deps.length && r === 1 ? ' title="' + esc(deps.map(function (d) { return d[2]; }).join(', ') + ' needs it') + '"' : '') + '>−</button>' +
            '<span class="pl-rank" aria-label="' + esc(r + ' of ' + p[3]) + '">' + r + '/' + p[3] + '</span>' +
            '<button type="button" class="pl-step" data-lg="' + esc(p[2]) + '" data-d="1" data-k="p' + key + '" aria-disabled="' + !canUp + '" aria-label="' + esc('One more ' + p[2]) + '"' + (!needOk ? ' title="' + esc('Needs ' + p[4]) + '"' : '') + '>+</button></span>' +
            '<span class="pl-fx">' + esc(p[5]) + '</span></div>';
        }).join('') + '</div>';
      }).join('');
    });
    var other = LGS[LGS.cur === 'lvl' ? 'gath' : 'lvl'], diff = [];
    LEG.forEach(function (p) { var d = (set[p[2]] || 0) - (other[p[2]] || 0); if (d) diff.push((d > 0 ? '+' : '−') + Math.abs(d) + ' ' + p[2]); });
    $('#lg-diff').textContent = diff.length ? 'Against your ' + (LGS.cur === 'lvl' ? 'gathering' : 'levelling') + ' loadout: ' + diff.join(', ') + '. Swapping means a respec at your class trainer each way.' : 'Both loadouts are the same.';
    renderBH();
  }
  $('#lg-trees').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-lg]') : null;
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    var set = LGS[LGS.cur], name = b.getAttribute('data-lg'), p = perk(name), d = +b.getAttribute('data-d'), r = set[name] || 0;
    if (d > 0 && r < p[3] && used(set) < CAP) set[name] = r + 1;
    if (d < 0 && r > 0) { if (r === 1) delete set[name]; else set[name] = r - 1; }
    store.set('wowf-legacy', LGS);
    renderLegacy();
  });
  $$('input[name="lgset"]').forEach(function (r) { r.addEventListener('change', function () { LGS.cur = r.value; store.set('wowf-legacy', LGS); renderLegacy(); }); });
  $('#lg-reset').addEventListener('click', function () { LGS[LGS.cur] = JSON.parse(JSON.stringify(PRESET[LGS.cur])); store.set('wowf-legacy', LGS); renderLegacy(); });
  /* Bountiful Harvest: what the extra Scarce finds are worth, and how long a swap takes to pay for two respecs. */
  var SCARCE = [[249399, 15], [249424, 125], [249274, 0]];
  function renderBH() {
    var out = $('#bh-out'), sum = $('#bh-sum');
    if (!out) return;
    var f = Math.max(0, +($('#bh-n') || {}).value || 0), costIn = $('#bh-cost'), cost = M.parseMoney(costIn ? costIn.value : '10g'), hs = skill('Herbalism') || M.herbSkill();
    if (costIn) { if (cost == null) costIn.setAttribute('aria-invalid', 'true'); else costIn.removeAttribute('aria-invalid'); }
    var can = SCARCE.filter(function (s) { return s[1] && hs >= s[1] && M.sellNet(s[0]) != null; }), avg = can.length ? can.reduce(function (a, s) { return a + M.sellNet(s[0]); }, 0) / can.length : null;
    if (avg == null) { out.innerHTML = '<p class="note">No prices for the Scarce herbs you can find yet.</p>'; if (sum) sum.textContent = ''; return; }
    var h = '<table class="pl-table"><caption class="vh">What Bountiful Harvest adds in an hour of picking</caption><thead><tr><th scope="col">Ranks</th>' +
      '<th scope="col" class="num">Extra finds an hour</th><th scope="col" class="num">Gold an hour</th><th scope="col" class="num">Hours to repay two respecs</th></tr></thead><tbody>';
    for (var r = 1; r <= 5; r++) {
      var extra = f * 0.2 * r, g = extra * avg, pay = cost && g > 0 ? 2 * cost / g : null;
      h += '<tr><th scope="row">' + r + '<span class="pl-why">+' + (20 * r) + '%</span></th><td class="num">' + extra.toFixed(1) + '</td><td class="num">' + money(g) + '</td><td class="num">' + (pay != null ? (pay < 100 ? pay.toFixed(1) : Math.round(pay)) : '—') + '</td></tr>';
    }
    out.innerHTML = h + '</tbody></table>';
    if (sum) sum.textContent = 'Priced at ' + M.listAnd(can.map(function (s) { return nm(s[0]) + ' (' + money(M.sellNet(s[0])) + ')'; })) + ' after the cut, the Scarce herbs you can find at Herbalism ' + hs + '. ' +
      'It only adds Scarce materials, not ordinary herbs. Guides disagree on the respec price (10 gold in one beta, rising with each reset in another), so check it at your trainer.';
  }
  ['bh-n', 'bh-cost'].forEach(function (k) { var e = document.getElementById(k); if (e) e.addEventListener('input', renderBH); });

  function renderAll() { renderLegacyStatus(); renderLegacy(); }
  renderAll();
  ['wowf:prices', 'wowf:char-changed'].forEach(function (e) { document.addEventListener(e, renderAll); });
  window.WOWF_SEARCH = window.WOWF_SEARCH || [];
  window.WOWF_SEARCH.push(function () {
    var go = function (sel) { return function () { window.wowfGo('legacy', $(sel)); }; };
    return [{ t: 'Legacy perks', k: 'Legacy', s: 'levelling and gathering loadouts', go: go('#lg-trees') }]
      .concat(LEG.map(function (p) { return { t: p[2], k: 'Legacy perk', s: p[5], go: go(p[2] === 'Bountiful Harvest' ? '#bh-n' : '#lg-trees') }; }));
  });
})();
