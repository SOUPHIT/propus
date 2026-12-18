/* Cockpit Operacional · Terminal Graneleiro SFS — simulação com DADOS ILUSTRATIVOS */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n, d) { return Number(n).toLocaleString("pt-BR", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Limites ilustrativos de qualidade (não são parâmetros oficiais)
  var LIM_UMID = 14.0, LIM_TEMP = 30;

  var SIL = function (n, g, pct, u, t, lote) { return { n: n, g: g, pct: pct, u: u, t: t, lote: lote }; };
  var S = {
    normal: {
      desc: "Fluxo equilibrado: fila curta na triagem, silos dentro dos limites de umidade e embarque no ritmo planejado.",
      status: ["ok", "Operação estável"],
      fila: 9, descarga: 3, ciclo: 38, placa: "RXK-4B21", ticket: 48213, peso: 38.6,
      entradas: [["14:28","RXK-4B21","Soja",38.6,"Descarregando"],["14:21","QHP-7C09","Soja",41.2,"Liberado"],["14:15","MKD-2A77","Milho",36.9,"Liberado"],["14:06","LZB-9E30","Soja",39.4,"Liberado"]],
      trem: "Composição ilustrativa T-07 · 60 vagões", vagTotal: 60, vagDesc: 42, tremRitmo: 520,
      silos: [SIL("Silo 01","soja",78,12.6,24,"SJ-1182"),SIL("Silo 02","soja",64,12.9,25,"SJ-1187"),SIL("Silo 03","milho",71,13.1,23,"ML-0441"),SIL("Silo 04","soja",55,12.4,24,"SJ-1190"),SIL("Silo 05","farelo",48,11.8,27,"FS-0216"),SIL("Silo 06","milho",82,13.3,24,"ML-0446")],
      arm: 61, e1: 980, e2: 760, meta: 1800, blend: "Equilibrada · 72% soja / 28% farelo", over: "Sem sobrecarga",
      clima: ["Céu aberto", "Sem risco de parada", "ok"],
      navio: ["Navio ilustrativo · granel sólido", 58, 40600, 70000, "Embarcando", "ok", "Baixo", "2 linhas ativas"],
      alertas: [["info","14:30","Leitura OCR concluída na balança rodoviária, ticket digital emitido sem digitação."],["ok","14:22","Silos dentro do limite ilustrativo de umidade (14%)."],["ok","14:10","Esteiras 01 e 02 operando abaixo da meta, sem pico de carga."]],
      turno: "Turno B assumiu com 9 caminhões na triagem e composição T-07 com 18 vagões restantes.",
      reuniao: "Pauta sugerida: ritmo de embarque vs. meta e previsão de término do navio."
    },
    pico: {
      desc: "Safra no auge: fila acima do padrão na triagem da BR-280, armazenagem próxima do limite e ciclo de caminhões mais longo.",
      status: ["warn", "Atenção · fila acima do padrão"],
      fila: 47, descarga: 5, ciclo: 74, placa: "QJT-8F52", ticket: 48907, peso: 40.1,
      entradas: [["14:29","QJT-8F52","Soja",40.1,"Em pesagem"],["14:26","RTV-1D64","Soja",42.0,"Descarregando"],["14:24","PNA-5H18","Soja",37.8,"Aguardando"],["14:19","KXC-3B90","Milho",39.5,"Liberado"]],
      trem: "Composição ilustrativa T-11 · 80 vagões", vagTotal: 80, vagDesc: 35, tremRitmo: 690,
      silos: [SIL("Silo 01","soja",94,13.0,26,"SJ-1204"),SIL("Silo 02","soja",91,13.2,26,"SJ-1206"),SIL("Silo 03","milho",88,13.4,25,"ML-0455"),SIL("Silo 04","soja",86,13.1,26,"SJ-1209"),SIL("Silo 05","farelo",79,12.0,28,"FS-0221"),SIL("Silo 06","soja",96,13.3,27,"SJ-1211")],
      arm: 89, e1: 1050, e2: 910, meta: 1900, blend: "Equilibrada · prioridade soja", over: "Dentro do limite",
      clima: ["Parcialmente nublado", "Risco baixo", "ok"],
      navio: ["Navio ilustrativo · granel sólido", 41, 32800, 80000, "Embarcando", "ok", "Moderado", "2 linhas ativas"],
      alertas: [["warn","14:31","Fila acima do padrão na triagem: 47 caminhões aguardando. Sugerir escalonamento de chamadas."],["warn","14:25","Silo 06 a 96% da capacidade: avaliar redirecionamento para o armazém horizontal."],["info","14:12","Composição T-11 com 45 vagões restantes; ritmo ferroviário elevado."]],
      turno: "Turno B registra 47 caminhões na fila e armazenagem acima de 85%; atenção ao espaço para novas composições.",
      reuniao: "Pauta sugerida: capacidade de armazenagem, tempo de ciclo na triagem e janela do próximo navio."
    },
    umidade: {
      desc: "Silo 04 acima do limite ilustrativo de umidade, com chuva se aproximando do berço. Alerta por exceção para a gerência.",
      status: ["crit", "Alerta crítico · Silo 04"],
      fila: 18, descarga: 3, ciclo: 46, placa: "MFE-6G43", ticket: 48655, peso: 37.2,
      entradas: [["14:30","MFE-6G43","Soja",37.2,"Retido · umidade"],["14:23","QHP-7C09","Soja",40.6,"Liberado"],["14:17","LKR-9J25","Soja",38.1,"Aguardando"],["14:08","MKD-2A77","Milho",36.4,"Liberado"]],
      trem: "Composição ilustrativa T-09 · 60 vagões", vagTotal: 60, vagDesc: 51, tremRitmo: 410,
      silos: [SIL("Silo 01","soja",74,12.8,24,"SJ-1193"),SIL("Silo 02","soja",66,13.0,25,"SJ-1195"),SIL("Silo 03","milho",69,13.2,23,"ML-0449"),SIL("Silo 04","soja",81,15.6,31,"SJ-1198"),SIL("Silo 05","farelo",52,11.9,27,"FS-0218"),SIL("Silo 06","milho",77,13.4,24,"ML-0451")],
      arm: 64, e1: 860, e2: 540, meta: 1800, blend: "Revisar · lote do Silo 04 bloqueado", over: "Sem sobrecarga",
      clima: ["Chuva prevista", "Risco alto de parada", "warn"],
      navio: ["Navio ilustrativo · granel sólido", 63, 44100, 70000, "Embarque sob atenção", "warn", "Moderado", "Linha do Silo 04 bloqueada"],
      alertas: [["crit","14:32","Umidade elevada no Silo 04: 15,6% (limite ilustrativo 14,0%) e 31 °C. Segregar lote SJ-1198."],["warn","14:27","Previsão de chuva no berço: preparar parada de embarque de granel."],["warn","14:20","Caminhão MFE-6G43 retido na classificação por umidade acima do padrão."],["info","14:05","Demais silos dentro dos limites ilustrativos."]],
      turno: "Turno B registra Silo 04 com umidade acima do limite; lote SJ-1198 segregado aguardando decisão da qualidade.",
      reuniao: "Pauta sugerida: destino do lote SJ-1198, plano de aeração e janela de chuva no berço."
    },
    embarque: {
      desc: "Embarque máximo: esteiras próximas da capacidade nominal de projeto e navio em ritmo alto para cumprir a janela.",
      status: ["warn", "Embarque máximo · esteiras no limite"],
      fila: 14, descarga: 4, ciclo: 41, placa: "RLC-2K88", ticket: 49012, peso: 39.8,
      entradas: [["14:31","RLC-2K88","Soja",39.8,"Descarregando"],["14:25","QJT-8F52","Soja",41.0,"Liberado"],["14:18","PNA-5H18","Farelo",33.6,"Liberado"],["14:11","RTV-1D64","Soja",40.4,"Liberado"]],
      trem: "Composição ilustrativa T-12 · 80 vagões", vagTotal: 80, vagDesc: 58, tremRitmo: 640,
      silos: [SIL("Silo 01","soja",62,12.5,24,"SJ-1215"),SIL("Silo 02","soja",58,12.7,25,"SJ-1216"),SIL("Silo 03","milho",66,13.0,23,"ML-0460"),SIL("Silo 04","soja",60,12.6,24,"SJ-1218"),SIL("Silo 05","farelo",71,11.8,27,"FS-0224"),SIL("Silo 06","soja",69,12.9,25,"SJ-1220")],
      arm: 57, e1: 1040, e2: 930, meta: 2000, blend: "Equilibrada · 68% soja / 32% farelo", over: "Pico de carga na Esteira 02",
      clima: ["Céu aberto", "Sem risco de parada", "ok"],
      navio: ["Navio ilustrativo · classe Capesize", 86, 103200, 120000, "Embarcando em ritmo máximo", "ok", "Baixo", "2 linhas em ritmo máximo"],
      alertas: [["warn","14:32","Pico de carga na Esteira 02: 1.090 t/h. Monitorar alinhamento e temperatura dos mancais."],["ok","14:24","Navio a 86% da meta ilustrativa; previsão de término dentro da janela."],["info","14:15","Recebimento mantido para recompor estoque dos silos de embarque."]],
      turno: "Turno B mantém embarque máximo; Esteira 02 com pico de carga sob monitoramento.",
      reuniao: "Pauta sugerida: condição das esteiras, fechamento do navio e programação do próximo berço."
    }
  };

  var cur = "normal", sel = 0, paused = reduce, tick = 0, clockSec = 14 * 3600 + 32 * 60 + 8;

  function jit(base, amp, phase) { return paused ? base : base + Math.sin(tick * 0.7 + phase) * amp; }
  function grainName(g) { return g === "soja" ? "Soja" : g === "milho" ? "Milho" : "Farelo de soja"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function renderClock() {
    var s = clockSec % 86400;
    $("clock").textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  }

  function renderSilos(d) {
    var box = $("silos"), html = "";
    d.silos.forEach(function (s, i) {
      var alert = s.u > LIM_UMID;
      html += '<button type="button" class="silo" data-i="' + i + '" aria-pressed="' + (i === sel) + '"' + (alert ? ' data-alert="umidade"' : "") +
        ' aria-label="' + s.n + ", " + grainName(s.g) + ", " + s.pct + "% ocupado, umidade " + fmt(s.u, 1) + "%" + (alert ? ", alerta de umidade" : "") + '">' +
        (alert ? '<span class="silo-flag">ALERTA</span>' : "") +
        '<span class="silo-name">' + s.n.replace("Silo ", "S") + "</span>" +
        '<span class="silo-body"><span class="silo-fill f-' + s.g + '" style="height:' + s.pct + '%"></span><span class="silo-pct">' + s.pct + "%</span></span>" +
        '<span class="silo-grain">' + grainName(s.g) + "</span>" +
        '<span class="silo-read"><span>Umid. ' + fmt(s.u, 1) + "%</span><span>Temp. " + s.t + " °C</span></span></button>";
    });
    box.innerHTML = html;
    renderDetail(d);
  }

  function renderDetail(d) {
    var s = d.silos[sel], alert = s.u > LIM_UMID, el = $("siloDetail");
    var acao = alert
      ? "Segregar o lote, acionar aeração/secagem e bloquear a rota deste silo para o embarque até nova classificação."
      : s.pct >= 90 ? "Silo próximo da capacidade: direcionar novas descargas para outra célula ou para o armazém horizontal."
      : s.t >= LIM_TEMP ? "Acompanhar temperatura e programar aeração preventiva."
      : "Manter monitoramento automático de umidade e temperatura; sem ação necessária.";
    el.setAttribute("data-alert", alert ? "umidade" : "");
    el.innerHTML = '<div class="sd-h"><h3>' + s.n + " · " + grainName(s.g) + (alert ? " · ALERTA DE UMIDADE" : "") + '</h3><span>Lote ilustrativo ' + s.lote + '</span></div>' +
      '<dl class="sd-grid"><div><dt>Capacidade ocupada</dt><dd>' + s.pct + '%</dd></div><div><dt>Umidade</dt><dd>' + fmt(s.u, 1) + '%</dd></div><div><dt>Temperatura</dt><dd>' + s.t + ' °C</dd></div><div><dt>Limite ilustrativo</dt><dd>' + fmt(LIM_UMID, 1) + '%</dd></div></dl>' +
      '<p class="sd-acao"><strong>Ação recomendada de automação:</strong> ' + acao + "</p>";
  }

  function series(base, amp, ph, n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(base + Math.sin(i * 0.62 + ph + tick * 0.25) * amp + Math.sin(i * 1.7 + ph * 2) * amp * 0.45);
    return a;
  }

  function renderChart(d) {
    var W = 720, H = 260, L = 52, R = 14, T = 14, B = 34, n = 24;
    var max = 1600, min = 0;
    var x = function (i) { return L + (W - L - R) * i / (n - 1); };
    var y = function (v) { return T + (H - T - B) * (1 - (v - min) / (max - min)); };
    var s1 = series(d.e1, 90, 0.3, n), s2 = series(d.e2, 110, 2.1, n);
    // eixo até 1.600 t/h por esteira
    var path = function (s) { return s.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(Math.min(v, max)).toFixed(1); }).join(" "); };
    var g = "";
    for (var v = 0; v <= max; v += 400) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(226,232,240,.08)"/>' +
        '<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="15" fill="#7F90A8" font-family="system-ui">' + fmt(v) + "</text>";
    }
    for (var h = 0; h < n; h += 4) g += '<text x="' + x(h) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="15" fill="#7F90A8" font-family="system-ui">-' + (n - 1 - h) * 5 + " min</text>";
    var metaV = d.meta / 2;
    g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(metaV) + '" y2="' + y(metaV) + '" stroke="#CBD5E1" stroke-dasharray="6 6" stroke-opacity=".7"/>' +
      '<text x="' + (W - R - 4) + '" y="' + (y(metaV) - 6) + '" text-anchor="end" font-size="15" fill="#CBD5E1" font-family="system-ui">Meta por esteira ' + fmt(metaV) + " t/h</text>";
    var a1 = path(s1) + " L" + x(n - 1).toFixed(1) + " " + y(0) + " L" + x(0).toFixed(1) + " " + y(0) + " Z";
    g += '<defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4A847" stop-opacity=".28"/><stop offset="1" stop-color="#D4A847" stop-opacity="0"/></linearGradient></defs>';
    g += '<path d="' + a1 + '" fill="url(#a1)"/>';
    g += '<path d="' + path(s1) + '" fill="none" stroke="#D4A847" stroke-width="2.6" stroke-linejoin="round"/>';
    g += '<path d="' + path(s2) + '" fill="none" stroke="#22D3EE" stroke-width="2.6" stroke-linejoin="round"/>';
    g += '<circle cx="' + x(n - 1) + '" cy="' + y(s1[n - 1]) + '" r="4.5" fill="#D4A847"/><circle cx="' + x(n - 1) + '" cy="' + y(s2[n - 1]) + '" r="4.5" fill="#22D3EE"/>';
    $("chart").innerHTML = '<title id="chartTitle">Gráfico ilustrativo: Esteira 01 e Esteira 02 em t/h nos últimos 115 minutos, com variação ao longo do tempo</title>' + g;
  }

  function render() {
    var d = S[cur];
    $("scnDesc").textContent = d.desc;
    $("statusPill").setAttribute("data-level", d.status[0]);
    $("statusTxt").textContent = d.status[1];

    var fila = Math.max(0, Math.round(jit(d.fila, d.fila > 30 ? 2 : 1, 1)));
    var rod = jit(d.descarga * 62, 8, 2), fer = jit(d.tremRitmo, 12, 3);
    $("fila").textContent = fila;
    $("descarga").textContent = d.descarga;
    $("ciclo").textContent = Math.round(jit(d.ciclo, 1.5, 4));
    $("placa").textContent = d.placa;
    $("ticket").textContent = "Ticket digital nº " + fmt(d.ticket);
    $("pesoTk").textContent = "Peso líquido " + fmt(d.peso, 1) + " t";
    $("entradas").innerHTML = d.entradas.map(function (e) {
      var c = e[4].indexOf("Liberado") === 0 ? "st-ok" : e[4].indexOf("Retido") === 0 || e[4].indexOf("Aguardando") === 0 ? "st-wait" : "st-run";
      return "<tr><td>" + e[0] + "</td><td>" + e[1] + "</td><td>" + e[2] + "</td><td>" + fmt(e[3], 1) + '</td><td><span class="st ' + c + '">' + e[4] + "</span></td></tr>";
    }).join("");
    $("tremComp").textContent = d.trem;
    var w = ""; for (var i = 0; i < d.vagTotal; i++) w += '<i class="' + (i < d.vagDesc ? "done" : "") + '"></i>';
    $("vagoes").innerHTML = w;
    $("vagDesc").textContent = d.vagDesc + " / " + d.vagTotal;
    $("vagRest").textContent = d.vagTotal - d.vagDesc;
    $("tremRitmo").textContent = fmt(fer);

    renderSilos(d);
    $("armPct").textContent = d.arm; $("armFill").style.width = d.arm + "%";

    var e1 = jit(d.e1, 18, 1), e2 = jit(d.e2, 22, 2.5);
    $("e1").textContent = fmt(e1); $("e2").textContent = fmt(e2);
    $("blend").textContent = d.blend; $("over").textContent = d.over;
    $("over").style.color = d.over.indexOf("Pico") === 0 ? "#FCD9A0" : "";
    renderChart(d);

    var ocup = (d.silos.reduce(function (a, s) { return a + s.pct; }, 0) / d.silos.length * 0.7 + d.arm * 0.3);
    $("kReceb").textContent = fmt(rod + fer);
    $("kOcup").textContent = fmt(ocup, 0);
    $("kFluxo").textContent = fmt(e1 + e2);
    $("kClima").textContent = d.clima[0]; $("kClimaS").textContent = d.clima[1];
    $("kpiClima").setAttribute("data-level", d.clima[2]);

    var nv = d.navio;
    $("navioNome").textContent = nv[0];
    $("navioPct").textContent = nv[1];
    $("navioFill").style.width = nv[1] + "%";
    $("navioBar").setAttribute("aria-valuenow", nv[1]);
    $("navioEmb").textContent = fmt(nv[2]); $("navioMeta").textContent = fmt(nv[3]);
    var ritmo = jit(e1 + e2, 10, 0.5);
    $("navioRitmo").textContent = fmt(ritmo);
    var horas = (nv[3] - nv[2]) / ritmo;
    var fim = 14 * 60 + 32 + Math.round(horas * 60);
    var dias = Math.floor(fim / 1440);
    $("navioFim").textContent = pad(Math.floor(fim / 60) % 24) + ":" + pad(fim % 60) + (dias ? " (+" + dias + "d)" : "");
    $("navioStatus").textContent = nv[4]; $("navioStatus").setAttribute("data-level", nv[5]);
    $("navioDem").textContent = nv[6];
    $("navioDem").style.color = nv[6] === "Moderado" ? "#FCD9A0" : "";
    $("navioLinhas").textContent = nv[7];

    var lvName = { ok: "Normal", info: "Registro", warn: "Atenção", crit: "Crítico" };
    $("alertas").innerHTML = d.alertas.map(function (a) {
      return '<li class="al" data-lv="' + a[0] + '"><span class="lv" aria-hidden="true"></span><b>' + lvName[a[0]] + '</b><p>' + a[2] + '</p><time>' + a[1] + " · simulado</time></li>";
    }).join("");
    $("alCount").textContent = d.alertas.length + " eventos";
    $("gTurno").textContent = d.turno;
    $("gReuniao").textContent = d.reuniao;
  }

  function setScenario(k) {
    if (!S[k]) return;
    cur = k;
    if (k === "umidade") sel = 3;
    document.querySelectorAll(".scn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-scn") === k)); });
    render();
  }

  document.querySelectorAll(".scn").forEach(function (b) { b.addEventListener("click", function () { setScenario(b.getAttribute("data-scn")); }); });
  $("silos").addEventListener("click", function (ev) {
    var b = ev.target.closest(".silo"); if (!b) return;
    sel = Number(b.getAttribute("data-i"));
    renderSilos(S[cur]);
    var again = $("silos").querySelector('[data-i="' + sel + '"]'); if (again) again.focus({ preventScroll: true });
  });
  var pb = $("pauseBtn");
  function syncPause() {
    pb.setAttribute("aria-pressed", String(paused));
    $("pauseTxt").textContent = paused ? "Retomar telemetria simulada" : "Pausar telemetria simulada";
    pb.querySelector(".ico").textContent = paused ? "▶" : "❚❚";
  }
  pb.addEventListener("click", function () { paused = !paused; syncPause(); render(); });

  // hatches do navio ilustrativo
  var hh = ""; for (var j = 0; j < 5; j++) hh += '<rect x="' + (100 + j * 52) + '" y="86" width="40" height="10" rx="2" fill="#475569"/>';
  $("hatches").innerHTML = hh;

  syncPause(); renderClock(); render();
  setInterval(function () {
    if (paused) return;
    tick++; clockSec += 3; renderClock(); render();
  }, 2500);
})();
