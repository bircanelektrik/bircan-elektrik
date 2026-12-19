// Teklif ön bilgileri. Ürün boyutlandırma veya sipariş kaydı yapılmaz.
const Workshop=(()=>{
 const types=[
  {name:'Ana dağıtım',photo:17,route:'C1',short:'Üretim hattı, ofis ve ortak alan ayrı çıkışlardan beslenir; birinde bakım yapılırken ötekiler çalışabilir.',ask:'Hangi bölümler beslenecek?',hint:'Örn. iki atölye, ofis ve yeni hat',parts:'Ana kesici, çıkış korumaları, bara, ölçü grubu ve yedek alan',options:['Yeni bina','Mevcut panoyu yenileme','Kapasite artışı'],stories:['Ana panodan hangi bölümlere enerji dağıtılacağını ve her bölümün beslemesinin nereden kesileceğini projede gösteriyoruz.','Sahadaki bağlantıları ve kabin ölçülerini kontrol eder, panonun hangi sırayla değişeceğini planlarız.','Yeni yüklerin hangi saatlerde aynı anda çalıştığına bakar, mevcut panoyla yeni çıkışları karşılaştırırız.']},
  {name:'Tali dağıtım',photo:16,route:'C1',short:'Aydınlatma, priz ve makine hatları kullanım yerine göre ayrı devrelere bölünür.',ask:'Hangi devreler ayrılacak?',hint:'Örn. 12 priz, aydınlatma, kompresör',parts:'Giriş elemanı, devre korumaları, kaçak akım koruması, klemens ve etiketler',options:['Kat panosu','Atölye panosu','Dış saha'],stories:['Kat planında priz ve aydınlatma gruplarını ayırır, her çıkışı oda adıyla etiketleriz.','Tezgâh beslemesini servis prizlerinden ayırır, yeni makine için panoda yer bırakırız.','Yağış, toz ve kablonun giriş yönüne göre kabini ve montaj yerini seçeriz.']},
  {name:'Motor kumandası',photo:18,route:'C2',short:'Motoru ne başlatacak, hangi durumda duracak? Kumanda sırasını birlikte oluşturalım.',ask:'Hangi makine çalışacak?',hint:'Örn. 2 motorlu taşıma bandı, 5,5 kW',parts:'Motor koruması, kontaktör veya sürücü, kumanda beslemesi, butonlar ve arıza göstergesi',options:['Butonla kontrol','Sensörle otomatik','Hız ayarı'],stories:['Motoru operatörün hangi koşullarda başlatabileceğini ve arıza sonrası yeniden çalıştırma sırasını birlikte belirliyoruz.','Örneğin bantta ürün algılandığında besleme başlar. Çıkış dolduğunda besleme bekler. Sensörleri ve bekleme sürelerini üretim hızınıza göre planlarız.','Konveyörün dolu ve boş çalışma hızlarını konuşuruz. Motor etiketini, yükü ve duruş süresini inceleyip sürücü ihtiyacını belirleriz.']},
  {name:'Kompanzasyon',photo:19,route:'C3',short:'Sayaç kayıtlarından yükün ne zaman değiştiğine ve kademelerin buna nasıl yanıt verdiğine bakarız.',ask:'Tüketimde ne değişti?',hint:'Örn. yeni makineler, gece vardiyası',parts:'Reaktif güç kontrol rölesi, kademe korumaları, anahtarlama ve kondansatörler',options:['Yeni tesis','Mevcut pano','Reaktif bedel'],stories:['Yük listesine ve vardiyalara bakar, ölçüm alınacak noktaları belirleriz.','Devreye girmeyen kademeleri ve ölçüm bağlantılarını kontrol eder, yenilenecek parçaları ayırırız.','Faturadaki dönemi makinelerin çalışma saatleriyle eşleştirir, hangi kayıt ve ölçümün gerektiğini belirleriz.']},
  {name:'Pompa panosu',photo:20,route:'C4',short:'Pompanın hangi su seviyesinde veya basınçta çalışıp duracağını belirliyor, kumanda panosunu buna göre tasarlıyoruz.',ask:'Su nereden nereye gidiyor?',hint:'Örn. kuyu → depo, 7,5 kW pompa',parts:'Motor koruması, kumanda grubu, seviye veya basınç girişi ve arıza bildirimi',options:['Depo dolumu','Basınç kontrolü','Zamanlı sulama'],stories:['Depo dolduğunda pompa durur. Yeniden çalışacağı seviyeyi ve kuyuda su azaldığında nasıl devre dışı kalacağını birlikte belirliyoruz.','Aynı anda açılan hatlara göre basınç değişimini inceler, sensör ve sürücü ihtiyacını belirleriz.','Sulama saatlerini ve sıralı çalışacak bölgeleri belirleyip pompanın vanalarla birlikte çalışmasını planlarız.']}
 ];
 const specs=[['Tek faz','32 A','1P+N','40 A'],['Üç faz','16 A','3P+N','20 A'],['Üç faz','32 A','3P+N','40 A']];
 const select=(label,key,items)=>'<label>'+label+'<select name="'+key+'">'+items.map(x=>'<option>'+x+'</option>').join('')+'</select></label>';
 const field=(label,key,hint)=>'<label>'+label+'<input name="'+key+'" maxlength="70" placeholder="'+hint+'"></label>';
 // Kullanıcı yalnız ek talepleri seçer. Zorunlu korumalar keşifte ayrıca belirlenir.
 const protections=[
  ['voltage','Gerilim koruma rölesi','Uzun süren düşük veya yüksek gerilim için.'],
  ['surge','Parafudr (SPD)','Şebekeden gelen ani gerilim darbeleri için.'],
  ['phase','Faz kaybı ve dengesizliği','Üç fazlı beslemede eksik veya dengesiz fazları izler.'],
  ['sequence','Faz sırası kontrolü','Dönüş yönü önemli olan üç fazlı makineler için.'],
  ['heat','Pano sıcaklık kontrolü','Aşırı ısınma için alarm veya kontrollü durdurma.'],
  ['arc','Ark hatası algılama (AFDD)','Uygun son devrelerde elektrik arkı riskini değerlendirir.'],
  ['leak','Kaçak akım izleme','Kaçak akımdaki artış için erken uyarı sağlar. RCD ayrıca değerlendirilir.'],
  ['water','Su baskını algılama','Bodrum, otopark veya pompa odasında su algılandığında uyarı.'],
  ['winding','Motor sargı sıcaklığı','Uyumlu motorda sıcaklık sensörüyle izleme.'],
  ['jam','Sıkışma ve düşük yük izleme','Makinede sıkışma veya beklenmeyen yük değişimi için.'],
  ['dry','Susuz çalışma koruması','Kuyuda su azaldığında pompanın durdurulması için.'],
  ['pressure','Basınç ve taşma kontrolü','Hat basıncı ve depo seviyesi için bağımsız sınır kontrolü.'],
  ['harmonic','Harmonik ve rezonans incelemesi','Ölçüme göre filtre veya reaktör ihtiyacı için.'],
  ['impact','Darbe koruma bariyeri','Park sırasında araç çarpmasına açık şarj noktaları için.']
 ];
 function extraFields(){
  return '<details class="plan-protection"><summary>Ek korumalar <span aria-live="polite">Seçin</span></summary><p>Birden fazla seçenek işaretleyebilirsiniz. Projenin gerektirdiği korumalar, seçimlerinizden bağımsız olarak kapsama alınır.</p>'+
   protections.map(([key,title,note])=>'<label data-extra="'+key+'"><input type="checkbox" value="'+title+'"><span>'+title+'<small>'+note+'</small></span></label>').join('')+
   '<div class="relay-brand" hidden>'+select('Gerilim rölesi markası','relay',['Öneri bekliyorum','CATA','TENSE','ENTES'])+'</div></details>'
 }
 function extras(box,ev,i){
  const motor=!ev&&(i===2||i===4), selected=[];
  const applies={phase:!ev||i!==0,sequence:motor,arc:ev?i===0||box.querySelector('[value="Yardımcı priz"]').checked:i<2,winding:motor,jam:motor,dry:!ev&&i===4,pressure:!ev&&i===4,harmonic:!ev&&(i===0||i===3),impact:ev};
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
 function section(id){
  const ev=id==='A5';
  return '<section class="plan-area" aria-label="Teklif planı"><div class="plan-visual"><img alt="" loading="lazy"><div><small>Bircan Elektrik · Atölye</small><h2 tabindex="-1">'+(ev?'Şarj panosu':'Pano siparişi')+'</h2><p></p></div></div><div class="plan-body">'+
   '<div class="plan-row">'+select(ev?'Şarj gücü':'Pano tipi','kind',ev?powerModes.map(m=>m[0]):types.map(t=>t.name))+
   (ev?field('Hat uzunluğu','distance','Yaklaşık mesafe, m'):select('Çalışma düzeni','task',[]))+'</div>'+
   '<div class="plan-story" aria-live="polite"></div>'+
   (ev?'':'<div class="plan-machine"></div>')+
   select('Şalt markası','brand',brand)+
   '<div class="plan-other" hidden>'+field('Diğer şalt markası','other','Markayı yazın')+'</div>'+
   (ev?'<div class="plan-row">'+field('Park yeri ve süresi','parking','Site otoparkı, geceleri')+field('Şarj cihazı markası','device','Varsa marka ve model')+'</div>'+field('Bütçe aralığı','budget','İsteğe bağlı')+
   '<div class="plan-checks">'+['Erişim kontrolü','Tüketim takibi','Yük yönetimi','Yardımcı priz','Şarj cihazı dahil'].map(v=>'<label><input type="checkbox" value="'+v+'">'+v+'</label>').join('')+'</div>':
   '<div class="plan-row">'+select('Montaj yeri','environment',['Kapalı alan','Tozlu veya nemli ortam','Dış saha'])+select('Teslim kapsamı','delivery',['Pano imalatı','Montaj ve devreye alma dahil','Mevcut panonun yenilenmesi'])+'</div>')+
   extraFields()+'<div class="plan-list"></div>'+
   '<p class="plan-note">Bu bir ön taleptir. Ürün kodları, koruma değerleri ve fiyat keşif ve proje kontrolünden sonra netleşir. Yaptığımız iş garantilidir. Garanti belgesi talebinizi, işe başlamadan önce fiyat teklifi aşamasında lütfen bize iletin.</p>'+
   '<div class="plan-actions">'+btn('Teklif al')+a(ev?'C':'A5',ev?'Pano imalatı':'Araç şarj panosu','right')+'</div>'+
   (ev?'':'<details class="plan-process" open><summary>Panoyu nasıl hazırlıyoruz?</summary><ol><li><b>Proje</b> Yük listesinden ve çalışma sırasından güç ve kumanda şemalarını çıkarırız.</li><li><b>İmalat</b> Kabin yerleşimini hazırlar, şalt ve klemensleri monte eder, kabloları şemaya göre numaralandırırız.</li><li><b>Kontrol</b> Bağlantıları ve kumanda senaryolarını denetleriz. Sahadaki montaj ve devreye alma, teklifin kapsamına göre planlanır.</li></ol></details>')+
   '</div></section>'
 }
 function choose(i){
  const box=main.querySelector('.plan-area');
  if(!box)return;
  const ev=current==='A5',q=n=>box.querySelector('[name='+n+']');
  q('kind').selectedIndex=i;
  const t=types[i];
  if(!ev){
   const previous=box.dataset.kind;
   if(previous!==undefined){
    box.dataset['saved'+previous]=JSON.stringify([q('task').selectedIndex,q('machine').value])
   }
   const [task,value]=JSON.parse(box.dataset['saved'+i]||'[0,""]');
   box.dataset.kind=i;
   q('task').replaceChildren(...t.options.map(x=>new Option(x,x)));
   q('task').selectedIndex=task;
   box.querySelector('.plan-machine').innerHTML=field(t.ask,'machine',t.hint);q('machine').value=value;
  }
  const img=box.querySelector('img');
  img.src=ev?'img/11.webp':'img/'+(i===2?'panel-Isletme':t.photo)+'.webp';
  box.querySelector('.plan-visual p').textContent=ev?'Araç, besleme hattı ve koruma panosu için tek teklif.':'Şema, kabin yerleşimi ve atölye montajı.';
  update(box)
 }
 function update(box){
  const q=n=>box.querySelector('[name='+n+']'),i=q('kind').selectedIndex,ev=current==='A5',t=types[i];
  const [phase,amp,poles,breaker]=specs[i]||[];
  box.querySelector('.plan-other').hidden=q('brand').value!=='Diğer';
  box.querySelector('.plan-story').textContent=ev?phase+' · '+amp+' nominal şarj akımı. '+powerModes[i][2]:t.stories[q('task').selectedIndex];
  const items=ev?[
   ['Koruma panosu','Kombine pano, ray, bağlantı klemensleri ve etiketler'],
   ['Hat koruması',poles+' otomatik sigorta · zorunlu. Anma akımı kabloya ve cihaz kılavuzuna göre belirlenir.'],
   ['Kaçak akım',(i?'4 kutuplu':'2 kutuplu')+' RCD · 40 A anma akımı · 30 mA hassasiyet (ön teklif). Cihazın dahili DC korumasına göre Tip A ile 6 mA RDC-DD veya Tip B değerlendirilir.'],
   ['Besleme',phase+' hat, koruma iletkeni, kablo pabucu ve klips. Kesit mesafe, döşeme ve gerilim düşümüne bağlıdır.'],
   ['Montaj','Plastik kablo spirali, manşon ve rakorlar · çap güzergâha göre']
  ]:[['Hat koruması','Kablo için aşırı yük ve kısa devre koruması · zorunlu'],['Kabin',q('environment').value+' için gövde, montaj plakası ve kablo girişleri'],['Donanım',t.parts],['Bağlantı','Ray, kanal, kablo pabucu, klemens ve hat etiketleri']];
  if(ev&&i===2)items.push(['Keşifte kontrol','6 mm² iletken ve Ø32 mm spiral ile manşonun güzergâha uygunluğu kontrol edilir. Bunlar kesin ölçü değildir.']);
  const additions=extras(box,ev,i);
  if(additions.length)items.push(['Ek korumalar',additions.join(' • ')]);
  if(ev&&box.querySelector('[value="Yardımcı priz"]').checked)items.push(['Priz hattı','Ayrı sigorta ve kaçak akım koruması. 1 × 16 A seçeneği priz ve hat uygunluğuna göre incelenir.']);
  box.querySelector('.plan-list').innerHTML='<h3>Teklife girecek kalemler</h3><dl>'+items.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')+'</dl>'+
   (ev?'<details><summary>Sigorta değeri neden değişiyor?</summary><p>Örneğin Schneider EVlink Pro AC için üretici '+powerModes[i][0]+' gücünde '+poles+' C eğrisi '+breaker+' belirtiyor. Bu değer diğer cihazlara doğrudan uygulanmaz. Kesme kapasitesi, kablo ve mevcut korumalar ayrıca kontrol edilir.</p><a href="https://www.se.com/ie/en/faqs/FAQ000234473/" target="_blank" rel="noopener">Üretici tablosu ↗</a></details>':'')
 }
 function bind(id){
  const box=main.querySelector('.plan-area');if(!box)return;
  const ev=id==='A5';
  if(id==='C1')box.querySelectorAll('[name=kind] option:nth-child(n+3)').forEach(el=>el.remove());
  else if(id.length===2&&!ev)box.querySelector('[name=kind]').disabled=true;
  const jump=e=>{e.preventDefault();box.querySelector('h2').focus({preventScroll:true});box.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};
  if(ev)main.querySelector('.story .actions').insertAdjacentHTML('beforeend','<button class="ev-short" data-plan>Şarj panosu teklifi '+arrow('right')+'</button>');
  main.querySelectorAll('[data-plan]').forEach(b=>b.onclick=jump);
  const action=main.querySelector('.story .cta');
  if(!ev&&action){action.textContent='Pano siparişi oluştur';delete action.dataset.action;action.dataset.plan='';action.onclick=jump}
  box.querySelector('[data-extra=voltage]').after(box.querySelector('.relay-brand'));
  box.onchange=e=>{
   if(e.target.name==='kind'){
    const i=e.target.selectedIndex;
    if(ev||id==='C')main.querySelectorAll(ev?'.ev-select button':'.switch button')[i].click();
    else choose(i)
   }else update(box)
  };
  choose(ev?0:id==='C'?2:types.findIndex(t=>t.route===id))
 }
 function summary(){
  const box=main.querySelector('.plan-area');if(!box)return '';
  const lines=[...box.querySelectorAll('select,input')].filter(x=>!x.closest('[hidden]')&&x.value.trim()&&(x.type!=='checkbox'||x.checked)).map(x=>x.type==='checkbox'?x.value:x.parentNode.firstChild.textContent+': '+x.value.trim());
  const list=[...box.querySelectorAll('dt')].filter(x=>x.textContent!=='Ek korumalar').map(x=>['Donanım','Kaçak akım','Hat koruması','Keşifte kontrol','Priz hattı'].includes(x.textContent)?x.nextElementSibling.textContent:x.textContent).join(' · ');
  const spec=specs[box.querySelector('[name=kind]').selectedIndex];
  return [...lines,...(current==='A5'?[spec[0]+' · '+spec[1]+' nominal şarj akımı']:[]),'Kapsam: '+list].join('\n')
 }
 return {types,section,choose,bind,summary}
})();


