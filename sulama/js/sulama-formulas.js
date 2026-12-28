/* sulama-formulas.js — Hesap motorları: getFieldGeometry, getDripLayoutModel, getSprinklerLayoutModel, BOM builder'lar */

function getFieldGeometry(){
  const baseAreaM2 = (S.araziDonum > 0 ? S.araziDonum : 1) * 1000;
  const widthInput = S.tipTarlaEn || 0;
  const lengthInput = S.tipTarlaBoy || 0;
  let width = widthInput;
  let length = lengthInput;
  let areaM2 = baseAreaM2;
  if(width && length){
    areaM2 = width * length;
  } else if(width){
    length = areaM2 / width;
  } else if(length){
    width = areaM2 / length;
  } else {
    const side = Math.sqrt(areaM2);
    width = side;
    length = side;
  }
  return { areaM2, width, length };
}
function isOrchardCrop(){
  return isTreeBasedProduction();
}
function getOrchardDefaults(){
  const base = getProductLayoutDefaults();
  if(S.uretimTipi==='bag') return {rowSpace:base.rowSpace||3, plantSpace:base.plantSpace||2.2, emittersPerPlant:base.emittersPerPlant||2, emitterSpacing:base.emitterSpacing||0.5, emitterFlow:base.emitterFlow||2};
  if(S.uretimTipi==='zeytinlik') return {rowSpace:base.rowSpace||6, plantSpace:base.plantSpace||6, emittersPerPlant:base.emittersPerPlant||4, emitterSpacing:base.emitterSpacing||0.75, emitterFlow:base.emitterFlow||4};
  return {rowSpace:base.rowSpace||4.5, plantSpace:base.plantSpace||3.5, emittersPerPlant:base.emittersPerPlant||4, emitterSpacing:base.emitterSpacing||0.5, emitterFlow:base.emitterFlow||4};
}
function getScenarioSelectionId(role, senaryo){
  return role + ':' + (senaryo ? senaryo.tipi : '');
}
function getTreeLayoutModel(kind){
  const geom = getFieldGeometry();
  const defs = getOrchardDefaults();
  const areaWidth = S.tipTarlaEn || geom.width;
  const areaLength = S.tipTarlaBoy || geom.length;
  const areaM2 = Math.max(1, areaWidth * areaLength);
  const lateralLength = firstPositive(S.dmlLateralLen, areaLength);
  const lateralTip = (S.tipLateralTip || 'tek')==='cift' ? 'cift' : 'tek';
  const lateralFactor = lateralTip==='cift' ? 2 : 1;
  const plantAreaM2 = firstPositive(S.tipAgacAralikM2);
  const rowSpace = firstPositive(S.tipSiraArasi, defs.rowSpace);
  const plantSpace = firstPositive(S.tipBitkiArasi, defs.plantSpace);
  const emitterSpacing = firstPositive(S.tipDamlaticiAralik, defs.emitterSpacing);
  const emitterFlow = firstPositive(S.tipDamlaticiDebi, defs.emitterFlow);
  const rowCountDerived = estimateFitCount(areaWidth, rowSpace);
  const plantsPerRowDerived = estimateFitCount(areaLength, plantSpace);
  const derivedPlantCountBySpacing = Math.max(1, rowCountDerived * plantsPerRowDerived);
  const derivedPlantCountByArea = plantAreaM2>0 ? Math.max(1, Math.round(areaM2 / plantAreaM2)) : 0;
  const rowCountRaw = Math.max(1, firstPositive(S.tipToplamSira, rowCountDerived));
  const manualPlantCount = S.tipToplamAgac || 0;
  const derivedPlantCount = Math.max(1, derivedPlantCountByArea || derivedPlantCountBySpacing);
  const plantCount = Math.max(1, manualPlantCount || derivedPlantCount);
  const rowCount = Math.max(1, Math.min(rowCountRaw, plantCount));
  const baseEmitterCount = (S.tipBahceYasi==='genc' && S.uretimTipi==='meyve') ? Math.max(2, defs.emittersPerPlant-1) : defs.emittersPerPlant;
  const emittersPerPlant = Math.max(1, firstPositive(S.tipAgacDamlaAdet, (baseEmitterCount * lateralFactor)));
  const emitterCount = Math.max(1, plantCount * emittersPerPlant);
  const lateralCount = Math.max(1, rowCount * lateralFactor);
  const totalLateralM = round1(lateralCount * lateralLength * 1.05);
  const hasUserRowSpace = hasPositive(S.tipSiraArasi);
  const hasUserPlantSpace = hasPositive(S.tipBitkiArasi);
  const hasUserPlantDensity = hasPositive(S.tipAgacAralikM2) || (hasUserRowSpace && hasUserPlantSpace);
  const hasUserEmitterFlow = hasPositive(S.tipDamlaticiDebi);
  const hasUserEmitterCount = hasPositive(S.tipAgacDamlaAdet);
  const hasTreeCountContext = manualPlantCount>0 || hasPositive(S.tipToplamSira) || hasPositive(S.tipAgacAralikM2) || hasPositive(S.araziDonum) || (hasPositive(S.tipTarlaEn) && hasPositive(S.tipTarlaBoy));
  const exact = hasUserPlantDensity && hasUserEmitterFlow && hasUserEmitterCount && hasTreeCountContext;
  const hasMeaningfulData = (plantAreaM2>0 || (rowSpace>0 && plantSpace>0)) && emitterFlow>0;
  const systemFlowM3h = round1((emitterCount * emitterFlow) / 1000);
  const plantsPerRow = Math.max(1, Math.ceil(plantCount / rowCount));
  const rowFlowM3h = Math.round(plantsPerRow * emittersPerPlant * emitterFlow) / 1000; // hat debisi zon hesabında 0,1'e yuvarlanmaz
  const notes = [];
  if(!exact){
    notes.push('Ön kabul ile oluşturuldu.');
    notes.push(kind==='bag'
      ? 'Bağ sistemi için kesin liste omca ve sıra planına göre netleşir.'
      : kind==='zeytinlik'
        ? 'Seyrek ağaçlı bahçe için kesin liste ağaç düzenine göre netleşir.'
        : 'Meyve bahçesi için kesin liste sıra planına göre netleşir.'
    );
  }
  return {
    orchard:true,
    productionType:kind,
    exact,
    hasMeaningfulData,
    rowSpace,
    plantSpace,
    plantAreaM2,
    emitterSpacing,
    emitterFlow,
    rowCount,
    plantsPerRow,
    derivedPlantCount,
    plantCount,
    emittersPerPlant,
    emitterCount,
    lateralCount,
    lateralLength,
    totalLateralM,
    lateralTip,
    systemFlowM3h,
    rowFlowM3h,
    notes
  };
}
function getFieldCropLayout(){
  const geom = getFieldGeometry();
  const defs = getProductLayoutDefaults();
  const rowSpace = firstPositive(S.tipSiraArasi, S.dmlSiraArasi, defs.rowSpace, 1.5);
  const emitterSpacing = firstPositive(S.tipDamlaticiAralik, S.dmlDamlAralik, defs.emitterSpacing, 0.5);
  const emitterFlow = firstPositive(S.tipDamlaticiDebi, S.dmlDamlDebi, defs.emitterFlow);
  const useLongSide = (S.tipLateralYon || 'uzun')!=='kisa';
  const lateralLength = firstPositive(S.dmlLateralLen, (useLongSide ? geom.length : geom.width));
  const plantedFactor = clamp((S.tipEkiliOran||100)/100, 0.1, 1);
  const lateralSpan = (useLongSide ? geom.width : geom.length) * plantedFactor;
  const lateralCount = estimateFitCount(lateralSpan, Math.max(0.2,rowSpace));
  const totalLateralM = round1(lateralCount * lateralLength * 1.05);
  const emittersPerRow = Math.max(1, Math.ceil(lateralLength / Math.max(0.1, emitterSpacing)));
  const emitterCount = Math.max(1, lateralCount * emittersPerRow);
  const exact = hasPositive(S.tipSiraArasi || S.dmlSiraArasi) &&
    hasPositive(S.tipDamlaticiAralik || S.dmlDamlAralik) &&
    hasPositive(S.tipDamlaticiDebi || S.dmlDamlDebi);
  return {
    orchard:false,
    productionType:'tarla',
    exact,
    hasMeaningfulData:exact,
    rowSpace,
    emitterSpacing,
    emitterFlow,
    rowCount:lateralCount,
    plantsPerRow:emittersPerRow,
    plantCount:0,
    emittersPerPlant:0,
    emitterCount,
    lateralCount,
    lateralLength,
    totalLateralM,
    lateralTip:'tek',
    systemFlowM3h:round1((emitterCount * emitterFlow) / 1000),
    rowFlowM3h:Math.round(emittersPerRow * emitterFlow) / 1000,
    notes:exact ? [] : ['Standart tarla varsayımı kullanıldı.']
  };
}
function getVegetableLayout(){
  const geom = getFieldGeometry();
  const defs = getProductLayoutDefaults();
  const areaWidth = S.tipTarlaEn || geom.width;
  const areaLength = S.tipTarlaBoy || geom.length;
  const rowSpace = firstPositive(S.tipSiraArasi, S.dmlSiraArasi, defs.rowSpace, 1.4);
  const plantSpace = firstPositive(S.tipBitkiArasi, defs.plantSpace, 0.4);
  const emitterSpacing = firstPositive(S.tipDamlaticiAralik, S.dmlDamlAralik, defs.emitterSpacing, 0.3);
  const emitterFlow = firstPositive(S.tipDamlaticiDebi, S.dmlDamlDebi, defs.emitterFlow);
  const useLongSide = (S.tipLateralYon || 'uzun')!=='kisa';
  const lateralLength = firstPositive(S.dmlLateralLen, (useLongSide ? areaLength : areaWidth));
  const lateralSpan = useLongSide ? areaWidth : areaLength;
  const rowCountBase = Math.max(1, firstPositive(S.tipToplamSira, estimateFitCount(lateralSpan, rowSpace)));
  const lateralFactor = (S.tipDikimTip || 'tek')==='cift' ? 2 : 1;
  const lateralCount = rowCountBase * lateralFactor;
  const totalLateralM = round1(lateralCount * lateralLength * 1.05);
  const plantsPerRow = estimateFitCount(lateralLength, plantSpace);
  const plantCount = Math.max(1, rowCountBase * plantsPerRow * lateralFactor);
  const emittersPerLateral = Math.max(1, Math.ceil(lateralLength / Math.max(0.1, emitterSpacing)));
  const emitterCount = Math.max(1, lateralCount * emittersPerLateral);
  const exact = hasPositive(S.tipSiraArasi || S.dmlSiraArasi) &&
    hasPositive(S.tipBitkiArasi) &&
    hasPositive(S.tipDamlaticiAralik || S.dmlDamlAralik) &&
    hasPositive(S.tipDamlaticiDebi || S.dmlDamlDebi) &&
    (S.tipToplamSira>0 || (S.tipTarlaEn>0 && S.tipTarlaBoy>0));
  const notes = [];
  if(!exact) notes.push('Sebze tarlası için ön kabul ile oluşturuldu. Kesin liste sıra planı ile netleşir.');
  return {
    orchard:false,
    productionType:'sebze',
    exact,
    hasMeaningfulData:rowSpace>0 && emitterFlow>0,
    rowSpace,
    plantSpace,
    emitterSpacing,
    emitterFlow,
    rowCount:rowCountBase,
    plantsPerRow,
    plantCount,
    emittersPerPlant:0,
    emitterCount,
    lateralCount,
    lateralLength,
    totalLateralM,
    lateralTip:lateralFactor===2?'cift':'tek',
    systemFlowM3h:round1((emitterCount * emitterFlow) / 1000),
    rowFlowM3h:Math.round(emittersPerLateral * emitterFlow) / 1000,
    notes
  };
}
function getCustomLayout(){
  const geom = getFieldGeometry();
  const manualRows = Math.max(1, S.tipManualSira || S.tipToplamSira || 1);
  const manualLateralM = round1(S.tipManualLateralM || (manualRows * geom.length * 1.05));
  const plantCount = Math.max(0, S.tipManualAgac || S.tipToplamAgac || 0);
  return {
    orchard:false,
    productionType:'ozel',
    exact:false,
    hasMeaningfulData:manualRows>0 || manualLateralM>0 || plantCount>0,
    rowSpace:0,
    emitterSpacing:firstPositive(S.tipDamlaticiAralik, S.dmlDamlAralik),
    emitterFlow:firstPositive(S.tipDamlaticiDebi, S.dmlDamlDebi),
    rowCount:manualRows,
    plantsPerRow:0,
    plantCount,
    emittersPerPlant:S.tipAgacDamlaAdet || 0,
    emitterCount:Math.max(0, plantCount * Math.max(1, S.tipAgacDamlaAdet || 1)),
    lateralCount:manualRows,
    lateralLength:geom.length,
    totalLateralM:manualLateralM,
    lateralTip:S.tipLateralTip || 'tek',
    systemFlowM3h:round1((firstPositive(S.tipDamlaticiDebi, S.dmlDamlDebi) * Math.max(0, plantCount * Math.max(1, S.tipAgacDamlaAdet || 1))) / 1000),
    rowFlowM3h:0,
    notes:['Özel düzen olarak ön keşif seviyesinde hesaplandı.', 'Kesin liste saha yerleşimi ve blok planı ile netleşir.']
  };
}
function getDripLayoutModel(){
  if(S.uretimTipi==='meyve') return getTreeLayoutModel('meyve');
  if(S.uretimTipi==='bag') return getTreeLayoutModel('bag');
  if(S.uretimTipi==='zeytinlik') return getTreeLayoutModel('zeytinlik');
  if(S.uretimTipi==='sebze') return getVegetableLayout();
  if(S.uretimTipi==='ozel') return getCustomLayout();
  return getFieldCropLayout();
}
function getSprinklerLayoutModel(overrides){
  const geom = getFieldGeometry();
  const ovr = overrides || {};
  // Öncelik: (1) kullanıcı hassas ayarı, (2) override (profile'dan gelen — ör. büyük tabanca 30×30),
  //         (3) headFlow büyükse otomatik geniş aralık, (4) varsayılan 12.
  const headFlow = firstPositive(S.tipBaslikDebi, S.spDebi, ovr.headFlow);
  // Kullanıcı aralık girmemişse debiye göre uygun aralık seç.
  // headFlow girilmemişse üretim tipine göre makul saha aralığı (tarla ≥18m, peyzaj 10-12m).
  // headFlow girilmişse debiden aralık türet.
  // NOT: 12m aralık standart tarla sprinkleri için KÜÇÜK; gerçek tarla rotoru 18-24m aralıklı çalışır.
  // Peyzaj/çim: küçük popup/rotor 10-12m, ~1.0-1.5 m3/h
  // Tarla/sebze: orta rotor 18m, ~2.5 m3/h; büyük tabanca 24-30m, ~3.5-6 m3/h
  const _isLandscape = (typeof isLandscapeProduction === 'function') ? isLandscapeProduction() : (S.uretimTipi === 'peyzaj');
  const _autoSpacing = headFlow
    ? (headFlow > 3.5 ? 30 : headFlow > 2.0 ? 18 : headFlow > 1.5 ? 15 : 12)
    : (_isLandscape ? 12 : 18);  // tarla default 18m (peyzaj 12m)
  const spacingX = firstPositive(S.tipBaslikAralikX, S.spAralikX, ovr.spacingX, _autoSpacing);
  const spacingY = firstPositive(S.tipBaslikAralikY, S.spAralikY, ovr.spacingY, _autoSpacing);
  const headPressure = firstPositive(S.tipBasinc, S.spBasinc, ovr.headPressure, getEquipmentPressureDefault());
  const headsPerLateral = Math.max(1, Math.ceil(geom.length / Math.max(1, spacingX)));
  const lateralCount = Math.max(1, Math.ceil(geom.width / Math.max(1, spacingY)));
  const sprinklerCount = lateralCount * headsPerLateral;
  const lateralM = round1(lateralCount * geom.length * 1.05);
  const exact = hasPositive(S.tipBaslikAralikX || S.spAralikX) &&
    hasPositive(S.tipBaslikAralikY || S.spAralikY) &&
    hasPositive(S.tipBaslikDebi || S.spDebi);
  const notes = [];
  if(!exact){
    if(ovr.spacingX || ovr.spacingY){
      notes.push('Yerleşim '+spacingX+'×'+spacingY+' m grid kabul ile oluşturuldu; saha planıyla netleşir.');
    } else {
      notes.push(isLandscapeProduction() ? 'Peyzaj yerleşimi için ön kabul ile başlık sayısı üretildi.' : 'Sprinkler hesabında standart saha yerleşimi kullanıldı.');
    }
  }
  return {
    exact,
    spacingX,
    spacingY,
    headFlow,
    headPressure,
    sprinklerCount,
    lateralCount,
    lateralLength:geom.length,
    lateralM,
    notes
  };
}
function choosePumpDiameter(senaryo){
  if(S.kuyuCap) return {value:'Gövde çapı kuyu net iç çapı ve üretici montaj boşluğuna göre seçilmeli', approx:true};
  if(senaryo.secPompGuc<=7.5) return {value:'4"', approx:true, note:'Kuyu çapı girilmedi; güçten türetilmiş ön seçim.'};
  if(senaryo.secPompGuc<=22) return {value:'6"', approx:true, note:'Kuyu çapı girilmedi; güçten türetilmiş ön seçim.'};
  return {value:'8"', approx:true, note:'Kuyu çapı girilmedi; yüksek güç için ön seçim yapıldı.'};
}
// NH buşon anma akımı: motor akımının 1,6 katından büyük ilk standart değer (TS EN 60269; ağır yol alma için bir üst kademe).
/* Pano cihazları motor akımına göre (KURALLAR.md K-05, denetim 11.12.2026). I: motor devresi akımı (etiket ya da tahmin).
   Ana otomat ≥ 1,25 × I (C eğrisi), kaçak akım ≥ ana otomat, kontaktör AC-3 Ie ≥ I, TMŞ ayar aralığı I'yı içerir,
   yumuşak yol verici motor kW'ına göre. Ürün ve fiyat yalnız kaynaklı kayıttan (SOURCED_PRICES). */
