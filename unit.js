/* LAMP VERSION (Alex 14 Dec 2026): valves, guard rails and the meter/warm/peak lights removed by tools-dec14/lamp-unit.py; needs /lamp.js loaded first.
   Panel lettering = box spec 0.3.6 section 8 (Alex, 10 Dec). Generated from the box thread's tools (box/panel-lettering/tools: unit2.js + print.js, jobs-pick.json); keep identical to the box. */
window.OPT = {"ti": 3.8, "lg": 2.67, "cap": 2.67, "sc": 2.0, "key": 1.9, "li": 2.67, "dk": 2.4, "sm": 2.2, "bold": 0.015, "lw": 0.2, "capBold": 0.06, "plus": 1, "dx": 0, "half": 1, "fit": 1, "colx": 9.8, "ex": 6.6, "logo": 14.5, "iny": 392.2};
// The panel print, parameterised by window.OPT (sizes are font sizes in mm; Michroma cap height = 0.75 x size)
window.PRINT = function ({T, scale, led, btn, deck, pt, f, EA, DL, WL, INK}) {
  const P = window.OPT, k = P.stretch || 1, few = !!P.few;
  const W = {CARTRIDGE: 8.38, DYNAMICS: 8.08, WARMTH: 7.08};
  const hw = t => W[t] * P.ti / 2 + 1.3;           // half the gap the title needs in the path line
  const base = (y, size) => y + size * .375 * k;    // baseline that centres caps on y
  let s = `<g fill="none" stroke="${P.lineInk || INK}" stroke-width="${P.lw || .32}" stroke-linejoin="round">`;
  const c = hw('CARTRIDGE'), d = hw('DYNAMICS'), w = hw('WARMTH');
  s += `<path d="M11.2 397.6V394.6H38.6V387.6" marker-end="url(#uArr)"/><path d="M28.8 397.6V394.6"/><path d="M38.6 388V384.5H${f(20 + c)}"/>`;
  s += `<path d="M${f(20 - c)} 384.5H1.4V322.5" marker-end="url(#uArr)"/><path d="M1.4 323V312.9H${f(20 - d)}"/>`;
  s += `<path d="M${f(20 + d)} 312.9H38.6V304.5" marker-end="url(#uArr)"/><path d="M38.6 305V174.7H${f(20 + w)}"/>`;
  // up the middle between the warm and peak lights, through both valves and out at the top: no line runs under a guard rail (Alex, 14 Dec)
  s += `<path d="M${f(20 - w)} 174.7H1.4V89.5Q1.4 87 3.9 87H17.5Q20 87 20 84.5V76.2" marker-end="url(#uArr)"/><path d="M20 49V45.3" marker-end="url(#uArr)"/><path d="M1.4 376.6V376.1" marker-end="url(#uArr)"/><path d="M38.6 249.7V249.2" marker-end="url(#uArr)"/><path d="M38.6 184.8V184.3" marker-end="url(#uArr)"/><path d="M1.4 166.8V166.3" marker-end="url(#uArr)"/>`;
  s += `<path d="M20 18.2V8.6" marker-end="url(#uArr)"/></g>`;
  s += `<g font-family="Michroma,Archivo,sans-serif" fill="currentColor" color="${INK}">`;
  s += T(20, base(384.5, P.ti), 'CARTRIDGE', 'ti', {c: 'ti'}) + T(20, base(312.9, P.ti), 'DYNAMICS', 'ti', {c: 'ti'}) + T(20, base(174.7, P.ti), 'WARMTH', 'ti', {c: 'ti'});
  s += T(20, base(P.iny || 397.6, P.sm), 'IN', 'sm', {ls: .2, c: 'mi'}) + T(20, base(4.9, P.sm), 'OUT', 'sm', {ls: .2, c: 'mi'});
  s += `<path id="vin1" d="M11.63 43.96A14.6 14.6 0 0 1 11.63 20.04" fill="none" stroke="none"/><text font-size="1.9" letter-spacing=".28" class="mi"><textPath href="#vin1" startOffset="50%" text-anchor="middle">VALVE INSIDE</textPath></text><path id="vin2" d="M11.63 73.96A14.6 14.6 0 0 1 11.63 50.04" fill="none" stroke="none"/><text font-size="1.9" letter-spacing=".28" class="mi"><textPath href="#vin2" startOffset="50%" text-anchor="middle">VALVE INSIDE</textPath></text>`;
  s += deck('deck1', 11.2, 404, 1) + deck('deck2', 28.8, 404, 2);
  // CARTRIDGE
  s += scale(15.1, 338.8, 9, EA.map(a => [a, '', 1]));
  s += ['00s', '90s', '80s', '70s'].map((e, i) => { const [ex2, ey2] = pt(15.1, 338.8, 12.9, EA[i]); const E = P.era || 1; return `<image href="/era-${e}.png" x="${f(ex2)}" y="${f(ey2 - 1.6 * E + (i - 1.5) * .35 * E)}" width="${f(6.3 * E)}" height="${f(3.2 * E)}" preserveAspectRatio="none"/>`; }).join('');
  if (few) s += T(3.2, base(357.5, P.lg), 'ERA', 'lg', {a: 'start', ls: .2});
  else {
    s += T(P.ex || 3.2, base(354.4, P.lg), 'ERA', 'lg', {a: 'start', ls: .2});
    const sp = Math.max(3.15, P.key * .75 * k + 1.3);
    s += ['00s = clean', '90s = dulu', '80s = dulu-dulu', '70s = dulu-dulu-dulu'].map((e, i) => T(P.ex || 3.2, base(357.4 + P.key * .4 + i * sp, P.key), e, 'key', {a: 'start', c: 'mi'})).join('');
  }
  s += btn('worn', 9.8, 376.2, 'WORN');
  // DYNAMICS
  const cap = few ? 'PEAK LIFT dB' : 'PEAK LIFT, dB';
  s += scale(15.1 + (P.dx || 0), 271.6, 9, DL) + T(20, base(289.1, P.cap), cap, 'cap', {ls: .1});
  s += T(30.6, 257.7, '1', 7.7, {c: 'ti'});
  s += T(30.6, 79.6, '1', 5.5, {c: 'ti'}) + T(9.4, 18.4, '2', 5.5, {c: 'ti'});  // lamp numbers, 1 nearer the DJ (box spec 0.3.26, Alex 16 Dec)
  s += btn('hv1', P.colx || 9.5, 297.3, 'HEAVIER') + btn('sn1', P.colx || 9.5, 304.6, 'SNAPPIER');
  if (P.copy) {
    s += T(30.6, 193.3, '2', 7.7, {c: 'ti'}) + scale(17.1, 207.6, 9, DL) + T(20, base(225.1, P.cap), cap, 'cap', {ls: .1});
    s += btn('hv2', 9.5, 233.3, 'HEAVIER') + btn('sn2', 9.5, 240.6, 'SNAPPIER');
  } else {
    s += T(P.colx ? 9.4 : 9.6, 193.3, '2', 7.7, {c: 'ti'}) + scale(24.9 - (P.dx || 0), 207.6, 9, P.fit ? DL.map(m => m[1] === '+3.5' ? [m[0], '', 1] : m) : DL) + T(20, base(225.1, P.cap), cap, 'cap', {ls: .1});
    s += btn('hv2', P.colx ? 40 - P.colx : 30.5, 233.3, 'HEAVIER', 'l') + btn('sn2', P.colx ? 40 - P.colx : 30.5, 240.6, 'SNAPPIER', 'l');
  }
  // WARMTH
  s += scale(20, 136.6, 11, WL);
  const [o1x, o1y] = pt(20, 136.6, 12.6, -150), [o2x, o2y] = pt(20, 136.6, 12.6, -100);
  s += `<path d="M${f(o1x)} ${f(o1y)}A12.6 12.6 0 0 1 ${f(o2x)} ${f(o2y)}" fill="none" stroke="${INK}" class="mi" stroke-width=".22"/>`;
  if (few) s += T(20, base(157.1, P.cap), 'BLEND %', 'cap', {ls: .15});
  else s += T(20, base(154.5, P.cap), 'VALVE TONE', 'cap', {ls: .15}) + T(20, base(154.5 + P.cap * .75 * k + 1.2, P.cap), 'BLEND, %', 'cap', {ls: .15});
  s += btn('hot', P.colx ? 40 - P.colx : 30.5, 166.6, 'HOTTER', 'l');
  { const L = P.logo || 12.3, cy = 103.6; s += `<image href="/dulu-word.png" x="${f(20 - L / 2)}" y="${f(cy - L / 2)}" width="${L}" height="${L}" preserveAspectRatio="none"/>`; }
  return s + `</g>`;
};
/* DULU, the 425 x 40 mm strip, drawn standing up from the build spec (0.3.3).
   Units are millimetres. x runs across the 40 mm top plate (0 = left edge), y along its 425 mm
   (0 = the far end with the valves, 425 = the DJ's end with the DECK buttons). Height above the
   plate is drawn as a small shift up and to the left, so the body shows its right side and its
   DJ end, and the valves, knobs and guard rails stand up off the panel. */
