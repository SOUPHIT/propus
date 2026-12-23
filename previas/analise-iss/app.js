/* Dados verificados (23/12/2026) + Interatividade da Página de Análise ISS */
const AUDIT_FINDINGS = [
  {
    id: 1,
    prioridade: "Crítica",
    problema: "Widget gamificado natalino ('JOGUE AQUI! +') sobrepondo logo de cliente em site B2B de infraestrutura crítica",
    evidencia: "Captura real 1440×900 de latam.issivs.com/pt/ (23/12/2026): selo flutuante com personagem Noel no canto inferior direito cobrindo parcialmente o logo 'METRÔ'.",
    impacto: "Quebra imediata de autoridade institucional diante de diretores portuários, governos e integradores enterprise.",
    correcao: "Remover widgets promocionais/gamificados de páginas institucionais e substituir por CTA discreto de agendamento técnico ou WhatsApp corporativo.",
    dificuldade: "Baixa (minutos no CMS)",
    resultado: "Recuperação imediata de credibilidade executiva e eliminação de sobreposição visual."
  },
  {
    id: 2,
    prioridade: "Crítica",
    problema: "Lentidão severa na página comercial de Portos (/pt/portos/) e excesso de peso HTML",
    evidencia: "Medição ao vivo com curl + wc -c: /pt/portos/ levou 6,62 s para responder (266.175 B descomprimidos, 53 scripts); home /pt/ pesa 344.709 B (6,9× acima de 50 KB) com 57 scripts e 88 requisições; global issivs.com pesa 712.141 B.",
    impacto: "Alta taxa de abandono no celular 4G (executivo em viagem ou pátio portuário) e penalização em Core Web Vitals/SEO.",
    correcao: "Substituir páginas pesadas de WordPress/Elementor por landing pages enxutas (< 50 KB HTML), eliminar scripts ociosos e aplicar cache de borda em /pt/portos/.",
    dificuldade: "Média (2–5 dias)",
    resultado: "Tempo de resposta abaixo de 0,5 s e carregamento fluido em redes móveis portuárias."
  },
  {
    id: 3,
    prioridade: "Crítica",
    problema: "Subtítulo da dobra inicial (Hero) com baixo contraste sobre fundo azul escuro animado",
    evidencia: "Inspeção visual dos prints reais 1440×900 e 390×844 de latam.issivs.com/pt/: texto 'O SecurOS® transforma o vídeo...' em cinza fino sobre blueprint escuro, abaixo do padrão WCAG AA (4,5:1).",
    impacto: "Dificulta a leitura da proposta de valor nos primeiros 3 segundos, sobretudo em telas sob luz natural no celular.",
    correcao: "Aplicar cor #D8E6F5 ou #E6F0FA com peso 500 e scrim escuro calibrado atrás da coluna de texto.",
    dificuldade: "Baixa (CSS)",
    resultado: "Legibilidade imediata WCAG AA (contraste > 7:1) em desktop e mobile."
  },
  {
    id: 4,
    prioridade: "Alta",
    problema: "Erros de console e scripts de terceiros falhando em toda visita (visitorqueue.com)",
    evidencia: "Playwright 1440px e 390px: 2 erros de console 'Failed to load resource: net::ERR_CONNECTION_CLOSED' em p.visitorqueue.com e personalisation.visitorqueue.com; networkidle estourado em 45 s.",
    impacto: "Trava métricas de carregamento, desperdiça banda e indica manutenção defasada de tags de rastreamento.",
    correcao: "Auditar Google Tag Manager/WordPress e remover ou atualizar a integração quebrada do VisitorQueue.",
    dificuldade: "Baixa",
    resultado: "Console limpo (0 erros JS/rede) e estabilidade total no carregamento."
  },
  {
    id: 5,
    prioridade: "Alta",
    problema: "Ausência total de WhatsApp ou canal direto local para o mercado brasileiro",
    evidencia: "Análise estática e DOM de latam.issivs.com/pt/: 0 links wa.me ou WhatsApp; única conversão é formulário genérico 'AGENDAR UMA DEMO'.",
    impacto: "Fricção comercial no Brasil, onde executivos de terminais e integradores preferem contato rápido com especialista local.",
    correcao: "Adicionar botão secundário de contato direto com pré-qualificação por vertical (Portos / Cidades / Indústria) roteando para o time Brasil.",
    dificuldade: "Baixa",
    resultado: "Aumento de leads qualificados e redução do tempo entre interesse e reunião técnica."
  },
  {
    id: 6,
    prioridade: "Alta",
    problema: "Vazamento de espanhol dentro das páginas em português (/pt/, /pt/portos/, /pt/securos-cargo-pt/)",
    evidencia: "HTML ao vivo: slug em espanhol na home /pt/ ('/pt/blog/portfolio-item/unificacion-y-modernizacion-de-la-seguridad-en-quintana-roo-2/') e termos em espanhol detectados no corpo de /pt/portos/ e /pt/securos-cargo-pt/.",
    impacto: "Passa impressão de tradução incompleta e reduz relevância em buscas orgânicas em português no Brasil.",
    correcao: "Revisar tradução completa, localizar slugs de URLs para PT-BR e destacar cases brasileiros (ex.: Docas do Ceará) na primeira dobra de /pt/portos/.",
    dificuldade: "Baixa–Média",
    resultado: "Consistência editorial PT-BR e melhor ranqueamento orgânico no Brasil."
  },
  {
    id: 7,
    prioridade: "Média",
    problema: "Meta descriptions acima do limite ideal em /pt/ e /pt/portos/",
    evidencia: "Medição HTML: home /pt/ tem meta description com 169 caracteres e /pt/portos/ com 165 caracteres (ideal: 140–155 chars para não truncar no Google).",
    impacto: "Corte da chamada comercial nos resultados do Google (SERP), reduzindo a taxa de cliques (CTR).",
    correcao: "Reescrever meta descriptions entre 142 e 152 caracteres destacando SecurOS® Cargo, OCR de contêineres e operação LatAm.",
    dificuldade: "Baixa",
    resultado: "Snippets completos e mais persuasivos na busca orgânica."
  },
  {
    id: 8,
    prioridade: "Média",
    problema: "Falta de ferramenta interativa de valor (simulador de ROI/Gate ou diagnóstico portuário)",
    evidencia: "Tanto latam.issivs.com/pt/portos/ quanto /pt/securos-cargo-pt/ oferecem apenas texto descritivo e formulário padrão — nenhuma calculadora ou demonstração interativa.",
    impacto: "O site não diferencia a ISS de concorrentes que também mostram PDFs estáticos; desperdiça a chance de engajar diretores de operações.",
    correcao: "Incorporar o Simulador Interativo de Risco, Eficiência de Gate e ROI Portuário (já construído no Cockpit ISS) como isca executiva.",
    dificuldade: "Média (já prototipado na Parte 1)",
    resultado: "Diferenciação imediata frente aos 8 concorrentes globais e reuniões comerciais muito mais qualificadas."
  }
];

