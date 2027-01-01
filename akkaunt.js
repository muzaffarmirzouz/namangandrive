// O'yinchi akkaunti: pul, mashinalar va yutuqlar serverda saqlanadi, istalgan qurilmadan kirganda qaytadi.
// Akkauntsiz ham o'yin shu qurilmada saqlanadi. Server javob bermasa, o'yin qurilmadagi nusxa bilan davom etadi va keyin yuboriladi.
import {AKKAUNT} from './sozlama.js';
const Q=new URLSearchParams(location.search),LOK=location.hostname=='localhost',URL_=(LOK&&Q.get('akk'))||(LOK||location.hash.includes('test')?'':AKKAUNT);
const K='namangandrive',KA='nd_akk',KM='nd_mehmon',KQ='nd_qurilma',KO='nd_oyna';
// bular har qurilmaning o'ziniki: tasvir sifati, vaqt, sezgirlik. Akkauntga yozilmaydi
const QUR=['q','mq','dq','os','dr','yn','sr','ms','ml','time','vaqt','fasl','yomgir','rad','place','apul','dv'];
const ol=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},qoy=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ajrat=(o,oz)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>QUR.includes(k)==oz));
let qurN=ol(KQ);if(typeof qurN!='string'){qurN=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');qoy(KQ,qurN)}
let A=URL_?ol(KA):null,yub='',tm=0,ketdi=null,muz=0;if(!A?.token)A=null; // A: {token, nom, yangi: yuborilmagan o'zgarish bor, n: yuborish tartib raqami, j: personaji (1 erkak, 2 ayol), jq: necha marta almashtira oladi}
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
async function sora(y,m,o={}){let r,j;const c=new AbortController,v=setTimeout(()=>c.abort(),20000);try{r=await fetch(URL_+y,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({...m,qur:qurN}),signal:c.signal,...(o.keepalive?{keepalive:true}:{})});j=await r.json()}catch{throw new Xato('Server bilan aloqa yo‘q. Internetni tekshirib, qayta urinib ko‘ring.',0)}finally{clearTimeout(v)}if(!r.ok){if(j.obuna&&m.token&&A?.token==m.token&&!muz&&y!='/saqla'&&y!='/davom')oxirgi(j.obuna);throw new Xato(j.xato||'Xato bo‘ldi',r.status,j)}if(j.ch)chip(j.ch);return j}
// serverdagi holat shu qurilmaga yoziladi, qurilmaning o'z sozlamalari qoladi
const yozib=s=>{qoy(K,{...ajrat(s,false),...ajrat(ol(K),true),dv:1});yub=JSON.stringify(ajrat(ol(K),false))};
const uz=()=>{A=null;qoy(KA,null);clearTimeout(tm);tm=0;AK.ui()};
function yubor(o={}){clearTimeout(tm);tm=0;if(!A||muz)return Promise.resolve();if(ketdi&&!o.keepalive)return ketdi.then(()=>yubor(o));const s=ajrat(ol(K),false),j=JSON.stringify(s);if(j==yub){A.yangi=0;qoy(KA,A);return Promise.resolve()}
  const a=A,p=sora('/saqla',{token:a.token,save:s,t:tartib()},o).then(()=>{yub=j;if(A==a){a.yangi=JSON.stringify(ajrat(ol(K),false))==j?0:1;qoy(KA,a);if(a.yangi)tm||=setTimeout(yubor,30000)}},e=>{if(A!=a)return;if(e.j?.obuna){if(e.j.saqlandi)yub=j;toxtat(e.j.obuna)}else if(e.kod==409){muz=1;AK.almashdi(e.j?.muz?2:e.j?.tekshir)}else if(e.kod==401){uz();AK.chiqarildi()}else tm||=setTimeout(yubor,60000);if(o.qat)throw e});const k=ketdi=p.catch(()=>{}).then(()=>{if(ketdi==k)ketdi=null});return p}
