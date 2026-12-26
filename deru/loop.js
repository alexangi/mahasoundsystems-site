// The DERU loop on home. A still shows first; the film comes in one piece, carries on after a stall or a drop, and only then takes the still's place.
(function () {
  var files = {}, waiting = [];
  function wait(ms) { return new Promise(function (r) { var t = setTimeout(go, ms); function go() { clearTimeout(t); var i = waiting.indexOf(go); if (i > -1) waiting.splice(i, 1); r(); } waiting.push(go); }); }
  window.addEventListener('online', function () { waiting.slice().forEach(function (g) { g(); }); });
  function pull(url, f) {
    var ac = window.AbortController ? new AbortController() : null, dog, h = {}, cut;
    var stall = new Promise(function (_, rej) { cut = function () { if (ac) ac.abort(); rej(new Error('stall')); }; });
    function feed() { clearTimeout(dog); dog = setTimeout(cut, 4500); }
    if (f.got) h.Range = 'bytes=' + f.got + '-';
    feed();
    var run = fetch(url, { headers: h, signal: ac ? ac.signal : undefined }).then(function (r) {
      if (!r.ok) { f.parts = []; f.got = 0; throw new Error(r.status); }
      if (r.status !== 206) { f.parts = []; f.got = 0; }
      var n = +r.headers.get('content-length') || 0; f.total = n ? f.got + n : 0;
      if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { f.parts.push(new Uint8Array(b)); f.got += b.byteLength; });
      var rd = r.body.getReader();
      return (function next() { return rd.read().then(function (x) { if (x.done) return; feed(); f.parts.push(x.value); f.got += x.value.length; return next(); }); })();
    }).then(function () { if (f.total && f.got < f.total) throw new Error('short'); });
    return Promise.race([run, stall]).then(function () { clearTimeout(dog); }, function (e) { clearTimeout(dog); throw e; });
  }
  function get(url) {
    var f = files[url]; if (f && f.p) return f.p;
    f = files[url] = f || { parts: [], got: 0, total: 0 };
    var tries = 0;
    function go() { var had = f.got; return pull(url, f).catch(function (e) { if (f.got > had) tries = 0; if (++tries > 6) throw e; return wait(Math.min(8000, 400 * Math.pow(2, tries - 1))).then(go); }); }
    f.p = go().then(function () { var out = new Uint8Array(f.got), o = 0; f.parts.forEach(function (p) { out.set(p, o); o += p.length; }); f.parts = [out]; f.done = 1; return out.buffer; });
    f.p.catch(function () { f.p = null; });
    return f.p.then(null);
  }
  window.CLIP = { get: get, pct: function (url) { var f = files[url]; return !f ? 0 : f.done ? 100 : f.total ? Math.min(99, Math.floor(f.got / f.total * 100)) : 0; } };
})();

(function () {
  var box = document.querySelector('.loop'); if (!box) return;
  var c = navigator.connection || {}, slow = c.saveData || /2g/.test(c.effectiveType || '');
  if (slow || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var v = box.querySelector('video'), cap = box.querySelector('.cap'), on = null, seen = false, src = matchMedia('(min-width:861px)').matches ? v.dataset.wide : v.dataset.src;
  var CUE = [[0, ''], [2.9, '<b>Listening</b> Sit down, hear every detail.'], [5.1, ''], [6.5, '<b>Party</b> Friends over, everyone dances.'], [8.6, ''], [10, '<b>Club</b> Full dance floor, the most bass.'], [12.7, '']];
  function words() { var t = v.currentTime, s = ''; CUE.forEach(function (q) { if (t >= q[0]) s = q[1]; }); if (s !== on) { on = s; if (s) cap.innerHTML = s; cap.classList.toggle('off', !s); } if (!v.paused) requestAnimationFrame(words); }
  v.addEventListener('playing', function () { box.classList.add('go1'); words(); });
  new IntersectionObserver(function (es) { var see = es[es.length - 1].isIntersecting;
    if (see && !seen) { seen = true; window.CLIP.get(src).then(function (b) { v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); if (vis) v.play().catch(function () {}); }, function () { seen = false; }); }
    vis = see; if (v.src) { if (see) v.play().catch(function () {}); else v.pause(); } }, { threshold: .25 }).observe(box);
  var vis = false;
})();
