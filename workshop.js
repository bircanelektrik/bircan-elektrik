// Araç şarj panosu ön talebi. Diğer panolar pano.js içindedir. Teklif ön bilgileri. Ürün boyutlandırma veya sipariş kaydı yapılmaz.
const Workshop=(()=>{
 const types=[
  {name:'Ana dağıtım',photo:17,route:'C1',short:'Projenize göre üretilir. Projenizi veya mevcut panonuzun fotoğrafını gönderin, teklif hazırlayalım.'},
  {name:'Tali dağıtım',photo:16,route:'C1',short:'Nerede kullanılacağını, nereden besleneceğini ve sayaç ihtiyacını sorar, panoyu buna göre belirleriz.'},
  {name:'Motor kumandası',photo:18,route:'C2',short:'Motor etiketinin fotoğrafını gönderin, sistemin nasıl çalışmasını istediğinizi yazın.'},
  {name:'Kompanzasyon',photo:19,route:'C3',short:'Faturanızı değerlendirin, kVAr ihtiyacınızı hesaplayın veya doğrudan sipariş talebi oluşturun.'},
  {name:'Pompa panosu',photo:20,route:'C4',short:'Pompa motorunun etiketini gönderin, pompanın ne zaman çalışıp duracağını anlatın.'}
 ];
 const specs=[['Tek faz','32 A','1P+N','40 A'],['Üç faz','16 A','3P+N','20 A'],['Üç faz','32 A','3P+N','40 A']];
 const select=(label,key,items)=>'<label>'+label+'<select name="'+key+'">'+items.map(x=>'<option>'+x+'</option>').join('')+'</select></label>';
 const field=(label,key,hint)=>'<label>'+label+'<input name="'+key+'" maxlength="70" placeholder="'+hint+'"></label>';
 // Kullanıcı yalnız ek talepleri seçer. Zorunlu korumalar keşifte ayrıca belirlenir.
 const protections=[
  ['voltage','Gerilim koruma rölesi','Uzun süren düşük veya yüksek gerilim için.'],
  ['surge','Parafudr (SPD)','Şebekeden gelen ani gerilim darbeleri için.'],
  ['phase','Faz kaybı ve dengesizliği','Üç fazlı beslemede eksik veya dengesiz fazları izler.'],
  ['heat','Pano sıcaklık kontrolü','Aşırı ısınma için alarm veya kontrollü durdurma.'],
  ['arc','Ark hatası algılama (AFDD)','Uygun son devrelerde elektrik arkı riskini değerlendirir.'],
  ['leak','Kaçak akım izleme','Kaçak akımdaki artış için erken uyarı sağlar. RCD ayrıca değerlendirilir.'],
  ['water','Su baskını algılama','Bodrum veya otoparkta su algılandığında uyarı.'],
  ['impact','Darbe koruma bariyeri','Park sırasında araç çarpmasına açık şarj noktaları için.']
 ];
 function extraFields(){
  return '<details class="plan-protection"><summary>Ek korumalar <span aria-live="polite">Seçin</span></summary><p>Birden fazla seçenek işaretleyebilirsiniz. Projenin gerektirdiği korumalar, seçimlerinizden bağımsız olarak kapsama alınır.</p>'+
   protections.map(([key,title,note])=>'<label data-extra="'+key+'"><input type="checkbox" value="'+title+'"><span>'+title+'<small>'+note+'</small></span></label>').join('')+
   '<div class="relay-brand" hidden>'+select('Gerilim rölesi markası','relay',['Öneri bekliyorum','CATA','TENSE','ENTES'])+'</div></details>'
 }
 function extras(box,i){
  const selected=[];
  const applies={phase:i!==0,arc:i===0||box.querySelector('[value="Yardımcı priz"]').checked};
  for(const row of box.querySelectorAll('[data-extra]')){
   const input=row.querySelector('input');
   row.hidden=applies[row.dataset.extra]===false;
   if(row.hidden)input.checked=false;
   if(input.checked)selected.push(input.value)
  }
  const voltage=box.querySelector('[data-extra=voltage] input').checked;
  box.querySelector('.relay-brand').hidden=!voltage;
  if(voltage)selected[0]+=' · '+box.querySelector('[name=relay]').value;
  box.querySelector('.plan-protection summary span').textContent=selected.length?selected.length+' seçildi':'Seçin';
  return selected
 }
 const brand=['Öneri bekliyorum','Schneider Electric','ABB','Siemens','Legrand','Eaton','Diğer'];
 function section(){
  return '<section class="plan-area" aria-label="Teklif planı"><div class="plan-visual"><img src="img/11.webp" alt="" loading="lazy"><div><small>Bircan Elektrik · Atölye</small><h2 tabindex="-1">Şarj panosu</h2><p>Araç, besleme hattı ve koruma panosu için tek teklif.</p></div></div><div class="plan-body">'+
   '<div class="plan-row">'+select('Şarj gücü','kind',powerModes.map(m=>m[0]))+field('Hat uzunluğu','distance','Yaklaşık mesafe, m')+'</div>'+
   '<div class="plan-story" aria-live="polite"></div>'+
   select('Şalt markası','brand',brand)+
   '<div class="plan-other" hidden>'+field('Diğer şalt markası','other','Markayı yazın')+'</div>'+
   '<div class="plan-row">'+field('Park yeri ve süresi','parking','Site otoparkı, geceleri')+field('Şarj cihazı markası','device','Varsa marka ve model')+'</div>'+field('Bütçe aralığı','budget','İsteğe bağlı')+
   '<div class="plan-checks">'+['Erişim kontrolü','Tüketim takibi','Yük yönetimi','Yardımcı priz','Şarj cihazı dahil'].map(v=>'<label><input type="checkbox" value="'+v+'">'+v+'</label>').join('')+'</div>'+
   extraFields()+'<div class="plan-list"></div>'+
   '<p class="plan-note">Bu bir ön taleptir. Ürün kodları, koruma değerleri ve fiyat keşif ve proje kontrolünden sonra netleşir. Yaptığımız iş garantilidir. Garanti belgesi talebinizi, işe başlamadan önce fiyat teklifi aşamasında lütfen bize iletin.</p>'+
   '<div class="plan-actions">'+btn('Teklif al')+a('C','Pano imalatı','right')+'</div></div></section>'
 }
 function choose(i){
  const box=main.querySelector('.plan-area:not(.pano)');
  if(!box)return;
  box.querySelector('[name=kind]').selectedIndex=i;
  update(box)
 }
 function update(box){
  const q=n=>box.querySelector('[name='+n+']'),i=q('kind').selectedIndex;
  const [phase,amp,poles,breaker]=specs[i];
  box.querySelector('.plan-other').hidden=q('brand').value!=='Diğer';
  box.querySelector('.plan-story').textContent=phase+' · '+amp+' nominal şarj akımı. '+powerModes[i][2];
  const items=[
   ['Koruma panosu','Kombine pano, ray, bağlantı klemensleri ve etiketler'],
   ['Hat koruması',poles+' otomatik sigorta · zorunlu. Anma akımı kabloya ve cihaz kılavuzuna göre belirlenir.'],
   ['Kaçak akım',(i?'4 kutuplu':'2 kutuplu')+' RCD · 40 A anma akımı · 30 mA hassasiyet (ön teklif). Cihazın dahili DC korumasına göre Tip A ile 6 mA RDC-DD veya Tip B değerlendirilir.'],
   ['Besleme',phase+' hat, koruma iletkeni, kablo pabucu ve klips. Kesit mesafe, döşeme ve gerilim düşümüne bağlıdır.'],
   ['Montaj','Plastik kablo spirali, manşon ve rakorlar · çap güzergâha göre']
  ];
  if(i===2)items.push(['Keşifte kontrol','6 mm² iletken ve Ø32 mm spiral ile manşonun güzergâha uygunluğu kontrol edilir. Bunlar kesin ölçü değildir.']);
  const additions=extras(box,i);
  if(additions.length)items.push(['Ek korumalar',additions.join(' • ')]);
  if(box.querySelector('[value="Yardımcı priz"]').checked)items.push(['Priz hattı','Ayrı sigorta ve kaçak akım koruması. 1 × 16 A seçeneği priz ve hat uygunluğuna göre incelenir.']);
  box.querySelector('.plan-list').innerHTML='<h3>Teklife girecek kalemler</h3><dl>'+items.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')+'</dl>'+
   '<details><summary>Sigorta değeri neden değişiyor?</summary><p>Örneğin Schneider EVlink Pro AC için üretici '+powerModes[i][0]+' gücünde '+poles+' C eğrisi '+breaker+' belirtiyor. Bu değer diğer cihazlara doğrudan uygulanmaz. Kesme kapasitesi, kablo ve mevcut korumalar ayrıca kontrol edilir.</p><a href="https://www.se.com/ie/en/faqs/FAQ000234473/" target="_blank" rel="noopener">Üretici tablosu ↗</a></details>'
 }
 function bind(id){
  const box=main.querySelector('.plan-area:not(.pano)');if(id!=='A5'||!box)return;
  const jump=e=>{e.preventDefault();box.querySelector('h2').focus({preventScroll:true});box.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};
  main.querySelector('.story .actions').insertAdjacentHTML('beforeend','<button class="ev-short" data-plan>Şarj panosu teklifi '+arrow('right')+'</button>');
  main.querySelectorAll('[data-plan]').forEach(b=>b.onclick=jump);
  box.querySelector('[data-extra=voltage]').after(box.querySelector('.relay-brand'));
  box.onchange=e=>{
   if(e.target.name==='kind')main.querySelectorAll('.ev-select button')[e.target.selectedIndex].click();
   else update(box)
  };
  choose(0)
 }
 function summary(){
  const box=main.querySelector('.plan-area:not(.pano)');if(!box)return '';
  const lines=[...box.querySelectorAll('select,input')].filter(x=>!x.closest('[hidden]')&&x.value.trim()&&(x.type!=='checkbox'||x.checked)).map(x=>x.type==='checkbox'?x.value:x.parentNode.firstChild.textContent+': '+x.value.trim());
  const list=[...box.querySelectorAll('dt')].filter(x=>x.textContent!=='Ek korumalar').map(x=>['Donanım','Kaçak akım','Hat koruması','Keşifte kontrol','Priz hattı'].includes(x.textContent)?x.nextElementSibling.textContent:x.textContent).join(' · ');
  const spec=specs[box.querySelector('[name=kind]').selectedIndex];
  return [...lines,spec[0]+' · '+spec[1]+' nominal şarj akımı','Kapsam: '+list].join('\n')
 }
 return {types,section,choose,bind,summary}
})();


