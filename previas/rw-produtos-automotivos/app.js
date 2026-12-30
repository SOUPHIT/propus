// ============================================================================
// CONSTANTES DE WHATSAPP — EDITE APENAS AQUI SE PRECISAR ALTERAR OS NÚMEROS
// ============================================================================
const WHATSAPP_DONO = '5547988756179'; // WhatsApp principal do dono (padrão no carrinho)
const WHATSAPP_LOJA = '5547988881888'; // WhatsApp público da loja (Google Business Profile & logo oficial)
const ORDERS_STORAGE_KEY = 'rw_cockpit_orders_v1';

// Catálogo de produtos reais do nicho de cuidado/estética automotiva (preços ilustrativos de referência)
const PRODUCTS = [
  { id: 'vfloc-500', name: 'Shampoo Neutro Concentrado V-Floc', cat: 'lavagem', catLabel: 'Lavagem', vol: '500 ml', price: 34.90, badge: 'Mais vendido', img: 'assets/cat-lavagem.svg', desc: 'Alto poder lubrificante com pH neutro, ideal para evitar riscos na lavagem frequente (diluição até 1:400).' },
  { id: 'delet-500', name: 'Limpador de Pneus e Borrachas Delet', cat: 'rodas', catLabel: 'Rodas & Plásticos', vol: '500 ml', price: 36.90, badge: 'Alta performance', img: 'assets/cat-lavagem.svg', desc: 'Remove sujeira encrostada de pneus e borrachas, devolvendo o aspecto fosco original antes do pretinho.' },
  { id: 'snowfoam-1500', name: 'Shampoo Pré-Lavagem Snow Foam', cat: 'lavagem', catLabel: 'Lavagem', vol: '1,5 L', price: 58.90, badge: 'Rendimento Pro', img: 'assets/cat-lavagem.svg', desc: 'Espuma densa para pré-lavagem que solta areia, sal e maresia antes da esfregação segura.' },
  { id: 'blend-500', name: 'Cera Líquida Blend Carnaúba + Sílica', cat: 'protecao', catLabel: 'Proteção & Brilho', vol: '500 ml', price: 69.90, badge: 'Destaque SFS', img: 'assets/cat-polimento.svg', desc: 'Combina brilho quente da carnaúba tipo 1 com proteção hidrofóbica de SiO2 contra sol e maresia.' },
  { id: 'sio2pro-500', name: 'Selante Cerâmico Spray SiO2-Pro', cat: 'protecao', catLabel: 'Proteção & Brilho', vol: '500 ml', price: 79.90, badge: 'Proteção Maresia', img: 'assets/cat-polimento.svg', desc: 'Manutenção e proteção cerâmica rápida com alta repelência à água e toque extremamente liso.' },
  { id: 'native-100', name: 'Cera em Pasta Carnaúba Native', cat: 'protecao', catLabel: 'Proteção & Brilho', vol: '100 ml', price: 89.90, badge: 'Showroom', img: 'assets/cat-polimento.svg', desc: 'Brilho profundo e proteção clássica de carnaúba brasileira pura para acabamento de exposição.' },
  { id: 'shiny-500', name: 'Selante Pretinho de Pneus Shiny', cat: 'rodas', catLabel: 'Rodas & Plásticos', vol: '500 ml', price: 39.90, badge: 'Longa duração', img: 'assets/cat-lavagem.svg', desc: 'Brilho molhado duradouro nos pneus, resistente à água e sem atrair poeira excessiva.' },
  { id: 'restaurax-400', name: 'Restaurador de Plásticos Restaurax', cat: 'rodas', catLabel: 'Rodas & Plásticos', vol: '400 ml', price: 42.90, badge: 'Proteção UV', img: 'assets/cat-polimento.svg', desc: 'Renova para-choques, frisos e churrasqueiras esbranquiçadas pelo sol com polímeros protetores.' },
  { id: 'izer-500', name: 'Descontaminante Ferroso para Rodas Izer', cat: 'rodas', catLabel: 'Rodas & Plásticos', vol: '500 ml', price: 48.90, badge: 'pH Neutro', img: 'assets/cat-lavagem.svg', desc: 'Dissolve fuligem de freio e oxidação ferrosa em rodas e pintura sem agredir o verniz.' },
  { id: 'sintra-500', name: 'Higienizador Interno Bactericida Sintra Fast', cat: 'interior', catLabel: 'Interior & Couro', vol: '500 ml', price: 32.90, badge: 'Uso Interno', img: 'assets/cat-interior.svg', desc: 'Flotador universal de pH balanceado para painéis, laterais de porta, bancos e carpetes.' },
  { id: 'hidracouro-500', name: 'Hidratante de Bancos de Couro Hidracouro', cat: 'interior', catLabel: 'Interior & Couro', vol: '500 ml', price: 44.90, badge: 'Toque Seco', img: 'assets/cat-interior.svg', desc: 'Hidrata e protege bancos de couro contra ressecamento e rachaduras sem deixar engordurado.' },
  { id: 'kit-completo', name: 'Kit Lavagem Segura (Shampoo + Luva + Toalha + Pincel)', cat: 'kits', catLabel: 'Kits & Acessórios', vol: '4 itens', price: 129.90, badge: 'Melhor custo', img: 'assets/hero-detailing.svg', desc: 'Combo pronto para lavar o carro em casa sem riscar: shampoo neutro, luva de microfibra, toalha 600gsm e pincel.' }
];

const fmtBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Rastreamento de conversão (pronto para GA4 / Google Ads)
function trackEvent(eventName, detail = {}) {
  try {
    if (typeof window.gtag === 'function') window.gtag('event', eventName, detail);
    if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: eventName, ...detail });
  } catch (_) {}
}

// Estado do Carrinho
let cart = [];
try {
  const savedCart = JSON.parse(localStorage.getItem('rw_cart_v1') || '[]');
  if (Array.isArray(savedCart)) cart = savedCart;
} catch (_) {}

function saveCart() {
  try { localStorage.setItem('rw_cart_v1', JSON.stringify(cart)); } catch (_) {}
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2600);
}

function addToCart(productId, qty = 1, openDrawerAfter = false) {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const existing = cart.find((c) => c.id === productId);
  if (existing) existing.qty += qty;
  else cart.push({ id: prod.id, name: prod.name, price: prod.price, vol: prod.vol, qty });
  saveCart();
  renderCart();
  trackEvent('add_to_cart', { item_id: prod.id, item_name: prod.name, value: prod.price * qty });
  showToast(`Adicionado: ${prod.name}`);
  if (openDrawerAfter) openCart();
}

function updateQty(productId, delta) {
  const item = cart.find((c) => c.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((c) => c.id !== productId);
  saveCart();
  renderCart();
}

// Renderização do Catálogo
let currentCat = 'todos';
let currentSearch = '';
let currentSort = 'featured';

function renderCatalog() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  let list = PRODUCTS.filter((p) => {
    const okCat = currentCat === 'todos' || p.cat === currentCat;
    const q = currentSearch.trim().toLowerCase();
    const okSearch = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.catLabel.toLowerCase().includes(q);
    return okCat && okSearch;
  });
  if (currentSort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (currentSort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);

  if (!list.length) {
    grid.innerHTML = '<div class="card-surface" style="grid-column:1/-1;text-align:center;">Nenhum produto encontrado para essa busca. Tente outro termo ou categoria.</div>';
    return;
  }

  grid.innerHTML = list.map((p) => `
    <article class="product-card">
      <div class="product-thumb">
        <img src="${p.img}" alt="${p.name}" width="800" height="600" loading="lazy">
        <div class="product-thumb-scrim"></div>
        <span class="product-badge">${p.badge}</span>
        <span class="product-vol">${p.vol}</span>
      </div>
      <div class="product-body">
        <span class="product-cat">${p.catLabel}</span>
        <h3 class="product-title">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-foot">
          <div class="product-price">${fmtBRL(p.price)}<small>Ref. ilustrativa</small></div>
          <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">+ Carrinho</button>
        </div>
      </div>
    </article>
  `).join('');
}

// Renderização do Carrinho
function renderCart() {
  const badge = document.getElementById('cartCountBadge');
  const sub = document.getElementById('cartItemsSub');
  const list = document.getElementById('cartItemsList');
  const totalEl = document.getElementById('cartTotalValue');
  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);
  const totalVal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);

  if (badge) badge.textContent = String(totalItems);
  if (sub) sub.textContent = `${totalItems} ${totalItems === 1 ? 'item selecionado' : 'itens selecionados'}`;
  if (totalEl) totalEl.textContent = fmtBRL(totalVal);

  if (!list) return;
  if (!cart.length) {
    list.innerHTML = '<div class="cart-empty"><p>Seu carrinho está vazio.</p><p class="muted-note">Adicione produtos do catálogo ou monte um kit inteligente para enviar seu pedido pelo WhatsApp.</p></div>';
    return;
  }

  list.innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <span>${item.vol} · ${fmtBRL(item.price)}</span>
      </div>
      <div class="qty-ctrl">
        <button type="button" data-qty="${item.id}" data-delta="-1" aria-label="Diminuir quantidade">−</button>
        <span>${item.qty}</span>
        <button type="button" data-qty="${item.id}" data-delta="1" aria-label="Aumentar quantidade">+</button>
      </div>
    </div>
  `).join('');
}

function openCart() {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  if (drawer) { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }
  if (backdrop) backdrop.hidden = false;
}

function closeCart() {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  if (drawer) { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
  if (backdrop) backdrop.hidden = true;
}

function buildOrderPayload() {
  const name = (document.getElementById('custName')?.value || '').trim() || 'Cliente do Site';
  const delivery = document.getElementById('custDelivery')?.value || 'Retirada na loja (Rocio Pequeno)';
  const payment = document.getElementById('custPayment')?.value || 'Pix';
  const address = (document.getElementById('custAddress')?.value || '').trim();
  const destRadio = document.querySelector('input[name="waDest"]:checked');
  const destKey = destRadio ? destRadio.value : 'dono';
  const phone = destKey === 'loja' ? WHATSAPP_LOJA : WHATSAPP_DONO;
  const total = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const id = 'RW-' + String(Math.floor(1000 + Math.random() * 9000));

  const order = {
    id,
    createdAt: new Date().toISOString(),
    source: 'Loja Virtual (Site)',
    customerName: name,
    deliveryMode: delivery,
    address: address || (delivery.includes('Retirada') ? 'Retirada na loja · R. Alm. Barroso, 1186' : 'A combinar no WhatsApp'),
    paymentMethod: payment,
    destination: destKey === 'loja' ? 'WhatsApp da Loja' : 'WhatsApp do Dono',
    destinationPhone: phone,
    status: 'novo',
    items: cart.map((i) => ({ id: i.id, name: i.name, vol: i.vol, qty: i.qty, unitPrice: i.price })),
    total: Number(total.toFixed(2)),
    isSample: false
  };

  const lines = [
    `*Novo Pedido ${order.id} — RW Produtos Automotivos*`,
    `Cliente: ${order.customerName}`,
    `Recebimento: ${order.deliveryMode}`,
    address ? `Endereço/Bairro: ${address}` : null,
    `Pagamento previsto: ${order.paymentMethod}`,
    '',
    '*Itens do pedido:*',
    ...order.items.map((i) => `• ${i.qty}x ${i.name} (${i.vol}) — ${fmtBRL(i.unitPrice * i.qty)}`),
    '',
    `*Total estimado:* ${fmtBRL(order.total)}`,
    '_Pedido montado na loja online (valores sujeitos a confirmação de estoque)._'
  ].filter(Boolean);

  return { order, text: lines.join('\n'), phone };
}

function syncOrderToCockpit(order) {
  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const list = Array.isArray(existing) ? existing : [];
    list.unshift(order);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list.slice(0, 100)));
  } catch (_) {}
}

// INTERAÇÃO 2: Montador de Kit
const kitState = { vehicle: 'hatch', goal: 'maresia', level: 'hobby' };
const KIT_RECIPES = {
  maresia: { title: 'Kit Blindagem Pós-Praia & Maresia (SFS)', ids: ['snowfoam-1500', 'vfloc-500', 'sio2pro-500', 'restaurax-400'], time: '45 min', washes: '25 a 40 lavagens', tip: 'Ideal para quem roda perto do mar em São Francisco do Sul: remove salinidade sem riscar e cria barreira hidrofóbica.' },
  diaadia: { title: 'Kit Lavagem Segura Semanal', ids: ['kit-completo', 'shiny-500', 'blend-500'], time: '35 min', washes: '30+ lavagens', tip: 'Praticidade total para manter o veículo sempre limpo, protegido e com pneus revitalizados.' },
  showroom: { title: 'Kit Brilho Espelhado Showroom', ids: ['vfloc-500', 'izer-500', 'native-100', 'blend-500'], time: '70 min', washes: '20+ aplicações', tip: 'Descontaminação ferrosa + dupla camada de brilho intenso com carnaúba e sílica.' },
  interior: { title: 'Kit Higienização Interna & Couro', ids: ['sintra-500', 'hidracouro-500', 'restaurax-400'], time: '40 min', washes: '15+ higienizações', tip: 'Elimina sujeira invisível e odores do painel e bancos, devolvendo acabamento acetinado de fábrica.' }
};

function renderKitBuilder() {
  const box = document.getElementById('kitResult');
  if (!box) return;
  const recipe = KIT_RECIPES[kitState.goal];
  const mult = kitState.level === 'pro' || kitState.vehicle === 'frota' ? 2 : 1;
  const items = recipe.ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
  const total = items.reduce((s, p) => s + p.price * mult, 0);
  const estPerWash = total / (kitState.level === 'pro' ? 50 : 25);

  box.innerHTML = `
    <span class="mono-tag">RECOMENDAÇÃO PERSONALIZADA · ESTIMATIVA</span>
    <h3>${recipe.title}</h3>
    <p class="muted-note">${recipe.tip}</p>
    <ul class="kit-items-list">
      ${items.map((p) => `<li><span>${mult}x ${p.name} <small class="muted-note">(${p.vol})</small></span><strong class="mono-inline">${fmtBRL(p.price * mult)}</strong></li>`).join('')}
    </ul>
    <div class="kit-metrics">
      <div class="metric-box"><span>Total estimado</span><strong>${fmtBRL(total)}</strong></div>
      <div class="metric-box"><span>Tempo médio</span><strong>${recipe.time}</strong></div>
      <div class="metric-box"><span>Custo/uso (est.)</span><strong>${fmtBRL(estPerWash)}</strong></div>
    </div>
    <div class="builder-actions">
      <button type="button" class="btn btn-primary" id="addKitToCartBtn" data-track="kit_add_cart">Adicionar Kit ao Carrinho</button>
      <a href="#" id="sendKitWaBtn" class="btn btn-ghost" data-track="kit_send_wa">Consultar Kit no WhatsApp</a>
    </div>
  `;

  document.getElementById('addKitToCartBtn')?.addEventListener('click', () => {
    items.forEach((p) => addToCart(p.id, mult, false));
    openCart();
  });
  document.getElementById('sendKitWaBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    const msg = `Olá! Montei o *${recipe.title}* no site da RW Produtos Automotivos (${items.map((p) => mult + 'x ' + p.name).join(', ')}). Total estimado: ${fmtBRL(total)}. Pode confirmar disponibilidade?`;
    window.open(`https://wa.me/${WHATSAPP_DONO}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
}

