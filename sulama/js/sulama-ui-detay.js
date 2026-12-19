// Bağımsız sonuç bileşenleri. Örnek veriler yalnızca açıkça çağrıldığında kullanılır.
(() => {
  'use strict';
  const images = new URL('../img/', document.currentScript.src);
  const number = new Intl.NumberFormat('tr-TR', {maximumFractionDigits: 3});
  const display = value => typeof value === 'number' && Number.isFinite(value)
    ? number.format(value) : String(value ?? '—');

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = display(value);
    return node;
  }

  function renderAkordiyon(kapsayiciEl, baslik, icerikHtml, acikMi = false) {
    const section = element('section', 'sulama-detay');
    const heading = element('h3', 'sd-heading');
    const button = element('button', 'sd-toggle', baslik);
    const panel = element('div', 'sd-body');
    button.type = 'button';
    do { panel.id = 'sulama-detay-' + (++renderAkordiyon.counter); }
    while (document.getElementById(panel.id));
    button.setAttribute('aria-controls', panel.id);
    function setOpen(open) {
      button.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    }
    // HTML yalnızca uygulamanın kendi güvenilir şablonları içindir.
    if (icerikHtml instanceof Node) panel.append(icerikHtml);
    else panel.innerHTML = icerikHtml ?? '';
    setOpen(Boolean(acikMi));
    button.addEventListener('click', () => setOpen(panel.hidden));
    heading.append(button);
    section.append(heading, panel);
    kapsayiciEl.append(section);
    return section;
  }
  renderAkordiyon.counter = 0;

  function diagram(file, alt) {
    const img = element('img', 'sd-diagram');
    img.src = new URL(file, images).href;
    img.alt = alt;
    return img;
  }

  function renderKabloDetayi(kapsayiciEl, veri) {
    const body = element('div');
    if (veri?.length) {
      const routes = element('ul','sd-routes');
      for (const line of veri) {
        const route = element('li');
        const icon = diagram('kablo.svg','');
        route.append(icon, element('strong','',line.hatAdi), element('span','',display(line.uzunluk)+' m · '+display(line.grup)));
        routes.append(route);
      }
      body.append(routes);
    }
    const fields = [
      ['hatAdi','Hat'], ['kabloTipi','Kablo tipi'], ['damarKesit','Damar × kesit (mm²)'],
      ['uzunluk','Uzunluk (m)'], ['akim','Akım (A)'], ['kapasite','Düzeltilmiş kapasite (A)'],
      ['gerilimDusumu','Gerilim düşümü (%)'], ['sinir','Sınır (%)'], ['uygun','Uygunluk'], ['not','Not']
    ];
    if (!veri?.length) body.append(element('p', '', 'Kablo verisi bekleniyor.'));
    else {
      const scroll = element('div','sd-scroll');
      scroll.tabIndex = 0;
      scroll.setAttribute('role','region');
      scroll.setAttribute('aria-label','Kablo detayları, yatay kaydırılabilir tablo');
      const table = element('table');
      const header = table.createTHead().insertRow();
      for (const [,title] of fields) {
        const th = element('th','',title);
        th.scope = 'col';
        header.append(th);
      }
      const groups = new Map();
      for (const line of veri) {
        const key = String(line.grup ?? '').toUpperCase();
        const group = ['AC','DC'].includes(key) ? key + ' hatları' : 'Grubu belirtilmeyen hatlar';
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push(line);
      }
      for (const [title, lines] of groups) {
        const group = table.createTBody();
        const th = element('th','sd-group',title);
        th.scope = 'rowgroup';
        th.colSpan = fields.length;
        group.insertRow().append(th);
        for (const line of lines) {
          const row = group.insertRow();
          if (line.uygun === false) row.className = 'sd-warning';
          for (const [key] of fields) {
            const cell = row.insertCell();
            if (key === 'uygun') {
              cell.textContent = line.uygun === true ? '✓ Uygun' : line.uygun === false ? '⚠ Uygun değil' : 'Belirtilmedi';
              if (line.uygun === true) cell.className = 'sd-pass';
            } else cell.textContent = display(line[key]);
          }
        }
      }
      scroll.append(table);
      body.append(scroll);
    }
    return renderAkordiyon(kapsayiciEl, 'Kablo detayı', body);
  }

  function fieldPlan(data) {
    const figure = element('figure','sd-plan');
    const count = Number(data.panelAdedi);
    figure.append(element('figcaption','','Panel yerleşimi · temsili üst görünüş'));
    if (!Number.isSafeInteger(count) || count < 1) return figure;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 420 190');
    svg.setAttribute('aria-hidden','true');
    const cols = Math.min(count, Math.max(1, Number(data.siradakiPanel) || Math.ceil(Math.sqrt(count * 3))));
    const rows = Math.ceil(count / cols);
    const cellW = 288 / cols, cellH = 88 / rows;
    let array = '';
    if (count <= 512) {
      for (let i=0; i<count; i++) {
        const x = 49 + (i % cols)*cellW, y = 48 + Math.floor(i / cols)*cellH;
        array += '<g transform="translate('+x+' '+y+') scale('+cellW/40+' '+cellH/40+')"><rect width="37" height="32" rx="1.5" fill="#264c49" stroke="#acc9ba"/><path d="M12 1v30m12-30v30M1 10h35M1 21h35" stroke="#8eaca0" stroke-width=".7"/></g>';
      }
    } else array = '<rect x="49" y="48" width="288" height="88" fill="#264c49"/>';
    svg.innerHTML = '<g fill="none" stroke="#869b89"><path d="M48 35v-6h289v6M36 48h-5v88h5"/></g>'+array+'<path d="M375 66v32l-6-9m6 9 6-9" fill="none" stroke="#395d4b" stroke-width="2"/>';
    function label(x,y,text) {
      const node=document.createElementNS(svg.namespaceURI,'text');
      node.setAttribute('x',x); node.setAttribute('y',y); node.setAttribute('text-anchor','middle');
      node.textContent=text; svg.append(node);
    }
    label(193,21,display(data.en)+' m');
    label(31,156,display(data.boy)+' m');
    label(375,118,'Güney');
    label(208,178,rows === 1 ? 'Tek sıra · '+count+' panel' : rows+' sıra · sıralar arası '+display(data.siraArasi)+' m');
    figure.append(svg);
    return figure;
  }

  function renderPanelSahasi(kapsayiciEl, veri = {}) {
    const body = element('div');
    const overview = element('div','sd-overview');
    const cover = element('div','sd-cover');
    const metrics = element('div','sd-cover-copy');
    metrics.append(element('span','','Kurulu güneş gücü'),element('strong','',display(veri.toplamKwp)+' kWp'),
      element('span','',display(veri.panelAdedi)+' panel · '+display(veri.alan)+' m² saha'));
    cover.append(metrics);
    overview.append(cover,fieldPlan(veri));
    body.append(overview);
    const facts = element('dl','sd-facts');
    for (const [label,value] of [
      ['Dizi düzeni (seri × paralel)',display(veri.seri)+' × '+display(veri.paralel)],
      ['Eğim (°)',veri.egim], ['Yön',veri.yon]
    ]) {
      const item = element('div');
      item.append(element('dt','',label),element('dd','',display(value)));
      facts.append(item);
    }
    body.append(facts);
    function list(title, items) {
      if (!items?.length) return;
      const ul = element('ul','sd-notes');
      for (const text of items) ul.append(element('li','',text));
      body.append(element('h4','',title), ul);
    }
    list('Yerleşim önerileri', veri.oneriler);
    list('Konstrüksiyon ve gereçler', veri.gerecler?.map(g => g.ad+' — '+display(g.adet)+' '+g.birim));
    return renderAkordiyon(kapsayiciEl, 'Panel sahası', body, true);
  }

  // Arayüz denemesi içindir. Motorun uygunluk değerlendirmesini temsil etmez.
  const sulamaDetayOrnegi = {
    pompaKw:5.5,
    panel:{panelAdedi:16, seri:2, paralel:8, toplamKwp:8.6, alan:72, en:12, boy:6,
      siraArasi:2, egim:25, yon:'Güney', oneriler:['Gölge mesafesini ve bakım geçişini sahada teyit edin.'],
      gerecler:[{ad:'Taşıyıcı sehpa',adet:2,birim:'takım'},{ad:'Panel kelepçesi',adet:40,birim:'adet'}]},
    kablolar:[
      {grup:'DC',hatAdi:'Dizi → sürücü',kabloTipi:'Solar kablo',damarKesit:'1 × 6',uzunluk:20,akim:12,kapasite:35,gerilimDusumu:1.4,sinir:2,uygun:true,not:'Örnek dizi hattı'},
      {grup:'AC',hatAdi:'Kuyu başı → motor',kabloTipi:'Dalgıç kablosu',damarKesit:'4 × 2,5',uzunluk:85,akim:13,kapasite:17,gerilimDusumu:4.2,sinir:3,uygun:false,not:'Örnek sınır aşımı'}
    ]
  };
  Object.assign(window,{renderAkordiyon, renderKabloDetayi, renderPanelSahasi, sulamaDetayOrnegi});
})();