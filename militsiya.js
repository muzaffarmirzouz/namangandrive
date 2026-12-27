// Ichki ishlar bo'limi: ichki xona alohida sahnada. Xona va xodimlar modeli mualliflari CREDITS.md faylida.
import * as T from 'three';
import {cv,tex} from './util.js';
import {HS} from './relyef.js';
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
export const OZ=5000; // ko'cha chiroqlari xaritasidan uzoqda
const g3=(o,c)=>{const P=new Int16Array(raw(o.p)),Q=new Int8Array(raw(o.q)),g=new T.BufferGeometry(),p=new Float32Array(P.length),q=new Float32Array(Q.length);for(let i=0;i<P.length;i++){p[i]=P[i]/2500;q[i]=Q[i]/127}for(let i=0;i<q.length;i+=3)if(q[i]*q[i]+q[i+1]*q[i+1]+q[i+2]*q[i+2]<.01)q[i+1]=1;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));
  if(o.u){const U=new Uint16Array(raw(o.u)),u=new Float32Array(U.length);for(let i=0;i<U.length;i++)u[i]=o.uv[i%2]+U[i]*o.uv[2+i%2];g.setAttribute('uv',new T.BufferAttribute(u,2))}
  if(o.c){const C=new Uint8Array(raw(o.c)),k=new Float32Array(C.length),t=new T.Color;for(let i=0;i<C.length;i+=3){t.setRGB(C[i]/255,C[i+1]/255,C[i+2]/255,T.SRGBColorSpace);k[i]=t.r;k[i+1]=t.g;k[i+2]=t.b}g.setAttribute('color',new T.BufferAttribute(k,3))}
  const I=raw(o.i);g.setIndex(new T.BufferAttribute(o.n<65536?new Uint16Array(I):new Uint32Array(I),1));return g};
