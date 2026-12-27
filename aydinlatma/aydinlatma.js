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
  { k: 4000, color: '#f0f4ff', name: 'Soğuk beyaz · Mutfak, banyo' },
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
  const color = 'rgb('+rgb.join(',')+')';
  document.documentElement.style.setProperty('--lamp-color',color);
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
   Armatür: tavana yakın, geniş açılı, opal. */
const MOBILYA_PAYI = 0.5;   // duvar ve zeminin mobilya/perde ile kaplı kabul edilen kısmı
const MOBILYA_GOLGE = 0.95; // eşyanın gölgeleme kaybı kabulü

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
function kullanimFaktoru(o) {
  const h = o.tavanH - o.duzlem, f = gorusFaktoru(o.en, o.boy, h);
  const yan = 1 - f, geri = yan * o.en * o.boy / (2 * (o.en + o.boy) * h), ic = 1 - 2 * geri;
  const karisim = r => (1 - MOBILYA_PAYI) * r + MOBILYA_PAYI * o.mobilya;
  const duvar = karisim(o.duvar), zemin = boslukYansitma(o.en, o.boy, o.duzlem, karisim(o.zemin), duvar);
  let duzlemE = 0, duvarE = 0, tavanE = 0;
  for (let i = 0; i < 80; i++) {
    const d = f + o.tavan * tavanE * f + duvar * duvarE * yan;
    const w = geri + o.tavan * tavanE * geri + zemin * duzlemE * geri + duvar * duvarE * ic;
    const t = zemin * duzlemE * f + duvar * duvarE * yan;
    duzlemE = d; duvarE = w; tavanE = t;
  }
  return Math.round(duzlemE * MOBILYA_GOLGE * 100) / 100;
}

const lm = id => document.getElementById('lm-' + id);
const sayi = id => parseFloat(lm(id).value);
const aralikta = id => { const v = sayi(id); return v >= Number(lm(id).min) && v <= Number(lm(id).max); };
const yaz = (v, hane) => v.toLocaleString('tr-TR', { minimumFractionDigits: hane || 0, maximumFractionDigits: hane || 0 });
let elleLumen = null; // null: kaydırıcı gereken lümeni izler

/* Önizleme: pozlama, hesaplanan lüksü izler. Göz uyum sağladığı için artış yüksek lükste yavaşlar. */
function odaIsigi(lux) {
  const poz = 4.8 * (1 - Math.exp(-Math.pow(Math.max(0, lux) / 170, 0.75)));
  const kok = document.documentElement.style;
  kok.setProperty('--poz-0', Math.min(1, poz));
  kok.setProperty('--poz-1', Math.min(1, Math.max(0, poz - 1)));
  kok.setProperty('--poz-2', Math.min(1, Math.max(0, (poz - 2) / 3)));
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
  lm('hint').textContent = !hatali ? '' : hatali === 'area'
    ? 'Tek oda için ' + lm('area').min + '–' + lm('area').max + ' m² arasında bir değer girin.'
    : document.querySelector('label[for="lm-' + hatali + '"]').textContent + ': ' + yaz(Number(lm(hatali).min), 2).replace(/,?0+$/, '') + '–' + yaz(Number(lm(hatali).max), 2).replace(/,?0+$/, '') + ' arasında bir değer girin.';
  lm('slider').disabled = !!hatali;
  if (hatali) {
    ['result', 'watt', 'count', 'k', 'uf-deger', 'mf-deger', 'secili', 'elde', 'secili-watt', 'durum'].forEach(id => { lm(id).textContent = '—'; });
    return; // Önizleme son geçerli hâlinde kalır
  }

  const alan = sayi('area'), lux = sayi('lux'), eff = sayi('eff'), mf = sayi('mf');
  // Yalnız alan biliniyorsa 1:1,2 oranlı oda varsayılır
  const en = enBoy ? sayi('en') : Math.sqrt(alan / 1.2), boy = enBoy ? sayi('boy') : en * 1.2;
  const tavanH = sayi('tavan-h'), duzlem = sayi('duzlem');
  const k = en * boy / ((tavanH - duzlem) * (en + boy));
  const ufHesap = kullanimFaktoru({ en, boy, tavanH, duzlem, tavan: sayi('r-tavan'), duvar: sayi('r-duvar'), zemin: sayi('r-zemin'), mobilya: sayi('r-mobilya') });
  const uf = ufElle ? sayi('uf') : ufHesap;
  lm('uf').placeholder = 'hesaplanan ' + yaz(ufHesap, 2);

  const gereken = Math.round(alan * lux / (uf * mf));
  lm('result').textContent = yaz(gereken);
  lm('watt').textContent = Math.round(gereken / eff);
  /* Adet seçili verimle: 9 W armatürün lümeni = 9 × lm/W (yuvarlanmış wattan değil, toplam lümenden) */
  lm('count').textContent = Math.ceil(gereken / (9 * eff) - 1e-9);
  lm('k').textContent = yaz(k, 2);
  lm('uf-deger').textContent = yaz(uf, 2);
  lm('mf-deger').textContent = yaz(mf, 2);

  const slider = lm('slider');
  slider.max = Math.ceil(Math.max(6000, gereken * 2, elleLumen || 0) / 1000) * 1000;
  const secili = elleLumen === null ? gereken : elleLumen;
  slider.value = secili;
  const elde = secili * uf * mf / alan, oran = elde / lux;
  const durum = oran < 0.6 ? 'hedefe göre loş' : oran < 0.9 ? 'hedefin altında' : oran <= 1.15 ? 'hedefe uygun' : 'hedefin üstünde';
  lm('secili').textContent = yaz(secili) + ' lümen';
  lm('elde').textContent = yaz(Math.round(elde));
  lm('secili-watt').textContent = yaz(Math.round(secili / eff));
  lm('durum').textContent = '%' + Math.round(oran * 100) + ' · ' + durum;
  slider.setAttribute('aria-valuetext', yaz(secili) + ' lümen, ' + Math.round(elde) + ' lüks, ' + durum);
  lm('isaret').style.left = (gereken / slider.max * 100) + '%';
  lm('sifirla').hidden = elleLumen === null;

  odaIsigi(elde);
  const max = Number(lm('area').max), min = Number(lm('area').min);
  const closeUp = (Math.sqrt(max) - Math.sqrt(alan)) / (Math.sqrt(max) - Math.sqrt(min));
  document.documentElement.style.setProperty('--table-zoom', 1 + 1.12 * closeUp ** 1.35);
}

function initLumen() {
  ['lux', 'en', 'boy', 'tavan-h', 'duzlem', 'uf'].forEach(id => lm(id).addEventListener('input', calcLumen));
  ['eff', 'r-tavan', 'r-duvar', 'r-zemin', 'r-mobilya', 'mf'].forEach(id => lm(id).addEventListener('change', calcLumen));
  lm('area').addEventListener('input', () => { lm('en').value = lm('boy').value = ''; calcLumen(); });
  lm('type').addEventListener('change', () => { lm('lux').value = lm('type').value; calcLumen(); });
  lm('slider').addEventListener('input', () => { elleLumen = Number(lm('slider').value); calcLumen(); });
  lm('sifirla').addEventListener('click', () => { elleLumen = null; calcLumen(); lm('slider').focus(); });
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

