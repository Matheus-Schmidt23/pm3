/* PM3 · PM3 para empresas · formulário de proposta (envio ao HubSpot) */
(function(){
  const form = document.getElementById('lead');
  if (!form) return;

  /* botões da página já marcam o interesse no formulário */
  document.querySelectorAll('[data-int]').forEach(a => a.addEventListener('click', () => {
    const r = form.querySelector(`input[name="interesse"][value="${a.dataset.int}"]`);
    if (r) r.checked = true;
  }));

  const LIVRES = /@(gmail|hotmail|outlook|live|yahoo|icloud|bol|uol|terra)\./i;
  const erro = (el, msg) => {
    const f = el.closest('.field'); if (!f) return;
    f.classList.toggle('err', !!msg);
    const h = f.querySelector('.help'); if (h) h.textContent = msg || '';
  };
  const valida = el => {
    const v = el.value.trim();
    if (el.required && !v) return erro(el, 'Campo obrigatório'), false;
    if (el.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return erro(el, 'E-mail inválido'), false;
    if (el.type === 'email' && LIVRES.test(v)) return erro(el, 'Use o seu e-mail corporativo'), false;
    if (el.type === 'tel' && v.replace(/\D/g, '').length < 10) return erro(el, 'Informe o DDD e o número'), false;
    if (el.name === 'nome' && !/\S\s+\S/.test(v)) return erro(el, 'Informe nome e sobrenome'), false;
    return erro(el, ''), true;
  };
  form.insertAdjacentHTML('beforeend', '<input type="text" name="_site" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">');
  form.querySelectorAll('input[required]:not([type=checkbox]),select[required]').forEach(el => el.addEventListener('blur', () => valida(el)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const campos = [...form.querySelectorAll('input[required]:not([type=checkbox]),select[required]')];
    const ok = campos.map(valida).every(Boolean);
    const lgpd = form.querySelector('input[name=lgpd]');
    if (!lgpd.checked){ window.pm3Aviso && window.pm3Aviso('Marque o consentimento para continuar'); }
    if (!ok || !lgpd.checked){ (campos.find(c => c.closest('.field').classList.contains('err')) || lgpd).focus(); return; }
    /* envio pelo PM3Forms (/assets/js/forms.js), nos campos do formulário do site atual no HubSpot.
       Interesse e desafio não têm campo lá: seguem no nome da página, que aparece no envio dentro do HubSpot */
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    const dados = () => {
      const c = window.PM3Forms.ler(form), partes = c.nome.split(/\s+/);
      const int = form.querySelector('input[name=interesse]:checked');
      const pagina = ['PM3 para empresas', int && 'Interesse: ' + int.closest('label').textContent.trim(), c.mensagem && 'Desafio: ' + c.mensagem].filter(Boolean).join(' | ');
      ['nome', 'interesse', 'mensagem', 'lgpd'].forEach(k => delete c[k]);
      c.firstname = partes.shift(); c.lastname = partes.join(' ');
      c.aceite_da_politica_de_privacidade__clonado_ = 'true';
      return [c, pagina];
    };
    const comForms = fn => window.PM3Forms ? Promise.resolve().then(fn)
      : new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/assets/js/forms.js?v=4'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }).then(fn);
    comForms(() => { const [c, pagina] = dados(); return window.PM3Forms.enviar('empresas', c, { form, pagina }); })
      .then(() => { form.classList.add('sent'); form.querySelector('.ok').focus?.(); })
      .catch(() => { window.pm3Aviso && window.pm3Aviso('Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.'); })
      .finally(() => { btn.disabled = false; });
  });
})();

/* Assessment: palavras se preenchem conforme a rolagem; *palavra* ganha destaque (mesmo efeito do manifesto do Membership) */
(function(){
  const fill = document.getElementById('asFill');
  if (!fill) return;
  fill.innerHTML = fill.textContent.trim().split(/\s+/).map(w => {
    const hl = /^\*.*\*[.,]?$/.test(w);
    return `<span class="w${hl ? ' hl' : ''}">${w.replace(/\*/g,'')}</span>`;
  }).join(' ');
  const ws = [...fill.querySelectorAll('.w')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches){ ws.forEach(w => w.classList.add('on')); return; }
  const pinta = () => {
    const r = fill.getBoundingClientRect(), vh = innerHeight;
    const p = Math.max(0, Math.min(1, (vh * .82 - r.top) / (r.height + vh * .38)));
    const k = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle('on', i < k));
  };
  addEventListener('scroll', pinta, { passive: true }); pinta();
})();
