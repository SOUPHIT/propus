/* Propus · Ricardo Rückert · propus.ia.br · Union Moldes Preview · 2026-12-23 */
(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  if (!prefersReduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Mobile menu
  const menuBtn = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Modal Termos da prévia
  const modal = document.getElementById("termsModal");
  const openBtn = document.getElementById("openTerms");
  const closeBtn = document.getElementById("closeTerms");
  if (modal && openBtn && closeBtn) {
    const close = () => modal.classList.remove("is-open");
    openBtn.addEventListener("click", () => modal.classList.add("is-open"));
    closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  // Interactive RFQ Technical Pre-Brief Builder
  const tipo = document.getElementById("rfqTipo");
  const setor = document.getElementById("rfqSetor");
  const prazo = document.getElementById("rfqPrazo");
  const empresa = document.getElementById("rfqEmpresa");
  const preview = document.getElementById("rfqPreview");
  const copyBtn = document.getElementById("copyRfq");

  function buildRfq() {
    if (!preview) return "";
    const emp = (empresa && empresa.value.trim()) || "[Sua indústria]";
    const txt = [
      "SOLICITAÇÃO DE PRÉ-ANÁLISE TÉCNICA — UNION MOLDES",
      "Empresa: " + emp,
      "Tipo de molde: " + (tipo ? tipo.value : ""),
      "Setor de aplicação: " + (setor ? setor.value : ""),
      "Janela desejada de projeto: " + (prazo ? prazo.value : ""),
      "Próximo passo: envio de arquivo 3D (STEP/IGES) e especificação de resina/liga para avaliação DFM."
    ].join("\n");
    preview.textContent = txt;
    return txt;
  }

  [tipo, setor, prazo, empresa].forEach((el) => {
    if (el) el.addEventListener("input", buildRfq);
  });
  buildRfq();

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const txt = buildRfq();
      try {
        await navigator.clipboard.writeText(txt);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Resumo técnico copiado";
        setTimeout(() => { copyBtn.textContent = orig; }, 2200);
      } catch {
        copyBtn.textContent = "Selecione e copie o resumo acima";
      }
    });
  }
})();
