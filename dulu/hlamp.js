// The lamp on the hero (Alex 14 Dec): the box's one lamp, same law as the plugin (/lamp.js).
// Silent page: it walks MP3 -> + CARTRIDGE -> + WARMTH -> + DYNAMICS on an idle beat. Tap: plays the track with DULU on, then DECK on/off.
(function () {
  var host = document.getElementById('hLamp'), st = document.getElementById('hSt'), hint = document.getElementById('hHint'), b = document.getElementById('hBtn');
  if (!host || !window.DULU_LAMP) return;
  var L = window.DULU_LAMP, still = matchMedia('(prefers-reduced-motion: reduce)');
  var WALK = [
    { say: 'MP3 · straight through', s: { lit: 0, era: 0, cart: 0, warm: 0, hotter: 0, lift: 0 } },
    { say: '+ CARTRIDGE · rounder', s: { lit: 1, era: 2, cart: 57, warm: 0, hotter: 0, lift: 0 } },
    { say: '+ WARMTH · it glows', s: { lit: 1, era: 2, cart: 57, warm: 300, hotter: 0, lift: 0 } },
    { say: '+ DYNAMICS · wider on the kick', s: { lit: 1, era: 3, cart: 80, warm: 400, hotter: 0, lift: 4.5 } }];
  var t0 = performance.now(), lastSay = '', lastHint = '';
  function say(a, h, playing, on) { if (a !== lastSay) st.textContent = lastSay = a; if (h !== lastHint) { hint.textContent = lastHint = h; b.setAttribute('aria-label', playing ? h : 'Play a track through DULU'); b.setAttribute('aria-pressed', playing && on ? 'true' : 'false'); } }
  function get() {
    var D = window.duluDeck && window.duluDeck.st(), o;
    if (D && D.playing) { var p = D.p || {};
      o = { lit: D.dulu ? 1 : 0, era: p.era | 0, cart: L.CART[p.era & 3] * (p.worn ? 1.5 : 1), warm: +p.warm || 0, hotter: p.hot ? 1 : 0, lift: +p.dyn || 0 };
      say(D.dulu ? 'DULU on · ' + p.name : 'Straight through', D.dulu ? 'Tap: straight through' : 'Tap: DULU back on', 1, D.dulu); }
    else { var i = still.matches ? 3 : Math.floor((performance.now() - t0) / 2600) % WALK.length; o = WALK[i].s; say(WALK[i].say, 'Tap the lamp to hear it', 0, 0); }
    o.hot = 0; o.state = L.READY; return o;
  }
  L.add(host, host.querySelector('g.lp'), 13, 13, get, 1);
  b.addEventListener('click', function () { if (window.duluDeck) window.duluDeck.tap(); });
})();