// obuna yo'qligi boshqa so'rovdan bilindi: to'xtashdan oldin oxirgi o'zgarishlar yuboriladi
const oxirgi=k=>{yubor().then(()=>toxtat(k),()=>toxtat(k))};
const tez=()=>{if(A?.yangi)yubor({keepalive:true}).catch(()=>{})};
addEventListener('pagehide',tez);document.addEventListener('visibilitychange',()=>{if(document.hidden)tez()});
// O'yin ochilishida, saqlangan holat o'qilishidan oldin (index.html shu va'dani kutadi): akkauntdagi eng so'nggi holat olinadi. 4 soniyada javob kelmasa kutilmaydi
// Bitta qurilmada ham faqat oxirgi ochilgan oyna saqlaydi: eski oynadagi eskirgan pul yangisini bosib ketmasin
const toxta=()=>{if(muz)return;muz=1;clearTimeout(tm);AK.almashdi()};if(A)qoy(KO,Date.now()+'-'+Math.random());
addEventListener('storage',e=>{if(e.key==KO&&A)toxta();else if(e.key==KA&&(ol(KA)?.token||'')!=(A?.token||''))toxta()});
let kech=0;AK.tayyor=(async()=>{if(!A)return;const a=A,p=sora('/davom',{token:a.token,t:tartib(),...(a.yangi?{save:ajrat(ol(K),false)}:{})}).then(j=>{if(A!=a)return;a.nom=j.nom;jn(a,j);if(kech){if(j.almash){muz=1;AK.almashdi()}}else{if(j.save)yozib(j.save);a.yangi=0}qoy(KA,a)},e=>{if(A!=a)return;if(e.j?.obuna){if(e.j.saqlandi||!a.yangi)yub=JSON.stringify(ajrat(ol(K),false));toxtat(e.j.obuna)}else if(e.kod==401){uz();AK.chiqarildi()}});
  await Promise.race([p,new Promise(r=>setTimeout(r,4000))]);kech=1;if(A?.yangi)tm=setTimeout(yubor,30000)})();
// Yangi akkaunt: shu qurilmada yig'ilgan pul va mashinalar unga o'tadi
AK.ochish=async(nom,parol,kod,jins)=>{const s=ajrat(ol(K),false),j=await sora('/ochish',{nom,parol,kod,save:s,t:1,...(jins?{jins}:{})});A={token:j.token,nom:j.nom,yangi:1,n:1};qoy(KA,A);jn(A,j);yub=JSON.stringify(s);tm||=setTimeout(yubor,5000);AK.ui();return j.sovga||0};
// Bor akkauntga kirish: qurilmadagi akkauntsiz o'yin chetga olib qo'yiladi va akkauntdan chiqilganda qaytadi. Keyin sahifa qayta ochiladi
AK.kir=async(nom,parol)=>{const j=await sora('/kir',{nom,parol});qoy(KM,ajrat(ol(K),false));if(j.save)yozib(j.save);A={token:j.token,nom:j.nom,yangi:0};qoy(KA,A);jn(A,j);muz=1};
// Personajni almashtirish: necha marta qolganini server hisoblaydi
AK.jinsAlmash=async g=>{const a=A;try{jn(a,await sora('/jins',{token:a.token,jins:g}))}catch(e){jn(a,e.j);throw e}};
AK.chiq=async()=>{if(A?.yangi)await yubor({qat:1});const a=A;sora('/chiq',{token:a.token}).catch(()=>{});const m=ol(KM),q=ajrat(ol(K),true);uz();qoy(KM,null);qoy(K,m?.own?{...m,...q}:q);muz=1};
// boshqa modullar (tolov.js) uchun: akkaunt kaliti bilan so'rov
AK.sora=(y,m)=>sora(y,{...m,...(A?{token:A.token}:{})});Object.defineProperty(AK,'muz',{get:()=>!!muz});
// «Obuna bo'ldim»: akkaunt ochildimi. Oxirgi o'zgarishlar shu qurilmada qolgan bo'lsa, sahifa qayta ochilganda yuboriladi
AK.obunaTek=()=>sora('/obuna',{token:A?.token||''});AK.qoldimi=()=>!!A?.yangi;
AK.tikla=(kalit,nom)=>sora('/tiklash',{kalit,nom});
AK.ega=kalit=>sora('/ega',{kalit});
// bot ishlayaptimi: ishlasa, yangi akkauntga botdan olingan kod kerak
AK.holat=async()=>{const r=await fetch(URL_+'/');return r.json()};

