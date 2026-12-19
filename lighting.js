function lightingGallery(scene){
 const rooms=[
 ['Salon','Gizli ışık','Tavan kenarından yansıyan ışık oturma alanına yayılıyor. Tezgâhı ayrı bir hat aydınlatıyor.'],
 ['Plak köşesi','Ray spot','Spotları tabloya ve plaklara yönelttik. Koltuğu ışığın doğrudan gelmediği tarafta bıraktık.'],
 ['Kitaplık','Okuma ışığı','Lambaderi koltuğun yanına aldık. Kitabı aydınlatmak için bütün odanın ışığını açmak gerekmiyor.'],
 ['Sofra','Gömme spot','Masanın üstünü açık bıraktık. Tezgâhta çalışırken gövdeniz ışığı kesmesin diye dolap altına ayrı ışık ekledik.'],
 ['Atölye','Işıklı tavan','Geniş ışık yüzeyi çizim masasındaki gölgeleri yumuşatıyor. Küçük masa lambası çizimin üzerine ışık veriyor.'],
 ['Ahşap','Dolaylı ışık','Işık kaynağını ahşap panellerin kenarına gizledik. Değişen çıta yönleri gölgelerle belirginleşiyor.'],
 ['Sinema','Ekran arkası ışığı','Ekranın arkasından duvara yumuşak bir ışık yayılıyor. Konsolun altındaki loş ışık zemini görünür tutuyor.']
 ];
 const demo=document.createElement('section');
 demo.className='table-demo';demo.dataset.id='A2';
 demo.append(scene.querySelector('picture'),scene.querySelector('.bar'));
 demo.querySelector('h1').outerHTML='<h2>Masa ve duvar ışığı</h2>';
 demo.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   demo.dataset.state=i;
   demo.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))
 });
 scene.after(demo);
 scene.insertAdjacentHTML('afterbegin','<div class="room-view"><img fetchpriority="high" src="img/isik-0.webp" alt="Salon · Gizli ışık"></div>');
 scene.insertAdjacentHTML('beforeend','<div class="room-info"><div aria-live="polite"><h1>Aydınlatma <span>· '+rooms[0][1]+'</span></h1><p>'+rooms[0][2]+'</p></div>'+a('/aydinlatma/','Aydınlatma hesabı')+'<div role="group" aria-label="Oda fikirleri">'+rooms.map(([label],i)=>'<button aria-pressed="'+(i===0)+'">'+label+'</button>').join('')+'</div></div>');
 const view=scene.querySelector('.room-view'),info=scene.querySelector('.room-info'),buttons=[...info.querySelectorAll('button')];
 let requested=0,seq=0,x,y;
 async function show(i){
  const token=++seq;
  requested=(i+rooms.length)%rooms.length;
  const index=requested,[label,title,desc]=rooms[index];
  const img=new Image();
  img.alt=label+' · '+title;
  img.src='img/isik-'+index+'.webp';
  try{await img.decode()}catch{if(token===seq)info.querySelector('p').textContent='Görsel yüklenemedi. Tekrar deneyin.';return}
  if(token!==seq||!scene.isConnected)return;
  const old=view.lastElementChild;
  view.append(img);
  const fade=img.animate([{opacity:0},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:500});
  fade.onfinish=()=>old.remove();
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',index===j));
  info.querySelector('h1 span').textContent='· '+title;
  info.querySelector('p').textContent=desc;
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>show(i);
  b.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();show(i+(e.key==='ArrowLeft'?-1:1));buttons[requested].focus()
  }
 });
 view.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 view.ontouchend=e=>{const dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY))show(requested+Math.sign(dx))};
 return demo
}

