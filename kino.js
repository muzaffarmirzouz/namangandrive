// Kinodek tasvir: ho'l yo'lning oynadek aksi, havodagi tuman, linzadagi tomchilar, g'ildirak ostidan sachragan suv va yakuniy rang
import * as T from 'three';
import {FullScreenQuad} from './lib/Pass.js';
import {HG,HW,HS} from './relyef.js';
import {U,SF,MOB,clamp} from './util.js';
import {Y3} from './yuqori.js';

const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
/* Ho'l sirtlar sahnani chizishda alfa kanaliga "1 - ho'llik" yozadi. Shu joylardagina ekrandagi tasvir bo'ylab nur yuritiladi:
   quruq havoda bu bosqich umuman ishlamaydi. */
const AKS=n=>`precision highp float;varying vec2 u;uniform sampler2D tC;uniform highp sampler2D tD;uniform vec2 tn,nf;uniform mat4 cm;uniform vec3 top,mid,hor;uniform float hc,time,yog;
${HG}
float vz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
float Z(vec2 q){return vz(textureLod(tD,q,0.).r);}
float h1(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){float w=1.-textureLod(tC,u,0.).a;if(w<.03){gl_FragColor=vec4(0.);return;}
 float z=Z(u);if(z>420.){gl_FragColor=vec4(0.);return;}
 vec3 p=vec3((u*2.-1.)*z*tn,-z);vec3 P=(cm*vec4(p,1.)).xyz;
 // yo'l nishabi: relyefdan
 vec2 g=vec2(hgt(P.xz+vec2(9.,0.))-hgt(P.xz-vec2(9.,0.)),hgt(P.xz+vec2(0.,9.))-hgt(P.xz-vec2(0.,9.)))/18.;
 // suv yuzasining mayin to'lqini, uzoqda so'nadi
 float k=1./(1.+z*.10),q=smoothstep(.55,.95,w);vec2 e=vec2(.09,0.),s=P.xz*1.7+vec2(time*.22,-time*.16);
 vec2 r=vec2(n1(s+e.xy)-n1(s-e.xy),n1(s+e.yx)-n1(s-e.yx))*.085*(.35+.65*yog)*k;
 s=P.xz*9.;r+=vec2(n1(s+e.xy)-n1(s-e.xy),n1(s+e.yx)-n1(s-e.yx))*.050*(1.-q*.85)*k;
 vec3 nw=normalize(vec3(-g.x+r.x,1.,-g.y+r.y)),v=normalize(P-cm[3].xyz),R=reflect(v,nw);R.y=max(R.y,.004);R=normalize(R);
 vec3 sky=mix(mix(hor,mid,smoothstep(0.,.22,R.y)),top,smoothstep(.16,.75,R.y));
 vec3 d=transpose(mat3(cm))*R;float L=min(260.,z*3.+60.);if(d.z>0.)L=min(L,(z-nf.x*1.2)/d.z);
 vec3 E=p+d*L;vec2 a=u,b=(E.xy/(-E.z*tn))*.5+.5;float ia=1./z,ib=1./-E.z;
 // ekran chetidan chiqqan qismi hisoblanmaydi
 vec2 D=b-a;float t1=1.;if(D.x>0.)t1=min(t1,(1.-a.x)/D.x);if(D.x<0.)t1=min(t1,-a.x/D.x);if(D.y>0.)t1=min(t1,(1.-a.y)/D.y);if(D.y<0.)t1=min(t1,-a.y/D.y);
 float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),st=t1/${n}.,t=st*(.25+j*.75),t0=0.,hit=0.;vec2 H=a;
 for(int i=0;i<${n};i++){H=a+D*t;float zr=1./mix(ia,ib,t),zs=Z(H),dz=zr-zs;
  if(dz>.02+zr*.002&&zs<900.){float zp=1./mix(ia,ib,t0);if(dz<max(1.2,abs(zr-zp)*1.6+zr*.04)){hit=1.;break;}}
  t0=t;t+=st;if(t>t1)break;}
 vec3 c=sky;
 if(hit>.5){for(int i=0;i<4;i++){float m=(t0+t)*.5;vec2 h=a+D*m;if(1./mix(ia,ib,m)-Z(h)>.02)t=m;else t0=m;}H=a+D*t;vec2 f=smoothstep(vec2(0.),vec2(.06,.05),H)*(1.-smoothstep(vec2(.94,.93),vec2(1.),H));c=mix(sky,min(textureLod(tC,H,0.).rgb,vec3(9.)),f.x*f.y);}
 else{H=a+D*min(t1,1.);if(Z(clamp(H,.002,.998))>900.&&H.y<.97)c=mix(sky,min(textureLod(tC,H,0.).rgb,vec3(9.)),.85);}
 if(any(isnan(c))||any(isinf(c)))c=sky;gl_FragColor=vec4(c,1.);}`;
