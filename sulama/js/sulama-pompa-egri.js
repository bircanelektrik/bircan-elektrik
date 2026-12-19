/* ── POMPA Q-H EĞRİLERİ, SİSTEM EĞRİSİ VE ÇALIŞMA NOKTASI (11.12.2026, burak) ──────────────────────────
   Veri: PUMP_MODELS (sulama-formulas.js) = Pedrollo 4SR (4") ve 6SR (6") 50 Hz föy tabloları, kademe sayısıyla
   orantılı türetilmiş modeller dahil. Başka marka (Grundfos SP, Wilo, Sumak, Impo) eğrisi henüz eklenmedi; eklendiğinde
   PUMP_MODELS'e aynı biçimde (q[], h[], p2, dia, brand) girmesi yeterli, buradaki fonksiyonlar hepsini birlikte kullanır.
   - pompaModelleri(kW, dia)       : o motor gücündeki modeller
   - pompaKapasite(kW)             : "bu motor kaç metreden saatte kaç ton basar" — modellerin en verimli noktalarına H = a·Q^b uydurması
   - pompaEgrisi(kW, Q, H, dia)    : verilen ihtiyaca en uygun model eğrisi (kapalı vana basıncı, en verimli nokta)
   - calismaNoktasi(model, Hs, K)  : pompa eğrisi ile sistem eğrisi H = Hs + K·Q² kesişimi
   - calismaNoktasiSenaryo(s)      : tam sistem senaryosu için (s.pumpPick, s.systemStaticM, s.systemK)
   - pompaGrafikSpec(...)          : Vega-Lite şeması (burak'ın örnek düzeni) · pompaGrafikSvg(...) : kütüphanesiz SVG */
