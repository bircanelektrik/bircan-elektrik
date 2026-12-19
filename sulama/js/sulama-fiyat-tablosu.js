/* sulama-fiyat-tablosu.js — MERKEZİ FİYAT TABLOSU (burak, 12.12.2026)
   Programın bütün malzeme fiyatları fiyatlar/fiyat-tablosu.xlsx dosyasından gelir. Excel'de düzenlenir,
   "FIYAT-TABLOSUNU-UYGULA.bat" (node tools/fiyat-tablosu.cjs) ile js/sulama-fiyat-tablosu-veri.js dosyasına yazılır,
   bu dosya da açılışta tablo satırlarını programın fiyat kayıtlarına uygular.
   Kurallar: fiyat KDV hariç liste fiyatıdır (K-02); kâr/iskonto eklenmez; USD/EUR satır güncel kurla TL gösterilir (K-04).
   Anahtar biçimleri:
     kontaktor_BF09            → SOURCED_PRICES (pano cihazı, sürücü, DC koruma ...)
     evm:adp                   → EVM_DEVICE_PRICES (firma cihaz kaydı)
     web:solarDc               → WEB_DEVICE_PRICES
     kablo:NYY 4x16            → Öznur / Gata kablo listesi (CABLE_PRICES)
     hes:NYY 4x16, has:NYY 4x16→ Hes-Hasçelik listesi HES / HAS sütunu
     evmkablo:NYY|4|10         → EVM kablo alışı
     boru:PN6 32, boru:PN10 32 → Borutherm HDPE boru TL/m
     tahmin:Dalgic pompa       → uygulama tahmin tablosu (Kademe: Ekonomik / Kaliteli / Premium)
   Aynı anahtara birden çok satır yazılabilir (ör. 2,2 kW sürücü: Frecon Ekonomik + Delta Kaliteli). İlk satır kalemin
   ana kaydıdır; sonraki Ekonomik / Kaliteli satırlar o kademenin ürünü olur (kademeKayit: anahtar@ekonomik / @kaliteli).
   "Kullan" sütunu "hayır" olan satır programa girmez. Aynı anahtar + kademede iki satır varsa alttaki geçerlidir. */

const FIYAT_TABLOSU_ESKI_GUN = 90;       // bu günden eski fiyat "güncelle" uyarısı verir
const FIYAT_TABLOSU_EURUSD = 1.0855;     // EUR satırları USD'ye bu oranla çevrilir (Lovato/Chint kayıtlarıyla aynı, ECB 10.12.2026)
const FIYAT_TABLOSU_KADEME = {ekonomik:'ekonomik', kaliteli:'kaliteli', premium:'premium', ortak:'ortak', uzun_omur_eki:'ek', ek:'ek'};
const FIYAT_TABLOSU_TUR = {liste:'liste', alis:'alis', kabul:'kabul'};
const FIYAT_TABLOSU_TIPLER = ['evm', 'web', 'kablo', 'hes', 'has', 'evmkablo', 'boru', 'tahmin'];
let FIYAT_TABLOSU_RAPOR = null;

