(() => {
  const state = {
    produto: "Soja em Grão",
    toneladas: 2500,
    dias: 30,
    servico: "Armazenagem + Emissão de Warrant",
  };

  const truckCap = {
    "Soja em Grão": 37,
    "Milho em Grão": 37,
    "Farelo de Soja": 35,
    "Trigo / Cereais": 36,
    "Fertilizante Agrícola": 34,
  };

  const outVol = document.getElementById("outVol");
  const volRange = document.getElementById("volRange");
  const mTrucks = document.getElementById("mTrucks");
  const mCells = document.getElementById("mCells");
  const mWindow = document.getElementById("mWindow");
  const outBrief = document.getElementById("outBrief");
  const btnMail = document.getElementById("btnMail");
  const btnCopy = document.getElementById("btnCopy");
  const copyStatus = document.getElementById("copyStatus");
  const svgCells = document.getElementById("svgCells");
  const svgLabel = document.getElementById("svgLabel");

  function render() {
    const cap = truckCap[state.produto] || 37;
    const trucks = Math.max(1, Math.ceil(state.toneladas / cap));
    const cells = Math.min(9, Math.max(1, Math.ceil(state.toneladas / 1200)));
    const daysRecv = Math.max(1, Math.ceil(trucks / 28));

    outVol.textContent = state.toneladas.toLocaleString("pt-BR") + " t";
    mTrucks.textContent = "~" + trucks.toLocaleString("pt-BR") + " carretas";
    mCells.textContent = cells + " " + (cells === 1 ? "lote / célula" : "lotes / células");
    mWindow.textContent = "~" + daysRecv + (daysRecv === 1 ? " dia útil" : " dias úteis");

    // Update SVG schematic cells (9 storage bays)
    if (svgCells) {
      const rects = svgCells.querySelectorAll("rect[data-bay]");
      rects.forEach((r, idx) => {
        const active = idx < cells;
        r.setAttribute("fill", active ? "#c98a1c" : "#1a382e");
        r.setAttribute("stroke", active ? "#f5d384" : "#2f5749");
      });
    }
    if (svgLabel) {
      svgLabel.textContent = state.produto + " · " + state.toneladas.toLocaleString("pt-BR") + " t · " + state.dias + " dias (" + state.servico + ")";
    }

    const brief = [
      "SOLICITAÇÃO DE DISPONIBILIDADE · L.L.A. ARMAZÉNS (SÃO FRANCISCO DO SUL/SC)",
      "• Produto / Granel: " + state.produto,
      "• Volume estimado: " + state.toneladas.toLocaleString("pt-BR") + " toneladas (~" + trucks + " carretas)",
      "• Período de armazenagem: " + state.dias + " dias",
      "• Modalidade desejada: " + state.servico,
      "• Estimativa ilustrativa: " + cells + " célula(s) | recepção em ~" + daysRecv + " dia(s) útil(eis).",
      "Favor confirmar disponibilidade de espaço, janela de descarga e condições comerciais."
    ].join("\n");

    outBrief.textContent = brief;
    const subject = encodeURIComponent("Consulta de Armazenagem · " + state.produto + " (" + state.toneladas.toLocaleString("pt-BR") + " t)");
    const body = encodeURIComponent(brief);
    btnMail.setAttribute("href", "mailto:pablo.vieira@agribrasil.net?subject=" + subject + "&body=" + body);
  }

  document.querySelectorAll("[data-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const grp = btn.getAttribute("data-group");
      const val = btn.getAttribute("data-value");
      document.querySelectorAll('[data-group="' + grp + '"]').forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      if (grp === "dias") state.dias = Number(val);
      else if (grp === "volPreset") {
        state.toneladas = Number(val);
        volRange.value = String(val);
      } else {
        state[grp] = val;
      }
      render();
    });
  });

  volRange.addEventListener("input", () => {
    state.toneladas = Number(volRange.value);
    document.querySelectorAll('[data-group="volPreset"]').forEach((b) => {
      b.setAttribute("aria-pressed", b.getAttribute("data-value") === String(state.toneladas) ? "true" : "false");
    });
    render();
  });

  btnCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(outBrief.textContent || "");
      copyStatus.textContent = "Briefing copiado! Cole no seu e-mail ou WhatsApp comercial.";
    } catch {
      copyStatus.textContent = "Briefing pronto no quadro acima — selecione e copie o texto.";
    }
    setTimeout(() => { copyStatus.textContent = ""; }, 4000);
  });

  // Terms modal
  const modal = document.getElementById("termsModal");
  const openBtn = document.getElementById("openTermsBtn");
  const closeBtn = document.getElementById("closeTermsBtn");
  if (modal && openBtn && closeBtn) {
    openBtn.addEventListener("click", () => modal.showModal());
    closeBtn.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  }

  render();
})();
