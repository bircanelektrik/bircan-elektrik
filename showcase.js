const tours={
 A:[
 ['A1','Bina tesisatı','Projeyi biz hazırlıyorsak priz ve aydınlatma yerlerini kullanımınıza göre planlıyoruz. Hazır bir projeyle çalışıyorsak uygulamadan önce plandaki noktaları sahada sizinle kontrol ediyoruz.'],
 ['A2','Aydınlatma','Yemek masası, duvar ve geçiş alanı aynı ışığa ihtiyaç duymaz. Aynı mekânda yedi aydınlatma fikrini karşılaştırın.'],
 ['A3','Kablo tavası','Kablo tavasının güzergâhını belirlerken kirişleri, havalandırma kanallarını ve yangın borularını dikkate alıyor, bakım için erişim alanı bırakıyoruz.'],
 ['A4','Akıllı ev','Girişte hangi ışık yansın, merdiven ne zaman aydınlansın? Senaryoyu sizin günlük rutininizden çıkarırız.'],
 ['A5','Araç şarjı','Panodan park yerine kadar kablonun geçeceği güzergâhı inceliyoruz. Şarj gücünü belirlerken aracın desteklediği gücü ve binada kullanılabilir kapasiteyi karşılaştırıyoruz.'],
 ['G5','Yangın algılama','Dedektörün ve ihbar butonunun yeri, binanın nasıl kullanıldığına göre belirlenir: kim nerede uyur, kim nerede çalışır, kaçış yolu nereden geçer.'],
 ['/mpa/','Malzeme planı','Daireleri ve ortak alanları ayrı tanımlayın. Kablo ve pano ihtiyaçlarını tek listede inceleyin.',39]],
 G:[
 ['G1','Bahçe girişinde bağlantı','İnternet olmayan arazide önce telefonun çekip çekmediğine ve enerjinin nereden alınacağına bakarız. Sonra kameranın yönünü girişe göre ayarlarız.'],
 ['G2','Kapının iki yanı','Kapıya gelen kişinin yüzünü görmekle geniş bir avluyu izlemek ayrı kadrajlar ister. Gece ışığına ve komşunun bahçesinin kadraja girip girmediğine de bakarız.'],
 ['G3','Kayıttan telefon ekranına','Kayıt ne kadar saklanacak, telefondan kimler bakacak? İnternet kesilince kaydın cihazda sürüp sürmediğini de kontrol ederiz.'],
 ['G4','Girişten iç üniteye','Giriş paneli ile dairelerdeki iç üniteler arasındaki kablo güzergâhını ve bağlantı noktalarını belirliyoruz.',37],
 ['G5','Yangın algılama ve ihbar','Yangın algılama kameradan bağımsız bir sistemdir. Dedektörler, butonlar ve uyarı noktaları ayrı bir projede çizilir.']],
 B:[
 ['B1','Ürün banda giriyor','Elma algılama noktasına ulaştığında sensör kontrol sistemine bilgi verir. Meyvelerin aralığı ve yüzey yansımaları sensör seçimini etkiler.'],
 ['B2','Hattın hareketi','Besleme hızı, bir sonraki istasyonun yetişebildiği hıza göre ayarlanır. Motorun hangi durumda duracağı, hangi sırayla çalışacağı kadar önemlidir.','field:1'],
 ['B3','Çalışma bilgisi','Hat durduğunda operatör neyi görmeli? Motorun çalışma ve arıza sinyallerini ayrı gösteririz. Aynı mantığı pompa örneğinde de görebilirsiniz.','field:2']],
 C:[
 ['C1','Ana dağıtım','Üretim, ofis ve ortak alanların beslemelerini ayrı çıkışlarda planlıyoruz. Böylece bakım sırasında yalnızca ilgili bölümü devreden çıkarmak mümkün olabiliyor.'],
 ['C2','Motor kumandası','Bir konveyörde motorun hangi sırayla çalışacağını, hangi koşulda duracağını ve arızayı nasıl bildireceğini kumanda şemasına yazarız.',18,'B'],
 ['C3','Kompanzasyon','Makineler değişince reaktif tüketim de değişir. Mevcut kademelerin bugünkü yüke yetip yetmediğine tüketim kayıtlarından bakarız.'],
 ['C4','Pompa panosu','Kuyudaki su durumu ve pompanın çalışma bilgisi panoda birleşir. Alanın tozlu, nemli ya da açık olması kabin seçimini belirler.']],
 D:[
 ['D1','Koruma neden devreye giriyor?','Kesinti yağmurdan sonra ya da hep aynı cihaz çalışırken tekrarlanıyorsa, işe hangi devreden başlayacağımız belli olur.'],
 ['D3','Yalıtımın durumu','Kabloyu ve bağlı ekipmanı ayrı ayrı ölçeriz; yalıtım sorununun hatta mı, cihazda mı olduğunu böyle buluruz.'],
 ['D2','Topraklama ölçümü','Topraklama bağlantılarına sahada bakar, ölçümü yaparız. Sonucu tesisin koruma düzeniyle birlikte okuruz.'],
 ['D4','Kaçak akım testi hakkında','Bu test, rölenin açma akımını ve süresini ölçer. Şu anda bu hizmeti vermiyoruz.'],
 ['D5','Bulgudan bakıma','Hangi bölümde müdahale gerektiğini söyler, onarımdan sonra hangi kontrolleri tekrar edeceğimizi baştan yazarız.']],
 E:[
 ['E1','Gündüz sulanan bahçe','Sulama saatini güneşin güçlü olduğu saate kaydırabiliyorsanız, pompanın ihtiyacıyla gün içindeki üretimi yan yana koyarız.'],
 ['H2','Panellerin yerleşimi','Gölge düşen yerleri, pompanın konumunu ve kablo yolunu arazide yürüyerek belirleriz.',27]],
 F:[
 ['F1','Kuyudan çıkan su','Bir elma bahçesinde başlangıç noktası kuyunun derinliği, çalışırken su seviyesi ve sağlayabileceği debidir.',31],
 ['C4','Pompanın çalışması','Pompanın gücüne ve kuyunun su seviyesine göre kumanda ve koruma ihtiyaçlarını belirliyoruz.'],
 ['H2','En uzak ağaç sırası','Kuyu ile son ağaç sırası arasındaki mesafe ve kot farkı planı değiştirir. Enerji bağlantısını araziye bakarak en uygun yere koyarız.'],
 ['E2','Şebekeli sulama','Bağlantı noktasından pompa panosuna kadar kablo güzergâhını belirliyor, gereken kablo kesitini hesaplıyoruz.',29],
 ['E','Güneş enerjili sulama','Sulama saatlerinizi ve pompanın ihtiyacını, arazinin gün boyu aldığı güneşle karşılaştırırız.',28],
 ['F2','Sıraların kontrolü','Hangi bölge ne zaman sulanacak? Sırayı ve vana ihtiyacını, pompanın verebildiği debiye göre belirleriz.'],
 ['B3','Bahçeye gitmeden','Pompanın çalışıp çalışmadığını bahçeye gitmeden görmek için haberleşme seçeneklerine bakarız. Kuyu başını görmek isterseniz ayrıca kamera da konabilir.',36,'G1']],
 Konut:[
 ['H1','Kat planından başlayın','Dairede kullanım noktaları, okulda derslikler ve ortak alanlar proje kapsamını belirler.'],
 ['A','Sıvadan önce konuşalım','Yapı hangi aşamadaysa oradan başlarız. Malzemeyi, altyapıyı ve montajı hangi sırayla yapacağımızı baştan söyleriz.',6,'A1'],
 ['A2','Yaşam alanının ışığı','Aynı odada masa, duvar ve genel ışığın etkisini karşılaştırın.',8,'A4'],
 ['G','Giriş ve güvenlik','Kameranın, diyafonun ve yangın ihbarının binada nerelere gerektiğini bir arada düşünün.',37,'G4'],
 ['A5','Ortak otopark','Kişisel ve ortak kullanımda erişim ile tüketim takibi farklı planlanır.',11,'D']],
 Isletme:[
 ['H3','Yeni bir üretim alanı','Mevcut beslemenin yeni makinelere yetip yetmeyeceğini kontrol ediyoruz. Pano ve kablo güzergâhlarını makine yerleşimine göre planlıyoruz.',41,'A3'],
 ['C','Gücün dağıtımı','Panoları üretim bölümlerine göre ayırır, tüketim kayıtlarından yükün nerede toplandığına bakarız.',17,'C3'],
 ['B','Üretim akışı','Sensör, motor ve çalışma bilgisinin nasıl bir araya geldiğini bir taşıma hattında izleyin.',12,'D'],
 ['G','Giriş ve saha','Yükleme alanında araç hareketlerini, personel girişinde ise kapıdan geçenleri görebilmek için kamera konumlarını ayrı ayrı değerlendiriyoruz.',35,'G5'],
 ['A5','Filo ve ziyaretçi araçları','Araçlar ne kadar park ediyor, kimler şarj edebilecek, tesis aynı anda ne kadar yük çekiyor? Üçü de panonun boyutunu etkiler.']]
};
// Sessiz saha videoları: img/<anahtar>.mp4 ve aynı adlı .webp kapak karesi.
const clips={
 'film-spot-hizasi':'Tavandaki spot sıralarının hizası ve ışıkların sırayla yanması',
 'film-isik-dagilimi':'Spotların duvarda, kolonda ve zeminde bıraktığı ışık',
 'film-kumanda':'Mağazada lineer LED hatlarının ve spotların kumandayla sırayla yanması'
};
function filmShot(key,i){
 const first=i?'':' live';
 if(key==='saha-tabliye')return '<img class="frame'+first+'" src="img/saha-tabliye.webp?v=18" alt="Tabliye donatısı arasındaki elektrik boruları" decoding="async">';
 if(key==='v5-a1-montaj')return '<picture class="frame dual-shot fitting"><source media="(min-width:801px) and (max-aspect-ratio: 2/1)" srcset="img/v5-a1-montaj-dikey.webp"><img src="img/v5-a1-montaj.webp" alt="Anahtar ve topraklı prizin lazer ve su terazisiyle son kontrolü" decoding="async"></picture>';
 if(clips[key])return '<span class="frame clip'+first+'"><video muted loop playsinline preload="none" poster="img/'+key+'.webp" src="img/'+key+'.mp4" width="720" height="1280" aria-label="'+esc(clips[key])+'"></video><button type="button"></button></span>';
 if(typeof key==='number'||/^isik-[0-6]$/.test(key)||/^v5-[a-z0-9-]+$/.test(key)||/^saha-[a-z-]+$/.test(key)||/^work-[0-9]+$/.test(key))return '<img class="frame'+first+'" src="img/'+String(key).padStart(2,'0')+'.webp" alt="" decoding="async">';
 const [name,index]=key.split(':');
 const cols=2;
 return '<span class="frame sheet'+first+'" style="--cols:'+cols+';--col:'+index%cols+';--row:'+Math.floor(index/cols)+'"><img src="img/'+name+'.webp" alt=""></span>';
}
function chapter(rows,title='',id=''){
 const film=rows.map(([key,t,p,img],i)=>filmShot(img??(ids.indexOf(key)+3),i)).join('');
 const text=rows.map(([key,t,p,img,other,extra],i)=>'<article><div>'+(title?'<small>'+title+'</small>':'')+'<h2>'+esc(t)+'</h2><p>'+esc(p)+'</p>'+(extra||'')+(key?a(key,key==='F1'?'Sulama maliyetini hesapla':key==='/mpa/'?'Planı oluştur':nameOf(key)===t?'Ayrıntıları incele':nameOf(key),'right'):'')+(other?a(other,nameOf(other),'right'):'')+'</div></article>').join('');
 return '<section class="project-walk service-tour" '+(id?'id="'+id+'"':'')+'><div class="walk-stage"><div class="walk-film">'+film+'</div></div><div class="walk-text">'+text+'</div></section>';
}
function handover(){
 return chapter(guideData.steps.map((s,i)=>[null,s.title,s.desc,'v5-surec-'+(i+1),null,'<strong>'+esc(s.out)+'</strong><details><summary>Teknik ayrıntı</summary><p>'+s.checks.map(esc).join(' · ')+'</p></details>']),'Keşiften teslime','surec');
}
function servicePage(id){
 const item=pages[id];
 const intro=tours[id]?chapter(tours[id],id==='A'?'Binanızda hangi işleri üstleniyoruz?':item.title):shortTour(id);
 if(id==="A5")return Pano.section(id)+intro;
 if(/^C[1-4]?$/.test(id))return Pano.section(id)+intro+finale(id);
 return intro+(id==='A'?handover():'')+finale(id)
}
function finale(id){
 if(id==='D4')return '<div class="finale"><div><p>'+esc(pages.D4.paragraphs.at(-1))+'</p>'+a('D','Arıza tespiti ve ölçüm hizmetleri','right')+'</div></div>';
 const isMain=!!tours[id],it=pages[id];
 return '<div class="finale">'+(isMain?enrich(id):'')+'<div><p>'+esc(isMain?it.paragraphs[0]:it.paragraphs.at(-1))+'</p>'+btn(id==='A5'?'Şarj altyapımı değerlendirin':'Talep oluştur')+'</div></div>'
}

