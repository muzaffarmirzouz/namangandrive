// O'yinchi akkaunti: pul, mashinalar va yutuqlar serverda saqlanadi, istalgan qurilmadan kirganda qaytadi.
// Akkauntsiz ham o'yin shu qurilmada saqlanadi. Server javob bermasa, o'yin qurilmadagi nusxa bilan davom etadi va keyin yuboriladi.
import {AKKAUNT} from './sozlama.js';
const Q=new URLSearchParams(location.search),LOK=location.hostname=='localhost',URL_=(LOK&&Q.get('akk'))||(LOK||location.hash.includes('test')?'':AKKAUNT);
const K='namangandrive',KA='nd_akk',KM='nd_mehmon',KQ='nd_qurilma',KO='nd_oyna',KY='nd_ochildi',KR='nd_promo',KU='nd_ulash',KB='nd_bogk',KP='nd_promosiz'; // KB: bog'lash oynasida «Hozir emas» yoki «Bu men» bosilgan.
// KP: akkaunt xato promokodsiz ochildi, ochilgani aytilganda kodni keyin yozsa bo'lishi ham aytiladi.
// KY: akkaunt hozir ochildi, sahifa qayta ochilgach aytiladi: sovg'a puli yoki [sovg'a puli, taklif qilgan do'sti]. KR: do'sti yuborgan havoladagi promokod. KU: boshlangan ro'yxatdan o'tish (pastda)
// bular har qurilmaning o'ziniki: tasvir sifati, vaqt, sezgirlik. Akkauntga yozilmaydi
const BEPUL=[15,13,3,6]; // game.js dagi FREE
const QUR=['q','mq','dq','os','dr','yn','sr','ms','ml','time','vaqt','fasl','yomgir','rad','place','apul','dv'];
const ol=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},qoy=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ajrat=(o,oz)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>QUR.includes(k)==oz));
let qurN=ol(KQ);if(typeof qurN!='string'){qurN=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');qoy(KQ,qurN)}
let A=URL_?ol(KA):null,yub='',tm=0,ketdi=null,muz=0;if(!A?.token)A=null; // A: {token, nom, yangi: yuborilmagan o'zgarish bor, n: yuborish tartib raqami, j: personaji (1 erkak, 2 ayol), jq: necha marta almashtira oladi}
{const p=(Q.get('promo')||'').trim().slice(0,30);if(p&&URL_&&!A)qoy(KR,p)}
// Ro'yxatdan o'tish yarmida Telegram'ga o'tilganda sahifa qayta yuklanib ketishi mumkin (Instagram ichidagi brauzerda ko'p bo'ladi): boshlangani shu yerda turadi va qaytganda davom etadi.
// {n: shu sahifaning belgisi, bot uni Telegram'ga bog'laydi, b: belgi bilan botga o'tilgan, t: oxirgi harakat, kod: botdan kelgan kod, nom, promo}. Parol hech qachon yozilmaydi. Yarim soatdan keyin eskiradi
const ULV=18e5,ulOl=()=>{const u=ol(KU);return u&&typeof u.n=='string'&&Date.now()-u.t<ULV?u:null},ulYoz=o=>{const u={...(ulOl()||{n:btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/[+]/g,'-').replace(/[/]/g,'_').replace(/=/g,'')}),...o,t:Date.now()};qoy(KU,u);return u};
// Bot yuborgan «O'yinni ochish» tugmasi: kod manzilning # qismida keladi, darrov olib tashlanadi
const havKod=()=>{const m=/^#kod=(\d{6})$/.exec(location.hash);if(!m)return'';try{history.replaceState(null,'',location.pathname+location.search)}catch{}if(!URL_||A)return'';ulYoz({kod:m[1],b:1});return m[1]};havKod();
// Telegram mini ilovasi: o'yinchini Telegram tanitadi, kod va parol so'ralmaydi. Ma'lumotning imzosini server tekshiradi (/tg), bu yerdagi raqam faqat telefonda Telegram akkaunti almashganini bilish uchun.
// AK.tg.h: 'yangi' bu Telegram'da akkaunt yo'q, 'chiqqan' o'yinchi akkauntdan o'zi chiqqan (shu ochilishda qayta kiritilmaydi), 'obuna' kanaldan chiqqan, 'yopiq' o'yin Telegram ichida yopib qo'yilgan, 'xato'
const TG=URL_&&window.TGM||null,KT='nd_tgchiq';let tgU=0,tgX='',tgI='';if(TG)try{const p=new URLSearchParams(TG.d),u=JSON.parse(p.get('user'));tgX=p.get('hash')||'';tgU=u.id||0;tgI=String(u.first_name||(u.username?'@'+u.username:'')).slice(0,40)}catch{}
const tartib=()=>{A.n=(A.n||0)+1;qoy(KA,A);return A.n};
export const AK={yoq:!URL_,get nom(){return A?.nom||''},ui(){},almashdi(){},chiqarildi(){},obunasiz(){},jinsKeldi(){},tg:TG?{h:'',x:'',nom:'',kanal:''}:null,get jins(){return A?.j||0},get jinsq(){return A?.jq|0}};
// Personaj serverdan keladi. Eski server uni bilmasa, tanlash ko'rinmaydi
const jn=(a,j)=>{if(j?.jins!==1&&j?.jins!==2)return;const y=a.j!==j.jins;a.j=j.jins;a.jq=j.jinsq|0;if(A==a){qoy(KA,a);if(y)AK.jinsKeldi()}};
// Kanaldan chiqqan odamning akkaunti server tomonida to'xtaydi: bu yerda o'yin ham to'xtab, obuna oynasi ochiladi. ob: kanal nomi
let ob='';const toxtat=k=>{if(muz)return;ob=typeof k=='string'&&/^@\w{4,40}$/.test(k)?k:'@namanganliklar_uz';muz=1;clearTimeout(tm);tm=0;if(A){A.yangi=JSON.stringify(ajrat(ol(K),false))==yub?0:1;qoy(KA,A)}AK.obunasiz(ob)};
// Mashina chiptasi (server imzosi): boshqa o'yinchilar qimmat mashinani shu bilan ko'radi
AK.chipta='';AK.chiptaKeldi=()=>{};const chip=c=>{if(typeof c=='string'&&c!=AK.chipta){AK.chipta=c;AK.chiptaKeldi()}};
// Mashina, kuchaytirish yoki jihoz o'zgarsa, tezroq yuboriladi: boshqalar uni serverdagi holatga qarab ko'radi
let xarid='';export const store={get:()=>ol(K)||{},set(v){if(muz)return;qoy(K,v);if(A){if(!A.yangi){A.yangi=1;qoy(KA,A)}const x=JSON.stringify([v.own,v.up,v.tun,v.uzb]);if(xarid&&x!=xarid){clearTimeout(tm);tm=setTimeout(yubor,1500)}xarid=x;tm||=setTimeout(yubor,30000)}}};
class Xato extends Error{constructor(s,kod,j){super(s);this.kod=kod;this.j=j}}
// Kompyuter dasturi internetsiz ham o'ynaladi. Oxirgi saqlashdan keyin serversiz ishlangani alohida sanab boriladi: {n: jami, m: {manba: [so'm, necha marta]}}. Saqlangach nolga tushadi.
// OFL_ENG: serversiz ko'pi bilan shuncha yig'iladi, keyin internet ulanguncha pul qo'shilmaydi. Shunda halol o'yinchining puli serverdagi tekshiruvga doim to'g'ri keladi
const DAS=!!window.NDK,KF='nd_ofl',OFL_ENG=2500000;let ofl=DAS&&ol(KF)||{n:0,m:{}},aloqa=0;
// saqlandi: q - yuborilgan paytdagi hisob, undan keyin ishlangani qoladi
const oflNus=()=>DAS?JSON.parse(JSON.stringify(ofl)):null,oflNol=q=>{if(!DAS||!ofl.n)return;const m={};let n=0;if(q)for(const[k,[p,c]]of Object.entries(ofl.m)){const o=q.m[k]||[0,0];if(p>o[0]){m[k]=[p-o[0],Math.max(1,c-o[1])];n+=p-o[0]}}ofl={n,m};qoy(KF,n?ofl:null)};
// n so'm ishlandi: shundan qanchasini qo'shsa bo'ladi
AK.ofl=(n,m)=>{if(!DAS||!A||!m||m=='g'||!(n>0))return n;const k=aloqa?n:Math.min(n,Math.max(0,OFL_ENG-ofl.n));if(k){const o=ofl.m[m]||[0,0];ofl.n+=k;ofl.m[m]=[o[0]+k,o[1]+1];qoy(KF,ofl)}return k};
// akkaunt bu orada boshqa qurilmada ochilgan: serverdagi holat asos bo'ladi, internetsiz ishlangani ustiga qo'shiladi
const oflQosh=()=>{if(!DAS||!ofl.n)return 0;const s=ol(K)||{},n=ofl.n;s.money=Math.round((+s.money||0)+n);s.man=s.man&&typeof s.man=='object'&&!Array.isArray(s.man)?s.man:{};for(const[m,[p,c]]of Object.entries(ofl.m)){const o=Array.isArray(s.man[m])?s.man[m]:[0,0];s.man[m]=[o[0]+Math.round(p),o[1]+c]}qoy(K,s);qoy('nd_oflx',n);oflNol();return n};
AK.oflXabar=()=>{if(!DAS)return 0;const n=ol('nd_oflx');if(n)qoy('nd_oflx',null);return n>0?n:0};
if(DAS)addEventListener('online',()=>{if(A?.yangi)setTimeout(yubor,3000)});
// Javob bo'lmasa, sababi aniq aytiladi: qurilma tarmoqdan uzilgan, server javobi buzuq yoki serverga yetib bo'lmadi
async function sora(y,m,o={}){let r,j;const c=new AbortController,v=setTimeout(()=>c.abort(),20000);try{r=await fetch(URL_+y,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({...m,qur:qurN}),signal:c.signal,...(o.keepalive?{keepalive:true}:{})});j=await r.json();aloqa=1}catch{aloqa=0;throw new Xato(navigator.onLine===false?'Telefon yoki kompyuteringiz internetga ulanmagan.':r&&!r.ok?'Server hozir javob bermayapti, birozdan keyin qayta urinib ko‘ring.':'Serverga ulanib bo‘lmadi. Internetni tekshiring yoki bir daqiqadan keyin qayta urinib ko‘ring.',0)}finally{clearTimeout(v)}if(!r.ok){if(j.obuna&&m.token&&A?.token==m.token&&!muz&&y!='/saqla'&&y!='/davom')oxirgi(j.obuna);throw new Xato(j.xato||'Xato bo‘ldi',r.status,j)}if(j.ch)chip(j.ch);return j}
// serverdagi holat shu qurilmaga yoziladi, qurilmaning o'z sozlamalari qoladi
const yozib=s=>{qoy(K,{...ajrat(s,false),...ajrat(ol(K),true),dv:1});yub=JSON.stringify(ajrat(ol(K),false))};
const uz=()=>{A=null;qoy(KA,null);clearTimeout(tm);tm=0;AK.ui()};
function yubor(o={}){clearTimeout(tm);tm=0;if(!A||muz)return Promise.resolve();if(ketdi&&!o.keepalive)return ketdi.then(()=>yubor(o));const s=ajrat(ol(K),false),j=JSON.stringify(s);if(j==yub){A.yangi=0;qoy(KA,A);return Promise.resolve()}
  const a=A,on=oflNus(),p=sora('/saqla',{token:a.token,save:s,mv:1,t:tartib()},o).then(()=>{yub=j;oflNol(on);if(A==a){a.yangi=JSON.stringify(ajrat(ol(K),false))==j?0:1;qoy(KA,a);if(a.yangi)tm||=setTimeout(yubor,30000)}},e=>{if(A!=a)return;if(e.j?.obuna){if(e.j.saqlandi)yub=j;toxtat(e.j.obuna)}else if(e.kod==409){muz=1;AK.almashdi(e.j?.muz?2:e.j?.tekshir)}else if(e.kod==401){uz();AK.chiqarildi()}else tm||=setTimeout(yubor,60000);if(o.qat)throw e});const k=ketdi=p.catch(()=>{}).then(()=>{if(ketdi==k)ketdi=null});return p}
