/* bircan-yonetici.js — Yeniden kullanılabilir yönetici girişi (Google OAuth + Drive özel JSON).
   Herhangi bir araç sayfasında, js/yonetici-ayar.js dosyasından SONRA yüklenir. Araca özgü yapıştırıcı (ör. sulama-yonetici.js)
   bu modülün girişini ve Drive okuma/yazmasını kullanır; yönetici değişiklikleri yalnız giriş başarılıysa yapılır.

   window.BircanYonetici = { anahtarVar(), giris(), cikis(), acik(), eposta(), jsonOku(ad), jsonYaz(ad, obj) }

   Güvenlik modeli:
   • Anahtar kelime (?bircanadmin) yalnız giriş düğmesini gösterir; güvenlik değildir.
   • Asıl koruma Google OAuth: uygulama "Testing" modunda kalır, yalnız izinli hesap test kullanıcısıdır; ayrıca dönen e-posta
     izinliHesap ile karşılaştırılır (kullanım kolaylığı). Kapsam: drive.file (yalnız bu uygulamanın oluşturduğu dosyalar), openid, email.
   • Erişim belirteci (token) yalnız bellekte tutulur; sayfa yenilenince kaybolur. Hiçbir şey localStorage'a yazılmaz.
   • Firma verisi Drive'daki özel JSON dosyasındadır; müşteri dosyalarında yoktur. */
