
/* ── KATSAYILAR ── */
var MLZ = {
  watt_priz:300, watt_lamba:100, mustakil_esik:3200,
  kablo_priz:8.70, kablo_lamba_faz:6.05, kablo_lamba_notr:2.84, kablo_mustakil:16.25,
  aydinlatma_linye:3.26, notr_orani:0.586, toprak_orani:0.722,
  kolon_min:4, ic_kolon:10, kat_h:3.5, kolon_ek:5,
  max_priz_hat:6, max_lamba_hat:8,
  boru_k:1.2, buat_oda:1, emniyet:1.15,
  ortak_lamba_kat:2, ortak_giris:2,
  /* Asansör beslemesi alt sınırı 6mm²'de KALIR (motor kalkış akımı ve
     yangına dayanıklı hattın mekanik dayanımı için); daire kolonu ve
     harici pano 4mm²'ye iner. */
  asansor_kw_kat:1.35, asansor_min_kesit:6,
  /* ── ORTAK MAHAL / BODRUM / ŞARJ PANOSU (Eylül 2026) ──
     Bu yükler önceden bina eş zamanlı gücüne HİÇ girmiyordu: ortak alan
     yalnızca aydınlatma malzemesi olarak listeleniyordu, TK şarj panosu
     ise hiç yoktu. Eş zamanlı gücün (dolayısıyla ana besleme kablosunun
     ve TMŞ'nin) düşük çıkmasının kök nedeni buydu. Daire tarafındaki
     formüller DEĞİŞMEDİ — bu yükler daire eş zamanlılık tablosunun
     (MLZ_ESZ) DIŞINDA, kendi katsayılarıyla toplama eklenir. */
  ortak_esz:1.00,            // ortak mahal yükü tam alınır (aydınlatma + hidrofor aynı anda çalışabilir)
  asansor_esz:1.00,          // asansör motoru tam güçle alınır
  /* Pano giriş şalteri (daire kolonu, ortak mahal, tali pano, harici pano,
     asansör) hesaplanan akımdan bağımsız olarak sahada 32A'in altına
     düşmez — kolon girişi standart olarak 32A seçilir. */
  pano_giris_mcb_min:32,
  /* Ortak mahal panosu ve bodrum/ortak hacim tali panoları DAİMA ÜÇ FAZLI
     kurulur — hesaplanan akım küçük olsa bile. Sebebi: hatlar fazlara
     dağıtılır (L1 priz, L2 aydınlatma, L3 yedek/diğer), böylece tek fazın
     üstüne binmez ve pano ileride genişletilebilir. Giriş koruması 4P
     MCB + 4P RCD, priz hatları tek bir 4P 30mA RCD altında toplanır —
     her hat için ayrı 2P RCD konmaz. */
  ortak_pano_trifaze:true,
  /* ADP ve kolon hattı seviyesindeki şalterler ana besleme noktasına yakın
     olduğundan yüksek kısa devre akımına maruz kalır: bu kademede 10kA
     kesme kapasiteli tip kullanılır. Daire panosu içindeki 1P MCB'ler bu
     işaretlemeyi almaz (standart konut tipi yeterlidir). */
  adp_kesme_kap:'10kA',
  /* TMŞ, hesaplanan kol akımının %27 üzerinde seçilir: anlık kalkış
     akımlarında (asansör, hidrofor, şarj) şalterin boşuna atmaması için
     saha uygulaması. Zincir: kol akımı → ×1,27 → en küçük standart TMŞ →
     kablo bu TMŞ'yi taşıyacak şekilde seçilir (Iz ≥ In).
     Doğrulama (onaylı proje): 93,3A × 1,27 = 118,5A → TMŞ 125A →
     NYY 3×35/16+16 (Iz=143A). Projedeki değerle birebir. */
  tms_emniyet:1.27,
  ortak_priz_hat:6,          // ortak mahalde bir 16A priz hattına maks priz
  ortak_lamba_hat:8,         // ortak mahalde bir 10A aydınlatma hattına maks devre
  ortak_kolon_min:4,         // ortak mahal / ortak hacim kolon hattı min kesit (mm²)
  harici_kolon_min:4,        // harici pano besleme hattı min kesit (mm²)
  /* Buat ve sıva altı kasa için hassas formül gerekmiyor — mevcut sayıma
     kaba bir yedek payı eklenir ve çıktıda alt/üst aralık gösterilir. */
  buat_tolerans:1.10, buat_tolerans_alt:0.92,
  /* Montaj/bağlantı sarf malzemeleri — nokta sayısına bağlı KABA katsayılar
     (buat/kasa ile aynı hassasiyet seviyesi; kesin metraj değildir). */
  sarf_wago_nokta:3, sarf_civata_m:2, sarf_somun_m:4, sarf_kanal_ek_m:3,
  sarf_merdiven_k:1.2,
  kam_kablo:25, kam_kon:2, kam_buat:1,
  /* Havai besleme hattı en fazla bu kesitle çekilir; üstü gerekiyorsa
     hat yeraltına alınır (askı/direk donanımı daha büyük kesidi
     taşımıyor). */
  havai_maks_kesit:10,
  /* Bina taban oturumu, kat başına daire sayısıyla orantılı bir alt
     sınıra sahiptir: bir daire en az 50 m² oturum kaplar. 3 daireli bir
     katta taban en az 150 m² olmalıdır. Bu sınırın altındaki girişlerde
     kablo mesafe ölçeği alt sınırdan hesaplanır ve kullanıcı uyarılır. */
  min_daire_oturum:50,
  /* Diyafon/zil: her daireye KENDİ müstakil hattı çekilir; hat dairenin
     bulunduğu kattan şaft boyunca giriş katına iner ve orada toplanır.
     Bir dairenin hattı = kat yüksekliği × bulunduğu kat + giriş payı.
     Önceden tek bir şaft hattı + daire başına sabit 4 m kabul ediliyordu;
     bu 5 katlı binada gerçek metrajın yarısı kadar çıkıyordu. */
  diyafon_giris_pay:2,
  /* zayif_baz: TV/uydu noktası başına RG6 metrajı. Sahada doğrulanmış
     referans: 5 katlı / 10 daireli bina, 15 TV noktası (3+1'de salon+mutfak,
     2+1'de mutfak) → toplam 270 m. 15×16.8 + 18 (şaft payı) = 270.
     data_baz: daire İÇİ CAT6 — ONT/modem sonlandırma kutusundan data
     prizine kadar olan kısa hat; tek dairede en fazla ~5 m. */
  zayif_baz:16.8, data_baz:5,   // zayif_baz: müstakil/villa; apartmanda tv_yatay + kat yüksekliği
  /* Telekom omurga (backbone) güzergahı — telekom kutusu (bina girişi,
     genelde zemin kat) ile dairenin kendi dağıtım noktası (ONT/modem
     konumu) arasındaki kablo mesafesi. Fiber varsa bu mesafe FİBER OPTİK
     kablo ile, yoksa (VDSL/ADSL) CAT6 ile döşenir — malzeme türü değişir,
     mesafe modeli aynı kalır. Daire başına BİR HAT (topDaire ile çarpılır,
     topData ile değil — omurga her dairede tek bir ONT/modem noktasına
     gelir, dairedeki diğer data prizlerine dağıtım zaten data_baz'da).
     Şaft payı ORTALAMA kat üzerinden alınır: zemin kattaki daire şaftta
     1 kat, en üst kattaki katSay kat yol gider; ortalama (katSay+1)/2.
     Böylece daire başına fiber metrajı TV metrajına yakın çıkar. */
  telekom_kutu:8, telekom_kat_pay:4, telekom_daire_ici:5,
  /* Kablo mesafe ölçeği: daire içi kablo metrajı sabitleri (kablo_priz,
     kablo_lamba_*, aydinlatma_linye, kablo_mustakil, zayif_baz, data_baz)
     200 m² taban alanlı bir binada sahada ölçülüp kalibre edildi. Baz
     değer bilinçli olarak SADECE ALAN (eni×boyu değil, tek bir m² sayısı)
     — belirli bir eni/boy oranına (ör. 14×15) bağlamak kör nokta yaratır:
     aynı alana sahip ama farklı en-boy oranlı binalar farklı sonuç
     üretmemeli, çünkü mesafeyi belirleyen şey taban alanı, dikdörtgenin
     şekli değil. Bina taban alanı bundan büyükse odalara/pano-buat
     arasına giden kablo mesafesi de uzar; küçükse kısalır. Ölçek, mesafe
     alanın karekökü ile orantılı büyüdüğü için sqrt(taban_alanı/baz_alan)
     ile hesaplanır ve aşırı/anormal taban girişlerinde sonucun saçmalamaması
     için min/max ile sınırlanır (kablo_olcek_min/max).*/
  kablo_baz_alan:200, kablo_olcek_min:0.90, kablo_olcek_max:1.25,
  /* ── MESAFE ÖLÇEĞİ PAYI ──
     Daire içi metrajın BÜYÜK kısmı oda sayısına ve oda başına priz/armatür
     sayısına bağlıdır; bunlar taban alanı büyüdü diye artmaz. Taban alanına
     gerçekten bağlı olan tek kısım panodan odalara giden tevzi/linye
     güzergahıdır ve toplam metrajın küçük bir payıdır.
     Eskiden ölçek doğrudan sqrt(alan/baz) idi; bu, 13×15'ten 22×15'e
     geçince metrajı %28 şişiriyordu — sahada böyle bir artış yok.
     Yeni model: olcek = 1 + pay × (sqrt(alan/baz) − 1)
     Saha beklentisiyle karşılaştırma (pay = 0,06):
       195 m² → 5.970 m   (referans)
       300 m² → 6.070 m   (beklenen ≈ 6.000)
       600 m² → 6.230 m   (beklenen ≈ 6.200) */
  mesafe_olcek_pay:0.06,
  /* Cizelge 9 (Elektrik Ic Tesisleri Yonetmeligi) -- yalitilmis bakir
     iletkenlerin 25C ortamda surekli tasiyabilecekleri yuk akimlari.
     nyy_kapasite -> 2.Grup (termoplastik kilifli, borulu -- ic kolon ve
     yeralti NYY besleme buna tabi; saha/proje onayli ornekle dogrulandi:
     3x35/16+16 NYY -> Iz=143A). nym_kapasite -> 3.Grup (havada acik
     kilifli -- havai NYM besleme). */
  nyy_kapasite:[{mm:0.75,a:13},{mm:1,a:16},{mm:1.5,a:20},{mm:2.5,a:27},{mm:4,a:36},{mm:6,a:47},{mm:10,a:65},{mm:16,a:87},{mm:25,a:115},{mm:35,a:143},{mm:50,a:178},{mm:70,a:220},{mm:95,a:265},{mm:120,a:310},{mm:150,a:355},{mm:185,a:405},{mm:240,a:480},{mm:300,a:555}],
  /* nayy_kapasite: 4 damarlı NAYY (YAVV-R), HAVADA 30°C sürekli akım.
     Kaynak: HES ve Öznur kablo katalogları (iki katalog 25–120mm² arasında
     aynı). Toprak değerleri daha yüksektir (ör. 4×35: 118A); hattın direk
     inişi ve bina girişi havada/boruda kaldığı için düşük olan esas alınır. */
  nayy_kapasite:[{mm:16,a:65},{mm:25,a:83},{mm:35,a:102},{mm:50,a:124},{mm:70,a:158},
                 {mm:95,a:190},{mm:120,a:221},{mm:150,a:252},{mm:185,a:289},{mm:240,a:339},{mm:300,a:377}],
  nym_kapasite:[{mm:0.75,a:16},{mm:1,a:20},{mm:1.5,a:25},{mm:2.5,a:34},{mm:4,a:45},{mm:6,a:57},{mm:10,a:78},{mm:16,a:104},{mm:25,a:137},{mm:35,a:168},{mm:50,a:210},{mm:70,a:260},{mm:95,a:310},{mm:120,a:365},{mm:150,a:415},{mm:185,a:475},{mm:240,a:560},{mm:300,a:645},{mm:400,a:770},{mm:500,a:880}],
  aer_kapasite:[{mm:'3x16+10',a:63},{mm:'3x25+16',a:80},{mm:'3x50+25',a:125}],
  tms_std:[25,32,40,50,63,80,100,125,160,200,250,315,400,500,630],
  mcb_std:[6,10,16,20,25,32,40,50,63],
  rcd_std:[40,63,80,100,125],
  sigorta_std:[20,25,32,40,50,63,80,100,125],
  pano_std:[12,18,24,36,48,54,72],
  besleme_min_cu:6,          // yapı bağlantı hattı en az 6 mm² bakır (EİTY m.52/d)
  /* ── GERİLİM DÜŞÜMÜ SINIRLARI (%) ──
     Yönetmelik (EİTY m.57): yapı bağlantı kutusu → tüketici arası aydınlatma
     ve prizde %1,5, motorda %3. Daire kolonunda %1 kullanılır; kalan %0,5
     daire içi linyeye bırakılır. Ana besleme (şebeke → bina) için %1,5
     tasarım kabulüdür. */
  gd_besleme:1.5, gd_kolon:1.0, gd_pano:1.5, gd_motor:3.0,
  iletkenlik_cu:56, iletkenlik_al:35,
  /* Motor anma akımı: 400 V, 4 kutup, IEC 60947-4-1 Ek G gösterge değerleri.
     Ara güçler doğrusal aranır. Kesin değer motor etiketidir. */
  motor_akim:[[0.06,0.2],[0.09,0.3],[0.12,0.44],[0.18,0.6],[0.25,0.85],[0.37,1.1],[0.55,1.5],[0.75,1.9],[1.1,2.7],[1.5,3.6],
              [2.2,4.9],[3,6.5],[4,8.5],[5.5,11.5],[7.5,15.5],[11,22],[15,29],[18.5,35],[22,41],[30,55]],
  motor_cosfi:0.84,
  /* Daire panosu 30 mA rölesi: KCETAŞ dairede 4×25 A ister, 4×40 A kabul etmez
     (gerekçesi: korumayı alttaki 10 A ve 16 A sigortalar sağlar). Daire akımı
     25 A'i aşarsa röle kolon şalterine göre büyütülür. */
  daire_rcd:25,
  /* Motor koruma şalteri termik ayar kademeleri (Schneider TeSys GV2/GV3). */
  motor_aralik:[[0.1,0.16],[0.16,0.25],[0.25,0.4],[0.4,0.63],[0.63,1],[1,1.6],[1.6,2.5],[2.5,4],[4,6.3],[6,10],[9,14],[13,18],
                [17,23],[20,25],[24,32],[30,40],[37,50],[48,65]],
  /* Zorlu döşeme tabloları: IEC 60364-5-52 B.52.4, PVC, 3 yüklü damar.
     D1 = toprakta boru içinde, D2 = doğrudan gömülü (20°C, 2,5 K·m/W),
     B2 = bina içinde boruda çok damarlı kablo (30°C). */
  iec_mm:[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300],
  iec_cu:{B2:[15,20,27,34,46,62,80,99,118,149,179,206,225,255,297,339],D1:[18,24,30,38,50,64,82,98,116,143,169,192,217,243,280,316],
          D2:[19,24,33,41,54,70,92,110,130,162,193,220,246,278,320,359]},
  iec_al:{D1:[0,0,0,0,0,50,64,77,91,112,132,150,169,190,218,247],D2:[0,0,0,0,0,53,69,83,99,122,148,169,189,214,250,282]},
  ortak_hat_m:15,            // hidrofor/otopark/diğer yük: panodan cihaza varsayılan hat boyu
  ortak_kablo_sorti:6, tv_yatay:7.5        // ortak alan armatürü başına NYM 3×1,5 metrajı
};

/* ══ ÇALIŞMA ARALIĞI ══
   Katsayılar ve tablolar yalnızca bu aralıkta sınandı. Aralığın dışında
   hesap YAPILMAZ: değer sessizce kırpılmaz, kullanıcıya hangi alanın hangi
   sınırı aştığı söylenir. Form min/max değerleri de buradan yazılır. */
