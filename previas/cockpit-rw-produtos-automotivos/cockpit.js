// ============================================================================
// CONSTANTES DE WHATSAPP — EDITE APENAS AQUI SE PRECISAR ALTERAR OS NÚMEROS
// ============================================================================
const WHATSAPP_DONO = '5547988756179'; // WhatsApp principal do dono
const WHATSAPP_LOJA = '5547988881888'; // WhatsApp público da loja (Google Business Profile)
const ORDERS_STORAGE_KEY = 'rw_cockpit_orders_v1';
const STOCK_STORAGE_KEY = 'rw_cockpit_stock_v1';
const PIN_SHA256 = 'fe5bb62a25ae9ff1796879218af246633f0663560a309c55cbffe36dfe5d93db';
const AUTH_SESSION_KEY = 'rw_cockpit_auth_ok_v1';

const STATUS_FLOW = ['novo', 'separando', 'pronto', 'saiu_entrega', 'entregue'];
const STATUS_LABEL = {
  novo: 'Novo',
  separando: 'Separando',
  pronto: 'Pronto',
  saiu_entrega: 'Saiu p/ Entrega',
  entregue: 'Entregue'
};

const DEFAULT_STOCK = [
  { id: 'vfloc-500', name: 'Shampoo Neutro V-Floc (500ml)', qty: 14, min: 6, price: 34.90 },
  { id: 'delet-500', name: 'Limpador Pneus Delet (500ml)', qty: 4, min: 5, price: 36.90 },
  { id: 'snowfoam-1500', name: 'Pré-Lavagem Snow Foam (1,5L)', qty: 8, min: 4, price: 58.90 },
  { id: 'blend-500', name: 'Cera Líquida Blend SiO2 (500ml)', qty: 3, min: 5, price: 69.90 },
  { id: 'sio2pro-500', name: 'Selante Cerâmico SiO2-Pro (500ml)', qty: 9, min: 4, price: 79.90 },
  { id: 'native-100', name: 'Cera em Pasta Native (100ml)', qty: 6, min: 3, price: 89.90 },
  { id: 'shiny-500', name: 'Pretinho de Pneus Shiny (500ml)', qty: 11, min: 5, price: 39.90 },
  { id: 'restaurax-400', name: 'Restaurador Restaurax (400ml)', qty: 2, min: 4, price: 42.90 },
  { id: 'izer-500', name: 'Descontaminante Izer (500ml)', qty: 7, min: 4, price: 48.90 },
  { id: 'sintra-500', name: 'Higienizador Sintra Fast (500ml)', qty: 12, min: 5, price: 32.90 },
  { id: 'hidracouro-500', name: 'Hidratante Hidracouro (500ml)', qty: 5, min: 3, price: 44.90 },
  { id: 'kit-completo', name: 'Kit Lavagem Segura (4 itens)', qty: 4, min: 3, price: 129.90 }
];

