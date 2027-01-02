// Shahardagi qolgan svetoforlar (haqiqiy ko'chalar bilan solishtirib topilgan) va barcha svetoforlarni chizish
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {cv,tex,std} from './util.js';
import {glowTex} from './car.js';
import {SVETJ} from './oromjahon.js';
import {SVETO} from './oromgoh.js';
/* Guruhlar 12 dan boshlanadi. p: fazalarning yashil vaqti, s: [ko'cha, x, y, yo'nalish, faza]. y shimolga musbat.
   Yo'nalish 0: ikki tomonga bitta o'tish joyi (piyodalar svetofori) */
export const SVET=[
 {p:[24,13],s:[['A',-1394.3,-5.6,1,0],['B',-1484.9,5.6,1,0],['D',-1469.1,-12.6,1,1],['q112',-1399.3,12.7,-1,1]]},// Do'stlik
 {p:[24,13],s:[['O',-218.7,182,1,0],['O',-233.6,195.3,-1,0],['N',-212.5,207.5,-1,1]]},// Oromgox x Sanoat
 {p:[26,13],s:[['AW',1505.4,-543.9,1,0],['AE',1456,-556,1,0],['q44',1488.8,-516.3,1,1]]},// Amir Temur x Xamrox
 {p:[22,16],s:[['NN',1930.6,-746.8,1,0],['MW',1963.3,-740.3,1,1]]},// Nodira Namongoniy x Mashrab
 {p:[26,13],s:[['MW',2648.7,-421.5,1,0],['ME',2618,-437,1,0],['q20',2636.4,-402.8,-1,1]]},// Mashrab x Istiqlol
 {p:[24,13],s:[['q13',2739.5,-1284.1,1,0],['q14',2746.2,-1247.6,1,0],['q7',2760.7,-1270.1,1,1]]},// Navoiy x Boburshoh
 {p:[22,16],s:[['Y',497.3,-795.5,1,0],['X',462,-826,1,0],['I',490.7,-784.3,1,1]]},// Islom Karimov x Amir Temur
 {p:[24,12],s:[['q17',-2271,-707.9,1,0],['q18',-2300.3,-700.4,1,0],['q69',-2299,-712.2,-1,1]]},// Ququmboy shoh
 {p:[20,12,12],s:[['q51',-2445.5,-766.3,1,0],['q50',-2414.3,-787.5,1,0],['q67',-2424.5,-753.7,1,1],['q69',-2409.2,-766.1,1,2]]},// Hotira
 {p:[22,13],s:[['q21',-1690.6,-1440.2,1,0],['q59',-1718.2,-1460.2,1,0],['q18',-1714.3,-1436.3,1,1]]},// G'alaba x Ququmboy shoh
 {p:[20,17],s:[['q21',-2353.2,-1509.5,1,0],['q47',-2386.9,-1519.6,1,0],['q50',-2365.1,-1532.2,1,1],['q51',-2377,-1499.7,1,1]]},// G'alaba x Hotira
 {p:[22,15],s:[['q4',-1029.1,1373.3,1,0],['q5',-987.6,1392.3,1,0],['q53',-1007.5,1405.9,1,1],['q55',-1008.1,1360.4,1,1]]},// Shimoliy aylanma x Oromgox
 {p:[24,12],s:[['q33',-2953.4,1382.5,1,0],['q33',-2963,1403.8,-1,0],['q146',-2955.5,1407.5,-1,1]]},// G'irvonsoy
 {p:[22,12],s:[['q31',-3467.8,684.6,1,0],['q26',-3432.6,628.5,-1,0],['q165',-3452,646.8,1,1]]},// Ququmboy shoh g'arbi
 {p:[22,15],s:[['q52',2301.1,510.1,1,0],['q66',2291,422.4,1,0],['q41',2239.6,442.5,-1,1]]},// Go'zal x Manguberdi
 {p:[24,13],s:[['q44',2340.3,272.9,1,0],['q45',2307.3,247.5,1,0],['q60',2322.8,243.4,1,1]]},// Xamrox x Go'zal
 {p:[22,15],s:[['q44',2616.5,344.2,1,0],['q45',2583,322.9,1,0],['q20',2600.6,313.9,1,1]]},// Xamrox x Istiqlol
 {p:[24,12],s:[['q15',3017.1,487.3,1,0],['q16',3004.4,516.2,1,0],['q88',3025.1,508.1,-1,1]]},// Mamarasulov x G'uncha
 {p:[22,14],s:[['q15',3028.4,286.8,1,0],['q16',3015,318.6,1,0],['q45',2993.3,308.6,1,1]]},// Mamarasulov x Xamrox
 {p:[24,13],s:[['q41',1467.7,-118.4,1,0],['q41',1438.3,-129.1,-1,0],['q40',1447.8,-113,1,1]]},// Manguberdi x Kosonsoy
 {p:[24,13],s:[['q44',1597,-351.8,1,0],['q45',1589.2,-383,1,0],['q64',1581.1,-354.2,1,1]]},// Xamrox x Kosonsoy
 {p:[26,13],s:[['q24',4449,-95.6,1,0],['q25',4417.1,-119.1,1,0],['q123',4449.4,-124,1,1],['q152',4419.7,-95.7,-1,1]]},// Uychi x Majnunov
 {p:[24,14],s:[['q54',-366.6,-2020.3,1,0],['q56',-334.8,-2003.1,1,0],['q12',-362.6,-1997.5,1,1]]},// To'raqo'rg'on x G'irvonsoy
 {p:[26,12],s:[['q54',22.2,-1927.1,1,0],['q56',48.2,-1903.9,1,0],['q98',48.2,-1928.6,-1,1]]},// To'raqo'rg'on x Zarafshon
 ...[[['ME',2826.1,-457.3],['MW',2831.9,-441.8]],[['ME',2176,-576],['MW',2182,-565]],[['SE',2073.6,-1638.6],['SW',2071.4,-1625.9]],[['SE',1831.2,-1648.2],['SW',1829.2,-1634.2]],[['SE',1313.6,-1656.7],['SW',1314.5,-1641.3]],[['SE',931,-1661.1],['SW',932.4,-1648.1]],
  [['U',268.2,-925.3],['V',263.3,-911]],[['AE',827.2,-688.1],['AW',822.2,-674.2]],[['Q',490.2,-1199.5,0]],[['A',-4034.3,-1254.4],['B',-4033.5,-1270.3]],[['A',-3624.9,-970],['B',-3614.2,-978.3]],[['DS',-3668.1,-1421.8,0]],
  [['q13',2875.5,-1027.8],['q14',2866,-1021.6]],[['q6',3168.8,-1535.7],['q7',3175,-1524.7]],[['q6',3381.6,-1667.2],['q7',3388.1,-1655.7]],[['q6',3825.8,-1943.6],['q7',3832.5,-1932.8]],[['q6',4425.3,-2316.4],['q7',4432.7,-2304.5]],[['q6',4959,-2649.2],['q7',4966.3,-2638.4]],[['q24',5139.7,59.9],['q25',5140.4,48]],[['q11',-4547.7,1025.7,0]],[['q47',-2636.6,-1509.1],['q49',-2631.3,-1502]]].map(l=>({p:[26,10],s:l.map(([id,x,y,d=1])=>[id,x,y,d,0])})),
 {p:[24,13],s:[['q8',2910,-2205.9,1,0],['q9',2889,-2183.8,1,0],['q119',2883.5,-2198.8,1,1]]},// Marg'ilon x Fidoiy
 {p:[26,12],s:[['q7',4699.3,-2469.9,1,0],['q6',4665,-2465.7,1,0],['q124',4695.8,-2454.9,-1,1]]},// Boburshoh x G'ofur G'ulom
 {p:[26,12],s:[['q0',-2611,-2728.2,1,0],['q1',-2583.3,-2743.6,1,0],['q104',-2608,-2748.4,-1,1]]},// Janubiy aylanma x Do'stlik
 {p:[28,12],s:[['q45',1820,-146,1,0],['q44',1847,-103,1,0]]},// Xamrox x Zarqaynar (Zarqaynar ichki ko'cha: ikkinchi faza piyodalarga)
 {p:[26,14],s:[['q187',1502,1682,1,0],['q188',1546,1700.5,1,0],['q189',1534,1670.5,-1,1]]},// Shimoliy aylanma x Go'zal
 {p:[26,12],s:[['q187',1323,1668.5,1,0],['q188',1366,1681.5,1,0],['q190',1324,1707,-1,1]]},// Shimoliy aylanma x Balandarik
 {p:[20,19,14],s:[['A',-2666.5,-624.2,1,0,1],['B',-2711,-669.2,1,1],['q50',-2666,-657,1,2]]},// Islom Karimov x Xotira (Trastbank oldi)
 {p:[20,20,12],s:[['A',-4245.1,-1255.7,1,0,1],['B',-4262.3,-1266.5,1,1],['q321',-4251,-1240.5,-1,2]]},// Islom Karimov, Istiqlol mehmonxonasi oldi
 {p:[28,12],s:[['q52',1722,1416.3,0,0]]}];// shifoxona darvozasi oldidagi o'tish joyi