// INTERAÇÃO 3: Calculadora de Diluição
const DIL_PRESETS = {
  vfloc: { ratio: 400, bottleMl: 500, price: 34.90, label: 'Shampoo Neutro Concentrado (500 ml)' },
  snowfoam: { ratio: 20, bottleMl: 1500, price: 58.90, label: 'Pré-Lavagem Snow Foam (1,5 L)' },
  sintra: { ratio: 15, bottleMl: 500, price: 32.90, label: 'APC Higienizador Interno (500 ml)' },
  delet: { ratio: 5, bottleMl: 500, price: 36.90, label: 'Desengraxante / Limpador (500 ml)' }
};
let dilVolumeMl = 10000;

function renderDilution() {
  const prodKey = document.getElementById('dilProduct')?.value || 'vfloc';
  const ratio = Number(document.getElementById('dilRatio')?.value || 400);
  const ratioLabel = document.getElementById('dilRatioLabel');
  const out = document.getElementById('dilutionOutput');
  if (ratioLabel) ratioLabel.textContent = `1:${ratio}`;
  if (!out) return;

  const preset = DIL_PRESETS[prodKey];
  const prodMl = dilVolumeMl / (ratio + 1);
  const waterMl = dilVolumeMl - prodMl;
  const usesPerBottle = Math.max(1, Math.floor(preset.bottleMl / prodMl));
  const costPerUse = preset.price / usesPerBottle;

  out.innerHTML = `
    <span class="mono-tag">DOSAGEM EXATA · ESTIMATIVA TÉCNICA</span>
    <h3>${preset.label}</h3>
    <p class="muted-note">Para preparar <strong>${dilVolumeMl >= 1000 ? (dilVolumeMl / 1000) + ' L' : dilVolumeMl + ' ml'}</strong> na proporção <strong>1:${ratio}</strong>:</p>
    <div class="dilution-big">
      <div class="dil-kpi"><span>Produto concentrado</span><strong>${prodMl < 10 ? prodMl.toFixed(1) : Math.round(prodMl)} ml</strong></div>
      <div class="dil-kpi water"><span>Água limpa</span><strong>${waterMl >= 1000 ? (waterMl / 1000).toFixed(2) + ' L' : Math.round(waterMl) + ' ml'}</strong></div>
    </div>
    <div class="kit-metrics">
      <div class="metric-box"><span>Rendimento do frasco</span><strong>~${usesPerBottle}x</strong></div>
      <div class="metric-box"><span>Custo por preparo</span><strong>${fmtBRL(costPerUse)}</strong></div>
      <div class="metric-box"><span>Frasco base</span><strong>${preset.bottleMl} ml</strong></div>
    </div>
    <p class="muted-note" style="margin:0;">Cálculo orientativo para evitar desperdício de produto. Consulte sempre o rótulo do fabricante.</p>
  `;
}

