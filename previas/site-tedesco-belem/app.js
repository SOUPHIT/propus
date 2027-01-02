window.OBRAS=[{"t":"Rede de farmácias · Belém/PA","c":"farm","city":"Belém/PA","d":"05 unidades construídas e 02 reformadas.","img":"interior","src":"","fonte":"Portfólio, p. 5–9","n":7},{"t":"Rede de farmácias · Ananindeua/PA","c":"farm","city":"Ananindeua/PA","d":"01 unidade construída.","img":"","src":"","fonte":"Portfólio, p. 5","n":1},{"t":"Rede de farmácias · Castanhal/PA","c":"farm","city":"Castanhal/PA","d":"01 unidade construída.","img":"","src":"","fonte":"Portfólio, p. 5","n":1},{"t":"Rede de farmácias · Paragominas/PA","c":"farm","city":"Paragominas/PA","d":"01 unidade construída.","img":"","src":"","fonte":"Portfólio, p. 5","n":1},{"t":"Rede de farmácias · Santarém/PA","c":"farm","city":"Santarém/PA","d":"01 unidade construída.","img":"","src":"","fonte":"Portfólio, p. 5","n":1},{"t":"Rede de farmácias · Manaus/AM","c":"farm","city":"Manaus/AM","d":"01 unidade construída e 02 reformadas.","img":"","src":"","fonte":"Portfólio, p. 5","n":3},{"t":"Fachada comercial vermelha","c":"com","city":"Não informado","d":"Fachada apresentada no portfólio, sem identificação do estabelecimento.","img":"bar","src":"","fonte":"Portfólio, p. 10","n":0},{"t":"Espaços comerciais com acabamento escuro","c":"com","city":"Não informado","d":"Ambientes comerciais apresentados sem nome ou cidade.","img":"bar2","src":"","fonte":"Portfólio, p. 11","n":0},{"t":"Balcões e loja de alimentação","c":"com","city":"Não informado","d":"Ambientes comerciais apresentados sem nome ou cidade.","img":"doce","src":"","fonte":"Portfólio, p. 12","n":0},{"t":"Ambientes residenciais","c":"res","city":"Não informado","d":"Interiores residenciais apresentados sem identificação do imóvel.","img":"residencia2","src":"","fonte":"Portfólio, p. 13","n":0},{"t":"Hotel e acomodações","c":"com","city":"Não informado","d":"Recepção e quartos apresentados sem identificação do hotel.","img":"hotel","src":"","fonte":"Portfólio, p. 14","n":0},{"t":"Quiosques e lojas em shopping","c":"com","city":"Não informado","d":"Áreas comerciais apresentadas sem identificação do shopping.","img":"interior2","src":"","fonte":"Portfólio, p. 15","n":0},{"t":"Restaurante com paisagismo interno","c":"com","city":"Não informado","d":"Fotografia publicada no site oficial, sem identificação do estabelecimento.","img":"restaurante","src":"","fonte":"Site oficial","n":0},{"t":"Estrutura metálica em execução","c":"estr","city":"Não informado","d":"Fotografia de obra publicada no site oficial; local e data não informados.","img":"estrutura","src":"","fonte":"Site oficial","n":0},{"t":"Varanda em reforma","c":"res","city":"Não informado","d":"Fotografia de ambiente residencial publicada no site oficial, sem local ou data.","img":"varanda","src":"","fonte":"Site oficial","n":0},{"t":"Unidade básica de saúde · Abaetetuba/PA","c":"pub","city":"Abaetetuba/PA","d":"Contrato de 24/06/2025 para construção de uma unidade básica de saúde em Abaetetuba/PA, no valor de R$ 1.767.999,78. Situação atual não verificada.","img":"","src":"","fonte":"Registro público de contrato, 2025","n":0}];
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


$('#menu').addEventListener('click',()=>{const o=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(o))});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');$('#menu').focus()}});