var MLZ_SINIR={
  daireAdet:{min:1,max:30,tam:true},
  toplamDaire:{min:1,max:30,ad:'Toplam daire sayısı',tam:true},
  tms:{max:400},
  odaSay:{min:1,max:20}, priz:{min:0,max:12,tam:true}, lamba:{min:0,max:12,tam:true}, tv:{min:0,max:4,tam:true}, data:{min:0,max:4,tam:true},
  hacimAdet:{min:1,max:5,ad:'Bodrum / ortak hacim adedi',tam:true},
  hpanoSay:{max:5},
  hpano:{kw:{min:0.5,max:100,ad:'güç (kW)'}, mesafe:{min:1,max:150,ad:'ADP mesafesi (m)'}, esz:{min:0.1,max:1,ad:'eş zamanlılık'}},
  hpanoMonoKw:10,
  alan:{
    'mlz-bina-a':{min:5,max:50,ad:'Bina eni (m)'},
    'mlz-bina-b':{min:5,max:50,ad:'Bina boyu (m)'},
    'mlz-direk':{min:1,max:100,ad:'Direk mesafesi (m)'},
    'mlz-toprak-kazik':{min:0,max:10,ad:'Kazık adedi',tam:true},
    'mlz-kamera-sayi':{min:1,max:20,ad:'Kamera adedi',tam:true,kosul:function(S){return S.kamera>0||mlzKamAcik();}},
    'mlz-kamera-gun':{min:1,max:90,ad:'Kayıt süresi (gün)',tam:true,kosul:function(S){return S.kamera>0||mlzKamAcik();}},
    'mlz-apt-kat':{min:2,max:15,ad:'Kat sayısı',tam:true,apt:true},
    'mlz-om-lamba':{min:0,max:10,ad:'Kat başına armatür',tam:true,apt:true},
    'mlz-om-priz':{min:0,max:6,ad:'Kat başına priz',tam:true,apt:true},
    'mlz-om-giris':{min:0,max:20,ad:'Giriş / hol armatürü',tam:true,apt:true},
    'mlz-om-hidrofor':{min:0,max:22,ad:'Hidrofor / pompa (kW)',apt:true},
    'mlz-om-otopark':{min:0,max:22,ad:'Otopark + çevre aydınlatması (kW)',apt:true},
    'mlz-om-diger':{min:0,max:22,ad:'Diğer ortak yük (kW)',apt:true},
    'mlz-asan-lamba':{min:0,max:30,ad:'Kuyu armatürü',tam:true,asan:true},
    'mlz-asan-priz':{min:0,max:15,ad:'Kuyu prizi',tam:true,asan:true},
    'mlz-asan-buton':{min:0,max:30,ad:'Kuyu ışık butonu',tam:true,asan:true},
    'mlz-asan-kw':{min:0,max:24.5,ad:'Asansör motor gücü (kW)',asan:true}
  }
};
function mlzKamAcik(){ var b=document.querySelector('.mlz-kam-btn.active'); return !!b && b.dataset.kam==='var'; }
function mlzAralikDisi(v,k){ return typeof v!=='number'||!isFinite(v)||v<k.min||v>k.max||(k.tam&&v%1!==0); }
function mlzAralikYaz(k){ return String(k.min).replace('.',',')+'–'+String(k.max).replace('.',',')+(k.tam?' (tam sayı)':''); }
/* Girdileri sınır tablosuna göre denetler; hata cümlelerini döndürür. */
function mlzSinirKontrol(){
  var S=mlzState, apt=S.binaTip==='apartman', h=[];
  Object.keys(MLZ_SINIR.alan).forEach(function(id){
    var k=MLZ_SINIR.alan[id], e=document.getElementById(id); if(!e) return;
    e.removeAttribute('aria-invalid');
    if((k.apt&&!apt)||(k.asan&&!(apt&&S.asansor))||(k.kosul&&!k.kosul(S))) return;
    var v=e.value.trim()===''?NaN:Number(e.value.replace(',','.'));
    if(mlzAralikDisi(v,k)){ h.push(k.ad+': '+mlzAralikYaz(k)+' aralığında olmalı.'); e.setAttribute('aria-invalid','true'); }
  });
  return h.concat(mlzBirimSinirlari(S));
}
function mlzBirimSinirlari(S){
  var apt=S.binaTip==='apartman', h=[];
  var daire=0, hacim=0, adetHata=false, L=MLZ_SINIR;
  if(!S.daireTipleri.some(mlzKonutMu)) h.push('En az bir daire tipi gerekir.');
  /* Aydınlatması girilmemiş konut eksik veridir (EİTY m.52/d en az iki linye ister). */
  function lambaSay(dt){ return dt.odalar.reduce(function(t,o){return t+(o.lamba||0);},0); }
  if(S.binaTip==='villa'){
    if(S.daireTipleri.length&&!S.daireTipleri.some(lambaSay)) h.push('Villa: en az bir aydınlatma armatürü girin.');
  } else S.daireTipleri.forEach(function(dt){
    if(mlzKonutMu(dt)&&!lambaSay(dt)) h.push(mlzHtmlKacis(dt.tip)+': en az bir aydınlatma armatürü girin.');
  });
  S.daireTipleri.forEach(function(dt){
    var ak=mlzKonutMu(dt)?L.daireAdet:L.hacimAdet;
    if(mlzAralikDisi(dt.adet,ak)){ adetHata=true; h.push(mlzHtmlKacis(dt.tip)+' adedi: '+mlzAralikYaz(ak)+' aralığında olmalı.'); }
    else if(mlzKonutMu(dt)) daire+=dt.adet; else hacim+=dt.adet;
    if(dt.odalar.length<1||dt.odalar.length>L.odaSay.max) h.push(mlzHtmlKacis(dt.tip)+': oda sayısı en fazla '+L.odaSay.max+' olabilir.');
    dt.odalar.forEach(function(o){
      ['priz','lamba','tv','data'].forEach(function(a){
        if(mlzAralikDisi(o[a],L[a])) h.push(mlzHtmlKacis(dt.tip+' / '+o.ad)+': '+a+' sayısı '+mlzAralikYaz(L[a])+' aralığında olmalı.');
      });
    });
  });
  if(apt){
    if(!adetHata && mlzAralikDisi(daire,L.toplamDaire)) h.push('Toplam daire sayısı '+daire+'. Bu araç en fazla '+L.toplamDaire.max+' daireyi hesaplar; daha büyük bina için proje gerekir.');
    if(hacim>L.hacimAdet.max) h.push(L.hacimAdet.ad+' en fazla '+L.hacimAdet.max+' olabilir.');
    if(S.hariciPanolar.length>L.hpanoSay.max) h.push('Harici pano en fazla '+L.hpanoSay.max+' adet olabilir.');
    S.hariciPanolar.forEach(function(p,i){
      var ad='Harici pano '+(i+1)+' ('+mlzHtmlKacis(p.ad)+')';
      ['kw','mesafe','esz'].forEach(function(a){
        if(mlzAralikDisi(p[a],L.hpano[a])) h.push(ad+': '+L.hpano[a].ad+' '+mlzAralikYaz(L.hpano[a])+' aralığında olmalı.');
      });
      if(p.faz==='mono'&&p.kw>L.hpanoMonoKw) h.push(ad+': monofaze güç en fazla '+L.hpanoMonoKw+' kW olabilir, trifaze seçin.');
    });
  }
  return h;
}
/* Hesap yapılmadığında nedenini "Oluştur" düğmesinin üstünde gösterir. */
function mlzSinirGoster(hatalar){
  var kutu=document.getElementById('mlz-sinir'), wrap=document.getElementById('mlz-hesapla-wrap');
  if(!kutu){
    if(!hatalar.length||!wrap) return;
    kutu=document.createElement('div'); kutu.id='mlz-sinir'; kutu.className='mlz-uyari'; kutu.setAttribute('role','alert');
    wrap.insertBefore(kutu,wrap.firstChild);
  }
  kutu.style.display=hatalar.length?'block':'none';
  kutu.innerHTML=hatalar.length?('<strong>Hesap yapılmadı.</strong><ul><li>'+hatalar.join('</li><li>')+'</li></ul>'):'';
  if(hatalar.length){ window._mlzPdfData=null; mlzGizle(['mlz-sonuc']); kutu.scrollIntoView({behavior:'smooth',block:'center'}); }
}
/* Ad alanlarında HTML işaretleri tutulmaz (senaryo metni dışarıdan gelebilir). */
function mlzAdTemiz(t,yedek){
  var r=String(t===undefined||t===null?'':t).replace(/[<>"'`&\\]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
  return r||yedek;
}
/* Geri yükleme verisini denetler: tanınmayan seçenek, sayı ya da nesne varsa
   sessizce varsayılana dönülmez, yükleme reddedilir. Eski senaryolarda hiç
   bulunmayan alanlar (undefined) serbesttir. Hata listesi döndürür. */
function mlzDurumDenetle(S){
  var h=[];
  function sayi(o,yer,alanlar,zorunlu){ alanlar.forEach(function(a){
    var v=o[a]; if(v===undefined&&(zorunlu||[]).indexOf(a)<0) return;
    if(!((typeof v==='number'&&isFinite(v))||(typeof v==='string'&&v.trim()!==''&&isFinite(Number(v))))) h.push(yer+' '+a);
  }); }
  function sec(o,yer,a,l,zorunlu){ var v=o[a]; if((v===undefined||v===null)&&!zorunlu) return; if(l.indexOf(typeof v==='number'?String(v):v)<0) h.push(yer+' '+a); }
  function mantik(o,yer,a){ if(o[a]!==undefined&&typeof o[a]!=='boolean') h.push(yer+' '+a); }
  function nesne(v){ return mlzNesneMi(v)&&!Array.isArray(v); }
  sec(S,'bina','binaTip',['mustakil','villa','apartman'],true);
  sec(S,'bina','hatTip',['havai','yeralti']); sec(S,'bina','kolonMat',['bakir','aluminyum']);
  sec(S,'bina','diyafon',['zil','ahize','kamera']); sec(S,'bina','internetAltyapi',['fiber_tek','yok','fiber_cat6']);
  sec(S,'bina','doseme',['D1','D2','yonetmelik']); sec(S,'bina','toprakYontem',['kazik','serit']);
  sec(S,'bina','cevreMalzeme',['bakir','galvaniz']);
  sec(S,'bina','kazikMalzeme',['bakir','galvaniz','kapli']);
  if(S.cevreMalzeme!==undefined||S.kazikMalzeme!==undefined){
    sec(S,'bina','cevreMalzeme',['bakir','galvaniz'],true);
    sec(S,'bina','kazikMalzeme',['bakir','galvaniz','kapli'],true);
    if(S.toprakKazik===undefined||mlzAralikDisi(Number(S.toprakKazik),MLZ_SINIR.alan['mlz-toprak-kazik'])) h.push('kazık adedi');
  }
  sayi(S,'bina',['katSay','kamera','kameraGun','toprakKazik','binaA','binaB']); mantik(S,'bina','asansor');
  if(!Array.isArray(S.daireTipleri)||!S.daireTipleri.length) h.push('daire listesi');
  else S.daireTipleri.forEach(function(d,i){
    var y='daire '+(i+1);
    if(!nesne(d)||!Array.isArray(d.odalar)){ h.push(y); return; }
    sayi(d,y,['adet'],['adet']); mantik(d,y,'ortakMi');
    if(d.cihazSec!==undefined&&d.cihazSec!==null){
      if(!nesne(d.cihazSec)) h.push(y+' cihazSec');
      else Object.keys(d.cihazSec).forEach(function(c){
        if(!MLZ_CIHAZ_KATALOG.some(function(k){return k.ad===c;})||typeof d.cihazSec[c]!=='boolean') h.push(y+' cihaz '+c); });
    }
    d.odalar.forEach(function(o,j){
      var z=y+' oda '+(j+1); if(!nesne(o)){ h.push(z); return; }
      sayi(o,z,['priz','lamba','tv','data']); mantik(o,z,'islak');
    });
  });
  ['ortak','asanGir'].forEach(function(a){ if(S[a]!==undefined&&S[a]!==null&&!nesne(S[a])) h.push(a); });
  if(nesne(S.ortak)){ sayi(S.ortak,'ortak',['lambaKat','prizKat','girisLamba','hidroforKw','otoparkKw','digerKw']); mantik(S.ortak,'ortak','ayriPano'); }
  if(nesne(S.asanGir)) sayi(S.asanGir,'asansör',['lamba','priz','buton','kw']);
  if(S.hariciPanolar!==undefined&&S.hariciPanolar!==null){
    if(!Array.isArray(S.hariciPanolar)) h.push('harici pano listesi');
    else S.hariciPanolar.forEach(function(p,i){
      var y='harici pano '+(i+1); if(!nesne(p)){ h.push(y); return; }
      sayi(p,y,['kw','mesafe','esz'],['kw']); sec(p,y,'faz',['tri','mono'],true); sec(p,y,'rcd',['300','30','30B']);
    });
  }
  return h;
}
/* Geri yüklenen senaryoyu bilinen alanlara indirger, sayıları sayıya çevirir. */
function mlzNesneMi(x){ return !!x && typeof x==='object'; }
function mlzDurumTemizle(S){
  function n(v,y){ var x=Number(v); return (v===null||v===undefined||v===''||!isFinite(x))?y:x; }
  function sec(v,l){ return l.indexOf(v)>=0?v:l[0]; }
  var o=S.ortak||{}, a=S.asanGir||{};
  return {
    binaTip:sec(S.binaTip,['mustakil','villa','apartman']), katSay:n(S.katSay,1),
    hatTip:sec(S.hatTip,['havai','yeralti']), kolonMat:sec(S.kolonMat,['bakir','aluminyum']),
    diyafon:sec(S.diyafon,['zil','ahize','kamera']), internetAltyapi:sec(S.internetAltyapi,['fiber_tek','yok','fiber_cat6']),
    kamera:n(S.kamera,0), kameraGun:n(S.kameraGun,15), asansor:!!S.asansor,
    doseme:sec(S.doseme,['D1','D2','yonetmelik']),
    cevreMalzeme:S.cevreMalzeme||(S.toprakYontem==='serit'?'galvaniz':'bakir'),
    kazikMalzeme:sec(S.kazikMalzeme,['kapli','bakir','galvaniz']), toprakKazik:n(S.toprakKazik,1), binaA:n(S.binaA,10), binaB:n(S.binaB,20),
    daireTipleri:(Array.isArray(S.daireTipleri)?S.daireTipleri:[]).filter(mlzNesneMi).map(function(d){
      var c={}; MLZ_CIHAZ_KATALOG.forEach(function(k){ if(d.cihazSec&&d.cihazSec[k.ad]) c[k.ad]=true; });
      var r={tip:mlzAdTemiz(d.tip,'3+1'),adet:n(d.adet,1),cihazSec:c,odalar:(Array.isArray(d.odalar)?d.odalar:[]).filter(mlzNesneMi).map(function(x){
        return {ad:mlzAdTemiz(x.ad,'Oda'),priz:n(x.priz,0),lamba:n(x.lamba,0),tv:n(x.tv,0),data:n(x.data,0),islak:!!x.islak}; })};
      if(d.ortakMi) r.ortakMi=true;
      return r;
    }),
    ortak:{lambaKat:n(o.lambaKat,2),prizKat:n(o.prizKat,0),girisLamba:n(o.girisLamba,2),hidroforKw:n(o.hidroforKw,0),
      otoparkKw:n(o.otoparkKw,0),digerKw:n(o.digerKw,0),ayriPano:o.ayriPano!==false},
    hariciPanolar:(Array.isArray(S.hariciPanolar)?S.hariciPanolar:[]).filter(mlzNesneMi).map(function(p){
      return {ad:mlzAdTemiz(p.ad,'Harici Pano'),kw:n(p.kw,0),faz:sec(p.faz,['tri','mono']),mesafe:n(p.mesafe,25),esz:n(p.esz,1),rcd:sec(String(p.rcd),['300','30','30B'])}; }),
    asanGir:{lamba:n(a.lamba,0),priz:n(a.priz,0),buton:n(a.buton,0),kw:n(a.kw,0)}
  };
}

var MLZ_ESZ = [
  {min:1,max:1,k:1.00},{min:2,max:2,k:0.60},{min:3,max:5,k:0.45},{min:6,max:10,k:0.43},{min:11,max:15,k:0.41},
  {min:16,max:20,k:0.39},{min:21,max:25,k:0.36},{min:26,max:30,k:0.34},{min:31,max:35,k:0.31},
  {min:36,max:40,k:0.29},{min:41,max:45,k:0.28},{min:46,max:50,k:0.26},{min:51,max:55,k:0.25},
  {min:56,max:61,k:0.24},{min:62,max:999,k:0.23}
];

/* Güçlü cihaz kataloğu — artık her daire tipi kendi cihazlarını
   bağımsız seçer (örn. 3+1'de kurutma makinesi olabilir, 2+1'de olmasın). */
var MLZ_CIHAZ_KATALOG = [
  {ad:'Fırın / Ocak',watt:2000,icon:'🍳',zorunlu:true},
  {ad:'Bulaşık Mak.',watt:2500,icon:'🍽️',zorunlu:true},
  {ad:'Çamaşır Mak.',watt:2000,icon:'👕',zorunlu:true},
  {ad:'Kurutma Mak.',watt:2000,icon:'🌀',zorunlu:false},
  {ad:'Klima',watt:3500,icon:'❄️',zorunlu:false},
  {ad:'Şofben',watt:4000,icon:'🚿',zorunlu:false},
  {ad:'Kombi',watt:2500,icon:'🔥',zorunlu:false}
];

/* ── ASANSÖR MOTOR GÜCÜ — KAPASİTE TABLOSU ──
   Piyasada yaygın kabin kapasitesi ↔ motor gücü aralıkları. Kesin değer
   asansör firmasının motor etiketinden alınır; bu tablo yalnızca seçim
   yardımcısıdır. Seçilen güç, motor koruma şalterinin termik ayarını,
   besleme sigortasını ve asansör kolon kesitini doğrudan belirler. */
var MLZ_ASAN_MOTOR = [
  {kapasite:'400 – 480 kg', kisi:'4–6 kişilik', alt:3,    ust:5.5},
  {kapasite:'630 kg',       kisi:'8 kişilik',   alt:4.75, ust:7.5},
  {kapasite:'800 – 1000 kg',kisi:'10–13 kişilik', alt:5.5, ust:11},
  {kapasite:'1000 – 1600 kg ve üzeri', kisi:'yüksek kapasiteli / yük asansörü', alt:11, ust:24.5}
];

/* TV/uydu santrali (multiswitch) — RG6 hatları dallandırılmaz, her TV
   noktası kendi müstakil hattıyla santrale gelir. Santral, gelen hat
   sayısını karşılayan en küçük model olarak seçilir. */
var MLZ_TV_SANTRAL = [
  {ad:'5/8',   cikis:8},
  {ad:'10/16', cikis:16},
  {ad:'10/24', cikis:24},
  {ad:'10/32', cikis:32},
  {ad:'17/48', cikis:48}
];
function mlzTvSantralSec(nokta){
  if(!nokta || nokta<1) return null;
  for(var i=0;i<MLZ_TV_SANTRAL.length;i++){
    if(MLZ_TV_SANTRAL[i].cikis>=nokta) return {ad:MLZ_TV_SANTRAL[i].ad,cikis:MLZ_TV_SANTRAL[i].cikis,adet:1};
  }
  var en=MLZ_TV_SANTRAL[MLZ_TV_SANTRAL.length-1];
  return {ad:en.ad, cikis:en.cikis, adet:Math.ceil(nokta/en.cikis)};
}

var MLZ_ODA_VARS = {
  'Salon':{icon:'🛋️',priz:2,lamba:3,islak:false},
  'Mutfak':{icon:'🍳',priz:5,lamba:3,islak:false},
  'Banyo':{icon:'🚿',priz:1,lamba:1,islak:true},
  'WC':{icon:'🚽',priz:1,lamba:1,islak:true},
  'Yatak':{icon:'🛏️',priz:2,lamba:3,islak:false},
  'Ebeveyn':{icon:'🛏️',priz:2,lamba:3,islak:false},
  'Çocuk':{icon:'🧒',priz:2,lamba:3,islak:false},
  'Çalışma':{icon:'💻',priz:2,lamba:3,islak:false},
  'Misafir':{icon:'🛌',priz:2,lamba:3,islak:false},
  'Koridor':{icon:'🚪',priz:1,lamba:3,islak:false},
  'Balkon':{icon:'☀️',priz:1,lamba:1,islak:true}
};

/* ── DURUM ── */
var mlzState = {
  binaTip:'', katSay:1, hatTip:'havai', kolonMat:'bakir',
  daireTipleri:[], cihazlar:[], diyafon:'zil', internetAltyapi:'fiber_tek', kamera:0, kameraGun:15, asansor:false,
  cevreMalzeme:'bakir', kazikMalzeme:'kapli', toprakKazik:1, binaA:10, binaB:20,
  doseme:'D1',   // kablo akım tablosu: IEC D1 (varsayılan, en zorlu) | IEC D2 | yönetmelik Çizelge 9
  /* Ortak mahal her binada ZORUNLUDUR (varsayılan değerlerle dolu gelir);
     harici panolar opsiyoneldir ve serbest liste halinde girilir. */
  /* ayriPano: ortak mahalin kendi tali panosu var mı? Yoksa ortak alan
     hatları doğrudan ADP içinden beslenir; ayrı pano, besleme hattı ve
     giriş koruması listeye girmez. */
  ortak:{lambaKat:2, prizKat:0, girisLamba:2, hidroforKw:0, otoparkKw:0, digerKw:0, ayriPano:true},
  /* Harici panolar serbest listedir — hazır şablon/ön tanımlı güç YOKTUR.
     Her pano kendi adı, gücü, fazı, mesafesi, eş zamanlılığı ve kaçak akım
     koruma tipiyle girilir; malzeme bu girdilerden türetilir. */
  hariciPanolar:[],
  asanGir:{lamba:0, priz:0, buton:0, kw:0}
};

/* Bodrum, sığınak, kazan dairesi gibi hacimler daireTipleri listesinde
   ortakMi:true bayrağıyla taşınır: oda kartlarıyla aynı şekilde girilir ve
   malzemeleri normal hesaplanır, ancak daire sayısına (topDaire) ve daire
   eş zamanlılık tablosuna (MLZ_ESZ) GİRMEZ — yükü ortak mahal gibi tam
   katsayıyla (MLZ.ortak_esz) alınır. */
function mlzKonutMu(dt){ return !(dt && dt.ortakMi); }
function mlzHtmlKacis(t){
  return String(t===undefined||t===null?'':t)
    .replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── ODA LİSTESİ ──
   Tipik oda dağılımı (saha/pazar pratiği):
   1+1: Yatak Odası (tek), Salon yok.
   2+1: Ebeveyn Yatak Odası + Çocuk Odası, Salon yok (küçük dairede
        oturma alanı mutfakla birleşik varsayılır).
   3+1: Salon + Ebeveyn Yatak Odası + Çocuk Odası.
   4+1: 3+1'e ek olarak Çalışma Odası.
   5+1: 4+1'e ek olarak Misafir Odası (ve otomatik 2. Banyo zaten y>=4'te ekleniyor).
   Daha fazla yatak/oda ihtiyacı olursa "+ Oda Ekle" ile elle eklenir. */
function mlzOdaListesi(tip){
  var y=parseInt(tip); if(isNaN(y))y=3;
  var o=[];
  if(y>=3) o.push({ad:'Salon',priz:2,lamba:3,tv:1,data:0,islak:false});

  var yatakSay=Math.min(y,2);
  for(var i=0;i<yatakSay;i++){
    var yad = y===1 ? 'Yatak Odası' : (i===0?'Ebeveyn Yatak Odası':'Çocuk Odası');
    o.push({ad:yad,priz:2,lamba:3,tv:0,data:0,islak:false});
  }
  if(y>=4) o.push({ad:'Çalışma Odası',priz:2,lamba:3,tv:0,data:1,islak:false});
  if(y>=5) o.push({ad:'Misafir Odası',priz:2,lamba:3,tv:0,data:0,islak:false});

  o.push({ad:'Mutfak',priz:5,lamba:3,tv:1,data:0,islak:false});
  o.push({ad:'Banyo',priz:1,lamba:1,tv:0,data:0,islak:true});
  o.push({ad:'WC',priz:1,lamba:1,tv:0,data:0,islak:true});
  if(y>=4) o.push({ad:'2. Banyo',priz:1,lamba:1,tv:0,data:0,islak:true});
  o.push({ad:'Koridor',priz:1,lamba:3,tv:0,data:1,islak:false});
  o.push({ad:'Balkon',priz:1,lamba:1,tv:0,data:0,islak:true});
  return o;
}

/* ── ODA KARTI HTML ── */
function mlzOdaKartHTML(oda, gIdx, oIdx){
  var id='d'+gIdx+'o'+oIdx;
  var icon=(MLZ_ODA_VARS[oda.ad.split(' ')[0]]||{icon:'\u{1F3E0}'}).icon;
  var prizLbl=oda.islak?'\u{1F4A7} Etanj Priz (IP44)':'\u{1F50C} Priz';
  var lambaLbl=oda.islak?'\u{1F4A1} Armat\xfcr (Islak)':'\u{1F4A1} Lamba';
  var islakChecked=oda.islak?'checked':'';
  var cardBorder=oda.islak?'box-shadow:inset 0 0 0 1px rgba(100,160,220,0.25);':'';
  var h='<div class="mlz-oda-card" style="'+cardBorder+'">';
  h+='<button onclick="mlzOdaSil('+gIdx+','+oIdx+')">✕</button>';
  h+='<div class="mlz-oda-card-title">';
  h+='<span>'+icon+'</span>';
  h+='<input type="text" value="'+mlzHtmlKacis(oda.ad)+'" onchange="mlzOdaAdDegis(\''+id+'\',this.value)" onfocus="this.style.borderBottomColor=\'var(--primary)\'" onblur="this.style.borderBottomColor=\'rgba(196,112,62,0.25)\'">';
  h+='</div>';
  h+='<label>';
  h+='<input type="checkbox" '+islakChecked+' onchange="mlzIslakDegis(\''+id+'\',this.checked)">';
  h+='<span>\u{1F4A7} Islak hacim (etanj priz &amp; arm.)</span></label>';
  h+='<div class="mlz-oda-row"><span class="mlz-oda-label" id="mlz-prizlbl-'+id+'">'+prizLbl+'</span><div class="mlz-pm">';
  h+='<button onclick="mlzPM(\''+id+'\',\'priz\',-1)">−</button>';
  h+='<span id="mlz-p-'+id+'">'+oda.priz+'</span>';
  h+='<button onclick="mlzPM(\''+id+'\',\'priz\',1)">+</button></div></div>';
  h+='<div class="mlz-oda-row"><span class="mlz-oda-label" id="mlz-lambalbl-'+id+'">'+lambaLbl+'</span><div class="mlz-pm">';
  h+='<button onclick="mlzPM(\''+id+'\',\'lamba\',-1)">−</button>';
  h+='<span id="mlz-l-'+id+'">'+oda.lamba+'</span>';
  h+='<button onclick="mlzPM(\''+id+'\',\'lamba\',1)">+</button></div></div>';
  h+='<div class="mlz-oda-row"><span class="mlz-oda-label">\u{1F4FA} TV/Uydu</span><div class="mlz-pm">';
  h+='<button onclick="mlzPM(\''+id+'\',\'tv\',-1)">−</button>';
  h+='<span id="mlz-t-'+id+'">'+oda.tv+'</span>';
  h+='<button onclick="mlzPM(\''+id+'\',\'tv\',1)">+</button></div></div>';
  h+='<div class="mlz-oda-row"><span class="mlz-oda-label">\u{1F310} Data</span><div class="mlz-pm">';
  h+='<button onclick="mlzPM(\''+id+'\',\'data\',-1)">−</button>';
  h+='<span id="mlz-da-'+id+'">'+oda.data+'</span>';
  h+='<button onclick="mlzPM(\''+id+'\',\'data\',1)">+</button></div></div>';
  h+='</div>';
  return h;
}

function mlzPM(id, key, dir){
  var parts=id.replace('d','').split('o'), gi=parseInt(parts[0]), oi=parseInt(parts[1]);
  var dt=mlzState.daireTipleri[gi]; if(!dt||!dt.odalar[oi]) return;
  dt.odalar[oi][key]=Math.min(MLZ_SINIR[key].max,Math.max(0,dt.odalar[oi][key]+dir));
  var prefix=key==='priz'?'p':key==='lamba'?'l':key==='tv'?'t':'da';
  var el=document.getElementById('mlz-'+prefix+'-'+id);
  if(el)el.textContent=dt.odalar[oi][key];
}

function mlzIslakDegis(id, islak){
  var parts=id.replace('d','').split('o'), gi=parseInt(parts[0]), oi=parseInt(parts[1]);
  var dt=mlzState.daireTipleri[gi]; if(!dt||!dt.odalar[oi]) return;
  dt.odalar[oi].islak=islak;
  var plbl=document.getElementById('mlz-prizlbl-'+id);
  var llbl=document.getElementById('mlz-lambalbl-'+id);
  var card=plbl?plbl.closest('.mlz-oda-card'):null;
  if(plbl) plbl.textContent=islak?'💧 Etanj Priz (IP44)':'🔌 Priz';
  if(llbl) llbl.textContent=islak?'💡 Armatür (Islak)':'💡 Lamba';
  if(card) card.style.boxShadow=islak?'inset 0 0 0 1px rgba(100,160,220,0.25)':'';
}

function mlzOdaAdDegis(id, yeniAd){
  var parts=id.replace('d','').split('o'), gi=parseInt(parts[0]), oi=parseInt(parts[1]);
  var dt=mlzState.daireTipleri[gi]; if(!dt||!dt.odalar[oi]) return;
  dt.odalar[oi].ad=mlzAdTemiz(yeniAd,dt.odalar[oi].ad);
}

function mlzGoster(ids){ids.forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='block';});}
function mlzGizle(ids){ids.forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none';});}

/* ── VİLLA KAT BLOKLARI ──
   Villa'da her kat kendi oda listesini taşır (villa her katta aynı
   değildir) — zemin kat, 1. kat, 2. kat ayrı bloklar halinde açılır. */
function mlzVillaKatlariOlustur(){
  var isimler=['Zemin Kat','1. Kat','2. Kat'];
  var arr=[];
  for(var i=0;i<mlzState.katSay;i++){
    arr.push({tip:isimler[i]||((i+1)+'. Kat'), adet:1, odalar:mlzOdaListesi(3), cihazSec:{}});
  }
  mlzState.daireTipleri=arr;
}

/* Apartmanda şebeke bağlantısı yeraltından yapılır — havai besleme
   seçeneği listeden kaldırılır ve hat tipi yeraltına sabitlenir. */
function mlzHavaiGorunurluk(){
  var apartman=(mlzState.binaTip==='apartman');
  var hv=document.getElementById('mlz-hat-havai');
  if(hv) hv.style.display=apartman?'none':'';
  if(apartman && mlzState.hatTip==='havai'){
    mlzState.hatTip='yeralti';
    mlzBtnAktif('.mlz-hat-btn','hat','yeralti');
  }
  var not=document.getElementById('mlz-hat-not');
  if(not) not.style.display=apartman?'block':'none';
}

/* ── BİNA TİPİ SEÇİMİ ── */
function mlzBinaSec(tip, btn){
  mlzState.binaTip=tip;
  document.querySelectorAll('[data-bina]').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  mlzGizle(['mlz-villa-kat','mlz-apt-detay','mlz-s2','mlz-s5','mlz-s5b']);
  mlzState.daireTipleri=[];

  if(tip==='villa'){
    document.getElementById('mlz-villa-kat').style.display='block';
    mlzState.katSay=2;
    mlzVillaKatlariOlustur();
    mlzOdaRender();
    mlzCihazRender();
    mlzGoster(['mlz-s2b']);
  } else if(tip==='apartman'){
    document.getElementById('mlz-apt-detay').style.display='block';
    mlzState.katSay=parseInt(document.getElementById('mlz-apt-kat').value)||5;
    mlzGoster(['mlz-s2','mlz-s5','mlz-s5b']);
    mlzState.hariciPanolar=[];
    mlzHPanoRender();
    mlzDaireEkle();
    mlzState.daireTipleri[0].adet=Math.min(mlzState.katSay,MLZ_SINIR.daireAdet.max); // başlangıç: her katta bir daire
    mlzDaireRender();
  } else {
    mlzState.katSay=1;
    mlzState.daireTipleri=[{tip:'3+1',adet:1,odalar:mlzOdaListesi(3),cihazSec:{}}];
    mlzOdaRender();
    mlzCihazRender();
    mlzGoster(['mlz-s2b']);
  }
  mlzGoster(['mlz-s3','mlz-s4','mlz-s4b','mlz-s6','mlz-s6b','mlz-s7','mlz-hesapla-wrap','mlz-senaryo']);
  mlzHavaiGorunurluk();
  mlzGizle(['mlz-sonuc']);
}

function mlzOdaEkle(gi){
  if(gi===undefined) gi=0;
  var dt=mlzState.daireTipleri[gi]; if(!dt) return;
  if(dt.odalar.length>=MLZ_SINIR.odaSay.max) return;
  dt.odalar.push({ad:'Yeni Oda',priz:2,lamba:1,tv:0,data:0,islak:false});
  mlzOdaRender();
  setTimeout(function(){
    var gruplar=document.querySelectorAll('#mlz-oda-konteyner .mlz-oda-grid');
    var grup=gruplar[gi];
    if(grup){
      var kartlar=grup.querySelectorAll('.mlz-oda-card input[type="text"]');
      if(kartlar.length){ kartlar[kartlar.length-1].select(); kartlar[kartlar.length-1].focus(); }
    }
  },50);
}

function mlzOdaSil(gIdx, oIdx){
  var dt=mlzState.daireTipleri[gIdx]; if(!dt) return;
  if(dt.odalar.length<=1) return;
  dt.odalar.splice(oIdx, 1);
  mlzOdaRender();
}

/* ── GÜÇLÜ CİHAZLAR (daire tipine / kata göre) ──
   Villa'da tüm katlar TEK bir konuttur — mutfak tek yerdedir. Bu yüzden
   zorunlu 3'lü (Fırın/Bulaşık/Çamaşır) sadece Zemin Kat'ta (gi===0)
   otomatik işaretli gelir; diğer katlarda opsiyonel kalır (2. mutfak vb.
   istisnai durumlar için elle seçilebilir). Apartman/müstakilde her
   daire kendi mutfağına sahip olduğundan zorunlu her zaman aktiftir. */
function mlzZorunluAktifMi(gi){
  /* Bodrum/ortak hacimde mutfak yoktur — zorunlu cihaz üçlüsü işaretlenmez. */
  var dt=mlzState.daireTipleri[gi];
  if(dt && dt.ortakMi) return false;
  return mlzState.binaTip!=='villa' || gi===0;
}

function mlzCihazBlokHTML(dt, gi){
  var baslik='';
  if(dt.ortakMi) baslik='<div>'+mlzHtmlKacis(dt.tip)+' (ortak hacim)</div>';
  else if(mlzState.binaTip==='apartman') baslik='<div>'+dt.tip+' Daire ('+dt.adet+' adet)</div>';
  else if(mlzState.binaTip==='villa') baslik='<div>'+dt.tip+'</div>';
  var zorunluAktif=mlzZorunluAktifMi(gi);
  var grid='<div class="mlz-cihaz-grid">'+MLZ_CIHAZ_KATALOG.map(function(c){
    if(c.zorunlu&&zorunluAktif){
      return '<label class="mlz-cihaz-item"><input type="checkbox" checked disabled data-watt="'+c.watt+'" data-name="'+c.ad+'" data-zorunlu="1"> '+c.icon+' '+c.ad+' <span class="mlz-cihaz-w">'+c.watt+'W ✓</span></label>';
    }
    var checked=(dt.cihazSec&&dt.cihazSec[c.ad])?'checked':'';
    return '<label class="mlz-cihaz-item"><input type="checkbox" '+checked+' data-watt="'+c.watt+'" data-name="'+c.ad+'" onchange="mlzCihazToggle('+gi+',\''+c.ad+'\',this.checked)"> '+c.icon+' '+c.ad+' <span class="mlz-cihaz-w">'+c.watt+'W</span></label>';
  }).join('')+'</div>';
  return baslik+grid;
}

function mlzCihazRender(){
  var el=document.getElementById('mlz-cihaz-konteyner'); if(!el) return;
  var html='';
  mlzState.daireTipleri.forEach(function(d,gi){
    html+=mlzCihazBlokHTML(d,gi);
    if(gi<mlzState.daireTipleri.length-1) html+='<hr>';
  });
  el.innerHTML=html;
}

function mlzCihazToggle(gi, ad, checked){
  var dt=mlzState.daireTipleri[gi]; if(!dt) return;
  if(!dt.cihazSec) dt.cihazSec={};
  dt.cihazSec[ad]=checked;
}

function mlzDtCihazlari(dt, zorunluAktif){
  if(zorunluAktif===undefined) zorunluAktif=true;
  var list=[];
  MLZ_CIHAZ_KATALOG.forEach(function(c){
    var mecburi=c.zorunlu&&zorunluAktif;
    if(mecburi||(dt.cihazSec&&dt.cihazSec[c.ad])) list.push({ad:c.ad,watt:c.watt});
  });
  return list;
}


function mlzAkrAc(btn){
  var k=btn&&btn.parentNode; if(!k) return;
  if(k.className.indexOf('acik')>=0) k.className=k.className.replace(/\s*acik/,'');
  else k.className+=' acik';
}

/* ══════════════════════════════════════════
   SENARYO KAYDET / GERİ YÜKLE
   ──────────────────────────────────────────
   Metin iki katmanlıdır:
     • okunur kısım — girdiler ve hesap sonuçları, gözle kontrol için
     • son satırdaki "#MPA1 {...}" — makine tarafı; geri yükleme YALNIZCA
       bu satırdan yapılır, okunur kısmı serbestçe düzenleyebilirsin.
   Böylece aynı metin hem arşiv, hem hata bildirimi, hem geri yükleme
   verisi olarak kullanılabilir.
   ══════════════════════════════════════════ */
var MLZ_SEN_ANAHTAR='mlz_senaryolar_v1';

function mlzSenDurum(msg, hata){
  var el=document.getElementById('mlz-sen-durum'); if(!el) return;
  el.textContent=msg||'';   // senaryo metninden gelen ad/not işaret olarak yorumlanmaz
  el.style.color=hata?'#ff8f8f':'var(--gold)';
}
function mlzDegerAl(id, fb){
  var e=document.getElementById(id); if(!e) return fb;
  var v=parseFloat(e.value); return isNaN(v)?fb:v;
}
function mlzVir(v,b){ return Number(v).toFixed(b===undefined?2:b).replace('.',','); }

/* Geri yükleme için gereken HER ŞEY — state + DOM'dan okunan alanlar. */
function mlzSenPayload(){
  var S=mlzState;
  return {
    v:1,
    tarih:new Date().toISOString(),
    not:(document.getElementById('mlz-sen-not')||{}).value||'',
    s:{
      binaTip:S.binaTip, katSay:S.katSay, hatTip:S.hatTip, kolonMat:S.kolonMat,
      diyafon:S.diyafon, internetAltyapi:S.internetAltyapi,
      kamera:S.kamera, kameraGun:S.kameraGun, asansor:S.asansor,
      doseme:S.doseme, cevreMalzeme:S.cevreMalzeme, kazikMalzeme:S.kazikMalzeme, toprakKazik:mlzDegerAl('mlz-toprak-kazik',1),
      binaA:S.binaA, binaB:S.binaB,
      daireTipleri:S.daireTipleri, ortak:S.ortak,
      hariciPanolar:S.hariciPanolar, asanGir:S.asanGir
    },
    d:{
      direk:mlzDegerAl('mlz-direk',10),
      binaA:mlzDegerAl('mlz-bina-a',10),
      binaB:mlzDegerAl('mlz-bina-b',20),
      aptKat:mlzDegerAl('mlz-apt-kat',5),
      kamSayi:mlzDegerAl('mlz-kamera-sayi',2),
      kamGun:mlzDegerAl('mlz-kamera-gun',15)
    }
  };
}

function mlzSenMetin(){
  var S=mlzState, p=mlzSenPayload(), d=mlzGecerliSonuc();
  var L=[], tarih=new Date().toLocaleString('tr-TR');
  var binaAd={mustakil:'Müstakil Ev',villa:'Villa',apartman:'Apartman'}[S.binaTip]||S.binaTip||'—';
  L.push('═══════ MPA SENARYO · '+tarih+' ═══════');
  if(p.not) L.push('NOT: '+p.not);
  L.push('');
  L.push('[GİRDİLER]');
  L.push('Bina: '+binaAd+(S.binaTip!=='mustakil'?(', '+S.katSay+' kat'):'')+', taban '+p.d.binaA+'×'+p.d.binaB+' m');
  L.push('Dış hat: '+p.d.direk+' m · '+(S.hatTip==='havai'?'Havai':'Yeraltı')+' · '+(S.kolonMat==='bakir'?'Bakır':'Alüminyum'));
  L.push('Topraklama: '+mlzEarthLabel(p.s));
  L.push('Diyafon: '+({zil:'Basit Zil',ahize:'Sesli Ahize',kamera:'Kameralı Panel'}[S.diyafon]||'—')+
         ' · İnternet: '+({yok:'Fiber yok (VDSL/ADSL)',fiber_tek:'Sadece fiber',fiber_cat6:'Fiber + CAT6'}[S.internetAltyapi]||'—')+
         ' · Kamera: '+(S.kamera>0?(S.kamera+' adet / '+S.kameraGun+' gün'):'Yok'));
  (S.daireTipleri||[]).forEach(function(dt){
    L.push('');
    L.push((dt.ortakMi?'Ortak hacim: ':'Daire tipi: ')+dt.tip+' ×'+dt.adet);
    (dt.odalar||[]).forEach(function(o){
      L.push('   - '+o.ad+': '+o.priz+' priz, '+o.lamba+' lamba'+
        (o.tv?(', '+o.tv+' TV'):'')+(o.data?(', '+o.data+' data'):'')+(o.islak?' [ıslak hacim]':''));
    });
    var cl=(dt.cihazlarListesi||[]).map(function(c){return c.ad;});
    L.push('   Cihazlar: '+(cl.length?cl.join(', '):'—'));
  });
  L.push('');
  if(S.binaTip==='apartman'){
    var o=S.ortak||{};
    L.push('Ortak mahal: '+(o.lambaKat||0)+' armatür/kat, '+(o.prizKat||0)+' priz/kat, '+(o.girisLamba||0)+' giriş armatürü');
    L.push('   Motor yükleri: hidrofor '+(o.hidroforKw||0)+' kW, otopark/çevre '+(o.otoparkKw||0)+' kW, diğer '+(o.digerKw||0)+' kW');
    (S.hariciPanolar||[]).forEach(function(hp,i){
      L.push('Harici pano '+(i+1)+': '+hp.ad+' · '+hp.kw+' kW · '+(hp.faz==='mono'?'monofaze':'trifaze')+
        ' · '+hp.mesafe+' m · eş zam. '+mlzVir(hp.esz)+' · RCD '+
        ({'300':'300mA','30':'30mA Tip-A','30B':'30mA Tip-B'}[hp.rcd]||hp.rcd));
    });
    if(!(S.hariciPanolar||[]).length) L.push('Harici pano: Yok');
    var ag=S.asanGir||{};
    L.push('Asansör: '+(S.asansor?('Var · motor '+(ag.kw>0?(mlzVir(ag.kw,1)+' kW'):'otomatik')+
      ' · kuyu '+(ag.lamba||0)+' armatür / '+(ag.priz||0)+' priz / '+(ag.buton||0)+' buton'):'Yok'));
  }

  if(d){
    L.push('');
    L.push('[ÇIKTILAR]');
    L.push('Kurulu güç        : '+mlzVir(d.topKuruluGuc/1000)+' kW');
    (d.eszDokum||[]).forEach(function(r){
      L.push('  '+String(r[0]).replace(/<[^>]+>/g,'')+' = '+String(r[1]).replace(/<[^>]+>/g,''));
    });
    L.push('Sistem            : '+(d.trifaze?'3 Faz 400V':'Monofaze 220V'));
    L.push('Ana besleme       : '+d.besleme.label+' · '+d.besM+' m');
    if(d.otoMalzeme) L.push('  ! Ana besleme bakıra çevrildi — '+d.otoMalzeme.eskiLabel+' yetersizdi');
    L.push('');
    L.push('Pano & koruma malzemeleri:');
    (d.panoListe||[]).forEach(function(x){
      L.push('  '+x.malzeme+' : '+x.adet+' adet'+(x.yer&&x.yer.length?('   ['+x.yer.join(', ')+']'):''));
    });
    L.push('');
    L.push('Kolon / besleme kabloları:');
    (d.kolonSonuclar||[]).forEach(function(k){ L.push('  NYY '+k.etiket+' (iç kolon '+k.tip+') : '+k.metre+' m'); });
    (d.ekKolonlar||[]).forEach(function(k){
      L.push('  '+(k.yanmaz?'N2XH FE180 ':'NYY ')+k.etiket+' ('+k.ad+') : '+k.metre+' m'+(k.akim>0?(' · '+mlzVir(k.akim,1)+'A'):''));
    });
    L.push('');
    L.push('Daire içi toplam  : '+d.topPriz+' priz, '+d.topIslak+' etanj, '+d.topLamba+' armatür, '+
      d.topAnahtar+' anahtar kademesi, '+d.topTV+' TV, '+d.topData+' data');
    L.push('Boru/kanal        : '+d.topBoru+' m · Buat '+d.buatUst+' adet · Kasa '+d.kasaUst+' adet');
  } else {
    L.push('');
    L.push('[ÇIKTILAR] — henüz hesaplama yapılmadı.');
  }
  L.push('');
  L.push('----- geri yükleme verisi (bu satırı silme) -----');
  L.push('#MPA1 '+JSON.stringify(p));
  L.push('========================================');
  return L.join('\n');
}

function mlzKazikGecerli(){
  var n=document.getElementById('mlz-toprak-kazik').valueAsNumber;
  if(mlzAralikDisi(n,MLZ_SINIR.alan['mlz-toprak-kazik'])){
    mlzSenDurum('Topraklama bölümünde kazık sayısını 0–10 arasında tam sayı olarak girin.',true);return false;
  }
  return true;
}
function mlzSenUret(){
  if(!mlzKazikGecerli())return;
  var ta=document.getElementById('mlz-sen-metin'); if(!ta) return;
  if(!mlzState.binaTip){ mlzSenDurum('Önce bina tipini seçin.',true); return; }
  ta.value=mlzSenMetin();
  mlzSenDurum(mlzGecerliSonuc()
    ? 'Metin üretildi. Kopyalayıp saklayabilir ya da olduğu gibi paylaşabilirsin.'
    : 'Metin üretildi — çıktı bölümü boş, çünkü henüz hesaplama yapılmadı.');
}

function mlzSenKopyalaYedek(ta,bitti){
  try{ ta.focus(); ta.select(); document.execCommand('copy'); bitti(); }
  catch(e){ mlzSenDurum('Kopyalanamadı — metni elle seçip kopyalayın.',true); }
}
function mlzSenKopyala(){
  var ta=document.getElementById('mlz-sen-metin'); if(!ta) return;
  if(!ta.value) mlzSenUret();
  if(!ta.value) return;
  var bitti=function(){ mlzSenDurum('Panoya kopyalandı.'); };
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(ta.value).then(bitti,function(){ mlzSenKopyalaYedek(ta,bitti); });
    } else { mlzSenKopyalaYedek(ta,bitti); }
  }catch(e){ mlzSenKopyalaYedek(ta,bitti); }
}