const COMPETITORS = [
  {
    name: "Genetec",
    pos: "Líder global em segurança física unificada (Canadá)",
    port: "Security Center (Omnicast VMS + Synergis controle de acesso + AutoVu LPR) + Mission Control",
    strengths: "Plataforma verdadeiramente unificada em um único diretório; altíssima reputação em cibersegurança e grandes infraestruturas (Hans Study 2026).",
    gaps: "OCR especializado de contêineres/ISO e inspeção de avaria exigem parceiros terceiros; licenciamento complexo e alto TCO.",
    issWin: "SecurOS® Cargo + UVSS nativos na mesma plataforma com custo-benefício mais competitivo em LatAm e suporte local ágil."
  },
  {
    name: "Milestone Systems",
    pos: "VMS plataforma aberta #1 em ecossistema (Dinamarca / Canon)",
    port: "XProtect + integração nativa com BriefCam (mesmo grupo Canon) e centenas de plugins",
    strengths: "Maior ecossistema de integrações e câmeras do mercado; forte presença em projetos consultivos e governos.",
    gaps: "Depende de terceiros para OCR portuário/contêiner e automação de gate; múltiplos fornecedores aumentam atrito de suporte.",
    issWin: "Entrega vertical pronta para portos (Cargo + Auto + UVSS) sem montar 'colcha de retalhos' de licenças."
  },
  {
    name: "Axis Communications",
    pos: "Referência premium em câmeras IP, radar e áudio (Suécia / Canon)",
    port: "Câmeras térmicas/anticorrosão marítima + radar perimetral + AXIS Camera Station",
    strengths: "Hardware mais respeitado em ambientes salinos/corrosivos e perímetros críticos; forte cibersegurança.",
    gaps: "AXIS Camera Station é voltado a médio porte; não substitui VMS enterprise + OCR portuário complexo.",
    issWin: "Parceria complementar: rodar IA SecurOS® sobre câmeras Axis já instaladas nos portos (zero troca de hardware)."
  },
  {
    name: "Hikvision",
    pos: "Maior fabricante global de CFTV por volume (China)",
    port: "Câmeras + HikCentral + soluções de perímetro/ANPR de entrada",
    strengths: "Preço agressivo em hardware e enorme capilaridade de distribuidores na América Latina.",
    gaps: "Restrições geopolíticas/compliance (NDAA) em terminais com operadores norte-americanos/europeus; analítica portuária menos profunda.",
    issWin: "Conformidade corporativa/ISPS sem risco NDAA + software agnóstico que aproveita câmeras diversas com IA superior."
  },
  {
    name: "Avigilon (Motorola)",
    pos: "Segurança enterprise ponta a ponta (EUA)",
    port: "Avigilon Unity / Alta + Appearance Search + rádios/ecossistema Motorola Solutions",
    strengths: "Integração forte com comunicação crítica (rádios/despacho) e busca forense rápida em vídeo.",
    gaps: "Ecossistema mais fechado ao hardware próprio; foco menor em OCR de contêiner/gate portuário na América Latina.",
    issWin: "Arquitetura aberta multi-câmera e módulos específicos de logística portuária (SecurOS® Cargo / UTSS / UVSS)."
  },
  {
    name: "BriefCam",
    pos: "Especialista global em analítica forense e VIDEO SYNOPSIS® (Grupo Canon/Milestone)",
    port: "Review, Respond e Research integrados a VMS parceiros (Milestone, Genetec etc.)",
    strengths: "Referência absoluta em investigação pós-evento (resumo rápido de horas de vídeo) e contagem/calor.",
    gaps: "Não é um VMS completo nem especialista em automação de gate/OCR ISO de contêineres.",
    issWin: "Unificação operacional em tempo real no gate e pátio (OCR + LPR + UVSS + VMS) com menor custo total de licenciamento."
  },
  {
    name: "Hanwha Vision",
    pos: "Fabricante sul-coreano em forte expansão (alternativa NDAA-compliant)",
    port: "Câmeras Wisenet AI na borda + VMS Wisenet WAVE / SSM",
    strengths: "Excelente custo-benefício com conformidade NDAA; forte adoção em projetos que substituem marcas chinesas.",
    gaps: "Foco principal continua em hardware; falta suíte madura de OCR portuário e automação de recintos alfandegados.",
    issWin: "Aliança estratégica: combinar câmeras Hanwha NDAA-compliant com a camada de inteligência portuária SecurOS®."
  },
  {
    name: "Camco Technologies",
    pos: "Líder mundial especialista em automação de gate portuário (Bélgica)",
    port: "Portais OCR (BoxCatcher), kiosks de motorista, Automatic Damage Inspection (ADI)",
    strengths: "Fato (WorldCargo News, dez/2026): mais de 1.000 portais OCR e 4.000 kiosks operando em 280 locais no mundo; padrão-ouro em grandes terminais.",
    gaps: "CAPEX elevado de portais físicos dedicados; foco estrito em gate/guindaste — não cobre segurança perimetral, CFTV geral nem VMS completo.",
    issWin: "Solução muito mais acessível para portos médios e recintos alfandegados LatAm, unindo OCR de gate + perímetro + segurança integral em 1 plataforma."
  }
];