function ftNorm(v){
  return String(v == null ? '' : v).trim().toLowerCase().replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/i̇/g,'i')
    .replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
}
function ftKademe(v){ const k = ftNorm(v).split('_')[0] === 'uzun' ? 'ek' : FIYAT_TABLOSU_KADEME[ftNorm(v).split('_')[0]]; return k || 'ortak'; }
function ftSayi(v){
  if(v == null || v === '') return null;
  if(typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).trim().replace(/\s|TL|₺|\$|€|USD|EUR/gi, '');
  if(!s) return null;
  if(s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
function ftTarih(v){
  if(v == null || v === '') return null;
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if(m) return m[1] + '-' + m[2] + '-' + m[3];
  m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/); if(m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s.match(/^(\d{4})-(\d{2})$/); if(m) return m[1] + '-' + m[2] + '-15';
  return null;
}
function ftTarihTr(d){ return d ? d.split('-').reverse().join('.') : ''; }
function ftYas(tarih, now){
  const d = ftTarih(tarih); if(!d) return null;
  return Math.max(0, Math.floor(((now || new Date()) - new Date(d + 'T12:00:00')) / 86400000));
}
function ftEsit(a, b){ return a != null && b != null && Math.abs(Number(a) - Number(b)) < 0.005; }
function ftPara(n){ return String(Math.round(n * 100) / 100).replace('.', ','); }

// Satırın fiyatından kaynak metni üretir (fiyatı değişen veya yeni eklenen ürün): liste adı, ürün, marka, fiyat, tarih satırda yazar.
function ftKaynakMetni(r){
  const parca = [r.liste || 'Fiyat tablosu', r.urun, r.marka && !String(r.urun || '').includes(r.marka) ? r.marka + (r.mense ? ' (' + r.mense + ')' : '') : ''];
  if(r.fiyat != null) parca.push(ftPara(r.fiyat) + ' ' + (r.pb || 'TL') + ' KDV hariç' + (r.pb === 'EUR' ? ' × ' + ftPara(FIYAT_TABLOSU_EURUSD) + ' USD/EUR = ' + ftPara(r.fiyat * FIYAT_TABLOSU_EURUSD) + ' USD' : ''));
  else parca.push('fiyat bekleniyor');
  if(r.tarih) parca.push('fiyat tarihi ' + ftTarihTr(r.tarih));
  if(r.not) parca.push(r.not);
  return parca.filter(Boolean).join(' · ');
}
function ftMensei(r, eski){
  const k = ftKademe(r.kademe);
  if(k === 'ekonomik') return 'cin';
  if(k === 'kaliteli') return 'avrupa';
  const m = ftNorm(r.mense);
  if(/turk|yerli/.test(m)) return 'yerli';
  if(/cin|tayvan|china/.test(m)) return 'cin';
  if(m && !/ortak/.test(m)) return 'avrupa';
  return eski ? eski.mensei : undefined;
}
// SOURCED_PRICES kaydının fiyatı satırla aynı mı (para birimi dahil)?
function ftKayitAyni(rec, r){
  if(!rec) return false;
  if(r.fiyat == null) return rec.price == null && !(rec.usd > 0) && !(rec.usdNet > 0);
  if(r.pb === 'USD') return ftEsit(rec.usd, r.fiyat) || (rec.fx && ftEsit(rec.usdNet, r.fiyat));
  if(r.pb === 'EUR') return false;
  if(rec.usd > 0 || (rec.fx && rec.usdNet > 0)) return false;
  const tl = rec.price == null ? null : rec.kdv === 'dahil' ? Math.round(rec.price / 1.2 * 100) / 100 : rec.price;
  return ftEsit(tl, r.fiyat);
}
function ftYeniKayit(r, eski, anahtar){
  const tur = FIYAT_TABLOSU_TUR[ftNorm(r.tur)] || 'liste';
  const rec = {unit:r.birim || (eski && eski.unit) || 'adet', kind:tur, date:r.tarih || '', url:r.url || '', source:ftKaynakMetni(r), tablo:true};
  const mensei = ftMensei(r, eski); if(mensei) rec.mensei = mensei;
  if(r.marka) rec.marka = r.marka + (r.mense ? ' (' + r.mense + ')' : '');
  if(r.urun) rec.urun = r.urun;
  const surucu = /^solarSurucu/.test(anahtar);
  // Sürücünün teknik föy verisi (DC penceresi) ana kayıtta kalır; aynı ürünün fiyatı değişince korunur.
  if(surucu && eski) for(const f of ['model','mpptMin','mpptMax','dcMax','dcAmps']) if(eski[f] != null && (!r.marka || !eski.marka || ftNorm(eski.marka).startsWith(ftNorm(r.marka).split('_')[0]))) rec[f] = eski[f];
  if(r.fiyat == null){ rec.price = null; return rec; }
  const usd = r.pb === 'USD' ? r.fiyat : r.pb === 'EUR' ? Math.round(r.fiyat * FIYAT_TABLOSU_EURUSD * 100) / 100 : null;
  if(usd != null){
    if(surucu){ rec.usdNet = usd; rec.fx = true; rec.kdv = 'haric'; rec.price = Math.round(usd * FX_BASE.usdTry * 100) / 100; }
    else rec.usd = usd;
  } else { rec.price = r.fiyat; rec.kdv = 'haric'; }
  return rec;
}

function fiyatTablosunuUygula(veri){
  const rapor = {uygulanan:0, degisen:[], yeni:[], tanimsiz:[], uyari:[]};
  if(!veri || !Array.isArray(veri.satirlar)) return rapor;
  const satirlar = veri.satirlar.filter(r => r && r.anahtar && !/^(hayir|h|0|no)$/.test(ftNorm(r.kullan)))
    .map(r => Object.assign({}, r, {fiyat:ftSayi(r.fiyat), tarih:ftTarih(r.tarih), pb:String(r.pb || 'TL').toUpperCase().replace('₺','TL')}));
  const ilkGoruldu = {}, kademeGoruldu = {};
  for(const r of satirlar){
    const a = String(r.anahtar).trim();
    try {
      const ix = a.indexOf(':'), tip = ix > 0 && FIYAT_TABLOSU_TIPLER.includes(a.slice(0, ix)) ? a.slice(0, ix) : '', ad = tip ? a.slice(ix + 1).trim() : a;
      let sonuc = null;
      if(!tip){
        const kad = ftKademe(r.kademe);
        let hedef = ad;
        if(ilkGoruldu[ad] && (kad === 'ekonomik' || kad === 'kaliteli')) hedef = ad + '@' + kad;
        ilkGoruldu[ad] = true;
        const kk = hedef + '|' + kad;
        if(kademeGoruldu[kk]) rapor.uyari.push(a + ' (' + (r.kademe || 'Ortak') + '): aynı kademede birden çok satır; alttaki (' + (r.marka || r.urun || '') + ') kullanıldı');
        kademeGoruldu[kk] = true;
        const eski = SOURCED_PRICES[hedef];
        if(!eski && !SOURCED_PRICES[ad] && !/^solarSurucu\d+(_\d+)?(mono)?$/.test(ad)){ rapor.tanimsiz.push(a); continue; }
        if(eski && ftKayitAyni(eski, r)){
          if(r.tarih && ftTarih(eski.date) !== r.tarih) { eski.date = r.tarih; sonuc = 'degisen'; }
        } else { SOURCED_PRICES[hedef] = ftYeniKayit(r, eski || SOURCED_PRICES[ad], ad); sonuc = eski ? 'degisen' : 'yeni'; }
      } else if(tip === 'evm' || tip === 'web'){
        const tablo = tip === 'evm' ? EVM_DEVICE_PRICES : WEB_DEVICE_PRICES, e = tablo[ad];
        if(!e){ rapor.tanimsiz.push(a); continue; }
        if(!ftEsit(e.price, r.fiyat)){ Object.assign(e, {price:r.fiyat, date:r.tarih || e.date, src:ftKaynakMetni(r)}); if(r.url) e.url = r.url; sonuc = 'degisen'; }
        else if(r.tarih && ftTarih(e.date) !== r.tarih){ e.date = r.tarih; sonuc = 'degisen'; }
      } else if(tip === 'kablo'){
        const m = ad.match(/^(\S+)\s+(\d+)x([\d.,]+)$/), t = m && CABLE_PRICES[m[1]], src = m && CABLE_PRICE_SOURCES[m[1]];
        if(!t || !src){ rapor.tanimsiz.push(a); continue; }
        const d = +m[2], s = Number(m[3].replace(',', '.')), f = src.factor || 1;
        t[d] = t[d] || {};
        if(r.fiyat == null){ if(t[d][s] != null){ delete t[d][s]; sonuc = 'degisen'; } }
        else if(!ftEsit(money((t[d][s] || 0) * f), r.fiyat)){ sonuc = t[d][s] ? 'degisen' : 'yeni'; t[d][s] = r.fiyat / f; }
      } else if(tip === 'hes' || tip === 'has'){
        const m = ad.match(/^(\S+)\s+(\S+)$/), t = m && HES_HAS_LISTE.data[m[1]];
        if(!t){ rapor.tanimsiz.push(a); continue; }
        const satir = t[m[2]] = t[m[2]] || [null, null], i = tip === 'hes' ? 0 : 1;
        if(!ftEsit(satir[i], r.fiyat)){ sonuc = satir[i] == null ? 'yeni' : 'degisen'; satir[i] = r.fiyat; }
      } else if(tip === 'evmkablo'){
        const e = EVM_CABLE_PRICES[ad];
        if(!e){ rapor.tanimsiz.push(a); continue; }
        if(!ftEsit(e.price, r.fiyat)){ Object.assign(e, {price:r.fiyat, date:r.tarih || e.date, src:ftKaynakMetni(r)}); sonuc = 'degisen'; }
      } else if(tip === 'boru'){
        const m = ad.match(/^PN(6|10)\s+(\d+)$/i), seg = m && (m[1] === '6' ? 'maliyet' : 'uzunomur');
        if(!m){ rapor.tanimsiz.push(a); continue; }
        if(!ftEsit(PE_PIPE_QUOTES[seg][m[2]], r.fiyat)){ sonuc = PE_PIPE_QUOTES[seg][m[2]] == null ? 'yeni' : 'degisen'; PE_PIPE_QUOTES[seg][m[2]] = r.fiyat; }
      } else if(tip === 'tahmin'){
        const kad = ftKademe(r.kademe), seg = kad === 'ekonomik' ? 'maliyet' : kad === 'premium' ? 'verimli' : 'uzunomur', rec = FIYAT_DATA_DETAYLI[ad];
        if(!rec || !rec[seg]){ rapor.tanimsiz.push(a); continue; }
        const t = rec[seg];
        if(!ftEsit(t.fiyat, r.fiyat)){ Object.assign(t, {fiyat:r.fiyat, kaynak:ftKaynakMetni(r), url:r.url || '', tarih:r.tarih || ''}); if(r.marka) t.marka = r.marka; sonuc = 'degisen'; }
        else if(r.marka && r.marka !== t.marka) t.marka = r.marka;
      } else { rapor.tanimsiz.push(a); continue; }
      rapor.uygulanan++;
      if(sonuc) rapor[sonuc].push(a + (r.marka ? ' · ' + r.marka : ''));
    } catch(e){ rapor.uyari.push(a + ': ' + e.message); }
  }
  // Bayi listesi (CSV) yine en üstte: tablo yeni temel olur, yüklenmiş bayi listesi onun üstüne uygulanır.
  if(typeof SOURCED_PRICES_BASE !== 'undefined'){
    for(const k of Object.keys(SOURCED_PRICES_BASE)) delete SOURCED_PRICES_BASE[k];
    Object.assign(SOURCED_PRICES_BASE, JSON.parse(JSON.stringify(SOURCED_PRICES)));
  }
  if(typeof CABLE_PRICES_BASE !== 'undefined'){
    for(const k of Object.keys(CABLE_PRICES_BASE)) delete CABLE_PRICES_BASE[k];
    Object.assign(CABLE_PRICES_BASE, JSON.parse(JSON.stringify(CABLE_PRICES)));
  }
  if(typeof applyStoredPriceOverrides === 'function') applyStoredPriceOverrides();
  rapor.tarih = veri.olusturuldu || '';
  FIYAT_TABLOSU_RAPOR = rapor;
  return rapor;
}

// Tablonun durumu: her satırın yaşı, 90 günden eski olanlar ve fiyatı boş (bekleyen) satırlar.
function fiyatTablosuDurumu(now, veri){
  const v = veri || fiyatTablosuTumSatirlar();
  const out = {toplam:0, eski:[], eksik:[], tarihsiz:[], satirlar:[]};
  if(!v || !Array.isArray(v.satirlar)) return out;
  for(const r of v.satirlar){
    if(!r || !r.anahtar || /^(hayir|h|0|no)$/.test(ftNorm(r.kullan))) continue;
    const yas = ftYas(r.tarih, now), s = {anahtar:r.anahtar, urun:r.urun || '', marka:r.marka || '', kademe:r.kademe || '', tarih:ftTarih(r.tarih), yas, fiyat:ftSayi(r.fiyat)};
    out.toplam++; out.satirlar.push(s);
    if(s.fiyat == null) out.eksik.push(s);
    else if(yas == null) out.tarihsiz.push(s);
    else if(yas > FIYAT_TABLOSU_ESKI_GUN) out.eski.push(s);
  }
  return out;
}
function fiyatYasiMetni(tarih, now){
  const g = ftYas(tarih, now);
  if(g == null) return '';
  return g + ' günlük fiyat' + (g > FIYAT_TABLOSU_ESKI_GUN ? ' · ' + FIYAT_TABLOSU_ESKI_GUN + ' günden eski, güncelleyin' : '');
}

// Firma özel satırlar (alış fiyatları) dosyalarda bulunmaz; yönetici girişinden sonra Drive'dan gelir ve sulamaFirmaVerisiniUygula() ile uygulanır.
function fiyatTablosuTumSatirlar(){
  const v = typeof FIYAT_TABLOSU_VERI !== 'undefined' ? FIYAT_TABLOSU_VERI : null, f = typeof FIRMA_FIYAT_VERI !== 'undefined' ? FIRMA_FIYAT_VERI : null;
  if(!v && !f) return null;
  return {olusturuldu:(v && v.olusturuldu) || (f && f.olusturuldu), satirlar:((v && v.satirlar) || []).concat((f && f.satirlar) || [])};
}
if(fiyatTablosuTumSatirlar()) fiyatTablosunuUygula(fiyatTablosuTumSatirlar());
