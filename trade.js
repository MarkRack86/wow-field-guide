/* Two of the main tabs, both worked out from the live prices market.js shares as window.WOWF_M:
   Herbs & potions ("Cloth & dust" for a tailor or enchanter): the best use of each material and of each thing you make, and
   a look-up for one herb or recipe.
   Trader: what to buy now to sell for more. (market.js draws its price chart.)
   The Trader's rules, and how often they made money, come from a back-test on this page's own hourly prices: see "The Trader's
   rules" in CLAUDE.md. */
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
    var r = M.RX[x.rid], t = [], u = [], sell = M.sellNet(x.id), ev = M.rxEval(x.rid), batch = x.day != null && !x.vend ? most(x.id, 'craft') : 0;
    if (x.make && x.state === 'later') t.push(esc('You can learn it at ' + M.RXP[r[1]] + ' ' + r[5] + '.'));
    if (x.make && x.vend) t.push('Sell them to a vendor.');
    if (x.make && batch && batch < 60) t.push(esc('List no more than ' + n0(batch) + ' at a time: that’s a fifth of a day’s sales.'));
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
    if (M.hasProf('Herbalism') && sell.length > hot.length && weekend()) ls.push('Keep ' + (hot.length ? 'the rest' : 'your herbs') + ' back if you can: they’re cheapest at the weekend, and have fetched about 25% more by Wednesday morning.');
    else if (wait.length) ls.push((hot.length ? 'Hold ' : 'List ') + names(wait, 3) + (hot.length ? ', or list ' + (wait.length > 1 ? 'them' : 'it') + ' higher.' : ' above today’s price: ' + (wait.length > 1 ? 'they usually reach' : 'it usually reaches') + ' more.'));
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
  /* The rules, and every figure quoted here, come from replaying this page's hourly prices from 11 Nov 2026 to 2 Jan 2027, with the
     deposits paid and no more sold than really sold at the price: see "The Trader's rules" in CLAUDE.md, and tools/backtest/.
     Each trade takes a tenth of the money (PARTS) and is listed for 24 hours. LOT: the most to list at once, as a share of a day's sales.
     DEP: the deposit for each length of auction, as a share of what a vendor pays. BAGS: as many as you'd want to carry, 20 stacks of 20. */
  var PARTS = 10, BAGS = 400, LOT = { flip: 0.1, deal: 0.1, conv: 0.1, craft: 0.2, shop: 0.2 }, DEP = { 2: 0.05, 8: 0.2, 24: 0.6 };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dep(id, h) { return (M.SELL[id] || 0) * DEP[h || 24]; }
  function about(d) { return n0(d >= 100 ? Math.round(d / 10) * 10 : d); }  /* a day's sales are an estimate, so they're rounded */
  function most(id, k) { var d = perDay(id); return d == null ? null : Math.max(1, Math.floor(d * LOT[k])); }
  /* How an item stands now: what's listed against a day's sales and its price against its usual one (both as logarithms), and what a
     vendor pays against its price. */
  function stand(id) {
    var n = now(id), d = perDay(id), u = M.usual(id);
    return n && n.price && d ? { p: n.price, s: Math.log(clamp((n.qty || 0) / d, 0.05, 30)), r: u ? Math.log(clamp(n.price / u, 0.3, 3)) : 0, v: Math.min(1, (M.SELL[id] || 0) / n.price) } : null;
  }
  /* The share of a small stack that sells at a price within 2, 8, 24 or 72 hours (72: listed again each day). The numbers come from
     tools/backtest/fit.py, and go with the terms in the sum below. */
  var SOLD = { 2: [-1.55, -6.35, 0.22, 4.3, -0.35, -0.65, 0.55, -0.06], 8: [-0.39, -6.33, 1.63, 3.46, -0.46, -0.71, 0.76, -0.31], 24: [0.4, -4.48, 1.04, 1.86, -0.45, -0.63, 1.03, 0], 72: [1.49, -3.11, -0.2, 1.36, -0.33, -0.37, 1.63, 0] };
  function sold(id, price, h) {
    var q = stand(id), b = SOLD[h], e = ukNow().h, x;
    if (!q) return null;
    x = Math.max(0, Math.log(price / q.p));  /* how far today's price has to rise */
    return 1 / (1 + Math.exp(-(b[0] + b[1] * x + b[2] * Math.max(0, x - 0.1) + b[3] * Math.max(0, x - 0.35) + b[4] * q.s + b[5] * q.r + b[6] * q.v + (e >= 18 || e < 1 ? b[7] : 0))));
  }
  /* How often buying low to sell high made money (also from fit.py); the other kinds did about the same whatever the item. */
  function made(id, price) { var q = stand(id); return q ? 1 / (1 + Math.exp(-(1.06 + 0.25 * Math.max(0, Math.log(price / q.p)) - 0.31 * q.s + 1.34 * q.r))) : 0.6; }
  var WON = { vend: 1, shop: 0.88, craft: 0.91, conv: 0.67, deal: 0.79 };
  /* How much of its promised profit each kind keeps, once what doesn't sell is counted: a little under what the test measured, which had no
     rivals. A flip's goes up with made(), and a bargain's counts the ones gone before you get there. The list is ranked by what's kept after
     the deposit is taken off the profit, because that's what you lose if it doesn't sell. */
  var KEEP = { vend: 0.95, shop: 0.75, craft: 0.6, conv: 0.4, deal: 0.25, flip: 0.44 };
  var PAIRS = [[10938, 10939, 'Magic Essence'], [10998, 11082, 'Astral Essence'], [11134, 11135, 'Mystic Essence'], [11174, 11175, 'Nether Essence'], [16202, 16203, 'Eternal Essence']];
  function trades(all) {
    /* A tenth of your money in each, but at least 50s while that's no more than half of it */
    var out = [], gold = all ? Math.max(all / PARTS, Math.min(all / 2, 5000)) : 0;
    /* How many to buy or make: what the money covers with the deposit set aside, up to the most to list at once */
    function count(id, k, cost, give) {
      var m = most(id, k), u = m == null ? 10 : Math.max(1, Math.floor(Math.min(m, BAGS) / (give || 1)));
      return gold ? Math.min(u, Math.floor(gold / (cost + dep(id) * (give || 1)))) : u;
    }
    function pays(id, each) { return dep(id) < each; }  /* a day's deposit is less than the profit on each one */
    M.tracked().forEach(function (id) {
      var n = now(id), g = M.range(id), d = perDay(id), vb = M.VBUY[id];
      if (!n) return;
      /* 1. Buy at today's price, sell at a price it reaches on most days. The cheapest 20, 100 and 500 cost more and more each. */
      if (g && d != null && d >= 100 && n.qty >= 20 && n.price >= 50 && (vb == null || vb > n.price)) {
        var net = g.target * CUT, b = M.book(id) || [], best = null;
        [[20, n.price], [100, b[0]], [500, b[1]]].forEach(function (t) {
          var u = t[1] ? Math.min(t[0], count(id, 'flip', t[1])) : 0, per = net - t[1];
          if (u >= 1 && per / t[1] >= 0.25 && pays(id, per) && (!best || per * u > best.per * best.u)) best = { u: u, c: t[1], per: per };
        });
        if (best) out.push({ k: 'flip', id: id, buy: best.c, sell: g.target, units: best.u, profit: best.per * best.u, back: best.per / best.c, p: made(id, g.target), day: d });
      }
      /* 2. Vendors pay more than the cheapest listings: no risk, so up to half the money */
      var v = M.SELL[id] || 0;
      if (v && n.min != null && v > n.min && n.nmin) {
        var u2 = all ? Math.min(n.nmin, Math.floor(all / 2 / n.min)) : n.nmin;
        if ((v - n.min) * u2 >= 50) out.push({ k: 'vend', id: id, buy: n.min, sell: v, units: u2, of: n.nmin, profit: (v - n.min) * u2, back: v / n.min - 1, p: WON.vend, day: d });
      }
      /* 3. A vendor sells it for less than it reaches on the Auction House */
      if (vb != null && g && d != null && d >= 20 && g.target * CUT / vb - 1 >= 0.25 && pays(id, g.target * CUT - vb)) {
        var u3 = count(id, 'shop', vb), p3 = g.target * CUT - vb;
        if (u3 >= 1 && p3 * u3 >= 100) out.push({ k: 'shop', id: id, buy: vb, sell: g.target, units: u3, profit: p3 * u3, back: p3 / vb, p: WON.shop, day: d });
      }
    });
    /* 4. A few listings far below the usual price */
    M.deals().forEach(function (x) {
      if (out.some(function (o) { return o.id === x.id && o.k === 'vend'; })) return;
      var g = M.range(x.id), s = g ? Math.min(g.target, x.u) : x.u, net = Math.max(s * CUT, M.SELL[x.id] || 0) - x.n.min, u = Math.min(x.units, most(x.id, 'deal') || 10, gold ? Math.floor(gold / (x.n.min + dep(x.id))) : x.units);
      if (u >= 1 && net * u >= 100 && pays(x.id, net)) out.push({ k: 'deal', id: x.id, buy: x.n.min, sell: s, units: u, of: x.units, profit: net * u, back: net / x.n.min, p: WON.deal, day: perDay(x.id) });
    });
    /* 5. Buy the reagents, make it, sell it */
    var mp = M.myProfs();
    Object.keys(M.RX).forEach(function (rid) {
      var r = M.RX[rid];
      if (mp.indexOf(r[1]) < 0 || M.rxState(rid) !== 'known') return;
      var cost = 0, miss = false, d = perDay(r[2]), o = M.safeOut(r[2]);
      r[4].forEach(function (x) { var c = M.unitCost(x[0], 1); if (c == null || (M.VBUY[x[0]] == null && M.thin(x[0]))) miss = true; else cost += c * x[1]; });
      if (miss || o == null || !cost || (d != null && d < 20 && o > (M.SELL[r[2]] || 0))) return;
      var pr = o * r[3] - cost, sv = o <= (M.SELL[r[2]] || 0), units = Math.min(40, sv ? (all ? Math.floor(all / 2 / cost) : 40) : count(r[2], 'craft', cost, r[3]));  /* sv: a vendor pays as much as the Auction House, so there's no risk */
      if (units >= 1 && pr / cost >= 0.2 && pr >= 25 && (sv || pays(r[2], pr / r[3]))) out.push({ k: 'craft', id: r[2], rid: rid, sv: sv, buy: cost, sell: sv ? o : o / CUT, units: units, profit: pr * units, back: pr / cost, p: sv ? WON.vend : WON.craft, day: d });
    });
    /* 6. Three lesser essences make a greater one, and back */
    PAIRS.forEach(function (p) {
      var lo = now(p[0]), hi = now(p[1]);
      if (!lo || !hi) return;
      [[p[0], p[1], 3, 1], [p[1], p[0], 1, 3]].forEach(function (w) {
        var c = now(w[0]).price * w[2], s = M.safeNet(w[1]), d = perDay(w[1]);
        if (s == null || !c || d == null || d < 20) return;
        var pr = s * w[3] - c, units = Math.min(30, count(w[1], 'conv', c, w[3]));
        if (units >= 1 && pr / c >= 0.15 && pr * units >= 100) out.push({ k: 'conv', id: w[1], from: w[0], take: w[2], give: w[3], buy: c, sell: s / CUT, units: units, profit: pr * units, back: pr / c, p: WON.conv, day: d });
      });
    });
    out.forEach(function (x) { var k = x.sv ? KEEP.vend : KEEP[x.k] * (x.k === 'flip' ? x.p : 1); x.kept = x.profit * k; x.score = (x.profit - deposit(x)) * k; });
    out.sort(function (a, b) { return b.score - a.score; });
    var seen = {};
    return out.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; });
  }
  /* How many one craft or conversion makes, so the cost and the profit can be told for each. */
  function makes(x) { return (x.k === 'craft' ? (M.RX[x.rid] || [])[3] : x.k === 'conv' && x.give) || 1; }
  function toVendor(x) { return x.k === 'vend' || !!x.sv; }
  function stack(x) { return x.units * makes(x); }  /* how many there are to list */
  function deposit(x, h) { var d = dep(x.id, h) * stack(x); return toVendor(x) ? 0 : Math.max(1, Math.round(d)); }
  /* A trade in a few words: under its name in the list, and as the headline for the first. */
  function short(x) {
    var a = money(Math.round(x.buy / makes(x))), b = money(Math.round(x.sell));
    if (x.sv) return 'Craft it for ' + a + ', a vendor pays ' + b;
    return { flip: 'Buy at ' + a + ', sell at ' + b, deal: 'Bargain: buy at ' + a + ', sell at ' + b, vend: 'Buy at ' + a + ', a vendor pays ' + b, shop: 'Vendor price ' + a + ', sell at ' + b, craft: 'Craft it for ' + a + ', sell at ' + b, conv: 'Convert for ' + a + ' each, sell at ' + b }[x.k];
  }
  function head(x) {
    var a = money(Math.round(x.buy / makes(x))), b = money(Math.round(x.sell)), n = nm(x.id);
    if (x.sv) return 'Craft ' + n + ' for ' + a + ', sell to a vendor for ' + b;
    return { flip: 'Buy ' + n + ' at ' + a + ', sell at ' + b, deal: 'Grab ' + n + ' at ' + a + ', sell at ' + b, vend: 'Buy ' + n + ' at ' + a + ', sell to a vendor for ' + b, shop: 'Buy ' + n + ' from a vendor for ' + a + ', sell at ' + b, craft: 'Craft ' + n + ' for ' + a + ', sell at ' + b, conv: 'Convert to ' + n + ' for ' + a + ' each, sell at ' + b }[x.k];
  }
  function howTo(x) {
    var u = n0(x.units), one = x.units === 1, it = one ? 'it' : 'them', sell = money(Math.round(x.sell)), some = x.of > x.units ? u + ' of the ' + n0(x.of) : one ? 'the one' : 'the ' + u;
    if (x.k === 'flip') return 'Buy ' + u + ' at about ' + money(Math.round(x.buy)) + ' each and list ' + it + ' at ' + sell + ' for 24 hours.';
    if (x.k === 'deal') return 'Buy ' + some + ' listed at ' + money(x.buy) + ' and list ' + it + ' at about ' + sell + ' for 24 hours. Be quick: more than half of these are gone within the hour.';
    if (x.k === 'vend') return 'Buy ' + some + ' listed at ' + money(x.buy) + ' and sell ' + it + ' to any vendor for ' + money(x.sell) + ' each. No waiting and no risk.';
    if (x.k === 'shop') return 'A vendor sells it for ' + money(x.buy) + '. Buy ' + u + ' and list ' + it + ' at ' + sell + ' for 24 hours.';
    if (x.k === 'craft') return 'Buy the reagents for ' + money(Math.round(x.buy)) + ' a craft, make ' + u + ', and ' + (x.sv ? 'sell ' + (makes(x) > 1 ? 'each' : it) + ' to any vendor for ' + sell : 'list ' + (stack(x) > 1 ? 'them' : 'it') + ' at about ' + sell + (makes(x) > 1 ? ' each' : '') + ' for 24 hours') + '.';
    return 'Buy ' + n0(x.units * x.take) + ' ' + nm(x.from) + ' at about ' + money(Math.round(x.buy / x.take)) + ' each, turn ' + (x.take > 1 ? 'every three into one' : 'each into three') + ' ' + nm(x.id) + ' (use the item: no skill needed), and list ' + (x.give > 1 ? 'them' : 'those') + ' at ' + sell + ' for 24 hours.';
  }
  function tenths(v) { return clamp(Math.round(v * 10), 1, 9) + ' in 10'; }
  function pct(v) { return Math.round(v * 100) + '%'; }
  function led(l) { return '<dl class="led">' + l.filter(Boolean).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>'; }
  /* What a trade costs, how often ones like it worked, and how fast the item sells. */
  function odds10(x) {
    var d = perDay(x.id), q = (now(x.id) || {}).qty, m = most(x.id, x.k), v = toVendor(x), a = v ? null : sold(x.id, x.sell, 24), b = v ? null : sold(x.id, x.sell, 72);
    return led([['Return on ' + money(Math.round(x.buy * x.units)), '+' + Math.round(x.back * 100) + '%'],
      x.k === 'deal' ? ['Still there an hour later', '4 in 10'] : null,
      v ? null : ['Trades like it made money', tenths(x.p)],
      a != null ? ['Sell at that price within a day', pct(a)] : null, a != null ? ['Within three days', pct(b)] : null,
      v ? null : ['Deposit for 24 hours', money(deposit(x))],
      v || m == null ? null : ['Most to list at once', n0(m)],
      d >= 1 ? ['Sold in a day', about(d)] : null, d >= 1 && q != null ? ['Listed now', n0(q)] : null]);
  }
  function whyNow(x) { var n = M.note(x.id), s = x.k === 'flip' || x.k === 'deal' ? M.supplyText(x.id, -1, x.k === 'deal') : ''; return [n ? n.text : '', s].filter(Boolean).join(' '); }
  function whyFold(x, keep) { var w = whyNow(x); return w ? '<details class="more" ' + keep + '><summary>' + (/flip|deal|vend/.test(x.k) ? 'Why it’s cheap' : 'Why it’s at this price') + '</summary><div class="more-body">' + p(esc(w)) + '</div></details>' : ''; }
  function chartLink(x) { return '<p>' + (x.k === 'craft' ? rxBtn(x.rid).replace(/>[^<]*</, '>The sums<') + ' &nbsp; ' : '') + '<button type="button" class="linkish" data-item="' + x.id + '">Price chart</button></p>'; }
  /* A trade's line. Its chart is drawn when it's opened. */
  function tradeRow(x) {
    return row(esc(nm(x.id)) + '<span class="slot">' + esc(short(x)) + '</span>', '<b class="up">+' + money(Math.round(x.profit)) + '</b>', p(esc(howTo(x))) + '<div class="week-fig"></div>' + odds10(x) + whyFold(x, 'data-ses="tw-' + x.id + '"') + chartLink(x), { cls: 'fit', ses: 't-' + x.k + x.id, attr: 'data-trade="' + x.id + '"' });
  }
  var LIST = [];
  function drawRow(d) {
    var x = LIST.filter(function (t) { return t.id === +d.getAttribute('data-trade'); })[0], box = d.querySelector('.week-fig'), f = x && box && !box.firstChild ? figure(x) : null;
    if (!f) return;
    box.innerHTML = '<div class="fig"><p><b>' + esc(f.title) + '</b></p><p class="note">' + esc(f.key) + '</p></div><div class="scene"></div>';
    LOOK.scene(box.lastChild, f);
  }
  tBox.addEventListener('toggle', function (e) { var d = e.target; if (d && d.open && d.hasAttribute('data-trade')) drawRow(d); }, true);

  /* ---------- How long to list, and how many ---------- */
  function lens(x) {
    var h = [2, 8, 24].map(function (t) { return [t, sold(x.id, x.sell, t)]; }), u = stack(x);
    if (h[0][1] == null) return '';
    return '<table class="tbl lens"><caption class="vh">' + esc('How long to list ' + nm(x.id)) + '</caption><thead><tr><th scope="col">Listed for</th><th scope="col" colspan="2">' + esc('Sell at ' + money(Math.round(x.sell))) + '</th><th scope="col">' + esc('Deposit on ' + n0(u)) + '</th></tr></thead><tbody>' + h.map(function (r) {
      return '<tr' + (r[0] === 24 ? ' class="on"' : '') + '><th scope="row">' + r[0] + ' hours</th><td class="len-b" aria-hidden="true"><i style="--v:' + r[1].toFixed(3) + '"></i></td><td>' + pct(r[1]) + '</td><td>' + esc(money(deposit(x, r[0]))) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  /* What buying low to sell high made, by a day's deposit against the profit on each one (down) and the length of the auction (across). */
  var LENS = [['Under a quarter', 23, 18, 12], ['A quarter to a half', 8, 6, 10], ['Half to all of it', 6, -4, 9], ['More than all of it', -8, -21, 4]];
  function lensTest() {
    return '<table class="tbl lens-t"><thead><tr><th scope="col">A day’s deposit, against the profit</th><th scope="col">24 hours</th><th scope="col">8 hours</th><th scope="col">2 hours</th></tr></thead><tbody>' + LENS.map(function (r) {
      return '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function (v) { return '<td>' + signed(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function signed(v) { return (v < 0 ? '−' : '+') + Math.abs(v) + '%'; }
  /* eg: the trade at the top goes to a vendor, so these two lines take the first one that doesn't as their example, by name. */
  function lensRow(x, eg) {
    var c = sold(x.id, x.sell, 72);
    if (c == null) return '';
    return row('How long to list', '<b>24 hours</b>', (eg ? p('For ' + btn(x.id) + ', for example:') : '') + lens(x) +
      p(esc('Every hour costs the same: a fortieth of what a vendor pays. You get the deposit back on each one that sells and lose it on the rest, so what matters is how many sell. A day gives the price time to get there. Two or eight hours mostly don’t.')) +
      p(esc('Not sold? List it again for another day, at that day’s selling price: about ' + pct(c) + ' sell within three days. After two or three, take the going price, because the money does more in a new trade.')) +
      p('<b>A massive deposit is a reason to pick another trade, not a shorter auction.</b> ' + esc('What buying low to sell high made in the test:')) + lensTest() +
      note(esc('So the list ranks trades with the deposit taken off the profit, and leaves out any where a day’s deposit is more than the profit.')), { keep: 'tr-lens', h: 3, id: 'tr-lens' });
  }
  /* What trades made, by how much of a day's sales was listed at once, for each kind: [percent of a day's sales, percent made]. */
  var SIZES = { flip: [[5, 21], [10, 17], [20, 9], [30, 2], [50, -6]], craft: [[5, 56], [10, 55], [20, 53], [30, 52], [50, 49]], shop: [[5, 60], [10, 56], [20, 47], [30, 41], [50, 33]] };
  function sizeRow(x, eg) {
    var m = most(x.id, x.k), d = perDay(x.id), s = SIZES[x.k] || SIZES.flip, big = Math.max.apply(null, s.map(function (q) { return q[1]; })), lot = Math.round(LOT[x.k] * 100);
    if (m == null) return '';
    return row('How many to list', '<b>' + (eg ? (lot === 20 ? 'A fifth' : 'A tenth') + ' of a day’s sales' : n0(m) + ' at most') + '</b>', p((eg ? 'For ' + btn(x.id) + ', that’s ' + n0(m) + ' at most: ' : 'That’s ') + esc((lot === 20 ? 'a fifth' : 'a tenth') + ' of the ' + about(d) + ' sold in a day. ' + (x.k === 'craft' ? 'Crafts cost so little that bigger stacks still paid in the test, but past a fifth you’d be a large part of the market, and no test can show what that does.' : 'Only so many people pay your price before it drops again, and the rest come back without their deposit.') + ' What ' + ({ craft: 'crafts', shop: 'vendor goods' }[x.k] || 'trades like it') + ' made, by how much of a day’s sales was listed at once:')) +
      LOOK.bars(s.map(function (q) { return [q[0] + '%', q[1] / big, signed(q[1]), q[0] === lot]; })) +
      note(esc('You hardly move the price itself: six hours after a big listing it was at most 2% lower than after a quiet hour.')), { keep: 'tr-size', h: 3, id: 'tr-size' });
  }

  /* ---------- The week in prices ---------- */
  /* Each two-hour stretch of the week, Monday first and from midnight UK time, against the seven days around it, in percent. From
     tools/backtest/week.py. Potions are left out: the first half of the days and the second didn't agree. */
  var WEEK = {all: [[-3,0,2,4,5,6,5,4,3,2,-1,-2],[-2,0,1,2,4,5,5,4,3,1,-1,-2],[-1,1,3,5,7,7,7,5,3,1,-2,-3],[-2,0,2,4,5,6,5,5,4,3,1,0],[0,1,2,4,4,4,2,1,0,-2,-5,-7],[-7,-6,-5,-3,-2,-2,-3,-4,-5,-6,-8,-8],[-7,-5,-4,-2,-1,-1,-2,-3,-4,-4,-5,-5]], herbs: [[-3,0,4,7,8,7,6,4,3,2,-2,-3],[-3,-1,1,3,7,9,10,8,6,3,0,-1],[1,4,7,11,13,15,14,10,6,2,-1,-2],[1,4,7,11,13,13,12,11,9,7,2,0],[0,0,1,4,5,2,-2,-5,-5,-7,-12,-15],[-15,-13,-11,-8,-7,-7,-8,-11,-12,-12,-14,-15],[-12,-9,-6,-4,-1,-1,-2,-3,-2,-2,-4,-5]], cloth: [[-2,0,2,5,8,7,6,4,1,-2,-5,-6],[-4,-1,1,3,4,4,2,1,-1,-3,-4,-3],[-1,1,2,4,6,5,4,3,2,0,-3,-4],[-2,0,2,4,5,5,4,2,0,-3,-4,-3],[-2,1,3,5,5,5,4,4,2,-2,-7,-7],[-4,-2,0,1,3,4,2,-1,-3,-5,-6,-7],[-6,-3,0,1,1,0,-1,-2,-4,-6,-7,-4]], dust: [[-1,-1,-2,-2,0,2,4,5,4,3,1,0],[-1,-2,-3,-3,-3,-2,-2,0,1,1,1,0],[-1,-1,-1,-1,0,1,2,1,0,0,1,0],[0,0,0,1,1,2,3,5,5,5,4,2],[0,-1,-2,-2,-2,-2,0,1,1,1,0,-2],[-4,-4,-4,-4,-3,-2,0,1,1,1,1,1],[0,-1,-2,-1,0,1,2,1,1,1,0,-1]]};
  var KINDS = [['all', 'All', 'Prices'], ['herbs', 'Herbs', 'Herbs'], ['cloth', 'Cloth', 'Cloth'], ['dust', 'Dust', 'Dust, essences and shards']];
  var DAYN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function kindOf(id) {
    if (M.HERB[id] != null) return 'herbs';
    if (M.CLOTH.some(function (c) { return c[0] === +id; })) return 'cloth';
    return M.DE.some(function (d) { return d[0] === +id; }) ? 'dust' : 'all';
  }
  /* The day (Monday is 0) and the hour in the UK. */
  function ukNow() {
    var o = {}, t = new Date();
    try { new Intl.DateTimeFormat('en-GB', { weekday: 'short', hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/London' }).formatToParts(t).forEach(function (q) { o[q.type] = q.value; }); return { d: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday), h: +o.hour % 24 }; } catch (e) { return { d: (t.getDay() + 6) % 7, h: t.getHours() }; }
  }
  /* Friday night to the small hours of Sunday, when herbs are at their cheapest. */
  function weekend() { var t = ukNow(); return t.d === 4 && t.h >= 20 || t.d === 5 || t.d === 6 && t.h < 6; }
  function clock(h) { h = h % 24; return h === 0 ? 'midnight' : h === 12 ? 'noon' : (h % 12) + (h < 12 ? 'am' : 'pm'); }
  function stretch(i) { return clock(i * 2) + ' to ' + clock(i * 2 + 2); }
  /* The best stretch to buy in the next day and to sell in the next five, from now on. */
  function ahead(k) {
    var w = WEEK[k], t = ukNow(), s0 = t.d * 12 + (t.h >> 1), v = function (i) { return w[Math.floor((s0 + i) % 84 / 12)][(s0 + i) % 12]; }, lo = 0, hi = 0, i;
    for (i = 1; i < 12; i++) if (v(i) < v(lo)) lo = i;
    for (i = 1; i < 60; i++) if (v(i) > v(hi)) hi = i;
    function at(i) { var a = (t.h >> 1) + i, n = Math.floor(a / 12), h = a % 12 * 2; return (n === 0 ? (h >= 18 ? 'tonight' : 'today') : n === 1 ? 'tomorrow' : 'on ' + DAYN[(t.d + n) % 7]) + ' from ' + clock(h); }
    return { now: v(0), lo: v(lo), loAt: at(lo), hiAt: hi && at(hi) };  /* hiAt: 0 when it's now */
  }
  function timeNow(x) {
    var buys = x && x.k === 'craft' ? M.RX[x.rid][4].map(function (q) { return kindOf(q[0]); }).filter(function (q) { return q !== 'all'; }) : [], k = buys[0] || kindOf(x ? x.from || x.id : 0), a = ahead(k), what = k === 'all' ? 'Prices' : k === 'dust' ? 'Dust and essences' : KINDS.filter(function (q) { return q[0] === k; })[0][2], is = k === 'cloth' ? ' is' : ' are', top = a.hiAt ? ', and dearest ' + a.hiAt + '.' : ', and at ' + (k === 'cloth' ? 'its' : 'their') + ' dearest now.';
    return a.now - a.lo >= 5 ? '<b>' + esc('Cheaper ' + a.loAt + '.') + '</b> ' + esc(what + is + ' usually about ' + (a.now - a.lo) + '% lower then' + top) :
      '<b>A good time to buy.</b> ' + esc(what + is + ' usually about as low as ' + (k === 'cloth' ? 'it gets' : 'they get') + ' in the next day' + top);
  }
  function shade(v) { return v <= -10 ? 'c3' : v <= -5 ? 'c2' : v <= -2 ? 'c1' : v < 2 ? 'c0' : v < 5 ? 'd1' : v < 10 ? 'd2' : 'd3'; }
  function near(v) { return v ? Math.abs(v) + '% ' + (v < 0 ? 'under' : 'over') : 'average'; }
  var wkKind = null;
  /* The lowest and highest stretches of a kind's week: [day, stretch, percent]. */
  function ends(k) { var lo = [0, 0, 99], hi = [0, 0, -99]; WEEK[k].forEach(function (r, d) { r.forEach(function (v, i) { if (v < lo[2]) lo = [d, i, v]; if (v > hi[2]) hi = [d, i, v]; }); }); return { lo: lo, hi: hi }; }
  function weekMap() {
    var k = wkKind || (M.hasProf('Herbalism') ? 'herbs' : M.hasProf('Tailoring') ? 'cloth' : 'all'), w = WEEK[k], t = ukNow(), e = ends(k), name = KINDS.filter(function (q) { return q[0] === k; })[0][2];
    var say = function (q) { return 'on ' + DAYN[q[0]] + ', ' + stretch(q[1]); };
    return '<fieldset><legend class="vh">Whose prices</legend><div class="seg wk-seg">' + KINDS.map(function (q) { return '<label class="seg-opt"><input class="vh" type="radio" name="wkkind" value="' + q[0] + '"' + (q[0] === k ? ' checked' : '') + '><span class="seg-box">' + q[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      p('<b>' + esc(name + (k === 'cloth' ? ' is' : ' are') + ' cheapest ' + say(e.lo) + ', and dearest ' + say(e.hi) + '.') + '</b>') +
      '<div class="wk-box"><div class="wk" role="img" aria-label="' + esc(name + ' through the week: ' + near(e.lo[2]) + ' the week’s average ' + say(e.lo) + ', ' + near(e.hi[2]) + ' it ' + say(e.hi) + '. All the figures are in the table below.') + '"><span></span>' +
      ['midnight', '6am', 'noon', '6pm'].map(function (q) { return '<span class="wk-h">' + q + '</span>'; }).join('') +
      w.map(function (r, d) { return '<span class="wk-d">' + DAYN[d].slice(0, 3) + '</span>' + r.map(function (v, i) { return '<i class="' + shade(v) + (d === t.d && i === t.h >> 1 ? ' at' : '') + '" data-wk="' + d + ',' + i + '"></i>'; }).join(''); }).join('') + '</div><div class="tip" hidden></div></div>' +
      '<p class="wk-key note"><span>Cheaper</span>' + ['c3', 'c2', 'c1', 'c0', 'd1', 'd2', 'd3'].map(function (c) { return '<i class="' + c + '" aria-hidden="true"></i>'; }).join('') + '<span>Dearer</span></p>' +
      note(esc('Each box is two hours, against the week around it. The strongest colours are 10% or more away, and the ringed box is now. It’s the average of seven weeks, and any one week can differ. Potions followed no steady pattern, so they aren’t here.')) +
      '<details class="more" data-ses="wk-tbl"><summary>All the figures</summary><div class="more-body"><div class="scroll" tabindex="0" role="region" aria-label="' + esc(name + ' through the week, in percent') + '"><table class="tbl"><thead><tr><th scope="col">UK time</th>' + DAYN.map(function (q) { return '<th scope="col">' + q.slice(0, 3) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      w[0].map(function (z, i) { return '<tr><th scope="row">' + esc(stretch(i)) + '</th>' + w.map(function (r) { return '<td>' + (r[i] > 0 ? '+' : r[i] < 0 ? '−' : '') + Math.abs(r[i]) + '%</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div></details>';
  }
  function weekRow() { return row('Through the week', 'Low Sat, high Wed', '<div id="wk-root">' + weekMap() + '</div>', { keep: 'tr-week', h: 3, id: 'tr-week' }); }
  /* A tap, or the mouse, on a box reads it out. */
  function readWeek(e) {
    var c = e.target && e.target.closest ? e.target.closest('[data-wk]') : null, box = document.querySelector('#wk-root .wk-box'), tip = box && box.querySelector('.tip');
    if (!tip) return;
    Array.prototype.forEach.call(box.querySelectorAll('.hot'), function (q) { q.classList.remove('hot'); });
    if (!c || !box.contains(c)) { tip.hidden = true; return; }
    var q = c.getAttribute('data-wk').split(','), k = (document.querySelector('input[name=wkkind]:checked') || {}).value || 'all', v = WEEK[k][+q[0]][+q[1]], a = c.getBoundingClientRect(), b = box.getBoundingClientRect();
    c.classList.add('hot');
    tip.innerHTML = '<b>' + esc(v ? cap(near(v)) : 'Average') + '</b><br>' + esc(DAYN[+q[0]] + ', ' + stretch(+q[1])); tip.hidden = false;
    tip.style.left = clamp(a.left - b.left + a.width / 2 - tip.offsetWidth / 2, 0, b.width - tip.offsetWidth) + 'px';
    tip.style.top = (a.top - b.top - tip.offsetHeight - 8) + 'px';
  }
  document.addEventListener('pointerdown', readWeek);
  document.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') readWeek(e); });
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.name !== 'wkkind') return;
    wkKind = e.target.value; LOOK.fill($('wk-root'), weekMap());
    var c = document.querySelector('input[name=wkkind]:checked'); if (c) c.focus({ preventScroll: true });
  });

  /* ---------- Other ways to make gold ---------- */
  /* Recipes a vendor sells to your side for less than they usually fetch. They aren't counted in the sell-speed samples. */
  function recipes() {
    var out = [], side = (M.ch() || {}).faction === 'Alliance' ? 'A' : 'H', home = side === 'A' ? ['Stormwind City', 'Ironforge', 'Darnassus'] : ['Orgrimmar', 'Undercity', 'Thunder Bluff'], seen = {};
    Object.keys(M.RX).forEach(function (rid) {
      var r = M.RX[rid], n = r[8] ? now(r[8]) : null, v = r[9] && r[10] && n && !seen[r[8]] ? r[11].filter(function (q) { return !q[2] || q[2] === side; }) : [], u = v.length ? M.usual(r[8]) : null, at = u ? Math.min(u, n.min || u) : 0, gain = at * CUT - r[9];
      if (gain >= 400 && gain / r[9] >= 0.25) { seen[r[8]] = 1; out.push({ id: r[8], cost: r[9], at: at, gain: gain, v: v.filter(function (q) { return home.indexOf(q[1]) >= 0; })[0] || v[0] }); }
    });
    return out.sort(function (a, b) { return b.gain - a.gain; });
  }
  var GRIND = 12644;  /* Dense Grinding Stone */
  function others(x) {
    var l = [], rc = recipes(), f = window.WOWF_DMF ? window.WOWF_DMF(Date.now()) : null, g = now(GRIND), day = function (t) { return M.dayLabel(new Date(t).toISOString().slice(0, 10)); };
    l.push(row('Herbs from the weekend', '<b class="up">+11%</b>', p(esc('Herbs are cheapest on Friday and Saturday nights, and dearest on Wednesday and Thursday mornings. Buy a few of each late on Friday or Saturday, and list them for 24 hours at about 6am on Wednesday.')) +
      '<dl class="led">' + [['Bought on Friday night', 'Up in 5 weeks of 6', '+15%'], ['Bought on Saturday night', 'Up in 5 weeks of 7', '+11%']].map(function (q) { return '<div><dt>' + q[0] + '<span class="slot">' + q[1] + '</span></dt><dd>' + q[2] + '</dd></div>'; }).join('') + '</dl>' + note(esc('That’s after the 5% cut and the lost deposits.' + (M.hasProf('Herbalism') ? ' Your own herbs are worth keeping back too: the same ones fetched about 25% more on Wednesday morning than on Saturday night, in all seven weeks.' : ''))), { ses: 'ow-herbs' }));
    if (rc.length) l.push(row('Recipes vendors sell', '<b class="up">+' + money(Math.round(rc[0].gain)) + '</b>', p(esc('These go for more at the Auction House than a vendor charges. Vendors stock only a few at a time. How fast they sell isn’t measured, so start with one or two when you’re passing.')) +
      '<dl class="led">' + rc.slice(0, 8).map(function (q) { return '<div><dt><b>' + btn(q.id) + '</b><span class="slot">' + esc(q.v[0] + ' in ' + q.v[1]) + '<br>' + esc('Costs ' + money(q.cost) + ', sells at ' + money(Math.round(q.at))) + '</span></dt><dd class="up">+' + money(Math.round(q.gain)) + '</dd></div>'; }).join('') + '</dl>', { ses: 'ow-rx' }));
    l.push(row('A few at a higher price', '48% sold', p(esc('Put one in five of a stack up at half as much again, and the rest at the usual selling price' + (x && !toVendor(x) && stack(x) >= 5 ? ': for ' + nm(x.id) + ', ' + n0(Math.max(1, Math.round(stack(x) / 5))) + ' at ' + money(Math.round(x.sell * 1.5)) : '') + '.')) +
      p(esc('Prices jump that high more often than you’d think: 23% of those sold in a day, and 48% in three. In the test it beat one price for the whole stack from 23 of 29 starting dates.')), { ses: 'ow-high' }));
    if (f && g) l.push(row('The Darkmoon Faire', esc(day(f.s + 6 * 36e5)), p(esc('Dense Grinding Stones are a ticket hand-in there. They cost about 16s a week before December’s Faire, 33s two days before, 47s on the day it opened, and 17s ten days later. Buy about ten days ahead, and sell on the first day.')) +
      p(esc(Date.now() < f.s ? 'The next one opens on ' + day(f.s + 6 * 36e5) + ', and they’re ' + money(g.price) + ' today' + (f.s - Date.now() > 7 * 864e5 ? '' : g.price < 4000 ? ', so there may be more to come' : ', so most of the rise has already happened') + '.' : 'It’s open now, so sell any you have: they’re ' + money(g.price) + ' today.')) + note(esc('One Faire is thin evidence, so try it with a little. <item>').replace('&lt;item&gt;', '<button type="button" class="linkish" data-item="' + GRIND + '">Price chart</button>')), { ses: 'ow-faire' }));
    l.push(row('Tried, and not worth it', '', '<ul class="dots">' + ['Buying at 10pm to sell the next morning. Prices do rise, but by less than the cut and the lost deposits: it lost money on all 50 nights.', 'Short auctions to save on the deposit. They save a little and sell far less.', 'Big stacks of something bought to sell on. Past a tenth of a day’s sales the extra ones made next to nothing, and past a fifth they lost money.', 'Half or a quarter of your gold in each trade. A tenth in each came out ahead from every starting date.'].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>', { ses: 'ow-no' }));
    return row('Other ways to make gold', (l.length - 1) + ' to try', note('Crafts and vendor goods are in the list above. They made money 9 times in 10, against 7 in 10 for buying low and selling high.') + '<div class="sub">' + l.join('') + '</div>', { keep: 'tr-other', h: 3, id: 'tr-other' });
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
  var gold = store.get('wowf-gold', 50000), tAll = false, SHOWN = 6;
  if (typeof gold !== 'number' || gold < 0) gold = 50000;
  /* The chart for the first trade: the item's last week, a bar a day, with today's cost, the price to sell at and the profit. */
  function figure(x) {
    var d = x ? M.spanDays(x.id).slice(-8) : [];  /* the week the target price comes from, and today */
    if (!x || d.length < 4) return null;
    var full = d.slice(0, -1), n = full.length, hit = full.filter(function (q) { return q.hi >= x.sell; }).length, one = d.every(function (q) { return q.lo === q.hi; }), vend = toVendor(x), buy = x.buy / makes(x);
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
    var list = LIST = trades(gold), x = list[0], v = x && toVendor(x), fig = figure(x), rest = list.slice(1, tAll ? 30 : SHOWN), mk = markets(), at = M.pricesAt(), old = Date.now() - at > 2.5 * 36e5;
    up.innerHTML = x ? '<h1>' + esc(head(x)) + '</h1><p class="lede">' + esc(howTo(x) + (v ? '' : ' The deposit is ' + money(deposit(x)) + ', and you get it back on each one that sells.')) + '</p>' :
      '<h1>Nothing worth trading right now</h1><p class="lede">' + esc(gold < 5000 ? 'Nothing pays with that much money. Try a little more, or sell what you’ve picked first.' : 'Nothing passes the tests. That’s normal in the morning, when prices are high: look again after 9pm.') + '</p>';
    up.innerHTML += '<p class="note" id="tr-at">' + esc(fresh()) + '</p>';
    if (fig) up.innerHTML += '<div class="fig"><p><b>' + esc(fig.title) + '</b></p><p class="note">' + esc(fig.key) + '</p></div>';
    drawTrade(fig);
    var h = '', d = x ? perDay(x.id) : null, m = x && !v ? most(x.id, x.k) : null;
    if (x) {
      h += LOOK.facts([['+' + money(Math.round(x.profit)), esc((v ? 'Profit on ' : 'Profit after the 5% cut, on ') + money(Math.round(x.buy * x.units)))], v ? ['No risk', 'A vendor always buys'] : x.k === 'deal' ? ['4 in 10', 'Are still there an hour later'] : [tenths(x.p), 'Trades like this made money'],
        m != null ? [n0(m), esc('The most to list at once: ' + (LOT[x.k] === 0.2 ? 'a fifth' : 'a tenth') + ' of a day’s sales')] : d >= 1 ? [about(d), esc('Sell a day, with ' + n0((now(x.id) || {}).qty || 0) + ' listed')] : null].filter(Boolean));
      h += '<div class="also"><p>' + (old ? '<b>Check these in game first.</b> The prices are from ' + esc(M.when(at)) + '.' : timeNow(x)) + '</p>' + whyFold(x, 'data-keep="t-why"') + chartLink(x) + '</div>';
      var y = list.filter(function (q) { return !toVendor(q) && most(q.id, q.k) != null && sold(q.id, q.sell, 24) != null; })[0];
      if (y) h += '<div class="also">' + LOOK.lines([lensRow(y, y !== x), sizeRow(y, y !== x)]) + '</div>';
    }
    /* What the money covers, from the top of the list, and what that made on average */
    var sum = { n: 0, out: 0, full: 0, kept: 0 };
    list.some(function (q) { var c = q.buy * q.units + deposit(q); if (!gold || sum.out + c > gold) return true; sum.n++; sum.out += c; sum.full += q.profit; sum.kept += q.kept; return false; });
    h += '<div class="split gap"><div class="stack"><h2>' + (rest.length ? 'More trades' : 'And besides') + '</h2>' + (rest.length ? note(esc('Each takes up to a tenth of your gold with its deposit, so one bad trade can’t hurt much.' + (sum.n > 2 ? ' Your ' + money(gold) + ' covers the first ' + sum.n + ', counting the one above. They’d make ' + money(Math.round(sum.full)) + ' if everything sold, and on average trades like them kept about ' + money(Math.round(sum.kept)) + ' of that.' : ''))) : '') + '</div><div class="stack">' +
      (rest.length ? LOOK.lines(rest.map(tradeRow)) : '') + (list.length > SHOWN ? '<p><button type="button" class="btn quiet" id="tr-all" aria-expanded="' + tAll + '">' + (tAll ? 'Show the best ' + SHOWN : 'Show ' + Math.min(30, list.length)) + '</button></p>' : '') + LOOK.lines([others(x)]) + '</div></div>';
    LOOK.fill(tBox, h);
    Array.prototype.forEach.call(tBox.querySelectorAll('[data-trade][open]'), drawRow);  /* lines left open */
    var mv = M.bigMoves().slice(0, 12), big = Math.max.apply(null, mk.map(function (m) { return Math.abs(m.med); }).concat([0.15]));
    LOOK.fill(mBar, '<h2>The market today</h2>' + note('Against each item’s usual price over the last seven days.') + LOOK.lines(mk.map(function (m) {
      return row('<span class="move"><span>' + esc(m.n) + '</span><span class="move-bar" aria-hidden="true">' + (Math.abs(m.med) >= 0.005 ? '<i class="' + (m.med > 0 ? 'u' : 'd') + '" style="--v:' + (Math.abs(m.med) / big).toFixed(3) + '"></i>' : '') + '</span><b>' + pc(m.med) + '</b></span>', '',
        '<dl class="led"><div><dt>Dearest: ' + btn(m.hi.id) + '</dt><dd>' + pc(m.hi.c) + '</dd></div><div><dt>Cheapest: ' + btn(m.lo.id) + '</dt><dd>' + pc(m.lo.c) + '</dd></div></dl>', { ses: 'mk-' + m.n, cls: 'mkt' });
    }).concat([mv.length ? row('Big moves, and why', '' + mv.length, note('Items 40% or more from their usual price today, with ten or more listed.') + '<div class="sub">' + mv.map(function (q) {
      return row(esc(nm(q.id)), '<b class="' + (q.a.c.pct > 0 ? 'up' : 'down') + '">' + pc(q.a.c.pct) + '</b>', p(esc(money(q.a.n.price) + ', usually ' + money(q.a.c.base) + '.')) + M.whyHtml(q.id, q.a.c.pct) + '<p><button type="button" class="linkish" data-item="' + q.id + '">Price chart</button></p>', { ses: 'mv-' + q.id });
    }).join('') + '</div>', { keep: 'tr-moves', h: 3 }) : '', weekRow()])));
  }
  function renderMore() {
    function kv(l) { return '<dl class="kv">' + l.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
    function dots(l) { return '<ul class="dots">' + l.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }
    var h = '<div class="split"><h2>Good to know</h2>' + LOOK.lines([
      row('When to trade', 'Buy late, sell early', kv([['Buy', '9pm to midnight, UK time, and at the weekend: prices are about 5% under the week’s average on a Sunday night and 8% under on a Saturday. Herbs are 12 to 15% under on both Friday and Saturday nights.'], ['Sell', 'Weekday mornings from 8am to noon: 4 to 7% over. Herbs on a Wednesday or Thursday morning are 11 to 15% over. Dust and essences do best in the afternoon.'],
        ['Price', 'Match the cheapest rather than undercutting. The newest listing at a price sells first.'], ['How long', '24 hours, even for your own herbs at the going price: more than 8 in 10 of a small stack sell within a day, 7 in 10 within eight hours and 4 in 10 within two.'], ['How many', 'No more than a tenth of a day’s sales of one item at once, or a fifth of something you made. Past that, most of them sit unsold.'], ['Sell into spikes', 'Something half as much again as its usual price was lower three days later 8 times in 10, typically by a third.']]), { keep: 'tr-when', h: 3 }),
      row('How the Auction House works', '', dots([
      'There are no realms: your market is every Horde player on the Normal ruleset in Europe, so a fair price sells within hours.',
      'Buyers take any amount from any seller, so splitting stacks doesn’t help.',
      'Auctions run for 2, 8 or 24 hours. The deposit is 5%, 20% or 60% of what a vendor pays for the stack, so each hour costs the same.',
      'You get the deposit back on each one that sells. It’s gone for the ones that don’t, and if you cancel. It’s small for most herbs, but a day’s deposit on some potions and oils is half their price, because a vendor pays nearly as much as the Auction House.',
      'The house keeps 5% of each sale. Use your own faction’s house: the neutral one takes 15%, and five times the deposit.',
      'Price green and blue items, Scarce herbs and Herb Seeds before you sell any to a vendor, and don’t wear an item you mean to sell: once worn it can’t be traded.',
      'Mister Graphed in Riverglades sells rare materials, Black Lotus and Arcane Crystal included, at fixed prices, which caps what they can fetch.',
      'Blizzard publishes its prices once an hour, and this page has them a few minutes later.',
      'The prices here are the average of the cheapest 20 listed. How fast things sell is worked out from what vanished between two hourly reads, so treat it as a rough guide.'
    ]) + '<p class="note">' + esc('Blizzard hasn’t published the deposit rates. ') + '<a href="https://wowfah.com/guides/wow-forever-auction-house-cut-and-deposit" target="_blank" rel="noopener">wowfah</a>' + esc(' measured them on 137,000 listings.') + '</p>', { keep: 'tr-ah', h: 3 }),
      row('How trades are picked', '7 to 9 in 10 made money', p(esc('Each selling price is one the item’s cheapest listing reached on most of the last seven days, not a guess.')) + p(esc('I replayed this page’s own hourly prices from 11 November to 2 January, 1,169 reads of 904 items, buying at 6am and 10pm. This time the lost deposits are counted, and so is how many could really have sold. The test before this one left both out, so its odds and profits were too high.')) + dots([
      'Crafts: 2,573 tries. 91% made money, 55% on average.',
      'Vendor goods: 413 tries. 88% made money, 56% on average.',
      'Buy low, sell high: 2,652 tries with 25% or more to gain. 66% made money, 17% on average, and the worst week 57%. It works best when little is listed against a day’s sales.',
      'Bargains: 4 in 10 were still there an hour later, and 79% of those made money.',
      'A tenth of your gold in each trade beat a quarter or a half in each from all 29 starting dates I tried.', 'Ranking trades with the deposit taken off beat ranking by profit alone from 22 of the 29.'
    ]) + note(esc('Those are past results on a young market, not a promise, and nobody was competing with the test for the same bargains. A hotfix or a new patch can move a price overnight, which is why the notes on each trade matter.')), { keep: 'tr-how', h: 3 })]) + '</div>';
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
  window.WOWF_TRADE = { trades: trades, figure: figure, useOf: useOf, makeOf: makeOf, openRecipe: openRecipe, most: most, deposit: deposit, sold: sold, recipes: recipes };
  window.WOWF_SEARCH = window.WOWF_SEARCH || [];
  window.WOWF_SEARCH.push(function () {
    luFill();
    return LU.map(function (x) {
      return x.rid ? { t: x.n, k: 'Recipe', s: M.RXP[M.RX[x.rid][1]] + ' ' + M.RX[x.rid][5] + (M.rxState(x.rid) === 'known' ? ', you know it' : ''), go: function () { openRecipe(x.rid); } }
        : { t: x.n, k: 'Best use', s: 'sell, craft or vendor', go: function () { look(x.n); } };
    });
  });
})();
