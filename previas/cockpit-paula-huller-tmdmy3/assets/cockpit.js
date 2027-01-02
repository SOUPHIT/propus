(() => {
  'use strict';
  const STORAGE_KEY = 'paula_huller_cockpit_v1';
  const STAGES = [
    { id: 'novo', label: 'Novo' },
    { id: 'confirmado', label: 'Confirmado' },
    { id: 'producao', label: 'Em produção (parceira)' },
    { id: 'entrega', label: 'Entrega' },
    { id: 'concluido', label: 'Concluído' }
  ];

  const DEFAULT_DATA = {
    orders: [
      { id: 'ex-1', date: '2026-12-27', client: 'EXEMPLO — Ana Clara M.', items: 'Bolo 2 andares (40 fatias) + Kit 6 Brigadeiros', value: 480, partner: 'Chiara Stock Confeitaria', app: 'Retirada / Carro próprio', stage: 'confirmado' },
      { id: 'ex-2', date: '2026-12-29', client: 'EXEMPLO — Casamento Juliana & Pedro', items: 'Bolo 3 andares flores naturais + 150 doces finos', value: 1250, partner: 'Marileia Paris | Cake Designer', app: 'Entrega combinada', stage: 'novo' }
    ],
    flavors: [
      { name: 'Brigadeiro Belga 50%', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Carro-chefe dos kits 3·6·9' },
      { name: 'Ninho com Nutella', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Mais pedido em festas familiares' },
      { name: 'Pistache Artesanal', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Linha premium casamento' },
      { name: 'Churros com Doce de Leite', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Toque suave de canela' },
      { name: 'Limão Siciliano', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Fresco para eventos diurnos' },
      { name: 'Frutas Vermelhas', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Geleia artesanal equilibrada' },
      { name: 'Casadinho Clássico', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Tradicional de alta aceitação' },
      { name: 'Café com Chocolate', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Ideal para eventos corporativos' },
      { name: 'Beijinho de Coco Queimado', cat: 'Brigadeiro Gourmet', status: 'Ativo', notes: 'Clássico refinado' },
      { name: 'Bolo 2 Andares Buttercream & Ouro', cat: 'Bolo Sob Encomenda', status: 'Ativo', notes: 'Padrão do Monte seu Bolo' },
      { name: 'Bolo 3 Andares Flores Naturais', cat: 'Bolo Sob Encomenda', status: 'Ativo', notes: 'Casamentos e debutantes' }
    ],
    stock: [
      { item: 'Chocolate Belga Meio Amargo (gotas)', qty: 2.5, unit: 'kg', min: 3, supplier: 'Atacadão do Doce' },
      { item: 'Leite Condensado Integral (lata 395g)', qty: 18, unit: 'un', min: 12, supplier: 'Atacadão do Doce' },
      { item: 'Creme de Leite UHT 20% gordura', qty: 6, unit: 'un', min: 10, supplier: 'Distribuidora Merkle' },
      { item: 'Manteiga sem sal extra', qty: 1.2, unit: 'kg', min: 2, supplier: 'Atacado local' },
      { item: 'Caixa rígida para Kit 9 Brigadeiros', qty: 15, unit: 'un', min: 20, supplier: 'Homero Embalagens' },
      { item: 'Forminhas pétala dourada / marfim', qty: 400, unit: 'un', min: 200, supplier: 'Docelândia' }
    ],
    suppliers: [
      { name: 'Docelândia — Artigos para Confeitaria e Festas', cat: 'Confeitaria, corantes, formas e festas', city: 'Joinville (R. Santa Catarina)', phone: '(47) 3426-2033', url: 'https://br.polomap.com/joinville/13565' },
      { name: 'Homero Soluções Embalagens', cat: 'Embalagens rígidas para bolos, PET, papel e delivery', city: 'Joinville/SC', phone: '(consultar no site)', url: 'https://www.homeroembalagens.com.br/' },
      { name: 'Atacadão do Doce', cat: 'Atacado de chocolates, leite condensado e insumos', city: 'Joinville/SC', phone: '(47) 3435-6446', url: 'https://www.hagah.com.br/atacadao-do-doce-joao-de-barro-6' },
      { name: 'Distribuidora Doces Balas Merkle', cat: 'Distribuidora de chocolates e confeitaria', city: 'Joinville (Atiradores/Glória)', phone: '(47) 3422-3654', url: 'https://www.apontador.com.br/local/sc/joinville/alimentos_e_bebidas/8MHN97E9/distribuidora_doces_balas_merkle_atiradores.html' },
      { name: 'Donatudo Embalagens, Doces e Festas', cat: 'Embalagens, caixas e insumos de festa', city: 'Joinville (Boehmerwald)', phone: '(47) 3465-0006', url: 'https://www.apontador.com.br/local/sc/joinville/armazens_gerais/C418433410323U3236/donatudo_embalagens_doces_e_festas.html' },
      { name: 'PH Embalagens e Festas', cat: 'Embalagens para bolos, doces e eventos', city: 'Joinville (Boehmerwald)', phone: '(47) 3465-0989', url: 'http://www.findglocal.com/BR/Joinville/762086334141233/PH-Embalagens-e-Festas' },
      { name: 'Balu Doces', cat: 'Chocolates, confeitos e artigos de confeitaria', city: 'Joinville/SC', phone: '(47) 3437-9002', url: 'https://www.facebook.com/p/Balu-Doces-100054537126199/' }
    ],
    partners: [
      { name: 'Marileia Paris | Cake Designer', city: 'São Francisco do Sul', type: 'Bolos decorados e finos', tag: 'Melhor custo-benefício', basis: 'Hipótese: produção artesanal local sem custo fixo de shopping; validar orçamento', phone: '(preencher)', url: 'https://www.instagram.com/pariscakedesigneroficial/' },
      { name: 'Chiara Stock Confeitaria Artística', city: 'Joinville', type: 'Confeitaria artística e doces', tag: 'Melhor custo-benefício', basis: 'Verificado: opera encomendas e delivery em Joinville', phone: '(47) 99100-2632', url: 'https://www.instagram.com/chiarastockconfeitaria/' },
      { name: 'Fatto a Mano Doceria', city: 'Joinville', type: 'Confeitaria gourmet e doces finos', tag: 'Melhor custo-benefício', basis: 'Hipótese: doceria artesanal sob medida; validar capacidade', phone: '(preencher)', url: 'https://www.instagram.com/fattoamanodoce/' },
      { name: 'Chocodoce — Bolos e Brigadeiros', city: 'Joinville', type: 'Bolos e brigadeiros sob encomenda', tag: 'Melhor custo-benefício', basis: 'Hipótese: ateliê enxuto para kits 48h', phone: '(preencher)', url: 'https://www.instagram.com/chocodocejoinville/' },
      { name: 'Docinho do Céu — Brigadeiros Gourmet', city: 'Joinville', type: 'Brigadeiros e doces finos', tag: 'Melhor custo-benefício', basis: 'Hipótese: foco em brigadeiros gourmet sob encomenda', phone: '(preencher)', url: 'https://www.instagram.com/docinhodoceujlle/' },
      { name: 'Doce de Maria — Bolos Confeitados', city: 'Joinville', type: 'Bolos confeitados artesanais', tag: 'Melhor custo-benefício', basis: 'Verificado: telefone comercial ativo para encomendas', phone: '(47) 3033-3909', url: 'https://www.instagram.com/p/DNTb7uhOlav/' },
      { name: 'Primos da Ilha Cafés', city: 'São Francisco do Sul', type: 'Cafeteria / ponto parceiro', tag: 'Canal parceiro', basis: 'Verificado: cafeteria no Centro Histórico (ponto de vitrine/revenda)', phone: '(preencher)', url: 'https://www.instagram.com/primosdailhacafes/' },
      { name: 'Panificadora e Confeitaria São Francisco', city: 'São Francisco do Sul', type: 'Padaria tradicional com forno', tag: 'Emergência', basis: 'Hipótese: estrutura de forno próprio em SFS para reposição rápida', phone: '(47) 3444-0838', url: 'https://www.facebook.com/saofranciscopada' },
      { name: 'La Casa Buffet de Eventos', city: 'Joinville', type: 'Buffet de casamentos e eventos', tag: 'Canal parceiro', basis: 'Verificado: buffet de eventos para indicação mútua', phone: '(preencher)', url: 'https://www.facebook.com/lacasabuffeteventos' },
      { name: 'Bolos e Doces da Gi (Padaria & Confeitaria)', city: 'Joinville (Jarivatuba)', type: 'Confeitaria e padaria horário estendido', tag: 'Emergência', basis: 'Verificado: aberto seg–sex 6h–21h, sáb 6h–20h, dom 7h–19h', phone: '(ver bio Instagram)', url: 'https://www.instagram.com/gibolosedoces_confeitaria/' },
      { name: 'Bottega Panificadora', city: 'Joinville (Comasa)', type: 'Panificadora e confeitaria', tag: 'Emergência', basis: 'Hipótese: padaria estruturada com confeitaria própria para demanda urgente', phone: '(ver site)', url: 'https://www.panificadorabottega.com.br/' },
      { name: 'Panificadora e Confeitaria Victória', city: 'Joinville (múltiplas unidades)', type: 'Panificadora de grande porte', tag: 'Emergência', basis: 'Hipótese: múltiplas unidades e produção diária contínua', phone: '(47) 3465-0559', url: 'https://www.panificadoravictoria.com.br/' },
      { name: 'Panificadora Mafra', city: 'Joinville', type: 'Confeitaria artesanal tradicional', tag: 'Emergência', basis: 'Hipótese: confeitaria tradicional com forno contínuo', phone: '(47) 3455-1818', url: 'https://www.panificadoramafra.com.br/' }
    ],
    apps: [
      { name: 'iFood', type: 'Marketplace de comida', status: 'Verificado', notes: 'Atua em toda Joinville; maior volume de clientes, porém cobra comissão + taxa de entrega. Ideal para kits rápidos, não para bolos de 3 andares.', url: 'https://paredepedir.com.br/apps/ifood/em/joinville' },
      { name: 'Rappi', type: 'Marketplace de comida', status: 'Verificado', notes: 'Atua em Joinville (confeitarias finas locais como Chiara Stock já vendem lá). Bom canal complementar para doces prontos.', url: 'https://www.rappi.com.br/restaurantes/900736046-chiara-stock-confeitaria-artistica-' },
      { name: '99Food', type: 'Marketplace de comida', status: 'Verificado', notes: 'Presença de entregadores em Joinville e expansão nacional ativa em 2026. Confirmar taxas comerciais no cadastro.', url: 'https://estudio.folha.uol.com.br/99-food/2026/12/99food-cria-ciclo-de-crescimento-e-acelera-delivery-em-todas-as-regioes-do-brasil.shtml' },
      { name: 'Loggi Expresso (Joinville)', type: 'Logística / Motoboy rastreável', status: 'Verificado', notes: 'Serviço expresso por motoboy em Joinville sem comissão sobre o preço do doce — ideal para pedidos fechados no WhatsApp.', url: 'https://www.loggi.com/loggiexpresso-entrega-rapida-por-motoboys-em-joinville/' },
      { name: 'Uber / Uber Flash (Carro & Moto)', type: 'Entrega sob demanda', status: 'Verificado', notes: 'Uber opera em Joinville com integração Uber/Loggi. Opção de CARRO é a mais segura para bolos delicados.', url: 'https://www.uber.com/global/en/r/cities/joinville-sc-br/' },
      { name: 'Central Express Joinville', type: 'Motoboy local (sem comissão %)', status: 'Verificado', notes: 'Empresa local de entregas em Joinville e região; telefone público (47) 98482-0096.', url: 'https://entregascentralexpress.com.br/' },
      { name: 'TMT Express / Rota Certa / Cooper Moto Frete', type: 'Cooperativas de motoboy locais', status: 'Verificado', notes: 'Operadores locais em Joinville para entrega agendada com tarifa fixa combinada.', url: 'https://www.motoboyemjoinville.com.br/' },
      { name: 'Aiqfome', type: 'Marketplace de comida', status: 'Não verificado', notes: 'Mencionado em comparadores de Joinville, mas sem página oficial direta da cidade confirmada em 23/12/2026. Validar no app.', url: 'https://paredepedir.com.br/apps/ifood/em/joinville' },
      { name: 'Delivery Much', type: 'Marketplace regional', status: 'Não verificado', notes: 'Sem página oficial ativa de Joinville localizada nesta consulta. Validar cobertura no aplicativo.', url: 'https://deliverymuch.com.br/' },
      { name: 'Lalamove', type: 'Logística (carro/van/moto)', status: 'Não verificado', notes: 'Atua no Brasil, porém cobertura ativa em Joinville não confirmada na página pública consultada. Conferir no app.', url: 'https://www.lalamove.com/pt-br/' }
    ],
    costProducts: [
      {
        id: 'cp-1',
        name: 'EXEMPLO — Bolo 2 Andares (40 fatias) — substitua pelos seus valores',
        yieldQty: 1,
        yieldUnit: 'bolo completo',
        packaging: 28,
        energy: 14,
        delivery: 25,
        appFeePct: 0,
        cardFeePct: 3.5,
        partnerFee: 120,
        sellingPrice: 460,
        ingredients: [
          { name: 'Farinha de trigo especial', pkgPrice: 7.5, pkgQty: 1000, unit: 'g', usedQty: 600 },
          { name: 'Ovos caipira/extra', pkgPrice: 24, pkgQty: 30, unit: 'un', usedQty: 10 },
          { name: 'Manteiga sem sal', pkgPrice: 16, pkgQty: 200, unit: 'g', usedQty: 400 },
          { name: 'Leite condensado integral', pkgPrice: 7.2, pkgQty: 395, unit: 'g', usedQty: 1580 },
          { name: 'Chocolate belga / frutas vermelhas', pkgPrice: 95, pkgQty: 1000, unit: 'g', usedQty: 450 }
        ]
      },
      {
        id: 'cp-2',
        name: 'EXEMPLO — Caixa Kit 9 Brigadeiros Gourmet — substitua pelos seus valores',
        yieldQty: 1,
        yieldUnit: 'caixa com 9 un',
        packaging: 6.5,
        energy: 2.5,
        delivery: 0,
        appFeePct: 12,
        cardFeePct: 3.5,
        partnerFee: 10,
        sellingPrice: 32,
        ingredients: [
          { name: 'Leite condensado integral', pkgPrice: 7.2, pkgQty: 395, unit: 'g', usedQty: 260 },
          { name: 'Chocolate belga 50%', pkgPrice: 98, pkgQty: 1000, unit: 'g', usedQty: 80 },
          { name: 'Creme de leite 20%', pkgPrice: 4.5, pkgQty: 200, unit: 'g', usedQty: 60 },
          { name: 'Confeitos / pistache / acabamento', pkgPrice: 42, pkgQty: 250, unit: 'g', usedQty: 35 }
        ]
      }
    ]
  };

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return structuredClone(DEFAULT_DATA);
  }

  let db = loadData();
  let activeTab = 'painel';
  let activeCostIdx = 0;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch {}
  }
  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.hidden = true; }, 2600);
  }
  const brl = (n) => 'R$ ' + (Number(n) || 0).toFixed(2).replace('.', ',');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function calcProduct(p) {
    const ingTotal = p.ingredients.reduce((sum, r) => {
      const pq = Number(r.pkgQty) || 1;
      return sum + ((Number(r.pkgPrice) || 0) / pq) * (Number(r.usedQty) || 0);
    }, 0);
    const fixed = ingTotal + (Number(p.packaging) || 0) + (Number(p.energy) || 0) + (Number(p.delivery) || 0) + (Number(p.partnerFee) || 0);
    const feeRate = ((Number(p.appFeePct) || 0) + (Number(p.cardFeePct) || 0)) / 100;
    const yieldQ = Math.max(1, Number(p.yieldQty) || 1);
    const unitBaseCost = fixed / yieldQ;
    const minPrice = feeRate < 0.95 ? unitBaseCost / (1 - feeRate) : unitBaseCost * 10;
    const suggest = (mPct) => {
      const denom = 1 - feeRate - (mPct / 100);
      return denom > 0.05 ? unitBaseCost / denom : unitBaseCost * (1 + mPct / 100) / Math.max(0.1, 1 - feeRate);
    };
    const sell = Number(p.sellingPrice) || 0;
    const netAfterFees = sell * (1 - feeRate);
    const netProfit = netAfterFees - unitBaseCost;
    const marginPct = sell > 0 ? (netProfit / sell) * 100 : -100;
    const isLoss = sell <= minPrice;
    return { ingTotal, fixed, feeRate, unitBaseCost, minPrice, s30: suggest(30), s60: suggest(60), s90: suggest(90), sell, netProfit, marginPct, isLoss };
  }

  function dxPublish() {
    const margins = (db.costProducts || []).map(p => calcProduct(p).marginPct).filter(m => isFinite(m));
    const orders = db.orders || [];
    const detail = {
      orders: orders.length,
      active: orders.filter(o => o.stage !== 'concluido').length,
      revenue: orders.reduce((s,o) => s + (Number(o.value)||0),0),
      margin: margins.length ? margins.reduce((a,b)=>a+b,0)/margins.length : 0,
      low: (db.stock || []).filter(i => Number(i.qty) <= Number(i.min)).length,
      partners: (db.partners || []).length,
      flavors: (db.flavors || []).length
    };
    window.dxPaulaData = detail;
    queueMicrotask(() => document.dispatchEvent(new CustomEvent('dx-paula-data',{detail})));
  }
  function render() {
    dxPublish();
    const root = document.getElementById('tab-root');
    if (!root) return;
    document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === activeTab)));

    if (activeTab === 'painel') {
      const totalOrders = db.orders.length;
      const revenue = db.orders.reduce((s, o) => s + (Number(o.value) || 0), 0);
      const lowStock = db.stock.filter(i => Number(i.qty) <= Number(i.min));
      const margins = db.costProducts.map(p => calcProduct(p).marginPct).filter(m => isFinite(m));
      const avgMargin = margins.length ? margins.reduce((a, b) => a + b, 0) / margins.length : 0;
      const lossCount = db.costProducts.filter(p => calcProduct(p).isLoss).length;

      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Painel da Operação</h1><p class="sub">Resumo rápido da semana — pedidos, margem média e alertas importantes.</p></div>'
        + '<button type="button" class="btn btn-p" id="go-custo">Abrir Ficha de Custo Real →</button></div>'
        + '<div class="kpis">'
        + '<div class="kpi"><span>Pedidos na semana</span><strong>' + totalOrders + '</strong><small>Em todas as etapas do kanban</small></div>'
        + '<div class="kpi ok"><span>Receita lançada</span><strong>' + brl(revenue) + '</strong><small>Soma dos pedidos registrados</small></div>'
        + '<div class="kpi ' + (avgMargin < 30 ? 'warn' : 'ok') + '"><span>Margem média (fichas)</span><strong>' + avgMargin.toFixed(1) + '%</strong><small>Sobre produtos cadastrados</small></div>'
        + '<div class="kpi ' + (lowStock.length + lossCount > 0 ? 'bad' : 'ok') + '"><span>Alertas ativos</span><strong>' + (lowStock.length + lossCount) + '</strong><small>' + lowStock.length + ' estoque baixo · ' + lossCount + ' prejuízo</small></div>'
        + '</div>'
        + '<div class="grid2">'
        + '<div class="card"><h2>Alertas de Estoque Mínimo</h2><p class="sub" style="margin-bottom:12px">Itens no limite ou abaixo do mínimo definido.</p>'
        + (lowStock.length ? '<div class="tbl-wrap"><table><thead><tr><th>Item</th><th>Atual</th><th>Mínimo</th><th>Fornecedor</th></tr></thead><tbody>'
          + lowStock.map(i => '<tr><td><strong>' + esc(i.item) + '</strong></td><td class="num"><span class="badge b-bad">' + i.qty + ' ' + esc(i.unit) + '</span></td><td class="num">' + i.min + ' ' + esc(i.unit) + '</td><td>' + esc(i.supplier) + '</td></tr>').join('')
          + '</tbody></table></div>' : '<p class="badge b-ok">Tudo em dia! Nenhum item abaixo do mínimo.</p>')
        + '</div>'
        + '<div class="card"><h2>Saúde de Margem das Fichas</h2><p class="sub" style="margin-bottom:12px">Verificação automática de preço de venda vs. custo real.</p>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Produto</th><th>Custo un.</th><th>Preço venda</th><th>Status</th></tr></thead><tbody>'
        + db.costProducts.map(p => {
            const c = calcProduct(p);
            return '<tr><td><strong>' + esc(p.name) + '</strong></td><td class="num">' + brl(c.unitBaseCost) + '</td><td class="num">' + brl(c.sell) + '</td><td>'
              + (c.isLoss ? '<span class="badge b-bad">PREJUÍZO</span>' : '<span class="badge b-ok">' + c.marginPct.toFixed(0) + '% lucro</span>') + '</td></tr>';
          }).join('')
        + '</tbody></table></div></div></div>';
      document.getElementById('go-custo')?.addEventListener('click', () => { activeTab = 'custo'; render(); });
      return;
    }

    if (activeTab === 'pedidos') {
      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Pedidos (Kanban)</h1><p class="sub">Acompanhe cada encomenda do primeiro contato até a entrega.</p></div></div>'
        + '<form class="card" id="f-order"><h2 style="margin-bottom:12px">Novo pedido</h2><div class="form-row">'
        + '<div class="fld"><label for="o-date">Data evento</label><input id="o-date" type="date" required value="2026-12-30"></div>'
        + '<div class="fld"><label for="o-cli">Cliente</label><input id="o-cli" type="text" placeholder="Nome da cliente" required></div>'
        + '<div class="fld"><label for="o-items">Itens</label><input id="o-items" type="text" placeholder="Ex.: Bolo 2 andares + Kit 6" required></div>'
        + '<div class="fld"><label for="o-val">Valor (R$)</label><input id="o-val" type="number" step="0.01" min="0" value="350"></div>'
        + '<div class="fld"><label for="o-part">Parceira</label><input id="o-part" type="text" placeholder="Ex.: Chiara Stock"></div>'
        + '<div class="fld"><label for="o-app">App / Entrega</label><input id="o-app" type="text" placeholder="Ex.: Retirada / Uber Carro"></div>'
        + '<button type="submit" class="btn btn-p">+ Adicionar</button>'
        + '</div></form>'
        + '<div class="kanban">'
        + STAGES.map((st, sIdx) => {
            const list = db.orders.filter(o => o.stage === st.id);
            return '<div class="k-col"><h3><span>' + st.label + '</span><span class="badge b-wine">' + list.length + '</span></h3>'
              + list.map(o => '<div class="k-card"><strong>' + esc(o.client) + '</strong>'
                + '<div class="k-meta">' + esc(o.date) + ' · <b>' + brl(o.value) + '</b></div>'
                + '<div>' + esc(o.items) + '</div>'
                + '<div class="k-meta">Parceira: ' + esc(o.partner || '—') + '<br>Entrega: ' + esc(o.app || '—') + '</div>'
                + '<div class="k-acts">'
                + (sIdx > 0 ? '<button type="button" class="btn btn-s btn-sm" data-mv="' + o.id + '" data-dir="-1">←</button>' : '')
                + (sIdx < STAGES.length - 1 ? '<button type="button" class="btn btn-p btn-sm" data-mv="' + o.id + '" data-dir="1">Avançar →</button>' : '')
                + '<button type="button" class="btn btn-danger btn-sm" data-del-ord="' + o.id + '">Excluir</button>'
                + '</div></div>').join('')
              + '</div>';
          }).join('')
        + '</div>';

      document.getElementById('f-order')?.addEventListener('submit', (e) => {
        e.preventDefault();
        db.orders.unshift({
          id: 'ord-' + Date.now(),
          date: document.getElementById('o-date').value,
          client: document.getElementById('o-cli').value.trim(),
          items: document.getElementById('o-items').value.trim(),
          value: Number(document.getElementById('o-val').value) || 0,
          partner: document.getElementById('o-part').value.trim(),
          app: document.getElementById('o-app').value.trim(),
          stage: 'novo'
        });
        save(); toast('Pedido adicionado!'); render();
      });
      root.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('click', () => {
        const o = db.orders.find(x => x.id === b.dataset.mv);
        if (!o) return;
        const cur = STAGES.findIndex(s => s.id === o.stage);
        const nxt = cur + Number(b.dataset.dir);
        if (STAGES[nxt]) { o.stage = STAGES[nxt].id; save(); render(); }
      }));
      root.querySelectorAll('[data-del-ord]').forEach(b => b.addEventListener('click', () => {
        db.orders = db.orders.filter(x => x.id !== b.dataset.delOrd);
        save(); render();
      }));
      return;
    }

    if (activeTab === 'custo') {
      if (!db.costProducts[activeCostIdx]) activeCostIdx = 0;
      const p = db.costProducts[activeCostIdx];
      const c = calcProduct(p);

      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Ficha de Custo Real por Ingrediente</h1><p class="sub">Preencha o preço pago no pacote e a quantidade usada. O sistema soma embalagem, gás, entrega, taxas e parceira para você nunca perder dinheiro.</p></div>'
        + '<button type="button" class="btn btn-p" id="add-prod">+ Novo produto</button></div>'
        + '<div class="ex-note"><strong>Atenção:</strong> os 2 produtos iniciais são <strong>EXEMPLOS ilustrativos</strong> — substitua os valores pelos preços reais das suas compras em Joinville/SFS.</div>'
        + '<div class="cost-tabs">'
        + db.costProducts.map((pr, idx) => '<button type="button" class="btn ' + (idx === activeCostIdx ? 'btn-p' : 'btn-s') + '" data-pidx="' + idx + '">' + esc(pr.name) + '</button>').join('')
        + '</div>'
        + (c.isLoss
          ? '<div class="loss-banner" role="alert"><span>⚠ ALERTA DE PREJUÍZO: seu preço de venda (' + brl(c.sell) + ') está igual ou abaixo do preço mínimo de equilíbrio (' + brl(c.minPrice) + ')!</span><span>Perda estimada: ' + brl(c.netProfit) + ' / un</span></div>'
          : '<div class="profit-banner">✓ Preço saudável: lucro líquido estimado de ' + brl(c.netProfit) + ' por unidade (' + c.marginPct.toFixed(1) + '% de margem líquida após taxas).</div>')
        + '<div class="card">'
        + '<div class="form-row" style="margin-bottom:14px">'
        + '<div class="fld" style="grid-column:span 2"><label for="cp-name">Nome do produto</label><input id="cp-name" value="' + esc(p.name) + '"></div>'
        + '<div class="fld"><label for="cp-yield">Rendimento (un)</label><input id="cp-yield" type="number" min="1" step="1" value="' + p.yieldQty + '"></div>'
        + '<div class="fld"><label for="cp-sell">Seu preço de venda (R$)</label><input id="cp-sell" type="number" min="0" step="0.5" value="' + p.sellingPrice + '" style="border-color:' + (c.isLoss ? '#A41E2E' : '#1E6B45') + ';font-weight:700"></div>'
        + '</div>'
        + '<h3 style="margin-bottom:8px">1. Ingredientes (cálculo automático)</h3>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Ingrediente</th><th>Preço pacote (R$)</th><th>Qtd pacote</th><th>Unid.</th><th>Qtd usada</th><th>Custo real</th><th></th></tr></thead><tbody>'
        + p.ingredients.map((r, ri) => {
            const rowCost = ((Number(r.pkgPrice) || 0) / (Number(r.pkgQty) || 1)) * (Number(r.usedQty) || 0);
            return '<tr>'
              + '<td><input data-ir="' + ri + '" data-k="name" value="' + esc(r.name) + '"></td>'
              + '<td><input type="number" step="0.01" min="0" data-ir="' + ri + '" data-k="pkgPrice" value="' + r.pkgPrice + '"></td>'
              + '<td><input type="number" step="1" min="1" data-ir="' + ri + '" data-k="pkgQty" value="' + r.pkgQty + '"></td>'
              + '<td><select data-ir="' + ri + '" data-k="unit">' + ['g','ml','un','kg'].map(u => '<option' + (r.unit === u ? ' selected' : '') + '>' + u + '</option>').join('') + '</select></td>'
              + '<td><input type="number" step="1" min="0" data-ir="' + ri + '" data-k="usedQty" value="' + r.usedQty + '"></td>'
              + '<td class="num"><strong>' + brl(rowCost) + '</strong></td>'
              + '<td><button type="button" class="btn btn-danger btn-sm" data-del-ing="' + ri + '">×</button></td>'
              + '</tr>';
          }).join('')
        + '</tbody></table></div>'
        + '<div style="margin:10px 0 18px"><button type="button" class="btn btn-s btn-sm" id="add-ing">+ Adicionar ingrediente</button></div>'
        + '<h3 style="margin-bottom:8px">2. Custos operacionais, taxas e parceira</h3>'
        + '<div class="form-row">'
        + '<div class="fld"><label for="cp-pack">Embalagem (R$)</label><input id="cp-pack" type="number" step="0.5" min="0" value="' + p.packaging + '"></div>'
        + '<div class="fld"><label for="cp-en">Gás / Energia (estim. R$)</label><input id="cp-en" type="number" step="0.5" min="0" value="' + p.energy + '"></div>'
        + '<div class="fld"><label for="cp-del">Entrega (R$)</label><input id="cp-del" type="number" step="0.5" min="0" value="' + p.delivery + '"></div>'
        + '<div class="fld"><label for="cp-part">Produção parceira (R$)</label><input id="cp-part" type="number" step="1" min="0" value="' + p.partnerFee + '"></div>'
        + '<div class="fld"><label for="cp-app">Comissão app (%)</label><input id="cp-app" type="number" step="0.5" min="0" max="50" value="' + p.appFeePct + '"></div>'
        + '<div class="fld"><label for="cp-card">Taxa cartão (%)</label><input id="cp-card" type="number" step="0.1" min="0" max="20" value="' + p.cardFeePct + '"></div>'
        + '</div>'
        + '<div class="margin-cards">'
        + '<div class="m-card"><span>Custo unitário base</span><strong>' + brl(c.unitBaseCost) + '</strong><small>Ingredientes: ' + brl(c.ingTotal) + '</small></div>'
        + '<div class="m-card"><span>Preço mínimo (0% lucro)</span><strong>' + brl(c.minPrice) + '</strong><small>Cobre custos + ' + (c.feeRate * 100).toFixed(1) + '% taxas</small></div>'
        + '<div class="m-card hi"><span>Sugestão 30% / 60%</span><strong>' + brl(c.s30) + ' · ' + brl(c.s60) + '</strong><small>Margem líquida real</small></div>'
        + '<div class="m-card hi"><span>Sugestão 90% (luxo)</span><strong>' + brl(c.s90) + '</strong><small>Alta confeitaria autoral</small></div>'
        + '</div></div>';

      root.querySelectorAll('[data-pidx]').forEach(b => b.addEventListener('click', () => { activeCostIdx = Number(b.dataset.pidx); render(); }));
      document.getElementById('add-prod')?.addEventListener('click', () => {
        db.costProducts.push({ id: 'cp-' + Date.now(), name: 'Novo Produto (editar nome)', yieldQty: 1, yieldUnit: 'un', packaging: 10, energy: 5, delivery: 0, appFeePct: 0, cardFeePct: 3.5, partnerFee: 0, sellingPrice: 80, ingredients: [{ name: 'Ingrediente 1', pkgPrice: 10, pkgQty: 1000, unit: 'g', usedQty: 200 }] });
        activeCostIdx = db.costProducts.length - 1; save(); render();
      });
      document.getElementById('add-ing')?.addEventListener('click', () => {
        p.ingredients.push({ name: 'Novo ingrediente', pkgPrice: 10, pkgQty: 1000, unit: 'g', usedQty: 100 });
        save(); render();
      });
      root.querySelectorAll('[data-del-ing]').forEach(b => b.addEventListener('click', () => {
        p.ingredients.splice(Number(b.dataset.delIng), 1); save(); render();
      }));
      root.querySelectorAll('[data-ir]').forEach(inp => inp.addEventListener('change', () => {
        const r = p.ingredients[Number(inp.dataset.ir)];
        r[inp.dataset.k] = (inp.type === 'number') ? Number(inp.value) : inp.value;
        save(); render();
      }));
      const bindNum = (id, key) => document.getElementById(id)?.addEventListener('change', (e) => { p[key] = Number(e.target.value) || 0; save(); render(); });
      document.getElementById('cp-name')?.addEventListener('change', (e) => { p.name = e.target.value; save(); render(); });
      bindNum('cp-yield', 'yieldQty'); bindNum('cp-sell', 'sellingPrice'); bindNum('cp-pack', 'packaging');
      bindNum('cp-en', 'energy'); bindNum('cp-del', 'delivery'); bindNum('cp-part', 'partnerFee');
      bindNum('cp-app', 'appFeePct'); bindNum('cp-card', 'cardFeePct');
      return;
    }

    if (activeTab === 'sabores') {
      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Sabores &amp; Cardápio</h1><p class="sub">Linha fixa dos Kits 3·6·9 e estilos principais de bolos sob encomenda.</p></div></div>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Sabor / Item</th><th>Categoria</th><th>Status</th><th>Observações</th><th>Ação</th></tr></thead><tbody>'
        + db.flavors.map((f, idx) => '<tr><td><strong>' + esc(f.name) + '</strong></td><td>' + esc(f.cat) + '</td><td><span class="badge ' + (f.status === 'Ativo' ? 'b-ok' : 'b-warn') + '">' + esc(f.status) + '</span></td><td>' + esc(f.notes) + '</td><td><button type="button" class="btn btn-s btn-sm" data-tog-f="' + idx + '">' + (f.status === 'Ativo' ? 'Pausar' : 'Ativar') + '</button></td></tr>').join('')
        + '</tbody></table></div>';
      root.querySelectorAll('[data-tog-f]').forEach(b => b.addEventListener('click', () => {
        const f = db.flavors[Number(b.dataset.togF)];
        f.status = f.status === 'Ativo' ? 'Pausado' : 'Ativo'; save(); render();
      }));
      return;
    }

    if (activeTab === 'estoque') {
      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Matéria-prima &amp; Estoque</h1><p class="sub">Controle simples com alerta automático quando o estoque atinge o mínimo.</p></div></div>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Insumo</th><th>Em estoque</th><th>Mínimo</th><th>Fornecedor habitual</th><th>Situação</th></tr></thead><tbody>'
        + db.stock.map((s, idx) => {
            const low = Number(s.qty) <= Number(s.min);
            return '<tr><td><strong>' + esc(s.item) + '</strong></td>'
              + '<td><input type="number" step="0.5" min="0" style="width:90px" data-st="' + idx + '" value="' + s.qty + '"> ' + esc(s.unit) + '</td>'
              + '<td class="num">' + s.min + ' ' + esc(s.unit) + '</td><td>' + esc(s.supplier) + '</td>'
              + '<td>' + (low ? '<span class="badge b-bad">REPOR AGORA</span>' : '<span class="badge b-ok">OK</span>') + '</td></tr>';
          }).join('')
        + '</tbody></table></div>';
      root.querySelectorAll('[data-st]').forEach(inp => inp.addEventListener('change', () => {
        db.stock[Number(inp.dataset.st)].qty = Number(inp.value) || 0; save(); render();
      }));
      return;
    }

    if (activeTab === 'fornecedores') {
      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Fornecedores de Matéria-Prima (Joinville/SC)</h1><p class="sub">Pesquisa pública verificada em 23/12/2026 — apenas telefones comerciais e fontes públicas.</p></div></div>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Fornecedor</th><th>Especialidade</th><th>Região</th><th>Telefone comercial</th><th>Fonte pública</th></tr></thead><tbody>'
        + db.suppliers.map(s => '<tr><td><strong>' + esc(s.name) + '</strong></td><td>' + esc(s.cat) + '</td><td>' + esc(s.city) + '</td><td class="num">' + esc(s.phone) + '</td><td><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">Abrir fonte →</a></td></tr>').join('')
        + '</tbody></table></div>';
      return;
    }

    if (activeTab === 'parceiras') {
      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Padarias &amp; Confeiteiras Parceiras (' + db.partners.length + ')</h1><p class="sub">Os 9 contatos originais + 4 padarias estruturadas de Joinville. Nenhum preço inventado; tags de custo-benefício e emergência com critério explícito.</p></div></div>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Parceira</th><th>Cidade</th><th>Classificação</th><th>Critério (Fato vs. Hipótese)</th><th>Telefone</th><th>Fonte</th></tr></thead><tbody>'
        + db.partners.map(p => {
            const cls = p.tag === 'Emergência' ? 'b-bad' : p.tag === 'Melhor custo-benefício' ? 'b-ok' : 'b-gold';
            return '<tr><td><strong>' + esc(p.name) + '</strong><br><small style="color:var(--muted)">' + esc(p.type) + '</small></td><td>' + esc(p.city) + '</td><td><span class="badge ' + cls + '">' + esc(p.tag) + '</span></td><td>' + esc(p.basis) + '</td><td class="num">' + esc(p.phone) + '</td><td><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">Ver →</a></td></tr>';
          }).join('')
        + '</tbody></table></div>';
      return;
    }

    if (activeTab === 'apps') {
      root.innerHTML =
        '<div class="sec-hd"><div><h1>Paula Huller · Apps de Entrega &amp; Logística em Joinville/SC</h1><p class="sub">Verificação pública realizada em 23/12/2026 com status explícito de confirmação.</p></div></div>'
        + '<div class="tbl-wrap"><table><thead><tr><th>Plataforma / Serviço</th><th>Modalidade</th><th>Status</th><th>Observação prática para confeitaria</th><th>Fonte</th></tr></thead><tbody>'
        + db.apps.map(a => '<tr><td><strong>' + esc(a.name) + '</strong></td><td>' + esc(a.type) + '</td><td><span class="badge ' + (a.status === 'Verificado' ? 'b-ok' : 'b-warn') + '">' + esc(a.status) + '</span></td><td>' + esc(a.notes) + '</td><td><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">Fonte →</a></td></tr>').join('')
        + '</tbody></table></div>';
    }
  }

  // Tab switching
  document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab; render();
  }));

  // Export JSON / Import JSON / Export CSV
  document.getElementById('btn-exp-json')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cockpit-paula-huller-backup.json';
    a.click();
    toast('Backup JSON exportado!');
  });

  document.getElementById('inp-imp-json')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.orders) && Array.isArray(parsed.costProducts)) {
          db = parsed; save(); render(); toast('Backup JSON importado com sucesso!');
        } else { toast('Arquivo JSON inválido.'); }
      } catch { toast('Erro ao ler o arquivo JSON.'); }
    };
    reader.readAsText(f);
  });

  document.getElementById('btn-exp-csv')?.addEventListener('click', () => {
    const rows = [['Tipo', 'Nome / Cliente', 'Data / Detalhe', 'Valor / Custo (R$)', 'Status / Margem']];
    db.orders.forEach(o => rows.push(['Pedido', o.client, o.date + ' - ' + o.items, o.value, o.stage]));
    db.costProducts.forEach(p => {
      const c = calcProduct(p);
      rows.push(['Ficha de Custo', p.name, 'Venda: ' + c.sell.toFixed(2), c.unitBaseCost.toFixed(2), c.isLoss ? 'PREJUIZO' : c.marginPct.toFixed(1) + '%']);
    });
    const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cockpit-paula-huller.csv';
    a.click();
    toast('Planilha CSV exportada!');
  });

  render();
})();
