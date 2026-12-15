/* DULU, the lamp, for the website. The law is a line-for-line port of the plugin's dulu_lamp.h (build after 0.9.38; Alex's pick, 14 Dec 2026):
   one lamp per deck in the valve's hole, 69 lights in a 9 x 9 window. Plain MP3 / DECK off: a cold white 3 x 3 square that ticks on the kick.
   CARTRIDGE rounds it, WARMTH turns it amber, PEAK LIFT makes it wider on the kick. IN LEVEL HIGH = the 7 rim lights at the bottom (the IN end) red, steady (spec 0.3.24, plugin a20a191). Faulty valve: every second ring light blinks red (spec 0.3.23, plugin c3dbb00).
   The site has no kick detector (the box and plugin use dulu_dot.h on the kick band): here the kick comes from the beat grid of the track that
   is playing (window.duluDeck), or from an idle 122 BPM clock, and the tick and swell follow dulu_dot.h's timings (60 ms tick, 0.16 s fall).
   Drawing follows the plugin's lampDraw (MDuluUI): window radius 11.4 mm, pitch 2*R*0.86/9, dot radius 0.36 pitch, unlit dots white at 3.5 %. */
(function () {
  'use strict';
  var N = 9, R2 = 22, RING = 16, TAU = 0.150, CORE = 1.5, GROW = 3.1, TICKB = 204, REST = 13, BASE = 0.42,
      READY = 0, WARMING = 1, FAULTY = 2, DEAD = FAULTY, OFF = 3, NUM_MS = 1000, BLOOM_MS = 420, FLASH_MS = 90, OFF_MS = 500, NONE = 255;
  var DOT_GAP = 334, DOT_TICK = 60, DOT_TAU = 0.160;
  var DIGIT = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 1, 1], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
  var WORN_T = [[0,0,77,104,77,77,77,0,0],[0,106,114,121,141,90,109,77,0],[77,111,140,114,119,169,118,77,77],[77,110,158,207,231,207,139,98,77],[91,115,201,165,255,165,201,115,91],[77,98,139,207,231,207,158,110,77],[77,77,118,169,119,114,140,111,77],[0,77,109,90,141,121,114,106,0],[0,0,77,77,77,104,77,0,0]];
  var ERA_NUM = [0, 90, 80, 70], u8 = function (x) { return Math.max(0, Math.min(255, Math.floor(x))); };

  function lampInit() { return { round: 0, glow: 0, wide: 0, env: 0, tick: 0, hot: 0, state: 0, ph: 0, num: NONE, prog: 0, bloom: 0, r: 0, g: 0, w: 0, ms: 0, numT: 0, bloomT: 0, flashT: 0, offT: 0, on: 0, era: 0, first: 1, k: Math.exp(-0.001 / TAU) }; }
  // the kick as dulu_dot.h shapes it: a 60 ms tick (never closer than 334 ms) and a swell that jumps up on the kick and falls back with 0.16 s
  function dotInit() { return { env: 0, tick: 0, gap: 0, k: Math.exp(-0.001 / DOT_TAU) }; }
  function dotMs(d, kick, x) { if (d.gap) d.gap--; if (kick && !d.gap) { d.gap = DOT_GAP; d.tick = DOT_TICK; } d.env *= d.k; if (kick && x > d.env) d.env = x; var t = d.tick ? 1 : 0; if (d.tick) d.tick--; return t; }

  // dulu_lamp_ms, once a millisecond
  function lampMs(s, env, tick, lit, era, cart, worn, warmPct, hotter, lift, hot, state, warm) {
    var on = lit && state === READY ? 1 : 0, r = 0, g = 0, w = 0;
    if (s.first) { s.first = 0; s.era = era; s.on = on; }
    if (era !== s.era) { s.era = era; if (state === READY) s.numT = NUM_MS; }
    if (on && !s.on) { s.bloomT = BLOOM_MS; s.flashT = 0; }
    if (!on && s.on && state === READY) { s.flashT = FLASH_MS; s.bloomT = 0; s.r = s.g = s.w = 0; }
    s.on = on;
    if (on) { r = cart > 0 ? Math.sqrt(cart / 120) : 0; if (r > 1) r = 1;
      g = warmPct / 500 * (hotter ? 1.2 : 1); if (g < 0) g = 0; if (g > 1) g = 1;
      w = lift / 4.5; if (w < 0) w = 0; if (w > 1) w = 1; }
    s.r = r + (s.r - r) * s.k; s.g = g + (s.g - g) * s.k; s.w = w + (s.w - w) * s.k;
    s.round = u8(255 * s.r + 0.5); s.glow = u8(255 * s.g + 0.5); s.wide = u8(255 * s.w + 0.5);
    s.env = u8(255 * env + 0.5); s.tick = (tick || s.flashT) ? 1 : 0;
    s.worn = on && worn && cart > 0 ? 1 : 0;
    s.hot = hot ? 1 : 0; s.state = state; s.ms = (s.ms + 1) & 0xffff; s.ph = (s.ms >> 3) & 255;
    s.num = s.numT && state === READY ? ERA_NUM[era & 3] : NONE;
    s.bloom = s.bloomT ? Math.floor(1 + (254 * (BLOOM_MS - s.bloomT)) / BLOOM_MS) : 0;
    if (state === OFF) { if (s.offT < OFF_MS) s.offT++; s.prog = Math.floor((255 * s.offT) / OFF_MS); }
    else { s.offT = 0; s.prog = state === WARMING ? u8(warm) : 0; }
    if (s.numT) s.numT--; if (s.bloomT) s.bloomT--; if (s.flashT) s.flashT--;
  }
  function bytes(s) { return [s.round, s.glow, s.wide, s.env, s.tick, s.hot, s.state, s.ph, s.num, s.prog, s.bloom, s.worn]; }

  // dulu_lamp_px: the picture from the eleven bytes; rgb = 81 x 3
  function px(b, rgb) {
    var r = b[0] / 255, g = b[1] / 255, w = b[2] / 255, env = b[3] / 255;
    var t = 1 - (1 - r) * (1 - g) * (1 - w), m = t * 3 > 1 ? 1 : t * 3;
    var e = (b[4] ? TICKB : REST) / 255 * (1 - m) + (BASE + (1 - BASE) * env) * m;
    var a = CORE + GROW * (0.35 * t + 0.65 * w * (0.4 + 0.6 * env)) + 0.25 * g, soft = 0.12 + 2.4 * g;
    var ph = b[7], tri = ph < 128 ? ph * 2 : (255 - ph) * 2, pg = b[9] / 255, c = g + 0.25 * t; if (c > 1) c = 1;
    var cr = 207 + 48 * c, cg = 216 - 62 * c, cb = 226 - 195 * c, i, j;
    for (j = -4; j <= 4; j++) for (i = -4; i <= 4; i++) {
      var o = ((j + 4) * N + (i + 4)) * 3, q = i * i + j * j, ai = Math.abs(i), aj = Math.abs(j), v;
      rgb[o] = rgb[o + 1] = rgb[o + 2] = 0; if (q > R2) continue;
      if (b[6] === OFF) { v = 0;
        if (pg < 0.45) { if (aj < 0.5 + 4.5 * (1 - pg / 0.45)) v = 0.9; }
        else if (pg < 0.8) { if (aj === 0 && ai < 0.5 + 4.5 * (1 - (pg - 0.45) / 0.35)) v = 0.9; }
        else if (q === 0) v = 0.9 * (1 - pg) * 5;
        rgb[o] = u8(207 * v + 0.5); rgb[o + 1] = u8(216 * v + 0.5); rgb[o + 2] = u8(226 * v + 0.5); continue; }
      if (b[6] === WARMING) { var rad = 4.7 * pg, dq = Math.sqrt(q);
        if (dq <= rad + 0.01) { v = dq > rad - 1 ? 0.85 : 0.30 + 0.20 * tri / 255; rgb[o] = u8(255 * v + 0.5); rgb[o + 1] = u8(154 * v + 0.5); rgb[o + 2] = u8(31 * v + 0.5); }
        continue; }
      if (b[8] !== NONE) {
        if (aj <= 2 && ai >= 1 && ai <= 3) { var dg = i < 0 ? Math.floor(b[8] / 10) % 10 : b[8] % 10, col = i < 0 ? i + 3 : i - 1;
          if (DIGIT[dg][j + 2] & (4 >> col)) { rgb[o] = u8(cr * 0.9 + 0.5); rgb[o + 1] = u8(cg * 0.9 + 0.5); rgb[o + 2] = u8(cb * 0.9 + 0.5); } } }
      else { var sq = Math.max(ai, aj), d = sq + (Math.sqrt(q) - sq) * r;
        v = (a + 0.5 * soft - d) / soft; if (v < 0) v = 0; if (v > 1) v = 1; v *= e;
        if (b[10]) { var pos = (b[10] - 1) / 254, x = Math.abs(Math.sqrt(q) - 5.2 * pos); x = (1 - x / 0.9) * (1 - 0.6 * pos); if (x > v) v = x; }
        if (b[11]) v = v * WORN_T[j + 4][i + 4] / 255;   // WORN: uneven, fainter to the rim (Alex 15 Dec, pick B)
        rgb[o] = u8(cr * v + 0.5); rgb[o + 1] = u8(cg * v + 0.5); rgb[o + 2] = u8(cb * v + 0.5); }
      if (q >= RING) {
        if (b[6] === DEAD) { if (ph < 128 && !((ai | aj) & 1)) { rgb[o] = 255; rgb[o + 1] = 40; rgb[o + 2] = 30; } else rgb[o] = rgb[o + 1] = rgb[o + 2] = 0; }
        else if (b[5] && j >= 3) { rgb[o] = 255; rgb[o + 1] = 40; rgb[o + 2] = 30; } }
    }
  }

  // ---- the kick: the beat grid of the track that plays, else an idle clock ----
  var still = matchMedia('(prefers-reduced-motion: reduce)'), T0 = performance.now();
  function beat(now, deck) {   // returns phase in s since the last beat and the beat length
    var D = window.duluDeck && window.duluDeck.st && window.duluDeck.st();
    if (D && D.playing) { if (deck === 2) return { ph: 0, bl: 1e9, playing: 0 };   // the player is deck 1: deck 2 has no music, its lamp stays quiet (Alex 16 Dec)
      var bl = 60 / D.bpm; return { ph: D.t % bl, bl: bl, playing: 1, dulu: D.dulu }; }
    var bl2 = 60 / 122, t = (now - T0) / 1000 + (deck === 2 ? 0.21 : 0); return { ph: t % bl2, bl: bl2, playing: 0 };
  }

  // ---- one lamp: law state + an SVG drawing in millimetres ----
  // CRISP (Alex 15 Dec: nothing may look AI-made): no haze on the panel, no bloom round the lights; each light is a clean dot behind the glass
  var CRISP = true;
  var SVGNS = 'http://www.w3.org/2000/svg', uid = 0;
  function el(n, a, p) { var e = document.createElementNS(SVGNS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function Lamp(g, x, y, get, deck) {   // g: an <svg> or <g> drawn in mm; get(): {lit, era, cart, warm, hotter, lift, hot, state, warm01}
    var R = 11.4, p = 2 * R * 0.86 / N, pr = p * 0.36, id = 'ul' + (++uid);
    var defs = el('defs', {}, g);
    var sp = el('radialGradient', { id: id + 's', gradientUnits: 'userSpaceOnUse', cx: x, cy: y, r: 13 }, defs), sp0 = el('stop', { offset: 12 / 13 * 0, 'stop-color': 'rgb(255,140,30)' }, sp), sp1 = el('stop', { offset: 1, 'stop-color': 'rgb(255,140,30)', 'stop-opacity': 0 }, sp);
    var ig = el('radialGradient', { id: id + 'i', gradientUnits: 'userSpaceOnUse', cx: x, cy: y, r: R, fr: 1 }, defs), ig0 = el('stop', { offset: 0 }, ig), ig1 = el('stop', { offset: 1 }, ig);
    var bl = el('filter', { id: id + 'b', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs), blur = el('feGaussianBlur', { stdDeviation: p * .45 }, bl);
    var gl = el('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: x - R, y1: y - R, x2: x + R * .2, y2: y + R * .2 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .07 }, gl); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, gl);
    var spill = el('circle', { cx: x, cy: y, r: 13, fill: 'url(#' + id + 's)', opacity: 0 }, g);
    var inner = el('circle', { cx: x, cy: y, r: R, fill: 'url(#' + id + 'i)', opacity: 0 }, g);
    var bloomG = el('g', { filter: 'url(#' + id + 'b)' }, g), dotsG = el('g', {}, g), D = [], B = [];
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var q = (i - 4) * (i - 4) + (j - 4) * (j - 4); if (q > R2) { D.push(null); B.push(null); continue; }
      var cx = +(x + (i - 4) * p).toFixed(3), cy = +(y + (j - 4) * p).toFixed(3);
      B.push(el('circle', { cx: cx, cy: cy, r: (p * .9).toFixed(3), fill: '#000', opacity: 0 }, bloomG));
      D.push(el('circle', { cx: cx, cy: cy, r: pr.toFixed(3), fill: '#fff', 'fill-opacity': .035 }, dotsG)); }
    el('circle', { cx: x, cy: y, r: R, fill: 'url(#' + id + 'g)' }, g);
    var s = lampInit(), d = dotInit(), rgb = new Uint8Array(N * N * 3), last = 0, lastBeat = -1, prev = '';
    function step(now) {
      var c = get(), n = last ? Math.min(250, Math.round(now - last)) : 1; last = now;
      var B0 = beat(now, deck), still1 = still.matches;
      for (var k = 0; k < n; k++) {
        var tms = now - (n - 1 - k), bb = n > 1 ? beat(tms, deck) : B0, kick = 0;
        if (bb.ph < lastBeat - 0.05 || (lastBeat < 0)) kick = 1; lastBeat = bb.ph;
        var tk = dotMs(d, kick && !still1, 0.9), env = still1 ? 0.6 : d.env;
        lampMs(s, env, still1 ? 1 : tk, c.lit ? 1 : 0, c.era, c.cart, c.worn ? 1 : 0, c.warm, c.hotter, c.lift, c.hot, c.state || READY, c.warm01 || 0);
      }
      var b = bytes(s); px(b, rgb);
      var key = rgb.join(','); if (key === prev) return; prev = key; if (g.__px) g.__px(rgb, b);   // the 3D box paints its own light board (dulu/3d)
      var gg = b[1] / 255, sum = 0, top = [0, 0, 0], tm = 0;
      for (var m = 0; m < 81; m++) { var mm = Math.max(rgb[3 * m], rgb[3 * m + 1], rgb[3 * m + 2]); sum += mm; if (mm > tm) { tm = mm; top = [rgb[3 * m], rgb[3 * m + 1], rgb[3 * m + 2]]; } }
      var lvl = sum / (69 * 255);
      if (CRISP) { spill.setAttribute('opacity', 0); inner.setAttribute('opacity', 0); } else if (gg > 0.03 && lvl > 0.02) { var r2 = 13 + 16 * gg * lvl; spill.setAttribute('r', r2.toFixed(2)); sp.setAttribute('r', r2.toFixed(2)); sp0.setAttribute('offset', (12 / r2).toFixed(3)); sp0.setAttribute('stop-opacity', (0.30 * gg * Math.min(1, 2 * lvl)).toFixed(3)); spill.setAttribute('opacity', 1);
        var tc = 'rgb(' + top.join(',') + ')'; ig0.setAttribute('stop-color', tc); ig1.setAttribute('stop-color', tc); ig0.setAttribute('stop-opacity', (0.32 * gg).toFixed(3)); ig1.setAttribute('stop-opacity', (0.06 * gg).toFixed(3)); inner.setAttribute('opacity', 1); }
      else { spill.setAttribute('opacity', 0); inner.setAttribute('opacity', 0); }
      blur.setAttribute('stdDeviation', (p * (0.25 + 0.35 * gg)).toFixed(3));
      for (var z = 0; z < 81; z++) { var e = D[z]; if (!e) continue; var r = rgb[3 * z], gn = rgb[3 * z + 1], bu = rgb[3 * z + 2], mx = Math.max(r, gn, bu);
        if (mx < 3) { e.setAttribute('fill', '#fff'); e.setAttribute('fill-opacity', .035); B[z].setAttribute('opacity', 0); continue; }
        var v = mx / 255, kk = 255 / mx, full = 'rgb(' + Math.round(r * kk) + ',' + Math.round(gn * kk) + ',' + Math.round(bu * kk) + ')';
        e.setAttribute('fill', full); e.setAttribute('fill-opacity', (0.10 + 0.90 * v).toFixed(3));
        if (gg > 0.03 && !CRISP) { B[z].setAttribute('fill', full); B[z].setAttribute('opacity', (0.42 * v * gg).toFixed(3)); } else B[z].setAttribute('opacity', 0); }
    }
    return { step: step, el: g };
  }

  // ---- one loop for every lamp on the page; only lamps in view are stepped ----
  var L = [], raf = 0;
  function loop(now) { raf = 0; for (var i = 0; i < L.length; i++) { var o = L[i]; if (o.vis && o.lamp.el.isConnected) o.lamp.step(now); } kick(); }
  function kick() { if (!raf && L.some(function (o) { return o.vis; })) raf = requestAnimationFrame(loop); }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { L.forEach(function (o) { if (o.host === e.target) o.vis = e.isIntersecting; }); }); kick(); }) : null;
  function add(host, g, x, y, get, deck) { var o = { host: host, vis: !io, lamp: Lamp(g, x, y, get, deck) }; L.push(o); if (io) io.observe(host); o.lamp.step(performance.now()); kick(); return o.lamp; }

  // settings of a box state (unit.js's DULU.base shape) for one deck
  var CART = [0, 24, 57, 80];
  function fromBox(c, n) { return { lit: !!c['d' + n], era: c.era | 0, cart: CART[c.era & 3] * (c.worn ? 1.5 : 1), worn: c.worn ? 1 : 0, warm: +c.warm || 0, hotter: c.hot ? 1 : 0, lift: +c['dyn' + n] || 0, hot: c.peak ? 1 : 0,
    state: c.warmOk === 'wait' ? WARMING : READY, warm01: c.warmOk === 'wait' ? ((performance.now() / 8) % 255) : 0 }; }

  window.DULU_LAMP = { init: lampInit, ms: lampMs, px: px, bytes: bytes, add: add, fromBox: fromBox, CART: CART, beat: beat, dotInit: dotInit, dotMs: dotMs, READY: READY, WARMING: WARMING, OFF: OFF, DEAD: FAULTY, FAULTY: FAULTY, NONE: NONE };
})();
