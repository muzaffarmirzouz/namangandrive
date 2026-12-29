// O'zbekiston davlat raqam belgisi: 520x112 mm, oq maydon, qora hoshiya, chapda hudud kodi (Namangan 50), o'ngda bayroq va UZ.
// Harflar shrift faylisiz chiziladi, shuning uchun hamma telefon va kompyuterda bir xil ko'rinadi.
import * as T from 'three';
import {cv,tex} from './util.js';
const GL={0:'5,0 10,0,5 10,16,5 0,16,5 0,0,5 5,0',1:'.6,4.2 6,0 6,16',2:'0,4.2 0,0,4.6 10,0,4.6 10,7,3 0,16 10,16',3:'0,3.8 0,0,4.4 10,0,3.8 10,7.6,3.6 4,7.6|5,7.6 10,7.6,4 10,16,4.4 0,16,4.4 0,12.2',4:'6.6,0 0,11.6 10.4,11.6|7.6,7 7.6,16',5:'9.4,0 1,0 .5,7.4 2.6,6 10,6,4.6 10,16,4.6 0,16,4.6 0,12.4',6:'9.6,3.6 9.6,0,4.2 0,0,5 0,16,5 10,16,4.6 10,6.4,4.6 0,6.4,4.6 0,11',7:'0,0 10,0 3.6,16',
8:'5,0 9.5,0,3.7 9.5,7.6,3.7 .5,7.6,3.7 .5,0,3.7 5,0|5,7.6 10,7.6,4.1 10,16,4.1 0,16,4.1 0,7.6,4.1 5,7.6',9:'.4,12.4 .4,16,4.2 10,16,5 10,0,5 0,0,4.6 0,9.6,4.6 10,9.6,4.6 10,5',
A:'0,16 5,0 10,16|1.7,11 8.3,11',B:'0,7.6 9.4,7.6,3.7 9.4,0,3.7 0,0 0,16 10,16,4.1 10,7.6,4.1 3,7.6',C:'10,4.4 10,0,4.7 0,0,4.7 0,16,4.7 10,16,4.7 10,11.6',D:'5,0 10,0,5 10,16,5 0,16 0,0 5,0',E:'10,0 0,0 0,16 10,16|0,7.7 8.6,7.7',F:'10,0 0,0 0,16|0,7.7 8.6,7.7',G:'10,4.2 10,0,4.7 0,0,4.7 0,16,4.7 10,16,4.7 10,8.8 6,8.8',H:'0,0 0,16|10,0 10,16|0,7.8 10,7.8',J:'9,0 9,16,4.6 0,16,4.6 0,11.6',K:'0,0 0,16|9.6,0 0,9.6|3.5,6.4 10,16',L:'0,0 0,16 9.6,16',M:'0,16 0,0 5.4,9.6 10.8,0 10.8,16',N:'0,16 0,0 10,16 10,0',O:'5,0 10,0,5 10,16,5 0,16,5 0,0,5 5,0',P:'0,16 0,0 10,0,4.5 10,9,4.5 0,9',
Q:'5,0 10,0,5 10,16,5 0,16,5 0,0,5 5,0|6,11.6 10.6,17',R:'0,16 0,0 10,0,4.5 10,9,4.5 0,9|5,9 10,16',S:'10,4 10,0,4.4 0,0,4.4 0,7.7,3.9 10,7.7,3.9 10,16,4.4 0,16,4.4 0,12',T:'0,0 10,0|5,0 5,16',U:'0,0 0,16,5 10,16,5 10,0',V:'0,0 5,16 10,0',X:'0,0 10,16|10,0 0,16',Y:'0,0 5,8.4 10,0|5,8.4 5,16',Z:'0,0 10,0 0,16 10,16'};
// matn: x dan boshlab w kenglikka, h balandlikda
function yoz(g,t,x,y,w,h,lw,sp=.5){let n=0;const W=[...t].map(c=>c==' '?.42:c=='1'?.78:c=='M'?1.1:1);const G=W.reduce((a,b)=>a+b,0)+sp*(W.length-1),u=w/G;g.lineWidth=lw;g.lineCap='butt';g.lineJoin='miter';g.miterLimit=3;for(const c of t){const k=(u*W[n]-lw)/(c=='M'?10.8:c=='1'?7:10),v=(h-lw)/16,X=x+lw/2,Y=y+lw/2;if(GL[c])for(const s of GL[c].split('|')){const p=s.split(' ').map(q=>q.split(',').map(Number));g.beginPath();p.forEach(([a,b,r],i)=>{if(!i)g.moveTo(X+a*k,Y+b*v);else if(r&&i<p.length-1){const N=p[i+1];g.arcTo(X+a*k,Y+b*v,X+N[0]*k,Y+N[1]*v,Math.min(r*k,Math.hypot((a-p[i-1][0])*k,(b-p[i-1][1])*v)*.999,Math.hypot((N[0]-a)*k,(N[1]-b)*v)*(N[2]?.5:1)))}else g.lineTo(X+a*k,Y+b*v)});g.stroke()}x+=u*(W[n]+sp);n++}}
export function raqamChiz(g,W,H,t,q){const m=W/520,L=v=>v*m;g.save();g.fillStyle='#0c0d0f';g.fillRect(0,0,W,H);
  g.fillStyle='#f7f8f6';g.beginPath();g.roundRect(L(4.5),L(4.5),W-L(9),H-L(9),L(8));g.fill();g.fillStyle='#0c0d0f';g.fillRect(L(87),L(4),L(4.5),H-L(8));
  const p=t.split(' ');g.strokeStyle='#0c0d0f';yoz(g,/^\d\d$/.test(p[0])?p.shift():'50',L(19),L(27),L(56),L(60),L(8.5),.42);
  // jismoniy shaxs: N 777 DR; yuridik shaxs va xizmat mashinasi: 788 VSF
  const h=L(77),y=L(18),lw=L(q||11);if(p.length==3){yoz(g,p[0],L(108),y,L(41),h,lw);yoz(g,p[1],L(174),y,L(138),h,lw);yoz(g,p[2],L(341),y,L(94),h,lw)}else{yoz(g,p[0],L(110),y,L(143),h,lw);yoz(g,p[1],L(288),y,L(146),h,lw)}
  // bayroq va UZ
  {const X=L(449),Y=L(25),w=L(50),q=L(29);g.fillStyle='#0099b5';g.fillRect(X,Y,w,q*.33);g.fillStyle='#fff';g.fillRect(X,Y+q*.33,w,q*.34);g.fillStyle='#1eb53a';g.fillRect(X,Y+q*.67,w,q*.33);g.fillStyle='#ce1126';g.fillRect(X,Y+q*.325,w,q*.03);g.fillRect(X,Y+q*.645,w,q*.03);g.fillStyle='#fff';g.beginPath();g.arc(X+q*.24,Y+q*.165,q*.12,0,7);g.fill();g.fillStyle='#0099b5';g.beginPath();g.arc(X+q*.30,Y+q*.165,q*.12,0,7);g.fill();g.fillStyle='#fff';for(let r=0;r<3;r++)for(let i=0;i<3+r;i++)g.fillRect(X+q*(.80-r*.1+i*.1),Y+q*(.06+r*.085),q*.04,q*.04);g.strokeStyle='rgba(12,13,15,.25)';g.lineWidth=L(1);g.strokeRect(X,Y,w,q);
   g.strokeStyle='#1579b8';yoz(g,'UZ',L(454),L(61),L(40),L(27),L(6),.45)}
  // mahkamlash teshiklari
  for(const x of[13.5,506.5]){g.fillStyle='#8c9196';g.beginPath();g.arc(L(x),H/2,L(3.6),0,7);g.fill();g.fillStyle='#3a3d41';g.beginPath();g.arc(L(x),H/2,L(1.7),0,7);g.fill()}
  g.restore()}
