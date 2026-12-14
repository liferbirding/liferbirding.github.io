(function () {
  'use strict';

  var html = document.documentElement;
  var ROOT = (document.currentScript && document.currentScript.src || '').replace(/js\/site\.js(\?.*)?$/, '');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang-switch]');
    if (!a) return;
    try { localStorage.setItem('lifer-lang', a.getAttribute('data-lang-switch')); } catch (err) {}
  });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motion = !reduce;
  if (motion) html.classList.add('motion');
  if (motion && hasGsap) { window.gsap.registerPlugin(window.ScrollTrigger); html.classList.add('scrollfx'); }

  document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('.track');
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('.dots button'));
    var cards = Array.prototype.slice.call(track.children);

    function setActive(i) {
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        var card = cards[i];
        if (!card) return;
        track.scrollTo({ left: card.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: 'smooth' });
        setActive(i);
      });
    });

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var pad = parseFloat(getComputedStyle(track).paddingLeft);
        var x = track.scrollLeft + pad;
        var best = 0, bestDist = Infinity;
        cards.forEach(function (c, k) {
          var d = Math.abs(c.offsetLeft - track.offsetLeft - x);
          if (d < bestDist) { bestDist = d; best = k; }
        });
        setActive(best);
        ticking = false;
      });
    }, { passive: true });
  });


  var bar = document.getElementById('bar');
  var lastY = window.scrollY;
  function barState() {
    var y = window.scrollY;
    if (bar) {
      bar.classList.toggle('scrolled', y > 40);
      if (y <= 40 || bar.classList.contains('menu-open')) bar.classList.remove('bar-hidden');
      else if (y > lastY + 4) bar.classList.add('bar-hidden');
      else if (y < lastY - 4) bar.classList.remove('bar-hidden');
    }
    if (Math.abs(y - lastY) > 4) lastY = y;
  }
  barState();
  window.addEventListener('scroll', barState, { passive: true });

  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('siteMenu');
  var lenis = null;
  var lastFocus = null;

  function openMenu() {
    if (!menu || !toggle) return;
    lastFocus = document.activeElement;
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', toggle.getAttribute('data-label-close') || 'Close menu');
    if (bar) bar.classList.add('menu-open');
    document.body.classList.add('menu-locked');
    if (lenis) lenis.stop();
    var first = menu.querySelector('a');
    if (first) first.focus();
  }
  function closeMenu() {
    if (!menu || !toggle || menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', toggle.getAttribute('data-label-open') || 'Menu');
    if (bar) bar.classList.remove('menu-open');
    document.body.classList.remove('menu-locked');
    if (lenis) lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (menu.hidden) openMenu(); else closeMenu();
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a') && !(html.classList.contains('scrollfx') && e.target.closest('a[href^="#"]'))) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  var getPanel = document.getElementById('getPanel');
  var desktop = window.matchMedia('(min-width: 900px) and (pointer: fine)');
  if (getPanel && typeof getPanel.showModal === 'function') {
    var closeGet = function () { if (getPanel.open) getPanel.close(); };
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a.btn[href^="/get/"]');
      if (!link || !desktop.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      closeMenu();
      getPanel.showModal();
      document.body.classList.add('menu-locked');
      if (lenis) lenis.stop();
    });
    getPanel.addEventListener('click', function (e) {
      var r = getPanel.getBoundingClientRect();
      var outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if ((e.target === getPanel && outside) || e.target.closest('.get-close')) closeGet();
    });
    getPanel.addEventListener('close', function () {
      document.body.classList.remove('menu-locked');
      if (lenis) lenis.start();
    });
  }

  var loader = document.getElementById('loader');
  function settleBird(then) {
    var bird = loader.querySelector('.loader-bird');
    var anims = bird && bird.getAnimations ? bird.getAnimations({ subtree: true }) : [];
    if (!anims.length || anims[0].currentTime == null) { then(); return; }
    var now = anims[0].currentTime, t = now % 3000, stop = now, wait = 0;
    if (t < 333) {
      anims.forEach(function (a) { a.playbackRate = -1; });
      stop = now - t; wait = t;
    } else if (t < 2950) {
      var next = t < 1216.7 ? 1216.7 : t < 2116.7 ? 2116.7 : 2950;
      stop = now - t + next; wait = next - t;
    }
    setTimeout(function () {
      anims.forEach(function (a) { a.pause(); a.currentTime = stop; });
      then();
    }, wait);
  }
  if (loader && !html.classList.contains('no-loader')) {
    var started = performance.now();
    var done = false;
    function finishLoader() {
      if (done) return;
      done = true;
      var wait = Math.max(0, 1800 - (performance.now() - started));
      setTimeout(function () { settleBird(function () {
        loader.classList.add('out');
        html.classList.add('loaded');
        try { sessionStorage.setItem('lifer-loader', '1'); } catch (e) {  }
        setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 480);
      }); }, wait);
    }
    var pending = [].filter.call(document.querySelectorAll('.hero img'), function (im) { return !im.complete; });
    var left = pending.length + 1;
    var tick = function () { if (--left <= 0) finishLoader(); };
    pending.forEach(function (im) { im.addEventListener('load', tick, { once: true }); im.addEventListener('error', tick, { once: true }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(tick, tick); else tick();
    setTimeout(finishLoader, 8000);
  } else {
    html.classList.add('loaded');
    if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
  }

  if (motion && 'IntersectionObserver' in window) {
    var risers = document.querySelectorAll('.rise:not(.posters .rise):not(.story .rise)');
    var storyCopy = document.querySelector('.story .rise');
    if (storyCopy) {
      var io5 = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        storyCopy.classList.add('in');
        io5.disconnect();
      }, { rootMargin: '0px 0px 40px 0px' });
      io5.observe(storyCopy);
    }
    var posterRisers = [].slice.call(document.querySelectorAll('.posters .rise'));
    if (posterRisers.length) {
      var io4 = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        posterRisers.forEach(function (el, i) {
          el.style.transitionDelay = (i * 80) + 'ms';
          el.classList.add('in');
        });
        io4.disconnect();
      }, { threshold: 0.1 });
      io4.observe(posterRisers[0]);
    }
    var io = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; });
      batch.forEach(function (e, i) {
        e.target.style.transitionDelay = (i * 80) + 'ms';
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.1 });
    risers.forEach(function (el) { io.observe(el); });
    document.querySelectorAll('.feature.rise').forEach(function (el) {
      el.addEventListener('transitionend', function done(e) {
        if (e.target !== el || e.propertyName !== 'opacity' || !el.classList.contains('in')) return;
        el.classList.add('settled');
        el.removeEventListener('transitionend', done);
      });
    });
  }

  var featureToggles = document.querySelectorAll('.feature .card-toggle');
  if (featureToggles.length) {
    var featureGrid = window.matchMedia('(min-width: 900px)');
    var setFeature = function (btn, open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.parentNode.classList.toggle('open', open);
    };
    featureToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        if (open && featureGrid.matches) featureToggles.forEach(function (other) { if (other !== btn) setFeature(other, false); });
        setFeature(btn, open);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') featureToggles.forEach(function (btn) { setFeature(btn, false); });
    });
  }

  (function () {
    var ios = /iP(hone|ad|od)/.test(navigator.platform) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (ios || coarse) html.classList.add('grad-js');
    var els = [].slice.call(document.querySelectorAll(ios || coarse ? '.story h2, .story p, .posters-title' : '.posters-title'));
    if (!els.length) return;
    var near = true;
    var place = function () {
      var w = window.innerWidth, h = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        el.style.backgroundSize = w + 'px ' + h + 'px';
        el.style.backgroundPosition = (-r.left) + 'px ' + (-r.top) + 'px';
      });
    };
    var loop = function () { if (near) place(); requestAnimationFrame(loop); };
    if ('IntersectionObserver' in window) {
      var seen = new Set();
      var io3 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
        near = seen.size > 0;
        if (near) place();
      }, { rootMargin: '50% 0px 50% 0px' });
      els.forEach(function (el) { io3.observe(el); });
    }
    place();
    requestAnimationFrame(loop);
  })();

  var capture = (function () {
    var scene = document.querySelector('.scene');
    if (!scene) return null;
    var SMOOTH = 0.15;
    var WINDOW = 12;
    var BASE_N = 46;
    var SETS = {
      d: [{ n: BASE_N, dir: ROOT + 'img/capture/d/', ext: 'webp' }, { n: 154, dir: ROOT + 'img/capture/d-full/', ext: 'avif' }],
      m: [{ n: BASE_N, dir: ROOT + 'img/capture/m/', ext: 'webp' }, { n: 103, dir: ROOT + 'img/capture/m-full/', ext: 'avif' }]
    };
    var small = window.matchMedia('(max-width: 899px)');
    var bg = scene.querySelector('.scene-bg canvas');
    var shot = scene.querySelector('.shot-view canvas');
    var FOCUS = { d: { x: 0.46 }, m: { x: 0.5 } };
    var setName = function () { return small.matches ? 'm' : 'd'; };

    if (reduce) {
      scene.querySelectorAll('picture source, picture img').forEach(function (el) {
        var a = el.tagName === 'SOURCE' ? 'srcset' : 'src';
        el.setAttribute(a, el.getAttribute(a).replace('0001.webp', '0024.webp'));
      });
      return null;
    }

    var conn = navigator.connection;
    var lean = !!(conn && (conn.saveData || /2g|3g/.test(conn.effectiveType || '')));
    var heroDone = !html.classList.contains('hb-intro');
    var heroOver = function () { heroDone = true; loadFull(); };
    document.addEventListener('lifer:hero-done', heroOver, { once: true });
    setTimeout(heroOver, 10000);

    var gen = 0;
    var set = null;
    var fullState = 'idle';
    var want = { b: 0, s: 0 }, at = { b: -1, s: -1 };
    var rest = true, lastMove = 0, raf = 0, lastT = 0, sized = false, drawn = false, dirty = false;

    var decode = function (blob) {
      if (window.createImageBitmap) return createImageBitmap(blob);
      return new Promise(function (ok, no) {
        var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(blob);
      });
    };
    var release = function (b) { if (b && b.close) b.close(); };
    var fetchSet = function (def, name, g) {
      var url = function (i) { return def.dir + ('000' + (i + 1)).slice(-4) + '.' + def.ext; };
      var all = [];
      for (var i = 0; i < def.n; i++) all.push(fetch(url(i)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }));
      return Promise.all(all).then(function (blobs) {
        if (g !== gen) throw new Error('stale');
        return { n: def.n, name: name, blobs: blobs, bmp: {}, pend: {} };
      });
    };
    var aimOf = function (u) {
      var f = Math.max(0, Math.min(set.n - 1, u * (set.n - 1) / (BASE_N - 1)));
      return rest ? Math.round(f) : f;
    };

    var use = function (next) {
      if (set) {
        var r = (next.n - 1) / (set.n - 1);
        if (at.b >= 0) at.b *= r;
        if (at.s >= 0) at.s *= r;
        for (var k in set.bmp) release(set.bmp[k]);
      }
      set = next;
      dirty = true;
      keep();
      kick();
    };
    var keep = function () {
      if (!set) return;
      var c = at.b >= 0 ? at.b : aimOf(want.b), cs = at.s >= 0 ? at.s : aimOf(want.s);
      var need = {}, order = [];
      var add = function (i) { if (i >= 0 && i < set.n && !need[i]) { need[i] = true; order.push(i); } };
      add(Math.floor(cs)); add(Math.floor(cs) + 1);
      for (var d = 0; d <= WINDOW; d++) { add(Math.floor(c) - d); add(Math.floor(c) + 1 + d); }
      for (var k in set.bmp) if (!need[k]) { release(set.bmp[k]); delete set.bmp[k]; }
      var s = set, busy = Object.keys(s.pend).length;
      order.forEach(function (i) {
        if (busy >= 4 || s.bmp[i] || s.pend[i]) return;
        busy++; s.pend[i] = true;
        decode(s.blobs[i]).then(function (b) {
          delete s.pend[i];
          if (s !== set) { release(b); return; }
          s.bmp[i] = b; dirty = true; kick();
        }, function () { delete s.pend[i]; });
      });
    };
    var near = function (i) {
      if (set.bmp[i]) return set.bmp[i];
      for (var d = 1; d < set.n; d++) { if (set.bmp[i - d]) return set.bmp[i - d]; if (set.bmp[i + d]) return set.bmp[i + d]; }
      return null;
    };

    var measure = function () {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      [bg, shot].forEach(function (c) {
        var w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      });
      sized = true;
    };
    var paint = function (ctx, c, img, alpha, crop) {
      var W = img.width, H = img.height, cw = c.width, ch = c.height;
      ctx.globalAlpha = alpha;
      if (!crop) {
        var s = Math.max(cw / W, ch / H);
        ctx.drawImage(img, (cw - W * s) / 2, (ch - H * s) / 2, W * s, H * s);
        return;
      }
      var sh = H, sw = sh * cw / ch;
      if (sw > W) { sw = W; sh = sw * ch / cw; }
      var sx = Math.max(0, Math.min(W - sw, FOCUS[set.name].x * W - sw / 2));
      ctx.drawImage(img, sx, (H - sh) / 2, sw, sh, 0, 0, cw, ch);
    };
    var drawAt = function (c, f, crop) {
      var i = Math.floor(f), a = f - i, A = near(i);
      if (!A) return false;
      var ctx = c.getContext('2d');
      paint(ctx, c, A, 1, crop);
      if (a > 0.004 && set.bmp[i] && set.bmp[i + 1]) paint(ctx, c, set.bmp[i + 1], a, crop);
      ctx.globalAlpha = 1;
      return true;
    };

    var step = function (now) {
      raf = 0;
      if (!set) return;
      if (!sized) measure();
      var dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 1 / 60;
      lastT = now;
      if (!rest && now - lastMove > 60) rest = true;
      var k = SMOOTH > 0 ? 1 - Math.exp(-dt * 3 / SMOOTH) : 1;
      var moving = false;
      [['b', bg, false], ['s', shot, true]].forEach(function (p) {
        var key = p[0], aim = aimOf(want[key]), cur = at[key];
        var next = cur < 0 || !drawn ? aim : cur + (aim - cur) * k;
        if (Math.abs(aim - next) < 0.01) next = aim;
        if (next !== aim) moving = true;
        if (next !== cur || !drawn || dirty) { if (drawAt(p[1], next, p[2])) at[key] = next; }
      });
      dirty = false;
      if (!drawn && at.b >= 0 && set.bmp[Math.floor(at.b)]) { drawn = true; scene.classList.add('frames-ready'); }
      keep();
      if (moving || !rest || !drawn) kick(); else lastT = 0;
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(step); };

    var loadBase = function () {
      var g = gen, name = setName();
      fetchSet(SETS[name][0], name, g).then(function (s) { use(s); loadFull(); }, function () {});
    };
    var loadFull = function () {
      if (!heroDone || lean || fullState !== 'idle' || !set) return;
      var g = gen, name = setName(), def = SETS[name][1];
      fullState = 'loading';
      fetch(def.dir + '0001.' + def.ext).then(function (r) { return r.blob(); }).then(decode).then(function (b) {
        release(b);
        return fetchSet(def, name, g);
      }).then(function (s) { if (g === gen) { fullState = 'done'; use(s); } }, function () { if (g === gen) fullState = 'failed'; });
    };

    var started = false;
    var start = function () { if (!started) { started = true; loadBase(); } };
    var heroImgs = [].filter.call(document.querySelectorAll('.hero img'), function (im) { return !im.complete; });
    var waiting = heroImgs.length;
    var go = function () { if (--waiting <= 0) start(); };
    if (!waiting) start();
    else {
      heroImgs.forEach(function (im) { im.addEventListener('load', go, { once: true }); im.addEventListener('error', go, { once: true }); });
      setTimeout(start, 4000);
    }
    small.addEventListener('change', function () {
      if (!started) return;
      gen++;
      if (set) for (var k in set.bmp) release(set.bmp[k]);
      set = null; fullState = 'idle'; at.b = at.s = -1; drawn = false; sized = false;
      scene.classList.remove('frames-ready');
      loadBase();
    });
    window.addEventListener('resize', function () { sized = false; drawn = false; kick(); });
    return {
      frames: BASE_N,
      show: function (b, s) {
        if (b !== want.b || s !== want.s) { rest = false; lastMove = performance.now(); }
        want.b = b; want.s = s;
        kick();
      }
    };
  })();

  (function () {
    var sel = '.phone-capture img, .card-front img, .phone-aviary img, .feature picture img, .trailer picture img';
    var imgs = Array.prototype.slice.call(document.querySelectorAll(sel));
    if (!imgs.length) return;
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 50); };
    var started = false;
    var cards = Array.prototype.slice.call(document.querySelectorAll('.feature.rise'));
    var warmCard = function () {
      var c = cards.shift();
      if (!c) return;
      idle(function () {
        if (!c.classList.contains('settled')) c.classList.add('warm');
        setTimeout(warmCard, 120);
      }, { timeout: 1000 });
    };
    var next = function () {
      var im = imgs.shift();
      if (!im) { warmCard(); return; }
      idle(function () {
        if (im.loading === 'lazy') im.loading = 'eager';
        var p = im.decode ? im.decode() : Promise.resolve();
        p.catch(function () {}).then(next);
      }, { timeout: 1000 });
    };
    var start = function () { if (started) return; started = true; next(); };
    if (html.classList.contains('hb-intro')) {
      document.addEventListener('lifer:hero-done', start, { once: true });
      setTimeout(start, 10000);
    } else {
      window.addEventListener('load', start, { once: true });
    }
  })();

  if (motion && hasGsap) {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    if (window.Lenis) {
      lenis = new window.Lenis({ autoRaf: false, lerp: 0, duration: 1.4, easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); } });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    function barOffset() { return bar ? -bar.offsetHeight : 0; }

    var veil = document.createElement('div');
    veil.className = 'jump-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
    var jumping = false;
    var restTop = function (el) {
      var top = el.getBoundingClientRect().top;
      var t = getComputedStyle(el).transform;
      if (t && t !== 'none') top -= new DOMMatrix(t).m42;
      return top;
    };
    var landOn = function (target) {
      if (lenis) lenis.resize();
      var y = restTop(target) + window.scrollY + barOffset() - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    };
    var jumpTo = function (target, fade) {
      var go = function () {
        closeMenu();
        landOn(target);
        ScrollTrigger.refresh();
        landOn(target);
        ScrollTrigger.update();
      };
      if (!fade) { go(); return; }
      if (jumping) return;
      jumping = true;
      veil.classList.add('on');
      setTimeout(function () {
        go();
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          veil.classList.remove('on');
          setTimeout(function () { jumping = false; }, 160);
        }); });
      }, 150);
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      jumpTo(target, true);
      if (history.pushState) history.pushState(null, '', id);
    });

    var intro = document.querySelector('.intro');
    var hero = document.querySelector('.hero');
    var stage = hero && hero.querySelector('.hero-stage');

    if (intro && hero && stage) {
      var HERO_PIN = 0.75;
      var art = hero.querySelector('.hero-art');
      var lockup = hero.querySelector('.hero-lockup-wrap');
      var bottomRow = hero.querySelectorAll('.hero-cta > *, .chevron');
      var HERO_HANDOFF = 0.85;
      var barCta = document.querySelector('.bar-cta');

      var fitHero = function () {
        var fit = Math.min(1, hero.clientHeight / stage.offsetHeight);
        hero.style.setProperty('--hero-fit', fit.toFixed(4));
      };
      fitHero();
      window.addEventListener('resize', fitHero);
      ScrollTrigger.addEventListener('refreshInit', fitHero);

      var heroTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      heroTl.fromTo(stage, { scale: 1 }, { scale: 0.97, duration: 0.20 }, 0)
        .to(stage, { scale: 0.94, duration: 0.20 }, 0.20)
        .to(stage, { scale: 0.91, duration: 0.20 }, 0.40)
        .fromTo(art, { opacity: 1 }, { opacity: 0.6, duration: 0.20 }, 0.20)
        .to(art, { opacity: 0.10, duration: 0.20 }, 0.40)
        .to(art, { opacity: 0, duration: 0.15 }, 0.60)
        .fromTo(bottomRow, { autoAlpha: 1 }, { autoAlpha: 0.6, duration: 0.20 }, 0.20)
        .to(bottomRow, { autoAlpha: 0, duration: 0.20 }, 0.40)
        .fromTo(lockup, { opacity: 1 }, { opacity: 0.95, duration: 0.20 }, 0.20)
        .to(lockup, { opacity: 0.55, duration: 0.20 }, 0.40)
        .to(lockup, { opacity: 0.12, duration: 0.15 }, 0.60)
        .to(lockup, { opacity: 0, duration: 0.10 }, 0.75);
      if (barCta) heroTl.fromTo(barCta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.10 }, 0.50);

      var heroLen = HERO_PIN * window.innerHeight;
      ScrollTrigger.addEventListener('refreshInit', function () { heroLen = HERO_PIN * window.innerHeight; });
      var heroPx = function () { return heroLen; };
    }

    var scene = document.querySelector('.scene');
    if (scene) {
      var SCENE_NOTCH = 100, SCENE_NOTCHES = 21;
      var WALK_RATE = 47 / 26;
      var OUT_NOTCHES = 2, OUT_AT = SCENE_NOTCHES - OUT_NOTCHES;
      var BG_NOTCHES = 5, SCENE_END = SCENE_NOTCHES + BG_NOTCHES;
      var DROP = 6;
      var FADE_AT = 1, FLOW = 4;
      var AV_AT = FLOW + 4;
      var GLOW_ON = '0 0 48px rgba(91, 74, 143, 0.45)', GLOW_OFF = '0 0 48px rgba(91, 74, 143, 0)';
      var sceneInner = scene.querySelector('.scene-inner');
      var sceneBg = scene.querySelector('.scene-bg');
      var stageEl = scene.querySelector('.scene-stage');
      var phone = scene.querySelector('.phone');
      var flash = scene.querySelector('.flash');
      var shotView = scene.querySelector('.shot-view');
      var shutter = scene.querySelector('.shutter');
      var capImg = scene.querySelector('.phone-capture');
      var aviary = scene.querySelector('.phone-aviary');
      var patch = scene.querySelector('.slot-patch');
      var dim = scene.querySelector('.dim');
      var card = scene.querySelector('.phone-card');
      var front = card.querySelector('.card-front');
      var glow = card.querySelector('.card-glow');
      var sheen = card.querySelector('.card-sheen');

      var PH_W = 1302, SLOT = { x: 72, y: 741, w: 561, h: 561 * 903 / 640 };
      var L = {};
      var poseAt = function (x, y, w) {
        return { xPercent: (x / L.k - SLOT.x) / SLOT.w * 100, yPercent: (y / L.k - SLOT.y) / SLOT.h * 100, scale: w / (SLOT.w * L.k) };
      };
      var place = function (el, r) { el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; el.style.width = r.w + 'px'; el.style.height = r.h + 'px'; };
      var layout = function () {
        var P = phone.getBoundingClientRect(), S = stageEl.getBoundingClientRect(), I = sceneInner.getBoundingClientRect();
        var barH = bar ? bar.offsetHeight : 0;
        L.k = P.width / PH_W;
        L.wide = window.innerWidth >= 900;
        var w, x, y, h;
        if (L.wide) { h = Math.min(S.height * 0.8, 600); w = h * 640 / 903; x = P.width / 2 - w / 2; y = S.top - P.top + (S.height - h) / 2; }
        else { w = Math.min(S.width * 0.62, S.height * 0.5 * 640 / 903); h = w * 903 / 640; x = P.width / 2 - w / 2; y = S.top - P.top + 20; }
        L.fg = poseAt(x, y, w);
        place(dim, { x: S.left - I.left, y: S.top - I.top - barH, w: S.width, h: S.height + barH });
      };
      var fgVars = function (extra) {
        var v = { xPercent: L.fg.xPercent, yPercent: L.fg.yPercent, scale: L.fg.scale };
        for (var k in extra) v[k] = extra[k];
        return v;
      };

      var shutterTl = gsap.timeline({ paused: true })
        .fromTo(shutter.querySelector('.shutter-disc'), { scale: 1 }, { scale: 0.88, duration: 0.05 }, 0)
        .fromTo(shutter.querySelector('.shutter-ring'), { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0)
        .to(shutter.querySelector('.shutter-disc'), { scale: 1, duration: 0.12 }, 0.18)
        .to(shutter.querySelector('.shutter-ring'), { opacity: 0, duration: 0.12 }, 0.18);
      var gate = function (tl, on) { if (on === tl.on) return; tl.on = on; if (on) tl.play(); else tl.reverse(); };

      var sweep = function (tl, at) {
        tl.fromTo(sheen, { autoAlpha: 0, backgroundPosition: '0% 0%' }, { autoAlpha: 1, duration: 0.05 }, at)
          .to(sheen, { backgroundPosition: '100% 100%', duration: 1 }, at)
          .to(sheen, { autoAlpha: 0, duration: 0.05 }, at + 0.95);
      };

      var sceneTl = null;
      var buildScene = function () {
        var at = sceneTl ? sceneTl.time() : 0;
        if (sceneTl) { sceneTl.progress(0); sceneTl.kill(); }
        layout();
        var tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
        var F = FLOW;
        tl.fromTo(sceneInner, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, FADE_AT)
          .fromTo(sceneBg, { scale: 1.06 }, { scale: 1, duration: 2 }, FADE_AT)
          .fromTo(flash, { opacity: 0, backgroundColor: '#FFFFFF' }, { opacity: 1, duration: 0.25 }, F)
          .fromTo(dim, { opacity: 0 }, { opacity: 0.8, duration: 1 }, F)
          .fromTo([shotView, capImg, shutter], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.6 }, F + 0.3)
          .fromTo(phone, { boxShadow: GLOW_ON }, { boxShadow: GLOW_OFF, duration: 0.6 }, F + 0.3)
          .fromTo(card, fgVars({ autoAlpha: 0 }), { autoAlpha: 1, duration: 1 }, F + 1)
          .fromTo(front, { filter: 'brightness(0.25)' }, { filter: 'brightness(1)', duration: 1, ease: 'power1.inOut' }, F + 2);
        sweep(tl, F + 2);
        tl.fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.5 }, F + 2.5)
          .to(glow, { opacity: 0.35, duration: 0.5 }, F + 3);

        tl.to(glow, { opacity: 0, duration: 0.5 }, AV_AT)
          .fromTo(aviary, { boxShadow: GLOW_OFF }, { boxShadow: GLOW_ON, duration: 1 }, AV_AT)
          .fromTo(aviary, { autoAlpha: 0, filter: 'brightness(0.45)' }, { autoAlpha: 1, duration: 1 }, AV_AT)
          .fromTo(patch, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, AV_AT)
          .to(card, { xPercent: 0, yPercent: 0, scale: 1, duration: DROP, ease: 'power2.inOut' }, AV_AT)
          .to(patch, { autoAlpha: 0, duration: 0.2 }, AV_AT + DROP)
          .to(aviary, { filter: 'brightness(1)', duration: 1 }, AV_AT + DROP);
        tl.to(stageEl, { autoAlpha: 0, duration: OUT_NOTCHES }, OUT_AT)
          .to(sceneInner, { autoAlpha: 0, duration: BG_NOTCHES }, SCENE_NOTCHES);
        tl.set({}, {}, SCENE_END);
        sceneTl = tl;
        tl.time(at);
      };

      var freezeAt = FLOW + 0.25;
      var frameAt = function (t) { return Math.max(0, (t - FADE_AT) * WALK_RATE); };
      var setScene = function (t) {
        sceneTl.time(t);
        gate(shutterTl, t > FLOW);
        if (capture) capture.show(frameAt(t), frameAt(Math.min(t, freezeAt)));
      };
      buildScene();

      var SCENE_LEAD = 1;
      var stageLayer = null;
      var setIntro = function (self) {
        var d = Math.max(0, self.scroll() - self.start);
        var h = heroPx();
        heroTl.time(Math.min(d / h, 1));
        var live = d < HERO_HANDOFF * h;
        if (live !== stageLayer) { stageLayer = live; stage.classList.toggle('hs-layer', live); }
        setScene(gsap.utils.clamp(0, SCENE_END, (d - HERO_HANDOFF * h) / SCENE_NOTCH + FADE_AT + SCENE_LEAD));
      };
      ScrollTrigger.create({
        trigger: intro,
        start: function () { return 'top ' + (bar ? bar.offsetHeight : 0) + 'px'; },
        end: function () { return '+=' + (HERO_HANDOFF * heroPx() + (SCENE_END - FADE_AT - SCENE_LEAD) * SCENE_NOTCH); },
        pin: true, anticipatePin: 1,
        onUpdate: setIntro,
        onRefresh: function (self) { buildScene(); setIntro(self); }
      });
    }

    var trailer = document.querySelector('.trailer-scene');
    if (trailer) {
      var TR_IN = 2, TR_FADE = 5;
      var TR_OUT = 8;
      var trInner = trailer.querySelector('.trailer-inner');
      var trailerTl = null;
      var screenNotches = function () { return trailer.offsetHeight / 100; };
      var buildTrailer = function () {
        var at = trailerTl ? trailerTl.time() : 0;
        if (trailerTl) { trailerTl.progress(0); trailerTl.kill(); }
        var F = screenNotches();
        trailerTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
          .fromTo(trInner, { opacity: 0.001 }, { opacity: 1, duration: TR_FADE }, TR_IN)
          .fromTo(trailer.querySelector('.trailer-still'), { scale: 1.2 }, { scale: 1, duration: F + TR_OUT + TR_FADE - TR_IN }, TR_IN)
          .fromTo(trailer.querySelector('.trailer-title'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 4 }, F)
          .to(trInner, { opacity: 0.001, duration: TR_FADE }, F + TR_OUT)
          .set({}, {}, 2 * F + TR_OUT);
        trailerTl.time(at);
      };
      buildTrailer();
      var setTrailer = function (self) { trailerTl.time(Math.max(0, (self.scroll() - self.start) / 100)); };
      ScrollTrigger.create({
        trigger: trailer,
        start: 'top top',
        end: function () { return '+=' + (2 * screenNotches() + TR_OUT) * 100; },
        pin: true, anticipatePin: 1,
        onUpdate: setTrailer,
        onRefresh: function (self) { buildTrailer(); setTrailer(self); }
      });
    }

    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
      var hashTarget = window.location.hash.length > 1 && document.querySelector(window.location.hash);
      if (hashTarget) jumpTo(hashTarget, false);
    });
  }
})();
