window.OBRAS=[{"t":"Silos de armazenagem","c":"com","city":"Serviço ou aplicação","d":"Fotografia ilustrativa de aplicação para projetos de armazenagem de grãos.","img":"estrutura","src":"https://www.instagram.com/tedescoengenharia/","fonte":"Instagram da empresa","n":0},{"t":"Armazéns graneleiros","c":"com","city":"Serviço ou aplicação","d":"Fotografia ilustrativa de aplicação para infraestrutura agroindustrial.","img":"bar","src":"https://www.instagram.com/tedescoengenharia/","fonte":"Instagram da empresa","n":0},{"t":"Avaliação de ativos","c":"res","city":"Serviço ou aplicação","d":"Avaliações apresentadas entre os serviços da empresa.","img":"restaurante","src":"https://www.instagram.com/tedescoengenharia/","fonte":"Instagram da empresa","n":0},{"t":"Due diligence técnica","c":"pub","city":"Serviço ou aplicação","d":"Due diligence apresentada entre os serviços da empresa.","img":"hotel","src":"https://www.instagram.com/tedescoengenharia/","fonte":"Instagram da empresa","n":0},{"t":"Melhoria de fluxo e layout","c":"estr","city":"Serviço ou aplicação","d":"Em artigo de 2021, o engenheiro Edgard Del Tedesco relatou participação em melhorias de fluxo e layout e aumento de secagem e armazenamento de uma cooperativa.","img":"doce","src":"https://pt.linkedin.com/pulse/unidade-de-armazenagem-gr%C3%A3os-edgard-del-tedesco","fonte":"Artigo de Edgard Del Tedesco, 2021","n":0},{"t":"Ampliação de unidades existentes","c":"com","city":"Serviço ou aplicação","d":"Fotografia ilustrativa de aplicação para consultoria e projetos.","img":"ampliacao","src":"https://www.instagram.com/tedescoengenharia/","fonte":"Instagram da empresa","n":0}]
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.dataLayer=window.dataLayer||[];
document.querySelectorAll('img[data-img]').forEach(im=>{const v=window.TEDESCO_MEDIA?.[im.dataset.img];if(v){im.src=v;im.removeAttribute('data-img')}});
document.addEventListener('click',e=>{
 const tr=e.target.closest('[data-track]');
 if(tr){const ev={event:'propus_conversion',action:tr.dataset.track,page:location.pathname};window.dataLayer.push(ev);document.dispatchEvent(new CustomEvent('propus:track',{detail:ev}));}
 const op=e.target.closest('[data-dialog]');if(op)document.getElementById(op.dataset.dialog).showModal();
 const ph=e.target.closest('[data-photo]');if(ph){const o=OBRAS[+ph.dataset.photo];$('#photo-title').textContent=o.t;const im=$('#photo-img');im.hidden=!o.img;if(o.img){im.src=TEDESCO_MEDIA[o.img]||TEDESCO_MEDIA.logo;im.alt=o.t}$('#photo-desc').textContent=o.d;$('#photo-source').innerHTML=o.src?'<a target="_blank" rel="noopener" href="'+E(o.src)+'">Fonte: '+E(o.fonte)+'</a>':'Fonte: '+E(o.fonte);$('#photo').showModal()}
});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
addEventListener('offline',()=>$('#net').hidden=false);addEventListener('online',()=>$('#net').hidden=true);
function imageTag(k,alt){if(!k||!TEDESCO_MEDIA[k])return '<div class="noimg" aria-hidden="true"><svg viewBox="0 0 160 90"><path d="M20 80V35h35v45m0 0V15h45v65m0 0V42h40v38M10 80h140M30 45h15m-15 13h15m25-30h25m-25 15h25m-25 15h25"/></svg></div>';return '<img src="'+TEDESCO_MEDIA[k]+'" alt="'+E(alt)+'" width="'+TEDESCO_DIM[k][0]+'" height="'+TEDESCO_DIM[k][1]+'" loading="lazy" draggable="false">'}
function tabsKeyboard(container){container.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const ts=[...container.querySelectorAll('[role=tab]')];let i=ts.indexOf(document.activeElement);if(i<0)return;e.preventDefault();i=e.key==='Home'?0:e.key==='End'?ts.length-1:(i+(e.key==='ArrowRight'?1:-1)+ts.length)%ts.length;ts[i].focus();ts[i].click()})}

const COMPETIDORES=[{"nome": "Silos BR Consultoria", "site": "https://www.silosbr.com.br/", "siteTxt": "Site institucional", "google": "Não verificado", "ig": "Não verificado", "destaque": "Consultoria, projeto, avaliação e recuperação de silos metálicos", "fontes": ["https://www.silosbr.com.br/"]}, {"nome": "Kepler Weber", "site": "https://kepler.com.br/", "siteTxt": "Site institucional", "google": "Não verificado", "ig": "Não verificado", "destaque": "Equipamentos para armazenagem e secagem; concorrência parcial com consultoria", "fontes": ["https://kepler.com.br/solucoes/fazendas/silos-planos"]}, {"nome": "Agrega Silos", "site": "https://br.linkedin.com/company/agrega-silos", "siteTxt": "LinkedIn", "google": "Não verificado", "ig": "Não verificado", "destaque": "Projetos, ampliação e modernização de unidades de armazenagem", "fontes": ["https://br.linkedin.com/company/agrega-silos"]}];

