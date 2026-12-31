// Namangan Drive: birga o'ynash serveri. O'yinchilar joylashuvi va ovozini faqat yaqindagilarga uzatadi.
// Hech narsa yozib olinmaydi va saqlanmaydi: ovoz ham, joylashuv ham faqat xotirada o'tadi.
// Admin (o'yin egasi) mashina, pul sovg'a qiladi, e'lon beradi: kalitini bilgan odamgina.
import http from 'node:http';
import {createHash,createPublicKey,timingSafeEqual,verify} from 'node:crypto';
import {WebSocketServer} from 'ws';
const PORT=process.env.PORT||8080,MAX=+process.env.MAX_PLAYERS||1000,SHAHAR=+process.env.SHAHAR||400,XAR=50,BOLAK=5,PER_IP=30,SEE=420,YAQIN=24,HEAR=45,TICK=100;
const ORIGINS=(process.env.ORIGINS||'https://namangandrive.uz,https://www.namangandrive.uz,http://namangandrive.uz,http://www.namangandrive.uz').split(',').map(s=>s.trim());
// P - hamma o'yinchi, O - shu jarayonga ulanganlari (ws bor). Boshqa ishchilardagi o'yinchilar P da nusxa bo'lib turadi va har 20 ms da yangilanadi
const P=new Map(),O=new Map(),ips=new Map();let next=0;
const WI=+process.env.ISHCHI_I||0,WN=+process.env.ISHCHI_N||1;
const tarqat=WN>1?m=>process.connected&&process.send(m,()=>{}):()=>{};
// admin kaliti bu yerda yo'q: faqat uning xeshi saqlanadi (kalit 25 belgili tasodifiy kod)
let XESH=Buffer.from(process.env.ADMIN_XESH||'68ef61f71d2355b25948ebd46fe4114fb9a693e8af923f0592158bf67e1d9653','hex'),urin=new Map(),ban=new Map();
const kalit=c=>{const h=createHash('sha256').update('namangandrive:'+String(c??'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40)).digest();return h.length==XESH.length&&timingSafeEqual(h,XESH)};
// Akkauntlar serveridan: mashina chiptasining ochiq kaliti, chipta kerak bo'lgan mashinalar (q), mashinalar soni (n) va admin kalitining xeshi.
// Olinmaguncha hamma mashina avvalgidek ko'rinadi. O'yinchi bo'lsa, 5 daqiqada bir yangilanadi
const AKK=process.env.AKKAUNT_URL||'https://akkaunt-server-production.up.railway.app';let KAL=null,kalT=0;
async function kalOl(){kalT=Date.now();try{const r=await fetch(AKK+'/kalit',{signal:AbortSignal.timeout(10000)}),j=await r.json();if(!r.ok||!j.pub||!Array.isArray(j.q)||!(j.n>0))throw new Error('javob '+r.status);
    KAL={pub:createPublicKey({key:Buffer.from(j.pub,'base64'),type:'spki',format:'der'}),q:new Set(j.q),p:new Set(j.p||j.q),n:j.n};if(/^[0-9a-f]{64}$/.test(j.xesh)&&j.xesh!=XESH.toString('hex')){XESH=Buffer.from(j.xesh,'hex');for(const p of O.values())if(p.adm){p.adm=0;p.tola=1;ber(p,{t:'a',k:'uz'})}}}
  catch(e){console.log('kalit olinmadi:',e.message);kalT=Date.now()-27e4}}
kalOl();setInterval(()=>{if(P.size&&Date.now()-kalT>3e5)kalOl()},15000).unref();
const chipta=(p,c)=>{if(!KAL||typeof c!='string'||c.length>1400||c==p.cs)return;p.cs=c;const[b,i]=c.split('.');try{if(!i||!verify(null,Buffer.from(b),KAL.pub,Buffer.from(i,'base64url')))return;const j=JSON.parse(Buffer.from(b,'base64url'));if(j.t>Date.now()&&Array.isArray(j.m)){p.ch=[j.t,new Set(j.m),j.v==2?j:null];if(p.akk!=j.a||!p.akt){p.akk=j.a;p.akt=1;yakka(j.a,p.id);tarqat({k:'akk',a:j.a,id:p.id})}}}catch{}};
// bitta akkaunt chiptasi bir vaqtda faqat bitta ulanishda ishlaydi: chiptani boshqalarga tarqatib bo'lmaydi
const yakka=(a,id)=>{for(const q of O.values())if(q.akk===a&&q.id!=id){q.ch=null;q.akt=0}};
// Akkaunti borning har bir pulli mashinasi, akkauntsizning esa faqat qimmat mashinasi tekshiriladi. Mashina boshqalarga faqat chiptada bo'lsa, admin sovg'a qilgan bo'lsa yoki adminda ko'rinadi, aks holda boshlang'ich mashina ko'rinadi. O'yinchining o'zida hech narsa o'zgarmaydi
const chip=p=>p.ch&&p.ch[0]>Date.now()?p.ch:null,mash=(p,i)=>{if(!KAL||p.adm)return i;const c=chip(p);return i<KAL.n&&(!(c?.[2]?KAL.p:KAL.q).has(i)||c?.[1].has(i)||p.sv?.has(i))?i:15};
// 38-o'rin: jihozlar va UZB raqami (net.js dagi kabi yig'ilgan). Akkaunti borda chiptadagisi, akkauntsizda UZB raqamidan boshqasi ko'rinadi
const tun=(p,a)=>{if(!KAL||p.adm)return a;const j=chip(p)?.[2],t=j?String(j.j?.[p.s[5]]||'00000'):'',b=(i,v)=>j&&+t[i]!==v?0:v,u=Math.max(0,Math.round(a[5]*300)),n=u%1000,v=Math.max(0,Math.round(a[8])),d=b(0,a[7]%9),m=b(1,v%6),A=b(2,v/6|0),s=b(4,Math.abs(a[6])|0);let r=b(3,a[7]/9|0);if(r==3&&!(j&&n&&n===j.u))r=0;
  return[38,a[1],a[2],a[3],a[4],Math.round(((r==3?n:0)+(u>999?1000:0))/300*1e4)/1e4,s?a[6]:0,d+9*r,m+6*A]};
// raqam belgisi: 50 N 777 DR ko'rinishidan boshqasi qabul qilinmaydi
const raqam=s=>{const m=/^(\d{2}) ([A-HJ-NO-VX-Z]) (\d{3}) ([A-HJ-NO-VX-Z]{2})$/.exec(String(s??''));return m&&m[3]!='000'?m[0]:''};
const ber=(p,o)=>{if(p.ws&&o.t=='sov'&&o.k=='mashina')(p.sv??=new Set).add(o.i);if(!p.ws)tarqat({k:'ber',id:p.id,o});else if(p.ws.readyState==1)p.ws.send(JSON.stringify(o))};
const ipQ=(ip,n)=>{const k=(ips.get(ip)||0)+n;k>0?ips.set(ip,k):ips.delete(ip)},ipO=new Map(),urinQ=(ip,u)=>{u?urin.set(ip,u):urin.delete(ip)};
const haydash=p=>setTimeout(()=>p.ws.close(4001,'admin'),300);
function admin(p,m,ip){const now=Date.now();
  if(m.k=='kir'){const u=urin.get(ip);if(u&&u[0]>=6&&now-u[1]<600000)return ber(p,{t:'a',k:'yoq',s:'Ko‘p urinish bo‘ldi, 10 daqiqadan keyin qayta kiring'});if(kalit(m.c)){p.adm=1;p.tola=1;fetch(AKK+'/adminkir',{method:'POST',body:JSON.stringify({kalit:m.c,nik:p.n}),signal:AbortSignal.timeout(10000)}).catch(()=>{});urinQ(ip);tarqat({k:'urin',ip});return ber(p,{t:'a',k:'ok'})}const y=[(u&&now-u[1]<600000?u[0]:0)+1,now];urinQ(ip,y);tarqat({k:'urin',ip,u:y});return ber(p,{t:'a',k:'yoq',s:'Kalit to‘g‘ri kelmadi'})}
  if(!p.adm)return ber(p,{t:'a',k:'yoq',s:'Avval admin kalitini kiriting'});
  if(m.k=='royxat')return ber(p,{t:'a',k:'royxat',l:[...P.values()].filter(q=>q.in).slice(0,150).map(q=>[q.id,q.n,q.room==p.room?1:0,q.s?Math.round(q.s[0]):0,q.s?Math.round(q.s[1]):0,q.s?q.s[5]:0,q.rq||'',q.adm?1:0])});
  const L=m.id===0?[...P.values()].filter(q=>q.in):[P.get(m.id)].filter(q=>q&&q.in),ok=(s=L.length)=>ber(p,{t:'a',k:'yetdi',a:m.k,s});if(!L.length&&!['elon','vaqt'].includes(m.k))return ber(p,{t:'a',k:'yoq',s:'Bu o‘yinchi chiqib ketgan'});
  if(m.k=='mashina'&&Number.isInteger(m.i)&&m.i>=0&&m.i<40){for(const q of L)ber(q,{t:'sov',k:'mashina',i:m.i,n:p.n});ok()}
  else if(m.k=='pul'){const s=Math.round(num(m.s,1000,2e9));if(s<1000)return;for(const q of L)ber(q,{t:'sov',k:'pul',s,n:p.n});ok()}
  else if(m.k=='tamir'){for(const q of L)ber(q,{t:'sov',k:'tamir',n:p.n});ok()}
  else if(m.k=='elon'){const s=String(m.m??'').normalize('NFC').replace(/[^\p{L}\p{N}\p{P}\p{Sc}+ ]/gu,'').replace(/\s+/g,' ').trim().slice(0,110);if(!s)return;let n=0;for(const q of P.values())if(q.in){ber(q,{t:'sov',k:'elon',m:s,n:p.n});n++}ok(n)}
  else if(m.k=='vaqt'&&['tun','kech','kun','avto'].includes(m.v)){let n=0;for(const q of P.values())if(q.in){ber(q,{t:'sov',k:'vaqt',v:m.v,n:p.n});n++}ok(n)}
  else if(m.k=='chaqir'){let n=0;for(const q of L)if(q!=p&&q.room==p.room&&p.s){ber(q,{t:'sov',k:'bor',x:p.s[0],z:p.s[1],n:p.n});n++}ok(n)}
  else if(m.k=='chiqar'&&m.id){const q=L[0];if(q.adm)return ber(p,{t:'a',k:'yoq',s:'Adminni chiqarib bo‘lmaydi'});ber(q,{t:'sov',k:'chiqar'});ban.set(q.ip,now+600000);tarqat({k:'ban',ip:q.ip,t:now+600000,id:q.id});if(q.ws)haydash(q);ok()}}
const num=(v,a,b)=>typeof v=='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):0;
const clean=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} ._'‘’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14)||'Mehmon';
const room=s=>String(s??'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24)||'shahar';
// umumiy shahar SHAHAR kishidan oshsa, yangisi ochiladi (shahar, shahar-2, ...): eng gavjum, lekin joyi bor shahar tanlanadi
const joyla=p=>{const n=new Map();for(const q of P.values())if(q!=p&&q.in)n.set(q.room,(n.get(q.room)||0)+1);let b='',k=-1;for(let i=1;i<=Math.ceil(MAX/SHAHAR)+1;i++){const r=i>1?'shahar-'+i:'shahar',c=n.get(r)||0;if(c<SHAHAR&&c>k){b=r;k=c}}return[b||'shahar',Math.max(0,k)]};
// Namangandagi hozirgi ob-havo (Open-Meteo): server 10 daqiqada bir marta oladi, o'yinchilar shu yerdan o'qiydi. [0 yog'insiz | 1 yomg'ir | 2 qor, kuchi 0-1, bulut 0-1, momaqaldiroq]
const HAVO=process.env.HAVO_URL||'https://api.open-meteo.com/v1/forecast?latitude=41.0&longitude=71.67&current=weather_code,cloud_cover';let havo=null,havoT=0;
const ob=(k,b)=>{const q=[71,73,75,77,85,86].includes(k)?2:k>=51&&k<=67||k>=80&&k<=82||k>=95&&k<=99?1:0;return[q,!q?0:[65,67,75,82,86,97,99].includes(k)?1:[51,53,56,61,66,71,77,80,85].includes(k)?.45:.75,Math.round(num(b,0,100))/100,k>=95?1:0]};
let havoS=0;// hech kim so'ramasa va o'ynamasa, tashqariga hech narsa yuborilmaydi: Railway serverni uxlatadi va pul ketmaydi
async function havoOl(){havoS=1;try{const r=await fetch(HAVO,{signal:AbortSignal.timeout(10000)}),c=(await r.json()).current;if(!r.ok||!Number.isInteger(c?.weather_code))throw new Error('javob '+r.status);havo=ob(c.weather_code,c.cloud_cover);havoT=Date.now()}catch(e){console.log('ob-havo olinmadi:',e.message);if(Date.now()-havoT>54e5)havo=null}setTimeout(()=>{havoS=0;if(P.size)havoOl()},havo&&Date.now()-havoT<6e4?6e5:12e4)}
havoOl();
// menyu shu yerdan so'raydi: javob soniyasiga bir marta tuziladi
let hol='',holT=0;const holat=()=>{const t=Date.now();if(t-holT>1000){holT=t;hol=JSON.stringify({ok:true,online:P.size,h:havo,j:Math.floor(joyla()[1]/100)%4})}return hol};
const srv=http.createServer((q,r)=>{if(!havoS)havoOl();r.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});r.end(holat())});
// ovozni shu jarayondagi yaqin o'yinchilarga uzatish
const ovoz=(p,o)=>{for(const q of O.values())if(q!=p&&q.in&&q.s&&q.room==p.room&&!q.mute?.has(p.id)&&q.ws.bufferedAmount<60000&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<HEAR)q.ws.send(o,{binary:true})};
// ishchilar orasidagi almashuv: J - to'liq ma'lumot (kirganda), S - joylashuv va militsiya sahnasi, C - chiqib ketganlar
let ketgan=[];const ipW=new Map();
if(WN>1){
  const toliq=p=>[p.id,p.n,p.rq,p.nj,p.room,p.ip,p.adm?1:0];
  setInterval(()=>{const J=[],S=[];for(const p of O.values()){if(p.tola){p.tola=0;J.push(toliq(p))}if(p.yangi){p.yangi=0;S.push([p.id,p.s,p.e])}}if(J.length||S.length||ketgan.length){tarqat({k:'holat',w:WI,J,S,C:ketgan});ketgan=[]}},TICK/BOLAK);
  const ipB=(w,ip,n)=>{const m=ipW.get(w)||ipW.set(w,new Map()).get(w);m.set(ip,(m.get(ip)||0)+n);ipQ(ip,n)};
  process.on('message',m=>{
    if(m.k=='holat'){for(const id of m.C)if(!O.has(id))P.delete(id);
      for(const[id,n,rq,nj,room,ip,adm]of m.J){const q=P.get(id)||{id,w:m.w,s:null,e:null,in:1};Object.assign(q,{n,rq,nj,room,ip,adm});P.set(id,q)}
      for(const[id,s,e]of m.S){const q=P.get(id);if(q&&!q.ws){q.s=s;q.e=e;q.js=q.xj=q.kb=q.xb=q.ej=q.kc=null}}}
    else if(m.k=='ovoz'){const p=P.get(m.id);if(p?.s)ovoz(p,Buffer.from(m.o))}
    else if(m.k=='ber'){const q=O.get(m.id);if(q)ber(q,m.o)}
    else if(m.k=='akk')yakka(m.a,m.id);
    else if(m.k=='urin')urinQ(m.ip,m.u);
    else if(m.k=='ban'){ban.set(m.ip,m.t);const q=O.get(m.id);if(q)haydash(q)}
    else if(m.k=='ip'){if(m.y===undefined||m.y==WI)ipB(m.w,m.ip,m.n)}
    else if(m.k=='salom'){for(const p of O.values()){p.tola=1;if(p.s)p.yangi=1}for(const[ip,n]of ipO)tarqat({k:'ip',w:WI,ip,n,y:m.w})}
    else if(m.k=='yo'){for(const q of P.values())if(!q.ws&&q.w==m.w)P.delete(q.id);for(const[ip,n]of ipW.get(m.w)||[])ipQ(ip,-n);ipW.delete(m.w)}});
  // yangi ochilgan ishchi qolganlaridan hozirgi holatni so'raydi
  tarqat({k:'salom',w:WI})}
const wss=new WebSocketServer({server:srv,maxPayload:2048,verifyClient:({req},cb)=>{const o=req.headers.origin||'';cb(ORIGINS.includes('*')||ORIGINS.includes(o),403)}});
wss.on('connection',(ws,req)=>{
  // Railway proksisi haqiqiy manzilni x-real-ip da beradi
  const ip=String(req.headers['x-real-ip']||req.socket.remoteAddress);{const b=ban.get(ip);if(b>Date.now()){ws.close(4001,'admin');return}if(b)ban.delete(ip)}
  if(P.size>=MAX||(ips.get(ip)||0)>=PER_IP){ws.close(1013,'full');return}ipQ(ip,1);ipO.set(ip,(ipO.get(ip)||0)+1);tarqat({k:'ip',w:WI,ip,n:1});
  let id;do{next=(next+1)%Math.floor(65534/WN);id=next*WN+WI+1}while(P.has(id));const p={id,nb:next,ws,ip,s:null,room:'shahar',n:'Mehmon',in:0,mt:0,mc:0,vb:0,vt:Date.now(),alive:0};
  ws.on('pong',()=>p.alive=0);ws.on('error',()=>{});
  ws.on('close',()=>{if(P.get(p.id)==p){P.delete(p.id);ketgan.push(p.id)}O.delete(p.id);ipQ(ip,-1);{const k=(ipO.get(ip)||1)-1;k?ipO.set(ip,k):ipO.delete(ip)}tarqat({k:'ip',w:WI,ip,n:-1})});
  ws.on('message',(d,bin)=>{const now=Date.now();
    if(bin){ // ovoz: 16 kHz mu-law, soniyasiga ko'pi bilan 20 KB
      if(!p.s||!p.in||d.length>1000)return;p.vb=Math.max(0,p.vb-(now-p.vt)*20);p.vt=now;if(p.vb+d.length>12000)return;p.vb+=d.length;
      const o=Buffer.allocUnsafe(d.length+2);o.writeUInt16LE(p.id,0);d.copy(o,2);ovoz(p,o);{let uzoq=0;if(WN>1)for(const q of P.values())if(!q.ws&&q.s&&q.room==p.room&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<HEAR){uzoq=1;break}if(uzoq)tarqat({k:'ovoz',id:p.id,o})}return}
    if(now-p.mt>1000){p.mt=now;p.mc=0}if(++p.mc>40)return;
    let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!='object')return;
    if(m.t=='in'){chipta(p,m.c);p.n=clean(m.n);p.rq=raqam(m.q);p.nj=JSON.stringify([p.id,p.n,p.rq]);p.nom=p.eb=p.kor=null;p.xr=0;p.b=m.b==2?2:m.b==1?1:0;{const r=room(m.r);p.xm=null;if(r!='shahar')p.room=r;else if(!p.in||!/^shahar(-\d+)?$/.test(p.room))p.room=joyla(p)[0]}p.in=1;P.set(p.id,p);O.set(p.id,p);p.tola=1;ws.send(JSON.stringify({t:'hi',id:p.id,now}))}
    else if(m.t=='s'&&p.in&&Array.isArray(m.s)){const s=m.s; // x,z,burilish,tezlik,piyoda,mashina,rang,chiroq,rul,balandlik,gapiryapti
      p.s=[num(s[0],-9000,7000),num(s[1],-6000,6000),num(s[2],-1e4,1e4),num(s[3],-30,90),s[4]?1:0,mash(p,num(s[5],0,30)|0),num(s[6],0,30)|0,num(s[7],0,63)|0,num(s[8],-1,1),num(s[9],-1,40),s[10]?1:0];p.js=p.xj=p.kb=p.xb=p.ej=p.kc=null;p.yangi=1;
      // militsiya sahnasi: [holat, [o'rin,tur,x,z,y,burilish,qiyalik,gavda holati,tezlik], ...]
      p.e=Array.isArray(m.e)&&m.e.length<16?[num(m.e[0],0,9)|0,...m.e.slice(1).filter(a=>Array.isArray(a)&&a.length==9&&Math.hypot(a[2]-p.s[0],a[3]-p.s[1])<450).map(a=>[num(a[0],0,40)|0,num(a[1],0,9)|0,num(a[2],-9000,7000),num(a[3],-6000,6000),num(a[4],-2,45),num(a[5],-7,7),num(a[6],-4,4),(a[0]==30?mash(p,num(a[7],0,40)|0):num(a[7],0,40)|0),num(a[8],-20,60)]).map(a=>a[0]==38?tun(p,a):a)]:null}
    else if(m.t=='ch'){if(now-(p.cht||0)>1000){p.cht=now;chipta(p,m.c)}}
    else if(m.t=='a')admin(p,m,ip);
    // o'yinchidan o'yinchiga qisqa xabar: haydovchi yo'lovchini tushiradi
    else if(m.t=='x'&&p.in&&p.s&&m.k=='tush'&&Number.isInteger(m.to)){const q=P.get(m.to);if(q&&q.s&&q.room==p.room&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<60)ber(q,{t:'x',k:'tush',id:p.id})}
    // urilgan mashina egasiga: turtki tezligi, yo'nalishi va zarba nuqtasi
    else if(m.t=='x'&&p.in&&p.s&&m.k=='ur'&&Number.isInteger(m.to)&&Array.isArray(m.v)&&m.v.length==8){const q=P.get(m.to);if(q&&q!=p&&q.s&&q.room==p.room&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<25)ber(q,{t:'x',k:'ur',id:p.id,v:m.v.map((v,i)=>num(v,-(i<2?22:i==7?0:4),i<2?22:i==7?45:4))})}
    else if(m.t=='m'&&Number.isInteger(m.id)){p.mute??=new Set();if(m.on){if(p.mute.size<200)p.mute.add(m.id)}else p.mute.delete(m.id)}})});
