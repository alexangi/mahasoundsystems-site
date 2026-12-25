/* The rendered box in place of the drawing, on the box page only. Same millimetres as unit.js, which stays underneath until the pictures are here.
   Seen 14 degrees from the player's side: a thing z mm high sits z * T further up. */
(function () {
  const NS = 'http://www.w3.org/2000/svg', T = Math.tan(14 * Math.PI / 180), D = window.DULU, draw0 = D.draw, V = '?v=1';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const DIAL = {warm1: [198.6, 13.5], dyn1: [266.2, 13.5], era: [385.6, 11.5]};
  const BTN = {d1: [20, 435.8, 9.8], worn: [9.9, 408.1], dub: [30.1, 408.1], hv1: [9.9, 311.3], sn1: [30.1, 311.3], hot: [9.9, 223.1], body: [30.1, 223.1]};
  // rings and lines go round what is seen: the tops of the buttons and dials sit a little higher than their holes
  const A = D.AT, up = (k, mm) => { A[k][1] -= mm; };
  ['worn', 'dub', 'heavy', 'snap', 'bite', 'body'].forEach(k => up(k, 1.4)); ['era', 'punch', 'dial'].forEach(k => up(k, 1.6)); up('on', .6);
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  // a picture that stalls or drops is asked for again; one that is only slow may still finish first
  const get = (src, ok) => { let n = 0, done = 0; const go = () => { if (done || n > 9) return; const k = n++, i = new Image(), u = src + (k ? '&r=' + k : ''); let next = 0;
      const again = d => { if (!next && !done) { next = 1; setTimeout(go, d); } }, w = setTimeout(again, 7000 + 3000 * k, 0);
      i.onload = () => { clearTimeout(w); const f = () => { if (!done) { done = 1; ok(u); } }; i.decode ? i.decode().then(f, f) : f(); };
      i.onerror = () => { clearTimeout(w); again(Math.min(8000, 700 * 2 ** k)); }; i.src = u; };
    addEventListener('online', () => { if (!done) { n = Math.min(n, 5); go(); } }); go(); };
  function hand(g, yc, R) {   // the white line on a dial, over the edge and down the grip
    const grip = el('path', {fill: '#bebdb8'}, g), edge = el('path', {fill: '#d3d2cc'}, g), top = el('path', {fill: '#deddd7'}, g); let a = null, raf = 0;
    const set = d => { a = d; const q = d * Math.PI / 180, s = Math.sin(q), c = Math.cos(q), P = (r, w, z) => (20 + r * s + w * c).toFixed(3) + ' ' + (yc - r * c + w * s - z * T).toFixed(3), quad = (r0, r1, z0, z1) => `M${P(r0, -.55, z0)}L${P(r0, .55, z0)}L${P(r1, .55, z1)}L${P(r1, -.55, z1)}Z`;
      top.setAttribute('d', quad(1.2, R - 3.3, 14.03, 14.03)); edge.setAttribute('d', quad(R - 3.3, R - 2, 14.03, 13.2)); grip.setAttribute('d', c < .5 ? quad(R - 2, R - 2, 13.2, 13.2 - 8.2 * Math.min(1, (.5 - c) / .25)) : ''); };
    return to => { if (a === null || still.matches) return set(to); if (Math.abs(to - a) < .01 && !raf) return; cancelAnimationFrame(raf); const from = a, t0 = performance.now();
      const f = t => { const u = Math.min(1, (t - t0) / 700), e = 1 - (1 - u) ** 3; set(from + (to - from) * e); raf = u < 1 ? requestAnimationFrame(f) : 0; }; raf = requestAnimationFrame(f); };
  }
  D.draw = function (svg) {
    const U = draw0.call(D, svg); if (svg.id !== 'unit') return U;
    const $ = i => svg.querySelector('#' + i), dim = $('uDim'), G = el('g', {id: 'uReal', visibility: 'hidden'}); dim.parentNode.insertBefore(G, dim);
    const pic = {x: 0, y: 0, width: 40, height: 459, preserveAspectRatio: 'none'}, df = el('defs', {}, G), cut = el('rect', {x: .12, y: .12, width: 39.76, height: 459, rx: 1.1}, el('clipPath', {id: 'rface'}, df)), face = el('image', {...pic, 'clip-path': 'url(#rface)'}, G), on = {}, hands = {};
    for (const k in BTN) { const [x, y, r] = BTN[k], w = r ? r + .6 : 5.1, c = el('clipPath', {id: 'rc' + k}, df); el('rect', {x: x - w, y: y - (r ? 12 : 8), width: 2 * w, height: r ? 22.4 : 13.4}, c); on[k] = el('g', {'clip-path': `url(#rc${k})`, opacity: 0, class: 'rlit'}, G); el('image', pic, on[k]); }
    for (const k in DIAL) hands[k] = hand(el('g', {}, G), ...DIAL[k]);
    const show = c => { for (const k in on) on[k].setAttribute('opacity', c[k] ? 1 : 0); hands.era(D.EA[c.era]); hands.dyn1(D.DA(c.dyn1)); hands.warm1(D.WA(c.warm)); };
    show(U.state);
    let have = 0; const ready = () => { if (++have < 2) return; const lamp = $('lamp1');
      [...svg.children].forEach(e => { if (!['style', 'defs', 'clipPath'].includes(e.tagName) && e !== G && e !== dim && e.id !== 'uRings') e.style.display = 'none'; });
      const w = el('g', {transform: 'translate(20 52.05) scale(1.4457) translate(-20 -32)', class: 'rlamp'}, G); w.appendChild(lamp); const c = $('uClip'); c.innerHTML = ''; el('rect', {x: -.1, y: -.1, width: 40.2, height: 459.2}, c); G.setAttribute('visibility', 'visible'); };
    get('real/face.webp' + V, u => { face.setAttribute('href', u); ready(); });
    get('real/lit.webp' + V, u => { for (const k in on) on[k].firstChild.setAttribute('href', u); ready(); });
    const apply = s => { const c = U.apply(s); show(c); return c; };
    return {apply, spot: U.spot, rings: U.rings, get state() { return U.state; }};
  };
})();
