(() => {
  const datasets = {
    hoje: {
      label: "Hoje (simulado)",
      checkins: 214,
      origins: { mensal: 112, wellhub: 64, totalpass: 38 },
      receita: "R$ 38.450",
      projecao: "Projeção fim do mês: R$ 44.200 (demo)",
      ocupacao: "68% agora",
      ocupSub: "Pico previsto às 19h (94%)",
      leads: "19 leads · 6 pedidos",
      leadsSub: "WhatsApp + vitrine ilustrativa",
      hours: [
        {h:"00h",v:16,t:"low"},{h:"05h",v:48,t:"mid"},{h:"07h",v:78,t:"peak"},{h:"09h",v:42,t:"mid"},
        {h:"11h",v:30,t:"low"},{h:"13h",v:36,t:"low"},{h:"15h",v:44,t:"mid"},{h:"17h",v:84,t:"peak"},
        {h:"19h",v:94,t:"peak"},{h:"21h",v:56,t:"mid"},{h:"22h",v:32,t:"low"},{h:"23h",v:20,t:"low"}
      ]
    },
    semana: {
      label: "Últimos 7 dias (simulado)",
      checkins: 1380,
      origins: { mensal: 718, wellhub: 414, totalpass: 248 },
      receita: "R$ 11.280",
      projecao: "Média semanal em alta (+14% demo)",
      ocupacao: "61% média",
      ocupSub: "Maior demanda: seg e ter 18h–20h",
      leads: "84 leads · 29 pedidos",
      leadsSub: "Conversão simulada: 34%",
      hours: [
        {h:"00h",v:22,t:"low"},{h:"05h",v:52,t:"mid"},{h:"07h",v:80,t:"peak"},{h:"09h",v:46,t:"mid"},
        {h:"11h",v:35,t:"low"},{h:"13h",v:40,t:"low"},{h:"15h",v:48,t:"mid"},{h:"17h",v:88,t:"peak"},
        {h:"19h",v:96,t:"peak"},{h:"21h",v:60,t:"mid"},{h:"22h",v:38,t:"low"},{h:"23h",v:24,t:"low"}
      ]
    },
    mes: {
      label: "Dezembro/2026 (simulado)",
      checkins: 5420,
      origins: { mensal: 2818, wellhub: 1626, totalpass: 976 },
      receita: "R$ 44.200",
      projecao: "Meta Jan/2027 (temporada): R$ 54.000",
      ocupacao: "64% média",
      ocupSub: "Operação 24h absorvendo +18% fluxo",
      leads: "312 leads · 94 pedidos",
      leadsSub: "Ticket médio loja (demo): R$ 118",
      hours: [
        {h:"00h",v:20,t:"low"},{h:"05h",v:50,t:"mid"},{h:"07h",v:76,t:"peak"},{h:"09h",v:45,t:"mid"},
        {h:"11h",v:34,t:"low"},{h:"13h",v:39,t:"low"},{h:"15h",v:46,t:"mid"},{h:"17h",v:85,t:"peak"},
        {h:"19h",v:92,t:"peak"},{h:"21h",v:58,t:"mid"},{h:"22h",v:35,t:"low"},{h:"23h",v:22,t:"low"}
      ]
    }
  };

  const render = (key) => {
    const d = datasets[key] || datasets.hoje;
    document.querySelectorAll("[data-period]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-period") === key));
    document.getElementById("kCheckins").textContent = d.checkins.toLocaleString("pt-BR");
    document.getElementById("kCheckinsSub").textContent = d.label;
    document.getElementById("kReceita").textContent = d.receita;
    document.getElementById("kReceitaSub").textContent = d.projecao;
    document.getElementById("kOcup").textContent = d.ocupacao;
    document.getElementById("kOcupSub").textContent = d.ocupSub;
    document.getElementById("kLeads").textContent = d.leads;
    document.getElementById("kLeadsSub").textContent = d.leadsSub;

    const tot = d.origins.mensal + d.origins.wellhub + d.origins.totalpass;
    const pM = Math.round((d.origins.mensal / tot) * 100);
    const pW = Math.round((d.origins.wellhub / tot) * 100);
    const pT = 100 - pM - pW;
    document.getElementById("segM").style.width = pM + "%";
    document.getElementById("segW").style.width = pW + "%";
    document.getElementById("segT").style.width = pT + "%";
    document.getElementById("lgM").textContent = `Mensalista: ${d.origins.mensal} (${pM}%)`;
    document.getElementById("lgW").textContent = `Wellhub: ${d.origins.wellhub} (${pW}%)`;
    document.getElementById("lgT").textContent = `TotalPass: ${d.origins.totalpass} (${pT}%)`;

    document.getElementById("hourChart").innerHTML = d.hours.map((x) =>
      `<div class="h-col"><div class="h-bar ${x.t}" style="height:${x.v}%" title="${x.h}: ${x.v}%"></div><span class="h-lbl">${x.h}</span></div>`
    ).join("");
  };

  document.querySelectorAll("[data-period]").forEach((b) => b.addEventListener("click", () => render(b.getAttribute("data-period"))));
  render("hoje");

  // Copy reminder demo button
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const msg = btn.getAttribute("data-copy");
      if (navigator.clipboard) navigator.clipboard.writeText(msg).catch(() => {});
      const old = btn.textContent;
      btn.textContent = "Copiado ✓";
      setTimeout(() => { btn.textContent = old; }, 1600);
    });
  });

  // Terms modal
  const dlg = document.getElementById("termsModal");
  document.getElementById("openTermsBtn").addEventListener("click", () => dlg.showModal());
  document.getElementById("closeTermsBtn").addEventListener("click", () => dlg.close());
})();
