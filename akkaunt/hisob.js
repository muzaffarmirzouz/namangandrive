// Pul hisobi serverda ham yuritiladi: har saqlashda pul va mashinalar qiymati oldingi saqlangan holat bilan solishtiriladi.
// O'sish to'lov, sovg'a yoki o'yinda ishlash tezligiga to'g'ri kelsa, saqlanadi. Ortiqchasi yo'qolmaydi: chetga olinadi va o'yin egasidan so'raladi.
// Egasi "Qaytarish" ni bossa, u oddiy sovg'a bo'lib o'yinchiga boradi. Hisob yoqilgan paytdagi pul va mashinalarga tegilmaydi.
import {randomInt} from 'node:crypto';
export const TEZLIK=40000,ENG=7000000,YANGI=2000000,MEHMON=5000000,BOSH=200000; // TEZLIK: daqiqasiga o'rtacha eng ko'p ishlash, ENG: yig'ilib boradigan chegara, MEHMON: akkaunt ochilganda birga o'tadigan pul va mashinalar
const KUN=864e5,TEKIN=[15,13,3,6],fmt=n=>Math.round(n||0).toString().replace(/\B(?=(\d{3})+$)/g,' '),oq=j=>{try{return JSON.parse(j)||{}}catch{return{}}};
export function hisob({db,BOT,MASHINA,kalit,ochish,kal,uzb}){
  db.exec(`CREATE TABLE IF NOT EXISTS hisob(akk INTEGER PRIMARY KEY REFERENCES akk(id),z INTEGER NOT NULL,t INTEGER NOT NULL,ozim INTEGER NOT NULL DEFAULT 0,qayt INTEGER NOT NULL DEFAULT 0) STRICT;
CREATE TABLE IF NOT EXISTS ushlangan(id INTEGER PRIMARY KEY AUTOINCREMENT,akk INTEGER NOT NULL REFERENCES akk(id),pul INTEGER NOT NULL,mash TEXT NOT NULL,t INTEGER NOT NULL,holat INTEGER NOT NULL DEFAULT 0) STRICT;
CREATE INDEX IF NOT EXISTS ushlangan_akk ON ushlangan(akk,holat);
CREATE TABLE IF NOT EXISTS ruxsat(id INTEGER PRIMARY KEY AUTOINCREMENT,tur TEXT NOT NULL,qiymat INTEGER NOT NULL,nik TEXT NOT NULL,t INTEGER NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS ruxsat_ol(ruxsat INTEGER NOT NULL,akk INTEGER NOT NULL,PRIMARY KEY(ruxsat,akk)) STRICT;
CREATE TABLE IF NOT EXISTS nusxa(id INTEGER PRIMARY KEY AUTOINCREMENT,akk INTEGER NOT NULL REFERENCES akk(id),save TEXT NOT NULL,t INTEGER NOT NULL,qaytdi INTEGER NOT NULL DEFAULT 0) STRICT;`);
  // ushlangan.holat: 0 egasidan so'raldi, 1 qaytarildi, -1 berilmadi. hisob.qayt: ortiqchasi olingan, o'yinchi hali yangi holatga o'tmagan. Eskisini qayta yuborsa, ikkinchi marta hisoblanmaydi
  const q=s=>db.prepare(s),S={h:q('SELECT * FROM hisob WHERE akk=?'),hQ:q('INSERT INTO hisob(akk,z,t,qayt) VALUES(?,?,?,?) ON CONFLICT(akk) DO UPDATE SET z=excluded.z,t=excluded.t,qayt=excluded.qayt'),oz:q('INSERT INTO hisob(akk,z,t,ozim) VALUES(?,0,?,?) ON CONFLICT(akk) DO UPDATE SET ozim=excluded.ozim'),
    tol:q('SELECT coalesce(sum(pul),0) j FROM buyurtma WHERE akk=? AND holat=1'),sov:q('SELECT id,tur,qiymat FROM sovga WHERE akk=?'),sovQ:q('INSERT INTO sovga(akk,tur,qiymat,t) VALUES(?,?,?,?)'),akk:q('SELECT * FROM akk WHERE id=?'),
    u:q('SELECT * FROM ushlangan WHERE akk=? AND holat=0 ORDER BY id DESC LIMIT 1'),uI:q('SELECT * FROM ushlangan WHERE id=?'),uQ:q('INSERT INTO ushlangan(akk,pul,mash,t) VALUES(?,?,?,?)'),uY:q('UPDATE ushlangan SET pul=?,mash=?,t=? WHERE id=?'),uH:q('UPDATE ushlangan SET holat=? WHERE id=? AND holat=0'),uL:q('SELECT * FROM ushlangan WHERE holat=0 ORDER BY t DESC LIMIT 10'),uN:q('SELECT count(*) n FROM ushlangan WHERE holat=0'),
    r:q('SELECT * FROM ruxsat WHERE t>? AND id NOT IN (SELECT ruxsat FROM ruxsat_ol WHERE akk=?) ORDER BY id'),rQ:q('INSERT INTO ruxsat(tur,qiymat,nik,t) VALUES(?,?,?,?)'),rO:q('INSERT INTO ruxsat_ol(ruxsat,akk) VALUES(?,?) ON CONFLICT DO NOTHING'),
    nQ:q('INSERT INTO nusxa(akk,save,t) VALUES(?,?,?)'),n:q('SELECT * FROM nusxa WHERE id=?'),nO:q('SELECT * FROM nusxa WHERE akk=? AND qaytdi=0 ORDER BY id DESC LIMIT 1'),nY:q('UPDATE nusxa SET qaytdi=1 WHERE id=?'),yoz:q("UPDATE akk SET save=?,qur='',t=0 WHERE id=?")};
  const e=BOT.e,narx=i=>TEKIN.includes(i)?0:MASHINA[i]?.[1]||0,own=s=>[...new Set(Array.isArray(s.own)?s.own:[])],boylik=s=>Math.max(0,+s.money||0)+own(s).reduce((j,i)=>j+narx(i),0),bir=f=>{db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r}catch(x){db.exec('ROLLBACK');throw x}};
  const yoniq=()=>BOT.ol('hisobnazorat')!='0',egami=a=>a.tg&&String(a.tg)==BOT.ol('ega');
  // Saqlangan o'yinga qo'shilgan to'lov va sovg'alar: belgilar brauzerdan keladi, qiymati esa serverdagi yozuvlardan olinadi
  const olingan=(id,s)=>{const x=Array.isArray(s.xar)&&s.xar[0]==id?+s.xar[1]||0:0,v=Array.isArray(s.sov)&&s.sov[0]==id?+s.sov[1]||0:0,O=own(s);return Math.min(Math.max(0,x),S.tol.get(id).j)+S.sov.all(id).filter(g=>g.id<=v).reduce((j,g)=>j+(g.tur=='pul'?g.qiymat:O.includes(g.qiymat)?narx(g.qiymat):0),0)};
  // Ortiqchani ajratadi: avval puldan, yetmasa yangi mashinalardan (qimmatidan boshlab). Oldingi holatdagidan kam qolmaydi
  function ajrat(s,eski,ort){const E=own(eski),r={pul:Math.min(Math.max(0,+s.money||0),ort),mash:[]};s.money=Math.max(0,+s.money||0)-r.pul;ort-=r.pul;for(const i of own(s).filter(i=>!E.includes(i)&&narx(i)).sort((a,b)=>narx(b)-narx(a))){if(ort<=0)break;r.mash.push(i);ort-=narx(i)}
    if(r.mash.length){const Y=x=>Array.isArray(x)?x.filter(i=>!r.mash.includes(i)):x;s.own=Y(own(s));s.sovg=Y(s.sovg);if(r.mash.includes(s.car))s.car=15;if(r.mash.includes(s.last))s.last=15;if(!s.own.includes(15))s.own.push(15)}
    const kam=Math.min(r.pul,Math.max(0,boylik(eski)-boylik(s)));r.pul-=kam;s.money+=kam;return r}
  function ushla(id,r,n){const u=S.u.get(id);let bor=u;if(u){const M=[...new Set([...JSON.parse(u.mash),...r.mash])];S.uY.run(u.pul+r.pul,JSON.stringify(M),n,u.id)}else bor=S.uI.get(S.uQ.run(id,r.pul,JSON.stringify(r.mash),n).lastInsertRowid);
    console.log(`hisob: akkaunt ${id}, ushlandi ${r.pul}, mashina ${r.mash.join(',')||"yo'q"}`);if(!u)xabar(bor.id)}
  // Ortiqchani o'yin ichidagi paneldan berilgan sovg'alar bilan izohlaydi: [ishlatilgan ruxsatlar, jami qiymati]
  function izohla(s,eski,ort,id,n){const R=[];let ish=0;if(ort>0){const nik=kalit(s.nick||s.gid||''),E=own(eski);for(const r of S.r.all(n-KUN,id)){if(ish>=ort)break;if(r.nik&&r.nik!=nik&&!(r.nik.length>=10&&nik.startsWith(r.nik)))continue;const k=r.tur=='pul'?r.qiymat:own(s).includes(r.qiymat)&&!E.includes(r.qiymat)?narx(r.qiymat):0;if(k){R.push(r.id);ish+=k}}}return[R,ish]}
  // a: akk qatori, s: brauzer yuborgan holat (shu yerda o'zgarishi mumkin). false - hammasi joyida, 1 - ortiqchasi olindi, 2 - o'sha holat qayta yuborildi, saqlanmaydi
  function tekshir(a,s,n=Date.now()){const h=S.h.get(a.id);if(h?.ozim==kal.versiya()||egami(a)||!yoniq()){S.hQ.run(a.id,ENG,n,0);return false}
    if(!a.save){S.hQ.run(a.id,YANGI,n,0);return false}
    const eski=oq(a.save),z=h?Math.min(ENG,h.z+Math.max(0,n-h.t)*TEZLIK/6e4):ENG,osish=boylik(s)-boylik(eski)-(olingan(a.id,s)-olingan(a.id,eski));const[R,ish]=izohla(s,eski,osish-z,a.id,n),ort=osish-z-ish;for(const id of R)S.rO.run(id,a.id);
    if(ort<=0){S.hQ.run(a.id,Math.round(Math.max(0,Math.min(ENG,z-Math.max(0,osish-ish)))),n,0);return false}
    if(h?.qayt)return 2;const r=ajrat(s,eski,Math.ceil(ort));S.hQ.run(a.id,Math.round(z),n,1);ushla(a.id,r,n);return 1}
  // Yangi akkaunt: mehmon bo'lib yig'ilgani chegaradan oshsa, ortiqchasi so'raladi
  const yangi=(s,n=Date.now())=>{if(!yoniq())return null;const E={own:TEKIN,money:BOSH},jami=boylik(s)-BOSH-MEHMON,[R,ish]=izohla(s,E,jami,0,n),ort=jami-ish;return{R,r:ort>0?ajrat(s,E,ort):null}},yangiYoz=(id,x,n=Date.now())=>{S.hQ.run(id,YANGI,n,x?.r?1:0);for(const i of x?.R||[])S.rO.run(i,id);if(x?.r)ushla(id,x.r,n)};
  /* ---------- Bot ---------- */
  const T=(text,callback_data)=>({text:String(text).slice(0,60).toWellFormed(),callback_data}),PANEL=[T('🛠 Admin panel','adpanel')],nima=u=>[u.pul?fmt(u.pul)+' so‘m':'',...JSON.parse(u.mash).map(i=>MASHINA[i]?.[0]||'mashina')].filter(Boolean).join(', ');
  const kim=a=>`<b>${e(a.nom)}</b>${oq(a.save).nick?` (o‘yinda ${e(String(oq(a.save).nick).slice(0,30))})`:''}`,TUG=u=>[[T('✅ Qaytarish','adzha'+u.id),T('❌ Bermaslik','adzyoq'+u.id)]];
  const matn=u=>`🛡 ${kim(S.akk.get(u.akk))}\nIzohsiz qo‘shilgani chetga olindi: <b>${nima(u)}</b>\n\nO‘zingiz bergan bo‘lsangiz yoki halol topganiga ishonsangiz, qaytaring.`;
  let navbat=[];const xabar=id=>navbat.push(id);
  setInterval(()=>{const L=navbat;if(!L.length)return;navbat=[];if(L.length>5){BOT.egasiga(`🛡 Bir daqiqada ${L.length} ta akkauntda izohsiz pul yoki mashina chetga olindi.`,[[T('Ko‘rish','adz')]]);return}for(const id of L){const u=S.uI.get(id);if(u&&!u.holat)BOT.egasiga(matn(u),TUG(u))}},BOT.TEST?200:60000).unref();
  function panel(){const L=S.uL.all(),n=S.uN.get().n,y=yoniq();return[[`🛡 <b>Pul nazorati</b>: ${y?'yoqilgan ✅':'o‘chiq ❌'}\nJavobingizni kutayotgan: ${n} ta${n>L.length?`, oxirgi ${L.length} tasi quyida`:''}`,[[T(y?'O‘chirib turish':'Yoqish','adznaz'+(y?0:1))],PANEL]],...L.map(u=>[matn(u),TUG(u)])]}
  const kod=()=>randomInt(1e9).toString(36);let kut=null;
  const tolagan=a=>S.tol.get(a.id).j,berilgan=a=>S.sov.all(a.id);
  function nolSora(id){const a=S.akk.get(id);if(!a?.save)return[['Bunday akkaunt yo‘q.',[PANEL]]];const s=oq(a.save),t=tolagan(a),g=berilgan(a).reduce((j,x)=>j+(x.tur=='pul'?x.qiymat:0),0),gm=berilgan(a).filter(x=>x.tur=='mashina'),k=kod();kut={k,id,t:Date.now()};
    return[[`↩️ ${kim(a)}\nHozir: ${fmt(s.money)} so‘m, ${own(s).length} ta mashina\n\nBoshlang‘ich holatga qaytarilsinmi? Unda <b>${fmt(BOSH+(a.tg?ochish:0)+t+g)} so‘m</b> va bepul mashinalar${gm.length?', siz botdan bergan mashinalar':''} qoladi.${t?` To‘lagan puli (${fmt(t)}) hisobga olindi.`:''}\nAkkaunti, niki va parolining o‘zi qoladi, bloklanmaydi. Eski holat saqlab qo‘yiladi, xato bo‘lsa, qaytarasiz.`,[[T('✅ Ha, boshiga qaytarish','adznolha'+k)],[T('❌ Bekor qilish','adbekor')]]]]}
  function nol(id){const a=S.akk.get(id),s=oq(a.save),B=berilgan(a),oxir=B.reduce((m,x)=>Math.max(m,x.id),0),mash=B.filter(x=>x.tur=='mashina').map(x=>x.qiymat),n=Date.now();const j=bir(()=>{const nus=S.nQ.run(id,a.save,n).lastInsertRowid,t=tolagan(a);
      Object.assign(s,{money:BOSH+(a.tg?ochish:0)+t+B.reduce((j,x)=>j+(x.tur=='pul'?x.qiymat:0),0),own:[...new Set([...TEKIN,...mash])],sovg:[...new Set(mash)],car:15,last:15,up:{},tun:{},uzb:0,xar:[id,t],sov:[id,oxir]});
      S.yoz.run(JSON.stringify(s),id);S.hQ.run(id,YANGI,n,0);uzb.bosh(id);const u=S.u.get(id);if(u)S.uH.run(-1,u.id);return nus});console.log(`hisob: akkaunt ${id} boshiga qaytarildi, nusxa ${j}`);
    return[[`✅ ${kim(S.akk.get(id))} boshlang‘ich holatga qaytarildi. O‘yinda bo‘lsa, bir daqiqa ichida o‘yini to‘xtab, yangi holatdan ochiladi.`,[[T('↩️ Xato bo‘ldi, eskisini tiklash','adztik'+j)],PANEL]]]}
  function tikla(nid){const x=S.n.get(nid);if(!x||x.qaytdi)return[['Bu nusxa allaqachon tiklangan.',[PANEL]]];bir(()=>{const s=oq(x.save);if(s.uzb)s.uzb=uzb.qayta(x.akk,s.uzb);S.yoz.run(s.uzb===undefined?x.save:JSON.stringify(s),x.akk);S.hQ.run(x.akk,YANGI,Date.now(),0);S.nY.run(nid);const u=S.u.get(x.akk);if(u)S.uH.run(-1,u.id)});console.log(`hisob: nusxa ${nid} tiklandi`);return[[`↩️ ${kim(S.akk.get(x.akk))} ning eski holati tiklandi.`,[PANEL]]]}
  function tugma(k){let m;if(k=='adz')return panel();if(m=/^adznaz([01])$/.exec(k)){BOT.qoy('hisobnazorat',m[1]);return panel()}
    if(m=/^adz(ha|yoq)(\d+)$/.exec(k)){const u=S.uI.get(+m[2]);if(!u||u.holat)return[['Bunga allaqachon javob bergansiz.',[PANEL]]];const ha=m[1]=='ha',n=Date.now();bir(()=>{S.uH.run(ha?1:-1,u.id);if(ha){if(u.pul>0)S.sovQ.run(u.akk,'pul',u.pul,n);for(const i of JSON.parse(u.mash))S.sovQ.run(u.akk,'mashina',i,n)}});
      return[[ha?`✅ ${kim(S.akk.get(u.akk))} ga qaytarildi: ${nima(u)}. O‘yinda o‘zi qo‘shiladi.`:`❌ ${kim(S.akk.get(u.akk))} ga berilmadi: ${nima(u)}.`,[PANEL]]]}
    if(m=/^adznol(\d+)$/.exec(k))return nolSora(+m[1]);if(m=/^adznolha(\w+)$/.exec(k)){const h=kut;kut=null;return h&&h.k==m[1]&&Date.now()-h.t<18e5?nol(h.id):[['Bu tugma eskirgan yoki allaqachon bosilgan.',[PANEL]]]}if(m=/^adztik(\d+)$/.exec(k))return tikla(+m[1]);return[]}
  // Akkaunt kartasidagi tugmalar
  const karta=id=>{const x=S.nO.get(id);return[[T('↩️ Boshlang‘ich holatga qaytarish','adznol'+id)],...(x?[[T('♻️ Eski holatini tiklash','adztik'+x.id)]]:[])]};
  // O'yin ichidagi admin panel: sovg'a berilishidan oldin shu yerga ham yoziladi. Admin o'z akkaunti bilan kirsa, u kalit almashguncha nazoratdan chiqariladi
  function ruxsat(m,a,ver){const n=Date.now();if(m.ozim){if(a)S.oz.run(a.id,n,ver);return{}}const v=+m.qiymat;if(m.tur=='pul'?!(v>=1000&&v<=2e9):!(m.tur=='mashina'&&MASHINA[v]))return{};S.rQ.run(m.tur,Math.round(v),kalit(String(m.nik||'').slice(0,40)),n);return{}}
  return{tekshir,yangi,yangiYoz,tugma,karta,ruxsat}}
