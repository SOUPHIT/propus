/* Propus · Demonstrações ao vivo de cockpit — dados simulados, JS puro, sem bibliotecas. */
(function () {
  "use strict";
  var root = document.getElementById("cockpits-ao-vivo");
  if (!root) return;

  var S = 'class="ico"', A = 'class="ico-a"';
  var icons = {
    ship: '<g transform="translate(-16 -15)"><path ' + S + ' d="M3 21h26l-3.5 6.5h-19z"/><path ' + S + ' d="M7 21v-6h7v6M16 21V9h9v12"/><path ' + A + ' d="M18.5 12.5h4M18.5 16h4M9.5 18h2"/><path ' + S + ' d="M20.5 9V5.5"/><path class="water" d="M1 30c2.5-1.6 5-1.6 7.5 0s5 1.6 7.5 0 5-1.6 7.5 0 5 1.6 7.5 0"/></g>',
    truck: '<g transform="translate(-16 -13)"><path ' + S + ' d="M2 6h17v15H2z"/><path ' + S + ' d="M19 11h6l4.5 5v5H19z"/><path ' + A + ' d="M21.5 13h3l2.3 3h-5.3z"/><circle class="wheel ico" cx="8" cy="23" r="3"/><circle class="wheel ico" cx="24.5" cy="23" r="3"/><path ' + A + ' d="M5 10h11M5 14h11"/></g>',
    warehouse: '<g transform="translate(-16 -15)"><path ' + S + ' d="M3 13 16 4l13 9v16H3z"/><path ' + S + ' d="M10 29V17h12v12"/><path ' + A + ' d="M10 20h12M10 23h12M10 26h12"/></g>',
    harvester: '<g transform="translate(-16 -14)"><circle class="wheel ico" cx="11" cy="21" r="5.5"/><circle class="wheel ico" cx="25" cy="23" r="3.2"/><path ' + S + ' d="M6 16V9h11v7l4 2h5"/><path ' + A + ' d="M8.5 11.5h6v3h-6z"/><path ' + S + ' d="M17 7l6-3"/><circle class="reel ico-a" cx="3.5" cy="20" r="3.2"/><path ' + S + ' d="M3.5 16.8v6.4M.3 20h6.4"/><path ' + A + ' d="M6.5 20h3"/></g>',
    silo: '<g transform="translate(-13 -16)"><path ' + S + ' d="M3 11C3 5.5 23 5.5 23 11v18H3z"/><path ' + A + ' d="M3 15h20M3 20h20M3 25h20"/><path class="fill-g" d="M5 22.5c3-1.2 5 1 8 0s5-1 8 0V28H5z" opacity=".55"/><path ' + S + ' d="M13 7.5V3"/></g>',
    mixer: '<g transform="translate(-15 -16)"><path ' + S + ' d="M4 4h22l-7 12v9l-8 4v-13z"/><path ' + A + ' d="M8 8h14"/><g class="mix"><path ' + A + ' d="M15 17v8M12 21h6"/></g><circle cx="9" cy="6.2" r="1.1" fill="#22D3EE"/><circle cx="15" cy="6.4" r="1.1" fill="#F4CE7A"/><circle cx="21" cy="6.2" r="1.1" fill="#6EE7B7"/></g>',
    customer: '<g transform="translate(-14 -15)"><path ' + S + ' d="M3 13 14 4l11 9"/><path ' + S + ' d="M6 11v17h16V11"/><path ' + A + ' d="M11 28v-8h6v8"/><path ' + S + ' d="M20 27h7v-6h-4l-1.5-2.5H20z"/><circle class="wheel ico" cx="22" cy="28.5" r="1.6"/><circle class="wheel ico" cx="26" cy="28.5" r="1.6"/></g>'
  };

  // stages: [icon, label, sub]
  var demos = {
    porto: {
      stages: [["ship", "Navio", "descarga"], ["truck", "Caminhão", "pátio e fila"], ["warehouse", "Armazém", "recebimento"]],
      kpis: [
        { id: "ton", label: "Toneladas descarregadas", unit: "t", v: 18420, min: 18420, max: 26000, step: 38, dec: 0, cum: true, spark: true },
        { id: "fila", label: "Caminhões na fila", unit: "", v: 7, min: 2, max: 14, step: 1, dec: 0, int: true, warnAbove: 11 },
        { id: "patio", label: "Tempo médio no pátio", unit: "min", v: 42, min: 28, max: 65, step: 1.6, dec: 0 },
        { id: "ocup", label: "Ocupação do armazém", unit: "%", v: 76, min: 62, max: 92, step: 0.7, dec: 0, warnAbove: 88 },
        { id: "viag", label: "Viagens por hora", unit: "viag./h", v: 18, min: 12, max: 24, step: 0.8, dec: 0 }
      ],
      alert: function (k) {
        if (k.fila > 11) return ["warn", "Fila acima de 11 caminhões: sugerir abrir mais uma janela de descarga."];
        if (k.ocup > 88) return ["warn", "Armazém acima de 88% de ocupação: planejar expedição."];
        return ["ok", "Fluxo navio → caminhão → armazém dentro do ritmo previsto."];
      }
    },
    graos: {
      stages: [["harvester", "Colheitadeira", "colheita"], ["truck", "Caminhão", "em trânsito"], ["silo", "Armazém / silo", "secagem"]],
      kpis: [
        { id: "ha", label: "Hectares colhidos", unit: "ha", v: 312, min: 312, max: 480, step: 0.35, dec: 1, cum: true, spark: true },
        { id: "th", label: "Produtividade da colheita", unit: "t/h", v: 28.4, min: 21, max: 36, step: 0.6, dec: 1 },
        { id: "trans", label: "Caminhões em trânsito", unit: "", v: 5, min: 2, max: 9, step: 1, dec: 0, int: true },
        { id: "umid", label: "Umidade do silo", unit: "%", v: 13.2, min: 12.4, max: 14.6, step: 0.08, dec: 1, warnAbove: 14.2 },
        { id: "temp", label: "Temperatura do silo", unit: "°C", v: 21.5, min: 18, max: 27, step: 0.2, dec: 1, warnAbove: 25.5 },
        { id: "cap", label: "Capacidade ocupada do silo", unit: "%", v: 68, min: 55, max: 94, step: 0.4, dec: 0, cum: true, warnAbove: 90 }
      ],
      alert: function (k) {
        if (k.umid > 14.2) return ["warn", "Umidade acima de 14,2%: acionar secagem antes de armazenar."];
        if (k.temp > 25.5) return ["warn", "Temperatura do silo subindo: verificar aeração."];
        if (k.cap > 90) return ["warn", "Silo acima de 90%: programar transferência."];
        return ["ok", "Umidade e temperatura do silo dentro da faixa segura."];
      }
    },
    fert: {
      stages: [["ship", "Navio", "recebimento"], ["warehouse", "Armazém", "estocagem"], ["mixer", "Mistura", "N-P-K"], ["customer", "Cliente final", "entrega"]],
      kpis: [
        { id: "rec", label: "Toneladas recebidas", unit: "t", v: 9650, min: 9650, max: 15000, step: 22, dec: 0, cum: true, spark: true },
        { id: "lotes", label: "Lotes de mistura", unit: "lotes/h", v: 6.5, min: 4, max: 9, step: 0.3, dec: 1 },
        { id: "npk", label: "Fórmula em mistura", unit: "N-P-K", v: 0, text: ["04-14-08", "05-20-20", "10-10-10", "02-20-18", "08-28-16"], every: 9 },
        { id: "ped", label: "Pedidos em entrega", unit: "", v: 12, min: 6, max: 20, step: 1, dec: 0, int: true },
        { id: "prazo", label: "Entregas no prazo", unit: "%", v: 96.2, min: 92, max: 99.4, step: 0.25, dec: 1 }
      ],
      alert: function (k) {
        if (k.prazo < 93.5) return ["warn", "Pontualidade abaixo de 93,5%: revisar roteiro das entregas."];
        return ["ok", "Mistura N-P-K e entregas ao cliente final dentro do prazo."];
      }
    }
  };

  var fmt = function (n, dec) {
    return n.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };

  function flowSVG(stages) {
    var W = 360, H = 104, n = stages.length, pad = n === 4 ? 44 : 58;
    var xs = stages.map(function (_, i) { return pad + (W - 2 * pad) * (n === 1 ? 0.5 : i / (n - 1)); });
    var y = 36, out = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">';
    for (var i = 0; i < n - 1; i++) {
      var x1 = xs[i] + 24, x2 = xs[i + 1] - 24, dx = x2 - x1;
      out += '<path class="route" d="M' + x1 + ' ' + y + 'H' + x2 + '"/>';
      out += '<path class="route-live" d="M' + x1 + ' ' + y + 'H' + x2 + '"/>';
      out += '<path class="ico-a" d="M' + (x2 - 4) + ' ' + (y - 3.5) + 'L' + x2 + ' ' + y + 'L' + (x2 - 4) + ' ' + (y + 3.5) + '"/>';
      for (var p = 0; p < 2; p++) {
        out += '<circle class="pk" cx="' + x1 + '" cy="' + y + '" r="3" style="--dx:' + dx + 'px;--t:' + (2.4 + i * 0.3) + 's;--d:' + (-(p * 1.25 + i * 0.5)) + 's"/>';
      }
    }
    stages.forEach(function (s, i) {
      out += '<circle class="node" cx="' + xs[i] + '" cy="' + y + '" r="22"/>';
      out += '<g transform="translate(' + xs[i] + ' ' + y + ')">' + icons[s[0]] + '</g>';
      out += '<text class="lbl" x="' + xs[i] + '" y="78">' + s[1] + '</text>';
      out += '<text class="sub" x="' + xs[i] + '" y="92">' + s[2] + '</text>';
    });
    return out + "</svg>";
  }

  var cards = Array.prototype.slice.call(root.querySelectorAll(".cd-card"));
  var state = {};
  cards.forEach(function (card) {
    var key = card.getAttribute("data-demo"), d = demos[key];
    if (!d) return;
    card.querySelector(".cd-flow").innerHTML = flowSVG(d.stages);
    var dl = card.querySelector(".cd-kpis");
    dl.innerHTML = d.kpis.map(function (k) {
      return '<div class="cd-kpi" data-k="' + k.id + '"><dt>' + k.label + '</dt><dd><b></b>' + (k.unit ? '<small>' + k.unit + '</small>' : '') + '<span class="d" aria-hidden="true"></span></dd>' + (k.spark ? '<svg class="cd-spark" viewBox="0 0 96 34" aria-hidden="true" focusable="false"><polygon/><polyline/></svg>' : '') + '</div>';
    }).join("");
    state[key] = { d: d, card: card, vals: {}, hist: [], tick: 0, prev: {} };
    d.kpis.forEach(function (k) { state[key].vals[k.id] = k.v; if (k.spark) state[key].hist.push(k.v); });
    render(key, true);
  });

  function render(key, first) {
    var st = state[key], k = st.vals;
    st.d.kpis.forEach(function (m) {
      var el = st.card.querySelector('[data-k="' + m.id + '"]');
      var b = el.querySelector("b"), dd = el.querySelector(".d");
      if (m.text) {
        b.textContent = m.text[Math.floor(st.tick / m.every) % m.text.length];
        b.style.fontSize = "1.05rem";
        return;
      }
      var v = k[m.id];
      b.textContent = fmt(v, m.dec);
      if (!first && !m.cum) {
        var diff = v - st.prev[m.id];
        var ad = fmt(Math.abs(diff), m.dec);
        var zero = Number(ad.replace(/\./g, "").replace(",", ".")) === 0;
        dd.textContent = zero ? "● estável" : (diff > 0 ? "▲ " : "▼ ") + ad;
        dd.className = zero ? "d" : "d " + (diff > 0 ? "up" : "down");
      } else if (m.cum && !first) {
        dd.textContent = "";
      }
      el.classList.toggle("is-warn", !!(m.warnAbove && v > m.warnAbove));
      st.prev[m.id] = v;
    });
    var sp = st.card.querySelector(".cd-spark");
    if (sp && st.hist.length > 1) {
      var h = st.hist, mn = Math.min.apply(null, h), mx = Math.max.apply(null, h), rg = mx - mn || 1;
      var pts = h.map(function (v, i) { return (i / (h.length - 1) * 96).toFixed(1) + "," + (31 - (v - mn) / rg * 27).toFixed(1); });
      sp.querySelector("polyline").setAttribute("points", pts.join(" "));
      sp.querySelector("polygon").setAttribute("points", "0,34 " + pts.join(" ") + " 96,34");
    }
    var a = st.d.alert(k), al = st.card.querySelector(".cd-alert");
    al.classList.toggle("is-warn", a[0] === "warn");
    al.querySelector("span").textContent = a[1];
  }

  function step(key) {
    var st = state[key], k = st.vals;
    st.tick++;
    st.d.kpis.forEach(function (m) {
      if (m.text) return;
      var v = k[m.id];
      if (m.cum) {
        v += Math.random() * m.step * 1.6 + m.step * 0.2;
        if (v > m.max) v = m.min; // reinicia o ciclo da demonstração
      } else {
        var mid = (m.min + m.max) / 2;
        v += (Math.random() - 0.5) * 2 * m.step + (mid - v) * 0.08;
        if (m.int && Math.random() < 0.45) v = Math.round(v) + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.5 ? 1 : 0);
        v = Math.min(m.max, Math.max(m.min, v));
        if (m.int) v = Math.round(v);
      }
      k[m.id] = v;
      if (m.spark) { st.hist.push(v); if (st.hist.length > 24) st.hist.shift(); }
    });
    render(key, false);
  }

  // ---- controle de execução ----
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var userPlay = false, timer = null, visible = true, clockEls = root.querySelectorAll(".cd-clock");
  var stateEl = root.querySelector(".cd-state-txt");
  var playBtn = root.querySelector(".cd-play");

  function clock() {
    var t = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "America/Sao_Paulo" });
    Array.prototype.forEach.call(clockEls, function (c) { c.textContent = t; });
  }
  function shouldRun() {
    if (document.hidden || !visible) return false;
    if (reduce && reduce.matches && !userPlay) return false;
    return true;
  }
  function sync() {
    var run = shouldRun();
    root.classList.toggle("is-live", run);
    var pausedByMotion = reduce && reduce.matches && !userPlay;
    root.classList.toggle("is-paused", !!pausedByMotion);
    if (stateEl) stateEl.textContent = run ? "Ao vivo · atualiza a cada 1 s" : (pausedByMotion ? "Pausado · movimento reduzido" : "Pausado");
    if (playBtn) {
      var playing = userPlay && reduce && reduce.matches;
      playBtn.textContent = playing ? "❚❚ Pausar animação" : "▶ Iniciar animação";
      playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    }
    if (run && !timer) { clock(); timer = setInterval(function () { Object.keys(state).forEach(step); clock(); }, 1000); }
    if (!run && timer) { clearInterval(timer); timer = null; }
  }
  if (playBtn) playBtn.addEventListener("click", function () { userPlay = !userPlay; sync(); });
  document.addEventListener("visibilitychange", sync);
  if (reduce && reduce.addEventListener) reduce.addEventListener("change", function () { userPlay = false; sync(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: 0.05 }).observe(root);
  }
  clock();

  // ---- abas (celular e tablet) ----
  var tabs = Array.prototype.slice.call(root.querySelectorAll(".cd-tab"));
  function select(i, focus) {
    tabs.forEach(function (t, j) {
      var on = i === j;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute("aria-controls"));
      if (p) p.classList.toggle("is-active", on);
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(i); });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, j = null;
      if (e.key === "ArrowRight") j = (i + 1) % n;
      if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = n - 1;
      if (j !== null) { e.preventDefault(); select(j, true); }
    });
  });
  if (tabs.length) select(0);
  sync();
})();
