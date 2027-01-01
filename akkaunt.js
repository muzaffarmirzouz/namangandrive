// O'yinchi akkaunti: pul, mashinalar va yutuqlar serverda saqlanadi, istalgan qurilmadan kirganda qaytadi.
// Akkauntsiz ham o'yin shu qurilmada saqlanadi. Server javob bermasa, o'yin qurilmadagi nusxa bilan davom etadi va keyin yuboriladi.
import {AKKAUNT} from './sozlama.js';
const Q=new URLSearchParams(location.search),LOK=location.hostname=='localhost',URL_=(LOK&&Q.get('akk'))||(LOK||location.hash.includes('test')?'':AKKAUNT);
const K='namangandrive',KA='nd_akk',KM='nd_mehmon',KQ='nd_qurilma',KO='nd_oyna',KY='nd_ochildi',KR='nd_promo'; // KY: akkaunt hozir ochildi, sahifa qayta ochilgach aytiladi: sovg'a puli yoki [sovg'a puli, taklif qilgan do'sti]. KR: do'sti yuborgan havoladagi promokod
// bular har qurilmaning o'ziniki: tasvir sifati, vaqt, sezgirlik. Akkauntga yozilmaydi
const BEPUL=[15,13,3,6]; // game.js dagi FREE
const QUR=['q','mq','dq','os','dr','yn','sr','ms','ml','time','vaqt','fasl','yomgir','rad','place','apul','dv'];
const ol=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},qoy=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ajrat=(o,oz)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>QUR.includes(k)==oz));
let qurN=ol(KQ);if(typeof qurN!='string'){qurN=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');qoy(KQ,qurN)}
let A=URL_?ol(KA):null,yub='',tm=0,ketdi=null,muz=0;if(!A?.token)A=null; // A: {token, nom, yangi: yuborilmagan o'zgarish bor, n: yuborish tartib raqami, j: personaji (1 erkak, 2 ayol), jq: necha marta almashtira oladi}
{const p=(Q.get('promo')||'').trim().slice(0,30);if(p&&URL_&&!A)qoy(KR,p)}
const tartib=()=>{A.n=(A.n||0)+1;qoy(KA,A);return A.n};
export const AK={yoq:!URL_,get nom(){return A?.nom||''},ui(){},almashdi(){},chiqarildi(){},obunasiz(){},jinsKeldi(){},get jins(){return A?.j||0},get jinsq(){return A?.jq|0}};
// Personaj serverdan keladi. Eski server uni bilmasa, tanlash ko'rinmaydi
const jn=(a,j)=>{if(j?.jins!==1&&j?.jins!==2)return;const y=a.j!==j.jins;a.j=j.jins;a.jq=j.jinsq|0;if(A==a){qoy(KA,a);if(y)AK.jinsKeldi()}};
// Kanaldan chiqqan odamning akkaunti server tomonida to'xtaydi: bu yerda o'yin ham to'xtab, obuna oynasi ochiladi. ob: kanal nomi
let ob='';const toxtat=k=>{if(muz)return;ob=typeof k=='string'&&/^@\w{4,40}$/.test(k)?k:'@namanganliklar_uz';muz=1;clearTimeout(tm);tm=0;if(A){A.yangi=JSON.stringify(ajrat(ol(K),false))==yub?0:1;qoy(KA,A)}AK.obunasiz(ob)};
// Mashina chiptasi (server imzosi): boshqa o'yinchilar qimmat mashinani shu bilan ko'radi
AK.chipta='';AK.chiptaKeldi=()=>{};const chip=c=>{if(typeof c=='string'&&c!=AK.chipta){AK.chipta=c;AK.chiptaKeldi()}};
// Mashina, kuchaytirish yoki jihoz o'zgarsa, tezroq yuboriladi: boshqalar uni serverdagi holatga qarab ko'radi
let xarid='';export const store={get:()=>ol(K)||{},set(v){if(muz)return;qoy(K,v);if(A){if(!A.yangi){A.yangi=1;qoy(KA,A)}const x=JSON.stringify([v.own,v.up,v.tun,v.uzb]);if(xarid&&x!=xarid){clearTimeout(tm);tm=setTimeout(yubor,1500)}xarid=x;tm||=setTimeout(yubor,30000)}}};
class Xato extends Error{constructor(s,kod,j){super(s);this.kod=kod;this.j=j}}
// Javob bo'lmasa, sababi aniq aytiladi: qurilma tarmoqdan uzilgan, server javobi buzuq yoki serverga yetib bo'lmadi
async function sora(y,m,o={}){let r,j;const c=new AbortController,v=setTimeout(()=>c.abort(),20000);try{r=await fetch(URL_+y,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({...m,qur:qurN}),signal:c.signal,...(o.keepalive?{keepalive:true}:{})});j=await r.json()}catch{throw new Xato(navigator.onLine===false?'Telefon yoki kompyuteringiz internetga ulanmagan.':r&&!r.ok?'Server hozir javob bermayapti, birozdan keyin qayta urinib ko‘ring.':'Serverga ulanib bo‘lmadi. Internetni tekshiring yoki bir daqiqadan keyin qayta urinib ko‘ring.',0)}finally{clearTimeout(v)}if(!r.ok){if(j.obuna&&m.token&&A?.token==m.token&&!muz&&y!='/saqla'&&y!='/davom')oxirgi(j.obuna);throw new Xato(j.xato||'Xato bo‘ldi',r.status,j)}if(j.ch)chip(j.ch);return j}
// serverdagi holat shu qurilmaga yoziladi, qurilmaning o'z sozlamalari qoladi
const yozib=s=>{qoy(K,{...ajrat(s,false),...ajrat(ol(K),true),dv:1});yub=JSON.stringify(ajrat(ol(K),false))};
const uz=()=>{A=null;qoy(KA,null);clearTimeout(tm);tm=0;AK.ui()};
function yubor(o={}){clearTimeout(tm);tm=0;if(!A||muz)return Promise.resolve();if(ketdi&&!o.keepalive)return ketdi.then(()=>yubor(o));const s=ajrat(ol(K),false),j=JSON.stringify(s);if(j==yub){A.yangi=0;qoy(KA,A);return Promise.resolve()}
  const a=A,p=sora('/saqla',{token:a.token,save:s,mv:1,t:tartib()},o).then(()=>{yub=j;if(A==a){a.yangi=JSON.stringify(ajrat(ol(K),false))==j?0:1;qoy(KA,a);if(a.yangi)tm||=setTimeout(yubor,30000)}},e=>{if(A!=a)return;if(e.j?.obuna){if(e.j.saqlandi)yub=j;toxtat(e.j.obuna)}else if(e.kod==409){muz=1;AK.almashdi(e.j?.muz?2:e.j?.tekshir)}else if(e.kod==401){uz();AK.chiqarildi()}else tm||=setTimeout(yubor,60000);if(o.qat)throw e});const k=ketdi=p.catch(()=>{}).then(()=>{if(ketdi==k)ketdi=null});return p}
