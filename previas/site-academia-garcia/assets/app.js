(() => {
  document.body.classList.remove("no-js");
  const WA = "5547984831271";
  const waUrl = (msg) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);

  // Scroll progress bar + reveal observer
  const prog = document.getElementById("scrollProgress");
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (prog && h > 0) prog.style.transform = "scaleX(" + Math.min(1, Math.max(0, window.scrollY / h)) + ")";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.querySelectorAll(".gallery .reveal").forEach((el) => el.classList.add("rv-z"));
  document.querySelectorAll(".bento-card").forEach((el, i) => { el.classList.add("reveal", i === 0 ? "rv-l" : i === 2 ? "rv-r" : "rv-z"); el.style.transitionDelay = (i * 90) + "ms"; });
  document.querySelectorAll(".kpi-card").forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = (i * 80) + "ms"; });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  }

  // 1. BIOMECHANICS INTERACTIVE LAB (SVG Motion Graphics with Correct Execution)
  const muscles = {
    pernas: {
      name: "Pernas · Quadríceps & Glúteos",
      ex: "Agachamento Livre com Barra",
      tempo: "Cadência 3-1-1 · Controle excêntrico",
      checks: [
        "Coluna neutra e peito aberto durante toda a descida",
        "Joelhos alinhados na direção da ponta dos pés (sem valgo)",
        "Quadril desce até a linha paralela com calcanhares firmes no solo"
      ],
      avoid: "Evite arredondar a lombar ou tirar os calcanhares do chão no fundo do movimento.",
      svg: `<svg viewBox="0 0 300 220" role="img" aria-label="Animação biomecânica de agachamento correto">
        <line x1="30" y1="196" x2="270" y2="196" stroke="#2D4160" stroke-width="2"/>
        <line x1="150" y1="24" x2="150" y2="196" stroke="#22C55E" stroke-dasharray="4 4" stroke-opacity=".55" stroke-width="1.5"/>
        <text x="156" y="34" fill="#86EFAC" font-size="9" font-family="JetBrains Mono,monospace">EIXO VERTICAL DA BARRA</text>
        <g class="sq-body">
          <circle cx="150" cy="56" r="13" fill="#5CC8FF"/>
          <line x1="150" y1="70" x2="150" y2="128" stroke="#E8EEF5" stroke-width="10" stroke-linecap="round"/>
          <line x1="150" y1="78" x2="122" y2="86" stroke="#AEBDD2" stroke-width="6" stroke-linecap="round"/>
          <line x1="150" y1="78" x2="178" y2="86" stroke="#AEBDD2" stroke-width="6" stroke-linecap="round"/>
        </g>
        <g class="sq-bar">
          <line x1="78" y1="75" x2="222" y2="75" stroke="#94B4E2" stroke-width="4" stroke-linecap="round"/>
          <rect x="70" y="61" width="10" height="28" rx="3" fill="#2575FC"/>
          <rect x="220" y="61" width="10" height="28" rx="3" fill="#2575FC"/>
        </g>
        <g class="sq-thigh">
          <line x1="150" y1="128" x2="132" y2="162" stroke="#5CC8FF" stroke-width="9" stroke-linecap="round"/>
          <line x1="150" y1="128" x2="168" y2="162" stroke="#5CC8FF" stroke-width="9" stroke-linecap="round"/>
        </g>
        <line x1="132" y1="162" x2="130" y2="194" stroke="#E8EEF5" stroke-width="8" stroke-linecap="round"/>
        <line x1="168" y1="162" x2="170" y2="194" stroke="#E8EEF5" stroke-width="8" stroke-linecap="round"/>
        <circle cx="130" cy="194" r="5" fill="#22C55E"/><circle cx="170" cy="194" r="5" fill="#22C55E"/>
      </svg>`
    },
    peito: {
      name: "Peitoral · Estabilidade Escapular",
      ex: "Supino Reto com Barra",
      tempo: "Cadência 2-1-1 · Retração escapular",
      checks: [
        "Escápulas retraídas e encaixadas firmemente no banco",
        "Cotovelos em ângulo aproximado de 45° em relação ao tronco",
        "Pés plantados no chão gerando estabilidade (leg drive controlado)"
      ],
      avoid: "Evite abrir os cotovelos a 90° ou quicar a barra sobre o esterno.",
      svg: `<svg viewBox="0 0 300 220" role="img" aria-label="Animação biomecânica de supino reto correto">
        <line x1="25" y1="192" x2="275" y2="192" stroke="#2D4160" stroke-width="2"/>
        <rect x="68" y="140" width="164" height="14" rx="5" fill="#1E2D45" stroke="#5CC8FF" stroke-opacity=".4"/>
        <line x1="90" y1="154" x2="90" y2="192" stroke="#475D7F" stroke-width="6"/>
        <line x1="210" y1="154" x2="210" y2="192" stroke="#475D7F" stroke-width="6"/>
        <circle cx="96" cy="128" r="11" fill="#5CC8FF"/>
        <line x1="110" y1="132" x2="190" y2="132" stroke="#E8EEF5" stroke-width="11" stroke-linecap="round"/>
        <line x1="190" y1="132" x2="225" y2="152" stroke="#AEBDD2" stroke-width="8" stroke-linecap="round"/>
        <line x1="225" y1="152" x2="225" y2="190" stroke="#AEBDD2" stroke-width="8" stroke-linecap="round"/>
        <g class="bp-arms">
          <line x1="142" y1="126" x2="142" y2="74" stroke="#5CC8FF" stroke-width="7" stroke-linecap="round"/>
          <line x1="108" y1="74" x2="176" y2="74" stroke="#94B4E2" stroke-width="4"/>
          <circle cx="142" cy="74" r="13" fill="#2575FC" stroke="#5CC8FF" stroke-width="2"/>
          <text x="164" y="64" fill="#86EFAC" font-size="9" font-family="JetBrains Mono,monospace">ÂNGULO 45°</text>
        </g>
      </svg>`
    },
    costas: {
      name: "Costas · Dorsal & Romboides",
      ex: "Remada Curvada com Barra",
      tempo: "Cadência 2-1-2 · Contração no topo",
      checks: [
        "Tronco inclinado ~45° mantendo a curvatura neutra da lombar",
        "Puxada direcionada à linha do umbigo, conduzindo pelos cotovelos",
        "Pausa de 1 segundo contraindo as escápulas sem dar tranco"
      ],
      avoid: "Evite arredondar as costas ou usar impulso excessivo do quadril para subir o peso.",
      svg: `<svg viewBox="0 0 300 220" role="img" aria-label="Animação biomecânica de remada curvada correta">
        <line x1="30" y1="194" x2="270" y2="194" stroke="#2D4160" stroke-width="2"/>
        <line x1="120" y1="192" x2="132" y2="148" stroke="#E8EEF5" stroke-width="8" stroke-linecap="round"/>
        <line x1="132" y1="148" x2="118" y2="112" stroke="#AEBDD2" stroke-width="9" stroke-linecap="round"/>
        <line x1="118" y1="112" x2="176" y2="82" stroke="#E8EEF5" stroke-width="11" stroke-linecap="round"/>
        <circle cx="192" cy="72" r="12" fill="#5CC8FF"/>
        <line x1="114" y1="100" x2="180" y2="68" stroke="#22C55E" stroke-dasharray="4 4" stroke-width="1.5"/>
        <text x="82" y="54" fill="#86EFAC" font-size="9" font-family="JetBrains Mono,monospace">COLUNA NEUTRA 45°</text>
        <g class="row-bar">
          <line x1="168" y1="88" x2="170" y2="148" stroke="#5CC8FF" stroke-width="7" stroke-linecap="round"/>
          <circle cx="170" cy="152" r="14" fill="#2575FC" stroke="#5CC8FF" stroke-width="2"/>
        </g>
      </svg>`
    },
    ombros: {
      name: "Ombros · Deltoides & Estabilidade",
      ex: "Desenvolvimento Militar em Pé",
      tempo: "Cadência 2-0-1 · Core travado",
      checks: [
        "Abdômen e glúteos contraídos para não hiperestender a lombar",
        "Antebraços verticais abaixo da barra na posição inicial",
        "Subida controlada alinhando a barra sobre o centro da cabeça"
      ],
      avoid: "Evite jogar o quadril para frente arqueando as costas ao subir a carga.",
      svg: `<svg viewBox="0 0 300 220" role="img" aria-label="Animação biomecânica de desenvolvimento militar">
        <line x1="30" y1="196" x2="270" y2="196" stroke="#2D4160" stroke-width="2"/>
        <circle cx="150" cy="68" r="12" fill="#5CC8FF"/>
        <line x1="150" y1="82" x2="150" y2="138" stroke="#E8EEF5" stroke-width="10" stroke-linecap="round"/>
        <line x1="150" y1="138" x2="138" y2="194" stroke="#AEBDD2" stroke-width="8" stroke-linecap="round"/>
        <line x1="150" y1="138" x2="162" y2="194" stroke="#AEBDD2" stroke-width="8" stroke-linecap="round"/>
        <g class="ohp-bar">
          <line x1="118" y1="86" x2="118" y2="62" stroke="#5CC8FF" stroke-width="6" stroke-linecap="round"/>
          <line x1="182" y1="86" x2="182" y2="62" stroke="#5CC8FF" stroke-width="6" stroke-linecap="round"/>
          <line x1="88" y1="62" x2="212" y2="62" stroke="#94B4E2" stroke-width="4"/>
          <rect x="82" y="50" width="9" height="24" rx="2" fill="#2575FC"/>
          <rect x="209" y="50" width="9" height="24" rx="2" fill="#2575FC"/>
        </g>
        <text x="18" y="34" fill="#86EFAC" font-size="9" font-family="JetBrains Mono,monospace">CORE TRAVADO · SEM ARQUEAR</text>
      </svg>`
    },
    gluteos: {
      name: "Posterior & Glúteos · Cadeia Posterior",
      ex: "Levantamento Terra Romeno (Stiff)",
      tempo: "Cadência 3-1-1 · Dobradiça de quadril",
      checks: [
        "Movimento inicia levando o quadril para trás (hip hinge), não dobrando a coluna",
        "Barra desliza próxima às coxas e canelas o tempo todo",
        "Joelhos em leve semiflexão fixa, sentindo alongar o posterior"
      ],
      avoid: "Evite afastar a barra do corpo ou descer além da sua mobilidade perdendo a lombar neutra.",
      svg: `<svg viewBox="0 0 300 220" role="img" aria-label="Animação biomecânica de levantamento terra romeno">
        <line x1="30" y1="196" x2="270" y2="196" stroke="#2D4160" stroke-width="2"/>
        <line x1="145" y1="128" x2="138" y2="194" stroke="#AEBDD2" stroke-width="9" stroke-linecap="round"/>
        <g class="rdl-torso">
          <line x1="145" y1="128" x2="145" y2="68" stroke="#E8EEF5" stroke-width="11" stroke-linecap="round"/>
          <circle cx="145" cy="52" r="12" fill="#5CC8FF"/>
        </g>
        <g class="rdl-bar">
          <line x1="152" y1="78" x2="156" y2="132" stroke="#5CC8FF" stroke-width="6" stroke-linecap="round"/>
          <circle cx="158" cy="136" r="13" fill="#2575FC" stroke="#5CC8FF" stroke-width="2"/>
        </g>
        <text x="18" y="34" fill="#86EFAC" font-size="9" font-family="JetBrains Mono,monospace">DOBRADIÇA DE QUADRIL · BARRA RENTE</text>
      </svg>`
    },
    core: {
      name: "Core & Abdômen · Estabilização",
      ex: "Prancha Isométrica Técnica",
      tempo: "Séries de 30s a 60s · Tensão ativa",
      checks: [
        "Linha contínua da cabeça, ombros, quadril e tornozelos",
        "Cotovelos exatamente abaixo dos ombros empurrando o solo",
        "Glúteos contraídos e respiração controlada mantendo o abdômen firme"
      ],
      avoid: "Evite deixar o quadril cair (sobrecarga lombar) ou elevar demais o bumbum.",
      svg: `<svg viewBox="0 0 300 220" role="img" aria-label="Animação biomecânica de prancha técnica correta">
        <line x1="25" y1="176" x2="275" y2="176" stroke="#2D4160" stroke-width="2"/>
        <line x1="65" y1="114" x2="245" y2="162" stroke="#22C55E" stroke-dasharray="4 4" stroke-width="1.5"/>
        <circle cx="72" cy="116" r="11" fill="#5CC8FF"/>
        <line x1="84" y1="120" x2="172" y2="142" stroke="#E8EEF5" stroke-width="11" stroke-linecap="round"/>
        <line x1="172" y1="142" x2="240" y2="172" stroke="#AEBDD2" stroke-width="8" stroke-linecap="round"/>
        <line x1="94" y1="124" x2="90" y2="172" stroke="#5CC8FF" stroke-width="7" stroke-linecap="round"/>
        <line x1="90" y1="172" x2="112" y2="172" stroke="#5CC8FF" stroke-width="6" stroke-linecap="round"/>
        <ellipse class="plank-core" cx="144" cy="136" rx="22" ry="10" fill="rgba(34,197,94,.32)" stroke="#22C55E" stroke-width="1.5"/>
        <text x="64" y="88" fill="#86EFAC" font-size="9" font-family="JetBrains Mono,monospace">ALINHAMENTO CERVICAL–LOMBAR CONTÍNUO</text>
      </svg>`
    }
  };

  let curMuscle = "pernas";
  const stageRoot = document.getElementById("bioAnimRoot");
  const renderMuscle = (key) => {
    curMuscle = key;
    const m = muscles[key];
    if (!m) return;
    document.querySelectorAll("[data-muscle]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-muscle") === key);
    });
    document.getElementById("bioGroup").textContent = m.name;
    document.getElementById("bioEx").textContent = m.ex;
    document.getElementById("bioTempo").textContent = m.tempo;
    document.getElementById("bioCanvas").innerHTML = m.svg;
    document.getElementById("bioChecks").innerHTML =
      m.checks.map((c) => `<li><span class="ico-ok">✓</span><span>${c}</span></li>`).join("") +
      `<li class="err-item"><span class="ico-err">!</span><span>${m.avoid}</span></li>`;
    document.getElementById("bioWaBtn").href = waUrl(
      `Olá Academia Garcia! Testei o Laboratório de Biomecânica no site (exercício: ${m.ex}) e gostaria de agendar uma visita ou orientação técnica na unidade do Rocio Pequeno.`
    );
  };
  document.querySelectorAll("[data-muscle]").forEach((el) => {
    el.addEventListener("click", () => renderMuscle(el.getAttribute("data-muscle")));
  });
  document.querySelectorAll("[data-speed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sp = btn.getAttribute("data-speed");
      document.querySelectorAll("[data-speed]").forEach((b) => b.classList.toggle("active", b === btn));
      stageRoot.classList.remove("slow", "paused");
      if (sp === "slow") stageRoot.classList.add("slow");
      if (sp === "pause") stageRoot.classList.add("paused");
    });
  });
  renderMuscle("pernas");

  // 2. WORKOUT BUILDER + FIRST MONTH + CROWD HEATMAP
  const state = { goal: "Hipertrofia", level: "Intermediário", freq: "4x por semana", slot: "Noite (18h–21h)" };
  const splits = {
    "3x por semana": { name: "Full Body / ABC Estruturado", focus: "Estímulo completo com recuperação ideal entre sessões." },
    "4x por semana": { name: "Upper / Lower (Superiores e Inferiores)", focus: "Equilíbrio entre volume semanal e descanso articular." },
    "5x por semana": { name: "ABCDE ou Push / Pull / Legs + Upper/Lower", focus: "Alta precisão por grupamento muscular e progressão de carga." },
    "6x por semana": { name: "Push / Pull / Legs 2x + Cardio Estratégico", focus: "Foco de performance e fisiculturismo aproveitando a faixa de seg a sex das 05h às 23h." }
  };
  const crowdSets = {
    semana: [
      { h: "05h", v: 46, c: "mid" }, { h: "07h", v: 78, c: "high" },
      { h: "09h", v: 44, c: "mid" }, { h: "11h", v: 32, c: "low" }, { h: "13h", v: 38, c: "low" },
      { h: "15h", v: 42, c: "mid" }, { h: "17h", v: 82, c: "high" }, { h: "19h", v: 94, c: "high" },
      { h: "21h", v: 58, c: "mid" }, { h: "22h", v: 34, c: "low" }
    ],
    sabado: [
      { h: "05h", v: 40, c: "mid" }, { h: "06h", v: 62, c: "mid" }, { h: "07h", v: 80, c: "high" },
      { h: "08h", v: 84, c: "high" }, { h: "09h", v: 70, c: "high" }, { h: "10h", v: 52, c: "mid" },
      { h: "11h", v: 38, c: "low" }, { h: "12h", v: 26, c: "low" }
    ]
  };
  const crowdEl = document.getElementById("crowdBars");
  const renderCrowd = (key) => {
    if (!crowdEl) return;
    crowdEl.innerHTML = crowdSets[key].map((d) =>
      '<div class="crowd-col"><div class="crowd-bar ' + d.c + '" style="height:' + d.v + '%" title="' + d.h + ': fluxo estimado ' + d.v + '%"></div><span>' + d.h + '</span></div>'
    ).join("");
    document.querySelectorAll("[data-crowd]").forEach((b) => {
      const on = b.getAttribute("data-crowd") === key;
      b.classList.toggle("active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  };
  renderCrowd("semana");
  document.querySelectorAll("[data-crowd]").forEach((b) => b.addEventListener("click", () => renderCrowd(b.getAttribute("data-crowd"))));
  const updatePlan = () => {
    const sp = splits[state.freq] || splits["4x por semana"];
    document.getElementById("planTitle").textContent = sp.name;
    document.getElementById("planDesc").textContent =
      `Objetivo: ${state.goal} · Nível: ${state.level} · Horário: ${state.slot}. ${sp.focus}`;
    const slotTip = state.slot.includes("Sábado")
      ? "Aos sábados a Garcia abre das 05h às 13h; domingo é fechado."
      : state.slot.includes("Noite")
      ? "Horário de maior energia! Se preferir mais agilidade, o período pós-21h ou 11h–15h costuma ser mais tranquilo."
      : "Ótima janela para manter constância com fluxo equilibrado de aparelhos.";
    document.getElementById("planTip").textContent = slotTip;
    document.getElementById("planWaBtn").href = waUrl(
      `Olá Academia Garcia! Montei meu plano inicial no site:\n• Objetivo: ${state.goal}\n• Nível: ${state.level}\n• Frequência: ${state.freq} (${sp.name})\n• Horário preferido: ${state.slot}\nQuero conhecer os planos disponíveis ou agendar meu primeiro treino!`
    );
  };
  document.querySelectorAll("[data-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = btn.getAttribute("data-group");
      const val = btn.getAttribute("data-val");
      state[g] = val;
      document.querySelectorAll(`[data-group="${g}"]`).forEach((b) => b.classList.toggle("active", b === btn));
      updatePlan();
    });
  });
  updatePlan();

  // 3. WELLHUB & TOTALPASS SIMULATOR + TABS
  const planOptions = {
    wellhub: [
      { v: "digital", l: "Digital (Gratuito — só apps)" },
      { v: "starter", l: "Starter (~R$ 39,99/mês)" },
      { v: "starter_plus", l: "Starter+ (~R$ 58,99/mês)" },
      { v: "basic", l: "Basic (a partir de R$ 69,99/mês) ★" },
      { v: "basic_plus", l: "Basic+ (a partir de R$ 99,99/mês)" },
      { v: "silver_plus", l: "Silver / Gold / Platinum / Diamond" }
    ],
    totalpass: [
      { v: "tp_lite", l: "TP Lite (plano de entrada — verificar cobertura)" },
      { v: "tp1", l: "TP1 (a partir de R$ 59,90/mês) ★" },
      { v: "tp2", l: "TP2 ou superior (TP2 / TP3 / TP4 / TP5)" }
    ]
  };
  const selPlat = document.getElementById("benPlat");
  const selPlan = document.getElementById("benPlan");
  const selLink = document.getElementById("benLink");
  const populatePlans = () => {
    const list = planOptions[selPlat.value] || planOptions.wellhub;
    selPlan.innerHTML = list.map((o) => `<option value="${o.v}">${o.l}</option>`).join("");
    selPlan.value = selPlat.value === "wellhub" ? "basic" : "tp1";
    evalBenefit();
  };
  const evalBenefit = () => {
    const p = selPlat.value, pl = selPlan.value, lk = selLink.value;
    const box = document.getElementById("benVerdict");
    const title = document.getElementById("benTitle");
    const text = document.getElementById("benText");
    const btn = document.getElementById("benWaBtn");

    if (lk === "autonomo") {
      box.className = "verdict-box warn";
      title.textContent = "Benefício corporativo exige empresa parceira";
      text.textContent = "Tanto Wellhub (antigo Gympass) quanto TotalPass operam no modelo B2B: autônomos e MEIs sem vínculo com empresa parceira não contratam individualmente (exceto se cadastrados como dependentes de um titular). Você pode treinar na Academia Garcia por mensalidade direta!";
    } else if ((p === "wellhub" && ["basic", "basic_plus", "silver_plus"].includes(pl)) || (p === "totalpass" && ["tp1", "tp2"].includes(pl))) {
      box.className = "verdict-box ok";
      const minName = p === "wellhub" ? "Wellhub Basic (R$ 69,99/mês)" : "TotalPass TP1 (R$ 59,90/mês)";
      title.textContent = "✓ Seu plano dá acesso à Academia Garcia!";
      let extra = "Faça o check-in por geolocalização no app ao chegar na Rua Almirante Barroso, 1200 e valide na recepção (limite padrão: 1 check-in por dia).";
      if (lk === "pj") extra += " Atenção PJ: confirme no app/RH se sua contratante libera prestadores PJ no convênio (o Wellhub pode exigir contrato de prestação de serviços).";
      if (lk === "dep") extra += " Atenção Dependente: confirme com o titular e no app se a empresa permite dependentes (até 3) e se há mensalidade própria.";
      if (lk === "estagio") extra += " Atenção Estagiário/Aprendiz: a elegibilidade depende da política cadastrada pelo RH da sua empresa — confirme no app.";
      text.textContent = `Cobertura confirmada a partir do ${minName}. ${extra}`;
    } else {
      box.className = "verdict-box warn";
      const need = p === "wellhub" ? "Basic (R$ 69,99/mês)" : "TP1 (R$ 59,90/mês)";
      title.textContent = `Necessita upgrade para o plano ${need}`;
      text.textContent = `A Academia Garcia (Rocio Pequeno) está disponível a partir do plano ${need}. Você pode fazer o upgrade direto no aplicativo ou conferir planos diretos na recepção.`;
    }
    btn.href = waUrl(`Olá Academia Garcia! Simulei meu benefício no site (${p.toUpperCase()} · plano ${pl} · perfil ${lk}) e quero confirmar meu primeiro check-in na unidade.`);
  };
  selPlat.addEventListener("change", populatePlans);
  selPlan.addEventListener("change", evalBenefit);
  selLink.addEventListener("change", evalBenefit);
  populatePlans();

  document.querySelectorAll("[data-btab]").forEach((t) => {
    t.addEventListener("click", () => {
      const id = t.getAttribute("data-btab");
      document.querySelectorAll("[data-btab]").forEach((b) => { b.classList.toggle("active", b === t); b.setAttribute("aria-selected", b === t ? "true" : "false"); });
      document.getElementById("steps-wellhub").hidden = id !== "wellhub";
      document.getElementById("steps-totalpass").hidden = id !== "totalpass";
    });
  });

  // 4. VIRTUAL STORE (Illustrative Catalog + Cart -> WhatsApp)
  const products = [
    { id: "whey", cat: "Suplementos", name: "Whey Protein Concentrado 900g", desc: "Proteína de rápida absorção para recuperação pós-treino.", price: 139.9 },
    { id: "crea", cat: "Suplementos", name: "Creatina Monohidratada 300g", desc: "Auxílio de força, potência e volume muscular diário.", price: 79.9 },
    { id: "pre", cat: "Suplementos", name: "Pré-Treino Foco & Energia 300g", desc: "Suporte de disposição para treinos intensos, do início da manhã à noite.", price: 99.9 },
    { id: "shake", cat: "Acessórios", name: "Coqueteleira Inox 700ml Garcia", desc: "Acabamento fosco térmico com misturador interno.", price: 54.9 },
    { id: "strap", cat: "Acessórios", name: "Par de Straps Reforçados", desc: "Segurança de pegada em remadas, terra e puxadas pesadas.", price: 49.9 },
    { id: "camisa", cat: "Vestuário", name: "Camiseta Dry-Fit Força & Foco", desc: "Tecido leve respirável de secagem rápida (P ao GG).", price: 69.9 },
    { id: "aval", cat: "Avaliação", name: "Avaliação Física & Composição", desc: "Mapeamento inicial de medidas e metas na unidade.", price: 65.0 },
    { id: "pers", cat: "Avaliação", name: "Sessão de Personal / Ajuste Técnico", desc: "Correção biomecânica individual dos exercícios principais.", price: 90.0 }
  ];
  const cart = new Map();
  const fmtBRL = (n) => "R$ " + n.toFixed(2).replace(".", ",");
  let curCat = "Todos";
  const renderStore = () => {
    const grid = document.getElementById("storeGrid");
    const list = curCat === "Todos" ? products : products.filter((p) => p.cat === curCat);
    grid.innerHTML = list.map((p) => `
      <article class="prod-card">
        <div>
          <span class="prod-cat">${p.cat}</span>
          <h3 style="margin:.35rem 0 .3rem">${p.name}</h3>
          <p style="margin:0;font-size:.84rem;color:var(--text-muted)">${p.desc}</p>
        </div>
        <div>
          <div class="prod-price">${fmtBRL(p.price)}</div>
          <div class="prod-note">Valor ilustrativo · confirmar estoque</div>
          <a class="btn btn-wa prod-buy" data-buy="${p.id}" href="#" target="_blank" rel="noopener">Comprar no WhatsApp</a>
          <button class="btn btn-secondary prod-add" type="button" data-add="${p.id}">+ Adicionar ao carrinho</button>
        </div>
      </article>`).join("");
    grid.querySelectorAll("[data-add]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-add");
        cart.set(id, (cart.get(id) || 0) + 1);
        renderStore();
        renderCart();
      });
    });
    grid.querySelectorAll("[data-buy]").forEach((a) => {
      const p = products.find((x) => x.id === a.getAttribute("data-buy"));
      a.href = waUrl(`Olá Academia Garcia! Quero comprar:\n• 1x ${p.name}\n• Valor sugerido (ilustrativo): ${fmtBRL(p.price)}\n• Retirada na recepção\nPodem confirmar disponibilidade e valor?`);
    });
  };
  document.querySelectorAll("[data-cat]").forEach((b) => {
    b.addEventListener("click", () => {
      curCat = b.getAttribute("data-cat");
      document.querySelectorAll("[data-cat]").forEach((x) => x.classList.toggle("active", x === b));
      renderStore();
    });
  });

  const renderCart = () => {
    let total = 0, qtyTotal = 0;
    const rows = [];
    cart.forEach((qty, id) => {
      const p = products.find((x) => x.id === id);
      if (!p || qty <= 0) return;
      total += p.price * qty;
      qtyTotal += qty;
      rows.push(`<div class="cart-row"><div><strong style="font-size:.88rem">${p.name}</strong><div class="mono" style="font-size:.78rem;color:var(--accent-bright)">${fmtBRL(p.price * qty)}</div></div><div class="qty-box"><button class="qty-btn" data-dec="${id}" aria-label="Diminuir">−</button><span class="mono">${qty}</span><button class="qty-btn" data-inc="${id}" aria-label="Aumentar">+</button></div></div>`);
    });
    document.getElementById("cartCount").textContent = String(qtyTotal);
    document.getElementById("dockCount").textContent = String(qtyTotal);
    document.querySelectorAll("[data-add]").forEach((b) => { const n = cart.get(b.getAttribute("data-add")) || 0; b.textContent = n ? "✓ No carrinho (" + n + ")" : "+ Adicionar ao carrinho"; });
    document.getElementById("cartTotal").textContent = fmtBRL(total);
    const itemsEl = document.getElementById("cartItems");
    itemsEl.innerHTML = rows.length ? rows.join("") : '<p style="color:var(--text-dim);font-size:.88rem">Seu pedido está vazio. Adicione itens da vitrine ilustrativa para montar sua mensagem no WhatsApp.</p>';
    itemsEl.querySelectorAll("[data-inc]").forEach((b) => b.addEventListener("click", () => { const id = b.getAttribute("data-inc"); cart.set(id, (cart.get(id) || 0) + 1); renderCart(); }));
    itemsEl.querySelectorAll("[data-dec]").forEach((b) => b.addEventListener("click", () => { const id = b.getAttribute("data-dec"); const n = (cart.get(id) || 1) - 1; if (n <= 0) cart.delete(id); else cart.set(id, n); renderCart(); }));

    const lines = [];
    cart.forEach((qty, id) => { const p = products.find((x) => x.id === id); if (p) lines.push(`• ${qty}x ${p.name} (est. ${fmtBRL(p.price * qty)})`); });
    const checkoutBtn = document.getElementById("cartCheckoutBtn");
    const nm = (document.getElementById("cartName").value || "").trim();
    checkoutBtn.href = waUrl(lines.length
      ? `*Pedido Loja Academia Garcia*\n${lines.join("\n")}\n*Subtotal sugerido (ilustrativo): ${fmtBRL(total)}*\nRetirada: na recepção${nm ? "\nNome: " + nm : ""}\nPodem confirmar disponibilidade e valores?`
      : "Olá Academia Garcia! Gostaria de consultar os produtos e planos disponíveis na recepção."
    );
  };
  document.getElementById("openCartBtn").addEventListener("click", () => document.getElementById("cartDrawer").classList.add("open"));
  document.getElementById("closeCartBtn").addEventListener("click", () => document.getElementById("cartDrawer").classList.remove("open"));
  document.getElementById("dockCartBtn").addEventListener("click", () => document.getElementById("cartDrawer").classList.add("open"));
  document.getElementById("cartName").addEventListener("input", renderCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.getElementById("cartDrawer").classList.remove("open"); });
  renderStore();
  renderCart();

  // Planos sem amarra simulator (valores sugeridos)
  const fxF = document.getElementById("fxFreq"), fxS = document.getElementById("fxStay"), fxR = document.getElementById("fxFear");
  const fxRun = () => {
    const f = parseFloat(fxF.value), stay = fxS.value, fear = fxR.checked;
    const perMonth = f * 4.33;
    let title, text, cost;
    if (stay === "visita") { title = "Diária ou Passe sábado"; text = "Para poucos dias, pague só os dias que treinar (seg–sex 05h–23h, sáb 05h–13h; domingo fechado)."; cost = Math.min(2, Math.max(1, Math.round(f))) * 25; }
    else if (stay === "teste") { title = "7 dias para conhecer"; text = "Experimente a semana inteira antes de decidir."; cost = 29.9; }
    else if (perMonth <= 5.5) { title = "Pacote 10 check-ins · 90 dias"; text = "Com até ~1 treino por semana, o pacote sai mais barato que pagar todo mês e não tem renovação automática."; cost = (perMonth / 10) * 149.9; }
    else if (fear) { title = 'Mensal "Pausa livre"'; text = "Você treina com frequência, mas sem ficar preso: pausa ou cancela sem multa."; cost = 89.9; }
    else { title = 'Mensal "Pausa livre" ou plano mensal da academia'; text = "Com 2 ou mais treinos por semana, o mensal tende a compensar. Confirme os planos mensais na recepção."; cost = 89.9; }
    const brl = (n) => "R$ " + n.toFixed(2).replace(".", ",");
    document.getElementById("fxTitle").textContent = title;
    document.getElementById("fxText").textContent = text;
    document.getElementById("fxCompare").innerHTML =
      "<div><span>" + (stay === "visita" ? "Custo estimado da estadia (1–2 diárias)" : stay === "teste" ? "Custo da semana de teste" : "Custo mensal estimado desta opção") + "</span><strong>" + brl(cost) + "</strong></div>" +
      "<div><span>Referência Wellhub Basic (mensal)</span><strong>R$ 69,99</strong></div>" +
      "<div><span>Referência TotalPass TP1 (mensal)</span><strong>R$ 59,90</strong></div>";
    document.getElementById("fxWa").href = "https://wa.me/5547984831271?text=" + encodeURIComponent("Olá Academia Garcia! Fiz o simulador 'Qual plano combina com você?' no site e a sugestão foi: " + title + ". Vocês oferecem esse plano? Quais os valores?");
  };
  [fxF, fxS, fxR].forEach((el) => el.addEventListener("change", fxRun));
  fxRun();

  // Terms modal
  const dlg = document.getElementById("termsModal");
  document.getElementById("openTermsBtn").addEventListener("click", () => dlg.showModal());
  document.getElementById("closeTermsBtn").addEventListener("click", () => dlg.close());

  // Player de música de treino (só toca ao clicar; entra e sai com fade, como no propus.ia.br)
  const gymBtn = document.getElementById("gymBtn"), gymAudio = document.getElementById("gymAudio");
  if (gymBtn && gymAudio) {
    const GYM_VOL = 0.35, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gymState = gymBtn.querySelector(".amb-state");
    let gymOn = false, gymFade = null;
    const gymUI = (on) => {
      gymBtn.setAttribute("aria-pressed", on ? "true" : "false");
      gymBtn.setAttribute("aria-label", on ? "Pausar música de treino" : "Tocar música de treino");
      if (gymState) gymState.textContent = on ? "tocando" : "desligado";
    };
    const fadeTo = (target, ms, done) => {
      if (gymFade) cancelAnimationFrame(gymFade);
      if (reduce) ms = Math.min(ms, 200);
      const from = gymAudio.volume; let start = null;
      const step = (ts) => {
        if (start === null) start = ts;
        const t = Math.min(1, (ts - start) / ms);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        gymAudio.volume = Math.max(0, Math.min(1, from + (target - from) * e));
        if (t < 1) gymFade = requestAnimationFrame(step);
        else { gymFade = null; if (done) done(); }
      };
      gymFade = requestAnimationFrame(step);
    };
    gymBtn.addEventListener("click", () => {
      if (!gymOn) {
        gymOn = true; gymUI(true);
        gymAudio.volume = 0;
        // O MP3 fica hospedado como texto base64 (o deploy aceita só texto); é baixado só no primeiro clique
        const p = gymAudio.dataset.loaded ? gymAudio.play() : gymLoad().then(() => gymAudio.play());
        if (p && p.catch) p.catch(() => { gymOn = false; gymUI(false); });
        fadeTo(GYM_VOL, 1200);
      } else {
        gymOn = false; gymUI(false);
        fadeTo(0, 600, () => { if (!gymOn) gymAudio.pause(); });
      }
    });
    // Aparece depois de rolar, para não cobrir os botões do topo da página (igual ao propus.ia.br)
    let gymLoading = null;
    const gymLoad = () => {
      if (gymAudio.dataset.loaded) return Promise.resolve();
      if (!gymLoading) gymLoading = fetch("assets/academia-gym-phonk.b64.txt?v=20261223a").then((r) => { if (!r.ok) throw new Error("audio " + r.status); return r.text(); }).then((b64) => {
        const bin = atob(b64.trim()); const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        gymAudio.src = URL.createObjectURL(new Blob([buf], { type: "audio/mpeg" }));
        gymAudio.dataset.loaded = "1";
      }).catch((e) => { gymLoading = null; throw e; });
      return gymLoading;
    };
    // aparece depois de rolar (igual ao propus.ia.br) e já prepara a música, para o play sair direto do clique (iPhone exige isso)
    const gymVis = () => { const show = window.scrollY >= 380; gymBtn.classList.toggle("amb-hide", !show); if (show) gymLoad().catch(() => {}); };
    window.addEventListener("scroll", gymVis, { passive: true });
    gymVis();
  }
})();
