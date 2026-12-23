(() => {
  "use strict";

  // 1. Mobile menu
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("nav-mobile");
  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // 2. Scroll reveal (60fps GPU-only)
  const reveals = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  // 3. Filter 9 solutions
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll("#solutions-grid .sol-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      cards.forEach((card) => {
        card.hidden = cat !== "all" && card.getAttribute("data-cat") !== cat;
      });
    });
  });

  // 4. Quote builder (WhatsApp / Email)
  const form = document.getElementById("quote-form");
  const feedback = document.getElementById("form-feedback");
  const btnEmail = document.getElementById("btn-email");
  const buildText = () => {
    const fd = new FormData(form);
    const nome = String(fd.get("nome") || "").trim();
    const empresa = String(fd.get("empresa") || "").trim();
    const servico = String(fd.get("servico") || "").trim();
    const detalhes = String(fd.get("detalhes") || "").trim();
    if (!nome || !empresa || !detalhes) {
      feedback.textContent = "Preencha nome, empresa e resumo do equipamento para montar a solicitação.";
      return null;
    }
    feedback.textContent = "Solicitação estruturada com sucesso.";
    return "Olá, equipe da Automação Joinville!\n" +
      "Nome: " + nome + "\n" +
      "Empresa: " + empresa + "\n" +
      "Frente: " + servico + "\n" +
      "Escopo: " + detalhes;
  };
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = buildText();
      if (!msg) return;
      window.open("https://wa.me/554738047519?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    });
  }
  if (btnEmail && form) {
    btnEmail.addEventListener("click", () => {
      const msg = buildText();
      if (!msg) return;
      const subject = encodeURIComponent("Solicitação de Pré-Orçamento Técnico — Automação Joinville");
      window.location.href = "mailto:contato@automacaojoinville.com.br?subject=" + subject + "&body=" + encodeURIComponent(msg);
    });
  }

  // 5. Terms modal
  const modal = document.getElementById("terms-modal");
  const openTerms = document.getElementById("open-terms");
  const closeTerms = document.getElementById("close-terms");
  if (modal && openTerms && closeTerms) {
    openTerms.addEventListener("click", () => modal.showModal());
    closeTerms.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  }
})();
