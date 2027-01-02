// Yorug'lik effektlari: burchak soyalari (ambient occlusion), quyosh nurlari va chiroqlarning havodagi nuri
import * as T from 'three';
import {Pass,FullScreenQuad} from './lib/Pass.js';
import {HW,HS} from './relyef.js';
import {yumshoq,U,SF,MOB} from './util.js';
import {Y3} from './yuqori.js';

const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const N=Y3?20:SF>1?12:8;
/* Chuqurlik rasmidan yarim o'lchamda hisoblanadi. x: soya, y: masofa, z: quyosh nuri */
export class AO extends Pass{
  constructor(cam){super();this.cam=cam;this.needsSwap=false;this.k=1;
    this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.rt.texture.generateMipmaps=false;
    this.r2=this.rt.clone();this.r2.texture.generateMipmaps=false;this.bu={t:{value:this.rt.texture}};
    this.q2=new FullScreenQuad(new T.ShaderMaterial({uniforms:this.bu,vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;uniform sampler2D t;void main(){ivec2 b=ivec2(gl_FragCoord.xy),m=textureSize(t,0)-1;float z=texelFetch(t,b,0).y,w=0.;vec2 s=vec2(0.);
 for(int j=${MOB?-1:-2};j<2;j++)for(int i=${MOB?-1:-2};i<2;i++){vec3 a=texelFetch(t,clamp(b+ivec2(i,j),ivec2(0),m),0).xyz;float k=max(0.,1.-abs(a.y-z)/(.08*z+.10))+.0005;k=min(k*2.,1.);s+=a.xz*k;w+=k;}s/=w;gl_FragColor=vec4(s.x,z,s.y,1.);}`}));
    this.sunV=new T.Vector3(0,1,0);this.sk=0;this.shC=new T.Vector3();this.p=new T.Vector3;
    this.u={tD:{value:null},tn:{value:new T.Vector2},nf:{value:new T.Vector2},sun:{value:new T.Vector3}};
    // yakuniy qo'shish uchun (tozalash bosqichi ichida ishlatiladi)
    this.o={tA:{value:this.r2.texture},tD:this.u.tD,nf:this.u.nf,aoK:{value:1},shC:{value:this.shC}};
    this.q=new FullScreenQuad(new T.ShaderMaterial({uniforms:this.u,vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;varying vec2 u;uniform highp sampler2D tD;uniform vec2 tn,nf;uniform vec3 sun;
float vz(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
float Z(vec2 q){return vz(textureLod(tD,q,0.).r);}
vec3 P(vec2 q,float z){return vec3((q*2.-1.)*z*tn,-z);}
vec2 px;vec2 S(vec2 q){return (floor(q/px)+.5)*px;}
void main(){px=1./vec2(textureSize(tD,0));vec2 u=S(u+px*.25);float z=Z(u),ao=1.;${MOB?'ivec2 g=ivec2(gl_FragCoord.xy)%3;float ph=float((g.x*4+g.y*3+(g.x*g.y)*0)%9)/9.;':'ivec2 g=ivec2(gl_FragCoord.xy)&3;int e=g.x^g.y;float ph=float(((e&1)<<3)|((g.y&1)<<2)|(e&2)|(g.y>>1))/16.;'}
 float fd=1.-smoothstep(45.,110.,z);
 if(fd>.0&&z>.4){vec3 p=P(u,z);vec2 dx=vec2(px.x*2.,0.),dy=vec2(0.,px.y*2.);
  float zr=Z(u+dx),zl=Z(u-dx),zt=Z(u+dy),zb=Z(u-dy);
  vec3 X=abs(zr-z)<abs(zl-z)?P(u+dx,zr)-p:p-P(u-dx,zl),Y=abs(zt-z)<abs(zb-z)?P(u+dy,zt)-p:p-P(u-dy,zb);
  vec3 n=normalize(cross(X,Y));float R=clamp(.17*z,.30,1.7),R2=R*R,s=0.,bs=.012+R*.03+z*tn.y*px.y*(9.+5./max(.12,abs(dot(n,normalize(p)))));vec2 k=min(R/(z*2.*tn),vec2(.10,.10*tn.x/tn.y));
  for(int i=0;i<${N};i++){float a=(float(i)+.35+ph*.6)/${N}.,t=float(i)*2.39996+ph*6.2832;vec2 q=S(u+vec2(cos(t),sin(t))*k*a*sqrt(a));if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;
   vec3 v=P(q,Z(q))-p;float vv=dot(v,v),f=max(R2-vv,0.);s+=f*f*f*max((dot(v,n)-bs)/(vv+.006*R2+.002),0.);}
  ao=max(.35,1.-s*2.6/(R2*R2*R*${N}.));ao=mix(1.,ao,fd);}
 float sh=0.;if(sun.z>0.){float d=length((u-sun.xy)*vec2(tn.x/tn.y,1.)),m=0.;if(d<1.5){for(int i=0;i<${SF>1?14:8};i++){vec2 q=mix(u,sun.xy,(float(i)+ph)/${SF>1?14:8}.*.92);m+=step(700.,Z(clamp(q,px*.5,1.-px*.5)));}sh=m/${SF>1?14:8}.;sh*=sh*exp(-d*2.6)*sun.z;}}
 gl_FragColor=vec4(ao,z,sh,1.);}`}))}
  setSize(w,h){for(const r of[this.rt,this.r2])r.setSize(Math.max(1,w>>1),Math.max(1,h>>1))}
  // qurilma ulgurmasa o'chiriladi
  stop(){this.u.tD.value=null;this.off=1;this.k=0;this.sk=0;this.o.aoK.value=0;this.shC.set(0,0,0);this.enabled=false}
  time(k,tm,v){if(this.off)return;this.sunV.copy(v).normalize();this.sk=k=='tun'?0:1;const c=new T.Color(tm.sunC),g=k=='kech'?.5:.17;this.shC.set(c.r*g,c.g*g,c.b*g)}
  render(ren,w,r){const c=this.cam,t=Math.tan(c.fov*Math.PI/360);this.u.tD.value=r.depthTexture;this.u.tn.value.set(t*c.aspect,t);this.u.nf.value.set(c.near,c.far);this.o.aoK.value=this.k;
    let s=0;if(this.sk){this.p.copy(this.sunV).transformDirection(c.matrixWorldInverse);const f=-this.p.z;if(f>.12){this.u.sun.value.set(this.p.x/f/t/c.aspect*.5+.5,this.p.y/f/t*.5+.5,0);s=Math.min(1,(f-.12)*2.2)}}this.u.sun.value.z=s;
    ren.setRenderTarget(this.rt);this.q.render(ren);ren.setRenderTarget(this.r2);this.q2.render(ren)}}
