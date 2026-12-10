// Preset sound examples: the original loop and the DULU recording play together, in sync, and DECK crossfades between them in 10 ms.
(function () {
  var P = [
    { n: '02', f: '2-club-classic', L: 15.737709750566893, name: 'Club classic', loop: 'Disco house loop, 122 BPM',
      hear: 'The strings and hats gather into a more solid centre, the top gets slightly softer, and each kick lands with more weight.' },
    { n: '04', f: '3-dusty-70s', L: 10.0, name: 'Dusty 70s', loop: 'Funk break, 96 BPM',
      hear: 'The narrowest stereo of these loops: the hats and keys pull toward the middle and the top softens. The kick and snare punch harder.' },
    { n: '05', f: '1-vinyl-warm-up', L: 16.0, name: 'Vinyl warm-up', loop: 'Deep house loop, 120 BPM',
      hear: 'The hats and keys draw in a little toward the middle, the top softens a touch, the kick steps forward and the low middle gets thicker.' },
    { n: '06', f: '4-loud-master', L: 14.76922902494331, name: 'Lift a loud master', loop: 'Loud techno master, 130 BPM',
      hear: 'Only the kick changes: it stands out more from the bass and hats. Same loudness, same tone.' },
    { n: '07', f: '5-pure-valve', L: 15.483877551020408, name: 'Pure valve', loop: 'Bright electro loop, 124 BPM',
      hear: 'Only the valve: the bass and synths get a thicker, rounder body. No stereo narrowing, no peak lift.' }
  ];
  var PAD = 0.5, XF = 0.01;
  var $ = function (id) { return document.getElementById(id); };
  var box = $('listen'); if (!box) return;
  var playB = $('lpPlay'), deckB = $('lpDeck'), stateT = $('lpState'), chips = box.querySelectorAll('.lpchips button'), prog = $('lpProg');
  var ctx = null, gOn, gOff, srcs = [], cur = 0, playing = false, dulu = true, cache = {}, startAt = 0, token = 0, raf = 0;

  function show(i) {
    cur = i;
    $('lpNum').textContent = P[i].n; $('lpName').textContent = P[i].name; $('lpLoop').textContent = P[i].loop; $('lpHear').textContent = P[i].hear;
    for (var k = 0; k < chips.length; k++) chips[k].setAttribute('aria-pressed', k === i ? 'true' : 'false');
  }
  function decode(buf) { return new Promise(function (res, rej) { var p = ctx.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); }); }
  function load(i) {
    if (!cache[i]) cache[i] = Promise.all(['on', 'off'].map(function (t) {
      return fetch('audio/' + P[i].f + '-' + t + '.mp3').then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode);
    })).catch(function (e) { delete cache[i]; throw e; });
    return cache[i];
  }
  function ensure() {
    if (ctx) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
    gOn = ctx.createGain(); gOff = ctx.createGain(); gOn.connect(ctx.destination); gOff.connect(ctx.destination);
    gOn.gain.value = dulu ? 1 : 0; gOff.gain.value = dulu ? 0 : 1;
  }
  function stopSrc() { srcs.forEach(function (s) { try { s.stop(); } catch (e) {} s.disconnect(); }); srcs = []; cancelAnimationFrame(raf); prog.style.transform = 'scaleX(0)'; }
  function setUi() {
    playB.classList.toggle('on', playing); playB.setAttribute('aria-label', playing ? 'Stop' : 'Play');
    deckB.classList.toggle('on', dulu); deckB.setAttribute('aria-pressed', dulu ? 'true' : 'false');
    stateT.textContent = dulu ? 'DULU on' : 'Original';
  }
  function tick() { var L = P[cur].L, t = ctx.currentTime - startAt; prog.style.transform = 'scaleX(' + (t < 0 ? 0 : (t % L) / L) + ')'; raf = requestAnimationFrame(tick); }
  function play(i) {
    ensure(); if (ctx.state === 'suspended') ctx.resume();
    stopSrc(); show(i); playing = true; setUi(); box.classList.add('busy');
    var my = ++token;
    load(i).then(function (b) {
      if (my !== token || !playing) return;
      box.classList.remove('busy');
      var when = ctx.currentTime + 0.06;
      srcs = [b[0], b[1]].map(function (buf, k) {
        var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + P[i].L;
        s.connect(k ? gOff : gOn); s.start(when, PAD); return s;
      });
      startAt = when; tick();
    }, function () { if (my !== token) return; box.classList.remove('busy'); playing = false; setUi(); stateT.textContent = 'Could not load'; });
  }
  function stop() { token++; playing = false; stopSrc(); box.classList.remove('busy'); setUi(); }
  function toggle() {
    dulu = !dulu; setUi(); if (!ctx) return;
    var t = ctx.currentTime;
    [[gOn, dulu ? 1 : 0], [gOff, dulu ? 0 : 1]].forEach(function (g) {
      g[0].gain.cancelScheduledValues(t); g[0].gain.setValueAtTime(g[0].gain.value, t); g[0].gain.linearRampToValueAtTime(g[1], t + XF);
    });
  }
  playB.addEventListener('click', function () { playing ? stop() : play(cur); });
  deckB.addEventListener('click', toggle);
  for (var k = 0; k < chips.length; k++) (function (k) { chips[k].addEventListener('click', function () { if (playing) play(k); else show(k); }); })(k);
  var hear = document.querySelectorAll('.ex .hear');
  for (var h = 0; h < hear.length; h++) (function (b) {
    b.addEventListener('click', function () { var i = +b.getAttribute('data-p'); play(i); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  })(hear[h]);
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) stop(); });
  show(0); setUi();
})();
