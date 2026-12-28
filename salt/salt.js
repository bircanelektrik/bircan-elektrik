/* salt.js — Bircan Elektrik Mühendislik
   Şalt ve koruma: sigorta, kaçak akım rölesi, kablo kesiti, gerilim düşümü.
   Hesap (HESAP) ekrandan bağımsızdır. */

/* ── HESAP ── */
var SL = {
  U: { mono: 230, tri: 400 },                     // anma gerilimi (TS EN 60038)
  reaktans: 0.00008,                              // Ω/m, alçak gerilim kablosu için ortalama değer
  isinma: 1.2,                                    // 20 °C'den tam yük sıcaklığına (~70 °C) direnç artışı
  sigorta: [6, 10, 16, 20, 25, 32, 40, 50, 63],   // otomatik sigorta
  tms: [80, 100, 125, 160, 200],                  // üzeri kompakt şalter
  rcd: [25, 40, 63, 80, 100, 125, 160, 200],
  /* Bakır, boru içinde. 1,5–10 mm² sayfanın kendi tablosu;
     10 mm² trifaze ve 16 mm² üzeri IEC 60364-5-52 B2 (mpa/material.js ile aynı). */
  bakir: { 1.5: 15, 2.5: 20, 4: 25, 6: 32, 10: 50, 16: 62, 25: 80, 35: 99, 50: 118 },
  bakir10tri: 46,
  /* NAYY, havada (mpa/material.js nayy_kapasite). 16 mm² altı alüminyum kullanılmaz. */
  aluminyum: { 16: 65, 25: 83, 35: 102, 50: 124 },
  kesit: [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50],
  tip: { genel: 'C', priz: 'B', motor: 'C', trafo: 'D', sarj: 'C' }
};
function slAkim(guc, faz, pf) { return guc / ((faz === 'tri' ? Math.sqrt(3) : 1) * SL.U[faz] * pf); }
function slKapasite(mm, faz, al) {
  if (al) return SL.aluminyum[mm] || 0;
  return mm === 10 && faz === 'tri' ? SL.bakir10tri : SL.bakir[mm];
}
function slSigorta(I) { return SL.sigorta.concat(SL.tms).find(function (x) { return x > I; }) || null; }
/* Sigortayı taşıyan en küçük bakır kesit; 2,5 mm² altı önerilmez.
   kf: ortam sıcaklığı × gruplama katsayısı (IEC 60364-5-52 B.52.14, B.52.17) */
function slKablo(In, faz, kf) { return SL.kesit.find(function (mm) { return mm >= 2.5 && slKapasite(mm, faz) * (kf || 1) >= In; }) || null; }
/* Gerilim düşümü (V): monofazede 2, trifazede √3 */
function slDusum(I, L, mm, faz, k, pf) { return (faz === 'tri' ? Math.sqrt(3) : 2) * I * L * pf / (mm * k); }
/* Reaktansın düşüme eklediği pay (V) */
function slReaktansDusumu(I, L, faz, pf) { return (faz === 'tri' ? Math.sqrt(3) : 2) * I * L * SL.reaktans * Math.sqrt(1 - pf * pf); }
function slRcd(In, yuk, yer) {
  var r = { amp: SL.rcd.find(function (x) { return x >= In; }), ma: 30, tip: 'A', not: '' };
  if (yuk === 'sarj') {
    r.tip = 'B';
    r.not = 'Her şarj noktasına ayrı röle konur. Cihazda 6 mA doğru akım algılama varsa Tip A yeterlidir. Şalter nötrü de kesmelidir.';
  } else if (In > 63) {
    r.ma = 300;
    r.not = 'Ana girişte 300 mA yangın koruması sağlar. Alt devrelere ayrıca 30 mA röle konur.';
  } else if (yer === 'sanayi' && (yuk === 'motor' || yuk === 'trafo')) {
    r.ma = 300;
    r.not = 'Sabit makinede 300 mA yangın koruması sağlar. Priz ve el aleti devrelerinde 30 mA kullanılır.';
  } else {
    r.not = yer === 'ev' ? 'Konutta son devrelerde 30 mA kullanılır.' : 'Priz ve ıslak hacim devrelerinde 30 mA kullanılır.';
  }
  if (yuk === 'motor') r.not += ' Motor sürücüsü varsa Tip B gerekir.';
  if (r.amp > 80) { r.toroid = true; r.not += ' Bu akımda açtırma bobinli TMŞ ve toroid kullanılır.'; }
  return r;
}

