/* sulama-toplu-sulama.js — Sulama hesaplama aracı · toplu senaryo ve kontrol çıktısı (12.12.2026, burak)
   "Mevcut pompaya elektrik kurulumu" aracındaki 39 tekliflik toplu çıktının karşılığı. Tek tıkla 48 durum:
   3 enerji (yalnız güneş / şebeke / hibrit) × 4 dinamik su seviyesi × 4 günlük su ihtiyacı. Formdaki diğer girdiler ortak.
   Her durumda: önerilen sistem, üç senaryo (tek / zonlu / depolu), üç fiyat kademesi ve üç grup kontrol:
     fiyat      : teklif üretildi mi, fiyatı eksik / 0 TL / çarpım hatası / toplam tutarlı mı (elektrik aracıyla aynı ölçüt)
     muhendislik: pompa eğrisi × sistem eğrisi, debi ve günlük su (ton/saat × saat), hidrolik güç, basma yüksekliği bileşenleri,
                  Hazen-Williams hat kaybı (bağımsız hesap), boru ve kolon hızı, kuyu debisi, pompa dalma derinliği, GES kuralları
     tutarlilik : aynı motor, enerji ve mesafelerle "Mevcut pompaya elektrik kurulumu" aracı aynı sürücüyü, paneli, akımı ve
                  elektrik malzemesini veriyor mu (KURALLAR.md K-26)
   Arayüz: index.html [data-toplu-sulama] düğmesi (firma ekranı). Node: tests/toplu-sulama.cjs aynı fonksiyonu çağırır.
   Birimler: debi ton/saat (1 m³ su = 1 ton), yükseklik metre (K-09). */

var TOPLU_SULAMA_DINAMIK = [20, 45, 80, 120];        // m, pompa çalışırken su seviyesi
var TOPLU_SULAMA_SU = [40, 100, 200, 300];           // ton/gün
// Arazi günlük suya göre ölçeklenir (pik ihtiyaç ton/dönüm/gün ≈ mm/gün): sabit arazide 300 ton/gün "aşırı sulama" olur, durum gerçekçi olmaz.
var TOPLU_SULAMA_PIK = {damla:6, yagmurlama:8, salma:15};
function topluSulamaArazi(gs, yontem){ return Math.max(1, Math.round(gs / (TOPLU_SULAMA_PIK[yontem] || 6) * 2) / 2); }
var TOPLU_SULAMA_SISTEM = [['solar', 'Yalnız güneş'], ['sebeke', 'Şebeke'], ['hibrit', 'Hibrit']];

