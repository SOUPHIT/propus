(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* header + progress */
  var header = $('.site-header');
  var bar = $('#progress-bar');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    header.classList.toggle('is-scrolled', y > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* mobile menu */
  var menuBtn = $('.menu-btn');
  var menu = $('#menu-mobile');
  function closeMenu() { if (menu) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); } }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      if (open) header.classList.add('is-scrolled');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* audio player: loads YouTube only on play */
  var player = $('#player');
  var playBtn = $('#play-btn');
  var frame = $('#player-frame');
  var yt = null, ready = false, playing = false, wantPlay = false;
  window.addEventListener('message', function (e) {
    if (!yt || e.source !== yt.contentWindow) return;
    var d; try { d = JSON.parse(e.data); } catch (err) { return; }
    var st = d && (d.info && typeof d.info === 'object' ? d.info.playerState : d.info);
    if (d && d.event === 'infoDelivery' && typeof st === 'number') {
      playing = st === 1;
      player.classList.toggle('is-playing', playing);
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', (playing ? 'Pausar' : 'Tocar') + ' In the Middle of Town, música autoral da Banda Eleanor');
    }
  });
  function cmd(func) { if (yt && yt.contentWindow) yt.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: [] }), '*'); }
  if (playBtn) playBtn.addEventListener('click', function () {
    if (!yt) {
      yt = document.createElement('iframe');
      yt.src = 'https://www.youtube-nocookie.com/embed/7KTxj4WMxBs?enablejsapi=1&playsinline=1&rel=0&origin=' + encodeURIComponent(location.origin);
      yt.title = 'In the Middle of Town — Banda Eleanor (áudio do YouTube oficial)';
      yt.allow = 'autoplay; encrypted-media';
      yt.referrerPolicy = 'strict-origin-when-cross-origin';
      yt.addEventListener('load', function () {
        ready = true;
        yt.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*');
        if (wantPlay) cmd('playVideo');
      });
      frame.appendChild(yt);
      wantPlay = true;
      stopClip();
      return;
    }
    cmd(playing ? 'pauseVideo' : 'playVideo');
  });

  /* gallery clips */
  var stage = $('#clip-stage');
  var stageVideo = $('#clip-stage-video');
  var stageTitle = $('#clip-stage-title');
  var stageClose = $('#clip-close');
  var lastClip = null;
  function stopClip() { if (stage && !stage.hidden) { stageVideo.innerHTML = ''; stage.hidden = true; } }
  $$('.clip-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (yt && playing) cmd('pauseVideo');
      var id = btn.getAttribute('data-video');
      var title = btn.getAttribute('data-title') || '';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
      f.title = title + ' — vídeo da Banda Eleanor no YouTube';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      stageVideo.innerHTML = '';
      stageVideo.appendChild(f);
      stageTitle.textContent = title;
      stage.hidden = false;
      lastClip = btn;
      stage.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      stageClose.focus({ preventScroll: true });
    });
  });
  if (stageClose) stageClose.addEventListener('click', function () {
    stopClip();
    if (lastClip) lastClip.focus({ preventScroll: true });
  });

  /* EPK tabs */
  var tabs = $$('.tab');
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (n === null) return;
      n = (n + tabs.length) % tabs.length;
      selectTab(tabs[n]); tabs[n].focus();
    });
  });

  /* proposal builder */
  var form = $('#builder');
  var preview = $('#preview-text');
  var send = $('#wa-send');
  var copyBtn = $('#copy-btn');
  var WA = 'https://wa.me/5547988277813';
  function val(n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ''; }
  function build() {
    if (!form) return;
    var modo = val('modo') || 'banda';
    $$('.mode', form).forEach(function (m) { m.hidden = m.getAttribute('data-mode') !== modo; });
    var msg;
    if (modo === 'banda') {
      var parts = [];
      var ev = val('evento'), cid = val('cidade'), fmt = val('formato'), qd = val('quando');
      msg = 'Olá! Quero um orçamento para contratar a Banda Eleanor';
      if (ev) msg += ' para: ' + ev;
      msg += '.';
      if (cid) parts.push('Cidade: ' + cid);
      if (fmt) parts.push('Formato: ' + fmt);
      if (qd) parts.push('Quando: ' + qd);
      if (parts.length) msg += ' ' + parts.join(' · ') + '.';
    } else {
      msg = 'Olá! Quero informações sobre aulas de canto';
      var al = val('aluno'), af = val('aulaformato'), ini = val('inicio');
      if (al) msg += ' para ' + al;
      msg += '.';
      if (af) msg += ' Formato: ' + af + '.';
      if (ini) msg += ' Início: ' + ini + '.';
    }
    preview.textContent = msg;
    send.href = WA + '?text=' + encodeURIComponent(msg);
  }
  if (form) { form.addEventListener('change', build); build(); }
  $$('[data-preset]').forEach(function (a) {
    a.addEventListener('click', function () {
      var p = a.getAttribute('data-preset');
      var r = form && form.querySelector('input[name="modo"][value="' + p + '"]');
      if (r) { r.checked = true; build(); }
    });
  });
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var text = preview.textContent;
    var done = function () { copyBtn.textContent = 'Mensagem copiada'; setTimeout(function () { copyBtn.textContent = 'Copiar mensagem'; }, 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
    else done();
  });

  /* reveal */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.sec-head, .presence-head, .formats-row, .editorial-sticky, .shot, .voice, .bento, .epk, .proposal, .records-grid, .social-grid, .faq-grid, .closing-inner').forEach(function (t) {
      if (t.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      t.classList.add('reveal'); io.observe(t);
    });
  }
})();
