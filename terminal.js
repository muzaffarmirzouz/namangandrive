// Namangan xalqaro aeroportining yangi binosi va uning oldidagi maydon. O'lchamlari suratdan va sun'iy yo'ldoshdan olingan:
// old oynasi 126 m, chuqurligi 78 m, o'rtasi 27 m. Mahalliy o'qlar: u - yo'ldan qaraganda o'ngga, v - yo'l tomonga, 0,0 - old oynaning o'rtasi.
// Bino ichi (terminal_ich.js) va samolyotlar (samolyot.js) faqat yaqin kelganda yuklanadi.
import * as T from 'three';
import {U,std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {parkedCars} from './car.js';
import {fountain,jetMat} from './park.js';
import {bayroqT} from './pahlavon.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const PI=Math.PI,abs=Math.abs;
export const TF={x:-5523.7,z:2522.6,a:Math.atan2(.3755,-.9268)},CHQ=78.5,EN=63;
const C=Math.cos(TF.a),S=Math.sin(TF.a);
/** mahalliy joydan dunyoga va aksincha */
export const TL=(u,v)=>[TF.x+u*C+v*S,TF.z-u*S+v*C],TM=(x,z)=>[(x-TF.x)*C-(z-TF.z)*S,(x-TF.x)*S+(z-TF.z)*C];
export const LOT_={u:-102,v:67,w:72,d:38};
/** perronda turgan samolyotlar: [turi, u, v, burilish]. a - yo'lovchi, j - xususiy, v - vertolyot. Burilish -PI/2 bo'lsa burni binoga qaraydi */
export const PARK_=[['a',-62,-118,-PI/2-.16],['a',-20,-122,-PI/2-.10],['j',12,-104,-PI/2-.35],['v',34,-103,-PI/2+.55],['j',12,-138,-PI/2-.25],['a',14,-205,-PI/2-.1]];
/** perrondagi baland chiroq ustunlari */
export const MACH=[[-41,-96],[-2,-150],[26,-88],[60,-92]];
// silliq egri chiziq: [masofa, balandlik] nuqtalari orasida
const egri=Q=>x=>{x=abs(x);let i=0;while(i<Q.length-2&&x>Q[i+1][0])i++;const a=Q[i],b=Q[i+1],p=Q[i-1]||[-b[0],b[1]],n=Q[i+2]||[2*b[0]-a[0],2*b[1]-a[1]],t=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0]))),L=b[0]-a[0],m0=(b[1]-p[1])/(b[0]-p[0])*L,m1=(n[1]-a[1])/(n[0]-a[0])*L,q=t*t,c=q*t;return(2*c-3*q+1)*a[1]+(c-2*q+t)*m0+(3*q-2*c)*b[1]+(c-q)*m1};
/** tom usti va oynaning ustki chizig'i */
export const TOM=egri([[0,27],[4,26.95],[8,26.7],[12,26.2],[16,25.7],[20,24.95],[24,24.1],[28,23.35],[32,22.9],[36,22.55],[40,22.35],[44,22.3],[48,22.3],[52,22.55],[56,22.85],[60,23.35],[64,23.85],[66.5,24.1]]),
  OYN=egri([[0,23.1],[4,23],[8,22.85],[12,22.3],[16,21.6],[20,20.8],[24,20],[28,19.4],[32,18.85],[36,18.4],[40,18.25],[44,18.15],[48,18.15],[52,18.25],[56,18.6],[60,19],[63,19.3],[66.5,23.05]]);
