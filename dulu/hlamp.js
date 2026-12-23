// The hero's listen card (Alex 15 Dec: press ON, hear the difference). The lamp runs the box's law (/lamp.js).
// Play/pause, ON lit/dark and three plugin presets drive the page's one player (listen.js, window.duluDeck).
(function () {
  var host = document.getElementById('hLamp'), st = document.getElementById('hSt'), b = document.getElementById('hBtn'), dk = document.getElementById('hDeck'),
      pp = document.getElementById('hPlay'), tr = document.getElementById('hTr'), pos = document.getElementById('hPos'), ch = [].slice.call(document.querySelectorAll('.hch button'));
  var pl = document.getElementById('hPl');
  if (!host || !window.DULU_LAMP) return;
  var started = 0, L = window.DULU_LAMP, IDLE = { lit: 1, era: 3, cart: L.CART[3], warm: 300, hotter: 0, lift: 2.5 }, last = '';
  function D() { return window.duluDeck && window.duluDeck.st(); }
  function get() {
    var d = D(), o, p;
    if (d && d.playing) { p = d.p || {}; o = { lit: d.dulu ? 1 : 0, era: p.era | 0, cart: L.CART[p.era & 3] * (p.worn ? 1.5 : 1), worn: p.worn ? 1 : 0, warm: +p.warm || 0, hotter: p.hot ? 1 : 0, lift: +p.dyn || 0 }; }
    else { o = {}; for (var k in IDLE) o[k] = IDLE[k]; }
    o.hot = 0; o.state = L.READY; ui(d); return o;
  }
  function ui(d) {
    if (d && d.playing) started = 1;  // a setting picked in the lower list counts too
    var on = !d || d.dulu, playing = !!(d && d.playing), p = d && d.p, txt = on ? 'Setting ' + (p && started ? p.n + ' · ' + p.name : '04 · Disco biscuit') : 'ON dark · the original, bit for bit';
    var nt = d && d.note || ''; var key = txt + nt + playing + on + (p ? p.n : '');
    if (key !== last) { last = key; st.textContent = txt;
      dk.setAttribute('aria-pressed', on ? 'true' : 'false'); dk.setAttribute('aria-label', on ? 'ON: lit, through DULU' : 'ON: dark, the original');
      pp.setAttribute('aria-pressed', playing ? 'true' : 'false'); pp.setAttribute('aria-label', playing ? 'Pause' : 'Play'); b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); if (pl) pl.textContent = nt || (playing ? 'PAUSE' : 'PLAY');
      ch.forEach(function (c) { c.setAttribute('aria-pressed', (started ? p && +c.dataset.k === parseInt(p.n, 10) - 1 : +c.dataset.k === 3) ? 'true' : 'false'); }); if (0) ch.forEach(function (c) { c.setAttribute('aria-pressed', p && +c.dataset.k === parseInt(p.n, 10) - 1 ? 'true' : 'false'); });
      if (window.duluDeck && window.duluDeck.info) { var i = window.duluDeck.info(); if (i.title) tr.textContent = i.title; } }
    if (d && pos && d.t != null && window.duluDeck.info) { var len = window.duluDeck.info().len; pos.style.width = len ? Math.min(100, d.t / len * 100).toFixed(1) + '%' : '0'; }
  }
  L.add(host, host.querySelector('g.lp'), 13, 13, get, 1);
  function go(f) { var x = window.duluDeck; if (!x) return; if (!started) { started = 1; last = ''; if (!x.st().playing) { x.pick(3); return; } } f(x); }
  pp.addEventListener('click', function () { go(function (x) { var d = x.st(); if (!d.playing && !d.dulu) x.deck(); x.pp(); }); });
  b.addEventListener('click', function () { go(function (x) { x.pp(); }); });
  dk.addEventListener('click', function () { go(function (x) { if (!x.st().playing) { x.pick(x.info().cur); if (x.st().dulu) x.deck(); } else x.deck(); }); });
  ch.forEach(function (c) { c.addEventListener('click', function () { var x = window.duluDeck; if (x) { started = 1; last = ''; x.pick(+c.dataset.k); } }); });
})();
