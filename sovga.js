// O'yin egasi botdan bergan sovg'alar (pul, mashina) va e'lonlar. Server har daqiqada so'raladi.
// save.sov=[akkaunt raqami, oxirgi olingan sovg'a raqami] pul va mashina bilan bitta saqlashda yoziladi: sovg'a ikki marta qo'shilmaydi ham, yo'qolmaydi ham.
import {AK} from './akkaunt.js';
const KE='nd_elon',HAR=6e4,EGA='O‘yin egasi';
export function makeSovga({save,store,money,fmt,toast,snd,GAR,ich,admin,oynayapti,ui}){
  let ketdi=0,oxir=0,elon='',N=[]; // N: o'yin boshlanganda aytiladigan sovg'alar
  const korgan=v=>{try{if(v)localStorage.setItem(KE,v);return+localStorage.getItem(KE)||0}catch{return v||0}};let ek=korgan();
  function qabul(j){if(Array.isArray(j.e)&&j.e[0]>ek){ek=j.e[0];korgan(ek);elon=String(j.e[1])}
    if(!j.id||!Array.isArray(j.l)||!j.l.length)return;let pul=0,ox=0;const X=[];
    // sahifa eski bo'lib, mashinani tanimasa, shu yerda to'xtaydi: qolgani sahifa yangilanganda olinadi
    for(const[id,tur,n]of j.l){if(tur=='pul')pul+=n;else if(tur=='mashina'&&GAR[n])X.push([n,save.own.includes(n)]);else break;ox=id}
    if(!ox)return;const Dd=j.l.filter(x=>x[0]<=ox&&x[1]=='pul'&&typeof x[3]=='string'),dp=Dd.reduce((a,x)=>a+x[2],0); // do'st taklif qilgani uchun (taklif.js)
    save.sov=[j.id,ox];save.sovg??=[];for(const[i]of X){if(!save.own.includes(i))save.own.push(i);if(!save.sovg.includes(i))save.sovg.push(i)}
    pul=Math.min(pul,Math.max(0,9999999999-save.money));if(pul)money(pul,'');else store.set(save);ui();if(dp)N.push(['dost',Dd[Dd.length-1][3],dp,Dd.length]);if(pul>dp)N.push(['pul',pul-dp]);for(const x of X)N.push(['mashina',...x])}
  async function sora(){if(ketdi||AK.muz||document.hidden)return;ketdi=1;oxir=Date.now();const nom=AK.nom;try{const j=await AK.sora('/sovga',nom?{sov:save.sov}:{});if(!AK.muz&&AK.nom==nom)qabul(j)}catch{}finally{ketdi=0}}
  // e'lon va sovg'a haqidagi xabar faqat o'yin ekrani ochiqligida ko'rinadi, bir nechtasi navbat bilan chiqadi
  // o'yin boshlangandagi birinchi xabarlar (boshlash joyi) tugaguncha kutiladi
  let kut=0,bosh=0;function ayt(){if(!oynayapti()){bosh=0;return}bosh||=Date.now()+7000;if(document.hidden||Date.now()<Math.max(kut,bosh)||document.querySelector('#sovd[open]'))return;if(elon){admin.xab({t:'sov',k:'elon',m:elon,n:EGA});elon=''}
    const x=N.shift();if(!x)return;if(x[0]=='pul'){snd.stamp?.();toast(`${EGA} sizga ${fmt(x[1])} so‘m sovg‘a qildi`);kut=Date.now()+5000}else if(x[0]=='dost'){snd.cash?.();toast(`${x[1]}${x[3]>1?` va yana ${x[3]-1} do‘stingiz`:' ismli do‘stingiz'} o‘ynay boshladi: sizga +${fmt(x[2])} so‘m`);kut=Date.now()+5000;AK.taklifYangi?.()}else ich.sovga(x[1],EGA,x[2])}
  if(AK.yoq)return;setInterval(()=>{ayt();if(Date.now()-oxir>HAR)sora()},1500);setTimeout(sora,1500);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-oxir>15000)sora()})}
