/* Mobile-only, manually controlled carousel. The desktop incident grid is unchanged. */
(function () {
  var track = document.getElementById('recent-incidents');
  var controls = document.querySelector('.incident-pagination');
  if (!track || !controls) return;
  var cards = Array.from(track.querySelectorAll('.why-pair'));
  if (cards.length < 2) return;
  var mobile = window.matchMedia('(max-width:900px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion:reduce)');
  var frame = 0;
  var dots = cards.map(function (card, i) {
    var button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Show example ' + (i + 1) + ' of ' + cards.length);
    button.addEventListener('click', function () {
      var left = card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
      track.scrollTo({left:left,behavior:reduceMotion.matches ? 'auto' : 'smooth'});
    });
    controls.appendChild(button);
    return button;
  });
  function update() {
    frame = 0;
    if (!mobile.matches) return;
    var left = track.getBoundingClientRect().left, closest = 0, distance = Infinity;
    cards.forEach(function (card, i) {
      var d = Math.abs(card.getBoundingClientRect().left - left);
      if (d < distance) {distance = d; closest = i;}
    });
    dots.forEach(function (dot, i) {
      if (i === closest) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function sync() {
    controls.hidden = !mobile.matches;
    if (mobile.matches) {
      track.setAttribute('tabindex', '0');
      queue();
    } else {
      track.removeAttribute('tabindex');
      track.scrollLeft = 0;
    }
  }
  track.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', sync);
  if (mobile.addEventListener) mobile.addEventListener('change', sync);
  else mobile.addListener(sync);
  sync();
})();
