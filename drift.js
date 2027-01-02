// Porshcha, Bemve va Boy Aka: drift va g'ildirak tutuni; haqiqiy yozuvli motorlar (motor.js) ham shu yerdan boshqariladi.
// Boshqarish: burilib turib qo'l tormozi (probel yoki ekrandagi tugma) - katta burchak, gaz bilan ushlab turiladi; gazni bosib uzoq burilsa - kichik burchak.
// Teskari burish yoki gazni qo'yish mashinani tekislaydi. Boshqa o'yinchilarga tutun kuchi rul burchagi o'rnida boradi: serverga o'zgarish kerak emas.
import * as T from 'three';
import {HW} from './relyef.js';
import {U,clamp,sm} from './util.js';
import {Motor,OVOZ} from './motor.js';
const bur=d=>Math.atan2(Math.sin(d),Math.cos(d));
// qol - qo'l tormozi bilan eng katta burchak, gaz - faqat gaz bilan, kuch - burilish kuchi, tez - gaz bilan sirpanish boshlanadigan tezlik, ws - joyidan qo'zg'alganda tutun, orq va yon - orqa g'ildiraklar joyi
const K={porsh:{qol:.80,gaz:.33,kuch:7.6,tez:9.5,ws:1,orq:1.3,yon:.74},x6:{qol:.64,gaz:.24,kuch:7,tez:11,ws:.6,orq:1.45,yon:.78},g900:{qol:.56,gaz:.21,kuch:6.6,tez:11.5,ws:.6,orq:1.42,yon:.76}};
export const SPORT=t=>!!K[t];// drift qiladigan mashina

/* ---- Tutun: har bir bulut tug'ilganda bir marta yoziladi, qolganini (suzishi, kattarishi, so'nishi) videokarta hisoblaydi ---- */
// Bulut rasmi shu yerda hisoblab chiqariladi (4 xil, r - quyuqligi, g va b - do'ngligi). Faqat drift qiladigan mashina paydo bo'lganda, har kadrda bittadan
function bulut(S){const D=new Uint8Array(S*S*16),L=new Float32Array(4096),R=(x,y)=>L[(y&63)*64+(x&63)],H=new Float32Array((S+2)*(S+2)),Q=H.slice();let z=7,n=0;for(let i=0;i<4096;i++){z=Math.imul(z,1664525)+1013904223|0;L[i]=(z>>>8)/16777216}
  const sh=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=R(i,j),b=R(i,j+1);return(a+(R(i+1,j)-a)*f)*(1-g)+(b+(R(i+1,j+1)-b)*f)*g};
  const t=new T.DataTexture(D,S*2,S*2);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;
  return{t,get tay(){return n>3},qadam(){if(n>3)return;const W=S+2,ox=n*17.3,oy=n*9.1;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=(i-.5)/S*2-1,y=(j-.5)/S*2-1,l=Math.hypot(x,y);let q=0,k=.5,f=1.9,e=0;for(let o=0;o<4;o++){if(o==2)e=q;const h=2*sh(x*f+ox+o*5.7,y*f+oy+o*3.1)-1;q+=k*Math.sqrt(h*h+.012);k*=.44;f*=2.07}Q[j*W+i]=e*1.4;H[j*W+i]=1-l*l*1.02+(q-.31)*1.5*(1-l*.35)}
    const X=n&1,Y=n>>1;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const c=(j+1)*W+i+1,x=(i+.5)/S*2-1,y=(j+.5)/S*2-1,l=Math.hypot(x,y),gx=(Q[c-1]-Q[c+1])*S*.09+x*.7,gy=(Q[c-W]-Q[c+W])*S*.09+y*.7,m=1/Math.sqrt(gx*gx+gy*gy+.55),p=((Y*S+j)*S*2+X*S+i)*4;D[p]=255*sm(.02,.95,H[c])*(1-sm(.66,.97,l));D[p+1]=127.5+127*gx*m;D[p+2]=127.5+127*gy*m;D[p+3]=255}
    if(++n>3)t.needsUpdate=true}}}
