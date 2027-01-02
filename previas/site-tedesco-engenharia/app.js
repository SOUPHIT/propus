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

const services=[{"t": "Projetos", "d": "Projetos de engenharia para planejar novas unidades e adequações de infraestrutura agroindustrial.", "l": ["Planejamento da unidade", "Layout e fluxo operacional", "Silos e armazéns", "Infraestrutura agroindustrial"], "im": "estrutura", "cap": "Foto ilustrativa · Projetos"}, {"t": "Consultoria", "d": "Consultoria para apoiar decisões sobre operação, armazenagem e melhorias da sua unidade.", "l": ["Diagnóstico da necessidade", "Análise de alternativas", "Melhoria de processos", "Orientação técnica"], "im": "bar", "cap": "Foto ilustrativa · Consultoria"}, {"t": "Avaliações", "d": "Avaliação de estruturas e ativos para dar uma base técnica às suas decisões.", "l": ["Levantamento de informações", "Avaliação técnica", "Registro das condições", "Apoio à decisão"], "im": "restaurante", "cap": "Foto ilustrativa · Avaliações"}, {"t": "Due Diligence", "d": "Análise técnica para identificar riscos e pontos de atenção antes de uma aquisição, investimento ou novo projeto.", "l": ["Análise documental", "Condições das estruturas", "Identificação de riscos", "Priorização de pendências"], "im": "hotel", "cap": "Foto ilustrativa · Due Diligence"}, {"t": "Armazenagem agroindustrial", "d": "Engenharia aplicada a silos, unidades de armazenagem de grãos e infraestrutura agroindustrial.", "l": ["Recebimento e expedição", "Secagem e armazenamento", "Silos", "Armazéns graneleiros"], "im": "doce", "cap": "Foto ilustrativa · Armazenagem agroindustrial"}];

$('#menu').addEventListener('click',()=>{const o=$('#nav').classList.toggle('open');$('#nav').classList.toggle('open',o);$('#menu').setAttribute('aria-expanded',String(o))});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
addEventListener('keydown',e=>{if(e.key==='Escape'){$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}});
let selectedService=0;
function service(i){selectedService=i;const s=services[i];$('#service-title').textContent=s.t;$('#service-desc').textContent=s.d;$('#service-list').innerHTML=s.l.map(x=>'<li>'+E(x)+'</li>').join('');$('#service-img').src=TEDESCO_MEDIA[s.im];$('#service-img').alt=s.cap;$('#service-caption').textContent=s.cap;$('#servicepanel').setAttribute('aria-labelledby','st-'+i);$$('[id^=st-]').forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1})}
$$('[id^=st-]').forEach((b,i)=>b.addEventListener('click',()=>service(i)));tabsKeyboard($('[aria-label="Tipos de serviço"]'));service(0);
$('#service-cta').addEventListener('click',()=>{$('#b2b-tipo').value=services[selectedService].t;message()});
let expanded=false;
function gallery(){const list=expanded?OBRAS:OBRAS.slice(0,2);$('#gallery').innerHTML=list.map((o,i)=>'<button class="work" data-photo="'+i+'" data-track="abrir_aplicacao">'+imageTag(o.img,'Foto ilustrativa: '+o.t)+'<span class="workbody"><small>'+(o.c==='estr'?'Registro público':'Aplicação ilustrativa')+'</small><h3>'+E(o.t)+'</h3><p>'+E(o.d)+'</p></span></button>').join('');$('#gallery-count').textContent=list.length+' de '+OBRAS.length+' aplicações e referências. Clique para ver os detalhes.';$('#more').textContent=expanded?'Mostrar menos':'Mostrar todas as aplicações'}
$('#more').addEventListener('click',()=>{expanded=!expanded;gallery()});gallery();

