// Mashina-mashina to'qnashuvi: ikkala kuzov aniq to'rtburchak, massasi bor va zarbadan buriladi
export function obb(x,z,h,l,w,X,Z,H,L,W){const c=Math.cos(h),s=Math.sin(h),C=Math.cos(H),S=Math.sin(H),dx=x-X,dz=z-Z;if(dx*dx+dz*dz>(l+w+L+W)**2)return null;let p=1e9,nx=0,nz=0;
  for(const[a,b]of[[c,s],[-s,c],[C,S],[-S,C]]){const d=dx*a+dz*b,r=l*Math.abs(c*a+s*b)+w*Math.abs(c*b-s*a)+L*Math.abs(C*a+S*b)+W*Math.abs(C*b-S*a)-Math.abs(d);if(r<=0)return null;if(r<p){p=r;const k=d<0?-1:1;nx=a*k;nz=b*k}}
  // tegish nuqtasi: bir-biriga kirib qolgan burchaklar o'rtachasi
  let n=0,cx=0,cz=0;for(const[i,j]of[[1,1],[1,-1],[-1,-1],[-1,1]]){let a=x+c*l*i-s*w*j,b=z+s*l*i+c*w*j,u=(a-X)*C+(b-Z)*S,v=-(a-X)*S+(b-Z)*C;if(Math.abs(u)<=L+.02&&Math.abs(v)<=W+.02){n++;cx+=a;cz+=b}a=X+C*L*i-S*W*j;b=Z+S*L*i+C*W*j;u=(a-x)*c+(b-z)*s;v=-(a-x)*s+(b-z)*c;if(Math.abs(u)<=l+.02&&Math.abs(v)<=w+.02){n++;cx+=a;cz+=b}}
  return n?[nx,nz,p,cx/n,cz/n]:[nx,nz,p,(x+X)/2,(z+Z)/2]}
// a, b: {x,z,h,vx,vz,w,m}; natija: [i, dv1x,dv1z,dw1, dv2x,dv2z,dw2]; i - yaqinlashish tezligi
export function zarba(a,b,r,e=.12){const[nx,nz,,cx,cz]=r,ax=cx-a.x,az=cz-a.z,bx=cx-b.x,bz=cz-b.z,rx=a.vx-a.w*az-(b.vx-b.w*bz),rz=a.vz+a.w*ax-(b.vz+b.w*bx),vn=rx*nx+rz*nz;if(vn>=0)return null;
  const Ia=a.m*2.1,Ib=b.m*2.1,t1=ax*nz-az*nx,t2=bx*nz-bz*nx,J=-(1+e)*vn/(1/a.m+1/b.m+t1*t1/Ia+t2*t2/Ib),tx=-nz,tz=nx,vt=rx*tx+rz*tz,F=Math.max(-.28*J,Math.min(.28*J,-vt/(1/a.m+1/b.m))),X=J*nx+F*tx,Z=J*nz+F*tz;
  return[-vn,X/a.m,Z/a.m,(ax*Z-az*X)/Ia,-X/b.m,-Z/b.m,-(bx*Z-bz*X)/Ib]}
// zarbadan surilgan mashina: ishqalanish bilan to'xtaydi, yurganda asta izining o'ziga qaytadi
export function surish(q,dt,band){const k=q.kn,v=Math.hypot(k.vx,k.vz);if(v>.05||Math.abs(k.w)>.02){const f=Math.max(0,1-6.4*dt/Math.max(v,.01)),x=k.x+k.vx*dt,z=k.z+k.vz*dt;if(Math.hypot(x,z)<3.2&&!band(q.x+x,q.z+z)){k.x=x;k.z=z}else k.vx=k.vz=0;k.h=Math.max(-1.1,Math.min(1.1,k.h+k.w*dt));k.vx*=f;k.vz*=f;k.w*=Math.exp(-dt*3.6)}
  else if(!q.dtp&&!(q.hit>0)&&q.v>.2){const l=Math.hypot(k.x,k.z),g=Math.max(0,1-q.v*.24*dt/Math.max(.05,l));k.x*=g;k.z*=g;k.h*=Math.exp(-dt*q.v*.5);if(l<.03&&Math.abs(k.h)<.01){q.kn=null;return}}
  q.x+=k.x;q.z+=k.z}
// Urilgandagi avariyka: 5 marta yonib, o'zi o'chadi. u - o'tgan davrlar soni (har davrda bir yonib o'chadi), yonmayotganda undefined.
// Yonib turganda yana urilsa, sanoq boshidan boshlanadi, lekin miltillash bir tekis davom etadi
export const avBosh=u=>{if(u===undefined)return 0;if(u<0)return u;u%=1;return u<.5?u:u-1},avYur=(u,dt)=>u===undefined||(u+=dt*2.6)>=5?undefined:u,avYon=u=>u>=0&&u%1<.5;