const PANO_URUN = {
  mcb3p:[{a:16,key:'mcb3p16'},{a:25,key:'mcb3p25'},{a:40,key:'mcb3p40'},{a:63,key:'mcb3p63'}],
  mcb1p:[{a:10,key:'mcb1p10'},{a:20,key:'mcb1p20'},{a:32,key:'mcb1p32'}],
  kontaktor:[{ie:9,kw:4,kod:'BF09'},{ie:12,kw:5.5,kod:'BF12'},{ie:18,kw:7.5,kod:'BF18'},{ie:25,kw:12.5,kod:'BF25'},{ie:32,kw:16,kod:'BF32'},{ie:38,kw:18.5,kod:'BF38'},{ie:50,kw:22,kod:'BF50'},{ie:65,kw:30,kod:'BF65'}],
  tms:[{lo:1.6,hi:2.5,kod:'SM1R0250'},{lo:2.5,hi:4,kod:'SM1R0400'},{lo:4,hi:6.5,kod:'SM1R0650'},{lo:6.3,hi:10,kod:'SM1R1000'},{lo:9,hi:14,kod:'SM1R1400'},{lo:13,hi:18,kod:'SM1R1800'},
       {lo:17,hi:23,kod:'SM1R2300'},{lo:20,hi:25,kod:'SM1R2500'},{lo:24,hi:32,kod:'SM1R3200'},{lo:30,hi:40,kod:'SM1R4000'},{lo:34,hi:50,kod:'SM2R5000'},{lo:45,hi:63,kod:'SM2R6300'}],
  yyv:[{kw:11,a:25,kod:'ADXNB025'},{kw:15,a:30,kod:'ADXNB030'},{kw:18.5,a:38,kod:'ADXNB038'},{kw:22,a:45,kod:'ADXNB045'}]
};
function panoCihazSec(I, kW, mono, vfd){
  const anaListe = mono ? PANO_URUN.mcb1p : PANO_URUN.mcb3p;
  const ana = anaListe.find(u => u.a >= 1.25 * I) || anaListe[anaListe.length - 1];
  const rcd = mono ? {a:40, key:'rcd2p40'} : (ana.a <= 40 ? {a:40, key:'rcd4p40'} : {a:63, key:'rcd4p63'});
  if(vfd && !mono){ rcd.key = 'rcdTipB' + rcd.a; rcd.tip = 'B'; }
  // Dış denetim #34: sınırda seçim yok. Kontaktör Ie ≥ 1,1 × I; TMŞ aralığı I'yı içerir ve I üst sınırın en çok %95'i.
  const kon = PANO_URUN.kontaktor.find(u => u.ie >= 1.1 * I) || PANO_URUN.kontaktor[PANO_URUN.kontaktor.length - 1];
  const tms = PANO_URUN.tms.find(u => u.lo <= I && 0.95 * u.hi >= I) || PANO_URUN.tms.find(u => u.lo <= I && u.hi >= I) || PANO_URUN.tms[PANO_URUN.tms.length - 1];
  const yyv = PANO_URUN.yyv.find(u => u.kw >= kW) || null;
  // K-32 (Ruflo denetimi 12.12.2026): tablo tavanında sessiz kenetlenme yok. Kural sağlanamıyorsa "özel pano" uyarısı döner.
  const tavan = [];
  if(ana.a < 1.25 * I) tavan.push('ana otomat ' + ana.a + ' A < 1,25 × ' + (+I.toFixed(1)) + ' A');
  if(kon.ie < 1.1 * I) tavan.push('kontaktör ' + kon.ie + ' A < 1,1 × ' + (+I.toFixed(1)) + ' A');
  if(!(tms.lo <= I && 0.95 * tms.hi >= I)) tavan.push('TMŞ ' + tms.lo + '–' + tms.hi + ' A aralığı motor akımına uymuyor');
  return {I:+I.toFixed(1), ana, rcd, kon, tms, yyv, tavan};
}
// Dış denetim #15: akım verilirse (pano cihaz akımı) o kullanılır; yoksa güçten tahmin.
function nhSigortaA(kW, akim){ const I = (akim > 0 ? akim : motorCurrentEstimate(kW)) * 1.6; return [6,10,16,20,25,32,40,50,63,80,100,125,160].find(a => a >= I) || 160; }
function motorCurrentEstimate(kW){
  // SL-13 (28.12.2026): tek gerilim kabulü 400 V. Verim motorAkimTahmini ile aynı tablodan; akım eski 380 V / η 0,88 kabulünün altına düşmez.
  return kW * 1000 / (Math.sqrt(3) * 400 * Math.min(0.836, subMotorEta(kW)) * 0.85);
}
function estimateNozzleDiameter(flowM3h){
  if(flowM3h<=0.9) return '4.0 mm';
  if(flowM3h<=1.4) return '4.5 mm';
  if(flowM3h<=2.1) return '5.0 mm';
  return '5.5 mm';
}
function estimateTankVolume(senaryo){
  const kDebi = S.kuyuDebi || 0;
  const twoHourNeed = senaryo.saatlikSis * 2;
  const debiAcik = kDebi>0 ? Math.max(0, senaryo.saatlikSis - kDebi) * Math.min(6, senaryo.sSure) : 0;
  return Math.max(20, Math.ceil(Math.max(twoHourNeed, debiAcik, S.gunlukSu*0.15)/5)*5);
}
function addSprinklerDistribution(ctx, extra={}){
  // Profile'dan gelen spacing/debi'yi override olarak getSprinklerLayoutModel'e ilet.
  // Büyük tabanca için 30×30 / peyzaj için 8×8 / standart tarla için 12×12 — profile zaten biliyor.
  const profile = (typeof getCropMethodProfile==='function') ? getCropMethodProfile() : null;
  const overrides = extra.layoutOverrides || {};
  if(profile){
    if(!overrides.spacingX && profile.spacingX>0) overrides.spacingX = profile.spacingX;
    if(!overrides.spacingY && profile.spacingY>0) overrides.spacingY = profile.spacingY;
    if(!overrides.headFlow && profile.headFlow>0) overrides.headFlow = profile.headFlow;
    if(!overrides.headPressure && profile.headPressure>0) overrides.headPressure = profile.headPressure;
  }
  const layout = getSprinklerLayoutModel(overrides);
  const approxHint = extra.approxHint || (isLandscapeProduction() ? 'Başlık yerleşimi ve vana kutuları proje ile netleşir.' : 'Başlık yerleşimi ve saha ölçüsü netleşince revize edilir.');
  const spFlow = layout.headFlow || Math.max(0.6, round1(ctx.senaryo.saatlikSis / Math.max(1, ctx.zon.esZamanli||layout.sprinklerCount)));
  ctx.totalPipeM.irrigation += layout.lateralM;
  addBomItem(ctx.items,'Sulama dağıtım sistemi',extra.headLabel || 'Sprinkler',layout.sprinklerCount,'adet',
    (layout.exact ? layout.spacingX+' x '+layout.spacingY+' m yerleşim.' : (isLandscapeProduction() ? 'Peyzaj için ön kabul yerleşimi.' : layout.spacingX+' x '+layout.spacingY+' m yerleşim kabul edildi.')) + ' Çalışma basıncı ' + layout.headPressure.toFixed(1) + ' bar.',
    layout.exact ? {tag:'exact'} : {tag:'approx',approxHint});
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Nozul çapı',estimateNozzleDiameter(spFlow),'','Yaklaşık sprinkler debisine göre ön seçim.',{tag:'survey',approxHint:'Kesin nozul seçimi marka ve meme tablosuna göre yapılır.'});
  addBomItem(ctx.items,'Sulama dağıtım sistemi',extra.lateralLabel || 'Lateral boru',layout.lateralM,'m',
    layout.lateralCount+' hat üzerinden hesaplandı.', layout.exact ? {tag:'exact'} : {tag:'approx',approxHint});
  addBomItem(ctx.items,'Sulama dağıtım sistemi',extra.connectorLabel || 'Sprinkler bağlantı aparatı',layout.sprinklerCount,'adet',extra.connectorNote || 'Her başlık için bağlantı seti.', extra.connectorPriceKey ? {priceKey:extra.connectorPriceKey} : undefined);
  if(isLandscapeProduction()){
    addBomItem(ctx.items,'Sulama dağıtım sistemi','Vana kutusu',Math.max(1, ctx.zon.zon || 1),'adet','Peyzaj zon kontrolü için.', layout.exact ? {tag:'exact'} : {tag:'approx',approxHint});
    addBomItem(ctx.items,'Opsiyonel ekipmanlar','Solenoid vana',Math.max(1, ctx.zon.zon || 1),'adet','Otomasyon istenirse kullanılır.',{tag:'optional'});
  }
  if(!layout.exact) layout.notes.forEach(note=>ctx.assumptions.push(note));
  ctx.mainEquipment.push((extra.headLabel || 'sprinkler') + ' x ' + layout.sprinklerCount);
}
function addDripDistribution(ctx, drip, config={}){
  const approxHint = config.approxHint || (drip.orchard ? 'Sıra planı tamamlanınca kesin liste çıkar.' : 'Yerleşim planı netleşince revize edilir.');
  const pipeLabel = config.pipeLabel || 'Damla boru';
  const lateralLabel = config.lateralLabel || 'Lateral sayısı';
  ctx.totalPipeM.irrigation += drip.totalLateralM;
  addBomItem(ctx.items,'Sulama dağıtım sistemi',pipeLabel,drip.totalLateralM,'m',config.pipeNote ? config.pipeNote(drip) :
    ((drip.exact ? 'Girilen yerleşime göre hesaplandı.' : 'Ön kabul ile oluşturuldu.') + ' Damlatıcı aralığı ' + (drip.emitterSpacing||0) + ' m.'),
    drip.exact ? {tag:'exact'} : {tag:config.surveyOnInexact ? 'survey' : 'approx',approxHint});
  addBomItem(ctx.items,'Sulama dağıtım sistemi',lateralLabel,drip.lateralCount,'adet',config.lateralNote ? config.lateralNote(drip) : 'Toplam damla hat sayısı.',
    drip.exact ? {tag:'exact'} : {tag:config.surveyOnInexact ? 'survey' : 'approx',approxHint});
  if(drip.emitterCount){
    addBomItem(ctx.items,'Sulama dağıtım sistemi',config.emitterLabel || 'Damlatıcı sayısı',drip.emitterCount,'adet',
      config.emitterNote ? config.emitterNote(drip) : 'Yaklaşık toplam damlatıcı.', drip.exact ? {tag:'exact'} : {tag:config.surveyOnInexact ? 'survey' : 'approx',approxHint});
  }
  if(drip.emittersPerPlant){
    addBomItem(ctx.items,'Sulama dağıtım sistemi',config.perPlantLabel || 'Bitki başına damlatıcı',drip.emittersPerPlant,'adet',
      drip.exact ? 'Girilen değer kullanıldı.' : 'Tipik yerleşim kullanıldı.', drip.exact ? {tag:'exact'} : {tag:config.surveyOnInexact ? 'survey' : 'approx',approxHint});
  }
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Damlatıcı aralığı',drip.emitterSpacing || 0,'m',
    drip.exact ? 'Girilen değer kullanıldı.' : 'Ön kabul ile hesaplandı.', drip.exact ? {tag:'exact'} : {tag:config.surveyOnInexact ? 'survey' : 'approx',approxHint});
  ctx.assumptions.push(config.summaryText ? config.summaryText(drip) : ((drip.lateralCount+' hat') + ', ' + drip.emitterCount + ' damlatıcı ve ' + drip.totalLateralM + ' m damla boru üzerinden hesaplandı.'));
  if(!drip.exact) drip.notes.forEach(note=>ctx.assumptions.push(note));
  if(config.extraItems) config.extraItems(drip);
  ctx.mainEquipment.push(pipeLabel.toLowerCase());
}
function buildFieldCropBOM(ctx){
  if(S.sulamaYontem==='yagmurlama'){
    // KURAL 2: Mısır/Ayçiçeği + Yağmurlama → Büyük Tabanca
    // getCropMethodProfile profile.bigGun=true ise başlık etiketi ve debisi değişir.
    const profile = (typeof getCropMethodProfile==='function') ? getCropMethodProfile() : null;
    if(profile && profile.bigGun){
      addSprinklerDistribution(ctx, {
        headLabel:'Şanzımanlı büyük tabanca',
        connectorLabel:'Tabanca bağlantı aparatı',
        connectorNote:'Her tabanca için 4 ayaklı söktaklı bağlantı sehpası (2" giriş, hat bağlantısı).',
        connectorPriceKey:'tabancaBaglantiSehpa',
        approxHint:'Boylu bitki için 30×30 m grid ve yüksek debi kabul edildi; kesin yerleşim saha keşfiyle netleşir.'
      });
      return;
    }
    addSprinklerDistribution(ctx);
    return;
  }
  if(S.sulamaYontem==='damla'){
    const drip = getFieldCropLayout();
    addDripDistribution(ctx, drip, {
      summaryText:layout=>layout.lateralCount+' lateral, '+layout.emitterCount+' damlatıcı ve '+layout.totalLateralM+' m damla boru üzerinden hesaplandı.'
    });
    return;
  }
  const dagitimM = round1(ctx.geom.length * Math.max(1, S.hatSayisi||1) * 1.05);
  ctx.totalPipeM.irrigation += dagitimM;
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Yüzey dağıtım hattı',dagitimM,'m','Salma sulama için dağıtım kanalı/borusu.',{tag:'approx',approxHint:'Yüzey dağıtım planı saha kotlarına göre netleşir.'});
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Yüzey kontrol vanası',Math.max(1, S.hatSayisi||1),'adet','Hat açma-kapama için.',{tag:'approx',approxHint:'Hat ayrımları projede kesinleşir.'});
}
function buildVegetableBOM(ctx){
  if(S.sulamaYontem==='yagmurlama'){
    addSprinklerDistribution(ctx, {headLabel:'Sebze sprinkler başlığı'});
    return;
  }
  if(S.sulamaYontem==='damla'){
    const drip = getVegetableLayout();
    addDripDistribution(ctx, drip, {
      pipeLabel:'Sebze damla boru',
      lateralLabel:'Lateral sayısı',
      emitterNote:layout=>layout.plantCount+' bitki yerleşimine göre hesaplandı.',
      summaryText:layout=>layout.rowCount+' sıra, '+layout.plantCount+' bitki ve '+layout.totalLateralM+' m damla hat üzerinden hesaplandı.'
    });
    addBomItem(ctx.items,'Sulama dağıtım sistemi','Manifold / kollektör',Math.max(1, drip.rowCount>12 ? Math.ceil(drip.rowCount/12) : 1),'adet','Sebze sıralarını bloklara ayırmak için.', drip.exact ? {tag:'exact'} : {tag:'approx',approxHint:'Kesin manifold adedi saha blok planıyla netleşir.'});
    addBomItem(ctx.items,'Opsiyonel ekipmanlar','Gübre tankı / venturi',1,'set','Sebze üretiminde gübreleme için sık tercih edilir.',{tag:'optional'});
    return;
  }
  buildFieldCropBOM(ctx);
}
function addOrchardMicroSprinklerDistribution(ctx, opts){
  // Meyve / bağ / zeytinlik + yağmurlama override sonucu kullanılır.
  // Grid-bazlı başlık hesabı yerine ağaç sayısı × 1 fıskiye.
  const tree = getTreeLayoutModel(opts.kind || 'meyve');
  const plantCount = Math.max(1, tree.plantCount);
  // Lateral boru — ağaç sıraları boyunca kör (deliksiz) PE boru
  const lateralCount = Math.max(1, tree.rowCount);
  const lateralLength = tree.lateralLength || 0;
  const totalLateralM = round1(lateralCount * lateralLength * 1.05);
  const exact = tree.exact;
  const approxHint = 'Kesin fıskiye ve lateral metrajı ağaç düzeni planıyla netleşir.';
  const headLabel = opts.headLabel || 'Mikro-yağmurlama fıskiyesi';
  const pipeLabel = opts.pipeLabel || 'Kör (deliksiz) PE lateral';
  ctx.totalPipeM.irrigation += totalLateralM;
  addBomItem(ctx.items,'Sulama dağıtım sistemi',headLabel, plantCount,'adet',
    'Ağaç başına 1 adet, 35–70 L/h arası mini mikro-yağmurlama. Çalışma basıncı ~1.75 bar.',
    exact ? {tag:'exact'} : {tag:'survey',approxHint});
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Fıskiye bağlantı aparatı',plantCount,'adet','Her fıskiye için tek bağlantı seti.', exact ? {tag:'exact'} : {tag:'approx',approxHint});
  addBomItem(ctx.items,'Sulama dağıtım sistemi',pipeLabel, totalLateralM,'m',
    lateralCount+' hat × '+round1(lateralLength)+' m. Ağaç diplerinden geçen deliksiz lateral.',
    exact ? {tag:'exact'} : {tag:'approx',approxHint});
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Lateral sayısı', lateralCount,'adet','Sıra başına 1 lateral.',
    exact ? {tag:'exact'} : {tag:'approx',approxHint});
  ctx.assumptions.push(plantCount+' ağaç üzerinden ağaç başına 1 adet mikro-yağmurlama fıskiyesi hesaplandı; toplam '+totalLateralM+' m kör lateral.');
  if(!exact) tree.notes.forEach(n=>ctx.assumptions.push(n));
  ctx.mainEquipment.push('mikro-yağmurlama × '+plantCount);
}

