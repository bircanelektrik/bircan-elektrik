/* ══════════════════════════════════════════
   oda.js — Oda önizlemesi (WebGL)
   Işık katmanları doğrusal ışıkta toplanır, sonra yüzey yansıtmasıyla çarpılır:
     parlaklık = (avize katmanı × avize lüksü + spot katmanı × spot lüksü) × yansıtma
   Katmanlar oda/ klasöründe: avize, spot, taban (yalnız pencere dışı), maske (yüzey no × 30).
   zemin-*: seçilince yüklenen zemin dokuları; ortalaması 1 olacak şekilde 3'e bölünmüş, üstten 780 piksel kırpılmış.
   ══════════════════════════════════════════ */
const odaOnizleme = (() => {
  // Katmanlarda zeminin alan ağırlıklı ortalama değeri; 1 lüksün karşılığını bununla buluruz
  const AVIZE_ORT = 0.1577, SPOT_ORT = 0.1186;
  // Bu lüks × yansıtma çarpımında pozlama tepe sıkıştırmasının dizine gelir
  const POZ = 120;
  const VERTEX = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FRAGMENT = `precision highp float;
varying vec2 u;
uniform sampler2D avize,spot,taban,maske,doku;
uniform float dokuVar;
uniform vec2 boyut;
uniform vec3 yuzey[8];
uniform vec3 isik;
uniform vec2 lux;
float lin(float c){return c<=.04045?c/12.92:pow((c+.055)/1.055,2.4);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 renk(vec2 k){
  float no=floor(texture2D(maske,(k+.5)/boyut).r*255./30.+.5);
  vec3 r=yuzey[7];
  for(int i=0;i<7;i++)if(abs(no-float(i))<.5)r=yuzey[i];
  if(dokuVar>.5&&abs(no-2.)<.5){
    vec3 d=texture2D(doku,vec2(k.x+.5,k.y+.5-780.)/vec2(boyut.x,boyut.y-780.)).rgb;
    r*=3.*vec3(lin(d.r),lin(d.g),lin(d.b));
  }
  return r;
}
void main(){
  vec2 k=u*boyut-.5,t=floor(k),f=k-t;
  vec3 r=mix(mix(renk(t),renk(t+vec2(1,0)),f.x),mix(renk(t+vec2(0,1)),renk(t+1.),f.x),f.y);
  float e=lin(texture2D(avize,u).r)*lux.x+lin(texture2D(spot,u).r)*lux.y;
  vec3 x=e*r*isik+lin(texture2D(taban,u).r)*vec3(.7,.95,1.5);
  // Koyu ve düz alanlarda basamak oluşmasın diye yarım tonluk serpme
  float s=fract(sin(dot(floor(k),vec2(12.9898,78.233)))*43758.5453)-.5;
  gl_FragColor=vec4(srgb(1.-exp(-x))+s*1.6/255.,1.);
}`;

  const dogrusal = hex => [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const isiklilik = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // Rengin tonunu korur, ışıklılığını verilen yansıtmaya getirir
  const yuzeyRengi = (hex, yansitma) => { const c = dogrusal(hex), y = isiklilik(c); return c.map(v => v / y * yansitma); };

  let gl, yer, durum = null, bekliyor = false, dokular = {};

  function derle(tur, kaynak) {
    const s = gl.createShader(tur);
    gl.shaderSource(s, kaynak); gl.compileShader(s);
    return s;
  }
  function dokuYukle(birim, gorsel, bicim, suzgec) {
    const d = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + birim);
    gl.bindTexture(gl.TEXTURE_2D, d);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, suzgec);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, suzgec);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, bicim, bicim, gl.UNSIGNED_BYTE, gorsel);
    return d;
  }
  // Zemin dokusu ilk seçildiğinde iner; gelene kadar zemin düz renktir
  function zeminDokusu(ad) {
    if (!(ad in dokular)) {
      const yuk = dokular, g = new Image();
      yuk[ad] = null;
      g.src = document.getElementById('oda-tuval').dataset[ad];
      g.decode().then(() => {
        if (yuk !== dokular) return;
        yuk[ad] = dokuYukle(4, g, gl.RGB, gl.LINEAR);
        boya();
      }).catch(() => {});
    }
    return dokular[ad];
  }
  function hazirla(gorseller) {
    dokular = {};
    const p = gl.createProgram();
    gl.attachShader(p, derle(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(p, derle(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'WebGL');
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(p, 'p'));
    gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
    yer = ad => gl.getUniformLocation(p, ad);
    ['avize', 'spot', 'taban', 'maske'].forEach((ad, i) => {
      dokuYukle(i, gorseller[i], gl.LUMINANCE, ad === 'maske' ? gl.NEAREST : gl.LINEAR);
      gl.uniform1i(yer(ad), i);
    });
    gl.uniform1i(yer('doku'), 4);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.uniform2f(yer('boyut'), gorseller[0].naturalWidth, gorseller[0].naturalHeight);
  }
  function boya() {
    bekliyor = false;
    if (!gl || !yer || !durum || gl.isContextLost()) return;
    const { avize, spot, isik, yuzeyler, zemin } = durum;
    const doku = zeminDokusu(zemin.doku);
    gl.uniform1f(yer('dokuVar'), doku ? 1 : 0);
    if (doku) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, doku); }
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(yer('lux'), avize / AVIZE_ORT / POZ, spot / SPOT_ORT / POZ);
    const c = dogrusal(isik), y = isiklilik(c);
    // Göz ışık rengine kısmen uyum sağlar: tonun üçte biri görünür, toplam ışık değişmez
    gl.uniform3fv(yer('isik'), c.map(v => 0.68 + 0.32 * v / y));
    // Doku kendi rengini taşır; yansıtma ve varsa ek ton yüzeyden gelir
    gl.uniform3fv(yer('yuzey'), yuzeyler.map((r, i) => i === 2 && doku ? zemin.ton : r).flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* yeni: { avize, spot (lüks), isik (hex), yuzeyler: [tavan, duvar, zemin, kumaş, ahşap, perde, pencere, armatür],
             zemin: { doku, ton } } */
  function goster(yeni) {
    durum = Object.assign({}, durum, yeni);
    // WebGL yoksa düz fotoğraf, toplam lükse göre parlar
    document.documentElement.style.setProperty('--yedek-isik', 2 * (1 - Math.exp(-(durum.avize + durum.spot) / POZ)));
    if (!bekliyor && durum.isik && durum.yuzeyler) { bekliyor = true; requestAnimationFrame(boya); }
  }

  function basla() {
    const tuval = document.getElementById('oda-tuval');
    const gorseller = [...document.querySelectorAll('.oda-katman')];
    Promise.all(gorseller.map(g => g.decode())).then(() => {
      tuval.width = gorseller[0].naturalWidth; tuval.height = gorseller[0].naturalHeight;
      gl = tuval.getContext('webgl', { alpha: false, antialias: false });
      if (!gl) return;
      hazirla(gorseller);
      tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); tuval.hidden = true; });
      tuval.addEventListener('webglcontextrestored', () => { hazirla(gorseller); boya(); tuval.hidden = false; });
      boya();
      tuval.hidden = false;
    }).catch(hata => { gl = null; console.warn('Oda önizlemesi düz görselle çalışıyor:', hata.message); });
  }
  document.addEventListener('DOMContentLoaded', basla);
  return { goster, yuzeyRengi };
})();