const SAMPLE_ORDERS = [
  { id: 'RW-1041', createdAt: new Date(Date.now() - 18 * 60000).toISOString(), source: 'Loja Virtual (Exemplo)', customerName: 'Marcos Oliveira', deliveryMode: 'Retirada na loja (Rocio Pequeno)', address: 'Retirada na loja · R. Alm. Barroso, 1186', paymentMethod: 'Pix', destination: 'WhatsApp do Dono', status: 'novo', items: [{ id: 'vfloc-500', name: 'Shampoo Neutro V-Floc', vol: '500 ml', qty: 1, unitPrice: 34.90 }, { id: 'blend-500', name: 'Cera Líquida Blend SiO2', vol: '500 ml', qty: 1, unitPrice: 69.90 }], total: 104.80, isSample: true },
  { id: 'RW-1040', createdAt: new Date(Date.now() - 55 * 60000).toISOString(), source: 'WhatsApp (Exemplo)', customerName: 'Lavação Ilha Brilho', deliveryMode: 'Entrega em São Francisco do Sul', address: 'Centro · Av. Dr. Nereu Ramos (14h–16h)', paymentMethod: 'Pix', destination: 'WhatsApp da Loja', status: 'separando', items: [{ id: 'snowfoam-1500', name: 'Pré-Lavagem Snow Foam', vol: '1,5 L', qty: 2, unitPrice: 58.90 }, { id: 'sintra-500', name: 'Higienizador Sintra Fast', vol: '500 ml', qty: 2, unitPrice: 32.90 }], total: 183.60, isSample: true },
  { id: 'RW-1039', createdAt: new Date(Date.now() - 110 * 60000).toISOString(), source: 'Loja Virtual (Exemplo)', customerName: 'Fernanda Costa', deliveryMode: 'Retirada na loja (Rocio Pequeno)', address: 'Retirada na loja · R. Alm. Barroso, 1186', paymentMethod: 'Cartão', destination: 'WhatsApp do Dono', status: 'pronto', items: [{ id: 'kit-completo', name: 'Kit Lavagem Segura', vol: '4 itens', qty: 1, unitPrice: 129.90 }], total: 129.90, isSample: true },
  { id: 'RW-1038', createdAt: new Date(Date.now() - 190 * 60000).toISOString(), source: 'Balcão (Exemplo)', customerName: 'Diego Santana', deliveryMode: 'Entrega em São Francisco do Sul', address: 'Enseada · Rua das Gaivotas', paymentMethod: 'Dinheiro', destination: 'WhatsApp da Loja', status: 'entregue', items: [{ id: 'sio2pro-500', name: 'Selante Cerâmico SiO2-Pro', vol: '500 ml', qty: 1, unitPrice: 79.90 }, { id: 'shiny-500', name: 'Pretinho Shiny', vol: '500 ml', qty: 1, unitPrice: 39.90 }], total: 119.80, isSample: true }
];

const fmtBRL = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

let showSamples = true;
let statusFilter = 'todos';
let orderSearchQuery = '';
let stock = [];
let realOrders = [];

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STOCK_STORAGE_KEY) || 'null');
    stock = Array.isArray(s) && s.length ? s : structuredClone(DEFAULT_STOCK);
  } catch (_) { stock = structuredClone(DEFAULT_STOCK); }

  try {
    const o = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    realOrders = Array.isArray(o) ? o : [];
  } catch (_) { realOrders = []; }
}

function saveStock() {
  try { localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(stock)); } catch (_) {}
}
function saveOrders() {
  try { localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(realOrders)); } catch (_) {}
}

function getAllOrders() {
  const sampleIds = new Set(realOrders.map((o) => o.id));
  const samples = showSamples ? SAMPLE_ORDERS.filter((s) => !sampleIds.has(s.id)) : [];
  return [...realOrders, ...samples];
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { t.hidden = true; }, 2500);
}

// SHA-256 helper for PIN gate
async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function buildStatusWaMessage(order) {
  const map = {
    novo: `Olá, ${order.customerName}! Recebemos seu pedido *${order.id}* na RW Produtos Automotivos (${fmtBRL(order.total)}). Já vamos iniciar a separação!`,
    separando: `Olá, ${order.customerName}! Seu pedido *${order.id}* está em separação na RW Produtos Automotivos. Assim que estiver pronto avisamos aqui.`,
    pronto: `Olá, ${order.customerName}! Seu pedido *${order.id}* (${fmtBRL(order.total)}) já está PRONTO para retirada na R. Alm. Barroso, 1186 (Rocio Pequeno · junto ao Mercado Assis Mira).`,
    saiu_entrega: `Olá, ${order.customerName}! Seu pedido *${order.id}* saiu para entrega em São Francisco do Sul (${order.address}).`,
    entregue: `Olá, ${order.customerName}! Obrigado por comprar na RW Produtos Automotivos (pedido *${order.id}*). Se curtiu o atendimento, sua avaliação no Google ajuda muito nossa loja!`
  };
  return map[order.status] || map.novo;
}

