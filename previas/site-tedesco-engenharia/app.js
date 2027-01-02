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