let tk=0;
// Siqilgan uzatish (yangi sahifalar, 'in' da b:1). Boshi 0xFFFF, turi: 1 - yaqindagilar (21 bayt), 2 - xarita (8 bayt). Ism, raqam va militsiya sahnasi faqat o'zgarganda, matn bo'lib boradi
const UZOQ=100*100,bur=h=>Math.atan2(Math.sin(h),Math.cos(h));
const yaqinB=q=>{const s=q.s,b=Buffer.allocUnsafe(21);b.writeUInt16LE(q.id,0);b.writeInt32LE(Math.round(s[0]*100),2);b.writeInt32LE(Math.round(s[1]*100),6);b.writeInt16LE(Math.round(bur(s[2])*1e4),10);b.writeInt16LE(Math.round(s[3]*100),12);b[14]=s[4]|s[10]<<1;b[15]=s[5];b[16]=s[6];b[17]=s[7];b.writeInt8(Math.round(s[8]*100),18);b.writeInt16LE(Math.round(s[9]*100),19);return b};
const xaritaB=q=>{const b=Buffer.allocUnsafe(8);b.writeUInt16LE(q.id,0);b.writeInt16LE(Math.round(q.s[0]),2);b.writeInt16LE(Math.round(q.s[1]),4);b.writeInt8(Math.round(bur(q.s[2])*40),6);b[7]=q.e?q.e[0]:0;return b};
// 'in' da b:2 bo'lsa yanada ixcham: 3 - yaqindagilar (14 bayt, joylashuv 2 sm aniqlikda, kadr boshidagi nuqtadan hisoblanadi), 4 - xaritada o'zgarganlar va chiqib ketganlar (hammasi emas)
const KA=50,tor=v=>Math.round(v*KA);
const ixcham=(q,ox,oz)=>{const s=q.s,x=tor(s[0])-ox,z=tor(s[1])-oz;if(Math.abs(x)>32700||Math.abs(z)>32700)return null; // hozirgina uzoqqa ko'chgan
  let t=q.kc;if(!t){t=q.kc=Buffer.allocUnsafe(14);t.writeUInt16LE(q.id,0);const h=Math.round(bur(s[2])/(2*Math.PI)*4096)&4095,v=Math.min(4095,Math.round((s[3]+30)*32)),r=Math.round(s[8]*31)+31;t.writeUIntLE(h|v<<12,6,3);t.writeUIntLE(s[4]|s[10]<<1|s[5]<<2|s[6]<<7|r<<12|s[7]<<18,9,3);t.writeInt16LE(Math.round(s[9]*100),12)}
  const b=Buffer.from(t);b.writeInt16LE(x,2);b.writeInt16LE(z,4);return b};
