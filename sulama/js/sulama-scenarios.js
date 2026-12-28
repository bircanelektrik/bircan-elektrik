/* sulama-scenarios.js — Senaryo üretimi: hesapSenaryo, uretSenaryolar, hesapZon */


function getSolarSizingProfile(){
  const systemPref = String(S.sistemTercih || 'solar').toLowerCase();
  const isSolarOnly = systemPref === 'solar' || systemPref === 'gunes';
  const band = isSolarOnly
    ? {
        minimum: 2.20,
        balanced: 2.35,
        reserve: 2.50,
        modeLabel: 'Sadece güneş'
      }
    : {
        minimum: 1.70,
        balanced: 1.85,
        reserve: 2.05,
        modeLabel: 'Güneş + şebeke'
      };
  const hasCost = typeof isMaliyetMode === 'function' && isMaliyetMode();
  const hasLong = typeof isUzunOmurMode === 'function' && isUzunOmurMode();
  const hasEff = typeof isVerimliMode === 'function' && isVerimliMode();
  if(hasCost){
    return {
      factor: band.minimum,
      tier: 'minimum',
      label: 'Minimum çalışır kurulum',
      note: band.modeLabel + ' modunda ilk yatırım alt bantta tutulur; düşük ışınım ve sıcak panel koşullarında rezerv sınırlıdır.'
    };
  }
  if(hasLong && hasEff){
    return {
      factor: band.reserve,
      tier: 'reserve',
      label: 'Güvenli rezervli kurulum',
      note: band.modeLabel + ' modunda sıcaklık, kirlenme ve zayıf ışınım için daha rahat güvenlik payı bırakılır.'
    };
  }
  if(hasEff){
    return {
      factor: band.reserve,
      tier: 'reserve',
      label: 'Güvenli rezervli kurulum',
      note: band.modeLabel + ' modunda premium verim hedefi için enerji paketi daha geniş rezerv ile seçilir.'
    };
  }
  return {
    factor: band.balanced,
    tier: 'balanced',
    label: 'Dengeli kurulum',
    note: band.modeLabel + ' modunda tipik saha kayıpları için dengeli ve savunulabilir bir ön boyutlandırma uygulanır.'
  };
}


function evaluateSolarSizing(secPompGuc, totKwp, psh, runtimeHours, profile){
  const systemPref = String(S.sistemTercih || 'solar').toLowerCase();
  const isSolarOnly = systemPref === 'solar' || systemPref === 'gunes';
  const band = isSolarOnly
    ? { assist:2.20, minimum:2.20, balanced:2.35, reserve:2.50 }
    : { assist:1.70, minimum:1.70, balanced:1.85, reserve:2.05 };
  const dcAcRatio = secPompGuc > 0 ? round1(totKwp / secPompGuc) : 0;
  const assistKwp = round1(secPompGuc * band.assist);
  const minKwp = round1(secPompGuc * band.minimum);
  const balancedKwp = Math.max(minKwp, round1(secPompGuc * band.balanced));
  const reserveKwp = Math.max(balancedKwp, round1(secPompGuc * band.reserve));
  const actualKwp = Math.max(0, Number(totKwp) || 0);
  let state = 'minimum';
  let label = 'Minimum calisir kurulum';
  let summary = 'Bu pompa gucu icin gunes paketi minimum calisir bantta tutuldu; rezerv sinirlidir.';

  if(actualKwp < assistKwp){
    state = 'assist';
    label = 'Sebeke destegi onerilir';
    summary = 'Bu pompa gucu icin kurulu guc minimum guven bandinin altinda kalir; destek gerekir.';
  } else if(actualKwp < balancedKwp){
    state = 'minimum';
    label = 'Minimum calisir kurulum';
    summary = 'Bu pompa icin minimum kurulu guc saglandi; ancak dusuk isinim ve sicak panel kosullarinda sinirdadir.';
  } else if(actualKwp < reserveKwp){
    state = 'balanced';
    label = 'Dengeli kurulum';
    summary = 'Bu pompa gucu icin dengeli guc bandi saglandi; tipik sezonda daha rahat calisir.';
  } else {
    state = 'reserve';
    label = 'Guvenli rezervli kurulum';
    summary = 'Bu pompa gucu icin rezervli kurulu guc saglandi; bulut, sicaklik ve yaslanma kayiplarina karsi daha rahat davranir.';
  }

  if(systemPref === 'hibrit' && (state === 'assist' || state === 'minimum')){
    summary += ' Hibrit kurguda sebeke gecisi guvenligini belirgin artirir.';
  } else if((systemPref === 'solar' || systemPref === 'gunes') && state !== 'reserve'){
    summary += ' Tam bagimsiz calisma iddiasi kurulmaz; sezon ve calisma disiplini onemlidir.';
  }

  return {
    factor: profile && profile.factor ? profile.factor : (isSolarOnly ? 2.20 : 1.70),
    profileLabel: profile && profile.label ? profile.label : label,
    profileNote: profile && profile.note ? profile.note : '',
    state,
    label,
    summary,
    dcAcRatio,
    psh,
    runtimeHours,
    assistKwp,
    minKwp,
    balancedKwp,
    reserveKwp,
    absoluteMinKwp: 0
  };
}

/* GES durumu (12.12.2026): eski ×2,2 katsayı bantları yerine gerçek boyutlandırmadan. Alan adları arayüz için korunur.
   Yalnız güneş: günlük enerji karşılama oranı (GES üretimi / pompanın günlük ihtiyacı). Hibrit: tepe güneşte tam güç yeterli, kalanı şebeke. */
function gesDurumu(z, gunlukE, secPompGuc){
  const hibrit = S.sistemTercih === 'hibrit';
  const oran = gunlukE > 0 ? z.supplyKwh / gunlukE : 1, tepeOk = z.peakPct >= (z.panels <= 8 ? 85 : 90);
  let state, label, summary;
  if(hibrit){
    state = tepeOk ? 'balanced' : 'minimum';
    label = tepeOk ? 'Güneşte tam güç, kalan enerji şebekeden' : 'Güneşte tam güce yakın';
    summary = 'Hibrit: GES tepe güneşte pompayı tam güçte çalıştıracak boyutta (' + z.panels + ' panel, ' + String(z.kwp).replace('.', ',') + ' kWp, tepe %' + z.peakPct + '). Günlük ihtiyacın ~%' + Math.min(100, Math.round(oran * 100)) + '\'i güneşten, kalanı şebekeden.';
  } else {
    state = oran < 0.95 ? 'assist' : oran < 1.05 ? 'minimum' : oran < 1.25 ? 'balanced' : 'reserve';
    label = state === 'assist' ? 'Günlük su için GES yetersiz' : state === 'minimum' ? 'Günlük suyu karşılar (sınırda)' : state === 'balanced' ? 'Günlük suyu karşılar' : 'Günlük suyu payla karşılar';
    summary = 'Yalnız güneş: ' + z.panels + ' panel (' + String(z.kwp).replace('.', ',') + ' kWp) ortalama günde ~' + String(z.supplyKwh).replace('.', ',') + ' kWh üretir; pompa günlük su için ~' + String(gunlukE).replace('.', ',') + ' kWh ister (%' + Math.round(oran * 100) + '). Bulutlu günde su azalır; tam bağımsızlık garantisi değildir.';
  }
  const r1 = v => Math.round(v * 10) / 10;
  return {factor:null, profileLabel:label, profileNote:'Verim zinciri %' + String(z.prPct).replace('.', ',') + ', ' + String(z.PSH).replace('.', ',') + ' tepe güneş saati.',
    state, label, summary, dcAcRatio:secPompGuc > 0 ? r1(z.kwp / secPompGuc) : 0, psh:z.PSH, runtimeHours:z.hours,
    assistKwp:r1(z.kwpTarget * 0.95), minKwp:r1(z.kwpTarget), balancedKwp:r1(z.kwpTarget * 1.05), reserveKwp:r1(z.kwpTarget * 1.25), absoluteMinKwp:0, enerjiOrani:+oran.toFixed(2)};
}

/* Tarayıcı formu boş yerleşim alanlarını ürün varsayılanıyla ve dönümden türetilen tarla ölçüsüyle doldurur.
   Motor da aynısını yapar; böylece aynı girdi testte ve tarayıcıda aynı sonucu verir. Dolu alana dokunmaz. */
