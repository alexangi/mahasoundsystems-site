// Home: DERU in its three set-ups, one picture each, changing by itself while in view.
(function () {
  var box = document.querySelector('.loop'); if (!box) return;
  var P = box.querySelectorAll('picture'), cap = box.querySelector('.cap'), i = 0, t;
  var L = ['<b>Listening</b>Sit down, hear every detail.', '<b>Party</b>Friends over, everyone dances.', '<b>Club</b>Full dance floor, the most bass.'];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function next() {
    var n = (i + 1) % 3, im = P[n].querySelector('img'); im.loading = 'eager';
    (im.decode ? im.decode() : Promise.resolve()).then(function () { P[i].className = ''; P[n].className = 'o'; cap.innerHTML = L[n]; i = n; }, function () {});
  }
  new IntersectionObserver(function (e) { clearInterval(t); if (e[e.length - 1].isIntersecting) t = setInterval(next, 3500); }, { threshold: .25 }).observe(box);
})();
