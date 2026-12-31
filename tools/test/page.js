/* Opens every page as each character, on a small phone, a phone and a desktop, closed and with every line open, and uses the
   main controls. Serve the repo first: python3 -m http.server 8765 --bind 127.0.0.1
   Then: NODE_PATH=$(npm root -g) node tools/test/page.js   (Playwright; SHOW=1 lists what passed) */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/index.html';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m); } else if (process.env.SHOW) console.log('ok', m); };
const SKIP = '.tablist,svg,.vh,.scroll,.tc-board,.scene,.sc';
(async () => {
  const b = await chromium.launch();
  for (const who of (process.env.WHO || 'brakka,dexxis,druid').split(',').map(x => x === 'brakka' ? '' : x)) for (const w of [390, 320, 1100]) for (const scale of w === 1100 ? [0] : [0, 3]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, colorScheme: w === 390 ? 'dark' : 'light' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    const out = []; p.on('request', r => { if (!r.url().startsWith(BASE.replace(/index\.html.*/, '')) && !/^(data|blob):/.test(r.url())) out.push(r.url()); });
    await p.addInitScript(([who, scale]) => { if (localStorage.getItem('wowf-who') === null) { localStorage.setItem('wowf-who', JSON.stringify(who)); localStorage.setItem('wowf-scale', String(scale)); } }, [who, scale]);
    await p.goto(BASE); await p.waitForTimeout(1300); await p.reload(); await p.waitForTimeout(1500);
    const D = who === 'druid', tag = (who || 'brakka') + ' ' + w + (scale ? ' large text' : ''), hash = () => p.evaluate(() => location.hash), go = t => p.evaluate(t => window.wowfGo(t), t), txt = s => p.evaluate(s => (document.querySelector(s) || {}).innerText || '', s), count = s => p.$$eval(s, l => l.filter(x => x.offsetParent).length), road = f => p.evaluate('(' + f + ')(document.getElementById("bb-road-map").shadowRoot)');
    ok(await hash() === '#build', tag + ' starts on Build');
    const vis = await p.$$eval('.tab', t => t.filter(x => x.offsetParent).map(x => x.textContent.trim()));
    ok(vis.join() === (D ? 'Build,Trader,Updates,More' : ['Build', who ? 'Cloth & dust' : 'Herbs & potions', 'Trader', 'Updates', 'More'].join()), tag + ' tabs ' + vis); if (!scale && w !== 320) ok(await p.$eval('.tablist', t => t.scrollWidth <= t.clientWidth + 1), tag + ' every tab in view');  /* the Druid's professions aren't known yet, so it has nothing to sell or make */
    ok(await p.evaluate(() => document.documentElement.getAttribute('data-cls')) === (D ? 'Druid' : who ? 'Warlock' : 'Shaman'), tag + ' its own land'); ok(await p.evaluate(() => document.fonts.check('16px Overpass')), tag + ' typeface');
    for (const t of ['build', 'stock', 'trade', 'more', 'talents', 'skillup', 'herbs', 'world', 'legacy', 'updates']) {
      const there = await p.evaluate(t => { const i = [...document.querySelectorAll('[role=tab]')].findIndex(x => x.dataset.token === t); if (i < 0) return false; window.wowfGo(t); return true; }, t);
      if (!there) { ok(who && t === 'herbs' || D && t === 'stock', tag + ' missing ' + t); continue; }
      await p.waitForTimeout(80);
      for (const all of [false, true]) {
        if (all) { await p.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelectorAll('.panel:not([hidden]) details:not([open])').forEach(d => d.open = true); if (!document.getElementById('panel-best').hidden) document.getElementById('bb-road-map').shadowRoot.querySelectorAll('details').forEach(d => d.open = true); }); await p.waitForTimeout(150); }
        const s = await p.evaluate(([t, SKIP]) => {
          const tab = document.querySelector('[role=tab][data-token="' + t + '"]'), pn = document.getElementById(tab.getAttribute('aria-controls')), cw = document.documentElement.clientWidth, h1 = pn.querySelector('h1'), sc = pn.querySelector('.scene'), rd = t === 'build' ? [...document.getElementById('bb-road-map').shadowRoot.querySelectorAll('.tally, .tally *, details, details *')] : [], text = pn.innerText + rd.filter(e => e.matches('.tally,.ch')).map(e => e.innerText).join(' ');
          return { hid: pn.hidden, on: [...document.querySelectorAll('.panel')].filter(x => !x.hidden).length, h1: h1 ? h1.innerText.trim() : '', svg: !!(sc && sc.querySelector('svg') && sc.offsetHeight > 50), len: text.trim().length, back: !!pn.querySelector('.crumb') === tab.classList.contains('tab-sub'),
            over: document.documentElement.scrollWidth - cw, wide: [...pn.querySelectorAll('*'), ...rd].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > cw + 1 && !e.closest(SKIP); }).slice(0, 3).map(e => e.tagName + '.' + e.className + ' ' + e.textContent.trim().slice(0, 40)), bad: (text.match(/undefined|NaN|\[object|\bnull\b|Infinity/) || [])[0], high: document.documentElement.scrollHeight };
        }, [t, SKIP]);
        const at = tag + ' ' + t + (all ? ' open' : '');
        ok(!s.hid && s.on === 1, at + ' shown'); ok(s.h1.length > 3, at + ' headline: ' + s.h1); ok(s.svg, at + ' landscape'); ok(s.back, at + ' way back'); ok(s.len > (t === 'more' ? 120 : 250), at + ' content ' + s.len);
        ok(s.over <= 1 && !s.wide.length, at + ' fits: ' + s.over + ' ' + s.wide.join(' | ')); ok(!s.bad, at + ' says ' + s.bad); if (!all && !scale && w === 390) ok(s.high < (D ? 4100 : 3700), at + ' height ' + s.high);
      }
    }
    ok(!errs.length, tag + ' errors ' + errs.join('; ')); ok(!out.length, tag + ' asks nobody else: ' + out.slice(0, 2));
    if (w === 390 && !scale) {
      await p.evaluate(() => { localStorage.removeItem('wowf-open'); }); await p.reload(); await p.waitForTimeout(1500);
      /* More, the way back, arrow keys, old links */
      await p.click('#tab-more'); await p.waitForTimeout(80); ok(await count('#more-list .row-go') === (who ? 5 : 6), tag + ' more list'); ok(await p.getAttribute('#more-roads', 'href') === 'roads.html#' + (D ? 'cat' : who ? 'affliction' : 'enhancement'), tag + ' walk-through opens on its road');
      await p.click('#more-list [data-goto="legacy"]'); await p.waitForTimeout(100); ok(await hash() === '#legacy' && await p.evaluate(() => document.getElementById('tab-more').classList.contains('sub-on')), tag + ' legacy opens');
      await p.click('#panel-legacy .crumb'); await p.waitForTimeout(80); ok(await hash() === '#more', tag + ' back to more');
      await p.focus('#tab-more'); await p.keyboard.press('ArrowRight'); ok(await hash() === '#build', tag + ' arrow wraps'); await p.keyboard.press('ArrowLeft'); ok(await hash() === '#more', tag + ' arrow back');
      for (const [o, h] of [['today', 'build'], ['class', 'build'], ['gold', 'trade'], ['market', 'trade'], ['camp', 'more'], ['map', 'more']]) { await p.evaluate(o => { location.hash = '#' + o; }, o); await p.waitForTimeout(60); ok(await hash() === '#' + h, tag + ' old link ' + o); }
      /* search: each result opens its page and the lines around it */
      const S = D ? [['Hardcore', '#world'], ['Rend and Tear', '#talents'], ['Aquatic Form', '#build'], ['Idol of Ferocity', '#build'], ['Talented', '#legacy'], ['Rotation', '#build']] : who ? [['Cinder Wand', '#build'], ['Hardcore', '#world'], ['Suppression', '#talents'], ['Voidwalker', '#build'], ['Linen Bag', '#stock'], ['Talented', '#legacy'], ['Tailoring skill', '#skillup']]
        : [['Corpsemaker', '#build'], ['Riptide', '#talents'], ['Call of Air', '#build'], ['Elixir of Agility', null], ['Bountiful Harvest', '#legacy'], ['Stonetalon Mountains', '#herbs'], ['Alchemy skill', '#skillup'], ['Potions, elixirs', '#build'], ['Razorfen Downs', '#world'], ['Black Lotus', null], ['Rotation', '#build']];
      for (const [q, h] of S) {
        await p.click('#search-btn'); await p.fill('#search-in', q); await p.waitForTimeout(120); const top = await p.$eval('#search-list li', l => l.innerText.replace(/\n/g, ' / ')).catch(() => 'none'); await p.keyboard.press('Enter'); await p.waitForTimeout(450);
        const got = await hash(), seen = await p.evaluate(() => { const f = document.querySelector('.panel:not([hidden]) .flash'); return !f || !!f.offsetParent || f.getClientRects().length > 0; }); ok(top !== 'none' && (h === null || got === h) && seen, tag + ' search ' + q + ' -> ' + got + ' (' + top + ')');
      }
      /* Build: the other spec, gear at another level, quest ticks, lines that stay open */
      await go('build'); if (D) { ok(await count('#mast-set') === 1 && /isn’t linked/.test(await txt('#cb-hint')), tag + ' says it isn’t linked: ' + await txt('#cb-hint')); await p.fill('#char-lvl', '24'); await p.waitForTimeout(150); ok(/at 24/.test(await txt('#bb-root h2')) && /cat/.test(await txt('#bb-top h1')), tag + ' level set by hand'); await p.click('#set-btn'); } const main = await txt('#bb-top h1'); await p.click('#bb-top label:has(input[name=bbspec]) >> nth=1'); await p.waitForTimeout(150); const h2 = await txt('#bb-top h1'); ok(h2 !== main && h2, tag + ' second spec: ' + main + ' / ' + h2);
      await p.evaluate(() => new Promise(r => { const d = document.getElementById('bb-rot'), s = d.querySelector('summary'); if (d.open) s.click(); setTimeout(() => { s.click(); r(); }, 60); })); await p.waitForTimeout(400); ok(await count('#bb-rot .pins li') > 3, tag + ' second rotation'); ok(await p.$$eval('#bb-kit .alts li', l => l.length) > 2, tag + ' second kit');
      ok(await road(r => r.querySelectorAll('.stop').length) > 12 && /31 points at once/.test(await road(r => r.querySelector('h3').innerText)), tag + ' second road'); await p.evaluate(() => { const d = document.getElementById('bb-road-map').shadowRoot.querySelector('details'); d.open = true; }); await p.waitForTimeout(100);
      await p.reload(); await p.waitForTimeout(1500); ok(await txt('#bb-top h1') === h2, tag + ' spec remembered'); ok(await p.evaluate(() => document.getElementById('bb-rot').open), tag + ' line stays open'); ok(await road(r => r.querySelector('details').open), tag + ' stretch of road stays open'); await road(r => r.querySelector('.shut').click()); ok(!await road(r => r.querySelector('details').open), tag + ' its button closes it'); await p.click('#bb-top label:has(input[name=bbspec]) >> nth=0'); await p.waitForTimeout(100);
      await p.evaluate(() => { if (!document.getElementById('bb-gear').open) document.querySelector('#bb-gear > summary').click(); }); await p.click('#bb-gear label:has(input[name=bblvl]) >> nth=3'); await p.waitForTimeout(150); ok(await p.evaluate(() => document.querySelector('input[name=bblvl]:checked').value === '60' && document.getElementById('bb-gear').open) && await count('#bb-slots .row') > 10, tag + ' gear at 60');
      await p.click('#bb-slots .row > summary >> nth=0'); await p.waitForTimeout(80); ok(await count('#bb-slots .row[open] .alts li') > 2, tag + ' other items for a slot'); await p.click('#bb-gear label:has(input[name=bblvl]) >> nth=0');
      await p.evaluate(() => { if (!document.getElementById('bb-cq').open) document.querySelector('#bb-cq > summary').click(); }); const Q = '#bb-cq > .row-body > .cq .cq-title', q0 = await count(Q); await p.click('#bb-cq > .row-body > .cq input >> nth=0'); await p.waitForTimeout(150);
      ok(await count(Q) === q0 - 1, tag + ' quest ticked'); await p.reload(); await p.waitForTimeout(1500); ok(await count(Q) === q0 - 1, tag + ' tick kept');
      await p.evaluate(() => document.querySelector('[data-keep="bb-cqdone"]').open = true); await p.click('[data-keep="bb-cqdone"] input >> nth=' + (D || who ? 0 : 3)); await p.waitForTimeout(150); ok(await count(Q) === q0, tag + ' unticked');
      /* Herbs: a material, a recipe and its sums, look-ups, a peak */
      if (!D) {
      await go('stock'); await p.waitForTimeout(100); await p.click('[data-mat] > summary >> nth=0'); await p.waitForTimeout(80); ok(await count('[data-mat][open] .bars > div') === 3, tag + ' three ways'); await p.click('#sk-root [data-rx] > summary >> nth=0'); await p.waitForTimeout(200); ok(await count('[data-rx][open] .gc-sums > div') > 2, tag + ' sums');
      await p.fill('#lu-q', who ? 'linen cl' : 'gold'); await p.click('#lu-form button'); await p.waitForTimeout(150); ok(await p.inputValue('#lu-q') === (who ? 'Linen Cloth' : 'Goldthorn') && await count('#lu-out .bars > div') === 3 && /Within 25 skill/.test(await p.textContent('#lu-out')), tag + ' look up a material: ' + await p.inputValue('#lu-q'));
      await p.fill('#lu-q', who ? 'Linen Bag' : 'Elixir of Agility'); await p.waitForTimeout(150); ok(await count('#lu-out .gc-sums > div') > 2, tag + ' look up a recipe');
      await p.fill('#lu-q', 'zzz'); await p.click('#lu-form button'); await p.waitForTimeout(80); ok(/Nothing of yours/.test(await p.textContent('#lu-out')), tag + ' no match'); await p.fill('#lu-q', ''); await p.waitForTimeout(80); ok(await p.textContent('#lu-out') === '', tag + ' cleared');
      await p.evaluate(() => { const g = document.querySelectorAll('#sk-scene [data-go]')[1]; g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForTimeout(500); ok(await count('[data-mat][open]') >= 1 && await p.evaluate(() => !!document.querySelector('[data-mat].flash')), tag + ' a peak opens its line');
      if (await p.$('#sk-all')) { const c = await count('[data-mat]'); await p.click('#sk-all'); ok(await count('[data-mat]') > c, tag + ' show all'); await p.click('#sk-all'); }
      if (!who) { await p.click('[data-keep="sk-learn"] > summary'); await p.click('[data-keep="sk-learn"] [data-rx] > summary >> nth=0'); await p.waitForTimeout(150); ok(/How to learn it/.test(await txt('[data-keep="sk-learn"] [data-rx][open]')), tag + ' how to learn'); }
      }
      /* a price chart from a line; add, take off, rebase */
      if (D) await go('trade');
      await p.evaluate(() => { while (document.querySelectorAll('[data-unchart]').length) document.querySelector('[data-unchart]').click(); document.querySelectorAll('[data-mat]').forEach((d, i) => { d.open = i === 0; }); });
      if (!D) await p.click('[data-mat][open] .row-body > p > [data-item]'); await p.waitForTimeout(500); ok(await hash() === '#trade' && await count('#mk-legend li') <= 2, tag + ' chart from a line'); const c0 = await count('#mk-legend li');
      await p.fill('#mk-add', 'mageweave clo'); await p.click('#mk-add-form button'); await p.waitForTimeout(150); ok(await count('#mk-legend li') === c0 + 1 && /Mageweave Cloth added/.test(await p.textContent('#mk-add-msg')), tag + ' add to chart ' + await p.textContent('#mk-add-msg'));
      await p.click('[data-unchart] >> nth=0'); await p.waitForTimeout(100); ok(await count('#mk-legend li') === c0, tag + ' take off'); await p.click('input[name=mkmode] >> nth=1', { force: true }); await p.waitForTimeout(80); ok(/100/.test(await p.textContent('#mk-chart-note')), tag + ' rebased'); await p.click('input[name=mkmode] >> nth=0', { force: true });
      await go('build'); await p.evaluate(() => window.scrollTo(0, 0)); await p.click('#bb-talents'); await p.waitForTimeout(700); ok(await p.evaluate(() => { const q = document.getElementById('bb-road-h').getBoundingClientRect(); return q.top > 0 && q.bottom < innerHeight && document.activeElement.id === 'bb-road-h'; }), tag + ' the Talents line goes to the road: ' + await txt('#bb-talents'));
      /* the road to 60: at the end of each stretch it has the same rotation as Build, its talents are the plan's, and it knows where the character is */
      for (const k of await p.$$eval('#bb-top input[name=bbspec]', l => l.map(x => x.value))) {
        await p.evaluate(k => document.querySelector('#bb-top input[value="' + k + '"]').click(), k); await p.waitForTimeout(350);
        for (const [i, z] of (await road(r => [...r.querySelectorAll('details[data-z]')].map(d => +d.dataset.z))).entries()) {
          await p.evaluate(z => { const f = document.getElementById('char-lvl'); f.value = z; f.dispatchEvent(new Event('change', { bubbles: true })); }, z); await p.waitForTimeout(120);
          const a = await p.$$eval('#bb-rot .pins li', l => l.map(x => x.querySelector('b').textContent + ' ' + x.querySelector('span').textContent)), b = await road('r => [...r.querySelectorAll("details[data-z]")[' + i + '].querySelectorAll(".fight li")].map(x => x.textContent)');
          ok(a.length > 3 && a.join('|') === b.join('|'), tag + ' ' + k + ' fights the same at ' + z + ': ' + a.length + ' and ' + b.length); ok(await road('r => r.querySelectorAll("details[data-z]")[' + i + '].querySelector(".state").textContent') === 'You’re here, at level ' + z, tag + ' ' + k + ' is here at ' + z);
        }
        const names = await road(r => [...r.querySelectorAll('.stop')].flatMap(x => { const n = x.querySelector('h4,h5').textContent, l = x.querySelectorAll('.st').length; return n === 'Demonic Sacrifice and Demonic Pact' ? n.split(' and ') : Array(l).fill(n); })), plan = await p.evaluate(k => { const c = window.WOWF_CHAR().cls, sp = window.WOWF_PLANS[c].find(x => x.k === k), D = window.WOWF_DB.data[c]; return D[sp.plan].map(i => D.t[i][3].replace(/'/g, '’')); }, k);
        ok(k === 'resto' || k === 'demo' || k === 'bear' ? names.slice().sort().join() === plan.slice().sort().join() : names.join() === plan.join(), tag + ' ' + k + ' road has the plan’s 51 points: ' + names.length); ok(await road(r => r.querySelectorAll('.rib i.on').length) === 51, tag + ' ' + k + ' every stone at 60');
      }
      await p.evaluate(() => document.querySelector('#bb-top input[name=bbspec]').click()); if (D) await p.evaluate(() => { const f = document.getElementById('char-lvl'); f.value = 24; f.dispatchEvent(new Event('change', { bubbles: true })); }); else await p.evaluate(() => Object.keys(localStorage).filter(k => /^wowf-(char|sync-applied)/.test(k)).forEach(k => localStorage.removeItem(k))); await p.reload(); await p.waitForTimeout(1500);
      /* Trader: the money, a trade, when the prices are from, a day's prices on the chart */
      await go('trade'); ok(/\d/.test(await txt('#tr-top h1')) && await count('[data-trade]') > 0, tag + ' trades: ' + await txt('#tr-top h1')); await p.click('[data-trade] > summary >> nth=0'); await p.waitForTimeout(80); ok(/Price chart/.test(await txt('[data-trade][open]')), tag + ' a trade opens');
      ok(/^Updated .*\d(am|pm)\. (Next update about \d|The next update is late)/.test(await txt('#tr-at')), tag + ' updated: ' + await txt('#tr-at')); await p.evaluate(() => window.scrollTo(0, 0)); const bx = await (await p.$('#tr-scene .bar, #tr-scene .bar-on')).boundingBox(); await p.mouse.move(bx.x + 3, bx.y + 3); await p.waitForTimeout(60); ok(/ to /.test(await txt('#tr-scene .tip')), tag + ' a day on the chart: ' + await txt('#tr-scene .tip'));
      await p.fill('#tr-gold', '0.2'); await p.keyboard.press('Tab'); await p.waitForTimeout(200); ok(await p.evaluate(() => window.WOWF_TRADE.trades(2000).every(x => x.buy * x.units <= 1001 && x.profit > 0)), tag + ' within the budget'); await p.fill('#tr-gold', '5'); await p.keyboard.press('Tab');
      /* the level, text size, Skill-up, Talents, Legacy, Updates */
      await go('build'); ok(!D || await count('#mast-set') === 0, tag + ' settings closed once the level is set'); await p.click('#set-btn'); ok(await count('#mast-set') === 1 && /Prices/.test(await txt('#fresh-body')), tag + ' settings: ' + await txt('#fresh-body')); const was = +(/\d+/.exec(await txt('#bb-root h2')) || [0])[0]; await p.click('#lvl-up'); await p.waitForTimeout(150); ok(new RegExp('at ' + (was + 1)).test(await txt('#bb-root h2')), tag + ' level up from ' + was); await p.click('#lvl-down');
      await p.click('#size-up'); await p.waitForTimeout(80); ok(await txt('#size-out') === '113%', tag + ' text size'); await p.click('#size-down'); await p.click('#set-btn');
      await go('skillup'); const pr = await p.$$eval('#su-prof option', l => l.map(o => o.textContent)); ok(pr.join() === (D ? 'Alchemy,Tailoring,Enchanting,First Aid,Cooking' : who ? 'Tailoring,Enchanting,First Aid,Cooking' : 'Alchemy,First Aid,Cooking'), tag + ' skill-up list ' + pr); await p.selectOption('#su-prof', 'cook'); await p.waitForTimeout(80); ok(/Cooking/.test(await p.textContent('#su-steps-head')), tag + ' cooking route');
      await go('talents'); ok(await p.textContent('#tcs-h-name') === (who ? 'Dungeons' : 'Healing'), tag + ' second spec label'); ok(await count('#tc-detail') === 0, tag + ' no box yet'); await p.click('.tal >> nth=1'); await p.waitForTimeout(80); ok(await count('#tc-detail') === 1, tag + ' talent opens'); await p.click('#tcd-close'); ok(await count('#tc-detail') === 0, tag + ' talent closes');
      if (!D) await p.click('#tc-sync-on', { force: true }); await p.waitForTimeout(80); await p.click('#tc-match'); await p.waitForTimeout(80); ok(/On plan/.test(await txt('#tc-vs-title')), tag + ' match plan'); await p.click('#tc-undo'); if (!D) await p.click('#tc-sync-on', { force: true });
      await go('legacy'); await p.click('#lg-trees [data-d="-1"][aria-disabled="false"] >> nth=0'); await p.waitForTimeout(60); ok(/15 of 16/.test(await txt('#lg-used')), tag + ' legacy point'); await p.click('#lg-reset');
      await go('updates'); const u0 = await count('#upd-list > .row'); await p.click('#upd-older'); ok(await count('#upd-list > .row') > u0, tag + ' older notes');
      await go('trade'); await p.evaluate(() => window.scrollTo(0, 0)); await p.click('#cb-who-opts label >> nth=' + (who ? 0 : 1)); await p.waitForTimeout(2100); ok(await p.textContent('#tab-stock') === (who ? 'Herbs & potions' : 'Cloth & dust'), tag + ' switched');
      ok(!errs.length, tag + ' errors after ' + errs.join('; '));
    }
    await ctx.close();
  }
  console.log(fails ? fails + ' failures of ' + n : 'all ' + n + ' passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
