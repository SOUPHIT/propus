(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Service filters
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".service-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      cards.forEach((card) => {
        const match = cat === "all" || card.dataset.cat === cat;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Scope builder -> WhatsApp (47) 2020-7777
  const form = document.getElementById("scope-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const servico = document.getElementById("f-servico").value;
      const prazo = document.getElementById("f-prazo").value;
      const detalhe = document.getElementById("f-detalhe").value.trim();
      const lines = [
        "Olá, equipe NF Caldeiraria & Montagens Industriais!",
        "Gostaria de solicitar um orçamento técnico:",
        "• Frente: " + servico,
        "• Janela: " + prazo,
      ];
      if (detalhe) lines.push("• Detalhes: " + detalhe);
      const url = "https://wa.me/554720207777?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  }

  // Terms modal
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  const dialog = document.getElementById("terms-dialog");
  if (openTerms && dialog) {
    openTerms.addEventListener("click", () => dialog.showModal());
    closeTerms?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Scroll reveal (reliable on fast scroll & anchor jumps)
  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 120) el.classList.add("is-visible");
    });
  };
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 140px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });
    window.addEventListener("hashchange", revealVisible);
  }

  // Subtle hero parallax (GPU-only)
  const parallaxEl = document.querySelector("[data-parallax]");
  if (parallaxEl && !reduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 500);
          parallaxEl.style.transform = "translate3d(0," + (y * 0.035).toFixed(1) + "px,0)";
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }
})();