const fields=[['b2b-tipo','Serviço'],['b2b-cidade','Cidade'],['b2b-area','Capacidade ou área'],['b2b-etapa','Etapa'],['b2b-prazo','Prazo desejado']];
function message(){const lines=['Olá, Tedesco Engenharia e Consultoria. Gostaria de solicitar uma proposta.'];fields.forEach(([id,l])=>{const v=$('#'+id).value.trim();if(v)lines.push(l+': '+v)});if(simUsed)lines.push('Estimativa ilustrativa: '+simText());$('#b2b-message').value=lines.join('\n')}
let simUsed=false;
const fmt=n=>n.toLocaleString('pt-BR');
function simText(){return $('#sim-type').value+', '+$('#sim-count').value+' silo(s) de '+fmt(+$('#sim-cap').value)+' toneladas, total de '+fmt(+$('#sim-count').value*+$('#sim-cap').value)+' toneladas'}
function simulate(){
 const n=+$('#sim-count').value,c=+$('#sim-cap').value;
 $('#sim-count-out').textContent=n;$('#sim-cap-out').textContent=fmt(c);$('#sim-total').textContent=fmt(n*c)+' t';
 $('#summary').innerHTML='<div><dt>Objetivo</dt><dd>'+E($('#sim-type').value)+'</dd></div>';
 const w=Math.min(100,340/n-12),gap=(380-n*w)/(n+1),h=75+70*c/10000;
 let svg='<path d="M10 170H390" stroke="#eee" stroke-width="2"/>';
 for(let i=0;i<n;i++){const x=10+gap+i*(w+gap),top=158-h;
 svg+='<path d="M'+x+' '+(top+20)+'L'+(x+w/2)+' '+top+'L'+(x+w)+' '+(top+20)+'V158H'+x+'Z" style="fill:color-mix(in srgb,var(--brand) 45%,transparent);stroke:var(--brand-light)" stroke-width="2"/><path d="M'+x+' '+(top+40)+'H'+(x+w)+'M'+x+' 140H'+(x+w)+'M'+(x+8)+' 158V170M'+(x+w-8)+' 158V170" style="stroke:var(--brand-light)" fill="none" stroke-width="2"/>'}
 $('#blueprint').innerHTML=svg;
}
$('#simulador').addEventListener('input',()=>{simulate();if(simUsed)message()});simulate();
$('#sim-use').addEventListener('click',()=>{simUsed=true;$('#b2b-tipo').value='Armazenagem agroindustrial';$('#b2b-area').value=fmt(+$('#sim-count').value*+$('#sim-cap').value)+' toneladas';message();location.hash='orcamento'});
$('#b2b-form').addEventListener('input',message);$('#b2b-form').addEventListener('change',message);message();
$('#b2b-form').addEventListener('submit',e=>{e.preventDefault();const err=$('#b2b-error');err.hidden=true;
 for(const [id,l] of fields){const el=$('#'+id);if(el.required&&!el.value.trim()){err.textContent='Preencha o campo: '+l+'.';err.hidden=false;el.focus();return}}
 message();$('#b2b-message').focus();$('#copy-status').textContent='Mensagem pronta. Copie o texto e envie pelo Instagram.';
});
$('#copy-message').addEventListener('click',async()=>{const t=$('#b2b-message');try{await navigator.clipboard.writeText(t.value);$('#copy-status').textContent='Mensagem copiada.'}catch(e){t.focus();t.select();$('#copy-status').textContent='Texto selecionado. Copie a mensagem para enviá-la.'}});


