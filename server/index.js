// Namangan Drive: birga o'ynash serveri. O'yinchilar joylashuvi va ovozini faqat yaqindagilarga uzatadi.
// Hech narsa yozib olinmaydi va saqlanmaydi: ovoz ham, joylashuv ham faqat xotirada o'tadi.
// Admin (o'yin egasi) mashina, pul sovg'a qiladi, e'lon beradi: kalitini bilgan odamgina.
import http from 'node:http';
import {createHash,timingSafeEqual} from 'node:crypto';
import {WebSocketServer} from 'ws';
const PORT=process.env.PORT||8080,MAX=+process.env.MAX_PLAYERS||1000,SHAHAR=+process.env.SHAHAR||400,XAR=30,PER_IP=30,SEE=420,YAQIN=24,HEAR=45,TICK=100;
const ORIGINS=(process.env.ORIGINS||'https://namangandrive.uz,https://www.namangandrive.uz,http://namangandrive.uz,http://www.namangandrive.uz').split(',').map(s=>s.trim());
const P=new Map(),ips=new Map();let next=1;
// admin kaliti bu yerda yo'q: faqat uning xeshi saqlanadi (kalit 25 belgili tasodifiy kod)
const XESH=Buffer.from(process.env.ADMIN_XESH||'68ef61f71d2355b25948ebd46fe4114fb9a693e8af923f0592158bf67e1d9653','hex'),urin=new Map(),ban=new Map();
const kalit=c=>{const h=createHash('sha256').update('namangandrive:'+String(c??'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40)).digest();return h.length==XESH.length&&timingSafeEqual(h,XESH)};
// raqam belgisi: 50 N 777 DR ko'rinishidan boshqasi qabul qilinmaydi
const raqam=s=>{const m=/^(\d{2}) ([A-HJ-NO-VX-Z]) (\d{3}) ([A-HJ-NO-VX-Z]{2})$/.exec(String(s??''));return m&&m[3]!='000'?m[0]:''};
const ber=(p,o)=>{if(p.ws.readyState==1)p.ws.send(JSON.stringify(o))};
function admin(p,m,ip){const now=Date.now();
  if(m.k=='kir'){const u=urin.get(ip);if(u&&u[0]>=6&&now-u[1]<600000)return ber(p,{t:'a',k:'yoq',s:'Ko‘p urinish bo‘ldi, 10 daqiqadan keyin qayta kiring'});if(kalit(m.c)){p.adm=1;urin.delete(ip);return ber(p,{t:'a',k:'ok'})}urin.set(ip,[(u&&now-u[1]<600000?u[0]:0)+1,now]);return ber(p,{t:'a',k:'yoq',s:'Kalit to‘g‘ri kelmadi'})}
  if(!p.adm)return ber(p,{t:'a',k:'yoq',s:'Avval admin kalitini kiriting'});
  if(m.k=='royxat')return ber(p,{t:'a',k:'royxat',l:[...P.values()].filter(q=>q.in).slice(0,150).map(q=>[q.id,q.n,q.room==p.room?1:0,q.s?Math.round(q.s[0]):0,q.s?Math.round(q.s[1]):0,q.s?q.s[5]:0,q.rq||'',q.adm?1:0])});
  const L=m.id===0?[...P.values()].filter(q=>q.in):[P.get(m.id)].filter(q=>q&&q.in),ok=(s=L.length)=>ber(p,{t:'a',k:'yetdi',a:m.k,s});if(!L.length&&!['elon','vaqt'].includes(m.k))return ber(p,{t:'a',k:'yoq',s:'Bu o‘yinchi chiqib ketgan'});
  if(m.k=='mashina'&&Number.isInteger(m.i)&&m.i>=0&&m.i<40){for(const q of L)ber(q,{t:'sov',k:'mashina',i:m.i,n:p.n});ok()}
  else if(m.k=='pul'){const s=Math.round(num(m.s,1000,2e9));if(s<1000)return;for(const q of L)ber(q,{t:'sov',k:'pul',s,n:p.n});ok()}
  else if(m.k=='tamir'){for(const q of L)ber(q,{t:'sov',k:'tamir',n:p.n});ok()}
  else if(m.k=='elon'){const s=String(m.m??'').normalize('NFC').replace(/[^\p{L}\p{N}\p{P}\p{Sc}+ ]/gu,'').replace(/\s+/g,' ').trim().slice(0,110);if(!s)return;let n=0;for(const q of P.values())if(q.in){ber(q,{t:'sov',k:'elon',m:s,n:p.n});n++}ok(n)}
  else if(m.k=='vaqt'&&['tun','kech','kun','avto'].includes(m.v)){let n=0;for(const q of P.values())if(q.in){ber(q,{t:'sov',k:'vaqt',v:m.v,n:p.n});n++}ok(n)}
  else if(m.k=='chaqir'){let n=0;for(const q of L)if(q!=p&&q.room==p.room&&p.s){ber(q,{t:'sov',k:'bor',x:p.s[0],z:p.s[1],n:p.n});n++}ok(n)}
  else if(m.k=='chiqar'&&m.id){const q=L[0];if(q.adm)return ber(p,{t:'a',k:'yoq',s:'Adminni chiqarib bo‘lmaydi'});ber(q,{t:'sov',k:'chiqar'});ban.set(q.ip,now+600000);setTimeout(()=>q.ws.close(4001,'admin'),300);ok()}}
const num=(v,a,b)=>typeof v=='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):0;
const clean=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} ._'‘’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14)||'Mehmon';
const room=s=>String(s??'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24)||'shahar';
// umumiy shahar SHAHAR kishidan oshsa, yangisi ochiladi (shahar, shahar-2, ...): eng gavjum, lekin joyi bor shahar tanlanadi
const joyla=p=>{const n=new Map();for(const q of P.values())if(q!=p&&q.in)n.set(q.room,(n.get(q.room)||0)+1);let b='',k=-1;for(let i=1;i<=Math.ceil(MAX/SHAHAR)+1;i++){const r=i>1?'shahar-'+i:'shahar',c=n.get(r)||0;if(c<SHAHAR&&c>k){b=r;k=c}}return[b||'shahar',Math.max(0,k)]};
// Namangandagi hozirgi ob-havo (Open-Meteo): server 10 daqiqada bir marta oladi, o'yinchilar shu yerdan o'qiydi. [0 yog'insiz | 1 yomg'ir | 2 qor, kuchi 0-1, bulut 0-1, momaqaldiroq]
const HAVO=process.env.HAVO_URL||'https://api.open-meteo.com/v1/forecast?latitude=41.0&longitude=71.67&current=weather_code,cloud_cover';let havo=null,havoT=0;
const ob=(k,b)=>{const q=[71,73,75,77,85,86].includes(k)?2:k>=51&&k<=67||k>=80&&k<=82||k>=95&&k<=99?1:0;return[q,!q?0:[65,67,75,82,86,97,99].includes(k)?1:[51,53,56,61,66,71,77,80,85].includes(k)?.45:.75,Math.round(num(b,0,100))/100,k>=95?1:0]};
async function havoOl(){try{const r=await fetch(HAVO,{signal:AbortSignal.timeout(10000)}),c=(await r.json()).current;if(!r.ok||!Number.isInteger(c?.weather_code))throw new Error('javob '+r.status);havo=ob(c.weather_code,c.cloud_cover);havoT=Date.now()}catch(e){console.log('ob-havo olinmadi:',e.message);if(Date.now()-havoT>54e5)havo=null}setTimeout(havoOl,havo&&Date.now()-havoT<6e4?6e5:12e4)}
havoOl();
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});r.end(JSON.stringify({ok:true,online:P.size,h:havo,j:Math.floor(joyla()[1]/100)%4}))});
const wss=new WebSocketServer({server:srv,maxPayload:2048,verifyClient:({req},cb)=>{const o=req.headers.origin||'';cb(ORIGINS.includes('*')||ORIGINS.includes(o),403)}});
wss.on('connection',(ws,req)=>{
  // Railway proksisi haqiqiy manzilni x-real-ip da beradi
  const ip=String(req.headers['x-real-ip']||req.socket.remoteAddress);{const b=ban.get(ip);if(b>Date.now()){ws.close(4001,'admin');return}if(b)ban.delete(ip)}
  if(P.size>=MAX||(ips.get(ip)||0)>=PER_IP){ws.close(1013,'full');return}ips.set(ip,(ips.get(ip)||0)+1);
  let id;do id=next++&65535;while(!id||id==65535||P.has(id));const p={id,ws,ip,s:null,room:'shahar',n:'Mehmon',in:0,mt:0,mc:0,vb:0,vt:Date.now(),alive:true};
  ws.on('pong',()=>p.alive=true);ws.on('error',()=>{});
  ws.on('close',()=>{P.delete(p.id);const k=(ips.get(ip)||1)-1;k?ips.set(ip,k):ips.delete(ip)});
  ws.on('message',(d,bin)=>{const now=Date.now();
    if(bin){ // ovoz: 16 kHz mu-law, soniyasiga ko'pi bilan 20 KB
      if(!p.s||!p.in||d.length>1000)return;p.vb=Math.max(0,p.vb-(now-p.vt)*20);p.vt=now;if(p.vb+d.length>12000)return;p.vb+=d.length;
      const o=Buffer.allocUnsafe(d.length+2);o.writeUInt16LE(p.id,0);d.copy(o,2);
      for(const q of P.values())if(q!=p&&q.in&&q.s&&q.room==p.room&&!q.mute?.has(p.id)&&q.ws.bufferedAmount<60000&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<HEAR)q.ws.send(o,{binary:true});return}
    if(now-p.mt>1000){p.mt=now;p.mc=0}if(++p.mc>40)return;
    let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!='object')return;
    if(m.t=='in'){p.n=clean(m.n);p.rq=raqam(m.q);p.nj=JSON.stringify([p.id,p.n,p.rq]);p.b=m.b==1;{const r=room(m.r);if(r!='shahar')p.room=r;else if(!p.in||!/^shahar(-\d+)?$/.test(p.room))p.room=joyla(p)[0]}p.in=1;P.set(p.id,p);ws.send(JSON.stringify({t:'hi',id:p.id,now}))}
    else if(m.t=='s'&&p.in&&Array.isArray(m.s)){const s=m.s; // x,z,burilish,tezlik,piyoda,mashina,rang,chiroq,rul,balandlik,gapiryapti
      p.s=[num(s[0],-9000,7000),num(s[1],-6000,6000),num(s[2],-1e4,1e4),num(s[3],-30,90),s[4]?1:0,num(s[5],0,30)|0,num(s[6],0,30)|0,num(s[7],0,63)|0,num(s[8],-1,1),num(s[9],-1,40),s[10]?1:0];
      // militsiya sahnasi: [holat, [o'rin,tur,x,z,y,burilish,qiyalik,gavda holati,tezlik], ...]
      p.e=Array.isArray(m.e)&&m.e.length<16?[num(m.e[0],0,9)|0,...m.e.slice(1).filter(a=>Array.isArray(a)&&a.length==9&&Math.hypot(a[2]-p.s[0],a[3]-p.s[1])<450).map(a=>[num(a[0],0,40)|0,num(a[1],0,9)|0,num(a[2],-9000,7000),num(a[3],-6000,6000),num(a[4],-2,45),num(a[5],-7,7),num(a[6],-4,4),num(a[7],0,40)|0,num(a[8],-20,60)])]:null}
    else if(m.t=='a')admin(p,m,ip);
    // o'yinchidan o'yinchiga qisqa xabar: haydovchi yo'lovchini tushiradi
    else if(m.t=='x'&&p.in&&p.s&&m.k=='tush'&&Number.isInteger(m.to)){const q=P.get(m.to);if(q&&q.s&&q.room==p.room&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<60)ber(q,{t:'x',k:'tush',id:p.id})}
    // urilgan mashina egasiga: turtki tezligi, yo'nalishi va zarba nuqtasi
    else if(m.t=='x'&&p.in&&p.s&&m.k=='ur'&&Number.isInteger(m.to)&&Array.isArray(m.v)&&m.v.length==8){const q=P.get(m.to);if(q&&q!=p&&q.s&&q.room==p.room&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<25)ber(q,{t:'x',k:'ur',id:p.id,v:m.v.map((v,i)=>num(v,-(i<2?22:i==7?0:4),i<2?22:i==7?45:4))})}
    else if(m.t=='m'&&Number.isInteger(m.id)){p.mute??=new Set();if(m.on){if(p.mute.size<200)p.mute.add(m.id)}else p.mute.delete(m.id)}})});
