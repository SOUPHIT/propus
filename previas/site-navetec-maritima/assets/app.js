/*
 * Propus · Ricardo Rückert (propus.ia.br) — Interações 60fps
 * Data: 2026-12-23 · Lei 9.610/98
 */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll (progressive, zero blank bands)
  const els = [...document.querySelectorAll(".reveal")];
  if (!reduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("has-reveal");
    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh + 120) el.classList.add("is-visible");
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px 100px 0px" });
    els.forEach((el) => io.observe(el));
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });
  }

  // Subtle hero parallax (GPU transform only)
  const heroImg = document.querySelector(".hero-img");
  if (heroImg && !reduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY * 0.12, 64);
          heroImg.style.transform = "scale(1.04) translate3d(0," + y + "px,0)";
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // Mobile menu
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Specialty tabs
  const tabs = document.querySelectorAll(".tab-btn");
  const cards = document.querySelectorAll(".spec-card");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      tabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      cards.forEach((c) => {
        c.hidden = filter !== "all" && c.dataset.cat !== filter;
      });
    });
  });

  // 24h WhatsApp Triage Form
  const form = document.getElementById("triage-form");
  const feedback = document.getElementById("form-feedback");
  if (form) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const porto = document.getElementById("f-porto").value;
      const servico = document.getElementById("f-servico").value;
      const urgencia = document.getElementById("f-urgencia").value;
      const detalhe = document.getElementById("f-detalhe").value.trim();
      const isHome = porto.includes("Navetec Home");
      const phone = isHome ? "554134258060" : "5541996852343";
      const lines = [
        "Olá, equipe Navetec Marítima Comércio e Reparo Naval!",
        "• Local/Porto: " + porto,
        "• Frente técnica: " + servico,
        "• Janela: " + urgencia
      ];
      if (detalhe) lines.push("• Detalhes: " + detalhe);
      const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(lines.join("\n"));
      if (feedback) feedback.textContent = "Mensagem técnica montada — abrindo WhatsApp oficial da Navetec Marítima Comércio e Reparo Naval...";
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Preview terms modal
  const openBtn = document.getElementById("open-terms");
  const closeBtn = document.getElementById("close-terms");
  const dialog = document.getElementById("terms-dialog");
  if (openBtn && closeBtn && dialog) {
    openBtn.addEventListener("click", () => dialog.showModal());
    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  }
})();