// tozalash bosqichiga qo'shiladigan qism: soyani tekislab ustiga tushirish
export const AOH=`uniform highp sampler2D tA,tD;uniform vec2 nf;uniform float aoK;uniform vec3 shC;
vec3 aoAdd(vec3 c){if(aoK<=0.&&shC.r+shC.g+shC.b<=0.)return c;float z=nf.x*nf.y/(nf.y-texelFetch(tD,ivec2(gl_FragCoord.xy),0).r*(nf.y-nf.x));vec2 g=gl_FragCoord.xy*.5-.5,f=fract(g);ivec2 b=ivec2(floor(g)),m=textureSize(tA,0)-1;vec2 s=vec2(0.);float w=0.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec3 a=texelFetch(tA,clamp(b+ivec2(i,j),ivec2(0),m),0).xyz;float k=(max(0.,1.-abs(a.y-z)/(.05*z+.06))+.001)*(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)+1e-6;s+=a.xz*k;w+=k;}s/=w;
 float l=max(c.r,max(c.g,c.b)),k=aoK*(1.-.85*smoothstep(1.1,3.,l));return c*mix(1.,s.x,k)+shC*s.y;}`;

/* ---- Chiroq nuri: yumshoq konus ---- */
const FS=(a)=>`varying vec3 n,e;varying float h,al;varying vec3 cl;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(cl,${a});}`;
// ko'cha chiroqlari: hammasi bitta chizishda
export function lampNur(L,col=.05){if(!SF||!L.length)return null;const g=new T.InstancedBufferGeometry(),c=new T.CylinderGeometry(.22,3.5,8.3,SF>1?20:12,4,true);g.index=c.index;for(const k of['position','normal','uv'])g.setAttribute(k,c.attributes[k]);
  g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>[l.x,8.68+(l.e||0),l.z])),3));g.setAttribute('kc',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>l.c)),3));g.instanceCount=L.length;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{hT:HS.tx,hOn:HS.on,lampOn:U.lampOn,hc:U.hc},
    vertexShader:HW+`attribute vec3 o,kc;uniform float lampOn,hc;varying vec3 n,e,cl;varying float h,al;void main(){vec3 w=o+position-vec3(0.,4.15,0.);h=1.-uv.y;n=normal;cl=kc*lampOn*${col.toFixed(3)};vec3 k=cameraPosition-vec3(0.,hc,0.);e=k-w;float d=distance(k,vec3(o.x,o.y-4.,o.z));al=smoothstep(3.,9.,d)*(1.-smoothstep(${SF>1?'90.,150.':'45.,80.'},d));gl_Position=al>0.?projectionMatrix*hW(vec4(w,1.)):vec4(2.,2.,2.,1.);}`,
    fragmentShader:FS('al*f*f*exp(-h*2.0)*(1.-smoothstep(.55,1.,h))*smoothstep(0.,.03,h)')});
  const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=9;q.userData.keep=1;g.userData.keep=1;return q}
// mashina faralari
let FG,FM;export function faraNur(y,z,x){if(!FG){FG=new T.CylinderGeometry(1.35,.10,11,14,5,true).rotateZ(-Math.PI/2).translate(5.5,0,0);FG.userData.keep=1;
    FM=yumshoq(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,uniforms:{hT:HS.tx,hOn:HS.on,hc:U.hc,night:U.night},
      vertexShader:HW+'uniform float hc;varying vec3 n,e,cl;varying float h,al;void main(){vec4 w=modelMatrix*vec4(position,1.);h=uv.y;n=mat3(modelMatrix)*normal;cl=vec3(1.,.90,.72);e=cameraPosition-vec3(0.,hc,0.)-w.xyz;al=1.-smoothstep(50.,90.,length(e));gl_Position=projectionMatrix*hW(w);}',
      fragmentShader:'uniform float night;'+FS('al*night*.085*f*exp(-h*2.6)*(1.-smoothstep(.5,1.,h))').replace(/}$/,'gl_FragColor.rgb*=gl_FragColor.a;}')}))}
  const G=new T.Group;for(const s of[-1,1]){const m=new T.Mesh(FG,FM);m.position.set(x,y,s*z);m.rotation.z=-.035;m.renderOrder=9;m.userData.keep=1;G.add(m)}return G}
