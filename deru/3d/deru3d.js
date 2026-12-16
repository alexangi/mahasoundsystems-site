// DERU in 3D (Alex 15 Dec): one set of four boxes; press Listening / Party / Club and the boxes reassemble.
// Parts are baked from the same Blender scene as the site renders (deru/render-3d/deru_web.py), so both match.
// Units: mm. three x = across, y = up, z = toward the viewer (fronts face +z).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const W = 368, SUBTOP = 609, M10_INS = 112, SUB_INS = 134.5, POLE_H = 640, GAP = 520;
const TILT = 10 * Math.PI / 180, CY = 220, TRI_TOP = 1657.4;
const ZT = TRI_TOP - 10;                     // top's feet on the tripod (cone centre 1.8 m)
const ROOT = new URL('.', import.meta.url).href, AV = '?v=13';   // bump when the baked parts change
const EXPO = 3.0, ENVK = 1.0, KEYK = 0.5, SHOP = 0.22;   // poles/tripods tone, studio light, shadow light, floor shadow

// target place of each part per setup: [x, y(up), z(depth, +toward viewer), tiltX, yaw]
// Listening (Alex 15 Dec, product-shot reference): left stack straight on, right stack turned so its left side shows.
const YAW = 32 * Math.PI / 180, SUBD = 520;
function places(kind) {
  const L = -GAP / 2 - W, R = GAP / 2;
  if (kind === 'listen') return {
    subL: [L, 0, 0], subR: [R, 0, 0, 0, YAW], topL: [L, SUBTOP, 0, 0], topR: [R, SUBTOP, 0, 0, YAW], pole: 0, tri: 0 };
  if (kind === 'party') return {
    subL: [L, 0, 0], subR: [R, 0, 0], topL: [L, SUBTOP + POLE_H, -(SUB_INS - M10_INS), 0], topR: [R, SUBTOP + POLE_H, -(SUB_INS - M10_INS), 0], pole: 1, tri: 0 };
  const tl = -W - 2 - 470 - W / 2, tr = 2 + W + 470 - W / 2;
  return { subL: [-W - 2, 0, 0], subR: [2, 0, 0], topL: [tl, ZT, -(CY - M10_INS), TILT], topR: [tr, ZT, -(CY - M10_INS), TILT], pole: 0, tri: 1 };
}

