/* Cockpit Operacional · Armazém de Fertilizantes SFS — simulação com DADOS ILUSTRATIVOS */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n, d) { return Number(n).toLocaleString("pt-BR", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Limite ilustrativo de quebra (não é parâmetro oficial)
  var LIM_QUEBRA = 0.5;

  var BX = function (nome, p, t, cap, u, risco, lote, di, cli, acao) {
    return { nome: nome, p: p, t: t, cap: cap, u: u, risco: risco, lote: lote, di: di, cli: cli, acao: acao };
  };
  var S = {
    normal: {
      desc: "Fluxo equilibrado: transferência porto–armazém no ritmo previsto, quebra dentro do limite ilustrativo, boxes protegidos e expedição em dia.",
      status: ["ok", "Operação estável"], ur: 72, urS: "Faixa estável · ilustrativa",
      navio: ["Navio ilustrativo · fertilizante a granel", 64, 22400, 35000, "Ureia", "Descarregando", "ok"],
      viag: [118, 140, 6, 310], placa: "RKM-3D27", ticket: 73108, pesoTk: 34.8,
      porto: 4120.6, arm: 4112.9, qStatus: "Dentro do limite ilustrativo de " + fmt(LIM_QUEBRA, 1) + "% · sem divergência relevante.", qLv: "ok",
      boxes: [
        BX("Ureia", "ureia", 9800, 12000, 0.42, "ok", "UR-2411", "DI 26/0412-8", "Cliente A", "Manter cobertura e monitoramento de umidade; giro normal."),
        BX("KCl", "kcl", 11200, 14000, 0.35, "ok", "KC-1187", "DI 26/0398-1", "Cliente B", "Segregar por cliente; sem ação necessária."),
        BX("MAP", "map", 7400, 11000, 0.51, "ok", "MP-0932", "DI 26/0405-3", "Cliente A", "Manter segregação física do KCl e da ureia."),
        BX("SSP", "ssp", 5600, 10000, 1.80, "ok", "SS-0517", "DI 26/0371-6", "Cliente C", "Giro normal; conferir pesagem na saída."),
        BX("Sulfato de Amônio", "sa", 6900, 10000, 0.38, "ok", "SA-0664", "DI 26/0389-0", "Cliente B", "Manter distância de produtos alcalinos; sem ação."),
        BX("NPK Misturado", "npk", 3200, 8000, 0.60, "ok", "NK-0208", "Ordem M-118", "Cliente C", "Produzido sob ordem; expedir em até 72 h (ilustrativo).")
      ],
      l1: 46, l2: 22, meta: 40, bb: 612, sacos: 14800, afer: "Dentro da tolerância · 1.002 kg/BB", mist: "Fórmula 04-14-08 em produção",
      emb: [78, 64, 71],
      ord: [31, 46, 2140], patio: 7, perm: 34, agend: 9, liber: "Em dia", expSt: ["No prazo", "ok"],
      docas: [["Doca 01", "ocupada", "Carregando", "BB · Cliente A"], ["Doca 02", "ocupada", "Carregando", "BB · Cliente C"], ["Doca 03", "livre", "Livre", "Próxima: 15h10"]],
      carreg: [["Carregadeira 01", "ocupada", "Carregando", "Granel · KCl"], ["Carregadeira 02", "livre", "Livre", "Próxima: 15h00"]],
      ordens: [["EXP-3311", "Cliente A", "DI 26/0412-8 · UR-2411", "Ureia", "Big bag 1.000 kg", "120 t", "ok", "Concluída"], ["EXP-3312", "Cliente B", "DI 26/0398-1 · KC-1187", "KCl", "Granel", "38 t", "run", "Carregando"], ["EXP-3313", "Cliente C", "Ordem M-118 · NK-0208", "NPK 04-14-08", "Sacaria 50 kg", "26 t", "wait", "Agendada"], ["EXP-3314", "Cliente C", "DI 26/0371-6 · SS-0517", "SSP", "Granel", "34 t", "ok", "Concluída"]],
      alertas: [["info", "14:30", "OCR leu a placa na balança do armazém e emitiu o ticket digital sem digitação."], ["ok", "14:21", "Quebra porto × armazém dentro do limite ilustrativo."], ["ok", "14:08", "Boxes com umidade dentro da faixa; risco de empedramento baixo."]],
      g: ["Navio ilustrativo com 64% descarregado; quebra acumulada dentro do limite.", "Saldo por cliente e DI atualizado a cada ticket da balança, sem consolidação manual.", "Umidade relativa ilustrativa em 72%; nenhum box em risco.", "Turno B assumiu com 7 caminhões no pátio e 15 ordens de expedição pendentes."]
    },
    navio: {
      desc: "Navio em descarga no Porto de SFS: transferência intensa para o armazém, balança com alto volume e conferência de quebra viagem a viagem.",
      status: ["warn", "Atenção · pico de recebimento"], ur: 76, urS: "Faixa estável · ilustrativa",
      navio: ["Navio ilustrativo · fertilizante a granel", 37, 20350, 55000, "KCl", "Descarga intensa", "warn"],
      viag: [164, 260, 14, 690], placa: "QPT-8F41", ticket: 73622, pesoTk: 36.2,
      porto: 6890.4, arm: 6841.7, qStatus: "Diferença acima do limite ilustrativo de " + fmt(LIM_QUEBRA, 1) + "%: revisar lonas, derrames na transferência e aferição das balanças.", qLv: "warn",
      boxes: [
        BX("Ureia", "ureia", 9400, 12000, 0.44, "ok", "UR-2411", "DI 26/0412-8", "Cliente A", "Manter cobertura; prioridade do box para a ureia do próximo navio."),
        BX("KCl", "kcl", 12900, 14000, 0.36, "ok", "KC-1204", "DI 26/0431-2", "Cliente B", "Recebendo KCl do navio; acompanhar espaço disponível."),
        BX("MAP", "map", 7600, 11000, 0.50, "ok", "MP-0932", "DI 26/0405-3", "Cliente A", "Sem ação necessária."),
        BX("SSP", "ssp", 5200, 10000, 1.75, "ok", "SS-0517", "DI 26/0371-6", "Cliente C", "Giro normal."),
        BX("Sulfato de Amônio", "sa", 8800, 10000, 0.40, "warn", "SA-0671", "DI 26/0427-5", "Cliente D", "Ocupação alta: planejar expedição antes do próximo recebimento."),
        BX("NPK Misturado", "npk", 2900, 8000, 0.62, "ok", "NK-0208", "Ordem M-118", "Cliente C", "Expedir conforme ordens.")
      ],
      l1: 38, l2: 18, meta: 40, bb: 498, sacos: 12100, afer: "Dentro da tolerância · 1.001 kg/BB", mist: "Mistura reduzida · prioridade ao recebimento",
      emb: [66, 58, 63],
      ord: [22, 44, 1520], patio: 11, perm: 41, agend: 12, liber: "Em dia", expSt: ["No prazo", "ok"],
      docas: [["Doca 01", "ocupada", "Carregando", "BB · Cliente C"], ["Doca 02", "livre", "Livre", "Empilhadeira no recebimento"], ["Doca 03", "livre", "Livre", "Próxima: 15h40"]],
      carreg: [["Carregadeira 01", "ocupada", "Carregando", "Granel · SSP"], ["Carregadeira 02", "parada", "Apoio interno", "Movendo KCl recebido"]],
      ordens: [["EXP-3320", "Cliente B", "DI 26/0431-2 · KC-1204", "KCl", "Granel", "36 t", "wait", "Aguardando"], ["EXP-3321", "Cliente C", "DI 26/0371-6 · SS-0517", "SSP", "Granel", "32 t", "run", "Carregando"], ["EXP-3322", "Cliente C", "Ordem M-118 · NK-0208", "NPK 04-14-08", "Big bag 1.200 kg", "48 t", "run", "Carregando"], ["EXP-3319", "Cliente D", "DI 26/0427-5 · SA-0671", "Sulfato de Amônio", "Granel", "35 t", "ok", "Concluída"]],
      alertas: [["warn", "14:31", "Quebra porto × armazém acima do limite ilustrativo: conferir lonas e derrames na transferência."], ["warn", "14:24", "Box de Sulfato de Amônio com ocupação alta antes do próximo recebimento."], ["info", "14:10", "14 caminhões em trânsito entre o porto e o armazém."]],
      g: ["Navio ilustrativo com 37% descarregado; fechamento parcial aponta quebra acima do limite.", "Entradas por DI do navio lançadas automaticamente pelo ticket da balança.", "Umidade sob controle; atenção à cobertura dos boxes durante o recebimento.", "Turno B acompanha 164 de 260 viagens previstas do navio."]
    },
    umidade: {
      desc: "Umidade relativa alta em SFS: Box Ureia com risco alto de empedramento. Priorizar proteção do box e antecipar ensaque e expedição.",
      status: ["crit", "Crítico · risco de empedramento"], ur: 91, urS: "Umidade alta · ilustrativa",
      navio: ["Navio ilustrativo · fertilizante a granel", 82, 28700, 35000, "Ureia", "Descarga lenta", "warn"],
      viag: [129, 150, 4, 240], placa: "MLF-2B90", ticket: 73455, pesoTk: 33.9,
      porto: 4380.2, arm: 4371.5, qStatus: "Dentro do limite ilustrativo de " + fmt(LIM_QUEBRA, 1) + "%.", qLv: "ok",
      boxes: [
        BX("Ureia", "ureia", 10100, 12000, 0.95, "crit", "UR-2419", "DI 26/0440-7", "Cliente A", "Cobrir com lona, fechar acessos de ar úmido e priorizar ensaque/expedição deste lote."),
        BX("KCl", "kcl", 11000, 14000, 0.48, "warn", "KC-1187", "DI 26/0398-1", "Cliente B", "Monitorar umidade; manter cobertura."),
        BX("MAP", "map", 7300, 11000, 0.58, "ok", "MP-0932", "DI 26/0405-3", "Cliente A", "Manter segregação."),
        BX("SSP", "ssp", 5500, 10000, 1.92, "warn", "SS-0517", "DI 26/0371-6", "Cliente C", "Umidade subindo: verificar lona e drenagem do box."),
        BX("Sulfato de Amônio", "sa", 6800, 10000, 0.52, "warn", "SA-0664", "DI 26/0389-0", "Cliente B", "Produto higroscópico: manter cobertura e acompanhar."),
        BX("NPK Misturado", "npk", 3400, 8000, 0.71, "warn", "NK-0211", "Ordem M-121", "Cliente C", "Ensacar logo após a mistura para evitar absorção de umidade.")
      ],
      l1: 52, l2: 26, meta: 45, bb: 704, sacos: 16200, afer: "Dentro da tolerância · 1.003 kg/BB", mist: "Ensaque da ureia priorizado",
      emb: [41, 55, 60],
      ord: [28, 42, 1980], patio: 8, perm: 37, agend: 10, liber: "Em dia", expSt: ["No prazo", "ok"],
      docas: [["Doca 01", "ocupada", "Carregando", "BB ureia · Cliente A"], ["Doca 02", "ocupada", "Carregando", "BB ureia · Cliente A"], ["Doca 03", "ocupada", "Carregando", "Sacaria · Cliente C"]],
      carreg: [["Carregadeira 01", "ocupada", "Carregando", "Granel ureia"], ["Carregadeira 02", "livre", "Livre", "Próxima: 15h20"]],
      ordens: [["EXP-3330", "Cliente A", "DI 26/0440-7 · UR-2419", "Ureia", "Big bag 1.000 kg", "96 t", "run", "Prioritária"], ["EXP-3331", "Cliente A", "DI 26/0440-7 · UR-2419", "Ureia", "Granel", "37 t", "run", "Carregando"], ["EXP-3332", "Cliente C", "Ordem M-121 · NK-0211", "NPK 04-14-08", "Sacaria 50 kg", "24 t", "run", "Carregando"], ["EXP-3333", "Cliente B", "DI 26/0398-1 · KC-1187", "KCl", "Granel", "35 t", "wait", "Agendada"]],
      alertas: [["crit", "14:32", "Box Ureia com risco alto de empedramento: cobrir e priorizar ensaque e expedição."], ["warn", "14:26", "Umidade relativa ilustrativa em 91% em SFS."], ["warn", "14:15", "Estoque de big bags vazios em 41%: repor para sustentar o ensaque prioritário."]],
      g: ["Navio de ureia com descarga lenta por causa da umidade; acompanhar proteção da carga.", "Lote UR-2419 do Cliente A marcado como prioritário para saída.", "Risco alto no Box Ureia; SSP, Sulfato de Amônio e NPK em atenção.", "Turno B orientado a cobrir boxes e antecipar o ensaque da ureia."]
    },
    expedicao: {
      desc: "Pico de safra na expedição: docas de big bag e carregadeiras a granel ocupadas, pátio cheio e permanência média de caminhões acima do padrão.",
      status: ["warn", "Atenção · fila na expedição"], ur: 74, urS: "Faixa estável · ilustrativa",
      navio: ["Navio ilustrativo · fertilizante a granel", 95, 42750, 45000, "MAP", "Finalizando descarga", "ok"],
      viag: [141, 148, 2, 180], placa: "PXC-6H15", ticket: 73901, pesoTk: 35.4,
      porto: 5210.8, arm: 5201.3, qStatus: "Dentro do limite ilustrativo de " + fmt(LIM_QUEBRA, 1) + "%.", qLv: "ok",
      boxes: [
        BX("Ureia", "ureia", 7200, 12000, 0.41, "ok", "UR-2411", "DI 26/0412-8", "Cliente A", "Saída intensa; manter registro por DI."),
        BX("KCl", "kcl", 8300, 14000, 0.34, "ok", "KC-1187", "DI 26/0398-1", "Cliente B", "Saída intensa a granel."),
        BX("MAP", "map", 9200, 11000, 0.49, "ok", "MP-0940", "DI 26/0436-9", "Cliente D", "Recebido do navio; liberar para mistura."),
        BX("SSP", "ssp", 4100, 10000, 1.78, "ok", "SS-0517", "DI 26/0371-6", "Cliente C", "Giro alto."),
        BX("Sulfato de Amônio", "sa", 5300, 10000, 0.37, "ok", "SA-0664", "DI 26/0389-0", "Cliente B", "Giro normal."),
        BX("NPK Misturado", "npk", 5100, 8000, 0.59, "ok", "NK-0214", "Ordem M-124", "Cliente D", "Produção sob demanda da safra.")
      ],
      l1: 58, l2: 31, meta: 50, bb: 842, sacos: 21500, afer: "1 big bag fora da tolerância · reensacado", mist: "Fórmulas 02-20-20 e 04-14-08",
      emb: [33, 29, 38],
      ord: [39, 72, 3260], patio: 26, perm: 78, agend: 21, liber: "3 ordens retidas", expSt: ["Fila acima do padrão", "warn"],
      docas: [["Doca 01", "fila", "Fila · 4", "BB · Cliente A"], ["Doca 02", "fila", "Fila · 3", "BB · Cliente D"], ["Doca 03", "fila", "Fila · 2", "Sacaria · Cliente C"]],
      carreg: [["Carregadeira 01", "fila", "Fila · 5", "Granel · KCl"], ["Carregadeira 02", "fila", "Fila · 4", "Granel · Ureia"]],
      ordens: [["EXP-3341", "Cliente B", "DI 26/0398-1 · KC-1187", "KCl", "Granel", "38 t", "run", "Carregando"], ["EXP-3342", "Cliente A", "DI 26/0412-8 · UR-2411", "Ureia", "Big bag 1.000 kg", "72 t", "wait", "Na fila"], ["EXP-3343", "Cliente D", "Ordem M-124 · NK-0214", "NPK 02-20-20", "Big bag 1.200 kg", "60 t", "wait", "Na fila"], ["EXP-3344", "Cliente C", "DI 26/0371-6 · SS-0517", "SSP", "Sacaria 50 kg", "25 t", "wait", "Retida · documento"], ["EXP-3345", "Cliente D", "DI 26/0436-9 · MP-0940", "MAP", "Granel", "36 t", "ok", "Concluída"]],
      alertas: [["warn", "14:31", "26 caminhões no pátio; permanência média de 78 min acima do padrão ilustrativo."], ["warn", "14:25", "3 ordens retidas na liberação documental."], ["warn", "14:12", "Estoque de big bags e sacaria abaixo de 35%: risco de parar o ensaque."]],
      g: ["Navio de MAP finalizando; fechamento de quebra dentro do limite.", "Saldo por cliente caindo rápido com a saída da safra; conferir reservas por DI.", "Umidade estável; foco na fila de expedição.", "Turno B com 26 caminhões no pátio e 33 ordens pendentes."]
    }
  };

  var cur = "normal", sel = 0, tick = 0, paused = reduce;
  var clockSec = 14 * 3600 + 32 * 60 + 8;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function renderClock() {
    var s = clockSec % 86400;
    $("clock").textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }
  function jit(base, amp, phase) { return paused ? base : base + Math.sin(tick * 0.7 + phase) * amp; }
  var riskName = { ok: "Baixo", warn: "Médio", crit: "Alto" };

  function renderBoxes(d) {
    $("boxes").innerHTML = d.boxes.map(function (b, i) {
      var pct = Math.round(b.t / b.cap * 100);
      var u = Math.max(0, jit(b.u, 0.015, i));
      return '<button type="button" class="box" data-i="' + i + '" aria-pressed="' + (i === sel) + '"' + (b.risco === "crit" ? ' data-alert="crit"' : "") + ' aria-label="' + b.nome + ", " + fmt(b.t) + " toneladas, risco " + riskName[b.risco] + '">' +
        (b.risco === "crit" ? '<span class="box-flag">ALERTA</span>' : "") +
        '<span class="box-name">' + b.nome + '</span>' +
        '<span class="box-body"><span class="box-fill p-' + b.p + '" style="height:' + pct + '%"></span><span class="box-pct">' + pct + '%</span></span>' +
        '<span class="box-t">' + fmt(b.t) + ' t</span>' +
        '<span class="box-read"><span>Umid. ' + fmt(u, 2) + '%</span></span>' +
        '<span class="box-risk" data-r="' + b.risco + '">' + riskName[b.risco] + '</span></button>';
    }).join("");
    var b = d.boxes[sel], pct = Math.round(b.t / b.cap * 100);
    var det = $("boxDetail");
    if (b.risco === "crit") det.setAttribute("data-alert", "crit"); else det.removeAttribute("data-alert");
    det.innerHTML = '<div class="sd-h"><h3>Box ' + b.nome + '</h3><span>Detalhe ilustrativo · risco de empedramento: ' + riskName[b.risco].toLowerCase() + '</span></div>' +
      '<dl class="sd-grid">' +
      '<div><dt>Estoque</dt><dd>' + fmt(b.t) + ' t</dd></div>' +
      '<div><dt>Ocupação</dt><dd>' + pct + '% de ' + fmt(b.cap) + ' t</dd></div>' +
      '<div><dt>Umidade do produto</dt><dd>' + fmt(b.u, 2) + '%</dd></div>' +
      '<div><dt>Lote</dt><dd>' + b.lote + '</dd></div>' +
      '<div><dt>DI / origem</dt><dd>' + b.di + '</dd></div>' +
      '<div><dt>Cliente / segregação</dt><dd>' + b.cli + '</dd></div>' +
      '</dl><p class="sd-acao"><strong>Ação recomendada:</strong> ' + b.acao + '</p>';
  }

  function series(base, amp, ph, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var v = base + Math.sin(i * 0.55 + ph) * amp + Math.sin(i * 1.37 + ph * 2.3) * amp * 0.45 + (paused ? 0 : Math.sin(tick * 0.6 + i * 0.4 + ph) * amp * 0.18);
      out.push(Math.max(0, v));
    }
    return out;
  }
  function renderChart(d) {
    var W = 720, H = 260, L = 52, R = 14, T = 16, B = 34, n = 24;
    var max = 80, min = 0;
    var x = function (i) { return L + (W - L - R) * i / (n - 1); };
    var y = function (v) { return T + (H - T - B) * (1 - (v - min) / (max - min)); };
    var s1 = series(d.l1, 6, 0.3, n), s2 = series(d.l2, 4, 2.1, n);
    var path = function (s) { return s.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(Math.min(v, max)).toFixed(1); }).join(" "); };
    var g = "";
    for (var v = 0; v <= max; v += 20) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(226,232,240,.08)"/>' +
        '<text x="' + (L - 8) + '" y="' + (y(v) + 5) + '" text-anchor="end" font-size="16" fill="#8FA1B8" font-family="system-ui">' + v + "</text>";
    }
    for (var h = 0; h < n; h += 4) g += '<text x="' + x(h) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="16" fill="#8FA1B8" font-family="system-ui">-' + (n - 1 - h) * 5 + " min</text>";
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(d.meta) + '" y2="' + y(d.meta) + '" stroke="#E8C878" stroke-dasharray="6 6" stroke-opacity=".85"/>' +
      '<text x="' + (W - R - 4) + '" y="' + (y(d.meta) - 7) + '" text-anchor="end" font-size="16" fill="#E8C878" font-family="system-ui">Meta linha 01 · ' + d.meta + " t/h</text>";
    var a1 = path(s1) + " L" + x(n - 1).toFixed(1) + " " + y(0) + " L" + x(0).toFixed(1) + " " + y(0) + " Z";
    g += '<defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4A847" stop-opacity=".28"/><stop offset="1" stop-color="#D4A847" stop-opacity="0"/></linearGradient></defs>';
    g += '<path d="' + a1 + '" fill="url(#a1)"/>';
    g += '<path d="' + path(s1) + '" fill="none" stroke="#D4A847" stroke-width="2.8" stroke-linejoin="round"/>';
    g += '<path d="' + path(s2) + '" fill="none" stroke="#38BDF8" stroke-width="2.8" stroke-linejoin="round"/>';
    g += '<circle cx="' + x(n - 1) + '" cy="' + y(s1[n - 1]) + '" r="4.5" fill="#D4A847"/><circle cx="' + x(n - 1) + '" cy="' + y(s2[n - 1]) + '" r="4.5" fill="#38BDF8"/>';
    $("chart").innerHTML = '<title id="chartTitle">Gráfico ilustrativo: Linha de Ensaque 01 (big bag) e Linha 02 (sacaria) em t/h nos últimos 115 minutos, com variação ao longo do tempo e meta</title>' + g;
  }

  function docas(list) {
    return list.map(function (x) {
      return '<div class="doca" data-s="' + x[1] + '"><b>' + x[0] + '</b><strong>' + x[2] + '</strong><span>' + x[3] + '</span></div>';
    }).join("");
  }

  function render() {
    var d = S[cur];
    $("scnDesc").textContent = d.desc;
    $("statusPill").setAttribute("data-level", d.status[0]);
    $("statusTxt").textContent = d.status[1];
    var ur = Math.round(jit(d.ur, 0.8, 1.2));
    $("urTop").textContent = ur;
    $("urTopS").textContent = d.urS;
    $("urTop").parentNode.parentNode.setAttribute("data-level", d.ur >= 88 ? "crit" : d.ur >= 80 ? "warn" : "ok");

    // KPIs
    var rec = d.viag[0] * 34.6;
    $("kRec").textContent = fmt(Math.round(jit(rec, 6, 0.4)));
    $("kRecS").textContent = d.viag[0] + " viagens recebidas de " + d.viag[1] + " previstas";
    var dif = d.porto - d.arm, qp = dif / d.porto * 100;
    $("kQuebra").textContent = fmt(qp, 2);
    $("kQuebraS").textContent = "Diferença de " + fmt(dif, 1) + " t · limite ilustrativo " + fmt(LIM_QUEBRA, 1) + "%";
    $("kpiQuebra").setAttribute("data-level", d.qLv);
    $("kpiRec").setAttribute("data-level", cur === "navio" ? "warn" : "ok");
    var ocup = d.boxes.reduce(function (a, b) { return a + b.t; }, 0) / d.boxes.reduce(function (a, b) { return a + b.cap; }, 0) * 100;
    $("kOcup").textContent = fmt(ocup, 0);
    var op = d.ord[0] / d.ord[1] * 100;
    $("kExp").textContent = fmt(op, 0);
    $("kExpS").textContent = d.ord[0] + " de " + d.ord[1] + " ordens · " + fmt(d.ord[2]) + " t";
    $("kpiExp").setAttribute("data-level", cur === "expedicao" ? "warn" : "ok");

    // frente 1
    var nv = d.navio;
    $("navioStatus").textContent = nv[5]; $("navioStatus").setAttribute("data-level", nv[6]);
    $("navioNome").textContent = nv[0];
    $("navioPct").textContent = nv[1];
    $("navioFill").style.width = nv[1] + "%";
    $("navioBar").setAttribute("aria-valuenow", nv[1]);
    $("navioDesc").textContent = fmt(nv[2]); $("navioTotal").textContent = fmt(nv[3]); $("navioProd").textContent = nv[4];
    $("viagRec").textContent = d.viag[0]; $("viagPrev").textContent = d.viag[1]; $("transito").textContent = d.viag[2];
    $("ritmoTransf").textContent = fmt(Math.round(jit(d.viag[3], 12, 0.9)));
    $("placa").textContent = d.placa; $("ticket").textContent = "Ticket digital nº " + fmt(d.ticket + (paused ? 0 : tick % 3));
    $("pesoTk").textContent = "Peso líquido " + fmt(d.pesoTk, 1) + " t";
    $("qPorto").textContent = fmt(d.porto, 1); $("qArm").textContent = fmt(d.arm, 1);
    $("qDif").textContent = fmt(dif, 1); $("qPct").textContent = fmt(qp, 2);
    $("qStatus").textContent = d.qStatus; $("quebraBox").setAttribute("data-level", d.qLv);

    renderBoxes(d);
    renderChart(d);

    // frente 3
    $("bbTurno").textContent = fmt(d.bb + (paused ? 0 : tick % 4));
    $("sacosTurno").textContent = fmt(d.sacos);
    $("afericao").textContent = d.afer; $("mistura").textContent = d.mist;
    [["estBB", "estBBf", 0], ["estSac", "estSacf", 1], ["estPal", "estPalf", 2]].forEach(function (e) {
      var v = d.emb[e[2]];
      $(e[0]).textContent = v + "%"; $(e[1]).style.width = v + "%";
      $(e[0]).parentNode.setAttribute("data-level", v < 45 ? "warn" : "ok");
    });

    // frente 4
    $("expStatus").textContent = d.expSt[0]; $("expStatus").setAttribute("data-level", d.expSt[1]);
    $("ordPct").textContent = fmt(op, 0); $("ordFill").style.width = op + "%"; $("ordBar").setAttribute("aria-valuenow", Math.round(op));
    $("ordFeitas").textContent = d.ord[0]; $("ordTotal").textContent = d.ord[1]; $("expTon").textContent = fmt(d.ord[2]);
    $("patio").textContent = d.patio; $("perm").textContent = d.perm; $("agend").textContent = d.agend; $("liber").textContent = d.liber;
    $("docas").innerHTML = docas(d.docas); $("carreg").innerHTML = docas(d.carreg);
    $("ordens").innerHTML = d.ordens.map(function (o) {
      var L = ["Ordem", "Cliente", "DI / Lote", "Produto", "Forma", "Qtd."];
      return "<tr>" + L.map(function (l, k) { return '<td data-l="' + l + '">' + o[k] + "</td>"; }).join("") + '<td data-l="Status"><span class="st st-' + o[6] + '">' + o[7] + "</span></td></tr>";
    }).join("");

    var lvName = { ok: "Normal", info: "Registro", warn: "Atenção", crit: "Crítico" };
    $("alertas").innerHTML = d.alertas.map(function (a) {
      return '<li class="al" data-lv="' + a[0] + '"><span class="lv" aria-hidden="true"></span><b>' + lvName[a[0]] + '</b><p>' + a[2] + '</p><time>' + a[1] + " · simulado</time></li>";
    }).join("");
    $("alCount").textContent = d.alertas.length + " eventos";
    $("gNavio").textContent = d.g[0]; $("gSaldo").textContent = d.g[1]; $("gUmid").textContent = d.g[2]; $("gTurno").textContent = d.g[3];
  }

  function setScenario(k) {
    if (!S[k]) return;
    cur = k;
    sel = k === "umidade" ? 0 : 0;
    document.querySelectorAll(".scn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-scn") === k)); });
    render();
  }
  document.querySelectorAll(".scn").forEach(function (b) { b.addEventListener("click", function () { setScenario(b.getAttribute("data-scn")); }); });
  $("boxes").addEventListener("click", function (ev) {
    var b = ev.target.closest(".box"); if (!b) return;
    sel = Number(b.getAttribute("data-i"));
    renderBoxes(S[cur]);
    var again = $("boxes").querySelector('[data-i="' + sel + '"]'); if (again) again.focus({ preventScroll: true });
  });
  var pb = $("pauseBtn");
  function syncPause() {
    pb.setAttribute("aria-pressed", String(paused));
    $("pauseTxt").textContent = paused ? "Retomar telemetria simulada" : "Pausar telemetria simulada";
    pb.querySelector(".ico").textContent = paused ? "▶" : "❚❚";
    document.body.classList.toggle("is-paused", paused);
  }
  pb.addEventListener("click", function () { paused = !paused; syncPause(); render(); });

  var hh = ""; for (var j = 0; j < 4; j++) hh += '<rect x="' + (96 + j * 58) + '" y="74" width="44" height="10" rx="2" fill="#475569"/>';
  $("hatches").innerHTML = hh;

  syncPause(); renderClock(); render();
  setInterval(function () {
    if (paused) return;
    tick++; clockSec += 3; renderClock(); render();
  }, 2500);
})();