// obuna yo'qligi boshqa so'rovdan bilindi: to'xtashdan oldin oxirgi o'zgarishlar yuboriladi
const oxirgi=k=>{yubor().then(()=>toxtat(k),()=>toxtat(k))};
const tez=()=>{if(A?.yangi)yubor({keepalive:true}).catch(()=>{})};
addEventListener('pagehide',tez);document.addEventListener('visibilitychange',()=>{if(document.hidden)tez()});
// O'yin ochilishida, saqlangan holat o'qilishidan oldin (index.html shu va'dani kutadi): akkauntdagi eng so'nggi holat olinadi. 4 soniyada javob kelmasa kutilmaydi
// Bitta qurilmada ham faqat oxirgi ochilgan oyna saqlaydi: eski oynadagi eskirgan pul yangisini bosib ketmasin
const toxta=()=>{if(muz)return;muz=1;clearTimeout(tm);AK.almashdi()};if(A)qoy(KO,Date.now()+'-'+Math.random());
addEventListener('storage',e=>{if(e.key==KO&&A)toxta();else if(e.key==KA&&(ol(KA)?.token||'')!=(A?.token||''))toxta()});
let kech=0;AK.tayyor=(async()=>{if(!A)return;const a=A,p=sora('/davom',{token:a.token,mv:1,t:tartib(),...(a.yangi?{save:ajrat(ol(K),false)}:{})}).then(j=>{if(A!=a)return;a.nom=j.nom;jn(a,j);if(kech){if(j.almash){muz=1;AK.almashdi()}}else{if(j.save)yozib(j.save);a.yangi=0}qoy(KA,a)},e=>{if(A!=a)return;if(e.j?.obuna){if(e.j.saqlandi||!a.yangi)yub=JSON.stringify(ajrat(ol(K),false));toxtat(e.j.obuna)}else if(e.kod==401){uz();AK.chiqarildi()}});
  await Promise.race([p,new Promise(r=>setTimeout(r,4000))]);kech=1;if(A?.yangi)tm=setTimeout(yubor,30000)})();
