(function(){
window.propusEvents=[];
window.propusTrack=function(name,detail){
  var evt={event:name,detail:detail||'',ts:Date.now()};
  window.propusEvents.push(evt);
  if(typeof window.gtag==='function') window.gtag('event',name,{event_label:detail||''});
  if(Array.isArray(window.dataLayer)) window.dataLayer.push(evt);
};
document.querySelectorAll('[data-track]').forEach(function(el){
  el.addEventListener('click',function(){window.propusTrack(el.getAttribute('data-track'),el.textContent.trim().slice(0,48));});
});
var toggle=document.getElementById('menuToggle'),mNav=document.getElementById('mobile-nav');
if(toggle&&mNav){
  toggle.addEventListener('click',function(){var o=mNav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(o));});
  mNav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mNav.classList.remove('open');toggle.setAttribute('aria-expanded','false');});});
}
var modal=document.getElementById('termsModal'),openBtn=document.getElementById('openTerms'),closeBtn=document.getElementById('closeTerms');
if(modal&&openBtn&&closeBtn){
  openBtn.addEventListener('click',function(){modal.showModal();});
  closeBtn.addEventListener('click',function(){modal.close();});
  modal.addEventListener('click',function(e){if(e.target===modal) modal.close();});
}
var state={op:'descarga',vol:5000,veh:37,win:24};
var opMeta={
  descarga:{name:'Descarga de navio',cycle:2.0,badges:['Monitoramento 24h','IMA/SC (LAC)','Line-up Porto SFS','Prontidão Ambiental']},
  carga:{name:'Carga / Embarque',cycle:2.0,badges:['Monitoramento 24h','IMA/SC (LAC)','Integração Portuária','Auditoria Compliance']},
  transbordo:{name:'Transbordo retroárea',cycle:1.4,badges:['Giro Rápido Retroárea','Monitoramento 24h','IMA/SC (LAC)','Balança & Controle']},
  perigoso:{name:'Produto perigoso / controlado',cycle:2.5,badges:['IBAMA Produtos Perigosos','Exército Brasileiro (CR)','Polícia Federal (CLF)','IMA/SC + Resposta Rápida']},
  interestadual:{name:'Rota interestadual',cycle:6.0,badges:['ANTT / CNAE Interestadual','IBAMA Regularidade','Rastreamento 24h','SFS · Itapoá · Imbituba']}
};
var volRange=document.getElementById('volRange'),volLabel=document.getElementById('volLabel');
function updateSim(){
  var m=opMeta[state.op],trips=Math.ceil(state.vol/state.veh),rate=Math.round(state.vol/state.win);
  var tpt=Math.max(1,Math.floor(state.win/m.cycle)),trucks=Math.min(150,Math.max(1,Math.ceil(trips/tpt)));
  volLabel.textContent=state.vol.toLocaleString('pt-BR')+' t';
  document.getElementById('simTitle').textContent=m.name+' · '+state.vol.toLocaleString('pt-BR')+' t em '+state.win+'h';
  document.getElementById('resTrips').textContent=trips.toLocaleString('pt-BR');
  document.getElementById('resTrucks').textContent=trucks.toLocaleString('pt-BR');
  document.getElementById('resRate').textContent=rate.toLocaleString('pt-BR')+' t/h';
  document.getElementById('resCycle').textContent='~'+String(m.cycle).replace('.',',')+'h';
  document.getElementById('resBadges').innerHTML=m.badges.map(function(b){return '<span class="res-badge">'+b+'</span>';}).join('');
  var msg='Olá, Cotracarg! Simulei uma operação no site: '+m.name+', volume de '+state.vol.toLocaleString('pt-BR')+' t, janela de '+state.win+'h, veículo de ~'+state.veh+' t ('+trips+' viagens estimadas / ~'+trucks+' caminhões). Podemos conversar?';
  document.getElementById('simWaBtn').href='https://wa.me/5547992656826?text='+encodeURIComponent(msg);
}
document.querySelectorAll('[data-op]').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('[data-op]').forEach(function(b){b.setAttribute('aria-pressed','false');});btn.setAttribute('aria-pressed','true');state.op=btn.getAttribute('data-op');updateSim();window.propusTrack('simulador_operacao',state.op);});});
document.querySelectorAll('[data-veh]').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('[data-veh]').forEach(function(b){b.setAttribute('aria-pressed','false');});btn.setAttribute('aria-pressed','true');state.veh=Number(btn.getAttribute('data-veh'));updateSim();});});
document.querySelectorAll('[data-win]').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('[data-win]').forEach(function(b){b.setAttribute('aria-pressed','false');});btn.setAttribute('aria-pressed','true');state.win=Number(btn.getAttribute('data-win'));updateSim();});});
if(volRange) volRange.addEventListener('input',function(){state.vol=Number(volRange.value);updateSim();});
updateSim();
})();
(function(){
"use strict";
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var saveData=navigator.connection&&navigator.connection.saveData;
var PARTS={"hero-cotracarg-mp4":4,"hero-cotracarg-webm":4,"operacao-cotracarg-mp4":4,"operacao-cotracarg-webm":4};
var cache={};

function loadVideoBlob(baseName){
  var testEl=document.createElement("video");
  var useMp4=testEl.canPlayType('video/mp4; codecs="avc1.42E01E"')!=="";
  var key=baseName+(useMp4?"-mp4":"-webm");
  var mime=useMp4?"video/mp4":"video/webm";
  if(cache[key]) return cache[key];
  var jobs=[];
  for(var i=0;i<PARTS[key];i++){
    (function(idx){
      jobs.push(fetch("media/"+key+".b64."+idx+".txt").then(function(r){
        if(!r.ok) throw new Error("HTTP "+r.status);
        return r.text();
      }));
    })(i);
  }
  cache[key]=Promise.all(jobs).then(function(parts){
    var b64=parts.join("").replace(/\s+/g,"");
    var bin=atob(b64);
    var arr=new Uint8Array(bin.length);
    for(var j=0;j<bin.length;j++) arr[j]=bin.charCodeAt(j);
    return URL.createObjectURL(new Blob([arr],{type:mime}));
  });
  return cache[key];
}

function attachVideo(el,baseName,btnId){
  if(!el||reduce||saveData) return;
  loadVideoBlob(baseName).then(function(url){
    el.src=url;
    el.muted=true;
    el.playsInline=true;
    el.loop=true;
    var p=el.play();
    if(p&&p.catch) p.catch(function(){});
    el.classList.add("vid-ready");var prev=el.previousElementSibling;if(prev&&prev.tagName==="IMG")prev.style.opacity="0";
    var btn=document.getElementById(btnId);
    if(btn){
      btn.addEventListener("click",function(){
        if(el.paused){el.play();btn.textContent="Pausar vídeo";btn.setAttribute("aria-pressed","false");}
        else{el.pause();btn.textContent="Reproduzir vídeo";btn.setAttribute("aria-pressed","true");}
      });
    }
  }).catch(function(){});
}

// Hero video imediato
attachVideo(document.getElementById("heroVideo"),"hero-cotracarg","heroVidToggle");

// Operacao video lazy-load via IntersectionObserver
var opVid=document.getElementById("opVideo");
if(opVid&&!reduce&&!saveData){
  if("IntersectionObserver" in window){
    var vio=new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(en.isIntersecting){attachVideo(opVid,"operacao-cotracarg","opVidToggle");vio.disconnect();}
      });
    },{rootMargin:"220px 0px"});
    vio.observe(opVid);
  } else {
    attachVideo(opVid,"operacao-cotracarg","opVidToggle");
  }
}