export function makeTutun(scene,{low,touch}){const N=low?44:touch?130:260,UM=low?2:touch?2.7:3.8,g=new T.InstancedBufferGeometry(),A=n=>new T.InstancedBufferAttribute(new Float32Array(N*n),n).setUsage(T.DynamicDrawUsage),p=A(3),v=A(4),k=A(4),B=bulut(low?64:128);
  g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.21,-.5,0,.21,-.5,0,.5,-.21,0,.5,.21,0,.21,.5,0,-.21,.5,0,-.5,.21,0,-.5,-.21,0]),3));g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);/* sakkizburchak: bo'sh burchaklari chizilmaydi */g.setAttribute('o',p);g.setAttribute('v',v);g.setAttribute('k',k);v.array.fill(-99);g.instanceCount=0;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,night:U.night,tx:{value:B.t},oz:{value:new T.Vector4(0,0,0,0)}},vertexShader:HW+`attribute vec3 o;attribute vec4 v,k;uniform float time;uniform vec4 oz;varying vec2 q2,r2,c2;varying float a,y,e,c;void main(){float t=time-v.w,u=t/k.w;q2=r2=c2=vec2(0.);a=y=e=c=0.;if(u<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
    float s=(1.-exp(-t*1.5))/1.5,D=k.x*(.34+.66*(1.-exp(-t*1.9)))*(1.+.22*u),n=fract(k.z*7.31);vec3 w=o+vec3(v.x*s+sin(t*.9+k.z*40.)*.10*t,D*.27+v.y*t*(1.-.35*u),v.z*s+cos(t*.8+k.z*57.)*.10*t);vec4 q=hW(vec4(w,1.));float z=length(q.xyz);
    a=k.y*smoothstep(0.,.07,u)*pow(1.-u,1.15)*smoothstep(1.9,5.6,-q.z)*(1.-smoothstep(120.,175.,z));if(a<.016){gl_Position=vec4(2.,2.,2.,1.);return;}
    float h=k.z*6.283+(n-.5)*.9*t;r2=vec2(cos(h),sin(h));vec2 d=vec2(position.x*r2.x-position.y*r2.y,position.x*r2.y+position.y*r2.x)*D;y=w.y-o.y+dot(d,viewMatrix[1].xy);q.xy+=d;
    /* o'z mashinamiz tutun ichida ko'rinib tursin: kamera bilan mashina orasidagi bulut mashina atrofida siyraklashadi */if(oz.w>0.){vec4 m=hW(vec4(oz.xyz,1.));c=oz.w*(1.-smoothstep(-m.z-.6,-m.z+1.6,-q.z));c2=(q.xy/-q.z+m.xy/m.z)*-m.z;}
    /* yassi bulutni mashina va yer keskin kesib qo'ymasin: kameraga biroz yaqinroq olinadi */q.xyz*=1.-min(.5,.16*D/z);gl_Position=projectionMatrix*q;
    e=u*.34+(.84-k.y)*.38;/* yengil tutunning cheti yumshoqroq */q2=(position.xy*.98+.5+vec2(mod(floor(k.z*4.),2.),step(2.,k.z*4.)))*.5;}`,
    fragmentShader:`uniform float night;uniform sampler2D tx;varying vec2 q2,r2,c2;varying float a,y,e,c;void main(){vec4 x=texture2D(tx,q2);float b=a*(1.-c*(1.-smoothstep(.8,2.7,length(c2*vec2(.72,1.)))))*smoothstep(e,1.06-e*.3,x.r)*smoothstep(-.10,.62,y);if(b<.004)discard;vec2 n=x.gb*2.-1.;
    float l=clamp(.40+.42*(n.x*r2.y+n.y*r2.x)+.08*y+.16*r2.x*r2.y,0.,1.);gl_FragColor=vec4(mix(mix(vec3(.43,.43,.45),vec3(.90,.895,.885),l),mix(vec3(.17,.17,.19),vec3(.44,.42,.40),l),night),b);}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=13;/* joy nomlari (12) tutun ortida qolsin */o.visible=false;o.userData.keep=g.userData.keep=1;scene.add(o);let n=0,bor=0,tu=-1,yz=0;
  // kuch: 0..1. 1 - drift (baland va quyuq), 0.3 atrofida - tezlikdagi manyovr (pastroq va siyrakroq). kat - kam bulut chiqarilganda o'rnini to'ldiradigan kattaligi
  return{o,N,UM,tay(){B.qadam()},qosh(x,y,z,vx,vz,kuch,kat=1){const i=n=(n+1)%N,R=()=>Math.random()-.5,t=U.time.value,L=UM*(.42+.58*kuch)*(.82+Math.random()*.36),y1=.7+.9*kuch;p.setXYZ(i,x+R()*.25,y,z+R()*.25);v.setXYZW(i,vx+R()*2*y1,(.22+.62*kuch)*(.6+Math.random()*.8),vz+R()*2*y1,t);k.setXYZW(i,(1.25+3.5*kuch)*(.78+Math.random()*.44)*kat,.20+.64*kuch,Math.random(),L);bor=Math.max(bor,i+1);tu=Math.max(tu,t+L);yz=1},
    oz:m.uniforms.oz.value,tick(){o.visible=B.tay&&U.time.value<tu;if(!o.visible)return;g.instanceCount=bor;if(yz){yz=0;p.needsUpdate=v.needsUpdate=k.needsUpdate=true}}}}

/* ---- Harakat ---- */
// o: {h,vx,vz,vf} - shu kadr boshidagi holat; a - gaz va tormoz bergan tezlanish. Drift bo'lmasa hech narsani o'zgartirmaydi
export function driftHarakat(P,t,dt,{h,vx,vz,vf,a:tz,g,b,l,hb,off,lock}){const c=K[t],V0=Math.hypot(vx,vz);let ws=0;
  if(!lock&&!off&&vf>-.5&&g>.7){if(hb&&V0<3.5)ws=1;else if(P.gear==1&&V0<7.5&&(P.wt||0)<1.3)ws=(1-V0/7.5)*c.ws}P.wt=g>.7?(P.wt||0)+dt:0;P.ws=(P.ws||0)+(ws-(P.ws||0))*(1-Math.exp(-dt*(ws>(P.ws||0)?12:5)));if(P.ws>.12&&!P.da)P.sk=Math.max(P.sk||0,P.ws*.5);
  // tezlikda keskin burilganda g'ildirak qiynaladi: yon kuch shinaning chegarasiga yaqinlashganda yengil tutun
  {const q=off||lock||V0<8.5?0:Math.max(sm(.60,.92,Math.abs(P.yw||0)*V0/6.9)*sm(8.5,15,V0),hb?.8:0);P.mn=(P.mn||0)+(q-(P.mn||0))*(1-Math.exp(-dt*(q>(P.mn||0)?7:5)))}
  const uz=()=>{P.da=0;P.db=0;P.dw=0;P.dn=0;P.hq=0};
  if(lock||vf<.5||V0<3.6||Math.abs(P.wz||0)>.3){uz();return}
  const f0=Math.atan2(vz,vx);let q=bur(h-f0);
  if(!P.da){P.dn=g>.6&&Math.abs(l)>.6&&V0>c.tez&&!off&&!b?(P.dn||0)+dt:0;if(hb&&Math.abs(l)>.15&&V0>5.5)P.dq=1;else if(P.dn>.5)P.dq=0;else{P.db=0;return}P.da=1;P.dw=clamp(bur(P.h-h)/Math.max(dt,.004)*.5,-.8,.8)}
  if(Math.abs(q)>1.35){uz();return}
  // telefonda bitta barmoq tugmadan gazga o'tib ulgursin: yarim soniyadan ko'proq kutiladi
  if(hb){P.dq=1;P.hq=.7}else if((P.hq=(P.hq||0)-dt)<0&&P.dq&&(g<.3&&Math.abs(q)<.3||Math.abs(l)<.1&&Math.abs(q)<.2))P.dq=0;
  const mx=(P.dq?c.qol:c.gaz)*(1-.4*sm(22,44,V0)),n=clamp(l,-1,1)*mx*(g>.3||hb||P.hq>0?1:.4)*(b?.6:1),w0=P.dq?4.6:3.6,z=Math.abs(l)<.1?.72:.92;P.dw+=((n-q)*w0*w0-2*z*w0*P.dw)*dt;P.dw=clamp(P.dw,-3.2,3.2);
  const a=Math.min(Math.abs(q),1);let V=Math.max(0,V0+((tz-(hb?2.4:0))*dt*Math.cos(q))-4.5*Math.sin(a)*dt);const fd=(.58*clamp(l,-1,1)+.42*clamp(q/mx,-1,1))*c.kuch*(P.dq?1.25:1)*(off?.7:1)/Math.max(V,5.5),f=f0+fd*dt;q+=P.dw*dt;
  P.h=f+q;P.vx=Math.cos(f)*V;P.vz=Math.sin(f)*V;P.v=V*Math.cos(q);P.db=q;P.yw=fd+P.dw;P.slip=V*Math.abs(Math.sin(q));P.sk=Math.max(P.sk||0,off?0:clamp(a*1.7,0,1));
  // oldingi g'ildiraklar yurish tomoniga qarab turadi
  P.sv=0;P.st+=(clamp(-q+l*.22,-.58,.58)-P.st)*(1-Math.exp(-dt*16));
  if(a<.07&&Math.abs(P.dw)<.5&&(Math.abs(l)<.15||g<.3&&!hb&&!(P.hq>0)))uz()}

/* ---- Hammasi: o'z mashinamiz va yaqindagilar ---- */
export function makeSport({scene,snd,P,F,net,GAR,near,cam,low,touch}){const TU=makeTutun(scene,{low,touch}),M=new Motor(snd);snd.mot=M;M.tutun=TU;let sh0=0,JM=0,jm=0,d0=.016,d1=.016,sf=1;const E=low?8:touch?14:24;
  // o'z mashinamiz tutunining kuchi
  const kuchi=()=>{let k=0;if(P.ws>.18)k=P.ws*(P.hb?1:.5);if(P.da&&Math.abs(P.db)>.10)k=Math.max(k,.55+.45*clamp(Math.abs(P.db)/.55,0,1));if(P.mn>.15)k=Math.max(k,.16+.30*P.mn);return Math.min(1,k)};
  // bir nechta mashina tutasa, bulutlar soni o'rtada bo'linadi (jm - o'tgan kadrdagi jami), soni kamaygani kattaligi bilan to'ldiriladi
  const orqa=(c,x,y,z,h,vx,vz,k,o,dt,ish,d)=>{const w=(.5+.5*k)*(d>45?.55:1);const V=Math.hypot(vx,vz)/.28,tz=1+Math.min(1.5,V/13);JM+=w*tz*(.42+.58*k);const q=Math.min(1,sf*(o==P?1.5:1)*Math.min(1,TU.N*.8/(E*TU.UM*Math.max(jm,.01))));o.tu=Math.min(4,(o.tu||0)+E*w*tz*q*dt);const u0=o.tu;while(o.tu>1){o.tu--;const or=V>1?o.tu/Math.max(u0,1)*dt/.28:0;/* kadr ichida bosib o'tilgan yo'lga yoyiladi */const s=(o.tp=!o.tp)?c.yon:-c.yon,C=Math.cos(h),n=Math.sin(h);TU.qosh(x-C*c.orq-n*s-vx*or,y,z-n*c.orq+C*s-vz*or,vx-C*ish-n*s*.9,vz-n*ish+C*s*.9,k,1+.35*(1-q*(d>45?.6:1)))}};
  // boshqa o'yinchining motori: aylanishi tezligidan, gazi tezlanishidan taxmin qilinadi
  const uz=(p,dt)=>{const o=p.sp??={v:p.v||0,a:0,g:1,r:900,gz:0,x:p.x,z:p.z,vx:0,vz:0},k=1-Math.exp(-dt*7),d=Math.max(dt,.004);o.vx+=((p.x-o.x)/d-o.vx)*k;o.vz+=((p.z-o.z)/d-o.vz)*k;o.x=p.x;o.z=p.z;const v=Math.hypot(o.vx,o.vz);if(v>95){o.vx=o.vz=0;return o}o.a+=((v-o.v)/d-o.a)*(1-Math.exp(-dt*4));o.v=v;if(o.a>.7)o.gz=1;else if(o.a<-.25||v<1)o.gz=0;const G=[0,13.5,7.4,5,3.7,3],q=i=>v*31.8*G[i];o.sh=0;if(o.g<5&&q(o.g)>2700+2000*o.gz){o.g++;o.sh=1}else if(o.g>1&&q(o.g)<1350+950*o.gz)o.g--;o.r+=(clamp(q(o.g),850,6200)-o.r)*Math.min(1,dt*8);o.b=v>5&&(p.v||0)>0?bur(p.h-Math.atan2(o.vz,o.vx)):0;return o};
  return{TU,M,tick(dt,play,pr){const men=GAR(),sp=SPORT(men),mt=OVOZ(men),ovoz=snd.a&&snd.a.state=='running';
      {const v=play&&mt&&snd.a?M.ovoz('men',men):null;if(!mt)M.yop('men');snd.mq=!!v;if(v){const d=F.on?Math.hypot(F.x-P.x,F.z-P.z):0,sh=P.sh>.2&&!(sh0>.2);sh0=P.sh;M.yur(v,dt,{rpm:P.rpm,gaz:F.on?0:P.thr||0,sir:sp?Math.max(P.ws||0,P.da?.45:0):0,bal:Math.max(0,1-d/32)**2,sh:sh&&P.thr})}}
      jm=JM;JM=0;P.tk=0;if(sp)TU.tay();if(play&&sp&&!F.on){const k=kuchi();if(k&&near(P.x,P.z).d<.3){P.tk=.65+.35*k;orqa(K[men],P.x,P.y||0,P.z,P.h,P.vx*.28,P.vz*.28,k,P,dt,P.ws*1.6,0)}}
      // yaqindagi boshqa o'yinchilar: tutuni hammasiniki, ovozi faqat eng yaqiniki
      let bz=null,bd=62;if(net.on)for(const p of net.pl.values()){const b=p.b[p.b.length-1],t=b&&!b.foot&&!p.kl&&p.car?.visible?net.types[b.ty]:null;if(!OVOZ(t)||p.x===undefined){p.sp=null;continue}if(p.d>170)continue;const o=uz(p,dt),a=Math.abs(o.b||0);if(SPORT(t)){TU.tay();const r=Math.abs(b.st||0);let k=0;if(r>.62){p.tkb=1;k=clamp((r-.65)/.35,.05,1)}else if(!p.tkb&&a>.14&&a<1.35)k=.55+.45*clamp(a/.55,0,1);/* eski sahifa kuchini yubormaydi: yo'nalishidan taxmin */if(k)orqa(K[t],p.x,p.car.position.y,p.z,p.h,o.vx*.28,o.vz*.28,k,o,dt,o.v<2?k*1.6:0,p.d)}if(p.d<bd){bd=p.d;bz=p;bz.st_=t}}
      if(bz&&play&&!low&&snd.a&&!net.sokin?.()){if(this.bk!=bz.id){if(this.bk!==undefined)M.yop('u');this.bk=bz.id}const v=M.ovoz('u',bz.st_);if(v){const o=bz.sp,e=cam.matrixWorld.elements,x=bz.x-cam.position.x,z=bz.z-cam.position.z;M.yur(v,dt,{rpm:o.r,gaz:o.gz,bal:(1-bd/62)**2*.75,pan:clamp((x*e[0]+z*e[2])/Math.max(7,Math.hypot(x,z))*.8,-.8,.8),sh:o.sh})}}else if(this.bk!==undefined){M.yop('u');this.bk=undefined}
      // qurilma tutunda ulgurmay qolsa, bulutlar siyraklashadi
      if(dt<.2){if(!TU.o.visible)d0+=(dt-d0)*.02;d1+=(dt-d1)*.08;if(TU.o.visible&&d1>Math.max(.027,d0*1.22))sf=Math.max(.45,sf-dt*.5);else sf=Math.min(1,sf+dt*.12)}
      TU.oz.set(P.x,(P.y||0)+.7,P.z,play&&!F.on?.8:0);TU.tick()}}}