// Yangi akkaunt noldan boshlanadi: akkauntsiz yig'ilgan pul va mashinalar unga o'tmaydi. Ular bo'lsa (j.qayta), chetga olib qo'yiladi (akkauntdan chiqilganda qaytadi),
// serverdagi yangi holat yoziladi va sahifa qayta ochiladi (AK.muz bilan bilinadi). Hali hech narsa yig'ilmagan bo'lsa, o'yin shu joyidan davom etadi
AK.ochish=async(nom,parol,kod,jins,promo)=>{const s=ajrat(ol(K),false),j=await sora('/ochish',{nom,parol,kod,save:s,t:1,...(jins?{jins}:{}),...(promo?{promo}:{})});qoy(KR,null);AK.taklifchi=typeof j.taklif=='string'?j.taklif:'';
  if(j.qayta&&j.save){A={token:j.token,nom:j.nom,yangi:0,n:1};muz=1;clearTimeout(tm);tm=0;qoy(KM,s);yozib(j.save);qoy(KA,A);jn(A,j);qoy(KY,AK.taklifchi?[j.sovga||1,AK.taklifchi]:j.sovga||1);try{await sora('/davom',{token:j.token,mv:1,t:tartib()})}catch{}return j.sovga||0}
  A={token:j.token,nom:j.nom,yangi:1,n:1};qoy(KA,A);jn(A,j);yub=JSON.stringify(s);tm||=setTimeout(yubor,5000);AK.ui();return j.sovga||0};
// Bor akkauntga kirish: qurilmadagi akkauntsiz o'yin chetga olib qo'yiladi va akkauntdan chiqilganda qaytadi. Keyin sahifa qayta ochiladi
AK.kir=async(nom,parol)=>{const j=await sora('/kir',{nom,parol});qoy(KM,ajrat(ol(K),false));if(j.save)yozib(j.save);A={token:j.token,nom:j.nom,yangi:0};qoy(KA,A);jn(A,j);muz=1};
// Personajni almashtirish: necha marta qolganini server hisoblaydi
AK.jinsAlmash=async g=>{const a=A;try{jn(a,await sora('/jins',{token:a.token,jins:g}))}catch(e){jn(a,e.j);throw e}};
// Akkauntdan chiqish: avval oxirgi o'zgarishlar yuboriladi, yuborib bo'lmasa, sababi xato bo'lib qaytadi. tashla: o'yinchi ularni yo'qotishga rozi bo'ldi
AK.chiq=async tashla=>{if(!tashla&&A?.yangi)await yubor({qat:1});const a=A;if(!a)return;sora('/chiq',{token:a.token}).catch(()=>{});const m=ol(KM),q=ajrat(ol(K),true);uz();qoy(KM,null);qoy(K,m?.own?{...m,...q}:q);muz=1};
// boshqa modullar (tolov.js) uchun: akkaunt kaliti bilan so'rov
AK.sora=(y,m)=>sora(y,{...m,...(A?{token:A.token}:{})});Object.defineProperty(AK,'muz',{get:()=>!!muz});
// «Obuna bo'ldim»: akkaunt ochildimi. Oxirgi o'zgarishlar shu qurilmada qolgan bo'lsa, sahifa qayta ochilganda yuboriladi
AK.obunaTek=()=>sora('/obuna',{token:A?.token||''});AK.qoldimi=()=>!!A?.yangi;
// Serverda aniq saqlangan oxirgi holat (shu ochilishda ma'lum bo'lsa). Chiqishda nima yo'qolishi shunga qarab aytiladi
AK.saqlangan=()=>{try{const s=JSON.parse(yub);return s&&Number.isFinite(s.money)&&Array.isArray(s.own)?s:null}catch{return null}};
AK.tikla=(kalit,nom)=>sora('/tiklash',{kalit,nom});
AK.ega=kalit=>sora('/ega',{kalit});
// bot ishlayaptimi: ishlasa, yangi akkauntga botdan olingan kod kerak
AK.holat=async()=>{const r=await fetch(URL_+'/');return r.json()};

