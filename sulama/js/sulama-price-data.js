/* sulama-price-data.js - 2026 on yatirim maliyeti modeli */

/* Müşteri sürümü: işçilik ve malzeme değerleri js/sulama-musteri-fiyat.js dosyasındaki satış seviyesi değerlerden gelir
   (alış fiyatı, genel gider, kâr ve iskonto bu dosyalarda yoktur). Firma verisi yalnız yönetici girişinden sonra
   Drive'dan okunur ve sulamaFirmaVerisiniUygula() ile uygulanır (dosya sonu). */
if(typeof SULAMA_MUSTERI_FIYAT === 'undefined') throw new Error('js/sulama-musteri-fiyat.js yüklenemedi; sulama-price-data.js dosyasından önce yüklenmeli.');
const SMF = SULAMA_MUSTERI_FIYAT;

const YATIRIM_REFERANS_2026 = {
  updatedAt: '2026-12-10',     // kaynaklı fiyatların (kablo, ÇŞB, EVM, Borutherm) kontrol tarihi
  usdTry: 51.0695,
  exchangeDate: '2026-12-09', // TCMB döviz satış; TL fiyat listesine uygulanmaz. Açılışta Frankfurter API ile güncellenir.
  kdvNote: 'Tüm teklif tutarları KDV hariçtir. KDV dahil kaynaklar 1,20’ye bölünerek çevrilmiştir.',
  electricTariffTlKwh: 4.371085,
  tariffDate: '2026-04-04',
  tariffNote: 'Tarimsal sulama AG tek zamanli ortalama birim maliyet kabuludur.',
  globalNote: 'Fiyatlar 2025-2026 Turkiye saha piyasasi ortalamasi uzerinden kurgulanmistir.'
};

const YATIRIM_PROFILLERI = {
  maliyet: {
    id: 'maliyet',
    label: 'Maliyet Odakli',
    badge: 'Butce sinifi',
    brandText: 'Pompa: Impo/Coverco/Alarko giris, panel-surucu: Lexron/Tommatech/Mexxsun, altyapi: Plas/Poelsan/Erhas.',
    note: 'Ekonomik giris sinifi malzemeler baz alinir; otomasyon ve premium koruma setleri sadece gerekliyse dahil edilir.'
  },
  uzunomur: {
    id: 'uzunomur',
    label: 'Uzun Omurlu',
    badge: 'Fiyat / performans',
    brandText: 'Pompa: Vansan/Standart/Franklin, panel-surucu: HT Solar/CW/Tommatech-INVT, altyapi: Kuzeyboru/Firat/Armas.',
    note: 'Uzun omur, servis bulunurlugu ve saha dayanimi onceliklendirilir.'
  },
  verimli: {
    id: 'verimli',
    label: 'Yuksek Verimli',
    badge: 'Premium akilli',
    brandText: 'Pompa: Grundfos/Wilo/Caprari, panel-surucu: Jinko/Trina/Huawei-SMA-ABB, sulama: Netafim/Amiad/Bermad.',
    note: 'Enerji verimi, otomasyon ve premium sulama ekipmani baz alinir.'
  },
  karma: {
    id: 'karma',
    label: 'Uzun Omurlu + Yuksek Verimli',
    badge: 'Karma premium',
    brandText: 'Ana hidrolik ve pompa grubunda uzun omurlu; enerji, otomasyon ve dagitim tarafinda premium segment baz alinir.',
    note: 'Boru, vana ve ana mekanikte uzun omur; panel, surucu, otomasyon ve dagitim veriminde premium secim uygulanir.'
  }
};

// Eski %85 montaj payı (YATIRIM_EK_GIDER_CARPANI) kaldırıldı: işçilik ekip-saat kalemlerinden hesaplanır (bkz. buildLaborRows).

function makeTierSpec(price, brand, feature){
  return { fiyat: price, marka: brand, ozellik: feature };
}

function makePriceRecord(unit, volatility, maliyet, uzunomur, verimli){
  return {
    birim: unit,
    volatility: volatility || 'medium',
    maliyet: makeTierSpec(maliyet[0], maliyet[1], maliyet[2]),
    uzunomur: makeTierSpec(uzunomur[0], uzunomur[1], uzunomur[2]),
    verimli: makeTierSpec(verimli[0], verimli[1], verimli[2])
  };
}

const FIYAT_DATA_DETAYLI = {
  'Dalgic pompa': makePriceRecord(
    'kW',
    'high',
    [9500, 'Impo/Coverco/Alarko', 'Ekonomik 4-6 inc giris sinifi, IE2'],
    [13500, 'Vansan/Standart/Franklin', 'Paslanmaz govde, IE3'],
    [20500, 'Grundfos/Wilo/Caprari', 'Yuksek verimli alaSim, IE4/IE5']
  ),
  'Check valve (cekvalf)': makePriceRecord(
    'adet',
    'medium',
    [950, 'Yerli / genel marka', 'Pirincl veya kaplamali cekvalf'],
    [1800, 'Armas / ECA / Ayvaz', 'Metal govde agir hizmet'],
    [3200, 'Bermad / AYVAZ ust seri', 'Paslanmaz veya premium disk']
  ),
  'Kuru calisma koruma': makePriceRecord(
    'adet',
    'medium',
    [850, 'Genel yerli', 'Temel koruma rolesi'],
    [1900, 'Entes / Kael', 'Gerilim ve seviye takipli'],
    [3800, 'Lovato / Schneider / ABB', 'Akilli motor koruma modulu']
  ),
  'Seviye elektrodu': makePriceRecord(
    'adet',
    'low',
    [350, 'Genel yerli', 'Standart paslanmaz prob'],
    [850, 'Entes / Kael', 'Daha uzun omurlu seviye probu'],
    [1800, 'IFM / Finder / premium', 'Sanayi tipi sensor/prob']
  ),
  'Dirsek': makePriceRecord(
    'adet',
    'medium',
    [180, 'Erhas / Poelsan', 'Standart PE ek parca'],
    [360, 'Firat / Kuzeyboru', 'Kaliteli enjeksiyon ve sızdirmazlik'],
    [640, 'Wavin / GF', 'Premium PE100 RC uyumlu fitting']
  ),
  'T parcasi': makePriceRecord(
    'adet',
    'medium',
    [230, 'Erhas / Poelsan', 'Standart PE tee'],
    [450, 'Firat / Dizayn', 'Kaliteli PE ek parca'],
    [800, 'Wavin / GF', 'Premium endustriyel tee']
  ),
  'Reduksiyon': makePriceRecord(
    'adet',
    'medium',
    [140, 'Erhas / Poelsan', 'Standart cap gecisi'],
    [280, 'Firat / Kuzeyboru', 'Kaliteli PE redüksiyon'],
    [520, 'Wavin / GF', 'PE100 RC / premium gecis parcasi']
  ),
  'Rakor': makePriceRecord(
    'adet',
    'medium',
    [120, 'Poelsan / Plas', 'Standart servis rakoru'],
    [240, 'Firat / Dizayn', 'Metal destekli veya yuksek kalite'],
    [460, 'GF / Wavin', 'Premium servis baglantisi']
  ),
  'Flans': makePriceRecord(
    'adet',
    'medium',
    [260, 'Genel yerli', 'Standart flans adaptoru'],
    [520, 'Firat / Kuzeyboru', 'Metal destekli flans baglantisi'],
    [980, 'GF / Wavin', 'Premium flans seti']
  ),
  'Sprinkler basligi': makePriceRecord(
    'adet',
    'medium',
    [220, 'Yuzeyak / genel saha markasi', 'Standart tarla sprinkler basligi'],
    [520, 'Rain Bird / Hunter giris', 'Daha dengeli dagitim'],
    [1200, 'Rain Bird / Hunter premium', 'Uzun omurlu nozul ve govde']
  ),
  'Lateral boru': makePriceRecord(
    'm',
    'medium',
    [18, 'Yerli PE', 'Standart yagmurlama lateral hattı'],
    [30, 'Firat / Dizayn', 'Kalın etli lateral'],
    [48, 'Wavin / GF / premium', 'Daha yuksek basinc sinifi']
  ),
  'Sprinkler baglanti aparati': makePriceRecord(
    'adet',
    'low',
    [80, 'Genel yerli', 'Dirsek-nipel baglanti seti'],
    [180, 'Firat / Poelsan', 'Daha saglam baglanti seti'],
    [320, 'Premium ithal', 'Paslanmaz / agir hizmet baglanti']
  ),
  'Vana kutusu': makePriceRecord(
    'adet',
    'low',
    [240, 'Genel yerli', 'Standart plastik kutu'],
    [560, 'Rain Bird / Hunter giris', 'UV dayanimli kutu'],
    [1180, 'Rain Bird / Hunter premium', 'Agir hizmet kutu']
  ),
  'Solenoid vana': makePriceRecord(
    'adet',
    'high',
    [3200, 'Yerli / genel marka', '24VAC temel solenoid vana'],
    [6200, 'Hunter / Rain Bird / Bermad giris', 'Dayanikli selenoid kontrol'],
    [11000, 'Bermad / Netafim premium', 'Akilli veya premium sulama vanasi']
  ),
  'Damla boru': makePriceRecord(
    'm',
    'medium',
    [3.2, 'Panplast / Tarimsan', 'Standart inline damla'],
    [5.6, 'Jain / Rivulis giris', 'Daha kalin etli damla'],
    [8.8, 'Netafim / Rivulis premium', 'Daha stabil akış ve UV dayanimi']
  ),
  'Sebze damla boru': makePriceRecord(
    'm',
    'medium',
    [2.4, 'Panplast / Tarimsan', 'Tek sezon veya ince etli tape'],
    [3.8, 'Jain / Rivulis', 'Orta et kalinligi'],
    [6.2, 'Netafim / premium tape', 'Agir saha sartlarina uygun']
  ),
  'Bahce damla boru': makePriceRecord(
    'm',
    'medium',
    [4.2, 'Panplast / Eurodrip giris', 'Standart cok yillik inline'],
    [8.2, 'Jain / Rivulis', 'PC veya kalin etli cok yillik'],
    [15.8, 'Netafim / premium', 'PC+AS / cok yillik ust segment']
  ),
  'Bag damla laterali': makePriceRecord(
    'm',
    'medium',
    [4.0, 'Panplast / Eurodrip giris', 'Bag icin ekonomik latera'],
    [7.8, 'Jain / Rivulis', 'Daha saglam cok yillik latera'],
    [14.9, 'Netafim premium', 'PC / premium bag laterali']
  ),
  'Kor (deliksiz) PE lateral': makePriceRecord(
    'm',
    'medium',
    [5.0, 'Genel yerli', 'Deliksiz PE lateral'],
    [8.8, 'Firat / Kuzeyboru', 'Kalın etli PE lateral'],
    [16.5, 'Premium PE100 RC', 'Uzun omurlu premium lateral']
  ),
  'Buton damlatici': makePriceRecord(
    'adet',
    'low',
    [4.0, 'Yerli / genel marka', 'Standart online damlatici'],
    [9.0, 'Netafim / Rivulis giris', 'Daha dengeli debi'],
    [18.0, 'Netafim / premium PC', 'Basinç ayarli premium buton']
  ),
  'Mikro-yagmurlama fiskiyesi': makePriceRecord(
    'adet',
    'medium',
    [18, 'Yerli / genel marka', 'Standart mikro sprinkler'],
    [45, 'Jain / Rivulis', 'Daha stabil dagitim'],
    [95, 'Netafim / Senninger', 'Reguleli premium mikro sprinkler']
  ),
  'Sanzimanli buyuk tabanca': makePriceRecord(
    'adet',
    'high',
    [4200, 'Yuzeyak / yerli', 'Giris sinifi tabanca'],
    [8200, 'DuCaR / orta-ust', 'Dayanikli sahada kullanilan orta sinif'],
    [18500, 'Nelson / Sime', 'Premium ithal tabanca']
  ),
  'Fiskiye baglanti aparati': makePriceRecord(
    'adet',
    'low',
    [70, 'Genel yerli', 'Basit baglanti seti'],
    [150, 'Firat / yerli premium', 'Saglam baglanti seti'],
    [280, 'Premium ithal', 'Daha uzun omurlu aparat']
  ),
  'Yuzey dagitim hatti': makePriceRecord(
    'm',
    'medium',
    [18, 'Yerli boru/hortum', 'Salma sulama dagitim hattı'],
    [32, 'Firat / dayanıklı PE', 'Daha kalin etli dagitim hatti'],
    [48, 'Premium saha hortumu', 'Agir hizmet dagitim hatti']
  ),
  'Yuzey kontrol vanasi': makePriceRecord(
    'adet',
    'medium',
    [700, 'Genel yerli', 'Manuel hat vanasi'],
    [1500, 'Armas / Dogus', 'Metal govde hat vanasi'],
    [2800, 'Bermad / premium', 'Dayanikli kontrol vanasi']
  ),
  'Manifold / kollektor': makePriceRecord(
    'adet',
    'medium',
    [1600, 'Yerli imalat', 'Standart dagitim kollektoru'],
    [3500, 'Firat / atelye premium', 'Daha saglam kollektor seti'],
    [7200, 'Paslanmaz / premium', 'Akis ve servis kolayligi yuksek kollektor']
  ),
  'Gubre tanki / venturi': makePriceRecord(
    'set',
    'medium',
    [2800, 'Yerli venturi set', 'Manuel venturi / tank'],
    [6500, 'Armas / Netafim giris', 'Daha duzenli gubreleme seti'],
    [17000, 'Netafim / Dosatron giris', 'Yuksek hassasiyetli set']
  ),
  'Servis vana grubu': makePriceRecord(
    'adet',
    'medium',
    [850, 'Yerli set', 'Servis vana + rakor seti'],
    [1800, 'Armas / Dogus', 'Metal destekli servis grubu'],
    [3200, 'Premium set', 'Dayanikli servis grubu']
  ),
  'Gubreleme unitesi': makePriceRecord(
    'set',
    'high',
    [4500, 'Venturi / yerli set', 'Temel manuel gubreleme'],
    [12000, 'Armas / Netafim giris', 'Yari otomatik gubreleme'],
    [45000, 'Netafim / Dosatron / premium', 'Akilli dozajlama ve sensorlu set']
  ),
  'Sira vanasi': makePriceRecord(
    'adet',
    'medium',
    [900, 'Yerli set', 'Standart sira vanasi'],
    [2000, 'Armas / Dogus', 'Daha saglam vana seti'],
    [3800, 'Premium vana', 'Uzaktan kontrole uygun vana']
  ),
  'Basinc regulasyon grubu': makePriceRecord(
    'set',
    'medium',
    [3500, 'Yerli set', 'Regulator + manometre seti'],
    [8500, 'Netafim / Senninger', 'Daha stabil basinc grubu'],
    [18000, 'Premium set', 'Yuksek hassasiyetli regülasyon']
  ),
  'Blok vana grubu': makePriceRecord(
    'adet',
    'medium',
    [1100, 'Yerli set', 'Blok ayirma seti'],
    [2400, 'Armas / Dogus', 'Metal govde grup'],
    [4500, 'Premium set', 'Uzun omurlu blok vanasi']
  ),
  'Kum filtre': makePriceRecord(
    'set',
    'high',
    [6500, 'Plas / yerli manuel', 'Manuel kum filtre seti'],
    [16000, 'Armas / metal govde', 'Metal govde yuksek debi seti'],
    [48000, 'Amiad / Azud / premium', 'Tam otomatik ters yikamali sistem baz']
  ),
  'Disk filtre': makePriceRecord(
    'set',
    'high',
    [3200, 'Yerli plastik', 'Manuel disk filtre'],
    [7200, 'Armas / yerli metal/plastik premium', 'Yari otomatik disk filtre'],
    [18000, 'Amiad / Azud', 'Premium disk filtre sistemi']
  ),
  'Kuresel vana': makePriceRecord(
    'adet',
    'medium',
    [450, 'Plastik / yerli', 'Standart manuel kuresel vana'],
    [950, 'Armas / Dogus', 'Daha saglam metal destekli vana'],
    [1800, 'Premium', 'Premium servis vanasi']
  ),
  'Kelebek vana': makePriceRecord(
    'adet',
    'medium',
    [1200, 'Yerli giris', 'Giris segment kelebek vana'],
    [3200, 'Armas / Dogus Vana', 'Pik dokum kelebek vana'],
    [6500, 'Bermad / premium', 'Paslanmaz disk premium vana']
  ),
  'Manometre': makePriceRecord(
    'adet',
    'low',
    [220, 'Genel yerli', 'Temel gliserinli manometre'],
    [480, 'Wika / Kael giris', 'Daha saglam manometre'],
    [900, 'Wika / premium', 'Paslanmaz premium manometre']
  ),
  'Basinc regulatoru': makePriceRecord(
    'adet',
    'medium',
    [1800, 'Genel yerli', 'Temel basinc dusurucu'],
    [4200, 'Netafim / Senninger', 'Daha stabil basinç regulasyonu'],
    [9800, 'Bermad / premium', 'Yuksek hassasiyetli PRV']
  ),
  'Debimetre': makePriceRecord(
    'adet',
    'high',
    [2500, 'Mekanik sayaç', 'Pervaneli mekanik sayaç'],
    [6500, 'Woltman / yerli premium', 'Woltman tip mekanik sayaç'],
    [18000, 'Ultrasonik premium', 'Dijital cikisli ultrasonik debimetre']
  ),
  'Ana salter / giris izolasyonu': makePriceRecord(
    'adet',
    'medium',
    [1800, 'Chint / Sigma', 'Temel ana salter'],
    [3200, 'Siemens / Schneider Easy', 'Daha uzun omurlu salter'],
    [6200, 'ABB / Schneider TeSys', 'Premium giris izolasyonu']
  ),
  'Motor koruma salteri (tms)': makePriceRecord(
    'adet',
    'medium',
    [1300, 'Chint / Sigma', 'Temel TMS'],
    [2400, 'Siemens / Schneider', 'Daha kararlı TMS'],
    [4500, 'ABB / Eaton', 'Premium motor koruma']
  ),
  'Faz koruma rolesi': makePriceRecord(
    'adet',
    'medium',
    [900, 'Genel yerli', 'Temel faz koruma'],
    [1800, 'Entes / Kael', 'Daha guvenli faz koruma'],
    [3200, 'Lovato / ABB', 'Premium faz ve gerilim koruma']
  ),
  'Kacak akim koruma rolesi (rcd/rccb)': makePriceRecord(
    'adet',
    'medium',
    [1200, 'Sigma / Chint', 'Temel RCD'],
    [2200, 'Siemens / Schneider', 'Daha iyi kesme kapasitesi'],
    [4200, 'ABB / Eaton', 'Premium RCCB']
  ),
  'Klemens / kablo pabucu seti': makePriceRecord(
    'set',
    'low',
    [350, 'Genel yerli', 'Temel baglanti sarfi'],
    [900, 'Weidmuller / Klemsan', 'Daha kaliteli terminal seti'],
    [1800, 'Premium', 'Premium baglanti sarfi']
  ),
  'Topraklama paketi': makePriceRecord(
    'set',
    'medium',
    [3500, 'Yerli set', 'Bakir kapli cubuk + bar seti'],
    [6500, 'OBO / nitelikli yerli', 'Daha guvenli topraklama seti'],
    [12000, 'OBO / DEHN / premium', 'Premium topraklama ve SPD uyumlu set']
  ),
  'Solar panel': makePriceRecord(
    'W',
    'high',
    [9.8, 'Lexron / Tommatech / giris', 'Mono-PERC giris sinifi panel'],
    [11.8, 'HT Solar / CW Enerji / Smart Solar', 'Tier-1 mono half-cut / TOPCon giris'],
    [14.5, 'Jinko / Trina / Panasonic', 'N-Type TOPCon bifacial premium']
  ),
  'Solar pompa inverteri': makePriceRecord(
    'kW',
    'high',
    [2200, 'Mexxsun / Frecon / Tescom', 'Ekonomik solar pompa surucusu'],
    [3400, 'INVT / Tommatech', 'Daha yuksek MPPT verimi'],
    [5900, 'Huawei / SMA / ABB', 'Premium uzaktan izlenebilir surucu']
  ),
  'Solar DC kablo': makePriceRecord(
    'm',
    'medium',
    [35, 'Genel PV1-F', 'Standart UV dayanimli DC kablo'],
    [55, 'H1Z2Z2-K / orta segment', 'Daha yuksek UV ve sicaklik dayanimli'],
    [85, 'Premium PV kablo', 'Uzun omurlu premium kablo']
  ),
  'DC koruma ekipmanlari': makePriceRecord(
    'set',
    'medium',
    [2200, 'Genel yerli', 'String sigorta + SPD temel set'],
    [4500, 'Noark / Tomzn / orta segment', 'Daha guvenli DC koruma'],
    [8500, 'Phoenix / Citel / ABB', 'Premium DC koruma seti']
  ),
  'Panel tasiyici konstruksiyon': makePriceRecord(
    'kWp',
    'medium',
    [3800, 'Standart galvaniz', '1.5-2.0 mm saha konstruksiyonu'],
    [5500, 'Sicak daldirma galvaniz', '2.5 mm dayanikli konstruksiyon'],
    [8200, 'Aluminyum + premium celik', 'Premium korozyon dayanimli konstruksiyon']
  ),
  'Hibrit kontrol unitesi': makePriceRecord(
    'adet',
    'high',
    [12000, 'Genel hibrit kontrol', 'Temel grid-solar transfer unitesi'],
    [22000, 'Tommatech / INVT uyumlu', 'Daha stabil hibrit kontrol'],
    [42000, 'Huawei / premium', 'Premium akilli hibrit kontrol']
  ),
  'Enerji izleme modulu': makePriceRecord(
    'adet',
    'medium',
    [3500, 'Genel yerli', 'Temel enerji izleme modulu'],
    [7500, 'Tommatech / INVT', 'Bulut izleme destekli'],
    [15000, 'Huawei / SMA', 'Premium uzaktan izleme']
  ),
  'Ana Dagitim Panosu (ADP)': makePriceRecord(
    'adet',
    'high',
    [12000, 'Yerli pano + Chint/Sigma', 'Temel ADP'],
    [22000, 'Siemens / Schneider tabanli', 'Daha guvenli saha panosu'],
    [42000, 'ABB / Schneider premium', 'Premium haberlesmeli ADP']
  ),
  'Pompa panosu': makePriceRecord(
    'adet',
    'high',
    [8500, 'Yerli pano', 'Temel motor kontrol panosu'],
    [14000, 'Siemens / Schneider giris', 'Daha uzun omurlu pano'],
    [26000, 'ABB / premium', 'Premium korumali pano']
  ),
  'Kontaktor': makePriceRecord(
    'adet',
    'medium',
    [850, 'Chint / Sigma', 'Temel kontaktor'],
    [1800, 'Siemens / Schneider', 'Daha iyi kontaktor'],
    [3400, 'ABB / Eaton', 'Premium kontaktor']
  ),
  'Termik role': makePriceRecord(
    'adet',
    'medium',
    [650, 'Chint / Sigma', 'Temel termik role'],
    [1400, 'Siemens / Schneider', 'Daha uzun omurlu role'],
    [2600, 'ABB / Eaton', 'Premium termik role']
  ),
  'NH sigorta seti': makePriceRecord(
    'set',
    'medium',
    [2200, 'Genel yerli', 'Temel NH sigorta seti'],
    [4200, 'Siemens / Schneider', 'Daha guvenli sigorta seti'],
    [7800, 'ABB / Mersen', 'Premium NH set']
  ),
  'Kablo kanali / boru korumasi': makePriceRecord(
    'm',
    'medium',
    [80, 'Yerli HDPE / kanal', 'Standart kablo koruma'],
    [140, 'Galvaniz / kalin etli HDPE', 'Daha dayanikli koruma'],
    [240, 'Premium kanal / boru', 'Agir hizmet koruma']
  ),
  'Sebeke baglanti sigortasi': makePriceRecord(
    'set',
    'medium',
    [1500, 'Genel yerli', 'Temel grid koruma seti'],
    [3000, 'Siemens / Schneider', 'Daha guvenli giris koruma'],
    [5600, 'ABB / Eaton', 'Premium grid giris koruma']
  ),
  'Depo': makePriceRecord(
    'm3',
    'high',
    [4000, 'Plastik / polyester', 'Ekonomik yatay-dikey depo'],
    [6500, 'Galvaniz moduler', 'Daha uzun omurlu moduler depo'],
    [12000, 'Paslanmaz moduler', 'Premium paslanmaz hijyenik depo']
  ),
  'Samandira': makePriceRecord(
    'adet',
    'low',
    [450, 'Genel yerli', 'Mekanik samandira'],
    [900, 'Itimat / orta segment', 'Daha dayanikli samandira'],
    [1800, 'Premium', 'Paslanmaz veya premium set']
  ),
  'Seviye sensoru': makePriceRecord(
    'adet',
    'medium',
    [1200, 'Genel yerli', 'Temel seviye sensoru'],
    [2500, 'Kael / Entes / orta segment', 'Daha guvenli depo sensoru'],
    [5600, 'IFM / premium', 'Premium izleme sensoru']
  ),
  'Otomasyon': makePriceRecord(
    'set',
    'high',
    [8500, 'Zaman roleli temel set', 'Temel otomasyon'],
    [18000, 'Zamanlayici + vana kontrol', 'Yari otomatik sistem'],
    [65000, 'Akilli dozajlama + sensor + uzaktan izleme', 'Tam otomasyonlu premium set']
  ),
  'Zon vanasi': makePriceRecord(
    'adet',
    'high',
    [450, 'Manuel vana', 'Ekonomik zon ayirma vanasi'],
    [1200, 'Metal govde vana', 'Daha uzun omurlu zon vanasi'],
    [3500, 'Solenoid vana', '24VAC otomasyonlu zon vanasi']
  ),
  'Zon kollektoru': makePriceRecord(
    'set',
    'medium',
    [2800, 'Yerli imalat', 'Temel zon kollektoru'],
    [5500, 'Daha saglam manifold seti', 'Metal destekli zon kollektoru'],
    [9800, 'Premium set', 'Paslanmaz / premium kollektoru']
  )
};

