import * as T from 'three';
import {HS} from './relyef.js';
import {NUR} from './chegara.js';
import {Y3,rasmK} from './yuqori.js';
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function rng(s){const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};/** ketma-ketlikdagi joy: o'qish, yoki z joydan n qadam narigi joyga o'tish */f.joy=(z,n=0)=>z===undefined?s:(s=z+Math.imul(0x6D2B79F5,n)|0);return f}
/* Telefonda xotira tejash: rasm faqat kerak bo'lganda (videokartaga yuborilayotganda) chiziladi, yarim o'lchamda, so'ng darhol bo'shatiladi */
export const MOB=typeof matchMedia!='undefined'&&matchMedia('(pointer:coarse)').matches;
// telefonda tiniqlik darajasi: 1 - to'liq, 0 - xotira yetmay qolgan qurilmalar uchun
export const TS=(()=>{try{return MOB&&(localStorage.getItem('nd_mt')=='0'||/Android/.test(navigator.userAgent)&&JSON.parse(localStorage.getItem('namangandrive')||'{}').q===0||localStorage.getItem('nd_ochilish')=='1'&&localStorage.getItem('nd_mt')=='1')?0:1}catch{return 1}})();
// tasvir darajasi: 0 - tejamkor, 1 - telefon uchun yengil, 2 - to'liq
export const SF=(()=>{let q=MOB?1:2;try{const o=JSON.parse(localStorage.getItem('namangandrive'))||{};if(o.q>=0&&o.q<=2&&(!MOB||o.mq>1))q=o.q}catch{}return q==0||!TS?0:MOB||q==1?1:2})();
export class Lz{constructor(w,h,f,dep){this.lz=1;this.width=w;this.height=h;this.f=f;this.dep=dep;this.c=null;this.s=!MOB?rasmK(w,h,f):f&&/ImageData/.test(f+'')?1:w*h>=400000?(TS?.62:.42):w*h>=131072?(TS?.85:.6):1}
  getContext(){if(!this.c){const c=this.c=document.createElement('canvas');c.width=Math.max(1,Math.round(this.width*this.s));c.height=Math.max(1,Math.round(this.height*this.s))}const g=this.c.getContext('2d');g.setTransform(c0(this.c.width/this.width),0,0,c0(this.c.height/this.height),0,0);return g}
  real(){if(!this.done){this.done=1;if(this.f){const g=this.getContext();g.save();this.f(g,this.width,this.height);g.restore()}else if(this.dep&&!this.c){const d=this.dep.lz===1?this.dep:this.dep.lzc;if(d){d.done=0;d.real()}}}return this.c||ST1}
  free(){if(this.c){this.c.width=this.c.height=0;this.c=null}this.done=0}}
const c0=x=>x,ST1=typeof document!='undefined'?document.createElement('canvas'):null;if(ST1)ST1.width=ST1.height=1;
// asosiy rasm bilan birga chiziladigan juft rasm (tungi oyna yorug'ligi)
export const lcv=(w,h)=>new Lz(w,h);
// hali videokartaga o'tmagan rasmlar: menyuda birma-bir tayyorlab qo'yiladi (faqat kompyuterda)
export const LZT=[];
export function cv(w,h,f){return new Lz(w,h,f)}
export function tex(c,o={}){const t=new T.CanvasTexture(c&&c.lz?ST1:c);if(c&&c.lz){if(o.dep&&!c.f)c.dep=o.dep;Object.defineProperty(t.source,'data',{get(){return c.real()},set(){}});t.lzc=c;LZT.push(t);t.onUpdate=()=>{t._tay=1;c.free()}}t.wrapS=t.wrapT=o.clamp?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=Y3?16:MOB&&!TS?4:8;if(!o.linear)t.colorSpace=T.SRGBColorSpace;if(o.rep)t.repeat.set(o.rep,o.rep);return t}