function buildOrchardBOM(ctx){
  if(S.sulamaYontem==='yagmurlama'){
    // KURAL 1 (Akıllı Karar): Meyve + Yağmurlama → Ağaç Altı Mikro-Yağmurlama
    // Grid-bazlı sprinkler adedi yerine ağaç sayısı kadar fıskiye kullanılır.
    addOrchardMicroSprinklerDistribution(ctx, {kind:'meyve', headLabel:'Ağaç altı mikro-yağmurlama fıskiyesi'});
    return;
  }
  if(S.sulamaYontem==='salma'){
    buildFieldCropBOM(ctx);
    ctx.assumptions.push('Meyve bahçesinde salma yöntem seçildiği için dağıtım listesi yüzey sulama mantığıyla oluşturuldu.');
    return;
  }
  const drip = getTreeLayoutModel('meyve');
  addDripDistribution(ctx, drip, {
    pipeLabel:'Bahçe damla boru',
    lateralLabel:'Lateral sayısı',
    perPlantLabel:'Ağaç başına damlatıcı',
    emitterNote:layout=>layout.plantCount+' ağaç üzerinden hesaplandı.',
    surveyOnInexact:true,
    summaryText:layout=>layout.plantCount+' ağaç, '+layout.emitterCount+' damlatıcı ve '+layout.totalLateralM+' m bahçe damla hattı üzerinden hesaplandı.'
  });
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Servis vana grubu',Math.max(1, Math.ceil(drip.rowCount/4)),'adet','Bahçe bloklarını ayırmak için servis vanaları.', drip.exact ? {tag:'exact'} : {tag:'survey',approxHint:'Kesin servis vana adedi sıra blok planı ile netleşir.'});
  addBomItem(ctx.items,'Opsiyonel ekipmanlar','Gübreleme ünitesi',1,'set','Meyve bahçesinde gübre enjeksiyonu için tercih edilir.',{tag:'optional'});
}
function buildVineyardBOM(ctx){
  if(S.sulamaYontem==='yagmurlama'){
    // KURAL 1: Bağ + Yağmurlama → Asma altı Mikro-Yağmurlama
    addOrchardMicroSprinklerDistribution(ctx, {kind:'bag', headLabel:'Asma altı mikro-yağmurlama fıskiyesi'});
    return;
  }
  if(S.sulamaYontem==='salma'){
    buildFieldCropBOM(ctx);
    ctx.assumptions.push('Bağ alanında salma yöntem seçildiği için liste yüzey sulama mantığıyla oluşturuldu.');
    return;
  }
  const drip = getTreeLayoutModel('bag');
  addDripDistribution(ctx, drip, {
    pipeLabel:'Bağ damla laterali',
    lateralLabel:'Sıra lateral sayısı',
    perPlantLabel:'Omca başına damlatıcı',
    emitterNote:layout=>layout.plantCount+' omca üzerinden hesaplandı.',
    surveyOnInexact:true,
    summaryText:layout=>layout.rowCount+' bağ sırası, '+layout.plantCount+' omca ve '+layout.totalLateralM+' m bağ laterali üzerinden hesaplandı.'
  });
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Sıra vanası',Math.max(1, Math.ceil(drip.rowCount/4)),'adet','Bağ sıralarını bloklamak için.', drip.exact ? {tag:'exact'} : {tag:'survey',approxHint:'Kesin vana adedi sıra planıyla netleşir.'});
  addBomItem(ctx.items,'Filtrasyon ve kontrol','Basınç regülasyon grubu',1,'set','Bağ sisteminde eşit dağılım için önerilir.',{tag:'optional'});
}
function buildOliveBOM(ctx){
  if(S.sulamaYontem==='yagmurlama'){
    // KURAL 1: Zeytinlik + Yağmurlama → Seyrek bahçe Mikro-Yağmurlama
    addOrchardMicroSprinklerDistribution(ctx, {kind:'zeytinlik', headLabel:'Seyrek bahçe mikro-yağmurlama fıskiyesi'});
    return;
  }
  if(S.sulamaYontem==='salma'){
    buildFieldCropBOM(ctx);
    ctx.assumptions.push('Zeytinlikte salma yöntem seçildiği için liste yüzey sulama mantığıyla oluşturuldu.');
    return;
  }
  const drip = getTreeLayoutModel('zeytinlik');
  // KURAL 3: Zeytinlik + Damla → Kör (deliksiz) PE boru + Buton damlatıcı (online)
  // Kendinden delikli inline hat yerine açıkça kör boru + ağaç dibi online damlatıcı.
  addDripDistribution(ctx, drip, {
    pipeLabel:'Kör (deliksiz) PE lateral',
    lateralLabel:'Ağaç sırası laterali',
    emitterLabel:'Buton damlatıcı (online, basınç ayarlı)',
    perPlantLabel:'Ağaç başına buton damlatıcı',
    emitterNote:layout=>layout.plantCount+' ağaç × '+layout.emittersPerPlant+' adet 8 L/h buton damlatıcı.',
    pipeNote:layout=>'Deliksiz PE boru — ağaç diplerinde buton damlatıcı bağlanır. Damlatıcı aralığı 1.0 m.',
    surveyOnInexact:true,
    summaryText:layout=>layout.plantCount+' ağaç ve '+layout.totalLateralM+' m kör PE hattı üzerinden hesaplandı (ağaç başı '+layout.emittersPerPlant+' × 8 L/h buton damlatıcı).'
  });
  addBomItem(ctx.items,'Sulama dağıtım sistemi','Blok vana grubu',Math.max(1, Math.ceil(drip.rowCount/3)),'adet','Seyrek ağaçlı blokları ayırmak için.', drip.exact ? {tag:'exact'} : {tag:'survey',approxHint:'Kesin blok vana adedi ağaç gruplamasına göre netleşir.'});
}
function buildLandscapeBOM(ctx){
  if(S.sulamaYontem==='damla'){
    buildFieldCropBOM(ctx);
    ctx.assumptions.push('Peyzaj alanında damla yöntemi seçildiği için dağıtım listesi damla mantığıyla üretildi.');
    return;
  }
  addSprinklerDistribution(ctx, {
    headLabel:'Peyzaj sprinkler başlığı',
    connectorLabel:'Başlık bağlantı aparatı',
    approxHint:'Başlık açısı, kör alanlar ve vana kutuları saha planına göre netleşir.'
  });
}
function buildCustomBOM(ctx){
  if(S.sulamaYontem==='yagmurlama'){
    addSprinklerDistribution(ctx, {approxHint:'Özel düzende başlık yerleşimi saha keşfi ile netleşir.'});
    return;
  }
  if(S.sulamaYontem==='damla'){
    const drip = getCustomLayout();
    addDripDistribution(ctx, drip, {
      pipeLabel:'Özel düzen damla hattı',
      lateralLabel:'Manuel lateral sayısı',
      surveyOnInexact:true,
      summaryText:layout=>layout.rowCount+' manuel hat ve '+layout.totalLateralM+' m damla hattı üzerinden ön keşif listesi oluşturuldu.'
    });
    return;
  }
  buildFieldCropBOM(ctx);
}
function buildProductionSpecificBom(ctx){
  const map = {
    tarla:buildFieldCropBOM,
    sebze:buildVegetableBOM,
    meyve:buildOrchardBOM,
    bag:buildVineyardBOM,
    zeytinlik:buildOliveBOM,
    peyzaj:buildLandscapeBOM,
    ozel:buildCustomBOM
  };
  const fn = map[S.uretimTipi] || buildFieldCropBOM;
  fn(ctx);
}
function buildBomForScenario(senaryo, zon){
  const geom = getFieldGeometry();
  const items = [];
  const warnings = [];
  const assumptions = [];
  const pumpDia = choosePumpDiameter(senaryo);
  const anaHatBase = (S.uzakNokta || 150);
  let anaHatM = anaHatBase * (senaryo.nKuyu===1 ? 1 : senaryo.nKuyu===2 ? 1.5 : 2.0) * 1.1;
  if(senaryo.tipi==='depolu') anaHatM += 20;
  if(senaryo.tipi==='zonlu') anaHatM *= 1.08;
  anaHatM = round1(anaHatM);
  const isSolarEnergy = S.sistemTercih === 'solar' || S.sistemTercih === 'gunes';
  const isSebequeOnly = S.sistemTercih === 'sebeke';
  const isHibrit = S.sistemTercih === 'hibrit';
  // chkSebeke() ile tutarlı: hibrit/sebeke tercihinde sebekeDurum'dan bağımsız şebeke var kabul edilir
  const hasGridLine = isSebequeOnly || isHibrit;
  const trafoInputM = Number(S.trafoMesafe) || 0;
  const effectiveTrafoM = hasGridLine ? (trafoInputM > 0 ? trafoInputM : 25) : 0;
  const panoMesafe = Number(S.panelWellDistance) > 0 ? Number(S.panelWellDistance) : 25;   // elektrik aracıyla aynı varsayılan (K-26)
  // Kuyu içi motor kablosu: motor → kuyu ağzı (askı derinliği) + kuyu başı/ek payı 4 m, %5 fire.
  const kabloEach = round1((senaryo.pompaDer + 4) * 1.05);
  const toplamPompaKablosu = round1(kabloEach * senaryo.nKuyu);
  const sahaEnerjiKablosuM = round1(Math.max(
    18,
    ((panoMesafe + 8) * Math.max(1, senaryo.nKuyu)) + (senaryo.nKuyu>1 ? ((S.kuyuMesafe||0) * 0.35) : 0)
  ));
  const sahaEach = sahaEnerjiKablosuM / senaryo.nKuyu;
  // Motor akımı elektrik aracıyla aynı: P1 = P2 / η(dalgıç motor), 400 V, cosφ 0,85 (K-26). Eski: η 0,88, 380 V (akım düşük çıkıyordu).
  // K-29: sulama aracı elektrik aracının etiket akımı / cosφ / faz kalıntısını okumaz (senaryo.motorAkimA tahminidir).
  const _ma = typeof motorAkimTahmini === 'function' ? motorAkimTahmini(senaryo.secPompGuc, senaryo.motorFaz || 'tri', 0) : null;
  const _etiketA = 0;
  const motorOpts = {nominalA:(_ma ? _ma.I : 0), cosfi:_ma ? _ma.cosfi : 0.85, phase:senaryo.motorFaz || 'tri',
    estimatedText:!_etiketA && _ma ? 'P1 = ' + String(senaryo.secPompGuc).replace('.', ',') + ' / ' + String(+_ma.eta.toFixed(2)).replace('.', ',') + ' = ' + String(+_ma.pinKw.toFixed(2)).replace('.', ',') + ' kW, ' + _ma.U + ' V, cosφ ' + String(_ma.cosfi).replace('.', ',') + ' (tipik)' : ''};
  const effectiveZones = Math.max(1, zon?.zon || S.hatSayisi || 1);
  const needsZoning = effectiveZones>1;
  const pipeDisplay = senaryo.boru.d_mm + ' mm';
  const pipeTechNote = senaryo.boru.ic_mm ? ' (ic cap ~' + senaryo.boru.ic_mm + ' mm)' : '';
  const kolektorEk = needsZoning ? effectiveZones : Math.max(1, S.hatSayisi||1);
  const elbow = Math.max(2, senaryo.nKuyu*2 + (senaryo.tipi==='depolu'?2:0));
  const tee = Math.max(1, (senaryo.nKuyu-1) + (needsZoning?Math.max(1, effectiveZones-1):0) + (senaryo.teslim==='depo'?1:0));
  const reducer = Math.max(1, senaryo.nKuyu + (needsZoning?1:0));
  const rakor = Math.max(2, senaryo.nKuyu*2 + kolektorEk);
  const flans = senaryo.boru.d_mm>=100 || senaryo.secPompGuc>=11 ? Math.max(2, senaryo.nKuyu*2) : senaryo.nKuyu;
  const elektrikKategori = 'Elektrik ve enerji';
  const totalPipeM = {main:anaHatM, irrigation:0};
  let kolonSema = null;
  let mainEquipment = [
    senaryo.nKuyu + ' adet pompa',
    pipeDisplay + ' ana hat',
    (S.sulamaYontem==='yagmurlama' ? 'sprinkler ekipmanı' : S.sulamaYontem==='damla' ? 'damla boru sistemi' : 'yüzey dağıtım ekipmanı')
  ];
  const ctx = {senaryo, zon, geom, items, warnings, assumptions, totalPipeM, mainEquipment};

  // Premium mod notları — Uzun Ömürlü veya Yüksek Verimli seçiliyse ekipman kalitesi vurgulanır
  const _isPremium   = (typeof isPremiumMode==='function')  ? isPremiumMode()   : false;
  const _isUzunOmur  = (typeof isUzunOmurMode==='function') ? isUzunOmurMode()  : false;
  const _isVerimli   = (typeof isVerimliMode==='function')  ? isVerimliMode()   : false;
  const _isMaliyet   = (typeof isMaliyetMode==='function')  ? isMaliyetMode()   : false;
  const pompaNot = senaryo.secPompGuc+' kW / '+senaryo.pompHP+' HP · '+pumpDia.value +
    (_isVerimli  ? ' · Yüksek verimli sınıf pompa (η≥70%) tercih edilmelidir.'  : '') +
    (_isUzunOmur ? ' · Paslanmaz gövde ve IE3 motor sınıfı önerilir.'           : '') +
    (_isMaliyet  ? ' · Standart ekonomik sınıf pompa.'                          : '');
  addBomItem(items,'Pompa ve kuyu ekipmanları','Dalgıç pompa',senaryo.nKuyu,'adet',pompaNot,pumpDia.approx?{approx:true}:{});
  addBomItem(items,'Pompa ve kuyu ekipmanları','Check valve (çekvalf)',senaryo.nKuyu,'adet','Her pompa çıkışına 1 adet.');
  addBomItem(items,'Pompa ve kuyu ekipmanları','Kuru çalışma koruma',senaryo.nKuyu,'adet',S.kurumaRisk==='var' || senaryo.kuyuTabanSinir ? 'Zorunlu öneri.' : 'Pompa güvenliği için önerilir.', (S.kurumaRisk==='var'||senaryo.kuyuTabanSinir)?{}:{optional:true});
  addBomItem(items,'Pompa ve kuyu ekipmanları','Seviye elektrodu',senaryo.teslim==='depo' ? Math.max(1, senaryo.nKuyu) : senaryo.nKuyu,'adet',senaryo.teslim==='depo' ? 'Depo ve kuyu seviyesini izlemek için.' : 'Kuyu izleme için opsiyonel.', senaryo.teslim==='depo'?{}:{optional:true});
  // Kuyu içi kolon (basma) borusu, kuyu başı askı seti ve kablo ek seti
  if(senaryo.kolon){
    const kolonM = round1((senaryo.pompaDer + 1) * senaryo.nKuyu);
    addBomItem(items,'Pompa ve kuyu ekipmanları','Kuyu kolon borusu PE100 PN16 Ø'+senaryo.kolon.od,kolonM,'m',
      'Pompa çıkışından kuyu ağzına. Ø'+senaryo.kolon.od+' (iç ~'+senaryo.kolon.id+' mm), hız '+senaryo.kolon.v+' m/s, sürtünme + çekvalf kaybı '+senaryo.kolon.lossM+' metre.',
      {priceKey:'kolonBoru'+senaryo.kolon.od, labor:{type:'pipe', meters:kolonM}});
  }
  addBomItem(items,'Pompa ve kuyu ekipmanları','Kuyu başı kapağı + paslanmaz askı halatı',senaryo.nKuyu,'set',
    'Kuyu ağzı kapağı, kablo rakoru ve pompa askı halatı (AISI 304, ~'+Math.round(senaryo.pompaDer+3)+' m).',{priceKey:'kuyuBasiSet'});
  addBomItem(items,'Pompa ve kuyu ekipmanları','Dalgıç kablo ek seti (reçineli)',senaryo.nKuyu,'set',
    'Motor kablosu ile kuyu içi kablonun su geçirmez eki.',{priceKey:'kabloEkSeti'});

  const pipeMaterial = {hdpe:'HDPE',pvc:'PVC',galvaniz:'Galvaniz'}[S.boruTip] || 'HDPE';
  addBomItem(items,'Ana boru hattı',pipeMaterial+' ana boru '+pipeDisplay,anaHatM,'m','Ana hat uzunluğu + %10 fire.'+pipeTechNote);
  if(pipeMaterial==='HDPE') addBomItem(items,'Ana boru hattı','PVC alternatif '+pipeDisplay,anaHatM,'m','Saha ve montaj koşuluna göre opsiyon.',{optional:true});
  addBomItem(items,'Ana boru hattı','Dirsek',elbow,'adet','Ana hat dönüş ve kuyu çıkışları için yaklaşık adet.',{approx:true,approxHint:'Fitting sayısı saha yerleşimine göre netleşir.'});
  addBomItem(items,'Ana boru hattı','T parçası',tee,'adet','Kolektör ve hat ayrımları için yaklaşık adet.',{approx:true,approxHint:'Kolektör yerleşimi netleşince adet revize edilir.'});
  addBomItem(items,'Ana boru hattı','Redüksiyon',reducer,'adet','Pompa çıkışı ve vana geçişleri için.',{approx:true,approxHint:'Çap geçişleri saha bağlantısına göre kesinleşir.'});
  addBomItem(items,'Ana boru hattı','Rakor',rakor,'adet','Servis bağlantıları için.',{approx:true,approxHint:'Servis bağlantı noktaları projede netleşir.'});
  addBomItem(items,'Ana boru hattı','Flanş',flans,'adet','Sökülebilir bağlantı noktaları için.',{approx:true,approxHint:'Montaj detayına göre flanş adedi değişebilir.'});

  buildProductionSpecificBom(ctx);

  const reguGerekli = ['sinir','yuksek','kritik'].includes(senaryo.basincDurum);
  // KURAL 4: Salma sulamada tarla içi ince filtre grupları listeden çıkarılır.
  // (Disk/Kum filtre kalemleri salma seçildiğinde listede HİÇ görünmez —
  //  kullanıcı daha sonra damla/yağmurlamaya geçerse BOM yeniden üretilir.)
  if(S.sulamaYontem !== 'salma'){
    addBomItem(items,'Filtrasyon ve kontrol','Kum filtre',1,'set',
      S.sulamaYontem==='damla' ? 'Damla sistemde önerilir.' : 'Su kalitesi yüksek değilse eklenir.',
      S.sulamaYontem==='damla'?{}:{optional:true});
    addBomItem(items,'Filtrasyon ve kontrol','Disk filtre',1,'set','Ana filtrasyon hattı.',{});
  }
  addBomItem(items,'Filtrasyon ve kontrol','Küresel vana',Math.max(2, senaryo.nKuyu + kolektorEk + (senaryo.teslim==='depo'?2:0)),'adet','Kuyu, kolektör ve servis ayırma vanaları.',{approx:true,approxHint:'Vana adedi saha kolektör planına göre netleşir.'});
  addBomItem(items,'Filtrasyon ve kontrol','Kelebek vana',senaryo.boru.d_mm>=110 ? Math.max(1, senaryo.nKuyu) : 1,'adet',senaryo.boru.d_mm>=110 ? 'Ana hat izolasyonu için.' : 'İsteğe bağlı büyük çap vana.', senaryo.boru.d_mm>=110?{}:{optional:true});
  addBomItem(items,'Filtrasyon ve kontrol','Manometre',Math.max(2, senaryo.nKuyu),'adet','Pompa çıkışı ve filtre sonrası ölçüm.');
  addBomItem(items,'Filtrasyon ve kontrol','Basınç regülatörü',reguGerekli ? Math.max(1, senaryo.nKuyu) : 1,'adet',reguGerekli ? 'Basınç yüksek/sınırda olduğu için önerilir.' : 'Gerekirse eklenir.', reguGerekli?{}:{optional:true});
  addBomItem(items,'Filtrasyon ve kontrol','Debimetre',senaryo.nKuyu>1 || S.araziDonum>30 ? 1 : 1,'adet',senaryo.nKuyu>1 || S.araziDonum>30 ? 'İzleme için önerilir.' : 'Opsiyonel ölçüm ekipmanı.', senaryo.nKuyu>1 || S.araziDonum>30 ? {} : {optional:true});

  // ── ENERJİ MALZEMELERİ ─────────────────────────────────────────────────────────────────────────
  // Durum 1: Sadece güneş (solar/gunes + sebekeDurum=yok)
  // Durum 2: Sadece şebeke (sistemTercih=sebeke) → ADP + trafo kablosu
  // Durum 3: Hibrit → her iki grubun malzemeleri + hibrit kontrol
  // Durum 4: Yerel şebeke var + solar → Durum 1 + 2 birlikte

  // ── Ortak yardımcı hesaplar ──


  // ─── ELEKTRİK MALZEMELERİ ────────────────────────────────────────────────────────────────────
  // Tam sistem ve "yalnız elektrik" teklifi aynı fonksiyonu kullanır (aynı kesit, aynı kalemler).
  // GES DC hattı elektrik aracıyla aynı: dizi → sürücü mesafesi (girilmezse 15 m), kesit dcCableSelect ile (K-26).
  // Kablo kesiti gerilim düşümüyle seçilir; eski "uzun ömür = bir üst kesit" kuralı kaldırıldı (12.12.2026: Uzun ömür fiyat kademesidir, K-23).
  const _gesVar = isSolarEnergy || isHibrit;
  const dcRunM = _gesVar ? (Number(S.dcMesafe) > 0 ? Number(S.dcMesafe) : 15) : 0;
  if(_gesVar && senaryo.toplamP > 0 && typeof dcCableSelect === 'function'){ senaryo.dcRunM = dcRunM; senaryo.dcCable = dcCableSelect(senaryo.ns, senaryo.strings, dcRunM, senaryo.pW); }
  const elec = addElectricalBom(items, senaryo, {
    wellEachM:kabloEach, surfaceEachM:sahaEach, sahaToplamM:sahaEnerjiKablosuM, panoMesafe,
    trafoInputM, effectiveTrafoM, hasGridLine, isSolar:_gesVar, isHibrit,
    motorOpts, uzunOmur:false, verimli:_isVerimli, maliyet:_isMaliyet, mainEquipment, warnings,
    dcRunM, motorCableTotalM:senaryo.nKuyu === 1 ? panoMesafe + 8 + kabloEach : undefined
  });
  const kolonHesap = elec.kolonHesap;
  const isAl = elec.isAl;
  const kabloTipAdi = elec.kabloTipAdi;

  // ── KOLON ŞEMASI / TEK HAT ÖZETI ──────────────────────────────────────────────────────────────
  (function buildKolonSema(){
    const hasGrid  = hasGridLine;
    const hasSolar = isSolarEnergy || isHibrit;
    const yontem   = S.sulamaYontem === 'yagmurlama' ? 'Sprinkler başlıkları' : S.sulamaYontem === 'damla' ? 'Damla lateralleri' : 'Yüzey dağıtım hattı';
    const mode = hasSolar && hasGrid ? 'hibrit' : hasSolar ? 'solar' : 'sebeke';
    const cableText = hasGrid
      ? '4×' + (kolonHesap ? kolonHesap.kesit : 95) + ' mm² ' + (isAl ? 'Al' : 'Cu') + ' ' + kabloTipAdi
      : '';
    const energySources = [];
    let mergeNode = null;
    let energyFlow = [];

    if(mode === 'hibrit'){
      energySources.push(
        { label:'Trafo / Şebeke', meta:cableText + ' · ADP girişi' },
        { label:'Solar Panel Dizisi', meta:senaryo.totKwp + ' kWp · ' + senaryo.toplamP + ' adet' }
      );
      mergeNode = { label:'Ana Dağıtım Panosu (ADP)', meta:'Şebeke + solar AC toplama ve ana koruma' };
      energyFlow = [
        { label:'Pompa Panosu', meta:'TMŞ + faz koruma + RCD' },
        { label:'Dalgıç Pompa', meta:senaryo.secPompGuc + ' kW' }
      ];
    } else if(mode === 'solar'){
      energyFlow = [
        { label:'Solar Panel Dizisi', meta:senaryo.totKwp + ' kWp · ' + senaryo.toplamP + ' adet' },
        { label:'DC Koruma', meta:'String sigorta + parafudr' },
        { label:'Pompa İnverteri', meta:senaryo.invKW + ' kW · MPPT sürücü' },
        { label:'Pompa Panosu', meta:'TMŞ + faz koruma + RCD' },
        { label:'Dalgıç Pompa', meta:senaryo.secPompGuc + ' kW' }
      ];
    } else {
      energyFlow = [
        { label:'Trafo / Şebeke', meta:cableText || 'AC giriş hattı' },
        { label:'Ana Dağıtım Panosu (ADP)', meta:'Giriş izolasyonu + ana koruma' },
        { label:'Pompa Panosu', meta:'TMŞ + kontaktör + termik + RCD' },
        { label:'Dalgıç Pompa', meta:senaryo.secPompGuc + ' kW' }
      ];
    }

    const waterFlow = [
      { label:'Kuyu', meta:'Su kaynağı' },
      { label:'Dalgıç Pompa', meta:senaryo.secPompGuc + ' kW' },
      { label:'Çekvalf', meta:'Geri kaçışı önler' },
      { label:'Ana Hat', meta:pipeMaterial+' DN' + senaryo.boru.d_mm + pipeTechNote },
      { label:'Filtre Grubu', meta:'Kum + disk filtrasyon' }
    ];
    if(senaryo.tipi==='depolu' || senaryo.teslim==='depo'){
      waterFlow.push({ label:'Depo', meta:'Tampon hacim / ara depolama' });
    }
    if(senaryo.tipi==='zonlu' || (zon && zon.zon > 1)){
      waterFlow.push({ label:'Zon Vanaları', meta:(zon?.zon || 1) + ' zon' });
    }
    waterFlow.push({ label:yontem, meta:'Saha dağıtım sonu' });

    kolonSema = {
      mode,
      modeLabel: mode === 'hibrit' ? 'Hibrit kolon şeması' : mode === 'solar' ? 'Solar kolon şeması' : 'Şebeke kolon şeması',
      modeNote: mode === 'hibrit'
        ? 'Şebeke ve güneş aynı ana dağıtım panosunda birleşir.'
        : mode === 'solar'
          ? 'Enerji akışı DC taraftan inverter üzerinden pompaya iner.'
          : 'Enerji akışı şebekeden doğrudan pano ve pompa hattına ilerler.',
      energySources,
      mergeNode,
      energyFlow,
      waterFlow,
      grounding: {
        title:'Topraklama ve koruma',
        note:'Islak ortam, kaçak akım ve yıldırım etkileri için topraklama ihmal edilmez.',
        tags:[
          '16 mm² bakır topraklama kablosu',
          'Bakır / galvaniz çubuk (min 1.5 m)',
          'IEC 60364-4-41',
          'IEC 62305'
        ]
      }
    };
    assumptions.push('Kolon / tek hat şeması seçili çözüm için ayrı panelde ön keşif seviyesinde gösterildi.');
  })();
  // ─────────────────────────────────────────────────────────────────────────────────────────────

  if(senaryo.tipi==='depolu' || senaryo.teslim==='depo'){
    const tankM3 = estimateTankVolume(senaryo);
    addBomItem(items,'Opsiyonel ekipmanlar','Depo',tankM3,'m³','Tampon hacim için önerilen ön boyut.',{tag:'survey',approxHint:'Kesin depo hacmi kullanım senaryosu ve saha yerleşimiyle netleşir.'});
    addBomItem(items,'Opsiyonel ekipmanlar','Şamandıra',1,'adet','Depo dolum kontrolü.');
    addBomItem(items,'Opsiyonel ekipmanlar','Seviye sensörü',1,'adet','Depo izleme için.');
    addBomItem(items,'Opsiyonel ekipmanlar','Otomasyon',1,'set','Pompa ve depo senkronu için.',{tag:'optional'});
    if(senaryo.booster){
      const b = senaryo.booster;
      addBomItem(items,'Pompa ve kuyu ekipmanları','Hidrofor / yüzey pompası (depo → bahçe)',1,'adet',
        b.motorKw+' kW · '+b.Q+' ton/saat, '+b.H+' metre. Depo en düşük su seviyesi tarla girişinden '+senaryo.depoKotuM+' m yüksek; gerekli uç basıncı için yetmediğinden eklendi. '+b.note,
        {priceKey:'boosterPump', labor:{type:'boosterPump'}});
      addBomItem(items,'Pompa ve kuyu ekipmanları','Check valve (çekvalf)',1,'adet','Hidrofor çıkışı.');
      addBomItem(items,'Filtrasyon ve kontrol','Küresel vana',2,'adet','Hidrofor emiş ve basma ayırma vanaları.');
      mainEquipment.push('hidrofor '+b.motorKw+' kW');
    } else if(senaryo.depolu){
      assumptions.push('Depo en düşük su seviyesi tarla girişinden '+senaryo.depoKotuM+' m yüksek kabul edildi; bu kot uç basıncını karşıladığı için ikinci pompa eklenmedi.');
    }
    warnings.push('Kuyu debisi düşükse depolu çözüm, günlük kullanımı daha rahat hale getirir.');
    mainEquipment.push('depo ve seviye kontrolü');
  }
  if(needsZoning){
    const zonMeta = zon.tip==='tahmini' ? {approx:true,approxHint:'Zon adedi detaylı proje ile netleşir.'} : {};
    addBomItem(items,'Opsiyonel ekipmanlar','Zon vanası',Math.max(2, zon.zon),'adet','Her bölüm için kontrol vanası.',zonMeta);
    addBomItem(items,'Opsiyonel ekipmanlar','Zon kolektörü',1,'set','Bölümlü sulama için manifold. T parçası, rakor ve küresel vanası ana boru ve filtrasyon satırlarında zon sayısına göre fiyatlandı.',zonMeta);
    addBomItem(items,'Opsiyonel ekipmanlar','Otomasyon',1,'set','Zon sıralaması için önerilir.',{tag:'optional'});
    warnings.push('Zonlu sistemde vana sayısı artar; fakat pompa daha rahat çalışır.');
    mainEquipment.push(zon.zon+' adet zon vanası');
  }
  if(zon.autoAdjusted){
    assumptions.push('Girilen zon degeri yerine hidrolik olarak minimum ' + zon.zon + ' zon esas alindi.');
  }
  if(senaryo.nKuyu>1){
    warnings.push(senaryo.nKuyu+' kuyu sisteminde pompa, pano ve kablo adedi artar.');
  }
  if(reguGerekli){
    warnings.push('Bu sistemde basınç yüksek olduğu için regülatör önerilir.');
  }
  if(!S.kuyuDebi){
    assumptions.push('Kuyu debisi bilinmediği için su verme güveni saha verisiyle netleşir.');
  }
  // Hedef seçimi rapor notu
  if(_isPremium){
    var _hedefAd = [];
    if(_isUzunOmur) _hedefAd.push('Uzun Ömürlü');
    if(_isVerimli)  _hedefAd.push('Yüksek Verimli');
    assumptions.push('Sistem hedefi: '+_hedefAd.join(' + ')+'. Kablo kesitleri, pompa ve panel sınıfı premium standarda göre seçilmiştir. Malzeme listesindeki notlar incelenmelidir.');
  } else if(_isMaliyet){
    assumptions.push('Sistem hedefi: Maliyet Odaklı. Standart ekipman seçilmiştir; uzun vadeli işletme maliyetleri değerlendirilmelidir.');
  }
  if(S.sulamaYontem==='yagmurlama' && !getSprinklerLayoutModel().exact){
    assumptions.push(isLandscapeProduction() ? 'Peyzaj başlık hesabı ön kabul ile üretildi.' : 'Sprinkler hesabında standart grid varsayıldı.');
  }
  if(S.sulamaYontem==='damla' && !getDripLayoutModel().exact){
    assumptions.push(isTreeBasedProduction()
      ? getProductionTypeName() + ' için damla listesi ön kabul ile üretildi.'
      : S.uretimTipi==='ozel'
        ? 'Özel düzen ön keşif seviyesiyle listelendi.'
        : 'Damla sistem hesabında standart yerleşim varsayımı kullanıldı.'
    );
  }
  if(!S.trafoMesafe && hasGridLine){
    assumptions.push('Trafo/pano mesafesi girilmediği için 25 m enerji kablosu varsayıldı.');
  }

  const approxCount = items.filter(i=>i.tag==='approx' || i.tag==='survey').length;
  const totalPipe = round1(totalPipeM.main + totalPipeM.irrigation);
  const smartOverride = (typeof getSmartOverride==='function') ? getSmartOverride() : { applied:false };
  if(smartOverride.applied){
    // Override uygulandığında varsayımlara da kısa bir not düş (ama uzun metin UI panelinde gösterilecek)
    assumptions.unshift('Akıllı karar motoru: "'+smartOverride.originalMethod+'" → "'+smartOverride.newStandard+'" olarak revize edildi.');
  }
  return {
    scenario:senaryo,
    zon,
    items,
    groups:groupBomItems(items),
    warnings:uniqueScenarioRefs(warnings),
    assumptions:uniqueScenarioRefs(assumptions),
    kolonSema,
    override:smartOverride,
    summary:{
      pumpText:senaryo.nKuyu+' pompa · '+senaryo.secPompGuc+' kW/pompa'+(senaryo.nKuyu>1?' · toplam '+senaryo.toplamKW+' kW':''),
      pipeText:totalPipe+' m toplam boru',
      mainEquipment:mainEquipment.slice(0,4),
      mainPipe:anaHatM,
      totalPipe,
      approxCount,
      statusText:isTreeBasedProduction() && S.sulamaYontem==='damla' && approxCount>0
        ? 'Malzeme listesi ön kabul ile oluşturuldu. Ağaç / sıra planı ile kesinleşir.'
        : S.uretimTipi==='ozel'
          ? 'Malzeme listesi ön keşif seviyesinde oluşturuldu.'
          : approxCount>0 ? 'Malzeme listesi oluşturuldu. Bazı kalemler yaklaşık veya keşifle netleşir etiketi taşıyor.' : 'Malzeme listesi oluşturuldu.'
    }
  };
}