(function addDynamicPriceData(){
  const hdpeTable = {
    32:[12,20,32],
    40:[15,24,38],
    50:[22,34,50],
    63:[30,48,72],
    75:[40,67,100],
    90:[58,95,145],
    110:[80,130,200],
    125:[108,170,255],
    140:[138,215,320],
    160:[175,275,410],
    180:[220,340,500],
    200:[270,410,610],
    225:[338,510,750]
  };
  const pvcTable = {
    32:[10,16,24],
    40:[12,18,28],
    50:[18,28,42],
    63:[26,40,60],
    75:[34,52,78],
    90:[45,68,102],
    110:[60,92,138],
    125:[78,118,176],
    140:[98,148,220],
    160:[130,190,285],
    180:[165,235,350],
    200:[210,295,430],
    225:[265,365,520]
  };
  const mainCableTable = {
    '4x6':[70,108,138],
    '4x10':[112,138,192],
    '4x16':[131,156,282],
    '4x25':[203,239,444],
    '4x35':[245,279,547],
    '4x50':[332,380,734]
  };
  const pumpCableTable = {
    '3x2.5':[35,50,75],
    '3x4':[50,72,107],
    '3x6':[62,89,138],
    '3x10':[90,128,192],
    '3x16':[132,156,283],
    '3x25':[203,239,444]
  };

  Object.keys(hdpeTable).forEach(function(size){
    const row = hdpeTable[size];
    FIYAT_DATA_DETAYLI['HDPE ana boru DN'+size] = makePriceRecord(
      'm',
      'medium',
      [row[0], 'Poelsan/Erhas/Plas', 'PE100 giris / PN6-8'],
      [row[1], 'Kuzeyboru/Firat/Dizayn', 'Orijinal PE100 / PN10'],
      [row[2], 'Wavin/Pipelife/GF', 'PE100 RC / PN16']
    );
  });

  Object.keys(pvcTable).forEach(function(size){
    const row = pvcTable[size];
    FIYAT_DATA_DETAYLI['PVC alternatif DN'+size] = makePriceRecord(
      'm',
      'medium',
      [row[0], 'Yerli PVC giris', 'Standart saha tipi PVC'],
      [row[1], 'Firat / Dizayn', 'Kaliteli PVC basinc borusu'],
      [row[2], 'Premium PVC / ithal', 'Daha yuksek basinç sinifi']
    );
  });

  Object.keys(mainCableTable).forEach(function(size){
    const row = mainCableTable[size];
    FIYAT_DATA_DETAYLI['Ana kolon kablosu '+size] = makePriceRecord(
      'm',
      'high',
      [row[0], 'Oznur / HES', 'NYY / NAYY saha kablosu'],
      [row[1], 'HES / Oznur premium', 'Daha dengeli iletken kalite'],
      [row[2], 'Prysmian / LSZH premium', 'N2XH / premium iletken']
    );
  });

  Object.keys(pumpCableTable).forEach(function(size){
    const row = pumpCableTable[size];
    FIYAT_DATA_DETAYLI['Dalgic pompa kolon kablosu '+size] = makePriceRecord(
      'm',
      'high',
      [row[0], 'TTR / yerli standart', 'Temel kuyu ici kablo'],
      [row[1], 'Yerli üretici', 'Daha saglam kolon kablosu'],
      [row[2], 'Kauçuk H07RN8-F tipi', 'Kauçuk / premium dalgic kablo']
    );
  });
})();

const YATIRIM_INFO_ONLY_PATTERNS = [
  /^nozul capi$/,
  /^damlatici araligi$/,
  /^(bitki|agac|omca) basina damlatici$/,   // adet bilgisi (ör. ağaç başına 2); damlatıcı fiyatı damla borusunda
  /^lateral sayisi$/,
  /^damlatici sayisi$/,
  /^pompa dis payi$/,
  /^(bitki|agac|omca) basina buton damlatici$/,
  // Kolektörün T parçası, rakor ve küresel vanası kendi satırlarında zon sayısına göre fiyatlanır.
  /^zon kolektoru$/
];

function normalizePriceText(value){
  return String(value == null ? '' : value)
    .toLowerCase()
    .replace(/[ç]/g,'c')
    .replace(/[ğ]/g,'g')
    .replace(/[ı]/g,'i')
    .replace(/[ö]/g,'o')
    .replace(/[ş]/g,'s')
    .replace(/[ü]/g,'u')
    .replace(/[â]/g,'a')
    .replace(/[î]/g,'i')
    .replace(/[û]/g,'u')
    .replace(/[×]/g,'x')
    .replace(/[–—]/g,'-')
    .replace(/[^a-z0-9]+/g,' ')
    .trim();
}

function parseBomQuantity(raw){
  const text = String(raw == null ? '' : raw).replace(/\s+/g,' ').trim();
  const match = text.match(/-?\d+(?:[.,]\d+)?/);
  if(!match) return 0;
  return parseFloat(match[0].replace(',','.')) || 0;
}

/* Fiyat kademeleri (12.12.2026, burak): sondaki "ucuz mu uzun ömürlü mü" sorusu kalktı. Her teklif üç kademede fiyatlanır:
   Ekonomik = Çin / Tayvan menşeli ürünler; Standart = Avrupa menşeli ürünler; Uzun ömür paketi = Standart + elzem olmayan,
   fiyatı artıran ama ömrü uzatan ekler (item.paket: yumuşak yol verici, AC parafudr, dV/dt filtresi, enerji izleme).
   Kaynaklı kayıtta kademeye özel ürün `anahtar@ekonomik` / `anahtar@kaliteli` ile tutulur; yoksa ortak kayıt kullanılır ve
   menşei kademeye uymuyorsa satır "kademeUyumsuz" işaretlenir (fiyat kanıtlı ama marka kademeye ait değil). */
const FIYAT_KADEMELERI = {
  ekonomik:{id:'ekonomik', ad:'Ekonomik', mensei:'Çin / Tayvan', menseiMetni:'Fiyat öncelikli, karma menşe', menseiKod:'cin', profil:'maliyet', not:'Çin / Tayvan menşeli, işlevsel ürünler (ör. Chint, Frecon, INVT, Mexxsun).'},
  kaliteli:{id:'kaliteli', ad:'Standart', mensei:'Avrupa', menseiMetni:'Avrupa ve Türkiye menşeli', menseiKod:'avrupa', profil:'uzunomur', not:'Avrupa menşeli ürünler (ör. Lovato, Schneider, Legrand, ABB).'},
  uzunomur:{id:'uzunomur', ad:'Uzun ömür paketi', mensei:'Avrupa + ekler', menseiMetni:'Avrupa ve Türkiye menşeli + ekler', menseiKod:'avrupa', profil:'uzunomur', paket:true, not:'Standart kademe + ön hesapta zorunlu çıkmayan ekler (yumuşak yol verici, AC parafudr, dV/dt filtresi, enerji izleme). Zorunlu çıkan ek her kademeye girer.'}
};
const FIYAT_KADEME_SIRASI = ['ekonomik', 'kaliteli', 'uzunomur'];
function fiyatKademesi(){ return FIYAT_KADEMELERI[S.fiyatKademe] ? S.fiyatKademe : 'kaliteli'; }
function kademeKayit(pk){
  const k = FIYAT_KADEMELERI[fiyatKademesi()], tk = k.id === 'uzunomur' ? 'kaliteli' : k.id;
  const v = SOURCED_PRICES[pk + '@' + tk];
  if(v) return {rec:v, key:pk + '@' + tk, uyumsuz:false};
  const rec = SOURCED_PRICES[pk];
  return {rec, key:pk, uyumsuz:!!(rec && rec.mensei && rec.mensei !== k.menseiKod && rec.mensei !== 'ortak')};
}
// Kademeye özel ürün (ör. Ekonomik'te Chint) seçildiyse özellik metnindeki ilk parça (marka + model) o ürünle değişir; teknik istek kısmı kalır.
function kademeSpec(spec, urun){
  spec = spec || '';
  if(!urun) return spec;
  const i = spec.indexOf(' · ');
  return urun + (i >= 0 ? spec.slice(i) : '');
}
function kademeNotu(kk){ return kk.uyumsuz ? ' · ' + FIYAT_KADEMELERI[fiyatKademesi()].ad + ' kademesi (' + FIYAT_KADEMELERI[fiyatKademesi()].mensei + ') için ayrı ürün fiyatı yok; bu ürünün fiyatı kullanıldı' : ''; }
function getInvestmentProfile(){
  // Fiyat profili yalnız fiyat kademesinden (seçilmemişse Standart). Gizli öncelik sorusu fiyatı değiştirmez (12.12 toplu denetim).
  if(typeof FIYAT_KADEMELERI !== 'undefined') return YATIRIM_PROFILLERI[FIYAT_KADEMELERI[fiyatKademesi()].profil];
  const hasCost = typeof isMaliyetMode === 'function' && isMaliyetMode();
  const hasLong = typeof isUzunOmurMode === 'function' && isUzunOmurMode();
  const hasEff = typeof isVerimliMode === 'function' && isVerimliMode();
  if(hasCost) return YATIRIM_PROFILLERI.maliyet;
  if(hasLong && hasEff) return YATIRIM_PROFILLERI.karma;
  if(hasEff) return YATIRIM_PROFILLERI.verimli;
  return YATIRIM_PROFILLERI.uzunomur;
}

function resolveInvestmentSegment(item, profile){
  if(!profile || profile.id === 'maliyet' || profile.id === 'uzunomur' || profile.id === 'verimli'){
    return profile ? profile.id : 'uzunomur';
  }
  const cat = normalizePriceText(item && item.category);
  if(cat === 'elektrik ve enerji' || cat === 'sulama dagitim sistemi' || cat === 'opsiyonel ekipmanlar'){
    return 'verimli';
  }
  return 'uzunomur';
}

function parseCableSectionToken(source, coreCount){
  const text = String(source || '').replace(/×/g,'x').replace(/,/g,'.');
  const match = text.match(new RegExp('\\b' + coreCount + '\\s*x\\s*(\\d+(?:\\.\\d+)?)', 'i'));
  return match ? coreCount + 'x' + match[1] : '';
}

function isInfoOnlyMaterial(material){
  const normalized = normalizePriceText(material);
  return YATIRIM_INFO_ONLY_PATTERNS.some(function(pattern){ return pattern.test(normalized); });
}

function resolveInvestmentKey(item){
  const materialRaw = String(item && item.material || '');
  const noteRaw = String(item && item.note || '');
  const material = normalizePriceText(materialRaw);

  if(!material || isInfoOnlyMaterial(materialRaw)) return null;

  let match = material.match(/^hdpe ana boru(?: dn)? (\d+)/);
  if(match) return 'HDPE ana boru DN' + match[1];

  match = material.match(/^pvc (?:alternatif|ana boru)(?: dn)? (\d+)/);
  if(match) return 'PVC alternatif DN' + match[1];

  if(material.indexOf('ana kolon kablosu') === 0){
    const mainSection = parseCableSectionToken(materialRaw, 4);
    return mainSection ? 'Ana kolon kablosu ' + mainSection : 'Ana kolon kablosu 4x16';
  }

  if(material.indexOf('kolon enerji kablosu') === 0){
    const section = parseCableSectionToken(noteRaw || materialRaw, 4) || parseCableSectionToken(materialRaw, 4);
    if(section) return 'Ana kolon kablosu ' + section;
    const pumpSection = parseCableSectionToken(noteRaw, 3);
    return 'Dalgic pompa kolon kablosu ' + (pumpSection || 'özel kesit');
  }

  if(material === 'dalgic pompa kolon kablosu'){
    const section = parseCableSectionToken(noteRaw || materialRaw, 3);
    return section ? 'Dalgic pompa kolon kablosu ' + section : 'Dalgic pompa kolon kablosu özel kesit';
  }

  const aliasMap = [
    ['dalgic pompa','Dalgic pompa'],
    ['check valve cekvalf','Check valve (cekvalf)'],
    ['kuru calisma koruma','Kuru calisma koruma'],
    ['seviye elektrodu','Seviye elektrodu'],
    ['dirsek','Dirsek'],
    ['t parcasi','T parcasi'],
    ['reduksiyon','Reduksiyon'],
    ['rakor','Rakor'],
    ['flans','Flans'],
    ['sprinkler baglanti aparati','Sprinkler baglanti aparati'],
    ['fiskiye baglanti aparati','Fiskiye baglanti aparati'],
    ['peyzaj sprinkler basligi','Sprinkler basligi'],
    ['sprinkler','Sprinkler basligi'],
    ['lateral boru','Lateral boru'],
    ['vana kutusu','Vana kutusu'],
    ['solenoid vana','Solenoid vana'],
    ['bahce damla boru','Bahce damla boru'],
    ['bag damla laterali','Bag damla laterali'],
    ['sebze damla boru','Sebze damla boru'],
    ['ozel duzen damla hatti','Damla boru'],
    ['damla boru','Damla boru'],
    ['kor deliksiz pe lateral','Kor (deliksiz) PE lateral'],
    ['buton damlatici online basinc ayarli','Buton damlatici'],
    ['buton damlatici','Buton damlatici'],
    ['agac alti mikro yagmurlama fiskiyesi','Mikro-yagmurlama fiskiyesi'],
    ['asma alti mikro yagmurlama fiskiyesi','Mikro-yagmurlama fiskiyesi'],
    ['seyrek bahce mikro yagmurlama fiskiyesi','Mikro-yagmurlama fiskiyesi'],
    ['mikro yagmurlama','Mikro-yagmurlama fiskiyesi'],
    ['sanzimanli buyuk tabanca','Sanzimanli buyuk tabanca'],
    ['yuzey dagitim hatti','Yuzey dagitim hatti'],
    ['yuzey kontrol vanasi','Yuzey kontrol vanasi'],
    ['manifold kollektor','Manifold / kollektor'],
    ['gubre tanki venturi','Gubre tanki / venturi'],
    ['servis vana grubu','Servis vana grubu'],
    ['gubreleme unitesi','Gubreleme unitesi'],
    ['sira vanasi','Sira vanasi'],
    ['basinc regulasyon grubu','Basinc regulasyon grubu'],
    ['blok vana grubu','Blok vana grubu'],
    ['kum filtre','Kum filtre'],
    ['disk filtre','Disk filtre'],
    ['kuresel vana','Kuresel vana'],
    ['kelebek vana','Kelebek vana'],
    ['manometre','Manometre'],
    ['basinc regulatoru','Basinc regulatoru'],
    ['debimetre','Debimetre'],
    ['ana salter giris izolasyonu','Ana salter / giris izolasyonu'],
    ['motor koruma salteri tms','Motor koruma salteri (tms)'],
    ['faz koruma rolesi','Faz koruma rolesi'],
    ['kacak akim koruma rolesi rcd rccb','Kacak akim koruma rolesi (rcd/rccb)'],
    ['klemens kablo pabucu seti','Klemens / kablo pabucu seti'],
    ['topraklama paketi zorunlu','Topraklama paketi'],
    ['topraklama paketi','Topraklama paketi'],
    ['solar panel','Solar panel'],
    ['solar pompa inverteri','Solar pompa inverteri'],
    ['solar dc kablo','Solar DC kablo'],
    ['dc koruma ekipmanlari string sigorta parafudr','DC koruma ekipmanlari'],
    ['panel tasiyici konstruksiyon','Panel tasiyici konstruksiyon'],
    ['hibrit kontrol unitesi','Hibrit kontrol unitesi'],
    ['enerji izleme modulu','Enerji izleme modulu'],
    ['ana dagitim panosu adp','Ana Dagitim Panosu (ADP)'],
    ['pompa panosu','Pompa panosu'],
    ['kontaktor','Kontaktor'],
    ['termik role','Termik role'],
    ['nh sigorta seti giris motor','NH sigorta seti'],
    ['kablo kanali boru korumasi','Kablo kanali / boru korumasi'],
    ['sebeke baglanti sigortasi','Sebeke baglanti sigortasi'],
    ['depo','Depo'],
    ['samandira','Samandira'],
    ['seviye sensoru','Seviye sensoru'],
    ['otomasyon','Otomasyon'],
    ['zon vanasi','Zon vanasi'],
    ['zon kollektoru','Zon kollektoru']
  ];

  for(let i=0;i<aliasMap.length;i++){
    const alias = aliasMap[i][0];
    const key = aliasMap[i][1];
    if(material.indexOf(alias) !== -1) return key;
  }

  return null;
}

