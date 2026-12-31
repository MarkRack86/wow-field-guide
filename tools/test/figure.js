/* The Trader's chart, drawn for every item there's a price range for, as every kind of trade, at several widths and text sizes:
   no label may touch another, sit on a bar or run off the edge. Run it like page.js: NODE_PATH=$(npm root -g) node tools/test/figure.js */
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  for (const [w, scale] of [[320, 1], [320, 1.3], [360, 1], [390, 1], [390, 1.15], [390, 1.3], [700, 1], [768, 1.3], [1100, 1], [1400, 1]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', e => { bad++; console.log('FAIL', w, e.message); });
    await p.goto(BASE); await p.waitForTimeout(1200);
    const r = await p.evaluate(async scale => {
      document.documentElement.style.setProperty('--scale', scale); window.wowfGo('trade'); await document.fonts.ready; await new Promise(r => setTimeout(r, 150));
      const M = window.WOWF_M, T = window.WOWF_TRADE, el = document.getElementById('tr-scene'), out = [], list = T.trades(0), have = new Set(list.map(x => x.id));
      M.tracked().forEach(id => { if (have.has(id)) return; const n = M.now(id), g = M.range(id); if (n && g) [1.18, 1.6].forEach(f => list.push({ k: 'flip', id, buy: n.price, sell: Math.round(n.price * f / .95), units: 10, profit: 10 * n.price * (f - 1), p: .8, r: .7 })); });
      ['craft', 'conv', 'vend', 'shop', 'deal'].forEach(k => list.slice(0, 12).forEach(x => list.push(Object.assign({}, x, { k }))));
      for (const x of list) {
        const f = T.figure(x); if (!f) { out.push('no chart for ' + M.nm(x.id)); continue; }
        window.WOWF_LOOK.scene(el, f);
        const svg = el.querySelector('svg'), W = +svg.getAttribute('width'), H = +svg.getAttribute('height'), base = +svg.querySelector('.land').getAttribute('d').match(/V([\d.]+)H/)[1], say = (what, ...l) => out.push(what + ': ' + M.nm(x.id) + ', ' + l.join(' / '));
        const t = [...svg.querySelectorAll('text')].map(e => { const q = e.getBBox(); return { s: e.textContent, x: q.x, y: q.y + q.height * .16, r: q.x + q.width, b: q.y + q.height * .84, c: e.getAttribute('class') || '' }; }), bars = [...svg.querySelectorAll('.bar,.bar-on')].map(e => e.getBBox());
        t.forEach((a, i) => {
          if (a.x < 14 || a.r > W - 14 || a.y < 0 || a.b > H) say('off the edge', a.s);
          if (/tick/.test(a.c) && a.y < base && a.b > base) say('half in the ground', a.s);
          t.slice(i + 1).forEach(q => { if (a.x < q.r + 1 && q.x < a.r + 1 && a.y < q.b && q.y < a.b) say('touching', a.s, q.s); });
          if (!/tick/.test(a.c)) bars.forEach(q => { if (a.x < q.x + q.width && q.x < a.r && a.y < q.y + q.height && q.y < a.b) say('on a bar', a.s); });
        });
        if (/NaN|undefined/.test(svg.innerHTML + f.title + f.key + f.label)) say('broken', f.title);
      }
      return { n: list.length, out };
    }, scale);
    n += r.n; bad += r.out.length; [...new Set(r.out)].slice(0, 6).forEach(o => console.log('FAIL', w, scale, o));
    await ctx.close();
  }
  console.log(bad ? bad + ' problems in ' + n + ' charts' : 'all ' + n + ' charts passed'); await b.close(); process.exit(bad ? 1 : 0);
})();
