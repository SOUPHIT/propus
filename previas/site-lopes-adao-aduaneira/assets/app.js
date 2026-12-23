(() => {
  document.documentElement.classList.add("js-ready");

  // Mobile nav toggle
  const toggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Reveal on scroll (GPU-only)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Interactive B2B WhatsApp Pre-Analysis builder
  const opTipo = document.getElementById("opTipo");
  const opModal = document.getElementById("opModal");
  const opMomento = document.getElementById("opMomento");
  const waPreview = document.getElementById("waPreview");
  const waSendBtn = document.getElementById("waSendBtn");

  function updateWizard() {
    if (!opTipo || !opModal || !opMomento || !waPreview || !waSendBtn) return;
    const msg =
      "Olá, equipe Lopes Adão! Gostaria de uma pré-análise para " +
      opTipo.value +
      " | Modal: " +
      opModal.value +
      " | Momento: " +
      opMomento.value +
      ".";
    waPreview.textContent = "Mensagem pronta: “" + msg + "”";
    waSendBtn.href = "https://wa.me/5547984526212?text=" + encodeURIComponent(msg);
  }
  [opTipo, opModal, opMomento].forEach((el) => el && el.addEventListener("change", updateWizard));
  updateWizard();

  // Discreet Preview Terms modal
  const openTerms = document.getElementById("openTerms");
  const closeTerms = document.getElementById("closeTerms");
  const dialog = document.getElementById("termsDialog");
  if (openTerms && closeTerms && dialog) {
    openTerms.addEventListener("click", () => dialog.showModal());
    closeTerms.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
