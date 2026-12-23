/* Cockpit Operacional ISS — Interatividade & Simulador Exclusivo */
const PIPELINE_DEMO = [
  { conta: "Terminal Contêineres Santos (Alvo Exemplo)", cluster: "Brasil Sul-Sudeste", estagio: "Descoberta Técnica", solucao: "SecurOS® Cargo + Auto/LPR", modo: "Presencial (Eixo SP)", acao: "Demo do Simulador de Gate com Gerência de Operações" },
  { conta: "Terminal Contêineres Paranaguá (Alvo Exemplo)", cluster: "Brasil Sul-Sudeste", estagio: "Qualificação", solucao: "Cargo OCR + Safety EPI", modo: "Presencial (90 km Curitiba)", acao: "Levantamento de câmeras existentes nas faixas de gate" },
  { conta: "Terminal Privado Itapoá / SC (Alvo Exemplo)", cluster: "Brasil Sul-Sudeste", estagio: "Proposta PoC 30d", solucao: "Cargo + UVSS + Perímetro IA", modo: "Presencial (130 km Curitiba)", acao: "Definir 1 faixa piloto sem parada operacional" },
  { conta: "Complexo Navegantes / SC (Alvo Exemplo)", cluster: "Brasil Sul-Sudeste", estagio: "Prospecção", solucao: "Auto/LPR + Perímetro Térmico", modo: "Presencial (agrupado SC)", acao: "Reunião conjunta no mesmo deslocamento de Itapoá" },
  { conta: "Hub Callao & Chancay / Peru (Alvo Exemplo)", cluster: "Pacífico Andino", estagio: "Qualificação Remota", solucao: "Cargo + FaceX + ISPS", modo: "Remoto → 1 Giro Semestral", acao: "Apresentação remota antes de agendar viagem Lima" },
  { conta: "Terminal Guayaquil / Equador (Alvo Exemplo)", cluster: "Pacífico Andino", estagio: "Mapeamento", solucao: "Perímetro IA + UVSS", modo: "Giro agrupado Pacífico", acao: "Validar integrador local parceiro de câmeras NDAA" },
  { conta: "Hub Colón / Balboa & Cartagena (Alvo Exemplo)", cluster: "Caribe-Panamá", estagio: "Qualificação Remota", solucao: "SecurOS® Cargo + Auto/LPR", modo: "1 Giro Panamá-Cartagena", acao: "Mapear requisitos alfandegários e integração TOS" },
  { conta: "Manzanillo / Lázaro Cárdenas (Alvo Exemplo)", cluster: "México", estagio: "Via Parceiro Local", solucao: "Auto/LPR + Cargo OCR", modo: "Time ISS México + Fechamento", acao: "Alinhar co-venda com integrador local certificado" }
];

const POC_ITEMS = [
  "Mapear 1 faixa de gate piloto, iluminação noturna e ângulos das câmeras já existentes",
  "Validar requisitos de conformidade ISPS Code, Receita Federal / aduana e política NDAA",
  "Definir 3 KPIs objetivos da PoC (ex.: taxa de leitura OCR ISO, tempo/caminhão, falsos alertas)",
  "Configurar integração de teste (webhook/API) com o TOS ou sistema de balança do terminal",
  "Executar 15–30 dias de medição assistida comparando baseline atual vs SecurOS®",
  "Entregar relatório executivo de 1 página com evidências reais e recomendação de escala"
];

const CLUSTER_RULES = {
  "br-sul": { tier: "Tier 1 · Presencial Direto", text: "Base Curitiba/SP permite visita presencial rápida (carro/ponte aérea) agrupando Paranaguá + Itapoá + Navegantes ou Santos. Maior retorno por hora viajada." },
  "andino": { tier: "Tier 2 · Giro Agrupado", text: "Qualificar 100% remoto via Cockpit e consolidar Lima (Callao + Chancay) + Guayaquil ou Chile em 1 única viagem semestral." },
  "caribe": { tier: "Tier 2 · Giro Hub", text: "Combinar Panamá (Balboa + Colón via corredor transístmico) e voo curto para Cartagena na mesma agenda executiva." },
  "mexico": { tier: "Tier 3 · Via Canal Local", text: "Portos mexicanos são geograficamente dispersos; priorizar integrador/equipe ISS México e reservar visita presencial para fechamento de PoC." },
  "remoto": { tier: "Remoto · Zero Viagem Inicial", text: "Conduzir descoberta, simulação e proposta 100% remotamente com apoio de integrador local certificado antes de aprovar qualquer deslocamento." }
};