/* Metindeki #MPA1 satırından durumu geri kurar. */
// Önce geçici kopyayı doğrula. Hatalı kayıtta form ve son hesap korunur.
function mlzSenKontrol(p){
  if(!mlzNesneMi(p)||!mlzNesneMi(p.s)||(p.v!==undefined&&p.v!==1)||
     (p.d!==undefined&&(!mlzNesneMi(p.d)||Array.isArray(p.d)))) return ['senaryo'];
  var h=mlzDurumDenetle(p.s);
  if(h.length) return h;
  var S=mlzDurumTemizle(p.s), D=p.d||{}, o=S.ortak, a=S.asanGir;
  function bak(id,v){
    var k=MLZ_SINIR.alan['mlz-'+id];
    if(v===undefined) return;
    if(!(typeof v==='number'||(typeof v==='string'&&v.trim()!==''))||
       mlzAralikDisi(Number(v),k)) h.push(k.ad+' ('+mlzAralikYaz(k)+')');
  }
  bak('direk',D.direk);
  bak('bina-a',S.binaA); bak('bina-a',D.binaA);
  bak('bina-b',S.binaB); bak('bina-b',D.binaB);
  bak('toprak-kazik',S.toprakKazik); bak('toprak-kazik',D.toprakKazik);
  if(S.kamera!==0) bak('kamera-sayi',S.kamera);
  if(D.kamSayi!==0) bak('kamera-sayi',D.kamSayi);
  bak('kamera-gun',S.kameraGun); bak('kamera-gun',D.kamGun);
  if(S.binaTip==='apartman'){
    bak('apt-kat',S.katSay); bak('apt-kat',D.aptKat);
    bak('om-lamba',o.lambaKat); bak('om-priz',o.prizKat); bak('om-giris',o.girisLamba);
    bak('om-hidrofor',o.hidroforKw); bak('om-otopark',o.otoparkKw); bak('om-diger',o.digerKw);
    if(S.asansor){
      bak('asan-lamba',a.lamba); bak('asan-priz',a.priz);
      bak('asan-buton',a.buton); bak('asan-kw',a.kw);
    }
  }
  /* Formun üretemeyeceği bina yapıları reddedilir. */
  var tip=S.daireTipleri;
  if(S.binaTip==='mustakil'&&(S.katSay!==1||tip.length!==1||tip[0].adet!==1||tip[0].ortakMi)) h.push('müstakil ev (1 kat, 1 konut olmalı)');
  if(S.binaTip==='villa'&&([2,3].indexOf(S.katSay)<0||tip.length!==S.katSay||tip.some(function(t){return t.adet!==1||t.ortakMi;}))) h.push('villa katları (2 veya 3 kat, her kat bir kez)');
  return h.concat(mlzBirimSinirlari(S));
}
function mlzSenYukle(){
  var ta=document.getElementById('mlz-sen-metin'); if(!ta) return;
  var m=/#MPA1\s+(\{[\s\S]*\})\s*$/m.exec(ta.value||'');
  if(!m){ mlzSenDurum('Metinde "#MPA1 {...}" satırı bulunamadı — geri yükleme verisi eksik.',true); return; }
  var p;
  try{ p=JSON.parse(m[1]); }
  catch(e){ mlzSenDurum('Geri yükleme verisi okunamadı (bozuk JSON).',true); return; }
  var bozuk=mlzSenKontrol(p);
  if(bozuk.length){ mlzSenDurum('Geri yükleme verisi eksik ya da tanınmıyor: '+bozuk.slice(0,4).join(', ')+'. Senaryo yüklenmedi, mevcut bilgiler değişmedi.',true); return; }
  var onceki=mlzGecerliSonuc()?JSON.parse(JSON.stringify(mlzSenPayload())):null;
  if(!mlzDurumUygula(p)) return;   // hesap hatası kendi mesajını yazar
  if(!window._mlzPdfData&&onceki){
    /* Toplam yük ya da pano sınırı ancak hesapta belli olur: önceki geçerli form geri konur. */
    var kutu=document.getElementById('mlz-sinir'), neden=kutu?Array.prototype.map.call(kutu.querySelectorAll('li'),function(x){return x.textContent;}).join(' '):'';
    mlzDurumUygula(onceki);
    mlzSenDurum('Senaryo çalışma aralığını aşıyor: '+neden+' Senaryo yüklenmedi, mevcut bilgiler geri getirildi.',true); return;
  }
  mlzSenDurum('Senaryo geri yüklendi'+(p.not?(' — '+p.not):'')+(window._mlzPdfData?'. Hesaplama yenilendi.':'. Değerler çalışma aralığı dışında olduğu için hesap yapılmadı.'),!window._mlzPdfData);
}

function mlzBtnAktif(secici, dataAd, deger){
  var list=document.querySelectorAll(secici);
  for(var i=0;i<list.length;i++){
    if(String(list[i].getAttribute('data-'+dataAd))===String(deger)) list[i].classList.add('active');
    else list[i].classList.remove('active');
  }
}
function mlzInpAyarla(id, deger){
  var e=document.getElementById(id); if(e) e.value=deger;
}

function mlzDurumUygula(p){
  var S=mlzDurumTemizle(p.s), D=p.d||{};
  /* 1) Durum */
  mlzState.binaTip=S.binaTip;
  mlzState.katSay=S.katSay||1;
  mlzState.hatTip=S.hatTip||'havai';
  mlzState.kolonMat=S.kolonMat||'bakir';
  mlzState.diyafon=S.diyafon||'zil';
  mlzState.internetAltyapi=S.internetAltyapi||'fiber_tek';
  mlzState.kamera=S.kamera||0;
  mlzState.kameraGun=S.kameraGun||15;
  mlzState.asansor=!!S.asansor;
  mlzState.doseme=S.doseme;
  mlzInpAyarla('mlz-doseme',S.doseme);
  mlzState.cevreMalzeme=S.cevreMalzeme;
  mlzState.kazikMalzeme=S.kazikMalzeme;
  // Eski şerit kayıtlarında gizli kazık alanı hesaba katılmıyordu.
  mlzState.toprakKazik=p.s.cevreMalzeme!==undefined?S.toprakKazik:
    (p.s.toprakYontem==='serit'?0:(D.toprakKazik!==undefined?Number(D.toprakKazik):S.toprakKazik));
  mlzInpAyarla('mlz-ring',mlzState.cevreMalzeme);
  mlzInpAyarla('mlz-rod',mlzState.kazikMalzeme);
  mlzState.binaA=S.binaA||10; mlzState.binaB=S.binaB||20;
  mlzState.daireTipleri=S.daireTipleri||[];
  mlzState.ortak=S.ortak||{lambaKat:2,prizKat:0,girisLamba:2,hidroforKw:0,otoparkKw:0,digerKw:0};
  mlzState.hariciPanolar=S.hariciPanolar||[];
  mlzState.asanGir=S.asanGir||{lamba:0,priz:0,buton:0,kw:0};

  /* 2) DOM girişleri */
  mlzInpAyarla('mlz-direk',D.direk!==undefined?D.direk:10);
  mlzInpAyarla('mlz-bina-a',D.binaA!==undefined?D.binaA:mlzState.binaA);
  mlzInpAyarla('mlz-bina-b',D.binaB!==undefined?D.binaB:mlzState.binaB);
  mlzInpAyarla('mlz-apt-kat',S.binaTip==='apartman'?mlzState.katSay:5); // tek kaynak: hesapta kullanılan kat sayısı
  mlzInpAyarla('mlz-toprak-kazik',mlzState.toprakKazik);
  mlzInpAyarla('mlz-kamera-sayi',mlzState.kamera>0?mlzState.kamera:2);
  mlzInpAyarla('mlz-kamera-gun',D.kamGun!==undefined?D.kamGun:15);
  var o=mlzState.ortak;
  mlzInpAyarla('mlz-om-lamba',o.lambaKat||0); mlzInpAyarla('mlz-om-priz',o.prizKat||0);
  mlzInpAyarla('mlz-om-giris',o.girisLamba||0); mlzInpAyarla('mlz-om-hidrofor',o.hidroforKw||0);
  mlzInpAyarla('mlz-om-otopark',o.otoparkKw||0); mlzInpAyarla('mlz-om-diger',o.digerKw||0);
  var ag=mlzState.asanGir;
  mlzInpAyarla('mlz-asan-lamba',ag.lamba||0); mlzInpAyarla('mlz-asan-priz',ag.priz||0);
  mlzInpAyarla('mlz-asan-buton',ag.buton||0); mlzInpAyarla('mlz-asan-kw',ag.kw||0);
  mlzInpAyarla('mlz-sen-not',p.not||'');

  /* 3) Buton grupları */
  mlzBtnAktif('[data-bina]','bina',S.binaTip);
  mlzBtnAktif('.mlz-kat-btn','kat',mlzState.katSay);
  mlzBtnAktif('.mlz-opano-btn','opano',(mlzState.ortak.ayriPano===false)?'yok':'var');
  mlzBtnAktif('.mlz-hat-btn','hat',mlzState.hatTip);
  mlzBtnAktif('.mlz-kolon-btn','kolon',mlzState.kolonMat);

  mlzBtnAktif('.mlz-asan-btn','asan',mlzState.asansor?'var':'yok');
  mlzBtnAktif('.mlz-diyafon-btn','diyafon',mlzState.diyafon);
  mlzBtnAktif('.mlz-net-btn','net',mlzState.internetAltyapi);
  mlzBtnAktif('.mlz-kam-btn','kam',mlzState.kamera>0?'var':'yok');

  /* 4) Adım görünürlüğü */
  mlzGizle(['mlz-villa-kat','mlz-apt-detay','mlz-s2','mlz-s5','mlz-s5b','mlz-s2b']);
  if(S.binaTip==='apartman'){
    var ap=document.getElementById('mlz-apt-detay'); if(ap) ap.style.display='block';
    mlzGoster(['mlz-s2','mlz-s5','mlz-s5b','mlz-s2b']);
  } else if(S.binaTip==='villa'){
    var vk=document.getElementById('mlz-villa-kat'); if(vk) vk.style.display='block';
    mlzGoster(['mlz-s2b']);
  } else {
    mlzGoster(['mlz-s2b']);
  }
  mlzGoster(['mlz-s3','mlz-s4','mlz-s4b','mlz-s6','mlz-s6b','mlz-s7','mlz-hesapla-wrap','mlz-senaryo']);


  var adet=document.getElementById('mlz-asan-detay');
  if(adet) adet.style.display=mlzState.asansor?'grid':'none';
  var ka=document.getElementById('mlz-kam-adet'), kg=document.getElementById('mlz-kam-gun');
  if(ka) ka.style.display=mlzState.kamera>0?'block':'none';
  if(kg) kg.style.display=mlzState.kamera>0?'block':'none';

  /* 5) Listeler */
  if(S.binaTip==='apartman') mlzDaireRender(); else { mlzOdaRender(); mlzCihazRender(); }
  mlzHPanoRender();
  mlzHavaiGorunurluk();

  /* 6) Hesabı yenile */
  try{ mlzHesapla(); return true; }
  catch(e){
    window._mlzPdfData=null; mlzGizle(['mlz-sonuc']);   // eski sonuç yeni kayıtla karışmasın
    mlzSenDurum('Kayıt açıldı ama hesaplama hata verdi: '+e.message,true); return false;
  }
}

/* ── Tarayıcı kayıtları (yalnızca bu cihaz/tarayıcı) ── */
function mlzSenKayitlariOku(){
  try{
    var ham=window.localStorage.getItem(MLZ_SEN_ANAHTAR);
    var arr=ham?JSON.parse(ham):[];
    return Object.prototype.toString.call(arr)==='[object Array]'?arr:[];
  }catch(e){ return []; }
}
function mlzSenKayitlariYaz(arr){
  try{ window.localStorage.setItem(MLZ_SEN_ANAHTAR,JSON.stringify(arr)); return true; }
  catch(e){ return false; }
}
function mlzSenKaydet(){
  if(!mlzState.binaTip){ mlzSenDurum('Önce bina tipini seçin.',true); return; }
  if(!mlzKazikGecerli())return;
  var notEl=document.getElementById('mlz-sen-not');
  var ad=(notEl&&notEl.value.trim())?notEl.value.trim():('Senaryo '+new Date().toLocaleString('tr-TR'));
  var arr=mlzSenKayitlariOku();
  arr.unshift({ad:ad, tarih:new Date().toISOString(), metin:mlzSenMetin()});
  if(arr.length>30) arr=arr.slice(0,30);
  if(mlzSenKayitlariYaz(arr)){ mlzSenListeRender(); mlzSenDurum('"'+ad+'" bu tarayıcıya kaydedildi.'); }
  else mlzSenDurum('Tarayıcıya kaydedilemedi (depolama kapalı olabilir). Metni kopyalayıp saklayın.',true);
}
function mlzSenKayitYukle(i){
  var arr=mlzSenKayitlariOku(); if(!arr[i]) return;
  var ta=document.getElementById('mlz-sen-metin');
  if(ta) ta.value=arr[i].metin;
  mlzSenYukle();
}
function mlzSenKayitSil(i){
  var arr=mlzSenKayitlariOku(); if(!arr[i]) return;
  arr.splice(i,1); mlzSenKayitlariYaz(arr); mlzSenListeRender();
  mlzSenDurum('Kayıt silindi.');
}
function mlzSenListeRender(){
  var el=document.getElementById('mlz-sen-liste'); if(!el) return;
  var arr=mlzSenKayitlariOku();
  if(!arr.length){ el.innerHTML='<div class="mlz-om-not">Henüz kayıt yok. "Tarayıcıya Kaydet" bu cihazda saklar; kalıcı arşiv için metni kopyalayıp kendi dosyanda tut.</div>'; return; }
  el.innerHTML=arr.map(function(k,i){
    var t=''; try{ t=new Date(k.tarih).toLocaleString('tr-TR'); }catch(e){}
    return '<div class="mlz-sen-kayit"><div><div class="mlz-sen-kayit-ad">'+mlzHtmlKacis(k.ad)+'</div>'+
      '<div class="mlz-sen-kayit-alt">'+t+'</div></div>'+
      '<div class="mlz-sen-kayit-btn">'+
      '<button type="button" onclick="mlzSenKayitYukle('+i+')">Geri yükle</button>'+
      '<button type="button" class="sil" onclick="mlzSenKayitSil('+i+')">Sil</button>'+
      '</div></div>';
  }).join('');
}

/* ── ASANSÖR KUYU VARSAYILANLARI ──
   Saha kuralı: kuyu armatürü ve light buton KAT SAYISI kadar; kuyu prizi
   3 katta bir, artı en alt ve en üst katta birer adet; darbeli akım
   anahtarı her asansörde daima 1 adet (bu yüzden ayrı girişi yoktur).
   Alanlar asansör "Var" seçilince ve kat sayısı değişince otomatik dolar,
   saha teyidi sonrası elle değiştirilebilir. */
/* Kuyu ekipmanı: 5. adımda 0'dan büyük değer girilirse o, girilmezse kat
   sayısından türetilen değer kullanılır. Her linye panodan kendi kablosuyla
   çıkar; metraj linye sayısıyla çarpılır. Asansör besleme kolonu (N2XH FE180)
   ayrı kalemdir (ekKolonlar). */
function mlzAsanKuyu(S,isBina,katSay){
  var k={lamba:0,buton:0,priz:0,darbeli:0,kablo:0,lambaHat:0,prizHat:0};
  if(!S.asansor||!isBina) return k;
  var ag=S.asanGir||{};
  k.lamba=(ag.lamba>0)?Math.round(ag.lamba):katSay;
  k.buton=(ag.buton>0)?Math.round(ag.buton):katSay;
  k.darbeli=1; // her asansörde 1 adet — saha kuralı, giriş alanı yok
  k.priz=(ag.priz>0)?Math.round(ag.priz):mlzAsanKuyuPriz(katSay); // 3 katta bir + en alt + en üst
  k.lambaHat=Math.ceil(k.lamba/MLZ.ortak_lamba_hat);
  k.prizHat=Math.ceil(k.priz/MLZ.ortak_priz_hat);
  k.kablo=Math.round((katSay*MLZ.kat_h+5)*(k.lambaHat+k.prizHat));
  return k;
}
function mlzAsanKuyuPriz(katSay){ return 2+Math.floor((katSay||0)/3); }
function mlzAsanVarsayilanDoldur(){
  var k=mlzState.katSay||5;
  [['mlz-asan-lamba','lamba',k],
   ['mlz-asan-buton','buton',k],
   ['mlz-asan-priz','priz',mlzAsanKuyuPriz(k)]].forEach(function(a){
    var el=document.getElementById(a[0]); if(!el) return;
    el.value=a[2];
    if(mlzState.asanGir) mlzState.asanGir[a[1]]=a[2];
  });
}

/* ── MOTOR GÜCÜ SEÇİM TABLOSU (modal) ── */
function mlzKwYaz(v){ return String(v).replace('.',','); }
function mlzMotorTabloAc(){
  var body=document.getElementById('mlz-modal-body');
  var ovl=document.getElementById('mlz-modal-ovl');
  if(!body||!ovl) return;
  body.innerHTML=MLZ_ASAN_MOTOR.map(function(m){
    return '<div class="mlz-motor-satir">'+
      '<div class="mlz-motor-bilgi">'+
        '<div class="mlz-motor-ad">'+m.kapasite+'</div>'+
        '<div class="mlz-motor-alt">'+m.kisi+' · genellikle '+mlzKwYaz(m.alt)+' – '+mlzKwYaz(m.ust)+' kW</div>'+
      '</div>'+
      '<div class="mlz-motor-sec">'+
        '<button type="button" onclick="mlzMotorSec('+m.alt+')">'+mlzKwYaz(m.alt)+' kW</button>'+
        '<button type="button" onclick="mlzMotorSec('+m.ust+')">'+mlzKwYaz(m.ust)+' kW</button>'+
      '</div></div>';
  }).join('')+
  '<div class="mlz-om-not">Değerler yaygın piyasa aralıklarıdır; kesin güç asansör firmasının motor etiketinden alınmalıdır. Seçtiğiniz değer motor koruma şalterinin termik ayarını, besleme sigortasını ve asansör kolon kesitini doğrudan belirler.</div>';
  ovl.style.display='flex';
}
function mlzMotorSec(kw){
  var el=document.getElementById('mlz-asan-kw');
  if(el) el.value=kw;
  if(mlzState.asanGir) mlzState.asanGir.kw=kw;
  mlzMotorTabloKapat();
}
function mlzMotorTabloKapat(){
  var o=document.getElementById('mlz-modal-ovl');
  if(o) o.style.display='none';
}

/* ── HARİCİ PANO YÖNETİMİ ── */
function mlzHPanoEkle(){
  if(mlzState.hariciPanolar.length>=MLZ_SINIR.hpanoSay.max) return;
  mlzState.hariciPanolar.push({ad:'Yeni Pano', kw:0, faz:'tri', mesafe:25, esz:1, rcd:'300'});
  mlzHPanoRender();
}
function mlzHPanoSil(i){ mlzState.hariciPanolar.splice(i,1); mlzHPanoRender(); }
function mlzHPanoDegis(i, alan, val){
  var p=mlzState.hariciPanolar[i]; if(!p) return;
  if(alan==='ad'){ p.ad=mlzAdTemiz(val,'Harici Pano'); }
  else if(alan==='faz'||alan==='rcd'){ p[alan]=val; }
  else { var v=parseFloat(val); p[alan]=isNaN(v)?0:v; }
}
function mlzHPanoRender(){
  var el=document.getElementById('mlz-hpano-liste'); if(!el) return;
  if(mlzState.hariciPanolar.length===0){
    el.innerHTML='<div class="mlz-om-not">Henüz harici pano eklenmedi.</div>';
    return;
  }
  el.innerHTML=mlzState.hariciPanolar.map(function(p,i){
    return '<div class="mlz-daire-blok"><div class="mlz-daire-head">'+
      '<span>Harici Pano '+(i+1)+'</span>'+
      '<button class="mlz-daire-sil" onclick="mlzHPanoSil('+i+')">✕</button></div>'+
      '<div class="mlz-om-grid">'+
      '<div><label class="mlz-lbl">Pano adı</label><input type="text" value="'+mlzHtmlKacis(p.ad)+'" class="mlz-input-sm" onchange="mlzHPanoDegis('+i+',\'ad\',this.value)"></div>'+
      '<div><label class="mlz-lbl">Toplam kurulu güç (kW)</label><input type="number" value="'+p.kw+'" min="0.5" max="'+MLZ_SINIR.hpano.kw.max+'" step="0.1" class="mlz-input-sm" onchange="mlzHPanoDegis('+i+',\'kw\',this.value)"></div>'+
      '<div><label class="mlz-lbl">Pano beslemesi</label><select class="mlz-input-sm" onchange="mlzHPanoDegis('+i+',\'faz\',this.value)">'+
        '<option value="mono"'+(p.faz==='mono'?' selected':'')+'>Tek faz · 230 V</option>'+
        '<option value="tri"'+(p.faz!=='mono'?' selected':'')+'>Üç faz · 400 V</option></select></div>'+
      '<div><label class="mlz-lbl">Ana panodan uzaklık (m)</label><input type="number" value="'+p.mesafe+'" min="1" max="'+MLZ_SINIR.hpano.mesafe.max+'" class="mlz-input-sm" onchange="mlzHPanoDegis('+i+',\'mesafe\',this.value)"></div>'+
      '<div><label class="mlz-lbl">Aynı anda çalışan güç oranı (0,1–1)</label><input type="number" value="'+p.esz+'" min="0.1" max="1" step="0.05" class="mlz-input-sm" onchange="mlzHPanoDegis('+i+',\'esz\',this.value)"></div>'+
      '<div><label class="mlz-lbl">Kaçak akım koruması</label><select class="mlz-input-sm" onchange="mlzHPanoDegis('+i+',\'rcd\',this.value)">'+
        '<option value="300"'+(p.rcd==='300'?' selected':'')+'>300 mA</option>'+
        '<option value="30"'+(p.rcd==='30'?' selected':'')+'>30 mA · Tip A</option>'+
        '<option value="30B"'+(p.rcd==='30B'?' selected':'')+'>30 mA · Tip B</option>'+
      '</select></div>'+
      '</div></div>';
  }).join('');
}

/* ── DAİRE YÖNETİMİ ── */
function mlzDaireEkle(){
  mlzState.daireTipleri.push({tip:'3+1',adet:1,odalar:mlzOdaListesi(3),cihazSec:{}});
  mlzDaireRender();
}

/* Bodrum / ortak hacim: daire tipi gibi eklenir, odaları tek tek girilir. */
function mlzOrtakHacimEkle(){
  mlzState.daireTipleri.push({tip:'Bodrum', adet:1, ortakMi:true, cihazSec:{},
    odalar:[
      {ad:'Depo',priz:2,lamba:2,tv:0,data:0,islak:false},
      {ad:'Kazan Dairesi',priz:2,lamba:2,tv:0,data:0,islak:true},
      {ad:'Koridor',priz:1,lamba:2,tv:0,data:0,islak:false}
    ]});
  mlzDaireRender();
}
function mlzOrtakHacimAdDegis(idx, val){
  var dt=mlzState.daireTipleri[idx]; if(!dt) return;
  dt.tip=mlzAdTemiz(val,'Bodrum');
  mlzOdaRender(); mlzCihazRender();
}

function mlzDaireSil(idx){
  var dt=mlzState.daireTipleri[idx]; if(!dt) return;
  /* En az bir konut tipi kalmalı; ortak hacimler serbestçe silinebilir. */
  if(mlzKonutMu(dt) && mlzState.daireTipleri.filter(mlzKonutMu).length<=1) return;
  mlzState.daireTipleri.splice(idx,1);
  mlzDaireRender();
  mlzOdaRender();
}

/* Oda listesi hazır geldiği gibi duruyor ve isteğe bağlı cihaz seçilmemiş mi? */
function mlzVarsayilanMi(dt){
  var cihaz=dt.cihazSec||{};
  return JSON.stringify(dt.odalar)===JSON.stringify(mlzOdaListesi(parseInt(dt.tip)||3))&&!Object.keys(cihaz).some(function(k){return cihaz[k];});
}

function mlzDaireTipDegis(idx, tip){
  var y=parseInt(tip); if(isNaN(y))y=3;
  mlzState.daireTipleri[idx].tip=tip;
  mlzState.daireTipleri[idx].odalar=mlzOdaListesi(y);
  mlzOdaRender();
  mlzCihazRender();
}

function mlzDaireAdetDegis(idx, val){
  /* Geçersiz adet eskisine DÖNMEZ: yazılan değer ekranda kalır, hesap kilitlenir
     (31 yazınca sessizce 1'e dönüp yanlış bina hesaplanıyordu). */
  var dt=mlzState.daireTipleri[idx]; if(!dt) return;
  var t=String(val).trim().replace(',','.');
  dt.adet=(t===''||isNaN(Number(t)))?0:Number(t);
  mlzOdaRender();
  mlzCihazRender();
}

/* F03: hesap anındaki girdilerin imzası. Durum nesnesi ve formdaki tüm alanlar (sonuç ve senaryo bölümleri hariç). */
function mlzGirdiImza(){
  var alanlar=[];
  document.querySelectorAll('main input, main select, main textarea').forEach(function(e){
    if(e.closest('#mlz-sonuc, #mlz-senaryo')) return;
    alanlar.push((e.id||e.name||'')+'='+(e.type==='checkbox'||e.type==='radio'?e.checked:e.value));
  });
  return JSON.stringify(mlzState)+'|'+alanlar.join('|');
}
/* Girdiler hesaptan sonra değiştiyse eski sonuç dışa aktarılmaz */
function mlzGecerliSonuc(){
  var d=window._mlzPdfData;
  if(d && d.imza && d.imza!==mlzGirdiImza()) { mlzSonucGecersiz(); return null; }
  return d||null;
}
function mlzSonucGecersiz(){
  if(!window._mlzPdfData) return;
  window._mlzPdfData=null;
  /* Mevcut davranış: bina tipi değişince olduğu gibi eski sonuç bölümü gizlenir (yeni bileşen yok) */
  mlzGizle(['mlz-sonuc']);
}
(function(){
  var bekle=null;
  function kontrol(e){
    if(!window._mlzPdfData || (e.target && e.target.closest && e.target.closest('#mlz-sonuc, #mlz-senaryo'))) return;
    if(bekle) return;
    bekle=setTimeout(function(){ bekle=null; mlzGecerliSonuc(); },0);
  }
  ['input','change','click'].forEach(function(t){ document.addEventListener(t,kontrol,true); });
  /* setTimeout: kontrol, olayın kendi işleyicileri durumu değiştirdikten sonra yapılır */
})();

function mlzDaireRender(){
  var el=document.getElementById('mlz-daire-listesi'); if(!el) return;
  var konutNo=0, hacimNo=0;
  var konutSay=mlzState.daireTipleri.filter(mlzKonutMu).length;
  el.innerHTML=mlzState.daireTipleri.map(function(d,i){
    if(d.ortakMi){
      hacimNo++;
      return '<div class="mlz-daire-blok"><div class="mlz-daire-head">'+
        '<div>'+
        '<span>Ortak Hacim '+hacimNo+'</span>'+
        '<input type="text" value="'+mlzHtmlKacis(d.tip)+'" class="mlz-input-sm" onchange="mlzOrtakHacimAdDegis('+i+',this.value)">'+
        '<label>Adet:</label>'+
        '<input type="number" value="'+d.adet+'" min="1" max="'+MLZ_SINIR.hacimAdet.max+'" class="mlz-input-sm" onchange="mlzDaireAdetDegis('+i+',this.value)">'+
        '</div>'+
        '<button class="mlz-daire-sil" onclick="mlzDaireSil('+i+')">✕</button>'+
        '</div></div>';
    }
    konutNo++;
    return '<div class="mlz-daire-blok"><div class="mlz-daire-head">'+
      '<div>'+
      '<span>Daire Tipi '+konutNo+'</span>'+
      '<select onchange="mlzDaireTipDegis('+i+',this.value)">'+
      ['1+1','2+1','3+1','4+1','5+1'].map(function(t){return '<option value="'+t+'"'+(d.tip===t?' selected':'')+'>'+t+'</option>';}).join('')+
      '</select>'+
      '<label>Adet:</label>'+
      '<input type="number" value="'+d.adet+'" min="1" max="'+MLZ_SINIR.toplamDaire.max+'" class="mlz-input-sm" onchange="mlzDaireAdetDegis('+i+',this.value)">'+
      '</div>'+
      (konutSay>1?'<button class="mlz-daire-sil" onclick="mlzDaireSil('+i+')">✕</button>':'')+
      '</div></div>';
  }).join('');
  mlzOdaRender();
  mlzCihazRender();
  mlzGoster(['mlz-s2b']);
}