/* –– TEMEL HESAP FONKSİYONLARI –––––––––––––––––––––––––––––––––––––– */
function secBoruCap(Q_m3s){
  const stdCaps = Object.keys(BORU_IC).map(v=>parseInt(v,10)).sort((a,b)=>a-b);
  if(S.boruCap){
    const disCap = parseInt(S.boruCap,10);
    const icCap = BORU_IC[disCap] || disCap;
    return {d_mm:disCap, ic_mm:icCap, d_m:icCap/1000};
  }
  // Akademik hız kuralı: Vmax=1.5 m/s, hedef hız %80 kapasite = 1.2 m/s
  const r=Math.sqrt(Q_m3s/(Math.PI*1.2));
  const ihtiyacIcCap = r*2*1000;
  let disCap = stdCaps.find(cap=>(BORU_IC[cap]||cap)>=ihtiyacIcCap) || stdCaps[stdCaps.length-1];
  let icCap = BORU_IC[disCap] || disCap;
  // Akademik ek kural: seçilen çapla 100m'deki hat kaybı >3 mSS ise bir üst çap seç
  // (pompa boğulmasın, enerji verimi korunsun)
  if(Q_m3s > 0){
    const d_m = icCap/1000;
    const kayip100m = (10.67 * 100 * Math.pow(Q_m3s,1.852)) /
                      (Math.pow(140, 1.852) * Math.pow(d_m, 4.87));  // mSS/100m
    if(kayip100m > 3.0){
      const idx = stdCaps.indexOf(disCap);
      if(idx >= 0 && idx < stdCaps.length-1){
        disCap = stdCaps[idx+1];
        icCap = BORU_IC[disCap] || disCap;
      }
    }
  }
  return {d_mm:disCap, ic_mm:icCap, d_m:icCap/1000};
}
// Filtre grubu tasarım kaybı (bar). Filtre yıkama farkı (~0,5 bar) ile çalışılacağı kabul edilir:
// damla = kum + disk filtre, yağmurlama = disk filtre. Salmada filtre yoktur.
function getFilterLossBar(){
  if(S.sulamaYontem==='damla') return 0.5;
  if(S.sulamaYontem==='yagmurlama') return 0.3;
  return 0;
}
// Pompa askı derinliği: dinamik seviyenin 5 m altı, ama kuyu dibinin en az 1 m üstü.
function getPumpSettingDepth(ds){
  const kd = Number(S.kuyuDerinlik)||0;
  const hedef = ds + 5;
  if(kd > ds) return Math.min(hedef, Math.max(ds, kd - 1));
  return hedef;
}
function hatKayipHW(Q_m3s,d_m,L){
  if(!Q_m3s||!d_m||!L) return 0;
  const hazenC = {hdpe:140,pvc:150,galvaniz:120}[S.boruTip] || 140;
  const eqLen = L * 1.15;
  const majorBar = (10.67*eqLen*Math.pow(Q_m3s,1.852))/(Math.pow(hazenC,1.852)*Math.pow(d_m,4.87))/10.2;
  const velocity = (4 * Q_m3s) / (Math.PI * Math.pow(d_m,2));
  const minorBar = ((2.5 * Math.pow(velocity,2)) / (2 * 9.81)) / 10.2;
  return round1(majorBar + minorBar);
}