let tk=0;
// Siqilgan uzatish (yangi sahifalar, 'in' da b:1). Boshi 0xFFFF, turi: 1 - yaqindagilar (21 bayt), 2 - xarita (8 bayt). Ism, raqam va militsiya sahnasi faqat o'zgarganda, matn bo'lib boradi
const UZOQ=150*150,bur=h=>Math.atan2(Math.sin(h),Math.cos(h));
const yaqinB=q=>{const s=q.s,b=Buffer.allocUnsafe(21);b.writeUInt16LE(q.id,0);b.writeInt32LE(Math.round(s[0]*100),2);b.writeInt32LE(Math.round(s[1]*100),6);b.writeInt16LE(Math.round(bur(s[2])*1e4),10);b.writeInt16LE(Math.round(s[3]*100),12);b[14]=s[4]|s[10]<<1;b[15]=s[5];b[16]=s[6];b[17]=s[7];b.writeInt8(Math.round(s[8]*100),18);b.writeInt16LE(Math.round(s[9]*100),19);return b};
const xaritaB=q=>{const b=Buffer.allocUnsafe(8);b.writeUInt16LE(q.id,0);b.writeInt16LE(Math.round(q.s[0]),2);b.writeInt16LE(Math.round(q.s[1]),4);b.writeInt8(Math.round(bur(q.s[2])*40),6);b[7]=q.e?q.e[0]:0;return b};
function siq(p,R,Y,xar,now){const nom=p.nom??=new Map(),kor=p.kor,yk=new Set(),eb=p.eb??=new Map(),N=[],E=[],K=[],ism=q=>{if(nom.get(q.id)!==q.nj){nom.set(q.id,q.nj);N.push(q.nj)}};
  for(const[,q,d]of Y){yk.add(q.id);ism(q);const e=q.e?q.ej??=JSON.stringify(q.e):'';if((eb.get(q.id)??'')!==e){eb.set(q.id,e);E.push(`[${q.id},${e||null}]`)}
    // 150 metrdan uzoqdagisi uch marta siyrakroq boradi
    if(d<UZOQ||!kor?.has(q.id)||(tk+q.id)%3==0)K.push(q.kb??=yaqinB(q))}
  p.kor=yk;for(const id of eb.keys())if(!yk.has(id))eb.delete(id);
  let X=null;if(xar){if(nom.size>1500)nom.clear();X=[Buffer.from([255,255,2])];for(const q of R)if(q!=p){ism(q);X.push(q.xb??=xaritaB(q))}}
  if(N.length)p.ws.send(`{"t":"n","l":[${N}]}`);if(E.length)p.ws.send(`{"t":"e","l":[${E}]}`);if(X)p.ws.send(Buffer.concat(X));
  const h=Buffer.allocUnsafe(13);h[0]=h[1]=255;h[2]=1;h.writeDoubleLE(now,3);h.writeUInt16LE(R.length,11);p.ws.send(Buffer.concat([h,...K]))}
