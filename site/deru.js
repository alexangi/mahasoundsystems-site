// DERU: the first screen and the three set-ups, drawn like the reel. Set-ups change by themselves until touched
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const top = $('.op .sc'), s = $('.st'), P = [...s.querySelectorAll('.sc')], B = [...s.querySelectorAll('button')], N = ['listening', 'party', 'club'], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let i = 0, t, x, y;
const draw = () => { top.innerHTML = SCENE.draw('deru', top.clientWidth, top.clientHeight); P.forEach((p, k) => { const w = p.clientWidth, h = p.clientHeight; p.innerHTML = SCENE.draw(N[k], w, h, {flat: 1, B: (w / h < 1.05 ? 112 * 1080 : 76 * 1920) / w}); }); };
const go = k => { i = (k + 3) % 3; P.forEach((p, n) => p.classList.toggle('o', n == i)); B.forEach((b, n) => b.setAttribute('aria-pressed', n == i)); s.dataset.c = P[i].classList.contains('w') ? 'w' : 'k'; };
const stop = () => clearInterval(t);
B.forEach((b, n) => b.onclick = () => { stop(); go(n); });
s.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, {passive: true});
s.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x, v = e.changedTouches[0].clientY - y; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(v) * 1.5) { stop(); go(i + (d < 0 ? 1 : -1)); } }, {passive: true});
if (!still) t = setInterval(() => { const r = s.getBoundingClientRect(); if (!document.hidden && r.top < innerHeight * .7 && r.bottom > innerHeight * .3) go(i + 1); }, 2500);
SCENE.run(draw, () => { SCENE.flip(top); $('.logo').classList.toggle('dk', top.classList.contains('w')); P.forEach((p, n) => n == 1 || SCENE.flip(p)); go(i); });
let r; addEventListener('resize', () => { clearTimeout(r); r = setTimeout(draw, 150); });
// phones: the sound tab stays off the three set-up buttons
new IntersectionObserver(e => document.documentElement.classList.toggle('nt', e.at(-1).isIntersecting), {rootMargin: `-${innerHeight - 110}px 0px -60px`}).observe(s.querySelector('.bt'));
draw(); go(0);
}
