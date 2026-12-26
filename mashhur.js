// Namanganning taniqli binolari. O'rni va o'lchami OpenStreetMap bo'yicha, ko'rinishi o'zimiz chizgan o'xshatma.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
// k: tur, x,y: markaz (sharq, shimol), w,d: tomonlar, a: burchak (gradus), fl: qavat, n: yozuv, s: uslub, sh: old tomoni qisqa taraf
export const LM=[
 {k:'madrasa',x:3366,y:-517,w:46,d:36,a:22.5},
 {k:'teatr',x:2974.5,y:-713,w:61,d:33.5,a:82.3,sh:1,n:'ALISHER NAVOIY TEATRI'},
 {k:'hokim',x:2711,y:-730,w:69.5,d:43.5,a:.7,fl:4,n:'NAMANGAN VILOYATI HOKIMLIGI'},
 {k:'bino',x:2600,y:-763,w:100.5,d:31,a:91.4,fl:3,s:'cream',n:'NAMANGAN SHAHAR HOKIMLIGI',por:6,flag:1},
 {k:'kino',x:2513.5,y:-604,w:29.5,d:28,a:2.1,n:'ISTIQLOL'},
 {k:'bino',x:3287.5,y:-579.5,w:61,d:24,a:28.1,fl:3,s:'store',n:'MARKAZIY UNIVERMAG'},
 {k:'bino',x:1845,y:-772,w:80,d:33,a:57.7,fl:4,s:'white',n:'ICHKI ISHLAR BOSHQARMASI',por:4,flag:1},
 {k:'pahl',x:-1692.5,y:177,w:81.5,d:74,a:71,n:'PAHLAVON'},
 {k:'bino',x:545.5,y:-845,w:51,d:29.5,a:21.8,fl:5,s:'hotel',n:'GRAND SHERDOR HOTEL',can:1},
 {k:'bino',x:362.5,y:-811.5,w:44,d:18,a:19.7,fl:3,s:'glass',n:'BOSH POCHTAMT'},
 {k:'bino',x:-722,y:-23,w:127.5,d:34,a:0,fl:4,s:'cream',n:'NAMANGAN DAVLAT TEXNIKA UNIVERSITETI',por:6,flag:1},
 {k:'bino',x:-544.5,y:-12.5,w:93,d:40,a:-.7,fl:3,s:'cream',n:'AKADEMIK LITSEY',por:4},
 {k:'bino',x:-1151.5,y:47.5,w:55.5,d:15,a:80.2,fl:4,s:'hotel',n:'ISTANBUL HOTEL',can:1},
 {k:'bino',x:1706,y:-545.5,w:67,d:19,a:145.5,fl:4,s:'hotel',n:'SAYHUN MEHMONXONASI',can:1},
 {k:'bino',x:-1480,y:101,w:53.5,d:22.5,a:162.4,fl:3,s:'glass',n:'AGROBANK'},
 {k:'bino',x:-431.5,y:-150,w:36.5,d:13.5,a:12.7,fl:3,s:'glass',n:'SANOATQURILISHBANK'},
 {k:'bino',x:1804,y:-709,w:39.5,d:15.5,a:148.4,fl:3,s:'white',n:'STATISTIKA BOSHQARMASI',por:4,flag:1},
 {k:'bino',x:-309,y:407.5,w:50.5,d:15,a:137.8,fl:3,s:'white',n:'FAVQULODDA VAZIYATLAR',flag:1},
 {k:'bino',x:2827,y:-377,w:74.5,d:17.5,a:68.2,fl:2,s:'glass',n:'DAVLAT XIZMATLARI MARKAZI',flag:1},
 {k:'bino',x:2319.5,y:-563,w:77,d:37,a:28.1,fl:2,s:'cream',n:'MUSIQA VA SAN’AT MAKTABI',por:6},
 {k:'bino',x:2514.5,y:-740,w:56.5,d:15,a:4.9,fl:4,s:'white',n:'UZTELECOM'},
 {k:'masjid',x:1047.5,y:-863,w:51,d:48.5,a:25.3}];