/* ── ODA KARTLARI RENDER ── */
function mlzOdaRender(){
  var el=document.getElementById('mlz-oda-konteyner'); if(!el) return;
  var html='';
  mlzState.daireTipleri.forEach(function(d,gi){
    var baslik='';
    if(d.ortakMi) baslik='<div>'+mlzHtmlKacis(d.tip)+' (ortak hacim'+(d.adet>1?', '+d.adet+' adet':'')+')</div>';
    else if(mlzState.binaTip==='apartman') baslik='<div>'+d.tip+' Daire ('+d.adet+' adet)</div>';
    else if(mlzState.binaTip==='villa') baslik='<div>'+d.tip+'</div>';
    html+=baslik+'<div class="mlz-oda-grid">'+d.odalar.map(function(o,oi){return mlzOdaKartHTML(o,gi,oi);}).join('')+'</div>';
    html+='<button class="mlz-ekle-btn" onclick="mlzOdaEkle('+gi+')">+ Oda Ekle</button>';
    if(gi<mlzState.daireTipleri.length-1) html+='<hr>';
  });
  el.innerHTML=html;
}

/* ── DAMAR / KESİT ETİKETİ ──
   DÜZELTME: kolon ve besleme kablolarında koruma iletkeni (PE) sayılmıyordu.
   Üç fazlı bir kolon 3 faz + nötr + toprak = 5 damardır (4 değil); tek fazlı
   kolon ise faz + nötr + toprak = 3 damardır. Topraklama daireye ayrı
   çekilmez, kolonun kendi PE damarıdır.
   35mm² ve üzerinde nötr ile toprak indirgenmiş kesitle çekilir; bu durumda
   piyasadaki gösterim 3×35/16+16 biçimindedir (saha/proje yazımı). */
var MLZ_INDIRGENMIS={35:16,50:25,70:35,95:50,120:70,150:70,185:95,240:120,300:150};
/* KOLON hattı — sayaçtan SONRAKİ hat: faz(lar) + nötr + TOPRAK.
   Trifaze 5 damar, monofaze 3 damar. */
function mlzDamarEtiket(mm, trifaze){
  if(!trifaze) return '3×'+mm+'mm²';
  if(MLZ_INDIRGENMIS[mm]) return '3×'+mm+'/'+MLZ_INDIRGENMIS[mm]+'+'+MLZ_INDIRGENMIS[mm]+'mm²';
  return '5×'+mm+'mm²';
}
/* ANA BESLEME — şebekeden sayaca gelen hat: koruma iletkeni YOKTUR.
   Türkiye'de topraklama sayaçtan sonra yapılır, bu yüzden ana besleme
   hiçbir senaryoda 5 damar olamaz: trifaze 4 damar (3 faz + nötr),
   monofaze 2 damar. 35mm² ve üzerinde nötr indirgenir → 3×35/16. */
function mlzDamarEtiketBesleme(mm, trifaze){
  if(!trifaze) return '2×'+mm+'mm²';
  if(MLZ_INDIRGENMIS[mm]) return '3×'+mm+'/'+MLZ_INDIRGENMIS[mm]+'mm²';
  return '4×'+mm+'mm²';
}

/* ── ANA BESLEME KABLOSU ──
   Akım (Iz ≥ TMŞ) ve gerilim düşümü birlikte sağlanır; bulunamazsa null. */
function mlzBeslemeSec(akim, hatTip, kolonMat, trifaze, guc, metre){
  var al=kolonMat==='aluminyum', havai=hatTip==='havai';
  var tablo=havai?(al?MLZ.aer_kapasite:MLZ.nym_kapasite):mlzKabloTablosu('ana',al);
  for(var i=0;i<tablo.length;i++){
    var k=tablo[i], mm=typeof k.mm==='number'?k.mm:parseFloat(k.mm.split('x')[1]);
    if(havai && !al && mm>MLZ.havai_maks_kesit) return null;
    if(k.a<akim || mm<(al?16:MLZ.besleme_min_cu)) continue;
    /* guc: sayı ya da faz/nötr kesit oranına göre eşdeğer gücü veren fonksiyon. */
    var g=typeof guc==='function'?guc(!havai&&MLZ_INDIRGENMIS[mm]?mm/MLZ_INDIRGENMIS[mm]:1):guc;
    var gd=mlzGerilimDusumu(g,metre,mm,trifaze,al?MLZ.iletkenlik_al:MLZ.iletkenlik_cu);
    if(gd>MLZ.gd_besleme) continue;
    var et=(havai&&al)?('AER '+k.mm+' (havai alüminyum)'):
      ((havai?'NYM ':(al?'NAYY ':'NYY '))+mlzDamarEtiketBesleme(mm,trifaze)+(havai?' (havai bakır)':(al?' (yeraltı alüminyum)':' (yeraltı bakır)')));
    return {label:et, mm:k.mm, a:k.a, gd:gd};
  }
  return null;
}
/* ── GERİLİM DÜŞÜMÜ (%) ── trifaze: 100·P·L/(κ·S·U²), monofaze: 200·P·L/(κ·S·U²) */
function mlzGerilimDusumu(guc, metre, mm, trifaze, iletkenlik){
  var U=trifaze?400:230;
  return (trifaze?100:200)*guc*metre/(iletkenlik*mm*U*U);
}
function mlzStdSec(liste, deger){
  /* Akım yuvarlanmadan karşılaştırılır; 1e-6 yalnızca kayan nokta payıdır. */
  for(var i=0;i<liste.length;i++){ if(liste[i]>=deger-1e-6) return liste[i]; }
  return null;
}
/* ── KABLO AKIM TABLOSU ── kullanıcının seçtiği döşeme koşuluna göre.
   'D1' (varsayılan) / 'D2': ana besleme toprakta boruda / doğrudan gömülü,
   bina içi hatlar boruda (B2). 'yonetmelik': EİTY Çizelge 9. */
function mlzKabloTablosu(yer, al){
  var d=mlzState.doseme;
  if(d!=='D1'&&d!=='D2') return al?MLZ.nayy_kapasite:MLZ.nyy_kapasite;
  var a=(al?MLZ.iec_al:MLZ.iec_cu)[yer==='ana'?d:'B2'];
  return MLZ.iec_mm.map(function(mm,i){return {mm:mm,a:a[i]};}).filter(function(k){return k.a>0;});
}
function mlzDosemeAd(){
  return {D2:'IEC D2 gömülü · bina içi B2',D1:'IEC D1 toprakta boruda · bina içi B2'}[mlzState.doseme]||'Yönetmelik Çizelge 9 · alüminyumda katalog';
}
/* ── FAZ TOPLAMI ── her fazda aktif (p) ve reaktif (q) güç ayrı toplanır. */
var MLZ_K3=Math.sqrt(3);
function mlzFazYeni(){ return [{p:0,q:0},{p:0,q:0},{p:0,q:0}]; }
function mlzFazEkle(f, guc, cosfi, faz){
  var q=guc*Math.sqrt(1-cosfi*cosfi)/cosfi;
  if(faz===undefined) f.forEach(function(x){ x.p+=guc/3; x.q+=q/3; });
  else { f[faz].p+=guc; f[faz].q+=q; }
}
function mlzFazS(x){ return Math.sqrt(x.p*x.p+x.q*x.q); }
function mlzFazBos(f){ var m=0; for(var i=1;i<3;i++) if(mlzFazS(f[i])<mlzFazS(f[m])-1e-9) m=i; return m; }
function mlzFazAkim(f){ return Math.max(mlzFazS(f[0]),mlzFazS(f[1]),mlzFazS(f[2]))*MLZ_K3/400; }
/* Gerilim düşümü için üç faza eşdeğer güç. Dengesiz yükte faz iletkenine ek
   olarak NÖTR dönüş akımının o faza düşen bileşeni de sayılır; oran = faz/nötr
   kesit oranıdır (3×35/16 kabloda 35/16). Dengeli yükte nötr terimi sıfırdır. */
function mlzFazGuc(f, oran){
  var m=0;
  for(var i=0;i<3;i++){
    var n=0;
    for(var k=0;k<3;k++){ var a=(i-k)*2*Math.PI/3; n+=f[k].p*Math.cos(a)+f[k].q*Math.sin(a); }
    m=Math.max(m,f[i].p+n*(oran||1));
  }
  return 3*m;
}
/* Motorun ŞEBEKEDEN çektiği güç: anma akımından bulunur (mil gücü değil). */
function mlzFazMotor(f, milW){ mlzFazEkle(f, MLZ_K3*400*mlzMotorAkim(milW)*MLZ.motor_cosfi, MLZ.motor_cosfi); }
/* Tek fazlı hatlar en boş faza sırayla (büyükten küçüğe) yerleştirilir. */
function mlzFazDagit(f, yukler, cosfi){
  yukler.slice().sort(function(a,b){return b-a;}).forEach(function(w){ mlzFazEkle(f,w,cosfi,mlzFazBos(f)); });
}
function mlzBol(guc, adet){ var r=[]; for(var i=0;i<adet;i++) r.push(guc/adet); return r; }
/* Ortak mahal: normalde L1 priz, L2 aydınlatma, L3 yedek. Tek fazdaki akım
   25 A'i aşarsa hatlar üç faza dağıtılır. */
function mlzOrtakFaz(ort, carpan){
  var top=ort.lambaGuc+ort.prizGuc, W=ort.eszGuc*(carpan===undefined?1:carpan), f=mlzFazYeni();
  var pr=top?W*ort.prizGuc/top:0, la=top?W*ort.lambaGuc/top:0;
  if(ort.dagitik) mlzFazDagit(f, mlzBol(pr,ort.prizHat).concat(mlzBol(la,ort.lambaHat)), 0.9);
  else { mlzFazEkle(f,pr,0.9,0); mlzFazEkle(f,la,0.9,1); }
  return f;
}
/* Birden çok faz toplamını, en yüklü faz en boş faza gelecek şekilde birleştirir. */
function mlzFazBirlestir(f, g){
  var sira=[0,1,2].sort(function(a,b){return mlzFazS(g[b])-mlzFazS(g[a]);}), bos=[0,1,2].sort(function(a,b){return mlzFazS(f[a])-mlzFazS(f[b]);});
  sira.forEach(function(gi,i){ f[bos[i]].p+=g[gi].p; f[bos[i]].q+=g[gi].q; });
}

/* ── HAT SEÇİCİ — koruma ve kablo BİRLİKTE seçilir ──
   Her tali hatta üç koşul aynı anda sağlanır:
     Ib ≤ In   (şalter yük altında atmaz)
     In ≤ Iz   (şalter kabloyu korur)
     %e ≤ sınır (gerilim düşümü)
   63A üstünde otomatik sigorta yerine kompakt şalter (TMŞ) yazılır. */
function mlzHatSec(o){
  var In=mlzStdSec(MLZ.mcb_std,Math.max(o.akim,o.minIn||0)), tmsMi=false;
  if(In===null){ In=mlzStdSec(MLZ.tms_std,o.akim); tmsMi=true; }
  var kes=null;
  var tablo=mlzKabloTablosu('ic',false);
  if(In!==null) for(var i=0;i<tablo.length;i++){
    var k=tablo[i];
    if(k.mm<o.minKesit || k.a<In) continue;
    // Dengesiz yükte nötr dönüşü, her adayın gerçek nötr kesitine bağlıdır.
    var n=o.trifaze && MLZ_INDIRGENMIS[k.mm];
    var guc=typeof o.guc==='function'?o.guc(n?k.mm/n:1):o.guc;
    var gd=mlzGerilimDusumu(guc,o.metre,k.mm,o.trifaze,MLZ.iletkenlik_cu);
    if(gd<=o.gd){ kes=k; break; }
  }
  if(!kes) return null;
  return {In:In, tms:tmsMi, kesit:kes.mm, kesitA:kes.a,
    gd:gd};
}
function mlzSalterAd(h, trifaze){
  return h.tms?('TMŞ '+h.In+'A'):((trifaze?'4P':'2P')+' MCB '+h.In+'A '+MLZ.adp_kesme_kap);
}
/* RCD anma akımı üstündeki şalterden küçük olamaz. */
function mlzRcdAd(In, trifaze, tip){
  var r=mlzStdSec(MLZ.rcd_std,In);
  if(r===null) return 'Toroidli kaçak akım rölesi (RCD) '+tip+' + açtırma bobini';
  return (trifaze?'4P':'2P')+' RCD '+r+'A '+tip;
}
function mlzMotorAkim(guc){
  var kw=guc/1000, t=MLZ.motor_akim;
  if(kw<=t[0][0]) return t[0][1];
  for(var i=1;i<t.length;i++) if(kw<=t[i][0]) return t[i-1][1]+(t[i][1]-t[i-1][1])*(kw-t[i-1][0])/(t[i][0]-t[i-1][0]);
  return t[t.length-1][1]*kw/t[t.length-1][0];
}
/* Ayar aralığı hesap akımını İÇERMELİDİR: önce üstte %5 pay kalan aralık,
   yoksa akımı içeren aralık seçilir. */
function mlzMotorKorumaAd(akim){
  var uygun=MLZ.motor_aralik.filter(function(a){return a[0]<=akim&&a[1]>=akim;});
  var a=uygun.filter(function(x){return x[1]>=akim*1.05;})[0]||uygun[0];
  if(a){
    return 'Motor koruma şalteri '+String(a[0]).replace('.',',')+'–'+String(a[1]).replace('.',',')+'A';
  }
  return 'Motor koruma şalteri (etiket akımına göre)';
}
/* Dairelerin ortalama katı: katlara eşit dağıtılır, artan daireler üst katlara konur. */
function mlzOrtalamaKat(topDaire, katSay){
  var temel=Math.floor(topDaire/katSay), artan=topDaire%katSay, t=0;
  for(var k=1;k<=katSay;k++) t+=k*(temel+(k>katSay-artan?1:0));
  return topDaire?t/topDaire:(katSay+1)/2;
}

/* Daireler katlara eşit dağıtılır; artan daireler ÜST katlara konur
   (metraj bu şekilde güvenli tarafta kalır). */
function mlzDiyafonKabloM(topDaire, katSay, girisPay){
  if(!katSay || katSay<1) katSay=1;
  var temel=Math.floor(topDaire/katSay), artan=topDaire%katSay, toplam=0;
  for(var k=1;k<=katSay;k++){
    var adet=temel+((k>katSay-artan)?1:0);
    toplam+=adet*(MLZ.kat_h*k+girisPay);
  }
  return Math.round(toplam);
}

/* ── EŞ ZAMANLILIK ── */
function mlzEszKatsayi(daireSay){
  /* Tek dairede bina katsayısı uygulanmaz: 0,60/0,40 kademesi zaten daireye aittir. */
  if(daireSay<=1) return 1;
  for(var i=0;i<MLZ_ESZ.length;i++){if(daireSay>=MLZ_ESZ[i].min&&daireSay<=MLZ_ESZ[i].max)return MLZ_ESZ[i].k;}
  return 0.23;
}
function mlzEszMustakil(gucW){
  if(gucW<=8000) return gucW*0.6;
  return 8000*0.6+(gucW-8000)*0.4;
}

/* ── ANAHTAR/KASA DAĞILIMI ──
   Piyasada 4'lü anahtar bulunmadığı için bir odadaki N adet aydınlatma
   devresi en fazla 3'lü gruplar halinde ayrı kasalara bölünür:
   4 devre → 1 kasa 3'lü + 1 kasa tekli; 6 devre → 2 kasa 3'lü;
   8 devre → 2 kasa 3'lü + 1 kasa ikili. */
function mlzAnahtarKasaHesapla(n){
  if(n<=0) return {kasa:0,uclu:0,ikili:0,tekli:0};
  var uclu=Math.floor(n/3), kalan=n%3, ikili=0, tekli=0;
  if(kalan===2) ikili=1; else if(kalan===1) tekli=1;
  return {kasa:uclu+(kalan>0?1:0), uclu:uclu, ikili:ikili, tekli:tekli};
}

/* Bir oda listesini (tek kat veya tek daire) tek bir agregasyona toplar.
   basitDevre=true YALNIZCA bodrum/ortak hacimler için kullanılır: oradaki
   depo, kazan dairesi, sığınak gibi hacimler konut odası değildir, tek
   aydınlatma devresiyle çalışır. Daire/villa tarafı bu bayrağı hiç
   kullanmaz — konut formülü (WC/Banyo/Balkon 1, diğerleri 4 devre)
   olduğu gibi durur. */
function mlzOdaAgregasyonTopla(odalar, basitDevre){
  var a={tPriz:0,tIslakPriz:0,tLamba:0,tTV:0,tData:0,lambaDevreSay:0,islakDevreSay:0,
    anahtarKasaSay:0,anahtarUclu:0,anahtarIkili:0,anahtarTekli:0,odaSayisi:odalar.length};
  odalar.forEach(function(o){
    if(o.islak){a.tIslakPriz+=o.priz;} else {a.tPriz+=o.priz;}
    a.tLamba+=o.lamba; a.tTV+=(o.tv||0); a.tData+=(o.data||0);
    /* Aydınlatma devre sayısı: ıslak/küçük hacimler (WC, banyo, balkon…) 1 devre;
       3 ve üzeri lambalı odalar 3 merkezi + 1 gizli ışık = 4 devre (Bircan
       Elektrik saha uygulaması). 1–2 lambalı odada devre = lamba sayısı,
       lambası olmayan odada anahtar yoktur. */
    var basitMi=basitDevre||/(^|\s)(WC|Banyo|Duş|Balkon|Teras)/i.test(o.ad);
    var devre=o.lamba<=0?0:(basitMi?1:(o.lamba>=3?4:o.lamba));
    a.lambaDevreSay+=devre;
    if(o.islak) a.islakDevreSay+=devre; // ıslak zemindeki buata giden tevzi hattı topraklı olmalı
    var kh=mlzAnahtarKasaHesapla(devre);
    a.anahtarKasaSay+=kh.kasa; a.anahtarUclu+=kh.uclu; a.anahtarIkili+=kh.ikili; a.anahtarTekli+=kh.tekli;
  });
  return a;
}

/* Daire panosu boyutunu (modül) MCB sayısı + RCD'nin kapladığı modülden
   hesaplar. RCD, tek fazlı (2P) ise 2 modül, üç fazlı (4P) ise 4 modül
   genişliğindedir — bu ayrım gözden kaçarsa pano bir standart küçük
   çıkabilir (ör. 14 modül ihtiyacı 12'lik panoya sığdırılmaya çalışılır). */
function mlzPanoModHesapla(mcbSayisi, trifaze){
  var rcdModul = trifaze ? 4 : 2;
  var topMcb = mcbSayisi + rcdModul;
  return mlzStdSec(MLZ.pano_std,topMcb);   // sığmazsa null: hesap reddedilir
}

/* Bir agregasyon + cihaz listesinden tek bir "daire/kat grubu" sonucu üretir.
   Villa'da tüm katların agregasyonu toplanıp buraya TEK sefer gönderilir
   (villa tek konuttur, tek sayaç/tek pano); apartman/müstakilde her daire
   tipi kendi agregasyonuyla ayrı ayrı buraya gelir. */
function mlzDaireHesaplaTek(a, cihazlar, tip, adet, mesafeOlcek, ortakMi){
  if(mesafeOlcek===undefined || isNaN(mesafeOlcek)) mesafeOlcek=1;
  var tPriz=a.tPriz, tIslakPriz=a.tIslakPriz, tLamba=a.tLamba, tTV=a.tTV, tData=a.tData;
  var lambaDevreSay=a.lambaDevreSay, islakDevreSay=a.islakDevreSay;

  /* Bina taban ölçüsüne göre ölçeklenen kablo mesafe sabitleri — bkz. MLZ
     tanımındaki kablo_baz_alan açıklaması. Sadece odaya/panoya giden kablo
     UZUNLUĞUNU temsil eden sabitler ölçeklenir; priz/lamba sayısı, güç,
     MCB/hat gruplama gibi sayım tabanlı değerler etkilenmez. */
  var k_lamba_faz=MLZ.kablo_lamba_faz*mesafeOlcek;
  var k_lamba_notr=MLZ.kablo_lamba_notr*mesafeOlcek;
  var k_priz=MLZ.kablo_priz*mesafeOlcek;
  var k_linye=MLZ.aydinlatma_linye*mesafeOlcek;
  var k_mustakil=MLZ.kablo_mustakil*mesafeOlcek;

  var prizGuc=(tPriz+tIslakPriz)*MLZ.watt_priz, lambaGuc=tLamba*MLZ.watt_lamba;
  var cihazGuc=cihazlar.reduce(function(s,c){return s+c.watt;},0);
  var daireGuc=Math.round((prizGuc+lambaGuc+cihazGuc)*MLZ.emniyet);

  var prizHat=Math.ceil((tPriz+tIslakPriz)/MLZ.max_priz_hat);

  /* Pano MCB sayısı: bir hat/linyeye maks 6 priz, maks 8 aydınlatma devresi
     bağlanabilir (saha kuralı) — her oda-devresi için ayrı MCB AÇILMAZ,
     devreler bu limitlere göre ortak hatlara/MCB'lere gruplanır. Kablo
     metrajı (siyah25 vb.) hâlâ gerçek devre sayısına göre hesaplanır çünkü
     her devrenin kendi buata giden teli vardır — sadece pano/MCB sayısı
     gruplanır. */
  /* Linye sayısı hem anahtar kademesine hem lamba (sorti) sayısına yeter;
     konutta en az iki aydınlatma linyesi bulunur (EİTY m.52/d). */
  var aydinlatmaHat=Math.ceil(Math.max(lambaDevreSay,tLamba)/MLZ.max_lamba_hat);
  if(!ortakMi && tLamba>0) aydinlatmaHat=Math.max(2,aydinlatmaHat);
  var mcbs=[];
  for(var i=0;i<aydinlatmaHat;i++) mcbs.push({tip:'1P',a:'10A',acl:'Aydınlatma '+(i+1)});
  for(var j=0;j<prizHat;j++) mcbs.push({tip:'1P',a:'16A',acl:'Priz '+(j+1)});
  cihazlar.forEach(function(c){
    var mcbA=c.watt>MLZ.mustakil_esik?'25A':'16A';
    mcbs.push({tip:'1P',a:mcbA,acl:c.ad});
  });

  /* ── Renk bazlı tekli damar tel miktarları — saha referans ölçümlerine göre
     kalibre edildi (Eylül 2026). Faz ve nötr artık EŞİT uzunlukta değil:
     faz teli anahtar/kutu üzerinden dolaştığı için daha uzun, nötr daha
     kısa/doğrudan gider — bu yüzden her renk kendi katsayısıyla hesaplanır.
     Villa'da katlar artık gerçek oda verisiyle toplandığı için ayrı bir
     kat çarpanına gerek kalmadı. */
  var kirmizi15=Math.round(tLamba*k_lamba_faz*MLZ.emniyet);   // aydınlatma sortisi — faz
  var mavi15=Math.round(tLamba*k_lamba_notr*MLZ.emniyet);     // aydınlatma sortisi — nötr
  var kirmizi25=Math.round((tPriz+tIslakPriz)*k_priz*MLZ.emniyet); // priz fazı
  var siyah25=Math.round(lambaDevreSay*k_linye);         // aydınlatma linyesi (tevzi) fazı
  var siyah25Islak=Math.round(islakDevreSay*k_linye);    // linyenin ıslak zemine giden kısmı (toprak payı için)
  var kahve25=0, kahve4=0;
  cihazlar.forEach(function(c){
    if(c.watt>MLZ.mustakil_esik){kahve4+=k_mustakil;}else{kahve25+=k_mustakil;}
  });
  /* kahve25/kahve4 birden fazla cihazın ondalıklı k_mustakil değerlerinin
     toplamıdır (örn. 16.25×3=48.75) — malzeme listesinde küsuratlı metre
     görünmemesi için burada tam sayıya yuvarlanır. */
  kahve25=Math.round(kahve25); kahve4=Math.round(kahve4);
  var mavi25=Math.round(MLZ.notr_orani*(kirmizi25+siyah25+kahve25));            // ortak nötr (paylaşılan/baralanmış hat)
  var sariyesil25=Math.round(MLZ.toprak_orani*(kirmizi25+kahve25+siyah25Islak)); // priz+müstakil+ıslak linye toprağı
  var mavi4=kahve4, sariyesil4=kahve4;

  /* Güzergah (route/boru-buat) uzunlukları — faz tellerinin üzerinden hesaplanır */
  var k15=kirmizi15;
  var k25=kirmizi25+siyah25+kahve25;
  var k4=kahve4;

  var eszGuc=mlzEszMustakil(daireGuc);
  var daireAkim=eszGuc/220;

  /* Pano boyutu (modül) burada KESİNLEŞTİRİLEMEZ: kaçak akım rölesinin
     (RCD) kaç modül genişliğinde olacağı binanın tek fazlı mı yoksa üç
     fazlı mı besleneceğine (trifaze) bağlıdır — bu ise TÜM dairelerin
     toplam eşdeğer gücü hesaplanana kadar bilinmez (bkz. mlzHesapla).
     2P (tek fazlı) RCD 2 modül, 4P (üç fazlı) RCD 4 modül genişliğindedir.
     Bu yüzden panoMod, mlzHesapla içinde trifaze belirlendikten SONRA
     mlzPanoModHesapla() ile her daire için ayrıca hesaplanıp üzerine
     yazılır; burada sadece MCB listesi (mcbs) döndürülür. */
  var panoMod=12; // geçici; mlzHesapla trifaze belirlendikten sonra günceller

  var boru=Math.round((k15+k25+k4)*MLZ.boru_k);
  var buat=a.odaSayisi*MLZ.buat_oda;

  return {
    tip:tip, adet:adet,
    priz:tPriz, islakPriz:tIslakPriz, lamba:tLamba, tv:tTV, data:tData,
    guc:daireGuc, eszGuc:Math.round(eszGuc), akim:Math.round(daireAkim*10)/10,
    mcbs:mcbs, panoMod:panoMod, prizHat:prizHat, lambaHat:aydinlatmaHat,
    prizGuc:prizGuc, lambaGuc:lambaGuc, cihazlar:cihazlar,
    k15:k15, k25:k25, k4:k4, boru:boru, buat:buat,
    kirmizi15:kirmizi15, mavi15:mavi15,
    kirmizi25:kirmizi25, mavi25:mavi25, sariyesil25:sariyesil25, kahve25:kahve25, siyah25:siyah25,
    mavi4:mavi4, sariyesil4:sariyesil4,
    anahtarToplam:lambaDevreSay, anahtarKasa:a.anahtarKasaSay,
    anahtarUclu:a.anahtarUclu, anahtarIkili:a.anahtarIkili, anahtarTekli:a.anahtarTekli,
    cihazSayisi:cihazlar.length
  };
}

/* ══════════════════════════════════════════
   ORTAK MAHAL / BODRUM / ŞARJ PANOSU YÜKLERİ
   ──────────────────────────────────────────
   Bu üç yük grubu daire eş zamanlılık tablosunun (MLZ_ESZ) DIŞINDADIR:
   tablo yalnızca konut karakteristiğini modeller. Ortak mahal ve şarj
   yükleri kendi katsayılarıyla (MLZ.ortak_esz / kullanıcı girişi) bina
   toplamına EKLENİR. Daire hesapları bu fonksiyonlardan etkilenmez.
   ══════════════════════════════════════════ */
function mlzOrtakBos(){
  return {lamba:0,priz:0,ayriPano:false,lambaGuc:0,prizGuc:0,ekGuc:0,
    motorlar:[],tesisatGuc:0,motorGuc:0,kuruluGuc:0,eszGuc:0,lambaHat:0,prizHat:0};
}
/* Ortak mahal = merdiven/kat/giriş aydınlatması, ortak prizler ve elle
   girilen motor yükleri (hidrofor, otopark/çevre, diğer). Bodrum, sığınak
   vb. hacimler buraya DAHİL DEĞİLDİR — onlar daire tipi gibi, kendi oda
   listeleriyle girilir (daireTipleri içinde ortakMi:true). */
function mlzOrtakHesapla(S, katSay){
  var o=S.ortak||{};
  var lamba=Math.round((o.lambaKat||0)*katSay+(o.girisLamba||0));
  var priz=Math.round((o.prizKat||0)*katSay);
  var lambaGuc=lamba*MLZ.watt_lamba;
  var prizGuc=priz*MLZ.watt_priz;
  var ekGuc=((o.hidroforKw||0)+(o.otoparkKw||0)+(o.digerKw||0))*1000;
  /* Aydınlatma/priz yüküne daire tarafındakiyle aynı emniyet payı uygulanır;
     motor/pompa gibi elle girilen kW değerleri zaten anma gücüdür, çarpılmaz. */
  /* Ortak mahal yükü İKİYE ayrılır:
       tesisatGuc — aydınlatma + priz: konut karakterindedir, dairelerle
         aynı 0,60/0,40 kademesinden geçer ve tabloya "bir daire" olarak
         katılır.
       motorGuc   — hidrofor/pompa, otopark-çevre aydınlatması ve diğer
         elle girilen kW: sürekli/eş zamanlı çalışan yüklerdir, HİÇBİR
         katsayıya tabi değildir, tablo uygulandıktan SONRA doğrudan
         toplama eklenir. */
  var tesisat=Math.round((lambaGuc+prizGuc)*MLZ.emniyet);
  return {
    lamba:lamba, priz:priz, ayriPano:(o.ayriPano!==false),
    lambaGuc:lambaGuc, prizGuc:prizGuc, ekGuc:ekGuc,
    tesisatGuc:tesisat, motorGuc:Math.round(ekGuc),
    kuruluGuc:tesisat+Math.round(ekGuc),
    eszGuc:Math.round(mlzEszMustakil(tesisat)),
    motorlar:[{ad:'Hidrofor',kw:o.hidroforKw||0,motor:true},{ad:'Otopark + çevre aydınlatması',kw:o.otoparkKw||0},{ad:'Diğer ortak yük',kw:o.digerKw||0}]
      .filter(function(m){return m.kw>0;}),
    lambaHat:lamba>0?Math.ceil(lamba/MLZ.ortak_lamba_hat):0,
    prizHat:priz>0?Math.ceil(priz/MLZ.ortak_priz_hat):0
  };
}

