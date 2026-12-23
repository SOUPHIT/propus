(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll (progressive, never stuck hidden)
  const reveals = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!prefersReduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const showEl = (el) => el.classList.add("is-visible");
    const checkInView = () => {
      const vh = window.innerHeight || 900;
      reveals.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh + 140) showEl(el);
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showEl(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "120px 0px", threshold: 0.01 });
    reveals.forEach((el) => io.observe(el));
    window.addEventListener("scroll", checkInView, { passive: true });
    checkInView();
  }

  // Subtle GPU parallax on hero photo
  const parallaxEl = document.querySelector("[data-parallax]");
  if (parallaxEl && !prefersReduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = Math.min(window.scrollY * 0.14, 72);
          parallaxEl.style.transform = "translate3d(0, " + y.toFixed(1) + "px, 0)";
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // Accessible 3-tab catalog
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
    });
  });

  // Interactive technical quote brief builder
  const form = document.getElementById("quote-form");
  const outputBox = document.getElementById("quote-output");
  const outputText = document.getElementById("quote-text");
  const copyBtn = document.getElementById("copy-quote");
  if (form && outputBox && outputText) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const linha = document.getElementById("f-linha").value;
      const modalidade = document.getElementById("f-modalidade").value;
      const volume = document.getElementById("f-volume").value.trim() || "A definir com a equipe técnica";
      const cidade = document.getElementById("f-cidade").value.trim() || "Curitiba/PR";
      const resumo = [
        "Solicitação de Orçamento — Logiscal",
        "• Linha: " + linha,
        "• Modalidade: " + modalidade,
        "• Volume estimado: " + volume,
        "• Entrega: " + cidade,
        "Canais diretos: 4020-3800 (Capitais/RM) · 0800-647-8801 (Demais regiões)"
      ].join("\n");
      outputText.textContent = resumo;
      outputBox.hidden = false;
    });
  }
  if (copyBtn && outputText) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(outputText.textContent || "");
        copyBtn.textContent = "Resumo copiado";
        setTimeout(() => { copyBtn.textContent = "Copiar resumo"; }, 2200);
      } catch {
        copyBtn.textContent = "Selecione e copie o texto";
      }
    });
  }

  // Terms modal
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  const modal = document.getElementById("terms-modal");
  if (openTerms && closeTerms && modal) {
    const close = () => { modal.hidden = true; openTerms.focus(); };
    openTerms.addEventListener("click", () => { modal.hidden = false; closeTerms.focus(); });
    closeTerms.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  }
})();
