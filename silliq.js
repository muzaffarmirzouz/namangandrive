// Do'st mashinasining silliq yo'li. Server har 100 ms da oxirgi joylashuvni yuboradi, lekin u qachon o'lchangani noma'lum:
// ba'zan bitta joy ikki marta keladi, ba'zan bittasi tushib qoladi, telefon aloqasi esa xabarlarni to'plab beradi.
// Shuning uchun nuqtalar vaqti bosib o'tilgan yo'l va tezlikdan tiklanadi, kechikish esa aloqaning sifatiga qarab o'zi moslashadi.
const bur=d=>Math.atan2(Math.sin(d),Math.cos(d)),chek=(x,a,b)=>x<a?a:x>b?b:x;
const SAKRA=25;
export class Yol{
  constructor(){this.N=[];this.D=190;this.T=null;this.ex=this.ez=this.eh=0;this.n0=0}
  // s: {x,z,h,v,y,...}; srv - serverning vaqti, now - kelgan vaqti (ikkalasi ms, bitta soatda)
  qosh(s,srv,now){const N=this.N,o=N[N.length-1];
    if(!o){this.bosh(s,srv);return}
    const L=Math.hypot(s.x-o.x,s.z-o.z),tez=(Math.abs(s.v)+Math.abs(o.v))/2,xil=!!s.foot!=!!o.foot;
    if(L>SAKRA&&L>tez*(srv-o.srv)/1000*1.6+8||xil){this.bosh(s,srv);return}
    // yurib turgan mashinaning aynan o'sha joyi yana keldi: yangi o'lchov emas
    if(L<.004&&tez>.4){if(!s.foot||srv-o.srv<170)return;s={...s,v:0}}
    // yangi nuqta yo'lni o'zgartirsa, mashina u yerga sakramaydi: farq asta yo'qoladi
    const q=this.T===null?null:this.joy(this.T,{});
    let t=srv;
    if(tez>1.5&&L>.05){t=o.t+L/tez*1000;t+=chek((srv-t)*.12,-12,12);if(Math.abs(srv-t)>260)t=srv-Math.sign(srv-t)*260}
    t=Math.max(o.t+8,t);
    // shu nuqta qancha kechikib keldi: kechikish zaxirasi eng yomon holatga tez ko'tariladi, sekin tushadi
    const kerak=chek(now-o.t+15,130,520);this.D=kerak>this.D?this.D+(kerak-this.D)*.35:this.D+(kerak-this.D)*.02;
    N.push({...s,t,srv});if(N.length>14)N.shift();if(q){const y=this.joy(this.T,{});this.farq(q,y)}}
  farq(q,y){const dx=q.x-y.x,dz=q.z-y.z;if(Math.hypot(this.ex+dx,this.ez+dz)>15){this.ex=this.ez=this.eh=0;return}this.ex+=dx;this.ez+=dz;this.eh=bur(this.eh+q.h-y.h)}
  bosh(s,srv){this.N=[{...s,t:srv,srv}];this.T=null;this.ex=this.ez=this.eh=0}
  // now paytida ko'rinadigan joy
  ol(now,dt,o={}){const w=now-this.D,r=dt<.049?dt*1000:Math.max(0,now-this.n0);this.n0=now;
    // ko'rsatish vaqti hech qachon sakramaydi va orqaga yurmaydi: farq tezlikni ozgina o'zgartirib yo'qotiladi
    if(this.T===null)this.T=w;else if(Math.abs(w-this.T)>700){const q=this.joy(this.T,{});this.T=w;this.farq(q,this.joy(w,{}))}else{const f=w-this.T-r;this.T+=r*(1+chek(f/900,-.12,.12))}
    this.joy(this.T,o);const k=Math.exp(-r/220);this.ex*=k;this.ez*=k;this.eh*=k;o.x+=this.ex;o.z+=this.ez;o.h+=this.eh;return o}
  joy(T,o){const N=this.N,E=N[N.length-1];let i=N.length-1;while(i>0&&N[i].t>T)i--;const a=N[i],b=N[i+1];
    if(!b){// nuqta kechikdi: oxirgi tezlikda davom etadi, keyin sekin to'xtaydi
      const u=Math.max(0,T-E.t)/1000,m=.5,q=Math.min(u,m),l=E.v*(q-q*q/(2*m)*.6),p=N[N.length-2];let w=0;if(p&&E.t>p.t)w=chek(bur(E.h-p.h)/(E.t-p.t)*1000,-1.5,1.5);
      const h=E.foot?E.h:E.h+w*Math.min(u,.25);let hm=(E.h+h)/2;if(p&&E.v>0&&Math.hypot(E.x-p.x,E.z-p.z)>.05)hm=Math.atan2(E.z-p.z,E.x-p.x)+(h-E.h)/2;o.x=E.x+Math.cos(hm)*l;o.z=E.z+Math.sin(hm)*l;o.h=h;o.y=E.y;o.v=E.v;return o}
    if(T<=a.t){o.x=a.x;o.z=a.z;o.h=a.h;o.y=a.y;o.v=a.v;return o}
    const g=(b.t-a.t)/1000,k=(T-a.t)/(b.t-a.t),k2=k*k,k3=k2*k,L=Math.hypot(b.x-a.x,b.z-a.z);
    // ikki nuqta orasi egri chiziq: tezlik nuqtada birdan o'zgarmaydi. Yonboshlab sirpanganda va piyodada to'g'ri chiziq
    const y=Math.atan2(b.z-a.z,b.x-a.x),mos=!b.foot&&L>.05&&Math.abs(Math.cos(bur(y-a.h)))>.96&&Math.abs(Math.cos(bur(y-b.h)))>.96;
    if(!mos){o.x=a.x+(b.x-a.x)*k;o.z=a.z+(b.z-a.z)*k;o.h=a.h+bur(b.h-a.h)*k;o.y=a.y+(b.y-a.y)*k;o.v=a.v+(b.v-a.v)*k;return o}
    const A=chek(a.v*g,-L*1.5,L*1.5),B=chek(b.v*g,-L*1.5,L*1.5),p=2*k3-3*k2+1,r=k3-2*k2+k,s=-2*k3+3*k2,u=k3-k2;
    o.x=p*a.x+r*A*Math.cos(a.h)+s*b.x+u*B*Math.cos(b.h);o.z=p*a.z+r*A*Math.sin(a.h)+s*b.z+u*B*Math.sin(b.h);
    o.h=a.h+bur(b.h-a.h)*k;o.y=a.y+(b.y-a.y)*k;o.v=a.v+(b.v-a.v)*k;return o}
}
