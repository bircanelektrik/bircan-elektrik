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
 let first;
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
  first??={frame,row};
 }
 main.querySelector('[data-gallery]')?.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  const mobile=getComputedStyle(film).display==='contents';
  (mobile?first.frame:first.row).scrollIntoView({block:mobile?'start':'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 },{signal});
};
