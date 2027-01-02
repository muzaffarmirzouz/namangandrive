// Yangi personajlar: jinsi kurtkali qiz, bej kostyumli qiz, tugun ko'targan buvi va bobo.
// Gavdasi cars/<nom>.bin, bo'yog'i rasm/<nom>*.webp; faqat so'ralganda yuklanadi. Buvi va boboning tuguni alohida: olib qo'yish mumkin
import * as T from 'three';
import {makePerson,gavda,rasmli} from './people.js';
import {std0 as std} from './util.js';
export const PERSONAJ=['jinsi','bej','buvi','bobo'];
const M=new Map,Y=new Map,H=new Map(PERSONAJ.map(n=>[n,new Set]));
const bin=async nom=>{const r=await fetch(new URL(`./cars/${nom}.bin`,import.meta.url));if(!r.ok)throw Error(nom+'.bin '+r.status);const b=await r.arrayBuffer(),n=new Uint32Array(b,0,1)[0],D=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));return{D,geo:gavda(D,b.slice(4+n))}};
const rasm=nom=>new Promise((ok,yoq)=>{setTimeout(()=>yoq(Error(nom+'.webp')),25000);rasmli(nom,ok)});
async function ol(nom,tay){const tg=nom=='buvi'||nom=='bobo',[g,map,t,tm]=await Promise.all([bin(nom),rasm(nom),tg&&bin(nom+'_tugun'),tg&&rasm(nom+'_tugun')]);tay?.(map);if(tm)tay?.(tm);
  return{joints:g.D.joints,G:g.D.G,yb:g.D.yb,tut:g.D.tut,geo:g.geo,mat:std({map,roughness:.84,side:2}),tg:t&&{geo:t.geo,mat:std({map:tm,roughness:.9,side:2})}}}
/** Oldindan yuklash. tay - rasmni videokartaga oldindan o'tkazadigan ish. Yuklanmasa false qaytadi, keyingi chaqiruvda qayta uriniladi */
export const personajOl=(nom,tay)=>M.has(nom)?Promise.resolve(true):Y.get(nom)||(Y.set(nom,ol(nom,tay).then(m=>{M.set(nom,m);Y.delete(nom);for(const o of H.get(nom))kiy(o,m);return true},e=>{console.warn(e);Y.delete(nom);return false})),Y.get(nom));
// Tugun bilan: qo'l pastda, tugun tik osiladi. O'tirganda yonida yerda turadi, qo'l band bo'ladigan harakatda ko'rinmaydi
const TIK=new Set(['idle','walk','tingla','gap','tik']),ERDA=new Set(['sit','type','type2','coffee']),q1=new T.Quaternion,q2=new T.Quaternion,ZE=['Hips','Spine','Spine1','Spine2','RightShoulder','RightArm','RightForeArm','RightHand'];
function kiy(o,m){if(o.userData.ich)return;const i=makePerson({tana:m}),J=i.userData,u=o.userData,g=i.children[0];J.nb=1;J.tirik=1;u.ich=i;o.add(i);u.uzoq=v=>{g.geometry=v?m.geo.userData.uzoq:m.geo};
  if(m.tg){const t=new T.Mesh(m.tg.geo,m.tg.mat),b=n=>J.bones.find(x=>x.name==n),Z=ZE.map(b),[,,,,,A,F,Q]=Z,p=J.pose;t.castShadow=true;t.userData.keep=1;u.tg=t;i.add(t);
    J.pose=(mode,v,dt)=>{p(mode,v,dt);const bor=u.bog!==0,tik=TIK.has(mode),er=ERDA.has(mode);t.visible=bor&&(tik||er);if(!t.visible)return;
      if(er){t.position.set(.16,.305,.40);t.rotation.set(0,.5,0);return}
      // yuk ko'targan qo'l kam tebranadi va gavdadan biroz chetroq turadi
      A.rotation.set((90-27)*Math.PI/180,0,A.rotation.z*.4);F.quaternion.slerp(q1.identity(),.75);
      g.updateWorldMatrix(true,false);for(const x of Z)x.updateWorldMatrix(false,false);
      t.position.set(...m.tut).applyMatrix4(Q.matrixWorld);i.worldToLocal(t.position);t.position.y+=.012;t.position.z+=.03;t.position.x+=.02;t.rotation.set(0,0,A.rotation.z*.3)}}
  J.pose(u.ps||'idle',u.pv||0,1)}
/** Personaj yasash, old tomoni +x. Ichi yuklanguncha bo'sh turadi. userData: pose(harakat,tezlik,dt), tugun(0|1), uzoq(0|1), tash() */
export function makePersonaj(nom){const o=new T.Group,u=o.userData;u.nom=nom;u.ps='idle';u.pv=0;u.pose=(m,v,dt)=>{u.ps=m;u.pv=v;u.ich?.userData.pose(m,v,dt)};u.tugun=v=>{u.bog=v?1:0};u.uzoq=()=>{};
  u.tash=()=>{H.get(nom).delete(o);const i=u.ich;if(i){u.ich=null;o.remove(i);i.traverse(m=>m.skeleton?.dispose())}};
  H.get(nom).add(o);const m=M.get(nom);if(m)kiy(o,m);else personajOl(nom);return o}
/** Hech kim qolmagan personajning gavdasi va rasmini xotiradan bo'shatadi */
export function personajBosh(nom){const m=M.get(nom);if(!m||H.get(nom).size)return;M.delete(nom);for(const x of[m,m.tg])if(x){x.geo.userData.uzoq?.dispose();x.geo.dispose();x.mat.map.dispose();x.mat.map.image=null;x.mat.dispose()}}
