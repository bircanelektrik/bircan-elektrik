/* sulama-electric-ui.js — Hesap kapsamı seçimi ("yalnız elektrik" / "tamamı"), elektrik teklifi ekranı ve kur güncellemesi */

function setHesapModu(mode){
  S.hesapModu = mode === 'elektrik' ? 'elektrik' : 'tam';
  document.querySelectorAll('#modeSelect .mode-btn').forEach(function(b){
    var on = b.dataset.mode === S.hesapModu;
    b.classList.toggle('sel', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  var elk = S.hesapModu === 'elektrik';
  var stepE = document.getElementById('stepE');
  if(stepE) stepE.classList.toggle('act', elk);
  var prog = document.getElementById('progSteps');
  if(prog) prog.style.display = elk ? 'none' : '';
  ['step1','step2','step3','step4','step5'].forEach(function(id){
    var el = document.getElementById(id);
    if(!el) return;
    if(elk){ el.dataset.wasActive = el.classList.contains('act') ? '1' : ''; el.classList.remove('act'); el.style.display = 'none'; }
    else { el.style.display = ''; }
  });
  // İşçilik ayarları iki modda da görünsün: kutuyu etkin ekrana taşı
  var lf = document.getElementById('laborFields');
  if(lf){
    if(elk){ var nav = stepE.querySelector('.navbtns'); stepE.insertBefore(lf, nav); }
    else { var cf = document.querySelector('#step3 .cost-fields'); if(cf && cf.parentNode) cf.parentNode.insertBefore(lf, cf.nextSibling); }
  }
  if(!elk && typeof goTo === 'function') goTo(window._currentStep || 1);
}

/* Koşullu alanlar yalnız görünür olduklarında okunur; gizli bir alanda kalan eski değer (ör. önce şebekede yazılan
   500 m trafo mesafesi) hesaba sızmaz (11.12.2026, burak). */
function electricFormState(){
  var sel = function(id, d){ var b = document.querySelector('#'+id+' .sel'); return b ? b.dataset.val : d; };
  var sys = sel('rb_elkSistem','sebeke');
  var kuyu = sel('rb_kuyuMontaj','mevcut');
  var hat = sel('rb_elkHat','yeralti');
  var hedef = sel('rb_gunesHedef','gunes');
  var grid = sys !== 'solar', solar = sys !== 'sebeke';
  return {sys:sys, kuyu:kuyu, hat:hat, hedef:hedef, show:{
    elkPompaDer: kuyu !== 'mevcut', mevcutKabloBox: kuyu === 'mevcut',
    elkTrafoMesafe: grid, rb_elkIletken: grid,
    elkDcMesafe: solar, elkIl: solar, rb_gunesHedef: sys === 'solar',
    elkSaat: sys !== 'solar' || hedef === 'saat',
    rb_elkHat: grid, rb_elkGuzergah: grid && hat !== 'havai'   // yalnız güneşte pano → kuyu başı kısa hat: yer altı, yeni kanal kabulü
  }};
}
var elkSaatHatasi = null;
function readElectricForm(){
  var st = electricFormState(), on = st.show;
  var num = function(id){ var el = document.getElementById(id); if(!el || el.value === '') return null; var v = el.valueAsNumber; if(v === undefined || isNaN(v)) v = Number(String(el.value).replace(',', '.')); return Number.isFinite(v) ? v : null; };
  var sel = function(id, d){ var b = document.querySelector('#'+id+' .sel'); return b ? b.dataset.val : d; };
  var chk = function(id){ var el = document.getElementById(id); return !!(el && el.checked); };
  S.elkMotorKw = num('elkMotorKw');
  S.motorFaz = sel('rb_motorFaz','tri');
  S.motorGerilim = S.motorFaz === 'mono' ? 230 : 400;   // faz gerilimi belirler (burak, 11.12.2026)
  S.motorAkim = num('motorAkim');
  S.motorCosfi = num('motorCosfi');
  S.motorVerim = num('motorVerim');
  S.kuyuMontaj = st.kuyu;
  S.pompaTakili = st.kuyu === 'montaj' ? 'hayir' : 'evet';
  S.mevcutKuyuKablosu = st.kuyu === 'mevcut' ? 'evet' : 'hayir';
  S.elkPompaDer = on.elkPompaDer ? num('elkPompaDer') : null;
  S.mevcutKabloKesit = on.mevcutKabloBox ? num('mevcutKabloKesit') : null;
  S.mevcutKabloDamar = on.mevcutKabloBox ? num('mevcutKabloDamar') : null;
  S.motorKabloToplamM = on.mevcutKabloBox ? num('motorKabloToplamM') : null;
  S.sistemTercih = st.sys;
  S.sebekeDurum = st.sys === 'solar' ? 'yok' : 'var';
  S.trafoMesafe = on.elkTrafoMesafe ? (num('elkTrafoMesafe') || 0) : 0;
  S.panelWellDistance = num('elkPanoKuyu');
  S.dcMesafe = on.elkDcMesafe ? num('elkDcMesafe') : null;
  S.hatTip = on.rb_elkHat ? st.hat : 'yeralti';
  S.kabloMalzeme = on.rb_elkIletken ? sel('rb_elkIletken','bakir') : 'bakir';
  S.kabloGuzergah = on.rb_elkGuzergah ? sel('rb_elkGuzergah','kanal') : 'kanal';
  S.ilSecim = on.elkIl ? ((document.getElementById('elkIl') || {}).value || 'orta') : (S.ilSecim || 'orta');
  S.gunesHedef = st.sys === 'solar' ? st.hedef : (st.sys === 'hibrit' ? 'gunes' : null);
  // F04 (18.12.2026): boş alan varsayılan 8 saat; 0, eksi ve 20 üstü 8'e çevrilmez, teklif ekranında engellenir.
  var saat = on.elkSaat ? num('elkSaat') : null;
  S.calismaSure = saat === null ? 8 : saat;
  elkSaatHatasi = on.elkSaat && saat !== null && !(saat >= 1 && saat <= 20) ? 'Günde kaç saat çalışacak: 1 ile 20 saat arasında olmalı' : null;
  // KURAL (burak 11.12.2026): "müşteride olan kalem" yok; her kalem yeni ve fiyatlı (KURALLAR.md K-01).
  ['laborRateTl','overheadPct','profitPct','mobilizationTl','materialMarkupPct','kabloIskontoPct'].forEach(function(k){ S[k] = num(k); });
  if(typeof readProfitMode === 'function') readProfitMode();
}

function syncElectricForm(){
  var st = electricFormState();
  Object.keys(st.show).forEach(function(id){
    var el = document.getElementById(id); if(!el) return;
    var box = el.tagName === 'DETAILS' ? el : el.closest('.fg');
    if(box) box.style.display = st.show[id] ? '' : 'none';
  });
  // Sürücü yalnız güneşli sistemlerde bulunur; şebekede aynı yerdeki pano pompa panosudur.
  document.querySelectorAll('[data-pano-adi]').forEach(function(x){ x.textContent = st.sys === 'sebeke' ? 'Pompa panosu' : 'Sürücü panosu'; });
  document.querySelectorAll('[data-pano-adindan]').forEach(function(x){ x.textContent = st.sys === 'sebeke' ? 'Pompa panosundan' : 'Sürücü panosundan'; });
  // Monofaze motor en çok MONO_MAKS_KW; üstü seçilemez. Seçili güç sınırı aşıyorsa seçim boşalır ve neden yazılır.
  var guc = document.getElementById('elkMotorKw'), mono = !!document.querySelector('#rb_motorFaz .sel[data-val="mono"]'), monoNot = document.getElementById('monoNot');
  if(guc){
    Array.prototype.forEach.call(guc.options, function(o){ o.disabled = mono && Number(o.value) > MONO_MAKS_KW; });
    if(mono && Number(guc.value) > MONO_MAKS_KW) guc.value = '';
    if(monoNot) monoNot.hidden = !mono;
  }
}
/* İlk yüklemede ve kayıtlı girdiler geri yüklenince (girdileriYukle sınıfı doğrudan değiştirir) görünürlük yeniden uygulanır. */
function watchElectricForm(){
  var stepE = document.getElementById('stepE'); if(!stepE || typeof MutationObserver === 'undefined') return;
  var t = null;
  new MutationObserver(function(){ if(t) return; t = setTimeout(function(){ t = null; syncElectricForm(); }, 0); })
    .observe(stepE, {subtree:true, attributes:true, attributeFilter:['class']});
}

function dcTeklifKontrolu(r){
  // 11.12.2026: sürücü DC girişi, dizi gerilimi ve DC koruma anma değerleri hesaptan (scenario.dcCheck, scenario.dcKoruma) gelir.
  var s = r.scenario || {}, dc = s.dcCheck, dk = s.dcKoruma; if(!r.sizing || !dc) return '';
  var esc = escapeReportHtml, v = function(n){ return Number(n).toLocaleString('tr-TR', {maximumFractionDigits:1}) + ' V'; };
  var ok = function(b){ return b ? '<span class="ok">✓ Uygun</span>' : '<span class="err">✗ Uygun değil</span>'; };
  var rows = r.cost && r.cost.rows || [];
  var fiyat = function(ad){ var x = rows.find(function(k){ return k.name === ad; }); if(!x) return '—'; if(x.ayriTeklif) return 'Ayrıca teklif alınız'; if(x.awaiting || !(x.unitPrice > 0)) return 'Fiyat bekleniyor'; return ledgerTl(x.unitPrice) + (x.priceKind === 'kabul' ? ' (kabul, teyit)' : ''); };
  var dizi = [
    ['Soğukta açık devre gerilimi (' + dc.tmin + ' °C)', dc.ns + ' × ' + String(dc.vocCold).replace('.', ',') + ' V = ' + v(dc.vocStr), '≤ ' + v(dc.vdcMax) + ' (sürücü azami DC)', ok(dc.vocOk)],
    ['Sıcakta çalışma gerilimi (hücre 70 °C)', dc.ns + ' × ' + String(dc.vmpHot).replace('.', ',') + ' V = ' + v(dc.vmpHotStr), '≥ ' + v(dc.mpptMin) + ' (MPPT alt sınırı)', ok(dc.mpptOk)],
    ['25 °C çalışma gerilimi', v(dc.vmpStcStr), dc.mpptMax ? '≤ ' + v(dc.mpptMax) + ' (MPPT üst sınırı)' : 'föyde üst sınır yok', dc.mpptMaxOk ? ok(true) : '<span class="warn">MPPT dışına çıkar</span>'],
    ['Tam çıkış gerilimi için', v(dc.vmpHotStr) + ' (sıcak) · ' + v(dc.vmpStcStr) + ' (25 °C)', '≥ ' + v(dc.vFull), dc.fullOk ? ok(true) : '<span class="warn">Sıcakta devir düşer</span>'],
    ['DC giriş akımı', dc.strings + ' dizi × ' + String(+(dc.iscTot / (dc.strings || 1)).toFixed(2)).replace('.', ',') + ' A × 1,25 = ' + String(+(dc.iscTot * 1.25).toFixed(1)).replace('.', ',') + ' A', '≤ ' + (dc.idcModel ? '' : '~') + String(dc.idcMax).replace('.', ',') + ' A' + (dc.idcModel ? ' (föy)' : ' (tipik)'), ok(dc.iOk)]
  ];
  var kor = dk ? dk.kalemler.map(function(k){ return [k.ad + ' × ' + k.adet, k.spec, fiyat(k.ad)]; }) : [];
  return '<section class="inv-block dc-kontrol"><h3>Sürücü DC girişi ve DC koruma</h3>' +
    '<p><small>Panel: ' + esc(dc.panel) + '. Sürücü: ' + esc(dc.kaynak) + '.</small></p>' +
    '<div class="cost-scroll"><table class="cmp-tbl"><thead><tr><th>Kontrol</th><th>Dizi</th><th>Sınır</th><th>Sonuç</th></tr></thead><tbody>' +
    dizi.map(function(x){ return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td><td>' + x[3] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    (dk ? '<p>DC koruma gerilim sınıfı: <b>' + dk.sinif + ' V DC</b> (istenen ≥ ' + v(dk.vReq) + ': dizi soğuk Voc ve 1,2 × STC Voc büyüğü). ' + esc(dk.not || '') + '</p>' +
      '<div class="cost-scroll"><table class="cmp-tbl"><thead><tr><th>Kalem</th><th>Ürün ve anma değerleri</th><th>Birim fiyat</th></tr></thead><tbody>' +
      kor.map(function(x){ return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td><td>' + esc(x[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
    '</section>';
}

function renderElectricQuote(){
  readElectricForm();
  var out = document.getElementById('elkResult');
  var r = elkSaatHatasi ? {available:false, missing:[elkSaatHatasi], notes:[]} : hesapElektrikTeklifi();
  var esc = escapeReportHtml;
  var tr = function(v){ return String(v).replace('.', ','); };
  if(!r.available){
    window._elkSonuc = null;   // eski teklif ve sistem çıktısı geçersiz girdide kullanılmasın
    out.innerHTML = '<div class="box warn"><span><b>Teklif için eksik bilgi:</b> ' + r.missing.map(esc).join(', ') + '.' +
      (r.notes.length ? '<br>' + r.notes.map(esc).join('<br>') : '') + '</span></div>';
    return r;
  }
  var c = r.circuit, f = r.feeder, u = r.inputsUsed;
  var keep = S.kuyuMontaj === 'mevcut';
  var td = r.gerilimDusumu;   // SL-01: kuyu içi kablo bilinmiyorsa toplam doğrulanamaz
  var z = r.sizing;
  var kablo = c && c.ok
    ? '<li>' + (z ? 'Sürücü' : 'Pano') + ' → kuyu başı (yeni): <b>' + esc(c.surface.label) + '</b> (ΔU %' + tr(c.dropSurfacePct) + ')</li>' +
      (keep ? '<li>Kuyu başı → motor: mevcut dalgıç kablo kalıyor; yenilenmez, fiyatlanmaz.</li>' : '<li>Kuyu başı → motor (yeni): <b>' + esc(c.well.label) + '</b> (ΔU %' + tr(c.dropWellPct) + ')</li>') +
      (f ? '<li>Besleme noktası → pano: <b>' + esc(f.spec.label) + '</b> (ΔU %' + tr(f.dropPct) + ')</li>' : '') +
      '<li>Motor akımı <b>' + tr(c.I.toFixed(1)) + ' A</b> (' + (u.akimKaynak === 'etiket' ? 'etiketten' : 'tahmini') + ')</li>' +
      (td.tamMi ? '<li>' + (f ? 'Besleme noktası' : 'Sürücü') + ' → motor toplam ΔU <b>%' + tr(td.bilinenYuzde) + '</b> (sınır %5): <b>' + (td.uygun ? 'uygun' : 'uygun değil') + '</b></li>'
        : '<li>Bilinen hatlardaki ΔU toplamı <b>%' + tr(td.bilinenYuzde) + '</b>. ' + (td.uygun === false ? 'Kuyu içi kablo hariç %5 sınırı aşılıyor: <b>uygun değil</b>' : 'Motora kadar toplam: <b>doğrulanamadı</b>') + '</li>')
    : '<li class="box err">' + esc(c ? c.reason : 'Kesit hesaplanamadı') + '</li>';
  var ges = z ? '<div class="inv-block ges-sizing"><h3>Güneş boyutlandırması</h3><ul>' +
      '<li>Pompa giriş gücü: <b>' + tr(z.pinKw) + ' kW</b> (etiket ' + tr(u.motorKw) + ' kW mil gücü ÷ verim ' + tr(u.verim) + ')</li>' +
      '<li>Günlük enerji hedefi: <b>' + (z.target === 'saat' ? tr(z.demandKwh) + ' kWh/gün (' + z.hours + ' saat tam güç)' : 'yok, güneş oldukça çalışır') + '</b></li>' +
      '<li>Kurulu panel: <b>' + z.panels + ' × ' + z.pW + ' W = ' + tr(z.kwp) + ' kWp</b> (' + z.strings + ' dizi × ' + z.ns + ' seri)</li>' +
      '<li>' + esc(z.reason) + '</li>' +
      '<li>Tepe güneşte (1000 W/m²) sürücüye gelen güç ~' + tr(z.peakKw) + ' kW: pompa giriş gücünün %' + tr(z.peakPct) + '\'i.</li>' +
      '<li>Tahmini GES üretimi ~' + tr(z.supplyKwh) + ' kWh/gün (' + tr(z.PSH) + ' tepe güneş saati × ' + tr(z.kwp) + ' kWp × %' + tr(z.prPct) + ') ≈ ' + tr(z.fullHours) + ' saat tam güç eşdeğeri (ortalama; kesintisiz tam güç garantisi değildir).</li>' +
      (z.kayiplar ? '<li><details class="verim-zinciri"><summary>Verim zinciri: güneşten pompa miline toplam %' + tr(z.toplamVerimPct) + '</summary><table class="mini"><tbody>' +
        z.kayiplar.map(function(k){ return '<tr><td>' + esc(k.ad) + '</td><td>' + (k.kayipPct != null ? '−%' + tr(k.kayipPct) : '') + '</td><td><small>' + esc(k.not || '') + '</small></td></tr>'; }).join('') +
        '<tr><td><b>Panelden sürücü çıkışına (performans oranı)</b></td><td><b>%' + tr(z.prPct) + '</b></td><td><small>Panel adedi ve günlük üretim bu oranla hesaplanır.</small></td></tr>' +
        '<tr><td>Motor verimi</td><td>%' + tr(z.motorVerimPct) + '</td><td><small>Pompa giriş gücünde (mil gücü ÷ verim) bir kez uygulandı; zincire tekrar girmez.</small></td></tr>' +
        '<tr><td><b>Güneşten pompa miline toplam</b></td><td><b>%' + tr(z.toplamVerimPct) + '</b></td><td><small>Pompanın hidrolik verimi su debisini belirler, elektrik/panel boyutuna girmez.</small></td></tr>' +
        '</tbody></table></details></li>' : '') +
      '<li>Sürücü: <b>' + tr(r.scenario.invKW) + ' kW</b>. ' + esc(r.scenario.invReason || '') + '</li></ul></div>' : '';
  var checks = (r.checks || []).length ? '<div class="box warn open-checks"><span><b>Sahada / üründe doğrulanacaklar</b><br>' + r.checks.map(esc).join('<br>') + '</span></div>' : '';
  const dc = r.scenario?.dcCheck;
  const uyumsuz = dc && [dc.vocOk,dc.mpptOk,dc.iOk,dc.mpptMaxOk].includes(false);
  const ozetUyari = (uyumsuz || !c?.ok ? '<p class="box err">Seçilen sistemde teknik uyumsuzluk var. Teklif kesinleşmeden önce teknik kontrolleri inceleyin.</p>' : '') +
    (td && td.uygun === false ? '<p class="box err">Gerilim düşümü %' + tr(td.bilinenYuzde) + (td.tamMi ? '' : ' (kuyu içi kablo hariç)') + ', %5 sınırını aşıyor. Kablo kesiti veya güzergâh yeniden belirlenmeli.</p>'
      : td && !td.tamMi ? '<p class="box warn">Bilinen hatlardaki gerilim düşümü %' + tr(td.bilinenYuzde) + '. Kuyu içi kablonun kesiti ve boyu eksik olduğu için toplam gerilim düşümü doğrulanamadı.</p>' : '');
  window._elkSonuc = r;
  // K-31: sistem çıktısı iç maliyet (işçilik, genel gider, kâr, alış) içerir; düğmeler yalnız yönetici girişinden sonra (firma modu).
  var ciktiBtn = typeof isFirmaModu === 'function' && isFirmaModu() ? '<div class="sistem-ciktisi-btns"><button type="button" class="btn btn-sm" data-sistem-ciktisi="kopyala">Sistem çıktısını kopyala</button> <button type="button" class="btn btn-sm" data-sistem-ciktisi="indir">Sistem çıktısını indir (.json)</button> <button type="button" class="btn btn-sm" data-toplu-cikti>Tüm motorlar: 39 teklif (JSON indir)</button><span class="toplu-not"></span></div>' : '';
  out.innerHTML = ozetUyari + ciktiBtn + kademeTablosuHtml(r.cost) + renderCostLedger(r.cost, 'Yalnız elektrik', [{label:'Yalnız elektrik', type:'elektrik', status:'Teklif', cost:r.cost}]) +
    '<div id="panelSahasiBox"></div><div id="kabloDetayiBox"></div>' + pompaKapasiteHtml(S.elkMotorKw) +
    '<details class="sulama-detay"><summary class="sd-toggle">Teknik kontroller ve saha notları</summary><div class="sd-body">' +
    '<h3>Kablo kesitleri</h3><ul>' + kablo + '</ul>' + ges + dcTeklifKontrolu(r) + checks + '</div></details>';
  S._lastElectricQuote = r;
  // Görsel: js/sulama-ui-detay.js (ChatGPT). Veri: r.kabloDetayi = kabloDetayi(r), r.panelSahasi = panelSahasiBilgisi(senaryo).
  renderDetayBolumleri(r);
  return r;
}

/* Hesap verisini js/sulama-ui-detay.js'teki görsel bileşenlerin alan adlarına çevirir (renderKabloDetayi, renderPanelSahasi). */
function kabloDetayiSatirlari(kd){
  return (kd && kd.hatlar || []).map(function(h){ return {grup:h.tur, hatAdi:h.ad, kabloTipi:h.kablo || '—', damarKesit:null, uzunluk:h.uzunlukM, akim:h.akimA,
    kapasite:h.izA, tasarimAkimi:h.tasarimAkimiA||null, gerilimDusumu:h.gerilimDusumuYuzde, sinir:h.sinirYuzde, uygun:h.uygun, not:[h.tasarimAkimiA ? 'Tasarım akımı ' + String(h.tasarimAkimiA).replace('.', ',') + ' A (1,25 × Isc)' : '', h.not, h.kaynak].filter(Boolean).join(' · ')}; });
}
function panelSahasiGorunum(ps){
  if(!ps) return null;
  return {panelAdedi:ps.panelAdet, seri:ps.seriPanel, paralel:ps.diziSayisi, toplamKwp:ps.kurulumKwp, alan:ps.sahaAlaniM2, en:ps.sahaM.en, boy:ps.sahaM.boy,
    siradakiPanel:ps.yerlesim.siradakiPanel, sira:ps.yerlesim.sira, siraArasi:ps.yerlesim.siraAraligiM, egim:ps.yerlesim.egimDerece, yon:ps.yerlesim.yon, oneriler:ps.yerOnerisi.concat(ps.yerlesim.sira > 1 && ps.yerlesim.siraAraligiDayanak ? ['Sıra arası: ' + ps.yerlesim.siraAraligiDayanak + '.'] : []).concat([ps.not]),
    gerecler:ps.gerecler.map(function(g){ return {ad:g.ad + (g.aciklama ? ' (' + g.aciklama + ')' : '') + (g.tahmini ? ' · tahmini' : ''), adet:g.miktar == null ? '—' : g.miktar, birim:g.birim || ''}; })};
}
function renderDetayBolumleri(r){
  var kb = document.getElementById('kabloDetayiBox'), pb = document.getElementById('panelSahasiBox');
  if(typeof renderKabloDetayi === 'function' && kb && r.kabloDetayi){
    renderKabloDetayi(kb, kabloDetayiSatirlari(r.kabloDetayi));
    var ek = r.kabloDetayi.ekler || [];
    if(ek.length && typeof renderAkordiyon === 'function'){
      var esc = escapeReportHtml;
      renderAkordiyon(kb, 'Kablo ekleri ve bağlantı noktaları', '<ul>' + ek.map(function(e){ return '<li><b>' + esc(e.ad) + '</b>' + (e.adet != null ? ' · ' + e.adet + ' adet' : '') + ' · ' + esc(e.yer) + (e.not ? ' <small>' + esc(e.not) + '</small>' : '') + '</li>'; }).join('') + '</ul><p><small>' + esc(r.kabloDetayi.not || '') + '</small></p>');
    }
  }
  if(typeof renderPanelSahasi === 'function' && pb && r.panelSahasi) renderPanelSahasi(pb, panelSahasiGorunum(r.panelSahasi));
}

/* Kur: Frankfurter (ECB verisi, anahtarsız, CORS açık). Başarısızsa dosyadaki değer kalır. TL fiyat listelerine uygulanmaz. */
function guncelleKur(){
  if(typeof fetch !== 'function' || typeof YATIRIM_REFERANS_2026 === 'undefined') return;
  fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY').then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
    if(j?.base === 'USD' && Number.isFinite(j.rates?.TRY) && j.rates.TRY > 0 && /^\d{4}-\d{2}-\d{2}$/.test(j.date) && j.date >= YATIRIM_REFERANS_2026.exchangeDate){
      YATIRIM_REFERANS_2026.usdTry = j.rates.TRY;
      YATIRIM_REFERANS_2026.exchangeDate = j.date;
      YATIRIM_REFERANS_2026.exchangeSource = 'Frankfurter API (ECB referans kuru)';
    }
  }).catch(function(){ /* çevrimdışı: kayıtlı kur kullanılır */ });
}

(function(){
  document.querySelectorAll('#modeSelect .mode-btn').forEach(function(b){
    b.addEventListener('click', function(){ setHesapModu(b.dataset.mode); });
  });
  document.querySelectorAll('[data-start-mode]').forEach(function(shortcut){
    shortcut.addEventListener('click',function(){
      const option=document.querySelector('#modeSelect [data-mode="'+shortcut.dataset.startMode+'"]');
      option.click();
    });
  });
  var stepE = document.getElementById('stepE');
  if(stepE) stepE.addEventListener('click', function(e){ if(e.target.closest('button.rb')) setTimeout(syncElectricForm, 0); });
  syncElectricForm(); watchElectricForm(); setTimeout(syncElectricForm, 0);
  var btn = document.getElementById('elkHesapla');
  if(btn) btn.addEventListener('click', renderElectricQuote);
  setTimeout(function(){
    const direct = window.location?.hash === '#kuyu-montaji';
    setHesapModu(direct ? 'elektrik' : S.hesapModu || 'tam');
    if(direct) document.getElementById('kuyu-montaji').scrollIntoView({block:'center'});
    guncelleKur();
  }, 0);
})();

/* ── Kayıtlı teklifler: kaydet, listele, kendi fiyatlarıyla aç ── */
function trDate(iso){ try { return new Date(iso).toLocaleString('tr-TR', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}); } catch(e){ return iso; } }
function renderSavedQuotes(){
  var box = document.getElementById('savedQuoteList'); if(!box) return;
  var list = listQuotes();
  var esc = escapeReportHtml;
  box.innerHTML = list.length ? '<ul>' + list.map(function(q){
    return '<li><button type="button" class="tool-btn" data-open-quote="' + esc(q.id) + '">' + esc(q.label) + '</button> ' + esc(trDate(q.savedAt)) + ' · ' + (q.total != null ? tutarTl(q.total) : '—') + (q.partial ? ' (kısmi)' : '') + ' <button type="button" class="tool-btn" data-download-quote="' + esc(q.id) + '">Bilgisayara indir</button> <button type="button" class="tool-btn" data-delete-quote="' + esc(q.id) + '" aria-label="' + esc(q.label) + ' kaydını sil">Sil</button></li>';
  }).join('') + '</ul>' : '<p>Henüz kayıtlı teklif yok. Sonuç ekranındaki "Teklifi kaydet" düğmesiyle kaydedilir; yalnız bu cihazda saklanır.</p>';
}
function openSavedQuote(id){
  var q = typeof id === 'object' ? id : loadQuote(id); var view = document.getElementById('savedQuoteView'); if(!q || !view) return;
  var esc = escapeReportHtml;
  var cost = Object.assign({}, q.cost, {__frozen:true});
  view.innerHTML = '<div class="box note"><span><b>Kayıtlı teklif açıldı: ' + esc(q.label) + '</b> · ' + esc(trDate(q.savedAt)) + '. Tutarlar kaydedildiği günkü fiyatlarla, yeniden hesaplanmadı: fiyat veri tarihi ' + esc(q.priceDataDate || '—') + ', kur ' + (q.usdTry || '—') + ' TL/USD, tarife ' + (q.tariff || '—') + ' TL/kWh' + (typeof isFirmaModu === 'function' && isFirmaModu() ? ', ekip saati ' + ledgerTl((q.laborSettings || {}).crewRateTl || 0) : '') + '.</span></div>' +
    '<div class="navbtns"><button type="button" class="btn btnbk" data-close-quote>Kapat</button><button type="button" class="btn btnnx" data-recalc-quote="' + esc(q.id) + '">Aynı girdilerle güncel fiyatla hesapla</button></div>' +
    renderCostLedger(cost, q.label, [{label:q.label, type:q.scenarioType || q.mode, status:'Kayıtlı', cost:cost}]);
  view.scrollIntoView({behavior:'smooth'});
}
function recalcSavedQuote(id){
  var q = loadQuote(id); if(!q) return;
  Object.assign(S, q.inputs);
  document.getElementById('savedQuoteView').innerHTML = '';
  if(q.mode === 'elektrik'){
    var put = function(fid, v){ var el = document.getElementById(fid); if(el) el.value = v == null ? '' : v; };
    var pick = function(gid, v){ document.querySelectorAll('#' + gid + ' .rb').forEach(function(b){ b.classList.toggle('sel', b.dataset.val === v); }); };
    put('elkMotorKw', q.inputs.elkMotorKw); put('motorAkim', q.inputs.motorAkim); put('motorCosfi', q.inputs.motorCosfi); put('motorVerim', q.inputs.motorVerim); put('motorGerilim', q.inputs.motorGerilim);
    put('mevcutKabloKesit', q.inputs.mevcutKabloKesit); put('motorKabloToplamM', q.inputs.motorKabloToplamM); put('elkDcMesafe', q.inputs.dcMesafe);
    pick('rb_gunesHedef', q.inputs.gunesHedef || 'gunes');
    put('elkPompaDer', q.inputs.elkPompaDer);
    put('elkTrafoMesafe', q.inputs.trafoMesafe); put('elkPanoKuyu', q.inputs.panelWellDistance); put('elkSaat', q.inputs.calismaSure);
    pick('rb_motorFaz', q.inputs.motorFaz); pick('rb_kuyuMontaj', q.inputs.pompaTakili === 'hayir' ? 'montaj' : (q.inputs.kuyuMontaj === 'sokTak' || q.inputs.mevcutKuyuKablosu === 'hayir') ? 'sokTak' : 'mevcut');
    pick('rb_elkSistem', q.inputs.sistemTercih); pick('rb_elkHat', q.inputs.hatTip); pick('rb_elkIletken', q.inputs.kabloMalzeme); pick('rb_elkGuzergah', q.inputs.kabloGuzergah);
    ['laborRateTl','overheadPct','profitPct','mobilizationTl','materialMarkupPct','kabloIskontoPct'].forEach(function(k){ put(k, q.inputs[k]); });
    var pm = document.getElementById('profitMode'); if(pm && q.inputs.profitMode) pm.value = q.inputs.profitMode;
    var ks = document.getElementById('kabloListeSutun'); if(ks && q.inputs.kabloListeSutun) ks.value = q.inputs.kabloListeSutun;
    setHesapModu('elektrik'); syncElectricForm(); renderElectricQuote();
  } else {
    setHesapModu('tam');
    var r = ENGINE.analyze();
    S._sonSenaryolar = r.scenarios; S._lastEngineResult = r;
    S.selectedScenarioType = q.scenarioType || '';
    renderSonuc(r); goTo(5);
  }
}
document.addEventListener('click', function(e){
  var t = e.target.closest('[data-save-quote],[data-open-quote],[data-delete-quote],[data-close-quote],[data-recalc-quote],[data-download-quote]');
  if(!t) return;
  if(t.hasAttribute('data-save-quote')){
    var last = window._ledgerLast; if(!last) return;
    var mode = S.hesapModu === 'elektrik' ? 'elektrik' : 'tam';
    var label = (S.adSoyad ? S.adSoyad + ' · ' : '') + (mode === 'elektrik' ? (S.elkMotorKw + ' kW yalnız elektrik') : last.label);
    var snap = snapshotQuote(last.cost, {mode:mode, label:label, scenarioType:S.selectedScenarioType || ''});
    var ok = saveQuote(snap);
    downloadQuoteFile(snap);
    var note = t.parentNode.querySelector('.save-note'); if(note) note.textContent = ' ' + quoteFileName(snap) + ' bilgisayara indirildi' + (ok ? ' ve bu tarayıcıya kaydedildi' : '') + '.';
    renderSavedQuotes();
  } else if(t.hasAttribute('data-open-quote')) openSavedQuote(t.getAttribute('data-open-quote'));
  else if(t.hasAttribute('data-delete-quote')){ deleteQuote(t.getAttribute('data-delete-quote')); renderSavedQuotes(); }
  else if(t.hasAttribute('data-close-quote')) document.getElementById('savedQuoteView').innerHTML = '';
  else if(t.hasAttribute('data-recalc-quote')) recalcSavedQuote(t.getAttribute('data-recalc-quote'));
  else if(t.hasAttribute('data-download-quote')){ var dq = loadQuote(t.getAttribute('data-download-quote')); if(dq) downloadQuoteFile(dq); }
});
setTimeout(renderSavedQuotes, 0);
function downloadQuoteFile(q){
  var blob = new Blob([JSON.stringify(q, null, 1)], {type:'application/json'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = quoteFileName(q);
  document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 0);
}
(function(){
  var f = document.getElementById('quoteFileInput'); if(!f) return;
  f.addEventListener('change', function(){
    var file = f.files && f.files[0]; if(!file) return;
    var st = document.getElementById('quoteFileStatus');
    var rd = new FileReader();
    rd.onload = function(){
      var r = parseQuoteFile(rd.result);
      if(r.error){ if(st) st.innerHTML = '<p class="box warn"><span>' + escapeReportHtml(r.error) + '</span></p>'; f.value = ''; return; }
      saveQuote(r.quote); renderSavedQuotes(); openSavedQuote(r.quote);
      if(st) st.innerHTML = '<p class="box info"><span>' + escapeReportHtml(file.name) + ' yüklendi; kaydedildiği günkü fiyatlarla açıldı.</span></p>';
      f.value = '';
    };
    rd.readAsText(file, 'utf-8');
  });
})();
/* ── Bayi fiyat listesi içe aktarma ekranı ── */
var _priceListPending = null;
function renderPriceListStatus(){
  var el = document.getElementById('priceListStatus'); if(!el) return;
  var s = storedPriceList(); var esc = escapeReportHtml;
  el.innerHTML = s ? '<p class="box info"><span>Uygulanan liste: <b>' + esc(s.name) + '</b> (' + esc(trDate(s.appliedAt)) + ') · ' + Object.keys(s.cables || {}).length + ' kablo, ' + Object.keys(s.sourced || {}).length + ' diğer kalem. <button type="button" class="tool-btn" data-clear-pricelist>Listeyi kaldır</button></span></p>' : '<p>Şu an uygulamanın kendi fiyat tabloları kullanılıyor.</p>';
}
function renderPriceListPreview(a, name){
  var esc = escapeReportHtml; var lab = {degisti:'Değişti', yeni:'Yeni', ayni:'Aynı', red:'Alınmadı', eslesmedi:'Eşleşmedi'};
  var c = a.counts;
  document.getElementById('priceListPreview').innerHTML = '<p><b>' + esc(name) + '</b>: ' + Object.keys(lab).filter(function(k){ return c[k]; }).map(function(k){ return lab[k] + ' ' + c[k]; }).join(' · ') + '</p>' +
    '<div class="cost-scroll"><table class="cmp-tbl"><thead><tr><th>Satır</th><th>Kod / ürün</th><th>Eşleşen kalem</th><th>Eski</th><th>Yeni (net, KDV hariç)</th><th>Durum</th></tr></thead><tbody>' +
    a.rows.map(function(r){ return '<tr><td>' + r.line + '</td><td>' + esc(r.kod || '') + ' ' + esc(r.ad || '') + '</td><td>' + esc(r.target ? r.target.label : '—') + '</td><td>' + (r.old != null ? ledgerTl(r.old) : '—') + '</td><td>' + (r.net != null ? ledgerTl(r.net) : '—') + '</td><td>' + lab[r.status] + (r.reason ? ': ' + esc(r.reason) : '') + '</td></tr>'; }).join('') +
    '</tbody></table></div><div class="navbtns"><button type="button" class="btn btnnx" data-apply-pricelist>Değişen ve yeni satırları uygula</button></div><p><small>Alınmayan ve eşleşmeyen satırlar uygulanmaz; fatura veya ürün kodu teyidiyle düzeltip yeniden yükleyin. Kayıtlı eski teklifler değişmez.</small></p>';
}
(function(){
  var f = document.getElementById('priceListFile');
  if(f) f.addEventListener('change', function(){
    var file = f.files && f.files[0]; if(!file) return;
    var rd = new FileReader();
    rd.onload = function(){ var a = analyzePriceList(parsePriceListCsv(rd.result)); _priceListPending = {a:a, name:file.name}; renderPriceListPreview(a, file.name); };
    rd.readAsText(file, 'utf-8');
  });
  document.addEventListener('click', function(e){
    if(e.target.closest('[data-apply-pricelist]') && _priceListPending){
      var n = applyPriceList(_priceListPending.a, {name:_priceListPending.name}); applyStoredPriceOverrides();
      document.getElementById('priceListPreview').innerHTML = '<p class="box info"><span>' + n + ' fiyat uygulandı. Yeni hesaplar bu fiyatlarla yapılır.</span></p>';
      _priceListPending = null; renderPriceListStatus();
    } else if(e.target.closest('[data-clear-pricelist]')){ clearPriceList(); renderPriceListStatus(); }
  });
  setTimeout(renderPriceListStatus, 0);
})();

// Pompa kapasitesi akordiyonu (11.12.2026, burak: "1,1 kW pompa kaç metreden kaç ton su basar"). Veri: sulama-pompa-egri.js
function pompaKapasiteHtml(kW){
  // 11.12.2026 (burak): birimler metre ve ton/saat; etkileşimli grafik açılır pencerede (js/sulama-pompa-popup.js).
  if(typeof pompaKapasite !== 'function' || !(kW > 0)) return '';
  var k = pompaKapasite(kW); if(!k) return '';
  var f = function(v){ return String(v).replace('.', ','); };
  var v = typeof elektrikPompaVerisi === 'function' ? elektrikPompaVerisi(kW, S.elkPompaDer) : null;
  var ana = v && v.nokta && !v.nokta.yok && typeof pompaCumle === 'function' ? (v.nokta.sinirda ? 'Bu derinlik için motor büyük: pompa eğrisinin sonunda saatte ' + f(v.nokta.Q) + ' ton basar, kuyunun istediğinden fazla yükseklik verir.' : pompaCumle(v.nokta.H, v.nokta.Q)) : '';
  // K-28: bu motorun pompaları derinliğe basamıyorsa sulama aracıyla aynı dil (bir üst kademe ya da kapasite aşımı + iletişim)
  var basamaz = v && v.nokta && v.nokta.yok && typeof pompaBasamiyorMetni === 'function' ? pompaBasamiyorMetni({model:v.model, sistem:v.sistem, nokta:v.nokta}) : '';
  var rows = k.tablo.map(function(t){ return '<li>Toplam ' + t.H + ' metre basma yüksekliğinde saatte yaklaşık ' + f(t.Q) + ' ton</li>'; }).join('');
  return '<div class="inv-block pompa-egri"><h3>Pompa: ' + f(kW) + ' kW motorla tipik su miktarı</h3>' +
    (basamaz ? '<p class="warn"><b>' + basamaz + '</b></p>' : '') +
    (ana ? '<p><b>' + ana + '</b> <small>(pompa derinliği ' + Math.round(S.elkPompaDer) + ' m için tipik model)</small></p>' : '') +
    '<ul>' + rows + '</ul>' + (v && v.model && typeof pompaModelAdiAciklama === 'function' ? '<p><small>' + pompaModelAdiAciklama(v.model) + '</small></p>' : '') + (typeof pompaPopupDugmeHtml === 'function' ? pompaPopupDugmeHtml('elektrik') : '') +
    '<p><small>Bu güçteki tipik pompaların ortalamasıdır; kesin debi seçilen modelin eğrisinden çıkar. Basma yüksekliği kuyu derinliği değildir: çalışırken ölçülen su seviyesi, boru kaybı ve çıkışta istenen basıncın toplamıdır. Kaynak: Pedrollo 4SR/6SR föyleri.</small></p></div>';
}

// Sistem çıktısı (11.12.2026, burak: ekran görüntüsü yerine yapıştırılabilir çıktı). Gizli alanlar girmez: yalnız hesabın kullandığı girdiler.
function sistemCiktisi(r){
  if(!r || !r.available) return null;
  var s = r.scenario || {}, c = r.cost || {};
  var yuv = function(v){ return typeof v === 'number' ? Math.round(v * 100) / 100 : v; };
  return {
    uretildi:new Date().toISOString(), uygulama:'Tarımsal Sulama Asistanı · yalnız elektrik teklifi',
    kur:{usdTry:typeof YATIRIM_REFERANS_2026 !== 'undefined' ? YATIRIM_REFERANS_2026.usdTry : null, tarih:typeof YATIRIM_REFERANS_2026 !== 'undefined' ? YATIRIM_REFERANS_2026.exchangeDate : null},
    girdiler:Object.assign({sistem:S.sistemTercih, bolge:S.ilSecim, panelW:s.pW || null, fiyatKademe:(typeof fiyatKademesi === 'function' ? FIYAT_KADEMELERI[fiyatKademesi()].ad : null)}, r.inputsUsed || {}),
    secimler:{surucuKw:s.invKW || null, surucuGerekce:s.invReason || '', boost:!!(s.dcCheck && s.dcCheck.boost), panelAdet:s.toplamP || 0, panelW:s.pW || null, kWp:s.totKwp || 0,
      dizi:s.strings ? s.strings + ' × ' + s.ns : null, dcKoruma:s.dcKoruma ? s.dcKoruma.kalemler.map(function(k){ return k.ad + ' × ' + k.adet + ' (' + (k.spec || '') + ')'; }) : []},
    araHesaplar:{ges:r.sizing ? {pinKw:r.sizing.pinKw, hedefKwp:r.sizing.kwpTarget, tepeKw:r.sizing.peakKw, tepeYuzde:r.sizing.peakPct, prYuzde:r.sizing.prPct, gunlukKwh:r.sizing.supplyKwh, tamGucSaat:r.sizing.fullHours, belirleyici:r.sizing.reason} : null,
      dc:s.dcCheck ? {sogukVoc:s.dcCheck.vocStr, sicakVmp:s.dcCheck.vmpHotStr, azamiDc:s.dcCheck.vdcMax, mpptMin:s.dcCheck.mpptMin, mpptMax:s.dcCheck.mpptMax, iscToplam:s.dcCheck.iscTot, kontroller:{voc:s.dcCheck.vocOk, mppt:s.dcCheck.mpptOk, mpptMax:s.dcCheck.mpptMaxOk, akim:s.dcCheck.iOk, tamGerilim:s.dcCheck.fullOk}} : null,
      motorDevresi:r.circuit ? {akimA:yuv(r.circuit.I), yuzey:r.circuit.surface && r.circuit.surface.label, kuyuIci:r.circuit.well && r.circuit.well.label, gerilimDusumuYuzde:r.circuit.dropPct, butceYuzde:r.circuit.budgetPct, toplam:r.gerilimDusumu || null} : null,
      besleme:r.feeder && r.feeder.spec ? {kablo:r.feeder.spec.label, akimA:yuv(r.feeder.I), gerilimDusumuYuzde:r.feeder.dropPct} : null},
    malzeme:(c.rows || []).map(function(x){ return {kalem:x.name, tur:x.labor ? 'işçilik' : 'malzeme', miktar:x.quantity, birim:x.unit, birimFiyat:x.unitPrice, tutar:x.total, kaynak:x.priceSource || x.source || '', tarih:x.priceDate || '', ozellik:x.spec || '', durum:x.unitPrice == null ? 'FİYAT YOK' : ''}; }),
    toplamlar:{yatirimKdvHaric:c.totalInvestment, metin:c.totalInvestmentText, elektrik:c.electric, iscilik:c.laborCost, fiyatiEksik:c.unpricedCore || [], ayriTeklif:c.ayriTeklifKalemleri || []},
    uyarilar:r.checks || [], notlar:r.notes || []
  };
}
function sistemCiktisiMetin(o){
  var f = function(v){ return v == null ? '—' : String(v).replace('.', ','); };
  var L = ['SİSTEM ÇIKTISI · ' + o.uretildi.slice(0, 16).replace('T', ' '), '', 'GİRDİLER'];
  Object.keys(o.girdiler).forEach(function(k){ var v = o.girdiler[k]; if(v != null && typeof v !== 'object') L.push('  ' + k + ': ' + f(v)); });
  L.push('', 'SEÇİMLER', '  Sürücü: ' + f(o.secimler.surucuKw) + ' kW' + (o.secimler.boost ? ' + DC boost' : ''), '  Panel: ' + o.secimler.panelAdet + ' × ' + f(o.secimler.panelW) + ' W = ' + f(o.secimler.kWp) + ' kWp, dizi ' + (o.secimler.dizi || '—'));
  o.secimler.dcKoruma.forEach(function(k){ L.push('  ' + k); });
  L.push('', 'ARA HESAPLAR');
  if(o.araHesaplar.ges) L.push('  GES: giriş ' + f(o.araHesaplar.ges.pinKw) + ' kW, hedef ' + f(o.araHesaplar.ges.hedefKwp) + ' kWp, tepe ' + f(o.araHesaplar.ges.tepeKw) + ' kW (%' + o.araHesaplar.ges.tepeYuzde + '), PR %' + f(o.araHesaplar.ges.prYuzde) + ' · ' + o.araHesaplar.ges.belirleyici);
  if(o.araHesaplar.dc) L.push('  DC: soğuk Voc ' + o.araHesaplar.dc.sogukVoc + ' V / ' + o.araHesaplar.dc.azamiDc + ' V, sıcak Vmp ' + o.araHesaplar.dc.sicakVmp + ' V, MPPT ' + o.araHesaplar.dc.mpptMin + '–' + f(o.araHesaplar.dc.mpptMax) + ' V');
  if(o.araHesaplar.motorDevresi) L.push('  Motor devresi: ' + f(o.araHesaplar.motorDevresi.akimA) + ' A · ' + (o.araHesaplar.motorDevresi.yuzey || '') + ' / ' + (o.araHesaplar.motorDevresi.kuyuIci || '') + ' · ΔU %' + f(o.araHesaplar.motorDevresi.gerilimDusumuYuzde));
  if(o.araHesaplar.besleme) L.push('  Besleme: ' + o.araHesaplar.besleme.kablo + ' · ΔU %' + f(o.araHesaplar.besleme.gerilimDusumuYuzde));
  L.push('', 'MALZEME (miktar × birim fiyat = tutar · kaynak)');
  o.malzeme.forEach(function(m){ L.push('  ' + m.kalem + ': ' + f(m.miktar) + ' ' + m.birim + ' × ' + f(m.birimFiyat) + ' = ' + f(m.tutar) + (m.durum ? ' [' + m.durum + ']' : '') + ' · ' + m.kaynak + (m.ozellik ? ' · ' + m.ozellik : '')); });
  L.push('', 'TOPLAM (KDV hariç): ' + (o.toplamlar.metin || f(o.toplamlar.yatirimKdvHaric)) + (o.toplamlar.fiyatiEksik.length ? ' · fiyatı eksik: ' + o.toplamlar.fiyatiEksik.join(', ') : '') + ((o.toplamlar.ayriTeklif || []).length ? ' · toplama dahil değil, ayrıca teklif alınız: ' + o.toplamlar.ayriTeklif.join(', ') + ' (H07RN8-F su altı kablosu)' : ''), '', 'UYARILAR');
  o.uyarilar.forEach(function(u){ L.push('  - ' + u); });
  L.push('', 'JSON', JSON.stringify(o));
  return L.join('\n');
}
/* Toplu çıktı (11.12.2026, burak): 13 standart motor × güneş / şebeke / hibrit = 39 teklif, tek JSON.
   Formdaki diğer girdiler (mesafeler, bölge, kuyu, faz vb.) aynen kullanılır; yalnız motor gücü ve sistem değişir. Trifaze.
   Her teklifte kontrol: fiyatı eksik kalem, 0 TL satır, miktar × birim fiyat ≠ tutar, satırlar toplamı ≠ toplam. S sonunda geri yüklenir. */
function topluSistemCiktisi(){
  var kademeler = (typeof MOTOR_KADEMELERI !== 'undefined' ? MOTOR_KADEMELERI : [1.1,1.5,2.2,3,4,5.5,7.5,9.2,11,13,15,18.5,22].map(function(k){ return {kw:k}; }));
  var yedek = Object.assign({}, S), liste = [], ozet = [];
  var sistemler = [['solar','Yalnız güneş'],['sebeke','Şebeke'],['hibrit','Hibrit']];
  try {
    kademeler.forEach(function(k){ sistemler.forEach(function(sy){
      Object.keys(S).forEach(function(x){ delete S[x]; }); Object.assign(S, yedek);
      S.elkMotorKw = k.kw; S.motorFaz = 'tri'; S.sistemTercih = sy[0]; S.sebekeDurum = sy[0] === 'solar' ? 'yok' : 'var';
      S.gunesHedef = sy[0] === 'solar' ? (yedek.gunesHedef || 'gunes') : (sy[0] === 'hibrit' ? 'gunes' : null);
      if(sy[0] !== 'solar' && !(S.trafoMesafe > 0)) S.trafoMesafe = 25;
      var r = hesapElektrikTeklifi(), o = sistemCiktisi(r), rows = r.available && r.cost ? r.cost.rows || [] : [];
      var mal = rows.filter(function(x){ return !x.labor; });
      var kontrol = {
        teklifUretildi:!!r.available, eksikGirdi:r.available ? [] : (r.missing || []),
        fiyatiEksik:mal.filter(function(x){ return !x.ayriTeklif && (x.unitPrice == null || x.awaiting); }).map(function(x){ return x.name; }),
        sifirTl:mal.filter(function(x){ return x.total === 0; }).map(function(x){ return x.name; }),
        carpimHatasi:rows.filter(function(x){ return x.unitPrice != null && x.total != null && Math.abs(x.quantity * x.unitPrice - x.total) > 0.02 * Math.max(1, x.quantity); }).map(function(x){ return x.name; }),
        toplamTutarli:r.available ? Math.abs(rows.reduce(function(a, x){ return a + (x.total || 0); }, 0) - r.cost.totalInvestment) < 1 : false
      };
      kontrol.temiz = kontrol.teklifUretildi && !kontrol.fiyatiEksik.length && !kontrol.sifirTl.length && !kontrol.carpimHatasi.length && kontrol.toplamTutarli;
      var s = r.scenario || {};
      // Dış denetim #7: fiyat temizliği ile teknik uygunluk ayrı. Engelleyici: soğuk Voc, DC akım, MPPT alt sınırı. fullOk yalnız uyarı (sıcakta devir düşer).
      var dc = s.dcCheck || null;
      kontrol.teknik = dc ? {vocOk:dc.vocOk !== false, iOk:dc.iOk !== false, mpptOk:dc.mpptOk !== false, mpptMaxOk:dc.mpptMaxOk !== false, fullOk:dc.fullOk !== false} : null;
      // DC akım sınırı yalnız föy verisi (idcModel) varsa engelleyici; tipik (orantılı) tahminde uyarıdır, föyle teyit edilir.
      kontrol.teknikUygun = !!r.available && (!dc || (dc.vocOk !== false && dc.mpptOk !== false && (dc.iOk !== false || !dc.idcModel)));
      if(dc && dc.iOk === false && !dc.idcModel) kontrol.teknik.iTipikTahmin = true;
      kontrol.teknikUyari = dc ? ['vocOk','iOk','mpptOk','mpptMaxOk','fullOk'].filter(function(k){ return dc[k] === false; }) : [];
      ozet.push({motorKw:k.kw, hp:k.hp || null, sistem:sy[1], surucuKw:s.invKW || null, panel:s.toplamP || 0, kWp:s.totKwp || 0, toplamKdvHaric:r.available ? r.cost.totalInvestment : null,
        kademeler:r.available && r.cost.kademeler ? r.cost.kademeler.map(function(x){ return {kademe:x.ad, toplam:x.toplam, kismi:x.kismi, menseiUyumsuz:x.markaUyumsuz.length}; }) : null,
        malzemeSayisi:mal.length, fiyatiEksik:kontrol.fiyatiEksik.length, temiz:kontrol.temiz, teknikUygun:kontrol.teknikUygun, teknikUyari:kontrol.teknikUyari});
      liste.push({no:liste.length + 1, motorKw:k.kw, sistem:sy[1], kontrol:kontrol, cikti:o});
    }); });
  } finally {
    Object.keys(S).forEach(function(x){ delete S[x]; }); Object.assign(S, yedek);
  }
  return {uretildi:new Date().toISOString(), uygulama:'Tarımsal Sulama Asistanı · toplu motor çıktısı', adet:liste.length,
    not:'13 standart motor × güneş / şebeke / hibrit, trifaze. Formdaki diğer girdiler ortak. Fiyatlar KDV hariç.',
    ozet:ozet, temizTeklif:ozet.filter(function(x){ return x.temiz; }).length, sorunluTeklif:ozet.filter(function(x){ return !x.temiz; }).map(function(x){ return x.motorKw + ' kW ' + x.sistem; }),
    teknikUygunOlmayan:ozet.filter(function(x){ return !x.teknikUygun; }).map(function(x){ return x.motorKw + ' kW ' + x.sistem; }),
    teklifler:liste};
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-toplu-cikti]'); if(!t) return;
  var not = t.parentNode.querySelector('.toplu-not');
  if(typeof readElectricForm === 'function') readElectricForm();
  if(elkSaatHatasi){ if(not) not.textContent = ' ' + elkSaatHatasi + '.'; return; }
  var o = topluSistemCiktisi();
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], {type:'application/json'}));
  a.download = 'toplu-motor-ciktisi-39-' + o.uretildi.slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove();
  if(not) not.textContent = ' ' + o.adet + ' teklif indirildi · temiz ' + o.temizTeklif + ', sorunlu ' + o.sorunluTeklif.length + '.';
  if(typeof renderElectricQuote === 'function') renderElectricQuote();
});
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-sistem-ciktisi]'); if(!t) return;
  var o = sistemCiktisi(window._elkSonuc); if(!o) return;
  if(t.getAttribute('data-sistem-ciktisi') === 'indir'){
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], {type:'application/json'}));
    a.download = 'sistem-ciktisi-' + (o.girdiler.motorKw || '') + 'kW-' + o.uretildi.slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove();
  } else {
    var txt = sistemCiktisiMetin(o), done = function(){ t.textContent = 'Kopyalandı'; setTimeout(function(){ t.textContent = 'Sistem çıktısını kopyala'; }, 2000); };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function(){ window.prompt('Kopyalayın:', txt.slice(0, 2000)); });
    else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch(_){} ta.remove(); }
  }
});

