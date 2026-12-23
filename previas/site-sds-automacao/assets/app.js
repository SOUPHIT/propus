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

  // Scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  }

  // Subtle GPU parallax on hero photo
  const heroImg = document.querySelector(".parallax-frame img");
  if (heroImg && !reduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 500);
          heroImg.style.transform = `translate3d(0, ${(y * 0.045).toFixed(1)}px, 0) scale(1.03)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // Compare tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      document.querySelectorAll(".tab-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      document.getElementById("compare-risco").hidden = target !== "risco";
      document.getElementById("compare-sds").hidden = target !== "sds";
    });
  });

  // Technical briefing generator
  const frente = document.getElementById("frente");
  const prazo = document.getElementById("prazo");
  const empresa = document.getElementById("empresa");
  const preview = document.getElementById("briefing-preview");
  const mailtoBtn = document.getElementById("mailto-btn");
  const copyBtn = document.getElementById("copy-briefing");

  function updateBriefing() {
    if (!frente || !prazo || !preview || !mailtoBtn) return;
    const emp = empresa && empresa.value.trim() ? ` Empresa/cidade: ${empresa.value.trim()}.` : "";
    const msg = `Olá, equipe técnica da SDS Automação. Gostaria de cotar: ${frente.value}. Janela prevista: ${prazo.value}.${emp} Podemos alinhar o escopo técnico?`;
    preview.textContent = msg;
    const subject = encodeURIComponent(`Cotação Técnica — ${frente.value}`);
    const body = encodeURIComponent(msg);
    mailtoBtn.href = `mailto:marketing@sdsautomacao.com.br?subject=${subject}&body=${body}`;
  }
  [frente, prazo, empresa].forEach((el) => el && el.addEventListener("input", updateBriefing));
  updateBriefing();

  if (copyBtn && preview) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(preview.textContent || "");
        copyBtn.textContent = "Resumo copiado";
        setTimeout(() => { copyBtn.textContent = "Copiar Resumo"; }, 2200);
      } catch {
        copyBtn.textContent = "Selecione e copie o texto";
      }
    });
  }

  // Terms modal
  const dlg = document.getElementById("terms-dialog");
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  if (dlg && openTerms && closeTerms) {
    openTerms.addEventListener("click", () => dlg.showModal());
    closeTerms.addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }
})();
