const WHATSAPP = "5544999860500";

function fmtBRL(v) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(v);
}

window.propusTrack = function (eventName, detail) {
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, detail || {});
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...(detail || {}) });
    }
  } catch (_) {}
};

function waLink(msg) {
  return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
}

// Track clicks on data-track elements
document.addEventListener("click", function (e) {
  const el = e.target.closest("[data-track]");
  if (el) {
    window.propusTrack(el.getAttribute("data-track"), {
      label: el.getAttribute("data-label") || el.textContent.trim().slice(0, 60)
    });
  }
});

// Mobile menu toggle
const navBtn = document.getElementById("nav-toggle");
const navList = document.getElementById("nav-links");
if (navBtn && navList) {
  navBtn.addEventListener("click", () => {
    const open = navList.classList.toggle("open");
    navBtn.setAttribute("aria-expanded", String(open));
  });
  navList.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    navList.classList.remove("open");
    navBtn.setAttribute("aria-expanded", "false");
  }));
}

// Hub Tabs
const hubTabs = document.querySelectorAll(".hub-tab");
const hubPanels = document.querySelectorAll(".hub-panel");
hubTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const target = tab.getAttribute("data-panel");
    hubTabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
    hubPanels.forEach(p => p.classList.toggle("active", p.id === target));
    window.propusTrack("hub_tab_switch", { panel: target });
  });
});

// 1. Termômetro de Saúde & Estrutura Empresarial
function updateDiag() {
  const fat = Number(document.getElementById("d-fat").value);
  const reg = Number(document.getElementById("d-reg").value);
  const mrg = Number(document.getElementById("d-mrg").value);
  const div = Number(document.getElementById("d-div").value);

  const fatLabels = ["Até R$ 50 mil/mês", "R$ 50 mil a R$ 150 mil/mês", "R$ 150 mil a R$ 500 mil/mês", "Acima de R$ 500 mil/mês"];
  const regLabels = ["Informal / Sem revisão", "Simples Nacional sem estudo", "Lucro Presumido / Revisado", "Planejamento Tributário Ativo"];
  const divLabels = ["Sem dívida / Caixa saudável", "Crédito controlado", "Juros pressionando caixa", "Endividamento crítico"];

  document.getElementById("d-fat-val").textContent = fatLabels[fat];
  document.getElementById("d-mrg-val").textContent = mrg + "%";

  // Score formula (0-100)
  let score = 20 + reg * 18 + Math.min(30, mrg * 1.1) + (3 - div) * 11;
  if (fat >= 2 && reg <= 1) score -= 12; // Faturamento cresceu mas estrutura não acompanhou
  score = Math.max(12, Math.min(98, Math.round(score)));

  let stage = "Estrutura em Consolidação";
  let recs = [];
  if (score < 45) {
    stage = "Crescimento Sem Lastro";
    recs = [
      "Revisão urgente de regime tributário e formação de margem real.",
      "Reestruturação de dívidas bancárias e capital de giro com menor custo.",
      "Implantação de BPO financeiro e DRE gerencial mensal."
    ];
  } else if (score < 72) {
    stage = "Estrutura em Consolidação";
    recs = [
      "Planejamento tributário comparativo (Simples vs. Presumido/Real).",
      "Separação de caixa operacional e indicadores de liquidez mensal.",
      "Modelagem de crédito estruturado para sustentar expansão sem sufocar margem."
    ];
  } else {
    stage = "Pronta para Escala & Valuation";
    recs = [
      "Laudo de Valuation por múltiplos fundamentalistas para decisões societárias.",
      "Governança contábil-jurídica e plano de negócios plurianual.",
      "Otimização de capital de giro e estruturação de linhas de longo prazo."
    ];
  }

  document.getElementById("d-score").textContent = score + "/100";
  document.getElementById("d-stage").textContent = stage;
  document.getElementById("d-meter").style.width = score + "%";
  document.getElementById("d-recs").innerHTML = recs.map(r => "<li>" + r + "</li>").join("");

  const msg = "Olá João Adolfo! Fiz o Termômetro de Estrutura no seu site.\n" +
    "- Faturamento: " + fatLabels[fat] + "\n" +
    "- Situação tributária: " + regLabels[reg] + "\n" +
    "- Margem líquida estimada: " + mrg + "%\n" +
    "- Endividamento: " + divLabels[div] + "\n" +
    "- Índice calculado: " + score + "/100 (" + stage + ").\n" +
    "Gostaria de agendar uma análise estrutural.";
  document.getElementById("d-cta").href = waLink(msg);
}
["d-fat", "d-reg", "d-mrg", "d-div"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", updateDiag);
});