const load=b=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=false;t.anisotropy=4;t.needsUpdate=true;ok(t)};i.onerror=no;i.src='data:image/webp;base64,'+b});
export async function office(low){
  const[X,Y]=(await Promise.all([import('./cars/xona.js'),import('./cars/xodim.js')])).map(m=>m.default),S=new T.Scene,G=new T.Group;S.background=new T.Color(0x20262c);G.position.z=OZ;S.add(G);
  const tx=await Promise.all(X.t.map(load)),add=(g,m,sh=0)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
  // devor: pasti ko'kish bo'yoq, tepasi oq
  const wall=new T.MeshStandardMaterial({color:0xe9e6dc,roughness:.85,side:2});wall.onBeforeCompile=s=>{s.uniforms.hT=HS.tx;s.uniforms.hOn=HS.on;s.vertexShader='varying float vH;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vH=position.y;');s.fragmentShader='varying float vH;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float w=fwidth(vH)+.002;diffuseColor.rgb=mix(vec3(.24,.41,.50),diffuseColor.rgb,smoothstep(1.14-w,1.14+w,vH));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.16,.20),smoothstep(.03+w,.03,abs(vH-1.16)-.0)+smoothstep(.09+w,.09-w,vH));')};
  for(const m of X.m){if(m.k=='f')continue;const mt=m.k=='w'?wall:m.k=='c'?new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:2}):new T.MeshStandardMaterial({map:tx[m.t],roughness:.62,side:2,alphaTest:m.a?.5:0});add(g3(m),mt,m.k!='w')}
  const tile=tex(cv(512,512,(g)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=196+((i*7+j*13)%5)*4;g.fillStyle=`rgb(${v},${v-4},${v-14})`;g.fillRect(i*128,j*128,128,128);for(let k=0;k<60;k++){g.fillStyle=`rgba(${k%2?90:255},${k%2?84:250},${k%2?70:240},.10)`;g.fillRect(i*128+(k*37)%126,j*128+(k*53)%126,3,2)}}g.strokeStyle='rgba(70,66,58,.7)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,512);g.moveTo(0,i*128);g.lineTo(512,i*128);g.stroke()}}),{rep:1});
  const W=16.8,D=16.1,fg=new T.PlaneGeometry(W,D).rotateX(-Math.PI/2),u=fg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*W/2.4,u.getY(i)*D/2.4);add(fg,new T.MeshStandardMaterial({map:tile,roughness:.38})).position.y=.004;
  const ct=tex(cv(256,256,g=>{g.fillStyle='#e6e6e1';g.fillRect(0,0,256,256);g.strokeStyle='#b9bab6';g.lineWidth=5;g.strokeRect(0,0,256,256);for(let k=0;k<260;k++){g.fillStyle='rgba(120,120,115,.35)';g.fillRect((k*97)%250+3,(k*61)%250+3,2,2)}}));const cg=new T.PlaneGeometry(W,D).rotateX(Math.PI/2),v=cg.attributes.uv;for(let i=0;i<v.count;i++)v.setXY(i,v.getX(i)*W/.6,v.getY(i)*D/.6);add(cg,new T.MeshStandardMaterial({map:ct,roughness:.95,emissive:0xffffff,emissiveMap:ct,emissiveIntensity:.32})).position.y=2.77;
  const lm=new T.MeshBasicMaterial({color:new T.Color(1.5,1.55,1.6)}),lg=new T.PlaneGeometry(1.16,.56).rotateX(Math.PI/2),L=[];for(let x=-7;x<=7.1;x+=2.8)for(let z=-6.6;z<=7;z+=2.7)L.push([x,z]);const im=new T.InstancedMesh(lg,lm,L.length),M=new T.Matrix4;L.forEach(([x,z],i)=>im.setMatrixAt(i,M.makeTranslation(x,2.755,z)));G.add(im);
  add(new T.BoxGeometry(W,2.8,.12),wall).position.set(0,1.4,7.86);
  // bayroq va yozuv
  const board=(w,h,X0,f,x,y,z,ry)=>{const o=add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex(cv(X0,Math.round(X0*h/w),f),{clamp:1}),roughness:.6}));o.position.set(x,y,z);o.rotation.y=ry;return o};
  board(3.2,.62,1024,(g,w,h)=>{g.fillStyle='#123f86';g.fillRect(0,0,w,h);g.strokeStyle='#d9b65a';g.lineWidth=8;g.strokeRect(10,10,w-20,h-20);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 70px Arial';g.fillText('ICHKI ISHLAR BO‘LIMI',w/2,h*.40);g.font='600 38px Arial';g.fillStyle='#ffe2a0';g.fillText('Navbatchi qism',w/2,h*.75)},-3.83,2.2,-1.6,-Math.PI/2);
  const flag=(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#0099b5';g.fillRect(0,0,w,h*.32);g.fillStyle='#1eb53a';g.fillRect(0,h*.68,w,h*.32);g.fillStyle='#ce1126';g.fillRect(0,h*.32,w,h*.02);g.fillRect(0,h*.66,w,h*.02);g.fillStyle='#fff';g.beginPath();g.arc(w*.14,h*.16,h*.12,0,7);g.fill();g.fillStyle='#0099b5';g.beginPath();g.arc(w*.165,h*.16,h*.12,0,7);g.fill();g.fillStyle='#fff';for(const[r,n]of[[0,3],[1,4],[2,5]])for(let i=0;i<n;i++){const x=w*(.40-(n-1)*.04+i*.04),y=h*(.07+r*.09);g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,q=h*(k%2?.013:.032);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}};
  board(1.3,.65,512,flag,2.35,1.95,7.78,Math.PI);
  // xodimlar (qotib turgan modellar)
  const men={};for(const o of Y){const t=await load(o.img);const m=new T.Mesh(g3(o),new T.MeshStandardMaterial({map:t,roughness:.75,side:2}));m.castShadow=true;m.visible=false;men[o.key]=m;G.add(m)}
  const hemi=new T.HemisphereLight(0xf4f8ff,0xb9b2a4,1.9),sun=new T.DirectionalLight(0xfff6e8,1.5);sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);const c=sun.shadow.camera;c.left=c.bottom=-6;c.right=c.top=6;c.near=.1;c.far=9;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=6;S.add(hemi,sun,sun.target);
  // yorug'lik shift orqali o'tsin
  const look=(x,z)=>{sun.position.set(x+.7,7,OZ+z+.9);sun.target.position.set(x,0,OZ+z)};look(0,0);
  return{S,G,men,look}}
