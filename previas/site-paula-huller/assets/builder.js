(() => {
  'use strict';
  const WA_BASE = 'https://wa.me/5547999297347?text=';

  // 1. Respect prefers-reduced-motion & load 360 hero video smoothly
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroVid = document.getElementById('hero-vid');
  if (heroVid) {
    if (prefersReduced) {
      heroVid.classList.add('is-hidden');
    } else {
      const applySrc = (src) => {
        heroVid.src = src;
        const p = heroVid.play();
        if (p && p.catch) p.catch(() => {});
      };
      heroVid.addEventListener('error', () => heroVid.classList.add('is-hidden'));
      if (window.__PAULA_HERO_VID) {
        applySrc(window.__PAULA_HERO_VID);
      } else if (heroVid.dataset.lazyScript) {
        const s = document.createElement('script');
        s.src = heroVid.dataset.lazyScript;
        s.async = true;
        s.onload = () => {
          if (window.__PAULA_HERO_VID) applySrc(window.__PAULA_HERO_VID);
          else applySrc(heroVid.dataset.mp4 || 'assets/img/hero-cake-360.mp4');
        };
        s.onerror = () => applySrc(heroVid.dataset.mp4 || 'assets/img/hero-cake-360.mp4');
        document.body.appendChild(s);
      } else {
        applySrc(heroVid.dataset.mp4 || 'assets/img/hero-cake-360.mp4');
      }
    }
  }

  // 2. Gentle scroll reveal
  const revs = document.querySelectorAll('.reveal');
  if (revs.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revs.forEach(el => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      revs.forEach(el => io.observe(el));
    }
  }

  // 3. MONTE SEU BOLO — 5 ultra-clear steps + plain summary screen
  const STEPS = [
    {
      key: 'andares',
      title: 'Quantos andares você imagina para o seu bolo?',
      hint: 'Toque no formato que mais combina com a sua celebração.',
      options: [
        { val: '1 andar', label: '1 andar (clássico)', desc: 'Ideal para celebrações intimistas e encontros em família.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="7" y="18" width="22" height="11" rx="3" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="2"/><rect x="4" y="29" width="28" height="3" rx="1.5" fill="#B08A4F"/></svg>' },
        { val: '2 andares', label: '2 andares (mais pedido)', desc: 'Presença elegante para aniversários, bodas e casamentos.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="11" y="9" width="14" height="9" rx="2.5" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="2"/><rect x="6" y="18" width="24" height="11" rx="3" fill="#F1E9DF" stroke="#5C1E2B" stroke-width="2"/><rect x="4" y="29" width="28" height="3" rx="1.5" fill="#B08A4F"/></svg>' },
        { val: '3 andares', label: '3 andares (imponente)', desc: 'Destaque absoluto para casamentos, 15 anos e grandes festas.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="13" y="4" width="10" height="7" rx="2" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="1.8"/><rect x="9" y="11" width="18" height="8" rx="2.2" fill="#F1E9DF" stroke="#5C1E2B" stroke-width="1.8"/><rect x="5" y="19" width="26" height="10" rx="2.5" fill="#E8DBC8" stroke="#5C1E2B" stroke-width="1.8"/><rect x="3" y="29" width="30" height="3" rx="1.5" fill="#B08A4F"/></svg>' }
      ]
    },
    {
      key: 'massa',
      title: 'Qual sabor de massa você prefere?',
      hint: 'Massas artesanais macias e estruturadas para fatias perfeitas.',
      options: [
        { val: 'Baunilha com fava', label: 'Baunilha com fava (recomendado)', desc: 'Delicada, aromática e combina com qualquer recheio.', color: '#F5E7CE', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#F5E7CE" stroke="#B08A4F" stroke-width="2"/><circle cx="14" cy="15" r="1.2" fill="#5A4028"/><circle cx="22" cy="19" r="1.2" fill="#5A4028"/><circle cx="17" cy="23" r="1.1" fill="#5A4028"/></svg>' },
        { val: 'Chocolate belga 50%', label: 'Chocolate belga 50%', desc: 'Intensa, úmida e sofisticada, sem ficar enjoativa.', color: '#5A3426', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#5A3426" stroke="#B08A4F" stroke-width="2"/></svg>' },
        { val: 'Red Velvet aveludada', label: 'Red Velvet aveludada', desc: 'Cacau suave com tom vinho profundo e textura macia.', color: '#742333', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#742333" stroke="#B08A4F" stroke-width="2"/></svg>' },
        { val: 'Pistache artesanal', label: 'Pistache artesanal', desc: 'Sabor nobre e marcante, muito pedido em casamentos.', color: '#C5CE9F', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#C5CE9F" stroke="#7A8652" stroke-width="2"/></svg>' }
      ]
    },
    {
      key: 'recheio',
      title: 'Qual recheio vai encantar os seus convidados?',
      hint: 'Você pode escolher o principal agora e alinhar detalhes extras no WhatsApp.',
      options: [
        { val: 'Ninho cremoso com frutas vermelhas', label: 'Ninho com frutas vermelhas (recomendado)', desc: 'Equilíbrio perfeito entre cremosidade e frescor.', fill: '#8C2D42', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="8" width="24" height="20" rx="6" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="2"/><rect x="8" y="15" width="20" height="6" rx="3" fill="#8C2D42"/></svg>' },
        { val: 'Brigadeiro belga meio amargo', label: 'Brigadeiro belga meio amargo', desc: 'Clássico de alta confeitaria, cremoso e elegante.', fill: '#3E2219', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="8" width="24" height="20" rx="6" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="2"/><rect x="8" y="15" width="20" height="6" rx="3" fill="#3E2219"/></svg>' },
        { val: 'Doce de leite artesanal com nozes', label: 'Doce de leite com nozes', desc: 'Aconchegante, tradicional e adorado por toda a família.', fill: '#B67A42', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="8" width="24" height="20" rx="6" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="2"/><rect x="8" y="15" width="20" height="6" rx="3" fill="#B67A42"/></svg>' },
        { val: 'Creme de pistache com chocolate branco', label: 'Pistache com chocolate branco', desc: 'Sofisticação contemporânea com textura aveludada.', fill: '#97A967', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="8" width="24" height="20" rx="6" fill="#F8F4EE" stroke="#5C1E2B" stroke-width="2"/><rect x="8" y="15" width="20" height="6" rx="3" fill="#97A967"/></svg>' }
      ]
    },
    {
      key: 'acabamento',
      title: 'Qual acabamento e decoração você prefere?',
      hint: 'Veja o desenho do bolo ao lado se transformar na hora.',
      options: [
        { val: 'Buttercream marfim com folhas de ouro', label: 'Buttercream com folhas de ouro (recomendado)', desc: 'Acabamento liso elegante com toques dourados sutis.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="9" width="24" height="18" rx="4" fill="#F8F4EE" stroke="#B08A4F" stroke-width="2"/><polygon points="18,13 21,18 18,23 15,18" fill="#C9A25B"/></svg>' },
        { val: 'Flores naturais e toque botânico', label: 'Flores naturais delicadas', desc: 'Romântico e atemporal, perfeito para casamentos e bodas.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="5" fill="#B08A4F"/><circle cx="18" cy="10" r="4" fill="#F1D5DA" stroke="#5C1E2B" stroke-width="1.2"/><circle cx="25" cy="16" r="4" fill="#F1D5DA" stroke="#5C1E2B" stroke-width="1.2"/><circle cx="22" cy="24" r="4" fill="#F1D5DA" stroke="#5C1E2B" stroke-width="1.2"/><circle cx="14" cy="24" r="4" fill="#F1D5DA" stroke="#5C1E2B" stroke-width="1.2"/><circle cx="11" cy="16" r="4" fill="#F1D5DA" stroke="#5C1E2B" stroke-width="1.2"/></svg>' },
        { val: 'Buttercream liso minimalista', label: 'Buttercream liso minimalista', desc: 'Visual limpo, moderno e extremamente refinado.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="9" width="24" height="18" rx="5" fill="#F5EFE6" stroke="#231815" stroke-width="1.8"/></svg>' },
        { val: 'Naked cake espatulado artesanal', label: 'Naked cake (semi-espatulado)', desc: 'Mostra suavemente as camadas de massa e recheio.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="6" y="8" width="24" height="6" rx="2" fill="#E8D2AF" stroke="#5C1E2B" stroke-width="1.5"/><rect x="6" y="15" width="24" height="5" rx="2" fill="#8C2D42"/><rect x="6" y="21" width="24" height="6" rx="2" fill="#E8D2AF" stroke="#5C1E2B" stroke-width="1.5"/></svg>' }
      ]
    },
    {
      key: 'tamanho',
      title: 'Para quantas pessoas será o bolo?',
      hint: 'Escolha a faixa aproximada de fatias. Valor sempre sob consulta.',
      options: [
        { val: 'Pequeno (15 a 25 fatias)', label: 'Pequeno · 15 a 25 fatias', desc: 'Encontro íntimo, jantar em família ou mini wedding.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="12" fill="#F1E9DF" stroke="#5C1E2B" stroke-width="2"/><text x="18" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#5C1E2B">20</text></svg>' },
        { val: 'Médio (30 a 50 fatias)', label: 'Médio · 30 a 50 fatias (recomendado)', desc: 'Tamanho versátil para festas e celebrações médias.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="12" fill="#F1E9DF" stroke="#5C1E2B" stroke-width="2"/><text x="18" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#5C1E2B">40</text></svg>' },
        { val: 'Grande (60 a 100 fatias)', label: 'Grande · 60 a 100 fatias', desc: 'Casamentos, 15 anos e comemorações amplas.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="12" fill="#F1E9DF" stroke="#5C1E2B" stroke-width="2"/><text x="18" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#5C1E2B">80</text></svg>' },
        { val: 'Evento especial (mais de 100 fatias)', label: 'Evento especial · 100+ fatias', desc: 'Planejamento sob medida para grandes recepções.', ico: '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="12" fill="#5C1E2B" stroke="#B08A4F" stroke-width="2"/><text x="18" y="22" text-anchor="middle" font-size="10" font-weight="700" fill="#F8F4EE">100+</text></svg>' }
      ]
    }
  ];

  const state = {
    step: 0, // 0..4 are questions, 5 is final summary
    andares: '2 andares',
    massa: 'Baunilha com fava',
    recheio: 'Ninho cremoso com frutas vermelhas',
    acabamento: 'Buttercream marfim com folhas de ouro',
    tamanho: 'Médio (30 a 50 fatias)'
  };

  const wizRoot = document.getElementById('cake-wizard');
  const svgWrap = document.getElementById('cake-svg-wrap');
  const liveSpecs = document.getElementById('cake-live-specs');

  function getColors() {
    const m = STEPS[1].options.find(o => o.val === state.massa)?.color || '#F5E7CE';
    const f = STEPS[2].options.find(o => o.val === state.recheio)?.fill || '#8C2D42';
    const isNaked = state.acabamento.startsWith('Naked');
    const hasGold = state.acabamento.includes('ouro');
    const hasFlowers = state.acabamento.includes('Flores');
    const tiers = state.andares.startsWith('3') ? 3 : state.andares.startsWith('2') ? 2 : 1;
    const coat = isNaked ? m : '#F8F4EE';
    const stroke = isNaked ? '#9E7B4F' : '#DECBB2';
    return { m, f, isNaked, hasGold, hasFlowers, tiers, coat, stroke };
  }

  function renderCakeSvg() {
    if (!svgWrap) return;
    const { m, f, isNaked, hasGold, hasFlowers, tiers, coat, stroke } = getColors();
    const tierDefs = [
      { x: 64, y: 176, w: 192, h: 62 },
      { x: 92, y: 120, w: 136, h: 56 },
      { x: 118, y: 72, w: 84, h: 48 }
    ].slice(0, tiers);

    let tiersMarkup = '';
    tierDefs.forEach((t, idx) => {
      tiersMarkup += '<g class="tier">';
      tiersMarkup += '<rect x="' + t.x + '" y="' + t.y + '" width="' + t.w + '" height="' + t.h + '" rx="8" fill="' + coat + '" stroke="' + stroke + '" stroke-width="1.6"/>';
      // Subtle highlight
      tiersMarkup += '<rect x="' + (t.x + 8) + '" y="' + (t.y + 4) + '" width="18" height="' + (t.h - 8) + '" rx="6" fill="#FFFFFF" opacity="0.28"/>';
      if (isNaked) {
        tiersMarkup += '<rect x="' + (t.x + 2) + '" y="' + (t.y + Math.round(t.h * 0.42)) + '" width="' + (t.w - 4) + '" height="9" rx="3" fill="' + f + '" opacity="0.92"/>';
        tiersMarkup += '<rect x="' + (t.x + 2) + '" y="' + (t.y + Math.round(t.h * 0.42) - 4) + '" width="' + (t.w - 4) + '" height="3" fill="#F8F4EE" opacity="0.65"/>';
      } else {
        // Subtle filling indicator ribbon at base of each tier
        tiersMarkup += '<rect x="' + (t.x + 6) + '" y="' + (t.y + t.h - 6) + '" width="' + (t.w - 12) + '" height="4" rx="2" fill="' + f + '" opacity="0.38"/>';
      }
      if (hasGold) {
        const gx = t.x + t.w * 0.68;
        const gy = t.y + t.h * 0.36;
        tiersMarkup += '<path d="M' + gx + ' ' + gy + ' l10 -4 l5 8 l-9 6 z" fill="#D9B46E" opacity="0.92"/>';
        tiersMarkup += '<path d="M' + (t.x + 26) + ' ' + (t.y + t.h * 0.62) + ' l7 -3 l4 6 l-8 3 z" fill="#C29A52" opacity="0.82"/>';
        if (idx === 0) tiersMarkup += '<path d="M' + (t.x + t.w * 0.45) + ' ' + (t.y + 18) + ' l8 -2 l3 7 l-9 2 z" fill="#EBD09B" opacity="0.85"/>';
      }
      if (hasFlowers) {
        const fx = t.x + (idx % 2 === 0 ? 22 : t.w - 24);
        const fy = t.y + t.h - 10;
        tiersMarkup += '<g transform="translate(' + fx + ',' + fy + ')">'
          + '<ellipse cx="-10" cy="2" rx="7" ry="3.5" fill="#6E8259" transform="rotate(-22)"/>'
          + '<ellipse cx="10" cy="3" rx="7" ry="3.5" fill="#5D7049" transform="rotate(18)"/>'
          + '<circle cx="0" cy="0" r="8" fill="#F2D7DC" stroke="#8C394B" stroke-width="1"/>'
          + '<circle cx="0" cy="0" r="3.5" fill="#C9A25B"/>'
          + '</g>';
      }
      tiersMarkup += '</g>';
    });

    const topTier = tierDefs[tierDefs.length - 1];
    const topY = topTier.y;
    let topper = '<path d="M160 ' + (topY - 24) + ' L163 ' + (topY - 14) + ' L173 ' + (topY - 11) + ' L163 ' + (topY - 8) + ' L160 ' + (topY + 2) + ' L157 ' + (topY - 8) + ' L147 ' + (topY - 11) + ' L157 ' + (topY - 14) + ' Z" fill="#E5C890"/>';
    if (hasFlowers) {
      topper = '<g transform="translate(160,' + (topY - 6) + ')">'
        + '<ellipse cx="-16" cy="4" rx="10" ry="4" fill="#6E8259" transform="rotate(-18)"/>'
        + '<ellipse cx="16" cy="4" rx="10" ry="4" fill="#5D7049" transform="rotate(18)"/>'
        + '<circle cx="-9" cy="0" r="8" fill="#F6E5E8" stroke="#8C394B" stroke-width="1"/>'
        + '<circle cx="9" cy="1" r="7.5" fill="#EED0D6" stroke="#8C394B" stroke-width="1"/>'
        + '<circle cx="0" cy="-4" r="9.5" fill="#FFF8F9" stroke="#B08A4F" stroke-width="1.1"/>'
        + '<circle cx="0" cy="-4" r="3.2" fill="#C9A25B"/>'
        + '</g>';
    }

    svgWrap.innerHTML = '<svg viewBox="0 0 320 290" width="320" height="290" role="img" aria-label="Ilustração do bolo configurado: ' + state.andares + ', massa ' + state.massa + ', recheio ' + state.recheio + ', acabamento ' + state.acabamento + '">'
      + '<defs><linearGradient id="standGold" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#9A7538"/><stop offset="50%" stop-color="#ECD19D"/><stop offset="100%" stop-color="#8A6732"/></linearGradient></defs>'
      + '<ellipse cx="160" cy="276" rx="74" ry="8" fill="#000" opacity="0.35"/>'
      + '<path d="M148 244 H172 L178 272 H142 Z" fill="url(#standGold)"/>'
      + '<rect x="116" y="270" width="88" height="7" rx="3.5" fill="url(#standGold)"/>'
      + '<rect x="44" y="238" width="232" height="9" rx="4.5" fill="url(#standGold)"/>'
      + tiersMarkup
      + topper
      + '</svg>';

    if (liveSpecs) {
      liveSpecs.innerHTML =
        '<div><span>Andares</span><strong>' + state.andares + '</strong></div>' +
        '<div><span>Massa</span><strong>' + state.massa + '</strong></div>' +
        '<div><span>Recheio</span><strong>' + state.recheio + '</strong></div>' +
        '<div><span>Acabamento</span><strong>' + state.acabamento + '</strong></div>' +
        '<div style="grid-column:1/-1"><span>Tamanho estimado</span><strong>' + state.tamanho + '</strong></div>';
    }
  }

  function buildCakeWaUrl() {
    const msg = [
      'Olá, Paula! Montei o meu bolo no site Paula Huller · Confeitaria Fina:',
      '',
      '• Andares: ' + state.andares,
      '• Sabor da massa: ' + state.massa,
      '• Recheio: ' + state.recheio,
      '• Acabamento: ' + state.acabamento,
      '• Tamanho: ' + state.tamanho,
      '',
      'Gostaria de consultar disponibilidade de agenda e valor sob consulta, por favor.'
    ].join('\n');
    return WA_BASE + encodeURIComponent(msg);
  }

  function renderWizard() {
    if (!wizRoot) return;
    renderCakeSvg();
    const total = STEPS.length;
    if (state.step < total) {
      const s = STEPS[state.step];
      const pct = Math.round(((state.step + 1) / total) * 100);
      const cardsHtml = s.options.map((o, idx) => {
        const checked = state[s.key] === o.val;
        return '<button type="button" class="opt-card" role="radio" aria-checked="' + checked + '" tabindex="' + (checked ? '0' : '-1') + '" data-val="' + o.val.replace(/"/g, '&quot;') + '" data-idx="' + idx + '">'
          + '<span class="opt-ico" aria-hidden="true">' + o.ico + '</span>'
          + '<span class="opt-txt"><strong>' + o.label + '</strong><span>' + o.desc + '</span></span>'
          + '<span class="opt-check" aria-hidden="true">' + (checked ? '✓' : '') + '</span>'
          + '</button>';
      }).join('');

      wizRoot.innerHTML =
        '<div class="wiz-prog">'
        + '<span class="wiz-step-lbl" aria-live="polite">Passo ' + (state.step + 1) + ' de ' + total + '</span>'
        + '<span class="wiz-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>'
        + '</div>'
        + '<h3 class="wiz-q" id="wiz-q">' + s.title + '</h3>'
        + '<p class="wiz-hint">' + s.hint + '</p>'
        + '<div class="opt-grid" role="radiogroup" aria-labelledby="wiz-q">' + cardsHtml + '</div>'
        + '<div class="wiz-nav">'
        + '<button type="button" class="wiz-btn wiz-prev" id="wiz-prev"' + (state.step === 0 ? ' disabled' : '') + '>← Voltar</button>'
        + '<button type="button" class="wiz-btn wiz-next" id="wiz-next">' + (state.step === total - 1 ? 'Ver resumo do meu bolo →' : 'Próximo passo →') + '</button>'
        + '</div>';

      const cards = Array.from(wizRoot.querySelectorAll('.opt-card'));
      cards.forEach((btn, i) => {
        btn.addEventListener('click', () => {
          state[s.key] = btn.dataset.val;
          renderWizard();
          const newFocus = wizRoot.querySelector('.opt-card[aria-checked="true"]');
          if (newFocus) newFocus.focus();
        });
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            const next = cards[(i + 1) % cards.length];
            state[s.key] = next.dataset.val;
            renderWizard();
            wizRoot.querySelectorAll('.opt-card')[(i + 1) % cards.length]?.focus();
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = cards[(i - 1 + cards.length) % cards.length];
            state[s.key] = prev.dataset.val;
            renderWizard();
            wizRoot.querySelectorAll('.opt-card')[(i - 1 + cards.length) % cards.length]?.focus();
          }
        });
      });

      const prevBtn = document.getElementById('wiz-prev');
      const nextBtn = document.getElementById('wiz-next');
      if (prevBtn) prevBtn.addEventListener('click', () => { if (state.step > 0) { state.step--; renderWizard(); } });
      if (nextBtn) nextBtn.addEventListener('click', () => { state.step++; renderWizard(); });
    } else {
      wizRoot.innerHTML =
        '<div class="wiz-prog">'
        + '<span class="wiz-step-lbl" aria-live="polite">Pronto! Resumo do seu bolo</span>'
        + '<span class="wiz-bar" aria-hidden="true"><i style="width:100%"></i></span>'
        + '</div>'
        + '<h3 class="wiz-q">Confira as suas escolhas</h3>'
        + '<p class="wiz-hint">Está tudo do jeitinho que você imaginou? Toque no botão abaixo para enviar direto no WhatsApp da Paula.</p>'
        + '<ul class="wiz-summary-list">'
        + '<li><span>Andares</span><strong>' + state.andares + '</strong></li>'
        + '<li><span>Sabor da massa</span><strong>' + state.massa + '</strong></li>'
        + '<li><span>Recheio</span><strong>' + state.recheio + '</strong></li>'
        + '<li><span>Acabamento</span><strong>' + state.acabamento + '</strong></li>'
        + '<li><span>Tamanho</span><strong>' + state.tamanho + '</strong></li>'
        + '<li><span>Valor</span><strong>Sob consulta no WhatsApp</strong></li>'
        + '</ul>'
        + '<a class="wiz-wa-big" id="wiz-wa-send" href="' + buildCakeWaUrl() + '" target="_blank" rel="noopener noreferrer">Enviar pedido no WhatsApp →</a>'
        + '<div class="wiz-nav" style="border-top:0;padding-top:.85rem;margin-top:.5rem">'
        + '<button type="button" class="wiz-btn wiz-prev" id="wiz-edit" style="width:100%">← Alterar alguma escolha</button>'
        + '</div>';

      document.getElementById('wiz-edit')?.addEventListener('click', () => {
        state.step = 0;
        renderWizard();
      });
    }
  }

  renderWizard();

  // 4. FORMAL ORDER FORM (#pedido-encomenda)
  const form = document.getElementById('formal-order-form');
  if (form) {
    const guestsInput = document.getElementById('ord-convidados');
    form.querySelectorAll('[data-guests]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (guestsInput) guestsInput.value = btn.dataset.guests;
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ord-err');
      const nome = (document.getElementById('ord-nome')?.value || '').trim();
      const data = (document.getElementById('ord-data')?.value || '').trim();
      const tipo = (form.querySelector('input[name="ord-tipo"]:checked')?.value || 'Casamento');
      const conv = (guestsInput?.value || '').trim();
      const entrega = (form.querySelector('input[name="ord-entrega"]:checked')?.value || 'Retirada agendada');
      const cidade = (document.getElementById('ord-cidade')?.value || '').trim();
      const obs = (document.getElementById('ord-obs')?.value || '').trim();

      if (!nome || !data || !conv || !cidade) {
        if (errBox) {
          errBox.textContent = 'Por favor, preencha seu nome, data do evento, número de convidados e cidade/bairro.';
          errBox.classList.add('show');
        }
        return;
      }
      if (errBox) errBox.classList.remove('show');

      const dataBr = data.includes('-') ? data.split('-').reverse().join('/') : data;
      const lines = [
        'Olá, Paula! Gostaria de solicitar um orçamento de encomenda pelo site:',
        '',
        '• Nome: ' + nome,
        '• Data do evento: ' + dataBr,
        '• Tipo de evento: ' + tipo,
        '• Número de convidados: ' + conv,
        '• Modalidade: ' + entrega,
        '• Cidade / Bairro: ' + cidade,
        obs ? '• Observações: ' + obs : '• Observações: (nenhuma informada)',
        '',
        'Aguardo seu retorno com disponibilidade e valores sob consulta. Obrigado(a)!'
      ];
      window.open(WA_BASE + encodeURIComponent(lines.join('\n')), '_blank', 'noopener,noreferrer');
    });
  }
})();

// === CELEBRATION V3 ===
(() => {
  'use strict';
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('celebration-canvas');
  if (!canvas || prefersReduced) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let W = 0, H = 0, dpr = 1, rafId = 0, paused = false, lastT = 0;
  const isMob = () => window.innerWidth < 768;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const COUNT = isMob() ? 13 : 26;
  const particles = [];
  function makeParticle(randomY) {
    const r = Math.random();
    // 42% rice grains, 36% rosé/ivory petals, 22% discreet gold glints
    const kind = r < 0.42 ? 'rice' : r < 0.78 ? 'petal' : 'glint';
    return {
      kind,
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -20 - Math.random() * 80,
      vy: kind === 'glint' ? 6 + Math.random() * 10 : kind === 'rice' ? 16 + Math.random() * 16 : 12 + Math.random() * 14,
      vx: (Math.random() - 0.5) * 8,
      swayAmp: kind === 'petal' ? 18 + Math.random() * 18 : 6 + Math.random() * 8,
      swayFreq: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.9,
      size: kind === 'rice' ? 3.2 + Math.random() * 2.2 : kind === 'petal' ? 5.5 + Math.random() * 4 : 3.2 + Math.random() * 2.6,
      alpha: kind === 'glint' ? 0.25 + Math.random() * 0.45 : 0.34 + Math.random() * 0.34,
      rose: Math.random() < 0.58
    };
  }
  for (let i = 0; i < COUNT; i++) particles.push(makeParticle(true));

  function draw(t) {
    if (paused) return;
    const dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0.016;
    lastT = t;
    ctx.clearRect(0, 0, W, H);
    const sec = t / 1000;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(sec * p.swayFreq + p.phase) * p.swayAmp * 0.45) * dt;
      p.rot += p.vrot * dt;

      if (p.y > H + 24 || p.x < -30 || p.x > W + 30) {
        particles[i] = makeParticle(false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === 'rice') {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = '#FDF9F2';
        ctx.strokeStyle = 'rgba(176,138,79,0.28)';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.42, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'petal') {
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.fillStyle = p.rose ? '#DFB4AA' : '#FAF2E8';
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.4, p.size * 0.75, p.size * 0.6, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.6, -p.size * 0.85, -p.size * 0.4, 0, -p.size);
        ctx.fill();
      } else {
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(sec * 1.4 + p.phase));
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = '#C9A25B';
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
        ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
        ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
        ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
        ctx.fill();
      }
      ctx.restore();
    }
    rafId = requestAnimationFrame(draw);
  }

  function start() {
    if (paused || rafId) return;
    lastT = 0;
    rafId = requestAnimationFrame(draw);
  }
  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (paused) stop(); else start();
  });
  window.addEventListener('blur', () => { paused = true; stop(); });
  window.addEventListener('focus', () => { if (!document.hidden) { paused = false; start(); } });
  window.addEventListener('resize', resize, { passive: true });
  start();
})();
