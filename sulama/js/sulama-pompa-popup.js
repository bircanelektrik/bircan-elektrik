/* ── POMPA EĞRİSİ AÇILIR PENCERESİ (11.12.2026, burak) ─────────────────────────────────────────────
   Birimler: yükseklik "metre", debi "ton/saat" (1 m³ su = 1 ton). mSS ve m³/h ekranda kullanılmaz (KURALLAR.md K-09).
   - Motor gücü seçiminin yanında "Pompa eğrisi" düğmesi → açılır pencere (Esc / ✕ / arka plan ile kapanır).
   - Grafik etkileşimli: fare ya da dokunmayla eğri üzerinde gezilir, her noktada "X metre → Y ton/saat" ipucu.
   - İşaretler: kapalı vana (debi 0), statik yükseklik (sistem eğrisinin başı), çalışma noktası (kırmızı).
   - Veri: sulama-pompa-egri.js (PUMP_MODELS, calismaNoktasi). Tam sistem sonucunda calismaNoktasiSenaryo(s) ile aynı bileşen. */
(function(){
  var NS = 'http://www.w3.org/2000/svg';
  var tr1 = function(v){ return String(Math.round(v * 10) / 10).replace('.', ','); };
  var trn = function(v){ return String(Math.round(v)); };
  function cumle(H, Q){ return 'Toplam ' + trn(H) + ' metre basma yüksekliğinde saatte yaklaşık ' + tr1(Q) + ' ton su basar.'; }

  // Elektrik teklifi (yalnız motor gücü ve pompa derinliği bilinir) için model + sistem seçimi.
  // Statik yükseklik ≈ pompa derinliği (dinamik su seviyesi bilinmiyorsa güvenli taraf); boru kaybı en verimli debide statik yüksekliğin %10'u kabul.
  function elektrikPompaVerisi(kW, derinlikM){
    if(typeof pompaModelleri !== 'function') return null;
    var ms = pompaModelleri(kW); if(!ms.length) return null;
    var Hs = Number(derinlikM) > 0 ? Number(derinlikM) : 0, best = null;
    ms.forEach(function(m){
      var bep = pompaBep(m), K = Hs > 0 ? 0.1 * Hs / (bep.Q * bep.Q) : 0;
      var n = Hs > 0 ? calismaNoktasi(m, Hs, K) : null;
      var skor = Hs > 0 ? (n && !n.yok ? Math.abs(Math.log(n.Q / bep.Q)) + (n.sinirda ? 5 : 0) : 99) : Math.abs(Math.log(bep.Q / 1));
      if(!best || skor < best.skor) best = {m:m, K:K, n:n, skor:skor, bep:bep};
    });
    if(!Hs){ var s = ms.slice().sort(function(a, b){ return pompaBep(a).Q - pompaBep(b).Q; }); var m = s[Math.floor(s.length / 2)]; best = {m:m, K:0, n:null, bep:pompaBep(m)}; }
    return {modeller:ms, model:best.m, sistem:Hs > 0 ? {Hs:Hs, K:best.K, varsayim:'Statik yükseklik pompa derinliği (' + trn(Hs) + ' m) kabul edildi; boru kaybı en verimli debide yüksekliğin %10\'u.'} : null, nokta:best.n};
  }
  function modelVerisi(m, sistem){
    var n = sistem && typeof calismaNoktasi === 'function' ? calismaNoktasi(m, sistem.Hs, sistem.K) : null;
    return {model:m, ad:m.brand + ' ' + m.model + ' (' + m.dia + '")', sistem:sistem, nokta:n, bep:pompaBep(m)};
  }

  // Etkileşimli SVG. d = modelVerisi(...)
  function ciz(kap, d){
    kap.innerHTML = '';
    var m = d.model, W = 640, H = 360, L = 54, R = 16, T = 18, B = 46;
    var qMax = m.q[m.q.length - 1] * 1.08;
    var sysH = function(Q){ return d.sistem.Hs + d.sistem.K * Q * Q; };
    var hMax = Math.max(m.h[0], d.sistem ? sysH(m.q[m.q.length - 1]) : 0) * 1.12;
    var x = function(q){ return L + (W - L - R) * q / qMax; }, y = function(h){ return T + (H - T - B) * (1 - Math.min(Math.max(h, 0), hMax) / hMax); };
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'pp-svg'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Pompa eğrisi: yükseklik metre, debi ton/saat');
    var el = function(t, a, txt){ var e = document.createElementNS(NS, t); for(var k in a) e.setAttribute(k, a[k]); if(txt != null) e.textContent = txt; svg.appendChild(e); return e; };
    for(var i = 0; i <= 5; i++){
      var hv = hMax * i / 5, qv = qMax * i / 5;
      el('line', {x1:L, x2:W - R, y1:y(hv), y2:y(hv), class:'pp-grid'});
      el('line', {x1:x(qv), x2:x(qv), y1:T, y2:H - B, class:'pp-grid'});
      el('text', {x:L - 7, y:y(hv) + 4, class:'pp-tick', 'text-anchor':'end'}, trn(hv));
      el('text', {x:x(qv), y:H - B + 17, class:'pp-tick', 'text-anchor':'middle'}, tr1(qv));
    }
    el('text', {x:(L + W - R) / 2, y:H - 8, class:'pp-ax', 'text-anchor':'middle'}, 'Saatte basılan su (ton/saat)');
    el('text', {x:15, y:(T + H - B) / 2, class:'pp-ax', 'text-anchor':'middle', transform:'rotate(-90 15 ' + ((T + H - B) / 2) + ')'}, 'Yükseklik (metre)');
    var path = function(pts){ return pts.map(function(p, i){ return (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); }).join(' '); };
    var pump = []; var qEnd = m.q[m.q.length - 1];
    for(var j = 0; j <= 60; j++){ var q = qEnd * j / 60; pump.push([q, pumpHeadAt(m, q)]); }
    if(d.sistem){ var sp = []; for(var k = 0; k <= 60; k++){ var q2 = qMax * k / 60; if(sysH(q2) > hMax * 1.05) break; sp.push([q2, sysH(q2)]); } el('path', {d:path(sp), class:'pp-sys'}); }
    el('path', {d:path(pump), class:'pp-pump'});
    var nokta = function(q, h, cls, etiket, sag){
      el('circle', {cx:x(q), cy:y(h), r:cls === 'pp-op' ? 6 : 4.5, class:cls});
      el('text', {x:x(q) + (sag ? -8 : 8), y:y(h) - 9, class:'pp-lbl', 'text-anchor':sag ? 'end' : 'start'}, etiket);
    };
    nokta(0, m.h[0], 'pp-mk', 'Kapalı vana (' + trn(m.h[0]) + ' m)');
    if(d.sistem) nokta(0, d.sistem.Hs, 'pp-mk2', 'Statik yükseklik (' + trn(d.sistem.Hs) + ' m)');
    if(d.nokta && !d.nokta.yok){
      el('line', {x1:x(d.nokta.Q), x2:x(d.nokta.Q), y1:y(d.nokta.H), y2:H - B, class:'pp-ref'});
      el('line', {x1:L, x2:x(d.nokta.Q), y1:y(d.nokta.H), y2:y(d.nokta.H), class:'pp-ref'});
      nokta(d.nokta.Q, d.nokta.H, 'pp-op', 'Çalışma noktası: ' + trn(d.nokta.H) + ' m, ' + tr1(d.nokta.Q) + ' ton/saat', x(d.nokta.Q) > W * 0.6);
    }
    // İmleç: eğri üzerinde gezinen nokta + ipucu kutusu
    var cur = el('circle', {r:6, class:'pp-cur', cx:-20, cy:-20}), vline = el('line', {class:'pp-cross', x1:-1, x2:-1, y1:T, y2:H - B});
    var tip = document.createElement('div'); tip.className = 'pp-tip'; tip.hidden = true;
    var hit = el('rect', {x:L, y:T, width:W - L - R, height:H - T - B, class:'pp-hit'});
    function goster(ev){
      var r = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var q = Math.max(0, Math.min(qEnd, (px * W / r.width - L) / (W - L - R) * qMax)), h = pumpHeadAt(m, q);
      if(h == null) return;
      cur.setAttribute('cx', x(q)); cur.setAttribute('cy', y(h)); vline.setAttribute('x1', x(q)); vline.setAttribute('x2', x(q));
      var sys = d.sistem ? sysH(q) : null;
      tip.innerHTML = '<b>' + trn(h) + ' metre → ' + tr1(q) + ' ton/saat</b>' + (sys != null ? '<br><small>Kuyunun istediği: ' + trn(sys) + ' m' + (h >= sys ? ' · pompa yetişir' : ' · pompa yetişmez') + '</small>' : '');
      tip.hidden = false;
      var tx = x(q) / W * r.width, ty = y(h) / H * r.height;
      tip.style.left = Math.min(Math.max(tx + 12, 4), r.width - 190) + 'px'; tip.style.top = Math.max(ty - 54, 4) + 'px';
      if(ev.cancelable && ev.touches) ev.preventDefault();
    }
    function gizle(){ tip.hidden = true; cur.setAttribute('cx', -20); vline.setAttribute('x1', -1); vline.setAttribute('x2', -1); }
    hit.addEventListener('mousemove', goster); hit.addEventListener('mouseleave', gizle);
    hit.addEventListener('touchstart', goster, {passive:false}); hit.addEventListener('touchmove', goster, {passive:false});
    var wrap = document.createElement('div'); wrap.className = 'pp-wrap'; wrap.appendChild(svg); wrap.appendChild(tip);
    kap.appendChild(wrap);
  }

  // K-28: pompa bu yüksekliğe basamıyorsa önce standart içindeki çözüm (bir üst motor kademesi), standardın üstündeyse kapasite uyarısı.
  function basamiyorMetni(d){
    var kw = d.model.p2, H = d.sistem ? d.sistem.Hs : 0;
    var ust = typeof MOTOR_KADEMELERI !== 'undefined' ? MOTOR_KADEMELERI.filter(function(m){ return m.kw > kw + 1e-9; }) : [];
    var basan = ust.filter(function(m){ return typeof pompaModelleri === 'function' && pompaModelleri(m.kw).some(function(x){ var n = calismaNoktasi(x, H, 0.1 * H / Math.pow(pompaBep(x).Q, 2)); return n && !n.yok; }); })[0];
    if(basan) return 'Bu motor gücündeki pompalar ' + trn(H) + ' metreye basamıyor. Bir üst çözüm: ' + String(basan.kw).replace('.', ',') + ' kW motor (aynı derinlikte basan en küçük standart kademe).';
    if(typeof kapasiteUyarisi === 'function') return kapasiteUyarisi({neden:'basma', kw:typeof MOTOR_KADEMELERI !== 'undefined' ? MOTOR_KADEMELERI[MOTOR_KADEMELERI.length - 1].kw : kw, basma:H}).mesaj;
    return d.nokta.neden.replace('basıncı', 'yüksekliği') + '.';
  }
  function ozetHtml(d){
    var m = d.model, b = d.bep;
    var satir = [0.25, 0.5, 0.75, 1].map(function(f){ var q = m.q[m.q.length - 1] * f; var h = pumpHeadAt(m, q); return '<li>' + trn(h) + ' metre yükseklikte saatte ' + tr1(q) + ' ton</li>'; }).join('');
    var ana = d.nokta && !d.nokta.yok ? cumle(d.nokta.H, d.nokta.Q) : cumle(b.H, b.Q) + ' (en verimli nokta)';
    var uyari = d.nokta && d.nokta.yok ? '<p class="pp-warn">' + basamiyorMetni(d) + '</p>'
      : d.nokta && d.nokta.sinirda ? '<p class="pp-warn">Bu yükseklik için motor büyük: pompa eğrisinin sonunda bile kuyunun istediğinden fazla basıyor. Daha küçük motor ya da vana ile kısma gerekir.</p>' : '';
    if(d.nokta && d.nokta.sinirda) ana = 'Bu pompa en çok saatte ' + tr1(d.nokta.Q) + ' ton basar (eğri sonu); ' + trn(d.sistem.Hs) + ' metre için büyük.';
    return '<p class="pp-cumle">' + ana + '</p>' + uyari + '<ul class="pp-list">' + satir + '</ul>';
  }

  var STIL = '.pp-btn{margin-top:6px;background:transparent;border:1px solid var(--gold,#C9A84C);color:var(--gold-l,#E8C96A);border-radius:8px;padding:6px 10px;font:inherit;font-size:13px;cursor:pointer}' +
    '.pp-btn:hover,.pp-btn:focus-visible{background:rgba(201,168,76,.12);outline:none}' +
    '.pp-ovl{position:fixed;inset:0;background:rgba(0,0,0,.66);display:flex;align-items:center;justify-content:center;z-index:9999;padding:10px}' +
    '.pp-card{background:var(--dk2,#161616);border:1px solid var(--gold-d,#8B6914);border-radius:12px;max-width:720px;width:100%;max-height:94vh;overflow:auto;padding:14px 16px;color:var(--tx,#F0EDE4);box-shadow:0 10px 40px rgba(0,0,0,.6)}' +
    '.pp-head{display:flex;align-items:center;gap:10px;margin-bottom:6px}.pp-head h3{margin:0;font-size:16px;color:var(--gold-l,#E8C96A);flex:1}' +
    '.pp-x{background:none;border:0;color:var(--tx2,#A09880);font-size:22px;cursor:pointer;line-height:1}' +
    '.pp-sel{background:var(--dk3,#1E1E1E);color:var(--tx,#F0EDE4);border:1px solid var(--bdr,#2A2A2A);border-radius:6px;padding:4px 6px;font:inherit;font-size:13px;max-width:100%}' +
    '.pp-wrap{position:relative;margin:8px 0}.pp-svg{width:100%;height:auto;display:block;touch-action:pan-y}' +
    '.pp-grid{stroke:#2c2c2c;stroke-width:1}.pp-tick{fill:var(--tx2,#A09880);font-size:11px}.pp-ax{fill:var(--tx2,#A09880);font-size:12px}' +
    '.pp-pump{fill:none;stroke:#3B82F6;stroke-width:3}.pp-sys{fill:none;stroke:#E67E22;stroke-width:3}' +
    '.pp-ref{stroke:#E74C3C;stroke-width:1.2;stroke-dasharray:5 4}.pp-cross{stroke:#777;stroke-width:1;stroke-dasharray:3 3}' +
    '.pp-mk{fill:#3B82F6}.pp-mk2{fill:#E67E22}.pp-op{fill:#E74C3C;stroke:#fff;stroke-width:1.5}.pp-cur{fill:#fff;stroke:#3B82F6;stroke-width:2;pointer-events:none}' +
    '.pp-lbl{fill:var(--tx,#F0EDE4);font-size:12px;paint-order:stroke;stroke:#161616;stroke-width:3px}.pp-hit{fill:transparent;cursor:crosshair}' +
    '.pp-tip{position:absolute;pointer-events:none;background:#232323;border:1px solid #444;border-radius:8px;padding:6px 9px;font-size:13px;line-height:1.35;max-width:190px;box-shadow:0 4px 14px rgba(0,0,0,.5)}' +
    '.pp-cumle{font-size:15px;color:var(--gold-l,#E8C96A);margin:4px 0}.pp-list{margin:4px 0 6px 18px;padding:0;font-size:13px;color:var(--tx2,#A09880)}' +
    '.pp-leg{font-size:12px;color:var(--tx2,#A09880)}.pp-leg i{display:inline-block;width:14px;height:3px;vertical-align:middle;margin-right:4px}.pp-warn{color:#E67E22;font-size:13px}.pp-not{font-size:11px;color:var(--tx3,#6B6555)}' +
    '@media (max-width:520px){.pp-card{padding:10px}.pp-lbl{font-size:14px}.pp-tick{font-size:13px}}';
  function stilEkle(){ if(document.getElementById('pp-stil')) return; var s = document.createElement('style'); s.id = 'pp-stil'; s.textContent = STIL; document.head.appendChild(s); }

  // Model adının okunuşu (12.12.2026, burak): "4SR 8/17" → 4" kuyu, seri debisi ~8 ton/saat, 17 kademe.
  function modelAdiAciklama(m){
    var t = String(m.model || ''), x = t.match(/(\d+)\s*SR\s*([\d.,]+)\s*\/\s*(\d+)/i);
    var cap = x ? x[1] : m.dia, debi = x ? x[2].replace('.', ',') : null, kad = x ? x[3] : m.stages;
    return (m.brand ? m.brand + ' ' : '') + t + ' nasıl okunur: ' + (cap ? '<b>' + cap + '"</b> = ' + cap + ' inç (~' + Math.round(cap * 25.4) + ' mm) kuyuya girer · ' : '') +
      (debi ? '<b>' + debi + '</b> = seri adı, en verimli çalıştığı debi yaklaşık saatte ' + debi + ' ton · ' : '') +
      (kad ? '<b>' + kad + '</b> = ' + kad + ' kademe (üst üste çark); kademe arttıkça daha yükseğe basar. ' : '') + 'Gerçek debi kuyunun istediği yüksekliğe göre eğriden okunur.';
  }
  window.pompaModelAdiAciklama = modelAdiAciklama;
  // Bileşen: kap içine model seçici + grafik + özet. veri: {modeller, model, sistem, varsayim}
  function bilesen(kap, veri, baslikNot){
    var sec = veri.modeller && veri.modeller.length > 1 ? '<label class="pp-leg">Pompa modeli: <select class="pp-sel">' + veri.modeller.map(function(m, i){ return '<option value="' + i + '"' + (m === veri.model ? ' selected' : '') + '>' + m.brand + ' ' + m.model + ' (' + m.dia + '", ' + m.stages + ' kademe)</option>'; }).join('') + '</select></label>' : '';
    kap.innerHTML = sec + '<p class="pp-not pp-adi"></p><div class="pp-ozet"></div><div class="pp-graf"></div>' +
      '<p class="pp-leg"><i style="background:#3B82F6"></i>Pompa eğrisi <i style="background:#E67E22;margin-left:10px"></i>Kuyunun istediği yükseklik (sistem eğrisi) <span style="color:#E74C3C;margin-left:10px">●</span> Çalışma noktası</p>' +
      '<p class="pp-not">Eğri üzerinde fareyle gezin ya da parmağınızla dokunup kaydırın. ' + (veri.sistem && veri.sistem.varsayim ? veri.sistem.varsayim + ' ' : '') + (baslikNot || '') + ' Kaynak: ' + (veri.model.source || 'Pedrollo föyü') + (veri.model.derived ? ' (kademe sayısıyla türetildi)' : '') + '.</p>';
    var calis = function(m){ var ad = kap.querySelector('.pp-adi'); if(ad) ad.innerHTML = modelAdiAciklama(m); var d = modelVerisi(m, veri.sistem); kap.querySelector('.pp-ozet').innerHTML = ozetHtml(d); ciz(kap.querySelector('.pp-graf'), d); };
    var s = kap.querySelector('.pp-sel'); if(s) s.addEventListener('change', function(){ calis(veri.modeller[+s.value]); });
    calis(veri.model);
  }

  var sonOdak = null;
  function pencereAc(baslik, veri, not){
    stilEkle(); pencereKapat();
    sonOdak = document.activeElement;
    var o = document.createElement('div'); o.className = 'pp-ovl'; o.id = 'ppOvl';
    o.innerHTML = '<div class="pp-card" role="dialog" aria-modal="true" aria-labelledby="ppBaslik"><div class="pp-head"><h3 id="ppBaslik"></h3><button type="button" class="pp-x" aria-label="Kapat">✕</button></div><div class="pp-govde"></div></div>';
    o.querySelector('#ppBaslik').textContent = baslik;
    document.body.appendChild(o);
    bilesen(o.querySelector('.pp-govde'), veri, not);
    o.addEventListener('click', function(e){ if(e.target === o || e.target.classList.contains('pp-x')) pencereKapat(); });
    o.querySelector('.pp-x').focus();
  }
  function pencereKapat(){ var o = document.getElementById('ppOvl'); if(o){ o.remove(); if(sonOdak && sonOdak.focus) sonOdak.focus(); } }
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') pencereKapat(); });

  function elektrikPencere(){
    var kW = Number((document.getElementById('elkMotorKw') || {}).value);
    if(!(kW > 0)){ var sel = document.getElementById('elkMotorKw'); if(sel) sel.focus(); return; }
    var der = Number((document.getElementById('elkPompaDer') || {}).value) || (typeof S !== 'undefined' && S.elkPompaDer) || 0;
    var v = elektrikPompaVerisi(kW, der);
    if(!v){ pencereAc(String(kW).replace('.', ',') + ' kW pompa', {modeller:[], model:null}, ''); return; }
    var hp = (typeof MOTOR_KADEMELERI !== 'undefined' && (MOTOR_KADEMELERI.find(function(k){ return k.kw === kW; }) || {}).hp);
    pencereAc(String(kW).replace('.', ',') + ' kW' + (hp ? ' (' + String(hp).replace('.', ',') + ' HP)' : '') + ' dalgıç pompa: hangi yükseklikten kaç ton su basar', v,
      der ? '' : 'Pompa derinliğini girerseniz kuyunun istediği yükseklik ve çalışma noktası da çizilir.');
  }
  function dugmeEkle(){
    var sel = document.getElementById('elkMotorKw'); if(!sel || document.getElementById('ppDugme')) return;
    stilEkle();
    var b = document.createElement('button'); b.type = 'button'; b.id = 'ppDugme'; b.className = 'pp-btn'; b.textContent = '📈 Pompa eğrisi';
    b.title = 'Seçilen motorun pompa eğrisini aç'; b.addEventListener('click', elektrikPencere);
    sel.insertAdjacentElement('afterend', b);
    // 12.12.2026 (burak): düğme hiç pasif yapılmaz. Değer kayıttan / tarayıcı geri yüklemesinden 'change' olayı olmadan gelebiliyordu;
    // üstteki düğme soluk kalırken alttaki açıyordu. Tıklamada motor seçili değilse seçim kutusuna odaklanır (elektrikPencere).
    var son = null;
    var guncelle = function(){ var v = Number(sel.value) > 0 ? sel.value : ''; if(v === son) return; son = v; b.disabled = false; b.style.opacity = 1;
      b.textContent = '📈 Pompa eğrisi' + (v ? ' (' + v.replace('.', ',') + ' kW)' : ''); b.title = v ? 'Seçilen motorun pompa eğrisini aç' : 'Önce motor gücünü seçin'; };
    ['change', 'input'].forEach(function(ev){ sel.addEventListener(ev, guncelle); });
    ['mouseenter', 'focus', 'touchstart'].forEach(function(ev){ b.addEventListener(ev, guncelle, {passive:true}); });
    setInterval(guncelle, 700); guncelle();
  }
  // Teklif ve tam sistem ekranları için gömülü (açılır pencere düğmeli) blok.
  function senaryoVerisi(s){
    var c = typeof calismaNoktasiSenaryo === 'function' ? calismaNoktasiSenaryo(s) : null; if(!c) return null;
    var ms = pompaModelleri(c.pompa.model.p2);
    return {modeller:ms.length ? ms : [c.pompa.model], model:c.pompa.model, sistem:c.sistem && c.sistem.Hs > 0 ? {Hs:c.sistem.Hs, K:c.sistem.K, varsayim:'Kuyunun istediği yükseklik: statik ' + trn(c.sistem.Hs) + ' m + boru ve vana kayıpları (projeden).'} : null};
  }
  window.pompaPopupSenaryo = function(s){ var v = senaryoVerisi(s); if(v) pencereAc(String(v.model.p2).replace('.', ',') + ' kW pompa: çalışma noktası', v, ''); };
  window.pompaPopupElektrik = elektrikPencere;
  window.pompaPopupDugmeHtml = function(tip){ return '<button type="button" class="pp-btn" data-pp-ac="' + tip + '">📈 Pompa eğrisi ve çalışma noktası</button>'; };
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-pp-ac]'); if(!t) return;
    if(t.dataset.ppAc === 'elektrik') elektrikPencere();
    else if(t.dataset.ppAc === 'senaryo' && window._ppSenaryo) window.pompaPopupSenaryo(window._ppSenaryo);
  });
  window.pompaCumle = cumle;
  window.elektrikPompaVerisi = elektrikPompaVerisi;
  window.pompaBasamiyorMetni = basamiyorMetni;
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dugmeEkle); else dugmeEkle();
})();