function resolveInvestmentQuantity(key, item, scenario){
  const count = item.amount ?? parseBomQuantity(item.quantity);
  if(!(count > 0)) return 0;
  if(key === 'Dalgic pompa'){
    return Math.max(1, Number(scenario && scenario.secPompGuc) || 0) * count;
  }
  if(key === 'Solar panel'){
    return scenario.toplamP * scenario.pW;
  }
  if(key === 'Solar pompa inverteri'){
    return (Number(scenario && scenario.invKW) || Number(scenario && scenario.secPompGuc) || 0) * count;
  }
  if(key === 'Panel tasiyici konstruksiyon'){
    return scenario.toplamP * scenario.pW / 1000;
  }
  if(key === 'Depo'){
    return count;
  }
  return count;
}

function resolveInvestmentMultiplier(key, item, scenario){
  const flow = Number(scenario && scenario.saatlikSis) || 0;
  const pumpKw = Number(scenario && scenario.secPompGuc) || 0;
  const boreMm = Number(scenario && scenario.boru && scenario.boru.d_mm) || 0;

  if(key === 'Kum filtre' || key === 'Disk filtre' || key === 'Debimetre'){
    return Math.min(2.4, Math.max(0.75, flow / 22 || 1));
  }
  if(key === 'Basinc regulatoru' || key === 'Basinc regulasyon grubu'){
    return Math.min(1.8, Math.max(0.9, (Number(scenario && scenario.hatBasiBar) || 3) / 3));
  }
  if(key === 'Kelebek vana'){
    if(boreMm >= 160) return 1.45;
    if(boreMm >= 110) return 1.15;
    return 0.9;
  }
  if(key === 'Kuresel vana'){
    if(boreMm >= 110) return 1.2;
  }
  if(key === 'Ana Dagitim Panosu (ADP)' || key === 'Pompa panosu' || key === 'Motor koruma salteri (tms)' || key === 'Kontaktor' || key === 'Termik role' || key === 'NH sigorta seti'){
    return Math.min(2.6, Math.max(0.85, pumpKw / 7.5 || 1));
  }
  return 1;
}

function resolveVolatilityRange(record, item){
  const base = {
    low: { low: 0.95, high: 1.07 },
    medium: { low: 0.92, high: 1.11 },
    high: { low: 0.88, high: 1.18 }
  }[record && record.volatility || 'medium'] || { low: 0.92, high: 1.11 };
  let low = base.low;
  let high = base.high;
  if(item && item.approx){
    low -= 0.02;
    high += 0.04;
  }
  if(item && item.survey){
    low -= 0.04;
    high += 0.08;
  }
  return {
    low: Math.max(0.72, low),
    high: Math.max(1.02, high)
  };
}

function roundInvestmentValue(value){
  const amount = Number(value) || 0;
  if(amount >= 1000000) return Math.round(amount / 10000) * 10000;
  if(amount >= 250000) return Math.round(amount / 5000) * 5000;
  if(amount >= 50000) return Math.round(amount / 2500) * 2500;
  return Math.round(amount / 1000) * 1000;
}

function roundDisplayInvestmentValue(value){
  const amount = Number(value) || 0;
  if(amount >= 200000) return Math.round(amount / 10000) * 10000;
  if(amount >= 50000) return Math.round(amount / 5000) * 5000;
  return Math.round(amount / 1000) * 1000;
}

function formatInvestmentTl(value){
  return Math.round(Number(value) || 0).toLocaleString('tr-TR') + ' TL';
}

function formatInvestmentRange(low, high){
  const lo = roundInvestmentValue(low);
  const hi = roundInvestmentValue(Math.max(high, low));
  if(!(lo > 0) && !(hi > 0)) return 'Kesif sonrasi netlesir';
  if(Math.abs(hi - lo) <= Math.max(5000, lo * 0.04)){
    return '~ ' + formatInvestmentTl((lo + hi) / 2);
  }
  return formatInvestmentTl(lo) + ' - ' + formatInvestmentTl(hi);
}

function getSeasonMonthsForInvestment(){
  const selected = (typeof getSelectedProduct === 'function' ? getSelectedProduct() : null) || PRODUCT_LIBRARY[S.urunTip] || BITKI[S.urunTip];
  const sezon = Number(selected && selected.sezon) || 4;
  return Math.max(2.5, sezon);
}

function isPaybackEnergyItem(item){
  const material = normalizePriceText(item && item.material);
  if(!material) return false;
  return material === 'solar panel' ||
    material === 'solar pompa inverteri' ||
    material === 'solar dc kablo' ||
    material.indexOf('dc koruma ekipmanlari') === 0 ||
    material === 'panel tasiyici konstruksiyon' ||
    material === 'hibrit kontrol unitesi' ||
    material === 'enerji izleme modulu';
}

function buildPaybackModel(scenario, energyLow, energyHigh){
  const systemPref = String(S.sistemTercih || '').toLowerCase();
  if(systemPref === 'sebeke'){
    return {
      available: false,
      title: 'Enerji yatiriminin geri donusu',
      body: 'Sadece sebeke senaryosunda sahada enerji uretimi olmadigi icin geri donus suresi hesaplanmadi.'
    };
  }
  if(!(energyLow > 0) || !(energyHigh > 0)){
    return {
      available: false,
      title: 'Enerji yatiriminin geri donusu',
      body: 'Geri donus hesabi icin ayristirilabilir gunes / hibrit enerji paketi bulunamadi.'
    };
  }

  const seasonMonths = getSeasonMonthsForInvestment();
  const seasonDays = Math.max(75, Math.round(seasonMonths * 30));
  const pumpKw = Math.max(0, Number(scenario && scenario.secPompGuc) || 0) * Math.max(1, Number(scenario && scenario.nKuyu) || 1);
  const hoursPerDay = Math.max(1, Number(scenario && scenario.sSure) || Number(S.calismaSure) || 8);
  const annualKwh = pumpKw * hoursPerDay * seasonDays;
  if(!(annualKwh > 0)){
    return {
      available: false,
      title: 'Enerji yatiriminin geri donusu',
      body: 'Yillik enerji tuketimi yeterli olcumde hesaplanamadigi icin amortisman suresi olusturulamadi.'
    };
  }

  let solarShareLow = 0.45;
  let solarShareHigh = 0.72;
  let shareNote = 'Hibrit sistemde gun ici yuk paylasimi icin yaklasik %45-%72 gunes karsilama payi kabul edildi.';
  if(systemPref === 'solar' || systemPref === 'gunes'){
    solarShareLow = 0.82;
    solarShareHigh = 0.97;
    shareNote = 'Sadece gunes senaryosunda saha ve hava kosullarina gore yaklasik %82-%97 net enerji karsilama payi kabul edildi.';
  }

  const annualSaveLow = annualKwh * YATIRIM_REFERANS_2026.electricTariffTlKwh * solarShareLow;
  const annualSaveHigh = annualKwh * YATIRIM_REFERANS_2026.electricTariffTlKwh * solarShareHigh;
  if(!(annualSaveLow > 0) || !(annualSaveHigh > 0)){
    return {
      available: false,
      title: 'Enerji yatiriminin geri donusu',
      body: 'Enerji tasarrufu bandi olusturulamadi.'
    };
  }

  const yearsLow = energyLow / annualSaveHigh;
  const yearsHigh = energyHigh / annualSaveLow;
  const seasonLow = yearsLow * 12 / seasonMonths;
  const seasonHigh = yearsHigh * 12 / seasonMonths;
  const basisText = formatInvestmentRange(energyLow, energyHigh);

  return {
    available: true,
    title: 'Enerji yatiriminin geri donusu',
    yearsLow: Math.max(0.6, yearsLow),
    yearsHigh: Math.max(yearsLow, yearsHigh),
    seasonLow: Math.max(1, seasonLow),
    seasonHigh: Math.max(seasonLow, seasonHigh),
    annualSaveLow: annualSaveLow,
    annualSaveHigh: annualSaveHigh,
    annualKwh: annualKwh,
    basisLow: roundInvestmentValue(energyLow),
    basisHigh: roundInvestmentValue(energyHigh),
    basisText: basisText,
    note: 'Bu sure toplam sulama altyapisinin degil, yalniz gunes / hibrit enerji paketinin yaklasik geri donusudur. ' + shareNote + ' Elektrik birim maliyeti icin 04 Nisan 2026 donemi tarimsal sulama tarifesi (~4,37 TL/kWh, vergi haric) referans alindi.'
  };
}

function buildInvestmentConfidence(summary, coverage){
  let level = 'medium';
  let badge = 'On kesif seviyesi';
  let text = 'BOM kalemlerinin buyuk kismi fiyatlandi; marka tercihi ve saha kosullari ust bandi etkiler.';

  if(coverage >= 0.92 && !summary.unpricedCore.length){
    level = 'high';
    badge = '2026 piyasa ortalamasi';
    text = 'Ana sistem kalemleri fiyatlandigi icin son kullaniciya guvenli bir aralik verilebilir.';
  } else if(coverage < 0.8 || summary.unpricedCore.length >= 3){
    level = 'low';
    badge = 'Saha teyidi agirlikli';
    text = 'Bir kisim temel kalem marka veya cap secimine gore genis bandda kaldigi icin aralik korumali tutuldu.';
  }

  return {
    level: level,
    badge: badge,
    text: text,
    coveragePct: Math.round((coverage || 0) * 100)
  };
}

const PE_PIPE_QUOTES = {
  maliyet: {32:36.43,40:53.16,50:81.83,63:129.57,75:184.79,90:264.88},
  uzunomur: {32:52.25,40:78.51,50:124.47,63:195.07,75:273.41,90:390.72}
};
const KDV_ORANI = 0.20;
function kdvHaric(dahil){ return money(dahil / (1 + KDV_ORANI)); }

// Kaynaklı tablo kademeleri (10.12.2026 kontrol). Perakende fiyattan aşağı inilmez: GES tedarikçisi olmadığı için
// alış perakendeden yapılır. Döviz bazlı kalemler (FX_ITEMS) bu TL fiyatın FX_BASE kurundaki USD karşılığıyla taşınır.
(function setSourcedTiers(){
  const set = (key, seg, fiyat, kaynak, url) => Object.assign(FIYAT_DATA_DETAYLI[key][seg], {fiyat, kaynak, url, tarih:'2026-12-10'});
  set('Solar panel', 'maliyet', money(kdvHaric(7306.85) / 550), 'Gezegen Solar 10.12.2026 · Gazioğlu Solar 550 W half-cut PERC · 7.306,85 TL KDV dahil → KDV hariç ÷ 550 W · teyit edin',
    'https://www.gezegensolar.com/monokristal-half-cut-gunes-panelleri');
  set('Solar panel', 'uzunomur', money(kdvHaric(8950.69) / 550), 'Gezegen Solar 10.12.2026 · Gezegen Solar 550 W half-cut · 8.950,69 TL KDV dahil → KDV hariç ÷ 550 W · teyit edin',
    'https://www.gezegensolar.com/monokristal-half-cut-gunes-panelleri');
  set('Solar pompa inverteri', 'maliyet', money(kdvHaric(16779) / 5.5), 'Akakçe en ucuz satıcı 10.12.2026 · Frecon 5,5 kW trifaze solar sulama sürücüsü · 16.779 TL KDV dahil → KDV hariç ÷ 5,5 kW · teyit edin',
    'https://www.akakce.com/solar-surucu.html');
})();

/* ── KABLO FİYATLARI (TL/m, KDV HARİÇ) ─────────────────────────────────────────────────────────
   Eşleştirme yalnız yapısal alanla yapılır: tip + damar + kesit + iletken. Tam eşleşme yoksa
   kalem "fiyat bekleniyor" olur; başka bir kablo fiyatı sessizce kullanılmaz.
   NYY/NAYY: Öznur Kablo Haziran 2026 liste fiyatı. H07RN-F: Gata Elektrik 2026 "+KDV" liste fiyatı;
   70–120 mm² liste dışı, NYY piyasa fiyatının 2,04 katı ile tahmin. */
const CABLE_PRICE_SOURCES = {
  // Liste fiyatı = satış fiyatı (KDV hariç), kâr eklenmez, indirim yapılmaz. Tablo değerleri factor ile liste fiyatına döner
  // (NYY 4×25: 1.153,80 × factor = 1.923,00).
  NYY: {label:'Öznur Kablo LİSTE FİYATI (Haziran 2026, satış fiyatı, KDV hariç, kâr eklenmez) · NYY Cu · TL/m', url:'https://www.oznurkablo.com.tr/upl/fiyat-listesi-Haziran-2026.pdf', date:'2026-06', factor:1/0.60},
  NAYY: {label:'Öznur Kablo LİSTE FİYATI (Haziran 2026, satış fiyatı, KDV hariç, kâr eklenmez) · NAYY Al · TL/m', url:'https://www.oznurkablo.com.tr/upl/fiyat-listesi-Haziran-2026.pdf', date:'2026-06', factor:1/0.60},
  // Liste fiyatı üzerinden; tablo değerleri factor ile liste fiyatına döner (4G6: 530,60 × factor = 758,00 TL/m KDV hariç).
  'H07RN-F': {label:'Gata Elektrik kauçuk kablo LİSTE FİYATI (2026, satış fiyatı, KDV hariç, kâr eklenmez, iskonto uygulanmadı) · H07RN-F 4G · TL/m', url:'https://www.gataelektrik.com/kaucuk-kablo-fiyat', date:'2026', factor:1/0.70},
  // NYM: bina içi kablo; dalgıç ve yeraltı hatlarında kullanılmaz. Tip alanı farklı olduğu için başka kabloya eşleşmez.
  // Kaynak bilgisi ve fiyat js/sulama-musteri-fiyat.js dosyasından gelir.
  NYM: Object.assign({}, SMF.kabloKaynak.NYM)
};
const CABLE_PRICES = {
  NYY: {4:{1.5:88.13,2.5:130.59,4:201.92,6:284.48,10:466.05,16:726.6,25:1153.8,35:1585.2,50:2117.4,70:3040.2,95:4140,120:5275.8,150:6494.4,185:8256.6,240:10733.4}},
  NAYY: {4:{10:85.71,16:125.11,25:183.49,35:242.02,50:321.29,70:440.88,95:595.8,120:736.2,150:891.6,185:1103.4,240:1410}},
  'H07RN-F': {4:{1.5:152.88,2.5:234.08,4:361.9,6:530.6,10:906.5,16:1363.6,25:2241.4,35:3034.5,50:4319.7,70:6202,95:8446,120:10763}},
  NYM: JSON.parse(JSON.stringify(SMF.kabloTablo.NYM))
};
const CABLE_PRICE_ESTIMATED = {'H07RN-F':{70:true,95:true,120:true}};

/* ── HES-HASÇELİK KABLO FİYAT LİSTESİ · MAYIS 2026 · TL/m · KDV HARİÇ (kullanıcı teyidi 10.12.2026) ──────────
   Her satır [HES, HAS] liste fiyatıdır; teklife liste fiyatı girer (satış fiyatı, KDV hariç, kâr eklenmez).
   Anahtar "damar x kesit"; 3x25/16 gibi 3,5 damarlı kablolar 4 damarlı istekle EŞLEŞMEZ.
   Bu listede dalgıç (H07RN-F) kablo yoktur. */