function fillLayoutDefaults(){
  if(typeof applyProductionDefaults === 'function') applyProductionDefaults(false);
  const ctx = getFormContext();
  if(!S.uretimTipi || !ctx.isDrip) return;
  const alanM2 = (Number(S.araziDonum) || 0) * 1000;
  if(!(alanM2 > 0)) return;
  const en = Number(S.tipTarlaEn) || 0, boy = Number(S.tipTarlaBoy) || 0;
  const r1 = v => Math.round(v * 10) / 10;
  if(!en && !boy){ const side = r1(Math.sqrt(alanM2)); if(side >= 5 && side <= 5000){ S.tipTarlaEn = side; S.tipTarlaBoy = side; } }
  else if(en && !boy){ const b = r1(alanM2 / en); if(b >= 5 && b <= 5000) S.tipTarlaBoy = b; }
  else if(!en && boy){ const e = r1(alanM2 / boy); if(e >= 5 && e <= 5000) S.tipTarlaEn = e; }
}
function hesapSenaryo(cfg){
  fillLayoutDefaults();
  const {nKuyu:_inputKuyu=1, nHat=S.hatSayisi||1, sSure=S.calismaSure||8,
         teslim=S.teslimNokta, basincOvrd=null, label, desc, tipi} = cfg;
  const nKuyu = 1;

  const BP   = YB[S.sulamaYontem];
  const ds   = getDin();
  const gs   = S.gunlukSu;
  const uzak = S.uzakNokta || 150;
  const kotF = S.egimDurum==='egimli'?(S.kotFarki||0):0;
  const PSH  = GP[S.ilSecim]||5.2;
  // Panel gücü: Kullanıcı girişi (S.panelGuc) varsa öncelikli kullanılır.
  // Girilmemişse: Yüksek Verimli → 600W, Maliyet → 460W, diğer → 550W (piyasa standardı).
  // NOT: 460W artık piyasada neredeyse yok; varsayılan 550W olarak güncellendi (Nisan 2026).
  const _userPanelW = (typeof S.panelGuc==='number' && S.panelGuc >= 100 && S.panelGuc <= 800) ? S.panelGuc : 0;
  const pW = _userPanelW > 0 ? _userPanelW
            : (typeof isVerimliMode==='function'&&isVerimliMode()) ? 600
            : (typeof isMaliyetMode==='function'&&isMaliyetMode()) ? 460
            : 550;

  // Sistem başına debi – nKuyu ile bölüm
  const saatlikSis = gs / sSure;
  const pompaBasiDebi = saatlikSis / nKuyu;
  const gunlukPompaDebi = gs / nKuyu;
  const suSistem = gunlukPompaDebi;
  const Q_ana = saatlikSis / 3600;

  // Boru & basınç
  const boru       = secBoruCap(Q_ana);
  const anaHatKayip = hatKayipHW(Q_ana, boru.d_m, uzak);
  // Lateral hat kaybı — damla/sprinkler lateralinin ince borusundaki sürtünme
  // Debiyi gerçek yerleşim modelinden (damlatıcı × debi veya başlık × debi) türet.
  let lateralKayip = 0;
  let lateralDebiTekHat_m3h = 0;
  let outlets = 0;
  let lateralUzunluk_m = 0;
  let lateralBesleme = null;
  if(S.sulamaYontem==='damla' || S.sulamaYontem==='yagmurlama'){
    const d_lat = getLateralInnerDiameter(S.sulamaYontem);
    if(d_lat > 0){
      try {
        if(S.sulamaYontem==='damla' && typeof getDripLayoutModel==='function'){
          const m = getDripLayoutModel();
          // Bir laterale düşen damlatıcı sayısı × damlatıcı debisi (L/h → m³/h)
          const emittersPerRow = m.lateralCount > 0 ? Math.ceil(m.emitterCount / m.lateralCount) : 0;
          const dripFlow_lh = m.emitterFlow || S.tipDamlaticiDebi || 2;  // L/h
          lateralDebiTekHat_m3h = (emittersPerRow * dripFlow_lh) / 1000;  // m³/h
          lateralUzunluk_m = m.lateralLength || 0;
          outlets = emittersPerRow;
        } else if(S.sulamaYontem==='yagmurlama' && typeof getSprinklerLayoutModel==='function'){
          const m = getSprinklerLayoutModel();
          // Bir laterale düşen başlık sayısı × başlık debisi
          const sprinklersPerRow = m.lateralCount > 0 ? Math.ceil(m.sprinklerCount / m.lateralCount) : 0;
          const headFlow_m3h = m.headFlow || 1;
          lateralDebiTekHat_m3h = sprinklersPerRow * headFlow_m3h;
          lateralUzunluk_m = m.lateralLength || 0;
          outlets = sprinklersPerRow;
        }
      } catch(e){ /* layout model hazır değil, lateralKayip=0 kalır */ }
      if(lateralDebiTekHat_m3h > 0 && lateralUzunluk_m > 0){
        lateralKayip = hatKayipLateralHW(lateralDebiTekHat_m3h, d_lat, lateralUzunluk_m, outlets);
        // Uzun lateralde (ör. 50 dönüm bahçede 224 m) uçtan besleme 3 bar kayıp verir ve pompayı gereksiz büyütür.
        // Kayıp LATERAL_MAKS_KAYIP_BAR'ı aşarsa dağıtım hattı tarlanın ortasından geçer, lateraller iki yana açılır:
        // boy ve debi yarıya iner, boru metrajı değişmez (K-27).
        if(lateralKayip > LATERAL_MAKS_KAYIP_BAR){
          const yarim = hatKayipLateralHW(lateralDebiTekHat_m3h / 2, d_lat, lateralUzunluk_m / 2, Math.ceil(outlets / 2));
          lateralBesleme = {orta:true, uctanBar:lateralKayip, ortadanBar:yarim, boyM:round1(lateralUzunluk_m / 2)};
          lateralKayip = yarim;
        }
      }
    }
  }
  const kayip      = round1(anaHatKayip + lateralKayip);
  const kotBar     = kotF * 0.0981;
  const sistBasinc = basincOvrd !== null ? basincOvrd : (S.basincState==='manual' && S.basinc>0 ? S.basinc : getEquipmentPressureDefault());
  const hatBasiBar = sistBasinc + kayip + kotBar;
  const ventilGer  = hatBasiBar > BP.guvenliMax;

  // ── Basma yüksekliği (10.12.2026 revizyonu) ─────────────────────────────────────────────────
  // Kaldırma, pompa çalışırken oluşan DİNAMİK su seviyesinden başlar (açık kuyu). Pompa askı derinliği
  // yalnız kuyu içi kolon borusunun boyunu ve sürtünmesini belirler; daldırma payı kaldırmaya eklenmez.
  // Bileşenler (mSS): dinamik seviye + kolon borusu kaybı + filtre + hat/lateral kaybı + uç basıncı + kot.
  const pompaDer = getPumpSettingDepth(ds);
  const filtreKayip = getFilterLossBar();
  const depolu = teslim === 'depo';
  const gunlukSuHacmi = Math.max(0, gs) / nKuyu;
  // Depolu: dalgıç yalnız depoya basar; kuyu debisi yetmiyorsa depo daha uzun sürede doldurulur (≤ 20 saat).
  let dolumSaat = sSure;
  const _kuyuDebi = Number(S.kuyuDebi) || 0;
  if(depolu && _kuyuDebi > 0 && pompaBasiDebi > _kuyuDebi * 0.85){
    dolumSaat = Math.min(20, gunlukSuHacmi / (_kuyuDebi * 0.85));
  }
  const subDebi = depolu ? gunlukSuHacmi / dolumSaat : pompaBasiDebi;
  const kolon = kolonBorusu(subDebi, pompaDer + 1);
  // Kuyu ağzından sonrası (filtre öncesi manometre noktası)
  const depoGirisM = Math.max(0, Number(S.depoGirisYuksekligi ?? 3));     // depo girişinin kuyu ağzına göre yüksekliği
  const depoMesafeM = Math.max(5, Number(S.depoMesafe ?? 20));
  const depoHatKayipM = depolu ? round1(hatKayipHW(subDebi/3600, secBoruCap(subDebi/3600).d_m, depoMesafeM) * 10.2) : 0;
  const head = depolu
    // Kuyu → depo: depo girişi yüksekliği + depo hattı kaybı + serbest boşalma için ~1 m
    ? pumpHeadBreakdown({dinamikM:ds, kolonKayipM:kolon.lossM, pompaDerinlikM:pompaDer, kuyuAgziSonrasiKayipM:depoHatKayipM + 1.0, ucBasincBar:0, kotM:depoGirisM})
    : pumpHeadBreakdown({dinamikM:ds, kolonKayipM:kolon.lossM, pompaDerinlikM:pompaDer, kuyuAgziSonrasiKayipM:(kayip + filtreKayip) * 10.2, ucBasincBar:sistBasinc, kotM:kotF});
  const kuyuAgziM = head.kuyuAgziM;
  const statikM = ds + (depolu ? depoGirisM + 1.0 : sistBasinc * 10.2 + kotF);
  const surtunmeM = kolon.lossM + (depolu ? depoHatKayipM : (kayip + filtreKayip) * 10.2);
  const basmaYukHam = head.toplamM;
  const basmaYuk = Math.round(basmaYukHam);
  const toplamManometrikM = round1(basmaYukHam);
  const toplamManometrikBar = round1(toplamManometrikM / 10.2);              // yalnız eski raporlar için; ekranda mSS gösterilir
  const kuyuAgziBar = head.kuyuAgziBar;
  const pompaCikisBar = head.pompaCikisBar;
  // ── Pompa seçimi: her modelin kendi eğrisi × sistem eğrisi ────────────────────────────────
  const sys = systemCurve(statikM, surtunmeM, subDebi);
  const rankMode = (typeof isMaliyetMode==='function' && isMaliyetMode()) ? 'maliyet' : 'enerji';
  // K-10: yalnız 13 standart motor kademesi (1,1 … 22 kW). Katalogdaki 0,37–0,75 kW ve 30 kW modeller elenir (elektrik aracı onları hesaplamaz).
  const _std = kw => MOTOR_KADEMELERI.some(m => m.kw === kw);
  const pumpCandidates = selectPumpModels(subDebi, sys, gunlukSuHacmi, {rank:rankMode}).filter(c => _std(c.p2));
  const pumpPick = pumpCandidates[0] || null;
  // Katalog dışıysa ön tahmin: hidrolik güç / (0,60 pompa × 0,80 motor) — yalnız bilgi amaçlı, fiyatlanmaz.
  const preEta = 0.60 * 0.80;
  const kWGer = pumpPick ? pumpPick.kWin : (subDebi / 3.6 * basmaYukHam * 9.81) / (1000 * preEta);
  const pompaCalismaSaat = pumpPick ? pumpPick.hours : (depolu ? dolumSaat : sSure);
  // Katalog dışı: standart kademeden ön tahmin (fiyatlanmaz). 22 kW üstü kademe dışıdır: hesaplanır ama "kademe dışı" işaretlenir.
  const _katDisi = MOTOR_KADEMELERI.find(m => m.kw >= kWGer * 0.8 * 1.1);
  const motorKademeDisi = !pumpPick && !_katDisi;
  let secPompGuc = pumpPick ? pumpPick.p2 : (_katDisi ? _katDisi.kw : (STD_POMP.find(k => k >= kWGer * 0.8 * 1.1) || 75));
  const pompGucu = pumpPick ? pumpPick.p2req : kWGer * 0.8;
  // Kapasite aşımı (K-28): katalogda pompa yoksa günlük su aynı kalmak şartıyla çalışma süresi kaç saate çıkarsa standart
  // pompa (≤ 22 kW) bulunduğu aranır (debi düşer, sürtünme debinin 1,852. kuvvetiyle azalır). En çok 20 saat.
  let kapasiteOneri = null;
  if(!pumpPick && gunlukSuHacmi > 0){
    const h0 = depolu ? dolumSaat : sSure;
    for(let h = Math.floor(h0) + 1; h <= 20; h++){
      const Q = gunlukSuHacmi / h, sys2 = systemCurve(statikM, surtunmeM * Math.pow(Q / subDebi, 1.852), Q);
      const c = selectPumpModels(Q, sys2, gunlukSuHacmi, {rank:rankMode}).filter(x => _std(x.p2))[0];
      if(c){ kapasiteOneri = {saat:h, debi:+Q.toFixed(1), model:c.brand + ' ' + c.model, kw:c.p2}; break; }
    }
  }
  // ── Depolu: depo → bahçe ayrı hesap; depo kotu yetmezse hidrofor (booster) ─────────────────
  const depoKotuM = Math.max(0, Number(S.depoMinSeviyeKotu ?? 2));         // depo en düşük su seviyesinin tarla girişine göre yüksekliği
  let booster = null, depoBahceIhtiyacM = 0;
  if(depolu){
    depoBahceIhtiyacM = round1((sistBasinc + kayip + filtreKayip) * 10.2 + kotF - depoKotuM);
    if(depoBahceIhtiyacM > 0){
      booster = sizeBoosterPump(saatlikSis, depoBahceIhtiyacM + 1.5);   // emiş/vana/çekvalf payı 1,5 m
      booster.hours = sSure;
      booster.dailyKwh = +(booster.kWin * sSure).toFixed(2);
    }
  }
  const dailyKwh = +((kWGer * pompaCalismaSaat + (booster ? booster.dailyKwh : 0)) * nKuyu).toFixed(3);

  // Solar (ilk hesap — zon kontrolünden önce; aşağıda override sonrası yeniden hesaplanır)
  const solarProfile = getSolarSizingProfile();
  const SOLAR_PERF_FACTOR = 0.85;
  const SOLAR_SIZING_FACTOR = solarProfile.factor;

  // Debi kontrolü + öneri
  const kDebi = S.kuyuDebi || 0;
  let debiDurum='unknown', debiMesaj='Kuyu debisi girilmedi. Sondaj debi teyidi ile netlestirilmelidir.', debiOneriler=[], debiOran=0;
  if(kDebi>0){
    // Pompanın gerçek çalışma debisi (eğri × sistem kesişimi) kuyu debisiyle karşılaştırılır.
    debiOran = (pumpPick ? pumpPick.Qop : subDebi) / kDebi;
    // Günlük hacim, kuyunun 20 saatte verebileceğinden fazlaysa hiçbir depo/zon düzeni açığı kapatmaz.
    if(gunlukSuHacmi > kDebi * 20) debiOran = Math.max(debiOran, 1.06);
    if(debiOran<=0.85){
      debiDurum='ok';
      debiMesaj = 'Kuyu debisi yeterli. Gerekli ' + pompaBasiDebi.toFixed(1) + ' ton/saat, mevcut ' + kDebi + ' ton/saat.';
    } else if(debiOran<=1.05){
      debiDurum='border';
      debiMesaj = 'Sinirda calisma. Gerekli debi mevcut kuyu debisine cok yakin.';
      debiOneriler=['Calisma suresini artirin','Depolu tampon kullanin','Sulamayi zonlara bolun'];
    } else {
      debiDurum='bad';
      debiMesaj = 'Kuyu debisi yetersiz. Gerekli ' + pompaBasiDebi.toFixed(1) + ' ton/saat > mevcut ' + kDebi + ' ton/saat.';
      debiOneriler=[
        'Sureyi '+Math.ceil(gunlukPompaDebi/kDebi*1.05).toFixed(0)+' saate cikar',
        'Depolu tampon sistemi sec',
        'Sulamayi zonlara bol'
      ];
    }
  }

  // Basınç durumu (çiftçi dili)
  let basincDurum='ok', basincYorumFarmer='';
  if(hatBasiBar > BP.guvenliMax * 1.2){
    basincDurum='kritik';
    basincYorumFarmer='Basınç çok yüksek – ekipman ömrü düşer, patlama riski var. Sistem 2 parçaya bölünmeli veya regülatör konulmalı.';
  } else if(hatBasiBar > BP.guvenliMax){
    basincDurum='yuksek';
    basincYorumFarmer='Basınç yüksek – basınç düşürücü (PRV) regülatör gerekebilir.';
  } else if(hatBasiBar > BP.max){
    basincDurum='sinir';
    basincYorumFarmer='Basınç sınırda. Sistem çalışır ama 2 parçaya bölünürse daha rahat çalışır.';
  } else if(hatBasiBar < BP.min){
    basincDurum='dusuk';
    basincYorumFarmer='Basınç düşük – sulama başlıkları yeterli verim vermeyebilir.';
  } else {
    basincDurum='ok';
    basincYorumFarmer='Basınç güvenli aralıkta – sistem rahat çalışır.';
  }

  // Kuyular arası interferans (sadece çoklu kuyu için anlamlı)
  const interferans = S.kuyuMesafe < 100 ? 'kritik' : S.kuyuMesafe < 150 ? 'orta' : 'dusuk';

  // Dinamik su seviyesi uyarısı
  const kuyuTabanYakin = S.kuyuDerinlik > 0 && ds > 0 && (S.kuyuDerinlik - ds) < 5;
  const kuyuTabanSinir = S.kuyuDerinlik > 0 && ds > 0 && (S.kuyuDerinlik - ds) < 10;

  // Skor (0-100) – çok kriterli
  let skor=50;
  if(basincDurum==='ok')       skor+=18;
  else if(basincDurum==='kritik') skor-=28;
  else if(basincDurum==='yuksek') skor-=14;
  else if(basincDurum==='sinir')  skor-=6;
  else if(basincDurum==='dusuk')  skor-=10;

  if(debiDurum==='ok')     skor+=16;
  else if(debiDurum==='bad') skor-=22;
  else if(debiDurum==='border') skor-=9;
  else if(debiDurum==='unknown') skor-=6;  // Kör gidiyoruz — sessizce 'uygun' deme

  if(ventilGer) skor-=8;
  if(nKuyu>1 && S.kurumaRisk==='var') skor+=12;
  if(nKuyu>1 && kotF>20) skor+=6;
  if(interferans==='kritik' && nKuyu>1) skor-=20;
  if(interferans==='orta' && nKuyu>1)   skor-=7;
  if(kuyuTabanYakin) skor-=18;
  else if(kuyuTabanSinir) skor-=8;
  if(teslim==='depo' && (debiDurum==='bad'||debiDurum==='border')) skor+=14;
  // Tek kuyuda arıza = sistem durur → güvenlik dezavantajı
  if(nKuyu===1) skor-=3;
  // Öncelik ayarı
  if((S.oncelik==='uzunomur'||S.oncelik2==='uzunomur') && nKuyu>1) skor+=6;
  if(S.oncelik==='maliyet' && nKuyu===1) skor+=4;
  if((S.sistemTercih||'solar') !== 'sebeke'){
    // solarSizing henüz hesaplanmadı (zon kontrolünden sonra yapılıyor).
    // Ön tahmin: totKwp bu noktada eski secPompGuc ile hesaplanmış olabilir;
    // skor tahmini olarak kabul et, kesin solarSizing aşağıda üretilecek.
    // Ön tahmin: totKwp henüz hesaplanmadı, PSH ve pW ile anlık tahmini yap
    const _preTargetKwp = Math.max(
      (secPompGuc * sSure) / (PSH * 0.85),
      secPompGuc * 2.2
    );
    const _sSt = _preTargetKwp >= secPompGuc * 2.2 ? 'reserve'
               : _preTargetKwp >= secPompGuc * 1.7 ? 'balanced'
               : _preTargetKwp >= secPompGuc * 1.3 ? 'assist'
               : 'minimum';
    if(_sSt === 'assist') skor -= 12;
    else if(_sSt === 'minimum') skor -= 6;
    else if(_sSt === 'reserve') skor += 4;
  }

  skor=Math.max(0,Math.min(100,skor));

  const uygunlukSkoru = clamp(Math.round(
    52 +
    (basincDurum==='ok'?20:basincDurum==='sinir'?-4:basincDurum==='yuksek'?-14:basincDurum==='kritik'?-28:-12) +
    (debiDurum==='ok'?18:debiDurum==='border'?-9:debiDurum==='bad'?-22:debiDurum==='unknown'?-5:0) +
    (teslim==='depo' && (debiDurum==='bad'||debiDurum==='border') ? 10 : 0) +
    (!ventilGer ? 4 : -8)
  ),0,100);
  const guvenSkoru = clamp(Math.round(
    58 +
    (nKuyu===2?14:nKuyu>=3?18:0) +
    (teslim==='depo'?8:0) +
    (tipi==='zonlu'?6:0) +
    ((interferans==='kritik' && nKuyu>1)?-22:(interferans==='orta' && nKuyu>1)?-8:0) +
    (kuyuTabanYakin?-20:kuyuTabanSinir?-10:0) +
    (S.kurumaRisk==='var' ? (nKuyu===1?-14:-5) : 4) +
    (debiDurum==='bad'?-12:debiDurum==='border'?-5:3)
  ),0,100);
  const isletmeSkoru = clamp(Math.round(
    60 +
    (sSure<=10?10:sSure<=12?4:-8) +
    (tipi==='zonlu'?12:0) +
    (teslim==='depo'?10:0) +
    (nKuyu===2?6:nKuyu>=3?-4:0) +
    ((S.egimDurum==='egimli' && kotF>20)?-8:0) +
    (debiDurum==='bad'?-12:debiDurum==='border'?-4:0)
  ),0,100);
  const ekonomiSkoru = clamp(Math.round(
    78 -
    ((secPompGuc * nKuyu)*1.2) -
    ((nKuyu-1)*9) -
    (teslim==='depo'?12:0) -
    (tipi==='zonlu'?12:0) +
    (nKuyu===1?6:0) +
    (sSure>12?-6:0)
  ),0,100);
  const kararPuani = clamp(Math.round(
    uygunlukSkoru*0.42 +
    guvenSkoru*0.32 +
    isletmeSkoru*0.18 +
    ekonomiSkoru*0.08
  ),0,100);
  const hydraulicPreview = getHydraulicZoneDemand(saatlikSis, nHat);

  // ── ZON KALİTE KONTROLÜ ────────────────────────────────────────────────────
  // Eski kural (v7.9) zon başına 2 dönümün altında pompayı bir kademe büyütüyordu.
  // Zonlama aynı anda açılan hat sayısını pompa debisine indirir; pompanın debisi ve
  // basma yüksekliği değişmez. Bu yüzden zon sayısı tek başına pompa büyütme gerekçesi
  // değildir (denetim 10.12.2026, B-2). Pompa yalnız debi ve basma yüksekliğinden seçilir.
  const _zonKaliteYukseltildi = false;

  // Bağımlı pompa/solar değerleri — secPompGuc artık kesin değerde ──────────────
  // (Zon kontrolü secPompGuc'u yükseltmiş olabilir; tüm türevleri buradan üretin)
  const pompHP     = (secPompGuc * 1.36).toFixed(1);
  const toplamKW   = +(secPompGuc * nKuyu).toFixed(2);

  // Solar — BUG FIX (v7.8): SOLAR_SIZING_FACTOR runtime formülünde iki kez uygulanıyordu.
  // Enerji dengesi yöntemi: ham ihtiyaç = gunlukE / (PSH × perfFactor) — faktörsüz.
  // Boyutlandırma faktörü YALNIZCA direct yöntemde (pompGuc × factor) uygulanır.
  // Depolu sistemde hidrofor da güneşten beslenir: boyutlandırma iki motorun toplamıyla yapılır.
  // Motor akımı, sürücü ve GES dizisi "Mevcut pompaya elektrik kurulumu" aracıyla aynı fonksiyonlardan (KURALLAR.md K-26, 12.12.2026).
  // Eski yöntem (P2 × 2,2 boyutlandırma katsayısı, η 0,88 akım) aynı motorda elektrik aracından farklı panel sayısı ve kontaktör veriyordu.
  // Güneş: tepe güneşte pompa giriş gücünün en az %90'ı (K-21) ve yalnız güneşte günlük suyun enerjisi (gerçek çalışma noktası × pompa saati).
  // Hibritte GES yalnız güneşle aynı boyutta (K-18); eksik enerjiyi şebeke verir.
  // K-29 (Ruflo denetimi 12.12.2026): sulama aracında faz, etiket akımı ve cosφ sorusu yoktur. Elektrik aracının S.motorFaz /
  // S.motorAkim / S.motorCosfi kalıntıları (aynı S ve kayıtlı girdiler) sulama hesabına girmez; pompa trifaze ve akım tahminidir.
  const motorFaz = 'tri';
  const _ma = motorAkimTahmini(secPompGuc, motorFaz, 0);
  const motorAkimA = _ma.I;
  const _sd = surucuSec(secPompGuc, motorAkimA, motorFaz);
  const invKW = _sd.invKW, invReason = _sd.invReason;
  const _boost = secPompGuc <= BOOST_DC.maxMotorKw;   // K-13: boost kararı motor gücüne bağlı (modül motorun çektiği gücü taşır)
  const solarYukKw = secPompGuc + (booster && booster.motorKw ? booster.motorKw : 0);
  const gunlukE = +(((pumpPick ? pumpPick.kWin : kWGer) * pompaCalismaSaat + (booster ? booster.kWin * sSure : 0))).toFixed(2);
  const gesHedef = S.sistemTercih === 'hibrit' ? 'gunes' : 'saat';
  const _ges = gesBoyutlandir({kW:secPompGuc, pinKw:_ma.pinKw, eta:_ma.eta, phase:motorFaz, invKW, boost:_boost, target:gesHedef, hours:pompaCalismaSaat, pW, gunlukKwh:gunlukE});
  const _ns = _ges.ns, _dizi = _ges.strings, pSay = _ges.toplamP, _boostSon = _ges.boost;
  const toplamP = pSay * nKuyu;
  const totKwp = +((toplamP * pW / 1000).toFixed(2));
  const solarTargetKwp = _ges.sizing.kwpTarget;
  const _ham = Math.ceil(solarTargetKwp * 1000 / pW);
  const solarSizing = gesDurumu(_ges.sizing, gunlukE, secPompGuc);
  // ─────────────────────────────────────────────────────────────────────────────

  const kurumaPayi = S.kuyuDerinlik>0 && ds>0 ? round1(S.kuyuDerinlik-ds) : null;
  const debiGuvenPayi = kDebi>0 ? Math.round((1-debiOran)*100) : null;
  const yedeklilik = nKuyu===1 ? 'dusuk' : nKuyu===2 ? 'iyi' : 'cokiyi';
  const izinZorlugu = nKuyu===1 ? 'dusuk' : nKuyu===2 ? 'orta' : 'yuksek';

  return {
    label, desc, tipi, nKuyu, nHat, sSure, teslim,
    saatlikSis, pompaBasiDebi, gunlukPompaDebi, Q_ana, boru, kayip, kotBar,
    uzakKullanilan: uzak, anaHatKayip, lateralKayip,
    sistBasinc, hatBasiBar, ventilGer, lateralKayipBar:lateralKayip, lateralBesleme,
    basincDurum, basincYorumFarmer,
    pompaDer, filtreKayip, basmaYuk, toplamManometrikM, toplamManometrikBar, secPompGuc, pompHP, toplamKW,
    pumpOutsideCatalogue:!pumpPick, motorKademeDisi, kapasiteOneri,
    pumpPick, pumpCandidates:pumpCandidates.slice(0,3), pompGucu, kolon, kuyuAgziM, kuyuAgziBar, pompaCikisBar,
    statikM, surtunmeM, systemStaticM:sys.staticM, systemK:sys.K, subDebi, dolumSaat, pompaCalismaSaat, dailyKwh,
    depolu, depoGirisM, depoMesafeM, depoHatKayipM, depoKotuM, depoBahceIhtiyacM, booster, ucBasincBar:sistBasinc,
    dinamikSeviye:ds,
    kWGer, pSay, toplamP, totKwp, invKW, invReason, pW, ns:_ns, strings:_dizi, panelIhtiyac:_ham, boost:_boostSon, zonKaliteYukseltildi:_zonKaliteYukseltildi,
    motorFaz, motorAkimA:+motorAkimA.toFixed(2), motorAkimKaynak:'tahmini', motorPinKw:+_ma.pinKw.toFixed(2),
    gesSizing:_ges.sizing, gesHedef, gunlukEnerjiKwh:gunlukE, dcCheck:_ges.dcCheck, gesKontroller:_sd.checks.concat(_ges.checks), gesNotlar:_ges.notes,
    solarSizingFactor:null,
    solarPerfFactor:_ges.PR,
    solarSizingState:solarSizing.state,
    solarSizingLabel:solarSizing.label,
    solarSizingText:solarSizing.summary,
    solarSizingProfile:solarSizing.profileLabel,
    solarSizingProfileNote:solarSizing.profileNote,
    solarDcAcRatio:solarSizing.dcAcRatio,
    solarAssistKwp:solarSizing.assistKwp,
    solarMinKwp:solarSizing.minKwp,
    solarBalancedKwp:solarSizing.balancedKwp,
    solarReserveKwp:solarSizing.reserveKwp,
    solarAbsoluteMinKwp:solarSizing.absoluteMinKwp,
    debiDurum, debiMesaj, debiOneriler, debiOran,
    interferans, kuyuTabanYakin, kuyuTabanSinir,
    skor, uygunlukSkoru, guvenSkoru, isletmeSkoru, ekonomiSkoru, kararPuani,
    kurumaPayi, debiGuvenPayi, yedeklilik, izinZorlugu,
    hidrolikMinZon:hydraulicPreview ? hydraulicPreview.minZones : Math.max(1, nHat),
    hidrolikAutoZon:hydraulicPreview ? hydraulicPreview.effectiveZones : Math.max(1, nHat),
    hidrolikTalepDebi:hydraulicPreview ? hydraulicPreview.layoutDemandM3h : 0,
    hidrolikAktifBirim:hydraulicPreview ? hydraulicPreview.activeUnits : 0,
    hidrolikRevize:!!(hydraulicPreview && hydraulicPreview.autoAdjusted)
  };
}

/* –– COST CONFIDENCE ––––––––––––––––––––––––––––––––––––––––––––––
   Piyasa verisi yok → her zaman 'low'. Sadece göreli yorum yapılabilir.
   Kullanıcıya KESİN TL asla gösterme kuralı bu fonksiyon üstünden uygulanır.
*/
function calcCostConfidence(engine){
  const visible = engine?.visibleScenarios || [];
  const recommended = engine?.recommended || visible[0] || null;
  const zon = engine?.zon || null;
  const blockers = [];
  const hasCurrentPriceList = false;
  const laborModelClear = false;
  const pipeLayoutNet = !!S.uzakNokta && (S.egimDurum==='duz' || !!S.kotFarki);
  const zonNet = zon ? zon.tip==='gercek' : false;
  const nearBest = recommended ? visible.filter(s=>Math.abs((s.kararPuani||0)-(recommended.kararPuani||0))<=5) : [];
  const systemStable = nearBest.length<=1;

  if(!hasCurrentPriceList) blockers.push('Güncel malzeme fiyat listesi yok.');
  if(!laborModelClear) blockers.push('İşçilik modeli net değil.');
  if(!pipeLayoutNet) blockers.push('Boru metrajı saha keşfi olmadan net değil.');
  if(!systemStable) blockers.push('Sistem tipi hala alternatifli.');
  if(!zonNet && S.sulamaYontem!=='salma') blockers.push('Hat ve zon düzeni ön keşif seviyesinde.');
  if(S.sistemTercih!=='sebeke') blockers.push('Panel ve inverter markası/modeli seçilmedi.');
  if(S.kuyuDurum!=='mevcut') blockers.push('Sondaj, izin ve proje bedelleri keşifle netleşir.');

  let level = blockers.length>=6 ? 'none' : blockers.length>=2 ? 'low' : blockers.length===1 ? 'medium' : 'high';
  if(!hasCurrentPriceList || !laborModelClear) level = blockers.length>=5 ? 'none' : 'low';

  let relativeComment = 'Bu aşamada sadece teknik uygunluk ve çözüm önerisi verilebilir.';
  if(engine?.economic){
    if(engine.economic===recommended){
      relativeComment = 'Önerilen çözüm aynı zamanda ilk yatırım tarafında da dengeli görünüyor.';
    } else if(engine.economic.tipi==='zonlu'){
      relativeComment = 'Bu aşamada en doğru yorum: bölünmüş sulama ilk yatırım tarafında daha hafif olabilir.';
    } else if(engine.economic.tipi==='depolu'){
      relativeComment = 'Bu aşamada en doğru yorum: depolu çözüm düşük debili kuyularda daha rahat işletme sağlayabilir.';
    } else if(engine.economic.nKuyu===1){
      relativeComment = 'Bu aşamada en doğru yorum: tek kuyu çözüm ilk yatırım tarafında daha hafif olabilir.';
    } else {
      relativeComment = 'Bu aşamada en doğru yorum: '+getScenarioDisplayName(engine.economic).toLowerCase()+' ilk yatırım tarafında daha hafif olabilir.';
    }
  }

  return {
    level,
    blockers,
    allowNumber:level==='high',
    allowRange:level==='medium' || level==='high',
    badge:{none:'Keşif gerekli',low:'Keşif gerekli',medium:'Ön keşif',high:'Fiyat paylaşılabilir'}[level],
    salesText:level==='high'
      ? 'Güncel fiyat ve net metraj varsa teklif paylaşılabilir.'
      : level==='medium'
        ? 'Yaklaşık maliyet aralığı ancak ön keşif seviyesinde değerlendirilebilir.'
        : 'Kesin fiyat için saha keşfi gerekir.',
    secondaryText:level==='high'
      ? 'Yine de nihai teklif için saha doğrulaması önerilir.'
      : 'Bu aşamada sadece teknik uygunluk ve çözüm önerisi verilebilir.',
    relativeComment
  };
}

/* –– TRAFFIC LIGHT ––––––––––––––––––––––––––––––––––––––––––––––––– */
function getTrafficLight(senaryo){
  const s = senaryo.kararPuani ?? senaryo.skor;
  const debiUnknown = senaryo.debiDurum === 'unknown';
  const solarTight = (String(S.sistemTercih || 'solar') !== 'sebeke') && (senaryo.solarSizingState === 'assist' || senaryo.solarSizingState === 'minimum');
  if(senaryo.pumpOutsideCatalogue) return {cls:'red',icon:'🔴',status:'Pompa seçimi gerekli',desc:'Katalog güç veya basma yüksekliği sınırı aşıldı. Pompa eğrisi ve teklif gerekli.'};
  if(senaryo.debiDurum === 'bad' || senaryo.basincDurum === 'kritik'){
    return { cls:'red', icon:'🔴', status:'Önerilmez', desc:'Bu haliyle kurulum zorlanır. Debi, basınç veya çalışma düzeni revize edilmelidir.' };
  }
  if(debiUnknown){
    return { cls:'yellow', icon:'🟡', status:'Şartlı uygun', desc:'Kuyu debisi teyit edilmediği için sonuç ön keşif seviyesindedir; kesin uygunluk söylenmez.' };
  }
  if(s >= 78 && senaryo.debiDurum === 'ok' && senaryo.basincDurum === 'ok' && !solarTight){
    return { cls:'green', icon:'🟢', status:'Uygun', desc:'Mevcut verilerle bu sistem savunulabilir ve çalışma rezervi makul görünüyor.' };
  }
  if(s >= 60 || senaryo.debiDurum === 'border' || senaryo.basincDurum === 'sinir' || senaryo.basincDurum === 'yuksek' || solarTight){
    return { cls:'yellow', icon:'🟡', status:'Sınırda', desc:'Bu çözüm çalışabilir; ancak debi, enerji rezervi veya zon yönetimi dikkatle ele alınmalıdır.' };
  }
  return { cls:'red', icon:'🔴', status:'Önerilmez', desc:'Bu haliyle kurulum risklidir. Sulamayı zonlamak, depolu kurguya geçmek veya pompa/enerji boyutunu revize etmek gerekir.' };
}

