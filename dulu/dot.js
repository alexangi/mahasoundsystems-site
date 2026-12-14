// Deck dot (Alex 14 Dec, concept A): cold white tick on each kick when DECK is off, amber glow that swells on the kick when DULU is on.
// Silent page: it shows both states in turn at 122 BPM. Tap: play with DULU on, then DECK on/off. Reduced motion: holds still.
(function () {
  var d = document.getElementById('dDot'), st = document.getElementById('dSt'), hint = document.getElementById('dHint'), w = document.querySelector('.ddot');
  if (!d || !w) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)'), t0 = performance.now(), last = '', lastH = '', vis = true;
  function set(on, k, f, playing) {
    w.classList.toggle('on', on); w.classList.toggle('off', !on);
    w.style.setProperty('--k', k.toFixed(3)); w.style.setProperty('--f', f);
    var s = on ? 'Glowing · DULU on' : 'Ticking · straight through';
    if (s !== last) { st.textContent = last = s; }
    var h = playing ? (on ? 'Tap: straight through' : 'Tap: DULU back on') : 'Tap the dot to hear it';
    if (h !== lastH) { hint.textContent = lastH = h; d.setAttribute('aria-label', playing ? h : 'Play a track through DULU'); d.setAttribute('aria-pressed', playing && on ? 'true' : 'false'); }
  }
  function frame(now) {
    if (vis) {
      var D = window.duluDeck && window.duluDeck.st(), playing = !!(D && D.playing), on, ph, beat;
      if (playing) { beat = 60 / D.bpm; ph = (D.t % beat); on = D.dulu; }
      else { beat = 60 / 122; var t = (now - t0) / 1000; ph = t % beat; on = Math.floor(t / (beat * 8)) % 2 === 0; }
      if (still.matches) set(playing ? on : true, 0.55, on ? 0 : 1, playing);
      else set(on, Math.exp(-ph / 0.16), ph < 0.05 ? 1 : 0, playing);
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(w);
  d.addEventListener('click', function () { if (window.duluDeck) window.duluDeck.tap(); });
  requestAnimationFrame(frame);
})();
