// Display spellings for descriptions supplied by the calculation model.
function reportText(value){
  const spellings = {
    Bolunmus:'Bölünmüş', bolumlu:'bölümlü', Guvenli:'Güvenli', calisir:'çalışır',
    Sebeke:'Şebeke', destegi:'desteği', onerilir:'önerilir', tum:'tüm', ayni:'aynı',
    acilmaz:'açılmaz', calisma:'çalışma', degil:'değil', degeri:'değeri',
    yerlesimi:'yerleşimi', calistirmaya:'çalıştırmaya', gore:'göre', bolmelidir:'bölmelidir',
    Sulamayi:'Sulamayı', bolmek:'bölmek', gecmek:'geçmek'
  };
  return String(value ?? '').replace(/[A-Za-zÇĞİÖŞÜçğıöşü]+/g, word => Object.hasOwn(spellings, word) ? spellings[word] : word);
}

/* sulama-ui-results.js — Sonuç ekranı: renderSonuc, renderBomGroups, renderBomScenario, selectScenarioBom */

function escapeReportHtml(value){
  return String(value==null ? '' : value)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
function cleanReportText(value){
  return String(value==null ? '' : value).replace(/\s+/g,' ').trim();
}
function extractReportLabel(labelEl){
  if(!labelEl) return '';
  const clone = labelEl.cloneNode(true);
  clone.querySelectorAll('.tip,.req').forEach(function(node){ node.remove(); });
  return cleanReportText(clone.textContent);
}
function isFieldHiddenFromReport(el, section){
  let node = el ? el.parentElement : null;
  const firma = typeof isFirmaModu==='function' && isFirmaModu();
  while(node && node!==section){
    if(!firma && node.classList && node.classList.contains('firma-only')) return true;   // K-15/K-31: iç maliyet alanları müşteri raporuna girmez
    if(node.hidden) return true;
    if(node.style && node.style.display==='none') return true;
    if(node.classList && node.classList.contains('dia') && !node.classList.contains('act')) return true;
    node = node.parentElement;
  }
  return false;
}
function findReportFieldLabel(el){
  const fg = el.closest('.fg');
  if(fg){
    const label = fg.querySelector('label');
    if(label) return extractReportLabel(label);
  }
  let prev = el.previousElementSibling;
  while(prev){
    if(prev.tagName==='LABEL') return extractReportLabel(prev);
    prev = prev.previousElementSibling;
  }
  return cleanReportText(el.getAttribute('aria-label') || el.name || el.id || 'Alan');
}
function readReportFieldValue(el){
  if(!el) return '';
  if(el.tagName==='SELECT'){
    const opt = el.options && el.selectedIndex>=0 ? el.options[el.selectedIndex] : null;
    const raw = opt ? opt.textContent : el.value;
    return cleanReportText(raw);
  }
  if(el.type==='checkbox') return el.checked ? 'Evet' : 'Hayir';
  if(el.type==='radio') return el.checked ? cleanReportText(el.value) : '';
  return cleanReportText(el.value);
}
function collectSectionInputs(sectionId, title){
  const section = document.getElementById(sectionId);
  if(!section) return null;
  const rows = [];
  const seen = new Set();
  function pushRow(label, value){
    const cleanLabel = cleanReportText(label);
    const cleanValue = cleanReportText(value);
    if(!cleanLabel || !cleanValue) return;
    const key = cleanLabel+'::'+cleanValue;
    if(seen.has(key)) return;
    seen.add(key);
    rows.push({ label:cleanLabel, value:cleanValue });
  }

  section.querySelectorAll('.rbg').forEach(function(group){
    if(isFieldHiddenFromReport(group, section)) return;
    const selected = group.querySelector('.rb.sel');
    if(!selected) return;
    const fg = group.closest('.fg');
    const label = fg ? extractReportLabel(fg.querySelector('label')) : '';
    pushRow(label || group.id || 'Secim', selected.textContent);
  });

  if(sectionId==='step1'){
    const dynMode = section.querySelector('.dtabs .dtab.sel');
    if(dynMode) pushRow('Dinamik su seviyesi modu', dynMode.textContent);
  }

  section.querySelectorAll('input, select, textarea').forEach(function(field){
    if(isFieldHiddenFromReport(field, section)) return;
    if(field.type==='button' || field.type==='submit' || field.type==='hidden') return;
    const value = readReportFieldValue(field);
    if(!value) return;
    pushRow(findReportFieldLabel(field), value);
  });

  return rows.length ? { title:title, rows:rows } : null;
}
function reportPipeLength(metres){
  return Math.round(metres).toLocaleString('tr-TR') + ' m';
}

function buildReportInputSummary(){
  const sections = [
    collectSectionInputs('step1','1. Kuyu Bilgileri'),
    collectSectionInputs('step2','2. Sulama ve Arazi'),
    collectSectionInputs('step3','3. Enerji ve altyapı'),
    collectSectionInputs('step4','4. Sistem Hedefi')
  ].filter(Boolean);
  if(!sections.length) return '';
  return `
    <div class="bom-block">
      <div class="block-title">Proje girdi özeti</div>
      <div class="block-sub">Raporda doldurduğunuz alanlar gösterilir.</div>
      ${sections.map(function(section){
        return `
          <div class="bom-scenario">
            <div class="bom-scenario-title">${escapeReportHtml(section.title)}</div>
            <div style="overflow-x:auto">
              <table class="cmp-tbl">
                <thead><tr><th>Girdi</th><th>Değer</th></tr></thead>
                <tbody>
                  ${section.rows.map(function(row){
                    return `<tr><td>${escapeReportHtml(row.label)}</td><td>${escapeReportHtml(row.value)}</td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}
function buildReportOutputSummary(model, recommended, selectedScenario, selectedBom){
  const activeScenario = selectedScenario || recommended;
  if(!activeScenario) return '';
  const enerjiMap = {
    solar:'Sadece güneş',
    hibrit:'Güneş + şebeke',
    sebeke:'Sadece şebeke'
  };
  const boruText = activeScenario.boru
    ? activeScenario.boru.d_mm+' mm'+(activeScenario.boru.ic_mm ? ' (iç çap ≈'+activeScenario.boru.ic_mm+' mm)' : '')+' '+String(S.boruTip || '').toUpperCase()
    : '-';
  const rows = [
    ['Önerilen çözüm', reportText(getScenarioDisplayName(recommended))],
    ['Rapordaki senaryo', reportText(getScenarioDisplayName(activeScenario))],
    ['Durum', getTrafficLight(activeScenario).status],
    ['Günlük su ihtiyacı', (S.gunlukSu || 0)+' ton/gün'],
    ['Saatlik hedef debi', (activeScenario.saatlikSis || 0).toFixed(1)+' ton/saat'],
    ['Girilen zon/hat sayısı', (S.hatSayisi || 1)+' adet'],
    ['Hidrolik minimum zon', (activeScenario.hidrolikMinZon || 1)+' adet'],
    ['Uygulanan zon', (activeScenario.hidrolikAutoZon || activeScenario.nHat || 1)+' adet'],
    ['Pompa seçimi', activeScenario.pumpPick ? activeScenario.pumpPick.model+' ('+activeScenario.secPompGuc+' kW, '+activeScenario.pumpPick.Qop+' ton/saat @ '+activeScenario.pumpPick.Hop+' m)' : (activeScenario.motorKademeDisi ? 'Standart sistem kapasitesi aşıldı (≈'+activeScenario.secPompGuc+' kW) — uyarılara bakın, '+(typeof FIRMA_ILETISIM!=='undefined'?FIRMA_ILETISIM.tel:'')+' ile görüşün' : 'Standart katalog dışı — ön tahmin ≈'+activeScenario.secPompGuc+' kW, uyarılara bakın')],
    ['Toplam basma yüksekliği (pompa)', activeScenario.toplamManometrikM+' metre (dinamik seviye '+activeScenario.dinamikSeviye+' m dahil)'],
    [activeScenario.depolu ? 'Kuyu ağzı basıncı (depoya basarken)' : 'Kuyu ağzı manometresi (su akarken)', activeScenario.kuyuAgziBar.toFixed(2)+' bar'],
    [activeScenario.depolu ? 'Sulama ucu basıncı (depo sonrası)' : 'Sulama ucu basıncı', activeScenario.ucBasincBar.toFixed(2)+' bar'],
    ['Ana boru', boruText],
    ['Enerji kurgusu', enerjiMap[S.sistemTercih] || cleanReportText(S.sistemTercih) || '-']
  ];
  if(selectedBom){
    rows.push(['Toplam boru', reportPipeLength(selectedBom.summary.totalPipe)]);
    rows.push(['Ana ekipman', selectedBom.summary.mainEquipment.join(', ')]);
  }
  return `
    <div class="bom-block report-specifications" id="report-specifications">
      <h3 class="block-title">Seçili sistemin çalışma değerleri</h3>
      <div class="block-sub">${escapeReportHtml(reportText(getScenarioDisplayName(activeScenario)))}</div>
      <dl class="report-key-values">
        <div><dt>Pompa gücü${activeScenario.pumpPick ? '' : ' (ön tahmin)'}</dt><dd>${escapeReportHtml(activeScenario.secPompGuc)} <small>kW/pompa</small></dd></div>
        <div><dt>Saatlik hedef debi</dt><dd>${Number(activeScenario.saatlikSis || 0).toLocaleString('tr-TR',{maximumFractionDigits:1})} <small>ton/saat</small></dd></div>
        <div><dt>Pompanın toplam basma yüksekliği</dt><dd>${escapeReportHtml(activeScenario.toplamManometrikM)} <small>metre</small></dd></div>
      </dl>
      <div class="bom-scenario">
        <div style="overflow-x:auto">
          <table class="cmp-tbl">
            <thead><tr><th>Parametre</th><th>Hesap sonucu</th></tr></thead>
            <tbody>
              ${rows.map(function(row){
                return `<tr><td>${escapeReportHtml(row[0])}</td><td>${escapeReportHtml(row[1])}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${(activeScenario.hidrolikAutoZon || 1)>(S.hatSayisi || 1)
          ? `<div class="assist-note" style="margin-top:10px"><div class="assist-note-title">Otomatik zon düzeltmesi</div><div class="assist-note-body">Girilen ${S.hatSayisi || 1} zon hidrolik açıdan yetersiz kaldığı için rapor ${activeScenario.hidrolikAutoZon || 1} zon üzerinden hesaplanmıştır.</div></div>`
          : ''}
      </div>
    </div>`;
}

// Yalnız firma ekranı: kendi alışımız olmayan kalemleri gruplar (kaynak, tarih, birim fiyat). Ayarlar bölümüne de yazılır.
function fmtPriceDate(d){ const s=String(d||''); const m=s.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/); return !s ? 'belirtilmedi' : m ? (m[3]?m[3]+'.':'')+m[2]+'.'+m[1] : s; }
function renderHariciFiyatHtml(cost){
  const esc = escapeReportHtml;
  const o = hariciFiyatOzeti(cost.rows);
  const groups = [['harici','Dış liste fiyatı: satış fiyatı olarak, KDV hariç, kâr eklenmez, iskonto uygulanmadı'],['tablo','Listede yok: uygulama tablosu, USD bazlı tutulur, güncel kurla TL gösterilir; teyit edin'],
    ['kabul','Ön keşif kabulü (listede yok, USD bazlı): teyit edin'],['tahmin','Tahmini alış (kanıtla kalibre, pay eklenir)'],['bekliyor','Fiyatı yok: toplama girmedi']];
  const n = groups.reduce((a,g)=>a+o[g[0]].length,0);
  if(!n) return '<b>Harici fiyat bildirimi</b><small>Bu teklifte tüm malzemeler kendi alışınızdan (EVM, Hes-Hasçelik, bayi listesi).</small>';
  return '<b>Harici fiyat bildirimi: '+n+' kalem kendi alışınızdan değil</b>'+groups.filter(g=>o[g[0]].length).map(g=>'<p><small><b>'+esc(g[1])+'</b></small></p><ul>'+
    o[g[0]].map(x=>'<li>'+esc(x.name)+(x.unitPrice!=null?' · '+ledgerTl(x.unitPrice)+'/'+esc(x.unit||''):'')+(x.source?' · <small>'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.source)+'</a>':esc(x.source))+(x.date?' ('+esc(x.date)+')':'')+'</small>':'')+'</li>').join('')+'</ul>').join('')+
    '<small>Kendi alış fiyatınızı yazdığınızda (bayi listesi CSV veya bildirerek) bu kalemler o fiyatla hesaplanır.</small>';
}
// Pano ile kuyu başı kablosunda satılan metraj güzergâhtan uzundur; müşteri farkın nereden geldiğini satırda görür.
function guzergahNotu(r){
  const m = /pano ile kuyu başı ([\d.]+) m/.exec(r.spec||''), yol = m ? Number(m[1]) : 0;
  return yol && r.quantity > yol && r.quantity < yol * 2 + 20 ? '<small class="row-spec">'+String(yol).replace('.',',')+' m güzergâh + '+String(+(r.quantity-yol).toFixed(1)).replace('.',',')+' m bağlantı payı</small>' : '';
}
function renderCostLedger(cost,label,comparison){
  const esc = escapeReportHtml;
  if(!cost || !cost.available) return '<div class="inv-block cost-ledger"><p>'+esc((cost && cost.reason) || 'Maliyet hesaplanamadı.')+'</p></div>';
  // 11.12.2026: Sulama kalemi olmayan teklifte (yalnız elektrik) "Sulama sistemi 0 TL" satırı gösterilmez;
  // şebekesiz (yalnız güneş) teklifte 0 TL tüketim satırları yerine açıklama yazılır.
  const hasWater = (cost.rows||[]).some(r=>r.section==='water');
  const noGrid = !(cost.gridKwh > 0) && cost.solarKwh > 0;
  // Fiyatı beklenen kalem varsa rakam "fiyatı bilinen kalemler toplamı" olarak gösterilir; kesin toplam ve ilk sezon toplamı yazılmaz.
  const partialTotal = (cost.unpricedCore||[]).length > 0;
  const metrics = [
    ['Elektrik altyapısı (KDV hariç)'+(partialTotal?' · fiyatı bilinen kalemler':''),'electric'],['Sulama sistemi (KDV hariç)','water'],
    [partialTotal?'Fiyatı bilinen kalemler toplamı (KDV hariç)':'Toplam kurulum bedeli (KDV hariç)','totalInvestment'],['Elektrik tüketim gideri / gün','dailyCost'],
    ['Elektrik tüketim gideri / sezon','seasonCost'],['İlk sezon genel toplamı','firstSeason']
  ].filter(([,k])=>(hasWater || k!=='water') && (!noGrid || !['dailyCost','seasonCost','firstSeason'].includes(k)) && !(partialTotal && k==='firstSeason') && !(!hasWater && k==='electric'));
  const number = n=>n.toLocaleString('tr-TR',{maximumFractionDigits:6});
  const okunur = n=>n.toLocaleString('tr-TR',{maximumFractionDigits:n>=100?0:n>=10?1:2});
  const energy = c=>okunur(c.gridKwh)+' kWh/gün · '+okunur(c.gridKwh*c.days)+' kWh/sezon · '+c.days+' gün';
  const amount = (c,k)=>tutarTl(c[k]);
  const firma = typeof isFirmaModu==='function' && isFirmaModu();
  // Müşteri görünümünde iç maliyet (işçilik ayrıntısı, genel gider, kâr, alış/iskonto/pay ve kaynaklar) gösterilmez.
  const viewRows = section=>firma ? cost.rows.map((r,i)=>Object.assign({rowIndex:i},r)) : musteriSatirlari(cost.rows, section);
  const detail = section=>viewRows(section).map(r=>{
    const i = r.rowIndex;
    if(r.section!==section) return '';
    const price = n=>n==null?(r.ayriTeklif?'Ayrıca teklif alınız':(r.awaiting?'Fiyat bekleniyor':'Teklif gerekli')):ledgerTl(n);
    return '<tr><th scope="row">'+esc(r.name)+(!firma?guzergahNotu(r):'')+(firma&&r.spec?'<small class="row-spec">'+esc(r.spec)+'</small>':'')+(firma&&r.source?'<small><a href="'+esc(r.sourceUrl)+'" target="_blank" rel="noopener">'+esc(r.source)+'</a></small>':'')+(firma&&(r.priceSource||r.priceDate)?'<small class="price-meta">Liste/kaynak: <b>'+esc(r.priceSource||'belirtilmedi')+'</b> · Tarih: <b>'+esc(fmtPriceDate(r.priceDate))+'</b>'+(r.priceBase==='USD'?(/USD/.test(r.priceSource||'')?'':' · USD bazlı')+', güncel kurla TL gösterilir':'')+'</small>':'')+'</th><td>'+number(r.quantity)+'</td><td>'+esc(r.unit)+'</td><td>'+price(r.unitPrice)+'</td><td>'+(r.total==null||firma?price(r.total):tutarTl(r.total))+'</td></tr>';
  }).join('');
  const table = section=>'<details class="cost-lines"><summary>'+ (section==='electric'?'Elektrik altyapısı':'Sulama sistemi')+' kalemleri</summary><div class="cost-scroll"><table><thead><tr><th>Kalem</th><th>Miktar</th><th>Birim</th><th>Birim fiyat</th><th>Satır toplamı</th></tr></thead><tbody>'+detail(section)+'</tbody></table></div></details>';
  const hdr = cost.quoteHeader || {title:'Bircan Elektrik · KDV hariç ön tahmin', sub:''};
  const bd = cost.breakdown || {};
  const ls = cost.laborSettings || {};
  const laborLine = sec=>bd[sec] && bd[sec].laborCost>0 ? '<li>'+(sec==='electric'?'Elektrik':'Sulama')+': malzeme '+ledgerTl(bd[sec].materials)+' · işçilik maliyeti '+ledgerTl(bd[sec].laborCost)+' · genel gider '+ledgerTl(bd[sec].overhead)+' · kâr '+ledgerTl(bd[sec].profit)+'</li>' : '';
  const laborBox = '<div class="assist-note"><div class="assist-note-title">Malzeme ve işçilik ayrımı</div><ul>'+laborLine('electric')+laborLine('water')+'</ul><p>Ekip (usta + yardımcı) saat maliyeti '+ledgerTl(ls.crewRateTl||0)+', genel gider %'+ls.overheadPct+', kâr %'+ls.profitPct+' ('+(ls.profitMode==='margin'?'satış fiyatı içinde marj':'maliyet üstü')+'). İşçilik malzeme fiyatından türetilmez. <strong>'+esc(cost.exclusions||'')+'</strong></p>'+
    (cost.laborWarnings&&cost.laborWarnings.length?'<p class="box err">'+cost.laborWarnings.map(esc).join(' ')+'</p>':'')+
    ((cost.laborReferences||[]).length?'<p><small>Geçmiş işçilik kayıtları (yalnız bilgi, orana çevrilmez): '+cost.laborReferences.map(x=>esc(x.name)+' '+ledgerTl(x.tl)+' ('+esc(x.date)+')').join(' · ')+'</small></p>':'')+'</div>';
  if(typeof window!=='undefined' && !cost.__frozen) window._ledgerLast = {cost, label};
  const hariciHtml = firma ? renderHariciFiyatHtml(cost) : '';
  if(firma && typeof document!=='undefined' && !cost.__frozen){ const hk=document.getElementById('hariciFiyatKutusu'); if(hk) hk.innerHTML=hariciHtml; }
  const saveBtn = cost.__frozen ? '' : '<button type="button" class="tool-btn" data-save-quote>Teklifi kaydet</button><span class="save-note" aria-live="polite"></span>';
  const scenarioControl = comparison.length>1 ? '<label>Senaryo<select data-cost-picker>'+comparison.map(x=>'<option value="'+esc(x.type)+'" '+(x.cost===cost?'selected':'')+'>'+esc(x.label)+'</option>').join('')+'</select></label>' : '<span class="cost-scenario-name">'+esc(label)+'</span>';
  const comparisonPanel = comparison.length>1 ? '<details class="cost-compare"><summary>Senaryo maliyetlerini karşılaştır</summary><div class="cost-scroll"><table><thead><tr><th>Kalem</th>'+comparison.map(x=>'<th><button type="button" data-cost-scenario="'+esc(x.type)+'">'+esc(x.label)+'</button><br>'+esc(x.status)+(x.cost.unpricedCore?.length?' (kısmi)':'')+'</th>').join('')+'</tr></thead><tbody>'+
    metrics.map(([title,key])=>'<tr><th>'+title+'</th>'+comparison.map(x=>'<td>'+(x.cost.available?amount(x.cost,key):'Hesaplanamadı')+'</td>').join('')+'</tr>').join('')+
    '<tr><th>Şebeke tüketimi</th>'+comparison.map(x=>'<td>'+(x.cost.available?energy(x.cost):'—')+'</td>').join('')+'</tr></tbody></table></div></details>' : '';
  return '<section class="inv-block cost-ledger"><div class="quote-head"><strong>'+esc(hdr.title)+'</strong><small>'+esc(hdr.sub)+'</small>'+saveBtn+'</div><header class="cost-header"><h3>Kurulum bedeli ve tüketim</h3>'+scenarioControl+'</header>'+
    ((cost.ayriTeklifKalemleri||[]).length?'<p><strong>Toplama dahil değildir.</strong> Kuyu içi H07RN8-F su altı kablosu için fiyat verilmez; bu kablo için ayrıca teklif alınız.</p>':'')+
    (cost.unpricedCore.length?'<p><strong>Kısmi toplam.</strong> Fiyatı bekleyen kalemler toplama dahil edilmedi: '+cost.unpricedCore.map(esc).join(', ')+'.</p>':'')+
    (firma&&(cost.assumedItems||[]).length?'<p><small>Kabul fiyatıyla girilen (kaynaksız) kalem: '+cost.assumedItems.map(esc).join(', ')+'. Teyit edin.</small></p>':'')+
    (firma&&(cost.priceWarnings||[]).length?'<details class="box warn price-freshness"><summary>Fiyat güncelliği: '+cost.priceWarnings.length+' kaynak eskimiş olabilir</summary><ul>'+cost.priceWarnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul></details>':'')+
    (firma&&cost.cableListSetting?'<p class="cable-list-note"><small>Kablo: Hes-Hasçelik LİSTE FİYATI '+esc(cost.cableListSetting.column)+' sütunu teklife satış fiyatı olarak girer (KDV hariç, kâr eklenmez); alışınız liste × (1 − %'+esc(String(cost.cableListSetting.discountPct).replace('.',','))+'). Kendi alış kayıtlarınıza (EVM, bayi listesi) %'+esc(String(getMaterialMarkupPct()))+' malzeme payı eklenir. Panel, sürücü ve pompa USD bazlı, '+esc(String(cost.usdTry).replace('.',','))+' TL/USD kurla TL gösterilir.</small></p>':'')+
    '<div class="cost-metrics">'+metrics.map(([title,key])=>'<div class="inv-row metric-'+key+'"><span>'+title+'</span><strong>'+(firma?'':'≈ ')+amount(cost,key)+'</strong></div>').join('')+'</div>'+
    comparisonPanel+
    // Enerji: pompanın ihtiyacı, GES'ten karşılanan ve şebekeden alınan ayrı; yalnız güneşte tarife gösterilmez.
    '<ul class="cost-energy">'+
      (cost.enerjiDayanak?'<li>Enerji hesabı: '+esc(cost.enerjiDayanak)+'</li>':'')+
      '<li>Pompanın günlük enerji hedefi: '+(noGrid&&S.gunesHedef!=='saat'?'yok, pompa güneş oldukça çalışır':(cost.demandKwh!=null?okunur(cost.demandKwh)+' kWh/gün':'—'))+'</li>'+
      (cost.solarKwh>0||S.sistemTercih!=='sebeke'?'<li>GES\'ten karşılanabilen: '+okunur(cost.solarKwh)+' kWh/gün</li>':'')+
      (noGrid?'<li>Şebekeden alınan: yok (şebeke bağlantısı yok, elektrik faturası çıkmaz)</li>':'<li>Şebekeden alınan: '+energy(cost)+' · birim bedel '+okunur(cost.tariff)+' TL/kWh</li>')+
      (cost.unmetKwh>0.01?'<li>Karşılanamayan: '+okunur(cost.unmetKwh)+' kWh/gün</li>':'')+
    '</ul>'+
    (firma ? '<details class="box warn harici-fiyat">'+hariciHtml.replace(/^<b>(.*?)<\/b>/,'<summary>$1</summary>')+'</details>' : '')+
    (firma ? laborBox : (cost.exclusions?'<p class="cost-exclusions"><strong>'+esc(cost.exclusions)+'</strong></p>':''))+table('electric')+(hasWater?table('water'):'')+'<details class="cost-notes"><summary>Fiyat ve enerji varsayımları</summary><p>Enerji tahmini hesaplanan giriş gücü ve çalışma süresine dayanır. GES üretiminde il ortalaması ve %85 performans kabul edilir.'+
    (S.sistemTercih==='hibrit'?' Hibritte eşzamanlı güneş kullanım payı en fazla %'+number(S.solarShare??58.5)+'.':'')+'</p>'+
    '<p>'+(firma?cost.totalNote:(cost.customerNote||''))+' Opsiyonlar hariçtir. '+(firma?'Kaynağı satırda belirtilmeyen TL malzeme fiyatları '+YATIRIM_REFERANS_2026.updatedAt+' tarihlidir. ':'')+(noGrid?'':'<a href="https://gesatlasi.com.tr/veri/elektrik-tarifeleri/tarimsal-faaliyetler">Tarife dayanağı</a>')+(firma?(noGrid?'':' · ')+'<a href="https://www.gezegensolar.com/monokristal-half-cut-gunes-panelleri">Panel fiyat kaynağı</a>':'')+'</p></details>'+
    '</section>';
}

function renderSonuc(engineResult){
  const yasalUyariText = 'Bu rapor kesin bir mühendislik projesi değil, bir ön keşif ve fikir verme uygulamasıdır. Sahada detaylı keşif ve ölçüm yapılmadan (özellikle sondaj debi teyidi olmadan) hukuki bir bağlayıcılığı yoktur.';
  const adSoyad = document.getElementById('adSoyad').value || '';
  const tarih = new Date().toLocaleDateString('tr-TR');
  const isSolar = S.sistemTercih !== 'sebeke';
  const model = buildSalesModel(engineResult);
  const onerilen = model.recommended;
  const validation = model.validation;
  const ikon = {krit:'✗', warn:'⚠ ', info:'ℹ', ok:'✓'};
  const recBom = model.recommendedBom;
  const _explicitSel = model.scenarios.find(s=>s.tipi===S.selectedScenarioType) || null;
  const selectedScenario = _explicitSel || onerilen;  // Varsayılan: önerilen senaryo
  const _isExplicitSelection = !!_explicitSel;
  const selectedBom = selectedScenario && model.bomByScenario ? model.bomByScenario[selectedScenario.tipi] : null;
  const investment = (typeof buildInvestmentModel === 'function')
    ? buildInvestmentModel(selectedBom, selectedScenario)
    : null;
  const investmentBadge = investment && investment.confidence ? investment.confidence.badge : 'Ön keşif seviyesi';
  const investmentLevel = investment && investment.confidence ? investment.confidence.level : 'low';
  const investmentRange = investment && investment.available ? investment.rangeText : 'Keşif sonrası netleşir';
  const investmentCenter = investment && investment.available ? investment.centerText : model.cost.salesText;
  const investmentTotal = investment && investment.available ? investment.totalInvestmentText : 'Keşif sonrası netleşir';
  const investmentMaterialCenter = investment && investment.available ? investment.materialCenterText : model.cost.salesText;
  const investmentMaterialRange = investment && investment.available ? investment.materialRangeText : investmentRange;
  const investmentCoverage = investment && investment.available ? (investment.matchedText + ' · ' + investment.coverageText) : model.cost.relativeComment;
  const investmentProfileText = investment && investment.available && investment.profile
    ? (investment.profile.label + ' · ' + investment.profile.badge)
    : 'Tahmini maliyet bandı';
  const investmentBrandText = investment && investment.available && investment.profile
    ? investment.profile.brandText
    : model.cost.secondaryText;
  const solarSizingLabel = selectedScenario && selectedScenario.solarSizingLabel ? reportText(selectedScenario.solarSizingLabel) : '';
  const solarSizingText = selectedScenario && selectedScenario.solarSizingText ? selectedScenario.solarSizingText : '';
  const solarSizingFactorText = selectedScenario && selectedScenario.solarSizingFactor
    ? String(selectedScenario.solarSizingFactor)
    : ((S.sistemTercih === 'solar' || S.sistemTercih === 'gunes') ? '2.2' : '1.7');
  const shareScenario = selectedScenario || onerilen;
  const shareBom = selectedBom || recBom;
  const activeKolonSema = (selectedBom && selectedBom.kolonSema) || (recBom && recBom.kolonSema) || null;
  const bomBtnClass = S.bomAccordionOpen ? 'acc-btn open' : 'acc-btn';
  const bomContentClass = S.bomAccordionOpen ? 'acc-content open' : 'acc-content';
  const reportToolsHtml = `
    <div class="bom-tools print-hide" style="margin:0 0 14px 0">
      <button class="tool-btn pri" type="button" onclick="window.print()">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
        Raporu yazdır / PDF al
      </button>
      <div class="tool-btn" style="cursor:default">
        Girdiler, hesap sonuçları ve malzeme listesi birlikte yazdırılır.
      </div>
    </div>`;
  const inputSummaryHtml = buildReportInputSummary();
  const outputSummaryHtml = buildReportOutputSummary(model, onerilen, selectedScenario, selectedBom);

  function renderBomGroups(groups){
    const tagHtml = item => {
      const map = {
        exact:{cls:'exact',label:'kesin'},
        approx:{cls:'approx',label:'yaklaşık'},
        optional:{cls:'opt',label:'opsiyon'},
        survey:{cls:'survey',label:'keşifle netleşir'}
      };
      const meta = map[item.tag || 'exact'] || map.exact;
      return `<span class="bom-tag ${meta.cls}">${meta.label}</span>`;
    };
    return groups.map(group=>`
      <div class="bom-cat-title">${group.title}</div>
      <div style="overflow-x:auto">
        <table class="cmp-tbl">
          <thead><tr><th>Malzeme</th><th>Miktar</th><th>Açıklama</th></tr></thead>
          <tbody>
            ${group.items.map(item=>`
              <tr>
                <td>${item.material}${tagHtml(item)}</td>
                <td style="white-space:nowrap">${item.quantity}</td>
                <td>${reportText(item.note)}${(item.approx || item.survey)?`<div class="bom-note">${item.approxHint || (item.survey ? 'Keşif ve yerleşim planı ile netleşir.' : 'Ön kabul ile hesaplandı, detay proje ile netleşir.')}</div>`:''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `).join('');
  }
  function renderBomScenario(bom, title){
    const traffic = getTrafficLight(bom.scenario);
    return `
      <div class="bom-scenario">
        <div class="bom-scenario-title">${title}</div>
        <div class="bom-scenario-sub">${traffic.icon} ${traffic.status} · ${bom.summary.pumpText} · ${reportPipeLength(bom.summary.totalPipe)} toplam boru</div>
        ${renderBomGroups(bom.groups)}
        ${bom.warnings.length ? `<div class="assist-note" style="margin-top:10px"><div class="assist-note-title">Akıllı uyarılar</div><div class="assist-note-body">${bom.warnings.join(' ')}</div></div>` : ''}
        ${bom.assumptions.length ? `<div class="bom-caption">${investmentMaterialCenter} malzeme maliyeti · ${investmentTotal} yaklaşık tahmini toplam yatırım bedeli · ${investmentCoverage}</div>` : ''}
      </div>`;
  }

  function renderSchemaNode(node, tone){
    if(!node) return '';
    return `
      <div class="schema-node ${tone||''}">
        <div class="schema-node-label">${escapeReportHtml(node.label || '')}</div>
        ${node.meta ? `<div class="schema-node-meta">${escapeReportHtml(node.meta)}</div>` : ''}
      </div>`;
  }

  function renderSchemaFlow(nodes, tone){
    if(!nodes || !nodes.length) return '';
    return `
      <div class="schema-flow">
        ${nodes.map((node, idx)=>`
          ${renderSchemaNode(node, tone)}
          ${idx < nodes.length-1 ? '<div class="schema-arrow">→</div>' : ''}
        `).join('')}
      </div>`;
  }

  function renderKolonSema(schema){
    if(!schema) return '<div class="bom-empty">Seçili çözüm için kolon şeması üretilemedi.</div>';

    const hasBranches = schema.energySources && schema.energySources.length > 1 && schema.mergeNode;
    const energyHtml = hasBranches
      ? `
        <div class="schema-branch-layout">
          <div class="schema-branch-row">
            ${schema.energySources.map(node=>renderSchemaNode(node,'energy')).join('')}
          </div>
          <div class="schema-merge-wrap">
            <div class="schema-merge-line"></div>
            <div class="schema-merge-hint">Ortak enerji toplama noktası</div>
            ${renderSchemaNode(schema.mergeNode,'merge')}
          </div>
          ${renderSchemaFlow(schema.energyFlow,'energy')}
        </div>`
      : renderSchemaFlow((schema.energySources || []).concat(schema.mergeNode ? [schema.mergeNode] : [], schema.energyFlow || []), 'energy');

    return `
      <div class="schema-block">
        <div class="schema-top">
          <div>
            <div class="block-title">Kolon Şeması</div>
            <div class="block-sub">Seçili çözüm için okunabilir tek hat özeti. Ön keşif seviyesinde şematik akıştır.</div>
          </div>
          <div class="schema-badge">${escapeReportHtml(schema.modeLabel || 'Tek hat şeması')}</div>
        </div>

        <div class="schema-section">
          <div class="schema-section-head">Enerji Hattı</div>
          <div class="schema-section-sub">${escapeReportHtml(schema.modeNote || '')}</div>
          ${energyHtml}
        </div>

        <div class="schema-section">
          <div class="schema-section-head">Su / Hidrolik Hattı</div>
          ${renderSchemaFlow(schema.waterFlow || [], 'water')}
        </div>

        <div class="schema-ground">
          <div class="schema-section-head">${escapeReportHtml((schema.grounding && schema.grounding.title) || 'Topraklama')}</div>
          <div class="schema-section-sub">${escapeReportHtml((schema.grounding && schema.grounding.note) || '')}</div>
          <div class="schema-ground-tags">
            ${((schema.grounding && schema.grounding.tags) || []).map(tag=>`<span class="schema-ground-tag">${escapeReportHtml(tag)}</span>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function renderSchemaStepCard(node, tone, stepNo){
    if(!node) return '';
    return `
      <div class="schema-step-card ${tone || ''}">
        <div class="schema-step-no">${stepNo}</div>
        <div class="schema-step-body">
          <div class="schema-step-title">${escapeReportHtml(node.label || '')}</div>
          ${node.meta ? `<div class="schema-step-meta">${escapeReportHtml(node.meta)}</div>` : ''}
        </div>
      </div>`;
  }

  function renderSchemaStepGrid(nodes, tone, startNo){
    if(!nodes || !nodes.length) return '';
    return `
      <div class="schema-step-grid">
        ${nodes.map((node, idx)=>renderSchemaStepCard(node, tone, startNo + idx)).join('')}
      </div>`;
  }

  function renderKolonSema(schema){
    if(!schema) return '<div class="bom-empty">Seçilen sistem için kolon şeması oluşturulamadı.</div>';

    const energySources = schema.energySources || [];
    const energyFlow = schema.energyFlow || [];
    const waterFlow = schema.waterFlow || [];
    let energyStepNo = 1;

    const energySourcesHtml = energySources.length
      ? `
        <div class="schema-mini-head">Kaynaklar</div>
        <div class="schema-source-grid">
          ${energySources.map(node=>renderSchemaStepCard(node, 'energy', energyStepNo++)).join('')}
        </div>`
      : '';

    const mergeHtml = schema.mergeNode
      ? `
        <div class="schema-mini-head">Birleşim ve ana koruma</div>
        <div class="schema-single-wrap">
          ${renderSchemaStepCard(schema.mergeNode, 'merge', energyStepNo++)}
        </div>`
      : '';

    const energyFlowHtml = energyFlow.length
      ? `
        <div class="schema-mini-head">Pompa besleme hattı</div>
        ${renderSchemaStepGrid(energyFlow, 'energy', energyStepNo)}`
      : '<div class="bom-empty">Enerji akışı oluşturulamadı.</div>';

    return `
      <div class="schema-block">
        <div class="schema-top">
          <div>
            <div class="block-title">Kolon şeması</div>
            <div class="block-sub">Enerji kaynağından pompaya ve kuyudan sulama noktasına kadar sistem bağlantıları.</div>
            <div class="schema-read-note">Kartları numara sırasıyla okuyun.</div>
          </div>
          <div class="schema-badge">${escapeReportHtml(schema.modeLabel || 'Tek hat şeması')}</div>
        </div>

        <div class="schema-section">
          <div class="schema-section-head">Enerji hattı</div>
          <div class="schema-section-sub">${escapeReportHtml(schema.modeNote || '')}</div>
          ${energySourcesHtml}
          ${mergeHtml}
          ${energyFlowHtml}
        </div>

        <div class="schema-section">
          <div class="schema-section-head">Su hattı</div>
          <div class="schema-section-sub">Suyun kuyudan sulama noktasına izlediği yol.</div>
          ${renderSchemaStepGrid(waterFlow, 'water', 1)}
        </div>

        <div class="schema-ground">
          <div class="schema-section-head">${escapeReportHtml((schema.grounding && schema.grounding.title) || 'Topraklama')}</div>
          <div class="schema-section-sub">${escapeReportHtml((schema.grounding && schema.grounding.note) || '')}</div>
          <div class="schema-ground-tags">
            ${((schema.grounding && schema.grounding.tags) || []).map(tag=>`<span class="schema-ground-tag">${escapeReportHtml(tag)}</span>`).join('')}
          </div>
        </div>
      </div>`;
  }

  const heroHtml = `
    <div class="hero-block">
      <div class="hero-badge">${getTrafficLight(onerilen).cls==='red'?'Uygun sistem doğrulanamadı':'Ön keşif önerisi'}</div>

      <div class="hero-title">${reportText(getScenarioDisplayName(onerilen))}</div>
      <div class="hero-why"><b>${model.headline}</b></div>
      <div class="hero-benefit">${model.whyLead} ${model.shortComment}</div>
      <div class="hero-grid">
        ${model.stats.map(item=>`
          <div class="hero-stat">
            <div class="hero-stat-label">${item.label}</div>
            <div class="hero-stat-value">${item.label === 'Toplam boru' && recBom ? reportPipeLength(recBom.summary.totalPipe) : reportText(item.value)}</div>
            <div class="hero-stat-note">${reportText(item.note)}</div>
          </div>
        `).join('')}
      </div>
    </div>`;

  // ── AKILLI KARAR / OVERRIDE PANELİ ───────────────────────────────
  const overrideData = (selectedBom && selectedBom.override && selectedBom.override.applied)
    ? selectedBom.override
    : (recBom && recBom.override && recBom.override.applied ? recBom.override : null);
  const overrideHtml = overrideData ? (function(){
    const changeIcon = {
      cikarildi:'✗',
      eklendi:'+',
      korundu:'●',
      dusuruldu:'▼',
      arttirildi:'▲',
      artis:'▲'
    };
    const changeCls = {
      cikarildi:'rm',
      eklendi:'add',
      korundu:'keep',
      dusuruldu:'down',
      arttirildi:'up',
      artis:'up'
    };
    return `
    <div class="override-block" role="region" aria-label="Akıllı sistem uyarısı">
      <div class="override-head">
        <div class="override-icon-wrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        </div>
        <div class="override-head-text">
          <div class="override-badge">Akıllı Karar Motoru · Kural ${overrideData.kuralNo}</div>
          <div class="override-title">Sistem Otomatik Revize Edildi</div>
          <div class="override-sub">Girdiğin yöntem ile bitki/arazi uyuşmadığı için mühendislik standartları devreye girdi.</div>
        </div>
      </div>

      <div class="override-flow">
        <div class="override-flow-item was">
          <div class="override-flow-label">Senin seçimin</div>
          <div class="override-flow-value">${overrideData.originalMethod}</div>
        </div>
        <div class="override-flow-arrow">→</div>
        <div class="override-flow-item now">
          <div class="override-flow-label">Uygulanan standart</div>
          <div class="override-flow-value">${overrideData.newStandard}</div>
        </div>
      </div>

      <div class="override-reason">
        <b>Neden:</b> ${overrideData.reason}
      </div>

      <div class="override-changes-title">Sistemde yapılan değişiklikler</div>
      <div class="override-changes">
        ${overrideData.equipmentChanges.map(c=>`
          <div class="override-change ${changeCls[c.tip]||'keep'}">
            <span class="ov-ico">${changeIcon[c.tip]||'•'}</span>
            <span class="ov-txt">${c.metin}</span>
          </div>
        `).join('')}
      </div>

      <div class="override-pressure">
        <span class="override-pressure-label">Yeni çalışma basıncı:</span>
        <span class="override-pressure-value">${overrideData.pressureBar}</span>
      </div>

      <div class="override-note">${overrideData.uyariMetni}</div>
    </div>`;
  })() : '';
  const validationHtml = validation ? `
    <div class="validation-panel is-${validation.level}">
      <div class="validation-head">
        <div>
          <div class="validation-title">${validation.title}</div>
          <div class="validation-sub">${validation.summary}</div>
        </div>
        <span class="validation-badge ${validation.level==='ready' ? 'ready' : validation.level==='blocked' ? 'blocked' : 'provisional'}">${validation.badgeLabel}</span>
      </div>
      <div class="validation-list">
        ${validation.blockers.map(msg=>`<div class="validation-item bad"><strong>Kritik:</strong> ${msg}</div>`).join('')}
        ${validation.warnings.slice(0,5).map(msg=>`<div class="validation-item warn"><strong>Uyarı:</strong> ${msg}</div>`).join('')}
        ${!validation.blockers.length && !validation.warnings.length ? '<div class="validation-item ok"><strong>Kontrol:</strong> Çakışan veri tespit edilmedi.</div>' : ''}
      </div>
      <div class="validation-sub" style="margin-top:10px">Veri önceliği: üretim kartı > hassas ayar > varsayımlar</div>
    </div>` : '';

  const bomSummaryHtml = `
    <div id="bomAnchor" class="bom-block">
      <div class="block-title">Detaylı malzeme listesi</div>
      <div class="block-sub">${selectedBom ? selectedBom.summary.statusText : 'Önerilen sistem için malzeme listesi aşağıda. Farklı bir kart seçin.'} Kalem bazlı fiyatlar yatırım özetinde gösterilir.</div>
      ${selectedBom ? `
        <div class="bom-summary-grid">
          <div class="bom-summary-item">
            <div class="bom-summary-label">Aktif çözüm</div>
            <div class="bom-summary-value">${reportText(getScenarioDisplayName(selectedScenario))}</div>
            <div class="bom-summary-note">${reportText(getWellLayoutText(selectedScenario))} · ${getOperationText(selectedScenario)}</div>
          </div>
          <div class="bom-summary-item">
            <div class="bom-summary-label">Toplam pompa</div>
            <div class="bom-summary-value">${selectedBom.summary.pumpText}</div>
            <div class="bom-summary-note">Pompa, koruma ve kuyu ekipmanları dahil.</div>
          </div>
          <div class="bom-summary-item">
            <div class="bom-summary-label">Toplam boru</div>
            <div class="bom-summary-value">${reportPipeLength(selectedBom.summary.totalPipe)}</div>
            <div class="bom-summary-note">Bu senaryonun ana hattı ve sulama hatlarının toplamıdır. En uzak nokta mesafesi ayrı bir girdidir.</div>
          </div>
        </div>
        <div class="bom-equip-list">
          ${selectedBom.summary.mainEquipment.map(item=>`<span class="bom-chip">${item}</span>`).join('')}
        </div>
      ` : '<div class="bom-empty">Malzeme listesini görmek için bir senaryo seçin.</div>'}
      <div class="bom-caption">${investmentMaterialCenter} malzeme maliyeti · ${investmentTotal} yaklaşık tahmini toplam yatırım bedeli · ${investmentCoverage}</div>
    </div>`;

  const whyHtml = `
    <div class="why-block">
      <div class="block-title">Bu sistem neden uygun</div>
      <div class="block-sub">${farmerWhy(onerilen)}</div>
      <div class="why-grid">
        ${model.whyCards.map(item=>`
          <div class="why-card">
            <div class="why-card-title">${item.title}</div>
            <div class="why-card-body">${item.body}</div>
          </div>
        `).join('')}
      </div>
    </div>`;

  const tlHtml = `
    <div class="tl-block ${model.tl.cls}">
      <div class="tl-icon">${model.tl.icon}</div>
      <div class="tl-content">
        <div class="tl-status">${model.tl.status}</div>
        <div class="tl-desc">${model.tl.desc}${model.tl.status==='Uygun'?' Bu sistem uygundur.':model.tl.status==='Sınırda'?' Bu sistem sınırdadır.':model.tl.status==='Önerilmez'?' Bu haliyle önerilmez.':''}</div>
      </div>
    </div>`;

  // Anchor-bilinçli uyarı render yardımcısı
  // Belirli bir anchor'a ait uyarıları inline panel olarak render eder.
  const usedAnchors = new Set();
  function renderAnchoredAlerts(anchor, opts){
    const list = (model.alertsByAnchor && model.alertsByAnchor[anchor]) || [];
    const filtered = opts && opts.filterTip ? list.filter(u=>u.tip===opts.filterTip) : list;
    if(!filtered.length) return '';
    filtered.forEach(u=>{ usedAnchors.add(u); });
    const headline = opts && opts.headline;
    return `
      <div class="anchor-alerts ${opts && opts.compact ? 'compact' : ''}">
        ${headline ? `<div class="anchor-alerts-head">${headline}</div>` : ''}
        ${filtered.map(u=>`
          <div class="anchor-alert ${u.tip}">
            <span class="aa-ico">${ikon[u.tip]||'•'}</span>
            <span class="aa-txt">${reportText(u.mesaj)}</span>
          </div>
        `).join('')}
      </div>`;
  }

  // ── KRİTİK UYARILAR — hero'dan hemen sonra, ana akışta (accordion dışında) ──
  // Çiftçi zon/kuyu/debi/basınç'a dair KRİTİK (krit) uyarıları yukarıda görmeli.
  // warn/info uyarıları detay accordion içinde ilgili bölüm altına gider.
  const criticalAlerts = (model.alertsAll || []).filter(u=>u.tip==='krit');
  criticalAlerts.forEach(u=>usedAnchors.add(u));
  const criticalHtml = criticalAlerts.length ? `
    <div class="critical-alerts">
      <div class="critical-alerts-head">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        <span>Acil dikkat edilmesi gerekenler</span>
      </div>
      ${criticalAlerts.map(u=>{
        const loc = {well:'Kuyu', flow:'Debi', zone:'Zon', pressure:'Basınç', layout:'Yerleşim', pipe:'Boru', water:'Su', energy:'Enerji'}[u.anchor||''] || 'Genel';
        return `
          <div class="critical-alert">
            <span class="ca-badge">${loc}</span>
            <span class="ca-txt">${reportText(u.mesaj)}</span>
          </div>
        `;
      }).join('')}
    </div>` : '';

  // Detay accordion içine yerleştirilecek ANCHOR uyarıları (warn + info)
  const wellAlertsHtml     = renderAnchoredAlerts('well',     {headline:'Kuyu ile ilgili notlar', compact:true});
  const flowAlertsHtml     = renderAnchoredAlerts('flow',     {headline:'Su verme / debi notları', compact:true});
  const zoneAlertsHtml     = renderAnchoredAlerts('zone',     {headline:'Zon / hat planı notları', compact:true});
  const pressureAlertsHtml = renderAnchoredAlerts('pressure', {headline:'Basınç notları', compact:true});
  const pipeAlertsHtml     = renderAnchoredAlerts('pipe',     {headline:'Boru metrajı notları', compact:true});
  const waterAlertsHtml    = renderAnchoredAlerts('water',    {headline:'Günlük su / süre notları', compact:true});
  const energyAlertsHtml   = renderAnchoredAlerts('energy',   {headline:'Enerji / solar notları', compact:true});
  // Layout (agronomik) ana akışta kalsın — kullanıcı "1m sıra arası" gibi girdiyi hemen görmeli
  const layoutAlertsHtml   = renderAnchoredAlerts('layout',   {headline:'Yerleşim ve agronomik kontrol'});

  // Geri kalan (anchor'suz veya 'general') uyarılar → en sondaki toplu panel
  const remainingAlerts = (model.alertsAll || []).filter(u=>!usedAnchors.has(u));
  const uyariHtml = remainingAlerts.length ? `
    <div class="assist-note">
      <div class="assist-note-title">Genel kurulum notları</div>
      <div class="assist-note-body">Aşağıdaki notlar sistemi daha güvenli ve daha uzun ömürlü kurmanıza yardım eder.</div>
    </div>
    <div class="warn-list">
      ${remainingAlerts.map(u=>`<div class="warn-item ${u.tip}"><span class="wi-ico">${ikon[u.tip]||'–'}</span><span>${reportText(u.mesaj)}</span></div>`).join('')}
    </div>` : '';

  const optionEntryMap = new Map();
  function addOptionEntry(scenario, role){
    if(!scenario) return;
    const id = scenario.tipi;
    if(!optionEntryMap.has(id)) optionEntryMap.set(id,{scenario, id, roles:[], badges:[]});
    const entry = optionEntryMap.get(id);
    if(entry.roles.indexOf(role)===-1) entry.roles.push(role);
    let badge = {cls:'rec', text:'Önerilen'};
    if(role==='eco') badge = {cls:scenario===onerilen ? 'same' : 'eco', text:scenario===onerilen ? 'İlk yatırım avantajı da burada' : 'Düşük ilk yatırım'};
    if(role==='safe') badge = {cls:scenario===onerilen ? 'same' : 'safe', text:scenario===onerilen ? 'Güven avantajı da burada' : 'Daha güvenli'};
    if(!entry.badges.some(item=>item.text===badge.text)) entry.badges.push(badge);
  }
  addOptionEntry(onerilen,'rec');
  addOptionEntry(model.economic,'eco');
  addOptionEntry(model.safer,'safe');
  const optionEntries = Array.from(optionEntryMap.values());
  const optsHtml = `
    <div class="opts-wrap">
      <div class="opts-head">Alternatif çözümler</div>
      <div class="opts-sub">Önce bir çözüm seçin. Detaylı malzeme listesi sadece seçilen kart için gösterilir.</div>
      <div class="opts-grid">
        ${optionEntries.map(entry=>{
          const s = entry.scenario;
          const t = getTrafficLight(s);
          const bom = model.bomByScenario ? model.bomByScenario[s.tipi] : null;
          const isActive = S.selectedScenarioType===s.tipi || S.selectedScenarioId===entry.id
            || (!_isExplicitSelection && s===onerilen);  // Secim yoksa onerilen aktif
          const isRecommended = entry.roles.indexOf('rec')!==-1;
          const commentRole = isRecommended ? 'rec' : entry.roles.indexOf('eco')!==-1 ? 'eco' : 'safe';
          return `
            <button type="button" class="opt-card ${isRecommended?'is-rec':''} ${isActive?'is-active':''}" onclick="selectScenarioBom('${entry.id}','${s.tipi}')">
              ${entry.badges.slice(0,1).map(badge=>`<span class="opt-badge ${badge.cls}">${badge.text}</span>`).join('')}
              <div class="opt-title">${reportText(getScenarioDisplayName(s))}</div>
              <div class="opt-row"><span class="orl">Pompa</span><span class="orv">${s.secPompGuc} kW/pompa</span></div>
              <div class="opt-row"><span class="orl">Kuyu düzeni</span><span class="orv">${reportText(getWellLayoutText(s))}</span></div>
              <div class="opt-row"><span class="orl">Çalışma</span><span class="orv">${getOperationText(s)}</span></div>
              <div class="opt-row"><span class="orl">Ana hat metrajı</span><span class="orv">${bom ? bom.summary.mainPipe : 0} m</span></div>
              <div class="opt-mini">
                ${bom ? `<span class="opt-chip">${bom.summary.pumpText}</span>` : ''}
                ${bom ? `<span class="opt-chip">${reportPipeLength(bom.summary.totalPipe)} boru</span>` : ''}
                ${bom && bom.summary.approxCount ? '<span class="opt-chip">Ön kabul var</span>' : ''}
              </div>
              <div class="opt-status ${t.cls}">${t.icon} ${t.status}</div>
              <div class="opt-comment">${salesOptionComment(s, commentRole, model)}</div>
              <div class="opt-action">${isActive ? 'Bu çözüme ait malzeme listesi aşağıda açık.' : 'Bu çözümü seç ve malzeme listesini gör'}</div>
            </button>`;
        }).join('')}
      </div>
    </div>`;

  const bomDetayHtml = selectedBom ? `
    <div class="bom-tools print-hide">
      <button class="tool-btn pri" type="button" onclick="window.print()">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
        Yazdır / PDF al
      </button>
      <button class="tool-btn" type="button" id="waBtnBom">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/></svg>
        WhatsApp özeti gönder
      </button>
    </div>
    ${renderBomScenario(selectedBom,reportText(getScenarioDisplayName(selectedScenario))+' için malzeme listesi')}
  ` : '<div class="bom-empty">Bir çözüm seçildiğinde malzeme listesi burada gösterilir.</div>';
  const kolonSemaHtml = renderKolonSema(activeKolonSema);

  const detayIcerik = `
    <h4>Basınç Özeti</h4>
    <div class="press-table" style="margin:0 0 8px 0">
      <div class="press-row">
        <div class="press-label"><div>Sulama ekipmanı ihtiyacı<span class="press-sub">${YB[S.sulamaYontem].ad} çalışma basıncı</span></div></div>
        <div class="press-val">${onerilen.sistBasinc.toFixed(2)} bar</div>
      </div>
      <div class="press-row add">
        <div class="press-label"><div>Arazi ve boru kaybı<span class="press-sub">${onerilen.uzakKullanilan||S.uzakNokta||150} m hat${onerilen.kotBar>0?' + '+S.kotFarki+' m kot farkı':''}</span></div></div>
        <div class="press-val">+ ${(onerilen.kayip+onerilen.kotBar).toFixed(2)} bar</div>
      </div>
      <div class="press-row total">
        <div class="press-label"><div>Yüzey basınç ihtiyacı</div></div>
        <div class="press-val">${onerilen.hatBasiBar.toFixed(2)} bar</div>
      </div>
      ${onerilen.filtreKayip>0 ? `<div class="press-row add">
        <div class="press-label"><div>Filtre grubu kaybı<span class="press-sub">Kum/disk filtre yıkama farkı payı</span></div></div>
        <div class="press-val">+ ${onerilen.filtreKayip.toFixed(2)} bar</div>
      </div>` : ''}
      <div class="press-row total">
        <div class="press-label"><div>${onerilen.depolu?'Kuyu ağzı basıncı (depoya basarken)':'Kuyu ağzı manometresi (su akarken)'}<span class="press-sub">Sahada kuyu başındaki manometrede okunacak değer${onerilen.depolu?'':'; filtre öncesi'}</span></div></div>
        <div class="press-val">${onerilen.kuyuAgziBar.toFixed(2)} bar</div>
      </div>
      <div class="press-row add">
        <div class="press-label"><div>Kuyu içi kaldırma<span class="press-sub">Dinamik su seviyesi ${onerilen.dinamikSeviye} m + kolon borusu Ø${onerilen.kolon.od} sürtünmesi ${onerilen.kolon.lossM} m (pompa askısı ${onerilen.pompaDer} m)</span></div></div>
        <div class="press-val">+ ${round1(onerilen.dinamikSeviye + onerilen.kolon.lossM)} metre</div>
      </div>
      <div class="press-row total">
        <div class="press-label"><div>Pompanın toplam basma yüksekliği<span class="press-sub">Pompa seçimi bu değere göre yapılır; manometrede bu sayı görülmez</span></div></div>
        <div class="press-val">${onerilen.toplamManometrikM} metre</div>
      </div>
    </div>
    <p style="font-size:11px;color:var(--tx3)">Not: Kuyu içinde, pompa çıkışında boru içi basınç yaklaşık ${onerilen.pompaCikisBar.toFixed(1)} bar olur. Bu değer yalnız kolon borusu basınç sınıfı (PN16) seçimi içindir; yüzeydeki manometre bunu göstermez.</p>
    ${onerilen.depolu ? `<p><b>Depo → bahçe:</b> depo en düşük seviyesi tarla girişinden ${onerilen.depoKotuM} m yüksek kabul edildi. ${onerilen.booster && !onerilen.booster.motorKw ? 'Uç basıncı için '+onerilen.depoBahceIhtiyacM+' m ek basma gerekiyor; standart hidrofor sınıfını aşıyor (bkz. kapasite uyarısı).' : onerilen.booster ? 'Uç basıncı için '+onerilen.depoBahceIhtiyacM+' m ek basma gerekiyor; '+onerilen.booster.motorKw+' kW hidrofor eklendi ('+onerilen.booster.Q+' ton/saat, '+onerilen.booster.H+' metre, '+onerilen.booster.dailyKwh+' kWh/gün).' : 'Depo kotu uç basıncını karşılıyor; ikinci pompa gerekmiyor.'} Depo dolumu ${onerilen.dolumSaat.toFixed(1)} saat/gün.</p>` : ''}
    ${(()=>{
      // Sulama yöntemine göre su miktarı ve pompa boyutu nasıl değişir — bilgi kutusu
      const suTahmin = (typeof hesapSu==='function') ? hesapSu() : null;
      if(!suTahmin || !suTahmin.damla || !suTahmin.yagmurlama) return '';
      const farkYuzde = Math.round(Math.abs(suTahmin.yagmurlama - suTahmin.damla) / Math.max(1,suTahmin.damla) * 100);
      if(farkYuzde < 8) return '';
      const secilenSu = S.sulamaYontem==='damla' ? suTahmin.damla : S.sulamaYontem==='yagmurlama' ? suTahmin.yagmurlama : suTahmin.salma;
      const verimAd = (S.sulamaYontem==='damla' ? 'Damla' : S.sulamaYontem==='yagmurlama' ? 'Yağmurlama' : 'Salma') + ' %' + Math.round((VERIM[S.sulamaYontem]||0)*100) + ' verim';
      return '<div style="margin:0 0 10px;padding:8px 11px;border-radius:7px;background:#faf2e3;border:1px solid #d9c59f;font-size:13px;color:#754619;line-height:1.6">' +
        'ℹ️ <b>Yöntem seçimi pompa boyutunu etkiler:</b> Bu hesap <b>' + secilenSu + ' ton/gün</b> üzerinden yapıldı (' + verimAd + '). ' +
        'Karşılaştırma → Damla: <b>' + suTahmin.damla + ' ton/gün</b> · Yağmurlama: <b>' + suTahmin.yagmurlama + ' ton/gün</b> (fark %' + farkYuzde + '). ' +
        'Su miktarı değişince pompa kW ve solar panel sayısı da değişir.' +
        '</div>';
    })()}
    <p style="font-style:italic;color:${onerilen.basincDurum==='ok'?'var(--gr)':onerilen.basincDurum==='kritik'?'var(--re)':'var(--or)'}">${onerilen.basincYorumFarmer}</p>
    ${pressureAlertsHtml}

    <h4>Su Verme Durumu</h4>
    ${onerilen.debiDurum==='unknown'
      ? '<p><b style="color:var(--re)">Şartlı uygun:</b> Kuyu debisi girilmediği için sistem su verme yeterliliğini doğrulayamıyor. Sondaj raporu olmadan bu tasarım için kesin uygunluk söylenmez.</p>'
      : `<p><b style="color:${onerilen.debiDurum==='ok'?'var(--gr)':onerilen.debiDurum==='border'?'var(--or)':'var(--re)'}">${onerilen.debiDurum==='ok'?'Uygun':'Sınırda / dikkatli takip'}</b> – ${onerilen.debiMesaj}</p>
         ${onerilen.debiOneriler.length?`<p><b style="color:var(--gold-l)">Öneri:</b> ${onerilen.debiOneriler.join(' · ')}</p>`:''}`}
    ${flowAlertsHtml}
    ${waterAlertsHtml}

    ${(S.sistemTercih||'solar')!=='sebeke' ? `
    <h4>Enerji / Solar Ön Boyut</h4>
    <p><b>${onerilen.totKwp} kWp</b> solar ön boyut · ${solarSizingLabel || 'Ön boyut'}</p>
    <p>${onerilen.toplamP} panel (${onerilen.strings} dizi × ${onerilen.ns} seri), ${onerilen.invKW} kW sürücü. Boyut "Mevcut pompaya elektrik kurulumu" aracıyla aynı yöntemle: tepe güneşte pompa giriş gücünün en az %90'ı${(S.sistemTercih||'solar')==='hibrit' ? ' (hibritte kalan enerjiyi şebeke verir)' : ' ve günlük suyun enerjisi (' + (onerilen.gunlukEnerjiKwh||0) + ' kWh/gün)'}; verim zinciri dahil. Bu pompa için gereken en az <b>${onerilen.solarMinKwp || onerilen.totKwp} kWp</b>. ${solarSizingText}</p>
    ${(()=>{ const g = (typeof gesSuUretimi==='function') ? gesSuUretimi(onerilen) : null; if(!g) return ''; const ad=['','','','','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim'];
      return '<div class="ges-hours"><b>Güneşle günde basılabilecek su ('+escapeReportHtml(g.region)+' bölgesi, ortalama gün)</b><table class="cmp-tbl"><thead><tr><th>Ay</th><th>Pompanın çalıştığı saat</th><th>ton/gün</th></tr></thead><tbody>'+
        g.months.map(m=>'<tr><td>'+ad[m.month]+'</td><td style="text-align:center">'+m.hours+'</td><td style="text-align:center;color:'+(g.need && m.m3<g.need?'var(--re)':'var(--gr)')+'">'+m.m3.toFixed(1)+'</td></tr>').join('')+'</tbody></table>'+
        '<p style="font-size:11px;color:var(--tx3)">İhtiyaç '+g.need+' ton/gün. '+(g.enough?'Sulama aylarının (mayıs–eylül) en zayıfında bile karşılanıyor.':'<b style="color:var(--re)">'+ad[g.worst.month]+' ayında ortalama gün '+g.worst.m3.toFixed(1)+' m³ basılabiliyor; ihtiyacın altında. Panel artırımı, depo veya hibrit gerekir.</b>')+' Bulutlu günlerde daha az olur. Kaynak: '+escapeReportHtml(g.source)+'.</p></div>'; })()}
    ${energyAlertsHtml}
    ` : ''}

    <h4>Bölüm / Zon Önerisi</h4>
    <p>${model.zon.yorum} ${model.zon.tip==='tahmini'
      ? '<span style="color:var(--or);font-weight:700">(ön öneri)</span>'
      : '<span style="color:var(--gr);font-weight:700">(gelişmiş hesap)</span>'}</p>
    ${(onerilen.hidrolikMinZon>1 || onerilen.tipi==='zonlu' || onerilen.teslim==='depo')
      ? '<p><b style="color:var(--gold-l)">Not:</b> Bu senaryoda tüm hatlar aynı anda açılmaz. Zonlama veya depolu çalışma teknik olarak gereklidir.</p>'
      : ''}
    <p>${model.zon.teknik}</p>
    ${zoneAlertsHtml}

    <h4>Alternatif Çözümler Özeti</h4>
    <p>Arka planda ${model.scenarios.length} farklı kurulum denendi. Mantıklı seçenekler:</p>
    <ul style="font-size:12px;color:var(--tx2);padding-left:18px;line-height:1.7">
      ${model.visibleScenarios.map(s=>{
        const t=getTrafficLight(s);
        return `<li>${t.icon} <b style="color:${s===onerilen?'var(--gold-l)':'var(--tx)'}">${reportText(getScenarioDisplayName(s))}</b> – ${reportText(getWellLayoutText(s))} · ${getOperationText(s)} · ${t.status}</li>`;
      }).join('')}
    </ul>

    <h4>Kuyu ve Pompa Notu</h4>
    <p>Pompa dalış derinliği: <b>${onerilen.pompaDer} m</b> (dinamik su ${Math.round(model.ds)} m + 5 m daldırma, kuyu dibinin üstünde). Daldırma payı kaldırmaya eklenmez; yalnız kolon borusu boyunu uzatır.<br>
    ${onerilen.pumpPick ? 'Seçilen model: <b>'+onerilen.pumpPick.brand+' '+onerilen.pumpPick.model+'</b> ('+onerilen.pumpPick.p2+' kW'+(onerilen.pumpPick.derived?', '+(onerilen.pumpPick.derivedNote||'kademe eğrisinden türetildi'):'')+') · çalışma noktası '+onerilen.pumpPick.Qop+' ton/saat @ '+onerilen.pumpPick.Hop+' m, pompa verimi ~%'+Math.round(onerilen.pumpPick.etaP*100)+'. Diğer uyumlu: '+(onerilen.pumpCandidates.slice(1).map(c=>c.model+' ('+c.p2+' kW)').join(', ')||'yok')+'. Kaynak: '+onerilen.pumpPick.source+'.<br>' : '<b style="color:var(--re)">Katalogdaki modellerin hiçbiri bu debi/basma noktasında çalışmıyor; üretici teklifi gerekli.</b><br>'}
    Ana hat boru çapı: <b>${onerilen.boru.d_mm} mm${onerilen.boru.ic_mm?' (iç ~'+onerilen.boru.ic_mm+' mm)':''}</b> · Boru tipi: ${(S.boruTip||'hdpe').toUpperCase()}</p>
    ${wellAlertsHtml}
    ${pipeAlertsHtml}`;

  // detayIcerikFinal artık detayIcerik ile aynı — post-process replace'ler kaldırıldı
  const detayIcerikFinal = detayIcerik;

  const muhIcerik = `
    <h4>Senaryo Karşılaştırması</h4>
    <div style="overflow-x:auto">
      <table class="cmp-tbl">
        <thead><tr><th>Senaryo</th><th>Karar</th><th>Güven</th><th>Pompa</th><th>Basınç</th><th>Debi</th></tr></thead>
        <tbody>
          ${model.scenarios.map(s=>`<tr class="${s===onerilen?'is-rec':''}">
            <td>${reportText(getScenarioDisplayName(s))}${s===onerilen?' ★':''}</td>
            <td style="text-align:center">${s.kararPuani}</td>
            <td style="text-align:center">${s.guvenSkoru}</td>
            <td style="text-align:center">${s.secPompGuc} kW/pompa</td>
            <td style="text-align:center;color:${s.ventilGer?'var(--re)':'var(--gr)'}">${s.hatBasiBar.toFixed(2)}</td>
            <td style="text-align:center;color:${s.debiDurum==='ok'?'var(--gr)':s.debiDurum==='border'?'var(--or)':s.debiDurum==='bad'?'var(--re)':'var(--tx3)'}">${s.debiDurum==='ok'?'✓':s.debiDurum==='border'?'⚠ ':s.debiDurum==='bad'?'✗':'–'}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <h4>Karar Motoru</h4>
    <p>Karar puanı; teknik uygunluk, güven, işletme rahatlığı ve ekonomi dengesine göre ağırlıklı hesaplandı. Maliyet etkisi özellikle düşük tutuldu.</p>
    <h4>Hesap Prensipleri</h4>
    <p>· <b>Hat kaybı:</b> Hazen-Williams formülü (C=140, HDPE)<br>
    · <b>Pompa seçimi:</b> her modelin kendi katalog eğrisi sistem eğrisiyle kesiştirilir (eğri ortalaması alınmaz); mil gücü motor gücünü aşmamalı<br>
    · <b>Kolon borusu:</b> PE100 PN16, Hazen-Williams C=140, hız ≤ 2 m/s<br>
    · <b>Panel gücü:</b> ${onerilen.pW} W<br>
    · <b>Güneş verisi:</b> ${GP[S.ilSecim]} kWh/m²/gün (${S.ilSecim})<br>
    · <b>Solar enerji boyutlandırma:</b> en az ${onerilen.solarMinKwp || onerilen.totKwp} kWp, kurulu ${onerilen.totKwp} kWp (${solarSizingLabel || 'ön boyut'})</p>
    <h4>Risk Değerlendirmesi</h4>
    <p>Kuyular arası mesafe: <b>${S.kuyuMesafe} m</b> → ${onerilen.interferans==='kritik'?'<span style="color:var(--re)">kritik</span>':onerilen.interferans==='orta'?'<span style="color:var(--or)">sınırda</span>':'<span style="color:var(--gr)">uygun</span>'}</p>
    <p>Kuru çalışma payı: <b>${onerilen.kurumaPayi!==null?onerilen.kurumaPayi+' m':'hesaplanamadı'}</b></p>
    <h4>Yatırım Özeti ve Güven</h4>
    <p><b>${investmentBadge}</b>  ${investmentTotal}</p>
    <ul style="font-size:12px;color:var(--tx2);padding-left:18px;line-height:1.7">
      <li>${investmentCoverage}</li>
      <li>Malzeme maliyeti: ${investmentMaterialCenter} · arka plan malzeme aralığı: ${investmentMaterialRange}</li>
      <li>${investment && investment.available ? ((typeof isFirmaModu==='function' && isFirmaModu()) ? investment.totalNote : (investment.customerNote||'')) : model.cost.secondaryText}</li>
      <li><b>Marka sınıfı:</b> ${investmentBrandText}</li>
      ${investment && investment.unpricedCore && investment.unpricedCore.length ? `<li>Saha teyidi gereken kalemler: ${investment.unpricedCore.join(', ')}</li>` : ''}
    </ul>
    <p style="font-size:11px;color:var(--tx3);font-style:italic">${investment && investment.confidence ? investment.confidence.text : model.cost.relativeComment}</p>

    <h4>Kullanılan Varsayımlar</h4>
    <ul style="font-size:12px;color:var(--tx2);padding-left:18px;line-height:1.7">
      ${(model.assumptions.length?model.assumptions:['Ek varsayım yok.']).map(item=>`<li>${item}</li>`).join('')}
    </ul>`;

  const costs = model.scenarios.map(s=>({
    label:reportText(getScenarioDisplayName(s)),type:s.tipi,status:getTrafficLight(s).status,
    cost:s===selectedScenario ? investment : buildInvestmentModel(model.bomByScenario[s.tipi],s)
  }));
  const fiyatHtml = renderCostLedger(investment,reportText(getScenarioDisplayName(selectedScenario)),costs);
  // Pompa çalışma noktası (11.12.2026, burak): metre ve ton/saat; etkileşimli grafik açılır pencerede (sulama-pompa-popup.js).
  const _pn = typeof calismaNoktasiSenaryo==='function' && selectedScenario ? calismaNoktasiSenaryo(selectedScenario) : null;
  window._ppSenaryo = selectedScenario;
  const pompaBlokHtml = _pn && typeof pompaPopupDugmeHtml==='function' ? '<section class="inv-block pompa-egri"><h3>Pompa çalışma noktası</h3>'
    + (_pn.nokta && !_pn.nokta.yok ? '<p><b>'+escapeReportHtml(_pn.nokta.sinirda ? 'Pompa eğrisinin sonunda çalışıyor: saatte '+String(_pn.nokta.Q).replace('.',',')+' ton (vana ile kısma gerekir)' : pompaCumle(_pn.nokta.H,_pn.nokta.Q))+'</b> <small>('+escapeReportHtml(_pn.pompa.ad)+')</small></p>' : '<p>'+escapeReportHtml((_pn.nokta&&_pn.nokta.neden)||'Çalışma noktası bulunamadı')+'</p>')
    + pompaPopupDugmeHtml('senaryo') + '</section>' : '';

  const waParts = [
    'Merhaba Bircan Elektrik,', '',
    'Sulama analiz talebi:',
    'Müşteri: ' + (adSoyad || 'Belirtilmedi'),
    'Arazi: ' + S.araziDonum + ' dönüm · ' + S.sulamaYontem,
    'Kuyu: ' + S.kuyuDerinlik + ' m derinlik · dinamik ' + Math.round(model.ds) + ' m',
    'Günlük su: ' + S.gunlukSu + ' ton',
    '',
    'Seçili çözüm: ' + reportText(getScenarioDisplayName(shareScenario)),
    'Pompa: ' + (shareScenario.pumpPick ? shareScenario.pumpPick.model + ' · ' : '') + shareScenario.secPompGuc + ' kW',
    'Kuyu ağzı manometresi (su akarken): ' + shareScenario.kuyuAgziBar.toFixed(2) + ' bar · sulama ucu: ' + shareScenario.ucBasincBar.toFixed(2) + ' bar · pompa toplam basma: ' + shareScenario.toplamManometrikM + ' metre',
    (shareBom ? 'Malzeme özeti: ' + shareBom.summary.pumpText + ' · ' + reportPipeLength(shareBom.summary.totalPipe) + ' boru' : ''),
    (shareBom ? 'Ana ekipman: ' + shareBom.summary.mainEquipment.filter((x,i,a)=>a.indexOf(x)===i && !a.some(y=>y!==x && y.startsWith(x))).join(', ') : ''),
    (isSolar ? 'Solar: ' + shareScenario.totKwp + ' kWp' : 'Enerji: şebeke'),
    'Durum: ' + (selectedScenario ? getTrafficLight(selectedScenario).status : model.tl.status),
    ...(investment && investment.available ? [
      investment.quoteHeader ? investment.quoteHeader.title : '',
      'Elektrik altyapısı (KDV hariç): ' + tutarTl(investment.electric),
      'Sulama sistemi (KDV hariç): ' + tutarTl(investment.water),
      'Toplam kurulum bedeli (KDV hariç): ' + investment.totalInvestmentText,
      investment.exclusions || '',
      'Sezonluk elektrik: ' + tutarTl(investment.seasonCost)+' ('+investment.days+' gün)',
      'İlk sezon genel toplamı: ' + tutarTl(investment.firstSeason) + (investment.unpricedCore.length ? ' (kısmi; teklif bekleyen: ' + investment.unpricedCore.join(', ') + ')' : '')
    ] : ['Yatırım: keşif sonrası netleşir']),
    '',
    'Keşif tarihi için iletişime geçmek istiyorum.'
  ];
  const waMsg = waParts.join('\n');

  document.getElementById('resultContent').innerHTML = `
    <header class="report-intro">
      <div class="stitle" role="heading" aria-level="2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        Sulama Analiz Raporu
      </div>
      <div class="ssub">${adSoyad?escapeReportHtml(adSoyad)+' – ':''}${tarih}</div>
    </header>
    ${heroHtml}
    ${criticalHtml}
    <nav class="report-links print-hide" aria-label="Rapor bölümleri"><a href="#report-specifications">Çalışma değerleri</a><a href="#offer-costs">Kurulum ve sezon giderleri</a><a href="#bomAnchor">Malzeme listesi</a><a href="#waBtnResult">Keşif için paylaş</a></nav>
    <div id="offer-costs">${fiyatHtml}</div>
    ${pompaBlokHtml}
    ${outputSummaryHtml}
    ${reportToolsHtml}

    ${overrideHtml}
    ${validationHtml}
    ${whyHtml}
    ${tlHtml}
    ${layoutAlertsHtml}
    ${uyariHtml}
    ${optsHtml}
    ${bomSummaryHtml}
    <button class="${bomBtnClass}" onclick="toggleAcc(this)"><span>Malzeme listesini kalem kalem aç</span><span class="acc-caret">▶</span></button>
    <div class="${bomContentClass}">${bomDetayHtml}</div>
    <button class="acc-btn" onclick="toggleAcc(this)"><span>Kolon Şeması</span><span class="acc-caret">▶</span></button>
    <div class="acc-content">${kolonSemaHtml}</div>
    <button class="acc-btn" onclick="toggleAcc(this)"><span>Hesap ayrıntıları</span><span class="acc-caret">▶</span></button>
    <div class="acc-content">${detayIcerikFinal}</div>
    <button class="acc-btn" onclick="toggleAcc(this)"><span>Teknik Detaylar</span><span class="acc-caret">▶</span></button>
    <div class="acc-content">${muhIcerik}</div>
    <div class="legal"><b>Yasal Uyarı:</b> ${yasalUyariText}</div>
    ${inputSummaryHtml}
    <button class="wa-btn" id="waBtnResult">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      WhatsApp – Özet + Malzeme Gönder
    </button>
    <div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <button onclick="duzenle()" style="background:transparent;border:1px solid var(--gold);color:var(--gold);border-radius:8px;padding:10px;font-family:'Barlow',sans-serif;font-size:12px;font-weight:700;cursor:pointer;text-transform:uppercase;display:flex;align-items:center;justify-content:center;gap:6px">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Düzenle
      </button>
      <button onclick="yeniHesap()" style="background:transparent;border:1px solid var(--bdr);color:var(--tx2);border-radius:8px;padding:10px;font-family:'Barlow',sans-serif;font-size:12px;font-weight:700;cursor:pointer;text-transform:uppercase;display:flex;align-items:center;justify-content:center;gap:6px">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
        Yeni Hesaplama
      </button>
    </div>`;
  const report = document.getElementById('resultContent');
  report.querySelector('[data-cost-picker]')?.addEventListener('change',event=>{
    S.selectedScenarioType=event.target.value;
    S.selectedScenarioId=S.selectedScenarioType;
    renderSonuc(engineResult);
    report.querySelector('[data-cost-picker]').focus();
  });
  report.querySelectorAll('[data-cost-scenario]').forEach(button=>button.addEventListener('click',()=>{
    S.selectedScenarioType=button.dataset.costScenario;
    S.selectedScenarioId=S.selectedScenarioType;
    renderSonuc(engineResult);
    report.querySelector('[data-cost-picker]').focus();
  }));

  setTimeout(function(){
    var btn=document.getElementById('waBtnResult');
    if(btn) btn.onclick=function(){window.bircanContact?.('whatsapp'); window.open('https://wa.me/905340140949?text='+encodeURIComponent(waMsg),'_blank');};
    var bomBtn=document.getElementById('waBtnBom');
    if(bomBtn) bomBtn.onclick=function(){window.bircanContact?.('whatsapp'); window.open('https://wa.me/905340140949?text='+encodeURIComponent(waMsg),'_blank');};
  },50);
}

function selectScenarioBom(cardId, scenarioType){
  S.selectedScenarioId = cardId || '';
  S.selectedScenarioType = scenarioType || '';
  S.bomAccordionOpen = true;
  if(S._lastEngineResult) renderSonuc(S._lastEngineResult);
  setTimeout(function(){
    var anchor=document.getElementById('bomAnchor');
    if(anchor) anchor.scrollIntoView({behavior:'smooth', block:'start'});
  },40);
}

/* Akordeon toggle */
function toggleAcc(btn){
  btn.classList.toggle('open');
  const content=btn.nextElementSibling;
  if(content && content.classList.contains('acc-content')) content.classList.toggle('open');
  if(btn.textContent && btn.textContent.indexOf('Detaylı malzeme listesi')!==-1){
    S.bomAccordionOpen = btn.classList.contains('open');
  }
}

/* "•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•
   PARÇA 5 – NAVİGASYON + ANALİZ + DÜZENLE + INIT
   "•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"•"• */

/* Navigasyon */
function syncEditAnalyzeUI(stepNo){
  const existingBar = document.getElementById('editAnalyzeBar');
  if(existingBar) existingBar.remove();

  const step4Bar = document.querySelector('#step4 .navbtns');
  if(step4Bar) step4Bar.style.display = stepNo === 4 ? 'flex' : 'none';

  const step4AnalyzeBtn = step4Bar?.querySelector('.btnan');
  if(step4AnalyzeBtn){
    step4AnalyzeBtn.innerHTML = (S && S._duzenlemeModu)
      ? 'Yeniden Hesapla &#9654;'
      : 'Sistemi Analiz Et &#9654;';
  }

  if(!(S && S._duzenlemeModu) || stepNo >= 5 || stepNo === 4) return;

  const activeStep = document.getElementById('step'+stepNo);
  if(!activeStep) return;

  const bar = document.createElement('div');
  bar.id = 'editAnalyzeBar';
  bar.className = 'navbtns edit-recalc-bar';
  bar.innerHTML = `
    <div class="edit-recalc-note">Duzenleme modu aktif. Degisikliklerden sonra yeniden hesaplayin.</div>
    <button class="btn btnan" onclick="hesapla()">Yeniden Hesapla &#9654;</button>`;
  activeStep.appendChild(bar);
}

function goTo(n){
  const previousStep = window._currentStep;
  window._currentStep = n;  // adım takibi — validation paneli sadece adım 4'te gösterilsin
  document.querySelectorAll('.sec').forEach(s=>s.classList.remove('act'));
  document.getElementById('step'+n).classList.add('act');
  syncEditAnalyzeUI(n);
  for(let i=1;i<=5;i++){
    const sc=document.getElementById('sc'+i), sl=document.getElementById('sl'+i); if(!sc) continue;
    if(i === n) sl.setAttribute('aria-current','step');
    else sl.removeAttribute('aria-current');
    const dn = n===5?6:n;
    sc.className='sc '+(i<dn?'done':i===dn?'act':'off');
    sl.className='sl '+(i<dn?'done':i===dn?'act':'off');
    if(i<dn) sc.textContent='✓';
    else sc.textContent=i;
  }
  if(previousStep !== n && (previousStep != null || n !== 1)) focusActiveStepHeading();
}
function showStepError(id, message){
  const field = document.getElementById(id);
  let note = field.nextElementSibling;
  if (!note?.classList.contains('step-error')) {
    note = document.createElement('div');
    note.className = 'step-error';
    note.id = id + '-step-error';
    note.setAttribute('role', 'alert');
    field.after(note);
    const descriptions = field.getAttribute('aria-describedby') || '';
    field.setAttribute('aria-describedby', (descriptions + ' ' + note.id).trim());
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      note.textContent = '';
    });
  }
  note.textContent = message;
  field.setAttribute('aria-invalid', 'true');
  field.focus();
}

function step1To2(){
  S.kuyuDerinlik=parseFloat(document.getElementById('kuyuDerinlik').value)||0;
  S.statikSu=parseFloat(document.getElementById('statikSu').value)||0;
  S.dinamikSu=parseFloat(document.getElementById('dinamikSu').value)||0;
  const kuyuDebiEl = document.getElementById('kuyuDebi');
  const kuyuMesafeEl = document.getElementById('kuyuMesafe');
  S.kuyuDebi = kuyuDebiEl ? (parseFloat(kuyuDebiEl.value)||0) : (S.kuyuDebi || 0);
  S.kuyuSayisi = 1;
  S.kuyuMesafe = kuyuMesafeEl ? (parseFloat(kuyuMesafeEl.value)||150) : (S.kuyuMesafe || 150);
  const kd=S.kuyuDerinlik, ds=getDin();
  if(kd < 5){ showStepError('kuyuDerinlik', 'Kuyu derinliği için en az 5 m girin.'); return; }
  if(S.kuyuDerinlik>150){ showStepError('kuyuDerinlik', 'Kuyu derinliği en fazla 150 m olabilir. Bu araç 150 m üstü kuyular için tasarlanmamıştır.'); return; }
  if(S.dmod==='biliyorum' && !ds){ showStepError('dinamikSu', 'Lütfen dinamik su seviyesini giriniz veya "Bilmiyorum" seçiniz.'); return; }
  if(S.dmod==='biliyorum' && ds>=kd){ showStepError('dinamikSu', 'Dinamik su ('+ds+'m) kuyu derinliğinden ('+kd+'m) büyük olamaz!'); return; }
  if(S.dmod==='biliyorum' && S.statikSu>0 && ds<=S.statikSu){ showStepError('dinamikSu', 'Dinamik su statik sudan büyük olmalıdır. Lütfen veriyi kontrol edin.'); return; }
  if(S.statikSu<0){ showStepError('statikSu', 'Statik su seviyesi sıfırdan küçük olamaz.'); return; }
  if(S.statikSu>=S.kuyuDerinlik && S.kuyuDerinlik>0){ showStepError('statikSu', 'Statik su seviyesi ('+S.statikSu+'m) kuyu derinliğinden ('+S.kuyuDerinlik+'m) büyük olamaz!'); return; }
  goTo(2); renderSuPanel(); renderBasincPanel();
}
function step2To3(){
  const gs=parseFloat(document.getElementById('gunlukSu').value)||0;
  if(gs < 1 || gs > 10000){ showStepError('gunlukSu', 'Günlük su ihtiyacını 1–10.000 ton arasında girin veya tahmini uygulayın.'); return; }
  S.gunlukSu=gs;
  const sureEl = document.getElementById('calismaSure');
  const sureVal = sureEl ? parseFloat(sureEl.value) : NaN;
  if(Number.isFinite(sureVal) && sureVal > 0){
    S.calismaSure = sureVal;
  }
  S.araziDonum=parseFloat(document.getElementById('araziDonum').value)||0;
  S.uretimTipi=document.getElementById('uretimTipi')?.value || S.uretimTipi || '';
  if(S.araziDonum < 0.1){ showStepError('araziDonum', 'Arazi büyüklüğü için en az 0,1 dönüm girin.'); return; }
  if(S.araziDonum>25){ showStepError('araziDonum', 'Arazi büyüklüğü en fazla 25 dönüm olabilir. Daha büyük alanlar için alanı bloklara bölüp her blok için ayrı analiz yapın.'); return; }
  if(!S.uretimTipi){ showStepError('uretimTipi', 'Lütfen üretim / arazi düzeni tipini seçiniz.'); return; }
  goTo(3);
}

/* ANA ANALİZ – tüm state'i senkronlayıp senaryoları üretir */