const chiz=Q=>x=>{x=abs(x);if(x<=Q[0][0])return Q[0][1];for(let i=1;i<Q.length;i++)if(x<=Q[i][0]){const a=Q[i-1],b=Q[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return Q.at(-1)[1]};
// eshiklar: old va orqa tomonda bir xil, o'rtasida ustun, ikki yonida suriladigan ikki juft tavaqa
export const ESH=6,ESHB=3.2;
// yurib bo'lmaydigan joylar: [u,v,eni,chuqurligi,balandligi]. Ichki devor va jihozlar ham shu yerda, chunki to'siqlar ichi yuklanmasdan oldin ham turadi
export const TOSIQ=(()=>{const L=[],H=18;for(const v of[0,-CHQ]){L.push([0,v,.5,.5,4]);for(const s of[-1,1])L.push([s*(EN+ESH)/2,v,EN-ESH,.5,H],[s*ESH,v,.4,.5,4],[s*.95,v,1.4,.3,4],[s*5.05,v,1.4,.3,4])}
  for(const s of[-1,1]){L.push([s*EN,-CHQ/2,.5,CHQ,H],[s*66.4,-13,6.6,26,5],[s*26.3,3.4,16,1.9,3],[s*63.3,3.3,1,2.2,3],[s*15.9,2.6,1.6,5.2,3],
    // zaldan kutish zaliga o'tish yo'lining ikki yoni, kutish zalining yon devorlari
    [s*(EN+7)/2,-27.3,EN-7,.9,H],[s*34,-CHQ/2-14,.5,CHQ-28,5],
    // ro'yxatdan o'tish orollari, eskalatorlar, o'rindiqlar
    [s*26,-15.5,17,4.6,2],[s*49.5,-20.6,17,4.4,3],[s*22,-6.4,7.4,1.1,.9],[s*35,-6.4,7.4,1.1,.9],[s*12.5,-36,8,1.1,.9],[s*12.5,-46,8,1.1,.9],[s*12.5,-56,8,1.1,.9],[s*26,-41,8,1.1,.9],[s*26,-51,8,1.1,.9]);for(let i=0;i<5;i++)L.push([s*(9+i*12),-3.2,1.5,1.5,H]);for(const v of[-34,-48,-62])L.push([s*19,v,1,1,5])}
  L.push([-9.4,-8.5,.5,.5,2],[9.4,-22,3,.6,2]);return L})();
/** egri bo'ylab tasma: f(u) har ustun uchun ikki uchini beradi */
export const tasma=(U0,f,ku=6,kv=6)=>{const p=[],t=[],ix=[];U0.forEach((u,i)=>{const[a,b]=f(u),L=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);p.push(...a,...b);t.push(u/ku,0,u/ku,L/kv);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();return g};
const teskari=g=>{const i=g.index.array;for(let k=0;k<i.length;k+=3){const a=i[k];i[k]=i[k+1];i[k+1]=a}g.computeVertexNormals();return g};
export const oraliq=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=12)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
// Qanot: tashqi va ichki oq yoy, orasida asalari uyasi
const TT=chiz([[18.5,0],[22.1,3.76],[25.7,6.69],[28.3,8.5],[31.2,10.08],[34,11.3],[36.7,12.21],[39.4,12.82],[42.1,13.18],[44,13.35],[46,13.4],[63.4,13.4]]),TO=chiz([[21.5,0],[23,2.1],[27,5.3],[31.1,7.64],[34,9.5],[36.6,10.93],[40,11.8],[43,12]]),IT=chiz([[33.3,0],[35,2],[37.1,3.3],[39.8,4.9],[42.6,6.0],[45.3,6.65],[48,6.85]]),IO=chiz([[34,0],[35.5,1.5],[37.1,2.73],[39.8,4.4],[42.6,5.64],[45.3,6.25],[48,6.4]]);
const kes=(P,nx,ny,d)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],p=a[0]*nx+a[1]*ny-d,q=b[0]*nx+b[1]*ny-d;if(p<=0)o.push(a);if(p<0&&q>0||p>0&&q<0){const t=p/(p-q);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};
const uya=(s,past)=>{const R=.985,p=[],quad=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),Z=3.42,Z1=3.02;
  for(let i=-1;i<32;i++)for(let j=0;j<18;j++){const x=21+i*1.5*R,y=(j+(i&1?.5:0))*R*Math.sqrt(3);let P=[0,1,2,3,4,5].map(k=>[x+R*Math.cos(k*PI/3),y+R*Math.sin(k*PI/3)]);
    // chegaradan chiqqan qismi yoyning shu joydagi urinmasi bilan kesiladi
    for(const[f,k]of[[TO,1],[IT,-1]]){if(f==IT&&x<33.3)continue;const e=.5,m=(f(x+e)-f(x-e))/(2*e),l=Math.hypot(m,1);P=kes(P,-m/l*k,1/l*k,(f(x)-m*x)/l*k);if(!P.length)break}
    P=kes(kes(kes(P,0,-1,0),1,0,63.1),-1,0,-21);if(P.length<3)continue;let cx=0,cy=0;for(const q of P){cx+=q[0]/P.length;cy+=q[1]/P.length}const k=(x<36?.80:x<46?.70:.60),I=P.map(q=>[cx+(q[0]-cx)*k,cy+(q[1]-cy)*k]),n=P.length,v=(q,z)=>[s*q[0],Math.max(0,q[1]),z];
    for(let a=0;a<n;a++){const b=(a+1)%n;quad(v(P[a],Z),v(P[b],Z),v(I[b],Z),v(I[a],Z));quad(v(I[a],Z),v(I[b],Z),v(I[b],Z1),v(I[a],Z1));if(!past)quad(v(P[b],Z1),v(P[a],Z1),v(I[a],Z1),v(I[b],Z1))}
    if(n==6){const t=.10;quad(v([cx-.1-t,cy-R*.55],3.2),v([cx-.1+t,cy-R*.55],3.2),v([cx+.28+t,cy+R*.55],3.2),v([cx+.28-t,cy+R*.55],3.2))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));return g};