// ho'l asfaltda aks tik yo'nalishda cho'ziladi, ko'lmakda esa tiniq qoladi
const YOY=(dx)=>`precision highp float;varying vec2 u;uniform sampler2D t,tC;uniform vec2 px;void main(){float w=1.-textureLod(tC,u,0.).a;if(w<.02){gl_FragColor=vec4(0.);return;}
 float r=mix(${dx?'1.5,.65':'4.2,1.0'},smoothstep(.55,.95,w));vec4 s=vec4(0.);float n=0.;for(int i=${MOB?-2:-3};i<=${MOB?2:3};i++){float f=float(i),k=exp(-f*f*${MOB?'.34':'.20'});s+=textureLod(t,u+vec2(${dx?'f,0.':'0.,f'})*px*r,0.)*k;n+=k;}gl_FragColor=s/n;}`;

export function makeKino({ren,cam,comp,W,scene,low}){
  const K={bor:SF>0&&!low,daraja:0,hol:0,yog:0},b=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}),sk=W.sky.material.uniforms;
  // yakuniy bosqichlarga beriladigan qiymatlar
  const A=K.A={tR:{value:null},tD2:{value:null},srK:{value:0},atm:{value:0},cm:{value:new T.Matrix4},tn2:{value:new T.Vector2(1,1)},nf2:{value:new T.Vector2(.25,3200)},mC:{value:new T.Color},mS:{value:new T.Color},sW:{value:new T.Vector3(0,1,0)},mD:{value:0}};
  let r1=null,r2=null,W0=4,H0=4;const u={tC:{value:null},tD:A.tD2,tn:A.tn2,nf:A.nf2,cm:A.cm,top:sk.top,mid:sk.mid,hor:sk.hor,hc:HS.hc,time:U.time,yog:{value:0},hT:HS.tx,hOn:{value:1}};
  const Q=(f,un)=>new FullScreenQuad(new T.ShaderMaterial({uniforms:un,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,blending:T.NoBlending}));
  const px={value:new T.Vector2},q=[AKS(MOB?16:Y3?56:30),AKS(10)].map(f=>K.bor?Q(f,u):null),qy=K.bor?Q(YOY(0),{t:{value:null},tC:u.tC,px}):null,qx=K.bor?Q(YOY(1),{t:{value:null},tC:u.tC,px}):null;
  const olcham=()=>{const k=K.daraja?.30:MOB?.42:Y3?.7:.5,w=Math.max(1,Math.round(W0*k)),h=Math.max(1,Math.round(H0*k));if(r1){r1.setSize(w,h);r2.setSize(w,h)}px.value.set(1/w,1/h)};
  K.setSize=(w,h)=>{W0=w;H0=h;olcham()};
  // sekin qurilmada: avval aks soddalashadi, keyin o'chadi (yomg'ir yog'ayotgandagina sinaladi)
  K.kam=()=>{if(!K.bor||K.daraja>1||K.hol<.05)return 0;K.daraja++;if(K.daraja>1)K.tozala();else olcham();return 1};
  K.tozala=()=>{r1?.dispose();r2?.dispose();r1=r2=null;A.tR.value=null;A.srK.value=0;U.sr.value=0};
  K.kerak=()=>K.bor&&K.daraja<2&&K.hol>.02;
  // sahna chizilgandan keyin, rang bosqichidan oldin
  K.aks=(rt,ichkari)=>{const on=!ichkari&&K.kerak();A.atm.value=ichkari||!K.bor?0:1;if(K.bor){const t=Math.tan(cam.fov*Math.PI/360);A.tn2.value.set(t*cam.aspect,t);A.nf2.value.set(cam.near,cam.far);A.cm.value.copy(HS.cm);A.tD2.value=rt.depthTexture}
    if(!on){A.srK.value=0;if(r1&&K.hol<=0)K.tozala();return}if(!r1){r1=b();r2=b();for(const r of[r1,r2])r.texture.generateMipmaps=false;olcham()}
    u.tC.value=rt.texture;u.yog.value=K.yog;const e=q[K.daraja?1:0];ren.setRenderTarget(r1);e.render(ren);qy.material.uniforms.t.value=r1.texture;ren.setRenderTarget(r2);qy.render(ren);qx.material.uniforms.t.value=r2.texture;ren.setRenderTarget(r1);qx.render(ren);A.tR.value=r1.texture;A.srK.value=1};
  // tuman va quyosh atrofidagi yorug' havo
  K.osmon=(k,tm,sunV,bulut)=>{const c=A.mC.value.copy(scene.fog.color);if(k=='tun')c.lerp(new T.Color(tm.hor),.35).multiplyScalar(.85);A.mS.value.set(tm.sunC).multiplyScalar((k=='kech'?.95:k=='kun'?.42:.05)*(1-bulut*.9));A.sW.value.copy(sunV);K.mk=k=='kun'?.0007:k=='kech'?.0019:.0016;K.mt=k=='kun'?2.6:k=='kech'?.7:1.7;K.bulut=bulut};
  K.tick=(hol,r)=>{K.hol=hol;K.yog=r;U.sr.value=K.kerak()?1:0;A.mD.value=(K.mk||.001)*(1+r*(K.mt||1)+(K.bulut||0)*.5)};
  return K}
