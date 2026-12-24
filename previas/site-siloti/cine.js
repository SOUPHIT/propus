(function () {
  "use strict";
  // Mídias hospedadas como texto base64 em partes (o deploy aceita só texto), remontadas no navegador.
  var PARTS = {
    "siloti-cinema-480": 3,
    "siloti-cinema-720": 4,
    "trilha-1-viola-campo": 2,
    "trilha-2-sertanejo-raiz": 1,
    "trilha-3-folk-acustico": 2,
    "poster-cinema-480-webp": 1,
    "poster-cinema-480-jpg": 1
  };
  var cache = {};
  function fetchPart(name, i) {
    return fetch("media/" + name + ".b64." + i + ".txt").then(function (r) {
      if (!r.ok) throw new Error("parte " + name + "." + i + " HTTP " + r.status);
      return r.text();
    });
  }
  function loadBlobUrl(name, mime) {
    if (cache[name]) return cache[name];
    var jobs = [];
    for (var i = 0; i < PARTS[name]; i++) jobs.push(fetchPart(name, i));
    cache[name] = Promise.all(jobs).then(function (texts) {
      var b64 = texts.join("").replace(/\s+/g, "");
      var bin = atob(b64);
      var buf = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) buf[k] = bin.charCodeAt(k);
      return URL.createObjectURL(new Blob([buf], { type: mime }));
    }).catch(function (e) { delete cache[name]; throw e; });
    return cache[name];
  }

  // ---- Capa (poster) aparece primeiro ----
  var posterImg = document.getElementById("cine-poster-img");
  var posterSrc = document.getElementById("cine-poster-webp");
  var supportsWebp = (function () { try { return document.createElement("canvas").toDataURL("image/webp").indexOf("data:image/webp") === 0; } catch (e) { return false; } })();
  if (posterImg) {
    var pName = supportsWebp ? "poster-cinema-480-webp" : "poster-cinema-480-jpg";
    loadBlobUrl(pName, supportsWebp ? "image/webp" : "image/jpeg").then(function (u) {
      if (posterSrc) posterSrc.removeAttribute("srcset");
      posterImg.src = u;
    }).catch(function () {});
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var video = document.getElementById("cine-video");
  var bar = document.getElementById("cine-progress-bar");

  // ---- Vídeo de fundo controlado pela rolagem ----
  if (video && !reduce) {
    var conn = navigator.connection || {};
    var saveData = !!conn.saveData;
    if (!saveData) {
      var small = window.matchMedia("(max-width: 768px)").matches || (navigator.deviceMemory && navigator.deviceMemory <= 2);
      var vName = small ? "siloti-cinema-480" : "siloti-cinema-720";
      var target = 0, current = 0, duration = 0, seeking = false, raf = 0, loaded = false;

      function progress() {
        var doc = document.documentElement;
        var max = Math.max(1, doc.scrollHeight - window.innerHeight);
        return Math.min(1, Math.max(0, window.scrollY / max));
      }
      function tick() {
        raf = 0;
        if (!duration) return;
        current += (target - current) * 0.12;
        if (Math.abs(target - current) < 0.004) current = target;
        if (!seeking && Math.abs(video.currentTime - current) > 0.02) {
          seeking = true;
          try { video.currentTime = current; } catch (e) { seeking = false; }
        }
        if (current !== target) raf = requestAnimationFrame(tick);
      }
      function onScroll() {
        var p = progress();
        if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
        target = p * Math.max(0, duration - 0.05);
        if (!raf) raf = requestAnimationFrame(tick);
      }
      video.addEventListener("seeked", function () {
        seeking = false;
        if (Math.abs(video.currentTime - current) > 0.03 && !raf) raf = requestAnimationFrame(tick);
      });
      video.addEventListener("loadedmetadata", function () {
        duration = video.duration || 0;
        current = target = progress() * Math.max(0, duration - 0.05);
        try { video.currentTime = current; } catch (e) {}
      });
      video.addEventListener("loadeddata", function () { video.classList.add("ready"); });
      function load() {
        if (loaded) return;
        loaded = true;
        loadBlobUrl(vName, "video/mp4").then(function (u) {
          video.preload = "auto";
          video.src = u;
          video.load();
        }).catch(function () { loaded = false; });
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 1800 });
      else setTimeout(load, 900);
      onScroll();
    }
  } else if (bar) {
    window.addEventListener("scroll", function () {
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      bar.style.width = (Math.min(1, window.scrollY / max) * 100).toFixed(2) + "%";
    }, { passive: true });
  }

  // ---- Player de música (desligado por padrão; baixa a trilha só ao tocar) ----
  var audio = document.getElementById("bg-audio");
  var fab = document.getElementById("music-fab");
  var panel = document.getElementById("music-panel");
  var playBtn = document.getElementById("music-play");
  var vol = document.getElementById("music-volume");
  var tracks = Array.prototype.slice.call(document.querySelectorAll(".music-track"));
  if (!audio || !fab || !panel) return;
  var KEY = "siloti_trilha";
  var chosen = "1";
  try { chosen = localStorage.getItem(KEY) || "1"; } catch (e) {}
  if (!tracks.some(function (t) { return t.getAttribute("data-id") === chosen; })) chosen = "1";
  var savedVol = null;
  try { savedVol = localStorage.getItem(KEY + "_vol"); } catch (e) {}
  if (savedVol !== null) vol.value = savedVol;
  audio.volume = Number(vol.value) / 100;
  var loadToken = 0;

  function trackName(id) {
    var btn = tracks.filter(function (t) { return t.getAttribute("data-id") === id; })[0] || tracks[0];
    return btn.getAttribute("data-src").replace(/^media\//, "").replace(/\.mp3$/, "");
  }
  function setTrack(id) {
    var btn = tracks.filter(function (t) { return t.getAttribute("data-id") === id; })[0] || tracks[0];
    chosen = btn.getAttribute("data-id");
    tracks.forEach(function (t) { t.setAttribute("aria-checked", t === btn ? "true" : "false"); });
    try { localStorage.setItem(KEY, chosen); } catch (e) {}
  }
  function playChosen() {
    var token = ++loadToken;
    var name = trackName(chosen);
    return loadBlobUrl(name, "audio/mpeg").then(function (u) {
      if (token !== loadToken) return;
      if (audio.getAttribute("data-track-name") !== name) {
        audio.src = u;
        audio.setAttribute("data-track-name", name);
      }
      return audio.play();
    }).then(ui).catch(ui);
  }
  function ui() {
    var playing = !audio.paused;
    playBtn.textContent = playing ? "❚❚ Pausar" : "▶ Tocar";
    playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
    fab.classList.toggle("playing", playing);
    fab.setAttribute("aria-label", playing ? "Música tocando — abrir opções" : "Abrir música de fundo");
  }
  function openPanel(open) {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", open ? "true" : "false");
  }
  setTrack(chosen);
  fab.addEventListener("click", function () { openPanel(panel.hidden); });
  document.getElementById("music-close").addEventListener("click", function () { openPanel(false); fab.focus(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) openPanel(false); });
  tracks.forEach(function (t) {
    t.addEventListener("click", function () {
      var wasPaused = audio.paused;
      setTrack(t.getAttribute("data-id"));
      playChosen();
      if (wasPaused && window.propusTrack) window.propusTrack("musica_escolher", chosen);
    });
  });
  playBtn.addEventListener("click", function () {
    if (audio.paused) playChosen(); else { audio.pause(); ui(); }
  });
  vol.addEventListener("input", function () {
    audio.volume = Number(vol.value) / 100;
    try { localStorage.setItem(KEY + "_vol", vol.value); } catch (e) {}
  });
  audio.addEventListener("play", ui);
  audio.addEventListener("pause", ui);
  ui();

  // ---- Celular: recolhe o botão de música enquanto a loja ou a seção de insumos é rolada, para não cobrir os cartões ----
  (function () {
    var dock = document.getElementById("music-dock");
    var loja = document.getElementById("loja");
    var insumos = document.getElementById("fertilizantes");
    if (!dock || !loja || !window.matchMedia) return;
    var mq = window.matchMedia("(max-width: 600px)");
    var timer = 0;
    function show() { dock.classList.remove("dock-hidden"); }
    function onScroll() {
      if (!mq.matches || (panel && !panel.hidden)) { show(); return; }
      var r = loja.getBoundingClientRect();
      var inStore = r.top < window.innerHeight && r.bottom > 0;
      if (insumos) { var ri = insumos.getBoundingClientRect(); if (ri.top < window.innerHeight && ri.bottom > 0) inStore = true; }
      if (!inStore) { show(); return; }
      dock.classList.add("dock-hidden");
      clearTimeout(timer);
      // Na seção de insumos o botão fica recolhido enquanto a seção estiver visível (evita cobrir cartões e títulos no celular)
      var ri2 = insumos ? insumos.getBoundingClientRect() : null;
      var inInsumos = ri2 && ri2.top < window.innerHeight && ri2.bottom > 0;
      if (!inInsumos) timer = setTimeout(show, 900);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    if (fab) fab.addEventListener("focus", show);
  })();
})();
