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
const ROOT = new URL('.', import.meta.url).href, AV = '?v=3';
const Q = new URLSearchParams(location.search), EXPO = +(Q.get('expo') || 3.0), ENVK = +(Q.get('env') || 1.0), KEYK = +(Q.get('key') || 0.6), SHOP = +(Q.get('shop') || 0.22);   // bump when the baked parts change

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
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  // thin tripod legs stay clean on plain screens too: draw at least 1.5x
  renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio || 1)));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // same look as the stills: Blender renders with AgX at +1.6 stops (Alex 15 Dec "fix rendering")
  renderer.toneMapping = { agx: THREE.AgXToneMapping, aces: THREE.ACESFilmicToneMapping, neutral: THREE.NeutralToneMapping }[Q.get('tm') || 'neutral']; renderer.toneMappingExposure = EXPO;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  // the stills' studio light (window front left, fill right, top, front) as an HDR panorama from the same Blender scene
  const hdr = await new RGBELoader().loadAsync(ROOT + 'studio.hdr' + AV);
  scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); scene.environmentIntensity = ENVK;
  // the window light again, only for the shadows it casts on the floor and on the other boxes
  const key = new THREE.DirectionalLight(0xffffff, KEYK); key.position.set(-1100, 4200, 1700); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 14; key.shadow.blurSamples = 20; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2200, right: 2200, top: 2600, bottom: -800, near: 100, far: 9000 });
  scene.add(key, key.target); key.target.position.set(0, 500, -200);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), new THREE.ShadowMaterial({ opacity: SHOP }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const camera = new THREE.PerspectiveCamera(26, 1, 50, 40000);
  const tl = new THREE.TextureLoader();
  const tex = (f, srgb) => { const t = tl.load(ROOT + f + AV); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };
  // boxes carry the stills' own light (baked in Cycles through the same AgX view), so they are drawn as they are
  const baked = n => new THREE.MeshBasicMaterial({ map: tex(n + '-lit.webp', 1), toneMapped: false });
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
  const VIEW = { listen: [450, 1500, 1120, -0.04, 0.12], party: [790, 1350, 1620, -0.32, 0.14], club: [950, 2500, 2150, -0.55, 0.24] };
  const fitD = v => { const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return 1.22 * Math.max(v[2] / (2 * t), v[1] / (2 * t * camera.aspect)); };
  let vk = ['listen', 'listen'];
  let cur = places('listen'), from = cur, to = cur, t0 = 0, DUR = 1400;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function apply(k) {
    const e = ease(Math.min(1, Math.max(0, k)));
    for (const n of ['subL', 'subR', 'topL', 'topR']) {
      const a = from[n], b = to[n], p = P[n];
      const off = n.startsWith('top') ? W / 2 : 0, offz = n.startsWith('top') ? -M10_INS : 0;
      const x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e, z = a[2] + (b[2] - a[2]) * e;
      // tops lift clear first, travel, then set down (a hand moving a box)
      const lift = n.startsWith('top') && (a[0] !== b[0] || a[1] !== b[1]) ? Math.sin(Math.PI * e) * 220 : 0;
      // a turned stack turns about the middle of its sub (axis = the sub's place in the setup it turns in)
      const yw = (a[4] || 0) + ((b[4] || 0) - (a[4] || 0)) * e, S = b[4] ? to[n.replace('top', 'sub')] : from[n.replace('top', 'sub')];
      let px = x + off, pz = z + offz;
      if (yw) { const cx = S[0] + W / 2, cz = -SUBD / 2, dx = px - cx, dz = pz - cz, c = Math.cos(yw), sn = Math.sin(yw);
        px = cx + c * dx + sn * dz; pz = cz - sn * dx + c * dz; }
      p.position.set(px, y + lift, pz);
      p.rotation.order = 'YXZ'; p.rotation.y = yw;
      p.rotation.x = (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * e;   // front tips down 10 deg on the tripods
    }
    const pv = from.pole + (to.pole - from.pole) * e, tv = from.tri + (to.tri - from.tri) * e;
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
    const e = ease(Math.min(1, Math.max(0, k))), a = VIEW[vk[0]], b = VIEW[vk[1]];
    tgt.y = a[0] + (b[0] - a[0]) * e;
    if (!user) { az = a[3] + (b[3] - a[3]) * e + intro; el = a[4] + (b[4] - a[4]) * e; }
    const da = fitD(a), db = fitD(b); dist = (da + (db - da) * e) * zoomK * (opts.zoom || 1);
    camera.position.set(tgt.x + dist * Math.sin(az) * Math.cos(el), tgt.y + dist * Math.sin(el), tgt.z + dist * Math.cos(az) * Math.cos(el));
    camera.lookAt(tgt);
  }
  const cv = renderer.domElement; cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az, el }; user = true; cv.style.cursor = 'grabbing'; host.classList.add('used'); });
  addEventListener('pointerup', () => { drag = null; cv.style.cursor = 'grab'; });
  addEventListener('pointermove', e => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.006; el = Math.min(0.6, Math.max(0.02, drag.el + (e.clientY - drag.y) * 0.004)); });
  cv.addEventListener('wheel', e => { if (!host.classList.contains('used')) return; e.preventDefault(); zoomK = Math.min(1.8, Math.max(0.45, zoomK * (1 + e.deltaY * 0.001))); }, { passive: false });

  const start = performance.now();
  function loop(now) {
    if (!user) { const k = Math.min(1, (now - start) / 2600); intro = -0.30 * Math.pow(1 - k, 3); }  // turns a little as it loads, then stops
    if (vis) { apply((now - t0) / DUR); place((now - t0) / DUR); renderer.render(scene, camera); }
    requestAnimationFrame(loop);
  }
  // follow the host's size (the home strip grows as it opens) and only draw while on screen
  let vis = true;
  if (window.ResizeObserver) new ResizeObserver(frame).observe(host);
  if (window.IntersectionObserver) new IntersectionObserver(es => vis = es[es.length - 1].isIntersecting).observe(host);
  frame(); addEventListener('resize', frame); apply(1); requestAnimationFrame(loop);
  host.classList.add('ready');
  return {
    show(kind) { from = to; to = places(kind); vk = [vk[1], kind]; t0 = performance.now(); },
    reset() { az = -0.32; el = 0.16; frame(); }
  };
}
