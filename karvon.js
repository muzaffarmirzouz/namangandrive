// Hokim korteji: oldinda va orqada YPX mashinasi, o'rtada qora Tahoe (50 010 DAV). Kamdan-kam o'tadi, yo'ldagilar chetga oladi.
import * as T from 'three';
import {std0 as std,U,clamp} from './util.js';
import {model} from './models.js';
import {plate} from './raqam.js';
import {glowTex,shMat} from './car.js';
import {faraNur} from './effekt.js';
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
export async function makeTahoe(){const D=(await import('./cars/tahoe.js')).default,o=new T.Group(),body=new T.Group(),g=new T.BufferGeometry();o.add(body);
  const P=new Int16Array(raw(D.p)),N=new Int8Array(raw(D.q)),V=new Uint16Array(raw(D.u));g.setAttribute('position',new T.BufferAttribute(Float32Array.from(P,v=>v/10000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(N,v=>v/127),3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(V,v=>v/65535),2));g.setIndex(new T.BufferAttribute(new Uint16Array(raw(D.i)),1));
  const im=new Image;im.src=D.t;await im.decode();const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;
  const m=new T.MeshPhysicalMaterial({map:t,roughness:.34,metalness:.15,clearcoat:1,clearcoatRoughness:.05,side:2}),b=new T.Mesh(g,m);b.castShadow=b.receiveShadow=true;body.add(b);
  const add=(ge,mt,x,y,z)=>{const q=new T.Mesh(ge,mt);q.position.set(x,y,z);body.add(q);return q},dk=std({color:0x0b0c0e,roughness:.6}),WX=[1.687,-1.339],r=.432;
  // tag qismi va g'ildirak uyalari
  add(new T.BoxGeometry(4.3,.24,1.44),dk,0,.47,0);for(const x of WX)add(new T.BoxGeometry(1.0,.60,1.52),dk,x-.02,.62,0);
  const E=model('equinox',false),k=r/E.meta.r,wg=E.G.wheel.clone().scale(k,k,k*1.05),wm=std({vertexColors:true,roughness:.45,metalness:.35,side:2}),ax=WX.map(x=>{const a=new T.Group();for(const s of[-1,1]){const w=new T.Mesh(wg,wm);w.castShadow=true;w.position.z=s*.90;if(s<0)w.rotation.y=Math.PI;a.add(w)}a.position.set(x,r,0);o.add(a);return a});
  for(const[s,x,y]of[[1,2.665,.60],[-1,-2.64,1.05]]){add(new T.BoxGeometry(.016,.13,.538),dk,x,y,0);const p=add(new T.PlaneGeometry(.52,.112),plate('010 DAV'),x+s*.0095,y,0);p.rotation.y=s*Math.PI/2}
  const hm=new T.MeshStandardMaterial({color:0xcfd6dd,emissive:0xf4f7ff,emissiveIntensity:0,roughness:.1}),tm=new T.MeshStandardMaterial({color:0x7d0a0c,emissive:0xff1410,emissiveIntensity:.05,roughness:.2}),gl=[];
  for(const f of[1,-1])for(const s of[-1,1]){const x=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:f>0?0xeaf1ff:0xff2418,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));x.scale.setScalar(f>0?1.4:.9);x.position.set(f>0?2.62:-2.74,f>0?.98:1.12,s*.80);x.userData.f=f;x.visible=false;o.add(x);gl.push(x)}
  const sh=new T.Mesh(new T.PlaneGeometry(6.8,3.3),shMat);sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.renderOrder=5;o.add(sh);let hz=null;try{hz=faraNur(.98,.78,2.72);hz.visible=false;o.add(hz)}catch{}
  o.userData={type:'tahoe',body,ax,r,S:{L:5.34,W:2.02},raqam:'010 DAV',hm,tm,gl,lights(on,br){if(hz)hz.visible=!!on;for(const x of gl){const f=x.userData.f;x.visible=on||f>0||br;x.material.opacity=f>0?(on?.7:.34):br?.95:.45}}};return o}