// Lateral hat kaybı — damla/yağmurlama laterali boyunca sürtünme
// Eşit aralıklı, eşit debili çıkışlar için Christiansen kayıp katsayısı.
function hatKayipLateralHW(Q_input_m3h, d_inner_mm, L_m, outlets){
  if(!Q_input_m3h || !d_inner_mm || !L_m) return 0;
  const inletFlow = Q_input_m3h / 3600;
  const n = Math.max(1, outlets || 0);
  const factor = outlets > 0 ? (n === 1 ? 1 : 1/2.852 + 1/(2*n) + Math.sqrt(0.852)/(6*n*n)) : 0.36;
  const d_m = d_inner_mm / 1000;
  const hazenC = 140;                                  // damla boruları HDPE
  const majorBar = (10.67 * L_m * factor * Math.pow(inletFlow, 1.852)) /
                   (Math.pow(hazenC, 1.852) * Math.pow(d_m, 4.87)) / 10.2;
  return round1(majorBar);
}

// Lateral boru iç çap tablosu (mm) — yaygın damla/sprinkler lateral boyutları
function getLateralInnerDiameter(yontem){
  // Damla inline/online: genelde DN16 (iç ~13.6mm) veya DN20 (iç ~16mm)
  // Yağmurlama lateral: DN32-50 arası; mikro-sprinkler DN20-25
  if(yontem==='damla') return 13.6;         // DN16
  if(yontem==='yagmurlama') return 27.4;    // DN32 (sık kullanılan tarla lateral)
  return 0;
}
function secPomp(kW, basmaYukM){
  // İki koşullu seçim: (1) motor gücü yeterli olsun, (2) pompanın o TDH'ye çıkma kapasitesi olsun.
  // basmaYukM undefined ise eski davranış (sadece kW).
  const tdhTable = (typeof STD_POMP_TDH!=='undefined') ? STD_POMP_TDH : null;
  for(const g of STD_POMP){
    if(g < kW) continue;                           // motor gücü yetmiyor
    if(basmaYukM && tdhTable && tdhTable[g]){
      // %10 güvenlik payı — pompa BOP'a yakın çalışsın (eski %15 fazla overshoot yaratıyordu)
      if(tdhTable[g] * 0.90 < basmaYukM) continue;
    }
    return g;
  }
  return 75;
}
function secInv(kW){ return STD_INV.find(g=>g>=kW)||110; }
/* Solar pompa sürücüsü seçimi akımla (11.12.2026): anma çıkış akımı ≥ motor akımı × 1,05 ve anma gücü ≥ motor gücü.
   Tipik 380–400 V sürücü akımları (ör. INVT GD200A 5R5 14 A / 7R5 18,5 A; Mexxsun 5,5 kW 14 A). Model seçilince kendi verisiyle teyit. */
const SOLAR_DRIVE_I = {0.75:2.5,1.5:4.2,2.2:5.5,4:9.5,5.5:14,7.5:18.5,11:25,15:32,18.5:38,22:45,30:60,37:75,45:92,55:115,75:150,90:180,110:215};
function selectDriveKw(motorKw, motorA){
  const I = motorA > 0 ? motorA : motorCurrentEstimate(motorKw);
  // Güvenli taraf (burak, 11.12.2026): motorun kendi kademesinin BİR ÜST kademesi (dalgıç motor akımı, uzun kablo, sıcaklık derating)
  const ks = Object.keys(SOLAR_DRIVE_I).map(Number).sort((a,b)=>a-b);
  const hedef = typeof surucuHedefKw === 'function' ? surucuHedefKw(motorKw) : motorKw * 1.2;
  const bi = ks.findIndex(kw => kw >= hedef - 1e-9);
  const k = bi < 0 ? 0 : ks.slice(bi).find(kw => SOLAR_DRIVE_I[kw] >= I * 1.05);
  return k || secInv(motorKw * 1.1);
}
function getDin(){
  if(S.dmod==='biliyorum') return S.dinamikSu;
  return S.statikSu>0 ? +(S.statikSu*1.3).toFixed(1) : 0;
}

/* ══════════════════════════════════════════════════════════════════════════════════════════════
   KABLO SEÇİMİ (10.12.2026 revizyonu)
   Her hat ayrı hesaplanır: trafo/şebeke → pano (besleme), pano → kuyu ağzı (NYY, toprak içi),
   kuyu ağzı → motor (H07RN-F 4G, su içi). Kesit; akım taşıma (Iz ≥ 1,15·In), gerilim düşümü
   (trafo→motor toplam ≤ %5, pompa devresi ≤ %3) ve yol alma (DOL'de ~6·In) kontrolüyle seçilir.
   Fiyat eşleştirmesi ekrandaki yazıdan değil, satırın `cable` alanından (tip, damar, kesit, iletken) yapılır.
   ══════════════════════════════════════════════════════════════════════════════════════════════ */
const CABLE_SECTIONS = [1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240];
// Iz (A), 30 °C, 3 yüklü damar. H07RN-F: serbest hava / su içi (HD 516 / VDE 0298-4 tablo 11 sütun 2).
// NYY Cu ve NAYY Al: toprak içinde doğrudan gömülü (IEC 60364-5-52 B.52.3, D2 yöntemi, PVC).
const CABLE_IZ = {
  'H07RN-F': {1.5:23,2.5:30,4:41,6:53,10:74,16:99,25:131,35:162,50:202,70:250,95:301,120:352},
  'NYY':     {1.5:19,2.5:24,4:33,6:41,10:54,16:70,25:92,35:110,50:130,70:162,95:193,120:220,150:246,185:278,240:320},
  'NAYY':    {16:53,25:69,35:83,50:99,70:122,95:148,120:169,150:189,185:214,240:250}
};
// Toprak içinde boruda (D1 yöntemi): "Mevcut borudan çekilecek" seçilince kullanılır. Değerler mpa/material.js tablosuyla aynıdır.
const CABLE_IZ_BORU = {
  'NYY':     {1.5:18,2.5:24,4:30,6:38,10:50,16:64,25:82,35:98,50:116,70:143,95:169,120:192,150:217,185:243,240:280},
  'NAYY':    {16:50,25:64,35:77,50:91,70:112,95:132,120:150,150:169,185:190,240:218}
};
// Hattın akım tablosu: havai hatta ve dalgıç kabloda boru seçimi etkisizdir.
function cableIzTablo(type, havai){
  return !havai && S.kabloGuzergah === 'boru' && S.hatTip !== 'havai' && CABLE_IZ_BORU[type] || CABLE_IZ[type] || {};
}
const CABLE_RHO = {Cu:0.0225, Al:0.036};   // Ω·mm²/m, ~70 °C işletme sıcaklığı
// K-35: monofaze devrede 3 damar (L, N, PE). 3 damarın liste fiyatı yalnız NYY ≤ 16 mm² ve H07RN-F ≤ 25 mm²'de var; üstünde
// 4 damar alınır (bir damar yedek kalır, güvenli taraf) ve fiyatsız satır oluşmaz.
function monoDamar(type, section){ return (type === 'NYY' && section <= 16) || (type === 'H07RN-F' && section <= 25) ? 3 : 4; }
function cableSpec(type, section, cores){
  const material = type === 'NAYY' ? 'Al' : 'Cu';
  // Kuyu içi su altı kablosu ekranda H07RN8-F (su altı tipi) olarak yazılır; dahili anahtar H07RN-F kalır (fiyat ve akım tabloları bu anahtarla eşleşir).
  const tipAdi = type === 'H07RN-F' ? 'H07RN8-F' : type;
  return {type, cores: cores || 4, section, material, label: (cores||4)+'×'+String(section).replace('.',',')+' mm² '+material+' '+tipAdi};
}
function motorCurrent(kW, opts){
  const o = opts || {};
  if(o.nominalA > 0) return o.nominalA;
  // Etiket cosφ girildiyse (isteğe bağlı) aynı verim kabulüyle onu kullan; yoksa tipik 0,85.
  const cf = o.cosfi > 0.5 && o.cosfi <= 1 ? o.cosfi : 0.85;
  if(o.phase === 'mono') return kW * 1000 / (230 * 0.75 * cf);
  return motorCurrentEstimate(kW) * 0.85 / cf;
}
function voltageDropPct(I, L, section, material, phase){
  const rho = CABLE_RHO[material] || CABLE_RHO.Cu;
  if(phase === 'mono') return 2 * I * L * rho / section / 230 * 100;
  return Math.sqrt(3) * I * L * rho / section / 400 * 100;
}
function minSectionForIz(type, I){
  const t = cableIzTablo(type);
  return CABLE_SECTIONS.find(s => t[s] && t[s] >= I * 1.15) || null;
}
// Pompa devresi: pano→kuyu ağzı (NYY) + kuyu ağzı→motor (H07RN-F). Toplam düşüm bütçesi verilir.
function sizePumpCircuit(kW, surfaceM, wellM, budgetPct, opts){
  const o = opts || {};
  const I = motorCurrent(kW, o);
  const phase = o.phase || 'tri';
  const minW = minSectionForIz('H07RN-F', I);
  const minS = minSectionForIz('NYY', I);
  if(!minW || !minS) return {ok:false, I, reason:'Akım taşıma tablosunun üstünde; özel projelendirme gerekli.'};
  const budget = Math.max(0.5, budgetPct || 3);
  // Önce ortak kesit dene; düşüm aşılırsa daha ucuz olan yüzey (NYY) kesitini büyüt, sonra kuyu içini.
  let sW = minW, sS = minS, guard = 0;
  const drop = () => voltageDropPct(I, surfaceM, sS, 'Cu', phase) + voltageDropPct(I, wellM, sW, 'Cu', phase);
  while(drop() > budget && guard++ < 40){
    const iS = CABLE_SECTIONS.indexOf(sS), iW = CABLE_SECTIONS.indexOf(sW);
    // Kuyu içi kesit yüzeyden büyükse yüzeyi büyüt; değilse daha uzun olan hattı büyüt.
    if(sS < sW || (surfaceM >= wellM && sS <= sW)) { if(iS < CABLE_SECTIONS.length-1) sS = CABLE_SECTIONS[iS+1]; else if(iW < CABLE_SECTIONS.length-1) sW = CABLE_SECTIONS[iW+1]; else break; }
    else { if(iW < CABLE_SECTIONS.length-1) sW = CABLE_SECTIONS[iW+1]; else if(iS < CABLE_SECTIONS.length-1) sS = CABLE_SECTIONS[iS+1]; else break; }
  }
  if(sW > 120) return {ok:false, I, reason:'Kuyu içi kablo 4×120 mm² üstüne çıkıyor; özel projelendirme gerekli.'};
  const dropS = voltageDropPct(I, surfaceM, sS, 'Cu', phase);
  const dropW = voltageDropPct(I, wellM, sW, 'Cu', phase);
  // Doğrudan yol almada kalkış akımı ~6·In, cosφ ~0,35 → çalışma düşümünün ~2,5 katı.
  const startDipPct = (dropS + dropW + (o.upstreamPct || 0)) * 2.5;
  const _mn = phase === 'mono';   // K-35: monofaze motor devresi 3 damar (L, N, PE)
  return {ok:true, I, phase, surface:cableSpec('NYY', sS, _mn ? monoDamar('NYY', sS) : 4), well:cableSpec('H07RN-F', sW, _mn ? monoDamar('H07RN-F', sW) : 4),
    dropSurfacePct:+dropS.toFixed(2), dropWellPct:+dropW.toFixed(2), dropPct:+(dropS+dropW).toFixed(2), budgetPct:+budget.toFixed(2),
    startDipPct:+startDipPct.toFixed(1)};
}
// Besleme hattı (trafo/şebeke → ana pano), %3 hedef.
function sizeFeederCable(kW, L, isAl, budgetPct, opts){
  const o = opts || {};
  const type = isAl ? 'NAYY' : 'NYY';
  const I = motorCurrent(kW, o);
  const havai = o.havai ? 1.15 : 1.0, iz = cableIzTablo(type, o.havai);
  const sections = CABLE_SECTIONS.filter(s => iz[s] && s >= (isAl ? 16 : 6));
  const budget = budgetPct || 3;
  const sec = sections.find(s => iz[s] * havai >= Math.ceil(I) * 1.15 && voltageDropPct(I, L, s, isAl?'Al':'Cu', o.phase) <= budget);
  const final = sec || sections[sections.length-1];
  return {ok:!!sec, I, spec:cableSpec(type, final, o.phase === 'mono' ? monoDamar(type, final) : 4), dropPct:+voltageDropPct(I, L, final, isAl?'Al':'Cu', o.phase).toFixed(2)};
}
// Eski arayüz uyumu: '4 x N mm²' (H07RN-F 4G, 3 faz + PE). Toplam uzunluk tek kesitte, %3 (veya verilen) düşümle.
function chooseCableSection(kW, lengthM, dropLimitPct){
  const I = motorCurrentEstimate(kW);
  const minIz = minSectionForIz('H07RN-F', I) || 2.5;
  const limit = Math.max(0.01, (dropLimitPct || 3) / 100);
  const required = Math.sqrt(3) * I * lengthM * 0.0225 / (400 * limit);
  const size = CABLE_SECTIONS.find(a => a >= Math.max(2.5, minIz, required));
  return size && size <= 120 ? '4 x '+size+' mm²' : 'Kesit için özel projelendirme gerekli';
}

