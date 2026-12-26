// Transport oqimi: yo'nalishlarni bir-biriga ulash, o'yinchi atrofida zichlikni ushlash, ko'cha chetidagi mashinalar
import {R,roads,at,near,inJ} from './world.js';
import {rng,clamp} from './util.js';
const A=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const dir=(r,s)=>{const a=r.at(Math.max(0,s-1.5)),b=r.at(Math.min(r.len,s+1.5));return Math.atan2(b.z-a.z,b.x-a.x)};
// Har bir yo'nalish oxiridan yaqin yo'nalishga silliq burilish yo'li. U asfaltdan chiqmasligi kerak.
export function linkRoutes(RT,prepR){const out=[];for(const r of RT){r.lk=[];if(r.loop)continue;const L=[];
    for(let e=r.len-1;e>Math.max(8,r.len-70);e-=7){const p=r.at(e),h=dir(r,e);for(const t of RT){if(t==r||t.len<120)continue;for(let s=2;s<t.len-70;s+=3){const f=t.at(s),dx=f.x-p.x,dz=f.z-p.z,d=Math.hypot(dx,dz);if(d>34||d<2||Math.abs(f.e-p.e)>.4)continue;const H=dir(t,s),dh=A(H,h),fw=dx*Math.cos(h)+dz*Math.sin(h),lt=-dx*Math.sin(h)+dz*Math.cos(h),u=Math.abs(dh)>2.4;
          if(u?(Math.abs(lt)<3.2||fw<-4||fw>8||dh*lt<0):(fw<2||Math.abs(dh)<.5&&(d<8||Math.abs(lt)>d*.4)||Math.abs(dh)>=.5&&(dh*lt<0||Math.abs(lt)<1.5)))continue;
          const k=u?Math.max(5,Math.abs(lt)*.75):d*.42,q=[];let bad=-9,cv=0,ph=h;for(let i=0;i<=12;i++){const w=i/12,v=1-w,a=v*v*v,b=3*v*v*w,c=3*v*w*w,g=w*w*w,x=a*p.x+b*(p.x+Math.cos(h)*k)+c*(f.x-Math.cos(H)*k)+g*f.x,z=a*p.z+b*(p.z+Math.sin(h)*k)+c*(f.z-Math.sin(H)*k)+g*f.z;if(i){const l=q[i-1],n=Math.atan2(z-l[1],x-l[0]);if(i>1)cv=Math.max(cv,Math.abs(A(n,ph))/Math.hypot(x-l[0],z-l[1]));ph=n}q.push([x,z]);bad=Math.max(bad,near(x,z).d)}
          if(bad>-.6||cv>.34)continue;L.push({c:cv*30+(u?14:0)+(r.len-e)*.06+Math.max(0,bad+1.2)*8,e,t,s,q,tn:Math.abs(dh)>.5?Math.sign(dh):0})}}}
    L.sort((a,b)=>a.c-b.c);for(const l of L){if(r.lk.length>2)break;if(r.lk.some(o=>o.t==l.t)||r.lk.length&&l.c>r.lk[0].c+12)continue;const k={p:l.q,link:1,fr:r,tn:l.tn,nx:l.t,ns:l.s};prepR(k);k.bs=[];out.push(k);r.lk.push({e:l.e,t:l.t,s:l.s,k})}}return out}
