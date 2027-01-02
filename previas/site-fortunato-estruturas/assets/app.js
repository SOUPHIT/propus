(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const reveals = document.querySelectorAll(".reveal");
  if (!prefersReduced && "IntersectionObserver" in window) {
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.95) el.classList.add("will-reveal");
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "160px 0px" });
    reveals.forEach((el) => el.classList.contains("will-reveal") && io.observe(el));
    setTimeout(() => reveals.forEach((el) => el.classList.add("is-visible")), 1400);
  }

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const tipo = document.getElementById("obra-tipo");
  const area = document.getElementById("obra-area");
  const local = document.getElementById("obra-local");
  const waBtn = document.getElementById("triage-wa-btn");
  const updateWa = () => {
    if (!tipo || !area || !local || !waBtn) return;
    const loc = (local.value || "Curitiba / RMC").trim();
    const msg = `Olá, vim pelo site da Fortunato Estruturas Metálicas e gostaria de solicitar um orçamento técnico para: ${tipo.value} | Área estimada: ${area.value} | Local: ${loc}.`;
    waBtn.href = "https://wa.me/5541999025079?text=" + encodeURIComponent(msg);
  };
  [tipo, area, local].forEach((el) => el && el.addEventListener("input", updateWa));
  [tipo, area].forEach((el) => el && el.addEventListener("change", updateWa));
  updateWa();

  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  const dialog = document.getElementById("terms-dialog");
  if (openTerms && closeTerms && dialog) {
    openTerms.addEventListener("click", () => dialog.showModal());
    closeTerms.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