(function(){
 const links=["https://wa.me/5547999674702?text=Ol%C3%A1%2C%20Tedesco%20Engenharia%20e%20Consultoria.%20Gostaria%20de%20solicitar%20uma%20proposta%20de%20projeto.%0A%0ATipo%20de%20projeto%20%28nova%20unidade%2C%20amplia%C3%A7%C3%A3o%20ou%20adequa%C3%A7%C3%A3o%29%3A%20%0ACultura%20ou%20produto%3A%20%0ACapacidade%20desejada%20%28toneladas%2Fsacas%29%3A%20%0ALocaliza%C3%A7%C3%A3o%20%28cidade%2FUF%29%3A%20%0APrazo%20desejado%3A%20%0ADocumentos%20dispon%C3%ADveis%20%28matr%C3%ADcula%2C%20projetos%20existentes%2C%20licen%C3%A7as%2C%20laudos%29%3A", "https://wa.me/5547999674702?text=Ol%C3%A1%2C%20Tedesco%20Engenharia%20e%20Consultoria.%20Gostaria%20de%20solicitar%20uma%20consultoria.%0A%0ADesafio%20ou%20melhoria%20que%20procuro%3A%20%0ACultura%20ou%20produto%3A%20%0ACapacidade%20atual%20%28toneladas%2Fsacas%29%3A%20%0ALocaliza%C3%A7%C3%A3o%20%28cidade%2FUF%29%3A%20%0APrazo%20desejado%20para%20a%20consultoria%3A%20%0ADocumentos%20dispon%C3%ADveis%20%28matr%C3%ADcula%2C%20projetos%20existentes%2C%20licen%C3%A7as%2C%20laudos%2C%20registros%20da%20opera%C3%A7%C3%A3o%29%3A", "https://wa.me/5547999674702?text=Ol%C3%A1%2C%20Tedesco%20Engenharia%20e%20Consultoria.%20Gostaria%20de%20solicitar%20uma%20avalia%C3%A7%C3%A3o.%0A%0AFinalidade%20da%20avalia%C3%A7%C3%A3o%20%28compra%2C%20venda%2C%20seguro%2C%20invent%C3%A1rio%20ou%20outra%29%3A%20%0ATipo%20de%20bem%20%28silo%2C%20armaz%C3%A9m%2C%20terreno%2C%20im%C3%B3vel%20ou%20equipamento%29%3A%20%0ACultura%20ou%20produto%20relacionado%2C%20se%20aplic%C3%A1vel%3A%20%0ACapacidade%20aproximada%20%28toneladas%2Fsacas%29%2C%20se%20aplic%C3%A1vel%3A%20%0ALocaliza%C3%A7%C3%A3o%20%28cidade%2FUF%29%3A%20%0APrazo%20desejado%20para%20receber%20a%20avalia%C3%A7%C3%A3o%3A%20%0ADocumentos%20dispon%C3%ADveis%20%28matr%C3%ADcula%2C%20projetos%20existentes%2C%20licen%C3%A7as%2C%20laudos%20anteriores%2C%20notas%20fiscais%29%3A", "https://wa.me/5547999674702?text=Ol%C3%A1%2C%20Tedesco%20Engenharia%20e%20Consultoria.%20Gostaria%20de%20solicitar%20uma%20due%20diligence.%0A%0AFinalidade%20%28aquisi%C3%A7%C3%A3o%2C%20investimento%20ou%20outro%20projeto%29%3A%20%0AUnidade%20ou%20ativos%20a%20analisar%3A%20%0ACultura%20ou%20produto%3A%20%0ACapacidade%20%28toneladas%2Fsacas%29%3A%20%0ALocaliza%C3%A7%C3%A3o%20%28cidade%2FUF%29%3A%20%0APrazo%20da%20negocia%C3%A7%C3%A3o%20ou%20do%20relat%C3%B3rio%3A%20%0ADocumentos%20dispon%C3%ADveis%20%28matr%C3%ADcula%2C%20projetos%20existentes%2C%20licen%C3%A7as%2C%20laudos%2C%20autoriza%C3%A7%C3%B5es%20ambientais%29%3A", "https://wa.me/5547999674702?text=Ol%C3%A1%2C%20Tedesco%20Engenharia%20e%20Consultoria.%20Gostaria%20de%20conversar%20sobre%20armazenagem%20e%20infraestrutura%20agroindustrial.%0A%0ATipo%20de%20estrutura%20%28silos%2C%20armaz%C3%A9m%2C%20secagem%2C%20recebimento%20ou%20expedi%C3%A7%C3%A3o%29%3A%20%0ACultura%20ou%20produto%3A%20%0ACapacidade%20necess%C3%A1ria%20%28toneladas%2Fsacas%29%3A%20%0ALocaliza%C3%A7%C3%A3o%20%28cidade%2FUF%29%3A%20%0APrazo%20desejado%3A%20%0ADocumentos%20dispon%C3%ADveis%20%28matr%C3%ADcula%2C%20projetos%20existentes%2C%20licen%C3%A7as%2C%20laudos%29%3A"], names=["Projetos", "Consultoria", "Avaliações", "Due Diligence", "Armazenagem e Infraestrutura Agroindustrial"];
 const steps=[["Consulta inicial", "Reúna as informações sobre a sua unidade: cultura ou produto, capacidade, localização e prazo.", "Leve uma descrição da necessidade e indique o que espera do trabalho.", "restaurante", "Receber as informações iniciais"], ["Análise de documentos", "Organize os documentos que já possui para facilitar a análise técnica.", "Podem ajudar: matrícula, projetos existentes, licenças e laudos anteriores.", "bar", "Analisar documentos disponíveis"], ["Definição do escopo", "Alinhe com a engenharia o serviço, as informações necessárias e as entregas previstas.", "O escopo, o prazo e o valor são definidos individualmente, conforme a demanda.", "estrutura", "Definir escopo e entregas"], ["Desenvolvimento e entrega", "O trabalho segue o escopo combinado, com apresentação dos resultados ou do projeto.", "Use o resultado para planejar a unidade, melhorar a operação ou tomar uma decisão.", "hotel", "Apresentar resultados"]];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=()=>!reduce.matches&&!document.documentElement.classList.contains('motion-off');
 let current=0;
 const stepImage=$('.ix-step-img');
 function setStep(i){
  current=Math.max(0,Math.min(steps.length-1,i));
  const s=steps[current];
  $('#ix-step-count').textContent='Etapa '+(current+1)+' de '+steps.length;
  $('#ix-step-title').textContent=s[0];
  $('#ix-step-text').textContent=s[1];
  $('#ix-step-tip').textContent=s[2];
  stepImage.src=TEDESCO_MEDIA[s[3]];stepImage.removeAttribute('data-img');
  stepImage.alt='Fotografia ilustrativa · '+s[4];
  $('#ix-progress').style.width=((current+1)/steps.length*100)+'%';
  $('#ix-prev').disabled=current===0;
  $('#ix-next').textContent=current===steps.length-1?'Reiniciar etapas':'Próxima etapa →';
  $$('.ix-step').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current)));
  const copy=$('.ix-step-copy');copy.classList.remove('ix-enter');
  if(motion()){void copy.offsetWidth;copy.classList.add('ix-enter')}
 }
 $$('.ix-step').forEach((b,i)=>b.addEventListener('click',()=>setStep(i)));
 $('#ix-prev').addEventListener('click',()=>setStep(current-1));
 $('#ix-next').addEventListener('click',()=>setStep(current===steps.length-1?0:current+1));
 setStep(0);

 const panel=$('#servicepanel');
 const sw=document.createElement('a');
 sw.className='btn ix-service-wa';sw.id='ix-service-wa';sw.target='_blank';sw.rel='noopener';
 sw.textContent='Conversar no WhatsApp →';sw.dataset.track='whatsapp_servico_selecionado';
 panel.appendChild(sw);
 const baseService=service;
 service=function(i){
  baseService(i);sw.href=links[i];sw.setAttribute('aria-label','Falar pelo WhatsApp sobre '+names[i]);
  panel.classList.remove('ix-enter');
  if(motion()){void panel.offsetWidth;panel.classList.add('ix-enter')}
 };
 service(selectedService);

 const stats=$('.ix-stats');
 function count(){
  if(!motion())return;
  $$('[data-count]').forEach(el=>{
   const end=+el.dataset.count,start=el.dataset.raw?end-20:0,t0=performance.now();
   function tick(t){
    const q=motion()?Math.min(1,(t-t0)/1100):1;
    el.textContent=String(Math.round(start+(end-start)*(1-Math.pow(1-q,3))));
    if(q<1)requestAnimationFrame(tick);
   }
   requestAnimationFrame(tick);
  });
 }
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();count()}},{threshold:.25});
  io.observe(stats);
  $$('.ix-contact,.ix-step-panel,.ix-stats,.work').forEach(el=>{
   if(el.classList.contains('reveal'))return;
   el.classList.add('ix-reveal');
   if(!motion())el.classList.add('ix-visible');
   const ro=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){el.classList.add('ix-visible');ro.disconnect(el)}});
   ro.observe(el);
  });
 }

 $$('#gallery').forEach(g=>g.addEventListener('pointerdown',e=>{
  const card=e.target.closest('.work');if(!card)return;
  $$('#gallery .work').forEach(c=>c.classList.toggle('ix-tapped',c===card));
 }));

 const fields=$('#simulador .fields');
 const extra=document.createElement('div');extra.className='full ix-scope';
 extra.innerHTML='<label for="ix-crop">Cultura ou produto</label><select id="ix-crop"><option>Soja</option><option>Milho</option><option>Trigo</option><option>Outro produto</option></select><fieldset><legend>Necessidades adicionais · simulação</legend><label><input type="checkbox" value="Revisão de documentos"> Revisão de documentos</label><label><input type="checkbox" value="Análise de fluxo e layout"> Análise de fluxo e layout</label><label><input type="checkbox" value="Vistoria técnica"> Vistoria técnica</label></fieldset>';
 fields.insertBefore(extra,$('#sim-use').parentElement);
 const simWa=document.createElement('a');
 simWa.id='ix-sim-wa';simWa.className='btn ix-sim-wa';simWa.target='_blank';simWa.rel='noopener';
 simWa.dataset.track='whatsapp_simulador';simWa.textContent='Enviar simulação pelo WhatsApp →';
 const holder=document.createElement('div');holder.className='full';holder.appendChild(simWa);
 fields.insertBefore(holder,$('#sim-use').parentElement.nextSibling);

 const baseText=simText,baseSimulate=simulate;
 simText=function(){
  const tons=+$('#sim-count').value*+$('#sim-cap').value;
  const selected=[...extra.querySelectorAll('input:checked')].map(x=>x.value);
  return baseText()+'; '+fmt(Math.round(tons*1000/60))+' sacas de 60 kg; cultura/produto: '+$('#ix-crop').value+'; necessidades adicionais: '+(selected.length?selected.join(', '):'nenhuma selecionada');
 };
 simulate=function(){
  baseSimulate();
  const tons=+$('#sim-count').value*+$('#sim-cap').value;
  const selected=[...extra.querySelectorAll('input:checked')].map(x=>x.value);
  const suggested=$('#sim-type').value==='Avaliação de unidade existente'?'Avaliações':'Projetos ou armazenagem agroindustrial';
  $('#summary').innerHTML='<div><dt>Objetivo</dt><dd>'+E($('#sim-type').value)+'</dd></div><div><dt>Sacas de 60 kg · simulação</dt><dd>'+fmt(Math.round(tons*1000/60))+'</dd></div><div><dt>Cultura ou produto</dt><dd>'+E($('#ix-crop').value)+'</dd></div><div><dt>Escopo sugerido · simulação</dt><dd>'+E([suggested,...selected].join(' + '))+'</dd></div>';
  simWa.href='https://wa.me/5547999674702?text='+encodeURIComponent('Olá, Tedesco Engenharia e Consultoria. Fiz uma simulação no site.\n\n'+simText()+'\nLocalização (cidade/UF): \nPrazo desejado: \nDocumentos disponíveis (matrícula, projetos existentes, licenças, laudos): ');
 };
 $('#simulador').addEventListener('change',()=>{simulate();if(simUsed)message()});
 simulate();

 const baseMessage=message;
 message=function(){
  baseMessage();
  let text=$('#b2b-message').value;
  const v=$('#b2b-tipo').value;
  if(v){
   const i=services.findIndex(s=>s.t===v);
   if(i>=0)text=linesFor(i)+'\n\nDados informados no formulário:\n'+text.split('\n').slice(1).join('\n');
  }else text+='\n\nCultura ou produto: \nDocumentos disponíveis (matrícula, projetos existentes, licenças, laudos): ';
  $('#b2b-whatsapp').href='https://wa.me/5547999674702?text='+encodeURIComponent(text);
 };
 function linesFor(i){return decodeURIComponent(links[i].split('?text=')[1])}
 $('#b2b-whatsapp').addEventListener('click',()=>message());
 message();

 for(const a of $$('footer .footlinks a')){
  if(a.closest('footer')){
   const f=document.createElement('p');
   f.innerHTML='<a href="'+E(links[0])+'" target="_blank" rel="noopener" data-track="whatsapp_rodape">WhatsApp (47) 99967-4702</a><br><small>Número a confirmar nesta prévia.</small>';
   a.closest('.footgrid > div').insertBefore(f,a.closest('.footlinks'));
   break;
  }
 }
})();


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