const KEY='propus-tedesco-consultoria-cockpit-v1';
const stages=['Novo contato','Visita / diagnóstico','Proposta enviada','Negociação','Fechado'];
const defaults=()=>({
 scenario:'base',rf:100,cf:100,meta:90,tick:0,
 works:[
  {"n": "Projeto simulado A · Silos de grãos", "city": "Unidade simulada 1", "stage": "Projeto", "p": 78, "plan": 76, "budget": 280000, "cost": 158000},
  {"n": "Obra simulada B · Armazém graneleiro", "city": "Unidade simulada 2", "stage": "Montagem", "p": 42, "plan": 55, "budget": 420000, "cost": 158000},
  {"n": "Due diligence simulada C", "city": "Unidade simulada 3", "stage": "Análise documental", "p": 61, "plan": 60, "budget": 650000, "cost": 300000},
  {"n": "Consultoria simulada D · Fluxo de grãos", "city": "Unidade simulada 4", "stage": "Diagnóstico", "p": 38, "plan": 39, "budget": 190000, "cost": 55000},
  {"n": "Obra simulada E · Secagem de grãos", "city": "Unidade simulada 5", "stage": "Entrega", "p": 92, "plan": 90, "budget": 150000, "cost": 89000},
  {"n": "Avaliação simulada F · Unidade de armazenagem", "city": "Unidade simulada 6", "stage": "Levantamento", "p": 18, "plan": 28, "budget": 310000, "cost": 52000}
 ],
 leads:[
  {n:'Contato simulado 01',t:'Projetos',v:180000,s:0,d:0},
  {n:'Contato simulado 02',t:'Consultoria',v:350000,s:1,d:1},
  {n:'Contato simulado 03',t:'Avaliações',v:120000,s:2,d:4},
  {n:'Contato simulado 04',t:'Due Diligence',v:240000,s:3,d:2},
  {n:'Contato simulado 05',t:'Silos',v:85000,s:2,d:6},
  {n:'Contato simulado 06',t:'Armazém graneleiro',v:210000,s:4,d:0},
  {n:'Contato simulado 07',t:'Consultoria',v:95000,s:0,d:1},
  {n:'Contato simulado 08',t:'Infraestrutura agroindustrial',v:160000,s:4,d:0}
 ],
 checks:[true,true,true,false,false],
 marketing:[false,false,false,false,false,false],
 reputation:[false,false,false],
 done:[],revenue:0,visits:4200
});
let db=defaults();
try{const saved=localStorage.getItem(KEY);if(saved){const parsed=JSON.parse(saved);if(parsed&&Array.isArray(parsed.works)&&Array.isArray(parsed.leads)&&Array.isArray(parsed.checks))db=Object.assign(defaults(),parsed)}}catch(e){}
let active='geral',paused=false,events=[],pending=null;
const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(v);
const num=v=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(v);
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
function save(){if(typeof sharedMode!=='undefined'&&sharedMode)return;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){$('#status').textContent='Não foi possível salvar neste navegador. A demonstração continua funcionando.'}}
function calc(){
 const rf=db.rf/100,cf=db.cf/100;
 const progress=db.works.map(w=>Math.max(0,Math.min(100,w.p-(db.scenario==='critico'?8:0)+(db.scenario==='otimista'?8:0))));
 const late=db.works.map((w,i)=>w.plan-progress[i]);
 const ontime=late.filter(x=>x<=3).length/late.length*100;
 const revenue=sum(db.works,w=>w.budget*progress[db.works.indexOf(w)]/100)*rf+db.revenue*rf;
 const cost=sum(db.works,w=>w.cost)*cf+db.revenue*.72*cf;
 const margin=(revenue-cost)/revenue*100;
 const closed=db.leads.filter(l=>l.s===4).length;
 const conv=closed/db.leads.length*100;
 const checked=db.checks.filter(Boolean).length;
 const safety=Math.round(70+checked*6);
 const kz=[db.checks.filter(Boolean).length,db.marketing.filter(Boolean).length,db.reputation.filter(Boolean).length,db.done.length].reduce((a,b)=>a+b,0);
 const total=db.checks.length+db.marketing.length+db.reputation.length+4;
 return {progress,late,ontime,revenue,cost,margin,closed,conv,safety,kz,total,kp:kz/total*100,pipeline:sum(db.leads.filter(l=>l.s<4),l=>l.v)*rf};
}
const level=(v,g,a,inv=false)=>inv?(v<=g?'green':v<=a?'amber':'red'):(v>=g?'green':v>=a?'amber':'red');
const labels={green:'Dentro da meta',amber:'Requer atenção',red:'Ação prioritária'};
function tag(l,t){return '<span class="tag '+l+'">'+E(t||labels[l])+'</span>'}
function kpis(){
 const c=calc();
 const review=3+db.reputation.filter(Boolean).length;
 const convSite=(db.marketing.filter(Boolean).length*.12+1.8);
 const arr=[
 ['Projetos no prazo',num(c.ontime)+'%',level(c.ontime,db.meta,60),'Meta: '+db.meta+'% · projetos','obras'],
 ['Receita reconhecida',money(c.revenue),level(c.revenue,900000,650000),'Meta: R$ 900.000 · financeiro','financeiro'],
 ['Margem operacional',num(c.margin)+'%',level(c.margin,20,12),'Meta: 20% · financeiro','financeiro'],
 ['Conversão comercial',num(c.conv)+'%',level(c.conv,30,20),'Meta: 30% · comercial','comercial'],
 ['Segurança no canteiro',c.safety+'%',level(c.safety,90,75),'Meta: 90% · equipe','equipe'],
 ['Respostas às avaliações',review+' de 6',level(review,5,3),'Meta: 5 de 6 · reputação','reputacao'],
 ['Conversão do site',num(convSite)+'%',level(convSite,2.4,1.8),'Meta: 2,4% · marketing','marketing'],
 ['Kaizen · melhorias',Math.round(c.kp)+'%',level(c.kp,60,25),c.kz+' de '+c.total+' ações · visão geral','geral']
 ];
 const html=arr.map(k=>'<button class="kpi '+k[2]+'" data-go="'+k[4]+'"><span class="kl">'+k[0]+'</span><span class="kv">'+k[1]+'</span><span class="ks">● '+labels[k[2]]+'</span><span class="go">'+k[3]+' →</span></button>').join('');
 if(!$('#kpis').children.length){$('#kpis').innerHTML=html;return}
 const temp=document.createElement('div');temp.innerHTML=html;
 [...temp.children].forEach((el,i)=>{const old=$('#kpis').children[i];old.className=el.className;if(old.innerHTML!==el.innerHTML)old.innerHTML=el.innerHTML});
}
function table(head,rows){return '<div class="tablewrap"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+head.length+'">Nenhum registro encontrado.</td></tr>')+'</tbody></table></div>'}
function card(title,content,cls=''){return '<article class="card '+cls+'"><h3>'+title+'</h3>'+content+'</article>'}
function bar(label,value,max,text){return '<div class="barrow"><div><span>'+E(label)+'</span><strong>'+E(text??value)+'</strong></div><div class="bar" role="img" aria-label="'+E(label+': '+(text??value))+'"><i style="width:'+Math.max(0,Math.min(100,max?value/max*100:0))+'%"></i></div></div>'}
function kaizen(tab){
 const c=calc(),pp=(a,b)=>(b-a>=0?'+':'')+num(b-a)+' p.p.';
 const site=1.8+db.marketing.filter(Boolean).length*.12;
 const data={
 geral:[['Melhorias concluídas',0,c.kp,60,'%'],['Projetos no prazo',50,c.ontime,db.meta,'%']],
 obras:[['Projetos no prazo',50,c.ontime,db.meta,'%'],['Avanço físico médio',40,sum(c.progress,x=>x)/c.progress.length,70,'%']],
 comercial:[['Conversão comercial',20,c.conv,30,'%'],['Oportunidades fechadas',1,c.closed,4,'un.']],
 financeiro:[['Margem operacional',15,c.margin,20,'%'],['Receita reconhecida',850000,c.revenue,900000,'R$']],
 equipe:[['Índice de segurança',70,c.safety,90,'%'],['Itens de segurança conferidos',0,db.checks.filter(Boolean).length,5,'un.']],
 concorrencia:[['Recursos digitais disponíveis',3,3+db.marketing.filter(Boolean).length,9,'un.']],
 reputacao:[['Avaliações respondidas',3,3+db.reputation.filter(Boolean).length,5,'un.']],
 acompanhamento:[['Avanço do projeto selecionado',0,c.progress[clientUnit],100,'%']],
 marketing:[['Conversão do site',1.8,site,2.4,'%'],['Ações de marketing concluídas',0,db.marketing.filter(Boolean).length,6,'un.']]
 };
 const rows=data[tab].map(([n,b,a,t,u])=>{const f=v=>u==='R$'?money(v):num(v)+(u==='%'?'%':'');const d=u==='%'?pp(b,a):u==='R$'?(a-b>=0?'+':'−')+money(Math.abs(a-b)):(a-b>=0?'+':'')+num(a-b);return [n,f(b),f(a),f(t),d]});
 return '<div class="spacing">'+card('Evolução Kaizen','<p class="note">Simulação · linha de base ilustrativa, situação atual e meta proposta.</p>'+table(['Indicador','Linha de base','Atual','Meta','Variação'],rows))+'</div>';
}
const alerts=[
 ['Recuperar cronograma do armazém B','A obra simulada B está atrás do planejado. Rever a equipe e a sequência de montagem.','obras'],
 ['Retomar propostas sem resposta','Duas oportunidades simuladas estão há 4 dias ou mais aguardando acompanhamento.','comercial'],
 ['Concluir inspeção de segurança','Marcar os itens do checklist demonstrativo de segurança.','equipe'],
 ['Publicar projetos autorizados','Ação sugerida: reunir fotos reais de projetos com autorização dos clientes.','marketing']
];
let obraQuery='',obraFilter='all',realQuery='';

function realPortfolio(){
 const list=OBRAS.map((o,i)=>({o,i})).filter(({o})=>(o.t+' '+o.city+' '+o.d).toLowerCase().includes(realQuery.toLowerCase()));
 return list.length?'<div class="portfolio-c">'+list.map(({o,i})=>'<button class="pc" data-photo="'+i+'" data-track="abrir_obra">'+imageTag(o.img,o.t)+'<span><strong>'+E(o.t)+'</strong><small>'+E(o.d)+'</small><small>Fonte: '+E(o.fonte)+'</small></span></button>').join('')+'</div>':'<p>Nenhuma obra encontrada. Tente outro nome ou cidade.</p>';
}
function worksTable(){
 const c=calc();
 const rows=db.works.map((w,i)=>({w,i})).filter(({w,i})=>(w.n+' '+w.city).toLowerCase().includes(obraQuery.toLowerCase())&&(obraFilter==='all'||(obraFilter==='late'?c.late[i]>3:c.late[i]<=3)));
 return table(['Obra simulada','Etapa','Avanço','Planejado','Situação'],rows.map(({w,i})=>['<strong>'+E(w.n)+'</strong><br><span class="muted">'+E(w.city)+'</span>',E(w.stage),'<strong data-live="wp'+i+'">'+num(c.progress[i])+'%</strong>',num(w.plan)+'%',c.late[i]>3?tag(c.late[i]>10?'red':'amber','Atraso de '+num(c.late[i])+' p.p.'):tag('green','No prazo')]));
}
function chart(){
 const c=calc(),vals=[.58,.66,.63,.76,.81,.88,.94,1].map(x=>x*c.revenue),costs=[.55,.64,.62,.70,.75,.83,.91,1].map(x=>x*c.cost),max=Math.max(...vals,...costs)*1.1;
 const pt=(a,i)=>(45+i*70)+','+(170-a/max*140);
 return '<svg class="chart" viewBox="0 0 570 210" role="img" aria-label="Gráfico simulado de receita e custos acumulados"><g stroke="#e2d9cc"><path d="M40 30H550M40 77H550M40 124H550M40 171H550"/></g><polyline points="'+vals.map(pt).join(' ')+'" fill="none" stroke="#2C7934" stroke-width="3"/><polyline points="'+costs.map(pt).join(' ')+'" fill="none" stroke="#345d65" stroke-width="3" stroke-dasharray="7 5"/><g font-size="12" fill="#565148">'+vals.map((v,i)=>'<text x="'+(45+i*70)+'" y="195" text-anchor="middle">M'+(i+1)+'</text>').join('')+'</g></svg><p class="note"><strong style="color:#216B2D">━ Receita</strong> &nbsp; <strong style="color:#345d65">┄ Custos</strong> · série acumulada ilustrativa</p>';
}
function checkboxes(group,items){return items.map((x,i)=>'<label class="checkline"><input type="checkbox" data-check="'+group+'" data-index="'+i+'" '+(db[group][i]?'checked':'')+'><span>'+E(x)+'</span></label>').join('')}


const sharedParams=new URLSearchParams(location.search);
const sharedIndex=(v)=>{if(v===null||!/^\d+$/.test(v))return -1;const n=Number(v)-1;return n>=0&&n<db.works.length?n:-1};
let sharedMode=location.pathname.includes('/acompanhamento.html')||sharedIndex(sharedParams.get('unidade'))>=0;
let clientUnit=Math.max(0,sharedIndex(sharedParams.get('unidade')));
function unitURL(i){
 const u=new URL(location.href);
 u.pathname=u.pathname.replace(/[^/]*$/,'')+'acompanhamento.html';
 u.search='?unidade='+(i+1);u.hash='';
 return u.href;
}
function clientView(){
 const c=calc(),i=clientUnit,w=db.works[i],p=c.progress[i];
 const late=c.late[i]>3;
 const status=p>=98?tag('green','Pronto para entrega'):late?tag('red','Abaixo do planejado'):tag('green','No prazo');
 const phases=i%2===0?
  [['Levantamento',0,2,0,20],['Diagnóstico',1,4,20,40],['Desenvolvimento',3,7,40,70],['Revisão técnica',6,9,70,90],['Relatório e entrega',8,10,90,100]]:
  [['Mobilização',0,2,0,15],['Fundações e estrutura',1,4,15,40],['Montagem',3,7,40,70],['Testes',6,9,70,90],['Entrega técnica',8,10,90,100]];
 const gantt=phases.map(([n,a,b,x,y])=>{const q=Math.max(0,Math.min(100,(p-x)/(y-x)*100));return '<div class="gantt-row"><span>'+n+'</span><div class="gantt-track" role="img" aria-label="'+E(n+': semanas '+(a+1)+' a '+b+', '+Math.round(q)+'%')+'"><div class="gantt-bar" style="left:'+a*10+'%;width:'+(b-a)*10+'%"><i style="width:'+q+'%"></i></div></div></div>'});
 // Build Gantt rows without operator precedence issues.
 const grows=phases.map(([n,a,b,x,y])=>{const q=Math.max(0,Math.min(100,(p-x)/(y-x)*100));return '<div class="gantt-row"><span>'+n+'</span><div class="gantt-track" role="img" aria-label="'+E(n+': semanas '+(a+1)+' a '+b+', '+Math.round(q)+'%')+'"><div class="gantt-bar" style="left:'+(a*10)+'%;width:'+((b-a)*10)+'%"><i style="width:'+q+'%"></i></div></div></div>'}).join('');
 const meas=phases.map(([n,a,b,x,y],j)=>{const q=Math.max(0,Math.min(1,(p-x)/(y-x)));const value=w.budget*(y-x)/100*db.rf/100;return [String(j+1)+' · '+n,Math.round(q*100)+'%',money(value*q),q>=1?tag('green','Aprovada · simulada'):q>0?tag('amber','Em andamento'):tag('','Prevista')]}).map(r=>r);
 const imgs=i%2===0?['hotel','bar','doce']:['estrutura','bar2','restaurante'];
 const controls=sharedMode?'':'<div class="toolbar client-internal"><label class="sr" for="client-unit">Projeto</label><select id="client-unit" aria-label="Selecionar projeto para acompanhamento">'+db.works.map((x,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+E(x.n)+'</option>').join('')+'</select><a class="btn secondary" href="'+E(unitURL(i))+'" target="_blank" rel="noopener" data-track="abrir_visao_cliente">Abrir visão do cliente →</a></div><div class="card client-internal"><label for="share-link">Link por projeto para compartilhar</label><div class="sharebox"><input id="share-link" readonly value="'+E(unitURL(i))+'"><button class="btn" id="copy-share" type="button" data-track="copiar_link_cliente">Copiar link</button></div><p class="note" id="share-status" role="status" style="margin:10px 0 0">Demonstração: o link abre apenas este projeto. Em uso real, a publicação precisa de controle de acesso e sincronização.</p></div>';
 return '<div class="stack"><p class="sim-note">Simulação · todos os projetos, valores, medições e registros desta tela são fictícios.</p>'+controls+
 '<article class="card"><div class="client-status"><div><span class="muted">'+E(w.city)+'</span><h3>'+E(w.n)+'</h3></div>'+status+'</div><div class="mini client4"><div><span>Avanço atual</span><strong data-live="wp'+i+'">'+num(p)+'%</strong></div><div><span>Avanço planejado</span><strong>'+w.plan+'%</strong></div><div><span>Etapa atual</span><strong>'+E(w.stage)+'</strong></div><div><span>Duração prevista</span><strong>10 semanas</strong></div></div>'+bar('Progresso do projeto',p,100,num(p)+'%')+'</article>'+
 card('Cronograma · simulação','<div class="gantt"><div class="gantt-row"><span>Etapa</span><div class="gantt-axis"><span>S1</span><span>S3</span><span>S5</span><span>S7</span><span>S10</span></div></div>'+grows+'</div><p class="note" style="margin:12px 0 0">Barra cinza: período previsto. Preenchimento verde: avanço simulado.</p>')+
 card('Registros visuais · simulação','<p class="note">Fotografias meramente ilustrativas, usadas no lugar das fotos que serão enviadas pela equipe.</p><div class="client-photos">'+imgs.map((k,j)=>'<figure>'+imageTag(k,'Fotografia ilustrativa do registro '+(j+1))+'<figcaption>Registro '+(j+1)+' · '+(j===2?'Espaço para próximo registro':'Foto ilustrativa')+'</figcaption></figure>').join('')+'</div>')+
 card('Medições e entregas · simulação',table(['Etapa','Avanço','Valor medido','Status'],meas))+
 '</div>';
}
function applyShared(){
 if(!sharedMode)return;
 document.body.classList.add('shared');
 active='acompanhamento';
 $('.titlebar h1').textContent='Acompanhamento do cliente';
 $('.titlebar p').textContent='Visão demonstrativa deste projeto.';
 const other=$('footer .footlinks a');if(other)other.hidden=true;
 $$('.chead .controls').forEach(e=>e.hidden=true);
}


function orbital(){
 const c=calc(),avg=sum(c.progress,x=>x)/c.progress.length;
 return '<article class="orbital-card"><div class="cockpit-photo" aria-hidden="true">'+imageTag('estrutura','')+'</div><div><span class="kicker" style="color:var(--brand-light)">Operação integrada · simulação</span><h2>Projetos em movimento.</h2><p>Acompanhe consultoria, projetos, avaliações e obras de armazenagem em uma única visão.</p><div class="orbit-labels"><span>Projetos</span><span>Consultoria</span><span>Due Diligence</span><span>Silos e armazéns</span></div><button class="btn" data-go="acompanhamento">Ver acompanhamento do cliente →</button></div><div class="orbital" role="img" aria-label="Representação simulada dos projetos"><svg class="orbit-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" pathLength="100"/></svg><div class="orbit-track"><i></i><i></i></div><div class="orbit-track second"><i></i><i></i></div><div class="orbit-center"><strong id="orbit-avg">'+Math.round(avg)+'%</strong><span>avanço médio</span></div></div></article>';
}
function render(){
 const c=calc();let title='',sub='',body='';
 if(active==='geral'){
 title='Prioridades e decisões';sub='Os alertas combinam situações simuladas e melhorias identificadas na pesquisa pública.';
 body=orbital()+
 '<div class="grid">'+card('Acompanhamento do cliente','<p>Veja como cada cliente pode acompanhar cronograma, registros, medições e status do seu projeto. Dados simulados.</p><button class="btn" data-go="acompanhamento">Abrir acompanhamento do cliente →</button>','span')+
 card('O que fazer primeiro',alerts.map((a,i)=>'<div class="alert"><div><strong>'+a[0]+'</strong><p class="muted">'+a[1]+'</p></div><div class="actionrow" style="margin:0"><button class="btn small secondary" data-go="'+a[2]+'">Ver área</button><button class="btn small secondary" data-done="'+i+'" aria-pressed="'+db.done.includes(i)+'">'+(db.done.includes(i)?'Concluído ✓':'Concluir')+'</button></div></div>').join(''))+
 card('Distribuição dos projetos simulados',db.works.map((w,i)=>bar(w.n,c.progress[i],100,num(c.progress[i])+'%')).join(''))+
 card('Receita e custos',chart())+
 card('Registro de atualizações','<ul class="events" id="events">'+(events.length?events:['Simulação iniciada. Nenhum sistema da empresa está conectado.']).map(e=>'<li>'+E(e)+'</li>').join('')+'</ul>')+
 card('Concorrência em resumo','<p>Referências do setor: Silos BR Consultoria, Kepler Weber e Agrega Silos. A pesquisa inicial foi resumida.</p><button class="btn small secondary" data-go="concorrencia">Abrir comparação</button>')+
 card('Como levar para a operação real','<ol style="padding-left:20px;margin:0"><li>Validar os indicadores com a diretoria.</li><li>Importar planilhas de projetos, propostas e financeiro.</li><li>Definir responsáveis e permissões.</li><li>Avaliar integração com o sistema usado pela empresa.</li></ol><p class="spacing note">Protótipo sem integração com ERP e sem controle de acesso de usuários.</p>','')+'</div>';
 }
 if(active==='obras'){
 title='Projetos e obras';sub='Simulação de projetos, consultoria, avaliações, due diligence e obras de armazenagem.';
 body='<div class="stack">'+card('Controle de obras · simulação','<div class="toolbar"><input id="obra-query" aria-label="Buscar obra simulada" placeholder="Buscar obra ou cidade" value="'+E(obraQuery)+'"><select id="obra-filter" aria-label="Filtrar situação da obra"><option value="all">Todas as situações</option><option value="late">Atrasadas</option><option value="ok">No prazo</option></select></div><div id="works-table">'+worksTable()+'</div><p class="note spacing">No prazo: diferença de até 3 pontos percentuais em relação ao planejado.</p>')+
 card('Serviços e referências públicas','<p class="note">Aplicações baseadas nos serviços divulgados pela empresa. Um registro técnico é identificado separadamente. As fotografias são ilustrativas e não representam obras da empresa.</p><div class="toolbar"><input id="real-query" aria-label="Buscar serviços e referências" placeholder="Buscar: silos, avaliação, consultoria…" value="'+E(realQuery)+'"></div><div id="real-list">'+realPortfolio()+'</div>')+'</div>';
 }
 if(active==='comercial'){
 title='Comercial / funil';sub='Oportunidades fictícias. Mova cada contato entre etapas para testar o acompanhamento.';
 const follow=db.leads.map((l,i)=>({l,i})).filter(x=>x.l.s<4&&x.l.d>=3);
 body='<div class="mini"><div><span>Valor em aberto</span><strong data-live="pipeline">'+money(c.pipeline)+'</strong></div><div><span>Oportunidades</span><strong>'+db.leads.length+'</strong></div><div><span>Fechadas</span><strong>'+c.closed+'</strong></div></div><div class="stack">'+
 card('Funil comercial', '<div class="funnel">'+stages.map((s,j)=>'<div class="fstage"><h4>'+s+' ('+db.leads.filter(l=>l.s===j).length+')</h4>'+(db.leads.map((l,i)=>l.s===j?'<div class="leadcard"><strong>'+E(l.n)+'</strong>'+E(l.t)+'<br>'+money(l.v*db.rf/100)+'<select aria-label="Etapa de '+E(l.n)+'" data-lead="'+i+'">'+stages.map((x,k)=>'<option value="'+k+'" '+(k===j?'selected':'')+'>'+x+'</option>').join('')+'</select></div>':'').join('')||'<p class="note">Sem contatos</p>')+'</div>').join('')+'</div>')+
 card('Acompanhamento de propostas',table(['Oportunidade','Sem contato','Ação'],follow.map(({l,i})=>[E(l.n)+' · '+E(l.t),l.d+' dias','<button class="btn small secondary" data-follow="'+i+'">Registrar contato simulado</button>'])))+
 card('Adicionar oportunidade simulada','<form id="lead-form" class="toolbar"><input id="lead-name" required maxlength="60" aria-label="Nome da oportunidade simulada" placeholder="Ex.: Projeto simulado"><input id="lead-value" type="number" min="1" max="100000000" required aria-label="Valor simulado em reais" placeholder="Valor em R$"><button class="btn small" type="submit">Adicionar</button></form><p class="note">Use apenas dados fictícios nesta demonstração.</p>')+'</div>';
 }
 if(active==='financeiro'){
 title='Financeiro';sub='Todos os valores desta área são simulados e não representam o faturamento da Tedesco.';
 body='<div class="mini"><div><span>Receita reconhecida</span><strong data-live="revenue">'+money(c.revenue)+'</strong></div><div><span>Custos</span><strong data-live="cost">'+money(c.cost)+'</strong></div><div><span>Resultado operacional</span><strong data-live="result">'+money(c.revenue-c.cost)+'</strong></div></div><div class="grid">'+
 card('Evolução financeira',chart())+
 card('Fluxo de recebimentos','<p>Valores ilustrativos derivados da receita do cenário.</p>'+bar('Recebido',c.revenue*.68,c.revenue,money(c.revenue*.68))+bar('A receber no prazo',c.revenue*.23,c.revenue,money(c.revenue*.23))+bar('Vencido',c.revenue*.09,c.revenue,money(c.revenue*.09))+'<button class="btn small secondary" data-dialog="settings">Ajustar receita e custos</button>')+
 card('Resultado por obra',table(['Obra simulada','Contrato','Receita','Custo','Resultado'],db.works.map((w,i)=>{const r=w.budget*c.progress[i]/100*db.rf/100,co=w.cost*db.cf/100;return [E(w.n),money(w.budget),money(r),money(co),tag(r-co>=0?'green':'red',money(r-co))]}))+ '<p class="note spacing">A receita total do painel também inclui medições incrementais da simulação, não distribuídas nesta tabela.</p>','span')+'</div>';
 }
 if(active==='equipe'){
 title='Equipe / Segurança';sub='Equipe fictícia para demonstração. Todas as quantidades abaixo são simuladas.';
 body='<div class="grid">'+card('Alocação de equipes simuladas',table(['Equipe','Pessoas','Alocação','Situação'],[
 ['Engenharia',4,'Planejamento e acompanhamento',tag('green','Disponível')],
 ['Projetos',12,'Obras simuladas B e C',tag('amber','Revisar carga')],
 ['Consultoria',10,'Obras simuladas C e D',tag('green','Regular')],
 ['Due diligence',8,'Obra simulada C',tag('green','Regular')],
 ['Montagem de silos',9,'Obras simuladas A e E',tag('green','Regular')]
 ].map(r=>r.map(String)))+'<p class="note spacing">Total simulado: 43 pessoas.</p>')+
 card('Checklist de segurança · simulação',checkboxes('checks',['Diálogo diário de segurança realizado','Equipamentos de proteção conferidos','Andaimes e proteções inspecionados','Áreas de circulação sinalizadas','Desvios registrados e encaminhados']))+
 card('Ocorrências simuladas',table(['Registro','Gravidade','Encaminhamento'],[['Material em área de circulação',tag('amber','Média'),'Organizar e liberar passagem'],['Uso incompleto de EPI',tag('red','Alta'),'Interromper a atividade e orientar a equipe'],['Inspeção de andaime concluída',tag('green','Informativa'),'Arquivar inspeção']]))+
 card('Responsáveis públicos','<p><strong>Edgard Del Tedesco</strong> — engenheiro e sócio-administrador.</p><p><strong>Idalesia Maria Pelegrini Del Tedesco</strong> — sócia-administradora, conforme cadastro público.</p><p class="note">Informações profissionais públicas. O restante desta aba é simulado.</p>')+'</div>';
 }
 if(active==='concorrencia'){
 title='Concorrência';sub='Levantamento inicial de 01/01/2027. Empresas com ofertas parcialmente semelhantes; não é uma classificação definitiva.';
 body='<div class="stack">'+card('Referências em engenharia de armazenagem',table(['Empresa','Presença','Atuação'],COMPETIDORES.map(x=>['<strong>'+E(x.nome)+'</strong>','<a href="'+E(x.site)+'" target="_blank" rel="noopener">'+E(x.siteTxt)+'</a>',E(x.destaque)])))+
 '<div class="grid">'+card('Diferenciais a valorizar','<p>A Tedesco reúne projetos, consultoria, avaliações e due diligence, além de armazenagem e infraestrutura agroindustrial.</p>')+card('Recomendações','<p>Publicar projetos reais autorizados e facilitar o envio das informações iniciais pelo cliente.</p><a href="../site-tedesco-engenharia/#simulador">Testar simulador no site →</a>')+'</div></div>';
 }
 if(active==='reputacao'){
 title='Reputação';sub='Informações públicas separadas das ações simuladas.';
 body='<div class="grid">'+card('Instagram e avaliações','<div class="mini"><div><span>Seguidores no Instagram</span><strong>595</strong></div><div><span>Publicações</span><strong>42</strong></div><div><span>Avaliações no Google</span><strong>A confirmar</strong></div></div><p>Dados públicos do Instagram consultados em 01/01/2027. Não foi possível confirmar o Google Business Profile nem suas avaliações.</p><p><a href="https://www.instagram.com/tedescoengenharia/" target="_blank" rel="noopener">Abrir Instagram da Tedesco</a></p>')+
 card('Rotina de relacionamento · simulação',checkboxes('reputation',['Responder à primeira mensagem pendente','Responder à segunda mensagem pendente','Solicitar avaliação após a entrega de um projeto']),'span')+'</div>';
 }
 if(active==='marketing'){
 title='Marketing';sub='Diagnóstico do site atual e plano de melhoria. Tráfego e conversão abaixo são simulados.';
 body='<div class="grid">'+card('Funil digital simulado','<div id="marketing-live">'+marketingBars()+'</div>')+
 card('Plano de ações',checkboxes('marketing',['Confirmar o e-mail divulgado no Instagram','Publicar portfólio com projetos autorizados','Definir o WhatsApp comercial','Ativar medição de cliques e formulários','Publicar conteúdo técnico sobre armazenagem','Apresentar serviços de due diligence']))+
 card('Diagnóstico da presença atual',table(['Ponto','Observação'],[['Instagram','595 seguidores e 42 publicações em 01/01/2027. Frequência e engajamento não verificados.'],['E-mail da bio','O endereço exibido parece conter um erro de digitação no domínio. Confirmar antes de usar.'],['Site','Não foi localizado site institucional ativo. O domínio tedescoengenharia.com.br exibe uma página padrão de hospedagem.'],['Horário','Pendente de confirmação no Google Business Profile.']]))+
 card('Calendário editorial sugerido',table(['Dia','Conteúdo'],[['Segunda','Etapas de um projeto de armazenagem'],['Quarta','Como funciona uma due diligence técnica'],['Sexta','Registro de projeto autorizado pelo cliente']]))+'</div>';
 }
 if(active==='acompanhamento'){title='Acompanhamento do cliente';sub='Simulação · visão individual de cada projeto, consultoria ou obra.';body=clientView()}
 $('#panel').innerHTML='<div class="panelhead"><div><h2>'+title+'</h2><p class="muted" style="margin:8px 0 0">'+sub+'</p></div></div>'+body+kaizen(active);
 $('#panel').setAttribute('aria-labelledby','tab-'+active);
 $$('[role=tab]').forEach(b=>{const on=b.dataset.go===active;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});
 if($('#obra-filter'))$('#obra-filter').value=obraFilter;
}
function marketingBars(){const c=calc(),v=db.visits,rate=1.8+db.marketing.filter(Boolean).length*.12,l=Math.round(v*rate/100);return bar('Visitas',v,v,num(v))+bar('Visualizações de obras',v*.46,v,num(Math.round(v*.46)))+bar('Pedidos de contato',l,v,num(l))+bar('Conversão',rate,4,num(rate)+'%')}

function go(tab,focus=false){if(sharedMode&&tab!=='acompanhamento')return;if(!$('#tab-'+tab))return;active=tab;render();if(focus){const b=$('#tab-'+tab);b.scrollIntoView({block:'nearest',inline:'nearest'});$('#panel').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});$('#panel').focus({preventScroll:true})}}
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g){go(g.dataset.go,g.classList.contains('kpi')||!g.matches('[role=tab]'));return}
 const d=e.target.closest('[data-done]');if(d){const i=+d.dataset.done;db.done=db.done.includes(i)?db.done.filter(x=>x!==i):db.done.concat(i);refresh(true);return}
 const f=e.target.closest('[data-follow]');if(f){db.leads[+f.dataset.follow].d=0;log('Contato comercial simulado registrado.');refresh(true)}
});
tabsKeyboard($('.tabs'));
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.matches('[data-check]')){db[t.dataset.check][+t.dataset.index]=t.checked;const selector='[data-check="'+t.dataset.check+'"][data-index="'+t.dataset.index+'"]';refresh(true);$(selector)?.focus({preventScroll:true})}
 if(t.matches('[data-lead]')){db.leads[+t.dataset.lead].s=+t.value;log('Etapa comercial alterada na simulação.');refresh(true)}
 if(t.id==='obra-filter'){obraFilter=t.value;$('#works-table').innerHTML=worksTable()}
});
document.addEventListener('input',e=>{
 if(e.target.id==='obra-query'){obraQuery=e.target.value;$('#works-table').innerHTML=worksTable()}
 if(e.target.id==='real-query'){realQuery=e.target.value;$('#real-list').innerHTML=realPortfolio()}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='lead-form'){e.preventDefault();const n=$('#lead-name').value.trim(),v=+$('#lead-value').value;if(!n||!Number.isFinite(v)||v<=0)return;db.leads.push({n,t:'Novo projeto simulado',v:v/(db.rf/100),s:0,d:0});log('Nova oportunidade simulada adicionada.');refresh(true)}
});
function refresh(full=false){kpis();if(full)render();save()}
function log(t){events.unshift(new Date().toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo'})+' · '+t);events=events.slice(0,5)}
$('#pause').addEventListener('click',()=>{paused=!paused;$('#pause').textContent=paused?'Retomar simulação':'Pausar simulação';$('#pause').setAttribute('aria-pressed',String(paused));$('#clock').textContent=paused?'Simulação pausada':'Atualização automática a cada 1,5 s'});
function syncSettings(){$('#scenario').value=db.scenario;$('#receita-factor').value=db.rf;$('#custo-factor').value=db.cf;$('#meta-prazo').value=db.meta;outputs()}
function outputs(){$('#receita-out').textContent=$('#receita-factor').value;$('#custo-out').textContent=$('#custo-factor').value}
$$('[data-dialog=settings]').forEach(b=>b.addEventListener('click',syncSettings));
document.addEventListener('click',e=>{if(e.target.closest('[data-dialog=settings]'))syncSettings()});
$('#settings-form').addEventListener('input',outputs);
$('#scenario').addEventListener('change',()=>{const s=$('#scenario').value;const v=s==='otimista'?[120,95]:s==='critico'?[85,120]:[100,100];$('#receita-factor').value=v[0];$('#custo-factor').value=v[1];outputs()});
$('#cancel-settings').addEventListener('click',()=>$('#settings').close());
$('#settings-form').addEventListener('submit',e=>{e.preventDefault();db.scenario=$('#scenario').value;db.rf=+$('#receita-factor').value;db.cf=+$('#custo-factor').value;db.meta=+$('#meta-prazo').value;$('#settings').close();log('Parâmetros do cenário ajustados.');refresh(true)});
$('#export').addEventListener('click',()=>{const payload={tipo:'Simulação · ajustável aos dados reais',empresa:'Tedesco Engenharia',gerado_em:new Date().toISOString(),simulacao:db,portfolio_publico:OBRAS};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='tedesco-cockpit-simulacao.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);$('#status').textContent='Arquivo de simulação exportado.'});
$('#reset').addEventListener('click',()=>{pending=()=>{db=defaults();try{localStorage.removeItem(KEY)}catch(e){}events=[];kpis();render();$('#status').textContent='Simulação restaurada.'};$('#confirm-text').textContent='Apagar as alterações feitas neste navegador e restaurar a simulação inicial?';$('#confirm').showModal()});
$('#confirm-no').addEventListener('click',()=>{$('#confirm').close();pending=null});
$('#confirm-yes').addEventListener('click',()=>{if(pending)pending();pending=null;$('#confirm').close()});

setInterval(()=>{
 if(paused||document.hidden)return;
 db.tick++;
 const i=db.tick%db.works.length,w=db.works[i];
 if(w.p<98)w.p=Math.min(98,+(w.p+.1).toFixed(1));
 db.revenue+=350+(db.tick%4)*100;
 db.visits+=1+(db.tick%3);
 const c=calc(),time=new Date().toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo'});
 $('#clock').textContent='Atualizado às '+time+' (Brasília) · ciclo '+db.tick;
 log('Medição simulada: '+w.n+'.');
 kpis();
 const live={pipeline:money(c.pipeline),revenue:money(c.revenue),cost:money(c.cost),result:money(c.revenue-c.cost)};
 c.progress.forEach((p,j)=>live['wp'+j]=num(p)+'%');
 $$('[data-live]').forEach(el=>{if(live[el.dataset.live]!==undefined)el.textContent=live[el.dataset.live]});
 if($('#marketing-live'))$('#marketing-live').innerHTML=marketingBars();
 if($('#events'))$('#events').innerHTML=events.map(e=>'<li>'+E(e)+'</li>').join('');
 // Refresh visual summaries periodically, preserving active inputs and open dialogs.
 if(db.tick%4===0&&!document.querySelector('dialog[open]')&&!$('#panel').contains(document.activeElement))render();
 if(db.tick%10===0)save();
},1500);
kpis();
document.addEventListener('change',e=>{if(e.target.id==='client-unit'){clientUnit=+e.target.value;render();$('#client-unit')?.focus({preventScroll:true})}});
document.addEventListener('click',async e=>{if(e.target.closest('#copy-share')){const input=$('#share-link');try{await navigator.clipboard.writeText(input.value);$('#share-status').textContent='Link copiado.'}catch(_){input.focus();input.select();$('#share-status').textContent='Link selecionado. Copie o endereço para compartilhar.'}}});
const initial=sharedMode?'acompanhamento':location.hash.slice(1);
if(sharedMode)applyShared();
if(initial==='acompanhamento'||$('#tab-'+initial))active=initial;
render();
setInterval(()=>{if(paused||document.hidden)return;const c=calc();if($('#orbit-avg'))$('#orbit-avg').textContent=Math.round(sum(c.progress,x=>x)/c.progress.length)+'%';
 if(active==='acompanhamento'&&!document.querySelector('dialog[open]')&&!$('#panel').contains(document.activeElement)&&db.tick%4!==0)render();
},1500);



(function(){
 const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const bg=document.querySelector('.ambient');
 let paused=false, queued=false;
 try{paused=sessionStorage.getItem('tedesco-motion')==='off'}catch(e){}
 const btn=document.createElement('button');btn.type='button';btn.className='motion-toggle';
 function sync(){root.classList.toggle('motion-off',paused||document.hidden);btn.textContent=paused?'Ativar movimento':'Pausar movimento';btn.setAttribute('aria-pressed',String(paused));btn.hidden=reduce.matches}
 btn.addEventListener('click',()=>{paused=!paused;try{sessionStorage.setItem('tedesco-motion',paused?'off':'on')}catch(e){}sync()});
 document.body.appendChild(btn);sync();
 document.addEventListener('visibilitychange',sync);
 function frame(){queued=false;const max=document.documentElement.scrollHeight-innerHeight;root.style.setProperty('--progress',String(max>0?scrollY/max:0));
 if(!paused&&!reduce.matches){bg.style.setProperty('--parallax',Math.min(100,scrollY*.08)+'px');}
 }
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(frame)}},{passive:true});frame();
 const seen=new WeakSet();
 let io;
 if('IntersectionObserver' in window){
  io=new IntersectionObserver(entries=>entries.forEach(en=>{
   if(en.target.dataset.motionWatch==='1')en.target.classList.toggle('offscreen',!en.isIntersecting);
   if(en.isIntersecting)en.target.classList.add('revealed');
  }),{threshold:0});
 }
 function observe(){
  if(!io)return;
  document.querySelectorAll('main .sectionhead,main .city,main .services,main .work,main .steps li,main .about,main .builder,main .orbital-card,main .processgrid,main .faq').forEach((el,i)=>{
   if(seen.has(el))return;seen.add(el);
   el.dataset.motionWatch='1';
   if(!reduce.matches){el.classList.add('reveal');el.style.setProperty('--delay',(i%4)*70+'ms')}
   io.observe(el);
  });
 }
 observe();
 const panel=document.getElementById('panel');
 if(panel)new MutationObserver(observe).observe(panel,{childList:true});
 reduce.addEventListener('change',()=>{sync();if(reduce.matches)document.querySelectorAll('.reveal').forEach(e=>e.classList.add('revealed'))});
})();
