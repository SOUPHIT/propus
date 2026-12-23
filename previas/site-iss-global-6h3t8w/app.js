/* Interatividade Site ISS Global Mesclado — Cenário Animado + Mapa LatAm + Antes/Depois */
const SCENARIOS = {
  portos: {
    modules: "SecurOS® Cargo · SecurOS® Auto (LPR) · SecurOS® UVSS · Perímetro IA",
    steps: [
      { n: "01 · Câmera / Sensor", t: "Captura no Gate em Movimento", d: "Câmeras IP existentes (ou térmicas marítimas) capturam frente, laterais, topo do contêiner e assoalho do veículo." },
      { n: "02 · IA SecurOS®", t: "Leitura ISO + LPR + Chassi", d: "SecurOS® Cargo lê o código ISO do contêiner, Auto reconhece a placa Mercosul/LatAm e UVSS gera imagem do chassi." },
      { n: "03 · Evento Detectado", t: "Validação Instantânea vs TOS", d: "O sistema cruza placa + contêiner com o agendamento e sinaliza divergências, avarias ou objetos ocultos sob o veículo." },
      { n: "04 · Ação Automatizada", t: "Liberação & Trilha Auditável", d: "Cancela liberada automaticamente para caminhão regular; alerta imediato com vídeo indexado para Receita/ISPS se houver desvio." }
    ]
  },
  cidades: {
    modules: "SecurOS® Enterprise · SecurOS® Auto (LPR) · SecurOS® FaceX · SecurOS® MCC",
    steps: [
      { n: "01 · Câmera / Sensor", t: "Rede Urbana Multi-Marca", d: "Câmeras municipais de diferentes fabricantes alimentam o centro de operações sem exigir troca de hardware." },
      { n: "02 · IA SecurOS®", t: "Análise de Placas e Incidentes", d: "SecurOS® Auto identifica veículos com restrição e analíticos de comportamento detectam aglomerações ou anomalias." },
      { n: "03 · Evento Detectado", t: "Correlação no Mapa de Comando", d: "SecurOS® MCC consolida alertas de múltiplas regiões em uma única tela situacional com prioridade automática." },
      { n: "04 · Ação Automatizada", t: "Despacho Coordenado", d: "Operador aciona patrulha mais próxima via SecurOS® Dispatcher com rota e evidência em vídeo em segundos." }
    ]
  },
  transporte: {
    modules: "Intellisection® · SecurOS® Soffit · SecurOS® Auto · SecurOS® Motus Pro",
    steps: [
      { n: "01 · Câmera / Sensor", t: "Monitoramento de Corredores", d: "Câmeras em cruzamentos, túneis e rodovias capturam fluxo contínuo de veículos, carga perigosa e pedestres." },
      { n: "02 · IA SecurOS®", t: "Classificação Viária em Tempo Real", d: "Intellisection® e Soffit detectam veículos parados, contramão, pedestres em zona de risco e velocidade." },
      { n: "03 · Evento Detectado", t: "Alerta de Risco Viário", d: "Incidente em túnel ou cruzamento gera alerta visual prioritário antes de evoluir para colisão ou bloqueio total." },
      { n: "04 · Ação Automatizada", t: "Sinalização & Resposta Rápida", d: "Integração com painéis viários e equipes de resgate para proteção de pedestres e fluidez do tráfego." }
    ]
  },
  infra: {
    modules: "SecurOS® Enterprise · SecurOS® UVSS · FaceX as a Credential · ACS Module",
    steps: [
      { n: "01 · Câmera / Sensor", t: "Perímetro & Portarias Críticas", d: "Câmeras ópticas e térmicas monitoram cercas, subestações, dutos e acessos restritos 24/7." },
      { n: "02 · IA SecurOS®", t: "Triagem Biométrica e Veicular", d: "FaceX as a Credential valida pessoal autorizado e UVSS inspeciona veículos que entram em zonas sensíveis." },
      { n: "03 · Evento Detectado", t: "Intrusão ou Acesso Não Autorizado", d: "Tentativa de transposição de perímetro ou credencial divergente dispara alarme com vídeo pré-evento." },
      { n: "04 · Ação Automatizada", t: "Bloqueio & Auditoria Integrada", d: "Integração com controle de acesso (ACS) bloqueia portas e grava dossiê completo para auditoria de compliance." }
    ]
  },
  varejo: {
    modules: "SecurOS® POS · SecurOS® Tracking Kit · SecurOS® FaceX · SecurOS® Mobile",
    steps: [
      { n: "01 · Câmera / Sensor", t: "PDVs, Entradas e Corredores", d: "Câmeras em caixas e áreas de venda operam integradas ao sistema de ponto de venda (POS)." },
      { n: "02 · IA SecurOS®", t: "Correlação Vídeo + Transação", d: "SecurOS® POS vincula cada cupom fiscal ao vídeo exato e Tracking Kit analisa filas e permanência." },
      { n: "03 · Evento Detectado", t: "Anomalia de Caixa ou Fila Longa", d: "Cancelamentos atípicos, descontos fora do padrão ou filas acima do limite geram alerta imediato." },
      { n: "04 · Ação Automatizada", t: "Prevenção de Perdas & Gestão", d: "Gerente recebe notificação no SecurOS® Mobile para agir na hora e reduzir quebras operacionais." }
    ]
  },
  industria: {
    modules: "SecurOS® Helmet Detection · SecurOS® Tracking Kit · SecurOS® Cargo · ACS",
    steps: [
      { n: "01 · Câmera / Sensor", t: "Chão de Fábrica e Pátio Industrial", d: "Câmeras existentes acompanham zonas de movimentação de empilhadeiras, docas e áreas de produção." },
      { n: "02 · IA SecurOS®", t: "Detecção Automática de EPI", d: "SecurOS® Helmet Detection verifica uso obrigatório de capacete e conformidade em áreas de risco." },
      { n: "03 · Evento Detectado", t: "Desvio de Segurança do Trabalho", d: "Ausência de EPI ou invasão de zona de carga/descarga aciona evento auditável em tempo real." },
      { n: "04 · Ação Automatizada", t: "Alerta Preventivo & Indicadores", d: "Aviso sonoro/visual local e relatório gerencial para programas de zero acidente e compliance." }
    ]
  }
};

