// Shahar relyefi: butun dunyo "tekis" hisoblanadi, chizishda esa har bir nuqta T(x,z) balandlikka ko'tariladi.
// Balandlik: Copernicus DEM (Open-Meteo orqali), ko'chalar bo'ylab silliqlangan.
import * as T from 'three';
import {DEM} from './relyef_data.js';
import {nafas} from './nafas.js';
import {X0,Z0,X1,Z1} from './chegara.js';
const C=40,OX=X0,OZ=Z0,NX=(X1-X0)/C+1,NZ=(Z1-Z0)/C+1,B0=500,H=new Float32Array(NX*NZ);
export const HS={on:{value:0},tx:{value:new T.DataTexture(H,NX,NZ,T.RedFormat,T.FloatType)},hc:{value:0},cm:new T.Matrix4};
export const GRID={C,OX,OZ,NX,NZ};
const st=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
// xom balandlik (200 m to'r)
const D=DEM.rows,DN=D[0].length,DM=D.length;
export const demC=(x,y)=>{const u=Math.min(DN-1.001,Math.max(0,(x-DEM.x0)/DEM.s)),v=Math.min(DM-1.001,Math.max(0,(DEM.y0-y)/DEM.s)),i=u|0,j=v|0,a=u-i,b=v-j;return(D[j][i]*(1-a)+D[j][i+1]*a)*(1-b)+(D[j+1][i]*(1-a)+D[j+1][i+1]*a)*b};
// chizish va hisob uchun bitta uchburchakli to'r
export function TH(x,z){const u=Math.min(NX-1.001,Math.max(0,(x-OX)/C)),v=Math.min(NZ-1.001,Math.max(0,(z-OZ)/C)),i=u|0,j=v|0,a=u-i,b=v-j,n=j*NX+i;return a+b<1?H[n]+(H[n+1]-H[n])*a+(H[n+NX]-H[n])*b:H[n+NX+1]+(H[n+NX]-H[n+NX+1])*(1-a)+(H[n+1]-H[n+NX+1])*(1-b)}
export const TB=B0;
// tunnel (o'tish joyi) chuqurligi: yer shu yerda pastga tushadi, ko'prik esa deyarli tekis qoladi
const DP=new Float32Array(NX*NZ);
export function setDip(f){for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)DP[j*NX+i]=f(OX+i*C,OZ+j*C)}
export function dipAt(x,z){const u=Math.min(NX-1.001,Math.max(0,(x-OX)/C)),v=Math.min(NZ-1.001,Math.max(0,(z-OZ)/C)),i=u|0,j=v|0,a=u-i,b=v-j,n=j*NX+i;return a+b<1?DP[n]+(DP[n+1]-DP[n])*a+(DP[n+NX]-DP[n])*b:DP[n+NX+1]+(DP[n+NX]-DP[n+NX+1])*(1-a)+(DP[n+1]-DP[n+NX+1])*(1-b)}
export function planRelyef(roads,fine,flats){
  const S=new Float64Array(NX*NZ),Wt=new Float64Array(NX*NZ),src=(x,y)=>{const q=fine(x,y);return q?q[0]*q[1]+demC(x,y)*(1-q[1]):demC(x,y)};
  for(const r of roads){const n=Math.max(2,Math.round(r.len/25)),e=[],P=[];for(let k=0;k<=n;k++){const p=r.pts[Math.min(r.pts.length-1,Math.round(k/n*(r.pts.length-1)))];P.push(p);e.push(src(p.x,-p.z))}
    // nishab 4,5% dan oshmasin (radar balandligi bino va daraxtlarni ham qo'shib yuboradi)
    const g0=r.len/n*.045;for(let i=1;i<=n;i++)e[i]=Math.min(e[i],e[i-1]+g0);for(let i=n-1;i>=0;i--)e[i]=Math.min(e[i],e[i+1]+g0);
    // ko'cha bo'ylab silliqlash
    const sm=e.map((_,i)=>{let s=0,w=0;for(let k=-9;k<=9;k++){const j=i+k;if(j<0||j>n)continue;const g=Math.exp(-k*k/28);s+=e[j]*g;w+=g}return s/w});
    P.forEach((p,k)=>{const i0=Math.round((p.x-OX)/C),j0=Math.round((p.z-OZ)/C);for(let j=j0-7;j<=j0+7;j++)for(let i=i0-7;i<=i0+7;i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const d=(OX+i*C-p.x)**2+(OZ+j*C-p.z)**2,w=Math.exp(-d/(2*52*52));if(w<1e-5)continue;S[j*NX+i]+=w*(sm[k]-B0);Wt[j*NX+i]+=w}})}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,e=.03;H[k]=(S[k]+e*(demC(OX+i*C,-(OZ+j*C))-B0))/(Wt[k]+e)}
  const T2=new Float32Array(H.length);for(let q=0;q<3;q++){for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)T2[j*NX+i]=(H[j*NX+Math.max(0,i-1)]+2*H[j*NX+i]+H[j*NX+Math.min(NX-1,i+1)])/4;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)H[j*NX+i]=(T2[Math.max(0,j-1)*NX+i]+2*T2[j*NX+i]+T2[Math.min(NZ-1,j+1)*NX+i])/4}
  // maydon, suv va inshootlar ostini tekislash
  for(const f of flats){let s=0,n=0;const R=Math.max(f.r,45);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const d=f.in?0:Math.hypot(OX+i*C-f.x,OZ+j*C-f.z);if(f.in?f.in(OX+i*C,OZ+j*C):d<R){s+=H[j*NX+i];n++}}if(!n)continue;const m=s/n;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=OX+i*C,z=OZ+j*C,k=f.in?1-st(f.ds(x,z)/70):1-st((Math.hypot(x-f.x,z-f.z)-R)/80);if(k>0)H[j*NX+i]+=(m-H[j*NX+i])*k}}
  for(let k=0;k<H.length;k++)H[k]-=DP[k];
  HS.tx.value.needsUpdate=true}

