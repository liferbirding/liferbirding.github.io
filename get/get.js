(function () {
  var el = document.getElementById('liferStrings');
  if (!el) return;
  var table;
  try { table = JSON.parse(el.textContent); } catch (e) { return; }
  var code = null;
  try { code = localStorage.getItem('lifer-lang'); } catch (e) {}
  if (code === 'en') return;
  if (!table[code]) {
    code = null;
    var prefs = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < prefs.length; i++) {
      var c = String(prefs[i]).toLowerCase().split('-')[0];
      if (c === 'no' || c === 'nn') c = 'nb';
      if (c === 'en') return;
      if (table[c]) { code = c; break; }
    }
  }
  if (!code) return;
  var s = table[code];
  document.documentElement.lang = code;
  if (s['get.title']) document.title = s['get.title'];
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (n) {
    var v = s[n.getAttribute('data-i18n')];
    if (v) n.textContent = v;
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (n) {
    n.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      var a = pair.split(':'), v = s[a[1]];
      if (v) n.setAttribute(a[0], a[0] === 'src' ? '/' + v : v);
    });
  });
})();

(function () {
  var box = document.getElementById('getQr');
  if (!box || typeof window.qrcode !== 'function') return;
  var src = (window.LIFER_SMARTLINK && window.LIFER_SMARTLINK.src) || 'direct';
  var url = 'https://liferbirding.com/get/?src=' + encodeURIComponent(src);
  var qr = window.qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  var n = qr.getModuleCount(), d = '';
  for (var y = 0; y < n; y++) {
    for (var x = 0; x < n; x++) {
      if (!qr.isDark(y, x)) continue;
      var run = 1;
      while (x + run < n && qr.isDark(y, x + run)) run++;
      d += 'M' + x + ' ' + y + 'h' + run + 'v1h-' + run + 'z';
      x += run - 1;
    }
  }
  box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#121019" d="' + d + '"/></svg>';
  box.setAttribute('data-url', url);
})();
