(function () {
  "use strict";
  var WA_NUMBER = "5547991722080";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* menu mobile */
  var burger = $("#burger"), nav = $("#nav");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* reveal */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 1. Demo chat ---------- */
  var body = $("#chatBody"), form = $("#chatForm"), input = $("#chatInput");
  var busy = false;
  var queue = [];

  function norm(s) {
    return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function reply(text) {
    var t = norm(text);
    var has = function () { for (var i = 0; i < arguments.length; i++) { if (t.indexOf(arguments[i]) !== -1) return true; } return false; };
    if (has("preco", "valor", "quanto custa", "orcamento"))
      return { text: "Cada projeto é diferente, então o valor depende do que precisa ser feito. A proposta é transparente: você sabe o que será feito antes de cada etapa.", next: "Próximo passo: conversar sobre o seu caso para montar uma proposta sob medida." };
    if (has("trein", "aprend", "curso", "aula", "ensinar"))
      return { text: "Boa escolha. O treinamento Propus é prático: 1 hora por semana, durante 1 mês (4 encontros), pelo WhatsApp. Você aprende a usar bots e automações com IA no dia a dia e no negócio. O investimento é sob consulta.", next: "Próximo passo: me diga o que você mais quer aprender e vamos conversar sobre o treinamento." , link: "#treinamento" };
    if (has("automat", "atend", "responder", "demora", "whatsapp", "bot", "chatbot", "agenda"))
      return { text: "Atendimento repetitivo costuma ser o primeiro ponto a automatizar. A ideia é mapear as perguntas que mais se repetem, montar respostas e um bot que atende, organiza e encaminha para você quando precisa de uma pessoa.", next: "Próximo passo: liste as 5 perguntas que seus clientes mais fazem. Isso já mostra onde o bot economiza tempo." };
    if (has("site", "pagina", "google", "cliente", "venda", "aparecer", "instagram", "loja"))
      return { text: "Quando o site não gera clientes, quase sempre falta clareza: o visitante não entende rápido o que você oferece, não acha o contato ou não encontra você no Google. Dá para corrigir estrutura, textos, botão de contato e presença local.", next: "Próximo passo: um diagnóstico do seu site e do seu perfil no Google, separando o que é fato do que é hipótese." };
    if (has("diagn", "analise", "analisar", "avaliar", "negocio", "melhorar"))
      return { text: "O diagnóstico vem antes de qualquer construção. Olhamos site, Google, redes, atendimento e rotina, e priorizamos o que dá mais resultado primeiro.", next: "Próximo passo: conversar e contar qual é o seu negócio e o que mais te incomoda hoje." };
    if (has("ola", "oi", "bom dia", "boa tarde", "boa noite"))
      return { text: "Olá! Sou a demo da Propus. Posso falar sobre automação de atendimento, sites, diagnóstico do negócio ou treinamento.", next: "Próximo passo: escolha um dos cenários acima ou escreva o que você precisa." };
    return { text: "Entendi: \u201c" + text.trim() + "\u201d. Antes de propor qualquer solução, a Propus começa entendendo o contexto: o que acontece hoje, onde se perde tempo e o que o cliente espera.", next: "Próximo passo: me conte se isso envolve atendimento, site, rotina ou aprendizado — ou fale direto com o Ricardo Rückert na conversa abaixo." };
  }

  function addMsg(kind, text) {
    var d = document.createElement("div");
    d.className = "msg " + kind;
    d.textContent = text || "";
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  }

  function typeBot(r, done) {
    var d = addMsg("bot", "");
    var full = r.text;
    if (reduceMotion) {
      d.textContent = full;
    }
    var i = 0;
    d.classList.add("typing");
    function tick() {
      if (reduceMotion || i >= full.length) {
        d.classList.remove("typing");
        d.textContent = full;
        var n = document.createElement("span");
        n.className = "next";
        n.textContent = r.next;
        d.appendChild(n);
        if (r.link) {
          var a = document.createElement("a");
          a.href = r.link; a.textContent = " Ver o treinamento"; a.style.color = "var(--cyan)";
          d.appendChild(a);
        }
        body.scrollTop = body.scrollHeight;
        done();
        return;
      }
      i += 1 + Math.floor(Math.random() * 2);
      d.textContent = full.slice(0, i);
      body.scrollTop = body.scrollHeight;
      setTimeout(tick, 18);
    }
    setTimeout(tick, reduceMotion ? 0 : 450);
  }

  function processQueue() {
    if (busy || !queue.length) return;
    busy = true;
    var text = queue.shift();
    addMsg("user", text);
    typeBot(reply(text), function () { busy = false; processQueue(); });
  }

  function ask(text) {
    text = (text || "").trim();
    if (!text) return;
    queue.push(text);
    processQueue();
  }

  if (body && form) {
    addMsg("bot", "Olá! Sou a demo da Propus. Escolha um cenário ou escreva seu pedido.");
    form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); input.value = ""; input.focus(); });
    $$("#chips .chip").forEach(function (c) { c.addEventListener("click", function () { ask(c.getAttribute("data-q")); }); });
  }

  /* ---------- 2. Timeline ---------- */
  var tl = $("#timeline"), fill = $("#tlFill");
  var steps = $$(".tl-step");
  function updateTimeline() {
    if (!tl || !steps.length) return;
    var rect = tl.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var trigger = vh * 0.6;
    var progress = (trigger - rect.top) / Math.max(rect.height, 1);
    progress = Math.max(0, Math.min(1, progress));
    fill.style.height = (progress * 100) + "%";
    var activeIdx = -1;
    steps.forEach(function (s, i) {
      var sr = s.getBoundingClientRect();
      var mid = sr.top + Math.min(sr.height / 2, 60);
      if (mid <= trigger) { s.classList.add("on"); activeIdx = i; } else { s.classList.remove("on"); }
      s.classList.remove("active");
    });
    if (activeIdx >= 0) steps[activeIdx].classList.add("active");
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { updateTimeline(); ticking = false; }); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  updateTimeline();
  steps.forEach(function (s) {
    var btn = $(".tl-more", s), det = $(".tl-detail", s);
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      det.hidden = open;
      btn.textContent = open ? "Ver detalhes" : "Ocultar detalhes";
      updateTimeline();
    });
    $(".tl-dot", s).addEventListener("click", function () { s.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }); });
  });

  /* ---------- 3. Cases ilustrativos antes/depois (marcas preservadas) ---------- */
  var shield = '<span class="mk-mask"><i></i><b>Marca preservada</b></span>';
  function browser(url) {
    return '<div class="mk-bar"><span class="mk-dots"><i></i><i></i><i></i></span><span class="mk-url">' + url + '</span></div>';
  }
  function googleBefore(o) {
    return '<div class="mk mk-g">' +
      '<div class="mk-g-top"><span class="mk-g-logo"><i></i><i></i><i></i><i></i></span><span class="mk-g-search"><span class="mk-blur">' + o.nome + '</span><em>⌕</em></span></div>' +
      '<div class="mk-g-body">' +
        '<div class="mk-g-card">' +
          '<div class="mk-g-photo" style="background:' + o.foto + '"></div>' +
          '<div class="mk-g-name"><span class="mk-blur">' + o.nome + '</span>' + shield + '</div>' +
          '<div class="mk-g-stars">★★★★★ <small>' + o.cat + '</small></div>' +
          '<div class="mk-g-btns"><span>Rotas</span><span>Salvar</span><span>Próximo</span><span>Compartilhar</span></div>' +
          '<div class="mk-g-row"><i>⌖</i><span class="mk-line" style="width:78%"></span></div>' +
          '<div class="mk-g-row"><i>◷</i><span>Horário de funcionamento</span></div>' +
          '<div class="mk-g-row mk-g-nosite"><i>🌐</i><span>Sem site cadastrado</span></div>' +
          '<div class="mk-g-row"><i>☎</i><span class="mk-line" style="width:46%"></span></div>' +
        '</div>' +
        '<div class="mk-g-map"><span class="mk-pin"></span><span class="mk-road r1"></span><span class="mk-road r2"></span><span class="mk-road r3"></span><span class="mk-block b1"></span><span class="mk-block b2"></span><span class="mk-block b3"></span></div>' +
      '</div>' +
    '</div>';
  }
  function oldSiteBefore(o) {
    return '<div class="mk mk-old">' + browser('site-antigo.com.br') +
      '<div class="mk-old-head"><span class="mk-old-logo"><span class="mk-blur">' + o.nome + '</span>' + shield + '</span><span class="mk-old-nav">Início | Empresa | Serviços | Contato</span></div>' +
      '<div class="mk-old-banner"><span>Bem-vindo ao nosso site</span></div>' +
      '<div class="mk-old-cols">' +
        '<div class="mk-old-menu"><b>Menu</b><span>Quem somos</span><span>Produtos</span><span>Novidades</span><span>Fale conosco</span></div>' +
        '<div class="mk-old-text"><b>' + o.titulo + '</b><span class="mk-line d"></span><span class="mk-line d" style="width:92%"></span><span class="mk-line d" style="width:85%"></span><span class="mk-line d" style="width:60%"></span><small>Última atualização: 2016</small></div>' +
        '<div class="mk-old-side"><span class="mk-old-img"></span><span class="mk-old-img s2"></span></div>' +
      '</div>' +
    '</div>';
  }
  function modernAfter(o) {
    var cards = o.cards.map(function (c) { return '<span class="mk-m-card"><i>' + c[0] + '</i><b>' + c[1] + '</b></span>'; }).join('');
    return '<div class="mk mk-m" style="--a:' + o.a + ';--b:' + o.b + ';--bg:' + o.bg + '">' + browser(o.url) +
      '<div class="mk-m-head"><span class="mk-m-logo"><span class="mk-blur">' + o.nome + '</span>' + shield + '</span><span class="mk-m-nav"><i>Serviços</i><i>Sobre</i><i>Dúvidas</i><i>Contato</i></span><span class="mk-m-cta">WhatsApp</span></div>' +
      '<div class="mk-m-hero">' +
        '<div class="mk-m-art">' + o.art + '</div>' +
        '<div class="mk-m-copy"><small>' + o.kicker + '</small><strong>' + o.titulo + '</strong><p>' + o.texto + '</p><span class="mk-m-btns"><b>' + o.btn + '</b><b class="g">Falar no WhatsApp</b></span></div>' +
      '</div>' +
      '<div class="mk-m-cards">' + cards + '</div>' +
      '<span class="mk-m-wa">✆</span>' +
    '</div>';
  }
  var artEng = '<svg viewBox="0 0 200 150" aria-hidden="true"><rect x="30" y="60" width="90" height="80" rx="4" fill="#1e2b4a" stroke="#e2b04a" stroke-width="2"/><rect x="120" y="30" width="55" height="110" rx="4" fill="#24365c" stroke="#e2b04a" stroke-width="2"/><g fill="#f4ce7a" opacity=".85"><rect x="42" y="72" width="14" height="14"/><rect x="66" y="72" width="14" height="14"/><rect x="90" y="72" width="14" height="14"/><rect x="42" y="96" width="14" height="14"/><rect x="66" y="96" width="14" height="14"/><rect x="90" y="96" width="14" height="14"/><rect x="132" y="42" width="12" height="12"/><rect x="152" y="42" width="12" height="12"/><rect x="132" y="64" width="12" height="12"/><rect x="152" y="64" width="12" height="12"/><rect x="132" y="86" width="12" height="12"/><rect x="152" y="86" width="12" height="12"/></g><rect x="70" y="118" width="14" height="22" fill="#e2b04a"/><line x1="10" y1="140" x2="190" y2="140" stroke="#22d3ee" stroke-width="2"/></svg>';
  var artSol = '<svg viewBox="0 0 200 150" aria-hidden="true"><circle cx="150" cy="38" r="20" fill="#facc15"/><g stroke="#facc15" stroke-width="3" stroke-linecap="round"><line x1="150" y1="8" x2="150" y2="2"/><line x1="178" y1="38" x2="186" y2="38"/><line x1="170" y1="18" x2="175" y2="13"/><line x1="130" y1="18" x2="125" y2="13"/></g><path d="M20 120 L150 120 L135 70 L40 70 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/><g stroke="#93c5fd" stroke-width="1.5"><line x1="34" y1="87" x2="139" y2="87"/><line x1="27" y1="104" x2="145" y2="104"/><line x1="70" y1="70" x2="60" y2="120"/><line x1="100" y1="70" x2="98" y2="120"/></g><path d="M20 135 Q60 128 150 135" stroke="#22d3ee" stroke-width="2" fill="none"/></svg>';
  var artLoc = '<svg viewBox="0 0 200 150" aria-hidden="true"><rect x="62" y="14" width="76" height="124" rx="12" fill="#0b1220" stroke="#f4ce7a" stroke-width="3"/><rect x="70" y="26" width="60" height="96" rx="4" fill="#1b2740"/><rect x="78" y="36" width="44" height="8" rx="4" fill="#e2b04a"/><rect x="78" y="52" width="44" height="22" rx="4" fill="#2b3b5e"/><rect x="78" y="80" width="44" height="22" rx="4" fill="#2b3b5e"/><rect x="78" y="108" width="44" height="9" rx="4" fill="#25d366"/><circle cx="40" cy="60" r="14" fill="#22d3ee" opacity=".8"/><circle cx="162" cy="100" r="10" fill="#e2b04a" opacity=".8"/></svg>';

  var cases = [
    { id: "eng", tab: "Engenharia & Projetos", title: "Case ilustrativo · Engenharia & Projetos",
      sub: "De uma ficha básica no Google para um site que apresenta os serviços com clareza.",
      antes: "Ficha básica no Google: endereço, horário e telefone, sem um site que mostre os projetos e os serviços.",
      depois: "Site moderno e responsivo, com serviços, portfólio, perguntas frequentes e botão de WhatsApp sempre à mão.",
      before: googleBefore({ nome: "Engenharia", cat: "Empresa de engenharia", foto: "linear-gradient(135deg,#cbd5e1,#94a3b8)" }),
      after: modernAfter({ nome: "Engenharia", url: "seusite.com.br", a: "#e2b04a", b: "#f4ce7a", bg: "linear-gradient(135deg,#2a0f1c,#4a1428 60%,#2a0f1c)",
        kicker: "ENGENHARIA & PROJETOS", titulo: "Do primeiro traço à aprovação do seu projeto.", texto: "Projeto, licenciamento e acompanhamento com clareza em cada etapa.", btn: "Solicitar orçamento",
        art: artEng, cards: [["📐", "Projetos"], ["🏛️", "Aprovações"], ["💬", "Contato direto"]] }) },
    { id: "sol", tab: "Energia Solar", title: "Case ilustrativo · Energia Solar",
      sub: "De um site antigo e parado no tempo para um site atual, claro e fácil de usar no celular.",
      antes: "Site antigo: visual datado, menu simples, sem chamada clara para contato e difícil de ler no celular.",
      depois: "Site atual com mensagem direta, simulador, explicação de como funciona e contato pelo WhatsApp.",
      before: oldSiteBefore({ nome: "Energia Solar", titulo: "Energia solar" }),
      after: modernAfter({ nome: "Energia Solar", url: "seusite.com.br", a: "#facc15", b: "#a3e635", bg: "linear-gradient(135deg,#07142b,#0f2a52 60%,#07142b)",
        kicker: "ENERGIA SOLAR", titulo: "Energia solar com engenharia de verdade.", texto: "Projeto, instalação e homologação explicados de forma simples.", btn: "Simular economia",
        art: artSol, cards: [["☀️", "Como funciona"], ["🧮", "Simulador"], ["💬", "Contato direto"]] }) },
    { id: "loc", tab: "Serviços Locais", title: "Case ilustrativo · Serviços Locais",
      sub: "De uma presença simples na busca do Google para um site próprio com agendamento.",
      antes: "Presença simples no Google: o cliente encontra informações soltas, sem um lugar único com serviços, fotos e agendamento.",
      depois: "Site próprio com serviços, galeria, localização e agendamento online pelo celular.",
      before: googleBefore({ nome: "Serviços Locais", cat: "Serviço local", foto: "linear-gradient(135deg,#e7e5e4,#a8a29e)" }),
      after: modernAfter({ nome: "Serviços Locais", url: "seusite.com.br", a: "#e2b04a", b: "#f4ce7a", bg: "linear-gradient(135deg,#0d0b08,#1f1a12 60%,#0d0b08)",
        kicker: "SERVIÇOS LOCAIS", titulo: "Atendimento de respeito, com hora marcada.", texto: "Escolha seu horário online em poucos toques ou chame direto no WhatsApp.", btn: "Agendar online",
        art: artLoc, cards: [["✂️", "Cortes"], ["📅", "Agendamento"], ["📍", "Como chegar"]] }) }
  ];
  var tabs = $("#caseTabs"), ba = $("#ba"), beforeWrap = $("#baBeforeWrap"), handle = $("#baHandle");
  var boxB = $("#baBefore"), boxA = $("#baAfter"), info = $("#caseInfo");
  var pos = 50;

  function setPos(p) {
    pos = Math.max(0, Math.min(100, p));
    beforeWrap.style.clipPath = "inset(0 " + (100 - pos) + "% 0 0)";
    handle.style.left = pos + "%";
    handle.setAttribute("aria-valuenow", Math.round(pos));
  }
  function showCase(c, btn) {
    boxB.innerHTML = c.before;
    boxA.innerHTML = c.after;
    info.innerHTML = "";
    var k = document.createElement("p"); k.className = "case-kind"; k.textContent = "Ilustração · marca preservada"; info.appendChild(k);
    var h = document.createElement("h3"); h.textContent = c.title; info.appendChild(h);
    var l = document.createElement("p"); l.className = "loc"; l.textContent = c.sub; info.appendChild(l);
    var dl = document.createElement("dl");
    [["Antes", c.antes], ["Depois", c.depois]].forEach(function (pair) {
      var dt = document.createElement("dt"); dt.textContent = pair[0];
      var dd = document.createElement("dd"); dd.textContent = pair[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
    info.appendChild(dl);
    var a = document.createElement("a"); a.href = "#diagnostico"; a.className = "case-cta"; a.textContent = "Fazer o diagnóstico rápido do meu negócio →";
    info.appendChild(a);
    $$(".case-tab", tabs).forEach(function (t) { t.setAttribute("aria-selected", t === btn ? "true" : "false"); });
    setPos(50);
  }
  if (tabs && ba) {
    cases.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "case-tab"; b.setAttribute("role", "tab");
      b.textContent = c.tab; b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.addEventListener("click", function () { showCase(c, b); });
      tabs.appendChild(b);
      if (i === 0) showCase(c, b);
    });
    var dragging = false;
    function fromEvent(e) {
      var r = ba.getBoundingClientRect();
      setPos(((e.clientX - r.left) / r.width) * 100);
    }
    ba.addEventListener("pointerdown", function (e) { dragging = true; try { ba.setPointerCapture(e.pointerId); } catch (err) {} fromEvent(e); });
    ba.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { ba.addEventListener(ev, function () { dragging = false; }); });
    handle.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { setPos(pos - 5); e.preventDefault(); }
      if (e.key === "ArrowRight") { setPos(pos + 5); e.preventDefault(); }
      if (e.key === "Home") { setPos(0); e.preventDefault(); }
      if (e.key === "End") { setPos(100); e.preventDefault(); }
    });
  }

  /* ---------- 4. Simulador ---------- */
  var ids = ["s1", "s2", "s3", "s4", "s5"];
  var sliders = ids.map(function (id) { return $("#" + id); });
  function fmt(n) { return n.toLocaleString("pt-BR", { maximumFractionDigits: 0 }) + " h"; }
  function calc() {
    if (!sliders[0]) return;
    var v = sliders.map(function (s) { return Number(s.value); });
    $("#o1").textContent = v[0] + " h"; $("#o2").textContent = v[1] + " h"; $("#o3").textContent = v[2] + " h"; $("#o4").textContent = v[3] + " h";
    $("#o5").textContent = v[4] + "%";
    var week = v[0] + v[1] + v[2] + v[3];
    var month = week * 4.33 * (v[4] / 100);
    var year = week * 52 * (v[4] / 100);
    $("#rTotal").textContent = week + " h/semana";
    $("#rMes").textContent = fmt(month);
    $("#rAno").textContent = fmt(year);
    $("#rBar").style.width = v[4] + "%";
    var parts = [
      { v: v[0], r: "um bot de atendimento que responde as perguntas repetidas e encaminha para você só o que precisa de atenção humana." },
      { v: v[1], r: "automação de planilhas e relatórios, com os dados organizados e resumidos automaticamente." },
      { v: v[2], r: "um fluxo de orçamentos com modelo pronto e respostas padronizadas, para montar propostas em menos passos." },
      { v: v[3], r: "automação das tarefas manuais que se repetem, com um agente que executa a rotina e te avisa do resultado." }
    ];
    var top = parts.slice().sort(function (a, b) { return b.v - a.v; })[0];
    var rec;
    if (week === 0) rec = "informe quanto tempo você gasta em cada tipo de tarefa para receber uma sugestão.";
    else if (week >= 15) rec = "sua rotina tem bastante trabalho repetitivo. Comece por " + top.r + " Depois, o treinamento ajuda sua equipe a manter e ajustar as automações.";
    else rec = "comece por " + top.r;
    $("#rRec").textContent = rec;
  }
  sliders.forEach(function (s) { if (s) s.addEventListener("input", calc); });
  calc();

  /* ---------- Mensagem pronta / modal ---------- */
  var composer = $("#composer"), openBtn = $("#openComposer"), closeBtn = $("#closeComposer");
  var cNome = $("#cNome"), cTema = $("#cTema"), cMsg = $("#cMsg"), cPreview = $("#cPreview"), cWa = $("#cWa"), cStatus = $("#cStatus");
  function buildMsg() {
    var nome = (cNome.value || "").trim();
    var m = "Olá, Ricardo! " + (nome ? "Meu nome é " + nome + ". " : "") + "Vim pelo site da Propus. Assunto: " + cTema.value + ".";
    var d = (cMsg.value || "").trim();
    if (d) m += " " + d;
    return m;
  }
  function refresh() {
    var m = buildMsg();
    cPreview.textContent = m;
    cWa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(m);
  }
  var lastFocus = null;
  function openModal(tema) {
    lastFocus = document.activeElement;
    if (tema) { for (var i = 0; i < cTema.options.length; i++) { if (cTema.options[i].text === tema) cTema.selectedIndex = i; } }
    refresh();
    composer.hidden = false;
    cNome.focus();
  }
  function closeModal() { composer.hidden = true; if (lastFocus) lastFocus.focus(); }
  if (openBtn) openBtn.addEventListener("click", function () { openModal(); });
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (composer) {
    composer.addEventListener("click", function (e) { if (e.target === composer) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !composer.hidden) closeModal(); });
    [cNome, cTema, cMsg].forEach(function (el) { el.addEventListener("input", refresh); el.addEventListener("change", refresh); });
    $("#cCopy").addEventListener("click", function () {
      var m = buildMsg();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(m).then(function () { cStatus.textContent = "Mensagem copiada. Cole no WhatsApp ou no Instagram @sou.phit."; }, function () { cStatus.textContent = "Não foi possível copiar automaticamente. Selecione o texto acima."; });
      } else { cStatus.textContent = "Selecione o texto acima e copie."; }
    });
  }
  $$("[data-msg]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      openModal("Treinamento de bots e automações com IA");
    });
  });
  /* ---------- 5. Diagnóstico rápido com medidor ---------- */
  var diagItems = $$(".diag-item input");
  var gaugeFill = $("#gaugeFill"), diagCount = $("#diagCount"), diagLabel = $("#diagLabel");
  var diagPicked = $("#diagPicked"), diagMsg = $("#diagMsg"), diagWa = $("#diagWa"), gauge = $("#gauge");
  if (diagItems.length && gaugeFill) {
    var LEN = gaugeFill.getTotalLength ? gaugeFill.getTotalLength() : 251.3;
    gaugeFill.style.strokeDasharray = LEN;
    var shown = 0, animId = null;
    function animateCount(to) {
      if (animId) cancelAnimationFrame(animId);
      if (reduceMotion) { shown = to; diagCount.textContent = to; return; }
      var from = shown, start = null;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / 450);
        shown = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)));
        diagCount.textContent = shown;
        if (t < 1) animId = requestAnimationFrame(step);
      }
      animId = requestAnimationFrame(step);
    }
    function updateDiag() {
      var picked = diagItems.filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
      var n = picked.length;
      gaugeFill.style.strokeDashoffset = LEN * (1 - n / 5);
      gauge.setAttribute("aria-label", "Medidor: " + n + " de 5 pontos de melhoria identificados");
      animateCount(n);
      diagPicked.innerHTML = "";
      picked.forEach(function (p) { var li = document.createElement("li"); li.textContent = p; diagPicked.appendChild(li); });
      var label, msg, text;
      if (n === 0) {
        label = "Marque os itens ao lado para começar.";
        msg = "";
        text = "Olá, Ricardo! Fiz o diagnóstico rápido no site da Propus e quero conversar sobre meu negócio.";
      } else {
        label = n + (n === 1 ? " ponto de melhoria identificado" : " pontos de melhoria identificados");
        msg = n <= 2 ? "Poucos pontos marcados: dá para resolver com ajustes objetivos." : (n <= 4 ? "Vários pontos marcados: vale organizar as prioridades, começando pelo que mais afasta clientes." : "Todos os pontos marcados: um bom momento para rever a presença online do seu negócio desde a base.");
        text = "Olá, Ricardo! Fiz o diagnóstico rápido no site da Propus.\n\nPontos que marquei (" + n + " de 5):\n- " + picked.join("\n- ") + "\n\nQuero conversar sobre isso.";
      }
      diagLabel.textContent = label;
      diagMsg.textContent = msg;
      diagWa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
      gauge.parentNode.classList.toggle("has", n > 0);
    }
    diagItems.forEach(function (i) { i.addEventListener("change", updateDiag); });
    updateDiag();
  }

  /* ---------- 6. FAQ acordeão com animação suave ---------- */
  $$(".faq-item").forEach(function (d) {
    var sum = $("summary", d), ans = $(".faq-a", d);
    if (!sum || !ans) return;
    sum.addEventListener("click", function (e) {
      if (reduceMotion || !ans.animate) return;
      e.preventDefault();
      if (d.open) {
        var h = ans.offsetHeight;
        var a = ans.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 240, easing: "ease" });
        a.onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var h2 = ans.offsetHeight;
        ans.animate([{ height: "0px", opacity: 0 }, { height: h2 + "px", opacity: 1 }], { duration: 280, easing: "ease" });
      }
    });
  });

  /* ---------- 7. Botão flutuante de WhatsApp após rolar ---------- */
  var waFloat = $("#waFloat");
  var ambFloatBtn = $("#ambBtn");
  if (waFloat) {
    waFloat.classList.add("wa-hide");
    var waTick = false;
    function waToggle() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      waFloat.classList.toggle("wa-hide", y < 380);
      if (ambFloatBtn) ambFloatBtn.classList.toggle("amb-hide", y < 380);
      waTick = false;
    }
    window.addEventListener("scroll", function () { if (!waTick) { waTick = true; requestAnimationFrame(waToggle); } }, { passive: true });
    waToggle();
  }

  /* ---------- 8. Barra de progresso de leitura + brilho sutil nos cards ---------- */
  var scrollProg = $("#scrollProg");
  if (scrollProg) {
    var progTick = false;
    function updateProg() {
      var doc = document.documentElement;
      var max = (doc.scrollHeight || 1) - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.pageYOffset / max) * 100)) : 0;
      scrollProg.style.width = pct.toFixed(2) + "%";
      progTick = false;
    }
    window.addEventListener("scroll", function () { if (!progTick) { progTick = true; requestAnimationFrame(updateProg); } }, { passive: true });
    updateProg();
  }

  if (!reduceMotion && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".glow-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      }, { passive: true });
    });
  }

  /* ---------- 9. Circuito contínuo energizado acompanhando a rolagem ---------- */
  var pcbStage = $("#pcbStage");
  var circuitDivs = $$(".circuit-div");
  if (pcbStage && !reduceMotion) {
    var rootEl = document.documentElement;
    var lastScrollY = window.pageYOffset || 0;
    var boost = 0;
    var pcbRaf = null;
    function tickPcb() {
      var y = window.pageYOffset || 0;
      var dy = Math.abs(y - lastScrollY);
      lastScrollY = y;
      if (dy > 0.5) boost = Math.min(1, boost + Math.min(0.45, dy / 90));
      else boost *= 0.9;
      if (boost < 0.01) boost = 0;
      rootEl.style.setProperty("--pcb-y", (y * 0.92).toFixed(1) + "px");
      rootEl.style.setProperty("--pcb-boost", boost.toFixed(3));
      var vh = window.innerHeight || 800;
      var midTop = vh * 0.22, midBot = vh * 0.78;
      for (var k = 0; k < circuitDivs.length; k++) {
        var rect = circuitDivs[k].getBoundingClientRect();
        var cy = rect.top + rect.height * 0.5;
        circuitDivs[k].classList.toggle("is-lit", cy >= midTop && cy <= midBot);
      }
      if (boost > 0.01) pcbRaf = requestAnimationFrame(tickPcb);
      else pcbRaf = null;
    }
    function onPcbScroll() {
      if (!pcbRaf) pcbRaf = requestAnimationFrame(tickPcb);
    }
    window.addEventListener("scroll", onPcbScroll, { passive: true });
    window.addEventListener("resize", onPcbScroll, { passive: true });
    tickPcb();
  }

  /* ---------- 10. Som ambiente 432 Hz (só toca ao clicar) ---------- */
  var ambBtn = $("#ambBtn"), ambAudio = $("#ambAudio");
  if (ambBtn && ambAudio) {
    var AMB_VOL = 0.16, ambOn = false, ambFade = null;
    var ambState = $(".amb-state", ambBtn);
    function ambSetUI(on) {
      ambBtn.setAttribute("aria-pressed", on ? "true" : "false");
      ambBtn.setAttribute("aria-label", on ? "Desligar som ambiente 432 Hz" : "Ligar som ambiente 432 Hz");
      if (ambState) ambState.textContent = on ? "ligado" : "desligado";
    }
    function ambFadeTo(target, ms, done) {
      if (ambFade) cancelAnimationFrame(ambFade);
      if (reduceMotion) ms = Math.min(ms, 200);
      var from = ambAudio.volume, start = null;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / ms);
        var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        ambAudio.volume = Math.max(0, Math.min(1, from + (target - from) * e));
        if (t < 1) ambFade = requestAnimationFrame(step);
        else { ambFade = null; if (done) done(); }
      }
      ambFade = requestAnimationFrame(step);
    }
    ambBtn.addEventListener("click", function () {
      if (!ambOn) {
        ambOn = true;
        ambSetUI(true);
        ambAudio.volume = 0;
        var p = ambAudio.play();
        if (p && p.catch) p.catch(function () { ambOn = false; ambSetUI(false); });
        ambFadeTo(AMB_VOL, 1200);
      } else {
        ambOn = false;
        ambSetUI(false);
        ambFadeTo(0, 600, function () { if (!ambOn) ambAudio.pause(); });
      }
    });
  }
})();