const MAP_DATA = {
  ceara: {
    badge: "Case Oficial Público ISS", badgeCls: "b-ok", country: "Brasil · Fortaleza/CE",
    title: "Docas do Ceará",
    desc: "Caso portuário exibido publicamente no site oficial LatAm da ISS (latam.issivs.com/pt/), onde cada embarque, veículo e acesso é monitorado com videointeligência.",
    vol: "Referência pública oficial de operação portuária ISS no Brasil.",
    mods: "SecurOS® Enterprise · Controle de acessos veiculares e perímetro portuário.",
    focus: "Prova social verificável para acelerar PoCs em outros portos brasileiros e latino-americanos."
  },
  santos: {
    badge: "Oportunidade Estratégica · Tier 1", badgeCls: "b-blue", country: "Brasil · São Paulo",
    title: "Porto de Santos (SP)",
    desc: "Maior complexo portuário da América do Sul, operando próximo do limite de capacidade física de gate.",
    vol: "5,90M TEU e 186,4M t em 2025 (APS/ANTAQ) — ~90% da capacidade atual (6,5M TEU).",
    mods: "SecurOS® Cargo (OCR) · SecurOS® Auto (LPR) · UVSS · Perímetro ISPS.",
    focus: "Acelerar giro de caminhões em faixas de gate sem expandir pátio, via PoC controlada de 30 dias."
  },
  paranagua: {
    badge: "Oportunidade Estratégica · Tier 1", badgeCls: "b-blue", country: "Brasil · PR / SC",
    title: "Corredor Paranaguá (TCP) & Itapoá (SC)",
    desc: "Eixo Sul em forte aceleração, acessível de carro a partir de Curitiba (90–130 km) para atuação presencial direta.",
    vol: "Itapoá: 1,50M TEU (+25%, receita R$ 1,43 bi em 2025). TCP Paranaguá: 11,5M t em 2025 e 5.502 tomadas reefer.",
    mods: "SecurOS® Cargo · Auto (LPR) · Helmet Detection (EPI) · Perímetro Térmico.",
    focus: "Rastreabilidade de contêineres refrigerados, produtividade de gate e segurança do trabalho."
  },
  azfa: {
    badge: "Ecossistema Zonas Francas", badgeCls: "b-gold", country: "Ibero-América · AZFA",
    title: "Zonas Francas Ibero-Americanas",
    desc: "Ecossistema conectado à participação pública de Sidney Rückert na XXVIII Conferência AZFA 2025 (Punta del Este) sobre tecnologias emergentes.",
    vol: "Centenas de parques logísticos e zonas francas buscando rastreabilidade e competitividade.",
    mods: "SecurOS® Cargo · Auto (LPR) · FaceX as a Credential · UVSS.",
    focus: "Unificar segurança alfandegária, acessos e logística inteligente sem trocar câmeras existentes."
  },
  callao: {
    badge: "Oportunidade Estratégica · Tier 2", badgeCls: "b-blue", country: "Peru · Eixo Lima",
    title: "El Callao & Puerto de Chancay",
    desc: "Dupla estratégica do Pacífico Sul (~80 km entre si), ideal para giro técnico único agrupado.",
    vol: "El Callao: 3,32M TEU (2025). Chancay: 270 mil TEU até out/25 e novo plano de expansão dez/2026.",
    mods: "SecurOS® Cargo · UVSS · FaceX · Perímetro IA para recintos e zonas retroportuárias.",
    focus: "Segurança ISPS/antinarcóticos em Callao e camadas complementares nos acessos e zonas anexas de Chancay."
  },
  cartagena: {
    badge: "Oportunidade Estratégica · Tier 2", badgeCls: "b-blue", country: "Colômbia · Caribe",
    title: "Bahía de Cartagena",
    desc: "Principal hub caribenho da Colômbia (SPRC + Contecar), com altíssimo rigor em segurança de carga e antinarcóticos.",
    vol: "4,14M TEU em 2025 (Ranking Continental / CEPAL).",
    mods: "SecurOS® UVSS · SecurOS® Cargo · Trilha auditável de vídeo + integradores locais.",
    focus: "Inspeção veicular sob chassi e evidência forense sem travar o tempo de despacho."
  },
  panama: {
    badge: "Oportunidade Estratégica · Tier 2", badgeCls: "b-blue", country: "Panamá · Caribe & Pacífico",
    title: "Panamá — Colón & Balboa",
    desc: "Maior hub de transbordo da América Latina, conectando portos de classe mundial e zonas livres de comércio.",
    vol: "Recorde de 9,9M TEU em 2025 (+3,6%; 89,2% transbordo — AMP Panamá).",
    mods: "SecurOS® Cargo Terminal · Auto (LPR) · MCC para visão unificada de múltiplos terminais.",
    focus: "Integração de segurança e operação entre terminais portuários e zonas livres adjacentes."
  }
};

