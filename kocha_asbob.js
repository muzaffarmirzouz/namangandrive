// Ko'cha bo'yidagi katta domlar uchun umumiy asboblar: fasad chizuvchi, atlasga joylash, devor, balkon, mansard tom,
// o'rtadagi beton to'siq va chiroqlar. xamrox.js va xamrox2.js ishlatadi.
import * as T from 'three';
import {PI,HP,GR,nq,box,cyl,beam,joy,tosh,devorAtlas} from './jihoz.js';
import {std} from './util.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
// xaritadagi izdan old yuz: (x,y) o'rtasi, q burchagi, d chuqurligi; jan: ko'chaning janubi-sharqida (old yuzi shimoli-g'arbga)
export const old=(x,y,q,d,jan)=>{const a=(jan?360-q:180-q)*GR;return joy(x+Math.sin(a)*d/2,y+Math.cos(a)*d/2,a/GR)};
// fasad bo'laklari: nom, metrda eni va bo'yi, bir metrga nuqta, chizuvchi. Balandligi bo'yicha tokchalarga teriladi
export const ombor=AW=>{const L=[];return{R_:(n,W,H,k,f)=>L.push({n,W,H,w:Math.round(W*k),h:Math.round(H*k),f}),yop(){L.sort((a,b)=>b.h-a.h);let x=0,y=0,t=0;for(const q of L){if(x+q.w>AW){x=0;y+=t+2;t=0}q.x=x;q.y=y;x+=q.w+2;t=Math.max(t,q.h)}const AH=Math.ceil((y+t)/64)*64,A=devorAtlas(AW,AH);for(const q of L)A.reg(q.n,q.x,q.y,q.w,q.h,q.W,q.H,q.f);return A}}};
/* fasad: bg - devor, q - qavat, U - ustunlar [tur, nisbiy eni, rang]:
   o oyna, O keng oyna, d balkon eshigi, s kichik oyna, A tepasi yarim doira, g butun bo'yiga oyna, p ustun, k rangli tik tasma va oyna, c rangli tik tasma, . bo'sh */
export const fas=(bg,q,U,{yuq=.7,past=.4,ram='#efece4',kar,karq=.16,ac=.12,oh=.58,n=70,g1,usti}={})=>(g,o,r,W,H)=>{tosh(g,W,H,bg,r,n);if(g1){g.fillStyle=g1;for(let y=0;y<H;y+=.55)g.fillRect(0,y,W,.04)}const b=W/U.reduce((a,u)=>a+u[1],0),F=(H-yuq-past)/q;let x=0;
  for(const[t,w,c]of U){const X=x*b,w_=w*b;x+=w;if('pkc'.includes(t)){g.fillStyle=c;g.fillRect(X,0,w_,H);if(t=='p'){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(X+w_-.06,0,.06,H)}}
    if(t=='g'){o(X,yuq,w_,H-yuq-past,0,1);g.fillStyle=c||'#39424c';for(let j=0;j<=q;j++)g.fillRect(X,yuq+j*F-.16,w_,.32);g.fillStyle='rgba(220,226,230,.5)';for(let i=1;i<Math.round(w_/1.1);i++)g.fillRect(X+i*w_/Math.round(w_/1.1)-.03,yuq,.06,H-yuq-past);continue}
    if('pc.'.includes(t))continue;for(let j=0;j<q;j++){const y=yuq+j*F,ow=t=='O'?w_*.86:t=='s'?w_*.34:t=='d'?w_*.66:w_*.6,h=t=='d'?F*.8:t=='s'?F*.34:F*oh,ox=X+(w_-ow)/2,oy=y+(t=='d'?F*.12:F*(1-oh)*.45+(t=='s'?F*.16:0));
      if(ram){g.fillStyle=ram;g.fillRect(ox-.13,oy-.13,ow+.26,h+.3)}if(t=='A'&&j==0){g.fillStyle=ram||bg;g.beginPath();g.arc(ox+ow/2,oy,ow/2+.13,PI,0);g.fill();g.fillStyle='#4a5c6c';g.beginPath();g.arc(ox+ow/2,oy,ow/2,PI,0);g.fill()}o(ox,oy,ow,h,j);if(t=='o'&&r()<ac){g.fillStyle='#dadbd8';g.fillRect(ox+ow+.15,oy+h*.55,.8,.52);g.fillStyle='rgba(40,44,48,.5)';g.beginPath();g.arc(ox+ow+.4,oy+h*.55+.26,.17,0,7);g.fill()}}}
  if(kar){g.fillStyle=kar;for(let j=0;j<=q;j++)g.fillRect(0,yuq+j*F-karq/2,W,karq)}usti?.(g,o,r,W,H,F)};