// xaritadagi belgi: 5 metrdan ko'p siljisa yoki holati o'zgarsa yangilanadi
const belgi=q=>{const e=q.e?q.e[0]:0,m=q.bl;if(!m||m[1]!=e||Math.abs(m[2]-q.s[0])+Math.abs(m[3]-q.s[1])>5)q.bl=[(m?m[0]:0)+1,e,q.s[0],q.s[1],xaritaB(q)];return q.bl};
// Hammasi bitta yozuvda ketadi (cork): protsessor vaqtining yarmidan ko'pi tarmoqqa yozishga ketadi.
// 100 metrdan uzoqdagilar va turgan mashinalar har uchinchi kadrda, bir vaqtda boradi: yaqinida hech kim yurmayotgan o'yinchiga oradagi kadrlar umuman yuborilmaydi
const turgan=q=>Math.abs(q.s[3])<.05&&!q.s[4]&&!q.s[10];
function siq(p,R,Y,xar,now){const nom=p.nom??=new Map(),kor=p.kor,yk=new Set(),eb=p.eb??=new Map(),N=[],E=[],K=[],ix=p.b==2,ox=ix?tor(p.s[0]):0,oz=ix?tor(p.s[1]):0,toq=(tk+p.nb)%3==0,ism=q=>{if(nom.get(q.id)!==q.nj){nom.set(q.id,q.nj);N.push(q.nj)}};
  for(const[,q,d]of Y){yk.add(q.id);ism(q);const yangi=!kor?.has(q.id);if(d<UZOQ||toq||yangi){const e=q.e?q.ej??=JSON.stringify(q.e):'';if((eb.get(q.id)??'')!==e){eb.set(q.id,e);E.push(`[${q.id},${e||null}]`)}}
    if(toq||yangi||d<UZOQ&&!(turgan(q)&&q.tur>2)){const b=ix?ixcham(q,ox,oz):q.kb??=yaqinB(q);if(b)K.push(b)}}
  p.kor=yk;for(const id of eb.keys())if(!yk.has(id))eb.delete(id);
  let X=null;if(xar&&ix){const bor=p.xm??=new Map(),yq=new Set(),C=[],B=[];for(const q of R)if(q!=p){ism(q);yq.add(q.id);const m=belgi(q);if(bor.get(q.id)!==m){bor.set(q.id,m);B.push(m[4])}}for(const id of bor.keys())if(!yq.has(id)){bor.delete(id);nom.delete(id);C.push(id)}const t=Buffer.allocUnsafe(5+C.length*2);t[0]=t[1]=255;t[2]=4;t.writeUInt16LE(C.length,3);C.forEach((id,i)=>t.writeUInt16LE(id,5+i*2));X=[t,...B]}else if(xar){if(nom.size>1500)nom.clear();X=[Buffer.from([255,255,2])];for(const q of R)if(q!=p){ism(q);X.push(q.xb??=xaritaB(q))}}
  if(!toq&&!K.length&&!N.length&&!E.length&&!X)return;
  const so=p.ws._socket;so?.cork();
  if(N.length)p.ws.send(`{"t":"n","l":[${N}]}`);if(E.length)p.ws.send(`{"t":"e","l":[${E}]}`);if(X)p.ws.send(Buffer.concat(X));
  if(ix){const h=Buffer.allocUnsafe(17);h[0]=h[1]=255;h[2]=3;h.writeUInt32LE(now%4294967296,3);h.writeUInt16LE(R.length,7);h.writeInt32LE(ox,9);h.writeInt32LE(oz,13);p.ws.send(Buffer.concat([h,...K]));so?.uncork();return}
  const h=Buffer.allocUnsafe(13);h[0]=h[1]=255;h[2]=1;h.writeDoubleLE(now,3);h.writeUInt16LE(R.length,11);p.ws.send(Buffer.concat([h,...K]));so?.uncork()}
