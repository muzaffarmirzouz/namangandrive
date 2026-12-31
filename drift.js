// Porshcha va Bemve: drift va g'ildirak tutuni; haqiqiy yozuvli motorlar (motor.js; Boy Aka ham) ham shu yerdan boshqariladi.
// Boshqarish: burilib turib qo'l tormozi (probel yoki ekrandagi tugma) - katta burchak, gaz bilan ushlab turiladi; gazni bosib uzoq burilsa - kichik burchak.
// Teskari burish yoki gazni qo'yish mashinani tekislaydi. Boshqa o'yinchilarniki server orqali keladigan holatdan (yo'nalish va yurish yo'li farqidan) hisoblanadi.
import * as T from 'three';
import {HW} from './relyef.js';
import {U,clamp,sm} from './util.js';
import {Motor,OVOZ} from './motor.js';
const bur=d=>Math.atan2(Math.sin(d),Math.cos(d));
// qol - qo'l tormozi bilan eng katta burchak, gaz - faqat gaz bilan, kuch - burilish kuchi, tez - gaz bilan sirpanish boshlanadigan tezlik, ws - joyidan qo'zg'alganda tutun
const K={porsh:{qol:.80,gaz:.33,kuch:7.6,tez:9.5,ws:1,tut:1},x6:{qol:.64,gaz:.24,kuch:7,tez:11,ws:.6,tut:.72}};
export const SPORT=t=>!!K[t];// drift qiladigan mashina

/* ---- Tutun: zarracha tug'ilganda bir marta yoziladi, qolganini videokarta hisoblaydi ---- */
export function makeTutun(scene,{low,touch}){const N=low?46:touch?100:230,UM=low?1.05:touch?1.5:2.3,g=new T.BufferGeometry(),A=(n)=>{const a=new T.BufferAttribute(new Float32Array(N*n),n).setUsage(T.DynamicDrawUsage);return a},p=A(3),v=A(4),k=A(4);g.setAttribute('position',p);g.setAttribute('v',v);g.setAttribute('k',k);v.array.fill(-99);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,night:U.night,pr:{value:1}},vertexShader:HW+`attribute vec4 v,k;uniform float time,pr;varying float a,s;void main(){float t=time-v.w,u=t/k.w;if(u<0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;a=0.;s=0.;return;}
    float e=(1.-exp(-t*1.7))/1.7;vec3 w=position+vec3(v.x*e,v.y*t*(1.-.25*u),v.z*e);w.x+=sin(t*1.3+k.z*6.3)*.18*t;w.z+=cos(t*1.1+k.z*9.)*.18*t;vec4 q=hW(vec4(w,1.));float D=k.x*(.55+2.9*sqrt(u));gl_Position=projectionMatrix*q;s=k.z;/* zarracha yassi: pastki yarmini yer kesib qo'ymasin, chuqurligi radiusicha yaqinroq olinadi */vec4 z=projectionMatrix*vec4(q.xyz*(1.-min(.6,D/1500./length(q.xyz))),1.);gl_Position.z=z.z/z.w*gl_Position.w;
    a=k.y*smoothstep(0.,.09,u)*pow(1.-u,1.5)*smoothstep(.9,4.2,-q.z)*(1.-smoothstep(70.,130.,-q.z));gl_PointSize=a<.004?0.:clamp(pr*D/-q.z,1.,${low?'120.':touch?'230.':'460.'});}`,
    fragmentShader:`uniform float night;varying float a,s;${low?'':'float h2(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}'}
    void main(){vec2 u=gl_PointCoord-.5;float l=length(u),b=a*smoothstep(.5,.06,l);if(b<.004)discard;${low?'':'float c=cos(s*6.3),d=sin(s*6.3);vec2 r=vec2(u.x*c-u.y*d,u.x*d+u.y*c);b*=.30+1.05*n2(r*5.+s*40.)*(.55+.9*n2(r*11.+s*17.));'}float o=.90-.16*u.y-.10*s;gl_FragColor=vec4(mix(vec3(.86,.87,.89),vec3(.54,.52,.52),night)*o,min(b,.9));}`});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=8;o.visible=false;o.userData.keep=g.userData.keep=1;scene.add(o);let n=0,tu=-1,yz=0;
  return{o,N,qosh(x,y,z,vx,vz,kuch){const i=n=(n+1)%N,R=()=>Math.random()-.5,t=U.time.value,L=UM*(.75+Math.random()*.5);p.setXYZ(i,x+R()*.25,y+.12,z+R()*.25);v.setXYZW(i,vx+R()*.9,.45+Math.random()*.55,vz+R()*.9,t);k.setXYZW(i,620+Math.random()*420,(low?.46:.52)*(.45+.55*kuch),Math.random(),L);tu=Math.max(tu,t+L);yz=1},
    tick(pr){o.visible=U.time.value<tu;if(!o.visible)return;m.uniforms.pr.value=pr;if(yz){yz=0;p.needsUpdate=v.needsUpdate=k.needsUpdate=true}}}}