// pastki do'konlar qatori (fasadning pastki 3,4 m qismi), n bo'lak
export function dokonP(g,o,W,H,n,bg='#3a3f45'){g.fillStyle=bg;g.fillRect(0,H-3.4,W,3.4);const b=W/n,C=['#2f6a4a','#7a2026','#1d4f7a','#4a4038','#26292e'];for(let i=0;i<n;i++){g.fillStyle=C[(i*2+n)%5];g.fillRect(i*b+.2,H-3.25,b-.4,.65);o(i*b+.25,H-2.5,b-.5,2.45,0,1)}}
// balkon panjaralari
export const panjara=(tag,bar,tur=0)=>(g,o,r,W,H)=>{g.fillStyle=tag;g.fillRect(0,0,W,H);g.fillStyle=bar;if(tur==1){const n=Math.round(W/.34),b=W/n;for(let i=0;i<n;i++){g.beginPath();g.ellipse((i+.5)*b,H*.5,b*.5,H*.4,0,0,7);g.ellipse((i+.5)*b,H*.5,b*.2,H*.24,0,0,7,true);g.fill('evenodd');g.fillRect(i*b-.035,0,.07,H)}}else for(let x=.05;x<W;x+=.145)g.fillRect(x,0,.05,H);g.fillRect(0,0,W,H*.1);g.fillRect(0,H*.89,W,H*.11)};
export const katta=(F,W)=>{
  // devor: bo'lakni rep marta takrorlaydi
  const dv=(S,n,w,h,u,y,v,ry=0,rep=1)=>{const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<rep;i++){const e=((i+.5)/rep-.5)*w;S.f(F(n,w/rep,h,u+e*c,y,v-e*s,ry))}};
  // quti bino: f old, s yon, b orqa (yozilmasa old bilan bir xil) [bo'lak, takror]
  const quti=(S,{w,d,h,y=0,u=0,v=0,f,s,b,c='#cfcbc2',kol=1,e=.03})=>{S.r(c,box(w,h,d,u,y,v-d/2));const q=(a,l,x,z,ry)=>a&&dv(S,a[0],l,h,x,y,z,ry,a[1]||1);q(f,w,u,v+e,0);q(s,d,u+w/2+e,v-d/2,HP);q(s,d,u-w/2-e,v-d/2,-HP);q(b===undefined?f:b,w,u,v-d-e,PI);if(kol)S.col(u,v-d/2,w,d,h)};
  const bal=(S,n,u,y,v,w,d=1.15,h=1.05,c='#c9c6be')=>{S.f(F(n,w,h,u,y,v+d),F(n,d,h,u+w/2,y,v+d/2,HP,0,Math.min(1,d/w)),F(n,d,h,u-w/2,y,v+d/2,-HP,0,Math.min(1,d/w)));S.r(c,box(w+.06,.14,d+.04,u,y-.12,v+d/2))};
  // mansard: yuqorisi i metrga torayadi
  const mans=(w,h,d,x,y,z,i=1.2)=>{const g=nq(new T.BoxGeometry(w,h,d)),p=g.attributes.position;for(let k=0;k<p.count;k++)if(p.getY(k)>0){p.setX(k,p.getX(k)-Math.sign(p.getX(k))*i);p.setZ(k,p.getZ(k)-Math.sign(p.getZ(k))*i)}g.computeVertexNormals();return g.translate(x,y+h/2,z)};
  const zina=(S,u,v,w,n,c='#b9b6ae',q=.34)=>{for(let i=0;i<n;i++)S.r(c,box(w,.17*(n-i),q,u,0,v+q*(i+.5)))};
  // qurilish to'sig'i
  const tosiq=(S,u0,u1,v,c='#1f6b57',h=2.4)=>{const L=u1-u0,n=Math.max(1,Math.round(L/2.4));for(let i=0;i<n;i++)S.r(i%3?c:'#1a5d4c',box(L/n-.03,h,.07,u0+(i+.5)*L/n,0,v+(i%2)*.05));S.col((u0+u1)/2,v,L,.25,h)};
  const kran=(S,u,v,h,L,c='#d9a21c',ry=.5)=>{const a=.55;for(const[x,z]of[[-a,-a],[a,-a],[a,a],[-a,a]])S.t(c,beam([u+x,0,v+z],[u+x,h,v+z],.07,4));for(let y=0;y<h-2;y+=2.2)S.t(c,beam([u-a,y,v-a],[u+a,y+2.2,v-a],.04,3),beam([u+a,y,v+a],[u-a,y+2.2,v+a],.04,3),beam([u-a,y,v+a],[u-a,y+2.2,v-a],.04,3),beam([u+a,y,v-a],[u+a,y+2.2,v+a],.04,3));const c_=Math.cos(ry),s=Math.sin(ry),P=(l,y,o=0)=>[u+c_*l-s*o,h+y,v+s*l+c_*o];for(const o of[-.45,.45])S.t(c,beam(P(-L*.32,0,o),P(L,0,o),.06,4));S.t(c,beam(P(-L*.3,1.1),P(L*.97,1.1),.06,4));for(let l=-L*.3;l<L*.95;l+=2.4)S.t(c,beam(P(l,0,-.45),P(l+1.2,1.1),.035,3),beam(P(l+1.2,1.1),P(l+2.4,0,.45),.035,3));S.t(c,beam(P(0,0),P(0,5.5),.1,4),beam(P(0,5.5),P(L*.7,1.1),.03,3),beam(P(0,5.5),P(-L*.28,1.1),.03,3));S.r('#8f9294',box(2.2,1.6,1.4,0,0,0).rotateY(-ry).translate(...P(-L*.27,-1.5)));S.r('#e9e7df',box(1.3,1.8,1.3,u+1,h-2,v));S.col(u,v,1.4,1.4,h)};
  return{dv,quti,bal,mans,zina,tosiq,kran}};

