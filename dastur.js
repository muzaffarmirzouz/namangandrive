// Faqat kompyuter dasturida (kompyuter/) ishlaydigan qism: yangilik xabari, yopilishda saqlash, chiqish tugmalari.
// Dastur sahifaga window.NDK ni beradi. Brauzerda u yo'q va bu fayl umuman yuklanmaydi.
import {makeMahalliy} from './mahalliy.js';
export function makeDastur({$,NDK,nick,save,store,AK,net,toast,oynayapti}){
  const tug=(id,t,oldin)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=t;b.onclick=()=>NDK.chiq();oldin.after(b);return b};
  tug('ndch',"O‘yindan chiqish",$('menu'));
  {const b=document.createElement('button');b.type='button';b.id='ndch2';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M14 4h5v16h-5M4 12h10M10 8l4 4-4 4"/></svg><span>Chiqish</span>';b.onclick=()=>NDK.chiq();$('sb').after(b)}
  if(NDK.tarmoq)try{makeMahalliy({$,T:NDK.tarmoq,net,toast,nick,oynayapti})}catch(e){console.error(e)}
  // oyna yopilayotganda: avval shu kompyuterga, internet bo'lsa akkauntga ham saqlanadi
  NDK.yopilish(async()=>{if(oynayapti())store.set(save);net.leave();await AK.saqla?.()});
  const xab=()=>toast('O‘yin yangiligi yuklandi. Keyingi ochilishda o‘zi qo‘shiladi.');NDK.yangilik(()=>setTimeout(xab,oynayapti()?0:800));
  {const n=AK.oflXabar?.();if(n)setTimeout(()=>toast(`Internetsiz ishlagan ${String(n).replace(/\B(?=(\d{3})+$)/g,' ')} so‘m akkauntingizga qo‘shildi. Internetsiz mashina olgan bo‘lsangiz, uni qayta oling.`),2500)}
  NDK.tayyor();
}
