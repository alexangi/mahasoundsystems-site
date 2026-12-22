// Shared sign-up. One headline per page (Alex 16 Dec, direction A): the page says "Follow the build.", the card only adds data-title when it stands alone (same fields and Formspree endpoint as the DULU page).
// Use: <div class="su" data-src="home" data-pick="sessions"></div>  (pick: plugin, box, sessions, or all = sessions form + VST plugin tick; data-nobox leaves the box tick out)
(function () {
  const URL = 'https://formspree.io/f/xpprqayq';
  const css = `.su{background:var(--birch,#e8e0ce);color:var(--birch-ink,#1e1d1b);border-radius:14px;padding:clamp(22px,3vw,40px);max-width:640px}
.su.on-birch{background:#f3eee2;box-shadow:inset 0 0 0 1px #cfc4ab}
.su h3{font-size:clamp(28px,3vw,44px);font-weight:900;font-stretch:112%;line-height:1.1;margin:0 0 8px}
.su p{margin:0 0 18px;max-width:32em;font-size:clamp(15px,1.2vw,18px)}
.su form{display:grid;gap:14px}
.su{min-width:0;color-scheme:light}.su form,.su fieldset{min-width:0}.su fieldset{border:0;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.su legend{font:600 semi-expanded 11px Archivo,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--rust,#9a4a1f);margin-bottom:10px}
.su fieldset label{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:16px 14px 14px;border:1.5px solid #c4b99f;border-radius:12px;background:rgba(255,255,255,.35);cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
.su fieldset label:hover{transform:translateY(-2px);border-color:var(--birch-ink,#1e1d1b)}
.su fieldset input{position:absolute;opacity:0;pointer-events:none}
.su fieldset svg{width:34px;height:34px;color:var(--rust,#9a4a1f)}
.su fieldset label>span{display:grid;gap:4px}.su fieldset b{font-size:16px;font-weight:800;line-height:1.15}
.su fieldset small{font-size:13px;line-height:1.3;opacity:.75;padding-right:4px}.su fieldset label>span{padding-right:14px}
.su fieldset label::after{content:"";position:absolute;top:12px;right:12px;width:20px;height:20px;border-radius:50%;border:1.5px solid #b3a88e;background:#fff}
.su fieldset label:has(input:checked){border-color:var(--rust,#9a4a1f);background:#fff;box-shadow:0 0 0 1px var(--rust,#9a4a1f)}
.su fieldset label:has(input:checked)::after{border-color:var(--rust,#9a4a1f);background:var(--rust,#9a4a1f) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3.2 3L15 7' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% no-repeat}
.su fieldset label:has(input:focus-visible){outline:2px solid var(--rust,#9a4a1f);outline-offset:2px}
@media(max-width:520px){.su fieldset{grid-template-columns:1fr}.su fieldset label{flex-direction:row;align-items:center;padding:12px 44px 12px 12px}.su fieldset label>span{display:grid;gap:2px}}
.su .row{display:flex;gap:8px;flex-wrap:wrap}.su input[type=email]{flex:1 1 180px;min-width:0;min-height:56px;font:inherit;font-size:17px;padding:0 16px;border:1.5px solid var(--birch-ink,#1e1d1b);border-radius:4px;background:#fff;color:#1e1d1b}
.su button{min-height:56px;padding:0 26px;font:inherit;font-size:17px;font-weight:800;border:0;border-radius:4px;background:var(--birch-ink,#1e1d1b);color:var(--birch,#e8e0ce);cursor:pointer}
.su .tick{display:flex;gap:12px;align-items:center;font-size:14.5px;cursor:pointer;min-height:44px}.su .tick input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--rust,#9a4a1f)}
.su .osp{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.su .osp[hidden]{display:none}.su .osp>span{font:600 semi-expanded 11px Archivo,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--rust,#9a4a1f);margin-right:4px;flex-basis:100%}
.su .osp label{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border:1.5px solid #c4b99f;border-radius:999px;background:rgba(255,255,255,.35);font-weight:700;cursor:pointer}.su .osp label:has(input:checked){border-color:var(--rust,#9a4a1f);background:#fff;box-shadow:0 0 0 1px var(--rust,#9a4a1f)}.su .osp input{width:18px;height:18px;margin:0;accent-color:var(--rust,#9a4a1f)}
.su .msg{min-height:1.2em;margin:0;font-size:14px}.su .msg:empty{display:none}.su form>.sr-only{position:absolute}.su .msg.bad{color:#a12a12}
.su .alt{margin:12px 0 0;font-size:14px}.su .pv{margin:8px 0 0;font-size:12.5px;line-height:1.45;opacity:.8!important}.su .alt a{color:inherit}
.su fieldset{grid-template-columns:1fr!important;gap:0!important}.su fieldset label{flex-direction:row!important;align-items:flex-start!important;gap:12px!important;padding:10px 0!important;border:0!important;border-top:1px solid #c4b99f!important;border-radius:0!important;background:none!important;box-shadow:none!important;transform:none!important}.su fieldset label:last-of-type{border-bottom:1px solid #c4b99f!important}.su fieldset input{position:static!important;opacity:1!important;pointer-events:auto!important;width:20px;height:20px;margin:2px 0 0;flex:none;accent-color:var(--rust,#9a4a1f)}.su fieldset svg,.su fieldset label::after{display:none!important}.su fieldset label>span{display:block!important;padding:0!important}.su fieldset b{display:inline;font-size:16px}.su fieldset small{display:inline;font-size:14px;opacity:.7}.su fieldset small::before{content:" \\00b7  "}
.su p,.su .alt,.su span{color:var(--birch-ink,#1e1d1b)!important;opacity:1!important}.su .msg.bad{color:#a12a12!important}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.querySelectorAll('.su').forEach((el, n) => {
    const pick = el.dataset.pick || 'plugin', src = el.dataset.src || 'site', id = 'su' + n;
    const IC = {"plugin": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"3\" y=\"6\" width=\"26\" height=\"20\" rx=\"3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M7 19l3-5 3 7 3-10 3 8 3-4 3 4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>", "box": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"11\" y=\"2.5\" width=\"10\" height=\"27\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"8\" r=\"2.4\" fill=\"currentColor\"/><circle cx=\"16\" cy=\"14\" r=\"2.4\" fill=\"currentColor\"/><circle cx=\"16\" cy=\"21\" r=\"1.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><circle cx=\"16\" cy=\"25.5\" r=\"1\" fill=\"currentColor\"/></svg>", "sessions": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 19v-3a11 11 0 0 1 22 0v3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/><rect x=\"4\" y=\"18\" width=\"6\" height=\"10\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><rect x=\"22\" y=\"18\" width=\"6\" height=\"10\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/></svg>"};
    const pub = el.dataset.pick === 'sessions';
    const all = el.dataset.pick === 'all'; // public form + a third tick for the VST plugin + standalone app (Alex 16 Dec)
    const off = (el.dataset.off || '').split(' ');   // data-off="plugin": that tick starts empty
    const box = (k, t, d) => `<label><input type="checkbox" name="${k}" ${off.includes(k) ? '' : 'checked'}>${IC[k]}<span><b>${t}</b><small>${d}</small></span></label>`;
    el.innerHTML = `${el.dataset.title ? '<h3>' + el.dataset.title + '</h3>' : ''}<p>Tick what you want to follow. We write to you only about that.</p>
<form novalidate><fieldset><legend>I am interested in</legend>${all ? box('box', 'New builds', 'Follow what MAHA builds next') + box('sessions', 'Listening sessions', 'Hear DERU in a room') + box('plugin', 'VST plugin + standalone app', el.dataset.when || 'Free, Windows and Mac') : pub ? box('box', 'New builds', 'Follow what MAHA builds next') + box('sessions', 'Listening sessions', 'Hear DERU in a room') : box('plugin', 'The free VST plugin and standalone app', 'Beta for your DAW or rekordbox') + (el.dataset.nobox ? '' : box('box', 'The prototype build', 'Follow the box being made')) + box('sessions', 'Listening sessions', 'Hear DERU and DULU in a room')}</fieldset>
<div class="osp" ${pub || off.includes('plugin') ? "hidden " : ""}role="radiogroup" aria-label="My computer is"><span>My computer is</span><label><input type="radio" name="os${n}" value="windows">Windows</label><label><input type="radio" name="os${n}" value="mac">Mac</label></div>
<label class="tick"><input type="checkbox" name="consent"><span>Email me about what I picked. I can unsubscribe at any time.</span></label>
<label class="sr-only" for="${id}e">Email</label><div class="row"><input id="${id}e" type="email" autocomplete="email" placeholder="you@example.com" required><button type="submit">Count me in</button></div>
<p class="msg" role="status" aria-live="polite"></p></form>
<p class="alt">Or follow on Instagram: <a href="https://instagram.com/mahasoundsystems">@mahasoundsystems</a></p>
<p class="pv">We keep only your email and what you ticked, to write to you about that. Nothing is shared or sold. Reply to any email, or DM us, and we delete it.</p>`;
    const f = el.querySelector('form'), m = el.querySelector('.msg'), b = el.querySelector('button');
    const say = (t, c) => { m.textContent = t; m.className = 'msg ' + (c || ''); };
    const osr = el.querySelector('.osp');
    if (!pub) f.querySelector('input[name=plugin]').addEventListener('change', e => { osr.hidden = !e.target.checked; });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const q = k => { const i = f.querySelector(`input[name=${k}]`); return !!(i && i.checked); };
      const email = f.querySelector('input[type=email]').value.trim(), plugin = q('plugin'), hardware = q('box'), sessions = q('sessions');
      if (!plugin && !hardware && !sessions) return say('Pick at least one thing to follow.', 'bad');
      if (plugin && !f.querySelector(`input[name=os${n}]:checked`)) return say('Pick Windows or Mac so the right VST plugin comes to you.', 'bad');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say('That email does not look complete. Check it and try again.', 'bad');
      if (!q('consent')) return say('Tick the box so we are allowed to email you.', 'bad');
      b.disabled = true; say('Sending...');
      try {
        const r = await fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ email, os: plugin ? f.querySelector(`input[name=os${n}]:checked`).value : '', plugin, hardware, sessions, waitlist: hardware || sessions, consent: true, source: src + '-page' }) });
        if (!r.ok) throw new Error(r.status);
        f.reset(); osr.hidden = pub || off.includes('plugin'); say(plugin ? 'You are in. We email you the VST plugin when the free release is out.' : 'You are in. We will write to you about what you picked.');
      } catch (err) { say('That did not go through. Check your connection and try again.', 'bad'); }
      b.disabled = false;
    });
  });
})();
