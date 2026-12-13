/* DERU: three setups, one set of boxes (Alex 13 Dec). A carousel of three pictures that slide between each other:
   1 one top on its sub (listening), 2 tops on poles above their subs (party), 3 subs coupled, tops on tripods (club).
   Drawings: the site's own DERU top and sub (cut from deru/stack-pole.svg); positions in that drawing's units x3. */
(function () {
  const root = document.getElementById('setups'); if (!root) return;
  const SK = 0.2084, NS = 'http://www.w3.org/2000/svg';
  const TOP = { x: 1525, y: 26, w: 744, h: 720 }, SUB = { x: 1525, y: 1597, w: 970, h: 1274 };
  const POLE_X = 1897, CUP_Y = 1858, TOP_FOOT = 700, FLOOR = 2764;
  const SET = [
    { k: 'Listening', t: 'Tops on their subs', d: 'Each top sits on its sub, at seated ear height, for a studio desk or a listening session.', u: [{ s: -560, top: 978 }, { s: 560, top: 978 }], vb: '400 -500 3200 3650' },
    { k: 'Party', t: 'Tops on poles', d: 'Clear of the crowd’s heads, for bars and house parties.', u: [{ s: -600, top: 0, pole: 1 }, { s: 600, top: 0, pole: 1 }], vb: '400 -500 3200 3650' },
    { k: 'Club', t: 'Subs coupled, tops on tripods', d: 'Side by side, the subs play as one for more bass from the same boxes. For a compact club.', u: [{ s: -250.5, ts: -850, top: -120, tri: 1 }, { s: 250.5, ts: 850, top: -120, tri: 1 }], vb: '150 -620 3700 3780' }
  ];
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  function picture(S) {
    const svg = el('svg', { viewBox: S.vb, role: 'img', 'aria-label': 'DERU, ' + S.k.toLowerCase() + ': ' + S.t.toLowerCase() }), items = [];
    S.u.forEach(p => {
      const ts = p.ts === undefined ? p.s : p.ts, sy = p.s * SK, tyy = p.top + ts * SK, head = TOP_FOOT + tyy;
      items.push([p.s, 0, el('image', { href: 'deru-sub.png', x: SUB.x + p.s, y: SUB.y + sy, width: SUB.w, height: SUB.h })]);
      if (p.pole) items.push([p.s, 1, el('rect', { x: POLE_X - 27 + p.s, y: head, width: 54, height: CUP_Y + sy - head, rx: 6, fill: '#1f1e1c' })]);
      if (p.tri) {      // tripod: mast to a wide three-leg base on the floor under the top
        const mx = POLE_X + ts, fy = FLOOR + ts * SK, knee = fy - 520, g = el('g', { stroke: '#1f1e1c', 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' });
        g.appendChild(el('line', { x1: mx, y1: head + 10, x2: mx, y2: knee }));
        [[-420, 70], [430, 40], [40, -120]].forEach(f => g.appendChild(el('line', { x1: mx, y1: knee, x2: mx + f[0], y2: fy + f[1] })));
        g.appendChild(el('circle', { cx: mx, cy: knee, r: 26, fill: '#1f1e1c', stroke: 'none' }));
        items.push([ts, 1, g]);
      }
      items.push([ts, 2, el('image', { href: 'deru-top.png', x: TOP.x + ts, y: TOP.y + tyy, width: TOP.w, height: TOP.h })]);
    });
    items.sort((a, b) => (a[1] === 2) - (b[1] === 2) || a[0] - b[0] || a[1] - b[1]).forEach(i => svg.appendChild(i[2]));
    return svg;
  }
  const VB = '150 -330 3700 3490';
  SET.forEach(S => S.vb = VB);
  root.innerHTML = `<div class="ba" style="--a:31%;--b:63%">${SET.map((s, i) => `<div class="ba-l l${i}"><span class="ba-t">${s.k}</span></div>`).join('')}
    <button class="ba-h ha" type="button" role="slider" aria-label="Divider between listening and party" aria-valuemin="0" aria-valuemax="100"></button>
    <button class="ba-h hb" type="button" role="slider" aria-label="Divider between party and club" aria-valuemin="0" aria-valuemax="100"></button></div>
  <div class="su-names">${SET.map((s, i) => `<button type="button" data-i="${i}"><b>${String(i + 1).padStart(2, '0')} · ${s.k}</b><span>${s.t}. ${s.d}</span></button>`).join('')}</div><p class="su-d" aria-live="polite"></p>`;
  const ba = root.querySelector('.ba'), L = [...root.querySelectorAll('.ba-l')], H = [root.querySelector('.ha'), root.querySelector('.hb')], names = [...root.querySelectorAll('.su-names button')];
  L.forEach((l, i) => l.insertBefore(picture(SET[i]), l.firstChild));
  const FW = [57, 59, 69];   // width of each setup's drawing, % of the frame
  let A = 31, B = 63, anim = 0;
  function set(a, b) { A = Math.max(0, Math.min(100, a)); B = Math.max(A, Math.min(100, b)); ba.style.setProperty('--a', A + '%'); ba.style.setProperty('--b', B + '%');
    H[0].setAttribute('aria-valuenow', Math.round(A)); H[1].setAttribute('aria-valuenow', Math.round(B));
    const w = [A, B - A, 100 - B], k = w.indexOf(Math.max(...w)); names.forEach((n, i) => n.classList.toggle('on', i === k)); root.querySelector('.su-d').textContent = SET[k].t + '. ' + SET[k].d;
    // one scale for all three (same box size everywhere), set by the tightest open strip
    const sc = Math.max(.38, Math.min(1, ...w.map((v, i) => v > 6 ? v / FW[i] : 9)));
    L.forEach((l, i) => { l.querySelector('.ba-t').style.opacity = w[i] > (innerWidth < 600 ? 24 : 12) ? 1 : 0;
      const lo = [0, A, B][i], hi = [A, B, 100][i];
      l.querySelector('svg').style.transform = `translateX(${(lo + hi) / 2 - 50}%) scale(${sc})`; }); }
  function glide(a, b) { cancelAnimationFrame(anim); const a0 = A, b0 = B, t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700;
    const st = t => { const f = Math.min(1, (t - t0) / ms), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; set(a0 + (a - a0) * e, b0 + (b - b0) * e); if (f < 1) anim = requestAnimationFrame(st); }; anim = requestAnimationFrame(st); }
  H.forEach((h, j) => {
    h.addEventListener('pointerdown', e => { h.setPointerCapture(e.pointerId); cancelAnimationFrame(anim); const r = ba.getBoundingClientRect();
      const mv = ev => { const x = (ev.clientX - r.left) / r.width * 100; j ? set(A, Math.max(x, A)) : set(Math.min(x, B), B); };
      const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); e.preventDefault(); });
    h.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 4 : e.key === 'ArrowLeft' ? -4 : 0; if (!d) return; j ? set(A, B + d) : set(A + d, B); e.preventDefault(); });
  });
  names.forEach((n, i) => n.addEventListener('click', () => glide(...[[100, 100], [0, 100], [0, 0]][i])));
  set(A, B);
})();