function topluSulamaKontrol(s, extra){
  var p = s.pumpPick, out = [];
  var ekle = function(id, ad, ok, deger, beklenen, engel){ out.push({id:id, ad:ad, ok:!!ok, deger:deger, beklenen:beklenen, engel:engel !== false}); };
  var r2 = function(v){ return Math.round(v * 100) / 100; };
  // M-01 / M-02 kapsam sınırıdır (hesap hatası değil): katalogda bu debi-basmaya pompa ya da 22 kW altı motor yok. Toplu çıktıda "kapsam dışı" ayrı sayılır.
  ekle('M-01', 'Motor gücü 13 standart kademeden biri (K-10)', MOTOR_KADEMELERI.some(function(m){ return m.kw === s.secPompGuc; }), s.secPompGuc + ' kW', '1,1 … 22 kW', false);
  ekle('M-02', 'Pompa modeli katalog eğrisinden seçildi', !!p, p ? p.brand + ' ' + p.model : 'katalog dışı', 'Pedrollo 4SR / 6SR eğrisi', false);
  out.forEach(function(k){ k.kapsam = true; });
  if(p){
    var m = PUMP_MODELS.filter(function(x){ return x.model === p.model; })[0];
    var hPompa = m ? pumpHeadAt(m, p.Qop) : null, hSistem = s.systemStaticM + s.systemK * p.Qop * p.Qop;
    ekle('M-03', 'Çalışma noktası pompa eğrisi ile sistem eğrisinin kesişimi', hPompa != null && Math.abs(hPompa - hSistem) <= 1,
      'pompa ' + r2(hPompa) + ' m, sistem ' + r2(hSistem) + ' m @ ' + p.Qop + ' ton/saat', 'fark ≤ 1 metre');
    ekle('M-04', 'Çalışma debisi tasarım debisinin %98–135\'i', p.Qop >= s.subDebi * 0.98 - 1e-6 && p.Qop <= s.subDebi * 1.35 + 1e-6,
      p.Qop + ' / ' + r2(s.subDebi) + ' ton/saat', '0,98–1,35 ×');
    var gunluk = (s.depolu ? (S.gunlukSu || 0) : (S.gunlukSu || 0));
    ekle('M-05', 'Günlük su = debi × çalışma saati (ton/saat × saat)', Math.abs(p.Qop * p.hours - gunluk) <= Math.max(0.5, gunluk * 0.02),
      p.Qop + ' × ' + p.hours + ' = ' + r2(p.Qop * p.hours) + ' ton', gunluk + ' ton/gün');
    var p2 = 9.81 * (p.Qop / 3600) * p.Hop / p.etaP;
    ekle('M-06', 'Hidrolik güç ρ·g·Q·H/η bağımsız hesapla aynı ve motor gücünü aşmıyor', Math.abs(p2 - p.p2req) <= Math.max(0.03, p.p2req * 0.02) && p.p2req <= p.p2 + 1e-9,
      r2(p2) + ' kW (uygulama ' + p.p2req + ' kW), motor ' + p.p2 + ' kW', 'eşit, ≤ motor');
    if(m){
      var qMax = m.q[m.q.length - 1], maxP = 0, qAt = 0;
      for(var q = p.Qop; q <= qMax + 1e-9; q += Math.max(0.05, (qMax - p.Qop) / 40)){
        var h = pumpHeadAt(m, q); if(h == null) break;
        var pp = 9.81 * (q / 3600) * h / pumpEtaAt(m, q); if(pp > maxP){ maxP = pp; qAt = q; }
      }
      ekle('M-07', 'Su seviyesi yükselince (eğri sağa kayınca) motor aşırı yüklenmiyor', maxP <= p.p2 * 1.05,
        'en çok ' + r2(maxP) + ' kW @ ' + r2(qAt) + ' ton/saat, motor ' + p.p2 + ' kW', '≤ motor × 1,05', false);
    }
    ekle('M-08', 'Pompa en iyi verim bölgesine yakın (BEP oranı)', p.bepRatio >= 0.6 && p.bepRatio <= 1.25, String(p.bepRatio), '0,6–1,25', false);
  }
  var bilesen = s.dinamikSeviye + s.kolon.lossM + s.kuyuAgziM;
  ekle('M-09', 'Basma yüksekliği = dinamik seviye + kolon kaybı + kuyu ağzı yükü', Math.abs(bilesen - s.toplamManometrikM) <= 0.2,
    r2(s.dinamikSeviye) + ' + ' + s.kolon.lossM + ' + ' + s.kuyuAgziM + ' = ' + r2(bilesen) + ' m', s.toplamManometrikM + ' m');
  if(!s.depolu && s.boru && s.boru.d_m){
    var C = {hdpe:140, pvc:150, galvaniz:120}[S.boruTip] || 140, Q = s.Q_ana, L = s.uzakKullanilan;
    var hf = 10.67 * L * 1.15 * Math.pow(Q, 1.852) / (Math.pow(C, 1.852) * Math.pow(s.boru.d_m, 4.87));
    var v = 4 * Q / (Math.PI * s.boru.d_m * s.boru.d_m), hm = 2.5 * v * v / (2 * 9.81);
    var bar = (hf + hm) / 10.2;
    ekle('M-10', 'Ana hat kaybı Hazen-Williams bağımsız hesapla aynı', Math.abs(bar - s.anaHatKayip) <= 0.11, r2(bar) + ' bar (uygulama ' + s.anaHatKayip + ' bar)', '± 0,1 bar');
    ekle('M-11', 'Ana boru hızı 0,3–2,0 m/s', v >= 0.3 && v <= 2.0, r2(v) + ' m/s (Ø' + s.boru.d_mm + ')', '0,3–2,0 m/s', v > 2.0);
  }
  ekle('M-12', 'Kuyu içi kolon borusu hızı ≤ 2,0 m/s', s.kolon.v <= 2.0, s.kolon.v + ' m/s (Ø' + s.kolon.od + ')', '≤ 2,0 m/s');
  if(S.kuyuDebi > 0 && p){
    var oran = p.Qop / S.kuyuDebi, beklenenDurum = (S.gunlukSu > S.kuyuDebi * 20 || oran > 1.05) ? 'bad' : oran > 0.85 ? 'border' : 'ok';
    ekle('M-13', 'Kuyu debisi uyarısı pompa debisiyle tutarlı', s.debiDurum === beklenenDurum || (s.depolu && s.debiDurum !== 'ok'),
      'pompa ' + p.Qop + ' / kuyu ' + S.kuyuDebi + ' ton/saat → ' + s.debiDurum, beklenenDurum);
  }
  if(S.kuyuDerinlik > 0){
    ekle('M-14', 'Pompa dalma derinliği: dinamik seviyenin ≥ 3 m altında, kuyu dibinin ≥ 1 m üstünde',
      s.pompaDer >= s.dinamikSeviye + 3 - 1e-9 && s.pompaDer <= S.kuyuDerinlik - 1 + 1e-9,
      'askı ' + s.pompaDer + ' m, dinamik ' + s.dinamikSeviye + ' m, kuyu ' + S.kuyuDerinlik + ' m', 'dinamik + 3 ≤ askı ≤ kuyu − 1', false);
  }
  var gesVar = S.sistemTercih !== 'sebeke';
  if(gesVar && s.gesSizing){
    var z = s.gesSizing, dc = s.dcCheck || {};
    ekle('G-01', 'Sürücü motorun bir üst kademesi (K-11)', s.invKW >= surucuHedefKw(s.secPompGuc) - 1e-9, s.invKW + ' kW sürücü / ' + s.secPompGuc + ' kW motor', '≥ ' + surucuHedefKw(s.secPompGuc) + ' kW');
    ekle('G-02', 'Tepe güneşte panel gücü pompa giriş gücünün %' + (s.boost ? 85 : 90) + '\'ı (K-21)', z.peakPct >= (s.boost ? 85 : 90), '%' + z.peakPct, '≥ %' + (s.boost ? 85 : 90));
    ekle('G-03', 'Soğukta dizi açık devre gerilimi sürücü sınırında', dc.vocOk !== false, (dc.vocStr || '—') + ' V / ' + (dc.vdcMax || '—') + ' V', '≤ azami DC');
    if(S.sistemTercih === 'solar') ekle('G-04', 'Yalnız güneş: ortalama gün GES üretimi günlük suyun enerjisini karşılıyor', z.supplyKwh >= s.gunlukEnerjiKwh * 0.95,
      z.supplyKwh + ' kWh / ' + s.gunlukEnerjiKwh + ' kWh' + (s.boost ? ' (DC boost sınırı 3200 W, K-13: uyarı)' : z.dcAkimSiniri ? ' (sürücü DC akımı ' + z.dcAkimSiniri.idc + ' A, en çok ' + z.dcAkimSiniri.kalan + ' dizi, K-21: uyarı)' : ''), '≥ %95', !s.boost && !z.dcAkimSiniri);
  }
  return out;
}

