(function () {
      var yearEl = document.getElementById("yearNow");
      if (yearEl) yearEl.textContent = String(new Date().getFullYear());

      // Mobile drawer
      var menuBtn = document.getElementById("menuBtn");
      var drawer = document.getElementById("mobileDrawer");
      if (menuBtn && drawer) {
        menuBtn.addEventListener("click", function () {
          var open = drawer.classList.toggle("is-open");
          menuBtn.setAttribute("aria-expanded", String(open));
        });
        drawer.querySelectorAll("a").forEach(function (link) {
          link.addEventListener("click", function () {
            drawer.classList.remove("is-open");
            menuBtn.setAttribute("aria-expanded", "false");
          });
        });
      }

      // Quote builder state
      var state = {
        porto: "Porto de São Francisco do Sul",
        operacao: "Importação",
        container: "40' HC"
      };
      var inputCidade = document.getElementById("inputCidade");
      var inputObs = document.getElementById("inputObs");
      var msgEl = document.getElementById("quoteMessage");
      var waEl = document.getElementById("quoteWaLink");

      function updateQuote() {
        var cidade = inputCidade && inputCidade.value.trim() ? inputCidade.value.trim() : "A informar";
        var obs = inputObs && inputObs.value.trim() ? inputObs.value.trim() : "";
        var lines = [
          "Olá, equipe Primeway Logística! Gostaria de solicitar uma cotação de contêiner:",
          "",
          "• Porto: " + state.porto,
          "• Operação: " + state.operacao,
          "• Equipamento: " + state.container,
          "• Origem/Destino: " + cidade
        ];
        if (obs) lines.push("• Observação: " + obs);
        var text = lines.join("\n");
        if (msgEl) msgEl.textContent = text;
        if (waEl) waEl.href = "https://wa.me/5547997934464?text=" + encodeURIComponent(text);
      }

      document.querySelectorAll(".pill-grid").forEach(function (group) {
        var key = group.getAttribute("data-group");
        group.querySelectorAll(".pill-btn").forEach(function (btn) {
          btn.addEventListener("click", function () {
            group.querySelectorAll(".pill-btn").forEach(function (b) {
              b.setAttribute("aria-pressed", "false");
            });
            btn.setAttribute("aria-pressed", "true");
            state[key] = btn.getAttribute("data-value");
            updateQuote();
          });
        });
      });

      if (inputCidade) inputCidade.addEventListener("input", updateQuote);
      if (inputObs) inputObs.addEventListener("input", updateQuote);
      updateQuote();

      // Interactive Ports Explorer
      var portData = {
        sfs: {
          kicker: "Corredor BR-280 · Proximidade direta",
          title: "Porto de São Francisco do Sul",
          desc: "Atendimento ágil a partir da base da Primeway em Araquari, reduzindo tempo de deslocamento até o terminal e facilitando o cumprimento de janelas de agendamento, coletas de importação, entregas de exportação e devolução de contêineres vazios.",
          axis: "BR-280 / BR-101",
          ops: "Importação, Exportação, DTA e Vazios",
          quoteName: "Porto de São Francisco do Sul"
        },
        itapoa: {
          kicker: "Norte de Santa Catarina · Terminal privativo",
          title: "Porto Itapoá",
          desc: "Operação estruturada para um dos terminais de contêineres mais movimentados do país, com conferência antecipada de DTA/DI/BL, emissão ágil de CT-e via MaisFrete e acompanhamento em tempo real pelo GoBrax.",
          axis: "BR-101 / SC-417",
          ops: "Importação, Exportação, DTA e Vazios",
          quoteName: "Porto Itapoá"
        },
        portonave: {
          kicker: "Navegantes · Vale do Itajaí",
          title: "Portonave (Navegantes)",
          desc: "Cobertura rodoviária dedicada ligando o terminal de Navegantes às indústrias e centros de distribuição de Santa Catarina e região Sul, com gerenciamento de risco Elite GR e 3 a 4 check-ins diários por viagem.",
          axis: "BR-101 Sul / BR-470",
          ops: "Importação, Exportação, Reefer e Vazios",
          quoteName: "Portonave (Navegantes)"
        },
        itajai: {
          kicker: "Complexo Portuário do Itajaí-Açu",
          title: "Porto de Itajaí",
          desc: "Atendimento completo em retiradas, entregas e devoluções de vazios no complexo de Itajaí, com controle documental rigoroso do agendamento até o comprovante de devolução (RIC).",
          axis: "BR-101 Sul / BR-470",
          ops: "Importação, Exportação, DTA e Vazios",
          quoteName: "Porto de Itajaí"
        }
      };

      var pdKicker = document.getElementById("pdKicker");
      var pdTitle = document.getElementById("pdTitle");
      var pdDesc = document.getElementById("pdDesc");
      var pdAxis = document.getElementById("pdAxis");
      var pdOps = document.getElementById("pdOps");
      var pdCta = document.getElementById("pdCta");

      document.querySelectorAll(".port-tab").forEach(function (tab) {
        tab.addEventListener("click", function () {
          var key = tab.getAttribute("data-port");
          var item = portData[key];
          if (!item) return;
          document.querySelectorAll(".port-tab").forEach(function (t) {
            t.setAttribute("aria-selected", "false");
          });
          tab.setAttribute("aria-selected", "true");
          if (pdKicker) pdKicker.textContent = item.kicker;
          if (pdTitle) pdTitle.textContent = item.title;
          if (pdDesc) pdDesc.textContent = item.desc;
          if (pdAxis) pdAxis.textContent = item.axis;
          if (pdOps) pdOps.textContent = item.ops;
          if (pdCta) pdCta.setAttribute("data-select-port", item.quoteName);
        });
      });

      if (pdCta) {
        pdCta.addEventListener("click", function () {
          var targetPort = pdCta.getAttribute("data-select-port");
          if (!targetPort) return;
          var portoGroup = document.querySelector('.pill-grid[data-group="porto"]');
          if (!portoGroup) return;
          portoGroup.querySelectorAll(".pill-btn").forEach(function (b) {
            var match = b.getAttribute("data-value") === targetPort;
            b.setAttribute("aria-pressed", String(match));
            if (match) state.porto = targetPort;
          });
          updateQuote();
        });
      }
    
      (function () {
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var targets = document.querySelectorAll(".section-head, .proof-cell, .corridor-panel, .quote-form, .quote-preview, .bento-card, .port-tabs, .port-detail, .step-card, .faq-list, .cta-band, .photo-hero, .frota-grid > .media-slot, .op-photo, .op-copy");
        if (reduce || !("IntersectionObserver" in window)) return;
        document.documentElement.classList.add("js-reveal");
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
          });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        targets.forEach(function (el) {
          el.classList.add("reveal");
          var sibs = Array.prototype.slice.call(el.parentNode.children);
          var pos = sibs.indexOf(el);
          if (pos > 0) el.style.setProperty("--rd", Math.min(pos, 4) * 70 + "ms");
          io.observe(el);
        });
      })();

      var svg = document.querySelector(".corridor-svg");
      function highlightPort(key) {
        if (!svg) return;
        svg.classList.toggle("has-focus", !!key);
        svg.querySelectorAll(".map-node, .route-pulse").forEach(function (n) {
          n.classList.toggle("is-active", !!key && n.getAttribute("data-port") === key);
        });
      }
      document.querySelectorAll(".port-tab").forEach(function (tab) {
        tab.addEventListener("click", function () { highlightPort(tab.getAttribute("data-port")); });
      });
      if (svg) {
        svg.querySelectorAll(".map-node").forEach(function (n) {
          n.addEventListener("mouseenter", function () { highlightPort(n.getAttribute("data-port")); });
        });
        svg.addEventListener("mouseleave", function () { highlightPort(null); });
      }

      (function () {
        var box = document.getElementById("quoteMessage");
        if (!box) return;
        function pulse() {
          box.classList.add("is-updating");
          clearTimeout(box._t);
          box._t = setTimeout(function () { box.classList.remove("is-updating"); }, 160);
        }
        document.querySelectorAll(".pill-btn").forEach(function (b) { b.addEventListener("click", pulse); });
        ["inputCidade", "inputObs"].forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener("input", pulse); });
      })();
    })();
