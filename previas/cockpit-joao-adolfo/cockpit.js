/* Cockpit Estratégico · João Adolfo Stadler Colombo · Propus */
(function () {
'use strict';
const PIN_SHA256 = '9c935b6661d3585d4cb7794ead5405a668a1dfc5eec6f6fde072763235a8c7f5';
const AUTH_KEY = 'ja_cockpit_auth_ok_v1';
const STORE_KEY = 'ja_cockpit_state_v1';
const WA_SELF = '5544999860500';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fmtDate = (iso) => { if (!iso) return 'data não informada'; const [y, m, d] = iso.split('-'); return d + '/' + m + '/' + y; };
const fmtBRL = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

/* ---------- Dados reais do estudo (30/12/2026) ---------- */
const THEMES = {
  selic: 'Selic, juros e crédito',
  inflacao: 'Inflação e custo de vida',
  renda: 'Renda, emprego e mercado de trabalho',
  divida: 'Endividamento das famílias e empresas',
  fiscal: 'Contas públicas, impostos e PIB',
  estrutura: 'Estrutura, governança e planejamento tributário',
  cambio: 'Câmbio e dólar'
};
const REELS = [
  { id: 'C9dtiz3PEFw', file: 'Institucional fixado (Modulus)', period: 'Fixado no perfil', dur: 44, themes: [], note: 'Sem fala identificada na transcrição; vídeo institucional. Tema a confirmar por você.' },
  { id: 'studio_1', file: 'Estúdio Modulus 1', period: 'Institucional', dur: 24, themes: ['estrutura'], quote: 'garantir que o seu crescimento esteja amparado por ordem, estrutura e previsibilidade' },
  { id: 'studio_2', file: 'Estúdio Modulus 2', period: 'Institucional', dur: 17, themes: ['estrutura'], quote: 'minha atuação não se baseia em fórmulas prontas, mas na construção de caminhos com lógica, análise e consistência' },
  { id: 'studio_3', file: 'Estúdio Modulus 3', period: 'Institucional', dur: 13, themes: ['estrutura', 'fiscal'], quote: 'estratégias simples e seguras para você pagar menos e crescer mais' },
  { id: 'DhWwYeRxSaB', file: 'Retrospectiva 2026 e olhar para 2027', period: 'Dez/2026', dur: 180, themes: ['renda', 'inflacao', 'divida', 'cambio'], quote: 'a taxa estaria em 5,4 e agora estamos em 5,1' },
  { id: 'DhlA-TsRje9', file: 'Selic, gasto público e financiamento', period: 'Dez/2026', dur: 49, themes: ['selic', 'fiscal', 'renda'], quote: 'A Selic é um instrumento de política monetária. É a ferramenta para controlar a inflação.' },
  { id: 'DhkzM-JRAMB', file: 'Gastos, PIB e cartão de crédito', period: 'Dez/2026', dur: 180, themes: ['fiscal', 'divida', 'renda'], quote: 'O grande vilão do orçamento familiar chama-se cartão de crédito.' },
  { id: 'Dg2WyYbxD68', file: 'Inflação acima da meta e juros', period: 'Nov/2026', dur: 175, themes: ['inflacao', 'selic', 'cambio'], quote: 'com os juros altos, por mais tempo, o crédito também segue mais caro' },
  { id: 'Dggk96IBjLc', file: 'Renda média e empregos em Maringá', period: 'Out/2026', dur: 180, themes: ['renda'], quote: 'a construção civil foi um dos segmentos que mais gerou empregos no município' },
  { id: 'DdK4x8xRAIf', file: 'Reel de set/2026', period: 'Set/2026', dur: 67, themes: [], note: 'Sem fala identificada na transcrição. Tema a confirmar por você.' }
];
const VEHICLES = ['Jovem Pan', 'Band / TV Maringá', 'RIC / Balanço Geral', 'CBN', 'Palestra', 'Perícia', 'Outro'];
const SEED_MEDIA = [
  { id: 'seed-band', vehicle: 'Band / TV Maringá', topic: 'Endividamento das famílias, Selic e perspectivas para 2027', date: '', status: 'realizada', seed: true, notes: 'Participação citada no site/estudo. Data exata não confirmada.' },
  { id: 'seed-ric', vehicle: 'RIC / Balanço Geral', topic: 'Renda média, geração de empregos e setores em expansão', date: '', status: 'realizada', seed: true, notes: 'Participação citada no site/estudo. Data exata não confirmada.' },
  { id: 'seed-jp', vehicle: 'Jovem Pan', topic: 'Inflação acima da meta, câmbio e planejamento empresarial', date: '', status: 'realizada', seed: true, notes: 'Participação citada no site/estudo (Jovem Pan News · CBN · EnTenda de Economia). Data exata não confirmada.' },
  { id: 'seed-unespar', vehicle: 'Palestra', topic: 'Trajetória e possibilidades da carreira em Economia — UNESPAR Campus Campo Mourão', date: '2026-05-19', status: 'realizada', seed: true, link: 'https://www.coreconpr.gov.br/noticias-corecon/conselheiro-do-coreconpr-conta-sua-trajetoria-e-as-multiplas-possibilidades-da-carreira-em-economia-para-alunos-da-unespar-campo-mourao/', notes: 'Notícia do CoreconPR publicada em 21/05/2026.' }
];
const ECON = [
  { date: '2026-12-09', title: 'Copom manteve a Selic em 13,75% a.a. (283ª reunião)', src: 'Banco Central · comunicado de 09/12/2026', past: true },
  { date: '2027-01-12', title: 'IPCA de dezembro/2026 (IBGE), 9h', src: 'Calendário de divulgações do IBGE' },
  { date: '2027-01-27', title: 'Decisão do Copom (reunião 26 e 27/01), a partir das 18h30', src: 'Calendário do Copom 2027 · Banco Central' },
  { date: '2027-02-02', title: 'Ata do Copom de janeiro, 8h', src: 'Calendário do Copom 2027 · Banco Central' },
  { date: '2027-03-17', title: 'Decisão do Copom (reunião 16 e 17/03)', src: 'Calendário do Copom 2027 · Banco Central' },
  { date: '2027-04-28', title: 'Decisão do Copom (reunião 27 e 28/04)', src: 'Calendário do Copom 2027 · Banco Central' }
];
const WINDOWS = [
  { theme: 'selic', title: 'Selic e custo do crédito', when: 'Semana da decisão do Copom (próxima: 27/01/2027) e dias seguintes', idea: 'Reel curto: “o que a decisão do Copom muda na parcela e no capital de giro da sua empresa”.', approach: 'Empresas com dívidas caras: oferecer simulação de crédito, renegociação e factoring (Modulus Capital).', line: 'credito' },
  { theme: 'inflacao', title: 'Inflação e planejamento', when: 'Dia da divulgação do IPCA (próxima: 12/01/2027)', idea: 'Comentário com o número do mês e o impacto no caixa e no preço de venda.', approach: 'Consultoria de estrutura e precificação para empresas com margem pressionada.', line: 'consultoria' },
  { theme: 'divida', title: 'Endividamento das famílias', when: 'Quando houver reportagem ou dado novo sobre inadimplência', idea: 'Conteúdo educativo sobre cartão de crédito e orçamento, no tom didático já usado.', approach: 'Convites de imprensa e palestras sobre educação financeira.', line: 'imprensa' },
  { theme: 'fiscal', title: 'Impostos e reforma tributária', when: 'Virada de ano e mudanças de regras tributárias (datas a confirmar)', idea: '“Seu faturamento cresceu, mas sua estrutura acompanhou?” — planejamento tributário simples e seguro.', approach: 'Diagnóstico de estrutura para empresas em crescimento (Modulus Empresarial).', line: 'consultoria' },
  { theme: 'estrutura', title: 'Valuation e sucessão', when: 'Fechamento de balanço e planejamento anual (início de ano)', idea: 'Explicar valuation por múltiplos fundamentalistas com exemplo didático.', approach: 'Empresários avaliando venda, entrada de sócio ou sucessão.', line: 'valuation' }
];
const SEED_POSTS = [
  { id: 'sp1', title: 'IPCA de dezembro fechou o ano: o que muda no caixa da empresa', date: '2027-01-12', format: 'Reel', theme: 'inflacao', status: 'ideia', seed: true },
  { id: 'sp2', title: 'Planejamento 2027: faturamento cresceu, estrutura acompanhou?', date: '2027-01-19', format: 'Carrossel', theme: 'estrutura', status: 'ideia', seed: true },
  { id: 'sp3', title: 'Copom de janeiro: efeito da Selic no crédito e nas parcelas', date: '2027-01-28', format: 'Reel', theme: 'selic', status: 'ideia', seed: true },
  { id: 'sp4', title: 'Valuation por múltiplos: quanto vale a sua empresa?', date: '2027-02-04', format: 'Carrossel', theme: 'estrutura', status: 'ideia', seed: true }
];
const FONTES = { indicacao: 'Indicação', pnm: 'Grupo PNM', rede: 'Rede de contatos', midia: 'Mídia', site: 'Site (simuladores)' };
const ORIGINS = { consultoria: 'Termômetro de Saúde / Consultoria', valuation: 'Simulador de Valuation', credito: 'Crédito, Renegociação & Factoring', imprensa: 'Imprensa, Palestras & Perícia', outro: 'Outro canal' };
const ORIGIN_LINE = { consultoria: 'modulus_emp', valuation: 'modulus_emp', credito: 'modulus_cap', imprensa: 'palestras' };
const STAGES = [['novo', 'Novo'], ['contato', 'Em contato'], ['reuniao', 'Reunião marcada'], ['proposta', 'Proposta enviada'], ['fechado', 'Fechado'], ['perdido', 'Perdido']];
const STAGE_LABEL = Object.fromEntries(STAGES);
const TEMPLATES = {
  novo: 'Olá, {nome}! Aqui é o João Adolfo, economista. Recebi seu contato pelo {origem} do meu site. Podemos conversar sobre o cenário da sua empresa?',
  contato: 'Olá, {nome}! Retomando nossa conversa sobre {origem}. Consigo te mostrar um caminho com lógica, análise e consistência para o seu caso. Qual o melhor horário para falarmos?',
  reuniao: 'Olá, {nome}! Confirmando nossa reunião. Se puder, tenha em mãos faturamento, principais custos e dívidas atuais, isso deixa a análise mais precisa.',
  proposta: 'Olá, {nome}! Enviei a proposta referente a {origem}. Fico à disposição para esclarecer qualquer ponto.',
  fechado: 'Olá, {nome}! Obrigado pela confiança. Vamos iniciar o trabalho conforme combinado e mantenho você informado de cada etapa.',
  perdido: 'Olá, {nome}! Tudo bem? Passando para saber se o tema ainda faz sentido para você. Quando quiser retomar, estou à disposição.'
};
const LINES = [['modulus_emp', 'Modulus Empresarial'], ['modulus_cap', 'Modulus Capital'], ['pericia', 'Perícia judicial'], ['palestras', 'Palestras']];

/* ---------- Estado ---------- */
const defaults = () => ({ v: 1, media: SEED_MEDIA.map((m) => ({ ...m })), mediaEdits: {}, leads: [], posts: SEED_POSTS.map((p) => ({ ...p })), revenue: [], goals: {}, reels: {}, followers: {}, contacts: [], pnm: { members: 2000, membersEdited: false, posts: [], interests: [], offers: [] }, digital: [] });
let state = defaults();
function load() {
  try { const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (s && typeof s === 'object') state = Object.assign(defaults(), s); } catch (_) { state = defaults(); }
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { toast('Não foi possível salvar neste navegador.'); } }
function allMedia() { return state.media.map((m) => Object.assign({}, m, state.mediaEdits[m.id] || {})); }

let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }
function track(name, detail) { try { if (typeof window.gtag === 'function') window.gtag('event', name, detail || {}); window.dispatchEvent(new CustomEvent('propus:track', { detail: { name, ...(detail || {}) } })); } catch (_) {} }

/* ---------- Acesso ---------- */
async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function unlock() { $('authGate').hidden = true; $('appShell').hidden = false; renderAll(); }
function lock() { try { sessionStorage.removeItem(AUTH_KEY); } catch (_) {} location.reload(); }

/* ---------- Abas ---------- */
function showTab(name) {
  document.querySelectorAll('.tab').forEach((b) => { const on = b.dataset.tab === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'panel-' + name; });
  try { history.replaceState(null, '', '#' + name); } catch (_) {}
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ---------- Hoje ---------- */
function dueLeads() { const t = todayISO(); return state.leads.filter((l) => l.follow && l.follow <= t && !['fechado', 'perdido'].includes(l.stage)); }
function upcomingMedia() { const t = todayISO(); return allMedia().filter((m) => m.status === 'agendada' && (!m.date || m.date >= t)).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')); }
function renderHoje() {
  const h = new Date().getHours();
  $('helloTitle').textContent = (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + ', João Adolfo.';
  $('todayLabel').textContent = 'Maringá · PR · ' + new Date().toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const open = state.leads.filter((l) => !['fechado', 'perdido'].includes(l.stage));
  const pipeline = open.reduce((s, l) => s + (Number(l.value) || 0), 0);
  const due = dueLeads();
  const up = upcomingMedia();
  const month = todayISO().slice(0, 7);
  const rev = state.revenue.filter((r) => (r.date || '').slice(0, 7) === month).reduce((s, r) => s + (Number(r.value) || 0), 0);
  const kpis = [
    ['Leads em aberto', open.length, state.leads.length ? 'de ' + state.leads.length + ' registrados' : 'nenhum lead registrado', 'funil'],
    ['Retornos pendentes', due.length, due.length ? 'follow-up para hoje ou atrasado' : 'nenhum retorno vencido', 'funil'],
    ['Aparições agendadas', up.length, up.length ? 'próximas na agenda' : 'nenhuma agendada', 'midia'],
    ['Receita do mês', state.revenue.length ? fmtBRL(rev) : 'inserir dado', state.revenue.length ? 'lançamentos de ' + month.split('-').reverse().join('/') : 'lance receitas na aba Receita', 'receita']
  ];
  $('kpiGrid').innerHTML = kpis.map((k) => '<button type="button" class="kpi" data-goto="' + k[3] + '"><span>' + k[0] + '</span><strong>' + esc(k[1]) + '</strong><small>' + esc(k[2]) + '</small></button>').join('') +
    '<div class="kpi" style="cursor:default"><span>Valor em negociação</span><strong>' + (open.length ? fmtBRL(pipeline) : '—') + '</strong><small>soma dos valores estimados dos leads em aberto</small></div>';
  const acts = [];
  due.forEach((l) => acts.push({ cls: l.follow < todayISO() ? 'bad' : 'warn', text: 'Retornar ' + l.name + ' (' + (ORIGINS[l.origin] || '') + ') — previsto para ' + fmtDate(l.follow) + '.', tab: 'funil', btn: 'Ver lead' }));
  const react = typeof reactivationList === 'function' ? reactivationList() : [];
  if (react.length) acts.unshift({ cls: 'warn', text: react.length + ' relacionamento(s) da rede para reativar ou retornar.', tab: 'rede', btn: 'Abrir rede' });
  const novos = state.leads.filter((l) => l.stage === 'novo');
  if (novos.length) acts.push({ cls: 'warn', text: novos.length + ' lead(s) novo(s) aguardando primeiro contato.', tab: 'funil', btn: 'Abrir funil' });
  up.filter((m) => m.date && daysBetween(todayISO(), m.date) <= 3).forEach((m) => acts.push({ cls: '', text: 'Aparição em ' + m.vehicle + ' em ' + fmtDate(m.date) + ': ' + m.topic + '. Prepare os números-chave.', tab: 'midia', btn: 'Ver agenda' }));
  const nextEcon = ECON.filter((e) => !e.past && e.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
  if (nextEcon) { const d = daysBetween(todayISO(), nextEcon.date); if (d <= 7) acts.push({ cls: '', text: 'Em ' + d + ' dia(s): ' + nextEcon.title + '. Boa janela para conteúdo e abordagem.', tab: 'janelas', btn: 'Ver janelas' }); }
  const noMetric = REELS.filter((r) => { const m = state.reels[r.id] || {}; return m.views == null || m.views === ''; }).length;
  if (noMetric) acts.push({ cls: '', text: noMetric + ' vídeo(s) sem métricas de engajamento. Insira visualizações, curtidas e comentários para descobrir quais temas repercutem mais.', tab: 'conteudo', btn: 'Inserir dados' });
  if (!acts.length) acts.push({ cls: 'ok', text: 'Nada pendente agora. Bom momento para planejar os próximos posts.', tab: 'janelas', btn: 'Ver editorial' });
  $('actionsList').innerHTML = acts.map((a) => '<div class="item alert ' + a.cls + '"><p style="color:var(--txt)">' + esc(a.text) + '</p><div class="item-actions"><button type="button" class="btn btn-ghost btn-sm" data-goto="' + a.tab + '">' + a.btn + '</button></div></div>').join('');

  const next = [];
  up.slice(0, 4).forEach((m) => next.push({ d: m.date, t: m.vehicle + ' · ' + m.topic, tag: 'Agenda' }));
  ECON.filter((e) => !e.past && e.date >= todayISO()).forEach((e) => next.push({ d: e.date, t: e.title, tag: 'Calendário econômico' }));
  state.posts.filter((p) => p.status !== 'publicado' && p.date && p.date >= todayISO()).forEach((p) => next.push({ d: p.date, t: p.title, tag: 'Post previsto' }));
  next.sort((a, b) => (a.d || '9999').localeCompare(b.d || '9999'));
  $('nextList').innerHTML = next.length ? next.slice(0, 6).map((n) => '<div class="item"><div class="item-head"><h4>' + esc(n.t) + '</h4><span class="tag tag-sug">' + n.tag + '</span></div><p class="meta">' + fmtDate(n.d) + '</p></div>').join('') : '<div class="empty">Nenhum compromisso futuro registrado.</div>';
  $('navDue').hidden = !due.length; $('navDue').textContent = due.length;
}

/* ---------- Mídia ---------- */
let mediaFilter = '';
function renderMidia() {
  $('mediaFilters').innerHTML = ['', ...VEHICLES].map((v) => '<button type="button" class="chip' + (mediaFilter === v ? ' active' : '') + '" data-mf="' + esc(v) + '">' + (v || 'Todos') + '</button>').join('');
  const list = allMedia().filter((m) => !mediaFilter || m.vehicle === mediaFilter).sort((a, b) => (b.date || '0000').localeCompare(a.date || '0000'));
  const stTag = { agendada: 'tag-sug', realizada: 'tag-real', cancelada: 'tag-bad' };
  const stLbl = { agendada: 'Agendada', realizada: 'Realizada', cancelada: 'Cancelada' };
  $('mediaAgenda').innerHTML = list.length ? list.map((m) => '<div class="item"><div class="item-head"><h4>' + esc(m.vehicle) + '</h4><span class="tag ' + (stTag[m.status] || '') + '">' + (stLbl[m.status] || '') + '</span></div><p style="color:var(--txt)">' + esc(m.topic) + '</p><p class="meta">' + (m.date ? fmtDate(m.date) + (m.time ? ' · ' + esc(m.time) : '') : 'data não confirmada') + ' · ' + (m.seed && !state.mediaEdits[m.id] ? 'dado real do estudo' : 'inserido por você') + '</p>' + (m.notes ? '<p>' + esc(m.notes) + '</p>' : '') + '<div class="item-actions">' + (m.link ? '<a class="btn btn-ghost btn-sm" href="' + esc(m.link) + '" target="_blank" rel="noopener">Abrir fonte</a>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-media="' + esc(m.id) + '">Editar</button></div></div>').join('') : '<div class="empty">Nenhuma aparição neste filtro. Use “+ Nova aparição”.</div>';
  const all = allMedia();
  $('mediaByVehicle').innerHTML = VEHICLES.map((v) => { const n = all.filter((m) => m.vehicle === v && m.status !== 'cancelada').length; return '<div class="bar-row"><span>' + esc(v) + '</span><span>' + n + '</span><div class="bar"><i style="width:' + (all.length ? Math.round(n / all.length * 100) : 0) + '%"></i></div></div>'; }).join('');
}

/* ---------- Conteúdo ---------- */
let themeFilter = '';
function renderConteudo() {
  const counts = Object.keys(THEMES).map((k) => [k, REELS.filter((r) => r.themes.includes(k)).length]).sort((a, b) => b[1] - a[1]);
  const eng = Object.keys(THEMES).map((k) => { const rs = REELS.filter((r) => r.themes.includes(k)); const vals = rs.map((r) => state.reels[r.id] || {}).filter((m) => m.views !== '' && m.views != null); return [k, vals.length ? vals.reduce((s, m) => s + Number(m.views || 0) + Number(m.likes || 0) + Number(m.comments || 0), 0) / vals.length : null]; });
  const max = Math.max(1, ...counts.map((c) => c[1]));
  $('themeBars').innerHTML = counts.map((c) => { const e = eng.find((x) => x[0] === c[0])[1]; return '<div class="bar-row"><span>' + esc(THEMES[c[0]]) + '</span><span>' + c[1] + ' vídeo(s) · engaj. médio: ' + (e == null ? '<em>inserir dado</em>' : Math.round(e).toLocaleString('pt-BR')) + '</span><div class="bar"><i style="width:' + Math.round(c[1] / max * 100) + '%"></i></div></div>'; }).join('');
  $('themeFilters').innerHTML = [['', 'Todos'], ...Object.entries(THEMES)].map((t) => '<button type="button" class="chip' + (themeFilter === t[0] ? ' active' : '') + '" data-tf="' + t[0] + '">' + esc(t[1]) + '</button>').join('');
  const list = REELS.filter((r) => !themeFilter || r.themes.includes(themeFilter));
  $('reelsList').innerHTML = list.map((r) => { const m = state.reels[r.id] || {}; const inp = (f, lbl) => '<div class="metric"><label for="m-' + r.id + '-' + f + '">' + lbl + '</label><input type="number" min="0" inputmode="numeric" id="m-' + r.id + '-' + f + '" data-reel="' + r.id + '" data-field="' + f + '" placeholder="inserir dado" value="' + (m[f] != null && m[f] !== '' ? esc(m[f]) : '') + '"></div>';
    return '<div class="card reel" style="margin:0"><div class="item-head"><h4 style="margin:0">' + esc(r.file) + '</h4><span class="tag tag-real">Estudado</span></div><p class="meta" style="font-family:JetBrains Mono,monospace;font-size:.74rem;color:var(--gold-hi)">' + esc(r.period) + ' · ' + Math.round(r.dur) + ' s' + (/^[A-Za-z0-9_-]{11}$/.test(r.id) ? ' · <a href="https://www.instagram.com/reel/' + r.id + '/" target="_blank" rel="noopener">abrir no Instagram</a>' : '') + '</p>' + (r.quote ? '<p class="muted-xs">“' + esc(r.quote) + '”</p>' : '<p class="muted-xs">' + esc(r.note) + '</p>') + '<div class="themes">' + (r.themes.length ? r.themes.map((t) => '<span class="tag tag-sug">' + esc(THEMES[t]) + '</span>').join('') : '<span class="tag tag-warn">tema a confirmar</span>') + '</div><div class="metrics">' + inp('views', 'Visualizações') + inp('likes', 'Curtidas') + inp('comments', 'Comentários') + '</div></div>'; }).join('');
  const f = state.followers || {};
  $('profileStats').innerHTML = '<div class="item"><div class="item-head"><h4>Seguidores @joaoadolfo81</h4><span class="tag tag-real">Dado real</span></div><p>6.479 seguidores no estudo de 30/12/2026 · @modulusempresarial: 2.722 · YouTube Modulus: 109 vídeos (conforme análise).</p></div>' +
    '<div class="item"><h4>Seguidores hoje</h4><div class="metrics"><div class="metric"><label for="folNow">Seguidores atuais</label><input type="number" min="0" id="folNow" placeholder="inserir dado" value="' + (f.now != null ? esc(f.now) : '') + '"></div><div class="metric"><label>Variação vs. estudo</label><input type="text" readonly value="' + (f.now != null && f.now !== '' ? (Number(f.now) - 6479 >= 0 ? '+' : '') + (Number(f.now) - 6479) : '—') + '"></div><div class="metric"><label for="folDate">Data da leitura</label><input type="date" id="folDate" value="' + esc(f.date || '') + '"></div></div></div>';
}

/* ---------- Funil ---------- */
function renderFunil() {
  const counts = STAGES.map((s) => [s[0], s[1], state.leads.filter((l) => l.stage === s[0]).length]);
  $('funnelBars').innerHTML = counts.map((c) => '<button type="button" class="fstep" data-stage-filter="' + c[0] + '"><strong>' + c[2] + '</strong><span>' + c[1] + '</span></button>').join('');
  const q = ($('leadSearch').value || '').toLowerCase(); const fo = $('leadOrigin').value; const fs = $('leadStage').value;
  const list = state.leads.filter((l) => (!q || (l.name + ' ' + (l.notes || '')).toLowerCase().includes(q)) && (!fo || l.origin === fo) && (!fs || l.stage === fs) && (!$('leadFonte').value || (l.fonte || 'site') === $('leadFonte').value));
  const t = todayISO();
  $('leadsList').innerHTML = list.length ? list.map((l) => { const due = l.follow && l.follow <= t && !['fechado', 'perdido'].includes(l.stage); const idx = STAGES.findIndex((s) => s[0] === l.stage); const next = idx >= 0 && idx < 4 ? STAGES[idx + 1] : null;
    return '<div class="item' + (due ? ' alert bad' : '') + '"><div class="item-head"><h4>' + esc(l.name) + '</h4><span class="tag ' + (l.stage === 'fechado' ? 'tag-real' : l.stage === 'perdido' ? 'tag-bad' : 'tag-user') + '">' + STAGE_LABEL[l.stage] + '</span></div><p>' + esc(l.fonte ? FONTES[l.fonte] + ' · ' : '') + (ORIGINS[l.origin] || '') + (l.referrerName ? ' · indicado por ' + esc(l.referrerName) : '') + (l.value ? ' · ' + fmtBRL(l.value) : ' · valor não informado') + (l.phone ? ' · ' + esc(l.phone) : '') + '</p><p class="meta">Retorno: ' + (l.follow ? fmtDate(l.follow) + (due ? ' · pendente' : '') : 'não definido') + '</p>' + (l.notes ? '<p>' + esc(l.notes) + '</p>' : '') + '<div class="item-actions"><button type="button" class="btn btn-primary btn-sm" data-wa-lead="' + esc(l.id) + '" data-track="lead_whatsapp">WhatsApp · ' + STAGE_LABEL[l.stage] + '</button>' + (next ? '<button type="button" class="btn btn-ghost btn-sm" data-advance-lead="' + esc(l.id) + '">Avançar → ' + next[1] + '</button>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-lead="' + esc(l.id) + '">Editar</button></div></div>'; }).join('') : '<div class="empty">' + (state.leads.length ? 'Nenhum lead neste filtro.' : 'Nenhum lead registrado ainda. Cadastre os contatos que chegarem pelos simuladores do site ou pelo WhatsApp.') + '</div>';
  $('templatesList').innerHTML = STAGES.map((s) => '<div class="item"><div class="item-head"><h4>' + s[1] + '</h4><button type="button" class="btn btn-ghost btn-sm" data-copy-tpl="' + s[0] + '">Copiar</button></div><p>' + esc(TEMPLATES[s[0]].replace('{nome}', '[nome]').replace('{origem}', '[simulador]')) + '</p></div>').join('');
}
function leadMessage(l) { return (TEMPLATES[l.stage] || TEMPLATES.novo).replace('{nome}', l.name || '').replace('{origem}', ORIGINS[l.origin] || 'site'); }
function waLink(phone, msg) { let d = String(phone || '').replace(/\D/g, ''); if (d && !d.startsWith('55')) d = '55' + d; return 'https://wa.me/' + d + '?text=' + encodeURIComponent(msg); }

/* ---------- Janelas ---------- */
function renderJanelas() {
  const t = todayISO();
  $('econCalendar').innerHTML = ECON.slice().sort((a, b) => a.date.localeCompare(b.date)).map((e) => { const past = e.date < t; const d = daysBetween(t, e.date); return '<div class="item"><div class="item-head"><h4>' + esc(e.title) + '</h4><span class="tag ' + (past ? '' : 'tag-real') + '">' + (past ? 'ocorrido' : (d === 0 ? 'hoje' : 'em ' + d + ' dia(s)')) + '</span></div><p class="meta">' + fmtDate(e.date) + '</p><p>' + esc(e.src) + '</p></div>'; }).join('');
  $('windowsList').innerHTML = WINDOWS.map((w) => '<div class="item"><div class="item-head"><h4>' + esc(w.title) + '</h4><span class="tag tag-sug">Sugestão</span></div><p><strong>Quando:</strong> ' + esc(w.when) + '</p><p><strong>Conteúdo:</strong> ' + esc(w.idea) + '</p><p><strong>Abordagem:</strong> ' + esc(w.approach) + '</p><div class="item-actions"><button type="button" class="btn btn-ghost btn-sm" data-plan-post="' + esc(w.idea) + '" data-plan-theme="' + w.theme + '">Planejar post</button></div></div>').join('');
  const st = { ideia: 'Ideia', producao: 'Em produção', publicado: 'Publicado' };
  const posts = state.posts.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  $('editorialList').innerHTML = posts.length ? posts.map((p) => '<div class="item"><div class="item-head"><h4>' + esc(p.title) + '</h4><span class="tag ' + (p.status === 'publicado' ? 'tag-real' : 'tag-sug') + '">' + st[p.status] + '</span></div><p class="meta">' + (p.date ? fmtDate(p.date) : 'sem data') + ' · ' + esc(p.format) + ' · ' + esc(THEMES[p.theme] || 'tema livre') + (p.seed ? ' · sugestão Propus' : '') + '</p><div class="item-actions">' + (p.status !== 'publicado' ? '<button type="button" class="btn btn-ghost btn-sm" data-post-done="' + esc(p.id) + '">Marcar publicado</button>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-post="' + esc(p.id) + '">Editar</button></div></div>').join('') : '<div class="empty">Nenhum post planejado.</div>';
}

/* ---------- Receita ---------- */
function renderReceita() {
  const mEl = $('revMonth'); if (!mEl.value) mEl.value = todayISO().slice(0, 7);
  const month = mEl.value;
  $('revenueLines').innerHTML = LINES.map((ln) => { const entries = state.revenue.filter((r) => r.line === ln[0] && (r.date || '').slice(0, 7) === month); const sum = entries.reduce((s, r) => s + (Number(r.value) || 0), 0); const goal = Number((state.goals[ln[0]] || {})[month]) || 0; const pct = goal ? Math.min(100, Math.round(sum / goal * 100)) : 0;
    const won = state.leads.filter((l) => l.stage === 'fechado' && ORIGIN_LINE[l.origin] === ln[0]).length;
    return '<div class="card line-card" style="margin:0"><div class="item-head"><h3>' + ln[1] + '</h3><span class="tag ' + (entries.length ? 'tag-user' : 'tag-warn') + '">' + (entries.length ? 'Inserido por você' : 'Aguardando dados') + '</span></div><div class="big">' + (entries.length ? fmtBRL(sum) : 'inserir dado') + '</div><p class="muted-xs">' + entries.length + ' lançamento(s) · meta: ' + (goal ? fmtBRL(goal) + ' (' + pct + '%)' : 'não definida') + '</p><div class="goal-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso da meta de ' + ln[1] + '"><i style="width:' + pct + '%"></i></div><p class="muted-xs">' + won + ' lead(s) fechado(s) ligado(s) a esta linha</p><button type="button" class="btn btn-ghost btn-sm" data-goal="' + ln[0] + '">' + (goal ? 'Alterar meta' : 'Definir meta') + '</button></div>'; }).join('');
  const ents = state.revenue.filter((r) => (r.date || '').slice(0, 7) === month).sort((a, b) => b.date.localeCompare(a.date));
  $('revenueEntries').innerHTML = ents.length ? ents.map((r) => '<div class="item"><div class="item-head"><h4>' + esc((LINES.find((l) => l[0] === r.line) || [])[1] || r.line) + '</h4><strong>' + fmtBRL(r.value) + '</strong></div><p class="meta">' + fmtDate(r.date) + '</p>' + (r.desc ? '<p>' + esc(r.desc) + '</p>' : '') + '<div class="item-actions"><button type="button" class="btn btn-danger btn-sm" data-del-rev="' + esc(r.id) + '">Excluir</button></div></div>').join('') : '<div class="empty">Nenhum lançamento neste mês.</div>';
}

function renderAll() { if (typeof renderRede === 'function') { renderRede(); renderPnm(); renderDigital(); } renderHoje(); renderMidia(); renderConteudo(); renderFunil(); renderJanelas(); renderReceita(); }

/* ---------- CSV ---------- */
function csvDownload(name, rows) {
  const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast('Arquivo ' + name + ' gerado.');
}
function exportMedia() { csvDownload('midia-joao-adolfo.csv', [['Veículo', 'Tema', 'Data', 'Hora', 'Situação', 'Link', 'Observações'], ...allMedia().map((m) => [m.vehicle, m.topic, m.date, m.time || '', m.status, m.link || '', m.notes || ''])]); }
function exportAll() {
  const rows = [['Tipo', 'Data', 'Nome/Título', 'Linha/Origem', 'Etapa/Situação', 'Valor (R$)', 'Observações']];
  state.leads.forEach((l) => rows.push(['Lead', l.created || '', l.name, (FONTES[l.fonte] || '') + ' / ' + (ORIGINS[l.origin] || '') + (l.referrerName ? ' / indicado por ' + l.referrerName : ''), STAGE_LABEL[l.stage] || '', l.value || '', l.notes || '']));
  allMedia().forEach((m) => rows.push(['Mídia', m.date || '', m.vehicle, m.topic, m.status, '', m.notes || '']));
  state.revenue.forEach((r) => rows.push(['Receita', r.date, (LINES.find((l) => l[0] === r.line) || [])[1] || r.line, '', '', r.value, r.desc || '']));
  state.posts.forEach((p) => rows.push(['Post', p.date || '', p.title, THEMES[p.theme] || '', p.status, '', p.format]));
  csvDownload('cockpit-joao-adolfo-' + todayISO() + '.csv', rows);
}

/* ---------- Resumo do dia ---------- */
function summaryText() {
  const open = state.leads.filter((l) => !['fechado', 'perdido'].includes(l.stage));
  const due = dueLeads(); const up = upcomingMedia();
  const month = todayISO().slice(0, 7); const rev = state.revenue.filter((r) => (r.date || '').slice(0, 7) === month).reduce((s, r) => s + (Number(r.value) || 0), 0);
  const nextEcon = ECON.filter((e) => !e.past && e.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date))[0];
  const L = ['Resumo do dia · ' + fmtDate(todayISO()) + ' · Cockpit João Adolfo', '',
    '• Rede: ' + state.contacts.length + ' contato(s) · ' + (typeof reactivationList === 'function' ? reactivationList().length : 0) + ' para reativar',
    '• Leads em aberto: ' + open.length + (open.length ? ' (' + fmtBRL(open.reduce((s, l) => s + (Number(l.value) || 0), 0)) + ' em negociação)' : ''),
    '• Retornos pendentes: ' + due.length + (due.length ? ' — ' + due.map((l) => l.name).join(', ') : ''),
    '• Aparições agendadas: ' + up.length + (up.length ? ' — próxima: ' + up[0].vehicle + (up[0].date ? ' em ' + fmtDate(up[0].date) : '') : ''),
    '• Receita lançada no mês: ' + (state.revenue.length ? fmtBRL(rev) : 'inserir dado'),
    nextEcon ? '• Próxima data econômica: ' + nextEcon.title + ' (' + fmtDate(nextEcon.date) + ')' : '',
    '', 'Dados registrados no próprio aparelho. Sugestões não são garantia de resultado.'];
  return L.filter((x, i) => x !== '' || i === 1).join('\n');
}

/* ---------- Modais ---------- */
function openModal(id) { const d = $(id); if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); }
function closeModals() { document.querySelectorAll('dialog.modal').forEach((d) => { if (d.open) d.close(); }); }
function fillSelect(el, pairs, keepFirst) { const first = keepFirst ? el.options[0].outerHTML : ''; el.innerHTML = first + pairs.map((p) => '<option value="' + esc(p[0]) + '">' + esc(p[1]) + '</option>').join(''); }

function editMedia(id) {
  const m = id ? allMedia().find((x) => x.id === id) : null;
  $('mediaModalTitle').textContent = m ? 'Editar aparição' : 'Nova aparição';
  $('mediaId').value = m ? m.id : ''; $('mediaVehicle').value = m ? m.vehicle : VEHICLES[0]; $('mediaTopic').value = m ? m.topic : '';
  $('mediaDate').value = m ? (m.date || '') : ''; $('mediaTime').value = m ? (m.time || '') : ''; $('mediaStatus').value = m ? m.status : 'agendada';
  $('mediaLink').value = m ? (m.link || '') : ''; $('mediaNotes').value = m ? (m.notes || '') : '';
  $('deleteMediaBtn').hidden = !m || !!m.seed;
  openModal('mediaModal');
}
function editLead(id, preset) {
  const l = id ? state.leads.find((x) => x.id === id) : null; const p = preset || {};
  $('leadModalTitle').textContent = l ? 'Editar lead' : 'Novo lead';
  $('leadId').value = l ? l.id : ''; $('leadName').value = l ? l.name : (p.name || ''); $('leadPhone').value = l ? (l.phone || '') : (p.phone || '');
  $('leadValue').value = l ? (l.value || '') : ''; $('leadOriginF').value = l ? l.origin : (p.origin || 'consultoria'); $('leadStageF').value = l ? l.stage : 'novo';
  $('leadFollow').value = l ? (l.follow || '') : addDays(todayISO(), 1);
  $('leadFonteF').value = l ? (l.fonte || 'site') : (p.fonte || 'indicacao');
  fillReferrerSelect($('leadReferrerF'), l ? (l.referrerId || '') : (p.referrerId || '')); $('leadNotes').value = l ? (l.notes || '') : (p.notes || '');
  $('deleteLeadBtn').hidden = !l; openModal('leadModal');
}
function editPost(id, preset) {
  const p = id ? state.posts.find((x) => x.id === id) : null; const pr = preset || {};
  $('postId').value = p ? p.id : ''; $('postTitle').value = p ? p.title : (pr.title || ''); $('postDate').value = p ? (p.date || '') : '';
  $('postFormat').value = p ? p.format : 'Reel'; $('postTheme').value = p ? p.theme : (pr.theme || 'selic'); $('postStatus').value = p ? p.status : 'ideia';
  $('deletePostBtn').hidden = !p; openModal('postModal');
}

/* ---------- Eventos ---------- */
function bind() {
  $('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = $('pinInput').value.trim();
    try { const h = await sha256Hex(val); if (h === PIN_SHA256) { try { sessionStorage.setItem(AUTH_KEY, '1'); } catch (_) {} unlock(); } else { $('authError').textContent = 'Chave incorreta. Confira a chave de acesso recebida.'; $('pinInput').select(); } }
    catch (_) { $('authError').textContent = 'Não foi possível validar a chave neste navegador.'; }
  });
  $('lockBtn').addEventListener('click', lock);
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.track) track(t.dataset.track);
    if (t.dataset.goto) showTab(t.dataset.goto);
    if (t.dataset.close != null) closeModals();
    if (t.dataset.mf != null) { mediaFilter = t.dataset.mf; renderMidia(); }
    if (t.dataset.tf != null) { themeFilter = t.dataset.tf; renderConteudo(); }
    if (t.dataset.editMedia) editMedia(t.dataset.editMedia);
    if (t.dataset.editLead) editLead(t.dataset.editLead);
    if (t.dataset.stageFilter) { $('leadStage').value = t.dataset.stageFilter; renderFunil(); }
    if (t.dataset.advanceLead) { const l = state.leads.find((x) => x.id === t.dataset.advanceLead); const i = STAGES.findIndex((s) => s[0] === l.stage); if (i < 4) { l.stage = STAGES[i + 1][0]; l.follow = l.stage === 'fechado' ? '' : addDays(todayISO(), 2); save(); renderAll(); toast('Lead movido para: ' + STAGE_LABEL[l.stage]); } }
    if (t.dataset.waLead) { const l = state.leads.find((x) => x.id === t.dataset.waLead); window.open(waLink(l.phone, leadMessage(l)), '_blank', 'noopener'); }
    if (t.dataset.copyTpl) { const s = t.dataset.copyTpl; navigator.clipboard && navigator.clipboard.writeText(TEMPLATES[s].replace('{nome}', '[nome]').replace('{origem}', '[simulador]')).then(() => toast('Modelo copiado.'), () => toast('Não foi possível copiar.')); }
    if (t.dataset.planPost) editPost(null, { title: t.dataset.planPost, theme: t.dataset.planTheme });
    if (t.dataset.editPost) editPost(t.dataset.editPost);
    if (t.dataset.postDone) { const p = state.posts.find((x) => x.id === t.dataset.postDone); p.status = 'publicado'; save(); renderJanelas(); renderHoje(); toast('Post marcado como publicado.'); }
    if (t.dataset.goal) { $('goalLine').value = t.dataset.goal; $('goalValue').value = ((state.goals[t.dataset.goal] || {})[$('revMonth').value]) || ''; openModal('goalModal'); }
    if (t.dataset.delRev) { if (confirm('Excluir este lançamento de receita?')) { state.revenue = state.revenue.filter((r) => r.id !== t.dataset.delRev); save(); renderReceita(); renderHoje(); } }
  });
  document.querySelectorAll('dialog.modal').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  $('addMediaBtn').addEventListener('click', () => editMedia(null));
  $('mediaForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('mediaId').value;
    const data = { vehicle: $('mediaVehicle').value, topic: $('mediaTopic').value.trim(), date: $('mediaDate').value, time: $('mediaTime').value, status: $('mediaStatus').value, link: $('mediaLink').value.trim(), notes: $('mediaNotes').value.trim() };
    if (!data.topic) return;
    if (id) { const m = state.media.find((x) => x.id === id); if (m.seed) state.mediaEdits[id] = data; else Object.assign(m, data); }
    else state.media.push(Object.assign({ id: uid(), seed: false }, data));
    save(); closeModals(); renderAll(); toast('Aparição salva.');
  });
  $('deleteMediaBtn').addEventListener('click', () => { const id = $('mediaId').value; if (id && confirm('Excluir esta aparição?')) { state.media = state.media.filter((m) => m.id !== id); save(); closeModals(); renderAll(); } });
  $('exportMediaBtn').addEventListener('click', exportMedia);

  $('reelsList').addEventListener('change', (e) => { const i = e.target; if (!i.dataset.reel) return; state.reels[i.dataset.reel] = state.reels[i.dataset.reel] || {}; state.reels[i.dataset.reel][i.dataset.field] = i.value === '' ? '' : Math.max(0, Number(i.value)); save(); renderConteudo(); renderHoje(); });
  $('profileStats').addEventListener('change', (e) => { if (e.target.id === 'folNow') { state.followers.now = e.target.value === '' ? null : Number(e.target.value); if (!state.followers.date) state.followers.date = todayISO(); save(); renderConteudo(); } if (e.target.id === 'folDate') { state.followers.date = e.target.value; save(); } });

  $('addLeadBtn').addEventListener('click', () => editLead(null));
  ['leadSearch', 'leadOrigin', 'leadStage'].forEach((id) => $(id).addEventListener('input', renderFunil));
  $('leadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('leadId').value; const name = $('leadName').value.trim(); if (!name) return;
    const data = { name, phone: $('leadPhone').value.trim(), value: Number($('leadValue').value) || 0, origin: $('leadOriginF').value, stage: $('leadStageF').value, follow: $('leadFollow').value, notes: $('leadNotes').value.trim(), fonte: $('leadFonteF').value, referrerId: $('leadReferrerF').value, referrerName: $('leadReferrerF').value ? $('leadReferrerF').selectedOptions[0].textContent : '' };
    if (id) Object.assign(state.leads.find((x) => x.id === id), data); else state.leads.unshift(Object.assign({ id: uid(), created: todayISO() }, data));
    save(); closeModals(); renderAll(); toast('Lead salvo.');
  });
  $('deleteLeadBtn').addEventListener('click', () => { const id = $('leadId').value; if (id && confirm('Excluir este lead?')) { state.leads = state.leads.filter((l) => l.id !== id); save(); closeModals(); renderAll(); } });
  $('importLeadBtn').addEventListener('click', () => { $('importText').value = ''; $('importFeedback').textContent = ''; openModal('importModal'); });
  $('importParseBtn').addEventListener('click', () => {
    const txt = $('importText').value.trim(); if (!txt) { $('importFeedback').textContent = 'Cole a mensagem recebida.'; return; }
    const low = txt.toLowerCase();
    let origin = 'outro';
    if (/valuation|m[úu]ltiplo/.test(low)) origin = 'valuation';
    else if (/cr[ée]dito|renegocia|factoring|refinanc/.test(low)) origin = 'credito';
    else if (/imprensa|palestra|per[íi]cia|entrevista/.test(low)) origin = 'imprensa';
    else if (/sa[úu]de|term[ôo]metro|estrutura|consultoria/.test(low)) origin = 'consultoria';
    const nm = txt.match(/(?:nome|sou|meu nome [ée])\s*[:\-]?\s*([A-ZÀ-Ú][\wÀ-ú]+(?:\s+[A-ZÀ-Ú][\wÀ-ú]+){0,3})/i);
    const ph = txt.match(/(?:\(?\d{2}\)?\s?)?9?\d{4}[-\s]?\d{4}/);
    closeModals();
    editLead(null, { name: nm ? nm[1].trim() : '', phone: ph ? ph[0] : '', origin, notes: txt.slice(0, 600) });
    toast('Origem identificada: ' + ORIGINS[origin] + '. Confira e salve.');
  });

  $('addPostBtn').addEventListener('click', () => editPost(null));
  $('postForm').addEventListener('submit', (e) => {
    e.preventDefault(); const id = $('postId').value; const title = $('postTitle').value.trim(); if (!title) return;
    const data = { title, date: $('postDate').value, format: $('postFormat').value, theme: $('postTheme').value, status: $('postStatus').value };
    if (id) Object.assign(state.posts.find((x) => x.id === id), data); else state.posts.push(Object.assign({ id: uid(), seed: false }, data));
    save(); closeModals(); renderJanelas(); renderHoje(); toast('Post salvo.');
  });
  $('deletePostBtn').addEventListener('click', () => { const id = $('postId').value; if (id && confirm('Excluir este post?')) { state.posts = state.posts.filter((p) => p.id !== id); save(); closeModals(); renderJanelas(); } });

  $('revMonth').addEventListener('change', renderReceita);
  $('addRevenueBtn').addEventListener('click', () => { $('revDate').value = todayISO(); $('revValue').value = ''; $('revDesc').value = ''; openModal('revModal'); });
  $('revForm').addEventListener('submit', (e) => { e.preventDefault(); const v = Number($('revValue').value); if (!$('revDate').value || !(v >= 0)) return; state.revenue.push({ id: uid(), line: $('revLine').value, date: $('revDate').value, value: v, desc: $('revDesc').value.trim() }); save(); closeModals(); renderReceita(); renderHoje(); toast('Receita lançada.'); });
  $('goalForm').addEventListener('submit', (e) => { e.preventDefault(); const ln = $('goalLine').value; state.goals[ln] = state.goals[ln] || {}; state.goals[ln][$('revMonth').value] = Number($('goalValue').value) || 0; save(); closeModals(); renderReceita(); toast('Meta salva.'); });
  $('exportAllBtn').addEventListener('click', exportAll);
  $('backupBtn').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })); a.download = 'backup-cockpit-joao-adolfo-' + todayISO() + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); });
  $('restoreInput').addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const s = JSON.parse(r.result); if (!s || typeof s !== 'object' || !Array.isArray(s.leads)) throw 0; if (confirm('Substituir os dados deste aparelho pelo backup?')) { state = Object.assign(defaults(), s); save(); renderAll(); toast('Backup restaurado.'); } } catch (_) { toast('Arquivo de backup inválido.'); } }; r.readAsText(f); e.target.value = ''; });

  $('summaryBtn').addEventListener('click', () => { $('summaryText').value = summaryText(); openModal('summaryModal'); });
  $('copySummaryBtn').addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText($('summaryText').value).then(() => toast('Resumo copiado.'), () => toast('Não foi possível copiar.')); });
  $('shareSummaryBtn').addEventListener('click', () => window.open(waLink(WA_SELF, $('summaryText').value), '_blank', 'noopener'));
  $('termsBtn').addEventListener('click', () => openModal('termsModal'));
}


