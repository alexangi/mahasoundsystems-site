// MAHA home, cut like the reel: the picture stays, every scroll is a cut
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = [['one', 'k'], ['listening', 'w'], ['party', 'k'], ['club', 'w'], ['room', 'w'], ['jan', 'k'], ['notes', 'w'], ['about', 'k'], ['bigt', 'k'], ['bigs', 'k']], LAST = 7, GO = [0, 5, 6, 7];
const st = $('#st'), sp = $$('.sp'), E = $$('#st .sc'), D = E.map(e => e.querySelector('.d')), M = $$('.map a'); let cur = -1, tm = [];
const draw = () => { const w = st.clientWidth, h = st.clientHeight; D.forEach((d, i) => { const v = d.querySelector('video'); d.innerHTML = SCENE.draw(N[i][0], w, h, {flat: 1}); if (v) { const n = d.querySelector('video'); v.style.cssText = n.style.cssText; n.replaceWith(v); if (i == cur && !still) v.play().catch(() => {}); } }); };
const H = () => sp[0].offsetHeight, at = () => Math.max(0, Math.min(LAST, Math.round(scrollY / H()))), go = i => scrollTo({top: i * H(), behavior: 'instant'});
const show = x => { E.forEach((e, i) => e.classList.toggle('o', i == x)); $('.logo').classList.toggle('dk', E[x].classList.contains('w')); };
const quiet = () => { const v = $('#st video'), b = $('#ts'); if (v) v.muted = true; b.textContent = 'Sound on'; b.setAttribute('aria-pressed', false); };
const teaser = on => { const v = $('#st video'); if (!v) return; if (on) { if (!still) v.play().catch(() => {}); } else { v.pause(); quiet(); } };
// set-ups arrive like in the reel: a cone, then the boxes, then the tops one by one, on half beats
const set = i => {
  if (i == cur) return; cur = i; tm.forEach(clearTimeout); const e = E[i];
  $$('.wait,.half').forEach(x => x.classList.remove('wait', 'half')); M.forEach((a, k) => a.classList.toggle('o', k == (i < 5 ? 0 : i - 4))); teaser(i == 5);
  if (still || i < 1 || i > 3) return show(i);
  const d = MAHA.play ? MAHA.bt * 500 : 190; show(i % 2 ? 8 : 9); e.classList.add('wait');
  tm = [setTimeout(show, d, i), setTimeout(() => { e.classList.remove('wait'); e.classList.add('half'); }, d * 2), setTimeout(() => e.classList.remove('half'), d * 3)];
};
$$('.cue').forEach(b => b.onclick = e => { const n = cur + 1; go(n); if (!e.detail) setTimeout(() => cur == n && E[n].querySelector('button,a')?.focus({preventScroll: true}), 700); });
// mouse, trackpad and keys: one step, one screen. Fingers use the browser's own snapping
const deck = () => scrollY < H() * (LAST + .5), step = d => { const n = at() + d; if (n > LAST) $('#follow').scrollIntoView({behavior: 'instant'}); else go(Math.max(0, n)); };
let jump = 0, seen = 0, was = 0;
addEventListener('wheel', e => {
  const d = e.deltaY, up = d < 0 && !deck() && scrollY <= $('#follow').offsetTop + 2; if (e.ctrlKey || Math.abs(d) < Math.abs(e.deltaX) || !deck() && !up) return;
  e.preventDefault(); const t = performance.now(), quiet = t - seen > 80, more = Math.abs(d) > was * 1.5; seen = t; was = Math.abs(d);
  if (t - jump < 350 || !quiet && !more && jump || Math.abs(d) < 2) return; jump = t; up ? go(LAST) : step(d > 0 ? 1 : -1);
}, {passive: false});
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !deck() && !(scrollY <= $('#follow').offsetTop + 2 && /ArrowUp|PageUp/.test(e.key)) || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const sp = e.key == ' ', d = /ArrowDown|PageDown/.test(e.key) || sp && !e.shiftKey ? 1 : /ArrowUp|PageUp/.test(e.key) || sp ? -1 : 0; if (!d || sp && /BUTTON|A/.test(e.target.tagName)) return;
  e.preventDefault(); if (e.repeat && performance.now() - jump < 350) return; jump = performance.now(); deck() ? step(d) : go(LAST);
});
for (const x of [st, $('.logo')]) x.addEventListener('focusin', () => { if (!deck()) go(LAST); });
M.forEach((a, k) => a.onclick = e => { e.preventDefault(); go(GO[k]); });
$('#ts').onclick = () => { const v = $('#st video'), b = $('#ts'); if (!v.muted) return quiet(); MAHA.stop(); v.muted = false; v.currentTime = 0; v.play().catch(() => {}); b.textContent = 'Sound off'; b.setAttribute('aria-pressed', true); };
$('#ja').onclick = e => { e.preventDefault(); const p = $('#follow form').elements.plugin; if (p) p.checked = true; $('#follow').scrollIntoView({behavior: 'instant'}); };
MAHA.onplay = quiet;
SCENE.run(draw, () => { if (cur < 4 && !tm.busy) { SCENE.flip(E[cur]); if (E[cur].classList.contains('o')) show(cur); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) teaser(false); else teaser(cur == 5); });
new IntersectionObserver(e => { if (e[0].isIntersecting) teaser(false); else teaser(cur == 5); }, {threshold: .5}).observe($('#follow'));
let r; addEventListener('resize', () => { clearTimeout(r); r = setTimeout(() => { draw(); set(at()); }, 150); });
addEventListener('scroll', () => set(at()), {passive: true});
draw(); const h = {'#january': 5, '#notes': 6, '#alex': 7, '#film': 1}[location.hash]; if (h) { go(h); addEventListener('load', () => go(h)); } set(at());
}
