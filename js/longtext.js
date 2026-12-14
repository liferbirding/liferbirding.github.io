(function () {
  'use strict';

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang-switch]');
    if (!a) return;
    try { localStorage.setItem('lifer-lang', a.getAttribute('data-lang-switch')); } catch (err) {}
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
  var lastFocus = null;

  function openMenu() {
    if (!menu || !toggle) return;
    lastFocus = document.activeElement;
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', toggle.getAttribute('data-label-close') || 'Close menu');
    if (bar) bar.classList.add('menu-open');
    document.body.classList.add('menu-locked');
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
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (menu.hidden) openMenu(); else closeMenu();
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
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
    });
    getPanel.addEventListener('click', function (e) {
      var r = getPanel.getBoundingClientRect();
      var outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if ((e.target === getPanel && outside) || e.target.closest('.get-close')) closeGet();
    });
    getPanel.addEventListener('close', function () {
      document.body.classList.remove('menu-locked');
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.lt-toc a[href^="#"]'));
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if (!links.length || sections.indexOf(null) > -1) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = -1;
  var queued = false;
  function highlight() {
    queued = false;
    var line = window.innerHeight * 0.3;
    var i = 0;
    for (var k = 0; k < sections.length; k++) if (sections[k].getBoundingClientRect().top <= line) i = k;
    var doc = document.documentElement;
    if (window.scrollY + window.innerHeight >= doc.scrollHeight - 2 && sections[sections.length - 1].getBoundingClientRect().top < window.innerHeight) i = sections.length - 1;
    if (i === current) return;
    if (current > -1) { links[current].classList.remove('active'); links[current].removeAttribute('aria-current'); }
    links[i].classList.add('active');
    links[i].setAttribute('aria-current', 'location');
    current = i;
    var toc = links[i].offsetParent;
    if (toc && toc.scrollHeight > toc.clientHeight) {
      var top = links[i].offsetTop, h = links[i].offsetHeight;
      var to = null;
      if (top - 48 < toc.scrollTop) to = top - 48;
      else if (top + h + 48 > toc.scrollTop + toc.clientHeight) to = top + h + 48 - toc.clientHeight;
      if (to !== null) toc.scrollTo({ top: Math.max(0, to), behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function queue() { if (!queued) { queued = true; window.requestAnimationFrame(highlight); } }
  highlight();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
})();
