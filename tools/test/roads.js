/* Checks the talent walk-through (roads.html): it's up to date with plans.js, it fits at seven widths, every point has a stone, its
   links and flags work, and it reads without script or movement. page.js checks the road on the Build tab. Serve the folder on 127.0.0.1:8765 first, then: NODE_PATH=$(npm root -g) node tools/test/roads.js */
const { chromium, devices } = require('playwright'), path = require('path'), ROOT = path.join(__dirname, '../..');
global.window = {}; require(path.join(ROOT, 'plans.js')); const PLANS = Object.values(window.WOWF_PLANS).flat();
(async () => {
  const b = await chromium.launch(), url = (process.env.BASE || 'http://127.0.0.1:8765/index.html').replace('index.html', 'roads.html'), HOME = url.replace('roads.html', ''), IDS = ['enhancement', 'restoration', 'affliction', 'demonology', 'cat', 'bear'];
  let bad = 0, n = 0;
  const ok = (x, m) => { n++; if (!x) { bad++; console.log('FAIL', m); } };
  /* made from plans.js as it is now, with the same rotation at the end of each stretch as Build has at that level */
  try { require('child_process').execFileSync('python3', [path.join(ROOT, 'tools/roads/build.py'), '--check'], { stdio: 'pipe', env: Object.assign({}, process.env, { PYTHONDONTWRITEBYTECODE: '1' }) }); ok(true); } catch (e) { ok(false, String(e.stderr || e).trim()); }
  { const c = await b.newContext(), p = await c.newPage(); await p.goto(url);
    for (const q of PLANS) { const got = await p.$$eval('#' + q.id + ' .fight', l => l.map(f => [...f.querySelectorAll('li')].map(x => x.textContent).join('|'))), want = q.road.chapters.map(h => q.rot.filter(x => x[0] <= h.to && h.to <= x[1]).map(x => x[2] + ' ' + x[3]).join('|')); ok(got.length === want.length && got.every((g, i) => g && g === want[i]), 'the rotation on ' + q.id); }
    await c.close(); }
  for (const w of [320, 360, 390, 430, 700, 919, 1240]) {
    const c = await b.newContext({ viewport: { width: w, height: 800 } }), p = await c.newPage(), errs = [], out = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('request', r => { if (!r.url().startsWith(HOME) && !r.url().startsWith('data:')) out.push(r.url()); });
    for (const r of IDS) {
      await p.goto('about:blank'); await p.goto(url + '#' + r); await p.waitForTimeout(150);
      const o = await p.evaluate(r => {
        const W = document.documentElement.clientWidth, out = [], road = document.getElementById(r), vis = e => e.getClientRects().length; road.querySelectorAll('details').forEach(d => { d.open = true; });
        if (document.documentElement.scrollWidth > W) out.push('scrolls sideways ' + document.documentElement.scrollWidth);
        for (const e of road.querySelectorAll('h1,h2,h3,h4,p,b,span,figcaption,li,a')) {
          if (!vis(e) || e.closest('.sc') || e.classList.contains('vh')) continue;
          const q = e.getBoundingClientRect(), s = getComputedStyle(e);
          if (q.right > W + 1 || q.left < -1) out.push('off the side: ' + e.textContent.slice(0, 40));
          if (!e.classList.contains('nd') && e.scrollWidth > e.clientWidth + 1 && s.display !== 'inline' && !e.closest('svg')) out.push('too wide: ' + e.tagName + ' ' + e.textContent.slice(0, 40));
          if (e.textContent.trim() && parseFloat(s.fontSize) < 13) out.push('small text: ' + e.textContent.slice(0, 30));
        }
        for (const e of document.querySelectorAll('.tabs a')) if (e.scrollWidth > e.clientWidth) out.push('tab ' + e.textContent);
        for (const s of road.querySelectorAll('.stop')) for (const k of ['.does', '.why']) { const t = s.querySelector(k); if (!t || t.textContent.trim().length < 8) out.push('no ' + k + ' on ' + s.id); }
        if (road.querySelectorAll('.st').length !== 51) out.push('stones ' + road.querySelectorAll('.st').length);
        for (const s of road.querySelectorAll('.stop')) { const t = s.querySelector('.tr'); if (t.scrollHeight > t.clientHeight + 1) out.push('stones spill: ' + s.id); }
        if ([...document.querySelectorAll('.road')].filter(x => !x.hidden).length !== 1) out.push('more than one road');
        for (const u of road.querySelectorAll('use')) if (!document.querySelector(u.getAttribute('href'))) out.push('no pictogram ' + u.getAttribute('href'));
        for (const a of road.querySelectorAll('a[href^="#"]')) if (!document.getElementById(a.getAttribute('href').slice(1))) out.push('dead link ' + a.getAttribute('href'));
        const ids = [...document.querySelectorAll('[id]')].map(e => e.id), d = ids.filter((x, i) => ids.indexOf(x) !== i); if (d.length) out.push('same id twice ' + d.slice(0, 5));
        return out;
      }, r);
      ok(!o.length, w + ' ' + r + ': ' + o.slice(0, 5).join(' | '));
    }
    ok(!errs.length, w + ' errors ' + errs.join(' | ')); ok(!out.length, w + ' asks nobody else: ' + out.slice(0, 2)); await c.close();
  }
  const c = await b.newContext({ ...devices['iPhone 13'] }), p = await c.newPage(), hash = () => p.evaluate(() => location.hash), lit = r => p.evaluate(r => document.querySelectorAll('.rb[data-r="' + r + '"] i.on').length, r), shown = r => p.evaluate(r => !document.getElementById(r).hidden, r);
  await p.goto(url); await p.waitForTimeout(400); ok(await shown('enhancement'), 'starts on the first road'); ok(await p.evaluate(() => document.fonts.check('700 16px "National Park"')), 'typeface');
  /* a flag where each character was at the last read */
  const L = await p.evaluate(() => Promise.all(['current', 'dexxis'].map(f => fetch('data/char/' + f + '.json').then(r => r.json()).then(c => c.level))));
  for (const [r, l] of [['enhancement', L[0]], ['affliction', L[1]]]) { const f = await p.evaluate(r => { const h = document.querySelector('#' + r + ' .here'), s = h && h.closest('.stop'); return h && [h.textContent, +s.dataset.a, +s.dataset.z]; }, r); ok(l < 10 || (f && f[0].includes('level ' + l + '.') && f[1] <= l && l <= f[2]), 'flag on ' + r + ': ' + f); }
  await p.click('.tabs a[data-r="affliction"]'); await p.waitForTimeout(200); ok(await hash() === '#affliction' && await shown('affliction') && !await shown('enhancement') && await p.evaluate(() => scrollY === 0), 'a tab opens its road at the top');
  await p.click('#affliction .nd[href="#affliction-wrack"]'); await p.waitForTimeout(300); const y = await p.evaluate(() => { const q = document.getElementById('affliction-wrack').getBoundingClientRect(); return [q.top, innerHeight]; }); ok(y[0] < y[1] && y[0] > -400, 'the tree opens a talent ' + y); const k = await lit('affliction'); ok(k >= 30 && k <= 34, 'the ribbon follows ' + k);
  await p.goBack(); await p.waitForTimeout(300); ok(await hash() === '#affliction', 'back');
  await p.evaluate(() => scrollTo(0, 1e6)); await p.waitForTimeout(200); ok(await lit('affliction') === 51, 'the ribbon is full at the end');
  await p.click('.tabs a[data-r="bear"]', { trial: false }).catch(() => {}); await p.waitForTimeout(250); ok(await shown('bear'), 'a tab in the second row opens its road'); await p.goBack(); await p.waitForTimeout(300);
  await p.click('#affliction .next'); await p.waitForTimeout(250); ok(await hash() === '#demonology' && await p.evaluate(() => scrollY === 0), 'the next road');
  await p.goto('about:blank'); await p.goto(url + '#enhancement-maelstrom-weapon'); await p.waitForTimeout(500); ok(await p.evaluate(() => { const q = document.getElementById('enhancement-maelstrom-weapon').getBoundingClientRect(); return q.top < innerHeight && q.bottom > 0; }), 'a link to a talent lands on it');
  await p.goto('about:blank'); await p.goto(url + '#nonsense'); await p.waitForTimeout(200); ok(await shown('enhancement'), 'an odd link falls back');
  await p.goto('about:blank'); await p.goto(url + '#demonology'); await p.waitForTimeout(400); ok(await p.evaluate(() => scrollY === 0), 'a road opens at its top');
  await p.click('.home a'); await p.waitForTimeout(1500); ok(/\/(index\.html)?#more$/.test(p.url()) && await p.evaluate(() => !document.getElementById('panel-more').hidden), 'the way back to More ' + p.url());
  await p.click('#more-roads'); await p.waitForTimeout(400); ok(/roads\.html#(enhancement|affliction)$/.test(p.url()), 'More opens it ' + p.url()); await c.close();
  const c2 = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } }), p2 = await c2.newPage(); await p2.goto(url); ok((await p2.locator('.road:visible').count()) === 6, 'all six roads show without script'); await c2.close();
  const c3 = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 800 } }), p3 = await c3.newPage(); await p3.goto(url); await p3.waitForTimeout(200); ok(await p3.evaluate(() => document.getAnimations().length) === 0, 'still when movement is off'); await c3.close();
  console.log(bad ? bad + ' of ' + n + ' failed' : 'all ' + n + ' passed'); await b.close(); process.exit(bad ? 1 : 0);
})();
