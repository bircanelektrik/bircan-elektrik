const projeAdresi=p=>'proje-'+fold(p.baslik).split(/[^a-z0-9]+/).filter(Boolean).join('-');
const morePages={referanslar:'Projeler ve yorumlar',rehber:'Teknik rehber','hizmet-alani':'Hizmet alanı ve yol maliyeti'};
const aliases={hero:'Bolge',maliyet:'H',ilkeler:'H',surec:'A',isletme:'Isletme'};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function menuLinks(id){
 return ({A:[['/mpa/','Malzeme planı'],['/aydinlatma/','Aydınlatma hesabı']],C:[['/salt/','Şalt ve koruma hesabı']],F:[['F1','Sulama asistanı ve maliyet']],D:[['rehber','Teknik rehber']],H:[['referanslar','Projeler ve yorumlar']],E:[['F1','Sulama asistanı']] }[id]||[]).map(([k,t])=>a(k,t)).join('')
}
function enrich(id){
 const i='ABCDEFGH'.indexOf(id),item=workInfo[i];
 let content='';
 if(item){
  const existing=pages[id].links.map(k=>fold(pages[k].title))
  const features=item.features.filter(t=>!existing.includes(fold(t))&&!/Ticari GES/.test(t));
  content='<details><summary>Hizmet kapsamı</summary><p>'+(id==='E'?'Sulama pompasını güneş enerjisiyle çalıştıran sistemlerin kurulumu ve entegrasyonu.':esc(item.full))+'</p><ul>'+features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>'+(item.note?'<h3>'+esc(item.noteTitle)+'</h3><p>'+esc(item.note)+'</p>':'')+('ABCEFG'.includes(id)?'<h3>Garanti</h3><p>İşinize özel garanti belgesi istiyorsanız fiyat teklifi aşamasında bize iletin. Belgede kapsamı, süreyi ve geçerli olduğu koşulları yazarız. Belge istememiş olmanız kanundan doğan haklarınızı ortadan kaldırmaz.</p>':'')+'</details>'
 }
 if(id==='H'){
  const [intro,...points]=sourceText.maliyet[2].split(' ↓ ');
  content+='<section><h3>Yahyalı’dan proje örnekleri</h3><a href="/bina-elektrik-projesi/?bolum=ornekler" style="display:inline-block;padding:14px 0;text-decoration:underline;text-underline-offset:5px">Kat planlarını ve pano detaylarını incele ↗</a></section><section id="maliyet"><h3>Projelendirme maliyeti nasıl etkiler?</h3><p>'+esc(intro.split('. ').slice(1).join('. '))+'</p><p>'+esc(sourceText.maliyet[1])+'</p><ul>'+points.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><figure><figcaption>Toplam sahip olma maliyeti</figcaption><svg aria-label="Yıllar içinde arıza, kayıp, revizyon ve hasar maliyetlerinin ilk fiyat avantajını aşabildiği temsili karşılaştırma" viewBox="0 0 480 155"><path d="M12 6V140H472" fill="none" stroke="#999"/><path d="M14 110L100 106V90H185V66H310V34H375V12H470" stroke="#a7371c" stroke-width="3" fill="none"/><path d="M14 82L470 60" stroke="#005446" stroke-width="3"/></svg><small>Turuncu çizgi yalnızca ilk fiyata göre seçimi, yeşil çizgi projelendirilmiş kurulumu gösterir. Grafik temsilidir. Gerçek değerler projeye göre hesaplanır.</small></figure></section><section id="ilkeler"><h3>Proje ilkeleri</h3>'+sourceText.ilkeler.map((t,j)=>'<details><summary>'+['Güvenilirlik','Süreklilik','Kalite ve verimlilik','Parça değişimi ve bakım'][j]+'</summary><p>'+esc(t.slice(t.indexOf(['Her koruma','Bir devredeki','Malzeme,','Standart ürün'][j])))+'</p></details>').join('')+'</section>'
 }
 if(id==='Isletme')content+='<section id="isletme"><h3>Teslim sonrası bakım ve servis</h3><p>Periyodik bakım, arıza servisi ve verimlilik çalışması ayrı, ücretli hizmetlerdir. Kapsamı işletmenize göre belirleriz.</p>'+sourceText.isletme.map(t=>'<p>'+esc(t)+'</p>').join('')+'</section>';
 return content
}
function contactInfo(){
 return '<p>Gazibeyli, Yahya Efendi Sk. No:2/C, Yahyalı/Kayseri</p><a href="mailto:bircannelektrik@gmail.com">bircannelektrik@gmail.com</a><a href="https://maps.app.goo.gl/YwRZJt1DQknako1u6">Yol tarifi ↗</a><a href="https://www.instagram.com/bircanelektrik/">Instagram ↗</a>'+a('hizmet-alani','Yol maliyeti')+a('/hakkimizda/','Hakkımızda')
}
function requestForm(id){
 return '<form class="inquiry">'+(id==='Bolge'?'':'<strong>'+esc(nameOf(id))+'</strong>')+'<p>Keşif için işin yapılacağı yeri ve ihtiyacınızı kısaca yazın. Yalnızca soru sormak isterseniz adınız, telefonunuz ve sorunuz yeterli.</p><label>Ad soyad *<input required name="person" autocomplete="name" maxlength="90"></label><label>Telefon *<input required name="phone" type="tel" autocomplete="tel" maxlength="30"></label><label>E-posta<input name="email" type="email" maxlength="150"></label><label>Konum<input name="place" maxlength="120"></label><label>Hizmet'+sourceText.options.replace('<select','<select name="service"').replace('Güneş Enerji Sistemleri','Tarımsal güneş enerjisi')+'</label><label>'+(id==='H2'?'Varsa kuyu ve pompa bilgileri':'Sorunuz veya ayrıntılar')+'<textarea name="note" maxlength="650"></textarea></label><p>Bilgileriniz sitede kaydedilmez. Mesajı WhatsApp’ta inceleyip siz gönderirsiniz. <a href="/gizlilik/">Gizlilik ve KVKK metni</a></p><button class="cta">WhatsApp’ta aç ↗</button></form>'
}
function bindRequest(f,id){
 const scope=typeof Pano==='undefined'?'':Pano.summary();
 if(scope){
  const recap=document.createElement('details');
  recap.className='plan-recap';recap.innerHTML='<summary>Teklif kapsamı</summary><p></p>';
  recap.querySelector('p').textContent=scope;
  f.querySelector('p').after(recap)
 }
 const i='ABCDEFGH'.indexOf(serviceFamily(id));
 f.elements.service.selectedIndex=id==='Konut'?1:!/^[A-H][0-9]?$/.test(id)||i<0?0:i+1; // B01: yalnız gerçek hizmet kimliklerinden ön seçim
 if(id==='A5')f.elements.service.value='sarj';
 const tel=f.elements.phone;tel.oninput=()=>tel.setCustomValidity('');
 let sonGonderim=0;
 f.onsubmit=e=>{
  e.preventDefault();const v=Object.fromEntries(new FormData(f));
  if(![v.person,v.phone].every(t=>t.trim())){alert('Yıldızlı alanları doldurun.');return}
  // B02: telefon yalnız rakam, boşluk, + ( ) - . içerebilir ve en az 7 rakam taşımalı
  const t=v.phone.trim();if(!/^[0-9+()\-.\s]+$/.test(t)||t.replace(/\D/g,'').length<7){tel.setCustomValidity('Geçerli bir telefon numarası yazın.');tel.reportValidity();tel.focus();return}
  // B03: çift tıklamada tek çağrı; 1,5 sn sonra yeniden denemeye izin verilir
  const simdi=Date.now();if(simdi-sonGonderim<1500)return;sonGonderim=simdi;
  const msg=['Yeni teklif talebi',nameOf(id),v.person.trim(),v.phone.trim(),v.email,v.place.trim(),v.service&&f.elements.service.selectedOptions[0].text,scope,v.note,'bircanelektrik.com.tr'].filter(Boolean).join('\n');
  window.bircanContact?.('quote_whatsapp'); window.open('https://wa.me/905340140949?text='+encodeURIComponent(msg),'_blank','noopener')
 }
}
function showPage(key){
 const route=key;if(key==='yorumlar')key='referanslar';
 current=key;const title=morePages[key];document.title=title+' · Bircan Elektrik Mühendislik';
 const hero=key;
 main.innerHTML='<div class="inside '+hero+'"><div class="cover">'+head(3)+'<div class="intro">'+back('Bolge','Ana sayfa')+'<h1>'+title+'</h1></div></div><article class="reading"><div id="feature"></div><div class="nextlinks">'+Object.entries(morePages).filter(([k])=>k!==key).map(([k,t])=>a(k,t)).join('')+a('/hakkimizda/','Hakkımızda')+'</div></article></div>';
 bindHeader();const host=document.querySelector('#feature');
 if(key==='referanslar')portfolio(route);

 if(key==='rehber'){host.innerHTML=sourceText.rehber;bindGuide()}
 if(key==='hizmet-alani')road(host);
 window.scrollTo(0,0);main.focus({preventScroll:true});
}
function swipe(el,fn){
 let x,y;
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 el.ontouchend=e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY)*1.4)fn(Math.sign(dx))};
 el.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();fn(e.key==='ArrowRight'?1:-1)}};
 el.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>fn(+b.dataset.dir))
}
const pager='<div class="pager"><button aria-label="Önceki" data-dir="-1">←</button><span class="counter"></span><button aria-label="Sonraki" data-dir="1">→</button></div>';
function reviews(host){
 const d=window.BIRCAN_YORUMLAR, all=readReviews(d.yorumlarMetni);
 const written=all.filter(r=>r.yorum), picks=written.filter(r=>r.kart!==false);
 // Start the archive with the next review so the lead quote is not repeated directly below.
 if(written[0] && written[0]===picks[0])written.push(written.shift());
 const scores=all.filter(r=>!r.yorum);
 const mean=all.length?(all.reduce((s,r)=>s+r.yildiz,0)/all.length).toFixed(2).replace('.',','):'–';
 const stars=r=>'<span class="rv-stars" role="img" aria-label="5 üzerinden '+r.yildiz+'">'+'★'.repeat(r.yildiz)+'☆'.repeat(5-r.yildiz)+'</span>';
 const person=r=>'<div class="rv-person"><b>'+esc(r.ad)+'</b><small>'+esc(r.tarih)+'</small></div>';
 host.innerHTML='<div class="rv-summary"><strong>'+mean+'</strong><a href="'+esc(d.googleLink)+'" target="_blank" rel="noopener">Google’da '+all.length+' değerlendirme '+arrow()+'</a><a class="rv-write" href="'+esc(d.yorumYazLink)+'" target="_blank" rel="noopener">Google’da yorum yaz '+arrow()+'</a></div>'+
 '<div class="rv-list">'+written.map(r=>'<article>'+person(r)+stars(r)+'<p>'+esc(r.yorum)+'</p></article>').join('')+'</div>'+
 (scores.length?'<details class="rv-more"><summary>Yalnızca puan verenler ('+scores.length+')</summary><ul>'+scores.map(r=>'<li>'+person(r)+stars(r)+'</li>').join('')+'</ul></details>':'');
 return picks.map(r=>stars(r)+'<blockquote>“'+esc(r.yorum)+'”</blockquote>'+person(r));
}
function portfolio(key){
 const projects=BIRCAN_IMAGES.projeler;
 const root=main.querySelector('.inside');
 const hero=root.querySelector('.cover');
 const host=root.querySelector('#feature');
 const controls=n=>'<div class="folio-controls"><button data-dir="-1" aria-label="Önceki '+n+'">'+arrow('left')+'</button><span></span><button data-dir="1" aria-label="Sonraki '+n+'">'+arrow('right')+'</button></div>';
 hero.querySelector('.intro').remove();
 hero.insertAdjacentHTML('beforeend',`
  <h1 class="sr">Projeler ve yorumlar</h1>
  <div class="folio-pair">
   <section class="folio-panel folio-work" aria-label="Tamamlanan projeler">
    <img alt="" fetchpriority="high">
    <div class="folio-content">
     <h2>Tamamlanan projeler</h2><a href="/bina-elektrik-projesi/?bolum=ornekler" style="display:inline-flex;align-items:center;min-height:44px;margin-bottom:12px;color:#ffdfac;text-decoration:underline;text-underline-offset:5px">Elektrik proje çizimleri ↗</a>
     <div aria-live="polite" class="folio-current"></div>
     <div class="folio-row">${controls('proje')}<button data-list="0">Tüm projeler ${arrow('down')}</button></div>
    </div>
   </section>
   <section class="folio-panel folio-voices" aria-label="Müşteri yorumları">
    <img alt="" src="img/yorum-montaj.webp">
    <div class="folio-content">
     <h2>Müşteri yorumları</h2>
     <div aria-live="polite" class="folio-current"></div>
     <div class="folio-row">${controls('yorum')}<button data-list="1">Tüm yorumlar ${arrow('down')}</button></div>
    </div>
   </section>
  </div>`);
 hero.insertAdjacentHTML('beforeend',back('Bolge','Ana sayfa'));
 host.innerHTML='<div class="folio-nav"><button aria-controls="folio-projects">Tamamlanan projeler</button><button aria-controls="folio-reviews">Müşteri yorumları</button></div><div id="folio-projects"></div><div id="folio-reviews"></div>';
 const tabs=host.querySelector('.folio-nav'),areas=[host.children[1],host.children[2]];
 const openProject=gallery(areas[0]);
 const picks=reviews(areas[1]);
 function select(i,move){
  areas.forEach((el,j)=>{el.hidden=i!==j;tabs.children[j].setAttribute('aria-pressed',String(i===j))});
  if(move){
   tabs.children[i].focus({preventScroll:true});
   tabs.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
 }
 select(key==='yorumlar'?1:0,false);
 Array.from(tabs.children).forEach((b,i)=>b.onclick=()=>select(i,false));
 hero.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>select(+b.dataset.list,true));
 function slider(panel,data,start,draw){
  let i=start;
  const current=panel.querySelector('.folio-current');
  function slide(step){
   i=(i+step+data.length)%data.length;
   draw(data[i],i,current);
   panel.querySelector('.folio-controls span').textContent=String(i+1).padStart(2,'0')+' / '+data.length;
  }
  panel.querySelector('.folio-controls').hidden=data.length<2;
  if(!data.length)return;
  swipe(panel,slide);slide(0);
 }
 const work=hero.querySelector('.folio-work');
 const featured=projects;
 slider(work,featured,0,(p,i,el)=>{
  work.querySelector('img').src='img/'+p.cover+'.webp';
  el.innerHTML='<small>'+esc(p.yer)+'</small><button class="folio-title">'+esc(p.baslik)+' '+arrow()+'</button>';
  const button=el.lastElementChild;
  button.onclick=()=>{select(0,false);openProject(p,button)};
 });
 slider(hero.querySelector('.folio-voices'),picks,0,(html,i,el)=>{el.innerHTML=html});
}


