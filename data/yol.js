var DUKKAN={lat:38.09727312927777,lng:35.359152300000005};

/* ── SABİTLER ── */
var SFUEL = 73;      // Varsayılan motorin fiyatı (TL/lt)
var SCONS = 9;       // Araç yakıt tüketimi (L/100km)
var SBASE = 350;     // Taban servis ücreti (TL)
var SDMAX = 55;      // (eski) yol mesafesi sınırı — artık kullanılmıyor
var SACIL = 45;      // Acil müdahale yarıçapı (km, kuş uçuşu). Çemberin içi her zaman hizmet alanıdır; yol km yalnızca ücret için kullanılır.
var SPMAX = 5000;    // Maksimum servis ücreti tavanı (TL)
var SLABOR = 1500;   // İşçilik ücreti (TL/saat)
var SKMR = 8;        // Km başı amortisman (TL/km)

/* ── YAKIT API ── */
var cachedFuel = null;
function getFuelPrice(cb) {
  // localStorage cache — 24 saat
  try {
    var c = localStorage.getItem('bircan_fuel');
    if (c) {
      var d = JSON.parse(c);
      if (Date.now() - d.ts < 86400000) { cachedFuel = d; cb(d); return; }
    }
  } catch(e) {}

  fetch('https://yakit-proxy.bircannelektrik.workers.dev/')
    .then(function(r) { return r.json(); })
    .then(function(j) {
      if (j && j.success) {
        var data = { motorin: j.motorin || SFUEL, benzin95: j.benzin95 || null, sehir: j.sehir || 'Kayseri', tarih: j.tarih || '', ts: Date.now(), canli: true };
        try { localStorage.setItem('bircan_fuel', JSON.stringify(data)); } catch(e) {}
        cachedFuel = data;
        cb(data);
      } else { cb({ motorin: SFUEL, canli: false, ts: Date.now() }); }
    })
    .catch(function() { cb({ motorin: SFUEL, canli: false, ts: Date.now() }); });
}

/* ── ROTA — OSRM → kuş uçuşu tahmini ── */
function getRouteDistance(lat1, lng1, lat2, lng2, cb) {
  // 1) OSRM
  var osrmUrl = 'https://router.project-osrm.org/route/v1/driving/' + lng1 + ',' + lat1 + ';' + lng2 + ',' + lat2 + '?overview=false';
  fetch(osrmUrl)
    .then(function(r) { return r.json(); })
    .then(function(j) {
      // F06: mesafe ve süre sonlu, negatif olmayan sayı değilse yanıt bozuk sayılır ve tahmine düşülür (gerçek 0 korunur)
      var r0 = j && j.routes && j.routes[0];
      if (r0 && typeof r0.distance === 'number' && isFinite(r0.distance) && r0.distance >= 0 &&
          typeof r0.duration === 'number' && isFinite(r0.duration) && r0.duration >= 0) {
        var km = r0.distance / 1000;
        var dk = Math.round(r0.duration / 60);
        cb({ km: km, dk: dk, src: 'OSRM' });
      } else { throw new Error('OSRM boş'); }
    })
    .catch(function() {
      // 2) Yol servisine ulaşılamazsa: kuş uçuşu × 1,45 (bölgedeki dağ yolları için ortalama dolambaç)
      var hv = haversineKm(lat1, lng1, lat2, lng2);
      cb({ km: hv * 1.45, dk: Math.round(hv * 1.45 * 1.2), src: 'hvFallback' });
    });
}

function haversineKm(a,b,c,d){
  var R=6371,dL=(c-a)*Math.PI/180,dl=(d-b)*Math.PI/180;
  var x=Math.sin(dL/2)*Math.sin(dL/2)+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(dl/2)*Math.sin(dl/2);
  return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}

function kmToFiyat(km, fuelPrice) {
  var fp = fuelPrice || SFUEL;
  var kmMaliyet = (fp * SCONS) / 100 + SKMR;
  var toplam = SBASE + (2 * km * kmMaliyet);
  return Math.round(Math.min(Math.max(toplam, 500), SPMAX) / 50) * 50;
}