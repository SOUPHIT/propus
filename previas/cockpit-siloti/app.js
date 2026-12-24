(function () {
  // Conversion & interaction tracking (Checklist Mestre Propus #9)
  window.dataLayer = window.dataLayer || [];
  window.__propusEvents = [];
  window.propusTrack = function (eventName, detail) {
    const payload = { event: eventName, source: "cockpit_siloti", detail: detail || "", ts: new Date().toISOString() };
    window.dataLayer.push(payload);
    window.__propusEvents.push(payload);
    if (typeof window.gtag === "function") window.gtag("event", eventName, payload);
  };
  document.addEventListener("click", function (e) {
    const el = e.target.closest("[data-track]");
    if (el) window.propusTrack(el.getAttribute("data-track"), el.textContent.trim().slice(0, 40));
  });

  // Theme toggle
  const html = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const brandLogo = document.getElementById("brand-logo");
  function syncTheme(mode) {
    html.setAttribute("data-theme", mode);
    themeLabel.textContent = mode === "dark" ? "Modo Claro" : "Modo Escuro";
    const key = mode === "dark" ? "logo-escuro" : "logo-claro";
    brandLogo.setAttribute("data-asset", key);
    if (window.__SILOTI_ASSETS__ && window.__SILOTI_ASSETS__[key]) brandLogo.src = window.__SILOTI_ASSETS__[key];
  }
  themeBtn.addEventListener("click", function () {
    syncTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // Module tabs
  const navChips = document.querySelectorAll(".nav-chip");
  const panels = document.querySelectorAll(".panel[data-module]");
  navChips.forEach(function (btn) {
    btn.addEventListener("click", function () {
      navChips.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      const target = btn.getAttribute("data-section");
      panels.forEach(function (p) {
        p.classList.toggle("is-hidden", target !== "all" && p.getAttribute("data-module") !== target);
      });
    });
  });

  // 1. Grupo (8 empresas - PÚBLICA)
  const companies = [
    { name: "Siloti & Cia Ltda", role: "Indústria de moagem de milho + matriz (3 filiais)", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (desde 2002)", capital: "Cap. social público: R$ 1,6 mi" },
    { name: "Rododez Transportes Ltda", role: "Transporte rodoviário de cargas e logística", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa", capital: "Cap. social público: R$ 1,46 mi" },
    { name: "Siloti Administração de Bens Ltda", role: "Patrimônio imobiliário + agropecuária (Alto Piquiri)", city: "Assis Chateaubriand / Alto Piquiri", status: "ativa", statusLabel: "Ativa", capital: "Cap. social público: R$ 96,9 mi" },
    { name: "Siloti Agronegócios Ltda", role: "Produção de soja, milho, trigo e pecuária", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (nov/2025)", capital: "Cap. social público: R$ 10 mil" },
    { name: "Siloti Holding Ltda", role: "Participações societárias do grupo", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (dez/2025)", capital: "Cap. social público: R$ 10 mil" },
    { name: "JLS Holding Ltda", role: "Holding patrimonial", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (dez/2025)", capital: "Cap. social público: R$ 3,26 mi" },
    { name: "Siloti Agroshow – Prod. Agrícolas Ltda", role: "Produtos agrícolas (quadro desde 2006)", city: "Município a confirmar", status: "verificar", statusLabel: "Status em verificação", capital: "Fonte pública incompleta" },
    { name: "J L S Agro Ltda", role: "Atividades agropecuárias (quadro desde 2022)", city: "Município a confirmar", status: "verificar", statusLabel: "Status em verificação", capital: "Cap. social público: R$ 100 mil" }
  ];
  const groupGrid = document.getElementById("group-grid");
  function renderGroup(filter) {
    groupGrid.innerHTML = companies
      .filter(function (c) { return filter === "all" || c.status === filter; })
      .map(function (c) {
        const badge = c.status === "ativa" ? '<span class="tag tag-pub">' + c.statusLabel + '</span>' : '<span class="tag tag-warn">' + c.statusLabel + '</span>';
        return '<article class="item-card"><h4>' + c.name + '</h4><p class="item-meta">' + c.role + '</p><p class="item-meta">' + c.city + '</p><div class="item-foot">' + badge + '<span class="item-meta">' + c.capital + '</span></div></article>';
      }).join("");
  }
  renderGroup("all");
  document.querySelectorAll("[data-group-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-group-filter]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderGroup(btn.getAttribute("data-group-filter"));
    });
  });

  // 2. Fábrica (DEMO)
  const factoryData = {
    hoje: {
      cards: [
        { k: "Milho recebido", v: "132,0 t", s: "4 cargas conferidas" },
        { k: "Milho processado", v: "118,4 t", s: "2 turnos ativos" },
        { k: "Empacotamento varejo", v: "2.940 fardos", s: "20×1 kg (58,8 t)" },
        { k: "Pedidos em carteira", v: "14 pedidos", s: "PR, SC e SP (DEMO)" }
      ],
      yields: [
        { name: "Farinha / Fubá (Italiano + Mimoso)", pct: 34 },
        { name: "Gritz Fino & Grosso (Industrial)", pct: 22 },
        { name: "Canjica & Canjiquinha", pct: 13 },
        { name: "Farelo de Milho (Degerminação)", pct: 29 }
      ]
    },
    "7d": {
      cards: [
        { k: "Milho recebido (7d)", v: "785,0 t", s: "24 cargas conferidas" },
        { k: "Milho processado (7d)", v: "712,6 t", s: "94% capacidade útil" },
        { k: "Empacotamento varejo", v: "17.420 fardos", s: "20×1 kg (348,4 t)" },
        { k: "Estoque acabado", v: "214,0 t", s: "Giro médio 4,2 dias" }
      ],
      yields: [
        { name: "Farinha / Fubá (Italiano + Mimoso)", pct: 35 },
        { name: "Gritz Fino & Grosso (Industrial)", pct: 21 },
        { name: "Canjica & Canjiquinha", pct: 14 },
        { name: "Farelo de Milho (Degerminação)", pct: 28 }
      ]
    },
    mes: {
      cards: [
        { k: "Milho recebido (mês)", v: "3.140 t", s: "96 cargas conferidas" },
        { k: "Milho processado (mês)", v: "2.890 t", s: "Meta mensal: 3.000 t" },
        { k: "Empacotamento varejo", v: "68.500 fardos", s: "1.370 t embaladas" },
        { k: "Expedição concluída", v: "97,2%", s: "Entregas no prazo (DEMO)" }
      ],
      yields: [
        { name: "Farinha / Fubá (Italiano + Mimoso)", pct: 36 },
        { name: "Gritz Fino & Grosso (Industrial)", pct: 22 },
        { name: "Canjica & Canjiquinha", pct: 13 },
        { name: "Farelo de Milho (Degerminação)", pct: 27 }
      ]
    }
  };
  function renderFactory(p) {
    const d = factoryData[p];
    document.getElementById("factory-metrics").innerHTML = d.cards.map(function (c) {
      return '<div class="mini-kpi"><span>' + c.k + '</span><strong>' + c.v + '</strong><small>' + c.s + '</small></div>';
    }).join("");
    document.getElementById("yield-bars").innerHTML = d.yields.map(function (y) {
      return '<div class="bar-row"><div class="bar-top"><span>' + y.name + '</span><strong class="mono">' + y.pct + '%</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + Math.min(y.pct * 2.3, 100) + '%"></div></div></div>';
    }).join("");
  }
  renderFactory("hoje");
  document.querySelectorAll("[data-period]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-period]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderFactory(btn.getAttribute("data-period"));
    });
  });

  // 3. Produtos Siloti (Preços públicos reais onde confirmados + volumes DEMO)
  const products = [
    { name: "Fubá Italiano (Farinha Média)", line: "varejo", pack: "1 kg · fardo 20×1 kg", priceLabel: "R$ 3,43–4,26/kg", priceSource: "pub", refKg: 3.65, volTon: 145, status: "Confirmado em estoque (PR/SC 2026)" },
    { name: "Canjiquinha Amarela Fina", line: "varejo", pack: "Pacote 1 kg", priceLabel: "R$ 4,09–4,26/kg", priceSource: "pub", refKg: 4.09, volTon: 58, status: "Confirmado em estoque (PR 2026)" },
    { name: "Fubá Mimoso (Farinha Fina)", line: "varejo", pack: "1 kg · fardo 20×1 kg", priceLabel: "Est. R$ 3,50–4,30/kg", priceSource: "demo", refKg: 3.70, volTon: 120, status: "Embalagem ativa visível (2025–2026)" },
    { name: "Fubá Pré-Cozido", line: "varejo", pack: "Embalagem varejo", priceLabel: "Sob consulta (DEMO R$ 4,80/kg)", priceSource: "demo", refKg: 4.80, volTon: 32, status: "Catálogo oficial (confirmar 2026)" },
    { name: "Flocos de Milho", line: "varejo", pack: "Embalagem varejo", priceLabel: "Sob consulta (DEMO R$ 5,10/kg)", priceSource: "demo", refKg: 5.10, volTon: 28, status: "Ativo B2Brazil (2026)" },
    { name: "Flocão de Milho", line: "varejo", pack: "Embalagem varejo", priceLabel: "Sob consulta (DEMO R$ 4,60/kg)", priceSource: "demo", refKg: 4.60, volTon: 36, status: "Catálogo oficial (confirmar 2026)" },
    { name: "Canjica Amarela", line: "varejo", pack: "Varejo / Indústria", priceLabel: "Sob consulta (DEMO R$ 4,40/kg)", priceSource: "demo", refKg: 4.40, volTon: 42, status: "Ativo B2Brazil (2026)" },
    { name: "Creme de Milho (Extrafina)", line: "industrial", pack: "Ensacado B2B", priceLabel: "Cotação B2B (DEMO R$ 3,20/kg)", priceSource: "demo", refKg: 3.20, volTon: 85, status: "Linha industrial / empacotadoras" },
    { name: "Gritz Fino", line: "industrial", pack: "Ensacado B2B", priceLabel: "Cotação B2B (DEMO R$ 3,15/kg)", priceSource: "demo", refKg: 3.15, volTon: 110, status: "Salgadinhos / snacks / empacotadoras" },
    { name: "Gritz Grosso", line: "industrial", pack: "Ensacado B2B", priceLabel: "Cotação B2B (DEMO R$ 3,10/kg)", priceSource: "demo", refKg: 3.10, volTon: 95, status: "Snacks / flocos / empacotadoras" },
    { name: "Canjiquinha Grossa", line: "industrial", pack: "Ensacado B2B", priceLabel: "Cotação B2B (DEMO R$ 2,65/kg)", priceSource: "demo", refKg: 2.65, volTon: 74, status: "Moageiras / ração aves" },
    { name: "Farelo de Milho", line: "industrial", pack: "Sacaria / Granel", priceLabel: "Cotação B2B (DEMO R$ 1,35/kg)", priceSource: "demo", refKg: 1.35, volTon: 210, status: "Nutrição animal (degerminação)" }
  ];
  function fmtBRL(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }); }
  const tbody = document.getElementById("products-tbody");
  function renderProducts(filter) {
    tbody.innerHTML = products
      .filter(function (p) { return filter === "all" || p.line === filter; })
      .map(function (p) {
        const rev = p.volTon * 1000 * p.refKg;
        const pTag = p.priceSource === "pub" ? '<span class="tag tag-pub">PÚBLICA</span>' : '<span class="tag tag-demo">DEMO</span>';
        return '<tr><td><strong>' + p.name + '</strong></td><td>' + p.pack + '</td><td>' + pTag + ' ' + p.priceLabel + '</td><td class="mono">' + p.volTon + ' t</td><td class="mono">' + fmtBRL(rev) + '</td><td>' + p.status + '</td></tr>';
      }).join("");
  }
  renderProducts("all");
  document.querySelectorAll("[data-prod-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-prod-filter]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderProducts(btn.getAttribute("data-prod-filter"));
    });
  });

  // Simulador de Lote & Margem (DEMO)
  const simSku = document.getElementById("sim-sku");
  const simTon = document.getElementById("sim-ton");
  const simCorn = document.getElementById("sim-corn");
  products.forEach(function (p, i) {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = p.name + " (" + p.priceLabel + ")";
    simSku.appendChild(opt);
  });
  function updateSim() {
    const p = products[Number(simSku.value)];
    const ton = Number(simTon.value);
    const cornSc = Number(simCorn.value);
    document.getElementById("sim-ton-val").textContent = ton + " t (" + (ton * 50).toLocaleString("pt-BR") + " fardos de 20 kg)";
    document.getElementById("sim-corn-val").textContent = "R$ " + cornSc + ",00 / sc 60 kg";
    const cornTonNeeded = ton / 0.68; // rendimento médio degerminado ilustrativo
    const cornCost = (cornTonNeeded * 1000 / 60) * cornSc;
    const rev = ton * 1000 * p.refKg;
    const byproduct = (cornTonNeeded - ton) * 1000 * 1.15; // farelo/subproduto
    const grossMargin = rev + byproduct - cornCost;
    const marginPct = ((grossMargin / (rev + byproduct)) * 100).toFixed(1);
    document.getElementById("sim-results").innerHTML =
      '<div class="mini-kpi"><span>Milho bruto necessário</span><strong>' + cornTonNeeded.toFixed(1) + ' t</strong><small>Base rendimento 68%</small></div>' +
      '<div class="mini-kpi"><span>Custo matéria-prima</span><strong>' + fmtBRL(cornCost) + '</strong><small>Milho a R$ ' + cornSc + '/sc</small></div>' +
      '<div class="mini-kpi"><span>Receita + subproduto</span><strong>' + fmtBRL(rev + byproduct) + '</strong><small>Ref. R$ ' + p.refKg.toFixed(2) + '/kg</small></div>' +
      '<div class="mini-kpi"><span>Margem bruta (DEMO)</span><strong class="' + (grossMargin > 0 ? "ok" : "alert") + '">' + fmtBRL(grossMargin) + ' (' + marginPct + '%)</strong><small>Antes de energia/embalagem</small></div>';
  }
  [simSku, simTon, simCorn].forEach(function (el) { el.addEventListener("input", updateSim); });
  updateSim();

  
  // 3B. Revendas por Região (PÚBLICA + pendentes)
  const resellers = [
    { name: "Siloti - Indústria (Fábrica)", reg: "Assis Chateaubriand / Oeste PR", status: "Confirmada (PÚBLICA)", cls: "ok", info: "R. Antônio Siloti, 230 · Retirada mediante pedido mínimo e agendamento · Tel. (44) 3528-5249." },
    { name: "REAALCOM Alimentos (Real Alimentos)", reg: "Cascavel / Oeste PR (~70 km)", status: "Confirmada (PÚBLICA)", cls: "ok", info: "R. Jorge Lacerda, 1066 · Tel. (45) 3326-4380 · Catálogo lista Fubá Média Siloti (Italiano) 1 kg." },
    { name: "Concorde Logística e Distribuição", reg: "Curitiba / RMC + envio nacional", status: "Em estoque (PÚBLICA)", cls: "ok", info: "Fubá Italiano 1 kg e Canjiquinha Fina 1 kg a R$ 4,26 (R$ 4,09 Pix) · Tel. (41) 3025-6800." },
    { name: "Central de Alimentos", reg: "Itajaí / Vale do Itajaí SC + Brasil", status: "Em estoque (PÚBLICA)", cls: "ok", info: "Fardo 20×1 kg Fubá Italiano Siloti a R$ 68,54 Pix / R$ 78,96 cartão · foto Fubá Mimoso 1 kg." },
    { name: "Grandes redes (Muffato, Condor, Atacadão, Assaí, Angeloni)", reg: "PR / SC / Sul", status: "A confirmar com a Siloti", cls: "warn", info: "Sem listagem pública online confirmada da marca Siloti em dez/2026." },
    { name: "Marketplaces & Apps (Mercado Livre, Shopee, iFood/99)", reg: "Nacional / Última milha", status: "A confirmar com a Siloti", cls: "warn", info: "Nenhum anúncio oficial ou mercado local confirmado em buscas abertas de dez/2026." }
  ];
  const resGrid = document.getElementById("resellers-grid");
  if (resGrid) {
    resGrid.innerHTML = resellers.map(function (r) {
      return '<article class="item-card"><h4>' + r.name + '</h4><p class="item-meta">' + r.reg + '</p><p class="item-meta">' + r.info + '</p><div class="item-foot"><strong class="' + r.cls + '">' + r.status + '</strong></div></article>';
    }).join("");
  }

  // 5. Frota Rododez (DEMO)
  const fleet = [
    { id: "RDZ-01 · Bitrem Graneleiro", status: "Em rota", cls: "ok", route: "Toledo → Assis Chateaubriand (milho)", extra: "Previsão chegada: 14h20" },
    { id: "RDZ-02 · Carreta Baú", status: "Carregando", cls: "warn", route: "Planta R. Antônio Siloti → Curitiba/PR", extra: "Fardos Fubá Italiano + Canjiquinha" },
    { id: "RDZ-03 · Carreta Sider", status: "Em rota", cls: "ok", route: "Assis Chateaubriand → Itajaí/SC", extra: "Distribuição atacado · 28 t" },
    { id: "RDZ-04 · Truck", status: "Preventiva", cls: "alert", route: "Oficina Assis Chateaubriand", extra: "Troca de filtros e freios · volta amanhã" }
  ];
  document.getElementById("fleet-grid").innerHTML = fleet.map(function (f) {
    return '<article class="item-card"><h4>' + f.id + '</h4><p class="item-meta">' + f.route + '</p><div class="item-foot"><strong class="' + f.cls + '">' + f.status + '</strong><span class="item-meta">' + f.extra + '</span></div></article>';
  }).join("");

  // 6. Compliance (DEMO)
  const compliance = [
    { name: "Certidões Negativas (Federal, PR, FGTS, Trabalhista)", status: "Em dia", cls: "ok", due: "Próx. renovação: 18/02/2027 (DEMO)" },
    { name: "Licença Ambiental IAT-PR (Indústria)", status: "Em dia", cls: "ok", due: "Válida até 09/2027 (DEMO)" },
    { name: "AVCB — Corpo de Bombeiros PR", status: "Atenção (45d)", cls: "warn", due: "Vistoria preventiva recomendada (DEMO)" },
    { name: "NR-33 Espaços Confinados & NR-31", status: "Em dia", cls: "ok", due: "Reciclagem anual equipe OK (DEMO)" },
    { name: "MAPA / Registro Estabelecimento & Nutrição", status: "Em dia", cls: "ok", due: "Auditoria documental OK (DEMO)" },
    { name: "Conab / Mapa de Estoque Industrial", status: "Rotina mensal", cls: "ok", due: "Envio programado dia 05 (DEMO)" }
  ];
  document.getElementById("compliance-grid").innerHTML = compliance.map(function (c) {
    return '<article class="item-card"><h4>' + c.name + '</h4><div class="item-foot"><strong class="' + c.cls + '">' + c.status + '</strong><span class="item-meta">' + c.due + '</span></div></article>';
  }).join("");

  // 8. Ações de Hoje (DEMO + localStorage)
  const actions = [
    { id: "a1", prio: "Alta", title: "Conferir umidade e classificação dos 7 bitrens programados", sub: "Recebimento planta industrial · meta ≤ 13,5%" },
    { id: "a2", prio: "Alta", title: "Aprovar embarque fardos Fubá Italiano + Canjiquinha (PR/SC)", sub: "Frota Rododez RDZ-02 · janela de saída 16h" },
    { id: "a3", prio: "Média", title: "Agendar pré-vistoria interna do AVCB (45 dias de antecedência)", sub: "Compliance industrial · hidrantes e sensores" },
    { id: "a4", prio: "Rotina", title: "Validar cadastro atualizado de horários no Google (Siloti - Indústria)", sub: "Apenas quarta-feira apareceu visível na consulta pública" }
  ];
  const STORE_KEY = "siloti_cockpit_actions_v1";
  let doneMap = {};
  try { doneMap = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) {}
  const actionsList = document.getElementById("actions-list");
  function renderActions() {
    actionsList.innerHTML = actions.map(function (a) {
      const checked = !!doneMap[a.id];
      const tagCls = a.prio === "Alta" ? "tag-warn" : (a.prio === "Média" ? "tag-demo" : "tag-pub");
      return '<label class="action-item ' + (checked ? "done" : "") + '"><input type="checkbox" data-action-id="' + a.id + '" ' + (checked ? "checked" : "") + '><div class="action-body"><span class="tag ' + tagCls + '">' + a.prio + '</span><span class="action-title">' + a.title + '</span><span class="action-sub">' + a.sub + '</span></div></label>';
    }).join("");
    actionsList.querySelectorAll("input[type=checkbox]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        const id = cb.getAttribute("data-action-id");
        doneMap[id] = cb.checked;
        try { localStorage.setItem(STORE_KEY, JSON.stringify(doneMap)); } catch (e) {}
        window.propusTrack("acao_toggle", id + ":" + cb.checked);
        renderActions();
      });
    });
  }
  renderActions();
  document.getElementById("reset-actions").addEventListener("click", function () {
    doneMap = {};
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    renderActions();
  });

  // Modal Termos
  const modal = document.getElementById("terms-modal");
  function closeModal() { modal.hidden = true; }
  document.getElementById("open-terms").addEventListener("click", function () { modal.hidden = false; });
  document.getElementById("close-terms").addEventListener("click", closeModal);
  document.getElementById("close-terms-bg").addEventListener("click", closeModal);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
})();