/* ── HARİCİ PANOLAR ──
   Hazır şablon YOKTUR: kullanıcının girdiği ad / güç / faz / mesafe /
   eş zamanlılık / kaçak akım koruma tipinden malzeme türetilir. Bu yüzden
   şarj panosu, sulama panosu, jeneratör panosu vb. hepsi aynı mekanizmayla
   listelenir — robotta gömülü bir "22 kW şarj ünitesi" varsayımı yoktur.
   Akım hesabında cosfi=1,0 kabul edilir (girilen kW anma/çekilen güçtür);
   bina genelindeki 0,9 kabulü yalnızca konut karakteristiği içindir. */
function mlzHariciHesapla(S){
  var liste=(S.hariciPanolar||[]).filter(function(p){return p && p.kw>0;});
  return liste.map(function(p){
    var tri=(p.faz!=='mono');
    var esz=(p.esz===undefined||isNaN(p.esz)||p.esz<=0)?1:p.esz;
    /* Güç yuvarlanmaz; yuvarlama yalnızca ekrandadır. */
    var kurulu=p.kw*1000, eszGuc=kurulu*esz;
    var akim=tri?eszGuc/(MLZ_K3*400):eszGuc/230;
    var metre=p.mesafe;
    var h=mlzHatSec({akim:akim,guc:eszGuc,metre:metre,trifaze:tri,gd:MLZ.gd_pano,minIn:MLZ.pano_giris_mcb_min,minKesit:MLZ.harici_kolon_min});
    if(!h) return {ad:p.ad,hata:true};
    var rcdTip={'300':'300mA','30':'30mA Tip-A','30B':'30mA Tip-B (DC kaçaklı)'}[p.rcd||'300'];
    return {ad:p.ad||'Harici Pano', kw:p.kw, trifaze:tri, esz:esz,
      kuruluGuc:kurulu, eszGuc:eszGuc, akim:Math.round(akim*10)/10,
      mesafe:Math.ceil(metre), hat:h, gd:h.gd,
      damar:tri?'5':'3', kesit:h.kesit, kesitA:h.kesitA, mcb:h.In, rcd:mlzRcdAd(h.In,tri,rcdTip)};
  });
}
/* ── PANO LİSTESİ GRUPLAMA ──
   Aynı tür malzeme listede dağınık durmasın diye her kalem bir gruba
   atanır; liste grup → kutup sayısı → akım sırasına göre dizilir.
   Böylece bütün MCB'ler alt alta, bütün RCD'ler alt alta gelir. */
var MLZ_PANO_GRUP_AD={
  1:'Pano & Kofre', 2:'Sayaç', 3:'Ana Şalter',
  4:'RCD — Kaçak Akım Röleleri', 5:'MCB — Otomatik Sigortalar',
  6:'Motor Koruma & Sigorta', 7:'Diğer'
};
function mlzPanoGrup(m){
  if(/^(ADP panosu|Kofre|Sıva altı daire panosu|Sıva altı tali pano|Sıva üstü pano)/.test(m)) return 1;
  if(/^Sayaç/.test(m)) return 2;
  if(/^TMŞ/.test(m)) return 3;
  if(/RCD/.test(m)) return 4;
  if(/MCB/.test(m)) return 5;
  if(/^(Motor koruma|Besleme sigortası)/.test(m)) return 6;
  return 7;
}
function mlzPanoSirala(liste){
  liste.forEach(function(p){
    p.grup=mlzPanoGrup(p.malzeme);
    var kt=/^(\d)P/.exec(p.malzeme);
    p.kutup=kt?parseInt(kt[1],10):0;
    var am=/(\d+(?:[.,]\d+)?)A(?![-–\d])/.exec(p.malzeme);
    p.amp=am?parseFloat(am[1].replace(',','.')):0;
  });
  liste.sort(function(a,b){
    if(a.grup!==b.grup) return a.grup-b.grup;
    if(a.kutup!==b.kutup) return b.kutup-a.kutup;
    if(a.amp!==b.amp) return b.amp-a.amp;
    return a.malzeme.localeCompare(b.malzeme,'tr');
  });
  return liste;
}

/* ══════════════════════════════════════════
   ANA HESAPLAMA MOTORU
   ══════════════════════════════════════════ */
