/* The parts every page is made of: lines that open, key figures, and the landscapes at the top. The landscapes are drawn from
   the numbers the pages pass in: the road to 60 on Build (climb) and what your herbs are worth on Herbs & potions (peaks). Trader has a
   plain chart instead: the item's last week, a bar a day, and the trade beside it (trade). The far ridges are only scenery: red rock for a Shaman, green isles for a Warlock, a fir forest
   for a Druid.
   Shared as window.WOWF_LOOK. */
(function () {
  'use strict';
  var html = document.documentElement;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* A line that opens. name, val and body are HTML. o: h (heading level for the name), keep (open or closed is remembered in
     this browser), ses (remembered until the page closes), id, cls, attr, open. */
  function row(name, val, body, o) {
    o = o || {};
    var t = o.h ? 'h' + o.h : 'span';
    return '<details class="row' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.keep ? ' data-keep="' + esc(o.keep) + '"' : '') + (o.ses ? ' data-ses="' + esc(o.ses) + '"' : '') +
      (o.attr ? ' ' + o.attr : '') + (o.open ? ' open' : '') + '><summary><span class="row-text"><' + t + ' class="row-name">' + name + '</' + t + '>' + (val ? '<span class="row-val">' + val + '</span>' : '') + '</span></summary>' +
      '<div class="row-body">' + body + '</div></details>';
  }
  /* A line that goes to another page. */
  function go(name, val, attr) { return '<button type="button" class="row-go" ' + attr + '><span class="row-text"><span class="row-name">' + name + '</span>' + (val ? '<span class="row-val">' + val + '</span>' : '') + '</span></button>'; }
  function lines(l) { return '<div class="lines">' + l.filter(Boolean).join('') + '</div>'; }
  function facts(l) { return l.length ? '<ul class="facts">' + l.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ul>' : ''; }
  /* Redraw a box, keeping its lines as you left them. */
  function fill(el, h) {
    var was = {}, all = function (fn) { Array.prototype.forEach.call(el.querySelectorAll('details'), function (d) { var k = d.getAttribute('data-keep') || d.getAttribute('data-ses'); if (k) fn(d, k); }); };
    all(function (d, k) { was[k] = d.open; });
    el.innerHTML = h;
    if (window.wowfApplyOpen) window.wowfApplyOpen(el);
    all(function (d, k) { if (k in was && d.open !== was[k]) d.open = was[k]; });
  }
  /* Values side by side as bars: [[label, value, text, true for the best], ...] */
  function bars(l) {
    var top = Math.max.apply(null, l.map(function (x) { return x[1] || 0; })) || 1;
    return '<dl class="bars">' + l.map(function (x) {
      return '<div' + (x[3] ? ' class="on"' : '') + '><dt>' + x[0] + '</dt>' + (x[1] > 0 ? '<i style="--v:' + (x[1] / top).toFixed(3) + '" aria-hidden="true"></i>' : '<span></span>') + '<dd>' + x[2] + '</dd></div>';
    }).join('') + '</dl>';
  }

  /* ---------- Drawing ---------- */
  var RIDGE = {
    rock: { far: 'M0,200V118L10,112H58L66,124L74,126L80,150L104,156L110,96L114,90L130,90L134,97L140,158L176,164L182,70L186,62L204,60L209,68L214,120L220,166L262,170L270,134L278,128H352L360,137L368,160L398,166L404,84L408,78L422,78L427,86L434,168L460,163L466,140L472,134H480V200Z',
      mid: 'M0,200V164L24,160L30,138L36,133H92L99,141L106,166L150,172L200,174L210,150L216,146H248L255,153L262,174L320,178L332,158L338,154H410L418,161L424,176L480,164V200Z', palms: [] },
    isles: { far: 'M0,200V150C40,118 70,112 104,140C128,158 150,150 176,122L204,88L214,83L229,83L239,90L268,126C292,152 320,150 344,134C376,112 412,118 440,144C456,158 470,152 480,150V200Z',
      mid: 'M0,200V172C50,150 96,152 140,170C190,188 236,160 286,162C340,164 372,184 420,176C446,170 466,172 480,172V200Z', palms: [[36, 164, 1.15], [64, 159, 0.85], [296, 164, 1.05], [330, 168, 0.8]] }
  };
  function land() { return { Warlock: 'isles', Druid: 'wood' }[html.getAttribute('data-cls')] || 'rock'; }
  /* A fir from its tip down to y1, w wide at the foot, as points for a path. */
  function fir(c, y0, y1, w) {
    var h = y1 - y0, n = Math.max(3, Math.min(6, Math.round(h / 15))), l = [[c, y0]], r = [];
    for (var i = 1; i <= n; i++) { var y = y0 + h * i / n, a = w / 2 * (0.24 + 0.76 * i / n); l.push([c - a, y]); r.push([c + a, y]); if (i < n) { l.push([c - a * 0.5, y - 1.5]); r.push([c + a * 0.5, y - 1.5]); } }
    return l.concat(r.reverse());
  }
  function poly(p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join('L') + 'Z'; }
  RIDGE.wood = (function () {
    var far = 'M0,200V128C26,120 40,96 62,84L70,79L79,86C98,108 112,120 136,124C160,128 176,108 196,84L214,64L222,58L232,66L250,92C268,116 286,126 312,126C336,126 350,110 368,96L378,90L388,97C408,116 430,130 456,130L480,128V200Z', mid = 'M0,200V172C120,166 200,176 300,170C380,166 430,174 480,172V200Z';
    [[8, 44], [31, 62], [52, 40], [92, 34], [113, 56], [137, 70], [160, 46], [204, 38], [226, 58], [246, 42], [287, 50], [309, 72], [333, 54], [354, 36], [398, 42], [419, 64], [443, 50], [466, 38]].forEach(function (t) { mid += poly(fir(t[0], 176 - t[1], 178, t[1] * 0.52).reverse()); });  /* reversed, to wind the same way as the ground: overlaps fill */
    return { far: far, mid: mid, palms: [] };
  })();
  var PALM = 'M0,2C2,-14 1,-26 6,-40M6,-40C-4,-46 -12,-42 -16,-34M6,-40C0,-50 -8,-52 -16,-50M6,-40C10,-52 20,-52 26,-46M6,-40C16,-44 24,-38 26,-30M6,-40C8,-48 8,-54 4,-58';
  function ridges(W, base, size) {
    if (size) return '<g transform="translate(0,' + base + ') scale(' + size + ')">' + ridges(W / size, 0) + '</g>';
    var r = RIDGE[land()], o = '';
    for (var x = 0, i = 0; x < W; x += 479, i++) {  /* each strip overlaps the last by a pixel, so no join shows */
      o += '<g transform="translate(' + (i % 2 ? x + 480 : x) + ',' + (base - 200) + ')' + (i % 2 ? ' scale(-1,1)' : '') + '"><path class="far" d="' + r.far + '"/>' +
        r.palms.map(function (p) { return '<path class="palm" transform="translate(' + p[0] + ',' + p[1] + ') scale(' + p[2] + ')" d="' + PALM + '"/>'; }).join('') + '<path class="mid" d="' + r.mid + '"/></g>';
    }
    return o;
  }
  function f1(n) { return n.toFixed(1); }
  /* Land standing behind a road that climbs: buttes for a Shaman, hills and palms for a Warlock, firs for a Druid. Each rises above the road where
     it stands, and stops short of anything written above it. road(x, x) is the road's highest point between two places, roof(x, x)
     the lowest thing written there. [offset, width, rise], one every 62 pixels, up to where the road gets steep. */
  var STAND = [[10, 58, 46], [24, 20, 74], [14, 66, 30], [26, 26, 56], [20, 22, 50], [26, 58, 30], [12, 40, 40]], HILL = [[2, 120, 34], [44, 150, 52], [30, 120, 30], [20, 170, 46], [34, 130, 28], [10, 150, 42], [30, 110, 30]], FIRS = [[14, 34, 58], [30, 40, 78], [10, 30, 46], [34, 38, 70], [18, 32, 52], [40, 42, 84], [22, 30, 48]];
  function stand(W, H, road, roof) {
    var kind = land(), isle = kind === 'isles', back = '', front = '';
    for (var i = 0; i * 62 < W * 0.76; i++) {
      var q = { isles: HILL, wood: FIRS, rock: STAND }[kind][i % STAND.length], c = i * 62 + q[0], w = q[1], e = isle ? w * 0.22 : w / 2, a = c - e, b = c + e, y0 = road(a, b), top = Math.max(roof(a - 8, b + 8), y0 - q[2]), h = y0 - top;
      if (h < 14) continue;
      if (isle) {
        var g = '<path class="' + (i % 2 ? 'mid' : 'far') + '" d="M' + f1(c - w * 0.7) + ',' + H + 'C' + [c - w * 0.42, H - (H - top) * 0.3, c - w * 0.27, top, c, top].map(f1).join(',') + 'C' + [c + w * 0.27, top, c + w * 0.42, H - (H - top) * 0.3, c + w * 0.7, H].map(f1).join(',') + 'Z"/>';
        if (i % 2) back += g; else front += (top - 30 > roof(c - 24, c + 26) ? '<path class="palm" transform="translate(' + f1(c) + ',' + f1(top + 4) + ') scale(.72)" d="' + PALM + '"/>' : '') + g;
        continue;
      }
      if (kind === 'wood') {  /* a tall fir, with a shorter one each side of it standing further back */
        var on = Math.max(road(a, a), road(b, b)) + 10;
        front += '<path class="far" d="' + poly(fir(c, top, on, w * Math.min(1, (on - top) / 60))) + '"/>';
        [[-0.72, 0.62], [0.78, 0.74]].forEach(function (z) { var x = c + z[0] * w, f = Math.max(road(x - 6, x - 6), road(x + 6, x + 6)) + 10, t = Math.max(roof(x - 10, x + 10), f - (on - top) * z[1]); if (f - t > 22) back += '<path class="mid" d="' + poly(fir(x, t, f, (f - t) * 0.52)) + '"/>'; });
        continue;
      }
      var foot = top + (H - top) * 0.62, d = '<path class="' + (i % 2 ? 'far' : 'mid') + '" d="M' + [a - 34, H].map(f1) + 'L' + [a - 5, foot].map(f1) + 'L' + [a, top + 6].map(f1) + 'L' + [a + 4, top + 0.5].map(f1) + 'L' + [b - 7, top].map(f1) + 'L' + [b - 2, top + 7].map(f1) + 'L' + [b + 6, foot].map(f1) + 'L' + [b + 38, H].map(f1) + 'Z"/>';
      if (i % 2) front += d; else back += d;
    }
    return back + front;
  }
  /* A smooth line through the points that never overshoots them. */
  function curve(p) {
    var n = p.length, d = [], m = [], s = f1(p[0][0]) + ',' + f1(p[0][1]), i;
    for (i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / ((p[i + 1][0] - p[i][0]) || 1));
    for (i = 0; i < n; i++) m.push(i === 0 ? d[0] || 0 : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    for (i = 0; i < n - 1; i++) {
      var h = (p[i + 1][0] - p[i][0]) / 3;
      s += 'C' + [p[i][0] + h, p[i][1] + m[i] * h, p[i + 1][0] - h, p[i + 1][1] - m[i + 1] * h, p[i + 1][0], p[i + 1][1]].map(f1).join(',');
    }
    return s;
  }
  function area(p, W, H) { return 'M0,' + H + 'V' + f1(p[0][1]) + 'L' + curve(p) + 'L' + W + ',' + f1(p[p.length - 1][1]) + 'V' + H + 'Z'; }
  function pin(x, y, r, t, soft) {
    return '<circle class="' + (soft ? 'stop' : 'pin') + '" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '"/><text class="' + (soft ? 'pin-soft-n' : 'pin-n') + '" x="' + f1(x) + '" y="' + f1(y + r * 0.31) + '" text-anchor="middle">' + esc(t) + '</text>';
  }
  function text(x, y, s, o) { o = o || {}; return '<text' + (o.cls ? ' class="' + o.cls + '"' : '') + ' x="' + f1(x) + '" y="' + f1(y) + '"' + (o.end ? ' text-anchor="end"' : o.mid ? ' text-anchor="middle"' : '') + '>' + s + '</text>'; }
  /* Rough width of a label, for keeping labels apart. */
  function wide(s, k) { return s.length * 6.9 * k; }
  /* A label's real width, in pixels. */
  var pen = null;
  function tw(s, px, weight) {
    try { pen = pen || document.createElement('canvas').getContext('2d'); pen.font = weight + ' ' + px + 'px Overpass, "Segoe UI", "Helvetica Neue", Arial, sans-serif'; return pen.measureText(s).width; } catch (e) { return String(s).length * px * 0.56; }
  }

  var KINDS = {
    /* The road from your level to 60. data: [[level, value], ...]; stops: [[level, name], ...]; say(level, value): what a tap shows. */
    climb: function (s, W, k) {
      var H = 198 + 32 * k, pad = Math.max(20, (W - 992) / 2 + 20), r = 15.5 * k, x0 = pad + r, x1 = W - pad - r, a = s.now, b = s.to, low0 = s.at(a) - (s.at(b) - s.at(a)) * 0.08, top = s.at(b) - low0, base = H - 20 * k - r;
      var X = function (l) { return b > a ? x0 + (l - a) / (b - a) * (x1 - x0) : x1; }, Y = function (l) { return b > a ? base - (s.at(l) - low0) / top * (base - r - 3) : base; }, p = [], l, g, back = '';
      for (l = a; l < b; l++) p.push([X(l), Y(l)]);
      p.push([X(b), Y(b)]);
      g = '<path class="land" d="' + (p.length > 1 ? area(p, W, H) : 'M0,' + H + 'V' + f1(base) + 'H' + W + 'V' + H + 'Z') + '"/>';
      if (p.length > 1) g += '<path class="route" d="M' + curve(p) + '"/>';
      /* the next stops: the nearest has the highest label, so no line crosses another label */
      var line = 21 * k, st = s.stops.filter(function (q) { return q[0] > a && q[0] < b; }).slice(0, W > 700 ? 5 : 3), low;
      for (;;) {
        low = H * 0.62;
        st.forEach(function (q) { var end = X(q[0]) + 14 + wide(q[0] + ' ' + q[1], k); for (var n = q[0]; n <= b && X(n - 1) <= end; n++) low = Math.min(low, Y(n)); });
        if (st.length < 2 || low - 12 - (st.length - 1) * line >= 11 * k) break;
        st.pop();  /* no room for this many names above the road */
      }
      var said = st.map(function (q, i) { return [X(q[0]) + 7, X(q[0]) + 7 + wide(q[0] + ' ' + q[1], k), Math.max(11 * k, low - 12 - (st.length - 1 - i) * line)]; });
      back = p.length > 1 ? stand(W, H, function (u, v) { var m = H; p.forEach(function (q, i) { if (q[0] >= u - 6 && q[0] <= v + 6 || (i === 0 && q[0] >= u) || (p[i + 1] && q[0] < u && p[i + 1][0] > v)) m = Math.min(m, q[1]); }); return m; },
        function (u, v) { return said.reduce(function (m, q) { return q[0] < v && q[1] > u ? Math.max(m, q[2] + 9 * k) : m; }, 10); }) : ridges(W, base + 14);
      st.forEach(function (q, i) {
        var x = X(q[0]), y = said[i][2];
        g += '<path class="lead" d="M' + f1(x) + ',' + f1(Y(q[0]) - 8) + 'V' + f1(y - 9 * k) + '"/><circle class="stop" cx="' + f1(x) + '" cy="' + f1(Y(q[0])) + '" r="5.5"/>' + text(x + 7, y, '<tspan class="strong">' + q[0] + '</tspan> ' + esc(q[1]));
      });
      g += (b > a ? pin(X(b), Y(b), r, b, true) : '') + pin(X(a), Y(a), r, a);
      if (s.foot && b > a) g += text(X(a) - r, Y(a) + r + 15 * k, esc(s.foot[0]), { cls: 'soft' }) + text(X(b) + r, Y(b) + r + 18 * k, esc(s.foot[1]), { cls: 'soft', end: true });
      return { H: H, g: back + g, near: function (x) { var l3 = Math.max(a, Math.min(b, Math.round(a + (x - x0) / ((x1 - x0) || 1) * (b - a)))); return { x: X(l3), y: Y(l3), t: s.say(l3, s.at(l3)) }; } };
    },
    /* What things are worth, dearest first. items: [{n: name, v: value, t: text, a: 'sell' | 'craft' | 'vendor', w: the word for it, go: id}, ...] */
    peaks: function (s, W, k) {
      var pad = Math.max(14, (W - 992) / 2 + 14), n = Math.min(s.items.length, Math.max(3, Math.min(8, Math.floor((W - 2 * pad) / (86 * k))))), col = (W - 2 * pad) / n, foot = 58 * k, H = 176 + foot, base = H - foot, g = ridges(W, base + 22), it = s.items.slice(0, n), top = it[0].v;
      var hOf = function (x) { return 14 + x.v / top * (base - 66 * k); }, xs = it.map(function (x, i) { return pad + (i + 0.5) * col; });
      g += '<path class="land" d="M0,' + H + 'V' + base + 'H' + W + 'V' + H + 'Z"/>';
      it.forEach(function (x, i) {
        var c = xs[i], y = base - hOf(x), w = col * 0.72;
        g += '<path class="land" d="M' + f1(c - w) + ',' + f1(base + 1) + 'C' + [c - w * 0.42, base + 1, c - w * 0.2, y, c, y].map(f1).join(',') + 'C' + [c + w * 0.2, y, c + w * 0.42, base + 1, c + w, base + 1].map(f1).join(',') + 'Z"/>';
      });
      it.forEach(function (x, i) {
        var c = xs[i], y = base - hOf(x), nm = x.n.split(' '), l1 = nm[0], l2 = nm.slice(1).join(' ');
        if (nm.length > 2 && (nm[0] + ' ' + nm[1]).length <= 13) { l1 = nm[0] + ' ' + nm[1]; l2 = nm.slice(2).join(' '); }
        var fit = Math.floor((col - 4) / (6.6 * k)); if (l2.length > fit) l2 = l2.slice(0, fit - 1) + '…';
        g += '<g data-go="' + x.go + '"><rect x="' + f1(c - col / 2) + '" y="0" width="' + f1(col) + '" height="' + H + '" fill="transparent"/><path class="route" d="M' + f1(c) + ',' + f1(y) + 'V' + f1(y - 17 * k) + '" style="stroke-width:2;stroke:var(--ink-2)"/><path class="f-' + x.a + '" d="M' + f1(c) + ',' + f1(y - 19 * k) + 'l' + f1(14 * k) + ',' + f1(4.5 * k) + 'l' + f1(-14 * k) + ',' + f1(4.5 * k) + 'z"/>' +
          text(c, y - 25 * k, esc(x.t), { cls: 'strong', mid: 1 }) + text(c, base + 15 * k, esc(l1), { mid: 1 }) + (l2 ? text(c, base + 30 * k, esc(l2), { mid: 1 }) : '') + text(c, base + (l2 ? 46 : 31) * k, esc(x.w), { cls: 'strong t-' + x.a, mid: 1 }) + '</g>';
      });
      return { H: H, g: g };
    },
    /* One trade, against the item's last week. days: [[low, high, name], ...], oldest first and today last. Each is a bar from the
       day's lowest price to its highest, green where it's at or over the selling price (not when plain). buy, sell: prices; now, list:
       what to call them, [words, price]; gain: what each one makes, [amount, words, shorter words]; top: where the scale stops (a bar
       that goes on past it gets a point); one: the data has a single price a day. */
    trade: function (s, W, k) {
      var pad = Math.max(20, (W - 992) / 2 + 20), wideish = W >= 640, n = s.days.length, all = s.days.map(function (d) { return d[0]; }).concat([s.buy, s.sell]), lo = Math.min.apply(null, all), cap = s.top, P = wideish ? 190 : 168, line = 15.5 * k, y0 = lo - (cap - lo) * 0.08;
      /* the words on the right: on a wide screen each is one line. The cost's go under its line, so the scale leaves them room */
      var sellT = wideish ? [s.list.join(' ')] : s.list, buyT = wideish ? [s.now.join(' ')] : s.now, x9 = W - pad, room = (buyT.length * line + 9 * k) / P;
      if ((s.buy - y0) / (cap - y0) < room) y0 = (s.buy - room * cap) / (1 - room);
      var step = 1, raw = (cap - y0) / 3.4;
      while (step * 10 <= raw) step *= 10;
      step *= raw / step >= 5 ? 5 : raw / step >= 2 ? 2 : 1;
      var grid = [];
      for (var g0 = Math.max(1, Math.ceil(y0 / step)) * step; g0 <= cap; g0 += step) if ((g0 - y0) / (cap - y0) * P > 9 * k) grid.push([g0, s.money(g0)]);  /* no label down in the ground */
      var gut = Math.max.apply(null, grid.map(function (g) { return tw(g[1], 12 * k, 400); }).concat([0])) + 10;
      var R = 17 + Math.max.apply(null, sellT.concat(buyT).map(function (t) { return tw(t, 13 * k, 800); }).concat([tw(s.gain[0], 15 * k, 800), tw(wideish ? s.gain[1] : s.gain[2], 13 * k, 400)]));
      var xr = x9 - R, x0 = pad + gut, col = (xr - x0) / n, bw = Math.max(5, Math.min(30, col * 0.62)), over = (cap - s.sell) / (cap - y0) * P, headroom = Math.max(6, sellT.length * line + 9 * k - over);
      var base = headroom + P, H = base + 30 * k, Y = function (v) { return base - (Math.min(v, cap) - y0) / (cap - y0) * P; }, X = function (i) { return x0 + (i + 0.5) * col; }, ys = Y(s.sell), yb = Y(s.buy), g = '';
      grid.forEach(function (q) { g += '<path class="grid" d="M' + f1(x0) + ',' + f1(Y(q[0])) + 'H' + f1(xr) + '"/>' + text(pad, Y(q[0]) + 4 * k, esc(q[1]), { cls: 'tick' }); });
      s.days.forEach(function (d, i) {
        var x = X(i), a = Y(d[0]), b = Y(d[1]), open = d[1] > cap, r = Math.min(4, bw / 2), up = !s.plain;
        if (s.one) {
          var c = up && d[1] >= s.sell ? 'bar-on' : 'bar', q = Math.min(5.5, bw / 2);
          g += open ? '<path class="' + c + '" d="M' + f1(x) + ',' + f1(b - 2) + 'L' + f1(x + q * 1.15) + ',' + f1(b + q * 1.8) + 'H' + f1(x - q * 1.15) + 'Z"/>' : '<circle class="' + c + '" cx="' + f1(x) + '" cy="' + f1(b) + '" r="' + f1(q) + '"/>';
          return;
        }
        if (a - b < 5) { a = Math.min(base - 1, (a + b) / 2 + 2.5); b = a - 5; }
        var box = function (cls, top, foot, tip, round) {  /* tip: 1 when the bar goes on over the top of the scale, 2 when it goes on over the line. round: its foot is the day's lowest price */
          var l = x - bw / 2, e = x + bw / 2, t = tip === 2 ? 'V' + f1(top) + 'H' + f1(e) : tip ? 'L' + f1(l) + ',' + f1(top + bw * 0.42) + 'L' + f1(x) + ',' + f1(top) + 'L' + f1(e) + ',' + f1(top + bw * 0.42) : 'V' + f1(top + r) + 'Q' + f1(l) + ',' + f1(top) + ' ' + f1(l + r) + ',' + f1(top) + 'H' + f1(e - r) + 'Q' + f1(e) + ',' + f1(top) + ' ' + f1(e) + ',' + f1(top + r);
          return '<path class="' + cls + '" d="M' + f1(l) + ',' + f1(round ? foot - r : foot) + t + 'V' + f1(round ? foot - r : foot) + (round ? 'Q' + f1(e) + ',' + f1(foot) + ' ' + f1(e - r) + ',' + f1(foot) + 'H' + f1(l + r) + 'Q' + f1(l) + ',' + f1(foot) + ' ' + f1(l) + ',' + f1(foot - r) : '') + 'Z"/>';
        };
        if (!up || d[1] < s.sell) g += box('bar', b, a, open, true);
        else if (d[0] >= s.sell) g += box('bar-on', b, a, open, true);
        else g += box('bar', ys + 3, Math.max(a, ys + 8), 2, true) + box('bar-on', Math.min(b, ys - 3), ys, open, false);
      });
      g += '<path class="land" d="M0,' + H + 'V' + f1(base) + 'H' + W + 'V' + H + 'Z"/>';
      /* the days' names, counted back from today so that none touch */
      var every = 1, nameW = Math.max.apply(null, s.days.slice(0, -1).map(function (d) { return tw(d[2], 12 * k, 400); }).concat([0])) + 3, last = s.days[n - 1][2];
      while (every < n && every * col < nameW) every++;
      s.days.forEach(function (d, i) { if (i < n - 1 && (n - 1 - i) % every === 0) g += text(X(i), base + 19 * k, esc(d[2]), { cls: 'soft tick', mid: 1 }); });
      g += text(Math.max(X(n - 1) - tw(last, 13 * k, 800) / 2, X(n - 1 - every) + nameW / 2 + 4), base + 19 * k, esc(last), { cls: 'strong tick' });
      /* the trade: what it costs now, the price to sell at, and what's left in between */
      var ax = xr + 5, tx = xr + 17, gap = yb - ys;
      g += '<path class="sell-l" d="M' + f1(x0) + ',' + f1(ys) + 'H' + f1(x9) + '"/><path class="buy-l" d="M' + f1(X(n - 1)) + ',' + f1(yb) + 'H' + f1(x9) + '"/><circle class="dot" cx="' + f1(X(n - 1)) + '" cy="' + f1(yb) + '" r="6"/>';
      if (gap > 16) g += '<path class="gain" d="M' + f1(ax) + ',' + f1(yb - 3) + 'V' + f1(ys + 9) + 'M' + f1(ax - 4.5) + ',' + f1(ys + 10.5) + 'L' + f1(ax) + ',' + f1(ys + 4.5) + 'L' + f1(ax + 4.5) + ',' + f1(ys + 10.5) + '"/>';
      sellT.forEach(function (t, i) { g += text(tx, ys - 7 * k - (sellT.length - 1 - i) * line, esc(t), { cls: 'strong' }); });
      buyT.forEach(function (t, i) { g += text(tx, yb + 15 * k + i * line, esc(t), { cls: 'strong' }); });
      var words = wideish ? s.gain[1] : s.gain[2], mid = (ys + yb) / 2;
      if (gap >= 38 * k) g += text(tx, mid - 1 * k, esc(s.gain[0]), { cls: 'made' }) + text(tx, mid + 14 * k, esc(words));
      else if (gap >= 20 * k) g += text(tx, mid + 5 * k, esc(s.gain[0]), { cls: 'made' });
      return { H: H, g: g, near: function (x) { if (x < x0 - 4 || x > xr + 4) return null; var i = Math.max(0, Math.min(n - 1, Math.floor((x - x0) / col))); return { x: X(i), y: Y(s.days[i][1]), t: s.say(i) }; } };
    },
    /* Only scenery, under the title of the other pages. */
    low: function (s, W) { return { H: 84, g: ridges(W, 84, 0.56) + '<path class="land" d="M0,84V78C' + [W * 0.25, 70, W * 0.4, 82, W * 0.62, 77].map(f1).join(',') + 'C' + [W * 0.8, 73, W * 0.9, 78, W, 75].map(f1).join(',') + 'V84Z"/>' }; }
  };
  function draw(el) {
    var s = el.__scene, W = el.clientWidth;
    if (!s || !W) return;
    var k = parseFloat(getComputedStyle(html).fontSize) / 16 || 1, d = KINDS[s.kind](s, W, k);
    el.__w = W; el.__d = d;
    el.innerHTML = '<svg width="' + W + '" height="' + Math.round(d.H) + '" viewBox="0 0 ' + W + ' ' + Math.round(d.H) + '" aria-hidden="true">' + d.g + (d.near ? '<g class="read" visibility="hidden"><line class="rule" y1="0" y2="' + Math.round(d.H) + '"/><circle class="dot" r="5.5"/></g>' : '') + '</svg>' + (d.near ? '<div class="tip" hidden></div>' : '');
  }
  function read(el, x) {
    var d = el.__d, q = d && d.near ? d.near(x) : null, g = el.querySelector('.read'), tip = el.querySelector('.tip');
    if (!g || !tip) return;
    if (!q) { g.setAttribute('visibility', 'hidden'); tip.hidden = true; return; }
    g.setAttribute('visibility', 'visible');
    g.firstChild.setAttribute('x1', q.x); g.firstChild.setAttribute('x2', q.x); g.lastChild.setAttribute('cx', q.x); g.lastChild.setAttribute('cy', q.y);
    tip.innerHTML = q.t; tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(el.clientWidth - tip.offsetWidth - 8, q.x - tip.offsetWidth / 2)) + 'px';
    tip.style.top = (q.y - tip.offsetHeight - 16 > 0 ? q.y - tip.offsetHeight - 16 : q.y + 18) + 'px';
  }
  function hide(el) { var g = el.querySelector('.read'), t = el.querySelector('.tip'); if (g) g.setAttribute('visibility', 'hidden'); if (t) t.hidden = true; }
  var ro = null;
  try { ro = new ResizeObserver(function (l) { l.forEach(function (x) { if (x.target.clientWidth && x.target.clientWidth !== x.target.__w) draw(x.target); }); }); } catch (e) {}
  /* Put a landscape (or the Trader's figure) in el, or change the one there. spec.kind: climb, peaks, trade or low; spec.label describes it for a screen reader. */
  function scene(el, spec) {
    if (!el) return;
    var first = !el.__scene;
    el.__scene = spec;
    if (!spec) { el.innerHTML = ''; return; }
    if (spec.label) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', spec.label); } else el.setAttribute('aria-hidden', 'true');
    draw(el);
    if (!first) return;
    if (ro) ro.observe(el); else window.addEventListener('resize', function () { draw(el); });
    el.addEventListener('pointermove', function (e) { read(el, e.clientX - el.getBoundingClientRect().left); });
    el.addEventListener('pointerdown', function (e) { read(el, e.clientX - el.getBoundingClientRect().left); });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(el); });
  }
  document.addEventListener('pointerdown', function (e) { Array.prototype.forEach.call(document.querySelectorAll('.scene'), function (el) { if (!el.contains(e.target)) hide(el); }); });
  function redraw() { Array.prototype.forEach.call(document.querySelectorAll('.scene'), draw); }
  Array.prototype.forEach.call(document.querySelectorAll('.scene.low'), function (el) { scene(el, { kind: 'low' }); });
  document.addEventListener('wowf:scale', redraw);
  document.addEventListener('wowf:char-changed', redraw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw, function () {});
  window.WOWF_LOOK = { esc: esc, row: row, go: go, lines: lines, facts: facts, bars: bars, fill: fill, scene: scene, redraw: redraw };
})();