setInterval(()=>{const now=Date.now(),X=new Map();tk++;for(const q of P.values())if(q.s){q.js=q.xj=q.kb=q.xb=q.ej=null;const l=X.get(q.room);l?l.push(q):X.set(q.room,[q])}for(const p of P.values()){if(!p.in||!p.s||p.ws.readyState!=1||p.ws.bufferedAmount>120000)continue;const h=[],xar=!p.xr||(tk+p.id)%XAR==0;p.xr=1;const R=X.get(p.room),c=R.length;
  if(xar&&!p.b)for(const q of R)if(q!=p)h.push(q.xj??=JSON.stringify([q.id,q.n,Math.round(q.s[0]),Math.round(q.s[1]),Math.round(q.s[2]*100)/100,q.e?q.e[0]:0,q.rq||''])); // xarita uchun: shu xonadagi hamma, 3 soniyada bir
  // olomon joyda faqat eng yaqin YAQIN kishi to'liq uzatiladi (qolgani xaritada). Kim yaqinligi 0.3 soniyada bir qayta hisoblanadi; ko'rinib turgani almashib miltillamasin
  let Y=p.yq;if(Y&&(tk+p.id)%3)Y=Y.filter(y=>P.get(y[1].id)==y[1]&&y[1].room==p.room);else{Y=[];const x=p.s[0],z=p.s[1];for(const q of R)if(q!=p){const a=q.s[0]-x,b=q.s[1]-z,d=a*a+b*b;if(d<SEE*SEE)Y.push([p.kor?.has(q.id)?d*.7:d,q,d])}if(Y.length>YAQIN){Y.sort((a,b)=>a[0]-b[0]);Y.length=YAQIN}}p.yq=Y;
  if(p.b){siq(p,R,Y,xar,now);continue}p.kor=new Set(Y.map(y=>y[1].id));const l=Y.map(([,q])=>q.js??=JSON.stringify([q.id,q.n,...q.s.map((v,i)=>i==2||i==8?Math.round(v*1000)/1000:Math.round(v*100)/100),...(q.e?[q.e]:[])]));
  p.ws.send(`{"t":"w","now":${now},"c":${c},"l":[${l}]${xar?`,"p":[${h}]`:''}}`)}},TICK);
setInterval(()=>{for(const p of P.values()){if(!p.alive){p.ws.terminate();continue}p.alive=false;p.ws.ping()}},25000);
srv.listen(PORT,'0.0.0.0',()=>console.log('tayyor',PORT));
