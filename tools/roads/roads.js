{
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  const roads = all('.road'), tabs = all('.tabs a'), ribs = all('.rb');
  let cur = null, stops = [], cells = [];

  /* One road at a time, named in the address: #affliction, or a talent on it, #affliction-wrack. */
  const go = first => {
    const h = location.hash.slice(1), el = h && document.getElementById(h);
    const road = (el && el.closest('.road')) || roads[0];
    if (road !== cur) {
      cur = road;
      roads.forEach(r => { r.hidden = r !== road; });
      ribs.forEach(r => { r.hidden = r.dataset.r !== road.id; });
      tabs.forEach(t => { if (t.dataset.r === road.id) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
      stops = all('.stop', road);
      cells = all('.rb[data-r="' + road.id + '"] i');
    }
    if (el && el !== road) el.scrollIntoView({ block: 'center' });
    else if (!first) window.scrollTo(0, 0);
    mark();
  };

  /* The ribbon fills as you walk: every point up to the stop in the middle of the screen. */
  let wait = false;
  const mark = () => {
    wait = false;
    const y = window.innerHeight * .55;
    let n = 0;
    for (const s of stops) { if (s.getBoundingClientRect().top > y) break; n += all('.st', s).length; }
    cells.forEach((c, i) => c.classList.toggle('on', i < n));
  };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark);
  addEventListener('hashchange', () => go(false));

  /* Pictures move only while they are on screen. */
  if ('IntersectionObserver' in window) {
    const eye = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
    all('.sc,.fg').forEach(e => eye.observe(e));
  } else all('.sc,.fg').forEach(e => e.classList.add('live'));

  /* In the app: a flag where each character is now, from Blizzard's last read. */
  const flag = (road, c) => {
    const L = +c.level || 0, at = all('.stop:not(.once)', road).find(s => +s.dataset.a <= L && L <= +s.dataset.z);
    if (!at || !c.name) return;
    const p = document.createElement('p');
    p.className = 'here';
    p.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M7 3L21 7.5L7 12Z" fill="#e2482f"/></svg><span></span>';
    p.lastChild.textContent = c.name + ' is here: level ' + L + '.';
    at.querySelector('.bd').append(p);
  };
  const reads = {};
  roads.forEach(r => { const f = r.dataset.read; if (f) (reads[f] = reads[f] || []).push(r); });
  Object.keys(reads).forEach(f => fetch(f).then(r => r.json()).then(c => reads[f].forEach(r => flag(r, c))).catch(() => {}));

  go(true);
}
