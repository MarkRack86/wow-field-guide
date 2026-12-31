/* The road to 60 at the foot of the Build tab: every talent of the spec in the order the plan takes it, with what it does and why
   it's there, and how you fight at the end of each stretch. tools/roads/build.py makes each road (roads/<spec>.html) from plans.js, the
   file Build reads as well, so the two always agree. It's put in a tree of its own (a shadow root), because it brings its own styles.
   window.WOWF_ROAD.show({id, lede, say, now, points}) is called by build.js: say is HTML about where the character is on it, now
   its level (0 when this spec hasn't opened yet), points how many of the plan's points it has, or null when they aren't the plan's. */
(function () {
  'use strict';
  var M = window.WOWF_M, LOOK = window.WOWF_LOOK, box = document.getElementById('bb-road'), words = document.getElementById('bb-road-say'), host = document.getElementById('bb-road-map');
  if (!M || !LOOK || !box || !words || !host || !host.attachShadow) return;
  var esc = M.esc, tree = host.attachShadow({ mode: 'open' }), want = null, have = '', got = {}, busy = {}, eye = null, then = null;
  var OPEN = M.store.get('wowf-road', {});  /* which stretches are open, by spec */
  if (!OPEN || typeof OPEN !== 'object') OPEN = {};
  function all(s, r) { return Array.prototype.slice.call((r || tree).querySelectorAll(s)); }
  var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M7 3L21 7.5L7 12Z" fill="#e2482f"/></svg>';

  /* Where the character is: the stones it has, a word on each stretch, and a flag at the talent it's on. */
  function paint() {
    var L = want.now, pts = want.points;
    all('.rib i').forEach(function (c, i) { c.classList.toggle('on', pts == null ? i < L - 9 : i < pts); });
    all('.here').forEach(function (p) { p.parentNode.removeChild(p); });
    all('details[data-a]').forEach(function (d) {
      var a = +d.getAttribute('data-a'), z = +d.getAttribute('data-z'), on = L >= a && L <= z;
      d.querySelector('.state').textContent = on ? 'You’re here, at level ' + L : L > z ? 'Done' : 'From level ' + a;
      d.classList.toggle('done', L > z);
      if (!on) return;
      var s = all('.stop:not(.once)', d).filter(function (x) { return +x.getAttribute('data-a') <= L && L <= +x.getAttribute('data-z'); })[0];
      if (s) s.querySelector('.bd').insertAdjacentHTML('beforeend', '<p class="here">' + FLAG + '<span>You’re here, at level ' + L + '.</span></p>');
    });
  }
  function put(id) {
    tree.innerHTML = got[id]; have = id;
    var l = OPEN[id] || [];
    all('details.ch').forEach(function (d, i) {
      if (l.indexOf(i) >= 0) d.open = true;
      d.addEventListener('toggle', function () { OPEN[id] = all('details.ch').map(function (x, k) { return x.open ? k : -1; }).filter(function (k) { return k >= 0; }); M.store.set('wowf-road', OPEN); });
      var b = d.querySelector('.shut');
      if (b) b.addEventListener('click', function () { d.open = false; var s = d.querySelector('summary'); s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'center' }); });
    });
    /* pictures move only while they're on screen */
    if (eye) eye.disconnect();
    if ('IntersectionObserver' in window) {
      eye = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); }); });
      all('.sc,.fg').forEach(function (e) { eye.observe(e); });
    }
    paint();
    if (then) { var f = then; then = null; f(); }
  }
  function show(o) {
    want = o; box.hidden = !o;
    if (!o) return;
    LOOK.fill(words, '<p>' + esc(o.lede) + '</p>' + o.say + '<p class="also-go"><button type="button" class="linkish" data-goto="talents">Open the talent trees</button> <a href="roads.html#' + o.id + '">See all six roads</a></p>');
    if (have === o.id) return paint();
    if (got[o.id]) return put(o.id);
    if (have) { tree.innerHTML = ''; have = ''; }  /* not the other spec's road while this one is on its way */
    if (busy[o.id]) return;
    busy[o.id] = 1;
    fetch('roads/' + o.id + '.html', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function (t) {
      got[o.id] = t; busy[o.id] = 0;
      if (want && want.id === o.id) put(o.id);
    }).then(null, function () {
      busy[o.id] = 0;
      if (want && want.id === o.id && have !== o.id) { tree.innerHTML = ''; have = ''; words.insertAdjacentHTML('beforeend', '<p class="note">The road couldn’t load just now. Try opening the page again later.</p>'); }
    });
  }
  /* Open the stretch a talent is on and bring it into view, for the search. */
  function find(name) {
    var s = all('.stop').filter(function (x) { return x.getAttribute('data-n') === name; })[0];
    if (!s) return;
    s.closest('details').open = true;
    s.scrollIntoView({ block: 'center' });
    var h = s.querySelector('h4,h5'); h.tabIndex = -1; h.focus({ preventScroll: true });
    s.classList.add('found'); setTimeout(function () { s.classList.remove('found'); }, 2400);
  }
  window.WOWF_ROAD = { show: show, find: function (id, name) { if (have === id) find(name); else then = function () { find(name); }; } };
})();