const services=[
 {t:'Implantação de lojas e unidades de saúde',d:'Construção e adaptação de lojas, farmácias, clínicas e outros ambientes comerciais, da estrutura aos acabamentos.',l:['Lojas e quiosques','Farmácias e ambientes de saúde','Instalações prediais','Gases medicinais','Drywall e forros','Pisos e acabamentos'],im:'interior',cap:'Ilustração genérica de fachada comercial',type:'Construção de loja'},
 {t:'Reforma e retrofit de lojas',d:'Renovação de unidades existentes, com serviços de instalações, acabamento e fachada.',l:['Reformas comerciais','Adequação de ambientes','Fachadas','Impermeabilização','Pintura','Esquadrias e marcenaria'],im:'interior2',cap:'Ilustração genérica de interior comercial',type:'Reforma de loja'},
 {t:'Estruturas e instalações',d:'Serviços estruturais e prediais listados no portfólio institucional da Tedesco Engenharia.',l:['Concreto armado','Estruturas metálicas e de madeira','Alvenaria','Elétrica e lógica','Hidrossanitária e águas pluviais','Combate a incêndio e energia solar'],im:'estrutura',cap:'Ilustração genérica de estrutura em execução',type:'Estruturas e instalações'},
 {t:'Infraestrutura urbana',d:'O portfólio também apresenta serviços de infraestrutura e urbanização. Consulte a equipe sobre a execução no seu município.',l:['Terraplenagem','Redes de água e esgoto','Drenagem pluvial','Pavimentação','Estações de tratamento','Paisagismo e sinalização'],im:'estrutura',cap:'Ilustração genérica de estrutura',type:'Infraestrutura'}
];
let selectedService=0;
function service(i){selectedService=i;const s=services[i];$('#service-title').textContent=s.t;$('#service-desc').textContent=s.d;$('#service-list').innerHTML=s.l.map(x=>'<li>'+E(x)+'</li>').join('');$('#service-img').src=TEDESCO_MEDIA[s.im];$('#service-img').alt=s.cap;$('#service-caption').textContent=s.cap;$('#servicepanel').setAttribute('aria-labelledby','st-'+i);$$('[id^=st-]').forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1})}
$$('[id^=st-]').forEach((b,i)=>b.addEventListener('click',()=>service(i)));tabsKeyboard($('[aria-label="Tipos de serviço"]'));service(0);
$('#service-cta').addEventListener('click',()=>{$('#b2b-tipo').value=services[selectedService].type;b2bUpdate()});

let filter='all',expanded=false;
const cats={com:'Comercial',farm:'Farmácias e saúde',res:'Residencial',estr:'Estruturas',pub:'Obra pública'};
function gallery(){
 const order=[0,5,11,2,15,10,9,8,6,7,12,13,14,1,3,4];
 const list=order.filter(i=>filter==='all'||OBRAS[i].c===filter||(filter==='farm'&&OBRAS[i].c==='pub'));
 const visible=expanded?list:list.slice(0,5);
 $('#gallery').innerHTML=visible.map(i=>{const o=OBRAS[i];return '<button class="work" data-photo="'+i+'" data-track="abrir_obra">'+imageTag(o.img,o.t)+'<span class="workbody"><small>'+E(cats[o.c])+'</small><h3>'+E(o.t)+'</h3><p>'+E(o.d)+'</p></span></button>'}).join('')||'<p>Nenhuma obra encontrada nesta categoria.</p>';
 $('#gallery-count').textContent=visible.length+' de '+list.length+' registros. Informações do site, do portfólio institucional e de registro público. Imagens ilustrativas.';
 $('#more').hidden=list.length<=5;$('#more').textContent=expanded?'Mostrar menos obras':'Mostrar todas as obras';
}
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;expanded=false;$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));gallery()}));
$('#more').addEventListener('click',()=>{expanded=!expanded;gallery()});gallery();