// Parallax suave GPU-only no hero
var heroMedia=document.getElementById("heroParallax");
if(heroMedia&&!reduce){
  var ticking=false;
  window.addEventListener("scroll",function(){
    if(!ticking){
      window.requestAnimationFrame(function(){
        var y=Math.min(window.scrollY,700);
        heroMedia.style.transform="translate3d(0,"+(y*0.16).toFixed(1)+"px,0) scale(1.04)";
        ticking=false;
      });
      ticking=true;
    }
  },{passive:true});
}

// Contadores animados
function animateCounter(el){
  var target=parseFloat(el.getAttribute("data-count"));
  var decimals=parseInt(el.getAttribute("data-dec")||"0",10);
  var prefix=el.getAttribute("data-prefix")||"";
  var suffix=el.getAttribute("data-suffix")||"";
  if(reduce){
    el.textContent=prefix+target.toLocaleString("pt-BR",{minimumFractionDigits:decimals,maximumFractionDigits:decimals})+suffix;
    return;
  }
  var start=performance.now(),dur=1150;
  function step(now){
    var t=Math.min(1,(now-start)/dur);
    var ease=1-Math.pow(1-t,3);
    var val=target*ease;
    el.textContent=prefix+val.toLocaleString("pt-BR",{minimumFractionDigits:decimals,maximumFractionDigits:decimals})+suffix;
    if(t<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
var counters=document.querySelectorAll("[data-count]");
if(counters.length){
  if("IntersectionObserver" in window){
    var cio=new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(en.isIntersecting){animateCounter(en.target);cio.unobserve(en.target);}
      });
    },{threshold:0.25});
    counters.forEach(function(c){cio.observe(c);});
  } else {
    counters.forEach(animateCounter);
  }
}