/* ---- Harakat ---- */
// o: {h,vx,vz,vf} - shu kadr boshidagi holat; a - gaz va tormoz bergan tezlanish. Drift bo'lmasa hech narsani o'zgartirmaydi
export function driftHarakat(P,t,dt,{h,vx,vz,vf,a:tz,g,b,l,hb,off,lock}){const c=K[t],V0=Math.hypot(vx,vz);let ws=0;
  if(!lock&&!off&&vf>-.5&&g>.7){if(hb&&V0<3.5)ws=1;else if(P.gear==1&&V0<7.5&&(P.wt||0)<1.3)ws=(1-V0/7.5)*c.ws}P.wt=g>.7?(P.wt||0)+dt:0;P.ws=(P.ws||0)+(ws-(P.ws||0))*(1-Math.exp(-dt*(ws>(P.ws||0)?12:5)));if(P.ws>.12&&!P.da)P.sk=Math.max(P.sk||0,P.ws*.5);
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
export function makeSport({scene,snd,P,F,net,GAR,near,cam,low,touch}){const TU=makeTutun(scene,{low,touch}),M=new Motor(snd);snd.mot=M;M.tutun=TU;let sh0=0;const E=low?13:touch?25:52;
  const orqa=(tut,x,y,z,h,vx,vz,k,o,dt,ish)=>{o.tu=(o.tu||0)+E*tut*(.35+.65*k)*dt;while(o.tu>1){o.tu--;const s=(o.tp=!o.tp)?.72:-.72,c=Math.cos(h),n=Math.sin(h);TU.qosh(x-c*1.3-n*s,y,z-n*1.3+c*s,vx-c*ish,vz-n*ish,k)}};
  // boshqa o'yinchining motori: aylanishi tezligidan, gazi tezlanishidan taxmin qilinadi
  const uz=(p,dt)=>{const o=p.sp??={v:p.v||0,a:0,g:1,r:900,gz:0,x:p.x,z:p.z,vx:0,vz:0},k=1-Math.exp(-dt*7),d=Math.max(dt,.004);o.vx+=((p.x-o.x)/d-o.vx)*k;o.vz+=((p.z-o.z)/d-o.vz)*k;o.x=p.x;o.z=p.z;const v=Math.hypot(o.vx,o.vz);if(v>95){o.vx=o.vz=0;return o}o.a+=((v-o.v)/d-o.a)*(1-Math.exp(-dt*4));o.v=v;if(o.a>.7)o.gz=1;else if(o.a<-.25||v<1)o.gz=0;const G=[0,13.5,7.4,5,3.7,3],q=i=>v*31.8*G[i];o.sh=0;if(o.g<5&&q(o.g)>2700+2000*o.gz){o.g++;o.sh=1}else if(o.g>1&&q(o.g)<1350+950*o.gz)o.g--;o.r+=(clamp(q(o.g),850,6200)-o.r)*Math.min(1,dt*8);o.b=v>5&&(p.v||0)>0?bur(p.h-Math.atan2(o.vz,o.vx)):0;return o};
  return{TU,M,tick(dt,play,pr){const men=GAR(),sp=SPORT(men),mt=OVOZ(men),ovoz=snd.a&&snd.a.state=='running';
      {const v=play&&mt&&snd.a?M.ovoz('men',men):null;if(!mt)M.yop('men');snd.mq=!!v;if(v){const d=F.on?Math.hypot(F.x-P.x,F.z-P.z):0,sh=P.sh>.2&&!(sh0>.2);sh0=P.sh;M.yur(v,dt,{rpm:P.rpm,gaz:F.on?0:P.thr||0,sir:sp?Math.max(P.ws||0,P.da?.45:0):0,bal:Math.max(0,1-d/32)**2,sh:sh&&P.thr})}}
      if(play&&sp&&!F.on){const k=Math.max(P.ws>.18?P.ws:0,P.da&&Math.abs(P.db)>.10?clamp((Math.abs(P.db)-.05)*2.1,.2,1):0);if(k&&near(P.x,P.z).d<.3)orqa(K[men].tut,P.x,P.y||0,P.z,P.h,P.vx*.16,P.vz*.16,k,P,dt,P.ws*2.4)}
      // yaqindagi boshqa o'yinchilar: tutuni hammasiniki, ovozi faqat eng yaqiniki
      let bz=null,bd=62;if(net.on)for(const p of net.pl.values()){const b=p.b[p.b.length-1],t=b&&!b.foot&&!p.kl&&p.car?.visible?net.types[b.ty]:null;if(!OVOZ(t)||p.x===undefined){p.sp=null;continue}if(p.d>95)continue;const o=uz(p,dt),a=Math.abs(o.b||0);if(SPORT(t)&&a>.14&&a<1.35)orqa(K[t].tut,p.x,p.car.position.y,p.z,p.h,o.vx*.16,o.vz*.16,clamp((a-.05)*2.1,.2,1),o,dt,0);if(p.d<bd){bd=p.d;bz=p;bz.st_=t}}
      if(bz&&play&&!low&&snd.a&&!net.sokin?.()){if(this.bk!=bz.id){if(this.bk!==undefined)M.yop('u');this.bk=bz.id}const v=M.ovoz('u',bz.st_);if(v){const o=bz.sp,e=cam.matrixWorld.elements,x=bz.x-cam.position.x,z=bz.z-cam.position.z;M.yur(v,dt,{rpm:o.r,gaz:o.gz,bal:(1-bd/62)**2*.75,pan:clamp((x*e[0]+z*e[2])/Math.max(7,Math.hypot(x,z))*.8,-.8,.8),sh:o.sh})}}else if(this.bk!==undefined){M.yop('u');this.bk=undefined}
      TU.tick(pr)}}}
