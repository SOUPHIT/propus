(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  // Subtle hero parallax
  const heroBg = document.querySelector(".hero-bg");
  if (heroBg && !prefersReduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 600);
        heroBg.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0) scale(1.03)";
        ticking = false;
      });
    }, { passive: true });
  }

  // Mobile nav toggle
  const toggle = document.querySelector(".nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // Pre-triage WhatsApp builder
  const tipo = document.getElementById("op-tipo");
  const porto = document.getElementById("op-porto");
  const modal = document.getElementById("op-modal");
  const empresa = document.getElementById("op-empresa");
  const waBtn = document.getElementById("triage-wa-btn");
  const preview = document.getElementById("triage-preview");

  function updateTriage() {
    if (!tipo || !porto || !modal || !waBtn) return;
    const emp = empresa && empresa.value.trim() ? " | Ref.: " + empresa.value.trim() : "";
    const msg =
      "Olá, equipe da Vênus Comissária! Gostaria de iniciar uma pré-triagem aduaneira: " +
      tipo.value + " | " + porto.value + " | Modal: " + modal.value + emp + ".";
    waBtn.href = "https://wa.me/5547999297430?text=" + encodeURIComponent(msg);
    if (preview) preview.textContent = "Pronto: " + tipo.value + " · " + porto.value + ".";
  }
  [tipo, porto, modal, empresa].forEach((el) => {
    if (el) el.addEventListener("input", updateTriage);
    if (el) el.addEventListener("change", updateTriage);
  });
  updateTriage();

  // Terms modal
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  const dialog = document.getElementById("terms-dialog");
  if (openTerms && closeTerms && dialog) {
    openTerms.addEventListener("click", () => dialog.showModal());
    closeTerms.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  }
})();