function advanceOrderStatus(orderId) {
  let target = realOrders.find((o) => o.id === orderId);
  if (!target) {
    const sample = SAMPLE_ORDERS.find((s) => s.id === orderId);
    if (!sample) return;
    target = structuredClone(sample);
    realOrders.unshift(target);
  }
  const idx = STATUS_FLOW.indexOf(target.status);
  const next = STATUS_FLOW[Math.min(STATUS_FLOW.length - 1, idx + 1)];
  target.status = next;
  if (next === 'separando' && !target._stockDeducted) {
    (target.items || []).forEach((it) => {
      const sk = stock.find((s) => s.id === it.id);
      if (sk) sk.qty = Math.max(0, sk.qty - (it.qty || 1));
    });
    target._stockDeducted = true;
    saveStock();
  }
  saveOrders();
  renderAll();
  showToast(`Pedido ${target.id} movido para: ${STATUS_LABEL[next]}`);
}

function renderAll() {
  const orders = getAllOrders();
  const openOrders = orders.filter((o) => o.status !== 'entregue');
  const lowStock = stock.filter((s) => s.qty <= s.min);
  const revenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const avgTicket = orders.length ? revenue / orders.length : 0;

  document.getElementById('navOpenOrders').textContent = String(openOrders.length);
  document.getElementById('navLowStock').textContent = String(lowStock.length);

  // KPIs Resumo
  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-card"><span>Faturamento do Dia</span><strong>${fmtBRL(revenue)}</strong><small>${orders.length} pedidos na fila</small></div>
    <div class="kpi-card"><span>Ticket Médio</span><strong>${fmtBRL(avgTicket)}</strong><small>Base: pedidos ativos + entregues</small></div>
    <div class="kpi-card"><span>Pedidos em Aberto</span><strong>${openOrders.length}</strong><small>${orders.filter((o) => o.status === 'novo').length} aguardando separação</small></div>
    <div class="kpi-card"><span>Estoque Crítico</span><strong style="color:${lowStock.length ? '#FCA5A5' : '#86EFAC'}">${lowStock.length}</strong><small>SKUs no mínimo ou abaixo</small></div>
  `;

  // Alertas Inteligentes
  const alerts = [];
  orders.filter((o) => o.status === 'novo').forEach((o) => {
    alerts.push({ cls: '', text: `Pedido ${o.id} (${o.customerName}) aguardando separação (${fmtBRL(o.total)}).`, action: `data-advance="${o.id}"`, btn: 'Iniciar separação' });
  });
  lowStock.forEach((s) => {
    alerts.push({ cls: 'crit', text: `Estoque baixo: ${s.name} — saldo ${s.qty} (mínimo ${s.min}).`, action: 'data-goto="estoque"', btn: 'Ver estoque' });
  });
  if (!alerts.length) alerts.push({ cls: 'ok', text: 'Operação em dia! Nenhum pedido parado e estoque acima do mínimo.', action: '', btn: '' });

  document.getElementById('alertsList').innerHTML = alerts.slice(0, 6).map((a) => `
    <div class="alert-item ${a.cls}">
      <span>${a.text}</span>
      ${a.btn ? `<button type="button" class="btn btn-ghost btn-xs" ${a.action}>${a.btn}</button>` : ''}
    </div>
  `).join('');

  // Barras de Status
  const maxSt = Math.max(1, ...STATUS_FLOW.map((st) => orders.filter((o) => o.status === st).length));
  document.getElementById('statusBars').innerHTML = STATUS_FLOW.map((st) => {
    const c = orders.filter((o) => o.status === st).length;
    const pct = Math.round((c / maxSt) * 100);
    return `<div class="bar-row"><div class="bar-top"><span>${STATUS_LABEL[st]}</span><strong>${c}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
  }).join('');

  // Fila de Pedidos
  const filtered = orders.filter((o) => {
    const okSt = statusFilter === 'todos' || o.status === statusFilter;
    const q = orderSearchQuery.trim().toLowerCase();
    const okQ = !q || o.id.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q);
    return okSt && okQ;
  });

  document.getElementById('ordersList').innerHTML = filtered.length ? filtered.map((o) => {
    const nextIdx = STATUS_FLOW.indexOf(o.status) + 1;
    const nextLabel = nextIdx < STATUS_FLOW.length ? STATUS_LABEL[STATUS_FLOW[nextIdx]] : null;
    const waText = encodeURIComponent(buildStatusWaMessage(o));
    const waPhone = o.destinationPhone || WHATSAPP_DONO;
    return `
      <article class="order-card">
        <div class="order-top">
          <div>
            <span class="order-id">${o.id}</span> ${o.isSample ? '<span class="badge-sample">EXEMPLO</span>' : '<span class="badge-sample" style="background:rgba(34,197,94,.18);color:#86EFAC">REAL</span>'}
            <div style="font-weight:700;margin-top:.15rem;">${o.customerName}</div>
          </div>
          <span class="status-chip st-${o.status}">${STATUS_LABEL[o.status]}</span>
        </div>
        <ul class="order-items">
          ${(o.items || []).map((i) => `<li>${i.qty}x ${i.name} — ${fmtBRL((i.unitPrice || 0) * i.qty)}</li>`).join('')}
        </ul>
        <div class="order-meta">
          <span><strong>Total:</strong> ${fmtBRL(o.total)} · ${o.paymentMethod || 'Pix'}</span>
          <span><strong>Recebimento:</strong> ${o.deliveryMode}</span>
          <span><strong>Local:</strong> ${o.address || '—'}</span>
        </div>
        <div class="order-foot">
          ${nextLabel ? `<button type="button" class="btn btn-primary btn-xs" data-advance="${o.id}">Avançar → ${nextLabel}</button>` : '<span class="muted-xs">Concluído ✓</span>'}
          <a href="https://wa.me/${waPhone}?text=${waText}" target="_blank" rel="noopener" class="btn btn-wa btn-xs">WhatsApp Status</a>
        </div>
      </article>
    `;
  }).join('') : '<div class="card">Nenhum pedido neste filtro.</div>';

  // Estoque
  document.getElementById('stockGrid').innerHTML = stock.map((s) => `
    <article class="stock-card ${s.qty <= s.min ? 'low' : ''}">
      <div style="display:flex;justify-content:space-between;gap:.5rem;">
        <strong>${s.name}</strong>
        <span class="status-chip ${s.qty <= s.min ? 'st-saiu_entrega' : 'st-entregue'}">${s.qty <= s.min ? 'Mínimo!' : 'OK'}</span>
      </div>
      <div class="muted-xs">Mínimo: ${s.min} un · Ref.: ${fmtBRL(s.price)}</div>
      <div class="stock-qty">
        <strong>${s.qty} un</strong>
        <div class="stock-btns">
          <button type="button" data-stock="${s.id}" data-d="-1">−1</button>
          <button type="button" data-stock="${s.id}" data-d="1">+1</button>
          <button type="button" data-stock="${s.id}" data-d="5">+5</button>
        </div>
      </div>
    </article>
  `).join('');

  // Logística
  const deliveries = orders.filter((o) => (o.deliveryMode || '').includes('Entrega'));
  const pickups = orders.filter((o) => !(o.deliveryMode || '').includes('Entrega'));
  document.getElementById('deliveryList').innerHTML = deliveries.length ? deliveries.map((o) => `
    <div class="alert-item">
      <div><strong>${o.id} · ${o.customerName}</strong><div class="muted-xs">${o.address} · ${STATUS_LABEL[o.status]}</div></div>
      <a class="btn btn-ghost btn-xs" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address + ' São Francisco do Sul SC')}">Mapa</a>
    </div>
  `).join('') : '<p class="muted-xs">Nenhuma entrega cadastrada.</p>';

  document.getElementById('pickupList').innerHTML = pickups.length ? pickups.map((o) => `
    <div class="alert-item">
      <div><strong>${o.id} · ${o.customerName}</strong><div class="muted-xs">${fmtBRL(o.total)} · ${STATUS_LABEL[o.status]}</div></div>
      <a class="btn btn-wa btn-xs" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(buildStatusWaMessage(o))}">Avisar</a>
    </div>
  `).join('') : '<p class="muted-xs">Nenhuma retirada pendente.</p>';

  // Clientes consolidados
  const custMap = new Map();
  orders.forEach((o) => {
    const k = o.customerName || 'Cliente';
    const cur = custMap.get(k) || { name: k, count: 0, total: 0, sample: o.isSample };
    cur.count += 1; cur.total += Number(o.total || 0);
    custMap.set(k, cur);
  });
  document.getElementById('customersList').innerHTML = `
    <table><thead><tr><th>Cliente</th><th>Pedidos</th><th>Total Acumulado</th><th>Origem</th></tr></thead>
    <tbody>${Array.from(custMap.values()).map((c) => `<tr><td><strong>${c.name}</strong></td><td>${c.count}</td><td>${fmtBRL(c.total)}</td><td>${c.sample ? 'Exemplo' : 'Real'}</td></tr>`).join('')}</tbody></table>
  `;

  // Financeiro
  const deliveredRev = orders.filter((o) => o.status === 'entregue').reduce((s, o) => s + Number(o.total || 0), 0);
  const pipelineRev = revenue - deliveredRev;
  document.getElementById('finKpiGrid').innerHTML = `
    <div class="kpi-card"><span>Faturamento Total</span><strong>${fmtBRL(revenue)}</strong><small>Pedidos do dia</small></div>
    <div class="kpi-card"><span>Já Entregue</span><strong>${fmtBRL(deliveredRev)}</strong><small>Concluídos</small></div>
    <div class="kpi-card"><span>Em Andamento</span><strong>${fmtBRL(pipelineRev)}</strong><small>A receber na retirada/entrega</small></div>
    <div class="kpi-card"><span>Ticket Médio</span><strong>${fmtBRL(avgTicket)}</strong><small>Por pedido</small></div>
  `;

  const payTotals = {};
  orders.forEach((o) => { const p = o.paymentMethod || 'Pix'; payTotals[p] = (payTotals[p] || 0) + Number(o.total || 0); });
  const maxPay = Math.max(1, ...Object.values(payTotals));
  document.getElementById('paymentBreakdown').innerHTML = Object.entries(payTotals).map(([k, v]) => `
    <div class="bar-row"><div class="bar-top"><span>${k}</span><strong>${fmtBRL(v)}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${Math.round((v / maxPay) * 100)}%"></div></div></div>
  `).join('');
}