/* ══════════════════════════════════════════════════════════════════════════════════════════════
   KUYU İÇİ KOLON (BASMA) BORUSU — pompadan kuyu ağzına kadar sürtünme kaybı
   PE100 PN16 (SDR11), Hazen–Williams C=140, hız ≤ 2,0 m/s; çekvalf + kuyu başı dirseği K≈3,0.
   ══════════════════════════════════════════════════════════════════════════════════════════════ */
const KOLON_BORU_OD = [32,40,50,63,75,90,110,125];
function kolonBorusu(Q_m3h, lengthM){
  const Q = Math.max(0, Number(Q_m3h)||0) / 3600;
  const L = Math.max(0, Number(lengthM)||0);
  const pick = KOLON_BORU_OD.map(od => {
    const id = +(od - 2 * Math.max(3.0, Math.round(od/11*10)/10)).toFixed(1);
    const v = Q > 0 ? Q / (Math.PI * Math.pow(id/1000, 2) / 4) : 0;
    return {od, id, v};
  }).find(p => p.v <= 2.0) || {od:125, id:+(125-2*11.4).toFixed(1), v:Q/(Math.PI*Math.pow(0.1022,2)/4)};
  const d = pick.id / 1000;
  const friction = Q > 0 ? 10.67 * L * Math.pow(Q,1.852) / (Math.pow(140,1.852) * Math.pow(d,4.87)) : 0;
  const minor = 3.0 * pick.v * pick.v / (2*9.81);
  return {od:pick.od, id:pick.id, v:+pick.v.toFixed(2), lengthM:L, frictionM:+friction.toFixed(2), minorM:+minor.toFixed(2), lossM:+(friction+minor).toFixed(2), pn:16};
}

/* ══════════════════════════════════════════════════════════════════════════════════════════════
   POMPA KATALOĞU — gerçek model eğrileri (eğri ortalaması YOK)
   Kaynak: Pedrollo 4SR (4") ve 6SR (6") 50 Hz teknik föyleri, "H (m) at Q (ton/saat)" tabloları.
   4SR: tablolarda verilen kademe eğrisi (referans modelin H/kademe değeri) × kademe sayısı.
        Aynı serideki modeller aynı çark/difüzörü kullanır; 3 kW ve üstü modellerin motor gücü seri düzeninden
        türetilmiştir (katalogdan teyit edilmelidir). 6SR: her modelin kendi satırı birebir alınmıştır.
   η: föydeki en iyi verim noktası değeri (aynı sayfada iki değer varsa düşük olan, ihtiyatlı).
   ══════════════════════════════════════════════════════════════════════════════════════════════ */
const PUMP_SOURCE_4SR = 'Pedrollo 4SR 50 Hz föyü (pedrollo.com, 4SR-S/N tabloları)';
const PUMP_SOURCE_6SR = 'Pedrollo 6SR 50 Hz föyü (pedrollo.com, 6SR tabloları)';
const PUMP_SERIES = [
  {series:'4SR 1',   dia:4, q:[0,0.3,0.6,0.9,1.2,1.5,1.8], refStages:20, refH:[140,135,128,117,103,85,62], eta:0.435, qBep:1.2,
   models:[[10,0.37],[15,0.55],[20,0.75],[29,1.1],[39,1.5],[50,2.2]]},
  {series:'4SR 1.5', dia:4, q:[0,0.3,0.6,0.9,1.2,1.5,1.8,2.1,2.4,2.7], refStages:30, refH:[213,206,199,190,178,164,147,126,100,70], eta:0.435, qBep:1.8,
   models:[[7,0.37],[11,0.55],[15,0.75],[22,1.1],[30,1.5],[44,2.2]]},
  {series:'4SR 2',   dia:4, q:[0,0.6,1.2,1.8,2.4,3.0,3.6,3.9], refStages:33, refH:[257,246,231,210,182,145,98,71], eta:0.555, qBep:2.4,
   models:[[6,0.37],[9,0.55],[12,0.75],[17,1.1],[23,1.5],[33,2.2],[44,3],[58,4]]},
  {series:'4SR 4',   dia:4, q:[0,1.2,1.8,2.4,3.0,3.6,4.2,4.8,5.4,6.0], refStages:22, refH:[176,167,161,154,145,134,121,105,85,61.5], eta:0.555, qBep:3.6,
   models:[[6,0.55],[8,0.75],[12,1.1],[15,1.5],[22,2.2],[30,3],[40,4],[54,5.5],[72,7.5]]},
  {series:'4SR 6',   dia:4, q:[0,1.5,3,4.5,6,7.5,9], refStages:17, refH:[112,108,103,96,84,66.5,41], eta:0.665, qBep:6,
   models:[[4,0.55],[6,0.75],[9,1.1],[13,1.5],[17,2.2],[24,3],[32,4],[43,5.5],[58,7.5]]},
  {series:'4SR 8',   dia:4, q:[0,2.4,3.6,4.8,6,7.2,8.4,9.6,10.8,12], refStages:13, refH:[91,87,85,81,77,71,63,53.5,41.5,26.5], eta:0.665, qBep:8.4,
   models:[[4,0.75],[7,1.1],[9,1.5],[13,2.2],[17,3],[24,4],[32,5.5],[43,7.5]]},
  {series:'4SR 10',  dia:4, q:[0,3,6,7.5,9,10.5,12,13.5,15], refStages:13, refH:[82,77,68,62.5,55.5,47.5,38,27.5,15.5], eta:0.65, qBep:9,
   models:[[5,0.75],[7,1.1],[9,1.5],[13,2.2],[18,3],[24,4],[32,5.5],[43,7.5]]},
  {series:'4SR 12',  dia:4, q:[0,3,6,9,12,15,18], refStages:13, refH:[75,68,60.5,51.5,41,29.5,15.5], eta:0.65, qBep:12,
   models:[[5,0.75],[7,1.1],[9,1.5],[13,2.2],[18,3],[24,4],[32,5.5],[40,7.5]]},
  {series:'4SR 15',  dia:4, q:[0,3,6,9,12,15,18,21], refStages:12, refH:[66.5,62.5,57,50.5,42.5,33.5,23.1,11.5], eta:0.69, qBep:13.5,
   models:[[6,1.1],[8,1.5],[12,2.2],[16,3],[21,4],[29,5.5],[39,7.5]]},
  {series:'6SR 12',  dia:6, q:[0,3,6,9,12,15,18,19.8], eta:0.67, qBep:12, rows:[
    [8,4,[111,106,100,91,80,66,47,32]],[11,5.5,[153,146,138,125,110,91,65,44]],[15,7.5,[208,199,189,171,150,124,88,60]],
    [18,9.2,[250,239,225,205,180,149,106,72]],[21,11,[292,279,263,239,210,174,124,84]],[25,13,[349,331,313,285,250,206,147,100]],[28,15,[390,371,350,319,280,231,165,112]]]},
  {series:'6SR 18',  dia:6, q:[0,3,6,9,12,15,18,21,24,27], eta:0.67, qBep:18, rows:[
    [4,4,[54,53.8,53,51,49,46,42,37,30,22]],[6,5.5,[81,80.5,79,77,74,69,63,55,45,32]],[9,7.5,[122,121,119,116,111,103,94,83,68,48]],
    [11,9.2,[149,148,145.5,141,135,126,115,101,83,59]],[13,11,[176,175,172,167,160,149,136,120,98,70]],[15,13,[203,202,199,193,185,172,157,138,113,80]],
    [18,15,[244,242,238,231,221,206,188,165,135,96]],[22,18.5,[298,296,291,282,270,252,230,202,165,118]],[26,22,[352,350,344,334,320,298,272,239,195,139]]]},
  {series:'6SR 27',  dia:6, q:[0,6,12,18,24,30,36], eta:0.69, qBep:24, rows:[
    [4,4,[54,53,49,45,40,30,18]],[5,5.5,[68,66,62,57,50,37,22]],[7,7.5,[95,92,87,80,70,52,31]],[8,9.2,[109,106,99,91,80,59,35]],
    [10,11,[136,132,124,114,100,74,44]],[12,13,[164,159,149,137,120,89,53]],[14,15,[191,185,174,160,140,104,62]],
    [17,18.5,[231,224,211,194,170,126,75]],[20,22,[272,264,248,228,200,148,88]],[27,30,[367,356,335,308,270,205,119]]]},
  {series:'6SR 36',  dia:6, q:[0,6,12,18,24,30,36,42,48], eta:0.69, qBep:30, rows:[
    [4,4,[50,46.5,43.5,40,36.5,32.5,28,23,17]],[5,5.5,[62.5,58.5,54.5,50.5,46,41,35,28.5,21]],[6,5.5,[75,70,65.5,60.5,55,49,42,34.5,25]],
    [7,7.5,[87,82,76,70,64,57,49,40,29.5]],[9,9.2,[112,105,98,91,83,74,63.5,51.5,37.5]],[11,11,[137,128,120,111,101,90,77,63,46]],
    [13,13,[162,152,142,131,119,106,91,74.5,54.5]],[15,15,[187,175,163,151,138,123,105,86,63]],[18,18.5,[224,210,196,181,165,147,127,103,75]],
    [22,22,[274,257,239,221,202,180,155,126,92]]]},
  // 6SR44 (12.12.2026, toplu denetim: 300 ton/gün sütununda ~38–43 ton/saat için katalog boştu). Pedrollo 6SR 50 Hz föyü
  // (pedrollo.com/public/allegati/6SR_CN_50Hz.pdf) 6SR44 tablosu birebir; föyde en iyi verim %73. 30 kW model K-10 gereği elenir.
  {series:'6SR 44',  dia:6, q:[0,12,18,24,30,36,42,48,54,60], eta:0.73, qBep:42, rows:[
    [3,4,[35,33,31,30,28,26,23,20,17,13]],[4,5.5,[47,44,42,40,37,34,31,27,23,18]],[5,7.5,[58,54,52,49,46,43,38,33,28,22]],
    [6,9.2,[70,65,62,59,56,51,46,40,34,26]],[8,11,[93,87,83,79,74,68,61,53,45,35]],[9,13,[105,98,93,89,83,77,69,60,51,39]],
    [11,15,[128,120,114,109,102,94,84,73,62,48]],[13,18.5,[151,141,135,128,120,111,99,86,73,57]],[16,22,[186,174,166,158,148,136,122,106,90,70]],
    [21,30,[244,228,218,207,194,179,160,139,118,92]]]}
];
// Dalgıç motor verimi (tam yük, 4" ve 6" motor katalog aralıklarının alt-orta değeri; ön tahmin).
const SUB_MOTOR_ETA = {0.37:0.60,0.55:0.64,0.75:0.68,1.1:0.71,1.5:0.73,2.2:0.75,3:0.76,4:0.77,5.5:0.79,7.5:0.80,9.2:0.81,11:0.82,13:0.82,15:0.83,18.5:0.835,22:0.84,30:0.85};
function subMotorEta(kW){ return SUB_MOTOR_ETA[kW] || (kW < 1 ? 0.65 : kW < 5 ? 0.76 : kW < 15 ? 0.81 : 0.84); }
const PUMP_MODELS = (function(){
  const list = [];
  PUMP_SERIES.forEach(s => {
    const src = s.dia === 4 ? PUMP_SOURCE_4SR : PUMP_SOURCE_6SR;
    if(s.rows){
      s.rows.forEach(r => list.push({brand:'Pedrollo', series:s.series, model:s.series+'/'+r[0], stages:r[0], p2:r[1], dia:s.dia, q:s.q, h:r[2], eta:s.eta, qBep:s.qBep, source:src, derived:false}));
    } else {
      s.models.forEach(m => list.push({brand:'Pedrollo', series:s.series, model:s.series+'/'+m[0], stages:m[0], p2:m[1], dia:s.dia, q:s.q,
        h:s.refH.map(v => +(v / s.refStages * m[0]).toFixed(1)), eta:s.eta, qBep:s.qBep, source:src,
        derived: m[0] !== s.refStages, derivedNote: m[1] > 2.2 ? 'motor gücü seri düzeninden türetildi' : ''}));
    }
  });
  return list;
})();
function pumpHeadAt(model, Q){
  const q = model.q, h = model.h;
  if(Q <= q[0]) return h[0];
  if(Q > q[q.length-1]) return null;
  for(let i=1;i<q.length;i++){
    if(Q <= q[i]) return h[i-1] + (h[i]-h[i-1]) * (Q-q[i-1]) / (q[i]-q[i-1]);
  }
  return null;
}
function pumpEtaAt(model, Q){
  const x = Q / model.qBep;
  return model.eta * Math.max(0.3, 2*x - x*x);
}
// Basma yüksekliği ve manometre değerleri (açık kuyu). Hız yükü farkı ihmal edilir.
//  toplamM  : pompanın sağlaması gereken toplam basma yüksekliği (mSS) = dinamik seviye + kuyu içi kayıp + kuyu ağzı yükü
//  kuyuAgziBar : kuyu ağzında, filtre öncesinde, su akarken manometrenin göstereceği basınç
//  pompaCikisBar : kuyu içinde pompa çıkışında boru içi basınç (yüzeyde okunmaz; kolon borusu PN seçimi içindir)
function pumpHeadBreakdown(p){
  const kuyuAgziM = (p.kuyuAgziSonrasiKayipM||0) + (p.ucBasincBar||0) * 10.2 + (p.kotM||0);
  const toplamM = (p.dinamikM||0) + (p.kolonKayipM||0) + kuyuAgziM;
  return {kuyuAgziM:+kuyuAgziM.toFixed(2), toplamM:+toplamM.toFixed(2),
    kuyuAgziBar:Math.round(kuyuAgziM/10.2*100)/100,
    pompaCikisBar:Math.round((kuyuAgziM + (p.pompaDerinlikM||0) + (p.kolonKayipM||0))/10.2*100)/100};
}
// Sistem eğrisi: H(Q) = Hstatik + K·Q²  (K, tasarım debisindeki toplam sürtünmeden türetilir).
function systemCurve(staticM, frictionAtDesignM, designQ){
  const K = designQ > 0 ? frictionAtDesignM / (designQ*designQ) : 0;
  return {staticM, K, at:Q => staticM + K*Q*Q};
}
// Her modelin kendi eğrisi sistem eğrisiyle kesiştirilir (çalışma noktası). Uygun adaylar sıralanır.
function selectPumpModels(designQ, sys, dailyVolume, opts){
  const o = opts || {};
  const out = [];
  for(const m of PUMP_MODELS){
    if(o.maxDia && m.dia > o.maxDia) continue;
    const qMax = m.q[m.q.length-1];
    const f = Q => pumpHeadAt(m, Q) - sys.at(Q);
    if(f(0) <= 0 || f(qMax) > 0) continue;              // hiç basamıyor ya da eğri sonunda hâlâ fazla basıyor
    let lo = 0, hi = qMax;
    for(let i=0;i<50;i++){ const mid=(lo+hi)/2; if(f(mid) > 0) lo = mid; else hi = mid; }
    const Qop = (lo+hi)/2, Hop = pumpHeadAt(m, Qop);
    if(Qop < designQ * 0.98 || Qop > designQ * 1.35) continue;
    const etaP = pumpEtaAt(m, Qop);
    const p2req = 9.81 * (Qop/3600) * Hop / etaP;          // kW (mil gücü)
    if(p2req > m.p2 * 1.0) continue;                       // motor aşırı yüklenir
    const etaM = subMotorEta(m.p2);
    const kWin = p2req / etaM;
    const hours = dailyVolume > 0 ? dailyVolume / Qop : 0;
    out.push({model:m.model, series:m.series, brand:m.brand, stages:m.stages, p2:m.p2, dia:m.dia, source:m.source, derived:m.derived, derivedNote:m.derivedNote,
      Qop:+Qop.toFixed(2), Hop:+Hop.toFixed(1), etaP:+etaP.toFixed(3), etaM, p2req:+p2req.toFixed(2), kWin:+kWin.toFixed(2),
      hours:+hours.toFixed(2), dailyKwh:+(kWin*hours).toFixed(2), bepRatio:+(Qop/m.qBep).toFixed(2)});
  }
  const byCost = o.rank === 'maliyet';
  // K-30 (Ruflo denetimi 12.12.2026): küçük talepte büyük pompa seçilmez. Çalışma noktası en iyi verim debisinin en az %30'u
  // ve motor yükü en az %30 olan adaylar öne alınır; böyle aday yoksa en küçük motor seçilir (1 ton/gün için 7,5 kW / 15 kWp GES çıkıyordu).
  const verimli = c => c.bepRatio >= 0.3 && c.p2req / c.p2 >= 0.3;
  out.forEach(c => { c.verimliBolge = verimli(c); });
  out.sort((a,b) => (b.verimliBolge - a.verimliBolge) || (!a.verimliBolge ? a.p2 - b.p2 : 0) ||
    (byCost ? (a.p2-b.p2 || a.dailyKwh-b.dailyKwh) : (a.dailyKwh-b.dailyKwh || a.p2-b.p2)));
  return out;
}
// Yüzey (booster/hidrofor) pompası ön boyutu. Yüzey pompası model eğrisi kataloğu henüz yok:
// yatay çok kademeli sınıfta verim aralığı 0,55–0,68 (Grundfos CM / Pedrollo 2CP-3CR föyleri), alt değer 0,58 alınır.
function sizeBoosterPump(Q_m3h, H_m){
  const etaP = 0.58, etaM = 0.84;
  const p2req = 9.81 * (Q_m3h/3600) * H_m / etaP;
  const motor = STD_POMP.find(k => k >= p2req * 1.10) || null;   // null: katalog üstü; çağıran K-28 kapasite uyarısı verir
  return {Q:+Q_m3h.toFixed(2), H:+H_m.toFixed(1), etaP, etaM, p2req:+p2req.toFixed(2), motorKw:motor, kWin:+(p2req/etaM).toFixed(2),
    note:'Yüzey pompası model eğrisi katalogda yok; verim aralığıyla ön boyut. Kesin modeli üretici eğrisiyle teyit edin.'};
}

