/* PM3 · tagueamento: consentimento (Consent Mode v2), GTM, atribuição de campanha e eventos na dataLayer.
   Guia completo em docs/TRACKING-GUIDE.md.

   gtm: vazio no protótipo (nada é medido). O pacote de produção (tools/gerar-producao.ps1) preenche com GTM-WW5K4VP.
   O GTM só carrega depois do "Aceitar": o banner promete que nada é carregado antes da escolha. */
(function(){
  const CFG = { gtm: 'GTM-WW5K4VP' };
  const w = window, d = document;
  w.dataLayer = w.dataLayer || [];
  function gtag(){ w.dataLayer.push(arguments); }

  /* ---------- consentimento ---------- */
  const TIPOS = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'];
  const estado = v => TIPOS.reduce((o, k) => (o[k] = v, o), {});
  const aceito = () => { try { return localStorage.getItem('pm3_consent') === 'aceitar'; } catch(e){ return false; } };
  const recusado = () => { try { return localStorage.getItem('pm3_consent') === 'recusar'; } catch(e){ return false; } };
  gtag('consent', 'default', Object.assign(estado('denied'), { functionality_storage: 'granted', security_storage: 'granted' }));
  gtag('set', 'ads_data_redaction', true);

  const carregaGTM = () => {
    if (!CFG.gtm || d.getElementById('pm3-gtm')) return;
    w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = d.createElement('script'); s.id = 'pm3-gtm'; s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + CFG.gtm;
    d.head.appendChild(s);
  };

  /* ---------- atribuição: a última campanha da visita acompanha a navegação até o formulário e o checkout ---------- */
  const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  const IDS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid', 'li_fat_id'];
  const CHAVE = 'pm3_atribuicao';
  const le = () => { try { return JSON.parse(sessionStorage.getItem(CHAVE)) || {}; } catch(e){ return {}; } };
  const grava = o => { try { sessionStorage.setItem(CHAVE, JSON.stringify(o)); } catch(e){} };
  const pega = (o, ks) => ks.reduce((r, k) => (o[k] && (r[k] = o[k]), r), {});
  const q = new URLSearchParams(location.search), daUrl = {};
  UTM.concat(recusado() ? [] : IDS).forEach(k => { if (q.get(k)) daUrl[k] = q.get(k); });
  if (Object.keys(daUrl).length) grava(daUrl);

  /* cookie pm3_utm: mesmo nome e formato da tag que já existe no GTM (90 dias), para as duas lerem o mesmo dado */
  const cookieUtm = () => { const m = d.cookie.match(/(?:^|; )pm3_utm=([^;]*)/); try { return m ? JSON.parse(decodeURIComponent(m[1])) || {} : {}; } catch(e){ return {}; } };
  const gravaCookie = () => {
    const u = pega(le(), UTM); if (!Object.keys(u).length) return;
    const val = UTM.reduce((o, k) => (o[k] = u[k] || '', o), {});
    const dom = /(^|\.)pm3\.com\.br$/.test(location.hostname) ? '; domain=.pm3.com.br' : '';
    d.cookie = 'pm3_utm=' + encodeURIComponent(JSON.stringify(val)) + '; expires=' + new Date(Date.now() + 90 * 864e5).toUTCString() + '; path=/; SameSite=Lax' + dom;
  };
  const apagaCookie = () => ['', '; domain=.pm3.com.br'].forEach(dom => { d.cookie = 'pm3_utm=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + dom; });
  const utms = () => { const s = pega(le(), UTM); return Object.keys(s).length ? s : (aceito() ? pega(cookieUtm(), UTM) : {}); };
  /* identificadores de clique (gclid, fbclid...) só seguem com consentimento; UTMs seguem sempre */
  const atribuicao = () => Object.assign({}, utms(), aceito() ? pega(le(), IDS) : {});

  /* ---------- decisão do banner ---------- */
  const decide = v => {
    if (v === 'aceitar'){ gtag('consent', 'update', estado('granted')); gravaCookie(); carregaGTM(); }
    else { gtag('consent', 'update', estado('denied')); apagaCookie(); grava(pega(le(), UTM)); }
  };
  if (aceito()) decide('aceitar');
  /* o layout.js grava a escolha no mesmo clique; aqui só reagimos a ela */
  d.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#consent [data-c]'); if (!b) return;
    const v = b.dataset.c; decide(v);
    evento('consent_choice', { consent_status: v === 'aceitar' ? 'granted' : 'denied' });
  });

  /* ---------- eventos ---------- */
  const limpa = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const PAG = d.body ? d.body.dataset.page || '' : '';
  const canon = (d.querySelector('link[rel=canonical]') || {}).href || location.href;
  const tipoPag = () => /^sprint-/.test(PAG) || /\/sprints\/.+\/.+\//.test(canon) || /(rag-para-produtos-de-ai|responsible-ai)\/$/.test(canon) ? 'curso-rapido'
    : /\/curso-[^/]+\/$/.test(canon) ? 'formacao' : /\/pos-tech\/[^/]+\/$/.test(canon) ? 'pos-tech'
    : /\/membership\/$/.test(canon) ? 'membership' : 'institucional';
  const tipo = tipoPag();
  function evento(nome, p){ w.dataLayer.push(Object.assign({ event: nome, page_type: tipo }, p)); }

  /* item da página, lido do JSON-LD (mesma fonte do Google) */
  const item = (() => {
    if (tipo === 'institucional') return null;
    let no = null;
    d.querySelectorAll('script[type="application/ld+json"]').forEach(s => { try { const j = JSON.parse(s.textContent);
      (j['@graph'] || [j]).forEach(n => { if (!no && (n['@type'] === 'Course' || n['@type'] === 'Product')) no = n; }); } catch(e){} });
    const i = { item_id: canon.replace(/\/$/, '').split('/').pop(), item_name: no ? no.name : limpa(d.title), item_brand: 'PM3', item_category: tipo };
    const of = no && [].concat(no.offers || [])[0];
    /* curso rápido não é vendido avulso: o preço no JSON-LD é o do Membership */
    if (of && of.price && tipo !== 'curso-rapido') i.price = +of.price;
    return i;
  })();
  if (item){
    const ec = { currency: 'BRL', items: [Object.assign({ quantity: 1 }, item)] }; if (item.price) ec.value = item.price;
    w.dataLayer.push({ ecommerce: null });
    evento('view_item', { ecommerce: ec });
  }

  const CHECKOUT = ['checkout.pm3.com.br', 'checkout.cursospm3.com.br'];
  const PLANO = { formacao: ['Formação PM3', 3299], membership: ['Membership PM3', 3599], 'cursos-rapidos': ['PM3 Cursos Rápidos', 1998] };
  const local = el => { const s = el.closest('#buybar, #subnav, .em-modal, .site-header, .site-footer, section[id], section[aria-labelledby], section');
    if (!s) return 'pagina';
    return s.matches('.site-header') ? 'header' : s.matches('.site-footer') ? 'footer' : s.matches('.em-modal') ? 'modal_ementa' : s.id || s.getAttribute('aria-labelledby') || 'secao'; };
  const url = a => { try { return new URL(a.getAttribute('href'), location.href); } catch(e){ return null; } };
  const ehZap = u => /(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname) || (u.hostname === 'go.pm3.com.br' && /^\/(whats|wpp|violeta)/i.test(u.pathname)) || (u.hostname === 'leva.la' && /^\/NM7FAX/i.test(u.pathname));

  /* leva a campanha até o checkout, sem trocar o que já estiver no link */
  const decora = a => {
    const u = url(a); if (!u || !CHECKOUT.includes(u.hostname)) return;
    const at = atribuicao(); let mudou = false;
    Object.keys(at).forEach(k => { if (!u.searchParams.get(k)){ u.searchParams.set(k, at[k]); mudou = true; } });
    if (mudou) a.setAttribute('href', u.toString());
  };
  const aoClicar = e => {
    const a = e.target.closest && e.target.closest('a[href], button'); if (!a || a.closest('#consent')) return;
    if (a.tagName === 'A') decora(a);
    const base = { cta_text: limpa(a.textContent) || limpa(a.getAttribute('aria-label')), cta_location: local(a) };
    const u = a.tagName === 'A' ? url(a) : null;
    if (u) base.link_url = u.origin + u.pathname;
    /* um clique gera um só evento, o mais específico */
    if (u && CHECKOUT.includes(u.hostname)){
      const p = PLANO[a.dataset.checkout] || [];
      return evento('checkout_click', Object.assign(base, { plan: a.dataset.checkout || '', plan_name: p[0] || '', value: p[1], currency: 'BRL', product_id: u.searchParams.get('product_id') || '', item_id: item ? item.item_id : '' }));
    }
    if (u && ehZap(u)) return evento('whatsapp_click', base);
    if (u && u.hostname === 'plataforma.cursospm3.com.br') return evento('login_click', base);
    if (u && u.hostname === 'comunidade.cursospm3.com.br') return evento('community_click', base);
    if (a.matches('[data-ementa]')) return; /* ementa.js envia ementa_abrir */
    if (a.matches('.f-card, .f-more')) return evento('select_item', Object.assign(base, { item_name: limpa((a.querySelector('h3') || a).textContent), cta_text: limpa((a.querySelector('.meta span') || a.querySelector('.btn') || {}).textContent) }));
    if (a.matches('#fx-mais, #ins-mais')) return evento('load_more', base);
    if (a.matches('a.btn, a.fq-btn')) return evento('cta_click', base);
  };
  d.addEventListener('click', aoClicar, true);
  d.addEventListener('auxclick', e => { if (e.button === 1) aoClicar(e); }, true);

  /* dúvidas abertas pela pessoa (a que já vem aberta não conta) */
  d.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest('summary'), det = s && s.parentElement;
    if (det && !det.open && det.closest('.faq, .fq-acc')) evento('faq_open', { question: limpa(s.textContent) });
  });

  /* formulários: início (primeiro campo preenchido); o lead só conta depois da confirmação do HubSpot (lead(), abaixo) */
  const nomeForm = f => f.closest('.em-modal') ? ((w.EMENTA || {}).tracking || 'ementa') : ({ lead: 'empresas', 'f-instrutor': 'instrutor', 'nf-busca': '' }[f.id] !== undefined ? { lead: 'empresas', 'f-instrutor': 'instrutor', 'nf-busca': '' }[f.id] : PAG);
  const iniciados = new WeakSet();
  d.addEventListener('input', e => { const f = e.target.form; if (!f || iniciados.has(f) || e.target.name === '_site') return; iniciados.add(f);
    const n = nomeForm(f); if (n) evento('form_start', { form_name: n }); });

  /* busca do catálogo, de instrutores e do FAQ: um evento por termo, quando a pessoa para de digitar */
  let tb = 0;
  d.addEventListener('input', e => { if (!e.target.matches || !e.target.matches('#q, #f-q, #fq')) return; clearTimeout(tb);
    tb = setTimeout(() => { const t = limpa(e.target.value); if (t.length > 2 && !/@|\d{6,}/.test(t)) evento('view_search_results', { search_term: t.toLowerCase() }); }, 1200); });

  const v = d.getElementById('cvVideo');
  if (v) v.addEventListener('play', () => evento('video_start', { video_title: limpa(v.getAttribute('aria-label')) }), { once: true });

  /* conversão de lead. No GTM atual (v531):
     - a tag "ouvinte HubSpot" transforma generate_lead em hubspot_form_submit, que dispara GA4, Google Ads, Meta, Bing e OpenAI;
     - ela ignora eventos a menos de 3 s do submit: zerar __lastHubspotOnceTs garante que o lead confirmado seja contado, uma vez;
     - as tags exigem o campo pm3_b2c_form_name_tracking na página: ele existe só durante o envio do evento. */
  const lead = (form, p) => {
    const i = d.createElement('input'); i.type = 'hidden'; i.name = 'pm3_b2c_form_name_tracking'; i.value = form; d.body.prepend(i);
    w.__lastHubspotOnceTs = 0;
    evento('generate_lead', Object.assign({ form_name: form, item_id: item ? item.item_id : '' }, p));
    setTimeout(() => i.remove(), 1500);
  };

  /* classes que os gatilhos de clique do GTM atual já procuram (sem efeito visual): mantêm o histórico dos eventos antigos */
  const marca = (s, c) => d.querySelectorAll(s).forEach(el => el.classList.add(c));
  marca('.site-header .nav', 'gtm-header-main-menu');
  marca('.site-footer .foot-top', 'gtm-footer-menu');
  marca('.site-header a[href*="plataforma.cursospm3.com.br"]', 'gtm-header-login');
  if (tipo === 'curso-rapido'){
    marca('a[data-checkout="cursos-rapidos"]', 'gtm-sprints-course-card-subscribe-sprints');
    marca('.faq', 'gtm-sprints-course-faq');
  }
  if (PAG === 'sprints') marca('#fx-grid .f-card', 'gtm-sprints-cards');

  w.PM3Track = { evento, lead, utms, atribuicao, temGTM: !!CFG.gtm };
})();
