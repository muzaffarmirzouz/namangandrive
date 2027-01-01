// Xamrox (sobiq Oxunboboyev) ko'chasining sud tomondagi boshi: Dr. Ahmad tibbiyot markazi, ko'z va LOR klinikasi, Grand Business (Korzinka).
// Ko'cha panoramasiga qarab chizilgan, o'rni xarita bo'yicha.
import * as T from 'three';
import {PI,HP,box,cyl,tosh,qopla,yozuvAtlas,dastgoh} from './jihoz.js';
import {old,ombor,fas,panjara,katta,maydon,birlash} from './kocha_asbob.js';
const J=(x,y,q,w,d,jan=0)=>({j:old(x,y,q,d,jan),w,d}),AHM=J(1598,-424,58.4,22.5,19.5,1),GRB=J(1493.4,-405.2,59.8,52.5,48.5),
  // klinika egri shaklda: old yuzi ko'cha bo'ylab, keyin yumaloq oyna va janubga burilgan qanot (chapdan o'ngga)
  A=[1585.6,-426.3],B=[1577.4,-439.4],C=[1575.5,-452.2],D=[1580.9,-468.6],E_=[1593.2,-464.6],G_=[1588.6,-447],H_=[1595.3,-432.5];
export const XM3FIX=(()=>{const o=[];qopla(o,AHM.j,AHM.w,AHM.d,7,-AHM.d/2);qopla(o,GRB.j,GRB.w,GRB.d+6,8,-GRB.d/2+3);qopla(o,GRB.j,GRB.w+4,16,8,15);for(const[x,y]of[[1586,-436],[1582,-448],[1586,-460]])o.push({x,z:-y,r:8});return o})();
const{R_,yop}=ombor(1024);
// Dr. Ahmad: oq fasad, qora balkonlar, tepa qavati ravoqli, pastki ikki qavati to'q kulrang tosh va oyna
R_('ahm',7.5,22.4,13,(g,o,r,W,H)=>{fas('#eceae4',4,[['.',.12],['d',1.15],['.',.1],['o',1],['.',.12]],{yuq:.9,past:7.6,ram:'#fbfaf6',ac:.1,oh:.6,kar:'#dcd9d0',karq:.14})(g,o,r,W,H);for(const[x,w]of[[1.05,2.1],[4.65,1.85]]){g.fillStyle='#fbfaf6';g.beginPath();g.arc(x+w/2,1.5,w/2,PI,0);g.fill();g.fillStyle='#35434f';g.beginPath();g.arc(x+w/2,1.5,w/2-.22,PI,0);g.fill()}
  g.fillStyle='#34373b';g.fillRect(0,H-7.6,W,7.6);g.fillStyle='#4a4e53';g.fillRect(0,H-7.6,W,.5);g.fillRect(0,H-3.9,W,.25);for(const x of[.45,4.05]){o(x,H-6.8,3,2.7,1);o(x,H-3.1,3,3,0,1);g.fillStyle='rgba(200,214,212,.35)';g.fillRect(x,H-6.8,3,2.7)}});
