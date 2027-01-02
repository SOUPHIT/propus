
(() => {
'use strict';

// Keep niche artwork visible above existing hero photographs without blocking interaction.
document.querySelectorAll('.dx-hero').forEach(hero=>{
 const art=hero.querySelector('.dx-hero-bg .dx-art');
 if(!art)return;
 const overlay=document.createElement('div');
 overlay.className='dx-hero-overlay';
 overlay.setAttribute('aria-hidden','true');
 overlay.appendChild(art.cloneNode(true));
 hero.appendChild(overlay);
});
// Keep the motion control in the document flow so it never covers calls to action.
const motionControl=document.querySelector('.dx-toggle');
const controlHost=document.querySelector('.dx-credits');
const macroHost=document.getElementById('dx-macro');
if(motionControl&&macroHost){
 const holder=document.createElement('div');holder.className='dx-motion-holder';
 holder.appendChild(motionControl);macroHost.appendChild(holder);
}else if(motionControl&&controlHost)controlHost.appendChild(motionControl);

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches;
const cfgEl=document.getElementById('dx-config');
const cfg=cfgEl?JSON.parse(cfgEl.textContent):{};
const toggle=document.querySelector('.dx-toggle');
function setPaused(v){
 paused=v;
 document.body.classList.toggle('dx-is-paused',v);
 document.querySelectorAll('.dx-ambient,.dx-hero-bg,.dx-hero-overlay,.dx-gallery,.dx-macro').forEach(e=>e.classList.toggle('dx-paused',v));
 if(toggle){toggle.textContent=v?'Ativar movimento':'Pausar movimento';toggle.setAttribute('aria-pressed',String(v));}
 if(v)document.querySelectorAll('.dx-reveal').forEach(e=>e.classList.add('dx-visible'));
}
if(toggle)toggle.addEventListener('click',()=>setPaused(!paused));
reduce.addEventListener?.('change',e=>setPaused(e.matches));

window.dxPhoto=(id,data)=>{
 document.querySelectorAll('img[data-dx-photo]').forEach(im=>{
  if(im.dataset.dxPhoto===id){im.src=data;im.removeAttribute('data-dx-pending');}
 });
};
const loaded=new Set();
function loadPhoto(im){
 const id=im.dataset.dxPhoto;
 if(loaded.has(id))return;
 loaded.add(id);
 const s=document.createElement('script');
 s.src=im.dataset.dxSrc;s.async=true;
 s.onerror=()=>{
   const f=im.closest('figure');
   if(f)f.hidden=true;
   console.warn('Não foi possível carregar a fotografia.');
 };
 document.head.appendChild(s);
}
const photos=[...document.querySelectorAll('img[data-dx-photo]')];
if('IntersectionObserver' in window){
 const pi=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){loadPhoto(e.target);pi.unobserve(e.target)}}),{rootMargin:'250px'});
 photos.forEach(im=>pi.observe(im));
 const ri=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('dx-visible');ri.unobserve(e.target)}}),{threshold:.08});
 document.querySelectorAll('.dx-photos figure,.dx-gallery-copy, main > section:not(.dx-hero):not(.dx-gallery) > div > h2').forEach((e,i)=>{
   if(reduce.matches||e.classList.contains('reveal')||e.closest('.reveal')||e.closest('[hidden]'))return;
   if(e.closest('.panel:not(.active)'))return;
   const r=e.getBoundingClientRect();
   if(r.top<innerHeight && r.bottom>0)return;
   e.classList.add('dx-reveal');ri.observe(e);
 });
 // Safety: reveal observed content if printing or keyboard navigation reaches it.
 document.addEventListener('focusin',e=>{const r=e.target.closest('.dx-reveal');if(r)r.classList.add('dx-visible')});
 addEventListener('beforeprint',()=>document.querySelectorAll('.dx-reveal').forEach(e=>e.classList.add('dx-visible')));
}else photos.forEach(loadPhoto);

const progress=document.querySelector('.dx-progress');
let ticking=false;
function scroll(){
 ticking=false;
 const max=document.documentElement.scrollHeight-innerHeight;
 if(progress)progress.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(scroll)}},{passive:true});
scroll();

