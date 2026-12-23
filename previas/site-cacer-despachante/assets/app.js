// Propus · Interações 60fps · Cacer Comissária · 2026-12-23
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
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

  const reveals = document.querySelectorAll(".reveal");
  if (!prefersReduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px 140px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const heroImg = document.getElementById("heroParallax");
  if (heroImg && !prefersReduced) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = Math.min(window.scrollY, 600);
          heroImg.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabContents.forEach((panel) => {
        const match = panel.id === target;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  const opTipo = document.getElementById("opTipo");
  const opPorto = document.getElementById("opPorto");
  const opSetor = document.getElementById("opSetor");
  const simPreview = document.getElementById("simPreview");
  const simMailto = document.getElementById("simMailto");
  const simCopy = document.getElementById("simCopy");
  const simFeedback = document.getElementById("simFeedback");

  function updateSim() {
    if (!opTipo || !opPorto || !opSetor || !simPreview || !simMailto) return;
    const msg =
      "Olá, equipe Cacer Comissária. Gostaria de alinhar um processo de " +
      opTipo.value + " via " + opPorto.value +
      ", no segmento " + opSetor.value +
      ". Podemos conversar sobre prazos e documentação prévia?";
    simPreview.textContent = msg;
    const subj = encodeURIComponent("Consulta Aduaneira · " + opTipo.value);
    const body = encodeURIComponent(msg);
    simMailto.setAttribute("href", "mailto:comercial@cacer.com.br?subject=" + subj + "&body=" + body);
  }
  [opTipo, opPorto, opSetor].forEach((el) => el && el.addEventListener("change", updateSim));
  updateSim();

  if (simCopy && simPreview && simFeedback) {
    simCopy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(simPreview.textContent || "");
        simFeedback.textContent = "Resumo copiado para a área de transferência.";
      } catch {
        simFeedback.textContent = "Selecione o texto acima para copiar manualmente.";
      }
      setTimeout(() => { simFeedback.textContent = ""; }, 3000);
    });
  }

  const openTerms = document.getElementById("openTerms");
  const closeTerms = document.getElementById("closeTerms");
  const termsDialog = document.getElementById("termsDialog");
  if (openTerms && closeTerms && termsDialog) {
    openTerms.addEventListener("click", () => termsDialog.showModal());
    closeTerms.addEventListener("click", () => termsDialog.close());
    termsDialog.addEventListener("click", (e) => {
      if (e.target === termsDialog) termsDialog.close();
    });
  }
})();
