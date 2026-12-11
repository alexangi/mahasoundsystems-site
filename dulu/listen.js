// DULU player (11 Dec): both versions play in sync at the same loudness; DECK switches in 10 ms.
// The chart shows, live, what DULU changes against the original (1/3-octave bands, equal loudness).
(function () {
  var D = {"fc":[31.5,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500,16000],"P":[{"n":"01","f":"01-gentle-warm","name":"Gentle warm","L":21.621633,"hear":"A touch of record and a little valve body. Subtle on purpose: the everyday one.","c":[0.82,0.59,0.62,0.48,0.47,0.19,0.11,0.21,0.07,0.04,0.07,0.02,-0.01,-0.03,-0.03,-0.02,0.03,0.14,0.06,0.1,0.15,-0.0,0.04,-0.07,-0.13,-0.2,-0.26,-0.4],"w":-1.3,"pu":0.30000001192092896,"t":-0.4000000059604645,"l":-0.02},{"n":"02","f":"02-club-classic","name":"Club classic","L":21.621633,"hear":"A more solid centre, a slightly softer top, and each kick lands with more weight.","c":[1.61,1.61,1.74,1.57,1.31,0.5,0.31,0.52,0.06,-0.07,-0.01,-0.09,-0.11,-0.08,-0.1,-0.05,0.08,0.41,0.15,0.2,0.44,0.1,0.12,-0.15,-0.33,-0.44,-0.67,-0.98],"w":-3.0,"pu":1.100000023841858,"t":-0.8999999761581421,"l":-0.04},{"n":"03","f":"03-80s-punch","name":"80s punch","L":21.621633,"hear":"Kicks land harder and sharper, with the middle era\u2019s softer top.","c":[1.21,1.53,1.52,1.3,1.24,0.33,-0.03,0.39,-0.19,-0.26,-0.2,-0.28,-0.29,-0.33,-0.29,-0.15,-0.04,0.39,0.3,0.45,0.59,0.36,0.39,0.26,0.09,0.04,-0.09,-0.48],"w":-2.9,"pu":1.2000000476837158,"t":-0.30000001192092896,"l":0.02},{"n":"04","f":"04-dusty-70s","name":"Dusty 70s","L":21.621633,"hear":"The narrowest stereo and the softest top, while the groove keeps punching.","c":[1.34,1.26,1.29,1.04,1.0,0.32,0.07,0.39,-0.03,-0.08,0.0,-0.08,-0.11,-0.17,-0.13,-0.06,0.04,0.36,0.28,0.43,0.56,0.27,0.3,0.09,-0.12,-0.23,-0.45,-0.96],"w":-3.7,"pu":0.800000011920929,"t":-0.699999988079071,"l":-0.02},{"n":"05","f":"05-vinyl-warm-up","name":"Vinyl warm-up","L":21.621633,"hear":"A thicker low end from the valve, kicks a little forward, the stereo drawn in a touch.","c":[2.5,1.85,1.84,1.56,1.59,0.55,0.13,0.51,-0.03,-0.16,-0.07,-0.17,-0.29,-0.28,-0.29,-0.19,-0.04,0.36,0.09,0.12,0.44,0.02,0.15,-0.08,-0.13,-0.2,-0.2,-0.33],"w":-1.4,"pu":1.399999976158142,"t":-0.4000000059604645,"l":-0.01},{"n":"06","f":"06-loud-master","name":"Lift a loud master","L":21.621633,"hear":"Only the kicks move: more contrast against the bass, same loudness, same tone.","c":[2.33,2.57,2.75,2.64,2.1,0.66,0.27,0.65,-0.26,-0.54,-0.48,-0.55,-0.56,-0.42,-0.47,-0.28,-0.07,0.53,0.07,0.04,0.55,0.19,0.23,-0.02,-0.08,-0.08,-0.11,-0.07],"w":-0.4,"pu":2.299999952316284,"t":-0.20000000298023224,"l":0.0},{"n":"07","f":"07-pure-valve","name":"Pure valve","L":21.621633,"hear":"Only the valve: a thicker, rounder body. Stereo, top and punch stay put.","c":[2.38,0.5,0.42,-0.02,0.22,-0.03,-0.06,0.07,0.03,0.01,0.22,0.15,-0.02,-0.08,-0.07,-0.15,-0.05,0.02,-0.04,0.1,0.43,-0.1,0.05,-0.11,-0.05,-0.09,0.13,0.1],"w":-0.0,"pu":0.30000001192092896,"t":0.0,"l":-0.0}]};
  var FC = D.fc, P = D.P, PAD = 0.5, XF = 0.01, R = 3;
  var $ = function (id) { return document.getElementById(id); };
  var box = $('listen'); if (!box) return;
  document.documentElement.classList.add('audio');
  var playB = $('lpPlay'), deckB = $('lpDeck'), stateT = $('lpState'), prog = $('lpProg'), cv = $('lpChart'), chips = box.querySelectorAll('.lpchips button');
  var ctx = null, gOn, gOff, aOn, aOff, srcs = [], cur = 0, playing = false, dulu = true, cache = {}, startAt = 0, token = 0, raf = 0;
  var live = FC.map(function () { return 0; }), fOn, fOff, sOn = null, sOff = null, last = 0;
  var fmt = function (v) { v = Math.round(v * 10) / 10; return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' dB'; };
  function figs() {
    var p = P[cur], on = dulu;
    var rows = [['fw', p.w, p.w < -0.2 ? 'narrower' : 'unchanged'], ['fp', p.pu, p.pu > 0.2 ? 'kicks stand out more' : 'unchanged'], ['ft', p.t, p.t < -0.2 ? 'softer' : 'unchanged'], ['fl', p.l, 'level lock']];
    rows.forEach(function (r) {
      var el = $(r[0]); if (!el) return; var v = on ? r[1] : 0;
      el.querySelector('b').textContent = on ? fmt(v) : '0.0 dB';
      el.querySelector('small').textContent = on ? r[2] : 'bypass';
      var bar = el.querySelector('i'); var k = Math.max(-1, Math.min(1, v / R));
      bar.style.left = (50 + Math.min(0, k) * 50) + '%'; bar.style.width = (Math.abs(k) * 50) + '%';
    });
  }
  function show(i) {
    cur = i; var p = P[i];
    $('lpNum').textContent = p.n; $('lpName').textContent = p.name; $('lpHear').textContent = p.hear;
    for (var k = 0; k < chips.length; k++) chips[k].setAttribute('aria-pressed', k === i ? 'true' : 'false');
    figs(); if (!playing) draw();
  }
  function decode(buf) { return new Promise(function (res, rej) { var q = ctx.decodeAudioData(buf, res, rej); if (q && q.then) q.then(res, rej); }); }
  function load(i) {
    if (!cache[i]) cache[i] = Promise.all(['on', 'off'].map(function (t) {
      return fetch('/dulu/audio/' + P[i].f + '-' + t + '.mp3').then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode);
    })).catch(function (e) { delete cache[i]; throw e; });
    return cache[i];
  }
  function ensure() {
    if (ctx) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
    gOn = ctx.createGain(); gOff = ctx.createGain(); gOn.connect(ctx.destination); gOff.connect(ctx.destination);
    gOn.gain.value = dulu ? 1 : 0; gOff.gain.value = dulu ? 0 : 1;
    aOn = ctx.createAnalyser(); aOff = ctx.createAnalyser(); [aOn, aOff].forEach(function (a) { a.fftSize = 8192; a.smoothingTimeConstant = 0; });
    fOn = new Float32Array(4096); fOff = new Float32Array(4096);
  }
  function bandsOf(f) {
    var hz = ctx.sampleRate / 8192, out = [], tot = 0;
    for (var b = 0; b < FC.length; b++) {
      var lo = Math.max(1, Math.floor(FC[b] / 1.1225 / hz)), hi = Math.max(lo + 1, Math.ceil(FC[b] * 1.1225 / hz)), s = 0;
      for (var k = lo; k < hi && k < f.length; k++) s += Math.pow(10, f[k] / 10);
      out.push(s); tot += s;
    }
    return { b: out, t: tot };
  }
  function step(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var tgt = null;
    if (playing && dulu && srcs.length) {
      aOn.getFloatFrequencyData(fOn); aOff.getFloatFrequencyData(fOff);
      var A = bandsOf(fOn).b, B = bandsOf(fOff).b, ae = 1 - Math.exp(-dt / 1.2);
      if (!sOn) { sOn = A.slice(); sOff = B.slice(); }
      for (var j = 0; j < A.length; j++) { if (isFinite(A[j]) && isFinite(B[j])) { sOn[j] += (A[j] - sOn[j]) * ae; sOff[j] += (B[j] - sOff[j]) * ae; } }
      tgt = sOn.map(function (v, k) { var d = 10 * Math.log10(v / sOff[k]) - P[cur].l; return isFinite(d) ? Math.max(-6, Math.min(6, d)) : 0; });
    } else sOn = null;
    var a = 1 - Math.exp(-dt / 0.3);
    for (var k = 0; k < live.length; k++) live[k] += ((tgt ? tgt[k] : 0) - live[k]) * a;
    if (playing) { var L = P[cur].L, t = ctx.currentTime - startAt; prog.style.transform = 'scaleX(' + (t < 0 ? 0 : (t % L) / L) + ')'; }
    draw(); raf = requestAnimationFrame(step);
  }
  function draw() {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width), H = Math.round(r.height);
    if (!W || !H) return;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var padL = 40, padR = 10, padT = 10, padB = 24, w = W - padL - padR, h = H - padT - padB;
    var X = function (f) { return padL + w * Math.log(f / 25) / Math.log(20000 / 25); }, Y = function (v) { return padT + h / 2 - h / 2 * Math.max(-1, Math.min(1, v / R)); };
    g.font = '10px Michroma, sans-serif'; g.textBaseline = 'middle';
    for (var v = -R; v <= R; v += 1.5) { g.strokeStyle = v === 0 ? '#3a3a40' : '#232327'; g.lineWidth = 1; g.beginPath(); g.moveTo(padL, Y(v) + .5); g.lineTo(W - padR, Y(v) + .5); g.stroke(); g.fillStyle = '#6f6a63'; g.textAlign = 'right'; g.fillText((v > 0 ? '+' : '') + v.toFixed(1), padL - 6, Y(v)); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    [50, 200, 1000, 5000, 20000].forEach(function (f) { g.strokeStyle = '#1f1f23'; g.beginPath(); g.moveTo(X(f) + .5, padT); g.lineTo(X(f) + .5, padT + h); g.stroke(); g.fillStyle = '#6f6a63'; g.textAlign = f === 20000 ? 'right' : 'center'; g.fillText(f >= 1000 ? f / 1000 + 'k' : f, f === 20000 ? W - padR : X(f), H - 6); });
    g.fillStyle = '#d8d2c6'; g.textAlign = 'right'; g.font = '9.5px Michroma, sans-serif'; g.fillText('ORIGINAL', W - padR - 4, Y(0) + 16);
    var c = P[cur].c;
    if (dulu) { g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,138,16,.45)'; g.lineWidth = 1.5; g.beginPath(); c.forEach(function (v, k) { var x = X(FC[k]), y = Y(v); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); }
    var src = playing ? live : (dulu ? c : live.map(function () { return 0; }));
    g.strokeStyle = dulu ? '#ff8a10' : '#d8d2c6'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath();
    src.forEach(function (v, k) { var x = X(FC[k]), y = Y(v); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  }
  function stopSrc() { srcs.forEach(function (s) { try { s.stop(); } catch (e) {} s.disconnect(); }); srcs = []; prog.style.transform = 'scaleX(0)'; }
  function setUi() {
    playB.classList.toggle('on', playing); playB.setAttribute('aria-label', playing ? 'Stop' : 'Play');
    deckB.classList.toggle('on', dulu); deckB.setAttribute('aria-pressed', dulu ? 'true' : 'false');
    stateT.textContent = dulu ? 'ON · DULU' : 'OFF · BYPASS'; box.classList.toggle('byp', !dulu); figs();
  }
  function play(i) {
    ensure(); if (ctx.state === 'suspended') ctx.resume();
    stopSrc(); sOn = null; playing = true; show(i); setUi(); box.classList.add('busy');
    var my = ++token;
    load(i).then(function (b) {
      if (my !== token || !playing) return;
      box.classList.remove('busy');
      var when = ctx.currentTime + 0.06;
      srcs = [b[0], b[1]].map(function (buf, k) {
        var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + P[i].L;
        s.connect(k ? gOff : gOn); s.connect(k ? aOff : aOn); s.start(when, PAD); return s;
      });
      startAt = when;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    }, function () { if (my !== token) return; box.classList.remove('busy'); playing = false; setUi(); stateT.textContent = 'Could not load'; });
  }
  function stop() { token++; playing = false; stopSrc(); box.classList.remove('busy'); setUi(); }
  function toggle() {
    dulu = !dulu; setUi(); if (!ctx) { draw(); return; }
    var t = ctx.currentTime;
    [[gOn, dulu ? 1 : 0], [gOff, dulu ? 0 : 1]].forEach(function (g) { g[0].gain.cancelScheduledValues(t); g[0].gain.setValueAtTime(g[0].gain.value, t); g[0].gain.linearRampToValueAtTime(g[1], t + XF); });
  }
  playB.addEventListener('click', function () { playing ? stop() : play(cur); });
  deckB.addEventListener('click', toggle);
  for (var k = 0; k < chips.length; k++) (function (k) { chips[k].addEventListener('click', function () { if (playing) play(k); else show(k); }); })(k);
  var hear = document.querySelectorAll('.ex .hear');
  for (var h = 0; h < hear.length; h++) (function (b) {
    b.addEventListener('click', function () { var i = +b.getAttribute('data-p'); play(i); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  })(hear[h]);
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) stop(); });
  if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(cv);
  show(0); setUi();
})();
