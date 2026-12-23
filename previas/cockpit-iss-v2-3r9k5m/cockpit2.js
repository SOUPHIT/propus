/* Cockpit ISS v2 — Gráfico Dinâmico por Período + Mapa de Portos + Simulador */
const PERIODS = {
  "30d": {
    title: "Comparativo Antes × Depois de Tempo no Gate (Horizonte 30 dias — PoC)",
    kpis: [
      { l: "Faixas em PoC (Exemplo)", v: "1 Faixa", s: "Zero parada operacional" },
      { l: "Tempo Antes vs Depois (Hip.)", v: "115s → 62s", s: "Modelo ilustrativo com Cargo + LPR" },
      { l: "Horas Poupadas (Hip.)", v: "310 h", s: "Estimativa mensal ilustrativa" },
      { l: "Meta de Conversão", v: "PoC → Piloto", s: "Relatório executivo no dia 30" }
    ],
    bars: [
      { lbl: "Sem 1", before: 118, after: 84 },
      { lbl: "Sem 2", before: 115, after: 71 },
      { lbl: "Sem 3", before: 120, after: 64 },
      { lbl: "Sem 4", before: 114, after: 58 }
    ]
  },
  "90d": {
    title: "Evolução Operacional — Piloto Integrado ao TOS (Horizonte 90 dias)",
    kpis: [
      { l: "Faixas em Piloto (Exemplo)", v: "4 Faixas", s: "Cargo OCR + Auto/LPR + UVSS" },
      { l: "Tempo Antes vs Depois (Hip.)", v: "115s → 52s", s: "Integração webhook/TOS ativa" },
      { l: "Horas Poupadas (Hip.)", v: "1.180 h", s: "Acumulado trimestral ilustrativo" },
      { l: "Auditoria ISPS / RFB", v: "100% Indexada", s: "Vídeo vinculado a placa e ISO" }
    ],
    bars: [
      { lbl: "Mês 1", before: 116, after: 66 },
      { lbl: "Mês 2", before: 118, after: 56 },
      { lbl: "Mês 3", before: 115, after: 51 },
      { lbl: "Meta", before: 115, after: 48 }
    ]
  },
  "12m": {
    title: "Escala Multi-Terminal LatAm — Rollout Consolidado (12 meses)",
    kpis: [
      { l: "Terminais no Grupo (Exemplo)", v: "3 Unidades", s: "Visão unificada SecurOS® MCC" },
      { l: "Tempo Antes vs Depois (Hip.)", v: "115s → 46s", s: "Padronização de gate e perímetro" },
      { l: "Horas Poupadas (Hip.)", v: "5.400 h", s: "Projeção anual ilustrativa" },
      { l: "Clusters Otimizados", v: "3→1 Giro", s: "Viagens agrupadas por corredor" }
    ],
    bars: [
      { lbl: "Q1", before: 116, after: 62 },
      { lbl: "Q2", before: 115, after: 53 },
      { lbl: "Q3", before: 118, after: 48 },
      { lbl: "Q4", before: 115, after: 45 }
    ]
  }
};

const CK_PORTS = [
  { id: "ceara", name: "Docas do Ceará", reg: "BR", tag: "Case Oficial Público", cls: "b-ok", vol: "Case portuário público no site LatAm da ISS", trucks: 650, mods: "SecurOS® Enterprise · Controle de acessos e perímetro", travel: "Referência comercial para apresentações em todo o Brasil" },
  { id: "santos", name: "Porto de Santos (SP)", reg: "BR", tag: "Oportunidade Tier 1", cls: "b-blue", vol: "5,90M TEU / 186,4M t em 2025 (~90% capacidade)", trucks: 2400, mods: "SecurOS® Cargo + Auto/LPR + UVSS + Perímetro ISPS", travel: "Cluster SP — combinar com agenda na sede ISS (Al. Jaú)" },
  { id: "paranagua", name: "Paranaguá (TCP) & Itapoá", reg: "BR", tag: "Oportunidade Tier 1", cls: "b-blue", vol: "Itapoá 1,50M TEU (+25%, R$ 1,43 bi); TCP 11,5M t", trucks: 1450, mods: "SecurOS® Cargo + LPR + Helmet Detection (EPI)", travel: "Cluster SC/PR — carro de Curitiba (90–130 km, 0 voo)" },
  { id: "callao", name: "El Callao & Chancay (Peru)", reg: "LATAM", tag: "Oportunidade Tier 2", cls: "b-blue", vol: "Callao 3,32M TEU; Chancay 270k TEU + expansão dez/26", trucks: 1600, mods: "SecurOS® Cargo + UVSS + FaceX + Perímetro IA", travel: "Cluster Pacífico — 1 único giro semestral em Lima" },
  { id: "cartagena", name: "Bahía de Cartagena (CO)", reg: "LATAM", tag: "Oportunidade Tier 2", cls: "b-blue", vol: "4,14M TEU em 2025 (hub caribenho antinarcóticos)", trucks: 1500, mods: "SecurOS® UVSS + Cargo + trilha auditável", travel: "Cluster Caribe — combinar com Panamá em 1 viagem" },
  { id: "panama", name: "Panamá — Colón & Balboa", reg: "LATAM", tag: "Oportunidade Tier 2", cls: "b-blue", vol: "9,9M TEU em 2025 (+3,6%, 89,2% transbordo)", trucks: 2100, mods: "SecurOS® Cargo Terminal + MCC + Zonas Francas", travel: "Cluster Caribe — Balboa + Colón (1h transístmico)" }
];

