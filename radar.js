// Svetoforlardagi tezlik va qizil chiroq kameralari: ferma ustida kameralar, tagida yoritgichlar
import * as T from 'three';
import {std} from './util.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const C=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const box=(w,h,d,x,y,z,c)=>C(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
const rod=(a,b,r,c)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const m=A.add(B).multiplyScalar(.5);return C(g.translate(m.x,m.y,m.z),c)};
export function buildRadars(W,{scene,at,near}){
  const ST='#aeb3b6',WH='#e4e6e6',DK='#17191c',mm=std({vertexColors:true,roughness:.5,metalness:.35}),red=new T.MeshBasicMaterial({color:new T.Color(3.2,.12,.08)}),pan=new T.MeshStandardMaterial({color:0xe9ecee,emissive:0xf3f6ff,emissiveIntensity:.35,roughness:.4}),GE=new Map();
  // +x harakat yo'nalishi, kameralar kelayotgan mashinaga (-x) qaraydi, ferma -z tomonga cho'zilgan
  const geo=L=>{if(GE.has(L))return GE.get(L);const g=[],Y=6.5,y2=Y+.42;g.push(C(new T.CylinderGeometry(.12,.17,7.2,12).translate(0,3.6,0),ST),box(.62,.07,.62,0,.04,0,ST),box(.42,.55,.42,0,.3,0,ST),box(.34,.6,.34,0,Y+.2,0,ST),C(new T.CylinderGeometry(.018,.018,1.1,6).translate(0,7.7,0),ST));
    for(const[x,z]of[[.25,.25],[-.25,.25],[.25,-.25],[-.25,-.25]])g.push(C(new T.CylinderGeometry(.03,.03,.12,6).translate(x,.12,z),DK));
    for(const x of[-.16,.16])for(const y of[Y,y2])g.push(rod([x,y,0],[x,y,-L],.034,ST));const n=Math.round(L/.62);for(let i=0;i<=n;i++){const z=-L*i/n,z2=-L*(i+1)/n;for(const x of[-.16,.16]){g.push(rod([x,Y,z],[x,y2,z],.02,ST));if(i<n)g.push(rod([x,i%2?Y:y2,z],[x,i%2?y2:Y,z2],.02,ST))}g.push(rod([-.16,Y,z],[.16,Y,z],.018,ST))}
    g.push(rod([0,Y-1.5,0],[0,Y,-1.5],.05,ST));g.push(box(.30,.62,.42,-.02,3.9,.02,WH),box(.34,.95,.50,-.04,2.35,.02,WH),box(.02,.80,.38,-.22,2.35,.02,'#c9cdd0'),box(.03,.05,.05,-.24,2.4,-.12,DK));
    const R=[],P=[];const S=L>5.6?[-.30*L,-.62*L,-.94*L]:[-.42*L,-.92*L];for(const z0 of S){for(const e of[-.27,.27]){const z=z0+e;g.push(rod([0,y2,z],[0,y2+.16,z],.025,ST),box(.44,.22,.21,-.05,y2+.29,z,WH),box(.52,.03,.27,-.08,y2+.415,z,'#cfd3d5'),box(.03,.16,.16,-.285,y2+.285,z,DK),C(new T.CylinderGeometry(.052,.052,.03,14).rotateZ(Math.PI/2).translate(-.305,y2+.285,z),'#27435f'))}
      g.push(rod([0,Y,z0],[0,Y-.10,z0],.03,ST),box(.10,.52,.60,.03,Y-.36,z0+.1,'#8d9396'),box(.14,.30,.20,0,Y-.30,z0+.56,WH));P.push(new T.BoxGeometry(.02,.46,.54).translate(-.035,Y-.36,z0+.1));
      for(let i=0;i<12;i++){const a=i*.5236,r=i%2?.085:.045;R.push(new T.SphereGeometry(.017,5,4).translate(-.06,Y-.30+Math.sin(a)*r,z0-.36+Math.cos(a)*r))}g.push(box(.08,.26,.26,.0,Y-.30,z0-.36,DK))}
    const o=[mergeGeometries(g),mergeGeometries(R),mergeGeometries(P)];GE.set(L,o);return o};
  const fl=new T.SpriteMaterial({color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});W.radars=[];
  for(const g of W.signals){if(g.g==10||g.g>11)continue;const r=g.r,d=g.dir;let s=0,p=null;for(const k of[17,22,28,13,36,46]){const q=g.s-d*k;if(q<4||q>r.len-4)continue;const a=at(r,q,d*(r.hw+.95));if(a.e>.05||near(a.x,a.z,r.id).d<.7||W.bstops?.some(b=>Math.hypot(b.x-a.x,b.z-a.z)<7))continue;s=q;p=a;break}if(!p)continue;
    const L=Math.round(Math.min(r.one?r.w-.6:r.hw+.2,10.5)),G=new T.Group(),[a,b,c]=geo(L);G.position.set(p.x,.12,p.z);G.rotation.y=Math.atan2(-d*p.dz,d*p.dx);const m=new T.Mesh(a,mm);m.castShadow=true;G.add(m,new T.Mesh(b,red),new T.Mesh(c,pan));G.updateMatrixWorld();G.children.forEach(o=>{o.matrixAutoUpdate=false});G.matrixAutoUpdate=false;scene.add(G);W.trees.push([p.x,p.z]);
    W.radars.push({r,s,dir:d,g,x:p.x,z:p.z,G,L,a:G.rotation.y})}}
