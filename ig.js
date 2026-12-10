// Shared Instagram profile embed. Use: <div class="igm"></div> (add data-nolink to skip the handle link under it)
(function () {
  const st = document.createElement('style');
  st.textContent = `.igm{margin-top:24px;max-width:420px;width:100%}
.igm iframe{display:block;width:100%;height:520px;border:0;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1px #cfc4ab}
.igm .igl{display:inline-flex;align-items:center;gap:10px;margin-top:12px;font-weight:700;color:inherit;text-decoration:none}
.igm .igl:hover{text-decoration:underline;text-underline-offset:4px}
@media(max-width:600px){.igm iframe{height:460px}}`;
  document.head.appendChild(st);
  const IC = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor"/></svg>';
  document.querySelectorAll('.igm').forEach(el => {
    el.innerHTML = '<iframe src="https://www.instagram.com/mahasoundsystems/embed/" title="@mahasoundsystems on Instagram" loading="lazy" scrolling="no" allowtransparency="true"></iframe>' +
      (el.hasAttribute('data-nolink') ? '' : '<a class="igl" href="https://instagram.com/mahasoundsystems" target="_blank" rel="noopener">' + IC + '@mahasoundsystems</a>');
  });
})();