// bino oldidagi maydoncha, mashinalar, yozuv va balkon qatorlari
export const maydon=(W,K,Y,bal,lowQ)=>{const{pav,asf,mashq}=K;
  const ochiq=(j,...L)=>{for(const[u,v,r]of L){const p=j.L(u,v);W.bare.push({x:p[0],z:p[1],r})}};
  // old maydoncha: yo'lka, to'xtash joyi va mashinalar
  const old_=(S,B,m=[],{p=5,a=6,v=p+3.4,b=HP+.5}={})=>{const{w,j}=B;S.yer(pav,w,p,0,p/2,.03,4);if(a)S.yer(asf,w,a,0,p+a/2,.014,8);const n=m.length;if(n)mashq(S,m,v,-w/2+(w/n)/2,w/n,b);for(let u=-w/2+6;u<w/2;u+=18)S.lamp(u,4,13);for(let u=-w/2+5;u<=w/2;u+=10)ochiq(j,[u,5,8],[u,12,7])};
  const yozi=(S,n,h,u,y,v=.1)=>S.y(Y(n,h,u,y+h/2,v));
  // balkonlar: har qavatda us ustunlarida
  const balk=(S,n,us,y0,F_,m,w,v=.03,o={})=>{for(let k=0;k<m;k++)for(const u of us)bal(S,n,u,y0+k*F_,v,w,o.d||1.1,1,o.c||'#d4d2ca')};
  const M1=['cobalt','damas','gentra','damas','cobalt'],ma=(n,k=0)=>Array.from({length:lowQ?Math.ceil(n*.28):n},(_,i)=>M1[(i*3+k)%5]);// telefonda turgan mashinalar kamroq
  return{ochiq,old_,yozi,balk,ma}};

/* O'rtadagi beton to'siq (trapetsiya), ostidagi asfalt va chiroqlar. a, b: juft yo'llar; x0..x1: qayerdan qayergacha;
   ochiq: [x0,x1] - qayrilish yoki chorraha; Z: piyoda o'tish joylari x i (1,6 m tirqish). Chiroq: juft oq quvur, pasti ko'k, tepasida uch qavat qanot */
