// Kompanzasyon hesap motoru. Arayüzden bağımsızdır; DOM kullanmaz.
// Sınırlar: EPDK tarife uygulamalarına ilişkin usul ve esaslar, madde 13.
// 50 kVA altı %33 endüktif / %20 kapasitif, 50 kVA ve üstü %20 / %15. 15 kW'a kadar (dahil), mesken ve tek fazlı abonelere uygulanmaz.
const Kompanzasyon=(()=>{
 const standart=[5,10,15,20,25,30,40,50,60,75,100,125,150,200,250];
 // Türkçe sayı: "1.742,76" → 1742.76 · "20392.25" → 20392.25 · "1.250" → 1250
 function sayi(v){
  if(typeof v==='number')return Number.isFinite(v)?v:null;
  let s=String(v??'').trim().replace(/\s/g,'');
  if(!s)return null;
  if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');
  else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
  return /^\d+(\.\d+)?$/.test(s)?+s:null
 }
 // Cos φ için nokta her zaman ondalıktır: "0.750" → 0,75
 const oranSayi=v=>{const s=String(v??'').trim().replace(',','.');return /^\d*\.?\d+$/.test(s)?+s:null};
 const tan=c=>Math.tan(Math.acos(c));
 const qc=(P,c1,c2)=>P*(tan(c1)-tan(c2));
 function panoGucu(q){
  if(!(q>0))return 0;
  const x=Math.round(q*100)/100;
  return standart.find(s=>s>=x)??Math.ceil(x/50)*50
 }
 // devrede: girilen cos φ, mevcut kompanzasyon çalışırken mi ölçüldü?
 function hesapla({P,c1,c2,U=400,faz=3,mevcut=0,devrede=true}){
  const hata={};
  if(!(P>0&&P<=20000))hata.P='Aktif gücü kW olarak yazın.';
  if(!(c1>=.2&&c1<1))hata.c1='0,20 ile 0,99 arasında bir değer yazın.';
  if(!(c2>.2&&c2<=1))hata.c2='En fazla 1,00 yazılabilir.';
  else if(!hata.c1&&c2<=c1)hata.c2='Hedef, mevcut değerden büyük olmalı.';
  if(Object.keys(hata).length)return {hata};
  const q=qc(P,c1,c2),ek=devrede?q:Math.max(0,q-mevcut),pano=panoGucu(ek);
  return {q,ek,pano,toplam:mevcut+ek,akim:pano*1000/((faz===3?Math.sqrt(3):1)*U)}
 }
 function sinirlar(kurulu){
  if(kurulu==null)return null;
  if(kurulu<=15)return {muaf:true};
  return kurulu>=50?{end:20,kap:15}:{end:33,kap:20,sinirda:kurulu>=45}
 }
 // Fatura ön değerlendirmesi. Bilinmeyen değer null kalır, sıfır sayılmaz.
 function fatura({aktif,end,kap,endBedel,kapBedel,kurulu,demand,gun,saat}){
  if(!(aktif>0))return {hata:{aktif:'Aktif tüketimi kWh olarak yazın.'}};
  if(end==null&&kap==null)return {hata:{end:'Endüktif veya kapasitif tüketimden en az birini yazın.'}};
  const s=sinirlar(kurulu),r={sinir:s};
  if(end!=null){r.endOran=end/aktif*100;r.cos=aktif/Math.hypot(aktif,end)}
  if(kap!=null)r.kapOran=kap/aktif*100;
  r.endAsti=bedelli(r.endOran,s&&s.end,endBedel,20,33);
  r.kapAsti=bedelli(r.kapOran,s&&s.kap,kapBedel,15,20);
  function bedelli(oran,sinir,bedel,dar,genis){
   if(bedel>0)return true;
   if(oran==null)return null;
   if(s?.muaf)return false;
   if(s)return oran>sinir;
   return oran<=dar?false:oran>genis?true:null // kurulu güç bilinmiyorsa yalnız kesin durumlar
  }
  // Yük tahmini: demand en iyi kaynak, yoksa çalışma süresinden ortalama
  if(r.endAsti&&r.cos<.99){
   if(demand>0){r.yuk=demand;r.kaynak='demand'}
   else if(gun>0&&saat>0){r.yuk=aktif/(gun*saat);r.kaynak='ortalama'}
   if(r.yuk)r.q=qc(r.yuk,r.cos,.99)
  }
  return r
 }
 // Fatura metninden alan çıkarma. Satır düzeni KEPSAŞ faturasına göre doğrulandı; sonuç her zaman kullanıcıya onaylatılır.
 function oku(metin){
  const t=String(metin).replace(/[ \t]+/g,' ').replace(/[—–]/g,'-');
  const satir=t.split('\n'),r={};
  const N='(\\d[\\d.]*,\\d{2})(?!\\d)',B='(\\d+,\\d{4,8})',ara='[^\\d\\n]{0,6}';
  const topla=bas=>{let top=null,bedel=null;
   for(const l of satir){
    const m=l.match(new RegExp(bas+'[^\\d\\n]{0,40}'+N+ara+B+'(?:'+ara+N+')?','i'));
    if(!m)continue;
    top=(top||0)+sayi(m[1]);
    const b=sayi(m[3])??(sayi(m[2])===0?0:sayi(m[1])*sayi(m[2]));
    bedel=(bedel||0)+b
   }
   return top==null?null:{top:Math.round(top*100)/100,bedel:Math.round(bedel*100)/100}};
  const a=topla('Enerji\\s*T[üu]k'),e=topla('End[üu]ktif\\s*Reaktif'),k=topla('Kapasitif\\s*Reaktif');
  if(a)r.aktif=a.top;
  if(e){r.end=e.top;r.endBedel=e.bedel}
  if(k){r.kap=k.top;r.kapBedel=k.bedel}
  const c=t.match(/Demand[^\n]{0,25}?(\d+(?:[.,]\d+)?) ?- ?(\d+(?:[.,]\d+)?) ?- ?(\d[\d.,]*)/i);
  if(c){
   r.carpan=sayi(c[1]);
   if(sayi(c[2])>0)r.demand=sayi(c[2]);
   const g=sayi(c[3]);if(g>0)r.kurulu=g>=1000?g/1000:g // faturada W yazar
  }
  const d=t.match(/Fatura D[öo]nemi[^\d\n]{0,20}(\d{1,2}) ?[-./] ?0?(\d{1,2}) ?[-./] ?(20\d{2})/i);
  if(d&&+d[2]>=1&&+d[2]<=12)r.donem=d[3]+'-'+String(+d[2]).padStart(2,'0');
  const g=t.match(/(\d{2})\/(\d{2})\/(20\d{2})[^\d\n]{1,4}(\d{2})\/(\d{2})\/(20\d{2})/);
  if(g){const n=Math.round((Date.UTC(g[6],g[5]-1,g[4])-Date.UTC(g[3],g[2]-1,g[1]))/864e5);if(n>0&&n<100)r.gun=n}
  // Çapraz kontrol: endeks farkı × çarpan = aktif tüketim
  const z=t.match(/Tek Zamanl[ıi][^\n]*?(\d+[.,]\d{2}) *$/im);
  if(z&&r.carpan&&r.aktif)r.tutarli=Math.abs(+z[1].replace(',','.')*r.carpan-r.aktif)<.5;
  return r
 }
 return {standart,sayi,oranSayi,qc,panoGucu,hesapla,sinirlar,fatura,oku}
})();
if(typeof module!=='undefined')module.exports=Kompanzasyon;