const A='ABCDEFHJKLMNOPQRSTVXYZ',rn=k=>{const s=Math.sin(k*91.7+13.3)*43758.5453;return s-Math.floor(s)},H3=k=>A[rn(k)*A.length|0];
export const N_=72;
// i-raqam: har to'rttadan bittasi yuridik shaxsniki
export const oddiy=i=>{const d=String(1+(rn(i*7+1)*998|0)).padStart(3,'0');return i%4==3?`${d} ${H3(i*7+2)}${H3(i*7+3)}A`:`${H3(i*7+4)} ${d} ${H3(i*7+5)}${H3(i*7+6)}`};
let ypx=788;export const xizmat=()=>`${ypx<701?(ypx=799):ypx--} VSF`;
const mat=(m,k)=>{const o=new T.MeshStandardMaterial({map:m,roughness:.42,metalness:.05});o.envMapIntensity=.6;return o},yakka={};
export const plate=t=>yakka[t]??=(()=>{const m=tex(cv(1040,224,(g,w,h)=>raqamChiz(g,w,h,t)),{clamp:1});m.anisotropy=8;return mat(m)})();
// oqim va turargoh uchun bitta umumiy rasm: 72 xil raqam
let AT;export const atlas=()=>AT??=(()=>{const m=tex(cv(1024,1024,(g)=>{for(let i=0;i<N_;i++){g.save();g.translate((i%4)*256,(i/4|0)*56);raqamChiz(g,256,55.14,oddiy(i),13);g.restore()}}),{clamp:1});m.anisotropy=4;return mat(m)})();
const Pw=.52,Ph=.112;
// i-raqamning old (s=1) va orqa (s=-1) to'rtburchagi
export function quads(px,py,i,M){const p=[],n=[],u=[],ix=[],v=new T.Vector3,c=i%4,r=i/4|0,u0=(c*256+.5)/1024,u1=(c*256+255.5)/1024,v1=1-(r*56+.3)/1024,v0=1-(r*56+54.8)/1024;for(const s of[1,-1]){const k=p.length/3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(s*(px[s>0?0:1]+.012),py[s>0?0:1]+b*Ph/2,-s*a*Pw/2);if(M)v.applyMatrix4(M);p.push(v.x,v.y,v.z);v.set(s,0,0);if(M)v.transformDirection(M);n.push(v.x,v.y,v.z);u.push(a<0?u0:u1,b<0?v0:v1)}ix.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g}

