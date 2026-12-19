/* ══════════════════════════════════════════
   aydinlatma.js — Bircan Elektrik Mühendislik
   Aydınlatma Hesaplayıcı: Lümen · Kelvin
   (ana siteden ayrılmış bağımsız araç sayfası)
   ══════════════════════════════════════════ */

/* ── TAB ── */
function showAydTab(id, btn) {
  document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
  document.querySelectorAll('.tkbtn').forEach(function (b) { b.classList.remove('active'); });
  var p = document.getElementById('tab-' + id);
  if (p) p.classList.add('active');
  if (btn) btn.classList.add('active');

  if (id === 'lumen') calcLumen();
}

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
  var ve = document.getElementById('kv-val'), ne = document.getElementById('kv-name'), sw = document.getElementById('kv-swatch');
  if (ve) { ve.textContent = k + 'K'; ve.style.color = k < 3500 ? '#b8963e' : k < 5000 ? '#333' : '#3355cc'; }
  if (ne) ne.textContent = d.name;
  if (sw) { sw.style.background = color; sw.style.boxShadow = '0 4px 24px rgb('+rgb.join(' ')+' / .3)'; }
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

/* ── LÜMEN ── */
function calcLumen() {
  var a = document.getElementById('lm-area'), t = document.getElementById('lm-type'), e = document.getElementById('lm-eff');
  if (!a || !t || !e) return;
  var r = document.getElementById('lm-result'), w = document.getElementById('lm-watt'), c = document.getElementById('lm-count');
  var alan = parseFloat(String(a.value).trim()), lux = parseFloat(t.value), eff = parseFloat(e.value);
  /* Alan oda sınırları dışında, boş veya sayı değilse sonuç gösterme */
  var gecerli = isFinite(alan) && alan >= Number(a.min) && alan <= Number(a.max) && isFinite(lux) && lux > 0 && isFinite(eff) && eff > 0;
  a.setAttribute('aria-invalid', gecerli ? 'false' : 'true');
  document.getElementById('lm-hint').textContent = gecerli ? '' : 'Tek oda için ' + a.min + '–' + a.max + ' m² arasında bir değer girin.';
  // Hold the last framing while the area input is empty or out of range.
  if (gecerli) {
    const closeUp = (Math.sqrt(a.max) - Math.sqrt(alan)) / (Math.sqrt(a.max) - Math.sqrt(a.min));
    document.documentElement.style.setProperty('--table-zoom', 1 + 1.12 * closeUp ** 1.35);
  }
  // Compress the wide lumen range for display only.
  const flux = gecerli ? Math.round(alan * lux) : 0;
  const level = flux ? 1.75 * Math.tanh(Math.asinh(Math.sqrt(flux / 2200)) / 1.6) : 0;
  document.documentElement.style.setProperty('--lamp-level',level);
  if (!gecerli) { if (r) r.textContent = '—'; if (w) w.textContent = '—'; if (c) c.textContent = '—'; return; }
  var l = Math.round(alan * lux);
  if (r) r.textContent = l.toLocaleString('tr-TR');
  if (w) w.textContent = Math.round(l / eff);
  /* Adet seçili verimle: 9 W armatürün lümeni = 9 × lm/W (yuvarlanmış wattan değil, toplam lümenden) */
  if (c) c.textContent = Math.ceil(l / (9 * eff) - 1e-9);
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { showAydTab(this.getAttribute('data-tab'), this); });
  });
  document.querySelectorAll('[data-kelvin]').forEach(function (el) {
    el.addEventListener('click', function () { setKelvin(parseInt(this.getAttribute('data-kelvin'))); });
  });
  var lmArea = document.getElementById('lm-area');
  if (lmArea) {
    lmArea.addEventListener('input', calcLumen);
    document.getElementById('lm-type').addEventListener('change', calcLumen);
    document.getElementById('lm-eff').addEventListener('change', calcLumen);
    calcLumen();
  }
  setKelvin(3000);
});