/* –– ÇİFTÇİ DİLİNDE "NEDEN" METNİ ––––––––––––––––––––––––––––––––––– */
function farmerWhy(senaryo){
  if(senaryo.debiDurum==='unknown') return '<b>Bu sonuç şartlı uygundur.</b> Kuyu debisi bilinmediği için tasarım ancak ön keşif seviyesinde yorumlanır.';
  if(senaryo.tipi==='tek')      return '<b>En sade çözüm budur.</b> Kuyu debisi ve basınç rezervi uygunsa kurulum ve bakım kolay olur.';
  if(senaryo.tipi==='zonlu')    return '<b>Zonlama bu senaryoda gereklidir.</b> Aynı anda tüm hatlar açılamadığı için sulama sırayla yapılır.';
  if(senaryo.tipi==='depolu')   return '<b>Depo tamponu bu senaryoda gereklidir.</b> Kuyu yavaş dolsa bile sulama daha kontrollü ve dengeli yapılır.';
  return '';
}

/* –– ÇİFTÇİ DİLİNDE "FAYDA" METNİ ––––––––––––––––––––––––––––––––––– */
function farmerBenefit(senaryo){
  const parcalar=[];
  if(senaryo.basincDurum==='ok') parcalar.push('pompa rahat aralıkta çalışır');
  if(senaryo.debiDurum==='ok')   parcalar.push('kuyu suyu düzeni taşır');
  if(senaryo.teslim==='depo')    parcalar.push('düşük debide kullanım rahatlar');
  if(senaryo.tipi==='zonlu')     parcalar.push('aynı anda tüm hatlar açılmadığı için yük azalır');
  if(parcalar.length===0)        parcalar.push('hesaplar bu düzenin çalışabileceğini gösteriyor');
  return parcalar.join(', ').replace(/, ([^,]*)$/,' ve $1')+'.';
}

/* –– 5 SENARYO ÜRETİMİ –––––––––––––––––––––––––––––––––––––––––––––– */
function uretSenaryolar(){
  const sure = Math.max(1, Number(S.calismaSure) || 8);
  // Kullanıcının verdiği günlük çalışma süresi sabittir; senaryo üretimi süreyi zorla değiştirmez.
  const zonluSure = sure;
  const depoluSure = sure;
  const kuyuSayisi = 1;
  S.kuyuSayisi = 1;
  const baseType = 'tek';
  const baseLabel = 'Tek Kuyu Sistem';
  const baseDesc = '1 kuyu · 1 pompa · dogrudan';
  const zonluLabel = 'Bolunmus (Zonlu) Sulama';
  const zonluDesc = '1 kuyu · zon kontrollu';
  const depoluLabel = 'Depolu Tampon Sistem';
  const depoluDesc = '1 kuyu · depo tamponu';
  const senaryolar = [
    // S1 – Tek kuyu doğrudan sistem
    hesapSenaryo({
      nKuyu:kuyuSayisi, nHat:S.hatSayisi||1, sSure:sure,
      teslim:S.teslimNokta, tipi:baseType,
      label:baseLabel, desc:baseDesc
    }),
    // S2 – Zonlanmış (kullanıcının verdiği süre korunur)
    hesapSenaryo({
      nKuyu:kuyuSayisi, nHat:1, sSure:zonluSure,
      teslim:S.teslimNokta, tipi:'zonlu',
      label:zonluLabel,
      desc:zonluDesc
    }),
    // S3 – Depolu (kullanıcının verdiği süre korunur)
    hesapSenaryo({
      nKuyu:kuyuSayisi, nHat:S.hatSayisi||1, sSure:depoluSure,
      teslim:'depo', tipi:'depolu',
      label:depoluLabel,
      desc:depoluDesc
    })
  ];
  // Yerleşim debisi pompa debisini aşıyorsa "tek / doğrudan" senaryo da zonlu çalışmak zorundadır;
  // BOM'u zon vanası içerdiği için adı bunu açıkça söylemeli.
  const tekS = senaryolar[0];
  if(tekS && tekS.hidrolikMinZon > 1){
    tekS.label = baseLabel + ' (' + tekS.hidrolikMinZon + ' zon gerekli)';
    tekS.desc = '1 kuyu · 1 pompa · yerleşim debisi nedeniyle ' + tekS.hidrolikMinZon + ' zonda çalışır';
  }
  const maxS = Math.max(...senaryolar.map(s=>s.kararPuani));
  senaryolar.forEach(s=>{ s.onerilen = s.kararPuani===maxS; });
  return senaryolar;
}

/* –– FİLTRE: Gösterilmeye değer senaryolar –––––––––––––––––––––––– */
function mantikliSenaryolar(tümü){
  const baz = tümü.find(s=>s.tipi==='tek') || tümü[0];
  const zonlu = tümü.find(s=>s.tipi==='zonlu');
  const depolu = tümü.find(s=>s.tipi==='depolu');

  // Kritik kural: tek kuyu debi/basınç sınırda ya da kötü ise sadece zonlu + depolu göster.
  const tekKuyuSinirda = !!baz && (baz.debiDurum==='bad' || baz.debiDurum==='border' || baz.basincDurum==='kritik' || baz.basincDurum==='yuksek');
  if(tekKuyuSinirda){
    const kritikAlternatifler = [zonlu, depolu].filter(Boolean);
    return kritikAlternatifler.length ? kritikAlternatifler : tümü.filter(s=>s.tipi!=='tek');
  }

  const filtreli = tümü.filter(s=>{
    if((s.kararPuani||0)<35) return false;
    if(s.tipi==='depolu'){
      return baz.debiDurum!=='ok' || S.teslimNokta==='depo' || S.kurumaRisk==='var';
    }
    if(s.tipi==='zonlu'){
      return S.hatSayisi>1 || baz.hidrolikMinZon>1 || baz.basincDurum!=='ok' || baz.debiDurum!=='ok' || S.advParamGirildi;
    }
    return true;
  });
  return filtreli.length ? filtreli : tümü.slice(0,3);
}

/* –– ZON HESABI (gerçek vs tahmini) –––––––––––––––––––––––––––––––– */
function getHydraulicZoneDemand(availableFlowM3h, requestedZones){
  const yontem = S.sulamaYontem;
  const talepEdilenZon = Math.max(1, parseInt(requestedZones || S.hatSayisi || 1, 10) || 1);
  const uygunDebi = Math.max(0.01, availableFlowM3h || 0);

  if(yontem==='yagmurlama'){
    const sp = getSprinklerLayoutModel();
    if(!(sp && sp.sprinklerCount>0)) return null;

    // BUG FIX (v7.8): Kullanıcı sprinkler parametresi (aralik+debi) girmemişse
    // hidrolik zon hesabı güvenilmez: 12x12m grid + 1.5 m3/h varsayımları tutarsız,
    // 10 dönüm tarla için 8-10 zon gibi şişirilmiş sonuç üretiyordu.
    // exact=false → parametreler tahmini → zon = hatSayisi (kullanıcı kontrolünde), uyarı göster.
    // exact=true  → kullanıcı gerçek aralık+debi girdi → hidrolik hesap yap.
    if(!sp.exact){
      const estimatedZones = Math.max(1, talepEdilenZon);
      return {
        tip:'tahmini',
        kategori:'sprinkler',
        unitLabel:'sprinkler',
        unitFlow: sp.headFlow > 0 ? sp.headFlow : null,
        totalUnits:sp.sprinklerCount,
        layoutDemandM3h:null,
        availableFlowM3h:round1(uygunDebi),
        maxUnits:null,
        activeUnits:sp.sprinklerCount,
        minZones:estimatedZones,
        rawMinZones:estimatedZones,
        zonCapped:false,
        requestedZones:talepEdilenZon,
        effectiveZones:estimatedZones,
        autoAdjusted:false,
        zoneFlowM3h:null,
        exact:false,
        uyariMesaj:'Başlık aralığı ve debisi girilmediğinden zon sayısı hidrolik hesaplanamadı. Doğru zon planı için sprinkler tipini ve aralığını girin.'
      };
    }

    // exact=true: kullanıcı aralık+debi girdi → gerçek hidrolik hesap
    const effectiveHeadFlow = sp.headFlow;
    const maxUnits = Math.max(1, Math.floor(uygunDebi / effectiveHeadFlow));
    const rawMinZones = Math.max(1, Math.ceil(sp.sprinklerCount / maxUnits));
    const zonCap = Math.max(4, Math.round((S.araziDonum||10) * 1.5));
    const minZones = Math.min(rawMinZones, zonCap);
    const effectiveZones = Math.max(minZones, talepEdilenZon);
    const activeUnits = Math.max(1, Math.min(maxUnits, Math.ceil(sp.sprinklerCount / effectiveZones)));
    return {
      tip:sp.exact ? 'gercek' : 'tahmini',
      kategori:'sprinkler',
      unitLabel:'sprinkler',
      unitFlow:effectiveHeadFlow,
      totalUnits:sp.sprinklerCount,
      layoutDemandM3h:round1(sp.sprinklerCount * effectiveHeadFlow),
      availableFlowM3h:round1(uygunDebi),
      maxUnits,
      activeUnits,
      minZones,
      rawMinZones,
      zonCapped: rawMinZones > zonCap,
      requestedZones:talepEdilenZon,
      effectiveZones,
      autoAdjusted:talepEdilenZon < minZones,
      zoneFlowM3h:round1(activeUnits * effectiveHeadFlow),
      exact:sp.exact
    };
  }

  if(yontem==='damla'){
    const drip = getDripLayoutModel();
    let totalUnits = 0;
    let unitFlow = 0;
    let unitLabel = 'hat';

    if(drip.orchard && drip.hasMeaningfulData){
      totalUnits = drip.rowCount;
      unitFlow = Math.max(0.01, drip.rowFlowM3h);
      unitLabel = 'sira';
    } else if(!drip.orchard && drip.hasMeaningfulData){
      totalUnits = drip.lateralCount;
      unitFlow = Math.max(0.01, drip.rowFlowM3h);
      unitLabel = 'lateral';
    } else if(S.uretimTipi==='ozel'){
      totalUnits = Math.max(1, drip.rowCount || S.tipManualSira || 1);
      unitFlow = Math.max(0.5, drip.rowFlowM3h || 0.5);
      unitLabel = 'blok';
    }

    if(!(totalUnits>0 && unitFlow>0)) return null;
    const maxUnits = Math.max(1, Math.floor(uygunDebi / Math.max(0.01, unitFlow)));
    const minZones = Math.max(1, Math.ceil(totalUnits / maxUnits));
    const effectiveZones = Math.max(minZones, talepEdilenZon);
    const activeUnits = Math.max(1, Math.min(maxUnits, Math.ceil(totalUnits / effectiveZones)));
    return {
      tip:drip.exact ? 'gercek' : 'tahmini',
      kategori:'damla',
      unitLabel,
      unitFlow,
      totalUnits,
      layoutDemandM3h:round1((drip.systemFlowM3h || (totalUnits * unitFlow))),
      availableFlowM3h:round1(uygunDebi),
      maxUnits,
      activeUnits,
      minZones,
      requestedZones:talepEdilenZon,
      effectiveZones,
      autoAdjusted:talepEdilenZon < minZones,
      zoneFlowM3h:round1(activeUnits * unitFlow),
      exact:drip.exact
    };
  }

  return null;
}
function hesapZonRevize(senaryo){
  const yontem = S.sulamaYontem;
  const approx = yontem==='yagmurlama'
    ? Math.max(1, Math.round(S.araziDonum*0.15))
    : yontem==='damla' ? Math.max(1, Math.round(S.araziDonum*0.1)) : 1;
  const plan = getHydraulicZoneDemand(senaryo.saatlikSis, senaryo.nHat);

  if(plan && yontem==='yagmurlama'){
    const yorum = plan.autoAdjusted
      ? `Yaklasik ${plan.totalUnits} sprinkler icin girilen ${plan.requestedZones} zon debiye yetmedigi icin sistem otomatik olarak en az ${plan.effectiveZones} zona revize edildi.`
      : plan.requestedZones>plan.minZones
        ? `Hidrolik olarak minimum ${plan.minZones} zon yeterliydi; kullanici tercihiyle ${plan.effectiveZones} zon uygulanabilir.`
        : `Yaklasik ${plan.totalUnits} sprinkler icin ayni anda ${plan.activeUnits} sprinkler acilabilir. Sistem ${plan.effectiveZones} zona ayrilabilir.`;
    return {
      tip:plan.tip,
      zon:plan.effectiveZones,
      minZon:plan.minZones,
      toplamSp:plan.totalUnits,
      esZamanli:plan.activeUnits,
      zonDebisi:plan.zoneFlowM3h,
      toplamTalepDebi:plan.layoutDemandM3h,
      mevcutDebi:plan.availableFlowM3h,
      autoAdjusted:plan.autoAdjusted,
      requestedZones:plan.requestedZones,
      yorum,
      teknik:`Sprinkler basina ${plan.unitFlow} ton/saat, toplam yerlesim debisi ${plan.layoutDemandM3h} ton/saat, sistemin ayni anda verebildigi debi ${plan.availableFlowM3h} ton/saat, zon basina yaklasik ${plan.zoneFlowM3h} ton/saat.`
    };
  }

  if(plan && yontem==='damla'){
    return {
      tip:plan.tip,
      zon:plan.effectiveZones,
      minZon:plan.minZones,
      toplamSira:plan.totalUnits,
      esZamanli:plan.activeUnits,
      zonDebisi:plan.zoneFlowM3h,
      toplamTalepDebi:plan.layoutDemandM3h,
      mevcutDebi:plan.availableFlowM3h,
      autoAdjusted:plan.autoAdjusted,
      requestedZones:plan.requestedZones,
      lateralDebi_lh:Math.round(plan.unitFlow * 1000),
      yorum:plan.autoAdjusted
        ? `Girilen ${plan.requestedZones} zon yeterli olmadigi icin sistem hidrolik olarak en az ${plan.effectiveZones} zona revize edildi. Ayni anda ${plan.activeUnits} ${plan.unitLabel} sulanabilir.`
        : `Yaklasik ${plan.totalUnits} ${plan.unitLabel} icin ayni anda ${plan.activeUnits} ${plan.unitLabel} acilabilir. Sistem ${plan.effectiveZones} blokta calistirilabilir.`,
      teknik:`Her ${plan.unitLabel} yaklasik ${round1(plan.unitFlow)} ton/saat ceker. Toplam yerlesim debisi ${plan.layoutDemandM3h} ton/saat, pompanin ayni anda verebildigi debi ${plan.availableFlowM3h} ton/saat.`
    };
  }

  if(yontem==='damla' && isTreeBasedProduction()){
    return {
      tip:'tahmini',
      zon:approx,
      yorum:`On kabul ile yaklasik ${approx} blok oneriliyor. ${getProductionTypeName()} icin kesin zon plani yerlesim duzeniyle netlesir.`,
      teknik:'Sira arasi, bitki/agac arasi ve damlatici bilgisi girildiginde blok debisi netlesir.'
    };
  }
  return {
    tip:'tahmini',
    zon:approx,
    yorum:`Yaklasik ${approx} bolum oneriliyor. Detayli zon plani icin baslik veya damlatici verisi gerekir.`,
    teknik:'On oneridir, detayli proje ile netlesir.'
  };
}
function hesapZon(senaryo){
  return hesapZonRevize(senaryo);
  const yontem = S.sulamaYontem;
  const araziM2 = (S.araziDonum||10)*1000;
  const saatlikDebi_m3h = senaryo.saatlikSis;

  if(yontem==='yagmurlama'){
    const sp = getSprinklerLayoutModel();
    if(sp.exact){
      const toplamSp = sp.sprinklerCount;
      const esZamanli = Math.max(1, Math.floor(saatlikDebi_m3h/Math.max(0.1,sp.headFlow)));
      const zon = Math.ceil(toplamSp/esZamanli);
      const zonDebisi = round1(esZamanli*sp.headFlow);
      return {
        tip:'gercek', zon, toplamSp, esZamanli, zonDebisi,
        yorum:`Yaklaşık ${toplamSp} başlık için aynı anda ${esZamanli} başlık açılabilir. Sistem ${zon} bölüme ayrılabilir.`,
        teknik:`Başlık başına ${sp.headFlow} ton/saat, zon başına yaklaşık ${zonDebisi} ton/saat.`
      };
    }
  }
  if(yontem==='yagmurlama' && S.advParamGirildi && S.spAralikX>0 && S.spAralikY>0 && S.spDebi>0){
    const toplamSp = Math.floor(araziM2/(S.spAralikX*S.spAralikY));
    const esZamanli = Math.max(1, Math.floor(saatlikDebi_m3h/S.spDebi));
    const zon = Math.ceil(toplamSp/esZamanli);
    const zonDebisi = round1(esZamanli*S.spDebi);
    return {
      tip:'gercek', zon, toplamSp, esZamanli, zonDebisi,
      yorum:`Yaklaşık ${toplamSp} başlık için aynı anda ${esZamanli} başlık açılabilir. Sistem ${zon} bölüme ayrılabilir.`,
      teknik:`Başlık başına ${S.spDebi} ton/saat, zon başına yaklaşık ${zonDebisi} ton/saat.`
    };
  }
  if(yontem==='damla'){
    const drip = getDripLayoutModel();
    if(drip.orchard && drip.hasMeaningfulData){
      const rowFlow = Math.max(0.01, drip.rowFlowM3h);
      const esZamanli = Math.max(1, Math.floor(saatlikDebi_m3h / rowFlow));
      const aktifSira = Math.min(drip.rowCount, Math.max(1, esZamanli));
      const zon = Math.max(1, Math.ceil(drip.rowCount / aktifSira));
      const zonDebisi = round1(aktifSira * rowFlow);
      return {
        tip:drip.exact ? 'gercek' : 'tahmini',
        zon,
        toplamSira:drip.rowCount,
        esZamanli:aktifSira,
        zonDebisi,
        yorum:drip.exact
          ? `Yaklaşık ${drip.rowCount} sıra için aynı anda ${aktifSira} sıra sulanabilir. Sistem ${zon} blokta çalıştırılabilir.`
          : `Ön kabul ile ${drip.rowCount} sıra hesaplandı. Bahçe planı tamamlandığında zon sayısı netleşir.`,
        teknik:`Ağaç sayısı yaklaşık ${drip.plantCount}, blok debisi ${zonDebisi} ton/saat, toplam sistem debisi ${drip.systemFlowM3h} ton/saat.`
      };
    }
    if(S.uretimTipi==='ozel'){
      return {
        tip:'tahmini',
        zon:Math.max(1, S.tipManualBlok || Math.ceil(Math.max(1, drip.rowCount) / Math.max(1, Math.floor(saatlikDebi_m3h / Math.max(0.5, drip.rowFlowM3h || 0.5))))),
        toplamSira:drip.rowCount,
        esZamanli:Math.max(1, Math.floor(saatlikDebi_m3h / Math.max(0.5, drip.rowFlowM3h || 0.5))),
        zonDebisi:round1(Math.max(0.5, drip.rowFlowM3h || 0.5)),
        yorum:'Özel düzen için zon önerisi ön keşif seviyesinde üretildi. Manuel blok bilgisi girilirse netleşir.',
        teknik:'Manuel sıra, lateral ve blok verileriyle güncellenir.'
      };
    }
    if(!drip.orchard && drip.hasMeaningfulData){
      const rowFlow = Math.max(0.01, drip.rowFlowM3h);
      const esZamanli = Math.max(1, Math.floor(saatlikDebi_m3h / rowFlow));
      const aktifHat = Math.min(drip.lateralCount, Math.max(1, esZamanli));
      const zon = Math.max(1, Math.ceil(drip.lateralCount / aktifHat));
      return {
        tip:drip.exact ? 'gercek' : 'tahmini',
        zon,
        toplamSira:drip.lateralCount,
        esZamanli:aktifHat,
        lateralDebi_lh:Math.round(rowFlow*1000),
        zonDebisi:round1(aktifHat*rowFlow),
        yorum:`Yaklaşık ${drip.lateralCount} lateral hat için aynı anda ${aktifHat} hat açılabilir. Sistem ${zon} blokta çalıştırılabilir.`,
        teknik:`Bir lateral yaklaşık ${Math.round(rowFlow*1000)} l/h çeker.`
      };
    }
  }

  const approx = yontem==='yagmurlama'
    ? Math.max(1, Math.round(S.araziDonum*0.15))
    : yontem==='damla' ? Math.max(1, Math.round(S.araziDonum*0.1)) : 1;
  if(yontem==='damla' && isTreeBasedProduction()){
    return {
      tip:'tahmini', zon:approx,
      yorum:`Ön kabul ile yaklaşık ${approx} blok öneriliyor. ${getProductionTypeName()} için kesin zon planı yerleşim düzeniyle netleşir.`,
      teknik:'Sıra arası, bitki / ağaç arası ve damlatıcı bilgisi girildiğinde blok debisi netleşir.'
    };
  }
  return {
    tip:'tahmini', zon:approx,
    yorum:`Yaklaşık ${approx} bölüm öneriliyor. Detaylı zon planı için başlık veya damlatıcı verisi gerekir.`,
    teknik:'Ön öneri – detaylı proje ile netleşir.'
  };
}

