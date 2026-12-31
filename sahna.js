// Birga o'ynash: militsiya sahnasini do'stlarga uzatish (kimlar, qayerda, qaysi holatda)
import {makeCar,makeTow} from './car.js';
import {makePerson,makeHero} from './people.js';
import {makeMoon} from './moon.js';
import {makeAmb} from './tezyordam.js';
import {makeTahoe} from './karvon.js';
import * as T from 'three';
export const POZ=['idle','walk','stop','salute','write','photo','wave','point','hold','cuff','kneel','prone','sit','type','beg','lie','fall','taslim','och','tort','qayirt','bosh','tortil','qayir'];
// 0 Gentra YPX, 1 Malibu YPX, 2 xodim, 3 qahramon, 4 tez yordam, 5 shifokor, 6 evakuator, 7 Tahoe, 8 MOON (tarmoqda 2-tur bo'lib, 36 va 37-o'rinda keladi: eski nusxadagi o'yinchi YPX xodimini ko'radi)
export function yarat(k,scene){let m;if(k<2)m=makeCar(k?'malibu':'gentra',0xf4f5f3,{police:true});else if(k==2)m=makePerson({ypx:1});else if(k==8)m=makeMoon();else if(k==3)m=makeHero();else if(k==4){m=makeAmb();m.visible=false;m.userData.kut()}else if(k==5)m=makePerson({top:'#d7edf0',pants:'#1f5f73',skin:'#c99570'});else if(k==6)m=makeTow();else{m=new T.Group();makeTahoe().then(t=>{m.add(t);const u=t.userData;Object.assign(m.userData,{ax:u.ax,r:u.r,lights:u.lights})}).catch(()=>{})}scene.add(m);return m}
// mashinada gavda holati o'rnida ochiq eshiklar ketadi: 1 - FL, 2 - FR, 4 - RL, 8 - RR
const r2=v=>Math.round(v*100)/100;
export const aktyor=(sl,k,m,v)=>{const u=m.userData;return[sl,k,r2(m.position.x),r2(m.position.z),r2(m.position.y),r2(Math.atan2(Math.sin(-m.rotation.y),Math.cos(-m.rotation.y))),r2(m.rotation.z),u.pose?Math.max(0,POZ.indexOf(u.ps)):u.eb||0,r2(v??(u.pose&&/walk|cuff|hold|taslim|tortil|qayir/.test(u.ps)?u.pv||0:0))]};
