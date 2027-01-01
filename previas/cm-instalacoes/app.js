(function () {
  'use strict';
  var WHATS = '5547984235812';
  function waUrl(msg) { return 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(msg); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.propusTrack = function (eventName, label) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', eventName, { event_category: 'cm_instalacoes', event_label: label || eventName });
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: eventName, label: label || eventName, site: 'cm-instalacoes' });
    } catch (_) {}
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-propus-track]');
    if (el) window.propusTrack(el.getAttribute('data-propus-track'), (el.textContent || '').trim().slice(0, 60));
  });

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

  var termsModal = document.getElementById('termsModal');
  document.getElementById('openTerms').addEventListener('click', function () { termsModal.hidden = false; });
  document.getElementById('closeTerms').addEventListener('click', function () { termsModal.hidden = true; });
  termsModal.addEventListener('click', function (e) { if (e.target === termsModal) termsModal.hidden = true; });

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
    });
  });

  function setSummary(id, text) {
    var el = document.getElementById(id);
    if (el) el.value = text;
  }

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
    var corrente, polos;
    if (tensao === '380') { corrente = (kwTotal * 1000) / (Math.sqrt(3) * 380 * fp); polos = '3P'; }
    else if (tensao === '220-tri') { corrente = (kwTotal * 1000) / (Math.sqrt(3) * 220 * fp); polos = '3P'; }
    else { corrente = (kwTotal * 1000) / (220 * fp); polos = '2P'; }
    var padroes = [25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
    var disj = padroes.find(function (d) { return d >= corrente * 1.15; }) || 250;
    var circTotal = Math.ceil(ilum / 12) + tom + ar + mot;
    var modulos = Math.max(12, Math.ceil((circTotal * 1.35 + 6) / 6) * 6);
    var uso = Math.max(4, Math.min(100, Math.round((corrente / disj) * 100)));
    document.getElementById('qPotencia').textContent = kwTotal.toFixed(1).replace('.', ',') + ' kW';
    document.getElementById('qCorrente').textContent = corrente.toFixed(1).replace('.', ',') + ' A';
    document.getElementById('qDisjuntor').textContent = disj + ' A (' + polos + ')';
    document.getElementById('qModulos').textContent = modulos + ' DIN';
    document.getElementById('qUso').textContent = uso + '%';
    var gauge = document.getElementById('qGauge');
    gauge.style.strokeDashoffset = String(201 - (201 * uso / 100));
    document.getElementById('quadroVisual').innerHTML =
      '<div class="breaker-slot is-main"><span>Geral</span><strong>' + disj + 'A ' + polos + '</strong></div>' +
      '<div class="breaker-slot"><span>DPS + DR</span><strong>Proteção</strong></div>' +
      '<div class="breaker-slot"><span>Iluminação</span><strong>' + Math.ceil(ilum / 12) + ' circ.</strong></div>' +
      '<div class="breaker-slot"><span>Força</span><strong>' + (tom + ar + mot) + ' circ.</strong></div>';
    var msg = 'Olá CM Instalações! Simulação preliminar de quadro elétrico:\n' +
      '- Perfil: ' + tipo + ' | Rede: ' + tensao + '\n' +
      '- Cargas: ' + ilum + ' pts iluminação, ' + tom + ' circ. tomadas, ' + ar + ' climatização, ' + mot + ' motores/bombas\n' +
      '- Estimativa: ' + kwTotal.toFixed(1).replace('.', ',') + ' kW | ' + corrente.toFixed(1).replace('.', ',') + ' A | Geral ref. ' + disj + 'A (' + polos + ')\n' +
      'Gostaria de agendar uma vistoria técnica.';
    setSummary('qSummary', msg);
    document.getElementById('qWhatsBtn').href = waUrl(msg);
  }
  ['qTipo', 'qTensao', 'qIlum', 'qTom', 'qAr', 'qMot'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updateQuadro);
  });

  function updateObra() {
    var cidade = document.getElementById('oCidade').value;
    var area = document.getElementById('oArea').value;
    var frentes = Array.from(document.querySelectorAll('#oFrentes input:checked')).map(function (c) { return c.value; });
    var checks = Array.from(document.querySelectorAll('.oCheck'));
    var marcados = checks.filter(function (c) { return c.checked; }).length;
    var pct = Math.round((marcados / checks.length) * 100);
    var err = document.getElementById('oFrontError');
    err.hidden = frentes.length > 0;
    document.getElementById('oScore').textContent = pct + '%';
    document.getElementById('oMeterFill').style.width = pct + '%';
    var circ = 301.6;
    document.getElementById('oRing').style.strokeDashoffset = String(circ - (circ * pct / 100));
    document.getElementById('oStatus').textContent = pct >= 80
      ? 'Alta prontidão técnica — levantamento pode ser objetivo.'
      : (pct >= 40 ? 'Prontidão parcial — vale alinhar o escopo antes da mobilização.' : 'Fase inicial — a visita técnica ajuda a estruturar elétrica e hidráulica.');
    var frentesTxt = frentes.length ? frentes.join(' · ') : 'A definir';
    document.getElementById('oResumo').innerHTML =
      '<div><strong>Local:</strong> ' + cidade + ' · ' + area + '</div>' +
      '<div><strong>Frentes:</strong> ' + frentesTxt + '</div>' +
      '<div><strong>Checklist:</strong> ' + marcados + ' de ' + checks.length + ' itens</div>';
    var msg = 'Olá CM Instalações! Configurei o escopo da obra no site:\n' +
      '- Cidade: ' + cidade + ' | Área: ' + area + '\n' +
      '- Frentes: ' + frentesTxt + '\n' +
      '- Prontidão: ' + pct + '% (' + marcados + '/' + checks.length + ')\n' +
      'Podemos conversar sobre visita técnica?';
    setSummary('oSummary', msg);
    var btn = document.getElementById('oWhatsBtn');
    if (frentes.length === 0) {
      btn.setAttribute('aria-disabled', 'true');
      btn.href = '#simuladores';
    } else {
      btn.removeAttribute('aria-disabled');
      btn.href = waUrl(msg);
    }
  }
  ['oCidade', 'oArea'].forEach(function (id) { document.getElementById(id).addEventListener('change', updateObra); });
  document.querySelectorAll('#oFrentes input, .oCheck').forEach(function (el) { el.addEventListener('change', updateObra); });
  document.getElementById('oWhatsBtn').addEventListener('click', function (e) {
    if (this.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      document.getElementById('oFrontError').hidden = false;
    }
  });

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
    var warn = pLed >= pAtual;
    document.getElementById('lWarn').hidden = !warn;
    var kwhAtual = (qtd * pAtual * horas * dias) / 1000;
    var kwhNovo = (qtd * pLed * horas * dias) / 1000;
    var kwhEcoMes = Math.max(0, kwhAtual - kwhNovo);
    var ecoMes = kwhEcoMes * tarifa;
    var reducao = kwhAtual > 0 ? Math.max(0, Math.round((kwhEcoMes / kwhAtual) * 100)) : 0;
    document.getElementById('lAtualKwh').textContent = Math.round(kwhAtual).toLocaleString('pt-BR') + ' kWh/mês';
    document.getElementById('lNovoKwh').textContent = Math.round(kwhNovo).toLocaleString('pt-BR') + ' kWh/mês';
    document.getElementById('lBarOld').style.width = '100%';
    document.getElementById('lBarNew').style.width = Math.min(100, Math.max(6, Math.round((kwhNovo / Math.max(1, kwhAtual)) * 100))) + '%';
    document.getElementById('lEcoMes').textContent = 'R$ ' + Math.round(ecoMes).toLocaleString('pt-BR');
    document.getElementById('lEcoAno').textContent = 'R$ ' + Math.round(ecoMes * 12).toLocaleString('pt-BR');
    document.getElementById('lReducao').textContent = reducao + '%';
    document.getElementById('lKwhAno').textContent = Math.round(kwhEcoMes * 12).toLocaleString('pt-BR') + ' kWh';
    var msg = 'Olá CM Instalações! Simulei um retrofit LED no site:\n' +
      '- ' + qtd + ' luminárias (' + pAtual + 'W para LED ' + pLed + 'W) · ' + horas + 'h/dia\n' +
      '- Economia estimada: R$ ' + Math.round(ecoMes).toLocaleString('pt-BR') + '/mês (' + reducao + '%)\n' +
      'Gostaria de um levantamento técnico.';
    setSummary('lSummary', msg);
    document.getElementById('lWhatsBtn').href = waUrl(msg);
  }
  ['lQtd', 'lAtual', 'lLed', 'lHoras', 'lTarifa'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updateLed);
  });

  var triagemMap = {
    'urgente-aquecimento': { nivel: 'PRIORIDADE ALTA', titulo: 'Risco de aquecimento ou sobrecarga', orientacao: 'Evite rearmar o disjuntor repetidamente sem inspeção. Desligue cargas não essenciais e peça avaliação técnica.', w: '92%' },
    'urgente-parada': { nivel: 'PRIORIDADE ALTA', titulo: 'Parada de circuito, setor ou bomba', orientacao: 'Anote qual disjuntor ou bomba parou e, se possível, envie uma foto do quadro.', w: '84%' },
    'atencao-oscilacao': { nivel: 'PRIORIDADE MÉDIA', titulo: 'Oscilação, pressão ou vazamento', orientacao: 'Vale revisar conexões, fases ou tubulação antes que o problema evolua.', w: '58%' },
    'preventivo-ampliacao': { nivel: 'PLANEJAMENTO', titulo: 'Ampliação, obra nova ou preventiva', orientacao: 'Bom momento para compatibilizar elétrica e hidráulica com cronograma definido.', w: '32%' }
  };
  function updateTriagem() {
    var sist = document.getElementById('tSistema').value;
    var sint = document.getElementById('tSintoma').value;
    var local = document.getElementById('tLocal').value;
    var info = triagemMap[sint];
    document.getElementById('tNivel').textContent = info.nivel;
    document.getElementById('tTitulo').textContent = info.titulo;
    document.getElementById('tOrientacao').textContent = info.orientacao;
    document.getElementById('tScale').style.width = info.w;
    var msg = 'Olá CM Instalações! Fiz uma triagem no site:\n' +
      '- Sistema: ' + sist + ' | Ambiente: ' + local + '\n' +
      '- ' + info.nivel + ' — ' + info.titulo + '\n' +
      'Gostaria de alinhar o atendimento.';
    setSummary('tSummary', msg);
    document.getElementById('tWhatsBtn').href = waUrl(msg);
  }
  ['tSistema', 'tSintoma', 'tLocal'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', updateTriagem);
  });

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-copy');
      var area = document.getElementById(id);
      var statusId = id.charAt(0) + 'CopyStatus';
      var status = document.getElementById(statusId);
      var text = area.value;
      function ok() { if (status) status.textContent = 'Resumo copiado.'; }
      function fail() {
        area.focus();
        area.select();
        if (status) status.textContent = 'Selecione o texto e copie manualmente.';
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok).catch(fail);
      } else fail();
    });
  });

  updateQuadro();
  updateObra();
  updateLed();
  updateTriagem();

  var reveals = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  var layers = Array.from(document.querySelectorAll('.photo-layer'));
  function onScroll() {
    var y = window.scrollY || 0;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = y / max;
    if (!reduce) {
      layers.forEach(function (layer) {
        layer.style.transform = 'translate3d(0,' + (y * -0.06).toFixed(1) + 'px,0) scale(1.06)';
      });
    }
    var idx = p < 0.34 ? 0 : (p < 0.68 ? 1 : 2);
    layers.forEach(function (layer, i) { layer.classList.toggle('is-on', i === idx); });
  }
  var floatBtn = document.querySelector('.wa-float');
  function toggleFloat() {
    if (!floatBtn) return;
    var past = (window.scrollY || 0) > Math.max(420, window.innerHeight * 0.72);
    floatBtn.classList.toggle('is-visible', past);
  }
  window.addEventListener('scroll', function () { onScroll(); toggleFloat(); }, { passive: true });
  onScroll();
  toggleFloat();

  var canvas = document.getElementById('nicheMotionCanvas');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, pulses = [], drops = [];
    function resize() {
      w = canvas.width = canvas.offsetWidth || 1200;
      h = canvas.height = canvas.offsetHeight || 640;
      pulses = Array.from({ length: 9 }, function (_, i) {
        return { x: Math.random() * w, y: h * (0.12 + (i % 4) * 0.16), vx: 0.35 + Math.random() * 0.45, len: 48 + Math.random() * 70, gold: i % 3 === 0 };
      });
      drops = Array.from({ length: 12 }, function () {
        return { x: Math.random() * w, y: h * 0.62 + Math.random() * h * 0.3, r: 1.4 + Math.random() * 2.4, vx: 0.25 + Math.random() * 0.35 };
      });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      pulses.forEach(function (s) {
        s.x += s.vx;
        if (s.x - s.len > w) s.x = -s.len;
        var g = ctx.createLinearGradient(s.x - s.len, s.y, s.x, s.y);
        g.addColorStop(0, 'rgba(125,211,252,0)');
        g.addColorStop(1, s.gold ? 'rgba(245,196,81,0.42)' : 'rgba(125,211,252,0.38)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(s.x - s.len, s.y);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.fillStyle = s.gold ? 'rgba(253,230,138,0.7)' : 'rgba(186,230,253,0.65)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
      drops.forEach(function (b) {
        b.x += b.vx;
        if (b.x > w + 8) b.x = -8;
        ctx.strokeStyle = 'rgba(186,230,253,0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      });
      requestAnimationFrame(draw);
    }
    resize();
    draw();
    window.addEventListener('resize', resize);
  }
})();