const PI=Math.PI,nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g};
// old tomonini eng yaqin yo'lga qaratadi
export function planLM(rd){for(const l of LM){const a0=l.a*PI/180;let W=l.w,D=l.d,A=a0;if(l.sh){[W,D]=[D,W];A+=PI/2}const f=a=>rd(l.x+Math.sin(a)*(D/2),-l.y+Math.cos(a)*(D/2));let c=[A,A+PI];if(l.k=='madrasa'||l.k=='masjid')c.push(A+PI/2,A-PI/2);c=c.map(a=>[f(a),a]).sort((p,q)=>p[0]-q[0]);l.W=W;l.D=D;l.A=c[0][1];l.z=-l.y;l.road=c[0][0]}
  // boshqa binolar ustiga chiqmasligi uchun doiralar
  const F=[];for(const l of LM){const n=Math.max(1,Math.ceil(l.W/l.D*1.2)),r=Math.min(l.W,l.D)/2+3,L=l.W>=l.D,len=(L?l.W:l.D)/2-r*.6,c=Math.cos(l.A),s=Math.sin(l.A),m=Math.max(1,Math.ceil(len/r*1.3));for(let i=-m;i<=m;i++){const u=L?i/m*len:0,v=L?0:i/m*len;F.push({x:l.x+u*c+v*s,z:l.z-u*s+v*c,r})}for(const u of l.W>40?[-.3,0,.3]:[0])for(const v of[7,18])if(v<Math.max(12,l.road))F.push({x:l.x+s*(l.D/2+v)+c*u*l.W,z:l.z+c*(l.D/2+v)-s*u*l.W,r:9})}return F}
const ST={cream:['#e3cf9f','#f4ecd8','#c79a5a'],white:['#e9e8e2','#ffffff','#b9c0c6'],hotel:['#eeeae2','#ffffff','#6d5a48'],store:['#dcd8cf','#f5f2ea','#8a4a34'],glass:['#dfe3e6','#f5f7f8','#5f7f96']};
export function fac(s,n,f,seed){const c=ST[s],r=rng(seed),cw=96,ch=104,X=Math.min(4096,n*cw),Y=f*ch,k=X/(n*cw),L=document.createElement('canvas');L.width=X;L.height=Y;const l=L.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,X,Y);l.scale(k,1);
  const C=cv(X,Y,g=>{g.scale(k,1);g.fillStyle=c[0];g.fillRect(0,0,n*cw,Y);for(let i=0;i<n*f*7;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.03)':'rgba(255,255,255,.05)';g.fillRect(r()*n*cw,r()*Y,8+r()*40,3+r()*26)}
    for(let j=0;j<f;j++)for(let i=0;i<n;i++){const x=i*cw,y=j*ch,gr=j==f-1,gl=s=='glass'&&i%5!=0,wx=x+(gl?5:s=='store'?10:24),ww=cw-2*(wx-x),wy=y+(gl?8:22),wh=gl?88:gr?72:62,arc=s=='cream'&&j==0&&f>2;
      if(gr&&s!='glass'){g.fillStyle='rgba(120,95,70,.16)';g.fillRect(x,y,cw,ch)}
      const P=(m,h)=>{g.beginPath();if(arc){g.moveTo(wx-m,wy+h);g.lineTo(wx-m,wy+ww/2);g.arc(wx+ww/2,wy+ww/2,ww/2+m,PI,0);g.lineTo(wx+ww+m,wy+h)}else g.rect(wx-m,wy-m,ww+2*m,h+m);g.closePath();g.fill()};
      g.fillStyle=c[1];P(6,wh+5);const q=g.createLinearGradient(0,wy,0,wy+wh);q.addColorStop(0,gl?'#5d86a3':'#4a5f70');q.addColorStop(1,gl?'#1e3a4e':'#1d2932');g.fillStyle=q;P(0,wh);g.fillStyle='rgba(255,255,255,.10)';g.beginPath();g.moveTo(wx+4,wy+wh-4);g.lineTo(wx+ww*.5,wy+6);g.lineTo(wx+ww*.75,wy+6);g.lineTo(wx+ww*.3,wy+wh-4);g.fill();
      g.fillStyle=gl?'#cfd6da':'#f3f3ef';g.fillRect(wx+ww/2-2,wy+3,4,wh-3);g.fillRect(wx,wy+wh*.34,ww,3);if(r()<.28&&!gl){g.fillStyle='rgba(240,232,214,.5)';g.fillRect(wx+3,wy+wh*.38,ww/2-6,wh*.58)}
      if(!gl){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(wx-6,wy+wh+5,ww+12,4);g.fillStyle=c[1];g.fillRect(x,y,9,ch);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x+9,y,3,ch)}
      if(r()<(gr?.7:.3)){l.fillStyle=['#ffd49a','#ffe7c2','#d5e4ff'][r()*3|0];l.fillRect(wx,wy+(arc?ww*.4:2),ww,wh-(arc?ww*.4:2));l.fillStyle='#000';l.fillRect(wx+ww/2-2,wy,4,wh)}
      g.fillStyle=s=='glass'?c[2]:c[1];g.fillRect(x,y,cw,gl?8:7);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,y+(gl?8:7),cw,3)}});
  return std({map:tex(C,{clamp:1}),roughness:s=='glass'?.35:.75,emissive:0xffffff,emissiveMap:tex(L,{clamp:1}),emissiveIntensity:0})}