/* ---- Shader: hamma sirt, soya, nuqta va yozuvlar birdek ko'tariladi ---- */
export const HG=`uniform highp sampler2D hT;uniform float hOn;float hgt(vec2 p){if(hOn<.5)return 0.;vec2 g=clamp((p-vec2(${OX}.,${OZ}.))/${C}.,vec2(0.),vec2(${NX-1}.-.001,${NZ-1}.-.001));ivec2 i=ivec2(g);vec2 f=g-vec2(i);float b=texelFetch(hT,i+ivec2(1,0),0).r,c=texelFetch(hT,i+ivec2(0,1),0).r;if(f.x+f.y<1.){float a=texelFetch(hT,i,0).r;return a+(b-a)*f.x+(c-a)*f.y;}float d=texelFetch(hT,i+ivec2(1,1),0).r;return d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}
`,HW='#include <logdepthbuf_pars_vertex>\nvec4 hW(vec4 w){w.y+=hgt(w.xz);return viewMatrix*w;}\n';
{const K=T.ShaderChunk,L=T.ShaderLib,rep=(o,k,a,b)=>{if(!o[k].includes(a))throw new Error('relyef: '+k);o[k]=o[k].replace(a,b)};
 HS.tx.value.minFilter=HS.tx.value.magFilter=T.NearestFilter;HS.tx.value.generateMipmaps=false;
 K.logdepthbuf_pars_vertex=HG+K.logdepthbuf_pars_vertex;
 rep(K,'project_vertex','mvPosition = modelViewMatrix * mvPosition;','mvPosition = modelMatrix * mvPosition;\nmvPosition.y += hgt(mvPosition.xz);\nmvPosition = viewMatrix * mvPosition;');
 rep(K,'worldpos_vertex','worldPosition = modelMatrix * worldPosition;','worldPosition = modelMatrix * worldPosition;\n\tworldPosition.y += hgt(worldPosition.xz);');
 const sp=/vec4 mvPosition = modelViewMatrix\s*\[\s*3\s*\];/,sv='vec4 mvPosition = modelMatrix[ 3 ];\n\tmvPosition.y += hgt(mvPosition.xz);\n\tmvPosition = viewMatrix * mvPosition;';for(const[o,k]of[[K,'sprite_vert'],[L.sprite,'vertexShader']]){if(!sp.test(o[k]))throw new Error('relyef: sprite');o[k]=o[k].replace(sp,sv)}
 T.Material.prototype.onBeforeCompile=function(s){s.uniforms.hT=HS.tx;s.uniforms.hOn=HS.on};
 // ko'rinmaslikni tekshirishda ham balandlik hisobga olinadi
 const is=T.Frustum.prototype.intersectsSphere,S=new T.Sphere();T.Frustum.prototype.intersectsSphere=function(q){if(!HS.on.value)return is.call(this,q);S.center.copy(q.center);S.radius=q.radius+(q.radius>150?90:q.radius*.12);S.center.y+=TH(q.center.x,q.center.z);return is.call(this,S)}}

