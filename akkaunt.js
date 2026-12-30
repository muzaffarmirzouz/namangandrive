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
let A=URL_?ol(KA):null,yub='',tm=0,ketdi=null,muz=0;if(!A?.token)A=null; // A: {token, nom, yangi: yuborilmagan o'zgarish bor, n: yuborish tartib raqami}
const tartib=()=>{A.n=(A.n||0)+1;qoy(KA,A);return A.n};
export const AK={yoq:!URL_,get nom(){return A?.nom||''},ui(){},almashdi(){},chiqarildi(){}};
export const store={get:()=>ol(K)||{},set(v){if(muz)return;qoy(K,v);if(A){if(!A.yangi){A.yangi=1;qoy(KA,A)}tm||=setTimeout(yubor,30000)}}};
class Xato extends Error{constructor(s,kod){super(s);this.kod=kod}}
async function sora(y,m,o={}){let r,j;const c=new AbortController,v=setTimeout(()=>c.abort(),20000);try{r=await fetch(URL_+y,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({...m,qur:qurN}),signal:c.signal,...(o.keepalive?{keepalive:true}:{})});j=await r.json()}catch{throw new Xato('Server bilan aloqa yo‘q. Internetni tekshirib, qayta urinib ko‘ring.',0)}finally{clearTimeout(v)}if(!r.ok)throw new Xato(j.xato||'Xato bo‘ldi',r.status);return j}
// serverdagi holat shu qurilmaga yoziladi, qurilmaning o'z sozlamalari qoladi
const yozib=s=>{qoy(K,{...ajrat(s,false),...ajrat(ol(K),true),dv:1});yub=JSON.stringify(ajrat(ol(K),false))};
const uz=()=>{A=null;qoy(KA,null);clearTimeout(tm);tm=0;AK.ui()};
function yubor(o={}){clearTimeout(tm);tm=0;if(!A||muz)return Promise.resolve();if(ketdi&&!o.keepalive)return ketdi.then(()=>yubor(o));const s=ajrat(ol(K),false),j=JSON.stringify(s);if(j==yub){A.yangi=0;qoy(KA,A);return Promise.resolve()}
  const a=A,p=sora('/saqla',{token:a.token,save:s,t:tartib()},o).then(()=>{yub=j;if(A==a){a.yangi=JSON.stringify(ajrat(ol(K),false))==j?0:1;qoy(KA,a);if(a.yangi)tm||=setTimeout(yubor,30000)}},e=>{if(A!=a)return;if(e.kod==409){muz=1;AK.almashdi()}else if(e.kod==401){uz();AK.chiqarildi()}else tm||=setTimeout(yubor,60000);if(o.qat)throw e});const k=ketdi=p.catch(()=>{}).then(()=>{if(ketdi==k)ketdi=null});return p}
const tez=()=>{if(A?.yangi)yubor({keepalive:true}).catch(()=>{})};
addEventListener('pagehide',tez);document.addEventListener('visibilitychange',()=>{if(document.hidden)tez()});
// O'yin ochilishida, saqlangan holat o'qilishidan oldin (index.html shu va'dani kutadi): akkauntdagi eng so'nggi holat olinadi. 4 soniyada javob kelmasa kutilmaydi
// Bitta qurilmada ham faqat oxirgi ochilgan oyna saqlaydi: eski oynadagi eskirgan pul yangisini bosib ketmasin
const toxta=()=>{if(muz)return;muz=1;clearTimeout(tm);AK.almashdi()};if(A)qoy(KO,Date.now()+'-'+Math.random());
addEventListener('storage',e=>{if(e.key==KO&&A)toxta();else if(e.key==KA&&(ol(KA)?.token||'')!=(A?.token||''))toxta()});
let kech=0;AK.tayyor=(async()=>{if(!A)return;const a=A,p=sora('/davom',{token:a.token,t:tartib(),...(a.yangi?{save:ajrat(ol(K),false)}:{})}).then(j=>{if(A!=a)return;a.nom=j.nom;if(kech){if(j.almash){muz=1;AK.almashdi()}}else{if(j.save)yozib(j.save);a.yangi=0}qoy(KA,a)},e=>{if(e.kod==401&&A==a){uz();AK.chiqarildi()}});
  await Promise.race([p,new Promise(r=>setTimeout(r,4000))]);kech=1;if(A?.yangi)tm=setTimeout(yubor,30000)})();
// Yangi akkaunt: shu qurilmada yig'ilgan pul va mashinalar unga o'tadi
AK.ochish=async(nom,parol)=>{const s=ajrat(ol(K),false),j=await sora('/ochish',{nom,parol,save:s,t:1});A={token:j.token,nom:j.nom,yangi:1,n:1};qoy(KA,A);yub=JSON.stringify(s);tm||=setTimeout(yubor,5000);AK.ui()};
// Bor akkauntga kirish: qurilmadagi akkauntsiz o'yin chetga olib qo'yiladi va akkauntdan chiqilganda qaytadi. Keyin sahifa qayta ochiladi
AK.kir=async(nom,parol)=>{const j=await sora('/kir',{nom,parol});qoy(KM,ajrat(ol(K),false));if(j.save)yozib(j.save);A={token:j.token,nom:j.nom,yangi:0};qoy(KA,A);muz=1};
AK.chiq=async()=>{if(A?.yangi)await yubor({qat:1});const a=A;sora('/chiq',{token:a.token}).catch(()=>{});const m=ol(KM),q=ajrat(ol(K),true);uz();qoy(KM,null);qoy(K,m?.own?{...m,...q}:q);muz=1};
AK.tikla=(kalit,nom)=>sora('/tiklash',{kalit,nom});

