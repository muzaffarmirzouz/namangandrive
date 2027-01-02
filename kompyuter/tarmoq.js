// Bitta tarmoqdagi (kabel yoki Wi-Fi) kompyuterlar internetsiz birga o'ynashi. Bitta kompyuter o'yinni ochadi (Mezbon), qolganlari uni o'zi topib qo'shiladi.
// Bu o'yin serverining nusxasi emas: kichik uzatgich, sahifadagi net.js tushunadigan xabarlarning o'zinigina biladi. Pul, akkaunt va admin bu yerda umuman yo'q:
// bunday xabarlar yuborilmaydi ham, qabul ham qilinmaydi, shuning uchun mezbon hech kimga pul yoki mashina bera olmaydi.
// Faqat o'z tarmog'idagi manzillar bilan gaplashadi (ichki), internetdan ulanib bo'lmaydi. Mezbon yopsa, port ham yopiladi.
import dgram from 'node:dgram';
import net from 'node:net';
import os from 'node:os';
import {randomBytes} from 'node:crypto';
export const PORT=47624,V=1,ENG=24;
const TICK=100,SEE=420,YAQIN=24,HEAR=45,XAR=5000,JIM=12000;

/* ---------- Manzil ---------- */
const son=ip=>ip.split('.').reduce((j,x)=>j*256+ +x,0)>>>0,v4=ip=>{const m=/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(String(ip||''));return m&&m[1].split('.').every(x=>+x<256)?m[1]:''};
const xususiy=ip=>/^(10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
/** shu kompyuterning mahalliy tarmoqdagi manzillari: [{ip,niqob,keng}] */
export const kartalar=(I=os.networkInterfaces())=>Object.values(I).flat().filter(a=>a&&!a.internal&&(a.family=='IPv4'||a.family==4)&&xususiy(a.address)).map(a=>{const m=son(a.netmask);return{ip:a.address,niqob:m,keng:[24,16,8,0].map(k=>((son(a.address)|~m)>>>0)>>>k&255).join('.')}});
/** manzil shu kompyuterning o'zi yoki u bilan bitta mahalliy tarmoqdami */
export const ichki=(ip,K=kartalar())=>{const a=v4(ip);if(!a)return false;if(/^127\./.test(a))return true;return xususiy(a)&&K.some(k=>((son(a)^son(k.ip))&k.niqob)===0)};

/* ---------- Xabarni tekshirish: narigi tomonga ishonilmaydi, faqat kutilgan shakldagi son va yozuvlar o'tadi ---------- */
const num=(v,a,b)=>typeof v=='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):0,butun=(v,a,b)=>Math.trunc(num(v,a,b)),yax=(v,k)=>Math.round(v*k)/k;
export const ism=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} ._'‘’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14)||'Mehmon';
const raqam=s=>/^\d{2} [A-HJ-NO-VX-Z] \d{3} [A-HJ-NO-VX-Z]{2}$/.test(String(s??''))?String(s):'';
// x, z, burilish, tezlik, piyoda, mashina, rang, chiroq, rul, balandlik, gapiryapti
const joy=s=>[yax(num(s[0],-9000,7000),100),yax(num(s[1],-6000,6000),100),yax(num(s[2],-1e4,1e4),1000),yax(num(s[3],-30,90),100),s[4]?1:0,butun(s[5],0,60),butun(s[6],0,30),butun(s[7],0,63),yax(num(s[8],-1,1),1000),yax(num(s[9],-1,40),100),s[10]?1:0];
// yonidagi narsalar: [holat, [o'rin,tur,x,z,y,burilish,qiyalik,gavda,tezlik], ...]
const sahna=e=>Array.isArray(e)&&e.length<16?[butun(e[0],0,9),...e.slice(1).filter(a=>Array.isArray(a)&&a.length==9).map(a=>[butun(a[0],0,40),butun(a[1],0,9),num(a[2],-9000,7000),num(a[3],-6000,6000),num(a[4],-2,45),num(a[5],-7,7),num(a[6],-4,4),num(a[7],0,60),num(a[8],-20,60)])]:null;
const zarba=v=>Array.isArray(v)&&v.length==8?v.map((x,i)=>num(x,-(i<2?22:i==7?0:4),i<2?22:i==7?45:4)):null;
const idmi=i=>Number.isInteger(i)&&i>0&&i<65535;
/** sahifadan mezbonga ketadigan xabar. Chipta, admin kaliti va boshqa ortiqcha narsa shu yerda qoladi */
export function chiqar(m){if(!m||typeof m!='object')return null;switch(m.t){case'in':return{t:'in',n:ism(m.n),q:raqam(m.q),g:m.g===2?2:1};case's':return Array.isArray(m.s)?{t:'s',s:joy(m.s),...(m.e?{e:sahna(m.e)}:{})}:null;case'm':return idmi(m.id)?{t:'m',id:m.id,on:m.on?1:0}:null;
  case'x':return!idmi(m.to)?null:m.k=='tush'?{t:'x',k:'tush',to:m.to}:m.k=='ur'&&zarba(m.v)?{t:'x',k:'ur',to:m.to,v:zarba(m.v)}:null}return null}
