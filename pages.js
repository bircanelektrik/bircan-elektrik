// PDF sayfası → başlık, kısa metin, metin grubu x/y, başlık puntosu, eylem, metin genişliği, fotoğraf odağı
const scenes={
7:['Duvar içi tesisat','Proje hazırsa montajdan önce priz, anahtar ve aydınlatma noktalarını sahada birlikte kontrol ediyor, gerekli revizyonları netleştiriyoruz.',1130,250,54,'Keşif talep et',446,29],
9:['Kablo tavası','Kablo tavasının güzergâhını sahada kontrol ediyoruz. Kirişlerle ve diğer tesisatlarla çakışan noktaları montajdan önce belirliyoruz.',51,544,73,'Keşif talep et',590,66],
10:['Akıllı ev','Eve girdiğinizde koridor ışığı otomatik yansın mı? Hangi aydınlatmaları ve cihazları nasıl kontrol etmek istediğinize göre sistemi planlıyoruz.',70,209,87,'Keşif talep et',550,74],
11:['Araç şarj altyapısı','Aracınızı nerede ve ne kadar süreyle park ediyorsunuz? Şarj gücünü ve kablo güzergâhını belirlerken binanın elektrik altyapısını da inceliyoruz.',1080,304,64,'Keşif talep et',462,20],
12:['Endüstriyel otomasyon','',41,124,49,'',740,50],
13:['Sensör ve proses kontrolü','Ürün sensöre ne zaman ulaşır, hat ne zaman beklemeli? Algılama noktalarını ve işlem sırasını hattın hızına göre belirleriz.',60,156,75,'Keşif talep et',725,82],
14:['Motor kontrolü','Motor hangi komutla çalışacak, hangi koşullarda duracak? Kumanda düzenini makinenin çalışma sırasına göre tasarlıyoruz.',915,145,68,'Keşif talep et',685,26],
15:['Uzaktan izleme','Pompanın çalışıp çalışmadığını bahçeye gitmeden görebilmeniz için sahadaki haberleşme seçeneklerini değerlendiriyoruz.',62,240,67,'Keşif talep et',710,70],
17:['Ana ve tali dağıtım','Her bölümün güç ihtiyacını ve ileride eklenecek makineleri dikkate alarak ana panonun çıkışlarını ve tali panoların kapasitesini belirliyoruz.',54,736,69,'Keşif talep et',990,48],
18:['Motor kumanda panosu','Motoru bir buton mu, bir sensör mü başlatacak? Çalışma sırasını seçin, panoda hangi parçalara ihtiyaç olacağını görün.',68,268,65,'Keşif talep et',700,82],
19:['Kompanzasyon','Yeni makineler devreye girdikten sonra faturanızda reaktif enerji bedeli mi göründü? Sayaç kayıtlarını ve kompanzasyon panosunu birlikte inceleyelim.',52,200,71,'Keşif talep et',825,78],
20:['Pompa panosu','Pompanın ne zaman çalışıp duracağını depo seviyesine, hat basıncına ve kuyudaki su durumuna göre birlikte belirleyelim.',54,198,76,'Keşif talep et',663,80],
23:['Topraklama ölçümü','Topraklama ölçümünü sahada yapıyor, ölçülen değerin tesisiniz için ne anlama geldiğini ve varsa iyileştirme ihtiyacını açıklıyoruz.',60,229,73,'Ölçüm talep et',725,70],
24:['İzolasyon ölçümü','Kablonun dışı sağlam görünse de yalıtımı zarar görmüş olabilir. Yalıtım direncini ölçerek hattın durumunu değerlendiriyoruz.',47,262,82,'Ölçüm talep et',725,56],
26:['Arıza tespiti ve bakım','Kesinti ne zaman oluyor ve hangi bölümleri etkiliyor? Bu bilgiler, arızayı araştırmaya hangi devreden başlayacağımızı belirlememize yardımcı oluyor.',47,280,65,'Servis talep et',706,78],
27:['Tarımsal sulama için<br>güneş enerjisi','Pompanın gücünü, sulama aylarını ve günlük çalışma süresini dikkate alarak güneş enerjisi sistemini planlıyoruz.',887,113,66,'Keşif talep et',704,45],
28:['Güneş enerjili sulama','Pompa güneşin en güçlü olduğu saatlerde çalışırsa batarya gerekmeyebilir. Önce sulama saatlerinizi konuşuruz.',63,187,67,'Keşif talep et',600,67],
29:['Şebekeden beslenen sulama','Sulama döneminde ne kadar elektrik tüketiyorsunuz? Sayaç kayıtlarını pompanın çalışma saatleriyle karşılaştırıyoruz.',58,163,67,'Keşif talep et',925,68],
30:['Tarımsal sulama ve güneş enerjisi','',54,501,61,'',730,79],
32:['Sulama otomasyonu','Hangi parsel ne zaman, kaç saat sulanacak? Vana sırasını ve pompanın çalışmasını bu programa bağlarız.',54,161,69,'Keşif talep et',815,80],
34:['Bahçede SIM kartlı kamera','Bahçenizde sabit internet yoksa kameranın kurulacağı noktada mobil şebeke kapsamasını, enerji kaynağını ve kayıt seçeneklerini inceliyoruz.',48,552,62,'Konumumu paylaş',692,89],
35:['Ev ve iş yeri<br>kameraları','',56,234,74,'',570,44],
36:['Kayıt ve uzaktan izleme','Görüntüyü canlı mı izleyeceksiniz, yoksa gerektiğinde geriye mi bakacaksınız? Kayıt süresini ve izleme biçimini bu cevaba göre seçeriz.',65,167,62,'Keşif talep et',749,67],
37:['Diyafon ve ağ altyapısı','Apartman girişini dairelere bağlayan kabloları ve katlardaki bağlantı kutularını kontrol ediyor, mevcut altyapıya uygun diyafon seçeneklerini belirliyoruz.',865,285,65,'Keşif talep et',758,22],
38:['Elektrik projesi ve danışmanlık','',55,174,39,'Proje talep et',745,64],
39:['Bina elektrik projesi','Priz, anahtar ve aydınlatma noktalarını mobilya düzenine göre planlıyoruz. Böylece prizlerin dolap arkasında kalması gibi sorunları çizim aşamasında fark edebiliyoruz.',795,145,70,'Keşif talep et',715,25],
41:['İşletme elektrik projesi','Makinelerin güçlerini ve yerleşimini dikkate alarak besleme hatlarını planlıyor, ileride eklenecek cihazlar için gereken kapasiteyi hesaplıyoruz.',57,135,69,'Keşif talep et',820,60],
42:['Proje revizyonu ve keşif','Mevcut projeyi sahadaki tesisatla karşılaştırıyor, taşınan panoları, değişen hatları ve eklenen cihazları çizimlere işliyoruz.',54,185,68,'Keşif talep et',670,69],
43:['Yangın algılama<br>ve ihbar','Dedektörlerin, ihbar butonlarının ve sesli uyarı cihazlarının yerlerini binanın kullanımına ve kat planına göre belirliyoruz.',64,290,73,'Keşif talep et',720,85]
};
const backTitles={A:'Anahtar teslim elektrik',B:'Endüstriyel otomasyon ve kontrol',C:'Kumanda ve pano sistemleri',D:'Test ve ölçüm',E:'Tarımsal sulama için güneş enerjisi',F:'Tarımsal sulama ve enerji',G:'Kamera, güvenlik ve yangın algılama',H:'Elektrik projesi ve danışmanlık'};
const row=(links,cls='bar',dir='up')=>'<div class="'+cls+'">'+links.map(([id,title])=>a(id,title,dir)).join('')+'</div>';
const selector=(labels,active=0)=>'<div class="switch">'+labels.map((l,i)=>'<button aria-pressed="'+(i===active)+'">'+l+'</button>').join('')+'</div>';
const portraitScenes=new Set([5,7,11,15,20,28,29,30,33,34,35,36,37,38,40]);
function screenFor(n,id){
 const code=String(n).padStart(2,'0'),pic=photo(code,portraitScenes.has(n)),header=head(n),baseScene=pic+header;
 const image='<div class="band">'+pic+'</div>';
 const quote=btn('Keşif talep et');
 const top=t=>header+'<div class="headline"><h1>'+t+'</h1>'+quote+'</div>';
 switch(n){
 case 5:return top('İşletme ve sanayi')+image.replace('</div>','<div class="shop-links"><a tabindex="-1" href="'+url('C')+'" aria-label="Atölye"></a><a tabindex="-1" href="'+url('A2')+'" aria-label="Mağaza"></a><a tabindex="-1" href="'+url('A1')+'" aria-label="Ofis"></a></div></div>')+'<div class="captions">'+[['C','Atölye','Pano tasarımı ve imalatı'],['A2','Mağaza','Aydınlatma ve güvenlik'],['A1','Ofis','Elektrik tesisatı']].map(([k,t,p])=>'<div>'+a(k,t)+'<p>'+p+'</p></div>').join('')+'</div>'+row([['B','Otomasyon'],['H3','Elektrik projesi'],['A3','Kablo tavası'],['G2','Kamera sistemleri'],['G5','Yangın algılama'],['A5','Araç şarjı'],['D','Test ve ölçüm']],'bar',false);
 case 6:return top('Anahtar teslim elektrik')+image+row([['A1','Bina tesisatı'],['A2','Aydınlatma'],['A3','Kablo tavası'],['A4','Akıllı ev'],['A5','Araç şarjı'],['G5','Yangın algılama'],['/mpa/','Malzeme planı']]);
 case 8:return baseScene+'<div class="bar"><div><h1>Aydınlatma</h1>Işığın duvarda ve masada nasıl durduğunu karşılaştırın.</div>'+selector(['Genel','Masa','Duvar','Kapalı'],1)+a('/aydinlatma/','Aydınlatma hesabı')+'</div>';
 case 16:return header+'<div class="crumb"></div>'+image.replace('</div>','<div class="shop-title"><h1>Pano projelendirme<br>ve imalat hizmeti</h1><button data-plan>Pano talebi oluştur '+arrow('right')+'</button>'+a('A5','Araç şarj panosu')+'</div></div>')+selector(Workshop.types.map(t=>t.name),2)+'<div class="bar"><h2>Motor kumandası</h2><div aria-live="polite"></div>'+a('/salt/','Şalt ve koruma')+btn('Teklif al')+'</div>';
 case 21:return baseScene+'<div class="meter"><h1>Test, ölçüm ve arıza analizi</h1>'+row([['D1','Kaçak akım rölesi sürekli atıyor'],['D2','Topraklama ölçümü'],['D3','İzolasyon ölçümü'],['D4','Kaçak akım testi hakkında'],['D5','Arıza tespiti']],'tests')+btn('Servis talep et')+'</div>';
 case 22:return baseScene+'<div class="cut"><h1>Kaçak akım rölesi<br>sürekli atıyor</h1><p>Kesinti ne zaman oluyor? Hangi alanlar etkileniyor?</p><hr><h2>Serviste ne yapıyoruz?</h2><p>Devreleri tek tek ayırır, arızanın hatta mı cihazda mı olduğunu buluruz.</p>'+btn('Servis talep et')+a('D','Tüm testler','right')+'</div>';
 case 25:return header+image+'<div class="bar"><h1>Kaçak akım testi</h1><p>Bu sayfa bilgilendirme amaçlıdır. Şu anda cihazla kaçak akım rölesi testi yapmıyoruz.</p>'+a('D1','Röle sürekli atıyor','right')+'</div>';
 case 33:return top('Kamera, güvenlik ve yangın algılama')+image+row([['G1','Bahçede SIM kartlı kamera'],['G2','Ev ve iş yeri'],['G3','Kayıt ve uzaktan izleme'],['G5','Yangın algılama'],['G4','Diyafon']]);
 }
 const [t,p,x,y,size,action,width,focus]=scenes[n];
 let parent=serviceFamily(id),prev=id.length===2?back(parent,backTitles[parent]):'',after='',side='';
 if(n===7){prev='<span class="count">01 / 03</span>';after='<div class="stage"><button aria-label="Önceki">'+arrow('left')+'</button>'+selector(['Kaba tesisat','Montaj','Kontrol'])+'<button aria-label="Sonraki">'+arrow('right')+'</button></div>'}
 if(n===12){prev=back('Isletme','İşletme');after='<div class="link-tip">'+a('C','Kumanda panoları')+'</div><div class="bar">'+a('B1','Algılama','right')+a('B2','Motor kontrolü','right')+a('B3','İzleme',false)+btn('Projemi paylaş','request','')+'</div>'}
 if(n===24){prev='';side=a('D','Tüm testler','right');after='<div class="bar">Bilgi'+a('D4','Kaçak akım testi hakkında')+'</div>'}
 if(n===26)prev=back('D','Test, ölçüm ve arıza analizi');
 if(n===27)after=row([['E1','Güneş enerjili sulama'],['F','Sulama sistemleri'],['/sulama/','Sulama maliyeti']]);
 if(n===30){prev=back('Bolge','Ana sayfa');side=a('F1','Sulama maliyetini hesapla','right');after='<div class="link-tip">'+a('C4','Pompa panoları')+'</div>'+row([['E2','Şebekeli sulama'],['H2','Elektrik projesi'],['F2','Sulama otomasyonu'],['G1','SIM kartlı kamera'],['E','Güneş enerjisi']],'bar',false)}
 if(n===34){prev=back('G','Kamera ve güvenlik');side=a('F','Sulamaya dön','right')}
 if(n===35)after='<div class="bar">Girişleri ve izlemek istediğiniz alanları belirtin. Kameraların konumunu ve görüş açılarını birlikte planlayalım.'+quote+'</div>';
 if(n===38)after=row([['H1','Bina projesi'],['H2','Tarımsal elektrik projesi'],['H3','İşletme projesi'],['H4','Revizyon ve keşif']],'plans','right');
 return '<div class="visual" style="--focus:'+focus+'%">'+pic+'</div>'+header+'<div class="story" style="--x:'+x/16.72+'%;--y:'+y/9.41+'svh;--size:'+size+';--w:'+width+'">'+prev+'<h1>'+t+'</h1>'+(n===39?'<a style="display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:1rem;font-weight:600;text-decoration:underline;text-underline-offset:5px" href="/bina-elektrik-projesi/?bolum=ornekler" data-gallery>Örnek projelerimiz '+arrow('down')+'</a>':'')+(p?'<p>'+p+'</p>':'')+'<div class="actions">'+(action?btn(action):'')+side+'</div></div>'+after
}
function activate(id){
 const buttons=[...main.querySelectorAll('.switch button')];
 if(!buttons.length)return;
 const s=main.firstElementChild;
 let active=buttons.findIndex(b=>b.ariaPressed==='true');
 if(id==='C'){
  const band=s.querySelector('.band');
  band.querySelector("picture").outerHTML=Workshop.types.map(t=>t.photo).map((n,i)=>'<img class="'+(active===i?'selected-frame':'')+'" src="img/'+n+'.webp" alt="">').join('');
 }
 const set=i=>{
  active=(i+buttons.length)%buttons.length;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',active===i));
  s.dataset.state=active;
  try{const st=history.state||{};history.replaceState({...st,secim:{...st.secim,[id]:active}},'')}catch(e){} // B04: seçim geçmiş kaydında tutulur
  if(id==='C'){
   const shots=s.querySelectorAll('.band img');
   if(!shots[active].classList.contains('selected-frame'))shots.forEach((img,i)=>{
    img.classList.toggle('previous',img.classList.contains('selected-frame'));
    img.classList.toggle('selected-frame',i===active);
   });
   const t=Workshop.types[active];
   s.querySelector('.bar h2').textContent=t.name;
   s.querySelector('.bar div').innerHTML='<p>'+t.short+'</p>'+a(t.route,'Ayrıntıları incele','right');
   Pano.choose(active)
  }
  if(id==='A1'){
   s.querySelector('.count').textContent='0'+(active+1)+' / 03';
   s.querySelector('h1').textContent=['Duvar içi tesisat','Anahtar ve priz montajı','Tesisat kontrolü'][active];
   s.querySelector('.story p').textContent=[scenes[7][1],'Priz ve anahtar çerçevelerini su terazisiyle hizalıyor, montajdan kalan kalem izlerini ve alçı tozunu temizliyoruz.','Teslimden önce her devreyi ve koruma elemanını tek tek denetleriz.'][active]
  }
 };
 const kayit=history.state?.secim?.[id];
 if(Number.isInteger(kayit)&&kayit>=0&&kayit<buttons.length)set(kayit); // B04: geri dönüşte son seçim
 else if(id==="C")set(active);
 buttons.forEach((b,i)=>b.onclick=()=>set(i));
 const arrows=s.querySelectorAll('.stage>button');if(arrows.length){arrows[0].onclick=()=>set(active-1);arrows[1].onclick=()=>set(active+1)}
}