const HES_HAS_LISTE = {
  date:'2026-05-15', label:'Hes-Hasçelik kablo listesi Mayıs 2026', kdv:'KDV hariç',
  data:{
    NYY:{'1x10':[124.60,225],'1x16':[194.40,345],'1x25':[301.50,537],'1x35':[405.40,731],'1x50':[546.70,967],
      '2x1.5':[50.30,95.80],'2x2.5':[74.30,144],'2x4':[113.10,218],'2x6':[159.00,304],'2x10':[264.60,482],'2x16':[411.10,744],
      '3x1.5':[70.00,134],'3x2.5':[104.00,201],'3x4':[156.70,302],'3x6':[225.20,426],'3x10':[381.20,688],'3x16':[592.10,1080],
      '3x16/10':[713.80,1240],'3x25/16':[1095.00,1920],'3x35/16':[1411.00,2480],'3x50/25':[1941.00,3420],'3x70/35':[2768.00,4950],
      '3x95/50':[3805.00,6760],'3x120/70':[4890.00,8690],
      '4x1.5':[87.40,167],'4x2.5':[130.10,251],'4x4':[204.40,382],'4x6':[295.10,546],'4x10':[495.50,879],'4x16':[779.60,1400]},
    NYM:{'2x1.5':[44.50,82.80],'2x2.5':[67.50,129],'2x4':[102.80,195],'2x6':[145.10,285],'2x10':[260.30,484],
      '3x1.5':[60.20,116],'3x2.5':[94.60,180],'3x4':[146.80,279],'3x6':[214.60,423],'3x10':[377.70,710],'3x16':[588.60,1120],
      '4x1.5':[79.10,151],'4x2.5':[125.00,236],'4x4':[193.60,368],'4x6':[284.10,546],'4x10':[485.10,928],'4x16':[763.40,1460],
      '5x2.5':[154.50,300],'5x4':[241.80,462],'5x6':[348.80,683],'5x10':[608.00,1180],'5x16':[934.20,1870]},
    NAYY:{'2x10':[60.70,112],'2x16':[80.40,151],'3x16/10':[120.20,229],'3x25/16':[176.50,338],'3x35/16':[215.30,413],
      '3x50/25':[284.40,556],'3x70/35':[392.90,757],'3x95/50':[522.50,1030],'4x10':[94.70,161],'4x16':[124.70,235]},
    N2XH:{'2x1.5':[56.00,106],'2x2.5':[81.30,155],'2x4':[117.60,226],'2x6':[165.30,312],'2x10':[284.50,506],'3x1.5':[74.10,140],
      '3x2.5':[110.40,208],'4x1.5':[92.60,174],'4x2.5':[139.70,257],'4x4':[211.30,383],'4x6':[301.40,547],'4x10':[500.80,898]},
    NHXMH:{'2x1.5':[51.40,95.10],'2x2.5':[74.40,140],'2x4':[113.30,213],'2x6':[156.60,305],'2x10':[268.20,509],'3x1.5':[67.80,129],
      '3x2.5':[100.10,189],'4x1.5':[85.90,163],'4x2.5':[129.30,246],'4x4':[205.50,391],'4x6':[296.50,565],'4x10':[494.60,931],
      '5x4':[254.40,488],'5x6':[362.30,709],'5x10':[611.90,1180]},
    'H05VV-F':{'2x0.75':[25.90,46.50],'2x1':[31.90,56.80],'2x1.5':[45.00,79.10],'2x2.5':[70.30,127],'2x4':[104.90,198],
      '3x0.75':[37.50,65.20],'3x1':[46.20,79.90],'3x1.5':[61.10,113],'3x2.5':[96.30,182],'3x4':[150.40,289],
      '4x0.75':[47.90,85.20],'4x1':[61.00,106],'4x1.5':[79.70,149],'4x2.5':[126.50,239],'4x4':[197.20,381],'4x6':[285.60,566]},
    'H07V-U':{'1x1':[12.20,22.70],'1x1.5':[17.20,30.50],'1x2.5':[28.00,49.50],'1x4':[44.70,78.60],'1x6':[66.30,118]},
    'H07V-R':{'1x10':[118.60,205],'1x16':[186.10,326],'1x25':[292.00,515],'1x35':[397.00,714],'1x50':[540.00,969]},
    'H05V-K':{'1x0.5':[7.14,12.70],'1x0.75':[9.90,18.40],'1x1':[12.60,22.80],'1x1.5':[17.40,31.40],'1x2.5':[28.40,51.90],'1x4':[45.50,83.90],'1x6':[67.20,124]},
    'H07Z1-U':{'1x1.5':[18.10,31.80],'1x2.5':[29.10,51.20],'1x4':[46.60,81.20],'1x6':[69.00,122]}
  }
};
// Kablo listesi iskonto varsayılanları firma verisindendir (Drive); müşteri dosyasında 0'dır ve teklif tutarını etkilemez
// (teklife liste fiyatı girer). Değerler js/sulama-musteri-fiyat.js → varsayilan ve yönetici girişinden sonra firma verisinden gelir.
let CABLE_DISCOUNT_DEFAULT = SMF.varsayilan.kabloIskonto, CABLE_DISCOUNT_DEFAULT_HES = SMF.varsayilan.kabloIskontoHes;
let MALZEME_PAYI_VARSAYILAN = SMF.varsayilan.malzemePayi;
function getCableListColumn(){ return S.kabloListeSutun === 'HAS' ? 'HAS' : 'HES'; }
function getCableDiscountPct(){
  const v = Number(S.kabloIskontoPct);
  const def = getCableListColumn() === 'HES' ? CABLE_DISCOUNT_DEFAULT_HES : CABLE_DISCOUNT_DEFAULT;
  return (S.kabloIskontoPct == null || S.kabloIskontoPct === '' || !Number.isFinite(v) || v < 0 || v > 90) ? def : v;
}
function hesHasCablePrice(spec){
  const t = HES_HAS_LISTE.data[spec.type];
  const row = t && t[spec.cores + 'x' + spec.section];
  if(!row) return null;
  const col = getCableListColumn(), disc = getCableDiscountPct();
  const list = row[col === 'HES' ? 0 : 1];
  const fmt = n => String(n).replace('.', ',');
  // Liste fiyatları satış fiyatıdır (KDV hariç); teklife liste fiyatı girer. Marj bilgisi yalnız firma görünümünde yazılır.
  const net = money(list * (1 - disc/100));
  const marj = (typeof isFirmaModu === 'function' && isFirmaModu()) ? ' · alışınız ≈ liste × (1 − %'+fmt(disc)+') = '+fmt(net) : '';
  return {price:list, net, kind:'liste', url:'', date:HES_HAS_LISTE.date, base:'TL', group:HES_HAS_LISTE.label,
    source:HES_HAS_LISTE.label+' · LİSTE FİYATI '+col+' sütunu '+fmt(list)+' TL/m (satış fiyatı, KDV hariç, kâr eklenmez)'+marj+' · '+spec.cores+'×'+spec.section+' '+spec.type};
}
// Önceden tanımlı kablo fiyatları (listeden önce gelir). Değerler js/sulama-musteri-fiyat.js dosyasındandır.
const EVM_CABLE_PRICES = JSON.parse(JSON.stringify(SMF.evmKablo));
// Bayi listesinden uygulanan tam eşleşmeli kablo fiyatları (tip|damar|kesit). Bkz. applyStoredPriceOverrides.
let CABLE_OVERRIDES = {};
const cableKey = spec => spec.type + '|' + spec.cores + '|' + spec.section;
// Öncelik: yüklenen bayi listesi (CSV, yalnız firma görünümü) → Hes-Hasçelik liste fiyatı (satış) → önceden tanımlı kablo fiyatı → diğer yayımlanmış listeler.
// Liste fiyatı satış fiyatıdır; listede olan kablo bu sıra nedeniyle listenin altına çekilmez.
function cablePrice(spec){
  if(!spec || !spec.type) return {price:null, reason:'Kablo bilgisi yapısal değil · fiyat bekleniyor'};
  const material = spec.type === 'NAYY' ? 'Al' : 'Cu';
  const ovr = CABLE_OVERRIDES[cableKey(spec)];
  if(ovr && spec.material === material) return {price:ovr.price, source:ovr.source, url:'', kind:'alis', date:ovr.date, base:'TL', group:'Yüklenen bayi listesi'};
  if(spec.material === material){ const hl = hesHasCablePrice(spec); if(hl) return hl; }
  const ec = EVM_CABLE_PRICES[cableKey(spec)];
  if(ec && spec.material === material){
    const evmSatis = ec.kind === 'satis', evmKaynak = (evmSatis ? SATIS_SRC : EVM_SRC)+' · '+ec.src;
    return {price:ec.price, source:evmKaynak+' · TL/m · KDV hariç', url:'', kind:ec.kind || 'alis', date:ec.date, base:'TL', group:evmKaynak};
  }
  const table = CABLE_PRICES[spec.type] && CABLE_PRICES[spec.type][spec.cores];
  const src = CABLE_PRICE_SOURCES[spec.type];
  if(spec.material !== material) return {price:null, reason:spec.cores+'×'+spec.section+' mm² '+spec.material+' '+spec.type+' için kaynaklı fiyat yok · fiyat bekleniyor'};
  if(src && src.kind === 'alis' && table && table[spec.section] > 0)
    return {price:money(table[spec.section] * (src.factor || 1)), source:src.label, url:src.url, kind:'alis', date:src.date, base:'TL', group:src.label};
  if(!table || !(table[spec.section] > 0)){
    return {price:null, reason:spec.cores+'×'+spec.section+' mm² '+spec.material+' '+spec.type+' için kaynaklı fiyat yok · fiyat bekleniyor'};
  }
  const est = CABLE_PRICE_ESTIMATED[spec.type] && CABLE_PRICE_ESTIMATED[spec.type][spec.section];
  return {price:money(table[spec.section] * (src.factor || 1)), source:src.label + (est ? ' · bu kesit tahmini' : ''), url:src.url, kind:src.kind || (src.netEstimate ? 'alis' : 'liste'), date:src.date, base:'TL', group:src.label.split(' · ')[0]};
}

/* ── DÖVİZ BAZLI KALEMLER VE KUR GEÇMİŞİ ─────────────────────────────────────────────────────────
   Panel, pompa sürücüsü ve dalgıç pompa Türkiye'de dövizle fiyatlanır: tablodaki TL fiyat FX_BASE kurunda
   USD'ye çevrilmiş kabul edilir ve ekranda güncel kurla TL gösterilir. Kablo, pano, boru, işçilik ve tarife TL kalır;
   kurla otomatik değişmez, liste eskiyince uyarı verilir (priceFreshnessWarnings). */
const FX_BASE = {usdTry:51.0695, date:'2026-12-10'};
const FX_ITEMS = {'Solar panel':true, 'Solar pompa inverteri':true, 'Dalgic pompa':true};
function usdKurFactor(){ return (Number(YATIRIM_REFERANS_2026.usdTry) || FX_BASE.usdTry) / FX_BASE.usdTry; }
function fxFactor(key){ return FX_ITEMS[key] ? usdKurFactor() : 1; }
// 10.12.2026 kullanıcı: "listede yoksa dolar olarak ekle, TL olarak göster". Listesiz (uygulama tablosu, kabul) fiyatlar
// FX_BASE kurunda USD'ye çevrilmiş kabul edilir; ekranda güncel kurla TL gösterilir.
const LISTESIZ_SRC = 'Listede yok (uygulama tablosu / kabul) · USD bazlı';
function fxNote(tlAtBase){
  const kur = Number(YATIRIM_REFERANS_2026.usdTry) || FX_BASE.usdTry;
  return ' · USD bazlı: ' + (tlAtBase / FX_BASE.usdTry).toFixed(4).replace('.', ',') + ' USD × ' + String(Math.round(kur*100)/100).replace('.', ',') + ' TL/USD';
}
// USD/TL (Frankfurter · ECB referans; son satır TCMB döviz satış). Liste tarihindeki kuru bulmak için.
const KUR_GECMISI = [['2026-05-15',45.545],['2026-06-15',46.279],['2026-07-17',47.142],['2026-09-04',48.443],['2026-10-09',49.173],
  ['2026-10-26',49.763],['2026-11-20',50.572],['2026-12-03',50.883],['2026-12-09',51.0695]];
function normPriceDate(d){
  if(!d) return null;
  const s = String(d);
  if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if(/^\d{4}-\d{2}$/.test(s)) return s + '-15';
  return null;
}
function kurAt(date){
  const d = normPriceDate(date);
  if(!d) return null;
  let best = null;
  for(const [k, v] of KUR_GECMISI){ if(k <= d) best = v; }
  return best;
}
const PRICE_STALE_DAYS = 90, PRICE_KUR_WARN_PCT = 5;
// Satırları kaynağa göre gruplar; her kaynak için en eski tarihi değerlendirir. TL kalemde kur liste tarihinden
// bu yana %5'ten fazla arttıysa veya liste 6 aydan eskiyse uyarı döner. Fiyatlar kendiliğinden değiştirilmez.
function priceFreshnessWarnings(rows, now){
  const today = now || new Date();
  const kur = Number(YATIRIM_REFERANS_2026.usdTry) || FX_BASE.usdTry;
  const groups = {};
  for(const r of rows || []){
    const d = normPriceDate(r.priceDate);
    if(!d || r.total == null || !r.priceSource) continue;
    const g = groups[r.priceSource] = groups[r.priceSource] || {date:d, base:r.priceBase, names:[]};
    if(d < g.date) g.date = d;
    g.names.push(r.name);
  }
  const out = [];
  for(const [src, g] of Object.entries(groups)){
    const dt = new Date(g.date + 'T12:00:00');
    const days = Math.floor((today - dt) / 86400000);
    if(days < 0) continue;
    const parts = [];
    if(days > PRICE_STALE_DAYS) parts.push(days + ' günlük fiyat, ' + PRICE_STALE_DAYS + ' günden eski; güncelleyin');
    if(g.base !== 'USD'){
      const k0 = kurAt(g.date);
      const pct = k0 ? (kur / k0 - 1) * 100 : 0;
      if(pct > PRICE_KUR_WARN_PCT) parts.push('kur o günden bu yana %' + Math.round(pct) + ' arttı (' + String(k0).replace('.', ',') + ' → ' + String(Math.round(kur*100)/100).replace('.', ',') + ' TL/USD)');
    }
    if(parts.length) out.push(src + ' (' + g.date.split('-').reverse().join('.') + '): ' + parts.join('; ') + '. TL fiyat kendiliğinden değiştirilmedi; güncel listeyi isteyin. Etkilenen: ' + Array.from(new Set(g.names)).slice(0, 4).join(', ') + (g.names.length > 4 ? '…' : '') + '.');
  }
  return out;
}

/* ── KAYNAKLI KALEM FİYATLARI (KDV HARİÇ) ─────────────────────────────────────────────────────
   kind: 'satis' → Bircan Elektrik satış fiyatı (müşteri dosyasındaki değer, js/sulama-musteri-fiyat.js); pay eklenmez.
         'alis'  → yalnız firma verisi (Drive) yüklüyken: net alış kaydı; satışa malzeme payı eklenir.
         'liste' → yayımlanmış rayiç / liste / mağaza fiyatı (satış seviyesi); pay eklenmez.
         'kabul' → kaynak bulunamadı, ön keşif kabulü; ayrı işaretlenir.
   price:null → "fiyat bekleniyor"; toplam "kısmi" olur. */
