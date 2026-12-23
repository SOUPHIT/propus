/* Forte Logística — Interações leves 60fps (Propus 2026-12-23) */
(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav-links a").forEach((a) => {
      a.addEventListener("click", () => {
        header.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const tabs = Array.from(document.querySelectorAll("[role='tab']"));
  const panels = Array.from(document.querySelectorAll("[role='tabpanel']"));
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("aria-controls");
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach((p) => { p.hidden = p.id !== target; });
    });
  });

  const opSel = document.getElementById("op-tipo");
  const cargaSel = document.getElementById("op-modal");
  const empInput = document.getElementById("op-empresa");
  const preview = document.getElementById("quote-preview");
  const copyBtn = document.getElementById("copy-brief");
  const buildText = () => {
    const op = opSel ? opSel.value : "CLIA — Recinto Alfandegado";
    const mod = cargaSel ? cargaSel.value : "FCL (Contêiner Cheio)";
    const emp = empInput && empInput.value.trim() ? empInput.value.trim() : "[Sua Empresa]";
    return "Olá, equipe comercial da Forte Logística. Sou da " + emp + " e gostaria de solicitar informações/cotação para " + op + " na modalidade " + mod + " em Itajaí/SC.";
  };
  const updatePreview = () => { if (preview) preview.textContent = buildText(); };
  [opSel, cargaSel, empInput].forEach((el) => el && el.addEventListener("input", updatePreview));
  updatePreview();

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildText());
        copyBtn.textContent = "Resumo copiado para envio";
        setTimeout(() => { copyBtn.textContent = "Copiar resumo para contato comercial"; }, 2500);
      } catch {
        copyBtn.textContent = "Selecione e copie o texto acima";
      }
    });
  }

  const dialog = document.getElementById("terms-modal");
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  if (openTerms && dialog && typeof dialog.showModal === "function") {
    openTerms.addEventListener("click", () => dialog.showModal());
  }
  if (closeTerms && dialog) {
    closeTerms.addEventListener("click", () => dialog.close());
  }

  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
