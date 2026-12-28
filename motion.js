(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let leaving;
 let initialScene=document.querySelector("main")?.firstElementChild;
 const enter=event=>{
  leaving?.cancel();leaving=null;
  const original=initialScene;initialScene=null;
  if(reduced.matches)return;
  const el=document.querySelector('main');
  // İlk yükleme sürerken kullanıcı başka bir sahneye geçtiyse açılışı tekrarlama.
  if(!event.persisted && el?.firstElementChild!==original)return;
  const target=document.body.classList.length?el:el?.firstElementChild;
  if(!target||target.dataset.id==='Bolge')return;
  target.classList.add('route-intro');
  const clear=e=>{if(e.animationName==='bircan-enter'&&e.target===target){target.classList.remove('route-intro');target.removeEventListener('animationend',clear)}};
  target.addEventListener('animationend',clear);
 };
 window.addEventListener('pageshow',enter);
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||reduced.matches||!document.body.animate)return;
  const link=e.target.closest('a[href]');
  if(!link||link.hasAttribute('download')||link.target)return;
  const dest=new URL(link.href);
  if(dest.protocol!==location.protocol||dest.origin!==location.origin||dest.pathname===location.pathname||!/(\/|\/index\.html)$/.test(dest.pathname))return;
  e.preventDefault();
  if(leaving)return;
  const flight=link.closest('.scene')?.flight;
  if(flight){flight.then(()=>{if(link.isConnected)location.assign(dest.href)});return}
  leaving=document.body.animate([{opacity:1},{opacity:.48,translate:'0 -5px'}],{duration:165,easing:'ease-in',fill:'forwards'});
  leaving.onfinish=()=>location.assign(dest.href);
 });
 window.addEventListener('pageshow',e=>{if(e.persisted&&document.querySelector('.flight'))render()});
 window.addEventListener('pagehide',()=>{leaving?.cancel();leaving=null});
})();
