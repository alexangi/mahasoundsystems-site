// DERU setups as STILLS (Alex 16 Dec: "replace the 3D with stills, everywhere").
// Same API as the old WebGL module (deru3d-webgl.js, kept): mount(host, opts) -> { show(kind) }.
// The three pictures are Cycles renders (deru_scene.py shots ph-listen / ph-party / ph-club, PHENV=site),
// each room framed to fill the panel; picking a room fades to its picture. Callouts (opts.marks) sit on fixed points.
const ROOT = new URL('.', import.meta.url).href, AV = '?v=4';
const KINDS = ['listen', 'party', 'club'];
const IW = 2400, IH = 1800;   // picture size the points below are measured in
// callout points per picture, in picture px: mark n -> [x, y, side, end] (end = x of the box edge for r/l, y of the label for u)
// order = the page legend: 01 top slot ports, 02 coax, 03 sub woofer, 04 sub slot port (all on the left stack, labels to its left)
const PTS = {
  listen: [[762, 500, 'l', 540], [836, 612, 'l', 540], [792, 960, 'l', 540], [820, 1250, 'l', 540]],
  party:  [[802, 392, 'l', 680], [858, 530, 'l', 680], [850, 1220, 'l', 680], [860, 1414, 'l', 680]],
  club:   [[686, 318, 'l', 560], [768, 452, 'l', 560], [1150, 1200, 'l', 560], [1150, 1380, 'l', 560]]
};
export async function mount(host, opts = {}) {
  host.classList.add('stills');
  if (!document.getElementById('dstill-css')) {
    const st = document.createElement('style'); st.id = 'dstill-css';
    st.textContent = '.stills{position:relative}.stills{overflow:hidden}.stills>img.dst{position:absolute;left:0;top:0;z-index:0;max-width:none;pointer-events:none;opacity:0;transition:opacity .45s ease;user-select:none;-webkit-user-drag:none}.stills>img.dst.on{opacity:1}'
      + '@media(max-width:900px){.stills{height:auto!important;min-height:0!important;aspect-ratio:1/1;flex:none!important}}@media(max-width:860px){.h3w:has(>.stills){height:auto!important}.h3.stills{margin-top:6px!important}}.stills>.mk{z-index:1}.h3hint,.d3h{display:none!important}.stills{cursor:default!important}';
    document.head.append(st);
  }
  const imgs = {};
  for (const k of KINDS) {
    const im = new Image(); im.className = 'dst'; im.alt = ''; im.decoding = 'async'; im.draggable = false;
    host.prepend(im); imgs[k] = im;
  }
  let cur = 'listen';
  // the place is laid out first, the picture fades in when it is ready (no jump while loading)
  // the shown picture loads first, the other two after it
  const load = k => { if (!imgs[k].src) imgs[k].src = ROOT + 'still-' + k + '.webp' + AV; };
  load(cur); imgs[cur].decode().catch(() => {}).then(() => { if (!KINDS.some(k => imgs[k].classList.contains('on'))) imgs.listen.classList.add('on'); KINDS.forEach(load); });
  // where the picture sits inside the host (object-fit: contain)
  // fit each picture to its boxes so they fill the panel (Alex 17 Dec: "make the pics bigger, take the space", "take more space").
  // FB = boxes + floor shadow below them, OL = left edge of the boxes (picture px, still-*.webp at 2400x1800).
  // The side shadow may run under the label gutter; the panel bleeds to its section's edge (right; both sides on phones).
  const FB = { listen: [635, 323, 1823, 1395], party: [731, 284, 1673, 1520], club: [590, 215, 1910, 1519] };
  const OL = { listen: 635, party: 731, club: 590 };
  const labels = () => opts.marks && innerWidth >= 1060;   // page shows label text beside the boxes from 1060 px
  function bleed() { host.style.marginLeft = host.style.marginRight = '';
    const box = host.closest('.side,.hero,section'); if (!box) return;
    const B = box.getBoundingClientRect(), H = host.getBoundingClientRect(), ph = innerWidth < 900;
    host.style.marginRight = -Math.max(0, B.right - H.right) + 'px';
    if (ph) host.style.marginLeft = -Math.max(0, H.left - B.left) + 'px'; }
  function rect(k = cur) { const w = host.clientWidth, h = host.clientHeight, [l, t, r, btm] = FB[k], bw = r - l, bh = btm - t;
    const G = labels() ? 250 : 0, pad = Math.max(8, Math.min(w, h) * (innerWidth < 900 ? .05 : .025));
    const s = Math.min((w - G - 2 * pad) / bw, (h - 2 * pad) / bh);
    const x0 = G + (w - G - bw * s) / 2 - l * s, y0 = (h - bh * s) / 2 - t * s;
    return { s, x0, y0, L: x0 + OL[k] * s - 22 }; }
  function place() { for (const k of KINDS) { const r = rect(k), st = imgs[k].style;
    st.width = (IW * r.s).toFixed(1) + 'px'; st.height = (IH * r.s).toFixed(1) + 'px'; st.left = r.x0.toFixed(1) + 'px'; st.top = r.y0.toFixed(1) + 'px'; } }
  function marks() {
    if (!opts.marks) return;
    const p = PTS[cur], r = rect();
    opts.marks.forEach((m, n) => {
      const q = p[n]; m.el.style.display = q ? '' : 'none'; if (!q) return;
      const [x, y, side, end] = q, X = r.x0 + x * r.s, Y = r.y0 + y * r.s;
      m.el.style.setProperty('--x', X.toFixed(1) + 'px'); m.el.style.setProperty('--y', Y.toFixed(1) + 'px');
      m.el.style.setProperty('--len', Math.max(18, side === 'l' ? X - r.L : Math.abs((y - end) * r.s)).toFixed(1) + 'px'); m.el.dataset.side = side;
    });
  }
  let bw0 = -1; const lay = () => { if (innerWidth !== bw0) { bw0 = innerWidth; bleed(); } place(); marks(); };
  if (window.ResizeObserver) new ResizeObserver(lay).observe(host);
  addEventListener('resize', lay); lay();
  host.classList.add('ready');
  return {
    show(kind) { if (!imgs[kind] || kind === cur) return; load(kind);
      host.classList.add('moving'); cur = kind;
      // the old picture stays until the new one is ready (slow connections)
      imgs[kind].decode().catch(() => {}).then(() => { if (cur !== kind) return;
        KINDS.forEach(k => imgs[k].classList.toggle('on', k === kind));
        setTimeout(() => { if (cur !== kind) return; marks(); host.classList.remove('moving'); }, 460); }); },
    set trans(v) {}, reset() {}
  };
}