export async function mount(host, opts = {}) {
  // lite: small phones / weak GPUs (and frame capture): 1x pixels, smaller shadow map; no antialias if the GPU refuses it
  const lite = !!(window.__dlite || opts.lite);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: 'default' }); }
  catch (e) { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' }); }
  // thin tripod legs stay clean on plain screens too: draw at least 1.5x
  renderer.setPixelRatio(window.__dlite ? 1 : lite ? Math.min(1.5, devicePixelRatio || 1) : Math.min(2, Math.max(1.5, devicePixelRatio || 1)));   // __dlite: preview-clip capture in software GL
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // same look as the stills: Blender renders with AgX at +1.6 stops (Alex 15 Dec "fix rendering")
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = EXPO;   // only poles and tripods; the boxes carry their own light
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  // the stills' studio light (window front left, fill right, top, front) as an HDR panorama from the same Blender scene
  const hdr = await new RGBELoader().loadAsync(ROOT + 'studio.hdr' + AV);
  scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); scene.environmentIntensity = ENVK;
  // the window light again, only for the shadows it casts on the floor and on the other boxes
  const key = new THREE.DirectionalLight(0xffffff, KEYK); key.position.set(-1100, 4200, 1700); key.castShadow = true;
  key.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048); key.shadow.radius = 14; key.shadow.blurSamples = lite ? 8 : 20; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2200, right: 2200, top: 2600, bottom: -800, near: 100, far: 9000 });
  scene.add(key, key.target); key.target.position.set(0, 500, -200);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.ShadowMaterial({ opacity: SHOP }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const camera = new THREE.PerspectiveCamera(26, 1, 50, 40000);
  const tl = new THREE.TextureLoader();
  const tex = (f, srgb) => { const t = tl.load(ROOT + f + AV); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy()); return t; };
  // boxes carry the stills' own light (baked in Cycles through the same AgX view), so they are drawn as they are
  const baked = n => new THREE.MeshBasicMaterial({ map: tex(n + (lite ? '-lit-2k.webp' : '-lit.webp'), 1), toneMapped: false });
  const metal = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.35, metalness: 0.7 });
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const load = (f, mat) => loader.loadAsync(ROOT + f + AV).then(g => { const o = g.scene; o.traverse(m => { if (m.isMesh) { m.material = mat; m.castShadow = m.receiveShadow = true; } }); return o; });
  const [topG, subG, triG] = await Promise.all([load('top.glb', baked('top')), load('sub.glb', baked('sub')), load('tripod.glb', metal)]);

  // each part in a pivot at its insert (tilt turns about the base, where the tripod/pole holds it)
  function part(g, pivotX, pivotZ) {
    const piv = new THREE.Group(), inner = g.clone(); inner.position.set(-pivotX, 0, -pivotZ); piv.add(inner); scene.add(piv); return piv;
  }
  const P = {
    subL: part(subG, 0, 0), subR: part(subG, 0, 0),
    topL: part(topG, W / 2, -M10_INS), topR: part(topG, W / 2, -M10_INS)
  };
  // poles (party) and tripods (club)
  const poles = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 17.5, POLE_H + 110, 32), metal); m.castShadow = true; scene.add(m); return m; });
  const tris = [0, 1].map(() => { const t = triG.clone(); scene.add(t); return t; });

  // [look-at height, width, height] of each setup in mm: the camera fits it in the canvas whatever its shape
  // + camera turn and height per setup: Listening straight on, Club 3/4 from the left and a little above (Alex 15 Dec)
  const VIEW = { listen: [450, 1500, 1120, -0.04, 0.12], party: [800, 1400, 1900, -0.32, 0.14], club: [950, 2500, 2150, -0.55, 0.24] };
  const fitD = v => { const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return 1.22 * Math.max(v[2] / (2 * t), v[1] / (2 * t * camera.aspect)); };
  let vk = ['listen', 'listen'];
  // how the boxes go from one setup to the next (Alex 16 Dec: three options to choose from)
  //  glide: all four move at once, tops arc over, camera eases to the new view
  //  orbit: same moves, the camera swings round the boxes while they move and settles on the new view
  //  crew:  like people setting up: tops lifted off, subs slid into place, stands go up, tops set down (left first, then right)
  const MODES = { glide: 1400, orbit: 2300, crew: 3000 };
  let mode = MODES[opts.trans] ? opts.trans : 'glide';
  let cur = places('listen'), from = cur, to = cur, t0 = 0, DUR = MODES[mode];
  const clock = () => (window.__dclk != null ? window.__dclk : performance.now());   // __dclk: frame-by-frame capture for preview clips
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const seg = (k, a, b) => ease(Math.min(1, Math.max(0, (k - a) / (b - a))));
  const lerp = (a, b, e) => a + (b - a) * e;
  function apply(k) {
    k = Math.min(1, Math.max(0, k)); const e = ease(k), crew = mode === 'crew';
    for (const n of ['subL', 'subR', 'topL', 'topR']) {
      const a = from[n], b = to[n], p = P[n], top = n.startsWith('top'), right = n.endsWith('R');
      const off = top ? W / 2 : 0, offz = top ? -M10_INS : 0, moves = a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2] || (a[4] || 0) !== (b[4] || 0);
      let eh = e, y;
      if (crew) {
        const d = right ? 0.1 : 0;   // right side a beat after the left
        if (top) {
          eh = seg(k, 0.28 + d, 0.64 + d);
          const peak = Math.max(a[1], b[1]) + 150, up = seg(k, 0.02 + d, 0.28 + d), dn = seg(k, 0.64 + d, 0.9 + d);
          y = !moves ? a[1] : k < 0.28 + d ? lerp(a[1], peak, up) : k < 0.64 + d ? peak : lerp(peak, b[1], dn);
        } else { eh = seg(k, 0.22 + d, 0.58 + d); y = lerp(a[1], b[1], eh); }
      } else {
        y = lerp(a[1], b[1], e) + (top && moves ? Math.sin(Math.PI * e) * 220 : 0);   // tops lift clear, travel, set down
      }
      const x = lerp(a[0], b[0], eh), z = lerp(a[2], b[2], eh);
      // a turned stack turns about the middle of its sub (axis = the sub's place in the setup it turns in)
      const yw = lerp(a[4] || 0, b[4] || 0, eh), S = b[4] ? to[n.replace('top', 'sub')] : from[n.replace('top', 'sub')];
      let px = x + off, pz = z + offz;
      if (yw) { const cx = S[0] + W / 2, cz = -SUBD / 2, dx = px - cx, dz = pz - cz, c = Math.cos(yw), sn = Math.sin(yw);
        px = cx + c * dx + sn * dz; pz = cz - sn * dx + c * dz; }
      p.position.set(px, y, pz);
      p.rotation.order = 'YXZ'; p.rotation.y = yw;
      p.rotation.x = lerp(a[3] || 0, b[3] || 0, crew ? seg(k, 0.5, 0.9) : e);   // front tips down 10 deg on the tripods
    }
    // stands: in crew mode they go up after the tops are off and before the tops come down
    const sk = (f, t) => !crew ? e : t > f ? seg(k, 0.4, 0.66) : seg(k, 0.04, 0.26);
    const pv = lerp(from.pole, to.pole, sk(from.pole, to.pole)), tv = lerp(from.tri, to.tri, sk(from.tri, to.tri));
    [to.subL, to.subR].forEach((s, i) => { const m = poles[i]; m.visible = pv > 0.01;
      const h = (POLE_H + 110) * Math.max(0.01, pv); m.scale.y = Math.max(0.01, pv);
      m.position.set(s[0] + W / 2, SUBTOP - 90 + h / 2, -SUB_INS); });
    const C = places('club');
    [C.topL, C.topR].forEach((s, i) => { const t = tris[i]; t.visible = tv > 0.01;
      t.scale.set(1, Math.max(0.01, tv), 1); t.position.set(s[0] + W / 2, 0, -CY); });
  }

  // camera: framed on the whole setup; drag turns (limited), wheel / pinch zooms
  let intro = -0.30, az = -0.32, el = 0.14, dist = 5600, fit = 1, zoomK = 1, tgt = new THREE.Vector3(0, 820, -200), user = false;
  function frame() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    fit = Math.max(1, 1.35 / camera.aspect) * (opts.zoom || 1);
  }
  function place(k) {
    const a = VIEW[vk[0]], b = VIEW[vk[1]];
    // crew: widening, the camera gets there before the tops go up; closing in, it waits until they are down
    const e = mode === 'crew' ? (fitD(b) < fitD(a) ? seg(k, 0.55, 1) : seg(k, 0, 0.45)) : ease(Math.min(1, Math.max(0, k)));
    tgt.y = a[0] + (b[0] - a[0]) * e + 240 * (mode === 'crew' && vk[0] !== vk[1] ? Math.sin(Math.PI * Math.min(1, Math.max(0, k))) : 0);
    const kk = Math.min(1, Math.max(0, k)), mv = vk[0] !== vk[1], sw = mode === 'orbit' && mv ? Math.sin(Math.PI * kk) : 0, pb = mode === 'crew' && mv ? Math.sin(Math.PI * kk) : 0;
    if (!user) { az = a[3] + (b[3] - a[3]) * e + intro - 0.85 * sw; el = a[4] + (b[4] - a[4]) * e + 0.16 * sw; }
    const da = fitD(a), db = fitD(b); dist = (da + (db - da) * e) * (1 + 0.12 * sw + 0.32 * pb) * zoomK * (opts.zoom || 1);
    camera.position.set(tgt.x + dist * Math.sin(az) * Math.cos(el), tgt.y + dist * Math.sin(el), tgt.z + dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(tgt);
  }
  const cv = renderer.domElement; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az, el }; user = true; cv.style.cursor = 'grabbing'; host.classList.add('used'); });
  addEventListener('pointerup', () => { drag = null; cv.style.cursor = 'grab'; });
  addEventListener('pointermove', e => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.006; el = Math.min(0.6, Math.max(0.02, drag.el + (e.clientY - drag.y) * 0.004)); });
  cv.addEventListener('wheel', e => { if (!host.classList.contains('used')) return; e.preventDefault(); zoomK = Math.min(1.8, Math.max(0.45, zoomK * (1 + e.deltaY * 0.001))); }, { passive: false });

  // callouts that ride on the boxes (Alex 16 Dec): opts.marks = [{ el, part, at: [x, y, z] in the box's own mm, side: { listen: 'r'|'l', ... } }]
  // el gets --x/--y (the point on screen) and --len (to just past the box edge on its side); hidden while the boxes move
  const pv3 = new THREE.Vector3(), kids = {};
  function scr(part, x, y, z) { const g = kids[part] || (kids[part] = P[part].children[0]); g.updateWorldMatrix(true, false);
    pv3.set(x, y, z).applyMatrix4(g.matrixWorld).project(camera); return [(pv3.x + 1) / 2 * host.clientWidth, (1 - pv3.y) / 2 * host.clientHeight]; }
  let wasMoving = null;
  function marks(moving) {
    if (!opts.marks) return;
    if (moving !== wasMoving) { host.classList.toggle('moving', moving); wasMoving = moving; }
    for (const m of opts.marks) {
      const part = typeof m.part === 'object' ? (m.part[vk[1]] || m.part.def) : m.part;
      const side = (m.side && m.side[vk[1]]) || m.side?.def || 'r', [x, y] = scr(part, ...m.at);
      const [ex, ey] = side === 'u' ? scr(part, m.at[0], (part.startsWith('top') ? 325 : 610) + 18, m.at[2]) : scr(part, side === 'r' ? W + 14 : -14, m.at[1], m.at[2]);
      m.el.style.setProperty('--x', x.toFixed(1) + 'px'); m.el.style.setProperty('--y', y.toFixed(1) + 'px');
      m.el.style.setProperty('--len', Math.max(18, side === 'u' ? y - ey : Math.abs(ex - x)).toFixed(1) + 'px'); m.el.dataset.side = side;
    }
  }
  const start = clock();
  function loop() { const now = clock();
    if (!user) { const k = Math.min(1, (now - start) / 2600); intro = -0.30 * Math.pow(1 - k, 3); }  // turns a little as it loads, then stops
    if (vis) { apply((now - t0) / DUR); place((now - t0) / DUR); renderer.render(scene, camera); marks(now - t0 < DUR); }
    requestAnimationFrame(loop);
  }
  // follow the host's size (the home strip grows as it opens) and only draw while on screen
  let vis = true;
  if (window.ResizeObserver) new ResizeObserver(frame).observe(host);
  if (window.IntersectionObserver) new IntersectionObserver(es => vis = es[es.length - 1].isIntersecting).observe(host);
  frame(); addEventListener('resize', frame); apply(1); requestAnimationFrame(loop);
  host.classList.add('ready');
  return {
    show(kind, how) { if (how && MODES[how]) { mode = how; DUR = MODES[how]; }
      apply(1); from = to; to = places(kind); vk = [vk[1], kind]; t0 = clock(); },
    set trans(how) { if (MODES[how]) { mode = how; DUR = MODES[how]; } },
    reset() { az = -0.32; el = 0.16; frame(); }
  };
}
