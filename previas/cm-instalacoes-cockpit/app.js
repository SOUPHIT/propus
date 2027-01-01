(function () {
  'use strict';

  var clockEl = document.getElementById('liveClock');
  function tickClock() {
    var now = new Date();
    clockEl.textContent = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' BRT';
  }
  tickClock();
  setInterval(tickClock, 30000);

  // Tabs
  var tabBtns = document.querySelectorAll('.tab-btn');
  var views = document.querySelectorAll('.view');
  function switchView(name) {
    tabBtns.forEach(function (b) {
      var active = b.getAttribute('data-view') === name;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    views.forEach(function (v) {
      var show = v.id === 'view-' + name;
      v.hidden = !show;
      v.classList.toggle('is-active', show);
    });
  }
  tabBtns.forEach(function (b) {
    b.addEventListener('click', function () { switchView(b.getAttribute('data-view')); });
  });
  document.querySelectorAll('[data-jump]').forEach(function (b) {
    b.addEventListener('click', function () { switchView(b.getAttribute('data-jump')); });
  });

  // Terms modal
  var tm = document.getElementById('termsModal');
  document.getElementById('openTerms').addEventListener('click', function () { tm.hidden = false; });
  document.getElementById('closeTerms').addEventListener('click', function () { tm.hidden = true; });
  tm.addEventListener('click', function (e) { if (e.target === tm) tm.hidden = true; });

  // EXAMPLE DATA (clearly labeled as example)
  var alerts = [
    { id: 1, level: 'high', tag: 'URGENTE · MATERIAIS', title: 'Cabo flexível 16mm² abaixo do mínimo (exemplo)', desc: 'Obra Galpão Logístico Gaspar precisa de 180m para etapa de força amanhã.', done: false },
    { id: 2, level: 'med', tag: 'NR-10 · EQUIPE', title: 'Reciclagem NR-10 de 1 eletricista vence em 18 dias', desc: 'Agendar renovação para manter 100% da equipe apta em plantas industriais.', done: false },
    { id: 3, level: 'med', tag: 'COMERCIAL · FOLLOW-UP', title: 'Orçamento Retrofit LED Indaial sem retorno há 4 dias', desc: 'Valor exemplo R$ 34.000 — enviar resumo técnico atualizado ao responsável.', done: false }
  ];

  function renderAlerts() {
    var list = document.getElementById('alertList');
    var pendentes = alerts.filter(function (a) { return !a.done; }).length;
    document.getElementById('alertCount').textContent = pendentes + ' pendentes';
    list.innerHTML = alerts.map(function (a) {
      var cls = a.level === 'high' ? 'tag-high' : 'tag-med';
      return '<div class="alert-item ' + (a.done ? 'is-done' : '') + '">' +
        '<div><span class="alert-tag ' + cls + '">' + a.tag + '</span><strong>' + a.title + '</strong><p class="obra-meta">' + a.desc + '</p></div>' +
        '<button class="btn ' + (a.done ? 'btn-ghost' : 'btn-primary') + '" type="button" data-alert="' + a.id + '">' + (a.done ? 'Resolvido' : 'Marcar tratado') + '</button>' +
      '</div>';
    }).join('');
    list.querySelectorAll('[data-alert]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-alert'));
        var item = alerts.find(function (x) { return x.id === id; });
        if (item) { item.done = !item.done; renderAlerts(); }
      });
    });
  }

  var regions = [
    { city: 'Blumenau (Sede Itoupava)', pct: 45, label: '2 obras · 4 técnicos' },
    { city: 'Gaspar & Indaial', pct: 30, label: '2 obras · 3 técnicos' },
    { city: 'Eixo Joinville / Araquari', pct: 25, label: '1 obra · 2 técnicos' }
  ];
  document.getElementById('regionBars').innerHTML = regions.map(function (r) {
    return '<div><div class="bar-row-head"><span>' + r.city + '</span><strong>' + r.label + '</strong></div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + r.pct + '%"></div></div></div>';
  }).join('');

  var obras = [
    { id: 1, nome: 'Galpão Industrial BR-470 (Exemplo)', cidade: 'Gaspar', tipo: 'Integrada', equipe: '3 eletricistas + 2 encanadores', pct: 68, status: 'Em execução' },
    { id: 2, nome: 'Retrofit LED Pavilhão Têxtil (Exemplo)', cidade: 'Blumenau', tipo: 'Elétrica', equipe: '2 eletricistas', pct: 85, status: 'Em execução' },
    { id: 3, nome: 'Prumada Hidráulica & Recalque (Exemplo)', cidade: 'Indaial', tipo: 'Hidráulica', equipe: '2 encanadores', pct: 45, status: 'Atenção' },
    { id: 4, nome: 'Quadro QGBT & Força Galpão Norte (Exemplo)', cidade: 'Araquari', tipo: 'Elétrica', equipe: '2 eletricistas', pct: 55, status: 'Em execução' },
    { id: 5, nome: 'Edifício Comercial Centro (Exemplo)', cidade: 'Blumenau', tipo: 'Integrada', equipe: '2 eletricistas + 1 encanador', pct: 30, status: 'Vistoria' }
  ];
  var currentFilter = 'todas';

  function renderObras() {
    var grid = document.getElementById('obrasGrid');
    var list = obras.filter(function (o) { return currentFilter === 'todas' || o.tipo === currentFilter; });
    grid.innerHTML = list.map(function (o) {
      var tagCls = o.status === 'Atenção' ? 'tag-med' : 'tag-ok';
      return '<article class="obra-card">' +
        '<div class="obra-top"><div><strong>' + o.nome + '</strong><p class="obra-meta">' + o.cidade + ' · ' + o.tipo + ' · ' + o.equipe + '</p></div><span class="alert-tag ' + tagCls + '">' + o.status + '</span></div>' +
        '<div><div class="bar-row-head"><span>Avanço físico</span><strong>' + o.pct + '%</strong></div><div class="bar-track"><div class="bar-fill gold" style="width:' + o.pct + '%"></div></div></div>' +
        '<div><button class="btn btn-ghost" type="button" data-step="' + o.id + '">+10% Avançar etapa (simulação)</button></div>' +
      '</article>';
    }).join('');
    grid.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-step'));
        var o = obras.find(function (x) { return x.id === id; });
        if (o) {
          o.pct = Math.min(100, o.pct + 10);
          if (o.pct === 100) o.status = 'Concluída';
          renderObras();
        }
      });
    });
  }

  document.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentFilter = btn.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function (p) { p.classList.toggle('is-active', p === btn); });
      renderObras();
    });
  });

  // OS & Materiais & NR-10
  var osData = [
    { id: 'OS-204', title: 'Reaperto e termografia QGBT (Exemplo)', local: 'Blumenau', prio: 'Preventiva', done: false },
    { id: 'OS-205', title: 'Troca de bomba de recalque 3CV (Exemplo)', local: 'Gaspar', prio: 'Corretiva', done: false },
    { id: 'OS-206', title: 'Balanceamento de fases galpão (Exemplo)', local: 'Indaial', prio: 'Preventiva', done: true }
  ];
  function renderOs() {
    var el = document.getElementById('osList');
    el.innerHTML = osData.map(function (o, idx) {
      return '<div class="row-item ' + (o.done ? 'is-done' : '') + '">' +
        '<div><span class="alert-tag ' + (o.prio === 'Corretiva' ? 'tag-high' : 'tag-ok') + '">' + o.id + ' · ' + o.prio + '</span><strong>' + o.title + '</strong><p class="obra-meta">' + o.local + '</p></div>' +
        '<button class="btn ' + (o.done ? 'btn-ghost' : 'btn-primary') + '" type="button" data-os="' + idx + '">' + (o.done ? 'Concluída' : 'Baixar OS') + '</button>' +
      '</div>';
    }).join('');
    el.querySelectorAll('[data-os]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = Number(btn.getAttribute('data-os'));
        osData[i].done = !osData[i].done;
        renderOs();
      });
    });
  }

  document.getElementById('matList').innerHTML = [
    { item: 'Cabo flexível 16mm² (preto/azul)', qtd: '45m em estoque · mín. 200m', cls: 'tag-high', st: 'Repor' },
    { item: 'Disjuntor DIN 63A Tripolar Curva C', qtd: '4 un. · mín. 6 un.', cls: 'tag-med', st: 'Atenção' },
    { item: 'Tubo PPR 32mm + conexões água quente', qtd: '28 barras · estoque ok', cls: 'tag-ok', st: 'OK' }
  ].map(function (m) {
    return '<div class="row-item"><div><strong>' + m.item + '</strong><p class="obra-meta">' + m.qtd + '</p></div><span class="alert-tag ' + m.cls + '">' + m.st + '</span></div>';
  }).join('');

  document.getElementById('nr10List').innerHTML = [
    { k: 'Certificados NR-10', v: '7 de 8 em dia' },
    { k: 'Luvas isolantes / EPIs', v: '100% inspecionados' },
    { k: 'Bloqueio LOTO em campo', v: 'Ativo em 5 obras' },
    { k: 'Testes estanqueidade', v: 'Checklist 100% digital' }
  ].map(function (n) {
    return '<div class="nr10-box"><span class="obra-meta">' + n.k + '</span><br><strong>' + n.v + '</strong></div>';
  }).join('');

  // Margem por obra
  var margens = [
    { obra: 'Galpão Industrial Gaspar (Ex.)', orcado: 'R$ 92.000', margem: 26 },
    { obra: 'Retrofit LED Blumenau (Ex.)', orcado: 'R$ 48.000', margem: 29 },
    { obra: 'Rede Hidráulica Indaial (Ex.)', orcado: 'R$ 36.000', margem: 19 },
    { obra: 'QGBT Galpão Araquari (Ex.)', orcado: 'R$ 54.000', margem: 25 }
  ];
  document.getElementById('marginBars').innerHTML = margens.map(function (m) {
    return '<div><div class="bar-row-head"><span>' + m.obra + ' (' + m.orcado + ')</span><strong>' + m.margem + '% margem</strong></div>' +
      '<div class="bar-track"><div class="bar-fill gold" style="width:' + Math.min(100, m.margem * 2.5) + '%"></div></div></div>';
  }).join('');

  function updateSim() {
    var val = Number(document.getElementById('simValor').value);
    var mat = Number(document.getElementById('simMat').value);
    var mo = Number(document.getElementById('simMo').value);
    var imp = Number(document.getElementById('simImp').value);
    document.getElementById('simValorOut').textContent = 'R$ ' + val.toLocaleString('pt-BR');
    document.getElementById('simMatOut').textContent = mat + '%';
    document.getElementById('simMoOut').textContent = mo + '%';
    document.getElementById('simImpOut').textContent = imp + '%';
    var pct = 100 - mat - mo - imp;
    var lucro = Math.round(val * (pct / 100));
    document.getElementById('simLucro').textContent = 'R$ ' + lucro.toLocaleString('pt-BR');
    document.getElementById('simPct').textContent = pct.toFixed(1).replace('.', ',') + '%';
  }
  ['simValor', 'simMat', 'simMo', 'simImp'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', updateSim);
  });

  // Funil Comercial
  var stages = ['Visita Técnica', 'Orçamento Enviado', 'Negociação', 'Fechado'];
  var deals = [
    { id: 1, nome: 'Indústria Metalúrgica (Ex.)', cidade: 'Blumenau', valor: 68000, stageIdx: 1 },
    { id: 2, nome: 'Retrofit LED Galpão (Ex.)', cidade: 'Indaial', valor: 34000, stageIdx: 2 },
    { id: 3, nome: 'Obra Elétrica + Hidráulica (Ex.)', cidade: 'Joinville', valor: 84000, stageIdx: 0 }
  ];
  function renderFunil() {
    var grid = document.getElementById('funilGrid');
    var tot = deals.reduce(function (acc, d) { return acc + d.valor; }, 0);
    document.getElementById('funilTotal').textContent = 'Total (exemplo): R$ ' + tot.toLocaleString('pt-BR');
    grid.innerHTML = deals.map(function (d) {
      return '<article class="deal-card">' +
        '<span class="alert-tag tag-med">' + stages[d.stageIdx] + '</span>' +
        '<strong>' + d.nome + '</strong>' +
        '<span class="obra-meta">' + d.cidade + '</span>' +
        '<strong class="deal-val">R$ ' + d.valor.toLocaleString('pt-BR') + '</strong>' +
        '<button class="btn btn-primary" type="button" data-deal="' + d.id + '">' + (d.stageIdx < 3 ? 'Avançar etapa &rarr;' : 'Fechado') + '</button>' +
      '</article>';
    }).join('');
    grid.querySelectorAll('[data-deal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = Number(btn.getAttribute('data-deal'));
        var d = deals.find(function (x) { return x.id === id; });
        if (d && d.stageIdx < 3) { d.stageIdx += 1; renderFunil(); }
      });
    });
  }

  renderAlerts();
  renderObras();
  renderOs();
  updateSim();
  renderFunil();

  // Kaizen v2 — dados de exemplo
  var venc = [
    { nome: 'Eletricista A (exemplo)', doc: 'Reciclagem NR-10', dias: 18 },
    { nome: 'Eletricista B (exemplo)', doc: 'ASO', dias: 26 },
    { nome: 'Encanador C (exemplo)', doc: 'ASO', dias: 74 },
    { nome: 'Eletricista D (exemplo)', doc: 'NR-10', dias: 140 }
  ];
  document.getElementById('vencList').innerHTML = venc.map(function (v) {
    var cls = v.dias <= 30 ? 'tag-med' : 'tag-ok';
    var label = v.dias <= 30 ? 'Vence em ' + v.dias + ' dias' : 'Em dia · ' + v.dias + ' dias';
    return '<div class="row-item"><div><strong>' + v.nome + '</strong><p class="obra-meta">' + v.doc + '</p></div><span class="alert-tag ' + cls + '">' + label + '</span></div>';
  }).join('');

  var stocks = [
    { item: 'Cabo flexível 16mm²', atual: 45, min: 200, un: 'm' },
    { item: 'Disjuntor DIN 63A tripolar', atual: 4, min: 6, un: 'un.' },
    { item: 'Tubo PPR 32mm', atual: 28, min: 12, un: 'barras' }
  ];
  document.getElementById('matList').innerHTML = stocks.map(function (m) {
    var pct = Math.min(100, Math.round((m.atual / m.min) * 100));
    var low = m.atual < m.min;
    return '<div class="row-item"><div style="flex:1"><strong>' + m.item + '</strong><p class="obra-meta">' + m.atual + ' ' + m.un + ' · mínimo ' + m.min + ' ' + m.un + '</p><div class="stock-bar ' + (low ? '' : 'ok') + '"><i style="width:' + pct + '%"></i></div></div><span class="alert-tag ' + (low ? 'tag-high' : 'tag-ok') + '">' + (low ? 'Abaixo do mínimo' : 'OK') + '</span></div>';
  }).join('');

  var curvas = {
    gaspar: { plan: [0, 12, 28, 48, 68, 84, 100], fis: [0, 10, 24, 46, 68], fin: [0, 8, 22, 40, 61], note: 'Exemplo: físico em 68% e financeiro em 61%. Diferença pequena, obra no ritmo.' },
    indaial: { plan: [0, 15, 34, 55, 74, 90, 100], fis: [0, 9, 20, 33, 45], fin: [0, 14, 30, 46, 58], note: 'Exemplo: físico em 45% contra planejado de 74% no mesmo ponto. Prazo em atenção e financeiro adiantado em relação ao físico.' },
    blumenau: { plan: [0, 18, 38, 58, 76, 90, 100], fis: [0, 20, 42, 64, 85], fin: [0, 16, 36, 58, 80], note: 'Exemplo: físico em 85%, à frente do planejado.' }
  };
  function pathOf(arr, maxLen) {
    var w = 560, h = 190, left = 48, top = 24;
    return arr.map(function (v, i) {
      var x = left + (i / (maxLen - 1)) * w;
      var y = top + h - (v / 100) * h;
      return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }).join(' ');
  }
  function renderCurva() {
    var key = document.getElementById('curvaObra').value;
    var c = curvas[key];
    var svg = document.getElementById('curvaS');
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var y = 24 + 190 - (g * 190 / 4);
      grid += '<line x1="48" y1="' + y + '" x2="608" y2="' + y + '" stroke="rgba(147,197,253,.16)"/>';
      grid += '<text x="8" y="' + (y + 4) + '" fill="#9ec0e8" font-size="11">' + (g * 25) + '%</text>';
    }
    svg.innerHTML = grid +
      '<path d="' + pathOf(c.plan, c.plan.length) + '" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/>' +
      '<path d="' + pathOf(c.fis, c.plan.length) + '" fill="none" stroke="#38bdf8" stroke-width="3"/>' +
      '<path d="' + pathOf(c.fin, c.plan.length) + '" fill="none" stroke="#f5c451" stroke-width="3"/>';
    document.getElementById('curvaNote').textContent = c.note;
  }
  document.getElementById('curvaObra').addEventListener('change', renderCurva);
  renderCurva();

  function renderFunilMetrics() {
    var counts = [0, 0, 0, 0];
    deals.forEach(function (d) { counts[d.stageIdx] += 1; });
    var abertos = deals.filter(function (d) { return d.stageIdx < 3; });
    var pesos = [0.2, 0.45, 0.7, 1];
    var previsao = deals.reduce(function (acc, d) { return acc + d.valor * pesos[d.stageIdx]; }, 0);
    var fechados = counts[3];
    var conv = deals.length ? Math.round((fechados / deals.length) * 100) : 0;
    document.getElementById('funilMetrics').innerHTML =
      '<div><span>Taxa de fechamento (exemplo)</span><strong>' + conv + '%</strong></div>' +
      '<div><span>Propostas em aberto</span><strong>' + abertos.length + '</strong></div>' +
      '<div><span>Previsão ponderada</span><strong>R$ ' + Math.round(previsao).toLocaleString('pt-BR') + '</strong></div>' +
      '<div><span>Pesos usados</span><strong>20% · 45% · 70% · 100%</strong></div>';
  }
  var _renderFunil = renderFunil;
  renderFunil = function () { _renderFunil(); renderFunilMetrics(); };
  renderFunilMetrics();


  // Subtle background motion
  var cv = document.getElementById('bgPulse');
  var red = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cv && !red) {
    var cx = cv.getContext('2d');
    var w = 0, h = 0, pts = [];
    function rs() {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
      pts = Array.from({ length: 12 }, function (_, i) {
        return { x: Math.random() * w, y: (i + 1) * (h / 13), vx: 0.35 + Math.random() * 0.4, len: 40 + Math.random() * 40 };
      });
    }
    function loop() {
      cx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx;
        if (p.x - p.len > w) p.x = -p.len;
        var g = cx.createLinearGradient(p.x - p.len, p.y, p.x, p.y);
        g.addColorStop(0, 'rgba(56,189,248,0)');
        g.addColorStop(1, 'rgba(56,189,248,0.28)');
        cx.strokeStyle = g;
        cx.lineWidth = 1.3;
        cx.beginPath(); cx.moveTo(p.x - p.len, p.y); cx.lineTo(p.x, p.y); cx.stroke();
      }
      requestAnimationFrame(loop);
    }
    rs(); loop();
    window.addEventListener('resize', rs);
  }
})();
