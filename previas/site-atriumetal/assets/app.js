/* Atriumetal Caldeiraria Industrial — Interatividade 60fps (Propus · 2026-12-23) */
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120) el.classList.add("is-visible");
    });
  };
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    document.documentElement.classList.add("js-ready");
    revealVisible();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "120px 0px 120px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
    window.addEventListener("scroll", revealVisible, { passive: true });
  }

  const parallaxEl = document.querySelector("[data-parallax]");
  if (parallaxEl && !prefersReduced) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 420);
          parallaxEl.style.transform = `translate3d(0, ${(y * 0.04).toFixed(1)}px, 0)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  let selectedFront = "Ponte ou Pórtico Rolante";
  let selectedStage = "já temos desenho técnico / memorial descritivo";
  const msgEl = document.getElementById("qb-message");
  const waEl = document.getElementById("qb-whatsapp");
  const mailEl = document.getElementById("qb-email");

  const updateQuote = () => {
    const text = `Olá, equipe Atriumetal! Gostaria de solicitar um orçamento técnico gratuito para ${selectedFront} — ${selectedStage}.`;
    if (msgEl) msgEl.textContent = text;
    if (waEl) waEl.setAttribute("href", `https://wa.me/554734474900?text=${encodeURIComponent(text)}`);
    if (mailEl) mailEl.setAttribute("href", `mailto:vendas1@atriumetal.com.br?subject=${encodeURIComponent("Orçamento Técnico — " + selectedFront)}&body=${encodeURIComponent(text)}`);
  };

  document.querySelectorAll(".qb-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".qb-chip").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      selectedFront = btn.getAttribute("data-front") || selectedFront;
      updateQuote();
    });
  });

  document.querySelectorAll(".qb-stage").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".qb-stage").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      selectedStage = btn.getAttribute("data-stage") || selectedStage;
      updateQuote();
    });
  });

  const dialog = document.getElementById("terms-dialog");
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  if (dialog && openTerms && closeTerms) {
    openTerms.addEventListener("click", () => dialog.showModal());
    closeTerms.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
