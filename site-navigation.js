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
