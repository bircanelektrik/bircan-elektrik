# Run from the repository root after changing the shared page shell or asset versions.
from pathlib import Path
import re, json
origin='https://bircanelektrik.com.tr'
services={
'A':('Elektrik tesisatı','Konut, okul ve iş yerlerinde yeni elektrik tesisatı kuruyor, mevcut hatları yeniliyoruz.','Priz ve aydınlatma noktalarını kat planı üzerinden birlikte belirliyoruz. Kablo güzergâhını, pano yerini ve cihazların güç ihtiyacını montajdan önce kontrol ediyoruz.'),
'A5':('Araç şarj altyapısı','Ev ve iş yerlerinde elektrikli araç şarjı için besleme hattını, panoyu ve koruma düzenini planlıyoruz.','Abonelik gücünü ve park yerine kadar olan kablo güzergâhını yerinde inceliyoruz. Daire sayacından besleme her binada mümkün olmayabilir. Ortak alan geçişleri için gerekli izinleri kurulumdan önce netleştiriyoruz.'),
'C':('Elektrik panosu imalatı','Dağıtım, kumanda ve otomasyon panolarını işletmenizdeki makinelere ve çalışma düzenine göre hazırlıyoruz.','Mevcut pano fotoğrafı, motor etiketleri ve çalışma sırası teklif hazırlamamıza yardımcı olur. Atölye imalatı, saha montajı ve devreye alma kapsamını teklifte belirtiyoruz.'),
'C3':('Kompanzasyon','Reaktif tüketimi inceleyip kompanzasyon panosunun kademelerini tesisin yüküne göre düzenliyoruz.','Elektrik faturanızı ve varsa mevcut pano bilgilerini inceliyoruz. Ölçüm sonuçlarına göre röle ayarlarını, kondansatörleri ve kademe bağlantılarını kontrol ediyoruz.'),
'D':('Elektrik arızası ve ölçüm','Elektrik kesintisi, kaçak akım ve sık açan sigortaların nedenini sahada ölçüm yaparak araştırıyoruz.','Arızanın hangi cihazlar çalışırken ortaya çıktığını ve ne sıklıkta tekrarlandığını paylaşabilirsiniz. Ölçüm bulgularını ve önerdiğimiz onarımı işe başlamadan önce açıklıyoruz.'),
'F':('Tarımsal sulama ve güneş enerjisi','Kuyu ve tarla sulamasında pompa beslemesini, kumanda panosunu ve güneş enerjisi seçeneklerini birlikte değerlendiriyoruz.','Kuyudaki su seviyesi, günlük su ihtiyacı ve boru mesafesi pompa seçimini etkiler. Şebeke, güneş ve hibrit sistemlerin kurulum ve işletme maliyetlerini karşılaştırabilirsiniz.'),
'G':('Kamera ve güvenlik sistemleri','Ev, iş yeri ve tarla için kamera konumlarını, gece görüşünü ve kayıt süresini kullanımınıza göre planlıyoruz.','Kapsanacak alanları ve internet bağlantısını yerinde inceliyoruz. Kayıt cihazını, enerji beslemesini ve uzaktan izleme yetkilerini birlikte belirliyoruz.'),
'H':('Elektrik projesi ve danışmanlık','Bina, iş yeri ve tarımsal sulama tesisleri için elektrik projesi hazırlıyor, mevcut projeleri güncelliyoruz.','Mimari planı ve kullanılacak cihazları inceleyerek güç ihtiyacını belirliyoruz. Pano yerleşimini, besleme hatlarını ve gerekli başvuru adımlarını işin kapsamına göre planlıyoruz.')
}
js=Path('site.js').read_text(encoding='utf8')
routes=dict(re.findall(r"(\w+):'(/[^']+/)'",re.search(r'const servicePaths=\{(.*?)\};',js)[1]))
assert routes.keys()==services.keys()
template=Path('index.html').read_text(encoding='utf8')
template=re.sub(r'<script type="application/ld\+json">\s*\{"@context":"https://schema.org","@type":"FAQPage".*?</script>','',template,flags=re.S)
links=''.join(f'<li><a href="{path}">{services[k][0]}</a></li>' for k,path in routes.items())
for key,path in routes.items():
 name,desc,detail=services[key]
 title=name+' · Yahyalı, Kayseri | Bircan Elektrik Mühendislik'
 url=origin+path
 page=template.replace('<head>','<head><style>@media(scripting:enabled){main[data-service]>article:first-child{display:none}}</style><base href="/">')
 page=re.sub('<title>.*?</title>',f'<title>{title}</title>',page)
 page=re.sub(r'(<meta name="description" content=")[^"]*',lambda m:m[1]+desc,page)
 for field,value in [('title',title),('description',desc),('url',url)]:
  page=re.sub(r'<meta content="[^"]*" ((?:property|name)="(?:og|twitter):'+field+'")',lambda m:'<meta content="'+value+'" '+m[1],page)
 page=page.replace('rel="canonical" href="'+origin+'/"','rel="canonical" href="'+url+'"')
 schema=dict(serviceType=name,description=desc,url=url,provider={'@type':'ElectricalContractor','name':'Bircan Elektrik Mühendislik','url':origin+'/'})
 schema.update({'@context':'https://schema.org','@type':'Service'})
 page=page.replace('</head>','<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script></head>')
 body=f'''<main tabindex="-1" data-service="{key}">
<article style="max-width:46rem;margin:auto;padding:2rem 6%;line-height:1.65;color:#182522;background:#fff">
<a href="/">Bircan Elektrik Mühendislik</a><h1>{name}</h1><p>{desc}</p><p>{detail}</p>
<a href="tel:+905340140949">0534 014 09 49</a><h2>Hizmetler</h2><ul>{links}</ul>
</article></main>'''
 page=page.replace('<main tabindex="-1"></main>',body).replace('<noscript>Bircan Elektrik Mühendislik · 0534 014 09 49</noscript>','')
 assert body in page and 'FAQPage' not in page
 folder=Path(path.strip('/'));folder.mkdir(exist_ok=True)
 (folder/'index.html').write_text(page.rstrip()+'\n',encoding='utf8',newline='\n')
sitemap=Path('sitemap.xml')
xml=sitemap.read_text(encoding='utf8')
for path in routes.values():
 if origin+path+'<' not in xml:xml=xml.replace('</urlset>',f'  <url><loc>{origin}{path}</loc></url>\n</urlset>')
sitemap.write_text(xml,encoding='utf8')
