/* Two of the main tabs, both worked out from the live prices market.js shares as window.WOWF_M:
   Herbs & potions ("Cloth & dust" for a tailor or enchanter): the best use of each material and of each thing you make, and
   a look-up for one herb or recipe.
   Trader: what to buy now to sell for more. (market.js draws its price chart.)
   The Trader's rules, and how often they made money, come from a back-test on this page's own hourly prices from
   12 Nov to 23 Dec 2026: see "The Trader's rules" in CLAUDE.md. */
(function () {
  'use strict';
  var M = window.WOWF_M, LOOK = window.WOWF_LOOK, $ = function (id) { return document.getElementById(id); };
  var topBox = $('sk-top'), sBox = $('sk-root'), sPanel = $('panel-stock'), tBox = $('tr-root'), mBox = $('tr-more');
  if (!M || !LOOK || !sBox || !tBox) return;
  var esc = M.esc, money = M.money, nm = M.nm, now = M.now, store = M.store, row = LOOK.row;
  function p(t) { return t ? '<p>' + t + '</p>' : ''; }
  function note(t) { return t ? '<p class="note">' + t + '</p>' : ''; }
  function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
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
  var ACT = { sell: 'Sell', craft: 'Craft', vendor: 'Vendor', none: 'No price' };
  function chip(a) { return '<span class="chip is-' + a + '">' + ACT[a] + '</span>'; }
  function rxBtn(rid) { return M.rxLink(rid); }
  /* One material: what it's worth three ways, what to do with it, and how fast it sells. */
  function matBody(x) {
    var t = [], u = [], v = function (n) { return n == null || n <= 0 ? '–' : money(Math.round(n)); };
    if (x.act === 'craft') t.push('Make ' + rxBtn(x.craft.rid) + (x.craft.vend ? esc(' and sell it to a vendor') : '') + '.');
    else if (x.act === 'sell' && x.craft && x.craft.per > x.sell) u.push(esc('Making ') + rxBtn(x.craft.rid) + esc(' gains only ' + money(Math.max(1, Math.round(x.craft.per - x.sell))) + ' each, so just sell them.'));
    else if (x.craft && x.craft.per > 0) u.push(esc('Best craft: ') + rxBtn(x.craft.rid) + '.');
    if (x.act === 'vendor') t.push(esc('A vendor beats the Auction House today.'));
    if (x.hot) t.push(esc('High today, so sell now.'));
    if (x.wait) t.push(esc('If you can wait, list at ') + '<b>' + money(x.wait) + '</b>' + esc(': it reached that on most of the last seven days.'));
    if (x.better) u.push(esc('Worth more once you learn ') + rxBtn(x.better.rid) + esc(' (' + money(Math.round(x.better.per)) + ' each).'));
    var s = sales(x.id);
    if (s) u.push(esc(cap(s)) + '.');
    return LOOK.bars([['Sell', x.sell, v(x.sell), x.act === 'sell'], ['Craft', x.craft ? x.craft.per : 0, v(x.craft && x.craft.per), x.act === 'craft'], ['Vendor', x.vendor, v(x.vendor), x.act === 'vendor']]) + p(t.join(' ')) + note(u.join(' '));
  }
  function matRow(x) {
    return row(esc(nm(x.id)), chip(x.act) + ' <b>' + money(Math.round(x.best)) + '</b>', matBody(x) + '<p><button type="button" class="linkish" data-item="' + x.id + '">Price chart</button></p>', { ses: 'm-' + x.id, attr: 'data-mat="' + x.id + '"' });
  }
  /* Something you can make: its reagents at what you'd get for them (yours) or what they cost (bought). */
  function makeOf(rid) {
    var r = M.RX[rid], e = M.rxEval(rid), n = now(r[2]);
    if (!n || !e) return null;
    var cost = e.miss ? null : e.herbs + e.other, s = M.safeNet(r[2]), v = M.SELL[r[2]] || 0, d = perDay(r[2]);
    return { rid: rid, id: r[2], y: r[3], cost: cost, profit: e.profit, sell: s, vendor: v, day: d, spike: e.spike, state: M.rxState(rid),
      make: e.profit != null && e.profit >= Math.max(5, cost * 0.1) && (d == null || d >= 5 || v >= (s || 0)), vend: v >= (s || 0) };
  }
  /* What to know about making one: advice first, then the sums, then how to learn it. */
  function makeBody(x) {
    var r = M.RX[x.rid], t = [], u = [], sell = M.sellNet(x.id), ev = M.rxEval(x.rid), batch = x.day != null && !x.vend ? Math.max(1, Math.round(x.day / 2 / x.y)) : 0;
    if (x.make && x.state === 'later') t.push(esc('You can learn it at ' + M.RXP[r[1]] + ' ' + r[5] + '.'));
    if (x.make && x.vend) t.push('Sell them to a vendor.');
    if (x.make && batch && batch < 60) t.push(esc('Make no more than ' + n0(batch) + ' at a time: that’s half a day’s sales.'));
    if (!x.make && x.cost != null) t.push(esc(x.day != null && x.day < 5 && !x.vend ? 'Hardly anyone buys it.' : 'The ' + (herbTab() ? 'herbs' : 'materials') + ' are worth more on their own.'));
    if (x.state === 'known') u.push(esc('Already have some? ' + (x.vend ? 'A vendor pays the most, ' + money(x.vendor) + ' each.' : 'Sell them: ' + money(Math.round(sell)) + ' each now, against ' + (x.vendor ? money(x.vendor) + ' from a vendor.' : 'nothing from a vendor.'))));
    return p(t.join(' ')) + (ev ? M.rxBody(x.rid, ev) : p('No price today.')) + note(u.join(' ')) + (x.state === 'known' ? '' : '<h4>How to learn it</h4>' + p(esc(M.learnText(x.rid, true, x.make ? Math.round(x.profit) : 0))));
  }
  function gainText(x) { return x.profit == null ? 'No price' : x.make ? '<b class="up">+' + money(Math.round(x.profit)) + '</b>' : x.day != null && x.day < 5 && !x.vend && x.profit > 0 ? 'Hardly sells' : (x.profit < 0 ? '−' : '+') + money(Math.abs(Math.round(x.profit))); }
  function makeRow(x) {
    var r = M.RX[x.rid];
    return row(esc(r[0]) + (x.y > 1 ? ' ×' + x.y : ''), gainText(x), '', { ses: 'rx-' + x.rid, attr: 'data-rx="' + x.rid + '"' });
  }
  /* A craft's line is filled in when you open it. */
  sPanel.addEventListener('toggle', function (e) {
    var d = e.target, b = d && d.open && d.hasAttribute('data-rx') ? d.querySelector('.row-body') : null, m;
    if (!b || b.firstChild) return;
    m = makeOf(d.getAttribute('data-rx'));
    b.innerHTML = m ? makeBody(m) : p('No price today.');
  }, true);
  var sAll = !!store.get('wowf-skall', false);
  function names(l, n) { return M.listAnd(l.slice(0, n || 3).map(function (x) { return nm(x.id); }).concat(l.length > (n || 3) ? [(l.length - (n || 3)) + ' more'] : [])); }
  function renderStock() {
    var tab = $('tab-stock'), crumb = tabName();
    if (tab && tab.textContent !== crumb) tab.innerHTML = esc(crumb).replace(/ &amp; .*/, '<span class="tab-x">$&</span>');  /* just the first word on a phone */
    if (!M.isLoaded() || !M.latest()) { topBox.innerHTML = '<h1>' + esc(crumb) + '</h1><p class="lede">' + (M.isLoaded() ? 'Prices couldn’t load. Try opening the page again later.' : 'Waiting for prices…') + '</p>'; sBox.innerHTML = ''; LOOK.scene($('sk-scene'), { kind: 'low' }); return; }
    var word = herbTab() ? 'herb' : 'material', words = word + 's', mp = M.myProfs();
    var rows = Object.keys(M.myMats()).map(Number).map(useOf).filter(function (x) { return x.act !== 'none'; }).sort(function (a, b) { return b.best - a.best; });
    var made = Object.keys(M.RX).filter(function (rid) { var r = M.RX[rid]; return mp.indexOf(r[1]) >= 0 && (M.rxState(rid) !== 'later' || r[5] <= M.curFor(r[1]) + 25); }).map(makeOf).filter(Boolean);
    made.sort(function (a, b) { return (b.profit == null ? -1e9 : b.profit) - (a.profit == null ? -1e9 : a.profit); });
    var of = function (st, yes) { return made.filter(function (x) { return x.state === st && x.make === yes; }); };
    var go = of('known', true), learn = of('learn', true), soon = of('later', true), no = made.filter(function (x) { return !x.make && x.state !== 'later'; });

    /* The answer: how many to sell and how many to craft with, and what to do today */
    var by = function (a) { return rows.filter(function (x) { return x.act === a; }); }, sell = by('sell'), craft = by('craft'), vend = by('vendor'), hot = sell.filter(function (x) { return x.hot; }), wait = sell.filter(function (x) { return x.wait && !x.hot; });
    var z = M.hasProf('Herbalism') ? M.bestZone() : null, ch = M.changes(), hs = [], ls = [], fs = [], many = function (l) { return l.length + ' ' + (l.length === 1 ? word : words); };
    if (sell.length) hs.push(sell.length === rows.length ? 'sell all ' + many(sell) : 'sell ' + many(sell));
    if (craft.length) hs.push(hs.length ? 'craft with ' + craft.length : 'craft with ' + many(craft));
    if (vend.length) hs.push(hs.length ? 'vendor ' + vend.length : 'vendor ' + many(vend));
    if (hot.length) ls.push('Sell ' + names(hot, 2) + ' today: ' + (hot.length > 1 ? 'they’re well above their usual price' : 'it’s ' + Math.round((hot[0].n.price / M.usual(hot[0].id) - 1) * 100) + '% above its usual price') + '.');
    if (wait.length) ls.push((hot.length ? 'Hold ' : 'List ') + names(wait, 3) + (hot.length ? ', or list ' + (wait.length > 1 ? 'them' : 'it') + ' higher.' : ' above today’s price: ' + (wait.length > 1 ? 'they usually reach' : 'it usually reaches') + ' more.'));
    if (!ls.length) ls.push('The best use of everything you ' + (herbTab() ? 'pick and brew' : 'gather and make') + ' at today’s prices.');
    if (go.length) fs.push(['+' + money(Math.round(go[0].profit)), esc('A craft from ' + M.RX[go[0].rid][0] + ', your best')]);
    if (learn.length) fs.push(['+' + money(Math.round(learn[0].profit)), esc('A craft if you learn ' + M.RX[learn[0].rid][0])]);
    if (z && z.perNode != null) fs.push([money(z.perNode), esc('A herb in ' + z.z[1] + ', the best picking for you. ') + '<button type="button" class="linkish" data-goto="herbs">All zones</button>']);
    topBox.innerHTML = '<h1>' + esc(rows.length ? cap(M.listAnd(hs)) : 'Nothing to sell yet') + '</h1><p class="lede">' + esc(rows.length ? ls.join(' ') : 'None of your ' + words + ' has a price right now.') + '</p>';
    LOOK.scene($('sk-scene'), rows.length ? { kind: 'peaks', items: rows.slice(0, 8).map(function (x) { return { n: nm(x.id), v: x.best, t: money(Math.round(x.best)), a: x.act, w: ACT[x.act], go: x.id }; }),
      label: 'Your dearest ' + words + ', each: ' + rows.slice(0, 5).map(function (x) { return nm(x.id) + ' ' + money(Math.round(x.best)) + ', ' + ACT[x.act].toLowerCase(); }).join('; ') + '.' } : { kind: 'low' });

    /* The lists */
    function group(key, title, l) { return l.length ? row(esc(title), '' + l.length, '<div class="sub">' + l.map(makeRow).join('') + '</div>', { keep: key, h: 3 }) : ''; }
    var top = sAll ? rows : rows.slice(0, 8), moves = ch && ch.moves.length ? '<div class="also">' + note(esc('Since ' + M.when(ch.at) + ': ' + M.listAnd(ch.moves.slice(0, 3).map(function (m) { return nm(m.id) + (m.c > 0 ? ' up ' : ' down ') + Math.round(Math.abs(m.c) * 100) + '%'; })) + '.')) + '</div>' : '';
    var h = LOOK.facts(fs) + moves + (rows.length ? '<div class="split gap"><div class="stack"><h2>' + esc('Your ' + words) + '</h2>' + note(esc('The best use of each, at ' + M.when(M.pricesAt()) + '’s prices.')) + '</div><div class="stack">' + LOOK.lines(top.map(matRow)) +
      (rows.length > 8 ? '<p><button type="button" class="btn quiet" id="sk-all" aria-expanded="' + sAll + '">' + (sAll ? 'Show the top 8' : 'Show all ' + rows.length) + '</button></p>' : '') + '</div></div>' : '');
    h += '<div class="split gap"><div class="stack"><h2>Worth making</h2>' + note(esc('Profit on top of what the ' + words + ' would sell for.')) + '</div><div class="stack">' +
      LOOK.lines(go.length ? go.slice(0, 5).map(makeRow) : ['<div class="plainrow">' + esc('Nothing you know is worth making today: sell the ' + words + ' instead.') + '</div>']) +
      LOOK.lines([group('sk-go', 'More worth making', go.slice(5)), group('sk-learn', 'Worth learning now', learn), group('sk-soon', 'Coming up within 25 skill', soon), group('sk-no', 'Not worth making today', no),
        LOOK.go('Level your professions', 'The cheapest way', 'data-goto="skillup"')]) + '</div></div>';
    LOOK.fill(sBox, h);
    renderLookup();
  }

  /* ---------- Look something up: a material's price and best use, or a recipe's sums ---------- */
  var luIn = $('lu-q'), luOut = $('lu-out'), LU = [];
  function luFill() {
    var ids = {}, w = herbTab() && !M.hasProf('Tailoring') && !M.hasProf('Enchanting'), out = [];
    function add(id) { if (M.NAMES[id] && !ids[id]) { ids[id] = 1; out.push({ id: +id, n: nm(id) }); } }
    if (M.hasProf('Herbalism')) Object.keys(M.HERB).sort(function (a, b) { return M.HERB[a] - M.HERB[b]; }).forEach(add);
    if (M.hasProf('Tailoring')) M.CLOTH.forEach(function (c) { add(c[0]); });
    if (M.hasProf('Enchanting')) M.DE.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (d) { add(d[0]); });
    Object.keys(M.RX).forEach(function (rid) { if (M.myProfs().indexOf(M.RX[rid][1]) >= 0) out.push({ rid: rid, n: M.RX[rid][0] }); });
    if (out.length === LU.length) return;
    LU = out;
    $('lu-list').innerHTML = LU.map(function (x) { return '<option value="' + esc(x.n) + '"></option>'; }).join('');
    $('lu-label').textContent = w ? 'Look up a herb or a recipe' : 'Look up a material or a recipe';
    luIn.placeholder = w ? 'Look up a herb or recipe' : 'Look up a material or recipe';
  }
  /* An exact name; with loose, the shortest name that starts with (or holds) what was typed. */
  function luFind(q, loose) {
    q = String(q || '').trim().toLowerCase();
    if (!q) return null;
    var l = LU.map(function (x) { return { x: x, at: x.n.toLowerCase() === q ? -1 : x.n.toLowerCase().indexOf(q) }; }).filter(function (o) { return o.at === -1 && o.x.n.toLowerCase() === q || (loose && o.at >= 0); });
    l.sort(function (a, b) { return Math.min(a.at, 1) - Math.min(b.at, 1) || a.x.n.length - b.x.n.length; });
    return l.length ? l[0].x : null;
  }
  function luCraft(u, id, how) {
    var r = M.RX[u.rid], rt = M.rateText(r[2]), use = ' It uses ' + u.n + ' ' + nm(id) + (r[3] > 1 ? ' and makes ' + r[3] : '') + '.';
    return rxBtn(u.rid) + ': ' + M.netHtml(u.e.profit, 'its reagents') + '.' + esc(use + (rt ? ' It ' + rt + '.' : '')) + (how ? ' ' + esc(M.learnText(u.rid, id, u.e.profit)) : '');
  }
  function renderLookup() {
    luFill();
    var q = luIn.value, x = luFind(q, true), h = '';
    if (!q.trim()) { luOut.innerHTML = ''; return; }
    if (!x) { luOut.innerHTML = '<div class="lu-card">' + p(esc('Nothing of yours matches “' + q.trim() + '”. For any other item, use the price chart on Trader.')) + '</div>'; return; }
    if (x.rid) {
      var m = makeOf(x.rid), st = M.rxState(x.rid);
      luOut.innerHTML = '<div class="lu-card" data-lurx="' + x.rid + '"><div class="alt"><h3>' + esc(x.n) + '</h3><span>' + (m ? gainText(m) : '') + '</span></div>' + (m ? makeBody(m) : p('Nobody is selling it today, so there’s no price to go on.') + (st === 'known' ? '' : note(esc(M.learnText(x.rid, null, 0))))) + '</div>';
      return;
    }
    var id = x.id, n = now(id), pos = M.pos(id), one = M.makeWord(true), u = M.herbUses(id), k = u.known, l = u.learn, best = l && (!k || l.e.profit > k.e.profit) ? l : k, b = n ? useOf(id) : null;
    h = '<div class="lu-card" data-lumat="' + id + '"><div class="alt"><h3>' + esc(x.n) + '</h3><span>' + (b ? chip(b.act) + ' <b>' + money(Math.round(b.best)) + '</b>' : '') + '</span></div>' + (b ? matBody(b) : p('None listed today.'));
    if (n) h += note(esc('One costs ' + money(n.price) + ' to buy. ') + (pos ? M.posHtml(pos) + '. ' : '') + '<button type="button" class="linkish" data-item="' + id + '">Price chart</button>') + M.dayLine(id);
    h += '<details class="more" data-keep="lu-uses"><summary>' + esc('Every way to use it') + '</summary><div class="more-body"><dl class="kv"><div><dt>' + esc('Best ' + one + ' today') + '</dt><dd>' + (!best ? esc('None you know or can learn uses it.') : luCraft(best, id, best === l) + (best === k ? esc(' You know it.') : '')) + '</dd></div>';
    if (best === l && k) h += '<div><dt>Best you know</dt><dd>' + luCraft(k, id) + '</dd></div>';
    h += '<div><dt>Within 25 skill</dt><dd>' + (u.soon ? luCraft(u.soon, id, u.soon.e.profit > 0) : esc('Nothing new uses it.')) + '</dd></div></dl></div></details></div>';
    LOOK.fill(luOut, h);
  }
  $('lu-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var x = luFind(luIn.value, true);
    if (x) luIn.value = x.n;
    renderLookup();
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();  /* put the phone's keyboard away */
  });
  luIn.addEventListener('input', function () { if (!luIn.value.trim() || luFind(luIn.value, false)) renderLookup(); });
  /* Open one recipe: its row in the lists, or the look-up when it isn't in them. */
  function openRecipe(rid) {
    if (!M.RX[rid]) return;
    var d = sBox.querySelector('[data-rx="' + rid + '"]');
    if (!d) { look(M.RX[rid][0]); return; }
    window.wowfGo('stock', d);
  }
  function look(name) { luIn.value = name; renderLookup(); window.wowfGo('stock', luOut.firstChild || luIn); }
  /* A tap on a peak opens that material's line. */
  $('sk-scene').addEventListener('click', function (e) {
    var g = e.target && e.target.closest ? e.target.closest('[data-go]') : null, d = g && sBox.querySelector('[data-mat="' + g.getAttribute('data-go') + '"]');
    if (d) window.wowfGo('stock', d);
  });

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
      var pr = o * r[3] - cost, units = Math.max(1, Math.min(40, Math.floor((d || 20) / 2 / r[3]))), sv = o <= (M.SELL[r[2]] || 0);  /* sv: a vendor pays as much as the Auction House */
      if (gold) units = Math.min(units, Math.floor(gold / cost));
      if (units >= 1 && pr / cost >= 0.15 && pr >= 25) out.push({ k: 'craft', id: r[2], rid: rid, sv: sv, buy: cost, sell: sv ? o : o / CUT, units: units, profit: pr * units, back: pr / cost, p: sv ? 0.95 : 0.85, day: d });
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
  /* How many one craft or conversion makes, so the cost and the profit can be told for each. */
  function makes(x) { return (x.k === 'craft' ? (M.RX[x.rid] || [])[3] : x.k === 'conv' && x.give) || 1; }
  /* A trade in a few words: under its name in the list, and as the headline for the first. */
  function short(x) {
    var a = money(Math.round(x.buy / makes(x))), b = money(Math.round(x.sell));
    if (x.sv) return 'Craft it for ' + a + ', a vendor pays ' + b;
    return { flip: 'Buy at ' + a + ', sell at ' + b, deal: 'Bargain: buy at ' + a + ', sell at ' + b, vend: 'Buy at ' + a + ', a vendor pays ' + b, shop: 'A vendor sells it for ' + a + ', sell at ' + b, craft: 'Craft it for ' + a + ', sell at ' + b, conv: 'Convert for ' + a + ' each, sell at ' + b }[x.k];
  }
  function head(x) {
    var a = money(Math.round(x.buy / makes(x))), b = money(Math.round(x.sell)), n = nm(x.id);
    if (x.sv) return 'Craft ' + n + ' for ' + a + ', sell to a vendor for ' + b;
    return { flip: 'Buy ' + n + ' at ' + a + ', sell at ' + b, deal: 'Grab ' + n + ' at ' + a + ', sell at ' + b, vend: 'Buy ' + n + ' at ' + a + ', sell to a vendor for ' + b, shop: 'Buy ' + n + ' from a vendor for ' + a + ', sell at ' + b, craft: 'Craft ' + n + ' for ' + a + ', sell at ' + b, conv: 'Convert to ' + n + ' for ' + a + ' each, sell at ' + b }[x.k];
  }
  function howTo(x) {
    var u = n0(x.units), one = x.units === 1;
    if (x.k === 'flip') return 'Buy ' + u + ' at about ' + money(Math.round(x.buy)) + ' each and list ' + (one ? 'it' : 'them') + ' at ' + money(x.sell) + '.';
    if (x.k === 'deal') return 'Buy ' + (one ? 'the one' : 'the ' + u) + ' listed at ' + money(x.buy) + ' and list ' + (one ? 'it' : 'them') + ' at about ' + money(Math.round(x.sell)) + '. Be quick: more than half of these are gone within the hour.';
    if (x.k === 'vend') return 'Buy ' + (one ? 'the one' : 'the ' + u) + ' listed at ' + money(x.buy) + ' and sell ' + (one ? 'it' : 'them') + ' to any vendor for ' + money(x.sell) + ' each. No waiting and no risk.';
    if (x.k === 'shop') return 'A vendor sells it for ' + money(x.buy) + '. Buy up to ' + u + ' and list them at ' + money(x.sell) + '.';
    if (x.k === 'craft') return 'Buy the reagents for ' + money(Math.round(x.buy)) + ' a craft, make ' + u + ', and sell ' + (makes(x) > 1 ? 'each ' : 'them ') + (x.sv ? 'to any vendor for ' : 'at about ') + money(Math.round(x.sell)) + '.';
    return 'Buy ' + n0(x.units * x.take) + ' ' + nm(x.from) + ' at about ' + money(Math.round(x.buy / x.take)) + ' each, turn ' + (x.take > 1 ? 'every three into one' : 'each into three') + ' ' + nm(x.id) + ' (use the item: no skill needed), and list ' + (x.give > 1 ? 'them' : 'those') + ' at ' + money(Math.round(x.sell)) + '.';
  }
  /* What a trade costs, how often ones like it worked, and how fast the item sells: [label, value] pairs. */
  function odds10(x) {
    var d = perDay(x.id), q = (now(x.id) || {}).qty, l = [['Return on ' + money(Math.round(x.buy * x.units)), '+' + Math.round(x.back * 100) + '%']];
    if (x.k === 'deal') l.push(['Still there an hour later', '4 in 10']);
    else if (x.k !== 'vend' && !x.sv) l.push(['Trades like it made money', Math.round(x.p * 10) + ' in 10']);
    if (x.r) l.push(['Full price within two days', Math.round(x.r * 10) + ' in 10']);
    if (d != null) l.push(['Sell a day', n0(d >= 100 ? Math.round(d / 10) * 10 : d)]);
    if (q != null) l.push(['Listed now', n0(q)]);
    return '<dl class="led">' + l.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function whyNow(x) { var n = M.note(x.id), s = x.k === 'flip' || x.k === 'deal' ? M.supplyText(x.id, -1, x.k === 'deal') : ''; return [n ? n.text : '', s].filter(Boolean).join(' '); }
  function whyFold(x, keep) { var w = whyNow(x); return w ? '<details class="more" ' + keep + '><summary>' + (/flip|deal|vend/.test(x.k) ? 'Why it’s cheap' : 'Why it’s at this price') + '</summary><div class="more-body">' + p(esc(w)) + '</div></details>' : ''; }
  function chartLink(x) { return '<p>' + (x.k === 'craft' ? rxBtn(x.rid).replace(/>[^<]*</, '>The sums<') + ' &nbsp; ' : '') + '<button type="button" class="linkish" data-item="' + x.id + '">Price chart</button></p>'; }
  function tradeRow(x) {
    return row(esc(nm(x.id)) + '<span class="slot">' + esc(short(x)) + '</span>', '<b class="up">+' + money(Math.round(x.profit)) + '</b>', p(esc(howTo(x))) + odds10(x) + whyFold(x, 'data-ses="tw-' + x.id + '"') + chartLink(x), { cls: 'fit', ses: 't-' + x.k + x.id, attr: 'data-trade="' + x.id + '"' });
  }
  /* UK hour now, for the best times to buy and sell. */
  function ukHour() { try { return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/London' }).format(new Date()) % 24; } catch (e) { return new Date().getHours(); } }
  function timeNow() {
    var h = ukHour();
    if (h >= 21) return '<b>Good time to buy.</b> Prices are usually lowest from 9pm to midnight.';
    if (h >= 8 && h < 13) return '<b>Good time to sell.</b> Prices are usually highest from 8am to 1pm.';
    if (h < 8) return '<b>Good time to list.</b> Prices climb from now to a peak between 8am and 1pm.';
    return '<b>Prices drift down this afternoon.</b> Buy after 9pm, and sell in the morning.';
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
  /* The chart for the first trade: the item's last week, a bar a day, with today's cost, the price to sell at and the profit. */
  function figure(x) {
    var d = x ? M.spanDays(x.id).slice(-8) : [];  /* the week the target price comes from, and today */
    if (!x || d.length < 4) return null;
    var full = d.slice(0, -1), n = full.length, hit = full.filter(function (q) { return q.hi >= x.sell; }).length, one = d.every(function (q) { return q.lo === q.hi; }), vend = x.k === 'vend' || x.sv, buy = x.buy / makes(x);
    var a = money(Math.round(buy)), b = money(Math.round(x.sell)), each = '+' + money(Math.round(x.profit / x.units / makes(x)));
    /* A spike would flatten the rest, so the scale stops a little over the selling price. */
    var lo = Math.min.apply(null, d.map(function (q) { return q.lo; }).concat([buy, x.sell])), hi = Math.max.apply(null, d.map(function (q) { return q.hi; }).concat([x.sell])), top = Math.min(hi, x.sell + Math.max(x.sell - lo, x.sell * 0.2) * 0.62);
    return {
      title: vend ? 'A vendor pays ' + b + ' on any day' : hit === n ? 'It reached ' + b + ' on every one of the last ' + n + ' days' : hit ? 'It reached ' + b + ' on ' + hit + ' of the last ' + n + ' days' : d[n].hi >= x.sell ? 'Today is the first time in a week it’s reached ' + b : 'It hasn’t reached ' + b + ' in the last ' + n + ' days',
      key: (one ? 'Each dot is a day’s price.' : 'Each bar is a day, from its lowest price to its highest.') + (hi > top ? ' A pointed one went higher still.' : ''),
      kind: 'trade', days: d.map(function (q, i) { return [q.lo, q.hi, i === d.length - 1 ? 'Today' : M.dayLabel(q.d).slice(0, 3)]; }), top: top, one: one, plain: vend, buy: buy, sell: x.sell, money: money,
      now: [{ craft: 'Make at', conv: 'Convert at' }[x.k] || 'Buy at', a], list: [vend ? 'Vendor pays' : 'Sell at', b], gain: [each, vend ? 'each, with no cut' : 'each, after the 5% cut', vend ? 'each' : 'after the cut'],
      say: function (i) { var q = d[i]; return '<b>' + esc(M.dayLabel(q.d)) + '</b><br>' + (q.lo === q.hi ? money(q.hi) : money(q.lo) + ' to ' + money(q.hi)); },
      label: nm(x.id) + ': its lowest and highest price on each of the last ' + n + ' days, and today. ' + (vend ? 'It costs ' + a + ', and a vendor pays ' + b : 'It costs ' + a + ' now, to sell at ' + b) + ': ' + each.slice(1) + ' profit on each one' + (vend ? '.' : ' after the Auction House’s cut.')
    };
  }
  function drawTrade(f) { LOOK.scene($('tr-scene'), f || { kind: 'low' }); }
  /* When these prices are from, and when to look again. */
  function fresh() {
    var t = M.pricesAt(), next = M.nextPrices(), five = 5 * 6e4;
    return t == null ? '' : 'Updated ' + M.when(t) + '. ' + (Date.now() - next > 15 * 6e4 ? 'The next update is late.' : 'Next update about ' + M.when(Math.round(next / five) * five) + '.');
  }
  setInterval(function () { var e = $('tr-at'); if (e && e.textContent !== fresh()) e.textContent = fresh(); }, 6e4);
  function renderTrade() {
    var up = $('tr-top'), mBar = $('tr-market');
    if (!M.isLoaded() || !M.latest()) { up.innerHTML = '<h1>Trader</h1><p class="lede">' + (M.isLoaded() ? 'Prices couldn’t load. Try opening the page again later.' : 'Waiting for prices…') + '</p>'; drawTrade(null); return; }
    var list = trades(gold), x = list[0], fig = figure(x), rest = (tAll ? list.slice(0, 30) : list.slice(0, 6)).slice(1), mk = markets(), at = M.pricesAt(), old = Date.now() - at > 2.5 * 36e5;
    up.innerHTML = x ? '<h1>' + esc(head(x)) + '</h1><p class="lede">' + esc(x.k === 'flip' ? 'Buy ' + n0(x.units) + ' for ' + money(Math.round(x.buy * x.units)) + ' and list ' + (x.units === 1 ? 'it' : 'them all') + '. ' + Math.round(x.r * 10) + '\u00a0in\u00a010 trades like this got the full price within two days.' : howTo(x)) + '</p>' :
      '<h1>Nothing worth trading right now</h1><p class="lede">' + esc(gold < 5000 ? 'Nothing pays with that much money. Try a little more, or sell what you’ve picked first.' : 'Nothing passes the tests. That’s normal in the morning, when prices are high: look again after 9pm.') + '</p>';
    up.innerHTML += '<p class="note" id="tr-at">' + esc(fresh()) + '</p>';
    if (fig) up.innerHTML += '<div class="fig"><p><b>' + esc(fig.title) + '</b></p><p class="note">' + esc(fig.key) + '</p></div>';
    drawTrade(fig);
    var h = '', d = x ? perDay(x.id) : null;
    if (x) {
      h += LOOK.facts([['+' + money(Math.round(x.profit)), esc((x.k === 'vend' || x.sv ? 'Profit on ' : 'Profit after the 5% cut, on ') + money(Math.round(x.buy * x.units)))], x.k === 'vend' || x.sv ? ['No risk', 'A vendor always buys'] : x.k === 'deal' ? ['4 in 10', 'Are still there an hour later'] : [Math.round(x.p * 10) + ' in 10', 'Trades like this made money'], d != null ? [n0(d >= 100 ? Math.round(d / 10) * 10 : d), esc('Sell a day, with ' + n0((now(x.id) || {}).qty || 0) + ' listed')] : null].filter(Boolean));
      h += '<div class="also"><p>' + (old ? '<b>Check these in game first.</b> The prices are from ' + esc(M.when(at)) + '.' : timeNow()) + '</p>' + whyFold(x, 'data-keep="t-why"') + chartLink(x) + '</div>';
    }
    if (rest.length) h += '<div class="split gap"><div class="stack"><h2>More trades</h2>' + note(esc('The order weighs profit against how often trades like it worked.')) + '</div><div class="stack">' + LOOK.lines(rest.map(tradeRow)) +
      (list.length > 6 ? '<p><button type="button" class="btn quiet" id="tr-all" aria-expanded="' + tAll + '">' + (tAll ? 'Show the best 6' : 'Show ' + Math.min(30, list.length)) + '</button></p>' : '') + '</div></div>';
    LOOK.fill(tBox, h);
    var mv = M.bigMoves().slice(0, 12), big = Math.max.apply(null, mk.map(function (m) { return Math.abs(m.med); }).concat([0.15]));
    LOOK.fill(mBar, '<h2>The market today</h2>' + note('Against each item’s usual price over the last seven days.') + LOOK.lines(mk.map(function (m) {
      return row('<span class="move"><span>' + esc(m.n) + '</span><span class="move-bar" aria-hidden="true">' + (Math.abs(m.med) >= 0.005 ? '<i class="' + (m.med > 0 ? 'u' : 'd') + '" style="--v:' + (Math.abs(m.med) / big).toFixed(3) + '"></i>' : '') + '</span><b>' + pc(m.med) + '</b></span>', '',
        '<dl class="led"><div><dt>Dearest: ' + btn(m.hi.id) + '</dt><dd>' + pc(m.hi.c) + '</dd></div><div><dt>Cheapest: ' + btn(m.lo.id) + '</dt><dd>' + pc(m.lo.c) + '</dd></div></dl>', { ses: 'mk-' + m.n, cls: 'mkt' });
    }).concat([mv.length ? row('Big moves, and why', '' + mv.length, note('Items 40% or more from their usual price today, with ten or more listed.') + '<div class="sub">' + mv.map(function (q) {
      return row(esc(nm(q.id)), '<b class="' + (q.a.c.pct > 0 ? 'up' : 'down') + '">' + pc(q.a.c.pct) + '</b>', p(esc(money(q.a.n.price) + ', usually ' + money(q.a.c.base) + '.')) + M.whyHtml(q.id, q.a.c.pct) + '<p><button type="button" class="linkish" data-item="' + q.id + '">Price chart</button></p>', { ses: 'mv-' + q.id });
    }).join('') + '</div>', { keep: 'tr-moves', h: 3 }) : ''])));
  }
  function renderMore() {
    function kv(l) { return '<dl class="kv">' + l.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
    function dots(l) { return '<ul class="dots">' + l.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }
    var h = '<div class="split"><h2>Good to know</h2>' + LOOK.lines([
      row('When to trade', 'Buy late, sell early', kv([['Buy', '9pm to midnight, UK time: about 6% under the day’s average, and 8% under for herbs. Weekends are about 5% cheaper too.'], ['Sell', '8am to 1pm: about 5% over the day’s average, and 7% over for herbs. Wednesdays and Thursdays are 3 to 4% dearer. Playing late? List for 24 hours before you log off, so it’s up through the morning.'],
        ['Price', 'Match the cheapest rather than undercutting. The newest listing at a price sells first.'], ['How many', 'No more than half a day’s sales of one item, or you push the price down yourself.'], ['Sell into spikes', 'Something 30% or more over its usual price usually fell 14 to 40% within three days.']]), { keep: 'tr-when', h: 3 }),
      row('How the Auction House works', '', dots([
      'There are no realms: your market is every Horde player on the Normal ruleset in Europe, so a fair price sells within hours.',
      'Buyers take any amount from any seller, so splitting stacks doesn’t help.',
      'Auctions run for 2, 8 or 24 hours. The deposit is a share of what a vendor pays, and you lose it if nothing sells: tiny for herbs and potions, but worth a short auction for gear.',
      'The house keeps 5% of each sale. Use your own faction’s house: the neutral one took 15% in Classic.',
      'Price green and blue items, Scarce herbs and Herb Seeds before you sell any to a vendor, and don’t wear an item you mean to sell: once worn it can’t be traded.',
      'Mister Graphed in Riverglades sells rare materials, Black Lotus and Arcane Crystal included, at fixed prices, which caps what they can fetch.',
      'Blizzard publishes its prices once an hour, and this page has them a few minutes later.',
      'The prices here are the average of the cheapest 20 listed. How fast things sell is worked out from what vanished between two hourly reads, so treat it as a rough guide.'
    ]), { keep: 'tr-ah', h: 3 }),
      row('How trades are picked', '8 in 10 made money', p(esc('Each selling price is one the item’s cheapest listing reached on most of the last seven days, not a guess. No trade uses more than half your money, so you can run at least two at once.')) + p(esc('I tested the rules on this page’s own hourly prices from 12 November to 23 December: 843 items, 927 reads.')) + dots([
      'Buy low, sell high: 3,681 trades with at least 15% to gain. 76% reached the selling price within two days and 81% made money, with a typical gain of 20%. The worst tenth lost 19% or more.',
      'It works best when less than half a day’s sales is listed (87% made money) and worst when more than three days’ is (65% or fewer). Bigger gains come off less often: at 60% or more, about half reached the full price.',
      'Bargains: 44% were still there an hour later. When they were, the price was back to usual within two days 78% of the time.',
      'Crafts: 85% made money when the product was counted at a price it reaches on most days, against 77% at the price of the moment.'
    ]) + note(esc('Those are past results on a young market, not a promise. A hotfix or a new patch can move a price overnight, which is why the notes on each trade matter. The last two weeks tested were weaker, with 73% making money, so the odds shown on each trade are marked down for it.')), { keep: 'tr-how', h: 3 })]) + '</div>';
    LOOK.fill(mBox, h);
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#sk-all,#tr-all') : null;
    if (!t) return;
    if (t.id === 'sk-all') { sAll = !sAll; store.set('wowf-skall', sAll); renderStock(); } else { tAll = !tAll; renderTrade(); }
    var b = $(t.id); if (b) b.focus({ preventScroll: true });
  });
  $('tr-gold').value = gold / 10000;
  $('tr-gold').addEventListener('change', function (e) {
    var v = parseFloat(e.target.value);
    gold = isFinite(v) && v >= 0 ? Math.round(v * 10000) : 50000;
    e.target.value = gold / 10000;
    store.set('wowf-gold', gold); e.target.blur(); renderTrade();
    try { document.dispatchEvent(new CustomEvent('wowf:gold')); } catch (err) {}
  });
  var soon = null;
  function later() { clearTimeout(soon); soon = setTimeout(function () { renderStock(); renderTrade(); }, 40); }
  ['wowf:prices', 'wowf:char-changed'].forEach(function (e) { document.addEventListener(e, later); });
  renderStock(); renderTrade(); renderMore();
  window.WOWF_TRADE = { trades: trades, figure: figure, useOf: useOf, makeOf: makeOf, odds: odds, openRecipe: openRecipe };
  window.WOWF_SEARCH = window.WOWF_SEARCH || [];
  window.WOWF_SEARCH.push(function () {
    luFill();
    return LU.map(function (x) {
      return x.rid ? { t: x.n, k: 'Recipe', s: M.RXP[M.RX[x.rid][1]] + ' ' + M.RX[x.rid][5] + (M.rxState(x.rid) === 'known' ? ', you know it' : ''), go: function () { openRecipe(x.rid); } }
        : { t: x.n, k: 'Best use', s: 'sell, craft or vendor', go: function () { look(x.n); } };
    });
  });
})();
