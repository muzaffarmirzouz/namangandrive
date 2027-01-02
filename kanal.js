// Koinot kanali, Oromgoh ko'chasidagi ko'prik panjarasi va o'rtadagi elektr ustunlari. Chizig'i sun'iy yo'ldoshdan o'lchangan (oromgoh.js), ko'rinishi 2026-yilgi panoramadan.
import * as T from 'three';
import {std} from './util.js';
import {KANAL,KOPRIK,USTUN} from './oromgoh.js';
const SEN=8.4,TEP=10.7,SUV=-1.55;// suv yarim eni, qirg'oq tepasigacha yarim eni, suv sathi
const yoy=P=>{const o=[];for(let i=0;i+3<P.length;i+=2){const l=Math.hypot(P[i+2]-P[i],P[i+3]-P[i+1]),n=Math.max(1,Math.round(l/9));for(let k=0;k<n;k++)o.push([P[i]+(P[i+2]-P[i])*k/n,-(P[i+1]+(P[i+3]-P[i+1])*k/n)])}o.push([P.at(-2),-P.at(-1)]);
  let q=o;for(let t=0;t<3;t++)q=q.map((p,i)=>i&&i<q.length-1?[(q[i-1][0]+2*p[0]+q[i+1][0])/4,(q[i-1][1]+2*p[1]+q[i+1][1])/4]:p);return q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];
    // ko'prik devoriga tegib turgan birinchi kesim devor bo'ylab kesiladi
    if(!i){const k=KOPRIK.reduce((m,k)=>Math.hypot((k[0]+k[2])/2-p[0],(k[1]+k[3])/2+p[1])<Math.hypot((m[0]+m[2])/2-p[0],(m[1]+m[3])/2+p[1])?k:m),L=Math.hypot(k[2]-k[0],k[3]-k[1]),d=[(k[2]-k[0])/L,-(k[3]-k[1])/L],c=d[0]*n[0]+d[1]*n[1];n=[d[0]/c,d[1]/c]}return[p[0],p[1],n[0],n[1]]})};
const L=KANAL.map(yoy),nuq=(p,o,y)=>[p[0]+p[2]*o,y,p[1]+p[3]*o];
// yer to'ridan kanal o'rnini kesib oladi: qavariq bo'laklarga ajratib, ichkarisini tashlaydi. g - aylantirilmagan tekislik, markazi (cx,cz)
// yana: boshqa o'yiqlar, har biri to'rt burchak [x,z]
export function kanalKes(g,cx,cz,yana=[]){const K=[],B=[...yana];for(const P of L)for(let i=0;i+1<P.length;i++)B.push([nuq(P[i],-TEP,0),nuq(P[i+1],-TEP,0),nuq(P[i+1],TEP,0),nuq(P[i],TEP,0)].map(v=>[v[0],v[2]]));for(const b of B){const q=b.map(v=>[v[0]-cx,cz-v[1]]);let s=0;q.forEach((a,k)=>{const b=q[(k+1)%4];s+=a[0]*b[1]-b[0]*a[1]});if(s<0)q.reverse();K.push({q,x0:Math.min(...q.map(a=>a[0])),x1:Math.max(...q.map(a=>a[0])),y0:Math.min(...q.map(a=>a[1])),y1:Math.max(...q.map(a=>a[1]))})}
  const ix=g.index.array,ps=g.attributes.position.array,uv=g.attributes.uv.array,np=[...ps],nu=[...uv],no=[...g.attributes.normal.array],out=[];let hit=0;
  for(let t=0;t<ix.length;t+=3){const V=[0,1,2].map(k=>{const i=ix[t+k];return[ps[i*3],ps[i*3+1],uv[i*2],uv[i*2+1]]}),a=Math.min(V[0][0],V[1][0],V[2][0]),b=Math.max(V[0][0],V[1][0],V[2][0]),c=Math.min(V[0][1],V[1][1],V[2][1]),d=Math.max(V[0][1],V[1][1],V[2][1]),N=K.filter(k=>k.x1>a&&k.x0<b&&k.y1>c&&k.y0<d);if(!N.length){out.push(ix[t],ix[t+1],ix[t+2]);continue}
    let S=[V];for(const{q}of N){const Y=[];for(let p of S){const tash=[];for(let e=0;e<4&&p.length>2;e++){const A=q[e],B=q[(e+1)%4],s=v=>(B[0]-A[0])*(v[1]-A[1])-(B[1]-A[1])*(v[0]-A[0]),I=[],O=[];for(let i=0;i<p.length;i++){const u=p[i],w=p[(i+1)%p.length],su=s(u),sw=s(w);(su>=0?I:O).push(u);if(su>=0!=sw>=0){const k=su/(su-sw),m=u.map((x,j)=>x+(w[j]-x)*k);I.push(m);O.push(m)}}if(O.length>2)tash.push(O);p=I}Y.push(...(p.length>2?tash:[...tash]))}S=Y}
    hit=1;for(const p of S){const n=np.length/3;for(const v of p){np.push(v[0],v[1],0);nu.push(v[2],v[3]);no.push(0,0,1)}for(let i=1;i+1<p.length;i++)out.push(n,n+i,n+i+1)}}
  if(!hit)return;g.setAttribute('position',new T.Float32BufferAttribute(np,3));g.setAttribute('uv',new T.Float32BufferAttribute(nu,2));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(out)}