// INTERAÇÃO 4: Diagnóstico de Pintura + Receita
const SYMPTOM_MAP = {
  verniz: { id: 'sio2pro-500', step: 'Proteger o verniz com Selante Cerâmico SiO2-Pro' },
  plastico: { id: 'restaurax-400', step: 'Revitalizar plásticos externos com Restaurax' },
  pneu: { id: 'shiny-500', step: 'Dar brilho e proteção aos pneus com Shiny' },
  interno: { id: 'sintra-500', step: 'Higienizar painel e bancos com Sintra Fast' },
  rodas: { id: 'izer-500', step: 'Remover fuligem de freio com Izer Descontaminante' }
};

function renderDiagnosis() {
  const checked = Array.from(document.querySelectorAll('#symptomList input:checked')).map((el) => el.value);
  const out = document.getElementById('diagRecipe');
  if (!out) return;
  if (!checked.length) {
    out.innerHTML = '<p class="muted-note">Marque ao menos um sinal acima para montar sua receita de cuidados.</p>';
    return;
  }
  const recs = checked.map((k) => SYMPTOM_MAP[k]).filter(Boolean);
  const prods = recs.map((r) => PRODUCTS.find((p) => p.id === r.id)).filter(Boolean);
  const total = prods.reduce((s, p) => s + p.price, 0);

  out.innerHTML = `
    <span class="mono-tag">RECEITA SUGERIDA (${prods.length} ${prods.length === 1 ? 'ITEM' : 'ITENS'})</span>
    <ul class="kit-items-list">
      ${recs.map((r) => {
        const p = PRODUCTS.find((x) => x.id === r.id);
        return `<li><span>${r.step}</span><strong class="mono-inline">${fmtBRL(p.price)}</strong></li>`;
      }).join('')}
    </ul>
    <div class="builder-actions">
      <button type="button" class="btn btn-primary btn-sm" id="addDiagCartBtn" data-track="diag_add_cart">Adicionar Receita ao Carrinho (${fmtBRL(total)})</button>
    </div>
  `;

  document.getElementById('addDiagCartBtn')?.addEventListener('click', () => {
    prods.forEach((p) => addToCart(p.id, 1, false));
    openCart();
  });
}

