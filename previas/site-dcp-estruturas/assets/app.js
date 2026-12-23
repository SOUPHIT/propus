/* DCP Estruturas Metálicas — Interações 60fps · Propus */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile drawer
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Filter tabs for the 6 real projects
  const filterBtns = document.querySelectorAll("[data-filter]");
  const workCards = document.querySelectorAll("[data-cat]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      workCards.forEach((card) => {
        const cat = card.getAttribute("data-cat");
        card.hidden = target !== "all" && cat !== target;
      });
    });
  });

  // Scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  if (!reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Subtle GPU-only hero parallax
  const heroImg = document.querySelector(".hero-bg-img");
  if (!reduced && heroImg) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY * 0.14, 60);
        heroImg.style.setProperty("--parallax-y", y.toFixed(1) + "px");
        ticking = false;
      });
    }, { passive: true });
  }

  // Technical quote brief builder -> opens mailto or copies cleanly
  const form = document.getElementById("brief-form");
  const feedback = document.getElementById("form-feedback");
  if (form && feedback) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = document.getElementById("f-nome").value.trim();
      const tipo = document.getElementById("f-tipo").value;
      const cidade = document.getElementById("f-cidade").value.trim();
      const detalhes = document.getElementById("f-detalhes").value.trim();
      if (!nome || !cidade) {
        feedback.textContent = "Informe seu nome e a cidade da obra para montar o resumo técnico.";
        return;
      }
      const subject = encodeURIComponent("Orçamento Técnico — " + tipo + " (" + cidade + ")");
      const body = encodeURIComponent(
        "Olá, equipe DCP Estruturas Metálicas.\n\n" +
        "Nome/Empresa: " + nome + "\n" +
        "Tipo de estrutura: " + tipo + "\n" +
        "Cidade/UF da obra: " + cidade + "\n" +
        "Detalhes do projeto: " + (detalhes || "A informar no retorno técnico.") + "\n"
      );
      feedback.textContent = "Resumo técnico pronto. Abrindo seu cliente de e-mail para eduardo@dcp.ind.br…";
      window.location.href = "mailto:eduardo@dcp.ind.br?subject=" + subject + "&body=" + body;
    });
  }

  // Termos da prévia modal
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  const modal = document.getElementById("terms-modal");
  if (openTerms && closeTerms && modal) {
    openTerms.addEventListener("click", () => modal.showModal());
    closeTerms.addEventListener("click", () => modal.close());
  }
})();
