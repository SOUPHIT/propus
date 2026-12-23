// Propus · Ricardo Rückert · propus.ia.br · 2026-12-23
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll
  const els = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      }
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add("is-visible"));
  }

  // Subtle hero parallax
  const heroImg = document.querySelector(".hero-frame img");
  if (!reduced && heroImg) {
    window.addEventListener("scroll", () => {
      const y = Math.min(window.scrollY, 500);
      heroImg.style.transform = "translateY(" + (y * 0.06).toFixed(1) + "px)";
    }, { passive: true });
  }

  // Mobile drawer
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      drawer.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  // 3-step Naval Technical Triage Builder
  const selService = document.getElementById("tri-service");
  const selClass = document.getElementById("tri-class");
  const inpLocal = document.getElementById("tri-local");
  const outMsg = document.getElementById("tri-msg");
  const waBtn = document.getElementById("tri-wa-link");

  function updateTriage() {
    if (!selService || !selClass || !inpLocal || !outMsg || !waBtn) return;
    const srv = selService.value;
    const cls = selClass.value;
    const loc = (inpLocal.value || "Navegantes / Itajaí - SC").trim();
    const text = [
      "Olá, equipe Macsul Serviços! Preciso de avaliação técnica naval:",
      "• Escopo: " + srv,
      "• Norma / Classificadora: " + cls,
      "• Localização / Porto: " + loc,
      "Podemos alinhar prazo de mobilização e visita técnica?"
    ].join("\n");
    outMsg.textContent = text;
    waBtn.href = "https://wa.me/5522997349005?text=" + encodeURIComponent(text);
  }
  [selService, selClass, inpLocal].forEach((el) => el && el.addEventListener("input", updateTriage));
  updateTriage();

  // Termos da prévia modal
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  const modal = document.getElementById("terms-modal");
  if (openTerms && closeTerms && modal) {
    openTerms.addEventListener("click", () => { modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); });
    const close = () => { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); };
    closeTerms.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }
})();
