// Yalnızca gezinme ve görünür adım durumu. Hesaplama kaynak modüllerde kalır.
(()=>{
 const tabs=document.querySelectorAll('[data-start-mode]');
 const steps=Array.from(document.querySelectorAll('#progSteps .si'));
 const bar=document.getElementById('tasarim');
 const sync=()=>{
  const id=document.querySelector('.sec.act')?.id;
  const electric=id==='stepE';
  tabs.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.startMode==='elektrik')===electric)));
  steps.forEach((el,i)=>{
   const active=id==='step'+(i+1),enabled=i+1<Number(id?.slice(4));
   el.tabIndex=enabled?0:-1;
   el.setAttribute('aria-disabled',String(!enabled));
   if(active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  });
 };
 steps.forEach((el,i)=>{
  el.setAttribute('role','button');
  el.onclick=()=>{
   if(el.tabIndex<0)return;
   if(window._currentStep===5 && typeof gitAdim==='function')gitAdim(i+1);else goTo(i+1);
   focusActiveStepHeading();
  };
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}};
 });
 const watch=new MutationObserver(sync);
 document.querySelectorAll('.sec').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['class']}));
 sync();
 document.getElementById('modeSelect').addEventListener('click',e=>{
  if(e.target.closest('.mode-btn'))bar.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 const report=document.getElementById('resultContent');
 if(report){
  const notice=document.createElement('p');notice.hidden=true;notice.setAttribute('role','status');report.before(notice);
  new MutationObserver(()=>{
   notice.hidden=![...report.textContent.matchAll(/(\d+)\s*\/\s*(\d+)\s+fiyatl[ıi] kalem/gi)].some(m=>+m[1]<+m[2]);
   notice.textContent=notice.hidden?'':'Fiyatı eksik kalemler var. Teklif öncesinde fiyat kapsamını kontrol edin.';
  }).observe(report,{childList:true});
 }
})();

// Keep each result value paired with its own column heading on narrow screens.
// Reapply when a new estimate or a different scenario replaces the report.
(()=>{
 const app=document.getElementById('app');
 if(!app)return;
 function labelTables(){
  for(const table of app.querySelectorAll('.sd-scroll table,table.cmp-tbl,table.mini')){
   const labels=Array.from(table.tHead?.rows[0]?.cells||[],cell=>cell.textContent.trim());
   if(!labels.length&&!table.matches('.mini'))continue;
   table.classList.add('result-rows');
   for(const body of table.tBodies)for(const row of body.rows){
    if(row.cells.length<2)continue;
    for(const cell of row.cells){
     if(cell.cellIndex===0||!labels.length||labels.length===2)continue;
     cell.dataset.field=labels[cell.cellIndex]||'';
    }
   }
  }
 }
 labelTables();
 new MutationObserver(changes=>{
  if(changes.some(c=>Array.from(c.addedNodes).some(n=>n.nodeType===1&&(n.matches('table,tbody,tr,td,th')||n.querySelector('table')))))labelTables();
 }).observe(app,{subtree:true,childList:true});
})();