/* ---- Render: kamera va chiroqlarni ham shu balandlikka ko'tarish ---- */
export function hookRender(ren,scene,lights){const r0=ren.render.bind(ren),p=new T.Vector3,d=new T.Vector3,q=new T.Quaternion;
  ren.render=function(s,c){if(s!==scene){HS.on.value=0;return r0(s,c)}
    HS.on.value=1;p.copy(c.position);q.copy(c.quaternion);const h=TH(p.x,p.z);d.set(0,0,-1).applyQuaternion(q);const L=Math.hypot(d.x,d.z),k=9;if(L>.05)c.rotateX(Math.atan((TH(p.x+d.x/L*k,p.z+d.z/L*k)-h)/k)*L);c.position.y+=h;c.updateMatrixWorld();HS.hc.value=h;HS.cm.copy(c.matrixWorld);
    const sv=lights.map(l=>[l,l.position.y,l.target.position.y]);for(const[l]of sv){const a=l.isDirectionalLight?l.target.position:l.position;l.position.y+=TH(a.x,a.z);l.target.position.y+=TH(l.target.position.x,l.target.position.z);l.updateMatrixWorld();l.target.updateMatrixWorld()}
    try{r0(s,c)}finally{c.position.copy(p);c.quaternion.copy(q);c.updateMatrixWorld();for(const[l,a,b]of sv){l.position.y=a;l.target.position.y=b;l.updateMatrixWorld();l.target.updateMatrixWorld()}HS.on.value=0}}}