/* ── EKRAN ── */
var el = function (id) { return document.getElementById(id); };
var tr = function (v, hane) { return v.toLocaleString('tr-TR', { minimumFractionDigits: hane || 0, maximumFractionDigits: hane || 0 }); };
var mmYaz = function (mm) { return tr(mm, mm % 1 ? 1 : 0) + ' mm²'; };
var slFaz = 'mono', slSon = null;

/* Döşeme koşullarının toplam katsayısı; özeti başlığa yazar */
function dosemeKatsayisi(on) {
  var isi = el(on + '-isi'), grup = el(on + '-grup'), kf = parseFloat(isi.value) * parseFloat(grup.value);
  el(on + '-dos-ozet').textContent = '· ' + isi.selectedOptions[0].text + ', ' + grup.selectedOptions[0].text.toLocaleLowerCase('tr') + (kf === 1 ? '' : ', akım katsayısı ' + tr(kf, 2));
  return kf;
}
function sekmeAc(id) {
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    var acik = b.dataset.tab === id;
    b.classList.toggle('active', acik); b.setAttribute('aria-selected', acik); b.tabIndex = acik ? 0 : -1;
    el('tab-' + b.dataset.tab).classList.toggle('active', acik);
  });
}
function calcMCB() {
  var guc = parseFloat(el('mcb-power').value) * parseFloat(el('mcb-unit').value), pf = parseFloat(el('mcb-pf').value);
  var yuk = el('mcb-yuk').value, yer = el('mcb-yer').value, gecerli = isFinite(guc) && guc > 0, kf = dosemeKatsayisi('mcb');
  el('mcb-pf-val').textContent = tr(pf, 2);
  el('mcb-power').setAttribute('aria-invalid', !gecerli);
  slSon = null; el('mcb-aktar').hidden = true;
  var bos = function (ne, neden) {
    el('mcb-rec').textContent = ne; el('mcb-kablo').textContent = '—';
    ['rcd-ma', 'rcd-amp', 'rcd-tip'].forEach(function (id) { el(id).textContent = '—'; });
    el('rcd-aciklama').textContent = neden;
  };
  if (!gecerli) { el('mcb-amp').textContent = '—'; el('mcb-formula').textContent = el('mcb-kesit-not').textContent = ''; bos('Güç girin', 'Sonuç için sıfırdan büyük bir güç girin.'); return; }
  var I = slAkim(guc, slFaz, pf), In = slSigorta(I);
  el('mcb-amp').textContent = tr(I, 1) + ' A';
  el('mcb-formula').textContent = 'I = P ÷ (' + (slFaz === 'tri' ? '√3 × ' : '') + 'U × cosφ) = ' + tr(Math.round(guc)) + ' ÷ (' + (slFaz === 'tri' ? '√3 × ' : '') + SL.U[slFaz] + ' × ' + tr(pf, 2) + ') = ' + tr(I, 1) + ' A';
  el('mcb-kesit-not').textContent = '';
  if (!In) { bos('200 A üzeri', 'Bu akımda koruma ve röle seçimi projede hesaplanır.'); return; }
  el('mcb-rec').textContent = In > 63 ? In + ' A TMŞ' : In + ' A, ' + SL.tip[yuk] + ' tipi';
  var mm = slKablo(In, slFaz, kf), r = slRcd(In, yuk, yer);
  el('mcb-kablo').textContent = mm ? mmYaz(mm) : '50 mm² üzeri';
  if (kf < 1) el('mcb-kesit-not').textContent = 'Kesit, döşeme koşullarındaki ' + tr(kf, 2) + ' katsayısıyla seçildi.';
  else if (In <= 10 && yuk === 'priz') el('mcb-kesit-not').textContent = 'Yalnız aydınlatma devresinde 1,5 mm² yeterlidir.';
  el('rcd-ma').textContent = r.ma + ' mA'; el('rcd-amp').textContent = r.amp + ' A';
  el('rcd-tip').textContent = r.toroid ? 'TMŞ + toroid' : 'Tip ' + r.tip;
  el('rcd-aciklama').textContent = r.not;
  if (mm) { slSon = { I: I, mm: mm, pf: pf, devre: yuk === 'motor' ? '3' : yuk === 'sarj' ? '1.5-sarj' : '1.5' }; el('mcb-aktar').hidden = false; }
}
function calcGD() {
  var I = parseFloat(el('gd-I').value), L = parseFloat(el('gd-L').value), mm = parseFloat(el('gd-S').value), faz = el('gd-faz').value;
  var k = parseFloat(el('gd-mat').value), al = k < 50, pf = parseFloat(el('gd-pf').value), sinir = parseFloat(el('gd-devre').value);
  var iOk = isFinite(I) && I > 0, lOk = isFinite(L) && L > 0, st = el('gd-status');
  el('gd-pf-val').textContent = tr(pf, 2);
  el('gd-I').setAttribute('aria-invalid', !iOk); el('gd-L').setAttribute('aria-invalid', !lOk);
  var kf = dosemeKatsayisi('gd'), Iz = slKapasite(mm, faz, al) * kf, akimYaz = function (v) { return tr(v, v % 1 ? 1 : 0) + ' A'; };
  el('gd-iz').textContent = Iz ? akimYaz(Iz) : '—';
  el('gd-formula').textContent = 'ΔU = ' + (faz === 'tri' ? '√3' : '2') + ' × I × L × cosφ ÷ (S × k)';
  if (!iOk || !lOk) {
    el('gd-pct').textContent = el('gd-volt').textContent = '—';
    st.dataset.durum = 'bos'; st.textContent = 'Doğrulanamadı. Akım ve uzunluk için sıfırdan büyük değer girin.';
    return;
  }
  var yuzde = function (s) { return slDusum(I, L, s, faz, k, pf) / SL.U[faz] * 100; }, dp = yuzde(mm);
  var xPay = slReaktansDusumu(I, L, faz, pf) / SL.U[faz] * 100, karar = function (s) { return yuzde(s) * SL.isinma + xPay; }, sicak = karar(mm), sinirYaz = '%' + tr(sinir, sinir % 1 ? 1 : 0);
  el('gd-pct').textContent = '%' + tr(dp, 2); el('gd-volt').textContent = tr(slDusum(I, L, mm, faz, k, pf), 2) + ' V';
  var sorun = [];
  if (!Iz) sorun.push('Alüminyumda 16 mm² altı kullanılmaz.');
  else if (I > Iz) sorun.push('Kablo bu akımı taşımaz, sınırı ' + akimYaz(Iz) + '.');
  if (dp > sinir) sorun.push('Gerilim düşümü ' + sinirYaz + ' sınırını aşıyor.');
  if (!sorun.length && sicak <= sinir) { st.dataset.durum = 'uygun'; st.textContent = '✓ Bu hat için uygun. Kablo ısındığında da gerilim düşümü yaklaşık %' + tr(sicak, 2) + ', ' + sinirYaz + ' sınırının içinde.'; return; }
  var uygun = SL.kesit.find(function (s) { return slKapasite(s, faz, al) * kf >= I && karar(s) <= sinir; });   // öneri sıcak kabloda da sınırda kalır
  if (!sorun.length) {
    st.dataset.durum = 'kosullu';
    st.textContent = 'Koşullu uygun. Soğuk kabloda sınırın içinde, tam yükte ısınınca düşüm yaklaşık %' + tr(sicak, 2) + ' olur ve ' + sinirYaz + ' sınırını aşar.' + (uygun ? ' Güvenli tarafta kalmak için ' + mmYaz(uygun) + ' seçin.' : ' Hat projede ayrıca hesaplanır.');
    return;
  }
  st.dataset.durum = 'asim';
  st.textContent = '✗ ' + sorun.join(' ') + (uygun ? ' En az ' + mmYaz(uygun) + ' gerekir.' : ' 50 mm² de yetmiyor, hat projede ayrıca hesaplanır.');
}
// Hesap yapıldıysa WhatsApp bağlantısı açık sekmenin girdi ve sonucunu taşır; yapılmadıysa genel mesaj kalır
function hesapMesaji() {
  var y = function (id) { return el(id).textContent.trim(); }, s = function (id) { return el(id).selectedOptions[0].text; }, d = function (id) { return el(id).value.replace('.', ','); };
  var doseme = function (on) { return 'Döşeme: boru içinde, ' + s(on + '-isi') + ', ' + s(on + '-grup').toLocaleLowerCase('tr-TR'); };
  if (el('tab-mcb').classList.contains('active') && el('mcb-power').getAttribute('aria-invalid') !== 'true') return [
    'Merhaba, sitenizde sigorta ön seçimi yaptım. Bilgi almak istiyorum.', '',
    'Güç: ' + d('mcb-power') + ' ' + s('mcb-unit') + ', ' + (slFaz === 'tri' ? 'trifaze' : 'monofaze') + ', cosφ ' + y('mcb-pf-val'),
    'Yük: ' + s('mcb-yuk') + ', ' + s('mcb-yer').toLocaleLowerCase('tr-TR'), doseme('mcb'),
    'Çekilen akım: ' + y('mcb-amp'), 'Sigorta ön seçimi: ' + y('mcb-rec'), 'En küçük bakır kesit: ' + y('mcb-kablo'),
    'Kaçak akım rölesi: ' + [y('rcd-amp'), y('rcd-ma'), y('rcd-tip')].join(', ')].join('\n');
  if (el('tab-tesisat').classList.contains('active') && el('gd-status').dataset.durum !== 'bos') return [
    'Merhaba, sitenizde gerilim düşümü hesabı yaptım. Bilgi almak istiyorum.', '',
    'Devre: ' + s('gd-devre') + ', ' + s('gd-faz'),
    'Hat: ' + d('gd-I') + ' A, ' + d('gd-L') + ' m, ' + s('gd-S') + ' ' + s('gd-mat') + ', cosφ ' + y('gd-pf-val'), doseme('gd'),
    'Gerilim düşümü: ' + y('gd-pct') + ' (' + y('gd-volt') + ')', 'Kablonun taşıyacağı akım: ' + y('gd-iz'),
    'Sonuç: ' + y('gd-status').replace(/^[✓✗] /, '')].join('\n');
  return '';
}

