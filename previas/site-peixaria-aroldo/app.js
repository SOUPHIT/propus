(function(){
"use strict";
// Hydrate all bundled real images (100% original WebP data URIs)
var IMGS=window.AROLDO_IMGS||{};
function imgUrl(k){return IMGS[k]||("assets/"+k);}
document.querySelectorAll("[data-img]").forEach(function(el){el.src=imgUrl(el.getAttribute("data-img"));});
document.querySelectorAll("[data-poster]").forEach(function(el){el.poster=imgUrl(el.getAttribute("data-poster"));});
var fav=document.getElementById("favLink");if(fav&&IMGS["logo-aroldo.webp"])fav.href=IMGS["logo-aroldo.webp"];

window.propusEvents=[];
window.propusTrack=function(name,detail){
  var evt={event:name,detail:detail||"",ts:Date.now()};
  window.propusEvents.push(evt);
  if(typeof window.gtag==="function") window.gtag("event",name,{event_label:detail||""});
  if(Array.isArray(window.dataLayer)) window.dataLayer.push(evt);
};
document.querySelectorAll("[data-track]").forEach(function(el){
  el.addEventListener("click",function(){window.propusTrack(el.getAttribute("data-track"),el.textContent.trim().slice(0,48));});
});

// Mobile menu
var toggle=document.getElementById("menuToggle"),mNav=document.getElementById("mobile-nav");
if(toggle&&mNav){
  toggle.addEventListener("click",function(){var o=mNav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(o));});
  mNav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){mNav.classList.remove("open");toggle.setAttribute("aria-expanded","false");});});
}

// Terms modal
var modal=document.getElementById("termsModal"),openBtn=document.getElementById("openTerms"),closeBtn=document.getElementById("closeTerms");
if(modal&&openBtn&&closeBtn){
  openBtn.addEventListener("click",function(){modal.showModal();});
  closeBtn.addEventListener("click",function(){modal.close();});
  modal.addEventListener("click",function(e){if(e.target===modal) modal.close();});
}

// Catalog (100% real products photographed on @peixariadoaroldo)
var WA_NUM="5547999592237";
var PRODUCTS=[
  {id:"salmao",cat:"peixes",tag:"Peixes",name:"Filé de Salmão com Pele",img:imgUrl("prod-salmao.webp"),desc:"Embalado a vácuo. Ideal para assar no forno ou grelhar — a pele protege contra ressecamento e realça o sabor.",priceLabel:"Consulte o valor do dia",options:["500g","1 kg","Peça inteira (~1,5 kg)"]},
  {id:"camarao-7barbas",cat:"camaroes",tag:"Camarões",name:"Camarão 7 Barbas Limpo",img:imgUrl("prod-camarao-7barbas.webp"),desc:"Tamanho pequeno e sabor intenso — o preferido para pastéis, tortas, risotos, bobó e molhos de frutos do mar.",priceLabel:"Consulte o valor do dia",options:["500g","1 kg","2 kg"]},
  {id:"camarao-empanado",cat:"empanados",tag:"Empanados",name:"Camarão 7 Barbas Empanado",img:imgUrl("prod-camarao-empanado.webp"),desc:"Já temperado e empanado em farinhas selecionadas, congelado individualmente. Pronto em minutos na airfryer ou frigideira.",priceLabel:"Ref. postagem: R$ 29,99 / 500g (confirmar)",options:["500g","1 kg","2x 500g"]},
  {id:"isca-peixe",cat:"empanados",tag:"Empanados",name:"Isca de Peixe Empanada",img:imgUrl("prod-isca-peixe.webp"),desc:"Bandeja prática e crocante para petiscos de fim de semana, praia ou almoço rápido com a família.",priceLabel:"Consulte o valor do dia",options:["Bandeja 500g","2 bandejas (1 kg)"]},
  {id:"carne-siri",cat:"frutos",tag:"Frutos do Mar",name:"Carne Pura de Siri",img:imgUrl("prod-carne-siri.webp"),desc:"Selecionada e pronta para rechear casquinhas, bolinhos, empadas, salgados e risotos litorâneos.",priceLabel:"Consulte o valor do dia",options:["Pacote 500g","1 kg"]},
  {id:"adega-conservas",cat:"adega",tag:"Adega & Empório",name:"Conservas, Palmitos & Molhos",img:imgUrl("prod-adega-conservas.webp"),desc:"Linha de palmitos, azeitonas, molhos e acompanhamentos selecionados na prateleira da loja para completar seu prato.",priceLabel:"Consulte opções da semana",options:["1 unidade (combinar)","Kit 2 itens","Kit 3 itens"]}
];

