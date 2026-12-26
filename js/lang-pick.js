(function () {
  var picks = [].slice.call(document.querySelectorAll('details.lang-pick'));
  if (!picks.length) return;
  var GUARD = 'a[href^="/get/"], .badges, .store-badge, a.btn.primary';
  function guards(d, L, R) {
    var out = [], list = document.querySelectorAll(GUARD), inFooter = !!d.closest('footer');
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (d.contains(n) || n.closest('[hidden]')) continue;
      if (inFooter && n.closest('footer')) continue;
      var b = n.getBoundingClientRect();
      if (!b.width || !b.height || getComputedStyle(n).visibility === 'hidden') continue;
      if (!(b.left < R + 4 && b.right > L - 4)) continue;
      var cx = Math.min(innerWidth - 1, Math.max(0, (b.left + b.right) / 2)), cy = Math.min(innerHeight - 1, Math.max(0, (b.top + b.bottom) / 2));
      var top = (cy === (b.top + b.bottom) / 2) ? document.elementFromPoint(cx, cy) : null;
      if (top && !n.contains(top) && !top.contains(n)) continue;
      out.push(b);
    }
    return out;
  }
  function place(d) {
    var list = d.querySelector('.lp-list'), sum = d.querySelector('summary');
    d.classList.remove('lp-up');
    list.style.maxHeight = '';
    list.style.marginLeft = '';
    var s = sum.getBoundingClientRect(), lr = list.getBoundingClientRect(), h = list.scrollHeight, gap = 8;
    var shift = 0;
    if (lr.left < 12) shift = 12 - lr.left; else if (lr.right > innerWidth - 12) shift = innerWidth - 12 - lr.right;
    var L = lr.left + shift, R = lr.right + shift;
    var top = 12, bar = document.getElementById('bar');
    if (bar) { var br = bar.getBoundingClientRect(); if (br.bottom > 0 && getComputedStyle(bar).visibility !== 'hidden') top = Math.max(top, br.bottom + 8); }
    var bottom = innerHeight - 12, below = false;
    list.style.visibility = 'hidden';
    var gs = guards(d, L, R);
    list.style.visibility = '';
    gs.forEach(function (g) {
      if (g.bottom <= s.top) top = Math.max(top, g.bottom + 8);
      else if (g.top >= s.bottom) { bottom = Math.min(bottom, g.top - 8); below = true; }
    });
    var roomUp = s.top - gap - top, roomDown = bottom - (s.bottom + gap);
    var fixed = !!d.closest('.site-menu');
    var dir, max = 0, scroll = false;
    if (roomDown >= h) dir = 'down';
    else if (roomUp >= h) dir = 'up';
    else if (roomUp >= 160) { dir = 'up'; max = roomUp; }
    else if (!below && !fixed) { dir = 'down'; scroll = true; }
    else { dir = roomUp > roomDown ? 'up' : 'down'; max = Math.max(roomUp, roomDown, 80); }
    if (dir === 'up') d.classList.add('lp-up');
    if (max && max < h) list.style.maxHeight = Math.floor(max) + 'px';
    if (shift) list.style.marginLeft = shift + 'px';
    if (scroll) list.scrollIntoView({ block: 'nearest' });
  }
  function close(d, focus) {
    if (!d.open) return;
    d.open = false;
    if (focus) d.querySelector('summary').focus();
  }
  function links(d) { return [].slice.call(d.querySelectorAll('.lp-list a')); }
  picks.forEach(function (d) {
    var sum = d.querySelector('summary');
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.open) { close(d); return; }
      picks.forEach(function (o) { if (o !== d) close(o); });
      d.open = true;
      place(d);
      var list = d.querySelector('.lp-list'), now = list.querySelector('a[aria-current]');
      if (now) list.scrollTop = now.offsetTop - (list.clientHeight - now.offsetHeight) / 2;
    });
    sum.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      if (!d.open) { picks.forEach(function (o) { if (o !== d) close(o); }); d.open = true; place(d); }
      var a = links(d), cur = d.querySelector('.lp-list a[aria-current]');
      (cur || a[e.key === 'ArrowDown' ? 0 : a.length - 1]).focus();
    });
    d.querySelector('.lp-list').addEventListener('keydown', function (e) {
      var a = links(d), i = a.indexOf(document.activeElement), j = -1;
      if (e.key === 'ArrowDown') j = Math.min(a.length - 1, i + 1);
      else if (e.key === 'ArrowUp') j = Math.max(0, i - 1);
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = a.length - 1;
      if (j < 0) return;
      e.preventDefault();
      a[j].focus();
    });
    d.querySelector('.lp-list').addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setTimeout(function () { d.open = false; }, 0);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    picks.forEach(function (d) { if (d.open) { e.stopPropagation(); close(d, true); } });
  }, true);
  document.addEventListener('click', function (e) {
    picks.forEach(function (d) { if (d.open && !d.contains(e.target)) close(d); });
  });
  document.addEventListener('focusin', function (e) {
    picks.forEach(function (d) { if (d.open && !d.contains(e.target)) close(d); });
  });
  var queued = false;
  function again() { queued = false; picks.forEach(function (d) { if (d.open) place(d); }); }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(again); } }
  window.addEventListener('resize', ask);
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('pageshow', function () { picks.forEach(function (d) { d.open = false; }); });
})();