// bir xil rasmning yana bir nusxasi: takrorlanishi o'ziniki, videokartadagi rasm esa umumiy (qayta chizilmaydi, joy olmaydi)
export function nusxaTex(o){const t=o.clone(),c=o.lzc;if(c){t.lzc=c;t.nus=1;LZT.push(t);t.onUpdate=()=>{t._tay=1;c.free()}}return t}
// uch rangi 0..1 oralig'ida bo'lsa, 12 bayt o'rniga 6 (yoki 3) baytda saqlanadi. Faqat Android'da: iPhone videokartasi (Metal) 4 ga karrali bo'lmagan
// qadamni o'qiy olmaydi, brauzer har shaklning yana bir nusxasini yasaydi va xotira to'lib, tasvir yo'qolishi mumkin
const ANDR=typeof navigator!='undefined'&&/Android/.test(navigator.userAgent);
// iPhone'da videokarta tasvirni yo'qotsa, o'yin sahifani yangilamay joyida tiklanadi (tiklash.js). Buning uchun shakllar oddiy xotirada ham ixcham turadi (saqla.js)
export const TIKLA=MOB&&!ANDR;
export const RB=SF?16:8;
export function rangSiq(a,b=RB){const A=a.array;if(!ANDR||!(A instanceof Float32Array)||a.itemSize!=3)return a;const n=A.length,k=b>8?65535:255,o=b>8?new Uint16Array(n):new Uint8Array(n);for(let i=0;i<n;i++){const v=A[i];if(!(v>=0&&v<=1))return a;o[i]=v*k+.5}return new T.BufferAttribute(o,3,true)}

/* ---- Yig'uvchi: bitta meshga ko'p bo'lak ---- */
export class Buf{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.x=[];this.i=[];this.l=null}
  quad(a,b,c,d,n,uv,col,ex){const k=this.p.length/3,N=this.n,C=this.c,X=this.x;this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);for(let i=0;i<4;i++){N.push(n[0],n[1],n[2]);if(col)C.push(col[0],col[1],col[2]);if(ex)X.push(ex[0],ex[1],ex[2],ex[3])}if(uv)this.u.push(uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[6],uv[7]);else this.u.push(0,0,1,0,1,1,0,1);this.i.push(k,k+1,k+2,k,k+2,k+3)}
  // burilgan quti: markaz x,z; pastki y; o'lcham; burchak
  box(x,y,z,w,h,d,a,col,ex){const c=Math.cos(a),s=Math.sin(a),P=(u,v,t)=>[x+u*c+v*s,t,z-u*s+v*c],W=w/2,D=d/2,Y=y+h,N=(u,v)=>[u*c+v*s,0,-u*s+v*c];
    const f=(a0,b0,len,n)=>this.quad(P(...a0,y),P(...b0,y),P(...b0,Y),P(...a0,Y),n,[0,0,len,0,len,h,0,h],col,ex);
    f([-W,D],[W,D],w,N(0,1));f([W,D],[W,-D],d,N(1,0));f([W,-D],[-W,-D],w,N(0,-1));f([-W,-D],[-W,D],d,N(-1,0));
    this.quad(P(-W,D,Y),P(W,D,Y),P(W,-D,Y),P(-W,-D,Y),[0,1,0],[0,0,w,0,w,d,0,d],col,ex&&[-1,ex[1],ex[2],ex[3]])}
  geo(){const g=new T.BufferGeometry(),A=(n,a,s)=>a.length&&g.setAttribute(n,new T.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('aB',this.x,4);if(this.l){A('yl',this.l,2);this.l=null}g.setIndex(this.i);this.p=[];this.n=[];this.u=[];this.c=[];this.x=[];this.i=[];return g}
}

export const TL=460,tile=x=>Math.floor((x+2900)/TL);
export class Tiles{constructor(){this.m=new Map()}at(x){const k=tile(x);let b=this.m.get(k);if(!b)this.m.set(k,b=new Buf());return b}}

