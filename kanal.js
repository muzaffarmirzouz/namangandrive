// Koinot kanali va Oromgoh ko'chasidagi ko'prik panjarasi. Chizig'i sun'iy yo'ldoshdan o'lchangan (oromgoh.js KANAL), ko'rinishi 2026-yilgi panoramadan.
import * as T from 'three';
import {std} from './util.js';
import {KANAL,KOPRIK} from './oromgoh.js';
const SEN=8.4,QIR=1.5,TAG=3.4,BAL=.62;// suv yarim eni; qirg'oq tepasi va etagigacha; qirg'oq balandligi
const yoy=P=>{const o=[];for(let i=0;i+3<P.length;i+=2){const l=Math.hypot(P[i+2]-P[i],P[i+3]-P[i+1]),n=Math.max(1,Math.round(l/9));for(let k=0;k<n;k++)o.push([P[i]+(P[i+2]-P[i])*k/n,-(P[i+1]+(P[i+3]-P[i+1])*k/n)])}o.push([P.at(-2),-P.at(-1)]);
  let q=o;for(let t=0;t<3;t++)q=q.map((p,i)=>i&&i<q.length-1?[(q[i-1][0]+2*p[0]+q[i+1][0])/4,(q[i-1][1]+2*p[1]+q[i+1][1])/4]:p);return q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[0],p[1],(b[0]-a[0])/l,(b[1]-a[1])/l]})};
export function buildKanal(W,{scene}){
  const L=KANAL.map(yoy);W.suvda=(x,z,m=0)=>{if(z>-1480||x>0)return false;for(const P of L)for(const p of P){const X=x-p[0],Z=z-p[1];if(X*X+Z*Z<(SEN+TAG+m)**2)return true}return false};
  const G=()=>{const p=[],c=[],ix=[];return{q:(a,b,d,e,k)=>{const n=p.length/3;for(const v of[a,b,d,e]){p.push(...v);c.push(...k)}ix.push(n,n+1,n+2,n,n+2,n+3)},
    box(x,y,z,w,h,d,dx,dz,k){const f=(u,v,t)=>[x+dx*u-dz*t,y+v,z+dz*u+dx*t],A=w/2,D=d/2;this.q(f(-A,h,-D),f(-A,h,D),f(A,h,D),f(A,h,-D),k);for(const[u0,t0,u1,t1]of[[-A,D,A,D],[A,D,A,-D],[A,-D,-A,-D],[-A,-D,-A,D]])this.q(f(u0,0,t0),f(u1,0,t1),f(u1,h,t1),f(u0,h,t0),k)},
    geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g}}};
  const suvM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0}),yerM=std({vertexColors:true,roughness:.95}),gr=new T.Group();gr.name='kanal';
  for(const P of L){const S=G(),Q=G(),f=(p,o,y)=>[p[0]-p[3]*o,y,p[1]+p[2]*o];
    for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],k=1;S.q(f(a,-SEN,.07),f(a,SEN,.07),f(b,SEN,.07),f(b,-SEN,.07),[.17,.185,.11]);
      for(const s of[-1,1]){const tup=[.31*k,.25*k,.17*k],ot=[.16*k,.20*k,.07*k],q=(o1,y1,o2,y2,c)=>s>0?Q.q(f(a,o1,y1),f(a,o2,y2),f(b,o2,y2),f(b,o1,y1),c):Q.q(f(b,-o1,y1),f(b,-o2,y2),f(a,-o2,y2),f(a,-o1,y1),c);
        q(SEN-.15,.03,SEN+.9,BAL,ot);q(SEN+.9,BAL,SEN+QIR+.5,BAL,tup);q(SEN+QIR+.5,BAL,SEN+TAG,-.03,tup);
        const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],o=s*(SEN+QIR);W.bAdd({x:m[0]-dz/l*o,z:m[1]+dx/l*o,w:l/2+.4,d:.5,c:dx/l,s:-dz/l,h:1})}}
    const w=new T.Mesh(S.geo(),suvM),e=new T.Mesh(Q.geo(),yerM);w.receiveShadow=e.receiveShadow=true;gr.add(w,e)}
  // ko'prik: oq-qora beton bloklar, orqasida qora temir panjara
  {const B=G(),oq=[.60,.60,.58],qora=[.03,.03,.035],tem=[.035,.035,.04];
    for(const[x0,y0,x1,y1,t]of KOPRIK){const l=Math.hypot(x1-x0,y1-y0),dx=(x1-x0)/l,dz=-(y1-y0)/l,n=Math.round(l/3),u=l/n,at=(s,o)=>[x0+dx*s-dz*o*t,-y0+dz*s+dx*o*t];
      for(let i=0;i<n;i++){const[a,b]=at((i+.5)*u,0);B.box(a,.17,b,u-.5,.52,.32,dx,dz,oq);for(const e of[.16,u-.16]){const[c,d]=at(i*u+e,0);B.box(c,.17,d,.18,.525,.325,dx,dz,qora)}
        const[c,d]=at((i+.5)*u,.42);B.box(c,1.12,d,u,.06,.06,dx,dz,tem);B.box(c,.5,d,u,.05,.05,dx,dz,tem);for(let j=0;j<12;j++){const[g,h]=at(i*u+(j+.5)*u/12,.42);B.box(g,.5,h,.03,.62,.03,dx,dz,tem)}}
      for(let i=0;i<=n;i++){const[c,d]=at(i*u,.42);B.box(c,0,d,.09,1.28,.09,dx,dz,tem)}
      // ko'prik yon devori suvgacha
      {const[c,d]=at(l/2,.62);B.box(c,-.02,d,l,.2,.3,dx,dz,[.42,.42,.40])}
      const m=at(l/2,.1);W.bAdd({x:m[0],z:m[1],w:l/2,d:.45,c:dx,s:-dz,h:1.2})}
    const o=new T.Mesh(B.geo(),std({vertexColors:true,roughness:.8}));o.castShadow=o.receiveShadow=true;gr.add(o)}
  scene.add(gr)}
