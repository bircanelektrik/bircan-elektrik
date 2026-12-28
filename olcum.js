(() => {
  const id = 'G-BE948H2H4R', key = 'bircan-analytics-v1';
  if (document.getElementById('bircan-privacy')) return;
  const box = document.createElement('aside');
  box.id = 'bircan-privacy';
  box.setAttribute('aria-label','Çerez tercihleri');
  box.innerHTML = `<style>
    #bircan-privacy{position:fixed;z-index:2147483600;bottom:max(12px,env(safe-area-inset-bottom));left:12px;max-width:calc(100vw - 24px);font:14px/1.45 system-ui;color:#142824;text-align:left}
    #bircan-privacy [hidden]{display:none!important}
    #bircan-privacy section{box-sizing:border-box;width:min(390px,100%);max-height:75dvh;overflow:auto;background:#fffdf8;border:1px solid #d5ded8;padding:16px;border-radius:12px;box-shadow:0 4px 24px #0003}
    #bircan-privacy p{margin:6px 0 12px;font:inherit;color:inherit}
    #bircan-privacy div{display:flex;gap:8px}
    #bircan-privacy button{cursor:pointer;text-align:center;flex:1;background:#15574e;color:white;border:0;border-radius:7px;min-height:44px;padding:6px 10px;font:600 14px system-ui}
    #bircan-privacy button[aria-label]{min-height:32px;padding:4px 8px;font:12px system-ui;background:#152623dc}
    body:has(.ft-cerez) #bircan-privacy>button{display:none}
  </style><button type="button" aria-label="Çerez tercihleri" hidden>Çerezler</button>
  <section hidden><strong>Çerez tercihleri</strong>
  <p>İzin verirseniz ziyaretleri ve iletişim düğmelerine tıklamaları Google Analytics ile ölçeriz. Tercihinizi Çerezler düğmesinden değiştirebilirsiniz. <a href="/gizlilik/" style="color:inherit;text-decoration:underline">Gizlilik ve KVKK metni</a></p>
  <div><button type="button">Reddet</button><button type="button">Kabul et</button></div></section>`;
  const [edit,no,yes] = box.querySelectorAll('button'), panel = box.querySelector('section');
  let enabled = false, last = '';
  function show(open) { panel.hidden = !open; edit.hidden = open; }
  function tag(){window.dataLayer.push(arguments)}
  function view(){
    if(!enabled) return;
    const url = new URL(location.origin + location.pathname);
    for (const [k,v] of new URLSearchParams(location.search))
      if (/^(utm_(source|medium|campaign|content|term|id)|gclid|gbraid|wbraid)$/.test(k) && /^[\w.~-]{1,200}$/.test(v)) url.searchParams.set(k,v);
    if(/^#[a-z0-9_-]{1,60}$/i.test(location.hash)) url.hash = location.hash;
    if(last === url.href) return;
    last = url.href;
    tag('set',{page_location:last,page_title:document.title});
    tag('event','page_view',{page_location:last,page_title:document.title});
  }
  function start(){
    if(enabled) return;
    enabled=true;
    if(document.getElementById('bircan-ga')) { last=''; view(); return; }
    window.dataLayer=window.dataLayer||[];
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});
    view();
    const js=document.createElement('script');
    js.id='bircan-ga'; js.async=true; js.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(js);
  }
  function choose(allow){
    try{localStorage.setItem(key,allow?'yes':'no')}catch{}
    show(false);
    if(allow) start();
    else if(enabled){
      enabled=false;
      window['ga-disable-'+id]=true;
      for(const name of ['_ga','_ga_'+id.slice(2)])
        for(const domain of ['', '; domain=bircanelektrik.com.tr'])
          document.cookie=name+'=; Max-Age=0; path=/'+domain;
    }
  }
  edit.onclick=()=>{show(true);no.focus()};
  // Ana sayfada bölge metninin üstüne gelmemesi için düğme alt şeritte durur
  document.addEventListener('click',e=>{if(e.target.closest('[data-cerez]'))edit.onclick()});
  no.onclick=()=>choose(false);
  yes.onclick=()=>{window['ga-disable-'+id]=false;choose(true)};
  document.body.append(box);
  let saved;
  try{saved=localStorage.getItem(key)}catch{}
  show(!saved);
  if(saved==='yes') start();
  window.addEventListener('bircan:navigate',view);
  window.addEventListener('hashchange',()=>setTimeout(view,100));
  window.bircanContact=method=>{
    if(enabled) tag('event',method+'_click',{page_location:last,page_title:document.title});
  };
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a) return;
    if(a.protocol==='tel:') window.bircanContact('phone');
    else if(a.hostname==='wa.me') window.bircanContact('whatsapp');
  },true);
})();
