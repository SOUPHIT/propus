/* Cockpit Terminal Graneleiro SFS · v2.0 — Simulação Interativa (Dados de Exemplo) */
(function () {
  "use strict";
  var SCENARIOS = {
    nominal: {
      statusText: "Ritmo dentro da meta",
      statusClass: "pill-ok",
      narrative: "Operação nominal em São Francisco do Sul: recepção rodoviária fluida, silos em faixa segura de aeração e embarque no berço dentro da janela contratada.",
      volume: 24860,
      volumeDelta: "+4,2% vs. meta diária (23.850 t)",
      oee: "91,4%",
      oeeDelta: "Meta gerencial: 88,0%",
      queueCount: 14,
      yardMinutes: 41,
      weatherText: "Tempo bom · Embarque ativo",
      weatherClass: "pill-ok",
      shipPct: 64.8,
      shipLoaded: 40176,
      shipPlan: 62000,
      shipRate: 1420,
      shipEta: "15h 22m restantes",
      demurrage: "Dentro da janela",
      demurrageColor: "#6EE7B7",
      safeDays: 412,
      moisture: "13,4%",
      moistureNote: "Limite padrão soja exportação: até 14,0% · Secadores em standby.",
      impurity: "0,78%",
      beltStopped: false,
      kpis: [
        { name: "Recepção de Caminhões", val: 31, unit: "veíc/h", meta: "Meta: 28/h · Fila: 14", pct: 92, tone: "ok", badge: "+10,7%" },
        { name: "Tempo Médio de Pátio", val: 41, unit: "min", meta: "Meta: <= 48 min", pct: 85, tone: "ok", badge: "-7 min" },
        { name: "Descarga / Tombamento", val: 1180, unit: "t/h", meta: "4 tombadores ativos (94%)", pct: 94, tone: "ok", badge: "Nominal" },
        { name: "Ocupação de Silos", val: 78, unit: "%", meta: "156.000 t / 200.000 t", pct: 78, tone: "ok", badge: "Faixa ideal" },
        { name: "Expedição Navio / Porto", val: 1420, unit: "t/h", meta: "Meta berço: 1.350 t/h", pct: 95, tone: "ok", badge: "+5,2%" },
        { name: "Produtividade do Turno", val: 8420, unit: "t/turno", meta: "Meta Turno A: 8.100 t", pct: 96, tone: "ok", badge: "+3,9%" },
        { name: "Segurança · Sem Acidente", val: 412, unit: "dias", meta: "Zero afastamento · NR-33 OK", pct: 100, tone: "ok", badge: "100% DDS" },
        { name: "Qualidade · Umidade / Imp.", val: 13.4, unit: "% umid.", meta: "Impureza: 0,78% (lim. 1,0%)", pct: 88, tone: "ok", badge: "Conforme" }
      ],
      decisions: [
        { id: "d1", level: "ok", badge: "Oportunidade", title: "Antecipar troca do porão P4 para P5 às 15h30", desc: "Ritmo atual de 1.420 t/h permite ganhar ~1h40 na janela do navio (despatch estimado).", resolved: false },
        { id: "d2", level: "warn", badge: "Atenção", title: "Programar aeração preventiva no Silo S03 (29,2°C)", desc: "Temperatura subiu 1,1°C nas últimas 6h. Ligar aeração no turno noturno evita ponto quente.", resolved: false },
        { id: "d3", level: "ok", badge: "Rotina", title: "Validar escala de reforço de balança para amanhã", desc: "Previsão de +18% de carretas pela BR-280 entre 07h e 11h.", resolved: false }
      ],
      silos: [
        { id: "S01", prod: "Soja Export.", cls: "", pct: 84, tons: 28560, temp: 26.4, moist: 13.2, status: "Expedidos → TC-04" },
        { id: "S02", prod: "Soja Export.", cls: "", pct: 79, tons: 26860, temp: 27.1, moist: 13.5, status: "Recebendo TC-01" },
        { id: "S03", prod: "Milho Grão", cls: "corn", pct: 88, tons: 29920, temp: 29.2, moist: 13.8, status: "Aeração recomendada" },
        { id: "S04", prod: "Soja Export.", cls: "", pct: 72, tons: 24480, temp: 25.8, moist: 13.1, status: "Estável" },
        { id: "S05", prod: "Farelo Soja", cls: "meal", pct: 66, tons: 22440, temp: 26.0, moist: 11.9, status: "Estável" },
        { id: "S06", prod: "Soja Export.", cls: "", pct: 79, tons: 23740, temp: 26.6, moist: 13.4, status: "Pronto p/ embarque" }
      ],
      belts: [
        { name: "TC-01 · Moega → Silos", rate: 1180, cap: 1300, stopped: false },
        { name: "TC-02 · Transbordo Interno", rate: 640, cap: 900, stopped: false },
        { name: "TC-03 · Silos → Pré-embarque", rate: 1420, cap: 1650, stopped: false },
        { name: "TC-04 · Galeria → Shiploader", rate: 1420, cap: 1650, stopped: false }
      ],
      holds: [92, 86, 74, 58, 42],
      downtimeTotal: "54 min",
      pareto: [
        { cause: "Troca de porão / reposicionamento shiploader", mins: 22, pct: 41 },
        { cause: "Aferição rápida de balança rodoviária", mins: 14, pct: 26 },
        { cause: "Ajuste de alinhamento de correia TC-02", mins: 10, pct: 18 },
        { cause: "Troca de produto na moega 02", mins: 8, pct: 15 }
      ]
    },
    pico: {
      statusText: "Atenção · Fila BR-280 elevada",
      statusClass: "pill-warn",
      narrative: "Pico de safra com chegada intensa pela BR-280: fila subiu para 38 caminhões e tempo de pátio pressiona a meta de 48 min. Recomendado abrir 4º tombador em regime contínuo.",
      volume: 27140,
      volumeDelta: "+13,8% vs. meta diária",
      oee: "87,9%",
      oeeDelta: "Meta gerencial: 88,0% (atenção)",
      queueCount: 38,
      yardMinutes: 58,
      weatherText: "Tempo bom · Recepção em pico",
      weatherClass: "pill-warn",
      shipPct: 68.4,
      shipLoaded: 42408,
      shipPlan: 62000,
      shipRate: 1480,
      shipEta: "13h 14m restantes",
      demurrage: "Dentro da janela",
      demurrageColor: "#6EE7B7",
      safeDays: 412,
      moisture: "13,7%",
      moistureNote: "Lotes recém-colhidos com umidade próxima do teto (14,0%).",
      impurity: "0,89%",
      beltStopped: false,
      kpis: [
        { name: "Recepção de Caminhões", val: 42, unit: "veíc/h", meta: "Meta: 28/h · Fila: 38", pct: 100, tone: "warn", badge: "Fila alta" },
        { name: "Tempo Médio de Pátio", val: 58, unit: "min", meta: "Meta: <= 48 min", pct: 100, tone: "crit", badge: "+10 min" },
        { name: "Descarga / Tombamento", val: 1290, unit: "t/h", meta: "4 tombadores (99% carga)", pct: 99, tone: "warn", badge: "No limite" },
        { name: "Ocupação de Silos", val: 86, unit: "%", meta: "172.000 t / 200.000 t", pct: 86, tone: "warn", badge: "Alta" },
        { name: "Expedição Navio / Porto", val: 1480, unit: "t/h", meta: "Meta berço: 1.350 t/h", pct: 96, tone: "ok", badge: "+9,6%" },
        { name: "Produtividade do Turno", val: 9120, unit: "t/turno", meta: "Meta Turno A: 8.100 t", pct: 100, tone: "ok", badge: "+12,6%" },
        { name: "Segurança · Sem Acidente", val: 412, unit: "dias", meta: "Reforçar sinalização pátio", pct: 100, tone: "ok", badge: "Atenção pátio" },
        { name: "Qualidade · Umidade / Imp.", val: 13.7, unit: "% umid.", meta: "Impureza: 0,89% (lim. 1,0%)", pct: 94, tone: "warn", badge: "Monitorar" }
      ],
      decisions: [
        { id: "d1", level: "crit", badge: "Crítico", title: "Acionar janela extra de triagem e 2º operador na balança", desc: "Fila em 38 veículos (58 min/ciclo). Reduz tempo de pátio em ~12 min em até 90 min.", resolved: false },
        { id: "d2", level: "warn", badge: "Atenção", title: "Redirecionar carretas de milho para Silo S05/S06", desc: "Silo S03 atingiu 93% de ocupação. Evita gargalo na moega 01.", resolved: false },
        { id: "d3", level: "warn", badge: "Segurança", title: "Reforçar controle de tráfego interno no pátio", desc: "Fluxo 40% acima da média exige conferência de velocidade e faixa de pedestres.", resolved: false }
      ],
      silos: [
        { id: "S01", prod: "Soja Export.", cls: "", pct: 91, tons: 30940, temp: 27.3, moist: 13.6, status: "Expedidos → TC-04" },
        { id: "S02", prod: "Soja Export.", cls: "", pct: 89, tons: 30260, temp: 27.8, moist: 13.8, status: "Recebendo TC-01" },
        { id: "S03", prod: "Milho Grão", cls: "corn", pct: 93, tons: 31620, temp: 29.8, moist: 13.9, status: "Quase cheio" },
        { id: "S04", prod: "Soja Export.", cls: "", pct: 82, tons: 27880, temp: 26.5, moist: 13.4, status: "Recebendo" },
        { id: "S05", prod: "Farelo Soja", cls: "meal", pct: 74, tons: 25160, temp: 26.3, moist: 12.1, status: "Margem livre" },
        { id: "S06", prod: "Soja Export.", cls: "", pct: 85, tons: 26140, temp: 26.9, moist: 13.6, status: "Pronto p/ embarque" }
      ],
      belts: [
        { name: "TC-01 · Moega → Silos", rate: 1290, cap: 1300, stopped: false },
        { name: "TC-02 · Transbordo Interno", rate: 820, cap: 900, stopped: false },
        { name: "TC-03 · Silos → Pré-embarque", rate: 1480, cap: 1650, stopped: false },
        { name: "TC-04 · Galeria → Shiploader", rate: 1480, cap: 1650, stopped: false }
      ],
      holds: [95, 90, 78, 64, 48],
      downtimeTotal: "68 min",
      pareto: [
        { cause: "Congestionamento na pesagem de saída", mins: 26, pct: 38 },
        { cause: "Troca de porão / shiploader", mins: 19, pct: 28 },
        { cause: "Reclassificação de lote úmido na triagem", mins: 14, pct: 21 },
        { cause: "Ajuste rápido moega 03", mins: 9, pct: 13 }
      ]
    },
    chuva: {
      statusText: "Crítico · Chuva no berço / Umidade",
      statusClass: "pill-crit",
      narrative: "Parada preventiva de embarque por chuva em São Francisco do Sul: porões fechados, correia TC-04 pausada e umidade média dos lotes recebidos acima da faixa alvo (14,4%).",
      volume: 16420,
      volumeDelta: "-31,1% vs. meta (parada climática)",
      oee: "68,2%",
      oeeDelta: "Impacto climático externo",
      queueCount: 23,
      yardMinutes: 51,
      weatherText: "Chuva no berço · Porões fechados",
      weatherClass: "pill-crit",
      shipPct: 64.8,
      shipLoaded: 40176,
      shipPlan: 62000,
      shipRate: 0,
      shipEta: "Aguardando janela seca",
      demurrage: "Monitorar janela (chuva)",
      demurrageColor: "#FCD34D",
      safeDays: 412,
      moisture: "14,4%",
      moistureNote: "Acima do limite de 14,0% · Desviar lotes para secagem antes do silo principal.",
      impurity: "0,84%",
      beltStopped: true,
      kpis: [
        { name: "Recepção de Caminhões", val: 22, unit: "veíc/h", meta: "Meta: 28/h · Fila: 23", pct: 78, tone: "warn", badge: "Retido p/ triagem" },
        { name: "Tempo Médio de Pátio", val: 51, unit: "min", meta: "Meta: <= 48 min", pct: 95, tone: "warn", badge: "+3 min" },
        { name: "Descarga / Tombamento", val: 840, unit: "t/h", meta: "Desvio p/ secador ativo", pct: 68, tone: "warn", badge: "Reduzido" },
        { name: "Ocupação de Silos", val: 83, unit: "%", meta: "166.000 t / 200.000 t", pct: 83, tone: "warn", badge: "Retendo estoque" },
        { name: "Expedição Navio / Porto", val: 0, unit: "t/h", meta: "Parada preventiva chuva", pct: 4, tone: "crit", badge: "Pausado" },
        { name: "Produtividade do Turno", val: 5490, unit: "t/turno", meta: "Meta Turno A: 8.100 t", pct: 68, tone: "warn", badge: "-32,2%" },
        { name: "Segurança · Sem Acidente", val: 412, unit: "dias", meta: "Piso molhado · alerta ativo", pct: 100, tone: "ok", badge: "Protocolo chuva" },
        { name: "Qualidade · Umidade / Imp.", val: 14.4, unit: "% umid.", meta: "Acima de 14,0% · Secagem", pct: 100, tone: "crit", badge: "+0,4% acima" }
      ],
      decisions: [
        { id: "d1", level: "crit", badge: "Crítico", title: "Manter porões fechados e registrar cláusula de chuva (SOF)", desc: "Garante proteção contra demurrage indevida e preserva especificação da carga.", resolved: false },
        { id: "d2", level: "crit", badge: "Qualidade", title: "Desviar cargas > 14,2% umidade para pulmão de secagem", desc: "Evita contaminação de umidade no Silo S01/S02 já prontos para embarque.", resolved: false },
        { id: "d3", level: "ok", badge: "Aproveitar parada", title: "Executar preventiva rápida na TC-04 durante a chuva", desc: "Equipe mecânica pode trocar 2 roletes sem gerar perda adicional de embarque.", resolved: false }
      ],
      silos: [
        { id: "S01", prod: "Soja Export.", cls: "", pct: 86, tons: 29240, temp: 25.9, moist: 13.3, status: "Isolado (seco)" },
        { id: "S02", prod: "Soja Export.", cls: "", pct: 84, tons: 28560, temp: 26.2, moist: 13.5, status: "Isolado (seco)" },
        { id: "S03", prod: "Milho Grão", cls: "corn", pct: 89, tons: 30260, temp: 28.4, moist: 14.3, status: "Secagem / Aeração" },
        { id: "S04", prod: "Soja Export.", cls: "", pct: 80, tons: 27200, temp: 26.0, moist: 14.5, status: "Pulmão úmido" },
        { id: "S05", prod: "Farelo Soja", cls: "meal", pct: 76, tons: 25840, temp: 25.4, moist: 12.0, status: "Estável" },
        { id: "S06", prod: "Soja Export.", cls: "", pct: 81, tons: 24900, temp: 26.1, moist: 13.4, status: "Pronto pós-chuva" }
      ],
      belts: [
        { name: "TC-01 · Moega → Pulmão/Silos", rate: 840, cap: 1300, stopped: false },
        { name: "TC-02 · Transbordo p/ Secagem", rate: 710, cap: 900, stopped: false },
        { name: "TC-03 · Silos → Pré-embarque", rate: 0, cap: 1650, stopped: true },
        { name: "TC-04 · Galeria → Shiploader", rate: 0, cap: 1650, stopped: true }
      ],
      holds: [92, 86, 74, 58, 42],
      downtimeTotal: "184 min",
      pareto: [
        { cause: "Chuva no berço (parada preventiva obrigatória)", mins: 142, pct: 77 },
        { cause: "Reclassificação de umidade na recepção", mins: 24, pct: 13 },
        { cause: "Manutenção oportunista de roletes TC-04", mins: 18, pct: 10 }
      ]
    },
    navio: {
      statusText: "Alta Vazão · Embarque Panamax",
      statusClass: "pill-ok",
      narrative: "Operação focada em carregamento máximo do Panamax no berço portuário: correias TC-03 e TC-04 em 1.620 t/h com sincronismo entre Silos S01, S02 e S06.",
      volume: 28940,
      volumeDelta: "+21,3% vs. meta diária",
      oee: "94,6%",
      oeeDelta: "Melhor marca simulada da semana",
      queueCount: 11,
      yardMinutes: 37,
      weatherText: "Céu limpo · Vazão máxima 1.620 t/h",
      weatherClass: "pill-ok",
      shipPct: 81.2,
      shipLoaded: 50344,
      shipPlan: 62000,
      shipRate: 1620,
      shipEta: "07h 12m restantes",
      demurrage: "Despatch estimado (+5h)",
      demurrageColor: "#6EE7B7",
      safeDays: 412,
      moisture: "13,2%",
      moistureNote: "Lote homogêneo de exportação dentro da especificação.",
      impurity: "0,71%",
      beltStopped: false,
      kpis: [
        { name: "Recepção de Caminhões", val: 29, unit: "veíc/h", meta: "Meta: 28/h · Fila: 11", pct: 90, tone: "ok", badge: "Fluido" },
        { name: "Tempo Médio de Pátio", val: 37, unit: "min", meta: "Meta: <= 48 min", pct: 77, tone: "ok", badge: "-11 min" },
        { name: "Descarga / Tombamento", val: 1140, unit: "t/h", meta: "Reposicionando estoque", pct: 88, tone: "ok", badge: "Estável" },
        { name: "Ocupação de Silos", val: 64, unit: "%", meta: "128.000 t / 200.000 t", pct: 64, tone: "ok", badge: "Escoando" },
        { name: "Expedição Navio / Porto", val: 1620, unit: "t/h", meta: "Meta berço: 1.350 t/h", pct: 98, tone: "ok", badge: "+20,0%" },
        { name: "Produtividade do Turno", val: 9680, unit: "t/turno", meta: "Meta Turno A: 8.100 t", pct: 100, tone: "ok", badge: "+19,5%" },
        { name: "Segurança · Sem Acidente", val: 412, unit: "dias", meta: "Monitoramento térmico OK", pct: 100, tone: "ok", badge: "Zero desvios" },
        { name: "Qualidade · Umidade / Imp.", val: 13.2, unit: "% umid.", meta: "Impureza: 0,71% (lim. 1,0%)", pct: 82, tone: "ok", badge: "Excelente" }
      ],
      decisions: [
        { id: "d1", level: "ok", badge: "Embarque", title: "Confirmar plano de trimagem final nos porões P4 e P5", desc: "Com 81,2% carregado, alinhar com o imediato do navio para concluir sem parada.", resolved: false },
        { id: "d2", level: "warn", badge: "Manutenção", title: "Acompanhar amperagem do motor principal TC-04", desc: "Vazão de 1.620 t/h mantém carga em 93% nominal; checar temperatura de mancais às 16h.", resolved: false },
        { id: "d3", level: "ok", badge: "Programação", title: "Liberar janela de recebimento extra pós-desatracação", desc: "Ocupação de silos caiu para 64%, abrindo espaço para acelerar safra amanhã.", resolved: false }
      ],
      silos: [
        { id: "S01", prod: "Soja Export.", cls: "", pct: 58, tons: 19720, temp: 25.6, moist: 13.1, status: "Descarregando TC-03" },
        { id: "S02", prod: "Soja Export.", cls: "", pct: 61, tons: 20740, temp: 26.0, moist: 13.2, status: "Descarregando TC-03" },
        { id: "S03", prod: "Milho Grão", cls: "corn", pct: 78, tons: 26520, temp: 27.4, moist: 13.6, status: "Estável" },
        { id: "S04", prod: "Soja Export.", cls: "", pct: 66, tons: 22440, temp: 25.8, moist: 13.2, status: "Reserva embarque" },
        { id: "S05", prod: "Farelo Soja", cls: "meal", pct: 62, tons: 21080, temp: 25.9, moist: 11.8, status: "Estável" },
        { id: "S06", prod: "Soja Export.", cls: "", pct: 59, tons: 17500, temp: 26.1, moist: 13.3, status: "Descarregando TC-03" }
      ],
      belts: [
        { name: "TC-01 · Moega → Silos", rate: 1140, cap: 1300, stopped: false },
        { name: "TC-02 · Transbordo Interno", rate: 520, cap: 900, stopped: false },
        { name: "TC-03 · Silos → Pré-embarque", rate: 1620, cap: 1650, stopped: false },
        { name: "TC-04 · Galeria → Shiploader", rate: 1620, cap: 1650, stopped: false }
      ],
      holds: [100, 98, 92, 74, 56],
      downtimeTotal: "28 min",
      pareto: [
        { cause: "Reposicionamento de lança entre porões", mins: 16, pct: 57 },
        { cause: "Inspeção rápida de sensor de rasgo TC-04", mins: 7, pct: 25 },
        { cause: "Calibração de balança de fluxo", mins: 5, pct: 18 }
      ]
    }
  };

  var SHIFTS = [
    { rank: 1, name: "Turno A · Manhã", prod: "8.420 t", yard: "39 min", stops: "12 min", qual: "13,3% / 0,74%", safe: "100% OK" },
    { rank: 2, name: "Turno B · Tarde", prod: "8.190 t", yard: "42 min", stops: "18 min", qual: "13,5% / 0,79%", safe: "100% OK" },
    { rank: 3, name: "Turno C · Noite", prod: "7.880 t", yard: "45 min", stops: "24 min", qual: "13,6% / 0,83%", safe: "100% OK" },
    { rank: 4, name: "Turno D · Folga/Reserva", prod: "8.050 t (méd.)", yard: "43 min", stops: "19 min", qual: "13,4% / 0,80%", safe: "100% OK" }
  ];

  var INITIAL_ACTIONS = [
    { id: "a1", title: "Balancear fluxo entre tombadores 01–04 no horário de pico BR-280", area: "Recepção Rodoviária", owner: "Sup. Operações Pátio", due: "Hoje · 17h00", status: "andamento" },
    { id: "a2", title: "Inspecionar termometria e ativar aeração preventiva no Silo S03", area: "Armazenagem / Silos", owner: "Coord. Armazenagem", due: "Hoje · 20h00", status: "critico" },
    { id: "a3", title: "Validar plano de trimagem dos porões P4 e P5 com o agente do navio", area: "Embarque Portuário", owner: "Líder Berço SFS", due: "Hoje · 16h30", status: "andamento" },
    { id: "a4", title: "Concluir auditoria de checklist NR-33 (espaço confinado) nos túneis", area: "Segurança do Trabalho", owner: "Téc. Segurança", due: "Concluído 11h15", status: "concluido" }
  ];

  var SAMPLE_PLATES = [
    "QJT-4D82 · 37,4 t líq.",
    "RKW-9B15 · 36,8 t líq.",
    "MKL-2F41 · 38,1 t líq.",
    "BCN-7H09 · 35,9 t líq.",
    "RXM-3A66 · 37,6 t líq."
  ];

  var currentScenKey = "nominal";
  var selectedSiloIdx = 0;
  var resolvedCount = 0;
  var currentFilter = "all";
  var motionPaused = false;
  var plateIdx = 0;
  var liveTick = 0;
  var toastTimer = null;

  var actions = [];
  try {
    var saved = localStorage.getItem("propus_bunge_v2_actions");
    actions = saved ? JSON.parse(saved) : INITIAL_ACTIONS.slice();
  } catch (e) {
    actions = INITIAL_ACTIONS.slice();
  }

  function $(id) { return document.getElementById(id); }
  function esc(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    var el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3200);
  }

  function updateClock() {
    var el = $("brtClock");
    if (!el) return;
    try {
      var fmt = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
      el.textContent = fmt.format(new Date());
    } catch (e) {
      el.textContent = new Date().toTimeString().slice(0, 8);
    }
  }

  function renderDecisions(sc) {
    var list = $("decideList");
    list.innerHTML = sc.decisions.map(function (d) {
      var pillCls = d.level === "crit" ? "pill-crit" : d.level === "warn" ? "pill-warn" : "pill-ok";
      return '<div class="decide-item ' + d.level + (d.resolved ? " resolved" : "") + '" data-did="' + esc(d.id) + '">' +
        '<div class="decide-item-top"><p class="decide-item-title">' + esc(d.title) + '</p>' +
        '<span class="pill ' + pillCls + '">' + esc(d.resolved ? "Tratada" : d.badge) + '</span></div>' +
        '<p class="decide-item-desc">' + esc(d.desc) + '</p>' +
        '<div class="decide-actions">' +
        '<button type="button" class="btn-xs ok-btn" data-act="approve" data-did="' + esc(d.id) + '">' + (d.resolved ? "✓ Aprovada" : "Aprovar ação") + '</button>' +
        '<button type="button" class="btn-xs" data-act="delegate" data-did="' + esc(d.id) + '">Delegar ao turno</button>' +
        '</div></div>';
    }).join("");
  }

  function renderKpis(sc) {
    var grid = $("kpiGrid");
    grid.innerHTML = sc.kpis.map(function (k) {
      var pillCls = k.tone === "crit" ? "pill-crit" : k.tone === "warn" ? "pill-warn" : "pill-ok";
      var valStr = (typeof k.val === "number" && Math.floor(k.val) !== k.val)
        ? k.val.toFixed(1).replace(".", ",")
        : Number(k.val).toLocaleString("pt-BR");
      var w = Math.min(100, Math.max(4, k.pct));
      return '<article class="kpi-card">' +
        '<div class="kpi-top"><p class="kpi-name">' + esc(k.name) + '</p><span class="pill ' + pillCls + '">' + esc(k.badge) + '</span></div>' +
        '<div class="kpi-val-row"><span class="kpi-val">' + esc(valStr) + '</span><span class="kpi-unit">' + esc(k.unit) + '</span></div>' +
        '<div class="kpi-bar-bg" aria-hidden="true"><div class="kpi-bar-fill ' + k.tone + '" style="width:' + w + '%"></div></div>' +
        '<div class="kpi-meta"><span>' + esc(k.meta) + '</span><span class="mono">Exemplo</span></div>' +
        '</article>';
    }).join("");
  }

  function renderSilos(sc) {
    var sum = sc.silos.reduce(function (acc, s) { return acc + s.pct; }, 0);
    var avg = Math.round(sum / sc.silos.length);
    $("siloAvgPill").textContent = "Ocupação média: " + avg + "%";
    $("siloAvgPill").className = "pill " + (avg >= 85 ? "pill-warn" : "pill-ok");
    $("silosGrid").innerHTML = sc.silos.map(function (s, i) {
      return '<button type="button" class="silo-card' + (i === selectedSiloIdx ? " selected" : "") + '" data-sidx="' + i + '">' +
        '<div class="silo-top"><span class="silo-id">' + esc(s.id) + '</span><span class="silo-prod">' + esc(s.prod) + '</span></div>' +
        '<div class="silo-tank"><div class="silo-fill ' + esc(s.cls) + '" style="height:' + s.pct + '%"></div><span class="silo-pct-tag">' + s.pct + '%</span></div>' +
        '<div class="silo-stats"><span>' + s.temp.toFixed(1).replace(".", ",") + '°C</span><span>' + s.moist.toFixed(1).replace(".", ",") + '% um.</span></div>' +
        '</button>';
    }).join("");
    var sel = sc.silos[selectedSiloIdx] || sc.silos[0];
    $("siloDetailBar").innerHTML = '<span><strong>' + esc(sel.id) + ' · ' + esc(sel.prod) + '</strong> — ' +
      sel.tons.toLocaleString("pt-BR") + ' t armazenadas (exemplo) · Temp. ' + sel.temp.toFixed(1).replace(".", ",") +
      '°C · Umidade ' + sel.moist.toFixed(1).replace(".", ",") + '%</span><span class="pill pill-info">' + esc(sel.status) + '</span>';
  }

  function renderBelts(sc) {
    var mainRate = sc.belts[3] ? sc.belts[3].rate : 0;
    $("beltTotalPill").textContent = "Vazão berço: " + mainRate.toLocaleString("pt-BR") + " t/h";
    $("beltTotalPill").className = "pill " + (mainRate === 0 ? "pill-crit" : "pill-info");
    $("beltsList").innerHTML = sc.belts.map(function (b) {
      var pct = Math.min(100, Math.round((b.rate / b.cap) * 100));
      var rateTxt = b.stopped ? "PAUSADA" : b.rate.toLocaleString("pt-BR") + " t/h (" + pct + "%)";
      var w = b.stopped ? 100 : Math.max(8, pct);
      return '<div class="belt-row"><div class="belt-top"><span class="belt-name">' + esc(b.name) + '</span>' +
        '<span class="belt-rate">' + esc(rateTxt) + '</span></div>' +
        '<div class="belt-track"><div class="belt-stream-bar' + (b.stopped ? " stopped" : "") + '" style="width:' + w + '%"></div></div></div>';
    }).join("");
  }

  function renderShifts() {
    $("shiftsBody").innerHTML = SHIFTS.map(function (s) {
      return '<tr><td><span class="rank-num' + (s.rank === 1 ? " r1" : "") + '">' + s.rank + '</span></td>' +
        '<td><strong>' + esc(s.name) + '</strong></td>' +
        '<td class="mono">' + esc(s.prod) + '</td>' +
        '<td class="mono">' + esc(s.yard) + '</td>' +
        '<td class="mono">' + esc(s.stops) + '</td>' +
        '<td class="mono">' + esc(s.qual) + '</td>' +
        '<td><span class="pill pill-ok">' + esc(s.safe) + '</span></td></tr>';
    }).join("");
  }

  function renderPareto(sc) {
    $("downtimeTotalPill").textContent = "Total: " + sc.downtimeTotal;
    $("paretoList").innerHTML = sc.pareto.map(function (p) {
      return '<div><div class="pareto-row-top"><span>' + esc(p.cause) + '</span>' +
        '<span class="mono" style="color:#FDE68A">' + p.mins + ' min (' + p.pct + '%)</span></div>' +
        '<div class="pareto-bar"><div class="pareto-fill" style="width:' + p.pct + '%"></div></div></div>';
    }).join("");
  }

  function renderActions() {
    var filtered = currentFilter === "all" ? actions : actions.filter(function (a) { return a.status === currentFilter; });
    $("actionSummaryCount").textContent = filtered.length + " de " + actions.length + " ações";
    $("actionList").innerHTML = filtered.map(function (a) {
      var label = a.status === "concluido" ? "✓ Concluído" : a.status === "critico" ? "● Crítico" : "◔ Em andamento";
      return '<article class="action-item"><div><p class="action-item-title">' + esc(a.title) + '</p>' +
        '<p class="action-item-sub">Frente: ' + esc(a.area) + '</p></div>' +
        '<div class="action-meta-col"><strong>' + esc(a.owner) + '</strong><span>Responsável (ex.)</span></div>' +
        '<div class="action-meta-col mono"><strong>' + esc(a.due) + '</strong><span>Prazo</span></div>' +
        '<div><button type="button" class="status-toggle st-' + esc(a.status) + '" data-aid="' + esc(a.id) + '" title="Clique para alternar o status">' + label + '</button></div></article>';
    }).join("");
  }

  function saveActions() {
    try { localStorage.setItem("propus_bunge_v2_actions", JSON.stringify(actions)); } catch (e) {}
  }

  function renderScenario(key) {
    currentScenKey = key;
    var sc = SCENARIOS[key];
    if (!sc) return;
    document.querySelectorAll(".scen-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.scen === key);
    });
    var pill = $("scenStatusPill");
    pill.textContent = sc.statusText;
    pill.className = "pill " + sc.statusClass;
    $("execNarrative").textContent = sc.narrative;
    $("heroVolume").textContent = sc.volume.toLocaleString("pt-BR") + " t";
    $("heroVolumeDelta").textContent = sc.volumeDelta;
    $("heroOee").textContent = sc.oee;
    $("heroOeeDelta").textContent = sc.oeeDelta;
    var recPct = Math.round((sc.volume / 23850) * 100);
    if ($("egRecPct")) { $("egRecPct").textContent = recPct + "%"; $("egRecFill").style.width = Math.min(100, recPct) + "%"; $("egRecFill").className = "eg-fill " + (recPct < 80 ? "warn" : "ok"); }
    if ($("egShipPct")) { $("egShipPct").textContent = sc.shipPct.toFixed(1).replace(".", ",") + "%"; $("egShipFill").style.width = Math.min(100, Math.round(sc.shipPct)) + "%"; }
    if ($("egQualPct")) { var qCrit = sc.beltStopped; $("egQualPct").textContent = qCrit ? "Atenção umidade" : "Conforme"; $("egQualFill").style.width = qCrit ? "68%" : "96%"; $("egQualFill").className = "eg-fill " + (qCrit ? "crit" : "ok"); }
    var pending = sc.decisions.filter(function (d) { return !d.resolved; }).length;
    $("heroPending").textContent = pending + (pending === 1 ? " item" : " itens");
    $("heroResolved").textContent = resolvedCount + (resolvedCount === 1 ? " tratada" : " tratadas") + " nesta sessão";
    $("tabAlertCount").textContent = String(pending);
    $("queuePill").textContent = "Fila: " + sc.queueCount + " caminhões · " + sc.yardMinutes + " min";
    $("queuePill").className = "pill " + (sc.yardMinutes > 50 ? "pill-warn" : "pill-ok");
    $("berthWeatherPill").textContent = sc.weatherText;
    $("berthWeatherPill").className = "pill " + sc.weatherClass;
    $("shipPctPill").textContent = sc.shipPct.toFixed(1).replace(".", ",") + "% carregado";
    $("shipLoaded").textContent = sc.shipLoaded.toLocaleString("pt-BR") + " / " + sc.shipPlan.toLocaleString("pt-BR") + " t";
    $("shipRate").textContent = sc.shipRate.toLocaleString("pt-BR") + " t/h";
    $("shipEta").textContent = sc.shipEta;
    $("shipDemurrage").textContent = sc.demurrage;
    $("shipDemurrage").style.color = sc.demurrageColor;
    $("qsSafeDays").textContent = sc.safeDays + " dias";
    $("qsMoisture").textContent = sc.moisture;
    $("qsMoistureNote").textContent = sc.moistureNote;
    $("qsImpurity").textContent = sc.impurity;
    var shipBelt = $("svgShipBelt");
    var shipPour = $("svgShipPour");
    if (shipBelt && shipPour) {
      shipBelt.classList.toggle("stopped", sc.beltStopped);
      shipPour.style.opacity = sc.beltStopped ? "0.1" : "1";
    }
    sc.holds.forEach(function (pct, idx) {
      var rect = $("holdFill" + (idx + 1));
      if (!rect) return;
      var h = Math.max(4, Math.round((pct / 100) * 32));
      rect.setAttribute("height", String(h));
      rect.setAttribute("y", String(146 - h));
    });
    renderDecisions(sc);
    renderKpis(sc);
    renderSilos(sc);
    renderBelts(sc);
    renderPareto(sc);
  }

  function livePulse() {
    if (motionPaused) return;
    liveTick++;
    var sc = SCENARIOS[currentScenKey];
    if (!sc) return;
    plateIdx = (plateIdx + 1) % SAMPLE_PLATES.length;
    var plate = SAMPLE_PLATES[plateIdx];
    var ocr = $("ocrBadge");
    if (ocr) ocr.textContent = "Última leitura (ex.): " + plate;
    var svgScale = $("svgScaleText");
    if (svgScale) svgScale.textContent = plate.split("·")[1].trim() + " · OK";
    if (!sc.beltStopped) {
      sc.volume += Math.round(12 + (liveTick % 7));
      $("heroVolume").textContent = sc.volume.toLocaleString("pt-BR") + " t";
      sc.shipLoaded = Math.min(sc.shipPlan, sc.shipLoaded + 24);
      sc.shipPct = (sc.shipLoaded / sc.shipPlan) * 100;
      $("shipPctPill").textContent = sc.shipPct.toFixed(1).replace(".", ",") + "% carregado";
      $("shipLoaded").textContent = sc.shipLoaded.toLocaleString("pt-BR") + " / " + sc.shipPlan.toLocaleString("pt-BR") + " t";
      var sIn = sc.silos[1];
      var sOut = sc.silos[0];
      if (sIn && sIn.pct < 95 && liveTick % 2 === 0) sIn.pct += 1;
      if (sOut && sOut.pct > 45 && liveTick % 3 === 0) sOut.pct -= 1;
      renderSilos(sc);
    }
  }

  function initBgCanvas() {
    var canvas = $("bgCanvas");
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var w = 0, h = 0;
    var dots = [];
    for (var i = 0; i < 28; i++) {
      dots.push({ x: Math.random(), y: Math.random(), r: 1.1 + Math.random() * 1.8, vx: 0.00018 + Math.random() * 0.00028, vy: (Math.random() - 0.5) * 0.00012, gold: Math.random() > 0.45 });
    }
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener("resize", resize);
    function frame() {
      if (!motionPaused) {
        ctx.clearRect(0, 0, w, h);
        for (var j = 0; j < dots.length; j++) {
          var d = dots[j];
          d.x += d.vx; d.y += d.vy;
          if (d.x > 1.04) d.x = -0.04;
          if (d.y < -0.04) d.y = 1.04;
          if (d.y > 1.04) d.y = -0.04;
          ctx.beginPath();
          ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
          ctx.fillStyle = d.gold ? "rgba(230, 182, 85, 0.24)" : "rgba(76, 154, 255, 0.22)";
          ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener("click", function (e) {
    var scenBtn = e.target.closest(".scen-btn");
    if (scenBtn) { renderScenario(scenBtn.dataset.scen); showToast("Cenário ilustrativo ativado: " + scenBtn.textContent); return; }
    var tabBtn = e.target.closest(".nav-tab");
    if (tabBtn) {
      var view = tabBtn.dataset.view;
      document.querySelectorAll(".nav-tab").forEach(function (t) { var active = t === tabBtn; t.classList.toggle("active", active); t.setAttribute("aria-selected", String(active)); });
      document.querySelectorAll(".section-block").forEach(function (sec) { sec.hidden = view !== "all" && sec.dataset.section !== view; });
      return;
    }
    var siloCard = e.target.closest(".silo-card");
    if (siloCard) { selectedSiloIdx = Number(siloCard.dataset.sidx) || 0; renderSilos(SCENARIOS[currentScenKey]); return; }
    var decBtn = e.target.closest("[data-act]");
    if (decBtn) {
      var sc = SCENARIOS[currentScenKey];
      var item = sc.decisions.find(function (d) { return d.id === decBtn.dataset.did; });
      if (item && !item.resolved) {
        item.resolved = true; resolvedCount++;
        if (decBtn.dataset.act === "delegate") {
          actions.unshift({ id: "a" + Date.now(), title: item.title, area: "Delegado via Controle Gerencial", owner: "Supervisor de Turno", due: "Turno atual", status: "andamento" });
          saveActions(); renderActions();
          showToast("Decisão delegada ao turno e adicionada ao Plano de Ação.");
        } else { showToast("Decisão aprovada no painel gerencial (simulação)."); }
        renderScenario(currentScenKey);
      }
      return;
    }
    var filterBtn = e.target.closest(".filter-chip");
    if (filterBtn) { currentFilter = filterBtn.dataset.filter; document.querySelectorAll(".filter-chip").forEach(function (c) { c.classList.toggle("active", c === filterBtn); }); renderActions(); return; }
    var stBtn = e.target.closest(".status-toggle");
    if (stBtn) {
      var act = actions.find(function (a) { return a.id === stBtn.dataset.aid; });
      if (act) { act.status = act.status === "critico" ? "andamento" : act.status === "andamento" ? "concluido" : "andamento"; saveActions(); renderActions(); showToast("Status atualizado para: " + act.status); }
      return;
    }
  });

  $("simEventBtn").addEventListener("click", function () {
    var sc = SCENARIOS[currentScenKey];
    sc.decisions.unshift({ id: "ev" + Date.now(), level: "crit", badge: "Alerta ao vivo", title: "Sensor de temperatura Silo S03 atingiu 31,4°C (simulado)", desc: "Aeração automática recomendada + inspeção de termometria no cabo 04 antes do próximo embarque.", resolved: false });
    if (sc.decisions.length > 4) sc.decisions.pop();
    renderScenario(currentScenKey);
    showToast("Evento crítico simulado inserido no topo de O que decidir hoje.");
  });

  $("toggleMotionBtn").addEventListener("click", function () {
    motionPaused = !motionPaused;
    document.body.classList.toggle("motion-paused", motionPaused);
    $("toggleMotionBtn").setAttribute("aria-pressed", String(motionPaused));
    $("motionIcon").textContent = motionPaused ? "▶" : "⏸";
    $("motionLabel").textContent = motionPaused ? "Retomar movimento" : "Pausar movimento";
    $("liveDot").classList.toggle("paused", motionPaused);
    showToast(motionPaused ? "Animações pausadas." : "Animações retomadas.");
  });

  $("copySummaryBtn").addEventListener("click", function () {
    var sc = SCENARIOS[currentScenKey];
    var txt = [
      "RESUMO EXECUTIVO · COCKPIT TERMINAL GRANELEIRO SFS (DADOS DE EXEMPLO)",
      "Cenário: " + sc.statusText,
      "Volume simulado hoje: " + sc.volume.toLocaleString("pt-BR") + " t (" + sc.volumeDelta + ")",
      "Eficiência global: " + sc.oee + " | Fila BR-280: " + sc.queueCount + " caminhões (" + sc.yardMinutes + " min)",
      "Embarque navio: " + sc.shipPct.toFixed(1).replace(".", ",") + "% (" + sc.shipRate + " t/h)",
      "Decisões prioritárias: " + sc.decisions.map(function (d, i) { return (i + 1) + ") " + d.title; }).join(" | "),
      "Prévia demonstrativa Propus · propus.ia.br · WhatsApp (47) 99172-2080"
    ].join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { showToast("Resumo executivo (exemplo) copiado para a área de transferência."); }).catch(function () { showToast("Resumo pronto para cópia."); });
    } else { showToast("Resumo executivo preparado."); }
  });

  $("newActionForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var title = $("naTitle").value.trim();
    var owner = $("naOwner").value.trim();
    var due = $("naDue").value.trim();
    if (!title || !owner || !due) return;
    actions.unshift({ id: "a" + Date.now(), title: title, area: "Decisão Gerencial · Luciano Bona", owner: owner, due: due, status: "andamento" });
    saveActions(); renderActions(); $("newActionForm").reset();
    showToast("Nova ação registrada no Plano de Ação (demonstração).");
  });

  updateClock();
  setInterval(updateClock, 1000);
  renderShifts();
  renderActions();
  renderScenario("nominal");
  initBgCanvas();
  setInterval(livePulse, 4500);
})();