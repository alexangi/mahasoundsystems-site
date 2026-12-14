// "The lamp, state by state" (Alex 15 Dec: the One lamp board's states as a section in the scroll).
// Scroll walks the states; a row tap jumps there; the controls under the list take over until the next scroll step.
// Same law as the box and plugin (/lamp.js), drawn crisp.
(function () {
  var sec = document.getElementById('lamp'), L = window.DULU_LAMP;
  if (!sec || !L) return;
  var svg = sec.querySelector('.lsv'), rows = [].slice.call(sec.querySelectorAll('.lst li')), now = sec.querySelector('.lnow');
  var cD = sec.querySelector('#lcDeck'), cE = sec.querySelector('#lcEra'), cW = sec.querySelector('#lcWarm'), cL = sec.querySelector('#lcLift');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var R = L.READY, S = [
    { lit: 0, era: 0, warm: 0, lift: 0 },
    { lit: 1, era: 2, warm: 0, lift: 0 },
    { lit: 1, era: 2, warm: 300, lift: 0 },
    { lit: 1, era: 3, warm: 400, lift: 4.5 },
    { lit: 1, era: 'cycle', warm: 200, lift: 2 },
    { lit: 1, era: 2, warm: 300, lift: 2, state: 'warming' },
    { lit: 1, era: 2, warm: 300, lift: 2, hot: 1 },
    { lit: 1, era: 2, warm: 300, lift: 2, state: 'dead' },
    { lit: 1, era: 2, warm: 300, lift: 2, state: 'off' }];
  var idx = 0, man = null, t0 = performance.now();
  function cur() {
    var s = man || S[idx], t = performance.now() - t0, era = s.era, st = R, w01 = 0;
    if (era === 'cycle') era = Math.floor(t / 1700) % 4;
    if (s.state === 'warming') { var c = 4200, p = (t % c) / c; if (p < .86) { st = L.WARMING; w01 = 255 * p / .86; } }
    if (s.state === 'dead') st = L.DEAD;
    if (s.state === 'off') st = (t % 2600) < 1300 ? R : L.OFF;
    return { lit: s.lit, era: era, cart: L.CART[era & 3], warm: s.warm, hotter: 0, lift: s.lift, hot: s.hot || 0, state: st, warm01: w01 };
  }
  L.add(svg, svg.querySelector('g.lp'), 15, 15, cur, 1);
  function show(i) {
    rows.forEach(function (r, k) { r.classList.toggle('on', k === i && !man); r.setAttribute('aria-current', k === i && !man ? 'step' : 'false'); });
    if (!man) { var s = S[i]; cD.setAttribute('aria-pressed', s.lit ? 'true' : 'false'); cD.textContent = s.lit ? 'DECK ON' : 'DECK OFF';
      cE.value = s.era === 'cycle' ? 2 : s.era; cW.value = s.warm; cL.value = s.lift; }
  }
  function set(i) { if (i === idx && !man) return; idx = i; man = null; t0 = performance.now(); show(i); now.textContent = rows[i].querySelector('b').textContent; }
  // scroll: the sticky stage covers the section; progress picks the state
  var tall = sec.querySelector('.lsc');
  function onScroll() {
    if (getComputedStyle(tall).position !== 'relative') return;
    var r = sec.getBoundingClientRect(), span = r.height - innerHeight, p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    set(Math.min(S.length - 1, Math.floor(p * S.length)));
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  rows.forEach(function (r, k) { r.querySelector('button').addEventListener('click', function () {
    var top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight;
    if (span > 0) scrollTo({ top: top + span * (k + .5) / S.length, behavior: still.matches ? 'auto' : 'smooth' }); else set(k); }); });
  function manual() {
    man = { lit: cD.getAttribute('aria-pressed') === 'true' ? 1 : 0, era: +cE.value, warm: +cW.value, lift: +cL.value };
    rows.forEach(function (r) { r.classList.remove('on'); });
    now.textContent = man.lit ? ['00s', '90s', '80s', '70s'][man.era] + ' · WARMTH ' + man.warm + ' % · PEAK LIFT +' + man.lift.toFixed(1) + ' dB' : 'DECK off · straight through';
  }
  cD.addEventListener('click', function () { var on = cD.getAttribute('aria-pressed') !== 'true'; cD.setAttribute('aria-pressed', on ? 'true' : 'false'); cD.textContent = on ? 'DECK ON' : 'DECK OFF'; manual(); });
  [cE, cW, cL].forEach(function (c) { c.addEventListener('input', manual); });
  show(0); now.textContent = rows[0].querySelector('b').textContent;
})();