/* Fiyat kademeleri tablosu (12.12.2026, burak): Ekonomik / Kaliteli / Uzun ömür paketi yan yana; satıra tıklayınca ayrıntı o kademeye geçer.
   Paket ekleri ayrı ayrı çıkarılabilir (data-paket). */
function kademeTablosuHtml(cost){
  // 12.12.2026 (burak): yan yana kart; eksik / menşei uymayan kalemler adıyla görünür; ekler kapalıyken paket "Kaliteli ile aynı" yazar.
  if(!cost || !cost.kademeler) return '';
  var esc = escapeReportHtml, aktif = cost.kademe, kal = cost.kademeler.filter(function(k){ return k.id === 'kaliteli'; })[0];
  var liste = function(baslik, ad, renk){ return ad.length ? '<div style="margin-top:6px;font-size:12px;color:' + renk + '"><b>' + baslik + ':</b><ul style="margin:2px 0 0 16px;padding:0">' + ad.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : ''; };
  // Müşteri görünümü: eksik fiyat ve menşe uyumsuzluğu kalem adıyla gösterilmez (iç bilgi); kartta marka listesi, en ekonomik kademeye göre fark ve nötr bir not olur.
  var firma = typeof isFirmaModu === 'function' && isFirmaModu();
  var fiyatli = cost.kademeler.map(function(k){ return k.toplam; }).filter(function(t){ return t > 0; });
  var enDusuk = fiyatli.length ? Math.min.apply(null, fiyatli) : 0;
  var musteriAyrinti = function(k){
    var fark = enDusuk > 0 && k.toplam - enDusuk >= 0.5 ? '<div style="font-size:12px;opacity:.8">+' + tutarTl(k.toplam - enDusuk) + ' (en ekonomik kademeye göre)</div>' : '';
    var marka = (k.markalar || []).length ? '<div style="margin-top:6px;font-size:12px;opacity:.85"><b>Markalar:</b> ' + k.markalar.map(function(m){ return esc(m); }).join(', ') + '</div>' : '';
    var teyit = ((k.fiyatiEksik || []).length || (k.markaUyumsuz || []).length) ? '<div style="margin-top:6px;font-size:12px;opacity:.8">Bazı kalemlerde ürün teyidi gerekir.</div>' : '';
    return fark + marka + teyit;
  };
  var secenek = (cost.paketSecenekleri || []).map(function(p){ return p.ad; });
  var kart = cost.kademeler.map(function(k){
    var sec = k.id === aktif, ayni = k.id === 'uzunomur' && !k.paketKalemleri.length && kal && Math.abs(kal.toplam - k.toplam) < 0.5;
    var ayniMetin = (cost.paketSecenekleri || []).length ? 'Ek seçilmedi: Kaliteli ile aynı tutar.' : 'Bu sistemde ek gerekmiyor: Kaliteli ile aynı tutar.';
    return '<div data-kademe="' + k.id + '" role="button" tabindex="0" style="flex:1 1 220px;min-width:0;cursor:pointer;border:' + (sec ? '2px solid var(--gold,#C9A227)' : '1px solid var(--bdr,#ccc)') + ';border-radius:10px;padding:10px 12px;background:' + (sec ? 'rgba(201,162,39,.08)' : 'transparent') + '">' +
      '<div style="font-size:13px;font-weight:600">' + (sec ? '● ' : '○ ') + esc(k.ad) + '</div>' +
      '<div style="font-size:12px;opacity:.75">' + esc(k.mensei) + '</div>' +
      '<div style="font-size:20px;font-weight:700;margin:6px 0 2px;white-space:nowrap">' + (firma ? '' : '≈ ') + esc(k.metin || tutarTl(k.toplam)) + '</div>' +
      (ayni ? '<div style="font-size:12px;opacity:.8">' + ayniMetin + '</div>' : '') +
      liste('Ekler', k.paketKalemleri, 'inherit') +
      liste('Bu fiyata dahil değil', secenek.filter(function(x){ return k.paketKalemleri.indexOf(x) < 0; }), 'inherit') +
      (firma ? liste('Fiyatı eksik', k.fiyatiEksik, '#C0392B') +
        liste('Bu menşeiden ürün fiyatı yok (başka menşeiden fiyat kullanıldı)', k.markaUyumsuz, '#B9770E') : musteriAyrinti(k)) + '</div>';
  }).join('');
  var haric = Array.isArray(S.paketHaric) ? S.paketHaric : [];
  // Onay kutuları yalnız bu sistemde gerçekten bulunan ekler için çıkar; her işaret fiyata yansır (kapatınca paket fiyatı düşer).
  var adlar = {yumusakYolVerici:'Yumuşak yol verici', acParafudr:'AC parafudr', dvdt:'dV/dt filtresi'};
  var ek = (cost.paketSecenekleri || []).map(function(p){
    return '<label style="display:inline-flex;align-items:center;gap:6px;margin:0 16px 0 0;font-size:13px;text-transform:none;letter-spacing:0;font-weight:400;cursor:pointer"><input type="checkbox" style="width:16px;height:16px;margin:0" data-paket="' + esc(p.id) + '"' + (haric.indexOf(p.id) < 0 ? ' checked' : '') + '>' + esc(adlar[p.id] || p.ad) + '</label>'; }).join('');
  return '<div class="inv-block fiyat-kademeleri"><h3>Fiyat kademeleri (KDV hariç)</h3>' +
    '<div style="display:flex;flex-wrap:wrap;gap:10px">' + kart + '</div>' +
    (ek ? '<div style="margin-top:10px;font-size:13px"><span style="opacity:.8;margin-right:10px">Uzun ömür paketine girecek ekler:</span>' + ek + '</div>' : '') +
    '<p class="kademe-guvenlik" style="margin:10px 0 0;font-size:13px">Zorunlu koruma elemanları bütün kademelerde aynıdır; kademeler marka ve ek donanım farkıdır.' + (secenek.length ? ' Yukarıdaki eklerin gerekip gerekmediği keşifte kesinleşir. Tesis veya dağıtım şirketi şartları nedeniyle gerekli bulunan ek, hangi kademeyi seçerseniz seçin teklife girer.' : '') + '</p>' +
    '<div style="margin-top:4px;font-size:12px;opacity:.7">Ayrıntılı malzeme listesi için bir kademeye tıklayın.</div></div>';
}
document.addEventListener('click', function(e){
  var t = e.target && e.target.closest && e.target.closest('[data-kademe]'); if(!t) return;
  S.fiyatKademe = t.getAttribute('data-kademe');
  if(document.getElementById('elkResult') && window._elkSonuc) renderElectricQuote();
});
document.addEventListener('change', function(e){
  var t = e.target; if(!t || !t.getAttribute || !t.hasAttribute('data-paket')) return;
  var h = Array.isArray(S.paketHaric) ? S.paketHaric.slice() : [], id = t.getAttribute('data-paket');
  h = h.filter(function(x){ return x !== id; }); if(!t.checked) h.push(id); S.paketHaric = h;
  document.querySelectorAll('[data-paket="' + id + '"]').forEach(function(x){ x.checked = t.checked; });
  if(document.getElementById('elkResult') && window._elkSonuc) renderElectricQuote();
});
document.addEventListener('keydown', function(e){
  if(e.key !== 'Enter' && e.key !== ' ') return;
  var t = e.target && e.target.closest && e.target.closest('[data-kademe]'); if(!t) return;
  e.preventDefault(); t.click();
});
