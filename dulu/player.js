// DULU VST plugin page player (16 Dec). Two renders of the same 8 bars play in sync: the original (ON dark) and the
// VST plugin's output for the chosen preset (ON lit). ON swaps between them in 12 ms; the loudness is the plugin's own level lock.
(function () {
  var P = [
    ['01', '01-gentle-warm', 'Dancing shoes', '90s · punch 1 · valve 200', 'A touch of record, still bright.'],
    ['02', '02-club-classic', 'Smiley', '80s · punch 2.5 heavy · valve 200 · body', 'Pressed, solid in the middle.'],
    ['03', '03-80s-punch', 'Bump', '80s dub · punch 3 heavy snap · valve 200', 'Kicks land harder and sharper.'],
    ['04', '04-dusty-70s', 'Disco biscuit', '70s · punch 2.5 snap · valve 300', 'Vintage, centred, still punching.'],
    ['05', '06-loud-master', 'Sorted', '00s · punch 4.5 heavy · valve off', 'Loud masters get room to breathe.'],
    ['06', '05-vinyl-warm-up', 'Loved up', '90s worn · punch 2 · valve 300 · body', 'Soft, worn in and wrapped in valve.'],
    ['07', '07-pure-valve', 'Rush', '00s dub · punch 0 · valve 500 · bite', 'The valve pushed into distortion.', 1],
    ['08', '08-afters', 'Afters', '70s worn · punch 1 · valve 400 · bite', 'A dusty old record into a hot valve.', 1]
  ];
  var FMA = function (u) { return '<a href="https://freemusicarchive.org/music/' + u + '" rel="noopener" target="_blank">Free Music Archive</a>'; };
  var BY4 = '<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>', CC0 = '<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener" target="_blank">CC0</a>', CH = '.';
  var T = [
    { title: 'Single Lane Tunnel \u00b7 Nihilore', artist: 'Nihilore', credit: 'Nihilore, \u201cSingle Lane Tunnel\u201d, from ' + FMA('Nihilore/best-of-2020-2024/single-lane-tunnel/') + ', ' + BY4 + CH, bpm: 122.0, L: 15.73771, dir: '/dulu/audio/nihilore/', off: 'off.mp3?v=944', vk: [0.1608, 0.55759, 0.25868, 0.35627, 0, 0.81807, 0.85626, 0.93519] },
    { title: 'Nightrise \u00b7 Jens East', artist: 'Jens East', credit: 'Jens East, \u201cNightrise\u201d, from ' + FMA('Jens_East_ft_Henk/Nightrise_1702/Jens_East_-_Nightrise/') + ', ' + BY4 + CH, bpm: 125.0, L: 15.36, dir: '/dulu/audio/jens-east/', off: 'off.mp3?v=944', vk: [0.14162, 0.4798, 0.20645, 0.26196, 0, 0.64883, 1.15107, 0.9294] },
    { title: 'Atlantide \u00b7 Keith Jars', artist: 'Keith Jars', credit: 'Keith Jars, \u201cAtlantide\u201d, from ' + FMA('Keith_Jars/Huesca_ep1_1801/02Keith_Jars-Atlantide/') + ', ' + CC0 + CH, bpm: 124.98, L: 15.362449, dir: '/dulu/audio/keith-jars/', off: 'off.mp3?v=944', vk: [0.12014, 0.43254, 0.1719, 0.23861, 0, 0.6142, 0.8709, 0.6901] },
    { title: 'Dimension \u00b7 Creo', artist: 'Creo', credit: 'Creo, \u201cDimension\u201d, from ' + FMA('Creo/Dimension/Dimension/') + ', ' + BY4 + CH, bpm: 115.0, L: 16.695646, dir: '/dulu/audio/creo/', off: 'off.mp3?v=944', vk: [0.2053, 0.51767, 0.21344, 0.30944, 0, 0.87999, 1.88503, 1.1752] },
    { title: 'pvc \u00b7 voide', artist: 'voide', credit: 'voide, \u201cpvc\u201d, from ' + FMA('voide/soft-retaliation/pvc/') + ', ' + BY4 + CH, bpm: 130.01, L: 14.768095, dir: '/dulu/audio/voide/', off: 'off.mp3?v=944', vk: [0.12241, 0.43136, 0.19443, 0.24458, 0, 0.63525, 0.93925, 0.62278] }

  ];
  var $ = function (id) { return document.getElementById(id); };
  var dp = $('dp'), pre = $('pre'); if (!dp) return;
  P.forEach(function (p, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === 3 ? 'true' : 'false');
    b.innerHTML = '<span class="n">' + p[0] + '</span><b>' + p[2] + '</b><span class="m">' + p[3] + '</span><span class="f">' + p[4] + '</span>' + (p[5] ? '<span class="fx">Effect</span>' : '');
    b.addEventListener('click', function () { setPreset(i); });
    pre.appendChild(b);
  });
  var PAD = 0.5, ctx = null, gOn, gOff, srcs = [], cur = 3, tr = 0, dulu = true, playing = false, t0 = 0, off0 = 0, len = 1, token = 0, cache = {}, raf = 0;
  function decode(b) { return new Promise(function (res, rej) { var q = ctx.decodeAudioData(b, res, rej); if (q && q.then) q.then(res, rej); }); }
  function get(url) { if (!cache[url]) cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode).catch(function (e) { delete cache[url]; throw e; }); return cache[url]; }
  function urls(ti, i) { var t = T[ti]; return [t.dir + P[i][1] + '-on.mp3?v=944', t.dir + t.off]; }
  function pos() { return playing ? (off0 + ctx.currentTime - t0) % len : off0; }
  function stop() { srcs.forEach(function (s) { try { s.stop(); } catch (e) {} }); srcs = []; }
  function start(at) {
    var my = ++token; var u = urls(tr, cur);
    return Promise.all(u.map(get)).then(function (b) {
      if (my !== token) return; stop(); len = T[tr].L;  // each clip has half a second of spare music at both ends: loop only the eight bars
      var when = ctx.currentTime + 0.03; off0 = (at || 0) % len; t0 = when;
      [[b[0], gOn], [b[1], gOff]].forEach(function (x) { var s = ctx.createBufferSource(); s.buffer = x[0]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + len; s.connect(x[1]); s.start(when, PAD + off0); srcs.push(s); });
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
    dulu = on; var k = $('dk'); k.setAttribute('aria-pressed', on ? 'true' : 'false'); k.setAttribute('aria-label', on ? 'ON: through DULU' : 'ON is dark: your track, untouched');
    $('dst').innerHTML = on ? '<b>ON lit:</b> the track through DULU.' : '<b>ON dark:</b> your track, untouched.';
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
