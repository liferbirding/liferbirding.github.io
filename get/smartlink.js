(function () {
  var cfg = window.LIFER_SMARTLINK || {};

  var APPLE_APP_ID = '6762440686';
  var APPLE_PT = '128785659';
  var PLAY_PACKAGE = 'com.liferbirding.app';
  var SOURCES = [
    'poster-sandspit', 'poster-beach', 'poster-city', 'poster-park', 'poster-bush',
    'poster-pond-game', 'poster-dusk-game', 'poster-bush-game', 'poster-park-game',
    'web', 'web-qr', 'email', 'ig', 'fb', 'tiktok', 'yt',
    'test'
  ];
  var DEFAULT_SOURCE = 'direct';
  var FORCED_SOURCE = cfg.forcedSource ? String(cfg.forcedSource) : '';

  function appleUrl(src) {
    if (!APPLE_PT) return 'https://apps.apple.com/app/id' + APPLE_APP_ID;
    return 'https://apps.apple.com/app/apple-store/id' + APPLE_APP_ID +
      '?pt=' + encodeURIComponent(APPLE_PT) +
      '&ct=' + encodeURIComponent(src) +
      '&mt=8';
  }

  function playUrl(src) {
    var referrer = 'utm_source=' + src +
      '&utm_medium=smartlink' +
      '&utm_campaign=lifer' +
      '&utm_content=' + src;
    return 'https://play.google.com/store/apps/details?id=' + PLAY_PACKAGE +
      '&referrer=' + encodeURIComponent(referrer);
  }

  function readSource() {
    var raw = '';
    if (FORCED_SOURCE) {
      raw = FORCED_SOURCE;
    } else {
      try { raw = new URLSearchParams(location.search).get('src') || ''; } catch (e) { raw = ''; }
    }
    var clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
    return SOURCES.indexOf(clean) !== -1 ? clean : DEFAULT_SOURCE;
  }

  function detectPlatform() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
    if (/Android/.test(ua)) return 'android';
    return 'other';
  }

  var src = readSource();
  cfg.src = src;
  window.LIFER_SMARTLINK = cfg;
  var platform = detectPlatform();
  var apple = appleUrl(src);
  var play = playUrl(src);
  var target = platform === 'ios' ? apple : (platform === 'android' ? play : null);

  if (target) location.replace(target);

  function fillLinks() {
    var a = document.getElementById('appleLink');
    var p = document.getElementById('playLink');
    if (a) a.href = apple;
    if (p) p.href = play;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fillLinks);
  } else {
    fillLinks();
  }
})();
