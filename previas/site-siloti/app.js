(function () {
  // Conversion & interaction tracking (Checklist Mestre Propus #9)
  window.dataLayer = window.dataLayer || [];
  window.__propusEvents = [];
  window.propusTrack = function (eventName, detail) {
    const payload = { event: eventName, source: "site_siloti", detail: detail || "", ts: new Date().toISOString() };
    window.dataLayer.push(payload);
    window.__propusEvents.push(payload);
    if (typeof window.gtag === "function") window.gtag("event", eventName, payload);
  };
  document.addEventListener("click", function (e) {
    const el = e.target.closest("[data-track]");
    if (el) window.propusTrack(el.getAttribute("data-track"), el.textContent.trim().slice(0, 48));
  });

  // Pacotes Prontos (baseados na pesquisa de mercado)
  const bundles = [
    {
      id: "pkg-familia",
      tag: "Varejo Família · 3 kg",
      title: "Kit Despensa Paranaense",
      desc: "1 kg Fubá Italiano + 1 kg Fubá Mimoso + 1 kg Canjiquinha Fina. Ideal para polenta, bolos e receitas de casa.",
      priceText: "Ref. a partir de R$ 12,78",
      priceNum: 12.78,
      weightKg: 3,
      meta: "Base pública R$ 4,26/kg (Concorde PR) · Envio por distribuidor/Correios",
      featured: false
    },
    {
      id: "pkg-revenda",
      tag: "Revenda / Mercadinho · 100 kg",
      title: "Pacote Mercearia & Padaria",
      desc: "5 fardos de 20×1 kg (mix Fubá Italiano, Fubá Mimoso e Canjiquinha Fina). Giro rápido para gôndola e panificação.",
      priceText: "Ref. Fubá Italiano: R$ 68,54–78,96/fardo · Mix sob consulta",
      priceNum: null,
      weightKg: 100,
      meta: "Elegível para retirada agendada na fábrica (sujeito à confirmação) ou transportadora",
      featured: true
    },
    {
      id: "pkg-atacado",
      tag: "Atacado / Distribuidor · 1.000 kg",
      title: "Palete Atacado (50 fardos)",
      desc: "50 fardos de 20×1 kg da linha Embalagens Siloti. Condição comercial direta de fábrica para distribuidores.",
      priceText: "Sob consulta B2B",
      priceNum: null,
      weightKg: 1000,
      meta: "Entrega via transportadora / frota Rododez ou retirada agendada",
      featured: false
    },
    {
      id: "pkg-industria",
      tag: "Indústria / Nutrição · 14 t+",
      title: "Carga Industrial & Empacotadoras",
      desc: "Gritz Fino/Grosso, Creme de Milho, Canjica Amarela, Canjiquinha Grossa ou Farelo de Milho em sacaria/granel.",
      priceText: "Sob consulta B2B",
      priceNum: null,
      weightKg: 14000,
      meta: "Frota Rododez ou FOB · Cotação técnica por granulometria",
      featured: false
    }
  ];

  const bundlesGrid = document.getElementById("bundles-grid");
  bundlesGrid.innerHTML = bundles.map(function (b) {
    return '<article class="bundle-card ' + (b.featured ? "featured" : "") + '">' +
      '<span class="bundle-tag">' + b.tag + '</span>' +
      '<h3>' + b.title + '</h3>' +
      '<p class="bundle-desc">' + b.desc + '</p>' +
      '<div class="bundle-price">' + b.priceText + '</div>' +
      '<p class="bundle-meta">' + b.meta + '</p>' +
      '<button type="button" class="btn ' + (b.featured ? "btn-gold" : "btn-navy") + '" data-add-bundle="' + b.id + '" data-track="add_pacote_' + b.id + '">Adicionar pacote ao orçamento</button>' +
      '</article>';
  }).join("");

  // Linha Completa Siloti (12 produtos confirmados/mapeados)
  const catalog = [
    {
      id: "fuba-italiano",
      name: "Fubá Italiano (Farinha Média)",
      cat: "varejo",
      confirmed2026: true,
      desc: "Granulometria média padronizada, ideal para polenta firme, bolos caseiros e food service. Validade 6 meses.",
      priceDisplay: "Ref. R$ 4,26 (1 kg) · R$ 68,54–78,96 (fardo 20 kg)",
      sourceNote: "Preço público dez/2026 (Concorde PR / Central de Alimentos SC)",
      units: [
        { label: "Pacote 1 kg (Ref. R$ 4,26)", kg: 1, refPrice: 4.26 },
        { label: "Fardo 20×1 kg (Ref. R$ 68,54 Pix)", kg: 20, refPrice: 68.54 }
      ]
    },
    {
      id: "canjiquinha-fina",
      name: "Canjiquinha de Milho Amarelo Fina",
      cat: "varejo",
      confirmed2026: true,
      desc: "Canjiquinha amarela fina para culinária tradicional, caldos, costelinha e preparo caseiro.",
      priceDisplay: "Ref. R$ 4,26 (1 kg · R$ 4,09 no Pix)",
      sourceNote: "Preço público dez/2026 em estoque (Concorde PR)",
      units: [
        { label: "Pacote 1 kg (Ref. R$ 4,26)", kg: 1, refPrice: 4.26 },
        { label: "Fardo 20×1 kg (Sob consulta)", kg: 20, refPrice: null }
      ]
    },
    {
      id: "fuba-mimoso",
      name: "Fubá Mimoso (Farinha Fina)",
      cat: "varejo",
      confirmed2026: true,
      desc: "Farinha fina de milho, sem sal, enriquecida com ferro e ácido fólico. Embalagem ativa visível em distribuidor.",
      priceDisplay: "Sob consulta",
      sourceNote: "Embalagem 1 kg ativa em 2025–2026 (preço unitário a confirmar)",
      units: [
        { label: "Pacote 1 kg (Sob consulta)", kg: 1, refPrice: null },
        { label: "Fardo 20×1 kg (Sob consulta)", kg: 20, refPrice: null }
      ]
    },
    {
      id: "fuba-pre-cozido",
      name: "Fubá Pré-Cozido",
      cat: "varejo",
      confirmed2026: false,
      desc: "Praticidade e rapidez no preparo de polentas, cuscuz e receitas de cozinha industrial.",
      priceDisplay: "Sob consulta",
      sourceNote: "Linha de embalagens do catálogo oficial Siloti",
      units: [{ label: "Fardo varejo (Sob consulta)", kg: 20, refPrice: null }]
    },
    {
      id: "flocos-milho",
      name: "Flocos de Milho",
      cat: "varejo",
      confirmed2026: false,
      desc: "Flocos selecionados para farofas, empanados e preparos culinários. Citado no catálogo B2Brazil 2026.",
      priceDisplay: "Sob consulta",
      sourceNote: "Ativo no perfil B2Brazil 2026",
      units: [{ label: "Fardo varejo (Sob consulta)", kg: 10, refPrice: null }]
    },
    {
      id: "flocao-milho",
      name: "Flocão de Milho",
      cat: "varejo",
      confirmed2026: false,
      desc: "Flocos mais encorpados para cuscuz, bolos e pratos regionais.",
      priceDisplay: "Sob consulta",
      sourceNote: "Linha de embalagens do catálogo oficial Siloti",
      units: [{ label: "Fardo varejo (Sob consulta)", kg: 10, refPrice: null }]
    },
    {
      id: "canjica-amarela",
      name: "Canjica Amarela",
      cat: "varejo",
      confirmed2026: false,
      desc: "Grãos selecionados para varejo, empacotadoras e indústrias de corn flakes e snacks.",
      priceDisplay: "Sob consulta",
      sourceNote: "Ativo no perfil B2Brazil 2026",
      units: [
        { label: "Fardo varejo (Sob consulta)", kg: 20, refPrice: null },
        { label: "Sacaria industrial 25 kg (ref.)", kg: 25, refPrice: null }
      ]
    },
    {
      id: "creme-milho",
      name: "Creme de Milho (Farinha Extrafina)",
      cat: "industrial",
      confirmed2026: false,
      desc: "Ensacado industrial para massas, empanados, biscoitos, sopas e temperos.",
      priceDisplay: "Sob consulta B2B",
      sourceNote: "Linha Ensacados Industriais Siloti",
      units: [
        { label: "Saco industrial (25 kg ref.)", kg: 25, refPrice: null },
        { label: "Lote 1 tonelada (1.000 kg)", kg: 1000, refPrice: null }
      ]
    },
    {
      id: "gritz-fino",
      name: "Gritz Fino",
      cat: "industrial",
      confirmed2026: false,
      desc: "Matéria-prima degerminada de alta padronização para indústrias de salgadinhos extrusados e flocos.",
      priceDisplay: "Sob consulta B2B",
      sourceNote: "Linha Ensacados Industriais Siloti",
      units: [
        { label: "Saco industrial (25 kg ref.)", kg: 25, refPrice: null },
        { label: "Lote 1 tonelada (1.000 kg)", kg: 1000, refPrice: null }
      ]
    },
    {
      id: "gritz-grosso",
      name: "Gritz Grosso",
      cat: "industrial",
      confirmed2026: false,
      desc: "Ideal para snacks, cereais matinais, flocos e empacotadoras.",
      priceDisplay: "Sob consulta B2B",
      sourceNote: "Linha Ensacados Industriais Siloti",
      units: [
        { label: "Saco industrial (25 kg ref.)", kg: 25, refPrice: null },
        { label: "Lote 1 tonelada (1.000 kg)", kg: 1000, refPrice: null }
      ]
    },
    {
      id: "canjiquinha-grossa",
      name: "Canjiquinha de Milho Grossa",
      cat: "industrial",
      confirmed2026: false,
      desc: "Fornecimento B2B para moageiras, empacotadoras e nutrição de aves.",
      priceDisplay: "Sob consulta B2B",
      sourceNote: "Linha Ensacados Industriais Siloti",
      units: [
        { label: "Saco industrial (25 kg ref.)", kg: 25, refPrice: null },
        { label: "Lote 1 tonelada (1.000 kg)", kg: 1000, refPrice: null }
      ]
    },
    {
      id: "farelo-milho",
      name: "Farelo de Milho",
      cat: "industrial",
      confirmed2026: false,
      desc: "Subproduto da degerminação semiúmida para nutrição animal (bovinos, suínos, ovinos, aves, pets e peixes).",
      priceDisplay: "Sob consulta B2B",
      sourceNote: "Linha Ensacados / Granel Siloti",
      units: [
        { label: "Saco industrial (25 kg ref.)", kg: 25, refPrice: null },
        { label: "Lote 1 tonelada (1.000 kg)", kg: 1000, refPrice: null }
      ]
    }
  ];

  let activeCat = "all";
  let searchQ = "";
  const productsGrid = document.getElementById("products-grid");

  function renderCatalog() {
    const q = searchQ.trim().toLowerCase();
    const list = catalog.filter(function (p) {
      const catOk = activeCat === "all" || (activeCat === "confirmado" ? p.confirmed2026 : p.cat === activeCat);
      const qOk = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });
    if (!list.length) {
      productsGrid.innerHTML = '<p style="grid-column:1/-1;color:var(--muted)">Nenhum produto encontrado para "' + searchQ + '".</p>';
      return;
    }
    productsGrid.innerHTML = list.map(function (p) {
      const opts = p.units.map(function (u, idx) {
        return '<option value="' + idx + '">' + u.label + '</option>';
      }).join("");
      const info = (window.__SILOTI_LOJA_INFO__ || {})[p.id] || {};
      const photo = info.photo
        ? '<button type="button" class="prod-photo" data-zoom="' + p.id + '" data-track="loja_ampliar_' + p.id + '" aria-label="Ampliar foto de ' + p.name + '">' +
          '<img data-prod-img="' + p.id + '" alt="' + (info.alt || p.name) + '" width="400" height="400" loading="lazy" decoding="async">' +
          '<span class="prod-zoom" aria-hidden="true">&#10530; Ampliar</span></button>'
        : '<div class="prod-photo prod-soon" role="img" aria-label="Foto em breve: ' + p.name + '">' +
          '<span class="soon-mark" aria-hidden="true">Siloti</span><span class="soon-text">Foto em breve</span>' +
          '<span class="soon-sub">' + (p.cat === "varejo" ? "Embalagem varejo" : "Ensacado industrial") + '</span></div>';
      return '<article class="prod-card">' +
        photo +
        '<div class="prod-badges">' +
        (p.confirmed2026 ? '<span class="badge-pub">Confirmado 2026</span>' : '') +
        '<span class="' + (p.cat === "varejo" ? "badge-ref" : "badge-b2b") + '">' + (p.cat === "varejo" ? "Varejo" : "Indústria") + '</span>' +
        '</div>' +
        '<h3>' + p.name + '</h3>' +
        '<p class="prod-desc">' + p.desc + '</p>' +
        '<dl class="prod-specs">' +
        '<div><dt>Embalagem</dt><dd>' + (info.pack || "Sob consulta") + '</dd></div>' +
        '<div><dt>Pedido mínimo</dt><dd>' + (info.min || "Sob consulta") + '</dd></div>' +
        '</dl>' +
        '<div class="prod-price">' + p.priceDisplay + '</div>' +
        '<div class="prod-pack">' + p.sourceNote + '</div>' +
        '<div class="prod-actions">' +
        '<select aria-label="Formato para ' + p.name + '" id="sel-' + p.id + '">' + opts + '</select>' +
        '<button type="button" class="btn btn-navy" data-add-prod="' + p.id + '" data-track="add_prod_' + p.id + '">+ Incluir</button>' +
        '</div></article>';
    }).join("");
    const cnt = document.getElementById("store-count");
    if (cnt) cnt.textContent = list.length + (list.length === 1 ? " produto" : " produtos") + (activeCat === "varejo" ? " da linha Varejo" : activeCat === "industrial" ? " da linha Indústria" : " na linha completa");
    document.dispatchEvent(new CustomEvent("siloti:catalog-rendered"));
  }
  renderCatalog();

  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".tab-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      document.querySelectorAll(".tab-btn").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      activeCat = btn.getAttribute("data-cat");
      renderCatalog();
    });
  });
  document.getElementById("store-search").addEventListener("input", function (e) {
    searchQ = e.target.value;
    renderCatalog();
  });

  // Carrinho / Orçamento DEMO
  const cart = [];
  const drawer = document.getElementById("cart-drawer");
  const cartCount = document.getElementById("cart-count");
  const cartItemsEl = document.getElementById("cart-items");
  const cartSummaryEl = document.getElementById("cart-summary");
  const cartMinWarnEl = document.getElementById("cart-min-warning");

  function openCart() { drawer.hidden = false; renderCart(); }
  function closeCart() { drawer.hidden = true; }
  document.getElementById("open-cart-btn").addEventListener("click", openCart);
  document.getElementById("close-cart").addEventListener("click", closeCart);
  document.getElementById("close-cart-bg").addEventListener("click", closeCart);

  function addToCart(key, title, unitLabel, kg, refPrice) {
    const existing = cart.find(function (i) { return i.key === key; });
    if (existing) existing.qty += 1;
    else cart.push({ key: key, title: title, unitLabel: unitLabel, kg: kg, refPrice: refPrice, qty: 1 });
    renderCart();
    openCart();
  }

  document.addEventListener("click", function (e) {
    const bBtn = e.target.closest("[data-add-bundle]");
    if (bBtn) {
      const b = bundles.find(function (x) { return x.id === bBtn.getAttribute("data-add-bundle"); });
      if (b) addToCart(b.id, b.title, b.tag, b.weightKg, b.priceNum);
      return;
    }
    const pBtn = e.target.closest("[data-add-prod]");
    if (pBtn) {
      const p = catalog.find(function (x) { return x.id === pBtn.getAttribute("data-add-prod"); });
      if (p) {
        const sel = document.getElementById("sel-" + p.id);
        const u = p.units[Number(sel ? sel.value : 0)] || p.units[0];
        addToCart(p.id + "::" + u.label, p.name, u.label, u.kg, u.refPrice);
      }
      return;
    }
    const qBtn = e.target.closest("[data-cart-delta]");
    if (qBtn) {
      const idx = Number(qBtn.getAttribute("data-cart-idx"));
      const delta = Number(qBtn.getAttribute("data-cart-delta"));
      if (cart[idx]) {
        cart[idx].qty += delta;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        renderCart();
      }
    }
  });

  function renderCart() {
    const totalQty = cart.reduce(function (s, i) { return s + i.qty; }, 0);
    cartCount.textContent = String(totalQty);
    if (!cart.length) {
      cartItemsEl.innerHTML = '<p style="color:var(--muted);font-size:0.9rem;">Seu orçamento está vazio. Escolha um pacote pronto ou um produto da linha Siloti para simular.</p>';
      cartSummaryEl.innerHTML = '<strong>Peso estimado:</strong> 0 kg';
      cartMinWarnEl.textContent = 'Retirada na indústria (R. Antônio Siloti, 230) exige pedido mínimo e agendamento prévio — confirmar com a Siloti.';
      return;
    }
    cartItemsEl.innerHTML = cart.map(function (i, idx) {
      return '<div class="cart-row"><div><strong>' + i.title + '</strong><small>' + i.unitLabel + ' · ' + (i.kg * i.qty).toLocaleString("pt-BR") + ' kg</small></div>' +
        '<div class="qty-ctrl"><button type="button" class="qty-btn" data-cart-idx="' + idx + '" data-cart-delta="-1" aria-label="Diminuir">-</button>' +
        '<span>' + i.qty + '</span>' +
        '<button type="button" class="qty-btn" data-cart-idx="' + idx + '" data-cart-delta="1" aria-label="Aumentar">+</button></div></div>';
    }).join("");
    const totalKg = cart.reduce(function (s, i) { return s + i.kg * i.qty; }, 0);
    const hasConsult = cart.some(function (i) { return i.refPrice === null; });
    const refSum = cart.reduce(function (s, i) { return s + (i.refPrice ? i.refPrice * i.qty : 0); }, 0);
    cartSummaryEl.innerHTML =
      '<div><strong>Peso total estimado:</strong> ' + totalKg.toLocaleString("pt-BR") + ' kg</div>' +
      '<div><strong>Referência:</strong> ' + (refSum > 0 ? 'R$ ' + refSum.toFixed(2).replace(".", ",") + (hasConsult ? ' + itens sob consulta' : ' (preço público ref.)') : 'Sob consulta direta com a Siloti') + '</div>';
    if (totalKg < 100) {
      cartMinWarnEl.textContent = 'Volume abaixo de 100 kg: para compras pequenas, recomendamos distribuidor online (Correios). Retirada na fábrica possui pedido mínimo — confirmar pelo (44) 3528-5249.';
    } else {
      cartMinWarnEl.textContent = 'Volume a partir de 100 kg: elegível para cotação B2B via transportadora/Rododez ou retirada agendada na fábrica (confirmar mínimo vigente com a Siloti).';
    }
  }
  renderCart();

  document.getElementById("copy-quote-btn").addEventListener("click", function () {
    const mod = document.getElementById("cart-logistics").value;
    const NL = String.fromCharCode(10);
    const lines = cart.length
      ? cart.map(function (i) { return "- " + i.qty + "x " + i.title + " (" + i.unitLabel + ")"; }).join(NL)
      : "- Solicito catálogo e condições comerciais da linha Siloti";
    const totalKg = cart.reduce(function (s, i) { return s + i.kg * i.qty; }, 0);
    const text = "Olá, equipe Siloti Indústria! Gostaria de solicitar uma cotação:" + NL + lines + NL + "Peso estimado: " + totalKg + " kg" + NL + "Logística preferida: " + mod + NL + "(Resumo gerado pela prévia vitrine Siloti)";
    const fb = document.getElementById("copy-feedback");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        fb.textContent = "Resumo do pedido copiado! Agora basta colar no WhatsApp ou e-mail, ou ligar para (44) 3528-5249.";
      }).catch(function () {
        fb.textContent = "Pedido pronto! Ligue para (44) 3528-5249 para confirmar disponibilidade e frete.";
      });
    } else {
      fb.textContent = "Pedido pronto! Ligue para (44) 3528-5249 para confirmar disponibilidade e frete.";
    }
  });

  // LOCALIZADOR "ONDE COMPRAR" (apenas revendedores públicos confirmados — NUNCA inventar lojas)
  const confirmedResellers = {
    assis: {
      name: "Siloti - Indústria (Planta Fabril)",
      city: "Assis Chateaubriand / PR",
      detail: "R. Antônio Siloti, 230 – Mini Parque Industrial · Tel. (44) 3528-5249 · Quarta 07h40–18h00 (demais dias a confirmar).",
      status: "Fábrica oficial confirmada (retirada mediante pedido mínimo e agendamento)",
      url: "https://www.google.com/maps/search/?api=1&query=Siloti+Industria+Rua+Antonio+Siloti+230+Assis+Chateaubriand+PR"
    },
    cascavel: {
      name: "REAALCOM Alimentos (Real Alimentos)",
      city: "Cascavel / PR (~70 km da fábrica)",
      detail: "R. Jorge Lacerda, 1066 – Claudete, Cascavel/PR · Tel. (45) 3326-4380 · Catálogo lista Fubá Média Siloti (Italiano) 1 kg.",
      status: "Distribuidor público confirmado (dez/2026)",
      url: "https://catalogo.reaalcom.com.br/produto.php?alias=fuba-media-siloti-fuba-italiano---1kg"
    },
    curitiba: {
      name: "Concorde Logística e Distribuição",
      city: "Curitiba / PR (atende RMC e envia para todo o Brasil)",
      detail: "Av. Sen. Salgado Filho, 1099 · Tel. (41) 3025-6800 · Em estoque: Fubá Italiano 1 kg e Canjiquinha Fina 1 kg (R$ 4,26 / R$ 4,09 Pix).",
      status: "Distribuidor e-commerce confirmado em estoque (dez/2026)",
      url: "https://www.concordepr.com.br/catalogsearch/result/?q=siloti"
    },
    itajai: {
      name: "Central de Alimentos",
      city: "Itajaí / SC (Vale do Itajaí + e-commerce nacional)",
      detail: "Loja online com Kit/Fardo 20×1 kg Fubá Médio Italiano Siloti (R$ 68,54 Pix / R$ 78,96 cartão).",
      status: "Distribuidor e-commerce confirmado (dez/2026)",
      url: "https://www.lojacentraldealimentos.com.br/farinha-de-fuba-medio-italiano-siloti-20-pacotes-de-1kg"
    }
  };

  function resolveLocator(rawInput, vol) {
    const q = (rawInput || "").trim();
    const n = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const digits = q.replace(/D/g, "");

    let matchKey = null;
    let isLocalConfirmed = false;
    let regionNote = "";

    if (n.includes("assis") || digits.startsWith("8593")) {
      matchKey = "assis"; isLocalConfirmed = true;
    } else if (n.includes("cascavel") || n.includes("toledo") || n.includes("foz") || n.includes("palotina") || n.includes("marechal") || digits.startsWith("858") || digits.startsWith("859")) {
      matchKey = "cascavel"; isLocalConfirmed = n.includes("cascavel") || digits.startsWith("858");
      regionNote = isLocalConfirmed ? "" : "Revenda local em " + q + ": a confirmar com a Siloti. Distribuidor confirmado mais próximo no Oeste do PR:";
    } else if (n.includes("curitiba") || n.includes("sao jose dos pinhais") || n.includes("colombo") || n.includes("ponta grossa") || digits.startsWith("80") || digits.startsWith("81") || digits.startsWith("82") || digits.startsWith("83")) {
      matchKey = "curitiba"; isLocalConfirmed = n.includes("curitiba") || digits.startsWith("80") || digits.startsWith("81") || digits.startsWith("82");
      regionNote = isLocalConfirmed ? "" : "Revenda local em " + q + ": a confirmar com a Siloti. Distribuidor confirmado mais próximo no Leste do PR:";
    } else if (n.includes("itajai") || n.includes("balneario") || n.includes("joinville") || n.includes("blumenau") || n.includes("florianopolis") || n.includes("sao francisco") || n.includes(" sc") || digits.startsWith("88") || digits.startsWith("89")) {
      matchKey = "itajai"; isLocalConfirmed = n.includes("itajai") || digits.startsWith("883");
      regionNote = isLocalConfirmed ? "" : "Revenda local em " + q + ": a confirmar com a Siloti. Distribuidor confirmado mais próximo em Santa Catarina:";
    } else {
      matchKey = vol === "medio" ? "itajai" : "curitiba";
      isLocalConfirmed = false;
      regionNote = "Revenda local em " + (q || "sua região") + ": a confirmar com a Siloti (nenhuma loja local confirmada em fontes públicas). Distribuidor nacional confirmado:";
    }

    const r = confirmedResellers[matchKey];
    let logTitle = "";
    let logDesc = "";
    if (vol === "grande") {
      logTitle = "Transportadora / Frota Rododez (B2B direto da fábrica)";
      logDesc = "Para volumes a partir de 1 tonelada (paletes ou carga fechada de 14–32 t), a opção mais rápida e econômica é cotação direta na Siloti Indústria — (44) 3528-5249 — com logística Rododez ou FOB.";
    } else if (vol === "medio") {
      if (matchKey === "assis" || matchKey === "cascavel") {
        logTitle = "Retirada agendada na Indústria (com pedido mínimo) ou Transportadora regional";
        logDesc = "Para 1 a 10 fardos (20–200 kg) no Oeste do PR: retirada agendada na R. Antônio Siloti, 230 (sujeito ao pedido mínimo da fábrica — confirmar pelo (44) 3528-5249) ou fardo via Central de Alimentos / transportadora.";
      } else {
        logTitle = "Transportadora fracionada ou Fardo online (Central de Alimentos SC)";
        logDesc = "Para 1 a 10 fardos (20–200 kg) fora do Oeste do PR: compra rápida de fardo 20×1 kg online (Central de Alimentos) ou despacho B2B via transportadora direto da fábrica.";
      }
    } else {
      logTitle = "Correios (via distribuidor online) · iFood/99 indisponível no momento";
      logDesc = "Para 1 a 19 kg (uso doméstico): a forma mais fácil e rápida é pedir online na Concorde PR (a partir de 1 kg, envio nacional por Correios) ou conferir revenda na sua cidade com a Siloti. Nota: nenhum mercado com Siloti está confirmado no iFood/99 até dez/2026; retirada na fábrica não atende 1 pacote avulso.";
    }

    document.getElementById("locator-result").innerHTML =
      '<div class="loc-res-grid">' +
      '<div class="loc-box"><h4>' + (isLocalConfirmed ? 'Ponto confirmado na localidade' : 'Ponto confirmado mais próximo') + '</h4>' +
      (regionNote ? '<p><em>' + regionNote + '</em></p>' : '') +
      '<p><strong>' + r.name + '</strong> — ' + r.city + '</p>' +
      '<p>' + r.detail + '</p>' +
      '<p><small>' + r.status + '</small> · <a href="' + r.url + '" target="_blank" rel="noopener noreferrer" data-track="loc_abrir_fonte">Abrir referência</a></p></div>' +
      '<div class="loc-box"><h4>Logística mais rápida e fácil para este caso</h4>' +
      '<p><strong>' + logTitle + '</strong></p>' +
      '<p>' + logDesc + '</p>' +
      '<p><a href="tel:+554435285249" data-track="loc_ligar_siloti">Confirmar revenda local com a Siloti: (44) 3528-5249</a></p></div>' +
      '</div>';
  }

  document.getElementById("locator-form").addEventListener("submit", function (e) {
    e.preventDefault();
    resolveLocator(document.getElementById("loc-input").value, document.getElementById("loc-volume").value);
    window.propusTrack("locator_submit", document.getElementById("loc-input").value);
  });
  document.querySelectorAll(".city-chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const c = btn.getAttribute("data-city");
      document.getElementById("loc-input").value = c;
      resolveLocator(c, document.getElementById("loc-volume").value);
    });
  });
  // Estado inicial útil
  resolveLocator("Assis Chateaubriand, PR", "medio");

  // Modal Termos
  const modal = document.getElementById("terms-modal");
  function closeModal() { modal.hidden = true; }
  document.getElementById("open-terms").addEventListener("click", function () { modal.hidden = false; });
  document.getElementById("close-terms").addEventListener("click", closeModal);
  document.getElementById("close-terms-bg").addEventListener("click", closeModal);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!modal.hidden) closeModal();
      if (!drawer.hidden) closeCart();
    }
  });
})();