const macro=document.getElementById('dx-macro');
if(macro && cfg.kpis){
 const grid=macro.querySelector('.dx-kpis');
 let tick=0,paula=window.dxPaulaData||null;
 const fmt=(n,d=0)=>Number(n).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
 function go(tab){
   if(cfg.type==='paula'){
     if(tab==='kaizen'){
       const d=macro.querySelector('.dx-paula-details');
       if(d){d.open=true;d.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});}
       return;
     }
     const b=[...document.querySelectorAll('header [data-tab]')].find(x=>x.dataset.tab===tab);
     if(b)b.click();
     document.getElementById('tab-root')?.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});
   }else{
     if(typeof window.openTab==='function')window.openTab(tab);
     const el=document.getElementById('tab-'+tab);
     if(el){
       el.querySelectorAll('.dx-reveal').forEach(e=>e.classList.add('dx-visible'));
       el.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});
     }
   }
 }
 function paulaValues(){
   if(!paula)return cfg.kpis;
   const p=paula;
   const k=(label,value,tab,status,unit='')=>({label,value,tab,status,unit});
   return [
    k('Pedidos registrados',p.orders,'pedidos','good'),
    k('Pedidos em andamento',p.active,'pedidos',p.active?'warn':'good'),
    k('Receita lançada',p.revenue,'pedidos','good','R$'),
    k('Margem média',p.margin,'custo',p.margin<30?'warn':'good','%'),
    k('Itens com estoque baixo',p.low,'estoque',p.low?'bad':'good'),
    k('Parceiras cadastradas',p.partners,'parceiras','good'),
    k('Sabores e produtos',p.flavors,'sabores','good'),
    k('Kaizen · ciclos simulados',3,'kaizen','good','/ 5')
   ];
 }
 const statusText={good:'Estável',warn:'Atenção',bad:'Ação necessária'};
 function render(initial){
   const list=cfg.type==='paula'?paulaValues():cfg.kpis;
   list.forEach((item,i)=>{
    let b=grid.children[i];
    if(!b){
      b=document.createElement('button');b.type='button';b.className='dx-kpi';
      b.innerHTML='<span class="dx-kpi-label"></span><strong class="dx-kpi-value"></strong><span class="dx-kpi-status"></span><span class="dx-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="dx-kpi-go">Abrir detalhes →</span>';
      b.addEventListener('click',()=>go(item.tab));
      grid.appendChild(b);
    }
    let v=item.value;
    if(!initial && item.live && cfg.type!=='paula'){
      v=item.value+Math.sin(tick*.9+i)*item.live;
      v=item.dec?Number(v.toFixed(item.dec)):Math.round(v);
    }else if(cfg.type!=='paula' && item.live && tick){
      v=item.value;
    }
    const dec=item.dec||(cfg.type==='paula'&&item.unit==='%'?1:0);
    let text=fmt(v,dec);
    if(item.unit==='R$')text='R$ '+fmt(v,0);
    else if(item.unit==='%')text+='%';
    else if(item.unit)text+=' '+item.unit;
    b.className='dx-kpi '+item.status;
    b.querySelector('.dx-kpi-label').textContent=item.label;
    const val=b.querySelector('.dx-kpi-value');
    if(val.textContent!==text){
      val.textContent=text;
      if(!initial&&!paused){val.classList.remove('dx-tick');void val.offsetWidth;val.classList.add('dx-tick');}
    }
    b.querySelector('.dx-kpi-status').textContent=statusText[item.status]+(item.note?' · '+item.note:'');
    [...b.querySelectorAll('.dx-bars i')].forEach((bar,j)=>{
      bar.style.setProperty('--v',String(.3+.65*Math.abs(Math.sin((j+1)*1.3+i+.7+tick*.35))));
    });
    b.setAttribute('aria-label',item.label+': '+text+'. '+statusText[item.status]+'. Abrir detalhes.');
   });
 }
 render(true);
 if(cfg.type==='paula'){
   const update=()=>{
     const selected=document.querySelector('header [data-tab][aria-selected="true"]');
     macro.hidden=!!selected&&selected.dataset.tab!=='painel';
   };
   document.addEventListener('dx-paula-data',e=>{paula=e.detail;render(false);update()});
   document.querySelectorAll('header [data-tab]').forEach(b=>b.addEventListener('click',()=>setTimeout(update,0)));
   const root=document.getElementById('tab-root');
   if(root)new MutationObserver(update).observe(root,{childList:true});
   update();
 }else{
   document.querySelectorAll('[data-dx-tab]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.dxTab)));
 }
 setInterval(()=>{
   if(paused||document.hidden||reduce.matches)return;
   tick++;render(false);
   const t=macro.querySelector('.dx-updated');
   if(t)t.textContent='Última atualização da demonstração: '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
 },4000);
}
if(reduce.matches)setPaused(true);
})();