/* ---- Yotiq katta sirtlarni to'r chiziqlari bo'ylab bo'lish: yo'l, yo'lak va yer bir-biridan ajralmaydi ---- */
function* kesish(root,skip=()=>false){root.updateMatrixWorld(true);const use=new Map(),L=[];let cut=0;root.traverse(o=>{if(o.isMesh){use.set(o.geometry,(use.get(o.geometry)||0)+1);L.push(o)}});
  const bir=o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||skip(o))return;let g=o.geometry;if(!g.attributes.position||g.groups.length>1||Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute)||g.morphAttributes.position)return;
    const pa=g.attributes.position,n=pa.count,X=new Float64Array(n),Y=new Float64Array(n),Z=new Float64Array(n),m=o.matrixWorld;{const e=m.elements,A=pa.array,q=pa.itemSize;for(let i=0;i<n;i++){let x,y,z;if(pa.normalized){x=pa.getX(i);y=pa.getY(i);z=pa.getZ(i)}else{x=A[i*q];y=A[i*q+1];z=A[i*q+2]}const w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);X[i]=((e[0]*x+e[4]*y+e[8]*z+e[12])*w-OX)/C;Y[i]=(e[1]*x+e[5]*y+e[9]*z+e[13])*w;Z[i]=((e[2]*x+e[6]*y+e[10]*z+e[14])*w-OZ)/C}}
    const ix=g.index,tn=(ix?ix.count:n)/3,out=[],names=Object.keys(g.attributes),add={};for(const k of names)add[k]=[];let nv=n,hit=0;const lim=2.5/C;
    for(let t=0;t<tn;t++){const a=ix?ix.getX(t*3):t*3,b=ix?ix.getX(t*3+1):t*3+1,c=ix?ix.getX(t*3+2):t*3+2;
      const x0=Math.min(X[a],X[b],X[c]),x1=Math.max(X[a],X[b],X[c]),z0=Math.min(Z[a],Z[b],Z[c]),z1=Math.max(Z[a],Z[b],Z[c]),s0=Math.min(X[a]+Z[a],X[b]+Z[b],X[c]+Z[c]),s1=Math.max(X[a]+Z[a],X[b]+Z[b],X[c]+Z[c]);
      const yy=Math.max(Y[a],Y[b],Y[c])-Math.min(Y[a],Y[b],Y[c]);if(Math.max(x1-x0,z1-z0)<lim||yy>1.2||x1-x0>200||Math.floor(x0+1e-6)>=Math.ceil(x1-1e-6)-1&&Math.floor(z0+1e-6)>=Math.ceil(z1-1e-6)-1&&Math.floor(s0+1e-6)>=Math.ceil(s1-1e-6)-1){out.push(a,b,c);continue}
      hit++;let P=[[[a,1]],[[b,1]],[[c,1]]].map((w,i)=>({x:X[[a,b,c][i]],z:Z[[a,b,c][i]],w:[i==0?1:0,i==1?1:0,i==2?1:0],id:[a,b,c][i]})),polys=[P];
      const split=(f,l)=>{const R=[];for(const q of polys){const A=[],B=[];for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length],u=f(p)-l,w=f(r)-l;if(u<=1e-7)A.push(p);if(u>=-1e-7)B.push(p);if(u<-1e-7&&w>1e-7||u>1e-7&&w<-1e-7){const k=u/(u-w),e={x:p.x+(r.x-p.x)*k,z:p.z+(r.z-p.z)*k,w:p.w.map((y,j)=>y+(r.w[j]-y)*k),id:-1};A.push(e);B.push(e)}}if(A.length>2)R.push(A);if(B.length>2)R.push(B)}polys=R};
      for(let l=Math.floor(x0)+1;l<x1;l++)split(p=>p.x,l);for(let l=Math.floor(z0)+1;l<z1;l++)split(p=>p.z,l);for(let l=Math.floor(s0)+1;l<s1;l++)split(p=>p.x+p.z,l);
      for(const q of polys){for(const p of q)if(p.id<0){p.id=nv++;for(const k of names){const at=g.attributes[k],s=at.itemSize,r=at.array;for(let j=0;j<s;j++)add[k].push(r[a*s+j]*p.w[0]+r[b*s+j]*p.w[1]+r[c*s+j]*p.w[2])}}for(let i=1;i+1<q.length;i++)out.push(q[0].id,q[i].id,q[i+1].id)}}
    if(!hit)return;cut+=hit;const G=new T.BufferGeometry();for(const k of names){const at=g.attributes[k],N=new at.array.constructor(nv*at.itemSize);N.set(at.array);N.set(add[k],n*at.itemSize);G.setAttribute(k,new T.BufferAttribute(N,at.itemSize,at.normalized))}G.setIndex(out);G.userData=g.userData;o.geometry=G;/* eski nusxa darhol bo'shatiladi: aks holda butun shahar oxirigacha ikki nusxada turib qoladi */const u=use.get(g)-1;if(u<1){use.delete(g);g.dispose()}else use.set(g,u)};for(const o of L){bir(o);yield}return cut}
export function conform(root,skip){const K=kesish(root,skip);for(;;){const q=K.next();if(q.done)return q.value}}
// ochilishda: butun shahar bo'laklab kesiladi, sahifa qotmaydi
export async function conformA(root,skip){const K=kesish(root,skip);for(;;){const q=K.next();if(q.done)return q.value;await nafas()}}
