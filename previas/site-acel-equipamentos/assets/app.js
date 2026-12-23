/* ACEL — Interações leves 60fps (Propus 2026-12-23) */
(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav-links a").forEach((a) => {
      a.addEventListener("click", () => {
        header.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const tabs = Array.from(document.querySelectorAll("[role='tab']"));
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });

  const tipo = document.getElementById("op-tipo");
  const setor = document.getElementById("op-setor");
  const emp = document.getElementById("op-empresa");
  const preview = document.getElementById("quote-preview");
  const copyBtn = document.getElementById("copy-brief");
  const mail = document.getElementById("mail-brief");
  const buildText = () => {
    const empresa = emp && emp.value.trim() ? emp.value.trim() : "[Sua empresa]";
    return "Olá, equipe técnica da ACEL. Sou da " + empresa + " e gostaria de solicitar: " + (tipo ? tipo.value : "") + ", para aplicação em " + (setor ? setor.value : "") + ".";
  };
  const update = () => {
    const text = buildText();
    if (preview) preview.textContent = text;
    if (mail) mail.href = "mailto:vendas@acel-sc.com.br?subject=" + encodeURIComponent("Solicitação de especificação — " + (tipo ? tipo.value : "")) + "&body=" + encodeURIComponent(text);
  };
  [tipo, setor, emp].forEach((el) => el && el.addEventListener("input", update));
  update();
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildText());
        copyBtn.textContent = "Resumo copiado";
      } catch {
        copyBtn.textContent = "Selecione e copie o resumo acima";
      }
      setTimeout(() => { copyBtn.textContent = "Copiar resumo"; }, 2400);
    });
  }

  const dialog = document.getElementById("terms-modal");
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  if (openTerms && dialog && typeof dialog.showModal === "function") openTerms.addEventListener("click", () => dialog.showModal());
  if (closeTerms && dialog) closeTerms.addEventListener("click", () => dialog.close());
  if (dialog) dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const bg = document.querySelector(".hero-bg");
  if (bg && !reduce) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        bg.style.setProperty("--parallax", (y * 0.12).toFixed(1) + "px");
        ticking = false;
      });
    }, { passive: true });
  }
})();