function updateSimulator() {
  const type = document.getElementById("sim-type").value;
  const cluster = document.getElementById("sim-cluster").value;
  const trucks = parseInt(document.getElementById("sim-trucks").value, 10);
  const lanes = parseInt(document.getElementById("sim-lanes").value, 10);
  const mods = [...document.querySelectorAll(".sim-mod:checked")].map(i => i.value);

  document.getElementById("val-trucks").textContent = trucks.toLocaleString("pt-BR");
  document.getElementById("val-lanes").textContent = lanes;

  const baseSec = { container: 18, granel: 12, roro: 15, alfandegado: 20 }[type] || 15;
  let secSaved = baseSec;
  if (mods.includes("cargo")) secSaved += 16;
  if (mods.includes("lpr")) secSaved += 10;
  if (mods.includes("uvss")) secSaved += 8;

  const monthlyHours = Math.round((trucks * secSaved * 26) / 3600);
  let isps = 42;
  if (mods.includes("cargo")) isps += 12;
  if (mods.includes("lpr")) isps += 10;
  if (mods.includes("uvss")) isps += 14;
  if (mods.includes("perim")) isps += 12;
  if (mods.includes("ppe")) isps += 5;
  if (mods.includes("facex")) isps += 5;
  isps = Math.min(98, isps);

  const loadFactor = trucks / Math.max(1, lanes * 140);
  const pbMin = Math.max(4, Math.round(12 - loadFactor * 3 - (mods.includes("cargo") ? 1 : 0)));
  const pbMax = pbMin + 4;

  const rule = CLUSTER_RULES[cluster];
  document.getElementById("out-tier").textContent = rule.tier;
  document.getElementById("out-sec").textContent = `-${secSaved} s/veíc.`;
  document.getElementById("out-hrs").textContent = `${monthlyHours.toLocaleString("pt-BR")} h/mês`;
  document.getElementById("out-isps").textContent = `${isps} / 100`;
  document.getElementById("out-payback").textContent = `${pbMin}–${pbMax} meses`;
  document.getElementById("out-travel").textContent = rule.text;

  window.__lastSimBrief = `[Simulação Ilustrativa · ISS SecurOS® Ports & Logistics] Terminal: ${document.getElementById("sim-type").selectedOptions[0].text} | Fluxo: ${trucks} caminhões/dia em ${lanes} faixas | Módulos: ${mods.join(", ").toUpperCase() || "Nenhum"} | Ganho estimado (hipótese): -${secSaved}s/veículo (${monthlyHours} h/mês poupadas) | Score ISPS ilustrativo: ${isps}/100 | Payback modelado: ${pbMin}-${pbMax} meses | Estratégia de viagem: ${rule.tier}.`;
}

function renderPipeline(filter = "all") {
  const tbody = document.getElementById("pipe-tbody");
  const rows = filter === "all" ? PIPELINE_DEMO : PIPELINE_DEMO.filter(r => r.cluster === filter);
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td><strong>${r.conta}</strong></td>
      <td><span class="badge b-accent">${r.cluster}</span></td>
      <td>${r.estagio}</td>
      <td>${r.solucao}</td>
      <td>${r.modo}</td>
      <td>${r.acao}</td>
    </tr>`).join("");
}

function renderChecklist() {
  const saved = JSON.parse(localStorage.getItem("iss_poc_checks_v1") || "[]");
  const list = document.getElementById("poc-checklist");
  list.innerHTML = POC_ITEMS.map((txt, idx) => {
    const checked = saved.includes(idx);
    return `<label class="check-item ${checked ? "done" : ""}"><input type="checkbox" data-idx="${idx}" ${checked ? "checked" : ""}><span>${txt}</span></label>`;
  }).join("");

  const updatePct = () => {
    const done = [...list.querySelectorAll("input:checked")].map(i => parseInt(i.dataset.idx, 10));
    localStorage.setItem("iss_poc_checks_v1", JSON.stringify(done));
    list.querySelectorAll(".check-item").forEach((el, i) => el.classList.toggle("done", done.includes(i)));
    const pct = Math.round((done.length / POC_ITEMS.length) * 100);
    document.getElementById("check-badge").textContent = `${done.length}/${POC_ITEMS.length}`;
    document.getElementById("check-pct").textContent = `${pct}%`;
  };
  list.addEventListener("change", updatePct);
  updatePct();
}

document.addEventListener("DOMContentLoaded", () => {
  ["sim-type", "sim-cluster", "sim-trucks", "sim-lanes"].forEach(id => {
    document.getElementById(id)?.addEventListener("input", updateSimulator);
    document.getElementById(id)?.addEventListener("change", updateSimulator);
  });
  document.querySelectorAll(".sim-mod").forEach(cb => cb.addEventListener("change", updateSimulator));
  updateSimulator();

  document.getElementById("copy-brief")?.addEventListener("click", async () => {
    const msg = document.getElementById("copy-msg");
    try {
      await navigator.clipboard.writeText(window.__lastSimBrief || "");
      msg.textContent = "Resumo executivo copiado para a área de transferência.";
    } catch {
      msg.textContent = "Resumo pronto: " + (window.__lastSimBrief || "").slice(0, 90) + "...";
    }
    setTimeout(() => { msg.textContent = ""; }, 4000);
  });

  renderPipeline("all");
  document.querySelectorAll("[data-pipe-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-pipe-filter]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderPipeline(btn.dataset.pipeFilter);
    });
  });

  renderChecklist();

  const modal = document.getElementById("terms-modal");
  document.getElementById("open-terms")?.addEventListener("click", () => modal.classList.add("open"));
  document.getElementById("close-terms")?.addEventListener("click", () => modal.classList.remove("open"));
  modal?.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") modal?.classList.remove("open"); });
});