var cart=[];
var storeGrid=document.getElementById("storeGrid");
function renderStore(cat){
  if(!storeGrid) return;
  var list=cat==="todos"?PRODUCTS:PRODUCTS.filter(function(p){return p.cat===cat;});
  storeGrid.innerHTML=list.map(function(p){
    var opts=p.options.map(function(o){return '<option value="'+o+'">'+o+'</option>';}).join("");
    return '<article class="prod-card" data-id="'+p.id+'">'+
      '<div class="prod-img-wrap"><img src="'+p.img+'" alt="'+p.name+' — Peixaria do Aroldo" width="480" height="360" loading="lazy"><span class="prod-tag">'+p.tag+'</span></div>'+
      '<div class="prod-body"><h3>'+p.name+'</h3><p>'+p.desc+'</p><span class="prod-price">'+p.priceLabel+'</span>'+
      '<div class="prod-controls"><select class="prod-select" aria-label="Peso ou porção de '+p.name+'">'+opts+'</select>'+
      '<button type="button" class="prod-add" data-add="'+p.id+'">+ Carrinho</button></div></div></article>';
  }).join("");
  storeGrid.querySelectorAll("[data-add]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var card=btn.closest(".prod-card");
      var pid=btn.getAttribute("data-add");
      var opt=card.querySelector(".prod-select").value;
      addToCart(pid,opt,1);
      btn.textContent="Adicionado ✓";
      setTimeout(function(){btn.textContent="+ Carrinho";},1100);
    });
  });
}
renderStore("todos");

document.querySelectorAll(".filter-btn").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll(".filter-btn").forEach(function(b){b.setAttribute("aria-pressed","false");});
    btn.setAttribute("aria-pressed","true");
    renderStore(btn.getAttribute("data-cat"));
    window.propusTrack("loja_filtro",btn.getAttribute("data-cat"));
  });
});

// Cart logic
var cartDrawer=document.getElementById("cartDrawer"),backdrop=document.getElementById("drawerBackdrop");
var cartItemsEl=document.getElementById("cartItems"),cartCountEl=document.getElementById("cartCount");
function openCart(){cartDrawer.classList.add("open");backdrop.classList.add("open");cartDrawer.setAttribute("aria-hidden","false");}
function closeCart(){cartDrawer.classList.remove("open");backdrop.classList.remove("open");cartDrawer.setAttribute("aria-hidden","true");}
document.getElementById("openCartBtn").addEventListener("click",openCart);
document.getElementById("closeCartBtn").addEventListener("click",closeCart);
backdrop.addEventListener("click",closeCart);

function addToCart(pid,opt,qty){
  var prod=PRODUCTS.find(function(p){return p.id===pid;});
  if(!prod) return;
  var existing=cart.find(function(c){return c.id===pid&&c.opt===opt;});
  if(existing) existing.qty+=qty;
  else cart.push({id:prod.id,name:prod.name,img:prod.img,opt:opt,qty:qty});
  renderCart();
  window.propusTrack("loja_add_item",prod.name+" "+opt);
}