/* ---------- Oyna ---------- */
export function akkOyna({$,save,fmt,toast,qayta,pul,pauza,JN}){
  const D=$('akd'),N=$('akn'),P=$('akp'),B=$('akb');const O=$('akq');let kir=0,band=0,keyin=null,bot='',sov=0;const xato=(t,e)=>{const x=$('akx');x.hidden=!t;x.textContent=t||'';$('akw').hidden=$('akol').hidden=true;e?.focus()},taklif=L=>{const w=$('akw');w.replaceChildren(...L.map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{N.value=n;xato();P.value&&(kir||!bot||O.value)?yub():(P.value?O:P).focus()};return b}));w.hidden=!L.length};
  AK.ui=()=>{B.hidden=AK.yoq;B.classList.toggle('bor',!!AK.nom);$('akbt').textContent=AK.nom?'Akkaunt: '+AK.nom:'Akkaunt ochish: pulingiz saqlanadi'};
  const chiz=()=>{const b=!!AK.nom;$('akf').hidden=$('aks').hidden=b;$('aki').hidden=$('akc').hidden=!b;$('akt').textContent=b?AK.nom:kir?'Akkauntga kirish':'Akkaunt ochish';for(const e of D.querySelectorAll('[data-k]'))e.setAttribute('aria-pressed',+e.dataset.k==kir);
    $('akh').textContent=b?'Pulingiz va mashinalaringiz akkauntda saqlanadi. Boshqa qurilmada shu nom va parol bilan kiring.':kir?'Akkauntingizdagi pul va mashinalar qaytadi.':`Hozirgi ${fmt(save.money)} so‘m va mashinalaringiz akkauntga o‘tadi. Istalgan qurilmadan kirsangiz, qaytadi.`;
    $('aku').hidden=b;$('aku').textContent=kir?bot?`Parolni unutsangiz, @${bot} da yangilaysiz. Akkauntni botsiz ochgan bo‘lsangiz, o‘yin egasiga yozing.`:'Parolni unutgan bo‘lsangiz, o‘yin egasiga yozing.':'Nom va parolni yozib qo‘ying. Boshqa joyda ishlatadigan parolingizni qo‘ymang.';P.autocomplete=kir?'current-password':'new-password';$('ako').textContent=b?'Yopish':kir?'Kirish':'Akkaunt ochish';$('ako').classList.toggle('sar',!b);$('akk').hidden=b||!keyin;$('akqb').hidden=b||kir||!bot;$('akqs').textContent=sov?`Botdan kod oling. Yangi akkauntga ${fmt(sov)} so‘m sovg‘a beriladi.`:'Botdan kod oling.';$('akql').href=`https://t.me/${bot}?start=kod`;JN.qoy($('jnj2'),b?'akk':kir?'':'yangi',()=>xato())};
  AK.och=f=>{keyin=f||null;kir=0;xato();if(!N.value)N.value=save.nick||'';P.value='';O.value='';chiz();D.showModal();if(!AK.nom)AK.holat().then(j=>{bot=j.bot||'';sov=j.sovga||0;chiz()}).catch(()=>{})};
  for(const e of D.querySelectorAll('[data-k]'))e.onclick=()=>{kir=+e.dataset.k;xato();chiz()};
  const davom=()=>{const f=keyin;keyin=null;D.close();f?.()};
  const yub=async()=>{if(AK.nom)return D.close();if(band)return;const n=N.value.trim(),p=P.value;if(n.replace(/[^\p{L}\p{N}]/gu,'').length<3)return xato('Nom kamida 3 ta harf yoki raqam bo‘lsin.',N);if(p.length<6)return xato('Parol kamida 6 ta belgi bo‘lsin.',P);
    const k=O.value.replace(/\D/g,'');if(!kir&&bot&&k.length!=6)return xato('Telegram bot bergan 6 xonali kodni kiriting.',O);
    if(!kir&&JN.kerak())return xato('Personajingizni tanlang: erkak yoki ayol.');
    band=1;$('ako').disabled=true;$('ako').textContent='Kuting…';xato();try{if(kir){await AK.kir(n,p);return qayta()}const s=await AK.ochish(n,p,k,JN.tanlov());if(s)pul(s);toast(s?`Akkaunt ochildi. Sizga ${fmt(s)} so‘m sovg‘a berildi.`:'Akkaunt ochildi. Pulingiz endi saqlanadi.');davom()}catch(e){if(e.j?.bot){bot=e.j.bot;chiz()}xato(e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message);if(e.j?.obuna)havola($('akol'),e.j.obuna);if(e.j?.taklif)taklif(e.j.taklif)}finally{band=0;$('ako').disabled=false;chiz()}};
  $('akf').addEventListener('submit',e=>{e.preventDefault();yub()});$('ako').onclick=yub;$('akk').onclick=davom;$('aky').onclick=()=>{const k=P.type=='password';P.type=k?'text':'password';$('aky').textContent=k?'Yashirish':'Ko‘rsatish'};
  for(const e of[N,P,O])e.addEventListener('keydown',v=>{v.stopPropagation();if(v.key=='Enter'){v.preventDefault();e==O&&!N.value?N.focus():e!=P&&!P.value?P.focus():yub()}});
  $('akc').onclick=async()=>{if(band)return;band=1;xato();try{await AK.chiq();qayta()}catch{xato('Oxirgi o‘zgarishlar hali saqlanmadi. Internetni tekshirib, qayta urinib ko‘ring.')}finally{band=0}};
  B.onclick=()=>AK.och();D.addEventListener('close',()=>{keyin=null});D.addEventListener('click',e=>{if(e.target==D)D.close()});
  // akkaunt boshqa qurilmada ochilsa, bu yerdagi o'yin to'xtaydi: aks holda ikkisi bir-birining pulini o'chirib yuborardi
  AK.almashdi=tek=>{const d=$('akz');if(d.open)return;if(tek==2){d.querySelector('h2').textContent='Akkaunt to‘xtatib qo‘yilgan';d.querySelector('p').textContent='O‘yin egasi akkauntingizni to‘xtatib qo‘ydi. Pulingiz va mashinalaringiz o‘chmagan, lekin yangi yutuqlar saqlanmaydi. O‘yin egasiga yozing.'}else if(tek){d.querySelector('h2').textContent='Pulingiz tekshirilmoqda';d.querySelector('p').textContent='Pul yoki mashinangizning bir qismi o‘yin egasi tasdiqlaguncha chetga olib qo‘yildi. Tasdiqlansa, o‘zi qaytadi. Hozir o‘yinni qolgani bilan davom ettiring.'}d.addEventListener('cancel',e=>e.preventDefault());$('akzb').onclick=qayta;d.showModal()};
  AK.chiqarildi=()=>{AK.ui();toast('Akkauntga qayta kiring: bosh menyudagi «Akkaunt» tugmasi')};
  // Kanalga obuna oynasi: yopilmaydi, faqat obuna bo'lib yoki akkauntdan chiqib o'tiladi
  const havola=(a,k)=>{a.href='https://t.me/'+(/^@\w{4,40}$/.test(k)?k.slice(1):'namanganliklar_uz');a.hidden=false};
  AK.obunasiz=k=>{const d=$('obd'),x=$('obx'),t=$('obt'),c=$('obc');if(d.open)return;let b=0,ket=0;const ayt=s=>{x.hidden=!s;x.textContent=s||''};pauza?.();$('obk').textContent=k;havola($('oba'),k);ayt();
    t.onclick=async()=>{if(b)return;b=1;t.disabled=true;t.textContent='Tekshirilmoqda…';ayt();try{const j=await AK.obunaTek();if(j.ochiq)return qayta();ayt(j.xato?'Telegram hozir javob bermayapti. Bir daqiqadan keyin yana bosing.':'Obuna hali ko‘rinmadi. Akkaunt ochgan Telegram’ingizdan kanalga obuna bo‘ling va yana bosing.')}catch(e){if(e.kod==401)return qayta();ayt(e.message)}finally{b=0;t.disabled=false;t.textContent='Obuna bo‘ldim'}};
    c.onclick=async()=>{if(b)return;if(AK.qoldimi()&&!ket){ket=1;return ayt('Oxirgi yutuqlaringiz hali saqlanmagan, chiqsangiz, ular yo‘qoladi. Baribir chiqish uchun yana bir marta bosing.')}b=1;try{await AK.chiq();qayta()}catch(e){ayt(e.message)}finally{b=0}};
    d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.showModal());d.showModal()};
  AK.ui();if(ob)AK.obunasiz(ob);else if(muz)AK.almashdi()}
