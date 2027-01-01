// Android telefonda tasvir sifatini o'zi tanlash: kuchli telefon va tez internetda eng yaxshisi, kuchsiz telefon yoki sekin internetda yengilrog'i.
// Uch narsaga qaraladi: videokarta, xotira va protsessor; o'yin fayllari qancha tez yuklangani; o'yindagi haqiqiy silliqlik.
// Qaror qurilmada saqlanadi (nd_avto), shuning uchun har kirishda almashib turmaydi. O'yinchi sifatni o'zi tanlagan bo'lsa (save.dq==2), unga tegilmaydi.
// index.html fayllarni yuklashdan oldin oldin(), yuklab bo'lgach tanla() ni chaqiradi: darajani util.js import paytida o'qiydi.
import {OXIRGI} from './yurak.js';
const K='namangandrive',KA='nd_avto',KO='nd_ochilish',HAFTA=6048e5;
const ol=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}},qoy=(k,v)=>{try{localStorage.setItem(k,typeof v=='string'?v:JSON.stringify(v))}catch{}},bor=k=>{try{return localStorage.getItem(k)}catch{return null}};
export const ANDROID=/Android/.test(navigator.userAgent)&&matchMedia('(pointer:coarse)').matches;
// videokarta nomidan kuchi: 0 - kuchsiz, 1 - o'rta, 2 - kuchli
export function karta(n){let m;if(/SwiftShader|llvmpipe|Software/i.test(n))return 0;
  if(m=/Adreno[^\d]*(\d{3})/i.exec(n)){const a=+m[1];return a<540?0:a<600?(a==540?1:0):a<700?([610,612,613].includes(a)?0:a>=640&&![642,643,644].includes(a)?2:1):a==702?0:a==710||a==810?1:2}
  if(m=/Mali-G(\d+)/i.exec(n)){const a=+m[1];return a<57||a==310?0:a<76||a==510||a==615?1:a<77?1:2}
  if(/Immortalis|Xclipse 9|Mali-G9/i.test(n))return 2;if(/Mali-T|Mali-4|PowerVR|Adreno|VideoCore|Tegra/i.test(n))return 0;return 1}
let gN=null;const gpu=()=>{if(gN!==null)return gN;let g=null;try{g=document.createElement('canvas').getContext('webgl2')}catch{}// 3D vaqtincha yopiq bo'lsa, oldin bilingan videokarta nomi olinadi: aks holda kuchsiz telefonga o'rta sifat tushib qolardi
  if(!g)return A.g||'yoq';const e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');g.getExtension('WEBGL_lose_context')?.loseContext();if(!n)return A.g||'yoq';A.g=n;return gN=n};
// protsessor tezligi: bir xil hisob necha millisoniya olishi (yangi telefonlarda 3-6, eng sekinlarida 25 dan ko'p)
export const hisob=()=>{let best=1e9;const A=new Float64Array(4096);for(let r=0;r<4;r++){const t=performance.now();let s=r+1;for(let k=0;k<60;k++)for(let i=0;i<4096;i++){s=s*1103515245+12345&2147483647;A[i]=A[s&4095]*.5+Math.sqrt(s)*(i&3)+Math.hypot(s&255,i&255)}best=Math.min(best,performance.now()-t)}return A[7]<0?0:best};
export function kuch(n,mem,yad,cpu){let k=karta(n);if(mem&&mem<=2||yad&&yad<=4)k=0;if(cpu>26)k=0;else if(cpu>15)k=Math.min(k,1);return k}
const cn=()=>navigator.connection||{},A=ol(KA),qolda=()=>ol(K).dq==2,yoz=()=>qoy(KA,A);
// internet: 1 - sekin. Yangi o'lchov bo'lmasa oldingisi qoladi; chegaralar orasida ham o'zgarmaydi
const tarmoq=mb=>{const c=cn();if(c.saveData)return 1;if(mb>0){if(mb<1.6)return A.s=1;if(mb>3)return A.s=0;return A.s||0}if(A.s===undefined)return/2g|3g/.test(c.effectiveType||'')?1:0;if(A.s&&c.effectiveType=='4g'&&c.downlink>=5)A.s=0;return A.s};
const daraja=mb=>{const m=kuch(gpu(),navigator.deviceMemory,navigator.hardwareConcurrency,A.cpu),k=A.r??m;let q=k;if(tarmoq(mb))q=k==2?1:0;if(A.c!==undefined){if(Date.now()-A.ct>HAFTA)delete A.c;else q=Math.min(q,A.c)}return q};
// Yuklashdan oldin: true bo'lsa, faqat eng kerakli fayllar olinadi
export const oldin=()=>{if(!ANDROID)return false;if(qolda())return ol(K).q==0;return bor(KO)>'0'||daraja()==0};
// Yuklab bo'lgach: mb - o'lchangan tezlik (Mbit/s, o'lchanmagan bo'lsa 0)
export function tanla(mb=0){
  // bir soat ichida ikkinchi marta yopilsa: iPhone'da rasmlar yarim o'lchamda, Android'da bir daraja pastroq ochiladi
  if(OXIRGI?.soni>1&&!qolda()&&matchMedia('(pointer:coarse)').matches){if(ANDROID){if(!(bor(KO)>'0'))qoy(KO,'2')}else if(bor('nd_mt')!='0'){qoy('nd_mt','0');return{qulab:1}}}
  if(!ANDROID)return null;const t=hisob();A.cpu=Math.min(A.cpu||1e9,Math.round(t*10)/10);let qulab=0;const o=ol(K);
  if(!qolda()){// o'tgan safar sahifa ochilishda yopilib qolgan ('1', odatda xotira yetmaydi): bir hafta eng yengil turida ochiladi. O'yin o'rtasida tasvir yo'qolgan bo'lsa ('2'), bir daraja pastroq
    if(bor(KO)>'0'){A.c=A.q===undefined||bor(KO)=='2'?Math.max(0,(A.q??daraja(mb))-1):0;A.ct=Date.now();qulab=1;qoy(KO,'0')}
    o.q=A.q=daraja(mb);o.mq=2;qoy(K,o);qoy('nd_mt',o.q?'1':'0')}else tarmoq(mb);
  yoz();return{qulab,q:o.q,s:A.s,cpu:A.cpu,gpu:gpu(),mem:navigator.deviceMemory}}
// "Avto" tugmasi: qurilma uchun tanlangan daraja
export const avto=()=>{delete A.c;const q=A.q=daraja();yoz();qoy('nd_mt',q?'1':'0');return q};
// O'yindagi haqiqiy silliqlik. f - kadr/soniya, tola - tiniqlik pasaytirilmagan, tugadi - yengillashtiradigan narsa qolmagan.
// Qaytaradi: hozir o'tiladigan yangi daraja (1 yoki 2, sahifa yangilanmaydi) yoki undefined. Yengil turga yoki undan yuqoriga keyingi kirishda o'tiladi
let ya=0,yo=0,sin=0;export function kadr(f,q,tola,tugadi){if(!ANDROID||qolda())return;
  if(sin){sin--;if(f<48&&++yo>2){sin=yo=ya=0;A.r=A.q=1;yoz();return 1}if(!sin){A.r=A.q=2;yoz()}return}
  if(f>57&&tola){if(++ya>(q?22:45)&&!A.t&&A.c===undefined&&!A.s&&q<2&&(navigator.deviceMemory||4)>2){ya=yo=0;A.t=1;if(q==1){sin=8;yoz();return 2}A.r=1;yoz()}}else if(f<50)ya=0;
  if(q&&tugadi&&f<24){if(++yo>4){yo=0;A.r=0;A.t=1;yoz()}}}