document.addEventListener('DOMContentLoaded', function () {
  var wa = document.querySelector('footer a[href*="wa.me"]'), genel = wa.href, hesapladi = false;
  ['input', 'click'].forEach(function (t) { document.querySelector('main').addEventListener(t, function (e) { if (e.target.closest('.tab-panel')) hesapladi = true; }); });
  wa.addEventListener('click', function () { var m = hesapladi && hesapMesaji(); wa.href = m ? 'https://wa.me/905340140949?text=' + encodeURIComponent(m) : genel; });

  var sekmeler = [].slice.call(document.querySelectorAll('[data-tab]'));
  sekmeler.forEach(function (b, i) {
    b.addEventListener('click', function () { sekmeAc(b.dataset.tab); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var y = sekmeler[(i + 1) % sekmeler.length]; sekmeAc(y.dataset.tab); y.focus();
    });
  });
  document.querySelectorAll('[data-faz]').forEach(function (b) {
    b.addEventListener('click', function () {
      slFaz = b.dataset.faz;
      document.querySelectorAll('[data-faz]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      calcMCB();
    });
  });
  ['mcb-power', 'mcb-unit', 'mcb-yuk', 'mcb-yer', 'mcb-pf', 'mcb-isi', 'mcb-grup'].forEach(function (id) { el(id).addEventListener('input', calcMCB); });
  ['gd-devre', 'gd-faz', 'gd-I', 'gd-L', 'gd-S', 'gd-mat', 'gd-pf', 'gd-isi', 'gd-grup'].forEach(function (id) { el(id).addEventListener('input', calcGD); });
  el('mcb-aktar').addEventListener('click', function () {
    if (!slSon) return;
    el('gd-I').value = Math.round(slSon.I * 10) / 10; el('gd-S').value = slSon.mm; el('gd-faz').value = slFaz;
    el('gd-pf').value = slSon.pf; el('gd-mat').value = '56'; el('gd-devre').value = slSon.devre;
    el('gd-isi').value = el('mcb-isi').value; el('gd-grup').value = el('mcb-grup').value;
    calcGD(); sekmeAc('tesisat'); el('gd-L').focus();
  });
  var kullanim = { 1.5: 'Aydınlatma', 2.5: 'Priz devreleri', 4: 'Fırın, klima, kombi', 6: 'Klima, ana hat', 10: 'Ana hat, motor', 16: 'Ana hat', 25: 'Kolon', 35: 'Kolon', 50: 'Kolon' };
  el('kesit-tablo').innerHTML = SL.kesit.map(function (mm) {
    return '<tr><td>' + mmYaz(mm) + '</td><td>' + SL.bakir[mm] + ' A' + (mm === 10 ? ' (trifaze ' + SL.bakir10tri + ' A)' : '') + '</td><td>' + kullanim[mm] + '</td></tr>';
  }).join('');
  sekmeAc('mcb'); calcMCB(); calcGD();
});
