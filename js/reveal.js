(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!reduce && items.length && 'IntersectionObserver' in window) {
    var h = window.innerHeight;
    items.forEach(function (el) { if (el.getBoundingClientRect().top < h) el.classList.add('in'); });
    document.documentElement.classList.add('reveal-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { if (!el.classList.contains('in')) io.observe(el); });
  }

  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    var el = id && document.getElementById(id);
    if (!el) return;
    var d = el.closest('details');
    while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
    var r = el.closest('.reveal');
    if (r && !r.classList.contains('in')) {
      r.style.transition = 'none';
      r.classList.add('in');
      void r.offsetHeight;
      r.style.transition = '';
    }
    el.scrollIntoView();
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);
})();
