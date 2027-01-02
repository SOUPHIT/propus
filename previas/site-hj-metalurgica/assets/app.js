// HJ Serralheria e Metalúrgica — Interações leves 60fps (Propus · 23/12/2026)
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) document.documentElement.classList.add("js");

  // 1. Mobile nav toggle
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      })
    );
  }

  // 2. Scroll reveal (IntersectionObserver + scroll safety check)
  const reveals = [...document.querySelectorAll(".reveal")];
  const checkVisible = () => {
    const h = window.innerHeight || 900;
    for (const el of reveals) {
      if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top <= h + 80) {
        el.classList.add("is-visible");
      }
    }
  };
  if (!prefersReduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: "80px 0px 80px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
    window.addEventListener("scroll", checkVisible, { passive: true });
    checkVisible();
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 3. Subtle GPU hero parallax
  const heroImg = document.querySelector("[data-parallax]");
  if (heroImg && !prefersReduced && window.innerWidth >= 980) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            const y = Math.min(window.scrollY, 700);
            heroImg.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // 4. Portfolio category filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".work-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      cards.forEach((c) => {
        const match = cat === "all" || c.dataset.cat === cat;
        c.classList.toggle("is-hidden", !match);
      });
    });
  });

  // 5. Quick WhatsApp quote form
  const form = document.getElementById("quote-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const service = document.getElementById("q-service")?.value || "Projeto em Serralheria";
      const city = document.getElementById("q-city")?.value?.trim() || "São José dos Pinhais/PR";
      const notes = document.getElementById("q-notes")?.value?.trim() || "Gostaria de agendar visita técnica.";
      const msg = `Olá, equipe HJ Serralheria e Metalúrgica! Gostaria de um orçamento em até 24h.%0A• Projeto: ${encodeURIComponent(service)}%0A• Local: ${encodeURIComponent(city)}%0A• Detalhes: ${encodeURIComponent(notes)}`;
      window.open(`https://wa.me/5541997165089?text=${msg}`, "_blank", "noopener,noreferrer");
    });
  }

  // 6. Preview copyright modal
  const modal = document.getElementById("terms-modal");
  const openBtn = document.getElementById("open-terms");
  const closeBtn = document.getElementById("close-terms");
  if (modal && openBtn && closeBtn) {
    openBtn.addEventListener("click", () => modal.showModal());
    closeBtn.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
    });
  }
})();
