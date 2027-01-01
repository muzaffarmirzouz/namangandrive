// O'zbekiston davlat raqam belgisi: 520x112 mm, oq maydon, qora hoshiya, chapda hudud kodi (Namangan 50), o'ngda bayroq va UZ.
import * as T from 'three';
import {cv,tex,MOB,std0} from './util.js';
import {raqamChiz} from './nomer.js';
export {raqamChiz,rasmga} from './nomer.js';
const A='ABCDEFHJKLMNOPQRSTVXYZ',rn=k=>{const s=Math.sin(k*91.7+13.3)*43758.5453;return s-Math.floor(s)},H3=k=>A[rn(k)*A.length|0];
export const N_=72;
// i-raqam: har to'rttadan bittasi yuridik shaxsniki
export const oddiy=i=>{const d=String(1+(rn(i*7+1)*998|0)).padStart(3,'0');return i%4==3?`${d} ${H3(i*7+2)}${H3(i*7+3)}A`:`${H3(i*7+4)} ${d} ${H3(i*7+5)}${H3(i*7+6)}`};
let ypx=788;export const xizmat=()=>`${ypx<701?(ypx=799):ypx--} VSF`;
const mat=(m,k)=>{const o=new T.MeshStandardMaterial({map:m,roughness:.42,metalness:.05});o.envMapIntensity=.6;return o},yakka={};
export const plate=t=>yakka[t]??=(()=>{const m=tex(cv(1040,224,(g,w,h)=>raqamChiz(g,w,h,t)),{clamp:1});m.anisotropy=8;return mat(m)})();
// boshqa o'yinchining raqami: mashinasi ko'rinib turgandagina xotirada turadi, telefonda rasmi ikki barobar kichik
const dostR=new Map;
export const plateOl=t=>{let p=dostR.get(t);if(!p){const k=MOB?.5:1,c=document.createElement('canvas');c.width=1040*k;c.height=224*k;raqamChiz(c.getContext('2d'),c.width,c.height,t);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;dostR.set(t,p={n:0,m:mat(m)})}p.n++;return p.m};
export const plateQo=t=>{const p=dostR.get(t);if(p&&--p.n<1){dostR.delete(t);p.m.map.dispose();p.m.dispose()}};
// oqim va turargoh uchun bitta umumiy rasm: 72 xil raqam. Kechasi ko'cha chiroqlari kuzov bilan birga raqamni ham yoritadi
export const atlasM=(map,o)=>[{map,roughness:.42,metalness:.05,envMapIntensity:.6},o];
let AT;export const atlas=()=>AT??=(()=>{const m=tex(cv(1024,1024,(g)=>{for(let i=0;i<N_;i++){g.save();g.translate((i%4)*256,(i/4|0)*56);raqamChiz(g,256,55.14,oddiy(i),16);g.restore()}}),{clamp:1});m.anisotropy=4;return std0(...atlasM(m))})();
const Pw=.52,Ph=.112;
// i-raqamning umumiy rasmdagi katagi: [eni, bo'yi, chapi, pasti]
export const katak=i=>{const c=i%4,r=i/4|0;return[255/1024,54.5/1024,(c*256+.5)/1024,1-(r*56+54.8)/1024]};
// i-raqamning old (s=1) va orqa (s=-1) to'rtburchagi; J - [old, orqa] joyi: [balandlik, masofa, qiyalik].
// Y - har tomon uchun yuza [surilish, tik qiyaligi, yon qiyaligi] (car.js raqamYuza), G berilsa, faqat uning uchlari yangilanadi
export function quads(J,i,M,Y,G){const p=[],n=[],u=[],ix=[],v=new T.Vector3,[w,h,u0,v0]=katak(i);for(const s of[1,-1]){const k=p.length/3,[y0,x0,q]=J[s>0?0:1],[t,kv,ku]=Y?.[s>0?0:1]||[0,0,0],cs=Math.cos(q*Math.PI/180),sn=Math.sin(q*Math.PI/180);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const d=.012+t+kv*b*Ph/2+ku*a*Pw/2;v.set(s*(x0+d*cs+b*Ph/2*sn),y0-d*sn+b*Ph/2*cs,-s*a*Pw/2);if(M)v.applyMatrix4(M);p.push(v.x,v.y,v.z);v.set(s*cs,-sn,0);if(M)v.transformDirection(M);n.push(v.x,v.y,v.z);u.push(a<0?u0:u0+w,b<0?v0:v0+h)}ix.push(k,k+1,k+2,k,k+2,k+3)}
  if(G){for(const[a,l]of[[G.attributes.position,p],[G.attributes.normal,n]]){a.array.set(l);a.needsUpdate=true}return G}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
// yassi .52 x .112 raqamni mashinadagi o'rniga qo'yadigan matritsa (ko'p nusxali chizish uchun)
export const raqamOrni=([y0,x0,q],s,[t,kv,ku])=>{const cs=Math.cos(q*Math.PI/180),sn=Math.sin(q*Math.PI/180),d=t+.014,Z=[s*cs,-sn,0];return new T.Matrix4().set(ku*Z[0],s*sn+kv*Z[0],Z[0],s*(x0+d*cs),ku*Z[1],cs+kv*Z[1],Z[1],y0-d*sn,-s,0,0,0,0,0,0,1)};

/* ---------- O'yinchining o'z raqami: 50 N 777 DR. Faqat raqam va harf, so'z yoki gap yozib bo'lmaydi ---------- */
export const HUDUD=[['50','Namangan'],['01','Toshkent sh.'],['10','Toshkent vil.'],['20','Sirdaryo'],['25','Jizzax'],['30','Samarqand'],['40','Farg‘ona'],['60','Andijon'],['70','Qashqadaryo'],['75','Surxondaryo'],['80','Buxoro'],['85','Navoiy'],['90','Xorazm'],['95','Qoraqalpog‘iston']];
const HF='ABCDEFGHJKLMNOPQRSTUVXYZ',KR={А:'A',В:'B',С:'C',Е:'E',Н:'H',К:'K',М:'M',О:'O',Р:'P',Т:'T',Х:'X',У:'Y',Д:'D',Л:'L',И:'N',З:'Z',Г:'G',Б:'B',Ф:'F',Ж:'J',П:'P',Ч:'C',Қ:'Q',Ҳ:'H',Ў:'U',Ю:'U',Я:'Y',Э:'E',Ш:'S'};
// yozilganini qolipga soladi: harf, uch raqam, ikki harf. Mos kelmagan belgi o'tkazib yuboriladi
export const niqob=s=>{let r='';for(let c of String(s||'').toUpperCase()){if(r.length>5)break;c=KR[c]||c;const son=r.length>0&&r.length<4;if(son?/\d/.test(c):HF.includes(c))r+=c}return[r[0]||'',r.slice(1,4),r.slice(4)].filter(Boolean).join(' ')};
export const togri=s=>/^\d{2} [A-HJ-NO-VX-Z] \d{3} [A-HJ-NO-VX-Z]{2}$/.test(s||'')&&!/ 000 /.test(s)&&HUDUD.some(h=>h[0]==s.slice(0,2));
export const tasodif=()=>{const h=()=>HF[Math.random()*HF.length|0];return`${h()} ${String(1+(Math.random()*999|0)).padStart(3,'0')} ${h()}${h()}`};