/* ---------- O'yinchining o'z raqami: 50 N 777 DR. Faqat raqam va harf, so'z yoki gap yozib bo'lmaydi ---------- */
export const HUDUD=[['50','Namangan'],['01','Toshkent sh.'],['10','Toshkent vil.'],['20','Sirdaryo'],['25','Jizzax'],['30','Samarqand'],['40','Farg‘ona'],['60','Andijon'],['70','Qashqadaryo'],['75','Surxondaryo'],['80','Buxoro'],['85','Navoiy'],['90','Xorazm'],['95','Qoraqalpog‘iston']];
const HF='ABCDEFGHJKLMNOPQRSTUVXYZ',KR={А:'A',В:'B',С:'C',Е:'E',Н:'H',К:'K',М:'M',О:'O',Р:'P',Т:'T',Х:'X',У:'Y',Д:'D',Л:'L',И:'N',З:'Z',Г:'G',Б:'B',Ф:'F',Ж:'J',П:'P',Ч:'C',Қ:'Q',Ҳ:'H',Ў:'U',Ю:'U',Я:'Y',Э:'E',Ш:'S'};
// yozilganini qolipga soladi: harf, uch raqam, ikki harf. Mos kelmagan belgi o'tkazib yuboriladi
export const niqob=s=>{let r='';for(let c of String(s||'').toUpperCase()){if(r.length>5)break;c=KR[c]||c;const son=r.length>0&&r.length<4;if(son?/\d/.test(c):HF.includes(c))r+=c}return[r[0]||'',r.slice(1,4),r.slice(4)].filter(Boolean).join(' ')};
export const togri=s=>/^\d{2} [A-HJ-NO-VX-Z] \d{3} [A-HJ-NO-VX-Z]{2}$/.test(s||'')&&!/ 000 /.test(s)&&HUDUD.some(h=>h[0]==s.slice(0,2));
export const tasodif=()=>{const h=()=>HF[Math.random()*HF.length|0];return`${h()} ${String(1+(Math.random()*999|0)).padStart(3,'0')} ${h()}${h()}`};