// obuna yo'qligi boshqa so'rovdan bilindi: to'xtashdan oldin oxirgi o'zgarishlar yuboriladi
const oxirgi=k=>{yubor().then(()=>toxtat(k),()=>toxtat(k))};
const tez=()=>{if(A?.yangi)yubor({keepalive:true}).catch(()=>{})};
AK.saqla=()=>yubor().catch(()=>{});addEventListener('pagehide',tez);document.addEventListener('visibilitychange',()=>{if(document.hidden)tez()});
// O'yin ochilishida, saqlangan holat o'qilishidan oldin (index.html shu va'dani kutadi): akkauntdagi eng so'nggi holat olinadi. 4 soniyada javob kelmasa kutilmaydi
// Bitta qurilmada ham faqat oxirgi ochilgan oyna saqlaydi: eski oynadagi eskirgan pul yangisini bosib ketmasin
const toxta=()=>{if(muz)return;muz=1;clearTimeout(tm);AK.almashdi()};if(A)qoy(KO,Date.now()+'-'+Math.random());
addEventListener('storage',e=>{if(e.key==KO&&A)toxta();else if(e.key==KA&&(ol(KA)?.token||'')!=(A?.token||''))toxta()});
let kech=0,ko=false;
// akkauntsiz holatga qaytish: akkauntga kirishdan oldingi o'yin va qurilmaning o'z sozlamalari qoladi
const bosh=()=>{const m=ol(KM),q=ajrat(ol(K),true);uz();qoy(KM,null);qoy(K,m?.own?{...m,...q}:q)};
// Egasi o'yinni Telegram ichida yopib qo'ygan: sabab va saytga havola. Yopilmaydi
const yopiqE=t=>{if(document.getElementById('ypd'))return;muz=1;clearTimeout(tm);const d=document.createElement('dialog'),h=document.createElement('h2'),p=document.createElement('p'),a=document.createElement('a');d.id='ypd';d.className='oyn';h.textContent='O‘yin saytda ochiladi';p.textContent=t;a.className='yop sar';a.textContent='Saytda ochish';a.href='https://namangandrive.uz';a.target='_blank';a.rel='noopener';d.append(h,p,a);
  d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.showModal());document.body.append(d);d.showModal()};