(function(){
  'use strict';
  var AYAR = window.BIRCAN_YONETICI_AYAR || {};
  var KAPSAM = 'https://www.googleapis.com/auth/drive.file openid email';
  var GIS_URL = 'https://accounts.google.com/gsi/client';
  var DRIVE = 'https://www.googleapis.com/drive/v3/';
  var UPLOAD = 'https://www.googleapis.com/upload/drive/v3/';
  var durum = { token: null, bitis: 0, eposta: null };   // yalnız bellek
  var gisSozu = null;

  function hata(m){ return new Error(m); }

  function anahtarVar(){
    try { return !!AYAR.anahtarKelime && new URLSearchParams(window.location.search).has(AYAR.anahtarKelime); } catch(e){ return false; }
  }

  function gisYukle(){
    if(window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve();
    if(gisSozu) return gisSozu;
    gisSozu = new Promise(function(coz, reddet){
      var s = document.createElement('script');
      var zaman = setTimeout(function(){ gisSozu = null; reddet(hata('Google giriş betiği zamanında yüklenemedi. İnternet bağlantısını kontrol edin.')); }, 15000);
      s.src = GIS_URL; s.async = true; s.defer = true;
      s.onload = function(){ clearTimeout(zaman); coz(); };
      s.onerror = function(){ clearTimeout(zaman); gisSozu = null; reddet(hata('Google giriş betiği yüklenemedi. İnternet bağlantısını kontrol edin.')); };
      document.head.appendChild(s);
    });
    return gisSozu;
  }

  function hesabaIzinli(eposta){
    var izinli = String(AYAR.izinliHesap || '').trim().toLowerCase();
    return !!izinli && String(eposta || '').trim().toLowerCase() === izinli;
  }

  function belirteciIptalEt(token){
    try { if(token && window.google && window.google.accounts && window.google.accounts.oauth2) window.google.accounts.oauth2.revoke(token, function(){}); } catch(e){}
  }

  function sifirla(){ durum.token = null; durum.bitis = 0; durum.eposta = null; }

  function acik(){ return !!durum.token && !!durum.eposta && Date.now() < durum.bitis - 30000; }
  function eposta(){ return acik() ? durum.eposta : null; }

  function giris(){
    if(window.location.protocol === 'file:') return Promise.reject(hata('Google girişi file:// adresinde çalışmaz. YONETICI-YEREL-AC.bat ile http://localhost:8080 adresinden açın.'));
    if(!AYAR.googleClientId) return Promise.reject(hata('Google istemci kimliği girilmemiş: js/yonetici-ayar.js içindeki googleClientId alanını doldurun.'));
    if(!AYAR.izinliHesap) return Promise.reject(hata('İzinli hesap girilmemiş: js/yonetici-ayar.js içindeki izinliHesap alanını doldurun.'));
    return gisYukle().then(function(){
      return new Promise(function(coz, reddet){
        var istemci = window.google.accounts.oauth2.initTokenClient({
          client_id: AYAR.googleClientId,
          scope: KAPSAM,
          hint: AYAR.izinliHesap,
          callback: function(yanit){
            if(!yanit || yanit.error || !yanit.access_token){ reddet(hata('Google girişi tamamlanamadı' + (yanit && yanit.error ? ' (' + yanit.error + ')' : '') + '.')); return; }
            var token = yanit.access_token, sure = Number(yanit.expires_in) || 3600;
            fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + token } })
              .then(function(r){ if(!r.ok) throw hata('Hesap bilgisi alınamadı (' + r.status + ').'); return r.json(); })
              .then(function(b){
                if(!b || b.email_verified !== true || !hesabaIzinli(b.email)){
                  belirteciIptalEt(token); sifirla();
                  throw hata('Bu Google hesabı yönetici olarak yetkili değil.');
                }
                durum.token = token; durum.bitis = Date.now() + sure * 1000; durum.eposta = String(b.email).toLowerCase();
                coz({ eposta: durum.eposta });
              })
              .catch(function(e){ belirteciIptalEt(token); sifirla(); reddet(e instanceof Error ? e : hata('Giriş doğrulanamadı.')); });
          },
          error_callback: function(e){
            var t = e && e.type;
            reddet(hata(t === 'popup_closed' ? 'Giriş penceresi kapatıldı.' : t === 'popup_failed_to_open' ? 'Giriş penceresi açılamadı; tarayıcının açılır pencere engelini kaldırın.' : 'Google girişi başarısız.'));
          }
        });
        istemci.requestAccessToken({ prompt: '' });
      });
    });
  }

  function cikis(){
    var t = durum.token; sifirla();
    belirteciIptalEt(t);
    return Promise.resolve();
  }

  function drive(url, secenek){
    if(!acik()) return Promise.reject(hata('Oturum yok veya süresi doldu; yeniden yönetici girişi yapın.'));
    var s = Object.assign({}, secenek || {});
    s.headers = Object.assign({}, s.headers || {}, { Authorization: 'Bearer ' + durum.token });
    return fetch(url, s).then(function(r){
      if(r.status === 401){ sifirla(); throw hata('Oturum doldu; yeniden yönetici girişi yapın.'); }
      if(!r.ok) throw hata('Drive işlemi başarısız (' + r.status + ').');
      return r;
    });
  }

  function dosyaBul(ad){
    var q = "name='" + String(ad).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "' and trashed=false";
    var url = DRIVE + 'files?q=' + encodeURIComponent(q) + '&spaces=drive&orderBy=' + encodeURIComponent('modifiedTime desc') + '&fields=' + encodeURIComponent('files(id,name,modifiedTime)');
    return drive(url).then(function(r){ return r.json(); }).then(function(b){ return (b.files && b.files[0]) || null; });
  }

  // Drive'daki JSON dosyasını okur; dosya yoksa null döner (drive.file kapsamında yalnız bu uygulamanın yüklediği dosya görünür).
  function jsonOku(ad){
    return dosyaBul(ad).then(function(f){
      if(!f) return null;
      return drive(DRIVE + 'files/' + encodeURIComponent(f.id) + '?alt=media').then(function(r){ return r.text(); }).then(function(t){
        try { return JSON.parse(t); } catch(e){ throw hata('Drive dosyası (' + ad + ') geçerli bir JSON değil.'); }
      });
    });
  }

  // JSON'u Drive'a yazar (yoksa oluşturur, varsa üzerine yazar). Dosya özel kalır; paylaşım ayarı yapılmaz.
  function jsonYaz(ad, nesne){
    return dosyaBul(ad).then(function(f){
      var sinir = 'bircan' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      var meta = f ? {} : { name: ad, mimeType: 'application/json' };
      var govde = '--' + sinir + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n' +
        '--' + sinir + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(nesne) + '\r\n--' + sinir + '--';
      var url = UPLOAD + 'files' + (f ? '/' + encodeURIComponent(f.id) : '') + '?uploadType=multipart&fields=' + encodeURIComponent('id,name,modifiedTime');
      return drive(url, { method: f ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + sinir }, body: govde })
        .then(function(r){ return r.json(); });
    });
  }

  window.BircanYonetici = { anahtarVar: anahtarVar, giris: giris, cikis: cikis, acik: acik, eposta: eposta, jsonOku: jsonOku, jsonYaz: jsonYaz };
})();
