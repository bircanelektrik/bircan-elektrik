(()=>{
 // Do not intercept clicks or wait for the load event. Only animate new content.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 window.bircanMotion=(scene,back=false)=>{
  if(!scene||reduced.matches)return;
  const title=scene.querySelector('h1:not(.sr)');
  const photo=scene.querySelector('.room-view img,.band img.selected-frame,picture img,.co-photo img');
  const direction=back?'back':'forward';
  if(title)title.dataset.motionTitle=direction;
  // Keep interactive hotspots and drawings aligned with their background.
  if(photo&&!['Konut','H2'].includes(scene.dataset.id))photo.dataset.motionPhoto=direction;
  if(scene.dataset.id==='Bolge'){
   scene.querySelectorAll('.pk-txt').forEach(label=>label.dataset.motionTitle=direction);
  }
 };
 const main=document.querySelector('main');
 if(main)window.bircanMotion(main.querySelector('.scene,.inside')||main);
 window.addEventListener('pageshow',e=>{
  if(e.persisted&&document.querySelector('.flight')&&typeof render==='function')render();
 });
})();
