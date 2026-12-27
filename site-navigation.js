/* Keep anchor destinations clear of the actual mobile header height. */
(function () {
  var nav = document.querySelector('nav');
  if (!nav) return;
  function updateNavHeight() {
    document.documentElement.style.setProperty('--pyf-nav-height', nav.offsetHeight + 'px');
  }
  updateNavHeight();
  window.addEventListener('resize', updateNavHeight);
  window.addEventListener('load', updateNavHeight);
  if ('ResizeObserver' in window) new ResizeObserver(updateNavHeight).observe(nav);
})();

(function () {
  // Highlight only the visible homepage section.
  var menuLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  var menuSections = menuLinks.map(function(link) {
    return document.getElementById(link.getAttribute('href').slice(1));
  });
  var navBar = document.querySelector('nav');
  if (!navBar || !menuLinks.length) return;
  var menuFrame = false;
  function updateMenu() {
    menuFrame = false;
    var active = -1;
    var boundary = Math.max(navBar.getBoundingClientRect().bottom + 24, 124);
    menuSections.forEach(function(section, i) {
      if (section && section.getBoundingClientRect().top <= boundary) active = i;
    });
    var last = menuSections[menuSections.length - 1];
    if (last && last.getBoundingClientRect().top < window.innerHeight &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = menuSections.length - 1;
    }
    menuLinks.forEach(function(link, i) {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function queueMenuUpdate() {
    if (!menuFrame) {
      menuFrame = true;
      requestAnimationFrame(updateMenu);
    }
  }
  window.addEventListener('scroll', queueMenuUpdate, { passive: true });
  window.addEventListener('resize', queueMenuUpdate);
  window.addEventListener('hashchange', queueMenuUpdate);
  window.addEventListener('load', queueMenuUpdate);
  updateMenu();
})();

/* A native disclosure works with touch and keyboard even without JavaScript. */
(function () {
  var container = document.querySelector('.nav-blog');
  if (!container) return;
  var menu = container.querySelector('.nav-blog-menu');
  var toggle = menu && menu.querySelector('summary');
  if (!menu || !toggle) return;
  var desktopHover = window.matchMedia('(min-width:901px) and (hover:hover) and (pointer:fine)');
  container.addEventListener('pointerenter', function (event) {
    if (desktopHover.matches && event.pointerType === 'mouse') menu.open = true;
  });
  container.addEventListener('pointerleave', function (event) {
    if (desktopHover.matches && event.pointerType === 'mouse' && !container.contains(document.activeElement)) menu.open = false;
  });
  container.addEventListener('focusout', function (event) {
    if (!container.contains(event.relatedTarget)) menu.open = false;
  });
  document.addEventListener('pointerdown', function (event) {
    if (menu.open && !container.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      if (container.contains(document.activeElement)) toggle.focus();
    }
  });
  menu.addEventListener('toggle', function () {
    toggle.setAttribute('aria-label',menu.open ? 'Hide blog categories' : 'Show blog categories');
    toggle.title = menu.open ? 'Hide blog categories' : 'Show blog categories';
  });
})();
