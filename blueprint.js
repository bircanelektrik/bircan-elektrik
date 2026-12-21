// Same walk, typography, image transitions and mobile order as the service introduction.
window.extendBuildingTour=function(main,signal){
 const walk=main.querySelector('.service-tour');
 if(!walk||walk.classList.contains('building-tour'))return;
 walk.classList.add('building-tour');
 const film=walk.querySelector('.walk-film'),text=walk.querySelector('.walk-text');
 const examples=[
  ['dagitim','AG iç tesisat','Katlara göre elektrik dağıtımı','Zemin kat ile normal katın priz ve aydınlatma hatlarını ayrı panolara dağıttık. Çatı katının tesisatını da ayrı bir paftada gösterdik.','A1','Bina tesisatı'],
  ['sarj','Güç artışı ve tadilat','Araç şarjı için trifazeye geçiş','Evin tek fazlı beslemesini üç faza dönüştürecek projeyi hazırladık. Şarj panosu için 9 kW’lık ayrı bir hat planladık.','A5','Araç şarj altyapısı'],
  ['kat','İlave bağımsız bölüm','Yeni kata ayrı sayaç','Zemin kattaki aboneliği koruduk. Yeni katın tüketimi ayrı izlenebilsin diye bu kat için trifaze sayaç ve dağıtım panosu projelendirdik.'],
  ['tevzi','AG iç tesisat','Villada altı pano','Ana panoya ek olarak bodrum, zemin ve birinci kat için birer pano tasarladık. Klima ve hidrofor için de ayrı panolar planladık.'],
  ['priz','Şantiye aboneliği','Şantiyenin geçici elektriği','5 kW’lık şantiye panosunda bir adet 220 V ve iki adet 380 V priz için ayrı çıkışlar planladık.','teklif-H1','Şantiye bağlantısını görüşelim'],
  ['kesit','Bağlantı hattı','Sokak dağıtım kutusundan binaya','68 metrelik yer altı hattının 37 metresi parsel dışındaydı. Güzergâh için KCETAŞ, Aksa Doğalgaz, KASKİ ve Türk Telekom dâhil tüm ilgili kurumlardan izin aldık.','teklif-H1','Bağlantı hattını görüşelim']
 ];
 const destinations=new Map();
 for(const [key,category,title,description,link,label] of examples){
  const frame=document.createElement('span');
  frame.className='frame dual-shot print print-'+key;
  frame.innerHTML='<span class="paper"><span class="paper-face"><img src="/pafta/'+key+'.png" decoding="async" alt="'+(key==='tevzi'?'Normal kat dağıtım panosu':title)+' · Proje çiziminden detay"></span></span>';
  const row=document.createElement('article');
  row.innerHTML='<div><small>'+category+'</small><h2>'+title+'</h2><p>'+description+'</p>'+(link?a(link,label,'right'):'')+'</div>';
  if(link==='teklif-H1')row.querySelector('a').addEventListener('click',e=>{
   if(e.ctrlKey||e.shiftKey||e.metaKey)return;
   e.preventDefault();
   openPanel('request',e.currentTarget);
   const note=document.querySelector('dialog[open] .inquiry textarea[name=note]');
   if(note&&!note.value)note.value=category+' hakkında bilgi almak istiyorum.';
  },{signal});
  film.append(frame);text.append(row);
  if(!destinations.size)destinations.set('ornekler',{frame,row});
  if(key==='priz')destinations.set('santiye',{frame,row});
  if(key==='kesit')destinations.set('baglanti-hatlari',{frame,row});
 }

 const frame=document.createElement('span'),row=document.createElement('article');
 frame.className='frame dual-shot print print-zemin';
 frame.innerHTML='<span class="paper"><span class="paper-face"><img src="/pafta/zemin.png" alt="Zemin kat elektrik planından detay" decoding="async"></span></span>';
 row.id='proje-turleri';
 row.innerHTML=`<div><small>Proje türleri</small><h2>Hangi projeye ihtiyacınız var?</h2>
 <p>Yeni bir abonelik, ek sayaç ya da güç değişikliği için gereken çalışmaları inceleyin.</p>
 <details><summary>Yapı ve abonelik</summary><h3>AG iç tesisat</h3><p>Yeni bir ev, dükkân veya iş yeri için alçak gerilim (AG) iç tesisat projesi hazırlanır. Kat planları, prizler, aydınlatma ve panolar bu çalışmada yer alır.</p><h3>Şantiye aboneliği</h3><p>İnşaat sürerken kullanılacak makineler, saha aydınlatması ve şantiye panosu için geçici elektrik ihtiyacı belirlenir.</p><h3>Geçici abonelik</h3><p>Fuar veya etkinlik gibi sınırlı süreli bir kullanım için yer, süre ve çalışacak cihazlar birlikte değerlendirilir.</p><h3>Tadilat · İlave bağımsız bölüm</h3><p>Binaya bir daire veya dükkân eklendiğinde yeni bölümün ayrı sayaç ihtiyacı, besleme hattı ve mevcut sayaç panosu birlikte incelenir.</p></details><details><summary>Mevcut tesisatta değişiklik</summary><h3>Tadilat projesi</h3><p>Araç şarj panosu veya ısı pompası ekleyecekseniz önce mevcut güç ve tesisat incelenir. Güç değişmeden hat, pano veya devre düzeni değişiyorsa tadilat projesi gündeme gelir.</p><h3>Güç artışı</h3><p>Mevcut güç yeni cihazlara yetmiyorsa güç artışı değerlendirilir. Örneğin şarj cihazı ve ısı pompasının aynı anda çalışıp çalışmayacağı hesabı etkiler.</p><h3>Tadilat · Güç artırma veya azaltma</h3><p>Tesisat değişikliğiyle birlikte güç de değişecekse iki konu aynı projede ele alınır. Yeni makine eklenmesi gücü artırabilir, bir üretim hattının kaldırılması ise azaltabilir.</p><h3>Proje güncelleme</h3><p>Mevcut çizimle sahadaki tesisat farklıysa değişen hatlar, panolar ve cihazlar belirlenir. Güncellenecek paftalar bu karşılaştırmaya göre seçilir.</p></details><details><summary>İşletme, enerji ve tarım</summary><h3>Kompanzasyon</h3><p>İşletmenin reaktif enerji tüketimi ve yüklerin gün içindeki değişimi incelenir. Bu bilgiler kompanzasyon panosunun projelendirilmesine temel olur.</p><h3>Tarımsal sulama</h3><p>Kuyu veya sulama tesisinde pompa gücü, besleme noktası ve hat uzunluğu birlikte değerlendirilir.</p><h3>Jeneratör</h3><p>Kesinti sırasında çalışması istenen cihazlar belirlenir. Jeneratörün kapasitesi ve yedek besleme düzeni bu ihtiyaca göre planlanır.</p><h3>Trafo</h3><p>Tesisin güç ihtiyacı, trafo yerleşimi ve alçak gerilim ana panosuna giden hatlar birlikte ele alınır.</p><h3>OG · Orta gerilim</h3><p>Orta gerilimden beslenen bir tesisin şebeke bağlantısı, hat güzergâhı ve koruma düzeni projede gösterilir.</p></details></div>`;
 film.append(frame);text.append(row);
 destinations.set('proje-turleri',{frame,row});
 function go(key,animate=false){
  const item=destinations.get(key);
  if(!item||signal.aborted)return;
  const mobile=getComputedStyle(film).display==='contents';
  const target=mobile?item.frame:item.row;
  target.scrollIntoView({block:mobile?'start':'center',behavior:animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
 }
 main.querySelector('[data-gallery]')?.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();go('ornekler',true);
 },{signal});
 const url=new URL(location.href),key=url.searchParams.get('bolum');
 if(destinations.has(key)){
  url.searchParams.delete('bolum');
  history.replaceState(history.state,'',url);
  requestAnimationFrame(()=>go(key));
 }
};
