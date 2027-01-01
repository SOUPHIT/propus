(function () {
  'use strict';

  var WHATS = '5547984235812';
  function waUrl(msg) {
    return 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(msg);
  }

  // Conversion tracking hook (GA4 / Google Ads ready)
  window.propusTrack = function (eventName, label) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, { event_category: 'cm_instalacoes', event_label: label || eventName });
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: eventName, label: label || eventName, site: 'cm-instalacoes' });
    } catch (_) {}
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-propus-track]');
    if (el) window.propusTrack(el.getAttribute('data-propus-track'), el.textContent.trim().slice(0, 60));
  });

  // Mobile nav
  var navToggle = document.getElementById('navToggle');
  var mobileDrawer = document.getElementById('mobileDrawer');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', function () {
      var open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        mobileDrawer.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Terms modal
  var termsModal = document.getElementById('termsModal');
  var openTerms = document.getElementById('openTerms');
  var closeTerms = document.getElementById('closeTerms');
  if (termsModal && openTerms && closeTerms) {
    openTerms.addEventListener('click', function () { termsModal.hidden = false; });
    closeTerms.addEventListener('click', function () { termsModal.hidden = true; });
    termsModal.addEventListener('click', function (e) { if (e.target === termsModal) termsModal.hidden = true; });
  }

  // Lab tabs
  var tabs = document.querySelectorAll('.lab-tab');
  var panels = document.querySelectorAll('.lab-panel');
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-tab');
      tabs.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      panels.forEach(function (p) {
        var show = p.id === 'panel-' + target;
        p.hidden = !show;
        p.classList.toggle('is-active', show);
      });
      window.propusTrack('lab_tab_switch', target);
    });
  });

  // INTERAÇÃO 1: Simulador de Carga & Quadro Elétrico
  function updateQuadro() {
    var tipo = document.getElementById('qTipo').value;
    var tensao = document.getElementById('qTensao').value;
    var ilum = Number(document.getElementById('qIlum').value);
    var tom = Number(document.getElementById('qTom').value);
    var ar = Number(document.getElementById('qAr').value);
    var mot = Number(document.getElementById('qMot').value);

    document.getElementById('qIlumVal').textContent = ilum + ' pts';
    document.getElementById('qTomVal').textContent = tom + ' circ.';
    document.getElementById('qArVal').textContent = ar + ' un.';
    document.getElementById('qMotVal').textContent = mot + ' un.';

    var wIlum = tipo === 'industrial' ? 100 : 30;
    var wTom = tipo === 'industrial' ? 1800 : 1200;
    var wAr = tipo === 'industrial' ? 2600 : 1800;
    var wMot = tipo === 'industrial' ? 3700 : 1500;
    var fd = tipo === 'industrial' ? 0.78 : (tipo === 'comercial' ? 0.72 : 0.62);

    var kwTotal = ((ilum * wIlum + tom * wTom + ar * wAr + mot * wMot) * fd) / 1000;
    var fp = 0.88;
    var corrente;
    var polos;
    if (tensao === '380') {
      corrente = (kwTotal * 1000) / (Math.sqrt(3) * 380 * fp);
      polos = '3P';
    } else if (tensao === '220-tri') {
      corrente = (kwTotal * 1000) / (Math.sqrt(3) * 220 * fp);
      polos = '3P';
    } else {
      corrente = (kwTotal * 1000) / (220 * fp);
      polos = '2P';
    }

    var padroes = [25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
    var disj = padroes.find(function (d) { return d >= corrente * 1.15; }) || 250;
    var circTotal = Math.ceil(ilum / 12) + tom + ar + mot;
    var modulos = Math.max(12, Math.ceil((circTotal * 1.35 + 6) / 6) * 6);

    document.getElementById('qPotencia').textContent = kwTotal.toFixed(1).replace('.', ',') + ' kW';
    document.getElementById('qCorrente').textContent = corrente.toFixed(1).replace('.', ',') + ' A';
    document.getElementById('qDisjuntor').textContent = disj + ' A (' + polos + ')';
    document.getElementById('qModulos').textContent = modulos + ' DIN';

    var visual = document.getElementById('quadroVisual');
    visual.innerHTML =
      '<div class="breaker-slot is-main"><span>Geral</span><strong>' + disj + 'A ' + polos + '</strong></div>' +
      '<div class="breaker-slot"><span>DPS + DR</span><strong>Proteção</strong></div>' +
      '<div class="breaker-slot"><span>Iluminação</span><strong>' + Math.ceil(ilum / 12) + ' circ.</strong></div>' +
      '<div class="breaker-slot"><span>Força/Tom.</span><strong>' + (tom + ar + mot) + ' circ.</strong></div>';

    var msg = 'Olá CM Instalações! Fiz uma simulação preliminar de quadro elétrico no site:\n' +
      '- Perfil: ' + tipo + ' | Rede: ' + tensao + '\n' +
      '- Cargas: ' + ilum + ' pts iluminação, ' + tom + ' circ. tomadas, ' + ar + ' climatização, ' + mot + ' motores/bombas\n' +
      '- Estimativa: ' + kwTotal.toFixed(1).replace('.', ',') + ' kW | ' + corrente.toFixed(1).replace('.', ',') + ' A | Geral ref. ' + disj + 'A (' + polos + ')\n' +
      'Gostaria de agendar uma vistoria técnica para orçamento.';
    document.getElementById('qWhatsBtn').href = waUrl(msg);
  }

  ['qTipo', 'qTensao', 'qIlum', 'qTom', 'qAr', 'qMot'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', updateQuadro);
  });

  // INTERAÇÃO 2: Configurador de Obra & Checklist NR-10
  function updateObra() {
    var cidade = document.getElementById('oCidade').value;
    var area = document.getElementById('oArea').value;
    var frentes = Array.from(document.querySelectorAll('#oFrentes input:checked')).map(function (c) { return c.value; });
    var checks = Array.from(document.querySelectorAll('.oCheck'));
    var marcados = checks.filter(function (c) { return c.checked; }).length;
    var pct = Math.round((marcados / checks.length) * 100);

    document.getElementById('oScore').textContent = pct + '%';
    document.getElementById('oMeterFill').style.width = pct + '%';

    var status = pct >= 80
      ? 'Alta prontidão técnica — obra pronta para levantamento rápido e orçamento objetivo.'
      : (pct >= 40
        ? 'Prontidão parcial — recomendamos alinhamento técnico antes da mobilização.'
        : 'Fase inicial — nossa visita técnica ajuda a estruturar o escopo elétrico e hidráulico.');
    document.getElementById('oStatus').textContent = status;

    var frentesTxt = frentes.length ? frentes.join(' · ') : 'A definir em visita técnica';
    document.getElementById('oResumo').innerHTML =
      '<div><strong>Local:</strong> ' + cidade + ' · ' + area + '</div>' +
      '<div><strong>Frentes:</strong> ' + frentesTxt + '</div>' +
      '<div><strong>Checklist NR-10 / Hidráulica:</strong> ' + marcados + ' de ' + checks.length + ' itens definidos</div>';

    var msg = 'Olá CM Instalações! Configurei o escopo da minha obra no site:\n' +
      '- Cidade: ' + cidade + ' | Área: ' + area + '\n' +
      '- Frentes: ' + frentesTxt + '\n' +
      '- Prontidão NR-10/Hidráulica: ' + pct + '% (' + marcados + '/' + checks.length + ' itens)\n' +
      'Podemos conversar sobre visita técnica e orçamento?';
    document.getElementById('oWhatsBtn').href = waUrl(msg);
  }

  ['oCidade', 'oArea'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', updateObra);
  });
  document.querySelectorAll('#oFrentes input, .oCheck').forEach(function (el) {
    el.addEventListener('change', updateObra);
  });

  // INTERAÇÃO 3: Estimador de Economia Retrofit LED
  function updateLed() {
    var qtd = Number(document.getElementById('lQtd').value);
    var pAtual = Number(document.getElementById('lAtual').value);
    var pLed = Number(document.getElementById('lLed').value);
    var horas = Number(document.getElementById('lHoras').value);
    var tarifa = Number(document.getElementById('lTarifa').value);
    var dias = horas >= 20 ? 30 : 22;

    document.getElementById('lQtdVal').textContent = qtd + ' un.';
    document.getElementById('lHorasVal').textContent = horas + ' h/dia';
    document.getElementById('lTarifaVal').textContent = 'R$ ' + tarifa.toFixed(2).replace('.', ',');

    var kwhAtual = (qtd * pAtual * horas * dias) / 1000;
    var kwhNovo = (qtd * pLed * horas * dias) / 1000;
    var kwhEcoMes = Math.max(0, kwhAtual - kwhNovo);
    var ecoMes = kwhEcoMes * tarifa;
    var ecoAno = ecoMes * 12;
    var reducao = kwhAtual > 0 ? Math.max(0, Math.round((kwhEcoMes / kwhAtual) * 100)) : 0;

    document.getElementById('lAtualKwh').textContent = Math.round(kwhAtual).toLocaleString('pt-BR') + ' kWh/mês';
    document.getElementById('lNovoKwh').textContent = Math.round(kwhNovo).toLocaleString('pt-BR') + ' kWh/mês';
    document.getElementById('lBarNew').style.width = Math.min(100, Math.max(8, Math.round((kwhNovo / Math.max(1, kwhAtual)) * 100))) + '%';
    document.getElementById('lEcoMes').textContent = 'R$ ' + Math.round(ecoMes).toLocaleString('pt-BR');
    document.getElementById('lEcoAno').textContent = 'R$ ' + Math.round(ecoAno).toLocaleString('pt-BR');
    document.getElementById('lReducao').textContent = reducao + '%';
    document.getElementById('lKwhAno').textContent = Math.round(kwhEcoMes * 12).toLocaleString('pt-BR') + ' kWh';

    var msg = 'Olá CM Instalações! Simulei um retrofit LED no site:\n' +
      '- ' + qtd + ' luminárias (' + pAtual + 'W → LED ' + pLed + 'W) · ' + horas + 'h/dia\n' +
      '- Economia estimada: R$ ' + Math.round(ecoMes).toLocaleString('pt-BR') + '/mês (' + reducao + '% de redução)\n' +
      'Gostaria de solicitar um levantamento técnico para troca de iluminação.';
    document.getElementById('lWhatsBtn').href = waUrl(msg);
  }

  ['lQtd', 'lAtual', 'lLed', 'lHoras', 'lTarifa'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', updateLed);
  });

  // INTERAÇÃO 4: Triagem de Urgência
  var triagemMap = {
    'urgente-aquecimento': {
      nivel: 'PRIORIDADE ALTA · AÇÃO IMEDIATA',
      titulo: 'Risco de aquecimento ou sobrecarga elétrica',
      orientacao: 'Evite rearmar o disjuntor repetidamente sem inspeção. Desligue cargas não essenciais no circuito afetado e solicite avaliação técnica.'
    },
    'urgente-parada': {
      nivel: 'PRIORIDADE ALTA · CONTINUIDADE',
      titulo: 'Parada de circuito, setor ou sistema de bombeamento',
      orientacao: 'Registre qual disjuntor, relé ou bomba desarmou e envie a foto do quadro pelo WhatsApp para agilizarmos o diagnóstico.'
    },
    'atencao-oscilacao': {
      nivel: 'PRIORIDADE MÉDIA · INSPEÇÃO TÉCNICA',
      titulo: 'Oscilação de tensão, queda de pressão ou vazamento',
      orientacao: 'Indica necessidade de revisão de conexões, balanceamento de fases ou inspeção de válvulas e tubulação antes que evolua para parada.'
    },
    'preventivo-ampliacao': {
      nivel: 'PLANEJAMENTO · OBRA OU PREVENTIVA',
      titulo: 'Ampliação de carga, obra nova ou manutenção programada',
      orientacao: 'Excelente momento para compatibilizar elétrica e hidráulica com cronograma fechado e sem interrupção inesperada.'
    }
  };

  function updateTriagem() {
    var sist = document.getElementById('tSistema').value;
    var sint = document.getElementById('tSintoma').value;
    var local = document.getElementById('tLocal').value;
    var info = triagemMap[sint];
    document.getElementById('tNivel').textContent = info.nivel;
    document.getElementById('tTitulo').textContent = info.titulo;
    document.getElementById('tOrientacao').textContent = info.orientacao;

    var msg = 'Olá CM Instalações! Fiz uma triagem no site:\n' +
      '- Sistema: ' + sist + ' | Ambiente: ' + local + '\n' +
      '- Classificação: ' + info.nivel + ' — ' + info.titulo + '\n' +
      'Gostaria de alinhar o atendimento técnico.';
    document.getElementById('tWhatsBtn').href = waUrl(msg);
  }

  ['tSistema', 'tSintoma', 'tLocal'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', updateTriagem);
  });

  // Init all 4 interactions
  updateQuadro();
  updateObra();
  updateLed();
  updateTriagem();

  // Subtle Niche Background Motion: electric current pulses + hydraulic micro-bubbles
  var canvas = document.getElementById('nicheMotionCanvas');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, rafId = 0;
    var sparks = [];
    var bubbles = [];

    function resize() {
      w = canvas.width = canvas.offsetWidth || 1200;
      h = canvas.height = canvas.offsetHeight || 640;
      sparks = Array.from({ length: 14 }, function (_, i) {
        return {
          x: Math.random() * w,
          y: (h * 0.14) + ((i % 5) * (h * 0.14)),
          vx: 0.45 + Math.random() * 0.65,
          len: 36 + Math.random() * 54,
          gold: i % 4 === 0
        };
      });
      bubbles = Array.from({ length: 18 }, function () {
        return {
          x: Math.random() * w,
          y: h * 0.55 + Math.random() * (h * 0.45),
          r: 1.8 + Math.random() * 3.4,
          vy: -(0.18 + Math.random() * 0.28),
          vx: 0.12 + Math.random() * 0.22
        };
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      // Electric current pulses
      for (var i = 0; i < sparks.length; i++) {
        var s = sparks[i];
        s.x += s.vx;
        if (s.x - s.len > w) s.x = -s.len;
        var g = ctx.createLinearGradient(s.x - s.len, s.y, s.x, s.y);
        g.addColorStop(0, 'rgba(56, 189, 248, 0)');
        g.addColorStop(1, s.gold ? 'rgba(245, 196, 81, 0.38)' : 'rgba(56, 189, 248, 0.36)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x - s.len, s.y);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = s.gold ? 'rgba(253, 230, 138, 0.65)' : 'rgba(186, 230, 253, 0.6)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hydraulic micro-bubbles
      for (var j = 0; j < bubbles.length; j++) {
        var b = bubbles[j];
        b.y += b.vy;
        b.x += b.vx;
        if (b.y < h * 0.45) { b.y = h + 10; b.x = Math.random() * w; }
        if (b.x > w + 10) b.x = -10;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(rafId);
      else rafId = requestAnimationFrame(draw);
    });
  }
})();