// Canvas sutil de gotas hidrofóbicas (60fps leve + respeita reduced-motion)
function initHydroCanvas() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('hydroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0;
  const drops = Array.from({ length: 22 }, () => ({
    x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.8, vy: 0.00018 + Math.random() * 0.00032, a: 0.08 + Math.random() * 0.14
  }));
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const d of drops) {
      d.y += d.vy;
      if (d.y > 1.04) { d.y = -0.04; d.x = Math.random(); }
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 246, 255, ${d.a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  // Links de WhatsApp da loja (botão flutuante e contato)
  const lojaWaUrl = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent('Olá! Vim pelo site da RW Produtos Automotivos e gostaria de tirar uma dúvida.')}`;
  const contactWa = document.getElementById('contactWaLoja');
  const floatWa = document.getElementById('floatingWaBtn');
  if (contactWa) { contactWa.href = lojaWaUrl; contactWa.target = '_blank'; contactWa.rel = 'noopener noreferrer'; }
  if (floatWa) { floatWa.href = lojaWaUrl; floatWa.target = '_blank'; floatWa.rel = 'noopener noreferrer'; }

  // Mobile menu
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  menuBtn?.addEventListener('click', () => {
    const isHidden = mobileNav.hidden;
    mobileNav.hidden = !isHidden;
    menuBtn.setAttribute('aria-expanded', String(isHidden));
  });
  mobileNav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { mobileNav.hidden = true; menuBtn?.setAttribute('aria-expanded', 'false'); }));

  // Catálogo & filtros
  renderCatalog();
  renderCart();

  document.getElementById('productGrid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (btn) addToCart(btn.getAttribute('data-add'), 1, false);
  });

  document.getElementById('categoryPills')?.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    currentCat = pill.getAttribute('data-cat');
    document.querySelectorAll('#categoryPills .pill').forEach((p) => { p.classList.remove('active'); p.setAttribute('aria-selected', 'false'); });
    pill.classList.add('active');
    pill.setAttribute('aria-selected', 'true');
    renderCatalog();
  });

  document.querySelectorAll('[data-filter-cat]').forEach((card) => {
    card.addEventListener('click', () => {
      const targetCat = card.getAttribute('data-filter-cat');
      const pill = document.querySelector(`#categoryPills .pill[data-cat="${targetCat}"]`);
      if (pill) pill.click();
      document.getElementById('loja')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.getElementById('catalogSearch')?.addEventListener('input', (e) => { currentSearch = e.target.value; renderCatalog(); });
  document.getElementById('catalogSort')?.addEventListener('change', (e) => { currentSort = e.target.value; renderCatalog(); });

  // Carrinho Drawer
  document.getElementById('openCartBtn')?.addEventListener('click', openCart);
  document.getElementById('closeCartBtn')?.addEventListener('click', closeCart);
  document.getElementById('cartBackdrop')?.addEventListener('click', closeCart);
  document.getElementById('cartItemsList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qty]');
    if (btn) updateQty(btn.getAttribute('data-qty'), Number(btn.getAttribute('data-delta')));
  });
  document.getElementById('custDelivery')?.addEventListener('change', (e) => {
    const row = document.getElementById('addressRow');
    if (row) row.hidden = !e.target.value.includes('Entrega');
  });

  document.getElementById('sendOrderWaBtn')?.addEventListener('click', () => {
    if (!cart.length) { showToast('Adicione pelo menos 1 produto ao carrinho.'); return; }
    const { order, text, phone } = buildOrderPayload();
    syncOrderToCockpit(order);
    trackEvent('begin_checkout', { transaction_id: order.id, value: order.total, destination: order.destination });
    const fb = document.getElementById('orderFeedback');
    if (fb) fb.textContent = `Pedido ${order.id} registrado no Cockpit! Abrindo WhatsApp...`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  document.getElementById('copyOrderJsonBtn')?.addEventListener('click', async () => {
    if (!cart.length) { showToast('Seu carrinho está vazio.'); return; }
    const { order } = buildOrderPayload();
    syncOrderToCockpit(order);
    const json = JSON.stringify(order);
    try {
      await navigator.clipboard.writeText(json);
      showToast(`Pedido ${order.id} copiado e sincronizado com o Cockpit!`);
    } catch (_) {
      showToast(`Pedido ${order.id} sincronizado com o Cockpit!`);
    }
  });

  // Montador de Kit
  const bindGroup = (id, key) => {
    document.getElementById(id)?.addEventListener('click', (e) => {
      const btn = e.target.closest('.choice-btn');
      if (!btn) return;
      document.querySelectorAll(`#${id} .choice-btn`).forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      kitState[key] = btn.getAttribute('data-val');
      renderKitBuilder();
    });
  };
  bindGroup('kitVehicle', 'vehicle');
  bindGroup('kitGoal', 'goal');
  bindGroup('kitLevel', 'level');
  renderKitBuilder();

  // Calculadora de Diluição
  document.getElementById('dilProduct')?.addEventListener('change', (e) => {
    const preset = DIL_PRESETS[e.target.value];
    const slider = document.getElementById('dilRatio');
    if (preset && slider) slider.value = String(preset.ratio);
    renderDilution();
  });
  document.getElementById('dilRatio')?.addEventListener('input', renderDilution);
  document.getElementById('dilVolumeBtns')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.choice-btn');
    if (!btn) return;
    document.querySelectorAll('#dilVolumeBtns .choice-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    dilVolumeMl = Number(btn.getAttribute('data-ml'));
    renderDilution();
  });
  renderDilution();

  // Diagnóstico + Antes/Depois
  const range = document.getElementById('compareRange');
  const beforeWrap = document.getElementById('compareBeforeWrap');
  const divider = document.getElementById('compareDivider');
  range?.addEventListener('input', () => {
    const v = range.value + '%';
    if (beforeWrap) beforeWrap.style.width = v;
    if (divider) divider.style.left = v;
  });
  document.getElementById('symptomList')?.addEventListener('change', renderDiagnosis);
  renderDiagnosis();

  // Modal Termos
  const modal = document.getElementById('termsModal');
  document.getElementById('openTermsBtn')?.addEventListener('click', () => { if (modal) modal.hidden = false; });
  document.getElementById('closeTermsBtn')?.addEventListener('click', () => { if (modal) modal.hidden = true; });
  document.getElementById('okTermsBtn')?.addEventListener('click', () => { if (modal) modal.hidden = true; });
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

  // Tracking global por data-track
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-track]');
    if (el) trackEvent(el.getAttribute('data-track'));
  });

  initHydroCanvas();
});