const LATAM_PORTS = [
  { rank: 1, name: "Panamá Caribe (Colón: MIT/CCT/Cristóbal)", country: "Panamá", vol: "5,88M TEU (2025) · Panamá total 9,9M TEU (+3,6%)", trend: "Crescendo", rev: "Não divulgado", inv: "89,2% transbordo; Cristóbal +9% em 2025; modernização de pátios e controle aduaneiro.", cluster: "Caribe-Panamá" },
  { rank: 2, name: "Porto de Santos (SP)", country: "Brasil", vol: "5,90M TEU / 186,4M t (2025) vs 5,48M TEU (2024)", trend: "Crescendo", rev: "APS: lucro recorrente R$ 938,9M em 2025 (+22,3%)", inv: "Operando a ~90% da capacidade (6,5M TEU); Tecon Santos 10 em pauta; alta demanda por agilidade de gate.", cluster: "Brasil Sul-Sudeste" },
  { rank: 3, name: "Bahía de Cartagena (SPRC + Contecar)", country: "Colômbia", vol: "4,14M TEU (2025)", trend: "Crescendo", rev: "Não divulgado", inv: "Principal hub caribenho da Colômbia; forte investimento em segurança antinarcóticos e escaneamento.", cluster: "Caribe-Panamá" },
  { rank: 4, name: "Manzanillo (Colima)", country: "México", vol: "~3,9M TEU (2025) · Jan–Set/2026: 3,15M TEU (alta)", trend: "Crescendo", rev: "Não divulgado", inv: "Expansão Cuyutlán (Novo Manzanillo); gargalo severo de caminhões exige automação de gate/LPR.", cluster: "México" },
  { rank: 5, name: "Panamá Pacífico (Balboa + PSA Rodman)", country: "Panamá", vol: "Balboa 2,7M TEU (+2% em 2025); complexo ~4,0M TEU", trend: "Crescendo", rev: "Não divulgado", inv: "Eixo estratégico do Canal; integração multimodal ferrovia-porto e segurança ISPS reforçada.", cluster: "Caribe-Panamá" },
  { rank: 6, name: "El Callao (DP World + APM Terminals)", country: "Peru", vol: "3,32M TEU (2025, excl. Chancay)", trend: "Crescendo", rev: "Não divulgado", inv: "Expansão Muelle Bicentenario (DP World) e modernização Muelle Norte (APM); competição direta com Chancay.", cluster: "Pacífico Andino" },
  { rank: 7, name: "Guayaquil (Contecon + DP World Posorja)", country: "Equador", vol: "2,86M TEU (2025)", trend: "Crescendo", rev: "Não divulgado", inv: "Forte pressão por segurança física, controle de acesso de contêineres refrigerados e rastreabilidade.", cluster: "Pacífico Andino" },
  { rank: 8, name: "Lázaro Cárdenas", country: "México", vol: "~2,2M–2,4M TEU (2025) · alta confirmada Jan–Set/2026", trend: "Crescendo", rev: "Não divulgado", inv: "Corredor nearshoring/automotivo com ferrovia direta aos EUA; expansão de terminais especializados.", cluster: "México" },
  { rank: 9, name: "Kingston (KFTL)", country: "Jamaica", vol: "~2,1M–2,2M TEU (2025, est. ranking regional)", trend: "Estável", rev: "Não divulgado", inv: "Hub de transbordo caribenho operado pela CMA CGM; foco em produtividade de cais e segurança.", cluster: "Cone Sul / Outros" },
  { rank: 10, name: "Buenos Aires (TRP / Exolgan / Bactssa)", country: "Argentina", vol: "2,09M TEU (2025)", trend: "Estável", rev: "Não divulgado", inv: "Debate de novas concessões e modernização tecnológica dos acessos rodoviários urbanos.", cluster: "Cone Sul / Outros" },
  { rank: 11, name: "Paranaguá (TCP / Portos do Paraná)", country: "Brasil", vol: ">1,5M TEU (2024) · 11,5M t (2025) · recorde 154,8k TEU nov/26", trend: "Crescendo", rev: "Não divulgado", inv: "5.502 tomadas reefer (meta 6.000 até 2028); R$ 5,7M em expansão elétrica; projeção +5% em 2026.", cluster: "Brasil Sul-Sudeste" },
  { rank: 12, name: "Porto Itapoá (SC)", country: "Brasil", vol: "1,50M TEU (2025) vs 1,20M TEU (2024, +25%)", trend: "Crescendo", rev: "Receita Op. Líquida R$ 1,43 bi em 2025 (+17%)", inv: "Maior terminal de contêineres do Sul (ANTAQ); pátio altamente digitalizado e expansão contínua.", cluster: "Brasil Sul-Sudeste" },
  { rank: 13, name: "San Antonio (STI / DP World)", country: "Chile", vol: "STI >1,0M TEU (14º ano seguido); complexo ~1,8M TEU", trend: "Crescendo", rev: "Não divulgado", inv: "Megaprojeto Puerto Exterior; foco chileno em automação e segurança logística (US$ 13 bi no eixo regional).", cluster: "Pacífico Andino" },
  { rank: 14, name: "Caucedo (DP World)", country: "Rep. Dominicana", vol: "~1,4M–1,5M TEU (est. regional)", trend: "Crescendo", rev: "Não divulgado", inv: "Expansão do parque logístico e hub de distribuição caribenho; alto padrão DP World em automação.", cluster: "Cone Sul / Outros" },
  { rank: 15, name: "Limón-Moín (APM Terminals)", country: "Costa Rica", vol: "~1,3M–1,4M TEU (est. regional)", trend: "Crescendo", rev: "Não divulgado", inv: "Terminal moderno focado em exportação refrigerada; forte demanda por controle de contêineres.", cluster: "Cone Sul / Outros" },
  { rank: 16, name: "Veracruz", country: "México", vol: "~1,2M–1,3M TEU (est. regional)", trend: "Crescendo", rev: "Não divulgado", inv: "Expansão da Bahía Norte (Novo Porto de Veracruz); novos gates rodoviários e ferroviários.", cluster: "México" },
  { rank: 17, name: "Buenaventura (TCBUEN / Aguadulce / SPRBUN)", country: "Colômbia", vol: "~1,2M–1,3M TEU (est. regional)", trend: "Estável", rev: "Não divulgado", inv: "Principal porta do Pacífico colombiano; necessidade crítica de videomonitoramento perimetral e OCR.", cluster: "Cone Sul / Outros" },
  { rank: 18, name: "Navegantes (Portonave, SC)", country: "Brasil", vol: "~1,2M–1,3M TEU (est. ANTAQ)", trend: "Estável", rev: "Não divulgado", inv: "Obras de reforço/adequação de cais para navios maiores; forte competição direta com Itapoá.", cluster: "Brasil Sul-Sudeste" },
  { rank: 19, name: "Valparaíso (TPS)", country: "Chile", vol: "~0,8M–0,9M TEU (est. regional)", trend: "Estável", rev: "Não divulgado", inv: "Restrição física urbana exige pré-triagem remota (ZEAL) e controle inteligente de caminhões.", cluster: "Pacífico Andino" },
  { rank: 20, name: "Puerto de Chancay (Cosco Shipping)", country: "Peru", vol: "270 mil TEU (jan–out/2025, 1º ano)", trend: "Crescendo", rev: "Não divulgado", inv: "Novo plano de expansão aprovado em dez/2026 (Cosco); posicionado como enclave mais automatizado do Pacífico Sul.", cluster: "Pacífico Andino" }
];

