/* sulama-yonetici.js — Sulama aracının yönetici yapıştırıcısı (js/bircan-yonetici.js girişini sulama firma verisine bağlar).
   Adrese ?<anahtarKelime> (js/yonetici-ayar.js) yazılınca sağ altta küçük bir panel çıkar; yalnız "Yönetici girişi" görünür.
   Giriş başarılıysa Drive'daki firma verisi okunur, sulamaFirmaVerisiniUygula() ile uygulanır, firma modu yalnız bellekte açılır
   (sayfa yenilenince kapanır) ve ekran yeniden hesaplanır. Anahtar kelime yoksa bu dosya hiçbir şey yapmaz. */
(function(){
  'use strict';
  var Y = window.BircanYonetici, AYAR = window.BIRCAN_YONETICI_AYAR || {};
  if(!Y || !Y.anahtarVar()) return;
  var DOSYA = AYAR.araclar && AYAR.araclar.sulama && AYAR.araclar.sulama.driveDosyasi;
  var VERI_TURU = 'sulama-firma-verisi';
  var panel, durumEl, girisBtn, ekBtnler, dosyaGirdi;

  function stilEkle(){
    var s = document.createElement('style');
    s.textContent =
      '.bircan-yonetici-panel{position:fixed;bottom:10px;right:10px;z-index:9000;max-width:300px;background:var(--dk2,#161616);border:1px solid var(--gold,#C9A84C);border-radius:8px;padding:10px 12px;font:13px "Barlow",sans-serif;color:var(--tx,#F0EDE4);box-shadow:0 4px 18px rgba(0,0,0,.45)}' +
      '.bircan-yonetici-panel b{color:var(--gold,#C9A84C)}' +
      '.bircan-yonetici-panel .by-durum{margin:0 0 8px;line-height:1.4;color:var(--tx2,#A09880)}' +
      '.bircan-yonetici-panel .by-durum.by-hata{color:var(--re,#E74C3C)}' +
      '.bircan-yonetici-panel .btn{display:block;width:100%;margin:6px 0 0;padding:8px 12px;font-size:12px;background:transparent;color:var(--tx,#F0EDE4);border:1px solid var(--bdr,#2A2A2A)}' +
      '.bircan-yonetici-panel .btn.by-birincil{background:var(--gold,#C9A84C);color:var(--dk,#0D0D0D);border-color:var(--gold,#C9A84C)}' +
      '.bircan-yonetici-panel .btn[disabled]{opacity:.55;cursor:default}';
    document.head.appendChild(s);
  }

  function dugme(metin, birincil, tikla){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-sm' + (birincil ? ' by-birincil' : ''); b.textContent = metin;
    b.addEventListener('click', tikla);
    return b;
  }

  function durum(metin, hata){ durumEl.textContent = metin; durumEl.className = 'by-durum' + (hata ? ' by-hata' : ''); }
  function mesgul(m){ var b = panel.querySelectorAll('button'); for(var i = 0; i < b.length; i++) b[i].disabled = !!m; if(m) durum(m); }
  function ekGoster(g){ ekBtnler.forEach(function(b){ b.style.display = g ? '' : 'none'; }); girisBtn.style.display = g ? 'none' : ''; }

  function ondalik(n){ return String(n).replace('.', ','); }
  function binlik(n){ return Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 2 }); }
  function placeholderYaz(id, v){ var el = document.getElementById(id); if(el && v != null) el.placeholder = v; }

  // İşçilik ve fiyat alanlarının yer tutucuları müşteri sürümünde nötrdür; firma verisi gelince gerçek varsayılanlarla doldurulur.
  function placeholderlariDoldur(){
    if(typeof LABOR_DEFAULTS === 'undefined') return;
    placeholderYaz('laborRateTl', ondalik(LABOR_DEFAULTS.crewRateTl));
    placeholderYaz('overheadPct', ondalik(LABOR_DEFAULTS.overheadPct));
    placeholderYaz('profitPct', ondalik(LABOR_DEFAULTS.profitPct));
    placeholderYaz('mobilizationTl', binlik(LABOR_DEFAULTS.mobilizationTl));
    if(typeof MALZEME_PAYI_VARSAYILAN !== 'undefined') placeholderYaz('materialMarkupPct', ondalik(MALZEME_PAYI_VARSAYILAN));
    if(typeof CABLE_DISCOUNT_DEFAULT !== 'undefined') placeholderYaz('kabloIskontoPct', 'HES ' + ondalik(CABLE_DISCOUNT_DEFAULT_HES) + ' · HAS ' + ondalik(CABLE_DISCOUNT_DEFAULT));
  }

  function yenidenCiz(){
    var rc = document.getElementById('resultContent');
    try { if(rc && rc.innerHTML.trim() && typeof hesapla === 'function') hesapla(); } catch(e){ /* form eksikse hesapla kendi uyarısını verir */ }
    try { if(window._elkSonuc && document.getElementById('elkResult') && typeof renderElectricQuote === 'function') renderElectricQuote(); } catch(e){}
  }

  function veriyiUygula(veri){
    if(!veri || veri.tur !== VERI_TURU || !veri.ozel) throw new Error('Bu dosya sulama firma veri dosyası değil (tur: ' + VERI_TURU + ' bekleniyordu).');
    var rapor = sulamaFirmaVerisiniUygula(veri);
    placeholderlariDoldur();
    yenidenCiz();
    ekGoster(true);
    durum('Yönetici modu açık (' + Y.eposta() + '). Firma verisi: ' + (veri.olusturuldu || 'tarihsiz') + (rapor && rapor.tanimsiz && rapor.tanimsiz.length ? ' · eşleşmeyen anahtar: ' + rapor.tanimsiz.length : '') + '.');
  }

  function driveOku(){
    mesgul('Drive\'dan firma verisi okunuyor…');
    return Y.jsonOku(DOSYA).then(function(veri){
      mesgul(false);
      if(!veri){ ekGoster(true); durum('Drive\'da firma veri dosyası yok. "Firma veri dosyasını Drive\'a yükle" ile fiyatlar/sulama-firma-verisi.json dosyasını seçin.'); return; }
      veriyiUygula(veri);
    });
  }

  function hatayiGoster(e){ mesgul(false); durum(e && e.message ? e.message : 'İşlem başarısız.', true); }

  function girisYap(){
    mesgul('Google girişi bekleniyor…');
    Y.giris().then(driveOku).catch(hatayiGoster);
  }

  function dosyaSecildi(){
    var f = dosyaGirdi.files && dosyaGirdi.files[0]; dosyaGirdi.value = '';
    if(!f) return;
    mesgul('Dosya Drive\'a yükleniyor…');
    f.text().then(function(t){
      var veri; try { veri = JSON.parse(t); } catch(e){ throw new Error('Seçilen dosya geçerli bir JSON değil.'); }
      if(!veri || veri.tur !== VERI_TURU || !veri.ozel) throw new Error('Seçilen dosya sulama firma veri dosyası değil.');
      return Y.jsonYaz(DOSYA, veri).then(function(){ mesgul(false); veriyiUygula(veri); durum('Firma verisi Drive\'a yüklendi ve uygulandı (' + (veri.olusturuldu || 'tarihsiz') + ').'); });
    }).catch(hatayiGoster);
  }

  function cikisYap(){
    mesgul('Çıkış yapılıyor…');
    Y.cikis().then(function(){ window.location.reload(); });
  }

  function kur(){
    stilEkle();
    panel = document.createElement('div');
    panel.className = 'bircan-yonetici-panel';
    panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Yönetici girişi');
    var baslik = document.createElement('div'); baslik.innerHTML = '<b>Yönetici</b>';
    durumEl = document.createElement('p'); durumEl.className = 'by-durum'; durumEl.setAttribute('role', 'status');
    durumEl.textContent = DOSYA ? 'Google hesabınızla giriş yapın.' : 'Ayar eksik: js/yonetici-ayar.js içinde araclar.sulama.driveDosyasi yok.';
    girisBtn = dugme('Yönetici girişi', true, girisYap);
    dosyaGirdi = document.createElement('input'); dosyaGirdi.type = 'file'; dosyaGirdi.accept = '.json,application/json'; dosyaGirdi.style.display = 'none';
    dosyaGirdi.addEventListener('change', dosyaSecildi);
    ekBtnler = [
      dugme('Firma veri dosyasını Drive\'a yükle (.json)', false, function(){ dosyaGirdi.click(); }),
      dugme('Drive\'dan yeniden yükle', false, function(){ driveOku().catch(hatayiGoster); }),
      dugme('Çıkış', false, cikisYap)
    ];
    panel.appendChild(baslik); panel.appendChild(durumEl); panel.appendChild(girisBtn); panel.appendChild(dosyaGirdi);
    ekBtnler.forEach(function(b){ panel.appendChild(b); });
    ekGoster(false);
    if(!DOSYA) girisBtn.disabled = true;
    document.body.appendChild(panel);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
