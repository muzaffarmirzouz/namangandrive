// Xaritada (OSM) uylari chizilmagan, lekin sun'iy yo'ldoshda zich ko'rinadigan mahallalar, zavodlar, maydonlar va bog'lar
// [ko'cha burchagi (gradus), uy oralig'i, qator oralig'i, turi, x,y,...]
const M=[
 // G'irvonsoy ko'chasi: o'ng tomoni boshidan oxirigacha mahalla
 {a:-52,u:19,v:18,k:1,p:[-2192,112,-2262,155,-2307,206,-2348,268,-2394,344,-2440,421,-2480,485,-2524,537,-2560,571,-2430,745,-2330,690,-2240,560,-2170,430,-2120,300,-2125,190]},
 {a:-52,u:19,v:18,k:1,p:[-2700,694,-2735,713,-2776,768,-2810,830,-2828,890,-2650,905,-2580,820,-2620,740]},
 // chap tomoni: Afsona villa (ikki qavatli, to'q tomli)
 {a:-52,u:21,v:21,k:2,p:[-2470,455,-2514,508,-2566,556,-2625,600,-2705,585,-2755,520,-2730,430,-2640,340,-2540,300,-2460,320,-2440,390]},
 // GTA avtomoykadan keyin chap tomoni
 {a:-55,u:19,v:18,k:1,p:[-2745,690,-2790,748,-2826,815,-2848,880,-2990,860,-2960,740,-2880,640,-2780,610]},
 // Aeroport ko'chasidan sharqdagi mahalla va g'arbdagi yangi uylar
 {a:-28,u:22,v:21,k:1,p:[-5082,-1560,-4960,-1420,-4842,-1275,-4640,-1300,-4560,-1500,-4650,-1800,-4790,-1950]},
 {a:-30,u:20,v:24,k:2,p:[-5700,-1690,-5390,-1870,-5420,-1990,-5470,-2010,-5720,-1850]}];
const HL=[[-5146,-1884,78,122,0],[-5208,-2046,96,190,0],[-5096,-1984,74,165,1]];// to'qimachilik fabrikasi
const NEST=[[-5278,-1207,128,17],[-5180,-1165,92,18],[-5105,-1178,70,18]];// qurilayotgan turar joy
const inP=(P,x,y)=>{let r=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if((P[i+1]>y)!=(P[j+1]>y)&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])r=!r;return r};
const seg=(P,x,y)=>{let m=1e9;for(let i=0;i<P.length;i+=2){const k=(i+2)%P.length,ax=P[i],ay=P[i+1],bx=P[k]-ax,by=P[k+1]-ay,t=Math.max(0,Math.min(1,((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by)));m=Math.min(m,Math.hypot(x-ax-t*bx,y-ay-t*by))}return m};
// adir shu yerlarda bo'lmasin: 0 = mahalla ichi, 1 = uzoq
export const mahK=(x,z)=>{let k=1;for(const m of M.slice(0,4)){if(inP(m.p,x,-z))return 0;const d=seg(m.p,x,-z);if(d<45)k=Math.min(k,Math.max(0,(d-6)/39))}return k};
export function mahalla({add,near,hit,rand,low}){let n=0;const dep=low?95:210;
  for(const m of M){const a=m.a*Math.PI/180,c=Math.cos(a),s=Math.sin(a);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<m.p.length;i+=2){const U=m.p[i]*c+m.p[i+1]*s,V=-m.p[i]*s+m.p[i+1]*c;x0=Math.min(x0,U);x1=Math.max(x1,U);y0=Math.min(y0,V);y1=Math.max(y1,V)}
    let r=0;for(let v=y0+9;v<y1;v+=m.v+(r++%2?6.5:0)){let q=0;for(let u=x0+9;u<x1;u+=m.u+(++q%7==0?6:0)){const x=u*c-v*s,y=u*s+v*c,z=-y;if(!inP(m.p,x,y)||rand()<.05)continue;const nd=near(x,z);if(nd.d<13||nd.d>dep&&nd.d<1e8&&low||low&&Math.hypot(x+5066.2,y+1549.45)<.1/* chegaradagi uy: aeroport ko'chasi o'zgarganda qo'shilib, keyingilarini surib yuborardi */)continue;
        const two=m.k==2,w=two?12+rand()*2.5:13+rand()*4,d=two?11+rand()*2:8+rand()*2.5;if(hit(x,z,w+1,d+1,a))continue;add(x,z,w,d,a,nd.d>45,two?11:1,two?2:1);n++;
        if(!two&&rand()<.55&&!low){const e=rand()<.5?-1:1,X=x+(w/2-2.6)*e*c+s*0-(d/2+2.6)*s*1,Y=y+(w/2-2.6)*e*s+(d/2+2.6)*c;if(near(X,-Y).d>12&&!hit(X,-Y,5,5,a))add(X,-Y,5.4,6,a,true,1,1)}}}}
  for(const[x,y,w,d]of HL)if(!hit(x,-y,w,d,.27))add(x,-y,w,d,-.30,true,5,2);for(const[x,y,w,d]of NEST)if(!hit(x,-y,w,d,-.17)&&near(x,-y).d>14)add(x,-y,w,d,-.17,false,2,5);return n}
// bog'lar (zich ekilgan daraxtlar) va futbol maydonlari
const ORCH=[[-5100,-1186,-5010,-1178,-4905,-1200,-4935,-1300,-5075,-1330],[-5205,-1440,-5130,-1290,-5100,-1330,-5108,-1560,-5190,-1700],[-5560,-2110,-5400,-2030,-5520,-2420,-5700,-2370],[-5350,-2260,-5290,-2130,-5180,-2290,-5250,-2560,-5440,-2520]];
export function orchard({near,low,rand}){const o=[];for(const P of ORCH){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<P.length;i+=2){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1])}const st=low?19:12.5;for(let x=x0;x<x1;x+=st)for(let y=y0;y<y1;y+=st){const X=x+(rand()-.5)*2,Y=y+(rand()-.5)*2;if(!inP(P,X,Y))continue;const d=near(X,-Y).d;if(d<12||d>150)continue;o.push([X,-Y,0,.55+rand()*.25])}}return o}
