(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll reveal (progressive enhancement: never traps content invisible)
  const reveals = document.querySelectorAll(".reveal");
  if (!prefersReduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.01, rootMargin: "120px 0px" });
    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        el.classList.add("will-reveal");
        io.observe(el);
      } else {
        el.classList.add("is-visible");
      }
    });
  }

  // Subtle GPU parallax on hero image (desktop only)
  const heroMedia = document.querySelector("[data-parallax]");
  if (heroMedia && !prefersReduced && window.innerWidth > 960) {
    window.addEventListener("scroll", () => {
      const y = Math.min(window.scrollY, 500);
      heroMedia.style.transform = `translate3d(0, ${(y * 0.04).toFixed(1)}px, 0)`;
    }, { passive: true });
  }

  // Mobile drawer
  const toggle = document.querySelector(".menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      drawer.hidden = open;
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        drawer.hidden = true;
      });
    });
  }

  // Engineering tabs
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        const match = p.id === `panel-${target}`;
        p.hidden = !match;
        p.classList.toggle("is-active", match);
      });
    });
  });

  // Technical quote builder
  const form = document.getElementById("quote-form");
  const feedback = document.getElementById("quote-feedback");
  if (form && feedback) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const tipo = document.getElementById("q-tipo").value;
      const setor = document.getElementById("q-setor").value;
      const porte = document.getElementById("q-porte").value;
      const empresa = document.getElementById("q-empresa").value.trim();
      const subject = encodeURIComponent(`Solicitação de Cotação Técnica — ${setor} (${porte})`);
      const bodyLines = [
        "Olá, equipe de engenharia da FB Moldes,",
        "",
        "Gostaria de solicitar uma cotação técnica com os parâmetros iniciais abaixo:",
        `- Processo: ${tipo}`,
        `- Setor: ${setor}`,
        `- Porte estimado: ${porte}`,
        empresa ? `- Empresa/Contato: ${empresa}` : "- Empresa/Contato: (informar)",
        "",
        "Fico à disposição para envio do modelo 3D e especificações."
      ];
      const mailto = `mailto:fbm@fbmoldes.com.br?subject=${subject}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
      feedback.textContent = "Resumo técnico pronto! Abrindo seu aplicativo de e-mail para fbm@fbmoldes.com.br.";
      window.location.href = mailto;
    });
  }

  // Discreet preview terms modal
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