const examples={
 A1:[7,'Mutfakta yeni bir hat','Ankastre cihazların yeni konumlarını mevcut prizlerle karşılaştırıyoruz. Taşınması gereken prizleri ve ek hat ihtiyacını montajdan önce belirliyoruz.','H1'],
 A2:['isik-3','Yemek ve çalışma masası','Yemekte masanın yüzeyiyle çevresi arasındaki dengeye, çalışırken de elin düşürdüğü gölgeye bakarız.','/aydinlatma/'],
 A3:['saha-tava-atasehir','Üretim alanında genişleme','Yeni makineye gidecek kablo için mevcut tavada yeterli alan olup olmadığını ve güzergâhtaki geçişleri kontrol ediyoruz.','H3'],
 A4:[10,'Akşam eve dönüş','Girişteki hareketle koridor ışığı açılırken oturma odasını ayrı kumanda etmek isteyebilirsiniz.','A2'],
 B1:[13,'Bant üzerinde iki ürün','Birbirine yakın geçen iki elmanın tek ürün sayılmaması için aralığa ve bant hızına bakarız.','B2'],
 B2:[14,'Konveyör durduğunda','Bir bant durduğunda diğerinin ürün beslemeye devam edip etmeyeceğini belirliyor, bu sırayı kumanda programına işliyoruz.','C2'],
 B3:[20,'Uzak kuyuda durum bilgisi','Pompanın çalışma durumunu ve saha bağlantısını ayrı ayrı gösteriyoruz. Böylece pompanın durduğunu mu yoksa bağlantının mı kesildiğini anlayabiliyorsunuz.','C4'],
 C1:[16,'Yeni bir üretim hattı','Yeni çıkış eklemeden önce ana dağıtımın yüküne ve ilgili tali panoda boş yer olup olmadığına bakarız.','/salt/'],
 C2:[14,'Pompa ve motor birlikte','Pompanın hangi su seviyesinde çalışıp hangi seviyede duracağını belirliyor, kumanda panosunu buna göre hazırlıyoruz.','/salt/'],
 C3:[19,'Vardiya değişiminde tüketim','Yük gece azaldığında kademelerin nasıl davrandığını gündüz kayıtlarıyla karşılaştırırız.','H3'],
 C4:[32,'Kuyu başından depoya','Depo dolunca pompanın durması ve sahadaki durumun izlenebilmesi için hangi sinyallerin gerektiğini belirleriz.','F1'],
 D1:[22,'Yağmurdan sonra kesinti','Kesintinin saatini, dış aydınlatmanın devreye girdiği saatle yan yana koyarız.','D3'],
 D2:[23,'Ek bina devreye girerken','Ek binanın topraklama bağlantısını kontrol ediyor, ölçüm sonuçlarını mevcut tesisin değerleriyle birlikte değerlendiriyoruz.','D4'],
 D3:[24,'Eski besleme hattı','Kabloyu bölümler hâlinde ölçerek sorunun hangi kısımda olduğunu ve ne kadar kablonun değişmesi gerektiğini araştırıyoruz.','D1'],
 D4:[25,'Röle neden sık sık atar?','Kesintinin nedeni bağlı bir cihaz veya tesisattaki bir yalıtım sorunu olabilir. Arıza tespitinde, kesintinin hangi devrede ve hangi koşullarda yaşandığı araştırılır.','D1'],
 D5:[18,'Aralıklı duran makine','Makinenin hangi yükler çalışırken durduğunu kaydeder, elektrik beslemesiyle kumanda sinyallerini karşılaştırırız.','B2'],
 E1:[28,'Gündüz dolan depo','Su depolanabiliyorsa pompanın çalışma saatlerini bahçenin sulama saatlerinden ayrı ele alabiliriz.','F1'],
 E2:[20,'Akşam sulanan parsel','Akşam sulaması için pompanın çalışma saatlerini ve vanaların açılma sırasını her parselin su ihtiyacına göre planlıyoruz.','F1'],
 F2:[32,'İki sulama bölgesi','İki bölüm aynı anda sulanamıyorsa vana sırasına ve pompanın her bölümde nasıl çalışacağına bakarız.','F1'],
 G1:[34,'Bahçede sabit internet yoksa','Kuyu ve bahçe girişi farklı yönlerdeyse önce hangisinin izleneceğini seçer, telefonun çekip çekmediğine o noktada bakarız.','G3'],
 G2:[35,'Girişte ters ışık','Giriş kapısının arkasından gelen gün ışığı, kamerada yüzlerin karanlık görünmesine yol açabilir. Görüş açısını gündüz ve gece koşullarında kontrol ediyoruz.','G3'],
 G3:[36,'Gece yapılan teslimat','Sabah önceki geceye dönüp bakmak istiyorsanız saklama süresi, kayıt kalitesi ve erişim yetkisi baştan belirlenir.','G2'],
 G4:[37,'Bina girişinden daireye','Eski bir apartmanda yeni iç ünite takılacaksa önce katlar arasındaki boruya ve kat buatlarına bakarız.','A1'],
 G5:[43,'Katlı bir okulda ihbar','Derslikleri ve ortak alanları plana işliyor, alarmın hangi bölümden geldiğinin panelde nasıl gösterileceğini belirliyoruz.','H1'],
 H1:[39,'Apartmanda ortak kullanım','Asansör, merdiven aydınlatması ve otopark hatlarını projede dairelerin besleme hatlarından ayrı gösteriyoruz.','A1'],
 H2:[30,'Bahçedeki kuyu','Elektrik bağlantı noktası kuyudan uzaktaysa farklı kablo güzergâhlarını uzunluk, gerilim düşümü ve maliyet açısından karşılaştırıyoruz.','F1'],
 H3:[12,'Fabrikaya yeni makine','Yeni makine hattını mevcut dağıtımın kapasitesiyle karşılaştırır, pano ve kablo yolu ihtiyacını çıkarırız.','C1'],
 H4:[41,'Yer değiştiren pano','Panonun yeni konumunu çizime işler, değişen kablo boylarını ve malzemeyi eski haliyle karşılaştırırız.','/mpa/']
};
const powerModes=[
 ['7,4 kW','Gece boyunca park','Gece boyunca park eden tek araç için günlük kullanıma ve aracın tek fazda kabul ettiği güce bakılır.'],
 ['11 kW','Gün içinde yeniden kullanım','Aracınız üç fazlı AC şarjı destekliyorsa 11 kW, günlük kullanım için dengeli bir seçenek olabilir. Araç tam gücü kabul ettiğinde 7,4 kW’a göre daha hızlı şarj eder, 22 kW’a göre faz başına yarı akım çeker. Binanın beslemesine ve aynı anda çalışan yüklere de bakarız.'],
 ['22 kW','Ortak kullanılan park yeri','Kısa aralıklarla araç değişen bir noktada araçların AC sınırını ve sahadaki kullanılabilir gücü karşılaştırın. Araç daha düşük güç kabul ediyorsa 22 kW seçimi tek başına şarjı hızlandırmaz.']
];
function evTour(){
 const chooser='<div class="ev-select" role="group" aria-label="Şarj gücünü karşılaştır">'+powerModes.map(([name],i)=>'<button type="button" aria-pressed="'+(!i)+'">'+name+'</button>').join('')+'</div><div class="ev-copy" aria-live="polite"></div>';
 const fields='<button class="cta" data-plan>Şarj panosunu planla '+arrow('right')+'</button>';
 return chapter([
 [null,'Şarj cihazı','Aracın AC’de kabul ettiği güç ile mevcut besleme, hangi şarj cihazlarının mümkün olduğunu belirler.','charge:0',null,chooser],
 [null,'Koruma panosu','Şarj noktasının korumasını cihazın özelliklerine, bina panosuna ve aynı anda çalışan yüklere göre belirleriz.','v5-charge-pano',null,fields],
 ['H1','Besleme hattı','Pano ile park yeri arasındaki mesafe, geçişler ve montaj yüzeyi kablo güzergâhını ve uygulama maliyetini etkiler.','charge:2'],
 ...isSatiri('A5'),
 ...isSatiri('A5','Sayaç Panoları','saha-sayac-panosu','Şarj hattını daire sayacından almak','Fotoğrafta dairenin sayaç panosu görülüyor. Araç şarj hattını bu sayaçtan besledik, ayrı bir sayaç kullanmadık. Şarjda harcanan elektrik dairenin kendi faturasına yansıyor. Bu çözüm her binada uygulanamaz. Abonelik gücünü, mevcut hattı ve ortak alandan geçişi yerinde inceler, gereken izinleri kurulumdan önce netleştiririz.'),
 [null,'Montaj kapsamı','Park yerinizin konumunu ve nasıl kullanacağınızı yazın. Cihazın ve seçeneklerin uyumu, sahayı gördükten sonra netleşir.','charge:3',null,fields]
 ],'Araç şarj altyapısı')
}
// V5 saha ustalığı blokları (doğrulanmış metinler). Görseller: Burak'ın ChatGPT görselleri (img/v5-*.webp).
const saha={
 A1:[
  [null,'Priz kasalarında lazerle hizalama','Priz ve anahtar yerlerini uygulama planıyla karşılaştırıyoruz. Yan yana duran kasaların merkezlerini aynı lazer çizgisi üzerinde hizalıyoruz.','v5-a1-kasa-lazer'],
  [null,'Kasaların derinliği','Sıva ve kaplama kalınlığını hesaba katarak kasaların ön kenarını bitmiş duvar yüzeyine göre ayarlıyoruz.','v5-a1-ikinci'],
  [null,'Priz ve anahtarların son kontrolü','Son montajda çerçevelerin hizasını kontrol edip kalem izlerini ve alçı tozunu temizliyoruz.','v5-a1-montaj'],
  [null,'Tabliyede boru güzergâhı','Beton dökülmeden önce elektrik borularını donatı arasına yerleştiriyoruz. Aydınlatma çıkışlarını ve duvarlara inecek hatları uygulama planıyla karşılaştırıyoruz.','saha-tabliye']
 ],
 A3:[
  [null,'Kablo yüküne göre askı aralığı','Kablo tavasının taşıyacağı yükü hesaplarken ileride eklenmesi planlanan kabloları da dikkate alıyoruz. Askı ve destek aralıklarını bu yüke göre belirliyoruz.','v5-a3-aski'],
  [null,'Tava montajı ve kablo çekimi','Montaj sırasında hattın doğrultusunu ve yüksekliğini kontrol ediyoruz. Teklifte tava montajı ile kablo çekimini ayrı kalemlerde gösteriyoruz.','v5-a3-ikinci']
 ]
};
// V5: galerideki gerçek işi tek birincil hizmet sayfasına bağlar. Metin ve görsel galerinin kendisinden gelir (data/projeler.js, img/work-N).
const isler={A5:'22 kW Araç',C1:'Gerilim Koruma',A2:'Fen Lisesi Kütüphanesi',C2:'İkinci El Araç Lifti',C3:'Kompanzasyon Panosu',D3:'OGM Kayseri',D2:'Grobeton',D5:'Tekstil Fabrikası'};
function isSatiri(id,project=isler[id],photo,title,copy){
 const list=window.BIRCAN_IMAGES?.projeler||[],i=project?list.findIndex(p=>p.baslik.startsWith(project)):-1;
 if(i<0)return [];
 const p=list[i];
 const description=id==='D2'?'Grobeton dökülmeden önce topraklama şeridini doğrudan toprağın üzerine serdik. Proje galerisinde temel donatısı içindeki uygulamayı da görebilirsiniz.':p.aciklama;
 return [[null,title||p.baslik,copy||description,photo||(id==='A3'?'saha-bakir-besleme':p.cover),null,'<a href="#'+projeAdresi(p)+'">Tamamlanan projeyi incele'+arrow('right')+'</a>']]
}
function shortTour(id){
 if(id==='A5')return evTour();
 if(id==='A1')return chapter([
  ...saha.A1,
  ['H1','Mutfakta yeni bir hat','Ankastre cihazların yerleri değiştiğinde mevcut prizleri kontrol ediyor, gerekli ek hatları montajdan önce sizinle netleştiriyoruz.',7,'/mpa/']
 ],pages[id].title);
 const [photoId,title,example,link]=examples[id],p=pages[id].paragraphs;
 if(id==='D4')return chapter([[link,p[0],p[1],secondFrame(id,link),null,'<h2>'+esc(title)+'</h2><p>'+esc(example)+'</p>']],pages[id].title);
 const first=p.length===4?p[0]:pages[id].title;
 const selection=p.length===4?p[1]:p[0];
 const tool={A1:'/mpa/',E1:'H2',E2:'H2',C4:'F2',H2:'E',H4:'H'}[id];
 return chapter([[null,first,selection,photoId],...(saha[id]||[]),
 ...(id==='A2'?[[null,'Işığın düştüğü yüzey','Spotun yerini belirlerken duvarda, kolonda ve zeminde bırakacağı ışığa da bakıyoruz. Videoda her spotun aydınlattığı yüzey ayrı ayrı görülüyor.','film-isik-dagilimi'],...isSatiri(id,'Mağaza Aydınlatması'),
 [null,'Sarkıtların yerleşimi','Bu mağazada sarkıtları sergilenen mobilyaların üzerine yerleştirdik. Tavandaki ray spotları ise ürünlere yönelttik.','saha-sarkit']]:[]),
 ...(id==='A2'?[[null,'Gömme spotların yerleşimi','Armatürler takılmadan önce tavandaki spot yuvalarının hizasını ve duvarlara olan mesafelerini kontrol ediyoruz.','saha-spot-yuva'],[null,'Spotların aynı doğrultuda dizilmesi','Uzun bir sırada küçük bir kayma bile göze çarpar. Videodaki yeşil çizgiler spotların izlediği doğrultuyu gösteriyor. Işıklar kumandayla sıra sıra açılıyor.','film-spot-hizasi'],[null,'Manyetik ray hattı','Ray hattını tavan kapanmadan önce çizgiye göre yerleştiririz. İki hattın aralığı ve gizli LED bandına olan mesafe en baştan ölçülür, çünkü bitmiş tavanda en küçük sapma bile gözle görünür.','v5-a2-magnet']]:[]),
 ...(id==='A4'?isSatiri(id,'Kumsmall','film-kumanda','Mağazada kumandayla aydınlatma','Lineer LED hatlarını ve spotları gruplara ayırdık. Videoda önce tavandaki ışık hatları, ardından spotlar kumandayla sırayla yanıyor. Evde de ışıkları aynı şekilde gruplara ayırabiliriz.'):[]),
 [link,title,example,secondFrame(id,link),tool],...isSatiri(id,undefined,id==='C1'?'v5-c1-role':undefined),
 ...(id==='D5'?isSatiri(id,'Çatı Hasarı',null,null,'Çatının uçmasıyla havai besleme kablosu zarar gördü. Hasarlı kabloyu yeniledik. Proje fotoğraflarında hattın çatıya girişini ve eski kablodaki hasarı görebilirsiniz.'):[])],pages[id].title)
}
function secondFrame(id,link){
 return ({A1:7,A2:'isik-4',A3:'v5-a3-makine-ikinci',A4:8,B1:12,B2:'field:1',B3:15,C1:17,C2:18,C3:16,C4:20,D1:'v5-d1-ikinci',D2:'v5-d2-ikinci',D3:'v5-d3-ikinci',D4:'v5-d4-ikinci',D5:'v5-d5-ikinci',E1:'v5-e1-ikinci',E2:'v5-e2-ikinci',F2:'v5-f2-ikinci',G1:'v5-g1-ikinci',G2:'v5-g2-ikinci',G3:'v5-g3-ikinci',G4:'field:0',G5:'v5-g5-ikinci',H1:4,H2:40,H3:41,H4:42})[id]
}
// Video yalnızca ekrandayken oynar. Hareketi azaltma tercihinde kullanıcı başlatana kadar kapak karesi kalır.
function bindClips(){
 for(const clip of main.querySelectorAll('.clip')){
  const video=clip.querySelector('video'),button=clip.querySelector('button'),film=clip.parentElement;
  let seen=false,wanted=!matchMedia('(prefers-reduced-motion:reduce)').matches;
  video.muted=true;
  const label=()=>{
   button.setAttribute('aria-label',video.paused?'Videoyu oynat':'Videoyu duraklat');
   button.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="'+(video.paused?'M8 5v14l11-7z':'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z')+'"/></svg>';
  };
  // Telefonda her kare kendi metninin üstünde durur, masaüstünde yalnızca .live olan görünür.
  const sync=()=>{
   const shown=seen&&(clip.classList.contains('live')||getComputedStyle(film).display==='contents');
   clip.inert=!shown;
   if(shown&&wanted)video.play().catch(()=>{});else video.pause();
  };
  button.onclick=()=>{wanted=video.paused;sync()};
  video.onplay=video.onpause=label;label();
  const view=new IntersectionObserver(([e])=>{seen=e.isIntersecting;sync()},{threshold:.25});
  view.observe(clip);
  new MutationObserver(sync).observe(clip,{attributes:true,attributeFilter:['class']});
 }
}
function bindShowcase(id){
 Pano.bind(id);
 bindClips();
 if(id==='G'){
  const shot=main.querySelector('.walk-film img[src="img/37.webp"]');
  const inside=document.createElement('template');
  inside.innerHTML=filmShot('field:0',1);
  const pair=document.createElement('span');pair.className='dual-shot';
  shot.replaceWith(pair);pair.append(shot,inside.content);
 }

 if(id==='A5'){
  const first=main.querySelector('[data-tur-git]');
  if(first){first.onclick=()=>main.querySelector('.service-tour').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
  const buttons=[...main.querySelectorAll('.ev-select button')];
  const set=i=>{
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   const [,name,copy]=powerModes[i];
   main.querySelector('.ev-copy').innerHTML='<strong>'+name+'</strong><p>'+copy+'</p>';
  };
  buttons.forEach((b,i)=>b.onclick=()=>{set(i);Pano.sarjGucu(powerModes[i][0])});set(0)
 }
 if(id==='A2'){
  const box=main.querySelector('.bar>div'),state=lightingGallery(main.firstElementChild);
  const reason=document.createElement('p');reason.setAttribute('aria-live','polite');box.lastChild.replaceWith(reason);
  const light=()=>{reason.textContent=['Tavan ışıkları masaları, duvarları ve geçiş yollarını birlikte aydınlatır.','Işık masalarda toplanır, çevre loş kalır.','Aplikler duvar dokusunu vurgular. Masalar aydınlık kalır.','Yalnızca pencereden gelen akşam ışığı kalır.'][state.dataset.state||1]};
  const controls=state.querySelector('.switch');controls.addEventListener('click',light);light();
  // B04: Genel/Masa/Duvar/Kapalı seçimi geçmiş kaydında tutulur, geri gelince aynı seçim işleyicisiyle geri yüklenir
  controls.addEventListener('click',()=>{const i=+state.dataset.state;if(!Number.isInteger(i))return;try{const st=history.state||{};history.replaceState({...st,secim:{...st.secim,A2:i}},'')}catch(e){}});
  const kayit=history.state?.secim?.A2;if(Number.isInteger(kayit))controls.querySelectorAll('button')[kayit]?.click();
  state.querySelector('picture').insertAdjacentHTML('beforeend','<span class="room-light" aria-hidden="true"><span class="tables"></span><span class="walls"></span><span class="overhead"></span><span class="sconce"></span><span class="sconce"></span></span>');
 }
}