export function makeKarvon(G){
  const {scene,P,me,cars,W,near,elev,makeCar,setObj,find,nodes,cam,rand,net,peds,free}=G,A=[],K={A,on:false,st:0,next:/[?&]kortej/.test(location.search)?14:260+rand()*240,s:0,v:0,dx:0,L:0,p:null};let ty=0,yk=null;
  const load=()=>yk??=Promise.all([import('./cars/z/malibu.js').catch(()=>0),makeTahoe()]).then(([,t])=>{for(const[m,l]of[[makeCar('malibu',0xf4f5f3,{police:true}),4.9],[t,5.34],[makeCar('gentra',0xf4f5f3,{police:true}),4.5]]){m.visible=false;scene.add(m);A.push({m,x:9999,z:9999,h:0,v:0,y:0,e:0,len:l,so:1,krv:1,d:0})}});K.load=load;
  const at=s=>{const p=K.p,i=clamp(s/2|0,0,p.length-2),t=clamp(s/2-i,0,1),a=p[i],b=p[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
  // yo'l o'qi bo'yicha emas: bir tomonli yo'lda chap qator, ikki tomonli yo'lda o'rta chiziqqa yaqin
  function yol(q){let raw=[];for(let i=0;i<q.length;i++){const n=q[i],a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,r=n.r,o=r.lk?null:r.one?-(r.hw-2.15):r.id=='I'?2.0:r.hw>5.5?.95:r.hw*.45;raw.push([n.x,n.z,nx,nz,o])}
    let l=0;for(const p of raw)if(p[4]!==null){l=p[4];break}for(const p of raw){if(p[4]===null)p[4]=l*.6;l=p[4]}
    let c=raw.map(p=>[p[0]+p[2]*p[4],p[1]+p[3]*p[4]]);for(let k=0;k<3;k++){const o=[],n=c.length;let d=0;o.push(c[0]);for(let i=1;i<n;i++){let[x0,z0]=c[i-1],[x1,z1]=c[i];const e=Math.hypot(x1-x0,z1-z0);if(e<1e-6)continue;while(d+e>=2*o.length){const t=(2*o.length-d)/e;o.push([x0+(x1-x0)*t,z0+(z1-z0)*t])}d+=e}const w=k?3:5;c=o.map((_,i)=>{let x=0,z=0,m=0;const W2=Math.min(w,i,o.length-1-i);for(let j=-W2;j<=W2;j++){x+=o[i+j][0];z+=o[i+j][1];m++}return[x/m,z/m]})}
    return c}
  K.try=()=>{const M=me(),n0=near(M.x,M.z);if(!n0.r||n0.d>14)return false;const c=cam();
    for(let k=0;k<7;k++){const a=nodes[rand()*nodes.length|0],b=nodes[rand()*nodes.length|0],da=Math.hypot(a.x-M.x,a.z-M.z),db=Math.hypot(b.x-M.x,b.z-M.z);if(da<170||da>330||db<380||db>1500||a.r.lk||b.r.lk||(a.y||0)>.1)continue;const f=((a.x-M.x)*c[0]+(a.z-M.z)*c[1])/da;if(f>.25&&da<250)continue;
      const q=find(a.x,a.z,Math.atan2(M.z-a.z,M.x-a.x),b.x,b.z);if(!q||q.length<30)continue;let m=1e9,j=0;q.forEach((n,i)=>{const d=Math.hypot(n.x-M.x,n.z-M.z);if(d<m){m=d;j=i}});if(m>22||q[j].s<130||q[j].s>620||q[q.length-1].s-q[j].s<260)continue;
      // tor ko'cha bo'lmasin
      if(q.some(n=>!n.r.lk&&(n.r.one?n.r.hw<4.4:n.r.hw<5.4)&&Math.abs(n.s-q[j].s)<300))continue;K.boshla(yol(q));return true}return false};
  K.boshla=p=>{K.p=p;K.L=p.length*2-4;K.s=46;K.v=14;K.on=true;K.st=0;K.t=K.bt=K.dx=K.wx=0;K.g=0;K.D=new Map;K.vm=p.map((_,i)=>{const a=p[Math.max(0,i-4)],b=p[i],c=p[Math.min(p.length-1,i+4)],u=Math.atan2(b[1]-a[1],b[0]-a[0]),v=Math.atan2(c[1]-b[1],c[0]-b[0]),d=Math.abs(Math.atan2(Math.sin(v-u),Math.cos(v-u)));return clamp(Math.sqrt(3.4*8/Math.max(d,.02)),6,18.5)});A.forEach((q,i)=>{q.s=K.s-i*13;q.d=0;q.init=0;q.m.visible=true;q.on=1});for(const o of cars)if(!o.off&&!o.bus){for(const q of A){const[x,z]=at(q.s);if(Math.hypot(o.x-x,o.z-z)<9){free(o);break}}}};
  K.end=()=>{K.on=false;G.siren(0);K.next=G.time()+540+rand()*600;for(const q of A){q.m.visible=false;q.on=0;q.x=q.z=9999}for(const o of cars)if(o.kv){o.kv=0;o.to=0}};
  // yo'lakdagi eng yaqin to'siq: [masofa, kim]
  const oldi=(s,dx,mx)=>{let b=mx,w=null;const F=s+3;for(const o of K.N){for(let u=2;u<mx+6;u+=2.5){const[x,z]=at(s+u);if(Math.abs(o.x-x)>5||Math.abs(o.z-z)>5)continue;const[X,Z]=at(s+u+2),l=Math.hypot(X-x,Z-z)||1,c=(X-x)/l,k=(Z-z)/l,ox=o.x-x,oz=o.z-z,f=ox*c+oz*k,lt=-ox*k+oz*c-dx;if(Math.abs(f)<1.6&&Math.abs(lt)<(o.gz||o.cr||o.pd?1.6:2.05)){const g=u-2.6-(o.len||(o.pd?.6:4.4))/2;if(g<b){b=g;w=o}break}}}return[b,w]};
  const ustun=(s,dx)=>{const[x,z]=at(s),[X,Z]=at(s+2),l=Math.hypot(X-x,Z-z)||1,a=x-(Z-z)/l*dx,b=z+(X-x)/l*dx,n=near(a,b);return n.d<-1.05&&!W.brd(a,b)&&!W.bNear(a,b).some(q=>{const u=(a-q.x)*q.c-(b-q.z)*q.s,v=(a-q.x)*q.s+(b-q.z)*q.c;return Math.abs(u)<q.w+1.1&&Math.abs(v)<q.d+1.1})};
  // oqimdagi mashina korteyjga yo'l beradi; traffic() har kadr chaqiradi. Qaytaradi: tezlik chegarasi
  K.yol=(q,dt)=>{if(!K.on)return 99;if((q.kt=(q.kt||0)-dt)>0)return q.kl??99;q.kt=.15+rand()*.1;q.kl=99;const L=A[0],D=Math.hypot(q.x-L.x,q.z-L.z);if(D>150){if(q.kv){q.kv=0;q.to=0}return 99}
    let bd=1e9,bs=0;for(let s=Math.max(0,Math.min(K.s-52,A[2].s-15));s<K.s+135&&s<K.L;s+=5){const[x,z]=at(s),d=(x-q.x)**2+(z-q.z)**2;if(d<bd){bd=d;bs=s}}if(bd>50*50)return 99;const[x,z]=at(bs),[X,Z]=at(bs+2),l=Math.hypot(X-x,Z-z)||1,c=(X-x)/l,k=(Z-z)/l,lt=-(q.x-x)*k+(q.z-z)*c,co=Math.cos(q.h)*c+Math.sin(q.h)*k,ds=bs-K.s;
    if(bs<A[2].s-9||bs<K.s-90){if(q.kv){q.kv=0;q.to=0}return 99}
    if(Math.sqrt(bd)>17){const f=Math.hypot(q.x+Math.cos(q.h)*8-x,q.z+Math.sin(q.h)*8-z)<Math.sqrt(bd);if(f&&Math.sqrt(bd)<34&&ds<95&&Math.abs(co)<.8)q.kl=0;return q.kl??99}
    if(Math.abs(co)<.55){if(Math.abs(lt)>6.5&&ds<95){const f=-(Math.cos(q.h)*-k+Math.sin(q.h)*c)*Math.sign(lt);if(f>0)q.kl=0}return q.kl}
    const yon=co>0?lt:-lt,need=3.1-yon;if(q.bus)return q.kl=need>0?5:7;if(Math.abs(lt)<7.5){if(need>0){q.kv=1;q.to=clamp((q.o||0)+need,-1.5,4.6)}else q.kv=q.kv?1:0;q.kl=ds>75?7:need>0?3.2:ds<-6&&need<-.2?4:2.4}return q.kl};
  K.step=(dt,play)=>{const now=G.time();if(!K.on){if(play&&G.bosh()&&now>K.next){if(!A.length){load();K.next=now+5;return}if(!K.try())K.next=now+4}return}
    if(!A.length)return;const M=me();K.t+=dt;const L=A[0];K.N=[];for(const o of cars)if(!o.off&&Math.abs(o.x-L.x)<70&&Math.abs(o.z-L.z)<70)K.N.push(o);if(!P.hid)K.N.push(P);for(const o of net.pl.values())if(o.x!==undefined)K.N.push(o);for(const o of peds())if(o.on&&!o.dn&&o.x!==undefined&&Math.hypot(o.x-L.x,o.z-L.z)<50&&near(o.x,o.z).d<0)K.N.push({x:o.x,z:o.z,pd:1});
    // to'siqni yon tomondan aylanib o'tish
    if((K.bt-=dt)<0){K.bt=.25;let bs=-1e9,bx=K.wx;for(const d of[0,.8,-.8,1.6,-1.6,2.5,3.4,-2.5]){if(!ustun(K.s+8,d)||!ustun(K.s+16,d))continue;const v=Math.min(45,oldi(K.s,d,45)[0])-Math.abs(d)*3.2-Math.abs(d-K.dx)*1.6;if(v>bs){bs=v;bx=d}}K.wx=bx}
    K.dx+=clamp((K.wx-K.dx)*1.4,-1,1)*Math.min(1.8,.25+K.v*.22)*dt;const[g,w]=oldi(K.s,K.dx,45);K.gap=g;K.kim=w;let lim=Math.min(18.5,...[0,8,16,26].map(u=>K.vm[Math.min(K.vm.length-1,(K.s+u)/2|0)]+u*.28));lim=Math.min(lim,Math.sqrt(Math.max(0,g-2.2)*2*3.6)+(w&&w.v>0&&w!==P&&Math.cos((w.h||0)-L.h)>.5?w.v*.6:0));
    const v0=K.v;K.v=Math.max(0,K.v+clamp((lim-K.v)*2.2,-7.5,2.4)*dt);K.s+=K.v*dt;K.D.set(K.s*2|0,K.dx);K.stk=K.v<.5?(K.stk||0)+dt:0;
    // uzoq tiqilib qolsa: ko'rinmaydigan to'siq olib tashlanadi
    if(K.stk>7&&w&&w!==P&&w.id!==undefined&&!w.bus){const c=cam(),f=(w.x-M.x)*c[0]+(w.z-M.z)*c[1];if(f<0||Math.hypot(w.x-M.x,w.z-M.z)>70||K.stk>16){free(w);K.stk=3}}
    A.forEach((q,i)=>{const s0=q.s;if(!i)q.s=K.s;else{const d=A[i-1].s-q.s,t=11.2+K.v*.34;q.s+=Math.max(0,Math.min(K.v+3,K.v+(d-t)*.9))*dt;if(d<8.4)q.s=Math.max(s0,Math.min(q.s,A[i-1].s-8.4));const y=K.t>1?oldi(s0,q.d,10):[10];if(y[0]<4&&y[1]!==P&&!(K.stk>9))q.s=Math.min(q.s,s0+Math.max(0,y[0]-.6)*1.6*dt)}let d=K.dx;if(i){let u=q.s*2|0;for(let n=0;n<40&&!K.D.has(u);n++)u++;d=K.D.get(u)??q.d}q.d+=(d-q.d)*Math.min(1,dt*6);const[x,z]=at(q.s),[X,Z]=at(q.s+2.5),l=Math.hypot(X-x,Z-z)||1,nx=x-(Z-z)/l*q.d,nz=z+(X-x)/l*q.d;let h=Math.atan2(Z-z,X-x);q.v=(q.s-s0)/Math.max(dt,.001);if(q.init){const mv=Math.hypot(nx-q.x,nz-q.z);if(mv>.02){const hm=Math.atan2(nz-q.z,nx-q.x);h+=clamp(Math.atan2(Math.sin(hm-h),Math.cos(hm-h)),-.3,.3)*.8}const dh=Math.atan2(Math.sin(h-q.h),Math.cos(h-q.h));q.h+=dh*Math.min(1,dt*6)}else q.h=h;q.init=1;q.x=nx;q.z=nz;
      const E=elev(q.x,q.z,q.e);q.e=E?E.h:0;const gy=E&&E.h>.03?E.h:.01+W.hill(q.x,q.z);q.y+=(gy-q.y)*Math.min(1,dt*12);setObj(q.m,q.x,q.y,q.z,q.h);if(E&&E.h>.05){q.m.rotation.order='YXZ';q.m.rotation.z=Math.atan(E.g*(Math.cos(q.h)*E.p.dx+Math.sin(q.h)*E.p.dz))}else q.m.rotation.z=0;const br=K.v<v0-1.6*dt;q.m.userData.lights(U.night.value>0,br,0,0);G.bars(q.m,i*.21);q.m.visible=Math.hypot(q.x-M.x,q.z-M.z)<420});
    const D=Math.hypot(L.x-M.x,L.z-M.z),R=A[2],e=Math.hypot(R.x-M.x,R.z-M.z);let m=0,bd=1e9;for(let s=Math.max(0,K.s-60);s<Math.min(K.L,K.s+240);s+=5){const[x,z]=at(s),d=(x-M.x)**2+(z-M.z)**2;if(d<bd){bd=d;m=s}}const ol=m-K.s;K.old=ol;G.siren(clamp(1-Math.min(D,e)/210,0,1));
    if(bd<26*26){if(K.g<1&&ol>0&&ol<150){K.g=1;K.gt=now;G.ayt('yol')}else if(K.g==1&&ol>0&&ol<75&&now>K.gt+7){K.g=2;K.gt=now;G.ayt('yol2')}else if(w===P&&g<16&&now>(K.st_||0)){K.st_=now+8;G.ayt('sen')}if(K.g>0&&K.g<9&&ol<-46){K.g=9;G.ayt('rah')}}
    if(K.s>K.L-34||K.t>25&&Math.min(D,e)>330||K.t>240)K.end()};
  return K}