R_('ahy',9.75,22.4,7,(g,o,r,W,H)=>{tosh(g,W,H,'#eceae4',r,40);g.fillStyle='#dcd9d0';for(let j=0;j<5;j++)g.fillRect(0,.9+j*3.47,W,.14);g.fillStyle='#34373b';g.fillRect(0,H-7.6,W,7.6)});
// klinika: kulrang hoshiyali baland oyna, oq plitka va qora deraza ustunlari, yumaloq oyna
R_('kz1',7,13.3,12,(g,o,r,W,H)=>{g.fillStyle='#7b7f82';g.fillRect(0,0,W,H);for(let i=0;i<4;i++)for(let j=0;j<7;j++)o(1+i*(W-2)/4,1.9+j*1.65,(W-2)/4,1.65,j,0,.1);g.fillStyle='rgba(122,164,180,.45)';g.fillRect(1,1.9,W-2,H);g.fillStyle='#2f3e48';for(let i=1;i<4;i++)g.fillRect(1+i*(W-2)/4-.04,1.9,.08,H);for(let j=1;j<7;j++)g.fillRect(1,1.9+j*1.65,W-2,.07)});
R_('kz2',7.2,13.3,12,(g,o,r,W,H)=>{tosh(g,W,H,'#e9e9e7',r,20);g.fillStyle='rgba(90,90,90,.28)';for(let y=.5;y<H;y+=.75)g.fillRect(0,y,W,.03);for(let x=.6;x<W;x+=1.2)g.fillRect(x,0,.03,H);for(const x of[.9,4.3]){g.fillStyle='#64686c';g.fillRect(x,0,2,H);for(let j=0;j<3;j++){g.fillStyle='#e9e9e7';g.fillRect(x+.3,1.9+j*3.8,1.4,1.35);o(x+.3,3.5+j*3.8,1.4,2,j)}}});
R_('kz3',2.3,13.3,14,(g,o,r,W,H)=>{for(let i=0;i<2;i++)for(let j=0;j<11;j++)o(i*W/2,j*1.2,W/2,Math.min(1.2,H-j*1.2),j,0,.1);g.fillStyle='rgba(122,164,180,.6)';g.fillRect(0,0,W,H);g.fillStyle='#31454f';for(const x of[0,W/2-.03,W-.05])g.fillRect(x,0,.06,H);for(let y=0;y<H;y+=1.2)g.fillRect(0,y,W,.06)});
R_('kz4',7,5.2,13,(g,o,r,W,H)=>{g.fillStyle='#7b7f82';g.fillRect(0,0,W,H);for(let i=0;i<2;i++)o(.25+i*3.45,1.7,3.1,3.4,0,1)});
// Grand Business: oq plitka, ko'k tasma derazalar; qator oq taxta va naqshli tasma; o'rtasi to'q kulrang
R_('gbw',11,15.9,12,(g,o,r,W,H)=>{tosh(g,W,H,'#d9dcdf',r,20);g.fillStyle='rgba(90,96,104,.25)';for(let y=.3;y<H;y+=.5)g.fillRect(0,y,W,.03);for(let x=.5;x<W;x+=.8)g.fillRect(x,0,.03,H);g.fillStyle='#565f68';g.fillRect(0,0,W,1);for(let j=0;j<4;j++)for(const[x,w]of[[.15,1.9],[2.5,4],[7,3.7]]){const y=1.5+j*3.6;g.fillStyle='#eef0f1';g.fillRect(x-.1,y-.1,w+.2,2);o(x,y,w,1.8,j,0,.1);g.fillStyle='rgba(34,62,190,.5)';g.fillRect(x,y,w,1.8);g.fillStyle='#e4e7e9';for(let k=1;k<w/.62;k++)g.fillRect(x+k*.62,y,.07,1.8);g.fillRect(x,y+.5,w,.06)}});
R_('gbo',4.6,15.9,13,(g,o,r,W,H)=>{g.fillStyle='#dfe2e4';g.fillRect(0,0,W,H);for(let y=1;y<H;y+=.95){g.fillStyle='#f4f5f6';g.fillRect(0,y,W,.5);g.fillStyle='rgba(60,66,72,.4)';g.fillRect(0,y+.86,W,.09)}g.fillStyle='#565f68';g.fillRect(0,0,W,1);g.fillRect(1.6,1.4,1.3,H-1.4);g.strokeStyle='#c9ced2';g.lineWidth=.07;for(let y=2;y<H;y+=1.05){g.strokeRect(1.8,y-.42,.9,.84);g.beginPath();g.moveTo(1.7,y-.5);g.lineTo(2.8,y+.5);g.moveTo(2.8,y-.5);g.lineTo(1.7,y+.5);g.stroke()}});
R_('gbk',8.8,15.9,11,(g,o,r,W,H)=>{tosh(g,W,H,'#4c5967',r,40);g.fillStyle='#565f68';g.fillRect(0,0,W,1);g.fillStyle='#8b939b';g.fillRect(.9,7.5,7,4.1);g.fillStyle='#3d3430';g.fillRect(1.05,7.65,6.7,3.8);g.fillStyle='rgba(255,255,255,.05)';for(let y=7.9;y<11.4;y+=.3)g.fillRect(1.05,y,6.7,.08)});
R_('gbp',11.5,4.6,12,(g,o,r,W,H)=>{g.fillStyle='#5a6067';g.fillRect(0,0,W,H);for(let i=0;i<3;i++)o(.25+i*3.8,.3,3.4,4.2,0,1)});
R_('pan',4,1.05,24,panjara('#8d8f90','#1b1d20'));
const{F,fasM}=yop();
const{t,Y,yozM,YZ}=yozuvAtlas(1024,384),TR='800 100px "Trebuchet MS",Arial,sans-serif',OQ='#ffffff',QZ='#c4202c';
for(const[n,s,w,h,c,bg]of[['ahm','Dr Ahmad medical center',560,54,QZ,'#eef0f2'],['ahd','DORIXONA, DIAGNOSTIKA VA DAVOLASH MARKAZI',640,40,OQ],['koz','KO‘Z KLINIKASI',340,48,OQ],['lor','LOR CENTER',260,46,OQ],['lab','LABORATORIYA',260,38,'#d9dcde'],['gra','GRAND',260,66,OQ],['bus','BUSINESS',260,52,OQ],['kor','korzinka',290,62,QZ],['dor','DORIXONA',210,38,OQ,'#b8202c'],['ilm','ILMHUB',200,40,'#f2c230','#26282b'],['sha','SHAWARMA',230,40,OQ,'#2c2a28'],['gar','GARANT',240,46,QZ]])t(n,s,w,h,c,bg||0,TR);