export function buildKanal(W,{scene}){
  W.suvda=(x,z,m=0)=>{if(z>-1480||x>0||z<-2100)return false;for(const P of L)for(const p of P){const X=x-p[0],Z=z-p[1];if(X*X+Z*Z<(TEP+1+m)**2)return true}return false};
  const G=()=>{const p=[],c=[],ix=[];return{q:(a,b,d,e,k)=>{const n=p.length/3;for(const v of[a,b,d,e]){p.push(...v);c.push(...k)}ix.push(n,n+1,n+2,n,n+2,n+3)},
    box(x,y,z,w,h,d,dx,dz,k){const f=(u,v,t)=>[x+dx*u-dz*t,y+v,z+dz*u+dx*t],A=w/2,D=d/2;this.q(f(-A,h,-D),f(-A,h,D),f(A,h,D),f(A,h,-D),k);for(const[u0,t0,u1,t1]of[[-A,D,A,D],[A,D,A,-D],[A,-D,-A,-D],[-A,-D,-A,D]])this.q(f(u0,0,t0),f(u1,0,t1),f(u1,h,t1),f(u0,h,t0),k)},
    tir(a,b,r,k){const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A).normalize(),u=new T.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize().multiplyScalar(r),v=new T.Vector3().crossVectors(d,u),s=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>[u.x*i+v.x*j,u.y*i+v.y*j,u.z*i+v.z*j]);for(let i=0;i<4;i++){const m=s[i],n=s[(i+1)%4],f=(o,e)=>[o[0]+e[0],o[1]+e[1],o[2]+e[2]];this.q(f(a,m),f(a,n),f(b,n),f(b,m),k)}},
    geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g}}};
  const suvM=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:0}),yerM=std({vertexColors:true,roughness:.95,side:2}),gr=new T.Group();gr.name='kanal';
  const bet=[.37,.34,.29],qam=[.13,.19,.06],devor=[.40,.40,.38];
  for(const P of L){const S=G(),Q=G();
    for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],T_=Math.min(1,Math.min(i,P.length-2-i)/3),k=.96+.08*(i%2);S.q(nuq(a,-SEN,SUV),nuq(a,SEN,SUV),nuq(b,SEN,SUV),nuq(b,-SEN,SUV),[.15,.18,.125]);
      for(const s of[-1,1]){const q=(o1,y1,o2,y2,c)=>s>0?Q.q(nuq(a,o1,y1),nuq(a,o2,y2),nuq(b,o2,y2),nuq(b,o1,y1),c):Q.q(nuq(b,-o1,y1),nuq(b,-o2,y2),nuq(a,-o2,y2),nuq(a,-o1,y1),c);
        q(SEN-.3,SUV-.2,TEP,.06,bet.map(v=>v*k));q(TEP,.06,TEP+.35,.06,devor);q(TEP+.35,.06,TEP+.35,-.1,devor);
        // shimoliy qirg'oq tagidagi qamish
        if(T_==1&&s==(P==L[0]?1:-1))for(let j=0;j<5;j++){const t=(j+.5)/5,o=(SEN-.1+(i*7+j*3)%4*.13)*s,c=nuq([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2],a[3]],o,0),h=.9+((i*5+j)%3)*.25;Q.q([c[0]-.9,SUV,c[2]],[c[0]+.9,SUV,c[2]+.15],[c[0]+.75,SUV+h,c[2]+.2],[c[0]-.75,SUV+h,c[2]],qam.map(v=>v*(.8+(j%3)*.2)))}
        const A=nuq(a,s*(TEP+.15),0),B=nuq(b,s*(TEP+.15),0),dx=B[0]-A[0],dz=B[2]-A[2],l=Math.hypot(dx,dz);W.bAdd({x:(A[0]+B[0])/2,z:(A[2]+B[2])/2,w:l/2+.2,d:.25,c:dx/l,s:-dz/l,h:1})}}
    // ikki uchidagi tik devor
    for(const p of[P[0],P.at(-1)])Q.q(nuq(p,-TEP,.06),nuq(p,TEP,.06),nuq(p,TEP,SUV-.3),nuq(p,-TEP,SUV-.3),devor);
    {const p=P.at(-1);W.bAdd({x:p[0],z:p[1],w:TEP,d:.3,c:p[2],s:-p[3],h:1})}
    const w=new T.Mesh(S.geo(),suvM),e=new T.Mesh(Q.geo(),yerM);w.receiveShadow=e.receiveShadow=true;gr.add(w,e)}
  // ko'prik: oq-qora beton bloklar, orqasida naqshli qora temir panjara
  {const B=G(),oq=[.60,.60,.58],qora=[.03,.03,.035],tem=[.035,.035,.04];
    for(const[x0,y0,x1,y1,t]of KOPRIK){const l=Math.hypot(x1-x0,y1-y0),dx=(x1-x0)/l,dz=-(y1-y0)/l,n=Math.round(l/3),u=l/n,at=(s,o)=>[x0+dx*s-dz*o*t,-y0+dz*s+dx*o*t];
      {const[c,d]=at(l/2,1);B.box(c,-.05,d,l,.17,2.2,dx,dz,[.42,.42,.40])}
      for(let i=0;i<n;i++){const[a,b]=at((i+.5)*u,.1);B.box(a,.1,b,u-.12,.62,.34,dx,dz,oq);for(const e of[.17,u-.17]){const[c,d]=at(i*u+e,.1);B.box(c,.1,d,.2,.625,.345,dx,dz,qora)}
        const[c,d]=at((i+.5)*u,1.5);B.box(c,1.12,d,u,.06,.06,dx,dz,tem);for(const y of[.38,.98])B.box(c,y,d,u-.3,.05,.05,dx,dz,tem);for(let j=0;j<7;j++){const s0=i*u+.2+(u-.4)*j/7,s1=s0+(u-.4)/7,p=at(s0,1.5),q=at(s1,1.5);B.tir([p[0],.4,p[1]],[q[0],1,q[1]],.014,tem);B.tir([p[0],1,p[1]],[q[0],.4,q[1]],.014,tem)}}
      for(let i=0;i<=n;i++){const[c,d]=at(i*u,1.5);B.box(c,0,d,.09,1.25,.09,dx,dz,tem)}
      const m=at(l/2,.42);W.bAdd({x:m[0],z:m[1],w:l/2,d:.3,c:dx,s:-dz,h:1.2})}
    const o=new T.Mesh(B.geo(),std({vertexColors:true,roughness:.8}));o.castShadow=o.receiveShadow=true;gr.add(o)}
  // yuqori kuchlanish ustuni: qizil-oq, panjarasimon, oq poydevor ichida
  {const B=G(),qi=[.42,.05,.05],oq=[.62,.62,.62],ku=[.34,.36,.38],rang=y=>y>18?(y/4.5|0)%2?oq:qi:ku,HH=31;
    for(const[x,y,e0,chet]of USTUN){const z=-y,en=v=>v<20?e0-(e0-.75)*v/20:.75-.45*(v-20)/(HH-20),f=(v,i)=>[x+[-1,1,1,-1][i]*en(v),v,z+[-1,-1,1,1][i]*en(v)];
      for(let v=0,d;v<HH-.1;v+=d){d=v<20?Math.max(2,4.4-v*.12):2.2;const w=Math.min(HH,v+d),c=rang((v+w)/2);for(let i=0;i<4;i++){const j=(i+1)%4;B.tir(f(v,i),f(w,i),.07,c);B.tir(f(v,i),f(w,j),.035,c);B.tir(f(w,i),f(w,j),.035,c)}}
      for(const[v,w]of[[21,4.2],[24.6,5.4],[28.2,4.2]])for(const s of[-1,1]){const c=rang(v);B.tir([x,v,z-.4],[x+s*w,v+.25,z],.05,c);B.tir([x,v,z+.4],[x+s*w,v+.25,z],.05,c);B.tir([x,v+1.1,z],[x+s*w,v+.25,z],.04,c);B.tir([x+s*w,v+.25,z],[x+s*w,v-1.1,z],.05,[.5,.5,.5])}
      const u=e0+.5;if(!chet)for(const[a,b,w,d]of[[0,-u-1,u*2,.25],[0,u+1,u*2,.25],[-u,0,.25,u*2+2],[u,0,.25,u*2+2]])B.box(x+a,.1,z+b,w,.5,d,1,0,[.66,.66,.64]);W.bAdd({x,z,w:u+.1,d:u+1.1,c:1,s:0,h:3})}
    // ikki ustun orasidagi simlar
    for(let i=1;i<USTUN.length;i++){const a=USTUN[i-1],b=USTUN[i];for(const[v,w]of[[21,4.2],[24.6,5.4],[28.2,4.2]])for(const s of[-1,1]){let p;for(let k=0;k<=12;k++){const t=k/12,q=[a[0]+(b[0]-a[0])*t+s*w,v-.9-4*4*t*(1-t),-(a[1]+(b[1]-a[1])*t)];p&&B.tir(p,q,.02,[.12,.12,.13]);p=q}}}
    const o=new T.Mesh(B.geo(),std({vertexColors:true,roughness:.7}));o.castShadow=true;gr.add(o)}
  scene.add(gr)}