const tgKir=async()=>{const g=AK.tg;try{const j=await sora('/tg',{ilova:TG.d});g.x='';if(j.yangi){g.h='yangi';return 0}
    g.h='';qoy(KT,null);qoy(KM,ajrat(ol(K),false));if(j.save)yozib(j.save);A={token:j.token,nom:j.nom,yangi:0,tg:tgU,ul:2};qoy(KA,A);jn(A,j);qoy(KO,Date.now()+'-'+Math.random());return 1}
  catch(e){g.h=e.j?.yopiq?'yopiq':e.j?.obuna?'obuna':'xato';g.x=e.message;g.kanal=e.j?.obuna||'';return 0}};
AK.tayyor=(async()=>{
  if(TG){const c=ol(KT);if(A?.tg&&A.tg!==tgU){if(A.yangi)try{await sora('/davom',{token:A.token,mv:1,t:tartib(),save:ajrat(ol(K),false)})}catch{}bosh()} // telefonda boshqa Telegram akkaunti tanlangan
    if(!A){if(c&&c.x==tgX){AK.tg.h='chiqqan';AK.tg.nom=c.nom}else{const v=await tgKir();if(AK.tg.h=='yopiq'){yopiqE(AK.tg.x);await new Promise(()=>{})}if(v)return}}}
  if(!A)return;const a=A,on=oflNus(),p=sora('/davom',{token:a.token,mv:1,t:tartib(),...(tgU?{tgu:tgU}:{}),...(a.yangi&&!a.alm?{save:ajrat(ol(K),false)}:{})}).then(j=>{if(A!=a)return;if(TG){ko=j.ilova!==undefined;if(j.ilova===0)sora('/ilovam',{ilova:TG.d}).catch(e=>{if(e.j?.yopiq)yopiqE(e.message)})}a.nom=j.nom;jn(a,j);if([0,1,2].includes(j.ul))a.ul=j.ul;AK.bog=j.bog&&typeof j.bog.t=='number'?{t:j.bog.t,ism:String(j.bog.ism||'').slice(0,60)}:null;if(kech){if(j.almash){if(DAS&&a.yangi)a.alm=1;muz=1;AK.almashdi()}else if(a.yangi)oflNol(on)}else{const q=DAS&&a.yangi&&(j.almash||a.alm);if(j.save)yozib(j.save);a.yangi=0;delete a.alm;if(q&&oflQosh())a.yangi=1;else oflNol()}qoy(KA,a)},e=>{if(A!=a)return;if(e.j?.obuna){if(e.j.saqlandi||!a.yangi)yub=JSON.stringify(ajrat(ol(K),false));toxtat(e.j.obuna)}else if(e.kod==401){if(TG){bosh();return tgKir().then(v=>{if(v&&kech){muz=1;AK.almashdi()}})}uz();AK.chiqarildi()}});
  await Promise.race([p,new Promise(r=>setTimeout(r,TG?12000:4000))]);kech=1;if(A?.yangi)tm=setTimeout(yubor,30000)})();
// Yangi akkaunt noldan boshlanadi: akkauntsiz yig'ilgan pul va mashinalar unga o'tmaydi. Ular bo'lsa (j.qayta), chetga olib qo'yiladi (akkauntdan chiqilganda qaytadi),
// serverdagi yangi holat yoziladi va sahifa qayta ochiladi (AK.muz bilan bilinadi). Hali hech narsa yig'ilmagan bo'lsa, o'yin shu joyidan davom etadi
const tgA=()=>TG?{tg:tgU}:{};AK.ochish=async(nom,parol,kod,jins,promo,ul)=>{const s=ajrat(ol(K),false),j=await sora('/ochish',{nom,...(ul===2?{ilova:TG.d}:{parol,kod}),save:s,t:1,...(jins?{jins}:{}),...(promo?{promo}:{}),...(ul===1?{ul:1}:{})});qoy(KR,null);qoy(KU,null);AK.taklifchi=typeof j.taklif=='string'?j.taklif:'';
  if(j.qayta&&j.save){A={token:j.token,nom:j.nom,yangi:0,n:1,...tgA()};muz=1;clearTimeout(tm);tm=0;qoy(KM,s);yozib(j.save);qoy(KA,A);jn(A,j);qoy(KY,AK.taklifchi?[j.sovga||1,AK.taklifchi]:j.sovga||1);try{await sora('/davom',{token:j.token,mv:1,t:tartib()})}catch{}return j.sovga||0}
  A={token:j.token,nom:j.nom,yangi:1,n:1,...tgA()};qoy(KA,A);jn(A,j);yub=JSON.stringify(s);tm||=setTimeout(yubor,5000);AK.ui();return j.sovga||0};
// Bor akkauntga kirish: qurilmadagi akkauntsiz o'yin chetga olib qo'yiladi va akkauntdan chiqilganda qaytadi. Keyin sahifa qayta ochiladi
AK.kir=async(nom,parol)=>{const j=await sora('/kir',{nom,parol});qoy(KM,ajrat(ol(K),false));if(j.save)yozib(j.save);A={token:j.token,nom:j.nom,yangi:0,...tgA()};qoy(KA,A);jn(A,j);muz=1};
// Mini ilovada qayta kirish tugmasi: akkauntdan chiqqan yoki birinchi urinishda ulanib bo'lmagan
AK.tgKir=async()=>{qoy(KT,null);const v=await tgKir();if(v)muz=1;return v};
// Personajni almashtirish: necha marta qolganini server hisoblaydi
AK.jinsAlmash=async g=>{const a=A;try{jn(a,await sora('/jins',{token:a.token,jins:g}))}catch(e){jn(a,e.j);throw e}};
// Akkauntdan chiqish: avval oxirgi o'zgarishlar yuboriladi, yuborib bo'lmasa, sababi xato bo'lib qaytadi. tashla: o'yinchi ularni yo'qotishga rozi bo'ldi
AK.chiq=async tashla=>{if(!tashla&&A?.yangi)await yubor({qat:1});const a=A;if(!a)return;sora('/chiq',{token:a.token}).catch(()=>{});if(TG&&a.ul!==0)qoy(KT,{x:tgX,nom:a.nom});bosh();muz=1};
// Parol bilan ochilgan akkauntni Telegram'ga bog'lash (mini ilovada, o'yinchi rozi bo'lganda) va o'zi qilmagan bog'lanishni bekor qilish. ul: 0 - akkaunt hech qaysi Telegram'ga bog'lanmagan
AK.boglasa=()=>!!TG&&A?.ul===0&&!muz;AK.ul=()=>TG&&A?A.ul:undefined;
// Akkaunt boshqa Telegram'ga bog'langan: shu yerga ko'chirish so'raladi, eski Telegram'da tasdiqlansa ko'chadi. ko: server buni biladi
AK.kochsa=()=>ko&&AK.ul()===1&&!muz;AK.kochir=()=>sora('/kochir',{token:A?.token||'',ilova:TG.d});AK.kochHol=()=>sora('/kochhol',{token:A?.token||''});AK.kochdi=()=>{if(A){A.ul=2;qoy(KA,A)}};
AK.bogla=async()=>{const a=A;await sora('/bogla',{token:a.token,ilova:TG.d});a.ul=2;if(A==a)qoy(KA,a)};AK.bogYoq=async()=>{await sora('/bogyoq',{token:A?.token||''});AK.bog=null;if(A){A.ul=0;qoy(KA,A)}};
// boshqa modullar (tolov.js) uchun: akkaunt kaliti bilan so'rov
AK.sora=(y,m)=>sora(y,{...m,...(A?{token:A.token}:{})});Object.defineProperty(AK,'muz',{get:()=>!!muz});
// «Obuna bo'ldim»: akkaunt ochildimi. Oxirgi o'zgarishlar shu qurilmada qolgan bo'lsa, sahifa qayta ochilganda yuboriladi
AK.obunaTek=()=>sora('/obuna',{token:A?.token||''});AK.qoldimi=()=>!!A?.yangi;
// Serverda aniq saqlangan oxirgi holat (shu ochilishda ma'lum bo'lsa). Chiqishda nima yo'qolishi shunga qarab aytiladi
AK.saqlangan=()=>{try{const s=JSON.parse(yub);return s&&Number.isFinite(s.money)&&Array.isArray(s.own)?s:null}catch{return null}};
// Telegram ulandimi, qo'lda yozilgan kod to'g'rimi, nom bo'shmi
AK.ulandi=n=>sora('/ulandi',{n});AK.kodTek=kod=>sora('/kodtek',{kod});AK.nomTek=nom=>sora('/nom',{nom});
AK.tikla=(kalit,nom)=>sora('/tiklash',{kalit,nom});
AK.ega=kalit=>sora('/ega',{kalit});
// bot ishlayaptimi: ishlasa, yangi akkauntga botdan olingan kod kerak
AK.holat=async()=>{const r=await fetch(URL_+'/');return r.json()};

