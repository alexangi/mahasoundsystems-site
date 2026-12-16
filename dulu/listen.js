// DULU player v3 (11 Dec, Alex: "exactly like the app", "a CDJ going through the DULU box, presets like an old synth", "no bullshit").
// A CDJ-style deck plays the track; it goes through DULU (on) or straight past it (DECK OFF, bypass). Both renders play in sync from
// the 0.9.36 plugin, so switching is instant and the loudness stays the same. Every picture is measured from the sound you are hearing,
// the same way the app's LIVE page measures it (src/live.h): nothing is drawn from stored numbers.
(function () {
  var P = [
    { n: '01', f: '01-gentle-warm', name: 'Dancing shoes', era: 1, worn: 0, dyn: 1.0, hv: 0, sn: 0, warm: 200, hot: 0, vk: 0.1837, pts: ["A touch of record, still bright.", "The lightest needle, a small lift, a little valve.", "Leave it on all night."], hear: 'A light warming for any track. Put it on and leave it on.' },
    { n: '02', f: '02-club-classic', name: 'Smiley', era: 2, worn: 0, dyn: 2.5, hv: 1, sn: 0, warm: 200, hot: 0, vk: 0.2104, pts: ["Pressed, solid in the middle.", "Softer top, kicks held longer.", "House and disco that sound too clean."], hear: 'Clearly vinyl: a solid centre, a softer top, kicks with weight.' },
    { n: '03', f: '03-80s-punch', name: 'Bump', era: 2, worn: 0, dyn: 2.7, hv: 1, sn: 1, warm: 200, hot: 0, vk: 0.2041, pts: ["Kicks land harder and sharper.", "Both punch buttons on: weight plus snap.", "Tracks that lack hit next to loud ones."], hear: 'Both punch buttons: every kick lands harder and sharper.' },
    { n: '04', f: '04-dusty-70s', name: 'Disco biscuit', era: 3, worn: 0, dyn: 2.0, hv: 1, sn: 1, warm: 300, hot: 0, vk: 0.2953, pts: ["Vintage, narrow, still punching.", "The oldest needle, plus more valve.", "Funk, breaks, edits, rare grooves."], hear: 'The oldest needle: narrow, soft and vintage, and still punching.' },
    { n: '05', f: '06-loud-master', name: 'Sorted', era: 0, worn: 0, dyn: 4.5, hv: 1, sn: 0, warm: 0, hot: 0, vk: 0, pts: ["Loud masters breathe again.", "No colour, only the biggest lift.", "Peak-time techno that feels flat."], hear: 'No colour, only lift: kicks come back on loud, flat masters.' },
    { n: '06', f: '05-vinyl-warm-up', name: 'Loved up', era: 1, worn: 0, dyn: 3.5, hv: 0, sn: 0, warm: 400, hot: 0, vk: 0.3954, pts: ["Soft and wrapped in valve.", "A light needle with a lot of valve.", "Openings, deep house, slow builds."], hear: 'A soft record wrapped in a thick valve. For openings and slow builds.' },
    { n: '07', f: '07-pure-valve', name: 'Rush', era: 0, worn: 0, dyn: 0, hv: 0, sn: 0, warm: 500, hot: 1, vk: 0.5073, pts: ["The valve pushed into distortion.", "Full valve, run hot.", "In for the breakdown, out for the drop."], hear: 'Effect, not a warming: the valve pushed into distortion. In for the breakdown, out for the drop.' },
    { n: '08', f: '08-afters', name: 'Afters', era: 3, worn: 1, dyn: 1.0, hv: 0, sn: 0, warm: 400, hot: 1, vk: 0.4, pts: ["A dusty old record into a hot valve.", "Worn 70s needle, valve run hot.", "The last record at sunrise."], hear: 'Effect, not a warming: a worn 70s needle into a hot valve. For the last record, not the whole set.' }
  ];
  // the tracks on the deck: a page can bring its own (window.DULU_TRACKS); each has its renders in dir: NN-slug-on/off/valve.mp3, vk = valve layer scale per preset
  // rights-cleared tracks only (CC BY / CC0 from Free Music Archive, licence pages checked 13 Dec 2026); 8-bar excerpts, off.mp3 = the original, one per track
  var FMA = function (u) { return '<a href="https://freemusicarchive.org/music/' + u + '" rel="noopener" target="_blank">Free Music Archive</a>'; };
  var BY4 = '<a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>', CC0 = '<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="noopener" target="_blank">CC0</a>', CH = '. 8-bar excerpt; DECK ON processed by DULU 0.9.36.';
  var TRACKS = window.DULU_TRACKS || [
    { title: 'Single Lane Tunnel \u00b7 Nihilore', artist: 'Nihilore', credit: 'Nihilore, \u201cSingle Lane Tunnel\u201d, from ' + FMA('Nihilore/best-of-2020-2024/single-lane-tunnel/') + ', ' + BY4 + CH, bpm: 122.0, L: 15.73771, dir: '/dulu/audio/nihilore/', off: 'off.mp3', vk: [0.10996, 0.19733, 0.20463, 0.26879, 0, 0.36976, 0.33393, 0.4852] },
    { title: 'Nightrise \u00b7 Jens East', artist: 'Jens East', credit: 'Jens East, \u201cNightrise\u201d, from ' + FMA('Jens_East_ft_Henk/Nightrise_1702/Jens_East_-_Nightrise/') + ', ' + BY4 + CH, bpm: 125.0, L: 15.36, dir: '/dulu/audio/jens-east/', off: 'off.mp3', vk: [0.09873, 0.13756, 0.14402, 0.19237, 0, 0.33111, 0.37909, 0.39821] },
    { title: 'Atlantide \u00b7 Keith Jars', artist: 'Keith Jars', credit: 'Keith Jars, \u201cAtlantide\u201d, from ' + FMA('Keith_Jars/Huesca_ep1_1801/02Keith_Jars-Atlantide/') + ', ' + CC0 + CH, bpm: 124.98, L: 15.362449, dir: '/dulu/audio/keith-jars/', off: 'off.mp3', vk: [0.09939, 0.11426, 0.11172, 0.16068, 0, 0.2622, 0.39442, 0.31848] },
    { title: 'Dimension \u00b7 Creo', artist: 'Creo', credit: 'Creo, \u201cDimension\u201d, from ' + FMA('Creo/Dimension/Dimension/') + ', ' + BY4 + CH, bpm: 115.0, L: 16.695646, dir: '/dulu/audio/creo/', off: 'off.mp3', vk: [0.10285, 0.13223, 0.13623, 0.22247, 0, 0.32336, 0.38526, 0.72305] },
    { title: 'pvc \u00b7 voide', artist: 'voide', credit: 'voide, \u201cpvc\u201d, from ' + FMA('voide/soft-retaliation/pvc/') + ', ' + BY4 + CH, bpm: 130.01, L: 14.768095, dir: '/dulu/audio/voide/', off: 'off.mp3', vk: [0.09398, 0.09133, 0.10845, 0.17594, 0, 0.2908, 0.36722, 0.40778] }
  ];
  var tr = 0, TRACK = TRACKS[0];
  var VK = function (i) { return TRACK.vk[i] || 0; };
  var PAD = 0.5, XF = 0.012, NF = 16384, NB = 120, B0 = 104;
  var ORANGE = '#f59e0b', CREAM = '232,224,206', LB = 'rgb(120,175,235)', RR = 'rgb(235,120,135)';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('listen'); if (!box) return;
  document.documentElement.classList.add('audio');

  // ---------- state ----------
  var ctx = null, master, gOn, gOff, an = {}, srcs = [], cur = 0, sel = 0, playing = false, dulu = true, cache = {}, token = 0, raf = 0;
  var startAt = 0, pausedAt = 0, buf0 = null, wave = null, lastT = 0, lastCalc = 0;
  var td = {}; // time-domain buffers

  // ---------- FFT (radix 2, in place) ----------
  var win = new Float64Array(NF), re = [], im = [];
  for (var i = 0; i < NF; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (NF - 1));
  for (var j = 0; j < 6; j++) { re.push(new Float64Array(NF)); im.push(new Float64Array(NF)); }
  var rev = new Uint32Array(NF); (function () { var b = Math.log2(NF); for (var i = 0; i < NF; i++) { var r = 0, x = i; for (var k = 0; k < b; k++) { r = (r << 1) | (x & 1); x >>= 1; } rev[i] = r; } })();
  var cosT = new Float64Array(NF / 2), sinT = new Float64Array(NF / 2); for (i = 0; i < NF / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / NF); sinT[i] = -Math.sin(2 * Math.PI * i / NF); }
  function fft(R, I) {
    for (var i = 0; i < NF; i++) { var r = rev[i]; if (r > i) { var t = R[i]; R[i] = R[r]; R[r] = t; t = I[i]; I[i] = I[r]; I[r] = t; } }
    for (var size = 2; size <= NF; size <<= 1) { var h = size >> 1, st = NF / size;
      for (var s = 0; s < NF; s += size) for (var k = 0; k < h; k++) { var c = cosT[k * st], sn = sinT[k * st], a = s + k, b = a + h, tr = R[b] * c - I[b] * sn, ti = R[b] * sn + I[b] * c; R[b] = R[a] - tr; I[b] = I[a] - ti; R[a] += tr; I[a] += ti; } }
  }

  // ---------- live measurements (a port of the app's live.h) ----------
  var bandF = []; for (i = 0; i <= NB; i++) bandF.push(20 * Math.pow(2, i / 12));
  var Lv = { primed: false, playing: false, widthIn: -60, widthOut: -60, crestIn: 0, crestOut: 0, levelIn: -120, levelOut: -120, topIn: -120, topOut: -120,
    bandIn: new Float32Array(NB), bandOut: new Float32Array(NB), bandV: new Float32Array(NB), bandM: new Float32Array(NB), present: new Float32Array(NB), pres0: new Float32Array(NB),
    act: new Float32Array(NB), recent: new Float32Array(NB), accV: [0, 0, 0, 0], accO: [0, 0, 0, 0], accVb: new Float64Array(NB), accOb: new Float64Array(NB), valveDb: [-120, -120, -120, -120], valveOn: false,
    scopeIn: [new Float32Array(512), new Float32Array(512)], scopeOut: [new Float32Array(512), new Float32Array(512)], liftNow: 0, peakOut: -60 };
  var db = function (x) { return 10 * Math.log10(x + 1e-20); };
  function measure() {
    var sr = ctx.sampleRate, iL = td.iL, iR = td.iR, oL = dulu ? td.oL : td.iL, oR = dulu ? td.oR : td.iR, vL = td.vL, vR = td.vR, N = iL.length, o0 = N - NF;
    var withV = dulu && VK(cur) > 0, vk = VK(cur);
    var eI = 0, pkO = 0, k, a, b, c, d;
    for (k = 0; k < NF; k++) { a = iL[o0 + k]; b = iR[o0 + k]; c = oL[o0 + k]; d = oR[o0 + k]; eI += a * a + b * b; pkO = Math.max(pkO, Math.abs(c), Math.abs(d));
      re[0][k] = a * win[k]; im[0][k] = 0; re[1][k] = b * win[k]; im[1][k] = 0; re[2][k] = c * win[k]; im[2][k] = 0; re[3][k] = d * win[k]; im[3][k] = 0;
      var vl = withV ? vL[vL.length - NF + k] * vk : 0, vr = withV ? vR[vR.length - NF + k] * vk : 0; re[4][k] = vl * win[k]; im[4][k] = 0; re[5][k] = vr * win[k]; im[5][k] = 0; }
    Lv.peakOut = Math.max(20 * Math.log10(pkO + 1e-9), Lv.peakOut - 1.5);
    var lvI = db(eI / (2 * NF)); Lv.playing = lvI > -75; if (!Lv.playing) { Lv.primed = false; return; }
    // punch: the loudest 5 ms moments against the typical level, over half a second
    var NC = 24576, B = 240, dI = [], dO = [];
    for (var k0 = N - NC; k0 + B <= N; k0 += B) { var qI = 0, qO = 0; for (k = k0; k < k0 + B; k++) { qI += iL[k] * iL[k] + iR[k] * iR[k]; qO += oL[k] * oL[k] + oR[k] * oR[k]; } dI.push(db(qI / B)); dO.push(db(qO / B)); }
    var spread = function (v) { v.sort(function (x, y) { return x - y; }); return v[Math.floor(v.length * 98 / 100)] - v[Math.floor(v.length / 2)]; };
    var crI = spread(dI), crO = spread(dO), k1 = Lv.primed ? 0.45 : 1;
    var sm = function (key, x) { Lv[key] += k1 * (x - Lv[key]); };
    sm('crestIn', crI); sm('crestOut', crO);
    // lift light: the kick band (under 150 Hz) right now, DULU against the track, over the last 20 ms
    { var q1 = 0, q2 = 0, ya = 0, yb = 0, al = Math.exp(-2 * Math.PI * 150 / sr); for (k = N - 4096; k < N; k++) { ya = al * ya + (1 - al) * (iL[k] + iR[k]); yb = al * yb + (1 - al) * (oL[k] + oR[k]); if (k >= N - 882) { q1 += ya * ya; q2 += yb * yb; } }
      Lv.liftNow = dulu && q1 > 1e-9 ? db(q2) - db(q1) - (Lv.levelOut - Lv.levelIn) : 0; }
    for (var f = 0; f < 6; f++) fft(re[f], im[f]);
    var pIn = new Float64Array(NB), pOut = new Float64Array(NB), pV = new Float64Array(NB), vS = [0, 0, 0, 0], oS = [0, 0, 0, 0], tI = 0, tO = 0, wI = 0, wO = 0, mI2 = 0, sI2 = 0, mO2 = 0, sO2 = 0, hI = 0, hO = 0;
    var H = NF / 2, binI = new Float64Array(H + 1), binO = new Float64Array(H + 1), binV = new Float64Array(H + 1);
    for (k = 0; k <= H; k++) { binI[k] = re[0][k] * re[0][k] + im[0][k] * im[0][k] + re[1][k] * re[1][k] + im[1][k] * im[1][k]; binO[k] = re[2][k] * re[2][k] + im[2][k] * im[2][k] + re[3][k] * re[3][k] + im[3][k] * im[3][k]; binV[k] = re[4][k] * re[4][k] + im[4][k] * im[4][k] + re[5][k] * re[5][k] + im[5][k] * im[5][k]; }
    for (k = 1; k < H; k++) { var fq = k * sr / NF; if (fq < 20 || fq >= 20000) continue; var bb = Math.min(NB - 1, Math.floor(12 * Math.log2(fq / 20)));
      a = binI[k]; c = binO[k]; pIn[bb] += a; pOut[bb] += c; var v = binV[k]; pV[bb] += v; var z = fq < 250 ? 0 : fq < 4000 ? 1 : 2; vS[z] += v; oS[z] += c; vS[3] += v; oS[3] += c;
      if (fq > 8000 && fq < 16000) { tI += a; tO += c; } if (fq > 1000 && fq < 4000) { hI += a; hO += c; }
      if (fq > 300) { var mr = re[0][k] + re[1][k], mi = im[0][k] + im[1][k], sr2 = re[0][k] - re[1][k], si = im[0][k] - im[1][k]; mI2 += mr * mr + mi * mi; sI2 += sr2 * sr2 + si * si;
        mr = re[2][k] + re[3][k]; mi = im[2][k] + im[3][k]; sr2 = re[2][k] - re[3][k]; si = im[2][k] - im[3][k]; mO2 += mr * mr + mi * mi; sO2 += sr2 * sr2 + si * si; }
      var q = (fq * fq) / (fq * fq + 3600) * (1 + (fq / 1180) * (fq / 1180)) / (1 + (fq / 1870) * (fq / 1870)); wI += a * q; wO += c * q; }
    var bw = sr / NF; for (b = 0; b < NB; b++) { var kk0 = bandF[b] / bw, kk1 = bandF[b + 1] / bw; if (kk1 - kk0 >= 3 || kk1 >= H - 3) continue;
      var kc = 0.5 * (kk0 + kk1), lo = kc - 1.5, hi = kc + 1.5, A = 0, C = 0, V = 0; for (k = Math.max(1, Math.floor(lo + 0.5)); k <= Math.floor(hi + 0.5); k++) { var w = Math.min(hi, k + 0.5) - Math.max(lo, k - 0.5); if (w > 0) { A += w * binI[k]; C += w * binO[k]; V += w * binV[k]; } }
      pIn[b] = A * (kk1 - kk0) / 3; pOut[b] = C * (kk1 - kk0) / 3; pV[b] = V * (kk1 - kk0) / 3; }
    sm('widthIn', sI2 > 1e-12 ? db(sI2 / mI2) : -60); sm('widthOut', sO2 > 1e-12 ? db(sO2 / mO2) : -60);
    var ks = Lv.primed ? 0.1 : 1; for (z = 0; z < 4; z++) { Lv.accV[z] += ks * (vS[z] - Lv.accV[z]); Lv.accO[z] += ks * (oS[z] - Lv.accO[z]); Lv.valveDb[z] = Lv.accO[z] > 0 ? Math.max(-120, db(Lv.accV[z] / Lv.accO[z])) : -120; }
    Lv.valveOn = Lv.accV[3] > 1e-13 * Lv.accO[3];
    for (b = 0; b < NB; b++) { Lv.accVb[b] += ks * (pV[b] - Lv.accVb[b]); Lv.accOb[b] += ks * (pOut[b] - Lv.accOb[b]); Lv.bandV[b] = db(Lv.accVb[b]); Lv.bandM[b] = db(Lv.accOb[b]); }
    for (b = 0; b < NB; b++) { var x = db(pIn[b]), y = db(pOut[b]); if (!Lv.primed) { Lv.bandIn[b] = x; Lv.bandOut[b] = y; } else { Lv.bandIn[b] += 0.55 * (x - Lv.bandIn[b]); Lv.bandOut[b] += 0.55 * (y - Lv.bandOut[b]); } }
    for (b = 0; b < NB; b++) { x = db(pIn[b]); Lv.recent[b] = Lv.primed ? Math.max(x, Lv.recent[b] - 0.5) : x; Lv.act[b] = Math.max(0, Math.min(1, (x - (Lv.recent[b] - 12)) / 6)); }
    var mx = -200, env = -200; for (b = 0; b < NB; b++) mx = Math.max(mx, Lv.bandIn[b]);
    for (b = 0; b < NB; b++) { env = Math.max(Lv.bandIn[b], env - 2); var cc = (Lv.bandIn[b] - (env - 24)) / 6, ff = (Lv.bandIn[b] - (mx - (bandF[b] < 60 ? 36 : 78))) / 12; Lv.pres0[b] = Math.max(0, Math.min(1, Math.min(cc, ff))); }
    for (b = 0; b < NB; b++) { var p = Math.min(Lv.pres0[b], Lv.pres0[b > 0 ? b - 1 : b], Lv.pres0[b + 1 < NB ? b + 1 : b]); Lv.present[b] = Math.max(0, Math.min(1, (p - 0.6) / 0.4)); }
    sm('topIn', db(tI) - db(hI)); sm('topOut', db(tO) - db(hO));
    Lv.levelIn += (Lv.primed ? 0.12 : 1) * (db(wI) - Lv.levelIn); Lv.levelOut += (Lv.primed ? 0.12 : 1) * (db(wO) - Lv.levelOut);
    for (k = 0; k < 512; k++) { var jj = N - 512 + k; Lv.scopeIn[0][k] = 0.5 * (iL[jj] + iR[jj]); Lv.scopeIn[1][k] = 0.5 * (iL[jj] - iR[jj]); Lv.scopeOut[0][k] = 0.5 * (oL[jj] + oR[jj]); Lv.scopeOut[1][k] = 0.5 * (oL[jj] - oR[jj]); }
    Lv.primed = true;
  }

  // ---------- canvases ----------
  function prep(cv) { var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width), H = Math.round(r.height); if (!W || !H) return null;
    if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; } var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); return { g: g, W: W, H: H }; }
  var cr = function (a) { return 'rgba(' + CREAM + ',' + a + ')'; }, MI = 'Michroma, sans-serif', AR = 'Archivo, system-ui, sans-serif';
  var fx = function (f, x0, x1) { return x0 + (x1 - x0) * Math.log2(f / 20) / Math.log2(1000); };
  var on = function () { return Lv.primed && Lv.playing && playing; };

  // WHAT DULU CHANGES: the app's CHANGE view
  var dShow = new Float32Array(NB), vis = new Float32Array(NB), NH = 6, hist = [], hiEnv = new Float32Array(NB), loEnv = new Float32Array(NB), histPos = 0, histN = 0, lastHist = 0;
  for (i = 0; i < NH; i++) hist.push(new Float32Array(NB));
  function drawCurve(now) {
    var c = prep($('lpCurve')); if (!c) return; var g = c.g, W = c.W, H = c.H, sx0 = 44, sx1 = W - 8, sy0 = 6, sy1 = H - 18;
    var GF = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000], GL = ['50', '100', '200', '500', '1k', '2k', '5k', '10k', '20k'];
    g.font = '10px ' + MI; g.textAlign = 'center'; g.textBaseline = 'top';
    GF.forEach(function (f, k) { var x = fx(f, sx0, sx1); g.strokeStyle = cr(0.07); g.lineWidth = 1; g.beginPath(); g.moveTo(x, sy0); g.lineTo(x, sy1); g.stroke(); g.fillStyle = cr(0.45); if (W > 420 || !(k & 1)) g.fillText(GL[k], k === 8 ? x - 10 : x, sy1 + 4); });
    var zr = 4.5, ym = 0.5 * (sy0 + sy1), hh = 0.5 * (sy1 - sy0 - 12), Z = function (d) { return ym - hh * Math.min(1, Math.max(-1, d / zr)); };
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '9.5px ' + MI;
    for (var k = -3; k <= 3; k++) { var v = 1.5 * k, y = Math.round(Z(v)) + 0.5; g.strokeStyle = k ? cr(0.07) : cr(0.9); g.lineWidth = k ? 1 : 1.4; g.beginPath(); g.moveTo(sx0, y); g.lineTo(sx1, y); g.stroke(); g.fillStyle = cr(k ? 0.4 : 0.9); g.fillText(k ? (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) : '0 dB', sx0 - 5, y); }
    g.font = '7px ' + MI; g.fillStyle = cr(0.9); g.textAlign = 'left'; g.textBaseline = 'bottom'; var lw = g.measureText('YOUR DIGITAL TRACK').width; g.fillStyle = 'rgba(14,14,14,.82)'; g.fillRect(sx0 + 1, Z(0) - 12, lw + 6, 9); g.fillStyle = cr(0.9); g.fillText('YOUR DIGITAL TRACK', sx0 + 4, Z(0) - 3);
    g.fillStyle = cr(0.5); g.textAlign = 'right'; g.fillText('at equal loudness', sx1 - 4, sy1 - 2);
    if (!Lv.primed) return;
    var lv = Lv.levelOut - Lv.levelIn, raw = new Float32Array(NB), live = on();
    for (var b = 0; b < NB; b++) { raw[b] = Lv.bandOut[b] - Lv.bandIn[b] - lv; vis[b] += 0.2 * ((Lv.present[b] > 0.999 ? 1 : 0) - vis[b]); }
    for (b = 0; b < NB; b++) { if (Lv.present[b] <= 0.999) continue; var lo = b > 0 && Lv.present[b - 1] > 0.999 ? b - 1 : b, hi = b + 1 < NB && Lv.present[b + 1] > 0.999 ? b + 1 : b, s = 0.25 * raw[lo] + 0.5 * raw[b] + 0.25 * raw[hi]; dShow[b] += (live ? 0.6 * Lv.act[b] : 0) * (s - dShow[b]); }
    if (live && now - lastHist > 90) { lastHist = now; histPos = (histPos + 1) % NH; hist[histPos].set(dShow); if (histN < NH) histN++; for (b = 0; b < NB; b++) { hiEnv[b] = Math.max(dShow[b], hiEnv[b] - 0.12); loEnv[b] = Math.min(dShow[b], loEnv[b] + 0.12); } }
    var line = function (d) { g.beginPath(); var pen = false; for (var b = 0; b < NB; b++) { if (vis[b] <= 0.5) { pen = false; continue; } var x = fx(Math.sqrt(bandF[b] * bandF[b + 1]), sx0, sx1), y = Z(d[b]); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; } };
    g.lineJoin = 'round';
    line(hiEnv); g.strokeStyle = cr(0.35); g.lineWidth = 0.8; g.stroke(); line(loEnv); g.stroke();
    for (var h = histN - 1; h >= 1; h--) { line(hist[(histPos - h + NH) % NH]); g.strokeStyle = 'rgba(245,158,11,' + (0.32 * (1 - h / NH)) + ')'; g.lineWidth = 0.9; g.stroke(); }
    line(dShow); g.strokeStyle = 'rgba(245,158,11,.18)'; g.lineWidth = 5; g.stroke(); line(dShow); g.strokeStyle = ORANGE; g.lineWidth = 1.8; g.stroke();
    var ye = Z(dShow[NB - 12]); g.font = '9px ' + MI; g.fillStyle = ORANGE; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(dulu ? 'DULU' : 'DECK OFF · BYPASS', sx1 - 4, ye < Z(0) - 14 || ye > Z(0) + 14 ? ye - 3 : Z(0) + 16); g.textAlign = 'left'; g.font = '7px ' + MI; var lw2 = g.measureText('YOUR DIGITAL TRACK').width; g.fillStyle = 'rgba(14,14,14,.82)'; g.fillRect(sx0 + 1, Z(0) - 12, lw2 + 6, 9); g.fillStyle = cr(0.9); g.fillText('YOUR DIGITAL TRACK', sx0 + 4, Z(0) - 3);
  }

  // BEFORE / AFTER: stereo grooves, top end, what the valve adds (the app's livePics)
  var bleedShow = 0, topShow = 0, topRef = -60, valveTop = -20, spk = [new Float32Array(24), new Float32Array(24)];
  function drawPics() {
    var c = prep($('lpPics')); if (!c) return; var g = c.g, W = c.W, H = c.H, bx0 = 4, bx1 = W - 4, by0 = 4, sy1 = H - 4, live = on(), mid = W / 2;
    var gIn = 0; if (live) { var e = 0; for (var k = 0; k < 512; k++) e += Lv.scopeIn[0][k] * Lv.scopeIn[0][k] + Lv.scopeIn[1][k] * Lv.scopeIn[1][k]; gIn = 1 / Math.sqrt(e / 512 + 1e-9); }
    var a = live ? Math.pow(10, Math.min(0, Lv.widthOut - Lv.widthIn) / 20) : 1, bl = (1 - a) / (1 + a); bleedShow += 0.3 * (bl - bleedShow);
    var ch = function (sc, c, k) { return c === 0 ? sc[0][k] + sc[1][k] : sc[0][k] - sc[1][k]; };
    var wall = function (gx, gy, D, side, sc, c, mix, col, wd, amp) { var dx = side * 0.7071, dy = -0.7071, nx = -dy * side, ny = dx * side; g.beginPath();
      for (var k = 0; k <= 120; k++) { var t = k / 120, si = 31 + 4 * k, v = live ? ch(sc, c, si) * gIn : 0; if (mix !== 0 && live) v = mix * ch(Lv.scopeIn, 1 - c, si) * gIn; v = Math.max(-1.5, Math.min(1.5, v));
        var px = gx + side * 4 + dx * (4 + t * D) + nx * v * amp * 0.5, py = gy + dy * (4 + t * D) + ny * v * amp * 0.5; if (k) g.lineTo(px, py); else g.moveTo(px, py); }
      g.strokeStyle = col; g.lineWidth = wd; g.lineJoin = 'round'; g.stroke(); };
    var groove = function (gx, gy, D, isD) {
      g.beginPath(); g.moveTo(gx - D - 10, gy - D * 0.7071 - 6); g.lineTo(gx - 4 - D * 0.7071, gy - D * 0.7071 - 6); g.lineTo(gx - 4, gy - 2); g.lineTo(gx + 4, gy - 2); g.lineTo(gx + 4 + D * 0.7071, gy - D * 0.7071 - 6); g.lineTo(gx + D + 10, gy - D * 0.7071 - 6); g.lineTo(gx + D + 10, gy + 10); g.lineTo(gx - D - 10, gy + 10); g.closePath(); g.fillStyle = 'rgb(38,36,34)'; g.fill();
      var sc = isD ? Lv.scopeOut : Lv.scopeIn; g.beginPath(); g.moveTo(gx - 4 - D * 0.7071, gy - 4 - D * 0.7071); g.lineTo(gx - 4, gy - 4); g.lineTo(gx + 4, gy - 4); g.lineTo(gx + 4 + D * 0.7071, gy - 4 - D * 0.7071); g.strokeStyle = cr(0.12); g.lineWidth = 1; g.stroke();
      wall(gx, gy, D, -1, sc, 0, 0, LB, 1.6, 9); wall(gx, gy, D, 1, sc, 1, 0, RR, 1.6, 9);
      if (isD && bleedShow > 0.01) { wall(gx, gy, D, -1, sc, 0, bleedShow * 2.5, 'rgba(235,120,135,.9)', 1.1, 9); wall(gx, gy, D, 1, sc, 1, bleedShow * 2.5, 'rgba(120,175,235,.9)', 1.1, 9); }
      // the site's vinyl stage symbol: the sound arcs close in with the era; the needle rides the music
      var k = 1.4, sm = live ? Math.max(-3, Math.min(3, sc[0][511] * gIn * 2)) : 0, ox = gx + sm - 32 * k, oy = gy - 8 - 28.5 * k, sepE = [40, 30.9, 23.0, 19.8][P[cur].era] - (P[cur].worn ? [0, 2.4, 3.7, 3.5][P[cur].era] : 0);
      var ss = isD && dulu ? Math.max(0, Math.min(1, (40 - sepE) / 20.2)) : 0, sp = 1 - ss * 0.55, an = 55 * sp * Math.PI / 180, a2 = an * 0.22, acx = ox + 32 * k, acy = oy + 19 * k, hp = Math.PI / 2;
      for (var ai = 1; ai <= 3; ai++) { var ar = (4 + ai * 4.6) * k, ao = 1 - ai * 0.2; g.lineWidth = 1.8 * k * 0.8; g.lineCap = 'round';
        g.beginPath(); g.arc(acx, acy, ar, -hp - an, -hp - a2); g.strokeStyle = 'rgba(63,127,196,' + ao + ')'; g.stroke(); g.beginPath(); g.arc(acx, acy, ar, -hp + a2, -hp + an); g.strokeStyle = 'rgba(207,95,136,' + ao + ')'; g.stroke(); }
      g.lineCap = 'butt'; g.beginPath(); g.moveTo(ox + 30.2 * k, oy + 11 * k); g.lineTo(ox + 33.8 * k, oy + 11 * k); g.lineTo(ox + 32.7 * k, oy + 28.5 * k); g.lineTo(ox + 31.3 * k, oy + 28.5 * k); g.closePath(); g.fillStyle = isD && dulu ? ORANGE : cr(0.85); g.fill();
      g.font = '9px ' + MI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = LB; g.fillText('L', gx - D * 0.7071 - 2, gy - D * 0.7071 - 14); g.fillStyle = RR; g.fillText('R', gx + D * 0.7071 + 2, gy - D * 0.7071 - 14); };
    var Hh = sy1 - by0, D = Math.max(34, Math.min(58, W * 0.12)), g1 = bx0 + W * 0.25, g2 = bx1 - W * 0.25, gy = by0 + 56 + D * 0.7071;
    groove(g1, gy, D, false); groove(g2, gy, D, true);
    g.textAlign = 'center'; g.textBaseline = 'top'; g.font = '12.5px ' + MI; g.fillStyle = 'rgb(245,238,222)'; g.fillText('DIGITAL', g1, by0 + 2); g.fillStyle = dulu ? ORANGE : cr(0.5); g.fillText(dulu ? 'DULU' : 'BYPASS', g2, by0 + 2);
    g.font = '9px ' + MI; g.fillStyle = cr(0.6); g.fillText('STEREO SEPARATION', mid, by0 + 20);
    g.font = '10px ' + AR; g.fillStyle = cr(0.6); g.fillText('L and R apart', g1, gy + 14); g.fillStyle = 'rgba(245,158,11,.9)';
    g.fillText(!dulu ? 'untouched' : bleedShow > 0.005 ? 'bleed ' + Math.round(100 * bleedShow) + ' % each way' : 'no bleed (00s)', g2, gy + 14);
    g.strokeStyle = cr(0.1); g.lineWidth = 1; g.beginPath(); g.moveTo(mid + 0.5, by0 + 36); g.lineTo(mid + 0.5, sy1 - 4); g.stroke();
    var rowHead = function (y, t, right) { g.strokeStyle = cr(0.1); g.beginPath(); g.moveTo(bx0 + 6, y + 0.5); g.lineTo(bx1 - 6, y + 0.5); g.stroke(); g.font = '10px ' + MI; var tw = g.measureText(t).width + 14;
      g.fillStyle = '#0e0e10'; g.fillRect(mid - tw / 2, y - 7, tw, 14); g.fillStyle = cr(0.75); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, mid, y);
      if (right) { g.font = '9.5px ' + MI; g.textAlign = 'right'; var rw = g.measureText(right[0]).width + 8, fits = bx1 - 6 - rw > mid + tw / 2 + 4, ry = fits ? y : y + 13; if (fits) { g.fillStyle = '#0e0e10'; g.fillRect(bx1 - 6 - rw, y - 7, rw, 14); } g.fillStyle = right[1]; g.fillText(right[0], bx1 - 6, ry); } };
    var W2 = Math.min(180, W * 0.4), rT = gy + 38, rH = rT + 0.42 * (sy1 - rT);
    // TOP END
    var y0 = rT, base = rH - 22, spH = base - y0 - 12, dT = live ? Math.max(-9, Math.min(3, Lv.topOut - Lv.topIn)) : 0; topShow += 0.6 * (dT - topShow);
    rowHead(y0, 'TOP END', [(topShow > 0.05 ? '+' : Math.abs(topShow) < 0.05 ? '' : '−') + Math.abs(Math.abs(topShow) < 0.05 ? 0 : topShow).toFixed(1) + ' dB (x4)', 'rgba(245,158,11,.95)']);
    var NS = NB - B0, ref = -200; for (var b = B0; b < NB; b++) ref = Math.max(ref, Lv.bandIn[b]); if (live) topRef = Math.max(ref, topRef - 0.4); var lv = Lv.levelOut - Lv.levelIn;
    for (var col = 0; col < 2; col++) { var cx0 = (col ? g2 : g1) - W2 / 2; g.strokeStyle = cr(0.25); g.beginPath(); g.moveTo(cx0, base + 0.5); g.lineTo(cx0 + W2, base + 0.5); g.stroke();
      for (var n = 0; n < NS; n++) { b = B0 + n; var pr = live ? Lv.present[b] : 0, aa = Lv.bandIn[b], d = col ? 4 * (Lv.bandOut[b] - aa - lv) * pr : 0, lev = live ? aa + d : topRef - 30,
          h0 = spH * Math.max(0.04, Math.min(1.1, (lev - (topRef - 36)) / 36)), rd = col ? Math.min(1, Math.max(0, -d) / 6) : 0; spk[col][n] += 0.65 * (h0 - spk[col][n]);
        var h = spk[col][n], x = cx0 + 3 + n * (W2 - 6) / (NS - 1), hw = 1.3 + 1.4 * rd;
        g.beginPath(); g.moveTo(x - hw, base); g.bezierCurveTo(x - hw, base - h * (0.45 + 0.45 * rd), x - 0.9 * rd * hw, base - h, x, base - h); g.bezierCurveTo(x + 0.9 * rd * hw, base - h, x + hw, base - h * (0.45 + 0.45 * rd), x + hw, base); g.closePath();
        g.fillStyle = pr < 0.5 && live ? cr(0.15) : col && dulu ? 'rgba(245,158,11,' + (0.95 - 0.45 * rd) + ')' : cr(0.85); g.fill(); }
      g.font = '8px ' + MI; g.fillStyle = cr(0.45); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('8k', cx0 + 8, base + 3); g.fillText('20k', cx0 + W2 - 10, base + 3); }
    // WHAT THE VALVE ADDS
    y0 = rH; var gx0 = bx0 + 10, gx1 = bx1 - 10, top = y0 + 26, vb = sy1 - 32, von = live && dulu && VK(cur) > 0 && Lv.valveOn;
    rowHead(y0, 'WHAT THE VALVE ADDS', W > 380 ? ['vs the music', cr(0.45)] : null);
    var mx = -200; for (b = 0; b < NB; b++) mx = Math.max(mx, Lv.bandM[b]); if (live) valveTop += 0.15 * (mx + 9 - valveTop);
    var Yv = function (d) { return top + (vb - top) * Math.min(1, Math.max(0, (valveTop - d) / 48)); };
    var curve = function (v) { for (var b = 0; b < NB; b++) { var x = fx(Math.sqrt(bandF[b] * bandF[b + 1]), gx0, gx1), y = Yv(v[b]); if (b) g.lineTo(x, y); else { g.lineTo(gx0, y); g.lineTo(x, y); } } };
    [250, 4000].forEach(function (f, z) { var x = fx(f, gx0, gx1); g.strokeStyle = cr(0.14); g.beginPath(); g.moveTo(x + 0.5, top + 6); g.lineTo(x + 0.5, vb); g.stroke(); g.font = '8px ' + MI; g.fillStyle = cr(0.4); g.textAlign = 'center'; g.textBaseline = 'top'; g.textAlign = 'left'; g.fillText(z ? '4 kHz' : '250 Hz', x + 4, top); });
    if (live) { if (von) { g.beginPath(); g.moveTo(gx0, vb); curve(Lv.bandV); g.lineTo(gx1, vb); g.closePath(); var lg = g.createLinearGradient(0, top, 0, vb); lg.addColorStop(0, 'rgba(245,158,11,.6)'); lg.addColorStop(1, 'rgba(245,158,11,.12)'); g.fillStyle = lg; g.fill();
        g.beginPath(); g.moveTo(gx0, Yv(Lv.bandV[0])); curve(Lv.bandV); g.strokeStyle = ORANGE; g.lineWidth = 1.3; g.stroke(); }
      g.beginPath(); g.moveTo(gx0, Yv(Lv.bandM[0])); curve(Lv.bandM); g.strokeStyle = cr(0.8); g.lineWidth = 1.1; g.stroke(); }
    g.strokeStyle = cr(0.25); g.lineWidth = 1; g.beginPath(); g.moveTo(gx0, vb + 0.5); g.lineTo(gx1, vb + 0.5); g.stroke();
    g.font = '8px ' + MI; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = cr(0.7); g.fillText('music', gx0, top - 12); g.fillStyle = 'rgba(245,158,11,.95)'; g.fillText('valve', gx0 + 40, top - 12);
    ['LOWS', 'MIDS', 'HIGHS'].forEach(function (zn, z) { var cx = gx0 + (z + 0.5) * (gx1 - gx0) / 3; g.textAlign = 'center'; g.textBaseline = 'top'; g.font = '8.5px ' + MI; g.fillStyle = cr(0.6); g.fillText(zn, cx, vb + 4); g.font = '700 13px ' + AR; g.fillStyle = von ? 'rgba(245,158,11,.95)' : cr(0.5); g.fillText(vtxt(von ? Lv.valveDb[z] : -200, live), cx, vb + 16); });
  }
  function vtxt(d, live) { if (!live) return '–'; if (!dulu) return 'bypass'; if (!(P[cur].warm > 0)) return 'off'; if (d < -90) return 'none'; return '−' + Math.abs(Math.round(Math.min(0, d))) + ' dB'; }

  // the five figures, as in the app
  var rows = box.querySelectorAll('.lvrows > div');
  function figs() {
    var live = on(), v = [Lv.widthOut - Lv.widthIn, Lv.crestOut - Lv.crestIn, Lv.topOut - Lv.topIn, Lv.valveDb[3], Lv.levelOut - Lv.levelIn];
    for (var k = 0; k < 5; k++) { var t, hot;
      if (!live) { t = '–'; hot = false; } else if (k === 3) { t = vtxt(dulu && VK(cur) > 0 && Lv.valveOn ? v[3] : -200, true); hot = dulu && VK(cur) > 0 && Lv.valveOn; }
      else { var x = Math.abs(v[k]) < 0.05 ? 0 : v[k]; t = (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1) + ' dB'; hot = Math.abs(x) >= 0.3; }
      var b = rows[k].querySelector('b'); if (b.textContent !== t) b.textContent = t; rows[k].classList.toggle('hot', !!hot); }
  }

  // ---------- the CDJ-style deck ----------
  function buildWave(buf) {
    var d0 = buf.getChannelData(0), d1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : d0, s0 = Math.round(PAD * buf.sampleRate), n = Math.round(TRACK.L * buf.sampleRate), hop = 256, M = Math.floor(n / hop);
    var pk = new Float32Array(M), lw = new Float32Array(M), y = 0, a = Math.exp(-2 * Math.PI * 180 / buf.sampleRate), mx = 1e-9;
    for (var m = 0; m < M; m++) { var p = 0, e = 0, el = 0; for (var k = 0; k < hop; k++) { var j = s0 + m * hop + k, x = 0.5 * (d0[j] + d1[j]); y = a * y + (1 - a) * x; p = Math.max(p, Math.abs(x)); e += x * x; el += y * y; } pk[m] = p; lw[m] = Math.min(1, Math.sqrt(el / (e + 1e-12)) * 1.4); mx = Math.max(mx, p); }
    for (m = 0; m < M; m++) pk[m] /= mx; return { pk: pk, lw: lw, hop: hop, sr: buf.sampleRate };
  }
  function colAt(l, alpha) { var r = Math.round(90 + l * 165), gg = Math.round(160 - l * 22), bb = Math.round(255 - l * 239); return 'rgba(' + r + ',' + gg + ',' + bb + ',' + alpha + ')'; }
  function pos() { if (!ctx) return pausedAt; if (!playing) return pausedAt; var t = ctx.currentTime - startAt; return t < 0 ? pausedAt : ((pausedAt + t) % TRACK.L); }
  var tf = function (t, neg) { t = Math.max(0, t); var m = Math.floor(t / 60), s = t - 60 * m; return (neg ? '−' : '') + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
  function drawDeck() {
    var t = pos(); $('lpEl').textContent = tf(t); $('lpRem').textContent = tf(TRACK.L - t, true);
    var c = prep($('lpZoom')); if (c && wave) { var g = c.g, W = c.W, H = c.H, span = 4.0, pps = W / span, M = wave.pk.length, cps = wave.sr / wave.hop;
      for (var x = 0; x < W; x += 2) { var tt = t + (x - W / 2) / pps, m = Math.floor(((tt % TRACK.L) + TRACK.L) % TRACK.L * cps) % M, h = wave.pk[m] * (H / 2 - 2); g.fillStyle = colAt(wave.lw[m], x < W / 2 ? 0.55 : 1); g.fillRect(x, H / 2 - h, 1.6, 2 * h); }
      var bt = 60 / TRACK.bpm; for (var q = Math.ceil((t - span / 2) / bt); q * bt < t + span / 2; q++) { var bx = W / 2 + (q * bt - t) * pps; g.fillStyle = q % 4 === 0 ? 'rgba(255,59,47,.9)' : cr(0.35); g.fillRect(bx, 0, 1, q % 4 === 0 ? 6 : 4); }
      g.fillStyle = '#fff'; g.fillRect(Math.round(W / 2), 0, 1.5, H); }
    c = prep($('lpOver')); if (c && wave) { g = c.g; W = c.W; H = c.H; M = wave.pk.length; var step = M / W;
      for (x = 0; x < W; x++) { var m0 = Math.floor(x * step), p = 0, l = 0; for (var k = m0; k < Math.min(M, m0 + step); k++) { p = Math.max(p, wave.pk[k]); l += wave.lw[k]; } l /= Math.max(1, step); h = p * (H - 2);
        g.fillStyle = colAt(l, x / W < t / TRACK.L ? 0.45 : 0.95); g.fillRect(x, H - 1 - h, 1, h); }
      g.fillStyle = '#fff'; g.fillRect(Math.round(W * t / TRACK.L), 0, 1.5, H); }
    c = prep($('lpJog')); if (c) { g = c.g; W = c.W; H = c.H; var R = Math.min(W, H) / 2 - 3, cx = W / 2, cy = H / 2;
      var rg = g.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R); rg.addColorStop(0, '#34343a'); rg.addColorStop(1, '#17171a'); g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
      g.strokeStyle = '#4a4a50'; g.lineWidth = 1.5; g.stroke();
      for (k = 0; k < 72; k++) { var an = k / 72 * 2 * Math.PI; g.strokeStyle = k % 6 ? '#2a2a2e' : '#3a3a40'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(an) * R * 0.9, cy + Math.sin(an) * R * 0.9); g.lineTo(cx + Math.cos(an) * R * 0.97, cy + Math.sin(an) * R * 0.97); g.stroke(); }
      var Ri = R * 0.46; g.fillStyle = '#0a0a0b'; g.beginPath(); g.arc(cx, cy, Ri, 0, 7); g.fill();
      g.strokeStyle = cr(0.12); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, Ri - 5, 0, 7); g.stroke();
      g.strokeStyle = ORANGE; g.beginPath(); g.arc(cx, cy, Ri - 5, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * t / TRACK.L); g.stroke();
      var ang = -Math.PI / 2 + 2 * Math.PI * (t / 1.8); g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + Math.cos(ang) * (Ri * 0.64), cy + Math.sin(ang) * (Ri * 0.64)); g.lineTo(cx + Math.cos(ang) * (Ri * 0.27), cy + Math.sin(ang) * (Ri * 0.27)); g.stroke(); g.lineCap = 'butt';
      g.font = Math.min(9, Math.round(Ri * 0.27)) + 'px ' + MI; g.fillStyle = cr(0.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(playing ? 'PLAY' : 'PAUSE', cx, cy + 2); }
  }

  // ---------- the DULU box: the real face artwork (the app's panel_bg, 72 x 226 mm), with what moves on it drawn on top, as the app does ----------
  // Positions in mm from src/MDuluUI.cpp. The PRESET block (two red digits, up, down, OK) is the box's option C, placed under the name.
  var SV = 'http://www.w3.org/2000/svg', bx = $('lpBox'), el = {};
  function mk(tag, at, par) { var e = document.createElementNS(SV, tag); for (var k in at) e.setAttribute(k, at[k]); (par || bx).appendChild(e); return e; }
  var K_WARM = [19.5, 84, 11], K_DYN = [19.5, 132, 9], K_ERA = [19.5, 181.5, 9], N_RC = 43.5, N_L_TONE = 74, N_B_HOT = 97, N_L_PUNCH = 122.5, N_B_HV = 133.5, N_B_SN = 140.8, N_L_DULU = 168.5, N_B_WORN = 197.5,
      N_DECK = [10.5, 217], N_LWARM = [44.1, 56.5], N_LPEAK = [55.9, 56.5], EANG = [45, 75, 105, 135], WPCT = [0, 100, 200, 300, 400, 500], WANG = [-150, -50, 0, 50, 100, 150];
  var LC = [null, '#22c55e', '#f5cf0b', '#ff8a10', '#e5484d'];
  var SEG = { a: [.6, 0, 3.2, 0], b: [3.8, .6, 3.8, 2.9], c: [3.8, 3.7, 3.8, 6.0], d: [.6, 6.6, 3.2, 6.6], e: [0, 3.7, 0, 6.0], f: [0, .6, 0, 2.9], g: [.6, 3.3, 3.2, 3.3] };
  var DIG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
  function ptrEl(k, h) { var tx = k[0] - 0.068 * h, ty = k[1] - 0.084 * h, rt = k[2] * 0.93, g = mk('g', { 'class': 'kn', style: 'transform-origin:' + tx + 'px ' + ty + 'px' });
    mk('line', { x1: tx, y1: ty - rt * 0.18, x2: tx, y2: ty - rt * 0.86, stroke: '#f6f4ee', 'stroke-width': k[2] > 10 ? 0.95 : 0.8, 'stroke-linecap': 'round' }, g); return g; }
  function lampEl(x, y) { var g = mk('g', { opacity: 0 }); var c1 = mk('circle', { cx: x, cy: y, r: 5.2 }, g), c2 = mk('circle', { cx: x, cy: y, r: 1.6 }, g); return { g: g, halo: c1, core: c2, c: -1 }; }
  function setLamp(L, c) { if (L.c === c) return; L.c = c; if (!c) { L.g.setAttribute('opacity', 0); return; } L.g.setAttribute('opacity', 1); L.halo.setAttribute('fill', 'url(#lh' + c + ')'); L.core.setAttribute('fill', 'url(#lc' + c + ')'); }
  function litEl(y) { var x = N_RC - 0.25; y -= 0.3; var g = mk('g', { opacity: 0 }); mk('circle', { cx: x, cy: y, r: 1.9, fill: 'url(#bh)' }, g); mk('circle', { cx: x, cy: y, r: 0.95, fill: 'url(#bc)' }, g); return g; }
  function btn(x, y, r, label, fn) { var g = mk('g', { 'class': 'bb', tabindex: '0', role: 'button', 'aria-label': label });
    mk('circle', { cx: x, cy: y, r: r + 0.5, fill: '#0b0b0c' }, g); mk('circle', { cx: x, cy: y, r: r, fill: 'url(#cap)', stroke: '#5a5a60', 'stroke-width': 0.25 }, g); mk('circle', { cx: x, cy: y, r: r + 2.2, fill: 'transparent' }, g);
    g.addEventListener('click', fn); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); return g; }
  function buildBox() {
    var d = '<radialGradient id="cap" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#4a4a50"/><stop offset="1" stop-color="#151517"/></radialGradient>' +
      '<radialGradient id="bh"><stop offset=".4" stop-color="#ff8a10" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a10" stop-opacity="0"/></radialGradient><radialGradient id="bc" cx=".4" cy=".37" r=".6"><stop offset="0" stop-color="#ffd9a0"/><stop offset="1" stop-color="#ff8a10"/></radialGradient>' +
      '<radialGradient id="dk"><stop offset=".28" stop-color="#eef4ff" stop-opacity=".9"/><stop offset="1" stop-color="#eef4ff" stop-opacity="0"/></radialGradient><radialGradient id="ed"><stop offset=".2" stop-color="#f59e0b" stop-opacity=".9"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>';
    for (var c = 1; c <= 4; c++) { var q = LC[c]; d += '<radialGradient id="lh' + c + '"><stop offset=".23" stop-color="' + q + '" stop-opacity=".8"/><stop offset="1" stop-color="' + q + '" stop-opacity="0"/></radialGradient><radialGradient id="lc' + c + '" cx=".4" cy=".38" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="' + q + '"/></radialGradient>'; }
    mk('defs', {}).innerHTML = d + '<filter id="sg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".35" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    mk('image', { href: (window.DULU_IMG != null ? window.DULU_IMG : '/dulu/') + 'box-face.jpg', x: 0, y: 0, width: 72, height: 226, preserveAspectRatio: 'none' });
    // spacing (Alex 13 Dec): the DULU name sits 3 mm higher so MAHA mark, name and PRESET are evenly spaced.
    // Paint over the name with the empty brushed strip from between mark and name, then draw the name 3 mm up.
    var FACE = (window.DULU_IMG != null ? window.DULU_IMG : '/dulu/') + 'box-face.jpg';
    var crop = function (sx, sy, w, h, dx, dy) { var v = mk('svg', { x: dx, y: dy, width: w, height: h, viewBox: sx + ' ' + sy + ' ' + w + ' ' + h, preserveAspectRatio: 'none', overflow: 'hidden' }); mk('image', { href: FACE, x: 0, y: 0, width: 72, height: 226, preserveAspectRatio: 'none' }, v); };
    for (var yy = 27.5; yy < 46.5; yy += 3.8) crop(1.5, 24.4, 27.5, 3.8, 1.5, yy);
    crop(1.5, 29.5, 27.5, 16.4, 1.5, 26.5);
    el.hot = mk('image', { href: (window.DULU_IMG != null ? window.DULU_IMG : '/dulu/') + 'box-face-hot.jpg', x: 26, y: 0, width: 46, height: 62, preserveAspectRatio: 'none', opacity: 0.3 });
    el.kw = ptrEl(K_WARM, 12); el.kd = ptrEl(K_DYN, 11); el.ke = ptrEl(K_ERA, 11);
    el.era = mk('g', {}); mk('circle', { cx: 0, cy: 0, r: 1.7, fill: 'url(#ed)' }, el.era); mk('circle', { cx: 0, cy: 0, r: 0.55, fill: '#ffd98a' }, el.era);
    el.hv = litEl(N_B_HV); el.sn = litEl(N_B_SN); el.wn = litEl(N_B_WORN); el.ht = litEl(N_B_HOT);
    el.lTone = lampEl(N_RC, N_L_TONE); el.lPunch = lampEl(N_RC, N_L_PUNCH); el.lDulu = lampEl(N_RC, N_L_DULU); el.lWarm = lampEl(N_LWARM[0], N_LWARM[1]); el.lPeak = lampEl(N_LPEAK[0], N_LPEAK[1]); setLamp(el.lWarm, 1);
    // PRESET (option C): two red digits, up, down, OK
    mk('rect', { x: 3.4, y: 47.2, width: 12.6, height: 8.8, rx: 0.6, fill: '#0d0303', stroke: '#3a3a40', 'stroke-width': 0.3 });
    el.seg = []; for (var g = 0; g < 2; g++) { var gg = mk('g', { transform: 'translate(' + (5.3 + g * 5.4) + ',48.3) skewX(-6)', filter: 'url(#sg)' }); var segs = {};
      for (var s in SEG) { var q2 = SEG[s]; segs[s] = mk('line', { x1: q2[0], y1: q2[1], x2: q2[2], y2: q2[3], stroke: '#2a0806', 'stroke-width': 0.85, 'stroke-linecap': 'round' }, gg); } el.seg.push(segs); }
    var t = mk('text', { x: 9.7, y: 58.4, 'class': 'bl', 'text-anchor': 'middle' }); t.textContent = 'PRESET';
    btn(20.4, 49.1, 2.0, 'Next preset', function () { browse(1); }); mk('path', { d: 'M19.3 49.8l1.1-1.6 1.1 1.6z', fill: '#d8d2c6', 'pointer-events': 'none' });
    btn(20.4, 54.5, 2.0, 'Previous preset', function () { browse(-1); }); mk('path', { d: 'M19.3 53.8l1.1 1.6 1.1-1.6z', fill: '#d8d2c6', 'pointer-events': 'none' });
    btn(26.6, 51.8, 2.4, 'OK: load the preset', function () { load(sel); }); var ok = mk('text', { x: 26.6, y: 52.45, 'class': 'bk', 'text-anchor': 'middle', 'pointer-events': 'none' }); ok.textContent = 'OK';
    // DECK: lit white when DULU is in, as the app and the website box
    el.deck = mk('g', { opacity: 1, 'pointer-events': 'none' }); mk('circle', { cx: N_DECK[0] - 0.4, cy: N_DECK[1] - 0.5, r: 8.5, fill: 'url(#dk)' }, el.deck); mk('circle', { cx: N_DECK[0] - 0.4, cy: N_DECK[1] - 0.5, r: 2.6, fill: '#fff' }, el.deck); mk('circle', { cx: N_DECK[0] - 0.4, cy: N_DECK[1] - 0.5, r: 1, fill: '#d5d9e0' }, el.deck);
    var dg = mk('g', { 'class': 'bb', tabindex: '0', role: 'button', 'aria-label': 'DECK: DULU on or bypass' }); mk('circle', { cx: N_DECK[0], cy: N_DECK[1], r: 6, fill: 'transparent' }, dg);
    dg.addEventListener('click', toggle); dg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  }
  function setDigits(nstr, dim) { for (var d = 0; d < 2; d++) { var on = DIG[+nstr[d]]; for (var s in SEG) el.seg[d][s].setAttribute('stroke', on.indexOf(s) >= 0 && !dim ? '#ff3b2f' : '#2a0806'); } }
  function wAng(w) { for (var k = 1; k < 6; k++) if (w <= WPCT[k]) return WANG[k - 1] + (WANG[k] - WANG[k - 1]) * (w - WPCT[k - 1]) / 100; return 150; }
  // the real box (Alex 13 Dec): the page's own drawing of the unit, standing upright on the left, deck 1 in use
  // presets accordion (Alex 13 Dec): the open preset shows the three parts of the box it sets (CARTRIDGE, DYNAMICS deck 1, WARMTH) + its one-liner
  var UB = [], uLive = {}, acc = $('lpAcc');
  (function () { if (!acc || !window.DULU) return; box.classList.add('real');
    var V = window.DULU.VIEW;
    acc.querySelectorAll('svg[data-y]').forEach(function (host) { var y = +host.getAttribute('data-y');
      host.setAttribute('viewBox', '-2 ' + y + ' 48 72');
      var inner = document.createElementNS(SV, 'svg'); inner.setAttribute('x', V[0]); inner.setAttribute('y', V[1]); inner.setAttribute('width', V[2]); inner.setAttribute('height', V[3]); host.appendChild(inner);
      UB.push(window.DULU.draw(inner)); });
  })();
  // the box between the deck and the presets, set like the chosen preset; a lens zooms on what changes (Alex 14 Dec)
  var UBX = null, lens = null, lensT = 0, lensQ = [], prevSt = null, hoverY = null;
  (function () { var rig = box.querySelector('.rig'); if (!rig || !window.DULU) return;
    var V = window.DULU.VIEW, col = document.createElement('div'); col.className = 'ubx'; col.setAttribute('aria-label', 'The DULU box, set like the chosen preset');
    var s = document.createElementNS(SV, 'svg'); s.setAttribute('viewBox', V.join(' ')); s.setAttribute('class', 'ubxs'); col.appendChild(s);
    var L = document.createElement('div'); L.className = 'ulens'; var ls = document.createElementNS(SV, 'svg'); ls.setAttribute('viewBox', V[0] + ' 0 ' + V[2] + ' ' + V[2]); L.appendChild(ls); var lb = document.createElement('b'); L.appendChild(lb); col.appendChild(L);
    var pre = rig.querySelector('.lpres'); rig.insertBefore(col, pre && pre.parentNode === rig ? pre : null);
    UBX = window.DULU.draw(s); UB.push(UBX); UB.push(window.DULU.draw(ls));
    lens = { el: L, svg: ls, lab: lb, col: col, V: V };
    col.addEventListener('mousemove', function (e) { var r = s.getBoundingClientRect(); hoverY = V[1] + (e.clientY - r.top) / r.height * V[3]; showLens(hoverY, ''); });
    col.addEventListener('mouseleave', function () { hoverY = null; if (!lensQ.length) hideLens(); });
  })();
  function showLens(y, label) { if (!lens) return; var V = lens.V, h = V[2], y0 = Math.max(V[1], Math.min(V[1] + V[3] - h, y - h / 2));
    lens.svg.setAttribute('viewBox', V[0] + ' ' + y0 + ' ' + V[2] + ' ' + h); lens.lab.textContent = label || '';
    var r = lens.col.querySelector('.ubxs').getBoundingClientRect(), cr = lens.col.getBoundingClientRect(), py = r.top - cr.top + (y - V[1]) / V[3] * r.height;
    lens.el.style.top = Math.max(0, Math.min(cr.height - lens.el.offsetHeight, py - lens.el.offsetHeight / 2)) + 'px'; lens.el.classList.add('on'); lens.col.classList.add('zoom'); }
  function hideLens() { if (!lens) return; lens.el.classList.remove('on'); lens.col.classList.remove('zoom'); }
  function lensNext() { clearTimeout(lensT); if (hoverY !== null) return; var q = lensQ.shift(); if (!q) { lensT = setTimeout(hideLens, 300); return; } showLens(q[0], q[1]); lensT = setTimeout(lensNext, 1500); }
  function lensFor(a, b) { if (!a) return; var q = [];
    if (a.d1 !== b.d1) q.push([404, b.d1 ? 'DECK · DULU' : 'DECK · BYPASS']);
    if (a.era !== b.era || a.worn !== b.worn) q.push([352, 'CARTRIDGE']);
    if (a.dyn1 !== b.dyn1 || a.hv1 !== b.hv1 || a.sn1 !== b.sn1) q.push([272, 'DYNAMICS']);
    if (a.warm !== b.warm || a.hot !== b.hot) q.push([142, 'WARMTH']);
    if (q.length) { lensQ = q; lensNext(); } }
  function unitSet() { var p = P[cur], st = { d1: dulu ? 1 : 0, d2: 0, era: p.era, worn: p.worn, dyn1: p.dyn, dyn2: 0, hv1: p.hv, hv2: 0, sn1: p.sn, sn2: 0, warm: p.warm, hot: p.hot, warmOk: 1 };
    UB.forEach(function (u) { u.apply(st); }); lensFor(prevSt, st); prevSt = st; window.duluState = st; try { dispatchEvent(new CustomEvent('dulustate', { detail: st })); } catch (e) {} }
  function setBox() { unitSet();
    var p = P[cur]; el.kw.style.transform = 'rotate(' + wAng(p.warm) + 'deg)'; el.kd.style.transform = 'rotate(' + (-150 + 300 / 4.5 * p.dyn) + 'deg)'; el.ke.style.transform = 'rotate(' + EANG[p.era] + 'deg)';
    var a = EANG[p.era] * Math.PI / 180, ex = K_ERA[0] + 12.9 * Math.sin(a) + 7.0, ey = K_ERA[1] - 12.9 * Math.cos(a) + (p.era - 1.5) * 0.35; el.era.setAttribute('transform', 'translate(' + ex + ' ' + ey + ')');
    el.hv.setAttribute('opacity', p.hv ? 1 : 0); el.sn.setAttribute('opacity', p.sn ? 1 : 0); el.wn.setAttribute('opacity', p.worn ? 1 : 0); el.ht.setAttribute('opacity', p.hot ? 1 : 0);
    el.deck.setAttribute('opacity', dulu ? 1 : 0); box.classList.toggle('byp', !dulu);
  }
  var blinkT = 0, glowI = 0.3, musicPk = 0;
  function browse(dir) { sel = (sel + dir + P.length) % P.length; chipState(); if (sel === cur) { blinkT = 0; setDigits(P[cur].n); } else blinkT = performance.now(); prefetch(sel); if (!raf) tick(performance.now()); }
  function boxLive(now) {
    if (blinkT) setDigits(P[sel].n, Math.floor((now - blinkT) / 280) % 2 === 1);
    var live = on(), p = P[cur], byp = !dulu, lv = function (x, t) { return x > t[2] ? 3 : x > t[1] ? 2 : x > t[0] ? 1 : 0; };
    // the valve glows as the app draws it: with WARMTH and HOTTER, breathing with the music coming out
    musicPk += ((live ? Math.pow(10, Lv.peakOut / 20) : 0) - musicPk) * 0.3;
    var w = byp ? 0 : Math.min(1, p.warm / 500), vl = live && !byp && VK(cur) > 0 ? lv(Lv.valveDb[3], [-45, -30, -18]) : 0;
    var I = Math.min(1, 0.22 + 0.45 * w + 0.15 * w * (vl / 3) + (p.hot && !byp ? 0.08 : 0) + (byp ? 0 : 0.30 * (0.3 + 0.7 * w) * musicPk)); glowI += (I - glowI) * 0.35; el.hot.setAttribute('opacity', glowI.toFixed(3));
    setLamp(el.lTone, vl);                                                                 // valve tone: what the valve adds, measured
    setLamp(el.lPunch, live && !byp && p.dyn > 0 ? lv(Lv.liftNow, [0.3, 1.0, 2.0]) : 0);   // punch: the kick lift happening now, measured
    setLamp(el.lDulu, live && !byp && p.era > 0 ? lv(Lv.peakOut, [-30, -12, -4]) : 0);     // dulu level: how hard the music drives the cartridge stage
    setLamp(el.lPeak, live && Lv.peakOut > -0.3 ? 3 : 0);                                  // peak: the output near full scale
    if (UB.length) { var bt = !!(live && !byp && p.dyn > 0 && Lv.liftNow > 0.6), pk = !!(live && Lv.peakOut > -0.3); if (bt !== uLive.beat || pk !== uLive.peak) { uLive = { beat: bt, peak: pk }; var lv2 = { beat: bt ? 1 : 0, peak: pk ? 1 : 0 }; UB.forEach(function (u) { u.apply(lv2); }); if (window.duluState) { window.duluState.beat = lv2.beat; window.duluState.peak = lv2.peak; } try { dispatchEvent(new CustomEvent('dulustate', { detail: lv2 })); } catch (e) {} } }
  }
  // ---------- presets row ----------
  var chips = box.querySelectorAll('.lpr button');
  function chipState() { for (var k = 0; k < chips.length; k++) { chips[k].setAttribute('aria-pressed', k === cur ? 'true' : 'false'); chips[k].classList.toggle('sel', k === sel && sel !== cur); chips[k].classList.toggle('byp', k === cur && !dulu); var em = chips[k].querySelector('em'); if (em) em.textContent = k === cur ? (dulu ? 'ON · tap for bypass' : 'BYPASS · tap for DULU') : ''; } (function (e, p) { if (!p.pts) { e.textContent = p.hear; return; } e.innerHTML = '<ul class="lpts">' + ['Feel', 'Why', 'Set'].map(function (l, q) { return '<li><b>' + l + '</b>' + p.pts[q] + '</li>'; }).join('') + '</ul>'; })($('lpHear'), P[cur]); if (acc && chips[cur] && acc.previousElementSibling !== chips[cur]) chips[cur].after(acc); $('lpPName').textContent = P[sel].name + (sel !== cur ? '  ·  press OK' : ''); }

  // ---------- audio ----------
  function decode(b) { return new Promise(function (res, rej) { var q = ctx.decodeAudioData(b, res, rej); if (q && q.then) q.then(res, rej); }); }
  function fetchSet(i, ti) {
    if (ti == null) ti = tr; var T = TRACKS[ti], key = ti + ':' + i;
    if (!cache[key]) cache[key] = Promise.all(['on', 'off', 'valve'].map(function (t) {
      if (t === 'valve' && !(T.vk[i] > 0)) return null;
      return fetch(t === 'off' ? offUrl(T, i) : T.dir + P[i].f + '-' + t + '.mp3').then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode);
    })).catch(function (e) { delete cache[key]; throw e; });
    return cache[key];
  }
  function prefetch(i) { if (ctx) fetchSet(i).catch(function () {}); }
  function ensure() {
    if (ctx) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination); gOn = ctx.createGain(); gOff = ctx.createGain(); gOn.connect(master); gOff.connect(master); gOn.gain.value = dulu ? 1 : 0; gOff.gain.value = dulu ? 0 : 1;
    var sink = ctx.createGain(); sink.gain.value = 0; sink.connect(ctx.destination);
    ['on', 'off', 'v'].forEach(function (k) { var sp = ctx.createChannelSplitter(2), a = ctx.createAnalyser(), b = ctx.createAnalyser(); a.fftSize = b.fftSize = k === 'v' ? 16384 : 32768; a.smoothingTimeConstant = b.smoothingTimeConstant = 0;
      sp.connect(a, 0); sp.connect(b, 1); a.connect(sink); b.connect(sink); an[k] = { sp: sp, L: a, R: b }; });
    td = { oL: new Float32Array(32768), oR: new Float32Array(32768), iL: new Float32Array(32768), iR: new Float32Array(32768), vL: new Float32Array(16384), vR: new Float32Array(16384) };
  }
  function stopSrc() { srcs.forEach(function (s) { try { s.stop(); } catch (e) {} s.disconnect(); }); srcs = []; }
  function start(i, at) {
    ensure(); if (ctx.state === 'suspended') ctx.resume();
    var my = ++token; box.classList.add('busy');
    return fetchSet(i).then(function (b) {
      if (my !== token) return; box.classList.remove('busy');
      var t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + XF);
      var when = t + XF + 0.01;
      srcs.forEach(function (s) { try { s.stop(when); } catch (e) {} }); var old = srcs; setTimeout(function () { old.forEach(function (s) { s.disconnect(); }); }, 200);
      cur = i; sel = i; blinkT = 0; setDigits(P[i].n); setBox(); chipState(); Lv.primed = false;
      if (!wave || wave.tr !== tr) { wave = buildWave(b[1]); wave.tr = tr; }
      srcs = []; [[b[0], gOn, an.on], [b[1], gOff, an.off], [b[2], null, an.v]].forEach(function (x) { if (!x[0]) return; var s = ctx.createBufferSource(); s.buffer = x[0]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + TRACK.L;
        if (x[1]) s.connect(x[1]); s.connect(x[2].sp); s.start(when, PAD + at); srcs.push(s); });
      if (!b[2]) { td.vL.fill(0); td.vR.fill(0); }
      master.gain.setValueAtTime(0, when); master.gain.linearRampToValueAtTime(1, when + XF);
      startAt = when; pausedAt = at; playing = true; setUi(); if (!raf) tick(performance.now());
      prefetch((i + 1) % P.length); prefetch((i + P.length - 1) % P.length);
    }, function () { if (my !== token) return; box.classList.remove('busy'); playing = false; setUi(); $('lpPName').textContent = 'Could not load the track. Try again.'; });
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function showTrack() {
    $('lpTitle').textContent = TRACK.title; $('lpBpm').textContent = TRACK.bpm.toFixed(1); $('lpTn').textContent = (tr < 9 ? '0' : '') + (tr + 1);
    var a = $('lpArtist'); if (a) a.textContent = TRACK.artist || '';
    var c = $('lpCred'); if (c) c.innerHTML = TRACK.credit ? 'Track ' + (tr + 1) + ': ' + TRACK.credit : '';
    var pl = document.querySelector('.lppl'); if (pl) [].forEach.call(pl.children, function (li, k) { li.classList.toggle('on', k === tr); var b = li.firstChild; if (b) b.setAttribute('aria-current', k === tr ? 'true' : 'false'); });
  }
  function offUrl(T, i) { return T.dir + (T.off || P[i].f + '-off.mp3'); }
  function setTrack(d) { tr = (tr + d + TRACKS.length) % TRACKS.length; TRACK = TRACKS[tr]; wave = null; Lv.primed = false;
    showTrack();
    pausedAt = 0; if (playing) start(cur, 0); else { setUi(); preWave(); } }
  function load(i) { if (playing) start(i, pos()); else { cur = i; sel = i; blinkT = 0; setDigits(P[i].n); setBox(); chipState(); if (ctx) prefetch(i); } }
  function play() { start(cur, pausedAt); }
  function pause() { pausedAt = pos(); token++; playing = false; stopSrc(); box.classList.remove('busy'); setUi(); }
  function cue() { if (playing) pause(); pausedAt = 0; setUi(); drawDeck(); }
  function toggle() {
    dulu = !dulu; setBox(); setUi(); Lv.primed = false; if (!ctx) return; var t = ctx.currentTime;
    [[gOn, dulu ? 1 : 0], [gOff, dulu ? 0 : 1]].forEach(function (g) { g[0].gain.cancelScheduledValues(t); g[0].gain.setValueAtTime(g[0].gain.value, t); g[0].gain.linearRampToValueAtTime(g[1], t + XF); });
  }
  function setUi() { chipState();
    box.classList.toggle('playing', playing); $('lpPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('lpPlay').setAttribute('aria-pressed', playing ? 'true' : 'false');
    $('lpCue').classList.toggle('at', !playing && pausedAt === 0);
    $('lpDeckB').setAttribute('aria-pressed', dulu ? 'true' : 'false'); $('lpDeckB').querySelector('b').textContent = dulu ? 'ON · DULU' : 'OFF · BYPASS';
  }

  // ---------- one loop for everything ----------
  function tick(now) {
    raf = 0;
    if (playing && an.on && now - lastCalc > 45) { lastCalc = now;
      an.on.L.getFloatTimeDomainData(td.oL); an.on.R.getFloatTimeDomainData(td.oR); an.off.L.getFloatTimeDomainData(td.iL); an.off.R.getFloatTimeDomainData(td.iR);
      if (VK(cur) > 0) { an.v.L.getFloatTimeDomainData(td.vL); an.v.R.getFloatTimeDomainData(td.vR); }
      measure(); }
    if (!playing) Lv.playing = false;
    drawDeck(); drawCurve(now); drawPics(); figs(); boxLive(now);
    if (playing || blinkT || now - lastT < 1500) raf = requestAnimationFrame(tick);
    if (playing || blinkT) lastT = now;
  }

  // ---------- wiring ----------
  buildBox();
  $('lpPlay').addEventListener('click', function () { playing ? pause() : play(); });
  $('lpCue').addEventListener('click', cue);
  $('lpDeckB').addEventListener('click', toggle);
  $('lpOver').addEventListener('click', function (e) { var r = this.getBoundingClientRect(), t = Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)) * TRACK.L; if (playing) start(cur, t); else { pausedAt = t; setUi(); drawDeck(); } });
  // bypass on the preset button itself (Alex 13 Dec): tap the playing preset again for DECK OFF, again for DULU; another preset turns DULU back on
  for (var c = 0; c < chips.length; c++) (function (k) { var em = document.createElement('em'); chips[k].appendChild(em); chips[k].addEventListener('click', function () {
    if (k === cur && playing) { toggle(); return; } if (!dulu) toggle(); load(k); if (!playing) play(); }); })(c);
  var hear = document.querySelectorAll('.ex .hear');
  for (var h = 0; h < hear.length; h++) (function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-p'); cur = sel = i; start(i, playing ? pos() : pausedAt); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); })(hear[h]);
  // the lamp on the hero (Alex 14 Dec): state for it (playing, DULU in, beat, the loaded preset), tap = play with DULU on, then DECK on/off
  window.duluDeck = { st: function () { var p = P[cur]; return { playing: playing, dulu: dulu, t: playing ? pos() : 0, bpm: TRACK.bpm, p: { n: p.n, name: p.name, era: p.era, worn: p.worn, dyn: p.dyn, warm: p.warm, hot: p.hot } }; }, tap: function (k) { if (!playing) { if (!dulu) toggle(); if (k != null) load(k); play(); } else toggle(); },
    pick: function (k) { if (!dulu) toggle(); load(k); if (!playing) play(); }, deck: function () { toggle(); }, pp: function () { if (playing) pause(); else play(); },
    info: function () { return { title: TRACK.title, len: TRACK.L || 0, cur: cur }; } };
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) pause(); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (!raf) tick(performance.now()); }).observe(box);
  // playlist under the deck, so changing track is obvious (Alex 14 Dec)
  (function () { var cdj = document.querySelector('.lp .cdj .cscr') || document.querySelector('.lp .cdj'); if (!cdj || TRACKS.length < 2 || document.querySelector('.lppl')) return;
    var ol = document.createElement('ol'); ol.className = 'lppl'; ol.setAttribute('aria-label', 'Tracks');
    TRACKS.forEach(function (T, k) { var li = document.createElement('li'), bt = document.createElement('button'); bt.type = 'button';
      var parts = T.title.split(' \u00b7 '); bt.innerHTML = '<i>' + (k < 9 ? '0' : '') + (k + 1) + '</i><span><b>' + parts[0] + '</b>' + (parts[1] ? ' \u00b7 ' + parts[1] : '') + '</span><em>' + Math.round(T.bpm) + '</em>';
      bt.addEventListener('click', function () { if (k !== tr) setTrack(k - tr); }); li.appendChild(bt); ol.appendChild(li); });
    cdj.appendChild(ol); })();
  showTrack();
  $('lpTp').addEventListener('click', function () { setTrack(-1); }); $('lpTnx').addEventListener('click', function () { setTrack(1); });
  if (TRACKS.length < 2) box.classList.add('one');
  setDigits(P[0].n); setBox(); chipState(); setUi(); tick(performance.now());
  // the overview shows before the first play: decode the original once, quietly
  function preWave() { var my = tr; fetch(offUrl(TRACK, cur)).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
    var AC = window.OfflineAudioContext || window.webkitOfflineAudioContext; var oc = new AC(2, 44100, 44100); return new Promise(function (res, rej) { var q = oc.decodeAudioData(ab, res, rej); if (q && q.then) q.then(res, rej); }); })
    .then(function (b) { if (my === tr && !wave) { wave = buildWave(b); wave.tr = tr; if (!raf) tick(performance.now()); } }).catch(function () {}); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); preWave(); } }); io.observe(box); }
})();