function renderCart(){
  var totalQty=cart.reduce(function(s,c){return s+c.qty;},0);
  cartCountEl.textContent=String(totalQty);
  if(!cart.length){
    cartItemsEl.innerHTML='<p style="color:var(--ink-muted);font-size:.9rem;padding:20px 0">Seu carrinho está vazio. Escolha produtos na loja ou use o Montador de Kit abaixo.</p>';
    return;
  }
  cartItemsEl.innerHTML=cart.map(function(c,idx){
    return '<div class="cart-item"><img src="'+c.img+'" alt="'+c.name+'" width="54" height="54">'+
      '<div class="cart-item-info"><strong>'+c.name+'</strong><span>'+c.opt+'</span></div>'+
      '<div class="qty-box"><button type="button" data-dec="'+idx+'" aria-label="Diminuir">−</button><span>'+c.qty+'</span><button type="button" data-inc="'+idx+'" aria-label="Aumentar">+</button></div></div>';
  }).join("");
  cartItemsEl.querySelectorAll("[data-dec]").forEach(function(b){b.addEventListener("click",function(){var i=Number(b.getAttribute("data-dec"));cart[i].qty--;if(cart[i].qty<=0)cart.splice(i,1);renderCart();});});
  cartItemsEl.querySelectorAll("[data-inc]").forEach(function(b){b.addEventListener("click",function(){var i=Number(b.getAttribute("data-inc"));cart[i].qty++;renderCart();});});
}
renderCart();

