// DULU VST plugin page player (16 Dec). Two renders of the same 8 bars play in sync: the original (DECK dark) and the
// VST plugin's output for the chosen preset (DECK lit). DECK swaps between them in 12 ms; the loudness is the plugin's own level lock.
(function () {
  var P = [
    ['01', '01-gentle-warm', 'Dancing shoes', '90s · lift 1 · warm 200', 'A touch of record, still bright.'],
    ['02', '02-club-classic', 'Smiley', '80s · lift 2.5 · warm 200', 'Pressed, solid in the middle.'],
    ['03', '03-80s-punch', 'Bump', '80s · lift 2.7 · warm 200', 'Kicks land harder and sharper.'],
    ['04', '04-dusty-70s', 'Disco biscuit', '70s · lift 2 · warm 300', 'Vintage, narrow, still punching.'],
    ['05', '06-loud-master', 'Sorted', '00s · lift 4.5 · warm off', 'Loud masters get room to breathe.'],
    ['06', '05-vinyl-warm-up', 'Loved up', '90s · lift 3.5 · warm 400', 'Soft and wrapped in valve.'],
    ['07', '07-pure-valve', 'Rush', '00s · lift 0 · warm 500 hot', 'The valve pushed into distortion.', 1],
    ['08', '08-afters', 'Afters', '70s worn · lift 1 · warm 400 hot', 'A dusty old record into a hot valve.', 1]
  ];
  var FMA = function (u) { return '<a href="https://freemusicarchive.org/music/' + u + '" rel="noopener" target="_blank">Free Music Archive</a>'; };
  var BY4 = '<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>', CC0 = '<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener" target="_blank">CC0</a>', CH = '.';
  var T = [
    { title: 'Single Lane Tunnel \u00b7 Nihilore', artist: 'Nihilore', credit: 'Nihilore, \u201cSingle Lane Tunnel\u201d, from ' + FMA('Nihilore/best-of-2020-2024/single-lane-tunnel/') + ', ' + BY4 + CH, bpm: 122.0, L: 15.73771, dir: '/dulu/audio/nihilore/', off: 'off.mp3', vk: [0.10996, 0.19733, 0.20463, 0.26879, 0, 0.36976, 0.33393, 0.4852] },
    { title: 'Nightrise \u00b7 Jens East', artist: 'Jens East', credit: 'Jens East, \u201cNightrise\u201d, from ' + FMA('Jens_East_ft_Henk/Nightrise_1702/Jens_East_-_Nightrise/') + ', ' + BY4 + CH, bpm: 125.0, L: 15.36, dir: '/dulu/audio/jens-east/', off: 'off.mp3', vk: [0.09873, 0.13756, 0.14402, 0.19237, 0, 0.33111, 0.37909, 0.39821] },
    { title: 'Atlantide \u00b7 Keith Jars', artist: 'Keith Jars', credit: 'Keith Jars, \u201cAtlantide\u201d, from ' + FMA('Keith_Jars/Huesca_ep1_1801/02Keith_Jars-Atlantide/') + ', ' + CC0 + CH, bpm: 124.98, L: 15.362449, dir: '/dulu/audio/keith-jars/', off: 'off.mp3', vk: [0.09939, 0.11426, 0.11172, 0.16068, 0, 0.2622, 0.39442, 0.31848] },
    { title: 'Dimension \u00b7 Creo', artist: 'Creo', credit: 'Creo, \u201cDimension\u201d, from ' + FMA('Creo/Dimension/Dimension/') + ', ' + BY4 + CH, bpm: 115.0, L: 16.695646, dir: '/dulu/audio/creo/', off: 'off.mp3', vk: [0.10285, 0.13223, 0.13623, 0.22247, 0, 0.32336, 0.38526, 0.72305] },
    { title: 'pvc \u00b7 voide', artist: 'voide', credit: 'voide, \u201cpvc\u201d, from ' + FMA('voide/soft-retaliation/pvc/') + ', ' + BY4 + CH, bpm: 130.01, L: 14.768095, dir: '/dulu/audio/voide/', off: 'off.mp3', vk: [0.09398, 0.09133, 0.10845, 0.17594, 0, 0.2908, 0.36722, 0.40778] }

  ];
  var $ = function (id) { return document.getElementById(id); };
  var dp = $('dp'), pre = $('pre'); if (!dp) return;
  P.forEach(function (p, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === 3 ? 'true' : 'false');
    b.innerHTML = '<span class="n">' + p[0] + '</span><b>' + p[2] + '</b><span class="m">' + p[3] + '</span><span class="f">' + p[4] + '</span>' + (p[5] ? '<span class="fx">Effect</span>' : '');
    b.addEventListener('click', function () { setPreset(i); });
    pre.appendChild(b);
  });
  var ctx = null, gOn, gOff, srcs = [], cur = 3, tr = 0, dulu = true, playing = false, t0 = 0, off0 = 0, len = 1, token = 0, cache = {}, raf = 0;
  function decode(b) { return new Promise(function (res, rej) { var q = ctx.decodeAudioData(b, res, rej); if (q && q.then) q.then(res, rej); }); }
  function get(url) { if (!cache[url]) cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode).catch(function (e) { delete cache[url]; throw e; }); return cache[url]; }
  function urls(ti, i) { var t = T[ti]; return [t.dir + P[i][1] + '-on.mp3', t.dir + t.off]; }
  function pos() { return playing ? (off0 + ctx.currentTime - t0) % len : off0; }
  function stop() { srcs.forEach(function (s) { try { s.stop(); } catch (e) {} }); srcs = []; }
  function start(at) {
    var my = ++token; var u = urls(tr, cur);
    return Promise.all(u.map(get)).then(function (b) {
      if (my !== token) return; stop(); len = Math.min(b[0].duration, b[1].duration);
      var when = ctx.currentTime + 0.03; off0 = (at || 0) % len; t0 = when;
      [[b[0], gOn], [b[1], gOff]].forEach(function (x) { var s = ctx.createBufferSource(); s.buffer = x[0]; s.loop = true; s.loopEnd = len; s.connect(x[1]); s.start(when, off0); srcs.push(s); });
      playing = true; dp.classList.add('playing'); $('pp').setAttribute('aria-label', 'Pause'); tick();
      get(urls(tr, (cur + 1) % P.length)[0]).catch(function () {});
    }).catch(function () { $('dst').textContent = 'The sound did not load. Check your connection and press play again.'; });
  }
  function init() {
    if (ctx) return; var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
    gOn = ctx.createGain(); gOff = ctx.createGain(); gOn.connect(ctx.destination); gOff.connect(ctx.destination); setDeck(dulu, true);
  }
  function pause() { off0 = pos(); token++; stop(); playing = false; dp.classList.remove('playing'); $('pp').setAttribute('aria-label', 'Play'); }
  function setDeck(on, now) {
    dulu = on; var k = $('dk'); k.setAttribute('aria-pressed', on ? 'true' : 'false'); k.setAttribute('aria-label', on ? 'DECK: through DULU' : 'DECK: your track, untouched');
    $('dst').innerHTML = on ? '<b>DECK lit:</b> the track through DULU.' : '<b>DECK dark:</b> your track, untouched.';
    if (!ctx) return; var t = ctx.currentTime, x = now ? 0 : 0.012;
    gOn.gain.cancelScheduledValues(t); gOff.gain.cancelScheduledValues(t);
    gOn.gain.setValueAtTime(gOn.gain.value, t); gOff.gain.setValueAtTime(gOff.gain.value, t);
    gOn.gain.linearRampToValueAtTime(on ? 1 : 0, t + x + 0.0001); gOff.gain.linearRampToValueAtTime(on ? 0 : 1, t + x + 0.0001);
  }
  function setPreset(i) {
    cur = i; [].forEach.call(pre.children, function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    if (!dulu) setDeck(true);
    init(); if (ctx.state === 'suspended') ctx.resume(); start(playing ? pos() : 0);
  }
  function setTrack(d) {
    tr = (tr + d + T.length) % T.length; $('tn').textContent = T[tr].title; $('credit').innerHTML = 'Now playing: ' + T[tr].credit;
    if (playing) start(0); else off0 = 0;
  }
  function tick() { cancelAnimationFrame(raf); var f = function () { if (!playing) return; $('pos').style.width = (pos() / len * 100).toFixed(2) + '%'; raf = requestAnimationFrame(f); }; f(); }
  $('pp').addEventListener('click', function () { init(); if (ctx.state === 'suspended') ctx.resume(); if (playing) pause(); else start(off0); });
  $('dk').addEventListener('click', function () { setDeck(!dulu); });
  $('tp').addEventListener('click', function () { setTrack(-1); });
  $('tx').addEventListener('click', function () { setTrack(1); });
  $('credit').innerHTML = 'Now playing: ' + T[0].credit;
})();