function pompaModelleri(kW, dia){
  if(typeof PUMP_MODELS === 'undefined') return [];
  return PUMP_MODELS.filter(m => Math.abs(m.p2 - kW) < 1e-6 && (!dia || m.dia === dia));
}
// En verimli nokta: föyde varsa seri qBep, yoksa eğri üzerinde Q·H'nin (hidrolik gücün) en büyük olduğu nokta.
function pompaBep(m){
  if(m.qBep && m.qBep <= m.q[m.q.length - 1]) return {Q:m.qBep, H:+pumpHeadAt(m, m.qBep).toFixed(1)};
  let b = null; m.q.forEach((q, i) => { const p = q * m.h[i]; if(!b || p > b.p) b = {Q:q, H:m.h[i], p}; });
  return {Q:b.Q, H:b.H};
}
function pompaKapasite(kW){
  const ms = pompaModelleri(kW);
  const pts = ms.map(m => Object.assign({model:m.model, dia:m.dia}, pompaBep(m))).filter(p => p.Q > 0 && p.H > 0);
  if(pts.length < 2) return null;
  const xs = pts.map(p => Math.log(p.Q)), ys = pts.map(p => Math.log(p.H)), n = pts.length;
  const mx = xs.reduce((a, v) => a + v, 0) / n, my = ys.reduce((a, v) => a + v, 0) / n;
  const b = xs.reduce((a, v, i) => a + (v - mx) * (ys[i] - my), 0) / xs.reduce((a, v) => a + (v - mx) * (v - mx), 0);
  const a = Math.exp(my - b * mx);
  const Hmin = Math.min(...pts.map(p => p.H)), Hmax = Math.max(...pts.map(p => p.H));
  const tablo = [20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300].filter(H => H >= Hmin * 0.9 && H <= Hmax * 1.1)
    .map(H => ({H, Q:+Math.pow(H / a, 1 / b).toFixed(1)}));
  return {kW, a:+a.toFixed(2), b:+b.toFixed(3), noktalar:pts, tablo, Qmin:Math.min(...pts.map(p => p.Q)), Qmax:Math.max(...pts.map(p => p.Q)), Hmin, Hmax,
    kaynak:'Pedrollo 4SR/6SR 50 Hz föyleri; ' + pts.length + ' modelin en verimli noktasına H = ' + a.toFixed(1) + ' · Q^' + b.toFixed(2) + ' uyduruldu',
    ozet:'Tipik: ' + tablo.filter((t, i) => i % 2 === 0).slice(0, 4).map(t => String(t.H) + ' metreden saatte ' + String(t.Q).replace('.', ',') + ' ton').join(', ')};
}
// İhtiyaca göre model: Qhedef verilirse o debide Hhedef'i (varsa) karşılayan ve en verimli noktası Qhedef'e en yakın model.
function pompaEgrisi(kW, Qhedef, Hhedef, dia){
  let ms = pompaModelleri(kW, dia);
  if(!ms.length) return null;
  let m;
  if(Qhedef > 0){
    const uygun = ms.filter(x => { const h = pumpHeadAt(x, Qhedef); return h != null && (!(Hhedef > 0) || h >= Hhedef); });
    const havuz = uygun.length ? uygun : ms;
    m = havuz.slice().sort((x, y) => Math.abs(Math.log(pompaBep(x).Q / Qhedef)) - Math.abs(Math.log(pompaBep(y).Q / Qhedef)))[0];
  } else {
    const s = ms.slice().sort((x, y) => pompaBep(x).Q - pompaBep(y).Q); m = s[Math.floor(s.length / 2)];
  }
  return {model:m, ad:m.brand + ' ' + m.model, dia:m.dia, kW:m.p2, noktalar:m.q.map((q, i) => ({Q:q, H:m.h[i]})), H0:m.h[0], Qmaks:m.q[m.q.length - 1], bep:pompaBep(m),
    kaynak:(m.source || '') + (m.derived ? ' · kademe sayısıyla orantılı türetildi' : '')};
}
function calismaNoktasi(model, Hs, K){
  const qmax = model.q[model.q.length - 1], sys = Q => Hs + K * Q * Q, f = Q => pumpHeadAt(model, Q) - sys(Q);
  if(!(f(0) > 0)) return {yok:true, neden:'Pompanın kapalı vana basıncı (' + model.h[0] + ' m) statik yüksekliği karşılamıyor'};
  if(f(qmax) > 0) return {Q:qmax, H:+pumpHeadAt(model, qmax).toFixed(1), sinirda:true, neden:'Eğri sonunda hâlâ fazla basıyor: debi föy sınırında'};
  let lo = 0, hi = qmax;
  for(let i = 0; i < 60; i++){ const mid = (lo + hi) / 2; if(f(mid) > 0) lo = mid; else hi = mid; }
  const Q = (lo + hi) / 2;
  return {Q:+Q.toFixed(2), H:+sys(Q).toFixed(1)};
}
function calismaNoktasiSenaryo(s){
  if(!s || !(s.secPompGuc > 0)) return null;
  const pp = s.pumpPick || {};
  const m = (pp.model && typeof PUMP_MODELS !== 'undefined' && PUMP_MODELS.find(x => x.model === pp.model && x.p2 === (pp.p2 || x.p2))) || null;
  const eg = m ? {model:m, ad:m.brand + ' ' + m.model, dia:m.dia, kW:m.p2, noktalar:m.q.map((q, i) => ({Q:q, H:m.h[i]})), H0:m.h[0], Qmaks:m.q[m.q.length - 1], bep:pompaBep(m), kaynak:m.source}
    : pompaEgrisi(s.secPompGuc, pp.Qop || s.pompaBasiDebi, pp.Hop || s.toplamManometrikM);
  if(!eg) return null;
  const Hs = Number(s.systemStaticM) || 0, K = Number(s.systemK) || 0;
  return {pompa:eg, sistem:{Hs, K}, nokta:calismaNoktasi(eg.model, Hs, K)};
}
// Vega-Lite şeması: burak'ın örnek düzeni (pompa + sistem eğrisi, kırmızı çalışma noktası). Sistem yoksa yalnız pompa eğrisi.
function pompaGrafikSpec(eg, sistem, nokta, baslik){
  const vals = eg.noktalar.map(p => ({Q:p.Q, H:p.H, series:'Pompa eğrisi (' + eg.ad + ')'}));
  if(sistem) for(let i = 0; i <= 12; i++){ const Q = eg.Qmaks * i / 12; vals.push({Q:+Q.toFixed(2), H:+(sistem.Hs + sistem.K * Q * Q).toFixed(1), series:'Sistem eğrisi'}); }
  const layer = [{mark:{type:'line', strokeWidth:3}, encoding:{x:{field:'Q', type:'quantitative', title:'Saatte basılan su (ton/saat)'}, y:{field:'H', type:'quantitative', title:'Yükseklik (metre)'}, color:{field:'series', type:'nominal', title:'Eğri türü'}}}];
  if(nokta && !nokta.yok) layer.push({data:{values:[{Q:nokta.Q, H:nokta.H, label:'Çalışma noktası (' + nokta.Q + ' ton/saat, ' + nokta.H + ' m)'}]}, mark:{type:'point', color:'red', size:100, filled:true},
    encoding:{x:{field:'Q', type:'quantitative'}, y:{field:'H', type:'quantitative'}, tooltip:[{field:'label', type:'nominal', title:'Durum'}]}});
  return {$schema:'https://vega.github.io/schema/vega-lite/v5.json', title:{text:baslik || (String(eg.kW).replace('.', ',') + ' kW pompa karakteristiği (Q-H)'), anchor:'start'}, width:600, height:350, data:{values:vals}, layer};
}
// Kütüphanesiz SVG (örnek matplotlib düzeni: kesikli referans çizgileri, etiketli çalışma noktası). Görsel düzen ChatGPT'de.
function pompaGrafikSvg(eg, sistem, nokta, opts){
  const o = opts || {}, W = o.w || 600, H = o.h || 340, L = 52, R = 14, T = 16, B = 42;
  const qMax = eg.Qmaks * 1.05, hMax = Math.max(eg.H0, sistem ? sistem.Hs + sistem.K * eg.Qmaks * eg.Qmaks : 0) * 1.1;
  const x = q => L + (W - L - R) * q / qMax, y = h => T + (H - T - B) * (1 - Math.min(h, hMax) / hMax);
  const path = pts => pts.map((p, i) => (i ? 'L' : 'M') + x(p.Q).toFixed(1) + ' ' + y(p.H).toFixed(1)).join(' ');
  const f = v => String(+v.toFixed(1)).replace('.', ',');
  let s = '<svg class="pompa-grafik" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Pompa Q-H eğrisi">';
  for(let i = 0; i <= 5; i++){ const hv = hMax * i / 5, qv = qMax * i / 5;
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(hv) + '" y2="' + y(hv) + '" stroke="#ddd" stroke-dasharray="3 3"/><text x="' + (L - 6) + '" y="' + (y(hv) + 4) + '" font-size="11" text-anchor="end">' + Math.round(hv) + '</text>';
    s += '<text x="' + x(qv) + '" y="' + (H - B + 16) + '" font-size="11" text-anchor="middle">' + f(qv) + '</text>'; }
  s += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" font-size="12" text-anchor="middle">Saatte basılan su (ton/saat)</text><text x="14" y="' + ((T + H - B) / 2) + '" font-size="12" text-anchor="middle" transform="rotate(-90 14 ' + ((T + H - B) / 2) + ')">Yükseklik (metre)</text>';
  s += '<path d="' + path(eg.noktalar) + '" fill="none" stroke="#1f77b4" stroke-width="2.5"><title>Pompa eğrisi · ' + eg.ad + '</title></path>';
  if(sistem){ const sp = []; for(let i = 0; i <= 24; i++){ const q = qMax * i / 24; sp.push({Q:q, H:sistem.Hs + sistem.K * q * q}); } s += '<path d="' + path(sp) + '" fill="none" stroke="#ff7f0e" stroke-width="2.5"><title>Sistem eğrisi</title></path>'; }
  if(nokta && !nokta.yok){ s += '<line x1="' + x(nokta.Q) + '" x2="' + x(nokta.Q) + '" y1="' + y(0) + '" y2="' + y(nokta.H) + '" stroke="#888" stroke-dasharray="5 4"/><line x1="' + L + '" x2="' + x(nokta.Q) + '" y1="' + y(nokta.H) + '" y2="' + y(nokta.H) + '" stroke="#888" stroke-dasharray="5 4"/>';
    s += '<circle cx="' + x(nokta.Q) + '" cy="' + y(nokta.H) + '" r="5" fill="red"/><text x="' + (x(nokta.Q) > W * 0.55 ? x(nokta.Q) - 8 : x(nokta.Q) + 8) + '" text-anchor="' + (x(nokta.Q) > W * 0.55 ? 'end' : 'start') + '" y="' + (y(nokta.H) - 8) + '" font-size="12" fill="#b00">Çalışma noktası (' + f(nokta.Q) + ' ton/saat, ' + f(nokta.H) + ' m)</text>'; }
  if(eg.bep) s += '<circle cx="' + x(eg.bep.Q) + '" cy="' + y(eg.bep.H) + '" r="3.5" fill="#1f77b4"><title>En verimli nokta ' + f(eg.bep.Q) + ' ton/saat, ' + f(eg.bep.H) + ' m</title></circle>';
  return s + '</svg>';
}
// Motor gücüne göre kapasite grafiği: o güçteki tüm model eğrileri (ince) — "bu motor kaç metreden kaç ton basar"
function pompaKapasiteSvg(kW, opts){
  const ms = pompaModelleri(kW); if(!ms.length) return '';
  const o = opts || {}, W = o.w || 600, H = o.h || 340, L = 52, R = 14, T = 16, B = 42;
  const qMax = Math.max(...ms.map(m => m.q[m.q.length - 1])) * 1.05, hMax = Math.max(...ms.map(m => m.h[0])) * 1.08;
  const x = q => L + (W - L - R) * q / qMax, y = h => T + (H - T - B) * (1 - h / hMax);
  let s = '<svg class="pompa-grafik" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + kW + ' kW pompa kapasitesi">';
  for(let i = 0; i <= 5; i++){ const hv = hMax * i / 5, qv = qMax * i / 5;
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(hv) + '" y2="' + y(hv) + '" stroke="#ddd" stroke-dasharray="3 3"/><text x="' + (L - 6) + '" y="' + (y(hv) + 4) + '" font-size="11" text-anchor="end">' + Math.round(hv) + '</text><text x="' + x(qv) + '" y="' + (H - B + 16) + '" font-size="11" text-anchor="middle">' + String(+qv.toFixed(1)).replace('.', ',') + '</text>'; }
  s += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" font-size="12" text-anchor="middle">Saatte basılan su (ton/saat)</text><text x="14" y="' + ((T + H - B) / 2) + '" font-size="12" text-anchor="middle" transform="rotate(-90 14 ' + ((T + H - B) / 2) + ')">Yükseklik (metre)</text>';
  ms.forEach(m => { s += '<path d="' + m.q.map((q, i) => (i ? 'L' : 'M') + x(q).toFixed(1) + ' ' + y(m.h[i]).toFixed(1)).join(' ') + '" fill="none" stroke="' + (m.dia === 4 ? '#1f77b4' : '#2ca02c') + '" stroke-width="1.6" opacity=".85"><title>' + m.brand + ' ' + m.model + ' (' + m.dia + '")</title></path>'; });
  const k = pompaKapasite(kW);
  if(k){ const pts = []; for(let i = 0; i <= 30; i++){ const q = k.Qmin + (k.Qmax - k.Qmin) * i / 30; pts.push([x(q), y(Math.min(hMax, k.a * Math.pow(q, k.b)))]); }
    s += '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="#d62728" stroke-width="3" stroke-dasharray="7 4"><title>Ortalama kapasite (en verimli noktalar)</title></path>'; }
  return s + '</svg>';
}