function values(){return{tipo:$('#tipo').value,intervencao:$('#intervencao').value,cidade:$('#cidade').value.trim(),fase:$('#fase').value,area:$('#area').value,andares:+$('#andares').value,svc:$$('[name=svc]:checked').map(x=>x.value),obs:$('#obs').value.trim()}}
function update(){
 const v=values();$('#area-out').textContent=v.area;
 const rows=[['Projeto',v.intervencao+' · '+v.tipo],['Cidade',v.cidade||'Não informada'],['Área aproximada',v.area+' m²'],['Pavimentos',v.andares],['Fase',v.fase],['Serviços',v.svc.join(', ')||'A definir com a equipe']];
 $('#summary').innerHTML=rows.map(r=>'<div><dt>'+E(r[0])+'</dt><dd>'+E(r[1])+'</dd></div>').join('');
 let svg='<defs><pattern id="bp" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#ffffff12"/></pattern></defs><rect width="400" height="190" fill="url(#bp)"/><path d="M25 172H375" stroke="#d9cbb9"/>';
 if(v.tipo==='Infraestrutura'){svg+='<path d="M35 155L145 85H365L255 155Z M35 155V168H255L365 98V85 M255 155V168" fill="none" stroke="#FF531F" stroke-width="2"/><path d="M150 88L70 155M230 88L150 155M310 88L230 155" stroke="#eee" stroke-dasharray="8 8"/>'}
 else{
 const w=Math.min(260,120+Math.sqrt(+v.area)*3.2),h=Math.min(145,v.andares*34),x=200-w/2,y=172-h,fh=h/v.andares;
 svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(v.svc.includes('Acabamento')?'#FF531F26':'none')+'" stroke="#FF531F" stroke-width="2"/>';
 for(let f=0;f<v.andares;f++){svg+='<path d="M'+x+' '+(y+f*fh)+'h'+w+'" stroke="#FF531F"/>';for(let c=0;c<4;c++)svg+='<rect x="'+(x+12+c*(w-16)/4)+'" y="'+(y+f*fh+8)+'" width="'+(w/4-15)+'" height="'+(fh-16)+'" fill="'+(v.svc.includes('Fachada')?'#FF531F55':'none')+'" stroke="#e9e1d5"/>'}
 if(v.svc.includes('Energia solar'))svg+='<path d="M'+(x+15)+' '+(y-3)+'l10 -10h60l-10 10zm85 0l10 -10h60l-10 10z" fill="#8fb5c5"/>';
 if(v.svc.includes('Impermeabilização'))svg+='<path d="M'+(x-5)+' '+(y-2)+'h'+(w+10)+'" stroke="#8fb5c5" stroke-width="4"/>';
 }
 $('#blueprint').innerHTML=svg;
}
$('#brief').addEventListener('input',update);$('#brief').addEventListener('change',update);update();
$('#brief').addEventListener('submit',e=>{
 e.preventDefault();const v=values(),err=$('#brief-error');
 if(!v.cidade){err.textContent='Informe a cidade da obra.';err.hidden=false;$('#cidade').focus();return}
 if(!$('#consent').checked){err.textContent='Marque a opção de concordância para continuar.';err.hidden=false;return}
 err.hidden=true;
 const msg=['Olá, Tedesco Engenharia. Gostaria de solicitar um orçamento para uma obra residencial.','Projeto: '+v.intervencao+' — '+v.tipo,'Cidade: '+v.cidade,'Área aproximada: '+v.area+' m²','Pavimentos: '+v.andares,'Fase: '+v.fase,'Serviços: '+(v.svc.join(', ')||'A definir'),v.obs?'Observações: '+v.obs:''].filter(Boolean).join(String.fromCharCode(10));
 const url='https://wa.me/5591993518586?text='+encodeURIComponent(msg);
 window.open(url,'_blank','noopener,noreferrer');
 let link=$('#wa-fallback');if(!link){link=document.createElement('a');link.id='wa-fallback';link.target='_blank';link.rel='noopener';link.dataset.track='whatsapp_formulario';$('#brief .fields').appendChild(link)}
 link.href=url;link.className='full';link.textContent='Se o WhatsApp não abriu, clique aqui para abrir sua mensagem.';
});

const b2bFields=[['b2b-tipo','Tipo de obra'],['b2b-cidade','Cidade'],['b2b-area','Área (m²)'],['b2b-etapa','Etapa'],['b2b-prazo','Prazo desejado']];
function b2bUpdate(){$('#b2b-summary').innerHTML=b2bFields.map(([id,l])=>'<div><dt>'+E(l)+'</dt><dd>'+E($('#'+id).value.trim()||'A informar')+'</dd></div>').join('')}
$('#b2b-form').addEventListener('input',b2bUpdate);$('#b2b-form').addEventListener('change',b2bUpdate);b2bUpdate();
$$('[data-city]').forEach(b=>b.addEventListener('click',()=>{
 const c=$('#b2b-cidade');c.value=b.dataset.city;b2bUpdate();
 const smooth=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 $('#orcamento').scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'});
 c.focus({preventScroll:true});
}));
$('#b2b-form').addEventListener('submit',e=>{
 e.preventDefault();const err=$('#b2b-error');err.hidden=true;
 for(const [id,l] of b2bFields){const el=$('#'+id);if(!el.value.trim()||!el.checkValidity()){err.textContent='Preencha corretamente o campo: '+l+'.';err.hidden=false;el.focus();return}}
 const msg=['Olá, Tedesco Engenharia. Gostaria de enviar o briefing de uma obra para minha rede.'].concat(b2bFields.map(([id,l])=>l+': '+$('#'+id).value.trim())).join('\n');
 const url='https://wa.me/5591993518586?text='+encodeURIComponent(msg);
 window.open(url,'_blank','noopener,noreferrer');
 let link=$('#b2b-fallback');
 if(!link){link=document.createElement('a');link.id='b2b-fallback';link.target='_blank';link.rel='noopener noreferrer';link.className='full';link.dataset.track='whatsapp_b2b';link.textContent='Se o WhatsApp não abriu, clique aqui para abrir sua mensagem.';$('#b2b-form .fields').appendChild(link)}
 link.href=url;
});
function openResidential(){if(location.hash==='#residencial'){$('#residencial details').open=true}}
addEventListener('hashchange',openResidential);openResidential();