/* ══════════════════════════════════════════════════════════════════════════════════════════════
   ELEKTRİK MALZEME LİSTESİ — tam sistem ve "yalnız elektrik" teklifi için ortak
   s: senaryo benzeri nesne (secPompGuc, nKuyu, pompaDer, toplamP, pW, totKwp, invKW, booster …)
   o: hat uzunlukları ve tercihler
   ══════════════════════════════════════════════════════════════════════════════════════════════ */
function addElectricalBom(items, s, o){
  const K = 'Elektrik ve enerji';
  const P = 'Pompa ve kuyu ekipmanları';
  const n = Math.max(1, s.nKuyu || 1);
  const isAl = (S.kabloMalzeme || 'bakir') === 'aluminyum';
  const isHavai = (S.hatTip || 'yeralti') === 'havai';
  // Yeraltı güzergâhı: 'kanal' = yeni açılan kanala koruma borusuyla serim (kazı hariç), 'boru' = mevcut boru/kanaldan çekme.
  const route = isHavai ? 'havai' : (S.kabloGuzergah === 'boru' ? 'boru' : 'kanal');
  const kabloTipAdi = (isAl ? 'NAYY' : 'NYY') + (isHavai ? ' (havai askı, ' : ' (yeraltı, ') + (isAl ? 'Al)' : 'Cu)');
  const mo = o.motorOpts || {};
  const booster = s.booster && s.booster.motorKw ? s.booster : null;
  const fmt = v => String(v).replace('.', ',');

  // 1) Besleme hattı (trafo/şebeke → ana pano) — yalnız şebeke/hibritte
  let feeder = null, kolonHesap = null;
  if(o.hasGridLine){
    const pumpI = mo.nominalA > 0 ? mo.nominalA * n : mo.cosfi > 0 ? motorCurrent(s.secPompGuc * n, Object.assign({}, mo, {phase:'tri'})) : motorCurrentEstimate(s.secPompGuc * n);
    const totalI = pumpI + (booster ? motorCurrentEstimate(booster.motorKw) : 0);
    feeder = sizeFeederCable(s.secPompGuc * n, o.effectiveTrafoM, isAl, 3, {havai:isHavai, nominalA:totalI, phase:mo.phase});
    kolonHesap = {kesit:feeder.spec.section, akim:Math.round(feeder.I*10)/10, deltaU_yuzde:feeder.dropPct, kabloTip:kabloTipAdi, spec:feeder.spec};
  }

  // 2) Pompa devresi: pano → kuyu ağzı (NYY) + kuyu ağzı → motor (H07RN-F). Trafo→motor toplam ≤ %5.
  const budget = Math.min(o.budgetPct > 0 ? o.budgetPct : 3, 5 - (feeder ? feeder.dropPct : 0));
  const pc = sizePumpCircuit(s.secPompGuc, o.surfaceEachM, o.wellEachM, budget, {...mo, upstreamPct:(feeder ? feeder.dropPct : 0) + (o.existingWellPct || 0)});
  let surfaceSpec = pc.ok ? pc.surface : null;
  if(pc.ok && o.uzunOmur){
    const i = CABLE_SECTIONS.indexOf(surfaceSpec.section);
    if(i >= 0 && i < CABLE_SECTIONS.length-1) surfaceSpec = cableSpec('NYY', CABLE_SECTIONS[i+1], surfaceSpec.cores === 3 ? monoDamar('NYY', CABLE_SECTIONS[i+1]) : 4);
  }
  const akimNot = 'I≈' + (pc.I||0).toFixed(1) + ' A' + (mo.estimatedText ? ' (tahmini: ' + mo.estimatedText + ')' : mo.nominalA > 0 ? ' (motor etiketi)' : ' (tahmini; 400 V, cosφ ' + String(mo.cosfi > 0 ? mo.cosfi : 0.85).replace('.', ',') + ')');
  const wellExisting = !!o.wellCableExisting;
  if(pc.ok){
    const wellNote = pc.well.label + ' · kuyu ağzı → motor ' + fmt(o.wellEachM) + ' m (askı + ek payı). ΔU kuyu içi %' + fmt(pc.dropWellPct) +
      ', pano → motor toplam %' + fmt(pc.dropPct) + ' (sınır %' + fmt(pc.budgetPct) + '). ' + akimNot + '. Alınacak kablonun su altında sürekli kullanım ve askı derinliği onayı üretici belgesinden teyit edilir.';
    if(!(wellExisting && o.skipWellRow)) addBomItem(items, P, 'Dalgıç pompa kolon kablosu', round1(o.wellEachM * n), 'm',
      wellExisting ? 'Mevcut kuyu içi kablo kullanılacak; kontrol kesiti ' + pc.well.label + '. Mevcut kesit daha küçükse gerilim düşümü aşılır.' : wellNote,
      wellExisting ? {optional:true} : {cable:pc.well, labor:{type:'cable', meters:round1(o.wellEachM*n), section:pc.well.section, ends:2*n}});
    if(!wellExisting && items.length && items[items.length-1].material === 'Dalgıç pompa kolon kablosu') items[items.length-1].spec = pc.well.label + ' · su altında sürekli kullanım ve askı derinliği onayı üretici belgesinden teyit edilir';
    addBomItem(items, K, 'Kolon / enerji kablosu (pano → kuyu başı)', o.sahaToplamM, 'm',
      surfaceSpec.label + ' · pano ile kuyu başı ' + o.panoMesafe + ' m, servis payı dahil. ΔU %' + fmt(pc.dropSurfacePct) + '.' +
      (o.uzunOmur && surfaceSpec.section !== pc.surface.section ? ' Uzun ömür tercihi: kesit bir üst standarda alındı.' : ''),
      {cable:surfaceSpec, approx:true, approxHint:'Gerçek güzergâha göre revize edilir.', labor:{type:'cable', meters:o.sahaToplamM, section:surfaceSpec.section, ends:2*n, route}});
  } else {
    addBomItem(items, P, 'Dalgıç pompa kolon kablosu', round1(o.wellEachM * n), 'm', pc.reason + ' ' + akimNot, {});
    addBomItem(items, K, 'Kolon / enerji kablosu (pano → kuyu başı)', o.sahaToplamM, 'm', pc.reason, {});
  }
  if(pc.ok && pc.startDipPct > 15 && o.hasGridLine){
    o.warnings && o.warnings.push('Doğrudan yol almada kalkış anı gerilim çökmesi ~%' + fmt(pc.startDipPct) + ' tahmin edildi; yumuşak yol verici veya bir üst kesit önerilir.');
  }

  // 3) Pano ekipmanları. 11.12.2026: şebekesiz (yalnız güneş) düzende motoru sürücü besler ve korur (aşırı akım, faz kaybı,
  // kuru çalışma sürücü parametresi). Şebeke girişi için olan ana şalter, TMŞ, faz koruma rölesi, RCD ve AC parafudr basılmaz.
  const offGrid = o.isSolar && !o.hasGridLine;
  const smallLoad = pc.I <= 32;
  if(offGrid){
    // Şebekesiz düzende AC besleme yok: ana şalter, kaçak akım ve faz koruma konacak bir AC giriş yoktur. Sürücü motoru korur
    // (aşırı akım, faz kaybı, kuru çalışma); DC tarafta ayırıcı + parafudr var. Sürücü dış ortamda koruyucu panoya konur (KURALLAR.md K-06).
    addBomItem(items, K, 'Sürücü panosu', n, 'adet', 'Sürücü, DC ayırıcı ve parafudr için dış ortam panosu (gölgede, havalandırmalı).', {labor:{type:'panel'}});
    items[items.length-1].spec = 'ABS dış ortam panosu 40×60×20 + kumanda sigortası · ' + s.invKW + ' kW sürücü ve DC koruma cihazlarını alır';
    addBomItem(items, K, 'Klemens / kablo pabucu seti', n, 'set', 'Sürücü çıkışı ve motor kablosu sonlandırması.', {approx:true, approxHint:'Pano yerleşimine göre revize edilir.'});
  } else {
  const _mono = !!(o.motorOpts && o.motorOpts.phase === 'mono');
  // Dış denetim #6: hibritte şebeke sürücüyü besler; trifaze sürücü önünde AC tipi RCD düzgün DC kaçakta körleşir → Tip B.
  const pcs = panoCihazSec(pc.I || motorCurrentEstimate(s.secPompGuc), s.secPompGuc, _mono, !!o.isHibrit);
  o.panoCihaz = pcs;
  if(pcs.tavan.length) o.warnings && o.warnings.push('Motor akımı ' + String(pcs.I).replace('.', ',') + ' A standart pano cihaz tablosunu aşıyor (' + pcs.tavan.join('; ') + '). Etiket akımını kontrol edin; doğruysa özel pano projelendirilir, bu satırların fiyatı kesin değildir.');
  addBomItem(items, K, 'Ana şalter / giriş izolasyonu', 1, 'adet', 'C eğrisi ' + (_mono ? '1P' : '3P') + ' ' + pcs.ana.a + ' A otomatik sigorta (≥ 1,25 × ' + pcs.I + ' A motor akımı).', {priceKey:pcs.ana.key, labor:{type:'device'}});
  items[items.length-1].spec = 'C ' + pcs.ana.a + ' A ' + (_mono ? '1P' : '3P') + ', ≥ 4,5 kA (önünde NH/şebeke sigortası yedek koruma) · motor ' + pcs.I + ' A';
  addBomItem(items, K, 'Motor koruma şalteri (TMŞ)', n, 'adet', 'Termik + manyetik motor koruma; ayar aralığı ' + String(pcs.tms.lo).replace('.', ',') + '–' + String(pcs.tms.hi).replace('.', ',') + ' A, motor ' + pcs.I + ' A.', {priceKey:'tms_' + pcs.tms.kod, labor:{type:'device'}});
  items[items.length-1].spec = 'Lovato ' + pcs.tms.kod + ' · ' + String(pcs.tms.lo).replace('.', ',') + '–' + String(pcs.tms.hi).replace('.', ',') + ' A (ayrı termik röle gerekmez, IEC 60947-4-1)';
  // K-35 (12.12.2026): monofaze motora trifaze kalem girmez; monofaze eşdeğeri (güvenli ve ucuz) kullanılır.
  if(_mono) addBomItem(items, K, 'Gerilim koruma rölesi (monofaze)', 1, 'adet', 'Düşük/yüksek gerilim ve aşırı akım koruması (monofaze 230 V).', {priceKey:'fazKorumaMono', labor:{type:'device'}});
  else addBomItem(items, K, 'Faz koruma rölesi', 1, 'adet', 'Faz sırası, eksik faz, düşük/yüksek gerilim ve akım koruması.', {priceKey:'fazKoruma', labor:{type:'device'}});
  addBomItem(items, K, 'Kaçak akım koruma rölesi (RCD/RCCB)', 1, 'adet', '30 mA, ' + (_mono ? '2P' : '4P') + ' ' + pcs.rcd.a + ' A' + (pcs.rcd.tip ? ' Tip B (sürücü beslemesi)' : '') + ' (≥ ana otomat ' + pcs.ana.a + ' A); ıslak ortam için zorunlu.', {priceKey:pcs.rcd.key, labor:{type:'device'}});
  items[items.length-1].spec = (_mono ? '2P' : '4P') + ' ' + pcs.rcd.a + ' A 30 mA ' + (pcs.rcd.tip ? 'B tipi (frekans çeviriciyi besler, IEC 62423)' : 'AC tipi') + ' · anma akımı ana otomattan küçük olamaz';
  addBomItem(items, K, 'Klemens / kablo pabucu seti', n, 'set', 'Pano içi sonlandırma ve servis bağlantıları.', {approx:true, approxHint:'Pano yerleşimine göre revize edilir.'});
  addBomItem(items, K, 'AC parafudr Tip 2 4P 40 kA', 1, 'adet', 'Şebeke/sürücü AC tarafı aşırı gerilim koruması.', {priceKey:'acParafudr', paket:'acParafudr', labor:{type:'device'}});   // elzem değil: Uzun ömür paketi (burak 12.12)
  }
  // Topraklama: her teklifte yeni tesis (KURALLAR.md K-01: müşteride olan kalem yok).
  addBomItem(items, K, 'Topraklama tesisatı (yeni)', 1, 'set',
    '16 mm² bakır topraklama kablosu · topraklama çubuğu (min. 1,5 m) · eşpotansiyel bağlantılar. IEC 60364-4-41 ve IEC 62305.', {priceKey:'topraklamaYeni', labor:{type:'earthing'}});

  // 4) Güneş enerjisi
  if(o.isSolar && s.toplamP > 0){
    const dcCable = round1((s.toplamP * (S.panelYer==='yer' ? 2.6 : 1.7)) + (n*12));
    const egim = s.optimalEgim || 33;
    const kwpNot = 'Pompa ' + s.secPompGuc + ' kW' + (booster ? ' + hidrofor ' + booster.motorKw + ' kW' : '') + ', panel toplam ' + s.totKwp + ' kWp (' + s.pW + ' W/adet). ' +
      (s.solarSizingFactor ? 'Boyutlandırma katsayısı ×' + s.solarSizingFactor + '. ' : '') + (s.solarSizingText || '');
    addBomItem(items, K, 'Solar panel', s.toplamP, 'adet', kwpNot + ' Önerilen eğim ' + egim + '°.', {labor:{type:'pv', count:s.toplamP}});
    if(s.dcCheck){ const _pv = typeof pvParams === 'function' ? pvParams(s.pW) : null; items[items.length-1].spec = s.pW + ' W monokristal, 144 yarım hücre · Voc 49,6 V, Vmp 41,6 V, Isc ' + (_pv ? String(_pv.isc).replace('.', ',') : '14,0') + ' A, Imp ' + (_pv ? String(_pv.imp).replace('.', ',') : '13,22') + ' A, sistem gerilimi 1500 V (genel föy, akım güçle ölçekli; model seçilince teyit) · ' + s.strings + ' dizi × ' + s.ns + ' seri'; }
    addBomItem(items, K, 'Solar pompa inverteri', n, 'adet', s.invKW + ' kW pompa sürücüsü (MPPT).' + (s.invReason ? ' ' + s.invReason : ''),
      {priceKey:'solarSurucu' + String(s.invKW).replace('.', '_') + (o.motorOpts && o.motorOpts.phase === 'mono' ? 'mono' : ''), labor:{type:'inverter'}});
    const _bst = !!((s.dcCheck && s.dcCheck.boost) || s.boost);
    if(_bst){
      addBomItem(items, K, 'DC yükseltici (boost) modülü', n, 'adet', 'Küçük motorda kısa diziyle motoru tam devirde sürmek için panel gerilimini yükseltir (380 V sürücüye ~570 V, 220 V sürücüye ~350 V DC).', {priceKey:'pvBoost3200', labor:{type:'device'}});
      items[items.length-1].spec = 'Giriş 70–600 V DC, başlama 80 V, en çok 12 A / 3200 W; çıkış ~570 V DC (380 V sürücü) / ~350 V DC (220 V sürücü) · INVT PP100-3R2-PV veya eşdeğeri';
    }
    if(s.dcCheck) items[items.length-1 - (_bst ? 1 : 0)].spec = (s.dcCheck.model ? 'Frecon ' + s.dcCheck.model + ' · ' : '') + s.invKW + ' kW, ' + (o.motorOpts && o.motorOpts.phase === 'mono' ? '1 faz 220 V' : '3 faz 380 V') + ' çıkış · MPPT ' + s.dcCheck.mpptMin + (s.dcCheck.mpptMax ? '–' + s.dcCheck.mpptMax : '+') + ' V, azami DC ' + s.dcCheck.vdcMax + ' V · DC giriş ' + (s.dcCheck.idcModel ? '' : '~') + s.dcCheck.idcMax + ' A';
    const dcSec = (s.dcCable && s.dcCable.section) || 6;   // GES DC kablosu en az 6 mm² H1Z2Z2-K (11.12.2026, burak)
    const dcRunNote = '1×' + dcSec + ' mm² H1Z2Z2-K esnek solar kablo. ' + (o.dcRunM > 0 ? 'Ana hat: dizi → sürücü ' + fmt(o.dcRunM) + ' m (tek yön) + 2 m pay, × 2 iletken (+/−) × ' + (s.strings || 1) + ' dizi. Dizi içi: paneller kendi MC4 uçlarıyla seri bağlanır; dönüş ucu için dizi başına ' + fmt(typeof dcDiziIciM === 'function' ? dcDiziIciM(s.ns || 14) : 18) + ' m.' : 'Panel → sürücü DC hattı.');
    const dcLen = o.dcRunM > 0 ? round1((s.strings || 1) * (2 * (o.dcRunM + 2) + (typeof dcDiziIciM === 'function' ? dcDiziIciM(s.ns || 14) : 18))) : dcCable;
    addBomItem(items, K, 'Solar DC kablo', dcLen, 'm', dcRunNote, {approx:true, approxHint:'Panel dizilimi netleşince revize edilir.', labor:{type:'dcCable', meters:dcLen}});
    items[items.length-1].spec = '1×' + dcSec + ' mm² H1Z2Z2-K (EN 50618), 1,5 kV DC, esnek, UV ve ozon dayanımlı';
    const strings = s.strings || Math.max(1, Math.ceil(s.toplamP / 12));
    addBomItem(items, K, 'MC4 konnektör (erkek + dişi)', strings * 2 + 2, 'çift', strings + ' dizi için uç bağlantıları + yedek.', {priceKey:'mc4'});
    items[items.length-1].spec = 'MC4, 1000 V DC, 30 A, IP67 · panel konnektörüyle aynı marka/uyumlu eşleştirilir';
    // DC koruma: dizi gerilim/akımına göre sınıf ve ürün (11.12.2026). Eski tek "DC koruma ekipmanları" seti yerine kalem kalem.
    const dk = typeof dcKorumaSec === 'function' ? dcKorumaSec(s.dcCheck) : null;
    if(dk){
      s.dcKoruma = dk;
      dk.kalemler.forEach(k => { addBomItem(items, K, k.ad, k.adet * n, 'adet', k.spec, {priceKey:k.key, labor:{type:'device'}}); items[items.length-1].spec = k.spec; });
    } else {
      addBomItem(items, K, 'DC koruma ekipmanları (string sigorta + parafudr)', n, 'set', 'String sigorta, DC parafudr ve DC ayırıcı. Her sürücü girişine.', {labor:{type:'device'}});
    }
    addBomItem(items, K, 'Panel taşıyıcı konstrüksiyon', n, 'set',
      S.panelYer==='yer' ? 'Sabit eğimli yer montaj çelik konstrüksiyonu (' + egim + '°). Beton/kazık temel kazısı hariç.' : 'Çatı/yapı üstü montaj konstrüksiyonu.',
      {approx:true, approxHint:'Panel dizilimi netleşince kesinleşir.'});
    const motorRun = o.motorCableTotalM !== undefined ? o.motorCableTotalM : (o.surfaceEachM || 0) + (o.wellEachM || 0);
    // 19.12.2026 (burak): kablo boyu ne olursa olsun sürücülü sistemde dV/dt filtresi seçilebilir ek olarak sunulur (Uzun ömür paketi);
    // eskiden yalnız >50 m'de kalem oluyordu, kısa hatta kutu işaretli görünüp fiyata hiç etki etmiyordu.
    {
      const reaktorNot = motorRun == null
        ? 'Mevcut motor kablosunun boyu bilinmiyor. Sürücü kılavuzundaki azami motor kablo boyu aşılıyorsa gerekir; aşılmıyorsa zorunlu değil, motor sargısını ve kablo yalıtımını gerilim sıçramalarından korur (isteğe bağlı).'
        : motorRun > 50
          ? 'Sürücü → motor kablo boyu ~' + Math.round(motorRun) + ' m. Sürücü kılavuzundaki azami motor kablo boyu (ör. INVT GD100-PV serisi) aşılıyorsa gerekir; sürücü modeline göre teyit edin.'
          : 'Sürücü → motor kablo boyu ~' + Math.round(motorRun) + ' m. Bu boyda zorunlu değil; motor sargısını ve kablo yalıtımını gerilim sıçramalarından korur, ömrü uzatır (isteğe bağlı).';
      addBomItem(items, K, 'Motor çıkış reaktörü / dV-dt filtresi', n, 'adet', reaktorNot,
        {priceKey:(Number(s.invKW) || 0) <= 7.5 ? 'motorReaktor' : 'motorReaktorBuyuk', paket:'dvdt', labor:{type:'device'}});
    }
    if(booster){
      addBomItem(items, K, 'Solar pompa inverteri (hidrofor)', 1, 'adet', selectDriveKw(booster.motorKw) + ' kW sürücü, depo → bahçe pompası için.', {priceKey:'solarSurucu' + String(selectDriveKw(booster.motorKw)).replace('.', '_'), labor:{type:'inverter'}});
    }
    if(o.isHibrit){
      addBomItem(items, K, 'Hibrit kontrol ünitesi', 1, 'adet', 'Güneş ve şebeke geçişini otomatik yönetir.', {labor:{type:'device'}});
      addBomItem(items, K, 'Enerji izleme modülü', 1, 'adet', 'Güneş / şebeke payını izlemek için.', {tag:'optional'});
    }
    o.mainEquipment && o.mainEquipment.push('solar panel ' + s.toplamP + ' adet (' + s.totKwp + ' kWp)');
  }

  // 5) Şebeke / AC altyapı
  if(o.hasGridLine){
    const enerjiKablosuM = round1(o.effectiveTrafoM * 1.1);
    const loadKw = s.secPompGuc * n + (booster ? booster.motorKw : 0);
    addBomItem(items, K, 'Ana Dağıtım Panosu (ADP)', 1, 'adet', 'Şebeke girişi, sayaç ve ana koruma. Toplam yük ~' + loadKw.toFixed(1) + ' kW.', {labor:{type:'panel'}});
    addBomItem(items, K, 'Pompa panosu', n, 'adet', 'Motor kumanda panosu.', {labor:{type:'panel'}});
    const pcs = o.panoCihaz || panoCihazSec(pc.I || motorCurrentEstimate(s.secPompGuc), s.secPompGuc, !!(o.motorOpts && o.motorOpts.phase === 'mono'));
    addBomItem(items, K, 'Kontaktör', n, 'adet', 'Motor kumandası için AC-3 kontaktör, Ie ' + pcs.kon.ie + ' A ≥ motor ' + pcs.I + ' A.', {priceKey:'kontaktor_' + pcs.kon.kod, labor:{type:'device'}});
    const _monoK = !!(o.motorOpts && o.motorOpts.phase === 'mono');
    items[items.length-1].spec = 'Lovato ' + pcs.kon.kod + ' (bobin 230 V AC) · AC-3 ' + pcs.kon.ie + ' A' + (_monoK ? ' · monofazede iki kutup seri kullanılır (L ve N kesilir)' : ' / ' + String(pcs.kon.kw).replace('.', ',') + ' kW 400 V');
    // Termik röle ayrıca konmaz: TMŞ termik + manyetik korumayı birlikte yapar (çift koruma, çift fiyat olmasın).
    if(_monoK){
      // K-35: monofaze abonede trifaze NH grubu ve trifaze sayaç yok; sayaç öncesi 1P C 32 A giriş sigortası ve monofaze sayaç.
      addBomItem(items, K, 'Sayaç öncesi giriş sigortası (monofaze)', n, 'adet', '1P C 32 A otomatik sigorta, 4,5 kA · ana şalterin (' + pcs.ana.a + ' A) önünde.', {priceKey:'mcb1p32', labor:{type:'device'}});
      addBomItem(items, K, 'Elektronik monofaze sayaç (aktif)', 1, 'adet', 'Abone girişi için direkt bağlı 5(100) A sayaç; dağıtım şirketi mühürler.', {priceKey:'sayacMono', labor:{type:'device'}});
    } else {
    addBomItem(items, K, 'NH sigorta seti (giriş + motor)', n, 'set', 'Giriş bıçaklı sigorta grubu.', {labor:{type:'device'}});
    // Anma akımı motor gücüyle ölçeklenir (denetim 11.12.2026): NH00 gövde 160 A'ya kadar aynı, sigorta buşonu motor akımına göre (≥ 1,6 × In, aM/gG).
    items[items.length-1].spec = 'NH00 yük ayırıcı 160 A (en küçük NH boyu) + 3 × ' + nhSigortaA(s.secPompGuc, pcs.I) + ' A NH00 buşon (motor ~' + String(pcs.I).replace('.', ',') + ' A)';
    addBomItem(items, K, 'Elektronik trifaze sayaç (aktif-reaktif)', 1, 'adet', 'Abone girişi için direkt bağlı sayaç; dağıtım şirketi mühürler.', {priceKey:'sayac', labor:{type:'device'}});
    }
    // Kompanzasyon bu teklifin konusu değil (burak; KURALLAR.md K-07): kalem olarak eklenmez.
    if(s.secPompGuc > 7.5 || (pc.ok && pc.startDipPct > 15)){
      const yv = pcs.yyv || PANO_URUN.yyv[0];
      addBomItem(items, K, 'Yumuşak yol verici', n, 'adet', 'Kalkış akımını ve su darbesini sınırlar (' + s.secPompGuc + ' kW).', {priceKey:'yyv_' + yv.kod, paket:(pc.ok && pc.startDipPct > 15) ? undefined : 'yumusakYolVerici', labor:{type:'device'}});   // kalkış düşümü %15'i aşmıyorsa elzem değil: Uzun ömür paketi
      items[items.length-1].spec = 'Lovato ' + yv.kod + ' · ' + yv.a + ' A / ' + String(yv.kw).replace('.', ',') + ' kW 400 V';
    }
    const fNote = (o.trafoInputM > 0 ? 'Trafo mesafesi ' + o.trafoInputM + ' m. ' : 'Trafo mesafesi girilmedi; 25 m varsayıldı. ') +
      'ΔU %' + fmt(feeder.dropPct) + ' (hedef %3, trafo → motor toplam %5). I≈' + kolonHesap.akim.toFixed(1) + ' A.' + (isHavai ? ' Havai askı hattı.' : ' Yeraltı (kazı hariç).') +
      (feeder.ok ? '' : ' Bu mesafede %3 sağlanamıyor; özel projelendirme gerekli.');
    addBomItem(items, K, 'Ana kolon kablosu (trafo → ADP) — ' + feeder.spec.label, enerjiKablosuM, 'm', fNote,
      Object.assign({cable:feeder.spec, labor:{type:'cable', meters:enerjiKablosuM, section:feeder.spec.section, ends:2, route}}, o.trafoInputM > 0 ? {} : {approx:true, approxHint:'Trafo ve pano konumu netleşince revize edilir.'}));
    if(route === 'kanal' && o.effectiveTrafoM > 50){
      const kanalM = round1(o.effectiveTrafoM * 1.05);
      addBomItem(items, K, 'Kablo kanalı / boru koruması', kanalM, 'm', 'Yeni kanala koruma borusu serimi (kazı ve kapatma hariç).', {approx:true, approxHint:'Güzergâha göre netleşir.', labor:{type:'conduit', meters:kanalM}});
    }
    // Dış denetim #17: hibritte ayrı 'Şebeke bağlantı sigortası' yok; NH sigorta seti şebeke girişini zaten korur (çift kalem olmasın).
    o.mainEquipment && o.mainEquipment.push('ADP + ' + enerjiKablosuM + ' m besleme kablosu');
  }

  // 6) Depolu sistemde hidrofor (depo → bahçe) elektrik tarafı
  if(booster){
    const bc = sizePumpCircuit(booster.motorKw, 15, 0.01, 3, {});
    addBomItem(items, K, 'Hidrofor panosu (TMŞ + kontaktör + termik + kuru çalışma)', 1, 'adet', booster.motorKw + ' kW yüzey pompası kumandası.', {priceKey:'boosterPano', labor:{type:'panel'}});
    if(bc.ok) addBomItem(items, K, 'Hidrofor besleme kablosu', 15, 'm', bc.surface.label + ' · pano → hidrofor.', {cable:bc.surface, labor:{type:'cable', meters:15, section:bc.surface.section, ends:2}});
  }
  return {kolonHesap, feeder, pumpCircuit:pc, isAl, kabloTipAdi};
}

