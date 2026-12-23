/*
 * Interações leves (< 3 KB) — Prévia Perfecton Usinagem e Caldeiraria
 * Autoria: Propus · Ricardo Rückert · propus.ia.br · 2026-12-23
 */
(() => {
  const toggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Filter 9 services by category
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".service-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      cards.forEach((card) => {
        const match = cat === "all" || card.dataset.cat === cat;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // Pre-quote WhatsApp builder (no auto-send, opens user's WhatsApp with structured technical brief)
  const form = document.getElementById("quoteForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = document.getElementById("qNome")?.value.trim() || "";
      const empresa = document.getElementById("qEmpresa")?.value.trim() || "";
      const servico = document.getElementById("qServico")?.value || "Usinagem CNC";
      const prazo = document.getElementById("qPrazo")?.value || "A combinar";
      const detalhe = document.getElementById("qDetalhe")?.value.trim() || "";
      const lines = [
        "Olá, equipe Perfecton! Gostaria de solicitar um pré-orçamento técnico:",
        nome ? "• Contato: " + nome : "",
        empresa ? "• Empresa: " + empresa : "",
        "• Frente: " + servico,
        "• Prazo desejado: " + prazo,
        detalhe ? "• Especificação / medidas: " + detalhe : ""
      ].filter(Boolean).join("\n");
      const url = "https://wa.me/5547999289621?text=" + encodeURIComponent(lines);
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Terms modal
  const termsBtn = document.getElementById("openTerms");
  const termsModal = document.getElementById("termsModal");
  const closeTerms = document.getElementById("closeTerms");
  if (termsBtn && termsModal) {
    termsBtn.addEventListener("click", () => termsModal.showModal());
    closeTerms?.addEventListener("click", () => termsModal.close());
    termsModal.addEventListener("click", (e) => {
      if (e.target === termsModal) termsModal.close();
    });
  }

  // Scroll reveal (GPU-only, respects reduced motion, never leaves sections stuck hidden)
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const showEl = (el) => el.classList.add("in");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showEl(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "140px 0px 140px 0px" }
    );
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 120) showEl(el);
      else io.observe(el);
    });
    window.addEventListener("scroll", () => {
      reveals.forEach((el) => {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < window.innerHeight + 160) {
          showEl(el);
          io.unobserve(el);
        }
      });
    }, { passive: true });
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
