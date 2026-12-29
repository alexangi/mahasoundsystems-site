// MAHA: the bar along the bottom (player + menu) and the sign-up, on every page
{
const $ = s => document.querySelector(s);
// visitor counter: GoatCounter, no cookies, live address only. Skip your own visits: open /#toggle-goatcounter once per browser
const hit = name => window.goatcounter?.count?.({path: name, title: name, event: true});
if (location.hostname == 'mahasoundsystems.com') {
  const c = document.createElement('script'); c.async = true; c.src = 'https://gc.zgo.at/count.js'; c.dataset.goatcounter = 'https://mahasoundsystems.goatcounter.com/count'; document.head.append(c);
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a) a.download ? hit('press-' + a.download) : a.hostname == 'instagram.com' && hit('instagram'); });
}
const M = window.MAHA = {play: false, stop: () => go(false), onplay: null, bt: 31.42148 / 64, beat: () => t0 == null ? null : Math.max(0, (ac.currentTime - (ac.outputLatency || 0) - t0) / M.bt)};
// player: 16 bars, decoded so the loop has no gap (the file has half a second extra on each side)
const pp = $('#pp'); let ac, ready, t0, from = 0;
const icon = () => {
  pp.innerHTML = (M.play ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>') + `<b>Sound ${M.play ? 'off' : 'on'}</b>`;
};
// phones: the words sit on a tab above the bar until the first press
const heard = () => { document.documentElement.classList.add('hs'); try { sessionStorage.mahaHeard = 1; } catch {} };
try { if (sessionStorage.mahaHeard) heard(); } catch {}
const load = async () => {
  const r = await fetch(pp.dataset.src); if (!r.ok) throw r.status;
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = await ac.decodeAudioData(await r.arrayBuffer()); s.loop = true; s.loopStart = .5; s.loopEnd = .5 + 31.42148; g.gain.value = .8;
  s.connect(g).connect(ac.destination); const n = ac.currentTime + .03; s.start(n, .5 + from); t0 = n - from;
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
pp.onclick = () => { heard(); go(!M.play); if (M.play) hit('sound-on'); };
// music goes on from the same spot on the next page, where the browser allows it
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.target || a.origin != location.origin || !M.play || t0 == null) return;
  try { sessionStorage.maha = JSON.stringify([Date.now(), (ac.currentTime - t0) % 31.42148]); } catch {}
});
addEventListener('load', async () => {
  let m; try { m = JSON.parse(sessionStorage.maha || 0); delete sessionStorage.maha; } catch {}
  if (!m || Date.now() - m[0] > 9000 || M.play || document.hidden) return;
  ac = new (window.AudioContext || webkitAudioContext)();
  await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 500))]);
  if (M.play) return; if (ac.state == 'running') { from = m[1]; go(true); } else ac.suspend();
});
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
      f.reset(); out.textContent = 'You are in.'; hit('sign-up');
    } catch { out.innerHTML = 'That did not go through. Message <a href="https://instagram.com/mahasoundsystems">@mahasoundsystems</a>.'; }
    b.disabled = false;
  });
});
}