/** mezbondan kelgan xabar: sahifaga faqat shular o'tadi */
export function kirit(m){if(!m||typeof m!='object')return null;switch(m.t){case'hi':return idmi(m.id)?{t:'hi',id:m.id,now:num(m.now,0,9e15)}:null;case'j':return{t:'j',n:butun(m.n,0,999)};
  case'n':return Array.isArray(m.l)?{t:'n',l:m.l.slice(0,64).filter(a=>Array.isArray(a)&&idmi(a[0])).map(a=>[a[0],ism(a[1]),raqam(a[2]),a[3]===2?2:1])}:null;
  case'w':return Array.isArray(m.l)?{t:'w',now:num(m.now,0,9e15),c:butun(m.c,0,999),l:m.l.slice(0,64).filter(a=>Array.isArray(a)&&idmi(a[0])).map(a=>{const e=sahna(a[13]);return[a[0],ism(a[1]),...joy(a.slice(2,13)),...(e?[e]:[])]}),...(Array.isArray(m.p)?{p:m.p.slice(0,64).filter(a=>Array.isArray(a)&&idmi(a[0])).map(a=>[a[0],ism(a[1]),num(a[2],-9000,7000),num(a[3],-6000,6000),num(a[4],-7,7),butun(a[5],0,9),raqam(a[6])])}:{})}:null;
  case'x':return!idmi(m.id)?null:m.k=='tush'?{t:'x',k:'tush',id:m.id}:m.k=='ur'&&zarba(m.v)?{t:'x',k:'ur',id:m.id,v:zarba(m.v)}:null;case'yop':return{t:'yop',s:butun(m.s,0,3)}}return null}

/* ---------- Ulanish: uzunligi (4 bayt), turi (0 matn, 1 ovoz, 2 tirikman), mazmuni ---------- */
function quvur(s,{eng,xabar,yopildi}){let B=Buffer.alloc(0),oxir=Date.now(),tugadi=false;s.setNoDelay(true);
  const yoz=(tur,b)=>{if(tugadi||s.destroyed)return false;if(s.writableLength>3e6){tug();return false}const h=Buffer.allocUnsafe(5);h.writeUInt32BE(b.length,0);h[4]=tur;s.cork();s.write(h);s.write(b);s.uncork();return true};
  const tug=()=>{if(tugadi)return;tugadi=true;clearInterval(v);s.destroy();yopildi()};
  const v=setInterval(()=>{if(Date.now()-oxir>JIM)return tug();yoz(2,Buffer.alloc(0))},3000);
  s.on('data',d=>{oxir=Date.now();B=B.length?Buffer.concat([B,d]):d;while(B.length>=5&&!tugadi){const n=B.readUInt32BE(0),t=B[4];if(n>eng||t>2)return tug();if(B.length<5+n)break;const b=B.subarray(5,5+n);B=B.subarray(5+n);if(t==0){let m;try{m=JSON.parse(b)}catch{return tug()}xabar(m)}else if(t==1)xabar(Buffer.from(b))}});
  s.on('error',()=>{});s.on('close',tug);
  return{yubor:x=>Buffer.isBuffer(x)?yoz(1,x):yoz(0,Buffer.from(typeof x=='string'?x:JSON.stringify(x))),yop:()=>{if(!tugadi){s.end();setTimeout(tug,300).unref()}},band:()=>s.writableLength}}

