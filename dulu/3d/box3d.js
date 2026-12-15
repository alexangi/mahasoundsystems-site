/* DULU, the box in 3D (Alex 15 Dec 2026: "live 3D box, camera moves"). Geometry = the Blender scene built from the site print
   (same positions as /unit.js), lighting: ambient occlusion baked in Blender, key light + soft shadows live. Lamp = /lamp.js, same law. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const HERE = new URL('./', import.meta.url).href;
const KN = { warm: [20, 136.6, 'knob11'], dyn2: [24.9, 207.6, 'knob9'], dyn1: [15.1, 271.6, 'knob9'], era: [15.1, 338.8, 'knob9'] };
const BT = { hot: [30.2, 166.6], hv2: [30.2, 233.3], sn2: [30.2, 240.6], hv1: [9.8, 297.3], sn1: [9.8, 304.6], worn: [9.8, 376.2] };
const DK = { deck1: [11.2, 404], deck2: [28.8, 404] };
const LP = { lamp1: [20, 62, 1], lamp2: [20, 32, 2] };  // lamp 1 nearer the DJ (box spec 0.3.26)
const L = 425, W = 40, BODY = 85.5;
const DA = v => -150 + 300 / 4.5 * v, WA = v => v ? -100 + v / 2 : -150, EA = [45, 75, 105, 135];
const rad = d => d * Math.PI / 180;

export async function makeBox(canvas, { phone = false, onReady } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 2 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let dirty = true;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.12;
  const cam = new THREE.PerspectiveCamera(16, 1, 5, 60000); cam.up.set(0, 0, -1);

  // light: a soft key from the far left, as on the drawing, a weak fill from the DJ's side
  const key = new THREE.DirectionalLight(0xfff4e6, 1.8); key.position.set(-220, 300, 132); key.target.position.set(20, 0, 212);
  key.castShadow = true; const sc = key.shadow.camera; Object.assign(sc, { left: -260, right: 260, top: 260, bottom: -260, near: 10, far: 900 });
  key.shadow.mapSize.set(phone ? 2048 : 4096, phone ? 2048 : 4096); key.shadow.radius = 6; key.shadow.blurSamples = 16; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.05;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xfffaf2, 0.3); fill.position.set(220, 120, 600); scene.add(fill);
  const side = new THREE.DirectionalLight(0xfffaf2, 0.45); side.position.set(520, 40, 180); side.target.position.set(20, -40, 212); scene.add(side, side.target);  // lifts the right side of the body, as on the drawing
  // floor under the box: only its shadow shows, on the page's own black
  let contact = null;
  { // a soft shadow under the box, as on the drawing (the key light's own shadow stays on the box only)
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512; const c = cv.getContext('2d'); const id = c.createImageData(128, 512), sm = (e0, e1, v) => { const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    for (let j = 0; j < 512; j++) for (let i = 0; i < 128; i++) { const dx = Math.max(0, Math.abs(i - 63.5) - 20), dy = Math.max(0, Math.abs(j - 255.5) - 212), v = 255 * (1 - sm(0, 40, Math.hypot(dx, dy))), o = (j * 128 + i) * 4; id.data[o] = id.data[o + 1] = id.data[o + 2] = v; id.data[o + 3] = 255; }
    c.putImageData(id, 0, 0);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 128 / 68, L * 512 / 452), new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: new THREE.CanvasTexture(cv), transparent: true, opacity: .6, depthWrite: false }));
    sh.rotation.order = 'YXZ'; sh.rotation.x = -Math.PI / 2; sh.position.set(W / 2 + 4, -BODY - 0.05, L / 2 + 5); scene.add(sh); contact = sh; }
  // the box's own shadow from the key light, on the floor: shows only once the box is turned (the rest view keeps its approved look)
  const cast = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.ShadowMaterial({ opacity: 0, transparent: true })); cast.rotation.x = -Math.PI / 2; cast.position.set(W / 2, -BODY - 0.1, L / 2); cast.receiveShadow = true; scene.add(cast);

  const tl = new THREE.TextureLoader(), tex = (f, srgb) => new Promise(r => tl.load(HERE + f, t => { t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); r(t); }));
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const [g, rear, ...tx] = await Promise.all([gl.loadAsync(HERE + 'dulu-box.glb'), tex('rear.webp', 1), ...[0, 1, 2].flatMap(t => [tex(`plate${t}.webp`, 1), tex(`orm${t}.webp`, 0)])]);
  rear.flipY = true; rear.needsUpdate = true;
  const root = g.scene, proto = {};
  root.traverse(o => { if (o.name) proto[o.name] = proto[o.name] || o; });
  const box = new THREE.Group(); scene.add(box);
  const take = n => { const o = proto[n]; o.removeFromParent(); return o; };
  const body = take('body'); body.traverse(m => { if (m.isMesh) { m.material = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, metalness: .5, roughness: .5 }); m.receiveShadow = true; m.castShadow = true; } }); box.add(body);
  for (let t = 0; t < 3; t++) {
    const p = take('plate' + t);
    p.traverse(m => { if (m.isMesh) { m.receiveShadow = true;
      m.material = new THREE.MeshPhysicalMaterial({ map: tx[2 * t], aoMap: tx[2 * t + 1], aoMapIntensity: 1, roughnessMap: tx[2 * t + 1], metalnessMap: tx[2 * t + 1], roughness: 1.0, metalness: .2, anisotropy: .55, anisotropyRotation: Math.PI / 2 }); } });
    box.add(p);
  }
  const mats = {}; root.traverse(o => { if (o.isMesh) { const n = o.material.name; mats[n] = o.material; } });
  const fix = (m, f) => { if (m) Object.assign(m, f); };
  fix(mats.skirt, { color: new THREE.Color(0x111113), roughness: .42, metalness: 0, envMapIntensity: 3.5 });
  fix(mats.groove, { color: new THREE.Color(0x020202), roughness: .7 });
  fix(mats.paint, { color: new THREE.Color(0xe8e4da), roughness: .55, metalness: 0 });
  fix(mats.bezel, { color: new THREE.Color(0x9a9a9e), roughness: .28, metalness: 1 });
  fix(mats.deckdot, { color: new THREE.Color(0xc9ccd2), roughness: .4 });
  const coat = m => { const p = new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: .4, metalness: 0, clearcoat: .2, clearcoatRoughness: .35, envMapIntensity: 3.5 }); p.name = m.name; return p; };
  const swap = (o, n, mk) => o.traverse(m => { if (m.isMesh && m.material.name.startsWith(n)) m.material = mk(m.material); });
  const parts = {};
  const place = (o, x, z) => { o.position.set(x, 0, z); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); box.add(o); return o; };
  for (const [n, [x, z, p]] of Object.entries(KN)) { const o = proto[p].clone(true); swap(o, 'cap', coat); parts[n] = place(o, x, z); }
  for (const [n, [x, z]] of Object.entries(BT)) { const o = proto.btn.clone(true); swap(o, 'btncap', coat);
    let led; swap(o, 'led', m => (led = new THREE.MeshPhysicalMaterial({ color: 0x2a1a0c, roughness: .2, clearcoat: 1, emissive: 0xff8a10, emissiveIntensity: 0 })));
    parts[n] = place(o, x, z); parts[n].led = led; o.traverse(m => { if (m.isMesh && m.material === led) parts[n].ledMesh = m; }); }
  for (const [n, [x, z]] of Object.entries(DK)) { const o = proto.deck.clone(true);
    let c; swap(o, 'deckcap', m => (c = new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, roughness: .3, clearcoat: .35, emissive: 0xf3f1ea, emissiveIntensity: 0 })));
    parts[n] = place(o, x, z); parts[n].led = c; }
  // the lamps: glass over a board of 69 lights painted by /lamp.js
  const lamps = [];
  for (const [n, [x, z, d]] of Object.entries(LP)) {
    const o = proto.lamp.clone(true); place(o, x, z);
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const cx = cv.getContext('2d'), ct = new THREE.CanvasTexture(cv); ct.flipY = false; ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8;
    o.traverse(m => { if (!m.isMesh) return; m.castShadow = false; if (m.material.name === 'glass' || m.material.name === 'lamp') m.receiveShadow = false;
      if (m.material.name === 'glass') { m.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, metalness: 0, transparent: true, opacity: .16, envMapIntensity: 2.2, depthWrite: false }); m.renderOrder = 2; }
      if (m.material.name === 'lamp') { m.material = new THREE.MeshBasicMaterial({ map: ct, toneMapped: false, transparent: true }); m.renderOrder = 1; } });
    const R = 11.4, p = 2 * R * .86 / 9, k = 512 / 22.8;
    const paint = rgb => { cx.clearRect(0, 0, 512, 512); cx.fillStyle = '#060607'; cx.beginPath(); cx.arc(256, 256, 11.9 * k, 0, 7); cx.fill();
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { if ((i - 4) ** 2 + (j - 4) ** 2 > 22) continue; const q = (j * 9 + i) * 3, r = rgb[q], gg = rgb[q + 1], b = rgb[q + 2], mx = Math.max(r, gg, b);
        const X = 256 + (i - 4) * p * k, Y = 256 + (j - 4) * p * k;
        if (mx < 3) cx.fillStyle = 'rgba(255,255,255,.05)'; else { const kk = 255 / mx; cx.fillStyle = `rgba(${Math.round(r * kk)},${Math.round(gg * kk)},${Math.round(b * kk)},${(.1 + .9 * mx / 255).toFixed(3)})`; }
        cx.beginPath(); cx.arc(X, Y, p * .36 * k, 0, 7); cx.fill(); }
      ct.needsUpdate = true; dirty = true; };
    paint(new Uint8Array(243));
    lamps.push({ deck: d, x, z, paint });
  }
  { // the far end: the rear plate from the specs drawing (/dulu/ #specs, "the far end, from behind"), and its eight RCA jacks in 3D (Alex 15 Dec: "missing the front panel")
    const rp = new THREE.Mesh(new THREE.PlaneGeometry(W - .3, BODY - .3), new THREE.MeshStandardMaterial({ map: rear, roughness: .55, metalness: .3 }));
    rp.rotation.y = Math.PI; rp.position.set(W / 2, -BODY / 2, -.06); rp.receiveShadow = true; box.add(rp);
    const nick = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, metalness: 1, roughness: .32 }), ins = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: .5 });
    const cyl = (r, l, m, open) => { const g = new THREE.CylinderGeometry(r, r, l, 40, 1, !!open); g.rotateX(Math.PI / 2); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; };
    for (const sy of [36.5, 49.5, 62.5, 75.5]) for (const sx of [13, 27]) {
      const j = new THREE.Group(), a = cyl(4.15, 7, nick, 1), b = cyl(3.2, 6.6, ins), c = cyl(.95, 7.6, nick), lip = new THREE.Mesh(new THREE.RingGeometry(3.2, 4.15, 40), nick);
      a.position.z = -3.5; b.position.z = -3.3; c.position.z = -3.8; lip.rotation.y = Math.PI; lip.position.z = -7; j.add(a, b, c, lip); j.position.set(W - sx, -sy, 0); box.add(j); }
  }
  { // lamp numbers "1" (nearer the DJ) and "2", printed beside each lamp (box spec 0.3.26, Alex 16 Dec), same ink and type as the panel print
    try { await document.fonts.load('40px Michroma'); } catch (e) {}
    for (const [t, xc, yb] of [['1', 30.6, 79.6], ['2', 9.4, 18.4]]) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), k = 128 / 8;   // 8 mm square
      c.fillStyle = '#ecebe5'; c.font = `${(5.5 * k).toFixed(1)}px Michroma, Archivo, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, 64, 64 + 2.06 * k);
      const tx2 = new THREE.CanvasTexture(cv); tx2.colorSpace = THREE.SRGBColorSpace; tx2.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: tx2, transparent: true, roughness: .9, metalness: .1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.rotation.x = -Math.PI / 2; m.position.set(xc, .02, yb - 2.06); m.receiveShadow = true; box.add(m); }
  }
  root.clear();

  // state, same shape as unit.js's DULU.base
  let cur = { d1: 1, d2: 1, era: 0, worn: 0, dyn1: 0, dyn2: 0, hv1: 0, hv2: 0, sn1: 0, sn2: 0, warm: 0, hot: 0, warmOk: 1, peak: 0 };
  const want = {}, now = {};
  const setState = s => { cur = { ...cur, ...s }; want.warm = WA(cur.warm); want.dyn1 = DA(cur.dyn1); want.dyn2 = DA(cur.dyn2); want.era = EA[cur.era];
    for (const n of Object.keys(BT)) want['L' + n] = cur[n] ? 1 : 0; want.Ldeck1 = cur.d1 ? 1 : 0; want.Ldeck2 = cur.d2 ? 1 : 0; dirty = true; };
  setState({});
  for (const k in want) now[k] = want[k];
  if (window.DULU_LAMP) {
    const hs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); hs.setAttribute('width', 0); hs.setAttribute('height', 0); hs.style.position = 'absolute'; document.body.appendChild(hs);
    for (const lp of lamps) { const gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); hs.appendChild(gEl); gEl.__px = lp.paint; window.DULU_LAMP.add(canvas, gEl, lp.x, lp.z, () => window.DULU_LAMP.fromBox(cur, lp.deck), lp.deck); }
  }

  // camera. A view is {t: [x,y,z] mm, d: [dx,dy,dz] from the target towards the eye, and either h: mm of box filling the frame height,
  // or px: screen pixels per mm at the target with sx, sy: where the target sits on screen (the tour's 2D framing, so its lines still land)
  let w = 0, h = 0, from = null, to = null, t0 = 0, dur = 0, onCam = null;
  const v3 = a => new THREE.Vector3(...a), UP = [0, 0, -1];
  let usr = null;  // the visitor's own view while they turn or zoom the box (Alex 15 Dec), else null
  const norm = v => { if (v.px) return v; const px = h / v.h; return { ...v, px, sx: w / 2 + (v.shift ? v.shift[0] * w : 0), sy: h / 2 + (v.shift ? v.shift[1] * h : 0) }; };
  const lerp = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  function cur3() { if (!to) return null; if (!dur) return to; const k0 = Math.min(1, (performance.now() - t0) / dur), k = k0 < .5 ? 4 * k0 ** 3 : 1 - (-2 * k0 + 2) ** 3 / 2;
    return { t: lerp(from.t, to.t, k), d: lerp(from.d, to.d, k), u: lerp(from.u || UP, to.u || UP, k), fov: (from.fov || 16) + ((to.fov || 16) - (from.fov || 16)) * k, px: Math.exp(Math.log(from.px) + (Math.log(to.px) - Math.log(from.px)) * k), sx: from.sx + (to.sx - from.sx) * k, sy: from.sy + (to.sy - from.sy) * k, done: k0 >= 1 }; }
  const setView = (v, ms) => { resize(); const nv = norm(v); if (!to || !ms) { from = to = nv; dur = 0; } else { from = usr || cur3(); to = nv; t0 = performance.now(); dur = ms; } usr = null; if (held) { held = false; sw = null; if (ms) back = { q: Qb.clone(), t0: performance.now(), T: Math.min(ms, 700) }; else pose(Qb.identity()); } dirty = true; };
  let sw = null, swA = 0;  // a short sway round the box's own axis, by itself, so it is plain it can be turned (Alex 15 Dec)
  function aim(v) { if ((v.fov || 16) !== cam.fov) { cam.fov = v.fov || 16; cam.updateProjectionMatrix(); } const T = v3(v.t), D = v3(v.d).normalize(); const dist = h / (2 * Math.tan(rad(cam.fov / 2)) * v.px);
    cam.position.copy(T).addScaledVector(D, dist); cam.up.copy(v3(v.u || UP)); cam.lookAt(T); cam.setViewOffset(w, h, w / 2 - v.sx, h / 2 - v.sy, w, h); cam.updateMatrixWorld(); }
  const P = new THREE.Vector3(), camTo = cam.clone();
  // where a point of the box lands once the camera has arrived (the page places its lines and rings there)
  const project = (x, z, y = 0) => { if (!to) return [0, 0]; camTo.copy(cam); camTo.fov = to.fov || 16; camTo.updateProjectionMatrix(); const T = v3(to.t), D = v3(to.d).normalize(), dist = h / (2 * Math.tan(rad((to.fov || 16) / 2)) * to.px);
    camTo.position.copy(T).addScaledVector(D, dist); camTo.up.set(...(to.u || UP)).normalize(); camTo.lookAt(T); camTo.setViewOffset(w, h, w / 2 - to.sx, h / 2 - to.sy, w, h); camTo.updateMatrixWorld(); P.set(x, y, z).project(camTo); return [(P.x + 1) / 2 * w, (1 - P.y) / 2 * h]; };
  // the visitor's hands (Alex 15 Dec: "play with the box and zoom on it while the samples play"):
  // turn = a trackball round the point they last zoomed on; zoom = towards the point under the finger or pointer
  const Q = new THREE.Quaternion(), A = new THREE.Vector3(), RC = new THREE.Raycaster(), NDC = new THREE.Vector2(), FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const mine = () => { if (!usr) { const v = cur3(); if (!v) return null; usr = { t: [...v.t], d: [...v.d], u: [...(v.u || UP)], px: v.px, sx: v.sx, sy: v.sy, fov: v.fov }; dur = 0; } return usr; };
  // the box turns in the visitor's hands; camera, lights and floor stay where they are, so the light and shadows change as it turns
  // (Alex 15 Dec: "when I move the unit the shadow moves with it"). It turns about its middle and rests on its lowest edge.
  const MID = new THREE.Vector3(W / 2, -BODY / 2, L / 2), Qb = new THREE.Quaternion(), CORN = []; for (const x of [0, W]) for (const y of [0, -BODY]) for (const z of [0, L]) CORN.push(new THREE.Vector3(x, y, z));
  let held = false, back = null;
  const pose = q => { box.quaternion.copy(q); box.position.set(0, 0, 0); box.updateMatrix(); const m = MID.clone().applyQuaternion(q); box.position.copy(MID).sub(m);
    box.updateMatrixWorld(true); let lo = Infinity; for (const c of CORN) lo = Math.min(lo, c.clone().applyMatrix4(box.matrixWorld).y); box.position.y += -BODY - lo;
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q).y, yaw = Math.atan2(new THREE.Vector3(0, 0, 1).applyQuaternion(q).x, new THREE.Vector3(0, 0, 1).applyQuaternion(q).z);
    contact.rotation.y = yaw; contact.material.opacity = .6 * Math.max(0, up) ** 6; cast.material.opacity = .42 * Math.min(1, (1 - Math.max(0, up)) * 6);
    contact.position.set(MID.x + box.position.x + 4, -BODY - .05, MID.z + box.position.z + 5); dirty = true; };
  const turn = (dx, dy) => { if (!to) return; held = true; back = null; aim(usr || cur3()); const U = cam.up.clone().normalize(), F = new THREE.Vector3(); cam.getWorldDirection(F); const Rt = new THREE.Vector3().crossVectors(F, U).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(U, dx * .006).multiply(new THREE.Quaternion().setFromAxisAngle(Rt, dy * .0035));
    Qb.premultiply(q); pose(Qb); if (!usr) mine(); };
  const zoomAt = (f, cx, cy) => { const v = mine(); if (!v) return; const px = Math.min(v0px() * 9, Math.max(v0px() * .7, v.px * f)); if (px === v.px) return;
    aim(v); NDC.set(cx / w * 2 - 1, 1 - cy / h * 2); RC.setFromCamera(NDC, cam);
    const hit = RC.intersectObject(box, true)[0], P2 = hit ? hit.point : RC.ray.intersectPlane(FLOOR, new THREE.Vector3());
    if (P2) { v.t = P2.toArray(); v.sx = cx; v.sy = cy; } v.px = px; dirty = true; };
  const pan = (dx, dy) => { const v = mine(); if (!v) return; v.sx += dx; v.sy += dy; dirty = true; };
  const v0px = () => (to || usr).px;
  // frame a view so the whole box fills a screen rectangle (wide screens: Alex 15 Dec "all is quite small on PC")
  const fit = (v, r, zr) => { resize(); const save = to; let q = { ...v, px: 1, sx: (r[0] + r[2]) / 2, sy: (r[1] + r[3]) / 2 };
    for (let i = 0; i < 3; i++) { to = q; const b = box2d(zr); const k = Math.min((r[2] - r[0]) / (b[2] - b[0]), (r[3] - r[1]) / (b[3] - b[1]));
      q = { ...q, px: q.px * k }; to = q; const c = box2d(zr); q.sx += (r[0] + r[2]) / 2 - (c[0] + c[2]) / 2; q.sy += (r[1] + r[3]) / 2 - (c[1] + c[3]) / 2; }
    to = save; return q; };
  const box2d = (zr) => { if (!to) return null; const xs = [], ys = []; for (const x of [0, W]) for (const z of (zr || [0, L])) for (const y of [0, -BODY]) { const [a, b] = project(x, z, y); xs.push(a); ys.push(b); }
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  function resize() { const r = canvas.getBoundingClientRect(); if (!r.width || (r.width === w && r.height === h)) return false; w = r.width; h = r.height; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true; return true; }
  let last = performance.now();
  function frame(t) {
    requestAnimationFrame(frame); resize();
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    for (const n in want) { const d = want[n] - now[n]; if (Math.abs(d) > 1e-3) { now[n] += d * (n[0] === 'L' ? 1 - Math.exp(-dt / .09) : 1 - Math.exp(-dt / .18)); dirty = true; } }
    for (const n of Object.keys(KN)) parts[n].rotation.y = -rad(now[n]);
    for (const n of Object.keys(BT)) { const v = now['L' + n]; parts[n].led.emissiveIntensity = 2.4 * v; if (parts[n].ledMesh) parts[n].ledMesh.scale.setScalar(1 + .9 * v); }
    for (const n of Object.keys(DK)) parts[n].led.emissiveIntensity = 1.25 * now['L' + n];
    if (sw && !held) { const k = (t - sw.t0) / sw.T; if (k >= 1) { sw = null; pose(Qb.identity()); } else { pose(Qb.setFromAxisAngle(new THREE.Vector3(0, 0, 1), sw.A * Math.sin(k * Math.PI * 2) * Math.sin(k * Math.PI))); } }
    if (back) { const k = Math.min(1, (t - back.t0) / back.T), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; pose(Qb.copy(back.q).slerp(new THREE.Quaternion(), e)); if (k >= 1) back = null; }
    const v = usr || cur3(), moving = !usr && !!(v && dur && !v.done);
    if (v) aim(v); if (v && dur && v.done) dur = 0;
    if (dirty || moving) { renderer.render(scene, cam); dirty = false; if (onCam && (moving || v && v.done)) onCam(!moving); }
  }
  requestAnimationFrame(frame);
  if (onReady) onReady();
  return { setState, setView, project, turn, zoomAt, pan, box2d, fit, reset(ms) { if (usr && to) setView(to, ms); if (held || !Qb.equals(new THREE.Quaternion())) { held = false; if (ms) back = { q: Qb.clone(), t0: performance.now(), T: ms }; else pose(Qb.identity()); } }, sway(A = .45, T = 2600) { sw = { t0: performance.now(), T, A }; }, get user() { return !!usr || held; }, onCamera(f) { onCam = f; }, get moving() { return !!dur; }, resize, get state() { return cur; }, renderer, scene, box };
}
