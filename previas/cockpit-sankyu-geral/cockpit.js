/* Cockpit Geral Sankyu · Demonstração Propus · todos os dados são de exemplo */
(function () {
'use strict';
const PIN_SHA256 = '1e3bb1de36c7e402ff0e714e62833b5950e21b629703f6a057ebb298f1d54c3b';
const AUTH_KEY = 'sk_cockpit_auth_ok_v1';
const STORE_KEY = 'sk_cockpit_geral_state_v1';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '\x26amp;', '<': '\x26lt;', '>': '\x26gt;', '"': '\x26quot;', "'": '\x26#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fmtDate = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.split('-'); return d + '/' + m + '/' + y; };
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
const toMin = (hhmm) => { const [h, m] = String(hhmm || '00:00').split(':').map(Number); return h * 60 + m; };

/* ---------- Dados de exemplo ---------- */
const STATUS_FLOW = ['Aguardando', 'Na doca', 'Carregando', 'Conferência', 'Liberado'];
const CHECKS = {
  bobina: ['Etiqueta, número da bobina e ordem de embarque conferidos', 'Peso líquido e bruto conferidos com o documento', 'Inspeção visual: sem amassamento, telescopamento ou dano na borda', 'Berço, calços e distribuição de peso no veículo conferidos', 'Cintamento e amarração conferidos', 'Proteção contra umidade (lonamento) conferida', 'Avaria registrada com foto antes da liberação, se houver'],
  carga: ['Área de içamento isolada e sinalizada', 'Ninguém sob carga suspensa', 'Acessório de içamento (garra C / cinta) inspecionado', 'Capacidade do equipamento compatível com o peso', 'Comunicação combinada entre operador e sinaleiro', 'Rota livre de pessoas e obstáculos', 'EPI completo em uso'],
  emp: ['Freios e freio de estacionamento', 'Buzina e sinal sonoro de ré', 'Luzes e giroflex', 'Pneus e rodas', 'Garfos, torre e correntes sem trinca', 'Vazamentos visíveis', 'Cinto de segurança e extintor', 'Nível de carga da bateria ou combustível'],
  ponte: ['Botoeira e parada de emergência', 'Fins de curso de elevação e translação', 'Cabo de aço ou corrente sem dano aparente', 'Gancho, trava de segurança e moitão', 'Freios de elevação', 'Sinalização sonora', 'Área sob a ponte livre']
};
const DDS = [
  { t: 'Ninguém sob carga suspensa', d: 'Antes de içar, confirme que a área está isolada e que todos estão fora da linha da carga. Se alguém entrar, pare o movimento.' },
  { t: 'Apontar e falar (shisa koshō)', d: 'Aponte para o item, diga o nome em voz alta e confirme. Reduz falhas de conferência na liberação do caminhão.' },
  { t: 'Empilhadeira e pedestres', d: 'Respeite a distância de segurança, use a buzina nos cruzamentos e mantenha contato visual com o operador.' },
  { t: 'Amarração de bobinas', d: 'Confira berço, calços e cintas antes de liberar. Na dúvida sobre a integridade, bloqueie o embarque e chame a liderança.' },
  { t: 'Quase-acidente também é informação', d: 'Relatar um quase-acidente ajuda a corrigir a condição antes que vire acidente. O foco é a barreira, não o culpado.' },
  { t: 'Hidratação e pausas', d: 'Em dias quentes, beba água com regularidade e respeite as pausas. Cansaço aumenta o risco de erro.' }
];
function defaults() {
  const t = todayISO();
  return {
    trucks: [
      { id: 'c1', ordem: 'EX-1041', placa: 'EXP-1A01', transp: 'Transportadora Exemplo A', destino: 'Cliente exemplo 1', bobinas: 4, chegada: '06:40', doca: 'Doca 1', status: 'Liberado', turno: 'Dia', espera: 22 },
      { id: 'c2', ordem: 'EX-1042', placa: 'EXP-1A02', transp: 'Transportadora Exemplo B', destino: 'Cliente exemplo 2', bobinas: 3, chegada: '07:05', doca: 'Doca 2', status: 'Conferência', turno: 'Dia', espera: 48 },
      { id: 'c3', ordem: 'EX-1043', placa: 'EXP-1A03', transp: 'Transportadora Exemplo A', destino: 'Porto exemplo', bobinas: 5, chegada: '07:30', doca: 'Doca 3', status: 'Carregando', turno: 'Dia', espera: 35 },
      { id: 'c4', ordem: 'EX-1044', placa: 'EXP-1A04', transp: 'Transportadora Exemplo C', destino: 'Cliente exemplo 3', bobinas: 2, chegada: '08:10', doca: '—', status: 'Aguardando', turno: 'Dia', espera: 55 },
      { id: 'c5', ordem: 'EX-1045', placa: 'EXP-1A05', transp: 'Transportadora Exemplo B', destino: 'Cliente exemplo 4', bobinas: 4, chegada: '08:25', doca: 'Doca 4', status: 'Na doca', turno: 'Dia', espera: 18 },
      { id: 'c6', ordem: 'EX-1046', placa: 'EXP-1A06', transp: 'Transportadora Exemplo C', destino: 'Cliente exemplo 1', bobinas: 3, chegada: '09:00', doca: '—', status: 'Aguardando', turno: 'Dia', espera: 12 },
      { id: 'c7', ordem: 'EX-1047', placa: 'EXP-1A07', transp: 'Transportadora Exemplo A', destino: 'Porto exemplo', bobinas: 6, chegada: '19:20', doca: '—', status: 'Aguardando', turno: 'Noite', espera: 8 },
      { id: 'c8', ordem: 'EX-1048', placa: 'EXP-1A08', transp: 'Transportadora Exemplo B', destino: 'Cliente exemplo 2', bobinas: 3, chegada: '20:10', doca: '—', status: 'Aguardando', turno: 'Noite', espera: 5 }
    ],
    hourly: [2, 3, 4, 3, 2, 4, 3, 2, 1],
    checks: { bobina: [], carga: [], emp: [], ponte: [] },
    handovers: [
      { id: 'h1', data: addDays(t, -1), turno: 'Noite', resp: 'Líder exemplo (noite)', cargas: 14, bobinas: 'Pátio organizado; 1 bobina segregada para reinspeção.', pend: 'Documento do caminhão EX-1047 pendente de conferência.', seg: 'Sem ocorrência', equip: 'Todos disponíveis', prio: 'Conferir EX-1047 logo na abertura.', status: 'Resolvido' },
      { id: 'h2', data: addDays(t, -1), turno: 'Dia', resp: 'Líder exemplo (dia)', cargas: 19, bobinas: 'Recebidas 22 bobinas; 2 aguardando etiqueta.', pend: 'Etiquetas de 2 bobinas; chamado da ponte PR-02 aberto.', seg: 'Quase-acidente registrado', equip: 'Equipamento com restrição', prio: 'Acompanhar restrição da PR-02 com a manutenção.', status: 'Parcialmente resolvido' },
      { id: 'h3', data: addDays(t, -2), turno: 'Noite', resp: 'Líder exemplo (noite)', cargas: 12, bobinas: 'Sem pendências de pátio.', pend: 'Nenhuma.', seg: 'Sem ocorrência', equip: 'Todos disponíveis', prio: 'Manter ritmo de carregamento.', status: 'Resolvido' }
    ],
    nearMiss: [
      { id: 'n1', data: addDays(t, -1), local: 'Doca 2', grav: 'Alta', desc: 'Pedestre cruzou a rota da empilhadeira durante manobra de ré.', barreira: 'Faixa de pedestres e espelho no cruzamento', status: 'Em tratamento' },
      { id: 'n2', data: addDays(t, -3), local: 'Pátio de bobinas', grav: 'Média', desc: 'Cinta de amarração com desgaste percebido antes do uso.', barreira: 'Inspeção visual das cintas no início do turno', status: 'Tratado' },
      { id: 'n3', data: addDays(t, -5), local: 'Doca 4', grav: 'Baixa', desc: 'Piso molhado próximo à área de conferência.', barreira: 'Sinalização e secagem imediata', status: 'Tratado' }
    ],
    diasSemAcidente: 126,
    ddsIdx: 0,
    matriz: [
      { p: 'Perfil 01', f: 'Expedidor', emp: 3, ponte: 2, amar: 3, integ: 4, venc: addDays(t, 210) },
      { p: 'Perfil 02', f: 'Operador de empilhadeira', emp: 4, ponte: 1, amar: 3, integ: 4, venc: addDays(t, 45) },
      { p: 'Perfil 03', f: 'Operador de ponte rolante', emp: 2, ponte: 3, amar: 2, integ: 4, venc: addDays(t, 120) },
      { p: 'Perfil 04', f: 'Expedidor', emp: 1, ponte: 0, amar: 2, integ: 3, venc: addDays(t, 300) },
      { p: 'Perfil 05', f: 'Conferente', emp: 2, ponte: 1, amar: 3, integ: 4, venc: addDays(t, 25) },
      { p: 'Perfil 06', f: 'Operador de empilhadeira', emp: 3, ponte: 2, amar: 2, integ: 4, venc: addDays(t, 80) },
      { p: 'Perfil 07', f: 'Apoio de expedição', emp: 0, ponte: 0, amar: 1, integ: 2, venc: addDays(t, 365) }
    ],
    onboarding: [
      { etapa: 'Integração de segurança', ok: true }, { etapa: 'Apresentação da área e liderança', ok: true },
      { etapa: 'Treinamento de expedição de bobinas', ok: true }, { etapa: 'Acompanhamento com profissional experiente', ok: false },
      { etapa: 'Avaliação prática', ok: false }, { etapa: 'Feedback de 30 dias', ok: false }
    ],
    ausencias: [
      { p: 'Perfil 04', tipo: 'Treinamento externo', quando: 'Hoje' },
      { p: 'Perfil 06', tipo: 'Folga compensatória', quando: 'Amanhã' }
    ],
    clima: [{ l: 'Segurança', v: 86 }, { l: 'Comunicação', v: 74 }, { l: 'Reconhecimento', v: 69 }, { l: 'Trabalho em equipe', v: 88 }],
    feedback: ['“A passagem de turno poderia ser mais padronizada.” (exemplo)', '“O DDS ajuda quando traz casos da própria área.” (exemplo)'],
    trilhas: [
      { nome: 'Integração e cultura de segurança', passos: ['Regras de ouro', 'EPI', 'Rotas e áreas restritas'], prog: 100 },
      { nome: 'Expedição de bobinas', passos: ['Identificação e etiqueta', 'Içamento', 'Acondicionamento e amarração', 'Liberação'], prog: 75 },
      { nome: 'Empilhadeira (NR-11)', passos: ['Inspeção diária', 'Operação segura', 'Convivência com pedestres'], prog: 66 },
      { nome: 'Ponte rolante e içamento', passos: ['Inspeção pré-uso', 'Sinais', 'Acessórios'], prog: 40 },
      { nome: 'Kaizen e 5S', passos: ['Enxergar desperdícios', 'Registrar melhoria', 'Padronizar'], prog: 50 }
    ],
    ocorrencias: [
      { id: 'o1', titulo: 'Espera acima de 45 min na fila da doca 2', area: 'Expedição', nivel: '2 · Atenção', status: 'Em análise', pq: ['Por que a espera passou de 45 min? Porque a doca 2 ficou ocupada por conferência longa.', 'Por que a conferência foi longa? Porque duas bobinas estavam sem etiqueta legível.', 'Por que as etiquetas estavam ilegíveis? Porque foram danificadas na movimentação.', 'Por que foram danificadas? Porque a proteção da etiqueta não foi aplicada.', 'Por que não foi aplicada? Porque o passo não estava no checklist de origem.'] },
      { id: 'o2', titulo: 'Pedestre na rota da empilhadeira (quase-acidente)', area: 'Segurança', nivel: '2 · Atenção', status: 'Em execução', pq: ['Por que o pedestre cruzou a rota? Porque não havia faixa definida naquele ponto.', 'Por que não havia faixa? Porque o fluxo mudou com a nova posição de estoque.', 'Por que o fluxo mudou sem revisão? Porque a mudança não passou por avaliação de risco.', 'Por que não passou? Porque não havia rotina de controle de mudanças para layout.', 'Por que não havia? Porque o procedimento não previa mudanças temporárias.'] },
      { id: 'o3', titulo: 'Ponte PR-02 com ruído no carro de translação', area: 'Manutenção', nivel: '1 · Observação', status: 'Não iniciado', pq: ['Por que há ruído? Possível desgaste em roda ou trilho (hipótese).', 'Por que haveria desgaste? A verificar em inspeção.', '', '', ''] }
    ],
    acoes: [
      { id: 'a1', acao: 'Incluir proteção de etiqueta no checklist de origem', motivo: 'Etiquetas ilegíveis', resp: 'Qualidade (exemplo)', prazo: addDays(t, 7), ind: 'Etiquetas legíveis na chegada', status: 'em execução' },
      { id: 'a2', acao: 'Demarcar faixa de pedestres no cruzamento da doca 2', motivo: 'Quase-acidente', resp: 'Segurança (exemplo)', prazo: addDays(t, 3), ind: 'Cruzamentos sinalizados', status: 'autorizado' },
      { id: 'a3', acao: 'Criar rotina de controle de mudanças de layout', motivo: 'Mudança sem avaliação de risco', resp: 'Liderança (exemplo)', prazo: addDays(t, 20), ind: 'Mudanças registradas', status: 'em análise' },
      { id: 'a4', acao: 'Padronizar passagem de turno digital', motivo: 'Feedback de clima', resp: 'Expedição (exemplo)', prazo: addDays(t, -1), ind: 'Passagens completas por turno', status: 'concluído' },
      { id: 'a5', acao: 'Inspeção das cintas no início do turno', motivo: 'Cinta desgastada', resp: 'Expedição (exemplo)', prazo: addDays(t, -6), ind: 'Turnos com inspeção registrada', status: 'validado' }
    ],
    equip: [
      { id: 'e1', nome: 'Ponte rolante PR-01', tipo: 'Ponte rolante', status: 'Disponível', ult: addDays(t, -12), prox: addDays(t, 18), obs: 'Sem restrições.' },
      { id: 'e2', nome: 'Ponte rolante PR-02', tipo: 'Ponte rolante', status: 'Com restrição', ult: addDays(t, -20), prox: addDays(t, 2), obs: 'Ruído no carro de translação; inspeção antecipada.' },
      { id: 'e3', nome: 'Empilhadeira EMP-01', tipo: 'Empilhadeira', status: 'Disponível', ult: addDays(t, -5), prox: addDays(t, 25), obs: 'Checklist diário em dia.' },
      { id: 'e4', nome: 'Empilhadeira EMP-02', tipo: 'Empilhadeira', status: 'Em manutenção', ult: addDays(t, -1), prox: addDays(t, 1), obs: 'Troca de pneus.' },
      { id: 'e5', nome: 'Garra C GC-01', tipo: 'Acessório de içamento', status: 'Disponível', ult: addDays(t, -30), prox: addDays(t, 60), obs: 'Inspeção periódica.' },
      { id: 'e6', nome: 'Garra C GC-02', tipo: 'Acessório de içamento', status: 'Disponível', ult: addDays(t, -28), prox: addDays(t, 5), obs: 'Inspeção próxima.' }
    ],
    chamados: [
      { eq: 'Ponte rolante PR-02', desc: 'Ruído no carro de translação', prio: 'Média', status: 'Aberto' },
      { eq: 'Empilhadeira EMP-02', desc: 'Troca de pneus', prio: 'Baixa', status: 'Em execução' },
      { eq: 'Doca 3', desc: 'Niveladora com ajuste pendente', prio: 'Média', status: 'Aberto' }
    ]
  };
}
const STATUS_ACAO = ['não iniciado', 'em análise', 'autorizado', 'em execução', 'bloqueado', 'concluído', 'validado', 'cancelado'];
const GLOSS = [
  ['Segurança', '安全', 'anzen', 'Segurança'], ['Confirmação', '確認', 'kakunin', 'Rotina'], ['Apontar e falar', '指差呼称', 'shisa koshō', 'Segurança'],
  ['Relatar', '報告', 'hōkoku', 'Comunicação'], ['Comunicar', '連絡', 'renraku', 'Comunicação'], ['Consultar', '相談', 'sōdan', 'Comunicação'],
  ['Melhoria contínua', '改善', 'kaizen', 'Qualidade'], ['Quase-acidente', 'ヒヤリハット', 'hiyari hatto', 'Segurança'], ['Predição de perigo', '危険予知', 'kiken yochi', 'Segurança'],
  ['5S (organização)', '5S', 'go esu', 'Qualidade'], ['Bobina', 'コイル', 'koiru', 'Operação'], ['Empilhadeira', 'フォークリフト', 'fōkurifuto', 'Operação'],
  ['Ponte rolante', '天井クレーン', 'tenjō kurēn', 'Operação'], ['Caminhão', 'トラック', 'torakku', 'Operação'], ['Carregamento', '積み込み', 'tsumikomi', 'Operação'],
  ['Expedição / envio', '出荷', 'shukka', 'Operação'], ['Inspeção', '点検', 'tenken', 'Manutenção'], ['Capacete', 'ヘルメット', 'herumetto', 'Segurança'],
  ['Perigo', '危険', 'kiken', 'Segurança'], ['Obrigado pelo trabalho', 'お疲れ様です', 'otsukaresama desu', 'Comunicação'], ['Bom dia', 'おはようございます', 'ohayō gozaimasu', 'Comunicação'],
  ['Turno', 'シフト', 'shifuto', 'Rotina'], ['Pare', '止まれ', 'tomare', 'Segurança'], ['Cuidado', '注意', 'chūi', 'Segurança']
];
const BILINGUE = [
  { n: 'DDS · carga suspensa', pt: 'Atenção: ninguém deve permanecer sob carga suspensa. Antes de içar, confirme que a área está isolada.', jp: '注意：吊り荷の下に入らないでください。吊り上げる前に、作業エリアが立入禁止になっているか確認してください。', ro: 'Chūi: tsurini no shita ni hairanaide kudasai. Tsuriageru mae ni, sagyō eria ga tachiiri kinshi ni natte iru ka kakunin shite kudasai.' },
  { n: 'Uso de EPI', pt: 'Uso obrigatório de capacete, colete refletivo e calçado de segurança na área de expedição.', jp: '出荷エリアでは、ヘルメット、反射ベスト、安全靴の着用が義務です。', ro: 'Shukka eria de wa, herumetto, hansha besuto, anzengutsu no chakuyō ga gimu desu.' },
  { n: 'Passagem de turno', pt: 'Na passagem de turno, registre pendências, ocorrências e prioridades para a próxima equipe.', jp: 'シフト交代時には、次のチームのために、未完了事項、発生事項、優先事項を記録してください。', ro: 'Shifuto kōtai-ji ni wa, tsugi no chīmu no tame ni, mikanryō jikō, hassei jikō, yūsen jikō o kiroku shite kudasai.' },
  { n: 'Quase-acidente', pt: 'Se perceber uma situação de quase-acidente, pare com segurança e comunique a liderança.', jp: 'ヒヤリハットに気づいたら、安全に作業を止めて、リーダーに連絡してください。', ro: 'Hiyari hatto ni kizuitara, anzen ni sagyō o tomete, rīdā ni renraku shite kudasai.' },
  { n: 'Agradecimento', pt: 'Obrigado pelo trabalho de hoje. Bom descanso e até o próximo turno.', jp: '本日もお疲れ様でした。ゆっくり休んで、次のシフトでお会いしましょう。', ro: 'Honjitsu mo otsukaresama deshita. Yukkuri yasunde, tsugi no shifuto de oai shimashō.' }
];
const QUIZ = [
  { q: 'O que fazer se alguém entrar na área sob uma carga suspensa?', o: ['Continuar devagar', 'Parar o movimento e aguardar a área ficar livre', 'Buzinar e seguir'], a: 1, e: 'A carga suspensa nunca deve passar sobre pessoas. Pare e só retome com a área livre.' },
  { q: 'Qual é o foco ao analisar um quase-acidente?', o: ['Encontrar o culpado', 'Entender a causa e reforçar a barreira de proteção', 'Arquivar sem registro'], a: 1, e: 'A análise busca causas sistêmicas e barreiras, nunca culpados.' },
  { q: 'Antes de liberar o caminhão com bobinas, o que conferir?', o: ['Somente a placa', 'Etiqueta, amarração, calços e proteção contra umidade', 'Apenas o horário'], a: 1, e: 'Rastreabilidade, acondicionamento e proteção fazem parte da liberação segura.' }
];

/* ---------- Estado ---------- */
let state = defaults();
function load() { try { const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (s && typeof s === 'object' && Array.isArray(s.trucks)) state = Object.assign(defaults(), s); } catch (_) { state = defaults(); } }
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) { toast('Não foi possível salvar neste navegador.'); } }
let toastT;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }

