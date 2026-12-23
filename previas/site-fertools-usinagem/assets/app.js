(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  // Reveal observer (progressive, never stuck hidden)
  const reveals = [...document.querySelectorAll('.reveal')];
  const revealInView = () => {
    const vh = window.innerHeight || 900;
    reveals.forEach(el => {
      if (el.getBoundingClientRect().top <= vh + 80) el.classList.add('is-visible');
    });
  };
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-anim');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 60px 0px' });
    reveals.forEach(el => io.observe(el));
    revealInView();
    window.addEventListener('scroll', revealInView, { passive: true });
    setTimeout(() => reveals.forEach(el => el.classList.add('is-visible')), 1800);
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // Subtle hero parallax
  const parallaxEl = document.querySelector('[data-parallax]');
  if (!reduced && parallaxEl) {
    window.addEventListener('scroll', () => {
      const y = Math.min(window.scrollY, 500);
      parallaxEl.style.transform = 'translate3d(0,' + (y * 0.04).toFixed(1) + 'px,0)';
    }, { passive: true });
  }

  // Terms modal
  const modal = document.getElementById('terms-modal');
  const openTerms = document.getElementById('open-terms');
  const closeTerms = document.getElementById('close-terms');
  const okTerms = document.getElementById('ok-terms');
  const hideModal = () => { if (modal) modal.hidden = true; };
  if (openTerms && modal) openTerms.addEventListener('click', () => { modal.hidden = false; closeTerms?.focus(); });
  if (closeTerms) closeTerms.addEventListener('click', hideModal);
  if (okTerms) okTerms.addEventListener('click', hideModal);
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) hideModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) hideModal(); });
  }

  // Niche Configurator: Molde & Usinagem CNC
  const segBtns = [...document.querySelectorAll('.seg-btn')];
  const chipBtns = [...document.querySelectorAll('.chip-btn')];
  const cavInput = document.getElementById('cfg-cav');
  const cavVal = document.getElementById('cfg-cav-val');
  const tolSelect = document.getElementById('cfg-tol');
  const matSelect = document.getElementById('cfg-mat');
  const bpCavs = document.getElementById('bp-cavities');
  const outTolBadge = document.getElementById('out-tol-badge');
  const outDemand = document.getElementById('out-demand');
  const outHours = document.getElementById('out-hours');
  const outProcs = document.getElementById('out-procs');
  const waBtn = document.getElementById('cfg-wa-btn');
  const mailBtn = document.getElementById('cfg-mail-btn');
  const copyBtn = document.getElementById('cfg-copy-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  let currentBrief = '';

  function renderCavities(count) {
    if (!bpCavs) return;
    bpCavs.innerHTML = '';
    const cols = count <= 2 ? count : count <= 8 ? 4 : 8;
    const rows = Math.ceil(count / cols);
    const padX = 58, padY = 34, w = 204, h = 88;
    const cellW = w / cols;
    const cellH = h / rows;
    const r = Math.min(cellW, cellH) * 0.3;

    for (let i = 0; i < count; i++) {
      const c = i % cols;
      const rw = Math.floor(i / cols);
      const cx = padX + cellW * (c + 0.5);
      const cy = padY + cellH * (rw + 0.5);
      const ns = 'http://www.w3.org/2000/svg';
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', (cx - r).toFixed(1));
      rect.setAttribute('y', (cy - r).toFixed(1));
      rect.setAttribute('width', (r * 2).toFixed(1));
      rect.setAttribute('height', (r * 2).toFixed(1));
      rect.setAttribute('rx', (r * 0.32).toFixed(1));
      rect.setAttribute('fill', 'rgba(224,150,62,0.18)');
      rect.setAttribute('stroke', '#E0963E');
      rect.setAttribute('stroke-width', '1.3');
      bpCavs.appendChild(rect);
    }
  }

  function updateConfigurator() {
    const activeSeg = segBtns.find(b => b.classList.contains('is-active')) || segBtns[0];
    const demand = activeSeg ? activeSeg.dataset.demand : 'Molde de Injeção (Alumínio)';
    const baseH = activeSeg ? Number(activeSeg.dataset.baseH || 54) : 54;
    const activeChips = chipBtns.filter(b => b.classList.contains('is-active'));
    const procs = activeChips.length ? activeChips.map(b => b.dataset.proc) : ['Fresamento CNC'];
    const procH = activeChips.reduce((s, b) => s + Number(b.dataset.h || 6), 0) || 12;
    const cav = Number(cavInput?.value || 4);
    const tolOpt = tolSelect?.selectedOptions?.[0];
    const tolLabel = tolOpt ? tolOpt.value : '±0,01 mm (Alta precisão)';
    const tolMult = Number(tolOpt?.dataset.mult || 1.25);
    const mat = matSelect?.value || 'Aço H13 / P20 (Molde)';

    const rawHours = (baseH + procH + cav * 4.5) * tolMult;
    const estHours = Math.max(18, Math.round(rawHours / 6) * 6);

    if (cavVal) cavVal.textContent = String(cav);
    if (outTolBadge) outTolBadge.textContent = tolLabel.split(' ')[0];
    if (outDemand) outDemand.textContent = demand;
    if (outHours) outHours.textContent = '~' + estHours + ' h técnicas (estimativa)';
    if (outProcs) outProcs.textContent = procs.join(' · ');

    renderCavities(cav);

    currentBrief =
      'Olá, equipe Fertools! Gostaria de cotar uma demanda técnica:\n' +
      '- Demanda: ' + demand + '\n' +
      '- Processos: ' + procs.join(', ') + '\n' +
      '- Cavidades/Lote: ' + cav + '\n' +
      '- Tolerância alvo: ' + tolLabel + '\n' +
      '- Material: ' + mat + '\n' +
      '- Referência inicial (ilustrativa): ~' + estHours + ' h técnicas. Posso enviar o desenho 2D/3D?';

    if (waBtn) waBtn.href = 'https://wa.me/554730302406?text=' + encodeURIComponent(currentBrief);
    if (mailBtn) mailBtn.href = 'mailto:comercial@fertoolsferramentaria.com.br?subject=' + encodeURIComponent('Cotação Técnica — ' + demand) + '&body=' + encodeURIComponent(currentBrief);
  }

  segBtns.forEach(btn => btn.addEventListener('click', () => {
    segBtns.forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    updateConfigurator();
  }));
  chipBtns.forEach(btn => btn.addEventListener('click', () => {
    const activeCount = chipBtns.filter(b => b.classList.contains('is-active')).length;
    if (btn.classList.contains('is-active') && activeCount === 1) return;
    const active = btn.classList.toggle('is-active');
    btn.setAttribute('aria-pressed', String(active));
    updateConfigurator();
  }));
  cavInput?.addEventListener('input', updateConfigurator);
  tolSelect?.addEventListener('change', updateConfigurator);
  matSelect?.addEventListener('change', updateConfigurator);

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentBrief);
      if (copyFeedback) copyFeedback.textContent = 'Resumo técnico copiado.';
    } catch {
      if (copyFeedback) copyFeedback.textContent = 'Resumo pronto nos botões acima.';
    }
  });

  updateConfigurator();
})();