// tozalash bosqichiga qo'shiladi: aks va tuman
export const KINOH=`uniform sampler2D tR;uniform highp sampler2D tD2;uniform float srK,atm,mD;uniform mat4 cm;uniform vec2 tn2,nf2;uniform vec3 mC,mS,sW;
vec3 kino(vec3 c,vec2 u,float al){if(atm<=0.)return c;float z=nf2.x*nf2.y/(nf2.y-textureLod(tD2,u,0.).r*(nf2.y-nf2.x));vec3 v=vec3((u*2.-1.)*tn2,-1.);float l=length(v);v=mat3(cm)*(v/l);float d=z*l;
 if(srK>0.){float w=clamp(1.-al,0.,1.);if(w>.02&&z<420.){vec4 r=textureLod(tR,u,0.);if(r.a>.01){float F=.07+.88*pow(clamp(1.+v.y,0.,1.),3.3);F*=smoothstep(.0,.85,w)*(1.-smoothstep(260.,420.,z));c=c*(1.-F*.92)+r.rgb/r.a*F;}}}
 // yer bag'irlagan tuman: balandlik bo'yicha siyraklashadi
 float H=16.,y=v.y*min(d,700.)/H,f=mD*min(d,700.)*(abs(y)>.001?(1.-exp(-y))/y:1.),a=1.-exp(-max(f,0.));float s=max(dot(v,sW),0.);
 return mix(c,mC+mS*(pow(s,7.)*.55+pow(s,60.)*.6),a*.9)+mS*pow(s,9.)*.045*a;}`;