export function orta(W,K,{R,at,project,inJ,lowQ},a,b,x0,x1,ochiq,Z,oddiy){const r=R[a],o=R[b],{root,qism,dun,asf,nurM}=K,BR=[],LA=[],MT=W.jihoz;
  const k=s=>{const p=at(r,s,0),q=project(o,p.x,p.z),e=at(o,q.s,0);return{x:(p.x+e.x)/2,z:(p.z+e.z)/2,D:Math.hypot(p.x-e.x,p.z-e.z),dx:p.dx,dz:p.dz,p,e}},och=x=>ochiq.some(([u,v])=>x>u&&x<v);
  let n=0,g=[],yer=[];for(let s=6;s<r.len-8;s+=4){const p=k(s),q=k(s+4);if(p.x<x0||q.x>x1||p.D>19||q.D>19){n=0;continue}yer.push([p,q]);if(och(p.x)||och(q.x)||inJ(p.x,p.z,-4)||inJ(q.x,q.z,-4)){n=0;continue}const t=Z.find(z=>z>p.x-1.6&&z<q.x+1.6);if(t!==undefined&&(t>=p.x&&t<=q.x||Math.abs(t-p.x)<1.2||Math.abs(t-q.x)<1.2))continue;BR.push([p,q]);if(n++%8==2)LA.push(p)}
  const pr=oddiy?[[-.4,0],[-.36,.26],[-.28,.32],[.28,.32],[.36,.26],[.4,0]]:[[-.52,0],[-.44,.22],[-.24,.46],[.24,.46],[.44,.22],[.52,0]];
  for(let c=0;c<BR.length;c+=50){const L=BR.slice(c,c+50),V=[],I=[];let mx=0,mz=0;for(const[p]of L){mx+=p.x/L.length;mz+=p.z/L.length}for(const[p,q]of L){const i=V.length/3,m=pr.length;for(const e of[p,q])for(const[u,y]of pr)V.push(e.x-e.dz*u-mx,y,e.z+e.dx*u-mz);for(let j=0;j<m-1;j++)I.push(i+j,i+j+1,i+j+m,i+j+1,i+j+m+1,i+j+m);for(let j=1;j<m-1;j++)I.push(i,i+j+1,i+j,i+m,i+m+j,i+m+j+1);const l=Math.hypot(q.x-p.x,q.z-p.z),an=Math.atan2(-(q.z-p.z),q.x-p.x);W.bAdd({x:(p.x+q.x)/2,z:(p.z+q.z)/2,w:l/2,d:.5,c:Math.cos(an),s:Math.sin(an),h:.6,lo:1})}
    let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(V,3));G.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(V.length/3*2),2));G.setIndex(I);G=G.toNonIndexed();G.computeVertexNormals();const S=dun(0,0,620);S.g.position.set(mx,0,mz);Object.assign(qism.at(-1),{x:mx,z:mz});S.r('#9d988c',G);S.done(0)}
  // ikki yo'l orasidagi asfalt
  for(let c=0;c<yer.length;c+=40){const L=yer.slice(c,c+40),V=[],U=[],I=[],c0=L[0][0];for(const pq of L){const i=V.length/3;for(const q of pq){const w=q.D/2-r.hw+.3;for(const u of[-w,w]){V.push(q.x-q.dz*u-c0.x,.011,q.z+q.dx*u-c0.z);U.push((q.x-q.dz*u)/8,(q.z+q.dx*u)/8)}}I.push(i,i+2,i+1,i+1,i+2,i+3);}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(V,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();if(G.attributes.normal.getY(0)<0){for(let t=0;t<I.length;t+=3)[I[t+1],I[t+2]]=[I[t+2],I[t+1]];G.setIndex(I);G.computeVertexNormals()}const S=dun(c0.x,-c0.z,760);S.m(asf,G);S.done(0)}
  const ko=[],oq=[],bs=[];if(oddiy){/* bitta kulrang ustun, tepasida ikki tomonga qaragan chiroq */oq.push(cyl(.07,.13,9.6,0,.3,0,7));ko.push(box(.3,.5,.3,0,.3,0));for(const s of[-1,1]){oq.push(beam([0,9.6,0],[s*.9,10.2,0],.05,4),beam([s*.9,10.2,0],[s*1.8,10.35,0],.045,4),box(.7,.09,.24,s*2,10.33,0));bs.push(box(.56,.03,.18,s*2,10.29,0))}}else{for(const u of[-.13,.13])oq.push(cyl(.065,.075,11.2,u,.4,0,7));oq.push(box(.5,.08,.08,0,5.1,0),box(.5,.08,.08,0,8.4,0));ko.push(box(.46,2.5,.3,0,.4,0));
  for(const s of[-1,1])for(const[y,l,e]of[[10.6,1.5,.34],[11,2.1,.44],[11.4,2.8,.56]]){const C=[[0,y,0],[s*l*.5,y+e*.25,0],[s*l,y+e,0]];for(let i=0;i<2;i++)oq.push(beam(C[i],C[i+1],.035,4));oq.push(box(.62,.07,.2,0,0,0).rotateZ(s*.24).translate(s*(l+.26),y+e+.04,0));bs.push(box(.5,.03,.16,0,-.05,0).rotateZ(s*.24).translate(s*(l+.26),y+e+.03,0))}oq.push(beam([-2.4,11.8,0],[0,11,0],.02,3),beam([2.4,11.8,0],[0,11,0],.02,3))}
  const M4=new T.Matrix4,A=[[ko,oddiy?MT.kulM??=std({color:0x8d9294,roughness:.6}):MT.kokM??=std({color:0x3f8fd0,roughness:.5})],[oq,oddiy?MT.kulM??=std({color:0x8d9294,roughness:.6}):MT.oqM??=std({color:0xd9dddc,roughness:.45,metalness:.2})],[bs,nurM]].map(([l,m])=>[mergeGeometries(l.map(nq)),m]);
  for(let c=0;c<LA.length;c+=14){const L=LA.slice(c,c+14),g=new T.Group();root.add(g);let mx=0,mz=0;for(const p of L){mx+=p.x/L.length;mz+=p.z/L.length;W.lamps.push({x:p.x,z:p.z,c:[1,.9,.72],r:17,hide:1,y:10});W.bAdd({x:p.x,z:p.z,w:.3,d:.3,c:1,s:0,h:9})}qism.push({g,x:mx,z:mz,far:760});for(const[G,m]of A){const o=new T.InstancedMesh(G,m,L.length);L.forEach((p,i)=>o.setMatrixAt(i,M4.makeRotationY(Math.atan2(p.dx,p.dz)).setPosition(p.x,0,p.z)));o.castShadow=m!=nurM;o.computeBoundingSphere();g.add(o)}}
  return LA}

