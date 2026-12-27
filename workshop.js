// Pano türlerinin tanıtım bilgisi. Talep adımları pano.js içindedir.
const Workshop=(()=>{
 const types=[
  {name:'Ana dağıtım',photo:17,route:'C1',short:'Projenize göre üretilir. Projenizi veya mevcut panonuzun fotoğrafını gönderin, teklif hazırlayalım.'},
  {name:'Tali dağıtım',photo:16,route:'C1',short:'Nerede kullanılacağını, nereden besleneceğini ve sayaç ihtiyacını sorar, panoyu buna göre belirleriz.'},
  {name:'Motor kumandası',photo:18,route:'C2',short:'Motor etiketinin fotoğrafını gönderin, sistemin nasıl çalışmasını istediğinizi yazın.'},
  {name:'Kompanzasyon',photo:19,route:'C3',short:'Faturanızı değerlendirin, kVAr ihtiyacınızı hesaplayın veya doğrudan sipariş talebi oluşturun.'},
  {name:'Pompa panosu',photo:20,route:'C4',short:'Pompa motorunun etiketini gönderin, pompanın ne zaman çalışıp duracağını anlatın.'}
 ];
 return {types}
})();