// Bir kadr (TICK) BOLAK bo'lakka bo'lingan: har bo'lakda o'yinchilarning bir qismi. Oradagi vaqtda server yangi ulanishlarni qabul qilib ulguradi.
// Server baribir ulgurmasa (kech), kadrlar ikki marta siyraklashadi: o'yin sekinlashadi, lekin ulanish to'xtab qolmaydi
let bo=0,X=new Map(),kech=0,oxir=0;
setInterval(()=>{const now=Date.now();kech+=((oxir?Math.min(1000,now-oxir-TICK/BOLAK):0)-kech)*.05;oxir=now;bo=(bo+1)%BOLAK;
  if(!bo){tk++;X=new Map();for(const q of P.values())if(q.s){q.tur=turgan(q)?(q.tur||0)+1:0;const l=X.get(q.room);l?l.push(q):X.set(q.room,[q])}}
  const siyrak=kech>TICK/2;for(const p of O.values()){if(p.nb%BOLAK!=bo||!p.in||!p.s||p.ws.readyState!=1||p.ws.bufferedAmount>120000)continue;const xar=!p.xr||(tk+p.nb)%XAR==0;if(siyrak&&!xar&&(tk+p.nb)%2)continue;const R=X.get(p.room);if(!R)continue;p.xr=1;const h=[],c=R.length;
  if(xar&&!p.b)for(const q of R)if(q!=p)h.push(q.xj??=JSON.stringify([q.id,q.n,Math.round(q.s[0]),Math.round(q.s[1]),Math.round(q.s[2]*100)/100,q.e?q.e[0]:0,q.rq||''])); // xarita uchun: shu xonadagi hamma, 5 soniyada bir
  // olomon joyda faqat eng yaqin YAQIN kishi to'liq uzatiladi (qolgani xaritada). Kim yaqinligi 0.3 soniyada bir qayta hisoblanadi; ko'rinib turgani almashib miltillamasin
  let Y=p.yq;if(Y&&(tk+p.nb)%3)Y=Y.filter(y=>P.get(y[1].id)==y[1]&&y[1].room==p.room);else{Y=[];const x=p.s[0],z=p.s[1];for(const q of R)if(q!=p&&P.get(q.id)==q){const a=q.s[0]-x,b=q.s[1]-z,d=a*a+b*b;if(d<SEE*SEE)Y.push([p.kor?.has(q.id)?d*.7:d,q,d])}if(Y.length>YAQIN){Y.sort((a,b)=>a[0]-b[0]);Y.length=YAQIN}}p.yq=Y;
  if(p.b){siq(p,R,Y,xar,now);continue}p.kor=new Set(Y.map(y=>y[1].id));const l=Y.map(([,q])=>q.js??=JSON.stringify([q.id,q.n,...q.s.map((v,i)=>i==2||i==8?Math.round(v*1000)/1000:Math.round(v*100)/100),...(q.e?[q.e]:[])]));
  p.ws.send(`{"t":"w","now":${now},"c":${c},"l":[${l}]${xar?`,"p":[${h}]`:''}}`)}},TICK/BOLAK);
// ikki marta ketma-ket javob bermagan aloqa uziladi (server band paytda bitta javob kechikishi mumkin)
setInterval(()=>{for(const p of O.values()){if(p.alive>1){p.ws.terminate();continue}p.alive++;p.ws.ping()}},25000);
srv.listen(PORT,'0.0.0.0',()=>console.log('tayyor',PORT));