/* ---------- Oyna ---------- */
export function akkOyna({$,save,fmt,toast,qayta,pul,pauza,JN,mashNom}){
  const D=$('akd'),N=$('akn'),P=$('akp'),B=$('akb');const O=$('akq'),R=$('akr');let kir=0,band=0,keyin=null,bot='',sov=0,promo=0;const xato=(t,e)=>{const x=$('akx');tashla();x.hidden=!t;x.textContent=t||'';$('akw').hidden=$('akol').hidden=true;e?.focus()},taklif=L=>{const w=$('akw');w.replaceChildren(...L.map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{N.value=n;xato();P.value&&(kir||!bot||O.value)?yub():(P.value?O:P).focus()};return b}));w.hidden=!L.length};
  // Saqlanmagan holda chiqilsa nima bo'lishi: hozirgi puli, akkauntda qoladigan pul va qolmaydigan mashinalar
  const yoqot=()=>{const s=AK.saqlangan();if(!s)return'Saqlamasdan chiqsangiz, oxirgi saqlashdan keyin topgan pulingiz va olgan mashinalaringiz yo‘qoladi.';const M=save.own.filter(i=>!s.own.includes(i)).map(i=>mashNom?.(i)||'mashina');
    return`Saqlamasdan chiqsangiz, akkauntda oxirgi saqlangan holat qoladi: ${fmt(s.money)} so‘m (hozir ${fmt(save.money)} so‘m).${M.length?` ${M.join(', ')} ham yo‘qoladi.`:''}`};
  // Saqlab bo'lmaganda chiqadigan ikkinchi tanlov: qayta urinish yoki saqlamasdan chiqish. Yotiq telefonda ham hamma tugma ko'rinishi uchun personaj tanlash bu paytda yashiriladi
  const tashla=t=>{$('akj').hidden=$('akcm').hidden=!t;$('jnj2').hidden=!!t;$('akj').textContent=t||'';$('akc').textContent=t?'Qayta urinib ko‘rish':'Akkauntdan chiqish';$('aki').hidden=!AK.nom||!!t};
  AK.ui=()=>{B.hidden=AK.yoq;B.classList.toggle('bor',!!AK.nom);$('akbt').textContent=AK.nom?'Akkaunt: '+AK.nom:'Akkaunt ochish: puli doim saqlanadi'};
  // Akkauntsiz yig'ilgani: yangi akkauntga o'tmaydi, oldindan aytiladi
  const yigim=()=>{if(AK.nom)return'';const n=save.own.filter(i=>!BEPUL.includes(i)).length,p=Math.max(0,save.money||0);return n||p>200000||save.rides>0||[save.up,save.tun].some(u=>Object.values(u||{}).some(x=>Object.values(x||{}).some(Boolean)))?`${fmt(p)} so‘m${n?` va ${n} ta mashina`:''}`:''};
  const chiz=()=>{const b=!!AK.nom,yg=!b&&!kir?yigim():'';$('akf').hidden=$('aks').hidden=b;$('aki').hidden=$('akc').hidden=!b;$('akt').textContent=b?AK.nom:kir?'Akkauntga kirish':'Akkaunt ochish';for(const e of D.querySelectorAll('[data-k]'))e.setAttribute('aria-pressed',+e.dataset.k==kir);
    $('akh').textContent=b?'Pulingiz va mashinalaringiz akkauntda saqlanadi. Boshqa qurilmada shu nom va parol bilan kiring.':kir?'Akkauntingizdagi pul va mashinalar qaytadi.':yg?`Diqqat: yangi akkaunt noldan boshlanadi. Akkauntsiz yig‘ganingiz (${yg}) unga o‘tmaydi, shu qurilmada qoladi: akkauntdan chiqsangiz, qaytadi.`:'Akkauntdagi pulingiz va mashinalaringiz saqlanadi, istalgan qurilmadan kirsangiz, qaytadi. Akkauntsiz yig‘ganingiz esa keyin akkauntga o‘tmaydi.';$('akh').classList.toggle('ogoh',!!yg);
    $('aku').hidden=b;$('aku').textContent=kir?bot?`Parolni unutsangiz, @${bot} da yangilaysiz. Akkauntni botsiz ochgan bo‘lsangiz, o‘yin egasiga yozing.`:'Parolni unutgan bo‘lsangiz, o‘yin egasiga yozing.':'Nom va parolni yozib qo‘ying. Boshqa joyda ishlatadigan parolingizni qo‘ymang.';P.autocomplete=kir?'current-password':'new-password';$('ako').textContent=b?'Yopish':kir?'Kirish':yg?'Noldan akkaunt ochish':'Akkaunt ochish';$('ako').classList.toggle('sar',!b);$('akk').hidden=b||!keyin;$('akqb').hidden=b||kir||!bot;if(R)$('akrb').hidden=b||kir||!bot||!promo;$('akqs').textContent=sov?`Botdan kod oling. Yangi akkauntga ${fmt(sov)} so‘m sovg‘a beriladi.`:'Botdan kod oling.';$('akql').href=`https://t.me/${bot}?start=kod`;JN.qoy($('jnj2'),b?'akk':kir?'':'yangi',()=>xato())};
  AK.och=f=>{keyin=f||null;kir=0;xato();if(!N.value)N.value=save.nick||'';P.value='';O.value='';if(R&&!R.value&&!AK.nom){const p=ol(KR);if(typeof p=='string')R.value=p}chiz();D.showModal();if(!AK.nom)AK.holat().then(j=>{bot=j.bot||'';sov=j.sovga||0;promo=j.promo||0;chiz()}).catch(()=>{})};
  for(const e of D.querySelectorAll('[data-k]'))e.onclick=()=>{kir=+e.dataset.k;xato();chiz()};
  const ochT=(s,d)=>(s?`Akkaunt ochildi. Sizga ${fmt(s)} so‘m sovg‘a berildi.`:'Akkaunt ochildi. Pulingiz endi saqlanadi.')+(d?` Sizni ${d} taklif qildi.`:'');
  const davom=()=>{const f=keyin;keyin=null;D.close();f?.()};
  const yub=async()=>{if(AK.nom)return D.close();if(band)return;const n=N.value.trim(),p=P.value;if(n.replace(/[^\p{L}\p{N}]/gu,'').length<3)return xato('Nom kamida 3 ta harf yoki raqam bo‘lsin.',N);if(p.length<6)return xato('Parol kamida 6 ta belgi bo‘lsin.',P);
    const k=O.value.replace(/\D/g,'');if(!kir&&bot&&k.length!=6)return xato('Telegram bot bergan 6 xonali kodni kiriting.',O);
    if(!kir&&JN.kerak())return xato('Personajingizni tanlang: erkak yoki ayol.');
    band=1;$('ako').disabled=true;$('ako').textContent='Kuting…';xato();try{if(kir){await AK.kir(n,p);return qayta()}const s=await AK.ochish(n,p,k,JN.tanlov(),promo&&R?R.value.trim():'');if(AK.muz)return qayta();if(R)R.value='';if(s)pul(s);toast(ochT(s,AK.taklifchi));davom()}catch(e){if(e.j?.bot){bot=e.j.bot;chiz()}xato(e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message,e.j?.promo?R:null);if(e.j?.obuna)havola($('akol'),e.j.obuna);if(e.j?.taklif)taklif(e.j.taklif)}finally{band=0;$('ako').disabled=false;chiz()}};
  $('akf').addEventListener('submit',e=>{e.preventDefault();yub()});$('ako').onclick=yub;$('akk').onclick=davom;$('aky').onclick=()=>{const k=P.type=='password';P.type=k?'text':'password';$('aky').textContent=k?'Yashirish':'Ko‘rsatish'};
  for(const e of[N,P,O,R])e?.addEventListener('keydown',v=>{v.stopPropagation();if(v.key=='Enter'){v.preventDefault();e==O&&!N.value?N.focus():e!=P&&!P.value?P.focus():yub()}});
  const chiqish=async t=>{if(band)return;band=1;xato();$('akc').disabled=true;$('akc').textContent='Kuting…';let x=null;try{await AK.chiq(t);return qayta()}catch(e){x=e}finally{band=0;$('akc').disabled=false;$('akc').textContent='Akkauntdan chiqish'}
    const s=x.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':x.message;if(!AK.nom){chiz();return xato(s)}xato('Oxirgi o‘zgarishlar hali saqlanmadi. '+s);tashla(yoqot());$('akx').scrollIntoView({block:'nearest'})};
  $('akc').onclick=()=>chiqish();$('akcm').onclick=()=>chiqish(1);
  B.onclick=()=>AK.och();D.addEventListener('close',()=>{keyin=null});D.addEventListener('click',e=>{if(e.target==D)D.close()});
  // akkaunt boshqa qurilmada ochilsa, bu yerdagi o'yin to'xtaydi: aks holda ikkisi bir-birining pulini o'chirib yuborardi
  AK.almashdi=tek=>{const d=$('akz');if(d.open)return;if(tek==2){d.querySelector('h2').textContent='Akkaunt to‘xtatib qo‘yilgan';d.querySelector('p').textContent='O‘yin egasi akkauntingizni to‘xtatib qo‘ydi. Pulingiz va mashinalaringiz o‘chmagan, lekin yangi yutuqlar saqlanmaydi. O‘yin egasiga yozing.'}else if(tek){d.querySelector('h2').textContent='Pulingiz tekshirilmoqda';d.querySelector('p').textContent='Pul yoki mashinangizning bir qismi o‘yin egasi tasdiqlaguncha chetga olib qo‘yildi. Tasdiqlansa, o‘zi qaytadi. Hozir o‘yinni qolgani bilan davom ettiring.'}d.addEventListener('cancel',e=>e.preventDefault());$('akzb').onclick=qayta;d.showModal()};
  AK.chiqarildi=()=>{AK.ui();toast('Akkauntga qayta kiring: bosh menyudagi «Akkaunt» tugmasi')};
  // Kanalga obuna oynasi: yopilmaydi, faqat obuna bo'lib yoki akkauntdan chiqib o'tiladi
  const havola=(a,k)=>{a.href='https://t.me/'+(/^@\w{4,40}$/.test(k)?k.slice(1):'namanganliklar_uz');a.hidden=false};
  AK.obunasiz=k=>{const d=$('obd'),x=$('obx'),t=$('obt'),c=$('obc');if(d.open)return;let b=0,ket=0;const ayt=s=>{x.hidden=!s;x.textContent=s||''};pauza?.();$('obk').textContent=k;havola($('oba'),k);ayt();
    t.onclick=async()=>{if(b)return;b=1;t.disabled=true;t.textContent='Tekshirilmoqda…';ayt();try{const j=await AK.obunaTek();if(j.ochiq)return qayta();ayt(j.xato?'Telegram hozir javob bermayapti. Bir daqiqadan keyin yana bosing.':'Obuna hali ko‘rinmadi. Akkaunt ochgan Telegram’ingizdan kanalga obuna bo‘ling va yana bosing.')}catch(e){if(e.kod==401)return qayta();ayt(e.message)}finally{b=0;t.disabled=false;t.textContent='Obuna bo‘ldim'}};
    c.onclick=async()=>{if(b)return;if(AK.qoldimi()&&!ket){ket=1;return ayt('Oxirgi o‘zgarishlar hali saqlanmagan. '+yoqot()+' Baribir chiqish uchun yana bir marta bosing.')}b=1;try{await AK.chiq(1);qayta()}catch(e){ayt(e.message)}finally{b=0}};
    d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.showModal());d.showModal()};
  {const s=ol(KY);if(s){qoy(KY,null);if(AK.nom)setTimeout(()=>toast(Array.isArray(s)?ochT(s[0]>1?s[0]:0,String(s[1])):ochT(s>1?s:0)),1200)}}
  // akkauntsiz o'ynalayotganda eslatma: har ochilishda bir marta, o'yin boshidagi xabarlar tugagach
  let aytildi=0;AK.eslat=()=>{if(aytildi||AK.yoq||AK.nom)return;aytildi=1;setTimeout(()=>{if(!AK.nom)toast('Akkauntsiz o‘ynayapsiz: yig‘gan pul va mashinalaringiz keyin akkauntga o‘tmaydi')},9000)};
  AK.ui();if(ob)AK.obunasiz(ob);else if(muz)AK.almashdi()}