function mlzRodName(s){
  return {kapli:'Bakır kaplı çelik',bakir:'Som bakır',galvaniz:'Galvaniz çelik'}[s.kazikMalzeme];
}
function mlzEarthLabel(s){
  return (s.cevreMalzeme==='galvaniz'?'Galvaniz şerit':'Bakır iletken')+
    (s.toprakKazik?' / '+s.toprakKazik+' kazık ('+mlzRodName(s)+')':' / kazık yok');
}
function mlzEarth(s,a,b){
  var gal=s.cevreMalzeme==='galvaniz', n=s.toprakKazik, perimeter=Number((2*(a+b)).toFixed(6));
  var length=Number((perimeter+(gal?6:0)).toFixed(6));
  var link=(gal?Math.round(perimeter*0.2)+8:n*8)+Math.max(0,s.katSay-1)*8;
  var mixed=n>0 && gal!==(s.kazikMalzeme==='galvaniz');
  return {ringName:gal?'Galvaniz çelik şerit':'Bakır çevre iletkeni',length:length,perimeter:perimeter,link:link,
    warning:mixed?'Bakır ve galvanizli çelik bir arada seçildi. Galvanik korozyon riski için malzeme ve bağlantı uyumunu projede doğrulayın.':''};
}
function mlzHesapla(){
  var S=mlzState, isBina=S.binaTip==='apartman';
  if(!S.binaTip){alert('Önce bina tipini seçin.');return;}
  var sinirHata=mlzSinirKontrol();
  mlzSinirGoster(sinirHata);
  if(sinirHata.length) return;
  var katSay=S.katSay, direkM=parseFloat(document.getElementById('mlz-direk').value);

  /* Bina taban ölçüsü (eni×boyu) — topraklama çevre hesabında zaten
     kullanılıyordu; artık daire içi kablo metrajı sabitlerini de
     ölçeklemek için en başta okunuyor (bkz. MLZ.kablo_baz_alan). Ölçek
     sadece taban ALANINA (tA*tB) bağlıdır, eni/boy oranına değil. */
  var tA=parseFloat(document.getElementById('mlz-bina-a').value);
  var tB=parseFloat(document.getElementById('mlz-bina-b').value);
  var girilenAlan=Math.round(tA*tB*10)/10;
  /* Kat başına daire sayısı taban oturumunun alt sınırını belirler:
     bir daire en az MLZ.min_daire_oturum m² kaplar. Girilen taban bunun
     altındaysa hesap alt sınırdan yapılır ve kullanıcı uyarılır. */
  var tabanDaireKat=1;
  if(S.binaTip==='apartman'){
    var kSay=0;
    S.daireTipleri.forEach(function(dt){ if(mlzKonutMu(dt)) kSay+=dt.adet; });
    tabanDaireKat=Math.max(1,Math.ceil(kSay/Math.max(1,katSay)));
  }
  var minTaban=tabanDaireKat*MLZ.min_daire_oturum;
  var kullanilanAlan=Math.max(girilenAlan,minTaban);
  var tabanUyari=(girilenAlan<minTaban);
  var mesafeHam=Math.sqrt(kullanilanAlan/MLZ.kablo_baz_alan);
  var mesafeOlcek=1+MLZ.mesafe_olcek_pay*(mesafeHam-1);
  if(mesafeOlcek<MLZ.kablo_olcek_min) mesafeOlcek=MLZ.kablo_olcek_min;
  if(mesafeOlcek>MLZ.kablo_olcek_max) mesafeOlcek=MLZ.kablo_olcek_max;

  // Daire bazlı hesaplar
  var topDaire=0, daireSonuclar=[], ortakHacimSonuclar=[], tumCihazlar=[];
  if(S.binaTip==='villa'){
    /* Villa: her kat kendi oda listesini taşır ama tek konut/tek pano
       olarak hesaplanır — katların agregasyonu toplanıp TEK sefer
       mlzDaireHesaplaTek'e gönderilir. */
    var vAgg={tPriz:0,tIslakPriz:0,tLamba:0,tTV:0,tData:0,lambaDevreSay:0,islakDevreSay:0,
      anahtarKasaSay:0,anahtarUclu:0,anahtarIkili:0,anahtarTekli:0,odaSayisi:0};
    var vCihazlar=[];
    S.daireTipleri.forEach(function(dt,di){
      var cihazlar=mlzDtCihazlari(dt,mlzZorunluAktifMi(di));
      dt.cihazlarListesi=cihazlar;
      vCihazlar=vCihazlar.concat(cihazlar);
      var a=mlzOdaAgregasyonTopla(dt.odalar);
      vAgg.tPriz+=a.tPriz; vAgg.tIslakPriz+=a.tIslakPriz; vAgg.tLamba+=a.tLamba;
      vAgg.tTV+=a.tTV; vAgg.tData+=a.tData; vAgg.lambaDevreSay+=a.lambaDevreSay;
      vAgg.islakDevreSay+=a.islakDevreSay; vAgg.anahtarKasaSay+=a.anahtarKasaSay;
      vAgg.anahtarUclu+=a.anahtarUclu; vAgg.anahtarIkili+=a.anahtarIkili; vAgg.anahtarTekli+=a.anahtarTekli;
      vAgg.odaSayisi+=a.odaSayisi;
    });
    tumCihazlar=tumCihazlar.concat(vCihazlar);
    daireSonuclar.push(mlzDaireHesaplaTek(vAgg, vCihazlar, 'Villa ('+S.katSay+' kat)', 1, mesafeOlcek));
    topDaire=1;
  } else {
    S.daireTipleri.forEach(function(dt){
      /* Cihazlar — her daire tipi kendi seçimini taşır. Bodrum/ortak hacimde
         mutfak yoktur, zorunlu cihaz üçlüsü işaretlenmez. */
      var konut=mlzKonutMu(dt);
      var cihazlar=mlzDtCihazlari(dt,konut);
      dt.cihazlarListesi=cihazlar;
      tumCihazlar=tumCihazlar.concat(cihazlar);
      var a=mlzOdaAgregasyonTopla(dt.odalar, !konut);
      var sonuc=mlzDaireHesaplaTek(a, cihazlar, dt.tip, dt.adet, mesafeOlcek, !konut);
      sonuc.ortakMi=!konut;
      if(konut){ daireSonuclar.push(sonuc); topDaire+=dt.adet; }
      else { ortakHacimSonuclar.push(sonuc); }
    });
  }

  /* ══ BİNA GENELİ EŞ ZAMANLI GÜÇ ══
     ÜÇ AŞAMALI ZİNCİR (Burak'ın saha/SMM pratiği, Eylül 2026):

     1. KADEME — her tüketim birimi için 0,60/0,40:
        Kurulu gücün ilk 8000 W'ı ×0,60, kalanı ×0,40 (mlzEszMustakil).
        Bu kademeden DAİRELER, ORTAK MAHAL TESİSATI (aydınlatma+priz) ve
        BODRUM/ORTAK HACİMLER geçer — üçü de konut karakterli tesisattır.

     2. KADEME — tablo katsayısı (MLZ_ESZ):
        1. kademe toplamı, tüketim birimi sayısına göre tablodan gelen
        katsayıyla çarpılır. Katsayı yalnızca daire sayısına göre okunur.

     3. ÇARPANSIZ EKLER (tablodan SONRA, hiçbir katsayı uygulanmadan):
        asansör motoru, hidrofor/pompa ve diğer ortak motor yükleri,
        harici panolar (şarj panosu, sulama panosu vb.).
        Bunlar sürekli/eş zamanlı çalışan yüklerdir; konut eş zamanlılık
        tablosuna tabi tutulmazlar.

     Doğrulama (saha projesi, 10 daireli bina — 1. ve 2. kademe):
       11.352 W daire → 8000×0,60 + 3352×0,40 = 6.141 W; ×5 = 30.705 W
       14.806 W daire → 8000×0,60 + 6806×0,40 = 7.522 W; ×5 = 37.610 W
       (30.705 + 37.610) × 0,43 = 29.375 W  ← projedeki değerle birebir. */

  var topKuruluGuc=0, topDaireEszGuc=0, topEszGuc=0;
  daireSonuclar.forEach(function(d){
    topKuruluGuc+=d.guc*d.adet;
    topDaireEszGuc+=d.eszGuc*d.adet;
  });

  // Asansör — çarpansız ek (3. aşama)
  var asansorGuc=0, asansorAkim=0;
  if(S.asansor && isBina){
    var asanKwGir=(S.asanGir&&S.asanGir.kw>0)?S.asanGir.kw:0;
    asansorGuc=asanKwGir>0?Math.round(asanKwGir*1000):Math.round(katSay*MLZ.asansor_kw_kat*1000);
    asansorAkim=mlzMotorAkim(asansorGuc);
  }
  /* Kuyu aydınlatma ve prizi asansör panosundan TEK FAZLI beslenir (2P RCD);
     ortak mahal tesisatı gibi 0,60/0,40 kademesinden ve tablodan geçer. */
  var asanKuyu=mlzAsanKuyu(S,isBina,katSay);
  var kuyuKurulu=Math.round((asanKuyu.lamba*MLZ.watt_lamba+asanKuyu.priz*MLZ.watt_priz)*MLZ.emniyet);
  var kuyuEsz=Math.round(mlzEszMustakil(kuyuKurulu));

  var ort=isBina?mlzOrtakHesapla(S,katSay):mlzOrtakBos();
  var hpanolar=isBina?mlzHariciHesapla(S):[];

  /* Bodrum/ortak hacimler: konut değildir (daire sayılmazlar) ama
     tesisatları konut karakterlidir — 1. kademeden geçer ve tabloya
     birer birim olarak katılırlar. */
  var ortakHacimKurulu=0, ortakHacimEsz=0, ortakHacimAdet=0;
  ortakHacimSonuclar.forEach(function(d){
    ortakHacimKurulu+=d.guc*d.adet;
    ortakHacimEsz+=Math.round(mlzEszMustakil(d.guc))*d.adet;
    ortakHacimAdet+=d.adet;
  });
  var hpKurulu=0, hpEsz=0;
  hpanolar.forEach(function(p){ if(p.hata) return; hpKurulu+=p.kuruluGuc; hpEsz+=p.eszGuc; });

  topKuruluGuc+=asansorGuc+kuyuKurulu+ort.kuruluGuc+ortakHacimKurulu+hpKurulu;

  /* 2. kademe: tabloya giren toplam ve birim sayısı */
  var kademeliToplam=topDaireEszGuc+ort.eszGuc+ortakHacimEsz+kuyuEsz;
  /* Tablo yalnızca DAİRE sayısına göre okunur (EİTY m.57). Ortak mahal birim
     sayılırsa yük eklendikçe katsayı düşüp bina gücü azalıyordu. */
  var eszBirimSayisi=topDaire;
  var eszK=1, tabloEsz=kademeliToplam;
  /* 3. aşama: çarpansız ekler */
  var carpansizEk=asansorGuc+ort.motorGuc+hpEsz;
  if(isBina){
    eszK=mlzEszKatsayi(eszBirimSayisi);
    tabloEsz=Math.round(kademeliToplam*eszK);
    topEszGuc=tabloEsz+carpansizEk;
  } else {
    tabloEsz=daireSonuclar[0]?daireSonuclar[0].eszGuc:0;
    topEszGuc=tabloEsz;
  }

  /* Apartman daima üç fazlı beslenir (ortak pano ve daireler üç fazlıdır). */
  var trifaze=isBina||topEszGuc>5000;
  var voltaj=trifaze?400:220;
  /* Ana giris hatti akimi cosfi=0,9 kabulu (KCETAS baglanti hatti
     projelerindeki pratikle ortussun diye) ve 400V nominal gerilimle
     hesaplaniyor -- saha ornegi: 58.135 W / (1,732x400x0,9) = 93,3 A,
     onayli projedeki degerle birebir. */
  var MLZ_COSFI=0.9;
  var binaAkimT, binaAkim;   // T: yuvarlanmamış (seçimde), diğeri ekranda
  if(trifaze){binaAkimT=topEszGuc/(MLZ_K3*400*MLZ_COSFI);}else{binaAkimT=topEszGuc/(220*MLZ_COSFI);}
  binaAkim=Math.round(binaAkimT*10)/10;

  /* Daire panosu boyutları artık trifaze belirlendiğine göre kesinleştirilir
     (bkz. mlzDaireHesaplaTek içindeki not — RCD 2P/4P modül genişliği). */
  /* Daireler bina ile aynı fazdan beslenir (üç fazlı binada 4P). */
  var daireTri = trifaze;
  var panoHata=[];
  daireSonuclar.forEach(function(d){
    d.panoMod = mlzPanoModHesapla(d.mcbs.length, daireTri);
    if(d.panoMod===null) panoHata.push(d.tip);
  });
  ortakHacimSonuclar.forEach(function(d){
    d.panoMod = mlzPanoModHesapla(d.mcbs.length, MLZ.ortak_pano_trifaze);
    if(d.panoMod===null) panoHata.push(d.tip);
  });
  if(panoHata.length){
    mlzSinirGoster(panoHata.map(function(t){return mlzHtmlKacis(t)+': sigorta sayısı en büyük panoya ('+MLZ.pano_std[MLZ.pano_std.length-1]+' modül) sığmıyor. Oda veya priz sayısını azaltın ya da daireyi iki panoya bölün.';}));
    return;
  }

  // İç kolon — 3 faz + nötr + toprak (trifaze) ya da faz + nötr + toprak (mono)
  var kolonDamar=daireTri?'5':'3';
  var kolonSonuclar=[], hatHata=[], altSalter=0;
  var ortKat=isBina?mlzOrtalamaKat(topDaire,katSay):1;
  if(isBina){
    daireSonuclar.forEach(function(d){
      var dAkim=daireTri?d.eszGuc/(MLZ_K3*400*MLZ_COSFI):d.eszGuc/(220*MLZ_COSFI);
      /* Kesit EN ÜST kattaki daireye göre seçilir (en uzun hat); metraj ortalamadır. */
      var h=mlzHatSec({akim:dAkim,guc:d.eszGuc,metre:katSay*MLZ.kat_h+MLZ.kolon_ek,trifaze:daireTri,gd:MLZ.gd_kolon,minIn:MLZ.pano_giris_mcb_min,minKesit:MLZ.kolon_min});
      if(!h){ hatHata.push(d.tip+' daire kolonu'); return; }
      altSalter=Math.max(altSalter,h.In); d.hat=h; d.akimT=dAkim;
      var kM=Math.round((ortKat*MLZ.kat_h+MLZ.kolon_ek)*d.adet);
      kolonSonuclar.push({tip:d.tip,adet:d.adet,kesit:h.kesit,damar:kolonDamar,etiket:mlzDamarEtiket(h.kesit,daireTri),metre:kM,akim:Math.round(dAkim*10)/10,gd:h.gd});
    });
  } else {
    var dAkim=binaAkimT;
    var kM=MLZ.ic_kolon+(S.binaTip==='villa'?(S.katSay*MLZ.kat_h):0);
    var h=mlzHatSec({akim:dAkim,guc:topEszGuc,metre:kM,trifaze:trifaze,gd:MLZ.gd_kolon,minIn:MLZ.pano_giris_mcb_min,minKesit:MLZ.kolon_min});
    if(!h) hatHata.push('İç kolon');
    else {
      altSalter=h.In; daireSonuclar[0].hat=h; daireSonuclar[0].akimT=dAkim;
      kolonSonuclar.push({tip:'Kolon',adet:1,kesit:h.kesit,damar:kolonDamar,etiket:mlzDamarEtiket(h.kesit,trifaze),metre:Math.round(kM),akim:Math.round(dAkim*10)/10,gd:h.gd});
    }
  }

  /* ── EK KOLON / BESLEME HATLARI (ortak mahal, ortak hacim, harici pano, asansör) ──
     Daha önce kolon hattı hesabı SADECE daire bazlıydı; ortak mahal ve
     şarj panosu besleme hatları listeye hiç girmiyordu. Asansör besleme
     kolonu ise kuyu tesisat kablosuyla tek kalemde karışıyordu — artık
     ikisi ayrı ve açıkça etiketli kalemler. */
  var ekKolonlar=[], ortAkim=0, ortHat=null, asanHat=null, asSigorta=0;
  function ekHat(ad,akim,guc,metre,tri,gd,minIn,minKesit,carpan,yanmaz){
    var h=mlzHatSec({akim:akim,guc:guc,metre:metre,trifaze:tri,gd:gd,minIn:minIn,minKesit:minKesit});
    if(!h){ hatHata.push(ad); return null; }
    altSalter=Math.max(altSalter,h.In);
    ekKolonlar.push({ad:ad,damar:tri?'5':'3',kesit:h.kesit,etiket:mlzDamarEtiket(h.kesit,tri),
      metre:Math.ceil(metre*(carpan||1)),akim:Math.round(akim*10)/10,gd:h.gd,yanmaz:!!yanmaz});
    return h;
  }
  if(isBina){
    /* Ortak mahal panosu hidroforu/otopark aydınlatmasını da beslediği için
       pano akımı tesisat + motor yükünün toplamından hesaplanır. */
    /* Pano akımı FAZ BAZINDA: motorlar şebekeden çektikleri güçle, tek fazlı
       hatlar kendi fazlarında toplanır. (Eskiden motorun mil gücü alınıyor,
       giriş şalteri altındaki hidrofordan küçük kalabiliyordu.) */
    var ortTri=MLZ.ortak_pano_trifaze;
    ort.dagitik=false;
    if(mlzFazAkim(mlzOrtakFaz(ort))>25) ort.dagitik=true;
    if(ort.eszGuc+ort.motorGuc>0 && ort.ayriPano){
      var ortF=mlzOrtakFaz(ort);
      ort.motorlar.forEach(function(m){ if(m.motor) mlzFazMotor(ortF,m.kw*1000); else mlzFazEkle(ortF,m.kw*1000,MLZ_COSFI); });
      ortAkim=mlzFazAkim(ortF);
      ortHat=ekHat('Ortak mahal panosu',ortAkim,function(oran){ return mlzFazGuc(ortF,oran); },Math.round(katSay*MLZ.kat_h+MLZ.kolon_ek),ortTri,MLZ.gd_pano,MLZ.pano_giris_mcb_min,MLZ.ortak_kolon_min);
    }
    /* Hidrofor / otopark / diğer yük: pano ayrı olsa da olmasa da her birinin
       kendi hattı ve koruması vardır (monte yeri ADP ya da ortak pano). */
    ort.motorlar.forEach(function(m){
      m.akim=m.motor?mlzMotorAkim(m.kw*1000):m.kw*1000/(MLZ_K3*400*MLZ_COSFI);
      m.hat=ekHat(m.ad,m.akim,m.motor?MLZ_K3*400*m.akim*MLZ.motor_cosfi:m.kw*1000,MLZ.ortak_hat_m,true,m.motor?MLZ.gd_motor:MLZ.gd_pano,16,2.5);
    });
    ortakHacimSonuclar.forEach(function(oh){
      /* Tali pano üç fazlı olduğundan besleme hattı 5 damarlıdır. */
      var ohTriK=MLZ.ortak_pano_trifaze;
      var ohF=mlzFazYeni();
      mlzFazDagit(ohF, mlzBol(oh.prizGuc,oh.prizHat).concat(mlzBol(oh.lambaGuc,oh.lambaHat),oh.cihazlar.map(function(c){return c.watt;}))
        .map(function(w){return w*MLZ.emniyet;}), MLZ_COSFI);
      oh.hat=ekHat(oh.tip+' tali panosu',mlzFazAkim(ohF),function(oran){ return mlzFazGuc(ohF,oran); },MLZ.kat_h+MLZ.kolon_ek+10,ohTriK,MLZ.gd_pano,MLZ.pano_giris_mcb_min,MLZ.ortak_kolon_min,oh.adet);
    });
    hpanolar.forEach(function(p){
      if(p.hata){ hatHata.push(p.ad); return; }
      altSalter=Math.max(altSalter,p.mcb);
      ekKolonlar.push({ad:p.ad, damar:p.damar, kesit:p.kesit, etiket:mlzDamarEtiket(p.kesit,p.trifaze), metre:p.mesafe, akim:p.akim, gd:p.gd});
    });
    if(S.asansor){
      var asF=mlzFazYeni();
      mlzFazMotor(asF,asansorGuc); mlzFazEkle(asF,kuyuEsz,MLZ_COSFI,0);
      var asAkim=mlzFazAkim(asF);
      asanHat=ekHat('Asansör makine dairesi',asAkim,function(oran){ return mlzFazGuc(asF,oran); },Math.round(katSay*MLZ.kat_h+10),true,MLZ.gd_motor,MLZ.pano_giris_mcb_min,MLZ.asansor_min_kesit,1,true);
      /* NH sigorta da ana şalterin ALTINDAKİ bir korumadır; ana kademe seçilmeden belirlenir. */
      asSigorta=mlzStdSec(MLZ.sigorta_std,Math.max(asansorAkim*1.6,asAkim));
      altSalter=Math.max(altSalter,asSigorta);
    }
  }

  /* ── ANA BESLEME: kol akımı → TMŞ → kablo ──
       1) Kol akımı Ib = eş zamanlı güç / (√3 × 400 × cosφ)
       2) TMŞ akımı = Ib × 1,27 (kalkış payı)
       3) TMŞ (In) = bunu karşılayan en küçük standart kademe; ayrıca
          altındaki en büyük şalterin en az BİR KADEME ÜSTÜ (seçicilik)
       4) Kablo: Iz ≥ In ve gerilim düşümü ≤ sınır
     Onaylı proje: Ib=93,3A → 118,5A → TMŞ 125A → NYY 3×35/16 bakır. */
  /* EN YÜKLÜ FAZ: tek fazlı panolar (ör. araç şarjı) üç faza bölünmüş sayılmaz.
     Ana şalter hem kol akımı × 1,27'yi hem en yüklü fazın akımını taşır. */
  var fazAkimT=binaAkimT, fazGuc=topEszGuc;
  if(isBina){
    var anaF=mlzFazYeni(), ortPay=ort.eszGuc*eszK, kuyuPay=kuyuEsz*eszK;
    mlzFazEkle(anaF,tabloEsz-ortPay-kuyuPay,MLZ_COSFI);
    if(asansorGuc>0) mlzFazMotor(anaF,asansorGuc);
    ort.motorlar.forEach(function(m){ if(m.motor) mlzFazMotor(anaF,m.kw*1000); else mlzFazEkle(anaF,m.kw*1000,MLZ_COSFI); });
    hpanolar.forEach(function(p){ if(!p.hata&&p.trifaze) mlzFazEkle(anaF,p.eszGuc,1); });
    mlzFazDagit(anaF,hpanolar.filter(function(p){return !p.hata&&!p.trifaze;}).map(function(p){return p.eszGuc;}),1);
    mlzFazBirlestir(anaF,mlzOrtakFaz(ort,eszK));
    if(kuyuPay>0) mlzFazDagit(anaF,[kuyuPay],MLZ_COSFI);
    fazAkimT=mlzFazAkim(anaF); fazGuc=function(oran){ return Math.max(topEszGuc,mlzFazGuc(anaF,oran)); };
  }
  var tmsAkim=binaAkimT*MLZ.tms_emniyet;
  var tms=mlzStdSec(MLZ.tms_std,Math.max(tmsAkim,fazAkimT,altSalter+0.1));
  if(hatHata.length||tms===null||tms>MLZ_SINIR.tms.max){
    mlzSinirGoster((hatHata.length?hatHata.map(function(a){return mlzHtmlKacis(a)+': bu güç ve mesafede uygun kablo/koruma bulunamadı.';}):[])
      .concat((tms===null||tms>MLZ_SINIR.tms.max)?['Bina eş zamanlı gücü '+(topEszGuc/1000).toFixed(1).replace('.',',')+' kW; '+MLZ_SINIR.tms.max+' A ana şalter sınırını aşıyor. Bu ölçekte trafo ve elektrik projesi gerekir.']:[]));
    return;
  }
  var besMinAkim=tms, besM=Math.ceil(direkM+5);

  /* ── OTOMATİK DÜZELTMELER ── kesit seçimi programın işidir:
       1) Havai hat yetmiyorsa (bakır NYM en fazla 10mm²; alüminyum AER
          tablosu) hat yeraltına çevrilir.
       2) Alüminyumun en büyük kesiti yetmiyorsa bakıra geçilir. */
  var otoHat=null, otoMalzeme=null;
  var besleme=mlzBeslemeSec(besMinAkim,S.hatTip,S.kolonMat,trifaze,fazGuc,besM);
  if(!besleme && S.hatTip==='havai'){
    otoHat=true;
    besleme=mlzBeslemeSec(besMinAkim,'yeralti',S.kolonMat,trifaze,fazGuc,besM);
  }
  if(!besleme && S.kolonMat==='aluminyum'){
    otoMalzeme={eskiLabel:'NAYY',eskiA:mlzKabloTablosu('ana',true).slice(-1)[0].a};
    besleme=mlzBeslemeSec(besMinAkim,'yeralti','bakir',trifaze,fazGuc,besM);
  }
  if(!besleme){ mlzSinirGoster(['Ana besleme: bu güç ve '+besM+' m mesafede '+tms+' A şaltere uygun tek kablo yok (akım tablosu: '+mlzDosemeAd()+'). Paralel kablo veya bara için elektrik projesi gerekir.']); return; }

  /* Ortak alan metrajı artık kat sayısından değil, kullanıcının girdiği
     armatür/priz sayısından türetilir (5b adımı). */
  var ortakK15=0,ortakLamba=0,ortakAnahtar=0,ortakPrizK=0;
  if(isBina){
    ortakLamba=ort.lamba;
    ortakK15=Math.round(ort.lamba*MLZ.ortak_kablo_sorti);
    /* Panodan katlara çıkan aydınlatma linyesi en az 2,5 mm² olmalıdır (EİTY m.52/d);
       1,5 mm² yalnızca lamba sortisinde kullanılır. */
    ortakPrizK=Math.round(ort.priz*MLZ.kablo_priz*mesafeOlcek+ort.lambaHat*katSay*MLZ.kat_h);
    ortakAnahtar=1;
  }

  // Diyafon
  /* Diyafon KABLOLARI "Kablolar" bölümünde listelenir (bütün kablolar tek
     yerde toplansın diye); bu tabloda yalnızca cihazlar kalır. */
  var diyMalz=[], diyKablolar=[];
  /* Her daire kendi müstakil hattıyla, bulunduğu kattan giriş katına iner. */
  var diyKabloM=isBina?mlzDiyafonKabloM(topDaire,katSay,MLZ.diyafon_giris_pay):8;
  if(S.diyafon==='zil'){
    diyMalz.push(
      {m:'Kapı zili',a:isBina?topDaire:1},
      {m:'Zil butonu',a:isBina?topDaire:1}
    );
    diyKablolar.push(['NYM 2×0.75mm² · zil hattı, daire başı müstakil',diyKabloM+' m']);
  } else if(S.diyafon==='ahize'){
    diyMalz.push(
      {m:'Dış panel / giriş ünitesi',a:1},
      {m:'Güç kaynağı / PSU',a:1},
      {m:'İç ünite ahize',a:isBina?topDaire:1},
      {m:'Zil butonu (light buton, bas-çek) · daire başı',a:isBina?topDaire:1}
    );
    diyKablolar.push(['DT8 kablo · diyafon, daire başı müstakil hat',diyKabloM+' m']);
  } else {
    diyMalz.push(
      {m:'Dış panel · kameralı',a:1},
      {m:'Güç kaynağı / PSU',a:1},
      {m:'İç ünite monitör',a:isBina?topDaire:1},
      {m:'Zil butonu (light buton, bas-çek) · daire başı',a:isBina?topDaire:1}
    );
    diyKablolar.push(['CAT6 kablo · diyafon sinyal, daire başı müstakil hat',diyKabloM+' m']);
    diyKablolar.push(['NYM 2×0.75mm² · diyafon besleme, daire başı müstakil hat',diyKabloM+' m']);
  }

  // Kamera
  var kamMalz=[];
  if(S.kamera>0){
    kamMalz.push(
      {m:'IP Kamera',a:S.kamera},
      {m:'RJ45 konnektör',a:S.kamera*MLZ.kam_kon},
      {m:'Kamera montaj buatı',a:S.kamera*MLZ.kam_buat},
      {m:'Talep edilen kayıt süresi',a:S.kameraGun+' gün'}
    );
  }

  // Max iç tesisat akımı
  var maxIcAkim=0, maxIcCihaz='Priz hattı (16A)';
  tumCihazlar.forEach(function(c){var ca=c.watt/220;if(ca>maxIcAkim){maxIcAkim=ca;maxIcCihaz=c.ad;}});
  if(maxIcAkim<16){maxIcAkim=16;maxIcCihaz='Priz hattı';}
  maxIcAkim=Math.round(maxIcAkim*10)/10;

  /* ═══ SONUÇ HTML ═══ */
  var html='';
  /* TEK KAYNAK: her tablo hem ekrana basılır hem raporBolumler'e yazılır.
     PDF bu listeden üretilir — böylece ekran ile PDF arasında etiket ya da
     bölüm farkı oluşamaz. opt.pdfHaric: PDF'e girmesin; opt.pdfBaslik:
     ekranda başlık akordiyonda olduğu için PDF'te kullanılacak ad. */
  var raporBolumler=[];
  function tbl(baslik,rows,opt){
    opt=opt||{};
    if(!opt.pdfHaric) raporBolumler.push({baslik:(opt.pdfBaslik||baslik||''),rows:rows});
    var t='<div class="mlz-sonuc-grup">'+(baslik?('<div class="mlz-sonuc-baslik">'+baslik+'</div>'):'')+'<table class="mlz-sonuc-tablo"><tbody>';
    rows.forEach(function(r){t+='<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>';});
    return t+'</tbody></table></div>';
  }

  // Özet
  html+='<div class="mlz-ozet-kutu">';
  html+='<div class="mlz-ozet-item"><div class="mlz-ozet-val">'+(topKuruluGuc/1000).toFixed(1)+'</div><div class="mlz-ozet-lbl">Kurulu Güç (kW)</div></div>';
  html+='<div class="mlz-ozet-item"><div class="mlz-ozet-val">'+(topEszGuc/1000).toFixed(1)+'</div><div class="mlz-ozet-lbl">Eş Zamanlı (kW)</div></div>';
  html+='<div class="mlz-ozet-item"><div class="mlz-ozet-val">'+binaAkim+'</div><div class="mlz-ozet-lbl">Besleme Akımı (A)</div></div>';
  html+='<div class="mlz-ozet-item"><div class="mlz-ozet-val">'+tms+'</div><div class="mlz-ozet-lbl">TMŞ (A)</div></div>';
  if(isBina) html+='<div class="mlz-ozet-item"><div class="mlz-ozet-val">'+topDaire+'</div><div class="mlz-ozet-lbl">Toplam Daire (adet)</div></div>';
  html+='<!--OZETKABLO-->';
  html+='</div>';
  html+='<div class="mlz-uyari"><strong>Ön hesaptır.</strong> Adet ve metrajlar girdiğiniz bilgilerden ve genel katsayılardan tahmin edilir. Sipariş vermeden önce keşifle doğrulanmalıdır.</div>';
  var hazirDaire=S.daireTipleri.filter(function(d){return mlzKonutMu(d)&&mlzVarsayilanMi(d);});
  if(S.binaTip!=='villa'&&hazirDaire.length) html+='<div class="mlz-uyari"><strong>Hazır değerler kullanıldı:</strong> '+hazirDaire.map(function(d){return mlzHtmlKacis(d.tip);}).join(', ')+' için oda, priz ve armatür sayılarını değiştirmediniz ve ek cihaz seçmediniz. Dairenize göre düzeltip yeniden hesaplayın.</div>';
  if(isBina&&topDaire<katSay) html+='<div class="mlz-uyari"><strong>Daire sayısını kontrol edin:</strong> '+katSay+' katlı bina için toplam '+topDaire+' daire girdiniz.</div>';
  /* Bundan sonrası akordiyon bölümlerine ayrılır. İşaretleyici biçimi:
     @@B|<açık mı>|<başlık>@@ — başlık boşsa o parça akordiyon dışında,
     her zaman görünür olarak basılır. */
  html+='@@B|0|📐 Eş Zamanlılık Hesap Dökümü@@';

  /* ── EŞ ZAMANLILIK HESAP DÖKÜMÜ ──
     Zincirin her adımı ayrı satır: hangi birim hangi kademeden geçti,
     tablo katsayısı hangi birim sayısından geldi, hangi yükler çarpansız
     eklendi ve TMŞ nasıl seçildi. */
  var eszDokum=[];
  /* Türkçe ondalık ayracı: sayılar virgüllü gösterilir. */
  function nvir(v,b){ return v.toFixed(b===undefined?2:b).replace('.',','); }
  function kw(v){ return nvir(v/1000)+' kW'; }
  if(isBina){
    daireSonuclar.forEach(function(d){
      eszDokum.push([d.tip+' daire ×'+d.adet+' — kurulu '+kw(d.guc)+'/daire → kademeli (0,60/0,40) '+kw(d.eszGuc)+'/daire',
        kw(d.eszGuc*d.adet)]);
    });
    if(ort.tesisatGuc>0) eszDokum.push(['Ortak mahal tesisatı — kurulu '+kw(ort.tesisatGuc)+' → kademeli', kw(ort.eszGuc)]);
    ortakHacimSonuclar.forEach(function(oh){
      eszDokum.push([oh.tip+(oh.adet>1?' ×'+oh.adet:'')+' — kurulu '+kw(oh.guc)+' → kademeli',
        kw(Math.round(mlzEszMustakil(oh.guc))*oh.adet)]);
    });
    if(kuyuEsz>0) eszDokum.push(['Asansör kuyusu aydınlatma ve priz — kurulu '+kw(kuyuKurulu)+' → kademeli', kw(kuyuEsz)]);
    eszDokum.push(['<strong>1. kademe toplamı</strong>','<strong>'+kw(kademeliToplam)+'</strong>']);
    eszDokum.push(['2. kademe — '+eszBirimSayisi+' daire → tablo katsayısı '+nvir(eszK), '<strong>'+kw(tabloEsz)+'</strong>']);
    if(asansorGuc>0) eszDokum.push(['+ Asansör motoru (çarpansız)',kw(asansorGuc)]);
    if(ort.motorGuc>0) eszDokum.push(['+ Hidrofor / otopark / diğer ortak motor yükü (çarpansız)',kw(ort.motorGuc)]);
    hpanolar.forEach(function(p){
      eszDokum.push(['+ '+p.ad+' (çarpansız'+(p.esz<1?(', eş zamanlılık '+nvir(p.esz)):'')+')',kw(p.eszGuc)]);
    });
    eszDokum.push(['<strong>Bina eş zamanlı gücü</strong>','<strong>'+kw(topEszGuc)+'</strong>']);
    eszDokum.push(['Kol akımı = '+kw(topEszGuc)+' / ('+(trifaze?'√3 × 400V':'220V')+' × cosφ '+nvir(MLZ_COSFI)+')',nvir(binaAkim,1)+' A']);
    eszDokum.push(['En yüklü faz akımı (tek fazlı yükler kendi fazında, motorlar etiket akımıyla)',nvir(fazAkimT,1)+' A']);
    eszDokum.push(['TMŞ akımı = kol akımı × '+nvir(MLZ.tms_emniyet)+' (kalkış payı)',nvir(tmsAkim,1)+' A']);
    eszDokum.push(['<strong>Seçilen TMŞ</strong> (standart ≥ '+nvir(Math.max(tmsAkim,fazAkimT),1)+'A ve alttaki '+altSalter+'A korumanın üstü)','<strong>'+tms+' A</strong>']);
    eszDokum.push(['Ana besleme kablosu (Iz ≥ TMŞ)',besleme.label+' — '+besleme.a+' A · gerilim düşümü %'+nvir(besleme.gd)]);
    eszDokum.push(['Taban oturumu → kablo mesafe ölçeği',
      tA+'×'+tB+' m = '+girilenAlan+' m²'+(tabanUyari?(' → '+kullanilanAlan+' m² alt sınır'):'')+
      ' · ölçek '+nvir(mesafeOlcek)]);
    html+=tbl('',eszDokum,{pdfHaric:true});
  }

  /* ══ PANO & KORUMA MALZEMELERİ — BİRLEŞİK LİSTE ══
     GENEL KURAL: aynı malzeme listede İKİ KEZ yazılmaz. ADP gövdesi, kolon
     hattı koruma elemanları, ortak mahal/ortak hacim/harici pano/asansör
     korumaları ve daire panosu içi kalemler TEK listede toplanır: her
     malzeme bir satırdır, adetleri toplanır, hangi noktalarda kullanıldığı
     aynı satırda not olarak gösterilir. Böylece "4P MCB 32A" hem daire
     kolonunda hem ortak mahal girişinde geçtiğinde iki ayrı satır değil,
     tek satır ve toplam adet çıkar. */
  var panoHar={}, panoSira=[], panoListe=[];
  function pano(malzeme, adet, yer){
    adet=Math.round(adet||0);
    if(adet<=0) return;
    var k='#'+malzeme;
    if(!panoHar[k]){ panoHar[k]={malzeme:malzeme, adet:0, yer:[]}; panoSira.push(k); }
    panoHar[k].adet+=adet;
    if(yer) panoHar[k].yer.push(yer+(adet>1?(' ×'+adet):''));
  }

  // — ADP gövdesi ve sayaçlar (sayaçlar da tipine göre tek satırda birleşir)
  var ekSayac=(isBina?1:0)+hpanolar.length+((S.asansor&&isBina)?1:0);
  /* Kofre ile ADP AYRI kalemlerdir: kofre muhafazadır, sayaç adedi ADP
     panosunun ölçüsünü belirler ve ADP kofrenin ÜSTÜNE monte edilir. Sayaç adedi = daire + ortak alan + her harici pano + asansör. */
  pano('ADP panosu — '+(topDaire+ekSayac)+' sayaçlı',1,'sayaç ve koruma elemanları');
  pano('Kofre',1,'bina ana giriş');
  pano('TMŞ '+tms+'A',1,'ana giriş');
  pano('Sayaç ('+(daireTri?'3 Faz':'Monofaze')+')',topDaire,'daire');
  if(isBina) pano('Sayaç ('+(MLZ.ortak_pano_trifaze?'3 Faz':'Monofaze')+')',1,'ortak alan');
  hpanolar.forEach(function(p){ pano('Sayaç ('+(p.trifaze?'3 Faz':'Monofaze')+')',1,p.ad); });
  if(S.asansor && isBina) pano('Sayaç (3 Faz)',1,'asansör');

  // — daire kolonu koruması
  daireSonuclar.forEach(function(d){
    pano(mlzSalterAd(d.hat,daireTri), d.adet, 'daire kolonu '+d.tip);
    pano(mlzRcdAd(d.hat.In,daireTri,'300mA'), d.adet, 'daire kolonu '+d.tip);
  });

  if(isBina){
    // — ortak mahal panosu
    /* Ortak mahal panosu üç fazlıdır: giriş 4P, hatlar fazlara dağıtılır
       (L1 priz, L2 aydınlatma). Priz hatları tek bir 4P 30mA RCD altında
       toplanır — hat başına ayrı RCD konmaz. */
    var ortTriK=MLZ.ortak_pano_trifaze;
    var ortYer=ort.ayriPano?'ortak mahal panosu':'ortak mahal (ADP içinden)';
    if((ort.eszGuc+ort.motorGuc)>0 && ort.ayriPano){
      pano(mlzSalterAd(ortHat,ortTriK),1,'ortak mahal panosu girişi');
      pano(mlzRcdAd(ortHat.In,ortTriK,'300mA'),1,'ortak mahal panosu girişi');
    }
    ort.motorlar.forEach(function(m){
      pano(mlzSalterAd(m.hat,true),1,m.ad);
      if(!ort.ayriPano) pano(mlzRcdAd(m.hat.In,true,'300mA'),1,m.ad);
      if(m.motor) pano(mlzMotorKorumaAd(m.akim),1,m.ad+' motoru');
    });
    if(ort.prizHat>0){
      /* RCD, önündeki şalterden küçük olamaz; ayrı pano yoksa altındaki hatların bir fazdaki toplamını taşır. */
      pano(mlzRcdAd(ort.ayriPano?ortHat.In:Math.ceil(ort.prizHat/(ort.dagitik?3:1))*16,ortTriK,'30mA'),1,ortYer+' priz hatları');
      pano('1P MCB 16A',ort.prizHat,ortYer+' priz hattı'+(ort.dagitik?'':' (L1)'));
    }
    if(ort.lambaHat>0) pano('1P MCB 10A',ort.lambaHat,ortYer+' aydınlatma hattı'+(ort.dagitik?'':' (L2)'));

    // — bodrum / ortak hacimler (her biri kendi tali panosuyla)
    /* Bodrum/ortak hacim tali panoları da üç fazlıdır: giriş 4P, priz
       hatları TEK bir 4P 30mA RCD altında toplanıp fazlara dağıtılır
       (L1 priz, L2 aydınlatma) — her hat için ayrı 2P RCD konmaz. */
    var ohTri=MLZ.ortak_pano_trifaze;
    ortakHacimSonuclar.forEach(function(oh){
      pano('Sıva altı tali pano '+oh.panoMod+' modül',oh.adet,oh.tip);
      pano(mlzSalterAd(oh.hat,ohTri),oh.adet,oh.tip+' tali panosu girişi');
      pano(mlzRcdAd(oh.hat.In,ohTri,'300mA'),oh.adet,oh.tip+' tali panosu girişi');
      /* Sigortalar tek kaynaktan: hacmin kendi devre listesi (cihazlar dahil). */
      if(oh.prizHat>0||oh.cihazlar.length) pano(mlzRcdAd(oh.hat.In,ohTri,'30mA'),oh.adet,oh.tip+' priz ve cihaz hatları');
      if(oh.lambaHat>0) pano('1P MCB 10A',oh.lambaHat*oh.adet,oh.tip+' aydınlatma hattı');
      if(oh.prizHat>0) pano('1P MCB 16A',oh.prizHat*oh.adet,oh.tip+' priz hattı');
      oh.mcbs.slice(oh.lambaHat+oh.prizHat).forEach(function(m){ pano('1P MCB '+m.a,oh.adet,oh.tip+' '+m.acl); });
    });

    // — harici panolar (kalemler kullanıcı girdisinden türer, şablon yok)
    hpanolar.forEach(function(p){
      pano('Sıva üstü pano IP54',1,p.ad);
      pano(mlzSalterAd(p.hat,p.trifaze),1,p.ad+' girişi');
      pano(p.rcd,1,p.ad+' girişi');
    });

    // — asansör
    if(S.asansor){
      pano(mlzSalterAd(asanHat,true),1,'asansör panosu girişi');
      pano(mlzRcdAd(asanHat.In,true,'300mA'),1,'asansör panosu girişi');
      pano(mlzMotorKorumaAd(asansorAkim),1,'asansör motoru');
      pano('Besleme sigortası NH/gG '+asSigorta+'A + taşıyıcı',3,'asansör beslemesi');
      pano(mlzRcdAd(asanHat.In,false,'30mA'),1,'kuyu priz/aydınlatma hattı');
      pano('1P MCB 16A',asanKuyu.prizHat,'kuyu priz hattı');
      pano('1P MCB 10A',asanKuyu.lambaHat,'kuyu aydınlatma hattı');
    }
  }

  // — daire panoları (pano kutusu + iç koruma; tipler arası aynı kalem birleşir)
  daireSonuclar.forEach(function(d){
    pano('Sıva altı daire panosu '+d.panoMod+' modül',d.adet,d.tip);
    /* 30 mA röle: daire akımı 25 A'i aşmıyorsa KCETAŞ'ın istediği 25 A yazılır. */
    pano(d.akimT<=MLZ.daire_rcd?((daireTri?'4P':'2P')+' RCD '+MLZ.daire_rcd+'A 30mA'):mlzRcdAd(d.hat.In,daireTri,'30mA'),d.adet,d.tip+' daire panosu girişi');
    var mcbGrup={};
    d.mcbs.forEach(function(m){
      var ampVal=parseInt(m.a);
      var key=(ampVal>25?'25A':m.a);
      mcbGrup[key]=(mcbGrup[key]||0)+1;
    });
    Object.keys(mcbGrup).forEach(function(k){
      pano('1P MCB '+k, mcbGrup[k]*d.adet, d.tip+' daire panosu');
    });
  });

  panoSira.forEach(function(k){ panoListe.push(panoHar[k]); });
  mlzPanoSirala(panoListe);
  html+='@@B|1|⚡ Pano & Koruma Malzemeleri@@';
  var panoRows=[], sonGrup=0;
  panoListe.forEach(function(p){
    if(p.grup!==sonGrup){
      sonGrup=p.grup;
      panoRows.push(['<span class="mlz-grup-bas">'+(MLZ_PANO_GRUP_AD[p.grup]||'Diğer')+'</span>','']);
    }
    var yer=p.yer.length
      ? '<span style="display:block;font-size:.85em;opacity:.75">'+p.yer.join(' · ')+'</span>'
      : '';
    panoRows.push([p.malzeme+yer, p.adet+' adet']);
  });
  html+=tbl('',panoRows,{pdfBaslik:'Pano & Koruma Malzemeleri'});
  html+='<div>ℹ️ Aynı malzeme listede yalnızca bir kez yer alır; adetler toplanmış, kullanım noktaları satır altında belirtilmiştir. Toplam sayaç: '+(topDaire+ekSayac)+' adet. ADP ve kolon hattı şalterleri '+MLZ.adp_kesme_kap+' kesme kapasitelidir; daire panosu içi 1P MCB\'ler standart konut tipidir. Daire panosundaki 25 A 30 mA röle KCETAŞ proje kabulüne göre yazılmıştır. Rölenin kendisi aşırı akım koruması yapmaz; önündeki şalterle uyumu projede kontrol edilir.</div>';

  // Kablolar — besleme & kolon
  var kabloRows=[];
  kabloRows.push([besleme.label+' — ana besleme', besM+' m (hat boyu + 5 m bağlantı payı) · TMŞ '+tms+'A / taşıma '+besleme.a+'A · gerilim düşümü %'+nvir(besleme.gd)]);
  kolonSonuclar.forEach(function(k){
    kabloRows.push(['NYY '+k.etiket+' (iç kolon — '+k.tip+')',k.metre+' m · en uzak nokta gerilim düşümü %'+nvir(k.gd)]);
  });
  ekKolonlar.forEach(function(k){
    var etiket=k.yanmaz
      ? ('N2XH FE180 '+k.etiket+' (yangına dayanıklı) — '+k.ad+' besleme kolonu')
      : ('NYY '+k.etiket+' — '+k.ad+' besleme hattı');
    kabloRows.push([etiket, k.metre+' m · '+nvir(k.akim,1)+'A · gerilim düşümü %'+nvir(k.gd)]);
  });
  html+='@@B|0|🔌 Kablolar@@';
  html+=tbl('Ana besleme & kolon hatları',kabloRows);
  html+='<div>ℹ️ Kablo akım tablosu: <strong>'+mlzDosemeAd()+'</strong>. Gerçek döşeme farklıysa “Besleme hattı” bölümündeki tablo seçimini değiştirin.</div>';
  /* Hesap koşulu ve otomatik değişiklikler: ekran ve PDF aynı metni kullanır. */
  var hesapNot=['Kablo akım tablosu: '+mlzDosemeAd()+'. Tablo değişirse kesitler değişir.'];
  function notEkle(sinif,metin){ html+='<div'+(sinif?' class="'+sinif+'"':'')+'>'+metin+'</div>'; hesapNot.push(metin); }
  if(otoHat){
    notEkle('','ℹ️ Dış hat <strong>yeraltına çevrildi</strong>: havai kablo '+tms+'A şalteri ya da bu mesafedeki gerilim düşümünü karşılamıyor (havai bakır sınırı '+MLZ.havai_maks_kesit+'mm²). Listeye '+besleme.label+' yazıldı.');
  }
  if(otoMalzeme){
    notEkle('','ℹ️ Ana besleme <strong>bakıra çevrildi</strong>: '+tms+'A şalter ve '+besM+' m mesafe için uygun alüminyum kesit yok (en büyüğü '+otoMalzeme.eskiA+'A). Listeye '+besleme.label+' — '+besleme.a+'A yazıldı.');
  }

  // Kablolar — daire içi (tek damarlı, renk kodlu tesisat teli)
  var dicRows=[];
  var topK15=0,topK25=0,topK4=0,topBoru=0,topBuat=0,topPriz=0,topIslak=0,topLamba=0,topAnahtar=0,topTV=0,topData=0;
  var topKirmizi15=0,topMavi15=0,topKirmizi25=0,topMavi25=0,topSariyesil25=0,topKahve25=0,topSiyah25=0,topMavi4=0,topSariyesil4=0;
  var topAnahtarKasa=0,topAnahtarUclu=0,topAnahtarIkili=0,topAnahtarTekli=0,topMustakilPriz=0;
  /* Bodrum/ortak hacimler konut sayılmaz ama MALZEMELERİ normal hesaplanır —
     metraj/sayım toplamlarına daireler gibi katılırlar. */
  var tumIcSonuclar=daireSonuclar.concat(ortakHacimSonuclar);
  tumIcSonuclar.forEach(function(d){
    topK15+=d.k15*d.adet; topK25+=d.k25*d.adet; topK4+=d.k4*d.adet;
    topBoru+=d.boru*d.adet; topBuat+=d.buat*d.adet;
    topPriz+=d.priz*d.adet; topIslak+=d.islakPriz*d.adet;
    topLamba+=d.lamba*d.adet; topAnahtar+=d.anahtarToplam*d.adet;
    topAnahtarKasa+=d.anahtarKasa*d.adet; topAnahtarUclu+=d.anahtarUclu*d.adet;
    topAnahtarIkili+=d.anahtarIkili*d.adet; topAnahtarTekli+=d.anahtarTekli*d.adet;
    topMustakilPriz+=d.cihazSayisi*d.adet;
    topTV+=(d.tv||0)*d.adet; topData+=(d.data||0)*d.adet;
    topKirmizi15+=d.kirmizi15*d.adet; topMavi15+=d.mavi15*d.adet;
    topKirmizi25+=d.kirmizi25*d.adet; topMavi25+=d.mavi25*d.adet;
    topSariyesil25+=d.sariyesil25*d.adet; topKahve25+=d.kahve25*d.adet; topSiyah25+=d.siyah25*d.adet;
    topMavi4+=d.mavi4*d.adet; topSariyesil4+=d.sariyesil4*d.adet;
  });
  if(topK15>0){
    dicRows.push(['🔴 NYA 1.5mm² Kırmızı · aydınlatma faz',topKirmizi15+' m']);
    dicRows.push(['🔵 NYA 1.5mm² Mavi · aydınlatma nötr',topMavi15+' m']);
  }
  if(topK25>0){
    dicRows.push(['🔴 NYA 2.5mm² Kırmızı · priz faz',topKirmizi25+' m']);
    dicRows.push(['🔵 NYA 2.5mm² Mavi · nötr',topMavi25+' m']);
    dicRows.push(['🟡 NYA 2.5mm² Sarı-Yeşil · toprak',topSariyesil25+' m']);
    if(topSiyah25>0) dicRows.push(['⚫ NYA 2.5mm² Siyah · linye faz',topSiyah25+' m']);
    if(topKahve25>0) dicRows.push(['🟤 NYA 2.5mm² Kahve · müstakil priz faz',topKahve25+' m']);
  }
  if(topK4>0){
    dicRows.push(['🟤 NYA 4mm² Kahve · büyük cihaz faz',topK4+' m']);
    dicRows.push(['🔵 NYA 4mm² Mavi · büyük cihaz nötr',topMavi4+' m']);
    dicRows.push(['🟡 NYA 4mm² Sarı-Yeşil · büyük cihaz toprak',topSariyesil4+' m']);
  }
  /* Zayıf akım — TV (RG6): taban uzunluk 18m daire içi + 7m kendi kutusuna
     geçiş = 25m (her nokta için, kata bakılmaksızın), artı binada TEK bir
     dikey şaft hattı payı (diyafon/kamera hesabındaki saftKabloM ile aynı
     mantık — her nokta kendi tam şaft mesafesiymiş gibi ayrı ayrı çarpılmaz,
     bu önceden 5 kat×10 daire için 370m gibi gerçek dışı şişirmeye yol
     açıyordu; doğrusu 250-270m aralığı). RG6/TV dağıtımı ve şaftı Bircan
     Elektrik'in kendi kapsamındadır, bu yüzden katEk burada kalır.

     Zayıf akım — Data (CAT6): sadece daire İÇİ kablolamayı temsil eder
     (taban uzunluk, kat/şaft payı YOK). Bina girişine kadar olan omurga
     fiber optiktir ve şaft/kolon hattı + daire içi sonlandırma cihazının
     kurulumu telekom operatörü tarafından yapılır — bu, Bircan Elektrik'in
     malzeme listesi kapsamı dışındadır.

     Not: taban uzunluklar (zayif_baz/data_baz) bina taban ölçüsü ölçeğine
     (mesafeOlcek) BAĞLANMAZ — bu daha önce denenmiş ama sahada doğrulanmış
     270m'lik referans değeri (10 daire, 5 kat) 402m'ye şişirdiği için geri
     alındı. Zayıf akım kablosu güç devrelerinden farklı olarak genelde
     hazır kanal/şaft güzergahından sabit bir rotayla gider, priz/aydınlatma
     hatları gibi oda oda duvar mesafesine bağlı büyümez.

     Telekom omurga hattı (bina girişi/telekom kutusu → dairenin ONT/modem
     noktası): telekom_kutu(8m, daire-şaft arası) + telekom_kat_pay×kat
     sayısı(4m/kat, şaft) + telekom_daire_ici(5m, daireye giriş). Daire
     başına BİR hat olduğundan topDaire ile çarpılır. İnternet altyapısı
     seçimine göre bu hat FİBER (sadece fiber / fiber+cat6) ya da CAT6
     (fiber yok — VDSL/ADSL) olarak listelenir; fiber+cat6 senaryosunda
     ikisi de aynı güzergahı paralel kat eder (biri yedek/aktarım hattı).
     Bu omurga, dairenin kendi ONT/modem noktasına kadardır — oradan
     dairedeki data prizlerine dağıtım (topData×data_baz) ayrı ve HER
     senaryoda geçerlidir (fiber olsun olmasın, modem sonrası dağıtım
     her zaman CAT6'dır). */
  var telekomKat=S.binaTip==='villa'?S.katSay:(isBina?katSay:1);
  var telekomOrtKat=isBina?ortKat:(telekomKat+1)/2;   // ortalama kat (zemin 1, en üst katSay)
  var telekomOmurgaM=Math.round(MLZ.telekom_kutu+MLZ.telekom_kat_pay*telekomOrtKat+MLZ.telekom_daire_ici);
  var fiberVarMi=(S.internetAltyapi==='fiber_tek'||S.internetAltyapi==='fiber_cat6');
  var cat6OmurgaVarMi=(S.internetAltyapi==='yok'||S.internetAltyapi==='fiber_cat6');

  var fiberMetraj=fiberVarMi?Math.round(telekomOmurgaM*topDaire):0;
  var dataIcMetraj=topData>0?Math.round(topData*MLZ.data_baz):0;
  var dataOmurgaMetraj=cat6OmurgaVarMi?Math.round(telekomOmurgaM*topDaire):0;
  var dataMetraj=dataIcMetraj+dataOmurgaMetraj;

  /* Bodrum/ortak hacim noktaları girişe bir kat uzaktır; daire katı ortalaması uygulanmaz. */
  var hacimTV=0; ortakHacimSonuclar.forEach(function(o){ hacimTV+=(o.tv||0)*o.adet; });
  var katEk=0;
  if(S.binaTip==='villa') katEk=Math.round(S.katSay*MLZ.kat_h);
  /* Apartmanda her TV noktası santrale KENDİ hattıyla gelir; dikey yol katla
     büyür. 5 kat / 15 nokta: 15 × (7,5 + 3,5×3) = 270 m saha referansı korunur. */
  var tvMetraj=topTV>0?Math.round(isBina?(topTV-hacimTV)*(MLZ.tv_yatay+MLZ.kat_h*ortKat)+hacimTV*(MLZ.tv_yatay+MLZ.kat_h):topTV*MLZ.zayif_baz+katEk):0;
  if(tvMetraj>0) dicRows.push(['RG6 kablo · TV / uydu',tvMetraj+' m']);
  if(fiberMetraj>0) dicRows.push(['Fiber optik kablo · telekom kutusu → daire',fiberMetraj+' m']);
  if(dataMetraj>0){
    var dataAciklama=cat6OmurgaVarMi
      ? 'CAT6 kablo · omurga + daire içi'
      : 'CAT6 kablo · daire içi dağıtım';
    dicRows.push([dataAciklama,dataMetraj+' m']);
  }
  var ohAdet=0; ortakHacimSonuclar.forEach(function(o){ohAdet+=o.adet;});
  html+=tbl('Daire içi tesisat — toplam ×'+topDaire+' daire'+(ohAdet>0?' + '+ohAdet+' ortak hacim':''),dicRows);
  if(tabanUyari){
    notEkle('mlz-uyari','📐 <strong>Taban oturumu küçük girilmiş:</strong> '+tabanDaireKat+' daire/kat için en az '+minTaban+' m² gerekir ('+MLZ.min_daire_oturum+' m² × daire), siz '+girilenAlan+' m² girdiniz. Kablo metrajı '+kullanilanAlan+' m² üzerinden hesaplandı — bina ölçüsünü 1. adımdan düzeltin.');
  }
  /* Diyafon/zil hattı daire İÇİ tesisat değildir: şaftta iner ve giriş
     katında ortak alanda toplanır — bu yüzden ortak alan kabloları
     başlığı altında listelenir. */
  var oakRows=[];
  if(isBina){
    oakRows.push(['NYM 3×1.5mm² · ortak alan aydınlatma sortisi',ortakK15+' m']);
    if(ortakPrizK>0) oakRows.push(['NYM 3×2.5mm² · ortak alan aydınlatma linyesi ve priz',ortakPrizK+' m']);
  }
  if(S.kamera>0) oakRows.push(['CAT6 kablo · güvenlik kamerası, kamera başı '+MLZ.kam_kablo+' m',(S.kamera*MLZ.kam_kablo)+' m']);
  diyKablolar.forEach(function(r){ oakRows.push(r); });
  if(oakRows.length>0) html+=tbl(isBina?'Ortak alan kabloları':'Zil / diyafon ve kamera kabloları',oakRows);

  /* ── ÖZET KUTUSU KABLO KUTUCUKLARI ──
     Renk ayrımı yapılmadan kesit bazında toplam. Kolon ve tali pano
     besleme hatları TEK kalemde toplanır; asansörün yangına dayanıklı
     N2XH FE180 hattı farklı bir malzeme olduğundan bu toplama GİRMEZ,
     kendi kutucuğunda gösterilir. */
  var oz15=topKirmizi15+topMavi15;
  var oz25=topKirmizi25+topMavi25+topSariyesil25+topKahve25+topSiyah25;
  var oz4=topK4+topMavi4+topSariyesil4;
  var ozKolon=0, ozYanmaz=0;
  kolonSonuclar.forEach(function(k){ ozKolon+=k.metre; });
  ekKolonlar.forEach(function(k){ if(k.yanmaz) ozYanmaz+=k.metre; else ozKolon+=k.metre; });
  var ozKablo='';
  function ozKutu(deger,etiket){
    return '<div class="mlz-ozet-item"><div class="mlz-ozet-val">'+deger+
      '</div><div class="mlz-ozet-lbl">'+etiket+'</div></div>';
  }
  /* Her kablo kutucuğunda BÜYÜK sayı metrajdır, kablo cinsi ve kesiti
     etikette yazar — böylece hepsi aynı okuma düzeninde kalır. */
  /* Kablo cinsi SEÇİLEN kablodan okunur (otomatik hat/malzeme geçişi
     olmuşsa kullanıcının ilk seçimi değil, listeye yazılan kablo geçerli).
     Damar etiketi ana besleme sürümüdür — PE yok. */
  var ozBesTip=(besleme.label.split(' ')[0]||'NYY');
  var ozBesKesit=(ozBesTip==='AER')?besleme.mm:mlzDamarEtiketBesleme(besleme.mm,trifaze);
  if(oz15>0) ozKablo+=ozKutu(oz15,'NYA 1.5mm² (m)');
  if(oz25>0) ozKablo+=ozKutu(oz25,'NYA 2.5mm² (m)');
  if(oz4>0) ozKablo+=ozKutu(oz4,'NYA 4mm² (m)');
  ozKablo+=ozKutu(besM,'Ana Besleme '+ozBesTip+' '+ozBesKesit+' (m)');
  if(ozKolon>0) ozKablo+=ozKutu(ozKolon,'NYY Kolon + Tali Pano (m)');
  if(ozYanmaz>0) ozKablo+=ozKutu(ozYanmaz,'Asansör N2XH FE180 '+mlzDamarEtiket(asanHat.kesit,true)+' (m)');
  html=html.replace('<!--OZETKABLO-->',ozKablo);

  html+='@@B|0|🏢 Ortak Alan · Ortak Hacim · Harici Pano · Asansör@@';
  // Ortak alan
  if(isBina){
    var ortRows=[
      ['Lamba noktası · merdiven + kat',ort.lamba+' adet'],
      ['Merdiven otomatiği · zaman rölesi',ortakAnahtar+' adet']
    ];
    if(ort.priz>0){
      ortRows.push(['Ortak alan prizi',ort.priz+' adet']);
    }
    if(ort.ekGuc>0) ortRows.push(['Motor yükü · hidrofor + otopark + diğer',(ort.ekGuc/1000).toFixed(1)+' kW']);
    ortRows.push(['Pano / faz dağılımı', ort.ayriPano
      ? 'Ayrı ortak mahal panosu · üç fazlı — '+(ort.dagitik?'hatlar üç faza dengeli dağıtılır':'L1 priz · L2 aydınlatma · L3 yedek')
      : 'Ayrı pano yok — hatlar ADP içinden, üç faza dağıtılmış']);
    ortRows.push(['Ortak mahal tesisat / motor yükü',(ort.tesisatGuc/1000).toFixed(1)+' / '+(ort.motorGuc/1000).toFixed(1)+' kW']);
    html+=tbl('🏢 Ortak Alan Tesisatı',ortRows);
  }

  /* Bodrum/ortak hacimler — malzemeleri yukarıdaki daire içi toplamlarında,
     burada yalnızca hacim bazında özet ve kendi tali panosu gösterilir. */
  ortakHacimSonuclar.forEach(function(oh){
    var ohRows=[
      ['Priz · normal / etanj',oh.priz+' / '+oh.islakPriz+' adet'],
      ['Aydınlatma sortisi · nokta',oh.lamba+' adet'],
      ['Anahtar kademesi',oh.anahtarToplam+' adet'],
      ['Tali pano boyutu',oh.panoMod+' modül'],
      ['Faz dağılımı','Hatlar üç faza dengeli dağıtılır'],
      ['Kurulu güç',(oh.guc*oh.adet/1000).toFixed(1)+' kW']
    ];
    html+=tbl('🅱️ '+oh.tip+' (ortak hacim'+(oh.adet>1?' ×'+oh.adet:'')+')',ohRows);
  });

  // Harici panolar
  if(hpanolar.length>0){
    var hpRows=[];
    hpanolar.forEach(function(p){
      hpRows.push([p.ad+' — güç / faz',p.kw+' kW / '+(p.trifaze?'trifaze':'monofaze')]);
      hpRows.push([p.ad+' — akım (eş zamanlılık '+p.esz.toFixed(2)+')',p.akim+' A']);
      hpRows.push([p.ad+' — besleme kablosu NYY '+mlzDamarEtiket(p.kesit,p.trifaze),p.mesafe+' m']);
    });
    html+=tbl('🔌 Harici Panolar',hpRows);
    html+='<div>ℹ️ Harici pano kalemleri girdiğiniz güç, faz, mesafe ve koruma tipinden türetilir; panonun kendi iç dağıtımı (ör. şarj ünitesi başına çıkışlar) pano imalatçısının kapsamındadır. Ortak sayaçtan besleniyorsa ADP\'deki ayrı sayaç satırı düşülür.</div>';
  }

  // Asansör
  if(S.asansor && isBina){
    var asRows=[];
    asRows.push(['NHXMH 3×2.5mm² · kuyu tesisatı',asanKuyu.kablo+' m']);
    asRows.push(['Kuyu armatürü',asanKuyu.lamba+' adet']);
    asRows.push(['Kuyu ışık butonu',asanKuyu.buton+' adet']);
    asRows.push(['Darbeli akım anahtarı',asanKuyu.darbeli+' adet']);
    asRows.push(['Kuyu prizi',asanKuyu.priz+' adet']);
    asRows.push(['Asansör motor gücü',(asansorGuc/1000).toFixed(1)+' kW / '+nvir(asansorAkim,1)+'A']);
    html+=tbl('🛗 Asansör Kuyu Tesisatı',asRows);
    html+='<div>ℹ️ Asansör besleme kolonu (N2XH FE180) "Kablolar" bölümünde, motor koruma şalteri ve besleme sigortası "Pano &amp; Koruma Malzemeleri" bölümünde listelenir. Asansör kumanda panosu ve mekanik malzemeler ilgili firma tarafından temin edilir.</div>';
  }

  html+='@@B|0|📦 Diğer Malzemeler@@';
  // Borulama
  var ortakBoru=isBina?Math.round(ortakK15*MLZ.boru_k+ortakPrizK*MLZ.boru_k):0;
  topBoru+=ortakBoru;
  /* Buat ve sıva altı kasa için hassas formül gerekmiyor (saha kararı):
     sayım değerine kaba bir yedek payı eklenip alt/üst aralık gösterilir. */
  var buatAlt=Math.round(topBuat*MLZ.buat_tolerans_alt);
  var buatUst=Math.round(topBuat*MLZ.buat_tolerans);
  var boruRows=[['Boru / kanal · toplam',topBoru+' m']];
  if(isBina) boruRows.push(['Daire ve ortak hacim içi',(topBoru-ortakBoru)+' m'],['Merdiven ve ortak alan',ortakBoru+' m']);
  boruRows.push(['Buat',buatUst+' adet · tolerans '+buatAlt+'–'+buatUst]);
  html+=tbl('🔧 Borulama & Buat',boruRows);
  html+='<div>ℹ️ Boru, spiral, ek/rakor, dirsek ve kanal kalemleri şu an tek satırda toplanmıştır; ayrıştırma ayrı bir çalışma kapsamındadır.</div>';

  /* ── MONTAJ & BAĞLANTI SARF MALZEMELERİ ──
     Bu kategori robotta hiç hesaplanmıyordu. Toplam nokta sayısına ve şaft
     güzergahına bağlı KABA katsayılarla türetilir — hassasiyeti buat/kasa
     seviyesindedir, kesin metraj değildir. */
  var toplamNokta=topPriz+topIslak+topLamba+topAnahtar+topMustakilPriz+ortakLamba+ort.priz;
  var sarfMerdivenM=isBina?Math.round(katSay*MLZ.kat_h*MLZ.sarf_merdiven_k):0;
  var sarfRows=[['Wago / hızlı klemens',Math.ceil(toplamNokta*MLZ.sarf_wago_nokta)+' adet']];
  if(sarfMerdivenM>0){
    sarfRows.push(['Kablo merdiveni / tava · şaft',sarfMerdivenM+' m']);
    sarfRows.push(['Tava civatası + pul seti',Math.ceil(sarfMerdivenM*MLZ.sarf_civata_m)+' adet']);
    sarfRows.push(['M8 somun / civata',Math.ceil(sarfMerdivenM*MLZ.sarf_somun_m)+' adet']);
  }
  sarfRows.push(['Kanal ek elemanı · köşe / dirsek',Math.ceil((ortakK15+sarfMerdivenM)/MLZ.sarf_kanal_ek_m)+' adet']);
  sarfRows.push(['İzole bant / spiral sarf',Math.ceil(toplamNokta/25)+' paket']);
  html+=tbl('🔩 Montaj & Bağlantı Sarf Malzemeleri',sarfRows);
  html+='<div>ℹ️ Sarf malzemeleri nokta sayısına bağlı kaba katsayılarla hesaplanır (buat/kasa ile aynı hassasiyet). Kesin adet sahada belirlenir.</div>';

  // Priz & anahtar
  var paRows=[['Normal priz',topPriz+' adet']];
  if(topIslak>0) paRows.push(['Etanj priz IP44',topIslak+' adet']);
  paRows.push(['Anahtar · toplam kademe',topAnahtar+' adet']);
  if(topAnahtarUclu>0) paRows.push(['Üçlü anahtar',topAnahtarUclu+' adet']);
  if(topAnahtarIkili>0) paRows.push(['İkili anahtar',topAnahtarIkili+' adet']);
  if(topAnahtarTekli>0) paRows.push(['Tekli anahtar',topAnahtarTekli+' adet']);
  paRows.push(['Aydınlatma sortisi · nokta',topLamba+' adet']);
  if(topTV>0) paRows.push(['TV/Uydu prizi',topTV+' adet']);
  if(topData>0) paRows.push(['Data prizi (RJ45)',topData+' adet']);
  if(topMustakilPriz>0) paRows.push(['Müstakil priz · cihaz başına',topMustakilPriz+' adet']);
  var topKasa=topPriz+topIslak+topAnahtarKasa+topMustakilPriz+topTV+topData;   // zayıf akım prizleri de kasalıdır
  var kasaAlt=Math.round(topKasa*MLZ.buat_tolerans_alt);
  var kasaUst=Math.round(topKasa*MLZ.buat_tolerans);
  paRows.push(['Sıva altı kasa',kasaUst+' adet · tolerans '+kasaAlt+'–'+kasaUst]);
  html+=tbl('🔲 Priz & Anahtar',paRows);
  if(topIslak>0) html+='<div>ℹ️ IP44 adedi ıslak hacim ve balkondaki prizlerin sayısıdır. Banyoda prizin küvet ve duşa uzaklığı (bölge kuralı) burada kontrol edilmez, yerleşim projede belirlenir.</div>';
  html+='<div>ℹ️ Aydınlatma sortisi = tavan/duvardaki aydınlatma çıkış noktası; armatür, tij ve rozet buna dahil değildir (proje/müteahhit tercihine bağlıdır). Piyasada 4\'lü anahtar bulunmadığından 4 devreli odalarda 3\'lü + tekli, gerekirse ikili anahtar ile ayrı kasalara bölünmüştür.</div>';

  // Topraklama (tA/tB fonksiyon başında, mesafeOlcek hesabı için okundu)
  S.toprakKazik=document.getElementById('mlz-toprak-kazik').valueAsNumber;
  var earth=mlzEarth(S,tA,tB), katEkToprak=Math.max(0,S.katSay-1)*8;
  var toprakRows=[[earth.ringName+(S.cevreMalzeme==='galvaniz'?' 40×4 mm':' · kesit projeye göre'),earth.length+' m']];
  if(earth.link>0) toprakRows.push(['NYA 1×16mm² Sarı-Yeşil · bağlantı',earth.link+' m']);
  if(S.cevreMalzeme==='galvaniz')toprakRows.push(['Şerit bağlantı klemensi','4 adet']);
  if(S.toprakKazik>0){
    toprakRows.push([mlzRodName(S)+' topraklama kazığı · 1,5 m',S.toprakKazik+' adet']);
    toprakRows.push(['Kazık bağlantı klemensi',S.toprakKazik+' adet']);
  }
  if(earth.warning)toprakRows.push(['Galvanik korozyon riski · malzeme uyumunu doğrulayın','Kontrol']);
  var espotAdet=topDaire+ortakHacimAdet;
  toprakRows.push(['Eşpotansiyel bara · pano başına (ıslak hacim)',espotAdet+' adet']);
  if(isBina) toprakRows.push(['Ana topraklama barası','1 adet']);
  html+=tbl('🛡️ Topraklama Sistemi',toprakRows);
  html+='<div>ℹ️ Kazık adedi ve şerit uzunluğu topraklama direncini göstermez. Direnç zemine bağlıdır; uygulamadan sonra ölçülmeli, gerekirse kazık eklenmelidir.</div>';

  // Diyafon
  var tvSantral=mlzTvSantralSec(topTV);
  if(tvSantral){
    html+=tbl('📺 TV / Uydu',[
      ['TV santrali '+tvSantral.ad+' ('+tvSantral.cikis+' çıkış)',tvSantral.adet+' adet']
    ]);
  }

  var diyRows=diyMalz.map(function(d){return [d.m,d.a+(typeof d.a==='number'?' adet':'')];});
  html+=tbl('🔔 Diyafon / Zil',diyRows);
  html+='<div>ℹ️ Diyafon/zil kabloları "Kablolar → Ortak alan kabloları" başlığı altında listelenir. Her daireye kendi müstakil hattı çekilir; hat dairenin bulunduğu kattan şaft boyunca giriş katına iner ve orada toplanır.</div>';

  // Kamera
  if(kamMalz.length>0){
    html+=tbl('📹 Güvenlik Kamerası',kamMalz.map(function(k){return [k.m,k.a+(typeof k.a==='number'?' adet':'')];}));
    html+='<div>ℹ️ Kayıt cihazı (NVR), PoE switch ve harddisk bu listeye dahil değildir. Kamera kablosu "Kablolar" bölümündedir.</div>';
  }

  // Uyarılar
  html+='@@B|0|@@';
  html+='<div class="mlz-uyari">🖼️ <strong>Çerçeveler:</strong> Montaj için gerekli tekli, ikili, üçlü ve dörtlü çerçeveler son aşamada priz/anahtar yerleşimine göre listeye eklenecektir.</div>';
  html+='<div class="mlz-uyari">⚠️ <strong>Bu malzeme listesi tahminidir</strong> ve genel mühendislik katsayılarına dayanır. Kesin malzeme listesi için sahada keşif gereklidir.<br>📞 Detaylı planlama: <a href="tel:+905340140949">0534 014 09 49</a></div>';
  html+='<div class="mlz-uyari"><strong>Sonuç ön hesaptır.</strong> Elektrik tesisatında çalışmak hayati tehlike taşır. Bağlantı ve değişiklikleri yetkili kişilere yaptırın.</div>';
  html+='<div class="mlz-yasal"><strong>Yasal bilgilendirme</strong><br>Bu araç, Elektrik İç Tesisleri Yönetmeliği ve KCETAŞ kabul kriterleri dikkate alınarak hazırlanmış bir ön hesaptır. Sonuçlar girdiğiniz bilgilere ve genel katsayılara dayanır, proje veya uygulama talimatı yerine geçmez. Malzeme almadan ve uygulamaya başlamadan önce yetkili bir elektrik mühendisinin yerinde kontrolü gerekir. Kanundan doğan sorumluluklar saklıdır.</div>';

  // WhatsApp mesajı — girdi + çıktı
  var waMsg='🏗️ *Malzeme Planlama — Detaylı Liste*\n';
  waMsg+='📅 '+new Date().toLocaleDateString('tr-TR')+'\n\n';

  // --- GİRDİLER ---
  waMsg+='━━━━━━━━━━━━━━━━━━━━━━━\n';
  waMsg+='📋 *GİRDİLER*\n';
  waMsg+='━━━━━━━━━━━━━━━━━━━━━━━\n';
  waMsg+='Bina tipi: '+({mustakil:'Müstakil Ev',villa:'Villa',apartman:'Apartman'}[S.binaTip]||S.binaTip)+'\n';
  if(S.binaTip==='villa') waMsg+='Kat sayısı: '+S.katSay+'\n';
  if(isBina) waMsg+='Kat sayısı: '+S.katSay+'\n';
  waMsg+='Dış hat: '+direkM+' m, '+(S.hatTip==='havai'?'Havai':'Yeraltı')+', '+(S.kolonMat==='bakir'?'Bakır':'Alüminyum')+'\n';
  waMsg+='Topraklama: '+mlzEarthLabel(S)+', bina '+tA+'×'+tB+' m\n';
  waMsg+='Diyafon: '+({zil:'Basit Zil',ahize:'Sesli Ahize',kamera:'Kameralı Panel'}[S.diyafon])+'\n';
  waMsg+='Asansör: '+(S.asansor?'Var':'Yok')+(S.asansor?(' ('+(asansorGuc/1000).toFixed(1)+' kW)'):'')+'\n';
  if(isBina){
    waMsg+='Ortak mahal: '+ort.lamba+' armatür, '+ort.priz+' priz'+(ort.ekGuc>0?(', ek yük '+(ort.ekGuc/1000).toFixed(1)+' kW'):'')+'\n';
    if(ortakHacimSonuclar.length>0) waMsg+='Ortak hacimler: '+ortakHacimSonuclar.map(function(o){return o.tip+(o.adet>1?' ×'+o.adet:'');}).join(', ')+'\n';
    waMsg+='Harici panolar: '+(hpanolar.length?hpanolar.map(function(p){return p.ad+' '+p.kw+'kW '+(p.trifaze?'3F':'1F')+' '+p.mesafe+'m';}).join(' | '):'Yok')+'\n';
  }
  waMsg+='Kamera: '+(S.kamera>0?S.kamera+' adet, '+S.kameraGun+' gün kayıt':'Yok')+'\n';

  // Daire & oda detayları
  S.daireTipleri.forEach(function(dt,di){
    waMsg+='\n'+(isBina?'Daire tipi '+(di+1)+' ('+dt.tip+', '+dt.adet+' adet)':'Oda listesi')+':\n';
    dt.odalar.forEach(function(o){
      waMsg+='  • '+o.ad+': '+o.priz+' priz, '+o.lamba+' lamba'+(o.tv?' 📺':'')+(o.data?' 🌐':'')+(o.islak?' (etanj)':'')+'\n';
    });
  });

  // Cihazlar (daire tipine göre — her tip kendi seçimini taşır)
  waMsg+='\nCihazlar:\n';
  S.daireTipleri.forEach(function(dt,di){
    var liste=(dt.cihazlarListesi||[]).map(function(c){return c.ad+' ('+c.watt+'W)';});
    waMsg+='  '+(isBina?dt.tip+' ('+dt.adet+' adet)':'Daire')+': '+(liste.length?liste.join(', '):'—')+'\n';
  });

  // --- ÇIKTILAR ---
  waMsg+='\n━━━━━━━━━━━━━━━━━━━━━━━\n';
  waMsg+='📊 *HESAP SONUÇLARI*\n';
  waMsg+='━━━━━━━━━━━━━━━━━━━━━━━\n';
  waMsg+='Kurulu güç: '+(topKuruluGuc/1000).toFixed(1)+' kW\n';
  waMsg+='Eş zamanlı: '+(topEszGuc/1000).toFixed(1)+' kW\n';
  waMsg+='Sistem: '+(trifaze?'3 Faz 400V':'Monofaze 220V')+'\n';
  waMsg+='Besleme akımı: '+binaAkim+'A\n';
  waMsg+='Bina tipi: '+S.binaTip+' ('+topDaire+' daire)\n';
  if(isBina){
    waMsg+='\n📐 *Eş Zamanlılık Dökümü*\n';
    eszDokum.forEach(function(r){
      waMsg+=String(r[0]).replace(/<[^>]+>/g,'')+': '+String(r[1]).replace(/<[^>]+>/g,'')+'\n';
    });
  }
  waMsg+='\n';

  waMsg+='⚡ *Pano & Koruma Malzemeleri*\n';
  var waGrup=0;
  panoListe.forEach(function(p){
    if(p.grup!==waGrup){ waGrup=p.grup; waMsg+='— '+(MLZ_PANO_GRUP_AD[p.grup]||'Diğer')+' —\n'; }
    waMsg+=p.malzeme+': '+p.adet+' adet'+(p.yer.length?(' ('+p.yer.join(', ')+')'):'')+'\n';
  });
  waMsg+='Toplam sayaç: '+(topDaire+ekSayac)+' adet\n';
  waMsg+='\n';

  waMsg+='🔌 *Kablolar*\n';
  waMsg+=besleme.label+': '+besM+' m\n';
  kolonSonuclar.forEach(function(k){waMsg+='NYY '+k.etiket+' (kolon '+k.tip+'): '+k.metre+' m\n';});
  ekKolonlar.forEach(function(k){
    waMsg+=((k.yanmaz?'N2XH FE180 ':'NYY ')+k.etiket)+' ('+k.ad+'): '+k.metre+' m\n';
  });
  if(otoMalzeme) waMsg+='ℹ️ Ana besleme bakıra çevrildi ('+otoMalzeme.eskiLabel+' yetersizdi)\n';
  if(topK15>0){
    waMsg+='1.5mm² Kırmızı (aydınlatma sorti-faz): '+topKirmizi15+' m\n';
    waMsg+='1.5mm² Mavi (aydınlatma sorti-nötr): '+topMavi15+' m\n';
  }
  if(topK25>0){
    waMsg+='2.5mm² Kırmızı (priz-faz): '+topKirmizi25+' m\n';
    waMsg+='2.5mm² Mavi (priz+linye+müstakil-nötr): '+topMavi25+' m\n';
    waMsg+='2.5mm² Sarı-Yeşil (priz+müstakil-toprak): '+topSariyesil25+' m\n';
    if(topSiyah25>0) waMsg+='2.5mm² Siyah (aydınlatma linyesi-faz): '+topSiyah25+' m\n';
    if(topKahve25>0) waMsg+='2.5mm² Kahve (müstakil <3200W-faz): '+topKahve25+' m\n';
  }
  if(topK4>0){
    waMsg+='4mm² Kahve (müstakil ≥3200W-faz): '+topK4+' m\n';
    waMsg+='4mm² Mavi (müstakil ≥3200W-nötr): '+topMavi4+' m\n';
    waMsg+='4mm² Sarı-Yeşil (müstakil ≥3200W-toprak): '+topSariyesil4+' m\n';
  }
  if(tvMetraj>0) waMsg+='RG6 (TV): '+tvMetraj+' m\n';
  if(fiberMetraj>0) waMsg+='Fiber optik kablo (telekom kutusu → daire): '+fiberMetraj+' m\n';
  if(dataMetraj>0) waMsg+='CAT6 ('+(cat6OmurgaVarMi?'omurga + daire içi':'daire içi')+'): '+dataMetraj+' m\n';
  diyKablolar.forEach(function(r){ waMsg+=r[0]+': '+r[1]+'\n'; });
  waMsg+='\n';

  waMsg+='🔲 *Priz & Anahtar*\n';
  waMsg+='Priz: '+topPriz+' adet\n';
  if(topIslak>0) waMsg+='Etanj priz (IP44): '+topIslak+' adet\n';
  waMsg+='Anahtar (toplam kademe): '+topAnahtar+' adet\n';
  if(topAnahtarUclu>0) waMsg+='  - Üçlü anahtar: '+topAnahtarUclu+' adet\n';
  if(topAnahtarIkili>0) waMsg+='  - İkili anahtar: '+topAnahtarIkili+' adet\n';
  if(topAnahtarTekli>0) waMsg+='  - Tekli anahtar: '+topAnahtarTekli+' adet\n';
  waMsg+='Aydınlatma sortisi: '+topLamba+' adet\n';
  if(topTV>0) waMsg+='TV prizi: '+topTV+' adet\n';
  if(topData>0) waMsg+='Data prizi: '+topData+' adet\n';
  if(topMustakilPriz>0) waMsg+='Müstakil priz (cihaz başına): '+topMustakilPriz+' adet\n';
  waMsg+='Anahtar/Priz kasası: '+kasaUst+' adet (tolerans '+kasaAlt+'–'+kasaUst+')\n';
  waMsg+='Buat: '+buatUst+' adet (tolerans '+buatAlt+'–'+buatUst+')\n';
  waMsg+='Boru / kanal: '+topBoru+' m\n';
  waMsg+='\n';
  waMsg+='🔩 *Montaj & Sarf Malzemeleri*\n';
  sarfRows.forEach(function(r){waMsg+=r[0]+': '+r[1]+'\n';});
  waMsg+='\n';
  if(isBina){
    waMsg+='🏢 *Ortak Alan*\n';
    waMsg+='Armatür: '+ort.lamba+' adet, priz: '+ort.priz+' adet\n';
    waMsg+='NYM 3×1.5mm²: '+ortakK15+' m'+(ortakPrizK>0?(', NYM 3×2.5mm²: '+ortakPrizK+' m'):'')+'\n';
    waMsg+='Merdiven otomatiği: '+ortakAnahtar+' adet\n';
    waMsg+='\n';
  }
  if(ortakHacimSonuclar.length>0){
    waMsg+='🅱️ *Ortak Hacimler*\n';
    ortakHacimSonuclar.forEach(function(o){
      waMsg+=o.tip+(o.adet>1?' ×'+o.adet:'')+': '+(o.priz+o.islakPriz)+' priz, '+o.lamba+' armatür, '+(o.guc*o.adet/1000).toFixed(1)+' kW\n';
    });
    waMsg+='\n';
  }
  if(hpanolar.length>0){
    waMsg+='🔌 *Harici Panolar*\n';
    hpanolar.forEach(function(p){
      waMsg+=p.ad+': '+p.kw+' kW '+(p.trifaze?'trifaze':'monofaze')+', '+p.akim+'A, NYY '+mlzDamarEtiket(p.kesit,p.trifaze)+' '+p.mesafe+' m, '+p.rcd+'\n';
    });
    waMsg+='\n';
  }

  waMsg+='🛡️ *Topraklama*\n';
  toprakRows.forEach(function(r){waMsg+=r[0]+': '+r[1]+'\n';});
  waMsg+='\n';

  if(tvSantral) waMsg+='📺 TV santrali '+tvSantral.ad+' ('+tvSantral.cikis+' çıkış): '+tvSantral.adet+' adet\n\n';
  waMsg+='🔔 *Diyafon*\n';
  diyMalz.forEach(function(d){waMsg+=d.m+': '+d.a+(typeof d.a==='number'?' adet':'')+'\n';});
  waMsg+='\n';

  if(kamMalz.length>0){
    waMsg+='📹 *Kamera*\n';
    kamMalz.forEach(function(k){waMsg+=k.m+': '+k.a+(typeof k.a==='number'?' adet':'')+'\n';});
    waMsg+='ℹ️ NVR ve HDD dahil değil\n\n';
  }

  if(S.asansor && isBina){
    waMsg+='🛗 *Asansör Kuyu*\n';
    waMsg+='NHXMH 3×2.5mm² (kuyu tesisatı): '+asanKuyu.kablo+' m\n';
    waMsg+='Kuyu lamba: '+asanKuyu.lamba+', buton: '+asanKuyu.buton+', priz: '+asanKuyu.priz+', darbeli: '+asanKuyu.darbeli+'\n';
    waMsg+='ℹ️ Besleme kolonu ve motor koruma kalemleri ilgili bölümlerde\n\n';
  }

  waMsg+='⚠️ _Bu liste tahminidir. Keşif için arayın: 0534 014 09 49_';

  // PDF için state kaydet
  window._mlzPdfData = {
    S: JSON.parse(JSON.stringify(S)), isBina: isBina,
    topKuruluGuc: topKuruluGuc, topEszGuc: topEszGuc, trifaze: trifaze,
    voltaj: voltaj, binaAkim: binaAkim, topDaire: topDaire,
    direkM: direkM, besleme: besleme, besM: besM,
    daireSonuclar: daireSonuclar, kolonSonuclar: kolonSonuclar,
    topK15: topK15, topK25: topK25, topK4: topK4,
    topKirmizi15: topKirmizi15, topMavi15: topMavi15,
    topKirmizi25: topKirmizi25, topMavi25: topMavi25, topSariyesil25: topSariyesil25,
    topKahve25: topKahve25, topSiyah25: topSiyah25,
    topMavi4: topMavi4, topSariyesil4: topSariyesil4,
    tvMetraj: tvMetraj, dataMetraj: dataMetraj, fiberMetraj: fiberMetraj, cat6OmurgaVarMi: cat6OmurgaVarMi,
    topPriz: topPriz, topIslak: topIslak, topLamba: topLamba,
    topAnahtar: topAnahtar, topTV: topTV, topData: topData, topKasa: topKasa,
    topAnahtarKasa: topAnahtarKasa, topAnahtarUclu: topAnahtarUclu,
    topAnahtarIkili: topAnahtarIkili, topAnahtarTekli: topAnahtarTekli,
    topMustakilPriz: topMustakilPriz,
    tA: tA, tB: tB, katEkToprak: katEkToprak,
    diyMalz: diyMalz, diyKablolar: diyKablolar, kamMalz: kamMalz, tvSantral: tvSantral,
    asanKuyu: asanKuyu, asansorGuc: asansorGuc||0, asansorAkim: asansorAkim||0,
    tms: tms,
    ortakK15: ortakK15, ortakLamba: ortakLamba, ortakAnahtar: ortakAnahtar,
    ortakPrizK: ortakPrizK,
    topBoru: topBoru, topBuat: topBuat,
    daireTri: daireTri, ort: ort, hpanolar: hpanolar,
    ortakHacimSonuclar: ortakHacimSonuclar, ortakHacimEsz: ortakHacimEsz, hpEsz: hpEsz,
    eszDokum: eszDokum, tmsAkim: tmsAkim, carpansizEk: carpansizEk,
    ekKolonlar: ekKolonlar, panoListe: panoListe, ekSayac: ekSayac, otoMalzeme: otoMalzeme,
    bolumler: raporBolumler, hesapNot: hesapNot,
    sarfRows: sarfRows, besMinAkim: besMinAkim,
    buatAlt: buatAlt, buatUst: buatUst, kasaAlt: kasaAlt, kasaUst: kasaUst,
  };

  html+='<button class="mlz-teklif-btn" onclick="mlzWaPDF()">📄 PDF Oluştur &amp; WhatsApp&#39;ta Gönder</button>';

  /* İşaretleyicileri akordiyonlara çevir. İçeriği boş kalan bölüm
     (ör. müstakil evde eş zamanlılık dökümü) hiç basılmaz. */
  (function(){
    var parcalar=html.split('@@B|');
    var yeni=parcalar.shift();
    parcalar.forEach(function(parca){
      var kes=parca.indexOf('@@');
      if(kes<0){ yeni+=parca; return; }
      var bas=parca.slice(0,kes).split('|');
      var ic=parca.slice(kes+2);
      if(!bas[1]){ yeni+=ic; return; }
      if(!ic.replace(/\s/g,'')) return;
      yeni+='<div class="mlz-akr'+(bas[0]==='1'?' acik':'')+'">'+
        '<button type="button" class="mlz-akr-bas" onclick="mlzAkrAc(this)">'+
        '<span>'+bas[1]+'</span><span class="mlz-akr-ok">▾</span></button>'+
        '<div class="mlz-akr-ic">'+ic+'</div></div>';
    });
    html=yeni;
  })();

  var el=document.getElementById('mlz-sonuc');
  if(el){el.innerHTML=html;el.style.display='block';el.scrollIntoView({behavior:'smooth',block:'start'});}
  if(window._mlzPdfData) window._mlzPdfData.imza=mlzGirdiImza();
}