/* ---------- Mezbon ---------- */
export class Mezbon{
  constructor({nom='',port=PORT,eng=ENG,jurnal=()=>{}}={}){Object.assign(this,{nom:ism(nom),port,eng,jurnal,P:new Map,next:0,id:randomBytes(6).toString('hex'),S:new Set});}
  async och(){const srv=net.createServer(s=>this.kel(s));srv.maxConnections=this.eng+8;
    const tingla=p=>new Promise((r,x)=>{srv.once('error',x);srv.listen(p,'0.0.0.0',()=>{srv.removeListener('error',x);r()})});try{await tingla(this.port)}catch(e){if(e.code!='EADDRINUSE')throw e;await tingla(0)}
    srv.on('error',e=>this.jurnal('tarmoq:',e));this.srv=srv;this.tcp=srv.address().port;
    // boshqa kompyuterlar "kim o'yin ochgan?" deb butun tarmoqdan so'raydi, shu yerdan javob beriladi
    const u=dgram.createSocket('udp4');u.on('error',e=>{this.jurnal('qidiruv:',e);try{u.close()}catch{}this.udp=null});u.on('message',(b,r)=>{if(b.length>200||!ichki(r.address))return;let m;try{m=JSON.parse(b)}catch{return}if(m?.nd===1&&m.q==='qidir')u.send(JSON.stringify(this.haqida()),r.port,r.address,()=>{})});u.bind(this.port,()=>{});this.udp=u;
    this.v=setInterval(()=>this.kadr(),TICK);return this}
  haqida(){return{nd:1,h:this.id,n:this.nom,k:[...this.P.values()].filter(p=>p.in).length,m:this.eng,p:this.tcp,v:V}}
  yop(){clearInterval(this.v);for(const p of this.P.values()){p.q.yubor({t:'yop',s:1});p.q.yop()}for(const s of this.S)setTimeout(()=>s.destroy(),400).unref();this.P.clear();this.srv?.close();try{this.udp?.close()}catch{}this.udp=null}
  kel(s){if(!ichki(s.remoteAddress)||this.P.size>=this.eng+8){s.destroy();return}this.S.add(s);s.on('close',()=>this.S.delete(s));let p;const q=quvur(s,{eng:4096,xabar:m=>this.xabar(p,m),yopildi:()=>this.ket(p)});p=this.qosh(q);setTimeout(()=>{if(!p.in&&this.P.has(p.id))q.yop()},10000).unref()}
  /** shu kompyuterdagi o'yinning o'zi: tarmoqsiz ulanadi. f(xabar yoki ovoz), yopildi() */
  ichdan(f,yopildi){let p;const q={yubor:x=>{f(Buffer.isBuffer(x)?x:typeof x=='string'?JSON.parse(x):x);return true},yop:()=>{if(this.P.has(p.id))this.ket(p);yopildi()},band:()=>0};p=this.qosh(q);return{yubor:m=>this.xabar(p,m),yop:()=>this.ket(p)}}
  qosh(q){do this.next=this.next%65000+1;while(this.P.has(this.next));const p={id:this.next,q,n:'Mehmon',s:null,in:0,mute:new Set,tz:[Date.now(),0],t0:0,xr:0};this.P.set(p.id,p);return p}
  ket(p){if(!p||this.P.get(p.id)!==p)return;this.P.delete(p.id);this.hamma({t:'j',n:this.haqida().k})}
  hamma(m){const j=JSON.stringify(m);for(const p of this.P.values())if(p.in)p.q.yubor(j)}
  xabar(p,m){if(!p||this.P.get(p.id)!==p)return;const now=Date.now();if(now-p.tz[0]>1000)p.tz=[now,0];if(++p.tz[1]>120)return; // ovoz 25 ta, joylashuv 10 ta: bundan ko'pi kerak emas
    if(Buffer.isBuffer(m)){if(!p.s||m.length<20||m.length>1000)return;const o=Buffer.allocUnsafe(m.length+2);o.writeUInt16LE(p.id,0);m.copy(o,2);for(const q of this.P.values())if(q!=p&&q.in&&q.s&&!q.mute.has(p.id)&&q.q.band()<2e5&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<HEAR)q.q.yubor(o);return}
    m=chiqar(m);if(!m)return;
    if(m.t=='in'){if(!p.in&&this.haqida().k>=this.eng){p.q.yubor({t:'yop',s:2});p.q.yop();return}Object.assign(p,{in:1,n:m.n,rq:m.q,g:m.g,xr:0});p.q.yubor({t:'hi',id:p.id,now});const a=[p.id,p.n,p.rq,p.g];p.q.yubor({t:'n',l:[...this.P.values()].filter(q=>q.in&&q!=p).map(q=>[q.id,q.n,q.rq,q.g])});for(const q of this.P.values())if(q!=p&&q.in)q.q.yubor({t:'n',l:[a]});this.hamma({t:'j',n:this.haqida().k})}
    else if(!p.in)return;else if(m.t=='s'){p.s=m.s;p.e=m.e||null;p.j=null}
    else if(m.t=='m'){if(!m.on)p.mute.delete(m.id);else if(p.mute.size<200)p.mute.add(m.id)}
    else if(m.t=='x'){const q=this.P.get(m.to);if(q&&q!=p&&q.s&&p.s&&Math.hypot(q.s[0]-p.s[0],q.s[1]-p.s[1])<(m.k=='ur'?25:60))q.q.yubor({t:'x',k:m.k,id:p.id,...(m.v?{v:m.v}:{})})}}
  kadr(){const now=Date.now(),L=[...this.P.values()].filter(p=>p.in&&p.s);for(const p of L){if(p.q.band()>3e5)continue;const[x,z]=p.s,Y=[];for(const q of L)if(q!=p){const d=(q.s[0]-x)**2+(q.s[1]-z)**2;if(d<SEE*SEE)Y.push([d,q])}if(Y.length>YAQIN){Y.sort((a,b)=>a[0]-b[0]);Y.length=YAQIN}
      const xar=now-p.xr>XAR;if(xar)p.xr=now;p.q.yubor(`{"t":"w","now":${now},"c":${L.length},"l":[${Y.map(([,q])=>q.j??=JSON.stringify([q.id,q.n,...q.s,...(q.e?[q.e]:[])]))}]${xar?`,"p":${JSON.stringify(L.filter(q=>q!=p).map(q=>[q.id,q.n,Math.round(q.s[0]),Math.round(q.s[1]),yax(Math.atan2(Math.sin(q.s[2]),Math.cos(q.s[2])),100),q.e?q.e[0]:0,q.rq]))}`:''}}`)}}
}