/* –– MÜHENDİS UYARILARI (çiftçi diliyle) ––––––––––––––––––––––––––– */
function muhendisYorum(senaryolar, onerilen){
  const U = [];
  const s1 = senaryolar.find(s=>s.tipi==='tek') || senaryolar[0];
  const rec = onerilen || senaryolar.slice().sort((a,b)=>b.kararPuani-a.kararPuani)[0];
  const ds = getDin();
  const kotF = S.egimDurum==='egimli'?(S.kotFarki||0):0;

  // Katalog / motor kademesi kapsamı (K-10) ve GES kontrolleri (elektrik aracıyla aynı fonksiyon, 12.12.2026)
  if(rec && rec.pumpOutsideCatalogue){
    const k = senaryoKapasite(rec);
    U.push({tip:'krit', anchor:'pump', mesaj:k.mesaj, kapasite:true});
  }
  if(rec && (S.sistemTercih||'solar')!=='sebeke') (rec.gesKontroller||[]).filter(c=>/DC boost girişi|Tepe güneşte|uyan seri sayısı yok/.test(c)).forEach(c=>U.push({tip:'warn', anchor:'energy', mesaj:c}));

  // Basınç çok yüksek
  if(s1.basincDurum==='kritik')
    U.push({tip:'krit', anchor:'pressure', mesaj:'Basınç çok yüksek – sulama ekipmanları zarar görebilir. Sistem 2 parçaya bölünmeli veya regülatör konulmalı.'});
  else if(s1.basincDurum==='yuksek')
    U.push({tip:'warn', anchor:'pressure', mesaj:'Basınç yüksek – basınç düşürücü (PRV) ve zonlu çalışma önerilir.'});

  // Kot farkı
  if(kotF>20)
    U.push({tip:'warn', anchor:'pressure', mesaj:'Arazi eğimli ('+kotF+' m) – pompanın ekstra basınç üretmesi gerekir. Zonlu/depolu kurgu bu yükü rahatlatır.'});

  // Debi yetersiz
  if(s1.debiDurum==='bad'){
    U.push({tip:'krit', anchor:'flow', mesaj:'Tek kuyu bu debiye yetmiyor. Sulamayi zonlara bolmek veya depolu tampon sisteme gecmek gerekir.'});
  } else if(s1.debiDurum==='border')
    U.push({tip:'warn', anchor:'flow', mesaj:'Kuyu debisi sınırda – çalışma süresi uzatılmalı, zonlu veya depolu kurgu tercih edilmelidir.'});
  else if(s1.debiDurum==='unknown')
    U.push({tip:'krit', anchor:'flow', mesaj:'Kuyu debisi girilmedi – sistem debi yeterliliğini doğrulayamıyor. Bu nedenle sonuç sadece şartlı uygundur; sondaj raporu olmadan kesin uygunluk söylenmez.'});

  if(s1.hidrolikMinZon>1 && (S.hatSayisi||1)<s1.hidrolikMinZon)
    U.push({tip:'krit', anchor:'zone', mesaj:'Girilen '+(S.hatSayisi||1)+' zon degeri arazideki yerlesimi ayni anda calistirmaya yetmiyor. Debiye gore en az '+s1.hidrolikMinZon+' zon gerekir; sistem bunu otomatik bolmelidir.'});
  if(rec.hidrolikMinZon>1 || rec.tipi==='zonlu' || rec.teslim==='depo')
    U.push({tip:'krit', anchor:'zone', mesaj:'Bu senaryoda tum hatlar ayni anda acilmaz. Zonlu veya depolu calisma konfor degil, teknik gerekliliktir.'});

  // Dinamik su seviyesi
  if(rec.kuyuTabanYakin)
    U.push({tip:'krit', anchor:'well', mesaj:'Dinamik su seviyesi ('+Math.round(ds)+' m) kuyu tabanına çok yakın. Pompa hava çekebilir – kuru çalışma koruması zorunlu.'});
  else if(rec.kuyuTabanSinir)
    U.push({tip:'warn', anchor:'well', mesaj:'Kuyu sınırda çalışıyor – güvenlik payı az. İzleme önerilir.'});

  // Kuruma riski
  if(S.kurumaRisk==='var')
    U.push({tip:'warn', anchor:'well', mesaj:'Kuyuda kuruma riski var – kuru çalışma şalteri zorunlu. Zonlu veya depolu kurgu tercih edilmelidir.'});

  if((S.sistemTercih||'solar') !== 'sebeke'){
    // GES durumu ortak boyutlandırmadan (gesDurumu) gelir; eski ×2,2 kWp bandı önerisi kaldırıldı (K-26).
    // Boost'lu küçük motorda eksik enerji uyarısı GES kontrollerinde ayrıca yazılır (K-13), burada tekrarlanmaz.
    const _gesTip = rec.solarSizingState === 'assist' ? 'krit' : rec.solarSizingState === 'minimum' ? 'warn' : 'info';
    if(rec.solarSizingText && !(rec.boost && rec.solarSizingState === 'assist'))
      U.push({tip:_gesTip, anchor:'energy', mesaj:rec.solarSizingText + (rec.solarSizingState === 'assist' ? ' Eksik su için çalışma süresini uzatın, depo kullanın ya da hibrit seçin.' : '')});
  }

  if(rec && rec.lateralBesleme){
    const lb = rec.lateralBesleme, f = v => String(v).replace('.', ',');
    U.push({tip:lb.ortadanBar > LATERAL_MAKS_KAYIP_BAR ? 'warn' : 'info', anchor:'pipe', mesaj:'Lateraller uzun: uçtan beslemede kanat içi kayıp ' + f(lb.uctanBar) + ' bar olurdu. Dağıtım hattı tarlanın ortasından geçirildi, lateraller iki yana ' + f(lb.boyM) + ' m açılır (kayıp ' + f(lb.ortadanBar) + ' bar).' + (lb.ortadanBar > LATERAL_MAKS_KAYIP_BAR ? ' Hâlâ ' + String(LATERAL_MAKS_KAYIP_BAR).replace('.', ',') + ' barın üstünde: basınç ayarlı (PC) damlatıcı ya da ek ara besleme hattı gerekir.' : '')});
  }
  if(rec.tipi==='depolu')
    U.push({tip:'info', anchor:'general', mesaj:'Depolu çözüm, düşük debili kuyularda sulamayı daha rahat yönetmenizi sağlar.'});
  else if(rec.tipi==='zonlu')
    U.push({tip:'info', anchor:'zone', mesaj:'Sulamayı bölerek yapmak pompa yükünü düşürür ve basıncı rahatlatır.'});

  if(s1.debiDurum==='bad' || s1.debiDurum==='border'){
    U.push({
      tip:'info',
      anchor:'general',
      mesaj:'Bilgi notu: Kuyu sayisini artirmak debi yukunu paylastirabilir; ancak sondaj, izin ve ilk yatirim maliyetini artirir. Bu raporda aktif cozumler tek kuyu + zon/depo yaklasimidir.'
    });
  }

  // Sanity check uyarılarını da entegre et — layoutSanity'den gelenler
  if(typeof buildLayoutSanityWarnings==='function'){
    try{
      const sanityList = buildLayoutSanityWarnings();
      sanityList.forEach(item=>U.push(item));
    }catch(e){ /* sessiz geç — sanity check kritik değil */ }
  }

  // Bütün iyiyse
  if(U.length===0)
    U.push({tip:'ok', anchor:'general', mesaj:'Girilen verilerle sistemin ana parametreleri uyumlu. Kesin teklif için saha keşfi önerilir.'});

  return U;
}

const ENGINE = {
  sortByDecision(list){
    return list.slice().sort((a,b)=>
      (b.kararPuani-a.kararPuani) ||
      (b.guvenSkoru-a.guvenSkoru) ||
      (b.uygunlukSkoru-a.uygunlukSkoru)
    );
  },
  lowestPricedSuitable(list,bomByScenario){
    const candidates = list.filter(s=>getTrafficLight(s).cls==='green').map(s=>({
      scenario:s, cost:buildInvestmentModel(bomByScenario[s.tipi],s)
    })).filter(x=>x.cost.available && !x.cost.unpricedCore.length);
    candidates.sort((a,b)=>a.cost.totalInvestment-b.cost.totalInvestment);
    return candidates[0]?.scenario || null;
  },
  sortBySafety(list){
    return list.slice().sort((a,b)=>b.guvenSkoru-a.guvenSkoru || b.uygunlukSkoru-a.uygunlukSkoru || b.kararPuani-a.kararPuani);
  },
  selectDistinct(list, used, sorter){
    const adaylar = list.filter(s=>!used.includes(s));
    return adaylar.slice().sort(sorter)[0] || used[0] || list[0];
  },
  buildAssumptions(zon){
    const varsayimlar = [];
    if(!S.tipTarlaEn && !S.tipTarlaBoy) varsayimlar.push('Tarla ölçüleri verilmediği için yerleşim kare parsel üzerinden tahmin edildi.');
    if(!S.uzakNokta) varsayimlar.push('En uzak nokta girilmediği için 150 m hat kabul edildi.');
    if(S.dmod!=='biliyorum' && S.statikSu>0) varsayimlar.push('Dinamik su seviyesi, statik suyun yaklaşık %30 üzerinde varsayıldı.');
    if(!S.kuyuDebi) varsayimlar.push('Kuyu debisi girilmedi; debi uygunluğu sondaj raporuyla netleşir.');
    if(zon.autoAdjusted) varsayimlar.push('Girilen zon değeri hidrolik olarak yetersiz kaldı; sistem minimum gerekli zon sayısını otomatik artırdı.');
    if(zon.tip==='tahmini') varsayimlar.push('Zon önerisi hızlı ön tahmindir; detaylı proje ile netleşir.');
    if(S.sulamaYontem==='damla' && isTreeBasedProduction()) varsayimlar.push(getProductionTypeName() + ' için kesin damla planı sıra / ağaç yerleşimiyle netleşir.');
    if(S.uretimTipi==='ozel') varsayimlar.push('Karma / özel düzen seçildiği için malzeme listesi ön keşif seviyesinde üretildi.');
    if(S.uretimTipi==='tarla' && S.tipEkiliOran>0 && S.tipEkiliOran<100) varsayimlar.push('Tarla hesabında ekili alan oranı %' + S.tipEkiliOran + ' kabul edildi.');
    if(S.sulamaYontem==='yagmurlama' && S.spBasinc>0) varsayimlar.push('Sprinkler çalışma basıncı kullanıcı verisi olarak kullanıldı.');
    if(S.sistemTercih!=='sebeke') varsayimlar.push('Solar boyutlandirma, il bazli gunes verisi ve secili enerji boyutlandirma katsayisi ile on boyutlandirildi; tam bagimsizlik iddiasi olarak okunmamalidir.');
    return varsayimlar;
  },
  analyze(){
    const scenarios = uretSenaryolar();
    const visibleScenarios = mantikliSenaryolar(scenarios);
    const zonByScenario = {};
    const bomByScenario = {};
    scenarios.forEach(s=>{
      const zon = hesapZon(s);
      zonByScenario[s.tipi] = zon;
      bomByScenario[s.tipi] = buildBomForScenario(s, zon);
    });
    const recommended = this.sortByDecision(visibleScenarios)[0] || this.sortByDecision(scenarios)[0];
    const economic = this.lowestPricedSuitable(visibleScenarios,bomByScenario);
    const safer = this.sortBySafety(visibleScenarios)[0] || recommended;
    const zon = zonByScenario[recommended.tipi];
    const assumptions = this.buildAssumptions(zon);
    const warnings = muhendisYorum(scenarios, recommended);
    const cost = calcCostConfidence({scenarios, visibleScenarios, recommended, economic, safer, zon, assumptions});

    return {
      scenarios,
      visibleScenarios,
      recommended,
      economic,
      safer,
      zon,
      zonByScenario,
      bomByScenario,
      recommendedBom:bomByScenario[recommended.tipi],
      assumptions,
      warnings,
      cost,
      su:hesapSu(),
      ds:getDin()
    };
  }
};

/* "•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•
   UI HANDLER KATMANI – Radio, alanlar, tahmin panelleri
   "•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"• */

/* Radio setup */
document.querySelectorAll('[id^="rb_"]').forEach(grp=>{
  grp.querySelectorAll('.rb').forEach(btn=>{
    btn.addEventListener('click',()=>{
      grp.querySelectorAll('.rb').forEach(b=>b.classList.remove('sel'));
      btn.classList.add('sel');
      const key=grp.id.replace('rb_','');
      S[key]=btn.dataset.val;
      if(key==='egimDurum') document.getElementById('kotGrup').style.display=btn.dataset.val==='egimli'?'block':'none';
      if(key==='sistemTercih'||key==='sebekeDurum') chkSebeke();
      if(grp.id==='rb_oncelik') return; // selectHedef() yönetiyor
      if(key==='sulamaYontem'){
        // Yöntem değişince su ve basınç resetleniyor
        S.gunlukSu=0; S.gunlukSuState='empty';
        S.basinc=0; S.basincState='empty';
        document.getElementById('gunlukSu').value='';
        document.getElementById('basinc').value='';
        // Yeni yöntem için hesaplanan su miktarını göster
        const _suTmp = (typeof hesapSu==='function') ? hesapSu() : null;
        const _yontemAd = (btn.dataset.val==='damla' ? 'Damla' : btn.dataset.val==='yagmurlama' ? 'Yağmurlama' : 'Salma') + ' (%' + Math.round((VERIM[btn.dataset.val]||0)*100) + ' verim)';
        const _suMsg = _suTmp
          ? '⚠ Yöntem değişti → ' + _yontemAd + ': ' + (_suTmp.aktif||'-') + ' ton/gün (Damla: '+_suTmp.damla+' · Yağmurlama: '+_suTmp.yagmurlama+' ton/gün). Aşağıdan uygulayın.'
          : '⚠ Sulama yöntemi değişti – tahmini su miktarı aşağıda güncellendi.';
        setFieldState('gunlukSu','',_suMsg);
        setFieldState('basinc','','Boş – otomatik hesap aktif.');
        renderProductionDetailFields();
        updateDripAdvancedUI();
        onAdv();
        renderSuPanel(); renderBasincPanel();
        // Yöntem değişince validation'ı yeniden çalıştır (eski yöntemin uyarıları temizlensin)
        if(typeof renderValidationPanel==='function') renderValidationPanel();
      }
      if(key==='teslimNokta') renderBasincPanel();
      if(key==='hatTip' || key==='kabloMalzeme'){ S[key]=btn.dataset.val; }
    });
  });
});

function chkSebeke(){
  const w = document.getElementById('sebeWarn');
  const text = document.getElementById('sebeWarnText');
  const panelGrup = document.getElementById('panelYerGrup');
  const trafoGrup = document.getElementById('trafoGrup');
  const sistemTercih = S.sistemTercih || 'solar';
  const sebekeDurum  = S.sebekeDurum  || 'yok';

  // ── Şebeke yoksa hibrit/sebeke seçenekleri disable et ──
  // "Güneş + Şebeke" ve "Sadece Şebeke" fiziksel olarak şebeke bağlantısı gerektirir.
  const sebekeYok = sebekeDurum === 'yok';
  var sistemGrup = document.getElementById('rb_sistemTercih');
  if(sistemGrup){
    sistemGrup.querySelectorAll('.rb').forEach(function(btn){
      var isGridRequired = (btn.dataset.val === 'hibrit' || btn.dataset.val === 'sebeke');
      if(isGridRequired){
        if(sebekeYok){
          btn.style.opacity = '0.35';
          btn.style.pointerEvents = 'none';
          btn.title = 'Bu seçenek şebeke bağlantısı gerektirir';
          // Eğer şu an bu seçili ise solar'a sıfırla
          if(btn.classList.contains('sel')){
            btn.classList.remove('sel');
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.style.color = '';
            var solarBtn = sistemGrup.querySelector('[data-val="solar"]');
            if(solarBtn){
              solarBtn.classList.add('sel');
              solarBtn.style.background = '#1A1200';
              solarBtn.style.borderColor = 'var(--gold)';
              solarBtn.style.color = 'var(--gold)';
            }
            S.sistemTercih = 'solar';
          }
        } else {
          btn.style.opacity = '';
          btn.style.pointerEvents = '';
          btn.title = '';
        }
      }
    });
  }

  // Hibrit mod seçilmişse şebeke bağlantısı zorunlu olarak VAR kabul edilir.
  // "Şebeke Yok" seçimi + "Güneş+Şebeke" kombinasyonu çelişkili olduğundan
  // hibrit modda sebekeDurum'u zorla 'var' olarak davran (S state güncellemez, sadece mantık).
  // S.sistemTercih'i yeniden oku — yukarıdaki reset bloğu değiştirmiş olabilir
  const currentSistemTercih = S.sistemTercih || 'solar';
  const hasGridLine = currentSistemTercih === 'hibrit' || currentSistemTercih === 'sebeke';

  // Panel yeri ve panel güç girişi: sadece şebeke modunda gizle
  if(panelGrup){
    panelGrup.style.display = (currentSistemTercih === 'sebeke') ? 'none' : 'flex';
  }
  var panelGucGrup = document.getElementById('panelGucGrup');
  if(panelGucGrup){
    panelGucGrup.style.display = (currentSistemTercih === 'sebeke') ? 'none' : 'flex';
  }
  // Trafo mesafe alanı: şebeke bağlantısı varsa (veya hibrit/sebeke tercihinde) göster
  if(trafoGrup){
    trafoGrup.style.display = hasGridLine ? 'flex' : 'none';
  }
  // Hat tipi ve malzeme seçimi — şebeke bağlantısı varsa göster
  var hatTipGrup     = document.getElementById('hatTipGrup');
  var kabloMalzGrup  = document.getElementById('kabloMalzemeGrup');
  if(hatTipGrup)     hatTipGrup.style.display     = hasGridLine ? 'flex' : 'none';
  if(kabloMalzGrup)  kabloMalzGrup.style.display  = hasGridLine ? 'flex' : 'none';

  // Uyarı bandı — tutarlı ve açık mesajlar
  if(w){
    if(currentSistemTercih === 'sebeke'){
      w.style.display = 'flex';
      if(text) text.textContent = '"Sadece Şebeke" seçildi – solar panel sistemi malzeme listesine dahil edilmeyecek. Trafo/pano mesafesini giriniz.';
    } else if(currentSistemTercih === 'hibrit'){
      w.style.display = 'flex';
      if(text) text.textContent = 'Hibrit mod aktif – güneş paneli ve şebeke malzemeleri birlikte listelenecek. Trafo/pano mesafesini giriniz.';
    } else {
      w.style.display = 'none';
      if(text && sebekeDurum === 'var') text.textContent = 'Yerel şebeke mevcut – trafo/pano mesafesini giriniz.';
    }
  }
}

/* ─────────────────────────────────────────────────────────────────
   HEDEF SEÇİM MOTORU — selectHedef(val, init)
   3 seçenek: 'maliyet' | 'uzunomur' | 'verimli'
   Çakışma kuralı: maliyet tek başına; uzunomur + verimli birlikte seçilebilir.
   S.oncelik  = aktif birincil hedef ('maliyet' | 'uzunomur' | 'verimli' | 'guvenlik')
   S.oncelik2 = ikincil hedef ('verimli' veya '' )
───────────────────────────────────────────────────────────────── */
function selectHedef(val, init){
  var vals = ['maliyet','uzunomur','verimli'];
  if(vals.indexOf(val) === -1) return;

  // 'guvenlik' gibi seçilemeyen eski varsayılanlar birincil hedef sayılmaz.
  // Açılış (init) her zaman tek hedefle başlar: ikinci hedef boş.
  if(init || vals.indexOf(S.oncelik) === -1){
    S.oncelik  = val;
    S.oncelik2 = '';
    updateHedefUI();
    return;
  }
  // Mevcut seçimler
  var curPrimary = S.oncelik  || 'uzunomur';
  var curSecond  = S.oncelik2 || '';

  if(val === 'maliyet'){
    // Maliyet tek başına — diğerlerini sıfırla
    S.oncelik  = 'maliyet';
    S.oncelik2 = '';
  } else {
    // uzunomur veya verimli
    if(S.oncelik === 'maliyet'){
      // Maliyet seçiliyken başka biri tıklandı → maliyeti bırak, yenisini seç
      S.oncelik  = val;
      S.oncelik2 = '';
    } else {
      // Çoklu seçim: uzunomur + verimli
      if(curPrimary === val){
        // Aynısına tıklandı → deseçilirse ikinciye düş; ama en az 1 seçili kalmalı
        if(curSecond){
          S.oncelik  = curSecond;
          S.oncelik2 = '';
        }
        // Tek seçiliyse değiştirme (en az 1 hedef zorunlu)
      } else if(curSecond === val){
        // İkinci seçim deseçiliyor
        S.oncelik2 = '';
      } else {
        // Yeni ekleme — birinciden farklı, mevcut ikinciden farklı
        if(!curSecond && curPrimary !== val){
          S.oncelik2 = val;  // ikinci hedef olarak ekle
        } else {
          // Birinci zaten başka biri → birinciye yaz
          S.oncelik  = val;
          S.oncelik2 = '';
        }
      }
    }
  }

  updateHedefUI();
}