/* ══════════════════════════════════════════
   PDF İNDİR FONKSİYONU
   ══════════════════════════════════════════ */
function mlzWaPDF(){
  var d=mlzGecerliSonuc();
  if(!d){alert("Önce hesaplama yapın. Girdiler değiştiyse listeyi yeniden oluşturun.");return;}

  // F05: Türkçe yazı tipi (pdf-font.js) yüklüyse karakterler korunur; yüklenemezse eski Latin dönüşümüne düşer.
  var TRF=!!window.mlzPdfFont, FN=TRF?'LiberationSans':'helvetica';
  function tr(s){
    if(s===null||s===undefined) return '';
    return String(s)
      .replace(/[çÇğĞıİöÖşŞüÜ]/g,function(c){return TRF?c:({'ç':'c','Ç':'C','ğ':'g','Ğ':'G','ı':'i','İ':'I','ö':'o','Ö':'O','ş':'s','Ş':'S','ü':'u','Ü':'U'})[c];})
      .replace(/[—–×²√]/g,function(c){return TRF?c:({'—':'-','–':'-','×':'x','²':'2','√':'v'})[c];})
      .replace(/[\u2600-\u27BF\uD800-\uDFFF\uFE0F\u2190-\u21FF\u2B00-\u2BFF]/g,'')
      .replace(/\s{2,}/g,' ').trim();
  }
  var doc=new window.jspdf.jsPDF({orientation:'p',unit:'mm',format:'a4'});
  if(TRF){[['r','normal'],['b','bold'],['i','italic']].forEach(function(v){var ad='LiberationSans-'+v[1]+'.ttf';doc.addFileToVFS(ad,window.mlzPdfFont[v[0]]);doc.addFont(ad,FN,v[1]);});}
  else{var _yaz=doc.text.bind(doc);doc.text=function(s){var a=[].slice.call(arguments);a[0]=Array.isArray(s)?s.map(tr):tr(s);return _yaz.apply(null,a);};}
  var sayfa=1, topMarj=15, solMarj=14, sagMarj=196, genislik=182;
  var y=topMarj;

  // Renk paleti
  var altin=[186,140,84], koyu=[30,35,40], gri=[90,95,100], acik=[240,238,235];

  function sayfaNo(){
    doc.setFontSize(8);doc.setTextColor(150,150,150);
    doc.text('Bircan Elektrik Mühendislik  |  0534 014 09 49  |  Sayfa '+sayfa,solMarj,290);
  }
  function yeniSayfa(){
    sayfaNo(); doc.addPage(); sayfa++; y=topMarj;
  }
  function yKontrol(yuk){if(y+yuk>276){yeniSayfa();}}

  // ── BAŞLIK ──
  doc.setFillColor(koyu[0],koyu[1],koyu[2]);
  doc.rect(0,0,210,36,'F');
  doc.setFontSize(18);doc.setFont(FN,'bold');
  doc.setTextColor(altin[0],altin[1],altin[2]);
  doc.text('MALZEME PLANLAMA RAPORU',solMarj,14);
  doc.setFontSize(9);doc.setFont(FN,'normal');
  doc.setTextColor(200,195,190);
  doc.text('Bircan Elektrik Mühendislik  |  0534 014 09 49',solMarj,20);
  doc.text('Tarih: '+new Date().toLocaleDateString('tr-TR'),solMarj,25);
  doc.setTextColor(altin[0],altin[1],altin[2]);
  doc.text('Bu liste tahmindir. Kesin malzeme için sahadaki keşif şart.',solMarj,31);
  y=45;

  /* Bolum basligi — koyu zemin + altin yazi (oda tablosu basligiyla ayni
     duzen). Grup basliklari (altBaslik) acik bej zeminle bunun bir alt
     kademesidir; boylece bolum > grup > malzeme hiyerarsisi net okunur. */
  function baslik(txt){
    yKontrol(30);
    doc.setFillColor(koyu[0],koyu[1],koyu[2]);
    doc.rect(solMarj,y,genislik,7,'F');
    doc.setFontSize(9.5);doc.setFont(FN,'bold');
    doc.setTextColor(altin[0],altin[1],altin[2]);
    doc.text(tr(String(txt).toLocaleUpperCase('tr-TR')),solMarj+2,y+5);
    y+=10;
  }

  function satir(sol,sag,zemin){
    // Sag metni satirlara bol (uzunsa)
    doc.setFontSize(9);doc.setFont(FN,'bold');
    var sagStr=tr(String(sag));
    var sagMax=80; // mm cinsinden sag sutun max genislik
    var sagLines=doc.splitTextToSize(sagStr, sagMax);
    var satirH=Math.max(6, sagLines.length*5.5);
    yKontrol(satirH+2);
    if(zemin){doc.setFillColor(acik[0],acik[1],acik[2]);doc.rect(solMarj,y,genislik,satirH,'F');}
    // Sol metin — tasarsa alt satira devam eder (eskiden kirpiliyordu)
    doc.setFont(FN,'normal');doc.setTextColor(gri[0],gri[1],gri[2]);
    var solLines=doc.splitTextToSize(tr(String(sol)), 95);
    if(solLines.length*5>satirH){ satirH=solLines.length*5+1;
      if(zemin){doc.setFillColor(acik[0],acik[1],acik[2]);doc.rect(solMarj,y,genislik,satirH,'F');} }
    solLines.forEach(function(ln,i){ doc.text(ln,solMarj+2,y+4.3+(i*5)); });
    // Sag metin — saga yasli, cok satirli
    doc.setFont(FN,'bold');doc.setTextColor(koyu[0],koyu[1],koyu[2]);
    sagLines.forEach(function(ln,i){
      doc.text(ln,sagMarj-2,y+4.3+(i*5),{align:'right'});
    });
    y+=satirH;
  }

  /* Grup basligi — malzeme satirlariyla karismasin diye kendi zemini ve
     rengiyle basilir (ornek: "RCD - Kacak Akim Roleleri"). */
  function altBaslik(txt){
    yKontrol(22);
    doc.setFillColor(236,229,217);
    doc.rect(solMarj,y,genislik,6.6,'F');
    doc.setFontSize(8);doc.setFont(FN,'bold');
    doc.setTextColor(altin[0]-40,altin[1]-50,altin[2]-30);
    doc.text(tr(String(txt).toLocaleUpperCase('tr-TR')),solMarj+2.5,y+4.6);
    y+=8.2;
  }
  /* Malzeme satiri: malzeme adi ustte koyu, kullanim yeri altta kucuk ve
     italik gri — boylece bilgi satiri malzeme satirindan ayrilir. */
  function satirNot(sol,not,sag,zemin){
    doc.setFontSize(9);doc.setFont(FN,'normal');
    var solLines=doc.splitTextToSize(tr(String(sol)),98);
    doc.setFontSize(7.2);doc.setFont(FN,'italic');
    var notLines=not?doc.splitTextToSize(tr(String(not)),112):[];
    var satirH=Math.max(6.5, solLines.length*4.8+notLines.length*3.4+2.4);
    yKontrol(satirH+2);
    if(zemin){doc.setFillColor(acik[0],acik[1],acik[2]);doc.rect(solMarj,y,genislik,satirH,'F');}
    doc.setFontSize(9);doc.setFont(FN,'normal');doc.setTextColor(koyu[0],koyu[1],koyu[2]);
    solLines.forEach(function(ln,i){ doc.text(ln,solMarj+2,y+4.4+i*4.8); });
    doc.setFontSize(7.2);doc.setFont(FN,'italic');doc.setTextColor(150,148,144);
    notLines.forEach(function(ln,i){ doc.text(ln,solMarj+4,y+4.2+solLines.length*4.8+i*3.4); });
    doc.setFontSize(9);doc.setFont(FN,'bold');doc.setTextColor(koyu[0],koyu[1],koyu[2]);
    doc.text(tr(String(sag)),sagMarj-2,y+4.4,{align:'right'});
    y+=satirH;
  }

  function bolum(bosluk){y+=(bosluk||4);}

  // ── BÖLÜM 1: GİRDİLER ──
  baslik('GİRDİLER');
  var S=d.S;
  var binaTipAd={mustakil:'Müstakil Ev',villa:'Villa',apartman:'Apartman / Bina'}[S.binaTip]||S.binaTip;
  satir('Bina tipi',binaTipAd,false);
  satir('Kat sayısı',S.katSay,true);
  satir('Dış hat mesafesi',d.direkM+' m',false);
  satir('Hat tipi',(S.hatTip==='havai'?'Havai':'Yeraltı')+' / '+(S.kolonMat==='bakir'?'Bakır':'Alüminyum'),true);
  satir('Kablo akım tablosu',mlzDosemeAd(),false);
  satir('Topraklama',mlzEarthLabel(S)+', bina '+d.tA+'x'+d.tB+' m',false);
  satir('Diyafon',({zil:'Basit Zil',ahize:'Sesli Ahize',kamera:'Kameralı Panel'}[S.diyafon]),true);
  satir('Asansör',(S.asansor?'Var':'Yok')+(S.asansor?(' ('+(d.asansorGuc/1000).toFixed(1)+' kW)'):''),false);
  if(d.isBina){
    satir('Ortak mahal',d.ort.lamba+' armatür, '+d.ort.priz+' priz'+(d.ort.ekGuc>0?(', ek yük '+(d.ort.ekGuc/1000).toFixed(1)+' kW'):''),true);
    if(d.ortakHacimSonuclar.length>0) satir('Ortak hacimler',d.ortakHacimSonuclar.map(function(o){return o.tip+(o.adet>1?' x'+o.adet:'');}).join(', '),false);
    satir('Harici panolar',(d.hpanolar.length?d.hpanolar.map(function(p){return p.ad+' '+p.kw+'kW';}).join(', '):'Yok'),true);
  }
  satir('Kamera',(S.kamera>0?S.kamera+' adet, '+S.kameraGun+' gün kayıt':'Yok'),true);
  bolum();

  // Daire & oda listesi — tablo formatinda
  S.daireTipleri.forEach(function(dt,di){
    yKontrol(16);
    // Alt baslik
    doc.setFontSize(9);doc.setFont(FN,'bold');doc.setTextColor(altin[0],altin[1],altin[2]);
    var baslikTxt = dt.ortakMi
      ? ('Ortak Hacim: '+dt.tip+(dt.adet>1?(' x'+dt.adet):'')+' - Oda Listesi')
      : (d.isBina?('Daire Tipi '+(di+1)+' ('+dt.tip+', '+dt.adet+' adet) - Oda Listesi'):'Oda Listesi');
    doc.text(tr(baslikTxt),solMarj,y+4);y+=8;
    if(dt.cihazlarListesi && dt.cihazlarListesi.length){
      var cihazTxt=dt.cihazlarListesi.map(function(c){return c.ad+' ('+c.watt+'W)';}).join(', ');
      satir('Seçili cihazlar',cihazTxt,false);
    }
    // Tablo baslik satiri
    doc.setFillColor(koyu[0],koyu[1],koyu[2]);
    doc.rect(solMarj,y,genislik,6,'F');
    doc.setFontSize(8);doc.setFont(FN,'bold');doc.setTextColor(altin[0],altin[1],altin[2]);
    var cols=[solMarj+2, solMarj+58, solMarj+82, solMarj+106, solMarj+126, solMarj+146];
    doc.text('ODA ADI',cols[0],y+4.2);
    doc.text('PRİZ TİPİ',cols[1],y+4.2);
    doc.text('PRİZ',cols[2],y+4.2,{align:'center'});
    doc.text('LAMBA',cols[3],y+4.2,{align:'center'});
    doc.text('TV',cols[4],y+4.2,{align:'center'});
    doc.text('DATA',cols[5],y+4.2,{align:'center'});
    y+=7;
    // Tablo satirlari
    dt.odalar.forEach(function(o,oi){
      yKontrol(6);
      if(oi%2===0){doc.setFillColor(acik[0],acik[1],acik[2]);doc.rect(solMarj,y,genislik,6,'F');}
      doc.setFontSize(8.5);doc.setFont(FN,'normal');doc.setTextColor(gri[0],gri[1],gri[2]);
      doc.text(tr(o.ad),cols[0],y+4.2);
      var prizTip=o.islak?'Etanj IP44':'Normal';
      if(o.islak){doc.setTextColor(80,120,180);}else{doc.setTextColor(gri[0],gri[1],gri[2]);}
      doc.text(prizTip,cols[1],y+4.2);
      doc.setFont(FN,'bold');doc.setTextColor(koyu[0],koyu[1],koyu[2]);
      doc.text(String(o.priz),cols[2],y+4.2,{align:'center'});
      doc.text(String(o.lamba),cols[3],y+4.2,{align:'center'});
      doc.text(o.tv?String(o.tv):'-',cols[4],y+4.2,{align:'center'});
      doc.text(o.data?String(o.data):'-',cols[5],y+4.2,{align:'center'});
      y+=6;
    });
    bolum(4);
  });
  bolum(2);

  // ── BÖLÜM 2: HESAP SONUÇLARI ──
  yKontrol(14);
  baslik('GENEL HESAP SONUÇLARI');
  satir('Kurulu güç',(d.topKuruluGuc/1000).toFixed(1)+' kW',false);
  satir('Eş zamanlı güç',(d.topEszGuc/1000).toFixed(1)+' kW',true);
  satir('Sistem',(d.trifaze?'3 Faz 400V':'Monofaze 220V'),false);
  satir('Besleme akımı',d.binaAkim+'A',true);
  if(d.isBina) satir('Toplam daire',d.topDaire+' adet',false);
  satir('TMŞ',d.tms+' A',false);
  if(d.ekSayac>0) satir('Toplam sayaç',(d.topDaire+d.ekSayac)+' adet',true);
  bolum();

  /* Eş zamanlılık hesap dökümü PDF'e GİRMEZ — yalnızca web sitesinde
     gösterilir (iç kontrol amaçlıdır, teklif ekine konmaz). */

  /* ══ MALZEME BOLUMLERI — TEK KAYNAKTAN ══
     Bu bolumler artik PDF icin ayrica yazilmaz: ekranda uretilen tablolar
     (raporBolumler) oldugu gibi basilir. Boylece ekran ile PDF arasinda
     etiket, sira ya da bolum farki olusamaz. */
  function pdfTemiz(t){
    return String(t===undefined||t===null?'':t)
      .replace(/<[^>]*>/g,'')
      .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
      .replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ');
  }
  function pdfSatirAyir(ham){
    var str=String(ham===undefined||ham===null?'':ham);
    var g=/class="mlz-grup-bas"[^>]*>([\s\S]*?)<\/span>/.exec(str);
    if(g) return {grup:pdfTemiz(g[1])};
    var n=/<span[^>]*>([\s\S]*?)<\/span>/.exec(str);
    return {
      ad:pdfTemiz(str.replace(/<span[\s\S]*?<\/span>/g,'')),
      not:n?pdfTemiz(n[1]):''
    };
  }

  (d.bolumler||[]).forEach(function(b){
    if(!b.rows || !b.rows.length) return;
    if(b.baslik){ yKontrol(14); baslik(b.baslik); }
    var sira=0;
    b.rows.forEach(function(r){
      var p=pdfSatirAyir(r[0]);
      if(p.grup!==undefined){ altBaslik(p.grup); sira=0; return; }
      var sag=pdfTemiz(r[1]);
      if(p.not) satirNot(p.ad,p.not,sag,sira++%2===0);
      else satir(p.ad,sag,sira++%2===0);
    });
    bolum();
  });

  // ── UYARI ──
  yKontrol(20);
  doc.setFillColor(240,235,225);
  doc.rect(solMarj,y,genislik,14,'F');
  doc.setFontSize(8.5);doc.setFont(FN,'bold');doc.setTextColor(120,80,40);
  doc.text('ÖNEMLİ NOT',solMarj+2,y+5);
  doc.setFont(FN,'normal');doc.setTextColor(80,60,40);
  doc.text('Bu malzeme listesi tahmindir ve genel mühendislik katsayılarına dayanır.',solMarj+2,y+9.5);
  doc.text('Kesin malzeme listesi için sahada keşif gereklidir.  Tel: 0534 014 09 49',solMarj+2,y+13.5);
  y+=18;

  sayfaNo();
  var pdfBlob = doc.output('blob');
  var blobUrl = URL.createObjectURL(pdfBlob);

  // PDF'i yeni sekmede aç (önizleme + paylaşım için)
  var pdfWin = window.open(blobUrl, '_blank');

  // Kısa bekleme sonrası WA'yı aç
  setTimeout(function(){
    var msg = 'Merhaba, malzeme planlaması yaptırdım. PDF dosyasını ayrıca gönderiyorum.\n\nBircan Elektrik Mühendislik aracından üretildi.\nDetaylı teklif için arayabilirsiniz: 0534 014 09 49';
    window.bircanContact?.('whatsapp'); window.open('https://wa.me/905340140949?text=' + encodeURIComponent(msg), '_blank');
  }, 800);

  // Kullanıcıya yönlendirme mesajı
  setTimeout(function(){
    var sonuc = document.getElementById('mlz-sonuc');
    if(sonuc){
      var info = document.getElementById('mlz-wa-pdf-info');
      if(!info){
        info = document.createElement('div');
        info.id = 'mlz-wa-pdf-info';
        info.style.cssText = 'margin-top:10px;padding:12px 14px;background:rgba(210,165,111,0.12);border-radius:12px;font-size:13px;color:var(--primary);border:1px solid rgba(210,165,111,0.25);line-height:1.7;';
        info.innerHTML = '📎 <strong>PDF açıldı.</strong> Tarayıcınızın paylaş / indir butonuyla WhatsApp\'a iletebilirsiniz.<br>📲 WhatsApp sohbeti de açıldı — PDF\'i oraya yükleyebilirsiniz.';
        sonuc.insertBefore(info, sonuc.firstChild);
      }
    }
  }, 900);
}

