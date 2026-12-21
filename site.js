const main=document.querySelector('main'),panel=document.querySelector('dialog'),pages=window.sayfalar;
const base='./';
const arrow=(dir='up')=>'<svg class="arrow '+dir+'" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>';
const logo='<a class="wordmark" aria-label="Bircan Elektrik Mühendislik" href="#Bolge"><svg aria-hidden="true" viewBox="0 0 254 63" fill="currentColor"><path fill-rule="evenodd" d="M1 7H28Q42 7 37 20L34 23Q44 26 38 36Q36 40 26 40H1ZM12 14v6h12q7-3 0-6ZM12 27v6h14q7-3 0-6ZM45 7h11v33H45zM45 1h11v4H45ZM63 7h27q16 0 10 17l-6 5 10 11H90L81 30h-7v10H63ZM74 15v8h12q8-4 0-8ZM144 8l-2 9q-24-6-24 7t24 6l3 9q-38 8-38-15t37-16ZM147 40L164 7h14l17 33h-13l-3-6h-17l-3 6ZM166 26h10l-5-11ZM198 7h11l18 18V7h11v33h-11l-18-18v18h-11Z"/><text x="0" y="61" textLength="253" lengthAdjust="spacing" font-size="14" font-weight="750">ELEKTRİK MÜHENDİSLİK</text></svg></a>';
const localPage=path=>path+(location.protocol==='file:'?'index.html':'');
const url=id=>id==='F1'?localPage('./sulama/'):id.startsWith('/#')?id.slice(1):id.startsWith('/')?localPage(base+id.slice(1)):'#'+id;
const a=(id,t=pages[id]?.title,d='up')=>'<a href="'+url(id)+'">'+t+(d?arrow(d):'')+'</a>';
const btn=(t,k='request',cls='cta',d='up')=>'<button class="'+cls+'" data-action="'+k+'">'+t+(d?arrow(d):'')+'</button>';
const back=(id,t)=>'<a class="back" href="#'+id+'">'+arrow('left')+t+'</a>';
const photo=(n,m=false)=>'<picture>'+(m?'<source media="(max-aspect-ratio: 1/1)" srcset="img/'+n+'m.webp">':'')+'<img fetchpriority="high" alt="" src="img/'+n+'.webp"></picture>';
const services=btn('Hizmetler','all','',false), tools=a('rehber','Teknik rehber',false),call='<a href="tel:+905340140949">Bizi arayın '+arrow()+'</a>';
const phoneView=matchMedia(document.querySelector('link[href*="phone.css"]').media);
function head(n){
 const pro=a('referanslar','Projeler ve yorumlar',false),contact=btn('İletişim','contact','',false);
 const links=n===3?services+pro+'<a href="'+localPage('./hakkimizda/')+'#garanti">Garanti</a>'+contact:services+pro+call;
 return '<header>'+logo+'<nav>'+links+'</nav>'+([3,8].includes(n)?btn('Teklif al','request','offer'):'')+btn('Hizmetler','all','hamb',false)+'<div hidden class="quick">'+pro+'<a href="'+localPage('./hakkimizda/')+'#garanti">Garanti</a>'+contact+'</div></header>'
}
const entry=[
 ['F','Tarımsal sulama ve güneş enerjisi',443,645,109,[['H2','Elektrik projesi'],['/sulama/','Sulama maliyetini hesapla'],['E2','Şebekeli sulama'],['C4','Pompa panosu'],['G1','SIM kartlı kamera'],['E','Güneş enerjisi'],['F2','Sulama otomasyonu']]],
 ['Konut','Binalar',868,462,109,[['H1','Elektrik projesi'],['A','Anahtar teslim tesisat'],['A2','Aydınlatma'],['G2','Kamera ve güvenlik'],['A5','Araç şarj altyapısı'],['G5','Yangın algılama']]],
 ['Isletme','İşletme ve sanayi',1151,598,121,[['C','Atölye · Pano imalatı'],['B','Otomasyon'],['H3','Elektrik projesi'],['A5','Araç şarj altyapısı'],['G5','Yangın algılama'],['D','Test, ölçüm ve arıza']]]
];
const places=['Tarla, bahçe, kuyu','Daire, apartman, site, okul','Ofis, mağaza, atölye, fabrika'];
const heads=[null,'Konut&nbsp;· Okul&nbsp;· Hastane&nbsp;· Ticari','Sanayi&nbsp;· İş yeri&nbsp;· Tesis'];
function home(){
 return head(3)+'<h1 class="sr">Bircan Elektrik Mühendislik</h1><div class="picks">'+entry.map(([id,t,,,,rels],i)=>'<section class="pk" data-panel="'+id+'"><img alt="" src="img/panel-'+id+'.webp"'+(i?'':' fetchpriority="high"')+'><div class="pk-txt"><p class="pk-where">'+places[i]+'</p><h2><a class="pk-link" href="'+url(id)+'">'+(heads[i]||t)+'</a></h2><div class="pk-more"><div><ul>'+rels.map(([k,l])=>'<li>'+a(k,l,false)+'</li>').join('')+'</ul></div></div></div></section>').join('')+'</div><footer><strong><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>Kayseri ve çevresi</strong><span>Yahyalı merkezli elektrik mühendisliği</span>'+a('/#hizmet-alani','Yol maliyetini hesapla','right')+'</footer>';
}
function initHome(){
 const scene=main.firstElementChild,stage=scene.querySelector('.picks'),ps=[...stage.children];
 const set=i=>{stage.classList.toggle('pk-has',i>=0);ps.forEach((p,j)=>{const on=i===j;p.classList.toggle('pk-on',on);p.querySelectorAll('li a').forEach(l=>l.tabIndex=on?0:-1)})};
 ps.forEach((p,i)=>{
  p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')set(i)});
  p.addEventListener('focusin',()=>set(i));
  let wasOn=null;
  p.addEventListener('pointerdown',()=>{wasOn=p.classList.contains('pk-on')});
  p.addEventListener('click',e=>{const open=wasOn??p.classList.contains('pk-on');wasOn=null;if(!open){e.preventDefault();set(i);return}if(!e.target.closest('a'))p.querySelector('.pk-link').click()});
  p.querySelector('.pk-link').addEventListener('keydown',e=>{
   const k=e.key,to=j=>{e.preventDefault();ps[j].querySelector('.pk-link').focus()};
   if(k==='ArrowRight'||k==='ArrowDown')to((i+1)%3);
   if(k==='ArrowLeft'||k==='ArrowUp')to((i+2)%3);
  });
 });
 stage.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')set(-1)});
 document.onkeydown=e=>{if(e.key==='Escape'&&stage.contains(document.activeElement)){set(-1);document.activeElement.blur()}};
 set(-1);scene.classList.add('ready');
}
function homeScene(){
 return '<div class="model">'+photo('konut-avlu-v2')+'<svg aria-hidden="true"><path/><circle/></svg><a class="leader" href="'+base+'aydinlatma/">Aydınlatma hesabı '+arrow()+'</a></div>'+head(4)+'<div class="housing">'+back('Bolge','Ana sayfa')+'<h1>Binalar</h1><p class="example">Daire, apartman, site ve okul</p><div class="choices">'+entry[1][5].concat([['A4','Akıllı ev']]).map(([id,t])=>a(id,t,'right')).join('')+'</div>'+btn('Projemi paylaş')+'</div><strong class="region">Kayseri ve çevresi</strong>'
}
function initHouse(){
 const names=['Elektrik projesi','Anahtar teslim tesisat','Aydınlatma hesabı','Kamera ve güvenlik','Araç şarj altyapısı','Yangın algılama','Akıllı ev'];
 const links=[...main.querySelectorAll('.choices a')];
 // Coordinates on the original courtyard photo, in image pixels.
 const points={H1:[854,579],A:[1071,513],A2:[988,448],G2:[599,225],A5:[1493,534],G5:[707,324],A4:[861,499]};
 const scene=main.firstElementChild,model=scene.querySelector('.model'),l=model.querySelector('.leader');
 const line=model.querySelector('path'),dot=model.querySelector('circle');
 let selected;
 scene.alignHouse=()=>{
  const w=model.clientWidth,h=model.clientHeight;
  if(!w||!h||!selected)return;
  const scale=Math.max(w/1672,h/941);
  const shift=Math.max((941*scale-h)/2,0);
  const crop=Math.min(shift,Math.max(0,225*scale-88));
  model.querySelector('img').style.objectPosition='center -'+crop+'px';
  const x=(w-1672*scale)/2+selected[0]*scale,y=selected[1]*scale-crop;
  const end=l.offsetLeft+l.offsetWidth,level=l.offsetTop+l.offsetHeight+4;
  const elbow=Math.max(10,l.offsetLeft-7);
  dot.setAttribute('cx',x);dot.setAttribute('cy',y);
  dot.setAttribute('r',Math.min(7,Math.max(3,scale*6)));
  line.setAttribute('d','M'+x+' '+y+'L'+elbow+' '+level+'H'+end);
 };
 function set(i){
  selected=points[links[i].hash.slice(1)];
  links.forEach((el,j)=>el.classList.toggle('selected',i===j));
  l.href=i===2?url('/aydinlatma/'):links[i].href;l.innerHTML=names[i]+' '+arrow();scene.alignHouse();
 }
 links.forEach((el,i)=>{el.onpointerenter=el.onfocus=()=>set(i)});set(2)
 document.fonts.ready.then(()=>{if(scene.isConnected)scene.alignHouse()});
}
function farm(){
 return photo('40',true)+'<svg aria-hidden="true" class="parcel" viewBox="0 0 1672 941"><path d="M268 738 Q337 710 447 649 T687 541 Q800 508 919 484 T1106 452 Q1178 417 1282 418 T1462 419 Q1505 419 1524 444 C1678 557 1499 557 1417 639 C1355 718 1420 737 1158 766 L751 828 L591 851 M543 858L457 869"/></svg>'+head(40)+'<div class="farm-copy">'+back('H','Elektrik projesi ve danışmanlık')+'<h1>Tarımsal elektrik projesi</h1><p>Kuyu, pompa ve enerji bağlantısı aynı projede, aynı plan üzerinde çizilir.</p>'+btn('Keşif talep et')+'</div>'
}
const ids=['Bolge','Konut','Isletme','A','A1','A2','A3','A4','A5','B','B1','B2','B3','C','C1','C2','C3','C4','D','D1','D2','D3','D4','D5','E','E1','E2','F','F1','F2','G','G1','G2','G3','G4','H','H1','H2','H3','H4','G5'];
const serviceFamily=id=>id==='E2'?'F':id[0];
const serviceGroup=id=>id==='E2'?'Tarımsal sulama':families[serviceFamily(id)];
const families={A:'Elektrik tesisatı',G:'Kamera, güvenlik ve yangın',D:'Arıza ve ölçüm',H:'Elektrik projeleri',F:'Tarımsal sulama ve güneş enerjisi',E:'Tarımsal güneş enerjisi',C:'Pano projelendirme ve imalat',B:'Otomasyon'};
const synonyms={C:'atölye pano siparişi pano imalatı kumanda',G:'kamera guvenlik yangin algilama',A:'elektrik tesisati altyapi anahtar teslim',A2:'isik aydinlatma masa duvar lamba led',referanslar:'referanslar biten isler tamamlanan projeler müşteri yorumları google puan', '/mpa/':'malzeme hesabi malzeme hesaplama metraj', '/salt/':'salt hesabi gerilim dusumu sigorta',Konut:'ev daire apartman okul site villa yapi konut',Isletme:'isyeri dukkan fabrika atolye ofis magaza',H1:'okul apartman daire konut',A1:'kablo anahtar priz daire okul apartman ev',A5:'sarj istasyonu otopark otomobil wallbox elektrikli araba arac sarji',G5:'yangin alarm sistemi duman dedektoru siren okul ihbar butonu',D1:'rcd sigorta atiyor elektrik kesiliyor sartel salter',D3:'yalitim izolasyon izalasyon',G1:'internet yok sim kartli guvenlik 4g tarla',F:'bahce tarla kuyu pompa sulama maliyet',F1:'sulama asistani sondaj',E:'ges gunes paneli',E1:'ges solar panel',E2:'sebeke sebekeli elektrik hatti pompa sulama',G4:'interkom kapi zili',B3:'uzaktan izleme telefon',G2:'guvenlik apartman okul kamera',D5:'elektrik ariza servis tamir bakim','/sulama/':'sulama hesaplama maliyet hesabi fiyat kuyu pompa tarimsal tahmini elektrik tesisati sistem','/aydinlatma/':'isik lumen hesaplama'};
const fold=t=>t.toLowerCase().replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const nameOf=k=>morePages[k]||pages[k]?.title||toolList.find(([key])=>key===k)?.[1];
function directory(){
 const items={A:['A1','A3','A4','A5','/mpa/'],A2:['/aydinlatma/'],G:['G1','G2','G3','G4','G5'],H:['H1','H2','H3','H4'],D:['D1','D2','D3','D4','D5'],C:['C1','C2','C3','C4','A5','/salt/'],B:['B1','B2','B3'],F:['/sulama/','E2','F2'],E:['E1'],places:['Konut','Isletme','hizmet-alani'],about:['/hakkimizda/','referanslar','rehber']};
 const names={...families,A:'Tesisat ve altyapı',G:'Kamera, güvenlik ve yangın',A2:'Aydınlatma',places:'Mekânlar ve hizmet alanı',about:'Bircan Elektrik'};
 const sections=Object.entries(items).map(([id,links])=>'<section data-family="'+id+'"><button aria-controls="items-'+id+'" aria-expanded="false">'+names[id]+arrow('right')+'</button><div id="items-'+id+'" hidden><button class="menu-return">'+arrow('left')+' Hizmetler</button>'+(pages[id]?a(id,id==='G'?names.G:pages[id].title):'')+links.map(key=>a(key,nameOf(key),'right')).join('')+(id==='about'?'<a href="'+localPage('./hakkimizda/')+'#garanti">Garanti'+arrow('right')+'</a>'+btn('İletişim','contact','')+btn('Teklif al','request',''):'')+'</div></section>').join('');
 return '<div class="directory"><form role="search"><input type="search" class="finder" autocomplete="off" aria-label="Hizmet veya araç ara" placeholder="Hizmet veya araç ara"><button aria-label="Ara">'+arrow('right')+'</button></form><div class="matches" aria-live="polite" hidden></div><div class="browse"><div class="groups">'+sections+'</div></div></div>';
}
function setupGroups(root){
 const groups=root.querySelector('.groups'),all=[...groups.children],mobile=phoneView;
 let timer;
 const toggle=(s,focus=false)=>{
  clearTimeout(timer);
  groups.classList.toggle('drilled',!!s);
  for(const el of all){
   el.classList.toggle('chosen',el===s);
   el.firstElementChild.setAttribute('aria-expanded',el===s);
   el.lastElementChild.hidden=el!==s;
  }
  if(mobile.matches)panel.scrollTop=0;
  if(focus)s.querySelector('a').focus({preventScroll:true});
 };
 for(const s of all){
  const b=s.firstElementChild;
  b.onclick=()=>toggle(s,mobile.matches);
  b.onpointerenter=e=>{if(!mobile.matches&&e.pointerType==='mouse'&&!groups.querySelector('div:focus-within'))timer=setTimeout(()=>toggle(s),95)};
  b.onpointerleave=()=>clearTimeout(timer);
  const back=()=>{if(mobile.matches)toggle(null);b.focus()};
  s.querySelector('.menu-return').onclick=back;
  s.onkeydown=e=>{
   if(e.key==='ArrowLeft'){e.preventDefault();back()}
   if(e.key==='ArrowRight'&&e.target===b){e.preventDefault();toggle(s,true)}
   if(['ArrowDown','ArrowUp'].includes(e.key)&&e.target===b){
    e.preventDefault();const next=all[(all.indexOf(s)+(e.key==='ArrowDown'?1:-1)+all.length)%all.length];
    if(!mobile.matches)toggle(next);next.firstElementChild.focus()
   }
  };
 }
 const init=()=>toggle(mobile.matches?null:all.find(s=>s.dataset.family===(current==='A2'?'A2':current==='Bolge'?'A':serviceFamily(current)))||all[0]);
 init();mobile.addEventListener('change',init,{signal:menuEvents.signal})
}
function setupDirectory(root){
 setupGroups(root);
 const field=root.querySelector('input'),results=root.querySelector('.matches'),list=root.querySelector('.browse');
 root.querySelectorAll('a[href="#'+current+'"]').forEach(link=>link.setAttribute('aria-current','page'));
 field.oninput=()=>{
  const q=fold(field.value);
  results.hidden=!q;list.hidden=!!q;
  if(!q){results.replaceChildren();return}
  const score=k=>{const t=fold(nameOf(k));return (t.startsWith(q)?8:t.includes(q)?5:0)+(k.length===2?2:0)+(k.startsWith('/')&&/hesap|maliyet/.test(q)?10:0)};
  const hits=[...ids.slice(1).filter(k=>k!=='F1'),...Object.keys(morePages),...toolList.map(([k])=>k).filter(k=>!k.startsWith('/#'))].filter(k=>{
   const text=fold([nameOf(k),synonyms[k],k.length===2?serviceGroup(k):''].join(' '));
   return q.split(/\s+/).every(w=>text.includes(w)||w.length>5&&text.includes(w.slice(0,-1)))
  }).sort((x,y)=>score(y)-score(x));
  results.innerHTML=hits.length?hits.map(k=>a(k,nameOf(k)+'<small>'+(k.startsWith('/')?'Teknik araç':k.length===2?serviceGroup(k):'Hizmetler')+'</small>')).join(''):'<p>Eşleşme bulunamadı. Daha kısa bir kelime deneyin.</p><button type="button">Tüm hizmetlere dön</button>';
  const clear=results.querySelector('button');if(clear)clear.onclick=()=>{field.value='';field.oninput();field.focus()}
 };
 field.form.onsubmit=e=>{e.preventDefault();if(!field.value.trim()){field.focus();return}results.querySelector('a')?.click()};
}
function orient(id){
 const scene=main.firstElementChild;
 const parent=id.length===2?serviceFamily(id):['B','C'].includes(id)?'Isletme':id==='E'?'F':'Bolge';
 const existing=scene.querySelector('.back');
 const crumb=document.createElement('div');
 crumb.className='trail';
 crumb.innerHTML=a('Bolge','Ana sayfa',false)+(parent==='Bolge'?'':'<span>/</span>'+a(parent,(id.length===2?serviceGroup(id):families[parent])||pages[parent].title,false));
 if(existing&&existing.closest('.story,.farm-copy,.housing'))existing.replaceWith(crumb);
 else if(scene.querySelector('.crumb'))scene.querySelector('.crumb').replaceChildren(crumb);
 else if(scene.querySelector('.story'))scene.querySelector('.story').prepend(crumb);
 else scene.querySelector('header').after(crumb);
}
function details(id){
 if(id==='Bolge')return '';
 if(id==='H')return projectWalk();
 if(id==='H1')return shortTour(id)+
  '<div class="finale"><div><p>Yapının bulunduğu yeri ve planladığınız değişikliği anlatın. Hangi projeye ihtiyaç duyduğunuzu birlikte belirleyelim.</p>'+btn('Projemi görüşmek istiyorum')+'</div></div>';
 return servicePage(id)
}
let current;
function render(){
 // D01: bozuk kodlanmış adres (ör. /#%) sahneyi bozmadan ana sayfaya düşer
 let raw;try{raw=decodeURIComponent(location.hash.slice(1))}catch(e){raw='';history.replaceState(null,'',location.pathname+location.search)}
 const key=raw.toLowerCase();
 main.firstElementChild?.valley?.destroy();
 motion?.abort();
 const id=ids.find(k=>k.toLowerCase()===(key.startsWith('teklif-')?key.slice(7):key))||aliases[key]||'Bolge';
 if(id==='F1'){location.replace(localPage('./sulama/'));return}
 if(key==='hakkimizda'){location.replace(localPage('./hakkimizda/'));return}
 removeMaps();
 current=id;const n=ids.indexOf(id)+3;
 document.onkeydown=null;main.onclick=null;dismissMenu();
 if(main.hasAttribute('data-company')||key==='ilkeler'||key==='surec'){
  observer.disconnect();
  showCompany(main,main.hasAttribute('data-company')?(key==='garanti'?'garanti':'about'):key,head(3));
  bindHeader();
  return;
 }
 if(key==='yorumlar'||Object.hasOwn(morePages,key)){showPage(key);startMotion();return}
 document.title=(id==='Bolge'?'Yahyalı':pages[id].title)+' · Bircan Elektrik Mühendislik';
 main.innerHTML='<div class="scene" data-id="'+id+'">'+({3:home,4:homeScene,40:farm}[n]||(()=>screenFor(n,id)))()+'</div>'+details(id);
 bindHeader();if(n!==3)orient(id);
 if(n===3)initHome();if(n===4)initHouse();
 if(typeof activate==='function')activate(id);
 const scene=main.firstElementChild;
 observer.disconnect();observer.observe(scene);
 main.querySelector('img')?.addEventListener('load',align);
 align();window.scrollTo(0,0);main.focus({preventScroll:true});startMotion();
 if(key==='hizmetler'||key==='teknik')openPanel('all',main.querySelector('header [data-action=all]'));
 if(raw!=='Isletme'&&['maliyet','isletme'].includes(key))document.getElementById(key)?.scrollIntoView();
 if(id!=='D4'&&(key==='teklif'||key.startsWith('teklif-'))){openPanel('request')}
}
const observer=new ResizeObserver(align);
function align(){
 if(current==='Konut'){main.firstElementChild?.alignHouse?.();return}
 if(!['Bolge','H2'].includes(current))return;
 const scene=main.firstElementChild,w=scene.clientWidth,h=scene.clientHeight;
 if(current==='Bolge'){scene.valley?.layout();return}
 const mob=matchMedia('(max-aspect-ratio:1/1)').matches;
 const W=mob?941:1672,H=mob?1672:941,s=Math.max(w/W,h/H),dx=(w-W*s)/2,dy=(h-H*s)/2;
 {
 const svg=main.querySelector('.parcel');
 svg.setAttribute('viewBox','0 0 '+W+' '+H);
 Object.assign(svg.style,{left:dx+'px',top:dy+'px',width:W*s+'px',height:H*s+'px'});
 const path=svg.querySelector('path');path.dataset.land||=path.getAttribute('d');
 path.setAttribute('d',mob?'M130 980Q410 829 826 821C886 858 925 892 835 934S832 1022 704 1044L204 1132':path.dataset.land)
 }
}
const toolList=[['/aydinlatma/','Aydınlatma hesabı'],['/sulama/','Sulama maliyetini hesapla'],['/salt/','Şalt ve koruma'],['/mpa/','Malzeme listesi'],['/#hizmet-alani','Yol maliyeti'],['/hakkimizda/','Hakkımızda']];
let menuEvents=new AbortController();
let anchor,autoClose=false,openTimer,closeTimer;
function clearMenuTimers(){
 clearTimeout(openTimer);clearTimeout(closeTimer);
}
function dismissMenu(restore=false){
 clearMenuTimers();
 menuEvents.abort();
 const previous=anchor;
 anchor=null;autoClose=false;
 previous?.setAttribute('aria-expanded','false');
 panel.close();
 if(restore&&previous?.isConnected)previous.focus({preventScroll:true});
}
function delayDismiss(){
 clearMenuTimers();
 if(autoClose)closeTimer=setTimeout(()=>dismissMenu(),320);
}
function bindHeader(){
 const header=main.querySelector('header');
 header.querySelectorAll('[data-action=all],[data-action=tools]').forEach(b=>{
  b.setAttribute('aria-controls','nav-panel');b.setAttribute('aria-expanded','false');
  b.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||phoneView.matches||innerWidth<=1050||panel.open&&!autoClose)return;
   clearMenuTimers();
   if(b!==anchor)openTimer=setTimeout(()=>openPanel(b.dataset.action,b,true),145);
  };
  b.onpointerleave=delayDismiss;
  b.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();openPanel(b.dataset.action,b)}};
 });
}
panel.id='nav-panel';
panel.onpointerenter=clearMenuTimers;
panel.onpointerleave=delayDismiss;
panel.addEventListener('pointerdown',()=>autoClose=false);
panel.addEventListener('focusin',()=>autoClose=false);
document.addEventListener('keydown',e=>{
 if(panel.open&&e.key==='Escape'){e.preventDefault();e.stopPropagation();dismissMenu(true)}
},true);
document.addEventListener('pointerdown',e=>{
 if(panel.open&&!panel.matches(':modal')&&!panel.contains(e.target)&&!anchor?.contains(e.target))dismissMenu()
},true);
document.addEventListener('focusin',e=>{
 if(panel.open&&!panel.matches(':modal')&&!panel.contains(e.target)&&e.target!==anchor)dismissMenu()
});
window.addEventListener('scroll',()=>{if(panel.open&&!panel.matches(':modal'))dismissMenu()},{passive:true});
function openPanel(kind,trigger,hover=false){
 const requestId=current==='D4'?'Bolge':current;
 clearMenuTimers();
 const fly=!!trigger?.closest('header')&&['all','tools'].includes(kind)&&innerWidth>1050&&!phoneView.matches;
 if(panel.open&&trigger===anchor&&!hover){
  if(!autoClose){dismissMenu(true);return}
  autoClose=false;panel.querySelector('.finder,a')?.focus({preventScroll:true});return
 }
 const nested=trigger?.closest('dialog');
 const source=nested?anchor:trigger;
 const backToMenu=nested&&panel.classList.contains('catalog');
 dismissMenu();
 menuEvents=new AbortController();
 anchor=source;autoClose=hover;
 if(anchor?.hasAttribute('aria-controls'))anchor.setAttribute('aria-expanded','true');
 panel.className=kind+(kind==='all'?' catalog':'')+(fly?' fly':'');
 if(fly){
  const rect=trigger.getBoundingClientRect();
  panel.style.setProperty('--edge',Math.round(rect.bottom+6)+'px');
  panel.style.setProperty('--center',Math.round(rect.x+rect.width/2)+'px');
 }
 const title=({all:'Tüm hizmetler',tools:'Teknik araçlar',request:'Talep oluştur',contact:'İletişim'})[kind];
 const contact='<a href="tel:+905340140949">Burak Bircan (SMM) · 0534 014 09 49</a><a href="tel:+905378754414">İkinci telefon · 0537 875 44 14</a>';
 const body={all:directory(),tools:toolList.map(([k,t])=>a(k,t)).join(''),contact:contact+contactInfo()+btn('Teklif al'),request:requestForm(requestId)}[kind];
 panel.innerHTML='<button class="close" aria-label="Kapat">×</button><h2 id="panel-title">'+title+'</h2>'+body+(backToMenu?btn('Hizmetlere dön','all','back-menu','left'):'');
 const form=panel.querySelector('form:not([role])');if(form)bindRequest(form,requestId);
 panel.scrollTop=0;
 if(fly)panel.open=true;else panel.showModal();
 if(kind==="all")setupDirectory(panel.querySelector(".directory"));
 if(!hover)panel.querySelector(kind==='all'&&matchMedia('(pointer:fine)').matches?'.finder':'.close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');
 if(e.target===panel){const bounds=panel.getBoundingClientRect();if(e.clientX<bounds.left||e.clientY<bounds.top||e.clientX>bounds.right||e.clientY>bounds.bottom)dismissMenu(true)}
 if(el?.dataset.action)openPanel(el.dataset.action,el);
 else if(el?.classList.contains('close')||el?.matches('dialog a'))dismissMenu(el.classList.contains('close'));
 if(el?.matches('a[href^="#"]')&&el.hash===location.hash){if(['#teklif','#hizmetler'].includes(el.hash)){render();return}window.scrollTo(0,0);main.focus({preventScroll:true})}
});
let motion;
function projectDrawing(){
 const floors=[0,1,2].map(i=>'<g transform="translate(0 '+(i*40)+')"><path d="M24 82 194 12 392 78 222 153Z M24 82v6l198 71 170-75v-6M222 153v6" fill="#edf3fb"/><path d="M35 82 195 18 378 78 222 147Z M114 50l187 64M223 145l-1-38 84-33 M113 111l74-31M215 33l-73 29" fill="none" opacity=".56"/><path class="circuit" pathLength="1" d="M64 84 153 49 312 103M153 49l-1 38 79 29 43-18M152 87l-31 13" fill="none"/><g fill="currentColor" stroke="none"><circle cx="64" cy="84" r="3"/><circle cx="312" cy="103" r="3"/><circle cx="121" cy="100" r="3"/><circle cx="274" cy="98" r="3"/></g></g>').reverse().join('');
 return '<svg class="plan-drawing" viewBox="0 0 430 270" fill="none" stroke="currentColor" stroke-width=".95" aria-hidden="true"><path d="M24 44V199 M194 1V131 M392 43V199 M222 104V263" stroke-dasharray="4 4" opacity=".55"/>'+floors+'<path class="riser" d="M64 84V164L19 185V248H75" stroke-width="2"/><circle cx="75" cy="248" r="4" fill="currentColor"/></svg>'
}
function projectWalk(){
 const steps=[
  ['Bina projesi','Prizlerin, aydınlatma noktalarının ve panoların yerlerini kat planında gösteriyoruz. Her bölümün elektrik ihtiyacını kullanımına göre hesaplıyoruz.'],
  ['Tarımsal elektrik projesi','Kuyunun yeri, pompanın gücü ve besleme hattı aynı planda yer alır. Arazideki mesafe kablonun kesitini ve maliyetini doğrudan değiştirir.'],
  ['İşletme projesi','Ana panodan makinelere giden besleme hatlarını planlıyoruz. Yeni makinelerin mevcut tesisata getireceği ek yükü hesaplıyoruz.'],
  ['Revizyon ve keşif','Eldeki çizimle sahayı yan yana koyarız. Değişen hatları, eklenen yükleri ve yenilenmesi gereken bölümleri projeye işleriz.']
 ];
 return '<div class="project-walk"><div class="walk-stage"><div class="walk-film">'+steps.map((s,i)=>'<img src="img/'+(39+i)+'.webp" alt="" decoding="async" class="'+(i?'':'live')+'">').join('')+'<span class="film-line"></span></div></div><div class="walk-text">'+steps.map(([title,copy],i)=>'<article><div><small>0'+(i+1)+'　/　04</small><h2>'+title+'</h2><p>'+copy+'</p>'+a('H'+(i+1),'Projeyi incele','right')+'</div></article>').join('')+'</div></div>'+
 '<div class="project-notes">'+enrich('H')+'<div class="walk-end"><div><h2>Proje ve danışmanlık</h2><p>'+pages.H.paragraphs[0]+'</p>'+btn('Proje talep et')+'</div></div></div>'
}
function startMotion(){
 motion=new AbortController();
 const {signal}=motion,reduce=matchMedia('(prefers-reduced-motion:reduce)');
 bindShowcase(current);
 if(current==='H1')window.extendBuildingTour?.(main,signal);
 const walk=main.querySelector('.project-walk');
 if(walk&&current==="H"){
  const hero=main.firstElementChild,notes=main.querySelector('.project-notes');
  const more=document.createElement('button');
  more.className='walk-down';more.innerHTML='Proje türlerini keşfet '+arrow('down');
  hero.append(more);
  more.onclick=()=>{walk.tabIndex=-1;walk.focus({preventScroll:true});walk.scrollIntoView({behavior:reduce.matches?'instant':'smooth'})};
  const principles=notes.querySelector('#ilkeler');
  principles.append(notes.firstElementChild);
  const label=document.createElement('div');
  principles.prepend(label);label.className='plan-label';
  label.append(principles.querySelector('h3'));
  label.insertAdjacentHTML('beforeend',projectDrawing());
  const folds=[...principles.querySelectorAll('details')];
  folds.forEach((el,i)=>el.ontoggle=()=>{
   if(el.open){
    folds.forEach(other=>{if(other!==el)other.open=false});
    principles.dataset.layer=i;
   }else if(!folds.some(other=>other.open))delete principles.dataset.layer;
  });

  const graph=notes.querySelector('figure svg');
  graph.querySelectorAll('path[stroke-width]').forEach(el=>el.setAttribute('pathLength',1));
  graph.setAttribute('role','img');
  graph.parentElement.insertAdjacentHTML('beforeend',a('/mpa/','Malzeme planını oluştur'));
 }
 for(const walk of main.querySelectorAll('.project-walk')){
  const film=walk.querySelector('.walk-film'),pics=[...film.querySelectorAll(':scope > img,:scope > .sheet,:scope > .dual-shot')],articles=[...walk.querySelectorAll('article')];
  let raf=0,selected=-1;
  function present(index){
   selected=index;
   const frame=pics[index],img=frame.matches('img')?frame:frame.querySelector('img');
   const reveal=()=>{
    if(signal.aborted||index!==selected||frame.classList.contains('live'))return;
    for(const el of pics){
     el.classList.toggle('previous',el.classList.contains('live'));
     el.classList.toggle('live',el===frame);
    }
   };
   if(img.complete&&img.naturalWidth)reveal();
   else img.decode().then(reveal,()=>{if(img.naturalWidth)reveal()});
  }
  const paint=()=>{
   raf=0;if(signal.aborted)return;
   const anchor=film.getBoundingClientRect().bottom,at=innerWidth<=800?anchor+(innerHeight-anchor)*.48:innerHeight*.52;
   let active=0;
   articles.forEach((el,i)=>{if(el.getBoundingClientRect().top<=at)active=i});
   if(selected!==active)present(active);
   articles.forEach((el,i)=>el.classList.toggle('live',i===active));
   const photo=pics[active];
   if(photo.matches('.dual-shot,img[src="img/36.webp"]')){
    const rect=articles[active].getBoundingClientRect();
    const fraction=(at-rect.top)/rect.height;
    photo.classList.toggle('closeup',fraction>.55);
   }
   film.style.setProperty('--part',(active+1)/pics.length);
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint)};
  addEventListener('scroll',schedule,{signal,passive:true});addEventListener('resize',schedule,{signal});
  const sizes=new ResizeObserver(schedule);
  sizes.observe(walk);signal.addEventListener('abort',()=>sizes.disconnect(),{once:true});
  paint();
 }

 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');io.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
 signal.addEventListener('abort',()=>io.disconnect(),{once:true});
 main.querySelectorAll('.finale,.project-notes>*,.worklist button,.review-layout,.reading h1').forEach(el=>{el.classList.add('entering');io.observe(el)});
}
let crossing,sequence=0;
async function changeScene(){
 const ticket=++sequence;
 crossing?.skipTransition();
 const target=location.hash.slice(1).toLowerCase();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(await Valley.route(target,ticket,reduce))return;
 if(ticket!==sequence)return;
 if(reduce||['f1','hakkimizda'].includes(target)){render();return}
 if(!document.startViewTransition){
  render();
  main.firstElementChild?.classList.add('route-intro');
  return;
 }
 const root=document.documentElement;
 root.classList.toggle('outward',!target||target==='bolge'||target==='hero'||(current?.length===2&&target===serviceFamily(current).toLowerCase()));
 const transition=document.startViewTransition(async()=>{
  if(ticket!==sequence)return;
  render();
  const image=main.querySelector('.scene picture img');
  if(image&&!image.complete)await Promise.race([image.decode().catch(()=>{}),new Promise(done=>setTimeout(done,230))]);
 });
 crossing=transition;
 transition.ready.catch(()=>{});
 transition.finished.finally(()=>{
  if(crossing===transition){crossing=null;root.classList.remove('outward','landing')}
 });
}
window.addEventListener('hashchange',main.hasAttribute('data-company')?render:changeScene);
render();

