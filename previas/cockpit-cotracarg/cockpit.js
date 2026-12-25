(function(){
var $=function(id){return document.getElementById(id)};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var U=[
{id:'nav',tab:'Descarga de Navios',name:'Descarga de Navios · Cais',city:'Descarga de Navios',role:'Carregamento dos caminhões na descarga do navio',prod:520,exp:9800,occ:74,fila:9,giro:46,m:[.82,.08,.10]},
{id:'ciclo',tab:'Ciclo Porto → Armazém',name:'Ciclo Porto → Armazém',city:'Ciclo Porto → Armazém',role:'Viagens entre o cais e os armazéns da retroárea',prod:470,exp:9100,occ:68,fila:6,giro:52,m:[.70,.20,.10]},
{id:'arm',tab:'Armazéns da Retroárea',name:'Armazéns da Retroárea',city:'Armazéns da Retroárea',role:'Recepção, descarga e estocagem do granel',prod:440,exp:8600,occ:77,fila:5,giro:38,m:[.62,.30,.08]},
{id:'bal',tab:'Balança e Pesagem',name:'Balança e Pesagem',city:'Balança e Pesagem',role:'Pesagem de entrada e saída, tíquete e conferência',prod:410,exp:8200,occ:60,fila:7,giro:12,m:[.66,.24,.10]},
{id:'tra',tab:'Transbordo',name:'Transbordo',city:'Transbordo',role:'Transferências entre armazéns e clientes da retroárea',prod:260,exp:4900,occ:55,fila:3,giro:44,m:[.10,.85,.05]},
{id:'coo',tab:'Cooperados e Frota',name:'Cooperados e Frota',city:'Cooperados e Frota',role:'Escala de cooperados, caminhões rastreados 24h e produtividade',prod:300,exp:5400,occ:81,fila:4,giro:50,m:[.64,.22,.14]}
];
var S={
normal:{lbl:'Operação Normal',f:{prod:1,exp:1,occ:1,fila:1,giro:1},flags:{}},
navio:{lbl:'Navio Atracado · Descarga em Ritmo Alto',f:{prod:1.24,exp:1.32,occ:1.06,fila:1.7,giro:1.1},flags:{nav:'info',ciclo:'info',coo:'warn'}},
balanca:{lbl:'Fila na Balança · Giro Lento',f:{prod:.86,exp:.82,occ:1.02,fila:2.1,giro:1.38},flags:{bal:'crit',ciclo:'warn'}},
chuva:{lbl:'Chuva no Cais · Granel Parado',f:{prod:.62,exp:.58,occ:1.0,fila:2.4,giro:1.55},flags:{nav:'crit',arm:'warn'}}
};
var MATS=[['Armazém A','Fertilizantes a granel'],['Armazém B','Grãos'],['Armazém C','Farelo e insumos'],['Armazém D','Granel geral'],['Descarga direta','Cliente final'],['Transbordo','Entre armazéns'],['Produtos perigosos','Granel controlado'],['Pátio de espera','Caminhões aguardando']];
var cur='normal',unit='all',selMat=0,paused=false,tick=0,spark=[];
function fmt(n,d){return n.toLocaleString('pt-BR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})}
function wob(i,a){return paused?0:Math.sin(tick*.7+i*1.3)*a+Math.cos(tick*.31+i)*a*.5}
function data(u,i){var f=S[cur].f;
return {prod:Math.max(0,u.prod*f.prod+wob(i,.04)*u.prod),exp:Math.max(0,u.exp*f.exp+wob(i+3,.03)*u.exp),occ:Math.min(98,u.occ*f.occ+wob(i+5,1.2)),fila:Math.max(0,Math.round(u.fila*f.fila+wob(i+7,.6))),giro:Math.max(1,u.giro*f.giro+wob(i+9,1.1))}}
function status(u,i){var fl=S[cur].flags[u.id];if(fl==='crit')return['crit',u.id==='nav'?'Descarga parada no cais':'Fila acima do limite'];if(fl==='warn')return['warn',u.id==='coo'?'Escala no limite':'Giro mais lento'];if(fl==='info')return['info','Ritmo reforçado'];var d=data(u,i);return d.fila>=10?['warn','Fila elevada']:['ok','Operando']}
function idx(id){for(var i=0;i<U.length;i++)if(U[i].id===id)return i;return -1}
function totals(){var t={prod:0,exp:0,occ:0,fila:0,giro:0,n:0,al:0};U.forEach(function(u,i){var d=data(u,i);t.prod+=d.prod;if(u.id==='nav'||u.id==='tra')t.exp+=d.exp;t.occ+=d.occ;t.giro+=d.giro;t.fila+=d.fila;t.n++;var s=status(u,i)[0];if(s==='warn'||s==='crit')t.al++});t.occ/=t.n;return t}
function kpi(label,val,unit,note,cls){return '<div class="kpi '+(cls||'')+'"><span>'+label+'</span><strong>'+val+(unit?'<small>'+unit+'</small>':'')+'</strong><p>'+note+'</p></div>'}
function renderTabs(){
var h='<button class="tab" data-u="all" aria-pressed="'+(unit==='all')+'">Operação Consolidada</button>';
U.forEach(function(u){h+='<button class="tab" data-u="'+u.id+'" aria-pressed="'+(unit===u.id)+'">'+u.tab+'</button>'});
$('tabs').innerHTML=h}
function renderKpis(){
var h='',t=totals(),dn=data(U[0],0);
if(unit==='all'){
$('scopeName').textContent='Operação Consolidada';$('scopeRole').textContent=S[cur].lbl+' · 6 frentes da operação (ilustrativo)';
var ciclo=data(U[1],1).giro+data(U[3],3).giro+data(U[2],2).giro;
h=kpi('Movimentado hoje',fmt(t.exp),'t','Descarga de navios + transbordo, sem duplicar etapas','em')+kpi('Descarga de navios',fmt(dn.exp),'t','Granel retirado do cais no dia')+kpi('Viagens porto → armazém',fmt(Math.round(data(U[1],1).exp/27)),'','Ciclos concluídos (ilustrativo)')+kpi('Tempo médio de ciclo',fmt(ciclo,0),'min','Cais, viagem, balança e descarga',ciclo>150?'warn':'')+kpi('Caminhões em fila',fmt(t.fila),'','Cais, balança e armazéns',t.fila>45?'warn':'')+kpi('Frentes em atenção',t.al+'<small> de 6</small>','','Com alerta de fila, giro ou parada',t.al?'warn':'em');
$('summary').textContent='Resumo simulado: a operação está no cenário "'+S[cur].lbl+'". '+t.al+' frente(s) pedem atenção da Diretoria; as demais seguem dentro da faixa normal.';
}else{var i=idx(unit),u=U[i],st=status(u,i),d=data(u,i);
$('scopeName').textContent=u.name;$('scopeRole').textContent=u.role+' · '+S[cur].lbl;
h=kpi('Movimentado hoje',fmt(d.exp),'t',u.role,'em')+kpi('Ritmo da frente',fmt(d.prod,0),'t/h','Produtividade simulada')+kpi(u.id==='coo'?'Frota em operação':'Ocupação',fmt(d.occ,0),'%',u.id==='coo'?'Caminhões escalados em viagem':'Uso da capacidade da frente')+kpi('Caminhões em fila',fmt(d.fila),'','Aguardando nesta frente',d.fila>=10?'warn':'')+kpi(u.id==='bal'?'Tempo de pesagem':'Tempo médio na etapa',fmt(d.giro,0),'min','Permanência simulada',d.giro>60?'warn':'')+kpi('Status',st[1],'','Cenário atual',st[0]==='crit'||st[0]==='warn'?'warn':'em');
$('summary').textContent='Resumo simulado: '+u.name+', atuação ilustrativa: '+u.role+'. Status no cenário "'+S[cur].lbl+'": '+st[1]+'.';}
$('kpis').innerHTML=h}
function renderUnits(){
$('units').innerHTML=U.map(function(u,i){var st=status(u,i),d=data(u,i);
var body='<dl><div><dt>Movimentado hoje</dt><dd>'+fmt(d.exp)+' t</dd></div><div><dt>'+(u.id==='coo'?'Frota em operação':'Ocupação')+'</dt><dd>'+fmt(d.occ,0)+'%</dd></div><div><dt>Fila</dt><dd>'+d.fila+' cam.</dd></div><div><dt>Tempo</dt><dd>'+fmt(d.giro,0)+' min</dd></div></dl><div class="bar" aria-hidden="true"><b style="width:'+d.occ+'%"></b></div>';
return '<button class="ucard" data-u="'+u.id+'" aria-pressed="'+(unit===u.id)+'"><header><div><h3>'+u.name+'</h3><div class="role">'+u.role+'</div></div><span class="st '+st[0]+'">'+st[1]+'</span></header>'+body+'</button>'}).join('')}
function renderFlow(){
var E=[['Fila no cais',0,'espera'],['Descarga do navio',0,'descarga'],['Balança',3,'pesagem'],['Viagem ao armazém',1,'ciclo'],['Descarga no armazém',2,'retroárea']];
$('flow').innerHTML=E.map(function(e){var d=data(U[e[1]],e[1]),v=e[2]==='espera'?d.fila+' cam.':fmt(d.giro*(e[2]==='ciclo'?1:.6),0)+' min';
return '<div><b>'+e[0]+'</b><span>'+v+'</span><small>'+(e[2]==='espera'?'caminhões aguardando':'tempo médio simulado')+'</small></div>'}).join('')}
var COL=['#00BD50','#FFFFFF','#7FB2DE'];
function bars(rows){
var W=720,H=300,padL=46,padB=64,padT=14,max=0;rows.forEach(function(r){r.vals.forEach(function(v){if(v>max)max=v})});max=max*1.15||1;
var gw=(W-padL-10)/rows.length,bw=Math.min(26,gw/4.2),s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfico comparativo de movimentação por tipo de operação (dados ilustrativos)">';
for(var g=0;g<=4;g++){var y=padT+(H-padT-padB)*g/4;s+='<line x1="'+padL+'" x2="'+(W-10)+'" y1="'+y+'" y2="'+y+'" stroke="rgba(214,220,255,.09)"/><text x="'+(padL-8)+'" y="'+(y+4)+'" fill="#9AA3D6" font-size="11" text-anchor="end">'+fmt(max*(1-g/4))+'</text>'}
rows.forEach(function(r,i){var cx=padL+gw*i+gw/2;r.vals.forEach(function(v,k){var h=(H-padT-padB)*v/max,x=cx+(k-1)*(bw+3)-bw/2;s+='<rect x="'+x+'" y="'+(H-padB-h)+'" width="'+bw+'" height="'+h+'" rx="3" fill="'+COL[k]+'"/>'});
s+='<text x="'+cx+'" y="'+(H-padB+18)+'" fill="#B9C0E6" font-size="11.5" text-anchor="end" transform="rotate(-32 '+cx+' '+(H-padB+18)+')">'+r.name+'</text>'});
return s+'</svg>'}
function renderChart(){
var rows=[],i0=idx(unit);
if(unit==='all'){U.forEach(function(u,i){var d=data(u,i);rows.push({name:u.tab,vals:[d.exp*u.m[0],d.exp*u.m[1],d.exp*u.m[2]]})});$('chartTitle').textContent='Movimentação do dia por frente';$('chartHint').textContent='Toneladas movimentadas por tipo de operação, lado a lado (ilustrativo)'}
else{var u=U[i0],d=data(u,i0),tf=[.16,.22,.26,.21,.15],tn=['06–08h','08–10h','10–12h','12–14h','14–16h'];tn.forEach(function(n,k){var e=d.exp*tf[k]*(1+wob(k+i0,.05));rows.push({name:n,vals:[e*u.m[0],e*u.m[1],e*u.m[2]]})});$('chartTitle').textContent='Movimentação por faixa de turno · '+u.tab;$('chartHint').textContent='Distribuição ilustrativa do movimentado do dia por tipo de operação'}
$('chart').innerHTML=bars(rows);
var tot=[0,0,0];rows.forEach(function(r){r.vals.forEach(function(v,k){tot[k]+=v})});var sum=tot[0]+tot[1]+tot[2]||1;
$('mix').innerHTML=['Descarga de navio','Transbordo retroárea','Entrega direta'].map(function(n,k){return '<div class="mix-row"><span>'+n+'</span><div class="bar"><b style="width:'+(tot[k]/sum*100)+'%;background:'+COL[k]+'"></b></div><b class="v">'+fmt(tot[k]/sum*100,0)+'% · '+fmt(tot[k])+' t</b></div>'}).join('');
var W=320,H=90,mx=Math.max.apply(null,spark)*1.1||1,mn=Math.min.apply(null,spark)*.85;
var pts=spark.map(function(v,i){return (i/(spark.length-1)*W).toFixed(1)+','+(H-6-(v-mn)/(mx-mn||1)*(H-14)).toFixed(1)}).join(' ');
$('spark').innerHTML='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Ritmo de movimentação simulado"><polyline points="'+pts+'" fill="none" stroke="#3DDC84" stroke-width="2.2"/></svg><p class="hint" style="margin:4px 0 0">Atual: '+fmt(spark[spark.length-1],1)+' t/h</p>'}
function matLevel(k){var base=[78,66,59,71,54,48,36,41][k],s=cur==='navio'?8:cur==='chuva'?-6:cur==='balanca'?3:0,off=0;
if(unit!=='all'){off=(idx(unit)-3)*2}
if(k===7&&(cur==='balanca'||cur==='chuva'))s+=30;
return Math.max(8,Math.min(98,base+s+off+wob(k+2,1.5)))}
function renderMats(){
$('mats').innerHTML=MATS.map(function(m,k){var l=matLevel(k),q=(cur==='chuva'&&(k===0||k===1||k===4)),hot=k===7&&l>65;
return '<button class="mat" data-m="'+k+'" aria-pressed="'+(selMat===k)+'"><b>'+m[0]+'</b><small>'+m[1]+'</small><div class="lvl">'+fmt(l,0)+'%</div><div class="bar"><b style="width:'+l+'%"></b></div><span class="st '+(q?'crit':hot?'warn':'ok')+'" style="margin-top:8px">'+(q?'Recebimento parado':hot?'Pátio cheio':'Normal')+'</span></button>'}).join('');
var m=MATS[selMat],l=matLevel(selMat),scope=unit==='all'?'operação consolidada':U[idx(unit)].tab;
var q=(cur==='chuva'&&(selMat===0||selMat===1||selMat===4));
$('matDetail').innerHTML='<strong>'+m[0]+'</strong> · '+m[1]+' · visão: '+scope+'. Ocupação ilustrativa de '+fmt(l,0)+'% (simulada). Fluxo: '+(q?'granel aguardando liberação por chuva no cais (ilustrativo).':'dentro do ritmo previsto (ilustrativo).')+' Situação: '+(cur==='navio'?'descarga de navio em ritmo alto, armazéns recebendo mais viagens.':cur==='balanca'?'pesagem mais lenta segurando o giro dos caminhões.':'sem gargalo imediato.')}
function renderAlerts(){
var A=[],lab={normal:[],
navio:[['info','Descarga de Navios','Navio atracado: descarga em ritmo alto'],['info','Ciclo Porto → Armazém','Viagens extras no ciclo porto → armazém'],['warn','Cooperados e Frota','Escala de cooperados próxima do limite do turno']],
balanca:[['crit','Balança e Pesagem','Fila na balança acima do normal — giro dos caminhões mais lento'],['warn','Ciclo Porto → Armazém','Tempo de ciclo acima da média do turno'],['warn','Operação','Programação de viagens sendo reajustada']],
chuva:[['crit','Descarga de Navios','Chuva no cais: descarga de granel parada'],['warn','Armazéns da Retroárea','Caminhões aguardando no pátio de espera'],['info','Operação','Retomada prevista após liberação do cais (ilustrativo)']]};
(lab[cur]||[]).forEach(function(a){A.push(a)});
if(cur==='normal')A.push(['ok','Operação','Todas as frentes dentro das faixas normais'],['ok','Balança e Pesagem','Pesagens do turno sem divergência de tíquete']);
var list=unit==='all'?A:A.filter(function(a){var u=U[idx(unit)];return a[1]===u.city||a[1]==='Operação'});
if(!list.length)list=[['ok',unit==='all'?'Operação':U[idx(unit)].city,'Sem exceções neste cenário']];
$('alerts').innerHTML=list.map(function(a,k){return '<li data-l="'+a[0]+'"><span class="st '+a[0]+'">'+a[1]+'</span><span>'+a[2]+'</span><time>'+(9+k)+':'+String((12+k*7)%60).padStart(2,'0')+'</time></li>'}).join('');
$('alHint').textContent=(unit==='all'?'Operação inteira':U[idx(unit)].name)+' · '+S[cur].lbl;
var t=totals(),c=data(U[1],1);
$('owner').innerHTML='<div><span>Movimentado hoje</span><b>'+fmt(t.exp)+' t</b></div><div><span>Viagens porto → armazém</span><b>'+fmt(Math.round(c.exp/27))+'</b></div><div><span>Caminhões em fila</span><b>'+fmt(t.fila)+'</b></div><div><span>Frentes em atenção</span><b>'+t.al+' de 6</b></div><div><span>Divergência de pesagem</span><b>'+(cur==='balanca'?'1 tíquete em conferência':'Sem divergência')+'</b></div><div><span>Produção por cooperado</span><b>Por cooperado (conceitual)</b></div>'}
function render(){renderTabs();renderKpis();renderUnits();renderFlow();renderChart();renderMats();renderAlerts();document.querySelectorAll('.scn').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.scn===cur)});
updateClock()}
var fmtClockT=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
function updateClock(){var n=new Date();$('clock').textContent=fmtClockT.format(n).replace(/^24:/,'00:');}
setInterval(updateClock,1000);
function pushSpark(){var v=unit==='all'?totals().prod:data(U[idx(unit)],idx(unit)).prod;spark.push(v);if(spark.length>24)spark.shift()}
function seed(){spark=[];for(var i=0;i<24;i++){tick++;pushSpark()}tick=0}
function setUnit(id){unit=id;seed();render()}
document.addEventListener('click',function(e){var b=e.target.closest('[data-u]');if(b){setUnit(b.dataset.u);return}var m=e.target.closest('[data-m]');if(m){selMat=+m.dataset.m;renderMats();var nb=document.querySelector('[data-m="'+selMat+'"]');if(nb)nb.focus({preventScroll:true})}var s=e.target.closest('.scn');if(s){cur=s.dataset.scn;seed();render()}});
function setPaused(v){paused=v;$('pauseBtn').setAttribute('aria-pressed',v);$('pauseTxt').textContent=v?'Retomar telemetria simulada':'Pausar telemetria simulada';$('pauseIco').textContent=v?'▶':'❚❚';$('liveState').textContent=v?'❚❚ Telemetria simulada pausada':'● Telemetria simulada ativa';document.body.classList.toggle('paused',v)}
$('pauseBtn').addEventListener('click',function(){setPaused(!paused)});
if(reduce)setPaused(true);
(function(){var mo=$('termsModal'),op=$('openTerms'),cl=$('closeTerms');function openM(){mo.hidden=false;cl.focus()}function closeM(){mo.hidden=true;op.focus()}op.addEventListener('click',openM);cl.addEventListener('click',closeM);$('termsBg').addEventListener('click',closeM);document.addEventListener('keydown',function(e){if(mo.hidden)return;if(e.key==='Escape'){closeM()}else if(e.key==='Tab'){e.preventDefault();cl.focus()}})})();
seed();render();
setInterval(function(){if(paused)return;tick++;pushSpark();render()},2200);


/* v2 · central animada, decisão e simulador */

var carga='granel';
var CEN={normal:{cais:['ok','Descarregando'],via:['ok','Em movimento'],bal:['ok','Fluxo normal'],arm:['ok','Recebendo'],txt:'Fluxo contínuo entre cais, via, balança e armazém.'},
navio:{cais:['info','Ritmo alto'],via:['info','Ciclo reforçado'],bal:['ok','Fluxo normal'],arm:['info','Recebendo mais viagens'],txt:'Navio atracado: descarga e viagens em ritmo alto.'},
balanca:{cais:['ok','Descarregando'],via:['warn','Giro lento'],bal:['crit','Fila acima do normal'],arm:['ok','Recebendo'],txt:'Fila na balança: caminhões aguardando pesagem e giro mais lento.'},
chuva:{cais:['crit','Descarga parada'],via:['warn','Parado'],bal:['warn','Sem pesagem'],arm:['warn','Aguardando liberação'],txt:'Chuva no cais: granel parado até a liberação.'}};
var DEC={normal:{p:'Prioridade baixa · manter o ritmo',t:'Manter o ciclo porto → armazém no ritmo atual',d:'Nenhuma frente aparece em estado crítico neste cenário simulado. A Diretoria pode acompanhar por exceção.',a:'Operação',j:'Todas as frentes dentro da faixa normal',n:'Fim do turno',l:[['Conferir a ocupação dos armazéns','Revisar a ocupação ilustrativa dos armazéns A–D antes do próximo navio.'],['Acompanhar a fila da balança','Manter a pesagem sem fila acima do normal.'],['Fechar o dia com o consolidado','Levar movimentado, viagens e filas simuladas ao fechamento da Diretoria.']]},
navio:{p:'Prioridade média · reforçar a escala',t:'Reforçar a escala de cooperados para o ritmo alto da descarga',d:'Com o navio atracado, a descarga e as viagens sobem e a escala de cooperados se aproxima do limite do turno.',a:'Cooperados e Frota',j:'Escala próxima do limite',n:'Durante a descarga',l:[['Confirmar caminhões disponíveis','Checar a escala de cooperados para cobrir as viagens extras.'],['Liberar espaço nos armazéns','Preparar a recepção do granel que sai do cais.'],['Acompanhar o tempo de ciclo','Ver se o ciclo porto → armazém se mantém dentro da média.']]},
balanca:{p:'Prioridade alta · destravar a balança',t:'Reduzir a fila na balança para recuperar o giro dos caminhões',d:'A pesagem mais lenta segura o ciclo porto → armazém e aumenta o tempo de cada viagem.',a:'Balança e Pesagem',j:'Fila acima do normal',n:'Agora',l:[['Reorganizar a chegada à balança','Escalonar a chegada dos caminhões para reduzir a espera.'],['Conferir tíquetes em aberto','Verificar o tíquete em conferência antes de liberar a saída.'],['Reprogramar as viagens','Ajustar a programação do ciclo enquanto o giro estiver lento.']]},
chuva:{p:'Prioridade alta · proteger o granel',t:'Manter o granel protegido e organizar o pátio até liberar o cais',d:'Com chuva no cais, a descarga de granel para e os caminhões aguardam no pátio de espera.',a:'Descarga de Navios',j:'Descarga de granel parada',n:'Até a liberação do cais',l:[['Proteger a carga a granel','Evitar exposição do granel enquanto o cais estiver parado.'],['Organizar o pátio de espera','Acompanhar os caminhões aguardando para evitar acúmulo.'],['Preparar a retomada','Deixar escala e armazéns prontos para retomar após a liberação.']]}};
function setLg(id,v){var e=$(id);e.className='st '+v[0];e.textContent=v[1]}
function renderCena(){var c=CEN[cur];$('cena').dataset.scn=cur;
setLg('lgCais',c.cais);setLg('lgVia',c.via);setLg('lgBal',c.bal);setLg('lgArm',c.arm);
$('cenaState').innerHTML='<span>Cenário: <b>'+S[cur].lbl+'</b></span><span>'+c.txt+'</span><span>'+(paused?'Movimento pausado':'Movimento ativo')+'</span>'}
function renderDec(){var d=DEC[cur],t=totals();
$('decMain').innerHTML='<span class="prio">'+d.p+'</span><h3>'+d.t+'</h3><p>'+d.d+'</p><dl><div><dt>Responsável sugerido</dt><dd>'+d.a+'</dd></div><div><dt>Motivo</dt><dd>'+d.j+'</dd></div><div><dt>Quando</dt><dd>'+d.n+'</dd></div></dl><p style="margin-top:12px;font-size:.82rem">Leitura simulada · '+fmt(t.fila)+' caminhões em fila e '+t.al+' frente(s) em atenção neste cenário. A decisão final é da Diretoria.</p>';
$('decList').innerHTML=d.l.map(function(x){return '<li><div><b>'+x[0]+'</b>'+x[1]+'</div></li>'}).join('')}
var FATOR={normal:1,navio:1.1,balanca:1.38,chuva:1.55};
function renderSim(){var cam=+$('simCam').value,tp=+$('simTempo').value,ct=+$('simCargaT').value;
var ciclo=tp*FATOR[cur]*(cur==='chuva'&&carga==='bobina'?.8:1);
var viagens=cur==='chuva'&&carga==='granel'?0:cam*480/ciclo,ton=viagens*ct;
$('simCamV').textContent=cam;$('simTempoV').textContent=tp+' min';$('simCargaTV').textContent=ct+' t';
$('simViagens').textContent=fmt(viagens,0);$('simTon').textContent=fmt(ton,0)+' t';$('simCiclo').textContent=fmt(ciclo,0)+' min';$('simRitmo').textContent=fmt(ton/8,0)+' t/h';
$('simHint').textContent='Turno de 8 h · '+(carga==='granel'?'granel':'bobinas de aço')+' · cenário '+S[cur].lbl+(cur==='chuva'&&carga==='granel'?' · granel parado pela chuva (ilustrativo)':'');
var msg='Olá, Ricardo. Simulei o ciclo porto → armazém no cockpit da Cotracarg: '+(carga==='granel'?'granel':'bobinas de aço')+', '+cam+' caminhões, ciclo de '+fmt(ciclo,0)+' min, resultado ilustrativo de '+fmt(viagens,0)+' viagens e '+fmt(ton,0)+' t no turno ('+S[cur].lbl+').';
$('ctaWa').href='https://wa.me/5547991722080?text='+encodeURIComponent(msg)}
['simCam','simTempo','simCargaT'].forEach(function(id){$(id).addEventListener('input',renderSim)});
document.addEventListener('click',function(e){var b=e.target.closest('[data-carga]');if(b){carga=b.dataset.carga;document.querySelectorAll('[data-carga]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});renderSim();return}
if(e.target.closest('[data-track]')){var el=e.target.closest('[data-track]');window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'propus_cta',cta:el.dataset.track})}
if(e.target.closest('.scn,[data-u],#pauseBtn')){setTimeout(function(){renderCena();renderDec();renderSim()},0)}});
var _r=render;render=function(){_r();renderCena();renderDec();renderSim()};
renderCena();renderDec();renderSim();


/* v3 · indicadores de movimentação */
var FROTA=150;
function renderMov(){
var co=data(U[5],5),nv=data(U[0],0),t=totals();
var escopo=unit==='all'?null:U[idx(unit)];
var fila=unit==='all'?t.fila:data(escopo,idx(unit)).fila;
var traf=Math.round(FROTA*co.occ/100);
var porto=Math.max(0,Math.round(nv.occ/100*traf-nv.fila));
var occArm=(matLevel(0)+matLevel(1)+matLevel(2)+matLevel(3))/4;
$('mov').dataset.scn=cur;
$('mvTrafN').textContent=fmt(traf);$('mvFilaN').textContent=fmt(fila);$('mvPortoN').textContent=fmt(porto);$('mvArmN').textContent=fmt(occArm,0);
$('mvTrafT').textContent='Cerca de 150 caminhões × '+fmt(co.occ,0)+'% da frota em operação (simulado)';
$('mvFilaT').textContent=(unit==='all'?'Soma das filas das 6 frentes':'Fila em '+escopo.tab)+' · cais, balança e armazéns (simulado)';
$('mvPortoT').textContent='Caminhões trabalhando na descarga do navio (simulado)';
$('mvArmT').textContent='Ocupação média simulada dos armazéns A–D';
var chuva=cur==='chuva';
setLg('mvTrafS',chuva?['warn','Parados pela chuva']:cur==='balanca'?['warn','Giro lento']:cur==='navio'?['info','Ritmo alto']:['ok','Em movimento']);
setLg('mvFilaS',fila>=45||cur==='balanca'||chuva?['warn','Fila elevada']:['ok','Fila normal']);
setLg('mvPortoS',chuva?['crit','Descarga parada']:cur==='navio'?['info','Ritmo alto']:['ok','Descarregando']);
setLg('mvArmS',chuva?['warn','Aguardando liberação']:cur==='navio'?['info','Recebendo mais viagens']:['ok','Recebendo']);
}
var _r3=render;render=function(){_r3();renderMov()};
renderMov();

})();
