(function () {
  var el = document.getElementById('liferLangBar');
  if (!el) return;
  var table;
  try { table = JSON.parse(el.textContent); } catch (e) { return; }
  try { if (localStorage.getItem('lifer-lang')) return; } catch (e) { return; }
  var prefs = navigator.languages || [navigator.language || ''], s = null, code = null;
  for (var i = 0; i < prefs.length; i++) {
    var c = String(prefs[i]).toLowerCase().split(/[-_;]/)[0];
    if (c === 'no' || c === 'nn') c = 'nb';
    if (c === 'en') return;
    if (table[c]) { s = table[c]; code = c; break; }
  }
  if (!s) return;
  var bar = document.createElement('div');
  bar.className = 'lang-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', s.n);
  bar.lang = s.l;
  var text = document.createElement('p');
  text.textContent = s.t;
  var go = document.createElement('a');
  go.className = 'btn primary sm';
  go.href = s.h + location.hash;
  go.hreflang = s.l;
  go.textContent = s.n;
  var close = document.createElement('button');
  close.type = 'button';
  close.className = 'lang-bar-close';
  close.setAttribute('aria-label', s.c);
  close.innerHTML = '<span aria-hidden="true"></span>';
  bar.appendChild(text);
  bar.appendChild(go);
  bar.appendChild(close);
  var keep = function (v) { try { localStorage.setItem('lifer-lang', v); } catch (e) {} };
  go.addEventListener('click', function () { keep(code); });
  close.addEventListener('click', function () {
    keep('en');
    bar.parentNode.removeChild(bar);
    window.removeEventListener('scroll', ask);
    window.removeEventListener('resize', ask);
  });
  document.body.appendChild(bar);
  var queued = false;
  function check() {
    queued = false;
    var b = bar.getBoundingClientRect(), hit = false;
    var list = document.querySelectorAll('a[href^="/get/"], .badges, .store-badge, a.btn.primary');
    for (var j = 0; j < list.length && !hit; j++) {
      var n = list[j];
      if (bar.contains(n)) continue;
      var r = n.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      hit = r.left < b.right + 8 && r.right > b.left - 8 && r.top < b.bottom + 48 && r.bottom > b.top - 48;
    }
    bar.classList.toggle('is-tucked', hit);
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(check); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  requestAnimationFrame(function () { bar.classList.add('is-in'); check(); });
  setTimeout(check, 600);
  setInterval(check, 1000);
})();
