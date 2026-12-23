/*
  Autoria: Propus · Ricardo Rückert · propus.ia.br · 2026-12-23
  Interações 60fps + Simulador de Escopo Técnico + Modal de Termos
*/
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav-principal");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal on scroll
  const els = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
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
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
  }

  // Subtle GPU-only hero parallax
  const parallax = document.querySelector("[data-parallax]");
  if (parallax && !reduced) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 500);
          parallax.style.transform = `translate3d(0, ${(y * 0.045).toFixed(1)}px, 0)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  // Scope summary generator
  const form = document.getElementById("scope-form");
  const output = document.getElementById("scope-output");
  const copyBtn = document.getElementById("btn-copiar");
  if (form && output && copyBtn) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const servico = document.getElementById("f-servico").value;
      const estagio = document.getElementById("f-estagio").value;
      const empresa = (document.getElementById("f-empresa").value || "Não informado").trim();
      const text = [
        "SOLICITAÇÃO DE ANÁLISE TÉCNICA — IMPA JOINVILLE/SC",
        `• Serviço: ${servico}`,
        `• Estágio do projeto: ${estagio}`,
        `• Empresa / Contato: ${empresa}`,
        "• Canais diretos IMPA: (47) 3431-5700 | (47) 3465-1726"
      ].join("\n");
      output.textContent = text;
      output.hidden = false;
      copyBtn.hidden = false;
    });

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(output.textContent || "");
        copyBtn.textContent = "Resumo Copiado";
        setTimeout(() => { copyBtn.textContent = "Copiar Resumo"; }, 2000);
      } catch {
        copyBtn.textContent = "Selecione e copie";
      }
    });
  }

  // Terms modal
  const dialog = document.getElementById("terms-dialog");
  const openBtn = document.getElementById("open-terms");
  const closeBtn = document.getElementById("close-terms");
  if (dialog && openBtn && closeBtn) {
    openBtn.addEventListener("click", () => dialog.showModal());
    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