document.getElementById("checkoutWaBtn").addEventListener("click",function(){
  if(!cart.length){alert("Adicione pelo menos 1 item ao carrinho antes de finalizar.");return;}
  var mode=document.getElementById("deliveryMode").value;
  var notes=document.getElementById("orderNotes").value.trim();
  var lines=["Olá, Peixaria do Aroldo! Montei este pedido na loja online:"];
  cart.forEach(function(c){lines.push("• "+c.qty+"x "+c.name+" ("+c.opt+")");});
  lines.push("Recebimento: "+mode);
  if(notes) lines.push("Obs: "+notes);
  lines.push("Pode confirmar a disponibilidade e o valor de hoje?");
  window.open("https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(lines.join("\n")),"_blank","noopener");
});

// Niche Simulator: Kit Peixaria
var simState={occ:"almoco",people:4,base:"salmao",adega:"sim"};
var occMeta={
  almoco:{name:"Almoço em família",gpp:250},
  petisco:{name:"Petisco / Praia",gpp:200},
  jantar:{name:"Jantar especial",gpp:260},
  festa:{name:"Data especial / Feriado",gpp:300}
};
var baseMeta={
  salmao:{id:"salmao",name:"Filé de Salmão com Pele",tip:"Dica da Peixaria: não retire a pele do salmão ao assar ou grelhar — ela evita ressecamento e concentra o sabor. Tempere com sal, pimenta-do-reino moída na hora e alecrim."},
  camarao:{id:"camarao-7barbas",name:"Camarão 7 Barbas Limpo",tip:"Dica da Peixaria: o 7 barbas tem sabor marcante — perfeito para risoto cremoso, pastel de camarão ou molho ao alho e óleo."},
  empanados:{id:"camarao-empanado",name:"Camarão 7 Barbas Empanado + Isca de Peixe",tip:"Dica da Peixaria: já vêm temperados e congelados individualmente; leve direto do freezer para a airfryer ou óleo quente."},
  siri:{id:"carne-siri",name:"Carne Pura de Siri + Isca de Peixe",tip:"Dica da Peixaria: refogue a carne pura de siri com cebola, tomate e cheiro-verde para casquinhas, bolinhos ou risoto."}
};
function updateSim(){
  var om=occMeta[simState.occ],bm=baseMeta[simState.base];
  var totalKg=Math.max(0.5,Math.round((simState.people*om.gpp)/250)*0.25);
  var kgStr=totalKg.toFixed(2).replace(".",",").replace(",00","")+" kg";
  var itemsCnt=simState.adega==="sim"?(simState.base==="empanados"||simState.base==="siri"?3:2):(simState.base==="empanados"||simState.base==="siri"?2:1);
  document.getElementById("peopleVal").textContent=simState.people+" pessoas";
  document.getElementById("simTitle").textContent=om.name+" · "+simState.people+" pessoas";
  document.getElementById("simWeight").textContent="~"+kgStr;
  document.getElementById("simItemsCount").textContent=itemsCnt+" "+(itemsCnt>1?"itens":"item");
  document.getElementById("simTip").textContent=bm.tip;
  var msg="Olá, Peixaria do Aroldo! Simulei um kit no site para "+simState.people+" pessoas ("+om.name+"): "+bm.name+" (~"+kgStr+")"+(simState.adega==="sim"?" + acompanhamentos da Adega/Empório":"")+". Pode confirmar disponibilidade e valor?";
  document.getElementById("simWaDirect").href="https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(msg);
}
document.querySelectorAll("[data-occ]").forEach(function(b){b.addEventListener("click",function(){document.querySelectorAll("[data-occ]").forEach(function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");simState.occ=b.getAttribute("data-occ");updateSim();});});
document.querySelectorAll("[data-base]").forEach(function(b){b.addEventListener("click",function(){document.querySelectorAll("[data-base]").forEach(function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");simState.base=b.getAttribute("data-base");updateSim();});});
document.querySelectorAll("[data-adega]").forEach(function(b){b.addEventListener("click",function(){document.querySelectorAll("[data-adega]").forEach(function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");simState.adega=b.getAttribute("data-adega");updateSim();});});
document.getElementById("peopleRange").addEventListener("input",function(e){simState.people=Number(e.target.value);updateSim();});
document.getElementById("addKitToCart").addEventListener("click",function(){
  var om=occMeta[simState.occ];
  var kg=Math.max(0.5,Math.round((simState.people*om.gpp)/500)*0.5);
  var opt=kg>=1?kg+" kg":"500g";
  addToCart(baseMeta[simState.base].id,opt,1);
  if(simState.base==="empanados"||simState.base==="siri") addToCart("isca-peixe","Bandeja 500g",1);
  if(simState.adega==="sim") addToCart("adega-conservas","1 unidade (combinar)",1);
  openCart();
});
updateSim();

// Real video loader (Cotracarg v2.2 chunked b64 pattern)
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var saveData=navigator.connection&&navigator.connection.saveData;
var vidEl=document.getElementById("lojaVideo"),vidBtn=document.getElementById("toggleLojaVid");
if(vidEl&&!reduce&&!saveData){
  var jobs=[0,1,2].map(function(i){return fetch("media/loja-aroldo-mp4.b64."+i+".txt").then(function(r){if(!r.ok)throw new Error(r.status);return r.text();});});
  Promise.all(jobs).then(function(parts){
    var b64=parts.join("").replace(/\s+/g,"");
    var bin=atob(b64),arr=new Uint8Array(bin.length);
    for(var j=0;j<bin.length;j++) arr[j]=bin.charCodeAt(j);
    vidEl.src=URL.createObjectURL(new Blob([arr],{type:"video/mp4"}));
    vidEl.classList.add("ready");
    var p=vidEl.play();if(p&&p.catch)p.catch(function(){});
  }).catch(function(){if(vidBtn)vidBtn.style.display="none";});
} else if(vidBtn){vidBtn.style.display="none";}
if(vidBtn&&vidEl){
  vidBtn.addEventListener("click",function(){
    if(vidEl.paused){vidEl.play();vidBtn.textContent="Pausar";}
    else{vidEl.pause();vidBtn.textContent="Reproduzir";}
  });
}

// Spotify Corner Player (loads iframe ONLY on click)
var tBox=document.getElementById("trilhasBox"),tBtn=document.getElementById("trilhasToggle"),tChev=document.getElementById("trilhasChevron"),slot=document.getElementById("spotifySlot");
if(tBtn&&tBox){
  tBtn.addEventListener("click",function(){
    var open=tBox.classList.toggle("open");
    tBtn.setAttribute("aria-expanded",String(open));
    tChev.textContent=open?"▼":"▲";
  });
  tBox.querySelectorAll(".track-btn").forEach(function(btn){
    btn.addEventListener("click",function(){
      tBox.querySelectorAll(".track-btn").forEach(function(b){b.classList.remove("active");});
      btn.classList.add("active");
      var id=btn.getAttribute("data-track-id");
      slot.innerHTML='<iframe src="https://open.spotify.com/embed/track/'+id+'?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify player"></iframe>';
    });
  });
}

// Scroll reveal
if(!reduce&&"IntersectionObserver" in window){
  var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:.12});
  document.querySelectorAll(".reveal").forEach(function(el){io.observe(el);});
} else {
  document.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in");});
}
})();
