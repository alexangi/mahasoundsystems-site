/* DERU: three setups, one set of boxes (Alex 13 Dec). Accordion: one setup open, the other two folded into
   narrow strips with their names written vertically. Tap a strip (or swipe / arrow keys) to open it.
   Drawings: the site's own DERU top and sub (cut from deru/stack-pole.svg); positions in that drawing's units x3.
   ?acc=a|b|c picks the strip style while Alex chooses (a plain names, b picture sliver, c record spines). */
(function () {
  const root = document.getElementById('setups'), statics = [...document.querySelectorAll('.setpic[data-i]')]; if (!root && !statics.length) return;
  const SK = 0.2084, NS = 'http://www.w3.org/2000/svg';
  const TOP = { x: 1525, y: 26, w: 744, h: 720 }, SUB = { x: 1525, y: 1597, w: 970, h: 1274 };
  const POLE_X = 1897, CUP_Y = 1858, TOP_FOOT = 700, FLOOR = 2764;
  const SET = [
    { k: 'Monitoring/Listening', t: 'Tops on their subs', d: 'Ear height, for a desk or a listening session.', u: [{ s: -560, top: 1193 }, { s: 560, top: 1193 }] },
    { k: 'Intimate party', t: 'Tops on poles', d: 'Above the crowd, for bars and house parties.', u: [{ s: -600, top: 0, pole: 1 }, { s: 600, top: 0, pole: 1 }] },
    { k: 'Compact club', t: 'Subs coupled, tops on tripods', d: 'The most bass, for a full dance floor.', u: [{ s: -250.5, ts: -1150, top: -330, tri: 1, tilt: 6 }, { s: 250.5, ts: 1150, top: -330, tri: 1, tilt: 6 }] }
  ];
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  // Tops pitched down toward the floor (Alex 14 Dec: "they only tilt 10 deg towards the floor").
  // The drawing is a parallel projection of the M10 (368 wide, 315 high, 260 deep, mm), measured on deru-top.png (372x360 px):
  // front bottom-left O, width axis U, up axis V, depth axis D. Each visible face (front, side, top) is cut out and
  // re-projected after a real 3D rotation about the box's width axis through the centre of its base (where the pole fits).
  let CLIP = 0;
  function pitched(x0, y0, deg) {
    const O = [5, 315], U = [257 / 368, 44 / 368], V = [0, -255 / 315], D = [97 / 260, -50 / 260];
    const t = deg * Math.PI / 180, ct = Math.cos(t), st = Math.sin(t);
    const pr = (a, b, c) => [O[0] + a * U[0] + b * V[0] + c * D[0], O[1] + a * U[1] + b * V[1] + c * D[1]];
    const rot = (a, b, c) => { const cc = c - 130; return [a, b * ct + cc * st, 130 + cc * ct - b * st]; };
    const aff = (P, Q) => { // affine m with m(P[i]) = Q[i], i = 0..2
      const [p0, p1, p2] = P, [q0, q1, q2] = Q, ax = p1[0] - p0[0], ay = p1[1] - p0[1], bx = p2[0] - p0[0], by = p2[1] - p0[1], det = ax * by - ay * bx;
      const ux = q1[0] - q0[0], uy = q1[1] - q0[1], vx = q2[0] - q0[0], vy = q2[1] - q0[1];
      const A = (ux * by - vx * ay) / det, C = (vx * ax - ux * bx) / det, B = (uy * by - vy * ay) / det, Dd = (vy * ax - uy * bx) / det;
      return [A, B, C, Dd, q0[0] - A * p0[0] - C * p0[1], q0[1] - B * p0[0] - Dd * p0[1]]; };
    const F = [ // corners of each face (3D), drawn back to front
      [[368, 0, 0], [368, 315, 0], [368, 315, 260], [368, 0, 260]],
      [[0, 315, 0], [368, 315, 0], [368, 315, 260], [0, 315, 260]],
      [[0, 0, 0], [368, 0, 0], [368, 315, 0], [0, 315, 0]]];
    const g = el('g', { transform: `translate(${x0} ${y0}) scale(2)` });
    F.forEach(f => {
      const P = f.map(x => pr(...x)), Q = f.map(x => pr(...rot(...x))), m = aff(P, Q), id = 'dtc' + (++CLIP);
      const cx = P.reduce((s, p) => s + p[0], 0) / 4, cy = P.reduce((s, p) => s + p[1], 0) / 4;
      const poly = P.map(p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return (p[0] + dx / l * 3).toFixed(1) + ',' + (p[1] + dy / l * 3).toFixed(1); }).join(' ');
      const cp = el('clipPath', { id }); cp.appendChild(el('polygon', { points: poly }));
      const fg = el('g', { transform: `matrix(${m.map(v => v.toFixed(5)).join(' ')})` }), inner = el('g', { 'clip-path': `url(#${id})` });
      inner.appendChild(cp); inner.appendChild(el('image', { href: '/notes/deru-top.png', x: 0, y: 0, width: 372, height: 360 }));
      fg.appendChild(inner); g.appendChild(fg);
    });
    return g;
  }
  function picture(S) {
    const items = [], bb = [1e9, 1e9, -1e9, -1e9], grow = (x0, y0, x1, y1) => { bb[0] = Math.min(bb[0], x0); bb[1] = Math.min(bb[1], y0); bb[2] = Math.max(bb[2], x1); bb[3] = Math.max(bb[3], y1); };
    S.u.forEach(p => {
      const ts = p.ts === undefined ? p.s : p.ts, sy = p.s * SK, tyy = p.top + ts * SK, head = TOP_FOOT + tyy;
      items.push([p.s, 0, el('image', { href: '/notes/deru-sub.png', x: SUB.x + p.s, y: SUB.y + sy, width: SUB.w, height: SUB.h })]); grow(SUB.x + p.s, SUB.y + sy, SUB.x + p.s + SUB.w, SUB.y + sy + SUB.h);
      if (p.pole) items.push([p.s, 1, el('rect', { x: POLE_X - 27 + p.s, y: head, width: 54, height: CUP_Y + sy - head, rx: 6, fill: '#1f1e1c' })]);
      if (p.tri) {
        const mx = POLE_X + ts, fy = FLOOR + ts * SK, knee = fy - 520, g = el('g', { stroke: '#1f1e1c', 'stroke-width': 30, 'stroke-linecap': 'round', fill: 'none' });
        g.appendChild(el('line', { x1: mx, y1: head + 10, x2: mx, y2: knee }));
        [[-420, 70], [430, 40], [40, -120]].forEach(f => { g.appendChild(el('line', { x1: mx, y1: knee, x2: mx + f[0], y2: fy + f[1] })); grow(mx + f[0], fy + f[1], mx + f[0], fy + f[1]); });
        g.appendChild(el('circle', { cx: mx, cy: knee, r: 26, fill: '#1f1e1c', stroke: 'none' }));
        items.push([ts, 1, g]);
      }
      { const im = el('image', { href: '/notes/deru-top.png', x: TOP.x + ts, y: TOP.y + tyy, width: TOP.w, height: TOP.h });
        if (p.tilt) items.push([ts, 2, pitched(TOP.x + ts, TOP.y + tyy, p.tilt)]); else items.push([ts, 2, im]); } grow(TOP.x + ts, TOP.y + tyy, TOP.x + ts + TOP.w, TOP.y + tyy + TOP.h);
    });
    items.sort((a, b) => (a[1] === 2) - (b[1] === 2) || a[0] - b[0] || a[1] - b[1]);
    return { items, bb };
  }
  const P = SET.map(picture);
  // static pictures (DERU rooms section: one drawing per room card, Alex 14 Dec)
  statics.forEach(box => { const i = +box.dataset.i, b = picture(SET[i]).bb, it = picture(SET[i]).items, pad = 40;
    const s = el('svg', { viewBox: `${b[0] - pad} ${b[1] - pad} ${b[2] - b[0] + 2 * pad} ${b[3] - b[1] + 2 * pad}`, role: 'img', 'aria-label': 'DERU, ' + SET[i].k.toLowerCase() + ': ' + SET[i].t.toLowerCase(), preserveAspectRatio: 'xMidYMax meet' });
    it.forEach(x => s.appendChild(x[2])); box.appendChild(s); });
  if (!root) return;
  // one frame size for all three, so the boxes are the same size whichever setup is open
  const FLOOR_Y = Math.max(...P.map(p => p.bb[3])) + 30, TOP_Y = Math.min(...P.map(p => p.bb[1])) - 30;
  const FW = Math.max(...P.map(p => p.bb[2] - p.bb[0])) + 60, FH = FLOOR_Y - TOP_Y;
  // layout v2 (Alex 14 Dec: "too big of a space, too small a drawing"): open panel sized to the drawing's shape,
  // narrow closed strips, setup name and line inside the open panel (no caption under it)
  if (!document.getElementById('accv2')) { const st = document.createElement('style'); st.id = 'accv2'; st.textContent = `
.acc.v2{height:auto}
.acc.v2 .acc-p{flex:0 0 120px!important}.acc.v2 .acc-p.on{flex:1 1 auto!important}
.acc.v2 .acc-b svg{bottom:0;top:auto;height:calc(100% - 110px)}
.acc.v2 .acc-t{position:absolute;left:22px;top:22px;z-index:1;max-width:46%;pointer-events:none;opacity:0;transition:opacity .3s .25s}
.acc.v2 .acc-p.on .acc-t{opacity:1}
.acc.v2 .acc-p.on .acc-k{visibility:hidden}
.acc.v2 .acc-p:not(.on) .acc-b svg{left:0!important;width:100%!important;transform:none!important}
.acc.v2 .acc-t b{display:block;font:900 clamp(22px,2.2vw,36px)/1 Archivo,sans-serif;font-stretch:115%;letter-spacing:-.02em;color:#1e1d1b}
.acc.v2 .acc-t span{display:block;margin-top:8px;font:400 14px/1.4 'IBM Plex Mono',ui-monospace,monospace;color:#9a4a1f}
.acc.v2 .acc-t i{display:block;margin-top:4px;font:400 15px/1.45 inherit;font-style:normal;color:#1e1d1bcc}
.acc.v2+.acc-cap{display:none}
.acc.v2 .acc-p.on .acc-s{display:none}.acc.v2 .acc-p.on .acc-b svg{left:0;width:100%}
.acc.v2.fill .acc-p{flex:0 0 84px!important}.acc.v2.fill .acc-t{left:18px;top:14px;max-width:calc(100% - 36px)}.acc.v2.fill .acc-t b{font-size:clamp(20px,1.7vw,28px)}.acc.v2.fill .acc-t i{font-size:13px}.acc.v2.fill .acc-p.on{flex:1 1 auto!important}
.acc.v2 .acc-t .dsp{font-style:normal;display:inline-block;padding:1px 6px;margin-right:6px;border:1px solid currentColor;border-radius:3px;font-weight:600}
@media(max-width:600px){.acc.v2 .acc-b svg{height:calc(100% - 124px)}.acc.v2 .acc-p{flex:0 0 36px!important}.acc.v2 .acc-t{left:12px;top:12px;max-width:calc(100% - 24px)}.acc.v2 .acc-t b{font-size:20px}.acc.v2 .acc-t span{font-size:11.5px;margin-top:4px}.acc.v2 .acc-t i{font-size:13px}}`; document.head.appendChild(st); }
  const style = (new URLSearchParams(location.search).get('acc') || 'c').toLowerCase();
  root.innerHTML = `<div class="acc v2 s${style}" role="tablist" aria-label="DERU setups">${SET.map((s, i) => `
    <div class="acc-p" data-i="${i}">
      <button class="acc-s" type="button" role="tab" aria-controls="acc${i}"><span class="acc-n">${String(i + 1).padStart(2, '0')}</span><span class="acc-k">${s.k}</span></button>
      <div class="acc-b" id="acc${i}" role="tabpanel"><div class="acc-t"><b>${s.k.replace('/', '/<wbr>')}</b><span><em class="dsp">DSP ${i + 1}</em> ${s.t}</span><i>${s.d}</i></div></div>
    </div>`).join('')}</div>
    <p class="acc-cap"><b></b> <span></span></p>`;
  const panels = [...root.querySelectorAll('.acc-p')], cap = root.querySelector('.acc-cap');
  panels.forEach((p, i) => {
    const b = P[i].bb, cx = (b[0] + b[2]) / 2;
    // each setup fills its panel (Alex 14 Dec: "could be much bigger"): frame = this setup's own box, same shape as the panel,
    // floor at the bottom; the left of the frame keeps room for the name
    const svg = el('svg', { viewBox: `${b[0]} ${b[1]} ${b[2] - b[0]} ${b[3] - b[1]}`, role: 'img', 'aria-label': 'DERU, ' + SET[i].k.toLowerCase() + ': ' + SET[i].t.toLowerCase(), preserveAspectRatio: 'xMidYMax meet' });
    P[i].items.forEach(it => svg.appendChild(it[2]));
    p.querySelector('.acc-b').appendChild(svg);
    p.querySelector('.acc-s').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open(i); });
  });
  let cur = -1;
  function open(i) {
    cur = (i + 3) % 3;
    panels.forEach((p, j) => { p.querySelector('svg').setAttribute('preserveAspectRatio', j === cur ? 'xMidYMax meet' : 'xMidYMax slice'); p.classList.toggle('on', j === cur); p.querySelector('.acc-s').setAttribute('aria-selected', j === cur); p.querySelector('.acc-s').tabIndex = j === cur ? 0 : -1; });
    cap.querySelector('b').textContent = SET[cur].k + ': ' + SET[cur].t + '.'; cap.querySelector('span').textContent = SET[cur].d;
  }
  root.querySelector('.acc').addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; open(cur + d); panels[cur].querySelector('.acc-s').focus(); e.preventDefault(); });
  let x0 = null; const acc = root.querySelector('.acc');
  acc.addEventListener('pointerdown', e => x0 = e.clientX);
  acc.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) open(cur + (dx < 0 ? 1 : -1)); });
  // size the row so the open panel has the drawing's own shape (+ room for the name above on phones)
  function size() {
    const W = acc.clientWidth, cs = getComputedStyle(panels[0]), strip = 0, gap = parseFloat(getComputedStyle(acc).columnGap) || 6;
    const closed = innerWidth <= 600 ? 36 : root.dataset.fill ? 84 : 120, w = W - 2 * (closed + gap) - strip, top = innerWidth <= 600 ? 124 : root.dataset.fill ? 118 : 104;
    panels.forEach(p => p.querySelector('svg').style.height = 'calc(100% - ' + top + 'px)');
    const H = root.dataset.fill ? root.clientHeight : Math.round(Math.max(280, Math.min(innerHeight * .74, w * FH / FW + top)));
    acc.style.height = H + 'px'; acc.classList.toggle('fill', !!root.dataset.fill);
    // each setup fills the open panel's real shape, floor at the bottom, never cropped
    const asp = w / (H - top), shift = 0;
    panels.forEach((p, i) => { const b = P[i].bb, bw = b[2] - b[0] + 36, bh = b[3] - b[1] + 34, fw = Math.max(bw, bh * asp) / (1 - shift), fh = fw / asp, cx = (b[0] + b[2]) / 2;
      p.querySelector('svg').setAttribute('viewBox', `${(cx - fw / 2 + fw * shift / 2).toFixed(1)} ${(b[3] + 20 - fh).toFixed(1)} ${fw.toFixed(1)} ${fh.toFixed(1)}`); });
  }
  size(); addEventListener('resize', size);
  open(0);
  // first view: peek at setup 2, then back to 1, so people see it changes (Alex 14 Dec)
  let touched = false; acc.addEventListener('pointerdown', () => touched = true); acc.addEventListener('keydown', () => touched = true);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
      setTimeout(() => { if (touched) return; open(1); setTimeout(() => { if (!touched) open(0); }, 1800); }, 2000); }, { threshold: .6 });
    io.observe(acc);
  }
})();
