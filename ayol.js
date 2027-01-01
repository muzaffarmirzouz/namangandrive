// Ayol qahramon: atlas ko'ylak, ko'k belbog', do'ppi, to'rt o'rim soch. Gavdasi cars/ayol.bin da, bo'yog'i rasm/ayol*.webp da.
// Faqat kerak bo'lganda yuklanadi: o'yinchining o'zi ayolni tanlagan bo'lsa yoki onlaynda birinchi ayol o'yinchi uchraganda
import {makeHero,gavda,rasmli} from './people.js';
import {std0 as std} from './util.js';
let M=null,Y=null,xato=0;const K=new Set;let tay=null;/** rasmni videokartaga oldindan o'tkazadigan ish */export const ayolTay=f=>{tay=f};
// Belbog' rangi: boshqa o'yinchilarda har xil. Faqat beldagi bog'ich va uning osilgan uchi bo'yaladi, ko'ylakning ko'k gullari o'zicha qoladi
const matlar=map=>{const H=new Map;return c=>{const k=c||'';if(H.has(k))return H.get(k);const m=std({map,roughness:.82,side:2},{vHead:'varying vec3 vR;',vMain:'\n vR=position;',fHead:'varying vec3 vR;',color:`
 {vec3 q=diffuse;diffuseColor.rgb=texture2D(map,vMapUv).rgb;if(q.r+q.g+q.b<2.99){vec3 e=diffuseColor.rgb;float b=step(.975,vR.y)*step(vR.y,1.10)*step(abs(vR.z),.19),u=step(.50,vR.y)*step(vR.y,1.0)*step(.10,vR.x)*step(-.145,vR.z)*step(vR.z,-.022);
  float k=max(b,u)*smoothstep(1.35,2.0,e.b/(max(e.r,e.g)+.004))*smoothstep(.02,.05,e.b);diffuseColor.rgb=mix(e,q*(e.b*2.2+.05),k);}}`});if(c)m.color.set(c);H.set(k,m);return m}};
async function ol(){const r=await fetch(new URL('./cars/ayol.bin',import.meta.url));if(!r.ok)throw Error('ayol.bin '+r.status);const b=await r.arrayBuffer(),n=new Uint32Array(b,0,1)[0],D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  const map=await new Promise((ok,yoq)=>{setTimeout(()=>yoq(Error('ayol.webp')),25000);rasmli('ayol',ok)});tay?.(map);return{joints:D.joints,G:D.G,yb:D.yb,geo:gavda(D,b.slice(4+n)),mat:matlar(map)}}
const kiy=o=>{const u=o.userData;u.kiyim(M);u.korin(1)};
/** Oldindan yuklash. Internet uzilsa, qayta-qayta uriniladi; ungacha yigit ko'rinib turadi, o'yin to'xtamaydi */
export const ayolOl=()=>M?Promise.resolve(true):Y??=ol().then(m=>{M=m;xato=0;for(const o of K)kiy(o);K.clear();return true},e=>{console.warn(e);for(const o of K)o.userData.korin(1);setTimeout(()=>{Y=null;if(K.size)ayolOl()},Math.min(30,3*++xato)*1e3);return false});
/** Personajni almashtirish: 1 - yigit, 2 - ayol. Yuklanguncha gavda ko'rinmay turadi, boshqa personaj bir lahza chiqib qolmaydi */
export const jinsi=(o,g)=>{const u=o.userData;g=g===2?2:1;if((u.jn||1)==g)return;u.jn=g;if(g==1){K.delete(o);u.kiyim(null);u.korin(1)}else if(M)kiy(o);else{K.add(o);u.korin(xato>0);ayolOl()}};
/** Qahramon: rang - belbog'i, g - personaji */
export const qahramon=(rang,g)=>{const o=makeHero(rang);jinsi(o,g);return o};
