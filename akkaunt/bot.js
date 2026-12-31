// @namangandrive_bot: akkaunt ochish uchun kod beradi (faqat kanal obunachilariga), akkaunt ma'lumotini ko'rsatadi,
// unutilgan parolni yangilaydi va o'yin egasiga xabar beradi. Kaliti (token) faqat Railway'dagi BOT_TOKEN da turadi.
import {randomInt,randomBytes} from 'node:crypto';
import net from 'node:net';
import dns from 'node:dns';
// Railway'da tashqariga faqat IPv4 bor. Node ikkala manzilni 250 ms dan sinab, Telegram'ga ba'zan ulana olmay qolardi
net.setDefaultAutoSelectFamily(false);dns.setDefaultResultOrder('ipv4first');
const TOKEN=process.env.BOT_TOKEN||'',API=(process.env.TG_API||'https://api.telegram.org')+'/bot'+TOKEN+'/',KANAL='@namanganliklar_uz',SAYT='https://namangandrive.uz',KODV=18e5,TEST=!!process.env.TG_API;
const ONLAYN=process.env.ONLAYN||'https://oyin-server-production.up.railway.app/';
const e=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),fmt=n=>Math.round(n||0).toString().replace(/\B(?=(\d{3})+$)/g,' '),kut=ms=>new Promise(r=>setTimeout(r,ms));
export function makeBot({db,parolla,sovga}){
  db.exec(`CREATE TABLE IF NOT EXISTS kod(kod TEXT PRIMARY KEY,tg INTEGER NOT NULL UNIQUE,tgn TEXT NOT NULL,t INTEGER NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS sozlama(k TEXT PRIMARY KEY,v TEXT NOT NULL) STRICT;`);
  if(!db.prepare('PRAGMA table_info(akk)').all().some(c=>c.name=='tg'))db.exec('ALTER TABLE akk ADD COLUMN tg INTEGER;ALTER TABLE akk ADD COLUMN tgn TEXT;');
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS akk_tg ON akk(tg) WHERE tg IS NOT NULL');
  const q=s=>db.prepare(s),S={ol:q('SELECT v FROM sozlama WHERE k=?'),qoy:q('INSERT INTO sozlama(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v'),akk:q('SELECT * FROM akk WHERE tg=?'),id:q('SELECT * FROM akk WHERE id=?'),
    kod:q('SELECT * FROM kod WHERE kod=?'),kodT:q('SELECT * FROM kod WHERE tg=?'),kodQ:q('INSERT INTO kod(kod,tg,tgn,t) VALUES(?,?,?,?)'),kodY:q('DELETE FROM kod WHERE tg=?'),kodE:q('DELETE FROM kod WHERE t<?'),bogla:q('UPDATE akk SET tg=?,tgn=? WHERE id=?'),
    son:q('SELECT count(*) n FROM akk'),yangi:q('SELECT count(*) n FROM akk WHERE ochilgan>=?'),faol:q('SELECT count(*) n FROM akk WHERE oxirgi>=?')};
  const ol=k=>S.ol.get(k)?.v||'',qoy=(k,v)=>S.qoy.run(k,String(v));
  // Bot bir marta to'liq ishga tushgach (kalit to'g'ri, kanalda admin) kod majburiy bo'ladi va server qayta yonganda ham shunday qoladi
  let faol=!!TOKEN&&ol('faol')=='1',nomi=ol('bot')||'namangandrive_bot';
  // tarmoq uzilsa (Telegram javob bermasa), ikki marta qayta uriniladi: o'yinchining kodi yo'lda yo'qolmasin
  async function tg(usul,m,ms){for(let i=0;;i++)try{return await tgBir(usul,m,ms)}catch(x){if(x.kod||i>1||usul=='getUpdates')throw x;await kut(TEST?10:1000*(i+1))}}
  async function tgBir(usul,m={},ms=15000){const r=await fetch(API+usul,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(m),signal:AbortSignal.timeout(ms)}),j=await r.json().catch(()=>({}));if(!j.ok){const x=new Error(`${usul}: ${j.error_code||r.status} ${j.description||''}`);x.kod=j.error_code||r.status;x.kutish=j.parameters?.retry_after;throw x}return j.result}
  const xat=x=>console.error('bot:',(String(x?.message||x)+(x?.cause?` (${x.cause.code||x.cause.message})`:'')).replaceAll(TOKEN||'\0','***'));
  const yoz=(chat,text,tugma)=>tg('sendMessage',{chat_id:chat,text:text.slice(0,4000).toWellFormed(),parse_mode:'HTML',link_preview_options:{is_disabled:true},...(tugma?{reply_markup:{inline_keyboard:tugma}}:{})});
  // Boshqa bo'limlar (masalan, to'lov) uchun: HTML matn yuboradi. true - yetib bordi. Matndagi begona so'zlar botE bilan tozalansin
  const yubor=async(chat,t,b)=>{if(!TOKEN||!chat)return false;for(let i=0;i<3;i++)try{await yoz(chat,t,b);return true}catch(x){if(x.kod==403||x.kod==400){xat(x);return false}await kut(TEST?10:(x.kutish||2)*1000)}return false};
  const egasiga=(t,b)=>yubor(+ol('ega'),t,b),oyinchiga=(id,t,b)=>yubor(S.id.get(id)?.tg,t,b);
  const M={kod:{text:'🔑 Kod olish',callback_data:'kod'},akk:{text:'👤 Akkauntim',callback_data:'akk'},oyin:{text:'🎮 O‘yinni ochish',url:SAYT},haqida:{text:'ℹ️ O‘yin haqida',callback_data:'haqida'},parol:{text:'🔁 Parolni yangilash',callback_data:'parol'},hisob:{text:'📊 Hisobot',callback_data:'hisob'},tolov:{text:'💰 To‘lovlar',callback_data:'tl'},pul:{text:'💵 Pul berish',callback_data:'adnikp'},mash:{text:'🚗 Mashina berish',callback_data:'adnikm'},elon:{text:'📢 Hammaga e’lon yuborish',callback_data:'adelon'}};
  const menyu=id=>[S.akk.get(id)?[M.akk,M.parol]:[M.kod],[M.oyin,M.haqida],...(id==+ol('ega')?[[M.pul,M.mash],[M.elon],[M.hisob,M.tolov]]:[])];
  const OBUNA=[[{text:'📢 Kanalga obuna bo‘lish',url:'https://t.me/'+KANAL.slice(1)}],[{text:'✅ Obuna bo‘ldim',callback_data:'tek'}]];
  let shik=0;const obuna=async id=>{try{const m=await tg('getChatMember',{chat_id:KANAL,user_id:id});return['creator','administrator','member'].includes(m.status)||m.status=='restricted'&&m.is_member===true}catch(x){if(/user not found|participant_id_invalid/i.test(x.message))return false;xat(x);if(Date.now()-shik>36e5){shik=Date.now();egasiga(`⚠️ Kanal obunasini tekshirib bo‘lmayapti, yangi akkaunt ochilmayapti. Bot ${KANAL} kanalida admin ekanini tekshiring.`)}throw x}};
  // Bot faqat kanal obunachilariga ishlaydi: obuna har bir amalda qayta tekshiriladi, kanaldan chiqib ketgan odam faqat obuna so'rovini ko'radi
  async function eshik(u){if(u.id==+ol('ega'))return true;let bor;try{bor=await obuna(u.id)}catch{await yoz(u.id,'Obunani hozir tekshirib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.',[[{text:'🔄 Qayta tekshirish',callback_data:'tek'}]]);return false}
    if(!bor){S.kodY.run(u.id);await yoz(u.id,`Bot faqat ${KANAL} kanali obunachilariga ishlaydi. Kanalga obuna bo‘ling, keyin «Obuna bo‘ldim» tugmasini bosing.`,OBUNA)}return bor}
  async function kodBer(u){const a=S.akk.get(u.id);if(a)return yoz(u.id,`Sizda akkaunt bor: <b>${e(a.nom)}</b>. Bitta Telegram bilan bitta akkaunt ochiladi.\nParolni unutgan bo‘lsangiz, «Parolni yangilash» tugmasini bosing.`,menyu(u.id));
    const n=Date.now();S.kodE.run(n-KODV);let k=S.kodT.get(u.id);if(!k||n-k.t>12e5){S.kodY.run(u.id);let c;do c=String(randomInt(1e6)).padStart(6,'0');while(S.kod.get(c));S.kodQ.run(c,u.id,JSON.stringify([u.username||'',[u.first_name,u.last_name].filter(Boolean).join(' ').slice(0,60)]),n);k={kod:c}}
    return yoz(u.id,`Kodingiz: <code>${k.kod}</code>\n\nO‘yinga qayting, «Akkaunt ochish» oynasida nom va parol o‘ylab toping va shu kodni kiriting. Yangi akkauntga <b>${fmt(sovga)} so‘m</b> o‘yin puli beriladi.\n\nKod kamida 10 daqiqa ishlaydi. Uni hech kimga bermang.`,[[M.oyin]])}
  const kun=()=>{const T=5*36e5,d=864e5;return Math.floor((Date.now()+T)/d)*d-T}; // Toshkent vaqti bilan bugun boshlanishi
  let savdo=null; // hisobotdagi sotuv qismi: (bugun boshlanishi) => HTML matn, tolov.js beradi
  async function hisobot(){await tekshir().catch(xat);let on='noma’lum';try{on=(await(await fetch(ONLAYN,{signal:AbortSignal.timeout(8000)})).json()).online}catch{}const t=kun();return`📊 <b>Namangan Drive</b>\nHozir onlayn: ${e(on)}\nJami akkaunt: ${fmt(S.son.get().n)}\nBugun ochilgan: ${fmt(S.yangi.get(t).n)}\nBugun kirgan: ${fmt(S.faol.get(t).n)}${savdo?'\n\n'+savdo(t)+ulanish:''}`}
  const HAQ=`<b>Namangan Drive</b> - Namangan ko‘chalarida mashina haydash o‘yini. Telefon va kompyuterda brauzerda ochiladi, yuklab olish shart emas.\n\n• Erkin haydash yoki taksida pul ishlash\n• Do‘stlar bilan birga o‘ynash va ovozli gaplashish\n• Mashina sotib olish va tuning\n\nAkkaunt ochsangiz, pulingiz va mashinalaringiz saqlanadi, istalgan qurilmadan kirsangiz, qaytadi.\n\nSayt: ${SAYT}\nKanal: ${KANAL}`;
  let guruh=null; // guruhda boshqa bot yozgan xabar yoki egasi botga yuborgan xabar (to'lov xabarnomasi): tolov.js o'qiydi
  let boshqa=null; // boshqa bo'limning egaga ko'rsatadigan tugmalari (to'lov): kalit 'tl' bilan boshlanadi
  let admT=null,admX=null; // admin paneli (sovga.js): egasi bosgan tugma ('ad' bilan boshlanadi) va egasi yozgan xabar
  async function amal(u,k){
    if(k.startsWith('ad')&&admT&&u.id==+ol('ega')){for(const[t,b]of await admT(k))await yoz(u.id,t,b);return}
    if(k.startsWith('tl')&&boshqa&&u.id==+ol('ega')){for(const[t,b]of await boshqa(k))await yoz(u.id,t,b);return}
    if(k=='kod')return kodBer(u);if(k=='haqida')return yoz(u.id,HAQ,menyu(u.id));
    if(k=='hisob'&&u.id==+ol('ega'))return yoz(u.id,await hisobot(),[[M.hisob]]);
    const a=S.akk.get(u.id);if(!a)return yoz(u.id,'Bu Telegram bilan hali akkaunt ochilmagan. Kod oling va o‘yinda akkaunt oching.\n\nIlgari faqat nom va parol bilan ochgan bo‘lsangiz, u ishlayveradi: o‘yinda «Akkauntim bor» orqali kiring.',menyu(u.id));
    if(k=='parol')return yoz(u.id,`<b>${e(a.nom)}</b> uchun yangi parol olasizmi? Eski parol ishlamay qoladi va hamma qurilmada qayta kirish kerak bo‘ladi.`,[[{text:'Ha, yangi parol',callback_data:'parolha'}],[M.akk]]);
    if(k=='parolha'){const p=await parolla(a.id);return yoz(u.id,`Akkaunt: <b>${e(a.nom)}</b>\nYangi parol: <code>${p}</code>\n\nO‘yinda «Akkauntim bor» orqali kiring.`,[[M.oyin]])}
    let s={};try{s=JSON.parse(a.save)||{}}catch{}return yoz(u.id,`👤 <b>${e(a.nom)}</b>\nPul: ${fmt(s.money)} so‘m\nMashinalar: ${s.own?.length||0} ta\nTaksi buyurtmalari: ${fmt(s.rides)}\n\nMa’lumot o‘yin oxirgi saqlangan paytdagi holat.`,menyu(u.id))}
  const tez=new Map();
  const korgan=new Set();
  // To'lov guruhlari: egasi botni qo'shgan yoki Click/Payme boti yozgan guruhlar. Bot xabarlarni o'qiy olishi uchun Group Privacy o'chiq va bot admin bo'lishi shart
  const guruhlar=()=>{try{return JSON.parse(ol('guruhlar'))||{}}catch{return{}}};
  const guruhQosh=(g,u)=>{const G=guruhlar();if(u&&(u.id==+ol('ega')||u.is_bot&&/click|payme/i.test(u.username||''))&&G[g.id]!==g.title&&(G[g.id]||Object.keys(G).length<10)){G[g.id]=g.title||'guruh';qoy('guruhlar',JSON.stringify(G));tekshirildi=0}};
  let tekshirildi=0,oxirgi='',ulanish='';
  async function tekshir(){tekshirildi=Date.now();const b=await tg('getMe'),oq=!!b.can_read_all_group_messages,L=[];
    for(const[id,nom]of Object.entries(guruhlar())){let s='';try{s=(await tg('getChatMember',{chat_id:+id,user_id:+TOKEN.split(':')[0]})).status}catch(x){if(x.kod!=400&&x.kod!=403)throw x}L.push([id,nom,s])}
    const admin=s=>s=='administrator',l=`guruhlar: hamma xabarni o'qiydi ${oq}; ${L.map(([id,,s])=>id+' '+(s||'topilmadi')).join(', ')||'guruh yoq'}`;if(l!=oxirgi)console.log(oxirgi=l);
    ulanish=`\nGroup Privacy: ${oq?'o‘chiq ✅':'yoqiq ❌ (BotFather’da o‘chiring)'}${L.map(([,nom,s])=>`\n${e(nom)}: ${admin(s)?'bot admin ✅':s&&s!='left'&&s!='kicked'?'bot admin emas ❌':'bot guruhda yo‘q ❌'}`).join('')}`}
  async function yangilik(y){const z=y.my_chat_member;if(z){if(/group$/.test(z.chat?.type)){guruhQosh(z.chat,z.from);tekshirildi=0}return}const g=y.message||y.edited_message;
    // guruhlarda bot faqat o'qiydi, hech narsa yozmaydi. Yashirin admin va kanal nomidan yozilgan xabar ham is_bot bo'lib keladi, ular sender_chat bilan ajraladi
    if(g&&/group$/.test(g.chat?.type)){if(!g.sender_chat)guruhQosh(g.chat,g.from);const k=g.chat.id+(g.from?.is_bot?' bot':' odam');if(!korgan.has(k)&&korgan.size<50){korgan.add(k);console.log('guruh xabari keldi:',k)} // guruhga ulanganini logdan bilish uchun, matnsiz
      if(guruh&&g.from?.is_bot&&!g.sender_chat&&!g.forward_origin&&!g.via_bot)guruh(g);return}if(y.edited_message)return;
    const c=y.callback_query,m=y.message,u=(c||m)?.from;if(!u||u.is_bot)return;if(c)tg('answerCallbackQuery',{callback_query_id:c.id}).catch(()=>{});else if(m.chat?.type!='private')return;
    const n=Date.now(),v=tez.get(u.id);if(v&&n-v.t<60000){if(++v.n>20&&u.id!=+ol('ega'))return}else tez.set(u.id,{t:n,n:1});
    const t=c?'':String(m.text||'').trim(),b=/^\/start(?:\s+(\S+))?/.exec(t);
    if(b?.[1]?.startsWith('ega_')){const[k,d]=ol('egakod').split('|');if(k&&b[1]=='ega_'+k&&+d>n){qoy('ega',u.id);qoy('egakod','');egaBuyruq().catch(xat);return yoz(u.id,'Siz o‘yin egasi sifatida ulandingiz. Yangi akkauntlar, muammolar va har kuni soat 21:00 da kunlik hisobot shu yerga keladi.',menyu(u.id))}return yoz(u.id,'Havola eskirgan. Admin panelidan yangisini oling.')}
    if(!c&&admX&&u.id==+ol('ega')){const j=await admX(m);if(j){for(const[x,y]of j)await yoz(u.id,x,y);return}}
    if(!c&&guruh&&u.id==+ol('ega')){const j=guruh(m,true);if(j)return yoz(u.id,j)}
    if(!await eshik(u))return;if(c&&c.data!='tek')return amal(u,String(c.data));if(c&&!S.akk.get(u.id))return kodBer(u);
    if(b?.[1]=='kod'||t=='/kod')return kodBer(u);if(t=='/akkaunt')return amal(u,'akk');if(t=='/haqida')return amal(u,'haqida');if(t=='/hisobot'&&u.id==+ol('ega'))return amal(u,'hisob');
    return yoz(u.id,`Assalomu alaykum, ${e(u.first_name)}! Bu Namangan Drive o‘yinining boti. Shu yerda akkaunt ochish uchun kod olasiz.`,menyu(u.id))}
  // Yangi akkauntlar egasiga daqiqada bitta xabar bo'lib boradi: ko'p odam birdan kirsa ham Telegram chegarasidan oshmaydi
  let navbat=[];setInterval(()=>{if(!navbat.length||!ol('ega'))return navbat.length=0;const L=navbat;navbat=[];egasiga(`🆕 Yangi akkauntlar: ${L.length}\n${L.slice(0,30).map(a=>'• '+a).join('\n')}${L.length>30?`\n…va yana ${L.length-30} ta`:''}\n\nJami: ${fmt(S.son.get().n)}`)},TEST?300:60000).unref();
  setInterval(()=>{const d=new Date(Date.now()+5*36e5),k=d.toISOString().slice(0,10);if(d.getUTCHours()==21&&ol('ega')&&ol('hisobot')!=k){qoy('hisobot',k);hisobot().then(egasiga)}for(const[i,v]of tez)if(Date.now()-v.t>60000)tez.delete(i)},60000).unref();
  // «/» menyusida /admin faqat egasiga ko'rinadi
  const BUYRUQ=[{command:'kod',description:'Akkaunt ochish uchun kod'},{command:'akkaunt',description:'Akkauntim: pul va mashinalar'},{command:'haqida',description:'O‘yin haqida'}];
  const egaBuyruq=()=>tg('setMyCommands',{scope:{type:'chat',chat_id:+ol('ega')},commands:[{command:'admin',description:'Admin panel: pul, mashina, e’lon'},{command:'hisobot',description:'Hisobot'},...BUYRUQ]});
  async function yur(){let boshi=0,oq='';for(;;)try{
      if(!boshi){const b=await tg('getMe');nomi=b.username;qoy('bot',nomi);console.log(`bot ulandi: @${nomi}, guruhda hamma xabarni o'qiydi: ${!!b.can_read_all_group_messages}`);
        await tg('setMyCommands',{commands:BUYRUQ});if(ol('ega'))await egaBuyruq().catch(xat);await tg('setMyDescription',{description:'Namangan Drive: Namangan ko‘chalarida mashina haydash o‘yini. Shu bot orqali akkaunt oching, pulingiz va mashinalaringiz saqlansin.'});await tg('setMyShortDescription',{short_description:'Namangan Drive o‘yini: akkaunt ochish va yordam. namangandrive.uz'});boshi=1}
      if(!faol)try{const a=await tg('getChatMember',{chat_id:KANAL,user_id:+TOKEN.split(':')[0]});if(!['administrator','creator'].includes(a.status))throw new Error('bot kanalda admin emas: '+a.status);faol=true;qoy('faol',1);console.log('bot faol: kod endi majburiy')}catch(x){const s=String(x.message);if(s!=oq){oq=s;xat(x)}}
      if(Date.now()-tekshirildi>3e5)await tekshir().catch(xat);
      const L=await tg('getUpdates',{timeout:faol?50:20,offset:+ol('offset')||0,allowed_updates:['message','edited_message','callback_query','my_chat_member']},65000);
      for(const y of L){qoy('offset',y.update_id+1);yangilik(y).catch(xat)}
    }catch(x){xat(x);await kut(TEST?50:(x.kutish||5)*1000)}}
  if(TOKEN)yur();else console.log('BOT_TOKEN yo‘q: akkaunt kodsiz ochiladi');
  return{get faol(){return faol},kun,get nomi(){return nomi},egasiga,oyinchiga,e,get ega(){return !!TOKEN&&!!ol('ega')},ulash(f,g,h){boshqa=f;guruh=g;savdo=h},ulashAdmin(f,g){admT=f;admX=g},tg,ol,qoy,TEST,OYIN:M.oyin,
    // kod to'g'rimi: {tg, tgn} yoki null
    kod(k){const r=S.kod.get(String(k??'').replace(/\D/g,''));return r&&Date.now()-r.t<KODV?r:null},
    // kod olgandan keyin kanaldan chiqib ketganmi. Telegram javob bermasa, o'yinchi to'xtatilmaydi
    chiqqan:async tg=>tg!=+ol('ega')&&!await obuna(tg).catch(()=>true),kanal:KANAL,
    bormi:tg=>S.akk.get(tg)?.nom||'',
    ochildi(id,nom,k){if(k){S.bogla.run(k.tg,k.tgn,id);S.kodY.run(k.tg)}const[u,i]=k?JSON.parse(k.tgn):['',''];navbat.push(`<b>${e(nom)}</b>${i?', '+e(i):''}${u?' @'+e(u):''}`)},
    egaHavola(){const k=randomBytes(12).toString('hex');qoy('egakod',k+'|'+(Date.now()+9e5));return`https://t.me/${nomi}?start=ega_${k}`}}}
