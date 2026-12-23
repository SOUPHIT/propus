(() => {
  const WA = 'https://wa.me/5547999297347';
  const FLAVORS = [
    { id: 'belga', name: 'Belga 70% Cacau', note: 'Chocolate meio amargo com nibs' },
    { id: 'pistache', name: 'Pistache Siciliano', note: 'Creme aveludado e pistache torrado' },
    { id: 'champagne', name: 'Champagne & Ouro', note: 'Trufa branca com toque cintilante' },
    { id: 'frutas', name: 'Frutas Vermelhas', note: 'Compota artesanal levemente ácida' },
    { id: 'caramelo', name: 'Caramelo Salgado', note: 'Toque de flor de sal' },
    { id: 'cafe', name: 'Café Espresso', note: 'Grãos selecionados e cacau' },
    { id: 'limao', name: 'Limão Siciliano', note: 'Fresco e aromático' },
    { id: 'maracuja', name: 'Maracujá Trufado', note: 'Equilíbrio cítrico e cremoso' },
    { id: 'ninho', name: 'Ninho com Avelã', note: 'Clássico cremoso de festa' }
  ];

  let activeKit = { id: 'kit-3', label: 'Kit 3 Sabores', max: 3 };
  let selectedFlavors = ['belga', 'pistache', 'champagne'];
  const cart = [];

  // Mobile menu
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('menu');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    }));
  }

  // Store tabs
  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.store-panel');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', String(x === t)));
    panels.forEach(p => { p.hidden = p.id !== t.getAttribute('aria-controls'); });
  }));

  // Render flavors
  const flvGrid = document.getElementById('flavors-grid');
  const flvCount = document.getElementById('flavor-count');
  const flvTitle = document.getElementById('flavor-kit-title');
  const flvHint = document.getElementById('flavor-hint');

  function renderFlavors() {
    if (!flvGrid) return;
    flvTitle.textContent = 'Personalize os sabores do ' + activeKit.label;
    flvCount.textContent = selectedFlavors.length + ' de ' + activeKit.max + ' selecionados';
    flvHint.textContent = selectedFlavors.length === activeKit.max
      ? 'Seleção completa! Clique em adicionar à encomenda.'
      : 'Escolha mais ' + (activeKit.max - selectedFlavors.length) + ' sabor(es) abaixo.';
    flvGrid.innerHTML = '';
    FLAVORS.forEach(f => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'flv';
      const on = selectedFlavors.includes(f.id);
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML = '<b>' + f.name + '</b><span>' + f.note + '</span>';
      btn.addEventListener('click', () => {
        if (on) {
          selectedFlavors = selectedFlavors.filter(x => x !== f.id);
        } else {
          if (selectedFlavors.length >= activeKit.max) selectedFlavors.shift();
          selectedFlavors.push(f.id);
        }
        renderFlavors();
      });
      flvGrid.appendChild(btn);
    });
  }

  document.querySelectorAll('[data-select-kit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-select-kit');
      const max = Number(btn.getAttribute('data-max'));
      const label = btn.getAttribute('data-label');
      activeKit = { id, label, max };
      selectedFlavors = FLAVORS.slice(0, max).map(f => f.id);
      renderFlavors();
      document.getElementById('flavor-box')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  document.getElementById('add-kit-btn')?.addEventListener('click', () => {
    const names = selectedFlavors.map(id => FLAVORS.find(f => f.id === id)?.name).filter(Boolean);
    const meta = names.length ? 'Sabores: ' + names.join(', ') : 'Sabores a combinar';
    addToCart(activeKit.id + ':' + names.join(','), activeKit.label + ' (Brigadeiros Gourmet)', meta);
  });

  document.querySelectorAll('[data-add-cake]').forEach(btn => {
    btn.addEventListener('click', () => {
      const title = btn.getAttribute('data-add-cake');
      const meta = btn.getAttribute('data-meta') || 'Bolo fino sob encomenda';
      addToCart('cake:' + title, title, meta);
    });
  });

  function addToCart(key, title, meta) {
    const existing = cart.find(i => i.key === key);
    if (existing) existing.qty += 1;
    else cart.push({ key, title, meta, qty: 1 });
    renderCart();
  }

  function buildWaUrl() {
    const nome = (document.getElementById('c-nome')?.value || '').trim();
    const data = (document.getElementById('c-data')?.value || '').trim();
    const obs = (document.getElementById('c-obs')?.value || '').trim();
    const lines = ['Olá, Paula! Gostaria de solicitar um orçamento pela prévia da loja Paula Huller · Confeitaria Fina:'];
    if (cart.length) {
      lines.push('');
      cart.forEach((it, idx) => {
        lines.push((idx + 1) + '. ' + it.qty + 'x ' + it.title);
        if (it.meta) lines.push('   (' + it.meta + ')');
      });
    } else {
      lines.push('', 'Gostaria de conhecer as opções de kits de brigadeiros gourmet e bolos finos sob encomenda.');
    }
    if (nome) lines.push('', 'Nome: ' + nome);
    if (data) lines.push('Data prevista do evento: ' + data);
    if (obs) lines.push('Observações: ' + obs);
    lines.push('', 'Aguardo valores sob consulta e disponibilidade de agenda. Obrigado(a)!');
    return WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function renderCart() {
    const list = document.getElementById('cart-items');
    const waBtn = document.getElementById('cart-wa-btn');
    const badge = document.getElementById('nav-cart-count');
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    if (badge) {
      badge.textContent = String(totalQty);
      badge.hidden = totalQty === 0;
    }
    if (list) {
      list.innerHTML = '';
      if (!cart.length) {
        list.innerHTML = '<li class="cart-empty">Sua sacola está vazia. Escolha um Kit 3, 6 ou 9 sabores ou um bolo fino ao lado para montar seu pedido no WhatsApp.</li>';
      } else {
        cart.forEach((it, idx) => {
          const li = document.createElement('li');
          li.className = 'citem';
          li.innerHTML =
            '<div class="citem-top"><b>' + it.title + '</b><span style="font-size:.76rem;color:#DFC08B;white-space:nowrap">Sob consulta</span></div>' +
            '<div class="citem-meta">' + it.meta + '</div>' +
            '<div class="citem-ctrl">' +
              '<div class="qty"><button type="button" aria-label="Diminuir quantidade" data-dec="' + idx + '">−</button><span>' + it.qty + '</span><button type="button" aria-label="Aumentar quantidade" data-inc="' + idx + '">+</button></div>' +
              '<button type="button" class="rm-btn" data-rm="' + idx + '">Remover</button>' +
            '</div>';
          list.appendChild(li);
        });
        list.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => {
          const i = Number(b.getAttribute('data-dec'));
          if (cart[i].qty > 1) cart[i].qty -= 1; else cart.splice(i, 1);
          renderCart();
        }));
        list.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => {
          cart[Number(b.getAttribute('data-inc'))].qty += 1;
          renderCart();
        }));
        list.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
          cart.splice(Number(b.getAttribute('data-rm')), 1);
          renderCart();
        }));
      }
    }
    if (waBtn) waBtn.href = buildWaUrl();
  }

  ['c-nome', 'c-data', 'c-obs'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      const waBtn = document.getElementById('cart-wa-btn');
      if (waBtn) waBtn.href = buildWaUrl();
    });
  });

  renderFlavors();
  renderCart();
})();