/* ---------- Oyna ---------- */
export function akkOyna({$,save,fmt,toast,qayta}){
  const D=$('akd'),N=$('akn'),P=$('akp'),B=$('akb');let kir=0,band=0,keyin=null;const xato=(t,e)=>{const x=$('akx');x.hidden=!t;x.textContent=t||'';e?.focus()};
  AK.ui=()=>{B.hidden=AK.yoq;B.classList.toggle('bor',!!AK.nom);$('akbt').textContent=AK.nom?'Akkaunt: '+AK.nom:'Akkaunt ochish: pulingiz saqlanadi'};
  const chiz=()=>{const b=!!AK.nom;$('akf').hidden=$('aks').hidden=b;$('aki').hidden=$('akc').hidden=!b;$('akt').textContent=b?AK.nom:kir?'Akkauntga kirish':'Akkaunt ochish';for(const e of D.querySelectorAll('[data-k]'))e.setAttribute('aria-pressed',+e.dataset.k==kir);
    $('akh').textContent=b?'Pulingiz va mashinalaringiz akkauntda saqlanadi. Boshqa qurilmada shu nom va parol bilan kiring.':kir?'Akkauntingizdagi pul va mashinalar qaytadi.':`Hozirgi ${fmt(save.money)} so‘m va mashinalaringiz akkauntga o‘tadi. Istalgan qurilmadan kirsangiz, qaytadi.`;
    $('aku').hidden=b;$('aku').textContent=kir?'Parolni unutgan bo‘lsangiz, o‘yin egasiga yozing.':'Nom va parolni yozib qo‘ying. Boshqa joyda ishlatadigan parolingizni qo‘ymang.';P.autocomplete=kir?'current-password':'new-password';$('ako').textContent=b?'Yopish':kir?'Kirish':'Akkaunt ochish';$('ako').classList.toggle('sar',!b);$('akk').hidden=b||!keyin};
  AK.och=f=>{keyin=f||null;kir=0;xato();if(!N.value)N.value=save.nick||'';P.value='';chiz();D.showModal()};
  for(const e of D.querySelectorAll('[data-k]'))e.onclick=()=>{kir=+e.dataset.k;xato();chiz()};
  const davom=()=>{const f=keyin;keyin=null;D.close();f?.()};
  const yub=async()=>{if(AK.nom)return D.close();if(band)return;const n=N.value.trim(),p=P.value;if(n.replace(/[^\p{L}\p{N}]/gu,'').length<3)return xato('Nom kamida 3 ta harf yoki raqam bo‘lsin.',N);if(p.length<6)return xato('Parol kamida 6 ta belgi bo‘lsin.',P);
    band=1;$('ako').disabled=true;$('ako').textContent='Kuting…';xato();try{if(kir){await AK.kir(n,p);return qayta()}await AK.ochish(n,p);toast('Akkaunt ochildi. Pulingiz endi saqlanadi.');davom()}catch(e){xato(e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message)}finally{band=0;$('ako').disabled=false;chiz()}};
  $('akf').addEventListener('submit',e=>{e.preventDefault();yub()});$('ako').onclick=yub;$('akk').onclick=davom;$('aky').onclick=()=>{const k=P.type=='password';P.type=k?'text':'password';$('aky').textContent=k?'Yashirish':'Ko‘rsatish'};
  for(const e of[N,P])e.addEventListener('keydown',v=>{v.stopPropagation();if(v.key=='Enter'){v.preventDefault();e==N&&!P.value?P.focus():yub()}});
  $('akc').onclick=async()=>{if(band)return;band=1;xato();try{await AK.chiq();qayta()}catch{xato('Oxirgi o‘zgarishlar hali saqlanmadi. Internetni tekshirib, qayta urinib ko‘ring.')}finally{band=0}};
  B.onclick=()=>AK.och();D.addEventListener('close',()=>{keyin=null});D.addEventListener('click',e=>{if(e.target==D)D.close()});
  // akkaunt boshqa qurilmada ochilsa, bu yerdagi o'yin to'xtaydi: aks holda ikkisi bir-birining pulini o'chirib yuborardi
  AK.almashdi=()=>{const d=$('akz');if(d.open)return;d.addEventListener('cancel',e=>e.preventDefault());$('akzb').onclick=qayta;d.showModal()};
  AK.chiqarildi=()=>{AK.ui();toast('Akkauntga qayta kiring: bosh menyudagi «Akkaunt» tugmasi')};
  AK.ui();if(muz)AK.almashdi()}