function updateHedefUI(){
  var vals = ['maliyet','uzunomur','verimli'];
  var ad = {maliyet:'Maliyet Odaklı', uzunomur:'Uzun Ömürlü', verimli:'Yüksek Verimli'};
  vals.forEach(function(v){
    var el = document.getElementById('hdf_'+v);
    if(!el) return;
    var isSel = (v === S.oncelik || v === S.oncelik2);
    el.classList.toggle('sel', isSel);
    el.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    el.style.background  = isSel ? '#1A1200' : 'var(--dk3)';
    el.style.borderColor = isSel ? 'var(--gold)' : 'var(--bdr)';
    el.style.color       = isSel ? 'var(--gold)' : '';
  });
  var hint = document.getElementById('hedefHint');
  if(!hint) return;
  var secili = vals.filter(function(v){ return v === S.oncelik || v === S.oncelik2; });
  if(S.oncelik === 'maliyet'){
    hint.textContent = '💰 Maliyet Odaklı seçildi — diğer hedefler devre dışı. BOM standart ekipman içerir.';
    hint.style.color = 'var(--or)';
  } else if(secili.length === 2){
    hint.textContent = '✓ ' + ad[S.oncelik] + ' + ' + ad[S.oncelik2] + ' seçildi — premium ekipman aktif.';
    hint.style.color = 'var(--gold)';
  } else if(secili.length === 1){
    hint.textContent = '✓ ' + ad[secili[0]] + ' seçildi. Uzun Ömürlü ve Yüksek Verimli birlikte de seçilebilir.';
    hint.style.color = 'var(--gold)';
  } else {
    hint.textContent = '💡 Uzun Ömürlü + Yüksek Verimli aynı anda seçilebilir. Maliyet Odaklı tek başına seçilir.';
    hint.style.color = 'var(--tx3)';
  }
}

/* ─── Premium BOM yardımcıları ─────────────────────────────────── */
function isPremiumMode(){
  return S.oncelik === 'uzunomur' || S.oncelik === 'verimli' ||
         S.oncelik2 === 'uzunomur' || S.oncelik2 === 'verimli';
}
function isMaliyetMode(){ return S.oncelik === 'maliyet'; }
function isUzunOmurMode(){ return S.oncelik === 'uzunomur' || S.oncelik2 === 'uzunomur'; }
function isVerimliMode(){ return S.oncelik === 'verimli' || S.oncelik2 === 'verimli'; }

/* Field handlers */
function onField(id){
  const el=document.getElementById(id);
  if(id==='kuyuSayisi'){ S.kuyuSayisi=1; if(el) el.value='1'; renderValidationPanel(); return; }
  const v=parseFloat(el.value)||0; S[id]=v;
  if(id==='panelGuc'){
    const fn=document.getElementById('fn_panelGuc');
    if(fn){
      if(!v || v===0){ fn.className='field-note'; fn.textContent='Boş → 550 W varsayılan esas alınır.'; }
      else if(v<200){ fn.className='field-note err'; fn.style.color=''; fn.textContent='⚠ Çok düşük – tipik panel gücü 400-700 W aralığında.'; }
      else if(v>700){ fn.className='field-note'; fn.style.color='var(--or)'; fn.textContent='⚠ 700 W üzeri – girdiğinizden eminseniz devam edebilirsiniz.'; }
      else { fn.className='field-note st-manual'; fn.style.color=''; fn.textContent='✓ '+v+' W panel gücü kullanılacak.'; }
    }
  }
  if(id==='dinamikSu'||id==='statikSu'||id==='kuyuDerinlik') validateKuyu();
  if(id==='kuyuMesafe'){
    const fn=document.getElementById('fn_kuyuMesafe');
    if(!fn) return;
    if(v>0 && v<100){ fn.className='field-note err'; fn.textContent='⚠  '+v+' m çok yakın – kuyular birbirini etkileyebilir (min 100 m).'; }
    else if(v>=100 && v<150){ fn.className='field-note'; fn.style.color='var(--or)'; fn.textContent='⚠  Orta mesafe – izleme önerilir.'; }
    else if(v>=150){ fn.className='field-note st-manual'; fn.textContent='✓ Güvenli mesafe.'; }
  }
  renderValidationPanel();
}


/* ══════════════════════════════════════════════════════════════════════════════════════════════
   YALNIZ ELEKTRİK TEKLİFİ — "Kuyum ve pompam var. Yalnızca elektrik kurulumunu hesapla."
   Mevcut pompa satın alınmaz ve yeniden boyutlandırılmaz. Ürün/su bilgisi istenmez.
   Girdi: S.elkMotorKw (etiket gücü), S.motorFaz ('tri'|'mono'), S.motorAkim (etiket akımı, A),
          S.elkPompaDer (pompa askı derinliği, m), S.panelWellDistance (pano–kuyu, m), S.trafoMesafe (trafo–pano, m),
          S.sistemTercih (sebeke|solar|hibrit), S.pompaTakili ('evet'|'hayir'), S.mevcutKuyuKablosu ('evet'|'hayir').
   ══════════════════════════════════════════════════════════════════════════════════════════════ */
/* Solar pompa sürücüsü kademeleri: anma çıkış akımı (A), 380–400 V trifaze çıkış. Tipik değerler (ör. INVT GD200A 5R5 14 A,
   7R5 18,5 A — ozdisan.com; Mexxsun 5,5 kW 14 A — idefix). Gerçek model seçilince kendi verisiyle teyit edilir. */
const SOLAR_DRIVE_STEPS = [{kw:0.75,I:2.5},{kw:1.5,I:4.2},{kw:2.2,I:5.5},{kw:4,I:9.5},{kw:5.5,I:14},{kw:7.5,I:18.5},{kw:11,I:25},{kw:15,I:32},{kw:18.5,I:38},{kw:22,I:45},{kw:30,I:60},{kw:37,I:75},{kw:45,I:92}];
/* Genel PV dizi varsayımı (model seçilmediğinde): 144 hücreli 450–550 W panel Vmp ≈ 41 V, Voc ≈ 49,5 V; −10 °C'de Voc ≈ +%10 → 54,5 V.
   Trifaze 380 V çıkışlı sürücü tam gerilim için Vmpp ≥ ~540 V ister, Voc ≤ 800 V. Monofaze 220 V çıkışlı: Vmpp ≥ ~310 V, Voc ≤ 450 V. */
// Genel 550 W, 144 yarım hücreli panel (tipik föy değerleri; model seçilince föyden değiştirilir). 11.12.2026
const PV_GENERIC = {pmax:550, voc:49.6, vmp:41.6, isc:14.0, imp:13.22, bVoc:-0.28, gVmp:-0.37, maxFuse:25, vSys:1500, vocCold:55.2,
  ad:'Genel 550 W 144 yarım hücre (Voc 49,6 V, Vmp 41,6 V, Isc 14,0 A, Voc −%0,28/°C, azami seri sigorta 25 A, sistem 1500 V)'};
// Dış denetim 11.12.2026: panel gücü 550 W'tan farklıysa akımlar güçle orantılı ölçeklenir (gerilimler aynı hücre sayısı), Imp < Isc korunur.
function pvParams(pW){
  const k = (Number(pW) || PV_GENERIC.pmax) / PV_GENERIC.pmax, P = PV_GENERIC;
  const isc = +(P.isc * k).toFixed(2), imp = +(P.imp * k).toFixed(2);
  return Object.assign({}, P, {pmax:Number(pW) || P.pmax, isc, imp,
    ad:'Genel ' + (Number(pW) || P.pmax) + ' W 144 yarım hücre (Voc ' + String(P.voc).replace('.', ',') + ' V, Vmp ' + String(P.vmp).replace('.', ',') + ' V, Isc ' + String(isc).replace('.', ',') + ' A, Imp ' + String(imp).replace('.', ',') + ' A; akım güçle ölçeklendi, model seçilince föyden teyit)'});
}
// Sürücü DC girişi (ilan/föy): Frecon PV500 "800V DC, giriş 230–800 VDC" (Trendyol 11.12.2026), Mexxsun 5,5 kW "DC 250–800 V",
// Solinved 7,5 kW "250–900 V, önerilen 350–750 V, nominal giriş 20,5 A". Tam çıkış gerilimi için DC ≥ √2 × motor gerilimi.
const DRIVE_DC = {
  tri: {vdcMax:800, mpptMin:250, vFull:Math.round(380 * Math.SQRT2), idcPerKw:2.73, kaynak:'Frecon PV500 / Mexxsun ilanı: DC 230–800 V; giriş akımı Solinved 7,5 kW föyünden (20,5 A) orantılı, tipik'},
  mono:{vdcMax:450, mpptMin:150, vFull:Math.round(220 * Math.SQRT2), idcPerKw:5.0, kaynak:'Monofaze çıkışlı sürücüler: tipik DC ≤ 450 V; model föyünden teyit'}
};
// Tam sistem senaryosu için seri panel sayısı (elektrik teklifindeki kuralın aynısı): soğukta Voc ≤ azami DC, en büyük seri sayısı.
function diziSeriSayisi(invKW, phase){
  const mdl = (typeof SOURCED_PRICES !== 'undefined' && SOURCED_PRICES['solarSurucu' + String(invKW).replace('.', '_') + (phase === 'mono' ? 'mono' : '')]) || {};
  const vdcMax = mdl.dcMax || DRIVE_DC[phase].vdcMax, mpptMin = mdl.mpptMin || DRIVE_DC[phase].mpptMin;
  const P = PV_GENERIC, tmin = BOLGE_TMIN[S.ilSecim] != null ? BOLGE_TMIN[S.ilSecim] : -10;
  const vocCold = P.voc * (1 + P.bVoc / 100 * (tmin - 25)), vmpHot = P.vmp * (1 + P.gVmp / 100 * (70 - 25));
  const nMax = Math.floor(vdcMax / vocCold), nMin = Math.ceil(mpptMin / vmpHot);
  return nMax >= nMin ? nMax : Math.max(1, nMax);
}
const DRIVE_DC_WINDOW = {tri:{vmin:DRIVE_DC.tri.vFull, vmax:DRIVE_DC.tri.vdcMax}, mono:{vmin:DRIVE_DC.mono.vFull, vmax:DRIVE_DC.mono.vdcMax}};   // eski ad (arayüz uyumu)
// Bölge en düşük hava sıcaklığı kabulü (dizinin soğuk Voc hesabı için; sahaya göre daha soğuksa düşürün)
const BOLGE_TMIN = {orta:-15, ic:-15, karadeniz:-8, marmara:-5, ege:-3, akdeniz:0, gdo:-10};

// Standart motor kademeleri (burak, 11.12.2026): yalnız bunlar hesaplanır ve fiyatlanır.
/* Kapasite aşımı uyarısı (K-28, burak 12.12.2026): standart sistemimiz yetmediğinde kullanıcıyı "motoru büyüt" diye bırakmaz.
   Önce standart içinde kalan çözümü (çalışma süresi, bir üst motor) sayıyla söyler; standart üstündeyse kapasitenin aşıldığını
   ve firmayla görüşülmesini profesyonel dille yazar. İki araç (sulama aracı, elektrik aracı pompa eğrisi) ve toplu çıktı aynı metni kullanır. */
const FIRMA_ILETISIM = {ad:'Bircan Elektrik', tel:'0534 014 09 49', wa:'905340140949'};
function kapasiteUyarisi(o){
  const f = v => String(Math.round(v * 10) / 10).replace('.', ','), azami = MOTOR_KADEMELERI[MOTOR_KADEMELERI.length - 1].kw;
  const iletisim = 'Sahanıza özel çözüm için ' + FIRMA_ILETISIM.ad + ' ile görüşün: ' + FIRMA_ILETISIM.tel + ' (telefon / WhatsApp).';
  const nokta = (o.debi > 0 ? 'saatte ' + f(o.debi) + ' ton' : '') + (o.basma > 0 ? (o.debi > 0 ? ', ' : '') + Math.round(o.basma) + ' metre basma' : '');
  let baslik, oneri = '';
  if(o.neden === 'motor') baslik = 'Sistem kapasitesi aşıldı: bu ihtiyaç (' + nokta + ') yaklaşık ' + f(o.kw) + ' kW motor gerektiriyor; standart sistemlerimiz ' + f(azami) + ' kW\'a kadardır.';
  else if(o.neden === 'basma') baslik = 'Sistem kapasitesi aşıldı: ' + f(o.kw) + ' kW standart sistemimizdeki en büyük motor; bu motorun pompaları ' + Math.round(o.basma) + ' metreye basamıyor.';
  else if(o.neden === 'hidrofor') baslik = 'Sistem kapasitesi aşıldı: depodan bahçeye basma (' + nokta + ') standart yüzey pompası (hidrofor) sınıfını aşıyor; hidrofor teklife eklenmedi.';
  else baslik = 'Bu ihtiyaç (' + nokta + ') standart pompa kataloğumuzun dışında kalıyor; teklif ön tahmindir, pompa fiyatlanmadı.';
  if(o.oneri) oneri = ' Aynı günlük suyu çalışma süresini ' + o.oneri.saat + ' saate çıkararak alırsanız debi saatte ' + f(o.oneri.debi) + ' tona iner ve standart sistemle (' + o.oneri.model + ', ' + f(o.oneri.kw) + ' kW) karşılanır' + (o.gunes && o.oneri.saat > 9 ? '; bu süre yalnız güneşle sağlanamaz, hibrit (şebeke destekli) sistem gerekir' : '') + '.';
  else if(o.neden === 'hidrofor') oneri = ' Sulamayı daha çok zona bölmek ya da depo kotunu yükseltmek basma ihtiyacını düşürür.';
  else if(o.neden !== 'basma') oneri = ' Çalışma süresini 20 saate çıkarmak da yetmiyor; iki kuyu / iki pompa ya da kademeli depolu sistem gerekir.';
  else oneri = ' Bu derinlik için standart dışı, yüksek basınçlı pompa ve motor gerekir.';
  return {asildi:true, neden:o.neden, oneri:o.oneri || null, mesaj:baslik + oneri + ' ' + iletisim};
}
function senaryoKapasite(s){
  // K-28: katalog üstü hidrofor (yüzey pompası motoru > 75 kW) "null kW hidrofor" yazmaz, kapasite uyarısı verir (Ruflo denetimi 12.12.2026).
  if(s && !s.pumpOutsideCatalogue && s.booster && !s.booster.motorKw) return kapasiteUyarisi({neden:'hidrofor', debi:s.booster.Q, basma:s.booster.H});
  if(!s || !s.pumpOutsideCatalogue) return null;
  return kapasiteUyarisi({neden:s.motorKademeDisi ? 'motor' : 'katalog', kw:s.secPompGuc, debi:s.subDebi, basma:s.toplamManometrikM, oneri:s.kapasiteOneri, gunes:(S.sistemTercih||'solar') === 'solar'});
}
// Lateral (damla/yağmurlama kanadı) içi en çok basınç kaybı: damlatıcı çalışma basıncının ~%20'si (≈ 1–1,5 bar × 0,2), debi farkı ≤ ~%10 (K-27).
const LATERAL_MAKS_KAYIP_BAR = 0.3;
const MOTOR_KADEMELERI = [{kw:1.1,hp:1.5},{kw:1.5,hp:2},{kw:2.2,hp:3},{kw:3,hp:4},{kw:4,hp:5.5},{kw:5.5,hp:7.5},{kw:7.5,hp:10},{kw:9.2,hp:12.5},{kw:11,hp:15},{kw:13,hp:17.5},{kw:15,hp:20},{kw:18.5,hp:25},{kw:22,hp:30}];
const MONO_MAKS_KW = 2.2;
// Küçük trifaze motorlarda DC yükseltici (boost): INVT PP100-3R2-PV föyü (esol.cl): DC 70–600 V, başlama 80 V, en çok 12 A / 3200 W,
// 380 V sürücüye 570 V DC. Üretici önerisi 250 W panelle 0,75 kW 5, 1,5 kW 8, 2,2 kW 13 panel (1,25 / 2 / 3,25 kWp). Frecon PV150/PV500 ve
// Hober da 0,4–2,2 kW için boost seçeneği sunar (Alarko-Frecon broşürü, hobertek.com). 11.12.2026.
// Dış denetim 11.12.2026: INVT kılavuzu boost'u ≤ 2,2 kW sürücülerle destekler → yalnız sürücüsü ≤ 2,2 kW olan motorlar (≤ 1,5 kW).
// Panel etiket gücü toplamı ≤ 3200 W; sıcak saatte giriş gücü Vmp(sıcak) × 12 A ile sınırlı, tepe ihtiyacın %85'ini karşılamalı (K-13).
const BOOST_DC = {maxMotorKw:1.5, maxDriveKw:2.2, vdcMax:600, vStart:80, imax:12, pmaxW:3200, vBus:570,
  kaynak:'DC boost modülü (INVT PP100-3R2-PV föyü): giriş 70–600 V, başlama 80 V, en çok 12 A / 3200 W; 380 V sürücüye ~570 V DC'};
// Sürücü "bir üst kademe" hedefi: motorun bir sonraki standart kademesi (en büyük kademede %20 pay)
function surucuHedefKw(kW){ const n = MOTOR_KADEMELERI.find(m => m.kw > kW + 1e-9); return n ? n.kw : +(kW * 1.2).toFixed(2); }
/* ══ Ortak motor / sürücü / GES boyutlandırma (12.12.2026) ══════════════════════════════════════════════════
   "Mevcut pompaya elektrik kurulumu" (hesapElektrikTeklifi) ve "Sulama hesaplama aracı" (hesapSenaryo) aynı motor için
   aynı akımı, aynı sürücüyü ve aynı panel dizisini bu fonksiyonlardan alır (KURALLAR.md K-26). Önceden tam sistem eski
   ×2,2 boyutlandırma katsayısı ve η 0,88 akım tahmini kullanıyordu; aynı motorda farklı panel sayısı ve kontaktör çıkıyordu. */