/* ---- G'ildirak ostidan ko'tarilgan suv changi: hammasi bitta chizishda ---- */
export function makeSuv(scene){const N=MOB?90:220,g=new T.BufferGeometry(),p=new Float32Array(N*3),k=new Float32Array(N*4),V=new Float32Array(N*4);let n=0,jon=0;g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('k',new T.BufferAttribute(k,4).setUsage(T.DynamicDrawUsage));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{night:U.night,pr:{value:1}},vertexShader:HW+'attribute vec4 k;uniform float pr;varying float a,q;void main(){vec4 v=hW(vec4(position,1.));gl_Position=projectionMatrix*v;a=k.x*smoothstep(1.2,4.,-v.z);q=k.z;gl_PointSize=a<.004?0.:clamp(pr*k.y/-v.z,1.,220.);}',
    fragmentShader:'uniform float night;varying float a,q;void main(){vec2 u=gl_PointCoord-.5;float l=length(u);float b=a*smoothstep(.5,.08,l);if(b<.004)discard;gl_FragColor=vec4(mix(vec3(.62,.68,.74),mix(vec3(.20,.21,.24),vec3(.42,.12,.09),q),night),b);}'});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=7;o.visible=false;o.userData.keep=g.userData.keep=1;scene.add(o);
  return{o,m,chiqar(x,y,z,vx,vz,s,qz){const i=n=(n+1)%N,R=()=>Math.random()-.5;p[i*3]=x+R()*.3;p[i*3+1]=y+.08;p[i*3+2]=z+R()*.3;V[i*4]=vx*.42+R()*1.6;V[i*4+1]=.7+Math.random()*1.5*s;V[i*4+2]=vz*.42+R()*1.6;V[i*4+3]=.11*s;k[i*4]=.11*s;k[i*4+1]=300+Math.random()*320;k[i*4+2]=qz?Math.random()*.8:0;jon=1.4},
    tick(dt,pr){if((jon-=dt)<0){o.visible=false;return}o.visible=true;m.uniforms.pr.value=pr;for(let i=0;i<N;i++){if(k[i*4]<=0)continue;const e=Math.exp(-dt*1.8);p[i*3]+=V[i*4]*dt;p[i*3+1]=Math.max(.05,p[i*3+1]+V[i*4+1]*dt);p[i*3+2]+=V[i*4+2]*dt;V[i*4]*=e;V[i*4+1]=V[i*4+1]*e-1.1*dt;V[i*4+2]*=e;k[i*4]=Math.max(0,k[i*4]-V[i*4+3]*dt*1.15);k[i*4+1]+=620*dt}g.attributes.position.needsUpdate=g.attributes.k.needsUpdate=true}}}

/* ---- Yakuniy rang: soyalar salqin, yorug'lik iliq; yomg'irda linzaga tomchi tushadi ---- */
export const RANGH=`uniform vec4 kn;uniform vec3 kS,kH;float hk(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
// linzadagi tomchi: siljish (xy) va qalinlik
vec3 tomchi(vec2 u,float ar,float s,float t){vec2 g=vec2(u.x*ar,u.y)*s,i=floor(g);float a=hk(i),n=floor(t*.16+a*7.),f=fract(t*.16+a*7.);if(hk(i+n*3.7)>kn.y*(.05+.20*smoothstep(.25,.62,length((i+.5)/s/vec2(ar,1.)-.5))))return vec3(0.);vec2 c=.5+(vec2(hk(i+n+1.3),hk(i+n+8.1))-.5)*.55;c.y-=f*f*.16;vec2 d=fract(g)-c;d.y*=.86;float R=.05+.09*hk(i+n+4.4),l=length(d)/R,m=(1.-smoothstep(.35,1.,l))*smoothstep(0.,.05,f)*(1.-smoothstep(.55,1.,f));return vec3(-d/s*vec2(1./ar,1.)*m*.8,m*(1.-l*.25));}
vec3 rang(vec3 c,vec2 u){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,kn.z);c=mix(c,c*c*(3.-2.*c),.24);c+=kS*(1.-smoothstep(0.,.55,l))*(.25+l)+kH*smoothstep(.35,1.,l);
 float g=hk(gl_FragCoord.xy+fract(kn.x*7.13)*vec2(311.,173.))-.5;c+=g*kn.w*(1.-.6*l);return clamp(c,0.,1.);}`;
export function rangQiymat(o,k,r,time){o.kn.value.set(time%97,r,(k=='kun'?1.08:1.10)-r*.10,MOB?.012:.020);const S=k=='kun'?[-.010,.004,.022]:k=='kech'?[-.006,.002,.026]:[-.008,.006,.020],H=k=='kun'?[.022,.010,-.016]:k=='kech'?[.030,.012,-.018]:[.026,.012,-.014],q=clamp(r,0,1);o.kS.value.set(S[0]-q*.006,S[1]+q*.003,S[2]+q*.008);o.kH.value.set(...H).multiplyScalar(1-q*.55)}
