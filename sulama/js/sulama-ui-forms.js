/* sulama-ui-forms.js — Form render: renderTypeNumberField, renderProductionDetailFields, onArazi, onBasinc, onAdv vb. */

function renderTypeNumberField(id, label, placeholder, opts={}){
  const value = S[id] || '';
  return `<div class="fg${opts.span2?' s2':''}">
    <label>${label}${opts.required?' <span class="req">*</span>':''}</label>
    <input type="number" id="${id}" placeholder="${placeholder}" ${opts.min!==undefined?`min="${opts.min}"`:''} ${opts.max!==undefined?`max="${opts.max}"`:''} ${opts.step!==undefined?`step="${opts.step}"`:''} value="${value}" oninput="onProductionField()"/>
    <div class="field-note" id="fn_${id}">${opts.note||''}</div>
  </div>`;
}
function renderTypeSelectField(id, label, options, opts={}){
  const value = S[id] || opts.defaultValue || '';
  return `<div class="fg${opts.span2?' s2':''}">
    <label>${label}${opts.required?' <span class="req">*</span>':''}</label>
    <select id="${id}" onchange="onProductionField()">
      ${options.map(opt=>`<option value="${opt.value}" ${String(opt.value)===String(value)?'selected':''}>${opt.label}</option>`).join('')}
    </select>
    ${opts.note?`<div class="field-note">${opts.note}</div>`:''}
  </div>`;
}
function clearProductionLayoutState(){
  S.tipSiraArasi=0; S.tipBitkiArasi=0; S.tipAgacAralikM2=0; S.tipToplamSira=0; S.tipTarlaEn=0; S.tipTarlaBoy=0;
  S.tipToplamAgac=0; S.tipAgacDamlaAdet=0; S.tipLateralTip='tek'; S.tipDamlaticiDebi=0; S.tipDamlaticiAralik=0;
  S.tipEkiliOran=100; S.tipLateralYon='uzun'; S.tipDikimTip='tek'; S.tipBahceYasi='olgun'; S.tipDirekArasi=0;
  S.tipSprinklerPreset='standart'; S.tipBaslikAralikX=0; S.tipBaslikAralikY=0; S.tipBaslikDebi=0; S.tipBaslikTip='rotor'; S.tipSulamaAcisi='tam'; S.tipBasinc=0;
  S.tipManualSira=0; S.tipManualLateralM=0; S.tipManualAgac=0; S.tipManualBlok=0;
}
function applyProductionDefaults(force=false){
  const ctx = getFormContext();
  if(!S.uretimTipi || !ctx.isDrip) return;
  const defaults = getProductLayoutDefaults();
  const profile = getCropMethodProfile();
  const applyValue = function(key, value){
    if(value===undefined || value===null || value==='' || Number.isNaN(value)) return;
    if(force || !S[key]) S[key] = value;
  };
  const applyText = function(key, value){
    if(!value) return;
    if(force || !S[key]) S[key] = value;
  };

  applyValue('tipSiraArasi', defaults.rowSpace);
  applyValue('tipDamlaticiAralik', defaults.emitterSpacing);
  applyValue('tipDamlaticiDebi', defaults.emitterFlow);

  if(['sebze','meyve','bag','zeytinlik'].includes(S.uretimTipi)){
    applyValue('tipBitkiArasi', defaults.plantSpace);
  }
  if(['meyve','bag','zeytinlik'].includes(S.uretimTipi)){
    const defaultPlantArea = Number(defaults.rowSpace || 0) * Number(defaults.plantSpace || 0);
    applyValue('tipAgacAralikM2', defaultPlantArea>0 ? +defaultPlantArea.toFixed(1) : 0);
  }
  if(['meyve','bag','zeytinlik'].includes(S.uretimTipi)){
    applyValue('tipAgacDamlaAdet', defaults.emittersPerPlant);
    applyText('tipLateralTip', profile.lateralType || 'tek');
  }
  if(S.uretimTipi==='tarla'){
    applyValue('tipEkiliOran', S.tipEkiliOran || 100);
  }
  if(['meyve','zeytinlik'].includes(S.uretimTipi)){
    applyText('tipBahceYasi', S.tipBahceYasi || 'olgun');
  }
}
function renderProductOptions(){
  const el=document.getElementById('urunTip');
  if(!el) return;
  const list=getProductListForType(S.uretimTipi);
  if(!S.uretimTipi){
    el.innerHTML='<option value="">Önce üretim tipi seçiniz</option>';
    S.urunTip='';
    return;
  }
  el.innerHTML=['<option value="">Ürün seçiniz</option>'].concat(
    list.map(item=>`<option value="${item.key}">${item.ad}</option>`)
  ).join('');
  if(list.some(item=>item.key===S.urunTip)) el.value=S.urunTip;
  else S.urunTip='';
}
function renderProductionDetailFields(){
  const wrap=document.getElementById('typeSpecificWrap');
  const meta=getProductionTypeMeta();
  if(!wrap) return;
  if(!meta){
    wrap.className='type-card empty';
    wrap.innerHTML=`
      <div class="type-card-title">Üretim tipine özel girişler</div>
      <div class="type-card-sub">Önce üretim tipini seçin. Sistem ardından bu arazi düzenine uygun yerleşim sorularını açacak.</div>`;
    return;
  }
  applyProductionDefaults(false);
  const defaults=getProductLayoutDefaults();
  const ctx=getFormContext();
  const methodLabel=getIrrigationMethodName();
  const methodSub = ctx.isSprinkler
    ? 'Bu yöntemde yalnızca alan ölçüsü, sprinkler geometrisi ve basınç bilgisi kullanılır.'
    : ctx.isSalma
      ? 'Bu yöntemde sistem alan ölçüsü ve genel saha bilgisiyle değerlendirilir.'
      : meta.desc;
  let fields='';
  const sprinklerFields = [
    renderTypeNumberField('tipTarlaEn',ctx.isLandscape ? 'Alan Eni (m)' : 'Alan / Bahçe Eni (m)','opsiyonel',{min:5,max:5000,step:1,note:'Girerseniz başlık ve lateral hesabı sahaya daha yakın çıkar.'}),
    renderTypeNumberField('tipTarlaBoy',ctx.isLandscape ? 'Alan Boyu (m)' : 'Alan / Bahçe Boyu (m)','opsiyonel',{min:5,max:5000,step:1}),
    renderTypeNumberField('tipBaslikAralikX','Sprinkler Aralığı X (m)','örn: 8',{min:1,max:30,step:0.5,required:true}),
    renderTypeNumberField('tipBaslikAralikY','Sprinkler Aralığı Y (m)','örn: 8',{min:1,max:30,step:0.5,required:true}),
    renderTypeNumberField('tipBaslikDebi','Başlık Debisi (ton/saat)','örn: 1.1',{min:0.1,max:10,step:0.1,required:true}),
    renderTypeNumberField('tipBasinc','Çalışma Basıncı (bar)','örn: 3.5',{min:1,max:10,step:0.1}),
    renderTypeSelectField('tipBaslikTip','Başlık Tipi',[{value:'rotor',label:'Rotor'},{value:'spray',label:'Spray'},{value:'mp',label:'MP Rotator'}]),
    renderTypeSelectField('tipSulamaAcisi','Sulama Açısı',[{value:'tam',label:'Dairesel'},{value:'yarim',label:'Yarım daire'},{value:'sektor',label:'Sektör'}])
  ].join('');
  if(S.uretimTipi==='tarla'){
    fields = ctx.isSprinkler ? sprinklerFields : ctx.isDrip ? [
      renderTypeNumberField('tipSiraArasi','Sıra Arası Mesafe (m)','örn: 0.7',{min:0.15,max:5,step:0.05,required:true,note:'Damla hat yoğunluğu için ana kaynaktır.'}),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','örn: 0.3',{min:0.1,max:2,step:0.05,required:true}),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','örn: 1.6',{min:0.5,max:16,step:0.5,required:true}),
      renderTypeNumberField('tipEkiliOran','Ekili Alan Yüzdesi (%)','örn: 90',{min:10,max:100,step:1,note:'Boş alan varsa su ve dağıtım hesabı bunu dikkate alır.'}),
      renderTypeSelectField('tipLateralYon','Lateral Yönü',[{value:'uzun',label:'Uzun kenar boyunca'},{value:'kisa',label:'Kısa kenar boyunca'}],{note:'Metraj ve blok mantığını etkiler.'}),
      renderTypeNumberField('tipTarlaEn','Tarla Eni (m)','opsiyonel',{min:5,max:5000,step:1,note:'Girerseniz hat sayısı daha doğru çıkar.'}),
      renderTypeNumberField('tipTarlaBoy','Tarla Boyu (m)','opsiyonel',{min:5,max:5000,step:1,note:'Arazi ölçüsü bilinmiyorsa sistem dönümden türetir.'})
    ].join('') : [
      renderTypeNumberField('tipEkiliOran','Ekili Alan Yüzdesi (%)','örn: 90',{min:10,max:100,step:1}),
      renderTypeNumberField('tipTarlaEn','Tarla Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Tarla Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('');
  } else if(S.uretimTipi==='sebze'){
    fields = ctx.isSprinkler ? sprinklerFields : ctx.isDrip ? [
      renderTypeNumberField('tipSiraArasi','Sıra Arası Mesafe (m)','örn: 1.4',{min:0.2,max:5,step:0.05,required:true,note:'Sebze sıralarını belirler.'}),
      renderTypeNumberField('tipBitkiArasi','Bitki Arası Mesafe (m)','örn: 0.35',{min:0.05,max:2,step:0.05,required:true}),
      renderTypeNumberField('tipToplamSira','Toplam Sıra Sayısı','örn: 48',{min:1,max:5000,step:1,note:'Bilinmiyorsa en-boydan türetilebilir.'}),
      renderTypeSelectField('tipDikimTip','Dikim Düzeni',[{value:'tek',label:'Tek sıra dikim'},{value:'cift',label:'Çift sıra dikim'}],{note:'Lateral sayısını etkiler.'}),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','örn: 0.3',{min:0.1,max:2,step:0.05,required:true}),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','örn: 2',{min:0.5,max:16,step:0.5,required:true}),
      renderTypeNumberField('tipTarlaEn','Tarla Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Tarla Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('') : [
      renderTypeNumberField('tipTarlaEn','Tarla Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Tarla Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('');
  } else if(S.uretimTipi==='meyve'){
    fields = ctx.isSprinkler ? sprinklerFields : ctx.isDrip ? [
      renderTypeNumberField('tipAgacAralikM2','Ağaç Aralığı (m² / ağaç)','örn: 16',{min:1,max:250,step:0.1,required:true,note:'Ağaç yoğunluğu m²/ağaç ile hesaplanır; su tahmini bu değeri esas alır.'}),
      renderTypeNumberField('tipToplamSira','Toplam Sıra Sayısı','örn: 18',{min:1,max:5000,step:1}),
      renderTypeNumberField('tipToplamAgac','Toplam Ağaç Sayısı','manuel girilebilir',{min:1,max:50000,step:1,note:'Bunu girerseniz ağaç hesabı doğrudan kullanılır.'}),
      renderTypeNumberField('tipTarlaEn','Bahçe Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Bahçe Boyu (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipAgacDamlaAdet','Ağaç Başına Damlatıcı','örn: 4',{min:1,max:20,step:1,required:true}),
      renderTypeSelectField('tipLateralTip','Lateral Düzeni',[{value:'tek',label:'Tek lateral'},{value:'cift',label:'Çift lateral'}],{note:'Ağaç altı çift hat istenirse seçin.'}),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','örn: 4',{min:0.5,max:16,step:0.5,required:true}),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','örn: 0.5',{min:0.1,max:3,step:0.05}),
      renderTypeSelectField('tipBahceYasi','Bahçe Durumu',[{value:'genc',label:'Genç bahçe'},{value:'olgun',label:'Olgun bahçe'}],{note:'Ağaç başı damlatıcı yorumunu etkiler.'})
    ].join('') : [
      renderTypeNumberField('tipTarlaEn','Bahçe Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Bahçe Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('');
  } else if(S.uretimTipi==='bag'){
    fields = ctx.isSprinkler ? sprinklerFields : ctx.isDrip ? [
      renderTypeNumberField('tipAgacAralikM2','Omca Aralığı (m² / omca)','örn: 6.5',{min:0.5,max:120,step:0.1,required:true,note:'Omca yoğunluğu bu değerden hesaplanır.'}),
      renderTypeNumberField('tipDirekArasi','Direkler Arası (m)','örn: 6',{min:1,max:15,step:0.1,note:'Montaj planı için referans olur.'}),
      renderTypeNumberField('tipToplamSira','Toplam Sıra Sayısı','örn: 22',{min:1,max:5000,step:1}),
      renderTypeNumberField('tipTarlaEn','Bağ Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Bağ Boyu (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeSelectField('tipLateralTip','Hat Düzeni',[{value:'tek',label:'Tek hat sulama'},{value:'cift',label:'Çift hat sulama'}]),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','örn: 0.5',{min:0.1,max:3,step:0.05}),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','örn: 2',{min:0.5,max:16,step:0.5,required:true})
    ].join('') : [
      renderTypeNumberField('tipTarlaEn','Bağ Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Bağ Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('');
  } else if(S.uretimTipi==='zeytinlik'){
    fields = ctx.isSprinkler ? sprinklerFields : ctx.isDrip ? [
      renderTypeNumberField('tipAgacAralikM2','Ağaç Aralığı (m² / ağaç)','örn: 36',{min:1,max:500,step:0.1,required:true,note:'Seyrek dikimde m²/ağaç bilgisi su tahminini stabilize eder.'}),
      renderTypeNumberField('tipToplamAgac','Toplam Ağaç Sayısı','örn: 120',{min:1,max:50000,step:1}),
      renderTypeNumberField('tipToplamSira','Toplam Sıra Sayısı','opsiyonel',{min:1,max:5000,step:1}),
      renderTypeNumberField('tipAgacDamlaAdet','Ağaç Başına Damlatıcı','örn: 4',{min:1,max:20,step:1,required:true}),
      renderTypeSelectField('tipLateralTip','Lateral Düzeni',[{value:'tek',label:'Tek lateral'},{value:'cift',label:'Çift lateral'}]),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','örn: 4',{min:0.5,max:16,step:0.5,required:true}),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','örn: 0.75',{min:0.1,max:3,step:0.05}),
      renderTypeNumberField('tipTarlaEn','Bahçe Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Bahçe Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('') : [
      renderTypeNumberField('tipTarlaEn','Bahçe Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Bahçe Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('');
  } else if(S.uretimTipi==='peyzaj'){
    fields = ctx.isDrip ? [
      renderTypeNumberField('tipTarlaEn','Alan Eni (m)','örn: 40',{min:5,max:5000,step:1,required:true}),
      renderTypeNumberField('tipTarlaBoy','Alan Boyu (m)','örn: 60',{min:5,max:5000,step:1,required:true}),
      renderTypeNumberField('tipSiraArasi','Hat Aralığı (m)','örn: 1.2',{min:0.2,max:10,step:0.1,required:true}),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','örn: 0.4',{min:0.1,max:3,step:0.05,required:true}),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','örn: 2',{min:0.5,max:16,step:0.5,required:true}),
      renderTypeSelectField('tipLateralYon','Lateral Yönü',[{value:'uzun',label:'Uzun kenar boyunca'},{value:'kisa',label:'Kısa kenar boyunca'}])
    ].join('') : ctx.isSprinkler ? sprinklerFields : [
      renderTypeNumberField('tipTarlaEn','Alan Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Alan Boyu (m)','opsiyonel',{min:5,max:5000,step:1})
    ].join('');
  } else if(S.uretimTipi==='ozel'){
    fields = ctx.isSprinkler ? sprinklerFields : ctx.isDrip ? [
      renderTypeNumberField('tipManualSira','Manuel Sıra Sayısı','örn: 12',{min:1,max:5000,step:1}),
      renderTypeNumberField('tipManualLateralM','Manuel Lateral Toplamı (m)','örn: 850',{min:1,max:500000,step:1}),
      renderTypeNumberField('tipManualAgac','Manuel Ağaç / Bitki Sayısı','örn: 140',{min:0,max:500000,step:1}),
      renderTypeNumberField('tipManualBlok','Manuel Blok Sayısı','örn: 3',{min:1,max:1000,step:1}),
      renderTypeNumberField('tipTarlaEn','Alan Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Alan Boyu (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipDamlaticiDebi','Damlatıcı Debisi (L/h)','opsiyonel',{min:0.5,max:16,step:0.5}),
      renderTypeNumberField('tipDamlaticiAralik','Damlatıcı Aralığı (m)','opsiyonel',{min:0.1,max:3,step:0.05})
    ].join('') : [
      renderTypeNumberField('tipTarlaEn','Alan Eni (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipTarlaBoy','Alan Boyu (m)','opsiyonel',{min:5,max:5000,step:1}),
      renderTypeNumberField('tipManualBlok','Manuel Blok Sayısı','örn: 3',{min:1,max:1000,step:1})
    ].join('');
  }
  wrap.className='type-card';
  wrap.innerHTML=`
    <div class="type-card-head">
      <div>
        <div class="type-card-title">${meta.ad} · ${methodLabel} yerleşimi</div>
        <div class="type-card-sub">${methodSub}</div>
      </div>
      <div class="type-card-badge">${S.uretimTipi==='ozel' ? 'Ön keşif seviyesi' : 'Sahaya yakın yerleşim'}</div>
    </div>
    <div class="type-grid">${fields}</div>
    <div class="type-list">${meta.chips.map(chip=>`<span class="type-pill">${chip}</span>`).join('')}</div>
    <div class="type-footnote">Öncelik kuralı: bu karttaki veriler ana kaynaktır. Hassas ayar kutusu yalnızca ikinci kaynak olarak değerlendirilir. Varsayılan ürün ön kabulü: ${defaults.rowSpace || '-'} m sıra arası.</div>`;
  // Yeni field'lar DOM'a yerleşti — dönüm/en/boy türetmesini şimdi dene
  if(typeof deriveFieldDimensions==='function') deriveFieldDimensions();
  if(typeof renderZonHint==='function') renderZonHint();
  if(typeof renderStep2SanityAlerts==='function') renderStep2SanityAlerts();
}

// Adım 2 altında canlı sanity uyarıları — layout, water, pipe anchor'lı olanlar
function renderStep2SanityAlerts(){
  const el = document.getElementById('step2SanityAlerts');
  if(!el) return;
  if(typeof buildLayoutSanityWarnings!=='function'){ el.innerHTML=''; return; }
  let list = [];
  try { list = buildLayoutSanityWarnings(); } catch(e){ el.innerHTML=''; return; }
  // Sadece form-üstü uyarılar göster — layout, water, pipe
  const relevant = list.filter(u=>['layout','water','pipe'].indexOf(u.anchor)!==-1);
  if(!relevant.length){ el.innerHTML=''; return; }
  const icon = { krit:'✗', warn:'⚠', info:'ℹ' };
  el.innerHTML = `
    <div class="form-sanity-block">
      <div class="form-sanity-head">Değer kontrolü</div>
      ${relevant.map(u=>`
        <div class="form-sanity-item ${u.tip}">
          <span class="fs-ico">${icon[u.tip]||'•'}</span>
          <span class="fs-txt">${u.mesaj}</span>
        </div>`).join('')}
    </div>`;
}
function readProductionInputs(){
  S.uretimTipi = readTextInput('uretimTipi', S.uretimTipi);
  S.urunTip = readTextInput('urunTip', S.urunTip);
  S.tipSiraArasi = readNumericInput('tipSiraArasi');
  S.tipBitkiArasi = readNumericInput('tipBitkiArasi');
  S.tipAgacAralikM2 = readNumericInput('tipAgacAralikM2');
  S.tipToplamSira = readNumericInput('tipToplamSira');
  S.tipTarlaEn = readNumericInput('tipTarlaEn');
  S.tipTarlaBoy = readNumericInput('tipTarlaBoy');
  S.tipToplamAgac = readNumericInput('tipToplamAgac');
  S.tipAgacDamlaAdet = readNumericInput('tipAgacDamlaAdet');
  S.tipDamlaticiDebi = readNumericInput('tipDamlaticiDebi');
  S.tipDamlaticiAralik = readNumericInput('tipDamlaticiAralik');
  S.tipEkiliOran = readNumericInput('tipEkiliOran') || 100;
  S.tipDirekArasi = readNumericInput('tipDirekArasi');
  S.tipBaslikAralikX = readNumericInput('tipBaslikAralikX');
  S.tipBaslikAralikY = readNumericInput('tipBaslikAralikY');
  S.tipBaslikDebi = readNumericInput('tipBaslikDebi');
  S.tipBasinc = readNumericInput('tipBasinc');
  S.tipManualSira = readNumericInput('tipManualSira');
  S.tipManualLateralM = readNumericInput('tipManualLateralM');
  S.tipManualAgac = readNumericInput('tipManualAgac');
  S.tipManualBlok = readNumericInput('tipManualBlok');
  S.tipSprinklerPreset = readTextInput('tipSprinklerPreset', S.tipSprinklerPreset || 'standart');
  S.tipLateralTip = readTextInput('tipLateralTip', S.tipLateralTip || 'tek');
  S.tipLateralYon = readTextInput('tipLateralYon', S.tipLateralYon || 'uzun');
  S.tipDikimTip = readTextInput('tipDikimTip', S.tipDikimTip || 'tek');
  S.tipBahceYasi = readTextInput('tipBahceYasi', S.tipBahceYasi || 'olgun');
  S.tipBaslikTip = readTextInput('tipBaslikTip', S.tipBaslikTip || 'rotor');
  S.tipSulamaAcisi = readTextInput('tipSulamaAcisi', S.tipSulamaAcisi || 'tam');
}
function onProductionTypeChange(){
  const prev = S.uretimTipi;
  S.uretimTipi = readTextInput('uretimTipi', '');
  if(prev!==S.uretimTipi){
    clearProductionLayoutState();
    S.urunTip='';
  }
  applyProductionDefaults(true);
  renderProductOptions();
  renderProductionDetailFields();
  updateDripAdvancedUI();
  onArazi();
}
function onProductChange(){
  S.urunTip = readTextInput('urunTip', '');
  applyProductionDefaults(true);
  renderProductionDetailFields();
  onArazi();
}
function onProductionField(){
  // Kullanıcı tipTarlaEn veya tipTarlaBoy'a el ile yazmışsa derived işaretini kaldır
  // (böylece o değer artık kullanıcı-gerçek olur, diğerini türetir).
  // Event'in hangi alandan geldiğini document.activeElement ile kestiriyoruz.
  const act = document.activeElement;
  if(act && (act.id==='tipTarlaEn' || act.id==='tipTarlaBoy')){
    if(act.dataset.derived==='1'){
      delete act.dataset.derived;
      act.classList.remove('state-applied');
      const hint = document.getElementById('fn_'+act.id);
      if(hint && hint.dataset.derived==='1'){
        hint.textContent = '✓ Manuel değer.';
        hint.className = 'field-note st-manual';
        delete hint.dataset.derived;
      }
    }
  }
  readProductionInputs();
  deriveFieldDimensions();
  if(typeof syncAutoWaterEstimate==='function') syncAutoWaterEstimate('yerleşim değişti');
  updateDripAdvancedUI();
  onAdv();
  renderSuPanel();
  renderBasincPanel();
  renderZonHint();
  renderValidationPanel();
}
function updateDripAdvancedUI(){
  const ctx = getFormContext();
  const info=document.getElementById('advDamlaBahceInfo');
  const yag=document.getElementById('advYag');
  const dml=document.getElementById('advDamla');
  const showDripFields = ctx.isDrip;
  const showFieldTune = ctx.isDrip && ctx.isFieldLike;
  const showOnlyLateral = ctx.isDrip && !ctx.isFieldLike;
  if(yag) yag.style.display=ctx.isSprinkler?'grid':'none';
  if(dml) dml.style.display=showDripFields?'grid':'none';
  ['advField_dmlSiraArasi','advField_dmlDamlAralik','advField_dmlDamlDebi'].forEach(id=>{
    const el=document.getElementById(id);
    if(el) el.style.display=showFieldTune?'flex':'none';
  });
  const lateralEl=document.getElementById('advField_dmlLateralLen');
  if(lateralEl) lateralEl.style.display=showDripFields?'flex':'none';
  // Agac / bahce modunda: gelismis alan grubu yalnizca lateral uzunlugu gosterir
  // Tarla damla alanlari (siraArasi, damlAralik, damlDebi) bahce kartindan geliyor
  const treeAdvancedHideIds = [
    'advField_dmlSiraArasi','advField_dmlDamlAralik','advField_dmlDamlDebi',
    'advField_dmlBitkiArasi','advField_dmlToplamSira',
    'advField_dmlTarlaEn','advField_dmlTarlaBoy',
    'advField_dmlAgacDamlaAdet'
  ];
  if(ctx.isTree){
    treeAdvancedHideIds.forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.style.display='none';
    });
  }
  if(info){
    if(ctx.isTree){
      info.innerHTML = (S.uretimTipi==='bag'
        ? 'Bağ sistemi için damla hesabı yalnızca omca ve sıra planından alınır.'
        : S.uretimTipi==='zeytinlik'
          ? 'Zeytinlikte damla hesabı yalnızca ağaç düzeni kartından alınır.'
          : 'Meyve bahçesinde damla hesabı yalnızca bahçe yerleşim kartından alınır.'
      ) + ' Hassas ayarda aynı veriler tekrar sorulmaz.';
    } else if(showOnlyLateral){
      info.innerHTML = 'Bu üretim tipinde hassas ayar yalnızca lateral uzunluğu gibi mühendislik düzeltmeleri için kullanılır.';
    } else if(showFieldTune){
      info.innerHTML = 'Tarla / sebze damlada ana kaynak üretim kartıdır. Buradaki değerler yalnızca eksik kalan yerleşimi tamamlamak veya lateral uzunluğunu düzeltmek için kullanılır.';
    }
    info.style.display=ctx.isDrip && (ctx.isTree || showOnlyLateral || showFieldTune)?'block':'none';
  }
}
function onArazi(){
  S.araziDonum=parseFloat(document.getElementById('araziDonum').value)||0;
  S.uretimTipi=readTextInput('uretimTipi', S.uretimTipi);
  S.urunTip=document.getElementById('urunTip').value||'';
  readProductionInputs();
  S.uzakNokta=parseFloat(document.getElementById('uzakNokta').value)||0;
  S.kotFarki=parseFloat(document.getElementById('kotFarki').value)||0;
  S.boruCap=document.getElementById('boruCap').value||'';
  S.hatSayisi=Math.max(1,parseInt(document.getElementById('hatSayisi').value)||1);
  const sureEl = document.getElementById('calismaSure');
  const sureVal = sureEl ? parseFloat(sureEl.value) : NaN;
  if(Number.isFinite(sureVal) && sureVal > 0){
    S.calismaSure = sureVal;
  } else if(!(Number.isFinite(Number(S.calismaSure)) && Number(S.calismaSure) > 0)){
    S.calismaSure = 8;
  }
  // ── Dönüm ↔ En ↔ Boy otomatik türetme ──
  // Kural: 3'ten 2'si girilmişse, eksik olanı hesapla (sadece boş ise, kullanıcı değerini ezme).
  // 1 dönüm = 1000 m² · alan = en × boy
  deriveFieldDimensions();
  if(typeof syncAutoWaterEstimate==='function') syncAutoWaterEstimate('ürün / arazi değişti');
  const fn=document.getElementById('fn_uzakNokta');
  if(fn){
    if(S.uzakNokta>0){ fn.className='field-note st-manual'; fn.textContent='✓ '+S.uzakNokta+' m girildi.'; }
    else{ fn.className='field-note st-auto'; fn.textContent='Girilmezse 150 m varsayılır.'; }
  }
  updateDripAdvancedUI();
  onAdv();
  renderSuPanel(); renderBasincPanel();
  renderZonHint();
  renderValidationPanel();
}

// Dönüm / En / Boy türetme — 2'si varsa 3'üncüyü doldur
function deriveFieldDimensions(){
  const donum = Number(S.araziDonum) || 0;
  const enEl = document.getElementById('tipTarlaEn');
  const boyEl = document.getElementById('tipTarlaBoy');
  if(!enEl || !boyEl) return;
  const enVal = Number(enEl.value) || 0;
  const boyVal = Number(boyEl.value) || 0;
  const alanM2 = donum * 1000;
  const hasDonum = donum > 0;
  const hasEn = enVal > 0;
  const hasBoy = boyVal > 0;
  const activeId = document.activeElement ? document.activeElement.id : '';
  const clearHint = id => {
    const hint = document.getElementById('fn_'+id);
    if(hint && hint.dataset.derived==='1'){
      hint.textContent = '';
      hint.className = 'field-note';
      delete hint.dataset.derived;
    }
  };
  const setDerived = (id, val, fromLabel) => {
    const el = document.getElementById(id);
    if(el){
      el.value = Math.round(val);
      el.dataset.derived = '1';
      el.classList.add('state-applied');
    }
    S[id] = Math.round(val);
    const hint = document.getElementById('fn_'+id);
    if(hint){
      hint.className = 'field-note st-applied';
      hint.textContent = '✓ '+Math.round(val)+' m olarak '+fromLabel+'\'dan türetildi.';
      hint.dataset.derived = '1';
    }
  };
  const setDonumFromDimensions = () => {
    const derivedDonum = (enVal * boyVal) / 1000;
    const donumEl = document.getElementById('araziDonum');
    if(donumEl && !donumEl.value){
      donumEl.value = derivedDonum.toFixed(1);
      S.araziDonum = +derivedDonum.toFixed(1);
      const hint = document.getElementById('fn_araziDonum');
      if(hint){
        hint.className = 'field-note st-applied';
        hint.textContent = '✓ '+derivedDonum.toFixed(1)+' dönüm (en × boy\'dan türetildi).';
      }
    }
  };

  if(hasDonum){
    // Dönüm varken en-boy her zaman dönüme göre canlı senkron kalır.
    if(activeId==='tipTarlaEn' && hasEn){
      const boy = alanM2 / enVal;
      if(boy >= 5 && boy <= 5000) setDerived('tipTarlaBoy', boy, 'dönüm ve en');
      return;
    }
    if(activeId==='tipTarlaBoy' && hasBoy){
      const en = alanM2 / boyVal;
      if(en >= 5 && en <= 5000) setDerived('tipTarlaEn', en, 'dönüm ve boy');
      return;
    }
    if(hasEn && !hasBoy){
      const boy = alanM2 / enVal;
      if(boy >= 5 && boy <= 5000) setDerived('tipTarlaBoy', boy, 'dönüm ve en');
      return;
    }
    if(hasBoy && !hasEn){
      const en = alanM2 / boyVal;
      if(en >= 5 && en <= 5000) setDerived('tipTarlaEn', en, 'dönüm ve boy');
      return;
    }
    if(!hasEn && !hasBoy){
      const side = Math.sqrt(alanM2);
      if(side >= 5 && side <= 5000){
        setDerived('tipTarlaEn', side, 'dönüm');
        setDerived('tipTarlaBoy', side, 'dönüm');
      }
      return;
    }
    if(activeId==='araziDonum' && hasEn && hasBoy){
      const ratioLive = clamp(enVal / Math.max(1, boyVal), 0.2, 5);
      const liveEn = Math.sqrt(alanM2 * ratioLive);
      const liveBoy = alanM2 / liveEn;
      if(liveEn >= 5 && liveEn <= 5000 && liveBoy >= 5 && liveBoy <= 5000){
        setDerived('tipTarlaEn', liveEn, 'dönüm');
        setDerived('tipTarlaBoy', liveBoy, 'dönüm');
      }
      return;
    }
    const measuredAreaM2 = enVal * boyVal;
    const areaDiffRatio = measuredAreaM2>0 ? Math.abs(measuredAreaM2 - alanM2) / alanM2 : 0;
    if(areaDiffRatio > 0.01){
      // Her ikisi doluyken dönüm değişirse oranı koruyup ölçekle.
      const ratio = clamp(enVal / Math.max(1, boyVal), 0.2, 5);
      const autoEn = Math.sqrt(alanM2 * ratio);
      const autoBoy = alanM2 / autoEn;
      if(autoEn >= 5 && autoEn <= 5000 && autoBoy >= 5 && autoBoy <= 5000){
        setDerived('tipTarlaEn', autoEn, 'dönüm');
        setDerived('tipTarlaBoy', autoBoy, 'dönüm');
      } else {
        clearHint('tipTarlaEn');
        clearHint('tipTarlaBoy');
      }
    }
    return;
  }

  // Dönüm boşsa, en-boydan dönüm türet.
  const enManual = hasEn && enEl.dataset.derived !== '1';
  const boyManual = hasBoy && boyEl.dataset.derived !== '1';
  if(enManual && boyManual){
    setDonumFromDimensions();
  }
}

// Zon önerisi: debi × çalışma süresi ile min zon hesaplayıp placeholder/hint göster
function renderZonHint(){
  const el = document.getElementById('hatSayisi');
  if(!el) return;
  let hint = document.getElementById('fn_hatSayisi');
  if(!hint){
    hint = document.createElement('div');
    hint.id = 'fn_hatSayisi';
    hint.className = 'field-note';
    el.parentElement && el.parentElement.appendChild(hint);
  }
  // Kullanici su degeri bos olsa bile otomatik tahminden zon onerisi uretilsin.
  const suTahmin = (typeof hesapSu==='function') ? hesapSu() : null;
  const gsManual = Number(S.gunlukSu) || 0;
  const gsAuto = suTahmin && Number(suTahmin.aktif)>0 ? Number(suTahmin.aktif) : 0;
  const gs = gsManual>0 ? gsManual : gsAuto;
  const sSure = Number(S.calismaSure) || 8;
  if(!gs || !S.uretimTipi){
    hint.className = 'field-note st-auto';
    hint.textContent = 'Günlük su ve üretim tipi girince otomatik öneri çıkar.';
    el.placeholder = 'örn: 3';
    return;
  }
  // Sistemin saatlik debi ihtiyacı
  const saatlikIhtiyac = gs / sSure;      // m³/h
  let plan = null;
  if(typeof getHydraulicZoneDemand==='function'){
    try {
      plan = getHydraulicZoneDemand(saatlikIhtiyac, Number(S.hatSayisi)||1);
    } catch(e){
      plan = null;
    }
  }

  if(plan){
    const minZon = Math.max(1, Number(plan.minZones)||1);
    const girilen = Math.max(1, parseInt(el.value)||1);
    el.placeholder = 'önerilen: ' + minZon;
    // FIX: Yağmurlama + büyük başlık sayısı → zon değil rotasyon bilgisi göster
    const _isSprinkler = S.sulamaYontem === 'yagmurlama';
    const _zonCapped = plan.zonCapped;
    if(_isSprinkler && (minZon > 8 || _zonCapped)){
      el.placeholder = 'önerilen: 1-2';
      hint.className = 'field-note st-auto';
      hint.innerHTML = 'Yağmurlama sisteminde pompa <b>'+Number(plan.maxUnits||1)+' başlığı</b> aynı anda çalıştırır, ' +
        'geri kalanları sırayla sular (rotasyon). Zon sayısını <b>1-2</b> bırakın.';
    } else if(girilen < minZon){
      hint.className = 'field-note err';
      hint.innerHTML = '⚠ <b>En az '+minZon+' zon gerekli.</b> Yerleşim debisi '+Number(plan.layoutDemandM3h||0).toFixed(1)+' ton/saat, pompa aynı anda '+Number(plan.availableFlowM3h||0).toFixed(1)+' ton/saat verebilir.';
    } else if(girilen > minZon + 2){
      hint.className = 'field-note err';
      hint.innerHTML = '⚠ <b>'+girilen+' zon fazla.</b> Bu arazi için hesaplanan minimum <b>'+minZon+'</b>. '+minZon+' ile bırakın.';
    } else if(girilen === 1 && minZon === 1){
      hint.className = 'field-note st-manual';
      hint.textContent = '✓ 1 zon — tüm alan aynı anda sulanabilir, ek bölme gerekmiyor.';
    } else {
      hint.className = 'field-note st-manual';
      hint.textContent = '✓ '+girilen+' zon hidrolik olarak uygun (hesaplanan minimum: '+minZon+').';
    }
    if(gsManual<=0){
      if(hint.innerHTML){
        hint.innerHTML += ' <span style="color:var(--tx3)">(su tahmini otomatik kullanıldı)</span>';
      } else {
        hint.textContent += ' (su tahmini otomatik kullanıldı)';
      }
    }
    return;
  }

  const approx = Math.max(1, Math.round((Number(S.araziDonum)||1) * (S.sulamaYontem==='yagmurlama' ? 0.15 : 0.10)));
  el.placeholder = 'önerilen: ' + approx;
  hint.className = 'field-note st-auto';
  hint.textContent = 'Yerleşim debisi tamamlanınca zon önerisi kendini günceller. Ön öneri: en az '+approx+' zon.';
  if(gsManual<=0) hint.textContent += ' (su tahmini otomatik kullanıldı)';
}
function onGunlukSu(_src){
  const v=parseFloat(document.getElementById('gunlukSu').value)||0;
  S.gunlukSu=v;
  if(v>0){ S.gunlukSuState='manual'; setFieldState('gunlukSu','manual','✓ Manuel değer.'); }
  else { S.gunlukSuState='empty'; setFieldState('gunlukSu','',''); }
  renderSuPanel();
  renderBasincPanel();
  renderZonHint();
  renderValidationPanel();
}
function onBasinc(){
  const v=parseFloat(document.getElementById('basinc').value)||0;
  S.basinc=v;
  if(v>0){ S.basincState='manual'; setFieldState('basinc','manual','✓ Manuel basınç kullanılıyor.'); }
  else { S.basincState='empty'; setFieldState('basinc','','Boş – otomatik hesap aktif.'); }
  renderBasincPanel();
  renderValidationPanel();
}
function onAdv(){
  readProductionInputs();
  S.spAralikX=readNumericInput('spAralikX');
  S.spAralikY=readNumericInput('spAralikY');
  S.spDebi=readNumericInput('spDebi');
  S.spBasinc=readNumericInput('spBasinc');
  S.dmlSiraArasi=readNumericInput('dmlSiraArasi');
  S.dmlDamlAralik=readNumericInput('dmlDamlAralik');
  S.dmlDamlDebi=readNumericInput('dmlDamlDebi');
  S.dmlLateralLen=readNumericInput('dmlLateralLen');
  S.dmlBitkiArasi=readNumericInput('dmlBitkiArasi');
  S.dmlToplamSira=readNumericInput('dmlToplamSira');
  S.dmlTarlaEn=readNumericInput('dmlTarlaEn');
  S.dmlTarlaBoy=readNumericInput('dmlTarlaBoy');
  S.dmlAgacDamlaAdet=readNumericInput('dmlAgacDamlaAdet');
  S.dmlLateralTip=readTextInput('dmlLateralTip', S.dmlLateralTip || 'tek');
  updateDripAdvancedUI();
  const yag = S.sulamaYontem==='yagmurlama' && getSprinklerLayoutModel().exact;
  const drip = getDripLayoutModel();
  const dml = S.sulamaYontem==='damla' && drip.exact;
  S.advParamGirildi = yag || dml;
  const not=document.getElementById('advNotice');
  if(not){
    if(S.advParamGirildi){
      not.innerHTML='<b style="color:var(--gr)">hassas hesap modu</b> — yerleşim bilgisi yeterli, zon önerisi güçlü veriyle üretilecek.';
      not.style.borderColor='#1A8A47';
    } else if(S.sulamaYontem==='damla' && (drip.orchard || S.uretimTipi==='ozel')){
      not.innerHTML='<b style="color:var(--or)">ön kabul modu</b> — üretim düzeni eksik. Liste ve zon önerisi detay yerleşim tamamlanınca kesinleşir.';
      not.style.borderColor='#7A5A00';
    } else {
      not.innerHTML='<b style="color:var(--or)">ön tahmin modu</b> — hassas ayar girilmedi, sistem üretim kartı ve varsayımlarla çalışıyor.';
      not.style.borderColor='#3A2800';
    }
  }
  renderValidationPanel();
}
function setFieldState(id,state,msg){
  const el=document.getElementById(id); if(!el) return;
  const fn=document.getElementById('fn_'+id);
  el.classList.remove('state-auto','state-applied','state-manual');
  if(state==='manual') el.classList.add('state-manual');
  else if(state==='applied') el.classList.add('state-applied');
  if(fn){ fn.className='field-note'+(state?' st-'+state:''); fn.textContent=msg||''; }
}

/* Kapsam seçilince ilgili formun başlığından devam edilir. */
function focusActiveStepHeading(){
  const heading = document.querySelector('.sec.act .stitle');
  if(!heading) return;
  heading.tabIndex = -1;
  heading.focus({preventScroll:true});
  const companion = document.querySelector('.prog');
  const start = companion && companion.getClientRects().length ? companion : heading;
  start.scrollIntoView({block:'start'});
}

document.getElementById('modeSelect')?.addEventListener('click', function(event){
  if(event.target.closest('.mode-btn')) focusActiveStepHeading();
});

/* The companion reads the active form; only the existing calculator writes its values. */
function mountConfigurationCompanion(){
  const rail = document.querySelector('.prog');
  const form = document.querySelector('main.pad') || document.querySelector('.pad');
  if(!rail || !form) return;

  const companion = document.createElement('div');
  companion.className = 'config-companion';
  const progress = document.getElementById('progSteps');
  const summary = rail.querySelector('.field-summary');
  rail.append(companion);
  companion.append(progress);
  const figure = document.createElement('figure');
  figure.className = 'config-exhibit';
  figure.innerHTML = `
    <div class="config-visual">
      <img alt="" width="640" height="480" decoding="async" loading="lazy" hidden>
      <svg class="well-section" viewBox="0 0 400 244" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <pattern id="well-strata" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M-2 10 10 -2M8 10l4-4" fill="none" stroke="#d0c8b7" stroke-width=".7"/>
          </pattern>
        </defs>
        <rect width="400" height="244" fill="#eeebe2"/>
        <path d="M0 53h400v191H0Z" fill="#e4dfd1"/>
        <path d="m0 97 77 9 81-7 101 13 71-5 70 5v49l-73-9-63 6-103-15-73 8-88-13Z" fill="#ded8c8"/>
        <path d="m0 163 104 12 89-9 87 12 60-6 60 5v67H0Z" fill="url(#well-strata)"/>
        <path d="M0 53h400" stroke="#908b7c" stroke-width="1.5"/>
        <path d="M147 42v174h48V42" fill="#f9f8f2" stroke="#666c62" stroke-width="2"/>
        <path d="M153 44v167h36V44" fill="none" stroke="#a7aaa0"/>
        <path d="M138 43h66" stroke="#4b5049" stroke-width="4"/>
        <g class="well-static" visibility="hidden">
          <rect class="well-water" x="154" y="53" width="34" height="0" fill="#b8cece"/>
          <path class="well-static-line" d="M91 0h98" stroke="#005e72" stroke-width="2" stroke-dasharray="5 3"/>
        </g>
        <path class="well-dynamic-line" visibility="hidden" d="M154 0h96" stroke="#944615" stroke-width="2.5"/>
        <g fill="none" stroke="#6d7268"><path d="M205 43h32m-37 173h37"/><path d="M69 53v163m-4-163h8m-8 41h8m-8 41h8m-8 40h8m-8 41h8"/></g>
        <g fill="#343a32" font-size="12" font-family="Arial,sans-serif">
          <text x="243" y="47">Kuyu ağzı</text><text x="243" y="220">Kuyu tabanı</text>
        </g>
      </svg>
    </div>
    <figcaption><h3></h3><dl class="config-readings"></dl></figcaption>`;
  companion.append(figure);
  if(summary) companion.append(summary);

  const image = figure.querySelector('img');
  const drawing = figure.querySelector('.well-section');
  const caption = figure.querySelector('h3');
  const readings = figure.querySelector('dl');
  const number = new Intl.NumberFormat('tr-TR', {maximumFractionDigits:3});

  function measure(value,unit){
    return value == null ? '—' : number.format(value)+' '+unit;
  }
  function photograph(file, title){
    const url = 'assets/sulama/'+file+'.webp';
    if(image.getAttribute('src') !== url) image.src = url;
    caption.textContent = title;
  }
  function drawWell(data){
    const depth = data.kuyuDerinlikM;
    const still = data.statikM;
    const pumping = data.dinamikM;
    const inWell = level => depth > 0 && level != null && level >= 0 && level <= depth;
    const y = level => 53 + 158 * level / depth;
    const stillGroup = drawing.querySelector('.well-static');
    stillGroup.setAttribute('visibility', inWell(still) ? 'visible' : 'hidden');
    if(inWell(still)){
      const water = drawing.querySelector('.well-water');
      water.setAttribute('y', y(still));
      water.setAttribute('height', 211-y(still));
      drawing.querySelector('.well-static-line').setAttribute('transform','translate(0 '+y(still)+')');
    }
    const line = drawing.querySelector('.well-dynamic-line');
    line.setAttribute('visibility', inWell(pumping) ? 'visible' : 'hidden');
    if(inWell(pumping)) line.setAttribute('transform','translate(0 '+y(pumping)+')');
    caption.textContent = 'Kuyu kesiti';
    return [
      ['Kuyu derinliği',measure(depth,'m')],
      ['Statik su seviyesi',measure(still,'m'),'static'],
      ['Dinamik su seviyesi',measure(pumping,'m'),'dynamic']
    ];
  }
  function refresh(){
    const step = form.querySelector('.sec.act')?.id;
    if(!step) return;
    rail.dataset.configStep = step;
    figure.hidden = step === 'step5';
    const data = sistemOzeti(step === 'step5' ? S._lastEngineResult : null);
    for(const [id,value,unit] of [['summary-depth',data.kuyuDerinlikM,'m'],['summary-area',data.araziDonum,'dönüm'],['summary-water',data.gunlukM3,'ton/gün']]){
      document.getElementById(id).textContent=measure(value,unit);
    }
    if(figure.hidden) return;
    drawing.style.display = step === 'step1' ? 'block' : 'none';
    image.hidden = step === 'step1';
    let values;
    if(step === 'step1') values = drawWell(data);
    if(step === 'step2'){
      photograph('arazi','Arazi ve su dağıtımı');
      values = [['Arazi',measure(data.araziDonum,'dönüm')],['Sulama yöntemi',({damla:'Damla',yagmurlama:'Yağmurlama',salma:'Salma'})[data.sulamaYontem]],['Saatlik su ihtiyacı',measure(data.saatlikIhtiyac,'ton/saat')]];
    }
    if(step === 'step3' || step === 'step4'){
      const source = data.enerji;
      const energyName = ({solar:'Güneş',gunes:'Güneş',hibrit:'Hibrit',sebeke:'Şebeke'})[source];
      photograph(step==='step4'?'pompa':source==='sebeke'?'sebeke':source==='hibrit'?'hibrit':'gunes',step==='step4'?'Pompa ve ekipman seçimi':'Enerji kaynağı');
      values = [['Besleme',energyName],['Saatlik su ihtiyacı',measure(data.saatlikIhtiyac,'ton/saat')],['Kuyu debisi',measure(data.kuyuDebiM3h,'ton/saat')]];
    }
    if(step === 'stepE'){
      photograph('pano','Pompa kumanda panosu');
      values = [];
    }
    if(!values) return;
    const fragment = document.createDocumentFragment();
    for(const [label,value,marker] of values){
      const row = document.createElement('div');
      if(marker) row.className = 'reading-'+marker;
      const term = document.createElement('dt');
      const amount = document.createElement('dd');
      term.textContent = label;
      amount.textContent = value || '—';
      row.append(term, amount);
      fragment.append(row);
    }
    readings.replaceChildren(fragment);
  }
  let frame = 0;
  function queueRefresh(){
    if(frame) return;
    frame = requestAnimationFrame(()=>{
      frame = 0;
      refresh();
    });
  }
  form.addEventListener('input',queueRefresh);
  form.addEventListener('change',queueRefresh);
  form.addEventListener('click',queueRefresh);
  form.addEventListener('sulama-form-restored',refresh);
  new MutationObserver(records=>{
    if(records.some(r=>r.target.matches('.sec,.rb,.dtab,.rb-hedef') || r.target.id==='resultContent')) queueRefresh();
  }).observe(form,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-pressed']});
  refresh();
}
mountConfigurationCompanion();

const siteMenu = document.getElementById('siteMenu');
siteMenu?.addEventListener('click', event=>{
  if(event.target.closest('a[href^="#"]')) siteMenu.open = false;
});
siteMenu?.addEventListener('keydown', event=>{
  if(event.key === 'Escape' && siteMenu.open){
    event.preventDefault();
    siteMenu.open = false;
    siteMenu.querySelector('summary').focus();
  }
});

/* Kayıt yükleme, başlangıç modülleri varsayılan alanları çizdikten sonra yapılır. */
function connectSavedForm(){
  const form = document.getElementById('hesap');
  if(!form) return;
  const fields = 'input[type="number"][id],select[id]';
  function hydrateFields(){
    form.querySelectorAll(fields).forEach(field=>{
      if(!Object.hasOwn(S,field.id) || field.closest('#step5,#elkResult,#savedQuoteView')) return;
      const value = S[field.id];
      if(value != null) field.value = String(value);
    });
  }
  if(girdileriYukle()){
    hydrateFields();
    form.querySelectorAll('[id^="rb_"]').forEach(group=>{
      const value = S[group.id.slice(3)];
      if(value == null) return;
      group.querySelectorAll('.rb').forEach(button=>{
        button.classList.toggle('sel',button.dataset.val===value);
      });
    });
    renderProductOptions();
    renderProductionDetailFields();
    hydrateFields();
    setDmod(S.dmod);
    document.getElementById('kotGrup').style.display=S.egimDurum==='egimli'?'block':'none';
    updateDripAdvancedUI();
    updateHedefUI();
    chkSebeke();
    setHesapModu(location.hash==='#kuyu-montaji'?'elektrik':S.hesapModu);
    renderSuPanel();
    renderBasincPanel();
    form.dispatchEvent(new Event('sulama-form-restored'));
  }
  function save(event){
    const target = event.target;
    if(target.closest('[onclick="yeniHesap()"]')){
      girdileriSil();
      return;
    }
    if(target.matches(fields) && form.contains(target) && !target.closest('#step5,#elkResult,#savedQuoteView')){
      S[target.id] = target.type==='number' ? (Number.isFinite(target.valueAsNumber)?target.valueAsNumber:null) : target.value;
    }else if(!target.closest('.rb,.dtab,.rb-hedef,.mode-btn,[data-start-mode],.btn,.btn-apply')){
      return;
    }
    girdileriKaydet();
  }
  document.addEventListener('input',save);
  document.addEventListener('change',save);
  document.addEventListener('click',save);
}
if(typeof window!=='undefined' && typeof window.addEventListener==='function'){
  window.addEventListener('DOMContentLoaded',()=>setTimeout(connectSavedForm,0),{once:true});
}