const brick=()=>{const r=rng(71);return tex(cv(512,512,g=>{g.fillStyle='#a98a62';g.fillRect(0,0,512,512);for(let y=0;y<32;y++)for(let x=-1;x<16;x++){const v=r()*34-17;g.fillStyle=`rgb(${200+v|0},${168+v|0},${122+v*.8|0})`;g.fillRect(x*32+(y%2)*16+1,y*16+1,30,14)}}))};
const tile=()=>tex(cv(256,256,g=>{g.fillStyle='#125f86';g.fillRect(0,0,256,256);for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.save();g.translate(x*64+32,y*64+32);for(let k=0;k<8;k++){g.rotate(PI/4);g.fillStyle=k%2?'#efe6c8':'#1aa0b0';g.beginPath();g.moveTo(0,4);g.lineTo(8,15);g.lineTo(0,29);g.lineTo(-8,15);g.fill()}g.restore()}}));
const pa=(s,x,y,w,h)=>{const p=s;p.moveTo(x-w/2,y);p.lineTo(x-w/2,y+h-w*.62);p.bezierCurveTo(x-w/2,y+h-w*.26,x-w*.22,y+h-w*.12,x,y+h);p.bezierCurveTo(x+w*.22,y+h-w*.12,x+w/2,y+h-w*.26,x+w/2,y+h-w*.62);p.lineTo(x+w/2,y);p.lineTo(x-w/2,y);return p};
const wall=(w,h,d,holes)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.lineTo(-w/2,0);for(const q of holes)s.holes.push(pa(new T.Path(),...q));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:9})};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(r1,r2,h,x,y,z,n=18)=>new T.CylinderGeometry(r1,r2,h,n).translate(x,y+h/2,z),dome=(r,h,x,y,z)=>new T.SphereGeometry(1,32,14,0,2*PI,0,PI/2).scale(r,h,r).translate(x,y,z);
const uvW=(g,k)=>{g=nq(g);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));if(Y>X&&Y>Z)u.setXY(i,p.getX(i)/k,p.getZ(i)/k);else if(X>Z)u.setXY(i,p.getZ(i)/k,p.getY(i)/k);else u.setXY(i,p.getX(i)/k,p.getY(i)/k)}return g};

