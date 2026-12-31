// Chorsu atrofi: mehmonxona yonidagi park, ro'paradagi avtobus stoyankasi, avtoturargohlar va halqalar ichidagi daraxtzor.
// Joylashuvi sun'iy yo'ldosh xaritasiga qarab olingan, hammasi o'zimiz chizgan.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {parkedCars} from './car.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g},PI=Math.PI;
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=18)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
// park chegarasi (x sharq, y shimol)
export const CPARK=[3108,-538,3156,-503,3290,-418,3304,-424,3346,-482,3330,-490,3302,-507,3239,-546,3186,-579,3141,-585];
const inP=(P,x,y)=>{let r=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if((P[i+1]>y)!=(P[j+1]>y)&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])r=!r;return r};
// stoyanka o'qi: u uy bo'ylab, v yo'l tomonga
const S0=[3214,-368],SU=[.846,.533],SN=[.533,-.846],SL=(u,v)=>[S0[0]+u*SU[0]+v*SN[0],S0[1]+u*SU[1]+v*SN[1]],SA=Math.atan2(.533,.846);
const LOTH=[3357,-431,62,32,.54];// mehmonxona orqasidagi avtoturargoh
export function planYon(R){const F=[];for(let x=3112;x<3346;x+=13)for(let y=-582;y<-410;y+=13)if(inP(CPARK,x,y))F.push({x,z:-y,r:11});
  for(let u=-62;u<=62;u+=12)for(const v of[17,31])F.push({x:SL(u,v)[0],z:-SL(u,v)[1],r:9});
  for(let x=2575;x<=2651;x+=19)for(let y=-722;y<=-536;y+=19)F.push({x,z:-y,r:15});
  for(const id of['L2','L3','L4','L5'])for(const[i,p]of R[id].pts.entries())if(i%5==0)F.push({x:p.x,z:p.z,r:15});
  for(const u of[-22,-8,8,22])F.push({x:LOTH[0]+u*Math.cos(LOTH[4]),z:-LOTH[1]-u*Math.sin(LOTH[4]),r:15});return F}
