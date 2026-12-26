// Telefon, elektr skuter va velosiped (mualliflari CREDITS.md faylida)
import * as T from 'three';
import {std0 as std} from './util.js';
import {geo} from './models.js';
import TEL from './cars/tel.js';import SK from './cars/skuter.js';import VE from './cars/velo.js';
const mm=std({vertexColors:true,roughness:.45,metalness:.3,side:2}),scr=new T.MeshBasicMaterial({color:0x9fd0ff}),G={},g2=(k,o)=>G[k]??=geo(o).scale(2,2,2);
export function telefon(){const g=new T.Group(),a=new T.Mesh(g2('tel',TEL.g),mm);g.add(a);G.sc??=new T.PlaneGeometry(.062,.134).translate(0,0,.0088);g.add(new T.Mesh(G.sc,scr));g.visible=false;return g}
const sh=(o,l,w)=>{const m=new T.Mesh(G.sh??=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),SM??=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.scale.set(l,1,w);m.position.y=.015;o.add(m)};let SM;
const hl=std({color:0xffffff,emissive:0xfff2dc,emissiveIntensity:0}),tl=std({color:0x7d0a0c,emissive:0xff1410,emissiveIntensity:.4});
export const riderLights=on=>{hl.emissiveIntensity=on?5:0;tl.emissiveIntensity=on?3:.4};
const lamp=(o,x,y,m)=>{const b=new T.Mesh(G.lp??=new T.SphereGeometry(.022,8,6),m);b.position.set(x,y,0);o.add(b)};
export function skuter(){const o=new T.Group(),m=new T.Mesh(g2('sk',SK.g),mm);m.castShadow=true;o.add(m);sh(o,1.2,.3);lamp(o,.335,1.175,hl);lamp(o,-.59,.2,tl);o.userData={roll(){}};return o}
export function velosiped(){const o=new T.Group(),C=VE.c,add=(k,p=o)=>{const m=new T.Mesh(g2(k,VE[k]),mm);m.castShadow=k!='pl'&&k!='pr';p.add(m);return m};add('f');const wb=add('wb'),wf=add('wf'),cr=add('cr'),pl=add('pl'),pr=add('pr');wb.position.set(...C.wb,0);wf.position.set(...C.wf,0);cr.position.set(...C.cr,0);sh(o,1.6,.25);lamp(o,.40,.88,hl);lamp(o,-.66,.72,tl);
  const a0=Math.atan2(C.pl[1],C.pl[0]),R=Math.hypot(C.pl[0],C.pl[1]);
  o.userData={cr:a0,roll(d,ped){wb.rotation.z-=d/.325;wf.rotation.z-=d/.325;if(ped)this.cr-=d/.325/2.3;const f=this.cr;cr.rotation.z=f-a0;pl.position.set(C.cr[0]+Math.cos(f)*R,C.cr[1]+Math.sin(f)*R,C.pl[2]);pr.position.set(C.cr[0]-Math.cos(f)*R,C.cr[1]-Math.sin(f)*R,C.pr[2])}};o.userData.roll(0,1);return o}