/* ---------- Qo'shiluvchi ---------- */
/** yozilgan manzil: 192.168.1.5 yoki 192.168.1.5:47624 -> [ip,port] yoki null */
export const manzilOqi=s=>{const m=/^\s*(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{2,5}))?\s*$/.exec(String(s||''));return m&&v4(m[1])&&(!m[2]||+m[2]<65536)?[v4(m[1]),+m[2]||PORT]:null};
/** mezbonga ulanadi. f.ochildi(), f.xabar(obyekt yoki ovoz), f.yopildi(sabab: 0 uzildi, 1 mezbon yopdi, 2 to'la, 3 topilmadi) */
export function mijoz([ip,port],f){if(!ichki(ip)){setImmediate(()=>f.yopildi(3));return{yubor:()=>{},yop:()=>{}}}let ochiq=false,sabab=3,q=null,tug=false;const s=net.connect({host:ip,port,family:4}),t=setTimeout(()=>s.destroy(),5000),yopildi=()=>{if(tug)return;tug=true;clearTimeout(t);f.yopildi(sabab)};
  s.on('error',()=>{});s.on('close',yopildi);s.on('connect',()=>{clearTimeout(t);ochiq=true;sabab=0;q=quvur(s,{eng:3e5,xabar:m=>{if(Buffer.isBuffer(m)){if(m.length>=22&&m.length<=1002&&!(m[0]==255&&m[1]==255))f.xabar(m);return}m=kirit(m);if(!m)return;if(m.t=='yop'){sabab=m.s||1;return}f.xabar(m)},yopildi});f.ochildi()});
  return{yubor:m=>{if(!ochiq)return;if(Buffer.isBuffer(m)){if(m.length<=1000)q.yubor(m);return}const o=chiqar(m);if(o)q.yubor(o)},yop:()=>{q?q.yop():s.destroy()}}}
/** tarmoqdagi ochiq o'yinlar: [{h,n,k,m,ip,p}] */
export function qidir({ms=900,port=PORT,ozim=''}={}){return new Promise(r=>{const T=new Map,U=[],s=JSON.stringify({nd:1,q:'qidir'});const sora=(yer,J)=>{const u=dgram.createSocket('udp4');U.push(u);u.on('error',()=>{try{u.close()}catch{}});
      u.on('message',(b,a)=>{if(b.length>400||!ichki(a.address))return;let m;try{m=JSON.parse(b)}catch{return}if(m?.nd!==1||!/^[0-9a-f]{12}$/.test(m.h)||m.h===ozim||!(Number.isInteger(m.p)&&m.p>0&&m.p<65536))return;const o=T.get(m.h);if(!o||/^127\./.test(a.address))T.set(m.h,{h:m.h,n:ism(m.n),k:butun(m.k,0,999),m:butun(m.m,1,999),ip:a.address,p:m.p,mos:m.v===V})});
      u.bind(0,yer,()=>{try{u.setBroadcast(true)}catch{}for(const i of[0,250])setTimeout(()=>{for(const j of J)try{u.send(s,port,j,()=>{})}catch{}},i)})};
    for(const k of kartalar())sora(k.ip,[k.keng,'255.255.255.255']);sora('127.0.0.1',['127.0.0.1']);setTimeout(()=>{for(const u of U)try{u.close()}catch{}r([...T.values()].slice(0,20))},ms)})}
