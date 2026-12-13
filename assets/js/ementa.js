/* PM3 · download da ementa: modal de captura. Formações: envio real ao formulário HubSpot de cada curso e PDF liberado em seguida
   Replica o formulário atual do site (HubSpot): nome, e-mail*, WhatsApp*, área de interesse,
   mais os campos ocultos segmento, UTMs e form_name_tracking. */
(function(){
  const gatilhos = [...document.querySelectorAll('[data-ementa]')];
  if (!gatilhos.length) return;

  const AREAS = ['Gestão de Produto', 'Inteligência Artificial', 'Marketing & Growth', 'Dados & Analytics', 'Design', 'Outros'];
  const cfg = window.EMENTA || {};
  const curso = cfg.curso || 'este curso';
  const tracking = cfg.tracking || 'ementa';
  /* Formulários de ementa do site atual (HubSpot, conta 21748317), um por formação, conferidos em 13/12/2026.
     guid = formulário; rastreio = valor do campo oculto pm3_b2c_form_name_tracking; pdf = redirecionamento
     configurado no HubSpot depois do envio. Se o time trocar o PDF no HubSpot, vale o link que o HubSpot devolver. */
  const PDF = 'https://materias.pm3.com.br/hubfs/%5BPM3%5D%20Arquivos/%5BPM3%5D%20B2C/Materiais%20ricos/Ementas/';
  const HUBSPOT = {
    'ementa cpm':  { guid: '0b7f669e-9985-4903-88d4-94d83ab4457d', rastreio: 'ementa cpm',  pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Management%20da%20PM3.pdf' },
    'ementa cpd':  { guid: '1494ab82-5cb4-437a-8ef1-c62ddb0705b7', rastreio: 'ementa cpd',  pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Discovery%20da%20PM3.pdf' },
    'ementa cpl':  { guid: '81560071-6461-4335-b558-46a2a76c7b2e', rastreio: 'ementa cpl',  pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Leadership%20da%20PM3.pdf' },
    'ementa cpg':  { guid: 'ab2097d6-bd83-4070-b1fb-2163f08b3aa6', rastreio: 'ementa cpg',  pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Growth%20da%20PM3.pdf' },
    'ementa cpmk': { guid: '2490a055-a14a-4e6d-b4ed-2a32988027ca', rastreio: 'ementa cppm', pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Marketing%20da%20PM3.pdf' },
    'ementa cpa':  { guid: '9086f9b8-734f-41c5-87da-d67f95771f17', rastreio: 'ementa cpa',  pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Analytics%20da%20PM3.pdf' },
    'ementa ad':   { guid: 'c4db0dc6-38e7-4433-8c3e-a535b66f15aa', rastreio: 'ementa cad',  pdf: PDF + 'Ementa%20do%20Curso%20de%20Analista%20de%20Dados%20da%20PM3.pdf' },
    'ementa cpde': { guid: '40a95dbc-c53e-416c-aec7-8242450d450b', rastreio: 'ementa cp10', pdf: PDF + 'Ementa%20do%20Curso%20de%20Product%20Design%20da%20PM3.pdf' },
    'ementa ais':  { guid: '189bed29-fd47-4637-a061-310ec534de16', rastreio: 'ementa curso ia product specialist', pdf: PDF + 'Ementa%20do%20Curso%20AI%20Product%20Specialist.pdf' },
    'ementa aipb': { guid: '86f50b46-c7a9-41b1-91f0-24cfde076763', rastreio: 'ementa curso ia product builder',    pdf: PDF + 'Ementa_AIPB%201%20(1)%20(1).pdf' }
  };
  const hs = HUBSPOT[tracking] || null;
  const stats = cfg.stats || '';
  const capa = cfg.capa || '';
  const rotulo = cfg.rotulo || 'Ementa em PDF', titulo = cfg.titulo || 'Quer ver mais? Baixe a ementa completa', chamada = cfg.chamada || 'Preencha os dados e receba a ementa do curso.', botao = cfg.botao || 'Baixar ementa', pronto = cfg.pronto || 'Tudo certo! Sua ementa está pronta';
  const topicos = cfg.topicos || ['Todos os módulos e tópicos', 'Carga horária e conteúdo de cada módulo', 'Professores e cases de cada módulo'];
  const ICON_OK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 8.5 3 3 7-7"/></svg>';

  const el = document.createElement('div');
  el.className = 'em-modal';
  el.id = 'em-modal';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'em-modal-t');
  el.setAttribute('data-nota', 'No site atual, o botão abre um formulário HubSpot com nome, e-mail*, WhatsApp* e área de interesse, e envia os campos ocultos pm3__segmento=B2C, UTMs e pm3_b2c_form_name_tracking ("ementa cpm" na página de Product Management). Manter os mesmos campos e nomes para não quebrar a base de leads nem as automações. Nas formações o envio é real, cada uma no seu formulário (mapa HUBSPOT acima); sprints e pós seguem simulados.');
  el.innerHTML =
    '<div class="em-back" data-fechar></div>' +
    '<div class="em-box">' +
      '<button type="button" class="em-x" data-fechar aria-label="Fechar"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m3 3 10 10M13 3 3 13"/></svg></button>' +
      '<div class="em-side">' +
        (capa ? '<div class="em-cover" style="background-image:url(\'' + capa + '\')" role="img" aria-label="Capa de ' + curso + '"></div>' : '') +
        '<div class="in"><span class="tag">' + rotulo + '</span><h3>' + curso + '</h3>' +
        '<ul>' + topicos.map(t => '<li>' + ICON_OK + t + '</li>').join('') + '</ul></div>' +
      '</div>' +
      '<div class="em-main">' +
        '<div class="em-form-wrap">' +
          '<h2 id="em-modal-t">' + titulo + '</h2>' +
          '<p class="sub">' + chamada + (stats ? ' ' + stats : '') + '</p>' +
          '<form class="em-form" novalidate>' +
            '<div class="em-field"><label for="em-nome">Nome</label><input id="em-nome" name="firstname" type="text" autocomplete="given-name"></div>' +
            '<div class="em-field"><label for="em-email">Seu melhor e-mail<i>*</i></label><input id="em-email" name="email" type="email" autocomplete="email" inputmode="email" required><span class="msg">Informe um e-mail válido.</span></div>' +
            '<div class="em-field"><label for="em-zap">Número de WhatsApp<i>*</i></label><input id="em-zap" name="hs_whatsapp_phone_number" type="tel" autocomplete="tel" inputmode="tel" placeholder="(11) 99999-9999" required><span class="msg">Informe um número com DDD.</span></div>' +
            '<div class="em-field"><label for="em-area">Em qual área você quer aprofundar seus conhecimentos?</label><select id="em-area" name="pm3_b2c_area_de_interesse"><option value="">Selecione</option>' + AREAS.map(a => '<option>' + a + '</option>').join('') + '</select></div>' +
            '<button class="btn btn-primary btn-em" type="submit"><svg class="ic-doc" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2h7l4 4v12H5z"/><path d="M12 2v4h4M10.5 9v5M8.2 12l2.3 2.3 2.3-2.3"/></svg>' + botao + '</button>' +
            '<p class="em-legal">Ao baixar, você aceita receber contato da PM3 sobre este curso. Veja a <a href="politica-de-privacidade.html" target="_blank">Política de Privacidade</a>.</p>' +
          '<input type="text" name="_site" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
          '</form>' +
        '</div>' +
        '<div class="em-ok" aria-live="polite">' +
          '<span class="tick">' + ICON_OK + '</span>' +
          '<h2>' + pronto + '</h2>' +
          '<p class="sub">' + (hs ? 'Clique no botão abaixo para abrir o PDF.' : 'Enviamos uma cópia para o seu e-mail. Se preferir, baixe agora.') + '</p>' +
          '<a class="btn btn-primary btn-em" href="' + (hs ? hs.pdf : '#baixar-pdf') + '"' + (hs ? ' target="_blank" rel="noopener"' : '') + ' data-baixar><svg class="ic-doc" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2h7l4 4v12H5z"/><path d="M12 2v4h4M10.5 9v5M8.2 12l2.3 2.3 2.3-2.3"/></svg>Baixar o PDF</a>' +
          '<p class="alt">Ficou com dúvida sobre o curso? <a href="#investimento" data-fechar>Veja como se inscrever</a>.</p>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(el);

  const box = el.querySelector('.em-box'), form = el.querySelector('form');
  const campo = n => form.elements[n];
  let origem = null;

  const foco = () => [...el.querySelectorAll('button,a[href],input,select')].filter(e => e.offsetParent !== null);
  const abrir = (de, onde) => {
    origem = de;
    box.classList.remove('sent');
    form.reset();
    el.querySelectorAll('.em-field').forEach(f => f.classList.remove('err'));
    el.classList.add('open');
    document.body.classList.add('em-lock');
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'ementa_abrir', form_name_tracking: tracking, posicao: onde || 'desconhecida' });
    setTimeout(() => campo('firstname').focus(), 60);
  };
  const fechar = () => {
    el.classList.remove('open');
    document.body.classList.remove('em-lock');
    if (origem) origem.focus();
  };

  gatilhos.forEach(g => g.addEventListener('click', e => { e.preventDefault(); abrir(g, g.dataset.ementa); }));
  el.addEventListener('click', e => { if (e.target.closest('[data-fechar]')) fechar(); });
  el.querySelector('[data-baixar]').addEventListener('click', e => { if (hs) return; e.preventDefault(); if (window.pm3Aviso) window.pm3Aviso('No site real: o PDF da ementa é baixado aqui'); });
  addEventListener('keydown', e => {
    if (!el.classList.contains('open')) return;
    if (e.key === 'Escape') fechar();
    if (e.key === 'Tab'){
      const f = foco(); if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
    }
  });

  /* máscara simples de telefone brasileiro */
  campo('hs_whatsapp_phone_number').addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11);
    e.target.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
      : d.length > 6 ? d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3')
      : d.length > 2 ? d.replace(/(\d{2})(\d{0,5})/, '($1) $2') : d;
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = campo('email'), zap = campo('hs_whatsapp_phone_number');
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    const okZap = zap.value.replace(/\D/g, '').length >= 10;
    email.closest('.em-field').classList.toggle('err', !okEmail);
    zap.closest('.em-field').classList.toggle('err', !okZap);
    if (!okEmail){ email.focus(); return; }
    if (!okZap){ zap.focus(); return; }
    const q = new URLSearchParams(location.search);
    const carga = {
      firstname: campo('firstname').value.trim(), email: email.value.trim(), hs_whatsapp_phone_number: zap.value,
      pm3_b2c_area_de_interesse: campo('pm3_b2c_area_de_interesse').value,
      pm3__segmento: 'B2C', pm3_b2c_form_name_tracking: hs ? hs.rastreio : tracking
    };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(k => carga[k] = q.get(k) || '');
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'ementa_enviar', form_name_tracking: tracking });
    /* envio pelo PM3Forms (assets/js/forms.js): formações, sprints e pós têm formulários diferentes no HubSpot */
    const chave = /^ementa sprint/.test(tracking) ? 'ementa-sprint' : /^ebook pos/.test(tracking) ? 'ebook-pos' : 'ementa';
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    comForms(() => window.PM3Forms.enviar(chave, carga, { form, guid: hs && hs.guid }))
      .then(r => {
        /* o HubSpot devolve o redirecionamento configurado no formulário (o PDF); se vier, ele vale */
        const url = r && r.resposta && r.resposta.redirectUri;
        if (hs && url) el.querySelector('[data-baixar]').href = url;
        box.classList.add('sent'); box.scrollTop = 0; el.querySelector('.em-ok .btn').focus(); })
      .catch(() => { window.pm3Aviso && window.pm3Aviso('Não foi possível enviar agora. Tente de novo em instantes.'); })
      .finally(() => { btn.disabled = false; });
  });
  /* carrega o forms.js só quando alguém envia (evita mais um script nas 58 páginas com ementa) */
  function comForms(fn){
    if (window.PM3Forms) return Promise.resolve().then(fn);
    return new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'assets/js/forms.js?v=2'; s.onload = ok; s.onerror = erro; document.head.appendChild(s); }).then(fn);
  }
})();
