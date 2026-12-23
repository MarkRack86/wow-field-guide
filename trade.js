/* Two of the main tabs, both worked out from the live prices market.js shares as window.WOWF_M:
   Herbs & potions ("Cloth & dust" for a tailor or enchanter): the best use of each material and of each thing you make.
   Trader: what to buy now to sell for more.
   The Trader's rules, and how often they made money, come from a back-test on this page's own hourly prices from
   12 Nov to 23 Dec 2026: see "The Trader's rules" in CLAUDE.md. */
(function () {
  'use strict';
  var M = window.WOWF_M, sBox = document.getElementById('sk-root'), tBox = document.getElementById('tr-root');
  if (!M || !sBox || !tBox) return;
  var esc = M.esc, money = M.money, nm = M.nm, now = M.now, store = M.store;
  var CUT = 0.95;
  function btn(id) { return '<button type="button" class="linkish" data-item="' + id + '">' + esc(nm(id)) + '</button>'; }
  function perDay(id) { var r = M.rate(id); return r ? r.perDay : null; }
  function n0(v) { return Math.round(v).toLocaleString('en-GB'); }
  function sales(id) {
    var r = M.rate(id), n = now(id);
    if (!r) return '';
    if (!r.units) return 'none sold in the last day';
    var t = r.perDay >= 1 ? 'about ' + n0(r.perDay >= 100 ? Math.round(r.perDay / 10) * 10 : r.perDay) + ' sell a day' : 'fewer than one sells a day';
    if (n && n.qty != null) t += ', ' + n.qty.toLocaleString('en-GB') + ' listed';
    return t;
  }

  /* ================= Herbs & potions ================= */
  function herbTab() { return M.hasProf('Herbalism') || M.hasProf('Alchemy'); }
  function tabName() {
    var h = M.hasProf('Herbalism'), a = M.hasProf('Alchemy'), t = M.hasProf('Tailoring'), e = M.hasProf('Enchanting');
    if (h || a) return 'Herbs & potions';
    if (t || e) return t && e ? 'Cloth & dust' : t ? 'Cloth' : 'Dust & essences';
    return 'Materials';
  }
  /* The best craft for one material: what each unit is worth once the other reagents are paid for. */
  function craftUse(id, st) {
    var best = null, mp = M.myProfs();
    Object.keys(M.RX).forEach(function (rid) {
      var r = M.RX[rid], use = r[4].filter(function (x) { return x[0] === id; })[0];
      if (!use || mp.indexOf(r[1]) < 0) return;
      var s = M.rxState(rid);
      if (st === 'have' ? s !== 'known' : st === 'learn' ? s !== 'learn' : s !== 'later' || r[5] > M.curFor(r[1]) + 25) return;
      var out = M.safeOut(r[2]), other = 0, miss = out == null, sold = perDay(r[2]);
      r[4].forEach(function (x) {
        if (x[0] === id) return;
        var u = M.myMats()[x[0]] ? M.bestOut(x[0]) : M.unitCost(x[0], 1);
        if (u == null) miss = true; else other += u * x[1];
      });
      if (miss || (sold != null && sold < 5 && (M.SELL[r[2]] || 0) < out)) return;  /* nobody buys it */
      var per = (out * r[3] - other) / use[1];
      if (!best || per > best.per) best = { rid: rid, per: per, out: r[2], vend: (M.SELL[r[2]] || 0) >= out };
    });
    return best;
  }
  function useOf(id) {
    var n = now(id), s = M.sellNet(id), v = M.SELL[id] || 0, c = craftUse(id, 'have'), l = craftUse(id, 'learn'), g = M.range(id), x = { id: id, n: n, sell: s, vendor: v, craft: c, learn: l, range: g };
    var opts = [];
    if (s != null) opts.push(['sell', s]);
    if (v) opts.push(['vendor', v]);
    if (c && c.per > 0) opts.push(['craft', c.per]);
    opts.sort(function (a, b) { return b[1] - a[1]; });
    x.act = opts.length ? opts[0][0] : 'none'; x.best = opts.length ? opts[0][1] : 0;
    if (x.act === 'craft' && s != null && x.best < Math.max(s * 1.1, s + 1)) { x.act = 'sell'; x.best = s; }  /* not worth the time */
    if (x.act === 'craft' && v && x.best < v) { x.act = 'vendor'; x.best = v; }
    /* Worth holding: it has reached a clearly better price on most of the last seven days. */
    if (x.act === 'sell' && g && g.target * CUT > s * 1.15) x.wait = g.target;
    if (x.act === 'sell' && M.usual(id) && n.price >= M.usual(id) * 1.3) x.hot = true;
    if (l && l.per > x.best * 1.15 + 1) x.better = l;
    return x;
  }
  var ACT = { sell: ['Sell', 'ok'], craft: ['Craft', 'blue'], vendor: ['Vendor', 'gold'], none: ['No price', ''] };
  function chip(a) { return '<span class="chip mk-verdict ' + ACT[a][1] + '">' + ACT[a][0] + '</span>'; }
  function rxBtn(rid) { return '<button type="button" class="linkish" data-rxopen="' + rid + '">' + esc(M.RX[rid][0]) + '</button>'; }
  function cell(k, label, v, on) { return '<div class="tv' + (on ? ' on' : '') + '"><dt>' + label + '</dt><dd>' + (v == null || v <= 0 ? '–' : money(Math.round(v))) + '</dd></div>'; }
  function matRow(x) {
    var h = '<li><div class="tv-head"><span class="bb-item">' + btn(x.id) + '</span>' + chip(x.act) + '</div><dl class="tvs">' +
      cell('sell', 'Sell', x.sell, x.act === 'sell') + cell('craft', 'Craft', x.craft ? x.craft.per : null, x.act === 'craft') + cell('vendor', 'Vendor', x.vendor, x.act === 'vendor') + '</dl>', t = [];
    if (x.act === 'craft') t.push('Make ' + rxBtn(x.craft.rid) + (x.craft.vend ? esc(' and sell it to a vendor') : '') + '.');
    else if (x.act === 'sell' && x.craft && x.craft.per > x.sell) t.push(esc('Making ') + rxBtn(x.craft.rid) + esc(' gains only ' + money(Math.max(1, Math.round(x.craft.per - x.sell))) + ' each, so just sell them.'));
    else if (x.craft && x.craft.per > 0) t.push(esc('Best craft: ') + rxBtn(x.craft.rid) + '.');
    if (x.act === 'vendor') t.push(esc('A vendor beats the Auction House today.'));
    if (x.hot) t.push('<b>' + esc('High today, so sell now.') + '</b>');
    if (x.wait) t.push(esc('If you can wait, list at ') + '<b>' + money(x.wait) + '</b>' + esc(': it reached that on most of the last seven days.'));
    if (x.better) t.push(esc('Worth more once you learn ') + rxBtn(x.better.rid) + esc(' (' + money(Math.round(x.better.per)) + ' each).'));
    var s = sales(x.id);
    return h + '<p class="mk-sub">' + t.join(' ') + (s ? (t.length ? ' ' : '') + esc(s.charAt(0).toUpperCase() + s.slice(1) + '.') : '') + '</p></li>';
  }
  /* Something you can make: its reagents at what you'd get for them (yours) or what they cost (bought). */
  function makeOf(rid) {
    var r = M.RX[rid], e = M.rxEval(rid), n = now(r[2]);
    if (!n || !e) return null;
    var cost = e.miss ? null : e.herbs + e.other, s = M.safeNet(r[2]), v = M.SELL[r[2]] || 0, d = perDay(r[2]);
    return { rid: rid, id: r[2], y: r[3], cost: cost, profit: e.profit, sell: s, vendor: v, day: d, spike: e.spike, state: M.rxState(rid),
      make: e.profit != null && e.profit >= Math.max(5, cost * 0.1) && (d == null || d >= 5 || v >= (s || 0)), vend: v >= (s || 0) };
  }
  function makeRow(x) {
    var r = M.RX[x.rid], what = x.make ? '<span class="chip blue mk-verdict">Make</span>' : x.state === 'known' ? '<span class="chip mk-verdict">Don’t make</span>' : '<span class="chip mk-verdict">Not worth learning today</span>';
    if (x.make && x.state === 'learn') what = '<span class="chip blue mk-verdict">Learn, then make</span>';
    var t = [];
    if (x.make) t.push(esc((x.vend ? 'Sell them to a vendor.' : 'About +' + money(Math.round(x.profit)) + ' a craft.') + (x.day != null && !x.vend && x.day / 2 / x.y < 60 ? ' Make no more than ' + n0(Math.max(1, Math.round(x.day / 2 / x.y))) + ' at a time: that’s half a day’s sales.' : '')));
    else if (x.cost != null) t.push(esc(x.day != null && x.day < 5 && !x.vend ? 'Hardly anyone buys it.' : 'The ' + (herbTab() ? 'herbs' : 'materials') + ' are worth more on their own.'));
    if (x.spike) t.push(esc('Its price has jumped today, so it’s counted at its usual level.'));
    t.push(esc('Already have some? ' + (x.vend ? 'A vendor pays the most, ' + money(x.vendor) + ' each.' : 'Sell them: ' + money(Math.round(M.sellNet(x.id))) + ' each now, against ' + (x.vendor ? money(x.vendor) + ' from a vendor.' : 'nothing from a vendor.'))));
    return '<li><div class="tv-head"><span class="bb-item">' + rxBtn(x.rid) + (x.y > 1 ? ' ×' + x.y : '') + '</span>' + what + '</div><dl class="tvs">' +
      cell('c', 'Costs', x.cost, false) + cell('s', 'Sells for', x.sell == null ? null : x.sell * x.y, x.make && !x.vend) + cell('v', 'Vendor', x.vendor * x.y, x.make && x.vend) + '</dl><p class="mk-sub">' + t.join(' ') + '</p>' +
      (x.make && x.state === 'learn' ? '<p class="mk-sub"><b>How to learn it:</b> ' + esc(M.learnText(x.rid, null, Math.round(x.profit))) + '</p>' : '') + '</li>';
  }
  var sAll = !!store.get('wowf-skall', false);
  function renderStock() {
    var tab = document.getElementById('tab-stock');
    if (tab && tab.textContent !== tabName()) tab.textContent = tabName();
    if (!M.isLoaded() || !M.latest()) { sBox.innerHTML = '<div class="intro"><h2>' + esc(tabName()) + '</h2><p class="note">' + (M.isLoaded() ? 'No prices yet.' : 'Waiting for prices…') + '</p></div>'; return; }
    var mats = Object.keys(M.myMats()).map(Number), word = herbTab() ? 'herb' : 'material', words = word + 's', at = M.latest().at;
    var rows = mats.map(useOf).filter(function (x) { return x.act !== 'none'; }).sort(function (a, b) { return b.best - a.best; });
    var made = Object.keys(M.RX).filter(function (rid) { return M.myProfs().indexOf(M.RX[rid][1]) >= 0 && M.rxState(rid) !== 'later'; }).map(makeOf).filter(Boolean);
    made.sort(function (a, b) { return (b.make ? 1 : 0) - (a.make ? 1 : 0) || (b.profit == null ? -1e9 : b.profit) - (a.profit == null ? -1e9 : a.profit); });
    var by = function (a) { return rows.filter(function (x) { return x.act === a; }); };
    var h = '<div class="intro"><h2>' + esc(tabName()) + '</h2><p>' + esc('The best use of everything you ' + (herbTab() ? 'pick and brew' : 'gather and make') + ', at prices from ' + M.when(at) + '. Selling counts the Auction House’s 5% cut.') + '</p></div>';
    var c = by('craft'), s = by('sell'), v = by('vendor'), go = made.filter(function (x) { return x.make; }), wait = s.filter(function (x) { return x.wait && !x.hot; }), sellNow = s.filter(function (x) { return !x.wait || x.hot; });
    function known(x) { return x.state === 'known'; }
    function toLearn(x) { return x.state === 'learn'; }
    function names(l, k) { return l.slice(0, k || 5).map(function (x) { return esc(nm(x.id)); }).join(', ') + (l.length > (k || 5) ? esc(' and ' + (l.length - (k || 5)) + ' more') : ''); }
    h += '<div class="now-box bb-do"><p class="label">At a glance</p><ul class="plain">' +
      (go.filter(known).length ? '<li><b>Make:</b> ' + go.filter(known).slice(0, 3).map(function (x) { return rxBtn(x.rid) + ' <span class="mk-up">+' + money(Math.round(x.profit)) + '</span>'; }).join(', ') + '</li>' : '<li><b>Make:</b> ' + esc('nothing you know makes a worthwhile profit right now.') + '</li>') +
      (go.filter(toLearn).length ? '<li><b>Worth learning:</b> ' + go.filter(toLearn).slice(0, 2).map(function (x) { return rxBtn(x.rid) + ' <span class="mk-up">+' + money(Math.round(x.profit)) + '</span>'; }).join(', ') + '</li>' : '') +
      (sellNow.length ? '<li><b>Sell now:</b> ' + names(sellNow) + '</li>' : '') + (wait.length ? '<li><b>Hold, or list higher:</b> ' + names(wait) + '</li>' : '') +
      (c.length ? '<li><b>Keep for crafting:</b> ' + names(c) + '</li>' : '') + (v.length ? '<li><b>Vendor:</b> ' + names(v) + '</li>' : '') + '</ul></div>';
    h += '<div class="block"><h3>' + esc('Your ' + words) + '</h3><p class="note">' + esc('What one is worth, three ways. The best is marked. Dearest first' + (herbTab() ? ', up to your Herbalism skill.' : '.')) + '</p>';
    if (!rows.length) h += '<p>' + esc('None of your ' + words + ' has a price right now.') + '</p>';
    h += '<ul class="tv-list">' + (sAll ? rows : rows.slice(0, 8)).map(matRow).join('') + '</ul>' + (rows.length > 8 ? '<p><button type="button" class="btn ghost small" id="sk-all" aria-expanded="' + sAll + '">' + (sAll ? 'Show the top 8' : 'Show all ' + rows.length) + '</button></p>' : '') + '</div>';
    var yes = made.filter(function (x) { return x.make; }), no = made.filter(function (x) { return !x.make; });
    h += '<div class="block"><h3>' + esc(herbTab() ? 'Your potions and other crafts' : 'Your crafts') + '</h3><p class="note">' + esc('Costs count your own ' + words + ' at what they’d sell for. Recipes you know, or can learn now.') + '</p>' +
      (yes.filter(known).length ? '<ul class="tv-list">' + yes.filter(known).map(makeRow).join('') + '</ul>' : '<p>' + esc('Nothing you know is worth making today: sell the ' + words + ' instead.') + '</p>') +
      (yes.filter(toLearn).length ? '<details class="more" data-keep="sk-learn"><summary>' + esc('Worth learning (' + yes.filter(toLearn).length + ')') + '</summary><div class="more-body"><ul class="tv-list">' + yes.filter(toLearn).map(makeRow).join('') + '</ul></div></details>' : '') +
      (no.length ? '<details class="more" data-keep="sk-no"><summary>' + esc('Not worth making today (' + no.length + ')') + '</summary><div class="more-body"><ul class="tv-list">' + no.map(makeRow).join('') + '</ul></div></details>' : '') + '</div>';
    h += '<p class="note">' + (M.hasProf('Herbalism') ? '<button type="button" class="linkish" data-goto="herbs">Where to pick them</button> · ' : '') + '<button type="button" class="linkish" data-goto="skillup">Cheapest way to level the skill</button> · <button type="button" class="linkish" data-goto="gold">All the price detail</button></p>';
    sBox.innerHTML = h;
    if (window.wowfApplyOpen) window.wowfApplyOpen(sBox);
  }

  /* ================= Trader ================= */
  /* What the back-test found: the share of trades that made money, by how much was listed against a day's sales and by how
     far the price was from its usual. The two are averaged, less 6 points because the last two weeks tested were weaker. */
  function odds(id, n) {
    var d = perDay(id), sup = d ? n.qty / d : 99, u = M.usual(id), r = u ? n.price / u : 1;
    var a = sup <= 0.5 ? 0.87 : sup <= 1 ? 0.81 : sup <= 3 ? 0.74 : sup <= 10 ? 0.65 : 0.43;
    var b = r >= 1.2 ? 0.88 : r >= 0.85 ? 0.87 : r >= 0.7 ? 0.78 : 0.71;
    return (a + b) / 2 - 0.06;
  }
  /* ...and how many reached the full selling price within two days, by the gain on offer. */
  function reach(gain) { return gain < 0.3 ? 0.75 : gain < 0.6 ? 0.68 : gain < 1 ? 0.55 : 0.48; }
  var PAIRS = [[10938, 10939, 'Magic Essence'], [10998, 11082, 'Astral Essence'], [11134, 11135, 'Mystic Essence'], [11174, 11175, 'Nether Essence'], [16202, 16203, 'Eternal Essence']];
  function minNet(id) { var n = now(id); return n && n.min != null ? n.min : null; }
  function trades(all) {
    var out = [], gold = all ? all / 2 : 0;  /* no single trade takes more than half your money */
    M.tracked().forEach(function (id) {
      var n = now(id), g = M.range(id), d = perDay(id), vb = M.VBUY[id];
      if (!n) return;
      /* 1. Buy at today's price, sell at a price it reaches on most days */
      if (g && d != null && d >= 100 && n.qty >= 20 && n.price >= 50 && (vb == null || vb > n.price)) {
        var net = g.target * CUT, b = M.book(id) || [], max = Math.max(20, Math.floor(d / 2)), units = 20, cost = n.price;
        if (b[0] != null && net / b[0] - 1 >= 0.15) { units = 100; cost = b[0]; }
        if (b[1] != null && net / b[1] - 1 >= 0.15) { units = 500; cost = b[1]; }
        units = Math.min(units, max);
        if (gold && units * cost > gold) units = Math.floor(gold / cost);
        var per = net - cost;
        if (net / n.price - 1 >= 0.15 && units >= 1) out.push({ k: 'flip', id: id, buy: cost, sell: g.target, units: units, profit: per * units, back: per / cost, p: odds(id, n), r: Math.min(reach(per / cost), odds(id, n) - 0.04), day: d });
      }
      /* 2. Vendors pay more than the cheapest listings */
      var v = M.SELL[id] || 0;
      if (v && n.min != null && v > n.min && n.nmin) {
        var u2 = gold ? Math.min(n.nmin, Math.floor(gold / n.min)) : n.nmin;
        if ((v - n.min) * u2 >= 50) out.push({ k: 'vend', id: id, buy: n.min, sell: v, units: u2, profit: (v - n.min) * u2, back: v / n.min - 1, p: 0.95, day: d });
      }
      /* 3. A vendor sells it for less than it reaches on the Auction House */
      if (vb != null && g && d != null && d >= 20 && g.target * CUT / vb - 1 >= 0.25) {
        var u3 = Math.min(Math.max(5, Math.floor(d / 4)), 100);
        if (gold) u3 = Math.min(u3, Math.floor(gold / vb));
        if (u3 >= 1 && (g.target * CUT - vb) * u3 >= 100) out.push({ k: 'shop', id: id, buy: vb, sell: g.target, units: u3, profit: (g.target * CUT - vb) * u3, back: g.target * CUT / vb - 1, p: 0.8, day: d });
      }
    });
    /* 4. A few listings far below the usual price */
    M.deals().forEach(function (x) {
      if (out.some(function (o) { return o.id === x.id && o.k === 'vend'; })) return;
      var u = gold ? Math.min(x.units, 100, Math.floor(gold / x.n.min)) : Math.min(x.units, 100), g = M.range(x.id), s = g ? Math.min(g.target, x.u) : x.u, net = Math.max(s * CUT, M.SELL[x.id] || 0) - x.n.min;
      if (u >= 1 && net * u >= 100) out.push({ k: 'deal', id: x.id, buy: x.n.min, sell: s, units: u, profit: net * u, back: net / x.n.min, p: 0.4, day: perDay(x.id) });
    });
    /* 5. Buy the reagents, make it, sell it */
    var mp = M.myProfs();
    Object.keys(M.RX).forEach(function (rid) {
      var r = M.RX[rid];
      if (mp.indexOf(r[1]) < 0 || M.rxState(rid) !== 'known') return;
      var cost = 0, miss = false, d = perDay(r[2]), o = M.safeOut(r[2]);
      r[4].forEach(function (x) { var c = M.unitCost(x[0], 1); if (c == null || (M.VBUY[x[0]] == null && M.thin(x[0]))) miss = true; else cost += c * x[1]; });
      if (miss || o == null || !cost || (d != null && d < 20 && o > (M.SELL[r[2]] || 0))) return;
      var pr = o * r[3] - cost, units = Math.max(1, Math.min(40, Math.floor((d || 20) / 2 / r[3])));
      if (gold) units = Math.min(units, Math.floor(gold / cost));
      if (units >= 1 && pr / cost >= 0.15 && pr >= 25) out.push({ k: 'craft', id: r[2], rid: rid, buy: cost, sell: o / CUT, units: units, profit: pr * units, back: pr / cost, p: 0.85, day: d });
    });
    /* 6. Three lesser essences make a greater one, and back */
    PAIRS.forEach(function (p) {
      var lo = now(p[0]), hi = now(p[1]);
      if (!lo || !hi) return;
      [[p[0], p[1], 3, 1], [p[1], p[0], 1, 3]].forEach(function (w) {
        var c = now(w[0]).price * w[2], s = M.safeNet(w[1]), d = perDay(w[1]);
        if (s == null || !c || d == null || d < 20) return;
        var pr = s * w[3] - c, units = Math.max(1, Math.min(30, Math.floor(d / 4 / w[3])));
        if (gold) units = Math.min(units, Math.floor(gold / c));
        if (units >= 1 && pr / c >= 0.15 && pr * units >= 100) out.push({ k: 'conv', id: w[1], from: w[0], take: w[2], give: w[3], buy: c, sell: s / CUT, units: units, profit: pr * units, back: pr / c, p: 0.8, day: d });
      });
    });
    out.forEach(function (x) { x.score = x.profit * (x.r ? x.r * x.p / 0.75 : x.p); });
    out.sort(function (a, b) { return b.score - a.score; });
    var seen = {};
    return out.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; });
  }
  var KIND = { flip: ['Buy low, sell high', 'ok'], deal: ['Bargain', 'gold'], vend: ['Vendor it', 'gold'], shop: ['Buy from a vendor', 'blue'], craft: ['Craft', 'blue'], conv: ['Convert', 'blue'] };
  function howTo(x) {
    var u = n0(x.units), one = x.units === 1;
    if (x.k === 'flip') return 'Buy ' + u + ' at about ' + money(Math.round(x.buy)) + ' each and list ' + (one ? 'it' : 'them') + ' at ' + money(x.sell) + '.';
    if (x.k === 'deal') return 'Buy ' + (one ? 'the one' : 'the ' + u) + ' listed at ' + money(x.buy) + ' and list ' + (one ? 'it' : 'them') + ' at about ' + money(Math.round(x.sell)) + '. Be quick: more than half of these are gone within the hour.';
    if (x.k === 'vend') return 'Buy ' + (one ? 'the one' : 'the ' + u) + ' listed at ' + money(x.buy) + ' and sell ' + (one ? 'it' : 'them') + ' to any vendor for ' + money(x.sell) + ' each. No waiting and no risk.';
    if (x.k === 'shop') return 'A vendor sells it for ' + money(x.buy) + '. Buy up to ' + u + ' and list them at ' + money(x.sell) + '.';
    if (x.k === 'craft') return 'Buy the reagents for ' + money(Math.round(x.buy)) + ' a craft, make ' + u + ', and sell ' + (M.RX[x.rid][3] > 1 ? 'each ' : 'them ') + 'at about ' + money(Math.round(x.sell)) + '.';
    return 'Buy ' + n0(x.units * x.take) + ' ' + nm(x.from) + ' at about ' + money(Math.round(x.buy / x.take)) + ' each, turn ' + (x.take > 1 ? 'every three into one' : 'each into three') + ' ' + nm(x.id) + ' (use the item: no skill needed), and list ' + (x.give > 1 ? 'them' : 'those') + ' at ' + money(Math.round(x.sell)) + '.';
  }
  function tradeCard(x, i) {
    var o = Math.round(x.p * 10), t = howTo(x), note = M.note(x.id), sup = x.k === 'flip' || x.k === 'deal' ? M.supplyText(x.id, -1, x.k === 'deal') : '';
    return '<li class="tr-card"><div class="tv-head"><span class="bb-item">' + (i + 1) + '. ' + (x.k === 'craft' ? rxBtn(x.rid) : btn(x.id)) + '</span><span class="chip mk-verdict ' + KIND[x.k][1] + '">' + KIND[x.k][0] + '</span></div>' +
      '<dl class="tvs">' + cell('b', 'Buy at', x.buy, false) + cell('s', x.k === 'vend' ? 'Vendor pays' : 'Sell at', x.sell, false) + '<div class="tv on"><dt>Profit</dt><dd>+' + money(Math.round(x.profit)) + '</dd></div></dl>' +
      '<p>' + esc(t) + '</p><p class="mk-sub">' + esc('+' + Math.round(x.back * 100) + '% on what you spend, ' + money(Math.round(x.buy * x.units)) + ' in all. ' +
        (x.k === 'vend' ? '' : x.k === 'deal' ? 'About 4 in 10 are still there an hour later. ' : 'About ' + o + ' in 10 trades like this made money' + (x.r ? ', and ' + Math.round(x.r * 10) + ' in 10 got the full price within two days' : '') + '. ') + (sales(x.id) ? sales(x.id).charAt(0).toUpperCase() + sales(x.id).slice(1) + '.' : '')) + '</p>' +
      (note || sup ? '<p class="mk-sub">' + esc([note ? note.text : '', sup].filter(Boolean).join(' ')) + '</p>' : '') + '</li>';
  }
  /* UK hour now, for the best times to buy and sell. */
  function ukHour() { try { return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/London' }).format(new Date()) % 24; } catch (e) { return new Date().getHours(); } }
  function timeNow() {
    var h = ukHour();
    if (h >= 21) return ['Good time to buy', 'ok', 'Prices are usually lowest from 9pm to midnight: about 6% under the day’s average, and 8% under for herbs.'];
    if (h >= 8 && h < 13) return ['Good time to sell', 'gold', 'Prices are usually highest from 8am to 1pm: about 5% over the day’s average, and 7% over for herbs.'];
    if (h < 8) return ['Good time to list', 'blue', 'Prices climb from now to their usual peak between 8am and 1pm.'];
    return ['Average time', '', 'Prices drift down through the afternoon. Buy after 9pm; sell in the morning.'];
  }
  /* Each part of the market against its own last seven days. */
  function markets() {
    var groups = [['Herbs', Object.keys(M.HERB).map(Number)], ['Potions and elixirs', []], ['Cloth', M.CLOTH.map(function (c) { return c[0]; })], ['Dust, essences and shards', M.DE.map(function (d) { return d[0]; })]];
    Object.keys(M.RX).forEach(function (rid) { if (M.RX[rid][1] === 'alch') groups[1][1].push(M.RX[rid][2]); });
    return groups.map(function (g) {
      var v = g[1].filter(function (id, i, a) { return a.indexOf(id) === i; }).map(function (id) { var n = now(id), c = M.change(id), d = perDay(id); return n && c && (d == null || d >= 20) ? { id: id, c: c.pct, d: (d || 0) * n.price } : null; }).filter(Boolean);
      if (v.length < 3) return null;
      var up = v.slice().sort(function (a, b) { return b.c - a.c; });
      return { n: g[0], med: M.median(v.map(function (x) { return x.c; })), hi: up[0], lo: up[up.length - 1] };
    }).filter(Boolean);
  }
  function pc(v) { var r = Math.round(Math.abs(v) * 100); return r ? (v > 0 ? '+' : '−') + r + '%' : 'level'; }
  var gold = store.get('wowf-gold', 50000), tAll = false;
  if (typeof gold !== 'number' || gold < 0) gold = 50000;
  function renderTrade() {
    var keep = document.activeElement && document.activeElement.id === 'tr-gold';
    if (!M.isLoaded() || !M.latest()) { tBox.innerHTML = '<div class="intro"><h2>Trader</h2><p class="note">' + (M.isLoaded() ? 'No prices yet.' : 'Waiting for prices…') + '</p></div>'; return; }
    if (keep) return;  /* don't redraw under your fingers */
    var list = trades(gold), show = tAll ? list.slice(0, 30) : list.slice(0, 6), t = timeNow(), mk = markets(), at = M.latest().at, old = Date.now() - Date.parse(at) > 2.5 * 36e5;
    var h = '<div class="intro"><h2>Trader</h2><p>' + esc('What to buy now and sell for more, from ' + M.when(at) + '’s prices.') + (old ? ' <b>' + esc('That’s a while ago, so check each price in game first.') + '</b>' : '') + '</p></div>';
    h += '<div class="now-box tr-top"><div class="numfield"><label for="tr-gold">Money to trade with, in gold</label><input class="numin" id="tr-gold" type="number" min="0" step="0.5" inputmode="decimal" value="' + (gold / 10000) + '"></div>' +
      '<p><span class="chip mk-verdict ' + t[1] + '">' + t[0] + '</span> ' + esc(t[2]) + '</p></div>';
    h += '<div class="block"><h3>Best trades right now</h3><p class="note">' + esc('Each selling price is one the item’s cheapest listing reached on most of the last seven days, not a guess. Profit is after the 5% cut.') + '</p>' + (show.length ? '<ol class="tv-list tr-list">' + show.map(tradeCard).join('') + '</ol>' +
      (list.length > 6 ? '<p><button type="button" class="btn ghost small" id="tr-all" aria-expanded="' + tAll + '">' + (tAll ? 'Show the best 6' : 'Show ' + Math.min(30, list.length)) + '</button></p>' : '')
      : '<p>' + esc(gold < 5000 ? 'Nothing pays with that much money right now. Try a little more, or sell what you’ve picked first.' : 'Nothing passes the tests right now. That’s normal in the morning, when prices are high. Look again after 9pm.') + '</p>') +
      '<p class="note">' + esc('Ranked by profit and by how often trades like it have worked. No trade uses more than half your money, so you can run at least two at once.') + '</p></div>';
    if (mk.length) h += '<div class="block"><h3>The market today</h3><p class="note">Against each item’s usual price over the last seven days.</p><ul class="tr-mk">' + mk.map(function (m) {
      return '<li><span class="kv-name">' + esc(m.n) + '</span><b class="' + (m.med > 0.02 ? 'mk-up' : '') + '">' + pc(m.med) + '</b><span class="mk-sub">' + esc('Dearest: ') + btn(m.hi.id) + esc(' ' + pc(m.hi.c) + '. Cheapest: ') + btn(m.lo.id) + esc(' ' + pc(m.lo.c) + '.') + '</span></li>';
    }).join('') + '</ul></div>';
    h += '<div class="block"><h3>When to trade</h3><dl class="rot"><div><dt>Buy</dt><dd>9pm to midnight, UK time, and at weekends (about 5% cheaper).</dd></div><div><dt>Sell</dt><dd>8am to 1pm, and on Wednesdays and Thursdays (3 to 4% dearer). Playing late? List for 24 hours before you log off, so it’s up through the morning.</dd></div>' +
      '<div><dt>Price</dt><dd>Match the cheapest rather than undercutting. The newest listing at a price sells first.</dd></div><div><dt>How many</dt><dd>No more than half a day’s sales of one item, or you push the price down yourself.</dd></div><div><dt>Sell into spikes</dt><dd>Something 30% or more over its usual price usually fell 14 to 40% within three days.</dd></div></dl></div>';
    h += '<details class="more" data-keep="tr-how"><summary>How trades are picked, and how the rules have done</summary><div class="more-body"><p>' +
      esc('I tested the rules on this page’s own hourly prices from 12 November to 23 December: 843 items, 927 reads.') + '</p><ul>' +
      '<li>' + esc('Buy low, sell high: 3,681 trades with at least 15% to gain. 76% reached the selling price within two days and 81% made money, with a typical gain of 20%. The worst tenth lost 19% or more.') + '</li>' +
      '<li>' + esc('It works best when less than half a day’s sales is listed (87% made money) and worst when more than three days’ is (65% or fewer). Bigger gains come off less often: at 60% or more, about half reached the full price.') + '</li>' +
      '<li>' + esc('Bargains: 44% were still there an hour later. When they were, the price was back to usual within two days 78% of the time.') + '</li>' +
      '<li>' + esc('Crafts: 85% made money when the product was counted at a price it reaches on most days, against 77% at the price of the moment.') + '</li></ul>' +
      '<p class="note">' + esc('Those are past results on a young market, not a promise. A hotfix or a new patch can move a price overnight, which is why the notes on each trade matter. The last two weeks tested were weaker, with 73% making money, so the odds shown on each trade are marked down for it.') + '</p></div></details>';
    tBox.innerHTML = h;
    if (window.wowfApplyOpen) window.wowfApplyOpen(tBox);
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-item],[data-rxopen],#sk-all,#tr-all') : null;
    if (!t || !(sBox.contains(t) || tBox.contains(t))) return;
    if (t.id === 'sk-all') { sAll = !sAll; store.set('wowf-skall', sAll); renderStock(); }
    else if (t.id === 'tr-all') { tAll = !tAll; renderTrade(); }
    else if (t.hasAttribute('data-item')) M.choose(+t.getAttribute('data-item'), true);
    else M.openRecipe(t.getAttribute('data-rxopen'));
  });
  tBox.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'tr-gold') return;
    var v = parseFloat(e.target.value);
    gold = isFinite(v) && v >= 0 ? Math.round(v * 10000) : 50000;
    store.set('wowf-gold', gold); e.target.blur(); renderTrade();
  });
  var soon = null;
  function later() { clearTimeout(soon); soon = setTimeout(function () { renderStock(); renderTrade(); }, 40); }
  ['wowf:prices', 'wowf:char', 'wowf:char-changed'].forEach(function (e) { document.addEventListener(e, later); });
  renderStock(); renderTrade();
  window.WOWF_TRADE = { trades: trades, useOf: useOf, makeOf: makeOf, odds: odds };
})();
