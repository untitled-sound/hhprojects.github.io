/* Hero drips: a few runs of paint off the last line of the name, once on load. */
(function () {
  var last = document.querySelector('.tag .line:last-child');
  if (!last) return;

  var chars = last.querySelectorAll('.ch');
  var width = last.offsetWidth;
  if (!width) return;

  // [letter index, position across that letter, length in em, delay in s]
  var runs = [
    [0, 0.30, 0.22, 1.1],
    [2, 0.62, 0.34, 1.6],
    [4, 0.40, 0.16, 2.1],
    [5, 0.72, 0.28, 2.5]
  ];

  runs.forEach(function (r) {
    var ch = chars[r[0]];
    if (!ch) return;
    var drip = document.createElement('i');
    drip.className = 'drip';
    drip.setAttribute('aria-hidden', 'true');
    // Percent of the line's width, so the drips stay put when the type rescales.
    drip.style.left = ((ch.offsetLeft + ch.offsetWidth * r[1]) / width * 100) + '%';
    drip.style.setProperty('--len', r[2] + 'em');
    drip.style.setProperty('--d', r[3] + 's');
    last.appendChild(drip);
  });
})();

/* Documentation template: highlight the contents entry for the section in view. */
(function () {
  var links = document.querySelectorAll('.toc a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;

  var byTarget = new Map();
  links.forEach(function (a) {
    var target = document.querySelector(a.getAttribute('href'));
    if (target) byTarget.set(target, a);
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      byTarget.get(e.target).setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-15% 0px -70% 0px' });

  byTarget.forEach(function (a, target) { io.observe(target); });
})();

/* Gallery: sensitive pieces stay blurred until the viewer clicks to show them. */
(function () {
  document.querySelectorAll('.piece.sensitive').forEach(function (piece) {
    var art = piece.querySelector('.frame') || piece.querySelector('img');
    if (!art) return;

    var wrap = document.createElement('div');
    wrap.className = 'reveal-wrap';
    art.parentNode.insertBefore(wrap, art);
    wrap.appendChild(art);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'reveal';
    var note = document.createElement('span');
    note.className = 'reveal-note';
    note.textContent = piece.getAttribute('data-warning') || 'Sensitive content';
    var act = document.createElement('span');
    act.className = 'reveal-act';
    act.textContent = 'Show';
    btn.appendChild(note);
    btn.appendChild(act);
    wrap.appendChild(btn);

    // Keep the hidden image out of the tab order and stop it opening before it is shown.
    var link = art.tagName === 'A' ? art : null;
    if (link) {
      link.setAttribute('tabindex', '-1');
      link.addEventListener('click', function (e) {
        if (!piece.classList.contains('shown')) { e.preventDefault(); btn.click(); }
      });
    }

    btn.addEventListener('click', function () {
      piece.classList.add('shown');
      if (link) link.removeAttribute('tabindex');
      btn.remove();
    });
  });
})();

/* Gallery: looping videos play only while on screen, and not at all if the viewer prefers less motion. */
(function () {
  var vids = document.querySelectorAll('.piece video');
  if (!vids.length) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  vids.forEach(function (v) {
    v.muted = true;
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
  });
  if (reduce || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); }
      else e.target.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(function (v) { io.observe(v); });
})();