/* ══════════════════════════════════════════
   aydinlatma.js — Bircan Elektrik Mühendislik
   Aydınlatma Hesaplayıcı: Lümen · Kelvin
   (ana siteden ayrılmış bağımsız araç sayfası)
   ══════════════════════════════════════════ */

/* ── KELVIN ── */
var kvData = [
  { k: 1000, color: '#ff4500', name: 'Kor ışığı · Çok sıcak, dekoratif' },
  { k: 1800, color: '#ff7000', name: 'Mum ışığı · Romantik ortam' },
  { k: 2200, color: '#ff9329', name: 'Çok sıcak beyaz · Lounge, bar' },
  { k: 2700, color: '#ffb347', name: 'Sıcak beyaz · Yatak odası, oturma' },
  { k: 3000, color: '#ffd27f', name: 'Sıcak beyaz · Oturma odası, vitrin' },
  { k: 3500, color: '#ffe4a0', name: 'Oturma ile mutfak arası' },
  { k: 4000, color: '#f0f4ff', name: 'Nötr beyaz · Mutfak, banyo' },
  { k: 4500, color: '#e8f0ff', name: 'Nötr beyaz · Ofis, çalışma' },
  { k: 5000, color: '#e0eaff', name: 'Gün ışığı · Çalışma odası, ofis' },
  { k: 5500, color: '#d0e0ff', name: 'Soğuk gün ışığı · Atölye, stüdyo' },
  { k: 6000, color: '#c0d5ff', name: 'Soğuk beyaz · Garaj, depo' },
  { k: 6500, color: '#bbd0ff', name: 'Gün ışığı · Tıbbi, endüstriyel' },
  { k: 7000, color: '#aac0ff', name: 'Çok soğuk · Özel teknik alanlar' }
];
function setKelvin(k) {
  var tr = document.getElementById('kv-track'), kn = document.getElementById('kv-knob');
  if (!tr || !kn) return;
  var d = kvData.reduce(function (a, b) { return Math.abs(b.k - k) < Math.abs(a.k - k) ? b : a; });
  kn.style.left = ((k - 1000) / 60) + '%';
  // Interpolate the existing palette between presets.
  const j = Math.max(1, kvData.findIndex(entry => entry.k >= k));
  const low = kvData[j-1], high = kvData[j];
  const ratio = (k - low.k) / (high.k - low.k);
  const rgb = [1,3,5].map(pos => {
    const channel = entry => parseInt(entry.color.slice(pos,pos+2),16);
    return Math.round(channel(low)*(1-ratio)+channel(high)*ratio);
  });
  odaOnizleme.goster({ isik: '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('') });
  document.getElementById('kv-val').textContent = k + 'K';
  document.getElementById('kv-name').textContent = d.name;
  document.querySelectorAll('[data-kelvin]').forEach(el => el.setAttribute('aria-pressed', Number(el.dataset.kelvin) === k));
}
(function () {
  var drag = false;
  function initKv() {
    var tr = document.getElementById('kv-track'); if (!tr || tr._kv) return; tr._kv = true;
    function gk(e) { var r = tr.getBoundingClientRect(); return Math.round(1000 + (Math.max(0, Math.min((e.touches ? e.touches[0].clientX : e.clientX) - r.left, r.width)) / r.width) * 6000); }
    tr.addEventListener('mousedown', function (e) { drag = true; setKelvin(gk(e)); });
    tr.addEventListener('touchstart', function (e) { drag = true; setKelvin(gk(e)); }, { passive: true });
    document.addEventListener('mousemove', function (e) { if (drag) setKelvin(gk(e)); });
    document.addEventListener('touchmove', function (e) { if (drag) setKelvin(gk(e)); }, { passive: true });
    document.addEventListener('mouseup', function () { drag = false; });
    document.addEventListener('touchend', function () { drag = false; });
  }
  document.addEventListener('DOMContentLoaded', initKv);
})();

/* ── LÜMEN ──
   Lümen yöntemi: Φ = E × A ÷ (UF × MF).
   UF, oda geometrisi ve yüzey yansıtmalarından ışık alışverişi (radyozite) ile bulunur.
   Avize: tavana yakın, geniş açılı, opal. Spot: tavana gömme, 40° açılı.
   İki kaynağın lüksleri toplanır. */
const MOBILYA_PAYI = 0.5;   // duvar ve zeminin mobilya/perde ile kaplı kabul edilen kısmı
const MOBILYA_GOLGE = 0.95; // eşyanın gölgeleme kaybı kabulü
const SPOT_ACI = 40;        // derece

// Karşılıklı iki a×b yüzey arasındaki görüş faktörü (aralık h)
function gorusFaktoru(a, b, h) {
  const x = a / h, y = b / h, p = 1 + x * x, q = 1 + y * y;
  return 2 / (Math.PI * x * y) * (Math.log(Math.sqrt(p * q / (p + q - 1)))
    + x * Math.sqrt(q) * Math.atan(x / Math.sqrt(q)) + y * Math.sqrt(p) * Math.atan(y / Math.sqrt(p))
    - x * Math.atan(x) - y * Math.atan(y));
}
// Hesap düzleminin altında kalan boşluğun, düzlemden bakınca eşdeğer yansıtması
function boslukYansitma(a, b, h, taban, duvar) {
  if (h <= 0) return taban;
  const f = gorusFaktoru(a, b, h), yan = 1 - f, geri = yan * a * b / (2 * (a + b) * h), ic = 1 - 2 * geri;
  const duvarGelen = (yan + taban * f * yan) / (1 - duvar * ic - taban * duvar * geri * yan);
  const cikan = duvar * duvarGelen;
  return cikan * geri + taban * (f + cikan * geri) * f;
}
// Eşit aralıklı spotların ışığının doğrudan hesap düzlemine düşen payı (cos^m dağılımı)
function spotDogrudan(a, b, h) {
  const m = Math.log(0.5) / Math.log(Math.cos(SPOT_ACI / 2 * Math.PI / 180));
  let pay = 0, toplam = 0;
  for (let i = 0; i < 45; i++) {
    const t = (i + 0.5) * Math.PI / 90, agirlik = Math.pow(Math.cos(t), m) * Math.sin(t), d = h * Math.tan(t);
    for (let j = 0; j < 12; j++) {
      const f = (j + 0.5) * Math.PI / 24;
      pay += agirlik * Math.max(0, 1 - d * Math.cos(f) / a) * Math.max(0, 1 - d * Math.sin(f) / b);
      toplam += agirlik;
    }
  }
  return pay / toplam;
}
// dogrudan: kaynağın ışığından hesap düzlemine ilk anda ulaşan pay; gerisi duvara gider
function kullanimFaktoru(o, dogrudan) {
  const h = o.tavanH - o.duzlem, f = gorusFaktoru(o.en, o.boy, h), oran = o.en * o.boy / (2 * (o.en + o.boy) * h);
  const yan = 1 - f, geri = yan * oran, ic = 1 - 2 * geri;
  const karisim = r => (1 - MOBILYA_PAYI) * r + MOBILYA_PAYI * o.mobilya;
  const duvar = karisim(o.duvar), zemin = boslukYansitma(o.en, o.boy, o.duzlem, karisim(o.zemin), duvar);
  let duzlemE = 0, duvarE = 0, tavanE = 0;
  for (let i = 0; i < 80; i++) {
    const d = dogrudan + o.tavan * tavanE * f + duvar * duvarE * yan;
    const w = (1 - dogrudan) * oran + o.tavan * tavanE * geri + zemin * duzlemE * geri + duvar * duvarE * ic;
    const t = zemin * duzlemE * f + duvar * duvarE * yan;
    duzlemE = d; duvarE = w; tavanE = t;
  }
  return Math.round(duzlemE * MOBILYA_GOLGE * 100) / 100;
}

/* Yüzey seçeneklerinin önizlemedeki rengi. Mobilyada: kumaş, ahşap, perde ve yansıtmaları */
const RENK = {
  tavan: { 0.8: '#ffffff', 0.7: '#f5ecda', 0.5: '#cbc3b5', 0.3: '#8a725c' },
  duvar: { 0.75: '#ffffff', 0.65: '#f0e4d0', 0.5: '#bcc4bb', 0.3: '#6d7f86' },
  zemin: { 0.45: '#dfd4c3', 0.35: '#c4a88a', 0.2: '#8c8a88', 0.1: '#54433a' },
  mobilya: {
    0.6: [['#f1e7d6', 0.62], ['#e6d6bd', 0.58], ['#f0e8db', 0.6]],
    0.45: [['#eadfcd', 0.6], ['#96795f', 0.25], ['#bfae99', 0.38]],
    0.25: [['#7b7470', 0.2], ['#57443a', 0.09], ['#6f5f58', 0.16]]
  }
};

const lm = id => document.getElementById('lm-' + id);
const sayi = id => parseFloat(lm(id).value);
const aralikta = id => { const v = sayi(id); return v >= Number(lm(id).min) && v <= Number(lm(id).max); };
const yaz = (v, hane) => v.toLocaleString('tr-TR', { minimumFractionDigits: hane || 0, maximumFractionDigits: hane || 0 });
const sinir = v => Number(v).toLocaleString('tr-TR');
let elleAvize = null; // null: avize, spotlardan kalan ihtiyacı kendiliğinden tamamlar

function odaYuzeyleri() {
  const tek = ad => odaOnizleme.yuzeyRengi(RENK[ad][sayi('r-' + ad)], sayi('r-' + ad));
  const [kumas, ahsap, perde] = RENK.mobilya[sayi('r-mobilya')].map(r => odaOnizleme.yuzeyRengi(...r));
  return [tek('tavan'), tek('duvar'), tek('zemin'), kumas, ahsap, perde, [0.05, 0.05, 0.05], [0.8, 0.8, 0.8]];
}

function calcLumen() {
  const enBoy = lm('en').value !== '' && lm('boy').value !== '';
  if (enBoy) lm('area').value = Math.round(sayi('en') * sayi('boy') * 100) / 100 || '';
  const ufElle = lm('uf').value !== '';
  const zorunlu = ['area', 'lux', 'tavan-h', 'duzlem'];
  if (enBoy) zorunlu.push('en', 'boy');
  if (ufElle) zorunlu.push('uf');
  ['area', 'lux', 'tavan-h', 'duzlem', 'en', 'boy', 'uf'].forEach(id =>
    lm(id).setAttribute('aria-invalid', zorunlu.includes(id) && !aralikta(id) ? 'true' : 'false'));
  const hatali = zorunlu.find(id => !aralikta(id));
  const gelismis = document.querySelector('.lm-gelismis');
  if (hatali && gelismis.contains(lm(hatali))) gelismis.open = true;
  lm('hint').textContent = !hatali ? (enBoy ? 'Alan en × boy ölçüsünden hesaplandı. Alanı elle yazarsanız en ve boy silinir.' : '') : hatali === 'area'
    ? 'Tek oda için ' + lm('area').min + '–' + lm('area').max + ' m² arasında bir değer girin.'
    : document.querySelector('label[for="lm-' + hatali + '"]').textContent + ': ' + sinir(lm(hatali).min) + '–' + sinir(lm(hatali).max) + ' arasında bir değer girin.';
  lm('avize').disabled = lm('spot').disabled = !!hatali;
  if (hatali) {
    ['result', 'k', 'uf-deger', 'ufs-deger', 'mf-deger', 'avize-deger', 'spot-deger', 'elde', 'durum'].forEach(id => { lm(id).textContent = '—'; });
    lm('pay').textContent = '';
    lm('watt').hidden = true;
    return; // Önizleme son geçerli hâlinde kalır
  }

  const alan = sayi('area'), lux = sayi('lux'), mf = sayi('mf');
  // Yalnız alan biliniyorsa 1:1,2 oranlı oda varsayılır
  const en = enBoy ? sayi('en') : Math.sqrt(alan / 1.2), boy = enBoy ? sayi('boy') : en * 1.2;
  const tavanH = sayi('tavan-h'), duzlem = sayi('duzlem'), h = tavanH - duzlem;
  const oda = { en, boy, tavanH, duzlem, tavan: sayi('r-tavan'), duvar: sayi('r-duvar'), zemin: sayi('r-zemin'), mobilya: sayi('r-mobilya') };
  const ufHesap = kullanimFaktoru(oda, gorusFaktoru(en, boy, h)), ufSpot = kullanimFaktoru(oda, spotDogrudan(en, boy, h));
  const uf = ufElle ? sayi('uf') : ufHesap;
  lm('uf').placeholder = 'hesaplanan ' + yaz(ufHesap, 2);

  // Lüks = lümen × UF × MF ÷ alan; iki kaynak toplanır
  const spot = sayi('spot'), spotLux = spot * ufSpot * mf / alan;
  const avizeGereken = Math.round(Math.max(0, lux - spotLux) * alan / (uf * mf));
  const avize = elleAvize === null ? avizeGereken : elleAvize;
  const avizeLux = avize * uf * mf / alan, elde = avizeLux + spotLux, oran = elde / lux;
  // Spotlar hedefi tek başına aşıyorsa gereken, yalnız spotla hesaplanır
  const gereken = spotLux > lux ? Math.round(lux * alan / (ufSpot * mf)) : avizeGereken + spot;

  lm('result').textContent = yaz(gereken);
  lm('pay').textContent = !spot ? 'yalnız avize ile' : spotLux > lux ? 'yalnız spot ile' : 'avize ' + yaz(avizeGereken) + ' + spot ' + yaz(spot);
  lm('k').textContent = yaz(en * boy / (h * (en + boy)), 2);
  lm('uf-deger').textContent = yaz(uf, 2);
  lm('ufs-deger').textContent = yaz(ufSpot, 2);
  lm('mf-deger').textContent = yaz(mf, 2);
  const verim = sayi('eff');
  lm('watt').hidden = !verim;
  if (verim) lm('watt').textContent = 'Seçili ışık ≈ ' + yaz(Math.round((avize + spot) / verim)) + ' W';

  const ust = Math.ceil(Math.max(6000, lux * alan / (uf * mf) * 2, avize, spot) / 1000) * 1000;
  [['avize', avize, avizeLux], ['spot', spot, spotLux]].forEach(([id, lumen, l]) => {
    lm(id).max = ust;
    lm(id).value = lumen;
    lm(id + '-deger').textContent = yaz(lumen) + ' lümen · ' + yaz(Math.round(l)) + ' lüks';
    lm(id).setAttribute('aria-valuetext', yaz(lumen) + ' lümen, ' + Math.round(l) + ' lüks');
  });
  const durum = oran < 0.6 ? 'hedefe göre loş' : oran < 0.9 ? 'hedefin altında' : oran <= 1.15 ? 'hedefe yakın' : 'hedefin üstünde';
  lm('elde').textContent = yaz(Math.round(elde));
  lm('durum').textContent = '≈ %' + Math.round(oran * 100) + ' · ' + durum;
  lm('sifirla').hidden = elleAvize === null;

  odaOnizleme.goster({ avize: avizeLux, spot: spotLux, yuzeyler: odaYuzeyleri() });
  const max = Number(lm('area').max), min = Number(lm('area').min);
  const closeUp = (Math.sqrt(max) - Math.sqrt(alan)) / (Math.sqrt(max) - Math.sqrt(min));
  document.documentElement.style.setProperty('--table-zoom', 1 + 0.35 * closeUp ** 1.35);
}

// Hesap yapıldıysa WhatsApp bağlantısı oda bilgilerini ve sonucu taşır; yapılmadıysa genel mesaj kalır
function hesapMesaji() {
  const y = id => lm(id).textContent.trim(), d = id => lm(id).value.replace('.', ','), secili = id => lm(id).selectedOptions[0].text;
  if (y('result') === '—') return '';
  const enBoy = lm('en').value !== '' && lm('boy').value !== '';
  return ['Merhaba, sitenizde aydınlatma hesabı yaptım. Bilgi almak istiyorum.', '',
    'Oda: ' + (enBoy ? d('en') + ' × ' + d('boy') + ' m, ' : '') + d('area') + ' m², tavan ' + d('tavan-h') + ' m',
    'Yüzeyler: tavan ' + secili('r-tavan') + ', duvar ' + secili('r-duvar') + ', zemin ' + secili('r-zemin') + ', eşya ' + secili('r-mobilya'),
    'Hedef: ' + d('lux') + ' lüks', 'Gereken ışık: ' + y('result') + ' lümen (' + y('pay') + ')',
    'Seçtiğim avize: ' + y('avize-deger'), 'Seçtiğim spot: ' + y('spot-deger'),
    'Ortalama: ' + y('elde') + ' lüks, ' + y('durum'), 'Işık rengi: ' + document.getElementById('kv-val').textContent].join('\n');
}

function initLumen() {
  const wa = document.querySelector('footer a[href*="wa.me"]'), genel = wa.href;
  let hesapladi = false;
  ['input', 'change', 'click'].forEach(t => document.querySelector('main').addEventListener(t, e => { if (e.target.closest('input,select,button')) hesapladi = true; }));
  wa.addEventListener('click', () => { const m = hesapladi && hesapMesaji(); wa.href = m ? 'https://wa.me/905340140949?text=' + encodeURIComponent(m) : genel; });
  ['lux', 'en', 'boy', 'tavan-h', 'duzlem', 'uf', 'spot'].forEach(id => lm(id).addEventListener('input', calcLumen));
  ['eff', 'r-tavan', 'r-duvar', 'r-zemin', 'r-mobilya', 'mf'].forEach(id => lm(id).addEventListener('change', calcLumen));
  lm('area').addEventListener('input', () => { lm('en').value = lm('boy').value = ''; calcLumen(); });
  lm('type').addEventListener('change', () => { lm('lux').value = lm('type').value; calcLumen(); });
  lm('avize').addEventListener('input', () => { elleAvize = sayi('avize'); calcLumen(); });
  lm('sifirla').addEventListener('click', () => { elleAvize = null; calcLumen(); lm('avize').focus(); });
  calcLumen();
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', function () {
  // Geniş ekranda bütün ayarlar açık gelir; telefonda yer kazanmak için kapalıdır
  document.querySelector('.lm-ayar').open = matchMedia('(min-width:761px)').matches;
  document.querySelectorAll('[data-kelvin]').forEach(function (el) {
    el.addEventListener('click', function () { setKelvin(parseInt(this.getAttribute('data-kelvin'))); });
  });
  var lmArea = document.getElementById('lm-area');
  if (lmArea) {
    initLumen();
  }
  setKelvin(3000);
});