/* ===================== v2: Rede de indicações, Grupo PNM e Mercado digital ===================== */
const CONTACT_TYPES = { cliente: 'Cliente atual', excliente: 'Ex-cliente', parceiro: 'Parceiro / contato da rede', indicado: 'Pessoa indicada' };
function fillReferrerSelect(sel, value) {
  const cur = $('contactId') ? $('contactId').value : '';
  sel.innerHTML = '<option value="">— ninguém / não se aplica —</option>' + state.contacts.filter((c) => c.id !== cur || sel.id !== 'contactReferrer').map((c) => '<option value="' + esc(c.id) + '">' + esc(c.name) + (c.company ? ' · ' + esc(c.company) : '') + '</option>').join('');
  sel.value = value || '';
}
function contactById(id) { return state.contacts.find((c) => c.id === id); }
function daysSince(iso) { return iso ? daysBetween(iso, todayISO()) : null; }
function needsReactivation(c) {
  const t = todayISO();
  if (c.follow && c.follow <= t) return true;
  const d = daysSince(c.last);
  const lim = Number(c.interval) || 90;
  return d != null && d >= lim;
}
function reactivationList() {
  return state.contacts.filter(needsReactivation).sort((a, b) => (b.last ? daysSince(b.last) : 9999) - (a.last ? daysSince(a.last) : 9999));
}
function referralEdges() {
  const edges = [];
  state.contacts.forEach((c) => { if (c.referrerId && contactById(c.referrerId)) edges.push({ from: c.referrerId, to: c.name, kind: CONTACT_TYPES[c.type] || '', revenue: Number(c.revenue) || 0, closed: c.type === 'cliente' }); });
  state.leads.forEach((l) => { if (l.referrerId && contactById(l.referrerId)) edges.push({ from: l.referrerId, to: l.name + ' (lead)', kind: STAGE_LABEL[l.stage] || '', revenue: l.stage === 'fechado' ? (Number(l.value) || 0) : 0, closed: l.stage === 'fechado' }); });
  return edges;
}
let contactFilter = '';
function renderRede() {
  const cs = state.contacts;
  const edges = referralEdges();
  const react = reactivationList();
  const refRevenue = edges.reduce((s, e) => s + e.revenue, 0);
  $('redeKpis').innerHTML = [
    ['Contatos na rede', cs.length, cs.length ? cs.filter((c) => c.type === 'cliente').length + ' cliente(s) atual(is)' : 'cadastre seus contatos'],
    ['Indicações registradas', edges.length, edges.filter((e) => e.closed).length + ' viraram cliente/fechadas'],
    ['Para reativar', react.length, react.length ? 'retorno ou tempo sem contato vencido' : 'nenhum pendente'],
    ['Receita vinda de indicações', refRevenue ? fmtBRL(refRevenue) : 'inserir dado', 'valores fechados ligados a quem indicou']
  ].map((k) => '<div class="kpi" style="cursor:default"><span>' + k[0] + '</span><strong>' + esc(k[1]) + '</strong><small>' + esc(k[2]) + '</small></div>').join('');
  $('navReact').hidden = !react.length; $('navReact').textContent = react.length;

  $('reactList').innerHTML = react.length ? react.map((c) => { const d = daysSince(c.last); return '<div class="item alert warn"><div class="item-head"><h4>' + esc(c.name) + '</h4><span class="tag tag-warn">' + esc(CONTACT_TYPES[c.type] || '') + '</span></div><p>' + (d != null ? d + ' dia(s) desde o último contato' : 'último contato não informado') + (c.follow ? ' · retorno ' + fmtDate(c.follow) : '') + '</p><div class="item-actions"><button type="button" class="btn btn-primary btn-sm" data-wa-contact="' + esc(c.id) + '" data-track="rede_reativar_whatsapp">Reativar no WhatsApp</button><button type="button" class="btn btn-ghost btn-sm" data-touch-contact="' + esc(c.id) + '">Marcar contato hoje</button><button type="button" class="btn btn-ghost btn-sm" data-edit-contact="' + esc(c.id) + '">Editar</button></div></div>'; }).join('') : '<div class="empty">' + (cs.length ? 'Nenhum relacionamento pendente de reativação.' : 'Nenhum contato cadastrado ainda. Use “+ Novo contato”.') + '</div>';

  const byRef = {};
  edges.forEach((e) => { byRef[e.from] = byRef[e.from] || { n: 0, closed: 0, rev: 0, c2c: 0 }; byRef[e.from].n++; if (e.closed) byRef[e.from].closed++; byRef[e.from].rev += e.revenue; const f = contactById(e.from); if (f && (f.type === 'cliente' || f.type === 'excliente')) byRef[e.from].c2c++; });
  const top = Object.entries(byRef).sort((a, b) => b[1].n - a[1].n || b[1].rev - a[1].rev).slice(0, 8);
  const maxN = Math.max(1, ...top.map((t) => t[1].n));
  $('topReferrers').innerHTML = top.length ? top.map((t, i) => { const c = contactById(t[0]); return '<div class="bar-row"><span>' + (i + 1) + '. ' + esc(c ? c.name : '—') + (t[1].c2c ? ' <span class="tag tag-real">cliente indica cliente</span>' : '') + '</span><span>' + t[1].n + ' indicação(ões) · ' + t[1].closed + ' fechada(s) · ' + fmtBRL(t[1].rev) + '</span><div class="bar"><i style="width:' + Math.round(t[1].n / maxN * 100) + '%"></i></div></div>'; }).join('') : '<div class="empty">Nenhuma indicação registrada. Ao cadastrar um contato, informe “Indicado por”.</div>';

  const srcRows = [];
  top.forEach((t) => { const c = contactById(t[0]); srcRows.push(['Indicado por ' + (c ? c.name : '—'), t[1].rev]); });
  Object.entries(FONTES).forEach((f) => { const v = state.leads.filter((l) => l.stage === 'fechado' && (l.fonte || 'site') === f[0] && !l.referrerId).reduce((s, l) => s + (Number(l.value) || 0), 0); const n = state.leads.filter((l) => (l.fonte || 'site') === f[0]).length; if (n) srcRows.push(['Fonte: ' + f[1] + ' (' + n + ' lead(s))', v]); });
  $('revBySource').innerHTML = srcRows.length ? srcRows.map((r) => '<div class="item"><div class="item-head"><h4>' + esc(r[0]) + '</h4><strong>' + (r[1] ? fmtBRL(r[1]) : 'inserir dado') + '</strong></div></div>').join('') : '<div class="empty">Sem dados ainda. A receita aparece quando houver indicações ou leads fechados com fonte.</div>';

  $('referralMap').innerHTML = edges.length ? edges.map((e) => { const f = contactById(e.from); return '<div class="item"><div class="item-head"><h4>' + esc(f ? f.name : '—') + ' → ' + esc(e.to) + '</h4><span class="tag tag-user">' + esc(e.kind) + '</span></div>' + (e.revenue ? '<p>' + fmtBRL(e.revenue) + '</p>' : '') + '</div>'; }).join('') : '<div class="empty">O mapa aparece quando houver contatos com “Indicado por” preenchido.</div>';

  $('contactFilters').innerHTML = [['', 'Todos'], ...Object.entries(CONTACT_TYPES)].map((t) => '<button type="button" class="chip' + (contactFilter === t[0] ? ' active' : '') + '" data-cf="' + t[0] + '">' + esc(t[1]) + '</button>').join('');
  const q = ($('contactSearch').value || '').toLowerCase();
  const list = cs.filter((c) => (!contactFilter || c.type === contactFilter) && (!q || (c.name + ' ' + (c.company || '') + ' ' + (c.notes || '')).toLowerCase().includes(q)));
  $('contactsList').innerHTML = list.length ? list.map((c) => { const ref = c.referrerId ? contactById(c.referrerId) : null; const given = edges.filter((e) => e.from === c.id).length; return '<div class="item' + (needsReactivation(c) ? ' alert warn' : '') + '"><div class="item-head"><h4>' + esc(c.name) + (c.company ? ' · ' + esc(c.company) : '') + '</h4><span class="tag tag-user">' + esc(CONTACT_TYPES[c.type] || '') + '</span></div><p>' + (ref ? 'Indicado por ' + esc(ref.name) : 'Sem indicador registrado') + ' · indicou ' + given + ' pessoa(s)' + (c.revenue ? ' · receita ' + fmtBRL(c.revenue) : '') + '</p><p class="meta">Último contato: ' + (c.last ? fmtDate(c.last) : 'não informado') + ' · retorno: ' + (c.follow ? fmtDate(c.follow) : 'não definido') + '</p>' + (c.notes ? '<p>' + esc(c.notes) + '</p>' : '') + '<div class="item-actions"><button type="button" class="btn btn-ghost btn-sm" data-wa-contact="' + esc(c.id) + '">WhatsApp</button><button type="button" class="btn btn-ghost btn-sm" data-touch-contact="' + esc(c.id) + '">Contato hoje</button><button type="button" class="btn btn-ghost btn-sm" data-to-lead="' + esc(c.id) + '">Levar ao funil</button><button type="button" class="btn btn-ghost btn-sm" data-edit-contact="' + esc(c.id) + '">Editar</button></div></div>'; }).join('') : '<div class="empty">' + (cs.length ? 'Nenhum contato neste filtro.' : 'Nenhum contato cadastrado. Comece pelos clientes atuais e por quem já indicou alguém.') + '</div>';
}
function editContact(id) {
  const c = id ? contactById(id) : null;
  $('contactModalTitle').textContent = c ? 'Editar contato' : 'Novo contato';
  $('contactId').value = c ? c.id : '';
  $('contactName').value = c ? c.name : ''; $('contactCompany').value = c ? (c.company || '') : ''; $('contactPhone').value = c ? (c.phone || '') : '';
  $('contactType').value = c ? c.type : 'cliente';
  fillReferrerSelect($('contactReferrer'), c ? (c.referrerId || '') : '');
  $('contactLast').value = c ? (c.last || '') : todayISO(); $('contactFollow').value = c ? (c.follow || '') : '';
  $('contactInterval').value = c ? (c.interval || 90) : 90; $('contactRevenue').value = c ? (c.revenue || '') : '';
  $('contactNotes').value = c ? (c.notes || '') : '';
  $('deleteContactBtn').hidden = !c;
  openModal('contactModal');
}

