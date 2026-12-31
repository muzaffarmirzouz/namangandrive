// Namangan Drive: akkauntlar serveri. O'yinchining puli, mashinalari va boshqa yutuqlari shu yerda doimiy saqlanadi.
// O'yin serveridan (server/) alohida turadi: buni yangilash o'ynayotganlarni uzib qo'ymaydi.
// Parol ochiq saqlanmaydi (scrypt), kirish kalitining (token) ham faqat xeshi saqlanadi.
import http from 'node:http';
import {createHash,randomBytes,randomInt,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {makeBot} from './bot.js';
import {tolov} from './tolov.js';
import {sovga,MASHINA} from './sovga.js';
import {hisob} from './hisob.js';
import {kalitlar} from './kalit.js';
import {uzb} from './uzb.js';
const PORT=process.env.PORT||8090,DIR=process.env.RAILWAY_VOLUME_MOUNT_PATH||process.env.BAZA||'./baza',KATTA=16000,QURILMA=10;
// diskka ulanmagan bo'lsa, akkauntlar keyingi yangilanishda o'chib ketardi: bunday holda umuman ishga tushmaydi
if(process.env.RAILWAY_ENVIRONMENT_ID&&!process.env.RAILWAY_VOLUME_MOUNT_PATH){console.error('Disk (volume) ulanmagan');process.exit(1)}
const ORIGINS=(process.env.ORIGINS||'https://namangandrive.uz,https://www.namangandrive.uz,http://namangandrive.uz,http://www.namangandrive.uz').split(',').map(s=>s.trim());
mkdirSync(DIR,{recursive:true});const db=new DatabaseSync(DIR+'/akkaunt.db');
db.exec(`PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA busy_timeout=5000;PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS akk(id INTEGER PRIMARY KEY,kalit TEXT NOT NULL UNIQUE,nom TEXT NOT NULL,tuz BLOB NOT NULL,xesh BLOB NOT NULL,save TEXT,qur TEXT,t INTEGER NOT NULL DEFAULT 0,ochilgan INTEGER NOT NULL,oxirgi INTEGER NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS sessiya(xesh BLOB PRIMARY KEY,akk INTEGER NOT NULL REFERENCES akk(id) ON DELETE CASCADE,t INTEGER NOT NULL) STRICT;
CREATE INDEX IF NOT EXISTS sessiya_akk ON sessiya(akk);`);
const q=s=>db.prepare(s),S={
  nom:q('SELECT * FROM akk WHERE kalit=?'),qosh:q('INSERT INTO akk(kalit,nom,tuz,xesh,save,qur,t,ochilgan,oxirgi) VALUES(?,?,?,?,?,?,?,?,?)'),
  ses:q('SELECT a.* FROM sessiya s JOIN akk a ON a.id=s.akk WHERE s.xesh=?'),sesQ:q('INSERT INTO sessiya(xesh,akk,t) VALUES(?,?,?)'),sesT:q('UPDATE sessiya SET t=? WHERE xesh=?'),sesY:q('DELETE FROM sessiya WHERE xesh=?'),
  sesE:q('DELETE FROM sessiya WHERE akk=? AND xesh NOT IN (SELECT xesh FROM sessiya WHERE akk=? ORDER BY t DESC LIMIT ?)'),sesH:q('DELETE FROM sessiya WHERE akk=?'),
  yoz:q('UPDATE akk SET save=?,t=?,oxirgi=? WHERE id=?'),egasi:q('UPDATE akk SET qur=?,t=0,oxirgi=? WHERE id=?'),parol:q('UPDATE akk SET tuz=?,xesh=? WHERE id=?')};
class Xato extends Error{constructor(kod,s,qosh){super(s);this.kod=kod;this.qosh=qosh}}
const sha=s=>createHash('sha256').update(s).digest(),scr=promisify(scrypt),xeshla=(p,tuz)=>scr(p.normalize('NFKC'),tuz,32);
// Nom katta-kichik harf, bo'sh joy va tutuq belgisiga qaramaydi: "O‘tkir 07" bilan "otkir07" bitta akkaunt
const kalit=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const nomi=s=>{const n=String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} ._'‘’-]/gu,'').replace(/\s+/g,' ').trim(),k=[...kalit(n)].length;if(k<3||[...n].length>20)throw new Xato(400,'Nom 3 tadan 20 tagacha harf yoki raqam bo‘lsin.');return n};
// band nom o'rniga uchta bo'sh nom: Ali -> Ali07, Ali52, Ali318
const bosh=n=>{const a=[...n].slice(0,16).join('').trim(),L=[];for(let i=0;i<40&&L.length<3;i++){const x=a+(i<12?String(randomInt(1,100)).padStart(2,'0'):randomInt(100,10000));if(!L.includes(x)&&!S.nom.get(kalit(x)))L.push(x)}return L};
const parolT=s=>{if(typeof s!='string'||s.length<6||s.length>100)throw new Xato(400,'Parol kamida 6 ta belgi bo‘lsin.');return s};
const qurT=s=>{if(typeof s!='string'||!/^[a-z0-9-]{8,40}$/i.test(s))throw new Xato(400,'So‘rov noto‘g‘ri.');return s};
const saveT=s=>{if(!s||typeof s!='object'||Array.isArray(s)||!Array.isArray(s.own)||!s.own.every(i=>Number.isInteger(i)&&i>=0&&i<100)||typeof s.money!='number'||!(s.money>=0))throw new Xato(400,'So‘rov noto‘g‘ri.');s.money=Math.min(9999999999,Math.round(s.money));const j=JSON.stringify(s);if(j.length>KATTA)throw new Xato(413,'Ma’lumot juda katta.');return j};
const vaqt=t=>Number.isSafeInteger(t)&&t>0?t:0;
// Urinishlar chegarasi. Bitta manzil ortida klub yoki mobil tarmoqdagi ko'p odam bo'lishi mumkin, shuning uchun manzil bo'yicha chegara kengroq
const U=new Map();setInterval(()=>{const n=Date.now();for(const[k,v]of U)if(v.t<n)U.delete(k)},60000).unref();
const soni=k=>{const v=U.get(k);return v&&v.t>Date.now()?v.n:0},sana=(k,ms)=>{const v=U.get(k),n=Date.now();if(v&&v.t>n)v.n++;else U.set(k,{n:1,t:n+ms})};
const kop=()=>{throw new Xato(429,'Juda ko‘p urinish bo‘ldi. 10 daqiqadan keyin qayta urinib ko‘ring.')};
// parol xeshi og'ir ish: navbat uzayib ketsa, yangisi olinmaydi
let band=0;const og=async f=>{if(band>40)throw new Xato(503,'Server band, birozdan keyin qayta urinib ko‘ring.');band++;try{return await f()}finally{band--}};
const SOVGA=500000; // bot orqali yangi akkaunt ochganlarga beriladigan o'yin puli
const yangiParol=async id=>{const H='abcdefghjkmnpqrstuvwxyz23456789',p=Array.from({length:8},()=>H[randomInt(H.length)]).join(''),tuz=randomBytes(16),x=await og(()=>xeshla(p,tuz));S.parol.run(tuz,x,id);S.sesH.run(id);return p};
const BOT=makeBot({db,parolla:yangiParol,sovga:SOVGA});
const KAL=kalitlar({BOT,asl:process.env.ADMIN_XESH||'68ef61f71d2355b25948ebd46fe4114fb9a693e8af923f0592158bf67e1d9653'}),adminmi=KAL.adminmi; // asl: birinchi admin kalitining xeshi, server/oyin.js da ham bor
const token=id=>{const t=randomBytes(24).toString('base64url');S.sesQ.run(sha(t),id,Date.now());S.sesE.run(id,id,QURILMA);return t};
const kim=m=>{const a=typeof m.token=='string'&&S.ses.get(sha(m.token));if(!a)throw new Xato(401,'Akkauntga qayta kiring.');return a};
const tuzY=randomBytes(16),oqi=a=>a.save?JSON.parse(a.save):null;
let HIS=null; // pul hisobi (hisob.js)
const UZB=uzb({db,kim,Xato,soni,sana}),raqamli=(id,s)=>{const n=UZB.ega(id);if(s&&(n||s.uzb))s.uzb=n;return s}; // saqlangan holatdagi UZB raqami doim ro'yxatdagi bilan bir xil
// Saqlashdan oldin hisobga solinadi. true: bir qismi chetga olindi, brauzer serverdagi holatni qayta o'qishi kerak
// Server tanimaydigan mashina: yangi mashina qo'shilganda server bir-ikki daqiqa orqada bo'lishi mumkin, brauzer keyinroq qayta yuboradi
const tanish=s=>{if(s.own.some(i=>!MASHINA[i]))throw new Xato(503,'Server yangilanmoqda, birozdan keyin qayta urinib ko‘ring.')},chip=(id,s)=>KAL.chipta(id,HIS.muz(id)?null:s);
const yozish=(a,m,n)=>{saveT(m.save);tanish(m.save);raqamli(a.id,m.save);const k=HIS.tekshir(a,m.save,n);if(k!==2)S.yoz.run(saveT(m.save),vaqt(m.t),n,a.id);return k};
const Y={
  async '/ochish'(m,ip){const n=nomi(m.nom),k=kalit(n),p=parolT(m.parol),d=qurT(m.qur),bor=()=>{if(S.nom.get(k))throw new Xato(409,'Bu nom band. Bo‘sh nomlardan birini tanlang yoki boshqasini yozing. Bu sizning akkauntingiz bo‘lsa, «Akkauntim bor» orqali kiring.',{taklif:bosh(n)})};
    saveT(m.save);tanish(m.save);if(soni('o'+ip)>=60||soni('k'+ip)>=40)kop();bor();
    // bot ishlayotgan bo'lsa, kodsiz akkaunt ochilmaydi: bitta Telegram bilan bitta akkaunt, sovg'a puli ham bir marta
    const kodT=()=>{if(!BOT.faol)return null;if(!m.kod)throw new Xato(428,'Telegram botdan olingan kodni kiriting. Kod joyi ko‘rinmasa, sahifani yangilang.',{bot:BOT.nomi});const r=BOT.kod(m.kod);if(!r){sana('k'+ip,6e5);throw new Xato(403,'Kod noto‘g‘ri yoki eskirgan. Botdan yangisini oling.')}const a=BOT.bormi(r.tg);if(a)throw new Xato(409,`Bu Telegram bilan «${a}» akkaunti ochilgan. «Akkauntim bor» orqali kiring.`);return r};
    const k0=kodT();if(k0&&await BOT.chiqqan(k0.tg))throw new Xato(403,`Avval Telegram’da ${BOT.kanal} kanaliga obuna bo‘ling.`);const tuz=randomBytes(16),x=await og(()=>xeshla(p,tuz));bor();const kd=kodT(),sov=kd?SOVGA:0;sana('o'+ip,36e5);
    const ush=HIS.yangi(m.save);const t=Date.now(),id=Number(S.qosh.run(k,n,tuz,x,saveT({...m.save,uzb:0,money:m.save.money+sov}),d,vaqt(m.t),t,t).lastInsertRowid);BOT.ochildi(id,n,kd);HIS.yangiYoz(id,ush,t);return{token:token(id),nom:n,sovga:sov}},
  async '/kir'(m,ip){const k=kalit(m.nom).slice(0,40),p=typeof m.parol=='string'?m.parol.slice(0,100):'',d=qurT(m.qur);if(soni('n'+k+ip)>=8||soni('n'+k)>=60||soni('i'+ip)>=100)kop();
    const a=S.nom.get(k),x=await og(()=>xeshla(p,a?a.tuz:tuzY));if(!a||!timingSafeEqual(x,a.xesh)){for(const u of['n'+k+ip,'n'+k,'i'+ip])sana(u,6e5);throw new Xato(403,'Nom yoki parol noto‘g‘ri.')}
    U.delete('n'+k+ip);S.egasi.run(d,Date.now(),a.id);return{token:token(a.id),nom:a.nom,save:raqamli(a.id,oqi(S.nom.get(k)))}},
  // Sahifa ochilganda. Shu qurilmada yuborilmay qolgan o'zgarish bo'lsa va akkaunt boshqa joyda ochilmagan bo'lsa, u qabul qilinadi
  '/davom'(m){const a=kim(m),d=qurT(m.qur),n=Date.now(),oz=a.qur==d;if(oz&&m.save&&vaqt(m.t)>=a.t&&!HIS.muz(a.id))yozish(a,m,n);else if(!oz)S.egasi.run(d,n,a.id);S.sesT.run(n,sha(m.token));const s=raqamli(a.id,oqi(S.nom.get(a.kalit)));return{nom:a.nom,save:s,almash:!oz,ch:chip(a.id,s)}},
  '/saqla'(m){const a=kim(m),d=qurT(m.qur);saveT(m.save);if(a.qur!=d)throw new Xato(409,'Akkaunt boshqa qurilmada ochildi.');if(HIS.muz(a.id))throw new Xato(409,'Akkaunt to‘xtatib qo‘yilgan.',{tekshir:1,muz:1});if(vaqt(m.t)>=a.t&&yozish(a,m,Date.now()))throw new Xato(409,'Pulingiz tekshirilmoqda.',{tekshir:1});return{ch:chip(a.id,m.save)}},
  '/chiq'(m){if(typeof m.token=='string')S.sesY.run(sha(m.token));return{}},
  // O'yin egasi parolini unutgan o'yinchiga yangi parol beradi; eski qurilmalardagi kirishlar bekor bo'ladi
  async '/tiklash'(m,ip){if(soni('a'+ip)>=6)kop();if(!adminmi(m.kalit)){sana('a'+ip,6e5);throw new Xato(403,'Admin kaliti to‘g‘ri kelmadi.')}const a=S.nom.get(kalit(m.nom));if(!a)throw new Xato(404,'Bunday akkaunt yo‘q.');
    return{nom:a.nom,parol:await yangiParol(a.id)}},
  // O'yin egasini botga ulash: bir martalik havola, 15 daqiqa ishlaydi
  '/ega'(m,ip){if(soni('a'+ip)>=6)kop();if(!adminmi(m.kalit)){sana('a'+ip,6e5);throw new Xato(403,'Admin kaliti to‘g‘ri kelmadi.')}if(!process.env.BOT_TOKEN)throw new Xato(503,'Bot hali ulanmagan: Railway’da BOT_TOKEN yo‘q.');return{havola:BOT.egaHavola()}},
  // O'yin ichidagi admin panel bergan sovg'a hisobga yoziladi
  '/ruxsat'(m,ip){if(soni('a'+ip)>=6)kop();if(!adminmi(m.kalit)){sana('a'+ip,6e5);throw new Xato(403,'Admin kaliti to‘g‘ri kelmadi.')}return HIS.ruxsat(m,typeof m.token=='string'?S.ses.get(sha(m.token)):null,KAL.versiya())},
  // O'yin serveri xabar beradi: admin kaliti bilan panelga kirildi
  '/adminkir'(m,ip){if(soni('a'+ip)>=30)kop();if(!adminmi(m.kalit)){sana('a'+ip,6e5);throw new Xato(403,'Yo‘q')}KAL.kirdi(m.nik);return{}}};
const TOLOV=tolov({db,kim,Xato,soni,sana,BOT});const SOV=sovga({db,BOT,kim,kalit,his:()=>HIS,kal:KAL});HIS=hisob({db,BOT,MASHINA,kalit,ochish:SOVGA,kal:KAL,uzb:UZB});Object.assign(Y,TOLOV.Y,SOV.Y,UZB.Y,{
  // raqam berilsa, narxi hisobga qarz bo'lib yoziladi: brauzer pulini to'lamasa, u izohsiz o'sish bo'lib ko'rinadi
  '/uzb'(m){const a=kim(m);if(HIS.muz(a.id))throw new Xato(403,'Akkaunt to‘xtatib qo‘yilgan.');const e=UZB.ega(a.id),j=UZB.Y['/uzb'](m);if(UZB.ega(a.id)!=e)HIS.qarz(a.id,350000);return j}});
const srv=http.createServer((r,w)=>{const o=r.headers.origin||'',ruxsat=ORIGINS.includes('*')||ORIGINS.includes(o),ber=(k,j)=>{if(w.headersSent)return;w.writeHead(k,{'content-type':'application/json','cache-control':'no-store',vary:'origin',...(ruxsat&&o?{'access-control-allow-origin':o}:{})});w.end(JSON.stringify(j))};
  if(r.method=='GET'&&r.url=='/kalit')return ber(200,KAL.ochiq());if(r.method=='GET')return ber(200,{ok:true,bot:BOT.faol?BOT.nomi:'',sovga:BOT.faol?SOVGA:0});const xom=Object.hasOwn(TOLOV.xom,r.url)?TOLOV.xom[r.url]:null,f=Object.hasOwn(Y,r.url)?Y[r.url]:null;if(r.method!='POST'||!f&&!xom){r.resume();return ber(404,{xato:'Yo‘q'})}if(!ruxsat&&!xom&&r.url!='/adminkir'){r.resume();return ber(403,{xato:'Ruxsat yo‘q'})}
  const B=[];let n=0;r.on('error',()=>{});r.on('data',b=>{n+=b.length;if(n<=KATTA*4)B.push(b)});r.on('end',async()=>{try{if(n>KATTA*4)throw new Xato(413,'Ma’lumot juda katta.');if(xom)return ber(200,xom(Buffer.concat(B).toString(),r));let m;try{m=JSON.parse(Buffer.concat(B))}catch{}if(!m||typeof m!='object')throw new Xato(400,'So‘rov noto‘g‘ri.');
    ber(200,await f(m,String(r.headers['x-real-ip']||r.socket.remoteAddress)))}catch(e){if(!(e instanceof Xato))console.error(r.url,e);ber(e.kod||500,{...e.qosh,xato:e instanceof Xato?e.message:'Serverda xato bo‘ldi. Birozdan keyin qayta urinib ko‘ring.'})}})});
srv.listen(PORT,'0.0.0.0',()=>console.log('akkaunt serveri tayyor',PORT));
for(const s of['SIGTERM','SIGINT'])process.on(s,()=>{srv.close(()=>{db.close();process.exit(0)});srv.closeIdleConnections();setTimeout(()=>process.exit(0),3000)});
