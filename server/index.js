// Namangan Drive: birga o'ynash serveri. O'yinchilar joylashuvi va ovozini faqat yaqindagilarga uzatadi.
// Hech narsa yozib olinmaydi va saqlanmaydi: ovoz ham, joylashuv ham faqat xotirada o'tadi.
import http from 'node:http';
import {WebSocketServer} from 'ws';
const PORT=process.env.PORT||8080,MAX=+process.env.MAX_PLAYERS||120,PER_IP=6,SEE=420,HEAR=45,TICK=100;
const ORIGINS=(process.env.ORIGINS||'https://namangandrive.uz,https://www.namangandrive.uz,http://namangandrive.uz,http://www.namangandrive.uz').split(',').map(s=>s.trim());
const P=new Map(),ips=new Map();let next=1;
const num=(v,a,b)=>typeof v=='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):0;
const clean=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} ._'‘’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14)||'Mehmon';
const room=s=>String(s??'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,24)||'shahar';
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});r.end(JSON.stringify({ok:true,online:P.size}))});
const wss=new WebSocketServer({server:srv,maxPayload:2048,verifyClient:({req},cb)=>{const o=req.headers.origin||'';cb(ORIGINS.includes('*')||ORIGINS.includes(o),403)}});
wss.on('connection',(ws,req)=>{
  // Railway proksisi haqiqiy manzilni x-real-ip da beradi
  const ip=String(req.headers['x-real-ip']||req.socket.remoteAddress);
  if(P.size>=MAX||(ips.get(ip)||0)>=PER_IP){ws.close(1013,'full');return}ips.set(ip,(ips.get(ip)||0)+1);
  const p={id:next++&65535||next++,ws,s:null,room:'shahar',n:'Mehmon',in:0,mt:0,mc:0,vb:0,vt:Date.now(),alive:true};
  ws.on('pong',()=>p.alive=true);ws.on('error',()=>{});
  ws.on('close',()=>{P.delete(p.id);const k=(ips.get(ip)||1)-1;k?ips.set(ip,k):ips.delete(ip)});
  ws.on('message',(d,bin)=>{const now=Date.now();
    if(bin){ // ovoz: 16 kHz mu-law, soniyasiga ko'pi bilan 20 KB
      if(!p.s||!p.in||d.length>1000)return;p.vb=Math.max(0,p.vb-(now-p.vt)*20);p.vt=now;if(p.vb+d.length>12000)return;p.vb+=d.length;
      const o=Buffer.allocUnsafe(d.length+2);o.writeUInt16LE(p.id,0);d.copy(o,2);
      for(const q of P.values())if(q!=p&&q.in&&q.s&&q.room==p.room&&!q.mute?.has(p.id)&&q.ws.bufferedAmount<60000&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<HEAR)q.ws.send(o,{binary:true});return}
    if(now-p.mt>1000){p.mt=now;p.mc=0}if(++p.mc>40)return;
    let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!='object')return;
    if(m.t=='in'){p.n=clean(m.n);p.room=room(m.r);p.in=1;P.set(p.id,p);ws.send(JSON.stringify({t:'hi',id:p.id,now}))}
    else if(m.t=='s'&&p.in&&Array.isArray(m.s)){const s=m.s; // x,z,burilish,tezlik,piyoda,mashina,rang,chiroq,rul,balandlik,gapiryapti
      p.s=[num(s[0],-9000,7000),num(s[1],-6000,6000),num(s[2],-1e4,1e4),num(s[3],-30,90),s[4]?1:0,num(s[5],0,30)|0,num(s[6],0,30)|0,num(s[7],0,63)|0,num(s[8],-1,1),num(s[9],-1,40),s[10]?1:0];
      // militsiya sahnasi: [holat, [o'rin,tur,x,z,y,burilish,qiyalik,gavda holati,tezlik], ...]
      p.e=Array.isArray(m.e)&&m.e.length<16?[num(m.e[0],0,9)|0,...m.e.slice(1).filter(a=>Array.isArray(a)&&a.length==9&&Math.hypot(a[2]-p.s[0],a[3]-p.s[1])<450).map(a=>[num(a[0],0,40)|0,num(a[1],0,9)|0,num(a[2],-9000,7000),num(a[3],-6000,6000),num(a[4],-2,45),num(a[5],-7,7),num(a[6],-4,4),num(a[7],0,40)|0,num(a[8],-20,60)])]:null}
    else if(m.t=='m'&&Number.isInteger(m.id)){p.mute??=new Set();if(m.on){if(p.mute.size<200)p.mute.add(m.id)}else p.mute.delete(m.id)}})});
let tk=0;
setInterval(()=>{const now=Date.now(),xar=++tk%10==0;for(const p of P.values()){if(!p.in||!p.s||p.ws.readyState!=1||p.ws.bufferedAmount>120000)continue;const l=[],h=[];let c=0;
  for(const q of P.values()){if(q.room!=p.room||!q.s)continue;c++;if(xar&&q!=p)h.push([q.id,q.n,Math.round(q.s[0]),Math.round(q.s[1]),Math.round(q.s[2]*100)/100,q.e?q.e[0]:0]); // xarita uchun: shu xonadagi hamma
    if(q!=p&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<SEE)l.push([q.id,q.n,...q.s.map(v=>Math.round(v*1000)/1000),...(q.e?[q.e]:[])])}
  p.ws.send(JSON.stringify({t:'w',now,c,l,...(xar?{p:h}:{})}))}},TICK);
setInterval(()=>{for(const p of P.values()){if(!p.alive){p.ws.terminate();continue}p.alive=false;p.ws.ping()}},25000);
srv.listen(PORT,'0.0.0.0',()=>console.log('tayyor',PORT));