function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((c) => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function parseImportedOrder(raw) {
  const text = raw.trim();
  if (!text) return null;
  if (text.startsWith('{')) {
    const obj = JSON.parse(text);
    obj.isSample = false;
    obj.status = obj.status || 'novo';
    return obj;
  }
  const idMatch = text.match(/RW-\d{3,6}/);
  const nameMatch = text.match(/Cliente:\s*(.+)/i);
  const delMatch = text.match(/Recebimento:\s*(.+)/i);
  const payMatch = text.match(/Pagamento previsto:\s*(.+)/i);
  const totalMatch = text.match(/Total estimado:\*?\s*R\$\s*([\d.,]+)/i);
  const itemLines = text.split('\n').filter((l) => l.trim().startsWith('•'));
  const items = itemLines.map((l) => {
    const m = l.match(/•\s*(\d+)x\s*(.+?)\s*—/);
    return { id: 'import', name: m ? m[2].trim() : l.replace('•', '').trim(), qty: m ? Number(m[1]) : 1, unitPrice: 0 };
  });
  const totalNum = totalMatch ? Number(totalMatch[1].replace(/\./g, '').replace(',', '.')) : 0;
  return {
    id: idMatch ? idMatch[0] : 'RW-' + Math.floor(2000 + Math.random() * 7999),
    createdAt: new Date().toISOString(),
    source: 'Importado do WhatsApp',
    customerName: nameMatch ? nameMatch[1].trim() : 'Cliente WhatsApp',
    deliveryMode: delMatch ? delMatch[1].trim() : 'Retirada na loja',
    address: 'Importado via mensagem WhatsApp',
    paymentMethod: payMatch ? payMatch[1].trim() : 'Pix',
    destination: 'WhatsApp do Dono',
    status: 'novo',
    items: items.length ? items : [{ id: 'import', name: 'Itens conforme mensagem WhatsApp', qty: 1, unitPrice: totalNum }],
    total: totalNum,
    isSample: false
  };
}

function sendRestockToOwner() {
  const low = stock.filter((s) => s.qty <= s.min);
  const list = low.length ? low.map((s) => `• ${s.name}: saldo ${s.qty} (mínimo ${s.min})`).join('\n') : 'Todos os itens estão acima do estoque mínimo no momento.';
  const msg = `*Alerta de Estoque — Cockpit RW Produtos Automotivos*\n\nItens para reposição:\n${list}`;
  window.open(`https://wa.me/${WHATSAPP_DONO}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + tabName));
  document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === tabName));
}

function unlockApp() {
  document.getElementById('authGate').hidden = true;
  document.getElementById('appShell').hidden = false;
  loadState();
  renderAll();
}

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem(AUTH_SESSION_KEY) === '1') unlockApp();

  document.getElementById('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = (document.getElementById('pinInput')?.value || '').trim();
    const hash = await sha256Hex(val);
    if (hash === PIN_SHA256) {
      sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      unlockApp();
    } else {
      document.getElementById('authError').textContent = 'Chave incorreta. Verifique o arquivo da chave privada.';
    }
  });

  document.getElementById('lockBtn')?.addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    location.reload();
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  document.getElementById('orderStatusFilter')?.addEventListener('click', (e) => {
    const p = e.target.closest('.pill');
    if (!p) return;
    statusFilter = p.getAttribute('data-st');
    document.querySelectorAll('#orderStatusFilter .pill').forEach((x) => x.classList.remove('active'));
    p.classList.add('active');
    renderAll();
  });

  document.getElementById('orderSearch')?.addEventListener('input', (e) => { orderSearchQuery = e.target.value; renderAll(); });

  document.body.addEventListener('click', (e) => {
    const adv = e.target.closest('[data-advance]');
    if (adv) { advanceOrderStatus(adv.getAttribute('data-advance')); return; }
    const gt = e.target.closest('[data-goto]');
    if (gt) { switchTab(gt.getAttribute('data-goto')); return; }
    const stBtn = e.target.closest('[data-stock]');
    if (stBtn) {
      const sk = stock.find((s) => s.id === stBtn.getAttribute('data-stock'));
      if (sk) { sk.qty = Math.max(0, sk.qty + Number(stBtn.getAttribute('data-d'))); saveStock(); renderAll(); }
    }
  });

  document.getElementById('refreshSyncBtn')?.addEventListener('click', () => { loadState(); renderAll(); showToast('Dados sincronizados com a loja!'); });
  document.getElementById('toggleDemoBtn')?.addEventListener('click', (e) => {
    showSamples = !showSamples;
    e.target.textContent = showSamples ? 'Ocultar exemplos' : 'Mostrar exemplos';
    renderAll();
  });

  // Import Modal
  const impModal = document.getElementById('importModal');
  document.getElementById('openImportBtn')?.addEventListener('click', () => { impModal.hidden = false; });
  document.getElementById('closeImportBtn')?.addEventListener('click', () => { impModal.hidden = true; });
  document.getElementById('cancelImportBtn')?.addEventListener('click', () => { impModal.hidden = true; });
  document.getElementById('confirmImportBtn')?.addEventListener('click', () => {
    try {
      const parsed = parseImportedOrder(document.getElementById('importText').value);
      if (!parsed) return;
      realOrders.unshift(parsed);
      saveOrders();
      renderAll();
      impModal.hidden = true;
      document.getElementById('importText').value = '';
      switchTab('pedidos');
      showToast(`Pedido ${parsed.id} importado com sucesso!`);
    } catch (err) {
      document.getElementById('importFeedback').textContent = 'Formato inválido. Cole a mensagem do WhatsApp ou JSON completo.';
    }
  });

  // Manual Order Modal
  const manModal = document.getElementById('manualModal');
  const mSel = document.getElementById('mProduct');
  if (mSel) mSel.innerHTML = DEFAULT_STOCK.map((p) => `<option value="${p.id}">${p.name} — ${fmtBRL(p.price)}</option>`).join('');
  document.getElementById('quickNewOrderBtn')?.addEventListener('click', () => { manModal.hidden = false; });
  document.getElementById('closeManualBtn')?.addEventListener('click', () => { manModal.hidden = true; });
  document.getElementById('manualOrderForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const prod = DEFAULT_STOCK.find((p) => p.id === document.getElementById('mProduct').value);
    const qty = Math.max(1, Number(document.getElementById('mQty').value || 1));
    const order = {
      id: 'RW-' + Math.floor(3000 + Math.random() * 6999),
      createdAt: new Date().toISOString(),
      source: 'Balcão / Manual',
      customerName: document.getElementById('mName').value.trim(),
      deliveryMode: document.getElementById('mDelivery').value,
      address: document.getElementById('mAddress').value.trim() || 'Balcão · R. Alm. Barroso, 1186',
      paymentMethod: document.getElementById('mPayment').value,
      destination: 'WhatsApp da Loja',
      destinationPhone: WHATSAPP_LOJA,
      status: 'novo',
      items: [{ id: prod.id, name: prod.name, qty, unitPrice: prod.price }],
      total: Number((prod.price * qty).toFixed(2)),
      isSample: false
    };
    realOrders.unshift(order);
    saveOrders();
    renderAll();
    manModal.hidden = true;
    e.target.reset();
    switchTab('pedidos');
    showToast(`Pedido ${order.id} adicionado à fila!`);
  });

  document.getElementById('quickRestockWaBtn')?.addEventListener('click', sendRestockToOwner);
  document.getElementById('sendRestockBtn')?.addEventListener('click', sendRestockToOwner);

  document.getElementById('exportOrdersCsvBtn')?.addEventListener('click', () => {
    const rows = [['ID', 'Data', 'Cliente', 'Status', 'Recebimento', 'Pagamento', 'Total', 'Origem']];
    getAllOrders().forEach((o) => rows.push([o.id, o.createdAt, o.customerName, STATUS_LABEL[o.status], o.deliveryMode, o.paymentMethod, o.total, o.isSample ? 'EXEMPLO' : 'REAL']));
    downloadCsv('rw-pedidos.csv', rows);
    showToast('CSV de pedidos baixado!');
  });
  document.getElementById('exportStockCsvBtn')?.addEventListener('click', () => {
    const rows = [['SKU', 'Produto', 'Saldo', 'Minimo', 'Status', 'Preco_Ref']];
    stock.forEach((s) => rows.push([s.id, s.name, s.qty, s.min, s.qty <= s.min ? 'CRITICO' : 'OK', s.price]));
    downloadCsv('rw-estoque.csv', rows);
    showToast('CSV de estoque baixado!');
  });

  // Atualização automática entre abas quando um pedido chega do carrinho do site
  window.addEventListener('storage', (ev) => {
    if (ev.key === ORDERS_STORAGE_KEY) {
      loadState();
      renderAll();
      showToast('Novo pedido recebido da Loja Virtual!');
    }
  });
});