/* ══════════════════════════════════════════
   EVENT BAĞLANTILARI
   ══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',function(){
  Object.keys(MLZ_SINIR.alan).forEach(function(id){
    var e=document.getElementById(id), k=MLZ_SINIR.alan[id];
    if(e){ e.min=k.min; e.max=k.max; if(!k.tam) e.step='any'; }
  });
  // Bina tipi
  document.querySelectorAll('[data-bina]').forEach(function(b){
    b.addEventListener('click',function(){ mlzBinaSec(this.dataset.bina, this); });
  });
  // Villa kat
  document.querySelectorAll('.mlz-kat-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-kat-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active');
      mlzState.katSay=parseInt(this.dataset.kat)||2;
      if(mlzState.binaTip==='villa'){
        mlzVillaKatlariOlustur();
        mlzOdaRender();
        mlzCihazRender();
      }
    });
  });
  // Apartman kat sayısı
  var aptKat=document.getElementById('mlz-apt-kat');
  if(aptKat) aptKat.addEventListener('change',function(){
    var eskiKat=mlzState.katSay, konut=mlzState.daireTipleri.filter(mlzKonutMu);
    mlzState.katSay=parseInt(this.value)||5;
    /* Daire adedi hâlâ kat başına bir daireyse kat sayısını izler; elle değiştirilen adede dokunulmaz. */
    if(mlzState.binaTip==='apartman'&&konut.length===1&&konut[0].adet===eskiKat){
      konut[0].adet=Math.min(Math.max(1,mlzState.katSay),MLZ_SINIR.daireAdet.max);
      mlzDaireRender();
    }
    /* Kuyu armatürü / buton / priz kat sayısından türediği için yenilenir. */
    if(mlzState.asansor) mlzAsanVarsayilanDoldur();
  });
  // Daire ekle
  var daireEkle=document.getElementById('mlz-daire-ekle');
  if(daireEkle) daireEkle.addEventListener('click',mlzDaireEkle);
  // Hat tipi
  document.querySelectorAll('.mlz-hat-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-hat-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active'); mlzState.hatTip=this.dataset.hat;
    });
  });
  var dosEl=document.getElementById('mlz-doseme');
  if(dosEl) dosEl.addEventListener('change',function(){ mlzState.doseme=this.value; });
  // Kolon malzemesi
  document.querySelectorAll('.mlz-kolon-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-kolon-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active'); mlzState.kolonMat=this.dataset.kolon;
    });
  });
  [['mlz-ring','cevreMalzeme'],['mlz-rod','kazikMalzeme'],['mlz-toprak-kazik','toprakKazik']].forEach(function(pair){
    var el=document.getElementById(pair[0]);
    function refreshEarth(){mlzState[pair[1]]=pair[1]==='toprakKazik'?el.valueAsNumber:el.value;}
    el.addEventListener('input',refreshEarth);el.addEventListener('change',refreshEarth);
  });
  var binaAEl=document.getElementById('mlz-bina-a');
  if(binaAEl) binaAEl.addEventListener('change',function(){mlzState.binaA=parseFloat(this.value)||10;});
  var binaBEl=document.getElementById('mlz-bina-b');
  if(binaBEl) binaBEl.addEventListener('change',function(){mlzState.binaB=parseFloat(this.value)||10;});
  // Asansör
  document.querySelectorAll('.mlz-asan-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-asan-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active'); mlzState.asansor=this.dataset.asan==='var';
      var ad=document.getElementById('mlz-asan-detay');
      if(ad) ad.style.display=mlzState.asansor?'grid':'none';
      if(mlzState.asansor) mlzAsanVarsayilanDoldur();
    });
  });
  // Diyafon
  document.querySelectorAll('.mlz-diyafon-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-diyafon-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active'); mlzState.diyafon=this.dataset.diyafon;
    });
  });
  // İnternet altyapısı
  document.querySelectorAll('.mlz-net-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-net-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active'); mlzState.internetAltyapi=this.dataset.net;
    });
  });
  // Kamera
  document.querySelectorAll('.mlz-kam-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-kam-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active');
      var ka=document.getElementById('mlz-kam-adet');
      var kg=document.getElementById('mlz-kam-gun');
      if(this.dataset.kam==='var'){
        ka.style.display='block'; kg.style.display='block';
        mlzState.kamera=parseInt(document.getElementById('mlz-kamera-sayi').value)||2;
        mlzState.kameraGun=parseInt(document.getElementById('mlz-kamera-gun').value)||15;
      } else {
        ka.style.display='none'; kg.style.display='none'; mlzState.kamera=0;
      }
    });
  });
  var kamSayi=document.getElementById('mlz-kamera-sayi');
  if(kamSayi) kamSayi.addEventListener('change',function(){mlzState.kamera=parseInt(this.value)||0;});
  var kamGun=document.getElementById('mlz-kamera-gun');
  if(kamGun) kamGun.addEventListener('change',function(){mlzState.kameraGun=parseInt(this.value)||15;});
  /* ── ORTAK MAHAL / BODRUM / ŞARJ / DAİRE FAZI ── */
  function mlzNum(id,fb){var e=document.getElementById(id);if(!e)return fb;var v=parseFloat(e.value);return isNaN(v)?fb:v;}
  function mlzBagla(id,fn){var e=document.getElementById(id);if(e)e.addEventListener('change',fn);}
  mlzBagla('mlz-om-lamba',function(){mlzState.ortak.lambaKat=mlzNum('mlz-om-lamba',2);});
  mlzBagla('mlz-om-priz',function(){mlzState.ortak.prizKat=mlzNum('mlz-om-priz',0);});
  mlzBagla('mlz-om-giris',function(){mlzState.ortak.girisLamba=mlzNum('mlz-om-giris',2);});
  mlzBagla('mlz-om-hidrofor',function(){mlzState.ortak.hidroforKw=mlzNum('mlz-om-hidrofor',0);});
  mlzBagla('mlz-om-otopark',function(){mlzState.ortak.otoparkKw=mlzNum('mlz-om-otopark',0);});
  mlzBagla('mlz-om-diger',function(){mlzState.ortak.digerKw=mlzNum('mlz-om-diger',0);});
  mlzBagla('mlz-asan-lamba',function(){mlzState.asanGir.lamba=mlzNum('mlz-asan-lamba',0);});
  mlzBagla('mlz-asan-priz',function(){mlzState.asanGir.priz=mlzNum('mlz-asan-priz',0);});
  mlzBagla('mlz-asan-buton',function(){mlzState.asanGir.buton=mlzNum('mlz-asan-buton',0);});
  mlzBagla('mlz-asan-kw',function(){mlzState.asanGir.kw=mlzNum('mlz-asan-kw',0);});
  [['mlz-sen-uret',mlzSenUret],['mlz-sen-kopyala',mlzSenKopyala],
   ['mlz-sen-yukle',mlzSenYukle],['mlz-sen-kaydet',mlzSenKaydet]].forEach(function(a){
    var b=document.getElementById(a[0]); if(b) b.addEventListener('click',a[1]);
  });
  mlzSenListeRender();
  var kwBtn=document.getElementById('mlz-asan-kw-btn');
  if(kwBtn) kwBtn.addEventListener('click',mlzMotorTabloAc);
  var modalX=document.getElementById('mlz-modal-x');
  if(modalX) modalX.addEventListener('click',mlzMotorTabloKapat);
  var modalOvl=document.getElementById('mlz-modal-ovl');
  if(modalOvl) modalOvl.addEventListener('click',function(e){ if(e.target===this) mlzMotorTabloKapat(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'||e.keyCode===27) mlzMotorTabloKapat(); });
  document.querySelectorAll('.mlz-opano-btn').forEach(function(b){
    b.addEventListener('click',function(){
      document.querySelectorAll('.mlz-opano-btn').forEach(function(x){x.classList.remove('active');});
      this.classList.add('active');
      mlzState.ortak.ayriPano=this.dataset.opano==='var';
    });
  });
  var hpEkle=document.getElementById('mlz-hpano-ekle');
  if(hpEkle) hpEkle.addEventListener('click',mlzHPanoEkle);
  var ohEkle=document.getElementById('mlz-ortak-hacim-ekle');
  if(ohEkle) ohEkle.addEventListener('click',mlzOrtakHacimEkle);
  // Hesapla
  var mlzBtn=document.getElementById('mlz-hesapla-btn');
  if(mlzBtn) mlzBtn.addEventListener('click',mlzHesapla);
});