// Juda oson parol (serverdagi qoida bilan bir xil, server baribir o'zi ham tekshiradi) va o'rniga tayyor parol: ikkita so'z va uch raqam
const harf=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),OSON=new Set('qwerty qwerty1 qwerty12 qwerty123 qwertyuiop asdfgh asdfghjkl zxcvbn zxcvbnm qazwsx qazwsxedc 1q2w3e 1q2w3e4r 1qaz2wsx password password1 parol1 parol12 parol123 parol1234 123qwe 123abc abc123 abcd1234 abcdef namangan namangan1 namangan123 uzbekistan uzbek123 iloveyou admin123 112233 121212 123123 123321 123654 147258 159357 131313 102030 010203 696969 789456 789456123 147258369 11223344 12341234 123123123 654321 7654321 87654321 987654321 0987654321 samsung iphone telegram'.split(' '));
const oson=(p,n)=>{const s=p.toLowerCase(),x=harf(s),k=harf(n);return OSON.has(s)||/^(.)\1*$/.test(s)||/^\d+$/.test(s)&&'012345678901234567890'.includes(s)||!!k&&(x==k||x==k+'1'||x==k+'123')};
const SOZ='olma anor uzum behi nok gilos tarvuz qovun bodom yongoq choy non palov somsa asal shakar qalam kitob daftar gul lola atir daraxt barg daryo kol tog bulut yomgir qor quyosh oy yulduz shamol dala bog kocha koprik bozor mashina gildirak chiroq soat kamalak burgut lochin qaldirgoch kabutar bulbul ot kiyik sher baliq toshbaqa kapalak doira rubob dutor nay choynak piyola gilam dopi belbog'.split(' ');
const yangiParol=()=>{const r=crypto.getRandomValues(new Uint32Array(3));return SOZ[r[0]%SOZ.length]+'-'+SOZ[r[1]%SOZ.length]+'-'+(100+r[2]%900)};

