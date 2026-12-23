(() => {
  const state = {
    produto: "Fertilizante mineral",
    tonelagem: 5000,
    modal: "Navio (Importação · Porto SFS)",
    servicos: new Set([
      "Armazenagem com controle de umidade",
      "Fracionamento Big Bag (1,4 t)"
    ])
  };

  const elModalLabel = document.getElementById("flowModalLabel");
  const elArmazemLabel = document.getElementById("flowArmazemLabel");
  const elFracLabel = document.getElementById("flowFracLabel");
  const elExpLabel = document.getElementById("flowExpLabel");
  const stepArmazem = document.getElementById("stepArmazem");
  const stepFrac = document.getElementById("stepFrac");
  const outUnidades = document.getElementById("outUnidades");
  const outCarretas = document.getElementById("outCarretas");
  const outPerfil = document.getElementById("outPerfil");
  const outBriefing = document.getElementById("outBriefing");
  const btnSendEmail = document.getElementById("btnSendEmail");
  const btnCopy = document.getElementById("btnCopyBriefing");
  const copyStatus = document.getElementById("copyStatus");

  function fmt(n) {
    return n.toLocaleString("pt-BR");
  }

  function render() {
    const t = state.tonelagem;
    const hasUmidade = state.servicos.has("Armazenagem com controle de umidade");
    const hasBigBag = state.servicos.has("Fracionamento Big Bag (1,4 t)");
    const hasSaca = state.servicos.has("Ensaque Sacaria 25 kg + paletização e stretch");
    const hasRedex = state.servicos.has("Consolidação REDEX / Exportação ou Cabotagem");

    elModalLabel.textContent = state.modal.split(" (")[0];
    elArmazemLabel.textContent = hasUmidade ? "Controle de umidade" : "Armazenagem padrão";
    stepArmazem.classList.toggle("is-dim", !hasUmidade);

    if (hasBigBag && hasSaca) {
      elFracLabel.textContent = "Big Bag 1,4 t + 25 kg";
      stepFrac.classList.remove("is-dim");
    } else if (hasSaca) {
      elFracLabel.textContent = "Sacaria 25 kg + stretch";
      stepFrac.classList.remove("is-dim");
    } else if (hasBigBag) {
      elFracLabel.textContent = "Big Bag 1,4 t";
      stepFrac.classList.remove("is-dim");
    } else {
      elFracLabel.textContent = "Granel sem ensaque";
      stepFrac.classList.add("is-dim");
    }

    elExpLabel.textContent = hasRedex ? "REDEX / Cabotagem" : "Expedição rodoferroviária";

    if (hasSaca && !hasBigBag) {
      outUnidades.textContent = "~" + fmt(Math.round((t * 1000) / 25)) + " sacas (25 kg)";
    } else if (hasBigBag) {
      outUnidades.textContent = "~" + fmt(Math.ceil(t / 1.4)) + " big bags (1,4 t)";
    } else {
      outUnidades.textContent = fmt(t) + " t a granel";
    }

    const carretas = Math.ceil(t / 32);
    outCarretas.textContent = "~" + fmt(carretas) + " carretas";

    const porte = t >= 15000 ? "Grande porte" : t >= 2500 ? "Lote médio" : "Lote fracionado";
    outPerfil.textContent = porte + (hasUmidade ? " · Umidade controlada" : " · Operação multimodal");

    const servList = state.servicos.size > 0 ? Array.from(state.servicos).join("; ") : "Armazenagem a granel";
    const briefing =
      "Solicitação de cotação — Logimodal (São Francisco do Sul/SC) | " +
      "Produto: " + state.produto + " | " +
      "Volume estimado: " + fmt(t) + " t | " +
      "Chegada: " + state.modal + " | " +
      "Serviços: " + servList + ".";

    outBriefing.textContent = briefing;
    const subj = encodeURIComponent("Cotação de operação de granéis — " + state.produto + " (" + fmt(t) + " t)");
    const body = encodeURIComponent(briefing + "\n\nEnviado via simulador de operações da prévia Logimodal.");
    btnSendEmail.href = "mailto:contato@logimodal.com.br?subject=" + subj + "&body=" + body;
  }

  document.querySelectorAll(".chip-row").forEach((row) => {
    const group = row.dataset.group;
    row.addEventListener("click", (e) => {
      const btn = e.target.closest("button.chip");
      if (!btn) return;
      if (btn.dataset.multi === "true") {
        const val = btn.dataset.value;
        if (state.servicos.has(val)) {
          state.servicos.delete(val);
          btn.classList.remove("is-active");
        } else {
          state.servicos.add(val);
          btn.classList.add("is-active");
        }
      } else {
        row.querySelectorAll("button.chip").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state[group] = group === "tonelagem" ? Number(btn.dataset.value) : btn.dataset.value;
      }
      render();
    });
  });

  if (btnCopy) {
    btnCopy.addEventListener("click", async () => {
      const text = outBriefing.textContent;
      try {
        await navigator.clipboard.writeText(text);
        copyStatus.textContent = "Briefing copiado! Cole no WhatsApp ou e-mail para enviar à equipe da Logimodal.";
      } catch {
        copyStatus.textContent = "Selecione e copie o briefing acima para enviar à equipe da Logimodal.";
      }
    });
  }

  // Mobile menu
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // Terms modal
  const openTermsBtn = document.getElementById("openTermsBtn");
  const closeTermsBtn = document.getElementById("closeTermsBtn");
  const termsModal = document.getElementById("termsModal");
  if (openTermsBtn && closeTermsBtn && termsModal) {
    openTermsBtn.addEventListener("click", () => termsModal.showModal());
    closeTermsBtn.addEventListener("click", () => termsModal.close());
    termsModal.addEventListener("click", (e) => {
      if (e.target === termsModal) termsModal.close();
    });
  }

  render();
})();
