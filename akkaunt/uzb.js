// Maxsus UZB raqamlari (50 777 UZB) ro'yxati: har raqam faqat bitta akkauntniki, har akkauntda ko'pi bilan bitta raqam.
// Raqamni shu server beradi: ikki kishi bir vaqtda so'rasa ham, bittasi oladi. Pul brauzerda, faqat raqam berilgandan keyin olinadi.
// Raqam egasi boshqasini olganda yoki egasi akkauntni boshlang'ich holatga qaytarganda bo'shaydi. Mashinadan yechib yoki yopib qo'yish uni bo'shatmaydi.
import {randomInt} from 'node:crypto';
export const HIMOYA=[10]; // hokimning 50 010 DAV raqamiga o'xshaydi, sotilmaydi
export function uzb({db,kim,Xato,soni,sana}){
  db.exec(`CREATE TABLE IF NOT EXISTS uzb(n INTEGER PRIMARY KEY CHECK(n BETWEEN 1 AND 999),akk INTEGER NOT NULL UNIQUE REFERENCES akk(id) ON DELETE CASCADE,t INTEGER NOT NULL) STRICT;`);
  const q=s=>db.prepare(s),S={n:q('SELECT akk FROM uzb WHERE n=?'),a:q('SELECT n FROM uzb WHERE akk=?'),q:q('INSERT INTO uzb(n,akk,t) VALUES(?,?,?)'),y:q('DELETE FROM uzb WHERE akk=?'),h:q('SELECT n FROM uzb')};
  const togri=n=>Number.isInteger(n)&&n>0&&n<1000&&!HIMOYA.includes(n),bosh=n=>togri(n)&&!S.n.get(n),ega=id=>S.a.get(id)?.n||0;
  const chek=(k,eng)=>{if(soni(k)>=eng)throw new Xato(429,'Juda ko‘p urinish bo‘ldi. Birozdan keyin qayta urinib ko‘ring.');sana(k,6e5)};
  const ol=(id,n)=>{if(ega(id)==n)return n;if(!bosh(n))return 0;db.exec('BEGIN IMMEDIATE');try{S.y.run(id);S.q.run(n,id,Date.now());db.exec('COMMIT')}catch(x){db.exec('ROLLBACK');if(S.n.get(n))return 0;throw x}return n};
  return{ega,bosh:id=>{S.y.run(id)},
    // eski holat tiklanganda: raqami hali bo'sh bo'lsa, qaytadi
    qayta:(id,n)=>togri(n)&&bosh(n)?(S.y.run(id),S.q.run(n,id,Date.now()),n):ega(id),
    Y:{
      '/uzb'(m){const a=kim(m),n=m.n;if(a.qur!=m.qur)throw new Xato(403,'Akkaunt boshqa qurilmada ochildi.');chek('zo'+a.id,40);if(!Number.isInteger(n)||n<1||n>999)throw new Xato(400,'So‘rov noto‘g‘ri.');
        if(!ol(a.id,n))throw new Xato(409,`50 ${String(n).padStart(3,'0')} UZB raqami band. Boshqasini tanlang.`,{band:n});return{n}},
      // n: 0 bo'lsa, bo'sh raqamlardan bittasi taklif qilinadi
      '/uzbbor'(m){const a=kim(m);chek('zb'+a.id,400);if(m.n)return{n:m.n,bosh:ega(a.id)==m.n||bosh(m.n)};const B=new Set(S.h.all().map(r=>r.n)),L=[];for(let i=1;i<1000;i++)if(togri(i)&&!B.has(i))L.push(i);if(!L.length)throw new Xato(410,'Hamma UZB raqamlari sotib bo‘lingan.');return{n:L[randomInt(L.length)],bosh:true}}}}}