function topluSulamaTutarlilik(s){
  // Aynı motor, enerji, mesafe ve hedefle elektrik aracını çalıştır; ortak sonuçları karşılaştır (K-26).
  if(s.motorKademeDisi || !MOTOR_KADEMELERI.some(function(m){ return m.kw === s.secPompGuc; })) return {karsilastirildi:false, neden:'Motor standart kademe dışı (' + s.secPompGuc + ' kW); elektrik aracı hesaplamaz.', farklar:[], ayni:false};
  var y = Object.assign({}, S);
  try {
    Object.assign(S, {elkMotorKw:s.secPompGuc, motorFaz:s.motorFaz || 'tri', kuyuMontaj:'montaj', elkPompaDer:s.pompaDer, gunesHedef:s.gesHedef || 'gunes',
      calismaSure:s.motorPinKw > 0 ? s.gunlukEnerjiKwh / s.motorPinKw : S.calismaSure, trafoMesafe:Number(S.trafoMesafe) > 0 ? S.trafoMesafe : 25});
    var r = hesapElektrikTeklifi();
    if(!r.available) return {karsilastirildi:false, neden:'Elektrik aracı teklif üretmedi: ' + (r.missing || []).join(', '), farklar:[], ayni:false};
    var e = r.scenario, f = [];
    var kars = function(ad, a, b, tol){ var ok = typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= (tol || 0) : a === b; if(!ok) f.push({alan:ad, sulamaAraci:a, elektrikAraci:b}); };
    var ges = S.sistemTercih !== 'sebeke';
    kars('Motor akımı (A)', +s.motorAkimA.toFixed(1), +r.inputsUsed.akimA.toFixed(1), 0.05);
    if(ges){ kars('Sürücü (kW)', s.invKW, e.invKW); kars('Panel adedi', s.toplamP, e.toplamP); kars('Seri panel', s.ns, e.ns); kars('Dizi', s.strings, e.strings); kars('Kurulu güç (kWp)', s.totKwp, e.totKwp, 0.01); }
    // Elektrik malzeme satırları (işçilik ve şebeke/trafo teklif satırları hariç: pompa indirme işçiliği sulama aracında "Sulama" bölümünde)
    var bom = buildBomForScenario(s, hesapZon(s)), m = buildInvestmentModel(bom, s);
    // Depolu senaryoda hidrofor (ikinci pompa) ve depo seviye kalemleri yalnız sulama aracında olur; hidrofor akımı besleme ve kablo kesitini büyütebilir.
    var depoKalemi = /Hidrofor|hidrofor|Seviye|seviye/;
    var hidrofor = !!(s.booster && s.booster.motorKw);
    var satir = function(rows){ return rows.filter(function(x){ return x.section === 'electric' && !x.labor && x.unitPrice != null && !/^Genel gider|^Kâr|Şebeke bağlantı bedeli|Trafo temin/.test(x.name) && !depoKalemi.test(x.name) && !(hidrofor && /kablo/i.test(x.name)); })
      .map(function(x){ return x.name + ' | ' + x.quantity + ' ' + (x.unit || '') + ' | ' + x.unitPrice; }); };
    var a = satir(m.rows), b = satir(r.cost.rows);
    a.filter(function(x){ return b.indexOf(x) < 0; }).forEach(function(x){ f.push({alan:'Malzeme satırı yalnız sulama aracında', sulamaAraci:x, elektrikAraci:null}); });
    b.filter(function(x){ return a.indexOf(x) < 0; }).forEach(function(x){ f.push({alan:'Malzeme satırı yalnız elektrik aracında', sulamaAraci:null, elektrikAraci:x}); });
    var topla = function(rows){ return Math.round(rows.filter(function(x){ return x.section === 'electric' && !x.labor && x.total != null && !/^Genel gider|^Kâr/.test(x.name); }).reduce(function(t, x){ return t + x.total; }, 0) * 100) / 100; };
    return {karsilastirildi:true, ayni:!f.length, farklar:f, not:hidrofor ? 'Depolu sistem: hidrofor ve depo kalemleri ile kablo satırları karşılaştırmaya alınmadı (hidrofor ek akım çeker).' : null, elektrikMalzemeTl:{sulamaAraci:topla(m.rows), elektrikAraci:topla(r.cost.rows)},
      elektrikAraci:{surucuKw:e.invKW || null, panel:e.toplamP, kWp:e.totKwp, akimA:+r.inputsUsed.akimA.toFixed(2), toplamKdvHaric:r.cost.totalInvestment}};
  } finally {
    Object.keys(S).forEach(function(k){ delete S[k]; }); Object.assign(S, y);
  }
}

