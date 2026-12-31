// MOON guruhi: qochgan yoki odam urib ketgan haydovchini ushlaydigan xodimlar.
// Gavdasi (cars/moon.bin) va bo'yog'i (rasm/moon*.webp) faqat quvish boshlanganda yuklanadi, ish tugagach xotiradan butunlay bo'shatiladi
import * as T from 'three';
import {makePerson,gavda,rasmli} from './people.js';
import {std0 as std} from './util.js';
const H=[];let M=null,Y=null,X=0,bosh=0,ZM=null;
const yech=o=>{const i=o.userData.ich;if(!i)return;o.userData.ich=null;o.remove(i);i.traverse(m=>{m.skeleton?.dispose();if(m.isMesh&&!m.isSkinnedMesh)m.geometry.dispose()})};
const kiy=(o,i)=>{yech(o);i.userData.nb=1;o.userData.ich=i;o.add(i);i.userData.pose(o.userData.ps||'idle',0,1)};
async function ol(tay){const r=await fetch('./cars/moon.bin');if(!r.ok)throw Error('moon.bin '+r.status);const b=await r.arrayBuffer(),n=new Uint32Array(b,0,1)[0],D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  const map=await new Promise(ok=>rasmli('moon',ok));tay?.(map);return{joints:D.joints,G:D.G,yb:D.yb,geo:gavda(D,b.slice(4+n)),mat:std({map,roughness:.86,side:2})}}
/** Kerak bo'lsa yuklaydi. tay - rasmni videokartaga oldindan o'tkazadi */
export function moonOl(tay){bosh=0;if(M||Y||performance.now()<X)return;Y=ol(tay).then(m=>{M=m;Y=null;for(const o of H)kiy(o,makePerson({tana:M}))}).catch(e=>{console.warn(e);Y=null;X=performance.now()+4000})}
export const moonTay=()=>!!M;
/** Internet uzilib, gavda kelmagan bo'lsa: YPX gavdasi to'q kiyimda. Sahna to'xtab qolmaydi */
export function moonZaxira(){if(M)return;for(const o of H)if(!o.userData.ich){const i=makePerson({ypx:1});i.traverse(m=>{if(m.isSkinnedMesh){m.material=ZM??=std({map:m.material.map,color:'#2b2d33',roughness:.86,side:2})}});kiy(o,i)}}
/** Hech kimga kerak bo'lmay qolsa (soniyada bir chaqiriladi, 12 soniyadan keyin) hammasini bo'shatadi */
export function moonKerak(k){if(k){bosh=0;return}if(!M&&!H.some(o=>o.userData.ich)||++bosh<12)return;for(const o of H)yech(o);if(M){M.geo.userData.uzoq?.dispose();M.geo.dispose();M.mat.map.dispose();M.mat.map.image=null;M.mat.dispose();M=null}bosh=0}
/** old tomoni +x. Ichi yuklanguncha bo'sh turadi */
export function makeMoon(){const o=new T.Group,u=o.userData;u.moon=1;u.ps='idle';u.pv=0;u.nb=1;u.pose=(m,v,dt)=>{u.ps=m;u.pv=v;u.ich?.userData.pose(m,v,dt)};H.push(o);if(M)kiy(o,makePerson({tana:M}));return o}
