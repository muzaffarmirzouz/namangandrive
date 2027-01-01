// Shoxobchadagi va ko'cha chetida turgan mashinalar ko'p nusxali yengil shaklda chiziladi (car.js makeFleet). Yaqindan qaraganda u shakl pachoq
// ko'rinadi, shuning uchun eng yaqin bir nechtasi oqimdagi kabi to'liq shaklga almashtiriladi.
// uz - necha metrgacha, son - ko'pi bilan nechta, qoy - mashinani joyiga qo'yadigan funksiya (game.js setObj)
import {makeCar,yoqot} from './car.js';
import {quads} from './raqam.js';
export function makeYaqin({scene,uz,son,qoy}){const U2=uz*uz,H=[],L=[];let n=0;
  const ol=(t,col,no)=>{let m=H.find(o=>!o.band&&o.t==t);if(!m){if(H.length>=son){const i=H.findIndex(o=>!o.band);if(i<0)return null;const[o]=H.splice(i,1);scene.remove(o.m);yoqot(o.m)}m={t,m:makeCar(t,col,{route:t=='damas'?'4':'',raqam:no})};scene.add(m.m);H.push(m)}
    const u=m.m.userData;u.paint.color.setHex(col);if(u.rn!=no){u.rn=no;const r=u.body.children.find(x=>x.userData.rj);if(r){const a=r.geometry.attributes.uv;a.array.set(quads(r.userData.rj,no).attributes.uv.array);a.needsUpdate=true}}return m};
  return{H,boshla(){n=0},
    // true: mashina yaqin, uni kadr oxirida tugat() chizadi
    qosh(d2,...a){if(d2>U2)return false;const e=L[n]??=[];e[0]=d2;e[1]=a;e[2]=a[0]+'/'+a[9]+'/'+a[6];n++;return true},
    // eng yaqinlari to'liq shaklga, ortiqchasi orqaga (yengil shaklga). Oldingi kadrda to'liq bo'lgani joyini osonlikcha bermaydi: chegarada miltillamasin
    tugat(yengil){if(!n&&!H.length)return;for(const o of H)o.band=0;const Q=L.slice(0,n);for(const e of Q){e[3]=H.find(o=>o.k==e[2]&&!o.band);if(e[3]){e[3].band=1;e[0]*=.7}}Q.sort((a,b)=>a[0]-b[0]);Q.forEach((e,i)=>{if(i>=son&&e[3])e[3].band=0});
      Q.forEach((e,i)=>{const[t,x,y,z,h,roll,col,on,brk,no]=e[1],o=i<son?e[3]||ol(t,col,no):null;if(!o)return yengil(e[1]);o.band=1;const m=o.m;if(o.k!=e[2]){o.k=e[2];m.position.set(x,y,z)}m.visible=true;qoy(m,x,y,z,h);if(!m.userData.qy){m.rotation.order='YZX';m.rotation.x=roll;m.rotation.z=0}m.userData.lights(!!on,!!brk,0,0)});
      for(const o of H)if(!o.band){o.k='';o.m.visible=false}}}}
