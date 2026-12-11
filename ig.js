// Shared Instagram strip (Alex 10 Dec: no profile embed, just a strip). Use: <div class="igm"></div>
(function () {
  const st = document.createElement('style');
  st.textContent = `.igm{margin-top:20px;max-width:540px;width:100%}
.igm .igs{display:flex;align-items:center;gap:12px;min-height:62px;padding:0 20px;font-size:20px;border:1.5px solid currentColor;border-radius:999px;color:inherit;text-decoration:none;font-weight:700;opacity:.9}
.igm .igs small{font-size:17px;font-weight:400;opacity:.8;margin-left:auto;white-space:nowrap}
.igm .igs b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:480px){.igm .igs{font-size:17px;gap:10px;padding:0 16px;min-height:54px}.igm .igs .ft{display:none}.igm .igs small{font-size:20px}}
.igm .igs:hover{opacity:1}.igm .igs:hover b{text-decoration:underline;text-underline-offset:4px}`;
  document.head.appendChild(st);
  const IC = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor"/></svg>';
  document.querySelectorAll('.igm').forEach(el => {
    el.innerHTML = '<a class="igs" href="https://instagram.com/mahasoundsystems" target="_blank" rel="noopener">' + IC + '<b>@mahasoundsystems</b><small><span class="ft">Follow the build </span>→</small></a>';
  });
})();
