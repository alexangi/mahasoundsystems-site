// Shared "Share your interest" sign-up (same fields and Formspree endpoint as the DULU page).
// Use: <div class="su" data-src="home" data-pick="sessions"></div>  (pick: plugin, box or sessions)
(function () {
  const URL = 'https://formspree.io/f/xpprqayq';
  const css = `.su{background:var(--birch,#e8e0ce);color:var(--birch-ink,#1e1d1b);border-radius:10px;padding:clamp(18px,2.4vw,28px);max-width:520px}
.su.on-birch{background:#f3eee2;box-shadow:inset 0 0 0 1px #cfc4ab}
.su h3{font-size:clamp(22px,2.2vw,30px);font-weight:900;font-stretch:112%;line-height:1.1;margin:0 0 8px}
.su p{margin:0 0 12px;max-width:30em;font-size:15px}
.su form{display:grid;gap:10px}
.su fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 10px}.su legend{font:400 10px Michroma,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--rust,#9a4a1f);margin-bottom:6px}
.su fieldset label{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:1px solid #c4b99f;border-radius:999px;font-size:14px;cursor:pointer}
.su fieldset input{accent-color:var(--rust,#9a4a1f)}
.su .row{display:flex;gap:8px;flex-wrap:wrap}.su input[type=email]{flex:1 1 180px;min-width:0;min-height:48px;font:inherit;font-size:16px;padding:0 14px;border:1.5px solid var(--birch-ink,#1e1d1b);border-radius:4px;background:#fff;color:#1e1d1b}
.su button{min-height:48px;padding:0 20px;font:inherit;font-weight:800;border:0;border-radius:4px;background:var(--birch-ink,#1e1d1b);color:var(--birch,#e8e0ce);cursor:pointer}
.su .tick{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;cursor:pointer;min-height:44px}.su .tick input{margin-top:3px;accent-color:var(--rust,#9a4a1f)}
.su .msg{min-height:1.2em;margin:0;font-size:14px}.su .msg.bad{color:#a12a12}
.su .alt{margin:12px 0 0;font-size:14px}.su .alt a{color:inherit}
.su p,.su .alt,.su span{color:var(--birch-ink,#1e1d1b)!important;opacity:1!important}.su .msg.bad{color:#a12a12!important}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.querySelectorAll('.su').forEach((el, n) => {
    const pick = el.dataset.pick || 'plugin', src = el.dataset.src || 'site', id = 'su' + n;
    const box = (k, t) => `<label><input type="checkbox" name="${k}"${k === pick ? ' checked' : ''}><span>${t}</span></label>`;
    el.innerHTML = `<h3>Share your interest.</h3><p>Tell us what you want to follow. We write to you only about that.</p>
<form novalidate><fieldset><legend>I am interested in</legend>${box('plugin', 'The free plugin')}${box('box', 'The prototype build')}${box('sessions', 'Listening sessions')}</fieldset>
<label class="sr-only" for="${id}e">Email</label><div class="row"><input id="${id}e" type="email" autocomplete="email" placeholder="you@example.com" required><button type="submit">Count me in</button></div>
<label class="tick"><input type="checkbox" name="consent"><span>Email me about what I picked. I can unsubscribe at any time.</span></label><p class="msg" role="status" aria-live="polite"></p></form>
<p class="alt">Or follow on Instagram: <a href="https://instagram.com/mahasoundsystems">@mahasoundsystems</a></p>`;
    const f = el.querySelector('form'), m = el.querySelector('.msg'), b = el.querySelector('button');
    const say = (t, c) => { m.textContent = t; m.className = 'msg ' + (c || ''); };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const q = k => f.querySelector(`input[name=${k}]`).checked;
      const email = f.querySelector('input[type=email]').value.trim(), plugin = q('plugin'), hardware = q('box'), sessions = q('sessions');
      if (!plugin && !hardware && !sessions) return say('Pick at least one thing to follow.', 'bad');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say('That email does not look complete. Check it and try again.', 'bad');
      if (!q('consent')) return say('Tick the box so we are allowed to email you.', 'bad');
      b.disabled = true; say('Sending...');
      try {
        const r = await fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ email, os: '', plugin, hardware, sessions, waitlist: hardware || sessions, consent: true, source: src + '-page' }) });
        if (!r.ok) throw new Error(r.status);
        f.reset(); say('You are in. We will write to you about what you picked.');
      } catch (err) { say('That did not go through. Check your connection and try again.', 'bad'); }
      b.disabled = false;
    });
  });
})();