export function buildLM(W,{scene,paver,lowQ,rd}){const G=new T.Group();scene.add(G);W.lmG=G;
  const M={white:std({color:0xefece4,roughness:.6}),stone:std({color:0xcfc4ae,roughness:.8}),step:std({color:0x9b9489,roughness:.85}),dark:std({color:0x1b2126,roughness:.4}),roof:std({color:0x7c7a76,roughness:.9}),glass:std({color:0x18303f,roughness:.08,metalness:.45}),gold:std({color:0xcf9a34,roughness:.35,metalness:.55}),blue:std({color:0x2b6f9c,roughness:.35,metalness:.3}),green:std({color:0x2f5f4c,roughness:.6}),steel:std({color:0xa9b0b5,roughness:.35,metalness:.6}),brick:std({map:brick(),roughness:.88}),tile:std({map:tile(),roughness:.3}),wood:std({color:0x5a3a22,roughness:.7}),pave:std({map:paver,roughness:.75},{wet:1})};
  M.pave.polygonOffset=true;M.pave.polygonOffsetFactor=M.pave.polygonOffsetUnits=1;
  const flagM=std({map:tex(cv(96,56,g=>{g.fillStyle='#0b93c9';g.fillRect(0,0,96,18);g.fillStyle='#fff';g.fillRect(0,18,96,20);g.fillStyle='#12a05a';g.fillRect(0,38,96,18);g.fillStyle='#d3151b';g.fillRect(0,18,96,2);g.fillRect(0,36,96,2);g.fillStyle='#fff';g.beginPath();g.arc(12,9,6,0,7);g.fill();g.fillStyle='#0b93c9';g.beginPath();g.arc(15,9,5,0,7);g.fill()}),{clamp:1}),side:2,roughness:.8});
  LM.forEach((l,i)=>{const g=new T.Group(),{W:w,D:d}=l,q={},c=Math.cos(l.A),s=Math.sin(l.A);g.position.set(l.x,0,l.z);g.rotation.y=l.A;G.add(g);
    const P=(m,...a)=>{(q[m]??=[]).push(...a)},col=(x,z,cw,cd,h)=>W.bAdd({x:l.x+x*c+z*s,z:l.z-x*s+z*c,w:cw/2,d:cd/2,c,s,h}),lamp=(x,z,r=16)=>W.lamps.push({x:l.x+x*c+z*s,z:l.z-x*s+z*c,c:[1,.84,.6],r,hide:1,y:5}),sign=(t,o,x,y,z)=>{const m=word(t,o);m.position.set(x,y,z);m.castShadow=false;g.add(m);W.words.push(m.material)};
    const steps=(sw,sd,z,h=.9)=>{for(let k=0;k<4;k++)P('step',box(sw+k*.5,h*(4-k)/4,sd+k*.7,0,0,z+sd/2+k*.35-.3))};
    const flag=(x,z,h)=>{P('steel',cyl(.05,.08,h,x,0,z,8));const f=new T.Mesh(new T.PlaneGeometry(2.6,1.5),flagM);f.position.set(x+1.35,h-.9,z);g.add(f)};
    const yard=(pw,pd)=>P('pave',uvW(new T.PlaneGeometry(pw,pd).rotateX(-PI/2).translate(0,.02,d/2+pd/2),4));
    if(l.road>8)yard(Math.min(w*.8,40),Math.min(12,l.road+6));for(const x of[-.3,0,.3])lamp(x*w,d/2+5);
    if(l.k=='bino'||l.k=='hokim'){const fh=l.fl>3?3.7:4,h=l.fl*fh+.7,nx=Math.max(3,Math.round(w/3.9)),nz=Math.max(2,Math.round(d/3.9)),S=l.k=='hokim'?'white':l.s,A=fac(S,nx,l.fl,i*7+3),B=fac(S,nz,l.fl,i*11+5);W.jwin.push(A,B);
      const o=new T.Mesh(new T.BoxGeometry(w,h,d).translate(0,h/2,0),[B,B,M.roof,M.roof,A,A]);o.castShadow=o.receiveShadow=true;g.add(o);col(0,0,w,d,h);
      P('white',box(w+1.1,.55,d+1.1,0,h-.2,0),box(w+.5,.3,d+.5,0,fh-.1,0));P('stone',box(w+.4,.7,d+.4,0,0,0));P('white',box(w,.8,.3,0,h+.3,d/2-.1),box(w,.8,.3,0,h+.3,-d/2+.1),box(.3,.8,d,w/2-.1,h+.3,0),box(.3,.8,d,-w/2+.1,h+.3,0));
      for(let k=0;k<w*d/260;k++)P('steel',box(2.2,1.1,1.6,(Math.sin(k*7.3+i)*.4)*w,h,(Math.cos(k*5.1+i)*.3)*d));
      if(l.k=='hokim'){// oq qovurg'ali fasad va keng peshtoq
        P('white',box(w+4.4,2.6,d+4.4,0,h-.6,0));P('dark',box(w+3.6,.2,d+3.6,0,h-.8,0));for(let x=-w/2;x<=w/2+.01;x+=w/22)for(const z of[-1,1])P('white',box(.42,h-1,1.5,x,.2,z*(d/2+.8)));for(let z=-d/2+3;z<d/2-2;z+=3.4)for(const x of[-1,1])P('white',box(1.5,h-1,.42,x*(w/2+.8),.2,z));
        steps(22,4,d/2+1.6,1.1);P('white',box(20,.6,7,0,4.4,d/2+4));for(const x of[-9,-3,3,9])P('white',box(.7,4.4,.7,x,0,d/2+7));P('dark',box(9,3.5,.3,0,.9,d/2+.2));flag(0,-d/4,h+9);flag(-16,d/2+11,9);sign(l.n,{w:26,h:1.5,fg:'#1f3f63',em:.35},0,h+.75,d/2+2.26)}
      else{const pw=l.por?l.por*2.9:0;
        if(l.por){const ph=Math.min(h-.4,fh*Math.min(3,l.fl)+.4);steps(pw+3,4.6,d/2,.9);P('white',box(pw+2.2,1.5,5,0,ph,d/2+2.3),box(pw+2.8,.35,5.6,0,ph+1.5,d/2+2.3));for(let k=0;k<l.por;k++){const x=(k-(l.por-1)/2)*(pw/(l.por-1));P('white',cyl(.42,.5,ph-1.4,x,1.1,d/2+4,16),box(1.25,.35,1.25,x,.9,d/2+4),box(1.2,.4,1.2,x,ph-.4,d/2+4))}const t=new T.Shape();t.moveTo(-pw/2-1.6,0);t.lineTo(pw/2+1.6,0);t.lineTo(0,pw*.13+1);P('white',new T.ExtrudeGeometry(t,{depth:5,bevelEnabled:false}).translate(0,ph+1.85,d/2-.2));P('dark',box(pw*.5,3.3,.25,0,.9,d/2+.1));P('gold',box(pw*.52,.18,.3,0,4.3,d/2+.12));const sw=Math.min(pw+1.4,l.n.length*.78);sign(l.n,{w:sw,h:Math.min(1.2,sw/l.n.length*1.75),fg:'#20405c',em:.4},0,ph+.75,d/2+4.83);for(const x of[-1,1])col(x*pw/2,d/2+4,1.4,1.4,6)}
        else{steps(8,2.4,d/2,.6);P('dark',box(6,3.2,.3,0,.5,d/2+.1));P('white',box(9,.4,3.4,0,3.9,d/2+1.7));for(const x of[-4.1,4.1])P('steel',cyl(.12,.12,3.9,x,0,d/2+3,10));const sw=Math.min(w*.7,l.n.length*1.05);const fg=l.s=='store'?'#b3261e':l.s=='hotel'?'#8a5a14':'#14507e';const sh=Math.min(2,sw/l.n.length*1.7);sign(l.n,{w:sw,h:sh,fg,em:1.1},0,h+1.05+sh/2,d/2+.1);P('steel',box(sw*.94,.08,.08,0,h+1.08,d/2),box(sw*.94,.08,.08,0,h+1+sh*.8,d/2))}
        if(l.can){P('glass',new T.CylinderGeometry(6.5,6.5,5.4,24,1,true,-PI/2,PI).rotateX(-PI/2).scale(1,.42,1).translate(0,4.4,d/2+2.7));P('steel',box(13.4,.25,.25,0,4.3,d/2+5.3));for(const x of[-6.4,6.4])P('steel',cyl(.16,.16,4.4,x,0,d/2+5.2,10));P('blue',box(w*.13,h-5.4,.35,-w*.32,4.6,d/2+.12),box(w*.13,h-5.4,.35,w*.32,4.6,d/2+.12))}
        if(l.s=='store'){for(let x=-w/2;x<=w/2;x+=w/12)P('white',box(.5,h,.7,x,0,d/2+.3));for(let k=0;k<6;k++){const x=(k-2.5)*w/6.4;if(Math.abs(x)>6)P(['green','blue','gold'][k%3],box(w/8,.12,2,x,3.1,d/2+1.3))}}
        if(l.flag)flag(w*.3,d/2+6,9)}}
    else if(l.k=='teatr'){const h=14,z0=d/2;const A=fac('cream',Math.round(d/5),2,91),B=fac('cream',Math.round(w/5),2,92);W.jwin.push(A,B);const o=new T.Mesh(new T.BoxGeometry(w,h,d).translate(0,h/2,0),[A,A,M.roof,M.roof,B,B]);o.castShadow=o.receiveShadow=true;g.add(o);col(0,0,w,d+9,h);
      P('white',box(w+1.4,.9,d+1.4,0,h-.4,0),box(w*.62,6,d*.34,0,h,-d*.16));P('stone',box(w+.6,1.3,d+.6,0,0,0));steps(w+1,8,z0,1.5);P('white',box(w+1,1.7,9,0,h-1.6,z0+4));
      for(let k=0;k<8;k++){const x=(k-3.5)*(w-2)/7;P('white',cyl(.68,.86,h-3.6,x,1.9,z0+7,22),box(2.1,.5,2.1,x,1.4,z0+7),box(2.1,.55,2.1,x,h-2.1,z0+7))}
      const t=new T.Shape();t.moveTo(-w/2-1,0);t.lineTo(w/2+1,0);t.lineTo(0,5.6);P('white',new T.ExtrudeGeometry(t,{depth:9,bevelEnabled:false}).translate(0,h+.1,z0-.5));const t2=new T.Shape();t2.moveTo(-w/2+3.2,.6);t2.lineTo(w/2-3.2,.6);t2.lineTo(0,4.5);P('green',new T.ExtrudeGeometry(t2,{depth:.14,bevelEnabled:false}).translate(0,h+.1,z0+8.5));for(let k=-5;k<=5;k++)P('gold',new T.TorusGeometry(.42,.1,6,16).translate(k*1.7,h+1.7+(5-Math.abs(k))*.12,z0+8.7));P('gold',cyl(1.05,1.05,.2,0,0,0,24).rotateX(PI/2).translate(0,h+2.9,z0+8.6));
      for(const x of[-8,0,8])P('wood',box(3.4,5,.3,x,1.4,z0+.1));sign(l.n,{w:22,h:1.35,fg:'#7a5312',em:.7},0,h-.75,z0+8.54);for(const x of[-12,0,12])lamp(x,z0+12,18)}
    else if(l.k=='kino'){const h=9.5,r=w/2;const o=new T.Mesh(new T.BoxGeometry(w,h,d-7).translate(0,h/2,-3.5),std({color:0xe8e2d3,roughness:.8}));o.castShadow=o.receiveShadow=true;g.add(o);col(0,-1,w,d,h);
      const cv0=(R,h0,y)=>new T.CylinderGeometry(R,R,h0,40,1,false,-PI/2,PI).scale(1,1,.42).translate(0,y+h0/2,d/2-7);P('stone',cv0(r,1,0));P('glass',cv0(r-.5,6,1));P('white',cv0(r+.8,2.9,7));P('blue',cv0(r+.85,.25,7.5));for(let k=0;k<=8;k++){const a=-PI/2+k/8*PI;P('white',cyl(.4,.45,7,Math.sin(a)*(r+.1),0,d/2-7+Math.cos(a)*(r+.1)*.42,14))}
      steps(9,2,d/2-.6,.6);sign(l.n,{w:9,h:1.7,fg:'#1f5fb0',em:1.8},0,8.65,d/2+.35);sign('KINOTEATRI',{w:5.6,h:.75,fg:'#1f5fb0',em:1.2},0,7.5,d/2+.32)}
    else if(l.k=='pahl'){const h=10.5;const H=[];for(let k=-4;k<=4;k++)H.push([k*w/9.6,1.1,w/13,7.2]);P('white',wall(w-6,h,1.6,H).translate(0,0,d/2-1.6),wall(w-6,h,1.6,H).rotateY(PI).translate(0,0,-d/2+1.6),wall(d-6,h,1.6,H.map(q=>[q[0]*(d-6)/(w-6),q[1],q[2]*.92,q[3]])).rotateY(PI/2).translate(w/2-1.6,0,0),wall(d-6,h,1.6,H.map(q=>[q[0]*(d-6)/(w-6),q[1],q[2]*.92,q[3]])).rotateY(-PI/2).translate(-w/2+1.6,0,0));
      P('glass',box(w-3.4,h-.6,d-3.4,0,0,0));for(const x of[-1,1])for(const z of[-1,1])P('white',cyl(3.4,3.4,h+1.2,x*(w/2-3.2),0,z*(d/2-3.2),28));P('white',box(w-4,1,d-4,0,h,0));P('steel',new T.SphereGeometry(1,48,16,0,2*PI,0,PI/2).scale(w/2-5,11.5,d/2-5).translate(0,h+.6,0));P('blue',new T.TorusGeometry(1,.012,6,60).rotateX(PI/2).scale(w/2-4.8,40,d/2-4.8).translate(0,h+1.2,0));
      steps(30,5,d/2,1.1);const t=new T.Shape();t.moveTo(-13,0);t.lineTo(13,0);t.absellipse(0,0,13,5,0,PI,false);P('white',new T.ExtrudeGeometry(t,{depth:2.4,bevelEnabled:false,curveSegments:24}).translate(0,h+.5,d/2-1.6));sign(l.n,{w:15,h:2.5,fg:'#1d4f9a',em:1.4},0,h+2.2,d/2+.84);col(0,0,w,d,h);flag(-18,d/2+9,10);flag(18,d/2+9,10)}
    else if(l.k=='madrasa'){const hw=w/2,z0=d/2,ho=[],bw=(w-13)/2/4;for(const sd of[-1,1])for(let k=0;k<4;k++)for(const y of[.9,5.4])ho.push([sd*(6.5+bw*(k+.5)),y,bw*.68,3.7]);P('brick',uvW(wall(w,10.4,1.3,ho).translate(0,0,z0-1.3),2.2),uvW(box(w-.2,10.2,3.4,0,0,z0-3.4),2.2));P('stone',box(w-1,10,.3,0,0,z0-1.6));for(const p of ho)P('wood',box(p[2]*.5,2.1,.12,p[0],p[1],z0-1.22));P('stone',box(w+.4,.6,.5,0,0,z0),box(w+.3,.35,.5,0,5,z0-.1),box(w+.4,.5,1.7,0,10.4,z0-.7));
      // markaziy peshtoq
      P('brick',uvW(wall(13,15.2,3.6,[[0,.3,7.4,11.6]]).translate(0,0,z0-1.6),2.2),uvW(box(12.4,15,.8,0,0,z0-2.2),2.2));for(const x of[-5.1,5.1])P('tile',uvW(box(1.5,12.6,.16,x,1,z0+2.04),1.9));P('tile',uvW(box(11.6,1.6,.16,0,13,z0+2.04),1.9),uvW(wall(6.6,5.2,.12,[[0,-.6,4.2,4.8]]).translate(0,5.6,z0-1.78),1.9));P('wood',box(2.6,4,.2,0,.3,z0-1.75));P('stone',box(13.6,.6,4,0,15.2,z0+.2));for(let x=-6;x<=6;x+=1.5)P('brick',box(.8,.9,.7,x,15.8,z0+1.4));for(const x of[-6.6,6.6])P('brick',cyl(.6,.72,16.6,x,0,z0+1.9,14)),P('tile',cyl(.66,.66,.9,x,13.6,z0+1.9,14)),P('brick',dome(.72,1.2,x,16.6,z0+1.9));
      // burchak minoralari
      for(const x of[-hw,hw]){P('brick',uvW(cyl(1.15,1.6,15.5,x,0,z0-.6,22),2.2));for(const y of[6,10.6,14])P('tile',cyl(1.36-y*.012,1.4-y*.012,.7,x,y,z0-.6,22));P('stone',cyl(1.75,1.2,.7,x,15.5,z0-.6,22));for(let k=0;k<8;k++)P('brick',box(.28,2.2,.28,x+Math.cos(k*PI/4)*1.15,16.2,z0-.6+Math.sin(k*PI/4)*1.15));P('brick',dome(1.45,2,x,18.4,z0-.6));P('gold',cyl(.05,.1,1,x,20.3,z0-.6,8))}
      // hovli xonalari va ikki gumbaz
      P('brick',uvW(box(w,5.4,6,0,0,-z0+3),2.2),uvW(box(6,5.4,d-6,-hw+3,0,-1),2.2),uvW(box(6,5.4,d-6,hw-3,0,-1),2.2));P('stone',box(w+.3,.3,6.4,0,5.4,-z0+3));for(const[x,r,y]of[[hw-7.4,6.3,11],[-hw+6.6,5,10.4]]){P('brick',uvW(box(r*2.2,y,r*2.2,x,0,z0-3-r*1.1),2.2),uvW(cyl(r*.94,r*.98,2.6,x,y,z0-3-r*1.1,32),2.2),uvW(dome(r,r*.92,x,y+2.6,z0-3-r*1.1),2.2));P('tile',uvW(cyl(r*1.0,r*1.0,.7,x,y+1.7,z0-3-r*1.1,32),1.6));P('brick',cyl(.7,.8,1.4,x,y+2.4+r*.92,z0-3-r*1.1,12),dome(.8,.9,x,y+3.8+r*.92,z0-3-r*1.1))}
      col(0,0,w+2,d,11);for(const x of[-14,0,14])lamp(x,z0+7,20);lamp(0,z0+3,14)}
    else if(l.k=='masjid'){const z0=d/2,ho=[];for(let k=-4;k<=4;k++)if(k)ho.push([k*w/9.4,1.2,w/14,6]);P('blue',box(w-2,8,.2,0,0,z0-.75));P('brick',uvW(wall(w,9,1.2,ho).translate(0,0,z0-1.2),2.2),uvW(box(w,8.8,d-1.4,0,0,-.7),2.2),uvW(wall(11,13.5,3,[[0,.2,6.6,10.4]]).translate(0,0,z0-1),2.2));P('tile',uvW(box(10,1.4,.14,0,11.6,z0+2.02),1.9),uvW(box(7.4,11,.2,0,0,z0-.9),1.9));P('wood',box(3,4.4,.2,0,.2,z0-.7));P('stone',box(w+.6,.6,d+.6,0,8.9,0));P('brick',uvW(cyl(10.6,11,4,0,9.4,0,40),2.2));P('blue',dome(11.2,10.6,0,13.4,0));P('gold',cyl(.08,.3,2.4,0,23.8,0,10));for(const x of[-1,1])for(const z of[-1,1])P('blue',dome(3.2,3.2,x*(w/2-5),9.5,z*(d/2-5)));
      const mx=w/2+4;P('brick',uvW(cyl(1.4,2,24,mx,0,z0-3,24),2.2));P('tile',cyl(1.75,1.8,1,mx,12,z0-3,24));P('stone',cyl(2.3,1.5,1,mx,24,z0-3,24));for(let k=0;k<8;k++)P('white',box(.25,3,.25,mx+Math.cos(k*PI/4)*1.5,25,z0-3+Math.sin(k*PI/4)*1.5));P('blue',dome(1.9,3,mx,28,z0-3));col(0,0,w,d,9);col(mx,z0-3,3.6,3.6,24);for(const x of[-10,10])lamp(x,z0+6,18)}
    // atrofidagi daraxtlar
    const tr=(x,z,k,z0)=>{const X=l.x+x*c+z*s,Z=l.z-x*s+z*c;if(rd(X,Z)>7&&!W.bNear(X,Z).some(b=>{const e=X-b.x,f=Z-b.z;return Math.abs(e*b.c-f*b.s)<b.w+2.5&&Math.abs(e*b.s+f*b.c)<b.d+2.5}))W.moreTrees.push([X,Z,k,.75+((i*7+x*3|0)%5+5)%5*.08])};for(let x=-w/2-6;x<=w/2+6;x+=8.5){if(Math.abs(x)>9)tr(x,d/2+13,2);if(l.road>30)tr(x+3,d/2+24,(x|0)&1);tr(x,-d/2-8,1)}for(let z=-d/2;z<d/2+8;z+=9)for(const e of[-1,1])tr(e*(w/2+8),z,0);
    for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].map(nq)),M[k]);o.castShadow=k!='pave';o.receiveShadow=true;g.add(o)}});
}