const validPhoto=url=>/^img\/saha-[a-z-]+\.webp$/.test(url)||/^https?:\/\//i.test(url)&&!/^https?:\/\/ibb\.co\//i.test(url);
function projectImage(node,p,at=0,report=()=>{}){
 const urls=p.fotolar.filter(validPhoto);let attempts=0;
 node.innerHTML='<span class="project-caption">'+esc(p.ozellikler.slice(0,3).join(' · ')||p.aciklama||p.baslik)+'</span>';
 if(node.closest('dialog'))node.insertAdjacentHTML('beforeend','<small class="photo-wait" role="status">Fotoğraf yükleniyor…</small>');
 function next(){
  if(attempts>=urls.length){node.querySelector('.photo-wait')?.remove();if(node.closest('dialog'))node.insertAdjacentHTML('beforeend','<small>Fotoğraf şu anda yüklenemiyor.</small>');return}
  const i=(at+attempts++)%urls.length,im=new Image();
  im.alt=p.baslik;im.referrerPolicy='no-referrer';im.onload=()=>{if(node._token!==next)return;if(im.naturalWidth===180&&im.naturalHeight===180)return next();if(node._token===next){node.replaceChildren(im);report(i)}};
  im.onerror=()=>{if(node._token===next)next()};im.src=urls[i]
 }
 node._token=next;next()
}
function gallery(host){
 const projects=BIRCAN_IMAGES.projeler;
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 const source=p=>'img/'+p.cover+'.webp';
 host.innerHTML='<div class="archive-nav"><div class="filters">'+['Tümü','Konut','Ticari','Endüstriyel','Altyapı','Saha'].map((label,i)=>'<button aria-pressed="'+(!i)+'">'+label+'</button>').join('')+'</div><span class="total" aria-live="polite"></span></div><div class="worklist"></div><dialog id="photoView" aria-labelledby="workTitle"></dialog>';
 const list=host.querySelector('.worklist'),viewer=host.querySelector('dialog');
 const filters=[...host.querySelectorAll('.filters button')];
 const meta=p=>'<small>'+esc(p.yer)+'<em></em>'+esc(p.etiket||p.kategori)+'</small>';
 function thumb(p){
  const img=new Image();img.src=source(p);img.alt=p.baslik;
  img.onerror=()=>{if(img.parentElement)projectImage(img.parentElement,p)};
  return img
 }
 function show(p,origin){
  const total=p.fotolar.filter(validPhoto).length;
  const rect=origin.querySelector('img')?.getBoundingClientRect()||origin.getBoundingClientRect();
  viewer.innerHTML='<button class="exit" aria-label="Kapat">×</button><section class="media"></section><article>'+meta(p)+'<h2 id="workTitle">'+esc(p.baslik)+'</h2><p>'+esc(p.aciklama)+'</p>'+p.detay.map(t=>'<p>'+esc(t)+'</p>').join('')+'<ul>'+p.ozellikler.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>'+pager+'</article>';
  const media=viewer.querySelector('.media'),counter=viewer.querySelector('.counter');
  let i=0;
  function slide(delta){
   if(!total)return;
   i=(i+delta+total)%total;counter.textContent=(i+1)+' / '+total;
   if(total>1){const ahead=new Image();ahead.referrerPolicy='no-referrer';ahead.src=p.fotolar.filter(validPhoto)[(i+1)%total]}
   if(!i){
    media._token=null;const cover=thumb(p);media.replaceChildren(cover);
    const full=new Image();full.alt=p.baslik;full.referrerPolicy='no-referrer';
    full.onload=()=>{if(media.contains(cover)&&!i&&viewer.open&&full.naturalWidth>180)media.replaceChildren(full)};
    full.src=p.fotolar.filter(validPhoto)[0]
   }else projectImage(media,p,i,k=>{i=k;counter.textContent=(i+1)+' / '+total})
  }
  viewer.querySelector('.pager').hidden=total<2;viewer.querySelector('.exit').onclick=()=>viewer.close();
  viewer.onclose=()=>origin.focus({preventScroll:true});
  swipe(viewer,slide);slide(0);viewer.showModal();viewer.scrollTop=0;
  if(!motion.matches){
   const dest=media.getBoundingClientRect();
   const fly=thumb(p);fly.className='work-fly';
   Object.assign(fly.style,{left:dest.left+'px',top:dest.top+'px',width:dest.width+'px',height:dest.height+'px'});
   viewer.append(fly);
   const move=fly.animate([{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'},{left:dest.left+'px',top:dest.top+'px',width:dest.width+'px',height:dest.height+'px',opacity:1,offset:.78},{opacity:0}],{duration:480,easing:'cubic-bezier(.2,.68,.24,1)'});
   media.animate([{opacity:0},{opacity:0,offset:.58},{opacity:1}],{duration:450});
   viewer.querySelector('article').animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'none'}],{delay:135,duration:320,fill:'backwards'});
   move.finished.then(()=>fly.remove(),()=>fly.remove())
  }
 }
 function filter(b){
  filters.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  const chosen=projects.filter(p=>b===filters[0]||fold(p.kategori)===fold(b.textContent)||(b.textContent==='Saha'&&p.kategori==='Elekrik'));
  host.querySelector('.total').textContent=chosen.length+' proje';
  list.replaceChildren();
  for(const [i,p] of chosen.entries()){
   const item=document.createElement('button');
   item.innerHTML='<span class="media"></span><span class="step" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><span class="work-caption">'+meta(p)+'<strong>'+esc(p.baslik)+' '+arrow()+'</strong><span>'+esc(p.ozellikler.slice(0,2).join(' · '))+'</span></span>';
   item.onclick=()=>show(p,item);list.append(item);
   const photo=thumb(p);
   photo.loading='lazy';item.firstElementChild.append(photo);
   if(!motion.matches)item.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'none'}],{duration:340,delay:Math.min(4,i)*50,fill:'backwards'})
  }
 }
 filters.forEach(b=>b.onclick=()=>{filter(b);});filter(filters[0])
 // Adres bir projeyi gösteriyorsa (#proje-…) o proje açılır; bağlantı yeni sekmede ve paylaşıldığında da çalışır
 const hedef=projects.findIndex(p=>'#'+projeAdresi(p)===location.hash.toLowerCase());
 if(hedef>=0)requestAnimationFrame(()=>list.children[hedef]?.click())
 return show;
}
let maps=[];
function removeMaps(){maps.forEach(m=>m.remove());maps=[]}
function road(host){
 const root=host.closest('.inside'),point=[DUKKAN.lat,DUKKAN.lng],motion=matchMedia('(prefers-reduced-motion:reduce)');
 host.innerHTML=`<div class="atlas"><div id="ucret-harita" aria-label="Yahyalı hizmet haritası"></div>
 <section class="dispatch">
 <div class="departure">Yahyalı, Kayseri</div>
 <h2>Varış noktası</h2><p>Haritaya dokunun veya bir yer seçin.</p>
 <div id="towns"></div>
 <div id="ucret-sonuc" aria-live="polite"></div>
 <small>Mesafe için seçtiğiniz konum OSRM yol servisine gönderilir.</small>
 </section>
 <div class="map-switch" aria-label="Hizmet alanı"><button aria-pressed="true" aria-controls="ucret-harita">Acil müdahale <b>${SACIL} km</b></button><button aria-pressed="false" aria-controls="ucret-harita">Planlı işler <b>150 km</b></button></div>
 <button class="recenter" aria-label="Yahyalı merkezine dön" title="Yahyalı merkezine dön">◎</button></div>`;
 const panel=host.querySelector('.dispatch'),output=host.querySelector('#ucret-sonuc');
 const map=L.map('ucret-harita',{scrollWheelZoom:false,zoomControl:false,zoomSnap:.25,maxZoom:16,minZoom:5,attributionControl:true}).setView(point,9);
 maps.push(map);
 L.control.zoom({position:'topright'}).addTo(map);
 const tiles=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{attribution:'Esri, Vantor, Earthstar Geographics, GIS User Community',maxZoom:16}).addTo(map);
 let errors=0;
 tiles.on('tileerror',()=>{if(++errors===4&&maps.includes(map)){
  map.removeLayer(tiles);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{attribution:'Tiles © Esri, DeLorme, NAVTEQ',maxZoom:16}).addTo(map)
 }});
 const area=L.circle(point,{radius:SACIL*1000,color:'#f9c373',weight:1.6,fillOpacity:.07,dashArray:'5 7',interactive:false}).addTo(map);
 const live=()=>maps.includes(map);
 const switches=[...host.querySelectorAll('.map-switch button')];
 const phoneView=matchMedia('(max-width: 800px), (max-width: 1100px) and (max-aspect-ratio: 7/10) and (any-pointer: coarse), (width: 980px) and (max-aspect-ratio: 7/10)');
 const mobile=()=>innerWidth<=850||phoneView.matches;
 const topInset=()=>Math.max(0,Math.ceil(host.querySelector('.map-switch').getBoundingClientRect().bottom-map.getContainer().getBoundingClientRect().top)+12);
 let range=0,seq=0,line,marker,abort;
 function frame(bounds,animate=true){
  const padding=mobile()?{paddingTopLeft:[24,topInset()],paddingBottomRight:[24,34]}:{paddingTopLeft:[panel.offsetLeft+panel.offsetWidth+50,145],paddingBottomRight:[80,90]};
  map.stop();
  if(animate&&!motion.matches)map.flyToBounds(bounds,{...padding,duration:.78,maxZoom:13});
  else map.fitBounds(bounds,{...padding,animate:false,maxZoom:13})
 }
 function display(n,animate=true){
  range=n;
  switches.forEach((b,j)=>b.setAttribute('aria-pressed',String(n===j)));
  area.setRadius(1000*(n?150:SACIL));
  frame(area.getBounds(),animate)
 }
 const refresh=()=>{if(live()){map.invalidateSize({pan:false});display(range,false)}};
 requestAnimationFrame(refresh);
 const resizeMap=new ResizeObserver(refresh);
 resizeMap.observe(map.getContainer());
 map.on('unload',()=>resizeMap.disconnect());
 map.on('resize',()=>{if(live())display(range,false)});
 switches.forEach((b,j)=>b.onclick=()=>display(j));
 host.querySelector('.recenter').onclick=()=>display(range);
 const origin=L.circleMarker(point,{radius:7,fillOpacity:1,color:'#fff',fillColor:'#ee932f',weight:2,bubblingMouseEvents:false}).addTo(map).bindTooltip('Yahyalı',{permanent:true,direction:'right',className:'home-pin'});
 origin.on('click',()=>display(range));
 const townsNode=host.querySelector('#towns');
 const stat=(k,v)=>'<span><small>'+k+'</small><strong>'+v+'</strong></span>';
 const stats=(...values)=>'<div class="route-stats">'+values.join('')+'</div>';
 output.innerHTML=stats(stat('Acil müdahale',SACIL+' km'),stat('Planlı işler','150 km'))+'<p>Hizmet sınırları Yahyalı merkezinden kuş uçuşu ölçülür.</p>';
 getFuelPrice(f=>cachedFuel=f);
 function draw(points,estimated){
  if(line)map.removeLayer(line);
  line=L.polyline(points,{weight:estimated?2:4,opacity:1,color:'#ffcc78',dashArray:estimated?'6 7':null,interactive:false,className:'atlas-path'}).addTo(map);
  const path=line.getElement();
  if(!motion.matches&&!estimated&&path){
   const length=path.getTotalLength();
   if(length)path.animate([{strokeDasharray:length+' '+length,strokeDashoffset:length},{strokeDasharray:length+' '+length,strokeDashoffset:0}],{duration:850,easing:'ease-in-out'})
  }
 }
 function select(lat,lng,town){
  const token=++seq;abort?.abort();abort=new AbortController();
  for(const b of townsNode.children)b.setAttribute('aria-pressed',String(b===town));
  if(line)map.removeLayer(line);
  if(marker)map.removeLayer(marker);
  const hv=haversineKm(...point,lat,lng),dest=[lat,lng],name=town?.textContent||'Seçilen konum';
  panel.querySelector('h2').textContent=name;panel.classList.add('has-trip');
  if(hv>.02){
   marker=L.circleMarker(dest,{color:'#ffce86',radius:6,fillColor:'#0d211e',fillOpacity:1,weight:3}).addTo(map);
   if(!town)marker.bindTooltip(name,{permanent:true,direction:'top'});
   draw([point,dest],true)
  }
  if(hv>SACIL&&!range){range=1;area.setRadius(150000);switches.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===1)))}
  frame(L.latLngBounds([point,dest]).pad(.22));
  function finish(content){
   output.innerHTML=content;
   if(!motion.matches)output.animate([{opacity:.35,translate:'0 6px'},{opacity:1,translate:'none'}],{duration:235});
  }
  function geometry(){
   if(hv<.02)return;
   fetch('https://router.project-osrm.org/route/v1/driving/'+DUKKAN.lng+','+DUKKAN.lat+';'+lng+','+lat+'?overview=full&geometries=geojson',{signal:abort.signal}).then(r=>r.json()).then(j=>{
    const coords=j.routes?.[0]?.geometry?.coordinates;
    if(token!==seq||!live()||!coords?.length)return;
    const points=coords.map(([x,y])=>[y,x]);
    draw(points,false);
    if(hv>SACIL)output.querySelector('.extra').textContent='Yol '+(j.routes[0].distance/1000).toFixed(1)+' km · ~'+Math.round(j.routes[0].duration/60)+' dk';
   }).catch(()=>{})
  }
  if(hv>SACIL){
   finish(stats(stat('Kuş uçuşu',Math.round(hv)+' km'))+'<p class="extra">Kesik çizgi kuş uçuşu mesafeyi gösterir.</p><p>'+(hv>150?'Planlı hizmet sınırı dışında.':'Acil müdahale alanı dışında. Planlı işler için görüşelim.')+'</p><a href="tel:+905340140949">0534 014 09 49 ↗</a>');
   geometry();return
  }
  output.textContent='Mesafe hesaplanıyor…';
  getRouteDistance(...point,lat,lng,route=>{
   if(seq!==token||!live())return;
   const km=Math.round(route.km*10)/10,fp=cachedFuel?cachedFuel.motorin:SFUEL,price=kmToFiyat(km,fp);
   const unit=Math.round(((fp*SCONS)/100+SKMR)*10)/10;
   const real=route.src==='OSRM';
   finish(stats(stat('Yol',km+' km'),stat('Süre','~'+route.dk+' dk'),stat('Ulaşım',price.toLocaleString('tr-TR')+' TL'))+
    '<p>'+ (real?'OSRM rotası':'Yol servisine ulaşılamadı. Kuş uçuşu × 1,45 ile tahmin edildi.')+' · Kuş uçuşu '+hv.toFixed(1)+' km</p><p>'+(km<=10?'Yakın çevre':km<=30?'Yakın ilçe':'Acil müdahale alanı içinde')+'</p><p>Bu tutar yalnızca servis bedelidir ve düzgün ana yollar esas alınarak hesaplanır. Müdahale ücreti bu tutara dahil değildir.</p><details><summary>Gidiş dönüş hesabı</summary><p>Servis tabanı '+SBASE+' ₺ + 2 × '+km+' km × yaklaşık '+unit+' ₺/km. Kilometre maliyeti '+fp+' × '+SCONS+' L / 100 + '+SKMR+' ₺ amortisman. Tutar 500–'+SPMAX+' ₺ arasında 50 ₺ adımla yuvarlanır.</p><p>Motorin '+fp.toFixed(2)+' ₺/L · '+(cachedFuel?.canli?'EPDK, 24 saatlik önbellek '+esc(cachedFuel.tarih):'varsayılan')+(cachedFuel?.benzin95?' · Benzin 95 '+esc(cachedFuel.benzin95)+' ₺/L':'')+'</p><p>Yalnız ulaşım tahminidir. Malzeme, işçilik ve proje ayrıca belirlenir.</p></details>');
   if(real)geometry()
  })
 }
 map.on('click',e=>select(e.latlng.lat,e.latlng.lng));
 map.on('unload',()=>abort?.abort());
 for(const t of [{n:'Yahyalı',...DUKKAN,km:0},...towns]){
  const b=document.createElement('button');b.textContent=t.n;b.onclick=()=>select(t.lat,t.lng,b);townsNode.append(b);
  if(!t.km)continue;
  const place=L.circleMarker([t.lat,t.lng],{radius:4,color:'#ffdfa4',fillOpacity:1,bubblingMouseEvents:false}).addTo(map).bindTooltip(t.n,{permanent:true,direction:'top'}).on('click',()=>b.click());
  const visibility=()=>{
   const pos=map.latLngToContainerPoint(place.getLatLng()),size=map.getSize();
   const hide=pos.y<(mobile()?topInset()+20:128)||pos.x<45||pos.x>size.x-60||pos.y>size.y-20;
   const tip=place.getTooltip().getElement();if(tip)tip.style.visibility=hide?'hidden':'visible'
  };
  map.on('moveend',visibility);visibility()
 }
}


