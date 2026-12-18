/* PM3 · monta Formações, Sprints e /cursos/ a partir de catalogo.js.
   Roda antes de layout.js, para que entradas e notas peguem o conteúdo gerado. */
(function(){
  const { AREAS, FORMACOES, SPRINTS } = window.PM3_CATALOGO;
  const PAGE = document.body.dataset.page;
  const $ = s => document.querySelector(s);
  const arrow = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';
  const NIVEL = { 'Base': 1, 'Intermediário': 2, 'Avançado': 3 };
  const lvl = n => `<span class="lvl" aria-hidden="true">${[1,2,3].map(i => `<i class="${i <= NIVEL[n] ? 'on' : ''}"></i>`).join('')}</span>`;

  /* card do Membership no fim dos catálogos de Formações e Sprints */
  const membCard = (extra = '') => {
    const ok = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
    const itens = ['10 formações completas, com certificado', '+50 cursos rápidos', 'Mentorias e workshops ao vivo', 'Comunidade com +70 mil profissionais'];
    return `<a class="f-more${extra} reveal" href="/membership/">
      <div class="fm-copy"><small>Membership PM3</small><h3>Um ano para<span class="em">acelerar a sua carreira.</span></h3>
        <p>Acesso completo ao catálogo da PM3 por 12 meses. Você escolhe a ordem, a PM3 indica o caminho.</p>
        <ul class="fm-list">${itens.map(t => `<li>${ok}${t}</li>`).join('')}</ul></div>
      <div class="fm-price"><small>Assinatura anual</small><b><i>12x</i> R$ 299,92</b><span>ou R$ 3.599 à vista</span>
        <span class="btn btn-primary">Assinar o Membership ${arrow}</span><em>7 dias de garantia · acesso imediato</em></div></a>`;
  };
  /* ---------- /formacoes/ ---------- */
  if (PAGE === 'formacoes'){
    const ordem = ['ia','gestao','dados','marketing','design','lideranca'];
    /* catálogo: um card de venda por formação, filtrável por área */
    const nomeA = a => AREAS[a].curto;
    const lista = ordem.flatMap(a => FORMACOES.filter(f => f.area === a));
    /* mesmo card do Membership (cards-formacao.css) */
    const ic = {
      h: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6V8l2.4 1.6"/></svg>',
      mod: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 1.8 14.2 5 8 8.2 1.8 5z"/><path d="m1.8 8 6.2 3.2L14.2 8"/><path d="m1.8 11 6.2 3.2 6.2-3.2"/></svg>',
      cert: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="6.2" r="4.2"/><path d="m5.6 9.6-1.1 4.8L8 12.8l3.5 1.6-1.1-4.8"/></svg>',
      go: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
    };
    $('#fx-chips').innerHTML = `<button type="button" class="on" data-f="">Todas <small>${lista.length}</small></button>` +
      ordem.map(a => `<button type="button" data-f="${a}">${nomeA(a)} <small>${FORMACOES.filter(f => f.area === a).length}</small></button>`).join('');
    $('#fx-grid').innerHTML = lista.map((f, i) => `<a class="f-card reveal${f.destaque === 'Comece aqui' ? ' feature' : ''}" data-a="${f.area}" data-d="${i % 3}" href="${f.url}">
      <div class="f-vis" style="background-image:url('/assets/capas/${f.capa}-800.jpg?v=3')" aria-hidden="true"></div>
      <div class="f-body"><div class="top"><span class="tag tag-area">${nomeA(f.area)}</span>${f.destaque ? `<span class="tag tag-yellow">${f.destaque}</span>` : ''}</div>
        <h3>${f.nome}</h3><p>${f.quem}</p>
        <ul class="f-facts"><li>${ic.mod}${f.mod} módulos</li><li class="fc-cert">${ic.cert}Certificado</li></ul>
        <div class="meta"><span>Ver formação</span><span class="go">${ic.go}</span></div></div></a>`).join('') + membCard();
    const filtra = a => {
      document.querySelectorAll('#fx-chips button').forEach(b => b.classList.toggle('on', b.dataset.f === a));
      document.querySelectorAll('#fx-grid .f-card').forEach(c => c.hidden = !!a && c.dataset.a !== a);
      $('#fx-grid .f-more').hidden = !!a;
    };
    $('#fx-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtra(b.dataset.f); });
    document.querySelectorAll('[data-filtro]').forEach(l => l.addEventListener('click', () => filtra(l.dataset.filtro)));
  }

  /* ---------- /sprints/ ---------- */
  if (PAGE === 'sprints'){
    /* catálogo: um card por sprint (mesmo card de Formações), filtrável por vertical */
    const ordem = ['ia','gestao','dados','design','marketing','negocios','lideranca'];
    const nomeA = a => a === 'lideranca' ? 'Liderança' : a === 'ia' ? 'AI Skills' : AREAS[a].curto;  /* nas sprints, IA = linha AI Skills */
    const ic = {
      h: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6V8l2.4 1.6"/></svg>',
      cert: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="6.2" r="4.2"/><path d="m5.6 9.6-1.1 4.8L8 12.8l3.5 1.6-1.1-4.8"/></svg>',
      go: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
    };
    const lista = ordem.flatMap(a => SPRINTS.filter(s => s.area === a));
    $('#fx-chips').innerHTML = `<button type="button" class="on" data-f="">Todas <small>${lista.length}</small></button>` +
      ordem.map(a => `<button type="button" data-f="${a}">${nomeA(a)} <small>${SPRINTS.filter(s => s.area === a).length}</small></button>`).join('');
    $('#fx-grid').innerHTML = lista.map((s, i) => `<a class="f-card reveal${s.destaque ? ' feature' : ''}" data-a="${s.area}" data-d="${i % 4}" href="${s.url}">
      <div class="f-vis" style="background-image:url('/assets/capas/sprints/${s.capa}.jpg')" aria-hidden="true"></div>
      <div class="f-body"><div class="top"><span class="tag tag-area">${s.tag || nomeA(s.area)}</span>${s.destaque ? '<span class="tag tag-yellow">' + s.destaque + '</span>' : ''}</div>
        <h3>${s.nome}</h3><p>${s.obj}</p>
        <ul class="f-facts"><li>${ic.h}Menos de 1 semana</li><li>${ic.cert}Certificado</li></ul>
        <div class="meta"><span>Ver curso</span><span class="go">${ic.go}</span></div></div></a>`).join('') + membCard(' f-more-full');
    /* mostra 12; "Carregar mais" abre todas as restantes de uma vez (respeitando o filtro) */
    const PAG = 12; let area = '', limite = PAG;
    $('#fx-grid').insertAdjacentHTML('afterend', '<div class="fx-more"><button type="button" class="btn btn-primary" id="fx-mais">Carregar mais cursos</button><small id="fx-cont"></small></div>');
    $('.fx-more').after($('#fx-grid .f-more'));
    const mostra = () => {
      const cards = [...document.querySelectorAll('#fx-grid .f-card')];
      const doFiltro = cards.filter(c => !area || c.dataset.a === area);
      cards.forEach(c => c.hidden = true);
      doFiltro.slice(0, limite).forEach(c => { c.hidden = false; c.classList.add('in'); });
      const resta = doFiltro.length - Math.min(limite, doFiltro.length);
      $('#fx-mais').hidden = resta <= 0;
      $('#fx-mais').textContent = `Carregar mais (${resta})`;
      $('#fx-cont').textContent = `Mostrando ${Math.min(limite, doFiltro.length)} de ${doFiltro.length}`;
    };
    const filtra = a => {
      area = a; limite = PAG;
      document.querySelectorAll('#fx-chips button').forEach(b => b.classList.toggle('on', b.dataset.f === a));
      mostra();
    };
    $('#fx-chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) filtra(b.dataset.f); });
    $('#fx-mais').addEventListener('click', () => { limite = Infinity; mostra(); });
    mostra();
    /* entrada por link (menu, rodapé, Membership): sprints.html#dados ativa o filtro da vertical e rola até o catálogo */
    /* rolagem própria, com aceleração suave (ease-in-out, ~1,1 s): o scroll-behavior do navegador é curto e seco demais para esse salto */
    /* o destino é recalculado a cada quadro: se imagens ou o ajuste do hero mexerem no layout durante a animação, ela ainda termina no catálogo */
    const navH = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
    const destino = el => el.getBoundingClientRect().top + scrollY - navH();
    let rolando = false;
    const rolaAte = el => {
      const de = scrollY, dist0 = destino(el) - de;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(dist0) < 2){ scrollTo(0, destino(el)); return; }
      const html = document.documentElement, antes = html.style.scrollBehavior; html.style.scrollBehavior = 'auto';
      const dur = Math.min(1400, 700 + Math.abs(dist0) * .35), t0 = performance.now();
      const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      let andou = false; rolando = true;
      const passo = now => {
        andou = true;
        const t = Math.min(1, (now - t0) / dur);
        scrollTo(0, de + (destino(el) - de) * ease(t));
        if (t < 1) requestAnimationFrame(passo); else { html.style.scrollBehavior = antes; rolando = false; }
      };
      requestAnimationFrame(passo);
      /* aba em segundo plano (sem quadros de animação): vai direto ao ponto em vez de ficar parado */
      setTimeout(() => { if (!andou){ scrollTo(0, destino(el)); html.style.scrollBehavior = antes; rolando = false; } }, 350);
    };
    const entraNaArea = a => {
      if (!ordem.includes(a)) return false;
      filtra(a);
      const alvo = document.getElementById('catalogo');
      if (alvo) rolaAte(alvo);
      return true;
    };
    /* abertura vinda de outra página (sprints.html#dados): filtra na hora e começa a descer logo, sem esperar todas as imagens carregarem */
    const area0 = location.hash.slice(1);
    if (ordem.includes(area0)){
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      filtra(area0);
      let mexeu = false;
      const marca = () => { if (!rolando) mexeu = true; };
      addEventListener('wheel', marca, { passive: true }); addEventListener('touchmove', marca, { passive: true });
      setTimeout(() => entraNaArea(area0), 250);
      /* se o layout ainda mudou até o load (fontes, imagens), corrige a posição, a menos que a pessoa já tenha rolado */
      addEventListener('load', () => setTimeout(() => {
        const alvo = document.getElementById('catalogo');
        if (alvo && !mexeu && !rolando && Math.abs(destino(alvo) - scrollY) > 24) rolaAte(alvo);
      }, 100));
    }
    /* menu ou rodapé clicado já dentro de sprints.html: o endereço pode não mudar (mesma categoria, ou filtro trocado nos chips),
       então o clique é tratado aqui: fecha o menu, aplica o filtro e desce até o catálogo */
    document.addEventListener('click', e => {
      const l = e.target.closest('a[href]'); if (!l || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const u = new URL(l.getAttribute('href'), location.href);
      if (u.pathname !== location.pathname) return;
      const a = u.hash.slice(1); if (!ordem.includes(a)) return;
      e.preventDefault();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      document.body.style.overflow = ''; document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
      if (location.hash !== '#' + a) history.pushState(null, '', '#' + a);
      entraNaArea(a);
    });
    addEventListener('hashchange', () => entraNaArea(location.hash.slice(1)));
  }

  /* ---------- /cursos/ ---------- */
  if (PAGE === 'cursos'){
    /* pós: mesmos textos e capas oficiais da FIAP usados na página da Pós Tech */
    const POS = [
      { nome: 'Digital Product Management', capa: 'digital-product-management', area: 'gestao', obj: 'Desenvolva estratégias para gerenciar todas as fases do ciclo de vida de um produto digital, da concepção ao go-to-market.' },
      { nome: 'IA para Negócios', capa: 'ia-para-negocios', area: 'ia', obj: 'Desenvolva uma visão integrada de negócios e entenda como a IA pode potencializar sua gestão e performance.' },
      { nome: 'Tech Management', capa: 'tech-management', area: 'negocios', obj: 'Uma jornada completa para impulsionar sua carreira como Tech Lead, gerando mais valor para os negócios.' }
    ];
    const ITENS = [
      ...FORMACOES.map(f => ({ tipo: 'formacao', nome: f.nome, area: f.area, h: f.h, mod: f.mod, txt: f.quem, url: f.url, dest: f.destaque, capa: `/assets/capas/${f.capa}-800.jpg?v=3` })),
      ...POS.map(p => ({ tipo: 'pos', nome: p.nome, area: p.area, h: null, txt: p.obj, url: `https://postech.fiap.com.br/curso/${p.capa}`, capa: `/assets/capas/pos-fiap/${p.capa}.webp` })),
      ...SPRINTS.map(s => ({ tipo: 'sprint', nome: s.nome, area: s.area, h: s.h, txt: s.obj, url: s.url, dest: s.destaque || '', tag: s.tag, capa: `/assets/capas/sprints/${s.capa}.jpg` })),
    ];
    const TIPOS = { formacao: 'Formação', sprint: 'Curso rápido', pos: 'Pós Tech' };
    const DUR = { curta: ['Até 5 horas', h => h != null && h <= 5], media: ['De 6 a 15 horas', h => h > 5 && h <= 15], longa: ['Mais de 15 horas', h => h > 15] };
    const st = { q: '', tipo: new Set(), area: new Set(), dur: '', ord: 'rel' };

    /* filtros renderizados com contagem */
    const cnt = (k, v) => ITENS.filter(i => k === 'dur' ? DUR[v][1](i.h) : i[k] === v).length;
    const opt = (name, type, v, lb) => `<label class="fopt"><input type="${type}" name="${name}" value="${v}"><span class="bx"></span><span class="lb">${lb}</span><small>${cnt(name, v)}</small></label>`;
    $('#f-tipo').innerHTML = Object.entries(TIPOS).map(([v, l]) => opt('tipo','checkbox',v,l)).join('');
    $('#f-area').innerHTML = Object.keys(AREAS).filter(a => ITENS.some(i => i.area === a)).map(a => opt('area','checkbox',a,AREAS[a].nome)).join('');
    if ($('#f-dur')) $('#f-dur').innerHTML =Object.entries(DUR).map(([v, [l]]) => opt('dur','radio',v,l)).join('');
    if (matchMedia('(max-width:860px)').matches) document.querySelector('.filters').open = false;

    /* mesmos cards de Formações, Sprints e Pós Tech (cards-formacao.css) */
    const ic = {
      h: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.6V8l2.4 1.6"/></svg>',
      mod: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 1.8 14.2 5 8 8.2 1.8 5z"/><path d="m1.8 8 6.2 3.2L14.2 8"/><path d="m1.8 11 6.2 3.2 6.2-3.2"/></svg>',
      cert: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="6.2" r="4.2"/><path d="m5.6 9.6-1.1 4.8L8 12.8l3.5 1.6-1.1-4.8"/></svg>',
      go: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'
    };
    const VER = { formacao: 'Ver formação', sprint: 'Ver curso', pos: 'Ver a pós' };
    const card = i => {
      const pos = i.tipo === 'pos';
      const vis = pos
        ? `<div class="f-vis fv-fiap" style="background-image:url('${i.capa}')" aria-hidden="true"><span class="fv-lock">PÓS TECH <i></i> <img src="/assets/logo/pm3-logo-branco.svg" alt="" class="fv-pm3"></span><b class="fv-name">${i.nome}</b><span class="fv-sub">FIAP + Alura + PM3</span></div>`
        : `<div class="f-vis" style="background-image:url('${i.capa}')" aria-hidden="true"></div>`;
      const facts = pos
        ? `<li>${ic.cert}Pós-graduação reconhecida pelo MEC</li>`
        : (i.mod ? `<li>${ic.mod}${i.mod} módulos</li>` : `<li>${ic.h}Menos de 1 semana</li>`) + `<li>${ic.cert}Certificado</li>`;
      return `<a class="f-card c-${i.tipo}${i.dest === 'Comece aqui' ? ' feature' : ''}" href="${i.url}"${pos ? ' target="_blank" rel="noopener"' : ''}>${vis}
        <div class="f-body"><div class="top"><span class="tag tag-tipo">${TIPOS[i.tipo]}</span><span class="tag tag-area">${i.tag || AREAS[i.area].curto}</span></div>
        <h3>${i.nome}</h3><p>${i.txt}</p><ul class="f-facts">${facts}</ul>
        <div class="meta"><span>${VER[i.tipo]}</span><span class="go">${ic.go}</span></div></div></a>`;
    };
    /* mostra 24 cards; "Carregar mais" abre o restante de uma vez */
    const PAG = 24; let limite = PAG;
    $('#cgrid').insertAdjacentHTML('afterend', '<div class="fx-more"><button type="button" class="btn btn-primary" id="fx-mais">Carregar mais</button><small id="fx-cont"></small></div>' + membCard(' f-more-full'));
    $('#fx-mais').addEventListener('click', () => { limite = Infinity; render(); });

    const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
    const render = () => {
      let r = ITENS.filter(i =>
        (!st.q || sem(i.nome + ' ' + i.txt).includes(sem(st.q))) &&
        (!st.tipo.size || st.tipo.has(i.tipo)) && (!st.area.size || st.area.has(i.area)) &&
        (!st.dur || DUR[st.dur][1](i.h)));
      if (st.ord === 'menor') r = [...r].sort((a, b) => (a.h ?? 999) - (b.h ?? 999));
      if (st.ord === 'maior') r = [...r].sort((a, b) => (b.h ?? -1) - (a.h ?? -1));
      if (st.ord === 'az') r = [...r].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      const filtrando = st.q || st.tipo.size || st.area.size || st.dur;
      $('#cnt').innerHTML = `${r.length} <span>${r.length === 1 ? 'curso' : 'cursos'}${filtrando ? (r.length === 1 ? ' encontrado' : ' encontrados') : ' no catálogo'}</span>`;
      $('#cgrid').innerHTML = r.length ? r.map((i, k) => k < limite ? card(i) : card(i).replace('<a class', '<a hidden class')).join('')
        : `<div class="empty"><b>Nenhum curso com esses filtros</b>Remova um filtro ou busque outro termo.</div>`;
      const resta = Math.max(0, r.length - limite);
      $('#fx-mais').hidden = !resta;
      $('#fx-mais').textContent = `Carregar mais (${resta})`;
      $('#fx-cont').textContent = r.length ? `Mostrando ${Math.min(limite, r.length)} de ${r.length}` : '';
      const chips = [...st.tipo].map(v => ['tipo', v, TIPOS[v]]).concat([...st.area].map(v => ['area', v, AREAS[v].curto]), st.dur ? [['dur', st.dur, DUR[st.dur][0]]] : []);
      $('#active').innerHTML = chips.map(([k, v, l]) => `<button type="button" data-k="${k}" data-v="${v}">${l}</button>`).join('');
      $('#fcount').textContent = chips.length ? `(${chips.length})` : '';
    };
    const sync = () => document.querySelectorAll('.fopt input').forEach(inp => {
      inp.checked = inp.name === 'dur' ? st.dur === inp.value : st[inp.name].has(inp.value); });

    document.querySelector('.filters').addEventListener('change', e => {
      const t = e.target; if (!t.name) return;
      if (t.name === 'dur') st.dur = t.value; else t.checked ? st[t.name].add(t.value) : st[t.name].delete(t.value);
      limite = PAG; render();
    });
    $('#active').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === 'dur') st.dur = ''; else st[b.dataset.k].delete(b.dataset.v); sync(); limite = PAG; render(); });
    $('#fclear').addEventListener('click', () => { st.tipo.clear(); st.area.clear(); st.dur = ''; sync(); limite = PAG; render(); });
    $('#q').addEventListener('input', e => { st.q = e.target.value.trim(); limite = PAG; render(); });
    $('#ord').addEventListener('change', e => { st.ord = e.target.value; limite = PAG; render(); });
    /* atalhos do hero: filtram por formato e descem até o catálogo */
    document.querySelectorAll('[data-tipo]').forEach(l => l.addEventListener('click', () => {
      st.tipo.clear(); st.tipo.add(l.dataset.tipo); sync(); limite = PAG; render(); }));

    /* entrada por link: /cursos/?tipo=sprint&area=dados (no protótipo, via hash) */
    const p = new URLSearchParams(location.hash.slice(1));
    (p.get('tipo') || '').split(',').filter(v => TIPOS[v]).forEach(v => st.tipo.add(v));
    (p.get('area') || '').split(',').filter(v => AREAS[v]).forEach(v => st.area.add(v));
    /* busca vinda de outra página (ex.: a 404): /cursos/?q=... */
    if (p.get('q')){ st.q = p.get('q').trim(); $('#q').value = st.q; }
    sync(); render();
  }
})();
