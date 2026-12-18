(() => {
  "use strict";

  const state = {
    diag: { need: "abrir", sector: "comercio", urgency: "semana" },
    diagAttached: "",
    simAttached: "",
    checkAttached: "",
    activeTab: "abertura",
    checked: { abertura: new Set(), troca: new Set(), migracao: new Set() },
  };

  const navToggle = document.querySelector(".nav-toggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  const diagPlans = {
    abrir: {
      title: "Abertura estruturada de empresa em São Francisco do Sul",
      summary: "Definir CNAE, viabilidade municipal e enquadramento antes do registro evita retrabalho e impostos desnecessários nos primeiros meses.",
      steps: [
        "Confirmar viabilidade do endereço e alvará junto à Prefeitura de São Francisco do Sul.",
        "Escolher CNAEs principais e secundários compatíveis com o melhor regime tributário.",
        "Definir emissão de nota fiscal (NF-e/NFS-e) e certificado digital A1 para operar sem travas.",
      ],
      alert: "Confira a viabilidade de uso do solo antes de assinar contrato de aluguel comercial.",
    },
    mei: {
      title: "Regularização ou transição planejada de MEI para ME",
      summary: "Acompanhar o faturamento acumulado e planejar o desenquadramento evita cobrança retroativa e surpresas na emissão de notas.",
      steps: [
        "Levantar faturamento dos últimos 12 meses e situação de guias DAS-MEI em aberto.",
        "Avaliar se a atividade exige transição imediata para Microempresa no Simples Nacional.",
        "Estruturar pró-labore, emissão de notas e rotina mensal de apuração sem sustos.",
      ],
      alert: "Ultrapassar mais de 20% do teto do MEI gera efeitos retroativos ao início do ano-calendário.",
    },
    trocar: {
      title: "Troca de contabilidade organizada e sem paralisação",
      summary: "A migração pode ocorrer em qualquer mês do ano, com transferência formal de documentos, folha e obrigações acessórias.",
      steps: [
        "Revisar situação fiscal, certidões negativas e obrigações entregues nos últimos meses.",
        "Solicitar distrato e pacote de transição (balancetes, folha, eSocial e arquivos fiscais).",
        "Assumir o calendário mensal com checklist de documentos e canal direto de atendimento.",
      ],
      alert: "Não é preciso esperar janeiro para mudar de escritório; basta alinhar a data de corte.",
    },
    regularizar: {
      title: "Diagnóstico de pendências e regularização fiscal",
      summary: "Mapear exatamente quais guias, declarações ou cadastros estão pendentes permite priorizar o que libera certidões e evita multas crescentes.",
      steps: [
        "Emitir relatório completo de situação fiscal (Receita Federal, Estado e Município).",
        "Identificar declarações ausentes e comparar opções de regularização ou parcelamento.",
        "Estabelecer rotina preventiva mensal para manter certidões sempre regulares.",
      ],
      alert: "Em muitos casos, pendências cadastrais simples bloqueiam notas fiscais e crédito bancário.",
    },
    pf: {
      title: "Organização de Pessoa Física e Imposto de Renda (IRPF)",
      summary: "Cruzar informes de rendimentos, bens, despesas dedutíveis e ganhos extras reduz o risco de malha fina.",
      steps: [
        "Reunir informes bancários, comprovantes médicos/educacionais e movimentações de bens.",
        "Verificar obrigatoriedade de carnê-leão ou apuração de ganho de capital mensal.",
        "Comparar modelo completo vs. simplificado antes da transmissão oficial.",
      ],
      alert: "Guardar recibos e notas ao longo do ano facilita a declaração e evita correções de última hora.",
    },
  };

  const sectorLabels = {
    comercio: "Comércio local",
    servicos: "Serviços / Profissional liberal",
    portuario: "Logística / Porto / Comex",
    industria: "Indústria / Obras / Técnico",
    autonomo: "Autônomo / Pessoa Física",
  };
  const urgencyLabels = {
    semana: "Prioridade: Alta (esta semana)",
    mes: "Prioridade: Planejada (este mês)",
    planejar: "Prioridade: Exploratória",
  };

  function renderDiag() {
    const plan = diagPlans[state.diag.need];
    document.getElementById("diagTitle").textContent = plan.title;
    document.getElementById("diagSummary").textContent = plan.summary;
    document.getElementById("diagPriority").textContent = urgencyLabels[state.diag.urgency];
    const stepsEl = document.getElementById("diagSteps");
    stepsEl.innerHTML = plan.steps.map((s) => "<li>" + s + "</li>").join("");
    document.getElementById("diagAlert").innerHTML = "<strong>Ponto de atenção (" + sectorLabels[state.diag.sector] + "):</strong> " + plan.alert;
  }

  document.querySelectorAll(".choice-grid").forEach((grid) => {
    const group = grid.dataset.group;
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".choice");
      if (!btn) return;
      grid.querySelectorAll(".choice").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      state.diag[group] = btn.dataset.value;
      renderDiag();
    });
  });

  document.getElementById("diagSendBtn").addEventListener("click", () => {
    const plan = diagPlans[state.diag.need];
    state.diagAttached = "Diagnóstico 30s: " + plan.title + " | Setor: " + sectorLabels[state.diag.sector] + " | " + urgencyLabels[state.diag.urgency] + ".";
    updateMessage();
    document.getElementById("pre-atendimento").scrollIntoView({ behavior: "smooth" });
  });

  const revRange = document.getElementById("revRange");
  const payRange = document.getElementById("payRange");
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  function effectiveRate(rbt12, table) {
    const row = table.find((r) => rbt12 <= r.limit) || table[table.length - 1];
    return Math.max(0, (rbt12 * row.rate - row.ded) / rbt12);
  }

  const anexoIII = [
    { limit: 180000, rate: 0.06, ded: 0 },
    { limit: 360000, rate: 0.112, ded: 9360 },
    { limit: 720000, rate: 0.135, ded: 17640 },
    { limit: 1800000, rate: 0.16, ded: 35640 },
    { limit: 3600000, rate: 0.21, ded: 125640 },
  ];
  const anexoV = [
    { limit: 180000, rate: 0.155, ded: 0 },
    { limit: 360000, rate: 0.18, ded: 4500 },
    { limit: 720000, rate: 0.195, ded: 9900 },
    { limit: 1800000, rate: 0.205, ded: 17100 },
    { limit: 3600000, rate: 0.23, ded: 62100 },
  ];

  function renderSim() {
    const rev = Number(revRange.value);
    const pay = Number(payRange.value);
    const rbt12 = rev * 12;
    const factor = rev > 0 ? (pay / rev) * 100 : 0;
    const rIII = effectiveRate(rbt12, anexoIII);
    const rV = effectiveRate(rbt12, anexoV);
    const dasIII = rev * rIII;
    const dasV = rev * rV;
    const diff = Math.max(0, dasV - dasIII);
    const neededPay = Math.max(0, rev * 0.28 - pay);

    document.getElementById("revOut").textContent = brl(rev);
    document.getElementById("payOut").textContent = brl(pay);
    document.getElementById("factorPct").textContent = factor.toFixed(1).replace(".", ",") + "%";
    const fillPct = Math.min(100, (factor / 50) * 100);
    document.getElementById("factorFill").style.width = fillPct + "%";
    document.getElementById("factorTrack").setAttribute("aria-valuenow", String(Math.round(factor)));

    document.getElementById("taxV").textContent = brl(dasV) + " / mês";
    document.getElementById("rateV").textContent = "Alíquota efetiva ref.: " + (rV * 100).toFixed(2).replace(".", ",") + "%";
    document.getElementById("taxIII").textContent = brl(dasIII) + " / mês";
    document.getElementById("rateIII").textContent = "Alíquota efetiva ref.: " + (rIII * 100).toFixed(2).replace(".", ",") + "%";

    const badge = document.getElementById("simStatusBadge");
    const insight = document.getElementById("simInsight");
    if (factor >= 28) {
      badge.textContent = "Atingiu 28% ou mais · Enquadramento orientativo no Anexo III";
      badge.classList.add("is-good");
      insight.innerHTML = "<p><strong>Leitura prática:</strong> sua folha/pró-labore atinge o patamar de referência de 28%, com diferença bruta estimada de <strong>" + brl(diff) + "/mês</strong> no DAS frente ao Anexo V. Vale validar com o contador os CNAEs e o histórico real de 12 meses.</p>";
    } else {
      badge.textContent = "Abaixo de 28% · Enquadramento orientativo no Anexo V";
      badge.classList.remove("is-good");
      insight.innerHTML = "<p><strong>Leitura prática:</strong> faltam aproximadamente <strong>" + brl(neededPay) + "/mês</strong> em folha ou pró-labore para atingir 28%. A diferença bruta estimada no DAS é de <strong>" + brl(diff) + "/mês</strong> — confirme com o contador o impacto de INSS e IRRF sobre o pró-labore antes de ajustar.</p>";
    }
  }

  revRange.addEventListener("input", renderSim);
  payRange.addEventListener("input", renderSim);

  document.getElementById("simSendBtn").addEventListener("click", () => {
    const rev = Number(revRange.value);
    const pay = Number(payRange.value);
    const factor = ((pay / rev) * 100).toFixed(1).replace(".", ",");
    state.simAttached = "Simulação orientativa Fator R: faturamento " + brl(rev) + "/mês, folha/pró-labore " + brl(pay) + "/mês (Fator R ~" + factor + "%). Quero validar o enquadramento real.";
    updateMessage();
    document.getElementById("pre-atendimento").scrollIntoView({ behavior: "smooth" });
  });

  const checklists = {
    abertura: {
      title: "Documentos base para abrir sua empresa",
      sub: "Tenha estes itens prontos para acelerar viabilidade, contrato social e CNPJ.",
      items: [
        { id: "rg", label: "RG, CPF ou CNH dos sócios", hint: "Cópia digital legível e atualizada" },
        { id: "end", label: "Comprovante de residência dos sócios", hint: "Conta recente (água, luz ou telefone)" },
        { id: "iptu", label: "IPTU ou inscrição imobiliária do local", hint: "Necessário para consulta de viabilidade em SFS" },
        { id: "gov", label: "Conta Gov.br (nível Prata ou Ouro)", hint: "Usada na assinatura digital de registros" },
        { id: "atv", label: "Lista das atividades que vai exercer", hint: "Define CNAEs e alíquotas corretas" },
        { id: "ir", label: "Recibo do último IRPF (se declarou)", hint: "Agiliza cadastros na Receita Federal" },
      ],
    },
    troca: {
      title: "Documentos para troca de contador sem travas",
      sub: "Organize o básico para a transição segura da contabilidade anterior.",
      items: [
        { id: "cs", label: "Contrato Social e última alteração", hint: "Documento consolidado da empresa" },
        { id: "cert", label: "Certificado Digital A1 ou A3 ativo", hint: "Para consultas fiscais e procuração" },
        { id: "bal", label: "Balancete e livros do último exercício", hint: "Solicitados ao escritório anterior" },
        { id: "folha", label: "Cadastro de funcionários e folha/eSocial", hint: "Mantém férias e guias sem falhas" },
        { id: "xml", label: "Notas fiscais e extratos bancários recentes", hint: "Garante continuidade da escrita" },
        { id: "sen", label: "Acessos municipais (NFS-e) e estaduais", hint: "Para emissão e consultas sem parada" },
      ],
    },
    migracao: {
      title: "Checklist para migração de MEI para ME",
      sub: "Prepare a transição antes que o limite anual gere pendências.",
      items: [
        { id: "ccmei", label: "CCMEI atualizado e senha Gov.br", hint: "Certificado de Condição de MEI" },
        { id: "fat", label: "Extrato de faturamento dos últimos 12 meses", hint: "Notas emitidas e vendas registradas" },
        { id: "das", label: "Situação das guias DAS-MEI", hint: "Verificar se há parcelas em aberto" },
        { id: "endm", label: "IPTU / endereço atualizado do negócio", hint: "Para atualização municipal em SFS" },
        { id: "cnaem", label: "Conferência de atividades (CNAEs)", hint: "Avaliar anexo ideal no Simples" },
        { id: "certm", label: "Certificado Digital e-CNPJ A1", hint: "Obrigatório para a nova rotina de ME" },
      ],
    },
  };

  function renderChecklist() {
    const data = checklists[state.activeTab];
    const done = state.checked[state.activeTab];
    document.getElementById("checkTitle").textContent = data.title;
    document.getElementById("checkSub").textContent = data.sub;

    const listEl = document.getElementById("checkList");
    listEl.innerHTML = data.items
      .map((item) => {
        const isDone = done.has(item.id);
        return '<li class="check-item ' + (isDone ? "is-checked" : "") + '"><label><input type="checkbox" data-id="' + item.id + '" ' + (isDone ? "checked" : "") + "><span><strong>" + item.label + "</strong><small>" + item.hint + "</small></span></label></li>";
      })
      .join("");

    const total = data.items.length;
    const count = done.size;
    const pct = Math.round((count / total) * 100);
    document.getElementById("checkCount").textContent = count + " de " + total + " prontos (" + pct + "%)";
    document.getElementById("checkFill").style.width = pct + "%";
  }

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      state.activeTab = tab.dataset.tab;
      renderChecklist();
    });
  });

  document.getElementById("checkList").addEventListener("change", (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    const set = state.checked[state.activeTab];
    if (cb.checked) set.add(cb.dataset.id);
    else set.delete(cb.dataset.id);
    renderChecklist();
  });

  function getMissingText() {
    const data = checklists[state.activeTab];
    const done = state.checked[state.activeTab];
    const missing = data.items.filter((i) => !done.has(i.id)).map((i) => i.label);
    if (missing.length === 0) return "Checklist (" + data.title + "): todos os " + data.items.length + " documentos já estão separados.";
    return "Checklist (" + data.title + "): já separei " + done.size + "/" + data.items.length + ". Falta separar: " + missing.join("; ") + ".";
  }

  document.getElementById("copyMissingBtn").addEventListener("click", async () => {
    const fb = document.getElementById("checkFeedback");
    try {
      await navigator.clipboard.writeText(getMissingText());
      fb.textContent = "Lista copiada para a área de transferência.";
    } catch {
      fb.textContent = "Use o botão ao lado para levar a lista ao pré-atendimento.";
    }
    setTimeout(() => { fb.textContent = ""; }, 4000);
  });

  document.getElementById("checkSendBtn").addEventListener("click", () => {
    state.checkAttached = getMissingText();
    updateMessage();
    document.getElementById("pre-atendimento").scrollIntoView({ behavior: "smooth" });
  });

  const obligations = [
    { day: "Dia 20 (mensal)", tag: "MEI", cat: "mei", title: "DAS-MEI", desc: "Guia mensal unificada do Microempreendedor Individual (INSS, ICMS/ISS)." },
    { day: "Até 31/05 (anual)", tag: "MEI", cat: "mei", title: "DASN-SIMEI", desc: "Declaração anual de faturamento do MEI referente ao ano-calendário anterior." },
    { day: "Dia 20 (mensal)", tag: "Simples", cat: "simples", title: "DAS — Simples Nacional", desc: "Apuração mensal unificada conforme faturamento e anexo da empresa." },
    { day: "Até 31/03 (anual)", tag: "Simples", cat: "simples", title: "DEFIS", desc: "Declaração de Informações Socioeconômicas e Fiscais do Simples Nacional." },
    { day: "Dia 20 (mensal)", tag: "Folha", cat: "folha", title: "FGTS Digital & DARF Previdenciário", desc: "Recolhimento de FGTS e contribuições previdenciárias vinculadas à DCTFWeb/eSocial." },
    { day: "Último dia útil", tag: "PF", cat: "pf", title: "Carnê-Leão & Ganho de Capital", desc: "Apuração mensal para autônomos, aluguéis recebidos de PF e venda de bens com lucro." },
  ];

  function renderCalendar(filter) {
    const list = filter === "todos" ? obligations : obligations.filter((o) => o.cat === filter);
    document.getElementById("calendarGrid").innerHTML = list
      .map((o) => '<article class="cal-item"><div class="cal-item__top"><span class="cal-item__day">' + o.day + '</span><span class="cal-item__tag">' + o.tag + "</span></div><h3>" + o.title + "</h3><p>" + o.desc + "</p></article>")
      .join("");
  }

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((p) => {
        p.classList.remove("is-active");
        p.setAttribute("aria-pressed", "false");
      });
      pill.classList.add("is-active");
      pill.setAttribute("aria-pressed", "true");
      renderCalendar(pill.dataset.filter);
    });
  });

  const leadName = document.getElementById("leadName");
  const leadCompany = document.getElementById("leadCompany");
  const leadNotes = document.getElementById("leadNotes");
  const generatedMsg = document.getElementById("generatedMsg");
  const mailtoBtn = document.getElementById("mailtoBtn");

  function updateMessage() {
    const lines = ["Olá, equipe da Racional Contabilidade! Gostaria de um atendimento:"];
    if (leadName.value.trim()) lines.push("• Nome: " + leadName.value.trim());
    if (leadCompany.value.trim()) lines.push("• Empresa/Atividade: " + leadCompany.value.trim());
    if (state.diagAttached) lines.push("• " + state.diagAttached);
    if (state.simAttached) lines.push("• " + state.simAttached);
    if (state.checkAttached) lines.push("• " + state.checkAttached);
    if (leadNotes.value.trim()) lines.push("• Detalhe adicional: " + leadNotes.value.trim());
    if (lines.length === 1) {
      lines.push("• Objetivo: conversar sobre abertura, regularização ou assessoria contábil em São Francisco do Sul.");
    }
    const text = lines.join("\n");
    generatedMsg.value = text;
    mailtoBtn.href = "mailto:racional@racionalcontabilidade.com?subject=" + encodeURIComponent("Pré-atendimento pelo site — Racional Contabilidade") + "&body=" + encodeURIComponent(text);
  }

  [leadName, leadCompany, leadNotes].forEach((el) => el.addEventListener("input", updateMessage));

  document.getElementById("resetBuilderBtn").addEventListener("click", () => {
    state.diagAttached = "";
    state.simAttached = "";
    state.checkAttached = "";
    leadName.value = "";
    leadCompany.value = "";
    leadNotes.value = "";
    updateMessage();
  });

  document.getElementById("copyMsgBtn").addEventListener("click", async () => {
    const fb = document.getElementById("msgFeedback");
    try {
      await navigator.clipboard.writeText(generatedMsg.value);
      fb.textContent = "Resumo copiado! Você pode colar no e-mail ou enviar no atendimento.";
    } catch {
      generatedMsg.select();
      fb.textContent = "Texto selecionado — use Ctrl+C / Copiar.";
    }
    setTimeout(() => { fb.textContent = ""; }, 4500);
  });

  renderDiag();
  renderSim();
  renderChecklist();
  renderCalendar("todos");
  updateMessage();
})();