// Tor ko'chalar chetida turgan mashinalar: ikki g'ildiragi yo'lkada
export function parkStreets(W,ids,posts,TY,col){const rand=rng(4242),L=[],C=[0xf2f2ee,0xf2f2ee,0xe9e9e4,0xc9ccd0,0x8d9399,0x17181b,0x23415f,0x6d1420,0xd8d3c6,0x3f5a48],PT=TY.filter(t=>t!='tang'&&t!='g900'&&t!='x6');
  for(const id of ids){const r=R[id];for(const sd of[-1,1]){let s=10+rand()*8,run=0;while(s<r.len-10){if(run<=0){run=2+rand()*5|0;s+=9+rand()*26}run--;const o=sd*(r.hw-.08),p=at(r,s,o),S=s;s+=5.7+rand()*1.5;
      if(p.e>.02||inJ(p.x,p.z,9)||near(p.x,p.z,r.id).d<4||posts.some(q=>q.home&&Math.hypot(q.home.x-p.x,q.home.z-p.z)<26)||W.signals.some(g=>g.r==r&&Math.abs(g.s-S)<24)||W.zeb.some(([q,z])=>q==r&&Math.abs(z-S)<9)||W.bstops.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<22)||W.trees.some(t=>Math.hypot(t[0]-p.x,t[1]-p.z)<1.7)||W.lamps.some(t=>!t.hide&&Math.hypot(t.x-p.x,t.z-p.z)<1.6)||W.bNear(p.x,p.z).some(c=>{const dx=p.x-c.x,dz=p.z-c.z;return Math.abs(dx*c.c-dz*c.s)<c.w+2.6&&Math.abs(dx*c.s+dz*c.c)<c.d+2.6}))continue;
      const h=Math.atan2(p.dz*sd,p.dx*sd)+(rand()-.5)*.05;L.push({x:p.x,z:p.z,h,t:PT[rand()*PT.length|0],c:C[rand()*C.length|0],y:.07,roll:-.105});col(p.x,p.z,h)}}}return L}
// Zichlik: o'yinchidan uzoqdagi mashina bo'shaydi va yaqin yo'nalishning ko'zdan pana joyida qayta chiqadi
export function makeFlow({RT,cars,me,cam,rand,far,free,blocked}){const S=[];for(const r of RT){r.cs=[];for(let s=6;s<Math.min(r.len-12,(r.ex??1e9)+28);s+=16){const p=r.at(s);r.cs.push([s,p.x,p.z,p.e,dir(r,s)])}r.dn??=r.tor?1/34:1/38;S.push(r)}
  const pool=cars.filter(q=>!q.bus);let t=0,lx=1e9,lz=1e9;
  return(dt,force)=>{if((t-=dt)>0&&!force)return;t=.2;const M=me(),jump=force||Math.hypot(M.x-lx,M.z-lz)>90;lx=M.x;lz=M.z;const F2=far*far;
    for(const q of pool)if(!q.off&&!q.dtp&&!(q.hit>0)&&(jump||!q.px)&&(q.x-M.x)**2+(q.z-M.z)**2>(far+45)**2)free(q);
    let tot=0;const act=[];for(const r of S){let n=0;for(const c of r.cs)if((c[1]-M.x)**2+(c[2]-M.z)**2<F2)n++;r.wn=n*16*r.dn;tot+=r.wn;r.hn=0;if(n)act.push(r)}
    for(const q of pool)if(!q.off)(q.r.link?q.r.nx:q.r).hn++;
    const k=Math.min(1,pool.length*.97/Math.max(1,tot)),idle=pool.filter(q=>q.off);let left=jump?idle.length:4,tr=0;const cx=Math.cos(cam.h()),cz=Math.sin(cam.h());
    while(left>0&&idle.length&&act.length&&tr++<(jump?900:24)){let b=null,m=.6;for(const r of act){const d=r.wn*k-r.hn-(r.sk||0);if(d>m){m=d;b=r}}if(!b)break;let ok=null;
      for(let i=0;i<9;i++){const c=b.cs[rand()*b.cs.length|0],dx=c[1]-M.x,dz=c[2]-M.z,d=Math.hypot(dx,dz);if(d>far)continue;const f=(dx*cx+dz*cz)/(d||1);if(jump?d<20:f<-.15?d<75:d<far*.62)continue;if(blocked(c,b))continue;ok=c;break}
      if(!ok){b.sk=(b.sk||0)+1;continue}const q=idle.pop();q.off=0;q.r=b;q.s=ok[0];q.x=ok[1];q.z=ok[2];q.y=ok[3];q.h=ok[4];q.v=6;q.init=0;q.o=q.to=0;q.wait=0;q.nl=null;q.sg=null;b.hn++;left--}
    for(const r of act)r.sk=0}}
