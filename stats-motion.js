/* «ملعب الإحصاء» motion layer for the statistics lab.
   Lenis smooth scrolling synced with GSAP ScrollTrigger, a live Galton board in the hero (squares stack into their bins),
   split headline, count-up readouts, and scroll reveals for every page. Reduced-motion viewers get static visuals. */
(function () {
  var G = window.gsap, ST = window.ScrollTrigger, SPLIT = window.SplitText, hover = matchMedia('(hover: hover)').matches, wipe = null, firstEnter = true, late = !!window.__painted;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, on = !!G && !reduce;
  if (G && ST) G.registerPlugin(ST);
  if (G && SPLIT) G.registerPlugin(SPLIT);
  var lenis = null;
  if (on && window.Lenis && ST) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
    document.documentElement.classList.add('lenis');
  }
  // keep native scroll inside dialogs, sheets and scrolling panes
  function preventLenis(root) { (root || document).querySelectorAll('.modal,.sheet,.ov,[role="dialog"],.dlg,.sd2,.out,.grid-wrap,.tw,.codebox,#aiPanel').forEach(function (n) { n.setAttribute('data-lenis-prevent', ''); }); }

  /* ---------- Galton board, drawn as the room's motif ----------
     Every ball is one square that falls through a lattice of pegs and is stacked in its bin, so the distribution builds
     up one observation at a time. Under the axis: the mean as a gold cell and its 95% interval (mean ± 1.96·σ/√n).
     When the tallest bin is full the board holds for a moment, then starts a new sample. Colours come from the theme. */
  function galton(cv) {
    var ctx = cv.getContext('2d'), rows = 11, bins = rows + 1, counts = new Array(bins).fill(0), balls = [], raf = 0, w = 0, h = 0, dead = false, hold = 0, frame = 0, col = {};
    function colours() { var cs = getComputedStyle(cv); col = { deep: cs.getPropertyValue('--s-deep').trim() || '#0A6E73', ink: cs.getPropertyValue('--s-ink').trim() || '#0E1A1B', ink2: cs.getPropertyValue('--s-ink-2').trim() || '#33403F', dot: cs.getPropertyValue('--dot').trim() || 'rgba(10,110,115,.22)', gold: cs.getPropertyValue('--accent').trim() || '#D6A23C', onGold: cs.getPropertyValue('--on-accent').trim() || '#0E1A1B' }; }
    function fit() { var r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.max(1, w * devicePixelRatio); cv.height = Math.max(1, h * devicePixelRatio); ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
    function geom() { var dx = Math.min(w / (bins + 2), 34), top = Math.max(34, h * 0.14), bottom = h * 0.46, dy = (bottom - top) / rows, cell = Math.max(4, Math.min(10, dx * 0.34)), axis = h - 40; return { top: top, bottom: bottom, dx: dx, dy: dy, cx: w / 2, cell: cell, axis: axis, binTop: bottom + dy, cap: Math.max(4, Math.floor((axis - bottom - dy * 1.2) / (cell + 2))) }; }
    function pegX(g, r, k) { return g.cx + (k - r / 2) * g.dx; }
    function binX(g, i) { return g.cx + (i - bins / 2 + 0.5) * g.dx; }
    function total() { return counts.reduce(function (a, b) { return a + b; }, 0); }
    function moments() { var n = total(), m = 0, v = 0; if (!n) return null; counts.forEach(function (c, i) { m += c * i; }); m /= n; counts.forEach(function (c, i) { v += c * (i - m) * (i - m); }); v = n > 1 ? v / (n - 1) : 0; return { n: n, m: m, sd: Math.sqrt(v) }; }
    function readouts() { var o = moments(), N = document.getElementById('galN'), M = document.getElementById('galM'), S = document.getElementById('galS'); if (N) N.textContent = o ? o.n : 0; if (M) M.textContent = o ? o.m.toFixed(2) : '—'; if (S) S.textContent = o ? o.sd.toFixed(2) : '—'; }
    function draw() {
      if (dead) return; frame++; if (frame % 30 === 1) colours();
      var g = geom(); ctx.clearRect(0, 0, w, h);
      // pegs: the dot lattice
      ctx.fillStyle = col.ink2; ctx.globalAlpha = 0.55;
      for (var r = 0; r < rows; r++) for (var k = 0; k <= r; k++) ctx.fillRect(pegX(g, r, k) - 1.5, g.top + r * g.dy - 1.5, 3, 3);
      ctx.globalAlpha = 1;
      // stacked observations: one square each
      ctx.fillStyle = col.deep;
      for (var i = 0; i < bins; i++) for (var s = 0; s < counts[i]; s++) ctx.fillRect(binX(g, i) - g.cell / 2, g.axis - 3 - (s + 1) * (g.cell + 2), g.cell, g.cell);
      // axis, then the mean cell and its 95% interval
      ctx.fillStyle = col.ink2; ctx.globalAlpha = 0.6; ctx.fillRect(g.cx - bins / 2 * g.dx, g.axis, bins * g.dx, 1); ctx.globalAlpha = 1;
      var o = moments();
      if (o && o.n > 2) {
        var mx = g.cx + (o.m - bins / 2 + 0.5) * g.dx, ci = 1.96 * o.sd / Math.sqrt(o.n) * g.dx, y = g.axis + 18;
        ctx.fillStyle = col.ink; ctx.fillRect(mx - ci, y - 1, Math.max(2, 2 * ci), 2); ctx.fillRect(mx - ci, y - 5, 1.5, 10); ctx.fillRect(mx + ci - 1.5, y - 5, 1.5, 10);
        ctx.fillStyle = col.gold; ctx.fillRect(mx - 6, y - 6, 12, 12); ctx.strokeStyle = col.onGold; ctx.lineWidth = 1.5; ctx.strokeRect(mx - 6, y - 6, 12, 12);
      }
      // falling squares
      ctx.fillStyle = col.deep;
      for (var b = balls.length - 1; b >= 0; b--) {
        var q = balls[b]; q.t += 0.075;
        if (q.t >= 1) { q.t = 0; q.prev = [pegX(g, q.r, q.k), g.top + q.r * g.dy]; q.r++; if (q.r > rows) { counts[q.k]++; balls.splice(b, 1); readouts(); continue; } if (Math.random() < 0.5) q.k++; }
        var p0 = q.prev || [g.cx, g.top - g.dy], x1 = q.r < rows ? pegX(g, q.r, q.k) : binX(g, q.k), y1 = q.r < rows ? g.top + q.r * g.dy : g.binTop;
        var bx = p0[0] + (x1 - p0[0]) * q.t, by = p0[1] + (y1 - p0[1]) * q.t - Math.sin(q.t * Math.PI) * g.dy * 0.3;
        ctx.fillRect(bx - g.cell / 2, by - g.cell / 2, g.cell, g.cell);
      }
      if (!on) return;
      if (Math.max.apply(null, counts) >= g.cap) { if (!hold) hold = 110; }
      if (hold) { if (--hold === 0) { counts = counts.map(function () { return 0; }); balls = []; readouts(); } }
      else if (Math.random() < 0.09) balls.push({ r: 0, k: 0, t: 0 });
      raf = requestAnimationFrame(draw);
    }
    colours(); fit(); addEventListener('resize', fit);
    if (!on) { var g0 = geom(); while (Math.max.apply(null, counts) < g0.cap) { var k0 = 0; for (var r2 = 0; r2 < rows; r2++) if (Math.random() < 0.5) k0++; counts[k0]++; } readouts(); draw(); }
    else draw();
    return function () { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); };
  }

  /* ---------- page enter + reveals ---------- */
  var stopGalton = null;
  function enter(view) {
    preventLenis(view);
    var cv = view.querySelector('#galton');
    if (stopGalton && !cv) { stopGalton(); stopGalton = null; }
    if (cv && !cv.dataset.on) { cv.dataset.on = '1'; if (stopGalton) stopGalton(); stopGalton = galton(cv); }
    if (!on) return;
    if (ST) ST.getAll().forEach(function (t) { if (t.vars && t.vars.id === 'srv') t.kill(); });
    if (!firstEnter) { if (!wipe) { wipe = document.createElement('div'); wipe.className = 'swipe'; document.body.appendChild(wipe); } G.fromTo(wipe, { scaleX: 1, transformOrigin: '0% 50%' }, { scaleX: 0, duration: 0.55, ease: 'expo.inOut' }); }
    var settled = firstEnter && late; // the page was painted before this file arrived: leave what is on screen as it is
    firstEnter = false;
    var h1 = view.querySelector('.sec-hero .sec-h1');
    if (h1 && SPLIT && !h1.dataset.split && !settled) { h1.dataset.split = '1'; var sp = new SPLIT(h1, { type: 'words', mask: 'words' }); G.from(sp.words, { yPercent: 120, duration: 0.9, ease: 'expo.out', stagger: 0.08 }); }
    var hero = view.querySelector('.sec-hero');
    if (hero && !settled) {
      G.from(view.querySelectorAll('.sec-plate,.sec-lead,.sec-act > *,.sec-note,.kpis4 > div'), { autoAlpha: 0, y: 14, duration: 0.5, ease: 'power2.out', stagger: 0.06, delay: 0.2, clearProps: 'all' });
      view.querySelectorAll('.kpis4 dd.num,.kpis4 dd > .num').forEach(function (b) { var m = (b.textContent || '').match(/^(\d+)(.*)$/); if (!m) return; var o = { v: 0 }, end = +m[1], suf = m[2]; G.to(o, { v: end, duration: 1.1, delay: 0.3, ease: 'power2.out', onUpdate: function () { b.textContent = Math.round(o.v) + suf; } }); });
    }
    var items = [].slice.call(view.querySelectorAll('.toolstrip > button, .unit2, .panel, .lcard, .card, .pcard'));
    if (settled) items = items.filter(function (n) { return n.getBoundingClientRect().top > innerHeight; });
    if (ST && items.length) {
      G.set(items, { clipPath: 'inset(0 0 100% 0)', y: 26 });
      ST.batch(items, { id: 'srv', start: 'top 94%', once: true, onEnter: function (b) { G.to(b, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.85, ease: 'expo.out', stagger: 0.06, clearProps: 'clipPath,transform' }); } });
      ST.refresh();
    }
    // lessons path: a progress rail fills as you scroll through the units
    var path = view.querySelector('.ruler');
    if (ST && path && !path.querySelector('.prail')) { var rail = document.createElement('div'); rail.className = 'prail'; path.prepend(rail); G.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { id: 'srv', trigger: path, start: 'top 70%', end: 'bottom 70%', scrub: 0.6 } }); }
    // cards tilt toward the cursor with a moving light
    if (false) [].slice.call(view.querySelectorAll('.toolstrip > button, .pcard')).forEach(function (el) { /* OSOM: no tilt or cursor light */
      if (el.dataset.tilt) return; el.dataset.tilt = '1'; G.set(el, { transformPerspective: 700 });
      var rx = G.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' }), ry = G.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height; rx((0.5 - py) * 8); ry((px - 0.5) * 10); el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%'); });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }
  function boot() {
    var view = document.getElementById('view'); if (!view) return;
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; enter(view); }); }).observe(view, { childList: true });
    enter(view);
    addEventListener('hashchange', function () { if (lenis) lenis.scrollTo(0, { immediate: true }); });
    new MutationObserver(function () { preventLenis(document.body); }).observe(document.body, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
