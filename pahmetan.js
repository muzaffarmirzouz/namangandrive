// Pahlavon chorrahasidagi metan: G'irvonsoy ko'chasida, ROYAL uyining chap yonida, zinadan GTA moyka tomonga ketishda o'ng qo'lda.
// O'rni xaritadan, ko'rinishi suratlarga qarab o'zimiz chizgan o'xshatma: chetlari dumaloq qizil soyabon, qizil-ko'k ustunlar, g'ishtin bino, oldida archa butalar.
import * as T from 'three';
import {std,cv,tex} from './util.js';
import {word} from './joylar.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const OLD=21,X0=-2195.5,Y0=99;
export const planPahMetan=({R,at,S})=>{const r=R.GN,s=S('GN',X0,Y0),a=at(r,s,r.hw+OLD);return{t:'metan',ro:1,x:a.x,z:a.z,a:Math.atan2(a.dz,-a.dx),r:'GN',s,sd:1}};
// hovli o'rni: uy tushmaydi, adir ham shu yerda tekislanadi
export const pahMetanFix=({R,at,S})=>{const r=R.GN,s=S('GN',X0,Y0);return[-36,-24,-12,0,12,24,34].flatMap(k=>[13,27,37].map(o=>{const a=at(r,s-k,r.hw+o);return{x:a.x,z:a.z,r:o>30?8:12}}))};
// chorrahaning zapravka qarshisidagi burchagi: haqiqatda ochiq tekis joy, Islom Karimov ko'chasidan zapravka ko'rinib turadi (adir.js) [x, z, r]
export const OCHIQ=[[-2140,-20,28],[-2170,15,34],[-2195,-35,42],[-2205,50,36]];
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);return g};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=12)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
// +z yo'l tomon, mashinalar +x dan kirib -x dan chiqadi. Qatorlar: z=8.2, 2.6, -3, -8.6 (shoxobcha.js)
export function buildPahMetan(W,s,b,{lampM,lampAt,signs,low}){
  W.words??=[];b.floor(68,34,2);const q={},P=(m,...G)=>(q[m]??=[]).push(...G.map(nq));
  const M={oq:std({color:0xf1f0eb,roughness:.5}),qizil:std({color:0xc4161c,roughness:.38}),kok:std({color:0x1c4bb0,roughness:.42}),qorak:std({color:0x1a3377,roughness:.42}),kul:std({color:0x9da3a8,roughness:.5,metalness:.4}),qora:std({color:0x1d2025,roughness:.5,metalness:.2}),gisht:std({color:0x9c5a44,roughness:.88}),beton:std({color:0xb8b6ae,roughness:.9}),may:std({color:0x56702f,roughness:1},{sn:1}),archa:std({color:0x45652a,roughness:1,flatShading:true},{sn:1}),nur:lampM,
    ekran:W.evScr??=new T.MeshStandardMaterial({color:0x06140d,emissive:0x35ff9a,emissiveIntensity:1.6}),oyna:W.shopGlass??=new T.MeshStandardMaterial({color:0x0d1a22,roughness:.08,emissive:0xffe2b0,emissiveIntensity:.8})};
  /* ---- soyabon: ko'chaga tor tomoni qaragan, x -12.5..1.5, z -11.4..10.8, cheti dumaloq qizil ---- */
  const CX=-5.5,CZ=-.3,hw=6.15,hd=10.3,R=.85,Y=6.05,n=low?8:12;
  P('oq',box(hw*2,.5,hd*2,CX,Y-.72,CZ));P('kul',box(hw*2,.2,hd*2,CX,Y+.5,CZ));
  for(const e of[-1,1]){P('qizil',new T.CylinderGeometry(R,R,hw*2,n,1,true).rotateZ(Math.PI/2).translate(CX,Y,CZ+e*hd),new T.CylinderGeometry(R,R,hd*2,n,1,true).rotateX(Math.PI/2).translate(CX+e*hw,Y,CZ));for(const f of[-1,1])P('qizil',new T.SphereGeometry(R,n,low?6:8).translate(CX+e*hw,Y,CZ+f*hd))}
  // oq yozuv taxtasi faqat yo'l tomonda
  const ZF=CZ+hd+R;P('oq',box(9.6,1.74,.3,CX,Y-.87,ZF-.02));
  for(const x of[-9.2,-1.8])for(const z of[8.2,2.6,-3,-8.6])P('nur',box(1.7,.06,.6,x,Y-.77,z));
  /* ---- orolchalar: juft ustunlar (tepasi qizil, pasti ko'k) va quyish apparatlari ---- */
  for(const z of[5.4,-.2,-5.8]){P('beton',box(14.4,.2,1.1,CX,0,z));P('oq',box(14.5,.08,1.2,CX,.11,z));
    for(const x of[-11.4,.4])for(const e of[-.5,.5]){P('qizil',box(.6,3.5,.6,x+e,1.9,z));P('kok',box(.64,1.75,.64,x+e,.19,z))}
    for(const x of[-9.4,-1.6]){P('oq',box(.82,1.95,.56,x,.2,z));P('qizil',box(.86,.36,.6,x,1.95,z));P('kok',box(.86,.5,.6,x,.2,z));P('ekran',box(.5,.3,.6,x,1.5,z));
      for(const e of[-1,1])P('qora',new T.TubeGeometry(new T.CatmullRomCurve3([[.34,1.75,.3],[.66,1.1,.54],[.48,.5,.5],[.12,1.05,.32]].map(([u,y,v])=>new T.Vector3(x+u,y,z+e*v))),low?6:10,.024,low?4:5))}
    b.col(CX,z,7.2,.42,1.6);for(const x of[-11.4,.4])b.col(x,z,.85,.33,5)}
  /* ---- orqa o'ngda g'ishtin bino, ko'k ayvonli ---- */
  const KX=8;P('gisht',box(20,3.5,5.4,KX,0,-16));P('kul',box(20.4,.22,5.8,KX,3.5,-16));P('kok',new T.CylinderGeometry(.5,.5,20.6,n).rotateZ(Math.PI/2).translate(KX,3.3,-13.05),box(20.6,.1,1.1,KX,2.85,-12.95));P('oq',box(20.1,.35,5.5,KX,0,-16));b.col(KX,-16,10,2.8,4);
  for(let i=0;i<6;i++){const x=KX-8+i*3.2,d=i==2;P('oq',box(d?1.5:1.9,d?2.5:1.6,.1,x,d?.1:.95,-13.27));P('oyna',box(d?1.26:1.66,d?2.3:1.36,.08,x,d?.14:1.07,-13.22))}
  // orqa chapda ko'k tomli oq omborxona
  {const A=.28,t=g=>g.rotateY(-.1).translate(-19,0,-17.8);P('oq',t(box(13,3,5.6,0,0,0)));for(const e of[-1,1])P('kok',t(new T.BoxGeometry(13.8,.12,3.3).rotateX(e*A).translate(0,3.35,e*1.52)));P('oq',t(new T.CylinderGeometry(.01,3.2,.85,4,1).rotateY(Math.PI/4).scale(2.85,1,1.2).translate(0,3.32,0)));for(const x of[-4,0,4])P('oyna',t(box(1.5,1.1,.08,x,1.2,2.82)));b.col(-19,-17.8,6.6,2.9,4)}
  /* ---- yo'l tomon: ko'cha bo'ylab oq bordyurli ikki qator maysa, orasi beton yo'lka ---- */
  {const E=s.yo.E,U0=-21,U1=21.2,N=14,V={may:[],beton:[]},p=(u,o,y)=>{const[x,z]=E(u,o);return[x,y,z]};
    const yuz=(m,o0,o1,y,U0,U1)=>{for(let i=0;i<N;i++){const a=U0+(U1-U0)*i/N,c=U0+(U1-U0)*(i+1)/N,A=p(a,o0,y),B=p(c,o0,y),C=p(c,o1,y),D=p(a,o1,y);V[m].push(...A,...B,...C,...A,...C,...D)}};
    const bord=(u0,o0,u1,o1)=>{const A=E(u0,o0),B=E(u1,o1),L=Math.hypot(B[0]-A[0],B[1]-A[1]);P('oq',new T.BoxGeometry(L+.12,.3,.2).rotateY(-Math.atan2(B[1]-A[1],B[0]-A[0])).translate((A[0]+B[0])/2,.12,(A[1]+B[1])/2))};
    const I0=-23.9,I1=23.7;/* ichki qator uzunroq: yo'lak og'zi ichkariga torayadi */yuz('may',.2,3.9,.215,U0,U1);yuz('beton',3.9,5,.205,I0,I1);yuz('may',5,7.7,.2,I0,I1);
    for(const[o,a,c]of[[.14,U0,U1],[3.9,U0,U1],[5,I0,I1],[7.7,I0,I1]])for(let i=0;i<N;i+=2)bord(a+(c-a)*i/N,o,a+(c-a)*(i+2)/N,o);for(const u of[U0,U1])bord(u,.14,u,3.9);for(const u of[I0,I1])bord(u,5,u,7.7);
    for(const m in V){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V[m],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(V[m].length/3*2),2));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const q=V[m];for(let i=0;i<q.length;i+=9)for(let k=0;k<3;k++){const t=q[i+3+k];q[i+3+k]=q[i+6+k];q[i+6+k]=t}g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.computeVertexNormals()}P(m,g)}
    // kesilgan archalar: [ko'cha bo'ylab, yo'l chetidan, bo'yi]
    const L=new T.LatheGeometry([[.62,0],[.95,.4],[1,1.1],[.88,2],[.6,2.8],[.28,3.3],[0,3.5]].map(q=>new T.Vector2(...q)),low?7:10);
    for(const[u,o,k]of[[-19,6.4,.72],[-13.5,2.3,.78],[-8,6.4,.78],[-4.2,2.2,.95],[-2.8,6.3,.9],[4,6.3,.84],[10.8,2.3,1],[17.5,2.2,.95]]){const[x,z]=E(u,o);P('archa',L.clone().scale(k,k,k).rotateY(u).translate(x,.18,z));b.col(x,z,.6*k,.6*k,3)}
    for(const[u,o]of[[-10.5,2.4],[1,6.4],[7.4,6.4],[14.2,2.2],[20,2.4]]){const[x,z]=E(u,o);P('archa',new T.IcosahedronGeometry(.5,low?0:1).scale(1.2,.8,1.1).translate(x,.45,z))}
    // gulli temir ustunlar
    for(const u0 of[-11.5,14.5]){const[X,Z]=E(u0,6.3);for(let i=-3;i<=3;i++){const a=i*.3,l=2-.12*i*i,x=X+Math.sin(a)*l,y=.2+Math.cos(a)*l;P(i%3?i%2?'qizil':'oq':'kok',new T.CylinderGeometry(.04,.04,l,5).translate(0,l/2,0).rotateZ(-a).translate(X,.2,Z));P('qizil',new T.IcosahedronGeometry(.17,0).translate(x,y,Z));P('archa',new T.IcosahedronGeometry(.2,0).translate(x,y-.16,Z))}}}
  // narx ustuni: kirish oldida, chorraha tomondan kelayotganlarga qaraydi
  const[NX,NZ]=s.yo.E(20,4.5);P('qorak',box(.5,6.4,2.5,NX,0,NZ));b.col(NX,NZ,.3,1.25,6);
  for(const k in q){const o=b.add(mergeGeometries(q[k].splice(0)),M[k],0,0,0,!/nur|ekran|oyna|may/.test(k));o.receiveShadow=k!='nur'}
  /* ---- yozuvlar ---- */
  const m=word('METAN',{w:9.2,h:1.56,fg:'#1747ad',bg:'#f4f3ee',em:.55,font:'italic 900 225px "Arial Black",Arial,sans-serif'});W.words.push(m.material);b.add(m,0,CX,Y,ZF+.14,0);
  const nm=new T.MeshStandardMaterial({map:tex(cv(256,640,(g,w,h)=>{g.fillStyle='#1a3377';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';const y=(t,Y,f,c='#fff')=>{g.fillStyle=c;g.font=`800 ${f}px Arial,sans-serif`;g.fillText(t,w/2,Y,w*.86)};/* oq tomchi belgisi */g.fillStyle='#fff';g.beginPath();g.moveTo(w/2,14);g.bezierCurveTo(w/2+14,38,w/2+27,50,w/2+27,68);g.arc(w/2,68,27,0,Math.PI);g.bezierCurveTo(w/2-27,50,w/2-14,38,w/2,14);g.fill();y('METAN',h*.205,58);for(const[t,k,f]of[['1 m³',.33,54],['5 200',.48,84],['so‘m',.63,50],['24/24',.78,56]]){g.fillStyle='#c4161c';g.fillRect(22,h*(k-.065),w-44,h*.13);y(t,h*k+3,f)}}),{clamp:1}),emissive:0xffffff,emissiveIntensity:1.1,roughness:.4});nm.emissiveMap=nm.map;signs.push(nm);
  for(const e of[1,-1]){const o=new T.Mesh(new T.PlaneGeometry(2.4,6),nm);b.add(o,0,NX+e*.27,3.3,NZ,0);o.rotation.y=e*Math.PI/2}
  for(const x of[-10,0])lampAt(b,x,0,15,[1,.96,.9]);lampAt(b,10,-10,11,[1,.96,.9]);lampAt(b,24,8,14,[1,.96,.9]);lampAt(b,-25,6,12,[1,.96,.9])}
