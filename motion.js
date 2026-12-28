(()=>{
 // Yeni sahne hemen kullanılabilir. Yalnızca önceki fotoğraf geçici olarak korunur.
 const hero='.room-view img:last-child,.band img.selected-frame,picture img,.co-photo img';
 function capture(scene){
  const photo=scene?.querySelector('.pk-on img')||scene?.querySelector(hero);
  if(!photo?.naturalWidth||photo.getBoundingClientRect().bottom<=0)return null;
  return {src:photo.currentSrc||photo.src,position:getComputedStyle(photo).objectPosition,id:scene.dataset.id};
 }
 function play(scene,previous,back){
  const photo=scene?.querySelector(hero);
  let host=photo?.closest('.band,.visual,.room-view,.model,.co-photo')||scene;
  if(scene?.dataset.id==='Bolge'){
   const group=/^[EF]/.test(previous.id)?'F':/^[BCD]|^Isletme/.test(previous.id)?'Isletme':'Konut';
   host=scene.querySelector('[data-panel="'+group+'"]');
  }else if(!photo)return;
  if(!host||!Element.prototype.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const layer=document.createElement('div');
  layer.className='be-wipe';
  layer.setAttribute('aria-hidden','true');
  if(back)layer.classList.add('be-wipe-back');
  const old=document.createElement('div');
  old.className='be-previous';
  const title=scene.querySelector('h1:not(.sr)');
  if(title&&!scene.querySelector('.headline')&&!host.matches('.pk')){
   const rgb=getComputedStyle(title).color.match(/[0-9.]+/g);
   const light=rgb&&Number(rgb[1])>145;
   old.style.setProperty('--veil',light?'rgba(5,17,25,.44)':'rgba(249,248,244,.68)');
  }
  old.style.backgroundImage='url("'+previous.src+'")';
  old.style.backgroundPosition=previous.position;
  const edge=document.createElement('div');
  edge.className='be-wire';
  // İki bağlantı noktası arasında 45 derecelik kısa bir hat.
  edge.innerHTML='<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><path d="M44 0V8L8 44V52" stroke="currentColor" stroke-width="2"/><g fill="#15262b" stroke="currentColor" stroke-width="2"><circle cx="44" cy="8" r="3.5"/><circle cx="8" cy="44" r="3.5"/></g></svg>';
  layer.append(old,edge);
  if(host.matches('.room-view'))host.insertBefore(layer,host.lastElementChild);
  else host.append(layer);
  const timing={duration:300,easing:'cubic-bezier(.32,.05,.25,1)',fill:'both'};
  const cut=x=>'polygon(calc('+x+' + 36px) 0,100% 0,100% 100%,'+x+' 100%,'+x+' calc(50% + 18px),calc('+x+' + 36px) calc(50% - 18px))';
  const wipe=old.animate([{clipPath:cut('-44px'),opacity:1},{clipPath:cut('calc(100% + 8px)'),opacity:1}],timing);
  edge.animate([{transform:'translateX(-44px)'},{transform:'translateX(calc(100% + 8px))'}],timing);
  wipe.finished.then(()=>layer.remove(),()=>layer.remove());
 }
 window.bircanMotion={capture,play};
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&document.querySelector('.flight')&&typeof render==='function')render();
 });
})();