/* ---- Umumiy yorug'lik: yuzlab ko'cha chiroqlari bitta xaritada ---- */
export const NL=14;
export const U={lampMap:{value:null},lampOn:{value:1},mm:{value:new T.Vector2(NUR.x,NUR.z)},ms:{value:new T.Vector2(NUR.w,NUR.h)},sl:{value:Array.from({length:NL},()=>new T.Vector3(0,-99,0))},sc:{value:Array.from({length:NL},()=>new T.Vector3())},night:{value:1},time:{value:0},fasl:{value:new T.Vector4(0,0,0,0)},hT:HS.tx,hOn:HS.on,hc:HS.hc,sr:{value:0}};
// Bo'rtma va yaltirash: rasmning och-to'qligidan, devorda esa suvoq donachalaridan yuza egriligi hisoblanadi
const bort=(f,o)=>f.replace('void main() {',`float bH=0.;vec3 pN_(vec3 p,vec3 N,float H){vec3 a=dFdx(p),b=dFdy(p),r=cross(b,N),q=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(H)*r+dFdy(H)*q);float l=length(g),m=abs(d)*.75;if(l>m)g*=m/max(l,1e-12);vec3 v=abs(d)*N-g;l=length(v);return l>1e-14?v/l:N;}
void main() {`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {float kd=1.-smoothstep(${SF>1?'35.,90.':'18.,45.'},vViewPosition.z);vec3 wn=inverseTransformDirection(normal,viewMatrix);float H_=bH,gs_=0.;
#ifdef USE_MAP
     float lu_=dot(sampledDiffuseColor.rgb,vec3(.3,.59,.11));${o.bp==1?'H_+=lu_*.010;':''}
     ${o.win?`float gd=(1.-smoothstep(.03,.16,lu_));${o.win==2?'/* to\'q, lekin ko\'kimtir bo\'lmagan devor oyna emas */gd*=smoothstep(.004,.014,sampledDiffuseColor.b-sampledDiffuseColor.r);':''}gs_=gd;gd*=1.-night;roughnessFactor=mix(roughnessFactor,.14,gd);metalnessFactor=mix(metalnessFactor,.75,gd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.32,.38),gd);`:''}
#endif
     ${o.fas?'gs_=bG;':''}
     ${SF>1&&!o.wet&&!o.gr?`vec2 gp=abs(wn.y)>.7?vWP.xz:vec2(vWP.x*wn.z-vWP.z*wn.x,vWP.y);float gf=1.-smoothstep(.012,.05,max(fwidth(gp.x),fwidth(gp.y))),g1=fn_(gp*7.),g2=fn_(gp*26.);H_+=(g1*.0042+g2*.0022)*gf*(1.-gs_);float g3=fn_(gp*.9)*.6+g1*.4;roughnessFactor*=.90+.20*g3;diffuseColor.rgb*=.965+.07*g3;`:''}
     ${!o.wet&&!o.gr&&!o.ns?`if(abs(wn.y)<.5&&kd>0.){/* devor tagidagi chang va yomg'ir izlari */float wx=vWP.x*wn.z-vWP.z*wn.x,g0=fn_(vec2(wx*1.1,vWP.y*.9)),g4=fn_(vec2(wx*3.3,vWP.y*.16+4.)),et=(1.-smoothstep(.05,.55+g0*1.1,vWP.y))*(.35+.65*g0),iz=smoothstep(.56,.86,g4)*(.5+.5*g0);float kr=(et*.34+iz*.13)*kd*(1.-gs_);diffuseColor.rgb*=1.-kr*vec3(.88,.95,1.06);roughnessFactor=min(1.,roughnessFactor+kr*.4);}`:''}
     ${o.fas?'{float gd=bG*(1.-night);metalnessFactor=mix(metalnessFactor,.75,gd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.32,.38),gd);}':''}
     normal=normalize(mix(normal,pN_(-vViewPosition,normal,H_),kd));}`);
export function lit(m,o={}){if(o.wet&&o.sn===undefined)o={...o,sn:.3};
  if(SF&&!o.ns&&!o.leaf&&o.bp===undefined&&m.isMeshStandardMaterial&&m.roughness>=.55&&m.metalness<.3&&!m.transparent&&!m.alphaTest&&!(m.map&&!m.emissiveMap&&!m.normalMap&&m.map.wrapS==T.ClampToEdgeWrapping))o={...o,bp:m.normalMap||m.map&&m.roughness<.62||m.userData.em!==undefined?2:1,win:!!m.emissiveMap};
  m._lo=o;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='varying vec3 vWP;\n'+(o.leaf?'varying float vTr,vNy;uniform float time;\n':'')+(o.vHead||'')+'\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWP=(modelMatrix*wq).xyz;'+(o.leaf?'\n vNy=normal.y;\n#ifdef USE_INSTANCING\n vTr=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*437.585);\n#else\n vTr=.5;\n#endif\n':'')+(o.vMain||''));
    // shabada: uchlari yengil tebranadi, har daraxt o'z maromida
    if(o.leaf)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {float wt=0.;
#ifdef USE_INSTANCING
  wt=dot(instanceMatrix[3].xz,vec2(.13,.09));
#endif
  float wk=min(1.,position.y*.16)*uv.y;transformed+=vec3(sin(time*1.3+wt+position.y*.6),.5*sin(time*2.1+wt+position.x*2.),cos(time*1.1+wt*1.7+position.z*.8))*(.055+.045*sin(time*.37+wt))*wk;transformed.x+=sin(time*3.1+position.z*3.+wt)*.022*uv.y;}`);
    let f=s.fragmentShader;
    f=`varying vec3 vWP;${o.wet?'float mW=0.,rW=0.;':''}${o.leaf?'varying float vTr,vNy;':''}uniform sampler2D lampMap;uniform float lampOn,night,time;uniform vec4 fasl;uniform vec2 mm,ms;uniform float hc,sr;uniform vec3 sl[${NL}],sc[${NL}];\n`+(o.fHead||'')+'\n'+f;
    f=f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {vec3 wn=inverseTransformDirection(normal,viewMatrix);
     vec3 Lm=texture2D(lampMap,(vWP.xz+wn.xz*2.2-mm)/ms).rgb*lampOn;
     float fall=1.-smoothstep(5.,13.,vWP.y);
     reflectedLight.directDiffuse+=material.diffuseColor*Lm*fall*(${o.leaf?'.34*(1.-.045*vWP.y)':'.62+.38*wn.y'});
     ${o.wet?`vec3 V=normalize(cameraPosition-vec3(0.,hc,0.)-vWP);float a=max(.02,roughnessFactor*roughnessFactor),a2=a*a;
     for(int i=0;i<${NL};i++){vec3 l=sl[i]-vWP;float d2=dot(l,l);l*=inversesqrt(max(d2,.0001));vec3 h=l+V;h*=inversesqrt(max(dot(h,h),.0001));float nh=clamp(dot(wn,h),0.,1.),nl=max(dot(wn,l),0.);float q=nh*nh*(a2-1.)+1.;float D=a2/(3.14159*q*q);float F=.04+.96*pow(clamp(1.-dot(V,h),0.,1.),5.);
      reflectedLight.directSpecular+=sc[i]*min(D*F*nl/(4.*max(.06,wn.y*V.y)),3.6-2.5*mW)*(1./(1.+d2*.0022))*lampOn;}
     reflectedLight.indirectSpecular*=1.-sr*mW*.92;`:''}}`);
    if(o.wet&&!m.transparent)f=f.replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a=1.-mW*sr;');
    if(!o.ns){const N='float fh_(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float fn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh_(i),fh_(i+vec2(1,0)),f.x),mix(fh_(i+vec2(0,1)),fh_(i+vec2(1,1)),f.x),f.y);}\n';
      if(o.wet)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(mW>0.)normal=normalize(mix(normal,normalize(vNormal),max(qW*.9,mW*.62)));');
      f=f.replace('void main() {',N+(o.wet?'float qW=0.;\n':'')+'void main() {').replace('#include <roughnessmap_fragment>',`{${o.leaf?`float h=vTr,h2=fn_(vWP.xz*2.3+vWP.y*1.7),lu=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 qr_=diffuseColor.rgb;
        ${o.ev?'':`vec3 au=h<.3?vec3(1.35,.62,.10):h<.62?vec3(1.45,1.0,.14):h<.8?vec3(1.05,.26,.10):vec3(.85,.80,.22);diffuseColor.rgb=mix(diffuseColor.rgb,au*lu*2.3*(.7+.6*h2),fasl.y*(.72+.28*h2));
        vec3 sp=h>.62?mix(vec3(1.,.74,.82),vec3(1.,.95,.95),step(.8,h))*(.62+.5*h2):diffuseColor.rgb*vec3(1.35,1.45,1.0);diffuseColor.rgb=mix(diffuseColor.rgb,sp,fasl.z*(h>.62?step(.28,h2):1.));diffuseColor.rgb=fasl.x<=.5?mix(diffuseColor.rgb,vec3(.105,.080,.062),fasl.x*1.6):mix(vec3(.085,.066,.052),qr_,smoothstep(.5,.9,fasl.x));`}
        ${o.ev?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.89),fasl.x*smoothstep(.50,.72,h2*.34+fn_(vWP.xz*8.+vWP.y*5.)*.36+lu*1.6+vNy*.34)*.85);':''}`:`${o.gr?'diffuseColor.rgb*=mix(vec3(1.),vec3(1.25,.95,.55),fasl.y)*mix(vec3(1.),vec3(.88,1.28,.72),fasl.z);':''}
        if(fasl.x>.001){vec3 a=dFdx(vWP),b=dFdy(vWP),n=cross(a,b);float nl=length(n),up=nl>1e-9?n.y/nl:0.,q=fn_(vWP.xz*.55)*.55+fn_(vWP.xz*2.1)*.30+fn_(vWP.xz*7.)*.15;float k=smoothstep(.55,.86,up)*fasl.x*${o.sn!==undefined?`smoothstep(${(1-o.sn*.62).toFixed(2)},${(1.12-o.sn*.62).toFixed(2)},q+.18)`:'smoothstep(.05,.22,q)'};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.83,.88)*(.88+.16*q),k*.94);}`}}
      #include <roughnessmap_fragment>
      ${o.leaf?'':`if(fasl.w>.001){vec3 a=dFdx(vWP),b=dFdy(vWP),n=cross(a,b);float nl=length(n),k=smoothstep(.55,.9,nl>1e-9?n.y/nl:0.)*fasl.w;${o.wet?`float qf=fn_(vWP.xz*.21)*.55+fn_(vWP.xz*.83)*.28+fn_(vWP.xz*3.7)*.17+rW,q=smoothstep(.47,.74,qf)*k;q*=q*(2.-q);diffuseColor.rgb*=1.-.42*k-.16*q;roughnessFactor=mix(roughnessFactor*(1.-.46*k),.10,q);qW=q;mW=k*mix(.58,1.,q);`:'diffuseColor.rgb*=1.-.26*k;roughnessFactor*=1.-.25*k;'}}`}`)}
    // bargning orqa yuzi ham old yuzidek yoritiladi: toj yaxlit ko'rinadi, ola-bula bo'lmaydi
    if(o.leaf)f=f.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);');
    // uzoqda mayda barglar yo'qolib ketmaydi: rang shaffof chetdan tozalanadi, qoplama kichraygan rasmga qarab oshiriladi
    if(o.leaf)f=f.replace('#include <map_fragment>',`#include <map_fragment>
 {vec2 tp=vec2(textureSize(map,0))*vMapUv,tx=dFdx(tp),ty=dFdy(tp);float ml=max(0.,.5*log2(max(max(dot(tx,tx),dot(ty,ty)),1e-6)));diffuseColor.rgb/=max(diffuseColor.a,.06);diffuseColor.a=min(1.,diffuseColor.a*(1.+ml*.30));}`);
    if(o.color)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+o.color);
    if(o.rough)f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.rough);
    if(o.metal)f=f.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+o.metal);
    if(o.bp&&SF)f=bort(f,o);
    if(o.emis)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.emis);
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>JSON.stringify([o.ns,o.gr,o.sn,o.ev,o.leaf,o.wet,o.color,o.rough,o.emis,o.vMain,o.bp,o.win,o.fas,o.metal]);
  return m}
// Fara nurlari: ustma-ust tushganda qo'shilib oqarib ketmaydi, yorug'lik chegaraga yaqinlashgan sari kamroq qo'shiladi
export const yumshoq=m=>{m.blending=T.CustomBlending;m.blendSrc=T.OneMinusDstColorFactor;m.blendDst=T.OneFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor;m.premultipliedAlpha=true;return m};
export const std=(p,o)=>lit(new T.MeshStandardMaterial(p),o);
// qor yog'maydigan (mashina, odam) sirtlar
export const lit0=(m,o)=>lit(m,{...o,ns:1}),std0=(p,o)=>lit(new T.MeshStandardMaterial(p),{...o,ns:1});
