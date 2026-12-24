/* Loja Siloti: fotos reais de produto (base64 -> Blob), lightbox e palete 3D em CSS */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Dados da loja ----------
  window.__SILOTI_LOJA_INFO__ = {
    "fuba-italiano":     { photo: true, pack: "Pacote 1 kg · fardo 20×1 kg", min: "1 pacote no distribuidor online", alt: "Pacote de 1 kg de Fubá Italiano Siloti (Farinha Média de Milho)" },
    "canjiquinha-fina":  { photo: true, pack: "Pacote 1 kg · fardo 20×1 kg", min: "1 pacote no distribuidor online", alt: "Pacote de 1 kg de Canjiquinha de Milho Siloti" },
    "fuba-mimoso":       { photo: true, pack: "Pacote 1 kg · fardo 20×1 kg", min: "Sob consulta", alt: "Pacote de 1 kg de Fubá Mimoso Siloti (Farinha Fina de Milho)" },
    "fuba-pre-cozido":   { photo: false, pack: "Embalagem varejo · peso a confirmar", min: "Sob consulta" },
    "flocos-milho":      { photo: false, pack: "Embalagem varejo · peso a confirmar", min: "Sob consulta" },
    "flocao-milho":      { photo: true, pack: "Pacote 500 g", min: "Sob consulta", alt: "Pacote de 500 g de Flocão Siloti (Farinha de Milho Flocada)" },
    "canjica-amarela":   { photo: false, pack: "Varejo ou sacaria · peso a confirmar", min: "Sob consulta" },
    "creme-milho":       { photo: false, pack: "Sacaria industrial · peso a confirmar", min: "Sob consulta B2B" },
    "gritz-fino":        { photo: false, pack: "Sacaria industrial · peso a confirmar", min: "Sob consulta B2B" },
    "gritz-grosso":      { photo: false, pack: "Sacaria industrial · peso a confirmar", min: "Sob consulta B2B" },
    "canjiquinha-grossa":{ photo: false, pack: "Sacaria industrial · peso a confirmar", min: "Sob consulta B2B" },
    "farelo-milho":      { photo: false, pack: "Sacaria ou granel · peso a confirmar", min: "Sob consulta B2B" }
  };
  var NAMES = {
    "fuba-italiano": "Fubá Italiano (Farinha Média) · 1 kg",
    "canjiquinha-fina": "Canjiquinha de Milho Siloti · 1 kg",
    "fuba-mimoso": "Fubá Mimoso (Farinha Fina) · 1 kg",
    "flocao-milho": "Flocão de Milho Siloti · 500 g"
  };

  // ---------- Carregamento das imagens (partes base64 publicadas como texto) ----------
  var webpOK = null;
  function supportsWebp() {
    if (webpOK !== null) return webpOK;
    try {
      var c = document.createElement("canvas");
      webpOK = c.toDataURL("image/webp").indexOf("data:image/webp") === 0;
    } catch (e) { webpOK = false; }
    return webpOK;
  }
  var cache = {};
  function loadImg(key) {
    if (cache[key]) return cache[key];
    cache[key] = fetch("media/" + key + ".b64.txt").then(function (r) {
      if (!r.ok) throw new Error("imagem " + key + " HTTP " + r.status);
      return r.text();
    }).then(function (t) {
      var bin = atob(t.replace(/\s+/g, ""));
      var buf = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      var mime = /\.jpg$/.test(key) ? "image/jpeg" : "image/webp";
      return URL.createObjectURL(new Blob([buf], { type: mime }));
    }).catch(function (e) { delete cache[key]; throw e; });
    return cache[key];
  }
  function cardKey(id) { return supportsWebp() ? "prod-" + id + "-400.webp" : "prod-" + id + "-800.jpg"; }
  function fullKey(id) { return supportsWebp() ? "prod-" + id + "-800.webp" : "prod-" + id + "-800.jpg"; }

  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var img = en.target, id = img.getAttribute("data-prod-img");
      loadImg(cardKey(id)).then(function (u) { img.src = u; img.classList.add("loaded"); }).catch(function () {});
    });
  }, { rootMargin: "300px 0px" }) : null;

  function hydrate() {
    document.querySelectorAll("img[data-prod-img]").forEach(function (img) {
      if (img.getAttribute("src")) return;
      if (io) io.observe(img);
      else { var id = img.getAttribute("data-prod-img"); loadImg(cardKey(id)).then(function (u) { img.src = u; }).catch(function () {}); }
    });
  }
  document.addEventListener("siloti:catalog-rendered", hydrate);

  // ---------- Lightbox ----------
  var lb = document.getElementById("prod-lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-caption");
  var lastFocus = null;
  function openLb(id) {
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.classList.add("lb-open");
    lbCap.textContent = NAMES[id] || id;
    lbImg.alt = (window.__SILOTI_LOJA_INFO__[id] || {}).alt || NAMES[id] || "";
    lbImg.removeAttribute("src");
    loadImg(cardKey(id)).then(function (u) { if (!lbImg.getAttribute("src")) lbImg.src = u; }).catch(function () {});
    loadImg(fullKey(id)).then(function (u) { lbImg.src = u; }).catch(function () {});
    document.getElementById("lightbox-close").focus();
  }
  function closeLb() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("lb-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-zoom]");
    if (b) { openLb(b.getAttribute("data-zoom")); return; }
    if (e.target.id === "lightbox-bg" || e.target.id === "lightbox-close") closeLb();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLb();
    if (e.key === "Tab" && !lb.hidden) { e.preventDefault(); document.getElementById("lightbox-close").focus(); }
  });

  // ---------- Palete 3D (CSS 3D) ----------
  // Palete PBR 1,00 x 1,20 m, altura 137 mm (manual ABRAS, via Nivek Logística).
  // saco 25 kg: 4 por camada, 9 a 11 camadas (ODOD, 25 kg bag pallet plans).
  // saco 50 kg: 5 por camada (3 + 2), até 5 camadas para ficar perto da capacidade de 1.200 kg.
  // fardo 20x1 kg: 50 fardos = 1 palete (pacote "Palete Atacado" já publicado) -> 10 por camada x 5 camadas.
  var FORMATS = {
    fardo20: { unit: "fardos", unit1: "fardo", kg: 20, perLayer: 10, maxLayers: 5, layerH: 0.15, kind: "fardo", label: "Quantidade de fardos",
      note: "Fardo 20×1 kg: 10 fardos por camada em até 5 camadas (50 fardos = 1 palete de 1.000 kg, como no pacote Palete Atacado). Montagem ilustrativa." },
    saco25:  { unit: "sacos", unit1: "saco", kg: 25, perLayer: 4, maxLayers: 10, layerH: 0.115, kind: "saco", label: "Quantidade de sacos",
      note: "Saco 25 kg: 4 sacos por camada, camadas cruzadas, até 10 camadas (40 sacos = 1.000 kg). Peso do saco industrial Siloti a confirmar. Montagem ilustrativa." },
    saco50:  { unit: "sacos", unit1: "saco", kg: 50, perLayer: 5, maxLayers: 5, layerH: 0.17, kind: "saco", label: "Quantidade de sacos",
      note: "Saco 50 kg: 5 sacos por camada (3 + 2), até 5 camadas (25 sacos ≈ 1.250 kg, perto da capacidade de 1.200 kg do PBR). Peso do saco industrial Siloti a confirmar. Montagem ilustrativa." }
  };
  var stage = document.getElementById("pallet-stage");
  var scene = document.getElementById("pallet-scene");
  if (stage && scene) initPallet();

  function initPallet() {
    var fmt = "fardo20";
    var qty = 30;
    var rotY = -32, rotX = 22;
    var PX = 150; // px por metro
    var built = {}; // chave -> elemento de camada

    function dims() {
      var r = stage.getBoundingClientRect();
      PX = Math.max(90, Math.min(160, (r.width - 40) / 1.75));
    }

    function box(cls, w, h, d, x, y, z, extra) {
      // w: eixo x, h: eixo y (vertical), d: eixo z. x,y,z: canto mínimo. y cresce para cima.
      var el = document.createElement("div");
      el.className = "p3 " + cls;
      el.style.width = w + "px"; el.style.height = h + "px";
      var faces = [["front", w, h], ["back", w, h], ["right", d, h], ["left", d, h], ["top", w, d], ["bottom", w, d]];
      faces.forEach(function (f) {
        var s = document.createElement("i");
        s.className = "f f-" + f[0];
        s.style.width = f[1] + "px"; s.style.height = f[2] + "px";
        var fw = f[1], fh = f[2];
        var t = "";
        switch (f[0]) {
          case "front":  t = "translateZ(" + (d / 2) + "px)"; break;
          case "back":   t = "rotateY(180deg) translateZ(" + (d / 2) + "px)"; break;
          case "right":  t = "rotateY(90deg) translateZ(" + (w / 2) + "px)"; break;
          case "left":   t = "rotateY(-90deg) translateZ(" + (w / 2) + "px)"; break;
          case "top":    t = "rotateX(90deg) translateZ(" + (h / 2) + "px)"; break;
          case "bottom": t = "rotateX(-90deg) translateZ(" + (h / 2) + "px)"; break;
        }
        s.style.left = ((w - fw) / 2) + "px";
        s.style.top = ((h - fh) / 2) + "px";
        s.style.transform = t;
        el.appendChild(s);
      });
      el.style.left = (-w / 2) + "px"; el.style.top = (-h / 2) + "px";
      el.style.transform = "translate3d(" + (x + w / 2) + "px," + (-(y + h / 2)) + "px," + (z + d / 2) + "px)";
      if (extra) extra(el);
      return el;
    }

    function buildPalletBase() {
      var g = document.createElement("div");
      g.className = "pgroup";
      var W = 1.2 * PX, D = 1.0 * PX, H = 0.137 * PX;
      // blocos
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
        var bw = 0.1 * PX;
        g.appendChild(box("wood block", bw, H * 0.62, bw, -W / 2 + 0.02 * PX + i * (W - bw - 0.04 * PX) / 2, H * 0.14, -D / 2 + 0.02 * PX + j * (D - bw - 0.04 * PX) / 2));
      }
      // tábuas inferiores (3)
      for (var k = 0; k < 3; k++) {
        g.appendChild(box("wood", 0.1 * PX, H * 0.14, D, -W / 2 + k * (W - 0.1 * PX) / 2, 0, -D / 2));
      }
      // tábuas superiores (6)
      var n = 6, sw = 0.1 * PX;
      for (var m = 0; m < n; m++) {
        g.appendChild(box("wood deck", sw, H * 0.16, D, -W / 2 + m * (W - sw) / (n - 1), H * 0.84, -D / 2));
      }
      return g;
    }

    // layout por camada (em metros, origem no centro do palete)
    function layout(f, layerIdx) {
      var items = [];
      if (f.kind === "fardo") {
        // 10 fardos: 5 colunas no lado de 1,20 m x 2 fileiras
        var fw = 0.235, fd = 0.47;
        for (var r = 0; r < 2; r++) for (var c = 0; c < 5; c++) {
          items.push({ x: -0.6 + 0.005 + c * 0.238, z: -0.5 + 0.02 + r * 0.49, w: fw, d: fd });
        }
      } else if (f.perLayer === 4) {
        // 4 sacos 25 kg em catavento, alternando a orientação por camada
        var L = 0.58, S = 0.44;
        var pat = layerIdx % 2 === 0
          ? [[-0.29, -0.22, L, S], [-0.29, 0.22, L, S], [0.29, -0.22, L, S], [0.29, 0.22, L, S]]
          : [[-0.22, -0.29, S, L], [0.22, -0.29, S, L], [-0.22, 0.29, S, L], [0.22, 0.29, S, L]];
        // catavento: 2 horizontais + 2 verticais
        pat = layerIdx % 2 === 0
          ? [[-0.30, -0.21, 0.58, 0.42], [-0.30, 0.21, 0.58, 0.42], [0.30, -0.29, 0.42, 0.58], [0.30, 0.29, 0.42, 0.58]]
          : [[-0.30, -0.29, 0.42, 0.58], [-0.30, 0.29, 0.42, 0.58], [0.30, -0.21, 0.58, 0.42], [0.30, 0.21, 0.58, 0.42]];
        pat.forEach(function (p) { items.push({ x: p[0] - p[2] / 2, z: p[1] - p[3] / 2, w: p[2], d: p[3] }); });
      } else {
        // 5 sacos 50 kg: 3 ao longo de um lado + 2 no outro, alternando
        var pat5 = layerIdx % 2 === 0
          ? [[-0.39, -0.20, 0.38, 0.56], [0, -0.20, 0.38, 0.56], [0.39, -0.20, 0.38, 0.56], [-0.29, 0.30, 0.57, 0.38], [0.29, 0.30, 0.57, 0.38]]
          : [[-0.39, 0.20, 0.38, 0.56], [0, 0.20, 0.38, 0.56], [0.39, 0.20, 0.38, 0.56], [-0.29, -0.30, 0.57, 0.38], [0.29, -0.30, 0.57, 0.38]];
        pat5.forEach(function (p) { items.push({ x: p[0] - p[2] / 2, z: p[1] - p[3] / 2, w: p[2], d: p[3] }); });
      }
      return items;
    }

    var baseH = 0.137;
    function layerEl(f, idx, count) {
      var g = document.createElement("div");
      g.className = "pgroup player";
      var lh = f.layerH * PX;
      var y = (baseH + idx * f.layerH) * PX;
      layout(f, idx).slice(0, count).forEach(function (it) {
        g.appendChild(box(f.kind === "fardo" ? "pack fardo" : "pack saco", it.w * PX, lh * 0.94, it.d * PX, it.x * PX, y, it.z * PX));
      });
      return g;
    }

    var film = null;
    function filmEl(f, layers, topCount) {
      var h = (layers - (topCount < f.perLayer ? 1 : 0)) * f.layerH + (topCount < f.perLayer ? f.layerH : 0);
      var el = box("film", 1.24 * PX, h * PX + 0.02 * PX, 1.04 * PX, -0.62 * PX, (baseH - 0.03) * PX, -0.52 * PX);
      return el;
    }

    function render(animate) {
      var f = FORMATS[fmt];
      dims();
      scene.innerHTML = "";
      built = {};
      scene.appendChild(buildPalletBase());
      var layers = Math.ceil(qty / f.perLayer);
      for (var i = 0; i < layers; i++) {
        var count = Math.min(f.perLayer, qty - i * f.perLayer);
        var le = layerEl(f, i, count);
        scene.appendChild(le);
      }
      film = filmEl(f, layers, Math.min(f.perLayer, qty - (layers - 1) * f.perLayer));
      scene.appendChild(film);
      applyRot();
      updateStats();
    }

    function applyRot() {
      scene.style.transform = "rotateX(" + (-rotX) + "deg) rotateY(" + rotY + "deg)";
    }

    var fmtKg = function (n) { return n.toLocaleString("pt-BR") + " kg"; };
    function updateStats() {
      var f = FORMATS[fmt];
      var layers = Math.ceil(qty / f.perLayer);
      var h = baseH + layers * f.layerH;
      document.getElementById("pst-layers").textContent = layers + (layers === 1 ? " camada" : " camadas") + " · " + f.perLayer + "/camada";
      document.getElementById("pst-units-label").textContent = f.unit.charAt(0).toUpperCase() + f.unit.slice(1);
      document.getElementById("pst-units").textContent = qty + " " + (qty === 1 ? f.unit1 : f.unit);
      document.getElementById("pst-kg").textContent = fmtKg(qty * f.kg);
      document.getElementById("pst-h").textContent = h.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " m";
      document.getElementById("pallet-note").textContent = f.note;
      stage.setAttribute("aria-label", "Palete PBR ilustrativo com " + qty + " " + f.unit + " em " + layers + (layers === 1 ? " camada, " : " camadas, ") + fmtKg(qty * f.kg) + ", altura aproximada de " + h.toFixed(2).replace(".", ",") + " m");
    }

    var qtyInput = document.getElementById("pallet-qty");
    var range = document.getElementById("pallet-range");
    function setQty(v, src) {
      var f = FORMATS[fmt];
      var max = f.perLayer * f.maxLayers;
      v = Math.round(Number(v));
      if (!isFinite(v)) v = 1;
      v = Math.max(1, Math.min(max, v));
      qty = v;
      if (src !== "num") qtyInput.value = v;
      range.value = v;
      render();
    }
    function setFormat(v) {
      fmt = v;
      var f = FORMATS[fmt];
      var max = f.perLayer * f.maxLayers;
      qtyInput.max = max; range.max = max;
      document.getElementById("pallet-qty-label").textContent = f.label;
      if (qty > max) qty = max;
      if (fmt === "fardo20" && qty === 1) qty = 30;
      qtyInput.value = qty; range.value = qty;
      render();
    }
    document.querySelectorAll('input[name="pallet-format"]').forEach(function (r) {
      r.addEventListener("change", function () { if (r.checked) { setFormat(r.value); if (window.propusTrack) window.propusTrack("palete_formato", r.value); } });
    });
    document.getElementById("pallet-minus").addEventListener("click", function () { setQty(qty - 1); });
    document.getElementById("pallet-plus").addEventListener("click", function () { setQty(qty + 1); });
    range.addEventListener("input", function () { setQty(range.value); });
    qtyInput.addEventListener("change", function () { setQty(qtyInput.value); });
    qtyInput.addEventListener("input", function () { if (qtyInput.value !== "") setQty(qtyInput.value, "num"); });

    // rotação por arraste e leve giro ao passar o mouse
    var drag = null;
    stage.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX };
      stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
      stage.classList.add("dragging");
    });
    stage.addEventListener("pointermove", function (e) {
      if (drag) {
        rotY = drag.ry + (e.clientX - drag.x) * 0.4;
        rotX = Math.max(8, Math.min(60, drag.rx + (e.clientY - drag.y) * 0.25));
        applyRot();
      } else if (!reduce && e.pointerType === "mouse") {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        scene.style.transform = "rotateX(" + (-rotX) + "deg) rotateY(" + (rotY + dx * 14) + "deg)";
      }
    });
    function endDrag() { if (drag) { drag = null; stage.classList.remove("dragging"); applyRot(); } }
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("pointerleave", function () { endDrag(); if (!drag) applyRot(); });
    stage.tabIndex = 0;
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { rotY -= 10; applyRot(); e.preventDefault(); }
      if (e.key === "ArrowRight") { rotY += 10; applyRot(); e.preventDefault(); }
    });
    stage.setAttribute("aria-roledescription", "modelo 3D giratório");

    var rT;
    window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(render, 150); });
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hydrate);
  else hydrate();
})();