// Player discreto de 3 musicas (YouTube embed oficial — SO toca ao clicar!)
var TRACKS=[
  {id:"7t1kcoPi9F9ZNWbcz88mNJ",role:"Caminhoneiros",title:"Pós (Ao Vivo)",artist:"Felipe & Rodrigo",why:"#1 sertanejo / #2 geral no Top 50 Spotify Brasil (dez/2026)."},
  {id:"5yRYvaNlNqACRtwbh2ISit",role:"Equipe de Transportadora",title:"Eu Te Seguro",artist:"Panda",why:"#1 mais ouvida no Brasil em 2026 (Pro-Música/BMAT)."},
  {id:"0t5Wz09EuMPyacUZ0OqIaH",role:"Gestores & Empresários",title:"Sparks",artist:"Coldplay",why:"#2 mundial em foco e produtividade executiva (Tide Business)."}
];
var fab=document.getElementById("radioFab");
var panel=document.getElementById("radioPanel");
var closeRadio=document.getElementById("radioClose");
var frameWrap=document.getElementById("radioEmbedWrap");
var nowLabel=document.getElementById("radioNow");
var listWrap=document.getElementById("radioList");
var activeIdx=-1;

function playTrack(idx){
  activeIdx=idx;
  var t=TRACKS[idx];
  nowLabel.textContent="Tocando: "+t.title+" — "+t.artist;
  frameWrap.innerHTML='<iframe width="100%" height="152" style="border-radius:12px" loading="lazy" src="https://open.spotify.com/embed/track/'+t.id+'?utm_source=generator&theme=0" title="'+t.title+' - '+t.artist+'" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
  frameWrap.style.display="block";
  listWrap.querySelectorAll(".track-btn").forEach(function(b,i){
    b.setAttribute("aria-pressed",i===idx?"true":"false");
  });
  if(window.propusTrack) window.propusTrack("radio_play",t.role+": "+t.title);
}

if(fab&&panel&&listWrap){
  listWrap.innerHTML=TRACKS.map(function(t,i){
    return '<button type="button" class="track-btn" data-idx="'+i+'" aria-pressed="false">'
      +'<span class="t-role">'+t.role+'</span>'
      +'<strong>'+t.title+' · '+t.artist+'</strong>'
      +'<span class="t-why">'+t.why+'</span>'
      +'</button>';
  }).join("");
  listWrap.querySelectorAll(".track-btn").forEach(function(btn){
    btn.addEventListener("click",function(){playTrack(Number(btn.getAttribute("data-idx")));});
  });
  fab.addEventListener("click",function(){
    var open=panel.classList.toggle("open");
    fab.setAttribute("aria-expanded",String(open));
  });
  if(closeRadio){
    closeRadio.addEventListener("click",function(){
      panel.classList.remove("open");
      fab.setAttribute("aria-expanded","false");
    });
  }
}
})();