(function () {
  const KX = .068, KY = .084;            // how far a millimetre of height shifts the drawing
  const SX = .32, SY = .40;            // how far a millimetre of height throws a shadow
  const BODY = 85.5, W = 40, L = 425;  // body below the top plate, plate width and length
  const INK = '#ecebe5';
  const f = n => (+n).toFixed(2);
  const up = (x, y, z) => [x - KX * z, y - KY * z];
  const pt = (x, y, r, a) => [x + r * Math.sin(a * Math.PI / 180), y - r * Math.cos(a * Math.PI / 180)];
  const T = (x, y, s, size, o) => {
    o = o || {}; const P = window.OPT || {}, k = P.stretch || 1, cls = o.c || 'lg';
    const key = typeof size === 'string' ? size : '';
    if (key) size = (P[key] || 1.75);
    const sw = ((key === 'cap' && P.capBold) || P.bold || 0) * size;
    return `<text class="${cls}" transform="translate(${f(x)} ${f(y)}) scale(1 ${k})" x="0" y="0" font-size="${f(size)}" text-anchor="${o.a || 'middle'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.tl ? ` textLength="${o.tl}" lengthAdjust="spacingAndGlyphs"` : ''}${sw ? ` stroke="currentColor" stroke-width="${f(sw)}" paint-order="stroke"` : ''}${o.x || ''}>${s}</text>`;
  };
  // a cylinder standing on (x, y), radius r, height h, seen from above: the hull of its foot and its top
  const hull = (x, y, r, h) => {
    const [tx, ty] = up(x, y, h), dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1, nx = -dy / d * r, ny = dx / d * r;
    return `M${f(x + nx)} ${f(y + ny)}L${f(tx + nx)} ${f(ty + ny)}A${r} ${r} 0 0 0 ${f(tx - nx)} ${f(ty - ny)}L${f(x - nx)} ${f(y - ny)}A${r} ${r} 0 0 0 ${f(x + nx)} ${f(y + ny)}Z`;
  };
  const shadowOf = (x, y, r, h, o) => `<circle cx="${f(x + SX * h * .55)}" cy="${f(y + SY * h * .55)}" r="${f(r * 1.08)}" fill="#000" opacity="${o || .55}" filter="url(#uBlur)"/>`;
  const glow = (x, y, r, g, cls) => `<circle class="glow${cls ? ' ' + cls : ''}" cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${g})"/>`;

  // DYNAMICS: 0 to 4.5 dB over 300 degrees; WARMTH: off, then 100 to 500 %; ERA: four clicks
  const DA = v => -150 + 300 / 4.5 * v;
  const WA = v => v ? -100 + v / 2 : -150;
  const EA = [45, 75, 105, 135];
  const PL = (window.OPT || {}).plus ? '+' : '';
  const DL = [0, 1, 2, 3, 4].map(v => [DA(v), (v ? PL : '') + v, 1]).concat([[150, PL + '4.5', 1]]);
  for (let v = .5; v < 3; v += 1) DL.push([DA(v), '', 0]);
  for (let v = 3.1; v < 4.5; v += .1) if (Math.abs(v - 4) > .05) { const h = (window.OPT || {}).half && Math.abs(v - 3.5) < .05; DL.push([DA(v), h && (window.OPT || {}).half == 1 ? PL + '3.5' : '', h ? 1 : 0]); }
  const WL = [[WA(0), '0', 1]];
  for (let v = 100; v <= 500; v += 20) WL.push([WA(v), v % 100 ? '' : String(v), v % 100 ? 0 : 1]);
  for (let v = 120; v < 300; v += 40) WL.push([WA(v), '', 0]);

  function defs() {
    let brush = '', s = 7;
    const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let k = 0; k < 46; k++) brush += `<rect x="${f(rnd() * 40)}" y="0" width="${f(.05 + rnd() * .16)}" height="40" fill="#fff" opacity="${(.012 + rnd() * .03).toFixed(3)}"/>`;
    return `<style>.cap,.rip{transform-box:fill-box;transform-origin:center}.rip{opacity:0;pointer-events:none}
.tap .cap{animation:uPress .45s ease-out}.tap .rip{animation:uRip .8s ease-out}.tap.on>.glow{animation:uFlash .75s ease-out}
@keyframes uPress{0%{transform:none}32%{transform:scale(.8)}100%{transform:none}}
@keyframes uRip{0%{opacity:0;transform:scale(.7)}25%{opacity:.95}100%{opacity:0;transform:scale(2.1)}}
@keyframes uFlash{0%,30%{opacity:0}55%{opacity:1}}
@media(prefers-reduced-motion:reduce){.tap .cap,.tap .rip,.tap.on>.glow{animation:none}}</style><defs>
<filter id="uBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.1"/></filter>
<filter id="uBlurBig" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
<pattern id="uBrush" width="40" height="40" patternUnits="userSpaceOnUse">${brush}</pattern>
<linearGradient id="uTop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#26262a"/><stop offset=".45" stop-color="#1b1b1e"/><stop offset="1" stop-color="#141416"/></linearGradient>
<linearGradient id="uSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".025"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="uSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#232327"/><stop offset=".25" stop-color="#18181b"/><stop offset="1" stop-color="#0e0e10"/></linearGradient>
<linearGradient id="uEnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1d20"/><stop offset="1" stop-color="#0d0d0e"/></linearGradient>
<linearGradient id="uSkirt" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3c3c41"/><stop offset=".35" stop-color="#151517"/><stop offset=".75" stop-color="#0b0b0c"/><stop offset="1" stop-color="#202023"/></linearGradient>
<radialGradient id="uCap" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="#4a4a4f"/><stop offset=".4" stop-color="#202023"/><stop offset="1" stop-color="#0c0c0d"/></radialGradient>
<linearGradient id="uBezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3d5da"/><stop offset=".5" stop-color="#4a4b50"/><stop offset="1" stop-color="#9fa1a7"/></linearGradient>
<radialGradient id="uLens" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#3d3d40"/><stop offset="1" stop-color="#060606"/></radialGradient>
<radialGradient id="uO" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ff8a10" stop-opacity=".75"/><stop offset=".5" stop-color="#ff8a10"/><stop offset="1" stop-color="#ff8a10"/></radialGradient>
<radialGradient id="uG" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#22c55e" stop-opacity=".75"/><stop offset=".5" stop-color="#22c55e"/><stop offset="1" stop-color="#22c55e"/></radialGradient>
<radialGradient id="uY" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#f5cf0b" stop-opacity=".75"/><stop offset=".5" stop-color="#f5cf0b"/><stop offset="1" stop-color="#f5cf0b"/></radialGradient>
<radialGradient id="uW" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6e9ef"/><stop offset="1" stop-color="#b9bec8"/></radialGradient>
<radialGradient id="uSpill"><stop offset="0" stop-color="#ff8a1e" stop-opacity=".55"/><stop offset=".45" stop-color="#ff6a00" stop-opacity=".16"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
<linearGradient id="uGlass" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4a4540"/><stop offset=".22" stop-color="#1d1a17"/><stop offset=".6" stop-color="#110f0d"/><stop offset=".86" stop-color="#2a2622"/><stop offset="1" stop-color="#4f4a44"/></linearGradient>
<radialGradient id="uHeat"><stop offset="0" stop-color="#fff0c9"/><stop offset=".3" stop-color="#ffad4a"/><stop offset=".7" stop-color="#ff6a00" stop-opacity=".5"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
<radialGradient id="uGetter" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#e4e6ea"/><stop offset=".4" stop-color="#7c8087"/><stop offset=".8" stop-color="#2c2d30"/><stop offset="1" stop-color="#2c2d30" stop-opacity="0"/></radialGradient>
<radialGradient id="uFlash" cx=".4" cy=".36" r=".72"><stop offset="0" stop-color="#f4f5f7" stop-opacity=".97"/><stop offset=".2" stop-color="#b9bcc2" stop-opacity=".93"/><stop offset=".42" stop-color="#7b7e85" stop-opacity=".78"/><stop offset=".62" stop-color="#50525a" stop-opacity=".5"/><stop offset=".8" stop-color="#3c3a3a" stop-opacity=".24"/><stop offset=".92" stop-color="#3a2c20" stop-opacity=".08"/><stop offset="1" stop-color="#3a2c20" stop-opacity="0"/></radialGradient>
<radialGradient id="uTip" cx=".42" cy=".4" r=".6"><stop offset="0" stop-color="#fbfbfc" stop-opacity=".95"/><stop offset=".22" stop-color="#d9dadd" stop-opacity=".7"/><stop offset=".5" stop-color="#77797f" stop-opacity=".42"/><stop offset=".78" stop-color="#2c2c30" stop-opacity=".2"/><stop offset="1" stop-color="#2c2c30" stop-opacity="0"/></radialGradient>
<filter id="uSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".45"/></filter>
<linearGradient id="uPlate" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a5650"/><stop offset=".5" stop-color="#2f2d2a"/><stop offset="1" stop-color="#47433e"/></linearGradient>
<linearGradient id="uHole" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".06" stop-color="#000"/><stop offset=".94" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
<marker id="uArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="1.5" markerHeight="1.5" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker>
<mask id="uSpot" maskUnits="userSpaceOnUse" x="-14" y="-10" width="86" height="470"><rect x="-14" y="-10" width="86" height="470" fill="#fff"/><rect id="uHoleR" x="-14" y="0" width="86" height="1" fill="url(#uHole)" style="transform:translate(0,0) scale(1,1)"/></mask>
</defs>`;
  }

  // a printed scale round a knob
  function scale(x, y, r, marks) {
    let s = '';
    for (const [a, lab, major] of marks) {
      const [x1, y1] = pt(x, y, r + .9, a), [x2, y2] = pt(x, y, r + (major ? 2.5 : 1.9), a);
      s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${INK}" stroke-width="${major ? .32 : .2}"/>`;
      if (lab) { const P = window.OPT || {}, sc = P.sc || 1.65; let [tx, ty] = pt(x, y, r + 2.7 + sc, a); const hw = lab.length * .43 * sc, P2 = window.OPT || {};
        if (P2.fit) { if (tx + hw > 37.3 || tx - hw < 2.0) { const [ex, ey] = pt(x, y, r + 2.5, a), upw = Math.cos(a * Math.PI / 180) > 0; tx = Math.min(36.9 - hw, Math.max(2.2 + hw, ex)); ty = ey + (upw && Math.sin(a * Math.PI / 180) > 0 ? -1 : 1) * (sc * .375 + 1.0); } else if (Math.sin(a * Math.PI / 180) > .97) tx = x + r + 2.5 + .7 + hw; }
        else { let dd = Math.max(0, tx + hw - 36.9) || -Math.max(0, 2.2 - (tx - hw)); if (dd) { tx -= dd; ty += (ty > y ? 1 : -1) * Math.abs(dd) * 1.25; } }
        if (lab === '400' && x === 20 && y === 136.6) { tx += 2.0; ty -= .5; }  // clear of the 380 tick (Instagram render, 15 Dec)
        s += T(tx, ty + sc * .37 * (P.stretch||1), lab, 'sc', {c: 'mi'}); }
    }
    return s;
  }
  // a knob r mm in radius, h mm tall, with its pointer on the cap
  function knob(id, x, y, r, h) {
    const [tx, ty] = up(x, y, h), rt = r * .93;
    let s = `<g id="${id}">${shadowOf(x, y, r, h, .7)}<path d="${hull(x, y, r, h)}" fill="url(#uSkirt)"/>`;
    for (let k = 0; k < 36; k++) {           // grip ridges on the skirt
      const a = k * 10, [ax, ay] = pt(x, y, r - .05, a), [bx, by] = pt(tx, ty, r - .05, a);
      if (Math.sin((a - 140) * Math.PI / 180) > -.2) s += `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}" stroke="#000" stroke-opacity=".55" stroke-width=".18"/>`;
    }
    s += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(rt)}" fill="url(#uCap)" stroke="#5c5c62" stroke-opacity=".55" stroke-width=".22"/>`;
    s += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(rt * .78)}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width=".3"/>`;
    s += `<path d="M${f(tx - rt * .97)} ${f(ty - rt * .2)}A${f(rt * .99)} ${f(rt * .99)} 0 0 1 ${f(tx + rt * .55)} ${f(ty - rt * .82)}" fill="none" stroke="#c9c9cf" stroke-opacity=".38" stroke-width=".28" stroke-linecap="round"/>`; s += `<ellipse cx="${f(tx - rt * .3)}" cy="${f(ty - rt * .36)}" rx="${f(rt * .38)}" ry="${f(rt * .15)}" transform="rotate(-38 ${f(tx - rt * .3)} ${f(ty - rt * .36)})" fill="#fff" opacity=".17"/>`;
    s += `<g class="ptr" id="${id}p" style="transform-origin:${f(tx)}px ${f(ty)}px"><line x1="${f(tx)}" y1="${f(ty - rt * .18)}" x2="${f(tx)}" y2="${f(ty - rt * .86)}" stroke="#f6f4ee" stroke-width="${f(r > 10 ? .95 : .8)}" stroke-linecap="round"/></g></g>`;
    return s;
  }
  // a push button with a lit ring, its label printed beside it
  function btn(id, x, y, label, side) {
    const r = 3.1;
    return `<g id="${id}">${shadowOf(x, y, r, 2, .6)}<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#uBezel)"/><circle class="cap" cx="${f(x - .25)}" cy="${f(y - .3)}" r="${r - .75}" fill="url(#uCap)" stroke="#6a6a70" stroke-opacity=".45" stroke-width=".18"/><ellipse cx="${f(x - .9)}" cy="${f(y - 1.1)}" rx="1.05" ry=".45" transform="rotate(-38 ${f(x - .9)} ${f(y - 1.1)})" fill="#fff" opacity=".13"/><circle cx="${f(x - .25)}" cy="${f(y - .3)}" r=".8" fill="#2a1a0c" stroke="#000" stroke-opacity=".5" stroke-width=".12"/>${glow(x - .25, y - .3, 1.55, 'uO')}<circle class="rip" cx="${f(x - .25)}" cy="${f(y - .3)}" r="${r}" fill="none" stroke="#ff9a2e" stroke-width=".35"/></g>` +
      (label ? T(side === 'l' ? x - 4.4 : x + 4.4, y + (window.OPT.lg||1.75) * .37 * (window.OPT.stretch||1), label, 'lg', {a: side === 'l' ? 'end' : 'start', ls: .12}) : '');
  }
  function led(id, x, y, g) {
    return `<g id="${id}"><circle cx="${f(x)}" cy="${f(y)}" r="2.15" fill="url(#uBezel)"/><circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="url(#uLens)"/><circle cx="${f(x - .5)}" cy="${f(y - .55)}" r=".4" fill="#fff" opacity=".25"/>${glow(x, y, 1.6, g || 'uO')}</g>`;
  }
  function deck(id, x, y, n) {
    return `<g id="${id}">${shadowOf(x, y, 5.8, 3, .65)}<circle cx="${f(x)}" cy="${f(y)}" r="5.8" fill="url(#uBezel)"/><circle class="cap" cx="${f(x - .4)}" cy="${f(y - .5)}" r="4.7" fill="url(#uCap)"/>${glow(x - .4, y - .5, 4.7, 'uW')}<circle cx="${f(x - .4)}" cy="${f(y - .5)}" r="1" fill="#d5d9e0"/><circle class="rip" cx="${f(x - .4)}" cy="${f(y - .5)}" r="5.8" fill="none" stroke="#f3f1ea" stroke-width=".4"/></g>` +
      T(x, y + 9.6 + (window.OPT.dk||1.9) * .75 * (window.OPT.stretch||1), 'DECK ' + n, 'dk', {ls: .15});
  }
  // a 12AU7 seen from above in its 23 mm hole: the glass with its sealed tip, the silvered getter patch inside the dome,
  // and under it the toothed mica with the two plates end-on (heater slots glowing) and the getter ring on its post
  function valve(id, x, y) {
    const r = 10.3, V = 'a', [mx, my] = up(x, y, 15), [hx, hy] = up(x, y, 20), [cx, cy] = up(x, y, 24);
    let s = `<g id="${id}"><circle class="spill" cx="${f(x)}" cy="${f(y)}" r="26" fill="url(#uSpill)" opacity="0"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#050505" stroke="${INK}" stroke-width=".45"/><circle cx="${f(x)}" cy="${f(y)}" r="11.4" fill="#000"/>`;
    s += `<path d="${hull(x, y, r * 1.02, 22)}" transform="translate(${f(SX * 9)} ${f(SY * 9)})" fill="#000" opacity=".5" filter="url(#uBlur)"/>`;
    s += `<path d="${hull(x, y, r, 24)}" fill="url(#uGlass)" opacity=".93" stroke="#a49d93" stroke-opacity=".3" stroke-width=".25"/>`;
    s += `<circle class="heat" cx="${f(mx)}" cy="${f(my)}" r="9.6" fill="url(#uHeat)" opacity=".2"/>`;
    // the top mica: a pale disc, its teeth holding it against the glass
    { let d = ''; const n = 20; for (let i = 0; i < n * 2; i++) { const [tx, ty] = pt(mx, my, i % 2 ? 7.9 : 8.8, i * 180 / n); d += (i ? 'L' : 'M') + f(tx) + ' ' + f(ty); }
      s += `<path d="${d}Z" fill="#cfc6b3" fill-opacity=".2" stroke="#efe6d2" stroke-opacity=".45" stroke-width=".16" stroke-linejoin="round"/>`; }
    for (const sgn of [-1, 1]) {                       // the two plates end-on: a flat box each, its seams, the grid posts and the heater inside
      const ox = mx + sgn * 4.15;
      s += `<path d="M${f(ox - 3.75)} ${f(my)}H${f(ox + 3.75)}" stroke="#8f887d" stroke-width=".32" stroke-linecap="round"/>`;
      s += `<rect x="${f(ox - 3.2)}" y="${f(my - 1.8)}" width="6.4" height="3.6" rx=".85" fill="url(#uPlate)" stroke="#b3ab9f" stroke-width=".18" stroke-opacity=".85"/>`;
      s += `<rect x="${f(ox - 2.55)}" y="${f(my - 1.15)}" width="5.1" height="2.3" rx=".7" fill="#0b0908"/>`;
      s += `<rect class="heat" x="${f(ox - 1.25)}" y="${f(my - .5)}" width="2.5" height="1" rx=".5" fill="#ffb45c" opacity=".2"/>`;
      s += `<circle cx="${f(ox - 1.95)}" cy="${f(my)}" r=".3" fill="#c08a58"/><circle cx="${f(ox + 1.95)}" cy="${f(my)}" r=".3" fill="#c08a58"/>`;
    }
    // the getter ring on its post, above the mica
    { const [p1x, p1y] = pt(hx, hy, 4.3, 115), [p2x, p2y] = pt(mx, my, 7.2, 112);
      s += `<path d="M${f(p1x)} ${f(p1y)}L${f(p2x)} ${f(p2y)}" stroke="#77797f" stroke-width=".3" stroke-linecap="round"/>`;
      s += `<circle cx="${f(hx)}" cy="${f(hy)}" r="4.3" fill="none" stroke="#2a2b2e" stroke-width=".6"/><circle cx="${f(hx)}" cy="${f(hy)}" r="4.3" fill="none" stroke="#8e9198" stroke-width=".3"/>`;
      const [q1x, q1y] = pt(hx, hy, 4.3, -150), [q2x, q2y] = pt(hx, hy, 4.3, -70);
      s += `<path d="M${f(q1x)} ${f(q1y)}A4.3 4.3 0 0 1 ${f(q2x)} ${f(q2y)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".16" stroke-linecap="round"/>`; }
    if (V === 'a') {                                   // the getter's silver patch on the inside of the dome: a mirror from above
      s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="8.8" fill="url(#uFlash)"/>`;
      const [b1x, b1y] = pt(cx, cy, 5.6, 150), [b2x, b2y] = pt(cx, cy, 5.6, 40);
      s += `<path d="M${f(b1x)} ${f(b1y)}A5.6 5.6 0 0 0 ${f(b2x)} ${f(b2y)}" fill="none" stroke="#0e0e10" stroke-opacity=".18" stroke-width="1.3" stroke-linecap="round" filter="url(#uSoft)"/>`;
      s += `<circle class="heat" cx="${f(cx)}" cy="${f(cy)}" r="8.5" fill="none" stroke="#ff9632" stroke-opacity=".55" stroke-width=".9" opacity=".2" filter="url(#uSoft)"/>`;
    }
    // the sealed tip in the middle of the dome
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="2.6" fill="url(#uTip)"/>`;      // a soft swelling of the glass, no hard edge (Alex, 14 Dec)
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="none" stroke="#8a857e" stroke-opacity=".55" stroke-width=".22"/>`;
    const [a1x, a1y] = pt(cx, cy, r - 1.1, -120), [a2x, a2y] = pt(cx, cy, r - 1.1, -35);
    s += `<path d="M${f(a1x)} ${f(a1y)}A${r - 1.1} ${r - 1.1} 0 0 1 ${f(a2x)} ${f(a2y)}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".75" stroke-linecap="round"/>`;
    const [l1x, l1y] = pt(x, y, r - .9, -125), [l2x, l2y] = pt(cx, cy, r - .9, -125);
    s += `<line x1="${f(l1x)}" y1="${f(l1y)}" x2="${f(l2x)}" y2="${f(l2y)}" stroke="#fff" stroke-opacity=".16" stroke-width="1.1" stroke-linecap="round"/>`;
    return s + `</g>`;
  }
  // a black 5 mm steel guard rail: a flat U, 32 mm high, feet 13 and 81 mm from the far end
  // the lamp's window (plugin thread's art, box-face-panel-one-deck.js lampWindow)
  function lampWindow(x, y) {
    let s = `<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="#050505" stroke="${INK}" stroke-width=".45"/><circle cx="${f(x)}" cy="${f(y)}" r="11.9" fill="#000" stroke="#2c2c30" stroke-width=".3"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="11.4" fill="#070708"/>`;
    const [a1x, a1y] = pt(x, y, 10.6, -62), [a2x, a2y] = pt(x, y, 10.6, -20);
    s += `<path d="M${f(a1x)} ${f(a1y)}A10.6 10.6 0 0 1 ${f(a2x)} ${f(a2y)}" fill="none" stroke="#fff" stroke-opacity=".10" stroke-width=".5" stroke-linecap="round"/>`;
    return s;
  }
  function rail(x) {
    const h = 32, [ax, ay] = up(x, 13, h), [bx, by] = up(x, 81, h), d = `M${x} 13L${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}L${x} 81`;
    const sd = `M${x} 13L${f(x + SX * h)} ${f(13 + SY * h)}L${f(x + SX * h)} ${f(81 + SY * h)}L${x} 81`;
    return `<path d="${sd}" fill="none" stroke="#000" stroke-width="4" opacity=".5" filter="url(#uBlur)"/>` +
      [13, 81].map(y => `<circle cx="${x}" cy="${y}" r="3.3" fill="#0d0d0e" stroke="#3a3a3e" stroke-width=".25"/>`).join('') +
      `<path d="${d}" fill="none" stroke="#050506" stroke-width="4.6" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#1f1f22" stroke-width="2.8" stroke-linejoin="round"/>` +
      `<path d="${d}" transform="translate(-.7 -.75)" fill="none" stroke="#9a9aa2" stroke-opacity=".45" stroke-width=".55" stroke-linejoin="round"/>`;
  }

  function build() {
    const bx = KX * BODY, by = KY * BODY;
    let s = defs();
    // floor shadow, then the body's right side and DJ end, then the top plate
    s += `<rect x="${f(bx + 4)}" y="${f(by + 6)}" width="${W}" height="${L}" rx="3" fill="#000" opacity=".75" filter="url(#uBlurBig)"/>`;
    s += `<rect x="${f(bx + 1)}" y="${f(by + 1)}" width="${W}" height="${L}" rx="1.5" fill="#000" opacity=".8" filter="url(#uBlur)"/>`;
    s += `<path d="M${W} 0L${W} ${L}L${f(W + bx)} ${f(L + by)}L${f(W + bx)} ${f(by)}Z" fill="url(#uSide)"/>`;
    s += `<path d="M0 ${L}L${W} ${L}L${f(W + bx)} ${f(L + by)}L${f(bx)} ${f(L + by)}Z" fill="url(#uEnd)"/>`;
    s += `<path d="M${W} ${L}L${f(W + bx)} ${f(L + by)}" stroke="#3a3a3f" stroke-width=".3"/>`;
    s += `<path d="M${f(W + .9)} ${f(1)}L${f(W + .9)} ${f(L + .2)}" stroke="#2b2b2f" stroke-width=".3" transform="translate(.0 .0)"/>`;
    s += `<rect width="${W}" height="${L}" rx="1.2" fill="url(#uTop)"/><rect width="${W}" height="${L}" rx="1.2" fill="url(#uBrush)"/><rect width="${W}" height="${L}" rx="1.2" fill="url(#uSheen)"/>`;
    s += `<rect x=".15" y=".15" width="${W - .3}" height="${L - .3}" rx="1.1" fill="none" stroke="#55555b" stroke-width=".3" stroke-opacity=".8"/>`;
    s += `<path d="M.4 ${L - .4}H${W - .4}V.6" fill="none" stroke="#000" stroke-width=".35" opacity=".6"/><path d="M${W} 1V${L - 1}" stroke="#6a6a72" stroke-width=".25" opacity=".7"/>`;

    s += window.PRINT({T, scale, led, btn, deck, pt, f, EA, DL, WL, INK});
    // the knobs stand on the print
    s += knob('dyn2', (window.OPT || {}).copy ? 17.1 : 24.9 - ((window.OPT || {}).dx || 0), 207.6, 9, 11) + knob('dyn1', 15.1 + ((window.OPT || {}).dx || 0), 271.6, 9, 11) + knob('era', 15.1, 338.8, 9, 11) + knob('warm', 20, 136.6, 11, 12);
    // valves behind the near rail, the far rail behind them
    // one lamp per deck in the valve's 23 mm hole: no valve and no guard rails on top any more (Alex, 14 Dec 2026, concept B); lit by /lamp.js
    s += lampWindow(20, 32) + lampWindow(20, 62) + '<g id="lamp1"></g><g id="lamp2"></g>';
    // spotlight: dims the strip outside the section being explained
    s += `<clipPath id="uClip"><rect x="-3.2" y="2" width="44" height="${L - 1}" rx="1.5"/><path d="M${W - 1} 0L${f(W + bx + .4)} ${f(by)}L${f(W + bx + .4)} ${f(L + by + .4)}L${f(bx)} ${f(L + by + .4)}L0 ${L - 1}Z"/></clipPath>`;
    s += `<rect id="uDim" x="-14" y="-10" width="86" height="470" fill="#09090a" mask="url(#uSpot)" clip-path="url(#uClip)" opacity="0"/>`;
    s += `<g id="uRings" fill="none" stroke="#ff8a10" stroke-width=".55"></g>`;
    return s;
  }

  const base = {d1: 0, d2: 0, era: 0, worn: 0, dyn1: 0, dyn2: 0, hv1: 0, hv2: 0, sn1: 0, sn2: 0, warm: 0, hot: 0, warmOk: 1, peak: 0, beat: 0};
  const ERA_REF = ['clean, straight through', 'voiced after the Stanton 680HP', 'voiced after the Ortofon Concorde Nightclub', 'voiced after the Shure SC35C'];

  window.DULU = {
    VIEW: [-4, -2, 68, 460], base, ERA_REF, EA, WA, DA,
    // draw the strip into an <svg>; returns apply(state) and the parts' positions
    draw(svg) {
      svg.setAttribute('viewBox', this.VIEW.join(' '));
      svg.innerHTML = build();
      const $ = id => svg.querySelector('#' + id);
      const setKnob = (id, a) => { const p = $(id + 'p'); if (p) p.style.transform = `rotate(${a}deg)`; };
      const lit = (id, on, g) => { const e = $(id); if (!e) return; e.classList.toggle('on', !!on); if (g) e.querySelector('.glow').setAttribute('fill', `url(#${g})`); };
      let cur = {...base};
      // a button that goes from dark to lit is shown being pressed: the cap dips, a ring spreads, then the light comes on
      const KEYS = {d1: 'deck1', d2: 'deck2', worn: 'worn', hv1: 'hv1', hv2: 'hv2', sn1: 'sn1', sn2: 'sn2', hot: 'hot'};
      const tap = id => { const e = $(id); if (!e) return; e.classList.remove('tap'); void e.getBoundingClientRect(); e.classList.add('tap'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('tap'), 900); };
      const apply = s => {
        const pressed = Object.keys(KEYS).filter(k => k in s && s[k] && !cur[k]);
        if (pressed.length && pressed.length <= 2) pressed.forEach(k => tap(KEYS[k]));
        const c = cur = {...cur, ...s}, on = c.d1 || c.d2;
        lit('deck1', c.d1); lit('deck2', c.d2);
        setKnob('era', EA[c.era]); lit('worn', c.worn);
        for (const n of [1, 2]) {
          const v = c['dyn' + n], go = v > 0 && c['d' + n];
          setKnob('dyn' + n, DA(v)); lit('hv' + n, c['hv' + n]); lit('sn' + n, c['sn' + n]);
        }
        setKnob('warm', WA(c.warm)); lit('hot', c.hot);
        const h = on ? Math.min(1, .35 + .65 * c.warm / 500 + (c.hot ? .12 : 0)) : .12;
        svg.querySelectorAll('.heat').forEach(e => e.setAttribute('opacity', (e.tagName === 'rect' ? .25 + .75 * h : .15 + .7 * h).toFixed(2)));
        svg.querySelectorAll('.spill').forEach(e => e.setAttribute('opacity', (h * .95).toFixed(2)));
        return c;
      };
      // dim everything but the band y0 to y1 (mm); null lights the whole strip
      const spot = band => {
        const d = $('uDim'), hole = $('uHoleR');
        if (!band) { d.setAttribute('opacity', '0'); return; }
        d.setAttribute('opacity', '.62');
        hole.style.transform = `translate(0px,${band[0]}px) scale(1,${band[1] - band[0]})`;
      };
      const rings = list => {
        $('uRings').innerHTML = (list || []).map(([x, y, r]) => `<circle class="ring" cx="${x}" cy="${y}" r="${r}"/>`).join('');
      };
      apply({});
      if (window.DULU_LAMP && !svg.closest('.lpacc')) [1, 2].forEach(n => window.DULU_LAMP.add(svg, $('lamp' + n), 20, n === 1 ? 62 : 32, () => window.DULU_LAMP.fromBox(cur, n), n));
      return {apply, spot, rings, get state() { return cur; }};
    }
  };
})();
