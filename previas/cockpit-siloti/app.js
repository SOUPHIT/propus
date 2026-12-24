(function () {
  // 1. Conversion & interaction tracking (Checklist Mestre Propus #9)
  window.dataLayer = window.dataLayer || [];
  window.__propusEvents = [];
  window.propusTrack = function (eventName, detail) {
    var payload = {
      event: eventName,
      source: "cockpit_siloti_v2",
      detail: detail || "",
      ts: new Date().toISOString()
    };
    window.dataLayer.push(payload);
    window.__propusEvents.push(payload);
    if (typeof window.gtag === "function") window.gtag("event", eventName, payload);
  };
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (el) window.propusTrack(el.getAttribute("data-track"), el.textContent.trim().slice(0, 48));
  });

  // 2. Theme toggle + real logo sync
  var html = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var themeLabel = document.getElementById("theme-label");
  var brandLogo = document.getElementById("brand-logo");
  function syncTheme(mode) {
    html.setAttribute("data-theme", mode);
    themeLabel.textContent = mode === "dark" ? "Modo Claro" : "Modo Escuro";
    var key = mode === "dark" ? "logo-escuro" : "logo-claro";
    brandLogo.setAttribute("data-asset", key);
    if (window.__SILOTI_ASSETS__ && window.__SILOTI_ASSETS__[key]) {
      brandLogo.src = window.__SILOTI_ASSETS__[key];
    }
  }
  syncTheme("dark");
  themeBtn.addEventListener("click", function () {
    syncTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // 3. Module navigation tabs
  var navChips = document.querySelectorAll(".nav-chip");
  var panels = document.querySelectorAll(".panel[data-module]");
  navChips.forEach(function (btn) {
    btn.addEventListener("click", function () {
      navChips.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var target = btn.getAttribute("data-section");
      panels.forEach(function (p) {
        p.classList.toggle("is-hidden", target !== "all" && p.getAttribute("data-module") !== target);
      });
    });
  });

  // 4. ANIMATED GRAIN UNLOADING & SILOS ENGINE (SVG + requestAnimationFrame)
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var opsState = {
    mode: "ambos", // ambos | caminhao | trem
    tonDay: 180,
    paused: false,
    inView: true
  };

  var stageWrap = document.getElementById("ops-stage-wrap");
  var tipperAssembly = document.getElementById("tipper-assembly");
  var pistonInner = document.getElementById("piston-inner");
  var pistonOuter = document.getElementById("piston-outer");
  var truckTailgate = document.getElementById("truck-tailgate");
  var truckCornPour = document.getElementById("truck-corn-pour");
  var trainConsist = document.getElementById("train-consist");
  var trainCornPour = document.getElementById("train-corn-pour");
  var railSignal = document.getElementById("rail-signal-light");
  var belt1 = document.getElementById("belt-flow-1");
  var belt2 = document.getElementById("belt-flow-2");
  var grainLayer = document.getElementById("grain-particles");

  var siloBase = [78, 64, 85, 58];
  var siloFillEls = [1, 2, 3, 4].map(function (n) { return document.getElementById("silo-fill-" + n); });
  var siloPctEls = [1, 2, 3, 4].map(function (n) { return document.getElementById("silo-pct-" + n); });

  // Create reusable SVG corn grain particles (lightweight, zero DOM churn)
  var SVG_NS = "http://www.w3.org/2000/svg";
  var truckGrains = [];
  var trainGrains = [];
  var i;
  for (i = 0; i < 22; i++) {
    var c = document.createElementNS(SVG_NS, "circle");
    c.setAttribute("r", (2.1 + (i % 3) * 0.65).toFixed(1));
    c.setAttribute("fill", i % 2 === 0 ? "#ffe073" : "#f0b124");
    grainLayer.appendChild(c);
    truckGrains.push({ el: c, p: i / 22, spread: ((i % 7) - 3) * 2.2 });
  }
  for (i = 0; i < 24; i++) {
    var t = document.createElementNS(SVG_NS, "circle");
    t.setAttribute("r", (1.9 + (i % 3) * 0.55).toFixed(1));
    t.setAttribute("fill", i % 2 === 0 ? "#ffd966" : "#e59d1a");
    grainLayer.appendChild(t);
    var chuteX = i % 3 === 0 ? 368 : (i % 3 === 1 ? 418 : 450);
    trainGrains.push({ el: t, p: i / 24, chuteX: chuteX, spread: ((i % 5) - 2) * 2.0 });
  }

  function updateSiloVisuals(phase) {
    var boost = (opsState.tonDay - 180) * 0.08;
    var sum = 0;
    for (var s = 0; s < 4; s++) {
      var wave = reducedMotion ? 0 : Math.sin(phase * 0.7 + s * 1.4) * 1.8;
      var pct = Math.max(28, Math.min(96, Math.round(siloBase[s] + boost + wave)));
      sum += pct;
      var maxH = 136;
      var h = Math.round((pct / 100) * maxH);
      var y = 188 - h;
      siloFillEls[s].setAttribute("y", String(y));
      siloFillEls[s].setAttribute("height", String(h));
      siloPctEls[s].textContent = pct + "%";
    }
    var avg = Math.round(sum / 4);
    var days = Math.max(12, Math.round(avg * 0.36));
    document.getElementById("kpi-silos").textContent = avg + "%";
    document.getElementById("kpi-silos-sub").textContent = "Cobertura ~" + days + " dias · Termometria 24,6 °C OK";
  }

  function fmtNum(n, dec) {
    return n.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function syncOperationalKpis() {
    var ton = opsState.tonDay;
    var mode = opsState.mode;
    var truckActive = mode === "ambos" || mode === "caminhao";
    var trainActive = mode === "ambos" || mode === "trem";

    var rateH = ton / 8; // turno operacional de 8h ilustrativo
    var milled = ton * 0.685;
    var millCap = Math.min(99, Math.max(58, Math.round(62 + (ton / 320) * 36)));
    var loadsQueue = mode === "ambos" ? Math.max(2, Math.round(ton / 45)) : Math.max(1, Math.round(ton / 60));

    document.getElementById("ops-ton-label").textContent = ton + " t/dia";
    document.getElementById("kpi-recebido").textContent = fmtNum(ton, 1) + " t";
    document.getElementById("kpi-recebido-sub").textContent =
      (mode === "ambos" ? "Tombador + Ferrovia" : (mode === "caminhao" ? "Somente Tombador" : "Somente Ferrovia")) +
      " · " + fmtNum(rateH, 1) + " t/h médios";

    document.getElementById("kpi-fila").textContent = loadsQueue + (loadsQueue === 1 ? " carga" : " cargas");
    document.getElementById("kpi-fila-sub").textContent =
      "Doca 1: " + (truckActive ? "Tombando" : "Em espera") + " · Doca 2: " + (trainActive ? "Hopper ativo" : "Em espera");

    document.getElementById("kpi-moagem").textContent = fmtNum(milled, 1) + " t";
    document.getElementById("kpi-moagem-sub").textContent = "Rendimento degerminado 68,5% · Moinho " + millCap + "%";
    document.getElementById("mill-rate-svg").textContent = "MOAGEM ATIVA · " + millCap + "%";

    // HUD + Dock cards
    var hudTitle = mode === "ambos" ? "DOCA 1 + FERROVIA ATIVAS" : (mode === "caminhao" ? "DOCA 1 · TOMBADOR ATIVO" : "DOCA 2 · FERROVIA ATIVA");
    document.getElementById("hud-dock-status").textContent = hudTitle;
    document.getElementById("hud-dock-rate").textContent = "Fluxo simulado: " + fmtNum(rateH, 1) + " t/h (DEMO)";

    var d1Badge = document.getElementById("dock1-badge");
    var d2Badge = document.getElementById("dock2-badge");
    d1Badge.textContent = truckActive ? "DESCARREGANDO" : "EM ESPERA";
    d1Badge.className = "tag " + (truckActive ? "tag-ok" : "tag-demo");
    document.getElementById("dock1-meta").textContent = truckActive
      ? "Bitrem graneleiro · " + Math.round(truckActive && trainActive ? ton * 0.45 : ton) + " t/dia via tombador · Umidade 12,8% (DEMO)"
      : "Plataforma tombadora em stand-by aguardando liberação de pátio (DEMO)";

    d2Badge.textContent = trainActive ? "HOPPER ATIVO" : "EM ESPERA";
    d2Badge.className = "tag " + (trainActive ? "tag-ok" : "tag-demo");
    document.getElementById("dock2-meta").textContent = trainActive
      ? "Vagões hopper com abertura inferior · " + Math.round(truckActive && trainActive ? ton * 0.55 : ton) + " t/dia (DEMO)"
      : "Ramal ferroviário livre · próxima composição programada (DEMO)";

    // Animation speed proportional to tonnage
    var speedFactor = 0.65 + (ton / 320) * 1.1;
    stageWrap.style.setProperty("--belt-speed", (1.3 / speedFactor).toFixed(2) + "s");
    stageWrap.style.setProperty("--elev-speed", (1.45 / speedFactor).toFixed(2) + "s");
    stageWrap.style.setProperty("--gear-speed", (4.2 / speedFactor).toFixed(2) + "s");

    belt1.style.opacity = truckActive ? "1" : "0.22";
    belt2.style.opacity = trainActive ? "1" : "0.22";
    railSignal.setAttribute("fill", trainActive ? "#2fb573" : "#e0a82e");

    // Dynamic WhatsApp CTA with simulated scenario
    var modeText = mode === "ambos" ? "Tombador + Ferrovia" : (mode === "caminhao" ? "Caminhão Tombador" : "Trem Graneleiro");
    var waMsg = "Olá Ricardo, testei a simulação animada do Cockpit Siloti (" + modeText + ", " + ton + " t/dia) e quero conversar sobre conectar aos dados reais.";
    document.getElementById("ops-whatsapp-cta").href = "https://wa.me/5547991722080?text=" + encodeURIComponent(waMsg);

    // Update product mix with current tonnage factor
    renderProducts(currentProdFilter);
    updateSiloVisuals(0);
  }

  function renderOpsFrame(tSec) {
    var truckActive = opsState.mode === "ambos" || opsState.mode === "caminhao";
    var trainActive = opsState.mode === "ambos" || opsState.mode === "trem";
    var speedFactor = 0.65 + (opsState.tonDay / 320) * 1.1;

    // 1) Caminhão tombador cycle (tilt up -> pour corn -> lower gently)
    var tiltAngle = 0;
    var truckPouring = false;
    if (truckActive) {
      if (reducedMotion) {
        tiltAngle = 32;
        truckPouring = true;
      } else {
        var c = (tSec * 0.22 * speedFactor) % 1;
        if (c < 0.18) {
          tiltAngle = (c / 0.18) * 35;
        } else if (c < 0.78) {
          tiltAngle = 35 + Math.sin(tSec * 5) * 0.6;
          truckPouring = true;
        } else {
          tiltAngle = ((1 - c) / 0.22) * 35;
        }
      }
    }
    tipperAssembly.setAttribute("transform", "rotate(" + tiltAngle.toFixed(2) + " 204 324)");
    var rad = (tiltAngle * Math.PI) / 180;
    // Piston tip follows underside of tipper deck at local x=132, y=318 around pivot (204,324)
    var dx = 132 - 204;
    var dy = 318 - 324;
    var px = 204 + dx * Math.cos(rad) - dy * Math.sin(rad);
    var py = 324 + dx * Math.sin(rad) + dy * Math.cos(rad);
    pistonInner.setAttribute("x2", px.toFixed(1));
    pistonInner.setAttribute("y2", py.toFixed(1));
    pistonOuter.setAttribute("x2", (112 + (px - 112) * 0.58).toFixed(1));
    pistonOuter.setAttribute("y2", (326 + (py - 326) * 0.58).toFixed(1));
    truckTailgate.setAttribute("transform", truckPouring ? "rotate(-28 199 272)" : "rotate(0 199 272)");
    truckCornPour.style.opacity = truckPouring ? "0.95" : "0";

    // Animate truck corn particles
    for (var k = 0; k < truckGrains.length; k++) {
      var g = truckGrains[k];
      if (!truckPouring) {
        g.el.setAttribute("opacity", "0");
      } else {
        var prog = reducedMotion ? g.p : (g.p + tSec * 1.45 * speedFactor) % 1;
        var gx = 201 + prog * 11 + g.spread * (0.4 + prog * 0.8);
        var gy = 300 + prog * prog * 70 + prog * 4;
        g.el.setAttribute("cx", gx.toFixed(1));
        g.el.setAttribute("cy", gy.toFixed(1));
        g.el.setAttribute("opacity", (1 - prog * 0.35).toFixed(2));
      }
    }

    // 2) Trem graneleiro cycle (slides in -> opens bottom hoppers -> pours -> glides)
    var trainX = 0;
    var trainPouring = false;
    if (trainActive) {
      if (reducedMotion) {
        trainX = 0;
        trainPouring = true;
      } else {
        var tc = (tSec * 0.14 * speedFactor) % 1;
        if (tc < 0.16) {
          trainX = -56 + (tc / 0.16) * 56;
        } else if (tc < 0.82) {
          trainX = Math.sin(tSec * 1.6) * 1.2;
          trainPouring = true;
        } else {
          trainX = ((tc - 0.82) / 0.18) * 62;
        }
      }
    } else {
      trainX = -38;
    }
    trainConsist.setAttribute("transform", "translate(" + trainX.toFixed(1) + ", 0)");
    trainCornPour.style.opacity = trainPouring ? "0.95" : "0";

    // Animate train hopper corn particles
    for (var m = 0; m < trainGrains.length; m++) {
      var tg = trainGrains[m];
      if (!trainPouring) {
        tg.el.setAttribute("opacity", "0");
      } else {
        var tprog = reducedMotion ? tg.p : (tg.p + tSec * 1.65 * speedFactor) % 1;
        var tx = tg.chuteX + tg.spread * (0.3 + tprog);
        var ty = 366 + tprog * 44;
        tg.el.setAttribute("cx", tx.toFixed(1));
        tg.el.setAttribute("cy", ty.toFixed(1));
        tg.el.setAttribute("opacity", (1 - tprog * 0.3).toFixed(2));
      }
    }

    // 3) Subtle live silo level breathing
    if (!reducedMotion) {
      updateSiloVisuals(tSec);
    }
  }

  var rafId = null;
  var startTs = null;
  function animLoop(ts) {
    if (!startTs) startTs = ts;
    var elapsed = (ts - startTs) / 1000;
    renderOpsFrame(elapsed);
    if (!opsState.paused && opsState.inView && !document.hidden && !reducedMotion) {
      rafId = window.requestAnimationFrame(animLoop);
    } else {
      rafId = null;
    }
  }

  function ensureRunning() {
    if (reducedMotion) {
      renderOpsFrame(1.5);
      return;
    }
    if (!opsState.paused && opsState.inView && !document.hidden) {
      stageWrap.classList.remove("ops-paused");
      if (!rafId) rafId = window.requestAnimationFrame(animLoop);
    } else {
      stageWrap.classList.add("ops-paused");
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
    }
  }

  // Pause when off-screen (performance)
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      opsState.inView = entries[0].isIntersecting;
      ensureRunning();
    }, { threshold: 0.05 });
    io.observe(stageWrap);
  }
  document.addEventListener("visibilitychange", ensureRunning);

  // Mode & slider controls
  document.querySelectorAll("[data-ops-mode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-ops-mode]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      opsState.mode = btn.getAttribute("data-ops-mode");
      syncOperationalKpis();
      renderOpsFrame(0.5);
    });
  });

  var tonRange = document.getElementById("ops-ton-range");
  tonRange.addEventListener("input", function () {
    opsState.tonDay = Number(tonRange.value);
    syncOperationalKpis();
  });

  var toggleMotionBtn = document.getElementById("toggle-motion");
  toggleMotionBtn.addEventListener("click", function () {
    opsState.paused = !opsState.paused;
    toggleMotionBtn.setAttribute("aria-pressed", String(opsState.paused));
    toggleMotionBtn.textContent = opsState.paused ? "Retomar movimento" : "Pausar movimento";
    ensureRunning();
  });

  // 5. VENDAS POR PRODUTO (Preços públicos reais onde confirmados + volumes DEMO)
  var products = [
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

  function fmtBRL(v) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  }

  var currentProdFilter = "all";
  var tbody = document.getElementById("products-tbody");
  var mixBars = document.getElementById("sales-mix-bars");
  var mixKpis = document.getElementById("sales-mix-kpis");

  function renderProducts(filter) {
    currentProdFilter = filter;
    var scale = opsState.tonDay / 180;
    var filtered = products.filter(function (p) { return filter === "all" || p.line === filter; });
    var totalRev = 0;
    var totalTon = 0;
    var varejoRev = 0;
    var indRev = 0;

    tbody.innerHTML = filtered.map(function (p) {
      var adjTon = Math.round(p.volTon * scale);
      var rev = adjTon * 1000 * p.refKg;
      totalRev += rev;
      totalTon += adjTon;
      if (p.line === "varejo") varejoRev += rev; else indRev += rev;
      var pTag = p.priceSource === "pub" ? '<span class="tag tag-pub">PÚBLICA</span>' : '<span class="tag tag-demo">DEMO</span>';
      return '<tr><td><strong>' + p.name + '</strong></td><td>' + p.pack + '</td><td>' + pTag + ' ' + p.priceLabel + '</td><td class="mono">' + adjTon + ' t</td><td class="mono">' + fmtBRL(rev) + '</td><td>' + p.status + '</td></tr>';
    }).join("");

    // Top 5 products bar chart
    var top5 = filtered.slice().sort(function (a, b) { return (b.volTon * b.refKg) - (a.volTon * a.refKg); }).slice(0, 5);
    mixBars.innerHTML = top5.map(function (p) {
      var rev = Math.round(p.volTon * scale) * 1000 * p.refKg;
      var pct = totalRev > 0 ? Math.round((rev / totalRev) * 100) : 0;
      return '<div class="bar-row"><div class="bar-top"><span>' + p.name + '</span><strong class="mono">' + pct + '% · ' + fmtBRL(rev) + '</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + Math.min(pct * 2.2, 100) + '%"></div></div></div>';
    }).join("");

    var varejoShare = totalRev > 0 ? Math.round((varejoRev / totalRev) * 100) : 0;
    mixKpis.innerHTML =
      '<div class="mini-kpi"><span>Receita mensal do mix</span><strong>' + fmtBRL(totalRev) + '</strong><small>Base ' + opsState.tonDay + ' t/dia (DEMO)</small></div>' +
      '<div class="mini-kpi"><span>Volume mensal do mix</span><strong>' + totalTon.toLocaleString("pt-BR") + ' t</strong><small>' + filtered.length + ' produtos exibidos</small></div>' +
      '<div class="mini-kpi"><span>Ticket médio / kg</span><strong>R$ ' + (totalTon > 0 ? (totalRev / (totalTon * 1000)).toFixed(2).replace(".", ",") : "0,00") + '</strong><small>Ponderado pelo volume</small></div>' +
      '<div class="mini-kpi"><span>Divisão Varejo × B2B</span><strong>' + varejoShare + '% / ' + (100 - varejoShare) + '%</strong><small>Proporção na receita</small></div>';
  }

  document.querySelectorAll("[data-prod-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-prod-filter]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderProducts(btn.getAttribute("data-prod-filter"));
    });
  });

  // Simulador de Lote & Margem (DEMO)
  var simSku = document.getElementById("sim-sku");
  var simTon = document.getElementById("sim-ton");
  var simCorn = document.getElementById("sim-corn");
  products.forEach(function (p, idx) {
    var opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = p.name + " (" + p.priceLabel + ")";
    simSku.appendChild(opt);
  });
  function updateSim() {
    var p = products[Number(simSku.value)];
    var ton = Number(simTon.value);
    var cornSc = Number(simCorn.value);
    document.getElementById("sim-ton-val").textContent = ton + " t (" + (ton * 50).toLocaleString("pt-BR") + " fardos de 20 kg)";
    document.getElementById("sim-corn-val").textContent = "R$ " + cornSc + ",00 / sc 60 kg";
    var cornTonNeeded = ton / 0.68;
    var cornCost = (cornTonNeeded * 1000 / 60) * cornSc;
    var rev = ton * 1000 * p.refKg;
    var byproduct = (cornTonNeeded - ton) * 1000 * 1.15;
    var grossMargin = rev + byproduct - cornCost;
    var marginPct = ((grossMargin / (rev + byproduct)) * 100).toFixed(1);
    document.getElementById("sim-results").innerHTML =
      '<div class="mini-kpi"><span>Milho bruto necessário</span><strong>' + cornTonNeeded.toFixed(1) + ' t</strong><small>Base rendimento 68%</small></div>' +
      '<div class="mini-kpi"><span>Custo matéria-prima</span><strong>' + fmtBRL(cornCost) + '</strong><small>Milho a R$ ' + cornSc + '/sc</small></div>' +
      '<div class="mini-kpi"><span>Receita + subproduto</span><strong>' + fmtBRL(rev + byproduct) + '</strong><small>Ref. R$ ' + p.refKg.toFixed(2).replace(".", ",") + '/kg</small></div>' +
      '<div class="mini-kpi"><span>Margem bruta (DEMO)</span><strong class="' + (grossMargin > 0 ? "ok" : "alert") + '">' + fmtBRL(grossMargin) + ' (' + marginPct + '%)</strong><small>Antes de energia/embalagem</small></div>';
  }
  [simSku, simTon, simCorn].forEach(function (el) { el.addEventListener("input", updateSim); });
  updateSim();

  // 6. REVENDAS POR REGIÃO (PÚBLICA + pendentes)
  var resellers = [
    { name: "Siloti - Indústria (Fábrica)", reg: "Assis Chateaubriand / Oeste PR", type: "confirmada", status: "Confirmada (PÚBLICA)", cls: "ok", info: "R. Antônio Siloti, 230 · Retirada mediante pedido mínimo e agendamento · Tel. (44) 3528-5249." },
    { name: "REAALCOM Alimentos (Real Alimentos)", reg: "Cascavel / Oeste PR (~70 km)", type: "confirmada", status: "Confirmada (PÚBLICA)", cls: "ok", info: "R. Jorge Lacerda, 1066 · Tel. (45) 3326-4380 · Catálogo lista Fubá Média Siloti (Italiano) 1 kg." },
    { name: "Concorde Logística e Distribuição", reg: "Curitiba / RMC + envio nacional", type: "confirmada", status: "Em estoque (PÚBLICA)", cls: "ok", info: "Fubá Italiano 1 kg e Canjiquinha Fina 1 kg a R$ 4,26 (R$ 4,09 Pix) · Tel. (41) 3025-6800." },
    { name: "Central de Alimentos", reg: "Itajaí / Vale do Itajaí SC + Brasil", type: "confirmada", status: "Em estoque (PÚBLICA)", cls: "ok", info: "Fardo 20×1 kg Fubá Italiano Siloti a R$ 68,54 Pix / R$ 78,96 cartão · foto Fubá Mimoso 1 kg." },
    { name: "Grandes redes (Muffato, Condor, Atacadão, Assaí, Angeloni)", reg: "PR / SC / Sul", type: "pendente", status: "A confirmar com a Siloti", cls: "warn", info: "Sem listagem pública online confirmada da marca Siloti em dez/2026." },
    { name: "Marketplaces & Apps (Mercado Livre, Shopee, iFood/99)", reg: "Nacional / Última milha", type: "pendente", status: "A confirmar com a Siloti", cls: "warn", info: "Nenhum anúncio oficial ou mercado local confirmado em buscas abertas de dez/2026." }
  ];
  var resGrid = document.getElementById("resellers-grid");
  function renderResellers(filter) {
    resGrid.innerHTML = resellers
      .filter(function (r) { return filter === "all" || r.type === filter; })
      .map(function (r) {
        return '<article class="item-card"><h4>' + r.name + '</h4><p class="item-meta">' + r.reg + '</p><p class="item-meta">' + r.info + '</p><div class="item-foot"><strong class="' + r.cls + '">' + r.status + '</strong></div></article>';
      }).join("");
  }
  renderResellers("all");
  document.querySelectorAll("[data-reg-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("[data-reg-filter]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      renderResellers(btn.getAttribute("data-reg-filter"));
    });
  });

  // 7. FÁBRICA (DEMO)
  var factoryData = {
    hoje: {
      cards: [
        { k: "Milho recebido", v: "180,0 t", s: "Tombador + Ferrovia (DEMO)" },
        { k: "Milho processado", v: "123,3 t", s: "2 turnos ativos" },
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
        { k: "Milho recebido (7d)", v: "1.080,0 t", s: "32 cargas conferidas" },
        { k: "Milho processado (7d)", v: "742,6 t", s: "94% capacidade útil" },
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
        { k: "Milho recebido (mês)", v: "4.120 t", s: "118 cargas conferidas" },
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
    var d = factoryData[p];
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

  // 8. GRUPO (8 empresas - PÚBLICA)
  var companies = [
    { name: "Siloti & Cia Ltda", role: "Indústria de moagem de milho + matriz (3 filiais)", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (desde 2002)", capital: "Cap. social público: R$ 1,6 mi" },
    { name: "Rododez Transportes Ltda", role: "Transporte rodoviário de cargas e logística", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa", capital: "Cap. social público: R$ 1,46 mi" },
    { name: "Siloti Administração de Bens Ltda", role: "Patrimônio imobiliário + agropecuária (Alto Piquiri)", city: "Assis Chateaubriand / Alto Piquiri", status: "ativa", statusLabel: "Ativa", capital: "Cap. social público: R$ 96,9 mi" },
    { name: "Siloti Agronegócios Ltda", role: "Produção de soja, milho, trigo e pecuária", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (nov/2025)", capital: "Cap. social público: R$ 10 mil" },
    { name: "Siloti Holding Ltda", role: "Participações societárias do grupo", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (dez/2025)", capital: "Cap. social público: R$ 10 mil" },
    { name: "JLS Holding Ltda", role: "Holding patrimonial", city: "Assis Chateaubriand/PR", status: "ativa", statusLabel: "Ativa (dez/2025)", capital: "Cap. social público: R$ 3,26 mi" },
    { name: "Siloti Agroshow – Prod. Agrícolas Ltda", role: "Produtos agrícolas (quadro desde 2006)", city: "Município a confirmar", status: "verificar", statusLabel: "Status em verificação", capital: "Fonte pública incompleta" },
    { name: "J L S Agro Ltda", role: "Atividades agropecuárias (quadro desde 2022)", city: "Município a confirmar", status: "verificar", statusLabel: "Status em verificação", capital: "Cap. social público: R$ 100 mil" }
  ];
  var groupGrid = document.getElementById("group-grid");
  function renderGroup(filter) {
    groupGrid.innerHTML = companies
      .filter(function (c) { return filter === "all" || c.status === filter; })
      .map(function (c) {
        var badge = c.status === "ativa" ? '<span class="tag tag-pub">' + c.statusLabel + '</span>' : '<span class="tag tag-warn">' + c.statusLabel + '</span>';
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

  // 9. FROTA RODODEZ (DEMO)
  var fleet = [
    { id: "RDZ-01 · Bitrem Graneleiro", status: "Em rota", cls: "ok", route: "Toledo → Assis Chateaubriand (milho)", extra: "Previsão chegada: 14h20" },
    { id: "RDZ-02 · Carreta Baú", status: "Carregando", cls: "warn", route: "Planta R. Antônio Siloti → Curitiba/PR", extra: "Fardos Fubá Italiano + Canjiquinha" },
    { id: "RDZ-03 · Carreta Sider", status: "Em rota", cls: "ok", route: "Assis Chateaubriand → Itajaí/SC", extra: "Distribuição atacado · 28 t" },
    { id: "RDZ-04 · Truck", status: "Preventiva", cls: "alert", route: "Oficina Assis Chateaubriand", extra: "Troca de filtros e freios · volta amanhã" }
  ];
  document.getElementById("fleet-grid").innerHTML = fleet.map(function (f) {
    return '<article class="item-card"><h4>' + f.id + '</h4><p class="item-meta">' + f.route + '</p><div class="item-foot"><strong class="' + f.cls + '">' + f.status + '</strong><span class="item-meta">' + f.extra + '</span></div></article>';
  }).join("");

  // 10. COMPLIANCE (DEMO)
  var compliance = [
    { name: "Licença Ambiental IAT-PR (Indústria)", status: "Em dia", cls: "ok", due: "Válida até 09/2027 (DEMO)" },
    { name: "AVCB — Corpo de Bombeiros PR", status: "Atenção (45d)", cls: "warn", due: "Vistoria preventiva recomendada (DEMO)" },
    { name: "NR-33 Espaços Confinados & NR-31", status: "Em dia", cls: "ok", due: "Reciclagem anual equipe OK (DEMO)" },
    { name: "MAPA / Registro Estabelecimento & Nutrição", status: "Em dia", cls: "ok", due: "Auditoria documental OK (DEMO)" },
    { name: "Conab / Mapa de Estoque Industrial", status: "Rotina mensal", cls: "ok", due: "Envio programado dia 05 (DEMO)" }
  ];
  document.getElementById("compliance-grid").innerHTML = compliance.map(function (c) {
    return '<article class="item-card"><h4>' + c.name + '</h4><div class="item-foot"><strong class="' + c.cls + '">' + c.status + '</strong><span class="item-meta">' + c.due + '</span></div></article>';
  }).join("");

  // 11. AÇÕES DE HOJE (DEMO + localStorage)
  var actions = [
    { id: "a1", prio: "Alta", title: "Conferir umidade e classificação das cargas programadas no tombador", sub: "Recebimento planta industrial · meta ≤ 13,5%" },
    { id: "a2", prio: "Alta", title: "Aprovar embarque fardos Fubá Italiano + Canjiquinha (PR/SC)", sub: "Frota Rododez RDZ-02 · janela de saída 16h" },
    { id: "a3", prio: "Média", title: "Agendar pré-vistoria interna do AVCB (45 dias de antecedência)", sub: "Compliance industrial · hidrantes e sensores" },
    { id: "a4", prio: "Rotina", title: "Confirmar horários completos no Google Business Profile (Siloti - Indústria)", sub: "Quarta-feira 07h40–18h00 confirmada; demais dias a confirmar" }
  ];
  var STORE_KEY = "siloti_cockpit_actions_v2";
  var doneMap = {};
  try { doneMap = JSON.parse(localStorage.getItem(STORE_KEY) || "{}"); } catch (e) {}
  var actionsList = document.getElementById("actions-list");
  function renderActions() {
    actionsList.innerHTML = actions.map(function (a) {
      var checked = !!doneMap[a.id];
      var tagCls = a.prio === "Alta" ? "tag-warn" : (a.prio === "Média" ? "tag-demo" : "tag-pub");
      return '<label class="action-item ' + (checked ? "done" : "") + '"><input type="checkbox" data-action-id="' + a.id + '" ' + (checked ? "checked" : "") + '><div class="action-body"><span class="tag ' + tagCls + '">' + a.prio + '</span><span class="action-title">' + a.title + '</span><span class="action-sub">' + a.sub + '</span></div></label>';
    }).join("");
    actionsList.querySelectorAll("input[type=checkbox]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var id = cb.getAttribute("data-action-id");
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

  // 12. Modal Termos
  var modal = document.getElementById("terms-modal");
  function closeModal() { modal.hidden = true; }
  document.getElementById("open-terms").addEventListener("click", function () { modal.hidden = false; });
  document.getElementById("close-terms").addEventListener("click", closeModal);
  document.getElementById("close-terms-bg").addEventListener("click", closeModal);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  // Boot simulation (hero frame já com tombador inclinado e milho escorrendo)
  syncOperationalKpis();
  renderOpsFrame(1.5);
  ensureRunning();

  // INSUMOS · FILIAL AV. BRASIL (números ilustrativos, todos marcados DEMO)
  (function () {
    var kpis = document.getElementById("insumos-kpis");
    if (!kpis) return;
    var stock = {
      all: [
        { name: "Fertilizantes", pct: 74, qty: "148 t" },
        { name: "Defensivos agrícolas", pct: 62, qty: "1.240 un" },
        { name: "Corretivos do solo", pct: 81, qty: "210 t" },
        { name: "Sementes", pct: 55, qty: "320 sacos" }
      ],
      milho: [
        { name: "Fertilizantes", pct: 69, qty: "82 t" },
        { name: "Defensivos agrícolas", pct: 58, qty: "640 un" },
        { name: "Corretivos do solo", pct: 81, qty: "120 t" },
        { name: "Sementes", pct: 48, qty: "150 sacos" }
      ],
      soja: [
        { name: "Fertilizantes", pct: 80, qty: "66 t" },
        { name: "Defensivos agrícolas", pct: 66, qty: "600 un" },
        { name: "Corretivos do solo", pct: 81, qty: "90 t" },
        { name: "Sementes", pct: 61, qty: "170 sacos" }
      ]
    };
    var visits = [
      { dia: "Segunda", cultura: "milho", txt: "Lavoura de milho · etapa de desenvolvimento", reg: "Assis Chateaubriand e Bragantina" },
      { dia: "Terça", cultura: "soja", txt: "Lavoura de soja · etapa de plantio", reg: "Brasilândia do Sul" },
      { dia: "Quarta", cultura: "milho", txt: "Lavoura de milho · planejamento de insumos", reg: "Tupãssi" },
      { dia: "Quinta", cultura: "soja", txt: "Lavoura de soja · etapa de desenvolvimento", reg: "Alto Piquiri" },
      { dia: "Sexta", cultura: "milho", txt: "Lavoura de milho · acompanhamento até a colheita", reg: "Jesuítas" }
    ];
    var labels = { all: "milho e soja", milho: "milho", soja: "soja" };
    function render(filter) {
      var rows = stock[filter];
      var vs = visits.filter(function (v) { return filter === "all" || v.cultura === filter; });
      var avg = Math.round(rows.reduce(function (a, r) { return a + r.pct; }, 0) / rows.length);
      kpis.innerHTML =
        '<div class="mini-kpi"><span>Estoque médio de insumos <span class="tag tag-demo">DEMO</span></span><strong>' + avg + '%</strong><small>Média das 4 categorias · ' + labels[filter] + '</small></div>' +
        '<div class="mini-kpi"><span>Visitas técnicas na semana <span class="tag tag-demo">DEMO</span></span><strong>' + vs.length + '</strong><small>Previstas · ' + labels[filter] + '</small></div>' +
        '<div class="mini-kpi"><span>Categorias de insumos <span class="tag tag-demo">DEMO</span></span><strong>4</strong><small>Fertilizantes, defensivos, corretivos, sementes</small></div>' +
        '<div class="mini-kpi"><span>Filial de insumos <span class="tag tag-pub">PÚBLICA</span></span><strong>2002</strong><small>Av. Brasil, 512 · ativa desde 11/10/2002</small></div>';
      document.getElementById("insumos-stock-bars").innerHTML = rows.map(function (r) {
        return '<div class="bar-row"><div class="bar-top"><span>' + r.name + '</span><strong class="mono">' + r.pct + '% · ' + r.qty + ' (DEMO)</strong></div><div class="bar-track"><div class="bar-fill ins-fill" style="width:' + r.pct + '%"></div></div></div>';
      }).join("");
      document.getElementById("insumos-stock-note").textContent = "Nível de estoque ilustrativo (DEMO) para " + labels[filter] + ". Sementes aparecem como categoria ilustrativa; o registro público da filial cita defensivos, adubos, fertilizantes e corretivos.";
      document.getElementById("insumos-visits").innerHTML = vs.map(function (v) {
        return '<li><span><strong>' + v.dia + '</strong> · ' + v.txt + '<br><small>' + v.reg + ' · DEMO</small></span><strong class="ok">Agendada (DEMO)</strong></li>';
      }).join("");
    }
    render("all");
    document.querySelectorAll("[data-ins-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-ins-filter]").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        render(btn.getAttribute("data-ins-filter"));
      });
    });
  })();
})();
