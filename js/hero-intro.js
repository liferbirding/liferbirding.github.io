(function () {
  'use strict';
  var html = document.documentElement;
  if (!html.classList.contains('hb-intro')) return;

  function bezier(x1, y1, x2, y2) {
    function at(t, a, b) { return ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t; }
    function slope(t, a, b) { return 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a; }
    return function (x) {
      if (x <= 0 || x >= 1) return x;
      var t = x;
      for (var i = 0; i < 8; i++) { var d = at(t, x1, x2) - x, s = slope(t, x1, x2); if (Math.abs(d) < 1e-5 || !s) break; t -= d / s; }
      return at(t, y1, y2);
    };
  }
  var tok = (getComputedStyle(html).getPropertyValue('--ease-enter').match(/[\d.]+/g) || [0.16, 1, 0.3, 1]).map(Number);
  var enter = bezier(tok[0], tok[1], tok[2], tok[3]);

  function focusBox(art, el, f) {
    var W = art.clientWidth, H = art.clientHeight, pad = 8;
    var x0 = Math.max(4, el.offsetLeft + el.offsetWidth * f[0] - pad), y0 = Math.max(4, el.offsetTop + el.offsetHeight * f[1] - pad);
    var x1 = Math.min(W - 4, el.offsetLeft + el.offsetWidth * f[2] + pad), y1 = Math.min(H - 4, el.offsetTop + el.offsetHeight * f[3] + pad);
    var box = document.createElement('div');
    box.className = 'hb-focus';
    box.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + (x1 - x0) + 'px;height:' + (y1 - y0) + 'px';
    art.appendChild(box);
    return box;
  }

  var GLOW_SRC = { 'hb-eagle': 'eagle', 'hb-flamingo': 'flamingo', 'hb-kookaburra': 'kookaburra' };
  var here = (document.currentScript && document.currentScript.src || '').replace(/js\/hero-intro\.js.*$/, '');
  Object.keys(GLOW_SRC).forEach(function (k) { var im = new Image(); im.src = here + 'img/hero-b/glow-' + GLOW_SRC[k] + '.png'; GLOW_SRC[k] = im.src; });
  function glowFor(art, el, key, r) {
    var g = document.createElement('img');
    g.alt = ''; g.setAttribute('aria-hidden', 'true'); g.src = GLOW_SRC[key];
    g.style.cssText = 'position:absolute;pointer-events:none;opacity:0;left:' + el.offsetLeft + 'px;top:' + el.offsetTop + 'px;width:' + el.offsetWidth + 'px;height:' + el.offsetHeight + 'px;filter:blur(' + (r / 2) + 'px)';
    art.insertBefore(g, el);
    return g;
  }

  var params = new URLSearchParams(window.location.search);
  var REPLAY = params.get('replay') === '1';
  var current = null;

  var y0 = 0;
  function skip(e) {
    if (e.type === 'scroll' && Math.abs(window.scrollY - y0) < 2) return;
    if (current) current.progress(1);
  }
  var SKIP = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'scroll'];
  function arm(on) {
    y0 = window.scrollY;
    SKIP.forEach(function (t) { window[on ? 'addEventListener' : 'removeEventListener'](t, skip, { passive: true, capture: true }); });
  }

  function play() {
    var gsap = window.gsap;
    if (current) { current.progress(1).kill(); }
    var q = function (s) { return document.querySelector(s); };
    var art = q('.hero-art'), dim = q('.hb-dim'), blur = q('#hb-blur feGaussianBlur'), lock = q('.hero-lockup');
    var lk = function (c) { return lock.querySelector('.lk-' + c); };
    var glow = lk('glow'), ring = lk('ring'), sweep = lk('sweep'), outline = lk('outline'), fill = lk('fill'), bar = lk('bar');
    var tagWipe = lk('tag-wipe'), barWipe = lk('bar-wipe');
    var layers = [glow, ring, sweep, outline, fill];
    var birds = [
      { el: q('.hb-eagle'), key: 'hb-eagle', f: [0, 0, 1, 1] },
      { el: q('.hb-flamingo'), key: 'hb-flamingo', f: [0, 0.085, 1, 0.8],  also: [q('.hb-reflect')], ripple: q('.hb-ripple') },
      { el: q('.hb-kookaburra'), key: 'hb-kookaburra', f: [0.02, 0, 0.8, 0.97] }
    ];
    var row = [].slice.call(document.querySelectorAll('.hero-cta > *, .chevron'));
    var bgBlur = { v: 16 };
    blur.setAttribute('stdDeviation', '16');
    var boxes = [];
    var R = window.innerWidth < 900 ? 12 : 20;
    var PEAK = 0.55, HOLD = 0.12;
    var bird = function (b, br) { return 'blur(' + b + 'px) brightness(' + br + ')'; };
    var tl = current = gsap.timeline({ onComplete: function () {
      current = null;
      arm(false);
      boxes.forEach(function (b) { b.remove(); });
      gsap.set(birds.map(function (b) { return b.el; }).concat(row, [q('.hb-reflect'), q('.hb-bg'), lock]), { clearProps: 'filter,transform,opacity' });
      gsap.set(layers, { clearProps: 'all' });
      layers.forEach(function (el) { el.removeAttribute('style'); });
      sweep.setAttribute('x', 0);
      tagWipe.setAttribute('width', 1600); barWipe.setAttribute('width', 1600);
      document.dispatchEvent(new Event('lifer:hero-done'));
    } });
    var wipeAt = function (p) {
      var bx = 100 + 1394.53 * p, tx = 17.5 + 1402.5 * p;
      barWipe.setAttribute('width', bx); tagWipe.setAttribute('width', tx); sweep.setAttribute('x', tx - 150);
    };
    birds.forEach(function (b) { gsap.set(b.el, { filter: bird(14, 0.8) }); });
    gsap.set(q('.hb-reflect'), { filter: 'blur(14px) saturate(0.6) brightness(0.68)' });
    gsap.set(dim, { opacity: 0.3 });
    gsap.set(q('.hb-ripple'), { opacity: 0 });
    gsap.set(lock, { opacity: 1 });
    gsap.set([glow, ring], { opacity: 0, scale: 1.18, svgOrigin: '800 443.5' });
    gsap.set([outline, fill, sweep], { opacity: 0 });
    wipeAt(0);
    gsap.set(row, { filter: 'opacity(0)' });
    gsap.set(q('.hb-bg'), { filter: 'url(#hb-blur)' });

    birds.forEach(function (b, i) {
      var t = 0.15 + i * 0.3;
      var box = focusBox(art, b.el, b.f); boxes.push(box);
      tl.fromTo(box, { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 0.16, ease: enter }, t)
        .to(b.el, { filter: bird(0, 1), duration: 0.35, ease: enter }, t + 0.08)
        .to(box, { opacity: 0, duration: 0.15, ease: 'power1.out' }, t + 0.08 + 0.35 + 0.2);
      var g = glowFor(art, b.el, b.key, R); boxes.push(g);
      tl.to(g, { opacity: PEAK, duration: 0.35, ease: enter }, t + 0.08)
        .to(g, { opacity: 0, duration: 0.4, ease: 'power1.out' }, t + 0.08 + 0.35 + HOLD);
      if (b.also) tl.to(b.also, { filter: 'blur(2.5px) saturate(0.6) brightness(0.85)', duration: 0.35, ease: enter }, t + 0.08);
      if (b.ripple) tl.to(b.ripple, { opacity: 1, duration: 0.35, ease: 'power1.out' }, t + 0.08);
    });
    tl.to(bgBlur, { v: 0, duration: 0.4, ease: 'power2.out', onUpdate: function () { blur.setAttribute('stdDeviation', bgBlur.v.toFixed(2)); } }, 1.15)
      .to(dim, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 1.15)
      .set(q('.hb-bg'), { filter: 'none' }, 1.55);
    var REVEAL = 1.55, SWEEP = REVEAL + 0.85, SWEEP_LEN = 0.75;
    tl.to(glow, { opacity: 0.5, scale: 1, duration: 0.9, ease: 'power3.out' }, REVEAL)
      .to(ring, { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' }, REVEAL)
      .to(outline, { opacity: 1, duration: 0.4, ease: 'power1.out' }, REVEAL + 0.3)
      .to(fill, { opacity: 1, duration: 0.45, ease: 'power1.out' }, REVEAL + 0.45)
      .to(sweep, { opacity: 1, duration: 0.12, ease: 'none' }, SWEEP)
      .to({ p: 0 }, { p: 1, duration: SWEEP_LEN, ease: 'power1.inOut', onUpdate: function () { wipeAt(this.targets()[0].p); } }, SWEEP)
      .to(sweep, { opacity: 0, duration: 0.15, ease: 'none' }, SWEEP + SWEEP_LEN - 0.15)
      .to(row, { filter: 'opacity(1)', duration: 0.35, ease: 'power1.out', stagger: 0.04 }, SWEEP + SWEEP_LEN);
    html.classList.remove('hb-intro');
    arm(true);
  }

  if (REPLAY) {
    var again = document.createElement('button');
    again.type = 'button';
    again.textContent = 'Replay opening';
    again.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:90;height:36px;padding:0 16px;border:1px solid #2B2738;border-radius:999px;background:#1D1A26;color:#FFFFFF;font:600 14px Inter,system-ui,sans-serif;cursor:pointer';
    again.addEventListener('click', function () { if (window.gsap) play(); });
    document.body.appendChild(again);
  }

  var started = false;
  function go() {
    if (started) return;
    if (!window.gsap) { setTimeout(go, 40); return; }
    started = true;
    setTimeout(play, 120);
  }
  if (html.classList.contains('loaded')) go();
  else new MutationObserver(function (m, o) { if (html.classList.contains('loaded')) { o.disconnect(); go(); } }).observe(html, { attributes: true, attributeFilter: ['class'] });
  setTimeout(function () { if (!started) html.classList.remove('hb-intro'); }, 9000);
})();