function motorAkimTahmini(kW, phase, cosfiIn, Uin){
  const U = Uin > 0 ? Uin : (phase === 'mono' ? 230 : 400);
  const eta = subMotorEta(kW), cosfi = cosfiIn > 0.5 && cosfiIn <= 1 ? cosfiIn : 0.85, pinKw = kW / eta;
  const I = phase === 'mono' ? pinKw * 1000 / (U * cosfi) : pinKw * 1000 / (Math.sqrt(3) * U * cosfi);
  return {I, U, eta, cosfi, pinKw};
}
function surucuSec(kW, I, phase){
  const fmt = v => String(v).replace('.', ',');
  const checks = [];
  let invKW = 0, invReason = '';
  if(phase === 'tri'){
    // Güvenli taraf (burak, 11.12.2026): motor kademesinin bir üstü; akım şartı da aranır
    // Bir üst kademe = bir sonraki standart motor kademesini karşılayan en küçük sürücü (1,1 → 1,5; 3 → 4; 9,2 → 11; 13 → 15; 22 → 30 kW)
    const hedefKw = surucuHedefKw(kW);
    const bi = SOLAR_DRIVE_STEPS.findIndex(d => d.kw >= hedefKw);
    const from = bi < 0 ? SOLAR_DRIVE_STEPS.length - 1 : bi;
    const st = SOLAR_DRIVE_STEPS.slice(from).find(d => d.I >= I * 1.05) || SOLAR_DRIVE_STEPS[SOLAR_DRIVE_STEPS.length - 1];
    invKW = st.kw;
    invReason = 'Güvenli taraf: motor ' + fmt(kW) + ' kW için bir üst kademe sürücü seçildi. Dalgıç motorların etiket akımı aynı güçteki yüzey motorlarından yüksektir, uzun motor kablosu ve sıcak pano/güneş altında sürücü akım düşürmesi (derating) pay ister. Motor akımı ' + fmt(+I.toFixed(1)) + ' A, sürücü anma akımı ~' + fmt(st.I) + ' A (tipik değer, modele göre teyit).';
  } else {
    // Monofaze çıkışlı solar sürücüler piyasada en çok 4 kW (Solinved 4 kW monofaze, 11.12.2026); üstü seçilmez.
    { const MONO = SOLAR_DRIVE_STEPS.filter(d => d.kw >= 1.5 && d.kw <= 4); const hk = surucuHedefKw(kW); const m = MONO.find(d => d.kw >= hk); invKW = m ? m.kw : 4;
      if(kW > 2.2) checks.push('Monofaze motor ' + fmt(kW) + ' kW: monofaze çıkışlı sürücülerde bir üst kademe yok (en büyük 4 kW). Bu güçte trifaze motor önerilir.'); }
    invReason = 'Monofaze motor: sürücü çıkışı monofaze 220 V olmalı ve motor tipiyle (kondansatörlü) uyumu üreticiden doğrulanmalı.';
    checks.push('Monofaze motor ile sürücü uyumu doğrulanmadı; sürücü ürünü kesinleşmedi.');
  }
  return {invKW, invReason, checks};
}
const GES_KAYIPLARI = [
    {ad:'Panel sıcaklık kaybı', kayipPct:10.5, not:'Hücre ~55 °C (ortam ~30 °C), güç katsayısı −%0,35/°C × 30 °C'},
    {ad:'Kirlenme / toz', kayipPct:3, not:'Ayda bir temizlik varsayımı; tozlu bölgede artar'},
    {ad:'Panel uyumsuzluğu ve yaşlanma', kayipPct:2, not:'Seri panel farkları, ilk yıl ışık kaynaklı düşüş'},
    {ad:'DC kablo kaybı', kayipPct:1, not:'Tasarım sınırı (IEC 60364-7-712 ≤ %1); gerçek değer kablo detayında'},
    {ad:'Sürücü (MPPT + çevirici) kaybı', kayipPct:3, not:'Tipik sürücü verimi %97'},
    {ad:'Sürücü → motor AC kablo kaybı', kayipPct:1, not:'Tasarım payı; gerçek gerilim düşümü kablo detayında'}
];
const GES_PR = +GES_KAYIPLARI.reduce((a, k) => a * (1 - k.kayipPct / 100), 1).toFixed(4);
// o: {kW, pinKw, eta, phase, invKW, boost, target:'gunes'|'saat', hours, pW, gunlukKwh?}. gunlukKwh verilmezse 'saat' hedefi P1 × saat.
function gesBoyutlandir(o){
  const fmt = v => String(v).replace('.', ',');
  const checks = [], notes = [];
  const kW = o.kW, pinKw = o.pinKw, eta = o.eta, phase = o.phase, invKW = o.invKW, target = o.target, hours = o.hours, pW = o.pW;
  let boost = !!o.boost;
  const PSH = GP[S.ilSecim] || 5.2, KAYIPLAR = GES_KAYIPLARI, PR = GES_PR;
  const enerjiKwh = o.gunlukKwh > 0 ? o.gunlukKwh : pinKw * hours;
  // DC boost girişi en çok 3200 W. Günlük enerji hedefi bundan büyük panel istese de küçük motora büyük GES kurulmaz (K-13);
  // eksik kalan oran uyarı olarak yazılır (toplu denetim 12.12.2026: 1,5 kW pompa, 40 ton/gün yalnız güneşte ~%82).
  if(boost && target === 'saat' && enerjiKwh / (PSH * PR) * 1000 > BOOST_DC.pmaxW){
    const kap = Math.floor(BOOST_DC.pmaxW / pW) * pW / 1000 * PSH * PR;
    checks.push('DC boost girişi en çok ' + BOOST_DC.pmaxW + ' W: ortalama günde ~' + fmt(+kap.toFixed(1)) + ' kWh, günlük ihtiyacın (' + fmt(+enerjiKwh.toFixed(1)) + ' kWh) ~%' + Math.round(kap / enerjiKwh * 100) + '\'i. Küçük motora büyük GES kurulmaz (K-13); eksik su için çalışma süresini uzatın, depo kullanın ya da hibrit seçin.');
  }
  let toplamP = 0, totKwp = 0, strings = 0, ns = 0, sizing = null, dcCheck = null, sizing_gerilimBelirler = null;
  // Dizi gerilimi: en soğukta Voc ≤ sürücü azami DC; en sıcakta Vmp ≥ MPPT alt sınırı. Seri sayısı soğuk Voc sınırının izin verdiği en büyük değer.
  // Seçilen sürücünün föy verisi fiyat kaydında varsa (model, MPPT aralığı, azami DC, giriş akımı) o kullanılır.
  const mdl = (typeof SOURCED_PRICES !== 'undefined' && SOURCED_PRICES['solarSurucu' + String(invKW).replace('.', '_') + (phase === 'mono' ? 'mono' : '')]) || {};
  const dcw = Object.assign({}, DRIVE_DC[phase], mdl.dcMax ? {vdcMax:mdl.dcMax} : {}, mdl.mpptMin ? {mpptMin:mdl.mpptMin} : {},
    {mpptMax:mdl.mpptMax || null, idcModel:mdl.dcAmps || null, model:mdl.model || null},
    mdl.model ? {kaynak:'Frecon ' + mdl.model + ' (fiyat kaydındaki föy verisi): MPPT ' + mdl.mpptMin + '–' + mdl.mpptMax + ' V, azami DC ' + mdl.dcMax + ' V, giriş ' + mdl.dcAmps + ' A'} : {});
  const P = pvParams(pW), tmin = BOLGE_TMIN[S.ilSecim] != null ? BOLGE_TMIN[S.ilSecim] : -10;
  const vocCold = P.voc * (1 + P.bVoc / 100 * (tmin - 25)), vmpHot = P.vmp * (1 + P.gVmp / 100 * (70 - 25));
  // Küçük trifaze motor (≤ 2,2 kW): DC yükseltici (boost) girişli sürücü. Panel sayısı gerilimden değil güçten belirlenir (burak 11.12.2026: "1 kW motora 8,4 kWp olmaz").
  if(boost) Object.assign(dcw, {vdcMax:BOOST_DC.vdcMax, mpptMin:BOOST_DC.vStart, mpptMax:null, vFull:0, idcModel:BOOST_DC.imax, model:dcw.model ? dcw.model + ' + DC boost' : null, kaynak:BOOST_DC.kaynak});
  const nMax = Math.floor(dcw.vdcMax / vocCold), nMin = Math.ceil(dcw.mpptMin / vmpHot);
  ns = nMax >= nMin ? nMax : Math.max(1, nMax);
  if(nMax < nMin) checks.push('Bu panel ve sürücüyle sürücü DC aralığına uyan seri sayısı yok; panel/sürücü modeli değiştirilmeli.');
  dcCheck = {tmin, vocCold:+vocCold.toFixed(2), vmpHot:+vmpHot.toFixed(2), vdcMax:dcw.vdcMax, mpptMin:dcw.mpptMin, mpptMax:dcw.mpptMax, vFull:dcw.vFull, kaynak:dcw.kaynak, model:dcw.model, idcModel:dcw.idcModel, panel:P.ad};
  const kwpFull = pinKw / PR;                                    // Tepe güneşte (1000 W/m²) verim zinciri sonrası tam güce ulaşma
  const kwpTarget = target === 'saat' ? Math.max(kwpFull, enerjiKwh / (PSH * PR)) : kwpFull;
  const panelsTarget = kwpTarget * 1000 / pW;
  // Güneş hedefinde en yakın dizi sayısı; ama tepe güneşte pompa giriş gücünün %85'i karşılanmıyorsa bir dizi eklenir (12.12.2026: eşik %90, uyarı eşiğiyle aynı; 13 kW 600 W panelde %86 kalıyordu) (denetim 11.12.2026: 7,5 kW motora 8,4 kWp çıkıyordu, tepe gücün %72'si).
  let dcAkimSiniri = null;
  if(boost){
    // Tek dizi; adet = güç hedefi, tepe güneşte pompa giriş gücünün %85'i karşılanmalı ve boost giriş gücü (3200 W) aşılmamalı.
    // Sıcak saatte boost girişi Vmp(sıcak) × 12 A ile sınırlı (dış denetim #37); etiket gücü toplamı ≤ 3200 W (#4).
    const nCap = Math.floor(BOOST_DC.pmaxW / pW);
    const yeter = n => n * pW / 1000 * PR >= pinKw * 0.85 && n * vmpHot * BOOST_DC.imax * 0.97 / 1000 >= pinKw * 0.85;
    let n = Math.max(nMin, target === 'saat' ? Math.ceil(panelsTarget) : 1);
    while(n < nCap && !yeter(n)) n++;
    n = Math.min(n, nCap);
    ns = n; strings = 1;
    if(!yeter(n)) checks.push('DC boost sınırı: ' + n + ' panel (' + fmt(n * pW / 1000) + ' kWp, etiket ≤ ' + BOOST_DC.pmaxW + ' W) sıcak saatte en çok ~' + fmt(+(n * vmpHot * BOOST_DC.imax * 0.97 / 1000).toFixed(2)) + ' kW verir; pompa ' + fmt(pinKw) + ' kW ister. Tepe güneşte tam güce ulaşılmaz.');
  } else {
    strings = target === 'saat' ? Math.max(1, Math.ceil(panelsTarget / ns)) : Math.max(1, Math.round(panelsTarget / ns));
    if(target !== 'saat' && strings * ns * pW / 1000 * PR < pinKw * 0.9) strings = Math.ceil(panelsTarget / ns);
    // K-21 kaydı (12.12.2026, K-25 güvenli+ucuz): sürücünün föy DC giriş akımı biliniyorsa dizi eklemek bu akımı aşamaz.
    // Aşacaksa dizi eklenmez (sürücüyü büyütüp dizi eklemek ~100 bin TL; fiyat/performansta kötü), pompa öğlen tam devrin biraz altında çalışır.
    if(dcw.idcModel){
      const sMax = Math.max(1, Math.floor(dcw.idcModel / (1.25 * P.isc)));
      if(strings > sMax){ dcAkimSiniri = {istenen:strings, kalan:sMax, idc:dcw.idcModel}; strings = sMax; }
    }
  }
  toplamP = strings * ns;
  totKwp = +((toplamP * pW / 1000).toFixed(2));
  const minSeries = !boost && toplamP === ns && panelsTarget < ns;
  const reason = boost ? 'Belirleyici: güneş varken tam güce ulaşma hedefi (' + fmt(+kwpTarget.toFixed(2)) + ' kWp). Küçük motor için DC yükseltici (boost) girişli sürücü: dizi gerilimi ' + Math.round(ns * vmpHot) + '–' + Math.round(ns * PV_GENERIC.vmp) + ' V, boost ' + (phase === 'mono' ? '220 V motor için ~350' : '380 V motor için ~' + BOOST_DC.vBus) + ' V DC üretir; ' + ns + ' panel tek dizi.'
    : minSeries
    ? 'Belirleyici: sürücünün DC çalışma gerilimi için asgari seri panel sayısı (' + ns + ' seri × ' + PV_GENERIC.vmp + ' V ≈ ' + Math.round(ns * PV_GENERIC.vmp) + ' V).'
    : 'Belirleyici: ' + (target === 'saat' ? 'günde ' + hours + ' saat tam güç hedefi' : 'güneş varken tam güce ulaşma hedefi') + ' (' + fmt(+kwpTarget.toFixed(2)) + ' kWp), ' + ns + ' panellik dizilere ' + (target === 'saat' ? 'yukarı' : 'en yakın') + ' yuvarlandı: ' + strings + ' dizi.';
  // Küçük motor: dizi boyunu motor gücü değil sürücünün DC gerilim şartı belirler (380 V motor için ~540 V → ~13–14 panel).
  // Üretici kitleri de böyle: Frecon 1,5 kW 380 V kit 16 × 335 W = 5,36 kWp (MPPT 450–600 V); 2,2 kW 220 V kit 8 × 450 W = 3,6 kWp (MPPT 250–350 V). Kaynak: sustainable.co.za ürün sayfaları, 11.12.2026.
  if(minSeries && totKwp > kwpTarget * 1.5){
    const ns220 = Math.max(1, Math.floor(DRIVE_DC.mono.vdcMax / vocCold)), kwp220 = +(ns220 * pW / 1000).toFixed(2);
    checks.push('Panel sayısını motor gücü değil gerilim belirliyor: ' + (phase === 'mono' ? '220' : '380') + ' V motoru tam devirde sürmek için sürücü ~' + dcw.vFull + ' V DC ister; soğukta azami ' + dcw.vdcMax + ' V sınırına kadar en çok ' + ns + ' seri panel bağlanabiliyor (' + fmt(totKwp) + ' kWp). Daha kısa dizide pompa devri ve basma yüksekliği düşer. Pompanın tam güçte ihtiyacı yalnız ~' + fmt(+kwpTarget.toFixed(2)) + ' kWp. Fazla güç günde daha uzun tam güçte çalışma sağlar ama yatırımı büyütür.' +
      (phase === 'tri' ? ' Daha küçük sistem için: 3×220 V (veya monofaze 230 V) motor ve 220 V sınıfı sürücü ile ' + ns220 + ' panel (~' + fmt(kwp220) + ' kWp) yeterli olur; mevcut 380 V motorla bu mümkün değil.' : ''));
    sizing_gerilimBelirler = {kwpGerilim:totKwp, kwpIhtiyac:+kwpTarget.toFixed(2), alternatif220:phase === 'tri' ? {ns:ns220, kwp:kwp220} : null};
  }
  const supply = totKwp * PSH * PR;
  const peakKw = totKwp * PR;
  // DC giriş kontrolleri (dizi sayısı belli olduktan sonra)
  Object.assign(dcCheck, {ns, strings, vocStr:Math.round(ns * dcCheck.vocCold), vmpStcStr:Math.round(ns * PV_GENERIC.vmp), vmpHotStr:Math.round(ns * dcCheck.vmpHot),
    iscTot:+(strings * P.isc).toFixed(1), idcMax:dcCheck.idcModel || Math.round(DRIVE_DC[phase].idcPerKw * invKW * 10) / 10});
  dcCheck.mpptMaxOk = !dcCheck.mpptMax || dcCheck.vmpStcStr <= dcCheck.mpptMax;
  if(!dcCheck.mpptMaxOk) checks.push('Dizinin 25 °C çalışma gerilimi ' + dcCheck.vmpStcStr + ' V, sürücünün MPPT üst sınırının (' + dcCheck.mpptMax + ' V) üstünde: serin günlerde MPPT dışında çalışır; seri panel sayısını azaltmayı değerlendirin.');
  dcCheck.vocOk = dcCheck.vocStr <= dcCheck.vdcMax; dcCheck.mpptOk = dcCheck.vmpHotStr >= dcCheck.mpptMin; dcCheck.fullOk = dcCheck.vmpHotStr >= dcCheck.vFull;
  dcCheck.iOk = boost ? true : dcCheck.iscTot * 1.25 <= dcCheck.idcMax;
  if(boost){ dcCheck.fullOk = true; dcCheck.boost = true; notes.push('DC boost: panel akımı (Imp ' + fmt(P.imp) + ' A) boost girişinin ' + BOOST_DC.imax + ' A sınırına yakın; boost en parlak saatte akımı sınırlar, bu boyutlandırmada hesaba katıldı. Boost girişi en çok ' + BOOST_DC.pmaxW + ' W.'); }
  if(!dcCheck.vocOk) checks.push('Dizi soğukta açık devre gerilimi ' + dcCheck.vocStr + ' V, sürücünün azami DC girişini (' + dcCheck.vdcMax + ' V) aşıyor: seri panel sayısı azaltılmalı.');
  if(!dcCheck.fullOk) checks.push('En sıcak saatte dizi çalışma gerilimi ~' + dcCheck.vmpHotStr + ' V; ' + (phase === 'mono' ? '220' : '380') + ' V motoru tam gerilimde sürmek için ~' + dcCheck.vFull + ' V gerekir. Sürücü o saatlerde devri bir miktar düşürür (yaklaşık %' + Math.round((1 - dcCheck.vmpHotStr / dcCheck.vFull) * 100) + '). Seçilen sürücünün önerilen Vmp değeriyle karşılaştırın.');
  if(!dcCheck.iOk) checks.push('Dizilerin toplam kısa devre akımı ' + fmt(dcCheck.iscTot) + ' A × 1,25 = ' + fmt(+(dcCheck.iscTot * 1.25).toFixed(1)) + ' A, sürücünün DC giriş akımını (' + (dcCheck.idcModel ? '' : '~') + fmt(dcCheck.idcMax) + ' A' + (dcCheck.idcModel ? ', föy' : ', tipik') + ') aşıyor: daha büyük sürücü ya da daha az paralel dizi gerekir.');
  sizing = {pinKw:+pinKw.toFixed(2), target, hours, demandKwh:target === 'saat' ? +enerjiKwh.toFixed(2) : null, supplyKwh:+supply.toFixed(2),
    fullHours:+(supply / pinKw).toFixed(1), kwpTarget:+kwpTarget.toFixed(2), kwp:totKwp, panels:toplamP, pW, strings, ns, reason, PSH,
    kayiplar:KAYIPLAR, prPct:+(PR * 100).toFixed(1), motorVerimPct:+(eta * 100).toFixed(1), toplamVerimPct:+(PR * eta * 100).toFixed(1),
    peakKw:+peakKw.toFixed(2), peakPct:Math.round(peakKw / pinKw * 100), gerilimBelirler:sizing_gerilimBelirler, dcAkimSiniri};
  if(dcAkimSiniri && target === 'saat' && supply < enerjiKwh * 0.95) checks.push('Sürücünün DC giriş akımı (' + fmt(dcAkimSiniri.idc) + ' A, föy) en çok ' + dcAkimSiniri.kalan + ' dizi bağlanmasına izin veriyor: ortalama günde ~' + fmt(+supply.toFixed(1)) + ' kWh, günlük ihtiyacın (' + fmt(+enerjiKwh.toFixed(1)) + ' kWh) ~%' + Math.round(supply / enerjiKwh * 100) + '\'i. Eksik su için hibrit (şebeke destekli) sistem, depo ya da daha uzun sulama dönemi gerekir (K-21).');
  if(dcAkimSiniri && peakKw < pinKw * 0.9) notes.push('Tepe güneşte panelden gelen güç pompa giriş gücünün %' + Math.round(peakKw / pinKw * 100) + '\'i; ' + (dcAkimSiniri.istenen - dcAkimSiniri.kalan === 1 ? 'ikinci dizi' : 'ek diziler') + ' sürücünün DC giriş akımını (' + fmt(dcAkimSiniri.idc) + ' A, föy) aşacağı için eklenmedi. Pompa öğle saatlerinde tam devrin biraz altında çalışır; daha büyük sürücü ve ek dizi maliyeti bu farkı karşılamaz (K-21, K-25).');
  else if(peakKw < pinKw * (boost ? 0.85 : 0.9)) checks.push('Tepe güneşte panelden gelen güç (~' + fmt(+peakKw.toFixed(2)) + ' kW) pompa giriş gücünün %' + Math.round(peakKw / pinKw * 100) + '\'i: pompa en parlak saatte de tam devire çıkmaz. ' + (boost ? 'Bir panel' : 'Bir dizi') + ' daha eklemek tam güç sağlar.');
  notes.push('Pompa giriş gücü ' + fmt(sizing.pinKw) + ' kW. ' + (target === 'saat' ? 'Günlük enerji hedefi ' + fmt(sizing.demandKwh) + ' kWh (' + hours + ' saat tam güç).' : 'Günlük hedef yok: pompa güneş varken çalışır.') +
    ' Kurulu panel ' + toplamP + ' × ' + pW + ' W = ' + fmt(totKwp) + ' kWp. ' + reason +
    ' Tahmini GES üretimi ~' + fmt(sizing.supplyKwh) + ' kWh/gün (il ortalaması ' + fmt(PSH) + ' tepe güneş saati × verim zinciri %' + fmt(sizing.prPct) + '); bu ~' + fmt(sizing.fullHours) + ' saat tam güç eşdeğeridir, kesintisiz tam güç garantisi değildir.');
  checks.push(dcCheck.model ? 'Sürücü ' + dcCheck.model + ' föy verisiyle kontrol edildi; panel genel ' + pW + ' W verisiyle (Voc, Isc) hesaplandı, alınacak panelin föyüyle teyit edilmeli.'
    : 'Panel ve sürücü modeli seçilmedi: dizi gerilimi (' + ns + ' seri) ve giriş akımı genel verilerle ön boyutlandırıldı; seçilen ürünlerin verisiyle kontrol edilmeli.');
  return {toplamP, totKwp, strings, ns, sizing, dcCheck, checks, notes, PR, boost};
}

