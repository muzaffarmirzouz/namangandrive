/* Telefonda 3D tasvir (WebGL) ochilmay turganda o'yin butun sahifani qayta yuklayvermaydi, shu joyning o'zida kutadi.
   Android: xotira yetmay videokarta bir necha marta uzilsa, brauzer 3D ni vaqtincha bermay qo'yadi (getContext null). Jurnalda sahifani yangilash, hatto o'yinchining o'zi
   yangilashi ham yordam bermagan, lekin bir necha daqiqadan keyin o'sha telefonlarda ochilgan. Shuning uchun har 10 soniyada tekshirib turiladi, o'yinchiga esa brauzerni yopib ochish aytiladi.
   iPhone: tasvir uzilganidan keyin yangisi bir muddat "uzilgan" holda keladi. 25 soniyagacha kutiladi, bo'lmasa odatdagi qayta ochish ishlaydi. */
const AND=/Android/.test(navigator.userAgent),$=i=>document.getElementById(i),KG='nd_gl';
// three.js so'raydigan sozlamalarning o'zi: shu tuvaldan keyin o'yin ham aynan shu tasvirni oladi, ikkinchisi ochilmaydi
const AT={alpha:true,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false};
export const soglom=g=>{try{return!!g&&!g.isContextLost()&&!!g.getShaderPrecisionFormat(g.VERTEX_SHADER,g.HIGH_FLOAT)}catch{return false}};
// uzilgan tasvir o'sha tuvalda qolib ketadi, shuning uchun tuval yangisiga almashtiriladi (bu paytda uni hali hech kim ishlatmaydi)
const urin=()=>{const c=$('c');let g=null;try{g=c.getContext('webgl2',AT)}catch{}if(soglom(g)){try{localStorage.setItem(KG,'1')}catch{}return true}if(g)c.replaceWith(c.cloneNode(false));return false};
const kut=ms=>new Promise(r=>{const t=setTimeout(b,ms);function b(){clearTimeout(t);document.removeEventListener('visibilitychange',v);r()}function v(){if(!document.hidden)b()}document.addEventListener('visibilitychange',v)});
const yordam=()=>{let bor=0;try{bor=localStorage.getItem(KG)}catch{}
  $('lt').textContent='Telefon xotirasi to‘lib, brauzer 3D tasvirni vaqtincha yopdi. Kutib turing yoki brauzerni oxirgi ilovalardan ham yopib, qayta oching.'+(bor?'':' Shunda ham ochilmasa, Chrome’ni yangilang.')};
export async function tasvirKut(){if(!matchMedia('(pointer:coarse)').matches||urin())return;
  const t0=performance.now(),otdi=()=>(performance.now()-t0)/1e3|0,eski=$('lt').textContent,tugadi=()=>{window.ochXabar?.('kutish','ochildi',otdi()+'s');$('lt').textContent=eski};
  window.ochXabar?.('kutish','boshlandi');$('lt').textContent='3D tasvir kutilmoqda…';
  for(let k=0;k<(AND?3:12);k++){await kut(Math.min(2500,700+k*300));if(urin())return tugadi()}
  if(!AND){window.ochXabar?.('kutish','ochilmadi',otdi()+'s');throw new Error('WebGL tasvir uzilgan holda keldi')}
  yordam();while(otdi()<600){await kut(1e4);if(!document.hidden&&urin())return tugadi()}
  window.ochXabar?.('kutish','ochilmadi',otdi()+'s');await new Promise(()=>{})}