const CSB_RAYIC = {label:'ÇŞB Elektrik Rayiçleri Haziran 2026 · KDV hariç', url:'https://webdosya.csb.gov.tr/v2/yfk/2026/06/elektrik-rayi-ler-2026-haziran-20260605134809.pdf'};
const SATIS_SRC = 'Bircan Elektrik satış fiyatı';
let EVM_SRC = SATIS_SRC;   // yönetici girişinden sonra firma verisindeki etiketle değişir (sulamaFirmaOzelGeriYaz)
const SOURCED_PRICES = Object.assign({
  kondansator10:    {price:1944.46, kind:'liste', unit:'adet', date:'2026-06', source:CSB_RAYIC.label+' · 10 kVAr trifaze kondansatör', url:CSB_RAYIC.url},
  acParafudr:       {price:4833.48, kind:'liste', unit:'adet', date:'2026-06', source:CSB_RAYIC.label+' · parafudr Tip 2, 4P, 40 kA', url:CSB_RAYIC.url},
  // K-35 monofaze eşdeğerleri (12.12.2026, Claude buldu; fiyatlar fiyat tablosunda)
  fazKorumaMono:    {price:kdvHaric(470), kind:'liste', unit:'adet', date:'2026-12-12', source:'Cimri en düşük ilan 12.12.2026 · Cata CT-9198 monofaze 63 A gerilim/akım koruma (CT-9199 trifazenin monofaze eşi) · 470,00 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.cimri.com/prizler/en-ucuz-cata-ct-9198-monofaze-63-amper-akilli-voltaj-akim-koruyucu-fiyatlari,2572288053'},
  sayacMono:        {price:kdvHaric(1021.68), kind:'liste', unit:'adet', date:'2026-12-12', source:'idefix 12.12.2026 · Makel M710 monofaze elektronik sayaç 1 faz 2 telli 5(100) A · 1.021,68 TL KDV dahil kabul → KDV hariç · teyit edin', url:'https://www.idefix.com/makel-m710k0y2251rs485-monofaze-elektrik-sayaci-haberlesmeli-tek-yonlu-1-fazli-2-telli-5100a-1-adet-p-26692429'},
  sayac:            {price:1661.07, kind:'liste', unit:'adet', date:'2026-06', source:CSB_RAYIC.label+' · trifaze elektronik sayaç (aktif-reaktif, direkt)', url:CSB_RAYIC.url},
  yumusakYolverici11:{price:12322,  kind:'liste', unit:'adet', date:'2026-12', source:'Schneider Electric TR e-mağaza · ATS01N125FT 25 A (≤11 kW) · vergi hariç', url:'https://eshop.se.com/tr/asenkron-motor-icin-yumusak-yolverici-ats01-25-a-110-480v-2-2-11-kw-ats01n125ft.html'},
  // 11.12.2026: Türkiye perakende fiyatı bulunamadı; Farnell TR €348,59 KDV hariç × ECB 10.12.2026 1,0855 USD/EUR = 378,40 USD saklanır (13–22 kW motorlar, 45 A ≥ 22 kW motor akımı ~41 A).
  yumusakYolvericiBuyuk:{usd:378.40, kind:'liste', unit:'adet', date:'2026-12-11', source:'Farnell TR · Multicomp Pro MP-R4045-A-3P3 yumuşak yol verici 22 kW 45 A 400 V · €348,59 KDV hariç (378,40 USD)', url:'https://tr.farnell.com/multicomp-pro/mp-r4045-a-3p3/soft-starter-22kw-45a-400vac/dp/4203520'},
  mc4:              {price:kdvHaric(155.36), kind:'liste', unit:'çift', date:'2026-12', source:'Koçtaş · MC4 IP67 1000 V 30 A erkek+dişi · 155,36 TL KDV dahil → KDV hariç', url:'https://www.koctas.com.tr/mc4-solar-konnektor-ip67/p/5000677223'},
  // 11.12.2026: Türkiye listesi bulunamadı; AB perakende fiyatı USD bazlı kabul olarak girildi (422,04 PLN KDV %23 dahil → 343,12 PLN net × 0,24526 USD/PLN, ECB 07.12.2026 = 84,15 USD).
  motorReaktor:     {price:4297.6, kind:'kabul', unit:'adet', source:'Kabul · LS Electric FSC3025 dV/dt çıkış filtresi (≤7,5 kW, 25 A) · Onninen PL perakende 422,04 PLN KDV dahil → 84,15 USD KDV hariç · 11.12.2026 · Türkiye fiyatı değil, tedarikçiden teyit edin', url:'https://onninen.pl/en/product/LSELECTRIC-FSC-3025-Output-Filter-Du-Dt-for-7-5KW-Inverter-Power-FSC-3025,140397'},
  // Solar pompa sürücüsü ürün fiyatları (adet). Anahtar: solarSurucu<kW, nokta yerine _>[mono]. Yalnız gerçek ürün ilanı/listesi.
  // 5,5 kW: önceki kaynak korunur (Akakçe Frecon 16.779 TL). Daha ucuz ilan: idefix Mexxsun 5,5 kW 11.063,39 TL KDV dahil (11.12.2026, 14 A, DC 250–800 V).
  solarSurucu5_5: {price:16608.72, usdNet:270.86383029, model:'PV500-4T-5.5B-H', mpptMin:450, mpptMax:600, dcMax:800, dcAmps:21.1, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'Gezegen Solar · Frecon PV500-4T-5.5B-H · gözlenen ilan 16608.72 TL KDV dahil; USD karşılığı 10.12.2026 tarihli 51,098 referans kuruyla saklandı', url:'https://www.gezegensolar.com/frecon-solar-pompa-surucu-5.5-kw-7.5-hp-pv500-380-v-3-faz'},
  solarSurucu7_5: {price:21409.18, usdNet:349.15228254, model:'PV500-4T-7.5B-H', mpptMin:450, mpptMax:600, dcMax:800, dcAmps:21.1, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'Gezegen Solar · Frecon PV500-4T-7.5B-H · gözlenen ilan 21409.18 TL KDV dahil; USD karşılığı 10.12.2026 tarihli 51,098 referans kuruyla saklandı', url:'https://www.gezegensolar.com/frecon-solar-pompa-surucu-7.5-kw-10-hp-pv200-380-v-3-faz'},
  // Denetim 11.12.2026: eksik kademeler. Türk perakende ilanları (tüketiciye satış) KDV dahil kabul edilir; USD karşılığı 51,0695 referans kuruyla saklanır.
  solarSurucu2_2: {price:13039.68, usdNet:212.78, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'idefix · Frecon 2,2 kW 3 Hp trifaz solar sulama sürücüsü (model kodu ilanda yok) · 13.039,68 TL KDV dahil kabul', url:'https://www.idefix.com/frecon-22-kw-3-hp-trifaz-solar-sulama-surucusu-p-20476410'},
  solarSurucu4:   {price:11143.31, usdNet:234.00, kdv:'haric', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'Solinved üretici sitesi · 5,5 Hp 4 kW trifaze solar pompa sürücüsü · 234,00 USD + KDV', url:'https://www.solinved.com/en/5-5-hp-4-kw-three-phase-solar-pump-driver'},
  solarSurucu11:  {price:22324.84, usdNet:364.29, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', dcMax:800, source:'Teknovasyon Arge · Frecon PV500 380 V 3 faz 11 kW · gözlenen satış fiyatı 22.324,84 TL, KDV dahil kabul · DC 230–800 V', url:'https://www.teknovasyonarge.com/en/product/frecon-solar-pump-driver-pv500-380-v-3phase-11-kw-15-hp-driver-solar-panelless-driver-12911'},
  solarSurucu15:  {price:35639.85, usdNet:581.56, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', dcMax:800, source:'Teknovasyon Arge · Frecon 15 kW trifaze sürücü · gözlenen satış fiyatı 35.639,85 TL, KDV dahil kabul · DC 250–800 V', url:'https://www.teknovasyonarge.com/en/product/frecon-15-kw-three-phase-driver-solar-panelless-driver-12912'},
  solarSurucu18_5:{price:46054.80, usdNet:751.51, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', dcMax:800, source:'Teknovasyon Arge · Frecon PV500 380 V 3 faz 18,5 kW · gözlenen satış fiyatı 46.054,80 TL, KDV dahil kabul · DC 230–800 V', url:'https://www.teknovasyonarge.com/en/product/frecon-solar-pump-driver-pv500-380-v-3-phase-18-5-kw-25-hp-solar-panelless-driver-12908'},
  solarSurucu22:  {price:47940.00, usdNet:782.27, kdv:'dahil', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'idefix · Frecon 22 kW 30 Hp trifaz solar sulama sürücüsü (model kodu ilanda yok) · 47.940 TL KDV dahil kabul', url:'https://www.idefix.com/frecon-22-kw-30-hp-trifaz-solar-sulama-surucusu-p-20476383'},
  solarSurucu30:  {price:43432.49, usdNet:1023.75, kdv:'haric', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'Solinved üretici sitesi · 30 kW 40 Hp trifaze solar pompa sürücüsü · 1.023,75 USD + KDV (sitede gösterilen satış fiyatı)', url:'https://www.solinved.com/en/30-kw-40-hp-three-phase-solar-pump-drive'},
  // DC boost modülü: Türkiye ve yurt dışı satış fiyatı bulunamadı (INVT PP100-3R2-PV, Frecon booster, Hober booster ilanlarında fiyat yok, 11.12.2026). Tedarikçi teklifi girilmeli.
  pvBoost3200:    {usd:68.68, kind:'liste', unit:'adet', date:'2026-12-12', mensei:'cin', marka:'INVT (Çin)', source:'EasyPowerShop (Güney Afrika) 12.12.2026 · INVT PP100-3R2-PVA DC boost modülü 3,2 kW · liste fiyatı R 1.380 KDV dahil (%15) → R 1.200 KDV hariç (indirimli R 920 alınmadı) × 0,057231 USD/ZAR (ECB 11.12.2026) = 68,68 USD · INVT GD100-PV sürücüyle uyumlu; Frecon sürücüyle kullanılacaksa üreticiden teyit edin · Türkiye satış fiyatı bulunamadı', url:'https://easypowershop.co.za/products/vsd-booster-module-pump-inverter-2-2kw-pp100-3r2-pva'},
  solarSurucu4mono:{price:12396.38, usdNet:260.00, kdv:'haric', kind:'liste', fx:true, unit:'adet', date:'2026-12-11', source:'Solinved üretici sitesi · 5,5 Hp 4 kW monofaze (3×220 V) solar pompa sürücüsü · 260,00 USD + KDV', url:'https://www.solinved.com/en/solinved-5-5-hp-4-kw-single-phase-3x220v-solar-pump-driver'},
  // DC koruma (11.12.2026): sınıfına uygun ürünün fiyatı. Gezegen Solar sayfası "KDV dahil" diyor; n11 ilanları KDV dahil.
  dcKesici1000_40:  {price:kdvHaric(1500.37), kind:'liste', unit:'adet', date:'2026-12-11', source:'Gezegen Solar 11.12.2026 · Pantec DC 40 A 1000 V devre kesici (2P) · 1.500,37 TL KDV dahil kabul → KDV hariç · teyit edin', url:'https://www.gezegensolar.com/sigorta-ve-ekipmanlari'},
  // 12.12.2026 (K-28 fiyat taraması): 40 A üstü sınıf. Gezegen Solar sayfasında KDV dahil 1.660,89 TL; EFT indirimi (1.577,85) alınmadı.
  // 12.12.2026 (K-28 fiyat taraması): büyük tabanca bağlantı sehpası. n11 ilanı KDV dahil (tüketici fiyatı).
  tabancaBaglantiSehpa: {price:kdvHaric(6900), kind:'liste', unit:'adet', date:'2026-12-12', mensei:'ortak', marka:'Yüzüak (Türkiye)', source:'n11 12.12.2026 · Yüzüak 4 ayaklı söktaklı bağlantı sehpası (satıcı KozaTarimMakineleri) · 6.900 TL KDV dahil → 5.750 TL KDV hariç', url:'https://www.n11.com/urun/yuzuak-4-ayakli-soktakli-baglanti-sehpasi-135346279'},
  dcKesici1000_80:  {price:kdvHaric(1660.89), kind:'liste', unit:'adet', date:'2026-12-12', mensei:'cin', marka:'Solinved (Çin)', source:'Gezegen Solar 12.12.2026 · Solinved DC1000V 2P 80 A DC şalter (P75WW52ZT3) · 1.660,89 TL KDV dahil → 1.384,08 TL KDV hariç (EFT indirimi alınmadı)', url:'https://www.gezegensolar.com/solinved-dc1000v-2p-80a-dc-salter'},
  dcKesiciOzel:     {price:null, unit:'adet', source:'Bu gerilim/akım sınıfında DC ayırıcı için kaynaklı fiyat yok · fiyat bekleniyor'},
  // 11.12.2026 (burak): üretici listesi, USD olarak saklanır; güncel kurla (Frankfurter/ECB, açılışta) TL'ye çevrilir.
  dcParafudr1000:   {usd:71.50, kind:'liste', unit:'adet', date:'2026-02', source:'EUROWEST 2026 fiyat listesi · EP-C40 DC 3P 1000V (PV Tip 2, 3 kutup Y, 1000 V DC, 40 kA) · 71,50 USD/adet KDV hariç', url:'https://www.eurowest.com.tr/wp-content/uploads/2026/02/EUROWEST-2026-Fiyat-Listesi.pdf'},
  dcParafudrOzel:   {price:null, unit:'adet', source:'Bu gerilim sınıfında PV parafudr için kaynaklı fiyat yok · fiyat bekleniyor'},
  dcSigorta1000_16: {price:kdvHaric(385.75), kind:'liste', unit:'adet', date:'2026-12-11', source:'n11 11.12.2026 · Mexxsun 16 A 1000 V DC sigorta + sigorta yuvası · 385,75 TL KDV dahil → KDV hariç', url:'https://www.n11.com/urun/12v-1500v-dc-parafudrlar-12439106?magaza=trimboxelektrik'},
  dcSigorta1000_32: {price:kdvHaric(349), kind:'liste', unit:'adet', date:'2026-12-11', source:'n11 11.12.2026 · Mexxsun 32 A 1000 V DC sigorta + sigorta yuvası · 349 TL KDV dahil → KDV hariç', url:'https://www.n11.com/urun/12v-1500v-dc-parafudrlar-12439106?magaza=trimboxelektrik'},
  dcSigorta1000_25: {usd:15.36, kind:'liste', unit:'adet', date:'2026-12-12', mensei:'avrupa', marka:'Schurter (İsviçre) + yuva', source:'Bürklin 12.12.2026 · Schurter 0090.0025 gPV 10×38 25 A 1000 V DC · 8,4371 € KDV dahil (%19) → 7,09 € × 1,0855 = 7,70 USD + YNR Solar 10×38 1000 V 25 A sigorta yuvası 391,67 TL + KDV → 7,67 USD (51,098 TL/USD) = 15,36 USD KDV hariç', url:'https://www.buerklin.com/en/p/schurter/photovoltaic-fuses/0090-0025/42G8912'},
  motorReaktorBuyuk:{price:null, unit:'adet', source:'7,5 kW üstü sürücü için dV/dt filtresi · kaynaklı fiyat yok · fiyat bekleniyor'},
  // 11.12.2026 denetim (K-05): pano cihazları akıma göre kademeli. Lovato TR listesi EUR → USD bazlı; Viko ilanları KDV dahil → hariç.
  kontaktor_BF09: {usd:48.20, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF09 kontaktör AC-3 9 A / 4 kW, bobin 230 V AC · 44,40 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 48,20 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF12: {usd:53.41, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF12 kontaktör AC-3 12 A / 5,5 kW, bobin 230 V AC · 49,20 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 53,41 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF18: {usd:59.81, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF18 kontaktör AC-3 18 A / 7,5 kW, bobin 230 V AC · 55,10 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 59,81 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF25: {usd:80.00, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF25 kontaktör AC-3 25 A / 12,5 kW, bobin 230 V AC · 73,70 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 80,00 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF32: {usd:126.03, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF32 kontaktör AC-3 32 A / 16 kW, bobin 230 V AC · 116,10 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 126,03 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF38: {usd:151.64, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF38 kontaktör AC-3 38 A / 18,5 kW, bobin 230 V AC · 139,70 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 151,64 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF50: {usd:247.17, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF50 kontaktör AC-3 50 A / 22 kW, bobin 230 V AC · 227,70 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 247,17 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  kontaktor_BF65: {usd:324.78, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · BF65 kontaktör AC-3 65 A / 30 kW, bobin 230 V AC · 299,20 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 324,78 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R0250: {usd:89.34, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R0250 motor koruma şalteri 1,6–2,5 A · 82,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 89,34 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R0400: {usd:89.34, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R0400 motor koruma şalteri 2,5–4 A · 82,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 89,34 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R0650: {usd:89.34, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R0650 motor koruma şalteri 4–6,5 A · 82,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 89,34 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R1000: {usd:98.35, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R1000 motor koruma şalteri 6,3–10 A · 90,60 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 98,35 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R1400: {usd:98.35, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R1400 motor koruma şalteri 9–14 A · 90,60 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 98,35 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R1800: {usd:106.70, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R1800 motor koruma şalteri 13–18 A · 98,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 106,70 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R2300: {usd:111.81, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R2300 motor koruma şalteri 17–23 A · 103,00 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 111,81 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R2500: {usd:114.19, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R2500 motor koruma şalteri 20–25 A · 105,20 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 114,19 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R3200: {usd:188.12, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R3200 motor koruma şalteri 24–32 A · 173,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 188,12 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM1R4000: {usd:346.27, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM1R4000 motor koruma şalteri 30–40 A · 319,00 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 346,27 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM2R5000: {usd:390.45, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM2R5000 motor koruma şalteri 34–50 A · 359,70 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 390,45 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  tms_SM2R6300: {usd:403.05, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · SM2R6300 motor koruma şalteri 45–63 A · 371,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 403,05 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  yyv_ADXNB025: {usd:409.02, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · ADXNB025 yumuşak yol verici 25 A / 11 kW 400 V · 376,80 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 409,02 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  yyv_ADXNB030: {usd:493.14, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · ADXNB030 yumuşak yol verici 30 A / 15 kW 400 V · 454,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 493,14 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  yyv_ADXNB038: {usd:689.62, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · ADXNB038 yumuşak yol verici 38 A / 18,5 kW 400 V · 635,30 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 689,62 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  yyv_ADXNB045: {usd:843.65, kind:'liste', unit:'adet', date:'2025-05-13', source:'Lovato Electric Türkiye fiyat listesi 13.05.2025 · ADXNB045 yumuşak yol verici 45 A / 22 kW 400 V · 777,20 EUR KDV hariç × 1,0855 USD/EUR (ECB 10.12.2026) = 843,65 USD', url:'https://download.lovatoelectric.com/Lovato%20Electric%20Price%20List%2013%20May%202025.pdf'},
  mcb3p16: {price:kdvHaric(412.31), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko 4VTB-3C16 3P C 16 A 4,5 kA · 412,31 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/elektrik-sigortasi/viko,4.html'},
  mcb3p25: {price:kdvHaric(526.69), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko 4VTB-3C25 3P C 25 A · 526,69 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/elektrik-sigortasi/viko,4.html'},
  mcb3p40: {price:kdvHaric(830.28), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko 10VTB-3C40 3P C 40 A 10 kA · 830,28 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/elektrik-sigortasi/viko,6.html'},
  mcb3p63: {price:kdvHaric(880.32), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko 3×63 A W-otomat C 4,5 kA · 880,32 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/elektrik-sigortasi/viko,6.html'},
  mcb1p10: {price:kdvHaric(132.64), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko 6VTB-1C10 1P C 10 A 6 kA · 132,64 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/elektrik-sigortasi/viko,4.html'},
  mcb1p32: {price:kdvHaric(227.25), kind:'liste', unit:'adet', date:'2026-12-12', source:'Teknosa 12.12.2026 · Himel 1×32 A C eğrisi 4,5 kA otomatik sigorta · 227,25 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.teknosa.com/himel-1x32a-45ka-egrisi-otomatik-sigorta-p-784557429'},
  mcb1p20: {price:kdvHaric(175.0), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko 1×20 A tekli otomatik sigorta (eğri tipi ilanda yazmıyor, C tipi teyit edin) · 175,00 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/elektrik-sigortasi/viko,4.html'},
  rcd4p63: {price:kdvHaric(1770.51), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko VTR4-6330 4×63 A 30 mA AC tipi kaçak akım rölesi · 1770,51 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/kacak-akim-rolesi/viko.html'},
  // Sürücülü (VFD) trifaze devrede B tipi RCD gerekir (dış denetim #6). Kaynaklı fiyat bulunamadı (Akakçe/Schneider 12.12.2026 arandı): fiyat bekleniyor.
  rcdTipB40: {price:18524.23, kind:'liste', unit:'adet', date:'2026-12-12', mensei:'avrupa', marka:'Schneider (Fransa)', source:'Ferpa e-mağaza 12.12.2026 · Schneider Acti9 iID A9Z61440 4P 40 A 30 mA B-SI tipi · 22.229,07 TL KDV dahil → 18.524,23 TL KDV hariç (sayfada yazdığı gibi) · teyit edin', url:'https://www.ferpa.com.tr/schneider-acti9-iid-kacak-akim-sigortasi-4p-40a-30ma-b-si-tip'},
  rcdTipB63: {price:kdvHaric(31157.28), kind:'liste', unit:'adet', date:'2026-12-12', mensei:'avrupa', marka:'Doepke (Almanya)', source:'Cimri 12.12.2026 (Hepsiburada teklifi) · Doepke 4×63 A 30 mA B tipi kaçak akım rölesi (SK) · 31.157,28 TL KDV dahil → 25.964,40 TL KDV hariç · bayi sayfası bulunamadı, karşılaştırma sitesi fiyatı', url:'https://www.cimri.com/role/b-tipi-kacak-akim-rolesi'},
  rcd2p40: {price:kdvHaric(968.62), kind:'liste', unit:'adet', date:'2026-12-11', source:'Akakçe en düşük ilan 11.12.2026 · Viko VTR2-4030 2×40 A 30 mA AC tipi kaçak akım rölesi · 968,62 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.akakce.com/kacak-akim-rolesi/viko.html'},
  solarDc10: {price:kdvHaric(519.0), kind:'liste', unit:'m', date:'2026-12-11', source:'idefix 11.12.2026 · Venta 10 mm² solar kablo, metre fiyatı (H1Z2Z2-K ibaresi ilanda yok) · 519,00 TL KDV dahil → KDV hariç · teyit edin', url:'https://www.idefix.com/venta-10mm-siyah-solar-kablo-p-29226156'},
  kuyuBasiSet:      {price:1800, kind:'kabul', unit:'set', source:'Ön keşif kabulü (kaynaklı fiyat bulunamadı) · kuyu başı kapağı + kablo rakoru + AISI 304 askı halatı · teyit edin'},
  kabloEkSeti:      {price:650,  kind:'kabul', unit:'set', source:'Ön keşif kabulü (kaynaklı fiyat bulunamadı) · reçineli dalgıç kablo ek seti · teyit edin'}
}, SMF.kaynakliFiyatlar);   // satış seviyesi kayıtlar (js/sulama-musteri-fiyat.js); firma verisi yüklenince alış kayıtlarıyla değişir
// Menşei etiketleri (12.12.2026, fiyat kademeleri): avrupa / cin / yerli / ortak. Etiketsiz kayıt kademeden bağımsız sayılır.
(function(){
  const tag = (re, m, marka) => Object.keys(SOURCED_PRICES).filter(k => re.test(k)).forEach(k => { SOURCED_PRICES[k].mensei = m; if(marka) SOURCED_PRICES[k].marka = marka; });
  tag(/^(kontaktor_BF|tms_SM|yyv_ADXNB)/, 'avrupa', 'Lovato (İtalya)');
  tag(/^rcd4p40$/, 'avrupa', 'Legrand (Fransa)');
  tag(/^yumusakYolverici11$/, 'avrupa', 'Schneider (Fransa)');
  tag(/^solarSurucu/, 'cin', 'Frecon / INVT (Çin)');
  tag(/^dcSigorta1000_(16|32)$/, 'cin', 'Mexxsun (Çin)');
  tag(/^(mcb|rcd4p63|rcd2p40|sigorta4p40)/, 'yerli', 'Viko (Türkiye)');
})();
/* Ekonomik kademe ürünleri (Çin). Chint kontaktör ve motor koruma şalteri: Klinkmann e-mağaza liste fiyatı (EUR, 12.12.2026,
   KDV durumu sayfada yazmıyor; indirimli fiyat değil liste fiyatı alındı). EUR → USD 1,0855 (Lovato kayıtlarıyla aynı çevrim). */
(function(){
  const EURUSD = 1.0855, KL = 'https://store.klinkmann.com/en/product-category/panel-building-components-and-accessories/chint-contactors/';
  const ch = (key, kod, eur, aciklama, url) => { SOURCED_PRICES[key + '@ekonomik'] = {usd:+(eur * EURUSD).toFixed(2), kind:'liste', unit:'adet', date:'2026-12-12', mensei:'cin', marka:'Chint (Çin)', urun:'Chint ' + kod + ' ' + aciklama.split(' (')[0].split(', bobin')[0],
    source:'Klinkmann e-mağaza liste fiyatı 12.12.2026 · Chint ' + kod + ' ' + aciklama + ' · ' + String(eur).replace('.', ',') + ' EUR (KDV durumu yazmıyor, teyit edin) → ' + (eur * EURUSD).toFixed(2).replace('.', ',') + ' USD', url:url || KL}; };
  ch('kontaktor_BF09', 'NC6-09', 9.42, 'kontaktör 9 A / 4 kW, bobin 230 V AC');
  ch('kontaktor_BF12', 'NC1-12', 12.91, 'kontaktör 12 A / 5,5 kW, bobin 230 V AC (liste; indirimli 7,40 EUR alınmadı)');
  ch('kontaktor_BF18', 'NC1-18', 15.20, 'kontaktör 18 A / 7,5 kW');
  ch('kontaktor_BF25', 'NC1-25', 22.12, 'kontaktör 25 A / 11 kW, bobin 230 V AC');
  ch('kontaktor_BF32', 'NC1-32', 30.03, 'kontaktör 32 A / 15 kW, bobin 230 V AC');
  ch('kontaktor_BF38', 'NC1-40', 68.93, 'kontaktör 40 A / 18,5 kW, bobin 230 V');
  ch('kontaktor_BF50', 'NC1-50', 68.24, 'kontaktör 50 A / 22 kW, bobin 230 V');
  ch('kontaktor_BF65', 'NC1-65', 94.37, 'kontaktör 30 kW, bobin 230 V AC');
  ch('tms_SM1R2500', 'NS2-25N', 30.92, 'motor koruma şalteri 20–25 A', 'https://store.klinkmann.com/?p=7385');
  // NS2-25 diğer aralıklar (Klinkmann 12.12.2026, liste fiyatı; 1,6–2,5 A'daki %27 indirim alınmadı)
  ch('tms_SM1R0250', 'NS2-25G', 26.67, 'motor koruma şalteri 1,6–2,5 A', 'https://store.klinkmann.com/?p=7378');
  ch('tms_SM1R0400', 'NS2-25H', 26.67, 'motor koruma şalteri 2,5–4 A', 'https://store.klinkmann.com/?p=7379');
  ch('tms_SM1R0650', 'NS2-25I', 26.67, 'motor koruma şalteri 4–6,3 A (Lovato aralığı 4–6,5 A)', 'https://store.klinkmann.com/?p=7380');
  ch('tms_SM1R1000', 'NS2-25J', 26.67, 'motor koruma şalteri 6–10 A', 'https://store.klinkmann.com/?p=7381');
  ch('tms_SM1R1400', 'NS2-25K', 26.67, 'motor koruma şalteri 9–14 A', 'https://store.klinkmann.com/?p=7382');
  ch('tms_SM1R1800', 'NS2-25L', 26.67, 'motor koruma şalteri 13–18 A', 'https://store.klinkmann.com/?p=7383');
  ch('tms_SM1R2300', 'NS2-25M', 30.92, 'motor koruma şalteri 17–23 A', 'https://store.klinkmann.com/?p=7384');
  ch('tms_SM1R3200', 'NS2-80B', 65.78, 'motor koruma şalteri 25–40 A (Lovato aralığı 24–32 A)', 'https://store.klinkmann.com/?p=7385');
  ch('tms_SM1R4000', 'NS2-80B', 65.78, 'motor koruma şalteri 25–40 A', 'https://store.klinkmann.com/?p=7385');
})();
/* ── PANO CİHAZLARI: ÖNCEDEN TANIMLI CİHAZ FİYATLARI (KDV hariç) ──────────────────────────────────
   Değerler js/sulama-musteri-fiyat.js dosyasındaki satış seviyesi fiyatlardır; firma verisi (Drive) yüklenince
   firma kayıtlarıyla değişir. Kademe motor gücüne göre seçilir; kayıt yoksa tablo fiyatı kalır. Kontaktör, termik, TMŞ ve NH ayrı satırdadır;
   ana otomat, kaçak akım ve faz koruma da ayrı satırdadır (sigorta4p40, rcd4p40, fazKoruma); bu yüzden pano satırları yalnız gövde
   (+ pompa panosunda kumanda sigortası) olarak fiyatlanır, cihazlar iki kez sayılmaz. */
const EVM_DEVICE_PRICES = JSON.parse(JSON.stringify(SMF.evmCihaz));
// Kaynaklı liste (alış değil, satış seviyesi): Schneider eShop TR, vergi hariç kabul, teyit edin.
const WEB_DEVICE_PRICES = {
  solarDc: {price:57.79, date:'2026-12-10', unit:'m', url:'https://www.koctas.com.tr/6-mm-solar-kablo-20-metre-paket/p/5000730593', src:'Koçtaş · 6 mm² solar kablo 20 m paket 1.387,02 TL KDV dahil → 57,79 TL/m KDV hariç · perakende, teyit edin'},
  tms: {price:2778, date:'2026-12-10', unit:'adet', url:'https://eshop.se.com/tr/', src:'Schneider eShop TR · TeSys GV2ME16 9–14 A motor koruma şalteri · 2.778 TL · vergi hariç kabul · teyit edin'}
};
function evmDeviceQuote(item, scenario){
  const m = String(item.material || '');
  const kw = scenario && Number(scenario.secPompGuc) || 0;
  const evm = (k, extra) => { const r = EVM_DEVICE_PRICES[k], et = r.kind === 'satis' ? SATIS_SRC : EVM_SRC; return Object.assign({price:r.price, date:r.date, unit:r.unit, kind:r.kind || 'alis', url:'', source:et + ' · ' + r.src, group:et + ' · ' + r.src.split(' · ')[0]}, extra || {}); };
  // Kontaktör ve TMŞ artık akıma göre seçilen ürünün priceKey'iyle fiyatlanır (panoCihazSec, Lovato listesi).
  if(m === 'Ana Dağıtım Panosu (ADP)' && kw > 0 && kw <= 22) return evm('adp');
  if((m === 'Pompa panosu' || m === 'Sürücü panosu') && kw > 0 && kw <= 22) return evm('pompaPanosu');
  if(m === 'NH sigorta seti (giriş + motor)') return evm('nhSet');
  if(m === 'Topraklama tesisatı (yeni)' || m === 'Topraklama paketi' || m === '⚠ Topraklama paketi (ZORUNLU)') return evm('topraklama');
  if(m === 'Solar DC kablo'){
    // Kesit ile fiyat aynı ürüne ait olmalı (K-08): 6 mm² Koçtaş, 10 mm² kendi kaydı, daha büyük kesit fiyat bekler.
    const sec = Number(scenario && scenario.dcCable && scenario.dcCable.section) || Number((String(item.spec || item.note || '').match(/1×(\d+) mm²/) || [])[1]) || 6;
    if(sec !== 6){
      const k = SOURCED_PRICES['solarDc' + sec];
      if(!k || k.price == null) return {price:null, awaiting:true, unit:'m', kind:'liste', source:'1×' + sec + ' mm² H1Z2Z2-K için kaynaklı fiyat yok · fiyat bekleniyor', group:'—'};
      return {price:k.price, date:k.date, unit:'m', kind:'liste', url:k.url, source:k.source, group:String(k.source).split(' · ')[0]};
    }
    const r = WEB_DEVICE_PRICES.solarDc;
    return {price:r.price, date:r.date, unit:r.unit, kind:'liste', url:r.url, source:r.src, group:'Koçtaş'};
  }
  return null;
}
// Kuyu kolon borusu PN16: Borutherm PN10 fiyatı × 1,45 (SDR17 → SDR11 et kalınlığı/ağırlık oranı) — tahmini.
// Ø110 Borutherm listesinde yok (12.12.2026): Detay Plastik 2026 listesindeki PN16 Ø110 / Ø90 oranıyla (10 / 7 USD/m, 01.05.2026, KDV hariç)
// Borutherm Ø90'dan türetilir; böylece Ø110 aynı tedarikçi düzeyinde kalır ve Ø90'dan ucuz çıkmaz.
const KOLON_BORU_OLCEK = {110:{ref:90, oran:10 / 7, kaynak:'Detay Plastik 2026 listesi (01.05.2026) PE100 PN16 Ø110 10 $/m ÷ Ø90 7 $/m', url:'https://www.detayplastik.com.tr/hdpe-boru-fiyatlari/'}};
function kolonBoruPrice(od){
  const olc = KOLON_BORU_OLCEK[od];
  if(!PE_PIPE_QUOTES.uzunomur[od] && olc && PE_PIPE_QUOTES.uzunomur[olc.ref]){
    const ref = PE_PIPE_QUOTES.uzunomur[olc.ref];
    return {price:money(ref * 1.45 * olc.oran), kind:'liste', source:'Borutherm 06.09.2026 HDPE PN10 Ø' + olc.ref + ' (' + String(ref).replace('.', ',') + ' TL/m) × 1,45 PN16 oranı × ' + olc.oran.toFixed(3).replace('.', ',') + ' Ø' + od + '/Ø' + olc.ref + ' oranı (' + olc.kaynak + ') · tahmini · KDV hariç', url:olc.url};
  }
  const pn10 = PE_PIPE_QUOTES.uzunomur[od];
  if(!pn10) return {price:null, source:'PE100 PN16 Ø'+od+' · kaynaklı fiyat yok · fiyat bekleniyor'};
  return {price:money(pn10*1.45), kind:'liste', source:'Borutherm 06.09.2026 HDPE PN10 Ø'+od+' ('+String(pn10).replace('.',',')+' TL/m) × 1,45 PN16 et kalınlığı oranı · tahmini · KDV hariç',
    url:'https://borutherm.com/fiyat-listesi/altyapi-boru'};
}
// Malzeme payı yalnız net alış kayıtlarına (firma verisi) uygulanır; liste/rayiç/satış fiyatları zaten satış seviyesindedir.
function getMaterialMarkupPct(){ if(S.materialMarkupPct == null || S.materialMarkupPct === '') return MALZEME_PAYI_VARSAYILAN; const v = Number(S.materialMarkupPct); return Number.isFinite(v) && v >= 0 ? v : MALZEME_PAYI_VARSAYILAN; }

function sourcedMeterQuote(key,item,segment,scenario){
  const pipe = key.match(/^HDPE ana boru DN(\d+)$/);
  if(pipe && PE_PIPE_QUOTES[segment]?.[pipe[1]]){
    // PN sınıfı profile göre değil, hattın çalışma basıncına göre seçilir (×1,25 emniyet).
    const workBar = scenario ? (scenario.hatBasiBar||0) + (scenario.filtreKayip||0) : 0;
    const needBar = workBar * 1.25;
    if(needBar > 10) return {price:null, source:'HDPE PN16 veya üstü gerekli ('+workBar.toFixed(1)+' bar çalışma basıncı) · teklif gerekli'};
    const pnSegment = (segment==='maliyet' && needBar > 6) ? 'uzunomur' : segment;
    return {price:PE_PIPE_QUOTES[pnSegment][pipe[1]],source:'Borutherm · 06.09.2026 · HDPE '+(pnSegment==='maliyet'?'6':'10')+' atü · TL/m · KDV hariç · metraj karşılığı, 100 m bağ',
      url:'https://borutherm.com/fiyat-listesi/altyapi-boru'};
  }
  return null;
}
function pricedLine(item, quantity, unitPrice, unit, source, url, extra){
  const total = money(unitPrice * quantity);
  // 10.12.2026 kullanıcı: liste fiyatı satış fiyatıdır; satırda "liste fiyatı" olarak belirtilir.
  if(extra && extra.priceKind === 'liste' && source && !/LİSTE FİYATI/.test(source)) source = source + ' · LİSTE FİYATI (satış, KDV hariç, kâr eklenmez)';
  return Object.assign({status:'priced', quantity, unitPrice, total, low:total, high:total, record:{birim:unit}, source, sourceUrl:url, optional:!!item.optional}, extra||{});
}
const AYRI_TEKLIF_KABLO_NOTU = 'Kuyu içi H07RN8-F su altı kablosu için ayrıca teklif alınız; fiyatı toplama dahil değildir';
function sourcedItemLine(item, scenario, profile){
  const qty = item.amount ?? parseBomQuantity(item.quantity);
  // 1) Kablo: yalnız yapısal tam eşleşme
  if(item.cable){
    // Kuyu içi (su altı) satırına yalnız su altında kullanılabilen kauçuk kablo (H07RN-F) fiyatlanır.
    if(/^dalgic/.test(normalizePriceText(item.material)) && item.cable.type !== 'H07RN-F'){
      return {status:'unpriced', key:'Kablo', awaiting:true, source:item.cable.type+' kuyu içinde su altında kullanılamaz · H07RN-F gerekli · fiyat bekleniyor'};
    }
    // Kuyu içi su altı kablosu (H07RN8-F): fiyat verilmez, toplama dahil edilmez; müşteriden ayrıca teklif alması istenir.
    if(/^dalgic/.test(normalizePriceText(item.material))) return {status:'unpriced', key:'Kablo', ayriTeklif:true, source:AYRI_TEKLIF_KABLO_NOTU};
    const q = cablePrice(item.cable);
    if(q.price == null) return {status:'unpriced', key:'Kablo', awaiting:true, source:q.reason};
    // Net alış (EVM, bayi listesi) zararına satılmaz: malzeme payı eklenir. Liste fiyatı satış fiyatıdır: pay eklenmez.
    const cm = q.kind === 'alis' ? 1 + getMaterialMarkupPct()/100 : 1;
    const csrc = q.kind === 'alis' ? q.source + ' + %' + getMaterialMarkupPct() + ' malzeme payı' : q.source;
    return pricedLine(item, qty, money(q.price * cm), 'm', csrc, q.url, {key:'Kablo '+item.cable.label, priceKind:q.kind, netPrice:q.net != null ? q.net : q.price,
      priceDate:q.date, priceBase:'TL', priceSource:q.group});
  }
  const evm = evmDeviceQuote(item, scenario);
  if(evm && evm.price == null) return {status:'unpriced', key:item.material, awaiting:true, source:evm.source};
  if(evm){
    const markup = 1 + getMaterialMarkupPct()/100;
    return pricedLine(item, qty, money(evm.price * (evm.kind === 'alis' ? markup : 1)), evm.unit,
      evm.source + (evm.kind === 'alis' ? ' + %' + getMaterialMarkupPct() + ' malzeme payı' : ''), evm.url, {key:item.material, priceKind:evm.kind, netPrice:evm.price,
      priceDate:evm.date, priceBase:'TL', priceSource:evm.group});
  }
  const pk = item.priceKey;
  if(!pk) return null;
  // 2) Kuyu kolon borusu
  const kb = pk.match(/^kolonBoru(\d+)$/);
  if(kb){
    const q = kolonBoruPrice(+kb[1]);
    if(q.price == null) return {status:'unpriced', key:pk, awaiting:true, source:q.source};
    return pricedLine(item, qty, q.price, 'm', q.source, q.url, {key:pk, priceKind:q.kind, priceDate:'2026-09-06', priceBase:'TL', priceSource:'Borutherm HDPE fiyat listesi'});
  }
  // 3) Depo → bahçe hidrofor kalemleri (kaynak: aynı profil tablosundan türetme; açıkça yazılır)
  const segment = resolveInvestmentSegment(item, profile);
  const b = scenario && scenario.booster;
  if(pk === 'boosterPump' && b){
    const perKw = FIYAT_DATA_DETAYLI['Dalgic pompa'][segment].fiyat;
    // 10.12.2026: önceki × 0,80 (yüzey pompası daha ucuz kabulü) kanıtsız indirimdi; kaldırıldı.
  const tl = perKw * b.motorKw;
    return pricedLine(item, 1, money(tl * fxFactor('Dalgic pompa')), 'adet', 'Kabul: dalgıç pompa '+segment+' sınıfı kW fiyatı × '+b.motorKw+' kW (yüzey pompası, indirim uygulanmadı) · teyit edin'+fxNote(tl), null, {key:pk, priceKind:'kabul', priceBase:'USD', priceDate:FX_BASE.date, priceSource:LISTESIZ_SRC});
  }
  if(pk === 'boosterPano' && b){
    const base = FIYAT_DATA_DETAYLI['Pompa panosu'][segment].fiyat;
    const bp = base * Math.min(2.6, Math.max(0.6, b.motorKw/7.5));
    return pricedLine(item, 1, money(bp * usdKurFactor()), 'adet', 'Pompa panosu '+segment+' sınıfı, güce göre ölçeklenmiş · listede yok'+fxNote(bp), null, {key:pk, priceKind:'kabul', priceBase:'USD', priceDate:FX_BASE.date, priceSource:LISTESIZ_SRC});
  }
  if(pk === 'boosterInverter' && b){
    const perKw = FIYAT_DATA_DETAYLI['Solar pompa inverteri'][segment].fiyat;
    const kw = secInv(b.motorKw*1.1);
    return pricedLine(item, 1, money(perKw * kw * fxFactor('Solar pompa inverteri')), 'adet', 'Solar pompa inverteri '+segment+' sınıfı × '+kw+' kW'+fxNote(perKw * kw), null, {key:pk, priceKind:'liste', priceBase:'USD', priceDate:FIYAT_DATA_DETAYLI['Solar pompa inverteri'][segment].tarih || FX_BASE.date, priceSource:FIYAT_DATA_DETAYLI['Solar pompa inverteri'][segment].kaynak ? String(FIYAT_DATA_DETAYLI['Solar pompa inverteri'][segment].kaynak).split(' · ')[0] : LISTESIZ_SRC});
  }
  // Solar pompa sürücüsü: yalnız ürün (model + kapasite) fiyatı kullanılır; TL/kW tablosundan türetilmez (11.12.2026, burak).
  if(/^solarSurucu/.test(pk)){
    let skk = kademeKayit(pk), sr = skk.rec, yedekNot = '';
    // 12.12.2026 (burak): 1,5 kW trifaze solar sürücü piyasada fiyatlı bulunamadı; bir üst güçteki (2,2 kW) fiyatlı sürücü konur ve satırda yazılır.
    // K-11 / K-28 (Ruflo denetimi 12.12.2026): monofaze 1,5 ve 2,2 kW solar sürücünün kaynaklı fiyatı bulunamadı (Solinved, idefix, n11 tarandı);
    // monofaze çıkışlı fiyatlı en küçük üst güç (4 kW Solinved, 3×220 V) konur ve satırda yazılır. Teklif kısmi kalmaz.
    const YEDEK_SURUCU = {solarSurucu1_5:['solarSurucu2_2'], solarSurucu1_5mono:['solarSurucu2_2mono','solarSurucu4mono'], solarSurucu2_2mono:['solarSurucu4mono']};
    let yedekKw = null;
    const kwYaz = k => k.replace('solarSurucu', '').replace('mono', '').replace('_', ',');
    if(!(sr && sr.price != null) && YEDEK_SURUCU[pk]){
      for(const yKey of YEDEK_SURUCU[pk]){ const yk = kademeKayit(yKey); if(yk.rec && yk.rec.price != null){ skk = yk; sr = yk.rec; yedekKw = kwYaz(yKey);
        yedekNot = ' · DİKKAT: ' + kwYaz(pk) + ' kW' + (/mono$/.test(pk) ? ' monofaze' : '') + ' sürücünün fiyatı bulunamadığı için ' + yedekKw + ' kW sürücü kondu'; break; } } }
    if(sr && sr.price != null){
      const kdvH = sr.kdv === 'dahil' ? money(sr.price / 1.2) : sr.price;
      // İlan fiyatı USD bazlı taşınır (panel/sürücü kuralı); bayi alışı TL ve malzeme payıyla.
      const fxOn = sr.fx && sr.kind !== 'alis';
      if (fxOn && sr.usdNet > 0) {
        const rate = YATIRIM_REFERANS_2026.usdTry;
        const source = sr.source + yedekNot + ' · ' + sr.usdNet.toFixed(2) + ' USD × ' + rate + ' TL/USD · kur tarihi ' + YATIRIM_REFERANS_2026.exchangeDate;
        return pricedLine(item, qty, money(sr.usdNet * rate), 'adet', source, sr.url,
          {kademeUyumsuz:skk.uyumsuz, mensei:sr.mensei, yedekSurucu:!!yedekNot, yedekKw, key:pk, priceKind:'liste', priceBase:'USD', priceDate:sr.date, priceSource:String(sr.source).split(' · ')[0], netPrice:money(sr.usdNet * rate)});
      }
      const sale = sr.kind === 'alis' ? money(kdvH * (1 + getMaterialMarkupPct()/100)) : money(kdvH * (fxOn ? usdKurFactor() : 1));
      return pricedLine(item, qty, sale, 'adet', sr.source + yedekNot + (sr.kind === 'alis' ? ' + %' + getMaterialMarkupPct() + ' malzeme payı' : fxOn ? fxNote(kdvH) : ''), sr.url, {kademeUyumsuz:skk.uyumsuz, mensei:sr.mensei, yedekSurucu:!!yedekNot, yedekKw, key:pk, priceKind:sr.kind || 'liste', netPrice:kdvH, priceDate:sr.date, priceBase:fxOn ? 'USD' : 'TL', priceSource:String(sr.source).split(' · ')[0]});
    }
    return {status:'unpriced', key:pk, awaiting:true, source:'Ürün fiyatı doğrulanmadı: ' + (scenario && scenario.invKW) + ' kW' + (/mono$/.test(pk) ? ' monofaze çıkışlı' : '') + ' solar pompa sürücüsü için tedarikçi fiyatı girin (bayi listesi anahtarı: ' + pk + ').'};
  }
  // 4) Doğrudan kaynaklı kalemler (fiyat kademesine özel ürün varsa o)
  const kk = kademeKayit(pk), rec = kk.rec, kn = kademeNotu(kk), ku = {kademeUyumsuz:kk.uyumsuz, marka:rec && rec.marka, mensei:rec && rec.mensei, urun:rec && kk.key.includes('@') ? rec.urun || null : null};
  if(!rec) return null;
  // USD liste fiyatı: güncel kurla TL, kur ve tarihi kaynakta yazılır (liste fiyatı = satış fiyatı, KDV hariç)
  if(rec.usd > 0){
    const rate = Number(YATIRIM_REFERANS_2026.usdTry) || FX_BASE.usdTry, tl = money(rec.usd * rate);
    return pricedLine(item, qty, tl, rec.unit, rec.source + ' × ' + String(Math.round(rate * 100) / 100).replace('.', ',') + ' TL/USD (kur tarihi ' + (YATIRIM_REFERANS_2026.exchangeDate || FX_BASE.date) + ')' + kn, rec.url,
      {...ku, key:kk.key, priceKind:rec.kind || 'liste', netPrice:tl, priceDate:rec.date, priceBase:'USD', priceSource:String(rec.source).split(' · ')[0]});
  }
  if(rec.price == null) return {status:'unpriced', key:pk, awaiting:true, source:rec.source};
  if(rec.kind === 'kabul'){ // listede yok → USD bazlı, TL gösterilir
    return pricedLine(item, qty, money(rec.price * usdKurFactor()), rec.unit, rec.source + fxNote(rec.price) + kn, rec.url, {...ku, key:kk.key, priceKind:'kabul', netPrice:rec.price,
      priceDate:FX_BASE.date, priceBase:'USD', priceSource:LISTESIZ_SRC});
  }
  const markup = rec.kind === 'alis' ? 1 + getMaterialMarkupPct()/100 : 1;
  const unitPrice = money(rec.price * markup);
  const src = rec.kind === 'alis' ? rec.source + ' + %' + getMaterialMarkupPct() + ' malzeme payı' : rec.source;
  return pricedLine(item, qty, unitPrice, rec.unit, src + kn, rec.url, {...ku, key:kk.key, priceKind:rec.kind, netPrice:rec.price,
    priceDate:rec.date, priceBase:'TL', priceSource:String(rec.source).split(' · ').slice(0, rec.kind === 'alis' ? 2 : 1).join(' · ')});
}
// Kablo/kolon borusu satırları yazıdan asla eşleştirilmez.
function isStructuredOnlyMaterial(material){
  const m = normalizePriceText(material);
  return /^(dalgic pompa kolon kablosu|kolon enerji kablosu|ana kolon kablosu|hidrofor besleme kablosu|kuyu kolon borusu)/.test(m);
}
function calculateInvestmentLine(item, scenario, profile){
  if(!item || isInfoOnlyMaterial(item.material)) return { status:'info' };

  const direct = sourcedItemLine(item, scenario, profile);
  if(direct) return direct;
  if(isStructuredOnlyMaterial(item.material)) return {status:'unpriced', awaiting:true, source:'Kablo/boru bilgisi yapısal değil · fiyat bekleniyor'};

  const key = resolveInvestmentKey(item);
  if(!key) return { status:'unpriced', optional:!!item.optional };

  if(key==='DC koruma ekipmanlari') return {status:'unpriced',key,awaiting:true,source:'Sigorta ve yuvası, ayırıcı ve parafudr ürün kodlarıyla eşleşen tam set fiyatı bekleniyor'};
  if(key==='Dalgic pompa' && scenario.pumpOutsideCatalogue) return {status:'unpriced',key,awaiting:true,source:'Katalogdaki modellerin hiçbiri bu debi/basma noktasında çalışmıyor · üretici teklifi gerekli'};
  if(key==='Solar panel' && scenario.pW===450 && resolveInvestmentSegment(item,profile)==='maliyet'){
    const base = kdvHaric(7659.40);
    const unitPrice = money(base * fxFactor(key));
    const total = money(scenario.toplamP * unitPrice);
    return {status:'priced',key,quantity:scenario.toplamP,record:{birim:'adet'},unitPrice,total,low:total,high:total,priceKind:'liste',priceBase:'USD',priceDate:'2026-12-10',
      sourceUrl:'https://www.gezegensolar.com/monokristal-half-cut-gunes-panelleri',source:'Gezegen Solar · 10.12.2026 · 450 W half-cut · 7.659,40 TL KDV dahil → KDV hariç'+fxNote(base)};
  }
  const record = FIYAT_DATA_DETAYLI[key];
  if(!record) return { status:'unpriced', key:key, optional:!!item.optional };

  const segment = resolveInvestmentSegment(item, profile);
  const tier = record[segment];
  if(!tier || !(tier.fiyat > 0)) return { status:'unpriced', key:key, optional:!!item.optional };

  const quantity = resolveInvestmentQuantity(key, item, scenario);
  if(!(quantity > 0)) return { status:'info' };

  const multiplier = resolveInvestmentMultiplier(key, item, scenario);
  const quote = sourcedMeterQuote(key,item,segment,scenario);
  if(quote && quote.price == null) return {status:'unpriced', key, awaiting:true, optional:!!item.optional, source:quote.source};
  const baseUnit = (quote?.price ?? tier.fiyat) * multiplier;
  const listless = !quote && !tier.kaynak;
  const fx = FX_ITEMS[key] || listless;
  let unitPrice = money(baseUnit * (fx ? usdKurFactor() : 1));
  let baseTotal = money(unitPrice * quantity);
  const band = resolveVolatilityRange(record, item);
  let tierSource = tier.kaynak ? tier.kaynak + ' · ' + segment + ' sınıfı' : 'Uygulama 2026 piyasa referans tablosu · listede yok · '+segment+' sınıfı ('+tier.marka+') · KDV hariç kabul';
  // 11.12.2026 (burak): ürünler adet fiyatıyla yazılır. Tablo W/kW başına tutulur; teklife "adet × adet fiyatı" olarak geçer.
  let outRecord = record, outQty = quantity;
  // Yalnız panelde: kaynak TL/W ise seçilen panelin adet fiyatına çevrilir. Sürücü TL/kW'dan türetilmez (aşağıda ürün fiyatı aranır).
  const pieceSize = key === 'Solar panel' ? Number(scenario.pW) : 0;
  if(pieceSize > 0){
    const pieces = Math.round(quantity / pieceSize);
    if(pieces > 0){
      const perUnit = unitPrice;
      unitPrice = money(perUnit * pieceSize);
      baseTotal = money(unitPrice * pieces);
      tierSource += ' · ' + String(perUnit).replace('.',',') + ' TL/' + record.birim + ' × ' + String(pieceSize).replace('.',',') + ' ' + (key === 'Solar panel' ? 'W' : 'kW') + ' = adet fiyatı';
      outRecord = Object.assign({}, record, {birim:'adet'});
      outQty = pieces;
    }
  }

  return {
    status:'priced',
    key:key,
    source:(quote?.source || tierSource) + (fx ? fxNote(baseUnit) : ''),
    sourceUrl:quote?.url || tier.url,
    priceKind:'liste',
    priceBase:fx ? 'USD' : 'TL',
    priceDate:quote ? '2026-09-06' : (tier.tarih || FX_BASE.date),
    priceSource:quote ? 'Borutherm HDPE fiyat listesi' : (tier.kaynak ? tier.kaynak.split(' · ')[0] : LISTESIZ_SRC),
    record:outRecord,
    segment:segment,
    optional:!!item.optional,
    quantity:outQty,
    unitPrice,
    total:baseTotal,
    low:baseTotal * band.low,
    high:baseTotal * band.high
  };
}

function money(value){
  // Kuruşa yarım yukarı yuvarlama. value*100 kayan noktada ...,4999 çıkabildiği için
  // önce 6 basamağa sabitlenir (ör. 119111.605 → 119111.61).
  return Math.round(Number((value * 100).toFixed(6))) / 100;
}
function ledgerTl(value){
  return value.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';
}

// Müşteri ekranında ön hesap tutarı tam liraya yuvarlanır; yönetici görünümünde kuruş kalır.
function tutarTl(value){
  return typeof isFirmaModu === 'function' && isFirmaModu() ? ledgerTl(value) : Math.round(value).toLocaleString('tr-TR') + ' TL';
}

/* ── İŞÇİLİK (ekip-saat) ──────────────────────────────────────────────────────────────────────
   İşçilik malzeme fiyatından türetilmez; iş kalemi × ekip-saat normu × ekip saat ücreti.
   Müşteri dosyasında tek etkin saat ücreti ve etkin nakliye bedeli bulunur (genel gider ve kâr 0); ayrıntılı ayarlar
   yalnız yönetici girişinden sonra firma verisinden gelir. Kazı, kepçe, kamyon, vinç ve sondaj işleri teklif kapsamı dışındadır. */
const LABOR_DEFAULTS = Object.assign({}, SMF.iscilik);
// Geçmiş işçilik referansları yalnız firma verisinde bulunur; müşteri dosyasında boştur.
const LABOR_REFERENCES = [];
const LABOR_EXCLUSIONS = 'Kazı, kanal açma/kapatma, kepçe, kamyon, vinç, sondaj ve kuyu temizliği bu teklife dahil değildir.';
function getLaborSettings(){
  const num = (v, d) => { if(v == null || v === '') return d; const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : d; };
  return {
    crewRateTl: num(S.laborRateTl, LABOR_DEFAULTS.crewRateTl),
    overheadPct: num(S.overheadPct, LABOR_DEFAULTS.overheadPct),
    profitPct: num(S.profitPct, LABOR_DEFAULTS.profitPct),
    profitMode: S.profitMode === 'margin' ? 'margin' : 'markup',
    mobilizationTl: num(S.mobilizationTl, LABOR_DEFAULTS.mobilizationTl)
  };
}
// Kâr: 'markup' maliyet üstüne (100 → 120), 'margin' satış fiyatı içindeki pay (100 → 125).
function applyProfit(cost, pct, mode){
  if(mode === 'margin') return pct >= 100 ? cost : money(cost / (1 - pct/100));
  return money(cost * (1 + pct/100));
}
function cableLaborRate(section){ return section > 50 ? 0.06 : section >= 25 ? 0.035 : 0.02; }
// Bir BOM satırının ekip-saati ve hangi iş grubuna ait olduğu.
function laborHoursForItem(item, scenario){
  const qty = Number(item.amount ?? parseBomQuantity(item.quantity)) || 0;
  const L = item.labor || {};
  const m = normalizePriceText(item.material);
  const n = Math.max(1, Number(scenario && scenario.nKuyu) || 1);
  if(L.type === 'cable'){
    // Mevcut borudan çekme, açık kanala sermeye göre ~%25 daha uzun sürer (kılavuz tel, çekme, sıkışma).
    const f = L.route === 'boru' ? 1.25 : 1;
    return {h: (L.meters||qty) * cableLaborRate(L.section||10) * f + 0.5 * (L.ends||2), work: L.route === 'boru' ? 'Kablo çekimi (mevcut borudan) ve uç bağlantıları' : 'Kablo çekimi ve uç bağlantıları'};
  }
  if(L.type === 'conduit') return {h: 0.02 * (L.meters||qty), work:'Koruma borusu serimi (kazı hariç)'};
  if(L.type === 'panel') return {h: 6 * qty, work:'Pano montajı ve bağlantısı'};
  if(L.type === 'device') return {h: 0.5 * qty, work:'Pano içi cihaz montajı'};
  if(L.type === 'earthing') return {h: 4 * qty, work:'Topraklama'};
  if(L.type === 'earthTest') return {h: 1, work:'Topraklama ölçümü ve doğrulama'};
  if(L.type === 'pv') return {h: 0.6 * (L.count||qty), work:'Panel ve konstrüksiyon montajı'};
  if(L.type === 'inverter') return {h: 4 * qty, work:'Sürücü montajı ve ayarı'};
  if(L.type === 'dcCable') return {h: 0.015 * (L.meters||qty), work:'DC kablo çekimi'};
  if(L.type === 'boosterPump') return {h: 4, work:'Hidrofor montajı'};
  if(L.type === 'pipe') return {h: 0, work:''};                       // kolon borusu pompa indirme işine dahil
  if(m === 'dalgic pompa'){
    const depth = Number(scenario && scenario.pompaDer) || 30;
    return {h: (4 + 0.08 * depth) * n, work:'Pompa indirme (kuyuya montaj, kolon borusu ve askı)'};
  }
  if(/^(hdpe|pvc|galvaniz) ana boru/.test(m)) return {h: 0.03 * qty, work:'Ana boru döşeme ve ekler (kazı hariç)'};
  if(/^(kum filtre|disk filtre)/.test(m)) return {h: 3 * qty, work:'Filtre grubu ve kolektör'};
  if(/^depo$/.test(m)) return {h: 6, work:'Depo yerleşimi ve bağlantısı (vinç hariç)'};
  if(item.category === 'Sulama dağıtım sistemi'){
    if(item.unit === 'm') return {h: 0.002 * qty, work:'Lateral / damla boru serimi'};
    if(/damlatici/.test(m)) return {h: 0.003 * qty, work:'Damlatıcı takımı'};
    return {h: 0.15 * qty, work:'Başlık / fıskiye montajı'};
  }
  if(/vana|cekvalf|check valve/.test(m)) return {h: 0.3 * qty, work:'Vana ve armatür montajı'};
  if(/^(dirsek|t parcasi|reduksiyon|rakor|flans)$/.test(m)) return {h: 0.2 * qty, work:'Fitting montajı'};
  if(/^(manometre|debimetre|basinc regulatoru|basinc regulasyon grubu)/.test(m)) return {h: 0.3 * qty, work:'Ölçüm ve regülasyon'};
  return {h:0, work:''};
}
function buildLaborRows(bom, scenario, sectionOf){
  const set = getLaborSettings();
  const groups = {};
  for(const item of bom.items){
    if(item.paket && (!FIYAT_KADEMELERI[fiyatKademesi()].paket || (Array.isArray(S.paketHaric) && S.paketHaric.includes(item.paket)))) continue;
    if(item.optional || isInfoOnlyMaterial(item.material)) continue;
    const r = laborHoursForItem(item, scenario);
    if(!(r.h > 0)) continue;
    const section = sectionOf(item);
    const k = section + '|' + r.work;
    groups[k] = groups[k] || {section, work:r.work, h:0};
    groups[k].h += r.h;
  }
  const rows = Object.values(groups).map(g => {
    const h = Math.round(g.h * 10) / 10;
    return {section:g.section, name:'İşçilik · ' + g.work, quantity:h, unit:'ekip-saat', unitPrice:set.crewRateTl, total:money(h * set.crewRateTl), labor:true, source:'Ekip-saat normu × ekip saat maliyeti'};
  });
  for(const section of ['electric','water']){
    if(!rows.some(r => r.section === section)) continue;
    rows.push({section, name:'İşçilik · Keşif, test ve devreye alma', quantity:4, unit:'ekip-saat', unitPrice:set.crewRateTl, total:money(4*set.crewRateTl), labor:true, source:'Sabit 4 ekip-saat'});
    rows.push({section, name:'Nakliye ve mobilizasyon (ekip aracı, 2 sefer)', quantity:2, unit:'sefer', unitPrice:set.mobilizationTl, total:money(2*set.mobilizationTl), labor:true, source:'Kabul, ayarlanabilir'});
  }
  return {rows, settings:set};
}

function buildInvestmentModel(bom, scenario){
  const profile = getInvestmentProfile();
  if(!bom || !scenario) return {available:false, profile};
  if(!scenario.electricOnly && !(Number(S.gunlukSu) > 0)) return {available:false, profile, reason:'Günlük su ihtiyacı girilmeden maliyet hesaplanmaz.'};
  const isElectric = item => item.category === 'Elektrik ve enerji' ||
    /^(Dalgıç pompa kolon kablosu|Kuru çalışma koruma|Seviye elektrodu|Seviye sensörü|Otomasyon|Kuyu başı kapağı|Dalgıç kablo ek seti)/.test(item.material);
  const rows = [];
  const paketVar = FIYAT_KADEMELERI[fiyatKademesi()].paket, paketHaric = Array.isArray(S.paketHaric) ? S.paketHaric : [];
  for(const item of bom.items){
    if(item.optional || isInfoOnlyMaterial(item.material)) continue;
    if(item.paket && (!paketVar || paketHaric.includes(item.paket))) continue;   // elzem olmayan ek yalnız Uzun ömür paketinde
    const line = calculateInvestmentLine(item,scenario,profile);
    const electric = isElectric(item);
    const id = JSON.stringify([scenario.tipi,item.material,item.note]);
    const yedekAd = line.yedekSurucu ? ' (uygun güçte sürücünün fiyatı bulunamadığı için ' + (line.yedekKw || '2,2') + ' kW sürücü kondu)' : '';
    rows.push({id,section:electric?'electric':'water',name:item.material + yedekAd, yedekSurucu:!!line.yedekSurucu,
      quantity:line.quantity ?? item.amount ?? parseBomQuantity(item.quantity),
      source:line.source, sourceUrl:line.sourceUrl, priceKind:line.priceKind, netPrice:line.netPrice, awaiting:!!line.awaiting,
      priceDate:line.priceDate, priceBase:line.priceBase || 'TL', priceSource:line.priceSource, spec:kademeSpec(item.spec, line.urun),
      kademeUyumsuz:!!line.kademeUyumsuz, ayriTeklif:!!line.ayriTeklif, marka:line.marka || null, mensei:line.mensei || null, paket:item.paket || null,
      unit:line.record?.birim || item.unit || '', unitPrice:line.unitPrice,
      total:line.total});
  }
  const labor = buildLaborRows(bom, scenario, item => isElectric(item) ? 'electric' : 'water');
  const set = labor.settings;
  const totals = {}, breakdown = {};
  let materialCenter = 0, laborCostAll = 0;
  for(const section of ['electric','water']){
    const materials = money(rows.filter(r=>r.section===section).reduce((sum,r)=>sum+(r.total??0),0));
    const sectionLabor = labor.rows.filter(r=>r.section===section);
    if(!sectionLabor.length && !(materials > 0)){ totals[section] = 0; breakdown[section] = {materials:0, laborCost:0, overhead:0, profit:0}; continue; }
    const laborCost = money(sectionLabor.reduce((s,r)=>s+r.total,0));
    const overhead = money(laborCost * set.overheadPct/100);
    const laborSale = applyProfit(laborCost + overhead, set.profitPct, set.profitMode);
    const profit = money(laborSale - laborCost - overhead);
    rows.push(...sectionLabor);
    rows.push({section,name:'Genel gider (%'+set.overheadPct+', işçilik maliyeti üzerinden)',quantity:1,unit:'iş',unitPrice:overhead,total:overhead,labor:true});
    rows.push({section,name:'Kâr ('+(set.profitMode==='margin'?'marj':'maliyet üstü')+' %'+set.profitPct+', işçilik + genel gider üzerinden)',quantity:1,unit:'iş',unitPrice:profit,total:profit,labor:true});
    materialCenter = money(materialCenter + materials);
    laborCostAll = money(laborCostAll + laborCost);
    totals[section] = money(materials + laborSale);
    breakdown[section] = {materials, laborCost, overhead, profit, laborSale};
  }
  if(!scenario.electricOnly && (S.sistemTercih==='sebeke' || S.sistemTercih==='hibrit')){
    for(const [key,name] of [['gridQuote','Şebeke bağlantı bedeli'],['transformerQuote','Trafo temin ve kurulumu']]){
      const price = S[key] ?? undefined;
      rows.push({section:'electric',name,quantity:1,unit:'iş',unitPrice:price,total:price});
      totals.electric = money(totals.electric + (price??0));
    }
  }
  const days = S.seasonDays ?? Math.round(getSeasonMonthsForInvestment()*30);
  const tariff = S.energyTariff ?? YATIRIM_REFERANS_2026.electricTariffTlKwh;
  const demand = scenario.dailyKwh != null ? scenario.dailyKwh : scenario.kWGer * scenario.sSure * scenario.nKuyu;
  const solarSupply = (scenario.toplamP||0) * (scenario.pW||0) / 1000 * (GP[S.ilSecim]||5.2) * (scenario.solarPerfFactor||0.75);
  const gridOnly = S.sistemTercih==='sebeke';
  const hybrid = S.sistemTercih==='hibrit';
  const solarKwh = gridOnly ? 0 : Math.min(demand,solarSupply,hybrid ? demand*(S.solarShare??58.5)/100 : demand);
  const gridKwh = gridOnly || hybrid ? demand-solarKwh : 0;
  const dailyCost = money(gridKwh*tariff);
  const seasonCost = money(gridKwh*days*tariff);
  const totalInvestment = money(totals.electric+totals.water);
  const materialRows = rows.filter(r=>!r.labor);
  const ayriTeklifKalemleri = materialRows.filter(r=>r.ayriTeklif).map(r=>r.name);   // toplama dahil değil, ayrıca teklif alınacak (kısmi sayılmaz)
  const fiyatlanabilir = materialRows.filter(r=>!r.ayriTeklif);
  const unpricedCore = fiyatlanabilir.filter(r=>r.total==null).map(r=>r.name);
  const assumedItems = materialRows.filter(r=>r.priceKind==='kabul' && r.total>0).map(r=>r.name);
  const priced = fiyatlanabilir.length-unpricedCore.length;
  const coverage = fiyatlanabilir.length ? priced/fiyatlanabilir.length : 1;
  const partial = unpricedCore.length > 0;
  const priceDate = YATIRIM_REFERANS_2026.updatedAt;
  const laborWarnings = [];
  // İşçilik uyarıları iç maliyet bilgisidir: yalnız firma görünümünde üretilir (müşteri dosyasında kâr 0 olarak durur).
  if(typeof isFirmaModu === 'function' && isFirmaModu()){
    if(set.crewRateTl < LABOR_DEFAULTS.crewRateTl) laborWarnings.push('Ekip saat ücreti ('+set.crewRateTl+' TL) ekip maliyetinin ('+LABOR_DEFAULTS.crewRateTl+' TL) altında: işçilik zararına satılıyor.');
    if(set.profitPct <= 0) laborWarnings.push('Kâr oranı %'+set.profitPct+': satış fiyatı maliyetin altında veya eşit.');
  }
  const priceWarnings = priceFreshnessWarnings(materialRows);
  return {available:true,profile,rows,...totals,breakdown,laborSettings:set,laborCost:laborCostAll,days,tariff,gridKwh,solarKwh,unmetKwh:Math.max(0,demand-gridKwh-solarKwh),demandKwh:demand,solarSupplyKwh:solarSupply,
    priceWarnings, ayriTeklifKalemleri, usdTry:YATIRIM_REFERANS_2026.usdTry, cableListSetting:{column:getCableListColumn(), discountPct:getCableDiscountPct()},
    dailyCost,seasonCost,totalInvestment,firstSeason:money(totalInvestment+seasonCost), materialCenter,unpricedCore,assumedItems,partial,laborWarnings,laborReferences:LABOR_REFERENCES,
    totalInvestmentText:tutarTl(totalInvestment)+(partial?' (kısmi toplam)':''),
    materialCenterText:ledgerTl(materialCenter), materialRangeText:'ön keşif',rangeText:'ön keşif',
    matchedText:priced+'/'+fiyatlanabilir.length+' kalem',coverageText:Math.round(100*coverage)+'% fiyat kapsamı',
    confidence:buildInvestmentConfidence({unpricedCore},coverage),
    quoteHeader:quoteHeaderText(priceDate),
    exclusions:LABOR_EXCLUSIONS,
    totalNote:'Tüm tutarlar KDV hariçtir (KDV %20 ayrıca eklenir). Malzeme: liste/rayiç fiyatı satış fiyatı olarak girer (kâr eklenmez); Bircan Elektrik alış kayıtlarına %'+getMaterialMarkupPct()+' malzeme payı eklenir. '+
      'İşçilik ekip-saat normundan hesaplanır ve malzeme fiyatından bağımsızdır; genel gider ve kâr ayrı satırdadır. '+LABOR_EXCLUSIONS+
      (partial ? ' Fiyatı bekleyen kalem olduğu için toplam kısmidir: '+unpricedCore.join(', ')+'.' : '') +
      (assumedItems.length ? ' Kabul fiyatıyla girilen kalem: '+assumedItems.join(', ')+'.' : '') +
      (ayriTeklifKalemleri.length ? ' Toplama dahil değildir, ayrıca teklif alınız: '+ayriTeklifKalemleri.join(', ')+' (H07RN8-F su altı kablosu).' : ''),
    // Müşteri görünümü notu: alış, pay, genel gider, kâr ve ekip-saat bilgisi içermez.
    // Kapsam dışı işler ve kısmi toplam uyarısı ekranda ayrıca gösterildiği için burada tekrarlanmaz.
    customerNote:'Tüm tutarlar KDV hariçtir (KDV %20 ayrıca eklenir). İşçilik, montaj, test ve devreye alma tek kalemde gösterilir.' +
      (ayriTeklifKalemleri.length ? ' Kuyu içi H07RN8-F su altı kablosunun bedeli toplama dahil değildir; bu kablo için ayrıca teklif alınız.' : '')};
}
// "Bircan Elektrik | Aralık 2026 tahmini kurulum bedeli · KDV hariç" — ay/yıl gerçek tarihten gelir.
function quoteHeaderText(priceDate, now){
  const d = now || new Date();
  const ay = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'][d.getMonth()];
  const pd = String(priceDate||'').split('-');
  const pdText = pd.length === 3 ? pd[2]+'.'+pd[1]+'.'+pd[0] : priceDate;
  return {title:'Bircan Elektrik | '+ay+' '+d.getFullYear()+' tahmini kurulum bedeli · KDV hariç', sub:'Bircan Elektrik • fiyat veri tarihi '+pdText+' • KDV hariç ön tahmin'};
}

/* ── KAYITLI TEKLİFLER ──────────────────────────────────────────────────────────────────────────
   Teklif kaydedildiği andaki satırlar, toplamlar, kur, tarife ve fiyat veri tarihiyle saklanır (tarayıcının kendi
   deposunda, yalnız bu cihazda). Eski teklif açıldığında yeniden hesaplanmaz; güncel fiyatla hesap ayrıca istenir. */
const QUOTE_STORE_KEY = 'bircanSulamaTeklifler';
const QUOTE_STORE_MAX = 40;
function quoteStore(){ try { return (typeof localStorage !== 'undefined' && localStorage) ? localStorage : null; } catch(e){ return null; } }
function readQuotes(){
  const st = quoteStore(); if(!st) return [];
  try { const v = JSON.parse(st.getItem(QUOTE_STORE_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch(e){ return []; }
}
function snapshotInputs(){
  const out = {};
  for(const k of Object.keys(S)){
    if(k.startsWith('_')) continue;
    const v = S[k];
    if(v == null || ['string','number','boolean'].includes(typeof v)) out[k] = v;
  }
  return out;
}
// K-31 (Ruflo denetimi 12.12.2026): müşteri ekranında kaydedilen / indirilen teklif iç maliyet taşımaz (işçilik saat ücreti, genel gider,
// kâr, malzeme payı, alış kaydı ve kaynak notları). Satır adı, miktar, birim fiyat ve toplam kalır; işçilik satırları tek bedel gibi okunur.
function musteriTeklifKopyasi(cost){
  const c = JSON.parse(JSON.stringify(cost || {}));
  delete c.laborSettings; delete c.breakdown; delete c.laborCost; delete c.laborReferences; delete c.priceWarnings;
  if(c.customerNote) c.totalNote = c.customerNote; else delete c.totalNote;
  const IC = ['source','sourceUrl','priceKind','priceDate','priceSource','priceBase','netPrice','note','notes','purchase','alis','markup','markupPct','basePrice','listPrice','discountPct','evm','calc','formula'];
  (c.rows || []).forEach(function(r){
    IC.forEach(function(k){ delete r[k]; });
    if(r.labor){ r.name = 'İşçilik, montaj, test ve devreye alma'; r.spec = ''; r.quantity = 1; r.unit = 'iş'; r.unitPrice = r.total; }
  });
  const IC_METIN = /alış kay|alış fiyat|net alış|\bEVM\b|Hali[l]|iskonto|malzeme payı|ekip-saat|genel gider|kâr \(/i;
  Object.keys(c).forEach(function(k){
    if(Array.isArray(c[k]) && c[k].every(function(x){ return typeof x === 'string'; })) c[k] = c[k].filter(function(x){ return !IC_METIN.test(x); });
    else if(typeof c[k] === 'string' && IC_METIN.test(c[k])) delete c[k];
  });
  return c;
}
function snapshotQuote(cost, meta){
  const now = new Date();
  const musteriEkrani = !(typeof isFirmaModu === 'function' && isFirmaModu());
  return {
    id: 'T' + now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
    savedAt: now.toISOString(),
    mode: (meta && meta.mode) || 'tam',
    label: (meta && meta.label) || 'Teklif',
    scenarioType: (meta && meta.scenarioType) || '',
    usdTry: YATIRIM_REFERANS_2026.usdTry,
    exchangeDate: YATIRIM_REFERANS_2026.exchangeDate || null,
    tariff: cost.tariff,
    priceDataDate: YATIRIM_REFERANS_2026.updatedAt,
    laborSettings: musteriEkrani ? {} : JSON.parse(JSON.stringify(cost.laborSettings || {})),
    cost: musteriEkrani ? musteriTeklifKopyasi(cost) : JSON.parse(JSON.stringify(cost)),
    inputs: snapshotInputs()
  };
}
function saveQuote(snap){
  const st = quoteStore(); if(!st) return false;
  const list = readQuotes().filter(q => q.id !== snap.id);
  list.unshift(snap);
  st.setItem(QUOTE_STORE_KEY, JSON.stringify(list.slice(0, QUOTE_STORE_MAX)));
  return true;
}
/* 11.12.2026 (burak): teklif bilgisayara dosya olarak indirilir ve geri yüklenir. Sunucu/Drive yok. */
function quoteFileName(q){
  const d = String(q.savedAt || '').slice(0, 10);
  const base = String(q.label || 'teklif').toLocaleLowerCase('tr-TR').replace(/[^a-z0-9çğıöşü]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'teklif';
  return 'teklif-' + base + (d ? '-' + d : '') + '.json';
}
function parseQuoteFile(text){
  let q; try { q = JSON.parse(text); } catch(e){ return {error:'Dosya okunamadı: geçerli bir teklif dosyası (.json) değil.'}; }
  if(!q || typeof q !== 'object' || !q.cost || typeof q.cost !== 'object' || !q.inputs || !q.savedAt) return {error:'Bu dosya Sulama Asistanı teklif dosyası değil.'};
  if(!q.id) q.id = 'T' + Date.now().toString(36);
  return {quote:q};
}
function loadQuote(id){ return readQuotes().find(q => q.id === id) || null; }
function deleteQuote(id){
  const st = quoteStore(); if(!st) return false;
  st.setItem(QUOTE_STORE_KEY, JSON.stringify(readQuotes().filter(q => q.id !== id)));
  return true;
}
function listQuotes(){
  return readQuotes().map(q => ({id:q.id, label:q.label, savedAt:q.savedAt, mode:q.mode, total:q.cost && q.cost.totalInvestment, partial:!!(q.cost && q.cost.unpricedCore && q.cost.unpricedCore.length)}));
}
/* ── BAYİ FİYAT LİSTESİ (CSV) İÇE AKTARMA ───────────────────────────────────────────────────────
   Excel listesi "CSV UTF-8 (virgülle/noktalı virgülle ayrılmış)" olarak kaydedilip yüklenir. Sütunlar:
   kod; ad; tip; damar; kesit; iletken; birim; fiyat; iskonto; kdv; kdv_orani; tarih; anahtar
   Kablo satırı yalnız tip + damar + kesit + iletken ile eşleşir (addan okunmaz). Diğer ürünler "anahtar" sütunuyla
   uygulamadaki kaleme bağlanır (ör. sigorta4p40). Birim kablo için m veya km olmalı; "adet" TL/m'ye çevrilmez.
   KDV durumu yazılmamışsa satır reddedilir; "dahil" ise yalnız kdv_orani verildiğinde nete çevrilir.
   Uygulanan liste tarayıcının deposunda tutulur; kayıtlı eski teklifler etkilenmez. */
const PRICE_LIST_STORE_KEY = 'bircanSulamaBayiListesi';
const CABLE_PRICES_BASE = JSON.parse(JSON.stringify(CABLE_PRICES));
const SOURCED_PRICES_BASE = JSON.parse(JSON.stringify(SOURCED_PRICES));
function trNumber(v){
  if(v == null) return NaN;
  let s = String(v).trim().replace(/\s|TL|₺/gi, '');
  if(!s) return NaN;
  if(s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
  return Number(s);
}
function normHeader(h){
  return String(h || '').trim().toLowerCase().replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/i̇/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/[%]/g,'').replace(/[^a-z0-9+]+/g,'_').replace(/^_|_$/g,'');
}
const PRICE_LIST_ALIASES = {kod:['kod','urun_kodu','stok_kodu','urun_kod'], ad:['ad','urun','urun_adi','aciklama','tanim'], tip:['tip','kablo_tipi'], damar:['damar','damar_sayisi'],
  kesit:['kesit','kesit_mm2','mm2'], iletken:['iletken','malzeme'], birim:['birim'], fiyat:['fiyat','birim_fiyat','liste_fiyati','net_fiyat'], iskonto:['iskonto','iskonto_orani'],
  kdv:['kdv','kdv_durumu'], kdv_orani:['kdv_orani','kdv_oran'], tarih:['tarih','fiyat_tarihi'], anahtar:['anahtar','uygulama_anahtari','key']};
function splitCsvLine(line, d){
  const out = []; let cur = '', q = false;
  for(let i = 0; i < line.length; i++){
    const ch = line[i];
    if(ch === '"'){ if(q && line[i+1] === '"'){ cur += '"'; i++; } else q = !q; }
    else if(ch === d && !q){ out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map(x => x.trim());
}
function parsePriceListCsv(text){
  let src = String(text || '');
  if(src.charCodeAt(0) === 0xFEFF) src = src.slice(1);       // Excel'in UTF-8 imzası
  const lines = src.split(/\r?\n/).filter(l => l.trim());
  if(!lines.length) return [];
  const head = lines[0];
  const d = [';', '\t', ','].sort((x, y) => head.split(y).length - head.split(x).length)[0];
  const hdr = splitCsvLine(head, d).map(normHeader);
  const col = {};
  for(const [k, names] of Object.entries(PRICE_LIST_ALIASES)){ const i = hdr.findIndex(h => names.includes(h)); if(i >= 0) col[k] = i; }
  return lines.slice(1).map((l, n) => {
    const c = splitCsvLine(l, d); const r = {line:n + 2};
    for(const k of Object.keys(PRICE_LIST_ALIASES)) r[k] = col[k] != null ? (c[col[k]] || '') : '';
    return r;
  });
}
function analyzePriceList(rows){
  const out = [];
  for(const r of rows){
    const row = {kod:r.kod, ad:r.ad, line:r.line, tarih:r.tarih, status:'', net:null, old:null, reason:'', target:null};
    const fiyat = trNumber(r.fiyat);
    const isk = r.iskonto ? trNumber(r.iskonto) : 0;
    const kdv = normHeader(r.kdv);
    const birim = normHeader(r.birim);
    const tip = String(r.tip || '').trim().toUpperCase().replace('H07RNF', 'H07RN-F');
    const key = String(r.anahtar || '').trim();
    const reject = why => { row.status = 'red'; row.reason = why; out.push(row); };
    if(!(fiyat > 0)){ reject('Fiyat okunamadı'); continue; }
    if(!(isk >= 0 && isk < 100)){ reject('İskonto okunamadı'); continue; }
    if(tip && !['m','mt','metre','km'].includes(birim)){ reject('Birim "' + (r.birim || 'boş') + '"; kablo fiyatı TL/m veya TL/km olmalı, adet TL/m’ye çevrilmez' + (normHeader(r.kdv) ? '' : '; KDV durumu da yazılmamış')); continue; }
    let net = fiyat * (1 - isk / 100);
    if(/haric/.test(kdv) || kdv === 'net' || kdv === '+kdv' || kdv === 'kdv'){ /* zaten KDV hariç */ }
    else if(/dahil/.test(kdv)){
      const rate = trNumber(r.kdv_orani);
      if(!(rate >= 0 && rate <= 30)){ reject('KDV dahil yazılmış ama KDV oranı yok; nete çevrilmedi'); continue; }
      net = net / (1 + rate / 100);
    } else { reject('KDV durumu belirsiz (hariç/dahil yazılmamış)'); continue; }
    if(tip){
      const damar = parseInt(r.damar, 10), kesit = trNumber(r.kesit);
      const iletken = /^al/i.test(r.iletken) ? 'Al' : /^(cu|bak)/i.test(r.iletken) ? 'Cu' : '';
      if(!['NYY','NAYY','H07RN-F','NYM'].includes(tip)){ reject('Kablo tipi tanınmıyor: ' + tip); continue; }
      if(!(damar > 0) || !(kesit > 0) || !iletken){ reject('Damar, kesit veya iletken eksik'); continue; }
      if((tip === 'NAYY') !== (iletken === 'Al')){ reject(tip + ' için iletken ' + (tip === 'NAYY' ? 'Al' : 'Cu') + ' olmalı; satırda ' + iletken); continue; }
      if(birim === 'km') net = net / 1000;
      else if(!['m','mt','metre'].includes(birim)){ reject('Birim "' + (r.birim || 'boş') + '"; kablo fiyatı TL/m veya TL/km olmalı, adet TL/m’ye çevrilmez'); continue; }
      row.net = Math.round(net * 100) / 100;
      row.target = {kind:'cable', key:tip + '|' + damar + '|' + kesit, label:damar + '×' + kesit + ' mm² ' + iletken + ' ' + tip};
      const base = CABLE_PRICES_BASE[tip] && CABLE_PRICES_BASE[tip][damar] && CABLE_PRICES_BASE[tip][damar][kesit];
      row.old = base || null;
      row.status = base ? (Math.abs(base - row.net) < 0.005 ? 'ayni' : 'degisti') : 'yeni';
      out.push(row); continue;
    }
    if(key){
      if(!SOURCED_PRICES_BASE[key] && !/^solarSurucu\d+(_\d+)?(mono)?$/.test(key)){ row.status = 'eslesmedi'; row.reason = 'Anahtar "' + key + '" uygulamada yok; eşleşmedi'; out.push(row); continue; }
      row.net = Math.round(net * 100) / 100;
      row.target = {kind:'sourced', key, label:key};
      row.old = SOURCED_PRICES_BASE[key] ? SOURCED_PRICES_BASE[key].price : null;
      row.status = row.old != null && Math.abs(row.old - row.net) < 0.005 ? 'ayni' : 'degisti';
      out.push(row); continue;
    }
    row.status = 'eslesmedi'; row.reason = 'Kablo tipi veya anahtar yok; hiçbir kaleme eşleşmedi';
    out.push(row);
  }
  const counts = {};
  out.forEach(r => { counts[r.status] = (counts[r.status] || 0) + 1; });
  return {rows:out, counts};
}
function applyPriceList(analysis, meta){
  const st = quoteStore(); if(!st) return 0;
  const name = (meta && meta.name) || 'bayi listesi';
  const stored = {name, appliedAt:new Date().toISOString(), cables:{}, sourced:{}};
  let n = 0;
  for(const r of analysis.rows){
    if(!['degisti','yeni','ayni'].includes(r.status) || !r.target) continue;
    const source = 'Bayi listesi ' + name + (r.kod ? ' · ' + r.kod : '') + (r.tarih ? ' · ' + r.tarih : '') + ' · alış (net) · KDV hariç';
    if(r.target.kind === 'cable') stored.cables[r.target.key] = {price:r.net, source};
    else stored.sourced[r.target.key] = {price:r.net, source};
    n++;
  }
  st.setItem(PRICE_LIST_STORE_KEY, JSON.stringify(stored));
  return n;
}
function storedPriceList(){ const st = quoteStore(); if(!st) return null; try { return JSON.parse(st.getItem(PRICE_LIST_STORE_KEY) || 'null'); } catch(e){ return null; } }
function applyStoredPriceOverrides(){
  CABLE_OVERRIDES = {};
  for(const k of Object.keys(SOURCED_PRICES_BASE)) SOURCED_PRICES[k] = JSON.parse(JSON.stringify(SOURCED_PRICES_BASE[k]));
  for(const k of Object.keys(SOURCED_PRICES)) if(!SOURCED_PRICES_BASE[k]) delete SOURCED_PRICES[k];
  // Yüklenmiş bayi listesi (alış fiyatları) yalnız yönetici (firma) oturumunda uygulanır; müşteri ekranında eski kayıt varsa bile yok sayılır.
  if(!(typeof isFirmaModu === 'function' && isFirmaModu())) return null;
  const s = storedPriceList(); if(!s) return null;
  CABLE_OVERRIDES = Object.assign({}, s.cables || {});
  for(const [k, v] of Object.entries(s.sourced || {})){ if(SOURCED_PRICES[k] || /^solarSurucu/.test(k)) SOURCED_PRICES[k] = Object.assign({unit:'adet'}, SOURCED_PRICES[k] || {}, {price:v.price, source:v.source, kind:'alis', kdv:'haric', url:'', date:v.date || ''}); }
  return s;
}
function clearPriceList(){ const st = quoteStore(); if(st) st.removeItem(PRICE_LIST_STORE_KEY); return applyStoredPriceOverrides(); }
applyStoredPriceOverrides();

/* ── FİRMA VERİSİ (YÖNETİCİ GİRİŞİ SONRASI) ───────────────────────────────────────────────────
   Firma verisi (alış kayıtları, işçilik, kâr, genel gider, malzeme payı, iskonto) müşteri dosyalarında yoktur; yönetici girişinden
   sonra Drive'daki özel dosyadan okunur ve burada uygulanır. Dosya biçimi: {tur, surum, olusturuldu, ozel, satirlar}.
   ozel: iscilik, iscilikReferanslari, varsayilan, etiketAlis, kaynakliFiyatlar, evmCihaz, evmKablo, kabloKaynak, kabloTablo.
   Firma modu yalnız bellekte açılır; sayfa yenilenince kapanır. */
function sulamaFirmaOzelGeriYaz(ozel){
  if(!ozel || typeof ozel !== 'object') return;
  const kopya = o => JSON.parse(JSON.stringify(o));
  const doldur = (hedef, kaynak) => { for(const k of Object.keys(hedef)) delete hedef[k]; Object.assign(hedef, kopya(kaynak)); };
  if(ozel.iscilik) doldur(LABOR_DEFAULTS, ozel.iscilik);
  if(Array.isArray(ozel.iscilikReferanslari)){ LABOR_REFERENCES.length = 0; kopya(ozel.iscilikReferanslari).forEach(x => LABOR_REFERENCES.push(x)); }
  if(ozel.varsayilan){
    const v = ozel.varsayilan;
    if(v.malzemePayi != null) MALZEME_PAYI_VARSAYILAN = Number(v.malzemePayi);
    if(v.kabloIskonto != null) CABLE_DISCOUNT_DEFAULT = Number(v.kabloIskonto);
    if(v.kabloIskontoHes != null) CABLE_DISCOUNT_DEFAULT_HES = Number(v.kabloIskontoHes);
  }
  if(ozel.etiketAlis) EVM_SRC = String(ozel.etiketAlis);
  if(ozel.kaynakliFiyatlar) Object.assign(SOURCED_PRICES, kopya(ozel.kaynakliFiyatlar));
  if(ozel.evmCihaz) doldur(EVM_DEVICE_PRICES, ozel.evmCihaz);
  if(ozel.evmKablo) doldur(EVM_CABLE_PRICES, ozel.evmKablo);
  if(ozel.kabloKaynak) Object.assign(CABLE_PRICE_SOURCES, kopya(ozel.kabloKaynak));
  if(ozel.kabloTablo) Object.assign(CABLE_PRICES, kopya(ozel.kabloTablo));
  // Geri yazılan kayıtlar yeni temel olur (bayi listesi ve tablo uygulaması bu temelin üstüne biner).
  for(const k of Object.keys(SOURCED_PRICES_BASE)) delete SOURCED_PRICES_BASE[k];
  Object.assign(SOURCED_PRICES_BASE, kopya(SOURCED_PRICES));
  for(const k of Object.keys(CABLE_PRICES_BASE)) delete CABLE_PRICES_BASE[k];
  Object.assign(CABLE_PRICES_BASE, kopya(CABLE_PRICES));
}
function sulamaFirmaVerisiniUygula(veri){
  if(!veri || typeof veri !== 'object' || !veri.ozel || typeof veri.ozel !== 'object') throw new Error('Firma veri dosyası geçersiz: "ozel" bölümü yok.');
  sulamaFirmaOzelGeriYaz(veri.ozel);
  if(typeof firmaModunuAc === 'function') firmaModunuAc();
  const satirlar = Array.isArray(veri.satirlar) ? veri.satirlar : [];
  globalThis.FIRMA_FIYAT_VERI = {olusturuldu:veri.olusturuldu || '', kaynak:veri.kaynak || '', satirlar};
  if(typeof fiyatTablosunuUygula !== 'function') return null;
  const onceki = (typeof FIYAT_TABLOSU_RAPOR !== 'undefined') ? FIYAT_TABLOSU_RAPOR : null;
  let rapor = fiyatTablosunuUygula({olusturuldu:veri.olusturuldu || '', satirlar});
  if(onceki && rapor){
    rapor = {uygulanan:onceki.uygulanan + rapor.uygulanan, degisen:onceki.degisen.concat(rapor.degisen), yeni:onceki.yeni.concat(rapor.yeni),
      tanimsiz:onceki.tanimsiz.concat(rapor.tanimsiz), uyari:onceki.uyari.concat(rapor.uyari), tarih:rapor.tarih || onceki.tarih};
    FIYAT_TABLOSU_RAPOR = rapor;
  }
  return rapor;
}