const BA_MODES = {
  antes: [
    { k: "Conferência de Gate (Ilustrativo)", v: "90–150 s/veíc.", d: "Digitação manual de placa/contêiner, sujeita a erro de transcrição e filas em horários de pico." },
    { k: "Investigação de Avaria / ISPS (Ilustrativo)", v: "Horas de busca", d: "Operadores revisando gravações separadas de CFTV sem vínculo automático com código do contêiner." },
    { k: "Infraestrutura & CAPEX", v: "Silos isolados", d: "VMS, controle de acesso, LPR e inspeção operando em telas separadas e contratos desconectados." }
  ],
  depois: [
    { k: "Conferência de Gate (Hipótese SecurOS®)", v: "35–65 s/veíc.", d: "Leitura automática ISO + LPR + UVSS em movimento, reduzindo digitação manual (modelo ilustrativo)." },
    { k: "Auditoria RFB / ISPS (Hipótese SecurOS®)", v: "Busca em segundos", d: "Pesquisa direta por código do contêiner ou placa já vinculada ao clipe de vídeo em alta definição." },
    { k: "Infraestrutura & CAPEX", v: "1 Plataforma Aberta", d: "SecurOS® unifica VMS + IA aproveitando câmeras IP existentes de mercado (tecnologia agnóstica)." }
  ]
};

