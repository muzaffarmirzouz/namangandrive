// VAQTINCHA, main ga QO'SHILMASIN. akkaunt-server ichida bazani faqat O'QISH uchun ochadi, hech narsa yozmaydi.
// Telegram, karta, parol va kalitlar chiqarilmaydi. Ishlatish: node --input-type=module - < tekshir.mjs
import {DatabaseSync} from 'node:sqlite';
{const d=process.env.RAILWAY_VOLUME_MOUNT_PATH||'/data';
 const db=new DatabaseSync(d+'/akkaunt.db',{readOnly:true}),P=[600000,1500000,400000,0,2500000,900000,0,1200000,2200000,2700000,2400000,2600000,3900000,0,150000,1100000,7500000,14000000,20000000];
 const kun=t=>t?new Date(t+5*36e5).toISOString().slice(5,16):'-',m=n=>(n/1e6).toFixed(2),pay=db.prepare('SELECT coalesce(sum(pul),0) s FROM buyurtma WHERE akk=? AND holat=1'),kut=db.prepare('SELECT count(*) n FROM buyurtma WHERE akk=? AND holat=2'),sov=db.prepare('SELECT tur,qiymat,t FROM sovga WHERE akk=?');
 const A=db.prepare('SELECT id,nom,save,ochilgan,oxirgi,tg IS NOT NULL b FROM akk').all().map(a=>{let s={};try{s=JSON.parse(a.save)||{}}catch{}const own=[...new Set(Array.isArray(s.own)?s.own:[])],sg=Array.isArray(s.sovg)?s.sovg:[];
  const g=sov.all(a.id),p=pay.get(a.id).s,gp=g.filter(x=>x.tur=='pul').reduce((q,x)=>q+x.qiymat,0),gm=g.filter(x=>x.tur=='mashina').map(x=>x.qiymat);
  const up=Object.values(s.up||{}).length,qiy=own.filter(i=>i!=15&&!sg.includes(i)&&!gm.includes(i)).reduce((q,i)=>q+(P[i]||0),0);
  return{a,s,own,sg,p,gp,gm,g,up,qiy,k:kut.get(a.id).n,farq:qiy+(+s.money||0)-200000-(a.b?500000:0)-p-gp-(+s.rides||0)*70000}});
 const q=o=>`#${o.a.id}|${o.a.nom}|${String(o.s.nick||o.s.gid||'').slice(0,20)}|mash ${o.own.filter(i=>P[i]>0&&i!=15).map(i=>i+(o.sg.includes(i)?'s':'')).join(',')}|hozir ${o.s.car}|pul ${m(+o.s.money||0)}|qiymat ${m(o.qiy)}|taksi ${o.s.rides|0}|tolov ${m(o.p)}|kut ${o.k}|sovgaPul ${m(o.gp)}|sovgaMash ${o.gm.join(',')||'-'}|farq ${m(o.farq)}|${kun(o.a.ochilgan)}|${kun(o.a.oxirgi)}|bot ${o.a.b}`;
 const L=A.filter(o=>o.own.some(i=>i>=16&&i<=18)||(+o.s.money||0)>5e6||o.farq>3e6);
 console.log(`JAMI ${A.length} akkaunt, Bemve ${A.filter(o=>o.own.includes(16)).length}, BoyAka ${A.filter(o=>o.own.includes(17)).length}, Porshcha ${A.filter(o=>o.own.includes(18)).length}, pul>5mln ${A.filter(o=>o.s.money>5e6).length}, sovg 19 talik ${A.filter(o=>o.sg.length>=18).length}, royxatda ${L.length}`);
 console.log('SOVGALAR',JSON.stringify(db.prepare('SELECT s.akk,a.nom,s.tur,s.qiymat,s.t FROM sovga s JOIN akk a ON a.id=s.akk').all().map(x=>[x.akk,x.nom,x.tur,x.qiymat,kun(x.t)])));
 console.log('TOLOVLAR',JSON.stringify(db.prepare('SELECT b.akk,a.nom,b.pul,b.tolandi FROM buyurtma b JOIN akk a ON a.id=b.akk WHERE b.holat=1').all().map(x=>[x.akk,x.nom,x.pul,kun(x.tolandi)])));
 console.log('OXIRGI YOZUV',kun(Math.max(...A.map(o=>o.a.oxirgi))));
 L.sort((x,y)=>y.farq-x.farq);for(const o of L.slice(0,300))console.log(q(o));console.log('TAMOM');db.close()}