function hesapElektrikTeklifi(){
  const fmt = v => String(v).replace('.', ',');
  const kW = Number(S.elkMotorKw) || 0;                 // Etiketteki kW = mil çıkış gücü (P2) kabul edilir.
  const mode = S.kuyuMontaj || (S.pompaTakili === 'hayir' ? 'montaj' : S.mevcutKuyuKablosu === 'hayir' ? 'sokTak' : 'mevcut');
  const keepWell = mode === 'mevcut';
  const depth = keepWell ? 0 : (Number(S.elkPompaDer) || 0);
  const system = S.sistemTercih || 'sebeke';
  const hasGrid = system === 'sebeke' || system === 'hibrit';
  const isSolar = system === 'solar' || system === 'gunes' || system === 'hibrit';
  const phase = S.motorFaz === 'mono' ? 'mono' : 'tri';
  const missing = [];
  if(!(kW > 0)) missing.push('Motor gücü (kW, motor etiketinden)');
  // Yalnız standart motor kademeleri hesaplanır ve fiyatlanır (burak, 11.12.2026). Monofaze dalgıç motor en çok 2,2 kW.
  else if(!MOTOR_KADEMELERI.some(m => m.kw === kW)) missing.push('Motor gücü standart kademelerden biri olmalı (' + MOTOR_KADEMELERI.map(m => String(m.kw).replace('.', ',')).join(' / ') + ' kW)');
  else if(S.motorFaz === 'mono' && kW > MONO_MAKS_KW) missing.push('Monofaze motor en çok ' + String(MONO_MAKS_KW).replace('.', ',') + ' kW olabilir; bu güç için trifaze seçin');
  if(!keepWell && !(Number(S.elkPompaDer) > 0)) missing.push('Pompa askı derinliği (m)');
  // Koşullu alanlar: yalnız geçerli oldukları düzende okunur (ör. yalnız güneşte trafo mesafesi hesaba girmez).
  const trafoM = hasGrid ? (Number(S.trafoMesafe) || 0) : 0;
  if(hasGrid && !(trafoM > 0)) missing.push('Besleme noktası (trafo / şebeke) – pano mesafesi (m)');
  const notes = [], checks = [];
  if(missing.length) return {available:false, missing, notes};

  // ── 1) Motor: P2 (etiket) → P1 = P2/η (verim bir kez) → akım
  const U = Number(S.motorGerilim) > 0 ? Number(S.motorGerilim) : (phase === 'mono' ? 230 : 400);
  const etaIn = Number(S.motorVerim);
  const eta = etaIn > 30 && etaIn <= 100 ? etaIn / 100 : subMotorEta(kW);
  const cosfi = Number(S.motorCosfi) > 0.5 && Number(S.motorCosfi) <= 1 ? Number(S.motorCosfi) : 0.85;
  const pinKw = kW / eta;
  const labelA = Number(S.motorAkim) > 0 ? Number(S.motorAkim) : 0;
  const estA = phase === 'mono' ? pinKw * 1000 / (U * cosfi) : pinKw * 1000 / (Math.sqrt(3) * U * cosfi);
  const I = labelA || estA;
  const estimatedText = labelA ? '' : 'P1 = ' + fmt(kW) + ' / ' + fmt(+eta.toFixed(2)) + ' = ' + fmt(+pinKw.toFixed(2)) + ' kW, ' + U + ' V, cosφ ' + fmt(cosfi) + (Number(S.motorCosfi) > 0 ? ' (etiket)' : ' (tipik)');
  notes.push(labelA ? 'Motor akımı etiketten: ' + fmt(labelA) + ' A.' : 'Motor akımı tahmini ' + fmt(+estA.toFixed(1)) + ' A (' + estimatedText + '). Etiket akımı girilirse o kullanılır.');
  if(!labelA) checks.push('Motor etiket akımı sahada okunmalı (şu an tahmini ' + fmt(+estA.toFixed(1)) + ' A).');
  // K-34: etiket akımı güçle uyumsuzsa (tahminin yarısından az ya da 2 katından çok) yazım hatası olabilir; uyarı verilir.
  else if(labelA < estA * 0.5 || labelA > estA * 2) checks.push('Girilen etiket akımı ' + fmt(labelA) + ' A, ' + fmt(kW) + ' kW ' + (phase === 'mono' ? 'monofaze' : 'trifaze') + ' motor için beklenenden (~' + fmt(+estA.toFixed(1)) + ' A) çok farklı. Etiketi kontrol edin; pano ve sürücü bu akıma göre seçildi.');

  // ── 2) Sürücü: anma çıkış akımı ≥ motor akımı × 1,05 ve anma gücü ≥ motor gücü
  let invKW = 0, invReason = '';
  if(isSolar){ const sd = surucuSec(kW, I, phase); invKW = sd.invKW; invReason = sd.invReason; sd.checks.forEach(c => checks.push(c)); }
  // K-13 (Ruflo denetimi 12.12.2026): boost kararı motor gücüne bağlıdır. Etiket akımı sürücüyü 4 kW'a büyütse de modülden geçen güç
  // motorun çektiği güçtür (1,5 kW motor ≈ 2 kW < 3,2 kW); eskiden boost kapanıp 1,1 kW motora 7,7 kWp GES çıkıyordu.
  let boost = isSolar && kW <= BOOST_DC.maxMotorKw;
  if(boost && invKW > BOOST_DC.maxDriveKw) notes.push('Etiket akımı nedeniyle sürücü ' + fmt(invKW) + ' kW seçildi; DC boost modülü motor gücüne (' + fmt(kW) + ' kW) göre kullanılır, sürücü motorun çektiği güçten fazlasını çekmez.');   // trifaze 380 V ve monofaze 220 V sürücüler (PP100: 570 / 350 V DC çıkış)
  // ── 3) GES: giriş gücü, günlük enerji hedefi ve kurulu DC güç ayrı ayrı
  // Verim zinciri (11.12.2026, burak: "toplam verimi güneşin verimini hesaba katarak düşün"). Her kayıp bir kez uygulanır.
  // Motor verimi pinKw = P2 / η içinde; pompa hidrolik verimi elektrik boyutuna girmez. Eski sabit PR %85 sıcaklık + kirlenme +
  // kablo + sürücü kayıplarını kabaca kapsıyordu; uyumsuzluk/yaşlanma ve sürücü → motor kablo kaybı ayrıca yoktu.
  const PSH = GP[S.ilSecim] || 5.2;
  const pW = (typeof S.panelGuc === 'number' && S.panelGuc >= 100 && S.panelGuc <= 800) ? S.panelGuc : 550;
  // K-18 (11.12.2026 denetim): hibritte eksik kalan enerjiyi şebeke verir; GES yalnız güneşle aynı boyutta (güneş varken tam güç). 'saat' hedefi hibritte sürücüyü 3 kat aşırı yüklüyordu.
  const target = S.sistemTercih !== 'hibrit' && S.gunesHedef === 'saat' ? 'saat' : 'gunes';
  // K-34 (Ruflo denetimi 12.12.2026): günlük çalışma süresi 1–20 saat; dışı hesaplanmaz (eskiden -4 saat → negatif enerji yazıyordu).
  const hours = Number(S.calismaSure) || 8;
  if(isSolar && target === 'saat' && !(hours >= 1 && hours <= 20)) return {available:false, missing:['Günde kaç saat çalışacak: 1 ile 20 saat arasında olmalı'], notes:[]};
  const PR = GES_PR;
  let toplamP = 0, totKwp = 0, strings = 0, ns = 0, sizing = null, dcCheck = null;
  if(isSolar){
    const g = gesBoyutlandir({kW, pinKw, eta, phase, invKW, boost, target, hours, pW});
    ({toplamP, totKwp, strings, ns, sizing, dcCheck} = g);
    g.checks.forEach(c => checks.push(c)); g.notes.forEach(n => notes.push(n));
  }

  // ── 4) Güzergâhlar: her mesafe ayrı
  const panoMesafe = Number(S.panelWellDistance) > 0 ? Number(S.panelWellDistance) : 25;   // sürücü/pano → kuyu başı
  if(!(Number(S.panelWellDistance) > 0)) notes.push('Pano/sürücü – kuyu başı mesafesi girilmedi; 25 m kabul edildi.');
  const dcRunM = isSolar ? (Number(S.dcMesafe) > 0 ? Number(S.dcMesafe) : 15) : 0;          // panel dizisi → sürücü, tek yön
  if(isSolar && !(Number(S.dcMesafe) > 0)) notes.push('Panel dizisi – sürücü mesafesi girilmedi; 15 m (tek yön) kabul edildi.');
  const wellEach = keepWell ? 0 : Math.round((depth + 4) * 1.05 * 10) / 10;
  let motorCableTotalM = keepWell ? null : panoMesafe + 8 + wellEach;
  // Mevcut dalgıç kablo: biliniyorsa gerilim düşümü kontrolü, bilinmiyorsa açık kontrol. Değişmiş gibi hesaplanmaz.
  let existingDropPct = 0;
  if(keepWell){
    const sec = Number(S.mevcutKabloKesit) || 0, tot = Number(S.motorKabloToplamM) || 0;
    if(tot > 0) motorCableTotalM = tot;
    if(sec > 0 && tot > 0){
      const wellPart = Math.max(0, tot - panoMesafe - 8);
      existingDropPct = +voltageDropPct(I, wellPart, sec, 'Cu', phase).toFixed(2);
      notes.push('Mevcut dalgıç kablo ' + (Number(S.mevcutKabloDamar) || 4) + '×' + fmt(sec) + ' mm², kuyu içi ~' + Math.round(wellPart) + ' m: gerilim düşümü %' + fmt(existingDropPct) + '.');
      if(existingDropPct > 3) checks.push('Mevcut dalgıç kablo kesiti bu akım ve boy için yetersiz (%' + fmt(existingDropPct) + ' > %3). Kablo değişimi pompa çekmeyi gerektirir; ayrı iş olarak değerlendirin.');
    } else {
      checks.push('Mevcut dalgıç kablonun kesiti ve sürücü → motor toplam boyu bilinmiyor: gerilim düşümü ve motor kablosu uygunluğu sahada doğrulanacak.');
    }
  }

  const s = {electricOnly:true, tipi:'elektrik', label:'Yalnız elektrik', nKuyu:1, secPompGuc:kW, pompaDer:depth, sSure:target === 'saat' || !isSolar ? hours : (sizing ? sizing.fullHours : hours),
    toplamP, totKwp, pW, invKW, invReason, strings, ns, dcRunM, dcCheck, dcCable:isSolar ? dcCableSelect(ns, strings, dcRunM, pW) : null, solarSizingFactor:null, solarPerfFactor:PR, optimalEgim:null,
    solarSizingText:sizing ? sizing.reason : '',
    kWGer:pinKw,
    // Enerji ihtiyacı: şebekede eski kabul (P1 × saat × 0,85 yük); güneşte hedef saat × P1 ya da "güneş oldukça" = GES üretimi.
    dailyKwh: !isSolar ? +(pinKw * hours * 0.85).toFixed(3) : target === 'saat' ? +(pinKw * hours).toFixed(3) : (system === 'hibrit' ? +(pinKw * hours * 0.85).toFixed(3) : sizing.supplyKwh),
    booster:null};
  const items = [], warnings = [];
  // Mevcut dalgıç kablonun düşümü bilinmiyorsa yeni yüzey kablosu %3 bütçenin yarısıyla boyutlanır (kuyu içine pay kalır).
  const wellUnknown = keepWell && !(Number(S.mevcutKabloKesit) > 0 && Number(S.motorKabloToplamM) > 0);
  const budget = wellUnknown ? 1.5 : Math.max(0.5, 3 - existingDropPct);
  if(wellUnknown) notes.push('Mevcut kuyu içi kablo bilinmediği için yeni pano/sürücü → kuyu başı kablosu %1,5 düşüm sınırıyla seçildi; kuyu içine %1,5 pay bırakıldı.');
  const elec = addElectricalBom(items, s, {
    wellEachM:wellEach, surfaceEachM:panoMesafe + 8, sahaToplamM:Math.max(18, panoMesafe + 8), panoMesafe,
    trafoInputM:trafoM, effectiveTrafoM:hasGrid ? trafoM : 0, hasGridLine:hasGrid, isSolar, isHibrit:system === 'hibrit',
    motorOpts:{nominalA:I, estimatedText, cosfi, phase},
    wellCableExisting:keepWell, skipWellRow:keepWell, dcRunM, motorCableTotalM, warnings, budgetPct:budget, existingWellPct:existingDropPct
  });
  // SL-02 (28.12.2026): kuyu içi düşüm bilinmeden kalkış çökmesi, dolayısıyla yol vericinin gerekip gerekmediği söylenemez.
  if(hasGrid && wellUnknown) checks.push('Yol verme şekli: kuyu içi kablo bilinmediği için kalkıştaki gerilim çökmesi doğrulanamadı. Yumuşak yol verici gerekirse seçilen fiyat kademesinden bağımsız olarak teklife eklenir.');
  if(isSolar && motorCableTotalM == null) checks.push('dV/dt filtresi: gerekliliği doğrulanacak (sürücü → motor kablo boyu bilinmiyor; sürücü kılavuzundaki azami boyla karşılaştırılmalı).');
  if(isSolar) checks.push('Sürücünün IP sınıfı: IP20 ise havalandırmalı pano kutusu gerekir (modele göre).');
  if(mode === 'sokTak'){
    addBomItem(items, 'Pompa ve kuyu ekipmanları', 'Dalgıç kablo ek seti (reçineli)', 1, 'set', 'Motor kablosu ile yeni kuyu içi kablonun su geçirmez eki.', {priceKey:'kabloEkSeti'});
  } else if(mode === 'montaj'){
    addBomItem(items, 'Pompa ve kuyu ekipmanları', 'Dalgıç kablo ek seti (reçineli)', 1, 'set', 'Motor kablosu ile kuyu içi kablonun su geçirmez eki.', {priceKey:'kabloEkSeti'});
    addBomItem(items, 'Pompa ve kuyu ekipmanları', 'Kuyu başı kapağı + paslanmaz askı halatı', 1, 'set', 'Pompa kuyuya indirilecek.', {priceKey:'kuyuBasiSet'});
  }
  const bom = {items, warnings, assumptions:notes.slice()};
  // 12.12.2026 (burak): üç fiyat kademesi (Ekonomik / Kaliteli / Uzun ömür paketi). Aynı malzeme listesi her kademede
  // ayrı fiyatlanır; ekrandaki ayrıntı S.fiyatKademe'deki kademedir.
  const maliyetHesapla = () => {
    const cost = buildInvestmentModel(bom, Object.assign({}, s, {pompaDer:keepWell ? 0 : depth}));
    // Pompa işi yalnız kullanıcının kapsama aldığı kadar: mevcutta bağlantı + test; çek-indir ve indirme ayrıca. Vinç kapsam dışı.
    const set = cost.laborSettings;
    const hook = mode === 'sokTak'
      ? {h:2 * (4 + 0.08 * depth), name:'İşçilik · Pompayı çıkarma ve yeniden indirme (vinç hariç)'}
      : mode === 'mevcut'
      ? {h:2, name:'İşçilik · Motorun sürücüye ve panoya bağlantısı, dönüş yönü ve akım kontrolü'}
      : {h:4 + 0.08 * depth, name:'İşçilik · Pompanın kuyuya indirilmesi (kolon borusu ve askı, vinç hariç)'};
    const hours2 = Math.round(hook.h * 10) / 10;
    const extra = money(hours2 * set.crewRateTl);
    const insertAt = cost.rows.findIndex(r => r.section === 'electric' && r.labor);
    cost.rows.splice(insertAt < 0 ? cost.rows.length : insertAt, 0, {section:'electric', name:hook.name, quantity:hours2, unit:'ekip-saat', unitPrice:set.crewRateTl, total:extra, labor:true, source:'Ekip-saat normu × ekip saat maliyeti'});
    const g = cost.rows.find(r => r.section === 'electric' && /^Genel gider/.test(r.name));
    const k = cost.rows.find(r => r.section === 'electric' && /^Kâr/.test(r.name));
    const laborCost = money(cost.breakdown.electric.laborCost + extra);
    const overhead = money(laborCost * set.overheadPct / 100);
    const laborSale = applyProfit(laborCost + overhead, set.profitPct, set.profitMode);
    g.total = g.unitPrice = overhead;
    k.total = k.unitPrice = money(laborSale - laborCost - overhead);
    cost.electric = money(cost.breakdown.electric.materials + laborSale);
    cost.breakdown.electric = Object.assign({}, cost.breakdown.electric, {laborCost, overhead, profit:k.total, laborSale});
    cost.laborCost = money(cost.laborCost + extra);
    cost.totalInvestment = money(cost.electric + cost.water);
    cost.totalInvestmentText = tutarTl(cost.totalInvestment) + (cost.partial ? ' (kısmi toplam)' : '');
    cost.firstSeason = money(cost.totalInvestment + cost.seasonCost);
    cost.openChecks = checks.slice();
    // Enerji hesabının kabulleri ekranda gösterilir: şebeke ve hibritte %85 ortalama yüklenme, güneşte saat hedefinde tam yük.
    if(hasGrid || target === 'saat') cost.enerjiDayanak = 'Motor etiketi ' + fmt(kW) + ' kW ÷ verim ' + fmt(+eta.toFixed(2)) + ' × günde ' + fmt(hours) + ' saat' + (isSolar && target === 'saat' ? '' : ' × %85 ortalama yüklenme');
    cost.solarOnly = isSolar && !hasGrid;
    // Bu sistemde gerçekten bulunan isteğe bağlı ekler (kademe kartının onay kutuları yalnız bunları gösterir).
    cost.paketSecenekleri = bom.items.filter(it => it.paket).map(it => ({id:it.paket, ad:it.material})).filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
    return cost;
  };
  const aktifKademe = fiyatKademesi();
  const kademeler = FIYAT_KADEME_SIRASI.map(id => { S.fiyatKademe = id; const c = maliyetHesapla();
    return {id, ad:FIYAT_KADEMELERI[id].ad, mensei:FIYAT_KADEMELERI[id].menseiMetni, toplam:c.totalInvestment, metin:c.totalInvestmentText, kismi:!!c.partial,
      fiyatiEksik:c.unpricedCore || [], markaUyumsuz:c.rows.filter(x => x.kademeUyumsuz).map(x => x.name), paketKalemleri:c.rows.filter(x => x.paket).map(x => x.name),
      markalar:Array.from(new Set(c.rows.filter(x => !x.labor && x.marka).map(x => String(x.marka)))).sort((a, b) => a.localeCompare(b, 'tr'))}; });
  S.fiyatKademe = aktifKademe;
  const cost = maliyetHesapla();
  cost.kademeler = kademeler; cost.kademe = aktifKademe;
  const r = {available:true, scenario:s, bom, cost, notes:notes.concat(warnings), checks, sizing, circuit:elec.pumpCircuit, feeder:elec.feeder, missing:[],
    inputsUsed:{motorKw:kW, faz:phase, gerilimV:U, verim:+eta.toFixed(3), cosfi, akimA:+I.toFixed(2), akimKaynak:labelA ? 'etiket' : 'tahmini', kuyu:mode,
      askiDerinligiM:keepWell ? null : depth, trafoPanoM:hasGrid ? trafoM : null, panoKuyuM:panoMesafe, dcDiziSurucuM:isSolar ? dcRunM : null, motorKabloToplamM:motorCableTotalM, gunesHedef:isSolar ? target : null}};
  r.panelSahasi = isSolar ? panelSahasiBilgisi(s) : null;
  r.gerilimDusumu = toplamGerilimDusumu(r);
  r.kabloDetayi = kabloDetayi(r);
  return r;
}

/* ══ PANEL SAHASI BİLGİSİ (11.12.2026, burak) ═══════════════════════════════════════════════════════════════
   GES içeren her senaryoda hesap sonucunun altında gösterilecek veri. Görsel/HTML burada üretilmez.
   Girdi: senaryo (toplamP, pW, strings?, optimalEgim?) ve S.panelYer ('yer'|'cati'), S.ilSecim.
   Varsayımlar (genel 144 hücreli panel 2,28 × 1,13 m; model seçilince boyutu kendi verisiyle değişir):
   - Panel dikey (portre) yerleşir, sıra başına en fazla 2 panel yüksekliği yok: tek sıra portre, sıralar arası gölge mesafesi
     kış gündönümü öğle güneş yüksekliğine göre (enlem ~38° → güneş yüksekliği ~28,5°): d = H_dik / tan(28,5°).
   - Alan = sıra sayısı × (sıra izdüşümü + gölge aralığı) × sıra boyu.
   12.12.2026 (burak): masa 2 panel yüksekliğinde (dikey, alt-üst: 14 panel = 7 + 7). Çevre bakım yolu ve elzem olmayan boşluk yok;
   sıralar arası mesafe yalnız birden çok masa sırası varsa ve gölge için gerekli olduğu kadar. */
const MASA_PANEL_YUKSEKLIK = 2, MASA_AZAMI_SUTUN = 20;
const PANEL_GENERIC_DIM = {boyM:2.28, enM:1.13};
function panelSahasiBilgisi(sc){
  if(!sc || !(sc.toplamP > 0)) return null;
  const n = sc.toplamP;
  const egim = sc.optimalEgim || 30;
  // Sıra arası (11.12.2026): kış gündönümünde 10:00–14:00 arası önündeki sıranın gölgesi düşmesin (yalnız öğle değil).
  const enlem = {orta:39, ic:39, karadeniz:41, marmara:40.5, ege:38.5, akdeniz:37, gdo:37.5}[S.ilSecim] || 39;
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, dekl = -23.45, saatAcisi = 30;   // 10:00 / 14:00 = ±30°
  const sinEl = Math.sin(rad(enlem)) * Math.sin(rad(dekl)) + Math.cos(rad(enlem)) * Math.cos(rad(dekl)) * Math.cos(rad(saatAcisi));
  const gunesYuk = deg(Math.asin(sinEl));
  const cosAz = (sinEl * Math.sin(rad(enlem)) - Math.sin(rad(dekl))) / (Math.cos(rad(gunesYuk)) * Math.cos(rad(enlem)));   // güneyden sapma
  const azimut = deg(Math.acos(Math.min(1, Math.max(-1, cosAz))));
  const dimBoy = PANEL_GENERIC_DIM.boyM, dimEn = PANEL_GENERIC_DIM.enM;
  const masaBoy = MASA_PANEL_YUKSEKLIK * dimBoy + 0.02;      // alt-üst iki panel + 2 cm kelepçe payı
  const izdusum = masaBoy * Math.cos(rad(egim));              // masa derinliği (m)
  const yukseklik = masaBoy * Math.sin(rad(egim));             // ön ayağa göre arka kenar yüksekliği (m)
  const golge = yukseklik * Math.cos(rad(azimut)) / Math.tan(rad(gunesYuk));   // sıralar arası boşluk (m), güney yönündeki gölge boyu
  const ns = sc.ns || (sc.strings ? Math.round(n / sc.strings) : n);
  const tek = n < 2 * MASA_PANEL_YUKSEKLIK;                     // 1–3 panel: tek kat
  const kat = tek ? 1 : MASA_PANEL_YUKSEKLIK;
  const sutunToplam = Math.ceil(n / kat);
  const sira = Math.ceil(sutunToplam / MASA_AZAMI_SUTUN);       // masa sırası (gölge mesafesi yalnız 2+ sırada)
  const sutun = Math.ceil(sutunToplam / sira);
  const sirada = sutun * kat;                                   // bir masa sırasındaki panel
  const derinlik = tek ? dimBoy * Math.cos(rad(egim)) : izdusum;
  const enM = +(sutun * (dimEn + 0.02)).toFixed(1);             // panel arası 2 cm kelepçe payı; çevre yolu yok
  const boyM = +(sira * derinlik + (sira - 1) * golge).toFixed(1);
  const yer = S.panelYer === 'cati' ? 'cati' : 'yer';
  return {
    panelAdet:n, panelW:sc.pW, kurulumKwp:+(n * sc.pW / 1000).toFixed(2), diziSayisi:sc.strings || null, seriPanel:ns || null,
    panelOlcusuM:{boy:dimBoy, en:dimEn, not:'Genel 144 hücreli panel ölçüsü; model seçilince değişir.'},
    panelAlaniM2:+(n * dimBoy * dimEn).toFixed(1),
    yerlesim:{sira, siradakiPanel:sirada, masa:kat + ' kat × ' + sutun + ' sütun (alt-üst ' + kat + ' panel)', katSayisi:kat, sutunSayisi:sutun, yon:'Güney (±15°)', egimDerece:egim, siraDerinligiM:+derinlik.toFixed(2), arkaKenarYuksekligiM:+(yukseklik + 0.5).toFixed(2), siraAraligiM:sira > 1 ? +golge.toFixed(2) : null,
      siraAraligiDayanak:'Kış gündönümü (21 Aralık) 10:00–14:00 arası gölgesiz: enlem ' + enlem + '°, güneş yüksekliği ' + gunesYuk.toFixed(1).replace('.', ',') + '°, güneyden sapma ' + azimut.toFixed(0) + '°; panel ' + String(dimBoy).replace('.', ',') + ' m, eğim ' + egim + '° → arka kenar ' + yukseklik.toFixed(2).replace('.', ',') + ' m yükselir; boşluk = ' + yukseklik.toFixed(2).replace('.', ',') + ' × cos ' + azimut.toFixed(0) + '° ÷ tan ' + gunesYuk.toFixed(1).replace('.', ',') + '° = ' + golge.toFixed(2).replace('.', ',') + ' m' + (sira > 1 ? '' : ' (tek sıra: gerekmez)')},
    sahaM:{en:enM, boy:boyM}, sahaAlaniM2:+(enM * boyM).toFixed(0),
    yerOnerisi:[
      'Güneye bakan, gün boyu gölgesiz alan (ağaç, bina, direk gölgesi 09:00–15:00 arasında düşmemeli).',
      'Sürücüye yakın: dizi → sürücü DC hattı kısa tutulur' + (sc.dcRunM ? ' (girilen ' + sc.dcRunM + ' m)' : '') + '; sürücü kuyu başına yakın, gölgede ve yağmurdan korunaklı.',
      'Sel/su birikintisi olmayan, hayvan ve makine geçişinden korunmuş zemin; çevre çiti önerilir.',
      yer === 'cati' ? 'Çatı/yapı üstü: taşıma kapasitesi ve rüzgâr yükü statik olarak kontrol edilmeli.' : 'Arazi: ön ayak yerden en az 0,5 m yüksek (toz, ot, kar).'
    ],
    gerecler:[
      {ad:'Panel taşıyıcı konstrüksiyon', aciklama:yer === 'cati' ? 'Çatı tipi ray + kanca/kelepçe sistemi' : 'Sıcak daldırma galvaniz çelik profil, sabit ' + egim + '° eğim', miktar:+(n * sc.pW / 1000).toFixed(2), birim:'kWp'},
      {ad:yer === 'cati' ? 'Çatı bağlantı elemanı' : 'Ayak / çakma kazık', aciklama:yer === 'cati' ? 'Çatı kaplamasına uygun kanca' : 'Zemine göre çakma kazık veya beton blok (temel kazısı hariç)', miktar:(Math.ceil(sutun / 2) + 1) * sira * 2, birim:'adet', tahmini:true},
      {ad:'Panel kelepçesi (orta + uç)', aciklama:'Alüminyum, panel çerçeve kalınlığına uygun', miktar:sira * kat * (2 * (sutun - 1) + 4), birim:'adet'},
      {ad:'Solar DC kablo ve MC4 konnektör', aciklama:'Teklifte ayrı satır', miktar:null, birim:''},
      {ad:'Konstrüksiyon topraklaması', aciklama:'Her sıra konstrüksiyonu 16 mm² Cu ile ana topraklamaya; panel çerçeveleri eşpotansiyel', miktar:sira, birim:'bağlantı'}
    ],
    not:'Ön boyutlandırma: panel ölçüsü genel, gölge aralığı kış gündönümü öğle güneşine göre. Sahada ölçü ve gölge kontrolüyle kesinleşir.'
  };
}