// 2. Simulador de Valuation por Múltiplos Fundamentalistas
function updateVal() {
  const setorEl = document.getElementById("v-setor");
  const multBase = Number(setorEl.value);
  const setorTxt = setorEl.options[setorEl.selectedIndex].text;
  const fatAnual = Number(document.getElementById("v-fat").value);
  const ebitdaPct = Number(document.getElementById("v-ebitda").value);
  const gov = Number(document.getElementById("v-gov").value);

  document.getElementById("v-fat-val").textContent = fmtBRL(fatAnual) + "/ano";
  document.getElementById("v-ebitda-val").textContent = ebitdaPct + "%";

  const ebitda = fatAnual * (ebitdaPct / 100);
  const mult = multBase * gov;
  const valBase = ebitda * mult;
  const valCons = valBase * 0.82;
  const valOtim = valBase * 1.18;

  document.getElementById("v-base").textContent = fmtBRL(valBase);
  document.getElementById("v-ebitda-num").textContent = fmtBRL(ebitda);
  document.getElementById("v-cons").textContent = fmtBRL(valCons);
  document.getElementById("v-otim").textContent = fmtBRL(valOtim);
  document.getElementById("v-mult-badge").textContent = mult.toFixed(1) + "x EBITDA";

  const msg = "Olá João Adolfo! Simulei um Valuation indicativo no seu site:\n" +
    "- Setor: " + setorTxt + "\n" +
    "- Faturamento anual: " + fmtBRL(fatAnual) + "\n" +
    "- Margem EBITDA: " + ebitdaPct + "% (EBITDA ~" + fmtBRL(ebitda) + ")\n" +
    "- Faixa indicativa: " + fmtBRL(valCons) + " a " + fmtBRL(valOtim) + ".\n" +
    "Tenho interesse em conversar sobre um Laudo de Valuation técnico.";
  document.getElementById("v-cta").href = waLink(msg);
}
["v-setor", "v-fat", "v-ebitda", "v-gov"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", updateVal);
});

// 3. Simulador de Crédito, Refinanciamento & Factoring
let creditMode = "emprestimo";
document.querySelectorAll(".sub-tab").forEach(btn => {
  btn.addEventListener("click", () => {
    creditMode = btn.getAttribute("data-mode");
    document.querySelectorAll(".sub-tab").forEach(b => b.classList.toggle("active", b === btn));
    updateCredit();
  });
});

function pmt(rate, nper, pv) {
  if (rate <= 0) return pv / nper;
  return (pv * rate) / (1 - Math.pow(1 + rate, -nper));
}

function updateCredit() {
  const valor = Number(document.getElementById("c-valor").value);
  const prazo = Number(document.getElementById("c-prazo").value);
  const taxaAtual = Number(document.getElementById("c-taxa").value);

  document.getElementById("c-valor-val").textContent = fmtBRL(valor);
  document.getElementById("c-prazo-val").textContent = creditMode === "factoring" ? prazo + " dias (prazo médio)" : prazo + " meses";
  document.getElementById("c-taxa-val").textContent = taxaAtual.toFixed(2).replace(".", ",") + "% a.m.";

  const lbl1 = document.getElementById("c-m1-lbl");
  const val1 = document.getElementById("c-m1-val");
  const lbl2 = document.getElementById("c-m2-lbl");
  const val2 = document.getElementById("c-m2-val");
  const lbl3 = document.getElementById("c-m3-lbl");
  const val3 = document.getElementById("c-m3-val");
  const big = document.getElementById("c-big");
  const badge = document.getElementById("c-badge");

  let msg = "";
  if (creditMode === "factoring") {
    const meses = Math.max(0.5, prazo / 30);
    const desagio = valor * (taxaAtual / 100) * meses;
    const liquido = Math.max(0, valor - desagio);
    badge.textContent = "Factoring · Modulus Capital";
    big.textContent = fmtBRL(liquido);
    lbl1.textContent = "Borderô bruto"; val1.textContent = fmtBRL(valor);
    lbl2.textContent = "Deságio estimado"; val2.textContent = fmtBRL(desagio);
    lbl3.textContent = "Liquidez imediata"; val3.textContent = fmtBRL(liquido);
    msg = "Olá João Adolfo! Simulei uma operação de Factoring no site: borderô de " + fmtBRL(valor) + ", prazo médio " + prazo + " dias. Gostaria de avaliar as condições com a Modulus Capital.";
  } else if (creditMode === "refin") {
    const parcAtual = pmt(taxaAtual / 100, prazo, valor);
    const taxaEstrut = Math.max(1.19, taxaAtual * 0.68);
    const parcNova = pmt(taxaEstrut / 100, prazo, valor);
    const econTotal = Math.max(0, (parcAtual - parcNova) * prazo);
    badge.textContent = "Refinanciamento / Revisional";
    big.textContent = fmtBRL(econTotal);
    lbl1.textContent = "Parcela atual est."; val1.textContent = fmtBRL(parcAtual);
    lbl2.textContent = "Cenário estruturado"; val2.textContent = fmtBRL(parcNova);
    lbl3.textContent = "Alívio mensal est."; val3.textContent = fmtBRL(Math.max(0, parcAtual - parcNova));
    msg = "Olá João Adolfo! Simulei Refinanciamento/Revisional no site: saldo de " + fmtBRL(valor) + " em " + prazo + "x (taxa ~" + taxaAtual.toFixed(2) + "% a.m.). Gostaria de analisar redução de custo financeiro.";
  } else {
    const parc = pmt(taxaAtual / 100, prazo, valor);
    const total = parc * prazo;
    badge.textContent = "Capital de Giro / Empréstimo";
    big.textContent = fmtBRL(parc) + "/mês";
    lbl1.textContent = "Capital solicitado"; val1.textContent = fmtBRL(valor);
    lbl2.textContent = "Total estimado"; val2.textContent = fmtBRL(total);
    lbl3.textContent = "Prazo simulado"; val3.textContent = prazo + " meses";
    msg = "Olá João Adolfo! Simulei Capital de Giro / Empréstimo no site: valor de " + fmtBRL(valor) + " em " + prazo + " meses. Gostaria de conhecer as linhas estruturadas.";
  }
  document.getElementById("c-cta").href = waLink(msg);
}
["c-valor", "c-prazo", "c-taxa"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", updateCredit);
});