/* ---------- Acesso ---------- */
async function sha256Hex(str) { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)); return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
function unlock() { $('authGate').hidden = true; $('appShell').hidden = false; renderAll(); }
function lock() { try { sessionStorage.removeItem(AUTH_KEY); } catch (_) {} location.reload(); }

/* ---------- Abas ---------- */
const TABS = ['geral', 'expedicao', 'turno', 'seguranca', 'rh', 'treinamento', 'kaizen', 'manutencao', 'comunicacao', 'relatorios'];
function showTab(tab) {
  if (!TABS.includes(tab)) tab = 'geral';
  document.querySelectorAll('.tab').forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  TABS.forEach((t) => { $('panel-' + t).hidden = t !== tab; });
  try { history.replaceState(null, '', '#' + tab); } catch (_) {}
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/* ---------- Turno e escala ---------- */
const CICLO = ['dia', 'dia', 'noite', 'noite', 'folga', 'folga', 'folga', 'folga'];
const CICLO_LBL = { dia: 'Dia', noite: 'Noite', folga: 'Folga' };
function cicloIdx(offset) { const base = '2027-01-03'; const d = daysBetween(base, todayISO()) + (offset || 0); return ((d % 8) + 8) % 8; }
function turnoAtual() { const h = new Date().getHours(); const c = CICLO[cicloIdx(0)]; return { ciclo: c, hora: h < 7 || h >= 19 ? 'Noite' : 'Dia' }; }

/* ---------- Render ---------- */
/* kpi() redefinida no bloco Kaizen visual abaixo */
function tagStatus(s) { const m = { 'Liberado': 'ok', 'Tratado': 'ok', 'Disponível': 'ok', 'validado': 'ok', 'Carregando': 'info', 'Na doca': 'info', 'Conferência': 'warn', 'Aguardando': 'warn', 'Em tratamento': 'warn', 'Com restrição': 'warn', 'Em manutenção': 'bad', 'Parado': 'bad' }; return '<span class="tag ' + (m[s] || '') + '">' + esc(s) + '</span>'; }

function renderGeral() {
  const ta = turnoAtual();
  $('shiftNow').textContent = 'Turma A hoje: ' + CICLO_LBL[ta.ciclo] + ' · agora é período ' + ta.hora.toLowerCase();
  const d = new Date(); $('todayLabel').textContent = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + ' · demonstração';
  const tr = state.trucks, lib = tr.filter((x) => x.status === 'Liberado').length, atras = tr.filter((x) => x.espera > 45 && x.status !== 'Liberado').length;
  const fila = tr.filter((x) => x.status === 'Aguardando').length;
  const cargaMedia = Math.round(tr.filter((x) => x.status === 'Liberado' || x.status === 'Conferência').reduce((a, x) => a + x.espera, 0) / Math.max(1, tr.filter((x) => x.status === 'Liberado' || x.status === 'Conferência').length));
  $('kpiGeral').innerHTML = kpi('Cargas liberadas hoje', lib + ' de ' + tr.length, 'dados de exemplo', 'ok') + kpi('Caminhões na fila', fila, 'dados de exemplo', fila > 2 ? 'warn' : '') + kpi('Espera média (liberados)', cargaMedia + ' min', 'dados de exemplo') + kpi('Atrasos em aberto (>45 min)', atras, 'dados de exemplo', atras ? 'bad' : 'ok') + kpi('Dias sem acidente', state.diasSemAcidente, 'contador de exemplo', 'ok') + kpi('Quase-acidentes em tratamento', state.nearMiss.filter((n) => n.status !== 'Tratado').length, 'dados de exemplo', 'warn') + kpi('Ações Kaizen abertas', state.acoes.filter((a) => !['concluído', 'validado', 'cancelado'].includes(a.status)).length, 'dados de exemplo') + kpi('Equipamentos com restrição', state.equip.filter((e) => e.status !== 'Disponível').length, 'dados de exemplo', 'warn');
  $('priorities').innerHTML = [
    ['alta', 'Liberar doca 2', 'Caminhão EX-1042 em conferência com espera de 48 min.'],
    ['media', 'Acompanhar ponte PR-02', 'Ruído no carro de translação; inspeção antecipada.'],
    ['media', 'Tratar quase-acidente da doca 2', 'Pedestre na rota da empilhadeira.'],
    ['baixa', 'Vencimentos de qualificação', state.matriz.filter((m) => daysBetween(todayISO(), m.venc) <= 60).length + ' perfis de exemplo com vencimento em até 60 dias.']
  ].map((p) => '<li class="item"><span class="sev ' + p[0] + '" aria-hidden="true"></span><div class="grow"><strong>' + esc(p[1]) + '</strong><small>' + esc(p[2]) + '</small></div></li>').join('');
  renderAlerts();
  const mx = Math.max.apply(null, state.hourly);
  $('hourlyBars').innerHTML = state.hourly.map((v, i) => '<div class="bar-row"><span>' + pad(7 + i) + 'h</span><span class="track"><span style="width:' + Math.round(v / mx * 100) + '%"></span></span><span class="v">' + v + '</span></div>').join('');
  $('ovSeg').textContent = state.diasSemAcidente + ' dias sem acidente (exemplo) · ' + state.nearMiss.length + ' quase-acidentes registrados · DDS: ' + DDS[state.ddsIdx].t + '.';
  $('ovRh').textContent = state.matriz.length + ' perfis de exemplo na matriz · ' + state.matriz.filter((m) => daysBetween(todayISO(), m.venc) <= 60).length + ' vencimentos em até 60 dias · ' + state.ausencias.length + ' ausências.';
  $('ovKz').textContent = state.ocorrencias.length + ' ocorrências · ' + state.acoes.filter((a) => a.status === 'validado').length + ' ação validada · ' + state.acoes.filter((a) => daysBetween(todayISO(), a.prazo) < 0 && !['concluído', 'validado', 'cancelado'].includes(a.status)).length + ' ação com prazo vencido.';
}
let alertArea = '';
function alertsData() {
  const a = [];
  state.trucks.filter((x) => x.espera > 45 && x.status !== 'Liberado').forEach((x) => a.push({ area: 'Expedição', sev: 'alta', t: x.ordem + ' com espera de ' + x.espera + ' min', d: x.status + ' · ' + x.transp, tab: 'expedicao' }));
  state.nearMiss.filter((n) => n.status !== 'Tratado').forEach((n) => a.push({ area: 'Segurança', sev: n.grav === 'Alta' ? 'alta' : 'media', t: 'Quase-acidente em ' + n.local, d: n.desc, tab: 'seguranca' }));
  state.equip.filter((e) => e.status !== 'Disponível').forEach((e) => a.push({ area: 'Manutenção', sev: 'media', t: e.nome + ' · ' + e.status, d: e.obs, tab: 'manutencao' }));
  state.matriz.filter((m) => daysBetween(todayISO(), m.venc) <= 60).forEach((m) => a.push({ area: 'RH', sev: 'media', t: m.p + ' · qualificação vence em ' + daysBetween(todayISO(), m.venc) + ' dias', d: m.f + ' · vencimento ' + fmtDate(m.venc), tab: 'rh' }));
  state.acoes.filter((x) => daysBetween(todayISO(), x.prazo) < 0 && !['concluído', 'validado', 'cancelado'].includes(x.status)).forEach((x) => a.push({ area: 'Kaizen', sev: 'alta', t: 'Ação com prazo vencido', d: x.acao, tab: 'kaizen' }));
  return a;
}
function renderAlerts() {
  const all = alertsData(); const areas = ['', 'Expedição', 'Segurança', 'Manutenção', 'RH', 'Kaizen'];
  $('alertFilter').innerHTML = areas.map((x) => '<button type="button" class="chip" data-alert="' + x + '" aria-pressed="' + (alertArea === x) + '">' + (x || 'Todos') + ' (' + (x ? all.filter((a) => a.area === x).length : all.length) + ')</button>').join('');
  const list = all.filter((a) => !alertArea || a.area === alertArea);
  $('alertList').innerHTML = list.length ? list.map((a) => '<li class="item"><span class="sev ' + a.sev + '" aria-hidden="true"></span><div class="grow"><strong>' + esc(a.t) + '</strong><small>' + esc(a.area) + ' · ' + esc(a.d) + '</small></div><button type="button" class="btn btn-sm" data-goto="' + a.tab + '">Ver</button></li>').join('') : '<li class="item"><div class="grow"><small>Nenhum alerta nesta área.</small></div></li>';
  const seg = all.filter((a) => a.area === 'Segurança').length; $('navSeg').hidden = !seg; $('navSeg').textContent = seg;
}

/* Expedição */
function renderExp() {
  const tr = state.trucks;
  const docks = ['Doca 1', 'Doca 2', 'Doca 3', 'Doca 4'].map((d) => ({ d, t: tr.find((x) => x.doca === d && x.status !== 'Liberado') }));
  const ocup = docks.filter((x) => x.t).length;
  const lib = tr.filter((x) => x.status === 'Liberado');
  $('kpiExp').innerHTML = kpi('Cargas do dia', tr.length, 'dados de exemplo') + kpi('Liberadas', lib.length, 'dados de exemplo', 'ok') + kpi('Docas ocupadas', ocup + ' de 4', 'dados de exemplo', ocup === 4 ? 'warn' : '') + kpi('Bobinas previstas', tr.reduce((a, x) => a + Number(x.bobinas || 0), 0), 'dados de exemplo');
  $('docks').innerHTML = docks.map((x) => '<div class="dock ' + (x.t ? 'busy' : 'free') + '"><span class="nm">' + x.d + '</span>' + (x.t ? '<span>' + esc(x.t.ordem) + ' · ' + esc(x.t.placa) + '</span><small>' + esc(x.t.status) + ' · ' + x.t.bobinas + ' bobinas</small><small>espera ' + x.t.espera + ' min</small>' : '<span class="tag ok">Livre</span><small>pronta para receber</small>') + '</div>').join('');
  const q = tr.filter((x) => x.status === 'Aguardando').sort((a, b) => toMin(a.chegada) - toMin(b.chegada));
  $('queueStrip').innerHTML = q.length ? q.map((x, i) => '<div class="qtruck ' + (x.espera > 45 ? 'late' : '') + '"><svg viewBox="0 0 180 76" aria-hidden="true"><use href="#truckG"/></svg><strong>' + (i + 1) + 'º · ' + esc(x.ordem) + '</strong><br>' + esc(x.chegada) + ' · ' + x.bobinas + ' bob.<br><span class="muted-xs">espera ' + x.espera + ' min</span></div>').join('') : '<p class="muted-xs">Nenhum caminhão aguardando.</p>';
  const s = ($('expSearch').value || '').toLowerCase(), st = $('expStatus').value, tu = $('expTurno').value;
  const rows = tr.filter((x) => (!s || (x.placa + ' ' + x.transp + ' ' + x.destino + ' ' + x.ordem).toLowerCase().includes(s)) && (!st || x.status === st) && (!tu || x.turno === tu));
  $('truckTable').querySelector('tbody').innerHTML = rows.map((x) => { const i = STATUS_FLOW.indexOf(x.status); const nx = STATUS_FLOW[i + 1]; return '<tr><td data-l="Ordem">' + esc(x.ordem) + '</td><td data-l="Caminhão">' + esc(x.placa) + '</td><td data-l="Transportadora">' + esc(x.transp) + '</td><td data-l="Destino">' + esc(x.destino) + '</td><td data-l="Bobinas" class="num">' + esc(x.bobinas) + '</td><td data-l="Chegada">' + esc(x.chegada) + '</td><td data-l="Doca">' + esc(x.doca) + '</td><td data-l="Status">' + tagStatus(x.status) + '</td><td data-l="Espera" class="num">' + x.espera + ' min</td><td data-l="Ação">' + (nx ? '<button type="button" class="btn btn-sm" data-adv="' + x.id + '">→ ' + nx + '</button>' : '<span class="muted-xs">concluído</span>') + '</td></tr>'; }).join('') || '<tr><td colspan="10" class="muted">Nenhum caminhão encontrado com esses filtros.</td></tr>';
  $('expCount').textContent = rows.length + ' de ' + tr.length + ' cargas exibidas · dados de exemplo.';
  renderCheck('bobina', 'chkBobina');
  renderSim();
}
function advance(id) {
  const x = state.trucks.find((t) => t.id === id); if (!x) return;
  const nx = STATUS_FLOW[STATUS_FLOW.indexOf(x.status) + 1]; if (!nx) return;
  if (nx === 'Na doca') { const livre = ['Doca 1', 'Doca 2', 'Doca 3', 'Doca 4'].find((d) => !state.trucks.some((t) => t.doca === d && t.status !== 'Liberado')); if (!livre) { toast('Todas as docas estão ocupadas (exemplo).'); return; } x.doca = livre; }
  if (nx === 'Liberado') x.doca = x.doca === '—' ? '—' : x.doca;
  x.status = nx; save(); renderExp(); renderGeral(); toast(x.ordem + ' agora está: ' + nx + '.');
}

/* Checklists */
function renderCheck(key, el) {
  const arr = state.checks[key] || [];
  $(el).innerHTML = CHECKS[key].map((c, i) => '<div class="check ' + (arr[i] ? 'done' : '') + '"><input type="checkbox" id="' + key + i + '" data-chk="' + key + '" data-i="' + i + '"' + (arr[i] ? ' checked' : '') + '><label for="' + key + i + '">' + esc(c) + '</label></div>').join('');
  const n = CHECKS[key].filter((_, i) => arr[i]).length, tot = CHECKS[key].length;
  $(el + 'Bar').style.width = Math.round(n / tot * 100) + '%';
  $(el + 'Txt').textContent = n + ' de ' + tot + ' itens conferidos' + (n === tot ? ' · checklist completo (exemplo)' : '') + '.';
}

/* Simulação */
function renderSim() {
  const arr = +$('simArr').value, dk = +$('simDocks').value, ld = +$('simLoad').value, hrs = +$('simHours').value;
  $('simArrV').textContent = arr; $('simDocksV').textContent = dk; $('simLoadV').textContent = ld;
  const step = 10, steps = hrs * 60 / step, cap = dk * step / ld;
  let queue = 0, served = 0, waitSum = 0, maxQ = 0; const series = [];
  for (let i = 0; i < steps; i++) {
    queue += arr * step / 60;
    const done = Math.min(queue, cap); queue -= done; served += done; waitSum += queue * step;
    maxQ = Math.max(maxQ, queue); series.push(queue);
  }
  const avgWait = served > 0 ? waitSum / served : 0;
  const util = Math.min(1, arr / (dk * 60 / ld));
  $('simOut').innerHTML = kpi('Espera média estimada', Math.round(avgWait) + ' min', 'estimativa ilustrativa', avgWait > 45 ? 'bad' : avgWait > 25 ? 'warn' : 'ok') + kpi('Fila máxima estimada', Math.ceil(maxQ) + ' cam.', 'estimativa ilustrativa') + kpi('Uso das docas', Math.round(util * 100) + '%', 'estimativa ilustrativa', util > 0.9 ? 'bad' : '');
  const W = 520, H = 200, pl = 36, pb = 26, maxY = Math.max(2, Math.ceil(maxQ));
  const X = (i) => pl + i / Math.max(1, series.length - 1) * (W - pl - 10), Y = (v) => 10 + (1 - v / maxY) * (H - pb - 10);
  let path = series.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
  let grid = ''; for (let g = 0; g <= maxY; g += Math.max(1, Math.round(maxY / 4))) grid += '<line x1="' + pl + '" x2="' + (W - 10) + '" y1="' + Y(g) + '" y2="' + Y(g) + '" stroke="rgba(226,236,242,.10)"/><text x="6" y="' + (Y(g) + 4) + '" fill="#b3c2cc" font-size="11">' + g + '</text>';
  let xl = ''; for (let h = 0; h <= hrs; h += Math.max(1, Math.round(hrs / 4))) { const x = X(h * 60 / step); xl += '<text x="' + x + '" y="' + (H - 8) + '" fill="#b3c2cc" font-size="11" text-anchor="middle">' + h + 'h</text>'; }
  $('simChart').innerHTML = grid + xl + '<path d="' + path + ' L' + X(series.length - 1) + ' ' + Y(0) + ' L' + X(0) + ' ' + Y(0) + ' Z" fill="rgba(227,178,92,.14)"/><path d="' + path + '" fill="none" stroke="#f2cb82" stroke-width="2.5"/>';
  $('simAdvice').textContent = util >= 1 ? 'Neste cenário de exemplo, as chegadas superam a capacidade das docas e a fila tende a crescer. Vale avaliar mais uma doca, reduzir o tempo de carregamento ou distribuir os horários de chegada.' : util > 0.85 ? 'Cenário de exemplo próximo do limite: pequenas variações no tempo de carregamento podem aumentar a fila.' : 'Cenário de exemplo com folga: a fila tende a se manter estável.';
}

/* Passagem de turno */
function hoText(h) { return 'PASSAGEM DE TURNO (dados de exemplo)\nData: ' + fmtDate(h.data) + ' · Turno que sai: ' + h.turno + '\nResponsável: ' + (h.resp || 'não informado') + '\nCargas concluídas: ' + h.cargas + '\nBobinas e pátio: ' + (h.bobinas || '—') + '\nPendências: ' + (h.pend || '—') + '\nSegurança: ' + h.seg + '\nEquipamentos: ' + h.equip + '\nPrioridades: ' + (h.prio || '—'); }
function renderTurno() {
  const f = $('hoFilter').value;
  const list = state.handovers.filter((h) => !f || h.turno === f);
  $('hoList').innerHTML = list.map((h) => '<li class="item"><div class="grow"><strong>' + fmtDate(h.data) + ' · turno ' + esc(h.turno) + ' · ' + esc(h.resp || '') + '</strong><small>Cargas: ' + esc(h.cargas) + ' · Segurança: ' + esc(h.seg) + ' · Equipamentos: ' + esc(h.equip) + '</small><small>Pendências: ' + esc(h.pend || '—') + '</small><small>Prioridades: ' + esc(h.prio || '—') + '</small></div>' + tagStatus(h.status === 'Resolvido' ? 'Tratado' : h.status) + '</li>').join('') || '<li class="item"><small>Nenhuma passagem registrada.</small></li>';
  previewHo();
}
function previewHo() { const fd = new FormData($('handoverForm')); const h = Object.fromEntries(fd.entries()); $('hoPreview').innerHTML = '<pre style="white-space:pre-wrap;font:inherit;margin:0">' + esc(hoText(h)) + '</pre>'; }

/* Segurança */
let nmF = '';
function renderSeg() {
  const trat = state.nearMiss.filter((n) => n.status === 'Tratado').length;
  $('kpiSeg').innerHTML = kpi('Dias sem acidente', state.diasSemAcidente, 'contador de exemplo', 'ok') + kpi('Quase-acidentes', state.nearMiss.length, 'dados de exemplo') + kpi('Tratados', trat + ' de ' + state.nearMiss.length, 'dados de exemplo', 'ok') + kpi('DDS do dia', DDS[state.ddsIdx].t, 'tema de exemplo');
  renderCheck('carga', 'chkCarga'); renderCheck('emp', 'chkEmp');
  const opts = ['', 'Alta', 'Média', 'Baixa'];
  $('nmFilter').innerHTML = opts.map((o) => '<button type="button" class="chip" data-nm="' + o + '" aria-pressed="' + (nmF === o) + '">' + (o || 'Todos') + '</button>').join('');
  const l = state.nearMiss.filter((n) => !nmF || n.grav === nmF);
  $('nmList').innerHTML = l.map((n) => '<li class="item"><span class="sev ' + n.grav.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '" aria-hidden="true"></span><div class="grow"><strong>' + esc(n.local) + ' · gravidade potencial ' + esc(n.grav.toLowerCase()) + '</strong><small>' + fmtDate(n.data) + ' · ' + esc(n.desc) + '</small><small>Barreira: ' + esc(n.barreira || 'a definir') + '</small></div>' + (n.status === 'Tratado' ? tagStatus('Tratado') : '<button type="button" class="btn btn-sm" data-nmok="' + n.id + '">Marcar tratado</button>') + '</li>').join('') || '<li class="item"><small>Nenhum relato com esse filtro.</small></li>';
  $('ddsBox').innerHTML = '<h3>' + esc(DDS[state.ddsIdx].t) + '</h3><p class="muted">' + esc(DDS[state.ddsIdx].d) + '</p>';
}

/* RH */
function renderRh() {
  const t = todayISO();
  const idx = cicloIdx(0);
  $('scaleA').innerHTML = CICLO.map((c, i) => { const k = (idx + i) % 8; const d = new Date(addDays(t, i) + 'T00:00:00'); return '<div class="day ' + CICLO[k] + (i === 0 ? ' today' : '') + '"><b>' + d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') + '</b>' + d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + '<br>' + CICLO_LBL[CICLO[k]] + '</div>'; }).join('');
  const turmas = [['Turma A', 0], ['Turma B', 2], ['Turma C', 4], ['Turma D', 6]];
  $('turmasBody').innerHTML = turmas.map((x) => { const h = CICLO[(idx + x[1]) % 8], a = CICLO[(idx + x[1] + 1) % 8]; return '<tr><td data-l="Turma">' + x[0] + '</td><td data-l="Hoje">' + CICLO_LBL[h] + '</td><td data-l="Amanhã">' + CICLO_LBL[a] + '</td><td data-l="Cobertura">' + (h === 'folga' ? 'Em folga' : 'Cobre o turno ' + CICLO_LBL[h].toLowerCase()) + '</td></tr>'; }).join('');
  const venc = state.matriz.filter((m) => daysBetween(t, m.venc) <= 60).length;
  $('kpiRh').innerHTML = kpi('Perfis na matriz', state.matriz.length, 'dados de exemplo') + kpi('Vencimentos em 60 dias', venc, 'dados de exemplo', venc ? 'warn' : 'ok') + kpi('Ausências registradas', state.ausencias.length, 'dados de exemplo') + kpi('Integração concluída', state.onboarding.filter((o) => o.ok).length + ' de ' + state.onboarding.length, 'etapas de exemplo');
  const s = ($('rhSearch').value || '').toLowerCase(), f = $('rhFilter').value;
  const rows = state.matriz.filter((m) => (!s || (m.p + ' ' + m.f).toLowerCase().includes(s)) && (!f || (f === 'venc' ? daysBetween(t, m.venc) <= 60 : [m.emp, m.ponte, m.amar, m.integ].includes(1))));
  const mx = (n) => '<span class="mx n' + n + '">' + n + '</span>';
  $('matrixTable').querySelector('tbody').innerHTML = rows.map((m) => { const dd = daysBetween(t, m.venc); return '<tr><td>' + esc(m.p) + '</td><td>' + esc(m.f) + '</td><td>' + mx(m.emp) + '</td><td>' + mx(m.ponte) + '</td><td>' + mx(m.amar) + '</td><td>' + mx(m.integ) + '</td><td>' + fmtDate(m.venc) + (dd <= 60 ? ' <span class="tag warn">' + dd + ' dias</span>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="7" class="muted">Nenhum perfil encontrado.</td></tr>';
  $('onbList').innerHTML = state.onboarding.map((o, i) => '<div class="check ' + (o.ok ? 'done' : '') + '"><input type="checkbox" id="onb' + i + '" data-onb="' + i + '"' + (o.ok ? ' checked' : '') + '><label for="onb' + i + '">' + esc(o.etapa) + '</label></div>').join('');
  $('absList').innerHTML = state.ausencias.map((a) => '<li class="item"><div class="grow"><strong>' + esc(a.p) + '</strong><small>' + esc(a.tipo) + ' · ' + esc(a.quando) + '</small></div></li>').join('');
  $('climaBars').innerHTML = state.clima.map((c) => '<div class="bar-row"><span>' + esc(c.l) + '</span><span class="track"><span style="width:' + c.v + '%"></span></span><span class="v">' + c.v + '%</span></div>').join('');
  $('feedList').innerHTML = state.feedback.map((x) => '<li class="item"><small>' + esc(x) + '</small></li>').join('');
}

/* Treinamento */
let quizIdx = 0, quizScore = 0, quizAnswered = false;
function renderTreino() {
  $('trilhas').innerHTML = state.trilhas.map((t, i) => '<div style="margin-bottom:.8rem"><div class="card-title"><strong>' + esc(t.nome) + '</strong><span class="num muted-xs">' + t.prog + '%</span></div><div class="progress" aria-hidden="true"><span style="width:' + t.prog + '%"></span></div><small class="muted-xs">' + t.passos.map(esc).join(' · ') + '</small> <button type="button" class="btn btn-sm" data-trilha="' + i + '"' + (t.prog >= 100 ? ' disabled' : '') + '>' + (t.prog >= 100 ? 'Concluída' : 'Avançar etapa') + '</button></div>').join('');
  renderQuiz();
}
function renderQuiz() {
  if (quizIdx >= QUIZ.length) { $('quiz').innerHTML = '<h3>Resultado: ' + quizScore + ' de ' + QUIZ.length + '</h3><p class="muted">Quiz de exemplo para demonstrar trilhas com verificação de aprendizagem.</p><button type="button" class="btn btn-sm" id="quizReset">Refazer quiz</button>'; return; }
  const q = QUIZ[quizIdx];
  $('quiz').innerHTML = '<p class="muted-xs">Pergunta ' + (quizIdx + 1) + ' de ' + QUIZ.length + '</p><h3>' + esc(q.q) + '</h3>' + q.o.map((o, i) => '<button type="button" class="quiz-opt" data-q="' + i + '">' + esc(o) + '</button>').join('') + '<p class="muted-xs" id="quizFb" aria-live="polite"></p>';
  quizAnswered = false;
}

/* Kaizen */
function renderKaizen() {
  const abertas = state.acoes.filter((a) => !['concluído', 'validado', 'cancelado'].includes(a.status)).length;
  $('kpiKz').innerHTML = kpi('Ocorrências', state.ocorrencias.length, 'dados de exemplo') + kpi('Ações abertas', abertas, 'dados de exemplo') + kpi('Ações validadas', state.acoes.filter((a) => a.status === 'validado').length, 'dados de exemplo', 'ok') + kpi('Ações concluídas aguardando validação', state.acoes.filter((a) => a.status === 'concluído').length, 'dados de exemplo', 'warn');
  $('occList').innerHTML = state.ocorrencias.map((o) => '<li class="item"><div class="grow"><strong>' + esc(o.titulo) + '</strong><small>' + esc(o.area) + ' · nível ' + esc(o.nivel) + ' · ' + esc(o.status) + '</small></div><button type="button" class="btn btn-sm" data-pq="' + o.id + '">5 porquês</button></li>').join('');
  const sel = $('pqSel'); const cur = sel.value || (state.ocorrencias[0] && state.ocorrencias[0].id);
  sel.innerHTML = state.ocorrencias.map((o) => '<option value="' + o.id + '">' + esc(o.titulo) + '</option>').join('');
  sel.value = state.ocorrencias.some((o) => o.id === cur) ? cur : (state.ocorrencias[0] || {}).id;
  renderPq();
  const cols = [['Plan · Planejar', ['não iniciado', 'em análise', 'autorizado']], ['Do · Executar', ['em execução', 'bloqueado']], ['Check · Verificar', ['concluído']], ['Act · Padronizar', ['validado']]];
  $('pdca').innerHTML = cols.map((c) => { const l = state.acoes.filter((a) => c[1].includes(a.status)); return '<div class="col"><h4>' + c[0] + ' <span class="tag">' + l.length + '</span></h4>' + (l.map((a) => '<div class="mini">' + esc(a.acao) + '<br><span class="muted-xs">' + esc(a.status) + '</span></div>').join('') || '<p class="muted-xs">Sem ações.</p>') + '</div>'; }).join('');
  const af = $('actFilter'); const v = af.value; af.innerHTML = '<option value="">Todos</option>' + STATUS_ACAO.map((s) => '<option>' + s + '</option>').join(''); af.value = v;
  const rows = state.acoes.filter((a) => !v || a.status === v);
  $('actTable').querySelector('tbody').innerHTML = rows.map((a) => { const late = daysBetween(todayISO(), a.prazo) < 0 && !['concluído', 'validado', 'cancelado'].includes(a.status); return '<tr><td data-l="Ação">' + esc(a.acao) + '</td><td data-l="Motivo">' + esc(a.motivo) + '</td><td data-l="Responsável">' + esc(a.resp) + '</td><td data-l="Prazo">' + fmtDate(a.prazo) + (late ? ' <span class="tag bad">vencido</span>' : '') + '</td><td data-l="Indicador">' + esc(a.ind) + '</td><td data-l="Status"><label class="sr-only" for="st' + a.id + '">Status da ação</label><select id="st' + a.id + '" data-act="' + a.id + '">' + STATUS_ACAO.map((s) => '<option' + (s === a.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td></tr>'; }).join('') || '<tr><td colspan="6" class="muted">Nenhuma ação com esse status.</td></tr>';
}
function renderPq() { const o = state.ocorrencias.find((x) => x.id === $('pqSel').value); if (!o) { $('pqBox').innerHTML = ''; return; } $('pqBox').innerHTML = o.pq.map((p, i) => '<label class="f" style="margin-bottom:.4rem">' + (i + 1) + 'º porquê<textarea data-pqid="' + o.id + '" data-pqi="' + i + '" style="min-height:56px">' + esc(p) + '</textarea></label>').join('') + '<p class="muted-xs">Edite os porquês; as alterações ficam salvas neste navegador. Hipóteses devem ser confirmadas antes da correção.</p>'; }

/* Manutenção */
let eqF = '';
function renderMan() {
  const e = state.equip;
  $('kpiMan').innerHTML = kpi('Equipamentos', e.length, 'dados de exemplo') + kpi('Disponíveis', e.filter((x) => x.status === 'Disponível').length, 'dados de exemplo', 'ok') + kpi('Com restrição ou parados', e.filter((x) => x.status !== 'Disponível').length, 'dados de exemplo', 'warn') + kpi('Inspeções em até 7 dias', e.filter((x) => daysBetween(todayISO(), x.prox) <= 7).length, 'dados de exemplo');
  const tipos = ['', 'Ponte rolante', 'Empilhadeira', 'Acessório de içamento'];
  $('eqFilter').innerHTML = tipos.map((t) => '<button type="button" class="chip" data-eq="' + t + '" aria-pressed="' + (eqF === t) + '">' + (t || 'Todos') + '</button>').join('');
  $('eqGrid').innerHTML = e.filter((x) => !eqF || x.tipo === eqF).map((x) => { const dd = daysBetween(todayISO(), x.prox); return '<div class="card"><div class="card-title"><h3>' + esc(x.nome) + '</h3>' + tagStatus(x.status) + '</div><p class="muted-xs">' + esc(x.tipo) + '</p><p class="muted">' + esc(x.obs) + '</p><small class="muted-xs">Última inspeção: ' + fmtDate(x.ult) + '<br>Próxima: ' + fmtDate(x.prox) + (dd <= 7 ? ' · <span class="tag warn">em ' + dd + ' dias</span>' : '') + '</small><div class="btn-row" style="margin-top:.5rem"><label class="sr-only" for="eqs' + x.id + '">Status de ' + esc(x.nome) + '</label><select id="eqs' + x.id + '" data-eqs="' + x.id + '">' + ['Disponível', 'Com restrição', 'Em manutenção', 'Parado'].map((s) => '<option' + (s === x.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div></div>'; }).join('');
  renderCheck('ponte', 'chkPonte');
  $('chamados').innerHTML = state.chamados.map((c) => '<li class="item"><div class="grow"><strong>' + esc(c.eq) + '</strong><small>' + esc(c.desc) + ' · prioridade ' + esc(c.prio.toLowerCase()) + '</small></div>' + tagStatus(c.status === 'Aberto' ? 'Aguardando' : c.status) + '</li>').join('');
}

/* Comunicação */
function renderCom() {
  const temas = [...new Set(GLOSS.map((g) => g[3]))]; const sel = $('glTema'); if (sel.options.length <= 1) sel.innerHTML = '<option value="">Todos</option>' + temas.map((t) => '<option>' + t + '</option>').join('');
  const s = ($('glSearch').value || '').toLowerCase(), t = sel.value;
  const rows = GLOSS.filter((g) => (!s || g.join(' ').toLowerCase().includes(s)) && (!t || g[3] === t));
  $('glTable').querySelector('tbody').innerHTML = rows.map((g) => '<tr><td data-l="Português">' + esc(g[0]) + '</td><td data-l="日本語" lang="ja">' + esc(g[1]) + '</td><td data-l="Leitura">' + esc(g[2]) + '</td><td data-l="Tema">' + esc(g[3]) + '</td></tr>').join('') || '<tr><td colspan="4" class="muted">Nenhum termo encontrado.</td></tr>';
  const b = $('biSel'); if (!b.options.length) b.innerHTML = BILINGUE.map((x, i) => '<option value="' + i + '">' + esc(x.n) + '</option>').join('');
  const x = BILINGUE[+b.value || 0];
  $('biBox').innerHTML = '<div class="box"><p class="kicker">Português</p><p>' + esc(x.pt) + '</p></div><div class="box"><p class="kicker">日本語</p><p class="jp" lang="ja">' + esc(x.jp) + '</p><p class="muted-xs">' + esc(x.ro) + '</p></div>';
}
function buildBi() {
  const txt = $('biIn').value.trim(); if (!txt) { toast('Escreva um texto curto em português.'); return; }
  const low = txt.toLowerCase();
  const found = GLOSS.filter((g) => low.includes(g[0].toLowerCase().split(' ')[0]) || low.includes(g[0].toLowerCase()));
  const best = BILINGUE.map((b) => ({ b, s: b.pt.toLowerCase().split(/\W+/).filter((w) => w.length > 3 && low.includes(w)).length })).sort((a, b) => b.s - a.s)[0];
  $('biOut').innerHTML = '<div class="box"><p class="kicker">Português</p><p>' + esc(txt) + '</p></div><div class="box"><p class="kicker">Apoio em japonês</p>' + (best && best.s >= 2 ? '<p class="jp" lang="ja">' + esc(best.b.jp) + '</p><p class="muted-xs">Modelo mais próximo: ' + esc(best.b.n) + '</p>' : '<p class="muted">Nenhum modelo pronto corresponde a esse texto. Use o glossário abaixo como apoio.</p>') + (found.length ? '<p class="muted-xs">Termos do glossário: ' + found.map((g) => esc(g[0]) + ' = <span lang="ja">' + esc(g[1]) + '</span> (' + esc(g[2]) + ')').join(' · ') + '</p>' : '') + '<p class="muted-xs">Versão de apoio: revisar com falante qualificado antes do uso oficial.</p></div>';
}

/* Relatórios */
function execHtml() {
  const tr = state.trucks, lib = tr.filter((x) => x.status === 'Liberado').length;
  const atras = tr.filter((x) => x.espera > 45 && x.status !== 'Liberado');
  const nm = state.nearMiss.filter((n) => n.status !== 'Tratado').length;
  const venc = state.matriz.filter((m) => daysBetween(todayISO(), m.venc) <= 60).length;
  return '<p class="muted-xs">Gerado em ' + new Date().toLocaleString('pt-BR') + ' · <strong>dados de exemplo</strong> · demonstração Propus</p>' +
    '<h3>Situação</h3><p>' + lib + ' de ' + tr.length + ' cargas liberadas; ' + tr.filter((x) => x.status === 'Aguardando').length + ' caminhões aguardando; ' + atras.length + ' com espera acima de 45 min.</p>' +
    '<h3>Segurança</h3><p>' + state.diasSemAcidente + ' dias sem acidente (contador de exemplo); ' + nm + ' quase-acidente(s) em tratamento.</p>' +
    '<h3>Pessoas</h3><p>' + venc + ' perfil(is) de exemplo com qualificação vencendo em até 60 dias.</p>' +
    '<h3>Equipamentos</h3><p>' + state.equip.filter((e) => e.status !== 'Disponível').map((e) => esc(e.nome) + ' (' + esc(e.status.toLowerCase()) + ')').join(', ') + '.</p>' +
    '<h3>Kaizen</h3><p>' + state.acoes.filter((a) => !['concluído', 'validado', 'cancelado'].includes(a.status)).length + ' ações abertas; ' + state.acoes.filter((a) => a.status === 'validado').length + ' validada(s).</p>' +
    '<h3>Próxima ação sugerida</h3><p>Revisar com a liderança os atrasos em aberto e o quase-acidente em tratamento, confirmando as causas antes de definir correções.</p>';
}
function renderRel() { $('execSummary').innerHTML = execHtml(); }
function csvDownload(kind) {
  const map = {
    caminhoes: [['Ordem', 'Placa', 'Transportadora', 'Destino', 'Bobinas', 'Chegada', 'Doca', 'Status', 'Turno', 'Espera (min)'], state.trucks.map((x) => [x.ordem, x.placa, x.transp, x.destino, x.bobinas, x.chegada, x.doca, x.status, x.turno, x.espera])],
    quase: [['Data', 'Local', 'Gravidade potencial', 'Descrição', 'Barreira', 'Status'], state.nearMiss.map((n) => [fmtDate(n.data), n.local, n.grav, n.desc, n.barreira, n.status])],
    acoes: [['Ação', 'Motivo', 'Responsável', 'Prazo', 'Indicador', 'Status'], state.acoes.map((a) => [a.acao, a.motivo, a.resp, fmtDate(a.prazo), a.ind, a.status])],
    matriz: [['Perfil', 'Função', 'NR-11 Empilhadeira', 'Ponte rolante', 'Amarração', 'Integração', 'Próximo vencimento'], state.matriz.map((m) => [m.p, m.f, m.emp, m.ponte, m.amar, m.integ, fmtDate(m.venc)])],
    equip: [['Equipamento', 'Tipo', 'Status', 'Última inspeção', 'Próxima inspeção', 'Observação'], state.equip.map((e) => [e.nome, e.tipo, e.status, fmtDate(e.ult), fmtDate(e.prox), e.obs])],
    turno: [['Data', 'Turno', 'Responsável', 'Cargas', 'Bobinas e pátio', 'Pendências', 'Segurança', 'Equipamentos', 'Prioridades', 'Situação'], state.handovers.map((h) => [fmtDate(h.data), h.turno, h.resp, h.cargas, h.bobinas, h.pend, h.seg, h.equip, h.prio, h.status])]
  };
  const [head, rows] = map[kind];
  const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const csv = '\ufeff' + [['DADOS DE EXEMPLO · Demonstração Propus para a operação da Sankyu'].map(q).join(';')].concat([head.map(q).join(';')], rows.map((r) => r.map(q).join(';'))).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'sankyu-' + kind + '-dados-de-exemplo.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast('CSV gerado com dados de exemplo.');
}
function printReport() {
  const w = window.open('', '_blank');
  if (!w) { toast('O navegador bloqueou a janela de impressão. Use “Copiar resumo”.'); return; }
  const body = execHtml();
  w.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Relatório do turno · dados de exemplo</title><style>body{font-family:Segoe UI,Arial,sans-serif;color:#1b2430;margin:32px;background:#f4f6f7}h1{font-size:22px}h3{margin:14px 0 4px;font-size:15px;color:#2c5366}p{margin:2px 0 6px;line-height:1.5}.ex{display:inline-block;border:1px solid #b98a36;color:#7a5a1e;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700}footer{margin-top:28px;font-size:11px;color:#555;border-top:1px solid #ccc;padding-top:8px}.muted-xs{font-size:12px;color:#555}</style></head><body><p class="ex">DADOS DE EXEMPLO</p><h1>Relatório do turno · Cockpit Geral Sankyu (demonstração Propus)</h1>' + body + '<footer>Demonstração Propus para a operação da Sankyu · todos os dados são de exemplo · © 2026 Propus · Ricardo Rückert · propus.ia.br — Lei 9.610/98</footer></body></html>');
  w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch (_) {} }, 300);
}
function copyText(txt, ok) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast(ok), () => toast('Não foi possível copiar.')); else toast('Cópia não disponível neste navegador.'); }

function renderAll() { renderGeral(); renderExp(); renderTurno(); renderSeg(); renderRh(); renderTreino(); renderKaizen(); renderMan(); renderCom(); renderRel(); renderCharts(); decorateKpis(); }

/* ---------- Modal ---------- */
function openModal(title, html) { $('modalTitle').textContent = title; $('modalBody').innerHTML = html; $('modal').hidden = false; $('modal').querySelector('[data-close]').focus(); }
function closeModal() { $('modal').hidden = true; }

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
    if (t.dataset.goto) showTab(t.dataset.goto);
    if (t.dataset.close != null) closeModal();
    if (t.dataset.adv) advance(t.dataset.adv);
    if (t.dataset.alert != null) { alertArea = t.dataset.alert; renderAlerts(); }
    if (t.dataset.nm != null) { nmF = t.dataset.nm; renderSeg(); }
    if (t.dataset.nmok) { const n = state.nearMiss.find((x) => x.id === t.dataset.nmok); if (n) { n.status = 'Tratado'; save(); renderSeg(); renderGeral(); toast('Quase-acidente marcado como tratado (exemplo).'); } }
    if (t.dataset.eq != null) { eqF = t.dataset.eq; renderMan(); }
    if (t.dataset.pq) { $('pqSel').value = t.dataset.pq; renderPq(); $('pqSel').scrollIntoView({ block: 'center' }); }
    if (t.dataset.trilha != null) { const tr = state.trilhas[+t.dataset.trilha]; tr.prog = Math.min(100, Math.round(tr.prog + 100 / tr.passos.length)); save(); renderTreino(); }
    if (t.dataset.q != null && !quizAnswered) { quizAnswered = true; const q = QUIZ[quizIdx]; const i = +t.dataset.q; document.querySelectorAll('.quiz-opt').forEach((b) => { if (+b.dataset.q === q.a) b.classList.add('right'); }); if (i !== q.a) t.classList.add('wrong'); else quizScore++; $('quizFb').textContent = (i === q.a ? 'Correto. ' : 'Resposta esperada destacada. ') + q.e; setTimeout(() => { quizIdx++; renderQuiz(); }, 2600); }
    if (t.id === 'quizReset') { quizIdx = 0; quizScore = 0; renderQuiz(); }
    if (t.dataset.csv) csvDownload(t.dataset.csv);
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.chk) { const k = t.dataset.chk; state.checks[k] = state.checks[k] || []; state.checks[k][+t.dataset.i] = t.checked; save(); const map = { bobina: 'chkBobina', carga: 'chkCarga', emp: 'chkEmp', ponte: 'chkPonte' }; renderCheck(k, map[k]); }
    if (t.dataset.onb != null) { state.onboarding[+t.dataset.onb].ok = t.checked; save(); renderRh(); }
    if (t.dataset.act) { const a = state.acoes.find((x) => x.id === t.dataset.act); if (a) { if (t.value === 'validado' && a.status !== 'concluído') { toast('Para validar, a ação precisa estar “concluído” e ter evidência confirmada.'); } a.status = t.value; save(); renderKaizen(); renderGeral(); } }
    if (t.dataset.eqs) { const x = state.equip.find((y) => y.id === t.dataset.eqs); if (x) { x.status = t.value; save(); renderMan(); renderGeral(); } }
    if (['expStatus', 'expTurno'].includes(t.id)) renderExp();
    if (t.id === 'hoFilter') renderTurno();
    if (t.id === 'rhFilter') renderRh();
    if (t.id === 'actFilter') renderKaizen();
    if (t.id === 'pqSel') renderPq();
    if (t.id === 'glTema' || t.id === 'biSel') renderCom();
    if (t.id === 'simHours') renderSim();
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'expSearch') renderExp();
    if (t.id === 'rhSearch') renderRh();
    if (t.id === 'glSearch') renderCom();
    if (['simArr', 'simDocks', 'simLoad'].includes(t.id)) renderSim();
    if (t.closest && t.closest('#handoverForm')) previewHo();
    if (t.dataset.pqid) { const o = state.ocorrencias.find((x) => x.id === t.dataset.pqid); if (o) { o.pq[+t.dataset.pqi] = t.value; save(); } }
  });
  $('truckForm').addEventListener('submit', (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target).entries());
    const n = state.trucks.length + 41;
    state.trucks.push({ id: uid(), ordem: 'EX-' + (1000 + n), placa: f.placa, transp: f.transp, destino: f.destino, bobinas: +f.bobinas || 1, chegada: f.chegada, doca: '—', status: 'Aguardando', turno: f.turno, espera: 0 });
    save(); e.target.reset(); renderExp(); renderGeral(); toast('Caminhão de exemplo adicionado à fila.');
  });
  $('handoverForm').addEventListener('submit', (e) => {
    e.preventDefault(); const h = Object.fromEntries(new FormData(e.target).entries()); h.id = uid(); h.status = 'Pendente';
    state.handovers.unshift(h); save(); renderTurno(); toast('Passagem de turno registrada neste navegador.');
  });
  $('hoCopy').addEventListener('click', () => { const h = Object.fromEntries(new FormData($('handoverForm')).entries()); copyText(hoText(h), 'Resumo copiado.'); });
  $('nmForm').addEventListener('submit', (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target).entries()); state.nearMiss.unshift({ id: uid(), data: todayISO(), local: f.local, grav: f.grav, desc: f.desc, barreira: f.barreira, status: 'Em tratamento' }); save(); e.target.reset(); renderSeg(); renderGeral(); toast('Quase-acidente de exemplo registrado.'); });
  $('occForm').addEventListener('submit', (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target).entries()); state.ocorrencias.unshift({ id: uid(), titulo: f.titulo, area: f.area, nivel: f.nivel, status: 'Não iniciado', pq: ['', '', '', '', ''] }); save(); e.target.reset(); renderKaizen(); toast('Ocorrência de exemplo registrada.'); });
  $('ddsNext').addEventListener('click', () => { state.ddsIdx = (state.ddsIdx + 1) % DDS.length; save(); renderSeg(); renderGeral(); });
  $('biBuild').addEventListener('click', buildBi);
  $('summaryBtn').addEventListener('click', () => openModal('Resumo do turno', execHtml()));
  $('printBtn').addEventListener('click', printReport);
  $('copyReport').addEventListener('click', () => { const d = document.createElement('div'); d.innerHTML = execHtml(); copyText('RELATÓRIO DO TURNO · DADOS DE EXEMPLO\n' + d.innerText, 'Resumo copiado.'); });
  $('resetBtn').addEventListener('click', () => { if (confirm('Restaurar todos os dados de exemplo? As edições feitas neste navegador serão apagadas.')) { state = defaults(); save(); renderAll(); toast('Dados de exemplo restaurados.'); } });
  $('termsBtn').addEventListener('click', () => openModal('Termos da prévia', '<p>Esta é uma prévia exclusiva preparada pela Propus como demonstração para a operação da Sankyu. Não é sistema oficial de nenhuma empresa e todos os dados são de exemplo.</p><p>Conteúdo protegido pela Lei 9.610/98. Reprodução, cópia ou distribuição não autorizadas.</p><p>© 2026 Propus · Ricardo Rückert · propus.ia.br</p>'));
  $('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });
}


/* ---------- Kaizen visual 31/12: gráficos SVG e pausa do movimento ---------- */
const CH_REDUCED = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
function spark(vals, color) {
  if (!vals || vals.length < 2) return '';
  const W = 120, H = 26, mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), rg = mx - mn || 1;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * (W - 4) + 2, H - 3 - (v - mn) / rg * (H - 7)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="fade-in" d="' + d + ' L' + (W - 2) + ' ' + H + ' L2 ' + H + ' Z" fill="' + color + '" fill-opacity=".14"/><path class="draw" pathLength="1" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.4" fill="' + color + '"/></svg>';
}
const SPARK_COLORS = { ok: '#4fc79a', warn: '#e8b45a', bad: '#f08a7a' };
function kpi(lbl, val, sub, cls, sp) {
  return '<div class="kpi ' + (cls || '') + '"><span class="lbl">' + esc(lbl) + '</span><span class="val num">' + esc(val) + '</span><span class="sub">' + esc(sub || 'dados de exemplo') + '</span>' + (sp ? spark(sp, SPARK_COLORS[cls] || '#86b6d1') + '<span class="spark-note">tendência ilustrativa</span>' : '') + '</div>';
}
function gauge(el, pct, label, color) {
  if (!el) return;
  pct = Math.max(0, Math.min(100, Math.round(pct)));
  const R = 62, C = 2 * Math.PI * R, arc = C * 0.75, off = arc * (1 - pct / 100);
  el.innerHTML = '<svg class="chart" viewBox="0 0 180 150" role="img" aria-label="' + esc(label) + ': ' + pct + '% (dados de exemplo)">' +
    '<g transform="rotate(135 90 82)"><circle cx="90" cy="82" r="' + R + '" fill="none" stroke="rgba(226,236,242,.10)" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + arc.toFixed(2) + ' ' + C.toFixed(2) + '"/>' +
    '<circle class="gauge-arc" style="--arc:' + arc.toFixed(2) + ';--off:0' + '" cx="90" cy="82" r="' + R + '" fill="none" stroke="' + color + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + (arc * pct / 100).toFixed(2) + ' ' + C.toFixed(2) + '"/></g>' +
    '<text x="90" y="88" text-anchor="middle" fill="#eef4f7" font-size="30" font-weight="800">' + pct + '%</text>' +
    '<text x="90" y="110" text-anchor="middle" fill="#b3c2cc" font-size="12">' + esc(label) + '</text></svg>';
}
function vbars(el, groups, opts) {
  if (!el) return;
  opts = opts || {};
  const W = 520, H = 230, pl = 34, pb = 34, pt = 16;
  const maxV = Math.max(1, ...groups.map((g) => Math.max.apply(null, g.vals)));
  const top = Math.ceil(maxV / 5) * 5 || 5;
  const n = groups.length, gw = (W - pl - 12) / n;
  let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.label || 'Gráfico de barras') + ' (dados de exemplo)">';
  for (let g = 0; g <= top; g += top / 4) { const y = pt + (1 - g / top) * (H - pb - pt); s += '<line x1="' + pl + '" x2="' + (W - 12) + '" y1="' + y + '" y2="' + y + '" stroke="rgba(226,236,242,.09)"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end" fill="#b3c2cc" font-size="11">' + Math.round(g) + '</text>'; }
  groups.forEach((g, i) => {
    const k = g.vals.length, bw = Math.min(46, (gw * 0.7) / k), x0 = pl + i * gw + (gw - bw * k - 4 * (k - 1)) / 2;
    g.vals.forEach((v, j) => {
      const bh = v / top * (H - pb - pt), x = x0 + j * (bw + 4), y = H - pb - bh;
      s += '<rect class="grow-y" style="animation-delay:' + (i * 0.08 + j * 0.04).toFixed(2) + 's" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, bh).toFixed(1) + '" rx="5" fill="' + (g.colors ? g.colors[j] : opts.colors[j]) + '"><title>' + esc(g.name) + ': ' + v + '</title></rect>';
      if (bh > 0) s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" fill="#eef4f7" font-size="12" font-weight="700">' + v + '</text>';
    });
    s += '<text x="' + (pl + i * gw + gw / 2).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" fill="#b3c2cc" font-size="12">' + esc(g.name) + '</text>';
  });
  el.innerHTML = s + '</svg>';
}
function lineChart(el, pts, opts) {
  if (!el) return;
  opts = opts || {};
  const W = 560, H = 230, pl = 36, pb = 36, pt = 16, pr = 14;
  const maxV = Math.max(opts.limit || 0, ...pts.map((p) => p.v), 10);
  const top = Math.ceil(maxV / 10) * 10;
  const X = (i) => pl + (pts.length < 2 ? 0.5 : i / (pts.length - 1)) * (W - pl - pr);
  const Y = (v) => pt + (1 - v / top) * (H - pb - pt);
  let s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.label || 'Gráfico de linha') + ' (dados de exemplo)"><defs><linearGradient id="lgEspera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b45a" stop-opacity=".35"/><stop offset="1" stop-color="#e8b45a" stop-opacity="0"/></linearGradient></defs>';
  for (let g = 0; g <= top; g += top / 4) { const y = Y(g); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="rgba(226,236,242,.09)"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end" fill="#b3c2cc" font-size="11">' + Math.round(g) + '</text>'; }
  if (opts.limit) { const y = Y(opts.limit); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="#f08a7a" stroke-width="1.5" stroke-dasharray="6 5"/>'; }
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  if (pts.length) s += '<path class="fade-in" d="' + d + ' L' + X(pts.length - 1).toFixed(1) + ' ' + Y(0) + ' L' + X(0).toFixed(1) + ' ' + Y(0) + ' Z" fill="url(#lgEspera)"/><path class="draw" pathLength="1" d="' + d + '" fill="none" stroke="#f2cb82" stroke-width="2.6" stroke-linejoin="round"/>';
  pts.forEach((p, i) => {
    const over = opts.limit && p.v > opts.limit;
    s += '<circle class="fade-in" cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4.5" fill="' + (over ? '#f08a7a' : '#0b1420') + '" stroke="' + (over ? '#ffd0c8' : '#f2cb82') + '" stroke-width="2"><title>' + esc(p.name) + ': ' + p.v + ' min</title></circle>';
    if (pts.length <= 10 || i % 2 === 0) s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" fill="#b3c2cc" font-size="10.5" transform="rotate(-30 ' + X(i).toFixed(1) + ' ' + (H - 14) + ')">' + esc(p.name) + '</text>';
  });
  el.innerHTML = s + '</svg>';
}
function donut(el, parts, centerLabel) {
  if (!el) return;
  const total = parts.reduce((a, p) => a + p.v, 0);
  const R = 54, C = 2 * Math.PI * R;
  let acc = 0;
  let s = '<svg class="chart" viewBox="0 0 150 150" role="img" aria-label="Quase-acidentes por gravidade (dados de exemplo)"><circle cx="75" cy="75" r="' + R + '" fill="none" stroke="rgba(226,236,242,.08)" stroke-width="18"/>';
  parts.forEach((p) => {
    if (!total || !p.v) return;
    const len = p.v / total * C;
    s += '<circle class="fade-in" cx="75" cy="75" r="' + R + '" fill="none" stroke="' + p.c + '" stroke-width="18" stroke-dasharray="' + Math.max(0, len - 3).toFixed(2) + ' ' + (C - Math.max(0, len - 3)).toFixed(2) + '" stroke-dashoffset="' + (-acc).toFixed(2) + '" transform="rotate(-90 75 75)"><title>' + esc(p.name) + ': ' + p.v + '</title></circle>';
    acc += len;
  });
  s += '<text x="75" y="72" text-anchor="middle" fill="#eef4f7" font-size="28" font-weight="800">' + total + '</text><text x="75" y="92" text-anchor="middle" fill="#b3c2cc" font-size="11">' + esc(centerLabel) + '</text></svg>';
  s += '<div class="chart-legend">' + parts.map((p) => '<span><i style="background:' + p.c + '"></i>' + esc(p.name) + ': <strong class="num" style="color:#eef4f7">' + p.v + '</strong></span>').join('') + '</div>';
  el.innerHTML = s;
}
function renderCharts() {
  const tr = state.trucks;
  const lib = tr.filter((x) => x.status === 'Liberado').length;
  const prazo = tr.filter((x) => x.espera <= 45).length;
  gauge($('gaugeLib'), tr.length ? lib / tr.length * 100 : 0, lib + ' de ' + tr.length + ' cargas', '#4fc79a');
  gauge($('gaugePrazo'), tr.length ? prazo / tr.length * 100 : 0, prazo + ' de ' + tr.length + ' cargas', '#86b6d1');
  const byT = (t, onlyLib) => tr.filter((x) => x.turno === t && (!onlyLib || x.status === 'Liberado')).reduce((a, x) => a + Number(x.bobinas || 0), 0);
  vbars($('chartBobinas'), [{ name: 'Turno dia', vals: [byT('Dia'), byT('Dia', true)] }, { name: 'Turno noite', vals: [byT('Noite'), byT('Noite', true)] }], { colors: ['#86b6d1', '#e8b45a'], label: 'Bobinas por turno' });
  const ord = tr.slice().sort((a, b) => toMin(a.chegada) - toMin(b.chegada));
  lineChart($('chartEspera'), ord.map((x) => ({ name: x.chegada, v: Number(x.espera || 0) })), { limit: 45, label: 'Tempo de espera por ordem de chegada' });
  const g = (k) => state.nearMiss.filter((n) => n.grav === k).length;
  donut($('chartSeg'), [{ name: 'Alta', v: g('Alta'), c: '#f08a7a' }, { name: 'Média', v: g('Média'), c: '#e8b45a' }, { name: 'Baixa', v: g('Baixa'), c: '#4fc79a' }], 'registros');
  const etapas = STATUS_FLOW.map((st) => tr.filter((x) => x.status === st).length);
  const ec = { 'Aguardando': '#e8b45a', 'Na doca': '#8fb8e8', 'Carregando': '#86b6d1', 'Conferência': '#c9a4e8', 'Liberado': '#4fc79a' };
  vbars($('chartEtapas'), STATUS_FLOW.map((st, i) => ({ name: st, vals: [etapas[i]], colors: [ec[st]] })), { label: 'Cargas por etapa' });
  vbars($('chartBobCam'), ord.map((x) => ({ name: x.ordem.replace('EX-', ''), vals: [Number(x.bobinas || 0)] })), { colors: ['#86b6d1'], label: 'Bobinas por caminhão' });
}
function decorateKpis() {
  const hr = state.hourly || [];
  const esp = state.trucks.slice().sort((a, b) => toMin(a.chegada) - toMin(b.chegada)).map((x) => Number(x.espera || 0));
  const map = { kpiGeral: [hr, esp, esp, esp.slice().reverse(), null, null, hr.slice().reverse(), null], kpiExp: [hr, hr, esp, hr.slice().reverse()] };
  Object.keys(map).forEach((id) => {
    const box = $(id); if (!box) return;
    [...box.children].forEach((k, i) => {
      const sp = map[id][i]; if (!sp || k.querySelector('.spark')) return;
      const cls = ['ok', 'warn', 'bad'].find((c) => k.classList.contains(c));
      k.insertAdjacentHTML('beforeend', spark(sp, SPARK_COLORS[cls] || '#86b6d1') + '<span class="spark-note">tendência ilustrativa</span>');
    });
  });
}
document.addEventListener('visibilitychange', () => { document.documentElement.classList.toggle('motion-paused', document.hidden); });

/* ---------- Início ---------- */
load();
bind();
$('hoData').value = todayISO();
let ok = false; try { ok = sessionStorage.getItem(AUTH_KEY) === '1'; } catch (_) {}
unlock(); // versão aberta para o Fábio (31/12)
showTab((location.hash || '#geral').slice(1));
})();
