// Sahifaning o'zi (index.html) eski nusxa bo'lib qolganini aniqlash. Telefon brauzeri xotira uchun yopilgan sahifani qayta tiklaganda index.html ni
// o'z xotirasidan oladi, o'yin fayllari esa serverdan yangi keladi. Yangi fayl eski sahifada yo'q tugmani qidirib, o'yin ochilmay qolardi.
// index.html buni yuklash boshida, game.js esa qurilishdan oldin so'raydi (game.js doim yangi keladi, shuning uchun eski sahifa ham tuzaladi).
import {AKKAUNT} from './sozlama.js';
const K='nd_nusxa',ENG=2;
const matn=d=>[...d.querySelectorAll('script:not([src]),style')].filter(e=>!e.closest('noscript')).map(e=>e.textContent),
  // xesh: bir xil yangi nusxa uchun bir soatda ikki martadan ko'p yangilanmaydi, aks holda sahifa aylanib qolishi mumkin
  xesh=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
/** Yangi sahifadagi biror skript, uslub yoki id hozirgi sahifada bo'lmasa, hozirgisi eski */
export const farqi=(hoz,yangi)=>{const S=new Set(matn(hoz));return matn(yangi).some(s=>!S.has(s))||[...yangi.querySelectorAll('[id]')].some(e=>!e.closest('noscript')&&!hoz.getElementById(e.id))};
const tekshir=async()=>{if(!/^https?:$/.test(location.protocol))return false;const c=new AbortController,t=setTimeout(()=>c.abort(),6000);
  try{const r=await fetch(location.pathname+location.search,{cache:'no-cache',credentials:'same-origin',signal:c.signal});if(!r.ok)return false;const s=await r.text();
    if(!farqi(document,new DOMParser().parseFromString(s,'text/html')))return false;
    const h=xesh(s);let o={};try{o=JSON.parse(localStorage.getItem(K))||{}}catch{}const n=o.h==h&&Date.now()-o.t<36e5?o.n|0:0;if(n>=ENG)return false;
    localStorage.setItem(K,JSON.stringify({h,n:n+1,t:Date.now()}));
    // nechta sahifa eski ochilgani serverda nomsiz sanaladi
    if(AKKAUNT&&location.hostname!='localhost')fetch(`${AKKAUNT}/qayta/eskinusxa/${/iPhone|iPad/.test(navigator.userAgent)?'ios':/Android/.test(navigator.userAgent)?'android':'pk'}/${n+1}`,{cache:'no-store',keepalive:true}).catch(()=>{});
    location.reload();return true}
  catch{return false}finally{clearTimeout(t)}};
/** true: sahifa eski ekan va hozir yangilanyapti, o'yinni qurishga hojat yo'q */
export const yangilanyapti=tekshir();