/* ---------- Oyna ---------- */
export function akkOyna({$,save,fmt,toast,qayta,pul,pauza,JN,mashNom}){
  const D=$('akd'),N=$('akn'),P=$('akp'),B=$('akb');const O=$('akq'),R=$('akr');let kir=0,band=0,keyin=null,bot='',sov=0,promo=0;
  // Yangi akkaunt ikki qadam: avval Telegram (holat), keyin nom va parol. holat: 'yuk' server so'ralyapti, '' boshlanmagan, 'kut' botga o'tildi, 'obuna', 'bor' (bu Telegram'da akkaunt bor), 'kod' qo'lda yozish, 'tay' tayyor
  const TGO=!!AK.tg;let ulash=0,holat='yuk',kod='',usul=0,borNom='',yomon='',qolda=0,kanal='';
  const xato=(t,...E)=>{const x=$('akx');tashla();x.hidden=!t;x.textContent=t||'';$('akol').hidden=true;if($('akpb'))$('akpb').hidden=true;for(const i of[N,P,O,R])if(i)E.includes(i)?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid');E[0]?.focus({preventScroll:true});if(t)x.scrollIntoView({block:'nearest'})};
  const tanlov=(w,t,L,f)=>{w.querySelector('p').textContent=t;w.querySelector('.tan').replaceChildren(...L.map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{w.hidden=true;f(n)};return b}));w.hidden=!L.length};
  // Nom bo'shmi: yozib to'xtagach so'raladi, band bo'lsa bo'sh nomlar darrov ko'rinadi. Javob bo'lmasa, jim qoladi: server baribir ochishda tekshiradi
  let nomB='',nomV=0,nomS='';const nomBand=(n,L)=>{nomB=harf(n);tanlov($('akw'),`«${n}» band. Bo‘shlaridan birini tanlang yoki boshqasini yozing:`,L||[],x=>{N.value=x;nomB='';nomS=harf(x);ulYoz({nom:x});xato();if(!P.value)P.focus()})};
  const nomTek=()=>{const n=N.value.trim(),k=harf(n);if(kir||AK.nom||[...k].length<3||k==nomS)return;nomS=k;AK.nomTek(n).then(j=>{if(harf(N.value)!=k||kir)return;if(j.band)nomBand(n,j.taklif);else{nomB='';$('akw').hidden=true}},()=>{if(nomS==k)nomS=''})};
  N.addEventListener('input',()=>{xato();if(harf(N.value)!=nomB){nomB='';$('akw').hidden=true}if(!kir&&!AK.nom)ulYoz({nom:N.value.trim()});clearTimeout(nomV);nomV=setTimeout(nomTek,500)});
  const parolTek=()=>{if(kir||AK.nom||!P.value)return'';const t=P.value.length<6?'Parol qisqa: kamida 6 ta belgi.':oson(P.value,N.value)?'Bu parolni topish juda oson.':'';if(t)tanlov($('akpw'),t+' Tayyor paroldan birini tanlasangiz ham bo‘ladi:',[yangiParol(),yangiParol(),yangiParol()],x=>{P.value=x;P.type='text';$('aky').textContent='Yashirish';xato();toast('Parolni yozib qo‘ying: '+x)});return t};
  P.addEventListener('input',()=>{$('akpw').hidden=true;xato()});P.addEventListener('change',()=>setTimeout(()=>{if(!band&&$('akx').hidden&&D.open)parolTek()},300)); // kutiladi: maydondan to'g'ri tugmaga bosilganda, tugma ostidan surilib ketmasin
  R?.addEventListener('input',()=>xato());
  // Telegram ulandimi: oyna ochiq va ko'rinib turganda bir necha soniyada bir so'raladi, botdan qaytilganda esa darrov
  let kuzV=0,kuzB=0,kuzN=0;const kuzish=()=>D.open&&!kir&&!AK.nom&&ulash&&!kod&&!document.hidden&&!!ulOl()?.b;
  const kuz=async()=>{clearTimeout(kuzV);if(kuzB||!kuzish())return;kuzB=1;try{const j=await AK.ulandi(ulOl().n);if(kuzish()){const h=holat;if(j.kod&&j.kod!=yomon){kod=j.kod;usul=1;holat='tay';ulYoz({kod,ul:1});xato()}else if(j.bor){holat='bor';borNom=j.bor}else if(j.obuna){holat='obuna';kanal=j.obuna}else if(holat!='kod')holat='kut';if(h!=holat&&!(h=='kod'&&holat=='kut'))chiz();if(holat=='tay')nomTek()}}catch(e){if(e.kod==404)ulash=0}finally{kuzB=0}clearTimeout(kuzV);if(kuzish())kuzV=setTimeout(kuz,kuzN++<60?2500:6000)};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)kuz()});for(const h of['pageshow','focus'])addEventListener(h,()=>kuz());
  // Qo'lda yozilgan (yoki bot tugmasidan kelgan) kod nom va paroldan oldin tekshiriladi
  let kodB=0;const kodTek=async k=>{if(kodB)return;kodB=1;xato();$('ako').disabled=true;try{try{await AK.kodTek(k)}catch(e){if(e.kod!=404)throw e}kod=k;usul=0;holat='tay';ulYoz({kod,ul:0});O.value='';nomTek()}catch(e){kod='';holat='kod';ulYoz({kod:''});chiz();xato(e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message,O)}finally{kodB=0;$('ako').disabled=false;if(holat=='tay')chiz()}};
  O.addEventListener('input',()=>{xato();const k=O.value.replace(/\D/g,'');if(k.length==6)kodTek(k)});
  // Saqlanmagan holda chiqilsa nima bo'lishi: hozirgi puli, akkauntda qoladigan pul va qolmaydigan mashinalar
  const yoqot=()=>{const s=AK.saqlangan();if(!s)return'Saqlamasdan chiqsangiz, oxirgi saqlashdan keyin topgan pulingiz va olgan mashinalaringiz yo‘qoladi.';const M=save.own.filter(i=>!s.own.includes(i)).map(i=>mashNom?.(i)||'mashina');
    return`Saqlamasdan chiqsangiz, akkauntda oxirgi saqlangan holat qoladi: ${fmt(s.money)} so‘m (hozir ${fmt(save.money)} so‘m).${M.length?` ${M.join(', ')} ham yo‘qoladi.`:''}`};
  // Saqlab bo'lmaganda chiqadigan ikkinchi tanlov: qayta urinish yoki saqlamasdan chiqish. Yotiq telefonda ham hamma tugma ko'rinishi uchun personaj tanlash bu paytda yashiriladi
  const tashla=t=>{$('akj').hidden=$('akcm').hidden=!t;$('jnj2').hidden=!!t;$('akj').textContent=t||'';$('akc').textContent=t?'Qayta urinib ko‘rish':'Akkauntdan chiqish';$('aki').hidden=!AK.nom||!!t;if($('akg'))$('akg').hidden=!AK.boglasa()&&!AK.bog&&!AK.kochsa()||!!t};
  AK.ui=()=>{B.hidden=AK.yoq;B.classList.toggle('bor',!!AK.nom);$('akbt').textContent=AK.nom?'Akkaunt: '+AK.nom:'Akkaunt ochish: puli doim saqlanadi'};
  // Akkauntsiz yig'ilgani: yangi akkauntga o'tmaydi, oldindan aytiladi
  const yigim=()=>{if(AK.nom)return'';const n=save.own.filter(i=>!BEPUL.includes(i)).length,p=Math.max(0,save.money||0);return n||p>200000||save.rides>0||[save.up,save.tun].some(u=>Object.values(u||{}).some(x=>Object.values(x||{}).some(Boolean)))?`${fmt(p)} so‘m${n?` va ${n} ta mashina`:''}`:''};
  const chiz=()=>{const b=!!AK.nom,h0=!b&&!kir&&holat=='savol',yg=!b&&!kir&&!h0?yigim():'';$('akf').hidden=b;$('aks').hidden=b||h0;$('aki').hidden=$('akc').hidden=!b;if($('akg')){$('akg').hidden=!AK.boglasa()&&!AK.bog&&!AK.kochsa();$('akg').textContent=AK.bog?'Telegram bog‘lanishini ko‘rish':AK.kochsa()?'Shu Telegram’ga ko‘chirish':'Telegram’ga bog‘lash'}$('akt').textContent=b?AK.nom:h0?'Akkauntingiz bormi?':kir?'Akkauntga kirish':'Akkaunt ochish';for(const e of D.querySelectorAll('[data-k]'))e.setAttribute('aria-pressed',+e.dataset.k==kir);
    $('akh').textContent=b?'Pulingiz va mashinalaringiz akkauntda saqlanadi. Boshqa qurilmada shu nom va parol bilan kiring.'+(AK.ul()===2?' Akkaunt shu Telegram’ingizga bog‘langan, bu yerda parol so‘ralmaydi.':AK.ul()===1?' Akkaunt boshqa Telegram’ga bog‘langan: bu yerda parol bilan kirgansiz, parolsiz esa faqat o‘sha Telegram’da ochiladi.':''):h0?'Bitta Telegram’da bitta akkaunt bo‘ladi. Saytda yoki boshqa telefonda akkaunt ochgan bo‘lsangiz, o‘shanga kiring: pulingiz va mashinalaringiz qaytadi.':kir?'Akkauntingizdagi pul va mashinalar qaytadi.':yg?`Diqqat: yangi akkaunt noldan boshlanadi. Akkauntsiz yig‘ganingiz (${yg}) unga o‘tmaydi, shu qurilmada qoladi: akkauntdan chiqsangiz, qaytadi.`:'Akkauntdagi pulingiz va mashinalaringiz saqlanadi, istalgan qurilmadan kirsangiz, qaytadi. Akkauntsiz yig‘ganingiz esa keyin akkauntga o‘tmaydi.';$('akh').classList.toggle('ogoh',!!yg);
    const q=b||kir?0:holat=='tay'||!bot&&holat!='yuk'&&holat!='tg'?2:1; // 1 - Telegram, 2 - nom va parol, 0 - kirish yoki akkauntli
    $('akh').hidden=q==2&&!!bot&&!yg; // ikkinchi qadamda joy nom va parolga
    $('akf').hidden=b||q==1;$('aku').hidden=b||q==1;$('akus').hidden=h0;$('aku').textContent=TGO&&!kir?'Saytda yoki boshqa telefonda o‘ynamoqchi bo‘lsangiz, parolni botdagi «Parolni yangilash» tugmasi beradi.':kir?bot?`Parolni unutsangiz, @${bot} da yangilaysiz. Akkauntni botsiz ochgan bo‘lsangiz, o‘yin egasiga yozing.`:'Parolni unutgan bo‘lsangiz, o‘yin egasiga yozing.':'Nom va parolni yozib qo‘ying. Boshqa joyda ishlatadigan parolingizni qo‘ymang.';P.autocomplete=kir?'current-password':'new-password';
    if(q!=2){$('akw').hidden=$('akpw').hidden=true}if(TGO)P.closest('.akt').hidden=q==2;
    const U=$('akub'),L=$('akul'),h=holat,qol=h=='kod'||!ulash;U.hidden=!q||q==2&&!bot&&!TGO;U.classList.toggle('tay',q==2);U.classList.toggle('kut',q==1&&h=='kut'&&!qol);
    $('akus').textContent=TGO&&q==2?'✅ Telegram sizni tanidi. O‘yindagi nomingizni tanlang, parol kerak emas.':h=='tg'?tgMatn():q==2?'✅ Telegram ulandi. Endi nom va parol o‘ylab toping.':h=='yuk'?'Bir soniya…':h=='bor'?`Bu Telegram bilan «${borNom}» akkaunti ochilgan. Bitta Telegram bilan bitta akkaunt ochiladi.`:h=='obuna'?`Bot sizni ko‘rdi. Endi ${kanal} kanaliga obuna bo‘ling va shu yerga qayting, qolgani o‘zi davom etadi.`:qol?`Telegram’da @${bot} ni oching, «Start» (Boshlash) tugmasini bosing va u yuborgan 6 raqamni shu yerga yozing.`:h=='kut'?'Botda «Start» (Boshlash) tugmasini bosing va shu yerga qayting, o‘zi davom etadi.':`Telegram ochiladi: botda «Start» (Boshlash) tugmasini bosing va shu yerga qayting. Kod yozish shart emas.${sov?` Akkauntga ${fmt(sov).replace(/ /g,'\u00a0')}\u00a0so‘m sovg‘a beriladi.`:''}`;
    L.hidden=q!=1||h0||h=='yuk'||h=='bor'||h=='tg'&&AK.tg.h!='obuna';L.textContent=h=='obuna'||h=='tg'?'Kanalga obuna bo‘lish':qol?'Botni ochish':h=='kut'?'Botni qayta ochish':'Telegram’ni ulash';L.classList.toggle('ikkil',h=='kut'&&!qol);
    if(h=='tg')kanal=AK.tg.kanal;if(q==1&&h!='yuk')L.href=h=='obuna'||h=='tg'?'https://t.me/'+(/^@\w{4,40}$/.test(kanal)?kanal.slice(1):'namanganliklar_uz'):`https://t.me/${bot}?start=`+(ulash?'u_'+(ulOl()||ulYoz({})).n:'kod');
    $('akun').hidden=q!=1||h!='bor'&&h!='tg'&&!h0;$('akun').textContent=h0?'Ha, akkauntim bor':h=='tg'?AK.tg.h=='chiqqan'?`«${AK.tg.nom}» bilan kirish`:AK.tg.h=='obuna'?'Obuna bo‘ldim':'Qayta urinish':`«${borNom}» bilan kirish`;
    $('akuk').hidden=q!=1||qol||h0||h=='yuk'||h=='bor'||h=='tg';$('akqb').hidden=q!=1||!qol||h0||h=='yuk'||h=='tg';
    $('ako').textContent=b?'Yopish':h0?'Yo‘q, yangi ochaman':kir?'Kirish':q==1?'Davom etish':yg?'Noldan akkaunt ochish':'Akkaunt ochish';$('ako').hidden=q==1&&(!qol||h=='yuk'||h=='tg');$('ako').classList.toggle('sar',!b&&!h0);$('akk').hidden=b;$('akk').textContent=keyin?'Akkauntsiz o‘ynash':'Yopish';if(R)$('akrb').hidden=q!=2||!bot||!promo;if(h0&&D.open)D.scrollTop=0;JN.qoy($('jnj2'),b?'akk':q==2?'yangi':'',()=>xato())};
  // Botga o'tildi: shu lahzadan kuzatiladi. Sahifa qayta yuklansa ham, oyna o'zi ochilib davom etadi
  $('akul').addEventListener('click',()=>{if(ulash){const u=ulYoz({b:1,yop:0});if(holat!='obuna')$('akul').href=`https://t.me/${bot}?start=u_${u.n}`;kuzN=0;if(!holat)setTimeout(()=>{if(!holat){holat='kut';chiz()}},400);clearTimeout(kuzV);kuzV=setTimeout(kuz,1500)}});
  $('akuk').onclick=()=>{holat='kod';xato();chiz();O.focus()};
  $('akun').onclick=()=>{if(holat=='tg')return tgQayta();kir=1;N.value=holat=='savol'?'':borNom;P.value='';xato();chiz();(N.value?P:N).focus()};
  // Mini ilova: Telegram qadami o'rnida. Akkaunt yo'q bo'lsa, darrov nom so'raladi
  const tgMatn=()=>{const g=AK.tg;return g.h=='chiqqan'?`Siz «${g.nom}» akkauntidan chiqqansiz. Shu Telegram bilan parolsiz qayta kirsa bo‘ladi.`:g.h=='obuna'?`Akkauntingiz ishlashi uchun ${g.kanal} kanaliga obuna bo‘ling, keyin shu yerga qayting. Pulingiz va mashinalaringiz joyida.`:g.x||'Telegram orqali qayta kiring, parol kerak emas.'};
  // Saytda akkaunti borlar ikkinchisini ochib qo'ymasin (bitta Telegram'da bitta akkaunt, keyin eskisini bog'lab bo'lmaydi): avval so'raladi
  let yoq0=0;const tgHol=()=>{kod='';usul=0;if(AK.tg.h=='yangi'){holat=yoq0?'tay':'savol';usul=2}else holat='tg';chiz();if(holat=='tay')nomTek()};
  const tgQayta=async()=>{if(band)return;band=1;const b=$('akun');b.disabled=true;b.textContent='Kuting…';xato();try{if(await AK.tgKir())return qayta();tgHol();if(AK.tg.h=='obuna')xato('Obuna hali ko‘rinmadi. Shu Telegram’dan kanalga obuna bo‘lib, yana bosing.')}finally{band=0;b.disabled=false}};
  const server=j=>{bot=j.bot||'';sov=j.sovga||0;promo=j.promo||0;ulash=TGO?0:j.ulash||0;if(TGO)return holat=='yuk'?tgHol():chiz();if(holat!='yuk')return chiz();const u=ulOl();holat='';if(!bot)return chiz();if(u?.kod){chiz();usul=u.ul?1:0;return usul?(kod='',kuz()):kodTek(u.kod)}if(u?.b)holat='kut';chiz();kuz()};
  AK.och=f=>{keyin=f||null;kir=0;const u=AK.nom?null:ulOl();xato();nomS=nomB='';yomon='';$('akw').hidden=$('akpw').hidden=true;if(u?.yop)ulYoz({yop:0});if(u?.nom)N.value=u.nom;else if(!N.value)N.value=save.nick||'';P.value='';P.type='password';$('aky').textContent='Ko‘rsatish';O.value='';if(R&&!R.value&&!AK.nom){const p=ol(KR);if(typeof p=='string')R.value=p}if(!kod)holat='yuk';chiz();if(!D.open)D.showModal();if(!AK.nom)AK.holat().then(server).catch(()=>{if(holat=='yuk'){if(TGO)return tgHol();holat='';chiz()}})};
  addEventListener('hashchange',()=>{const k=havKod();if(!k)return;kod='';holat='yuk';D.open?AK.holat().then(server).catch(()=>{}):AK.och()});
  for(const e of D.querySelectorAll('[data-k]'))e.onclick=()=>{kir=+e.dataset.k;if(!kir&&holat=='savol'){yoq0=1;tgHol()}xato();chiz();if(!kir){nomS='';if(holat=='tay')nomTek();kuz()}};
  let promosiz=0;const ochT=(s,d)=>{const q=ol(KP);qoy(KP,null);return ochT0(s,d)+(q&&!d?' Do‘stingizning promokodini 24 soat ichida «Do‘st taklif qilish» oynasida yozsangiz ham bo‘ladi.':'')};
  const ochT0=(s,d)=>(s?`Akkaunt ochildi. Sizga ${fmt(s)} so‘m sovg‘a berildi.`:'Akkaunt ochildi. Pulingiz endi saqlanadi.')+(d?` Sizni ${d} taklif qildi.`:'');
  const davom=()=>{const f=keyin;keyin=null;D.close();f?.()};
  const yub=async()=>{if(AK.nom)return D.close();if(band)return;if(!kir&&holat=='savol'){yoq0=1;tgHol();return N.focus()}
    if(!kir&&bot&&holat!='tay'){const k=O.value.replace(/\D/g,'');return k.length==6?kodTek(k):xato('Bot yuborgan 6 ta raqamni yozing.',O)}
    // hamma kamchilik birdan aytiladi: birini tuzatib, keyingisiga urilib yurmasin
    const n=N.value.trim(),p=P.value,X=[],E=[];if([...harf(n)].length<3){X.push('Nom kamida 3 ta harf yoki raqam bo‘lsin.');E.push(N)}else if(!kir&&nomB&&harf(n)==nomB){X.push('Bu nom band, boshqasini tanlang.');E.push(N)}
    const ps=kir?p.length<6?'Parol kamida 6 ta belgi bo‘lsin.':'':TGO?'':p?parolTek():'Parol o‘ylab toping: kamida 6 ta belgi.';if(ps){X.push(ps);E.push(P)}if(!kir&&JN.kerak())X.push('Personajingizni tanlang: erkak yoki ayol.');if(X.length)return xato(X.join('\n'),...E);
    band=1;$('ako').disabled=true;$('ako').textContent='Kuting…';xato();try{if(kir){await AK.kir(n,p);qoy(KU,null);return qayta()}const s=await AK.ochish(n,p,kod,JN.tanlov(),promo&&R&&!promosiz?R.value.trim():'',usul);if(promosiz)qoy(KP,1);kod='';if(AK.muz)return qayta();if(R)R.value='';if(s)pul(s);toast(ochT(s,AK.taklifchi));davom()}catch(e){
      // kod o'tmadi yoki server kod so'radi: Telegram qadamiga qaytiladi, yozilgan nom va parol turadi
      if(e.j?.bot)bot=e.j.bot;if(e.j?.ilova){AK.tg.h='xato';AK.tg.x=e.message;holat='tg'}if(e.j?.bot||e.j?.kodx){yomon=kod;kod='';holat='kod';ulYoz({kod:''});chiz()}
      xato(e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message,...(e.j?.promo?[R]:e.j?.taklif?[N]:[]));if(e.j?.promo&&$('akpb')){const b=$('akpb'),k=()=>{if(!b.hidden)b.scrollIntoView({block:'nearest'})};b.hidden=false;R.blur();k();setTimeout(k,400)}if(e.j?.obuna)havola($('akol'),e.j.obuna);if(e.j?.taklif)nomBand(n,e.j.taklif)}finally{band=0;$('ako').disabled=false;chiz();kuz()}};
  $('akf').addEventListener('submit',e=>{e.preventDefault();yub()});$('ako').onclick=yub;if($('akpb'))$('akpb').onclick=async()=>{if(band)return;promosiz=1;try{await yub()}finally{promosiz=0}}; // kod xato chiqdi: o'yinchi o'zi bossagina kodsiz ochiladi. Biror joyni tuzatsa, xato() tugmani yashiradi: tuzatilgan kod adashib tashlab yuborilmaydi
  $('akk').onclick=davom;$('aky').onclick=()=>{const k=P.type=='password';P.type=k?'text':'password';$('aky').textContent=k?'Yashirish':'Ko‘rsatish'};
  for(const e of[N,P,O,R])e?.addEventListener('keydown',v=>{v.stopPropagation();if(v.key=='Enter'){v.preventDefault();e!=O&&e!=P&&!P.value?P.focus():yub()}});
  const chiqish=async t=>{if(band)return;band=1;xato();$('akc').disabled=true;$('akc').textContent='Kuting…';let x=null;try{await AK.chiq(t);return qayta()}catch(e){x=e}finally{band=0;$('akc').disabled=false;$('akc').textContent='Akkauntdan chiqish'}
    const s=x.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':x.message;if(!AK.nom){chiz();return xato(s)}xato('Oxirgi o‘zgarishlar hali saqlanmadi. '+s);tashla(yoqot());$('akx').scrollIntoView({block:'nearest'})};
  $('akc').onclick=()=>chiqish();$('akcm').onclick=()=>chiqish(1);
  B.onclick=()=>AK.och();D.addEventListener('close',()=>{keyin=null;clearTimeout(kuzV);P.value='';const u=ulOl();if(u?.b&&!AK.nom)qoy(KU,{...u,yop:1})});D.addEventListener('click',e=>{if(e.target==D)D.close()});
  // akkaunt boshqa qurilmada ochilsa, bu yerdagi o'yin to'xtaydi: aks holda ikkisi bir-birining pulini o'chirib yuborardi
  AK.almashdi=tek=>{const d=$('akz');if(d.open)return;if(tek==2){d.querySelector('h2').textContent='Akkaunt to‘xtatib qo‘yilgan';d.querySelector('p').textContent='O‘yin egasi akkauntingizni to‘xtatib qo‘ydi. Pulingiz va mashinalaringiz o‘chmagan, lekin yangi yutuqlar saqlanmaydi. O‘yin egasiga yozing.'}else if(tek){d.querySelector('h2').textContent='Pulingiz tekshirilmoqda';d.querySelector('p').textContent='Pul yoki mashinangizning bir qismi o‘yin egasi tasdiqlaguncha chetga olib qo‘yildi. Tasdiqlansa, o‘zi qaytadi. Hozir o‘yinni qolgani bilan davom ettiring.'}d.addEventListener('cancel',e=>e.preventDefault());$('akzb').onclick=qayta;d.showModal()};
  AK.chiqarildi=()=>{AK.ui();toast('Akkauntga qayta kiring: bosh menyudagi «Akkaunt» tugmasi')};
  // Kanalga obuna oynasi: yopilmaydi, faqat obuna bo'lib yoki akkauntdan chiqib o'tiladi
  const havola=(a,k)=>{a.href='https://t.me/'+(/^@\w{4,40}$/.test(k)?k.slice(1):'namanganliklar_uz');a.hidden=false};
  AK.obunasiz=k=>{const d=$('obd'),x=$('obx'),t=$('obt'),c=$('obc');if(d.open)return;let b=0,ket=0;const ayt=s=>{x.hidden=!s;x.textContent=s||''};pauza?.();$('obk').textContent=k;havola($('oba'),k);ayt();
    t.onclick=async()=>{if(b)return;b=1;t.disabled=true;t.textContent='Tekshirilmoqda…';ayt();try{const j=await AK.obunaTek();if(j.ochiq)return qayta();ayt(j.xato?'Telegram hozir javob bermayapti. Bir daqiqadan keyin yana bosing.':'Obuna hali ko‘rinmadi. Akkaunt ochgan Telegram’ingizdan kanalga obuna bo‘ling va yana bosing.')}catch(e){if(e.kod==401)return qayta();ayt(e.message)}finally{b=0;t.disabled=false;t.textContent='Obuna bo‘ldim'}};
    c.onclick=async()=>{if(b)return;if(AK.qoldimi()&&!ket){ket=1;return ayt('Oxirgi o‘zgarishlar hali saqlanmagan. '+yoqot()+' Baribir chiqish uchun yana bir marta bosing.')}b=1;try{await AK.chiq(1);qayta()}catch(e){ayt(e.message)}finally{b=0}};
    d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.showModal());d.showModal()};
  /* Telegram'ga bog'lash. Mini ilovada parol bilan kirilgan akkaunt uchun menyuda bir marta so'raladi, keyin akkaunt oynasidagi tugma bilan ham bo'ladi.
     Bog'lanish boshqa qurilmada qilingan bo'lsa, shu yerda aytiladi va bekor qilsa bo'ladi. Haydash paytida chiqmaydi */
  const G=$('bgd');if(G){const x=$('bgx'),o=$('bgo'),h=$('bgb'),y=$('bgy'),eslab=q=>qoy(KB,{...(ol(KB)||{}),...q});let ish=0;
    const qur=(t,m,bh,by)=>{$('bgt').textContent=t;$('bgh').textContent=m;h.textContent=bh;h.hidden=!bh;y.textContent=by;x.hidden=o.hidden=true;h.disabled=y.disabled=false;if(!G.open)G.showModal()};
    const qil=async(b,f)=>{if(ish)return;ish=1;const t=b.textContent;h.disabled=y.disabled=true;b.textContent='Kuting…';x.hidden=o.hidden=true;try{await f()}catch(e){b.textContent=t;x.textContent=e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message;x.hidden=false;if(e.j?.kanal)havola(o,e.j.kanal)}finally{ish=0;h.disabled=y.disabled=false}};
    const sorash=()=>{qur('Telegram’ga bog‘laysizmi?',`«${AK.nom}» akkaunti Telegram’ingizga${tgI?` (${tgI})`:''} bog‘lanadi va bu yerda endi parol so‘ralmaydi. Saytda avvalgidek nom va parol bilan kirasiz. Akkaunt o‘zingizniki bo‘lsagina bog‘lang.`,'Bog‘lash','Hozir emas');
      h.onclick=()=>qil(h,async()=>{await AK.bogla();G.close();if(D.open)chiz();toast('Telegram’ga bog‘landi. Endi bu yerda parol so‘ralmaydi.')});y.onclick=()=>{eslab({e:Date.now()});G.close()}};
    const aytish=b=>{const d=new Date(b.t),n=v=>String(v).padStart(2,'0');qur('Akkauntingiz Telegram’ga bog‘landi',`${n(d.getDate())}.${n(d.getMonth()+1)} ${n(d.getHours())}:${n(d.getMinutes())} da «${AK.nom}» akkaunti ${b.ism?`«${b.ism}» ismli Telegram’ga`:'bitta Telegram’ga'} bog‘landi, u endi parolsiz kiradi. Bu siz bo‘lmasangiz, bekor qiling.`,'Bu men','Bu men emasman, bekor qilish');
      h.onclick=()=>{eslab({b:b.t});G.close()};y.onclick=()=>qil(y,async()=>{await AK.bogYoq();if(D.open)chiz();qur('Bog‘lanish bekor qilindi','U Telegram endi akkauntingizga kira olmaydi. Lekin parolingizni boshqa odam bilishi mumkin: yangi parol uchun o‘yin egasiga yozing.','','Yopish');y.onclick=()=>G.close()})};
    // Boshqa Telegram'dan ko'chirish: so'rov yuboriladi va oyna ochiq turganda natijasi kutiladi. Oyna yopilsa yoki Telegram almashtirilsa ham, tasdiqlangach ko'chadi
    let kv=0;const kutB=()=>{qur('Eski Telegram’ingizni oching',`U yerga botdan xabar bordi. «Ha, ko‘chirilsin» ni bossangiz, «${AK.nom}» shu Telegram’ga ko‘chadi. So‘rov 1 soat kutadi, bu oynani yopsangiz ham bo‘ladi.`,'','Yopish');y.onclick=()=>G.close();clearInterval(kv);
      kv=setInterval(async()=>{if(!G.open)return clearInterval(kv);if(document.hidden)return;let j;try{j=await AK.kochHol()}catch{return}if(!G.open||j.h=='kut')return;clearInterval(kv);if(j.h=='ha'){AK.kochdi();G.close();if(D.open)chiz();return toast('Akkaunt shu Telegram’ga ko‘chdi. Endi bu yerda parol so‘ralmaydi.')}
        qur('Ko‘chirilmadi',j.h=='yoq'?'Eski Telegram’da «Yo‘q» bosildi. Akkaunt o‘sha yerda qoldi.':'So‘rov eskirdi. Kerak bo‘lsa, qaytadan yuboring.','','Yopish');y.onclick=()=>G.close()},3000)};
    const kochir=()=>{qur('Shu Telegram’ga ko‘chirasizmi?',`«${AK.nom}» boshqa Telegram’ga bog‘langan. Ko‘chirish uchun o‘sha eski Telegram’da botdan kelgan xabarda «Ha» ni bosasiz, keyin akkaunt shu yerda${tgI?` (${tgI})`:''} parolsiz ochiladi. Pulingiz va mashinalaringiz o‘zgarmaydi. Eski Telegram’ingiz yo‘q bo‘lsa, nom va parol bilan kirishda davom etasiz.`,'So‘rov yuborish','Hozir emas');
      h.onclick=()=>qil(h,async()=>{const j=await AK.kochir();if(j.h=='ha'){AK.kochdi();G.close();if(D.open)chiz();return toast('Akkaunt shu Telegram’ga bog‘langan.')}kutB()});y.onclick=()=>G.close()};
    if($('akg'))$('akg').onclick=()=>AK.bog?aytish(AK.bog):AK.kochsa()?kochir():sorash();let korildi=0;
    const v=setInterval(()=>{if(AK.muz||!AK.nom||document.hidden||document.body.classList.contains('play')||document.querySelector('dialog[open]'))return;const k=ol(KB)||{},c=ol(KT);
      if(AK.bog){if(!korildi&&k.b!==AK.bog.t)aytish(AK.bog);korildi=1}else if(AK.boglasa()&&!(c?.nom&&c.nom!=AK.nom)&&!(Date.now()-k.e<7*864e5)){clearInterval(v);sorash()}},1500)}
  {const s=ol(KY);if(s){qoy(KY,null);if(AK.nom)setTimeout(()=>toast(Array.isArray(s)?ochT(s[0]>1?s[0]:0,String(s[1])):ochT(s>1?s:0)),1200)}}
  // akkauntsiz o'ynalayotganda eslatma: har ochilishda bir marta, o'yin boshidagi xabarlar tugagach
  let aytildi=0;AK.eslat=()=>{if(aytildi||AK.yoq||AK.nom)return;aytildi=1;setTimeout(()=>{if(!AK.nom)toast('Akkauntsiz o‘ynayapsiz: yig‘gan pul va mashinalaringiz keyin akkauntga o‘tmaydi')},9000)};
  // Telegram'dan qaytilganda sahifa qayta yuklangan bo'lsa (yoki bot tugmasi bilan ochilgan bo'lsa), ro'yxatdan o'tish oynasi o'zi ochiladi
  AK.ui();if(ob)AK.obunasiz(ob);else if(muz)AK.almashdi();else if(!AK.yoq&&!AK.nom){const u=ulOl();if(TGO?['xato','obuna'].includes(AK.tg.h):u&&!u.yop&&(u.b||u.kod))AK.och()}}
