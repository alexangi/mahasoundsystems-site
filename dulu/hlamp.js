// The lamp on the hero (Alex 14 Dec; 15 Dec: show Disco biscuit and say "preset"): the box's one lamp, same law as the plugin (/lamp.js).
// Silent page: preset 04 Disco biscuit on an idle beat. Tap: plays the track through Disco biscuit, then DECK on/off.
(function () {
  var host = document.getElementById('hLamp'), st = document.getElementById('hSt'), hint = document.getElementById('hHint'), b = document.getElementById('hBtn');
  if (!host || !window.DULU_LAMP) return;
  var L = window.DULU_LAMP, DB = 3;   // index of 04 Disco biscuit in listen.js: ERA 70s, PEAK LIFT +2, WARMTH 300 %, HOTTER off
  var IDLE = { lit: 1, era: 3, cart: L.CART[3], warm: 300, hotter: 0, lift: 2 };
  var lastSay = '', lastHint = '';
  function say(a, h, playing, on) { if (a !== lastSay) st.textContent = lastSay = a; if (h !== lastHint) { hint.textContent = lastHint = h; b.setAttribute('aria-label', playing ? h : 'Play a track through VST preset 04, Disco biscuit'); b.setAttribute('aria-pressed', playing && on ? 'true' : 'false'); } }
  function get() {
    var D = window.duluDeck && window.duluDeck.st(), o;
    if (D && D.playing) { var p = D.p || {};
      o = { lit: D.dulu ? 1 : 0, era: p.era | 0, cart: L.CART[p.era & 3] * (p.worn ? 1.5 : 1), warm: +p.warm || 0, hotter: p.hot ? 1 : 0, lift: +p.dyn || 0 };
      say(D.dulu ? 'VST preset ' + p.n + '\u00a0· ' + p.name : 'DECK off · straight through', D.dulu ? 'Tap: DECK off' : 'Tap: DECK on', 1, D.dulu); }
    else { o = {}; for (var k in IDLE) o[k] = IDLE[k]; say('VST preset 04\u00a0· Disco biscuit', 'Tap the lamp to hear it', 0, 0); }
    o.hot = 0; o.state = L.READY; return o;
  }
  L.add(host, host.querySelector('g.lp'), 13, 13, get, 1);
  b.addEventListener('click', function () { if (window.duluDeck) window.duluDeck.tap(DB); });
})();
