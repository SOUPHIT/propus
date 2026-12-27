(() => {
  const STAGE_LABELS = {
    all: "Todas",
    pre_filtro: "Pré-filtro",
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
    pre_filtro: "b-info", previa_pronta: "b-mut", cockpit_pronto: "b-live",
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
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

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
    const rows = STATE.pricingTable || [];
    $("priceRows").innerHTML = rows.map((r) =>
      "<tr><td>" + esc(r.item) + "</td><td>" + esc(r.faixa) + "</td><td><strong>" + esc(r.preco) + "</strong></td></tr>"
    ).join("");
  }

  function renderPipeline() {
    const order = ["all","rascunho_pronto","cockpit_pronto","previa_pronta","pre_filtro","aguardando_executa","enviado","negociando","fechado","evitada"];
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
    $("pipeGrid").innerHTML = filtered.map((c) => {
      const links = (c.siteUrl ? "<a class=\"btn btn-sm\" href=\"" + esc(c.siteUrl) + "\" target=\"_blank\" rel=\"noopener\">Site</a>" : "") +
        (c.cockpitUrl ? "<a class=\"btn btn-pri btn-sm\" href=\"" + esc(c.cockpitUrl) + "\" target=\"_blank\" rel=\"noopener\">Cockpit</a>" : "") +
        (c.analiseUrl ? "<a class=\"btn btn-sm\" href=\"" + esc(c.analiseUrl) + "\" target=\"_blank\" rel=\"noopener\">Análise</a>" : "") +
        (!c.siteUrl && !c.cockpitUrl ? "<span style=\"font-size:.76rem;color:var(--dim)\">Fonte: " + esc(c.source) + "</span>" : "");
      return "<article class=\"co-card\" id=\"co-" + esc(c.id) + "\"><div>" +
        "<div class=\"row-top\" style=\"margin-bottom:6px\"><span class=\"badge " + (STAGE_BADGE[c.stage] || "b-mut") + "\">" + (STAGE_LABELS[c.stage] || c.stage) + "</span>" +
        "<span style=\"font-size:.74rem;color:var(--dim)\">" + esc(c.sector) + "</span></div>" +
        "<h3 style=\"font-size:.96rem\">" + esc(c.name) + "</h3>" +
        "<div style=\"font-size:.8rem;color:var(--dim);margin-top:2px\">" + esc(c.city) + "</div>" +
        "<p style=\"font-size:.82rem;color:var(--mut);margin-top:7px\">" + esc(c.note) + "</p>" +
        "<div class=\"prop-box\"><div><span class=\"badge st-" + statusOf(c) + "\">Proposta: " + esc(STATUS_LABELS[statusOf(c)]) + "</span> <span class=\"badge b-mut\">" + esc(REC_LABELS[c.recomendacao] || c.recomendacao || "—") + "</span>" + (c.concluido === true ? " <span class=\"badge b-live\">Concluído</span>" : "") + "</div>" +
        "<div><span class=\"pl\">Faturamento</span> <span class=\"pv\">" + esc(c.faixa_faturamento || "não verificado") + "</span></div>" +
        "<div><span class=\"pl\">Preço sugerido</span> <span class=\"pv\">" + esc(c.preco_sugerido || "—") + "</span></div></div>" + contactBlock(c) + "</div>" +
        "<div class=\"co-links\">" + links + "</div></article>";
    }).join("");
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

  async function loadState(manual = false) {
    try {
      const res = await fetch("data/propus-state.json?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      STATE = await res.json();
      $("errBanner").style.display = "none";
      $("syncDot").classList.remove("err");
      countdown = (STATE.meta && STATE.meta.refreshIntervalSeconds) || 60;
      renderDecisions(); renderFocus(); renderAgenda(); renderSimulator(); renderCreditAndFunnel(); renderProposalFunnel(); renderPipeline(); renderTimeline(); renderClients(); renderFila(); renderExecPanel();
      const nowStr = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "medium" }).format(new Date());
      $("lastSyncFt").textContent = "Última leitura JSON: " + nowStr + " BRT";
      const fonte = $("fonteBadge");
      if (fonte && STATE.companies) fonte.textContent = "FONTE REAL · " + STATE.companies.length.toLocaleString("pt-BR") + " EMPRESAS";
      const gerado = $("dadosGerados");
      if (gerado && STATE.meta && STATE.meta.generatedAt) {
        const g = new Date(STATE.meta.generatedAt);
        gerado.textContent = Number.isNaN(g.getTime()) ? "" : "Base atualizada em " + new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(g).replace(",", "") + " BRT";
      }
      if (manual) showToast("Dados atualizados em tempo real!");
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
      saveMarks(); renderProposalFunnel(); renderPipeline(); renderClients(); renderFila(); renderExecPanel(); showToast("Marcado como lançado neste aparelho.");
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
  $("pipeSearch").addEventListener("input", renderPipeline);
  $("onlyCockpit").addEventListener("change", renderPipeline);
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
    if (countdown <= 0) { countdown = 60; loadState(false); }
    $("refreshLabel").textContent = "JSON · " + countdown + "s";
  }, 1000);
  loadState(false);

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
    // Mais recentes primeiro em qualquer abertura da tabela, para as empresas novas não ficarem no fim de 1.811 linhas.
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
    return "<div class=\"cl-links\">" + list.map((e) => "<a class=\"btn btn-sm\" href=\"" + esc(e.url) + "\" target=\"_blank\" rel=\"noopener\">" + esc(e.tipo) + "</a>").join("") + "</div>";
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
    activeStage = "all"; activeStatus = "all"; $("pipeSearch").value = ""; $("onlyCockpit").checked = false;
    renderPipeline();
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

  $("btnClients").addEventListener("click", () => { clientsFromCard = false; renderClients(); $("clientsDlg").showModal(); });
  $("btnClients2").addEventListener("click", () => { clientsFromCard = false; renderClients(); $("clientsDlg").showModal(); });
  $("btnCloseClients").addEventListener("click", () => $("clientsDlg").close());
  $("clientsSearch").addEventListener("input", renderClients);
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
    const ponta = n("ponta");
    const cards = [
      ["ponta", "Concluídas ponta a ponta", ponta, "pesquisa, análise, site, cockpit e negócio fechado"],
      ["all", "Empresas pesquisadas", cs.length, cs.length + " na base · " + evit + " evitadas no pré-filtro"],
      ["sites", "Sites feitos", n("sites"), "prévia de site ou site publicado"],
      ["cockpits", "Cockpits feitos", n("cockpits"), "cockpit publicado"],
      ["analises", "Análises feitas", n("analises"), "página de análise ou PDF executivo"],
      ["preparadas", "Propostas preparadas", n("preparadas"), sent + " enviadas · " + closed + " fechadas"],
      ["enviadas", "Propostas Enviadas", sent, closed + " fechadas · sobe ao marcar como lançado"],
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
})();