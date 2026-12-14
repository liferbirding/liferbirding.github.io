(function () {
  var header = document.getElementById('siteHeader');
  var toggle = document.getElementById('menuToggle');
  var panel = document.getElementById('mobileNav');
  if (!header || !toggle || !panel) return;

  var wide = window.matchMedia('(min-width:861px)');

  function setOpen(open) {
    header.setAttribute('data-menu-open', open ? 'true' : 'false');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  panel.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', function (e) {
    if (!header.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  wide.addEventListener('change', function (e) {
    if (e.matches) setOpen(false);
  });
})();
