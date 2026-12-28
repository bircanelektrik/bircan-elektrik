(()=>{
 let active;
 window.bircanFade=update=>{
  if(!document.startViewTransition){
   update();
   document.querySelector('main')?.firstElementChild?.animate?.(
    [{opacity:.6},{opacity:1}],{duration:600,easing:'ease-out'});
   return;
  }
  active?.skipTransition();
  const transition=document.startViewTransition(update);
  active=transition;
  transition.ready.catch(()=>{});
  const clear=()=>{if(active===transition)active=null};
  transition.finished.then(clear,clear);
  // Gezinme için yalnızca yeni içeriği bekle, efektin bitmesini bekleme.
  return transition.updateCallbackDone;
 };
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&document.querySelector('.flight')&&typeof render==='function')render();
 });
})();