const POC = [
  "Selecionar 1 faixa piloto e validar ângulo/iluminação das câmeras IP existentes",
  "Alinhar requisitos ISPS Code, Receita Federal/aduana e política NDAA",
  "Definir 3 KPIs objetivos (taxa OCR ISO, segundos/caminhão, falsos alertas)",
  "Testar integração leve (webhook/API) sem alterar o core do TOS",
  "Entregar relatório executivo de 1 página no Dia 30 para aprovação do Piloto"
];

let selPort = CK_PORTS[1];

function renderPeriod(pKey) {
  const p = PERIODS[pKey];
  document.getElementById("chart-title").textContent = p.title;
  document.getElementById("kpi-cards").innerHTML = p.kpis.map(k => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:0.72rem;text-transform:uppercase;color:var(--muted);">${k.l}</span><span class="badge b-gold">Modelo</span></div>
      <div class="kpi-val mono">${k.v}</div>
      <div class="kpi-sub">${k.s}</div>
    </div>`).join("");

  const maxV = 130;
  let svg = '<text x="12" y="18" fill="#8ea9c6" font-size="11">Tempo médio ilustrativo por veículo no gate (segundos — menor é melhor)</text>';
  svg += '<rect x="520" y="6" width="12" height="12" rx="3" fill="#476685"/><text x="538" y="16" fill="#c6d8ec" font-size="11">Antes (Manual)</text>';
  svg += '<rect x="635" y="6" width="12" height="12" rx="3" fill="#00aeef"/><text x="653" y="16" fill="#9be4ff" font-size="11">Depois (SecurOS®)</text>';
  p.bars.forEach((b, i) => {
    const x = 60 + i * 175;
    const h1 = Math.round((b.before / maxV) * 135);
    const h2 = Math.round((b.after / maxV) * 135);
    svg += `<rect x="${x}" y="${178 - h1}" width="44" height="${h1}" rx="6" fill="#476685"/>`;
    svg += `<text x="${x + 22}" y="${172 - h1}" text-anchor="middle" fill="#c6d8ec" font-size="11" font-weight="700">${b.before}s</text>`;
    svg += `<rect x="${x + 54}" y="${178 - h2}" width="44" height="${h2}" rx="6" fill="#00aeef"/>`;
    svg += `<text x="${x + 76}" y="${172 - h2}" text-anchor="middle" fill="#9be4ff" font-size="11" font-weight="700">${b.after}s</text>`;
    svg += `<text x="${x + 49}" y="198" text-anchor="middle" fill="#f4f8fd" font-size="12" font-weight="700">${b.lbl}</text>`;
  });
  document.getElementById("dyn-chart").innerHTML = svg;
}

function renderPorts(filter = "all") {
  const rows = filter === "all" ? CK_PORTS : CK_PORTS.filter(p => p.reg === filter);
  const el = document.getElementById("ck-port-list");
  el.innerHTML = rows.map(p => `
    <button type="button" class="port-btn ${p.id === selPort.id ? "active" : ""}" data-pid="${p.id}">
      <strong>${p.name}</strong>
      <span>${p.tag}</span>
    </button>`).join("");
  el.querySelectorAll(".port-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      selPort = CK_PORTS.find(x => x.id === btn.dataset.pid) || CK_PORTS[0];
      renderPorts(filter);
      renderDetail();
      document.getElementById("s-trucks").value = selPort.trucks;
      updateSim();
    });
  });
}

function renderDetail() {
  const p = selPort;
  document.getElementById("ck-port-detail").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
      <span class="badge ${p.cls}">${p.tag}</span>
      <span class="mono" style="font-size:0.78rem;color:var(--muted);">Fluxo modelo: ${p.trucks} cam./dia</span>
    </div>
    <h3 style="margin:0.5rem 0 0.25rem;font-size:1.25rem;">${p.name}</h3>
    <div class="kv-grid">
      <div class="kv"><strong>Volume / Referência Pública</strong>${p.vol}</div>
      <div class="kv"><strong>Módulos SecurOS® Recomendados</strong>${p.mods}</div>
      <div class="kv"><strong>Estratégia de Viagem / Cluster</strong>${p.travel}</div>
    </div>
    <a class="btn btn-primary btn-sm" href="#simulador">Simular ${p.name} abaixo ↓</a>`;
}

function updateSim() {
  const t = parseInt(document.getElementById("s-trucks").value, 10);
  const s = parseInt(document.getElementById("s-sec").value, 10);
  document.getElementById("v-trucks").textContent = t.toLocaleString("pt-BR");
  document.getElementById("v-sec").textContent = s + " s";
  const hrs = Math.round((t * s * 26) / 3600);
  const isps = Math.min(96, 68 + Math.round(s / 3));
  document.getElementById("o-hrs").textContent = hrs.toLocaleString("pt-BR") + " h";
  document.getElementById("o-isps").textContent = isps + " / 100";
  window.__ck2Brief = `[Simulação Ilustrativa · ISS Cockpit v2] Alvo: ${selPort.name} | Fluxo: ${t} caminhões/dia | Redução modelada: -${s}s/veículo (${hrs} h/mês poupadas) | Score ISPS ilustrativo: ${isps}/100 | Módulos: ${selPort.mods}.`;
}

function initPoc() {
  const saved = JSON.parse(localStorage.getItem("iss_ck2_poc") || "[]");
  const el = document.getElementById("poc-list");
  el.innerHTML = POC.map((txt, i) => `<label class="check-item ${saved.includes(i) ? "done" : ""}"><input type="checkbox" data-i="${i}" ${saved.includes(i) ? "checked" : ""}><span>${txt}</span></label>`).join("");
  const sync = () => {
    const done = [...el.querySelectorAll("input:checked")].map(x => parseInt(x.dataset.i, 10));
    localStorage.setItem("iss_ck2_poc", JSON.stringify(done));
    el.querySelectorAll(".check-item").forEach((n, i) => n.classList.toggle("done", done.includes(i)));
    document.getElementById("poc-badge").textContent = `${done.length}/${POC.length}`;
  };
  el.addEventListener("change", sync);
  sync();
}

document.addEventListener("DOMContentLoaded", () => {
  renderPeriod("30d");
  renderPorts("all");
  renderDetail();
  document.getElementById("s-trucks").value = selPort.trucks;
  updateSim();
  initPoc();

  document.querySelectorAll("[data-period]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-period]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderPeriod(btn.dataset.period);
    });
  });
  document.querySelectorAll("[data-cf]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cf]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderPorts(btn.dataset.cf);
    });
  });
  ["s-trucks", "s-sec"].forEach(id => document.getElementById(id)?.addEventListener("input", updateSim));
  document.getElementById("copy-sim")?.addEventListener("click", async () => {
    const fb = document.getElementById("copy-fb");
    try { await navigator.clipboard.writeText(window.__ck2Brief || ""); fb.textContent = "Resumo copiado!"; }
    catch { fb.textContent = "Resumo pronto."; }
    setTimeout(() => { fb.textContent = ""; }, 3000);
  });

  const m = document.getElementById("terms-modal");
  document.getElementById("open-terms")?.addEventListener("click", () => m?.classList.add("open"));
  document.getElementById("close-terms")?.addEventListener("click", () => m?.classList.remove("open"));
  m?.addEventListener("click", e => { if (e.target === m) m.classList.remove("open"); });
});
