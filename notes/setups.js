/* DERU: three setups, one set of boxes (Alex 13 Dec). Drag the slider (or tap a name) and the boxes move:
   stacked for listening, tops lifted on poles for a party, subs coupled with tops on tripods for a compact club.
   Drawings: the site's own DERU top and sub (cut from deru/stack-pole.svg), all positions in that drawing's units x3.
   ?ui=slider (default) | tabs | auto | scroll picks how the visitor moves between them. */
(function () {
  const root = document.getElementById('setups'); if (!root) return;
  const UI = new URLSearchParams(location.search).get('ui') || root.dataset.ui || 'slider';
  const SK = 0.2084, NS = 'http://www.w3.org/2000/svg';
  const TOP = { x: 1525, y: 26, w: 744, h: 720 }, SUB = { x: 1525, y: 1597, w: 970, h: 1274 };
  const POLE_X = 1897, CUP_Y = 1858, TOP_FOOT = 700, FLOOR = 2764;
  const SET = [
    { k: 'Listening', t: 'Stacked', d: 'Each top sits on its sub, at seated ear height. For a studio desk or a listening session.', s: [-700, 700], top: 978, pole: 0, tri: 0 },
    { k: 'Party', t: 'Tops on poles', d: 'The tops lift above their subs and clear the crowd’s heads. For bars and house parties.', s: [-700, 700], top: 0, pole: 1, tri: 0 },
    { k: 'Club', t: 'Subs coupled, tops on tripods', d: 'The two subs side by side play as one, for more bass from the same boxes. The tops spread wide on tripods. For a compact club.', s: [-250.5, 250.5], ts: [-1150, 1150], top: -120, pole: 0, tri: 1 }
  ];
  const lerp = (a, b, f) => a + (b - a) * f, ease = f => f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
  root.innerHTML = `<div class="su-stage"><svg viewBox="300 -420 3260 3480" role="img" aria-label="DERU in three setups"></svg></div>
  <div class="su-ctl"><input type="range" min="0" max="2" step="0.001" value="0" aria-label="Setup"><div class="su-names">${SET.map((s, i) => `<button type="button" data-i="${i}"><b>${s.k}</b><span>${s.t}</span></button>`).join('')}</div></div>
  <p class="su-say" aria-live="polite"></p>`;
  const svg = root.querySelector('svg'), rng = root.querySelector('input'), names = [...root.querySelectorAll('.su-names button')], say = root.querySelector('.su-say');
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const units = [0, 1].map(() => ({ tri: el('g', { stroke: '#1f1e1c', 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }), pole: el('rect', { width: 54, fill: '#1f1e1c', rx: 6 }), sub: el('image', { href: 'deru-sub.png', width: SUB.w, height: SUB.h }), top: el('image', { href: 'deru-top.png', width: TOP.w, height: TOP.h }) }));
  units.forEach(u => { u.tri.innerHTML = '<line class="m"/><line class="l1"/><line class="l2"/><line class="l3"/>'; });
  function pos(v) {
    const i = Math.min(1, Math.floor(v)), f = ease(v - i), A = SET[i], B = SET[i + 1];
    return [0, 1].map(n => {
      const ss = lerp(A.s[n], B.s[n], f), ts = lerp((A.ts || A.s)[n], (B.ts || B.s)[n], f), ty = lerp(A.top, B.top, f);
      return { ss, ts, ty, pole: lerp(A.pole, B.pole, f), tri: lerp(A.tri, B.tri, f) };
    });
  }
  function draw(v) {
    const P = pos(v); while (svg.firstChild) svg.removeChild(svg.firstChild);
    const order = [];
    P.forEach((p, n) => {
      const u = units[n], sx = p.ss, sy = p.ss * SK, tx = p.ts, tyy = p.ty + p.ts * SK;
      u.sub.setAttribute('x', SUB.x + sx); u.sub.setAttribute('y', SUB.y + sy);
      u.top.setAttribute('x', TOP.x + tx); u.top.setAttribute('y', TOP.y + tyy);
      // pole: from the sub's cup to the top's foot, only when the top is above its own sub
      const foot = CUP_Y + sy, head = TOP_FOOT + tyy, ph = Math.max(0, foot - head);
      u.pole.setAttribute('x', POLE_X - 27 + sx); u.pole.setAttribute('y', head); u.pole.setAttribute('height', ph); u.pole.setAttribute('opacity', (v <= 1 ? Math.min(1, 3 * p.pole) : Math.max(0, 3 * p.pole - 2)).toFixed(3));
      // tripod: mast to the floor under the top, legs open as it arrives
      const mx = POLE_X + tx, fy = FLOOR + tx * SK, o = p.tri, L = u.tri.children;
      const set = (l, a) => { for (const k in a) l.setAttribute(k, a[k]); };
      set(L[0], { x1: mx, y1: head + 10, x2: mx, y2: fy - 330 * o });
      const knee = fy - 340 * o, feet = [[-240, 40], [250, 20], [20, -70]];
      feet.forEach((ft, j) => set(L[j + 1], { x1: mx, y1: knee, x2: mx + ft[0] * o, y2: fy + ft[1] * o }));
      u.tri.setAttribute('opacity', Math.max(0, Math.min(1, o * 3 - .5)).toFixed(3));
      order.push([sx, 'sub', u.sub], [sx + .1, 'pole', u.pole], [tx - .2, 'tri', u.tri], [tx, 'top', u.top]);
    });
    // left to right, subs before what stands on them; tops last so a stacked top covers its sub's top face
    order.sort((a, b) => (a[1] === 'top') - (b[1] === 'top') || a[0] - b[0]).forEach(o => svg.appendChild(o[2]));
    const k = Math.round(v); names.forEach((b, i) => b.classList.toggle('on', i === k)); say.textContent = SET[k].d;
  }
  let cur = 0, anim = 0;
  function go(t, ms) { cancelAnimationFrame(anim); const a = cur, t0 = performance.now(); ms = ms || 900;
    const step = now => { const f = Math.min(1, (now - t0) / ms); cur = a + (t - a) * f; rng.value = cur; draw(cur); if (f < 1) anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); }
  rng.addEventListener('input', () => { cancelAnimationFrame(anim); cur = +rng.value; draw(cur); });
  rng.addEventListener('change', () => go(Math.round(cur), 350));
  names.forEach(b => b.addEventListener('click', () => go(+b.dataset.i)));
  root.classList.add('ui-' + UI);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (UI === 'auto' && !still) { let n = 0, hold = false; root.addEventListener('pointerenter', () => hold = true); root.addEventListener('pointerleave', () => hold = false); setInterval(() => { if (!hold) { n = (n + 1) % 3; go(n, 1200); } }, 3200); }
  if (UI === 'scroll') { const sec = root.closest('.su-scroll') || root; addEventListener('scroll', () => { const r = sec.getBoundingClientRect(), span = r.height - innerHeight; if (span <= 0) return; const f = Math.max(0, Math.min(1, -r.top / span)); cur = f * 2; rng.value = cur; draw(cur); }, { passive: true }); }
  draw(0);
})();