/* ══ KABLO DETAYI (11.12.2026, burak) ═══════════════════════════════════════════════════════════════════════
   Her hat için akım taşıma (Iz, düzeltmeli) ve gerilim düşümü; sınırlarla karşılaştırma. Görsel burada üretilmez.
   Sınırlar: AC — Elektrik İç Tesisleri Yönetmeliği, motor devreleri besleme noktasından motora toplam %5; bu uygulamada
   pompa devresine %3 bütçe ayrılır. DC (GES) — IEC 60364-7-712 / TS HD 60364-7-712 uygulaması: dizi kablosu düşümü ≤ %1 hedef,
   en fazla %3; dizi kablosu akımı ≥ 1,25 × Isc (IEC 62548). Iz: IEC 60364-5-52 (NYY/NAYY toprakta, H07RN-F), EN 50618 Ek A (H1Z2Z2-K, havada 60 °C).
   GES DC kablosu en az 6 mm² esnek solar kablo H1Z2Z2-K (burak kuralı). */
const H1Z2Z2K_IZ = {6:70, 10:98, 16:132, 25:176};
/* Dizi içi DC kablo (11.12.2026): paneller arası seri bağlantı panelin kendi MC4'lü uçlarıyla yapılır; dizinin iki ucu sıranın
   iki ayrı başında kalır, bu yüzden bir kutup için sıra boyu kadar dönüş iletkeni gerekir (+2 m bağlantı payı).
   Paralel bağlantı: her dizi ayrı hatla sürücüdeki DC sigorta/ayırıcı kutusunda paralellenir (ana hat dizi başına sayılır). */
const PANEL_GENISLIK_M = 1.15;
// 12.12.2026: masa alt-üst 2 panel; dizi altta gidip üstte döner (U), iki ucu aynı başta kalır: dönüş iletkeni ~1 panel eni + 2 m pay.
function dcDiziIciM(ns){ return ns >= 2 * MASA_PANEL_YUKSEKLIK ? Math.round((PANEL_GENISLIK_M + 2) * 10) / 10 : Math.round((ns * PANEL_GENISLIK_M + 2) * 10) / 10; }
function dcCableSelect(ns, strings, runM, pW){
  const imp = PV_GENERIC.imp * pW / PV_GENERIC.pmax, isc = PV_GENERIC.isc * pW / PV_GENERIC.pmax, design = 1.25 * isc;
  const vstr = ns * PV_GENERIC.vmp;
  const drop = sec => 2 * runM * imp * CABLE_RHO.Cu / sec / vstr * 100;
  const sec = [6, 10, 16, 25].find(a => drop(a) <= 2 && H1Z2Z2K_IZ[a] >= design) || 25;   // DC gerilim düşümü ≤ %2 (IEC 62548 uygulamasında %1–3; boost girişli kısa dizide 125 V için 6 mm² yeterli, K-08)
  return {section:sec, imp:+imp.toFixed(2), isc:+isc.toFixed(2), designA:+design.toFixed(2), iz:H1Z2Z2K_IZ[sec], dropPct:+drop(sec).toFixed(2), vString:Math.round(vstr)};
}
/* DC koruma seçimi (IEC 60364-7-712, IEC 62548): gerilim sınıfı ≥ dizinin soğuk Voc'u ve ≥ 1,2 × STC Voc;
   ayırıcı akımı ≥ 1,25 × Isc × dizi; dizi sigortası yalnız 3+ paralel dizide (Np−1)·Isc > panel azami seri sigortası olunca;
   sigorta akımı 1,5·Isc ≤ In ≤ min(2,4·Isc, panel azami seri sigortası), gPV. Fiyat yalnız o sınıftaki ürünün kaynaklı fiyatından. */
const DC_URUNLER = {
  kesici:[{v:1000, a:40, key:'dcKesici1000_40', ad:'Pantec 2P DC devre kesici 1000 V 40 A'}, {v:1000, a:80, key:'dcKesici1000_80', ad:'Solinved 2P DC şalter 1000 V 80 A'}],
  parafudr:[{v:1000, key:'dcParafudr1000', ad:'EUROWEST EP-C40 DC 3P 1000V (PV Tip 2, 3 kutup Y bağlantı, 1000 V DC, Imax 40 kA)'}],
  sigorta:[{v:1000, a:16, key:'dcSigorta1000_16', ad:'Mexxsun 1000 V 16 A DC sigorta + yuva'}, {v:1000, a:25, key:'dcSigorta1000_25', ad:'Schurter 0090.0025 gPV 10×38 1000 V 25 A + 25 A 1000 V yuva'}, {v:1000, a:32, key:'dcSigorta1000_32', ad:'Mexxsun 1000 V 32 A DC sigorta + yuva'}]
};
function dcKorumaSec(dc){
  if(!dc) return null;
  const P = PV_GENERIC, np = dc.strings || 1;
  const vReq = Math.max(dc.vocStr, Math.round(1.2 * P.voc * dc.ns));
  const sinif = [600, 1000, 1500].find(v => v >= vReq) || 1500;
  const iReq = +(1.25 * P.isc * np).toFixed(1);
  const kalemler = [];
  let kes = DC_URUNLER.kesici.find(u => u.v >= vReq && u.a >= iReq), kesAdet = 1, grup = '';
  // Tek ayırıcı yetmezse (ör. 18,5–22 kW'ta 6+ dizi, > 80 A) diziler gruplanır, her gruba bir ayırıcı (K-28, güvenli ve ucuz):
  // grup akımı = 1,25 × Isc × gruptaki dizi ≤ ayırıcı akımı. Daha büyük tek DC şalterin kaynaklı fiyatı yok.
  if(!kes){
    const enBuyuk = DC_URUNLER.kesici.filter(u => u.v >= vReq).sort((x, y) => y.a - x.a)[0];
    const grupDizi = enBuyuk ? Math.floor(enBuyuk.a / (1.25 * P.isc)) : 0;
    if(grupDizi >= 1){ kes = enBuyuk; kesAdet = Math.ceil(np / grupDizi); grup = kesAdet + ' grup (grup başına en çok ' + grupDizi + ' dizi) · '; }
  }
  kalemler.push({tip:'kesici', ad:'DC ayırıcı / devre kesici (2 kutup)', adet:kesAdet, key:kes ? kes.key : 'dcKesiciOzel',
    spec:(kes ? kes.ad + ' · ' : '') + grup + 'İstenen: ≥ ' + sinif + ' V DC (dizi soğuk Voc ' + dc.vocStr + ' V), ≥ ' + iReq + ' A (1,25 × Isc × ' + np + ' dizi), yük altında açılabilir'});
  const spd = DC_URUNLER.parafudr.find(u => u.v >= dc.vocStr);
  kalemler.push({tip:'parafudr', ad:'DC parafudr (PV, Tip 2)', adet:1, key:spd ? spd.key : 'dcParafudrOzel',
    spec:(spd ? spd.ad + ' · ' : '') + 'İstenen: Ucpv ≥ ' + dc.vocStr + ' V (dizi soğuk Voc), In ≥ 5 kA, Y bağlantılı PV parafudr (EN 50539-11 / IEC 61643-31)'});
  const sigortaGerekli = np >= 3 && (np - 1) * P.isc > P.maxFuse;
  let sig = null;
  if(sigortaGerekli){
    const lo = 1.5 * P.isc, hi = Math.min(2.4 * P.isc, P.maxFuse);
    const a = [10, 12, 15, 16, 20, 25, 32].find(x => x >= lo && x <= hi);
    sig = a ? DC_URUNLER.sigorta.find(u => u.a === a && u.v >= vReq) : null;
    kalemler.push({tip:'sigorta', ad:'DC dizi sigortası gPV + yuva', adet:np * 2, key:sig ? sig.key : 'dcSigorta1000_' + (a || 'ozel'),
      spec:(sig ? sig.ad + ' · ' : '') + 'İstenen: gPV, ≥ ' + sinif + ' V DC, ' + (a ? a + ' A' : 'uygun akım yok') + ' (1,5–2,4 × Isc ve ≤ panel azami seri sigortası ' + P.maxFuse + ' A), her dizinin + ve − ucuna'});
  }
  return {sinif, vReq, iReq, sigortaGerekli, kalemler,
    not:sigortaGerekli ? '' : 'Dizi sigortası gerekmez: ' + np + ' paralel dizide geri akım (' + Math.max(0, np - 1) + ' × ' + P.isc + ' A) panelin azami seri sigortasını (' + P.maxFuse + ' A) aşmaz (IEC 62548).'};
}
/* SL-01 (28.12.2026): besleme → motor toplam gerilim düşümü. Mevcut dalgıç kablonun kesiti veya boyu bilinmiyorsa toplam
   doğrulanamaz: uygun = null döner, yalnız bilinen hatların toplamı verilir. Bilinen kısım tek başına %5'i aşıyorsa sonuç kesin "uygun değil"dir. */
function toplamGerilimDusumu(r){
  const c = r && r.circuit, f = r && r.feeder, u = (r && r.inputsUsed) || {};
  if(!c || !c.ok) return null;
  let kuyu = c.dropWellPct;
  if(u.kuyu === 'mevcut'){
    const sec = Number(S.mevcutKabloKesit) || 0, tot = Number(S.motorKabloToplamM) || 0;
    kuyu = sec > 0 && tot > 0 ? +voltageDropPct(c.I, Math.max(0, tot - (u.panoKuyuM || 0) - 8), sec, 'Cu', u.faz).toFixed(2) : null;
  }
  const bilinen = +((f ? f.dropPct : 0) + c.dropSurfacePct + (kuyu || 0)).toFixed(2);
  return {bilinenYuzde:bilinen, kuyuYuzde:kuyu, tamMi:kuyu != null, sinirYuzde:5, uygun:bilinen > 5 ? false : kuyu == null ? null : true};
}
function kabloDetayi(r){
  if(!r || !r.available) return null;
  const u = r.inputsUsed || {}, c = r.circuit, f = r.feeder, s = r.scenario;
  const hat = [], ekler = [];
  const kYer = (S.hatTip === 'havai') ? 0.87 : 1;          // havai/güneş altında 40 °C için ~0,87
  if(f){
    const Iz = Math.round((cableIzTablo(f.spec.type)[f.spec.section] || 0) * kYer);
    hat.push({ad:'Besleme noktası → pano', tur:'AC', kablo:f.spec.label, uzunlukM:u.trafoPanoM, akimA:+(f.I || 0).toFixed(1), izA:Iz, izYeterli:Iz >= (f.I || 0) * 1.15,
      gerilimDusumuYuzde:f.dropPct, sinirYuzde:3, uygun:f.dropPct <= 3 && Iz >= (f.I || 0) * 1.15, kaynak:'IEC 60364-5-52; İç Tesisleri Yönetmeliği'});
  }
  if(c && c.ok){
    const IzS = Math.round((cableIzTablo('NYY')[c.surface.section] || 0) * kYer);
    hat.push({ad:(s.toplamP > 0 ? 'Sürücü' : 'Pano') + ' → kuyu başı', tur:'AC', kablo:c.surface.label, uzunlukM:(u.panoKuyuM || 0) + 8, akimA:+c.I.toFixed(1), izA:IzS, izYeterli:IzS >= c.I * 1.15,
      gerilimDusumuYuzde:c.dropSurfacePct, sinirYuzde:c.budgetPct, uygun:IzS >= c.I * 1.15 && c.dropPct <= c.budgetPct, not:(u.panoKuyuM || 0) + ' m güzergâh + 8 m bağlantı payı.', kaynak:'IEC 60364-5-52; İç Tesisleri Yönetmeliği (motor devresi toplam %5)'});
    if(u.kuyu === 'mevcut'){
      const sec = Number(S.mevcutKabloKesit) || 0, tot = Number(S.motorKabloToplamM) || 0;
      const wellPart = tot > 0 ? Math.max(0, tot - (u.panoKuyuM || 0) - 8) : null;
      const Iz = sec ? (CABLE_IZ['H07RN-F'] || {})[sec] || null : null;
      const d = sec && wellPart != null ? +voltageDropPct(c.I, wellPart, sec, 'Cu', u.faz).toFixed(2) : null;
      hat.push({ad:'Kuyu başı → motor (mevcut dalgıç kablo)', tur:'AC', kablo:sec ? (Number(S.mevcutKabloDamar) || 4) + '×' + String(sec).replace('.', ',') + ' mm² (mevcut)' : 'Bilinmiyor', uzunlukM:wellPart,
        akimA:+c.I.toFixed(1), izA:Iz, izYeterli:Iz ? Iz >= c.I * 1.15 : null, gerilimDusumuYuzde:d, sinirYuzde:3, uygun:d != null && Iz ? d <= 3 && Iz >= c.I * 1.15 : null,
        not:d == null ? 'Kesit ve toplam boy girilmedi; sahada doğrulanacak.' : 'Yenilenmez, fiyatlanmaz.', kaynak:'IEC 60364-5-52'});
    } else {
      const Iz = (CABLE_IZ['H07RN-F'] || {})[c.well.section] || 0;
      hat.push({ad:'Kuyu başı → motor (yeni dalgıç kablo)', tur:'AC', kablo:c.well.label, uzunlukM:s.pompaDer ? Math.round((s.pompaDer + 4) * 1.05 * 10) / 10 : null, akimA:+c.I.toFixed(1), izA:Iz, izYeterli:Iz >= c.I * 1.15,
        gerilimDusumuYuzde:c.dropWellPct, sinirYuzde:c.budgetPct, uygun:Iz >= c.I * 1.15 && c.dropPct <= c.budgetPct, kaynak:'IEC 60364-5-52; kuyu içinde yalnız H07RN-F'});
      ekler.push({ad:'Dalgıç kablo eki (reçineli ek seti)', adet:1, yer:'Motor kablosu ile yeni kuyu içi kablonun birleşimi', not:'Su geçirmez; ek sonrası izolasyon (megger) testi.'});
    }
    ekler.push({ad:'Kablo pabucu + klemens', adet:2, yer:'Pano/sürücü çıkışı ve kuyu başı bağlantı kutusu', not:'Kesite uygun sıkma pabucu.'});
    const td = toplamGerilimDusumu(r), bas = f ? 'Besleme noktası' : 'Pano/sürücü';
    hat.push({ad:td.tamMi ? bas + ' → motor toplam' : 'Bilinen hatların toplamı (kuyu içi hariç)', tur:'AC', kablo:'', uzunlukM:td.tamMi ? (u.motorKabloToplamM != null ? +(u.motorKabloToplamM + (f ? u.trafoPanoM || 0 : 0)).toFixed(1) : null) : null, akimA:+c.I.toFixed(1), izA:null, izYeterli:null,
      gerilimDusumuYuzde:td.bilinenYuzde, sinirYuzde:5, uygun:td.uygun, not:td.tamMi ? '' : 'Kuyu içi kablonun kesiti ve boyu bilinmediği için toplam gerilim düşümü doğrulanamadı.', kaynak:'İç Tesisleri Yönetmeliği: besleme → motor toplam %5'});
  }
  if(s.toplamP > 0 && s.dcCable){
    const d = s.dcCable;
    hat.push({ad:'Panel dizisi → sürücü (DC)', tur:'DC', kablo:'2 × 1×' + d.section + ' mm² H1Z2Z2-K (esnek solar, her dizi)', uzunlukM:s.dcRunM, akimA:d.imp, tasarimAkimiA:d.designA, izA:d.iz, izYeterli:d.iz >= d.designA,
      gerilimDusumuYuzde:d.dropPct, sinirYuzde:1, uygun:d.dropPct <= 1 && d.iz >= d.designA, not:'Dizi gerilimi ~' + d.vString + ' V, Imp ~' + d.imp + ' A; uzunluk tek yön, + ve − ayrı sayıldı. Asgari 6 mm².', kaynak:'IEC 62548 (≥1,25 × Isc); IEC 60364-7-712 (≤ %1 hedef); EN 50618'});
    const di = dcDiziIciM(s.ns), vstr = d.vString;
    const dDi = +(di * d.imp * CABLE_RHO.Cu / d.section / vstr * 100).toFixed(2);
    hat.push({ad:'Dizi içi bağlantı (seri dönüş iletkeni)', tur:'DC', kablo:'1×' + d.section + ' mm² H1Z2Z2-K, her dizi', uzunlukM:di, akimA:d.imp, tasarimAkimiA:d.designA, izA:d.iz, izYeterli:d.iz >= d.designA,
      gerilimDusumuYuzde:dDi, sinirYuzde:1, uygun:dDi + d.dropPct <= 1 && d.iz >= d.designA,
      not:s.ns + ' panel seri: paneller kendi MC4 uçlarıyla birbirine bağlanır; dizi masada altta gidip üstte döner, iki ucu aynı başta kalır; dönüş için ' + String(di).replace('.', ',') + ' m ek kablo. ' + (s.strings > 1 ? s.strings + ' dizi sürücüdeki DC kutusunda paralellenir.' : 'Tek dizi, paralel bağlantı yok.') + ' DC toplam düşüm %' + String(+(dDi + d.dropPct).toFixed(2)).replace('.', ',') + '.', kaynak:'IEC 62548; IEC 60364-7-712'});
    const mc4 = s.strings * 2 + 2;
    ekler.push({ad:'MC4 konnektör çifti', adet:mc4, yer:s.strings + ' dizi × (+/−) dizi ucu ve sürücü girişi + 2 yedek', not:'Aynı marka erkek/dişi; uygun pense ile sıkılır, karışık marka eşleştirilmez.'});
    const dk = r.dcKoruma || {};
    (dk.kalemler || []).forEach(k => ekler.push({ad:k.ad, adet:k.adet, yer:'Sürücü DC girişi', not:k.spec}));
    ekler.push({ad:'UV dayanımlı kablo bağı ve koruma borusu', adet:null, yer:'Panel altı ve zemin geçişleri', not:'DC kablo güneşe açık serilmez; zemin geçişinde koruge boru.'});
  }
  return {hatlar:hat, ekler, not:'Iz tablo değeri (tek devre); toprakta 20 °C, havada ' + (kYer < 1 ? '40 °C için ×0,87' : 'düzeltmesiz') + (S.kabloGuzergah === 'boru' && S.hatTip !== 'havai' ? '; mevcut boru için boru içi (D1) değerleri' : '') + '. Gruplama varsa ayrıca düşürülür.'};
}

/* Ürün "damla zorunlu" ise sulama yöntemi kendiliğinden damlaya alınır (11.12.2026: domates seçiliyken varsayılan
   yağmurlama kalıyor ve sonuç yağmurlama öneriyordu). Kullanıcı sonra bilerek değiştirirse ürün notu uyarı olarak kalır. */
(function(){
  if(typeof document === 'undefined' || !document.addEventListener) return;
  document.addEventListener('change', function(e){
    if(!e.target || e.target.id !== 'urunTip') return;
    const p = (typeof PRODUCT_LIBRARY !== 'undefined' && PRODUCT_LIBRARY[e.target.value]) || null;
    if(!p || !/damla zorunlu/i.test(p.not || '')) return;
    const btn = document.querySelector('#rb_sulamaYontem .rb[data-val="damla"]');
    if(btn && !btn.classList.contains('sel')) btn.click();
  });
})();
