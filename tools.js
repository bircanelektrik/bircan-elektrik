(()=>{
 const all=q=>[...document.querySelectorAll(q)];
 const path=document.body.className;
 const track=document.querySelector('#kv-track');
 if(track){
  track.tabIndex=0;track.setAttribute('role','slider');track.setAttribute('aria-label','Renk sıcaklığı');
  track.setAttribute('aria-valuemin',1000);track.setAttribute('aria-valuemax',7000);
  const sync=()=>track.setAttribute('aria-valuenow',parseInt(document.querySelector('#kv-val').textContent));
  sync();new MutationObserver(sync).observe(document.querySelector('#kv-val'),{childList:true});
  track.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setKelvin(Math.max(1000,Math.min(7000,parseInt(document.querySelector('#kv-val').textContent)+(e.key==='ArrowRight'?100:-100))))}};
 }
 all('.tip,[data-kelvin]:not(button)').forEach(e=>{e.tabIndex=0;e.onkeydown=v=>{if(v.key==='Enter')e.click()}});
 if(path==='sulama'){
  const stages=all('.stage');
  const report=document.getElementById('resultContent');
  const notice=document.createElement('p');
  notice.className='warn';notice.hidden=true;notice.setAttribute('role','status');
  report.before(notice);
  new MutationObserver(()=>{
   const parts=[...report.textContent.matchAll(/(\d+)\s*\/\s*(\d+)\s+fiyatl[ıi] kalem/gi)];
   notice.hidden=!parts.some(m=>Number(m[1])<Number(m[2]));
   notice.textContent=notice.hidden?'':'Fiyatı eksik kalemler var. Gösterilen maliyet kısmidir. Teklif öncesinde fiyat kapsamını kontrol edin.';
  }).observe(report,{childList:true});
  const update=()=>{
   const step=Number(document.querySelector('.sec.act').id.slice(4));
   stages.forEach((b,i)=>{b.disabled=i+1>=step;if(i+1===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  };
  stages.forEach((b,i)=>b.onclick=()=>{if(window._currentStep===5)gitAdim(i+1);else goTo(i+1)});
  const mo=new MutationObserver(update);
  all('.sec').forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['class']}));
  update();
  try{if(localStorage.getItem('bircan_feedback_v2'))document.querySelector('#feedback').hidden=true}catch{}
  document.querySelector('#noMore').onclick=()=>{document.querySelector('#feedback').hidden=true;try{localStorage.setItem('bircan_feedback_v2','1')}catch{}};
 }
 // Keep display state and live Kelvin values while removing presentation from engine-generated fragments.
 function normalize(el){
  if(!el.matches('[style]')||el.closest('.kelvin-display,.kelvin-track,#kv-swatch'))return;
  for(const key of [...el.style])if(!['display','visibility','left','--value'].includes(key))el.style.removeProperty(key);
  if(['grid','flex'].includes(el.style.display)&&!el.matches('.navbtns,.mlz-modal-ovl,#duzenleOverlay'))el.style.display='block'
 }
 const observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes')normalize(r.target);
   for(const n of r.addedNodes)if(n.nodeType===1){
    normalize(n);n.querySelectorAll('[style]').forEach(normalize);
    for(const e of n.querySelectorAll('input:not([aria-label]),select:not([aria-label])'))e.setAttribute('aria-label',e.closest('label,.fg,.mlz-oda-row,.mlz-cihaz-item')?.textContent.trim().slice(0,85)||e.placeholder||e.id||'Değer');
   }
  }
 });
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 all('[style]').forEach(normalize);
})();