function renderAudit(filter = "all") {
  const el = document.getElementById("audit-findings");
  const rows = filter === "all" ? AUDIT_FINDINGS : AUDIT_FINDINGS.filter(f => f.prioridade === filter);
  el.innerHTML = rows.map(f => {
    const cls = f.prioridade === "Crítica" ? "b-crit" : f.prioridade === "Alta" ? "b-alta" : "b-media";
    return `
      <article class="finding-card">
        <div class="finding-top">
          <h3 class="finding-title">#${f.id} · ${f.problema}</h3>
          <span class="badge ${cls}">Prioridade ${f.prioridade}</span>
        </div>
        <div class="finding-grid">
          <div class="finding-cell"><strong>Evidência medida</strong><span>${f.evidencia}</span></div>
          <div class="finding-cell"><strong>Impacto no negócio</strong><span>${f.impacto}</span></div>
          <div class="finding-cell"><strong>Correção recomendada</strong><span>${f.correcao}</span></div>
          <div class="finding-cell"><strong>Dificuldade</strong><span>${f.dificuldade}</span></div>
          <div class="finding-cell span-2"><strong>Resultado esperado</strong><span>${f.resultado}</span></div>
        </div>
      </article>`;
  }).join("");
}

function renderCompetitors() {
  const tbody = document.getElementById("competitors-tbody");
  tbody.innerHTML = COMPETITORS.map(c => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td>${c.pos}</td>
      <td>${c.port}</td>
      <td>${c.strengths}</td>
      <td>${c.gaps}</td>
      <td><strong style="color:#9be4ff;">${c.issWin}</strong></td>
    </tr>`).join("");
}

let activeCluster = "all";
let searchQuery = "";

function renderPorts() {
  const tbody = document.getElementById("ports-tbody");
  const filtered = LATAM_PORTS.filter(p => {
    const okCluster = activeCluster === "all" || p.cluster === activeCluster;
    const q = searchQuery.trim().toLowerCase();
    const okSearch = !q || p.name.toLowerCase().includes(q) || p.country.toLowerCase().includes(q) || p.inv.toLowerCase().includes(q);
    return okCluster && okSearch;
  });
  tbody.innerHTML = filtered.map(p => {
    const tCls = p.trend === "Crescendo" ? "b-fato" : "b-media";
    return `
      <tr>
        <td class="mono">${p.rank}</td>
        <td><strong>${p.name}</strong></td>
        <td>${p.country}</td>
        <td class="num">${p.vol}</td>
        <td><span class="badge ${tCls}">${p.trend}</span></td>
        <td class="num">${p.rev}</td>
        <td>${p.inv}</td>
        <td><span class="badge b-est">${p.cluster}</span></td>
      </tr>`;
  }).join("") || '<tr><td colspan="8" style="text-align:center;padding:1.5rem;">Nenhum porto encontrado com esse filtro.</td></tr>';
}

document.addEventListener("DOMContentLoaded", () => {
  renderAudit("all");
  renderCompetitors();
  renderPorts();

  document.querySelectorAll("[data-audit-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-audit-filter]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderAudit(btn.dataset.auditFilter);
    });
  });

  document.querySelectorAll("[data-port-cluster]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-port-cluster]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCluster = btn.dataset.portCluster;
      renderPorts();
    });
  });

  const searchEl = document.getElementById("port-search");
  if (searchEl) searchEl.addEventListener("input", e => { searchQuery = e.target.value; renderPorts(); });

  const modal = document.getElementById("terms-modal");
  document.getElementById("open-terms")?.addEventListener("click", () => modal.classList.add("open"));
  document.getElementById("close-terms")?.addEventListener("click", () => modal.classList.remove("open"));
  modal?.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") modal?.classList.remove("open"); });
});
