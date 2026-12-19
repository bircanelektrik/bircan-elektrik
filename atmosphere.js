const Atmosphere=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),rad=Math.PI/180;
 const lat=38.0973,lon=35.3592,clock=new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
 const dev=['localhost','127.0.0.1'].includes(location.hostname)?new URLSearchParams(location.search):new URLSearchParams();
 const test=dev.get('weather'),hour=dev.get('hour');
 function solar(d){
  const day=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5,g=2*Math.PI*(day-1.5)/365;
  const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const angle=((day%1)*360+eq/4+lon-180)*rad;
  return Math.asin(Math.sin(lat*rad)*Math.sin(dec)+Math.cos(lat*rad)*Math.cos(dec)*Math.cos(angle))/rad
 }
 const key='bircan.met.v1';
 let cache,request,retry=0;
 try{cache=JSON.parse(localStorage.getItem(key))}catch{}
 if(cache&&(!Array.isArray(cache.rows)||!Number.isFinite(cache.updated)))cache=null; // D03
 function read(){
  if(test||location.protocol==='file:'||Date.now()<retry||Date.now()<cache?.expires)return;
  if(request)return request;
  request=(async()=>{
   try{
    const r=await fetch('https://api.met.no/weatherapi/locationforecast/2.0/complete?lat='+lat+'&lon='+lon,{signal:AbortSignal.timeout(5500)});
    if(!r.ok)throw Error(r.status);
    const {meta,timeseries}= (await r.json()).properties;
    const rows=timeseries.slice(0,5).map(({time,data})=>{
     const p=data.instant.details,n=data.next_1_hours;
     return {at:Date.parse(time),code:n.summary.symbol_code,cloud:p.cloud_area_fraction/100,wind:p.wind_speed,dir:p.wind_from_direction,mm:n.details.precipitation_amount,vis:p.visibility}
    });
    if(!rows.every(p=>[p.at,p.cloud,p.wind,p.mm].every(Number.isFinite)&&p.code)||!Number.isFinite(Date.parse(meta?.updated_at)))throw Error('data'); // D03: güncelleme zamanı da doğrulanır, eski geçerli önbellek korunur
    cache={rows,updated:Date.parse(meta.updated_at),saved:Date.now(),expires:Math.max(Date.now()+900000,Date.parse(r.headers.get('Expires'))||0)};
    try{localStorage.setItem(key,JSON.stringify(cache))}catch{}
   }catch{retry=Date.now()+900000}finally{request=null}
  })();return request
 }
 function state(){
  const now=Date.now(),d=new Date(now);
  if(hour!==null)d.setUTCHours(+hour-3,(+hour%1)*60,0,0);
  let p=test?{code:test,cloud:test==='clear'?0:1,wind:5,dir:90,mm:/rain|snow/.test(test)?3:0}:cache&&now>=cache.saved&&now-cache.saved<108e5&&cache.rows.find(r=>now>=r.at&&now<r.at+36e5);
  if(test==='offline')p=null;
  const h=solar(d),night=clamp((3-h)/12),gold=clamp(1-Math.abs(h-2)/9),cloud=p?.cloud||0,code=p?.code||'',snow=/snow|sleet/.test(code),rain=!snow&&(/rain/.test(code)||p?.mm>0);
  const label=snow?'Kar':rain?(p.mm<1?'Hafif yağmur':'Yağmur'):/fog/.test(code)?'Sis':cloud>.85?'Kapalı':cloud>.25?'Parçalı bulutlu':'Açık';
  return {night,gold,h,cloud,rain,snow,wet:rain||snow?clamp(.22+p.mm/4):0,fog:/fog/.test(code)||p?.vis<2000?1:0,wind:-(p?.wind||0)*Math.sin((p?.dir||0)*rad),
   title:'Yahyalı · '+clock.format(d)+(p?' · '+label:'')+(test||hour!==null?' · Test':p&&now>cache.expires?' · Önbellek':''),
   note:test?'Yerel test':p?'Saatlik tahmin · '+clock.format(p.at)+' · Güncelleme '+clock.format(cache.updated):'Hava verisi yok. Yalnızca yerel güneş saati uygulanıyor.'}
 }
 // Light positions in the wide plate, shared across all focal lengths.
 const lights=[];
 function road(points){
  for(let j=1;j<points.length;j++){
   let [x,y]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(a-x,b-y)/(y/29));
   for(let k=0;k<n;k++)lights.push([x+(a-x)*k/n,y+(b-y)*k/n,.04,1.15])
  }
 }
 road([[937,938],[875,800],[862,724],[871,640],[863,595],[785,544],[757,483],[710,399],[646,310],[666,295]]);
 road([[892,578],[968,537],[974,503],[945,480]]);
 let seed=784;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<420;j++){
  let y=241+random()*193,x=835+(random()-.5)*(y*2);
  if(Math.abs(x-830)<345||y<365)lights.push([x,y,.2+random()*.68,.38+random()*.55]);
 }
 for(let x of [803,819,836,853,882,904,924])for(let k=0;k<3;k++)if(random()>.32)lights.push([x,(x<868?456+(x-803)*.3:483-(x-882)*.16)+k*15,.28+random()*.68,1.85]);
 for(let j=0;j<14;j++)lights.push([1245+j*8,596-j*2,.3+random()*.4,1.5]);
 lights.push([448,650,.41,1.4],[1129,597,.24,2.3],[1173,604,.21,2.3],[1219,629,.38,2],[1148,624,.3,4]);
 function paint(img,box,s){
  const canvas=document.createElement('canvas'),w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight,c=canvas.getContext('2d');
  const [x,y,bw,bh]=box,sx=w/bw,sy=h/bh;
  c.drawImage(img,0,0);
  c.setTransform(sx,0,0,sy,-x*sx,-y*sy);
  function wash(mode,alpha,...stops){
   if(alpha<=0)return;
   c.globalCompositeOperation=mode;c.globalAlpha=clamp(alpha);
   const g=c.createLinearGradient(0,0,0,941);
   for(let [k,col] of stops)g.addColorStop(k,col);
   c.fillStyle=g;c.fillRect(x,y,bw,bh);
  }
  wash('multiply',s.cloud*.34,[0,'#b0c4cf'],[.48,'#788ea0'],[1,'#8197a5']);
  wash('screen',s.gold*.82*(1-s.cloud*.65),[0,'#ff9378'],[.18,'#fa9537'],[.63,'#662304'],[1,'#301208']);
  wash('multiply',s.night**.86,[0,'#182951'],[.18,'#5a77a5'],[.36,'#374967'],[.58,'#384e6e'],[1,'#243b53']);
  wash('source-over',s.fog*.72+s.wet*.28+s.cloud*.1,[0,'#a7b6c6'],[.31,'#899cb0'],[.84,'#71879b00']);
  if(s.rain){
   c.globalCompositeOperation='screen';c.globalAlpha=.13*s.wet;
   c.lineWidth=9;c.strokeStyle='#b1d6e7';c.beginPath();c.moveTo(915,940);c.bezierCurveTo(870,834,821,751,848,628);c.stroke()
  }
  if(s.night>0){
   wash('multiply',s.night*.26,[0,'#294478'],[.44,'#798699'],[1,'#8091ab']);
   c.globalCompositeOperation='lighter';
   // Near plates: window centers in the decoded image, projected into the same world space.
   const close=bw<350;
   const windows=x<550?[[893,421,.41,1.45]]:x<900?
    [[479,267,.43],[478,457,.63],[612,410,.52],[750,490,.41],[923,403,.33],[923,609,.58],[1163,361,.55],[1165,574,.53],[1053,394,.38],[1054,605,.6]]:
    [[693,366,.24,1.7],[956,405,.21,1.7],[1251,526,.38,1.4],[830,563,.3,3],...Array.from({length:9},(_,i)=>[1418+i*30,334-i*7,.3+i*.042,1.5])];
   const sources=close?lights.filter(l=>l[3]<1.4).concat(windows.map(([u,v,t,r=1.85])=>[x+u/sx,y+v/sy,t,r])):lights;
   for(const [a,b,t,r] of sources){
    if(a<x-6||a>x+bw+6||b<y-6||b>y+bh+6||s.night<t)continue;
    c.globalAlpha=clamp((s.night-t)*5);
    let size=r*4;if(close&&r===1.15)c.globalAlpha*=.56;
    if(r===1.85||r===1.5){
     c.save();c.translate(a,b);c.transform(1,a<870?.31:-.16,0,1,0,0);
     c.fillStyle=r===1.85?'#ffce83':'#ffedc5';const width=r===1.5?2.7:4.3;c.fillRect(-width/2,-3.2,width,6.4);c.restore();c.globalAlpha*=.42
    }
    const g=c.createRadialGradient(a,b,0,a,b,size);
    g.addColorStop(0,'#fff3cf');g.addColorStop(.14,'#ffbc69');g.addColorStop(.3,'#fc831b55');g.addColorStop(1,'#ff961000');
    c.fillStyle=g;c.fillRect(a-size,b-size,size*2,size*2);
    if(s.rain&&r>1){c.globalAlpha*=s.wet*.34;c.fillStyle='#ffc897';c.fillRect(a,b+3,r,5*r)}
   }
  }
  canvas.className='plate';return canvas
 }
 return {state,paint,read}
})();
