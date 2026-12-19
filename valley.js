const Valley=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const html=()=>'<div class="vista" aria-hidden="true"></div><div class="shade"></div><details class="met"><summary>Yahyalı</summary><div>Temsili manzara · <span></span><br>Görselleştirilen tahmin <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></div></details>';
 // Landmarks: roof apex, front corner, pipe elbow / balcony / loading bay.
 const paths=[
 [[60,474,768,432],[516,214,640,360],[[441,627],[438,646],[519,674]]],
 [[480,270,768,432],[520,298,640,360],[[850,429],[869,470],[906,490]]],
 [[780,380,768,432],[488,330,640,360],[[1139,549],[1226,587],[1150,613]]]
 ];
 const wide=[0,0,1672,941],vertical=[0,-950,1672,2971];
 const cache=new Map(),delay=ms=>new Promise(ok=>setTimeout(ok,ms));
 function load(key){
  if(cache.has(key))return cache.get(key);
  const img=new Image();img.src='img/live-'+key+'.webp';
  const p=img.decode().then(()=>img).catch(()=>{cache.delete(key);return null});
  cache.set(key,p);
  while(cache.size>6)cache.delete(cache.keys().next().value);
  return p
 }
 function mount(scene){
  const vista=scene.querySelector('.vista'),items=[...scene.querySelectorAll('.map section')],met=scene.querySelector('.met'),controller=new AbortController(),opt={signal:controller.signal};
  let state=Atmosphere.state(),base,box,w,h,scale,dx,dy,hover=0,aim=-1,move,wait,leave,token=0,active=false,dirty=false,planes=[],timer,disposed=false;
  const office=scene.querySelector(".office");
  const cloud=document.createElement('div');cloud.className='cloudBank';vista.append(cloud);const fx=document.createElement('canvas');fx.className='sky';vista.append(fx);
  function ui(){
   met.querySelector('summary').textContent=state.title;
   met.querySelector('span').textContent=state.note;
   
   scene.style.setProperty('--dark',state.night);
  }
  function replace(el,next){
   cloud.before(next);
   if(el){next.animate([{opacity:0},{opacity:1}],{duration:reduced.matches?0:800}).finished.then(()=>el.remove(),()=>el.remove())}
  }
  async function refresh(){
   if(disposed||document.hidden)return;
   if(active){dirty=true;return}
   const before=state;state=Atmosphere.state();ui();
   if(base&&['night','gold','wet','cloud','fog'].some(k=>Math.abs(before[k]-state[k])>.001)){
    const next=Atmosphere.paint(base.img,box,state);replace(base.el,next);base.el=next;rest();
   }
   weather()
  }
  function tick(){if(document.hidden)return;refresh();Atmosphere.read()?.then(refresh)}
  function weather(){
   const c=fx.getContext('2d'),W=fx.width,H=fx.height;
   c.clearRect(0,0,W,H);
   if(state.cloud>.12)cloud.style.backgroundImage='url(img/live-cloud.webp)';
   cloud.style.opacity=String(state.cloud*.9);
   cloud.style.filter='brightness('+(1-state.night*.80)+')';
   cloud.style.animationDuration=(50/(1+Math.abs(state.wind)*.18))+'s';
   cloud.style.setProperty('--wind',state.wind>0?'3%':'-3%');
   if(!state.cloud&&!state.wet)return;
   const night=state.night;
   for(let i=0;i<11;i++){
    let x=W*(.5+.54*Math.sin(i*5.4)),y=H*(.15+.22*(1+Math.cos(i*9.7)));
    const g=c.createRadialGradient(x,y,0,x,y,W*.34);
    g.addColorStop(0,'rgba(7,24,41,'+(.22*state.cloud)+')');g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(0,0,W,H)
   }
   if(state.wet){
    c.fillStyle='rgba(208,224,239,'+(state.wet*.11)+')';c.fillRect(0,0,W,H)
   }
   if(active&&fx.dataset.close==='true'&&(state.snow||state.rain)){
    c.strokeStyle='rgba(232,244,255,'+(.16+night*.19)+')';c.beginPath();
    for(let j=0;j<state.wet*760;j++){
     const x=W*((j*.61803)%1),y=H*((Math.sin(j*31)*921.3+1000)%1);
     c.moveTo(x,y);c.lineTo(x+state.wind*.23,y+(state.snow?1:4))
    }
    c.stroke()
   }
   fx.style.setProperty('--wind',state.wind>0?'3%':'-3%');
  }
  function layout(){
   w=scene.clientWidth;h=scene.clientHeight;
   if(!w||!h)return;
   const next=w/h<.99?vertical:wide;
   scale=Math.max(w/next[2],h/next[3]);dx=(w-scale*next[2])/2;dy=(h-scale*next[3])/2-next[1]*scale;
   if(next===vertical)dy+=Math.min(85,h*.06,Math.max(0,-dy-next[1]*scale));
   if(next!==box){
    box=next;
    load(box===wide?'base':'port').then(img=>{
     if(disposed||next!==box)return;if(!img){scene.classList.add('ready');return}
     const el=Atmosphere.paint(img,box,state);base?.el.remove();scene.classList.add('ready');cloud.before(el);base={img,el};rest()
    })
   }
   fx.width=Math.min(1400,w);fx.height=Math.round(fx.width*h/w);weather();
   items.forEach((s,i)=>{
    const x=entry[i][2]*scale+dx,y=entry[i][3]*scale+dy;
    const b=s.querySelector('button'),d=s.querySelector('.drop');
    s.style.setProperty('left',x+'px','important');s.style.setProperty('top',y+'px','important');
    const half=(d.hidden?b.offsetWidth:d.offsetWidth)/2;
    s.style.setProperty('--shift',Math.max(half+12-x,Math.min(0,w-x-half-12))+'px');
    s.style.setProperty('--rise',(w<610?[70,116,30][i]:Math.min(h*.145,148))+'px');
    s.style.setProperty('--lift',Math.max(85-y,Math.min(-parseFloat(s.style.getPropertyValue("--rise"))-54,h-y-d.offsetHeight-20))+'px');
   });
   if(!active)rest()
  }
  function draw(el,b,z,x,y){
   const ratio=Math.min(el.width/(b[2]*z*devicePixelRatio),el.height/(b[3]*z*devicePixelRatio));
   el.style.transform='translate3d('+(x+b[0]*z)+'px,'+(y+b[1]*z)+'px,0) scale('+z*b[2]/el.width+','+z*b[3]/el.height+')';
   return ratio
  }
  function rest(){
   if(!base||active)return;
   let x=dx,y=dy;
   if(aim>=0){x-=hover*entry[aim][2]*scale;y-=hover*entry[aim][3]*scale}
   office.style.left=x+985*scale*(1+hover)+'px';
   office.style.top=y+343*scale*(1+hover)+'px';
   draw(base.el,box,scale*(1+hover),x,y);
   items.forEach((s,i)=>s.querySelector('i').style.translate=aim<0?'0 0':(entry[i][2]-entry[aim][2])*scale*hover+'px '+(entry[i][3]-entry[aim][3])*scale*hover+'px')
  }
  function focus(i){
   if(active)return;
   if(i>=0)load(entry[i][0]);
   cancelAnimationFrame(move);
   if(aim!==i&&i>=0){hover=0;aim=i}
   const start=performance.now(),from=hover;
   function step(t){
    const f=reduced.matches?1:smooth((t-start)/405);
    hover=from*(1-f)+(i<0?0:.065)*f;
    if(f===1&&i<0)aim=-1;
    rest();if(f<1)move=requestAnimationFrame(step)
   }
   step(start)
  }
  function show(i,keyboard=false){
   if(active||disposed)return;
   clearTimeout(wait);clearTimeout(leave);
   items.forEach((s,j)=>{
    const b=s.querySelector('button'),d=s.querySelector('.drop');
    b.hidden=i===j;d.hidden=i!==j;b.setAttribute('aria-expanded',String(i===j));s.classList.toggle('active',i===j)
   });
   focus(i);layout();if(keyboard)items[i].querySelector('a').focus({preventScroll:true})
  }
  items.forEach((s,i)=>{
   const b=s.querySelector('button'),d=s.querySelector('.drop'),poi=s.querySelector('.poi');
   b.onclick=()=>show(i,true);
   poi.onpointerenter=e=>{if(!active&&e.pointerType==='mouse'){clearTimeout(leave);clearTimeout(wait);wait=setTimeout(()=>show(i),175)}};
   poi.onpointerleave=e=>{if(e.pointerType==='mouse'){clearTimeout(wait);leave=setTimeout(()=>{if(!poi.contains(document.activeElement))show(-1)},260)}};
   poi.onfocusout=e=>{if(!poi.contains(e.relatedTarget)&&!d.hidden&&!active)setTimeout(()=>{if(!disposed&&!poi.contains(document.activeElement)&&!d.hidden)show(-1)},0)};
   s.querySelector('i').onclick=()=>show(i,true);
   d.querySelector('a').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    history.replaceState({...history.state,place:i},'');scene.depart=i
   }
  });
  scene.addEventListener('click',e=>{if(!e.target.closest('.poi,i,header,.met'))show(-1)},opt);
  document.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||panel.open)return;
   if(active){if(['','Bolge'].includes(location.hash.slice(1))){clear();document.querySelector('.returnCover')?.remove()}else history.back();return}
   const b=scene.querySelector('.active button');show(-1);b?.focus()
  },opt);
  function clear(){
   token++;active=false;planes.forEach(p=>p.el.remove());planes=[];scene.classList.remove('moving');hover=0;aim=-1;cloud.style.scale='1';weather();
   items.forEach(s=>{s.querySelector('i').style.cssText=''});rest();
   if(dirty){dirty=false;refresh()}
  }
  async function fly(i,reverse,ticket){
   const serial=++token,id=entry[i][0];
   clearTimeout(wait);clearTimeout(leave);cancelAnimationFrame(move);
   active=true;
   const data=await Promise.race([Promise.all([load(id),load(id+'2'),load(box===wide?'base':'port')]),delay(520)]);
   if(disposed||serial!==token||ticket!==sequence||!base||!data?.every(Boolean)){if(serial===token)clear();return false}
   const [mid,crop]=paths[i],r=mid[2]/data[0].naturalWidth;
   const close=[mid[0]+crop[0]*r,mid[1]+crop[1]*r,crop[2]*r,crop[3]*r];
   planes=[mid,close].map((b,j)=>{
    const el=Atmosphere.paint(data[j],b,state);el.classList.add('detail');cloud.before(el);return {el,b}
   });
   // Compare the same field of view at each change of optical scale.
   // Apply a bounded RGB correction to the higher-detail plate, once per flight.
   const sampler=document.createElement('canvas');sampler.width=48;sampler.height=27;
   const ctx=sampler.getContext('2d',{willReadFrequently:true});
   function average(source,parent,area){
    const sx=source.width/parent[2],sy=source.height/parent[3];
    ctx.drawImage(source,(area[0]-parent[0])*sx,(area[1]-parent[1])*sy,area[2]*sx,area[3]*sy,0,0,48,27);
    const pixels=ctx.getImageData(0,0,48,27).data,mean=[0,0,0];
    for(let n=0;n<pixels.length;n+=4)for(let k=0;k<3;k++)mean[k]+=pixels[n+k]/1296;
    return mean
   }
   try{
    let prev={el:base.el,b:box};
    for(const next of planes){
     const {el,b}=next,ref=average(prev.el,prev.b,b),avg=average(el,b,b);
     const factor=ref.map((v,k)=>Math.min(1.09,Math.max(.90,(v+8)/(avg[k]+8))));
     const c=el.getContext('2d');c.save();c.resetTransform();c.globalAlpha=1;
     for(const mode of ['multiply','screen']){
      const rgb=factor.map(v=>mode==='multiply'?Math.round(255*Math.min(v,1)):Math.round(105*Math.max(0,v-1)));
      c.globalCompositeOperation=mode;c.fillStyle='rgb('+rgb.join(',')+')';c.fillRect(0,0,el.width,el.height)
     }
     c.restore();prev=next
    }
   }catch(e){if(e.name!=='SecurityError')throw e}
   const start=scale*(1+(aim===i?hover:0)),end=Math.max(w/close[2],h/close[3])*1.09;
   const ax=entry[i][2],ay=entry[i][3],tx=close[0]+close[2]/2,ty=close[1]+close[3]/2;
   scene.classList.add('moving');
   const ring=items[i].querySelector('i');
   function frame(f){
    const p=smooth(f),z=start*Math.pow(end/start,p),track=smooth(p*2.6);
    const x=(dx+ax*scale)*(1-track)+w/2*track-z*(ax+(tx-ax)*track);
    const y=(dy+ay*scale)*(1-track)+h/2*track-z*(ay+(ty-ay)*track);
    let quality=draw(base.el,box,z,x,y);
    for(const {el,b} of planes){
     
     const size=Math.max(w/(b[2]*z),h/(b[3]*z));
     const blend=smooth((1.82-size)*2.7)*clamp(2.1-quality);
     el.style.opacity=String(Math.max(blend,smooth((1.18-size)*5)));
     const edge=Math.max(0,Math.min(16, (size-.91)*75));el.style.maskImage=edge>0?'linear-gradient(90deg,transparent,black '+edge+'%,black '+(100-edge)+'%,transparent),linear-gradient(transparent,black '+edge+'%,black '+(100-edge)+'%,transparent)':'none';
     quality=draw(el,b,z,x,y)
    }
    ring.style.opacity=String(1-smooth(f*4));ring.style.translate=(x+ax*z-dx-ax*scale)+'px '+(y+ay*z-dy-ay*scale)+'px';
    cloud.style.scale=String(1+p*4);vista.dataset.step=Math.round(f*100);if(state.wet&&fx.dataset.close!==String(p>.74)){fx.dataset.close=String(p>.74);if(p>.74)weather();else{active=false;weather();active=true}}
   }
   frame(reverse?1:0);
   if(reverse){const cover=document.querySelector('.returnCover');if(cover)handoff(cover,true)}
   return new Promise(done=>{
    let begin;
    function run(t){
     if(disposed||ticket!==sequence||serial!==token){done(false);return}
     begin??=t;const f=clamp((t-begin)/1240);frame(reverse?1-f:f);
     if(f<1)requestAnimationFrame(run);else{if(reverse)clear();done(true)}
    }
    requestAnimationFrame(run)
   })
  }
  scene.valley={layout,fly,clear,destroy(){disposed=true;controller.abort();clearInterval(timer);clearTimeout(wait);clearTimeout(leave);cancelAnimationFrame(move)}};
  setTimeout(()=>{if(!disposed)scene.classList.add('ready')},750);layout();tick();timer=setInterval(tick,30000);document.addEventListener('visibilitychange',()=>{cloud.style.animationPlayState=fx.style.animationPlayState=document.hidden?'paused':'running';if(!document.hidden)tick()},opt)
 }
 // Only one scene contributes at the handoff. The short neutral interval
 // decouples the exposure of the outdoor plate from the destination artwork.
 function handoff(layer,reverse=false){
  const hero=main.firstElementChild;
  const duration=560;
  const outgoing=layer.animate([
   {opacity:1,transform:'scale(1)',filter:'brightness(1)'},
   {opacity:0,transform:reverse?'scale(.99)':'scale(1.055)',filter:'brightness(.78)'}
  ],{duration,fill:'both',easing:'cubic-bezier(.42,0,.32,1)'});
  const incoming=hero.animate([
   {transform:reverse?'scale(1.02)':'scale(1.012)',filter:'brightness(.68)'},
   {transform:'none',filter:'brightness(1)'}
  ],{duration,easing:'ease-in-out'});
  const cleanup=()=>{outgoing.cancel();layer.remove()};
  incoming.finished.then(cleanup,cleanup);
 }
 async function route(target,ticket,reduce){
  const old=main.firstElementChild,home=['','bolge','hero'].includes(target),i=old?.depart??history.state?.fromValley,idx=entry.findIndex(e=>e[0]===current);
  document.querySelectorAll('.returnCover,.arrival,.exposure').forEach(e=>e.remove());
  if(old?.valley){
   if(old.classList.contains('moving'))old.valley.clear();
   if(!reduce&&entry[i]?.[0].toLowerCase()===target){
    const targetPhoto=new Image();targetPhoto.src='img/'+['30','04','05'][i]+'.webp';targetPhoto.decode().catch(()=>{});
    const ok=await old.valley.fly(i,false,ticket);
    if(ticket!==sequence)return true;
    if(ok){
     const layer=old.querySelector('.vista');layer.classList.add('arrival');document.body.append(layer);
     last=i;render();history.replaceState({...history.state,fromValley:i},'');
     const img=main.querySelector('picture img');if(img)await Promise.race([img.decode().catch(()=>{}),delay(350)]);
     if(ticket!==sequence){layer.remove();return true}
     handoff(layer);return true
    }
   }
   return false
  }
  if(home&&!reduce&&idx>=0&&last===idx){
   last=-1;old.inert=true;old.classList.add('returnCover');document.body.append(old);render();
   const scene=main.firstElementChild;await scene.valley.fly(idx,true,ticket);old.remove();return true
  }
  last=-1;return false
 }
 let last=-1;
 return {html,mount,route}
})();


