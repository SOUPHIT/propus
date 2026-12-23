/* Propus · Ricardo Rückert · propus.ia.br · 23/12/2026 */
(function () {
  // Mobile nav toggle
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open", !expanded);
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Container specs interactive tabs (6 models)
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("aria-controls");
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach((p) => { p.hidden = p.id !== target; });
    });
  });

  // WhatsApp briefing builder
  const form = document.getElementById("brief-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = (document.getElementById("f-nome")?.value || "").trim();
      const empresa = (document.getElementById("f-empresa")?.value || "").trim();
      const op = document.getElementById("f-operacao")?.value || "Importação";
      const seg = document.getElementById("f-segmento")?.value || "Industrial";
      const msg = [
        "Olá, equipe Canal Sueste! Vim pela página de atendimento.",
        nome ? "Nome: " + nome : "",
        empresa ? "Empresa: " + empresa : "",
        "Operação: " + op + " | Segmento: " + seg,
        "Gostaria de conversar sobre desembaraço aduaneiro no Porto de Paranaguá."
      ].filter(Boolean).join("\n");
      const url = "https://wa.me/5541984038710?text=" + encodeURIComponent(msg);
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // Modal Termos da prévia
  const modal = document.getElementById("terms-modal");
  const openBtn = document.getElementById("open-terms");
  const closeBtn = document.getElementById("close-terms");
  if (modal && openBtn && closeBtn) {
    openBtn.addEventListener("click", () => { modal.hidden = false; closeBtn.focus(); });
    closeBtn.addEventListener("click", () => { modal.hidden = true; openBtn.focus(); });
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) modal.hidden = true; });
  }

  // Scroll reveal (GPU-only)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
