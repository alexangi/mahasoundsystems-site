// MAHA: the bar along the bottom (player + menu) and the sign-up, on every page
{
const $ = s => document.querySelector(s);
const M = window.MAHA = {play: false, stop: () => go(false), onplay: null, bt: 31.42148 / 64, beat: () => t0 == null ? null : Math.max(0, (ac.currentTime - (ac.outputLatency || 0) - t0) / M.bt)};
// player: 16 bars, decoded so the loop has no gap (the file has half a second extra on each side)
const pp = $('#pp'); let ac, ready, t0;
const icon = () => {
  pp.innerHTML = M.play ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  pp.setAttribute('aria-label', M.play ? 'Pause music' : 'Play music');
};
const load = async () => {
  const r = await fetch(pp.dataset.src); if (!r.ok) throw r.status;
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = await ac.decodeAudioData(await r.arrayBuffer()); s.loop = true; s.loopStart = .5; s.loopEnd = .5 + 31.42148; g.gain.value = .8;
  s.connect(g).connect(ac.destination); t0 = ac.currentTime + .03; s.start(t0, .5);
};
async function go(p) {
  M.play = p; icon();
  if (!p) return ac?.suspend();
  M.onplay?.();
  try {
    ac ??= new (window.AudioContext || webkitAudioContext)();
    await ac.resume(); await (ready ??= load());
    if (!M.play) ac.suspend();
  } catch { ready = null; M.play = false; icon(); }
}
pp.onclick = () => go(!M.play);
document.addEventListener('visibilitychange', () => { if (document.hidden && M.play) go(false); });
// sign-up: same form service as before; without JavaScript the form still posts
document.querySelectorAll('.su form').forEach(f => {
  f.noValidate = true;
  const out = f.querySelector('[role=status]'), b = f.querySelector('.b'), q = k => !!f.elements[k]?.checked;
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const email = f.elements.email.value.trim(), plugin = q('plugin'), hardware = q('hardware'), sessions = q('sessions');
    if (!plugin && !hardware && !sessions) return out.textContent = 'Pick at least one.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { f.elements.email.focus(); return out.textContent = 'Check the email address.'; }
    if (!q('consent')) return out.textContent = 'Tick the box so we may email you.';
    if (f.elements._gotcha.value) return;
    b.disabled = true; out.textContent = 'Sending...';
    try {
      const r = await fetch(f.action, {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify({email, os: '', plugin, hardware, sessions, waitlist: hardware || sessions, consent: true, source: f.dataset.src + '-page'})});
      if (!r.ok) throw r.status;
      f.reset(); out.textContent = 'You are in.';
    } catch { out.innerHTML = 'That did not go through. Message <a href="https://instagram.com/mahasoundsystems">@mahasoundsystems</a>.'; }
    b.disabled = false;
  });
});
}
