/* Metal Martins · Interação por Nicho v1 + Reveal + Modal · 2026-12-23 */
(() => {
  "use strict";

  // Mobile menu
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal on scroll (GPU-only, zero-blank guarantee)
  const reveals = document.querySelectorAll(".reveal");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-anim");
    const showVisible = () => {
      const vh = window.innerHeight || 900;
      reveals.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh + 140) el.classList.add("is-visible");
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "120px 0px" });
    reveals.forEach((el) => io.observe(el));
    showVisible();
    window.addEventListener("scroll", showVisible, { passive: true });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Configurador Técnico de Galpão & Estrutura Metálica (Interação por Nicho v1)
  const state = {
    tipo: "Galpão Pré-Moldado + Cobertura Metálica",
    area: 600,
    peDireito: 9,
    fechamento: "Pré-moldado + Telha Termoacústica",
    cidade: "Araquari/SC"
  };

  const tipoBtns = document.querySelectorAll("[data-tipo]");
  const pdBtns = document.querySelectorAll("[data-pd]");
  const areaInput = document.getElementById("cfg-area");
  const areaLabel = document.getElementById("cfg-area-val");
  const fechSelect = document.getElementById("cfg-fechamento");
  const cidSelect = document.getElementById("cfg-cidade");
  const outArea = document.getElementById("out-area");
  const outVol = document.getElementById("out-vol");
  const outPrazo = document.getElementById("out-prazo");
  const outSpec = document.getElementById("out-spec");
  const waBtn = document.getElementById("cfg-wa-btn");
  const copyBtn = document.getElementById("cfg-copy-btn");
  const copyFb = document.getElementById("cfg-copy-fb");
  const svgSpan = document.getElementById("bp-span-label");
  const svgHeight = document.getElementById("bp-height-label");
  const svgType = document.getElementById("bp-type-label");
  const svgRoof = document.getElementById("bp-roof");
  const svgCols = document.getElementById("bp-cols");
  const svgMez = document.getElementById("bp-mezanino");

  function renderConfig() {
    const area = Number(state.area);
    const pd = Number(state.peDireito);
    const vol = area * pd;
    const spanEst = Math.round(Math.sqrt(area * 0.45));
    const lenEst = Math.round(area / Math.max(spanEst, 1));

    // Estimated phases in multiples of 3 weeks (clearly labeled illustrative)
    const weeks = area <= 600 ? "6 a 9 semanas*" : area <= 1500 ? "9 a 15 semanas*" : "15 a 21 semanas*";

    if (areaLabel) areaLabel.textContent = area.toLocaleString("pt-BR") + " m²";
    if (outArea) outArea.textContent = area.toLocaleString("pt-BR") + " m²";
    if (outVol) outVol.textContent = vol.toLocaleString("pt-BR") + " m³*";
    if (outPrazo) outPrazo.textContent = weeks;
    if (outSpec) {
      outSpec.textContent = state.tipo + " · " + state.fechamento + " · " + state.cidade;
    }

    // Update blueprint SVG proportions
    const topY = Math.max(46, 132 - pd * 6.5);
    const ridgeY = topY - 22;
    if (svgRoof) {
      svgRoof.setAttribute("points", "54," + topY + " 210," + ridgeY + " 366," + topY);
    }
    if (svgCols) {
      svgCols.innerHTML =
        '<rect x="52" y="' + topY + '" width="12" height="' + (158 - topY) + '" fill="#CFA871"/>' +
        '<rect x="356" y="' + topY + '" width="12" height="' + (158 - topY) + '" fill="#CFA871"/>' +
        '<line x1="58" y1="' + topY + '" x2="362" y2="' + topY + '" stroke="#93A0B0" stroke-width="2" stroke-dasharray="5 4"/>';
    }
    if (svgMez) {
      const showMez = /Mezanino/i.test(state.tipo) || /Mezanino/i.test(state.fechamento);
      svgMez.style.display = showMez ? "block" : "none";
    }
    if (svgSpan) svgSpan.textContent = "Vão est. ~" + spanEst + " m × " + lenEst + " m (" + area.toLocaleString("pt-BR") + " m²)";
    if (svgHeight) svgHeight.textContent = "Pé-direito " + pd + " m";
    if (svgType) svgType.textContent = state.tipo.toUpperCase();

    const msg =
      "Olá, equipe Metal Martins! Simulei uma configuração de obra no site:\n" +
      "• Tipo: " + state.tipo + "\n" +
      "• Área estimada: " + area.toLocaleString("pt-BR") + " m²\n" +
      "• Pé-direito: " + pd + " m\n" +
      "• Fechamento/Cobertura: " + state.fechamento + "\n" +
      "• Cidade/Região: " + state.cidade + "\n" +
      "Gostaria de conversar sobre viabilidade técnica e orçamento.";

    if (waBtn) {
      waBtn.setAttribute("href", "https://wa.me/5547997137923?text=" + encodeURIComponent(msg));
    }
    return msg;
  }

  tipoBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tipoBtns.forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      state.tipo = btn.getAttribute("data-tipo") || state.tipo;
      renderConfig();
    });
  });

  pdBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      pdBtns.forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      state.peDireito = Number(btn.getAttribute("data-pd") || 9);
      renderConfig();
    });
  });

  if (areaInput) {
    areaInput.addEventListener("input", () => {
      state.area = Number(areaInput.value);
      renderConfig();
    });
  }
  if (fechSelect) {
    fechSelect.addEventListener("change", () => {
      state.fechamento = fechSelect.value;
      renderConfig();
    });
  }
  if (cidSelect) {
    cidSelect.addEventListener("change", () => {
      state.cidade = cidSelect.value;
      renderConfig();
    });
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const txt = renderConfig();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          if (copyFb) copyFb.textContent = "Resumo técnico copiado para a área de transferência.";
        }).catch(() => {
          if (copyFb) copyFb.textContent = "Use o botão do WhatsApp para enviar a especificação.";
        });
      } else if (copyFb) {
        copyFb.textContent = "Use o botão do WhatsApp para enviar a especificação.";
      }
    });
  }

  renderConfig();

  // Terms modal
  const dialog = document.getElementById("terms-dialog");
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  if (dialog && openTerms && closeTerms) {
    openTerms.addEventListener("click", () => dialog.showModal());
    closeTerms.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
