// Real pulga o'yin puli sotish. Ikki xil ishlaydi:
// 1) Qo'lda (hozirgi holat): o'yinchi oddiy Click/Payme havolasi orqali to'laydi va "To'ladim" ni bosadi. O'yin egasi pul tushganini Click/Payme'da
//    ko'rib, botdagi tugma bilan tasdiqlaydi. Tasdiqlanmaguncha pul berilmaydi. Bot egasiga ulanmagan bo'lsa, sotuv yopiq turadi.
// 2) Avtomatik: Railway'ga CLICK_SECRET yoki PAYME_KEY kiritilsa, to'lovni Click (SHOP API) yoki Payme (Merchant API) ning o'zi tasdiqlaydi.
// To'langan pul saqlangan o'yinga yozilmaydi (brauzer uni har 30 soniyada bosib yozadi). Server faqat akkauntga jami qancha pul
// to'langanini biladi, brauzer esa saqlangan o'yinida qanchasini qo'shganini belgilab boradi va farqini oladi. Shuning uchun pul ikki marta
// qo'shilmaydi va yo'qolmaydi, to'lov qaytarilsa farq manfiy bo'ladi.
import {createHash,timingSafeEqual} from 'node:crypto';
export const NARX=50000,PUL=1000000; // so'm: real narx va o'yinda beriladigan pul
const MUDDAT=43200000; // Payme tranzaksiyasi 12 soatda eskiradi
const E=process.env,NOM={click:'Click',payme:'Payme'},fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
// Oddiy havolalar. Click summasiz va to'lovchisiz ochilmaydi ("Ошибка" chiqadi), shuning uchun ular havolaga qo'shiladi: buyurtma raqami Click'da
// to'lovchi nomi o'rnida ko'rinadi. Payme'da summani o'yinchi o'zi yozadi, shuning uchun u kim to'laganini ham yozadi.
const HAVOLA={click:b=>'https://my.click.uz/services/pay?'+new URLSearchParams({service_id:67740,merchant_id:36134,amount:b.narx.toFixed(2),transaction_param:'ND-'+b.id,return_url:QAYT}),payme:()=>'https://transfer.paycom.uz/691daf807dc4ebb2a645f694'};
const QAYT=process.env.TOLOV_QAYT||'https://namangandrive.uz/tolandi.html';
export function tolov({db,kim,Xato,soni,sana,BOT}){
  db.exec(`CREATE TABLE IF NOT EXISTS buyurtma(id INTEGER PRIMARY KEY AUTOINCREMENT,akk INTEGER NOT NULL REFERENCES akk(id),usul TEXT NOT NULL,narx INTEGER NOT NULL,pul INTEGER NOT NULL,holat INTEGER NOT NULL DEFAULT 0,t INTEGER NOT NULL,tolandi INTEGER,tashqi TEXT,izoh TEXT) STRICT;
CREATE INDEX IF NOT EXISTS buyurtma_akk ON buyurtma(akk,holat);
CREATE TABLE IF NOT EXISTS payme(id TEXT PRIMARY KEY,buyurtma INTEGER NOT NULL REFERENCES buyurtma(id),vaqt INTEGER NOT NULL,yaratildi INTEGER NOT NULL,bajarildi INTEGER NOT NULL DEFAULT 0,bekor INTEGER NOT NULL DEFAULT 0,holat INTEGER NOT NULL DEFAULT 1,sabab INTEGER) STRICT;
CREATE INDEX IF NOT EXISTS payme_b ON payme(buyurtma);`);
  // buyurtma.holat: 0 ochildi, 2 o'yinchi "to'ladim" dedi va tekshiruv kutmoqda, 1 to'landi, -1 rad etildi, bekor qilindi yoki qaytarildi
  const q=s=>db.prepare(s),S={qosh:q('INSERT INTO buyurtma(akk,usul,narx,pul,t) VALUES(?,?,?,?,?)'),ol:q('SELECT * FROM buyurtma WHERE id=?'),jami:q('SELECT coalesce(sum(pul),0) j FROM buyurtma WHERE akk=? AND holat=1'),
    tola:q('UPDATE buyurtma SET holat=1,tolandi=?,tashqi=? WHERE id=? AND holat<>1'),bekor:q('UPDATE buyurtma SET holat=-1 WHERE id=?'),nom:q('SELECT nom FROM akk WHERE id=?'),oxirgi:q('SELECT id,holat FROM buyurtma WHERE akk=? AND holat<>0 ORDER BY id DESC LIMIT 1'),ochiq:q('SELECT id FROM buyurtma WHERE akk=? AND usul=? AND holat=0 ORDER BY id DESC LIMIT 1'),dedi:q('UPDATE buyurtma SET holat=2,izoh=?,t=? WHERE id=? AND holat=0'),
    kutS:q('SELECT count(*) n FROM buyurtma WHERE akk=? AND holat=2'),radS:q('SELECT count(*) n FROM buyurtma WHERE akk=? AND holat=-1 AND t>?'),royx:q('SELECT * FROM buyurtma WHERE holat=2 ORDER BY t LIMIT 10'),kutJ:q('SELECT count(*) n FROM buyurtma WHERE holat=2'),savdo:q('SELECT count(*) n,coalesce(sum(narx),0) s FROM buyurtma WHERE holat=1'),
    p:q('SELECT * FROM payme WHERE id=?'),pB:q('SELECT * FROM payme WHERE buyurtma=? AND holat=1'),pQ:q('INSERT INTO payme(id,buyurtma,vaqt,yaratildi) VALUES(?,?,?,?)'),pOk:q('UPDATE payme SET holat=2,bajarildi=? WHERE id=?'),pY:q('UPDATE payme SET holat=?,bekor=?,sabab=? WHERE id=?'),pR:q('SELECT p.*,b.narx FROM payme p JOIN buyurtma b ON b.id=p.buyurtma WHERE p.vaqt BETWEEN ? AND ? ORDER BY p.vaqt')};
  const bir=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
  const teng=(a,b)=>{const h=s=>createHash('sha256').update(String(s)).digest();return timingSafeEqual(h(a),h(b))};
  const avto=()=>[...(E.CLICK_SERVICE_ID&&E.CLICK_MERCHANT_ID&&E.CLICK_SECRET?['click']:[]),...(E.PAYME_ID&&E.PAYME_KEY?['payme']:[])],usullar=()=>['click','payme'].filter(u=>avto().includes(u)||BOT.ega);
  const havola=b=>!avto().includes(b.usul)?HAVOLA[b.usul](b):b.usul=='click'?'https://my.click.uz/services/pay?'+new URLSearchParams({service_id:E.CLICK_SERVICE_ID,merchant_id:E.CLICK_MERCHANT_ID,amount:b.narx.toFixed(2),transaction_param:b.id,return_url:QAYT}):
    (E.PAYME_HOST||'https://checkout.paycom.uz')+'/'+Buffer.from(`m=${E.PAYME_ID};ac.order_id=${b.id};a=${b.narx*100};l=uz;c=${QAYT}`).toString('base64');
  const kun=t=>new Date(t+5*36e5).toISOString().slice(5,16).replace(/(\d+)-(\d+)T/,'$2.$1 '); // Toshkent vaqti
  const matn=b=>`Buyurtma: <b>#${b.id}</b>\nAkkaunt: <b>${BOT.e(S.nom.get(b.akk)?.nom)}</b>\nTo‘lov: <b>${fmt(b.narx)} so‘m</b>, ${NOM[b.usul]}${b.izoh?`\nTo‘lagan: <b>${BOT.e(b.izoh)}</b>`:avto().includes(b.usul)?'':`\nClick’da to‘lovchi: <b>ND-${b.id}</b>`}\nVaqti: ${kun(b.t)}`;
  const yubor=(...x)=>{for(const p of x)Promise.resolve(p).catch(e=>console.error('tolov xabari',e))};
  // avtomatik to'lov haqida xabar
  const ayt=(b,qaytdi)=>yubor(BOT.egasiga((qaytdi?'↩️ <b>To‘lov qaytarildi</b>\n':'✅ <b>To‘lov tushdi</b>\n')+matn(b)),BOT.oyinchiga(b.akk,qaytdi?`↩️ #${b.id} to‘lovingiz qaytarildi.`:`✅ To‘lovingiz qabul qilindi: o‘yinda +${fmt(b.pul)} so‘m.`));
  const TUG=b=>[[{text:'✅ Pul tushdi',callback_data:'tlha'+b.id},{text:'❌ Tushmadi',callback_data:'tlyoq'+b.id}]];
  const SAVOL='💰 <b>To‘lovni tekshiring</b>\n',ESLAT=b=>`\n\n${NOM[b.usul]} hisobingizga pul tushganini ko‘ring, keyin tasdiqlang. O‘yinchi pul to‘lamay ham «To‘ladim» ni bosishi mumkin.`;
  // Botdagi tugmalar, faqat o'yin egasidan keladi: [[matn, tugmalar]]
  BOT.ulash(k=>{const m=/^tl(ha|yoq)(\d+)$/.exec(k);if(!m){const L=S.royx.all(),j=S.savdo.get(),n=S.kutJ.get().n;return[[`💰 Jami sotilgan: ${j.n} ta, ${fmt(j.s)} so‘m\nTekshiruv kutayotgan: ${n} ta${n>L.length?`, eng eski ${L.length} tasi quyida`:''}`],...L.map(b=>[SAVOL+matn(b),TUG(b)])]}
    const b=S.ol.get(+m[2]);if(!b)return[['Bunday buyurtma yo‘q.']];
    if(avto().includes(b.usul))return[[`Bu to‘lovni ${NOM[b.usul]} o‘zi tasdiqlaydi.`]];
    if(m[1]=='ha'){if(!S.tola.run(Date.now(),null,b.id).changes)return[[`#${b.id} allaqachon tasdiqlangan.`]];yubor(BOT.oyinchiga(b.akk,`✅ To‘lovingiz tasdiqlandi: o‘yinda +${fmt(b.pul)} so‘m.`));return[[`✅ #${b.id} tasdiqlandi, ${BOT.e(S.nom.get(b.akk)?.nom)} ga ${fmt(b.pul)} so‘m o‘yin puli berildi.`,[[{text:'↩️ Xato bosdim, qaytarib olish',callback_data:'tlyoq'+b.id}]]]]}
    if(b.holat==-1)return[[`#${b.id} allaqachon rad etilgan.`,[[{text:'✅ Baribir tasdiqlash',callback_data:'tlha'+b.id}]]]];S.bekor.run(b.id);
    yubor(BOT.oyinchiga(b.akk,b.holat==1?`↩️ #${b.id} to‘lovi bekor qilindi, berilgan o‘yin puli qaytarib olindi.`:`❌ #${b.id} to‘lovi topilmadi, shuning uchun o‘yin puli berilmadi.`));return[[`❌ #${b.id} rad etildi${b.holat==1?', berilgan o‘yin puli qaytarib olinadi':''}.`,[[{text:'✅ Baribir tasdiqlash',callback_data:'tlha'+b.id}]]]]});
  // Brauzer so'rovlari
  const Y={
    '/tolov/holat'(m){const j={usul:usullar(),narx:NARX,pul:PUL};if(!m.token)return j;const a=kim(m);const o=S.oxirgi.get(a.id);return{...j,id:a.id,jami:S.jami.get(a.id).j,oxirgi:o?[o.id,o.holat]:null}},
    '/tolov/och'(m){const a=kim(m);if(!usullar().includes(m.usul))throw new Xato(400,'Bu to‘lov usuli hozir ishlamayapti.');if(soni('t'+a.id)>=20)throw new Xato(429,'Juda ko‘p urinish bo‘ldi. Bir soatdan keyin qayta urinib ko‘ring.');sana('t'+a.id,36e5);
      const qol=!avto().includes(m.usul),id=qol&&S.ochiq.get(a.id,m.usul)?.id||Number(S.qosh.run(a.id,m.usul,NARX,PUL,Date.now()).lastInsertRowid);return{buyurtma:id,havola:havola(S.ol.get(id)),qol}},
    // Qo'lda tekshiriladigan to'lov: o'yinchi to'laganini aytadi, egasiga tugmali xabar boradi
    '/tolov/toladim'(m){const a=kim(m),b=S.ol.get(Number.isSafeInteger(m.buyurtma)?m.buyurtma:0),izoh=String(m.izoh??'').replace(/\s+/g,' ').trim().slice(0,40);if(!b||b.akk!=a.id||avto().includes(b.usul))throw new Xato(404,'Bunday buyurtma yo‘q.');
      if(b.holat==2)return{};if(b.holat)throw new Xato(409,'Bu buyurtma yopilgan. Oynani qayta oching.');if(b.usul=='payme'&&izoh.length<3)throw new Xato(400,'Kim to‘laganini yozing: ism yoki kartaning oxirgi 4 raqami.');
      if(S.kutS.get(a.id).n>=2)throw new Xato(429,'Oldingi to‘lovlaringiz hali tekshirilmoqda. Tasdiqlanishini kuting.');if(S.radS.get(a.id,Date.now()-864e5).n>=3)throw new Xato(429,'Bugun bir nechta to‘lovingiz topilmadi. Ertaga qayta urinib ko‘ring.');
      S.dedi.run(b.usul=='payme'?izoh:null,Date.now(),b.id);const y=S.ol.get(b.id);yubor(BOT.egasiga(SAVOL+matn(y)+ESLAT(y),TUG(y)));return{}}};
  const raqam=v=>/^\d{1,15}$/.test(String(v??''))?Number(v):0;
  // Click: 0 - tayyorlash, 1 - yakunlash. Imzo maxfiy kalit bilan tekshiriladi
  function click(tana){const m=Object.fromEntries(new URLSearchParams(tana)),ber=(error,error_note,q)=>({click_trans_id:raqam(m.click_trans_id),merchant_trans_id:m.merchant_trans_id??'',...q,error,error_note});
    if(!avto().includes('click'))return ber(-8,'Not configured');
    const oxiri=m.action=='1';if(m.action!='0'&&!oxiri)return ber(-3,'Action not found');
    for(const k of['click_trans_id','service_id','merchant_trans_id','amount','sign_time','sign_string',...(oxiri?['merchant_prepare_id']:[])])if(!m[k])return ber(-8,'Error in request');
    const imzo=createHash('md5').update(m.click_trans_id+m.service_id+E.CLICK_SECRET+m.merchant_trans_id+(oxiri?m.merchant_prepare_id:'')+m.amount+m.action+m.sign_time).digest('hex');
    if(m.service_id!=E.CLICK_SERVICE_ID||!teng(imzo,m.sign_string.toLowerCase()))return ber(-1,'SIGN CHECK FAILED');
    const b=S.ol.get(raqam(m.merchant_trans_id));if(!b||b.usul!='click')return ber(-5,'Order does not exist');
    if(oxiri&&m.merchant_prepare_id!=String(b.id))return ber(-6,'Transaction does not exist');
    if(Number(m.amount)!==b.narx)return ber(-2,'Incorrect parameter amount');if(b.holat==1)return ber(-4,'Already paid');if(b.holat==-1)return ber(-9,'Transaction cancelled');
    if(!oxiri)return ber(Number(m.error)<0?-9:0,Number(m.error)<0?'Transaction cancelled':'Success',{merchant_prepare_id:b.id});
    if(Number(m.error)<0){S.bekor.run(b.id);return ber(-9,'Transaction cancelled')}
    if(!S.tola.run(Date.now(),m.click_trans_id,b.id).changes)return ber(-4,'Already paid');ayt(b);return ber(0,'Success',{merchant_confirm_id:b.id})}
  // Payme: JSON-RPC, javob kodi doim 200, summa tiyinda
  class PX extends Error{constructor(kod,uz,ru,en,data){super(en);this.j={code:kod,message:{uz,ru,en},...(data?{data}:{})}}}
  const X={sum:()=>new PX(-31001,'Summa noto‘g‘ri','Неверная сумма','Incorrect amount'),yoq:()=>new PX(-31003,'Tranzaksiya topilmadi','Транзакция не найдена','Transaction not found'),bol:()=>new PX(-31008,'Amalni bajarib bo‘lmaydi','Невозможно выполнить операцию','Unable to perform the operation'),
    akk:()=>new PX(-31050,'Buyurtma topilmadi','Заказ не найден','Order not found','order_id'),tol:()=>new PX(-31051,'Buyurtma allaqachon yopilgan','Заказ уже закрыт','Order is already closed','order_id'),huq:()=>new PX(-32504,'Huquq yetarli emas','Недостаточно привилегий','Insufficient privilege')};
  const buyT=p=>{const b=S.ol.get(raqam(p.account?.order_id));if(!b||b.usul!='payme')throw X.akk();if(p.amount!==b.narx*100)throw X.sum();if(b.holat)throw X.tol();return b};
  const eski=t=>{if(t.holat==1&&Date.now()-t.vaqt>MUDDAT){S.pY.run(-1,Date.now(),4,t.id);return true}return false};
  const top=p=>{const t=typeof p.id=='string'&&S.p.get(p.id);if(!t)throw X.yoq();return t};
  const kor=t=>({create_time:t.yaratildi,perform_time:t.bajarildi,cancel_time:t.bekor,transaction:String(t.buyurtma),state:t.holat,reason:t.sabab});
  const P={CheckPerformTransaction(p){buyT(p);return{allow:true}},
    CreateTransaction(p){if(typeof p.id!='string'||!Number.isSafeInteger(p.time))throw X.bol();let t=S.p.get(p.id);if(t){if(t.holat!=1||eski(t))throw X.bol()}else{const b=buyT(p),o=S.pB.get(b.id);if(o&&!eski(o))throw X.bol();if(Date.now()-p.time>MUDDAT)throw X.bol();S.pQ.run(p.id,b.id,p.time,Date.now());t=S.p.get(p.id)}return{create_time:t.yaratildi,transaction:String(t.buyurtma),state:1}},
    PerformTransaction(p){let t=top(p);if(t.holat==1){if(eski(t))throw X.bol();const n=Date.now();const ok=bir(()=>{if(!S.tola.run(n,t.id,t.buyurtma).changes)return false;S.pOk.run(n,t.id);return true});if(!ok)throw X.bol();ayt(S.ol.get(t.buyurtma));t=S.p.get(t.id)}else if(t.holat!=2)throw X.bol();return{transaction:String(t.buyurtma),perform_time:t.bajarildi,state:2}},
    // to'lov egasi pulni Payme kabinetidan qaytarsa, o'yindagi pul ham qaytib olinadi
    CancelTransaction(p){let t=top(p);if(t.holat>0){const oldin=t.holat;bir(()=>{S.pY.run(-oldin,Date.now(),Number.isInteger(p.reason)?p.reason:null,t.id);if(oldin==2)S.bekor.run(t.buyurtma)});if(oldin==2)ayt(S.ol.get(t.buyurtma),true);t=S.p.get(t.id)}return{transaction:String(t.buyurtma),cancel_time:t.bekor,state:t.holat}},
    CheckTransaction(p){return kor(top(p))},
    GetStatement(p){return{transactions:S.pR.all(Number(p.from)||0,Number(p.to)||0).map(t=>({id:t.id,time:t.vaqt,amount:t.narx*100,account:{order_id:String(t.buyurtma)},...kor(t)}))}}};
  function payme(tana,r){let m=null,id=null;try{
      if(!E.PAYME_KEY||!teng(Buffer.from(String(r.headers.authorization||'').replace(/^\s*Basic\s+/i,''),'base64').toString(),'Paycom:'+E.PAYME_KEY)){try{id=JSON.parse(tana)?.id??null}catch{}throw X.huq()}
      try{m=JSON.parse(tana)}catch{throw new PX(-32700,'JSON xato','Ошибка разбора JSON','Parse error')}id=m?.id??null;
      if(typeof m?.method!='string'||!m.params||typeof m.params!='object')throw new PX(-32600,'So‘rov noto‘g‘ri','Неверный запрос','Invalid request');
      if(!Object.hasOwn(P,m.method))throw new PX(-32601,'Usul topilmadi','Метод не найден','Method not found',m.method);
      return{jsonrpc:'2.0',id,result:P[m.method](m.params)}}
    catch(e){if(!(e instanceof PX)){console.error('payme',e);e=new PX(-32400,'Ichki xato','Внутренняя ошибка','Internal error')}return{jsonrpc:'2.0',id,error:e.j}}}
  // Click xatosida istisno chiqsa, server 500 qaytaradi va Click so'rovni qayta yuboradi
  return{Y,xom:{'/tolov/click':click,'/tolov/payme':payme}}}
