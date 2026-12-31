/* The less usual visits: a first visit, back after a while, an alt Blizzard hasn't found, an alt of another class, no data, a
   page left open, no trades, and what a screen reader needs. Run it like page.js. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/index.html', RAW = fs.readFileSync(path.join(__dirname, '../../data/latest.json'), 'utf8'), DOCS = JSON.parse(RAW).docs, LAST = Object.keys(DOCS).filter(k => /^prices/.test(k)).sort().pop();
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m); } else if (process.env.SHOW) console.log('ok', m); };
(async () => {
  const b = await chromium.launch();
  async function page(who, store, edit, opt) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' }), p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    p.serve = edit; await p.route('**/data/latest.json', r => { const e = p.serve; if (e === 'fail') return r.fulfill({ status: 500, body: '' }); let d = JSON.parse(RAW); if (e) d = e(d) || d; r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }); });
    if (opt && opt.clock) await p.clock.install({ time: opt.clock });
    await p.addInitScript(([who, store]) => { if (!localStorage.getItem('init')) { localStorage.setItem('init', '1'); if (who !== null) localStorage.setItem('wowf-who', JSON.stringify(who)); Object.keys(store || {}).forEach(k => localStorage.setItem(k, JSON.stringify(store[k]))); } }, [who, store]);
    await p.goto(BASE); if (opt && opt.clock) await p.clock.runFor(3000); await p.waitForTimeout(1400); return p;
  }
  const txt = (p, s) => p.evaluate(s => (document.querySelector(s) || {}).innerText || '', s), go = (p, t) => p.evaluate(t => window.wowfGo(t), t);
  const all = async (p, tag) => {
    for (const t of ['build', 'stock', 'trade', 'more', 'talents', 'skillup', 'world', 'legacy', 'updates']) {
      const bad = await p.evaluate(t => { window.wowfGo(t); for (let i = 0; i < 3; i++) document.querySelectorAll('.panel:not([hidden]) details:not([open])').forEach(d => d.open = true); return (document.querySelector('.panel:not([hidden])').innerText.match(/undefined|NaN|\[object|\bnull\b|Infinity/) || [])[0]; }, t);
      await p.waitForTimeout(60); ok(!bad, tag + ' ' + t + ' says ' + bad); ok((await txt(p, '.panel:not([hidden]) h1')).length > 3, tag + ' ' + t + ' has a headline');
    }
    ok(!p.errs.length, tag + ' errors ' + p.errs.join('; '));
  };
  /* each script and the stylesheet carry the hash of what's in them (tools/stamp.py) */
  const page0 = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8'); for (const m of page0.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))(?:\?v=(\w*))?"/g)) ok(m[2] === require('crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname, '../../', m[1]))).digest('hex').slice(0, 8), 'stamp for ' + m[1] + ': run python3 tools/stamp.py');
  /* a first visit, nothing saved */
  let p = await page(null, null), s; ok(/Enhancement/.test(await txt(p, '#bb-top')) && (await txt(p, '#bb-top h1')).length > 8, 'first visit: ' + await txt(p, '#bb-top h1')); ok(!/Since/.test(await txt(p, '#bb-root')), 'first visit: nothing since'); await all(p, 'first visit'); await p.context().close();
  /* back after five hours: levels, skills, prices, hotfixes */
  const ago = Date.now() - 5 * 36e5, lvl = DOCS['char/current'].level;
  p = await page('', { 'wowf-seen': { cur: { at: ago, d: '', p: { 2447: 400, 3821: 9000, 2453: 1 }, hf: Date.parse('2026-12-01T05:00:00Z'), lvl: lvl - 1, prof: { Alchemy: 190, Herbalism: 203 } } } }); s = await txt(p, '#bb-root .also'); ok(new RegExp('Since .*level ' + (lvl - 1) + ' to ' + lvl).test(s) && /new hotfix notes/.test(s), 'since: ' + s);
  await go(p, 'stock'); s = await txt(p, '#sk-root .also'); ok(/Since .*(down|up) \d+%/.test(s), 'price moves: ' + s); await p.context().close();
  /* an alt Blizzard hasn't found */
  p = await page('dexxis', null, d => { delete d.docs['char/dexxis']; }); await p.reload(); await p.waitForTimeout(1400);
  ok(await p.evaluate(() => !document.getElementById('cb-skills').hidden && !document.getElementById('mast-set').hidden), 'stub: skill boxes'); ok(/hasn’t found Dexxis Zultano/.test(await txt(p, '#cb-hint')), 'stub: hint');
  await p.fill('#cb-skills input >> nth=0', '80'); await p.keyboard.press('Tab'); await p.waitForTimeout(300); await go(p, 'skillup'); ok(await p.inputValue('#su-cur') === '80', 'stub: skill used ' + await p.inputValue('#su-cur')); await go(p, 'build'); ok(/Affliction/.test(await txt(p, '#bb-top')), 'stub: build'); await all(p, 'stub'); await p.context().close();
  /* an alt of another class, with gathering only */
  p = await page('zed', { 'wowf-roster': { chars: [{ slug: '', name: 'Brakka' }, { slug: 'zed', name: 'Zed', cls: 'Mage', level: 14, profs: ['Mining', 'Skinning'] }] } }, d => { d.docs['char/roster'].chars.push({ slug: 'zed', name: 'Zed', surname: 'Q', cls: 'Mage', faction: 'Horde', profs: ['Mining', 'Skinning'] }); });
  ok(/Ask Claude to work one out for your Mage/.test(await txt(p, '#bb-top')), 'mage: build says so'); await go(p, 'talents'); ok(/Ask Claude to add Mage/.test(await txt(p, '#panel-talents')), 'mage: talents'); ok(!await p.$('#tab-stock') && !await p.$('#tab-herbs'), 'mage: no page for herbs or crafts'); await all(p, 'mage'); await p.context().close();
  /* an alt that has gone from the list */
  p = await page('gone', null); await p.waitForTimeout(1500); ok(await p.evaluate(() => localStorage.getItem('wowf-who')) === '""' && /Enhancement/.test(await txt(p, '#bb-top')), 'gone alt: back to Brakka'); await p.context().close();
  /* no data */
  p = await page('', null, 'fail'); await p.waitForTimeout(400); ok(/couldn’t load/.test(await txt(p, '#late-note')), 'no data: ' + await txt(p, '#late-note')); await go(p, 'trade'); ok(/couldn’t load/.test(await txt(p, '#tr-top')), 'no data: trader'); await all(p, 'no data'); await p.context().close();
  /* no money, so no trades; and old prices */
  p = await page('', { 'wowf-gold': 1 }, d => { d.docs[LAST].at = d.docs[LAST].snap = new Date(Date.now() - 6 * 36e5).toISOString(); }); await go(p, 'trade'); ok(/Nothing worth trading/.test(await txt(p, '#tr-top h1')), 'no trades: ' + await txt(p, '#tr-top h1')); ok(/late/.test(await txt(p, '#late-note')), 'late prices: ' + await txt(p, '#late-note')); await all(p, 'no trades'); await p.context().close();
  /* no daily lows and highs, as an older refresh writes it: the Trader's chart has each day's price instead */
  p = await page('', null, d => { delete d.docs['range/days']; }); await go(p, 'trade'); ok(await p.evaluate(() => document.querySelectorAll('#tr-scene circle.bar, #tr-scene circle.bar-on').length > 4) && /Each dot/.test(await txt(p, '.fig')), 'no daily ranges: chart'); await all(p, 'no daily ranges'); await p.context().close();
  /* the page left open: new data after the hour */
  const t0 = new Date(Date.parse(DOCS[LAST].at) + 20 * 6e4), t1 = new Date(t0.getTime() + 35 * 6e4); p = await page('', null, null, { clock: t0 }); const f0 = await p.textContent('#fresh-body');
  p.serve = d => { d.built = 'later'; d.docs[LAST].at = d.docs[LAST].snap = t1.toISOString(); d.docs['char/current'].level = lvl + 1; d.docs['char/current'].at = t1.toISOString(); }; await p.clock.runFor(46 * 6e4); await p.waitForTimeout(800); await p.clock.runFor(1000); const f1 = await p.textContent('#fresh-body');
  ok(f0 !== f1 && f1.indexOf(String(t1.getMinutes()).padStart(2, '0') + (t1.getHours() < 12 ? 'am' : 'pm')) > 0, 'stays fresh: ' + f0 + ' -> ' + f1); ok(new RegExp('at ' + (lvl + 1)).test(await txt(p, '#bb-root h2')), 'level follows: ' + await txt(p, '#bb-root h2')); ok(!p.errs.length, 'open page errors ' + p.errs);
  /* names, labels and links */
  const a = await p.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelectorAll('details:not([open])').forEach(d => d.open = true); const ids = {}, by = s => [...document.querySelectorAll(s)]; by('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; });
    return { twice: Object.keys(ids).filter(k => ids[k] > 1), unlabelled: by('input,select,textarea').filter(e => !(e.labels && e.labels.length) && !e.getAttribute('aria-label')).map(e => e.id || e.name), nameless: by('button').filter(e => !e.textContent.trim() && !e.getAttribute('aria-label')).length,
      lost: by('[data-goto]').filter(e => !by('[role=tab]').some(t => t.dataset.token === e.dataset.goto)).map(e => e.dataset.goto), controls: by('[aria-controls]').filter(e => !document.getElementById(e.getAttribute('aria-controls'))).map(e => e.id), nested: by('summary button, summary a, summary input').length, pictures: by('.scene:not(.low)').filter(e => e.getAttribute('role') !== 'img' || !e.getAttribute('aria-label')).map(e => e.id) }; });
  ok(!a.twice.length, 'ids used twice ' + a.twice); ok(!a.unlabelled.length, 'fields without a label ' + a.unlabelled); ok(!a.nameless, 'buttons without a name ' + a.nameless); ok(!a.lost.length, 'links to nowhere ' + a.lost); ok(!a.controls.length, 'aria-controls ' + a.controls); ok(!a.nested, 'buttons inside a line’s title ' + a.nested); ok(!a.pictures.length, 'landscapes without a description ' + a.pictures);
  await p.context().close();
  console.log(fails ? fails + ' failures of ' + n : 'all ' + n + ' passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