/* Grupo PNM */
const PNM_SEED_POSTS = [
  { id: 'pnm-s1', name: 'Enquete: qual tema econômico mais pesa no seu negócio hoje?', format: 'Enquete', goal: 'engajar', status: 'planejada', date: '', seed: true },
  { id: 'pnm-s2', name: 'Áudio curto: leitura da próxima decisão do Copom (27/01)', format: 'Áudio', goal: 'engajar', status: 'planejada', date: '2027-01-28', seed: true },
  { id: 'pnm-s3', name: 'Pergunta de interesse: quem quer participar de um encontro sobre estrutura e valuation?', format: 'Texto', goal: 'interesse', status: 'planejada', date: '', seed: true }
];
function pnmState() { const p = state.pnm; if (!p.posts.length && !p.seeded) { p.posts = PNM_SEED_POSTS.map((x) => ({ ...x })); p.seeded = true; save(); } return p; }
function renderPnm() {
  const p = pnmState();
  if (document.activeElement !== $('pnmMembers')) $('pnmMembers').value = p.members != null ? p.members : '';
  $('pnmMembersSrc').value = p.membersEdited ? 'atualizado por você' : 'informado: cerca de 2.000';
  const open = p.interests.filter((i) => !['pagou', 'desistiu'].includes(i.status)).length;
  $('pnmKpis').innerHTML = [
    ['Participantes', p.members != null && p.members !== '' ? Number(p.members).toLocaleString('pt-BR') : 'inserir dado', p.membersEdited ? 'inserido por você' : 'cerca de 2.000 (informado)'],
    ['Interessados em aberto', open, p.interests.length + ' registrado(s) no total'],
    ['Pagamentos confirmados', p.interests.filter((i) => i.status === 'pagou').length, 'marcados por você'],
    ['Ofertas abertas', p.offers.filter((o) => o.status === 'aberta').length, p.offers.length + ' oferta(s) cadastrada(s)']
  ].map((k) => '<div class="kpi" style="cursor:default"><span>' + k[0] + '</span><strong>' + esc(k[1]) + '</strong><small>' + esc(k[2]) + '</small></div>').join('');
  const goal = { engajar: 'Engajar', interesse: 'Captar interesse', oferta: 'Apresentar oferta' };
  const posts = p.posts.slice().sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  $('pnmAgenda').innerHTML = posts.length ? posts.map((x) => '<div class="item"><div class="item-head"><h4>' + esc(x.name) + '</h4><span class="tag ' + (x.status === 'publicada' ? 'tag-real' : 'tag-sug') + '">' + (x.status === 'publicada' ? 'Publicada' : 'Planejada') + '</span></div><p class="meta">' + (x.date ? fmtDate(x.date) : 'sem data') + ' · ' + esc(x.format) + ' · ' + goal[x.goal] + (x.seed ? ' · sugestão Propus' : '') + '</p><div class="item-actions">' + (x.status !== 'publicada' ? '<button type="button" class="btn btn-ghost btn-sm" data-pnm-done="' + esc(x.id) + '">Marcar publicada</button>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-pnm="' + esc(x.id) + '">Editar</button></div></div>').join('') : '<div class="empty">Nenhuma ação planejada.</div>';
  const stI = { interessado: 'Demonstrou interesse', conversa: 'Em conversa', pagou: 'Pagou', desistiu: 'Desistiu' };
  $('interestList').innerHTML = p.interests.length ? p.interests.map((i) => { const o = p.offers.find((x) => x.id === i.offerId); return '<div class="item"><div class="item-head"><h4>' + esc(i.name) + '</h4><span class="tag ' + (i.status === 'pagou' ? 'tag-real' : 'tag-user') + '">' + stI[i.status] + '</span></div><p>' + (o ? 'Interesse: ' + esc(o.name) : 'Interesse a definir') + (i.phone ? ' · ' + esc(i.phone) : '') + '</p><p class="meta">' + (i.date ? fmtDate(i.date) : '') + '</p>' + (i.notes ? '<p>' + esc(i.notes) + '</p>' : '') + '<div class="item-actions">' + (i.phone ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + waLink(i.phone, 'Olá, ' + i.name + '! Aqui é o João Adolfo. Vi seu interesse no grupo PNM' + (o ? ' em ' + o.name : '') + '. Podemos conversar?') + '">WhatsApp</a>' : '') + (i.status !== 'pagou' ? '<button type="button" class="btn btn-ghost btn-sm" data-int-advance="' + esc(i.id) + '">Avançar etapa</button>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-interest="' + esc(i.id) + '">Editar</button></div></div>'; }).join('') : '<div class="empty">Nenhum interessado registrado.</div>';
  const stO = { rascunho: 'Rascunho', aberta: 'Aberta no grupo', encerrada: 'Encerrada' };
  $('offersList').innerHTML = p.offers.length ? p.offers.map((o) => { const paid = p.interests.filter((i) => i.offerId === o.id && i.status === 'pagou').length; return '<div class="card" style="margin:0"><div class="item-head"><h3>' + esc(o.name) + '</h3><span class="tag ' + (o.status === 'aberta' ? 'tag-real' : 'tag-sug') + '">' + stO[o.status] + '</span></div><p class="muted-xs">' + esc(o.type) + ' · pagamento: ' + esc(o.pay) + '</p><p>Preço: <strong>' + (o.price !== '' && o.price != null ? fmtBRL(o.price) : 'a definir') + '</strong> · Vagas: <strong>' + (o.slots !== '' && o.slots != null ? esc(o.slots) : 'a definir') + '</strong></p><p class="muted-xs">Pagamentos confirmados: ' + paid + (o.date ? ' · data ' + fmtDate(o.date) : '') + '</p><div class="item-actions">' + (o.link ? '<a class="btn btn-ghost btn-sm" href="' + esc(o.link) + '" target="_blank" rel="noopener">Abrir Pix / checkout</a>' : '<span class="tag tag-warn">link a definir</span>') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-offer="' + esc(o.id) + '">Editar</button></div></div>'; }).join('') : '<div class="empty">Nenhuma oferta cadastrada. Crie produto, mentoria ou encontro quando definir formato e preço.</div>';
}
function fillOfferSelect(value) { $('interestOffer').innerHTML = '<option value="">— a definir —</option>' + state.pnm.offers.map((o) => '<option value="' + esc(o.id) + '">' + esc(o.name) + '</option>').join(''); $('interestOffer').value = value || ''; }

/* Mercado digital */
const NEEDS = { checkout: 'Checkout', funil: 'Funil', site: 'Site', outro: 'Outro' };
const PARTNER = { nenhuma: 'Nenhuma por enquanto', indicacao: 'Pode indicar clientes', parceria: 'Parceria / indicação mútua', conteudo: 'Conteúdo ou palestra conjunta', andamento: 'Parceria em andamento' };
let digitalFilter = '';
function renderDigital() {
  const ds = state.digital; const t = todayISO();
  $('digitalKpis').innerHTML = [
    ['Clientes cadastrados', ds.length, ds.length ? 'inserido por você' : 'inserir dado'],
    ['Precisam de checkout', ds.filter((d) => (d.needs || []).includes('checkout')).length, 'venda online'],
    ['Precisam de funil ou site', ds.filter((d) => (d.needs || []).some((n) => n === 'funil' || n === 'site')).length, 'funil e/ou site'],
    ['Parcerias possíveis', ds.filter((d) => d.partner && d.partner !== 'nenhuma').length, 'indicação, parceria ou conteúdo']
  ].map((k) => '<div class="kpi" style="cursor:default"><span>' + k[0] + '</span><strong>' + esc(k[1]) + '</strong><small>' + esc(k[2]) + '</small></div>').join('');
  $('digitalFilters').innerHTML = [['', 'Todos'], ...Object.entries(NEEDS)].map((n) => '<button type="button" class="chip' + (digitalFilter === n[0] ? ' active' : '') + '" data-df="' + n[0] + '">' + esc(n[1]) + '</button>').join('');
  const list = ds.filter((d) => !digitalFilter || (d.needs || []).includes(digitalFilter));
  $('digitalList').innerHTML = list.length ? list.map((d) => { const due = d.follow && d.follow <= t; return '<div class="item' + (due ? ' alert warn' : '') + '"><div class="item-head"><h4>' + esc(d.name) + '</h4><span class="tag tag-user">' + esc(d.sells) + '</span></div><div class="themes" style="display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.35rem">' + ((d.needs || []).length ? d.needs.map((n) => '<span class="tag tag-sug">precisa: ' + NEEDS[n] + '</span>').join('') : '<span class="tag">necessidades a levantar</span>') + '</div><p>Parceria: ' + esc(PARTNER[d.partner] || '') + (d.follow ? ' · próximo contato ' + fmtDate(d.follow) + (due ? ' · pendente' : '') : '') + '</p>' + (d.notes ? '<p>' + esc(d.notes) + '</p>' : '') + '<div class="item-actions">' + (d.phone ? '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + waLink(d.phone, 'Olá! Aqui é o João Adolfo. Gostaria de conversar sobre ' + ((d.needs || []).map((n) => NEEDS[n].toLowerCase()).join(', ') || 'uma parceria') + ' para o seu negócio digital.') + '">WhatsApp</a>' : '') + '<button type="button" class="btn btn-ghost btn-sm" data-edit-digital="' + esc(d.id) + '">Editar</button></div></div>'; }).join('') : '<div class="empty">' + (ds.length ? 'Nenhum cliente neste filtro.' : 'Nenhum cliente cadastrado ainda.') + '</div>';
}

function bindV2() {
  $('addContactBtn').addEventListener('click', () => editContact(null));
  $('contactSearch').addEventListener('input', renderRede);
  $('contactForm').addEventListener('submit', (e) => {
    e.preventDefault(); const id = $('contactId').value; const name = $('contactName').value.trim(); if (!name) return;
    const ref = $('contactReferrer').value;
    const data = { name, company: $('contactCompany').value.trim(), phone: $('contactPhone').value.trim(), type: $('contactType').value, referrerId: ref === id ? '' : ref, last: $('contactLast').value, follow: $('contactFollow').value, interval: Number($('contactInterval').value) || 90, revenue: Number($('contactRevenue').value) || 0, notes: $('contactNotes').value.trim() };
    if (id) Object.assign(contactById(id), data); else state.contacts.push(Object.assign({ id: uid() }, data));
    save(); closeModals(); renderAll(); toast('Contato salvo.');
  });
  $('deleteContactBtn').addEventListener('click', () => { const id = $('contactId').value; if (id && confirm('Excluir este contato? As indicações ligadas a ele ficarão sem indicador.')) { state.contacts = state.contacts.filter((c) => c.id !== id); state.contacts.forEach((c) => { if (c.referrerId === id) c.referrerId = ''; }); state.leads.forEach((l) => { if (l.referrerId === id) { l.referrerId = ''; l.referrerName = ''; } }); save(); closeModals(); renderAll(); } });
  $('exportRedeBtn').addEventListener('click', () => { const edges = referralEdges(); csvDownload('rede-indicacoes-joao-adolfo.csv', [['Nome', 'Empresa', 'Tipo', 'Indicado por', 'WhatsApp', 'Último contato', 'Próximo retorno', 'Receita (R$)', 'Indicações feitas', 'Observações'], ...state.contacts.map((c) => { const r = c.referrerId ? contactById(c.referrerId) : null; return [c.name, c.company || '', CONTACT_TYPES[c.type] || '', r ? r.name : '', c.phone || '', c.last || '', c.follow || '', c.revenue || '', edges.filter((e) => e.from === c.id).length, c.notes || '']; })]); });

  $('pnmMembers').addEventListener('change', (e) => { state.pnm.members = e.target.value === '' ? null : Math.max(0, Number(e.target.value)); state.pnm.membersEdited = true; save(); renderPnm(); });
  $('addPnmPostBtn').addEventListener('click', () => { $('pnmPostId').value = ''; $('pnmPostName').value = ''; $('pnmPostDate').value = ''; $('deletePnmPostBtn').hidden = true; openModal('pnmPostModal'); });
  $('pnmPostForm').addEventListener('submit', (e) => { e.preventDefault(); const id = $('pnmPostId').value; const name = $('pnmPostName').value.trim(); if (!name) return; const data = { name, date: $('pnmPostDate').value, format: $('pnmPostFormat').value, goal: $('pnmPostGoal').value, status: $('pnmPostStatus').value }; if (id) Object.assign(state.pnm.posts.find((x) => x.id === id), data); else state.pnm.posts.push(Object.assign({ id: uid() }, data)); save(); closeModals(); renderPnm(); toast('Ação salva.'); });
  $('deletePnmPostBtn').addEventListener('click', () => { const id = $('pnmPostId').value; if (id && confirm('Excluir esta ação?')) { state.pnm.posts = state.pnm.posts.filter((x) => x.id !== id); save(); closeModals(); renderPnm(); } });
  $('addInterestBtn').addEventListener('click', () => { $('interestId').value = ''; $('interestName').value = ''; $('interestPhone').value = ''; $('interestDate').value = todayISO(); fillOfferSelect(''); $('interestStatus').value = 'interessado'; $('interestNotes').value = ''; $('deleteInterestBtn').hidden = true; openModal('interestModal'); });
  $('interestForm').addEventListener('submit', (e) => { e.preventDefault(); const id = $('interestId').value; const name = $('interestName').value.trim(); if (!name) return; const data = { name, phone: $('interestPhone').value.trim(), date: $('interestDate').value, offerId: $('interestOffer').value, status: $('interestStatus').value, notes: $('interestNotes').value.trim() }; if (id) Object.assign(state.pnm.interests.find((x) => x.id === id), data); else state.pnm.interests.unshift(Object.assign({ id: uid() }, data)); save(); closeModals(); renderPnm(); toast('Interessado salvo.'); });
  $('deleteInterestBtn').addEventListener('click', () => { const id = $('interestId').value; if (id && confirm('Excluir este interessado?')) { state.pnm.interests = state.pnm.interests.filter((x) => x.id !== id); save(); closeModals(); renderPnm(); } });
  $('addOfferBtn').addEventListener('click', () => { $('offerId').value = ''; ['offerName', 'offerPrice', 'offerSlots', 'offerLink', 'offerDate'].forEach((i) => { $(i).value = ''; }); $('offerStatus').value = 'rascunho'; $('deleteOfferBtn').hidden = true; openModal('offerModal'); });
  $('offerForm').addEventListener('submit', (e) => { e.preventDefault(); const id = $('offerId').value; const name = $('offerName').value.trim(); if (!name) return; const data = { name, type: $('offerType').value, price: $('offerPrice').value === '' ? '' : Number($('offerPrice').value), pay: $('offerPay').value, slots: $('offerSlots').value === '' ? '' : Number($('offerSlots').value), link: $('offerLink').value.trim(), date: $('offerDate').value, status: $('offerStatus').value }; if (id) Object.assign(state.pnm.offers.find((x) => x.id === id), data); else state.pnm.offers.push(Object.assign({ id: uid() }, data)); save(); closeModals(); renderPnm(); toast('Oferta salva.'); });
  $('deleteOfferBtn').addEventListener('click', () => { const id = $('offerId').value; if (id && confirm('Excluir esta oferta?')) { state.pnm.offers = state.pnm.offers.filter((x) => x.id !== id); save(); closeModals(); renderPnm(); } });

  $('addDigitalBtn').addEventListener('click', () => editDigital(null));
  $('digitalForm').addEventListener('submit', (e) => { e.preventDefault(); const id = $('digitalId').value; const name = $('digitalName').value.trim(); if (!name) return; const needs = ['checkout', 'funil', 'site', 'outro'].filter((n) => $('need' + n[0].toUpperCase() + n.slice(1)).checked); const data = { name, sells: $('digitalSells').value, phone: $('digitalPhone').value.trim(), needs, partner: $('digitalPartner').value, follow: $('digitalFollow').value, notes: $('digitalNotes').value.trim() }; if (id) Object.assign(state.digital.find((x) => x.id === id), data); else state.digital.push(Object.assign({ id: uid() }, data)); save(); closeModals(); renderDigital(); toast('Cliente salvo.'); });
  $('deleteDigitalBtn').addEventListener('click', () => { const id = $('digitalId').value; if (id && confirm('Excluir este cliente?')) { state.digital = state.digital.filter((x) => x.id !== id); save(); closeModals(); renderDigital(); } });

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.cf != null) { contactFilter = t.dataset.cf; renderRede(); }
    if (t.dataset.df != null) { digitalFilter = t.dataset.df; renderDigital(); }
    if (t.dataset.editContact) editContact(t.dataset.editContact);
    if (t.dataset.touchContact) { const c = contactById(t.dataset.touchContact); c.last = todayISO(); if (c.follow && c.follow <= todayISO()) c.follow = ''; save(); renderAll(); toast('Contato registrado hoje.'); }
    if (t.dataset.waContact) { const c = contactById(t.dataset.waContact); window.open(waLink(c.phone, 'Olá, ' + c.name + '! Aqui é o João Adolfo. Faz um tempo que não conversamos e lembrei de você. Como estão as coisas por aí?'), '_blank', 'noopener'); }
    if (t.dataset.toLead) { const c = contactById(t.dataset.toLead); showTab('funil'); editLead(null, { name: c.name, phone: c.phone, fonte: c.referrerId ? 'indicacao' : 'rede', referrerId: c.referrerId || '' }); }
    if (t.dataset.pnmDone) { state.pnm.posts.find((x) => x.id === t.dataset.pnmDone).status = 'publicada'; save(); renderPnm(); }
    if (t.dataset.editPnm) { const x = state.pnm.posts.find((y) => y.id === t.dataset.editPnm); $('pnmPostId').value = x.id; $('pnmPostName').value = x.name; $('pnmPostDate').value = x.date || ''; $('pnmPostFormat').value = x.format; $('pnmPostGoal').value = x.goal; $('pnmPostStatus').value = x.status; $('deletePnmPostBtn').hidden = false; openModal('pnmPostModal'); }
    if (t.dataset.intAdvance) { const i = state.pnm.interests.find((x) => x.id === t.dataset.intAdvance); const order = ['interessado', 'conversa', 'pagou']; const k = order.indexOf(i.status); if (k >= 0 && k < 2) i.status = order[k + 1]; save(); renderPnm(); }
    if (t.dataset.editInterest) { const i = state.pnm.interests.find((x) => x.id === t.dataset.editInterest); $('interestId').value = i.id; $('interestName').value = i.name; $('interestPhone').value = i.phone || ''; $('interestDate').value = i.date || ''; fillOfferSelect(i.offerId); $('interestStatus').value = i.status; $('interestNotes').value = i.notes || ''; $('deleteInterestBtn').hidden = false; openModal('interestModal'); }
    if (t.dataset.editOffer) { const o = state.pnm.offers.find((x) => x.id === t.dataset.editOffer); $('offerId').value = o.id; $('offerName').value = o.name; $('offerType').value = o.type; $('offerPrice').value = o.price === '' || o.price == null ? '' : o.price; $('offerPay').value = o.pay; $('offerSlots').value = o.slots === '' || o.slots == null ? '' : o.slots; $('offerLink').value = o.link || ''; $('offerDate').value = o.date || ''; $('offerStatus').value = o.status; $('deleteOfferBtn').hidden = false; openModal('offerModal'); }
    if (t.dataset.editDigital) editDigital(t.dataset.editDigital);
  });
}
function editDigital(id) {
  const d = id ? state.digital.find((x) => x.id === id) : null;
  $('digitalModalTitle').textContent = d ? 'Editar cliente' : 'Novo cliente';
  $('digitalId').value = d ? d.id : ''; $('digitalName').value = d ? d.name : ''; $('digitalSells').value = d ? d.sells : 'Curso online'; $('digitalPhone').value = d ? (d.phone || '') : '';
  ['checkout', 'funil', 'site', 'outro'].forEach((n) => { $('need' + n[0].toUpperCase() + n.slice(1)).checked = !!(d && (d.needs || []).includes(n)); });
  $('digitalPartner').value = d ? d.partner : 'nenhuma'; $('digitalFollow').value = d ? (d.follow || '') : ''; $('digitalNotes').value = d ? (d.notes || '') : '';
  $('deleteDigitalBtn').hidden = !d; openModal('digitalModal');
}

function init() {
  load();
  fillSelect($('mediaVehicle'), VEHICLES.map((v) => [v, v]));
  fillSelect($('leadOrigin'), Object.entries(ORIGINS)); fillSelect($('leadOriginF'), Object.entries(ORIGINS));
  fillSelect($('leadStage'), STAGES, true); fillSelect($('leadStageF'), STAGES);
  fillSelect($('postTheme'), Object.entries(THEMES));
  fillSelect($('revLine'), LINES);
  fillSelect($('leadFonte'), Object.entries(FONTES), true); fillSelect($('leadFonteF'), Object.entries(FONTES));
  bind();
  bindV2();
  let ok = false; try { ok = sessionStorage.getItem(AUTH_KEY) === '1'; } catch (_) {}
  if (ok) { unlock(); const h = (location.hash || '').slice(1); if (['rede', 'pnm', 'digital', 'hoje', 'midia', 'conteudo', 'funil', 'janelas', 'receita'].includes(h)) showTab(h); }
  else setTimeout(() => $('pinInput').focus(), 50);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
