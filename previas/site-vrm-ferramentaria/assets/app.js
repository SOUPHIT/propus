(() => {
  // 1. Reveal on scroll with reduced-motion fallback
  const reveals = document.querySelectorAll('.reveal');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(el => io.observe(el));
  }

  // 2. Interactive Niche Configurator (VRM Ferramentaria)
  const state = {
    servico: 'Molde para Borracha',
    processo: 'Injeção',
    porte: 'Médio (até 600×400 mm)',
    cavidades: '1 a 2 cavidades / placa simples',
    arquivo: 'Arquivo 3D pronto (STEP/IGES)'
  };

  const rotas = {
    'Molde para Borracha': 'CAD/CAM 3D + Centro CNC Okada + Ajuste de fechamento para borracha',
    'Molde Plástico / Alumínio': 'Projeto 3D + Usinagem CNC de cavidades + Refrigeração e polimento',
    'Porta-Molde Especial (H7)': 'Usinagem personalizada + Alojamento H7 + Gavetas/placas extratoras',
    'Retífica Plana (até 800×500 mm)': 'Retífica plana de precisão com conferência de paralelismo (até 800×500 mm)',
    'Estampo / Usinagem CNC': 'Usinagem CNC de peças/estampos + Retífica e ajuste dimensional'
  };

  const outTitle = document.getElementById('outTitle');
  const outRota = document.getElementById('outRota');
  const outDim = document.getElementById('outDim');
  const outArq = document.getElementById('outArq');
  const outPrazo = document.getElementById('outPrazo');
  const btnSendWa = document.getElementById('btnSendWa');
  const btnCopySpec = document.getElementById('btnCopySpec');
  const copyFeedback = document.getElementById('copyFeedback');

  function buildSummary() {
    return [
      'Olá equipe VRM Ferramentaria! Montei este escopo técnico no site para orçamento:',
      '• Frente: ' + state.servico,
      '• Processo: ' + state.processo,
      '• Porte/Dimensão: ' + state.porte,
      '• Complexidade: ' + state.cavidades,
      '• Documentação: ' + state.arquivo,
      'Podemos alinhar o envio do desenho/arquivo para cotação?'
    ].join('\n');
  }

  function render() {
    if (!outTitle) return;
    outTitle.textContent = state.servico + ' · ' + state.processo;
    outRota.textContent = rotas[state.servico] || rotas['Molde para Borracha'];
    outDim.textContent = state.porte + ' · ' + state.cavidades;
    outArq.textContent = state.arquivo;
    const isComplex = state.cavidades.includes('Multicavidades') || state.arquivo.includes('Projeto 3D');
    outPrazo.textContent = isComplex
      ? 'Estimativa orientativa: análise de engenharia em 24h a 48h úteis após envio do escopo'
      : 'Estimativa orientativa: triagem técnica em até 24h úteis após envio do escopo';
    const msg = buildSummary();
    btnSendWa.href = 'https://wa.me/5547999788676?text=' + encodeURIComponent(msg);
  }

  document.querySelectorAll('.pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const field = btn.dataset.field;
      const value = btn.dataset.value;
      if (!field || !value) return;
      state[field] = value;
      const parent = btn.parentElement;
      if (parent) {
        parent.querySelectorAll('.pill-btn').forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
      }
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      if (copyFeedback) copyFeedback.textContent = '';
      render();
    });
  });

  if (btnCopySpec) {
    btnCopySpec.addEventListener('click', async () => {
      const text = buildSummary();
      try {
        await navigator.clipboard.writeText(text);
        copyFeedback.textContent = 'Resumo técnico copiado! Cole no WhatsApp ou e-mail.';
      } catch {
        copyFeedback.textContent = 'Resumo pronto — clique em "Enviar escopo no WhatsApp VRM Ferramentaria".';
      }
    });
  }

  render();

  // 3. Discreet Terms Modal
  const modal = document.getElementById('termsModal');
  const openBtn = document.getElementById('openTermsBtn');
  const closeBtn = document.getElementById('closeTermsBtn');
  if (modal && openBtn && closeBtn) {
    openBtn.addEventListener('click', () => modal.showModal());
    closeBtn.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  }
})();
