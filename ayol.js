// Ayol qahramon: atlas ko'ylak, ko'k belbog', do'ppi, to'rt o'rim soch. Gavdasi cars/ayol.bin da, bo'yog'i rasm/ayol*.webp da.
// Faqat kerak bo'lganda yuklanadi: o'yinchining o'zi ayolni tanlagan bo'lsa yoki onlaynda birinchi ayol o'yinchi uchraganda
import {makeHero,gavda,rasmli} from './people.js';
import {std0 as std} from './util.js';
let M=null,Y=null,xato=0;const K=new Set;let tay=null;/** rasmni videokartaga oldindan o'tkazadigan ish */export const ayolTay=f=>{tay=f};
// Belbog' rangi: boshqa o'yinchilarda har xil. Faqat beldagi bog'ich va uning osilgan uchi bo'yaladi, ko'ylakning ko'k gullari o'zicha qoladi
const matlar=map=>{const H=new Map;return c=>{const k=c||'';if(H.has(k))return H.get(k);const m=std({map,roughness:.82,side:2},{vHead:'varying vec3 vR;',vMain:'\n vR=position;',fHead:'varying vec3 vR;',color:`
 {vec3 q=diffuse;diffuseColor.rgb=texture2D(map,vMapUv).rgb;if(q.r+q.g+q.b<2.99){vec3 e=diffuseColor.rgb;float b=step(.975,vR.y)*step(vR.y,1.10)*step(abs(vR.z),.19),u=step(.50,vR.y)*step(vR.y,1.0)*step(.10,vR.x)*step(-.145,vR.z)*step(vR.z,-.022);
  float k=max(b,u)*smoothstep(1.35,2.0,e.b/(max(e.r,e.g)+.004))*smoothstep(.02,.05,e.b);diffuseColor.rgb=mix(e,q*(e.b*2.2+.05),k);}}`});if(c)m.color.set(c);H.set(k,m);return m}};
// styuardessa: nishon va yelka belgilari o'rniga silliq forma, tilla rang bo'yinbog' va bel bog'i
const STY=`if(y>.335&&y<1.362&&az<.588){vec3 f=ko*(.94+.06*sin(y*900.)*sin(vR.z*900.));float q=max(0.,y-1.19)*.46,V=old*fo_(y,1.19,1.37)*(1.-smoothstep(q-.002,q+.002,az));f=mix(f,vec3(.66,.67,.69),V);f=mix(f,vec3(.60,.33,.05),old*fo_(y,1.235,1.37)*fo_(az,-1.,.030+.35*max(0.,y-1.28)));f=mix(f,ko*.4,old*fo_(az,-1.,.0018)*fo_(y,.5,1.19));f=mix(f,vec3(.60,.33,.05),step(az,.2)*fo_(y,1.012,1.040));f=mix(f,vec3(.60,.33,.05),fo_(az,.540,.556));c=f;}`;
// Ayollar qamoqxonasi nazoratchisi: o'sha gavda, kiyimi va do'ppisi shaderda to'q ko'k formaga bo'yaladi (bog'langan holatdagi joyiga qarab: qo'llar yonga yozilgan)
const forma=(map,st)=>std({map,roughness:.84,side:2},{vHead:'varying vec3 vR;',vMain:'\n vR=position;',fHead:`varying vec3 vR;
float fo_(float v,float a,float b){float w=fwidth(v)+.0005;return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}
float fd_(vec2 p,float r){float d=length(p),w=fwidth(d)+.0005;return 1.-smoothstep(r-w,r+w,d);}`,color:`
 {vec3 e=diffuseColor.rgb,c=e,ko=${st?'vec3(.012,.060,.190)':'vec3(.016,.027,.070)'},ol=vec3(.62,.40,.10);float az=abs(vR.z),y=vR.y,l=dot(e,vec3(.3,.6,.1)),old=step(0.,vR.x);
  if(y<.095)c=vec3(.010);else if(y>.335&&y<1.362&&az<.588){c=ko*(.92+.08*sin(y*900.)*sin(vR.z*900.));
   float q=max(0.,y-1.205)*.42,V=old*fo_(y,1.205,1.37)*(1.-smoothstep(q-.002,q+.002,az));c=mix(c,vec3(.60,.63,.66),V);c=mix(c,vec3(.16,.015,.03),old*fo_(y,1.19,1.345)*fo_(az,-1.,.011));
   float k=step(az,.2)*fo_(y,1.005,1.052);c=mix(c,vec3(.012),k);c=mix(c,ol,old*k*fo_(az,.017,.026));c=mix(c,ol,old*step(az,.027)*(fo_(y,1.005,1.011)+fo_(y,1.046,1.052)));
   c=mix(c,ko*.45,old*fo_(az,-1.,.0018)*fo_(y,.5,1.19));
   c=mix(c,ol,old*max(fd_(vec2(vR.z+.078,y-1.215),.017),0.));c=mix(c,vec3(.16,.02,.03),old*fd_(vec2(vR.z+.078,y-1.215),.0085));
   float n=old*fo_(vR.z,.050,.108)*fo_(y,1.206,1.222);c=mix(c,vec3(.66,.66,.62),n);
   float u=step(1.285,y),g=u*fo_(az,.085,.150)*fo_(abs(vR.x+.028),-1.,.030);c=mix(c,vec3(.10,.012,.022),g);c=mix(c,ol,u*fo_(az,.085,.150)*fo_(abs(vR.x+.028),.024,.030));c=mix(c,ol,u*(fd_(vec2(az-.105,vR.x+.028),.007)+fd_(vec2(az-.128,vR.x+.028),.007)));
   c=mix(c,ol,u*fo_(length(vec2(az-.235,vR.x+.028)),.020,.026));c=mix(c,vec3(.10,.012,.022),u*fd_(vec2(az-.235,vR.x+.028),.020));
   c=mix(c,ol*.8,fo_(az,.548,.554));}
  else if(y>mix(1.578,1.53,step(vR.x,-.05))){float b=smoothstep(.02,.05,l);c=mix(e,ko,b);c=mix(c,vec3(.17,.015,.032),b*fo_(y,1.5,1.600));c=mix(c,ol,b*fo_(y,1.600,1.604));c=mix(c,ol,step(.0,vR.x)*b*fd_(vec2(vR.z,(y-1.618)*.9),.013));}
  ${st?STY:''}diffuseColor.rgb=c;}`});