/* Yonma-yon binolarni bitta guruhga yig'ish: har material bir marta chiziladi (telefonda chaqiriqlar soni kamayadi).
   K.tugat() dan oldin chaqiriladi; nusxali (InstancedMesh) guruhlar o'z holicha qoladi */
export function birlash(K,O){const{root,qism}=K,by=new Map,qol=[];for(const q of qism){if(q.g.children.some(o=>o.isInstancedMesh||!o.isMesh)||!q.g.children.length){qol.push(q);continue}const k=Math.round(q.x/O);(by.get(k)||by.set(k,[]).get(k)).push(q)}
  for(const l of by.values()){if(l.length<2){qol.push(...l);continue}let mx=0,mz=0;for(const q of l){mx+=q.x/l.length;mz+=q.z/l.length}const g=new T.Group(),M=new Map;g.position.set(mx,0,mz);let rad=0,far=0;
    for(const q of l){q.g.updateMatrix();far=Math.max(far,q.far);rad=Math.max(rad,Math.hypot(q.x-mx,q.z-mz));for(const o of q.g.children){const e=q.g.matrix.clone();e.elements[12]-=mx;e.elements[14]-=mz;o.geometry.applyMatrix4(e);const k=o.material.uuid+o.castShadow+o.receiveShadow;let t=M.get(k);if(!t)M.set(k,t={o,G:[]});t.G.push(o.geometry)}root.remove(q.g)}
    for(const{o,G}of M.values()){const m=new T.Mesh(mergeGeometries(G),o.material);for(const a of G)a.dispose();m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;g.add(m)}root.add(g);qol.push({g,x:mx,z:mz,far:far+rad*.5})}
  qism.length=0;qism.push(...qol)}