// 4. Solicitador de Imprensa, Palestras & Perícia Judicial
function updateAgenda() {
  const tipo = document.getElementById("a-tipo").value;
  const cidade = document.getElementById("a-cidade").value.trim() || "A combinar";
  const tema = document.getElementById("a-tema").value.trim() || "Economia, Finanças Empresariais ou Perícia";
  const preview = "Demanda: " + tipo + " · Local/Canal: " + cidade + " · Pauta: " + tema;
  document.getElementById("a-preview").textContent = preview;
  const msg = "Olá João Adolfo! Entro em contato pelo seu site para tratar de:\n" +
    "- Tipo: " + tipo + "\n" +
    "- Cidade / Veículo / Vara: " + cidade + "\n" +
    "- Tema / Escopo: " + tema + "\n" +
    "Podemos alinhar disponibilidade?";
  document.getElementById("a-cta").href = waLink(msg);
}
["a-tipo", "a-cidade", "a-tema"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", updateAgenda);
});

// Init all interactive widgets
updateDiag();
updateVal();
updateCredit();
updateAgenda();

// Modal Termos da Prévia
const modal = document.getElementById("terms-modal");
const openTerms = document.getElementById("open-terms");
const closeTerms = document.getElementById("close-terms");
if (modal && openTerms && closeTerms) {
  openTerms.addEventListener("click", () => modal.classList.add("open"));
  closeTerms.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
}

// Subtle niche background motion: macroeconomic series curves (respects prefers-reduced-motion)
(function initMacroCanvas() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("macro-bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, t = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    // Faint vertical grid ticks like financial charts
    ctx.strokeStyle = "rgba(201, 162, 93, 0.04)";
    ctx.lineWidth = 1;
    const stepX = Math.max(90, Math.floor(w / 12));
    for (let x = stepX; x < w; x += stepX) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    // 3 smooth macroeconomic curves
    const curves = [
      { yBase: h * 0.28, amp: 26, freq: 0.0028, speed: 0.006, color: "rgba(201, 162, 93, 0.14)" },
      { yBase: h * 0.56, amp: 34, freq: 0.0021, speed: 0.0045, color: "rgba(223, 185, 116, 0.09)" },
      { yBase: h * 0.78, amp: 20, freq: 0.0033, speed: 0.0052, color: "rgba(52, 168, 126, 0.08)" }
    ];
    curves.forEach((c, idx) => {
      ctx.beginPath();
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 1.4;
      for (let x = 0; x <= w; x += 18) {
        const y = c.yBase + Math.sin(x * c.freq + t * c.speed + idx * 1.4) * c.amp + Math.cos(x * c.freq * 0.5 - t * 0.003) * (c.amp * 0.4);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    t += 1;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
