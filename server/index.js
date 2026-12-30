// Boshlovchi: serverni ISHCHI ta jarayonga bo'ladi, har biri o'z o'yinchilariga xizmat qiladi (bitta jarayon faqat bitta protsessor yadrosini ishlata oladi).
// O'zi yangi ulanishlarni navbat bilan tarqatadi va ishchilar orasida xabar tashiydi; o'yin mantiqi oyin.js da
import cluster from 'node:cluster';
const N=Math.max(1,Math.min(8,+process.env.ISHCHI||4));
if(N<2||!cluster.isPrimary)await import('./oyin.js');
else{
  cluster.setupPrimary({serialization:'advanced'});
  const W=[],och=i=>{const w=W[i]=cluster.fork({ISHCHI_I:i,ISHCHI_N:N});
    w.on('message',m=>{for(const q of W)if(q&&q!=w&&q.isConnected())q.send(m,()=>{})});
    // ishchi yiqilsa: qolganlari uning o'yinchilarini olib tashlaydi, o'rniga yangisi ochiladi
    w.on('exit',(c,s)=>{if(tugadi)return;console.log('ishchi to‘xtadi',i,c,s);W[i]=null;for(const q of W)if(q&&q.isConnected())q.send({k:'yo',w:i},()=>{});setTimeout(och,1000,i)})};
  let tugadi=0;for(const s of['SIGTERM','SIGINT'])process.on(s,()=>{tugadi=1;for(const w of W)w?.kill(s);setTimeout(()=>process.exit(0),200)});
  for(let i=0;i<N;i++)och(i);
}