async function ol(){const r=await fetch(new URL('./cars/ayol.bin',import.meta.url));if(!r.ok)throw Error('ayol.bin '+r.status);const b=await r.arrayBuffer(),n=new Uint32Array(b,0,1)[0],D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  const map=await new Promise((ok,yoq)=>{setTimeout(()=>yoq(Error('ayol.webp')),25000);rasmli('ayol',ok)});tay?.(map);return{joints:D.joints,G:D.G,yb:D.yb,geo:gavda(D,b.slice(4+n)),mat:matlar(map),map}}
const kiy=o=>{const u=o.userData;u.kiyim(u.forma==2?{...M,mat:()=>M.st??=forma(M.map,1)}:u.forma?{...M,mat:()=>M.fm??=forma(M.map)}:M);u.korin(1)};
/** Oldindan yuklash. Internet uzilsa, qayta-qayta uriniladi; ungacha yigit ko'rinib turadi, o'yin to'xtamaydi */
export const ayolOl=()=>M?Promise.resolve(true):Y??=ol().then(m=>{M=m;xato=0;for(const o of K)kiy(o);K.clear();return true},e=>{console.warn(e);for(const o of K)o.userData.korin(1);setTimeout(()=>{Y=null;if(K.size)ayolOl()},Math.min(30,3*++xato)*1e3);return false});
/** Personajni almashtirish: 1 - yigit, 2 - ayol. Yuklanguncha gavda ko'rinmay turadi, boshqa personaj bir lahza chiqib qolmaydi */
export const jinsi=(o,g)=>{const u=o.userData;g=g===2?2:1;if((u.jn||1)==g)return;u.jn=g;if(g==1){K.delete(o);u.kiyim(null);u.korin(1)}else if(M)kiy(o);else{K.add(o);u.korin(xato>0);ayolOl()}};
/** Qahramon: rang - belbog'i, g - personaji */
export const qahramon=(rang,g)=>{const o=makeHero(rang);jinsi(o,g);return o};
/** Ayollar qamoqxonasi nazoratchisi */
/** Aeroport styuardessasi: ko'k forma, tilla rang bo'yinbog' */
export const styuardessa=()=>{const o=makeHero('');o.userData.forma=2;jinsi(o,2);return o};
export const nazoratchiAyol=()=>{const o=makeHero('');o.userData.forma=1;jinsi(o,2);return o};