function topluSulamaCiktisi(){
  var yedek = Object.assign({}, S), liste = [], ozet = [];
  // Form boşsa referans saha (tarla, mısır, damla, 10 dönüm, en uzak nokta 200 m)
  var taban = Object.assign({uretimTipi:'tarla', urunTip:'misir', sulamaYontem:'damla', araziDonum:10, uzakNokta:200, calismaSure:8, dmod:'biliyorum'}, {});
  Object.keys(taban).forEach(function(k){ if(yedek[k] !== undefined && yedek[k] !== '' && yedek[k] !== 0 && yedek[k] !== null && !(typeof yedek[k] === 'number' && isNaN(yedek[k]))) taban[k] = yedek[k]; });
  var kademeAktif = yedek.fiyatKademe;   // ham değer (boşsa boş kalır; fiyatKademesi() varsayılanı Kaliteli)
  try {
    TOPLU_SULAMA_SISTEM.forEach(function(sy){ TOPLU_SULAMA_DINAMIK.forEach(function(din){ TOPLU_SULAMA_SU.forEach(function(gs){
      Object.keys(S).forEach(function(k){ delete S[k]; }); Object.assign(S, yedek, taban, {oncelik:'uzunomur', oncelik2:''});
      var saat = Number(S.calismaSure) > 0 ? Number(S.calismaSure) : 8;
      Object.assign(S, {sistemTercih:sy[0], sebekeDurum:sy[0] === 'solar' ? 'yok' : 'var', dmod:'biliyorum', dinamikSu:din, statikSu:Math.max(1, din - 10), kuyuDerinlik:din + 40,
        gunlukSu:gs, gunlukSuState:'manual', kuyuDebi:Math.round(gs / saat * 1.4 * 10) / 10, calismaSure:saat});
      // Arazi, en uzak nokta ve tarla ölçüsü günlük sudan türetilir (form değerleri bu duruma ait değil); ağaç/sıra sayısı alanla yeniden hesaplanır.
      var don = topluSulamaArazi(gs, S.sulamaYontem);
      Object.assign(S, {araziDonum:don, uzakNokta:Math.max(60, Math.round(Math.sqrt(don * 1000))), tipTarlaEn:0, tipTarlaBoy:0, tipToplamSira:0, tipManualAgac:0, tipToplamAgac:0});
      if(sy[0] !== 'solar' && !(Number(S.trafoMesafe) > 0)) S.trafoMesafe = 150;
      var no = liste.length + 1, girdi = {sistem:sy[1], dinamikSuM:din, statikSuM:S.statikSu, kuyuDerinlikM:S.kuyuDerinlik, gunlukSuTon:gs, calismaSaat:saat, kuyuDebiTonSaat:S.kuyuDebi,
        sulamaYontem:S.sulamaYontem, uretimTipi:S.uretimTipi, urun:S.urunTip, araziDonum:S.araziDonum, enUzakNoktaM:S.uzakNokta, zonSayisi:null, trafoMesafeM:sy[0] === 'solar' ? null : S.trafoMesafe};
      var a, hata = null;
      try {
        a = ENGINE.analyze();
        // Zon sayısı formda girilir; toplu durumda hidrolik en az zon sayısı girilmiş kabul edilir (yoksa her durumda aynı "zon yetmiyor" uyarısı çıkar).
        var minZon = a && a.scenarios[0] ? a.scenarios[0].hidrolikMinZon : 0;
        if(minZon > (Number(S.hatSayisi) || 1)){ S.hatSayisi = minZon; a = ENGINE.analyze(); }
      } catch(err){ hata = String(err && err.message || err); }
      if(!a){ liste.push({no:no, girdi:girdi, hata:hata}); ozet.push({no:no, sistem:sy[1], dinamikSuM:din, gunlukSuTon:gs, hata:hata, temiz:false, muhendislikUygun:false, tutarli:false}); return; }
      var s = a.recommended, bom = a.bomByScenario[s.tipi], cost = buildInvestmentModel(bom, s), rows = cost.rows || [];
      var mal = rows.filter(function(x){ return !x.labor; });
      var teklifSatiri = function(x){ return /Şebeke bağlantı bedeli|Trafo temin/.test(x.name); };   // dağıtım şirketi / trafo teklifi: kullanıcı girer
      var fiyat = {teklifUretildi:!!cost.available,
        fiyatiEksik:mal.filter(function(x){ return (x.unitPrice == null || x.awaiting) && !x.optional && !x.ayriTeklif && !teklifSatiri(x); }).map(function(x){ return x.name; }),
        dagitimTeklifiBekleyen:mal.filter(teklifSatiri).filter(function(x){ return x.unitPrice == null; }).map(function(x){ return x.name; }),
        sifirTl:mal.filter(function(x){ return x.total === 0 && !x.optional; }).map(function(x){ return x.name; }),
        carpimHatasi:rows.filter(function(x){ return x.unitPrice != null && x.total != null && Math.abs(x.quantity * x.unitPrice - x.total) > 0.02 * Math.max(1, x.quantity); }).map(function(x){ return x.name; }),
        toplamTutarli:Math.abs(rows.reduce(function(t, x){ return t + (x.total || 0); }, 0) - cost.totalInvestment) < 1};
      fiyat.temiz = fiyat.teklifUretildi && !fiyat.fiyatiEksik.length && !fiyat.sifirTl.length && !fiyat.carpimHatasi.length && fiyat.toplamTutarli;
      var muh = topluSulamaKontrol(s), tut = topluSulamaTutarlilik(s);
      var kademeler = null;
      if(typeof FIYAT_KADEME_SIRASI !== 'undefined'){
        kademeler = FIYAT_KADEME_SIRASI.map(function(id){ S.fiyatKademe = id; var c = buildInvestmentModel(bom, s); return {kademe:FIYAT_KADEMELERI[id].ad, toplam:c.totalInvestment, kismi:!!c.partial}; });
        S.fiyatKademe = kademeAktif;
      }
      var p = s.pumpPick, z = s.gesSizing;
      var engel = muh.filter(function(k){ return !k.ok && k.engel; }), uyari = muh.filter(function(k){ return !k.ok && !k.engel; });
      var sonuc = {
        onerilen:s.label, pompa:p ? p.brand + ' ' + p.model + (typeof pompaModelOkunusu === 'function' ? ' (' + pompaModelOkunusu(p.model) + ')' : '') : 'katalog dışı (ön tahmin)',
        motorKw:s.secPompGuc, motorKademeDisi:!!s.motorKademeDisi, motorAkimA:s.motorAkimA, debiTonSaat:p ? p.Qop : +s.subDebi.toFixed(2), basmaYuksekligiM:p ? p.Hop : s.toplamManometrikM,
        pompaCalismaSaat:s.pompaCalismaSaat, kuyuAgziBar:s.kuyuAgziBar, anaBoru:s.boru.d_mm + ' mm', kolonBorusu:'Ø' + s.kolon.od + ' PE100 PN16', pompaAskiM:s.pompaDer,
        zon:a.zonByScenario[s.tipi] ? a.zonByScenario[s.tipi].zon : 1, gunlukEnerjiKwh:s.gunlukEnerjiKwh,
        ges:S.sistemTercih === 'sebeke' ? null : {surucuKw:s.invKW, panel:s.toplamP, panelW:s.pW, kWp:s.totKwp, dizi:s.strings + ' × ' + s.ns, tepeYuzde:z && z.peakPct, gunlukUretimKwh:z && z.supplyKwh, durum:s.solarSizingLabel},
        kapasite:typeof senaryoKapasite === 'function' ? senaryoKapasite(s) : null, toplamKademe:typeof fiyatKademesi === 'function' ? FIYAT_KADEMELERI[fiyatKademesi()].ad : null, toplamKdvHaric:cost.totalInvestment, elektrik:cost.electric, sulama:cost.water, sezonEnerjiTl:cost.seasonCost, kademeler:kademeler,
        senaryolar:a.scenarios.map(function(x){ var c = buildInvestmentModel(a.bomByScenario[x.tipi], x); return {tip:x.tipi, ad:x.label, gosterildi:a.visibleScenarios.indexOf(x) >= 0, puan:x.kararPuani, motorKw:x.secPompGuc, debiTonSaat:x.pumpPick ? x.pumpPick.Qop : null, toplam:c.totalInvestment}; }),
        uyarilar:(a.warnings || []).map(function(w){ if(typeof w === 'string') return w; var m = w.mesaj || w.text || w.msg || w.title; var t = {krit:'KRİTİK', warn:'UYARI', info:'BİLGİ'}[w.tip]; return m ? (t ? t + ': ' : '') + m : JSON.stringify(w); }).slice(0, 12)
      };
      var kontrol = {fiyat:fiyat, muhendislik:muh, tutarlilik:tut,
        temiz:fiyat.temiz, kapsamDisi:muh.some(function(k){ return k.kapsam && !k.ok; }), muhendislikUygun:!engel.length, muhendislikEngel:engel.map(function(k){ return k.id + ' ' + k.ad; }), muhendislikUyari:uyari.map(function(k){ return k.id + ' ' + k.ad; }),
        tutarli:tut.karsilastirildi ? tut.ayni : null};
      girdi.zonSayisi = Number(S.hatSayisi) || 1; liste.push({no:no, girdi:girdi, sonuc:sonuc, kontrol:kontrol});
      ozet.push({no:no, sistem:sy[1], dinamikSuM:din, gunlukSuTon:gs, pompa:sonuc.pompa, motorKw:s.secPompGuc, debiTonSaat:sonuc.debiTonSaat, basmaM:sonuc.basmaYuksekligiM,
        panel:sonuc.ges ? sonuc.ges.panel : null, toplamKdvHaric:cost.totalInvestment, temiz:fiyat.temiz, fiyatiEksik:fiyat.fiyatiEksik.length,
        kapsamDisi:kontrol.kapsamDisi, muhendislikUygun:kontrol.muhendislikUygun, muhendislikEngel:kontrol.muhendislikEngel, muhendislikUyari:kontrol.muhendislikUyari.length, tutarli:kontrol.tutarli,
        tutarsizlik:tut.farklar ? tut.farklar.length : 0, kapasiteMesaji:sonuc.kapasite ? sonuc.kapasite.mesaj : null});
    }); }); });
  } finally {
    Object.keys(S).forEach(function(k){ delete S[k]; }); Object.assign(S, yedek);
  }
  var ad = function(x){ return x.sistem + ' · dinamik ' + x.dinamikSuM + ' m · ' + x.gunlukSuTon + ' ton/gün'; };
  return {uretildi:new Date().toISOString(), uygulama:'Tarımsal Sulama Asistanı · Sulama hesaplama aracı toplu çıktısı', adet:liste.length,
    not:'3 enerji × 4 dinamik su seviyesi (' + TOPLU_SULAMA_DINAMIK.join(', ') + ' m) × 4 günlük su (' + TOPLU_SULAMA_SU.join(', ') + ' ton/gün). Kuyu derinliği dinamik + 40 m, statik dinamik − 10 m, kuyu debisi ihtiyacın 1,4 katı. Arazi günlük sudan (damla 6, yağmurlama 8, salma 15 ton/dönüm/gün pik), en uzak nokta arazinin bir kenarı kadar. Formdaki diğer girdiler (ürün, yöntem, çalışma saati, panel, fiyat kademesi) ortak. Fiyatlar KDV hariç. Birimler: ton/saat, metre.',
    ozet:ozet, temizTeklif:ozet.filter(function(x){ return x.temiz; }).length,
    sorunluTeklif:ozet.filter(function(x){ return !x.temiz; }).map(ad),
    muhendislikUygunOlmayan:ozet.filter(function(x){ return !x.muhendislikUygun; }).map(function(x){ return ad(x) + ': ' + (x.hata || (x.muhendislikEngel || []).join('; ')); }),
    kapsamDisi:ozet.filter(function(x){ return x.kapsamDisi; }).map(function(x){ return ad(x) + ': ' + (x.kapasiteMesaji || ((x.pompa || '') + ', ' + x.motorKw + ' kW')); }),
    tutarsiz:ozet.filter(function(x){ return x.tutarli === false; }).map(ad),
    karsilastirilamayan:ozet.filter(function(x){ return x.tutarli === null; }).map(ad),
    teklifler:liste};
}

if(typeof document !== 'undefined' && document.addEventListener){
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-toplu-sulama]'); if(!t) return;
    var not = t.parentNode && t.parentNode.querySelector('.toplu-not');
    if(not) not.textContent = ' Hesaplanıyor…';
    setTimeout(function(){
      var o; try { o = topluSulamaCiktisi(); } catch(err){ if(not) not.textContent = ' Hata: ' + err.message; return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], {type:'application/json'}));
      a.download = 'sulama-toplu-ciktisi-' + o.adet + '-' + o.uretildi.slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove();
      if(not) not.textContent = ' ' + o.adet + ' durum indirildi · fiyatı temiz ' + o.temizTeklif + ' · mühendislik uygun ' + (o.adet - o.muhendislikUygunOlmayan.length) + ' · elektrik aracıyla tutarsız ' + o.tutarsiz.length + '.';
    }, 30);
  });
}
