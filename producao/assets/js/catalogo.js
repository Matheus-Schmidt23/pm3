/* PM3 · catálogo do protótipo: uma fonte só para Formações, Sprints e /cursos/.
   Fonte: 00. DADOS PM3/Catálogo de cursos (formações e catalogo-sprints.md, jul/2026).
   No site real, isto vem do CMS e é renderizado no servidor (HTML pronto para o Google). */
window.PM3_CATALOGO = (function(){
  const AREAS = {
    gestao:    { nome: 'Gestão de produtos', curto: 'Produto' },
    ia:        { nome: 'Inteligência artificial', curto: 'IA' },
    dados:     { nome: 'Dados', curto: 'Dados' },
    design:    { nome: 'Design', curto: 'Design' },
    marketing: { nome: 'Marketing', curto: 'Marketing' },
    negocios:  { nome: 'Negócios', curto: 'Negócios' },
    lideranca: { nome: 'Liderança e habilidades humanas', curto: 'Liderança' }
  };

  /* formações: horas e módulos da página atual do Membership */
  const FORMACOES = [
    { nome: 'Product Management', area: 'gestao', h: 37, mod: 6, nivel: 'Base', capa: 'product-manager', aprende: ['Product Market Fit','Discovery na era da IA','Dados e analytics'], url: '/curso-product-manager/', destaque: 'Comece aqui',
      quem: 'Para quem está entrando em produto ou quer consolidar estratégia, discovery e execução.' },
    { nome: 'Product Discovery', area: 'gestao', h: 26, mod: 5, nivel: 'Intermediário', capa: 'product-discovery', aprende: ['Problemas e oportunidades','Desenho e teste de soluções','Discovery contínuo'], url: '/curso-product-discovery/',
      quem: 'Para validar hipóteses e reduzir o risco de produto antes de construir.' },
    { nome: 'Product Leadership', area: 'lideranca', h: 29, mod: 5, nivel: 'Avançado', capa: 'product-leadership', aprende: ['Visão e estratégia','Gestão de pessoas','Estratégia de portfólio'], url: '/curso-product-leadership/',
      quem: 'Para PMs plenos e sêniores que assumem pessoas e decisões de alto nível.' },
    { nome: 'AI Product Builder', area: 'ia', h: null, mod: 6, nivel: 'Intermediário', capa: 'ai-product-builder', aprende: ['Automações com n8n','Agentes com Claude Code','Aplicações com Lovable'], url: '/curso-ai-product-builder/', destaque: 'IA na prática',
      quem: 'Para ir além do uso de IA e construir automações, agentes e aplicações.' },
    { nome: 'AI Product Specialist', area: 'ia', h: 40, mod: 5, nivel: 'Intermediário', capa: 'ai-product-specialist', aprende: ['Base técnica de IA','IA aplicada ao produto','Confiabilidade e segurança'], url: '/curso-ai-product-specialist/',
      quem: 'Para aplicar IA de forma estratégica na construção e priorização de produto.' },
    { nome: 'Product Analytics', area: 'dados', h: 21, mod: 6, nivel: 'Intermediário', capa: 'product-analytics', aprende: ['Métricas de produto','Experimentos e testes','Dados para stakeholders'], url: '/curso-product-analytics/',
      quem: 'Para usar dados com segurança: métricas certas, experimentos e stakeholders.' },
    { nome: 'Analista de Dados', area: 'dados', h: 74, mod: 6, nivel: 'Base', capa: 'analista-de-dados', aprende: ['Arquitetura e governança','Estatística aplicada','Visualização de dados'], url: '/curso-analista-dados/',
      quem: 'Para migrar para dados ou estruturar a base técnica de análise.' },
    { nome: 'Product Growth', area: 'marketing', h: 44, mod: 7, nivel: 'Intermediário', capa: 'product-growth', aprende: ['Aquisição e ativação','Retenção e recomendação','Monetização'], url: '/curso-product-growth/',
      quem: 'Para dominar aquisição, ativação, retenção, recomendação e monetização.' },
    { nome: 'Product Marketing', area: 'marketing', h: 36, mod: 5, nivel: 'Intermediário', capa: 'product-marketing', aprende: ['Inteligência de mercado','Posicionamento','Pricing e go-to-market'], url: '/curso-product-marketing/',
      quem: 'Para especializar-se em posicionamento e go-to-market na interface com produto.' },
    { nome: 'Product Design', area: 'design', h: 79, mod: 6, nivel: 'Intermediário', capa: 'product-design', aprende: ['Design estratégico','Pesquisa e enquadramento','Interfaces e validação'], url: '/curso-product-design/',
      quem: 'Para designers e PMs que precisam dominar o processo de design, da pesquisa à interface.' }
  ];

  /* sprints: catálogo consolidado (43 itens; Tecnologia para Product Managers fora até ter página) */
  const S = (nome, area, h, obj, url) => ({ nome, area, h, obj, url: url || '#' });
  const SPRINTS = [
    S('Fundamentos de Gestão de Produtos','gestao',12,'As fases da gestão de produtos, da oportunidade ao discovery, priorização e entrega.','/sprints/gestao-produtos/curso-fundamentos-gestao-produtos/'),
    S('Roadmap de Produto e Priorização','gestao',7,'Técnicas de priorização e roadmaps estratégicos orientados a resultados.','/sprints/gestao-produtos/curso-roadmap-produto-priorizacao/'),
    S('Técnicas de Pesquisa','gestao',11,'Métodos qualitativos e quantitativos para validar hipóteses sobre usuários e mercado.','/sprints/design/curso-tecnicas-pesquisa/'),
    S('PRD: Documento de Requisitos de Produto','gestao',3,'O PRD na prática para alinhar equipes e definir problemas.','/sprints/gestao-produtos/curso-de-prd-tecnicas-para-documentacao-de-requisitos/'),
    S('Product Operations: fundamentos','gestao',4,'As bases para implementar Product Operations com foco no cliente.','/sprints/gestao-produtos/curso-product-operations-fundamentos/'),
    S('Product Operations: estratégias avançadas','gestao',4,'Estruturar, posicionar e escalar Product Operations com impacto mensurável.','/sprints/gestao-produtos/curso-product-operations-estrategias-avancadas/'),
    S('Métodos de Análise de Dados','dados',9,'Estatística aplicada, funil, cohorts, correlações e experimentos.','/sprints/dados/curso-metodos-de-analise-de-dados/'),
    S('Power BI: análises avançadas','dados',6,'Projetos de BI do zero, com relatórios e dashboards avançados.','/sprints/dados/curso-de-power-bi-analises-avancadas/'),
    S('Excel: além das fórmulas','dados',5,'Análise de cenários, funções condicionais e dashboards no Excel.','/sprints/dados/curso-de-excel-alem-das-formulas/'),
    S('Métricas de Negócios Digitais','dados',5,'Indicadores financeiros, de produto e de marketing ligados à estratégia.','/sprints/dados/curso-de-metricas-de-negocios-digitais/'),
    S('Análise de dados com Python','dados',4,'Manipulação e análise exploratória com Python e Pandas.','/sprints/dados/curso-de-analise-de-dados-com-python/'),
    S('Visualização de dados e Design de Dashboards','dados',4,'Narrativas visuais e dashboards interativos no Looker Studio.','/sprints/dados/curso-de-visualizacao-de-dados-e-design-de-dashboards/'),
    S('Experimentação com Teste A/B','dados',3,'Do planejamento à interpretação de testes A/B com rigor estatístico.','/sprints/dados/curso-de-experimentacao-com-teste-a-b/'),
    S('SQL para Manipulação e Análise de Dados','dados',2,'Consultar, filtrar e manipular bancos relacionais para decidir.','/sprints/dados/curso-de-sql-para-manipulacao-e-analise-de-dados/'),
    S('Lei Geral de Proteção de Dados Pessoais','dados',2,'Diretrizes da LGPD para conformidade no tratamento de dados.','/sprints/dados/curso-de-lei-geral-de-protecao-de-dados-pessoais/'),
    S('Problem Solving na Prática','dados',2,'Diagnosticar problemas, formular hipóteses e desenhar soluções.','/sprints/dados/curso-de-problem-solving-transforme-problemas-em-solucoes/'),
    S('Identificando vieses e armadilhas em análises','dados',2,'Reconhecer armadilhas analíticas e mitigar vieses cognitivos.','/sprints/dados/curso-identificando-vieses-e-armadilhas-em-analises/'),
    S('Design Thinking','design',5,'Mapear problemas, idear soluções e testar protótipos focados no cliente.','/sprints/design/curso-design-thinking/'),
    S('Design de Serviço','design',5,'Jornadas, blueprints e ecossistemas de serviço alinhados à estratégia.','/sprints/design/curso-design-servico/'),
    S('UI Design','design',3,'Interfaces visuais funcionais, com estética e usabilidade.','/sprints/design/curso-ui-design/'),
    S('Go-to-market: lançamento de produtos digitais','marketing',11,'Planos de GTM do posicionamento à mensuração pós-lançamento.','/sprints/marketing/curso-de-go-to-market-lancamento-de-produtos-digitais/'),
    S('Fundamentos de Product Growth','marketing',10,'Product-led growth e frameworks de retenção e escala.','/sprints/marketing/curso-de-fundamentos-de-product-growth/'),
    S('Fundamentos de Product Marketing','marketing',7,'Posicionamento, inteligência de mercado e lançamentos.','/sprints/marketing/curso-de-fundamentos-de-product-marketing/'),
    S('Estratégia de Aquisição de clientes','marketing',4,'Escolher entre modelos sales-led, marketing-led e product-led.','/sprints/design-e-produto/curso-de-estrategia-de-aquisicao-de-clientes/'),
    S('Sales Enablement','marketing',3,'Processos, treinamentos e conteúdos alinhados entre marketing e vendas.','/sprints/marketing/curso-de-sales-enablement/'),
    S('Gestão de Resultados com OKRs','negocios',10,'Definir, desdobrar, acompanhar e revisar OKRs.','/sprints/negocios/curso-de-gestao-de-resultados-com-okrs/'),
    S('Metodologias Ágeis','negocios',6,'Mentalidade ágil, Scrum e Kanban na gestão de times e projetos.','/sprints/negocios/curso-de-metodologias-ageis/'),
    S('Gestão de Processos','negocios',5,'Mapeamento BPMN, gargalos e automação de fluxos.','/sprints/negocios/curso-gestao-de-processos/'),
    S('Educação Corporativa na prática','lideranca',6,'T&D, onboarding, PDIs e mensuração de ROI.','/sprints/lideranca-habilidades-humanas/curso-de-educacao-corporativa-na-pratica/'),
    S('Estratégias de Negociação para Líderes','lideranca',4,'Negociação avançada, mediação e gestão de conflitos.','/sprints/lideranca-habilidades-humanas/curso-de-estrategias-de-negociacoes-para-lideres/'),
    S('Comunicação assertiva no trabalho','lideranca',4,'Comunicação assertiva e não violenta para fortalecer conexões.','/sprints/lideranca-habilidades-humanas/curso-de-comunicacao-assertiva-no-ambiente-de-trabalho/'),
    S('Apresentação de slides profissionais','lideranca',4,'Estrutura e design para apresentações claras e persuasivas.','/sprints/lideranca-habilidades-humanas/curso-de-apresentacao-de-slides-profissionais/'),
    S('Diversidade e inclusão no trabalho','lideranca',4,'Ações estratégicas de diversidade, equidade e inclusão.','/sprints/lideranca-habilidades-humanas/curso-de-praticas-de-diversidade-e-inclusao-no-trabalho/'),
    S('Produtividade no trabalho remoto','lideranca',4,'Planejamento e gestão do tempo no modelo flexível.','/sprints/lideranca-habilidades-humanas/curso-de-produtividade-no-trabalho-remoto/'),
    S('Gestão de tempo e produtividade','lideranca',4,'Organizar a rotina e priorizar tarefas de alto impacto.','/sprints/lideranca-habilidades-humanas/curso-de-gestao-de-tempo-e-produtividade/'),
    S('Liderança e trabalho em equipe','lideranca',4,'União do time, distribuição de tarefas e confiança.','/sprints/lideranca-habilidades-humanas/curso-de-lideranca-e-trabalho-em-equipe/'),
    S('Saúde mental no trabalho para líderes','lideranca',4,'Ambientes psicologicamente seguros e gestão do estresse.','/sprints/lideranca-habilidades-humanas/curso-de-saude-mental-no-trabalho-para-lideres/'),
    S('Delegação e engajamento de equipes','lideranca',4,'Matrizes de delegação e maturidade do time.','/sprints/lideranca-habilidades-humanas/curso-de-delegacao-e-engajamento-de-equipes/'),
    S('Como dar feedback construtivo','lideranca',4,'Estruturas para dar e receber feedbacks acionáveis.','/sprints/lideranca-habilidades-humanas/curso-de-como-dar-feedback-construtivo-e-eficiente/'),
    S('Inteligência emocional para líderes','lideranca',3,'Autoconsciência e empatia para decidir e liderar.','/sprints/lideranca-habilidades-humanas/curso-de-inteligencia-emocional-para-lideres/'),
    S('Inteligência emocional no trabalho','lideranca',3,'Inteligências socioemocionais para comunicação e saúde mental.','/sprints/lideranca-habilidades-humanas/curso-de-inteligencia-emocional-no-trabalho/'),
    S('Oratória para apresentações de impacto','lideranca',3,'Voz, corpo e discurso para falar com segurança.','/sprints/lideranca-habilidades-humanas/curso-de-oratoria-para-apresentacoes-de-impacto/'),
    S('Técnicas de negociação','lideranca',3,'Método Harvard, perfis comportamentais e persuasão.','/sprints/lideranca-habilidades-humanas/curso-de-tecnicas-de-negociacao/'),
    /* AI Skills: no site atual em pré-venda (descubra.pm3.com.br/ai-skills); no site novo entram como sprints */
    S('RAG para produtos de IA','ia',4,'Produtos de IA mais confiáveis: busca, curadoria de fontes, avaliação e custo, sem programar.','/rag-para-produtos-de-ai/'),
    S('Responsible AI','ia',3,'Riscos, vieses e fairness na prática, com o case da Skyscanner.','/responsible-ai/')
  ];

  /* capa de cada sprint (/assets/capas/sprints/), na mesma ordem da lista acima */
  const CAPAS = ['fundamentos-gestao-produtos','roadmap-priorizacao','tecnicas-pesquisa','prd','product-ops-fundamentos','product-ops-avancado','metodos-analise-dados','power-bi','excel','metricas-negocios','python','visualizacao-dashboards','teste-ab','sql','lgpd','problem-solving','vieses-analises','design-thinking','design-servico','ui-design','go-to-market','product-growth','product-marketing','aquisicao','sales-enablement','okrs','metodologias-ageis','gestao-processos','educacao-corporativa','negociacao-lideres','comunicacao-assertiva','apresentacao-slides','diversidade-inclusao','trabalho-remoto','gestao-tempo','lideranca-equipe','saude-mental','delegacao','feedback','ie-lideres','ie-trabalho','oratoria','tecnicas-negociacao','rag-produtos-ia','responsible-ai'];
  SPRINTS.forEach((s, i) => { s.capa = CAPAS[i]; });
  /* só a porta de entrada de produto leva o selo e o card em destaque */
  SPRINTS.forEach(s => { if (s.capa === 'fundamentos-gestao-produtos') s.destaque = 'Comece aqui'; });
  /* os cursos de IA (RAG e Responsible AI) são a linha AI Skills: é o que aparece na tag do card */
  SPRINTS.forEach(s => { if (s.area === 'ia') s.tag = 'AI Skills'; });

  return { AREAS, FORMACOES, SPRINTS };
})();