export function buildYon(W,{scene,near,paver,R,lowQ}){const G=new T.Group();scene.add(G);const r=rng(311),q={},P=(m,...a)=>{(q[m]??=[]).push(...a)};
  const M={lawn:std({map:tex(cv(512,512,g=>{const q=rng(12);g.fillStyle='#5a6f3c';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const v=q();g.strokeStyle=v<.4?'rgba(48,66,28,.5)':v<.8?'rgba(112,134,72,.45)':'rgba(150,146,92,.35)';g.lineWidth=1.4;const x=q()*512,y=q()*512;g.beginPath();g.moveTo(x,y);g.lineTo(x+q()*6-3,y-4-q()*8);g.stroke()}})),roughness:1},{gr:1}),pave:std({map:paver,roughness:.75},{wet:1}),red:std({color:0xa4604a,roughness:.9}),stone:std({color:0xcfc8b8,roughness:.8}),asp:std({color:0x3a3a3a,roughness:.95},{wet:1}),line:std({color:0xe8e8e4,roughness:.8}),steel:std({color:0x8d979c,roughness:.4,metalness:.6}),white:std({color:0xefece4,roughness:.6}),water:std({color:0x2a93b8,roughness:.1,metalness:.2}),green:std({color:0x2f6b4a,roughness:.6}),iron:std({color:0x23262a,roughness:.55,metalness:.4})};
  for(const[k,f]of[['lawn',2],['asp',2],['pave',1],['red',1]]){M[k].polygonOffset=true;M[k].polygonOffsetFactor=M[k].polygonOffsetUnits=f}
  const poly=(m,L,y)=>{const s=new T.Shape();for(let i=0;i<L.length;i+=2)i?s.lineTo(L[i],L[i+1]):s.moveTo(L[i],L[i+1]);const g=new T.ShapeGeometry(s).rotateX(-PI/2).translate(0,y,0),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/4,p.getZ(i)/4);P(m,g)};
  const strip=(m,a,b,w,y)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w/2,ny=dx/l*w/2;poly(m,[a[0]+nx,a[1]+ny,a[0]-nx,a[1]-ny,b[0]-nx,b[1]-ny,b[0]+nx,b[1]+ny],y)};
  const lamp=(x,y,h=4)=>{P('iron',cyl(.05,.08,h,x,0,-y,8));P('white',new T.SphereGeometry(.24,10,8).translate(x,h+.15,-y));W.lamps.push({x,z:-y,c:[1,.87,.66],r:13,hide:1,y:h})};
  const tree=(x,y,k,s)=>{if(near(x,-y).d>2.6&&!W.bNear(x,-y).some(c=>{const e=x-c.x,f=-y-c.z;return Math.abs(e*c.c-f*c.s)<c.w+1.5&&Math.abs(e*c.s+f*c.c)<c.d+1.5}))W.moreTrees.push([x,-y,k,s])};
  /* --- Park --- */
  {poly('lawn',CPARK,.02);poly('lawn',[3110,-532.5,3152,-496,3286,-411.5,3290,-418,3156,-503,3108,-538],.018);const paths=[[[3156,-503],[3205,-566]],[[3205,-473],[3254,-538]],[[3250,-444],[3300,-508]],[[3122,-553],[3322,-428]],[[3150,-581],[3335,-468]],[[3108,-538],[3141,-585]]],on=(x,y,m)=>paths.some(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<m});
   for(const[a,b]of paths)strip('pave',a,b,4.2,.045);strip('pave',[3297,-416],[3342,-484],15,.05);// mehmonxona yonidagi keng xiyobon
   // sakkiz qirrali favvora maydoni
   const C=[3137,-556],oc=(R0,n=8)=>Array.from({length:n},(_,i)=>[C[0]+Math.cos(i*2*PI/n+.4)*R0,C[1]+Math.sin(i*2*PI/n+.4)*R0]).flat();poly('red',oc(14),.055);P('stone',cyl(4.6,4.9,.55,C[0],0,-C[1],8));P('water',cyl(4.1,4.1,.05,C[0],.5,-C[1],8));P('stone',cyl(.5,.8,1.6,C[0],.4,-C[1],12),cyl(1.4,.4,.35,C[0],2,-C[1],16));W.bAdd({x:C[0],z:-C[1],w:4,d:4,c:1,s:0,h:1});for(let i=0;i<8;i++)lamp(C[0]+Math.cos(i*PI/4)*12.5,C[1]+Math.sin(i*PI/4)*12.5,3.2);
   // ochiq sahna (amfiteatr)
   const A=[3239,-531];poly('pave',Array.from({length:20},(_,i)=>[A[0]+Math.cos(i*PI/10)*11,A[1]+Math.sin(i*PI/10)*11]).flat(),.055);for(let k=0;k<3;k++)P('stone',new T.CylinderGeometry(6.5+k*1.3,6.5+k*1.3,.4+k*.35,24,1,false,PI*.6,PI*.9).translate(A[0],(.4+k*.35)/2,-A[1]));
   for(let x=3110;x<3346;x+=lowQ?13:9)for(let y=-584;y<-412;y+=lowQ?13:9){const X=x+(r()-.5)*4,Y=y+(r()-.5)*4;if(!inP(CPARK,X,Y)||on(X,Y,3.4)||Math.hypot(X-C[0],Y-C[1])<16||Math.hypot(X-A[0],Y-A[1])<13||Math.abs((X-3297)*.834+(Y+416)*.552)<9.5&&0||((X-3297)*-.834+(Y+416)*-.552)**2<81||r()<.22)continue;tree(X,Y,r()<.62?1:r()<.6?0:2,.62+r()*.42)}
   for(const[a,b]of paths.slice(0,5)){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l;for(let s=9;s<l-6;s+=19){lamp(a[0]+dx*s-dy*2.8,a[1]+dy*s+dx*2.8,3.4);const x=a[0]+dx*(s+8)+dy*2.7,y=a[1]+dy*(s+8)-dx*2.7,g=mergeGeometries([box(1.8,.07,.5,0,.45,0),box(1.8,.45,.06,0,.5,.25),box(.08,.45,.45,-.75,0,0),box(.08,.45,.45,.75,0,0)].map(nq)).rotateY(Math.atan2(dy,dx)).translate(x,0,-y);P('green',g)}}
   // yo'l tomondagi past panjara va kirish yozuvi
   const e=[[3112,-534],[3156,-503],[3286,-420]];for(let i=0;i<2;i++){const[a,b]=[e[i],e[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let s=1;s<l-3;s+=3){const x=a[0]+(b[0]-a[0])*(s+1.5)/l,y=a[1]+(b[1]-a[1])*(s+1.5)/l;if(on(x,y,4)||near(x,-y).d<4.2)continue;P('stone',box(3,.3,.3,0,0,0).rotateY(an).translate(x,0,-y));P('iron',box(3,.05,.05,0,.95,0).rotateY(an).translate(x,0,-y),box(.08,1,.08,-1.45,0,0).rotateY(an).translate(x,0,-y));for(let u=-1.2;u<1.5;u+=.3)P('iron',box(.03,.65,.03,u,.3,0).rotateY(an).translate(x,0,-y));W.bAdd({x,z:-y,w:1.5,d:.2,c:Math.cos(an),s:Math.sin(an),h:1})}}
   {const m=word('CHORSU BOG‘I',{w:11,h:1.7,fg:'#1d7a45',em:1.2});m.position.set(3293,2.2,415);m.rotation.y=Math.atan2(-.533,-.846)+PI*0;G.add(m);W.words.push(m.material);P('stone',box(11.6,1.1,.6,0,0,0).rotateY(m.rotation.y).translate(3293.2,0,415.4))}}
  /* --- Avtobus stoyankasi va do'konlar oldi --- */
  {const pl=(m,a,b,c,d,y)=>poly(m,[...SL(a,c),...SL(b,c),...SL(b,d),...SL(a,d)],y),cars=[];pl('pave',-69,69,9,13.5,.05);pl('asp',-64,64,13.5,24.6,.012);pl('asp',-38,38,31.4,35.4,.012);
   for(let u=-60;u<=60;u+=2.75){const a=SL(u,13.7),b=SL(u,18.7);strip('line',a,b,.12,.03);if(r()<.62&&u<59){const p=SL(u+1.37,16.2);cars.push({t:['cobalt','gentra','matiz','damas','spark','nexia2','captiva'][r()*7|0],x:p[0],z:-p[1],h:-SA+PI/2+(r()<.5?PI:0),c:r()});W.bAdd({x:p[0],z:-p[1],w:.85,d:2.2,c:Math.cos(SA),s:Math.sin(SA),h:1.5})}}
   pl('pave',-46,46,35.4,40.6,.05);for(let u=-42;u<=42;u+=12)tree(...SL(u,38),0,.7);
   // yo'lovchilar ayvoni
   for(const u of[-20,0,20]){const p=SL(u,36.9),g=[];for(const x of[-5,5])g.push(box(.14,2.7,.14,x,0,0));P('steel',mergeGeometries(g.map(nq)).rotateY(SA).translate(p[0],0,-p[1]));P('green',box(11.4,.16,2.6,0,2.7,0).rotateY(SA).translate(p[0],0,-p[1]),box(9,.08,.45,0,.45,.6).rotateY(SA).translate(p[0],0,-p[1]),box(9,.4,.08,0,.05,.6).rotateY(SA).translate(p[0],0,-p[1]))}
   W.busPark=[-24,-8.5].map(u=>{const p=SL(u,33.4);W.bAdd({x:p[0],z:-p[1],w:5.2,d:1.25,c:Math.cos(SA),s:Math.sin(SA),h:3});return{x:p[0],z:-p[1],h:PI-SA}});
   for(const u of[-55,-28,0,28,55]){const p=SL(u,12.4);lamp(p[0],p[1],6)}
   /* mehmonxona orqasidagi avtoturargoh */
   {const[x0,y0,w,d,a]=LOTH,L=(u,v)=>[x0+u*Math.cos(a)-v*Math.sin(a),y0+u*Math.sin(a)+v*Math.cos(a)];poly('asp',[...L(-w/2,-d/2),...L(w/2,-d/2),...L(w/2,d/2),...L(-w/2,d/2)],.012);for(const v of[-11,1.5,11.5])for(let u=-w/2+2;u<w/2-3;u+=2.8){strip('line',L(u,v-2.5),L(u,v+2.5),.12,.03);if(r()<(lowQ?.4:.66)){const p=L(u+1.4,v);if(near(p[0],-p[1]).d<3||W.bNear(p[0],-p[1]).some(c=>{const e=p[0]-c.x,f=-p[1]-c.z;return Math.abs(e*c.c-f*c.s)<c.w+2.2&&Math.abs(e*c.s+f*c.c)<c.d+2.2}))continue;cars.push({t:['cobalt','gentra','matiz','damas','spark','nexia2','captiva','damas'][r()*8|0],x:p[0],z:-p[1],h:-a+PI/2+(r()<.5?PI:0),c:r()});W.bAdd({x:p[0],z:-p[1],w:.85,d:2.2,c:Math.cos(a),s:Math.sin(a),h:1.5})}}}
   G.add(parkedCars(cars))}
  /* --- Uch favvora xiyoboni (B. Mashrab ko'chasi, hokimiyat yonida) --- */
  {const X=2613,y0=-730,y1=-528;poly('lawn',[2568,y0,2658,y0,2658,y1,2568,y1],.02);strip('pave',[X,y0],[X,y1],9,.045);strip('pave',[2571,y0],[2571,y1],5,.045);strip('pave',[2655,y0],[2655,y1],5,.045);for(const y of[-609,-652,-696]){strip('red',[2571,y],[2655,y],6,.055);poly('red',Array.from({length:24},(_,i)=>[X+Math.cos(i*PI/12)*12,y+Math.sin(i*PI/12)*12]).flat(),.065);P('stone',cyl(6,6.3,.6,X,0,-y,36),cyl(.5,.8,1.7,X,.4,-y,14),cyl(1.7,.5,.4,X,2.1,-y,20));P('water',cyl(5.5,5.5,.05,X,.56,-y,36));P('white',cyl(.05,.35,2.6,X,2.4,-y,10));W.bAdd({x:X,z:-y,w:5.2,d:5.2,c:1,s:0,h:1});for(let i=0;i<4;i++)lamp(X+Math.cos(i*PI/2+.8)*10.5,y+Math.sin(i*PI/2+.8)*10.5,3.2)}
   for(let y=y0+6;y<y1;y+=lowQ?14:9.5)for(const x of[2577,2587,2599,2627,2639,2649])if(![-609,-652,-696].some(k=>Math.abs(y-k)<5||Math.hypot(x-X,y-k)<14))tree(x,y,Math.abs(x-X)<16?2:1,.6+r()*.35)}
  /* --- Yo'l halqalari ichidagi daraxtzor --- */
  for(const[id,far]of[['L2',0],['L3',0],['L4',0],['L5',0]]){const p=R[id].pts;let cx=0,cz=0;for(const k of p){cx+=k.x/p.length;cz+=k.z/p.length}for(let x=-46;x<=46;x+=lowQ?11:7.5)for(let z=-46;z<=46;z+=lowQ?11:7.5){const X=cx+x+(r()-.5)*3,Z=cz+z+(r()-.5)*3;if(near(X,Z).d<4.5||near(X,Z).d>26)continue;let c=0;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].z>Z)!=(p[j].z>Z)&&X<(p[j].x-p[i].x)*(Z-p[i].z)/(p[j].z-p[i].z)+p[i].x)c^=1;if(c)W.moreTrees.push([X,Z,1+(r()<.35?1:0),.6+r()*.35])}}
  for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].splice(0).map(nq)),M[k]);o.castShadow=!/lawn|pave|asp|line|red/.test(k);o.receiveShadow=true;G.add(o)}
  W.yon={names:[['Uch favvora',2613,652,9,1],['Chorsu bog‘i',3225,490,12,1],['Chorsu stoyankasi',SL(0,30)[0],-SL(0,30)[1],9,1],['Chorsu Grand',3087,463.4,30,0]]}}