export function buildXamrox3(W,X){
  const{R,at,near,project,lowQ}=X,K=dastgoh(W,X,{fas:fasM(W),yoz:yozM(W),F,Y,YZ}),{pav,asf,may,site,dun,harf}=K,{dv,quti,bal,mans,zina}=katta(F,W),{ochiq,old_,yozi,ma}=maydon(W,K,Y,bal,lowQ);
  {const{j,w,d}=AHM,S=site(j,1000),H=22.4,b=w/3;quti(S,{w,d,h:H,f:['ahm',3],s:['ahy',2],b:['ahm',3],c:'#e6e4dd'});S.r('#3c4b4d',mans(w+.5,3,d+.5,0,H,-d/2,1.6));S.r('#dcd9d0',box(w+.7,.3,.5,0,H-.1,.15));
   for(let i=0;i<3;i++){const u=-w/2+i*b;for(const x of[2.1,5.55])S.r('#eceae4',cyl(1.25,1.25,.9,0,0,0,12).rotateX(HP).translate(u+x,H-.15,.35));for(let k=0;k<4;k++)bal(S,'pan',u+2.05,7.95+k*3.47,.03,2.5,.75,1,'#d6d3ca')}
   S.r('#3a3d41',...[0,1,2,3].map(i=>box(.7,7.6,.6,-w/2+.2+i*(w-.4)/3,0,.25)),box(w+.3,.5,.9,0,7.3,.4));harf(S,'ahm',1.9,0,H+1.5,.3);yozi(S,'ahd',.95,0,3.75,.35);S.r('#b9b6ae',box(w-3,.55,3,0,0,1.5));zina(S,-4,3,7,3,'#a9a69f');zina(S,5,3,6,3,'#a9a69f');S.col(0,1.5,w-3,3,.6);
   S.yer(pav,w,4.5,0,5.2,.03,4);S.lamp(-5,4,14);S.lamp(5,4,14);ochiq(j,[-7,5,9],[7,5,9],[0,11,8]);S.done()}
  {// klinika dunyo o'qlarida: +u sharq, +v janub
   const o=[1584,-447],S=dun(o[0],o[1],1000),h0=5.2,H=18.5,P=p=>[p[0]-o[0],o[1]-p[1]],k='#85898c',Q=[A];for(let i=0;i<=6;i++){const f=i/6,g=1-f,m=[1573.4,-446];Q.push([B[0]*g*g+m[0]*2*f*g+C[0]*f*f,B[1]*g*g+m[1]*2*f*g+C[1]*f*f])}Q.push(D,E_,G_,H_);
   const tom=(l,y,h,c)=>{const g=new T.Shape();l.forEach((p,i)=>{const[u,v]=P(p);g[i?'lineTo':'moveTo'](u,-v)});S.r(c,new T.ExtrudeGeometry(g,{depth:h,bevelEnabled:false}).rotateX(-HP).translate(0,y,0))};
   tom(Q,0,H,'#dcdcd9');tom(Q,H,.3,'#8d9092');
   // a dan b gacha devor bo'lagi: n bo'lak nomi yoki rang
   const seg=(a,b,n,y,h,e=.05,rep=1,q)=>{const[u0,v0]=P(a),[u1,v1]=P(b),L=Math.hypot(u1-u0,v1-v0),ry=Math.atan2(-(v1-v0),u1-u0),nu=Math.sin(ry),nv=Math.cos(ry),u=(u0+u1)/2+nu*e,v=(v0+v1)/2+nv*e;if(q)S.r(n,box(L+.12,h,q,0,0,0).rotateY(ry).translate(u,y,v));else dv(S,n,L,h,u,y,v,ry,rep);return[u,v,ry,L]},
    orta_=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],M1=orta_(A,B,.47),M2=orta_(C,D,.62);
   seg(A,M1,'kz1',h0,H-h0);seg(M1,B,'kz2',h0,H-h0);for(let i=1;i<7;i++){seg(Q[i],Q[i+1],'kz3',h0,H-h0);seg(Q[i],Q[i+1],'kz4',0,h0);seg(Q[i],Q[i+1],k,H-1.2,2.6,.25,1,.6);seg(Q[i],Q[i+1],k,h0-.9,.9,.3,1,.7)}
   seg(C,M2,'kz2',h0,H-h0);seg(M2,D,'kz1',h0,H-h0);seg(A,B,'kz4',0,h0,.05,2);seg(C,D,'kz4',0,h0,.05,2);seg(A,B,k,H-1.5,1.8,.2,1,.5);seg(C,D,k,H-1.5,1.8,.2,1,.5);seg(A,B,k,h0-.9,.9,.3,1,.7);seg(C,D,k,h0-.9,.9,.3,1,.7);seg(D,E_,'kz2',h0,H-h0,.05,2);
   const yoz=(a,b,n,y,h,e)=>{const[u,v,ry]=seg(a,b,k,y,.02,e,1,.02);S.y(Y(n,h,0,0,0).rotateY(ry).translate(u,y+h/2,v))};yoz(A,M1,'koz',H-1.2,1.1,.5);yoz(Q[3],Q[5],'koz',H-.6,1.5,.85);yoz(Q[3],Q[5],'koz',h0-.85,.85,.95);yoz(M1,B,'lor',h0-.85,.8,.7);yoz(M1,B,'lab',h0+.1,.75,.7);yoz(M2,D,'koz',H-1.2,.9,.5);
   const q=Q[4],n=[-.99,.1];for(let i=0;i<3;i++)S.r('#a9a69f',box(1.4+i*.7,.5-i*.17,7+i*.8,0,0,0).rotateY(-.1).translate(q[0]-o[0]-.9-i*.3,0,o[1]-q[1]));
   // oldidagi tosh terilgan maydoncha yo'lkagacha
   {const g=new T.Shape(),L=[[1588,-422.5],...Q.slice(0,9),[1579.5,-473]],T_=[],r=R[['q44','q45'].sort((a,b)=>{const f=i=>{const e=project(R[i],1573,446),c=at(R[i],e.s,0);return Math.hypot(c.x-1573,c.z-446)};return f(a)-f(b)})[0]];for(const p of L){const e=project(r,p[0],-p[1]),[c,t]=[1,-1].map(o=>at(r,e.s,o*(r.hw+3.1))).sort((a,b)=>Math.hypot(b.x-p[0],b.z+p[1])-Math.hypot(a.x-p[0],a.z+p[1]));T_.unshift([t.x,-t.z])}
    [...L,...T_].forEach((p,i)=>{const[u,v]=P(p);g[i?'lineTo':'moveTo'](u,-v)});const e=new T.ShapeGeometry(g),a=e.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)/4,a.getY(i)/4);S.m(pav,e.rotateX(-HP).translate(0,.022,0))}
   S.lamp(q[0]-o[0]-5,o[1]-q[1],15);S.done();
   for(const[m,x,y,h]of(lowQ?[['damas',1570,-462,2.2]]:[['damas',1568,-457,2.1],['cobalt',1570.6,-463,2.2],['gentra',1572.5,-468,2.2]]))K.pk(S,m,...P([x,y]),h);
   // yurib o'tib bo'lmaydigan qutilar
   const tq=(a,b,t)=>{const u=(a[0]+b[0])/2,v=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]),N=[-Math.sin(r),Math.cos(r)];W.bAdd({x:u-N[0]*-t/2,z:-(v-N[1]*-t/2),w:L/2,d:t/2,c:Math.cos(r),s:Math.sin(r),h:H})};tq(A,B,11);tq(B,C,10);tq(C,D,12);
   for(const[x,y]of[[1576,-430],[1570,-441],[1568,-452],[1573,-465]])W.bare.push({x,z:-y,r:9})}
  {const{j,w,d}=GRB,S=site(j,1000),y0=5.6,H=21.5,L=-w/2,h=H-y0;S.r('#d3d6d9',box(w,H,d,0,0,-d/2));S.col(0,-d/2,w,d,H);const f=(n,a,b,rep=1)=>dv(S,n,b-a,h,L+(a+b)/2,y0,.04,0,rep);f('gbw',0,19,2);f('gbo',22,25.9);f('gbk',25.9,34.6);f('gbo',34.6,39.4);f('gbw',42,w);dv(S,'gbw',d,h,w/2+.04,y0,-d/2,HP,4);dv(S,'gbw',d,h,L-.04,y0,-d/2,-HP,4);dv(S,'gbw',w,h,0,y0,-d-.04,PI,5);
   S.r('#565f68',box(w+1.2,.7,d+1.2,0,H,-d/2));for(const[a,b]of[[19,22],[39.4,42]])S.r('#d3d8dd',box(b-a,H+1.6,1.1,L+(a+b)/2,0,.3));
   yozi(S,'gra',2.3,L+30.2,H-3.9,.14);yozi(S,'bus',1.5,L+30.2,H-5.9,.14);
   // oldinga chiqqan do'konlar qatori
   quti(S,{w:w+2,d:5,h:4.6,u:.5,v:5,f:['gbp',5],s:['gbp',1],b:0,c:'#5a6067'});S.r('#e6e9eb',box(w+3.4,1,6.4,.5,4.6,2.9));S.r('#565f68',box(w+3.5,.18,6.5,.5,5.6,2.9));harf(S,'kor',1.9,w/2-5,5.9,5.9);harf(S,'gar',1.6,L+29,5.9,5.9);yozi(S,'dor',.8,L+41.5,4.7,6.15);yozi(S,'ilm',.9,L+36.5,4.7,6.15);yozi(S,'sha',.9,L+5,4.7,6.15);
   S.r('#a9a69f',box(w+2,.5,3,.5,0,6.5));for(const u of[-17,2,19])zina(S,u,8,6,3,'#a9a69f');S.col(.5,6.5,w+2,3,.5);S.yer(pav,w+4,3,.5,9.5,.03,4);S.yer(asf,w+4,7,.5,14.3,.014,8);K.mashq(S,ma(11,3),14.3,L+4,4.6,0);for(const u of[-20,-7,7,20])S.lamp(u,9,14);for(let u=-26;u<30;u+=10)ochiq(j,[u,8,8],[u,14,7]);S.done();
   for(const u of[-16,-4,8,15,22]){const p=j.L(u,20);if(near(p[0],p[1]).d>4)W.moreTrees.push([p[0],p[1],(u&3)%3,.8])}}
  const n=(s,x,y,h,k=1)=>[s,x,-y,h,k];W.xam3Names=[n('Dr. Ahmad tibbiyot markazi',1592,-418,28),n('Ko‘z klinikasi va LOR markazi',1577,-446,22),n('Korzinka, Grand Business',1513,-417,26)];
  birlash(K,lowQ?200:140);K.tugat()}
