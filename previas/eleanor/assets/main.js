
(function () {
  'use strict';
  var WA = '5547988277813';
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu-mobile');
  function closeMenu() {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu');
    menu.hidden = true;
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menuBtn.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
      menu.hidden = open;
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[n]); tabs[n].focus(); }
    });
  });
  var form = document.getElementById('builder');
  var msgEl = document.getElementById('msg');
  var waLink = document.getElementById('wa-link');
  var copyBtn = document.getElementById('copy-btn');
  function val(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function mode() { return val('modo') || 'banda'; }
  function buildMessage() {
    if (mode() === 'aulas') {
      var a = val('tipo-aulas'), b = val('local-aulas'), c = val('quando-aulas');
      if (!a && !b && !c) return 'Olá! Tenho interesse em aulas de canto. Pode me passar mais informações?';
      return 'Olá! Tenho interesse em aulas de canto.\n' +
        '• Para quem: ' + (a || 'a definir') + '\n' +
        '• Formato: ' + (b || 'a definir') + '\n' +
        '• Quando: ' + (c || 'a definir') + '\n' +
        'Pode me passar mais informações?';
    }
    var t = val('tipo-banda'), l = val('local-banda'), f = val('formato'), q = val('quando-banda');
    if (!t && !l && !f && !q) return 'Olá! Gostaria de um orçamento para contratar a banda Eleanor.';
    return 'Olá! Gostaria de um orçamento para contratar a banda Eleanor.\n' +
      '• Evento: ' + (t || 'a definir') + '\n' +
      '• Cidade: ' + (l || 'a definir') + '\n' +
      '• Formato: ' + (f || 'a definir') + '\n' +
      '• Quando: ' + (q || 'a definir');
  }
  function update() {
    if (!form) return;
    var m = mode();
    form.querySelectorAll('.step').forEach(function (s) { s.hidden = s.getAttribute('data-mode') !== m; });
    var text = buildMessage();
    msgEl.textContent = text;
    waLink.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
  }
  if (form) {
    form.addEventListener('change', update);
    update();
  }
  document.querySelectorAll('[data-preset]').forEach(function (el) {
    el.addEventListener('click', function () {
      var p = el.getAttribute('data-preset');
      var r = form && form.querySelector('input[name="modo"][value="' + p + '"]');
      if (r) { r.checked = true; update(); }
    });
  });
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = buildMessage();
      var done = function () { copyBtn.textContent = 'Mensagem copiada'; setTimeout(function () { copyBtn.textContent = 'Copiar mensagem'; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done();
      }
    });
  }
  var player = document.getElementById('player');
  var playBtn = document.getElementById('play-btn');
  var slot = document.getElementById('player-video');
  if (player && playBtn && slot) {
    var frame = null, playing = false, ready = false;
    var cmd = function (func) {
      if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: [] }), '*');
    };
    var setState = function (on) {
      playing = on;
      player.classList.toggle('is-playing', on);
      playBtn.setAttribute('aria-pressed', String(on));
      playBtn.setAttribute('aria-label', (on ? 'Pausar ' : 'Tocar ') + 'In the Middle of Town, da Banda Eleanor');
    };
    window.addEventListener('message', function (e) {
      if (!frame || e.source !== frame.contentWindow || typeof e.data !== 'string') return;
      try {
        var d = JSON.parse(e.data);
        var st = d.info && typeof d.info === 'object' ? d.info.playerState : d.info;
        if (d.event === 'onStateChange' || typeof st === 'number') {
          if (st === 1) setState(true);
          if (st === 2 || st === 0) setState(false);
        }
      } catch (err) {}
    });
    playBtn.addEventListener('click', function () {
      if (!frame) {
        frame = document.createElement('iframe');
        var origin = location.origin && location.origin !== 'null' ? '&origin=' + encodeURIComponent(location.origin) : '';
        frame.src = 'https://www.youtube-nocookie.com/embed/' + player.getAttribute('data-video') + '?autoplay=1&enablejsapi=1&rel=0&playsinline=1' + origin;
        frame.title = 'In the Middle of Town [Eleanor] — vídeo oficial da Banda Eleanor no YouTube';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allowFullscreen = true;
        frame.addEventListener('load', function () {
          ready = true;
          frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*');
        });
        slot.appendChild(frame);
        slot.hidden = false;
        setState(true);
        return;
      }
      slot.hidden = false;
      if (playing) { cmd('pauseVideo'); setState(false); }
      else { cmd('playVideo'); setState(true); }
    });
  }
  var readBar = document.getElementById('read-bar');
  if (readBar) {
    var ticking = false;
    var updateBar = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      readBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateBar); }
    }, { passive: true });
    window.addEventListener('resize', updateBar);
    updateBar();
  }
  var stage = document.getElementById('clip-stage');
  var stageVideo = document.getElementById('clip-stage-video');
  var stageTitle = document.getElementById('clip-stage-title');
  var stageClose = document.getElementById('clip-close');
  var lastClip = null;
  document.querySelectorAll('.clip-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!stage || !stageVideo) return;
      var id = btn.getAttribute('data-video');
      var title = btn.getAttribute('data-title') || '';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
      f.title = title + ' — vídeo oficial da Banda Eleanor no YouTube';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      stageVideo.innerHTML = '';
      stageVideo.appendChild(f);
      stageTitle.textContent = title;
      stage.hidden = false;
      lastClip = btn;
      stage.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
      if (stageClose) stageClose.focus({ preventScroll: true });
    });
  });
  function reduceMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  if (stageClose) {
    stageClose.addEventListener('click', function () {
      stageVideo.innerHTML = '';
      stage.hidden = true;
      if (lastClip) lastClip.focus({ preventScroll: true });
    });
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.section-head, .split, .epk, .bento, .proposta-grid, .agenda-grid, .faq-grid, .closing-inner, .gallery, .social-grid');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (t) { t.classList.add('reveal'); io.observe(t); });
  }
})();
