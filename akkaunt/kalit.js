// Admin kaliti va mashina chiptasi.
// Chipta: akkauntdagi mashinalar ro'yxati, server imzosi bilan. O'yin serveri imzoni ochiq kalit bilan o'zi tekshiradi, har safar bu yerdan so'ramaydi.
// Admin kalitini egasi botdan almashtiradi. Bu yerda faqat xeshi turadi, o'yin serveri ham yangi xeshni shu yerdan oladi.
import {createHash,createPrivateKey,createPublicKey,generateKeyPairSync,randomInt,sign,timingSafeEqual} from 'node:crypto';
import {MASHINA} from './sovga.js';
export const QIMMAT=5000000,MUDDAT=12e5; // QIMMAT: akkauntsiz o'yinchida shu narxdan boshlab mashina boshqalarga ko'rinmaydi, akkaunti borda esa har bir pulli mashina va jihoz chiptaga qarab ko'rinadi. MUDDAT: chipta 20 daqiqa ishlaydi, har daqiqada yangilanadi
const xeshla=c=>createHash('sha256').update('namangandrive:'+String(c??'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40)).digest();
export function kalitlar({BOT,asl}){
  let pem=BOT.ol('chipta');if(!pem){pem=generateKeyPairSync('ed25519').privateKey.export({type:'pkcs8',format:'pem'});BOT.qoy('chipta',pem)}
  const maxfiy=createPrivateKey(pem),pub=createPublicKey(maxfiy).export({type:'spki',format:'der'}).toString('base64'),qim=MASHINA.map((m,i)=>m[1]>=QIMMAT?i:-1).filter(i=>i>=0),TEKIN=[15,13,3,6],pulli=MASHINA.map((m,i)=>m[1]>0&&!TEKIN.includes(i)?i:-1).filter(i=>i>=0);
  const xesh=()=>BOT.ol('admxesh')||asl,adminmi=c=>{const h=xeshla(c),x=Buffer.from(xesh(),'hex');return h.length==x.length&&timingSafeEqual(h,x)},versiya=()=>+BOT.ol('admver')||1;
  // a: akkaunt, m: pulli mashinalari, u: UZB raqami, j: mashinalaridagi jihozlar (disk, migalka, antenna, raqam, sirena)
  const jih=s=>{const j={};for(const[i,t]of Object.entries(s?.tun&&typeof s.tun=='object'?s.tun:{})){const k=['d','m','a','r','s'].map(k=>Number.isInteger(t?.[k])&&t[k]>=0&&t[k]<10?t[k]:0).join('');if(MASHINA[i]&&k!='00000')j[i]=k}return j};
  const chipta=(id,s)=>{const b=Buffer.from(JSON.stringify({v:2,a:id,m:[...new Set(Array.isArray(s?.own)?s.own:[])].filter(i=>pulli.includes(i)),u:s?.uzb|0,j:jih(s),t:Date.now()+MUDDAT})).toString('base64url');return b+'.'+sign(null,Buffer.from(b),maxfiy).toString('base64url')};
  const T=(text,callback_data)=>({text,callback_data}),PANEL=[T('🛠 Admin panel','adpanel')],H='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let kut=null;
  const aytildi=new Map(); // bir xil odam qayta-qayta ulansa, xabar soatiga bir marta boradi
  const kirdi=nik=>{const n=Date.now(),k=String(nik||'').slice(0,20);if(n-(aytildi.get(k)||0)<36e5)return;if(aytildi.size>200)aytildi.clear();aytildi.set(k,n);BOT.egasiga(`🔐 O‘yin ichidagi admin panelga kirildi: <b>${BOT.e(k||'ismsiz')}</b>\n\nBu siz bo‘lmasangiz, kalitni almashtiring.`,[[T('🔑 Admin kalitini almashtirish','adkal')]])};
  function tugma(k){if(k=='adkal'){kut={k:randomInt(1e9).toString(36),t:Date.now()};return[['🔑 O‘yin ichidagi admin panel uchun yangi kalit berilsinmi?\n\nEski kalit hamma qurilmada ishlamay qoladi, o‘z qurilmalaringizda yangisini qayta yozasiz.',[[T('✅ Ha, almashtirish','adkalha'+kut.k)],[T('❌ Bekor qilish','adbekor')]]]]}
    const m=/^adkalha(\w+)$/.exec(k);if(!m)return[];const h=kut;kut=null;if(!h||h.k!=m[1]||Date.now()-h.t>18e5)return[['Bu tugma eskirgan yoki allaqachon bosilgan.',[PANEL]]];
    const c=Array.from({length:5},()=>Array.from({length:5},()=>H[randomInt(H.length)]).join('')).join('-');BOT.qoy('admxesh',xeshla(c).toString('hex'));BOT.qoy('admver',versiya()+1);console.log('admin kaliti almashtirildi');
    return[[`✅ Yangi admin kaliti:\n<code>${c}</code>\n\nO‘yindagi «Admin» oynasiga yozing. 5 daqiqa ichida ishlaydi. Hech kimga bermang va yozib olgach, shu xabarni o‘chiring.`,[PANEL]]]}
  return{adminmi,versiya,chipta,kirdi,tugma,ochiq:()=>({pub,xesh:xesh(),q:qim,p:pulli,n:MASHINA.length})}}