const yoy=(f,g,x0,x1,n,s,d,z)=>{const h=new T.Shape(),X=oraliq(x0,x1,n);X.forEach((x,i)=>h[i?'lineTo':'moveTo'](s*x,Math.max(0,f(x))));for(const x of X.reverse())h.lineTo(s*x,Math.max(0,g(x)));return new T.ExtrudeGeometry(h,{depth:d,bevelEnabled:false}).translate(0,0,z)};
/** Oyna shakli. L: [u0,u1,bo'lak soni,pasti,tepasi] bo'laklari, tepasi tomgacha */
export const oynaG=(v,L)=>{const o=v<-1?-1:1,g=L.map(([a,b,n,y0,y1])=>tasma(oraliq(a,b,n),u=>[[o*u,Math.min(y1,OYN(u)),v],[o*u,y0,v]]).toNonIndexed()),m=mergeGeometries(g),p=m.attributes.position,t=m.attributes.uv,N=m.attributes.normal;for(let i=0;i<p.count;i++){t.setXY(i,(p.getX(i)+EN)/126,p.getY(i)/27);N.setXYZ(i,0,0,o)}return m};
/** Oyna panjarasi: har 3 m da tik, har 1.5 m da yotiq ingichka tirgak */
export const panjara=(v,past)=>{const g=[],o=v<-1?-1:1,z=v+o*.06;for(let u=-EN;u<=EN+.1;u+=3){const b=abs(u)<ESH-.1?ESHB:0;g.push(box(.10,OYN(u)-b,.16,u,b,z))}for(let y=1.5;y<23;y+=past?3:1.5){let a=null;for(let u=-EN;u<=EN+.1;u+=1.5){const ok=OYN(u)>y&&!(y<ESHB&&abs(u)<ESH);if(ok&&a===null)a=u;if((!ok||u>EN-.1)&&a!==null){const e=ok?u:u-1.5;if(e>a)g.push(new T.BoxGeometry(e-a,.07,.1).translate((a+e)/2,y,z));a=null}}}g.push(box(2*ESH+.6,.3,.3,0,ESHB,z));return mergeGeometries(g)};
// Oyna rasmi: kunduzi osmon aksi, kechasi ichki qavatlar yorug'i
const oynaR=()=>{const H=(y,h)=>h-y/27*h,map=tex(cv(1024,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(.12,'#6f86b2');q.addColorStop(.5,'#4f638f');q.addColorStop(.8,'#37466a');q.addColorStop(1,'#212b3e');g.fillStyle=q;g.fillRect(0,0,w,h);const r=rng(4);for(let i=0;i<42;i++)for(let j=0;j<18;j++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'0,12,40'},${r()*.10})`;g.fillRect(i*w/42,j*h/18,w/42,h/18)}g.fillStyle='rgba(16,26,40,.35)';for(const y of[5.5,11.2])g.fillRect(0,H(y,h)-3,w,5)}),{clamp:1}),
    em=tex(cv(1024,256,(g,w,h)=>{g.fillStyle='#2a1c10';g.fillRect(0,0,w,h);const r=rng(6),X=u=>(u+63)/126*w;for(const[a,b,c]of[[0,5.4,'#e0ab6a'],[5.9,11,'#cf8f4e'],[11.5,17,'#a86f3d'],[17,27,'#3a2a1c']]){const q=g.createLinearGradient(0,H(b,h),0,H(a,h));q.addColorStop(0,'#fff0d0');q.addColorStop(.12,c);q.addColorStop(1,a>16?'#6b4a2c':c);g.fillStyle=q;g.fillRect(0,H(b,h),w,H(a,h)-H(b,h))}
      for(let i=0;i<60;i++){const u=-62+r()*122,l=[0,5.9,11.5][r()*3|0];g.fillStyle=r()<.5?'rgba(60,34,18,.55)':'rgba(255,236,200,.55)';g.fillRect(X(u),H(l+1+r()*3.4,h),8+r()*26,H(0,h)-H(1+r()*2.4,h))}g.fillStyle='rgba(30,20,14,.8)';for(let u=-57;u<60;u+=12)g.fillRect(X(u)-3,0,6,h);g.fillStyle='rgba(20,14,10,.75)';for(let i=0;i<70;i++)g.fillRect(X(-60+r()*120),H([1.7,7.5,13.1][r()*3|0],h),2.4,h*.064);g.strokeStyle='rgba(255,226,176,.9)';g.lineWidth=2;for(let i=-8;i<50;i++){g.beginPath();g.moveTo(i*26,H(23,h));g.lineTo(i*26+50,H(18,h));g.moveTo(i*26+50,H(23,h));g.lineTo(i*26,H(18,h));g.stroke()}
      g.fillStyle='rgba(8,12,18,.85)';for(let i=0;i<=42;i++)g.fillRect(i*w/42-.8,0,1.6,h);for(let j=0;j<18;j++)g.fillRect(0,j*h/18-.5,w,1)}),{clamp:1});return{map,em}};

export function buildTerminal(W,{site,M,lowQ,uvS,near,T0}){
  const R_=oynaR();Object.assign(M,{tW:std({color:0xe9eaec,roughness:.42}),tU:std({color:0xe6e5e1,roughness:.5,emissive:new T.Color(.42,.235,.085),emissiveIntensity:0}),tB:std({color:0x33261f,emissive:new T.Color(.20,.085,.026),emissiveIntensity:0,roughness:.5,metalness:.35,side:2,map:tex(cv(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#8d8d8d';for(let i=0;i<8;i++)g.fillRect(i*16,0,1.5,128);g.fillRect(0,0,128,1.5)}))}),tR:std({color:0x8a7767,roughness:.62,metalness:.15,map:tex(cv(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#b9b4ae';for(let i=0;i<8;i++)g.fillRect(i*16,0,2.2,128);g.fillRect(0,0,128,2)}))}),
    tG:std({map:R_.map,roughness:.10,metalness:.35,emissive:0xffffff,emissiveMap:R_.em,emissiveIntensity:0}),tS:std({color:0x3c5a26,roughness:1,map:tex(cv(64,64,g=>{const r=rng(3);g.fillStyle='#9a9a9a';g.fillRect(0,0,64,64);for(let i=0;i<420;i++){g.fillStyle=`rgba(${r()<.5?'255,255,210':'20,40,10'},.55)`;g.fillRect(r()*64,r()*64,3,2)}}))}),tP:std({color:0x5d6a78,roughness:.45,metalness:.4}),tK:std({color:0x10161d,roughness:.12,metalness:.5,emissive:0xe8a860,emissiveIntensity:0}),
    gulz:std({map:tex(cv(256,64,(g,w,h)=>{g.fillStyle='#33511f';g.fillRect(0,0,w,h);const r=rng(12);for(let i=0;i<520;i++){g.fillStyle=['#c8402a','#e8842c','#f3efe6','#e9c33b','#5d8a35','#3f6a28'][r()*6|0];g.beginPath();g.arc(r()*w,r()*h,1.6+r()*1.8,0,7);g.fill()}})),roughness:.95}),suvz:new T.MeshStandardMaterial({color:0x0b4a5e,roughness:.06,metalness:.1,emissive:0x1fa8d8,emissiveIntensity:.5})});
  M.tL=new T.MeshStandardMaterial({color:0xb9b2a4,emissive:new T.Color(6,3.9,1.7),emissiveIntensity:0});W.jwin.push(M.tG,M.tK,M.tL,M.tU,M.tB);W.waters?.push(M.suvz);
  const o=site(TF.x,TF.z,TF.a,1500),X={L:TL,M:TM,g:o.g,uz:[],tav:[]};X.oyS=M.tG.map;W.terminal=X;/* perronga mahalla ko'chasi, devor va maysazor chizilmaydi */W.perron=(x,z)=>{const[u,v]=TM(x,z);return u>-98&&u<80&&v<-79&&v>-172||abs(u-10)<62&&v<=-172&&v>-235};
  const UU=oraliq(-66.5,66.5,76),OQ=-82;
  // tom: usti, qalin cheti, ostki jigarrang qoplamasi va undagi ikki yorug' chiziq
  const P=(u,y,v)=>[u,y,v],ost=(u,v)=>{const t=v>0?v/12:v<-CHQ?(-CHQ-v)/(-CHQ-OQ):0;return OYN(u)+(TOM(u)-1.05-OYN(u))*t};
  o.P('tR',teskari(tasma(UU,u=>[P(u,TOM(u),12),P(u,TOM(u),OQ)],6,6)),teskari(tasma(UU,u=>[P(u,TOM(u)-1.05,12),P(u,TOM(u),12)],6,6)),tasma(UU,u=>[P(u,TOM(u)-1.05,OQ),P(u,TOM(u),OQ)],6,6));
  for(const s of[-1,1]){const k=s*66.5,f=tasma([12,OQ],v=>[P(k,TOM(k)-1.05,v),P(k,TOM(k),v)],6,6);o.P('tR',s>0?teskari(f):f)}
  const ostT=(a,b)=>o.P('tB',tasma(UU,u=>[P(u,ost(u,a),a),P(u,ost(u,b),b)],6,6));ostT(11.98,0);ostT(-CHQ,OQ+.02);for(const s of[-1,1])o.P('tB',tasma([63,64.75,66.5],q=>[P(s*q,OYN(q),0),P(s*q,OYN(q),-CHQ)],6,6));
  for(const v of[2.2,10.6]){const g=tasma(UU,u=>[P(u,ost(u,v)-.06,v),P(u,ost(u,v+.28)-.06,v+.28)]);o.P('tL',g,teskari(g.clone()))}
  // old va orqa oyna, yon devorlar
  const E3=(U0,n,y)=>[[-U0,-ESH,n,.12,y],[-ESH,ESH,4,ESHB,y],[ESH,U0,n,.12,y]],mG=(g,m,sh)=>{const q=new T.Mesh(g,m);q.castShadow=!!sh;q.soya=sh;q.receiveShadow=true;o.g.add(q);return q};X.uz.push(mG(oynaG(0,E3(EN,19,99)),M.tG,1),mG(oynaG(-CHQ,E3(33,9,5.4)),M.tG));mG(oynaG(-CHQ,[[-EN,EN,42,5.4,99],[-EN,-33,10,.12,5.4],[33,EN,10,.12,5.4]]),M.tG,1);
  o.P('tP',panjara(0,lowQ),panjara(-CHQ,1));o.P('tW',box(126,.12,.4,0,0,0),box(126,.12,.4,0,0,-CHQ));
  for(const s of[-1,1]){const y=OYN(63);o.P('tW',box(.4,y,CHQ-12,s*EN,0,-45.3));o.P('tK',box(.44,y,12,s*EN,0,-6));for(const h of[2,7.2,12.8])o.P('tK',box(.5,2.6,CHQ-18,s*EN,h,-46.5));for(let v=0;v>=-12;v-=3)o.P('tP',box(.52,y,.1,s*EN,0,v));for(let h=3;h<y;h+=3)o.P('tP',box(.52,.07,12,s*EN,h,-6));
    // yon tomondagi past qism
    o.P('tW',box(7.4,.7,27.4,s*66.3,4.9,-13));o.P('tK',box(6.4,4.9,26,s*66.4,0,-13));for(let v=0;v>=-26;v-=3.25)o.P('tP',box(6.5,4.9,.1,s*66.4,0,v));o.P('tW',box(6.6,.5,26.2,s*66.4,0,-13));
    // qanot
    o.P('tW',yoy(TT,TO,18.5,63.4,40,s,2.0,2.5),yoy(IT,IO,33.3,63.4,26,s,1.3,2.7),box(.35,6,1.2,s*63.2,6.6,2.7));o.P('tU',uya(s,lowQ))}
  // kirish yoyi
  {const A=x=>6.3*(1-Math.pow(abs(x)/16.6,2.1)),B=x=>5.75*(1-Math.pow(abs(x)/15.7,2.1)),h=new T.Shape(),X0=oraliq(-16.6,16.6,40);X0.forEach((x,i)=>h[i?'lineTo':'moveTo'](x,Math.max(0,A(x))));for(const x of oraliq(-15.7,15.7,40).reverse())h.lineTo(x,Math.max(0,B(x)));o.P('tW',new T.ExtrudeGeometry(h,{depth:5.2,bevelEnabled:false}));const g=tasma(oraliq(-14.5,14.5,24),u=>[P(u,B(u)-.05,4.3),P(u,B(u)-.05,4.5)]);o.P('tL',g,teskari(g.clone()))}
  // eshik romi va tavaqalari. Tavaqa shakli bitta, joyi har kadrda X.eshik bilan suriladi
  for(const v of[0,-CHQ])for(const s of[-1,0,1])o.P('dark',box(.24,ESHB,.3,s*ESH,0,v));const tv=mergeGeometries([new T.BoxGeometry(1.42,2.96,.05).translate(0,1.58,0)]),tr=mergeGeometries([box(1.46,.09,.09,0,.02,0),box(1.46,.09,.09,0,3.02,0),box(.07,3.0,.09,-.7,.05,0),box(.07,3.0,.09,.7,.05,0)]);
  {const juft=(g,x,z=0)=>mergeGeometries([-3,3].map(c=>g.clone().translate(c+x,0,z))),turg=[];for(const[v,q]of[[0,-.16],[-CHQ,.16]])for(const s of[-1,1]){/* ikki juftning bir tomonga suriladigan tavaqalari birga yuradi */const e=new T.Group();e.position.set(s*.72,0,v+q);e.add(new T.Mesh(juft(tv,0),M.tK),new T.Mesh(juft(tr,0),M.dark));o.g.add(e);X.tav.push({e,x:s*.72,s,v,k:0});e.children[0].esh=1;X.uz.push(e.children[0]);turg.push(juft(tv,s*2.12,v));for(const c of[-3,3])o.P('dark',box(.07,ESHB,.14,c+s*1.43,0,v))}
   const f=new T.Mesh(mergeGeometries(turg),M.tK);f.esh=1;o.g.add(f);X.uz.push(f)}
  // odam yaqinlashsa eshik o'zi ochiladi
  X.eshik=(dt,x,z)=>{const[u,w]=TM(x,z);for(const q of X.tav){const och=abs(u)<8&&abs(w-q.v)<6.5?1:0;if(q.k==och)continue;q.k=Math.max(0,Math.min(1,q.k+(och?dt:-dt)*1.9));const e=q.k*q.k*(3-2*q.k);q.e.position.x=q.x+q.s*1.38*e}};
  // yozuvlar: suratdagi joyida va o'lchamida
  const Y={font:'700 150px Arial,Helvetica,sans-serif'};o.word('NAMANGAN INTERNATIONAL AIRPORT',{w:43.4,h:2.3,fg:'#eef0fb',em:1.9,...Y},.1,13.17,.28);o.word('UZBEKISTAN',{w:8,h:1.25,fg:'#d9d3c6',em:1.5,...Y},.75,17.7,.28);o.word('Airports',{w:10.8,h:2.5,fg:'#e6e7f5',em:1.7,...Y},-.55,16.2,.28);
  {const t=tex(cv(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.translate(128,128);g.strokeStyle=g.fillStyle='#d8b25c';g.lineWidth=9;for(const r of[116,84]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}for(let i=0;i<20;i++){g.save();g.rotate(i*PI/10);g.beginPath();g.arc(0,-100,8,0,7);g.fill();g.restore()}g.rotate(PI/4);g.beginPath();g.ellipse(0,0,8,58,0,0,7);g.fill();g.beginPath();g.moveTo(0,-20);g.lineTo(58,22);g.lineTo(58,33);g.lineTo(0,14);g.lineTo(-58,33);g.lineTo(-58,22);g.fill();g.beginPath();g.moveTo(0,36);g.lineTo(22,54);g.lineTo(22,61);g.lineTo(0,54);g.lineTo(-22,61);g.lineTo(-22,54);g.fill()}),{clamp:1}),m=new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.5,roughness:.4,metalness:.3});m.userData.em=1.6;W.words.push(m);const q=new T.Mesh(new T.PlaneGeometry(3.9,3.9),m);q.position.set(7.6,16.73,.28);o.g.add(q)}
  for(const[u,v,w,d,h]of TOSIQ)o.col(u,v,w,d,h);
  for(const[u,v]of MACH){o.col(u,v,.4,.4,8);o.lamp(u,v-6,30,[1,.94,.82])}for(const[u,v]of[[-62,-120],[-20,-124],[14,-205],[12,-138]])o.lamp(u,v,26,[.9,.9,.86]);
  // samolyot atrofida yuriladi, ostidan o'tilmaydi: gavda, dvigatel va g'ildiraklar to'siq
  for(const[t,u,v,h]of PARK_){const c=Math.cos(h),n=Math.sin(h),q=(x,z,w,d,y=3)=>{const p=TL(u+x*c+z*n,v-x*n+z*c);W.bAdd({x:p[0],z:p[1],w:w/2,d:d/2,c:Math.cos(TF.a+h),s:Math.sin(TF.a+h),h:y})};if(t=='a'){q(-1,0,33,2.6,6);for(const s of[-1,1]){q(3.6,s*5.75,4.8,2.2);q(-1.3,s*3.4,1.2,1.2)}q(12.65,-4.9,1.8,6.2)}else if(t=='j'){q(-.4,0,17,1.9);for(const s of[-1,1])q(-1.2,s*4.6,2.2,7)}else{q(-1,0,10,2.3);q(-8.5,0,3.4,.6)}}
  for(let u=-48;u<=48;u+=16)o.lamp(u,5,11,[.72,.56,.36]);for(let u=-54;u<=54;u+=18){o.lamp(u,-10,17,[1,.84,.60]);o.lamp(u,-21,15,[1,.84,.60])}for(const v of[-38,-54,-70])for(const u of[-24,-8,8,24])o.lamp(u,v,14,[1,.86,.64]);

  /* ---------- Bino oldi: yo'lka, piyoda o'tish joyi, to'siq ustunchalar ---------- */
  o.floor('pav',140,17,0,8.4,.012,3);o.floor('pav',12,54,69,-20,.011,3);o.floor('pav',12,54,-69,-20,.011,3);for(let v=18;v<24.6;v+=1)o.floor('line',4.2,.5,0,v,.035);for(const u of[-26,26])for(let v=18;v<24.6;v+=1)o.floor('line',3.4,.5,u,v,.035);
  for(let u=-14.1;u<=14.2;u+=1.62){o.P('steel',cyl(.075,.085,.82,u,0,6.2,10));o.col(u,6.2,.17,.17,.9)}
  for(const u of[-57,-45,-33,-21,21,33,45,57]){o.P('steel',cyl(.06,.11,7.6,u,0,15.6,8),box(.08,.08,1.7,u,7.55,16.2));o.P('lamp',box(.22,.07,.9,u,7.48,16.8));o.lamp(u,17.5,17,[1,.86,.62])}
  for(const u of[-51,-39,-27,27,39,51]){o.P('conc',box(.5,.42,.5,u-.85,0,9.6),box(.5,.42,.5,u+.85,0,9.6));o.P('wood',box(2.4,.07,.5,u,.42,9.6),new T.BoxGeometry(2.4,.42,.06).rotateX(.2).translate(u,.72,9.33));o.col(u,9.5,2.4,.6,.9)}

  /* ---------- O'rtadagi maydon: uchta favvora, maysazor, gulzor, o'rindiq va bayroqlar ---------- */
  {const Q=[[-37.4,25.1],[40.4,25.1],[43.6,26.1],[46,28.6],[46.6,31.4],[44.9,34.8],[13.6,70.6],[9,73.5],[-8.2,73.5],[-12,70.6],[-41.3,35.6],[-43.2,31.6],[-42.9,28.9],[-40.9,26.2]],sh=(p,y,m,k=3,t=null)=>{const h=new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1])));if(t)h.holes.push(new T.Path(t.map(q=>new T.Vector2(q[0],-q[1]))));o.P(m,uvS(new T.ShapeGeometry(h).rotateX(-PI/2).translate(0,y,0),k))};sh(Q,.016,'pav');
   const may=(p)=>{let cx=0,cy=0;for(const q of p){cx+=q[0]/p.length;cy+=q[1]/p.length}const ic=(k)=>p.map(q=>{const d=Math.hypot(q[0]-cx,q[1]-cy);return[cx+(q[0]-cx)*(1-k/d),cy+(q[1]-cy)*(1-k/d)]});sh(ic(.2),.13,'gulz',2.2,ic(1.7));sh(ic(1.7),.1,'lawn',5);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);o.P('conc',new T.BoxGeometry(L+.16,.2,.2).rotateY(-Math.atan2(b[1]-a[1],b[0]-a[0])).translate((a[0]+b[0])/2,.1,(a[1]+b[1])/2))}return[cx,cy]};
   const DR=W.terDar??=[],arc=(u,v,k=1,t=2)=>{const p=o.L(u,v);DR.push([p[0],p[1],t,(t==2?.42:.5)*k,u*2.3+v])},shar=(u,v,k=1)=>o.P('tS',new T.IcosahedronGeometry(.62*k,2).translate(u,.14+.5*k,v)),
     skam=(u,v,a)=>{const g=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z).rotateY(a).translate(u,0,v);o.P('conc',g(.5,.44,.52,-.95,.22,0),g(.5,.44,.52,.95,.22,0));o.P('wood',g(2.3,.07,.5,0,.47,0),new T.BoxGeometry(2.3,.42,.06).rotateX(-.2).translate(0,.76,-.27).rotateY(a).translate(u,0,v));const p=o.L(u,v);W.bAdd({x:p[0],z:p[1],w:1.25,d:.35,c:Math.cos(TF.a+a),s:Math.sin(TF.a+a),h:.9})};
   may([[-35,27.6],[-25,27.6],[-25,33],[-38.5,33],[-38.8,30]]);may([[-21,27.6],[-8,27.6],[-8,33],[-21,33]]);may([[8,27.6],[21,27.6],[21,33],[8,33]]);may([[25,27.6],[38,27.6],[42,30],[41.6,33],[25,33]]);may([[-29.5,46.2],[-9.5,46.2],[-9.5,59],[-19,59]]);may([[10,46.2],[32.4,46.2],[21.6,59],[10,59]]);may([[-16,62.5],[15.6,62.5],[9,70.5],[-9.4,70.5]]);
   for(const[u,v,k,t]of[[-34.5,30.4,1],[-29,30.2,.8],[35.5,30.4,1],[30,30.2,.8],[-23,49,1.1],[-17,55.5,1.2,0],[-12.5,49,.9],[25,49,1.1],[18,55.5,1.2,1],[13.5,49.4,.9],[-9,67,1.1,1],[9,67,1.1,0],[-3.5,68,.9],[3.5,68,.9]])arc(u,v,k,t);for(const[u,v]of[[-18,30.3],[-14.5,30.3],[-11,30.3],[18,30.3],[14.5,30.3],[11,30.3],[-15,51.5],[-20,50.5],[16,51.5],[22,50.5],[0,65]])shar(u,v,1+((u*7|0)&1)*.3);
   // ikki uzun favvora va o'rtadagi sakkiz qirralisi
   const fv=(u,v,w,d)=>{for(const s of[-1,1])o.P('dconc',box(w+.9,.55,.45,u,0,v+s*(d/2+.2)),box(.45,.55,d+.4,u+s*(w/2+.22),0,v));o.P('suvz',new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(u,.42,v));o.col(u,v,w+.9,d+.9,.6);const p=[],V=[],K=[],r=rng(u*9|0);for(let i=0;i<7;i++){const x=u-w/2+w*(i+.5)/7;for(let j=0;j<(lowQ?30:80);j++){p.push(x,.45,v);V.push((r()-.5)*.5,7.2*(1+(r()-.5)*.1),(r()-.5)*.5,.9);K.push(9.8/14.4,r())}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('v',new T.Float32BufferAttribute(V,4));g.setAttribute('k',new T.Float32BufferAttribute(K,2));g.boundingSphere=new T.Sphere(new T.Vector3(u,1.5,v),w/2+2);const q=new T.Points(g,X.jm??=jetMat());q.renderOrder=8;o.g.add(q);for(const s of[-1,0,1])o.lamp(u+s*w*.33,v,7,[1,.82,.5])};
   fv(-22,39.6,17,3.6);fv(23,39.6,17,3.6);{const f=fountain(3.4,3.6,true,{core:1,ring:12,bowl:1});f.position.set(.5,0,39.6);o.g.add(f);W.waters?.push(f.userData.water);o.P('dconc',cyl(4.2,4.4,.32,.5,0,39.6,8));o.col(.5,39.6,6,6,.7);o.lamp(.5,39.6,12,[1,.82,.5])}
   for(const[u,v,a]of[[-30,35.1,0],[-15,35.1,0],[15,35.1,0],[30,35.1,0],[-18,44.4,PI],[18,44.4,PI],[-6.2,52,PI/2],[6.8,52,-PI/2]])skam(u,v,a);
   for(const[u,v]of[[-32,44],[-10,36],[11,36],[33.5,44],[-7,60.6],[7.5,60.6],[0,48]]){o.P('dark',cyl(.06,.1,4.6,u,0,v,8),box(1.2,.08,.1,u,4.55,v));for(const s of[-1,1])o.P('lamp',box(.42,.08,.24,u+s*.5,4.45,v));o.col(u,v,.2,.2,4);o.lamp(u,v,13,[1,.84,.58])}
   // to'rt bayroq
   for(const s of[-29,29]){o.P('granit',box(6,.5,1.5,s,0,45));o.col(s,45,6,1.5,.6)}const fg=new T.PlaneGeometry(3.3,1.8,8,2),q=fg.attributes.position;for(let i=0;i<q.count;i++){const k=q.getX(i)/3.3+.5;q.setXYZ(i,q.getX(i)+1.65,q.getY(i)-k*.25,Math.sin(k*8)*.16*k)}fg.computeVertexNormals();const ft=bayroqT(),fm=std({map:ft,side:2,roughness:.8,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:0});W.jwin.push(fm);const fs=[];for(const u of[-31,-27,27,31]){o.P('steel',cyl(.05,.09,11,u,.5,45,8),new T.SphereGeometry(.12,8,6).translate(u,11.6,45));fs.push(fg.clone().translate(u+.06,10.4,45))}o.g.add(new T.Mesh(mergeGeometries(fs),fm))}

  /* ---------- Avtoturargoh va yo'l bo'yidagi mashinalar ---------- */
  {const L=[],r=rng(5),ty=['cobalt','gentra','spark','nexia2','captiva','damas','cobalt','malibu'],{u:u0,v:v0,w,d}=LOT_,qo=(u,v,h,t)=>{const p=TL(u,v);L.push({t:t||ty[r()*7|0],x:p[0],z:p[1],h:-TF.a+h,c:r()});W.bAdd({x:p[0],z:p[1],w:.9,d:2.2,c:Math.cos(TF.a+PI/2-h),s:Math.sin(TF.a+PI/2-h),h:1.5})};
   o.floor('asp',w,d,u0,v0,.006,8);o.floor('asp',28,7,-54,53,.005,8);
   for(const v of[-13.5,0,13.5])for(let k=-32;k<=32.1;k+=3)o.floor('line',.12,5,u0+k,v0+v,.03);for(const v of[-13.5,0,13.5])for(let k=-30.5;k<32;k+=3)if(r()<.45)qo(u0+k,v0+v,r()<.5?PI/2:-PI/2);
   for(const s of[-1,1])o.P('conc',box(w,.16,.2,u0,0,v0+s*d/2));o.P('conc',box(.2,.16,d,u0-w/2,0,v0));
   for(const u of[-24,0,24]){o.P('steel',cyl(.08,.13,8,u0+u,0,v0+6.7,8));o.P('lamp',box(1.6,.12,.3,u0+u,8,v0+6.7));o.lamp(u0+u,v0+6.7,24,[1,.92,.78]);o.col(u0+u,v0+6.7,.3,.3,5)}
   o.g.parent.add(parkedCars(L))}
  o.done(/^(tL|tS|tU|tB|tK|suvz|granit|lamp|wood)$/);return o}/* bular tom ostida yoki yerga yopishgan: soyasi ko'rinmaydi */

/** O'yin tomoni: eshiklar, ichki zal va samolyotlarni yaqinlashganda yuklash, styuardessaning kutib olishi */
export function makeTer(G){const X=G.W.terminal,{P,F}=G,J={ich:false,I:null,S:null,odam:()=>J.I&&J.yaqin?J.I.O.filter(a=>a.ps!='sit').map(a=>a.m):[]};if(!X)return{ich:false,tick(){},act(){return null},odam:()=>[]};
  // ikki bo'lak: [modul, yaqinlashganda yuklanadigan masofa, olib tashlanadigan masofa]. Telefonda kechroq yuklanadi, ertaroq bo'shaydi
  const low=G.low,Q={I:['./terminal_ich.js',low?95:150,low?170:260],S:['./samolyot.js',low?230:380,low?330:520]},H={},kut={I:0,S:0},nom=G.W.joylar?.find(q=>q.n=='Namangan aeroporti');let t0=0,salom=0;
  const ol=k=>{if(J[k]||H[k]||kut[k]>0)return;H[k]=1;import(Q[k][0]).then(async m=>{const i=m.ichYasa({scene:G.scene,low,X});try{await G.tayyor?.()}catch{}H[k]=0;J[k]=i;if(k=='I')oyna(1)}).catch(e=>{H[k]=0;kut[k]=8;console.error(e)})};
  // ichki zal tayyor bo'lsa oynalar shaffof bo'ladi, aks holda osmon aksi va yorug' oynalar surati turadi
  const oyna=b=>{for(const q of X.uz){q.eski??=q.material;q.material=b?q.esh?J.I.onE:J.I.on:q.eski;q.castShadow=!b&&!!q.soya;q.renderOrder=b?4:0}};
  J.act=()=>{if(!F.on||!J.I||!J.ich||G.gapda())return null;const m=J.I.mez.position,[u,v]=TM(F.x,F.z);return Math.hypot(u-m.x,v-m.z)<2.6?{t:'Styuardessani tinglash',f:()=>ayt()}:null};
  const ayt=()=>{const m=J.I.mez.position;G.gapir([G.SALOM],{n:'Styuardessa',at:TL(m.x,m.z)});salom=1;t0=0};
  J.tick=dt=>{const M=F.on?F:P,d=Math.hypot(M.x-TL(0,-40)[0],M.z-TL(0,-40)[1]),[u,v]=TM(M.x,M.z);for(const k of['I','S']){if(kut[k]>0)kut[k]-=dt;if(d<Q[k][1]+40)ol(k);else if(d>Q[k][2]+40&&J[k]){if(k=='I')oyna(0);J[k].off();J[k]=null}}
    J.ich=F.on&&abs(u)<EN&&v<-.1&&v>-CHQ+.1;if(nom)nom.yop=J.ich;J.yaqin=F.on&&d<90;if(d<170)X.eshik(dt,F.on?F.x:1e6,F.on?F.z:1e6);t0+=dt;
    if(J.I){const gap=salom&&t0<1+(G.uz?.(G.SALOM)||7)&&G.gapda();J.I.tick(dt,J.ich,u,v,gap);
      // har kirgan odamga bir marta: ostonadan o'tganda salomlashadi. Chiqib, 40 metrdan uzoqlashib qaytsa, yana kutib oladi
      if(salom&&!J.ich&&d>95)salom=0;if(!salom&&J.ich&&v>-9&&abs(u)<9&&!G.gapda()&&!F.ride)ayt()}
    if(J.S){J.S.tick(dt);
      // yo'l tomondan qaralganda samolyotlar bino ortida to'liq yashirinadi: ular chizilmaydi
      const C=G.kam.position,[p,w]=TM(C.x,C.z),b=J.S.q;let yop=w>12&&C.y<9;if(yop)for(const e of[b.min.x,b.max.x])for(const z of[b.min.z,b.max.z])if(abs(p+(e-p)*w/(w-z))>EN-1)yop=false;J.S.g.visible=!yop}};
  return J}
