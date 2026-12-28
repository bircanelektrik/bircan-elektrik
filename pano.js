// Pano talep sistemi. Her pano türü kendi sorularıyla ilerler. Hesap: data/kompanzasyon.js
// Talep sunucusu (Cloudflare Worker: talep). Boş bırakılırsa talep yalnız WhatsApp veya e-postayla iletilir, dosya yüklenmez.
const PANO_API='https://talep.bircannelektrik.workers.dev';
const Pano=(()=>{
 const K=Kompanzasyon,TEL='905340140949',POSTA='bircannelektrik@gmail.com',MB=1048576,EN_BUYUK=25*MB;
 const tr=(n,d=2)=>n.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d}),tam=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2});
 const turler=[
  {ad:'Ana dağıtım',baslik:'Ana dağıtım panosu',foto:'17',kisa:'Projenize göre üretilir',aciklama:'Ana dağıtım panolarınızı projenize ve tesisinizin ihtiyaçlarına özel olarak üretiyoruz. Elektrik projenizi veya mevcut tesisinize ait bilgileri paylaşın, size özel teknik çözüm ve fiyat teklifi hazırlayalım.',gonder:'Projemi gönder ve teklif al'},
  {ad:'Tali dağıtım',baslik:'Tali dağıtım panosu',foto:'16',kisa:'Önce ihtiyacı anlarız',aciklama:'Panonun nerede kullanılacağını ve neleri besleyeceğini anlatın. Sigorta sayısını ve pano ölçüsünü biz belirleriz.',gonder:'İhtiyacıma özel teklif al'},
  {ad:'Motor kumandası',baslik:'Motor kumanda panosu',foto:'panel-Isletme',kisa:'Etiket fotoğrafı yeterli',aciklama:'Motorunuzun etiket fotoğrafını yükleyin ve sisteminizin nasıl çalışmasını istediğinizi anlatın. İhtiyacınıza uygun motor kumanda panosunu projelendirip fiyat teklifimizi hazırlayalım.',gonder:'Motor bilgilerimi gönder ve teklif al'},
  {ad:'Kompanzasyon',baslik:'Kompanzasyon panosu',foto:'saha-kademe',kisa:'Faturadan veya güçten hesap',aciklama:'Faturanızdaki reaktif bedelden başlayabilir, gücünüzü hesaplayabilir veya doğrudan kVAr değeriyle sipariş talebi oluşturabilirsiniz.',gonder:'Sipariş talebi oluştur'},
  {ad:'Pompa panosu',baslik:'Pompa kumanda panosu',foto:'20',kisa:'Etiket fotoğrafı yeterli',aciklama:'Pompa motorunuzun etiket fotoğrafını yükleyin ve sisteminizin nasıl çalışmasını istediğinizi anlatın. İhtiyacınıza uygun pompa kumanda panosunu hazırlayalım.',gonder:'Pompa sistemimi gönder ve teklif al'},
  {ad:'Araç şarjı',baslik:'Araç şarj panosu',foto:'11',kisa:'',aciklama:'Şarj cihazınıza ve elektrik altyapınıza uygun panoyu birlikte planlayalım. Marka tercihinizi yazabilir veya seçimi bize bırakabilirsiniz.',gonder:'Fiyat teklifi iste'}
 ];
 const BILMIYORUM='Bilmiyorum',DESTEK='Teknik destek istiyorum';
 const sayfaTurleri={C:[0,1,2,3,4],C1:[0,1],C2:[2],C3:[3],C4:[4],A5:[5]};
 // ---- durum: cevaplar oturum boyunca saklanır, dosyalar yalnız bellekte tutulur ----
 const bos=()=>({adim:0,v:{},no:'',metin:null,oto:''});
 let kind=2,durum=turler.map(bos),kisi={},dosyalar=turler.map(()=>({})),kutu=null,okuma=0,gonderiliyor=false;
 // Sayfayı yenilemek formu temizler; gizlilik metni de böyle yazar, ikisi birlikte değişmeli. Telefon belleği için sekmeyi
 // kapatıp geri yüklediyse cevaplar korunur. Dosyalar saklanamaz, eksik kalan alanlar "kayip" ile hatırlatılır.
 try{if(performance.getEntriesByType('navigation')[0]?.type==='reload'&&!document.wasDiscarded)sessionStorage.removeItem('bircan-pano-v2')}catch(e){}
 let kayip=turler.map(()=>[]);
 try{const k=JSON.parse(sessionStorage.getItem('bircan-pano-v2'));if(k?.durum?.length===turler.length){durum=k.durum;kisi=k.kisi||{};if(k.kayip?.length===turler.length)kayip=k.kayip;
  // sayfa yenilendiyse dosyalar yoktur; okunan fatura kartları kalır, dosya bağı silinir
  durum.forEach(d=>(d.v.fat||[]).forEach(f=>{f.dosya=null}))}}catch(e){}
 const turKayip=i=>kayip[i].filter(s=>!dosyalar[i][s]?.length);
 const sakla=()=>{try{sessionStorage.setItem('bircan-pano-v2',JSON.stringify({durum:durum.map(d=>d.bitti?bos():d),kisi,kayip:durum.map((d,i)=>d.bitti?[]:turKayip(i).concat(Object.keys(dosyalar[i]).filter(s=>dosyalar[i][s].length)))}))}catch(e){}};
 const D=()=>durum[kind],V=()=>D().v,F=slot=>dosyalar[kind][slot]||(dosyalar[kind][slot]=[]),tumDosyalar=()=>Object.values(dosyalar[kind]).flat();
 // ---- form parçaları ----
 let sira=0;
 const ipucu=t=>t?'<button type="button" class="pn-tip" aria-expanded="false" aria-label="Açıklama"></button><span class="pn-tiptext" hidden>'+t+'</span>':'';
 const kaynak=k=>k.startsWith('kisi.')?[kisi,k.slice(5)]:k.startsWith('fat.')?[V().fat[+k.split('.')[1]],k.split('.')[2]]:[V(),k];
 const oku=k=>{const [o,a]=kaynak(k);return o?.[a]??''};
 const yaz=(k,x)=>{const [o,a]=kaynak(k);o[a]=x;sakla()};
 function giris(k,etiket,{ipucu:i,ornek='',birim='',mod='text',tip='text',oto='',max=90,zorunlu}={}){
  const id='pn'+(++sira);
  return '<div class="pn-field"><label for="'+id+'">'+etiket+(zorunlu?' *':'')+'</label>'+ipucu(i)+'<span class="pn-in"><input id="'+id+'" type="'+tip+'" data-k="'+k+'" value="'+esc(oku(k))+'" inputmode="'+mod+'" maxlength="'+max+'" placeholder="'+esc(ornek)+'"'+(oto?' autocomplete="'+oto+'"':'')+(zorunlu?' aria-required="true"':'')+'>'+(birim?'<i>'+birim+'</i>':'')+'</span></div>'
 }
 function alan(k,etiket,ornek,max=1200){
  const id='pn'+(++sira);
  return '<div class="pn-field"><label for="'+id+'">'+etiket+'</label><textarea id="'+id+'" data-k="'+k+'" maxlength="'+max+'" rows="5" placeholder="'+esc(ornek)+'">'+esc(oku(k))+'</textarea></div>'
 }
 function secim(k,baslik,liste,{coklu,ipucu:i,genis}={}){
  const x=oku(k),ad='pn'+(++sira);
  return '<fieldset class="pn-choice'+(genis?' wide':'')+'"><legend>'+baslik+'</legend>'+ipucu(i)+'<div>'+liste.map(o=>{
   const [d,not]=Array.isArray(o)?o:[o];
   return '<label><input type="'+(coklu?'checkbox':'radio')+'" name="'+ad+'" data-k="'+k+'" value="'+esc(d)+'"'+((coklu?(x||[]).includes(d):x===d)?' checked':'')+'><span>'+esc(d)+(not?'<small>'+not+'</small>':'')+'</span></label>'}).join('')+'</div></fieldset>'
 }
 const satir=(...h)=>'<div class="pn-row">'+h.join('')+'</div>';
 const not=t=>'<p class="pn-note">'+t+'</p>';
 const tipler={belge:['pdf','dwg','dxf','jpg','jpeg','png','webp','heic'],foto:['jpg','jpeg','png','webp','heic'],fatura:['pdf','jpg','jpeg','png','webp','heic'],hepsi:['pdf','dwg','dxf','jpg','jpeg','png','webp','heic','mp4','mov','webm','3gp']};
 const uzanti=n=>(n.match(/\.([a-z0-9]+)$/i)?.[1]||'').toLowerCase();
 function yukle(slot,etiket,tur,aciklama=''){
  const kabul=tipler[tur].map(x=>'.'+x).join(','),liste=F(slot);
  return '<div class="pn-upload" data-slot="'+slot+'" data-tur="'+tur+'"><b>'+etiket+'</b>'+(aciklama?'<small>'+aciklama+'</small>':'')+
   '<div class="pn-files">'+liste.map(d=>'<figure>'+(d.url?'<img src="'+d.url+'" alt="">':'<em>'+esc(uzanti(d.file.name).toUpperCase())+'</em>')+'<figcaption>'+esc(d.file.name)+'<small>'+boyut(d.file.size)+'</small></figcaption><label class="pn-link">Değiştir<input type="file" data-degistir="'+d.id+'" accept="'+kabul+'"></label><button type="button" class="pn-link" data-sil="'+d.id+'" aria-label="'+esc(d.file.name)+' dosyasını sil">Sil</button></figure>').join('')+'</div>'+
   (!liste.length&&kayip[kind].includes(slot)?'<p class="pn-read warn">Sayfa yenilendiği için dosya kaldırıldı. Lütfen yeniden ekleyin.</p>':'')+
   '<div class="pn-pick"><label class="pn-btn">'+(liste.length?'Bir dosya daha ekle':'Dosya seç')+'<input type="file" multiple data-ekle accept="'+kabul+'"></label><label class="pn-btn pn-cam">Fotoğraf çek<input type="file" data-ekle accept="image/*" capture="environment"></label></div><p class="pn-err" role="alert"></p></div>'
 }
 const boyut=b=>b<MB?Math.max(1,Math.round(b/1024))+' KB':tr(b/MB,1)+' MB';
 // ---- motor ve pompa ortak ----
 function motorAdimlari(pompa){
  const v=V(),ad=pompa?'pompa':'motor';
  const elle=v.elle||(v.elle=[]);
  return [
   {baslik:pompa?'Pompa motorunun etiketi':'Motorun etiketi',html:()=>'<p class="pn-lead">Etiket, motorun üzerindeki metal levhadır. Güç, akım ve gerilim bilgisini oradan okuruz.</p>'+
     yukle('etiket',elleAcik()?'Etiket fotoğrafı (varsa)':'Etiket fotoğrafı','foto','Birden fazla '+ad+' varsa her birinin etiketini ekleyin.')+
     '<button type="button" class="pn-link" data-is="elle" aria-expanded="'+elleAcik()+'">'+(elleAcik()?'Elle girişi kapat':'Etiket fotoğrafım yok, bilgileri elle gireceğim')+'</button>'+
     (elleAcik()?elle.map((m,i)=>'<fieldset class="pn-card"><legend>'+(i+1)+'. '+ad+'</legend>'+(elle.length>1?'<button type="button" class="pn-link pn-x" data-is="motorsil" data-i="'+i+'">Kaldır</button>':'')+
      mgiris(i,'ad',pompa?'Pompa ve kullanım yeri':'Makine veya motorun görevi',pompa?'Dalgıç pompa, kuyu':'Konveyör, fan, kırıcı')+satir(mgiris(i,'kw','Güç','5,5','kW'),mgiris(i,'v','Gerilim','400','V'))+satir(mgiris(i,'a','Akım','11,2','A'),mgiris(i,'d','Devir','1450','d/dk'))+'</fieldset>').join('')+'<button type="button" class="pn-btn" data-is="motorekle">Bir '+ad+' daha ekle</button>'+not('Bildiklerinizi yazmanız yeterli.'):''),
    kontrol:()=>F('etiket').length||(elleAcik()&&elle.some(m=>Object.values(m).some(Boolean)))?'':'Etiket fotoğrafı ekleyin veya bildiğiniz bir bilgiyi elle girin.'},
   {baslik:'Sisteminiz nasıl çalışsın?',html:()=>alan('senaryo','Nasıl çalışmasını istediğinizi kendi cümlelerinizle yazın.',pompa?'Örn. İki dalgıç pompam var. Depodaki su seviyesi düşünce dönüşümlü çalışsınlar, depo dolunca dursunlar. Kuyuda su kalmadığında motorlar korunsun.':'Örn. 5,5 kW motorum var. Start butonuna basınca çalışsın, stop butonuna basınca dursun. Belirli saatlerde kendiliğinden çalışmasını da istiyorum.')+
     yukle('sistem','Sistemin fotoğrafı, videosu veya çizimi','hepsi','Varsa ekleyin. Elektrik şeması da olur.'),
    kontrol:()=>(v.senaryo||'').trim().length>=10?'':'Sistemin nasıl çalışmasını istediğinizi kısaca yazın.'}
  ]
 }
 const elleAcik=()=>!!V().elleAcik;
 function mgiris(i,a,etiket,ornek,birim=''){
  const id='pn'+(++sira),m=V().elle[i];
  return '<div class="pn-field"><label for="'+id+'">'+etiket+'</label><span class="pn-in"><input id="'+id+'" data-m="'+i+'.'+a+'" value="'+esc(m[a]||'')+'" maxlength="60" inputmode="'+(birim?'decimal':'text')+'" placeholder="'+esc(ornek)+'">'+(birim?'<i>'+birim+'</i>':'')+'</span></div>'
 }
 // ---- tali dağıtım ----
 const yukler={'Aydınlatma':['aydınlatma hattı','hat'],'Prizler':['priz hattı','hat'],'Klima':['klima','adet'],'Elektrikli ısıtıcı':['elektrikli ısıtıcı','adet'],'Elektrikli araç şarj cihazı':['araç şarj cihazı','adet'],'Motorlar':['motor','adet'],'Sanayi makineleri':['sanayi makinesi','adet'],'Başka bir elektrik panosu':['alt pano','adet'],'Diğer elektrikli cihazlar':['diğer cihaz','adet']};
 const sayacGerek=v=>v.besleme!=='Ayrı bir elektrik aboneliği olacak';
 function taliAdimlari(){
  const v=V();
  return [
   {baslik:'Bu pano nerede kullanılacak?',html:()=>secim('yer','Kullanım yeri',['Ev veya daire','Apartman','Villa','Dükkân veya iş yeri','Atölye','Fabrika','Depo','Şantiye','Tarımsal tesis','Başka bir bina veya bölümün beslenmesi','Diğer'])+
     (v.yer==='Diğer'||v.yer==='Başka bir bina veya bölümün beslenmesi'?giris('yerNot',v.yer==='Diğer'?'Neresi olduğunu yazın':'Beslenecek bina veya bölüm',{ornek:v.yer==='Diğer'?'Örn. spor salonu':'Örn. arka bahçedeki depo'}):''),kontrol:()=>v.yer?'':'Kullanım yerini seçin.'},
   {baslik:'Elektrik beslemesi nasıl sağlanacak?',html:()=>secim('besleme','Besleme',['Mevcut elektrik panosundan beslenecek','Ayrı bir elektrik aboneliği olacak','Mevcut abonelik üzerinden ayrı bir bölüm beslenecek','Henüz belli değil',DESTEK],{genis:true})+
     (/^Mevcut/.test(v.besleme||'')?satir(giris('mesafe','Mevcut panoya uzaklık (biliniyorsa)',{ornek:'Yaklaşık',birim:'m',mod:'decimal',ipucu:'Kablo kesiti ve sigorta seçimi mesafeye göre değişir.'}),giris('anaSigorta','Mevcut ana sigorta (biliniyorsa)',{birim:'A',mod:'decimal',ipucu:'Mevcut panonuzdaki en büyük sigortanın üzerinde yazan sayı, örneğin C40 veya C63.'})):'')+
     (v.besleme==='Ayrı bir elektrik aboneliği olacak'?not('Yeni abonelikte dağıtım şirketinin sayacı kullanılır. Sayaç yeri ve proje ihtiyacını teklifte ayrıca belirtiriz.'):''),kontrol:()=>v.besleme?'':'Bir seçenek işaretleyin. Emin değilseniz “Henüz belli değil” seçebilirsiniz.'},
   sayacGerek(v)&&{baslik:'Sayaç ihtiyacınız var mı?',html:()=>secim('sayac','Sayaç',[...(/^Mevcut/.test(v.besleme||'')?[]:['Dağıtım şirketinin abonelik sayacı olacak']),['Tüketimi takip etmek için özel sayaç olacak','Süzme sayaç. Faturayı değiştirmez, bölümün tüketimini gösterir.'],'Mevcut sayaç kullanılacak','Sayaç olmayacak',BILMIYORUM],{genis:true}),kontrol:()=>v.sayac?'':'Bir seçenek işaretleyin. Emin değilseniz “Bilmiyorum” seçebilirsiniz.'},
   {baslik:'Panodan neler beslenecek?',html:()=>secim('yuk','Birden fazla seçebilirsiniz',Object.keys(yukler),{coklu:true})+
     ((v.yuk||[]).length?'<div class="pn-loads">'+v.yuk.map(y=>'<div><b>'+esc(y)+'</b>'+giris('n_'+y,yukler[y][1]==='hat'?'Hat sayısı':'Adet',{mod:'numeric',max:4})+giris('g_'+y,'Birim güç (biliniyorsa)',{birim:'kW',mod:'decimal',max:8})+'</div>').join('')+'</div>'+not('Sayıları bilmiyorsanız boş bırakın.'):''),kontrol:()=>(v.yuk||[]).length?'':'Panodan beslenecek en az bir şey seçin.'},
   {baslik:'Son birkaç bilgi',html:()=>secim('faz','Elektrik tipi',['Monofaze','Trifaze',BILMIYORUM],{ipucu:'Monofaze: evlerde yaygın olan tek fazlı 230 V besleme. Trifaze: üç fazlı 400 V besleme, motor ve makinelerde kullanılır.'})+
     secim('ortam','Montaj yeri',['İç ortam','Dış ortam'])+(v.ortam==='Dış ortam'||v.yer==='Şantiye'?'':secim('montaj','Pano tipi',['Sıva altı','Sıva üstü',BILMIYORUM],{ipucu:'Sıva altı pano duvarın içine gömülür. Sıva üstü pano duvarın üzerine vidalanır.'}))+
     yukle('pano','Mevcut pano fotoğrafı','foto','Varsa, kapağı açmadan çekin.')+yukle('proje','Proje veya çizim','belge','PDF, DWG, JPG veya PNG')+alan('ek','Eklemek istedikleriniz','İsteğe bağlı'),kontrol:()=>''}
  ].filter(Boolean)
 }
 // ---- kompanzasyon ----
 const yollar=[['Reaktif ceza ödüyorum','Elektrik faturanızı yükleyin, kompanzasyon ihtiyacınızı değerlendirelim.'],['Güç bilgilerimi biliyorum','Güç ve Cos φ değerlerinizle ihtiyacınız olan kompanzasyon gücünü hesaplayın.'],['İhtiyacım olan kVAr değerini biliyorum','Panonun özelliklerini belirleyip doğrudan sipariş talebi oluşturun.'],['Mevcut kompanzasyon panom yetersiz','Pano ve fatura fotoğraflarını paylaşın, revizyon talebi oluşturun.']];
 const cosIpucu='Güç faktörü. 1’e ne kadar yakınsa şebekeden o kadar az reaktif güç çekilir. Kompanzasyon rölesinin veya enerji analizörünün ekranında yazar.';
 const fatAlan=[['aktif','Aktif tüketim','kWh','“Enerji Tük. Bed.” satırındaki tüketim. Çarpanla çarpılmış değerdir, endeks farkı değildir.'],['end','Endüktif reaktif','kVArh','Fatura detayındaki “Endüktif Reaktif” satırının tüketimi.'],['kap','Kapasitif reaktif','kVArh','Fatura detayındaki “Kapasitif Reaktif” satırının tüketimi.'],['endBedel','Endüktif bedel','TL','Aynı satırın sonundaki tutar. Sıfırsa 0 yazın.'],['kapBedel','Kapasitif bedel','TL','Aynı satırın sonundaki tutar. Sıfırsa 0 yazın.']];
 const donemYaz=d=>/^\d{4}-\d{2}$/.test(d||'')?new Date(d+'-15').toLocaleDateString('tr-TR',{month:'long',year:'numeric'}):'';
 function fatSonuc(f){
  const v=V(),s=x=>K.sayi(x);
  return K.fatura({aktif:s(f.aktif),end:s(f.end),kap:s(f.kap),endBedel:s(f.endBedel),kapBedel:s(f.kapBedel),kurulu:s(v.kurulu),demand:s(f.demand),gun:s(v.gunSayisi),saat:s(v.saat)})
 }
 const fatDolu=f=>K.sayi(f.aktif)>0&&(K.sayi(f.end)!=null||K.sayi(f.kap)!=null);
 function guc(){
  const v=V(),mev=K.sayi(v.mevcutKvar)||0,mono=/^230/.test(v.gerilim||'');
  return {...K.hesapla({P:K.sayi(v.P),c1:K.oranSayi(v.c1),c2:K.oranSayi(v.c2??'0,99'),U:mono?230:400,faz:mono?1:3,mevcut:mev,devrede:v.devrede!=='Hayır, pano devre dışıydı'}),P:K.sayi(v.P),c1:K.oranSayi(v.c1),c2:K.oranSayi(v.c2??'0,99'),mev,mono}
 }
 const harmonikVar=v=>(v.harmonik||[]).some(x=>!/^Yok|^Bilmiyorum/.test(x));
 const tesisler=['Fabrika veya atölye','Mağaza, market veya ofis','Otel veya restoran','Okul veya kamu binası','Tarımsal sulama','Apartman veya site','Diğer'];
 function kompAdimlari(){
  const v=V(),yol=yollar.findIndex(y=>y[0]===v.yol);
  const ilk={baslik:'Hangisi size uyuyor?',html:()=>secim('yol','Başlangıç noktanız',yollar,{genis:true}),kontrol:()=>v.yol?'':'Size uyan seçeneği işaretleyin.'};
  if(yol===0){v.fat=v.fat||[];return [ilk,
   {baslik:'Elektrik faturanız',html:()=>yukle('fatura','Faturanızı ekleyin','fatura','Fotoğraf veya PDF. Birkaç ayın faturası daha iyi sonuç verir.')+
     '<p class="pn-status" role="status"></p>'+v.fat.map((f,i)=>'<fieldset class="pn-card"><legend>'+(donemYaz(f.donem)||(i+1)+'. fatura')+'</legend><button type="button" class="pn-link pn-x" data-is="fatsil" data-i="'+i+'">Kaldır</button>'+(f.mesaj?'<p class="pn-read'+(f.okundu?'':' warn')+'">'+f.mesaj+'</p>':'')+
      giris('fat.'+i+'.donem','Fatura dönemi',{tip:'month'})+'<div class="pn-grid">'+fatAlan.map(([a,e,b,ip])=>giris('fat.'+i+'.'+a,e,{birim:b,ipucu:ip,mod:'decimal',max:16})).join('')+giris('fat.'+i+'.demand','Maksimum demand (varsa)',{birim:'kW',mod:'decimal',max:12,ipucu:'O ay çekilen en yüksek güç. Faturada 0 yazıyorsa boş bırakın.'})+'</div></fieldset>').join('')+
     '<button type="button" class="'+(v.fat.length?'pn-btn':'pn-link')+'" data-is="fatekle">'+(v.fat.length?'Başka bir ayı elle ekle':'Fatura bilgilerimi elle gireceğim')+'</button>'+not('Fatura bu cihazda okunur, okuma için hiçbir yere gönderilmez.'),
    kontrol:()=>okuma?'Fatura okunuyor, birkaç saniye bekleyin.':F('fatura').length||v.fat.some(fatDolu)?'':'Fatura ekleyin veya aktif ve reaktif tüketimi elle girin.'},
   {baslik:'Tesisiniz',html:()=>secim('amac','Kullanım amacı',tesisler)+satir(giris('kurulu','Kurulu güç',{birim:'kW',mod:'decimal',ipucu:'Reaktif sınır bu değere göre değişir. KEPSAŞ faturasında “Çarpan/Demand/Kurulu Güç” satırındaki son sayıdır ve watt yazar: 57000 = 57 kW.'}),giris('saat','Günlük çalışma süresi',{birim:'saat',mod:'decimal',max:5}))+
     satir(giris('gunSayisi','Ayda çalışılan gün',{birim:'gün',mod:'numeric',max:3}),giris('sozlesme','Sözleşme gücü (varsa)',{birim:'kW',mod:'decimal',max:12,ipucu:'Bütün faturalarda yazmaz. Abonelik sözleşmenizde bulunur.'}))+secim('mevcutPano','Kompanzasyon panonuz var mı?',['Var','Yok',BILMIYORUM])+(v.mevcutPano==='Var'?yukle('pano','Mevcut pano fotoğrafı','foto','Röle ekranını da çekin.'):'')+not('Bilmediğiniz alanları boş bırakabilirsiniz.'),
    kontrol:()=>K.sayi(v.saat)>24?'Günlük çalışma süresi en fazla 24 saat olabilir.':K.sayi(v.gunSayisi)>31?'Ayda çalışılan gün en fazla 31 olabilir.':''},
   {baslik:'Ön değerlendirme',html:faturaSonucHtml,kontrol:()=>''}]}
  if(yol===1)return [ilk,
   {baslik:'Güç bilgileriniz',ileri:'Kompanzasyon gücümü hesapla',html:()=>{if(v.c2==null)v.c2='0,99';return giris('P','Aktif güç',{birim:'kW',mod:'decimal',ornek:'100',max:10,ipucu:'Makineler çalışırken çekilen güç. Kurulu güçten küçüktür. Enerji analizöründe “P” olarak görünür.'})+
     satir(giris('c1','Mevcut Cos φ',{mod:'decimal',ornek:'0,75',max:6,ipucu:cosIpucu}),giris('c2','Hedef Cos φ',{mod:'decimal',ornek:'0,99',max:6,ipucu:'Emin değilseniz 0,99 olarak bırakın.'}))+
     secim('gerilim','Şebeke gerilimi',['400 V trifaze','230 V monofaze',BILMIYORUM])+secim('karakter','Yükünüz gün içinde nasıl değişiyor?',['Genelde sabit','Makineler devreye girip çıkıyor','Saniyeler içinde değişiyor',BILMIYORUM],{ipucu:'Kaynak makinesi, vinç ve pres gibi yükler saniyeler içinde değişir. Bu durumda kademelerin çok hızlı devreye girmesi gerekir.'})+
     secim('harmonik','Bu cihazlardan hangileri var?',['Motor sürücüsü (hız kontrol)','UPS','Kaynak makinesi','İndüksiyon ocağı','Çok sayıda LED aydınlatma','Yok',BILMIYORUM],{coklu:true,ipucu:'Bu cihazlar harmonik oluşturabilir. Harmonik, kondansatörlere zarar verebilen bozucu akımdır ve filtre gerektirebilir.'})+
     giris('mevcutKvar','Mevcut kompanzasyon gücü (varsa)',{birim:'kVAr',mod:'decimal',max:8})+(K.sayi(v.mevcutKvar)>0?secim('devrede','Yazdığınız Cos φ, bu pano çalışırken mi ölçüldü?',['Evet, pano çalışıyordu','Hayır, pano devre dışıydı'],{genis:true}):'')},
    kontrol:()=>{const g=guc();return g.hata?Object.entries(g.hata).map(([k,m])=>({P:'Aktif güç',c1:'Mevcut Cos φ',c2:'Hedef Cos φ'})[k]+': '+m).join(' '):K.sayi(v.mevcutKvar)>0&&!v.devrede?'Cos φ değerinin mevcut pano çalışırken ölçülüp ölçülmediğini seçin.':''}},
   {baslik:'Hesap sonucu',html:()=>gucSonucHtml()+yukle('fatura','Elektrik faturası','fatura','Varsa ekleyin.')+yukle('pano','Mevcut pano fotoğrafı','foto','Varsa ekleyin.')+alan('ek','Eklemek istedikleriniz','İsteğe bağlı'),kontrol:()=>''}];
  if(yol===2)return [ilk,
   {baslik:'Kaç kVAr?',html:()=>secim('kvar','Pano gücü',[...K.standart.map(x=>x+' kVAr'),'Özel değer'])+(v.kvar==='Özel değer'?giris('kvarOzel','Özel güç',{birim:'kVAr',mod:'decimal',max:7}):'')+
     secim('tip','Kompanzasyon tipi',[['Otomatik kompanzasyon','Röle, kademeleri yüke göre açıp kapatır.'],['Sabit kompanzasyon','Tek ve sabit yük için, örneğin trafo veya tek motor.'],['Harmonik filtreli kompanzasyon','Sürücü ve UPS gibi cihazların yoğun olduğu tesisler için.'],['Teknik ekibin belirlemesini istiyorum']],{genis:true}),
    kontrol:()=>!v.kvar?'Pano gücünü seçin.':v.kvar==='Özel değer'&&!(K.sayi(v.kvarOzel)>0)?'Özel güç değerini kVAr olarak yazın.':v.tip?'':'Kompanzasyon tipini seçin.'},
   {baslik:'Pano tercihleri',html:()=>(v.tip==='Sabit kompanzasyon'?'':giris('kademe','Kademe sayısı tercihi',{mod:'numeric',max:2,ornek:'Boş bırakırsanız biz belirleriz',ipucu:'Kademe, panonun reaktif gücü kaç parçada devreye aldığını gösterir. Kademe arttıkça ayar hassaslaşır.'}))+giris('marka','Marka tercihi',{ornek:'Örn. ENTES, Schneider Electric. Boş bırakabilirsiniz.'})+secim('ortam','Montaj yeri',['İç ortam','Dış ortam'])+yukle('belge','Fatura veya proje','belge','Varsa ekleyin.')+alan('ek','Eklemek istedikleriniz','İsteğe bağlı'),kontrol:()=>''}];
  if(yol===3)return [ilk,
   {baslik:'Mevcut panonuz',html:()=>yukle('pano','Pano fotoğrafları','foto','Röle ekranı ve kapak etiketi de görünsün. Panonun içine dokunmayın.')+yukle('fatura','Elektrik faturası','fatura','Son bir veya birkaç ay')+giris('mevcutKvar','Panonun gücü (biliniyorsa)',{birim:'kVAr',mod:'decimal',max:8})+alan('sorun','Ne değişti, ne fark ettiniz?','Örn. Yeni makine aldıktan sonra faturada reaktif bedel çıkmaya başladı.'),
    kontrol:()=>F('pano').length||F('fatura').length||(v.sorun||'').trim().length>=10?'':'Pano veya fatura fotoğrafı ekleyin ya da sorunu kısaca yazın.'}];
  return [ilk]
 }
 const tablo=s=>'<dl class="pn-table">'+s.filter(Boolean).map(([a,b,c])=>'<div'+(c?' class="'+c+'"':'')+'><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>';
 function gucSonucHtml(){
  const v=V(),g=guc();if(g.hata)return '';
  const yeter=!g.pano;
  return tablo([['Aktif güç',tam(g.P)+' kW'],['Mevcut Cos φ',tr(g.c1)],['Hedef Cos φ',tr(g.c2)],['Hesaplanan kompanzasyon ihtiyacı',tr(g.q)+' kVAr'],g.mev&&['Mevcut kompanzasyon',tam(g.mev)+' kVAr'],g.mev&&g.ek!==g.q&&['Eklenmesi gereken',tr(g.ek)+' kVAr'],
    ['Ön değerlendirmeye göre '+(g.mev?'ek ':'')+'pano gücü',yeter?'Ek pano gerekmiyor':tam(g.pano)+' kVAr','big'],!yeter&&['Bu güçte kondansatör akımı','yaklaşık '+tr(g.akim,0)+' A ('+(g.mono?'230 V':'400 V')+')']])+
   '<details class="pn-more"><summary>Nasıl hesapladık?</summary><p>Qc = P × [tan(arccos φ₁) − tan(arccos φ₂)]<br>Qc = '+tam(g.P)+' × [tan(arccos '+tr(g.c1)+') − tan(arccos '+tr(g.c2)+')] = '+tr(g.q)+' kVAr</p><p>Sonuç bir üst standart güce yuvarlanır.</p></details>'+
   '<div class="pn-check"><b>Üretimden önce biz kontrol ederiz</b><ul><li>Kademe dağılımı, yükünüzün gün içindeki değişimine göre</li>'+
   (harmonikVar(v)?'<li><strong>Harmonik ölçümü.</strong> Seçtiğiniz cihazlar nedeniyle filtreli pano gerekebilir.</li>':'<li>Harmonik ve filtre ihtiyacı</li>')+
   (v.karakter==='Saniyeler içinde değişiyor'?'<li><strong>Hızlı anahtarlama.</strong> Yükünüz saniyeler içinde değiştiği için tristörlü kademe gerekebilir.</li>':'')+
   '<li>Yük azaldığında kapasitif tarafa geçme (aşırı kompanzasyon) riski</li></ul></div>'+
   (g.mono?not('Tek fazlı abonelere reaktif enerji bedeli uygulanmaz. Bu panoyu ceza için düşünüyorsanız önce bizimle görüşün.'):'')
 }
 function faturaSonucHtml(){
  const v=V(),dolu=v.fat.filter(fatDolu);
  if(!dolu.length)return '<p class="pn-lead">Faturanızı biz inceleyeceğiz. Tüketim değerleri girilmediği için burada oran hesaplanmadı.</p>'+not('Faturadaki değerleri önceki adımlardan elle girerseniz ön değerlendirmeyi hemen görebilirsiniz.');
  let h='',end=false,kap=false,belirsiz=false,muaf=false,enCok=null,kurulu=K.sayi(v.kurulu),sinirda=false;
  for(const f of dolu){
   const r=fatSonuc(f);end=end||r.endAsti===true;kap=kap||r.kapAsti===true;belirsiz=belirsiz||r.endAsti===null&&K.sayi(f.end)!=null||r.kapAsti===null&&K.sayi(f.kap)!=null;muaf=!!r.sinir?.muaf;sinirda=!!r.sinir?.sinirda;
   if(r.q&&(!enCok||r.q>enCok.q))enCok=r;
   const du=(o,s,a)=>o==null?'Girilmedi':'%'+tr(o,1)+(s?' <small>sınır %'+s+'</small>':'')+(a===true?' <em>Aşıldı</em>':a===false?' <i>Sınır içinde</i>':'');
   h+='<h4>'+(donemYaz(f.donem)||'Fatura')+'</h4>'+tablo([['Aktif tüketim',tam(K.sayi(f.aktif))+' kWh'],['Endüktif oran',du(r.endOran,r.sinir?.end,r.endAsti)],['Kapasitif oran',du(r.kapOran,r.sinir?.kap,r.kapAsti)],r.cos&&['Dönem ortalaması Cos φ',tr(r.cos)]])
  }
  let baslik,metin=[];
  if(end&&kap)baslik='Hem endüktif hem kapasitif sınır aşılmış.';else if(end)baslik='Endüktif sınır aşılmış.';else if(kap)baslik='Kapasitif sınır aşılmış.';
  else if(belirsiz)baslik='Kesin sonuç için kurulu güç gerekli.';else baslik=muaf?'Bu kurulu güçte reaktif bedel uygulanmıyor.':'Bu faturada reaktif sınır aşılmamış.';
  if(end)metin.push(v.mevcutPano==='Var'?'Mevcut panonuz yetersiz kalıyor veya bazı kademeler devreye girmiyor olabilir. Yeni pano kararından önce kademeleri kontrol etmek gerekir.':'Kompanzasyon panosu bu bedeli önlemek için kullanılır.');
  if(kap)metin.push('Kapasitif bedel kondansatör ekleyerek çözülmez. Nedeni devrede kalan bir kademe, uzun kablo hattı, UPS veya LED aydınlatma olabilir. Şönt reaktör veya reaktif denge çözümü ölçümle belirlenir.');
  if(!end&&!kap&&!belirsiz)metin.push(muaf?'15 kW’a kadar olan aboneliklere reaktif enerji tarifesi uygulanmaz.':'Yalnız bu faturaya bakarak kompanzasyon panosu almanız gerekmez. Başka aylarda bedel çıktıysa o faturaları da ekleyin.');
  if(belirsiz&&!end&&!kap)metin.push('Kurulu gücü 50 kVA altındaki abonelerde sınır %33 endüktif ve %20 kapasitif, 50 kVA ve üstünde %20 ve %15’tir.');
  if(sinirda)metin.push('Kurulu gücünüz 50 kVA sınırına yakın. Uygulanan oranı tedarik şirketinizden doğrulayın.');
  let tahmin='';
  if(enCok)tahmin='<div class="pn-check"><b>'+(enCok.kaynak==='demand'?'Demand değerine göre yaklaşık ihtiyaç: ':'Ortalama yüke göre en az: ')+tr(enCok.q,1)+' kVAr</b><p>'+(enCok.kaynak==='demand'?'En yüksek güç çekildiği anda Cos φ’nin dönem ortalamasıyla aynı olduğu varsayıldı.':'Yük yaklaşık '+tr(enCok.yuk,1)+' kW ortalama kabul edildi. Makineler birlikte çalıştığında ihtiyaç bundan yüksektir.')+' Bu değer pano gücü değildir.</p></div>';
  else if(end)tahmin=not('Yaklaşık kVAr hesabı için demand değerini veya günlük çalışma süresiyle ayda çalışılan günü girin.');
  return '<p class="pn-verdict'+(end||kap?' bad':'')+'">'+baslik+'</p>'+metin.map(m=>'<p>'+m+'</p>').join('')+h+tahmin+not('Fatura bir ayın toplamını gösterir. Pano gücü ve kademeler, sahada alınacak ölçümle kesinleşir.'+(kurulu==null?'':' Sınırlar EPDK tarife usul ve esaslarına göredir.'))
 }
 // ---- araç şarj panosu ----
 const evBasla=[['Hızlıca pano topla','Cihazınızı, pano kutusunu ve marka tercihinizi seçin.'],['Sizin için biz planlayalım','Birkaç fotoğraf ve kısa bir açıklama yeterli.']];
 const evGuc=[['3,7 kW','Monofaze'],['7,4 kW','Monofaze'],['11 kW','Trifaze'],['22 kW','Trifaze'],['Diğer','Gücü yazın'],[BILMIYORUM,'Birlikte belirleriz']];
 let evMarka=['Tesla','Vestel','Schneider Electric','ABB','Siemens','Wallbox','Easee'],saltMarka=['Schneider Electric','ABB','Siemens','Legrand','Eaton'];
 const ONER='Siz tavsiye edin',MESAFE=['0–5 m','5–10 m','10–20 m','20–30 m','30–50 m','50 m üzeri','Elle yazacağım',BILMIYORUM];
 const evGucYaz=v=>v.guc==='Diğer'?(v.gucNot?v.gucNot+' kW':''):biliniyor(v.guc)?v.guc:'';
 // EV-01: 11 kW ve üzeri cihaz ile monofaze altyapı birlikte seçilmişse talep ilerler ama özet, çıktı ve mesajda açıkça uyarılır.
 const evUyumsuz=v=>/^Monofaze/.test(v.altyapi||'')&&(/^(11|22) kW/.test(v.guc||'')||v.guc==='Diğer'&&K.sayi(v.gucNot)>7.4);
 const evUyari=v=>evUyumsuz(v)?'<p class="pn-read warn pn-uyumsuz" role="note"><strong>Faz uyumsuzluğu:</strong> '+esc(evGucYaz(v))+' şarj cihazı trifaze besleme ister, seçtiğiniz altyapı monofaze. Bu hâliyle kurulamaz. Trifazeye geçiş (güç artışı ve proje gerekebilir) veya en fazla 7,4 kW monofaze cihaz seçeneğini teklifte değerlendiririz.</p>':'';
 const evFaz=v=>evUyumsuz(v)&&v.guc==='Diğer'?'':evGuc.find(g=>g[0]===v.guc&&/faze/.test(g[1]))?.[1]||(/^(Mono|Tri)faze/.exec(v.altyapi||'')?.[0]??'');
 // EV-02: birden çok araç aynı anda şarj olacaksa hattın taşıyacağı toplam güç
 const tamSayi=x=>/^\d+$/.test(String(x??'').trim())?+String(x).trim():NaN;
 function evToplam(v){
  const adet=tamSayi(v.adet),n=v.ayni?tamSayi(v.ayni):adet,kw=v.guc==='Diğer'?K.sayi(v.gucNot):parseFloat(String(v.guc).replace(',','.'));
  return adet>1&&n>0&&n<=adet&&kw>0?{n,kw:n*kw,yazi:tam(n*kw)+' kW',hesap:n+' araç × '+tam(kw)+' kW = '+tam(n*kw)+' kW'}:null
 }
 const evToplamHtml=v=>{const t=evToplam(v);return t?'Aynı anda çekilecek toplam güç: <strong>'+t.hesap+'</strong>. Bağlantı gücünüzün buna yetip yetmediğini teklifte kontrol ederiz.':''};
 const evAdetHata=v=>{
  if(v.adet&&!(tamSayi(v.adet)>=1))return 'Araç sayısını tam sayı olarak yazın.';
  if(tamSayi(v.adet)>1&&v.ayni&&!(tamSayi(v.ayni)>=1&&tamSayi(v.ayni)<=tamSayi(v.adet)))return 'Aynı anda şarj edilecek araç sayısı 1 ile '+tamSayi(v.adet)+' arasında olmalı.';
  return ''
 };
 const evMesafe=v=>v.mesafe==='Elle yazacağım'?(v.mesafeNot?v.mesafeNot+' m':''):biliniyor(v.mesafe)?v.mesafe:'';
 const evSalt=v=>v.salt==='Diğer'?v.saltNot||'Diğer':v.salt;
 const mesafeSor=()=>secim('mesafe','Yaklaşık kablo mesafesi',MESAFE,{ipucu:'Elektriğin alınacağı yerle şarj cihazı arasında kablonun izleyeceği yol. Kuş uçuşu değil, duvar ve tavan boyunca düşünün.'})+(V().mesafe==='Elle yazacağım'?giris('mesafeNot','Mesafe',{birim:'m',mod:'decimal',max:6}):'');
 const panoFoto=()=>yukle('pano','Mevcut elektrik panonuzun fotoğrafı','foto','Pano kapağını sökmeyin, içine dokunmayın.');
 function evAdimlari(){
  const v=V(),ilk={baslik:'Nasıl ilerlemek istersiniz?',html:()=>secim('basla','Elektrikli araç şarj panosu',evBasla,{genis:true}),kontrol:()=>v.basla?'':'Bir seçenek işaretleyin.'};
  if(v.basla===evBasla[1][0])return [ilk,
   {baslik:'Bilgileri gönderin, biz planlayalım',html:()=>giris('model','Şarj cihazının markası ve modeli',{ornek:'Bilmiyorsanız fotoğrafını ekleyin'})+yukle('cihaz','Şarj cihazı veya etiketi','foto','Cihazı henüz almadıysanız boş bırakın.')+panoFoto()+yukle('kurulumYeri','Kurulum yapılacak alan','foto','Park yerini ve cihazın takılacağı duvarı gösterin.')+mesafeSor()+alan('ek','İhtiyacınız ve beklentileriniz','Örn. Evimin önündeki park yerinde gece şarj etmek istiyorum.'),
    kontrol:()=>tumDosyalar().length||v.model?.trim()||(v.ek||'').trim().length>=10?'':'Bir fotoğraf ekleyin veya ihtiyacınızı kısaca yazın.'}];
  if(!v.basla)return [ilk];
  v.salt||=ONER;
  return [ilk,
   {baslik:'Hizmet ve şarj cihazınız',html:()=>secim('hizmet','Hangi hizmeti istiyorsunuz?',['Yalnız hazır montajlı pano','Pano ve kablo malzemesi','Pano ve yerinde montaj','Şarj cihazı dahil komple kurulum','Keşif','Henüz karar vermedim'],{genis:true})+secim('guc','Şarj gücü',evGuc,{ipucu:'Cihazın etiketinde veya ürün sayfasında kW olarak yazar.'})+(v.guc==='Diğer'?giris('gucNot','Şarj gücü',{birim:'kW',mod:'decimal',max:6}):'')+
     secim('cihazMarka','Şarj cihazının markası',[...evMarka,'Diğer','Henüz satın almadım'])+(v.cihazMarka==='Diğer'?giris('cihazMarkaNot','Marka'):'')+
     satir(giris('adet','Kaç araç şarj edilecek?',{mod:'numeric',max:3,ornek:'1'}),K.sayi(v.adet)>1?giris('ayni','Aynı anda kaç araç?',{mod:'numeric',max:3,ornek:'Hepsi'}):'')+'<p class="pn-note ev-toplam" role="status">'+evToplamHtml(v)+'</p>'+
     (v.cihazMarka&&v.cihazMarka!=='Henüz satın almadım'?giris('model','Cihazın modeli (biliniyorsa)')+yukle('cihaz','Cihaz etiketi veya teknik doküman','belge','Varsa ekleyin.'):''),
    kontrol:()=>!v.hizmet?'İstediğiniz hizmeti seçin.':!v.guc?'Şarj gücünü seçin. Emin değilseniz “Bilmiyorum” seçebilirsiniz.':v.guc==='Diğer'&&!(K.sayi(v.gucNot)>0)?'Şarj gücünü kW olarak yazın.':evAdetHata(v)},
   {baslik:'Kurulum yeri ve elektrik',html:()=>secim('yer','Nerede kullanılacak?',['Müstakil ev veya villa','Apartman','Site','Kapalı otopark','Açık otopark','Fabrika','İş yeri','Diğer'])+(v.yer==='Diğer'?giris('yerNot','Kullanım yerini yazın'):'')+
     secim('besleme','Elektrik nereden alınacak?',['Dairemin sayacından','Mevcut elektrik panosundan','Apartman veya site ortak hattından','Ayrı elektrik aboneliğinden','Yeni bir besleme hattı çekilecek','Bilmiyorum, siz değerlendirin'])+
     secim('altyapi','Elektrik altyapınız',['Monofaze 230 V','Trifaze 400 V',BILMIYORUM],{ipucu:'Panonuzdaki ana sigorta tek veya iki kutupluysa genellikle monofaze, üç veya dört kutupluysa trifazedir.'})+
     evUyari(v)+
     mesafeSor()+panoFoto(),kontrol:()=>v.yer?v.besleme?'':'Elektriğin nereden alınacağını seçin.':'Kullanım yerini seçin.'},
   {baslik:'Pano ve malzeme',html:()=>secim('ortam','Pano nerede duracak?',['İç ortam','Kapalı fakat nemli ortam','Dış ortam, üstü kapalı','Doğrudan yağmur alan yer'])+
     secim('govde','Gövde',[['Plastik','Hafif, paslanmaz.'],['Metal','Darbeye karşı daha dayanıklı.'],[ONER]])+
     secim('montaj','Montaj',['Sıva üstü','Sıva altı','Ayaklı',BILMIYORUM],{ipucu:'Sıva üstü pano duvara vidalanır, sıva altı pano duvarın içine gömülür, ayaklı pano zemine sabitlenir.'})+
     secim('kapak','Kapak',['Şeffaf','Opak','Tercihim yok'])+secim('kilit','Kilit',['Kilitli olsun','Gerek yok'])+not('Pano ölçüsünü ve IP koruma sınıfını, kullanılacak malzemeye ve montaj yerine göre biz belirleriz.')+
     secim('salt','Şalt malzemesinde hangi markayı kullanalım?',[ONER,...saltMarka,'Diğer'],{ipucu:'Şalt malzemesi, panodaki sigorta ve kaçak akım koruma gibi cihazlardır.'})+(v.salt==='Diğer'?giris('saltNot','Marka'):'')+
     '<details class="pn-ek"'+(v.sayac||v.dyy||v.parafudr||v.gerilim||v.ek?' open':'')+'><summary>İsteğe bağlı ekler: sayaç, yük yönetimi, gerilim koruması</summary>'+
     secim('sayac','Enerji sayacı',['İstiyorum','Uzaktan okunabilir olsun','Mevcut sayacımı kullanacağım','İhtiyacım yok',BILMIYORUM],{ipucu:'Aracın harcadığı elektriği ayrı gösterir. Dağıtım şirketinin fatura sayacının yerine geçmez.'})+
     secim('dyy','Dinamik yük yönetimi',['İstiyorum','Bilgi almak istiyorum','Cihazımda var',BILMIYORUM],{ipucu:'Evde ocak, klima gibi cihazlar çalışırken şarj gücünü kendiliğinden düşürür, ana sigortanın atmasını önlemeye yardım eder.'})+
     secim('parafudr','Parafudr (aşırı gerilim koruması)',['İstiyorum','Mevcut tesisatta var','Siz değerlendirin'],{ipucu:'Yıldırım ve şebeke kaynaklı ani gerilim darbelerine karşı kullanılır.'})+(v.parafudr==='Mevcut tesisatta var'?not('Mevcut parafudrun şarj hattını da koruyup korumadığını teklif aşamasında kontrol ederiz.'):'')+
     secim('gerilim','Gerilim koruma rölesi ve kontaktör',['İstiyorum','Mevcut tesisatta var','Siz değerlendirin'],{ipucu:'Şebeke gerilimi sınırın dışına çıkınca şarjı keser, düzelince yeniden verir. Parafudr ani darbelere, bu röle uzun süren yüksek veya düşük gerilime karşıdır.'})+
     not('Otomatik sigorta ve kaçak akım koruması her panoda bulunur. Tipini ve değerlerini cihazın kılavuzuna, kabloya ve tesisata göre biz belirleriz.')+alan('ek','Belirli bir malzeme tercihiniz varsa yazın','İsteğe bağlı. Ürün kodu da yazabilirsiniz.')+'</details>',kontrol:()=>!v.ortam?'Panonun duracağı yeri seçin.':v.salt?v.salt==='Diğer'&&!v.saltNot?.trim()?'Marka adını yazın.':'':'Bir marka veya “Siz tavsiye edin” seçin.'}
  ]
 }
 const evHizli=()=>kind===5&&V().basla===evBasla[0][0];
 // [ad, değer, düzenleneceği adım]
 function evSatirlari(){
  const v=V(),y=x=>x||'Belirtilmedi';
  const t=evToplam(v);
  return [['Hizmet',y(v.hizmet),1],['Şarj gücü',y(evGucYaz(v)||v.guc),1],['Şarj cihazı',y([v.cihazMarka==='Diğer'?v.cihazMarkaNot:v.cihazMarka,v.model].filter(Boolean).join(' ')),1],K.sayi(v.adet)>1&&['Araç sayısı',v.adet+(v.ayni?', aynı anda '+v.ayni:''),1],t&&['Aynı anda toplam güç',t.yazi,1],['Kullanım yeri',y(v.yer==='Diğer'?v.yerNot||v.yer:v.yer),2],['Besleme',y(v.besleme),2],['Elektrik altyapısı',y(v.altyapi),2],['Kablo mesafesi',y(evMesafe(v)||v.mesafe),2],['Pano yeri',y(v.ortam),3],['Gövde',y(v.govde),3],['Montaj',y(v.montaj),3],['Kapak',y(v.kapak),3],['Kilit',y(v.kilit),3],['Şalt markası',y(evSalt(v)),3],['Enerji sayacı',y(v.sayac),3],['Dinamik yük yönetimi',y(v.dyy),3],['Parafudr',y(v.parafudr),3],['Gerilim koruma',y(v.gerilim),3],['Sigorta ve kaçak akım','Değerleri biz belirleriz',null]].filter(Boolean)
 }
 const evTablo=duzenle=>'<dl class="pn-table">'+evSatirlari().map(([a,b,n])=>'<div><dt>'+a+'</dt><dd>'+esc(b)+(duzenle&&n!=null?' <button type="button" class="pn-link" data-is="duzenle" data-i="'+n+'" aria-label="'+a+' bilgisini düzenle">Düzenle</button>':'')+'</dd></div>').join('')+'</dl>';
 // Temsili önizleme. Akım değeri ve bağlantı göstermez.
 function evCizim(){
  const v=V(),uc=evFaz(v)==='Trifaze',m=22,x0=58,marka=v.salt&&v.salt!==ONER?String(evSalt(v)).slice(0,18):'',metal=v.govde==='Metal',ayak=v.montaj==='Ayaklı',kilit=v.kilit==='Kilitli olsun',seffaf=v.kapak==='Şeffaf',opak=v.kapak==='Opak'||kilit&&!seffaf;
  const kutup=(x,y,n,renk)=>Array.from({length:n},(_,i)=>'<rect x="'+(x+i*m+1)+'" y="'+y+'" width="'+(m-2)+'" height="78" rx="1.5" fill="#f0f1ee" stroke="#a9aeaa" stroke-width=".7"/><circle cx="'+(x+i*m+m/2)+'" cy="'+(y+8)+'" r="3.2" fill="#7c827e"/><circle cx="'+(x+i*m+m/2)+'" cy="'+(y+70)+'" r="3.2" fill="#7c827e"/>'+(renk?'<rect x="'+(x+i*m+6)+'" y="'+(y+31)+'" width="'+(m-12)+'" height="17" rx="1.5" fill="'+renk+'"/>':'')).join('');
  const etiket=(x,y,n)=>marka?'<text x="'+(x+n*m/2)+'" y="'+(y+22)+'" text-anchor="middle" font-size="'+Math.min(6.6,n*m/marka.length*1.55).toFixed(1)+'" fill="#3b423e">'+esc(marka)+'</text>':'';
  const parca=(ad,gorev,ic,soluk)=>'<g tabindex="0" role="img" aria-label="'+ad+'. '+gorev+'" data-parca="'+ad+'|'+gorev+'"'+(soluk?' opacity=".45"':'')+'>'+ic+'</g>';
  const bosluk=(x,y,n)=>n>0?parca('Boş yer','İleride eklenecek cihazlar için ayrılan alan.','<rect x="'+(x+1)+'" y="'+(y+17)+'" width="'+(n*m-2)+'" height="44" rx="1.5" fill="#d3d7d3" stroke="#a9aeaa" stroke-width=".7"/>'+Array.from({length:n-1},(_,i)=>'<path d="M'+(x+(i+1)*m)+' '+(y+20)+'v38" stroke="#b4b9b5" stroke-width=".7"/>').join('')):'';
  const p=uc?4:2,y1=118,y2=242;let x=x0,ust='',alt='';
  ust+=parca('Kaçak akım koruma cihazı','Kaçak akım oluştuğunda devreyi keser. Tipi şarj cihazına göre belirlenir.',kutup(x,y1,p,'')+'<rect x="'+(x+p*m-20)+'" y="'+(y1+29)+'" width="12" height="21" rx="1.5" fill="#2b4f8f"/><rect x="'+(x+7)+'" y="'+(y1+33)+'" width="9" height="11" rx="1" fill="#e0b63c"/>'+etiket(x,y1,p));x+=p*m;
  const pm=v.parafudr==='Mevcut tesisatta var';
  ust+=parca('Parafudr',pm?'Mevcut tesisatınızda var. Şarj hattını da koruyup korumadığı kontrol edilir.':'Ani gerilim darbelerine karşı korur.',kutup(x,y1,p,'#c0563b')+(pm?'':etiket(x,y1,p)),v.parafudr!=='İstiyorum');x+=p*m;
  const role=v.gerilim==='İstiyorum';
  if(role){ust+=parca('Gerilim koruma rölesi','Gerilim sınırın dışına çıkınca kontaktörü açtırır.',kutup(x,y1,2,'')+'<rect x="'+(x+7)+'" y="'+(y1+30)+'" width="'+(2*m-14)+'" height="18" rx="1.5" fill="#23301f"/><text x="'+(x+m)+'" y="'+(y1+43)+'" text-anchor="middle" font-size="11" fill="#c9e2b4">V</text>');x+=2*m}
  ust+=bosluk(x,y1,12-(x-x0)/m);x=x0;
  alt+=parca('Otomatik sigorta','Aşırı akımda ve kısa devrede hattı keser. Akım değeri kabloya ve cihaza göre belirlenir.',kutup(x,y2,p,'#20262b')+'<rect x="'+(x+6)+'" y="'+(y2+38)+'" width="'+(p*m-12)+'" height="5" fill="#20262b"/>'+etiket(x,y2,p));x+=p*m;
  if(/^İstiyorum|^Uzaktan/.test(v.sayac||'')){alt+=parca('Enerji sayacı','Aracın harcadığı elektriği gösterir.','<rect x="'+(x+1)+'" y="'+y2+'" width="'+(4*m-2)+'" height="78" rx="2" fill="#f0f1ee" stroke="#a9aeaa" stroke-width=".7"/><rect x="'+(x+10)+'" y="'+(y2+20)+'" width="'+(4*m-20)+'" height="24" rx="1.5" fill="#b9c9b0"/><text x="'+(x+2*m)+'" y="'+(y2+37)+'" text-anchor="middle" font-size="13" fill="#23301f">kWh</text>'+(/^Uzaktan/.test(v.sayac)?'<path d="M'+(x+2*m-9)+' '+(y2+58)+'q9-9 18 0M'+(x+2*m-5)+' '+(y2+62)+'q5-5 10 0" fill="none" stroke="#3b423e" stroke-width="1.4"/>':''));x+=4*m}
  if(role){alt+=parca('Kontaktör','Gerilim koruma rölesinden aldığı komutla şarj hattını keser.',kutup(x,y2,p,'#8b8f91')+etiket(x,y2,p));x+=p*m}
  alt+=bosluk(x,y2,12-(x-x0)/m);
  const ray=y=>'<rect x="46" y="'+(y+28)+'" width="288" height="22" fill="#b8bebb"/><path d="M46 '+(y+33)+'h288M46 '+(y+45)+'h288" stroke="#8e9591"/>';
  const n=uc?5:3,renk=uc?['#6f4a2f','#23272a','#8b8f91','#3e74b5','#6fa03c']:['#6f4a2f','#3e74b5','#6fa03c'];
  const klemens=parca('Klemensler','Gelen ve giden kabloların bağlandığı uçlar.',Array.from({length:n*2},(_,i)=>'<rect x="'+(62+i*17)+'" y="362" width="15" height="42" rx="1.5" fill="'+renk[i%n]+'"/><circle cx="'+(69.5+i*17)+'" cy="371" r="3" fill="#ffffff80"/><circle cx="'+(69.5+i*17)+'" cy="395" r="3" fill="#ffffff80"/>').join(''));
  const kasa=metal?'#aeb5b3':'#e4e6e1';
  return '<svg viewBox="0 0 '+(opak?500:380)+' 510" role="group" aria-label="Temsili pano görünümü">'+(ayak?'<path d="M70 456v48M310 456v48M52 504h36M292 504h36" stroke="#8e9591" stroke-width="9"/>':'')+
   '<rect x="24" y="52" width="332" height="406" rx="'+(metal?4:14)+'" fill="'+kasa+'"/><rect x="38" y="66" width="304" height="378" rx="'+(metal?2:8)+'" fill="#f7f8f5" stroke="#9ba19d"/>'+
   (/^Dış|yağmur/.test(v.ortam||'')?'<path d="M14 52 26 34H354L366 52Z" fill="'+kasa+'" stroke="#8e9591"/>':'')+
   ray(y1)+ray(y2)+ust+alt+klemens+
   (seffaf?'<rect x="38" y="66" width="304" height="378" rx="8" fill="#a9c3cf" opacity=".2" pointer-events="none"/><path d="M60 440 200 70M90 440 230 70" stroke="#fff" stroke-width="9" opacity=".22" pointer-events="none"/>'+(kilit?'<circle cx="330" cy="255" r="8" fill="#c9a06a"/><path d="M330 251v8" stroke="#2a2a2a" stroke-width="2.4"/>':''):'')+
   (opak?'<path d="M356 '+(52)+'L484 78V432L356 458Z" fill="'+kasa+'" stroke="#8e9591"/><path d="M366 68 472 90V420L366 442Z" fill="none" stroke="#8e9591" opacity=".7"/>'+(kilit?'<circle cx="462" cy="255" r="8" fill="#c9a06a"/><path d="M462 251v8" stroke="#2a2a2a" stroke-width="2.4"/>':'<rect x="457" y="238" width="6" height="34" rx="3" fill="#59605c"/>'):'')+'</svg><p class="pn-part" aria-live="polite">Bir parçanın üzerine gelin veya dokunun.</p><small>Temsili pano görünümüdür. Nihai yerleşim teknik değerlendirmeden sonra belirlenir.</small>'
 }
 function evGovde(v,s,b){
  if(v.basla===evBasla[1][0]){
   s.push('Elektrikli araç şarj cihazım için uygun panoyu ve kurulumu sizin planlamanızı istiyorum.');
   if(v.model)b.push('Şarj cihazı: '+v.model);if(evMesafe(v))b.push('Yaklaşık kablo mesafesi: '+evMesafe(v));if(v.ek?.trim())s.push(v.ek.trim());s.push('Fiyat teklifinizi rica ediyorum.');return
  }
  const yer={'Müstakil ev veya villa':'Evimde','Apartman':'Apartmanımızda','Site':'Sitemizde','Kapalı otopark':'Kapalı otoparkta','Açık otopark':'Açık otoparkta','Fabrika':'Fabrikamızda','İş yeri':'İş yerimde'}[v.yer],oz=[evGucYaz(v),evFaz(v).toLocaleLowerCase('tr')].filter(Boolean).join(' ');
  const cog=K.sayi(v.adet)>1;
  s.push([yer?yer+' kullanacağım':'Kullanacağım',oz,'elektrikli araç şarj '+(cog?'cihazlarım':'cihazım')+' için koruma panosu hazırlamanızı istiyorum.'].filter(Boolean).join(' '));
  if(evUyumsuz(v))s.push('DİKKAT, faz uyumsuzluğu: '+evGucYaz(v)+' şarj cihazı trifaze besleme ister, mevcut altyapım monofaze. Trifazeye geçişin veya daha düşük güçlü monofaze cihazın değerlendirilmesini rica ediyorum.');
  const bes={'Dairemin sayacından':'Elektrik dairemin sayacından alınacak.','Mevcut elektrik panosundan':'Elektrik mevcut panomdan alınacak.','Apartman veya site ortak hattından':'Elektrik ortak kullanım hattından alınacak.','Ayrı elektrik aboneliğinden':'Elektrik ayrı bir abonelikten alınacak.','Yeni bir besleme hattı çekilecek':'Yeni bir besleme hattı çekilecek.'}[v.besleme]||'Beslemenin nereden yapılacağını sizin değerlendirmenizi istiyorum.';
  s.push(bes+(evMesafe(v)?' Yaklaşık kablo mesafesi '+evMesafe(v)+'.':''));
  const k=[{'İç ortam':'iç ortama uygun','Kapalı fakat nemli ortam':'nemli ortama uygun','Dış ortam, üstü kapalı':'dış ortama uygun','Doğrudan yağmur alan yer':'yağmur alan dış ortama uygun'}[v.ortam],{Plastik:'plastik gövdeli',Metal:'metal gövdeli'}[v.govde],{'Sıva üstü':'sıva üstü','Sıva altı':'sıva altı','Ayaklı':'ayaklı'}[v.montaj],{'Şeffaf':'şeffaf kapaklı','Opak':'opak kapaklı'}[v.kapak],v.kilit==='Kilitli olsun'&&'kilitli'].filter(Boolean);
  if(k.length){const c=ve(k);s.push(c[0].toLocaleUpperCase('tr')+c.slice(1)+' bir pano istiyorum. '+(v.salt===ONER?'Şalt markasını sizin önermenizi rica ediyorum.':'Şalt malzemesinde '+evSalt(v)+' kullanılmasını istiyorum.'))}
  const e=[{'İstiyorum':'Tüketimi takip etmek için enerji sayacı istiyorum.','Uzaktan okunabilir olsun':'Uzaktan okunabilen bir enerji sayacı istiyorum.','Mevcut sayacımı kullanacağım':'Mevcut sayacımı kullanacağım.'}[v.sayac],{'İstiyorum':'Dinamik yük yönetimi istiyorum.','Bilgi almak istiyorum':'Dinamik yük yönetimi hakkında bilgi almak istiyorum.'}[v.dyy],{'İstiyorum':'Panoda parafudr bulunmasını istiyorum.','Mevcut tesisatta var':'Mevcut tesisatımda parafudr var.'}[v.parafudr],{'İstiyorum':'Panoda gerilim koruma rölesi ve kontaktör istiyorum.','Mevcut tesisatta var':'Mevcut tesisatımda gerilim koruma rölesi var.'}[v.gerilim]].filter(Boolean);
  if(e.length)s.push(e.join(' '));if(v.ek?.trim())s.push(v.ek.trim());
  const cihaz=[v.cihazMarka==='Diğer'?v.cihazMarkaNot:v.cihazMarka,v.model].filter(Boolean).join(' ');
  if(cihaz)b.push('Şarj cihazı: '+(v.cihazMarka==='Henüz satın almadım'?'henüz satın alınmadı':cihaz));if(cog)b.push('Araç sayısı: '+v.adet+(v.ayni?', aynı anda '+v.ayni:''));if(evToplam(v))b.push('Aynı anda toplam güç: '+evToplam(v).hesap);if(biliniyor(v.altyapi))b.push('Mevcut altyapı: '+v.altyapi);if(v.dyy==='Cihazımda var')b.push('Dinamik yük yönetimi: cihazda var');if(v.yer==='Diğer'&&v.yerNot)b.push('Kullanım yeri: '+v.yerNot);
  s.push({'Yalnız hazır montajlı pano':'Yalnız hazır montajlı pano için fiyat teklifi rica ediyorum.','Pano ve kablo malzemesi':'Pano ve kablo malzemesi için fiyat teklifi rica ediyorum.','Pano ve yerinde montaj':'Pano imalatı ve yerinde montaj için fiyat teklifi rica ediyorum.','Şarj cihazı dahil komple kurulum':'Şarj cihazı dahil komple kurulum için fiyat teklifi rica ediyorum.','Keşif':'Kurulum için keşif yapmanızı rica ediyorum.'}[v.hizmet]||'Seçenekler ve fiyatlar hakkında bilgi rica ediyorum.')
 }
 function yazdir(){
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);
  const d=f.contentDocument;d.open();d.write('<!doctype html><html lang="tr"><title>Araç şarj panosu '+talepNo()+'</title><style>body{font:12pt/1.5 Inter,Arial,sans-serif;color:#111;margin:0}h1{font-size:20pt;margin:0}small{color:#555}dl{margin:18pt 0}dl div{display:flex;justify-content:space-between;gap:20pt;border-top:1px solid #ccc;padding:5pt 0}dt{color:#555}dd{margin:0;text-align:right}pre{white-space:pre-wrap;font:inherit;border-top:1px solid #ccc;padding-top:12pt}</style><h1>Araç şarj panosu talebi</h1><small>Bircan Elektrik Mühendislik · 0534 014 09 49 · '+talepNo()+' · '+new Date().toLocaleDateString('tr-TR')+'</small>'+(evHizli()?evUyari(V())+evTablo(false):'')+'<pre>'+esc(metin())+'</pre><small>Fiyat teklifi talebidir. Malzeme ve değerler teknik değerlendirmeden sonra kesinleşir.</small></html>');d.close();
  f.contentWindow.onafterprint=()=>setTimeout(()=>f.remove(),500);f.contentWindow.focus();f.contentWindow.print()
 }
 // ---- adımlar ----
 const turAdimlari=()=>[()=>[
   {baslik:'Tesisinizi tanıyalım',html:()=>secim('amac','Tesisin kullanım amacı',['Fabrika','Atölye','Apartman veya site','Otel','Okul veya hastane','Mağaza veya ofis','Tarımsal tesis','Diğer'])+(oku('amac')==='Diğer'?giris('amacNot','Tesisi kısaca yazın'):'')+satir(giris('kurulu','Kurulu güç (biliniyorsa)',{birim:'kW',mod:'decimal',max:10,ipucu:'Tesisteki bütün cihazların toplam gücü. Projede veya elektrik faturanızda yazar.'}),giris('salter','Ana şalter akımı (biliniyorsa)',{birim:'A',mod:'decimal',max:8,ipucu:'Mevcut ana şalterin üzerinde yazan amper değeri, örneğin 250 A.'})),kontrol:()=>''},
   {baslik:'Proje ve belgeler',html:()=>yukle('proje','Elektrik projesi','belge','PDF, DWG, JPG veya PNG')+yukle('tekhat','Tek hat şeması','belge')+yukle('pano','Mevcut pano fotoğrafları','foto')+alan('ek','Özel talepler ve açıklamalar','Örn. Yeni üretim hattı için iki yedek çıkış istiyoruz. Pano genişliği en fazla 120 cm olabilir.'),
    kontrol:()=>tumDosyalar().length||(oku('ek')).trim()||oku('amac')?'':'Bir belge ekleyin veya ihtiyacınızı kısaca yazın.'}],
  taliAdimlari,()=>motorAdimlari(false),kompAdimlari,()=>motorAdimlari(true),evAdimlari][kind]();
 const secilmedi=()=>kind===3&&!V().yol||kind===5&&!V().basla;
 function adimlar(){
  const l=turAdimlari();if(secilmedi())return l;
  return [...l,{baslik:'Size nasıl ulaşalım?',html:()=>giris('kisi.ad','Ad soyad',{oto:'name',zorunlu:true})+satir(giris('kisi.tel','Telefon',{tip:'tel',mod:'tel',oto:'tel',max:30,zorunlu:true}),giris('kisi.sehir',kind===0?'Teslimat yapılacak şehir':'Şehir ve ilçe',{oto:'address-level2',zorunlu:true}))+giris('kisi.eposta','E-posta',{tip:'email',mod:'email',oto:'email',max:150})+not('Bilgileriniz yalnız bu talebi yanıtlamak için kullanılır. <a href="/gizlilik/">Gizlilik ve KVKK metni</a>'),
    kontrol:()=>!kisi.ad?.trim()?'Adınızı yazın.':!/^[0-9+()\-.\s]+$/.test(kisi.tel||'')||kisi.tel.replace(/\D/g,'').length<10?'Geçerli bir telefon numarası yazın.':!kisi.sehir?.trim()?'Şehri yazın.':kisi.eposta&&!/^\S+@\S+\.\S+$/.test(kisi.eposta)?'E-posta adresini kontrol edin.':''},
   {baslik:'Talebinizi kontrol edin',son:true,html:ozetHtml,kontrol:()=>''}]
 }
 // ---- talep metni ----
 const ve=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' ve '+l.at(-1);
 const biliniyor=x=>x&&x!==BILMIYORUM&&x!==DESTEK;
 function govde(){
  const v=V(),s=[],b=[];
  if(kind===0){
   s.push('Tesisim için projeye özel bir ana dağıtım panosu yaptırmak istiyorum.');
   if(v.amac)b.push('Kullanım amacı: '+(v.amac==='Diğer'?v.amacNot||'Diğer':v.amac));
   if(v.kurulu)b.push('Kurulu güç: '+v.kurulu+' kW');if(v.salter)b.push('Ana şalter akımı: '+v.salter+' A');
   if(v.ek?.trim())s.push(v.ek.trim());s.push('Teknik çözüm ve fiyat teklifi rica ediyorum.')
  }
  if(kind===1){
   const yer={'Ev veya daire':'Evimde kullanılmak üzere','Apartman':'Apartmanımızda kullanılmak üzere','Villa':'Villamda kullanılmak üzere','Dükkân veya iş yeri':'İş yerimde kullanılmak üzere','Atölye':'Atölyemde kullanılmak üzere','Fabrika':'Fabrikamızda kullanılmak üzere','Depo':'Depomuzda kullanılmak üzere','Şantiye':'Şantiyemizde kullanılmak üzere','Tarımsal tesis':'Tarımsal tesisimde kullanılmak üzere'}[v.yer]||(v.yer==='Diğer'?(v.yerNot?'Kullanım yeri '+v.yerNot+' olmak üzere':''):'Başka bir bina veya bölümü'+(v.yerNot?' ('+v.yerNot+')':'')+' beslemek üzere');
   s.push(((yer?yer+' ':'')+(biliniyor(v.faz)?v.faz.toLocaleLowerCase('tr')+' ':'')+'bir tali dağıtım panosu yaptırmak istiyorum.').replace(/^b/,'B').replace(/^t/,'T').replace(/^m/,'M'));
   const bes={'Mevcut elektrik panosundan beslenecek':'Pano mevcut elektrik panosundan beslenecek.','Ayrı bir elektrik aboneliği olacak':'Pano için ayrı bir elektrik aboneliği olacak.','Mevcut abonelik üzerinden ayrı bir bölüm beslenecek':'Mevcut abonelik üzerinden ayrı bir bölüm beslenecek.','Henüz belli değil':'Beslemenin nasıl sağlanacağı henüz belli değil.'}[v.besleme]||'Besleme konusunda teknik destek istiyorum.';
   const say=sayacGerek(v)?{'Dağıtım şirketinin abonelik sayacı olacak':'Dağıtım şirketinin abonelik sayacı kullanılacak.','Tüketimi takip etmek için özel sayaç olacak':'Tüketimi takip etmek için özel sayaç istiyorum.','Mevcut sayaç kullanılacak':'Mevcut sayaç kullanılacak.','Sayaç olmayacak':'Sayaç olmayacak.'}[v.sayac]||'Sayaç ihtiyacını birlikte belirleyelim.':'';
   s.push([bes,say].filter(Boolean).join(' '));
   const y=(v.yuk||[]).map(x=>{const n=K.sayi(v['n_'+x]),g=v['g_'+x];return (n?n+' adet ':'')+yukler[x][0]+(g?' ('+(n>1?'her biri ':'')+g+' kW)':'')});
   if(y.length)s.push('Panodan '+ve(y)+' beslenecek.');
   if(/^Mevcut/.test(v.besleme||'')){if(v.mesafe)b.push('Mevcut panoya uzaklık: yaklaşık '+v.mesafe+' m');if(v.anaSigorta)b.push('Mevcut ana sigorta: '+v.anaSigorta+' A')}
   if(v.ortam)b.push('Montaj yeri: '+v.ortam);if(biliniyor(v.montaj)&&v.ortam!=='Dış ortam'&&v.yer!=='Şantiye')b.push('Pano tipi: '+v.montaj);
   if(v.ek?.trim())s.push(v.ek.trim());s.push('İhtiyacıma uygun pano için fiyat teklifi rica ediyorum.')
  }
  if(kind===2||kind===4){
   s.push((kind===4?'Pompa sistemim':'Motorum')+' için kumanda panosu yaptırmak istiyorum.');
   if(F('etiket').length)s.push(F('etiket').length>1?F('etiket').length+' motorun etiket fotoğrafını ekliyorum.':'Motorun etiket fotoğrafını ekliyorum.');
   if(elleAcik())(v.elle||[]).forEach((m,i)=>{const l=[m.ad,m.kw&&m.kw+' kW',m.v&&m.v+' V',m.a&&m.a+' A',m.d&&m.d+' d/dk'].filter(Boolean);if(l.length)b.push((i+1)+'. motor: '+l.join(', '))});
   if(v.senaryo?.trim())s.push('Sistemin çalışması: '+v.senaryo.trim());s.push('Uygun pano için fiyat teklifi rica ediyorum.')
  }
  if(kind===5)evGovde(v,s,b);
  if(kind===3){
   const yol=yollar.findIndex(y=>y[0]===v.yol);
   if(yol===0){
    const bedel=v.fat.some(f=>{const r=fatDolu(f)&&fatSonuc(f);return r&&(r.endAsti||r.kapAsti)});
    s.push(bedel?'Elektrik faturamdaki reaktif enerji bedelini önlemek için kompanzasyon çözümü istiyorum.':'Elektrik faturamdaki reaktif tüketimi değerlendirmenizi istiyorum.');
    v.fat.filter(fatDolu).forEach(f=>{const r=fatSonuc(f);b.push((donemYaz(f.donem)||'Fatura')+': aktif '+f.aktif+' kWh'+(f.end!==undefined&&f.end!==''?', endüktif '+f.end+' kVArh (%'+tr(r.endOran,1)+')':'')+(f.kap!==undefined&&f.kap!==''?', kapasitif '+f.kap+' kVArh (%'+tr(r.kapOran,1)+')':'')+(K.sayi(f.endBedel)>0?', endüktif bedel '+f.endBedel+' TL':'')+(K.sayi(f.kapBedel)>0?', kapasitif bedel '+f.kapBedel+' TL':'')+(K.sayi(f.demand)>0?', demand '+f.demand+' kW':'')+(r.q?', ön hesap '+tr(r.q,1)+' kVAr ('+(r.kaynak==='demand'?'demanda göre':'ortalama yüke göre en az')+')':''))});
    if(v.amac)b.push('Kullanım amacı: '+v.amac);if(v.kurulu)b.push('Kurulu güç: '+v.kurulu+' kW');if(v.sozlesme)b.push('Sözleşme gücü: '+v.sozlesme+' kW');if(v.saat)b.push('Günlük çalışma: '+v.saat+' saat');if(v.gunSayisi)b.push('Ayda çalışılan gün: '+v.gunSayisi);if(v.mevcutPano)b.push('Mevcut kompanzasyon panosu: '+v.mevcutPano);
    s.push('Gerekli ölçümü ve uygun çözümü belirleyip teklif vermenizi rica ediyorum.')
   }
   if(yol===1){const g=guc();if(!g.hata){
    const p=tam(g.P)+' kW aktif güce sahip işletmemde mevcut '+tr(g.c1)+' olan Cos φ değerini '+tr(g.c2)+' seviyesine yükseltmek amacıyla, hesaplanan yaklaşık '+tr(g.ek)+' kVAr '+(g.mev?'ek ':'')+'kompanzasyon ihtiyacına uygun ';
    s.push(g.pano?p+tam(g.pano)+' kVAr otomatik kompanzasyon panosu hazırlanmasını istiyorum.':tam(g.P)+' kW aktif güce sahip işletmemde Cos φ değerini '+tr(g.c1)+' seviyesinden '+tr(g.c2)+' seviyesine yükseltmek istiyorum. Hesaba göre mevcut panom yeterli görünüyor, kontrol edilmesini rica ediyorum.');
    if(biliniyor(v.gerilim))b.push('Şebeke: '+v.gerilim);if(biliniyor(v.karakter))b.push('Yük değişimi: '+v.karakter);if((v.harmonik||[]).length)b.push('Harmonik oluşturabilecek cihazlar: '+v.harmonik.join(', '));if(g.mev)b.push('Mevcut kompanzasyon: '+tam(g.mev)+' kVAr'+(v.devrede?' (Cos φ ölçümünde '+(/^Evet/.test(v.devrede)?'çalışıyordu':'devre dışıydı')+')':''))}
    if(v.ek?.trim())s.push(v.ek.trim())
   }
   if(yol===2){
    const q=v.kvar==='Özel değer'?v.kvarOzel+' kVAr':v.kvar,t={'Otomatik kompanzasyon':'otomatik ','Sabit kompanzasyon':'sabit ','Harmonik filtreli kompanzasyon':'harmonik filtreli '}[v.tip]||'';
    s.push(q+' gücünde '+t+'kompanzasyon panosu hazırlanmasını istiyorum.'+(t?'':' Kompanzasyon tipini teknik ekibinizin belirlemesini rica ediyorum.'));
    if(v.kademe&&v.tip!=='Sabit kompanzasyon')b.push('Kademe tercihi: '+v.kademe);if(v.marka)b.push('Marka tercihi: '+v.marka);if(v.ortam)b.push('Montaj yeri: '+v.ortam);if(v.ek?.trim())s.push(v.ek.trim());s.push('Fiyat ve teslim süresi bilgisini rica ediyorum.')
   }
   if(yol===3){s.push('Mevcut kompanzasyon panom yetersiz kalıyor. İncelenip revize edilmesini istiyorum.');if(v.mevcutKvar)b.push('Mevcut pano: '+v.mevcutKvar+' kVAr');if(v.sorun?.trim())s.push(v.sorun.trim());s.push('Revizyon için teklif rica ediyorum.')}
  }
  return [s,b]
 }
 const HARF='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 function talepNo(){
  if(!D().no){const n=new Date(),r=crypto.getRandomValues(new Uint8Array(5));D().no='BE-'+[n.getFullYear()%100,n.getMonth()+1,n.getDate()].map(x=>String(x).padStart(2,'0')).join('')+'-'+[...r].map(x=>HARF[x%HARF.length]).join('');sakla()}
  return D().no
 }
 function talepMetni(){
  const [s,b]=govde(),d=tumDosyalar();
  return ['Merhaba Bircan Elektrik,','',...s.flatMap(x=>[x,'']),...(b.length?[...b.map(x=>'• '+x),'']:[]),[kisi.ad,kisi.tel,kisi.sehir,kisi.eposta].filter(Boolean).map(x=>x.trim()).join(' · '),'Talep no: '+talepNo(),...(d.length?['Ekler ('+d.length+'): '+d.map(x=>x.file.name).join(', ').slice(0,400)]:[])].join('\n')
 }
 // Müşteri hazır metne yalnız satır eklediyse eklenenler yeni metne taşınır; hazır bir satırı değiştirdiyse null döner.
 function metniTasi(eskiOto,metin,yeniOto){
  const eski=eskiOto.split('\n'),ek=[];let i=0;
  for(const s of metin.split('\n')){if(i<eski.length&&s===eski[i])i++;else if(s.trim())ek.push(s)}
  if(i<eski.length)return null;
  if(!ek.length)return yeniOto;
  const y=yeniOto.split('\n'),son=y.findLastIndex(s=>s.startsWith('Talep no: '))-1;
  return [...y.slice(0,son),...ek,'',...y.slice(son)].join('\n').slice(0,3000)
 }
 function ozetHtml(){
  const oto=talepMetni(),d=D(),n=tumDosyalar().length;
  let degisti=false,tasindi=false;
  if(d.metin==null||d.metin===d.oto)d.metin=oto;
  else if(d.oto!==oto){const y=metniTasi(d.oto,d.metin,oto);if(y==null)degisti=true;else{tasindi=true;d.metin=y}}
  if(!degisti)d.oto=oto;sakla();
  const paylas=n&&navigator.canShare?.({files:tumDosyalar().map(x=>x.file)});
  return (evHizli()?evUyari(V())+evTablo(true):'')+'<div class="pn-field"><label for="pn-metin">Talep metni. İsterseniz düzenleyin.</label><textarea id="pn-metin" rows="14" maxlength="3000">'+esc(d.metin)+'</textarea></div>'+
   (degisti?'<p class="pn-read warn">Cevaplarınız değişti, metin eski hâliyle duruyor. <button type="button" class="pn-link" data-is="yenile">Metni yenile</button></p>':tasindi?'<p class="pn-read" role="status">Metin yeni cevaplarınıza göre güncellendi, eklediğiniz satırlar korundu.</p>':'')+
   (turKayip(kind).length?'<p class="pn-read warn">Sayfa yenilendiği için eklediğiniz bazı dosyalar kaldırıldı. Göndermeden önce ilgili adımda yeniden ekleyin.</p>':'')+
   (n?'<div class="pn-check"><b>'+n+' dosya eklediniz</b><p>'+(PANO_API?'Dosyalar talebinizle birlikte gönderilir.':'WhatsApp bağlantısı dosyaları kendiliğinden taşıyamaz. Mesajı gönderdikten sonra dosyaları aynı sohbete ekleyin. Talep numaranız: <strong>'+talepNo()+'</strong>')+'</p>'+(!PANO_API&&paylas?'<button type="button" class="pn-btn" data-is="paylas">Metni dosyalarla birlikte paylaş</button><p>Açılan ekranda WhatsApp’ı ve Bircan Elektrik sohbetini (0534 014 09 49) seçin.</p>':'')+'</div>':'')+
   '<div class="pn-send"><button type="button" class="cta" data-is="gonder">'+turler[kind].gonder+(PANO_API?'':' '+arrow())+'</button></div><details class="pn-diger"><summary>Diğer gönderme seçenekleri</summary><div class="pn-send">'+(PANO_API?'<button type="button" class="pn-btn" data-is="whatsapp">WhatsApp üzerinden ilet</button>'+(paylas?'<button type="button" class="pn-btn" data-is="paylas">Metni dosyalarla birlikte paylaş</button>':''):'')+'<button type="button" class="pn-btn" data-is="posta">E-posta ile ilet</button><button type="button" class="pn-btn" data-is="kopya">Metni kopyala</button>'+(kind===5?'<button type="button" class="pn-btn" data-is="yazdir">Yazdır veya PDF kaydet</button>':'')+'</div>'+(PANO_API&&n?not('WhatsApp ve e-posta seçenekleri dosyalarınızı kendiliğinden taşımaz. Dosyaları sohbete veya e-postaya siz eklersiniz.'):'')+'</details>'+(kind===5?not('Teklif istemeniz satın alma veya ödeme zorunluluğu doğurmaz.'):'')+
   '<p class="pn-status pn-gonderim" role="status">'+(PANO_API?'Talebiniz'+(n?' ve dosyalarınız':'')+' bize kaydedilir, ardından WhatsApp açılır.':'Düğme WhatsApp’ı açar. Mesajı orada siz gönderirsiniz.')+'</p>'
 }
 // ---- çizim ----
 function section(id){
  const l=sayfaTurleri[id];
  return '<section class="plan-area pano" aria-label="Pano talebi"><div class="plan-visual"><img alt=""><div><small>Bircan Elektrik · Atölye</small><h2></h2><p></p></div></div><div class="plan-body">'+
   (l.length>1?'<div class="pn-types" role="group" aria-label="Pano türü">'+l.map(i=>'<button type="button" data-tur="'+i+'">'+turler[i].ad+'</button>').join('')+'</div>':'')+
   '<div class="pn-form"></div><details class="plan-process"><summary>Panoyu nasıl hazırlıyoruz?</summary><ol><li><b>Proje</b> Yük listesinden ve çalışma sırasından güç ve kumanda şemalarını çıkarırız.</li><li><b>İmalat</b> Kabin yerleşimini hazırlar, şalt ve klemensleri monte eder, kabloları şemaya göre numaralandırırız.</li><li><b>Kontrol</b> Bağlantıları ve kumanda senaryolarını denetleriz. Sahadaki montaj ve devreye alma, teklifin kapsamına göre planlanır.</li></ol><p>Yaptığımız iş garantilidir. Garanti belgesi talebinizi, işe başlamadan önce fiyat teklifi aşamasında lütfen bize iletin.</p></details></div></section>'
 }
 function ciz(odak){
  if(!kutu?.isConnected)return;
  const d=D(),l=adimlar();d.adim=Math.max(0,Math.min(d.adim,l.length-1));
  const a=l[d.adim],icerik=a.html(),host=kutu.querySelector('.pn-form'),t=turler[kind],toplam=secilmedi()?0:l.length;
  const img=kutu.querySelector('.plan-visual img'),src='img/'+t.foto+'.webp';
  if(img.getAttribute('src')!==src)img.src=src;
  const cizimli=evHizli()&&d.adim>0,gorsel=kutu.querySelector('.plan-visual');gorsel.classList.toggle('ciz',cizimli);let c=gorsel.querySelector('.pn-draw');if(cizimli){if(!c){c=document.createElement('div');c.className='pn-draw';gorsel.append(c)}c.innerHTML=evCizim()}else c?.remove();
  kutu.querySelector('.plan-visual h2').textContent=t.baslik;kutu.querySelector('.plan-visual p').textContent=t.aciklama;
  kutu.querySelectorAll('.pn-types button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tur===kind)));
  // yeniden çizimde yazılan alan ve seçim odağı korunur
  const ak=document.activeElement,iz=host.contains(ak)&&(ak.dataset.k?'[data-k="'+CSS.escape(ak.dataset.k)+'"]'+(/radio|checkbox/.test(ak.type)?'[value="'+CSS.escape(ak.value)+'"]':''):ak.dataset.is?'[data-is="'+ak.dataset.is+'"]':'');
  host.innerHTML='<div class="pn-progress"><span>Adım '+(d.adim+1)+(toplam?' / '+toplam:'')+'</span>'+(toplam?'<progress max="'+toplam+'" value="'+(d.adim+1)+'" aria-label="İlerleme"></progress>':'')+(d.adim?'<button type="button" class="pn-link" data-is="bastan">Baştan başla</button>':'')+'</div><h3 tabindex="-1">'+a.baslik+'</h3>'+icerik+(icerik.includes('class="pn-upload"')?not('Fotoğraf ve belgelerde ad, adres, abone veya kimlik numarası gibi gerekmeyen bilgileri kapatabilirsiniz. Başka kişilerin bilgilerini eklemeyin.'):'')+(evHizli()&&!a.son&&d.adim?'<button type="button" class="pn-btn pn-sticky" data-is="ozet">Pano özetim</button>':'')+'<p class="pn-err pn-step-err" role="alert"></p><div class="pn-nav">'+(d.adim?'<button type="button" class="pn-btn" data-is="geri">Geri</button>':'')+(a.son?'':'<button type="button" class="cta" data-is="ileri">'+(d.donus?'Özete dön':a.ileri||'Devam')+'</button>')+'</div>';
  sakla();
  if(odak){host.querySelector('h3').focus({preventScroll:true});const y=kutu.querySelector('.plan-body');const top=y.getBoundingClientRect().top;if(top<0||top>innerHeight*.5)y.scrollIntoView({behavior:azalt()?'instant':'smooth'})}
  else if(iz){const y=host.querySelector(iz);y?.focus({preventScroll:true});if(y?.type==='text')y.setSelectionRange(y.value.length,y.value.length)}
 }
 const azalt=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 function choose(i){kind=i;if(D().bitti)sifirla();ciz()}
 function sifirla(){Object.values(dosyalar[kind]).flat().forEach(d=>{if(d.url)URL.revokeObjectURL(d.url)});dosyalar[kind]={};kayip[kind]=[];durum[kind]=bos();sakla()}
 function git(adim){D().bitti=false;D().adim=adim;ciz(true)}
 // ---- dosya ve fatura okuma ----
 function dosyaEkle(slot,tur,secilen,yerine){
  const l=F(slot),hatalar=[],yeni=[];
  for(const f of secilen){
   if(!tipler[tur].includes(uzanti(f.name))){hatalar.push(f.name+': bu dosya türü desteklenmiyor.');continue}
   if(!f.size){hatalar.push(f.name+': dosya boş.');continue}
   if(f.size>EN_BUYUK){hatalar.push(f.name+': en fazla 25 MB olabilir.');continue}
   if(!yerine&&tumDosyalar().length>=12){hatalar.push('En fazla 12 dosya eklenebilir.');break}
   const d={id:'d'+(++sira)+Date.now(),file:f,url:/^(jpe?g|png|webp)$/.test(uzanti(f.name))?URL.createObjectURL(f):''};
   if(yerine){const i=l.findIndex(x=>x.id===yerine);if(i>=0){birak(l[i]);l[i]=d}}else l.push(d);
   kayip[kind]=kayip[kind].filter(x=>x!==slot);yeni.push(d)
  }
  ciz();
  if(hatalar.length){const e=kutu.querySelector('[data-slot="'+slot+'"] .pn-err');if(e)e.textContent=hatalar.join(' ')}
  if(kind===3&&slot==='fatura'&&V().yol===yollar[0][0])yeni.reduce((p,d)=>p.then(()=>faturaOku(d)),Promise.resolve())
 }
 function birak(d){if(d.url)URL.revokeObjectURL(d.url);const v=durum[3].v;if(v.fat)v.fat=v.fat.filter(f=>f.dosya!==d.id)}
 const kok=new URL('vendor/fatura/',document.baseURI).href;
 let ocr;
 function ocrHazir(ilerleme){
  if(!ocr)ocr=(async()=>{
   if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=kok+'tesseract.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(Error('indirilemedi'))};document.head.append(s)});
   return Tesseract.createWorker('tur',1,{workerPath:kok+'worker.min.js',corePath:kok+'tesseract-core-simd-lstm.wasm.js',langPath:kok.replace(/\/$/,''),workerBlobURL:false,logger:m=>ocr?.bildir?.(m)})
  })().catch(e=>{ocr=null;throw e});
  ocr.bildir=ilerleme;return ocr
 }
 async function tuval(kaynakGorsel,w,h){
  const k=Math.min(1,2600/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(kaynakGorsel,0,0,c.width,c.height);
  const p=x.getImageData(0,0,c.width,c.height),d=p.data;let min=255,max=0;
  for(let i=0;i<d.length;i+=4){const g=(d[i]*77+d[i+1]*150+d[i+2]*29)>>8;d[i]=d[i+1]=d[i+2]=g;if(g<min)min=g;if(g>max)max=g}
  const o=255/Math.max(1,max-min);for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=(d[i]-min)*o;
  x.putImageData(p,0,0);return c
 }
 async function metinAl(file,ilerleme){
  if(uzanti(file.name)==='pdf'){
   const pdf=await import(kok+'pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc=kok+'pdf.worker.min.mjs';
   const belge=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;let metin='';
   for(let n=1;n<=Math.min(3,belge.numPages);n++){
    const s=await belge.getPage(n),satirlar=[];
    for(const i of (await s.getTextContent()).items){if(!i.str.trim())continue;const y=i.transform[5];let r=satirlar.find(r=>Math.abs(r.y-y)<3);if(!r)satirlar.push(r={y,p:[]});r.p.push([i.transform[4],i.str])}
    metin+=satirlar.sort((a,b)=>b.y-a.y).map(r=>r.p.sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join(' ')).join('\n')+'\n'
   }
   if(metin.replace(/\s/g,'').length>200)return metin;
   const s=await belge.getPage(1),v=s.getViewport({scale:2.6}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;
   await s.render({canvasContext:c.getContext('2d'),canvas:c,viewport:v}).promise;
   return (await (await ocrHazir(ilerleme)).recognize(await tuval(c,c.width,c.height))).data.text
  }
  const b=await createImageBitmap(file,{imageOrientation:'from-image'});
  return (await (await ocrHazir(ilerleme)).recognize(await tuval(b,b.width,b.height))).data.text
 }
 async function faturaOku(d){
  const v=durum[3].v;okuma++;
  const yazdir=t=>{const s=kind===3&&kutu?.querySelector('.pn-status');if(s)s.textContent=t};
  yazdir(d.file.name+' okunuyor…');
  const f={dosya:d.id};
  try{
   const r=K.oku(await metinAl(d.file,m=>yazdir(m.status==='recognizing text'?d.file.name+' okunuyor… %'+Math.round(m.progress*100):'Okuma aracı hazırlanıyor…')));
   for(const k of ['aktif','end','kap','endBedel','kapBedel','demand'])if(r[k]!=null)f[k]=tam(r[k]);
   if(r.donem)f.donem=r.donem;
   if(r.kurulu&&!v.kurulu)v.kurulu=tam(r.kurulu);
   const var_=['aktif','end','kap'].filter(k=>r[k]!=null).length;
   f.okundu=var_===3;
   f.mesaj=var_===3?'Faturadan okundu. Değerleri faturanızla karşılaştırın'+(r.tutarli?', aktif tüketim endeks farkı ve çarpanla uyumlu.':'.'):var_?'Bazı değerler okunamadı. Boş alanları faturadan tamamlayın.':'Bu faturadan değer okunamadı. Elle girebilir veya boş bırakabilirsiniz, faturayı biz inceleriz.'
  }catch(e){f.okundu=false;f.mesaj='Dosya bu cihazda okunamadı. Değerleri elle girebilir veya boş bırakabilirsiniz, faturayı biz inceleriz.'}
  okuma--;
  if((dosyalar[3].fatura||[]).some(x=>x.id===d.id)){v.fat=(v.fat||[]).filter(x=>x.dosya!==d.id);v.fat.push(f);sakla()}
  if(kind===3)ciz()
 }
 // ---- gönderim ----
 const durumYaz=t=>{const s=kutu.querySelector('.pn-gonderim');if(s)s.innerHTML=t};
 const metin=()=>D().metin.trim();
 function whatsapp(){
  window.bircanContact?.('quote_whatsapp');window.open('https://wa.me/'+TEL+'?text='+encodeURIComponent(metin()),'_blank','noopener');
  durumYaz('WhatsApp yeni sekmede açıldı. Talebiniz, mesajı gönderdiğinizde bize ulaşır.'+(tumDosyalar().length?' Dosyalarınız bu yolla gitmez, aynı sohbete siz ekleyin.':'')+' Açılmadıysa <a href="tel:+905340140949">0534 014 09 49</a>.')
 }
 async function sunucuyaGonder(dugme){
  if(gonderiliyor)return;gonderiliyor=true;dugme.disabled=true;
  const dosya=tumDosyalar(),slotlar=Object.entries(dosyalar[kind]).flatMap(([s,l])=>l.map(d=>[s,d]));
  try{
   durumYaz('Talebiniz kaydediliyor…');
   const [,b]=govde(),g=kind===3&&V().yol===yollar[1][0]?guc():null;
   const r=await fetch(PANO_API+'/talep',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tur:turler[kind].baslik,musteri:kisi,cevaplar:V(),bilgiler:b,hesap:g&&!g.hata?{qc:g.q,ek:g.ek,pano:g.pano}:null,metin:metin(),dosyaSayisi:dosya.length})});
   const k=await r.json().catch(()=>({}));if(!r.ok||!k.no)throw Error(k.hata||'Talep kaydedilemedi.');
   const eksik=[];
   for(const [i,[slot,d]] of slotlar.entries()){
    durumYaz('Dosya '+(i+1)+' / '+slotlar.length+' yükleniyor…');
    const y=await fetch(PANO_API+'/talep/'+k.no+'/dosya/'+i+'?ad='+encodeURIComponent(d.file.name)+'&alan='+slot,{method:'PUT',headers:{'X-Anahtar':k.anahtar},body:d.file}).catch(()=>null);
    if(!y?.ok)eksik.push(d.file.name)
   }
   D().metin=metin().replace(/Talep no: \S+/,'Talep no: '+k.no);D().oto=D().metin;D().no=k.no;kutu.querySelector('#pn-metin').value=D().metin;
   durumYaz('Talebiniz kaydedildi. Talep no: <strong>'+esc(k.no)+'</strong>'+(eksik.length?'. Şu dosyalar yüklenemedi: '+esc(eksik.join(', '))+'. WhatsApp sohbetine ekleyebilirsiniz.':'.')+' WhatsApp açılıyor. Açılmadıysa <a href="https://wa.me/'+TEL+'?text='+encodeURIComponent(metin())+'" target="_blank" rel="noopener">buradan açın</a>.');dugme.textContent='Kaydedildi';D().bitti=true;sakla();const y=kutu.querySelector('.pn-nav');if(y)y.innerHTML='<button type="button" class="pn-btn" data-is="yeni">Yeni talep oluştur</button>';setTimeout(whatsappaGec,900)
  }catch(e){dugme.disabled=false;durumYaz('Talep kaydedilemedi. Bilgileriniz duruyor. Yeniden deneyin veya WhatsApp’tan iletin.')}
  gonderiliyor=false
 }
 // Kayıttan sonra WhatsApp'a geçiş. Telefonda aynı sekmeden uygulama açılır; bilgisayarda yeni sekme engellenirse aynı sekme kullanılır.
 function whatsappaGec(){
  const u='https://wa.me/'+TEL+'?text='+encodeURIComponent(metin());window.bircanContact?.('quote_whatsapp');
  if(matchMedia('(pointer:coarse)').matches){location.href=u;return}
  const w=window.open(u,'_blank');if(w)w.opener=null;else location.href=u
 }
 let pencere;
 function ozetPenceresi(){
  pencere?.remove();pencere=document.createElement('dialog');pencere.className='pano pn-dialog';pencere.setAttribute('aria-label','Pano özetim');
  pencere.innerHTML='<button type="button" class="pn-btn" data-is="kapat">Kapat</button><div class="pn-draw">'+evCizim()+'</div>'+evTablo(true);
  pencere.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.is==='kapat'||e.target===pencere)pencere.close();else if(b)isler[b.dataset.is](b)};parcaBagla(pencere);
  document.body.append(pencere);pencere.showModal()
 }
 function parcaBagla(k){const g=e=>{const p=e.target.closest?.('[data-parca]');if(!p)return;const [a,t]=p.dataset.parca.split('|');const y=k.querySelector('.pn-part');y.innerHTML='<b>'+a+'</b> '+t};k.addEventListener('pointerover',g);k.addEventListener('focusin',g);k.addEventListener('click',g)}
 const isler={
  ileri(){const l=adimlar(),h=l[D().adim].kontrol();if(h){const e=kutu.querySelector('.pn-step-err');e.textContent=h;e.scrollIntoView({block:'center',behavior:azalt()?'instant':'smooth'});return}const d=D();if(d.donus){d.donus=false;git(adimlar().length-1)}else git(d.adim+1)},
  bastan(b){if(!b.dataset.emin){b.dataset.emin=1;b.textContent='Silmek için yeniden basın';setTimeout(()=>{if(b.isConnected){delete b.dataset.emin;b.textContent='Baştan başla'}},4000);return}sifirla();ciz(true)},
  yeni(){sifirla();ciz(true)},
  geri(){D().donus=false;git(D().adim-1)},
  duzenle(b){pencere?.close();const son=D().adim===adimlar().length-1;D().donus=son;git(+b.dataset.i)},
  yazdir,ozet(){ozetPenceresi()},
  elle(){const v=V();v.elleAcik=!v.elleAcik;if(!v.elle?.length)v.elle=[{}];ciz()},
  motorekle(){V().elle.push({});ciz()},motorsil(b){V().elle.splice(+b.dataset.i,1);ciz()},
  fatekle(){V().fat.push({dosya:null});ciz()},fatsil(b){V().fat.splice(+b.dataset.i,1);ciz()},
  yenile(){D().metin=null;ciz()},
  gonder(b){PANO_API?sunucuyaGonder(b):whatsapp()},whatsapp,
  posta(){window.bircanContact?.('email');location.href='mailto:'+POSTA+'?subject='+encodeURIComponent(turler[kind].baslik+' talebi '+talepNo())+'&body='+encodeURIComponent(metin().replace(/\n/g,'\r\n'));durumYaz('E-posta uygulamanız açılır. Dosyaları e-postaya ekleyip gönderin. Açılmadıysa adresimiz: '+POSTA)},
  async kopya(){try{await navigator.clipboard.writeText(metin());durumYaz('Metin kopyalandı.')}catch(e){kutu.querySelector('#pn-metin').select();durumYaz('Metin seçildi, kopyalayabilirsiniz.')}},
  async paylas(){try{await navigator.share({text:metin(),files:tumDosyalar().map(x=>x.file)});durumYaz('Paylaşım ekranı kapandı. Gönderimi WhatsApp sohbetinizden kontrol edin.')}catch(e){if(e.name!=='AbortError')durumYaz('Dosyalar bu cihazda birlikte paylaşılamadı. WhatsApp düğmesini kullanıp dosyaları sohbete ekleyin.')}}
 };
 // cevabı sonraki soruları değiştiren alanlar
 const yenidenCiz=new Set(['yer','besleme','yuk','ortam','amac','yol','mevcutPano','kvar','tip','basla','guc','cihazMarka','mesafe','altyapi','govde','montaj','kapak','salt','sayac','parafudr','gerilim','kilit']);
 function bind(id){
  kutu=main.querySelector('.plan-area.pano');if(!kutu)return;
  const l=sayfaTurleri[id];if(!l.includes(kind))kind=l[0];if(D().bitti)sifirla();
  const atla=e=>{e.preventDefault();const y=kutu.querySelector('.plan-body');y.scrollIntoView({behavior:azalt()?'instant':'smooth'});kutu.querySelector('.pn-form h3')?.focus({preventScroll:true})};
  const c=main.querySelector('.story .cta');
  if(c){if(id==='A5')c.insertAdjacentHTML('afterend','<button type="button" class="ev-short" data-tur-git>Şarj seçeneklerini incele '+arrow('right')+'</button>');c.textContent=id==='A5'?'Şarj panosu oluştur':'Pano talebi oluştur';delete c.dataset.action;c.dataset.plan=''}
  main.querySelectorAll('[data-plan]').forEach(b=>b.onclick=atla);
  kutu.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.is)isler[b.dataset.is](b);
   else if(b.dataset.tur){if(id==='C')main.querySelectorAll('.switch button')[+b.dataset.tur].click();else choose(+b.dataset.tur)}
   else if(b.dataset.sil){const s=b.closest('[data-slot]').dataset.slot,l=F(s),i=l.findIndex(x=>x.id===b.dataset.sil);if(i>=0){birak(l[i]);l.splice(i,1);kayip[kind]=kayip[kind].filter(x=>x!==s)}ciz()}
   else if(b.classList.contains('pn-tip')){const s=b.nextElementSibling;s.hidden=!s.hidden;b.setAttribute('aria-expanded',String(!s.hidden))}
  };
  kutu.oninput=e=>{
   const x=e.target;
   if(x.id==='pn-metin'){D().metin=x.value;sakla();return}
   if(x.dataset.m){const [i,a]=x.dataset.m.split('.');V().elle[i][a]=x.value;sakla();return}
   if(x.dataset.k&&!/radio|checkbox|file/.test(x.type)){
    const once=K.sayi(V().mevcutKvar)>0;yaz(x.dataset.k,x.value);
    if(x.dataset.k==='mevcutKvar'&&once!==(K.sayi(x.value)>0)&&V().yol===yollar[1][0])ciz();
    if(x.dataset.k==='adet'&&kind===5&&(K.sayi(x.value)>1)!==!!kutu.querySelector('[data-k=ayni]'))ciz();
    if(kind===5&&/^(adet|ayni|gucNot)$/.test(x.dataset.k)){const t=kutu.querySelector('.ev-toplam');if(t)t.innerHTML=evToplamHtml(V())}
    if(x.dataset.k==='saltNot'){const c=kutu.querySelector('.pn-draw');if(c)c.innerHTML=evCizim()}
   }
  };
  kutu.onchange=e=>{
   const x=e.target;
   if(x.type==='file'){const u=x.closest('[data-slot]'),s=[...x.files];x.value='';if(s.length)dosyaEkle(u.dataset.slot,u.dataset.tur,s,x.dataset.degistir);return}
   if(!x.dataset.k)return;const k=x.dataset.k;
   if(x.type==='radio'){yaz(k,x.value);if(k==='yol'||k==='basla'){D().metin=null;D().oto='';D().no=''}if(k==='besleme'&&/^Mevcut/.test(x.value)&&/^Dağıtım/.test(V().sayac||''))V().sayac=''}
   else if(x.type==='checkbox'){
    let l=[...(oku(k)||[])];l=x.checked?[...l,x.value]:l.filter(y=>y!==x.value);
    if(k==='harmonik'&&x.checked){l=/^Yok|^Bilmiyorum/.test(x.value)?[x.value]:l.filter(y=>!/^Yok|^Bilmiyorum/.test(y))}
    yaz(k,l);if(k==='harmonik')ciz()
   }
   if(yenidenCiz.has(k))ciz()
  };
  parcaBagla(kutu.querySelector('.plan-visual'));
  // telefon ve bilgisayarda sürükle bırak
  kutu.ondragover=e=>{if(e.target.closest('[data-slot]'))e.preventDefault()};
  kutu.ondrop=e=>{const u=e.target.closest('[data-slot]');if(!u||!e.dataTransfer.files.length)return;e.preventDefault();dosyaEkle(u.dataset.slot,u.dataset.tur,[...e.dataTransfer.files])};
  ciz()
 }
 // Genel teklif paneli açılırsa doldurulan pano bilgisi oraya da taşınır
 function summary(){
  if(!main.querySelector('.plan-area.pano')||!Object.values(V()).some(x=>Array.isArray(x)?x.some(y=>typeof y==='string'||Object.values(y).some(Boolean)):x)||secilmedi())return '';
  try{const [s,b]=govde();return turler[kind].baslik+'\n'+[...s,...b.map(x=>'• '+x)].join('\n').slice(0,1500)}catch(e){return turler[kind].baslik}
 }
 // Şarj gücü karşılaştırmasında seçilen değer forma taşınır
 function sarjGucu(g){const d=durum[5];d.v.guc=g;sakla();if(kind===5&&kutu?.isConnected)ciz()}
 if(PANO_API)fetch(PANO_API+'/ayar').then(r=>r.ok?r.json():null).then(a=>{if(a?.evMarka?.length)evMarka=a.evMarka;if(a?.saltMarka?.length)saltMarka=a.saltMarka;if(kind===5)ciz()}).catch(()=>{});
 return {section,bind,choose,summary,sarjGucu}
})();
