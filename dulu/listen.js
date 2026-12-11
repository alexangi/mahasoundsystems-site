// DULU player v3 (11 Dec, Alex: "exactly like the app", "a CDJ going through the DULU box, presets like an old synth", "no bullshit").
// A CDJ-style deck plays the track; it goes through DULU (on) or straight past it (DECK OFF, bypass). Both renders play in sync from
// the 0.9.36 plugin, so switching is instant and the loudness stays the same. Every picture is measured from the sound you are hearing,
// the same way the app's LIVE page measures it (src/live.h): nothing is drawn from stored numbers.
(function () {
  var P = [
    { n: '01', f: '01-gentle-warm', name: 'Gentle warm', era: 1, worn: 0, dyn: 1.0, hv: 0, sn: 0, warm: 200, hot: 0, vk: 0.1837, hear: 'A touch of record and a little valve body. Subtle on purpose: the everyday one.' },
    { n: '02', f: '02-club-classic', name: 'Club classic', era: 2, worn: 0, dyn: 2.5, hv: 1, sn: 0, warm: 200, hot: 0, vk: 0.2104, hear: 'A more solid centre, a slightly softer top, and each kick lands with more weight.' },
    { n: '03', f: '03-80s-punch', name: '80s punch', era: 2, worn: 0, dyn: 2.7, hv: 1, sn: 1, warm: 200, hot: 0, vk: 0.2041, hear: 'Kicks land harder and sharper, with the middle era’s softer top.' },
    { n: '04', f: '04-dusty-70s', name: 'Dusty 70s', era: 3, worn: 0, dyn: 2.0, hv: 1, sn: 1, warm: 300, hot: 0, vk: 0.2953, hear: 'The narrowest stereo and the softest top, while the groove keeps punching.' },
    { n: '05', f: '05-vinyl-warm-up', name: 'Vinyl warm-up', era: 1, worn: 0, dyn: 3.5, hv: 0, sn: 0, warm: 400, hot: 0, vk: 0.3954, hear: 'A thicker low end from the valve, kicks a little forward, the stereo drawn in a touch.' },
    { n: '06', f: '06-loud-master', name: 'Lift a loud master', era: 0, worn: 0, dyn: 4.5, hv: 1, sn: 0, warm: 0, hot: 0, vk: 0, hear: 'Only the kicks move: more contrast against the bass, same loudness, same tone.' },
    { n: '07', f: '07-pure-valve', name: 'Pure valve', era: 0, worn: 0, dyn: 0, hv: 0, sn: 0, warm: 500, hot: 1, vk: 0.5073, hear: 'Only the valve: a thicker, rounder body. Stereo, top and punch stay put.' }
  ];
  var TRACK = { title: 'Groove 01 · MAHA', bpm: 111.0, L: 21.621633 };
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
    var withV = dulu && P[cur].vk > 0, vk = P[cur].vk;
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
    g.font = '9px ' + MI; g.fillStyle = cr(0.9); g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('YOUR DIGITAL TRACK', sx0 + 4, Z(0) - 3);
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
    var ye = Z(dShow[NB - 12]); g.font = '9px ' + MI; g.fillStyle = ORANGE; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(dulu ? 'DULU' : 'DECK OFF · BYPASS', sx1 - 4, ye < Z(0) - 14 || ye > Z(0) + 14 ? ye - 3 : Z(0) + 16);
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
    var y0 = rT, base = rH - 16, spH = base - y0 - 12, dT = live ? Math.max(-9, Math.min(3, Lv.topOut - Lv.topIn)) : 0; topShow += 0.6 * (dT - topShow);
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
    y0 = rH; var gx0 = bx0 + 10, gx1 = bx1 - 10, top = y0 + 26, vb = sy1 - 32, von = live && dulu && P[cur].vk > 0 && Lv.valveOn;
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
      if (!live) { t = '–'; hot = false; } else if (k === 3) { t = vtxt(dulu && P[cur].vk > 0 && Lv.valveOn ? v[3] : -200, true); hot = dulu && P[cur].vk > 0 && Lv.valveOn; }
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
      var ang = -Math.PI / 2 + 2 * Math.PI * (t / 1.8); g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + Math.cos(ang) * (Ri - 12), cy + Math.sin(ang) * (Ri - 12)); g.lineTo(cx + Math.cos(ang) * (Ri - 24), cy + Math.sin(ang) * (Ri - 24)); g.stroke(); g.lineCap = 'butt';
      g.font = '9px ' + MI; g.fillStyle = cr(0.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(playing ? 'PLAY' : 'PAUSE', cx, cy + 2); }
  }

  // ---------- the DULU box (one deck), drawn in SVG; every light and knob follows the sound or the preset ----------
  var SV = 'http://www.w3.org/2000/svg', bx = $('lpBox'), el = {};
  function mk(tag, at, par) { var e = document.createElementNS(SV, tag); for (var k in at) e.setAttribute(k, at[k]); (par || bx).appendChild(e); return e; }
  var SEG = { a: [3, 0, 18, 0], b: [21, 3, 21, 16], c: [21, 20, 21, 33], d: [3, 36, 18, 36], e: [0, 20, 0, 33], f: [0, 3, 0, 16], g: [3, 18, 18, 18] };
  var DIG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
  function knob(id, cx, cy, r, label, ticks) {
    var g = mk('g', {}); mk('circle', { cx: cx, cy: cy, r: r + 7, fill: 'none', stroke: '#2a2a2f', 'stroke-width': 1 }, g);
    ticks.forEach(function (t) { var a = (t[0] - 90) * Math.PI / 180, x1 = cx + Math.cos(a) * (r + 4), y1 = cy + Math.sin(a) * (r + 4), x2 = cx + Math.cos(a) * (r + 8), y2 = cy + Math.sin(a) * (r + 8); mk('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#8a857b', 'stroke-width': 1 }, g);
      if (t[1]) { var tx = mk('text', { x: cx + Math.cos(a) * (r + 15), y: cy + Math.sin(a) * (r + 15) + 2.5, 'class': 'bt', 'text-anchor': 'middle' }, g); tx.textContent = t[1]; tx.setAttribute('data-k', id); tx.setAttribute('data-v', t[2] == null ? '' : t[2]); } });
    var k = mk('g', { 'class': 'kn', style: 'transform-origin:' + cx + 'px ' + cy + 'px' }, g);
    mk('circle', { cx: cx, cy: cy, r: r, fill: 'url(#kg)', stroke: '#050506', 'stroke-width': 1.5 }, k); mk('circle', { cx: cx, cy: cy, r: r - 5, fill: '#141416' }, k);
    mk('line', { x1: cx, y1: cy - r + 2, x2: cx, y2: cy - r * 0.45, stroke: '#f1ede4', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, k);
    var tl = mk('text', { x: cx, y: cy + r + 24, 'class': 'bc', 'text-anchor': 'middle' }, g); tl.textContent = label; el[id] = k; }
  function led(id, x, y, label, dx) { var g = mk('g', {}); mk('circle', { cx: x, cy: y, r: 4.6, fill: '#111', stroke: '#2e2e33' }, g); el[id] = mk('circle', { cx: x, cy: y, r: 3.2, fill: '#3a2410', 'class': 'led' }, g);
    if (label) { var t = mk('text', { x: x + (dx || 9), y: y + 2.6, 'class': 'bl' }, g); t.textContent = label; } }
  function btn(id, x, y, r, label, fn) { var g = mk('g', { 'class': 'bb', tabindex: '0', role: 'button', 'aria-label': label }); mk('circle', { cx: x, cy: y, r: r + 2.5, fill: '#0a0a0b' }, g); mk('circle', { cx: x, cy: y, r: r, fill: 'url(#bg)', stroke: '#45454b', 'stroke-width': 1 }, g); el[id] = g;
    g.addEventListener('click', fn); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); return g; }
  function title(t, y) { mk('line', { x1: 12, y1: y, x2: 168, y2: y, stroke: '#3a3a40', 'stroke-width': 0.8 }); var r = mk('rect', { x: 90 - t.length * 4.1 - 6, y: y - 6, width: t.length * 8.2 + 12, height: 12, fill: '#1b1b1e' }); var tx = mk('text', { x: 90, y: y + 3.4, 'class': 'bh', 'text-anchor': 'middle' }); tx.textContent = t; }
  function buildBox() {
    var defs = mk('defs', {});
    defs.innerHTML = '<radialGradient id="kg" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#55555c"/><stop offset="1" stop-color="#1a1a1d"/></radialGradient><radialGradient id="bg" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#3c3c42"/><stop offset="1" stop-color="#18181b"/></radialGradient>' +
      '<radialGradient id="vg"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#ff7a10" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<linearGradient id="gls" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".04"/><stop offset=".8" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>';
    mk('rect', { x: 1, y: 1, width: 178, height: 598, rx: 10, fill: '#1b1b1e', stroke: '#34343a', 'stroke-width': 1.5 });
    [[10, 10], [170, 10], [10, 590], [170, 590]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 3, fill: '#2c2c31', stroke: '#111' }); });
    mk('image', { href: '/maha-mark.png', x: 74, y: 14, width: 32, height: 10, opacity: 0.8 });
    mk('image', { href: '/dulu-word.png', x: 52, y: 28, width: 76, height: 66 });
    // IN jack (the cable from the deck plugs in here) and the OUT meter
    mk('circle', { cx: 12, cy: 300, r: 6, fill: '#0b0b0c', stroke: '#8a857b', 'stroke-width': 1.2 }); var it = mk('text', { x: 12, y: 316, 'class': 'bl', 'text-anchor': 'middle' }); it.textContent = 'IN';
    el.meter = []; for (var k = 0; k < 8; k++) el.meter.push(mk('rect', { x: 164, y: 270 - k * 8, width: 7, height: 5, rx: 1, fill: '#24160a', 'class': 'mt' }));
    var ot = mk('text', { x: 167.5, y: 286, 'class': 'bl', 'text-anchor': 'middle' }); ot.textContent = 'OUT';
    // PRESET: two red digits, up, down, OK (the box's option C)
    title('PRESET', 106);
    mk('rect', { x: 18, y: 116, width: 70, height: 50, rx: 4, fill: '#120404', stroke: '#2c2c31', 'stroke-width': 1.5 });
    el.seg = []; for (var dgt = 0; dgt < 2; dgt++) { var gg = mk('g', { transform: 'translate(' + (28 + dgt * 28) + ',123) skewX(-6)', filter: 'url(#gl)' }); var segs = {};
      for (var s in SEG) { var q = SEG[s]; segs[s] = mk('line', { x1: q[0], y1: q[1], x2: q[2], y2: q[3], stroke: '#2a0806', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, gg); } el.seg.push(segs); }
    btn('up', 110, 128, 10, 'Next preset', function () { browse(1); }); mk('path', { d: 'M105 131l5-7 5 7z', fill: '#d8d2c6', 'pointer-events': 'none' });
    btn('dn', 110, 155, 10, 'Previous preset', function () { browse(-1); }); mk('path', { d: 'M105 152l5 7 5-7z', fill: '#d8d2c6', 'pointer-events': 'none' });
    btn('ok', 146, 141, 13, 'OK: load the preset', function () { load(sel); }); var okt = mk('text', { x: 146, y: 144.5, 'class': 'bk', 'text-anchor': 'middle', 'pointer-events': 'none' }); okt.textContent = 'OK';
    // the valve: its glow follows what the valve adds, measured live
    var vg = mk('g', {}); el.vglow = mk('ellipse', { cx: 90, cy: 212, rx: 34, ry: 40, fill: 'url(#vg)', opacity: 0 }, vg);
    mk('rect', { x: 72, y: 176, width: 36, height: 66, rx: 16, fill: 'url(#gls)', stroke: '#6b665d', 'stroke-width': 1 }, vg);
    mk('rect', { x: 81, y: 192, width: 18, height: 34, rx: 2, fill: 'none', stroke: '#5e5a53', 'stroke-width': 1.2 }, vg);
    el.fil = mk('line', { x1: 90, y1: 198, x2: 90, y2: 222, stroke: '#3a2410', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, vg);
    mk('rect', { x: 76, y: 242, width: 28, height: 8, rx: 2, fill: '#2a2a2f' }, vg);
    var vt = mk('text', { x: 90, y: 262, 'class': 'bl', 'text-anchor': 'middle' }); vt.textContent = 'valve tone';
    // WARMTH
    title('WARMTH', 278);
    knob('kw', 62, 312, 17, 'BLEND %', [[-135, '0', 0], [-81, '100'], [-27, '200'], [27, '300'], [81, '400'], [135, '500']]);
    led('lh', 112, 304, 'HOTTER');
    // DYNAMICS
    title('DYNAMICS', 366);
    knob('kd', 62, 400, 17, 'PEAK LIFT dB', [[-135, '0'], [-75, '1'], [-15, '2'], [45, '3'], [105, '4'], [135, '4.5', '']]);
    led('lv', 112, 384, 'HEAVIER'); led('ls', 112, 402, 'SNAPPIER'); led('ll', 112, 420, 'lift now');
    // CARTRIDGE
    title('CARTRIDGE', 456);
    knob('ke', 62, 492, 17, 'ERA', [[-90, '00s'], [-30, '90s'], [30, '80s'], [90, '70s']]);
    led('lw', 112, 486, 'WORN');
    // DECK: dark cap, small orange dot when on (as the app)
    var dk = btn('deck', 90, 556, 15, 'DECK: DULU on or bypass', toggle); el.deckDot = mk('circle', { cx: 90, cy: 556, r: 3.4, fill: '#3a2410', 'pointer-events': 'none' });
    var dt = mk('text', { x: 90, y: 583, 'class': 'bc', 'text-anchor': 'middle' }); dt.textContent = 'DECK';
    el.deckT = mk('text', { x: 122, y: 559, 'class': 'bl' }); el.deckL = mk('text', { x: 58, y: 559, 'class': 'bl', 'text-anchor': 'end' }); el.deckL.textContent = 'ON';
  }
  function setDigits(nstr, dim) { for (var d = 0; d < 2; d++) { var on = DIG[+nstr[d]]; for (var s in SEG) el.seg[d][s].setAttribute('stroke', on.indexOf(s) >= 0 && !dim ? '#ff3b2f' : '#2a0806'); } }
  function setBox() {
    var p = P[cur]; el.kw.style.transform = 'rotate(' + (-135 + 270 * p.warm / 500) + 'deg)'; el.kd.style.transform = 'rotate(' + (-135 + 270 * p.dyn / 4.5) + 'deg)'; el.ke.style.transform = 'rotate(' + [-90, -30, 30, 90][p.era] + 'deg)';
    var L = function (e, v) { e.setAttribute('fill', v ? '#ff8a10' : '#3a2410'); e.classList.toggle('lit', !!v); };
    L(el.lh, p.hot); L(el.lv, p.hv); L(el.ls, p.sn); L(el.lw, p.worn); L(el.deckDot, dulu); el.deckL.textContent = dulu ? 'ON' : 'OFF'; el.deckT.textContent = dulu ? 'DULU' : 'BYPASS';
    box.classList.toggle('byp', !dulu);
  }
  var blinkT = 0;
  function browse(dir) { sel = (sel + dir + P.length) % P.length; chipState(); if (sel === cur) { blinkT = 0; setDigits(P[cur].n); } else blinkT = performance.now(); prefetch(sel); if (!raf) tick(performance.now()); }
  function boxLive(now) {
    if (blinkT) setDigits(P[sel].n, Math.floor((now - blinkT) / 280) % 2 === 1);
    var live = on(), lvl = live && dulu && P[cur].vk > 0 ? Math.max(0, Math.min(1, (Lv.valveDb[3] + 45) / 35)) : 0; // the app's warmth meter scale
    el.vglow.setAttribute('opacity', (0.12 + 0.88 * lvl) * (live && dulu && P[cur].vk > 0 ? 1 : 0)); el.fil.setAttribute('stroke', lvl > 0.02 ? 'rgb(255,' + Math.round(120 + 80 * lvl) + ',40)' : '#3a2410');
    var lift = live && P[cur].dyn > 0 ? Math.max(0, Math.min(1, (Lv.liftNow - 0.3) / 1.5)) : 0; el.ll.setAttribute('fill', lift > 0.05 ? 'rgba(255,214,10,' + (0.35 + 0.65 * lift) + ')' : '#3a2410');
    var pk = live ? Lv.peakOut : -60; for (var k = 0; k < 8; k++) { var thr = -42 + k * 6; el.meter[k].setAttribute('fill', pk > thr ? (k === 7 ? '#ff3b2f' : k > 4 ? '#ffb020' : '#3ccf6a') : '#24160a'); }
  }

  // ---------- presets row ----------
  var chips = box.querySelectorAll('.lpres button');
  function chipState() { for (var k = 0; k < chips.length; k++) { chips[k].setAttribute('aria-pressed', k === cur ? 'true' : 'false'); chips[k].classList.toggle('sel', k === sel && sel !== cur); } $('lpHear').textContent = P[sel].hear; $('lpPName').textContent = P[sel].name + (sel !== cur ? '  ·  press OK' : ''); }

  // ---------- audio ----------
  function decode(b) { return new Promise(function (res, rej) { var q = ctx.decodeAudioData(b, res, rej); if (q && q.then) q.then(res, rej); }); }
  function fetchSet(i) {
    if (!cache[i]) cache[i] = Promise.all(['on', 'off', 'valve'].map(function (t) {
      if (t === 'valve' && !(P[i].vk > 0)) return null;
      return fetch('/dulu/audio/' + P[i].f + '-' + t + '.mp3').then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode);
    })).catch(function (e) { delete cache[i]; throw e; });
    return cache[i];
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
      if (!wave) wave = buildWave(b[1]);
      srcs = []; [[b[0], gOn, an.on], [b[1], gOff, an.off], [b[2], null, an.v]].forEach(function (x) { if (!x[0]) return; var s = ctx.createBufferSource(); s.buffer = x[0]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + TRACK.L;
        if (x[1]) s.connect(x[1]); s.connect(x[2].sp); s.start(when, PAD + at); srcs.push(s); });
      if (!b[2]) { td.vL.fill(0); td.vR.fill(0); }
      master.gain.setValueAtTime(0, when); master.gain.linearRampToValueAtTime(1, when + XF);
      startAt = when; pausedAt = at; playing = true; setUi(); if (!raf) tick(performance.now());
      prefetch((i + 1) % P.length); prefetch((i + P.length - 1) % P.length);
    }, function () { if (my !== token) return; box.classList.remove('busy'); playing = false; setUi(); $('lpPName').textContent = 'Could not load the track. Try again.'; });
  }
  function load(i) { if (playing) start(i, pos()); else { cur = i; sel = i; blinkT = 0; setDigits(P[i].n); setBox(); chipState(); if (ctx) prefetch(i); } }
  function play() { start(cur, pausedAt); }
  function pause() { pausedAt = pos(); token++; playing = false; stopSrc(); box.classList.remove('busy'); setUi(); }
  function cue() { if (playing) pause(); pausedAt = 0; setUi(); drawDeck(); }
  function toggle() {
    dulu = !dulu; setBox(); setUi(); Lv.primed = false; if (!ctx) return; var t = ctx.currentTime;
    [[gOn, dulu ? 1 : 0], [gOff, dulu ? 0 : 1]].forEach(function (g) { g[0].gain.cancelScheduledValues(t); g[0].gain.setValueAtTime(g[0].gain.value, t); g[0].gain.linearRampToValueAtTime(g[1], t + XF); });
  }
  function setUi() {
    box.classList.toggle('playing', playing); $('lpPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play'); $('lpPlay').setAttribute('aria-pressed', playing ? 'true' : 'false');
    $('lpCue').classList.toggle('at', !playing && pausedAt === 0);
    $('lpDeckB').setAttribute('aria-pressed', dulu ? 'true' : 'false'); $('lpDeckB').querySelector('b').textContent = dulu ? 'ON · DULU' : 'OFF · BYPASS';
  }

  // ---------- one loop for everything ----------
  function tick(now) {
    raf = 0;
    if (playing && an.on && now - lastCalc > 45) { lastCalc = now;
      an.on.L.getFloatTimeDomainData(td.oL); an.on.R.getFloatTimeDomainData(td.oR); an.off.L.getFloatTimeDomainData(td.iL); an.off.R.getFloatTimeDomainData(td.iR);
      if (P[cur].vk > 0) { an.v.L.getFloatTimeDomainData(td.vL); an.v.R.getFloatTimeDomainData(td.vR); }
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
  for (var c = 0; c < chips.length; c++) (function (k) { chips[k].addEventListener('click', function () { load(k); if (!playing) play(); }); })(c);
  var hear = document.querySelectorAll('.ex .hear');
  for (var h = 0; h < hear.length; h++) (function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-p'); cur = sel = i; start(i, playing ? pos() : pausedAt); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); })(hear[h]);
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) pause(); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (!raf) tick(performance.now()); }).observe(box);
  $('lpTitle').textContent = TRACK.title; $('lpBpm').textContent = TRACK.bpm.toFixed(1);
  setDigits(P[0].n); setBox(); chipState(); setUi(); tick(performance.now());
  // the overview shows before the first play: decode the original once, quietly
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); fetch('/dulu/audio/' + P[0].f + '-off.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
    var AC = window.OfflineAudioContext || window.webkitOfflineAudioContext; var oc = new AC(2, 44100, 44100); return new Promise(function (res, rej) { var q = oc.decodeAudioData(ab, res, rej); if (q && q.then) q.then(res, rej); }); }).then(function (b) { if (!wave) { wave = buildWave(b); if (!raf) tick(performance.now()); } }).catch(function () {}); } }); io.observe(box); }
})();
