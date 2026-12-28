(() => {
 const titles={about:'Hakkımızda',garanti:'Garanti',ilkeler:'Projelendirme ilkeleri',surec:'İşin aşamaları',rehber:'Teknik rehber'};
 const principles=[
  ['Koruma','Hangi devre nasıl korunacak?','Her hattın beslediği cihazları ve kablo özelliklerini inceliyoruz. Kısa devre hesabına göre koruma elemanlarını seçiyor, bir arızada hangi devrenin önce açacağını değerlendiriyoruz.'],
  ['Süreklilik','Hangi cihazlar çalışmaya devam etmeli?','Bir işletmede soğutma sistemiyle genel prizleri ayrı devrelerde planlayabiliriz. Böylece bir priz arızasının soğutmayı da durdurma riskini azaltmayı amaçlarız.'],
  ['Hat uzunluğu','Pano ile cihaz arasındaki mesafe neyi değiştirir?','Bahçenin ucundaki pompa için kablo seçerken motorun gücü kadar kablonun izleyeceği yolu da hesaba katıyoruz. Hattın sonunda ne kadar gerilim düşümü olacağını kontrol ediyoruz.'],
  ['Bakım','Yeni bir makine eklendiğinde ne olacak?','Genişleme planınızı baştan konuşuyoruz. Panoda yedek alan bırakmayı, bağlantılara erişimi ve devre etiketlerini buna göre planlıyoruz.']
 ];
 const warranty=[
  ['Garanti belgesini ne zaman talep etmeliyim?','İşinize özel garanti belgesi istiyorsanız fiyat teklifi aşamasında bize iletin. Belgede kapsamı, süreyi ve geçerli olduğu koşulları yazarız. Belge istememiş olmanız kanundan doğan haklarınızı ortadan kaldırmaz.'],
  ['Bir sorun yaşarsam ne yapmalıyım?','Bizi arayın veya WhatsApp üzerinden ulaşın. Yapılan işi, konumu ve sorunu ne zaman fark ettiğinizi paylaşmanız ilk değerlendirme için yeterli.'],
  ['Sorun kapsam dışında kalırsa ne olur?','Hangi koşulun neden geçerli olmadığını açıklıyor, değerlendirmemizi sahadaki bulgularla veya bir raporla paylaşıyoruz.']
 ];
 const steps=[
  ['Keşif','Mevcut tesisatı yerinde inceliyoruz. Hangi cihazları birlikte kullandığınızı ve ileride eklemek istediklerinizi konuşup ihtiyaçları belirliyoruz.'],
  ['Projelendirme','Yükleri devrelere dağıtıyor, hatların geçeceği yerleri belirliyoruz. Kablo kesiti, gerilim düşümü, kısa devre ve seçicilik hesaplarını tamamlıyoruz.'],
  ['Malzeme seçimi','Projeye uygun ürünleri teknik belgeleri ve teslim süreleriyle karşılaştırıyoruz. Listede hangi malzemeyi neden seçtiğimizi açıklıyoruz.'],
  ['Uygulama','Hatları projede belirlediğimiz güzergâhlardan geçiriyoruz. Kabloları gruplandırıp etiketliyor, pano bağlantılarını projeyle karşılaştırıyoruz.'],
  ['Son kontroller','Bağlantıları ve koruma elemanlarını gözden geçiriyoruz. Talep ettiğiniz ek ölçüm ve raporlamanın kapsamını ayrıca görüşüyoruz.'],
  ['Devreye alma ve teslim','Sistemi kontrollü olarak devreye alıyoruz. Gereken abonelik işlemlerini yürütüyor, her devrenin nereyi beslediğini ve sistemi nasıl kullanacağınızı gösteriyoruz.']
 ];
 function display(host,key,top){
  const home='';
  const about=localPage('./hakkimizda/');
  const href=k=>k==='about'?about:k==='garanti'?about+'#garanti':home+'#'+k;
  const link=k=>`<a href="${href(k)}">${titles[k]} <span aria-hidden="true">→</span></a>`;
  const list=(rows,numbered=false)=>rows.map(([name,text],i)=>`<details name="co-row" ${i===0?'open':''}><summary>${numbered?'<small>0'+(i+1)+'</small>':''}${name}</summary><p>${text}</p></details>`).join('');
  const title=titles[key];
  let body;
  if(key==='about')body=`
   <p class="co-lead">Yahyalı merkezli Bircan Elektrik Mühendislik olarak Kayseri ve çevresinde elektrik projeleri hazırlıyor, tesisat ve pano işlerini sahada uyguluyoruz.</p>
   <p>Bir panonun kapağını aylar sonra açtığınızda hangi hattın nereye gittiğini görebilmelisiniz. Kabloları bu yüzden gruplandırıp etiketliyoruz. Bakım gerektiğinde aynı ekibe ulaşabilirsiniz.</p>
   <nav class="co-links" aria-label="Çalışma biçimimiz">${['ilkeler','surec','rehber'].map(link).join('')}</nav>
   <div class="co-next">${link('garanti')}<a href="/gizlilik/">Gizlilik ve KVKK <span aria-hidden="true">→</span></a></div>`;
  if(key==='garanti')body=`
   <p class="co-lead">Yaptığımız işler garantilidir. İş garantisinin süresini ve kapsamını, yapılacak uygulamaya göre fiyat teklifinde yazılı olarak belirtiriz. Bu garanti, tüketici olarak kanundan doğan haklarınıza ek olarak verilir ve onları sınırlamaz.</p>
   <div class="co-answers">${list(warranty)}</div>
   <div class="co-next"><a href="tel:+905340140949">Bizi arayın ↗</a><a href="https://wa.me/905340140949">WhatsApp ↗</a></div>`;
  if(key==='ilkeler')body=`
   <div class="co-options" role="group" aria-label="Projelendirme ilkeleri">${principles.map(([name],i)=>`<button aria-pressed="${!i}" aria-controls="co-example">${name}</button>`).join('')}</div>
   <div id="co-example" aria-live="polite" aria-atomic="true"></div>
   <div class="co-next">${link('surec')}${link('rehber')}</div>`;
  if(key==='surec')body=`
   <div class="co-steps">${list(steps,true)}</div>
   <div class="co-next">${link('garanti')}<a href="${home}#referanslar">Projeler ve yorumlar →</a></div>`;
  document.title=title+' · Bircan Elektrik Mühendislik';
  host.innerHTML=`<div class="company co-${key}">
   <div class="scene co-menu ready" data-id="Bolge">${top}</div>
   <div class="co-photo"><img fetchpriority="high" alt="" src="img/studio-${key}.webp"></div>
   <div class="co-story">
    <a class="co-back" href="${key==='about'?home+'#Bolge':about}">←  ${key==='about'?'Ana sayfa':'Hakkımızda'}</a>
    <h1>${title}</h1>${body}
   </div>
  </div>`;
  if(key==='ilkeler'){
   const buttons=Array.from(host.querySelectorAll('.co-options button'));
   const example=host.querySelector('#co-example');
   function select(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const [,question,text]=principles[i];
    example.innerHTML=`<h2>${question}</h2><p>${text}</p>`;
   }
   buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0);
  }
  host.focus({preventScroll:true});window.scrollTo(0,0);
 }
 window.showCompany=display;
})();