/* ── GES SAATLİK SU ÜRETİMİ (PVGIS ortalama gün profili) ─────────────────────────────────────────
   Her saat: panel gücü = kWp × G/1000 × 0,80 (sıcaklık, kablo ve sürücü kayıpları).
   Sürücü pompayı bu güce göre yavaşlatır: devir oranı n ≈ (P/Pgiriş)^(1/3), en az %60 devir (≈30 Hz) altında durur.
   Düşük devirde debi: pompa eğrisi n²·H0 − (H0−Hop)·q² ile sistem eğrisi Hs + (Hop−Hs)·q² kesişimi (H0 ≈ 1,3·Hop).
   Yaklaşıktır; yıllık kWh değil, sulama aylarında günde kaç m³ basılabildiğini gösterir. */
function gesSuUretimi(s){
  if(typeof PVGIS_PROFILES === 'undefined' || !s || !(s.totKwp > 0) || !s.pumpPick) return null;
  const reg = PVGIS_PROFILES.regions[S.ilSecim] || PVGIS_PROFILES.regions.orta;
  const Qop = s.pumpPick.Qop, Hop = s.pumpPick.Hop || s.toplamManometrikM;
  const Hs = Math.min(Hop * 0.95, Math.max(0, s.systemStaticM ?? s.statikM ?? 0));
  const H0 = 1.3 * Hop;
  const Pin = s.pumpPick.kWin || s.kWGer || s.secPompGuc;
  const need = Number(S.gunlukSu) || 0;
  const months = [];
  for(const m of [4,5,6,7,8,9,10]){
    const prof = reg.months[m];
    if(!prof) continue;
    let m3 = 0, hours = 0, kWh = 0;
    for(const G of prof){
      const P = s.totKwp * G / 1000 * 0.80;
      if(!(P > 0)) continue;
      const n = Math.min(1, Math.cbrt(P / Pin));
      if(n < 0.6) continue;
      const q2 = (n * n * H0 - Hs) / (H0 - Hs);
      if(!(q2 > 0)) continue;
      const q = Math.min(1, Math.sqrt(q2));
      m3 += Qop * q; hours += 1; kWh += Math.min(P, Pin);
    }
    months.push({month:m, hours, m3:Math.round(m3 * 10) / 10, kWh:Math.round(kWh * 10) / 10});
  }
  const season = months.filter(x => x.month >= 5 && x.month <= 9);
  const worst = season.reduce((a, b) => (b.m3 < a.m3 ? b : a), season[0]);
  return {region:reg.ad, source:PVGIS_PROFILES.source, updatedAt:PVGIS_PROFILES.updatedAt, months, worst, need, enough: worst.m3 >= need};
}

/* ══════════════════════════════════════════════════════════════════════/* –– ANA SENARYO HESAP MOTORU ––––––––––––––––––––––––––––––––––––– */
