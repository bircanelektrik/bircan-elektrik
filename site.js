const main=document.querySelector('main'),panel=document.querySelector('dialog'),pages=window.sayfalar;
const base='./';
const arrow=(dir='up')=>'<svg class="arrow '+dir+'" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>';
const logo='<a class="wordmark" aria-label="Bircan Elektrik Mühendislik" href="#Bolge"><svg aria-hidden="true" viewBox="0 0 254 63" fill="currentColor"><path fill-rule="evenodd" d="M1 7H28Q42 7 37 20L34 23Q44 26 38 36Q36 40 26 40H1ZM12 14v6h12q7-3 0-6ZM12 27v6h14q7-3 0-6ZM45 7h11v33H45zM45 1h11v4H45ZM63 7h27q16 0 10 17l-6 5 10 11H90L81 30h-7v10H63ZM74 15v8h12q8-4 0-8ZM144 8l-2 9q-24-6-24 7t24 6l3 9q-38 8-38-15t37-16ZM147 40L164 7h14l17 33h-13l-3-6h-17l-3 6ZM166 26h10l-5-11ZM198 7h11l18 18V7h11v33h-11l-18-18v18h-11Z"/><text x="0" y="61" textLength="253" lengthAdjust="spacing" font-size="14" font-weight="750">ELEKTRİK MÜHENDİSLİK</text></svg></a>';
const localPage=path=>path+(location.protocol==='file:'?'index.html':'');
const servicePaths={A:'/elektrik-tesisati/',A5:'/arac-sarj-altyapisi/',C:'/elektrik-panosu/',C3:'/kompanzasyon/',D:'/ariza-ve-olcum/',F:'/tarimsal-sulama/',G:'/kamera-ve-guvenlik/',H:'/elektrik-projesi/',Konut:'/binalar/',Isletme:'/isletme-ve-sanayi/',A1:'/duvar-ici-elektrik-tesisati/',A2:'/aydinlatma-sistemleri/',A3:'/kablo-tavasi/',A4:'/akilli-ev/',B:'/endustriyel-otomasyon/',B1:'/sensor-ve-proses-kontrolu/',B2:'/motor-kontrolu/',B3:'/uzaktan-pompa-izleme/',C1:'/ana-ve-tali-dagitim-panolari/',C2:'/motor-kumanda-panosu/',C4:'/pompa-panosu/',D1:'/kacak-akim-rolesi-atmasi/',D2:'/topraklama-olcumu/',D3:'/izolasyon-olcumu/',D4:'/kacak-akim-testi/',D5:'/ariza-tespiti-ve-bakim/',E:'/tarimsal-gunes-enerjisi/',E1:'/gunes-enerjili-sulama/',E2:'/sebekeden-beslenen-sulama/',F2:'/sulama-otomasyonu/',G1:'/sim-kartli-kamera/',G2:'/ev-ve-is-yeri-kameralari/',G3:'/kamera-kaydi-ve-uzaktan-izleme/',G4:'/diyafon-ve-ag-altyapisi/',G5:'/yangin-algilama-ve-ihbar/',H1:'/bina-elektrik-projesi/',H2:'/tarimsal-elektrik-projesi/',H3:'/isletme-elektrik-projesi/',H4:'/proje-revizyonu-ve-kesif/'};
const url=id=>location.protocol!=='file:'&&Object.hasOwn(servicePaths,id)?servicePaths[id]:id==='F1'?localPage('./sulama/'):id.startsWith('/#')?id.slice(1):id.startsWith('/')?localPage(base+id.slice(1)):'#'+id;
const a=(id,t=pages[id]?.title,d='up')=>'<a href="'+url(id)+'">'+t+(d?arrow(d):'')+'</a>';
const btn=(t,k='request',cls='cta',d='up')=>'<button class="'+cls+'" data-action="'+k+'">'+t+(d?arrow(d):'')+'</button>';
const back=(id,t)=>'<a class="back" href="'+url(id)+'">'+arrow('left')+t+'</a>';
const photo=(n,m=false)=>'<picture>'+(m?'<source media="(max-aspect-ratio: 1/1)" srcset="img/'+n+'m.webp">':'')+'<img fetchpriority="high" alt="" src="img/'+n+'.webp"></picture>';
const services=btn('Hizmetler','all','',false), tools=a('rehber','Teknik rehber',false);
function head(n){
 const pro=a('referanslar','Projeler ve yorumlar',false),contact=btn('İletişim','contact','',false);
 const links=services+pro+'<a href="'+localPage('./hakkimizda/')+'#garanti">Garanti</a>'+contact;
 return '<header>'+logo+'<nav>'+links+'</nav>'+([3,8].includes(n)?btn('Teklif al','request','offer'):'')+btn('Hizmetler','all','hamb',false)+'</header>'
}
const entry=[
 ['F','Tarımsal sulama ve güneş enerjisi',443,645,109,[['H2','Elektrik projesi'],['/sulama/','Sulama maliyetini hesapla'],['E2','Şebekeli sulama'],['C4','Pompa panosu'],['G1','SIM kartlı kamera'],['E','Güneş enerjisi'],['F2','Sulama otomasyonu']]],
 ['Konut','Binalar',868,462,109,[['H1','Elektrik projesi'],['A','Anahtar teslim elektrik'],['A2','Aydınlatma'],['G2','Kamera ve güvenlik'],['A5','Araç şarj altyapısı'],['G5','Yangın algılama']]],
 ['Isletme','İşletme ve sanayi',1151,598,121,[['C','Atölye · Pano imalatı'],['B','Otomasyon'],['H3','Elektrik projesi'],['A5','Araç şarj altyapısı'],['G5','Yangın algılama'],['D','Test, ölçüm ve arıza']]]
];
const places=['Tarla, bahçe, kuyu','Daire, apartman, site, okul','Ofis, mağaza, atölye, fabrika'];
const heads=[null,'Konut&nbsp;· Okul&nbsp;· Hastane','Sanayi&nbsp;· İş yeri&nbsp;· Tesis'];
function home(){
 return head(3)+'<h1 class="sr">Bircan Elektrik Mühendislik</h1><div class="picks">'+entry.map(([id,t,,,,rels],i)=>'<section class="pk" data-panel="'+id+'"><img alt="" src="img/panel-'+id+'.webp"'+(i?'':' fetchpriority="high"')+'><div class="pk-txt"><p class="pk-where">'+places[i]+'</p><h2><a class="pk-link" href="'+url(id)+'">'+(heads[i]||t)+'</a></h2><div class="pk-more"><div><ul>'+rels.map(([k,l])=>'<li>'+a(k,l,false)+'</li>').join('')+'</ul></div></div></div></section>').join('')+'</div><footer><strong><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>Kayseri ve çevresi</strong><span>Yahyalı merkezli elektrik mühendisliği</span><button type="button" class="ft-cerez" data-cerez>Çerezler</button><a class="ft-map" href="https://maps.app.goo.gl/YwRZJt1DQknako1u6" target="_blank" rel="noopener" aria-label="Google Maps’te ofise yol tarifi al (yeni sekmede açılır)"><span><i>Google Maps’te </i>yol tarifi</span>'+arrow()+'</a>'+a('/#hizmet-alani','<span>Yol maliyeti<i>ni hesapla</i></span>','right')+'</footer>';
}
function initHome(){
 const scene=main.firstElementChild,stage=scene.querySelector('.picks'),ps=[...stage.children];
 const set=i=>{stage.classList.toggle('pk-has',i>=0);ps.forEach((p,j)=>{const on=i===j;p.classList.toggle('pk-on',on);p.querySelector('.pk-more').inert=!on})};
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
 const names=['Elektrik projesi','Anahtar teslim elektrik','Aydınlatma hesabı','Kamera ve güvenlik','Araç şarj altyapısı','Yangın algılama','Akıllı ev'];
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
  selected=points[entry[1][5][i]?.[0] || 'A4'];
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
Object.assign(synonyms,{B1:'sensor proses plc olcum otomasyon',B2:'motor surucu invertor vfd kontaktor hiz kontrol',B:'plc otomasyon endustriyel kontrol',C1:'dagitim panosu sigorta ana pano tali pano',C2:'motor kumanda koruma role kontaktor',C3:'kompanzasyon reaktif guc faktoru kondansator',C4:'pompa hidrofor kuyu pano',D2:'topraklama direnci olcum rapor',D4:'kacak akim test rcd',D:'olcum test ariza analiz',H:'proje kesif danismanlik',H2:'tarla bahce kuyu tarim proje',H3:'fabrika atolye ofis isletme proje',H4:'revizyon kesif metraj proje duzeltme',A3:'kablo tava kanal tesisat',A4:'akilli ev uzaktan isik perde priz',F2:'sulama otomasyon zamanlayici vana',G3:'nvr dvr kayit goruntu telefon uzaktan izleme',G:'kamera alarm guvenlik yangin diyafon','/salt/':'salt sigorta koruma gerilim dusumu hesap','/mpa/':'malzeme listesi metraj hesap planlama','/hakkimizda/':'firma bircan elektrik ilkeler garanti',rehber:'rehber ipucu bilgi nasil','hizmet-alani':'kayseri yahyali yol maliyeti bolge ilce'});
const desc={"A": "Kapsam, malzeme ve montajı baştan netleştiriyoruz", "A1": "Daire, apartman ve iş yeri için yeni ve yenileme tesisat", "A3": "İş yeri ve atölyede düzenli kablo yolu", "A4": "Işık, perde ve prizleri telefondan yönetin", "A5": "Otopark ve konut için şarj istasyonu altyapısı", "A2": "Mekânınıza göre aplik, spot ve led aydınlatma", "G": "Kamera, yangın algılama ve güvenlik sistemleri", "G1": "İnternetsiz bahçe ve tarla için 4G kamera", "G2": "Ev, apartman, okul ve iş yeri kameraları", "G3": "Görüntüleri kaydedin, telefondan izleyin", "G4": "Kapı zili, diyafon ve ağ kablolaması", "G5": "Duman algılama, siren ve ihbar", "H": "Proje, keşif ve danışmanlık", "H1": "Daire, apartman ve okul elektrik projesi", "H2": "Kuyu, pompa ve enerji bağlantı projesi", "H3": "Ofis, atölye ve fabrika elektrik projesi", "H4": "Mevcut projenin revizyonu ve keşif", "D": "Test, ölçüm ve arıza analizi", "D1": "Sigorta atması ve elektrik kesintisinin nedeni", "D2": "Topraklama direnci ölçümü ve raporu", "D3": "Kablo ve tesisat izolasyon ölçümü", "D4": "Rölenin doğru çalıştığını test edin", "D5": "Arıza bulma, bakım ve onarım", "C": "Dağıtım, kumanda ve kompanzasyon panoları", "C1": "Bina ve tesis için ana pano ve alt panolar", "C2": "Motorları çalıştıran ve koruyan pano", "C3": "Reaktif güç cezasını önlemek için", "C4": "Kuyu ve hidrofor pompaları için", "B": "Sensör, motor ve proses kontrolü", "B1": "Ölçüm verisiyle otomatik kontrol", "B2": "Motor hızı ve çalışma kontrolü", "B3": "Pompanın durumunu telefondan görün", "F": "Kuyu, pompa ve enerji bir arada", "F2": "Zamanlayıcı ve otomatik sulama", "E": "Güneş enerjisiyle çalışan sulama", "E1": "GES ile çalışan pompa ve sulama", "E2": "Şebeke elektriğiyle beslenen sulama", "/sulama/": "Kuyu ve pompaya göre tahmini maliyet", "/aydinlatma/": "Mekâna göre aydınlatma hesabı", "/salt/": "Sigorta, şalt ve koruma seçimi", "/mpa/": "Metraj ve malzeme listesi çıkarın", "Konut": "Daire, apartman, site ve okul", "Isletme": "Ofis, mağaza, atölye ve fabrika", "hizmet-alani": "Kayseri ve çevresi, yol maliyeti", "/hakkimizda/": "Firma, ilkeler ve çalışma şekli", "referanslar": "Biten işler ve müşteri yorumları", "rehber": "Teknik rehber ve ipuçları"};
const menu=[
 {id:'A',label:'Hizmetler',title:'Elektrik tesisatı',hint:'Ev, apartman ve iş yeri',members:'A',lead:['A'],items:['A1','A3','A4','A5']},
 {id:'A2',title:'Aydınlatma',hint:'Işık planı ve hesabı',members:'A2',lead:['A2'],items:['/aydinlatma/']},
 {id:'G',title:'Kamera, güvenlik ve yangın',hint:'Kamera, alarm, diyafon',members:'G',lead:['G'],items:['G1','G2','G3','G4','G5']},
 {id:'H',title:'Elektrik projeleri',hint:'Proje, keşif ve revizyon',members:'H',lead:['H'],items:['H1','H2','H3','H4']},
 {id:'D',title:'Arıza ve ölçüm',hint:'Sigorta atıyor, topraklama',members:'D',lead:['D'],items:['D1','D2','D3','D4','D5']},
 {id:'C',title:'Pano ve otomasyon',hint:'Pano imalatı, motor, kontrol',members:'B C',lead:['C','B'],items:['C1','C2','C3','C4','B1','B2','B3']},
 {id:'F',title:'Tarımsal sulama ve güneş enerjisi',hint:'Kuyu, pompa ve GES',members:'F E',lead:['F','E'],items:['F2','E1','E2','/sulama/']},
 {id:'places',label:'Mekâna göre',title:'Bina, işletme, tarla',hint:'Mekâna göre hizmetler ve bölge',members:'Konut Isletme hizmet-alani',items:['Konut','Isletme','hizmet-alani']},
 {id:'tools',label:'Hesaplama araçları',tone:'tools',title:'Hesaplayıcılar',hint:'Aydınlatma, sulama, şalt, malzeme',members:'tools',items:['/aydinlatma/','/sulama/','/salt/','/mpa/']},
 {id:'about',label:'Bircan Elektrik',title:'Bircan Elektrik',hint:'Hakkımızda, referans, iletişim',members:'about',items:['/hakkimizda/','referanslar','rehber']}
];
function directory(){
 const item=(k,cls='')=>'<a'+(cls?' class="'+cls+'"':'')+' href="'+url(k)+'"><span><b>'+nameOf(k)+'</b>'+(desc[k]?'<small>'+desc[k]+'</small>':'')+'</span>'+arrow('right')+'</a>';
 const sections=menu.map(g=>'<section data-family="'+g.id+'" data-members="'+g.members+'"'+(g.label?' data-label="'+g.label+'"':'')+(g.tone?' data-tone="'+g.tone+'"':'')+'><button aria-controls="items-'+g.id+'" aria-expanded="false"><span><b>'+g.title+'</b><small>'+g.hint+'</small></span>'+arrow('right')+'</button><div id="items-'+g.id+'" hidden><button class="menu-return">'+arrow('left')+' Hizmetler</button>'+(g.lead||[]).map(k=>item(k,'lead')).join('')+g.items.map(k=>item(k)).join('')+(g.id==='about'?'<a href="'+localPage('./hakkimizda/')+'#garanti"><span><b>Garanti</b></span>'+arrow('right')+'</a>'+btn('İletişim','contact','')+btn('Teklif al','request','')+'<button type="button" data-cerez>Çerezler</button>':'')+'</div></section>').join('');
 const quick=[['Kamera','kamera'],['Pano','pano'],['Arıza','ariza'],['Şarj istasyonu','sarj'],['Sulama','sulama'],['Aydınlatma','aydinlatma'],['Proje','proje']].map(([t,q])=>'<button type="button" data-q="'+q+'">'+t+'</button>').join('');
 return '<div class="directory"><form role="search"><input type="search" class="finder" autocomplete="off" aria-label="Hizmet veya araç ara" placeholder="Hizmet veya araç ara: kamera, pano, arıza, sulama"><button aria-label="Ara">'+arrow('right')+'</button></form><div class="matches" aria-live="polite" hidden></div><div class="browse"><div class="quick"><span>Sık aranan</span>'+quick+'</div><div class="groups">'+sections+'</div></div></div>';
}
function setupGroups(root){
 const groups=root.querySelector('.groups'),all=[...groups.children],mobile=matchMedia(document.querySelector('link[href^="phone.css"]')?.media||'(max-width:760px)'); // tek sütunlu menü phone.css ile gelir
 let timer;
 const toggle=(s,focus=false)=>{
  clearTimeout(timer);
  groups.classList.toggle('drilled',!!s);
  for(const el of all){
   el.classList.toggle('chosen',el===s);
   el.firstElementChild.setAttribute('aria-expanded',el===s);
   el.lastElementChild.hidden=el!==s;
  }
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
 const init=()=>toggle(mobile.matches?null:all.find(s=>s.dataset.members.split(' ').includes(current==='A2'?'A2':current==='Bolge'?'A':current.length>2?current:serviceFamily(current)))||all[0]);
 init();mobile.addEventListener('change',init,{signal:menuEvents.signal})
}
let searchIndex;
function lev(x,y){if(Math.abs(x.length-y.length)>1)return 9;const d=[...Array(y.length+1).keys()];for(let i=1;i<=x.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=y.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(x[i-1]===y[j-1]?0:1));p=t}}return d[y.length]}
function buildIndex(){
 const keys=[...new Set([...ids.filter(k=>k!=='Bolge'&&k!=='F1'),...Object.keys(morePages),...toolList.map(([k])=>k).filter(k=>!k.startsWith('/#'))])];
 return keys.map(k=>{
  const title=nameOf(k)||'';
  const group=k==='/hakkimizda/'||Object.hasOwn(morePages,k)&&k!=='hizmet-alani'?'Bircan Elektrik':k.startsWith('/')?'Hesaplama aracı':k.length===2?serviceGroup(k):['Konut','Isletme','hizmet-alani'].includes(k)?'Mekân':'Hizmet grubu';
  const words=t=>fold(t||'').split(/[^a-z0-9]+/).filter(Boolean);
  return {k,title,group,tw:words(title),ow:words([desc[k],synonyms[k],group].join(' ')),ft:fold(title)}
 })
}
function wordScore(t,ws,hi,lo){
 let best=0;
 for(const w of ws){
  if(w.startsWith(t))best=Math.max(best,hi);
  else if(t.length>=3&&w.includes(t))best=Math.max(best,lo);
  else if(t.length>5&&w.startsWith(t.slice(0,-2)))best=Math.max(best,lo);
  else if(t.length>=5&&lev(t,w)<=1)best=Math.max(best,lo-1)
 }
 return best
}
const dolgu=new Set('bir ve ile icin cok ne mi mu istiyorum istiyoruz lazim gerek gerekiyor geliyor benim bizim eve evde evimde evime bahceme bahcede taktirma taktirmak yaptirma yaptirmak'.split(' '));
// Hizmet adını bilmeden sorununu yazanlar için: kalıp eşleşirse bu sayfalar önce gelir. Kalıplar fold() edilmiş metne bakar.
const sorunlar=[
 [/reaktif|kapasitif|enduktif/,['C3','D5']],
 [/fatura/,['D5','C3','D3']],
 [/carpiyor|carpti|carpilma|gidiklan|kacak var/,['D2','D1','D5']],
 [/(sigorta|sartel|salter|role).*(at|dus|ac)(iyor|ti|ar)|kacak akim/,['D1','D5','D4']],
 [/(voltaj|gerilim).*(yuks|dus(?!um)|oynu|degis|dalga)|(lamba|isik|ampul).*(titri|yanip son|kisil)/,['D5','C1','/salt/']],
 [/kesil|elektrik (yok|gitti|gidiyor)|yanik|kivilcim|isiniyor/,['D5','D1','D3']],
 [/(pompa|motor|hidrofor).*(calism|durdu|yandi|ariza|su basm)|kuyudan su/,['D5','C4','B3']],
 [/gunes|solar|\bges\b/,['E','E1','/sulama/']],
 [/(araba|arac|otomobil|tesla|togg).*sarj|sarj/,['A5']],
 [/akim koru|gerilim koru|koruma role|asiri gerilim|parafudr/,['/salt/','C1','D1']],
 [/asansor/,['C2','C1']]
];
function searchHits(q){
 searchIndex||=buildIndex();
 const once=(sorunlar.find(([k])=>k.test(q))?.[1]||[]).map(k=>searchIndex.find(e=>e.k===k)).filter(Boolean);
 if(!once.length)return hizmetAra(q);
 return [...new Set([...once,...tamEslesme(q,q.split(/\s+/).filter(Boolean))])].slice(0,6)
}
function hizmetAra(q){
 const tokens=q.split(/\s+/).filter(Boolean),tam=tamEslesme(q,tokens);
 return tam.length||tokens.length<2?tam:kismiEslesme(tokens.filter(t=>!dolgu.has(t)))
}
// Bütün kelimeleri taşıyan hizmet yoksa: eşleşen kelimeler toplanır, az hizmette geçen (ayırt edici) kelime daha ağır basar.
function kismiEslesme(tokens){
 const puan=tokens.map(t=>searchIndex.map(e=>Math.max(wordScore(t,e.tw,10,6),wordScore(t,e.ow,4,3))));
 const agirlik=puan.map(p=>1/Math.max(1,p.filter(Boolean).length));
 return searchIndex.map((e,n)=>({e,n,sum:puan.reduce((s,p,i)=>s+p[n]*agirlik[i],0)})).filter(h=>h.sum).sort((x,y)=>y.sum-x.sum||x.n-y.n).slice(0,5).map(h=>h.e)
}
function tamEslesme(q,tokens){
 return searchIndex.map((e,n)=>{
  let sum=0;
  for(const t of tokens){
   const sc=Math.max(wordScore(t,e.tw,10,6),wordScore(t,e.ow,4,3));
   if(!sc)return null;sum+=sc
  }
  if(e.ft.startsWith(q))sum+=6;
  if(e.k.startsWith('/')&&/hesap|maliyet|fiyat|metraj/.test(q))sum+=6;
  if(e.k.length===2)sum+=1;
  return {e,sum,n}
 }).filter(Boolean).sort((x,y)=>y.sum-x.sum||x.n-y.n).slice(0,8).map(h=>h.e)
}
function mark(e,tokens){
 const t=e.title,f=fold(t);
 if(f.length!==t.length)return t;
 const on=new Array(t.length).fill(false);
 for(const w of tokens){let i=f.indexOf(w);while(i>-1&&w.length>1){for(let j=i;j<i+w.length;j++)on[j]=true;i=f.indexOf(w,i+w.length)}}
 let out='',open=false;
 for(let i=0;i<t.length;i++){if(on[i]!==open){out+=on[i]?'<mark>':'</mark>';open=on[i]}out+=t[i]}
 return out+(open?'</mark>':'')
}
function setupDirectory(root){
 setupGroups(root);
 const field=root.querySelector('input'),results=root.querySelector('.matches'),list=root.querySelector('.browse');
 root.querySelectorAll('a[href="'+url(current)+'"]').forEach(link=>link.setAttribute('aria-current','page'));
 field.oninput=()=>{
  const q=fold(field.value);
  results.hidden=!q;list.hidden=!!q;
  if(!q){results.replaceChildren();return}
  const tokens=q.split(/\s+/).filter(Boolean),hits=searchHits(q);
  results.innerHTML=hits.length?hits.map(e=>'<a href="'+url(e.k)+'"><span><b>'+mark(e,tokens)+'</b>'+(desc[e.k]?'<small>'+desc[e.k]+'</small>':'')+'</span><em>'+e.group+'</em></a>').join(''):'<p>"'+field.value.trim().replace(/[<>&"]/g,'')+'" için sonuç bulunamadı. Daha kısa bir kelime deneyin ya da bize yazın.</p><button type="button" class="back-all">Tüm hizmetlere dön</button>'+btn('İletişim','contact','');
  const clear=results.querySelector('.back-all');if(clear)clear.onclick=()=>{field.value='';field.oninput();field.focus()}
 };
 root.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{field.value=b.dataset.q;field.oninput();field.focus()});
 field.onkeydown=e=>{
  if(e.key==='ArrowDown'&&!results.hidden){e.preventDefault();results.querySelector('a')?.focus()}
  if(e.key==='Escape'&&field.value){e.preventDefault();e.stopPropagation();field.value='';field.oninput()}
 };
 results.onkeydown=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  const links=[...results.querySelectorAll('a')],i=links.indexOf(document.activeElement);
  if(i<0)return;e.preventDefault();
  if(e.key==='ArrowDown')links[Math.min(i+1,links.length-1)].focus();
  else if(i===0)field.focus();else links[i-1].focus()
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
const pathIds=new Map(Object.entries(servicePaths).map(([id,path])=>[path,id]));
const routeMeta=JSON.parse(document.getElementById('route-meta')?.textContent||'null');
const canNavigate=routeMeta && /^https?:$/.test(location.protocol) && !main.hasAttribute('data-company');
const pathId=()=>pathIds.get(location.pathname.replace(/index\.html$/,''));
const faqNode=[...document.querySelectorAll('script[type="application/ld+json"]')].find(s=>s.textContent.includes('"FAQPage"'));
function syncPage(){
 if(!canNavigate)return;
 const service=pathId();
 if(service)main.dataset.service=service;
 else delete main.dataset.service;
 const [name,description]=routeMeta[service||'Bolge'];
 const title=service?name+' · Yahyalı, Kayseri | Bircan Elektrik Mühendislik':'Bircan Elektrik Mühendislik · Yahyalı';
 const origin='https://bircanelektrik.com.tr';
 const url=origin+(servicePaths[service]||'/');
 document.title=title;
 document.querySelector('link[rel=canonical]').href=url;
 document.querySelector('meta[name=description]').content=description;
 for(const [key,value] of Object.entries({title,description,url})){
  document.querySelectorAll('meta[property="og:'+key+'"],meta[name="twitter:'+key+'"]').forEach(m=>m.content=value);
 }
 if(faqNode){
  if(service)faqNode.remove();
  else if(!faqNode.isConnected)document.head.append(faqNode);
 }
 let tag=document.getElementById('service-schema');
 if(!service){tag?.remove();return}
 if(!tag){
  tag=document.createElement('script');tag.id='service-schema';tag.type='application/ld+json';document.head.append(tag);
 }
 const common={'@context':'https://schema.org',description,url};
 tag.textContent=JSON.stringify(['D4','Konut','Isletme'].includes(service)?
  {...common,'@type':'WebPage',name}:
  {...common,'@type':'Service',serviceType:name,provider:{'@type':'ElectricalContractor',name:'Bircan Elektrik Mühendislik',url:origin+'/'}});
}
let renderedURL;

function render(){
 // D01: bozuk kodlanmış adres (ör. /#%) sahneyi bozmadan ana sayfaya düşer
 let raw;try{raw=decodeURIComponent(location.hash.slice(1))}catch(e){raw='';history.replaceState(null,'',location.pathname+location.search)}
 // Eski yer imlerini kalıcı adrese taşı, sorgu parametrelerini koru.
 if(raw && /^https?:$/.test(location.protocol) && !main.hasAttribute('data-company')){
  const legacy=Object.keys(servicePaths).find(k=>k.toLowerCase()===raw.toLowerCase());
  if(legacy){
   if(!canNavigate){location.replace(servicePaths[legacy]+location.search);return}
   history.replaceState(history.state,'',servicePaths[legacy]+location.search);
   raw=legacy;
  }
 }
 if(!raw)raw=pathId()||(!canNavigate && main.dataset.service)||'';
 const key=raw.toLowerCase();
 main.firstElementChild?.valley?.destroy();
 motion?.abort();
 const id=ids.find(k=>k.toLowerCase()===(key.startsWith('teklif-')?key.slice(7):key))||aliases[key]||'Bolge';
 // Tanınmayan adres ana sayfayı ve hizmet listesini açar, ziyaretçi yanlış bağlantıyı fark eder
 const taninmadi=raw&&id==='Bolge'&&!['bolge','hero','hizmetler','teknik','teklif','hakkimizda','garanti'].includes(key)&&!/^(teklif|proje)-/.test(key)&&key!=='yorumlar'&&!Object.hasOwn(morePages,key)&&!main.hasAttribute('data-company');
 // Ana sayfanın tek adresi /
 if(key==='bolge'&&/^http/.test(location.protocol)&&!main.hasAttribute('data-company'))history.replaceState(history.state,'','/'+location.search);
 if(id==='F1'){location.replace(localPage('./sulama/'));return}
 if(key==='hakkimizda'){location.replace(localPage('./hakkimizda/'));return}
 syncPage();
 renderedURL=location.href;
 removeMaps();
 current=id;const n=ids.indexOf(id)+3;
 document.onkeydown=null;main.onclick=null;dismissMenu();
 if(main.hasAttribute('data-company')||key==='ilkeler'||key==='surec'){
  observer.disconnect();
  showCompany(main,main.hasAttribute('data-company')?(key==='garanti'?'garanti':'about'):key,head(3));
  bindHeader();
  return;
 }
 if(key.startsWith('proje-')){showPage('referanslar');startMotion();return}
 if(key==='yorumlar'||Object.hasOwn(morePages,key)){showPage(key);startMotion();return}
 if(main.dataset.service!==id && (id!=='Bolge'||!canNavigate))document.title=(id==='Bolge'?'Yahyalı':pages[id].title)+' · Bircan Elektrik Mühendislik';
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
 if(key==='teklif'||key.startsWith('teklif-')){openPanel('request')}
 if(taninmadi){openPanel('all');panel.querySelector('#panel-title').textContent='Aradığınız sayfa bulunamadı'}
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
   if(e.pointerType!=='mouse'||innerWidth<=1050||panel.open&&!autoClose)return;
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
 clearMenuTimers();
 const fly=!!trigger?.closest('header')&&['all','tools'].includes(kind)&&innerWidth>1050;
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
 const title=({all:'Tüm hizmetler',tools:'Hesaplama araçları',request:'Talep oluştur',contact:'İletişim'})[kind];
 const contact='<a href="tel:+905340140949">Burak Bircan (SMM) · 0534 014 09 49</a><a href="tel:+905378754414">İkinci telefon · 0537 875 44 14</a>';
 const body={all:directory(),tools:toolList.map(([k,t])=>a(k,t)).join(''),contact:contact+contactInfo()+btn('Teklif al'),request:requestForm(current)}[kind];
 panel.innerHTML='<button class="close" aria-label="Kapat">×</button><h2 id="panel-title">'+title+'</h2>'+body+(backToMenu?btn('Hizmetlere dön','all','back-menu','left'):'');
 const form=panel.querySelector('form:not([role])');if(form)bindRequest(form,current);
 panel.scrollTop=0;
 if(fly)panel.open=true;else panel.showModal();
 if(kind==="all")setupDirectory(panel.querySelector(".directory"));
 if(!hover)panel.querySelector(kind==='all'&&matchMedia('(pointer:fine)').matches?'.finder':'.close').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');
 if(e.target===panel){const bounds=panel.getBoundingClientRect();if(e.clientX<bounds.left||e.clientY<bounds.top||e.clientX>bounds.right||e.clientY>bounds.bottom)dismissMenu(true)}
 if(el?.dataset.action)openPanel(el.dataset.action,el);
 else if(el?.classList.contains('close')||el?.matches('dialog a,dialog [data-cerez]'))dismissMenu(el.classList.contains('close'));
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
 if(current==='H1')window.extendBuildingTour(main,signal);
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
async function changeScene(backward=false){
 const ticket=++sequence;
 crossing?.skipTransition();
 const target=(location.hash.slice(1)||pathId()||'').toLowerCase();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(await Valley.route(target,ticket,reduce))return;
 if(ticket!==sequence)return;
 if(reduce||['f1','hakkimizda'].includes(target)){render();return}
 const outward=backward===true||!target||target==='bolge'||target==='hero'||
  (current?.length===2&&target===serviceFamily(current).toLowerCase());
 if(!document.startViewTransition){
  render();
  main.firstElementChild?.classList.add(outward?'route-back':'route-intro');
  return;
 }
 const root=document.documentElement;
 root.classList.toggle('outward',outward);
 // The browser blends the old and new views while the new page is already interactive.
 const transition=document.startViewTransition(()=>{
  if(ticket===sequence)render();
 });
 crossing=transition;
 transition.ready.catch(()=>{});
 const clear=()=>{
  if(crossing===transition){crossing=null;root.classList.remove('outward','landing')}
 };
 transition.finished.then(clear,clear);
 await transition.updateCallbackDone;
}
if(canNavigate){
 // Keep relative images, scripts and links rooted at the same directory after pushState.
 if(!document.querySelector('base')){
  const baseTag=document.createElement('base');baseTag.href='/';document.head.prepend(baseTag);
 }
 const destination=e=>{
  const link=e.target.closest('a[href]');
  if(!link||link.target||link.hasAttribute('download'))return;
  const dest=new URL(link.href);
  if(dest.origin!==location.origin)return;
  if(pathIds.has(dest.pathname)&&!dest.hash)return dest;
  if(dest.pathname==='/'&&(!dest.hash||dest.hash==='#Bolge')){
   dest.hash='';return dest;
  }
 };
 const warmed=new Map();
 function warm(e){
  if(navigator.connection?.saveData||navigator.connection?.effectiveType?.includes('2g'))return;
  const id=pathIds.get(destination(e)?.pathname);
  if(!id||id===current)return;
  const n=ids.indexOf(id)+3;
  const mobile=portraitScenes.has(n)&&matchMedia('(max-aspect-ratio:1/1)').matches;
  const code=({Konut:'konut-avlu-v2',A2:'isik-0',C:'18'})[id]||String(n).padStart(2,'0')+(mobile?'m':'');
  if(warmed.has(code))return;
  const img=new Image();img.decoding='async';img.fetchPriority='low';
  img.src='img/'+code+'.webp';
  warmed.set(code,img);
  if(warmed.size>3)warmed.delete(warmed.keys().next().value);
  img.decode().catch(()=>warmed.delete(code));
 }
 let hover;
 document.addEventListener('pointerover',e=>{
  clearTimeout(hover);
  if(e.pointerType==='mouse'&&e.target.closest('a[href]'))hover=setTimeout(()=>warm(e),75);
 });
 document.addEventListener('pointerout',()=>clearTimeout(hover));
 document.addEventListener('focusin',warm);
 document.addEventListener('pointerdown',warm,{passive:true});
 let pendingURL,entryIndex=window.navigation?.currentEntry?.index;
 function navigate(){
  const requested=location.href;
  if(pendingURL===requested||(!pendingURL && requested===renderedURL))return;
  pendingURL=requested;
  const nextIndex=window.navigation?.currentEntry?.index;
  const backward=nextIndex<entryIndex;
  entryIndex=nextIndex;
  changeScene(backward).then(()=>{
   if(pendingURL!==requested)return;
   renderedURL=location.href;pendingURL=null;
   window.dispatchEvent(new Event('bircan:navigate'));
  }).catch(error=>{
   console.error(error);
   if(pendingURL===requested)location.reload();
  });
 }
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const dest=destination(e);
  if(!dest)return;
  e.preventDefault();
  if(dest.href===location.href){window.scrollTo(0,0);return}
  history.pushState(null,'',dest.href);
  navigate();
 });
 window.addEventListener('popstate',navigate);
 window.addEventListener('hashchange',navigate);
}else window.addEventListener('hashchange',main.hasAttribute('data-company')?render:changeScene);
render();

