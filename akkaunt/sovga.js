// Botdagi admin paneli, faqat o'yin egasiga ko'rinadi: nik bo'yicha pul yoki mashina sovg'a qilish va hammaga e'lon yuborish.
// Sovg'a saqlangan o'yinga yozilmaydi (brauzer uni har 30 soniyada bosib yozadi). U shu yerda navbatda turadi, brauzer so'raganda beriladi.
// Brauzer save.sov=[akkaunt raqami, oxirgi olingan sovg'a raqami] ni o'yin bilan birga saqlaydi: sovg'a ikki marta qo'shilmaydi ham, yo'qolmaydi ham.
import {randomInt} from 'node:crypto';
// game.js dagi GAR va PRICE bilan bir xil tartibda. O'yinga yangi mashina qo'shilsa, shu ro'yxat oxiriga ham qo'shiladi
export const MASHINA=[['2 Legenda',600000],['Onexo',1500000],['Sparto Tuning',400000],['Pul topar',0],['Kaptilo',2500000],['Kobalit',900000],['Nekki',0],['Pover bank',1200000],['Ekonks',2200000],['BVD',2700000],['Zazor',2400000],['S Plus',2600000],['Uchqo‘rg‘on',3900000],['KOTTA BOLLA',0],['Toshbuloq',150000],['Sparto',1100000],['Bemve',7500000],['Boy Aka',14000000],['Porshcha',20000000]];
const SUMMA=[1e5,5e5,1e6,5e6,1e7,5e7],ENG=2e9,KUTISH=18e5,OYINDA=864e5,UZUN=200; // ENG: bitta sovg'a chegarasi, OYINDA: e'lon o'yinda necha vaqt ko'rinadi, UZUN: o'yindagi e'lon uzunligi
const fmt=n=>Math.round(n||0).toString().replace(/\B(?=(\d{3})+$)/g,' '),kun=t=>new Date(t+5*36e5).toISOString().slice(5,16).replace(/(\d+)-(\d+)T/,'$2.$1 ');
// "1 000 000", "1.000.000", "500 ming", "1,5 mln" -> son. Tushunarsiz bo'lsa 0
export const summa=s=>{s=String(s).trim().toLowerCase().replace(/\s*(so.?m|сум|сўм)$/u,'');let m=/^(\d+(?:[.,]\d+)?)\s*(ming|минг|mln|million|млн|миллион)$/u.exec(s);if(m)return Math.round(+m[1].replace(',','.')*(/^(ming|минг)$/u.test(m[2])?1e3:1e6));return/^\d{1,3}([ .,'\u00a0]?\d{3})*$|^\d+$/.test(s)?+s.replace(/\D/g,''):0};
export function sovga({db,BOT,kim,kalit,his,kal}){
  db.exec(`CREATE TABLE IF NOT EXISTS sovga(id INTEGER PRIMARY KEY AUTOINCREMENT,akk INTEGER NOT NULL REFERENCES akk(id),tur TEXT NOT NULL,qiymat INTEGER NOT NULL,t INTEGER NOT NULL) STRICT;
CREATE INDEX IF NOT EXISTS sovga_akk ON sovga(akk,id);
CREATE TABLE IF NOT EXISTS elon(id INTEGER PRIMARY KEY AUTOINCREMENT,chat INTEGER NOT NULL,xabar INTEGER NOT NULL,matn TEXT NOT NULL,qayer INTEGER NOT NULL,t INTEGER NOT NULL,oxirgi INTEGER NOT NULL DEFAULT 0,yetdi INTEGER NOT NULL DEFAULT 0,yopiq INTEGER NOT NULL DEFAULT 0,xato INTEGER NOT NULL DEFAULT 0,tugadi INTEGER NOT NULL DEFAULT 0) STRICT;`);
  // elon.qayer: 1 Telegram, 2 o'yin ichida, 3 ikkalasi. oxirgi: Telegram'da shu raqamli akkauntgacha yuborildi, server qayta yonsa shu joydan davom etadi
  const q=s=>db.prepare(s),S={akk:q('SELECT * FROM akk WHERE id=?'),hamma:q("SELECT id,nom,oxirgi,json_extract(save,'$.nick') nik,json_extract(save,'$.gid') gid,json_extract(save,'$.money') pul FROM akk"),
    qosh:q('INSERT INTO sovga(akk,tur,qiymat,t) VALUES(?,?,?,?)'),yangi:q('SELECT id,tur,qiymat FROM sovga WHERE akk=? AND id>? ORDER BY id LIMIT 50'),oxir:q('SELECT * FROM sovga WHERE akk=? ORDER BY id DESC LIMIT 5'),
    eQ:q('INSERT INTO elon(chat,xabar,matn,qayer,t,tugadi) VALUES(?,?,?,?,?,?)'),e:q('SELECT * FROM elon WHERE id=?'),eO:q('SELECT id,matn FROM elon WHERE qayer&2 AND t>? ORDER BY id DESC LIMIT 1'),eT:q('SELECT id FROM elon WHERE tugadi=0 AND t>? ORDER BY id'),eS:q('UPDATE elon SET oxirgi=?,yetdi=yetdi+?,yopiq=yopiq+?,xato=xato+? WHERE id=?'),eY:q('UPDATE elon SET tugadi=1 WHERE id=?'),
    keyin:q('SELECT id,tg FROM akk WHERE tg IS NOT NULL AND tg<>? AND id>? ORDER BY id LIMIT 1'),tgS:q('SELECT count(*) n FROM akk WHERE tg IS NOT NULL AND tg<>?'),jami:q('SELECT count(*) n FROM akk')};
  const e=BOT.e,T=(text,callback_data)=>({text:String(text).slice(0,60).toWellFormed(),callback_data}),BEKOR=[T('❌ Bekor qilish','adbekor')],PANEL=[T('🛠 Admin panel','adpanel')];
  // Suhbat holati: bot nimani kutyapti (nik, summa, e'lon matni yoki tasdiq). Diskda turadi: server yangilansa ham suhbat uzilmaydi
  const hol=()=>{try{const h=JSON.parse(BOT.ol('adm'));return h&&Date.now()-h.t<KUTISH?h:null}catch{return null}},qoy=h=>BOT.qoy('adm',h?JSON.stringify({...h,t:Date.now()}):'');
  const korindi=new Map(),onlayn=id=>Date.now()-(korindi.get(id)||0)<15e4; // brauzer har daqiqada so'raydi
  const saqlangan=a=>{try{return JSON.parse(a.save)||{}}catch{return{}}},olgan=(a,s)=>Array.isArray(s.sov)&&s.sov[0]==a.id?+s.sov[1]||0:0,qisqa=s=>String(s??'').slice(0,30);
  // hali o'yinga kirib olinmagan sovg'a mashinalar ham "bor" hisoblanadi
  const mashinalari=(a,s)=>new Set([...(Array.isArray(s.own)?s.own:[]),...S.yangi.all(a.id,olgan(a,s)).filter(x=>x.tur=='mashina').map(x=>x.qiymat)]);
  const nima=(tur,n)=>tur=='pul'?fmt(n)+' so‘m':(MASHINA[n]?.[0]||'mashina')+' mashinasi';
  const panel=()=>[['🛠 <b>Admin panel</b>\nNima qilamiz?',[[T('💵 Pul berish','adnikp'),T('🚗 Mashina berish','adnikm')],[T('📢 Hammaga e’lon yuborish','adelon')],[T('📊 Hisobot','hisob'),T('💰 To‘lovlar','tl')],[T('🔎 Qimmat mashinalar kimda','adqim'),T('🛡 Pul nazorati','adz')],[T('👤 O‘yinchini topish','adnik'),T('🔑 Admin kaliti','adkal')]]]];
  const nikSora=(nega)=>{qoy({q:'nik',nega});return[[`🔎 O‘yinchining <b>nikini</b> yozing.\n\nO‘yinda mashina ustida ko‘rinadigan ism ham, akkaunt nomi ham bo‘ladi. Bosh qismini yozsangiz ham topaman.`,[BEKOR]]]};
  function karta(id,nega){const a=S.akk.get(id);if(!a)return[['Bunday akkaunt yo‘q.',[PANEL]]];qoy(null);if(nega=='p')return pulSora(a.id);if(nega=='m')return mashSora(a.id);
    const s=saqlangan(a),n=olgan(a,s),L=S.oxir.all(a.id);
    return[[`${kimligi(a,s)}${L.length?'\n\n<b>Oxirgi sovg‘alar</b>'+L.map(x=>`\n${x.id<=n?'✅ olgan':'⏳ hali olmagan'}: ${e(nima(x.tur,x.qiymat))}, ${kun(x.t)}`).join(''):''}`,[[T('💵 Pul berish','adp'+a.id),T('🚗 Mashina berish','adm'+a.id)],...his().karta(a.id),[T('🔎 Boshqa o‘yinchi','adnik')],PANEL]]]}
  const kimligi=(a,s=saqlangan(a))=>`👤 Akkaunt: <b>${e(a.nom)}</b>\nO‘yindagi ismi: <b>${e(qisqa(s.nick||s.gid)||'yozilmagan')}</b>${s.raqam?`\nMashina raqami: ${e(qisqa(s.raqam))}`:''}\nPuli: ${fmt(+s.money||0)} so‘m, mashinalari: ${Array.isArray(s.own)?s.own.length:0} ta\nOxirgi kirgan: ${onlayn(a.id)?'🟢 hozir o‘yinda':kun(a.oxirgi)}`;
  // Nik takrorlanishi mumkin (akkaunt nomi esa yagona): bir nechta mos kelsa, egasi ro'yxatdan tanlaydi
  function izla(matn,nega){const k=kalit(matn).slice(0,40);if(!k)return[['Nikni harf yoki raqam bilan yozing.',[BEKOR]]];const L=[];
    for(const a of S.hamma.all()){const n=[kalit(a.nom),kalit(qisqa(a.nik||a.gid))],b=n.includes(k)?0:k.length<2?9:n.some(x=>x.startsWith(k))?1:n.some(x=>x.includes(k))?2:9;if(b<9)L.push([b,a])}
    if(!L.length)return[[`«${e(matn.slice(0,40))}» topilmadi.\n\nNikni tekshirib, qayta yozing. Akkaunt ochmagan (mehmon) o‘yinchiga botdan berib bo‘lmaydi: u o‘yinda bo‘lsa, o‘yin ichidagi admin paneldan bering.`,[BEKOR]]];
    L.sort((x,y)=>x[0]-y[0]||y[1].oxirgi-x[1].oxirgi);const aniq=L.filter(x=>!x[0]);if(aniq.length==1&&!nega||L.length==1&&!nega)return karta(L[0][1].id);
    if(aniq.length==1&&nega)return karta(aniq[0][1].id,nega);
    const M=(aniq.length>1?aniq:L).slice(0,8),qoldi=(aniq.length>1?aniq:L).length-M.length;return[[`${M.length>1?`Bir nechta o‘yinchi mos keldi${qoldi?`, yana ${qoldi} tasi bor: topilmasa, nikni to‘liqroq yozing`:''}. Qaysi biri?`:'Shu o‘yinchimi?'}`,[...M.map(([,a])=>[T(`${onlayn(a.id)?'🟢 ':''}${a.nom}${a.nik&&kalit(qisqa(a.nik))!=kalit(a.nom)?` (o‘yinda ${qisqa(a.nik)})`:''}, ${fmt(a.pul)} so‘m`,'ado'+(nega||'')+a.id)]),BEKOR]]]}
  function pulSora(id){const a=S.akk.get(id);if(!a)return[['Bunday akkaunt yo‘q.',[PANEL]]];qoy({q:'pul',id});const B=SUMMA.map(n=>T(fmt(n),`ads${id}_${n}`));return[[`${kimligi(a)}\n\n💵 Qancha pul beramiz? Tugmani bosing yoki summani yozing (masalan, 2 500 000 yoki 3 mln).`,[B.slice(0,2),B.slice(2,4),B.slice(4),BEKOR]]]}
  function mashSora(id){const a=S.akk.get(id);if(!a)return[['Bunday akkaunt yo‘q.',[PANEL]]];qoy(null);const bor=mashinalari(a,saqlangan(a)),B=MASHINA.map(([n],i)=>[i,n]).filter(([i])=>!bor.has(i)).map(([i,n])=>T(`${n}, ${MASHINA[i][1]?fmt(MASHINA[i][1]):'bepul'}`,`adc${id}_${i}`)),R=[];for(let i=0;i<B.length;i+=2)R.push(B.slice(i,i+2));
    return[[`${kimligi(a)}\n\n${B.length?'🚗 Qaysi mashinani beramiz? Ro‘yxatda faqat unda yo‘q mashinalar turibdi.':'Bu o‘yinchida hamma mashina bor. Pul bersangiz bo‘ladi.'}`,B.length?[...R,BEKOR]:[[T('💵 Pul berish','adp'+id)],PANEL]]]}
  // Tasdiq tugmasi bir martalik: ikki marta bosilsa ham sovg'a bitta bo'ladi
  const kod=()=>randomInt(1e9).toString(36);
  function tasdiq(id,tur,n){const a=S.akk.get(id);if(!a)return[['Bunday akkaunt yo‘q.',[PANEL]]];const k=kod();qoy({q:'ha',k,id,tur,n});return[[`${kimligi(a)}\n\n${tur=='pul'?'💵':'🚗'} Shu o‘yinchiga <b>${e(nima(tur,n))}</b> berilsinmi?`,[[T('✅ Ha, berish','adha'+k)],[T('✏️ O‘zgartirish',(tur=='pul'?'adp':'adm')+id),...BEKOR]]]]}
  async function berish(h){const a=S.akk.get(h.id);if(!a)return[['Bunday akkaunt yo‘q.',[PANEL]]];S.qosh.run(a.id,h.tur,h.n,Date.now());console.log(`sovg'a: akkaunt ${a.id}, ${h.tur} ${h.n}`);
    const b=await BOT.oyinchiga(a.id,`🎁 O‘yin egasi sizga <b>${e(nima(h.tur,h.n))}</b> sovg‘a qildi!\nO‘yinga kirsangiz, akkauntingizga o‘zi qo‘shiladi.`,[[BOT.OYIN]]);
    return[[`✅ <b>${e(a.nom)}</b> ga ${e(nima(h.tur,h.n))} berildi.\n${onlayn(a.id)?'U hozir o‘yinda, bir daqiqa ichida qo‘shiladi.':'O‘yinga kirganda o‘zi qo‘shiladi.'}${b?' Telegram’da ham xabar bordi.':''}`,[[T('💵 Yana pul','adp'+a.id),T('🚗 Yana mashina','adm'+a.id)],[T('👤 Shu o‘yinchi','ado'+a.id),T('🔎 Boshqa o‘yinchi','adnik')],PANEL]]]}
  /* ---------- Qimmat mashinalar tekshiruvi ---------- */
  // Faqat o'qiydi. Pul va mashinalarni brauzer yozadi, shuning uchun ular serverdagi yozuvlar bilan solishtiriladi: boshlang'ich pul, akkaunt sovg'asi,
  // tasdiqlangan to'lovlar, botdan berilgan sovg'alar va taksi buyurtmalari (bittasi eng ko'pi TAKSI so'm). Yetmay qolgani "izohsiz" bo'ladi.
  // O'yin ichidagi admin paneldan berilgan sovg'a serverda yozilmaydi: mashinada save.sovg belgisi qoladi, pulda esa hech narsa qolmaydi. Tuning puli hisobga olinmaydi
  const QIMMAT=[16,17,18],TAKSI=95000,BOSH=200000,OCHISH=500000,KOP=60;
  function qimmat(){const L=[],tol=new Map(q('SELECT akk,sum(pul) j FROM buyurtma WHERE holat=1 GROUP BY akk').all().map(x=>[x.akk,x.j])),sov=new Map();
    for(const x of q('SELECT akk,tur,qiymat FROM sovga').all()){const g=sov.get(x.akk)||sov.set(x.akk,{pul:0,m:new Set()}).get(x.akk);x.tur=='pul'?g.pul+=x.qiymat:g.m.add(x.qiymat)}
    for(const a of q('SELECT id,nom,save,oxirgi,tg IS NOT NULL bot FROM akk WHERE tg IS NULL OR tg<>?').iterate(+BOT.ol('ega')||0)){const s=saqlangan(a),own=[...new Set(Array.isArray(s.own)?s.own:[])],Q=own.filter(i=>QIMMAT.includes(i));if(!Q.length)continue;
      const g=sov.get(a.id)||{pul:0,m:new Set()},bel=new Set(Array.isArray(s.sovg)?s.sovg:[]),t=tol.get(a.id)||0,taksi=Math.max(0,+s.rides||0),pul=Math.max(0,+s.money||0);
      const bot=Q.filter(i=>g.m.has(i)),ich=Q.filter(i=>!g.m.has(i)&&bel.has(i)),ol=Q.filter(i=>!g.m.has(i)&&!bel.has(i));
      const boylik=pul+own.filter(i=>!g.m.has(i)&&!bel.has(i)).reduce((j,i)=>j+(i==15?0:MASHINA[i]?.[1]||0),0),izoh=BOSH+(a.bot?OCHISH:0)+t+g.pul+taksi*TAKSI,farq=Math.max(0,boylik-izoh);
      L.push({a,s,bot,ich,ol,t,g,taksi,pul,farq,tur:ol.length&&farq?0:ich.length?1:2})}
    return L.sort((x,y)=>x.tur-y.tur||y.farq-x.farq)}
  function qimmatRoyx(){const L=qimmat(),n=t=>L.filter(x=>x.tur==t).length,nom=X=>X.map(i=>MASHINA[i][0]).join(', '),B=['⚠️','🎁','✅'];
    const Q=L.slice(0,KOP).map(({a,s,bot,ich,ol,t,g,taksi,pul,farq,tur})=>`\n\n${B[tur]} <b>${e(a.nom)}</b>${kalit(qisqa(s.nick))&&kalit(qisqa(s.nick))!=kalit(a.nom)?` (o‘yinda ${e(qisqa(s.nick))})`:''}${onlayn(a.id)?' 🟢':''}${ol.length?`\nSotib olingan: ${nom(ol)}`:''}${bot.length?`\nBotdan sovg‘a: ${nom(bot)}`:''}${ich.length?`\nO‘yin ichidagi sovg‘a deb belgilangan: ${nom(ich)}`:''}\nPuli ${fmt(pul)}, to‘lovi ${fmt(t)}, sovg‘a puli ${fmt(g.pul)}, taksi ${fmt(taksi)} ta${farq?`\n<b>Izohsiz: ${fmt(farq)} so‘m</b>`:''}`);
    const bosh=`🔎 <b>Qimmat mashinalar</b> (${QIMMAT.map(i=>MASHINA[i][0]).join(', ')})\nJami ${L.length} akkaunt\n⚠️ ${n(0)} ta: to‘lov, sovg‘a va taksi puli yetmaydi\n🎁 ${n(1)} ta: o‘yin ichida siz sovg‘a qilgan deb belgilangan, eslab ko‘ring\n✅ ${n(2)} ta: izohi bor\n\n⚠️ hali aldagan degani emas: o‘yin ichidagi paneldan bergan pulingiz serverda yozilmaydi. Akkauntsiz (mehmon) o‘yinchilar bu ro‘yxatda ko‘rinmaydi.${L.length>KOP?`\nBirinchi ${KOP} tasi ko‘rsatildi.`:''}`;
    const X=[bosh];for(const x of Q)X.at(-1).length+x.length>3800?X.push(x.trim()):X[X.length-1]+=x;const KATTA=L.filter(x=>x.farq>=2e7&&!x.tur||x.farq&&x.tur==1).slice(0,20).map(x=>[T(`↩️ ${x.a.nom}: boshlang‘ich holatga`,'adznol'+x.a.id)]);return X.map((x,i)=>i<X.length-1?[x]:[x,[...KATTA,PANEL]])}
  /* ---------- E'lon ---------- */
  const elonSora=()=>{qoy({q:'elon'});return[['📢 E’lonni shu yerga yuboring: matn, rasm yoki video (tagiga yozuv bilan).\n\nAvval qanday ko‘rinishini ko‘rsataman, siz tasdiqlamaguncha hech kimga ketmaydi.',[BEKOR]]]};
  const oyinMatn=m=>{const s=String(m.text||m.caption||'').replace(/\s+/g,' ').trim(),L=[...s];return(L.length>UZUN?L.slice(0,UZUN-1).join('').trim()+'…':s).toWellFormed()};
  let albom='';
  async function elonKor(m){if(m.media_group_id){if(albom==m.media_group_id)return[];albom=m.media_group_id;return[['Bir nechta rasmni birga yuborib bo‘lmaydi. Bitta rasm yoki bitta video yuboring.',[BEKOR]]]}
    try{await BOT.tg('copyMessage',{chat_id:m.chat.id,from_chat_id:m.chat.id,message_id:m.message_id})}catch(x){if(x.kod!=400)throw x;return[['Bunday xabarni e’lon qilib bo‘lmaydi. Matn, rasm yoki video yuboring.',[BEKOR]]]}
    const k=kod(),matn=oyinMatn(m),n=S.tgS.get(m.chat.id).n;qoy({q:'elonha',k,xabar:m.message_id,chat:m.chat.id,matn});
    return[[`👆 E’lon Telegram’da shunday ko‘rinadi.${matn?`\n\n🎮 O‘yin ichida ekranda chiqadigan yozuv:\n<i>${e(matn)}</i>`:'\n\nYozuvi yo‘q, shuning uchun o‘yin ichida ko‘rsatib bo‘lmaydi.'}\n\n<b>Telegram:</b> botdan akkaunt ochgan ${fmt(n)} kishi\n${matn?'<b>O‘yin:</b> hozir o‘ynayotganlar va 24 soat ichida kirganlar\n':''}\nKimga yuborilsin?`,
      [...(matn?[[T('✅ Hammaga: Telegram va o‘yin','ade3'+k)],[T('✈️ Faqat Telegram','ade1'+k),T('🎮 Faqat o‘yinda','ade2'+k)]]:[[T(`✅ Yuborish: ${fmt(n)} kishiga`,'ade1'+k)]]),[T('✏️ Qayta yozish','adelon'),...BEKOR]]]]}
  function elonBer(h,qayer){const id=Number(S.eQ.run(h.chat,h.xabar,h.matn,qayer,Date.now(),qayer&1?0:1).lastInsertRowid);console.log(`e'lon #${id}, qayer ${qayer}`);if(qayer&1)tarqat();
    return[[`${qayer&2?'🎮 E’lon o‘yinda bir daqiqa ichida ko‘rinadi.':''}${qayer&1?`${qayer&2?'\n':''}✈️ Telegram’da yuborish boshlandi. Tugagach, nechta odamga yetganini yozaman.`:''}`,[PANEL]]]}
  // Telegram'da navbat bilan, soniyasiga 20 tadan kam: Telegram chegarasi 30 ta. Kimga yuborilgani darhol yoziladi, shuning uchun hech kimga ikki marta bormaydi
  let ketdi=0;const kut=ms=>new Promise(r=>setTimeout(r,ms));
  async function tarqat(){if(ketdi)return;ketdi=1;try{for(const{id}of S.eT.all(Date.now()-864e5)){let buzuq='';for(;;){const h=S.e.get(id),a=S.keyin.get(h.chat,h.oxirgi);if(!a)break;let ok=0,yop=0;
        for(let i=0;;i++)try{await BOT.tg('copyMessage',{chat_id:a.tg,from_chat_id:h.chat,message_id:h.xabar});ok=1;break}catch(x){if(x.kod==429&&i<5){await kut((x.kutish||2)*1000);continue}if(x.kod==400&&/message to copy|can't be copied/i.test(x.message))buzuq=1;else if(x.kod==403||x.kod==400)yop=1;else console.error('elon:',x.kod||'tarmoq');break}
        if(buzuq)break;S.eS.run(a.id,ok,yop,ok||yop?0:1,id);await kut(BOT.TEST?1:50)}
      S.eY.run(id);const h=S.e.get(id);console.log(`e'lon #${id} tugadi: ${h.yetdi} yetdi, ${h.yopiq} yopiq, ${h.xato} xato`);
      await BOT.egasiga(`${buzuq?'⚠️ <b>E’lon to‘xtadi</b>: asl xabar o‘chirilgan.':'✅ <b>E’lon Telegram’da yuborildi</b>'}\nYetib bordi: <b>${fmt(h.yetdi)} kishi</b>${h.yopiq?`\nBotni to‘xtatgan: ${fmt(h.yopiq)} kishi`:''}${h.xato?`\nXato sabab bormadi: ${fmt(h.xato)} kishi`:''}`,[PANEL])}}
    catch(x){console.error('elon to‘xtadi:',x.message)}finally{ketdi=0}}
  /* ---------- Bot bilan bog'lanish ---------- */
  // Tugma bosildi. Bu yerga faqat o'yin egasi yetib keladi (bot.js tekshiradi)
  async function tugma(k){let m;if(k=='adpanel'){qoy(null);return panel()}if(k=='adbekor'){qoy(null);return[['Bekor qilindi, hech narsa yuborilmadi.',[PANEL]]]}
    if(m=/^adnik([pm]?)$/.exec(k))return nikSora(m[1]);if(k=='adelon')return elonSora();if(k=='adqim')return qimmatRoyx();if(k.startsWith('adz'))return his().tugma(k);if(k.startsWith('adkal'))return kal.tugma(k);if(m=/^ado([pm]?)(\d+)$/.exec(k))return karta(+m[2],m[1]);if(m=/^adp(\d+)$/.exec(k))return pulSora(+m[1]);if(m=/^adm(\d+)$/.exec(k))return mashSora(+m[1]);
    if(m=/^ads(\d+)_(\d+)$/.exec(k))return SUMMA.includes(+m[2])?tasdiq(+m[1],'pul',+m[2]):[];if((m=/^adc(\d+)_(\d+)$/.exec(k))&&MASHINA[+m[2]]){const a=S.akk.get(+m[1]);return a&&mashinalari(a,saqlangan(a)).has(+m[2])?[['Bu mashina o‘yinchida bor.',[[T('🚗 Boshqa mashina','adm'+a.id)],PANEL]]]:tasdiq(+m[1],'mashina',+m[2])}
    const h=hol();if((m=/^adha(\w+)$/.exec(k))&&h?.q=='ha'&&h.k==m[1]){qoy(null);return berish(h)}if((m=/^ade([123])(\w+)$/.exec(k))&&h?.q=='elonha'&&h.k==m[2]&&(h.matn||m[1]=='1')){qoy(null);return elonBer(h,+m[1])}
    return[['Bu tugma eskirgan yoki allaqachon bosilgan.',[PANEL]]]}
  // Egasi yozgan xabar. null - bot hech narsa kutmayapti, xabar odatdagidek o'qiladi
  async function xabar(m){const t=String(m.text||'').trim();if(t=='/admin'){qoy(null);return panel()}const h=hol();if(!h)return null;if(t.startsWith('/')){qoy(null);return null}
    if(h.q=='elon')return elonKor(m);if(h.q=='nik')return t?izla(t,h.nega):[['Nikni matn qilib yozing.',[BEKOR]]];
    if(h.q=='pul'){const n=summa(t);return n>=1000&&n<=ENG?tasdiq(h.id,'pul',n):[[`Summani raqam bilan yozing: 1 000 dan ${fmt(ENG)} gacha. Masalan, 2 500 000 yoki 3 mln.`,[BEKOR]]]}
    return null}
  BOT.ulashAdmin(tugma,xabar);if(BOT.ega)tarqat();
  return{Y:{
    // Brauzer har daqiqada so'raydi: yangi sovg'alar (faqat akkaunti borga) va oxirgi e'lon (hammaga)
    '/sovga'(m){const o=S.eO.get(Date.now()-OYINDA),j={e:o?[o.id,o.matn]:null};if(!m.token)return j;const a=kim(m);if(a.qur!=m.qur)return j; // akkaunt boshqa qurilmada ochilgan: sovg'ani o'sha oladi
      korindi.set(a.id,Date.now());const n=Array.isArray(m.sov)&&m.sov[0]===a.id&&Number.isSafeInteger(m.sov[1])?m.sov[1]:0;return{...j,id:a.id,ch:kal.chipta(a.id,his().muz(a.id)?null:saqlangan(a)),l:S.yangi.all(a.id,n).map(x=>[x.id,x.tur,x.qiymat])}}}}}
