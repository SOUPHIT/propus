/* propus-acesso-v1: somente executa depois da validação do acesso. */
if (window.propusAcesso && window.propusAcesso.liberado()) {
(() => {
  const STAGE_LABELS = {
    all: "Todas",
    pre_filtro: "Pré-filtro",
    pesquisa_concluida: "Pesquisa concluída",
    previa_pronta: "Prévia pronta",
    cockpit_pronto: "Cockpit pronto",
    rascunho_pronto: "Rascunho pronto",
    aguardando_executa: 'Aguardando "executa"',
    enviado: "Enviado",
    negociando: "Negociando",
    fechado: "Fechado",
    evitada: "Evitada",
  };
  const STAGE_BADGE = {
    pre_filtro: "b-info", pesquisa_concluida: "b-info", previa_pronta: "b-mut", cockpit_pronto: "b-live",
    rascunho_pronto: "b-gold", aguardando_executa: "b-warn", enviado: "b-info",
    negociando: "b-gold", fechado: "b-live", evitada: "b-risk",
  };
  let STATE = null;
  let activeStage = "all";
  let activeStatus = "all";
  const STATUS_LABELS = { all: "Todos os status", nao_enviada: "Não enviada", enviada: "Enviada", fechada: "Fechada" };
  const REC_LABELS = { site: "Site", cockpit: "Cockpit", "site+cockpit": "Site + cockpit" };
  let tlMode = "days7";
  let countdown = 60;
  const decidedKey = "propus_cockpit_decided_v1";
  const decidedSet = new Set(JSON.parse(localStorage.getItem(decidedKey) || "[]"));
  const simSelected = new Set(["sim-cotra-cut"]);
  const $ = (id) => document.getElementById(id);
  const htmlAmp = String.fromCharCode(38);
  const htmlEntities = { "&": htmlAmp + "amp;", "<": htmlAmp + "lt;", ">": htmlAmp + "gt;", '"': htmlAmp + "quot;", "'": htmlAmp + "#39;" };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => htmlEntities[m]);

  // ===== Proteção da Propus: trava de conflito =====
  function ppConflito(c) {
    if (!c) return "";
    const id = String(c.id || "");
    if (id === "arcelormittal-vega-sfs" || id === "sankyu-sfs") return "direto";
    const on = (v) => v === true || v === 1 || (typeof v === "string" && ["true", "sim", "1"].includes(v.trim().toLowerCase()));
    for (const k of Object.keys(c)) {
      if (/^(fornecedor[a]?|terceirizad[oa])_?(da_?)?(arcelor[a-z_]*_?)?vega(_|$)/i.test(k) && on(c[k])) return "fornecedor";
    }
    const tags = Array.isArray(c.tags) ? c.tags.map(String) : [];
    if (tags.some((t) => /^(fornecedor[a]?|terceirizad[oa])\s+(da\s+)?(arcelormittal\s+)?vega$/i.test(t.trim()))) return "fornecedor";
    if (/^Vega\s*·/i.test(String(c.prioridade_envio || "")) || /^Onda\s+\d+\s+Vega\b/i.test(String(c.source || "")) || tags.some((t) => /^Vega\s*·/i.test(t))) return "relacionada";
    return "";
  }
  function ppAvisoConflito(c) {
    const t = ppConflito(c);
    if (!t) return "";
    return '<div class="pp-conflito" data-pp-conflito="' + esc(c.id) + '"><strong>Abordagem bloqueada</strong><span>' +
      (t === "relacionada" ? "Empresa das ondas relacionadas à Vega, bloqueada por precaução. " : t === "fornecedor" ? "Fornecedor da Vega. " : "") +
      'Aguardar a confirmação da política interna da Sankyu.</span></div>';
  }

  window.propusTrack = (eventName, detail = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...detail, ts: Date.now() });
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-track]");
    if (el) window.propusTrack(el.getAttribute("data-track"), { label: el.textContent.trim().slice(0, 40) });
  });

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._tm);
    showToast._tm = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || "Copiado para a área de transferência!");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(label || "Copiado!");
    }
  }

  function updateClock() {
    const fmt = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(new Date());
    $("clockBrt").textContent = fmt + " BRT";
  }

  function renderDecisions() {
    const pending = STATE.decisions.filter((d) => !decidedSet.has(d.id)).length;
    $("decCount").textContent = pending + " decisões pendentes";
    $("decList").innerHTML = STATE.decisions.map((d) => {
      const done = decidedSet.has(d.id);
      const cls = "dec-card" + (d.rank === 1 ? " top" : "") + (done ? " done" : "");
      const bCls = d.rank === 1 ? "b-gold" : "b-info";
      const btnCls = d.rank === 1 ? "btn-gold" : "btn-pri";
      return "<article class=\"" + cls + "\"><div>" +
        "<div class=\"dec-meta\"><span class=\"badge " + bCls + "\">#" + d.rank + " · " + esc(d.urgency) + "</span>" +
        "<span class=\"badge b-mut\">" + esc(d.category) + "</span>" +
        (done ? "<span class=\"badge b-live\">Decidido nesta sessão</span>" : "") + "</div>" +
        "<h3>" + esc(d.title) + "</h3>" +
        "<div class=\"dec-nums\">" +
          "<div class=\"dec-box num\"><strong>Número justificador</strong>" + esc(d.justifyingNumber) + "</div>" +
          "<div class=\"dec-box rsk\"><strong>Pior cenário / risco</strong>" + esc(d.worstCaseRisk) + "</div>" +
        "</div></div>" +
        "<div class=\"dec-actions\">" +
          "<button class=\"btn " + btnCls + " btn-sm\" type=\"button\" data-copy-dec=\"" + esc(d.id) + "\" data-track=\"decision_copy\">Copiar decisão</button>" +
          "<button class=\"btn btn-sm\" type=\"button\" data-toggle-dec=\"" + esc(d.id) + "\">" + (done ? "Reabrir" : "Marcar decidido") + "</button>" +
        "</div></article>";
    }).join("");
  }

  function renderFocus() {
    const wf = STATE.weeklyFocus;
    $("prioTitle").textContent = wf.mainPriority.title;
    $("prioWhy").textContent = wf.mainPriority.why;
    $("prioMetric").textContent = wf.mainPriority.metric;
    $("prioDeadline").textContent = "Meta: " + wf.mainPriority.deadline;
    $("prioNext").textContent = wf.mainPriority.nextAction;
    $("activeTasks").innerHTML = wf.activeTasks.map((t) =>
      "<div class=\"row-item\"><div class=\"row-top\"><strong style=\"font-size:.9rem\">" + esc(t.title) + "</strong><span class=\"badge b-info\">" + esc(t.status) + "</span></div>" +
      "<div style=\"font-size:.82rem;color:var(--mut);margin-top:4px\">" + esc(t.metric) + "</div></div>"
    ).join("");
    $("blkCount").textContent = wf.blockers.length + " bloqueios";
    $("blockerList").innerHTML = wf.blockers.map((b) => {
      const cls = b.severity === "alta" ? "b-risk" : b.severity === "media" ? "b-warn" : "b-mut";
      return "<div class=\"row-item\"><div class=\"row-top\"><strong style=\"font-size:.9rem\">" + esc(b.title) + "</strong><span class=\"badge " + cls + "\">" + esc(b.severity.toUpperCase()) + "</span></div>" +
        "<p style=\"font-size:.83rem;color:var(--mut);margin-top:4px\">" + esc(b.detail) + "</p>" +
        "<div style=\"font-size:.8rem;color:var(--gold-soft);margin-top:5px\">Próximo passo: " + esc(b.action) + "</div></div>";
    }).join("");
  }

  function renderSimulator() {
    $("simOptions").innerHTML = STATE.simulatorOptions.map((o) => {
      const checked = simSelected.has(o.id);
      return "<label class=\"sim-opt" + (checked ? " sel" : "") + "\">" +
        "<input type=\"checkbox\" value=\"" + esc(o.id) + "\"" + (checked ? " checked" : "") + ">" +
        "<div style=\"min-width:0;flex:1\"><div class=\"row-top\"><strong style=\"font-size:.9rem\">" + esc(o.label) + "</strong>" +
        "<span class=\"badge b-info\">+" + o.estPct.toFixed(1).replace(".", ",") + "% est.</span></div>" +
        "<div style=\"font-size:.8rem;color:var(--mut);margin-top:3px\">" + esc(o.group) + " · " + esc(o.eta) + " · " + esc(o.impact) + "</div></div></label>";
    }).join("");
    updateSimulatorStats();
  }

  function updateSimulatorStats() {
    const chosen = STATE.simulatorOptions.filter((o) => simSelected.has(o.id));
    const unlocked = chosen.reduce((a, o) => a + o.companiesUnlocked, 0);
    const addPct = chosen.reduce((a, o) => a + o.estPct, 0);
    const totalPct = STATE.credit.weeklyUsedPct + addPct;
    $("simUnlocked").textContent = "+" + unlocked;
    $("simCost").textContent = "+" + addPct.toFixed(1).replace(".", ",") + "%";
    $("simTotalPct").textContent = totalPct.toFixed(1).replace(".", ",") + "%";
    const bar = $("simBar");
    bar.style.width = Math.min(100, totalPct) + "%";
    bar.className = "meter-fill" + (totalPct > 30 ? " high" : totalPct > 22 ? " warn" : "");
    if (chosen.length === 0) {
      $("simStatus").textContent = "Nenhuma frente marcada — consumo adicional 0,0%.";
      $("simSummary").textContent = "Recomendação: foque primeiro em enviar os 6 rascunhos prontos (custo 0%).";
    } else if (addPct <= 1.5) {
      $("simStatus").textContent = "Faixa econômica e segura para esta semana.";
      $("simSummary").textContent = "Itens marcados: " + chosen.map((c) => c.label).join(" + ") + ".";
    } else {
      $("simStatus").textContent = "Atenção: volume alto antes de medir resposta dos rascunhos prontos.";
      $("simSummary").textContent = "Avalie destravar em lotes menores para preservar cota semanal.";
    }
    const cmdText = chosen.length === 0
      ? "Executa: manter foco nos rascunhos prontos sem abrir novas prévias hoje."
      : "Executa este lote (teto estimado +" + addPct.toFixed(1).replace(".", ",") + "% semanal): " + chosen.map((c) => c.label).join("; ") + ".";
    $("btnCopySim").dataset.cmd = cmdText;
    $("btnWaSim").href = "https://wa.me/5547991722080?text=" + encodeURIComponent("Plano Propus simulado no Cockpit Mestre:\n" + cmdText);
  }

  function renderCreditAndFunnel() {
    const cr = STATE.credit; const fn = STATE.funnel;
    const tiposDe = (c) => (Array.isArray(c.entregas) ? c.entregas : []).map((e) => String(e.tipo || "").toLowerCase());
    const sitesReais = STATE.companies.filter((c) => !!c.siteUrl || tiposDe(c).some((t) => t.startsWith("site") || t.startsWith("prévia antiga"))).length;
    const cockpitsReais = STATE.companies.filter((c) => !!c.cockpitUrl || tiposDe(c).some((t) => t.includes("cockpit"))).length;
    const analisesReais = STATE.companies.filter((c) => c.analise_feita === true || !!c.analiseUrl || tiposDe(c).some((t) => t.startsWith("análise") || t.startsWith("analise"))).length;
    $("kSites").textContent = sitesReais;
    $("kCockpits").textContent = cockpitsReais;
    $("kDrafts").textContent = fn.draftsReadyUnsent;
    $("kCredit").textContent = cr.weeklyUsedPct.toFixed(1).replace(".", ",") + "%";
    $("kRenew").textContent = "Renova " + cr.renewalAt;
    $("credMeasured").textContent = "Medido " + cr.measuredAt;
    $("credPctText").textContent = cr.weeklyUsedPct.toFixed(1).replace(".", ",") + "%";
    $("credBar").style.width = Math.min(100, cr.weeklyUsedPct) + "%";
    $("credRenewNote").textContent = "Renovação automática da cota em " + cr.renewalAt + ". Teto autorizado desta entrega: " + cr.currentBuildCeilingPct.toFixed(1).replace(".", ",") + "%.";
    $("credTable").innerHTML = cr.estimatesPerDeliverable.map((e) =>
      "<tr><td>" + esc(e.item) + "</td><td><strong>" + esc(e.estPct) + "</strong></td><td><span class=\"badge b-mut\">" + esc(e.tag) + "</span></td></tr>"
    ).join("");
    const boxes = [
      ["Fila", fn.filaProcessed + "/" + fn.filaTotal],
      ["Análises", analisesReais],
      ["Enviados", fn.sentCount],
      ["Negociando", fn.negotiatingCount],
      ["Fechados", fn.closedCount],
      ["Receita Propus", "R$ " + fn.propusRevenueBRL.toFixed(2).replace(".", ",")],
    ];
    $("funnelBoxes").innerHTML = boxes.map(([l, v]) =>
      "<div class=\"kpi\" style=\"padding:10px 12px\"><div class=\"kpi-label\">" + esc(l) + "</div><div class=\"kpi-val\" style=\"font-size:1.15rem\">" + esc(v) + "</div></div>"
    ).join("");
    $("otherChannels").innerHTML = fn.otherChannels.map((ch) =>
      "<div class=\"row-item\"><div class=\"row-top\"><strong>" + esc(ch.channel) + "</strong><span class=\"badge b-gold\">" + esc(ch.value) + "</span></div>" +
      "<div style=\"font-size:.82rem;color:var(--mut);margin-top:3px\">" + esc(ch.detail) + " · " + esc(ch.status) + "</div></div>"
    ).join("");
  }


  const MARKS_KEY = "propus_cockpit_lancados_v1";
  const SENT_KPI_KEY = "propus_cockpit_propostas_enviadas_v1";
  let MARKS = {};
  try { MARKS = JSON.parse(localStorage.getItem(MARKS_KEY) || "{}") || {}; } catch (e) { MARKS = {}; }
  function saveMarks() { try { localStorage.setItem(MARKS_KEY, JSON.stringify(MARKS)); } catch (e) { showToast("Não foi possível salvar neste aparelho."); } }
  function statusOf(c) {
    if (c.status_proposta === "fechada" && c.primeiro_pagamento_em && Array.isArray(c.recebimentos)) return "fechada";
    const m = MARKS[c.id];
    if (m && (m.status_proposta === "enviada" || m.status_proposta === "fechada" || m.status_proposta === "nao_enviada")) return m.status_proposta;
    return (c.status_proposta === "enviada" || c.status_proposta === "fechada") ? c.status_proposta : "nao_enviada";
  }
  function fmtDate(iso) {
    const dt = new Date(iso);
    if (isNaN(dt)) return "";
    return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(dt);
  }
  function emailOf(c) {
    const e = String(c.email || "").trim();
    if (!e || e.toLowerCase() === "pendente") return null;
    return /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/i.test(e) ? e : null;
  }
  function emailHref(c) {
    const e = emailOf(c);
    if (!e) return null;
    const subject = "Propus · Melhoria digital para " + (c.name || "sua empresa");
    let body = c.mensagem_abordagem && c.mensagem_abordagem !== "pendente" ? String(c.mensagem_abordagem) : "";
    const build = () => "mailto:" + e + "?subject=" + encodeURIComponent(subject) + (body ? "&body=" + encodeURIComponent(body) : "");
    let href = build();
    while (href.length > 1800 && body.length > 40) { body = body.slice(0, Math.floor(body.length * 0.85)).replace(/\s+\S*$/, "") + "…"; href = build(); }
    return href;
  }
  function emailBtn(c) {
    const href = emailHref(c);
    return href ? "<a class=\"btn btn-sm\" href=\"" + esc(href) + "\" data-track=\"email_empresa\" aria-label=\"Enviar e-mail para " + esc(c.name || "a empresa") + "\">E-mail</a>" : "";
  }
  function contactSiteUrl(c) {
    if (c.site_contato && /^https?:\/\//i.test(c.site_contato)) return c.site_contato;
    if (c.site_oficial && /^https?:\/\//i.test(c.site_oficial)) return c.site_oficial;
    return null;
  }
  function shortSiteLabel(u) {
    try {
      const p = new URL(u);
      const path = p.pathname && p.pathname !== "/" ? p.pathname.replace(/\/+$/, "") : "";
      return p.hostname.replace(/^www\./i, "") + (path.length > 26 ? path.slice(0, 26) + "…" : path);
    } catch { return u; }
  }
  function contactBlock(c) {
    const wa = c.whatsapp_link
      ? "<a class=\"wa-link\" href=\"" + esc(c.whatsapp_link) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_empresa\">" + esc(c.whatsapp) + "</a>"
      : esc(c.whatsapp || "pendente");
    const mark = MARKS[c.id];
    const launched = statusOf(c) === "enviada" && mark;
    const btn = c.stage === "evitada" ? "" : (launched
      ? "<button class=\"btn btn-sm\" type=\"button\" data-desfazer=\"" + esc(c.id) + "\">Desfazer lançamento</button>"
      : "<button class=\"btn btn-sm btn-lancado\" type=\"button\" data-lancado=\"" + esc(c.id) + "\">Marcar como lançado</button>");
    const when = mark && mark.lancado_em ? "<span class=\"src\">Lançado neste aparelho em " + esc(fmtDate(mark.lancado_em)) + "</span>" : "";
    const msg = c.mensagem_abordagem || "pendente";
    const cSite = contactSiteUrl(c);
    const cSiteSrc = cSite ? (c.site_contato && c.site_contato !== c.site_oficial ? "página de contato do site oficial" : "site oficial da empresa") : "—";
    const cSiteHtml = cSite ? "<a class=\"wa-link\" href=\"" + esc(cSite) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"site_contato_empresa\">" + esc(shortSiteLabel(cSite)) + "</a>" : "pendente";
    const cSiteBtn = cSite ? "<a class=\"btn btn-sm\" href=\"" + esc(cSite) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"site_contato_empresa\">Site para contato</a>" : "";
    const copy = (msg !== "pendente" && c.stage !== "evitada") ? "<button class=\"btn btn-sm\" type=\"button\" data-copy-msg=\"" + esc(c.id) + "\">Copiar</button>" : "";
    return "<div class=\"contact-box\">" +
      "<div><span class=\"pl\">Proprietário provável</span> <span>" + esc(c.proprietario_provavel || "não verificado") + "</span><span class=\"src\">Fonte: " + esc(c.proprietario_fonte || "—") + "</span></div>" +
      "<div><span class=\"pl\">WhatsApp</span> " + wa + "<span class=\"src\">Fonte: " + esc(c.whatsapp_fonte || "—") + "</span></div>" +
      "<div><span class=\"pl\">Site para contato</span> " + cSiteHtml + "<span class=\"src\">Fonte: " + esc(cSiteSrc) + "</span></div>" +
      "<div><span class=\"pl\">E-mail</span> " + (emailOf(c) ? "<a class=\"wa-link\" style=\"overflow-wrap:anywhere;word-break:break-word\" href=\"" + esc(emailHref(c)) + "\" data-track=\"email_empresa\">" + esc(emailOf(c)) + "</a>" : "Pendente") + "<span class=\"src\">Fonte: " + esc(emailOf(c) ? (c.email_fonte || "fonte pública já coletada") : "nenhum e-mail público real já coletado para esta empresa") + "</span></div>" +
      "<div><span class=\"pl\">Mensagem de abordagem</span><p class=\"msg-text\">" + esc(msg) + "</p></div>" +
      "<div class=\"contact-actions\">" + (c.whatsapp_link && c.stage !== "evitada" ? "<a class=\"btn btn-sm\" href=\"" + esc(c.whatsapp_link) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_empresa\">WhatsApp</a>" : "") + cSiteBtn + (c.stage !== "evitada" ? emailBtn(c) : "") + copy + btn + "</div>" + when + "</div>";
  }
  function monthlyCockpit(c) {
    if (mrrContracted(c)) return c.mensalidade;
    if (c.recomendacao === "site" || c.stage === "evitada" || c.fechamento_obs) return null;
    const m = String(c.preco_sugerido || "").match(/Cockpit R\$ ?([\d.]+)/);
    return m ? Number(m[1].replace(/\./g, "")) : null;
  }
  function renderProposalFunnel() {
    const cs = STATE.companies;
    const n = (s) => cs.filter((c) => statusOf(c) === s).length;
    const closed = cs.filter((c) => statusOf(c) === "fechada");
    const vals = closed.map(monthlyCockpit);
    const sum = vals.reduce((a, v) => a + (v || 0), 0);
    const undef = vals.filter((v) => v === null).length;
    const brl = (v) => "R$ " + v.toLocaleString("pt-BR");
    const boxes = [
      ["Não enviadas", String(n("nao_enviada")), "st-nao_enviada"],
      ["Enviadas", String(n("enviada")), "st-enviada"],
      ["Fechadas", String(n("fechada")), "st-fechada"],
      ["Cockpits fechados / mês", brl(sum) + (undef ? " + " + undef + " a definir" : ""), ""],
    ];
    $("propFunnel").innerHTML = boxes.map(([l, v, cls]) =>
      "<div class=\"kpi\" style=\"padding:10px 12px\"><div class=\"kpi-label\">" + (cls ? "<span class=\"badge " + cls + "\" style=\"padding:1px 7px\">" + esc(l) + "</span>" : esc(l)) + "</div><div class=\"kpi-val\" style=\"font-size:1.15rem\">" + esc(v) + "</div></div>"
    ).join("");
    p27RenderPrices();
  }

  function renderEmpresaCard(c) {
      const links = (c.siteUrl ? "<a class=\"btn btn-sm\" href=\"" + esc(c.siteUrl) + "\" target=\"_blank\" rel=\"noopener\">Site</a>" : "") +
        (c.cockpitUrl ? "<a class=\"btn btn-pri btn-sm\" href=\"" + esc(c.cockpitUrl) + "\" target=\"_blank\" rel=\"noopener\">Cockpit</a>" : "") +
        (c.analiseUrl ? "<a class=\"btn btn-sm\" href=\"" + esc(c.analiseUrl) + "\" target=\"_blank\" rel=\"noopener\">Análise</a>" : "") +
        (!c.siteUrl && !c.cockpitUrl ? "<span style=\"font-size:.76rem;color:var(--dim)\">Fonte: " + esc(c.source) + "</span>" : "");
      return "<article class=\"co-card\" id=\"co-" + esc(c.id) + "\"><div>" +
        "<div class=\"row-top\" style=\"margin-bottom:6px\"><span class=\"badge " + (STAGE_BADGE[c.stage] || "b-mut") + "\">" + (STAGE_LABELS[c.stage] || c.stage) + "</span>" +
        "<span style=\"font-size:.74rem;color:var(--dim)\">" + esc(c.sector) + "</span></div>" +
        "<h3 style=\"font-size:.96rem\">" + esc(c.name) + "</h3>" +
        "<div style=\"font-size:.8rem;color:var(--dim);margin-top:2px\">" + esc(c.city) + "</div>" +
        "<p style=\"font-size:.82rem;color:var(--mut);margin-top:7px\">" + esc(c.note) + "</p>" + rrCard(c) + retornoBlock(c) +
        "<div class=\"prop-box\"><div><span class=\"badge st-" + statusOf(c) + "\">Proposta: " + esc(STATUS_LABELS[statusOf(c)]) + "</span> <span class=\"badge b-mut\">" + esc(REC_LABELS[c.recomendacao] || c.recomendacao || "—") + "</span>" + (c.concluido === true ? " <span class=\"badge b-live\">Concluído</span>" : "") + "</div>" +
        "<div><span class=\"pl\">Faturamento</span> <span class=\"pv\">" + esc(c.faixa_faturamento || "não verificado") + "</span></div>" +
        "<div><span class=\"pl\">Preço sugerido</span> <span class=\"pv\">" + esc(c.preco_sugerido || "—") + "</span></div></div>" + contactBlock(c) + "</div>" +
        "<div class=\"co-links\">" + links + "</div></article>";
  }
  function renderPipeline() {
    const order = ["all","pesquisa_concluida","rascunho_pronto","cockpit_pronto","previa_pronta","pre_filtro","aguardando_executa","enviado","negociando","fechado","evitada"];
    const stOrder = ["all", "nao_enviada", "enviada", "fechada"];
    $("statusChips").innerHTML = stOrder.map((s) => {
      const count = s === "all" ? STATE.companies.length : STATE.companies.filter((c) => statusOf(c) === s).length;
      return "<button class=\"chip" + (activeStatus === s ? " active" : "") + "\" type=\"button\" data-status=\"" + s + "\" aria-pressed=\"" + (activeStatus === s) + "\">" + STATUS_LABELS[s] + " (" + count + ")</button>";
    }).join("");
    $("stageChips").innerHTML = order.map((st) => {
      const count = st === "all" ? STATE.companies.length : STATE.companies.filter((c) => c.stage === st).length;
      return "<button class=\"chip" + (activeStage === st ? " active" : "") + "\" type=\"button\" data-stage=\"" + st + "\">" + STAGE_LABELS[st] + " (" + count + ")</button>";
    }).join("");
    const q = $("pipeSearch").value.trim().toLowerCase();
    const onlyCk = $("onlyCockpit").checked;
    const filtered = STATE.companies.filter((c) => {
      if (activeStage !== "all" && c.stage !== activeStage) return false;
      if (activeStatus !== "all" && statusOf(c) !== activeStatus) return false;
      if (retFilter !== "all" && retState(c) !== retFilter) return false;
      if (onlyCk && !c.cockpitUrl) return false;
      if (q && !(c.name + " " + c.city + " " + c.sector + " " + c.note).toLowerCase().includes(q)) return false;
      return true;
    });
    ensureOrder();
    filtered.sort((a, b) => (recencyMs(b) - recencyMs(a)) || ((Number(b.ordem_entrega) || 0) - (Number(a.ordem_entrega) || 0)));
    $("pipeCount").textContent = filtered.length + " de " + STATE.companies.length + " empresas";
    if (filtered.length === 0) {
      $("pipeGrid").innerHTML = "<div class=\"card\" style=\"grid-column:1/-1;text-align:center;color:var(--mut)\">Nenhuma empresa encontrada com esse filtro.</div>";
      return;
    }
    $("pipeGrid").innerHTML = filtered.map((c) => renderEmpresaCard(c)).join("");
  }



  function fmtDataHora(iso) {
    if (!iso) return "";
    // Data sem hora (AAAA-MM-DD) é lida como meio-dia de Brasília, para não voltar um dia.
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? String(iso) + "T12:00:00-03:00" : iso); if (isNaN(d)) return String(iso);
    const p = (n) => String(n).padStart(2, "0");
    const hasTime = /T\d/.test(String(iso));
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + (hasTime ? " " + p(d.getHours()) + "h" + p(d.getMinutes()) : "");
  }

  // ===== Kaizen 31/12: retornos de clientes =====
  const RET_LOCAL_KEY = "propus_cockpit_retornos_v1";
  let RET_LOCAL = {};
  try { RET_LOCAL = JSON.parse(localStorage.getItem(RET_LOCAL_KEY) || "{}") || {}; } catch (e) { RET_LOCAL = {}; }
  function saveRetLocal() { try { localStorage.setItem(RET_LOCAL_KEY, JSON.stringify(RET_LOCAL)); } catch (e) { showToast("Não foi possível salvar neste aparelho."); } }
  let retFilter = "all";
  const brtDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
  function brtDayNum(v) {
    const d = v instanceof Date ? v : new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) + "T12:00:00-03:00" : v);
    if (isNaN(d)) return null;
    const [y, m, dd] = brtDayFmt.format(d).split("-").map(Number);
    return Math.round(Date.UTC(y, m - 1, dd) / 86400000);
  }
  function retDays(iso) {
    if (!iso) return null;
    const a = brtDayNum(iso); if (a === null) return null;
    return Math.max(0, brtDayNum(new Date()) - a);
  }
  function retDaysLabel(n) { return n === null ? "" : n === 0 ? "hoje" : "há " + n + (n === 1 ? " dia" : " dias"); }
  function retAge(n) { return n === null || n <= 2 ? "age-new" : n <= 6 ? "age-mid" : "age-late"; }
  function retLocalOf(c) {
    const l = RET_LOCAL[c.id];
    return l && typeof l === "object" && l.resumo ? l : null;
  }
  function retSent(c) {
    const m = MARKS[c.id];
    return c.material_enviado === true || statusOf(c) === "enviada" || !!(m && m.status_proposta === "enviada");
  }
  function retSentIso(c) {
    const m = MARKS[c.id];
    return c.material_enviado_em || c.enviado_em || c.followup_desde || c.enviado_em_registrado || (m && m.status_proposta === "enviada" ? m.lancado_em : null) || null;
  }
  function retSinceIso(c) { return c.followup_desde || c.enviado_em || c.material_enviado_em || c.enviado_em_registrado || (MARKS[c.id] && MARKS[c.id].lancado_em) || null; }
  function retHist(c) {
    const hist = Array.isArray(c.retornos) ? c.retornos.filter((r) => r && typeof r === "object").slice() : [];
    if (c.retorno_cliente === true && c.retorno_resumo && !hist.some((r) => r.resumo === c.retorno_resumo)) hist.push({ em: c.retorno_em, resumo: c.retorno_resumo });
    hist.sort((a, b) => String(b.em || "").localeCompare(String(a.em || "")));
    return hist;
  }
  // "ok" respondeu · "wait" aguardando · "" fora do acompanhamento
  function retState(c) {
    if (c.retorno_cliente === true && retHist(c).length) return "ok";
    if (retLocalOf(c) && retSent(c)) return "ok";
    if (retSent(c) && c.retorno_cliente !== true && statusOf(c) !== "fechada") return "wait";
    if (retSent(c) && c.retorno_cliente === false && statusOf(c) === "fechada") return "wait";
    return "";
  }
  function retForm(c) {
    return "<details class=\"ret-reg\"><summary>Registrar retorno</summary>" +
      "<label class=\"ret-lab\" for=\"retIn-" + esc(c.id) + "\">O que o cliente respondeu</label>" +
      "<textarea id=\"retIn-" + esc(c.id) + "\" class=\"ret-in\" rows=\"2\" maxlength=\"400\" data-ret-in=\"" + esc(c.id) + "\" placeholder=\"Ex.: gostou e pediu a proposta de valores\"></textarea>" +
      "<div class=\"ret-reg-act\"><button class=\"btn btn-sm\" type=\"button\" data-ret-save=\"" + esc(c.id) + "\">Salvar neste aparelho</button><span class=\"ret-dev\">Fica salvo só neste aparelho.</span></div></details>";
  }
  function retTimeline(c) {
    const st = retState(c);
    const closed = statusOf(c) === "fechada";
    if (!st && !closed && !retSent(c)) return "";
    const steps = [];
    const sentIso = retSentIso(c);
    const isMat = c.material_enviado === true;
    if (retSent(c)) steps.push({ k: "done", t: isMat ? "Material enviado" : "Proposta enviada", d: sentIso ? fmtDataHora(sentIso) : "data não registrada" });
    else steps.push({ k: "todo", t: "Envio", d: "não registrado" });
    if (st === "ok") {
      const h = retHist(c);
      const loc = c.retorno_cliente === true && h.length ? null : retLocalOf(c);
      const em = loc ? loc.em : (h[0] && h[0].em);
      steps.push({ k: "ok", t: "Retorno do cliente" + (loc ? " (neste aparelho)" : ""), d: em ? fmtDataHora(em) : "data não registrada" });
    } else if (st === "wait") {
      const n = retDays(retSinceIso(c));
      steps.push({ k: "wait " + retAge(n), t: "Retorno do cliente", d: "aguardando" + (n !== null ? " · " + retDaysLabel(n) : "") });
    } else steps.push({ k: "todo", t: "Retorno do cliente", d: "sem registro" });
    if (closed) steps.push({ k: "win", t: "Fechada", d: c.data_conclusao ? fmtDataHora(c.data_conclusao) : "data não registrada" });
    else steps.push({ k: "todo", t: "Fechada", d: "ainda não" });
    return "<details class=\"ret-tl\"><summary>Linha do tempo do cliente</summary><ol class=\"ret-tl-l\">" +
      steps.map((s) => "<li class=\"tl-" + s.k.replace(" ", " tl-") + "\"><span class=\"tl-t\">" + esc(s.t) + "</span><span class=\"tl-d\">" + esc(s.d) + "</span></li>").join("") + "</ol></details>";
  }
  function retornoBlock(c) {
    const st = retState(c);
    let out = "";
    if (st === "ok") {
      const hist = retHist(c);
      const official = c.retorno_cliente === true && hist.length;
      if (official) {
        out = "<div class=\"ret-box ret-ok\" role=\"note\"><div class=\"ret-h\">Cliente respondeu" + (hist[0].em ? " \u00b7 " + esc(fmtDataHora(hist[0].em)) : "") + "</div>" +
          hist.map((r, i) => "<p class=\"ret-t\">" + (i ? "<span class=\"ret-d\">" + esc(fmtDataHora(r.em)) + "</span> " : "") + esc(r.resumo) + "</p>").join("") +
          (c.proxima_acao ? "<p class=\"ret-n\"><b>Próxima ação:</b> " + esc(c.proxima_acao) + "</p>" : "") + "</div>";
      } else {
        const l = retLocalOf(c);
        out = "<div class=\"ret-box ret-ok ret-local\" role=\"note\"><div class=\"ret-h\">Cliente respondeu" + (l.em ? " \u00b7 " + esc(fmtDataHora(l.em)) : "") + " <span class=\"ret-dev\">salvo neste aparelho</span></div>" +
          "<p class=\"ret-t\">" + esc(l.resumo) + "</p>" +
          (c.proxima_acao ? "<p class=\"ret-n\"><b>Próxima ação:</b> " + esc(c.proxima_acao) + "</p>" : "") +
          "<button class=\"btn btn-sm ret-undo\" type=\"button\" data-ret-undo=\"" + esc(c.id) + "\">Desfazer retorno deste aparelho</button></div>";
      }
    } else if (st === "wait") {
      const desde = retSinceIso(c);
      const n = retDays(desde);
      const age = retAge(n);
      const closedNote = statusOf(c) === "fechada" ? " <span class=\"ret-dev\">proposta fechada</span>" : "";
      out = "<div class=\"ret-box ret-wait " + age + "\" role=\"note\"><div class=\"ret-h\">Aguardando retorno" + (desde ? " desde " + esc(fmtDataHora(desde)) : "") +
        (n !== null ? " <span class=\"ret-age\">" + esc(retDaysLabel(n)) + "</span>" : "") + closedNote + "</div>" +
        (c.proxima_acao ? "<p class=\"ret-n\"><b>Próxima ação:</b> " + esc(c.proxima_acao) + "</p>" : "") + retForm(c) + "</div>";
    }
    return out + retTimeline(c);
  }
  function retDefaultAction(c) {
    const n = retDays(retSinceIso(c));
    return n !== null && n >= 3 ? "Fazer contato de acompanhamento" : "Acompanhar: fazer contato se não houver resposta até o 3º dia";
  }
  function renderRetornos() {
    const el = $("retPanel"); if (!el || !STATE) return;
    const cs = STATE.companies;
    const ok = cs.filter((c) => retState(c) === "ok");
    const wait = cs.filter((c) => retState(c) === "wait");
    const base = ok.length + wait.length;
    const taxa = base ? Math.round((ok.length / base) * 1000) / 10 : null;
    const days = wait.map((c) => retDays(retSinceIso(c))).filter((n) => n !== null);
    const avg = days.length ? days.reduce((a, b) => a + b, 0) / days.length : null;
    const late = wait.filter((c) => (retDays(retSinceIso(c)) ?? 0) >= 7).length;
    const mid = wait.filter((c) => { const n = retDays(retSinceIso(c)) ?? 0; return n >= 3 && n <= 6; }).length;
    const localN = ok.filter((c) => !(c.retorno_cliente === true && retHist(c).length)).length;
    const fmtN = (x) => x.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
    const kpis = [
      ["win", "Responderam", ok.length.toLocaleString("pt-BR"), localN ? localN + " salvo(s) só neste aparelho" : "clientes que deram retorno"],
      ["apt", "Aguardando", wait.length.toLocaleString("pt-BR"), mid + " entre 3 e 6 dias · " + late + " com 7 dias ou mais"],
      ["apt", "Taxa de resposta", taxa === null ? "—" : fmtN(taxa) + "%", base ? ok.length + " de " + base + " empresas acompanhadas" : "nenhuma empresa acompanhada"],
      [late ? "late" : mid ? "mid" : "apt", "Média de espera", avg === null ? "—" : fmtN(avg) + (avg === 1 ? " dia" : " dias"), "das empresas que aguardam retorno"],
    ];
    const sorted = wait.slice().sort((a, b) => String(retSinceIso(a) || "9999").localeCompare(String(retSinceIso(b) || "9999")) || String(a.name).localeCompare(String(b.name), "pt-BR"));
    const rows = sorted.map((c, i) => {
      const desde = retSinceIso(c);
      const n = retDays(desde);
      const acao = c.proxima_acao || retDefaultAction(c);
      return "<li class=\"ret-row " + retAge(n) + "\"><span class=\"ret-pos\" aria-hidden=\"true\">" + (i + 1) + "</span><div class=\"ret-row-main\"><strong>" + esc(c.name) + "</strong>" +
        "<span class=\"ret-meta\">Enviado: " + esc(desde ? fmtDataHora(desde) : "data não registrada") + " · <span class=\"ret-age\">" + esc(n !== null ? retDaysLabel(n) : "sem data") + "</span>" + (statusOf(c) === "fechada" ? " · proposta fechada" : "") + "</span>" +
        "<span class=\"ret-acao\"><b>Próxima ação:</b> " + esc(acao) + "</span></div>" +
        "<button class=\"btn btn-sm ret-go\" type=\"button\" data-ret-goto=\"" + esc(c.id) + "\" aria-label=\"Ver ficha de " + esc(c.name) + "\">Ver ficha</button></li>";
    }).join("");
    const okRows = ok.map((c) => {
      const h = retHist(c);
      const official = c.retorno_cliente === true && h.length;
      const l = official ? null : retLocalOf(c);
      const em = official ? h[0].em : (l && l.em);
      const resumo = official ? h[0].resumo : (l && l.resumo);
      return "<li class=\"ret-row ok\"><div class=\"ret-row-main\"><strong>" + esc(c.name) + "</strong>" +
        "<span class=\"ret-meta\">Respondeu" + (em ? " em " + esc(fmtDataHora(em)) : "") + (l ? " · salvo neste aparelho" : "") + "</span>" +
        (resumo ? "<span class=\"ret-acao\">" + esc(resumo) + "</span>" : "") +
        (c.proxima_acao ? "<span class=\"ret-acao\"><b>Próxima ação:</b> " + esc(c.proxima_acao) + "</span>" : "") + "</div>" +
        "<button class=\"btn btn-sm ret-go\" type=\"button\" data-ret-goto=\"" + esc(c.id) + "\" aria-label=\"Ver ficha de " + esc(c.name) + "\">Ver ficha</button></li>";
    }).join("");
    el.innerHTML = "<div class=\"sec-head\"><div><span class=\"kicker\">Acompanhamento comercial</span><h2 id=\"h-ret\">Retornos de clientes</h2></div>" +
      "<span class=\"kz-src\">Alerta: amarelo a partir de 3 dias · vermelho a partir de 7 dias</span></div>" +
      "<div class=\"kz-kpis ret-kpis\">" + kpis.map(([cls, l, v, s]) => "<div class=\"kz-kpi " + cls + "\"><span class=\"l\">" + esc(l) + "</span><span class=\"v\">" + esc(v) + "</span><span class=\"s\">" + esc(s) + "</span></div>").join("") + "</div>" +
      "<div class=\"ret-cols" + (ok.length ? "" : " one") + "\"><div class=\"ret-col\"><h3 class=\"ret-sub\">Cobrar primeiro <span class=\"ret-dev\">quem espera há mais tempo vem primeiro</span></h3>" +
      (rows ? "<ol class=\"ret-list\">" + rows + "</ol>" : "<p class=\"ret-empty\">Nenhuma empresa aguardando retorno.</p>") + "</div>" +
      (ok.length ? "<div class=\"ret-col\"><h3 class=\"ret-sub\">Responderam</h3><ul class=\"ret-list\">" + okRows + "</ul></div>" : "") + "</div>" +
      "<p class=\"kz-note\">Dias contados pela data de Brasília desde o envio registrado. \"Registrar retorno\" na ficha da empresa salva a resposta só neste aparelho; para valer em todos os aparelhos, o retorno precisa ser registrado no arquivo de dados.</p>";
    window.__retornos = { responderam: ok.length, aguardando: wait.length, taxa, mediaDias: avg, late, mid, locais: localN };
  }
  function renderRetChips() {
    const el = $("retChips"); if (!el || !STATE) return;
    const cs = STATE.companies;
    const opts = [["all", "Todos", cs.length], ["ok", "Responderam", cs.filter((c) => retState(c) === "ok").length], ["wait", "Aguardando retorno", cs.filter((c) => retState(c) === "wait").length]];
    el.innerHTML = opts.map(([k, l, n]) => "<button class=\"chip ret-chip" + (retFilter === k ? " active" : "") + "\" type=\"button\" data-ret-filter=\"" + k + "\" aria-pressed=\"" + (retFilter === k) + "\">" + l + " (" + n + ")</button>").join("");
  }
  function retRefreshAll() {
    renderRetornos(); renderRetChips(); renderPipeline(); renderReceita();
  }
  let agMode = "14";
  function computeAgendaDays(cfg, daysAhead) {
    const anchor = new Date(cfg.anchorFirstD + "T12:00:00-03:00");
    const winStart = new Date(cfg.windowStart + "T00:00:00-03:00");
    const winEnd = new Date(cfg.windowEnd + "T23:59:59-03:00");
    const excl = new Set(cfg.excludedDates || []);
    const active = new Set(cfg.activeDayIndices || [5, 6, 7]);
    const todayBrt = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
    const start = new Date(todayBrt.getFullYear(), todayBrt.getMonth(), todayBrt.getDate(), 12, 0, 0);
    const scanStart = start < winStart ? new Date(cfg.windowStart + "T12:00:00-03:00") : start;
    const out = [];
    for (let i = 0; i < daysAhead; i++) {
      const d = new Date(scanStart.getTime() + i * 86400000);
      if (d > winEnd) break;
      const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      if (excl.has(iso)) continue;
      const diff = Math.round((d.getTime() - anchor.getTime()) / 86400000);
      const mod = ((diff % cfg.cycleLengthDays) + cfg.cycleLengthDays) % cfg.cycleLengthDays;
      if (active.has(mod)) {
        const wd = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "America/Sao_Paulo" }).format(d);
        const br = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
        out.push({ iso, br, wd, fLabel: "F" + (mod - 3), monthKey: br.slice(3), slots: cfg.slotsBrt });
      }
    }
    return out;
  }

  function renderAgenda() {
    const cfg = STATE.availabilitySchedule;
    if (!cfg) return;
    if ($("regraPresencialAgenda")) $("regraPresencialAgenda").outerHTML = presencialBox().replace("id=\"regraPresencial\"", "id=\"regraPresencialAgenda\"");
    const days14 = computeAgendaDays(cfg, 14);
    const days30 = computeAgendaDays(cfg, 30);
    const daysSem = computeAgendaDays(cfg, 185);
    const nextDay = days30[0];
    $("agKpis").innerHTML = [
      ["Próximo dia livre", nextDay ? nextDay.br : "Sem datas", nextDay ? nextDay.wd + " · " + nextDay.fLabel + " · 4 horários" : "Fora da janela"],
      ["Horários (14 dias)", String(days14.length * cfg.slotsBrt.length), days14.length + " dias úteis de atendimento"],
      ["Horários (30 dias)", String(days30.length * cfg.slotsBrt.length), days30.length + " dias úteis de atendimento"],
      ["Jan–Jun 2027", String(daysSem.length * cfg.slotsBrt.length), daysSem.length + " dias · eventos no Calendar"],
    ].map(([l, v, s]) => '<div class="kpi" style="padding:11px 13px"><div class="kpi-label">' + esc(l) + '</div><div class="kpi-val" style="font-size:1.25rem">' + esc(v) + '</div><div class="kpi-sub">' + esc(s) + '</div></div>').join("");

    if (agMode === "sem") {
      const byMonth = {};
      for (const d of daysSem) { byMonth[d.monthKey] = byMonth[d.monthKey] || []; byMonth[d.monthKey].push(d); }
      $("agGrid").innerHTML = Object.entries(byMonth).map(([mk, arr]) =>
        '<article class="ag-day"><div><div class="row-top"><strong>' + esc(mk) + '</strong><span class="badge b-live">' + (arr.length * cfg.slotsBrt.length) + ' horários</span></div>' +
        '<div style="font-size:.82rem;color:var(--mut);margin-top:6px">' + arr.length + ' dias de atendimento (' + arr.map((x) => x.br.slice(0, 5)).join(", ") + ')</div></div></article>'
      ).join("");
      return;
    }

    const list = agMode === "14" ? days14 : days30;
    $("agGrid").innerHTML = list.map((d, idx) => {
      const msg = "Tenho disponibilidade em " + d.br + " (" + d.wd + ") nos horários de Brasília: " + d.slots.join(", ") + " (reunião de 1h). Qual horário fica melhor para conversarmos?";
      return '<article class="ag-day' + (idx === 0 ? " next" : "") + '"><div>' +
        '<div class="row-top"><strong>' + esc(d.br) + ' · ' + esc(d.wd) + '</strong><span class="badge ' + (idx === 0 ? "b-live" : "b-info") + '">' + (idx === 0 ? "PRÓXIMO · " : "") + esc(d.fLabel) + '</span></div>' +
        '<div class="ag-slots" style="margin-top:8px">' + d.slots.map((s) => '<span class="slot-pill">' + esc(s) + ' BRT</span>').join("") + '</div></div>' +
        '<button class="btn btn-sm" type="button" data-copy-slot="' + esc(msg) + '" data-track="agenda_copy">Copiar horários do dia</button></article>';
    }).join("");
  }

  function renderTimeline() {
    const items = STATE.timeline[tlMode] || [];
    $("tlList").innerHTML = items.map((it) => {
      const cls = it.status === "done" ? "b-live" : it.status === "now" ? "b-gold" : "b-info";
      const lbl = it.status === "done" ? "Concluído" : it.status === "now" ? "Em andamento" : "Previsto";
      return "<div class=\"tl-item\"><div class=\"tl-date\">" + esc(it.date) + "</div><div>" +
        "<div class=\"row-top\"><strong style=\"font-size:.92rem\">" + esc(it.title) + "</strong><span class=\"badge " + cls + "\">" + lbl + "</span></div>" +
        "<p style=\"font-size:.83rem;color:var(--mut);margin-top:4px\">" + esc(it.detail) + "</p></div></div>";
    }).join("");
  }

  let kzExtra = [];
  let kzExtraName = "";
  const kzNorm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const kzCityKey = (c) => String(c.city || "Não informada").replace(/\s*\/\s*/g, "/").trim();

  function kzNormalizeExtra(x, i) {
    const c = Object.assign({}, x);
    c.name = c.name || c.nome || c.empresa || c.company || "Empresa sem nome";
    c.city = c.city || c.cidade || [c.municipio, c.uf].filter(Boolean).join("/") || "";
    c.sector = c.sector || c.nicho || c.segmento || c.niche || c.ramo || "";
    if (!c.id) c.id = c.slug || ("base-" + kzNorm(c.name + "-" + c.city).replace(/[^a-z0-9]+/g, "-").slice(0, 80) + "-" + i);
    c.note = c.note || c.observacao || c.notes || "";
    c.stage = c.stage || (c.veredito === "nao_conforme" ? "evitada" : "pre_filtro");
    c.priority = c.priority || c.prioridade || "baixa";
    c.source = c.source || c.fonte || "";
    c.status_proposta = c.status_proposta || "nao_enviada";
    c.recomendacao = c.recomendacao || "";
    c.siteUrl = c.siteUrl || c.site_previa || null;
    c.cockpitUrl = c.cockpitUrl || c.cockpit_previa || null;
    c.analiseUrl = c.analiseUrl || c.analise_previa || null;
    c.whatsapp_link = c.whatsapp_link || null;
    c._kzBase = kzExtraName;
    return c;
  }

  function kzMergeExtra() {
    if (!STATE || !Array.isArray(STATE.companies) || !kzExtra.length) return 0;
    const ids = new Set(STATE.companies.map((c) => String(c.id)));
    let added = 0;
    kzExtra.forEach((c) => {
      if (ids.has(String(c.id))) return;
      ids.add(String(c.id));
      STATE.companies.push(Object.assign({}, c));
      added += 1;
    });
    return added;
  }

  async function fetchExtraBase() {
    const files = ["data/base-obra-maringa.json", "data/base-ampliada-7200.json", "data/base-ampliada-8100.json"];
    const ts = Date.now();
    const parts = await Promise.all(files.map(async (f) => {
      const res = await fetch(f + "?t=" + ts, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status + " (" + f + ")");
      const j = await res.json();
      const arr = Array.isArray(j) ? j : (j && Array.isArray(j.companies) ? j.companies : (j && Array.isArray(j.empresas) ? j.empresas : null));
      if (!arr) throw new Error("Formato inválido (" + f + ")");
      return arr;
    }));
    return parts.reduce((acc, arr) => acc.concat(arr), []);
  }

  function showExtraWarning(failed) {
    const w = $("extraDataWarning");
    if (!w) return;
    w.hidden = !failed;
    w.textContent = !failed ? "" : (kzExtra.length
      ? "Não foi possível atualizar a base ampliada. Exibindo a última cópia carregada; nova tentativa em 60s."
      : "Não foi possível carregar a base ampliada. Exibindo somente a base principal; nova tentativa em 60s.");
  }

  let loadChain = Promise.resolve();
  async function loadState(manual = false) {
    const run = loadChain.then(() => loadCombinedState(manual));
    loadChain = run.catch(() => {});
    return run;
  }

  let rrData = null;
  async function rrLoad() {
    try {
      const res = await fetch("data/recebiveis-retornos.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const d = await res.json();
      if (!d || typeof d.atualizacoes !== "object" || !d.atualizacoes || !Array.isArray(d.novas_empresas)) throw new Error("Formato inválido");
      rrData = d;
      rrWarning(false);
    } catch (err) {
      console.error("Recebíveis e retornos:", err);
      rrWarning(true);
    }
  }
  let rrFailed = false;
  function rrWarning(failed) {
    rrFailed = failed;
    const el = document.getElementById("rrWarning");
    if (el) el.hidden = !failed;
  }
  function rrApply(next) {
    if (!rrData) return;
    const clone = (v) => JSON.parse(JSON.stringify(v));
    const map = new Map(next.companies.map((c) => [String(c.id), c]));
    rrData.novas_empresas.forEach((c) => {
      if (!c || !c.id || map.has(String(c.id))) return;
      const n = clone(c);
      next.companies.push(n);
      map.set(String(n.id), n);
    });
    Object.entries(rrData.atualizacoes).forEach(([id, patch]) => {
      const c = map.get(String(id));
      if (!c) return;
      const p = clone(patch);
      // Preserva um retorno mais recente gravado posteriormente na base principal.
      if (p.retorno_cliente === true && c.retorno_cliente === true && c.retorno_em && Date.parse(c.retorno_em) > Date.parse(p.retorno_em)) {
        const hist = Array.isArray(p.retornos) ? p.retornos.slice() : [];
        const later = Array.isArray(c.retornos) ? c.retornos : [];
        later.concat([{ em: c.retorno_em, resumo: c.retorno_resumo }]).forEach((r) => {
          if (r && r.resumo && !hist.some((h) => h.em === r.em && h.resumo === r.resumo)) hist.push(r);
        });
        ["retorno_cliente", "retorno_em", "retorno_resumo", "proxima_acao", "atualizado_em"].forEach((k) => { delete p[k]; });
        p.retornos = hist;
      }
      Object.assign(c, p);
    });
    (rrData.timeline_atualizacoes || []).forEach((u) => {
      const item = next.timeline && Array.isArray(next.timeline[u.grupo]) ? next.timeline[u.grupo].find((x) => x && x.title === u.titulo_original) : null;
      if (item) { item.title = u.title; item.detail = u.detail; }
    });
  }
  function rrMoney(v) { return "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function rrDate(d) { return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d.split("-").reverse().join("/") : "data a definir"; }
  function rrPending(c) {
    return c && Array.isArray(c.recebimentos) ? c.recebimentos.filter((p) => p && p.pagamento_status === "a_receber" && p.pagamento_pendente === true && p.pago !== true && typeof p.valor === "number") : [];
  }
  function rrSum(list) { return list.reduce((a, p) => a + p.valor, 0); }
  function rrCard(c) {
    const list = rrPending(c);
    if (!list.length) return "";
    return '<div class="ret-box" data-rr-card="' + esc(c.id) + '" style="margin-top:8px;border:1px solid var(--gold,#E8BA55);padding:10px;border-radius:10px">' +
      '<div class="ret-h">Fechado · a receber</div>' +
      list.map((p) => '<p class="ret-t">' + esc(p.descricao) + ': <b>' + esc(rrMoney(p.valor)) + '</b> a receber em <b>' + esc(rrDate(p.vencimento)) + '</b></p>').join("") +
      (list.length > 1 ? '<p class="ret-n"><b>Total a receber: ' + esc(rrMoney(rrSum(list))) + '</b></p>' : '') + '</div>';
  }
  function rrPanel() {
    const items = [];
    STATE.companies.forEach((c) => rrPending(c).forEach((p) => items.push({ c, p })));
    items.sort((a, b) => String(a.p.vencimento).localeCompare(String(b.p.vencimento)));
    const warn = '<p id="rrWarning" role="alert" class="mrr-avg-note mrr-avg-warn"' + (rrFailed ? '' : ' hidden') + '>Não foi possível atualizar os recebíveis e retornos. ' + (rrData ? 'Exibindo a última cópia carregada.' : 'Os valores podem estar incompletos.') + ' Nova tentativa automática.</p>';
    if (!items.length) return warn;
    const rows = items.map(({ c, p }) => '<tr><td data-l="Cliente">' + esc(c.name) + '</td><td data-l="Serviço">' + esc(p.descricao) + '</td><td data-l="Status">Fechado · a receber</td><td data-l="Vencimento">' + esc(rrDate(p.vencimento)) + '</td><td class="num" data-l="Valor">' + esc(rrMoney(p.valor)) + '</td></tr>').join("");
    return warn + '<div id="rrPanel" style="margin:16px 0;padding:14px;border:1px solid var(--gold,#E8BA55);border-radius:12px">' +
      '<div class="sec-head"><div><h3 id="rrTitle" style="margin:0">Valores a receber</h3></div><strong id="rrTotal" style="font-size:1.35rem;color:var(--gold,#E8BA55)">' + esc(rrMoney(rrSum(items.map((x) => x.p)))) + '</strong></div>' +
      '<p class="mrr-avg-note">Contratos fechados. Estes valores ainda não foram recebidos.</p>' +
      '<div class="mrr-tw"><table class="mrr-tbl" aria-labelledby="rrTitle"><thead><tr><th>Cliente</th><th>Serviço</th><th>Status</th><th>Vencimento</th><th>Valor</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  async function loadCombinedState(manual = false) {
    try {
      const extraPromise = fetchExtraBase().then((arr) => ({ arr }), (err) => ({ err }));
      const rrPromise = rrLoad();
      const res = await fetch("data/propus-state.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const next = await res.json();
      if (!next || !Array.isArray(next.companies)) throw new Error("Lista de empresas inválida");
      const extra = await extraPromise;
      if (!extra.err) {
        kzExtraName = "data/base-obra-maringa.json + data/base-ampliada-7200.json + data/base-ampliada-8100.json";
        kzExtra = extra.arr.filter((x) => x && typeof x === "object" && !Array.isArray(x)).map(kzNormalizeExtra);
      }
      const seen = new Set();
      next.companies = next.companies.filter((c) => {
        if (!c || typeof c !== "object") return false;
        const id = String(c.id);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      // O registro principal prevalece quando o mesmo id existe nas duas bases.
      await rrPromise;
      STATE = next;
      kzMergeExtra();
      rrApply(STATE);
      kzFillFilters();
      $("errBanner").style.display = "none";
      $("syncDot").classList.remove("err");
      showExtraWarning(Boolean(extra.err));
      countdown = (STATE.meta && STATE.meta.refreshIntervalSeconds) || 60;
      renderDecisions(); renderFocus(); renderAgenda(); renderSimulator(); renderCreditAndFunnel(); renderProposalFunnel(); renderPipeline(); renderTimeline(); renderClients(); renderFila(); renderExecPanel();
      const nowStr = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "medium" }).format(new Date());
      $("lastSyncFt").textContent = "Última leitura JSON: " + nowStr + " BRT";
      const fonte = $("fonteBadge");
      if (fonte && STATE.companies) fonte.textContent = "FONTE REAL · " + STATE.companies.length.toLocaleString("pt-BR") + " EMPRESAS";
      const gerado = $("dadosGerados");
      if (gerado && STATE.meta && (STATE.meta.updatedAt || STATE.meta.generatedAt)) {
        const dates = [STATE.meta.updatedAt, STATE.meta.generatedAt].map((v) => v ? new Date(v).getTime() : NaN).filter((v) => !Number.isNaN(v));
        const g = dates.length ? new Date(Math.max.apply(null, dates)) : null;
        gerado.textContent = !g ? "" : "Base atualizada em " + new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(g).replace(",", "") + " BRT";
      }
      if (manual) showToast(extra.err ? "Base principal atualizada; base ampliada indisponível." : "Dados atualizados em tempo real!");
    } catch (err) {
      $("syncDot").classList.add("err");
      $("errBanner").style.display = "block";
      $("errBanner").textContent = "Não foi possível ler data/propus-state.json agora (" + err.message + "). Tentando novamente em 60s.";
    }
  }

  $("decList").addEventListener("click", (e) => {
    const copyBtn = e.target.closest("[data-copy-dec]");
    if (copyBtn) {
      const d = STATE.decisions.find((x) => x.id === copyBtn.dataset.copyDec);
      if (d) copyText(d.copyCommand, "Decisão #" + d.rank + " copiada!");
      return;
    }
    const togBtn = e.target.closest("[data-toggle-dec]");
    if (togBtn) {
      const id = togBtn.dataset.toggleDec;
      if (decidedSet.has(id)) decidedSet.delete(id); else decidedSet.add(id);
      localStorage.setItem(decidedKey, JSON.stringify([...decidedSet]));
      renderDecisions();
    }
  });
  $("simOptions").addEventListener("change", (e) => {
    if (e.target.type !== "checkbox") return;
    if (e.target.checked) simSelected.add(e.target.value); else simSelected.delete(e.target.value);
    renderSimulator();
  });
  $("btnCopySim").addEventListener("click", () => copyText($("btnCopySim").dataset.cmd || "", "Plano de execução copiado!"));
  $("stageChips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-stage]");
    if (!chip) return;
    activeStage = chip.dataset.stage; renderPipeline();
  });
  $("statusChips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-status]");
    if (!chip) return;
    activeStatus = chip.dataset.status; renderPipeline();
  });

  $("pipeGrid").addEventListener("click", (e) => {
    const cp = e.target.closest("[data-copy-msg]");
    if (cp) {
      const c = STATE.companies.find((x) => x.id === cp.dataset.copyMsg);
      if (c) copyText(c.mensagem_abordagem, "Mensagem de " + c.name.split(" · ")[0] + " copiada!");
      return;
    }
    const lb = e.target.closest("[data-lancado]");
    if (lb) {
      MARKS[lb.dataset.lancado] = { status_proposta: "enviada", lancado_em: new Date().toISOString() };
      saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); renderReceita(); showToast("Marcado como lançado neste aparelho.");
      return;
    }
    const ub = e.target.closest("[data-desfazer]");
    if (ub) {
      delete MARKS[ub.dataset.desfazer];
      saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); showToast("Marcação desfeita neste aparelho.");
    }
  });
  $("btnExportMarks").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ tipo: "propus_cockpit_lancados", versao: 1, exportado_em: new Date().toISOString(), marcacoes: MARKS }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "propus-marcacoes-lancado.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $("btnImportMarks").addEventListener("click", () => $("importMarksFile").click());
  $("importMarksFile").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const m = data && data.marcacoes && typeof data.marcacoes === "object" ? data.marcacoes : null;
      if (!m) throw new Error("formato");
      const ids = new Set(STATE.companies.map((c) => c.id));
      let n = 0;
      Object.keys(m).forEach((id) => {
        const v = m[id];
        if (ids.has(id) && v && ["enviada", "fechada", "nao_enviada"].includes(v.status_proposta)) { MARKS[id] = { status_proposta: v.status_proposta, lancado_em: v.lancado_em || null }; n++; }
      });
      saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); showToast(n + " marcação(ões) importada(s) neste aparelho.");
    } catch (err) { showToast("Arquivo de marcações inválido."); }
    e.target.value = "";
  });
  $("pipeSearch").addEventListener("input", () => renderPipeline());
  $("onlyCockpit").addEventListener("change", () => renderPipeline());
  $("tab7").addEventListener("click", () => { tlMode = "days7"; $("tab7").setAttribute("aria-selected","true"); $("tab30").setAttribute("aria-selected","false"); renderTimeline(); });
  $("tab30").addEventListener("click", () => { tlMode = "days30"; $("tab30").setAttribute("aria-selected","true"); $("tab7").setAttribute("aria-selected","false"); renderTimeline(); });
  
  $("agGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy-slot]");
    if (b) copyText(b.getAttribute("data-copy-slot"), "Horários copiados para colar ao cliente!");
  });
  function setAgTab(mode, btnId) {
    agMode = mode;
    ["agTab14", "agTab30", "agTabSem"].forEach((id) => $(id).setAttribute("aria-selected", id === btnId ? "true" : "false"));
    renderAgenda();
  }
  $("agTab14").addEventListener("click", () => setAgTab("14", "agTab14"));
  $("agTab30").addEventListener("click", () => setAgTab("30", "agTab30"));
  $("agTabSem").addEventListener("click", () => setAgTab("sem", "agTabSem"));

  window.addEventListener("storage", (e) => {
    if (e.key !== MARKS_KEY || !STATE) return;
    try { MARKS = JSON.parse(e.newValue || "{}") || {}; } catch (err) { MARKS = {}; }
    renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel();
  });
  $("btnRefresh").addEventListener("click", () => loadState(true));
  $("btnTerms").addEventListener("click", () => $("termsDlg").showModal());
  $("btnCloseTerms").addEventListener("click", () => $("termsDlg").close());
  updateClock();
  setInterval(() => {
    updateClock(); countdown--;
    if (STATE && window.__mrr && window.__mrr.meta6m) {
      const dayNow = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      const part = (k) => (dayNow.find((p) => p.type === k) || {}).value;
      if (part("year") + "-" + part("month") + "-" + part("day") !== window.__mrr.meta6m.hoje) renderReceita();
    }
    if (countdown <= 0) { countdown = 60; loadState(false); }
    $("refreshLabel").textContent = "JSON · " + countdown + "s";
  }, 1000);
  loadState(false);
  let lastResumeLoad = Date.now();
  function resumeLiveData() {
    if (document.visibilityState === "hidden" || Date.now() - lastResumeLoad < 60000) return;
    lastResumeLoad = Date.now();
    loadState(false);
  }
  document.addEventListener("visibilitychange", resumeLiveData);
  window.addEventListener("pageshow", (e) => { if (e.persisted) resumeLiveData(); });

  // ===== v1.4: ordem de entrega, Todos os clientes e Fila de prioridade =====
  let clientsStatus = "all";
  function ensureOrder() {
    const cs = STATE.companies;
    let max = cs.reduce((m, c) => Math.max(m, Number(c.ordem_entrega) || 0), 0);
    cs.forEach((c) => { if (!c.ordem_entrega) { max += 1; c.ordem_entrega = max; c._ordemAuto = true; } });
  }
  let clientsFromCard = false;
  function recencyMs(c) {
    const vals = [c.atualizado_em, c.data_entrega].map((v) => {
      if (!v) return NaN;
      const t = Date.parse(String(v));
      return Number.isNaN(t) ? NaN : t;
    }).filter((t) => !Number.isNaN(t));
    return vals.length ? Math.max.apply(null, vals) : 0;
  }
  function orderedCompanies() {
    const rows = STATE.companies.slice();
    // Mais recentes primeiro em qualquer abertura da tabela, para as empresas novas não ficarem no fim da lista.
    return rows.sort((a, b) => (recencyMs(b) - recencyMs(a)) || ((Number(b.ordem_entrega) || 0) - (Number(a.ordem_entrega) || 0)));
  }
  function fmtEntrega(c) {
    if (!c.data_entrega) return c._ordemAuto ? "Nova · data a registrar" : "Ainda não entregue";
    const s = String(c.data_entrega);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
    if (!m) return esc(s);
    return m[3] + "/" + m[2] + "/" + m[1] + (m[4] ? " " + m[4] + "h" + m[5] : "") + (c.data_entrega_aproximada ? "<span class=\"approx\">data aproximada</span>" : "");
  }
  function entregasHtml(c) {
    const list = Array.isArray(c.entregas) ? c.entregas : [];
    if (!list.length) return "<span style=\"color:var(--dim)\">" + (c.stage === "evitada" ? "Evitada · sem entrega" : "Sem prévia publicada") + "</span>";
    return "<div class=\"cl-links\">" + list.map((e) => e.url ? "<a class=\"btn btn-sm\" href=\"" + esc(e.url) + "\" target=\"_blank\" rel=\"noopener\">" + esc(e.tipo) + "</a>" : "<span class=\"btn btn-sm\" style=\"cursor:default;opacity:.85\" title=\"Arquivo guardado na pasta interna da Propus\">" + esc(e.tipo) + "</span>").join("") + "</div>";
  }

  // ===== v1.6: veredito =====
  const VERD_LABELS = { site_vale: "Site vale", cockpit_vale: "Cockpit vale", site_e_cockpit: "Site e cockpit", nao_conforme: "Não conforme" };
  function verdictOf(c) {
    if (c.veredito && VERD_LABELS[c.veredito]) return c.veredito;
    if (c.stage === "evitada") return "nao_conforme";
    return c.recomendacao === "cockpit" ? "cockpit_vale" : c.recomendacao === "site+cockpit" ? "site_e_cockpit" : "site_vale";
  }
  function verdictMotivo(c) { return c.veredito_motivo || (verdictOf(c) === "nao_conforme" ? "Motivo não registrado" : ""); }
  function verdictHtml(c) {
    const v = verdictOf(c);
    const mot = v === "nao_conforme" ? "<span class=\"vd-motivo\">" + esc(verdictMotivo(c)) + "</span>" : "";
    return "<span class=\"vd vd-" + v + "\">" + esc(VERD_LABELS[v]) + "</span>" + mot;
  }
  function renderClients() {
    ensureOrder();
    const all = orderedCompanies();
    $("clientsCount").textContent = all.length + " empresas";
    const stOrder = ["all", "nao_enviada", "enviada", "fechada"];
    $("clientsStatus").innerHTML = stOrder.map((s) => {
      const count = s === "all" ? all.length : all.filter((c) => statusOf(c) === s).length;
      return "<button class=\"chip" + (clientsStatus === s ? " active" : "") + "\" type=\"button\" data-clstatus=\"" + s + "\" aria-pressed=\"" + (clientsStatus === s) + "\">" + STATUS_LABELS[s] + " (" + count + ")</button>";
    }).join("");
    const q = $("clientsSearch").value.trim().toLowerCase();
    const rows = all.filter((c) => {
      if (clientsStatus !== "all" && statusOf(c) !== clientsStatus) return false;
      if (!kindMatch(c, clientsKind)) return false;
      if (q && !(String(c.ordem_entrega) === q || (c.name + " " + c.city + " " + c.sector).toLowerCase().includes(q))) return false;
      return true;
    });
    if (clientsKind !== "all") $("clientsStatus").insertAdjacentHTML("beforeend", "<button class=\"chip active\" type=\"button\" data-kind-clear aria-pressed=\"true\" title=\"Remover este filtro\">" + esc(KIND_LABELS[clientsKind]) + " (" + rows.length + ") ×</button>");
    $("clientsBody").innerHTML = rows.length ? rows.map((c) =>
      "<tr><td class=\"cl-num\" data-l=\"Nº\">" + esc(c.ordem_entrega) + "</td>" +
      "<td><button class=\"cl-name\" type=\"button\" data-goto=\"" + esc(c.id) + "\">" + esc(c.name) + "</button><span class=\"cl-city\">" + esc(c.city) + "</span></td>" +
      "<td data-l=\"Entrega\">" + fmtEntrega(c) + "</td>" +
      "<td data-l=\"Entregue\">" + entregasHtml(c) + "</td>" +
      "<td data-l=\"Proposta\"><span class=\"badge st-" + statusOf(c) + "\">" + esc(STATUS_LABELS[statusOf(c)]) + "</span></td>" +
      "<td data-l=\"Veredito\">" + verdictHtml(c) + "</td></tr>"
    ).join("") : "<tr><td colspan=\"6\" style=\"text-align:center;color:var(--mut)\">Nenhuma empresa encontrada com esse filtro.</td></tr>";
  }
  function gotoCompany(id) {
    const dlg = $("clientsDlg");
    if (dlg.open) dlg.close();
    retFilter = "all"; renderRetChips();
    activeStage = "all"; activeStatus = "all"; $("pipeSearch").value = ""; $("onlyCockpit").checked = false;
    Object.keys(kzF).forEach((k) => { kzF[k] = ""; }); ["kzCity","kzSector","kzVerdict","kzPrio","kzProd","kzStat"].forEach((s) => { if ($(s)) $(s).value = ""; });
    kzPipePage = 1;
    renderPipeline();
    if (!document.getElementById("co-" + id) && window.__kzPipeOrder) { const ix = window.__kzPipeOrder.indexOf(String(id)); if (ix >= 0) { kzPipePage = Math.floor(ix / KZ_PAGE) + 1; renderPipeline(); } }
    const card = document.getElementById("co-" + id);
    if (!card) return;
    document.querySelectorAll(".co-card.hl").forEach((el) => el.classList.remove("hl"));
    card.classList.add("hl");
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.setAttribute("tabindex", "-1");
    card.focus({ preventScroll: true });
  }

  // Fila de prioridade
  const ENVIO_INICIO = "2027-01-05";
  const ESCALA_ANCORA = "2027-01-03"; // primeiro D da turma A
  const FERIADOS_ENVIO = new Set(["2026-12-25", "2027-01-01"]);
  const HORARIOS_N = ["09h00", "09h30", "10h30", "11h00"];
  const HORARIOS_F = ["09h00", "10h30", "14h30", "16h00"];
  function shiftOf(iso) {
    const d = new Date(iso + "T12:00:00-03:00");
    const a = new Date(ESCALA_ANCORA + "T12:00:00-03:00");
    const diff = Math.round((d - a) / 86400000);
    const mod = ((diff % 8) + 8) % 8;
    return mod < 2 ? "D" : mod < 4 ? "N" : "F";
  }
  function sendDays(maxDays) {
    const out = [];
    let d = new Date(ENVIO_INICIO + "T12:00:00-03:00");
    for (let i = 0; i < 180 && out.length < maxDays; i++) {
      const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const wd = d.getDay();
      const shift = shiftOf(iso);
      if (wd !== 0 && wd !== 6 && !FERIADOS_ENVIO.has(iso) && shift !== "D") {
        const horarios = shift === "N" ? HORARIOS_N : HORARIOS_F;
        const label = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "America/Sao_Paulo" }).format(d) + " " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
        out.push({ iso, label, shift, horarios });
      }
      d = new Date(d.getTime() + 86400000);
    }
    return out;
  }
  function needScore(c) {
    const m = String(c.mensagem_abordagem || "").toLowerCase();
    if (/fora do ar|não encontrado|erro de dns|erro 530|não abre|página de erro|em breve novo site|não tem site|não tinha site|não possui site/.test(m)) return [40, "site fora do ar ou inexistente"];
    if (/404|lorem|texto-modelo|adicione o texto|mysite|zerados|\+ 0 anos|código|-->|cuboguia/.test(m)) return [30, "falhas graves visíveis no site"];
    return [20, "falha verificada no site"];
  }
  function potentialScore(c) {
    const f = String(c.faixa_faturamento || "").toLowerCase();
    let p = 5, label = "faturamento não verificado";
    if (f && f !== "não verificado") {
      if (/acima de r\$ 71|420–580|18–28/.test(f)) { p = 25; label = "faturamento acima de R$ 10 mi"; }
      else if (/1,2–3,0|1,44|1,2–2,8|~r\$ 2,3|0,96–1,8/.test(f)) { p = 15; label = "faturamento estimado entre R$ 1 mi e R$ 10 mi"; }
      else { p = 10; label = "faturamento estimado até R$ 1 mi"; }
    }
    const ck = c.recomendacao === "cockpit" || c.recomendacao === "site+cockpit";
    return [p + (ck ? 10 : 0), label + (ck ? " · recomendação com cockpit" : "")];
  }
  function priorityScore(c) {
    const [n, nl] = needScore(c);
    const [p, pl] = potentialScore(c);
    const ready = 15;
    return { score: n + p + ready, why: "Nota " + (n + p + ready) + ": " + nl + " (" + n + ") + " + pl + " (" + p + ") + pronta para envio (" + ready + ")" };
  }
  function hasPreview(c) {
    return !!(c.siteUrl || c.cockpitUrl || (Array.isArray(c.entregas) && c.entregas.length));
  }
// ===== v1.7: agenda de envios 12 manhã + 12 tarde (24/dia) e atendimento presencial 2 + 2 =====
  const FILA16_PREPARADA = ["cotracarg", "freitas", "peixaria-aroldo", "alberton-usinagem", "atriumetal", "canal-sueste", "metal-martins", "clinica-ceipe", "automacao-joinville", "hj-metalurgica", "lopes-adao-aduaneira", "fortunato-estruturas", "perfecton-usinagem", "nf-caldeiraria", "navetec-maritima", "vrm-ferramentaria"];
  const TURNO_NOME = ["D1", "D2", "N1", "N2", "F1", "F2", "F3", "F4"];
  const MANHA_PADRAO = ["09h00", "09h10", "09h20", "09h30", "09h40", "09h50", "10h00", "10h10", "10h20", "10h30", "10h40", "10h50"];
  const MANHA_REUNIAO = ["09h00", "09h10", "09h20", "09h30", "09h40", "09h50", "10h10", "10h20", "10h30", "10h40", "10h50", "11h00"];
  const TARDE_PADRAO = ["13h30", "13h50", "14h10", "14h30", "14h50", "15h10", "15h30", "15h50", "16h10", "16h30", "16h50", "17h10"];
  function turnoIdx(iso) {
    const d = new Date(iso + "T12:00:00-03:00");
    const a = new Date(ESCALA_ANCORA + "T12:00:00-03:00");
    const diff = Math.round((d - a) / 86400000);
    return ((diff % 8) + 8) % 8;
  }
  function waOk(c) { return !!(c.whatsapp_link && /^https?:\/\/(wa\.me\/|api\.whatsapp\.com\/send\/?\?phone=)\d{10,}/.test(c.whatsapp_link)); }
  function canalDe(c) { const w = waOk(c), e = !!emailOf(c); return w && e ? "ambos" : w ? "wa" : e ? "em" : null; }
  function sendDays24(maxDays) {
    const out = [];
    let d = new Date(ENVIO_INICIO + "T12:00:00-03:00");
    for (let i = 0; i < 400 && out.length < maxDays; i++) {
      const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const wd = d.getDay();
      const ti = turnoIdx(iso);
      if (wd !== 0 && wd !== 6 && !FERIADOS_ENVIO.has(iso) && ti >= 2) {
        const reuniao = ti >= 5;
        const label = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "America/Sao_Paulo" }).format(d) + " " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
        out.push({ iso, label, turno: TURNO_NOME[ti], shift: ti < 4 ? "N" : "F", reuniao, manha: reuniao ? MANHA_REUNIAO : MANHA_PADRAO, tarde: TARDE_PADRAO });
      }
      d = new Date(d.getTime() + 86400000);
    }
    return out;
  }
  function potencialTier(c) {
    const ck = c.veredito === "site_e_cockpit" || c.veredito === "cockpit_vale" || c.recomendacao === "site+cockpit" || c.recomendacao === "cockpit";
    const pr = c.priority === "alta" ? 0 : c.priority === "media" ? 1 : 2;
    return (ck ? 0 : 3) + pr;
  }
  function agendaCandidates() {
    ensureOrder();
    const ok = (c) => c.stage !== "evitada" && c.veredito !== "nao_conforme" && !["enviada", "fechada"].includes(c.status_proposta) && !!canalDe(c);
    const byId = new Map(STATE.companies.map((c) => [c.id, c]));
    const used = new Set();
    const g1 = [];
    FILA16_PREPARADA.forEach((id) => { const c = byId.get(id); if (c && ok(c)) { g1.push(c); used.add(id); } });
    const prepStages = ["previa_pronta", "cockpit_pronto", "rascunho_pronto"];
    const ord = (a, b) => (Number(a.ordem_entrega) || 9999) - (Number(b.ordem_entrega) || 9999) || String(a.name).localeCompare(String(b.name), "pt-BR");
    const g2 = STATE.companies.filter((c) => ok(c) && !used.has(c.id) && prepStages.includes(c.stage))
      .sort((a, b) => potencialTier(a) - potencialTier(b) || ord(a, b));
    g2.forEach((c) => used.add(c.id));
    const g3 = STATE.companies.filter((c) => ok(c) && !used.has(c.id))
      .sort((a, b) => potencialTier(a) - potencialTier(b) || ord(a, b));
    return g1.map((c) => ({ c, grupo: 1 })).concat(g2.map((c) => ({ c, grupo: 2 })), g3.map((c) => ({ c, grupo: 3 })));
  }
  // Anti-spam sem mudar a ordem de prioridade: dentro de cada bloco de 12, quem tem os dois canais
  // recebe como sugestão o canal oposto ao do envio anterior, intercalando e-mail e WhatsApp.
  function arrangeBlock(block) {
    let prev = null;
    block.forEach((x) => {
      const k = canalDe(x.c);
      if (k === "em") x.sugerido = "E-mail";
      else if (k === "wa") x.sugerido = "WhatsApp";
      else x.sugerido = prev === null ? "WhatsApp" : prev === "E-mail" ? "WhatsApp" : "E-mail";
      prev = x.sugerido;
    });
    return block;
  }
  function buildAgendaEnvios() {
    const list = agendaCandidates();
    const blocks = [];
    for (let i = 0; i < list.length; i += 12) blocks.push(list.slice(i, i + 12));
    const days = sendDays24(Math.ceil(blocks.length / 2) + 2);
    const arranged = blocks.map((b) => arrangeBlock(b));
    let pos = 0;
    const plan = [];
    arranged.forEach((blk, bi) => {
      const day = days[Math.floor(bi / 2)];
      const periodo = bi % 2 === 0 ? "manha" : "tarde";
      const horas = periodo === "manha" ? day.manha : day.tarde;
      const items = blk.map((x, k) => { pos += 1; return { ...x, pos, hora: horas[k], day, periodo }; });
      plan.push({ day, periodo, items });
    });
    return { list, plan, days };
  }
  function canalLabel(x) {
    const k = canalDe(x.c);
    if (k === "ambos") return "WhatsApp ou E-mail";
    return k === "wa" ? "WhatsApp" : "E-mail";
  }
  function agendaActions(c) {
    const launched = statusOf(c) === "enviada";
    const localMark = MARKS[c.id] && launched;
    const msgOk = c.mensagem_abordagem && c.mensagem_abordagem !== "pendente";
    return (waOk(c) ? "<a class=\"btn btn-sm\" href=\"" + esc(c.whatsapp_link) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_empresa\">WhatsApp</a>" : "") +
      emailBtn(c) +
      (contactSiteUrl(c) ? "<a class=\"btn btn-sm\" href=\"" + esc(contactSiteUrl(c)) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"site_contato_empresa\">Site para contato</a>" : "") +
      (msgOk ? "<button class=\"btn btn-sm\" type=\"button\" data-copy-msg=\"" + esc(c.id) + "\">Copiar</button>" : "<button class=\"btn btn-sm\" type=\"button\" data-copy-contato=\"" + esc(c.id) + "\">Copiar</button>") +
      (launched
        ? "<span class=\"badge b-live\">Lançado</span>" + (localMark ? "<button class=\"btn btn-sm\" type=\"button\" data-desfazer=\"" + esc(c.id) + "\">Desfazer lançamento</button>" : "")
        : "<button class=\"btn btn-sm btn-lancado\" type=\"button\" data-lancado=\"" + esc(c.id) + "\">Marcar como lançado</button>");
  }
  function agendaRow(x) {
    const c = x.c;
    const canal = canalDe(c);
    const sug = canal === "ambos" ? "WhatsApp ou E-mail · sugerido agora: " + x.sugerido : canalLabel(x);
    const contato = [waOk(c) ? "WhatsApp " + (c.whatsapp || "") : "", emailOf(c) ? emailOf(c) : ""].filter(Boolean).join(" · ");
    return "<div class=\"fila-row ag-envio\"><div class=\"fila-pos\">" + x.pos + "</div><div><button class=\"fila-name\" type=\"button\" data-goto=\"" + esc(c.id) + "\">" + esc(c.name) + "</button>" +
      "<div class=\"fila-why\">" + esc(c.city || "") + (c.sector ? " · " + esc(c.sector) : "") + "</div>" +
      "<div class=\"canal-line\"><span class=\"badge " + (x.sugerido === "E-mail" ? "b-info" : "b-live") + "\">Canal: " + esc(sug) + "</span> <span class=\"src\">" + esc(contato) + "</span></div></div>" +
      "<div class=\"fila-when\">" + esc(x.hora) + "<br><span class=\"src\">" + (x.periodo === "manha" ? "Manhã" : "Tarde") + "</span></div>" +
      "<div class=\"fila-actions\">" + agendaActions(c) + "</div></div>";
  }
  const PRESENCIAL_TXT = "Atendimento presencial (quando o cliente quiser conversar pessoalmente): até 2 clientes pela manhã (08h30 e 10h00) e até 2 clientes à tarde (15h00 e 17h00), nas folgas 2, 3 e 4 da turma A. Horário de Brasília. Mesmos horários já reservados no Google Calendar até 30/06/2027.";
  function presencialBox() {
    return "<div class=\"presencial-box\" id=\"regraPresencial\"><span class=\"kicker\">Atendimento presencial · 2 pela manhã + 2 à tarde</span>" +
      "<p>" + esc(PRESENCIAL_TXT) + "</p>" +
      "<div class=\"ag-slots\"><span class=\"slot-pill\">Manhã · 08h30 BRT</span><span class=\"slot-pill\">Manhã · 10h00 BRT</span><span class=\"slot-pill\">Tarde · 15h00 BRT</span><span class=\"slot-pill\">Tarde · 17h00 BRT</span></div></div>";
  }
  function renderFila() {
    const { list, plan } = buildAgendaEnvios();
    const total = list.length;
    const nWa = list.filter((x) => canalDe(x.c) === "wa").length;
    const nEm = list.filter((x) => canalDe(x.c) === "em").length;
    const nBoth = list.filter((x) => canalDe(x.c) === "ambos").length;
    const dayIsos = [...new Set(plan.map((p) => p.day.iso))];
    const lastDay = plan.length ? plan[plan.length - 1].day : null;
    const firstDay = plan.length ? plan[0].day : null;
    $("filaNote").textContent = "Envios de proposta por WhatsApp ou e-mail comercial confirmado: 12 empresas pela manhã e 12 à tarde (24 por dia), a partir de terça, 05/01/2027. Só dias úteis (segunda a sexta), sem envio em turno de dia (D1 e D2); envios nos turnos de noite (N1 e N2) e nas folgas (F1 a F4), como o painel já fazia. Manhã a partir das 09h00 (1 a cada 10 min); tarde das 13h30 às 17h10 (1 a cada 20 min). Nas folgas F2, F3 e F4 os horários de envio desviam das reuniões presenciais (08h30, 10h00, 15h00 e 17h00). Horário de Brasília. Datas sugeridas; nada é enviado automaticamente.";
    $("filaIndicador").textContent = total + " empresas na agenda de envios · " + (nWa + nBoth) + " com WhatsApp verificado · " + (nEm + nBoth) + " com e-mail confirmado (" + nBoth + " com os dois) · " + dayIsos.length + " dias de envio, de " + (firstDay ? firstDay.label.slice(-10) : "—") + " a " + (lastDay ? lastDay.label.slice(-10) : "—");
    const first = plan.length ? plan[0].items[0] : null;
    $("enviePrimeiro").innerHTML = (first
      ? "<span class=\"kicker\">Envie primeiro</span><button class=\"fila-name\" type=\"button\" data-goto=\"" + esc(first.c.id) + "\" style=\"font-size:1.35rem\">" + esc(first.c.name) + "</button>" +
        "<div class=\"fila-when\">" + esc(first.day.label) + " · " + esc(first.hora) + " (turno " + esc(first.day.turno) + ") · Manhã</div>" +
        "<div class=\"fila-why\">Canal: " + esc(canalDe(first.c) === "ambos" ? "WhatsApp ou E-mail" : canalLabel(first)) + (first.c.proprietario_provavel && first.c.proprietario_provavel !== "não verificado" ? " · " + esc(first.c.proprietario_provavel) : "") + "</div>" +
        "<div class=\"fila-actions\" style=\"justify-content:flex-start;margin-top:8px\">" + agendaActions(first.c) + "</div>"
      : "<span class=\"kicker\">Envie primeiro</span><p>Nenhuma empresa pronta para envio agora.</p>") + presencialBox();
    let html = "";
    let curDay = null;
    let emailAcabouAvisado = false;
    plan.forEach((p) => {
      if (p.day.iso !== curDay) {
        if (curDay) html += "</section>";
        curDay = p.day.iso;
        const dayItems = plan.filter((q) => q.day.iso === curDay).flatMap((q) => q.items);
        html += "<section class=\"ag-dia\" aria-label=\"Envios de " + esc(p.day.label) + "\"><header class=\"ag-dia-head\"><h3>" + esc(p.day.label) + " · turno " + esc(p.day.turno) + "</h3><span class=\"badge b-gold\">" + dayItems.length + " envios no dia</span>" +
          (p.day.reuniao ? "<span class=\"badge b-info ag-reuniao\">Folga com reuniões presenciais reservadas: 08h30, 10h00, 15h00 e 17h00 (até 2 de manhã + 2 à tarde)</span>" : (p.day.turno === "F1" ? "<span class=\"badge b-warn\">F1 · folga de descanso</span>" : "")) + "</header>";
      }
      const w = p.items.filter((x) => x.sugerido === "WhatsApp").length;
      const e = p.items.filter((x) => x.sugerido === "E-mail").length;
      const ambos = p.items.filter((x) => canalDe(x.c) === "ambos").length;
      html += "<div class=\"ag-periodo\"><div class=\"ag-periodo-head\"><h4>" + (p.periodo === "manha" ? "Manhã" : "Tarde") + " · " + p.items.length + " empresa" + (p.items.length === 1 ? "" : "s") + "</h4>" +
        "<span class=\"badge b-live\">" + w + " por WhatsApp</span><span class=\"badge b-info\">" + e + " por e-mail</span>" + (ambos ? "<span class=\"badge b-mut\">" + ambos + " com os dois canais</span>" : "") + "</div>";
      if (!emailAcabouAvisado && e === 0 && p.items.length) {
        emailAcabouAvisado = true;
        html += "<p class=\"ag-aviso\">A partir daqui os envios seguem pelo WhatsApp verificado. Mantenha um intervalo seguro entre envios (cerca de 10 minutos ou mais) e evite mensagens idênticas em sequência, para reduzir o risco de bloqueio por spam.</p>";
      }
      html += p.items.map(agendaRow).join("") + "</div>";
    });
    if (curDay) html += "</section>";
    $("filaList").innerHTML = html || "<div class=\"card\" style=\"color:var(--mut)\">Nenhuma empresa pronta para envio.</div>";
    const pend = STATE.companies.filter((c) => c.stage !== "evitada" && c.veredito !== "nao_conforme" && !["enviada", "fechada"].includes(c.status_proposta) && !canalDe(c));
    $("filaPendTitle").textContent = "Sem WhatsApp verificado nem e-mail confirmado (" + pend.length + ") · fora da agenda de envios";
    $("filaPend").innerHTML = "<details class=\"fila-pend-det\"><summary>Ver as " + pend.length + " empresas sem canal confirmado</summary><div class=\"fila-list\" style=\"margin-top:8px\">" + pend.map((c) =>
      "<div class=\"fila-row\"><div class=\"fila-pos\">·</div><div><button class=\"fila-name\" type=\"button\" data-goto=\"" + esc(c.id) + "\">" + esc(c.name) + "</button><div class=\"fila-why\">" + esc(c.city || "") + " · WhatsApp pendente · e-mail pendente</div></div><div></div><div class=\"fila-actions\">" + (contactSiteUrl(c) ? "<a class=\"btn btn-sm\" href=\"" + esc(contactSiteUrl(c)) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"site_contato_empresa\">Site para contato</a>" : "") + "</div></div>"
    ).join("") + "</div></details>";
    window.__filaDebug = plan.flatMap((p) => p.items.map((x) => [x.pos, x.c.id, x.c.name, x.day.iso, x.day.turno, x.periodo, x.hora, canalDe(x.c), x.sugerido, x.grupo]));
    window.__agendaResumo = { total, nWa, nEm, nBoth, dias: dayIsos, periodos: plan.map((p) => [p.day.iso, p.periodo, p.items.length, p.items.filter((x) => x.sugerido === "WhatsApp").length, p.items.filter((x) => x.sugerido === "E-mail").length]) };
  }

  function filaActions(c) {
    const launched = MARKS[c.id] && statusOf(c) === "enviada";
    return (c.whatsapp_link ? "<a class=\"btn btn-sm\" href=\"" + esc(c.whatsapp_link) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_empresa\">WhatsApp</a>" : "") +
      (contactSiteUrl(c) ? "<a class=\"btn btn-sm\" href=\"" + esc(contactSiteUrl(c)) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"site_contato_empresa\">Site para contato</a>" : "") +
      emailBtn(c) +
      (c.mensagem_abordagem && c.mensagem_abordagem !== "pendente" ? "<button class=\"btn btn-sm\" type=\"button\" data-copy-msg=\"" + esc(c.id) + "\">Copiar mensagem</button>" : "") +
      (launched ? "" : "<button class=\"btn btn-sm btn-lancado\" type=\"button\" data-lancado=\"" + esc(c.id) + "\">Marcar como lançado</button>");
  }


  // Empresas prioritárias: reutiliza a ficha padrão do pipeline; os detalhes completos só são montados ao abrir.
  const prioExpand = new Set();
  function prioItem(kind, pos) {
    const q = rrData && rrData[kind === "sabado" ? "fila_sabado_20270102" : "fila_segunda_20270105"];
    return q && q.empresas.find((x) => String(x.posicao) === String(pos));
  }
  function prioCompany(it) {
    return STATE && STATE.companies.find((x) => String(x.id) === String(it.id));
  }
  function prioParts(it, kind) {
    const c = prioCompany(it);
    const blocked = c && ppConflito(c);
    const sent = c && (c.enviado_em || c.material_enviado_em || ["enviada", "fechada"].includes(statusOf(c)) || ["enviado", "fechado"].includes(c.stage));
    const st = blocked ? "Abordagem bloqueada por conflito de interesse" : sent ? "Envio ou fechamento registrado — não duplicar" : (it.status);
    const attr = kind === "sabado" ? "data-sabado-copy" : "data-segunda-copy";
    const safe = (u) => typeof u === "string" && /^https:\/\//.test(u) && !u.includes("cockpit-mestre");
    const links = (safe(it.link_site) ? '<a class="btn btn-sm" href="' + esc(it.link_site) + '" target="_blank" rel="noopener"' + (it.link_site_modelo ? ' title="Modelo do segmento"' : '') + '>Site' + (it.link_site_modelo ? ' <span style="font-weight:400;font-size:.72rem">(modelo)</span>' : '') + '</a>' : '') +
      (safe(it.link_cockpit) ? '<a class="btn btn-pri btn-sm" href="' + esc(it.link_cockpit) + '" target="_blank" rel="noopener">Cockpit</a>' : '');
    const head = '<div class="prio-head" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin-bottom:10px"><strong>' + esc(it.posicao + ". " + it.horario_envio) + '</strong><button class="fila-name" type="button" data-goto="' + esc(it.id) + '">' + esc(it.nome) + '</button></div>' +
      '<div style="font-size:.8rem;color:var(--mut);margin-bottom:8px">' + esc(it.cidade) + ' · ' + esc(it.nicho) + ' · WhatsApp: ' + esc(it.whatsapp) + (it.bloco ? ' · Bloco da ' + esc(String(it.bloco).toLowerCase()) : '') + '</div>';
    const msg = '<div class="prio-msg" style="margin:0 0 10px;padding:9px 10px;border-radius:10px;background:rgba(19,29,51,.7);border:1px solid var(--line);display:grid;gap:6px;overflow-wrap:anywhere"><div><span class="pl">Mensagem pronta ' + esc(it.mensagem_numero) + '</span><p class="msg-text" style="white-space:pre-wrap">' + esc(it.mensagem) + '</p></div>' +
      '<div style="font-size:.78rem;color:var(--mut)"><strong>' + esc(st) + '</strong> · ' + esc(it.horario_funcionamento) + '</div>' +
      '<div class="co-links prio-links">' + ((!blocked && !sent) ? '<button class="btn btn-pri btn-sm" type="button" ' + attr + '="' + esc(it.posicao) + '">Copiar mensagem ' + esc(it.mensagem_numero) + '</button>' : '') + links + '</div></div>';
    return { c, head, msg, links, blocked, sent };
  }
  function prioCard(it, kind) {
    const key = kind + ":" + it.id;
    const p = prioParts(it, kind);
    const open = prioExpand.has(key);
    if (!open) {
      return '<li class="prio-item" style="margin:0 0 10px;min-width:0"><article class="co-card prio-card" data-prio-compacto="' + esc(it.id) + '" style="overflow-wrap:anywhere"><div>' + p.head + p.msg + '</div>' +
        '<button class="btn btn-sm" type="button" aria-expanded="false" data-prio-toggle="' + kind + '" data-prio-pos="' + esc(it.posicao) + '">Ver ficha completa</button></article></li>';
    }
    const base = p.c || { id: it.id, name: it.nome, city: it.cidade, sector: it.nicho, stage: "", whatsapp: it.whatsapp, whatsapp_fonte: it.whatsapp_fonte };
    const c = Object.assign({}, base, { name: it.nome });
    if (!c.faixa_faturamento) c.faixa_faturamento = "não verificado";
    if (!c.preco_sugerido || c.preco_sugerido === "—") c.preco_sugerido = "pendente";
    if (!c.recomendacao) c.recomendacao = "não verificado";
    if (!c.proprietario_provavel) c.proprietario_provavel = "não verificado";
    if (!c.whatsapp) { c.whatsapp = it.whatsapp || "pendente"; c.whatsapp_fonte = it.whatsapp_fonte || ""; }
    const tpl = document.createElement("template");
    tpl.innerHTML = renderEmpresaCard(c);
    const art = tpl.content.firstElementChild;
    art.id = "prio-" + kind + "-" + it.id;
    art.classList.add("prio-card");
    art.dataset.prioCo = String(it.id);
    art.style.overflowWrap = "anywhere";
    const host = art.firstElementChild;
    host.insertAdjacentHTML("afterbegin", p.head + p.msg);
    const oldMsg = Array.from(host.querySelectorAll(".contact-box > div")).find((d) => {
      const l = d.querySelector(":scope > .pl");
      return l && l.textContent === "Mensagem de abordagem";
    });
    if (oldMsg) oldMsg.remove();
    art.querySelectorAll("[data-copy-msg]").forEach((b) => {
      b.removeAttribute("data-copy-msg");
      b.setAttribute(kind === "sabado" ? "data-sabado-copy" : "data-segunda-copy", String(it.posicao));
      b.textContent = "Copiar mensagem pronta";
      if (p.blocked || p.sent) b.remove();
    });
    const bottom = art.querySelector(":scope > .co-links");
    if (bottom) bottom.innerHTML = p.links + '<button class="btn btn-sm" type="button" aria-expanded="true" data-prio-toggle="' + kind + '" data-prio-pos="' + esc(it.posicao) + '">Recolher ficha completa</button>';
    const prop = host.querySelector(":scope > .prop-box");
    if (prop && !host.querySelector(":scope > .ret-box:not([data-rr-card])")) {
      const local = retLocalOf(c);
      const ret = '<div class="ret-box' + (local ? ' ret-ok ret-local' : '') + '" role="note">' +
        (local ? '<div class="ret-h">Cliente respondeu em ' + esc(fmtDataHora(local.em)) + '</div><p class="ret-t">' + esc(local.resumo) + '</p><span class="ret-dev">salvo neste aparelho</span> <button class="btn btn-sm ret-undo" type="button" data-ret-undo="' + esc(c.id) + '">Desfazer retorno deste aparelho</button>'
               : '<div class="ret-h">Retorno do cliente: pendente</div><p class="ret-n">Nenhum envio registrado.</p>' + retForm(c)) + '</div>';
      prop.insertAdjacentHTML("beforebegin", ret);
    }
    if (prop && !host.querySelector(":scope > .ret-tl")) {
      const local = retLocalOf(c);
      prop.insertAdjacentHTML("beforebegin", '<details class="ret-tl"><summary>Linha do tempo do cliente</summary><ol class="ret-tl-l">' +
        '<li class="tl-todo"><span class="tl-t">Envio</span><span class="tl-d">não registrado</span></li>' +
        '<li class="' + (local ? 'tl-ok' : 'tl-todo') + '"><span class="tl-t">Retorno do cliente</span><span class="tl-d">' + (local ? esc(fmtDataHora(local.em)) : 'pendente') + '</span></li>' +
        '<li class="tl-todo"><span class="tl-t">Fechada</span><span class="tl-d">ainda não</span></li></ol></details>');
    }
    art.querySelectorAll('[id^="retIn-"]').forEach((ta) => {
      const old = ta.id, nid = "prio-" + kind + "-" + old;
      ta.id = nid;
      art.querySelectorAll("label").forEach((lb) => { if (lb.htmlFor === old) lb.htmlFor = nid; });
    });
    try {
      const contact = Array.from(host.children).find((x) => x.classList.contains("contact-box") && !x.classList.contains("prio-msg"));
      let eh = typeof estHtml === "function" ? prioEstFallback(estHtml(c, "prio-" + kind), art) : "";
      if (eh) {
        if (contact) contact.insertAdjacentHTML("beforebegin", eh); else host.insertAdjacentHTML("beforeend", eh);
      }
    } catch (err) { console.error("Estratégia:", err); }
    return '<li class="prio-item" style="margin:0 0 10px;min-width:0">' + art.outerHTML + '</li>';
  }

  function prioEstFallback(markup, el) {
    if (!el.dataset.prioCo || !markup) return markup;
    const t = document.createElement("template");
    t.innerHTML = markup;
    const n = t.content.firstElementChild;
    if (n && n.classList.contains("est-simples") && !n.classList.contains("est-bloqueada") && n.textContent === "Estratégia: a definir") {
      return '<details class="est-bloco" data-est-id="' + esc(el.dataset.prioCo) + '"><summary><span>Estratégia</span></summary><div class="est-corpo">Não verificada.</div></details>';
    }
    return markup;
  }
  function prioDecorate() {
    try { if (typeof pmDecorate === "function") pmDecorate(); } catch (e) {}
    try { if (typeof ncDecorate === "function") ncDecorate(); } catch (e) {}
  }
  function prioBind(sec) {
    sec.addEventListener("click", (e) => {
      const t = e.target.closest("[data-prio-toggle]");
      if (t) {
        const kind = t.dataset.prioToggle, it = prioItem(kind, t.dataset.prioPos);
        if (!it) return;
        const key = kind + ":" + it.id;
        if (prioExpand.has(key)) prioExpand.delete(key); else prioExpand.add(key);
        const li = t.closest(".prio-item");
        if (li) {
          const tpl = document.createElement("template");
          tpl.innerHTML = prioCard(it, kind);
          li.replaceWith(tpl.content.firstElementChild);
        }
        prioDecorate();
        return;
      }
      const lb = e.target.closest("[data-lancado]");
      if (lb) {
        MARKS[lb.dataset.lancado] = { status_proposta: "enviada", lancado_em: new Date().toISOString() };
        saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); renderReceita(); showToast("Marcado como lançado neste aparelho.");
        return;
      }
      const ub = e.target.closest("[data-desfazer]");
      if (ub) {
        delete MARKS[ub.dataset.desfazer];
        saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); renderReceita(); showToast("Marcação desfeita neste aparelho.");
        return;
      }
      const sv = e.target.closest("[data-ret-save]");
      if (sv) {
        const card = sv.closest(".prio-card");
        const id = sv.dataset.retSave;
        const inp = card && card.querySelector('[data-ret-in="' + CSS.escape(id) + '"]');
        const txt = inp ? inp.value.trim() : "";
        if (!txt) { showToast("Escreva o que o cliente respondeu antes de salvar."); if (inp) inp.focus(); return; }
        RET_LOCAL[id] = { em: new Date().toISOString(), resumo: txt.slice(0, 400) };
        saveRetLocal(); retRefreshAll(); renderFila(); showToast("Retorno salvo neste aparelho.");
        return;
      }
      const un = e.target.closest("[data-ret-undo]");
      if (un) {
        delete RET_LOCAL[un.dataset.retUndo];
        saveRetLocal(); retRefreshAll(); renderFila(); showToast("Retorno deste aparelho desfeito.");
      }
    });
  }

  function renderFilaSabado() {
    const q = rrData && rrData.fila_sabado_20270102;
    if (!q || !Array.isArray(q.empresas)) return;
    const anchor = $("empresasPrioritariasBody") || $("fila");
    if (!anchor) return;
    let sec = $("filaSabado20270102");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "filaSabado20270102";
      sec.setAttribute("aria-labelledby", "h-fila-sabado");
      if (anchor.id === "empresasPrioritariasBody") anchor.appendChild(sec);
      else { if (!anchor.parentNode) return; anchor.parentNode.insertBefore(sec, anchor); }
      prioBind(sec);
      sec.addEventListener("click", (e) => {
        const cp = e.target.closest("[data-sabado-copy]");
        if (cp) {
          const cur = rrData && rrData.fila_sabado_20270102;
          const it = cur && cur.empresas.find((x) => String(x.posicao) === cp.dataset.sabadoCopy);
          if (it) copyText(it.mensagem, "Mensagem copiada!");
          return;
        }
        const g = e.target.closest("[data-goto]");
        if (g) gotoCompany(g.dataset.goto);
      });
    }
    const open = new Set(Array.from(sec.querySelectorAll("details[open]")).map((d) => d.dataset.sabado));
    const rows = q.empresas.map((it) => prioCard(it, "sabado")).join("");
    sec.innerHTML = '<div class="sec-head"><div><span class="kicker">Envio manual · horário de Brasília</span><h2 id="h-fila-sabado">' + esc(q.titulo) + '</h2></div></div>' +
      '<p>' + esc(q.empresas.length) + ' empresas · ' + esc(q.status) + '. Nenhuma mensagem é enviada automaticamente.</p>' +
      '<details open data-sabado="lista"><summary>Ver sequência de envios</summary><ol class="prio-grid" style="list-style:none;padding:0">' + rows + '</ol></details>';
    if (prioExpand.size) prioDecorate();
  }
  function renderFilaSegunda() {
    const q = rrData && rrData.fila_segunda_20270105;
    if (!q || !Array.isArray(q.empresas)) return;
    const body = $("empresasPrioritariasBody");
    const anchor = body || $("fila");
    if (!anchor) return;
    let sec = $("filaSegunda20270105");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "filaSegunda20270105";
      sec.setAttribute("aria-labelledby", "h-fila-segunda");
      if (body) body.appendChild(sec);
      else { if (!anchor.parentNode) return; anchor.parentNode.insertBefore(sec, anchor); }
      prioBind(sec);
      sec.addEventListener("click", (e) => {
        const cp = e.target.closest("[data-segunda-copy]");
        if (cp) {
          const cur = rrData && rrData.fila_segunda_20270105;
          const it = cur && cur.empresas.find((x) => String(x.posicao) === cp.dataset.segundaCopy);
          if (it) copyText(it.mensagem, "Mensagem copiada!");
          return;
        }
        const cpAll = e.target.closest("[data-segunda-bloco]");
        if (cpAll) {
          const cur = rrData && rrData.fila_segunda_20270105;
          const list = cur ? cur.empresas.filter((x) => cpAll.dataset.segundaBloco === "todos" || x.bloco === cpAll.dataset.segundaBloco) : [];
          if (list.length) copyText(list.map((x) => x.posicao + ". " + x.horario_envio + " · " + x.nome + " · " + x.whatsapp + "\n\n" + x.mensagem).join("\n\n----------\n\n"), "Mensagens do bloco copiadas!");
          return;
        }
        const g = e.target.closest("[data-goto]");
        if (g) gotoCompany(g.dataset.goto);
      });
    }
    const sab = $("filaSabado20270102");
    if (body && sab && sab.parentNode === body && sab.nextSibling !== sec) body.insertBefore(sab, sec);
    const open = new Set(Array.from(sec.querySelectorAll("details[open]")).map((d) => d.dataset.segunda));
    const rows = q.empresas.map((it) => prioCard(it, "segunda")).join("");
    const manha = q.empresas.filter((x) => x.bloco === "Manhã").length;
    const tarde = q.empresas.filter((x) => x.bloco === "Tarde").length;
    sec.innerHTML = '<div class="sec-head"><div><span class="kicker">Envio manual · horário de Brasília</span><h2 id="h-fila-segunda">' + esc(q.titulo) + '</h2></div></div>' +
      '<p>' + esc(q.empresas.length) + ' empresas · ' + esc(q.status) + '. Nenhuma mensagem é enviada automaticamente.</p>' +
      '<p style="color:var(--mut);font-size:.86rem">' + esc(q.observacao) + '</p>' +
      '<p class="fila-actions" style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm" type="button" data-segunda-bloco="Manhã">Copiar bloco da manhã (' + manha + ')</button><button class="btn btn-sm" type="button" data-segunda-bloco="Tarde">Copiar bloco da tarde (' + tarde + ')</button></p>' +
      ((q.fora_da_fila && q.fora_da_fila.length) ? '<div id="segundaForaDaFila" class="card" style="margin:12px 0;padding:12px 14px;overflow-wrap:anywhere"><h3 style="margin:0 0 6px;font-size:1rem">Fora da fila — atenção</h3><ul style="margin:0;padding-left:20px">' + q.fora_da_fila.map((f) => '<li style="margin:4px 0"><strong>' + esc(f.nome) + '</strong> — ' + esc(f.nota) + '</li>').join('') + '</ul></div>' : '') +
      '<details data-segunda="lista"' + (open.has("lista") ? ' open' : '') + '><summary>Ver sequência de envios da segunda 05/01</summary><ol class="prio-grid" style="list-style:none;padding:0">' + rows + '</ol></details>';
    if (prioExpand.size) prioDecorate();
  }
  const filaAnteriorSabado = renderFila;
  renderFila = function () {
    const result = filaAnteriorSabado.apply(this, arguments);
    renderFilaSabado();
    renderFilaSegunda();
    return result;
  };
  if (STATE) { renderFilaSabado(); renderFilaSegunda(); }

  $("btnClients").addEventListener("click", () => { clientsFromCard = false; renderClients(); $("clientsDlg").showModal(); });
  $("btnClients2").addEventListener("click", () => { clientsFromCard = false; renderClients(); $("clientsDlg").showModal(); });
  $("btnCloseClients").addEventListener("click", () => $("clientsDlg").close());
  $("clientsSearch").addEventListener("input", () => { kzClientsPage = 1; renderClients(); });
  $("clientsStatus").addEventListener("click", (e) => { if (e.target.closest("[data-kind-clear]")) { clientsKind = "all"; renderClients(); renderExecPanel(); return; } const b = e.target.closest("[data-clstatus]"); if (!b) return; clientsStatus = b.dataset.clstatus; renderClients(); });
  $("clientsDlg").addEventListener("close", () => { clientsFromCard = false; if (clientsKind !== "all") { clientsKind = "all"; renderExecPanel(); } });
  $("clientsBody").addEventListener("click", (e) => { const b = e.target.closest("[data-goto]"); if (b) gotoCompany(b.dataset.goto); });
  $("fila").addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]"); if (g) { gotoCompany(g.dataset.goto); return; }
    const cp = e.target.closest("[data-copy-msg]");
    if (cp) { const c = STATE.companies.find((x) => x.id === cp.dataset.copyMsg); if (c) copyText(c.mensagem_abordagem, "Mensagem copiada!"); return; }
    const cc = e.target.closest("[data-copy-contato]");
    if (cc) { const c = STATE.companies.find((x) => x.id === cc.dataset.copyContato); if (c) copyText([c.name, waOk(c) ? "WhatsApp: " + (c.whatsapp || c.whatsapp_link) : "", emailOf(c) ? "E-mail: " + emailOf(c) : "", contactSiteUrl(c) ? "Site: " + contactSiteUrl(c) : ""].filter(Boolean).join("\n"), "Contato copiado!"); return; }
    const ub = e.target.closest("[data-desfazer]");
    if (ub) { delete MARKS[ub.dataset.desfazer]; saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); showToast("Marcação desfeita neste aparelho."); return; }
    const lb = e.target.closest("[data-lancado]");
    if (lb) { MARKS[lb.dataset.lancado] = { status_proposta: "enviada", lancado_em: new Date().toISOString() }; saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); showToast("Marcado como lançado neste aparelho."); }
  });

  // ===== v1.5: painel executivo =====
  let clientsKind = "all";
  const KIND_LABELS = { ponta: "Concluídas ponta a ponta", all: "Todas as empresas", sites: "Sites feitos", cockpits: "Cockpits feitos", analises: "Análises feitas", preparadas: "Propostas preparadas", enviadas: "Propostas Enviadas", evitadas: "Evitadas no pré-filtro", nao_conformes: "Não conformes" };
  function entTipos(c) { return (Array.isArray(c.entregas) ? c.entregas : []).map((e) => String(e.tipo || "").toLowerCase()); }
  function hasSite(c) { return !!c.siteUrl || entTipos(c).some((t) => t.startsWith("site") || t.startsWith("prévia antiga")); }
  function hasCockpit(c) { return !!c.cockpitUrl || entTipos(c).some((t) => t.includes("cockpit")); }
  function hasAnalise(c) { return c.analise_feita === true || !!c.analiseUrl || entTipos(c).some((t) => t.startsWith("análise") || t.startsWith("analise")); }
  function msgReady(c) { const m = c.mensagem_abordagem || ""; return !!m && m !== "pendente" && !m.startsWith("Não"); }
  function propostaPreparada(c) { if (c.stage === "evitada") return false; return c.proposta_preparada === true || msgReady(c); }
  function pontaAPonta(c) {
    if (statusOf(c) !== "fechada" || !hasSite(c)) return false;
    // Escopo completo (análise + site + cockpit) ou escopo só de site entregue e fechado (ex.: Barbearia do Eferson).
    if (hasAnalise(c) && hasCockpit(c)) return true;
    return c.recomendacao === "site" && !hasCockpit(c);
  }
  function kindMatch(c, k) {
    if (k === "ponta") return pontaAPonta(c);
    if (k === "sites") return hasSite(c);
    if (k === "cockpits") return hasCockpit(c);
    if (k === "analises") return hasAnalise(c);
    if (k === "preparadas") return propostaPreparada(c);
    if (k === "enviadas") return statusOf(c) === "enviada";
    if (k === "evitadas") return c.stage === "evitada";
    if (k === "nao_conformes") return verdictOf(c) === "nao_conforme";
    return true;
  }
  function renderExecPanel() {
    const cs = STATE.companies;
    const n = (k) => cs.filter((c) => kindMatch(c, k)).length;
    const evit = n("evitadas");
    const sent = cs.filter((c) => statusOf(c) === "enviada").length;
    const closed = cs.filter((c) => statusOf(c) === "fechada").length;
    const matEnv = cs.filter((c) => c.material_enviado === true && statusOf(c) === "nao_enviada").length;
    const ponta = n("ponta");
    const cards = [
      ["ponta", "Concluídas ponta a ponta", ponta, "pesquisa, análise, site, cockpit e negócio fechado"],
      ["all", "Empresas pesquisadas", cs.length, cs.length + " na base · " + evit + " evitadas no pré-filtro"],
      ["sites", "Sites feitos", n("sites"), "prévia de site ou site publicado"],
      ["cockpits", "Cockpits feitos", n("cockpits"), "cockpit publicado"],
      ["analises", "Análises feitas", n("analises"), "página de análise ou PDF executivo"],
      ["preparadas", "Propostas preparadas", n("preparadas"), sent + " enviadas · " + closed + " fechadas"],
      ["enviadas", "Propostas Enviadas", sent, closed + " fechadas" + (matEnv ? " · " + matEnv + " com material enviado e proposta de valores pendente" : "") + " · sobe ao marcar como lançado"],
      ["nao_conformes", "Não conformes", n("nao_conformes"), "restrição encontrada · ver motivo na lista"],
    ];
    $("execGrid").innerHTML = cards.map(([k, l, v, s]) =>
      "<button class=\"exec-card" + (k === "nao_conformes" ? " nc" : "") + (k === "ponta" ? " ponta" : "") + (k === "enviadas" ? " sent" : "") + (clientsKind === k && k !== "all" ? " active" : "") + "\" type=\"button\" data-kind=\"" + k + "\" data-track=\"painel_" + k + "\" aria-label=\"" + esc(l + ": " + v + ". " + s + ". Abrir a tabela Todos os clientes filtrada.") + "\">" +
      "<span class=\"exec-label\">" + esc(l) + "</span><span class=\"exec-val\">" + v + "</span><span class=\"exec-sub\">" + esc(s) + "</span><span class=\"exec-hint\">Ver na tabela</span></button>"
    ).join("");
    try { localStorage.setItem(SENT_KPI_KEY, JSON.stringify({ valor: sent, fechadas: closed, atualizado_em: new Date().toISOString() })); } catch (e) {}
    window.__execDebug = { ponta: ponta, pesquisadas: cs.length, evitadas: evit, sites: n("sites"), cockpits: n("cockpits"), analises: n("analises"), preparadas: n("preparadas"), nao_conformes: n("nao_conformes"), enviadas: sent, fechadas: closed };
  }
  $("execGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]"); if (!b) return;
    clientsFromCard = true; clientsKind = b.dataset.kind; clientsStatus = "all"; $("clientsSearch").value = "";
    renderExecPanel(); renderClients(); $("clientsDlg").showModal();
  });

  // ===== Kaizen 30/12/2026: base ampliada, paginação, filtros, fila do dia e indicadores =====
  const KZ_PAGE = 24;
  let kzPipePage = 1;
  let kzClientsPage = 1;
  const KZ_CLIENTS_PAGE = 100;
  const kzF = { city: "", sector: "", verdict: "", prio: "", prod: "", stat: "" };
  const kzPrioLabel = { alta: "Alta", media: "Média", baixa: "Baixa" };
  const kzBrl = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");

  // --- filtros do pipeline ---
  function kzFillSelect(id, pairs, allLabel) {
    const el = $(id); if (!el) return;
    const cur = el.value;
    el.innerHTML = "<option value=\"\">" + allLabel + "</option>" + pairs.map(([v, l, n]) => "<option value=\"" + esc(v) + "\">" + esc(l) + (n != null ? " (" + n + ")" : "") + "</option>").join("");
    if ([...el.options].some((o) => o.value === cur)) el.value = cur;
  }
  function kzCount(fn) {
    const m = new Map();
    STATE.companies.forEach((c) => { const k = fn(c); m.set(k, (m.get(k) || 0) + 1); });
    return m;
  }
  function kzFillFilters() {
    if (!STATE || !$("kzCity")) return;
    const cities = [...kzCount(kzCityKey)].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
    kzFillSelect("kzCity", cities.map(([k, n]) => [k, k, n]), "Todas");
    const secs = [...kzCount((c) => String(c.sector || "Não informado"))].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
    kzFillSelect("kzSector", secs.map(([k, n]) => [k, k, n]), "Todos");
    const vs = kzCount(verdictOf);
    kzFillSelect("kzVerdict", Object.keys(VERD_LABELS).filter((k) => vs.get(k)).map((k) => [k, VERD_LABELS[k], vs.get(k)]), "Todos");
    const ps = kzCount((c) => String(c.priority || "baixa"));
    kzFillSelect("kzPrio", ["alta", "media", "baixa"].filter((k) => ps.get(k)).map((k) => [k, kzPrioLabel[k], ps.get(k)]), "Todas");
    const rs = kzCount((c) => String(c.recomendacao || ""));
    kzFillSelect("kzProd", [["site", "Site"], ["cockpit", "Cockpit"], ["site+cockpit", "Site + cockpit"], ["__none", "Sem recomendação"]].filter(([k]) => k === "__none" ? [...rs.keys()].some((x) => !REC_LABELS[x]) : rs.get(k)).map(([k, l]) => [k, l, k === "__none" ? [...rs].filter(([x]) => !REC_LABELS[x]).reduce((a, [, n]) => a + n, 0) : rs.get(k)]), "Todos");
    const ss = kzCount(statusOf);
    kzFillSelect("kzStat", ["nao_enviada", "enviada", "fechada"].map((k) => [k, STATUS_LABELS[k], ss.get(k) || 0]), "Todos");
  }
  function kzMatch(c) {
    if (window.__ctOnly && !(window.__ctIds && window.__ctIds.has(String(c.id)))) return false;
    if (kzF.city && kzCityKey(c) !== kzF.city) return false;
    if (kzF.sector && String(c.sector || "Não informado") !== kzF.sector) return false;
    if (kzF.verdict && verdictOf(c) !== kzF.verdict) return false;
    if (kzF.prio && String(c.priority || "baixa") !== kzF.prio) return false;
    if (kzF.prod) { const r = String(c.recomendacao || ""); if (kzF.prod === "__none" ? !!REC_LABELS[r] : r !== kzF.prod) return false; }
    if (kzF.stat && statusOf(c) !== kzF.stat) return false;
    return true;
  }
  function kzPager(el, page, pages, total, from, to, attr) {
    if (!el) return;
    if (!total) { el.innerHTML = ""; return; }
    el.innerHTML = "<button class=\"btn btn-sm\" type=\"button\" data-" + attr + "=\"prev\"" + (page <= 1 ? " disabled" : "") + ">← Anterior</button>" +
      "<span class=\"info\">Mostrando " + from.toLocaleString("pt-BR") + "–" + to.toLocaleString("pt-BR") + " de " + total.toLocaleString("pt-BR") + " · página " + page + " de " + pages + "</span>" +
      "<button class=\"btn btn-sm\" type=\"button\" data-" + attr + "=\"next\"" + (page >= pages ? " disabled" : "") + ">Próxima →</button>";
  }

  const _kzRenderPipeline = renderPipeline;
  renderPipeline = function () {
    _kzRenderPipeline();
    if (!STATE || !$("pipeGrid")) return;
    const cards = [...$("pipeGrid").querySelectorAll(".co-card")];
    const byId = new Map(STATE.companies.map((c) => [String(c.id), c]));
    const kept = cards.filter((el) => { const c = byId.get(el.id.slice(3)); return c ? kzMatch(c) : true; });
    const total = kept.length;
    window.__kzPipeOrder = kept.map((el) => el.id.slice(3));
    const pages = Math.max(1, Math.ceil(total / KZ_PAGE));
    if (kzPipePage > pages) kzPipePage = pages;
    const start = (kzPipePage - 1) * KZ_PAGE;
    const show = new Set(kept.slice(start, start + KZ_PAGE));
    cards.forEach((el) => { if (!show.has(el)) el.remove(); });
    if (!total && cards.length) $("pipeGrid").innerHTML = "<div class=\"card\" style=\"grid-column:1/-1;text-align:center;color:var(--mut)\">Nenhuma empresa encontrada com esses filtros.</div>";
    const pc = $("pipeCount");
    if (pc) pc.textContent = total.toLocaleString("pt-BR") + " de " + STATE.companies.length.toLocaleString("pt-BR") + " empresas";
    kzPager($("kzPipePager"), kzPipePage, pages, total, total ? start + 1 : 0, Math.min(start + KZ_PAGE, total), "kzpipe");
    window.__kzPipe = { total, pages, page: kzPipePage, shown: show.size, base: STATE.companies.length };
  };

  const _kzRenderClients = renderClients;
  renderClients = function () {
    _kzRenderClients();
    const body = $("clientsBody"); if (!body) return;
    const rows = [...body.querySelectorAll("tr")].filter((tr) => tr.children.length > 1);
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / KZ_CLIENTS_PAGE));
    if (kzClientsPage > pages) kzClientsPage = pages;
    const start = (kzClientsPage - 1) * KZ_CLIENTS_PAGE;
    rows.forEach((tr, i) => { if (i < start || i >= start + KZ_CLIENTS_PAGE) tr.remove(); });
    let pg = $("kzClientsPager");
    if (!pg) { pg = document.createElement("div"); pg.className = "kz-pager"; pg.id = "kzClientsPager"; body.closest("table").insertAdjacentElement("afterend", pg); }
    kzPager(pg, kzClientsPage, pages, total, total ? start + 1 : 0, Math.min(start + KZ_CLIENTS_PAGE, total), "kzcl");
  };

  // --- indicadores ---
  function kzApta(c) { return verdictOf(c) !== "nao_conforme" && c.stage !== "evitada"; }
  function kzNum(s) { return Number(String(s).replace(/\./g, "").replace(",", ".")); }
  function kzValue(c) {
    const p = String(c.preco_sugerido || "");
    if (!p || /^Não ofertar/i.test(p)) return 0;
    if (typeof c.implantacao_sugerida === "number") return c.implantacao_sugerida;
    const rec = p.match(/recomendada\)\s*:\s*R\$\s*([\d.]+)/i);
    if (rec) return kzNum(rec[1]);
    const site = p.match(/R\$\s*([\d.]+)\s*(?:[–-]\s*([\d.]+))?\s*(?:\(site avulso\)|·\s*cockpit|\(site)/i) || (/^Site R\$/.test(p) ? p.match(/R\$\s*([\d.]+)/) : null);
    if (site) return kzNum(site[1]);
    if (/cockpit/i.test(p)) return 0; // mensalidade de cockpit não entra na estimativa de implantação
    const any = p.match(/R\$\s*([\d.]+)/);
    return any ? kzNum(any[1]) : 0;
  }
  function kzRenderKpis() {
    const el = $("kzKpis"); if (!el || !STATE) return;
    const cs = STATE.companies;
    const aptas = cs.filter(kzApta);
    const nc = cs.length - aptas.length;
    const env = cs.filter((c) => statusOf(c) === "enviada").length;
    const matEnv = cs.filter((c) => c.material_enviado === true && statusOf(c) === "nao_enviada");
    const fec = cs.filter((c) => statusOf(c) === "fechada").length;
    const abertas = aptas.filter((c) => statusOf(c) !== "fechada");
    const valor = abertas.reduce((a, c) => a + kzValue(c), 0);
    const semValor = abertas.filter((c) => !kzValue(c)).length;
    const cards = [
      ["", "Total de empresas", cs.length.toLocaleString("pt-BR"), kzExtra.length ? "inclui base ampliada" : "base do Cockpit Mestre"],
      ["apt", "Aptas", aptas.length.toLocaleString("pt-BR"), "sem restrição no pré-filtro"],
      ["nc", "Não conformes", nc.toLocaleString("pt-BR"), "evitadas ou com restrição"],
      ["sent", "Enviadas", env.toLocaleString("pt-BR"), "inclui marcações deste aparelho"],
      ["sent", "Material enviado", matEnv.length.toLocaleString("pt-BR"), matEnv.length ? matEnv.map((c) => c.name).slice(0, 3).join(", ") + " · proposta de valores pendente" : "sem material enviado aguardando proposta"],
      ["win", "Fechadas", fec.toLocaleString("pt-BR"), "propostas fechadas"],
      ["win", "Valor potencial do funil", kzBrl(valor), "estimativa · " + abertas.length.toLocaleString("pt-BR") + " aptas não fechadas" + (semValor ? " · " + semValor.toLocaleString("pt-BR") + " sem valor de implantação" : "")],
    ];
    el.innerHTML = cards.map(([cls, l, v, s]) => "<div class=\"kz-kpi " + cls + "\"><span class=\"l\">" + esc(l) + "</span><span class=\"v\">" + esc(v) + "</span><span class=\"s\">" + esc(s) + "</span></div>").join("");
    const f = $("kzFontes");
    if (f) f.textContent = "Fonte: data/propus-state.json" + (kzExtra.length ? " + " + kzExtraName : "") + " · " + cs.length.toLocaleString("pt-BR") + " empresas";
    window.__kzKpis = { total: cs.length, aptas: aptas.length, naoConformes: nc, enviadas: env, fechadas: fec, valor };
  }

  // --- fila de envio do dia ---
  const kzRank = { alta: 0, media: 1, baixa: 2 };
  function kzQueue() {
    return STATE.companies.filter((c) => kzApta(c) && msgReady(c))
      .sort((a, b) => ((b.prioridade_envio ? 1 : 0) - (a.prioridade_envio ? 1 : 0)) ||
        ((kzRank[a.priority] ?? 3) - (kzRank[b.priority] ?? 3)) ||
        (priorityScore(b) - priorityScore(a)) ||
        ((Number(a.ordem_entrega) || 1e9) - (Number(b.ordem_entrega) || 1e9)));
  }
  function kzWaHref(c) {
    const msg = encodeURIComponent(c.mensagem_abordagem || "");
    const link = String(c.whatsapp_link || "");
    const m = link.match(/(?:wa\.me\/|phone=)(\d{10,15})/);
    if (m) return "https://wa.me/" + m[1] + "?text=" + msg;
    const digits = String(c.whatsapp || "").replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 13 && !/pendente/i.test(String(c.whatsapp))) return "https://wa.me/" + (digits.length <= 11 ? "55" + digits : digits) + "?text=" + msg;
    return "https://wa.me/?text=" + msg;
  }
  function kzRenderDay() {
    const el = $("kzDayList"); if (!el || !STATE) return;
    const n = Number(($("kzDayN") || {}).value || 20);
    const withDone = $("kzDayDone") && $("kzDayDone").checked;
    const q = kzQueue();
    const pend = q.filter((c) => statusOf(c) === "nao_enviada");
    const list = (withDone ? q : pend).slice(0, n);
    const enviadasLocal = Object.keys(MARKS).length;
    $("kzDayInfo").textContent = pend.length.toLocaleString("pt-BR") + " pendentes com mensagem pronta · " + enviadasLocal.toLocaleString("pt-BR") + " marcadas neste aparelho";
    el.innerHTML = list.length ? list.map((c, i) => {
      const st = statusOf(c);
      const done = st !== "nao_enviada";
      const hasWa = /wa\.me\/\d/.test(kzWaHref(c));
      return "<article class=\"kz-day-row" + (done ? " done" : "") + "\"><div class=\"kz-pos\">" + (i + 1) + "</div><div>" +
        "<button class=\"kz-name\" type=\"button\" data-goto=\"" + esc(c.id) + "\">" + esc(c.name) + "</button>" +
        "<div class=\"kz-meta\">" + esc(c.city || "") + " · " + esc(c.sector || "") + "</div>" +
        "<div class=\"kz-badges\">" + (c.prioridade_envio ? "<span class=\"badge b-gold\">" + esc(c.prioridade_envio) + "</span>" : "") +
        "<span class=\"badge b-mut\">Prioridade " + esc((kzPrioLabel[c.priority] || c.priority || "—").toLowerCase()) + "</span>" +
        verdictHtml(c) + "<span class=\"badge st-" + st + "\">" + esc(STATUS_LABELS[st]) + "</span>" +
        "<span class=\"badge b-mut\">" + esc(REC_LABELS[c.recomendacao] || "produto a definir") + "</span>" +
        (hasWa ? "<span class=\"badge b-live\">WhatsApp verificado</span>" : "<span class=\"badge b-warn\">WhatsApp a escolher no envio</span>") + "</div>" +
        "<div class=\"kz-acts\">" +
        "<button class=\"btn btn-sm\" type=\"button\" data-copy-msg=\"" + esc(c.id) + "\">Copiar mensagem</button>" +
        "<a class=\"btn btn-sm btn-wa\" href=\"" + esc(kzWaHref(c)) + "\" target=\"_blank\" rel=\"noopener\" data-track=\"whatsapp_fila_dia\">Abrir WhatsApp</a>" +
        (done ? "<button class=\"btn btn-sm\" type=\"button\" data-kz-undo=\"" + esc(c.id) + "\">Desfazer envio</button>" : "<button class=\"btn btn-sm btn-lancado\" type=\"button\" data-kz-sent=\"" + esc(c.id) + "\">Marcar como enviada</button>") +
        "</div>" +
        "<details class=\"kz-msg\"><summary>Ver mensagem</summary><p>" + esc(c.mensagem_abordagem) + "</p></details>" +
        "</div></article>";
    }).join("") : "<div class=\"card\" style=\"text-align:center;color:var(--mut)\">Nenhuma empresa pendente com mensagem pronta.</div>";
  }
  function kzExportCsv() {
    const rows = STATE.companies.filter((c) => statusOf(c) !== "nao_enviada" || MARKS[c.id]);
    const cell = (v) => "\"" + String(v ?? "").replace(/"/g, "\"\"") + "\"";
    const lines = [["id", "empresa", "cidade", "segmento", "prioridade", "status", "marcada_neste_aparelho_em", "origem"].map(cell).join(";")];
    rows.forEach((c) => lines.push([c.id, c.name, c.city, c.sector, c.priority, statusOf(c), MARKS[c.id] && MARKS[c.id].lancado_em || "", MARKS[c.id] ? "aparelho" : "arquivo"].map(cell).join(";")));
    const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "propus-enviadas-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    showToast("CSV exportado com " + rows.length + " empresas enviadas ou fechadas.");
  }
  function kzRefreshMarks() {
    saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel();
  }

  const _kzExec = renderExecPanel;
  renderExecPanel = function () { _kzExec(); kzRenderKpis(); kzRenderDay(); };

  if ($("kzFilters")) $("kzFilters").addEventListener("change", (e) => {
    const map = { kzCity: "city", kzSector: "sector", kzVerdict: "verdict", kzPrio: "prio", kzProd: "prod", kzStat: "stat" };
    const k = map[e.target.id]; if (!k) return;
    kzF[k] = e.target.value; kzPipePage = 1; renderPipeline();
  });
  if ($("pipeSearch")) $("pipeSearch").addEventListener("input", () => { kzPipePage = 1; });
  if ($("stageChips")) $("stageChips").addEventListener("click", () => { kzPipePage = 1; setTimeout(renderPipeline, 0); });
  if ($("statusChips")) $("statusChips").addEventListener("click", () => { kzPipePage = 1; setTimeout(renderPipeline, 0); });
  if ($("onlyCockpit")) $("onlyCockpit").addEventListener("change", () => { kzPipePage = 1; setTimeout(renderPipeline, 0); });
  if ($("kzPipePager")) $("kzPipePager").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kzpipe]"); if (!b) return;
    kzPipePage += b.dataset.kzpipe === "next" ? 1 : -1; if (kzPipePage < 1) kzPipePage = 1;
    renderPipeline(); $("pipeline").scrollIntoView({ block: "start" });
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-kzcl]"); if (!b) return;
    kzClientsPage += b.dataset.kzcl === "next" ? 1 : -1; if (kzClientsPage < 1) kzClientsPage = 1;
    renderClients();
  });
  ["clientsSearch"].forEach((id) => { if ($(id)) $(id).addEventListener("input", () => { kzClientsPage = 1; setTimeout(renderClients, 0); }); });
  if ($("clientsStatus")) $("clientsStatus").addEventListener("click", () => { kzClientsPage = 1; setTimeout(renderClients, 0); });
  if ($("execGrid")) $("execGrid").addEventListener("click", () => { kzClientsPage = 1; setTimeout(renderClients, 0); });
  if ($("kzDayN")) $("kzDayN").addEventListener("change", kzRenderDay);
  if ($("kzDayDone")) $("kzDayDone").addEventListener("change", kzRenderDay);

  // ===== Tabela de preços 2027 e projeções =====
  const P27 = {"mainBefore": "<div class=\"mrr-avg\" id=\"mrrMediaAptas\" role=\"region\" aria-labelledby=\"h-mrr-media\"><div class=\"mrr-avg-head\"><h3 id=\"h-mrr-media\">Média de mensalidade por empresa · real e projetada</h3><span class=\"mrr-avg-tag\">tabela 2027</span></div><dl class=\"mrr-avg-grid\"><div class=\"mrr-avg-item mrr-avg-real\"><dt>Média real dos contratos</dt><dd class=\"mrr-avg-v\">__MEDIA_REAL__</dd><dd class=\"mrr-avg-s\">__MEDIA_REAL_DET__</dd></div><div class=\"mrr-avg-item mrr-avg-avg\"><dt>Média projetada (tabela 2027)</dt><dd class=\"mrr-avg-v\">__MEDIA_PROJ__/mês</dd><dd class=\"mrr-avg-s\">estimativa · média simples de 15 mensalidades aprovadas: R$ 9.739 ÷ 15</dd></div><div class=\"mrr-avg-item mrr-avg-count\"><dt>Empresas aptas</dt><dd class=\"mrr-avg-v\">__APTAS__</dd><dd class=\"mrr-avg-s\">base da estimativa de potencial</dd></div><div class=\"mrr-avg-item mrr-avg-month\"><dt>Total estimado por mês</dt><dd class=\"mrr-avg-v\">__AVG_MONTH__/mês</dd><dd class=\"mrr-avg-s\">estimativa: empresas aptas × média projetada (tabela 2027)</dd></div><div class=\"mrr-avg-item mrr-avg-year\"><dt>Total estimado por ano</dt><dd class=\"mrr-avg-v\">__AVG_YEAR__/ano</dd><dd class=\"mrr-avg-s\">estimativa: total mensal × 12 meses</dd></div></dl>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Estimativa com base na tabela 2027 aprovada: site institucional refinado, cockpit de entrada, cockpit profissional, cockpit completo e automação com IA (WhatsApp), cada um em pequeno, médio e grande porte. Cada mensalidade tem o mesmo peso. Não entram a manutenção avulsa de site, o Kit digital, implantações e pagamentos únicos.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Teto teórico: pressupõe que todas as __APTAS__ empresas aptas assinam um plano mensal pela média projetada. Não é receita contratada nem promessa de resultado. Valores brutos, somente mensalidades, sem implantação, impostos ou custos.</p>\n<details class=\"mrr-det\" id=\"p27detMedia\"><summary>Ver as 15 mensalidades usadas na média projetada</summary><div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Serviço</th><th scope=\"col\">Pequeno</th><th scope=\"col\">Médio</th><th scope=\"col\">Grande</th></tr></thead><tbody><tr><th scope=\"row\">Site institucional refinado (interativo)</th><td>R$ 179</td><td>R$ 197</td><td>R$ 247</td></tr><tr><th scope=\"row\">Cockpit de entrada</th><td>R$ 197</td><td>R$ 247</td><td>R$ 297</td></tr><tr><th scope=\"row\">Cockpit profissional</th><td>R$ 347</td><td>R$ 397</td><td>R$ 497</td></tr><tr><th scope=\"row\">Cockpit completo com integrações (site incluso)</th><td>R$ 1.200</td><td>R$ 1.800</td><td>R$ 2.400</td></tr><tr><th scope=\"row\">Automação com IA (WhatsApp, atendimento, follow-up)</th><td>R$ 347</td><td>R$ 497</td><td>R$ 890</td></tr></tbody></table></div></details>\n<div id=\"p27AvisoBase\"></div>\n<details class=\"mrr-det\" id=\"p27det1\"><summary>Ver composição anterior por serviço e porte (referência de 8.100 empresas)</summary>\n<p class=\"mrr-avg-note\">Cálculo anterior, preservado apenas como referência: R$ 191,35/mês por empresa, ou R$ 1.549.973,00/mês para 8.100 empresas. Cada empresa usava o serviço registrado na própria ficha: 5.873 com mensalidade e 2.227 só com pagamento único. Não entra na estimativa atual.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Serviço</th><th scope=\"col\">Empresas</th><th scope=\"col\">Por mês</th><th scope=\"col\">Por ano</th></tr></thead><tbody><tr><th scope=\"row\">Cockpit completo com integrações (site incluso)</th><td>248</td><td>R$ 456.000,00</td><td>R$ 5.472.000,00</td></tr><tr><th scope=\"row\">Site institucional refinado (interativo)</th><td>1.554</td><td>R$ 278.324,00</td><td>R$ 3.339.888,00</td></tr><tr><th scope=\"row\">Cockpit/projeto da fila</th><td>5</td><td>R$ 11.597,00</td><td>R$ 139.164,00</td></tr><tr><th scope=\"row\">Cockpit profissional</th><td>15</td><td>R$ 5.405,00</td><td>R$ 64.860,00</td></tr><tr><th scope=\"row\">Cockpit de entrada</th><td>4.051</td><td>R$ 798.647,00</td><td>R$ 9.583.764,00</td></tr><tr><th scope=\"row\">Plano de pagamento único</th><td>2.227</td><td>R$ 0,00</td><td>R$ 0,00</td></tr></tbody></table></div>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Porte</th><th scope=\"col\">Empresas</th><th scope=\"col\">Por mês</th></tr></thead><tbody><tr><th scope=\"row\">Pequeno/local</th><td>7.840</td><td>R$ 1.101.380,00</td></tr><tr><th scope=\"row\">Grande</th><td>28</td><td>R$ 64.447,00</td></tr><tr><th scope=\"row\">Médio</th><td>232</td><td>R$ 384.146,00</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Implantações e pagamentos únicos, fora do potencial mensal: R$ 7.426.410 estimados em uma única cobrança.</p>\n</details>\n", "mainAfter": "</div>", "extra": "<section class=\"mrr-avg\" id=\"projecao2027\" aria-label=\"Projeção 6 meses (05/01–30/06)\"><div class=\"mrr-avg-head\"><h3>Projeção 6 meses (05/01–30/06)</h3><span class=\"mrr-avg-tag\">tabela 2027</span></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Estimativa, não promessa de resultado. O teste real começa em 05/01/2027. Calendário do cockpit: 95 dias de envio, 15 deles até 02/02. Mesmas taxas da versão 2 do diagnóstico.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Cenário</th><th scope=\"col\">Contatos em 02/02</th><th scope=\"col\">02/02/2027</th><th scope=\"col\">31/03/2027</th><th scope=\"col\">30/06/2027</th><th scope=\"col\">% da meta</th></tr></thead><tbody><tr><th scope=\"row\">Conservador · 6/dia</th><td>90</td><td>0 fech.<br>R$ 0/mês</td><td>0,34 fech.<br>R$ 88/mês</td><td>0,87 fech.<br>R$ 225/mês</td><td>0,4%</td></tr><tr><th scope=\"row\">Base · 12/dia</th><td>180</td><td>1,0 fech.<br>R$ 649/mês</td><td>3,2 fech.<br>R$ 1.350/mês</td><td>6,5 fech.<br>R$ 2.449/mês</td><td>4,2%</td></tr><tr><th scope=\"row\">Otimista · 18/dia</th><td>270</td><td>2,0 fech.<br>R$ 1.299/mês</td><td>10,1 fech.<br>R$ 4.454<br>com reajuste: R$ 4.458 a R$ 4.460/mês</td><td>22,8 fech.<br>R$ 9.397<br>com reajuste: R$ 10.015 a R$ 10.332/mês</td><td>16,2% a 17,8%</td></tr><tr><th scope=\"row\">Conservador · 24/dia</th><td>360</td><td>0 fech.<br>R$ 0/mês</td><td>1,3 fech.<br>R$ 351/mês</td><td>3,5 fech.<br>R$ 900/mês</td><td>1,6%</td></tr><tr><th scope=\"row\">Base · 24/dia</th><td>360</td><td>1,0 fech.<br>R$ 649/mês</td><td>5,3 fech.<br>R$ 2.052/mês</td><td>12,1 fech.<br>R$ 4.249<br>com reajuste: R$ 4.317 a R$ 4.350/mês</td><td>7,3% a 7,5%</td></tr><tr><th scope=\"row\">Otimista · 24/dia</th><td>360</td><td>2,0 fech.<br>R$ 1.299/mês</td><td>12,8 fech.<br>R$ 5.506<br>com reajuste: R$ 5.615 a R$ 5.669/mês</td><td>29,7 fech.<br>R$ 12.097<br>com reajuste: R$ 13.282 a R$ 13.903/mês</td><td>20,9% a 24,0%</td></tr><tr><th scope=\"row\">Primeway · linha separada</th><td>—</td><td>R$ 1.800/mês · fechado, já incluído na receita contratada</td><td>R$ 1.800/mês · fechado, já incluído na receita contratada</td><td>R$ 1.800/mês · fechado, já incluído na receita contratada</td><td>3,1% adicionais</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Estimativa: média projetada (tabela 2027) de R$ 649,27 por cliente recorrente (R$ 9.739 ÷ 15 mensalidades aprovadas). O percentual de fechamentos que vira assinatura é aplicado separadamente.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Taxas conservador / base / otimista: contato → resposta 5% / 10% / 15%; resposta → reunião 25% / 30% / 40%; reunião → fechamento 15% / 20% / 25%. Conversão total: 0,19% / 0,60% / 1,50%. Fechamentos vindos das 23 empresas que aguardam retorno: 0 / 1 / 2, a partir de fevereiro. Parte recorrente dos novos fechamentos: 40% / 50% / 60%. Ciclo de 1 mês, sem cancelamentos; Vega e Sankyu fora. Até 30/06, chegam a 10 fechamentos somente o otimista (18/dia), o base (24/dia) e o otimista (24/dia).</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Em 02/02, nenhum novo contato terá completado 1 mês; esse marco deve ser avaliado por respostas e reuniões.</p>\n<details class=\"mrr-det\" id=\"p27det2\"><summary>Ver complemento: ticket da primeira fila</summary>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">A primeira fila tem empresas de ticket maior: média de R$ 1.234,00 entre as 324 com mensalidade. A tabela abaixo é só uma sensibilidade, supondo que todos os contatos até junho tenham o mesmo ticket dessa fila; isso não está garantido.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Cenário</th><th scope=\"col\">30/06 sem reajuste</th><th scope=\"col\">30/06 com +10%</th><th scope=\"col\">30/06 com +15%</th></tr></thead><tbody><tr><th scope=\"row\">Conservador · 6/dia</th><td>R$ 428</td><td>R$ 428</td><td>R$ 428</td></tr><tr><th scope=\"row\">Base · 12/dia</th><td>R$ 4.655</td><td>R$ 4.655</td><td>R$ 4.655</td></tr><tr><th scope=\"row\">Otimista · 18/dia</th><td>R$ 17.861</td><td>R$ 19.035</td><td>R$ 19.638</td></tr><tr><th scope=\"row\">Conservador · 24/dia</th><td>R$ 1.710</td><td>R$ 1.710</td><td>R$ 1.710</td></tr><tr><th scope=\"row\">Base · 24/dia</th><td>R$ 8.075</td><td>R$ 8.204</td><td>R$ 8.269</td></tr><tr><th scope=\"row\">Otimista · 24/dia</th><td>R$ 22.992</td><td>R$ 25.244</td><td>R$ 26.423</td></tr></tbody></table></div>\n</details>\n<details class=\"mrr-det\" id=\"p27det3\"><summary>Ver degraus de preço de 0 a 100 clientes</summary>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Regra 2027: a cada 10 fechamentos pagos, o preço para clientes novos sobe 10% a 15%, acumulado sobre o preço anterior, sem teto. Clientes antigos mantêm o preço contratado, somente com reajuste anual por índice. A tabela usa como referência clientes todos recorrentes; no modelo dos cenários, todo fechamento pago, inclusive avulso, conta para o lote de 10, assumindo que todos os fechamentos simulados sejam pagos.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Clientes</th><th scope=\"col\">Preço inicial</th><th scope=\"col\">Preço de entrada +10%</th><th scope=\"col\">Preço de entrada +15%</th><th scope=\"col\">Mensal acumulado no fim do degrau +10%</th><th scope=\"col\">Mensal acumulado no fim do degrau +15%</th></tr></thead><tbody><tr><th scope=\"row\">0 a 10</th><td>R$ 649,27</td><td>R$ 649,27</td><td>R$ 649,27</td><td>R$ 6.493</td><td>R$ 6.493</td></tr><tr><th scope=\"row\">10 a 20</th><td>R$ 649,27</td><td>R$ 714,19</td><td>R$ 746,66</td><td>R$ 13.635</td><td>R$ 13.959</td></tr><tr><th scope=\"row\">20 a 30</th><td>R$ 649,27</td><td>R$ 785,61</td><td>R$ 858,66</td><td>R$ 21.491</td><td>R$ 22.546</td></tr><tr><th scope=\"row\">30 a 40</th><td>R$ 649,27</td><td>R$ 864,17</td><td>R$ 987,45</td><td>R$ 30.132</td><td>R$ 32.420</td></tr><tr><th scope=\"row\">40 a 50</th><td>R$ 649,27</td><td>R$ 950,59</td><td>R$ 1.135,57</td><td>R$ 39.638</td><td>R$ 43.776</td></tr><tr><th scope=\"row\">50 a 60</th><td>R$ 649,27</td><td>R$ 1.045,65</td><td>R$ 1.305,91</td><td>R$ 50.095</td><td>R$ 56.835</td></tr><tr><th scope=\"row\">60 a 70</th><td>R$ 649,27</td><td>R$ 1.150,22</td><td>R$ 1.501,79</td><td>R$ 61.597</td><td>R$ 71.853</td></tr><tr><th scope=\"row\">70 a 80</th><td>R$ 649,27</td><td>R$ 1.265,24</td><td>R$ 1.727,06</td><td>R$ 74.249</td><td>R$ 89.124</td></tr><tr><th scope=\"row\">80 a 90</th><td>R$ 649,27</td><td>R$ 1.391,76</td><td>R$ 1.986,12</td><td>R$ 88.167</td><td>R$ 108.985</td></tr><tr><th scope=\"row\">90 a 100</th><td>R$ 649,27</td><td>R$ 1.530,94</td><td>R$ 2.284,04</td><td>R$ 103.476</td><td>R$ 131.825</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Data estimada para completar cada degrau, contando fechamentos pagos. Datas após 06/2027 extrapolam o mesmo ritmo e exigem novos prospectos quando a base atual acabar.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Ao completar</th><th scope=\"col\">Conservador · 6/dia</th><th scope=\"col\">Base · 12/dia</th><th scope=\"col\">Otimista · 18/dia</th><th scope=\"col\">Conservador · 24/dia</th><th scope=\"col\">Base · 24/dia</th><th scope=\"col\">Otimista · 24/dia</th></tr></thead><tbody><tr><th scope=\"row\">10</th><td>08/2031</td><td>09/2027</td><td>03/2027</td><td>03/2028</td><td>05/2027</td><td>03/2027</td></tr><tr><th scope=\"row\">20</th><td>02/2036</td><td>06/2028</td><td>06/2027</td><td>05/2029</td><td>10/2027</td><td>05/2027</td></tr><tr><th scope=\"row\">30</th><td>09/2040</td><td>02/2029</td><td>08/2027</td><td>06/2030</td><td>02/2028</td><td>06/2027</td></tr><tr><th scope=\"row\">40</th><td>03/2045</td><td>11/2029</td><td>10/2027</td><td>08/2031</td><td>06/2028</td><td>08/2027</td></tr><tr><th scope=\"row\">50</th><td>10/2049</td><td>07/2030</td><td>01/2028</td><td>10/2032</td><td>10/2028</td><td>10/2027</td></tr><tr><th scope=\"row\">60</th><td>04/2054</td><td>04/2031</td><td>03/2028</td><td>11/2033</td><td>03/2029</td><td>12/2027</td></tr><tr><th scope=\"row\">70</th><td>11/2058</td><td>12/2031</td><td>05/2028</td><td>01/2035</td><td>07/2029</td><td>01/2028</td></tr><tr><th scope=\"row\">80</th><td>05/2063</td><td>09/2032</td><td>07/2028</td><td>02/2036</td><td>11/2029</td><td>03/2028</td></tr><tr><th scope=\"row\">90</th><td>11/2067</td><td>05/2033</td><td>10/2028</td><td>04/2037</td><td>04/2030</td><td>05/2028</td></tr><tr><th scope=\"row\">100</th><td>06/2072</td><td>02/2034</td><td>12/2028</td><td>06/2038</td><td>08/2030</td><td>06/2028</td></tr></tbody></table></div>\n</details>\n<details class=\"mrr-det\" id=\"p27det4\"><summary>Ver regra 2027 por faturamento do cliente</summary>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Regra 2027 · faturamento anual do cliente: referência proposta de +10% do preço-base a cada R$ 5 milhões, sem teto. A tabela 2027 já diferencia pequeno, médio e grande; para não cobrar o porte duas vezes, os degraus adicionais começam acima de R$ 10 milhões (primeiro em R$ 15 milhões, depois R$ 20 milhões etc.). Fórmula: preço = base × [1 + 10% × degraus]. É um acréscimo linear porque +10% compostos a cada R$ 5 milhões tornariam o preço inviável muito rápido.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Referência de mercado: o estudo de preços registra painéis simples de R$ 8 a 25 mil, painéis com integrações de R$ 25 a 60 mil e avançados de R$ 60 a 120 mil (Inovaccio, 2026). Esses valores justificam cobrar mais de operações maiores, mas são custos de projeto, não mensalidades; o degrau de 10% é uma hipótese a testar.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Nas faixas registradas foi usado o limite inferior, e em alguns intervalos numéricos, o ponto médio. Sem faturamento, usa-se proxy de porte, marcado como estimativa. Vale somente para novas contratações; as 357 minutas mantêm seus valores.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Cálculo</th><th scope=\"col\">Por mês</th><th scope=\"col\">Por ano</th></tr></thead><tbody><tr><th scope=\"row\">Média projetada (tabela 2027) · 7.200 empresas</th><td>R$ 4.674.720,00</td><td>R$ 56.096.640,00</td></tr><tr><th scope=\"row\">Média projetada + acréscimo proporcional por faturamento, preservando o ajuste anterior da fila</th><td>R$ 7.408.474,39</td><td>R$ 88.901.692,63</td></tr><tr><th scope=\"row\">Média projetada + acréscimo proporcional por faturamento aplicado a todas</th><td>R$ 7.495.913,04</td><td>R$ 89.950.956,53</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note mrr-avg-warn\" style=\"margin:7px 0\">Atenção: Cotracarg passaria de R$ 1.800 para R$ 3.960/mês; Freitas Distribuidora passaria de R$ 2.400 para R$ 25.920/mês; Veolia Serviços Ambientais Brasil (CLE Brasil) passaria de R$ 2.400 para R$ 134.880/mês; Rumo Malha Sul S.A. passaria de R$ 2.400 para R$ 673.920/mês. Para grupos muito grandes, confira o escopo real antes de apresentar proposta.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Cenário</th><th scope=\"col\">30/06: tabela + reajustes</th><th scope=\"col\">30/06: também com regra por faturamento</th></tr></thead><tbody><tr><th scope=\"row\">Conservador · 6/dia</th><td>R$ 225</td><td>R$ 357</td></tr><tr><th scope=\"row\">Base · 12/dia</th><td>R$ 2.449</td><td>R$ 3.881</td></tr><tr><th scope=\"row\">Otimista · 18/dia</th><td>R$ 10.015 a R$ 10.332</td><td>R$ 15.872 a R$ 16.375</td></tr><tr><th scope=\"row\">Conservador · 24/dia</th><td>R$ 900</td><td>R$ 1.426</td></tr><tr><th scope=\"row\">Base · 24/dia</th><td>R$ 4.317 a R$ 4.350</td><td>R$ 6.841 a R$ 6.895</td></tr><tr><th scope=\"row\">Otimista · 24/dia</th><td>R$ 13.282 a R$ 13.903</td><td>R$ 21.049 a R$ 22.033</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">A combinação multiplica o ajuste por porte pelos reajustes acumulados a cada 10 fechamentos pagos, só para clientes novos. Estimativa: os cenários acima partem da média projetada (tabela 2027) e mantêm o acréscimo proporcional calculado anteriormente para o faturamento dos clientes. Os exemplos individuais de Cotracarg, Freitas Distribuidora e Veolia continuam usando os preços registrados para essas empresas.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Outra leitura possível, como regra futura: aplicar um degrau a cada R$ 5 milhões de faturamento acumulado da própria Propus; nenhum cenário atual alcança esse patamar em 6 meses.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Kaizen: a cada patamar, de 10 fechamentos pagos ou de R$ 5 milhões de faturamento do cliente, revisar preço, processo e conversão. Se a conversão cair, revisar a oferta antes de avançar; nunca acrescentar receita sem preço aceito e pagamento.</p>\n</details>\n<details class=\"mrr-det\" id=\"p27det5\"><summary>Ver o que exige a meta de R$ 58 mil/mês em 30/06</summary>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Estimativa sem reajuste, com a média projetada (tabela 2027) de R$ 649,27 por cliente recorrente: 90 clientes recorrentes, cerca de 15,0 por mês. Considerando também fechamentos avulsos:</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Taxas</th><th scope=\"col\">Fechamentos sem reajuste</th><th scope=\"col\">Contatos/dia sem reajuste</th><th scope=\"col\">Fechamentos com reajustes de 15% a 10%</th><th scope=\"col\">Contatos/dia com reajustes</th><th scope=\"col\">Contatos/dia com ticket da fila, sem reajuste</th></tr></thead><tbody><tr><th scope=\"row\">Conservador</th><td>224 (37,3/mês)</td><td>1.552</td><td>106 a 124</td><td>735 a 859</td><td>818</td></tr><tr><th scope=\"row\">Base</th><td>178 (29,7/mês)</td><td>384</td><td>93 a 108</td><td>200 a 232</td><td>202</td></tr><tr><th scope=\"row\">Otimista</th><td>148 (24,7/mês)</td><td>127</td><td>84 a 95</td><td>71 a 81</td><td>66</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Contatos distribuídos nos 77 dias de envio cujos contatos ainda completam o ciclo de 1 mês até 30/06. O teto atual é de 24 contatos por dia. As taxas foram mantidas mesmo com preços maiores; na prática, preços maiores podem reduzir a conversão.</p>\n</details>\n</section>\n<section class=\"mrr-avg\" id=\"simulacao7200\" aria-label=\"Simulação meta 7.200 clientes (05/01–30/06)\"><div class=\"mrr-avg-head\"><h3>Simulação meta 7.200 clientes (05/01–30/06)</h3><span class=\"mrr-avg-tag\">tabela 2027</span></div>\n<p class=\"mrr-avg-note mrr-avg-warn\" style=\"margin:7px 0\">Inviável no ritmo atual. Fechar 7.200 clientes em 6 meses exigiria 1.200 fechamentos por mês, ou 75,8 por dia de envio. No melhor cenário, seriam cerca de 102 anos mantendo as mesmas taxas e encontrando continuamente novos prospectos.</p>\n<dl class=\"mrr-avg-grid\" style=\"margin-top:12px\"><div class=\"mrr-avg-item mrr-avg-month\"><dt>Fechamentos por mês</dt><dd class=\"mrr-avg-v\">1.200</dd><dd class=\"mrr-avg-s\">7.200 ÷ 6 meses</dd></div><div class=\"mrr-avg-item mrr-avg-count\"><dt>Fechamentos por dia de envio</dt><dd class=\"mrr-avg-v\">75,8</dd><dd class=\"mrr-avg-s\">7.200 ÷ 95 dias</dd></div><div class=\"mrr-avg-item mrr-avg-avg\"><dt>Contatos/dia · taxa base</dt><dd class=\"mrr-avg-v\">12.632</dd><dd class=\"mrr-avg-s\">526 vezes o teto de 24/dia</dd></div><div class=\"mrr-avg-item mrr-avg-year\"><dt>Entrega</dt><dd class=\"mrr-avg-v\">121 + 69 pessoas</dd><dd class=\"mrr-avg-s\">implantação durante o semestre + atendimento recorrente ao final</dd></div></dl>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Taxas</th><th scope=\"col\">Conversão</th><th scope=\"col\">Contatos totais necessários</th><th scope=\"col\">Contatos/dia necessários</th><th scope=\"col\">Teto atual</th><th scope=\"col\">Quantas vezes o teto</th></tr></thead><tbody><tr><th scope=\"row\">Conservador</th><td>0,188%</td><td>3.840.000</td><td>40.422</td><td>24/dia</td><td>1.684×</td></tr><tr><th scope=\"row\">Base</th><td>0,600%</td><td>1.200.000</td><td>12.632</td><td>24/dia</td><td>526×</td></tr><tr><th scope=\"row\">Otimista</th><td>1,500%</td><td>480.000</td><td>5.053</td><td>24/dia</td><td>211×</td></tr></tbody></table></div>\n<h4 style=\"margin:16px 0 8px;font-size:.9rem;line-height:1.35;color:var(--txt,#e8edf5)\">Comparação com os cenários de 6 a 24 contatos por dia</h4>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Cenário</th><th scope=\"col\">Fechamentos até 30/06</th><th scope=\"col\">Média por mês</th><th scope=\"col\">Contatos/dia</th><th scope=\"col\">% da meta em 30/06</th><th scope=\"col\">Tempo para 7.200</th></tr></thead><tbody><tr><th scope=\"row\">Meta 7.200</th><td>7.200</td><td>1.200</td><td>5.053 a 40.422</td><td>7.200</td><td>6 meses</td></tr><tr><th scope=\"row\">Conservador · 6/dia</th><td>0,9</td><td>0,1</td><td>6</td><td>0,01%</td><td>3.265 anos</td></tr><tr><th scope=\"row\">Base · 12/dia</th><td>6,5</td><td>1,1</td><td>12</td><td>0,09%</td><td>510 anos</td></tr><tr><th scope=\"row\">Otimista · 18/dia</th><td>22,8</td><td>3,8</td><td>18</td><td>0,32%</td><td>136 anos</td></tr><tr><th scope=\"row\">Conservador · 24/dia</th><td>3,5</td><td>0,6</td><td>24</td><td>0,05%</td><td>816 anos</td></tr><tr><th scope=\"row\">Base · 24/dia</th><td>12,1</td><td>2,0</td><td>24</td><td>0,17%</td><td>255 anos</td></tr><tr><th scope=\"row\">Otimista · 24/dia</th><td>29,7</td><td>5,0</td><td>24</td><td>0,41%</td><td>102 anos</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Os prazos dos cenários são extrapolações matemáticas: supõem novos prospectos sem limite. Com 24 contatos por dia, as 7.200 empresas da base atual seriam todas contatadas em 300 dias de envio (cerca de 1,5 ano), mas poucas fechariam com as taxas atuais.</p>\n<h4 style=\"margin:16px 0 8px;font-size:.9rem;line-height:1.35;color:var(--txt,#e8edf5)\">Receita mensal acumulada, mês a mês, na meta de 7.200</h4>\n<p class=\"mrr-avg-note mrr-avg-warn\" style=\"margin:7px 0\">Simulação matemática: cada fechamento pago conta, inclusive os avulsos, e o reajuste acumulado vale só para os contratos seguintes. A coluna sem reajuste é uma estimativa: fechamentos acumulados × média projetada (tabela 2027) de R$ 649,27, supondo que todos os 7.200 clientes assinem um plano mensal. Os valores com reajuste são apenas o resultado da fórmula; não existe mercado demonstrado para esses preços.</p>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Mês</th><th scope=\"col\">Novos fechamentos</th><th scope=\"col\">Fechamentos acumulados</th><th scope=\"col\">Mensal sem reajuste</th><th scope=\"col\">Mensal com +10% a cada 10</th><th scope=\"col\">Mensal com +15% a cada 10</th></tr></thead><tbody><tr><th scope=\"row\">Jan/2027</th><td>985</td><td>985</td><td>R$ 639.699</td><td>R$ 778.298.904</td><td>R$ 4,15 × 10¹⁰</td></tr><tr><th scope=\"row\">Fev/2027</th><td>1.288</td><td>2.274</td><td>R$ 1.476.227</td><td>R$ 1,68 × 10¹⁴</td><td>R$ 2,74 × 10¹⁸</td></tr><tr><th scope=\"row\">Mar/2027</th><td>1.213</td><td>3.486</td><td>R$ 2.263.549</td><td>R$ 1,75 × 10¹⁹</td><td>R$ 6,29 × 10²⁵</td></tr><tr><th scope=\"row\">Abr/2027</th><td>1.364</td><td>4.851</td><td>R$ 3.149.285</td><td>R$ 7,77 × 10²⁴</td><td>R$ 1,20 × 10³⁴</td></tr><tr><th scope=\"row\">Mai/2027</th><td>985</td><td>5.836</td><td>R$ 3.788.984</td><td>R$ 9,31 × 10²⁸</td><td>R$ 1,15 × 10⁴⁰</td></tr><tr><th scope=\"row\">Jun/2027</th><td>1.364</td><td>7.200</td><td>R$ 4.674.720</td><td>R$ 4,12 × 10³⁴</td><td>R$ 2,18 × 10⁴⁸</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Com os dois ajustes (faturamento do cliente e lotes de 10), mantendo o acréscimo proporcional anterior por faturamento, a conta matemática de junho daria de R$ 6,53 × 10³⁴ a R$ 3,46 × 10⁴⁸ por mês. Até junho seriam 719 reajustes; o preço do último cliente seria multiplicado por 5,77 × 10²⁹ com +10%, ou 4,38 × 10⁴³ com +15%. A regra não tem teto, mas cada patamar precisa passar pela revisão Kaizen.</p>\n<details class=\"mrr-det\" id=\"p27det6\"><summary>Ver receita mensal dos cenários de 6 a 24, mês a mês</summary>\n<div class=\"mrr-tw\" tabindex=\"0\"><table class=\"mrr-tbl\"><thead><tr><th scope=\"col\">Cenário</th><th scope=\"col\">Jan</th><th scope=\"col\">Fev</th><th scope=\"col\">Mar</th><th scope=\"col\">Abr</th><th scope=\"col\">Mai</th><th scope=\"col\">Jun</th></tr></thead><tbody><tr><th scope=\"row\">Conservador · 6/dia</th><td>R$ 0</td><td>R$ 38</td><td>R$ 88</td><td>R$ 134</td><td>R$ 187</td><td>R$ 225</td></tr><tr><th scope=\"row\">Base · 12/dia</th><td>R$ 0</td><td>R$ 953</td><td>R$ 1.350</td><td>R$ 1.724</td><td>R$ 2.145</td><td>R$ 2.449</td></tr><tr><th scope=\"row\">Otimista · 18/dia</th><td>R$ 0</td><td>R$ 2.666</td><td>R$ 4.458 a R$ 4.460</td><td>R$ 6.309 a R$ 6.395</td><td>R$ 8.392 a R$ 8.572</td><td>R$ 10.015 a R$ 10.332</td></tr><tr><th scope=\"row\">Conservador · 24/dia</th><td>R$ 0</td><td>R$ 152</td><td>R$ 351</td><td>R$ 538</td><td>R$ 748</td><td>R$ 900</td></tr><tr><th scope=\"row\">Base · 24/dia</th><td>R$ 0</td><td>R$ 1.257</td><td>R$ 2.052</td><td>R$ 2.800</td><td>R$ 3.648 a R$ 3.652</td><td>R$ 4.317 a R$ 4.350</td></tr><tr><th scope=\"row\">Otimista · 24/dia</th><td>R$ 0</td><td>R$ 3.122</td><td>R$ 5.615 a R$ 5.669</td><td>R$ 8.083 a R$ 8.250</td><td>R$ 11.076 a R$ 11.492</td><td>R$ 13.282 a R$ 13.903</td></tr></tbody></table></div>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Cenários com reajustes de 10% a 15%. Primeway: R$ 1.800/mês fechado, primeiro pagamento em 15/01/2027; não somar esta linha novamente à receita contratada.</p>\n</details>\n<h4 style=\"margin:16px 0 8px;font-size:.9rem;line-height:1.35;color:var(--txt,#e8edf5)\">Capacidade de entrega exigida pela meta</h4>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Estimativa com as horas do estudo de preços: 115.636 horas de implantação no semestre (19.273 horas/mês), equivalentes a 121 pessoas em tempo integral. Ao final, mais 10.995 horas por mês para manter os clientes recorrentes, cerca de 69 pessoas. Premissa: 160 horas por pessoa/mês; não inclui equipe comercial nem gestão.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">O que mudaria o jogo (hipóteses a testar): começar pela primeira fila e pelo Tier A, cujo ticket é maior; ganhar vendas por indicação e parcerias com contadores, agências e associações; automatizar preparação e acompanhamento para reduzir horas; contratar ou formar equipe de implantação somente após os primeiros pagamentos. Para chegar a 7.200 em 6 meses, com a taxa otimista e sem os dois fechamentos iniciais já esperados, seria preciso multiplicar o teto atual por cerca de 211 vezes (5.053 contatos por dia). Exemplo: com a taxa base e um produto padronizado que reduzisse as horas de entrega pela metade, ainda seriam necessárias cerca de 61 pessoas de implantação e 35 de manutenção, além da equipe comercial.</p>\n<p class=\"mrr-avg-note\" style=\"margin:7px 0\">Próximo passo recomendado: conferir os pagamentos da Primeway e do Eng. Leonardo em 15/01, fazer follow-up das empresas que aguardam retorno e iniciar em 05/01 só com Tier A. Em 02/02, trocar as hipóteses pelas taxas reais observadas.</p>\n</section>"};
  let p27Prices = null, p27Failed = false, p27Loading = null;
  const p27Money = (v) => "R$ " + Number(v).toLocaleString("pt-BR", { minimumFractionDigits: Number.isInteger(Number(v)) ? 0 : 2, maximumFractionDigits: 2 });
  function p27LoadPrices() {
    if (p27Loading) return p27Loading;
    p27Loading = fetch("data/tabela-precos-2027.json?t=" + Date.now(), { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((d) => {
        if (!d || !Array.isArray(d.servicos) || !d.servicos.length) throw new Error("Tabela 2027 inválida");
        p27Prices = d; p27Failed = false;
      })
      .catch(() => { p27Prices = null; p27Failed = true; console.warn("Tabela 2027 indisponível; exibindo a tabela anterior."); })
      .then(() => { if (STATE) p27RenderPrices(); })
      .finally(() => { setTimeout(() => { p27Loading = null; }, 60000); });
    return p27Loading;
  }
  function p27RenderPrices() {
    const body = $("priceRows"); if (!body || !STATE) return;
    const box = body.closest("details");
    const table = body.closest("table");
    const summary = box && box.querySelector("summary");
    let extra = $("p27PriceExtra");
    if (!extra && box) {
      extra = document.createElement("div"); extra.id = "p27PriceExtra";
      extra.style.cssText = "padding:8px 0;font-size:.84rem;line-height:1.55;color:var(--txt,#e8edf5)";
      box.appendChild(extra);
    }
    const head = table && table.querySelector("thead tr");
    if (!p27Prices && !p27Failed) {
      if (summary) summary.textContent = "Tabela de preços 2027";
      body.innerHTML = '<tr><td colspan="3">Carregando a tabela 2027…</td></tr>';
      p27LoadPrices();
      return;
    }
    if (p27Prices) p27LoadPrices(); // revalida; o temporizador evita leituras repetidas
    if (!p27Prices) {
      if (summary) summary.textContent = "Tabela de preços sugeridos (tabela anterior)";
      if (head) head.innerHTML = "<tr><th>Item</th><th>Faixa de faturamento</th><th>Preço</th></tr>";
      body.innerHTML = (STATE.pricingTable || []).map((r) => "<tr><td>" + esc(r.item) + "</td><td>" + esc(r.faixa) + "</td><td><strong>" + esc(r.preco) + "</strong></td></tr>").join("");
      if (extra) extra.innerHTML = "<p>Não foi possível ler a tabela 2027. Exibindo a tabela anterior.</p>";
      p27LoadPrices();
      return;
    }
    const d = p27Prices;
    if (summary) summary.textContent = "Tabela de preços 2027 (aprovada pelo Ricardo)";
    if (head) head.innerHTML = "<tr><th>Serviço</th><th>Pequeno/local</th><th>Médio</th><th>Grande/industrial</th></tr>";
    const cell = (x) => {
      if (!x) return "—";
      const parts = [];
      if (typeof x.implantacao === "number") parts.push(p27Money(x.implantacao) + (typeof x.mensalidade === "number" ? " implantação" : " pagamento único"));
      if (typeof x.mensalidade === "number") parts.push(p27Money(x.mensalidade) + "/mês");
      return esc(parts.join(" + ") || "—");
    };
    body.innerHTML = d.servicos.map((r) => {
      if (typeof r.recomendado === "number") return "<tr><td>" + esc(r.servico) + "</td><td colspan=\"3\">" + esc(p27Money(r.recomendado)) + "</td></tr>";
      return "<tr><td><strong>" + esc(r.servico) + "</strong>" + (r.industria_acima_100mi_mensal ? "<br><small>Indústria acima de R$ 100 mi: " + esc(r.industria_acima_100mi_mensal) + "/mês</small>" : "") + "</td><td>" + cell(r.pequeno) + "</td><td>" + cell(r.medio) + "</td><td>" + cell(r.grande) + "</td></tr>";
    }).join("");
    if (extra) {
      const fa = d.faixas_cliente || {};
      const rules = Array.isArray(d.regra_reajuste) ? d.regra_reajuste : [];
      const names = Object.entries(d.nomenclatura_2027 || {});
      extra.innerHTML =
        "<p><strong>Faixas:</strong> pequeno: " + esc(fa.pequeno || "—") + "; médio: " + esc(fa.medio || "—") + "; grande: " + esc(fa.grande || "—") + ".</p>" +
        "<p><strong>Regra de reajuste 2027</strong></p><ul>" + rules.map((r) => "<li>" + esc(r) + "</li>").join("") +
        "<li>Os reajustes de 10% a 15% a cada lote de 10 fechamentos pagos acumulam um sobre o outro, sem teto, somente para clientes novos.</li>" +
        "<li>Ajuste por porte, somado ao anterior: +10% do preço-base a cada R$ 5 milhões de faturamento anual do cliente, sem teto. Para não duplicar as faixas da tabela, os degraus adicionais começam em R$ 15 milhões (após a faixa média). Sem faturamento registrado, o porte é estimado até confirmação.</li>" +
        "<li>Kaizen: a cada patamar, revisar preço, processo e conversão. Clientes antigos mantêm o preço contratado, com apenas o reajuste anual por índice.</li></ul>" +
        (names.length ? "<p><strong>Nomes dos planos em 2027</strong></p><ul>" + names.map(([k,v]) => "<li>" + esc(k) + " → " + esc(v) + "</li>").join("") + "</ul>" : "");
    }
  }

  // ===== Kaizen 31/12: receita mensal =====
  const MRR_PROB = { fechamento: 0.8, respondeu: 0.4, enviada: 0.15, material: 0.05 };
  function mrrHas(c) { return Object.prototype.hasOwnProperty.call(c, "mensalidade_proposta"); }
  function mrrFee(c) { const v = c.mensalidade_proposta; return typeof v === "number" && isFinite(v) ? v : null; }
  function mrrContracted(c) {
    if (c.mensalidade_status === "mensalidade_em_fechamento") return false;
    return statusOf(c) === "fechada" && typeof c.mensalidade === "number" && c.mensalidade_status === "contratada";
  }
  function mrrStage(c) {
    if (mrrContracted(c)) return "fechada_outra";
    if (c.mensalidade_status === "mensalidade_em_fechamento" || (statusOf(c) === "fechada" && c.pagamento_pendente === true && c.negociado === true)) return "fechamento";
    if (statusOf(c) === "fechada") return "fechada_outra";
    if (retState(c) === "ok") return "respondeu";
    const sent = statusOf(c) === "enviada" || c.material_enviado === true || !!c.enviado_em;
    if (!sent) return "preparada";
    if (c.proposta_valores_enviada === true || (statusOf(c) === "enviada" && c.material_enviado !== true)) return "enviada";
    return "material";
  }
  function renderReceita() {
    const el = $("mrrPanel"); if (!el || !STATE) return;
    const cs = STATE.companies.filter(mrrHas);
    const brl = (v) => "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
    const contracted = STATE.companies.filter(mrrContracted);
    const mrr = contracted.reduce((a, c) => a + c.mensalidade, 0);
    const closing = cs.filter((c) => mrrStage(c) === "fechamento" && !mrrContracted(c));
    const closingSum = closing.reduce((a, c) => a + (typeof c.mensalidade === "number" ? c.mensalidade : (mrrFee(c) || 0)), 0);
    const impl = STATE.companies.filter((c) => typeof c.valor_implantacao === "number" && c.valor_implantacao_status === "fechado");
    const implSum = impl.reduce((a, c) => a + c.valor_implantacao, 0);
    const withFee = cs.filter((c) => mrrFee(c) !== null);
    const noFee = cs.filter((c) => mrrFee(c) === null);
    const sim = withFee.reduce((a, c) => a + mrrFee(c), 0);
    const defs = [
      ["fechamento", "Em fechamento", "negociado, aguardando confirmação ou pagamento", MRR_PROB.fechamento],
      ["respondeu", "Cliente respondeu / interessado", "deu retorno e ainda não fechou", MRR_PROB.respondeu],
      ["enviada", "Proposta enviada aguardando retorno", "proposta ou mensagem enviada, sem resposta", MRR_PROB.enviada],
      ["material", "Material enviado sem proposta de valores", "prévia, site ou cockpit enviado; valores ainda não propostos", MRR_PROB.material],
    ];
    const stages = defs.map(([k, l, d, p]) => {
      const list = cs.filter((c) => mrrStage(c) === k);
      const sum = list.reduce((a, c) => a + (k === "fechamento" && typeof c.mensalidade === "number" ? c.mensalidade : (mrrFee(c) || 0)), 0);
      return { k, l, d, p, list, sum, pond: sum * p };
    });
    const prep = cs.filter((c) => mrrStage(c) === "preparada");
    const prepSum = prep.reduce((a, c) => a + (mrrFee(c) || 0), 0);
    const other = cs.filter((c) => mrrStage(c) === "fechada_outra");
    const pond = mrr + stages.reduce((a, s) => a + s.pond, 0);
    const names = (list) => list.length ? list.map((c) => c.name.split(" · ")[0] + (mrrFee(c) !== null ? " (" + brl(mrrFee(c)) + "/mês)" : " (sem mensalidade definida)")).join("; ") : "nenhuma";
    const cards = [
      ["win", "Receita mensal contratada (MRR)", brl(mrr) + "/mês", contracted.length ? contracted.map((c) => c.name).join(", ") : "nenhum contrato mensal confirmado ainda"],
      ["apt", "Em fechamento", "+ " + brl(closingSum) + "/mês", closing.length ? closing.map((c) => c.name.split(" · ")[0]).join(", ") + " · negociado, a confirmar; não entra no MRR" : "nenhuma mensalidade em fechamento"],
      ["win", "Implantação fechada", brl(implSum), impl.length ? impl.map((c) => c.name.split(" · ")[0] + (c.pagamento_pendente ? " · pagamento pendente" : "")).join("; ") : "nenhuma implantação fechada"],
      ["sim", "Simulação: se todas as propostas fechassem", brl(sim) + "/mês", "simulação · " + withFee.length + " propostas com mensalidade · " + noFee.length + " sem mensalidade definida"],
      ["apt", "Previsão ponderada", brl(pond) + "/mês", "estimativa · MRR contratado + etapas do funil × probabilidade"],
    ];
    const maxStage = Math.max(1, ...stages.map((s) => s.sum));
    const stageHtml = stages.map((s, i) =>
      "<li class=\"mrr-stage s-" + s.k + "\"><div class=\"mrr-stage-top\"><span class=\"mrr-stage-n\">" + (i + 1) + "</span><strong>" + esc(s.l) + "</strong><span class=\"mrr-prob\">" + Math.round(s.p * 100) + "%</span></div>" +
      "<div class=\"mrr-bar\" aria-hidden=\"true\"><span style=\"width:" + (s.sum ? Math.max(3, Math.round(s.sum / maxStage * 100)) : 0) + "%\"></span></div>" +
      "<div class=\"mrr-stage-val\"><b>" + esc(brl(s.sum)) + "/mês</b><span>" + s.list.length + (s.list.length === 1 ? " empresa" : " empresas") + " · ponderado " + esc(brl(s.pond)) + "</span></div>" +
      "<p class=\"mrr-names\">" + esc(names(s.list)) + "</p><p class=\"mrr-desc\">" + esc(s.d) + "</p></li>").join("");
    const evoMax = Math.max(1, sim, pond, mrr + closingSum);
    const evo = [
      ["win", "Contratada", mrr],
      ["apt", "Contratada + em fechamento", mrr + closingSum],
      ["pond", "Previsão ponderada (estimativa)", pond],
      ["sim", "Simulação: todas as propostas", sim],
    ].map(([cls, l, v]) => "<div class=\"mrr-evo-row\"><span class=\"mrr-evo-l\">" + esc(l) + "</span><span class=\"mrr-evo-bar\" aria-hidden=\"true\"><span class=\"e-" + cls + "\" style=\"width:" + (v ? Math.max(1.5, v / evoMax * 100) : 0) + "%\"></span></span><b>" + esc(brl(v)) + "/mês</b></div>").join("");
    const tbl = cs.slice().sort((a, b) => (mrrFee(b) ?? -1) - (mrrFee(a) ?? -1) || String(a.name).localeCompare(String(b.name), "pt-BR")).map((c) => {
      const st = mrrStage(c);
      const lab = { fechamento: "Em fechamento", respondeu: "Cliente respondeu", enviada: "Proposta enviada", material: "Material enviado", preparada: "Preparada, não enviada", fechada_outra: "Fechada" }[st] || st;
      return "<tr><td>" + esc(c.name) + "</td><td>" + esc(lab) + "</td><td class=\"num\">" + (mrrFee(c) !== null ? esc(brl(mrrFee(c))) : "<span class=\"mrr-none\">sem mensalidade definida</span>") + "</td><td class=\"num\">" + (typeof c.implantacao_proposta === "number" ? esc(brl(c.implantacao_proposta)) : "—") + "</td><td class=\"src\">" + esc(c.mensalidade_fonte || "—") + "</td></tr>";
    }).join("");
    // Potencial hipotético pela tabela 2027: mesmo conjunto e mesmo critério do KPI "Aptas".
    const avgAptas = STATE.companies.filter(kzApta);
    const avgN = avgAptas.length;
    const avgHas = true;
    const p27Mensalidades = [179, 197, 247, 197, 247, 297, 347, 397, 497, 1200, 1800, 2400, 347, 497, 890];
    const avg = p27Mensalidades.reduce((a, v) => a + v, 0) / p27Mensalidades.length;
    const avgMonth = avg * avgN;
    const avgYear = avgMonth * 12;
    const mediaRealContratos = contracted.length ? mrr / contracted.length : null;
    const avgClosed = avgAptas.filter((c) => statusOf(c) === "fechada").length;
    const avgProposals = avgAptas.filter(mrrHas).length;
    const avgPending = avgAptas.filter((c) => String(c.risco || "").toLowerCase() === "pendente").length;
    const avgMoney = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const avgNum = (v) => v.toLocaleString("pt-BR");
    const avgTokens = {
      __APTAS__: avgNum(avgN),
      __MEDIA_REAL__: mediaRealContratos === null ? "—" : avgMoney(mediaRealContratos) + "/mês",
      __MEDIA_REAL_DET__: contracted.length ? avgNum(contracted.length) + (contracted.length === 1 ? " contrato mensal" : " contratos mensais") + " · " + avgMoney(mrr) + "/mês ÷ " + avgNum(contracted.length) : "nenhum contrato mensal confirmado",
      __MEDIA_PROJ__: avgMoney(avg),
      __AVG_MONTH__: avgMoney(avgMonth),
      __AVG_YEAR__: avgMoney(avgYear)
    };
    let avgHtml = (P27.mainBefore + P27.mainAfter).replace(/__(?:APTAS|MEDIA_REAL_DET|MEDIA_REAL|MEDIA_PROJ|AVG_MONTH|AVG_YEAR)__/g, (k) => esc(avgTokens[k]));

    // Meta definida pelo Ricardo: datas e alvo vêm do state; tudo o mais é recalculado.
    let metaInfo = null;
    if (avgPending) {
      avgHtml = avgHtml.slice(0, -6) + '<p class="mrr-avg-note mrr-avg-warn">Atenção: ' + esc(avgNum(avgPending)) + ' dessas empresas aptas ainda estão com análise de risco pendente. Confira o risco antes de abordá-las.</p></div>';
    }
    if (!kzExtra.length) {
      avgHtml = avgHtml.slice(0, -6) + '<p class="mrr-avg-note mrr-avg-warn">Atenção: agora há ' + esc(avgNum(avgN)) + ' empresas aptas carregadas (base ampliada não carregada). O total acima considera somente as empresas carregadas.</p></div>';
    }
    const meta = STATE.meta_6m;
    if (meta && typeof meta === "object") {
      const dayMs = 86400000;
      const parseDay = (s) => {
        if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
        const [y, m, d] = s.slice(0, 10).split("-").map(Number);
        const t = Date.UTC(y, m - 1, d);
        return Number.isFinite(t) ? t / dayMs : null;
      };
      const dayKey = (n) => new Date(n * dayMs).toISOString().slice(0, 10);
      const dayLabel = (n) => dayKey(n).split("-").reverse().join("/");
      const localDay = (date) => {
        const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
        const get = (k) => (parts.find((p) => p.type === k) || {}).value;
        return parseDay(get("year") + "-" + get("month") + "-" + get("day"));
      };
      const eventDay = (v) => {
        if (typeof v !== "string" || !v) return null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return parseDay(v);
        const t = new Date(v);
        return Number.isNaN(t.getTime()) ? null : localDay(t);
      };
      const start = parseDay(meta.inicio), end = parseDay(meta.fim);
      const target = Number(meta.alvo_aptas ?? meta.alvo_empresas);
      if (start !== null && end !== null && end > start && Number.isFinite(target) && target > 0) {
        const today = localDay(new Date());
        const totalDays = end - start;
        const before = today < start, after = today > end;
        const elapsed = Math.max(0, Math.min(totalDays, today - start));
        const remaining = Math.max(0, Math.min(totalDays, end - today));
        const avgTargetMonth = avgHas ? avg * target : (typeof meta.alvo_mensal === "number" ? meta.alvo_mensal : null);
        const avgTargetYear = avgTargetMonth === null ? null : avgTargetMonth * 12;
        const missingBase = Math.max(0, target - avgN);
        const closedList = avgAptas.filter((c) => statusOf(c) === "fechada");
        const nonConforming = STATE.companies.length - avgN;
        const goalRevenue = contracted.filter(kzApta).reduce((a, c) => a + c.mensalidade, 0);
        const closedCount = closedList.length;
        const contractedIds = new Set(contracted.map((c) => String(c.id)));
        const base = meta.base_inicial || {};
        const baseClosed = base.fechadas && typeof base.fechadas === "object" ? base.fechadas : {};
        const baseRevenue = Object.values(baseClosed).reduce((a, c) => a + (c && typeof c.receita_mensal === "number" ? c.receita_mensal : 0), 0);

        // Aniversários mensais do início, para calcular meses completos e frações.
        const startDate = new Date(start * dayMs);
        const anniversary = (i) => {
          const y = startDate.getUTCFullYear(), m = startDate.getUTCMonth() + i;
          const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
          return Date.UTC(y, m, Math.min(startDate.getUTCDate(), last)) / dayMs;
        };
        const monthPosition = (day) => {
          let i = 0;
          while (anniversary(i + 1) <= day) i++;
          return i + (day - anniversary(i)) / (anniversary(i + 1) - anniversary(i));
        };
        const totalMonths = monthPosition(end);
        const effectiveEnd = !before && !after && today === end ? 1 : 0;
        const paceDays = after ? 0 : Math.max(effectiveEnd, remaining);
        const remainingMonths = before ? totalMonths : after ? 0 : Math.max(0, totalMonths - monthPosition(today)) || (effectiveEnd ? totalMonths / totalDays : 0);
        const needClosed = Math.max(0, target - closedCount);
        const needRevenue = avgTargetMonth === null ? null : Math.max(0, avgTargetMonth - goalRevenue);

        const newClosed = closedList.filter((c) => {
          const explicit = eventDay(c.fechada_em || c.data_fechamento || c.fechamento_em);
          if (explicit !== null) return explicit >= start && explicit <= Math.min(today, end);
          return !before && !Object.prototype.hasOwnProperty.call(baseClosed, String(c.id));
        });
        const revenueAdded = Math.max(0, goalRevenue - baseRevenue);
        const activeDays = before ? 0 : Math.max(1, elapsed);
        const actualClosed = before ? 0 : newClosed.length;

        // Registro diário: histórico compartilhado do state + observações deste aparelho.
        const history = new Map();
        const addHistory = (h, source) => {
          if (!h || typeof h !== "object") return;
          const d = parseDay(h.data);
          if (d === null || d > today || typeof h.fechadas !== "number" || typeof h.receita_mensal !== "number") return;
          history.set(d, { dia: d, fechadas: h.fechadas, receita_mensal: h.receita_mensal, aptas: typeof h.aptas === "number" ? h.aptas : null, fonte: source });
        };
        const histKey = "propus_meta_6m_historico_" + meta.inicio + "_" + meta.fim;
        let localHistory = {};
        try {
          const saved = JSON.parse(localStorage.getItem(histKey) || "{}");
          if (saved && typeof saved === "object" && !Array.isArray(saved)) localHistory = saved;
        } catch (e) { localHistory = {}; }
        Object.values(localHistory).forEach((h) => addHistory(h, "aparelho"));
        if (Array.isArray(meta.historico)) meta.historico.forEach((h) => addHistory(h, "compartilhado"));

        let previous = null;
        if (!before) {
          const previousDays = [...history.keys()].filter((d) => d < Math.min(today, end + 1)).sort((a, b) => b - a);
          if (previousDays.length) previous = history.get(previousDays[0]);
          else previous = { dia: null, fechadas: Object.keys(baseClosed).length, receita_mensal: baseRevenue, aptas: typeof base.aptas === "number" ? base.aptas : null, fonte: "inicial" };
          if (!after) {
            localHistory[dayKey(today)] = { data: dayKey(today), fechadas: closedCount, receita_mensal: goalRevenue, aptas: avgN };
            try { localStorage.setItem(histKey, JSON.stringify(localHistory)); } catch (e) { /* armazenamento indisponível */ }
            if (!history.has(today) || history.get(today).fonte !== "compartilhado") history.set(today, { dia: today, fechadas: closedCount, receita_mensal: goalRevenue, aptas: avgN, fonte: "aparelho" });
          }
        }
        const currentDaily = after && history.has(end) ? history.get(end) : { fechadas: closedCount, receita_mensal: goalRevenue, aptas: avgN };
        if (after) {
          const older = [...history.keys()].filter((d) => d < end).sort((a, b) => b - a);
          previous = older.length ? history.get(older[0]) : { dia: null, fechadas: Object.keys(baseClosed).length, receita_mensal: baseRevenue, aptas: typeof base.aptas === "number" ? base.aptas : null, fonte: "inicial" };
        }

        const dec = (v, max = 1) => v.toLocaleString("pt-BR", { maximumFractionDigits: (max === 1 && v > 0 && v < 1) ? 2 : max });
        const pct = (a, b) => b > 0 ? a / b * 100 : 0;
        const pctLabel = (v) => (v > 0 && v < 0.01 ? "menos de 0,01%" : dec(v, v > 0 && v < 1 ? 2 : 1) + "%");
        const signed = (v, money = false) => (v > 0 ? "+" : v < 0 ? "−" : "") + (money ? avgMoney(Math.abs(v)) : avgNum(Math.abs(v)));
        const moneyOr = (v, suffix = "") => v === null ? "—" : avgMoney(v) + suffix;
        const daysLabel = (n) => avgNum(n) + (n === 1 ? " dia" : " dias");
        const item = (l, v, s = "", cls = "") => "<div class=\"mrr-avg-item " + cls + "\"><dt>" + esc(l) + "</dt><dd class=\"mrr-avg-v\">" + esc(v) + "</dd>" + (s ? "<dd class=\"mrr-avg-s\">" + esc(s) + "</dd>" : "") + "</div>";
        const bar = (l, value, max, text) => {
          const p = Math.max(0, pct(value, max));
          return "<div class=\"mrr-goal-progress\"><div class=\"mrr-goal-progress-top\"><span>" + esc(l) + "</span><b>" + esc(text) + " · " + esc(pctLabel(p)) + "</b></div><div class=\"mrr-goal-bar\" role=\"progressbar\" aria-label=\"" + esc(l) + "\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"" + Math.min(100, p).toFixed(2) + "\" aria-valuetext=\"" + esc(text + "; " + pctLabel(p)) + "\"><span style=\"width:" + Math.min(100, p).toFixed(3) + "%\"></span></div></div>";
        };
        const pace = (n) => after ? "prazo encerrado" : dec(n / remainingMonths, 1) + "/mês · " + dec(n / paceDays, 1) + "/dia";

        const periodLabel = dec(totalMonths, 1) + (totalMonths === 1 ? " mês" : " meses");
        const statusText = before ? "Começa em " + dayLabel(start) + " (em " + daysLabel(start - today) + ")" : after ? "Prazo encerrado em " + dayLabel(end) : today === end ? "Hoje é o último dia do prazo" : "Em andamento";
        let g = "<div class=\"mrr-goal\" id=\"mrrMeta6m\" role=\"region\" aria-labelledby=\"h-mrr-meta\">" +
          "<div class=\"mrr-avg-head\"><h3 id=\"h-mrr-meta\">Meta de " + esc(periodLabel) + " · " + esc(avgNum(target)) + " empresas aptas</h3><span class=\"mrr-avg-tag\">" + esc(dayLabel(start) + " a " + dayLabel(end)) + "</span></div>" +
          "<p class=\"mrr-goal-status\"><strong>" + esc(statusText) + "</strong> · " + esc(before ? daysLabel(remaining) + " de prazo contados a partir do início" : daysLabel(elapsed) + " decorridos · " + daysLabel(remaining) + " restantes") + "</p>";

        g += "<dl class=\"mrr-goal-grid\">" +
          item("Aptas atuais / meta de aptas", avgNum(avgN) + " / " + avgNum(target), "mesmo critério do KPI Aptas: sem restrição registrada e não evitadas") +
          item("Base total pesquisada", avgNum(STATE.companies.length), "aptas + não conformes ou descartadas; pode passar de " + avgNum(target)) +
          item("Não conformes", avgNum(nonConforming), "evitadas ou com restrição; não entram na meta nem na projeção") +
          "</dl><dl class=\"mrr-goal-grid\">" +
          item("Simulação com a base atual", moneyOr(avgHas ? avgMonth : null, "/mês"), moneyOr(avgHas ? avgYear : null, "/ano")) +
          item("Faltam para a base da meta", avgNum(missingBase), missingBase ? "empresas aptas a acrescentar à base" : "base da meta alcançada") +
          item("Meta de empresas aptas", avgNum(target), avgHas ? "estimativa · média projetada (tabela 2027): " + avgMoney(avg) + "/mês por empresa" : "sem média definida") +
          item("Simulação com a meta · por mês", moneyOr(avgTargetMonth, "/mês"), "média × " + avgNum(target) + " empresas aptas", "mrr-avg-month") +
          item("Simulação com a meta · por ano", moneyOr(avgTargetYear, "/ano"), "valor mensal da meta × 12", "mrr-avg-year") +
          "</dl>";

        g += "<div class=\"mrr-goal-bars\">" +
          bar("Aptas atuais / meta de aptas", avgN, target, avgNum(avgN) + " de " + avgNum(target)) +
          bar("Empresas aptas fechadas acumuladas", closedCount, target, avgNum(closedCount) + " de " + avgNum(target)) +
          (avgTargetMonth !== null ? bar("Receita mensal contratada", goalRevenue, avgTargetMonth, avgMoney(goalRevenue) + " de " + avgMoney(avgTargetMonth)) : "") +
          bar("Tempo decorrido", elapsed, totalDays, daysLabel(elapsed) + " de " + avgNum(totalDays)) +
          "</div>";

        g += "<dl class=\"mrr-goal-grid\">" +
          item("Ritmo necessário para fechar", after ? "—" : dec(needClosed / remainingMonths, 0) + "/mês", after ? "prazo encerrado" : dec(needClosed / paceDays, 1) + " fechamentos/dia · faltam " + avgNum(needClosed) + " empresas") +
          item("Receita nova necessária", after || needRevenue === null ? "—" : avgMoney(needRevenue / remainingMonths) + "/mês", after || needRevenue === null ? "" : "novas mensalidades por mês · " + avgMoney(needRevenue / paceDays) + " por dia") +
          item("Ritmo necessário da base", after ? "—" : dec(missingBase / remainingMonths, 0) + "/mês", after ? "prazo encerrado" : dec(missingBase / paceDays, 1) + " empresas aptas/dia") +
          item("Ritmo real de fechamento", before ? "—" : dec(actualClosed / activeDays, 1) + "/dia", before ? "começa em " + dayLabel(start) : dec(actualClosed / activeDays * totalDays / totalMonths, 1) + "/mês · " + avgNum(actualClosed) + (actualClosed === 1 ? " novo fechamento" : " novos fechamentos") + " no período") +
          item("Ritmo real de receita", before ? "—" : avgMoney(revenueAdded / activeDays) + "/dia", before ? "começa em " + dayLabel(start) : avgMoney(revenueAdded / activeDays * totalDays / totalMonths) + "/mês · " + avgMoney(revenueAdded) + "/mês contratados desde o registro inicial") +
          item("Progresso diário", before ? "—" : signed(currentDaily.fechadas - previous.fechadas) + (Math.abs(currentDaily.fechadas - previous.fechadas) === 1 ? " fechamento" : " fechamentos"),
            before ? "começa em " + dayLabel(start) : signed(currentDaily.receita_mensal - previous.receita_mensal, true) + "/mês de receita contratada · " + (currentDaily.aptas !== null && previous.aptas !== null ? signed(currentDaily.aptas - previous.aptas) + " aptas · " : "") + (previous.dia !== null ? "desde " + dayLabel(previous.dia) : "desde o registro inicial")) +
          "</dl>";

        const notMonthly = closedList.filter((c) => !contractedIds.has(String(c.id)));
        g += "<p class=\"mrr-avg-note\">Simulação anualizada: o valor anual equivale a 12 meses da mensalidade estimada, não à receita acumulada durante os " + esc(periodLabel) + ". Valores da tabela 2027 calculados em 31/12/2026; contagens e prazo atualizados com a data de hoje (horário de Brasília).</p>" +
          "<p class=\"mrr-avg-note\">Aptas fechadas acumuladas: empresas aptas com status fechada" + (notMonthly.length ? ", incluindo " + esc(avgNum(notMonthly.length)) + (notMonthly.length === 1 ? " sem mensalidade contratada confirmada" : " sem mensalidade contratada confirmada") : "") + ". A receita considera somente mensalidades contratadas e confirmadas.</p>";
        if (missingBase || needClosed) {
          g += "<p class=\"mrr-avg-note\">Ritmo necessário recalculado pelo que falta e pelo prazo restante, considerando todos os dias do calendário (fim menos início: " + esc(daysLabel(totalDays)) + ").</p>";
        }

        const oldHist = $("mrrMetaHistorico");
        if (!before) {
          const rows = [...history.values()].sort((a, b) => a.dia - b.dia);
          let prev = { dia: null, fechadas: Object.keys(baseClosed).length, receita_mensal: baseRevenue, aptas: typeof base.aptas === "number" ? base.aptas : null };
          const body = rows.filter((h) => h.dia >= start && h.dia <= end).map((h) => {
            const row = "<tr><td>" + esc(dayLabel(h.dia)) + "</td><td class=\"num\">" + esc(signed(h.fechadas - prev.fechadas)) + "</td><td class=\"num\">" + avgNum(h.fechadas) + "</td><td class=\"num\">" + esc(avgMoney(h.receita_mensal)) + "</td><td class=\"num\">" + (h.aptas === null ? "—" : avgNum(h.aptas)) + "</td><td>" + (h.fonte === "compartilhado" ? "compartilhado" : "este aparelho") + "</td></tr>";
            prev = h;
            return row;
          }).reverse().join("");
          g += "<details class=\"mrr-det\" id=\"mrrMetaHistorico\"" + (oldHist && oldHist.open ? " open" : "") + "><summary>Ver evolução diária registrada</summary><div class=\"mrr-tw\"><table class=\"mrr-tbl\"><thead><tr><th>Data</th><th class=\"num\">Variação de fechadas</th><th class=\"num\">Fechadas acumuladas</th><th class=\"num\">Receita contratada/mês</th><th class=\"num\">Aptas</th><th>Registro</th></tr></thead><tbody>" + body + "</tbody></table></div>";
          g += "<p class=\"mrr-avg-note\">As fichas não guardam, em geral, a data de fechamento. Por isso, a evolução diária compara os registros feitos quando o cockpit é aberto neste aparelho com os registros compartilhados disponíveis. Dias sem registro aparecem acumulados no registro seguinte.</p></details>";
        } else {
          g += "<p class=\"mrr-avg-note\">A evolução diária será registrada a partir de " + esc(dayLabel(start)) + ", comparando os dados atuais com o registro inicial. Os registros feitos ao abrir o cockpit ficam neste aparelho.</p>";
        }
        g += "</div>";
        avgHtml = avgHtml.slice(0, -6) + g + "</div>";
        metaInfo = { inicio: meta.inicio, fim: meta.fim, hoje: dayKey(today), antes: before, encerrada: after, totalDias: totalDays, decorridos: elapsed, restantes: remaining, alvo: target, baseAtual: avgN, faltamAptas: missingBase, metaMensal: avgTargetMonth, metaAnual: avgTargetYear, fechadas: closedCount, receita: goalRevenue, fechadasPeriodo: actualClosed, receitaPeriodo: revenueAdded, ritmoMes: after ? null : needClosed / remainingMonths, ritmoDia: after ? null : needClosed / paceDays, ritmoRealDia: before ? null : actualClosed / activeDays, diario: before ? null : { fechadas: currentDaily.fechadas - previous.fechadas, receita: currentDaily.receita_mensal - previous.receita_mensal } };
      } else {
        avgHtml = avgHtml.slice(0, -6) + "<p class=\"mrr-avg-note mrr-avg-warn\">Não foi possível calcular a meta: confira as datas e a quantidade de empresas registradas.</p></div>";
      }
    }

    const p27Open = Array.from(el.querySelectorAll('details[id^="p27"][open]')).map((d) => d.id);
    el.innerHTML = "<div class=\"sec-head\"><div><span class=\"kicker\">Receita recorrente</span><h2 id=\"h-mrr\">Receita mensal</h2></div><span class=\"kz-src\">Só valores registrados nas fichas e nas propostas</span></div>" +
      "<div class=\"kz-kpis mrr-kpis\">" + cards.map(([cls, l, v, s]) => "<div class=\"kz-kpi mrr-" + cls + "\"><span class=\"l\">" + esc(l) + "</span><span class=\"v\">" + esc(v) + "</span><span class=\"s\">" + esc(s) + "</span></div>").join("") + "</div>" +
      rrPanel() + avgHtml + P27.extra +
      "<div class=\"mrr-cols\"><div class=\"ret-col\"><h3 class=\"ret-sub\">Oportunidade real de fechamento <span class=\"ret-dev\">mensalidade somada por etapa</span></h3><ol class=\"mrr-stages\">" + stageHtml + "</ol>" +
      "<p class=\"mrr-desc\">Fora das etapas: " + prep.length + " propostas preparadas e ainda não enviadas (" + esc(brl(prepSum)) + "/mês), que entram só na simulação" + (other.length ? "; " + esc(names(other)) : "") + ".</p></div>" +
      "<div class=\"ret-col\"><h3 class=\"ret-sub\">Evolução da receita mensal</h3><div class=\"mrr-evo\">" + evo + "</div>" +
      "<p class=\"mrr-desc\">Previsão ponderada (estimativa): soma, em cada etapa, a mensalidade × a probabilidade indicada (80% em fechamento, 40% cliente respondeu, 15% proposta enviada, 5% material enviado). As probabilidades são premissas de planejamento, não taxas medidas. Propostas preparadas e não enviadas ficam fora da previsão.</p>" +
      "<p class=\"mrr-desc\">A simulação soma a mensalidade registrada de cada proposta (opção recomendada quando há mais de uma). Não é receita garantida.</p></div></div>" +
      "<details class=\"mrr-det\"><summary>Ver as " + cs.length + " empresas com proposta e a mensalidade de cada uma</summary><div class=\"mrr-tw\"><table class=\"mrr-tbl\"><thead><tr><th>Empresa</th><th>Etapa</th><th>Mensalidade</th><th>Implantação</th><th>Fonte</th></tr></thead><tbody>" + tbl + "</tbody></table></div></details>";
    p27Open.forEach((id) => { const d = document.getElementById(id); if (d) d.open = true; });
    window.__projecao2027 = { aptas: avgN, total: avgMonth, media: avg, mediaReal: mediaRealContratos, anual: avgYear };
    window.__mrr = { contratada: mrr, emFechamento: closingSum, implantacao: implSum, simulacao: sim, comMensalidade: withFee.length, semMensalidade: noFee.length, total: cs.length, ponderada: Math.round(pond * 100) / 100, etapas: stages.map((s) => ({ etapa: s.k, empresas: s.list.length, soma: s.sum })), preparadas: prep.length, preparadasSoma: prepSum, mediaAptas: { media: avgHas ? avg : null, propostas: withFee.length, aptas: avgN, mensal: avgHas ? avgMonth : null, anual: avgHas ? avgYear : null, riscoPendente: avgPending }, meta6m: metaInfo };
  }

  // ===== Kaizen 31/12: retornos de clientes (eventos) =====
  const _retExec = renderExecPanel;
  renderExecPanel = function () { _retExec(); renderRetornos(); renderRetChips(); renderReceita(); };
  const _retPipe = renderPipeline;
  renderPipeline = function () { renderRetChips(); _retPipe(); };
  if ($("retChips")) $("retChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ret-filter]"); if (!b) return;
    retFilter = b.dataset.retFilter; kzPipePage = 1; renderPipeline();
  });
  if ($("retPanel")) $("retPanel").addEventListener("click", (e) => {
    const g = e.target.closest("[data-ret-goto]"); if (!g) return;
    gotoCompany(g.dataset.retGoto);
  });
  $("pipeGrid").addEventListener("click", (e) => {
    const sv = e.target.closest("[data-ret-save]");
    if (sv) {
      const id = sv.dataset.retSave;
      const inp = $("pipeGrid").querySelector('[data-ret-in="' + CSS.escape(id) + '"]');
      const txt = inp ? inp.value.trim() : "";
      if (!txt) { showToast("Escreva o que o cliente respondeu antes de salvar."); if (inp) inp.focus(); return; }
      RET_LOCAL[id] = { em: new Date().toISOString(), resumo: txt.slice(0, 400) };
      saveRetLocal(); retRefreshAll(); showToast("Retorno salvo neste aparelho.");
      return;
    }
    const un = e.target.closest("[data-ret-undo]");
    if (un) {
      delete RET_LOCAL[un.dataset.retUndo];
      saveRetLocal(); retRefreshAll(); showToast("Retorno deste aparelho desfeito.");
    }
  });
  if ($("kzExportCsv")) $("kzExportCsv").addEventListener("click", kzExportCsv);
  if ($("kzDia")) $("kzDia").addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]"); if (g) { gotoCompany(g.dataset.goto); return; }
    const cp = e.target.closest("[data-copy-msg]");
    if (cp) { const c = STATE.companies.find((x) => x.id === cp.dataset.copyMsg); if (c) copyText(c.mensagem_abordagem, "Mensagem copiada!"); return; }
    const s = e.target.closest("[data-kz-sent]");
    if (s) { MARKS[s.dataset.kzSent] = { status_proposta: "enviada", lancado_em: new Date().toISOString() }; kzRefreshMarks(); showToast("Marcada como enviada neste aparelho."); return; }
    const u = e.target.closest("[data-kz-undo]");
    if (u) { delete MARKS[u.dataset.kzUndo]; kzRefreshMarks(); showToast("Envio desfeito neste aparelho."); }
  });
  // ===== Estratégia comercial por empresa (arquivo independente) =====
  let estData = Object.create(null);
  let estStatus = "loading";
  let estLoading = null;
  const estOpen = new Set();
  const estBlocked = new Set(["arcelormittal-vega-sfs", "sankyu-sfs"]);

  function estRemember(root, view) {
    if (!root) return;
    root.querySelectorAll("details.est-bloco").forEach((d) => {
      const key = view + ":" + d.dataset.estId;
      if (d.open) estOpen.add(key); else estOpen.delete(key);
    });
  }

  function estHtml(c, view) {
    const id = String(c.id);
    const s = Object.prototype.hasOwnProperty.call(estData, id) ? estData[id] : null;
    const head = ' data-est-id="' + esc(id) + '"';
    if (estBlocked.has(id) || ppConflito(c) || (s && s.bloqueada)) {
      return '<div class="est-simples est-bloqueada"' + head + '><strong>Estratégia:</strong> Aguardando confirmação da política interna da Sankyu</div>';
    }
    if (estStatus === "loading") return '<div class="est-simples"' + head + '>Estratégia: carregando…</div>';
    if (estStatus === "error" && !s) return '<div class="est-simples"' + head + '>Estratégia: não foi possível carregar. <button type="button" class="est-retry">Tentar novamente</button></div>';
    if (!s || typeof s !== "object") return '<div class="est-simples"' + head + '>Estratégia: a definir</div>';

    const field = (label, value, cls) => '<div class="est-campo ' + (cls || "") + '"><dt>' + esc(label) + '</dt><dd>' + esc(value || "Não registrado no estudo.") + '</dd></div>';
    const p = s.probabilidade;
    const prob = typeof p === "number" && isFinite(p) ? p.toLocaleString("pt-BR") + "%" : (p ? String(p) : "");
    const badge = prob ? '<span class="est-prob">' + esc(prob) + ' · estimativa</span>' : '';
    const objections = Array.isArray(s.objecoes) ? s.objecoes : [];
    const objHtml = objections.length ? '<ul class="est-obj">' + objections.map((o) => {
      if (typeof o === "string") return '<li><strong>' + esc(o) + '</strong></li>';
      o = o || {};
      return '<li><strong>' + esc(o.objecao || "") + '</strong>' + (o.resposta ? '<span>' + esc(o.resposta) + '</span>' : '') + '</li>';
    }).join("") + '</ul>' : '<p>Não registradas no estudo.</p>';
    let date = "";
    if (s.atualizado_em) {
      const d = new Date(s.atualizado_em);
      if (!isNaN(d.getTime())) date = " · " + new Intl.DateTimeFormat("pt-BR", {timeZone:"America/Sao_Paulo", dateStyle:"short"}).format(d);
    }
    return '<details class="est-bloco"' + head + ' data-est-view="' + view + '"' + (estOpen.has(view + ":" + id) ? ' open' : '') + '>' +
      '<summary><span>Estratégia</span>' + badge + '</summary>' +
      '<div class="est-corpo">' +
      (s.resumo ? '<p class="est-resumo">' + esc(s.resumo) + '</p>' : '') +
      '<dl>' +
      (s.recebeu ? field("Material recebido", s.recebeu) : '') +
      field("Dor provável", s.dor) +
      '<div class="est-oferta">' + field("Oferta", s.oferta) + field("Preço", s.preco, "est-preco") + '</div>' +
      '</dl>' +
      '<div class="est-secao"><h4>Objeções e respostas sugeridas</h4>' + objHtml + '</div>' +
      '<div class="est-proximo"><h4>Próximo passo</h4><p>' + esc(s.proximo_passo || "Não registrado no estudo.") + '</p></div>' +
      '<p class="est-fonte">' + (prob ? 'Probabilidade de fechamento com pagamento no 1º trimestre de 2027: estimativa, sem garantia de resultado.<br>' : '') +
      'Fonte: ' + esc(s.fonte || "Estudo comercial") + esc(date) + '</p>' +
      '</div></details>';
  }

  function estDecorate(view, refresh) {
    if (!STATE || !Array.isArray(STATE.companies)) return;
    const root = $(view === "clientes" ? "clientsBody" : "pipeGrid");
    if (!root) return;
    let byId = null;
    const items = view === "clientes" ? Array.from(root.querySelectorAll("tr")) : Array.from(root.querySelectorAll(".co-card")).concat(Array.from(document.querySelectorAll("#empresasPrioritarias .co-card[data-prio-co]")));
    items.forEach((el) => {
      let id, host;
      if (view === "clientes") {
        const b = el.querySelector("[data-goto]");
        if (!b) return;
        id = b.dataset.goto;
        host = b.closest("td");
      } else {
        if (el.dataset.prioCo) { id = el.dataset.prioCo; host = el.firstElementChild; }
        else {
        if (!el.id || !el.id.startsWith("co-")) return;
        id = el.id.slice(3);
        host = el.firstElementChild;
        }
      }
      if (!host) return;
      const existing = Array.from(host.children).find((x) => x.dataset && x.dataset.estId !== undefined);
      if (existing && !refresh) return;
      if (!byId) byId = new Map(STATE.companies.map((c) => [String(c.id), c]));
      const c = byId.get(String(id));
      if (!c) return;
      if (existing) existing.remove();
      const html = prioEstFallback(estHtml(c, view), el);
      if (view === "clientes") host.insertAdjacentHTML("beforeend", html);
      else {
        const contact = Array.from(host.children).find((x) => x.classList.contains("contact-box") && !x.classList.contains("prio-msg"));
        if (contact) contact.insertAdjacentHTML("beforebegin", html);
        else host.insertAdjacentHTML("beforeend", html);
      }
    });
  }

  function estFocus(root) {
    const a = document.activeElement;
    if (!root || !a || !root.contains(a)) return null;
    const d = a.closest(".est-bloco[data-est-id], .est-simples[data-est-id]");
    if (!d) return null;
    if (a.tagName !== "SUMMARY" && !a.classList.contains("est-retry")) return null;
    return {id:d.dataset.estId, selector:a.tagName === "SUMMARY" ? "summary" : ".est-retry"};
  }
  function estRestoreFocus(root, f) {
    if (!root || !f) return;
    const d = Array.from(root.querySelectorAll("[data-est-id]")).find((x) => x.dataset.estId === f.id);
    const target = d && d.querySelector(f.selector);
    if (target) target.focus({preventScroll:true});
  }

  const estWrap = (fn, element, view) => function () {
    const root = $(element);
    estRemember(root, view);
    const focus = estFocus(root);
    const result = fn.apply(this, arguments);
    estDecorate(view, false);
    if (focus && (document.activeElement === document.body || !document.activeElement || !document.activeElement.isConnected)) estRestoreFocus(root, focus);
    return result;
  };
  renderPipeline = estWrap(renderPipeline, "pipeGrid", "card");
  renderClients = estWrap(renderClients, "clientsBody", "clientes");

  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d && d.matches && d.matches("details.est-bloco") && d.isConnected) {
      const key = d.dataset.estView + ":" + d.dataset.estId;
      if (d.open) estOpen.add(key); else estOpen.delete(key);
    }
  }, true);

  function estRefreshAll() {
    [["pipeGrid","card"],["clientsBody","clientes"]].forEach(([element,view]) => {
      const root = $(element);
      if (!root) return;
      estRemember(root, view);
      const focus = estFocus(root);
      estDecorate(view, true);
      estRestoreFocus(root, focus);
    });
  }

  function estLoad() {
    if (estLoading) return estLoading;
    estLoading = (async () => {
      const before = JSON.stringify(estData);
      const old = estStatus;
      try {
        const res = await fetch("data/estrategias.json?v=20261231estrategia1&t=" + Date.now(), {cache:"no-store"});
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Formato inválido");
        estData = Object.assign(Object.create(null), data);
        estStatus = "ready";
      } catch (err) {
        if (estStatus !== "ready") estStatus = "error";
      } finally {
        estLoading = null;
      }
      if (old !== estStatus || before !== JSON.stringify(estData)) estRefreshAll();
    })();
    return estLoading;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest(".est-retry")) estLoad();
  });
  if ($("btnRefresh")) $("btnRefresh").addEventListener("click", () => estLoad());
  estRefreshAll();
  estLoad();
  // ===== Plano de metas 2027: estudo de estratégia de vendas =====
  const PM_VERSION = "20261231planometas1";
  const PM_CHECK_KEY = "propus_plano_semana_20270104_v1";
  const PM_FU_KEY = "propus_followups_cadencia_v1";
  const PM_HIST_KEY = "propus_plano_metas_2027_mrr_v1";
  const PM_MONTHS = [
    { m: 1, nome: "Janeiro", curto: "Jan", cons: [2, 4, 2400], alvo: [4, 6, 5200], agr: [6, 10, 8500], motor: "Primeway, Sankyu, 15 propostas prontas e 23 retornos." },
    { m: 2, nome: "Fevereiro", curto: "Fev", cons: [3, 5, 5100], alvo: [5, 8, 10800], agr: [9, 12, 19200], motor: "Cadência de 24 envios por dia no Tier A e evolução de site para cockpit." },
    { m: 3, nome: "Março", curto: "Mar", cons: [4, 6, 8600], alvo: [7, 10, 18500], agr: [14, 18, 36000], motor: "Checkout de autoatendimento do plano Entrada e indicações." },
    { m: 4, nome: "Abril", curto: "Abr", cons: [5, 6, 13000], alvo: [9, 12, 28500], agr: [20, 25, 59000], motor: "Primeiros 2 a 3 parceiros e indicadores comissionados." },
    { m: 5, nome: "Maio", curto: "Mai", cons: [6, 8, 18400], alvo: [12, 15, 41500], agr: [28, 35, 91000], motor: "Tráfego pago validado no nicho de obra e primeiro SDR comissionado." },
    { m: 6, nome: "Junho", curto: "Jun", cons: [7, 8, 24500], alvo: [15, 18, 58000], agr: [38, 45, 135000], motor: "Operação híbrida: consultiva de alto valor e escala padronizada." }
  ];
  const PM_CADENCE = {
    2: { canal: "WhatsApp", acao: "Enviar o link da prévia com um contexto útil." },
    5: { canal: "E-mail ou áudio de 25 s", acao: "Mostrar um ganho concreto e propor uma conversa." },
    9: { canal: "WhatsApp", acao: "Oferecer uma alternativa mais enxuta." },
    14: { canal: "WhatsApp", acao: "Fazer o encerramento elegante do acompanhamento." },
    30: { canal: "E-mail ou WhatsApp", acao: "Reativação leve, somente para quem respondeu ou pediu para falar depois." }
  };
  const PM_HOLIDAYS = new Set(["2027-01-01", "2027-03-26", "2027-04-21", "2027-05-01", "2027-09-07", "2027-10-12", "2027-11-02", "2027-11-15", "2027-11-20", "2027-12-25"]);
  const pmRead = (key) => {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? Object.assign(Object.create(null), v) : Object.create(null);
    } catch (e) { return Object.create(null); }
  };
  let pmChecks = pmRead(PM_CHECK_KEY);
  let pmFu = pmRead(PM_FU_KEY);
  let pmHist = pmRead(PM_HIST_KEY);
  const pmSave = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { showToast("Não foi possível salvar neste aparelho."); return false; }
  };
  let pmTiers = Object.create(null);
  let pmPlan = null;
  let pmTierStatus = "loading";
  let pmPlanStatus = "loading";
  let pmFilter = "";
  let pmLoading = null;
  let pmCache = new WeakMap();
  let pmIndex = null;
  let pmIndexState = null;
  let pmIndexLen = -1;
  let pmFollowCount = 10;
  const pmOpen = new Set();

  const pmNum = (v) => Number(v || 0).toLocaleString("pt-BR");
  const pmMoney = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const pmDay = (v) => {
    if (!v) return null;
    if (typeof v !== "string") return null;
    let s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}(:|h)\d{2}$/.test(s)) s = s.slice(0, 10) + "T" + s.slice(11, 13) + ":" + s.slice(14, 16) + ":00-03:00";
    const br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (br) s = br[3] + "-" + br[2] + "-" + br[1];
    if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
    return brtDayNum(s);
  };
  const pmIso = (d) => new Date(d * 86400000).toISOString().slice(0, 10);
  const pmDate = (d) => { if (d === null || d === undefined) return "sem data"; const s = pmIso(d); return s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4); };
  const pmToday = () => brtDayNum(new Date());
  const pmHas = (v) => typeof v === "string" && !["", "pendente", "none", "null", "nao encontrado", "não encontrado", "-", "—"].includes(v.trim().toLowerCase());
  const pmReal = (v) => pmHas(v) && !kzNorm(v).startsWith("pendente");
  const pmContact = (c) => pmHas(c.whatsapp) || /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/i.test(String(c.email || "").trim());

  // Mesmo cálculo usado para gerar data/tiers.json; classifica empresas novas sem alterar o state.
  const PM_FIT1 = new RegExp("\\bobra|constru|arquitet|engenharia|incorpor|logistic|transport|\\bporto|portuari|naveg|armazen|comercio exterior|industria|siderurg|metalurg|metal|usinagem|fabric|energia|solar|eletric|seguranca|incendio|extintor|saneamento|\\baco\\b|estrutur");
  const PM_FIT2 = new RegExp("hotel|hoteis|pousada|hotelaria|hosped|turismo|saude|clinic|farma|droga|odonto|hospital|medic|laboratorio|comercio|loja|mercado|supermerc|varejo|atacad|distrib|padaria|panific|restaur|oficina|autopec|auto pecas|automov|concession|academia|condicionamento fisico|interiores|pizzaria|lanchonete|mecanic|imove|imobili");
  function pmScore(c) {
    const sec = kzNorm(c.sector || c.nicho || c.segmento);
    let fit = PM_FIT1.test(sec) ? 20 : PM_FIT2.test(sec) ? 14 : 8;
    if (sec.startsWith("comercio") || sec.startsWith("distribuicao atacadista")) fit = /construcao|industrial|seguranca|madeira|ferrag/.test(sec) ? 20 : 14;
    const ct = pmContact(c);
    const generic = String(c.cockpitUrl || "").includes("cockpit-fornecedores-obra");
    const ents = (Array.isArray(c.entregas) ? c.entregas : []).filter((e) => e && typeof e === "object").map((e) => kzNorm(e.tipo));
    const stage = c.stage || "";
    const preview = (pmReal(c.cockpitUrl) && !generic) || pmReal(c.siteUrl) || pmReal(c.previewUrl) || ents.some((e) => ["site", "cockpit", "previa"].some((t) => e.includes(t))) || ["previa_pronta", "cockpit_pronto"].includes(stage);
    const fee = typeof c.mensalidade_proposta === "number";
    const proposal = fee || pmReal(c.propostaUrl) || pmReal(c.proposalUrl) || ents.some((e) => e.includes("proposta"));
    const draft = ["rascunho_pronto", "aguardando_executa"].includes(stage);
    const dor = preview || proposal ? 20 : draft && ct ? 18 : ct ? 12 : 4;
    const pr = kzNorm(c.priority || c.prioridade || c.prioridade_letra);
    const fat = kzNorm(c.faixa_faturamento);
    const high = ["alta", "a"].includes(pr) || /acima de r\$ (10|71) mi|420.{1,3}580 mi|receita (brasil|consolidada).*bilh/.test(fat);
    const porte = high ? 20 : pr === "media" || pr === "b" ? 12 : 5;
    const site = pmReal(c.site_oficial);
    const sw = preview || (!site && c.site_vale === true) ? 15 : !site ? 11 : (Array.isArray(c.falhas_digitais) ? c.falhas_digitais.length : c.falhas_digitais) ? 7 : 6;
    const approached = !!(c.enviado_em || c.material_enviado || ["enviada", "fechada"].includes(c.status_proposta) || c.retorno_cliente || (Array.isArray(c.retornos) ? c.retornos.length : c.retornos) || ["enviado", "negociando", "fechado"].includes(stage));
    const ret = approached ? 15 : preview || proposal || draft ? 10 : 0;
    const city = kzNorm(c.city || c.cidade);
    const reg = /sao francisco do sul|\bsfs\b|joinville|araquari|itapoa|itajai|jaragua|blumenau/.test(city) ? 10 :
      /curitiba|maringa|londrina/.test(city) ? 8 : /\bsc\b|santa catarina/.test(city) ? 8 : /\bpr\b|parana/.test(city) ? 6 : 3;
    const score = fit + dor + porte + sw + ret + reg;
    const why = [
      { 20: "Nicho prioritário", 14: "Nicho de aderência média", 8: "Nicho de aderência geral" }[fit],
      { 20: "Material ou proposta pronta", 18: "Rascunho e contato direto", 12: "Contato direto", 4: "Sem contato direto" }[dor],
      { 20: "Porte ou prioridade alta", 12: "Prioridade média", 5: "Prioridade baixa" }[porte]
    ];
    if (ret === 15) why.push("Já abordada");
    if (!ct && dor !== 4) why.push("Sem contato direto");
    return { tier: score >= 72 ? "A" : score >= 55 ? "B" : "C", score, motivo: why.join(" · "), novo: true };
  }
  function pmTier(c) {
    if (!c || !kzApta(c)) return null;
    const t = pmTiers[String(c.id)];
    if (t && ["A", "B", "C"].includes(t.tier)) return t;
    if (pmTierStatus === "loading") return null;
    if (!pmCache.has(c)) pmCache.set(c, pmScore(c));
    return pmCache.get(c);
  }
  function pmBadge(c) {
    const t = pmTier(c);
    if (!t) {
      if (!kzApta(c)) return '<div class="pm-tier-line"><span class="pm-tier pm-tier-none">Fora dos tiers · não conforme ou evitada</span></div>';
      return '<div class="pm-tier-line"><span class="pm-tier pm-tier-none">Tier: carregando…</span></div>';
    }
    return '<div class="pm-tier-line"><span class="pm-tier pm-tier-' + esc(t.tier) + '">Tier ' + esc(t.tier) + ' · ' + esc(t.score) + '/100</span><span class="pm-tier-why">' + esc(t.motivo || "") + (t.novo ? ' · calculado nesta leitura' : '') + '</span></div>';
  }
  function pmCompanies() {
    if (pmIndexState !== STATE || !STATE || pmIndexLen !== STATE.companies.length) {
      pmIndex = new Map((STATE ? STATE.companies : []).map((c) => [String(c.id), c]));
      pmIndexState = STATE;
      pmIndexLen = STATE ? STATE.companies.length : -1;
    }
    return pmIndex;
  }
  function pmDecorate() {
    if (!STATE) return;
    const map = pmCompanies();
    const put = (host, c, after) => {
      if (!host || !c) return;
      const html = pmBadge(c);
      let old = Array.from(host.children).find((x) => x.classList.contains("pm-tier-line"));
      if (old && old._pmHtml === html) return;
      const tpl = document.createElement("template");
      tpl.innerHTML = html;
      const node = tpl.content.firstElementChild;
      node._pmHtml = html;
      if (old) old.replaceWith(node);
      else if (after) after.insertAdjacentElement("afterend", node);
      else host.insertAdjacentElement("beforeend", node);
    };
    const grid = $("pipeGrid");
    const pmItems = (grid ? Array.from(grid.querySelectorAll(".co-card")) : []).concat(Array.from(document.querySelectorAll("#empresasPrioritarias .co-card[data-prio-co]")));
    pmItems.forEach((el) => {
      if (!el.dataset.prioCo && !el.id.startsWith("co-")) return;
      const host = el.firstElementChild;
      const head = host && host.querySelector(":scope > h3");
      put(host, map.get(el.dataset.prioCo || el.id.slice(3)), head);
    });
    const body = $("clientsBody");
    if (body) body.querySelectorAll("[data-goto]").forEach((b) => put(b.closest("td"), map.get(String(b.dataset.goto)), b));
  }

  function pmLink(e) {
    const id = String(e.id ?? e);
    const c = pmCompanies().get(id);
    const name = c ? String(c.name || "").split(" · ")[0] : (e && e.nome) || id;
    if (!c) return '<span class="pm-missing">' + esc(name) + ' (ficha indisponível)</span>';
    return '<a class="pm-link" href="#co-' + esc(encodeURIComponent(id)) + '" data-pm-goto="' + esc(id) + '">' + esc(name) + '</a>' + (ppConflito(c) ? ' <span class="pm-warn">Abordagem bloqueada: aguardar a política interna da Sankyu</span>' : '');
  }

  function pmStart(c) {
    const candidates = [
      [c.enviado_em, false],
      [c.material_enviado_em, false],
      [MARKS[c.id] && MARKS[c.id].status_proposta === "enviada" ? MARKS[c.id].lancado_em : null, true],
      [c.followup_desde, true],
      [c.enviado_em_registrado, true]
    ];
    for (const [v, approx] of candidates) {
      const d = pmDay(v);
      if (d !== null) return { d, approx };
    }
    return { d: null, approx: false };
  }
  function pmWasSent(c) {
    const m = MARKS[c.id];
    if (m && m.status_proposta === "nao_enviada" && !c.enviado_em && !c.material_enviado) return false;
    return !!(c.enviado_em || c.material_enviado === true || c.material_enviado_em || statusOf(c) === "enviada" || (m && m.status_proposta === "enviada"));
  }
  function pmHistory(c) {
    const h = retHist(c).slice();
    const l = retLocalOf(c);
    if (l) h.push(l);
    return h.sort((a, b) => String(a.em || a.data || "").localeCompare(String(b.em || b.data || "")));
  }
  const pmEntryText = (r) => kzNorm([r.tipo, r.resumo, r.texto, r.descricao].filter(Boolean).join(" "));
  const pmIsOutgoing = (r) => /^(follow.?up|acompanhamento|envio|mensagem enviada)/.test(kzNorm(r.tipo || "")) || r.direcao === "saida";

  function pmFollow(c, today) {
    const start = pmStart(c);
    if (!pmWasSent(c) && !(statusOf(c) === "fechada")) return null;
    if (!kzApta(c)) return null;
    const hist = pmHistory(c);
    const incoming = hist.filter((r) => !pmIsOutgoing(r));
    const replied = c.retorno_cliente === true || retState(c) === "ok" || incoming.length > 0;
    const latest = incoming.length ? pmEntryText(incoming[incoming.length - 1]) : kzNorm(c.retorno_resumo || "");
    const refused = c.nao_contatar === true || c.opt_out === true ||
      ["recusada", "recusado", "perdida", "perdido", "sem_interesse", "encerrada", "encerrado"].includes(kzNorm(c.status_proposta)) ||
      ["perdido", "recusado", "encerrado"].includes(kzNorm(c.stage)) ||
      /nao (tenho|temos|ha|tem) interesse|sem interesse|nao (me )?(contate|chame|mande|envie)|pare de|parar de|descadast|remover meu|remova meu|nao quero (receber|continuar)/.test(latest);
    if (refused) return { kind: "ended", c, reason: "Contato recusou ou pediu para encerrar." };
    if (statusOf(c) === "fechada" || c.stage === "fechado") return null;
    if (start.d === null) return pmWasSent(c) ? { kind: "nodate", c } : null;
    const age = today - start.d;
    if (age < 0) return null;
    const fuKey = (step) => String(c.id) + "|" + pmIso(start.d) + "|D" + step;
    const outgoing = hist.filter(pmIsOutgoing);
    const done = (step) => {
      if (pmFu[fuKey(step)]) return true;
      if (outgoing.some((r) => {
        const m = String(r.cadencia || r.etapa || "").toUpperCase().replace(/^D/, "");
        if (m && Number(m) === step) return true;
        const d = pmDay(r.em || r.data);
        return d !== null && d >= start.d + step && d < start.d + (step === 30 ? 10000 : [5, 9, 14, 30, 10000][[2, 5, 9, 14, 30].indexOf(step)]);
      })) return true;
      return false;
    };
    const later = /falar depois|mais adiante|mais tarde|no mes que vem|mes que vem|proximo mes|daqui a|retomar depois|voltar depois|outro momento/.test(latest);
    if (replied) {
      if (later && age >= 30) {
        // Reativação D30 para quem pediu para falar depois.
      } else if (age >= 30 && later) {
        // Mantém o mesmo tratamento.
      } else {
        return { kind: "replied", c, age, start };
      }
      if (done(30)) return { kind: "replied", c, age, start };
    }
    const steps = replied || later ? [2, 5, 9, 14, 30] : [2, 5, 9, 14];
    if (age > 14 && !replied && !later && age >= 30) {
      return { kind: "ended", c, age, reason: "Mais de 30 dias sem resposta. Encerrar a cadência, sem nova mensagem." };
    }
    const passed = steps.filter((s) => age >= s);
    const next = steps.find((s) => age < s);
    if (!passed.length) return { kind: "next", c, age, start, step: next || 2, due: start.d + (next || 2) };
    const step = passed[passed.length - 1];
    const due = start.d + step;
    if (done(step)) {
      if (next) return { kind: "next", c, age, start, step: next, due: start.d + next };
      return { kind: "ended", c, age, reason: "Cadência concluída." };
    }
    return { kind: "due", c, age, start, step, due, late: today - due, key: fuKey(step) };
  }

  function pmShift(d) {
    const anchor = pmDay("2027-01-03");
    const i = (((d - anchor) % 8) + 8) % 8;
    const iso = pmIso(d);
    const wd = new Date(d * 86400000).getUTCDay();
    const name = TURNO_NOME[i];
    let goal = 0, reason = "", blocks = "";
    if (i <= 1) { reason = "Turno diurno protegido."; blocks = "Sem blocos comerciais. Apenas responder cliente que possa fechar imediatamente."; }
    else if (i === 4) { reason = "Primeira folga: descanso protegido."; blocks = "Descanso obrigatório. Opcional: até 30 minutos leves se houver fechamento pendente."; }
    else if (PM_HOLIDAYS.has(iso)) { reason = "Feriado."; blocks = i >= 5 ? "Reuniões somente se confirmadas." : "Sem meta de novos envios."; }
    else if (wd === 0 || wd === 6) { reason = "Fim de semana: sem meta de novos envios."; blocks = i >= 5 ? "Reuniões possíveis às 08h30, 10h00, 15h00 e 17h00." : "Sem meta de novos envios."; }
    else {
      goal = 24;
      reason = i <= 3 ? "Turno noturno: envios antes do trabalho." : "Folga de atendimento a clientes.";
      blocks = i <= 3 ? "Um bloco de 90 min: 09h00–10h30 ou 13h30–15h00. Até 24 envios e follow-ups vencidos." :
        "Reuniões às 08h30, 10h00, 15h00 e 17h00. Dois blocos de 60 min nos intervalos: 12 envios de manhã e 12 à tarde.";
    }
    const before = d < pmDay("2027-01-05");
    return { name, goal, reason, blocks, before, i };
  }

  function pmChart(mrr, ref) {
    const small = window.matchMedia("(max-width: 640px)").matches;
    const W = small ? 340 : 760, H = small ? 220 : 260;
    const L = small ? 43 : 62, R = 14, T = 14, B = 32;
    const max = Math.max(135000, mrr);
    const x = (i) => L + (W - L - R) * i / 5;
    const y = (v) => T + (H - T - B) * (1 - v / max);
    let s = '<svg class="pm-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="pmChartTitle"><title id="pmChartTitle">Evolução do MRR de janeiro a junho de 2027 nas três trilhas e MRR contratado atual</title>';
    [0, 45000, 90000, 135000].forEach((v) => {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '" stroke="#344465" stroke-width="1"/><text x="' + (L - 7) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end">' + (v / 1000) + ' mil</text>';
    });
    PM_MONTHS.forEach((m, i) => { s += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle">' + m.curto + '</text>'; });
    const lines = [["agr", "#f7d788", "6 4"], ["cons", "#c4b5fd", "2 4"], ["alvo", "#38bdf8", ""]];
    lines.forEach(([k, color, dash]) => {
      const pts = PM_MONTHS.map((m, i) => x(i).toFixed(1) + "," + y(m[k][2]).toFixed(1)).join(" ");
      s += '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="' + (k === "alvo" ? 3 : 2) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
    });
    const today = pmIso(pmToday());
    PM_MONTHS.forEach((m, i) => {
      const key = "2027-" + String(m.m).padStart(2, "0");
      let val = null;
      if (today.slice(0, 7) === key) val = mrr;
      else if (today.slice(0, 7) > key && pmHist[key] && typeof pmHist[key].mrr === "number") val = pmHist[key].mrr;
      else if (today < "2027-01-01" && i === 0) val = mrr;
      if (val !== null) s += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(val).toFixed(1) + '" r="6" fill="#6ee7b7" stroke="#070b14" stroke-width="2"><title>' + esc(m.nome + ": MRR contratado " + pmMoney(val)) + '</title></circle>';
    });
    s += "</svg>";
    return s + '<div class="pm-legend"><span><i style="background:#c4b5fd"></i>Conservadora</span><span><i style="background:#38bdf8"></i>Alvo</span><span><i style="background:#f7d788"></i>Agressiva</span><span><i class="pm-dot" style="background:#6ee7b7"></i>' + (today < "2027-01-01" ? "MRR real de hoje (mostrado em janeiro)" : "MRR real contratado") + '</span></div>';
  }

  function pmGoalsHtml() {
    const cs = STATE.companies;
    const contracted = cs.filter(mrrContracted);
    const mrr = contracted.reduce((a, c) => a + c.mensalidade, 0);
    const today = pmIso(pmToday());
    const ym = today.slice(0, 7);
    const idx = ym < "2027-01" ? 0 : ym > "2027-06" ? 5 : Number(ym.slice(5, 7)) - 1;
    const ref = PM_MONTHS[idx];
    if (ym >= "2027-01" && ym <= "2027-06") {
      const old = pmHist[ym];
      if (!old || old.mrr !== mrr || old.data !== today) {
        pmHist[ym] = { mrr, data: today };
        try { localStorage.setItem(PM_HIST_KEY, JSON.stringify(pmHist)); } catch (e) {}
      }
    }
    const pct = (v) => ref && v > 0 ? mrr / v * 100 : 0;
    const p = pct(ref.alvo[2]);
    const apt = cs.filter(kzApta);
    const target = STATE.meta_6m && typeof STATE.meta_6m.alvo_aptas === "number" ? STATE.meta_6m.alvo_aptas : 7200;
    const cell = (a, cls) => '<td' + (cls ? ' class="' + cls + '"' : '') + '><b>' + pmMoney(a[2]) + '</b><small>' + a[0] + ' rec. + ' + a[1] + ' sites</small></td>';
    const rows = PM_MONTHS.map((m, i) => {
      const key = "2027-" + String(m.m).padStart(2, "0");
      let real = null, label = "";
      if (key === ym || (ym < "2027-01" && i === 0)) { real = mrr; label = ym < "2027-01" ? "posição atual" : "mês atual"; }
      else if (key < ym && pmHist[key] && typeof pmHist[key].mrr === "number") { real = pmHist[key].mrr; label = "registrado em " + pmDate(pmDay(pmHist[key].data)); }
      const gap = Math.max(0, m.alvo[2] - (real !== null ? real : mrr));
      return '<tr' + (i === idx ? ' class="pm-current"' : '') + '><th scope="row">' + m.nome + (i === idx ? '<small>' + (ym < "2027-01" ? "primeira meta" : ym > "2027-06" ? "meta final" : "mês atual") + '</small>' : '') + '</th>' +
        cell(m.cons) + cell(m.alvo, "pm-target") + cell(m.agr) +
        '<td>' + (real !== null ? '<b>' + pmMoney(real) + '</b><small>' + esc(label) + '</small>' : '<span class="pm-muted">' + (key < ym ? "Sem registro" : "—") + '</span>') + '</td>' +
        '<td><b>' + (gap === 0 ? "Alcançada" : pmMoney(gap)) + '</b><small>' + (real !== null ? "diferença registrada" : key > ym ? "com o MRR de hoje" : "com o MRR atual") + '</small></td></tr>';
    }).join("");
    const counts = { A: 0, B: 0, C: 0 };
    apt.forEach((c) => { const t = pmTier(c); if (t) counts[t.tier]++; });
    return '<div class="pm-head"><div><span class="kicker">Receita recorrente · janeiro a junho de 2027</span><h3 id="pmGoalsTitle">Plano de metas 2027</h3></div><span class="pm-tag">' + (ym < "2027-01" ? "Começa em 04/01/2027" : ym > "2027-06" ? "Semestre encerrado" : esc(ref.nome) + " de 2027") + '</span></div>' +
      '<div class="pm-summary">' +
      '<div><span>MRR contratado real</span><strong>' + pmMoney(mrr) + '</strong><small>' + pmNum(contracted.length) + (contracted.length === 1 ? ' contrato mensal confirmado' : ' contratos mensais confirmados') + '</small></div>' +
      '<div><span>Alvo de ' + esc(ref.nome.toLowerCase()) + '</span><strong>' + pmMoney(ref.alvo[2]) + '</strong><small>Motor: ' + esc(ref.motor) + '</small></div>' +
      '<div><span>' + (mrr >= ref.alvo[2] ? "Acima da meta" : "Falta para o alvo") + '</span><strong>' + pmMoney(Math.abs(ref.alvo[2] - mrr)) + '</strong><small>' + p.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + '% do alvo alcançado</small></div>' +
      '</div><div class="pm-progress" role="progressbar" aria-label="MRR contratado em relação ao alvo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.min(100, p).toFixed(1) + '"><span style="width:' + Math.min(100, p).toFixed(2) + '%"></span></div>' +
      '<p class="pm-base"><b>Meta de base separada:</b> ' + pmNum(apt.length) + ' de exatamente ' + pmNum(target) + ' empresas aptas, de 04/01 a 04/07/2027. Esse número mede o tamanho da base; a base pesquisada pode ser maior. As três trilhas abaixo são metas de receita contratada.</p>' +
      pmChart(mrr, ref) +
      '<div class="pm-table-wrap" tabindex="0" role="region" aria-label="Tabela de metas mensais"><table class="pm-table"><caption>MRR acumulado no fim de cada mês. Valores em reais por mês.</caption><thead><tr><th scope="col">Mês de 2027</th><th scope="col">Conservadora</th><th scope="col" class="pm-target">Alvo</th><th scope="col">Agressiva</th><th scope="col">MRR real</th><th scope="col">Falta para o alvo</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<details class="pm-details" data-pm-detail="motors"><summary>Ver foco de cada mês</summary><ul class="pm-motors">' + PM_MONTHS.map((m) => '<li><b>' + m.nome + ':</b> ' + esc(m.motor) + '</li>').join("") + '</ul><p class="pm-note">As colunas de cada trilha mostram os novos contratos recorrentes e os sites previstos para o mês.</p></details>' +
      '<p class="pm-note">Trilhas são estimativas do estudo de estratégia de vendas, sem garantia de resultado. O MRR real soma somente mensalidades com status contratada; propostas, valores em fechamento e vendas avulsas de sites ficam de fora.</p>' +
      '<div class="pm-tier-summary"><b>Prioridade das empresas aptas</b>' + (pmTierStatus === "loading" ? '<span>Carregando…</span>' : ["A", "B", "C"].map((t) => '<button type="button" class="pm-tier pm-tier-' + t + ' pm-tier-btn" data-pm-filter="' + t + '">Tier ' + t + ' · ' + pmNum(counts[t]) + '</button>').join("")) + '</div>';
  }

  function pmAuto(a, e) {
    const c = pmCompanies().get(String(e.id));
    if (!c) return false;
    if (a.tipo === "envio") return pmWasSent(c) || statusOf(c) === "fechada";
    if (a.tipo === "contrato") return mrrContracted(c);
    if (a.tipo === "followup") {
      const f = pmFollow(c, pmToday());
      if (statusOf(c) === "fechada" || c.retorno_cliente === true || retState(c) === "ok") return true;
      return !!f && (f.kind === "ended" && /recusou/.test(f.reason || ""));
    }
    return false;
  }
  function pmSubKey(a, e) { return a.id + "|" + String(e.id); }
  function pmActionDone(a) {
    if (pmChecks[a.id]) return true;
    const list = Array.isArray(a.empresas) ? a.empresas : [];
    if (["envio", "followup", "contrato"].includes(a.tipo) && list.length) {
      return list.every((e) => pmChecks[pmSubKey(a, e)] || pmAuto(a, e));
    }
    return false;
  }

  function pmWeekHtml() {
    const head = '<div class="pm-head"><div><span class="kicker">Semana 1 · janeiro de 2027</span><h2 id="pmWeekTitle">Semana 04–10/01</h2></div>';
    if (!pmPlan) return head + '</div><p class="pm-note" role="status">' + (pmPlanStatus === "error" ? 'Não foi possível carregar o plano da semana. <button type="button" class="btn btn-sm" data-pm-retry>Tentar novamente</button>' : 'Carregando o plano da semana…') + '</p>';
    const acts = pmPlan.acoes;
    const done = acts.filter(pmActionDone).length;
    const props = acts.filter((a) => a.tipo === "envio").flatMap((a) => a.empresas || []);
    const pendingProps = props.filter((e) => { const c = pmCompanies().get(String(e.id)); return c && !pmWasSent(c) && statusOf(c) !== "fechada"; });
    const pendingSum = pendingProps.reduce((s, e) => { const c = pmCompanies().get(String(e.id)); return s + (c && typeof c.mensalidade_proposta === "number" ? c.mensalidade_proposta : 0); }, 0);
    const follow = acts.filter((a) => a.tipo === "followup").flatMap((a) => a.empresas || []);
    const weekStart = pmDay(pmPlan.inicio), weekEnd = pmDay(pmPlan.fim);
    const sentWeek = STATE.companies.filter((c) => { const s = pmStart(c).d; return pmWasSent(c) && s !== null && s >= weekStart && s <= weekEnd; }).length;
    let h = head + '<span class="pm-tag" aria-live="polite">' + done + ' de ' + acts.length + ' ações concluídas</span></div>';
    h += '<div class="pm-progress" role="progressbar" aria-label="Progresso da semana" aria-valuemin="0" aria-valuemax="' + acts.length + '" aria-valuenow="' + done + '"><span style="width:' + (acts.length ? done / acts.length * 100 : 0).toFixed(1) + '%"></span></div>';
    h += '<p class="pm-note">' + props.length + ' propostas prontas no estudo · ' + pendingProps.length + ' ainda não enviadas (' + pmMoney(pendingSum) + '/mês) · ' + follow.length + ' empresas para follow-up. Meta da semana: 48 novos envios ao Tier A e 1 a 2 fechamentos.</p>';
    h += '<ol class="pm-week-days">' + Array.from({ length: 7 }, (_, i) => {
      const d = weekStart + i, sh = pmShift(d);
      const wd = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][new Date(d * 86400000).getUTCDay()];
      return '<li' + (d === pmToday() ? ' class="pm-now" aria-current="date"' : '') + '><b>' + wd + ' ' + pmIso(d).slice(8, 10) + '</b><span>' + sh.name + '</span></li>';
    }).join("") + '</ol><ul class="pm-checks">';
    acts.forEach((a) => {
      const list = Array.isArray(a.empresas) ? a.empresas : [];
      const ad = pmActionDone(a);
      const sub = ["envio", "followup"].includes(a.tipo);
      const id = "pm-check-" + a.id;
      const subDone = sub ? list.filter((e) => pmChecks[a.id] || pmChecks[pmSubKey(a, e)] || pmAuto(a, e)).length : 0;
      const d = pmDay(a.dia);
      h += '<li class="pm-check' + (ad ? ' pm-done' : '') + '"><div class="pm-check-row"><input type="checkbox" id="' + esc(id) + '" data-pm-check="' + esc(a.id) + '"' + (ad ? ' checked' : '') + '><div class="pm-check-body"><label for="' + esc(id) + '"><b>' + esc(a.titulo) + '</b></label><span class="pm-when">' + (d !== null ? esc(pmDate(d).slice(0, 5)) : '') + '</span><p>' + esc(a.descricao || "") + '</p>';
      if (a.tipo === "tier") h += '<div class="pm-actions"><button type="button" class="btn btn-sm" data-pm-filter="A">Ver empresas Tier A</button><span class="pm-note">' + sentWeek + ' empresas com envio registrado nesta semana.</span></div>';
      else if (sub) {
        h += '<details class="pm-details" data-pm-detail="' + esc(a.id) + '"><summary>' + subDone + ' de ' + list.length + ' empresas · ver lista</summary><ul class="pm-sublist">';
        list.forEach((e, j) => {
          const c = pmCompanies().get(String(e.id));
          const auto = pmAuto(a, e);
          const checked = !!pmChecks[a.id] || !!pmChecks[pmSubKey(a, e)] || auto;
          const sid = "pm-sub-" + a.id + "-" + j;
          let extra = "";
          if (c && a.tipo === "envio" && typeof c.mensalidade_proposta === "number") extra += '<span>' + pmMoney(c.mensalidade_proposta) + '/mês</span>';
          if (c && a.tipo === "followup") {
            const f = pmFollow(c, pmToday());
            if (f && f.kind === "due") extra += '<span>D' + f.step + (f.late ? ' · ' + f.late + (f.late === 1 ? ' dia' : ' dias') + ' de atraso' : ' · hoje') + '</span>';
            else if (f && f.kind === "next") extra += '<span>D' + f.step + ' em ' + esc(pmDate(f.due).slice(0, 5)) + '</span>';
          }
          if (auto) extra += '<span class="pm-ok">Registrado nos dados</span>';
          if (estBlocked.has(String(e.id))) extra += '<span class="pm-warn">Aguardar política interna da Sankyu</span>';
          h += '<li><input type="checkbox" id="' + esc(sid) + '" data-pm-sub="' + esc(a.id) + '" data-pm-id="' + esc(e.id) + '" aria-label="' + esc("Concluído: " + (c ? c.name : e.nome || e.id)) + '"' + (checked ? ' checked' : '') + (auto ? ' disabled' : '') + '>' + pmLink(e) + extra + '</li>';
        });
        h += '</ul></details>';
      } else if (list.length) h += '<div class="pm-links">' + list.map(pmLink).join("") + (list.length && list.every((e) => pmAuto(a, e)) ? '<span class="pm-ok">Registrado nos dados</span>' : '') + '</div>';
      h += '</div></div></li>';
    });
    return h + '</ul><p class="pm-note">Marcações salvas somente neste navegador. Concluir um item não envia mensagem a nenhum cliente.</p>';
  }

  function pmTodayHtml() {
    const today = pmToday(), iso = pmIso(today), sh = pmShift(today);
    const sent = [];
    const follow = [];
    STATE.companies.forEach((c) => {
      const st = pmStart(c);
      if (pmWasSent(c) && st.d === today) sent.push(c);
      const f = pmFollow(c, today);
      if (f) follow.push(f);
    });
    const due = follow.filter((f) => f.kind === "due").sort((a, b) => (b.late - a.late) || String(a.c.name).localeCompare(String(b.c.name), "pt-BR"));
    const next = follow.filter((f) => f.kind === "next").sort((a, b) => a.due - b.due || String(a.c.name).localeCompare(String(b.c.name), "pt-BR"));
    const replied = follow.filter((f) => f.kind === "replied");
    const nodate = follow.filter((f) => f.kind === "nodate");
    const ended = follow.filter((f) => f.kind === "ended");
    const finishedFollow = Object.entries(pmFu).filter(([k, v]) => pmDay(v) === today);
    const goal = sh.before ? 0 : sh.goal;
    let nextDay = null;
    for (let i = 1; i <= 20; i++) {
      const d = today + i, n = pmShift(d);
      if (!n.before && n.goal > 0) { nextDay = d; break; }
    }
    const tierOrder = (c) => { const t = pmTier(c); return t ? t.tier : "Z"; };
    const candidates = STATE.companies.filter((c) => kzApta(c) && tierOrder(c) === "A" && !pmWasSent(c) && statusOf(c) !== "fechada" && pmContact(c) && kzNorm(c.risco) !== "pendente" && !estBlocked.has(String(c.id)) && !ppConflito(c) && c.nao_contatar !== true)
      .sort((a, b) => (Number(typeof b.mensalidade_proposta === "number") - Number(typeof a.mensalidade_proposta === "number")) || pmTier(b).score - pmTier(a).score);
    const late = due.filter((f) => f.late > 0).length;
    const blocked = (c) => (estBlocked.has(String(c.id)) || ppConflito(c)) ? '<span class="pm-warn">Aguardar política interna da Sankyu</span>' : kzNorm(c.risco) === "pendente" ? '<span class="pm-warn">Pré-filtro de risco pendente</span>' : '';
    const dueRow = (f) => {
      const cd = PM_CADENCE[f.step];
      const block = estBlocked.has(String(f.c.id)) || !!ppConflito(f.c);
      return '<li><div class="pm-fu-main"><div>' + pmLink(f.c) + ' <span class="pm-step">D' + f.step + '</span> <span class="' + (f.late ? 'pm-late' : 'pm-warn') + '">' + (f.late ? f.late + (f.late === 1 ? ' dia de atraso' : ' dias de atraso') : 'Vence hoje') + '</span></div>' +
        '<p>' + esc(cd.canal + " · " + cd.acao) + '</p><small>D0 em ' + esc(pmDate(f.start.d)) + (f.start.approx ? ' (data de referência do acompanhamento)' : '') + ' · previsto para ' + esc(pmDate(f.due)) + '</small>' + blocked(f.c) + '</div>' +
        '<button type="button" class="btn btn-sm" data-pm-fu="' + esc(f.key) + '" aria-label="' + esc("Marcar D" + f.step + " como feito: " + f.c.name) + '"' + (block ? ' disabled' : '') + '>Marcar como feito</button></li>';
    };
    let h = '<div class="pm-head"><div><span class="kicker">' + esc(pmDate(today)) + ' · horário de Brasília</span><h2 id="pmTodayTitle">Hoje</h2></div><span class="pm-tag">' + esc(sh.name + " · " + (sh.before ? "Início dos envios em 05/01/2027" : sh.reason)) + '</span></div>';
    h += '<div class="pm-summary"><div><span>Envios manuais de hoje</span><strong><span id="pmSentCount">' + sent.length + '</span> / ' + goal + '</strong><small>' + (goal ? (sent.length >= goal ? 'Meta diária atingida. Não ultrapassar 24 envios.' : 'Faltam ' + (goal - sent.length) + ' envios.') : sh.before ? 'Antes do início: 24 envios em cada dia de trabalho com clientes.' : esc(sh.reason)) + '</small><div class="pm-progress" role="progressbar" aria-label="Envios de hoje" aria-valuemin="0" aria-valuemax="' + Math.max(1, goal) + '" aria-valuenow="' + Math.min(sent.length, Math.max(1, goal)) + '"><span style="width:' + (goal ? Math.min(100, sent.length / goal * 100) : 0).toFixed(1) + '%"></span></div></div>' +
      '<div><span>Follow-ups vencidos</span><strong>' + due.length + '</strong><small>' + late + ' em atraso · ' + (due.length - late) + ' vencem hoje · ' + finishedFollow.length + ' concluídos hoje neste aparelho</small></div>' +
      '<div><span>Rotina em blocos</span><p class="pm-routine">' + esc(sh.before ? "Em 05/01 começam os envios manuais, com limite de 24 por dia." : sh.blocks) + '</p>' + (nextDay !== null ? '<small>Próximo dia de envio: ' + esc(pmDate(nextDay)) + ' · 24 envios</small>' : '') + '</div></div>';
    h += '<div class="pm-cadence" aria-label="Cadência de follow-up"><b>Cadência</b><span>D0 primeiro envio</span>' + [2, 5, 9, 14, 30].map((s) => '<span>D' + s + ' · ' + due.filter((f) => f.step === s).length + ' vencidos</span>').join("") + '</div>';
    h += '<h3 class="pm-subhead">Follow-ups vencidos</h3>';
    if (due.length) {
      h += '<ul class="pm-fu-list">' + due.slice(0, pmFollowCount).map(dueRow).join("") + '</ul>';
      if (due.length > pmFollowCount) h += '<button type="button" class="btn btn-sm" data-pm-more>Mostrar mais ' + Math.min(20, due.length - pmFollowCount) + ' de ' + (due.length - pmFollowCount) + '</button>';
    } else h += '<p class="pm-empty">Nenhum follow-up vencido hoje.' + (next.length ? ' O próximo vence em ' + esc(pmDate(next[0].due)) + '.' : '') + '</p>';
    if (finishedFollow.length) {
      h += '<details class="pm-details" data-pm-detail="fu-done"><summary>Follow-ups concluídos hoje (' + finishedFollow.length + ')</summary><ul class="pm-sublist">' + finishedFollow.map(([k]) => {
        const parts = k.split("|");
        return '<li>' + pmLink(parts[0]) + '<span>' + esc(parts[2] || "") + '</span><button type="button" class="btn btn-sm" data-pm-fu-undo="' + esc(k) + '">Desfazer</button></li>';
      }).join("") + '</ul></details>';
    }
    if (replied.length) h += '<details class="pm-details" data-pm-detail="replied"><summary>Clientes que responderam · continuar a conversa (' + replied.length + ')</summary><ul class="pm-sublist">' + replied.map((f) => '<li>' + pmLink(f.c) + '<span>' + esc(f.c.proxima_acao || "Responder de forma personalizada; cadência automática pausada.") + '</span>' + blocked(f.c) + '</li>').join("") + '</ul></details>';
    if (next.length) h += '<details class="pm-details" data-pm-detail="next"><summary>Próximos follow-ups (' + next.length + ')</summary><ul class="pm-sublist">' + next.slice(0, 50).map((f) => '<li>' + pmLink(f.c) + '<span>D' + f.step + ' em ' + esc(pmDate(f.due)) + '</span>' + (f.start.approx ? '<small>data de referência</small>' : '') + '</li>').join("") + '</ul>' + (next.length > 50 ? '<p class="pm-note">Mostrando os 50 mais próximos.</p>' : '') + '</details>';
    if (nodate.length) h += '<details class="pm-details" data-pm-detail="nodate"><summary>Enviados sem data registrada (' + nodate.length + ')</summary><div class="pm-links">' + nodate.map((f) => pmLink(f.c)).join("") + '</div></details>';
    if (ended.length) h += '<details class="pm-details" data-pm-detail="ended"><summary>Cadências encerradas (' + ended.length + ')</summary><ul class="pm-sublist">' + ended.map((f) => '<li>' + pmLink(f.c) + '<span>' + esc(f.reason) + '</span></li>').join("") + '</ul></details>';
    h += '<details class="pm-details" data-pm-detail="suggest"><summary>Sugestões de primeiros envios · Tier A (' + pmNum(candidates.length) + ' aptas com contato e sem risco pendente)</summary><p class="pm-note">Propostas prontas primeiro, depois maior pontuação. Intercale WhatsApp e e-mail. Todo envio depende da autorização do Ricardo.</p><ol class="pm-suggest">' + candidates.slice(0, 24).map((c) => '<li>' + pmLink(c) + '<small>' + pmTier(c).score + '/100 · ' + esc(canalLabelSafe(c)) + '</small></li>').join("") + '</ol></details>';
    if (sent.length) h += '<details class="pm-details" data-pm-detail="sent"><summary>Enviados hoje (' + sent.length + ')</summary><div class="pm-links">' + sent.map((c) => pmLink(c)).join("") + '</div></details>';
    h += '<p class="pm-note">O contador considera um primeiro envio por empresa registrado hoje. Follow-ups aparecem a partir de D2; se mais de uma etapa atrasar, mostramos apenas a etapa atual. D30 vale somente para quem respondeu ou pediu para falar depois. Marcações de follow-up ficam neste navegador.</p>';
    return h;
  }
  function canalLabelSafe(c) {
    const k = canalDe(c);
    if (k === "ambos") return "WhatsApp e e-mail";
    if (k === "wa") return "WhatsApp";
    if (k === "em") return "e-mail";
    return pmContact(c) ? "contato registrado; conferir canal" : "sem contato";
  }

  function pmSet(host, html) {
    if (!host || host._pmHtml === html) return;
    const active = document.activeElement;
    let focus = null;
    if (active && host.contains(active)) {
      if (active.id) focus = { id: active.id };
      else {
        const attrs = ["data-pm-goto", "data-pm-fu", "data-pm-filter", "data-pm-fu-undo", "data-pm-more"];
        for (const a of attrs) if (active.hasAttribute(a)) { focus = { a, v: active.getAttribute(a) }; break; }
        if (!focus && active.matches("details > summary")) focus = { detail: active.parentElement.dataset.pmDetail };
      }
    }
    host.querySelectorAll("details[data-pm-detail]").forEach((d) => { if (d.open) pmOpen.add(d.dataset.pmDetail); else pmOpen.delete(d.dataset.pmDetail); });
    host.innerHTML = html;
    host._pmHtml = html;
    host.querySelectorAll("details[data-pm-detail]").forEach((d) => { d.open = pmOpen.has(d.dataset.pmDetail); });
    if (focus) {
      let el = null;
      if (focus.id) el = document.getElementById(focus.id);
      else if (focus.a) el = Array.from(host.querySelectorAll("[" + focus.a + "]")).find((x) => x.getAttribute(focus.a) === focus.v);
      else if (focus.detail) { const d = Array.from(host.querySelectorAll("details[data-pm-detail]")).find((x) => x.dataset.pmDetail === focus.detail); el = d && d.querySelector("summary"); }
      if (el) el.focus({ preventScroll: true });
    }
  }

  function pmEnsure() {
    const rev = $("mrrPanel");
    if (rev) {
      let g = $("pmGoals");
      if (!g || g.parentElement !== rev) {
        if (g) g.remove();
        g = document.createElement("div");
        g.id = "pmGoals"; g.className = "pm-goals";
        g.setAttribute("role", "region"); g.setAttribute("aria-labelledby", "pmGoalsTitle");
        rev.appendChild(g);
      }
      const nav = document.querySelector("header nav");
      if (nav && !$("pmNav")) {
        const a = document.createElement("a"); a.id = "pmNav"; a.href = "#pmToday"; a.textContent = "Hoje";
        nav.insertBefore(a, nav.firstChild);
      }
    }
    if (!$("pmToday") && rev) {
      const today = document.createElement("section");
      today.id = "pmToday"; today.className = "ret-panel pm-panel"; today.setAttribute("aria-labelledby", "pmTodayTitle");
      const week = document.createElement("section");
      week.id = "pmWeek"; week.className = "ret-panel pm-panel"; week.setAttribute("aria-labelledby", "pmWeekTitle");
      rev.insertAdjacentElement("afterend", week);
      rev.insertAdjacentElement("afterend", today);
    }
    if (!$("pmTierFilter") && $("kzFilters")) {
      const label = document.createElement("label");
      label.htmlFor = "pmTierFilter";
      label.innerHTML = 'Tier de prioridade<select id="pmTierFilter"><option value="">Todos</option><option value="A">Tier A · 72 a 100</option><option value="B">Tier B · 55 a 71</option><option value="C">Tier C · abaixo de 55</option></select>';
      $("kzFilters").appendChild(label);
    }
  }

  function pmFillFilter() {
    const sel = $("pmTierFilter"); if (!sel || !STATE) return;
    const n = { A: 0, B: 0, C: 0 };
    STATE.companies.forEach((c) => { const t = pmTier(c); if (t) n[t.tier]++; });
    const html = '<option value="">Todos</option>' + [["A", "72 a 100"], ["B", "55 a 71"], ["C", "abaixo de 55"]].map(([t, r]) => '<option value="' + t + '">Tier ' + t + ' · ' + r + ' (' + pmNum(n[t]) + ')</option>').join("");
    if (sel._pmHtml !== html) { sel.innerHTML = html; sel._pmHtml = html; }
    sel.value = pmFilter;
  }

  let pmRendering = false;
  function pmRender() {
    if (!STATE || !Array.isArray(STATE.companies) || pmRendering) return;
    pmRendering = true;
    try {
      pmEnsure();
      pmIndexState = null;
      pmSet($("pmGoals"), pmGoalsHtml());
      pmSet($("pmWeek"), pmWeekHtml());
      pmSet($("pmToday"), pmTodayHtml());
      pmFillFilter();
      pmDecorate();
    } finally { pmRendering = false; }
  }

  const pmOldMatch = kzMatch;
  kzMatch = function (c) {
    if (!pmOldMatch(c)) return false;
    if (pmFilter) { const t = pmTier(c); return !!t && t.tier === pmFilter; }
    return true;
  };
  const pmOldPipeline = renderPipeline;
  renderPipeline = function () {
    const r = pmOldPipeline.apply(this, arguments);
    pmDecorate();
    if ($("pmTierFilter")) $("pmTierFilter").value = pmFilter;
    return r;
  };
  const pmOldClients = renderClients;
  renderClients = function () { const r = pmOldClients.apply(this, arguments); pmDecorate(); return r; };
  const pmOldGoto = gotoCompany;
  gotoCompany = function (id) {
    pmFilter = "";
    if ($("pmTierFilter")) $("pmTierFilter").value = "";
    return pmOldGoto.apply(this, arguments);
  };
  let pmTimer = null;
  function pmSchedule() {
    clearTimeout(pmTimer);
    pmTimer = setTimeout(pmRender, 0);
  }
  const pmOldReceita = renderReceita;
  renderReceita = function () {
    const r = pmOldReceita.apply(this, arguments);
    pmRender();
    return r;
  };

  function pmLoad() {
    if (pmLoading) return pmLoading;
    const get = async (file) => {
      const res = await fetch("data/" + file + "?v=" + PM_VERSION + "&t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    };
    pmLoading = Promise.all([
      get("tiers.json").then((d) => {
        if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("Formato inválido");
        pmTiers = Object.assign(Object.create(null), d); pmTierStatus = "ready"; pmCache = new WeakMap();
      }).catch(() => { if (pmTierStatus !== "ready") pmTierStatus = "error"; }),
      get("plano-semana.json").then((d) => {
        if (!d || !Array.isArray(d.acoes)) throw new Error("Formato inválido");
        pmPlan = d; pmPlanStatus = "ready";
      }).catch(() => { if (pmPlanStatus !== "ready") pmPlanStatus = "error"; })
    ]).then(() => {
      pmLoading = null;
      if (STATE) {
        if (pmFilter) renderPipeline();
        pmRender();
        if (location.hash.startsWith("#co-")) {
          const raw = location.hash.slice(4);
          let id = raw; try { id = decodeURIComponent(raw); } catch (e) {}
          if (!pmHashDone && pmCompanies().has(id)) { pmHashDone = true; gotoCompany(id); }
        }
      }
    });
    return pmLoading;
  }
  let pmHashDone = false;

  pmEnsure();
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!el || !STATE) return;
    if (el.id === "pmTierFilter") {
      pmFilter = el.value; kzPipePage = 1; renderPipeline(); return;
    }
    if (el.hasAttribute("data-pm-check")) {
      const id = el.dataset.pmCheck;
      const a = pmPlan && pmPlan.acoes.find((x) => x.id === id);
      pmChecks[id] = el.checked;
      if (!el.checked && a) {
        (a.empresas || []).forEach((x) => { delete pmChecks[pmSubKey(a, x)]; });
        if (pmActionDone(a)) showToast("Os dados atuais já registram esta ação como concluída.");
      }
      pmSave(PM_CHECK_KEY, pmChecks); pmRender(); return;
    }
    if (el.hasAttribute("data-pm-sub")) {
      const a = pmPlan && pmPlan.acoes.find((x) => x.id === el.dataset.pmSub);
      if (!a) return;
      if (pmChecks[a.id]) {
        (a.empresas || []).forEach((x) => { pmChecks[pmSubKey(a, x)] = true; });
        delete pmChecks[a.id];
      }
      pmChecks[a.id + "|" + el.dataset.pmId] = el.checked;
      pmSave(PM_CHECK_KEY, pmChecks); pmRender();
    }
  });
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!target || !target.closest || !STATE) return;
    const go = target.closest("[data-pm-goto]");
    if (go) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); pmHashDone = true; gotoCompany(go.dataset.pmGoto); return;
    }
    const filter = target.closest("[data-pm-filter]");
    if (filter) {
      pmFilter = filter.dataset.pmFilter;
      activeStage = "all"; activeStatus = "all"; retFilter = "all";
      $("pipeSearch").value = ""; $("onlyCockpit").checked = false;
      Object.keys(kzF).forEach((k) => { kzF[k] = ""; });
      ["kzCity", "kzSector", "kzVerdict", "kzPrio", "kzProd", "kzStat"].forEach((s) => { if ($(s)) $(s).value = ""; });
      kzPipePage = 1; renderPipeline(); pmFillFilter();
      $("pipeline").scrollIntoView({ block: "start" });
      return;
    }
    const fu = target.closest("[data-pm-fu]");
    if (fu) { pmFu[fu.dataset.pmFu] = new Date().toISOString(); pmSave(PM_FU_KEY, pmFu); pmRender(); return; }
    const undo = target.closest("[data-pm-fu-undo]");
    if (undo) { delete pmFu[undo.dataset.pmFuUndo]; pmSave(PM_FU_KEY, pmFu); pmRender(); return; }
    if (target.closest("[data-pm-more]")) { pmFollowCount += 20; pmRender(); return; }
    if (target.closest("[data-pm-retry]")) { pmLoad(); return; }
    if (target.closest("#btnRefresh")) pmLoad();
    if (target.closest("[data-lancado], [data-desfazer], [data-kz-sent], [data-kz-undo], [data-ret-save], [data-ret-undo], #btnImportMarks")) pmSchedule();
  });
  window.addEventListener("storage", (e) => {
    if ([PM_CHECK_KEY, PM_FU_KEY].includes(e.key) || e.key === null) {
      pmChecks = pmRead(PM_CHECK_KEY); pmFu = pmRead(PM_FU_KEY); pmRender();
    } else if (e.key === MARKS_KEY || e.key === RET_LOCAL_KEY) {
      try {
        if (e.key === MARKS_KEY) MARKS = JSON.parse(e.newValue || "{}") || {};
        if (e.key === RET_LOCAL_KEY) RET_LOCAL = JSON.parse(e.newValue || "{}") || {};
      } catch (err) {}
      pmRender();
    }
  });
  let pmLastDay = pmToday();
  setInterval(() => { if (pmToday() !== pmLastDay) { pmLastDay = pmToday(); pmRender(); } }, 30000);
  const pmMobile = window.matchMedia("(max-width: 640px)");
  if (pmMobile.addEventListener) pmMobile.addEventListener("change", pmRender);
  window.__planoMetas = () => {
    const counts = { A: 0, B: 0, C: 0 }, contact = { A: 0, B: 0, C: 0 };
    if (STATE) STATE.companies.forEach((c) => { const t = pmTier(c); if (t) { counts[t.tier]++; if (pmContact(c)) contact[t.tier]++; } });
    return { counts, contact, tiers: pmTierStatus, plano: pmPlanStatus, mrr: STATE ? STATE.companies.filter(mrrContracted).reduce((a, c) => a + c.mensalidade, 0) : null };
  };
  pmRender();
  pmLoad();

  // --- Modulo de Nichos e Modelos Base (site + cockpit por nicho) ---
  const NC_VERSION = "20261231nichos2";
  let ncData = null, ncFilter = "", ncLoading = null;
  const NC_CACHE = new WeakMap();

  function ncNorm(s) {
    return String(s || "").trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/s+/g, " ");
  }

  function ncSlugOf(c) {
    if (!c) return "outros";
    if (NC_CACHE.has(c)) return NC_CACHE.get(c);
    let slug = "outros";
    if (ncData) {
      const id = String(c.id || "");
      if (ncData.id_to_nicho && ncData.id_to_nicho[id]) {
        slug = ncData.id_to_nicho[id];
      } else if (Array.isArray(ncData.rules)) {
        const s = ncNorm(c.sector || c.setor || c.nicho || "");
        const n = ncNorm(c.name || "");
        let hit = null;
        for (const r of ncData.rules) {
          if (r.kws.some((kw) => s.includes(kw))) { hit = r.slug; break; }
        }
        if (!hit) {
          for (const r of ncData.rules) {
            if (r.kws.some((kw) => n.includes(kw))) { hit = r.slug; break; }
          }
        }
        if (hit) slug = hit;
      }
    }
    if (ncData) NC_CACHE.set(c, slug);
    return slug;
  }

  function ncInfo(slug) {
    if (!ncData || !Array.isArray(ncData.nichos)) return null;
    return ncData.nichos.find((x) => x.slug === slug) || null;
  }

  function ncEnsureStyle() {
    if ($("ncNichosCss")) return;
    const st = document.createElement("style");
    st.id = "ncNichosCss";
    st.textContent = ".nc-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 12px;padding:10px 14px;border-radius:12px;border:1px solid rgba(56,189,248,0.28);background:rgba(56,189,248,0.08);font-size:.84rem}.nc-bar-links{display:flex;flex-wrap:wrap;gap:8px}.nc-btn{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:8px;text-decoration:none;font-weight:700;font-size:.8rem;border:1px solid rgba(148,163,184,0.3);color:inherit;background:rgba(15,23,42,0.35)}.nc-btn.pri{background:#0284c7;color:#fff;border-color:#0284c7}.nc-card-line{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 4px;font-size:.76rem}.nc-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:rgba(56,189,248,0.14);color:#7dd3fc;font-weight:700}.nc-mini{text-decoration:none;padding:2px 7px;border-radius:6px;border:1px solid rgba(148,163,184,0.28);color:inherit;font-weight:600}";
    document.head.appendChild(st);
  }

  function ncEnsureUi() {
    ncEnsureStyle();
    if (!$("ncNichoFilter") && $("kzFilters")) {
      const lbl = document.createElement("label");
      lbl.htmlFor = "ncNichoFilter";
      lbl.textContent = "Nicho Propus";
      const sel = document.createElement("select");
      sel.id = "ncNichoFilter";
      const opt0 = document.createElement("option");
      opt0.value = ""; opt0.textContent = "Todos os nichos (18)";
      sel.appendChild(opt0);
      lbl.appendChild(sel);
      $("kzFilters").appendChild(lbl);
    }
    if (!$("ncModelBar") && $("kzFilters")) {
      const bar = document.createElement("div");
      bar.id = "ncModelBar";
      bar.className = "nc-bar";
      $("kzFilters").insertAdjacentElement("afterend", bar);
    }
  }

  function ncFillFilter() {
    ncEnsureUi();
    const sel = $("ncNichoFilter");
    if (!sel || !STATE || !ncData) return;
    const counts = Object.create(null);
    STATE.companies.forEach((c) => {
      if (!kzApta(c)) return;
      const sl = ncSlugOf(c);
      counts[sl] = (counts[sl] || 0) + 1;
    });
    const prev = ncFilter;
    sel.textContent = "";
    const o0 = document.createElement("option");
    o0.value = ""; o0.textContent = "Todos os nichos (" + ncData.nichos.length + ")";
    sel.appendChild(o0);
    ncData.nichos.forEach((n) => {
      const o = document.createElement("option");
      o.value = n.slug;
      o.textContent = n.nome + " (" + (counts[n.slug] || 0) + " aptas)";
      sel.appendChild(o);
    });
    sel.value = prev;
    ncRenderBar(counts);
  }

  function ncRenderBar(counts) {
    const bar = $("ncModelBar");
    if (!bar || !ncData) return;
    bar.textContent = "";
    const left = document.createElement("div");
    const right = document.createElement("div");
    right.className = "nc-bar-links";
    const info = ncFilter ? ncInfo(ncFilter) : null;
    if (info) {
      const strong = document.createElement("strong");
      strong.textContent = "Modelos do nicho: " + info.nome;
      const span = document.createElement("span");
      span.style.marginLeft = "8px";
      span.style.opacity = "0.85";
      span.textContent = "(" + (counts ? (counts[info.slug] || 0) : info.aptas) + " aptas)";
      left.appendChild(strong); left.appendChild(span);

      const aSite = document.createElement("a");
      aSite.className = "nc-btn pri"; aSite.href = info.site_url; aSite.target = "_blank"; aSite.rel = "noopener";
      aSite.textContent = "Esqueleto de Site";
      const aCock = document.createElement("a");
      aCock.className = "nc-btn pri"; aCock.href = info.cockpit_url; aCock.target = "_blank"; aCock.rel = "noopener";
      aCock.textContent = "Cockpit Base";
      const aAll = document.createElement("a");
      aAll.className = "nc-btn"; aAll.href = ncData.indice_modelos; aAll.target = "_blank"; aAll.rel = "noopener";
      aAll.textContent = "Biblioteca (18 nichos)";
      right.appendChild(aSite); right.appendChild(aCock); right.appendChild(aAll);
    } else {
      const strong = document.createElement("strong");
      strong.textContent = "Modelos por Nicho prontos para clonar:";
      const span = document.createElement("span");
      span.style.marginLeft = "6px"; span.style.opacity = "0.85";
      span.textContent = "selecione um nicho no filtro acima ou abra a biblioteca completa.";
      left.appendChild(strong); left.appendChild(span);

      const aAll = document.createElement("a");
      aAll.className = "nc-btn pri"; aAll.href = ncData.indice_modelos; aAll.target = "_blank"; aAll.rel = "noopener";
      aAll.textContent = "Abrir Biblioteca (18 sites + 18 cockpits)";
      right.appendChild(aAll);
    }
    bar.appendChild(left); bar.appendChild(right);
  }

  function ncDecorate() {
    if (!STATE || !ncData) return;
    const grid = $("pipeGrid");
    if (!grid) return;
    const byId = new Map();
    STATE.companies.forEach((c) => byId.set(String(c.id), c));
    Array.from(grid.querySelectorAll(".co-card")).concat(Array.from(document.querySelectorAll("#empresasPrioritarias .co-card[data-prio-co]"))).forEach((el) => {
      if (!el.dataset.prioCo && !el.id.startsWith("co-")) return;
      const c = byId.get(el.dataset.prioCo || el.id.slice(3));
      if (!c) return;
      const host = el.firstElementChild;
      if (!host) return;
      const slug = ncSlugOf(c);
      const info = ncInfo(slug);
      if (!info) return;
      let old = Array.from(host.children).find((x) => x.classList.contains("nc-card-line"));
      if (old && old.dataset.ncSlug === slug) return;
      const line = document.createElement("div");
      line.className = "nc-card-line";
      line.dataset.ncSlug = slug;
      const tag = document.createElement("span");
      tag.className = "nc-tag";
      tag.textContent = "Nicho: " + info.nome;
      const aS = document.createElement("a");
      aS.className = "nc-mini"; aS.href = info.site_url; aS.target = "_blank"; aS.rel = "noopener"; aS.textContent = "Modelo Site";
      const aC = document.createElement("a");
      aC.className = "nc-mini"; aC.href = info.cockpit_url; aC.target = "_blank"; aC.rel = "noopener"; aC.textContent = "Modelo Cockpit";
      line.appendChild(tag); line.appendChild(aS); line.appendChild(aC);
      const head = host.querySelector(":scope > h3");
      if (old) old.replaceWith(line);
      else if (head) head.insertAdjacentElement("afterend", line);
      else host.insertAdjacentElement("beforeend", line);
    });
  }

  const ncOldMatch = kzMatch;
  kzMatch = function (c) {
    if (!ncOldMatch(c)) return false;
    if (ncFilter && ncData) return ncSlugOf(c) === ncFilter;
    return true;
  };
  const ncOldPipeline = renderPipeline;
  renderPipeline = function () {
    const r = ncOldPipeline.apply(this, arguments);
    ncFillFilter();
    ncDecorate();
    return r;
  };
  const ncOldGoto = gotoCompany;
  gotoCompany = function (id) {
    ncFilter = "";
    if ($("ncNichoFilter")) $("ncNichoFilter").value = "";
    return ncOldGoto.apply(this, arguments);
  };

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el && el.id === "ncNichoFilter" && STATE) {
      ncFilter = el.value;
      kzPipePage = 1;
      renderPipeline();
    }
  });

  function ncLoad() {
    if (ncLoading) return ncLoading;
    ncLoading = fetch("data/nichos.json?v=" + NC_VERSION + "&t=" + Date.now(), { cache: "no-store" })
      .then((res) => { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then((d) => {
        if (!d || !Array.isArray(d.nichos)) throw new Error("Formato inválido");
        ncData = d;
        if (STATE) { ncFillFilter(); ncDecorate(); }
      })
      .catch(() => {})
      .finally(() => { ncLoading = null; });
    return ncLoading;
  }
  ncEnsureUi();
  ncLoad();

  // ===== Proteção da Propus =====
  (() => {
    const root = $("protecao");
    if (!root) return;
    const KEY = "propus_cockpit_protecao_v1";
    let cfg = null, loading = null, lastSig = "", built = false;
    const money = (v) => "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const pct = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
    const num = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
    const cents = (v) => Math.round(v * 100);
    const paid = (v) => ["pago", "paga", "recebido", "recebida", "confirmado", "paid"].includes(String(v || "").trim().toLowerCase());

    let local = readLocal();
    function readLocal() {
      try {
        const v = JSON.parse(localStorage.getItem(KEY) || "{}");
        return {
          percentuais: v && v.percentuais && typeof v.percentuais === "object" ? { imposto: String(v.percentuais.imposto ?? ""), reserva: String(v.percentuais.reserva ?? "") } : { imposto: "", reserva: "" },
          checklist: v && v.checklist && typeof v.checklist === "object" && !Array.isArray(v.checklist) ? v.checklist : {}
        };
      } catch (e) { return { percentuais: { imposto: "", reserva: "" }, checklist: {} }; }
    }
    function saveLocal() {
      try {
        localStorage.setItem(KEY, JSON.stringify(local));
        $("ppStorage").textContent = "Alterações salvas somente neste navegador.";
      } catch (e) {
        $("ppStorage").textContent = "Não foi possível salvar neste navegador. As alterações ficam apenas enquanto esta página estiver aberta.";
      }
    }
    function day(v) {
      if (typeof v !== "string" || !v) return null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        const d = new Date(v + "T12:00:00Z");
        return !isNaN(d) && d.toISOString().slice(0, 10) === v ? v : null;
      }
      const d = new Date(v);
      if (isNaN(d)) return null;
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map((x) => [x.type, x.value]));
      return p.year + "-" + p.month + "-" + p.day;
    }
    const brDay = (d) => d ? d.split("-").reverse().join("/") : "data não registrada";
    function period() {
      const end = day(new Date().toISOString());
      const y = Number(end.slice(0, 4)) - 1, m = Number(end.slice(5, 7)), dd = Number(end.slice(8, 10));
      const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const prev = new Date(Date.UTC(y, m - 1, Math.min(dd, last)));
      prev.setUTCDate(prev.getUTCDate() + 1);
      return { start: prev.toISOString().slice(0, 10), end };
    }
    const companies = () => STATE && Array.isArray(STATE.companies) ? STATE.companies : [];
    const nameOf = (c) => String((c && (c.name || c.nome)) || (c && c.id) || "Empresa");
    const barter = (c) => !!c && (c.permuta === true || /permuta/i.test(String(c.mensalidade_fonte || "")) || String(c.mensalidade_status || "") === "permuta");

    function finance() {
      const cs = companies(), byId = new Map(cs.map((c) => [String(c.id), c]));
      const all = [], pending = [], seen = new Set();
      const detailed = new Set();
      function addList(list, owner) {
        if (!Array.isArray(list)) return;
        list.forEach((p, i) => {
          if (!p || typeof p !== "object") return;
          const cid = String(p.empresa_id ?? p.company_id ?? (owner ? owner.id : ""));
          const c = byId.get(cid) || owner;
          if (cid) detailed.add(cid);
          if (!num(p.valor ?? p.value ?? p.amount)) return;
          const valor = p.valor ?? p.value ?? p.amount;
          const key = p.id != null ? "p:" + String(p.id) : "p:" + cid + ":" + (owner ? "c" : "s") + ":" + i;
          if (seen.has(key)) return;
          seen.add(key);
          const item = { nome: c ? nameOf(c) : "Recebimento registrado", descricao: String(p.descricao || p.item || "Recebimento") + (p.vencimento ? " · vencimento " + rrDate(p.vencimento) : ""), valor, data: day(p.pago_em || p.data_pagamento || p.recebido_em || p.data) };
          const isPaid = p.pagamento_pendente !== true && (p.pago === true || paid(p.status));
          if (p.permuta === true || p.status === "permuta") return;
          if (isPaid) all.push(item);
          else if (p.pagamento_pendente === true || ["pendente", "pending"].includes(String(p.status || "").toLowerCase())) pending.push(item);
        });
      }
      if (STATE) { addList(STATE.recebimentos, null); addList(STATE.pagamentos, null); }
      cs.forEach((c) => {
        if (Array.isArray(c.recebimentos)) addList(c.recebimentos, c);
        if (Array.isArray(c.pagamentos)) addList(c.pagamentos, c);
      });
      cs.forEach((c) => {
        const id = String(c.id);
        if (detailed.has(id) || barter(c)) return;
        const base = { nome: nameOf(c), descricao: String(c.valor_implantacao_item || "Recebimento"), data: day(c.pago_em || c.data_pagamento || c.recebido_em) };
        if (num(c.valor_recebido) || num(c.valor_pago)) {
          if (c.pagamento_pendente === true) pending.push({ ...base, valor: num(c.valor_implantacao) ? c.valor_implantacao : (c.valor_recebido ?? c.valor_pago) });
          else all.push({ ...base, valor: num(c.valor_recebido) ? c.valor_recebido : c.valor_pago });
          return;
        }
        if (num(c.valor_implantacao)) {
          if (c.pagamento_pendente === true) pending.push({ ...base, valor: c.valor_implantacao });
          else if (c.pago === true || c.pagamento_confirmado === true || paid(c.pagamento_status) || paid(c.valor_implantacao_status) || c.pagamento_pendente === false) {
            all.push({ ...base, valor: c.valor_implantacao });
          }
        }
      });
      const per = period();
      const inside = [], undated = [], excluded = [];
      all.forEach((p) => {
        if (!p.data) undated.push(p);
        else if (p.data >= per.start && p.data <= per.end) inside.push(p);
        else excluded.push(p);
      });
      // Recebimento pago sem data entra por precaução e é sinalizado para conferência.
      const counted = inside.concat(undated);
      counted.sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")));
      const sum = (a) => a.reduce((s, p) => s + cents(p.valor), 0) / 100;
      return { per, counted, undated, excluded, pending, total: sum(counted), pendingTotal: sum(pending) };
    }

    function closed() {
      const map = new Map();
      companies().forEach((c) => { if (statusOf(c) === "fechada") map.set(String(c.id), c); });
      return Array.from(map.values());
    }
    function parseSplit() {
      const a = local.percentuais.imposto.trim(), b = local.percentuais.reserva.trim();
      if (a === "" && b === "") return { state: "empty", message: "Percentuais a definir com o contador. Preencha os dois campos para calcular a separação." };
      const parse = (v) => v === "" ? NaN : Number(v.replace(",", "."));
      const i = parse(a), r = parse(b);
      if ((a !== "" && (!Number.isFinite(i) || i < 0 || i > 100)) || (b !== "" && (!Number.isFinite(r) || r < 0 || r > 100)))
        return { state: "error", message: "Informe percentuais entre 0 e 100. A separação não foi calculada." };
      if (a === "" || b === "") return { state: "empty", message: "Preencha o imposto e a reserva para calcular. Percentuais a definir com o contador." };
      if (i + r > 100) return { state: "error", message: "Imposto e reserva somam mais de 100%. Ajuste os percentuais." };
      return { state: "ok", i, r, message: "Separação calculada com os percentuais informados neste navegador. Confirme com o contador." };
    }
    function split(valor, s) {
      const total = cents(valor);
      const i = Math.round(total * s.i / 100), r = Math.round(total * s.r / 100);
      return { imposto: i / 100, reserva: r / 100, disponivel: (total - i - r) / 100 };
    }


    function ppTratadoHtml() {
      const t = cfg.tratado_eau;
      if (!t) return "";
      const cls = { "Fato":"tr-fato", "Estimativa":"tr-est", "Hipótese":"tr-hip", "Hipótese a validar":"tr-hip", "Recomendação":"tr-rec" };
      const item = (it) => {
        const sources = (it.fontes || []).map((k) => {
          const s = t.fontes[k];
          return s ? '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + '</a>' : "";
        }).join("");
        return '<div class="tr-item"><div class="tr-head"><span class="tr-tag ' + (cls[it.tipo] || "") + '">' + esc(it.tipo) + '</span>' +
          (it.titulo ? '<strong>' + esc(it.titulo) + '</strong>' : '') + '</div><p>' + esc(it.texto) + '</p>' +
          (sources ? '<div class="tr-sources">Fonte oficial: ' + sources + '</div>' : '') + '</div>';
      };
      const section = (id, title, body, open) => '<details class="tr-group" id="' + id + '"' + (open ? " open" : "") + '><summary>' + esc(title) + '</summary><div class="tr-body">' + body + '</div></details>';
      const p = t.simulacao.padrao;
      const field = (id, label, value, max) => '<label for="' + id + '">' + esc(label) + '<input id="' + id + '" type="number" inputmode="decimal" min="0" ' + (max ? 'max="' + max + '" ' : '') + 'step="0.01" value="' + value + '" data-tr-input autocomplete="off"></label>';
      let h = '<article class="card pp-block" id="ppTratado" aria-labelledby="ppTratadoTitulo">' +
        '<div class="pp-title"><h3 id="ppTratadoTitulo">7. ' + esc(t.titulo) + '</h3><span class="pp-badge pp-blue">Guia genérico</span></div>' +
        '<p class="pp-note">' + esc(t.introducao) + '</p>' +
        '<div class="tr-toolbar"><button type="button" class="btn btn-sm" id="trExpandir" aria-expanded="false">Expandir todo o guia</button></div>';
      t.grupos.forEach((g, i) => {
        h += section("tr-" + g.id, "7." + (i + 1) + " " + g.titulo, g.itens.map(item).join(""), i === 0);
      });
      h += section("tr-comparacao", "7.4 Comparação lado a lado: Brasil e EAU",
        '<div class="tr-compare"><div class="tr-compare-head"><span>Tema</span><span>Brasil</span><span>Emirados Árabes Unidos</span></div>' +
        t.comparacao.map((r) => '<div class="tr-compare-row"><strong class="tr-topic">' + esc(r.tema) + '</strong><div><span class="tr-country">Brasil</span>' + item(r.brasil) + '</div><div><span class="tr-country">EAU</span>' + item(r.eau) + '</div></div>').join("") + '</div></div>');

      h += section("tr-simulacao", "7.5 Simulação de receita com clientes brasileiros",
        '<p><span class="tr-tag tr-est">Estimativa</span> <strong>Estimativa ilustrativa</strong></p><p class="pp-note">' + esc(t.simulacao.introducao) + '</p>' +
        '<div class="tr-fields">' +
        field("trReceita","Receita mensal ilustrativa (R$)",p.receita) +
        field("trCustos","Custos operacionais (% da receita)",p.custos,100) +
        field("trEmpA","Tributos da empresa · cenário A (% da receita)",p.empresaA,100) +
        field("trEmpB","Tributos da empresa · cenário B (% da receita)",p.empresaB,100) +
        '</div><label class="tr-period" for="trPeriodo">Período exibido<select id="trPeriodo"><option value="1">Mensal</option><option value="12">Anual · 12 meses iguais</option></select></label>' +
        '<p class="pp-note" id="trErro" role="status" aria-live="polite"></p><div id="trResultado" aria-live="polite"></div>' +
        '<div class="tr-actions"><button type="button" class="btn btn-sm" id="trRestaurar">Restaurar valores ilustrativos</button></div>' +
        t.simulacao.premissas.map(item).join("") + item(t.simulacao.notaUAE));
      h += section("tr-tempo","7.6 Linha do tempo: antes, na saída e depois",
        '<ol class="tr-time">' + t.etapas.map((e) => '<li><h4>' + esc(e.fase) + '</h4><p class="tr-prazo">' + esc(e.prazo) + '</p>' + e.itens.map(item).join("") + '</li>').join("") + '</ol>');
      h += section("tr-complementos","7.7 Empresa, estabelecimentos permanentes, previdência e pontos adicionais",(t.complementos || []).map(item).join(""));
      h += section("tr-riscos","7.8 Riscos e perguntas para os profissionais",t.riscos.map(item).join(""));
      h += '<p class="tr-footer">' + esc(t.rodape) + '</p></article>';
      return h;
    }

    function ppTratadoCalcular() {
      const ids = ["trReceita","trCustos","trEmpA","trEmpB"];
      const raw = ids.map((id) => $(id).value.trim());
      const [receita, custos, empA, empB] = raw.map((v) => v === "" ? NaN : Number(v));
      const err = $("trErro");
      const invalid = !Number.isFinite(receita) || receita < 0 || [custos,empA,empB].some((v) => !Number.isFinite(v) || v < 0 || v > 100);
      ids.forEach((id,i) => {
        const v = Number(raw[i]);
        $(id).setAttribute("aria-invalid",String(raw[i] === "" || !Number.isFinite(v) || v < 0 || (i > 0 && v > 100)));
      });
      if (invalid) {
        err.textContent = "Informe receita igual ou maior que zero e percentuais entre 0 e 100.";
        err.classList.add("pp-error");
        $("trResultado").innerHTML = "";
        return;
      }
      err.textContent = ""; err.classList.remove("pp-error");
      const round = (v) => Math.round(v * 100) / 100;
      const custo = receita * custos / 100;
      const empresa = (nome, taxa, naoResidente) => {
        const impostoEmpresa = round(receita * taxa / 100);
        const lucro = round(receita - custo - impostoEmpresa);
        if (lucro < 0) return { nome, impostoEmpresa: impostoEmpresa, retencao: 0, imposto: impostoEmpresa, liquido: lucro, negativo: true };
        const retencao = round(naoResidente ? lucro * 0.10 : lucro > 50000 ? lucro * 0.10 : 0);
        return { nome, impostoEmpresa, retencao, imposto: round(impostoEmpresa + retencao), liquido: round(lucro - retencao), negativo: false };
      };
      const direto = (nome, taxa) => {
        const retencao = round(receita * taxa);
        return { nome, impostoEmpresa: 0, retencao, imposto: retencao, liquido: round(receita - custo - retencao), negativo: receita - custo - retencao < 0 };
      };
      const rows = [
        empresa("A · Sócio residente no Brasil; empresa brasileira fatura",empA,false),
        empresa("B · Sócio nos EAU; empresa brasileira fatura e distribui lucros",empB,true),
        direto("C · Sócio nos EAU recebe diretamente; serviços a 25%",0.25),
        direto("D · Sócio nos EAU recebe diretamente; serviços técnicos a 15%",0.15)
      ];
      const m = Number($("trPeriodo").value) || 1;
      const v = (n) => (n < 0 ? "− " : "") + money(Math.abs(n * m));
      const signed = (n) => Math.abs(n) < 0.005 ? money(0) : (n > 0 ? "+ " : "− ") + money(Math.abs(n * m));
      $("trResultado").innerHTML = '<div class="pp-tablewrap"><table class="pp-table tr-table"><caption class="tr-caption">Estimativa ilustrativa · ' + (m === 12 ? "anual" : "mensal") + '</caption><thead><tr>' +
        '<th scope="col">Cenário</th><th scope="col">Tributos da empresa no Brasil</th><th scope="col">Retenção no Brasil</th><th scope="col">Imposto nos EAU (premissa)</th><th scope="col">Total de tributos</th><th scope="col">Líquido após custos e tributos</th><th scope="col">Diferença de tributos em relação a A</th></tr></thead><tbody>' +
        rows.map((r) => '<tr><th scope="row">' + esc(r.nome) + (r.negativo ? '<small>Resultado negativo: receita insuficiente para cobrir custos e tributos.' + (r.nome[0] === "A" || r.nome[0] === "B" ? " Sem distribuição de lucros." : "") + '</small>' : '') + '</th>' +
          '<td data-l="Tributos da empresa no Brasil">' + v(r.impostoEmpresa) + '</td>' +
          '<td data-l="Retenção no Brasil">' + v(r.retencao) + '</td>' +
          '<td data-l="Imposto nos EAU (premissa)">' + (r.nome[0] === "A" ? "Não se aplica" : v(0)) + '</td>' +
          '<td data-l="Total de tributos"><strong>' + v(r.imposto) + '</strong></td>' +
          '<td data-l="Líquido após custos e tributos"><strong>' + v(r.liquido) + '</strong></td>' +
          '<td data-l="Diferença de tributos em relação a A">' + signed(r.imposto-rows[0].imposto) + '</td></tr>').join("") +
        '</tbody></table></div><p class="pp-note">Hipótese para todos os cenários: o resultado varia conforme regime, classificação do serviço e elegibilidade ao acordo. A coluna de diferença positiva indica mais tributos que no cenário A; negativa indica menos tributos, somente nestas premissas.</p>';
    }

    function ppTratadoInit() {
      const box = $("ppTratado");
      if (!box) return;
      box.addEventListener("input", (e) => { if (e.target.matches("[data-tr-input]")) ppTratadoCalcular(); });
      $("trPeriodo").addEventListener("change", ppTratadoCalcular);
      $("trRestaurar").addEventListener("click", () => {
        const p = cfg.tratado_eau.simulacao.padrao;
        $("trReceita").value = p.receita; $("trCustos").value = p.custos;
        $("trEmpA").value = p.empresaA; $("trEmpB").value = p.empresaB;
        $("trPeriodo").value = "1";
        ppTratadoCalcular();
      });
      const sync = () => {
        const all = Array.from(box.querySelectorAll("details.tr-group"));
        const open = all.every((d) => d.open);
        $("trExpandir").textContent = open ? "Recolher todo o guia" : "Expandir todo o guia";
        $("trExpandir").setAttribute("aria-expanded",String(open));
      };
      $("trExpandir").addEventListener("click", () => {
        const all = Array.from(box.querySelectorAll("details.tr-group"));
        const open = !all.every((d) => d.open);
        all.forEach((d) => { d.open = open; });
        sync();
      });
      box.addEventListener("toggle",sync,true);
      ppTratadoCalcular();
    }

    function build() {
      root.innerHTML =
        '<div class="sec-head"><div><span class="kicker">Área privada</span><h2 id="h-protecao" tabindex="-1">Proteção da Propus</h2>' +
        '<p class="pp-note">Controle de faturamento, separação de recebimentos, documentos dos clientes e conflitos de interesse. As marcações deste painel ficam somente neste navegador.</p></div></div>' +
        '<div class="pp-resumo" id="ppResumo"></div>' +
        '<article class="card pp-block" id="ppTermometro"><div class="pp-title"><h3>1. Termômetro de faturamento · últimos 12 meses</h3><span class="pp-badge">Regime a confirmar</span></div><div id="ppTerm"></div></article>' +
        '<article class="card pp-block" id="ppSeparacao"><div class="pp-title"><h3>2. Separação de cada recebimento</h3><span class="pp-badge">Percentuais a definir com o contador</span></div>' +
        '<p class="pp-note">' + esc(cfg.separacao.nota) + ' ' + esc(cfg.separacao.reserva_recomendada) + '</p>' +
        '<div class="pp-fields">' +
        '<label for="ppImposto">Imposto (%) <span>a definir com o contador</span><input id="ppImposto" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="a definir com o contador" aria-describedby="ppSplitMsg"></label>' +
        '<label for="ppReserva">Reserva (%) <span>a definir com o contador</span><input id="ppReserva" type="number" inputmode="decimal" min="0" max="100" step="0.01" placeholder="a definir com o contador" aria-describedby="ppSplitMsg"></label>' +
        '<div class="pp-remaining"><span>Disponível (%)</span><strong id="ppDisponivel">—</strong><small>O que restar após imposto e reserva</small></div></div>' +
        '<p id="ppSplitMsg" class="pp-note" role="status" aria-live="polite"></p>' +
        '<div class="pp-actions"><button class="btn btn-sm" type="button" id="ppLimpar">Limpar percentuais</button></div>' +
        '<div id="ppSplits"></div><details class="pp-details" id="ppPreco"><summary>Calculadora de preço mínimo</summary><p class="pp-note"><strong>Preço mínimo = (custos + horas) ÷ (1 − impostos − taxas − margem)</strong></p><p class="pp-note">Custos e horas em reais; informe as horas já convertidas em valor do trabalho. Impostos, taxas e margem são percentuais do preço final. Simulação temporária, não salva; confirme os percentuais com o contador.</p><div class="pp-calc-grid"><label for="ppPrCustos">Custos (R$)<input id="ppPrCustos" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="preco"></label><label for="ppPrHoras">Horas convertidas em valor (R$)<input id="ppPrHoras" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="preco"></label><label for="ppPrImpostos">Impostos (%)<input id="ppPrImpostos" type="number" min="0" max="100" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="preco"></label><label for="ppPrTaxas">Taxas (%)<input id="ppPrTaxas" type="number" min="0" max="100" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="preco"></label><label for="ppPrMargem">Margem (%)<input id="ppPrMargem" type="number" min="0" max="100" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="preco"></label></div><p class="pp-note" id="ppPrecoOut" role="status" aria-live="polite">Preencha os campos para calcular.</p></details></article>' +
        '<article class="card pp-block" id="ppClientes"><div class="pp-title"><h3>3. Checklist dos clientes fechados</h3><span class="pp-badge" id="ppClientesResumo"></span></div>' +
        '<p class="pp-note">' + esc(cfg.contrato_nota) + '</p><p class="pp-note">Marque cada item após conferir o documento. Marcar o pagamento aqui não altera o faturamento, que considera apenas recebimentos pagos registrados nos dados do cockpit.</p>' +
        '<div class="pp-grid" id="ppChecklist"></div></article>' +
        '<article class="card pp-block" id="ppRegime"><div class="pp-title"><h3>4. Status do regime tributário</h3><span class="pp-badge">a confirmar</span></div>' +
        '<div class="pp-grid pp-grid3">' + cfg.regime.map((r) => '<div class="pp-sub"><h4>' + esc(r.nome) + '</h4><span class="pp-badge">' + esc(r.status) + '</span><p class="pp-note">' + esc(r.nota) + '</p></div>').join("") + '</div>' +
        '<details class="pp-details"><summary>Perguntas abertas para o contador (' + cfg.perguntas.length + ') · a confirmar</summary><ol class="pp-questions">' +
        cfg.perguntas.map((q) => '<li><span>' + esc(q.pergunta) + '</span> <span class="pp-badge">' + esc(q.status) + '</span></li>').join("") + '</ol></details></article>' +
        '<article class="card pp-block" id="ppConflitos"><div class="pp-title"><h3>5. Trava de conflito de interesse</h3><span class="pp-badge pp-red">Bloqueio ativo</span></div>' +
        '<p class="pp-note">' + esc(cfg.conflito.regra) + '</p><p class="pp-note">' + esc(cfg.conflito.nota) + ' Política interna da Sankyu: a confirmar.</p><div id="ppConflitoLista"></div></article>' +
        '<article class="card pp-block" id="ppFuturo"><div class="pp-title"><h3>6. Alertas para o futuro</h3><span class="pp-badge">Monitoramento futuro</span></div>' +
        '<div class="pp-grid">' + cfg.alertas_futuros.map((a) => '<div class="pp-sub" data-pp-alert="' + esc(a.id) + '"><div class="pp-title"><h4>' + esc(a.titulo) + '</h4></div>' +
          '<p>' + esc(a.texto) + '</p><p class="pp-note">' + esc(a.nota) + '</p><p class="pp-note">' + esc(a.fundamento) + ' · Sem registro de retiradas ou de renda anual neste painel.</p></div>').join("") + '</div>' +
        '<details class="pp-details"><summary>Simular retiradas ou renda para verificar os alertas</summary>' +
        '<p class="pp-note">Simulação temporária: os valores digitados aqui não são salvos nem enviados e são apagados ao sair ou recarregar.</p>' +
        '<div class="pp-grid">' + cfg.alertas_futuros.map((a) => '<div><label class="pp-simlabel" for="ppSim-' + esc(a.id) + '">' + (a.id === "dividendos" ? "Lucro ou dividendos pagos pela empresa à mesma pessoa no mês (R$)" : "Renda anual total (R$)") +
          '<input type="number" inputmode="decimal" min="0" step="0.01" id="ppSim-' + esc(a.id) + '" data-pp-sim="' + esc(a.id) + '" autocomplete="off" placeholder="Valor para simulação"></label>' +
          '<p class="pp-note" id="ppSimOut-' + esc(a.id) + '" role="status" aria-live="polite">Nenhum valor informado.</p></div>').join("") + '</div></details></article>' +
        ppTratadoHtml() +
        '<p class="pp-note" id="ppStorage" role="status"></p>' +
        '<footer class="pp-footer">' + esc(cfg.rodape) + '</footer>';

$("ppImposto").value = local.percentuais.imposto;
      $("ppReserva").value = local.percentuais.reserva;
      ppTratadoInit();
      built = true;
      ppAjustarRolagem();
    }

    function renderSplits(f) {
      if (!built) return;
      f = f || finance();
      const s = parseSplit();
      const msg = $("ppSplitMsg");
      msg.textContent = s.message;
      msg.classList.toggle("pp-error", s.state === "error");
      const a = local.percentuais.imposto.trim(), b = local.percentuais.reserva.trim();
      const bad = (v) => v !== "" && (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100);
      $("ppImposto").setAttribute("aria-invalid", String(bad(a) || (s.state === "error" && !bad(b))));
      $("ppReserva").setAttribute("aria-invalid", String(bad(b) || (s.state === "error" && !bad(a))));
      $("ppDisponivel").textContent = s.state === "ok" ? pct(100 - s.i - s.r) : "—";
      const val = (v) => s.state === "ok" ? money(v) : "a definir";
      const row = (label, sub, valor, cls) => {
        const p = s.state === "ok" && valor !== null ? split(valor, s) : {};
        return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + esc(label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</th>' +
          '<td data-l="Valor">' + money(valor) + '</td><td data-l="Imposto">' + val(p.imposto) + '</td><td data-l="Reserva">' + val(p.reserva) + '</td><td data-l="Disponível">' + val(p.disponivel) + '</td></tr>';
      };
      let rows = f.counted.map((p) => row(p.nome, p.descricao + " · " + brDay(p.data), p.valor, "")).join("");
      if (!f.counted.length) rows = '<tr><td colspan="5" class="pp-empty">Nenhum recebimento pago registrado nos últimos 12 meses.</td></tr>';
      rows += row("Total recebido", "Últimos 12 meses", f.total, "pp-total");
      let h = '<div class="pp-tablewrap"><table class="pp-table"><caption class="pp-sr">Separação dos recebimentos pagos</caption><thead><tr><th scope="col">Recebimento</th><th scope="col">Valor</th><th scope="col">Imposto</th><th scope="col">Reserva</th><th scope="col">Disponível</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      if (f.pending.length) {
        h += '<details class="pp-details" id="ppPendingSim"><summary>Simular a separação de pagamentos pendentes (fora do faturamento)</summary><div class="pp-tablewrap"><table class="pp-table"><caption class="pp-sr">Simulação de pagamentos pendentes</caption><thead><tr><th scope="col">Pagamento pendente</th><th scope="col">Valor</th><th scope="col">Imposto</th><th scope="col">Reserva</th><th scope="col">Disponível</th></tr></thead><tbody>' +
          f.pending.map((p) => row(p.nome, p.descricao + " · simulação, ainda não recebido", p.valor, "")).join("") + '</tbody></table></div></details>';
      }
      const old = $("ppPendingSim"), opened = old ? old.open : false;
      $("ppSplits").innerHTML = h;
      if ($("ppPendingSim")) $("ppPendingSim").open = opened;
    }

    function renderChecklist() {
      if (!built) return;
      const active = document.activeElement;
      const focus = active && root.contains(active) && active.dataset.ppCheck ? [active.dataset.ppClient, active.dataset.ppCheck] : null;
      let pendingClients = 0;
      const cs = closed();
      const h = cs.map((c) => {
        const id = String(c.id);
        const saved = Object.prototype.hasOwnProperty.call(local.checklist, id) && local.checklist[id] ? local.checklist[id] : {};
        const done = cfg.checklist.filter((i) => saved[i.id] === true).length;
        const ok = done === cfg.checklist.length;
        if (!ok) pendingClients++;
        return '<div class="pp-client ' + (ok ? "pp-client-ok" : "pp-client-pend") + '" data-pp-client-card="' + esc(id) + '"><div class="pp-title"><h4>' + esc(nameOf(c)) + '</h4><span class="pp-badge ' + (ok ? "pp-green" : "pp-red") + '">' +
          (ok ? "Completo" : "Pendências: " + (cfg.checklist.length - done)) + ' · ' + done + '/' + cfg.checklist.length + '</span></div>' +
          (barter(c) ? '<p class="pp-note">Permuta, sem cobrança em dinheiro. Confirme com o contador como registrar a nota e o pagamento neste caso.</p>' :
            c.pagamento_pendente === true ? '<p class="pp-note">Pagamento pendente nos dados do cockpit.</p>' : '') +
          '<fieldset><legend class="pp-sr">Itens de ' + esc(nameOf(c)) + '</legend>' +
          cfg.checklist.map((i) => '<label class="pp-check"><input type="checkbox" data-pp-client="' + esc(id) + '" data-pp-check="' + esc(i.id) + '"' + (saved[i.id] === true ? " checked" : "") + '><span>' + esc(i.nome) + '</span></label>').join("") +
          '</fieldset></div>';
      }).join("");
      $("ppChecklist").innerHTML = h || '<p class="pp-note">Nenhum cliente fechado registrado.</p>';
      $("ppClientesResumo").textContent = pendingClients + " de " + cs.length + (pendingClients === 1 ? " cliente" : " clientes") + " com pendências";
      return { total: cs.length, pending: pendingClients, focus };
    }

    function update(force) {
      if (!STATE || !cfg) return;
      if (!built) build();
      const f = finance();
      const conflicts = companies().filter((c) => ppConflito(c));
      const sig = JSON.stringify([f, closed().map((c) => [c.id, c.name, barter(c), c.pagamento_pendente]), conflicts.map((c) => [c.id, c.name, ppConflito(c)])]);
      if (!force && sig === lastSig) return;
      lastSig = sig;
      const [a70, a90] = cfg.avisos_percentuais;
      let highest = 0;
      const gauges = cfg.limites.map((l) => {
        const p = f.total / l.valor * 100;
        highest = Math.max(highest, p);
        const cls = p >= a90 ? "pp-red" : p >= a70 ? "pp-amber" : "pp-blue";
        const status = p >= 100 ? "Limite atingido: revisar o regime com o contador" :
          p >= a90 ? "Alerta crítico: 90% ou mais do limite" :
          p >= a70 ? "Atenção: 70% ou mais do limite" : "Abaixo de 70% do limite";
        return '<div class="pp-gauge ' + cls + '" data-pp-gauge="' + esc(l.id) + '"><div class="pp-title"><h4>' + esc(l.nome) + '</h4><strong>' + pct(p) + '</strong></div>' +
          '<div class="pp-track" role="meter" aria-label="' + esc(l.nome) + '" aria-valuemin="0" aria-valuemax="' + l.valor + '" aria-valuenow="' + Math.min(f.total, l.valor) + '" aria-valuetext="' + esc(money(f.total) + " de " + money(l.valor)) + '"><span class="pp-fill" style="width:' + Math.min(100, p) + '%"></span><i style="left:70%" title="70%"></i><i style="left:90%" title="90%"></i></div>' +
          '<div class="pp-scale" aria-hidden="true"><span>0</span><span style="left:70%">70%</span><span style="left:90%">90%</span></div>' +
          '<p><span class="pp-badge ' + cls + '">' + status + '</span></p>' +
          '<p class="pp-note">Limite: <strong>' + money(l.valor) + '</strong> · Restante: <strong>' + money(Math.max(0, l.valor - f.total)) + '</strong></p>' +
          '<p class="pp-note">Aviso aos 70%: ' + money(l.valor * a70 / 100) + ' · Alerta aos 90%: ' + money(l.valor * a90 / 100) + '</p>' +
          '<p class="pp-note">' + esc(l.fundamento) + '. ' + esc(l.nota) + (l.fonte ? ' <a class="pp-link" href="' + esc(l.fonte) + '" target="_blank" rel="noopener noreferrer">Fonte oficial</a>' : '') + '</p></div>';
      }).join("");
      $("ppTerm").innerHTML = '<div class="pp-total-line"><div><span class="pp-note">Recebimentos efetivamente pagos</span><strong id="ppFaturamento">' + money(f.total) + '</strong></div>' +
        '<div><span class="pp-note">Pagamentos pendentes · não somados</span><strong id="ppPendentes">' + money(f.pendingTotal) + '</strong></div></div>' +
        '<p class="pp-note">Período de ' + brDay(f.per.start) + ' a ' + brDay(f.per.end) + ' (Brasília). Simulações, propostas, valores pendentes e permutas sem dinheiro não entram no faturamento. Como o regime está a confirmar, os limites aparecem apenas como referência. O limite do MEI considera o ano; confirme com o contador o período aplicável.</p>' +
        '<div class="pp-grid">' + gauges + '</div>' +
        '<div class="pp-sub" id="ppFatorR" style="margin-top:14px"><div class="pp-title"><h4>Fator R · 28%</h4><span class="pp-badge pp-blue">Simulação temporária</span></div><p class="pp-note">' + (cfg.fator_r ? esc(cfg.fator_r.texto) + ' <a class="pp-link" href="' + esc(cfg.fator_r.fonte) + '" target="_blank" rel="noopener noreferrer">LC 123/2006, art. 18</a>' : '') + '</p><div class="pp-calc-grid"><label for="ppFatorFolha">Folha dos últimos 12 meses (R$)<input id="ppFatorFolha" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="fator"></label><label for="ppFatorReceita">Receita bruta dos últimos 12 meses (R$)<input id="ppFatorReceita" type="number" min="0" step="0.01" inputmode="decimal" autocomplete="off" data-pp-calc="fator"></label></div><p class="pp-note" id="ppFatorOut" role="status" aria-live="polite">Informe a folha e a receita para simular.</p></div>' +
        (f.pending.length ? '<ul class="pp-list">' + f.pending.map((p) => '<li><strong>' + esc(p.nome) + '</strong> · ' + esc(p.descricao) + ' · ' + money(p.valor) + ' · pagamento pendente, não conta até ser pago</li>').join("") + '</ul>' : '') +
        (f.undated.length ? '<p class="pp-note pp-warning">' + f.undated.length + ' recebimento(s) pago(s) sem data registrada. Foram incluídos por precaução; registre a data para conferir o período.</p>' : '') +
        (f.excluded.length ? '<p class="pp-note">' + f.excluded.length + ' recebimento(s) fora do período não foram somados.</p>' : '');
      renderSplits(f);
      const ck = renderChecklist();
      if (ck && ck.focus) {
        Array.from(root.querySelectorAll("[data-pp-check]")).forEach((el) => { if (el.dataset.ppClient === ck.focus[0] && el.dataset.ppCheck === ck.focus[1]) el.focus({ preventScroll: true }); });
      }
      $("ppConflitoLista").innerHTML = conflicts.length ?
        '<p class="pp-note">Empresas registradas nas ondas relacionadas à Vega também ficam bloqueadas por precaução, mesmo sem um campo específico de fornecedor.</p><ul class="pp-conflicts">' +
        conflicts.map((c) => '<li><button type="button" class="pp-link" data-pp-goto="' + esc(c.id) + '">' + esc(nameOf(c)) + '</button><span class="pp-badge pp-red">Bloqueada</span></li>').join("") + '</ul>' :
        '<p class="pp-note">Nenhuma empresa bloqueada encontrada na base carregada. A regra continua ativa.</p>';
      $("ppResumo").innerHTML =
        '<a href="#ppTermometro"><span>Faturamento · 12 meses</span><strong>' + money(f.total) + '</strong></a>' +
        '<a href="#ppClientes"><span>Clientes com pendências</span><strong>' + ck.pending + ' de ' + ck.total + '</strong></a>' +
        '<a href="#ppRegime"><span>Regime tributário</span><strong>a confirmar</strong></a>' +
        '<a href="#ppConflitos"><span>Empresas bloqueadas</span><strong>' + conflicts.length + '</strong></a>';
    }

    function load() {
      if (loading) return loading;
      loading = fetch("data/protecao.json?v=20261231protecao3", { cache: "no-store" })
        .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then((d) => {
          if (!d || !Array.isArray(d.limites) || !Array.isArray(d.checklist)) throw new Error("Formato inválido");
          cfg = d;
          update(true);
        })
        .catch(() => {
          if (!built) root.innerHTML = '<div class="card"><h2 id="h-protecao" tabindex="-1">Proteção da Propus</h2><p class="pp-note" role="status">Não foi possível carregar as regras deste painel.</p><button type="button" class="btn btn-sm" id="ppRetry">Tentar novamente</button><footer class="pp-footer">Orientação geral, não substitui contador.</footer></div>';
        })
        .finally(() => { loading = null; });
      return loading;
    }

    root.addEventListener("input", (e) => {
      const t = e.target;
      if (t.id === "ppImposto" || t.id === "ppReserva") {
        local.percentuais[t.id === "ppImposto" ? "imposto" : "reserva"] = t.value;
        saveLocal(); renderSplits();
      } else if (t.dataset.ppSim && cfg) {
        const a = cfg.alertas_futuros.find((x) => x.id === t.dataset.ppSim);
        const out = $("ppSimOut-" + t.dataset.ppSim);
        const v = t.value.trim() === "" ? null : Number(t.value);
        out.className = "pp-note";
        if (v === null) out.textContent = "Nenhum valor informado.";
        else if (!num(v)) { out.textContent = "Informe um valor igual ou maior que zero."; out.classList.add("pp-error"); }
        else if (v > a.limite) { out.textContent = "Alerta na simulação: valor acima do limite. Consulte o contador antes de definir a retirada."; out.classList.add("pp-warning"); }
        else out.textContent = "Simulação: valor não ultrapassa o limite de " + money(a.limite) + ".";
      }
    });
    root.addEventListener("change", (e) => {
      const t = e.target;
      if (!t.dataset.ppCheck) return;
      const id = t.dataset.ppClient;
      if (!Object.prototype.hasOwnProperty.call(local.checklist, id)) Object.defineProperty(local.checklist, id, { value: {}, enumerable: true, writable: true, configurable: true });
      local.checklist[id][t.dataset.ppCheck] = t.checked;
      saveLocal(); update(true);
    });
    root.addEventListener("click", (e) => {
      if (e.target.closest("#ppLimpar")) {
        local.percentuais = { imposto: "", reserva: "" };
        $("ppImposto").value = ""; $("ppReserva").value = "";
        saveLocal(); renderSplits(); $("ppImposto").focus();
      }
      if (e.target.closest("#ppRetry")) load();
      const go = e.target.closest("[data-pp-goto]");
      if (go) { gotoCompany(go.dataset.ppGoto); }
    });
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY || !built) return;
      local = readLocal();
      $("ppImposto").value = local.percentuais.imposto;
      $("ppReserva").value = local.percentuais.reserva;
      update(true);
    });

    // Avisos nas demais listas e marcadores com identificação da empresa.
    let queue = false;
    function decorate() {
      queue = false;
      if (!STATE) return;
      const blocked = new Map(companies().filter((c) => ppConflito(c)).map((c) => [String(c.id), c]));
      document.querySelectorAll(".co-card, .kz-day-row, .fila-row, #enviePrimeiro, #clientsBody tr, .ret-row").forEach((host) => {
        let c = null;
        if (host.classList.contains("co-card")) c = blocked.get(host.dataset.prioCo || host.dataset.prioCompacto || host.id.slice(3));
        else {
          const idEl = host.querySelector("[data-goto],[data-pp-id],[data-ret-goto]");
          if (idEl) c = blocked.get(String(idEl.dataset.goto ?? idEl.dataset.ppId ?? idEl.dataset.retGoto));
        }
        if (!c) return;
        if (host.querySelector("[data-pp-conflito]")) return;
        let target = host;
        let after = null;
        if (host.classList.contains("co-card")) { target = host.firstElementChild || host; after = target.querySelector(":scope > h3"); }
        else if (host.classList.contains("kz-day-row") || host.classList.contains("fila-row")) { target = host.children[1] || host; after = target.querySelector("[data-goto]"); }
        else if (host.tagName === "TR") { target = host.querySelector("[data-goto]")?.closest("td") || host; }
        else if (host.classList.contains("ret-row")) { target = host.querySelector(".ret-row-main") || host; }
        target.insertAdjacentHTML(after ? "beforeend" : "beforeend", ppAvisoConflito(c));
        if (after) after.insertAdjacentElement("afterend", target.querySelector(":scope > [data-pp-conflito]"));
      });

      // Desativa ações de abordagem dentro dos cartões bloqueados.
      document.querySelectorAll(".co-card, .kz-day-row, .fila-row, #enviePrimeiro").forEach((host) => {
        const w = host.querySelector("[data-pp-conflito]");
        if (!w) return;
        host.querySelectorAll('a[href^="mailto:"],a[href*="wa.me/"],a[href*="api.whatsapp.com"],[data-track="site_contato_empresa"],[data-copy-msg],[data-copy-contato],[data-lancado],[data-kz-sent]').forEach((el) => {
          if (el.getAttribute("data-pp-disabled") === "1") return;
          el.setAttribute("data-pp-disabled", "1");
          el.setAttribute("aria-disabled", "true");
          el.setAttribute("title", "Abordagem bloqueada até a confirmação da política interna da Sankyu");
          if (el.tagName === "A") el.removeAttribute("href");
          if (el.tagName === "BUTTON") el.disabled = true;
        });
      });
    }
    function scheduleDecorate() {
      if (queue) return;
      queue = true;
      requestAnimationFrame(decorate);
    }
    function guard(e) {
      const t = e.target instanceof Element ? e.target.closest("[data-pp-disabled],[data-copy-msg],[data-copy-contato],[data-lancado],[data-kz-sent]") : null;
      if (!t || !STATE) return;
      const id = t.dataset.copyMsg ?? t.dataset.copyContato ?? t.dataset.lancado ?? t.dataset.kzSent;
      const c = id != null ? companies().find((x) => String(x.id) === String(id)) : null;
      if (t.hasAttribute("data-pp-disabled") || (c && ppConflito(c))) {
        e.preventDefault(); e.stopImmediatePropagation();
        showToast("Abordagem bloqueada até a confirmação da política interna da Sankyu.");
      }
    }
    window.addEventListener("click", guard, true);
    window.addEventListener("auxclick", guard, true);

    new MutationObserver((records) => {
      if (records.some((r) => r.addedNodes.length && !root.contains(r.target))) scheduleDecorate();
    }).observe(document.body, { childList: true, subtree: true });

    function ppAjustarRolagem() {
      const hd = document.querySelector("body > header");
      if (!hd) return;
      const off = Math.ceil(hd.getBoundingClientRect().height + 8) + "px";
      root.style.scrollMarginTop = off;
      root.querySelectorAll(".pp-block").forEach((el) => { el.style.scrollMarginTop = off; });
    }
    const ppHeader = document.querySelector("body > header");
    ppAjustarRolagem();
    if (ppHeader && window.ResizeObserver) new ResizeObserver(ppAjustarRolagem).observe(ppHeader);
    document.addEventListener("click", (e) => {
      if (e.target instanceof Element && e.target.closest('a[href="#protecao"]')) ppAjustarRolagem();
    }, true);

    const oldReceita = renderReceita;
    renderReceita = function () {
      const result = oldReceita.apply(this, arguments);
      try { update(false); } catch (e) { console.error("Proteção da Propus:", e); }
      scheduleDecorate();
      return result;
    };
    const oldClients = renderClients;
    renderClients = function () {
      const result = oldClients.apply(this, arguments);
      scheduleDecorate();
      return result;
    };


    root.addEventListener("input", (e) => {
      const kind = e.target && e.target.dataset ? e.target.dataset.ppCalc : null;
      if (!kind) return;
      const get = (id) => { const v = $(id).value.trim(); return v === "" ? NaN : Number(v); };
      const out = kind === "fator" ? $("ppFatorOut") : $("ppPrecoOut");
      out.className = "pp-note";
      if (kind === "fator") {
        const folha = get("ppFatorFolha"), receita = get("ppFatorReceita");
        if (!num(folha) || !num(receita)) { out.textContent = "Informe folha e receita iguais ou maiores que zero."; return; }
        if (receita === 0) { out.textContent = "A receita precisa ser maior que zero para calcular o Fator R."; return; }
        const r = folha / receita;
        out.textContent = "Fator R simulado: " + pct(r * 100) + ". " + (r >= 0.28 ? "Igual ou superior a 28%: Anexo III, se a atividade estiver sujeita ao Fator R." : "Abaixo de 28%: Anexo V, se a atividade estiver sujeita ao Fator R.") + " Confirmar com o contador.";
      } else {
        const vals = ["ppPrCustos","ppPrHoras","ppPrImpostos","ppPrTaxas","ppPrMargem"].map(get);
        if (vals.some((v) => !num(v))) { out.textContent = "Preencha todos os campos com valores iguais ou maiores que zero."; return; }
        const den = 1 - (vals[2] + vals[3] + vals[4]) / 100;
        if (den <= 0.000000001) {
          out.textContent = "A soma de impostos, taxas e margem precisa ser menor que 100%.";
          out.classList.add("pp-error"); return;
        }
        out.textContent = "Preço mínimo simulado: " + money((vals[0] + vals[1]) / den) + ". Estimativa; confirmar com o contador.";
      }
    });

    load();
  })();


  // ===== Contratos (minuta) da fila de 15 dias · gerados no navegador =====
  (() => {
    const CT_TPL = [["p", "CONTRATO DE PRESTAÇÃO DE SERVIÇOS DIGITAIS"], ["p", "Implantação e, quando contratada, mensalidade de site e/ou painel de gestão"], ["p", "Minuta preparada para: {{NOME}}"], ["p", "Pelo presente instrumento particular, as partes abaixo qualificadas têm entre si justo e contratado o seguinte:"], ["p", "CONTRATANTE: [RAZÃO SOCIAL OU NOME COMPLETO DA CONTRATANTE], nome fantasia {{NOME}}, inscrita no CNPJ/CPF sob o nº [CNPJ/CPF DA CONTRATANTE], com sede/endereço em [ENDEREÇO COMPLETO DA CONTRATANTE], neste ato representada por [NOME DO REPRESENTANTE LEGAL], [CARGO], portador(a) do documento [DOCUMENTO DO REPRESENTANTE]."], ["p", "CONTRATADA: Propus · Ricardo Rückert — Engenharia de Prompt e Inteligência Artificial Especializada · propus.ia.br · WhatsApp (47) 99172-2080, inscrita sob o documento nº [CPF/CNPJ DA CONTRATADA], com endereço em [ENDEREÇO DA CONTRATADA], São Francisco do Sul/SC."], ["p", "QUADRO-RESUMO"], ["t", [["Empresa (referência)", "{{REF}}"], ["Plano", "{{PLANO}}"], ["Implantação", "{{IMPL}}"], ["Mensalidade", "{{MENS}}"], ["Origem dos valores", "{{ORIGEM}}"], ["Revisões incluídas", "Até 2 (duas) rodadas de revisão antes do aceite final"], ["Prazo de implantação", "[PRAZO] dias úteis após o recebimento dos materiais e acessos, compatível com a disponibilidade da CONTRATADA"], ["Pagamento", "PIX ou transferência para conta de titularidade da CONTRATADA, informada por escrito"]]], ["p", "{{NOTAS}}"], ["p", "CLÁUSULA 1ª — DO OBJETO E DO ESCOPO"], ["p", "1.1. O presente contrato tem por objeto a prestação, pela CONTRATADA, dos serviços do plano \"{{PLANO}}\" para a CONTRATANTE, compreendendo:"], ["p", "{{ESCOPO}}"], ["p", "1.2. O escopo detalhado, as páginas, funcionalidades e integrações serão os descritos na proposta ou prévia aprovada pela CONTRATANTE, que integra este contrato como anexo. Não estão incluídos, salvo contratação específica por escrito: criação de conteúdo não fornecido, fotografia profissional, gestão de anúncios pagos, taxas de domínio, serviços de terceiros e novas funcionalidades."], ["p", "1.3. Custos de terceiros, como registro e renovação de domínio, serviços pagos de hospedagem específica, plataformas de pagamento ou licenças escolhidas pela CONTRATANTE, correm por conta da CONTRATANTE, salvo se expressamente incluídos no quadro-resumo."], ["p", "CLÁUSULA 2ª — DAS REVISÕES"], ["p", "2.1. Estão incluídas até 2 (duas) rodadas de revisão antes do aceite final. Cada rodada corresponde a um conjunto consolidado de pedidos de ajuste enviado por escrito pela CONTRATANTE."], ["p", "2.2. Revisões adicionais, ou alterações que mudem a estrutura já aprovada, serão orçadas previamente e só executadas após aprovação por escrito da CONTRATANTE."], ["p", "CLÁUSULA 3ª — DO PRAZO"], ["p", "3.1. A implantação será concluída em até [PRAZO] dias úteis, contados do recebimento, pela CONTRATADA, de todos os materiais, informações e acessos necessários, em prazo compatível com a disponibilidade da CONTRATADA, que será informado antes da assinatura."], ["p", "3.2. O prazo fica suspenso enquanto a CONTRATANTE não entregar materiais, aprovações ou acessos solicitados, e será prorrogado por período equivalente ao atraso, sem penalidade para a CONTRATADA."], ["p", "CLÁUSULA 4ª — DO ACEITE"], ["p", "4.1. Concluída a implantação, a CONTRATADA apresentará a entrega para validação. A CONTRATANTE terá 5 (cinco) dias úteis para aprovar ou apontar, por escrito, ajustes dentro do escopo."], ["p", "4.2. Não havendo manifestação nesse prazo, ou com o uso efetivo do site ou painel em ambiente oficial, a entrega será considerada aceita, sem prejuízo da correção de defeitos cobertos pela garantia."], ["p", "4.3. A CONTRATADA corrigirá, sem custo, defeitos de funcionamento em relação ao escopo aprovado comunicados em até 30 (trinta) dias após o aceite."], ["p", "CLÁUSULA 5ª — DAS MUDANÇAS DE ESCOPO"], ["p", "5.1. Qualquer alteração de escopo deverá ser solicitada por escrito, com descrição do pedido. A CONTRATADA apresentará impacto em valor e prazo, e a mudança só será executada após aprovação por escrito da CONTRATANTE."], ["p", "CLÁUSULA 6ª — DOS VALORES E DO REAJUSTE"], ["p", "6.1. Pela implantação, a CONTRATANTE pagará: {{IMPL}}."], ["p", "6.2. Mensalidade: {{MENS}}."], ["p", "6.3. Os valores serão faturados com nota fiscal conforme regime tributário vigente da CONTRATADA."], ["p", "{{C64}}"], ["p", "6.5. Se houver criação, alteração ou majoração de tributos incidentes sobre os serviços, inclusive durante a transição para o IBS e a CBS previstos na reforma tributária, ou mudança no regime tributário da CONTRATADA que altere a carga tributária, os valores poderão ser revistos para refletir o impacto comprovado, mediante comunicação prévia por escrito com pelo menos 30 (trinta) dias de antecedência. Nesse caso, a CONTRATANTE poderá rescindir a mensalidade sem multa, se não concordar com o novo valor."], ["p", "6.6. Os valores deste contrato valem até o reajuste nele previsto. Depois de assinado, este contrato só é reajustado pelo reajuste anual por índice (IPCA/IBGE ou índice oficial que o substitua), conforme a cláusula 6.4. A tabela de preços da CONTRATADA para novas contratações pode ser revista conforme a procura, inclusive mais de uma vez e sem percentual máximo, sempre por faixa de cliente. Essas revisões da tabela valem somente para novas contratações e não alteram os valores deste contrato."], ["p", "CLÁUSULA 7ª — DA FORMA DE PAGAMENTO"], ["p", "7.1. Os pagamentos serão feitos por PIX ou transferência bancária exclusivamente para conta de titularidade da CONTRATADA, cujos dados serão informados por escrito. A CONTRATADA nunca solicitará pagamento em conta de terceiros; qualquer pedido de troca de dados bancários deve ser confirmado por outro canal antes do pagamento."], ["p", "7.2. A implantação será paga da seguinte forma: [CONDIÇÃO DE PAGAMENTO DA IMPLANTAÇÃO — ex.: 50% na assinatura e 50% no aceite]. A mensalidade, quando houver, vence todo dia [DIA] de cada mês, a partir de [DATA DE INÍCIO DA MENSALIDADE]."], ["p", "CLÁUSULA 8ª — DA INADIMPLÊNCIA"], ["p", "8.1. O atraso no pagamento sujeita o valor devido a multa de 2% (dois por cento), juros de 1% (um por cento) ao mês e correção monetária pelo IPCA, calculados proporcionalmente aos dias de atraso."], ["p", "8.2. Se a mensalidade permanecer em atraso por mais de 15 (quinze) dias após aviso por escrito, a CONTRATADA poderá suspender os serviços mensais, como suporte e hospedagem mantida por ela, até a regularização, mediante aviso prévio de 5 (cinco) dias. A cobrança será feita de forma respeitosa, sem constrangimento."], ["p", "8.3. A suspensão não autoriza apagar dados da CONTRATANTE, que serão preservados pelo prazo da Cláusula 12ª."], ["p", "CLÁUSULA 9ª — DA PROPRIEDADE, DO DOMÍNIO E DO CÓDIGO"], ["p", "9.1. O domínio é de titularidade da CONTRATANTE e deve ser registrado em seu nome, ou transferido para ela quando estiver em nome da CONTRATADA, sem custo adicional além das taxas do registrador."], ["p", "9.2. Com a quitação integral da implantação, a CONTRATANTE recebe o direito de uso pleno e definitivo do site e dos conteúdos finais entregues, bem como os arquivos finais do projeto."], ["p", "9.3. Permanecem de titularidade da CONTRATADA as ferramentas, estruturas, bibliotecas, modelos e componentes genéricos desenvolvidos previamente ou de forma reutilizável, ficando a CONTRATANTE com licença de uso perpétua, não exclusiva e gratuita sobre esses componentes enquanto integrarem a entrega."], ["p", "9.4. O código e os dados do painel de gestão (cockpit), quando mantidos pela CONTRATADA durante a mensalidade, serão disponibilizados à CONTRATANTE em formato utilizável ao término do contrato, conforme a Cláusula 14ª."], ["p", "9.5. Textos, imagens, marcas e demais conteúdos fornecidos pela CONTRATANTE permanecem de sua titularidade, e ela declara ter direito de uso sobre eles."], ["p", "CLÁUSULA 10ª — DAS LICENÇAS DE TERCEIROS"], ["p", "10.1. Componentes de terceiros, como fontes, ícones, bibliotecas de código aberto, imagens de bancos e serviços externos, permanecem sujeitos às suas próprias licenças, que serão respeitadas pelas partes."], ["p", "10.2. A CONTRATADA informará, quando solicitado, os componentes de terceiros relevantes usados na entrega e as condições de uso aplicáveis. Conteúdos gerados com apoio de inteligência artificial serão revisados pela CONTRATADA antes da entrega."], ["p", "CLÁUSULA 11ª — DO LIMITE DE RESPONSABILIDADE"], ["p", "11.1. Cada parte responde pelos danos diretos que causar à outra por descumprimento deste contrato, nos limites da lei."], ["p", "11.2. A responsabilidade total da CONTRATADA fica limitada ao valor efetivamente pago pela CONTRATANTE nos 12 (doze) meses anteriores ao fato, exceto em caso de dolo, culpa grave ou violação de dados pessoais causada por falha da CONTRATADA, hipóteses em que se aplica a legislação vigente."], ["p", "11.3. A CONTRATADA não responde por falhas de serviços de terceiros fora de seu controle, como registradores, provedores de hospedagem, plataformas de busca, redes sociais ou internet, nem por conteúdo publicado pela própria CONTRATANTE, nem por lucros cessantes indiretos, ressalvadas as normas de ordem pública aplicáveis, inclusive o Código de Defesa do Consumidor quando cabível."], ["p", "CLÁUSULA 12ª — DA PROTEÇÃO DE DADOS PESSOAIS (LGPD)"], ["p", "12.1. Papéis. Para os dados pessoais tratados no site, formulários, painel ou canais da CONTRATANTE, a CONTRATANTE atua como controladora, decidindo sobre as finalidades e os meios do tratamento, e a CONTRATADA atua como operadora, tratando os dados somente em nome e conforme as instruções documentadas da CONTRATANTE. Para os dados de contato e cadastro das próprias partes, necessários à execução e cobrança deste contrato, cada parte é controladora dos dados que trata."], ["p", "12.2. Finalidade e instruções. A CONTRATADA tratará dados pessoais exclusivamente para executar os serviços contratados, prestar suporte e cumprir obrigações legais, sendo vedado usá-los para finalidade própria, comercializá-los ou compartilhá-los sem autorização."], ["p", "12.3. Bases legais. A CONTRATANTE é responsável por definir e manter a base legal adequada para a coleta de dados de seus clientes e visitantes, incluindo avisos de privacidade e consentimentos quando necessários."], ["p", "12.4. Minimização. As partes coletarão e tratarão apenas os dados necessários à finalidade. A CONTRATANTE evitará inserir dados sensíveis ou dados de crianças e adolescentes nos painéis, salvo quando indispensável e com as salvaguardas legais."], ["p", "12.5. Segurança. A CONTRATADA adotará medidas técnicas e administrativas razoáveis, como acesso protegido por senha, controle de acessos, conexões criptografadas e cuidado com credenciais, compatíveis com o porte do projeto."], ["p", "12.6. Suboperadores e inteligência artificial. A CONTRATADA poderá usar fornecedores de hospedagem, infraestrutura e ferramentas de inteligência artificial como suboperadores, mantendo-se responsável por eles perante a CONTRATANTE. Dados pessoais da CONTRATANTE ou de seus clientes não serão usados para treinar modelos de inteligência artificial sem autorização prévia e por escrito da CONTRATANTE. A pedido, a CONTRATADA informará os suboperadores utilizados."], ["p", "12.7. Incidentes. A CONTRATADA comunicará à CONTRATANTE, sem demora injustificada e em até 48 (quarenta e oito) horas após tomar conhecimento, qualquer incidente de segurança que possa acarretar risco ou dano relevante aos dados tratados, com as informações disponíveis para que a CONTRATANTE avalie a comunicação à ANPD e aos titulares."], ["p", "12.8. Direitos dos titulares. A CONTRATADA auxiliará a CONTRATANTE, na medida do razoável, a atender solicitações de titulares, como acesso, correção, portabilidade e exclusão."], ["p", "12.9. Retenção e exclusão. Ao término do contrato, a CONTRATADA entregará os dados da CONTRATANTE e, em até 30 (trinta) dias após a entrega, excluirá as cópias sob sua guarda, salvo obrigação legal de guarda ou cópias de segurança em ciclo normal de descarte, que permanecerão protegidas até sua eliminação."], ["p", "12.10. Transferência internacional. Caso algum fornecedor armazene ou processe dados fora do Brasil, a CONTRATADA adotará fornecedores que ofereçam garantias compatíveis com a LGPD e com a regulamentação da ANPD sobre transferência internacional de dados, e informará a CONTRATANTE quando solicitado."], ["p", "12.11. Decisões automatizadas. Recursos automatizados ou de inteligência artificial eventualmente incluídos terão caráter de apoio, e a CONTRATANTE poderá solicitar revisão de decisões tomadas unicamente com base neles, quando aplicável."], ["p", "CLÁUSULA 13ª — DA CONFIDENCIALIDADE"], ["p", "13.1. As partes manterão sigilo sobre informações comerciais, técnicas, acessos e dados a que tiverem acesso em razão deste contrato, usando-os apenas para sua execução. O dever de sigilo permanece por 5 (cinco) anos após o término do contrato."], ["p", "13.2. A divulgação do projeto em portfólio pela CONTRATADA depende de autorização prévia e por escrito da CONTRATANTE."], ["p", "CLÁUSULA 14ª — DA VIGÊNCIA E DA RESCISÃO"], ["p", "14.1. Este contrato vigora a partir da assinatura. A mensalidade, quando houver, tem vigência por prazo indeterminado e pode ser encerrada por qualquer parte, sem multa, mediante aviso por escrito com 30 (trinta) dias de antecedência."], ["p", "14.2. Qualquer parte pode rescindir o contrato por descumprimento não corrigido em até 10 (dez) dias após notificação por escrito."], ["p", "14.3. Em caso de rescisão antes da conclusão da implantação, serão devidos os valores proporcionais às etapas efetivamente executadas e entregues."], ["p", "14.4. Ao término, estando quitados os valores devidos, a CONTRATADA entregará à CONTRATANTE os acessos, o domínio, os arquivos finais e os dados, em até 15 (quinze) dias, e prestará apoio razoável para a transição."], ["p", "CLÁUSULA 15ª — DA AUSÊNCIA DE GARANTIA DE RESULTADO"], ["p", "15.1. A CONTRATADA se obriga a executar os serviços com diligência e qualidade técnica, mas não garante resultados específicos, como volume de vendas, número de clientes, posição em mecanismos de busca, faturamento ou retorno financeiro, que dependem de fatores externos."], ["p", "CLÁUSULA 16ª — DAS DISPOSIÇÕES GERAIS E DO FORO"], ["p", "16.1. Este contrato não cria vínculo empregatício, sociedade ou representação entre as partes."], ["p", "16.2. As comunicações entre as partes poderão ser feitas por e-mail ou WhatsApp informados, com validade para avisos previstos neste contrato."], ["p", "16.3. A tolerância quanto ao descumprimento de qualquer cláusula não implica renúncia ou novação."], ["p", "16.4. Fica eleito o foro da Comarca de São Francisco do Sul/SC para dirimir questões oriundas deste contrato, com renúncia a qualquer outro, ressalvado o foro do domicílio do consumidor quando aplicável por lei."], ["p", "CLÁUSULA 17ª — DA ASSINATURA ELETRÔNICA"], ["p", "17.1. As partes reconhecem a validade da assinatura eletrônica deste contrato, inclusive por plataformas de assinatura eletrônica, nos termos da MP nº 2.200-2/2001 e da legislação aplicável, produzindo os mesmos efeitos da assinatura física. A data de assinatura será a da última assinatura eletrônica."], ["p", "E, por estarem de acordo, as partes assinam este contrato."], ["p", "São Francisco do Sul/SC, ______ de ______________________ de __________."], ["t", [["______________________________________", "______________________________________"], ["CONTRATANTE\n[RAZÃO SOCIAL DA CONTRATANTE]\nRepresentante: [NOME DO REPRESENTANTE]", "CONTRATADA\nPropus · Ricardo Rückert\nEngenharia de Prompt e Inteligência Artificial Especializada"]]], ["p", "Testemunhas (opcional):"], ["t", [["______________________________________", "______________________________________"], ["1ª Testemunha · Nome: [NOME]", "2ª Testemunha · Nome: [NOME]"]]]];
    let ctData = null;
    let ctOnly = false;
    const ctEsc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "\x26amp;", "<": "\x26lt;", ">": "\x26gt;", '"': "\x26quot;", "'": "\x26#39;" }[m]));
    const ctRec = (id) => ctData && ctData.contratos ? ctData.contratos[String(id)] : null;
    const CT_UNI = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
    const CT_DEZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
    const CT_CEN = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
    function ctAte999(n) {
      if (n === 100) return "cem";
      const c = Math.floor(n / 100), r = n % 100, parts = [];
      if (c) parts.push(CT_CEN[c]);
      if (r) {
        if (r < 20) parts.push(CT_UNI[r]);
        else { const d = Math.floor(r / 10), u = r % 10; parts.push(CT_DEZ[d] + (u ? " e " + CT_UNI[u] : "")); }
      }
      return parts.join(" e ");
    }
    function ctExtInt(n) {
      if (n === 0) return "zero";
      const mi = Math.floor(n / 1000000), r = n % 1000000, mil = Math.floor(r / 1000), c = r % 1000;
      const parts = [];
      if (mi) parts.push(mi === 1 ? "um milhão" : ctAte999(mi) + " milhões");
      if (mil) parts.push(mil === 1 ? "mil" : ctAte999(mil) + " mil");
      if (c) parts.push(ctAte999(c));
      if (parts.length === 1) return parts[0];
      const sep = (c && (c < 100 || c % 100 === 0)) || (!c && mil) ? " e " : " ";
      return parts.slice(0, -1).join(", ") + sep + parts[parts.length - 1];
    }
    function ctExtenso(v) {
      const inteiro = Math.floor(v), cent = Math.round((v - inteiro) * 100);
      let s = ctExtInt(inteiro) + (inteiro === 1 ? " real" : " reais");
      if (cent) s += " e " + ctExtInt(cent) + (cent === 1 ? " centavo" : " centavos");
      return s;
    }
    const ctBrl = (v) => "R$ " + Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const ctValor = (v) => ctBrl(v) + " (" + ctExtenso(v) + ")";
    function ctImpl(rec) {
      const i = rec.implantacao;
      if (i === "inclusa_no_pacote") return "Inclusa no pacote (sem valor de implantação separado)";
      if (typeof i === "number") {
        let t = ctValor(i);
        if (String(rec.plano).startsWith("Plano Entrada")) t += ", podendo ser pago em 2 parcelas de R$ 195,00";
        if (String(rec.plano).startsWith("Loja virtual")) t += ", pagamento único";
        return t;
      }
      if (Array.isArray(i)) return "entre " + ctBrl(i[0]) + " e " + ctBrl(i[1]) + " — valor final a confirmar antes da assinatura: " + ctBrl(i[0]) + " [  ] ou " + ctBrl(i[1]) + " [  ] ou R$ ________";
      return "R$ ________________ (valor de implantação a definir antes da assinatura)";
    }
    function ctMens(rec) {
      const m = rec.mensalidade;
      if (typeof m === "number") return ctValor(m) + " por mês";
      if (Array.isArray(m)) return "entre " + ctBrl(m[0]) + " e " + ctBrl(m[1]) + " por mês — valor final a confirmar antes da assinatura: " + ctBrl(m[0]) + " [  ] ou " + ctBrl(m[1]) + " [  ] ou R$ ________";
      if (m === "nao_prevista") return "Não prevista neste plano (sem mensalidade)";
      return "R$ ________________ por mês (a definir antes da assinatura)";
    }
    function ctEscopo(rec) {
      let pl = String(rec.plano || "");
      if (pl.startsWith("Site institucional refinado")) pl = "Site avulso";
      else if (pl.startsWith("Entrada · site e painel de obras") || pl.includes("cockpit de obras")) pl = "cockpit de fornecedores de obra";
      if (pl.startsWith("Site avulso")) return [
        "criação ou reformulação do site institucional da CONTRATANTE, com layout responsivo para computador e celular;",
        "organização de textos, informações de contato, botão de WhatsApp e demais canais informados pela CONTRATANTE;",
        "publicação do site no domínio indicado pela CONTRATANTE, após o aceite;",
        "orientações básicas de uso e entrega dos acessos ao final."];
      if (pl.includes("fornecedores de obra")) {
        const base = [
          "implantação do painel de gestão (cockpit) voltado ao acompanhamento de obras, fornecedores e informações comerciais da CONTRATANTE, conforme o plano indicado no quadro-resumo;",
          "configuração inicial com os dados fornecidos pela CONTRATANTE e treinamento breve de uso;",
          "disponibilização de acesso protegido ao painel."];
        if (typeof rec.mensalidade === "number") base.push("durante a vigência da mensalidade: hospedagem do painel, suporte, correções e atualizações de conteúdo dentro do escopo contratado.");
        return base;
      }
      if (pl.startsWith("Loja virtual")) return [
        "criação da loja virtual da CONTRATANTE com catálogo de produtos, informações de contato e integração com WhatsApp;",
        "implantação do painel de gestão (cockpit) para acompanhamento de produtos, pedidos e contatos, conforme a opção recomendada registrada para a empresa;",
        "publicação no domínio indicado pela CONTRATANTE e entrega dos acessos."];
      if (pl.startsWith("Cockpit")) return [
        "implantação do painel de gestão (cockpit) personalizado para a CONTRATANTE, com os indicadores e informações definidos em conjunto;",
        "criação ou ajuste do site institucional, incluído como brinde no pacote do cockpit, quando aplicável;",
        "configuração inicial, publicação e treinamento breve de uso;",
        "durante a vigência da mensalidade: hospedagem, suporte, monitoramento básico, correções e atualizações de conteúdo dentro do escopo contratado."];
      return [
        "implantação do projeto digital (site e/ou painel de gestão) conforme a proposta registrada para a CONTRATANTE;",
        "configuração inicial, publicação e treinamento breve de uso;",
        "durante a vigência da mensalidade, quando houver: hospedagem, suporte, correções e atualizações dentro do escopo contratado."];
    }
    function ctNotas(rec) {
      const p = Array.isArray(rec.pendencias_valor) ? rec.pendencias_valor : [];
      const out = [];
      if (p.includes("faixa a confirmar")) out.push("Observação interna da minuta: Há valor em faixa: confirmar o valor final com o Ricardo antes de enviar ou assinar.");
      if (p.includes("estimativa")) out.push("Observação interna da minuta: O valor registrado na ficha está indicado como estimativa: confirmar antes de enviar ou assinar.");
      if (rec.implantacao === "a_definir") out.push("Observação interna da minuta: O valor de implantação não está registrado na ficha: preencher antes de enviar ou assinar.");
      return out;
    }
    const ctDia = (iso) => { const s = String(iso || ""); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : s; };

    function ctHtml(id) {
      const rec = ctRec(id);
      if (!rec) return null;
      const nome = String(rec.nome || id);
      const vals = {
        "{{NOME}}": nome,
        "{{REF}}": nome + (rec.cidade ? " · " + rec.cidade : ""),
        "{{PLANO}}": String(rec.plano || ""),
        "{{IMPL}}": ctImpl(rec),
        "{{MENS}}": ctMens(rec),
        "{{ORIGEM}}": String(rec.origem_valores || "")
      };
      const fill = (s) => { let t = String(s); Object.keys(vals).forEach((k) => { t = t.split(k).join(vals[k]); }); return ctEsc(t); };
      const c64 = rec.mensalidade !== "nao_prevista"
        ? "6.4. A mensalidade será reajustada anualmente, a cada 12 (doze) meses contados do início da vigência, pela variação acumulada do IPCA/IBGE ou de índice oficial que o substitua. Se a variação for negativa, o valor não será reduzido, salvo acordo."
        : "6.4. Este plano não prevê mensalidade. Caso as partes contratem acompanhamento mensal no futuro, o valor e o reajuste anual serão definidos por escrito.";
      let body = "";
      CT_TPL.forEach((it) => {
        if (it[0] === "t") {
          const rows = it[1];
          const sig = rows.length === 2 && rows[0][0].indexOf("____") === 0;
          body += '<table class="' + (sig ? "sig" : "quadro") + '">' + rows.map((r) => "<tr>" + r.map((c) => "<td>" + fill(c).split("\n").join("<br>") + "</td>").join("") + "</tr>").join("") + "</table>";
          return;
        }
        const t = it[1];
        if (t === "{{NOTAS}}") { ctNotas(rec).forEach((n) => { body += '<p class="nota">' + ctEsc(n) + "</p>"; }); return; }
        if (t === "{{ESCOPO}}") { ctEscopo(rec).forEach((n) => { body += '<p class="item">• ' + ctEsc(n) + "</p>"; }); return; }
        if (t === "{{C64}}") { body += "<p>" + ctEsc(c64) + "</p>"; return; }
        let cls = "";
        if (t === "CONTRATO DE PRESTAÇÃO DE SERVIÇOS DIGITAIS") cls = "titulo";
        else if (t.startsWith("Implantação e, quando contratada")) cls = "sub";
        else if (t.startsWith("Minuta preparada para:")) cls = "para";
        else if (t.startsWith("CLÁUSULA") || t === "QUADRO-RESUMO") cls = "clausula";
        else if (t === "Testemunhas (opcional):") cls = "test";
        let html = fill(t);
        if (t.startsWith("CONTRATANTE:") || t.startsWith("CONTRATADA:")) html = "<b>" + html.slice(0, html.indexOf(":") + 1) + "</b>" + html.slice(html.indexOf(":") + 1);
        const bold = /^12\.1\. Papéis\.|^12\.2\. Finalidade|^12\.3\. Bases|^12\.4\. Minimização\.|^12\.5\. Segurança\.|^12\.6\. Suboperadores|^12\.7\. Incidentes\.|^12\.8\. Direitos|^12\.9\. Retenção|^12\.10\. Transferência|^12\.11\. Decisões/;
        if (bold.test(t)) { const k = html.indexOf(". ", 4); if (k > 0) { const k2 = html.indexOf(". ", k + 2); if (k2 > 0) html = html.slice(0, k + 2) + "<b>" + html.slice(k + 2, k2 + 1) + "</b>" + html.slice(k2 + 1); } }
        body += "<p" + (cls ? ' class="' + cls + '"' : "") + ">" + html + "</p>";
      });
      const css = "@page{size:A4;margin:2cm 2.3cm 2cm 2.3cm;mso-header-margin:0.9cm;mso-footer-margin:0.8cm;mso-footer:f1;mso-header:h1;}" +
        "body{font-family:Calibri,Arial,sans-serif;font-size:10.5pt;color:#1b1f24;line-height:1.25;}" +
        "p{margin:0 0 4pt 0;} p.titulo{font-size:16pt;font-weight:bold;color:#0F2A4A;text-align:center;margin-top:4pt;}" +
        "p.sub{font-size:10.5pt;color:#555F6D;text-align:center;margin-bottom:2pt;} p.para{font-size:11pt;font-weight:bold;color:#B08A3E;text-align:center;margin-bottom:8pt;}" +
        "p.clausula{font-size:11.5pt;font-weight:bold;color:#0F2A4A;margin-top:10pt;margin-bottom:3pt;border-bottom:1pt solid #B08A3E;}" +
        "p.item{margin:0 0 2pt 17pt;} p.nota{font-size:8.5pt;font-style:italic;color:#555F6D;margin:2pt 0 1pt 0;} p.test{font-size:9.5pt;color:#555F6D;margin-top:6pt;margin-bottom:10pt;}" +
        "table{border-collapse:collapse;width:100%;margin:2pt 0 4pt 0;} table.quadro td{border:0.5pt solid #C9D1DC;padding:3pt 5pt;font-size:9.5pt;vertical-align:top;} table.quadro td.rot{background:#EEF2F7;font-weight:bold;color:#0F2A4A;width:26%;}" +
        "table.sig td{border:none;text-align:center;font-size:9.5pt;width:50%;padding:2pt;} div.hd{border-bottom:1.5pt solid #0F2A4A;padding-bottom:2pt;} div.ft{font-size:8.5pt;}" +
        "p.ctr{text-align:center;}";
      const header = '<div class="hd"><b style="font-size:11pt;color:#0F2A4A">PROPUS</b><span style="font-size:8.5pt;color:#555F6D">   ·   Engenharia de Prompt e Inteligência Artificial Especializada   ·   propus.ia.br</span></div>';
      const footer = '<div class="ft"><b style="color:#B08A3E">Minuta — revisar com advogado antes de assinar</b></div>';
      return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + ctEsc("Minuta de contrato · " + nome) + '</title>' +
        '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->' +
        "<style>" + css + "</style></head><body>" +
        '<div style="mso-element:header" id="h1">' + header + "</div>" +
        '<div style="mso-element:footer" id="f1">' + footer + "</div>" +
        header + body +
        '<p class="nota" style="margin-top:14pt"><b style="color:#B08A3E">Minuta — revisar com advogado antes de assinar</b></p>' +
        "</body></html>";
    }

    function ctDownload(id) {
      const html = ctHtml(id);
      if (!html) return;
      const blob = new Blob(["\ufeff", html], { type: "application/msword" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "contrato-" + String(id).replace(/[^A-Za-z0-9._-]/g, "-") + ".doc";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (typeof showToast === "function") showToast("Minuta de contrato gerada. Revise com advogado antes de assinar.");
    }

    function ctImplCurto(rec) {
      const i = rec.implantacao;
      if (i === "inclusa_no_pacote") return "Inclusa no pacote";
      if (typeof i === "number") return ctBrl(i);
      if (Array.isArray(i)) return ctBrl(i[0]) + " a " + ctBrl(i[1]) + " · faixa a confirmar";
      return "a definir";
    }
    function ctMensCurto(rec) {
      const m = rec.mensalidade;
      if (typeof m === "number") return ctBrl(m) + "/mês";
      if (Array.isArray(m)) return ctBrl(m[0]) + " a " + ctBrl(m[1]) + "/mês · faixa a confirmar";
      if (m === "nao_prevista") return "não prevista neste plano";
      return "a definir";
    }
    function ctBloco(id) {
      const rec = ctRec(id);
      const pend = Array.isArray(rec.pendencias_valor) && rec.pendencias_valor.includes("estimativa") ? '<span class="ct-tag">valor estimado na ficha · confirmar</span>' : "";
      return '<div class="ct-box" data-ct-box="' + ctEsc(id) + '"><div class="ct-h">Contrato (minuta)</div>' +
        '<div class="ct-l"><span>Dia da fila</span><b>' + ctEsc(ctDia(rec.dia_fila)) + (rec.posicao_fila ? " · posição " + ctEsc(rec.posicao_fila) : "") + "</b></div>" +
        '<div class="ct-l"><span>Implantação</span><b>' + ctEsc(ctImplCurto(rec)) + "</b></div>" +
        '<div class="ct-l"><span>Mensalidade</span><b>' + ctEsc(ctMensCurto(rec)) + "</b></div>" +
        (pend ? '<div class="ct-l">' + pend + "</div>" : "") +
        '<button class="btn btn-sm ct-btn" type="button" data-ct-baixar="' + ctEsc(id) + '">Baixar contrato em Word</button>' +
        '<div class="ct-f">Minuta — revisar com advogado antes de assinar</div></div>';
    }
    function ctEstilo() {
      if (document.getElementById("ct-style")) return;
      const s = document.createElement("style");
      s.id = "ct-style";
      s.textContent = ".ct-box{margin-top:9px;padding:9px 11px;border-radius:10px;border:1px solid rgba(176,138,62,.55);background:linear-gradient(135deg,rgba(176,138,62,.10),rgba(15,42,74,.18))}" +
        ".ct-h{font-weight:700;color:#f0d28a;font-size:.86rem;margin-bottom:4px}" +
        ".ct-l{display:flex;justify-content:space-between;gap:8px;font-size:.8rem;color:var(--mut,#aab4c5);padding:1px 0}.ct-l b{color:var(--txt,#e8edf5);font-weight:600;text-align:right}" +
        ".ct-tag{font-size:.74rem;color:#f0d28a}" +
        ".ct-btn{margin-top:7px}" +
        ".ct-f{margin-top:5px;font-size:.72rem;color:var(--dim,#8a94a6);font-style:italic}" +
        ".ct-filter{cursor:pointer}.ct-filter.active{outline:2px solid rgba(176,138,62,.8)}";
      document.head.appendChild(s);
    }
    function ctDecorar() {
      if (!ctData || !STATE) return;
      ctEstilo();
      document.querySelectorAll("#pipeGrid .co-card, #empresasPrioritarias .co-card[data-prio-co]").forEach((el) => {
        const id = el.dataset.prioCo || (el.id.startsWith("co-") ? el.id.slice(3) : "");
        if (!id || !ctRec(id) || el.querySelector(":scope .ct-box")) return;
        const host = el.firstElementChild || el;
        host.insertAdjacentHTML("beforeend", ctBloco(id));
      });
      ctFiltroBotao();
      ctFunil();
    }
    function ctFiltroBotao() {
      const anchor = $("onlyCockpit");
      if (!anchor || $("ctFila15") || !ctData) return;
      const lab = anchor.closest("label") || anchor;
      const n = Object.keys(ctData.contratos || {}).length;
      const b = document.createElement("button");
      b.type = "button"; b.id = "ctFila15"; b.className = "chip ct-filter";
      b.setAttribute("aria-pressed", "false");
      b.textContent = "Fila 15 dias com contrato (" + n + ")";
      b.addEventListener("click", () => {
        ctOnly = !ctOnly;
        window.__ctOnly = ctOnly;
        b.classList.toggle("active", ctOnly);
        b.setAttribute("aria-pressed", String(ctOnly));
        try { kzPipePage = 1; } catch (e) {}
        renderPipeline();
        ctDecorar();
      });
      lab.insertAdjacentElement("afterend", b);
    }

    // Funil calculado a partir das fichas (ignora os contadores fixos do arquivo).
    function ctFunil() {
      const box = $("funnelBoxes");
      if (!box || !STATE || !Array.isArray(STATE.companies)) return;
      const cs = STATE.companies;
      const fechada = (c) => statusOf(c) === "fechada" || c.stage === "fechado";
      const contato = (c) => !!(c.enviado_em || c.material_enviado === true || c.material_enviado_em || statusOf(c) === "enviada" || fechada(c) || c.stage === "enviado");
      const nContato = cs.filter(contato).length;
      const nFech = cs.filter(fechada).length;
      box.querySelectorAll(".kpi").forEach((k) => {
        const l = k.querySelector(".kpi-label"), v = k.querySelector(".kpi-val");
        if (!l || !v) return;
        const t = l.textContent.trim();
        if (t === "Enviados" || t === "Com contato") { if (v.textContent !== String(nContato)) v.textContent = String(nContato); if (t !== "Com contato") l.textContent = "Com contato"; k.title = "Empresas com material ou proposta enviados, ou fechadas, conforme as fichas"; }
        if (t === "Fechados") { if (v.textContent !== String(nFech)) v.textContent = String(nFech); }
      });
    }

    const ctPrevPipe = renderPipeline;
    renderPipeline = function () {
      const r = ctPrevPipe.apply(this, arguments);
      try { ctDecorar(); } catch (e) { console.error("Contratos:", e); }
      return r;
    };
    const ctPrevFunnel = renderCreditAndFunnel;
    renderCreditAndFunnel = function () {
      const r = ctPrevFunnel.apply(this, arguments);
      try { ctFunil(); } catch (e) { console.error("Funil:", e); }
      return r;
    };
    document.addEventListener("click", (e) => {
      const b = e.target instanceof Element ? e.target.closest("[data-ct-baixar]") : null;
      if (!b) return;
      e.preventDefault();
      ctDownload(b.getAttribute("data-ct-baixar"));
    });
    let ctTimer = null;
    new MutationObserver(() => {
      if (ctTimer) return;
      ctTimer = setTimeout(() => { ctTimer = null; try { ctDecorar(); } catch (e) { console.error("Contratos:", e); } }, 120);
    }).observe(document.body, { childList: true, subtree: true });

    async function ctLoad() {
      try {
        const res = await fetch("data/contratos.json?t=" + Date.now(), { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        ctData = await res.json();
        window.__ctIds = new Set(Object.keys((ctData && ctData.contratos) || {}));
        window.__contratos = ctData;
        if (STATE) { renderPipeline(); renderCreditAndFunnel(); }
        ctDecorar();
      } catch (e) { console.error("Contratos: não foi possível carregar data/contratos.json", e); }
    }
    ctLoad();
  })();

})();

}