export const GR0=12;

/* ---------- Chizish ----------
   Ustunlar 1,5 km lik bo'laklarda bitta shakl, butun shahar chiroq va raqamlari yana bitta shakl: chizish buyrug'i juda kam. Chiroq yonganda faqat rangi va rasm o'rni yangilanadi */
SVET.push(...SVETJ,...SVETO);// Jahon bozori tomondagi svetoforlar
const KN=8,QT=4,rang=(G,c)=>{const n=G.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);G.setAttribute('color',new T.BufferAttribute(a,3));return G};
const CH=[[5,.06,.022],[5,2.1,.055],[.09,5,.95]],OCHIQ=CH.map(c=>c.map(v=>v*.006+.004)),RAQ=[[1,.024,.012],[1,.434,.012],[.019,1,.195]];
export function svetChiz(W,{scene,at,near}){
  const at_=tex(cv(512,256,g=>{g.fillStyle='#050505';g.fillRect(0,0,512,256);g.fillStyle='#fff';g.font='700 46px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<30;i++)g.fillText(i,i%KN*64+32,(i/KN|0)*64+35);g.beginPath();g.arc(30%KN*64+32,(30/KN|0)*64+32,27,0,7);g.fill()}),{clamp:1});
  const pM=std({vertexColors:true,roughness:.55,metalness:.35}),lM=new T.MeshBasicMaterial({map:at_,vertexColors:true}),POL=[.045,.052,.062],QUT=[.0036,.004,.0048],M=new T.Matrix4,USTUN=new Map,pos=[],nur=[],NU=6;let n=0;
  const katak=(uv,i,n)=>{const u=n%KN/KN,v=1-((n/KN|0)+1)/QT,e=.004;uv.set([u+e,v+e*2,u+1/KN-e,v+e*2,u+1/KN-e,v+1/QT-e*2,u+e,v+1/QT-e*2],i*8)};
  W.signals.forEach((g,k)=>{const r=g.r,h=r.hw;let p=null;for(const q of[1.2,-1,-3.5,-6,-9,-12]){const u=at(r,g.s+g.dir*q,g.dir*(h+.8));if(p&&near(u.x,u.z).d<.3)continue;const ok=near(u.x,u.z).d>=.3;p=u;if(ok)break}/* ustun yonidagi ko'cha asfaltiga tushsa, orqaroqqa suriladi */const a=Math.atan2(-g.dir*p.dz,g.dir*p.dx),al=Math.min(h*(r.one?1.25:.75),7),y0=W.hill?.(p.x,p.z)||0,c=Math.cos(a),s=Math.sin(a),J=(x,y,z)=>[p.x+x*c+z*s,y0+y,p.z-x*s+z*c];// +x = harakat yo'nalishi, chap = -z
    const k0=Math.floor(p.x/1500)+'_'+Math.floor(p.z/1500),US=USTUN.get(k0)??USTUN.set(k0,[]).get(k0),qo=(G,x,y,z,co)=>{US.push(rang(G.translate(x,y,z),co).applyMatrix4(M.makeRotationY(a).setPosition(p.x,y0,p.z)))};
    qo(new T.CylinderGeometry(.08,.11,6.2,NU+2,1,true),0,3.1,0,POL);qo(new T.CylinderGeometry(.05,.07,al,NU).rotateX(Math.PI/2),0,6,-al/2,POL);
    g.i0=n;for(const[z,y]of[[0,3.1],[-al+.3,5.9],[-al*.5,5.9]]){qo(new T.BoxGeometry(.24,1.02,.36),-.05,y,z,QUT);qo(new T.BoxGeometry(.2,.42,.42),-.05,y+.76,z,QUT);
      for(const[x,Y,w]of[[-.18,y+.31,.148],[-.18,y,.148],[-.18,y-.31,.148],[-.16,y+.76,.19]]){pos.push(...J(x,Y-w,z-w),...J(x,Y-w,z+w),...J(x,Y+w,z+w),...J(x,Y+w,z-w));n++}}
    g.pos=new T.Vector3(...J(0,5.9,-al*.5));g.nk=k;nur.push(...J(-.4,5.9,-al*.5))});
  for(const l of USTUN.values()){const m=new T.Mesh(mergeGeometries(l.splice(0)),pM);m.castShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
  const G=new T.BufferGeometry,I=[],UV=new T.BufferAttribute(new Float32Array(n*8),2),CO=new T.BufferAttribute(new Float32Array(n*12),3);for(let i=0;i<n;i++){I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);katak(UV.array,i,30)}UV.usage=CO.usage=T.DynamicDrawUsage;
  G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('uv',UV);G.setAttribute('color',CO);G.setIndex(I);{const l=new T.Mesh(G,lM);l.matrixAutoUpdate=false;l.frustumCulled=false;scene.add(l)}
  const nG=new T.BufferGeometry,nc=new T.BufferAttribute(new Float32Array(nur.length),3);nc.usage=T.DynamicDrawUsage;nG.setAttribute('position',new T.Float32BufferAttribute(nur,3));nG.setAttribute('color',nc);
  const nP=new T.Points(nG,new T.PointsMaterial({map:glowTex,size:2.6,vertexColors:true,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));nP.frustumCulled=false;scene.add(nP);
  const bo=(A,i,c)=>{for(let k=0;k<4;k++)A.set(c,i*12+k*3)};
  // st: 0 qizil, 1 sariq, 2 yashil; n: qolgan soniya
  return(g,st,n,yangi)=>{const C=CO.array;for(let b=0;b<3;b++){const i=g.i0+b*4;katak(UV.array,i+3,n);if(yangi){for(let k=0;k<3;k++)bo(C,i+k,k==st?CH[k]:OCHIQ[k]);bo(C,i+3,RAQ[st])}}UV.needsUpdate=true;if(yangi){CO.needsUpdate=true;nc.array.set(RAQ[st],g.nk*3);nc.needsUpdate=true}}}
