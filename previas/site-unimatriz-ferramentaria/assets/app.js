(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav-menu");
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

  // Reveal on scroll
  const els = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  // Subtle hero parallax
  const heroImg = document.querySelector(".parallax-img");
  if (heroImg && !reduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 700);
        heroImg.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
        ticking = false;
      });
    }, { passive: true });
  }

  // Interactive technical quote builder
  const form = document.getElementById("quote-form");
  const statusEl = document.getElementById("form-status");
  const copyBtn = document.getElementById("btn-copy-brief");

  function buildBrief() {
    const empresa = (document.getElementById("f-empresa")?.value || "").trim() || "Não informado";
    const segmento = document.getElementById("f-segmento")?.value || "Tubos e Conexões";
    const resina = document.getElementById("f-resina")?.value || "PVC";
    const detalhes = (document.getElementById("f-detalhes")?.value || "").trim() || "Solicito retorno técnico para análise do projeto.";
    return [
      "Solicitação de Cotação Técnica — Unimatriz Ferramentaria",
      "Empresa/Contato: " + empresa,
      "Segmento: " + segmento,
      "Resina principal: " + resina,
      "Detalhes: " + detalhes
    ].join("\n");
  }

  if (form && statusEl) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const body = buildBrief();
      const subject = encodeURIComponent("Cotação Técnica de Molde — " + (document.getElementById("f-segmento")?.value || "Unimatriz"));
      const mailto = "mailto:unimatriz@unimatriz.com?subject=" + subject + "&body=" + encodeURIComponent(body);
      statusEl.textContent = "Briefing técnico montado para unimatriz@unimatriz.com.";
      window.location.href = mailto;
    });
  }

  if (copyBtn && statusEl) {
    copyBtn.addEventListener("click", async () => {
      const text = buildBrief();
      try {
        await navigator.clipboard.writeText(text);
        statusEl.textContent = "Briefing copiado com sucesso. Cole no seu e-mail ou atendimento.";
      } catch {
        statusEl.textContent = "Briefing pronto para envio a unimatriz@unimatriz.com.";
      }
    });
  }

  // Terms modal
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
