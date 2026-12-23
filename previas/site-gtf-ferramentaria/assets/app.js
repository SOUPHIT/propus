(() => {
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

  const tabs = document.querySelectorAll(".tab-btn");
  const cards = document.querySelectorAll("#equip-grid .bento-card");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "todos";
      tabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      cards.forEach((c) => {
        const match = filter === "todos" || c.dataset.cat === filter;
        c.hidden = !match;
      });
    });
  });

  const nodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    nodes.forEach((n) => io.observe(n));
  } else {
    nodes.forEach((n) => n.classList.add("is-visible"));
  }

  const form = document.getElementById("quote-form");
  const feedback = document.getElementById("form-feedback");
  if (form && feedback) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const empresa = document.getElementById("f-empresa").value.trim();
      if (!empresa) {
        feedback.textContent = "Informe o nome da sua empresa ou contato para montar o pedido.";
        document.getElementById("f-empresa").focus();
        return;
      }
      const processo = document.getElementById("f-processo").value;
      const porte = document.getElementById("f-porte").value;
      const detalhes = document.getElementById("f-detalhes").value.trim() || "A combinar com a engenharia.";
      const subject = encodeURIComponent("Orçamento Técnico — " + processo + " (" + empresa + ")");
      const body = encodeURIComponent(
        "Olá equipe GTF Ferramentaria,\n\n" +
        "Empresa/Contato: " + empresa + "\n" +
        "Tipo de ferramental: " + processo + "\n" +
        "Faixa estimada de peso: " + porte + "\n" +
        "Detalhes: " + detalhes + "\n"
      );
      feedback.textContent = "Escopo técnico montado. Abrindo seu cliente de e-mail para gtf@gtf.ind.br...";
      window.location.href = "mailto:gtf@gtf.ind.br?subject=" + subject + "&body=" + body;
    });
  }

  const modal = document.getElementById("terms-modal");
  const openBtn = document.getElementById("open-terms");
  const closeBtn = document.getElementById("close-terms");
  if (modal && openBtn && closeBtn) {
    openBtn.addEventListener("click", () => modal.showModal());
    closeBtn.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  }
})();