let currentSc = "portos";
let activeStep = 0;
let playTimer = null;

function renderScenario() {
  const sc = SCENARIOS[currentSc];
  document.getElementById("sc-modules").textContent = sc.modules;
  document.getElementById("sc-steps").innerHTML = sc.steps.map((s, i) => `
    <article class="step-card ${i === activeStep ? "active" : ""}" data-step-idx="${i}" style="cursor:pointer;">
      <div class="step-num">${s.n}</div>
      <h4>${s.t}</h4>
      <p>${s.d}</p>
    </article>`).join("");
  document.getElementById("sc-progress").style.width = `${((activeStep + 1) / 4) * 100}%`;
  document.querySelectorAll("[data-step-idx]").forEach(el => {
    el.addEventListener("click", () => {
      if (playTimer) { clearInterval(playTimer); playTimer = null; }
      activeStep = parseInt(el.dataset.stepIdx, 10);
      renderScenario();
    });
  });
}

function renderMap(key) {
  const d = MAP_DATA[key] || MAP_DATA.ceara;
  const b = document.getElementById("mp-badge");
  b.textContent = d.badge;
  b.className = "badge " + d.badgeCls;
  document.getElementById("mp-country").textContent = d.country;
  document.getElementById("mp-title").textContent = d.title;
  document.getElementById("mp-desc").textContent = d.desc;
  document.getElementById("mp-vol").textContent = d.vol;
  document.getElementById("mp-mods").textContent = d.mods;
  document.getElementById("mp-focus").textContent = d.focus;
}

function renderBA(mode) {
  document.getElementById("ba-grid").innerHTML = BA_MODES[mode].map(m => `
    <div class="ba-metric">
      <small>${m.k}</small>
      <strong class="mono">${m.v}</strong>
      <span>${m.d}</span>
    </div>`).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderScenario();
  renderMap("ceara");
  renderBA("antes");

  document.querySelectorAll("[data-sc]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (playTimer) { clearInterval(playTimer); playTimer = null; }
      document.querySelectorAll("[data-sc]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentSc = btn.dataset.sc;
      activeStep = 0;
      renderScenario();
    });
  });

  document.getElementById("sc-next")?.addEventListener("click", () => {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
    activeStep = (activeStep + 1) % 4;
    renderScenario();
  });

  document.getElementById("sc-play")?.addEventListener("click", () => {
    if (playTimer) { clearInterval(playTimer); playTimer = null; return; }
    activeStep = 0;
    renderScenario();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { activeStep = 3; renderScenario(); return; }
    playTimer = setInterval(() => {
      activeStep++;
      if (activeStep > 3) { clearInterval(playTimer); playTimer = null; activeStep = 3; }
      renderScenario();
    }, 1100);
  });

  document.querySelectorAll(".map-node").forEach(n => {
    const pick = () => renderMap(n.dataset.port);
    n.addEventListener("click", pick);
    n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
  });

  document.querySelectorAll("[data-ba]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-ba]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderBA(btn.dataset.ba);
    });
  });

  const bindModal = (ids, mid, cid) => {
    const m = document.getElementById(mid);
    ids.forEach(id => document.getElementById(id)?.addEventListener("click", () => m?.classList.add("open")));
    document.getElementById(cid)?.addEventListener("click", () => m?.classList.remove("open"));
    m?.addEventListener("click", e => { if (e.target === m) m.classList.remove("open"); });
  };
  bindModal(["open-gift", "open-gift-2"], "gift-modal", "close-gift");
  bindModal(["open-terms"], "terms-modal", "close-terms");
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") document.querySelectorAll(".modal-bg.open").forEach(m => m.classList.remove("open"));
  });
});
