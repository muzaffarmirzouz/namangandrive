// Lola Jahon bozori: Boburshoh bo'yidagi uch qavatli savdo binosi, Artel burchagi, g'arbiy qanot, ko'p qavatli avtoturargoh,
// ko'k gumbazli yopiq bozor, bekat va ro'parasidagi binolar (Doctor A, Samarqand gilamlari, Boburshohning shimoliy tomoni).
// O'rni sun'iy yo'ldosh rasmidan, ko'rinishi 2026-yilgi ko'cha panoramasidan. Yopiq bozorning yon devorlari ko'chadan ko'rinmaydi: soddalashtirilgan.
import * as T from 'three';
import {PI,HP,GR,box,cyl,beam,joy,tosh,qopla,yozuvAtlas,dastgoh,kopb} from './jihoz.js';
import {old,ombor,katta,maydon,birlash} from './kocha_asbob.js';
const J=(x,y,q,w,d,jan=0)=>({j:old(x,y,q,d,jan),w,d}),Q=-33.25,
  // old bino: ko'chaga qaragan yuzi (6131,-3401) dan (6321,-3526) gacha
  OLD=J(6219.4,-3473.1,Q,227,23,1),
  // g'arbiy qanot: Artel tomoni baland, janubi past
  QN1=J(6076.5,-3447.5,60,42,20,1),QN2=J(6054.5,-3485.5,60,46,20,1),
  TUR=J(5975,-3527,-30,54,45,1),AZP=J(6021,-3542,59,61,22,1),
  YP=J(6167.5,-3587.8,-31,95,113,1),YP2=J(6114,-3535,-31,17,50,1),YP3=J(6230,-3595.5,-31,14,38,1),
  // ichkaridagi past qatorlar: jigarrang tomli
  QT=[[J(6072,-3513,60,30,10,1),'#8a4a36'],[J(6043,-3545,60,50,8,1),'#b9b3a4'],[J(6058,-3552,60,52,9,1),'#1f5a50'],[J(6258,-3531,-34,48,12),'#8a4a36'],[J(6262,-3557,58,20,13,1),'#8a4a36'],[J(6248,-3580,58,20,13,1),'#8a4a36'],[J(6274,-3565,58,20,13,1),'#8a4a36'],[J(6258,-3594,58,36,13,1),'#7e4434'],[J(6218,-3512,-32,24,10),'#9fb0b2']],
  B55=J(6345,-3566,-17,34,12,1),B56=J(6374,-3566,-28,24,14,1),
  // qarshi tomon
  DOK=J(5961,-3364,79,63,18),SAM=J(5924.3,-3428.7,50,62,16),
  FAY=J(6150,-3338,-32,34,16),BEK=J(6199.7,-3370.5,-32,60,16),BTS=J(6242,-3396.5,-29,24,14),KUL=J(6266,-3411.6,-32,38,15),STI=J(6288.3,-3427.2,-32,15.5,12),HYD=J(6312,-3440,-30,37,14),EPA=J(6341,-3453.5,-27,32,14),
  ART=[6077,-3414,6105,-3427,6126,-3404,6103,-3389,6087,-3391],
  HAM=[OLD,QN1,QN2,TUR,AZP,YP,YP2,YP3,...QT.map(a=>a[0]),B55,B56,DOK,SAM,FAY,BEK,BTS,KUL,STI,HYD,EPA];
export const BZFIX=(()=>{const o=[];for(const{j,w,d}of HAM)qopla(o,j,w,d,8,-d/2);for(const[x,y,r]of[[6100,-3408,22],[6010,-3455,30],[6030,-3425,24],[6050,-3392,20],[5985,-3478,18],[6120,-3470,26],[6100,-3500,22],[6150,-3490,24],[6190,-3515,22],[6225,-3545,18],[6285,-3580,14],[6330,-3530,14],[6060,-3590,16],[5950,-3545,12]])o.push({x,z:-y,r});return o})();

const{R_,yop}=ombor(2048),tik=(g,x,y,w,h,q,c='rgba(0,0,0,.3)')=>{g.fillStyle=c;for(let a=x;a<x+w;a+=q)g.fillRect(a,y,q*.4,h)};
const DC=['#b8242e','#2f6fb0','#e9eaea','#26292e','#d9a52c','#1f7a52','#c8641f','#5b2b8a'],vit=(g,o,x,y,w,i)=>{g.fillStyle=DC[i%8];g.fillRect(x,y,w,.8);g.fillStyle=i%8==2||i%8==4?'rgba(30,30,40,.75)':'rgba(255,255,255,.85)';g.fillRect(x+w*.12,y+.24,w*(.5+(i%3)*.12),.32);o(x+.05,y+.85,w-.1,2.35,0,1)};
// old bino: to'q kulrang panjara, ikki qavat oyna, pastda do'konlar; ikkinchi turida o'yin klubi bannerlari
const old3=(ban)=>(g,o,r,W,H)=>{tosh(g,W,H,'#47423d',r,0);g.fillStyle='#544b45';g.fillRect(0,0,W,1.5);tik(g,0,.1,W,1.3,.34);const n=6,b=W/n;for(let i=0;i<n;i++){const x=i*b;for(const[y,h]of[[1.9,2.9],[5.3,2.7]]){if(ban&&y<3&&i!=1){const q=g.createLinearGradient(x,y,x+b,y+h);q.addColorStop(0,['#d98a3a','#8a6a4a','#3a4a7a'][i%3]);q.addColorStop(1,['#5a2f22','#2a2a30','#8a3a6a'][i%3]);g.fillStyle=q;g.fillRect(x+.45,y+.2,b-1.2,h-.3);g.fillStyle='rgba(20,20,24,.75)';for(let k=0;k<4;k++){const u=x+1+k*.8;g.beginPath();g.arc(u,y+1.1+(k%2)*.2,.2,0,7);g.fill();g.fillRect(u-.28,y+1.35,.56,1.3)}}else{o(x+.4,y,b-1.1,h,1,i%2);g.fillStyle='rgba(215,224,230,.16)';g.fillRect(x+.6,y+.1,b*.3,h-.2)}if((i+(y>3))%2==0){g.fillStyle='#d8dad7';g.fillRect(x+b-.75,y+.5,.55,.45);g.fillRect(x+b-.75,y+1.2,.55,.45)}}for(let k=0;k<2;k++)vit(g,o,x+.3+k*(b-.5)/2,8.35,(b-.7)/2,i*2+k+(ban?3:0));g.fillStyle='#2e2a26';g.fillRect(x-.2,0,.4,H);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+.1,0,.06,H)}g.fillStyle='#35302b';for(const y of[4.85,8.05])g.fillRect(0,y,W,.28)};
R_('ol1',28,12,11,old3(0));R_('ol2',28,12,11,old3(1));
R_('olk',23,12,8,(g,o,r,W,H)=>{tosh(g,W,H,'#56504a',r,0);g.fillStyle='#544b45';g.fillRect(0,0,W,1.5);tik(g,0,.1,W,1.3,.34);for(let i=0;i<4;i++){g.fillStyle='#c98f4a';g.fillRect(.5+i*5.7,1.7,4.9,6.3);o(.9+i*5.7,2.1,4.1,2.5,1);o(.9+i*5.7,5.1,4.1,2.5,0,1);vit(g,o,.6+i*5.7,8.4,4.7,i*3+1)}});
R_('ora',28,12,7,(g,o,r,W,H)=>{tosh(g,W,H,'#6d6a68',r,120);for(let i=0;i<9;i++)for(const y of[2,5.4])o(.8+i*3.05,y,1.7,1.7,1);for(let i=0;i<9;i++){g.fillStyle=i%3?'#8d9396':'#3a5f8a';g.fillRect(.4+i*3.05,8.9,2.5,3.1)}tik(g,0,8.9,W,3.1,.2,'rgba(0,0,0,.1)')});
// Artel burchagi: oq romlar orasida katta oynalar
R_('art',7,20.5,12,(g,o,r,W,H)=>{tosh(g,W,H,'#d6dadd',r,0);for(let j=0;j<5;j++){const y=1.5+j*3.75;for(let i=0;i<2;i++)o(.45+i*3.2,y,2.9,2.75,j,j==4?1:0,.5);g.fillStyle='#f1f3f4';g.fillRect(0,y-.35,W,.18);g.fillRect(0,y+2.9,W,.2);g.fillStyle='#aeb5ba';g.fillRect(0,y+3.1,W,.25)}g.fillStyle='#f1f3f4';for(const x of[0,3.4,6.75])g.fillRect(x,0,.28,H);g.fillStyle='#e8ebec';g.fillRect(0,0,W,1)});
// g'arbiy qanot
const qan=H_=>(g,o,r,W,H)=>{tosh(g,W,H,'#3f3b39',r,0);g.fillStyle='#504a47';g.fillRect(0,0,W,1.6);tik(g,0,.1,W,1.4,.32);const q=H_>16?3:2,n=4,b=W/n,F=(H-6.6)/q;for(let j=0;j<q;j++)for(let i=0;i<n;i++){const y=1.9+j*F;o(i*b+.25,y,b-.5,F-.55,j,1);g.fillStyle='rgba(210,224,232,.17)';g.fillRect(i*b+.4,y+.1,b*.35,F-.8);g.fillStyle='#2c2926';g.fillRect(i*b+b/2-.05,y,.1,F-.5)}g.fillStyle='#26221e';g.fillRect(0,H-4.6,W,4.6);for(let i=0;i<4;i++)vit(g,o,i*b+.3,H-3.6,b-.6,i*3+2)};
R_('qn1',21,18,9,qan(18));R_('qn2',23,14.8,9,qan(14.8));
// ko'p qavatli avtoturargoh: jigarrang to'lqinli tasmalar va ochiq qavatlar
R_('tur',18,22,11,(g,o,r,W,H)=>{tosh(g,W,H,'#3a2a24',r,0);for(let j=0;j<6;j++){const y=.2+j*3.35;g.fillStyle='#1c150d';g.fillRect(0,y,W,2.2);for(let i=0;i<2;i++){g.fillStyle=j%3==1?'#a8987a':'#7d705a';g.fillRect(i*9+1.1,y+.45,5.2+((i+j)%3),1.1);g.fillStyle='rgba(20,16,14,.55)';g.fillRect(i*9+1.1,y+.45,8,.35)}if(j){g.fillStyle='#5f4038';g.fillRect(0,y-1.2,W,1.25);g.fillStyle='rgba(20,8,0,.35)';for(let k=0;k<5;k++)g.fillRect(0,y-1.1+k*.24,W,.08)}}g.fillStyle='#5f4038';g.fillRect(0,17.1,W,1.1);g.fillStyle='#46302a';for(const x of[0,8.7,17.5])g.fillRect(x,0,.55,18);for(let i=0;i<4;i++)vit(g,o,.3+i*4.45,18.4,4.15,i*3)});
R_('azp',20,11,9,(g,o,r,W,H)=>{tosh(g,W,H,'#4c4743',r,0);tik(g,0,0,W,1.3,.34);for(let i=0;i<5;i++){o(.4+i*3.95,1.8,3.4,2.5,1);o(.4+i*3.95,4.9,3.4,2.3,0,1);vit(g,o,.3+i*3.95,7.6,3.6,i*3+2)}});
// yopiq bozor devori va past qatorlar (soddalashtirilgan)
R_('yop',24,8.5,7,(g,o,r,W,H)=>{tosh(g,W,H,'#c9c6bb',r,120);g.fillStyle='#8f9a9e';g.fillRect(0,0,W,.7);tik(g,0,.8,W,3.6,.5,'rgba(90,90,84,.1)');for(let i=0;i<6;i++){g.fillStyle=i%3?'#7d868a':'#38506a';g.fillRect(.4+i*4,5.2,3.2,3.3)}tik(g,0,5.2,W,3.3,.24,'rgba(0,0,0,.1)')});
R_('qat',20,3.8,8,(g,o,r,W,H)=>{tosh(g,W,H,'#b9b3a4',r,60);for(let i=0;i<6;i++){g.fillStyle=['#8d9396','#3a5f8a','#a9adab','#6b4a3a'][i%4];g.fillRect(.3+i*3.3,.9,2.8,2.9);g.fillStyle=DC[(i*3)%8];g.fillRect(.3+i*3.3,.25,2.8,.55)}});
R_('b55',17,7.6,9,(g,o,r,W,H)=>{tosh(g,W,H,'#c9cdd0',r,40);g.fillStyle='#8f979c';g.fillRect(0,0,W,.5);for(let i=0;i<5;i++){o(.8+i*3.3,1.2,1.8,1.6,1);vit(g,o,.3+i*3.3,4.3,3,i*3+1)}});
// Doctor A: oq uch qavat, qo'sh derazalar
R_('dok',21,12.6,10,(g,o,r,W,H)=>{tosh(g,W,H,'#dfe5ee',r,40);g.fillStyle='#f3f6f9';g.fillRect(0,0,W,.5);g.fillRect(0,1.1,W,.2);for(let j=0;j<3;j++)for(let i=0;i<7;i++){const x=.7+i*2.95,y=1.9+j*3.5;g.fillStyle='#8a5a48';g.fillRect(x-.08,y-.08,1.66,1.96);o(x,y,.7,1.8,j);o(x+.8,y,.7,1.8,j);if((i*3+j)%4==0){g.fillStyle='#c9ccc9';g.fillRect(x+1.75,y+.9,.75,.5)}}g.fillStyle='#8d8f92';g.fillRect(0,H-.8,W,.8)});
R_('dom',13,14.6,11,(g,o,r,W,H)=>{tosh(g,W,H,'#e6ebf2',r,40);g.fillStyle='#f6f8fa';g.fillRect(0,0,W,.5);for(const x of[1.3,5.4,9.5])for(let j=0;j<3;j++){const y=3.5+j*3.6;g.fillStyle='#8a5a48';g.fillRect(x-.1,y-.1,2.4,j==2?3.6:2.3);if(!j){g.beginPath();g.arc(x+1.1,y,1.2,PI,0);g.fill()}o(x,y,2.2,j==2?3.4:2.1,j,j==2)}});
// Samarqand gilamlari: pushti g'isht, pastda sarg'ish tosh
R_('sam',31,8.6,11,(g,o,r,W,H)=>{tosh(g,W,H,'#c98d74',r,40);g.fillStyle='rgba(120,60,40,.16)';for(let y=.2;y<4.4;y+=.24)g.fillRect(0,y,W,.04);g.fillStyle='#b87a5f';g.fillRect(0,0,W,.5);g.fillStyle='#d8c29a';g.fillRect(0,4.5,W,H-4.5);g.fillStyle='rgba(130,104,62,.35)';for(let y=4.5;y<H;y+=.5)g.fillRect(0,y,W,.05);g.fillStyle='#e3cfa8';g.fillRect(0,4.3,W,.3);for(const x of[17.2,20,22.8,25.6,28.4]){g.fillStyle='#5a3020';g.fillRect(x-.1,1.5,1.5,2.2);g.beginPath();g.arc(x+.65,1.5,.75,PI,0);g.fill();o(x,1.5,1.3,2,1)}g.fillStyle='#8fb0aa';g.fillRect(.8,1.4,11,1.9);g.fillStyle='rgba(220,236,232,.5)';for(let i=0;i<5;i++)g.fillRect(1+i*2.15,1.6,1.8,1.5);for(const x of[.8,5,18,22.4,26.8]){g.fillStyle='#4a2e20';g.fillRect(x-.1,5.3,3.5,3.3);o(x,5.4,3.3,3.1,0,1)}g.fillStyle='#8a2f2a';g.fillRect(9.4,5.6,2.3,3);g.fillStyle='#d9b06a';g.fillRect(9.8,6,1.5,2.2);g.fillStyle='#8a2f2a';g.fillRect(10.2,6.5,.7,1.2)});
// Boburshohning shimoliy tomoni
const tsh=(g,W,H,c,k,r)=>{tosh(g,W,H,c,r,20);g.strokeStyle=k;g.lineWidth=.05;for(let y=0;y<H;y+=.9)for(let x=(y/.9%2)*.6;x<W;x+=1.2){g.beginPath();g.moveTo(x,y);g.lineTo(x+.5+r()*.3,y+.35);g.lineTo(x+1.2,y+.1);g.moveTo(x+.5,y+.35);g.lineTo(x+.45+r()*.3,y+.95);g.stroke()}};
R_('bek',30,8.5,10,(g,o,r,W,H)=>{tsh(g,W,H,'#dccfa8','rgba(140,120,74,.55)',r);g.fillStyle='#8a3a34';g.fillRect(0,0,W,.25);for(let i=0;i<8;i++){const x=1+i*3.65;g.fillStyle='#4a4d50';g.fillRect(x-.3,.8,2.3,2.9);g.fillStyle='#6b4630';g.fillRect(x-.05,1.1,1.8,2.4);o(x+.05,1.2,1.6,2.2,1)}g.fillStyle='#e6e0cf';g.fillRect(0,4.1,W,.3);g.fillStyle='#3a2f63';g.fillRect(8.4,4.6,6.4,1);o(8.6,5.7,2.8,2.7,0,1);o(11.7,5.7,2.8,2.7,0,1);g.fillStyle='#1d1a18';g.fillRect(16.4,4.7,4.6,3.8);for(const x of[1,4.6,22.6,26.3])o(x,5,2.8,3,0,1)});
R_('bts',24,7.4,9,(g,o,r,W,H)=>{tosh(g,W,H,'#e6e5de',r,40);for(let i=0;i<6;i++){o(1+i*3.9,1,1.8,1.7,1);o(1+i*3.9,4.3,1.8,2.4,0,i%2)}g.fillStyle='#b9b6aa';g.fillRect(0,3.6,W,.2)});
R_('kul',19,8,12,(g,o,r,W,H)=>{tsh(g,W,H,'#a9a79d','rgba(60,62,60,.45)',r);g.fillStyle='#e8e4d8';g.fillRect(0,0,W,.35);g.fillRect(0,3.95,W,.2);for(let i=0;i<4;i++){const x=1.3+i*4.6;g.fillStyle='#2b2c2e';g.fillRect(x-.3,1,2.9,2.6);g.fillStyle='#a5652f';g.fillRect(x-.05,1.25,2.4,2.1);o(x+.1,1.4,2.1,1.8,1);g.fillStyle='#26282b';g.fillRect(x-.6,4.4,3.8,3.6);o(x-.4,4.9,3.4,2.9,0,1)}});
R_('sti',15.5,4.6,13,(g,o,r,W,H)=>{tosh(g,W,H,'#55524e',r,0);g.fillStyle='#7c2f2a';g.fillRect(0,0,W,.5);g.fillStyle='#b5622a';g.fillRect(.3,1.3,5,3.3);g.strokeStyle='rgba(90,40,12,.6)';g.lineWidth=.1;for(let i=0;i<4;i++)g.strokeRect(.45+i*1.22,1.5,1.05,2.9);o(5.9,1.6,5.4,2.9,0,1);g.fillStyle='#8f918c';g.fillRect(11.5,.8,4,3.8);o(12,1.9,3,2.6,0,1)});
R_('hyd',18.5,8,10,(g,o,r,W,H)=>{tosh(g,W,H,'#d9cba6',r,60);g.fillStyle='#efe9da';g.fillRect(0,0,W,.3);g.fillRect(0,3.9,W,.2);for(let i=0;i<5;i++){const x=.9+i*3.65;g.fillStyle='#f3f0e6';g.fillRect(x-.15,1,2,2.3);o(x,1.15,1.7,2,1);vit(g,o,x-.4,4.5,2.9,i*3+1)}});
R_('epa',16,8.6,12,(g,o,r,W,H)=>{tosh(g,W,H,'#dda136',r,30);g.fillStyle='#e9e6da';g.fillRect(0,0,W,.3);for(const x of[1.1,11.9]){g.fillStyle='#f4f2ea';g.fillRect(x-.2,1,3.3,2.6);g.fillStyle='#8a4a30';g.fillRect(x+.1,1.25,2.7,2.1);o(x+.4,1.5,2.1,1.6,1);g.fillStyle='#c8202a';g.fillRect(x-.2,4.4,3.3,1.5);o(x-.1,5.9,3.1,1.9,0,1)}g.fillStyle='#8d8f8c';g.fillRect(0,H-.7,W,.7)});
R_('epm',5,9.2,14,(g,o,r,W,H)=>{tosh(g,W,H,'#e0a53a',r,20);g.fillStyle='#f4f2ea';g.fillRect(.9,1.4,3.2,6.6);g.fillStyle='#7a4028';g.fillRect(1.25,1.8,2.5,5.8);o(1.5,4.9,2,2.4,1);g.fillStyle='rgba(50,22,10,.5)';g.fillRect(1.4,4.6,2.2,.12);g.fillRect(2.45,1.9,.08,2.7)});
const{F,fasM}=yop();
const{t,y_,Y,yozM,YZ}=yozuvAtlas(1024,640),TR='800 100px "Trebuchet MS",Arial,sans-serif',O_='#ffffff',K_='#c81e2a';
for(const[n,s,w,h,c,bg]of[['art','artel',300,110,'#0f5a46'],['gam','SPARTAK GAME ARENA',560,44,'#e6e7ea'],['maz','MAOSHGACHA PUL OLING',560,44,O_,'#4a2fa0'],['foz','30 KUN ORTIQCHA TO‘LOVLARSIZ',640,44,'#3a2a8a','#e9e6f6'],['avq','AVTO QISMLAR',300,44,O_,'#26292e'],['avk','AVTO KO‘MAK',300,44,O_,'#2f6fc0'],['mot','MOTORCHI',240,44,'#1f4f9a',O_],
  ['bkt','JAHON BOZORI BEKATI',560,44,'#a8322a'],['zap','MEBEL ZAPCHAST',380,44,O_,'#23272c'],['san','SANTEXNIKA',300,48,O_],['kuy','KUYOV BOLLA',320,46,K_,'#f2f2ef'],['mus','MUSTANG',240,46,'#e0762a','#33353a'],['met','METALL SHOP',280,46,'#f4d23a','#c8242e'],['zad','ZADVIJKA',260,46,'#e9c23a','#2b2d31'],
  ['dok','DOCTOR A',300,60,K_],['hos','MEDICAL          HOSPITAL',620,40,K_],['lab','LABORATORIYA',360,40,'#2f5fb0'],['sam','SAMARQAND GILAMLARI',420,64,'#f0d27a','#2f3b46'],['ist','ISTIQLOL',240,50,'#c9962f'],['uz','uzum',180,50,O_,'#3a2f63'],['esh','ESHIK VA DARVOZA ZAMOKLARI',640,64,O_,'#2f7f86'],['sti','STIMUL',260,60,K_,O_],['hyd','HYDRO PLAST',260,90,O_,'#2f86c8'],['epa','EPA',180,56,O_,K_],['loz','LOLA JAHON BOZORI',520,54,O_,'#1f6b57']])t(n,s,w,h,c,bg,TR);

export function buildBozoruy(W,X){
  const{R,at,near,project,lowQ}=X,FM=fasM(W),K=dastgoh(W,X,{fas:FM,yoz:yozM(W),F,Y,YZ}),{pav,asf,may,site,dun,qar}=K,{dv,quti,mans,zina}=katta(F,W),{ochiq,yozi,ma}=maydon(W,K,Y,()=>{},lowQ),kp=kopb(W,F);
  FM._lo.win=2;// to'q jigarrang devorlar oynadek ko'karib ketmasin
  const BX=[...HAM],ich=(x,y,e=2)=>BX.some(({j,w,d})=>{const a=x-j.x,b=-y-j.z,u=a*j.c-b*j.n,v=a*j.n+b*j.c;return Math.abs(u)<w/2+e&&v<e&&v>-d-e}),dar=(x,y,k,s)=>{if(near(x,-y).d>2&&!ich(x,y))W.moreTrees.push([x,-y,k,s])},arc=(x,y,s)=>{if(!ich(x,y,1))qar(x,y,s)};
  const past=(S,w,d,H,c='#a9a8a2',u=0,e=.5)=>S.r(c,box(w+e,.35,d+e,u,H,-d/2)),
    // ko'pburchak maydon: P - o'yin metrlarida
    yuza=(P,m,h=.014,k=8)=>{const o=[P[0][0],P[0][1]],S=dun(o[0],o[1],760),s=new T.Shape();P.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x-o[0],y-o[1]));const g=new T.ShapeGeometry(s).rotateX(-HP).translate(0,h,0),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/k,p.getZ(i)/k);S.m(m,g);S.done(0)},
    chet=(id,x0,y0,x1,y1,o,q=12)=>{const r=R[id],a=project(r,x0,-y0).s,b=project(r,x1,-y1).s,n=Math.max(1,Math.round(Math.abs(b-a)/q)),L=[];for(let i=0;i<=n;i++){const p=at(r,a+(b-a)*i/n,o);L.push([p.x,-p.z])}return L},
    gabl=(S,c,u,y,v,w,h,l)=>{const q=new T.Shape();q.moveTo(-w/2,0);q.lineTo(0,h);q.lineTo(w/2,0);S.r(c,new T.ExtrudeGeometry(q,{depth:l,bevelEnabled:false}).translate(u,y,v-l))},
    yoy=(S,u,y,v,r=.9)=>S.r('#8a3a34',new T.CylinderGeometry(r,r,1.6,10,1,false,-HP,PI).rotateX(-HP).translate(u,y,v-.8));
  const mash=(x,y,b,n,l,k=0,h=HP)=>{const S=site(joy(x,y,b),420);K.mashq(S,ma(n,k),0,-(ma(n).length-1)*l/2*(n/ma(n).length),l*n/ma(n).length,h);S.done(0)};
  // asfalt maydonlar
  yuza([...chet('q302',5922,-3518,6030,-3375,R.q302.hw+4.2),[6052,-3366],[6070,-3372],[6087,-3391],[6077,-3414],[6033,-3500],[6011,-3523],[5964,-3497],[5938,-3533],[5914,-3541]],asf);
  yuza([...chet('q6',6118,-3372,6345,-3510,R.q6.hw+4.2),[6340,-3556],[6308,-3552],[6321,-3526],[6131,-3401],[6112,-3391]],asf,.016);
  yuza([[6105,-3428],[6124,-3412],[6309,-3546],[6336,-3560],[6262,-3640],[6226,-3690],[6060,-3592],[6000,-3568],[6060,-3510]],asf,.012);
  yuza([...chet('q300',6345,-3496,6165,-3385,R.q300.hw+4.2),[6169,-3364],[6221,-3396],[6278,-3429],[6327,-3457],[6356,-3470]],pav,.02,4);

  // avtoturargoh janubidagi ko'cha
  yuza([[5908,-3527],[5938,-3540],[5992,-3570],[6060,-3612],[6120,-3650],[6113,-3661],[6050,-3625],[5985,-3583],[5915,-3546]],asf,.012);
  /* ---------- old bino: uch qavat, ikkita o'tish yo'li bilan ---------- */
  {const{j,w,d}=OLD,H=12,S=site(j,980),L=27.5,c='#47423d';// u ko'chadan qaraganda o'ngga: + tomoni Artel
   // o'tish yo'llari: [markazi, eni]
   const yo=[[w/2-88.6,7],[w/2-153,7]],B=[[yo[0][0]+3.5,w/2],[yo[1][0]+3.5,yo[0][0]-3.5],[-w/2,yo[1][0]-3.5]];
   for(const[a,b]of B){const l=b-a,u=(a+b)/2;S.r(c,box(l,H,d,u,0,-d/2));S.col(u,-d/2,l,d,H);const n=Math.max(1,Math.round(l/L));for(let i=0;i<n;i++){const x=a+(i+.5)*l/n;S.f(F(Math.abs(x-yo[0][0]-18)<16?'ol2':'ol1',l/n,H,x,0,.04),F('ora',l/n,H,x,0,-d-.04,PI))}}
   for(const[u,e]of yo){S.r(c,box(e,H-4.4,d,u,4.4,-d/2));for(const[z,r]of[[.04,0],[-d-.04,PI]])S.f(F('ol1',e,H-4.4,u,4.4,z,r,.01,.16));S.r('#8f9091',box(.12,4.4,d,u-e/2+.06,0,-d/2),box(.12,4.4,d,u+e/2-.06,0,-d/2));S.yer(asf,e,d,u,-d/2,.02,8);S.lamp(u,-d/2,9,[1,.9,.7],3.6)}
   S.f(F('olk',d,H,-w/2-.04,0,-d/2,-HP),F('olk',d,H,w/2+.04,0,-d/2,HP));past(S,w,d,H,'#a5a7a6');for(let i=0;i<7;i++)S.r('#1f6a66',box(3,1.6,8,-w/2+18+i*32,H,-d+5));
   S.y(Y('gam',1.15,yo[0][0]+12,H-.75,.2));for(const[n,u,h]of[['kuy',-6.5,.95],['mus',8,.95],['met',14,.95],['zad',26,.95]])S.y(Y(n,h,yo[0][0]+u+(u<0?-1:2),3.3,.2));S.y(Y('zap',.95,-w/2+5,3.3,.2),Y('zap',.9,-w/2-.25,3.3,-5,-HP),Y('san',1.5,-w/2+22,H-2.4,.2),Y('mot',1.1,-w/2+34,H-2.4,.2));
   for(let u=-w/2+8;u<w/2;u+=24)S.lamp(u,5,13);
   for(let u=-w/2+6;u<=w/2;u+=11)ochiq(j,[u,8,8]);
   // oldidagi mashinalar: ikki qator, o'tish yo'llari ochiq
   for(const[a,b]of B){const n=Math.floor((b-a-8)/3),m=ma(n,2);K.mashq(S,m,4.4,a+6,(b-a-10)/m.length,HP)}
   // kirish kioskasi va shlagbaum
   {const u=yo[0][0]-4,v=10;S.r('#4d463c',box(2.4,2.6,2.4,u,0,v));S.r('#5a5f64',new T.ConeGeometry(2.1,1.3,4).rotateY(PI/4).translate(u,3.25,v));S.r('#aeb9bd',box(1.6,1.1,2.46,u,1.1,v));S.col(u,v,2.4,2.4,3)}S.done()}

  /* ---------- Artel burchagi ---------- */
  {const H=20.5,o=[6100,-3407],S=dun(o[0],o[1],1100);kp(S,o,ART,H,'art',7,{r:{2:5,3:15,4:9},c:'#b9bfc2',tom:.7});const P=(x,y)=>[x-o[0],o[1]-y];
   {const[u,v]=P(6100.5,-3399.5);S.r('#eef0f1',cyl(11.5,10.6,1.5,u,H+.3,v,28),cyl(12.3,12.3,.5,u,H+1.8,v,28));S.r('#d3d7d9',cyl(9,9,1.4,u,H-1,v,24))}
   // old tomondagi tik qovurg'alar va yashil harflar (chorrahaga qaragan)
   const S2=site(joy(6100.3,-3390.2,12),1100);for(let i=0;i<12;i++)S2.t('#7f888e',box(.16,H-2.5,.5,-2.6+i*.47,2.3,-.2));S2.y(Y('art',4.2,0,H+4.6,0));for(const e of[-4,-1.3,1.3,4])S2.t('#8d9396',beam([e,H+2,-.3],[e,H+4.6,-.1],.06,3));S2.lamp(0,6,18);S2.r('#55585c',box(20,1.9,.12,0,0,7));S2.col(0,7,20,.3,1.9);S2.done();ochiq(joy(6100,-3390,12),[0,12,16],[-16,10,12],[16,8,12]);S.done()}

  /* ---------- g'arbiy qanot, oldidagi oq soyabon va katta turargoh ---------- */
  {const{j,w,d}=QN1,S=site(j,980);quti(S,{w,d,h:18,f:['qn1',2],s:['qn1'],b:['ora',2],c:'#3f3b39'});past(S,w,d,18);S.y(Y('loz',1.5,0,16.9,.2));S.done()}
  {const{j,w,d}=QN2,S=site(j,980),H=14.8;quti(S,{w,d,h:H,f:['qn2',2],s:['qn2'],b:['ora',2],c:'#3f3b39'});past(S,w,d,H);
   S.r('#e3e5e4',box(w+34,1,4.6,17,4.7,2.5));S.r('#b9bdbc',...[.25,.5,.75].map(y=>box(w+34,.06,4.66,17,4.7+y,2.5)));for(let u=-w/2+3;u<w/2+34;u+=11)for(const e of[-1,1])S.r('#dfe2e1',beam([u,0,4.2],[u+e*1.6,4.7,4.2],.22,4));for(let u=-w/2+4;u<w/2+32;u+=14)S.lamp(u,5,12);S.done();
   for(let u=-20;u<62;u+=12)ochiq(j,[u,12,12],[u,30,13],[u,46,11]);
   const S3=site(j,420);for(const[v,k]of[[11,0],[21,1],[27,2],[37,3]]){const m=ma(26-k*3,k),l=(74-k*6)/m.length;K.mashq(S3,m,v,-18+k*2,l,HP)}S3.done(0)}
  {const S=site(joy(5977,-3465,318),420);S.r('#e9ebea',box(3.6,2.5,2.6,0,0,0));S.r('#5a5350',new T.ConeGeometry(2.9,1,4).rotateY(PI/4).translate(0,3,0));S.r('#4a5a66',box(2.6,1,2.66,0,1.1,0));S.col(0,0,3.6,2.6,3);S.done()}
  {const S=site(J(6053,-3389,58,20,5,1).j,420);S.r('#aeb7bb',box(20,3,5,0,0,-2.5));S.f(F('qat',20,3,0,0,.04),F('qat',20,3,0,0,-5.04,PI));S.r('#8fa3ad',box(20.6,.25,5.6,0,3,-2.5));S.col(0,-2.5,20,5,3.2);S.done()}

  /* ---------- ko'p qavatli avtoturargoh ---------- */
  {const{j,w,d}=TUR,H=22,S=site(j,1100);quti(S,{w,d,h:H-1.6,f:['tur',3],s:['tur',2],c:'#3a2a24'});S.r('#3d2c27',mans(w+4,5.2,d+4,0,H+.2,-d/2,21));S.r('#4a3731',box(w+4,.3,d+4,0,H-.1,-d/2));for(let i=0;i<=6;i++)for(const v of[-.4,-d+.4])S.r('#5a3e36',box(.6,1.7,.6,-w/2+.3+i*(w-.6)/6,H-1.7,v));for(let i=1;i<5;i++)for(const u of[-w/2+.3,w/2-.3])S.r('#5a3e36',box(.6,1.7,.6,u,H-1.7,-d*i/5));
   S.y(Y('maz',2.2,-10,14.9,.5,0,25),Y('foz',2.2,14,14.9,.5,0,23));S.lamp(0,6,18);for(const u of[-20,-6,8,22])ochiq(j,[u,10,10]);S.done();
   // shimoli-g'arbiy yuzi: do'konlar va oynavand pavilon
   const S2=site(joy(...(p=>[p[0],-p[1]])(j.L(w/2,-d/2)),318),760);for(const[n,u]of[['avq',-14],['avk',-5],['mot',4]])S2.y(Y(n,1.1,u,3.7,.25));S2.r('#eef0ef',box(20,.9,6.4,9,3.7,8));S2.r('#33434f',box(19,3.5,5.4,9,.2,8));for(let i=0;i<8;i++)S2.r('#eef0ef',box(.18,3.5,.18,-.4+i*2.7,.2,10.75));S2.col(9,8,19.4,5.8,4);S2.lamp(8,12,13);S2.lamp(-12,5,13);S2.done()}
  {const{j,w,d}=AZP,S=site(j,760),H=11;quti(S,{w,d,h:H,f:['azp',3],s:['azp'],c:'#4c4743'});past(S,w,d,H);for(const u of[-20,2,22])S.r('#1f5a50',box(4,1.4,7,u,H,-5));S.done()}

  /* ---------- yopiq bozor: oq tekis tom, ustida ko'k yarim silindr gumbazlar ---------- */
  {const S=site(YP.j,1000),H=8.5,d=YP.d,ok=[6167.5,-3587.8];quti(S,{w:YP.w,d,h:H,f:['yop',4],s:['yop',5],c:'#c9c6bb'});past(S,YP.w,d,H,'#c3c5c3');
   // mahalliy koordinata: dunyo nuqtasidan
   const{j}=YP,P=(x,y)=>{const a=x-j.x,b=-y-j.z;return[a*j.c-b*j.n,a*j.n+b*j.c]},gum=(x0,y0,x1,y1,r)=>{const[a,b]=P(x0,y0),[e,f]=P(x1,y1),l=Math.hypot(e-a,f-b),q=Math.atan2(-(f-b),e-a),g=new T.CylinderGeometry(r,r,l,lowQ?8:14,1,false,-HP,PI).rotateX(-HP).rotateY(q+HP);g.scale(1,.62,1);S.r('#5a78b8',g.translate((a+e)/2,H+.35,(b+f)/2));const n=Math.round(l/(lowQ?12:6));for(let i=0;i<=n;i++){const t=i/n,R_=new T.CylinderGeometry(r+.1,r+.1,.18,lowQ?8:14,1,false,-HP,PI).rotateX(-HP).rotateY(q+HP);R_.scale(1,.62,1);S.r('#46629e',R_.translate(a+(e-a)*t,H+.35,b+(f-b)*t))}};
   gum(6164,-3522,6109,-3616,6.6);gum(6194,-3531,6133,-3637,6.6);gum(6217,-3554,6162,-3646,6.6);gum(6118,-3560,6208,-3614,7);
   for(const[u,v]of[[-38,-6],[40,-12]])S.r('#8d9396',box(3,1.2,2,u,H,v));S.done()}
  for(const B of[YP2,YP3]){const{j,w,d}=B,S=site(j,760);quti(S,{w,d,h:7.6,f:['yop'],s:['yop',2],c:'#c9c6bb'});past(S,w,d,7.6,'#c3c5c3');S.done()}
  for(const[B,c]of QT){const{j,w,d}=B,S=site(j,460),n=Math.max(1,Math.round(w/20));quti(S,{w,d,h:3.8,f:['qat',n],s:0,c:'#b9b3a4'});S.r(c,mans(w+1.4,1.3,d+1.4,0,3.8,-d/2,d*.42));S.done()}
  // ichki hovlidagi mashinalar
  for(const[x,y,n]of[[6180,-3512,16],[6188,-3523,14],[6150,-3500,8],[6228,-3552,7]])mash(x,y,57,n,3.1,n%5);
  for(const[B,n]of[[B55,2],[B56,1]]){const{j,w,d}=B,S=site(j,640);quti(S,{w,d,h:7.6,f:['b55',n],s:['b55'],c:'#c9cdd0'});past(S,w,d,7.6,'#dcdedd');S.lamp(0,4,12);S.done()}

  /* ---------- bekat ---------- */
  {const S=site(joy(6326.5,-3515,33),640);S.r('#e3dccb',box(14.5,.95,6,0,3.1,-3));S.y(Y('bkt',.6,0,3.58,.06));S.r('#8b8f92',box(14,.1,5.6,0,3,-3));for(const u of[-7,-3.5,0,3.5,7])S.r('#e9e6dc',box(.3,3.1,.3,u,0,-.3));S.r('#3f4e58',box(14,2.6,.12,0,.3,-5.7),box(.12,2.6,4.6,-6.9,.3,-3.4),box(5,2.6,.12,-4.4,.3,-2.2));S.r('#8a5a3a',box(5,.1,.5,3,.5,-4.8));S.col(0,-5.7,14,.4,3);S.yer(pav,16,8,0,-3,.03,4);S.lamp(0,-2,10,[1,.9,.7],2.8);S.done();ochiq(joy(6326.5,-3515,33),[0,2,10])}

  /* ---------- qarshi tomon: Doctor A, Samarqand gilamlari ---------- */
  {const{j,w,d}=DOK,S=site(j,980),H=12.6;quti(S,{w,d,h:H,f:['dok',3],s:['dok'],c:'#dfe5ee'});past(S,w,d,H,'#eef1f4');S.r('#e6ebf2',box(13,14.6,2.2,0,0,1.1));S.f(F('dom',13,14.6,0,0,2.23));S.r('#f3f6f9',box(14,.5,3,0,14.6,1.3));for(const e of[-1,1])S.r('#eef1f5',box(1.4,15,1,e*7.2,0,.5));S.col(0,1.1,13,2.2,8);
   K.harf(S,'dok',1.9,0,15.3,2.3);S.y(Y('hos',1.05,0,14.1,2.4,0,18),Y('lab',1.2,-19,H+1.1,.2));S.r('#d9dde2',box(8,.25,2.6,0,3.9,3.4));zina(S,0,2.3,7,4);S.yer(asf,w+6,22,0,13,.016,8);K.mashq(S,ma(9,1),7,-26,6.2,HP);K.mashq(S,ma(8,3),19,-22,6.4,HP);for(const u of[-24,-8,8,24])ochiq(j,[u,10,10],[u,20,8]);S.lamp(0,5,14);S.lamp(-20,5,12);S.lamp(20,5,12);S.done()}
  {const{j,w,d}=SAM,S=site(j,820),H=8.6,t='#b9bdbf';quti(S,{w,d,h:H,f:0,s:['sam'],b:['sam',2],c:'#c98d74'});S.f(F('sam',31,H,-15.5,0,.04),F('sam',31,H,15.5,0,.04));S.r(t,mans(w+1.4,3,d+1.4,0,H,-d/2,6.5));
   for(const u of[-16.5,15]){S.r('#c98d74',box(6.4,H+.4,1.4,u,0,.7));gabl(S,'#c98d74',u,H+.4,1.4,6.4,3,1.5);gabl(S,t,u,H+.75,1.8,7.4,3.2,8);S.r('#3a2a22',cyl(1,1,.1,0,0,0,14).rotateX(HP).translate(u,H+1.3,1.43));S.r('#4a2e20',box(4,3.4,.1,u,0,1.42));S.r('#3f4e5a',box(3.4,3,.12,u,0,1.45));zina(S,u,1.5,5,4)}for(const u of[-24,-9,7.5,23.5])gabl(S,t,u,H+.1,.4,2.8,2.2,4);
   S.r('#7f9a7a',box(4.4,3.2,.1,-16.5,4.8,1.45));yozi(S,'sam',1.5,-16.5,3.3,1.55);yozi(S,'ist',1,15,7.3,1.5);
   // gilam rulonlari
   const C=['#8a2f2a','#3a7a4a','#c9b27a','#5a6a8a','#a9a49a'];for(let i=0;i<(lowQ?8:18);i++)S.r(C[i%5],cyl(.22,.22,3.4,0,0,0,7).rotateZ(HP).translate(-9+((i*7)%19)+2,.24+(i%3)*.4,6+(i%4)*.5));S.r('#8a2f2a',box(2,2.6,.1,8.5,.4,3));S.r('#d9b06a',box(1.4,2,.12,8.5,.7,3));
   S.yer(pav,w,10,0,5,.03,4);for(const u of[-24,-10,4,18])ochiq(j,[u,7,9]);S.lamp(-16,5,13);S.lamp(15,5,13);S.done();for(const[u,v,s]of[[-6,8.5,1.05],[2,9,1.15],[25,8.5,1],[30,9.5,1.1]]){const p=j.L(u,v);arc(p[0],-p[1],s)}}

  /* ---------- Boburshohning shimoliy tomoni ---------- */
  const qiz='#9a3b36',uy=(B,H,f,n,c,t,h=2.4,far=760)=>{const{j,w,d}=B,S=site(j,far);quti(S,{w,d,h:H,f:[f,n],s:[f],c});S.r(t,mans(w+1.3,h,d+1.3,0,H,-d/2,Math.min(6,d*.42)));S.lamp(0,4,13);for(let u=-w/2+5;u<w/2;u+=12)ochiq(j,[u,7,7]);return S};
  uy(FAY,7.6,'bts',1,'#e6e5de','#c9ccca').done();
  {const S=uy(BEK,8.5,'bek',2,'#cfc7ae','#a08a86'),h=8.5;for(const u of[-26,-19,-4,4,11,26])yoy(S,u,h+.3,.5);S.y(Y('uz',.9,-18.3,3.4,.2),Y('uz',.9,11.7,3.4,.2));S.r('#26241f',new T.CylinderGeometry(2.4,2.4,4.5,12,1,true,-HP,PI).rotateX(-HP).scale(1,.5,1).translate(3.7,3.4,2.2));for(const e of[-1,1])S.t('#26241f',cyl(.07,.07,3.4,3.7+e*2.3,0,4.3,6));S.yer(pav,60,8,0,4,.03,4);S.done()}
  uy(BTS,7.4,'bts',1,'#e6e5de','#b9bcbc').done();
  {const S=uy(KUL,8,'kul',2,'#a9a79d',qiz,2.6);for(const u of[-14,-4,14])yoy(S,u,8.3,.5,1.1);S.r('#a9a79d',box(5.4,8,1.2,5,0,.6));S.f(F('kul',5.4,8,5,0,1.24,0,.02,.28));gabl(S,qiz,5,8,1.7,6.6,2,7);S.done()}
  {const{j,w,d}=STI,S=site(j,640);quti(S,{w,d,h:4.6,f:['sti'],s:0,c:'#55524e'});past(S,w,d,4.6,'#7c2f2a');S.y(Y('esh',1.9,.5,6,.1,0,14.5));S.r('#2a5f66',box(14.9,2.1,.2,.5,4.95,-.05));S.y(Y('sti',1,3.5,3.9,.25));S.r('#e9eae8',box(6,1.3,2.4,3.5,0,5));S.col(3.5,5,6,2.4,1.3);S.lamp(0,4,11);S.done()}
  {const S=uy(HYD,8,'hyd',2,'#d9cba6',qiz,2.6);S.y(Y('hyd',2.2,4,10.6,-1.5));S.r('#2b5f88',box(6.6,2.4,.2,4,9.4,-1.65));for(const u of[-12,-3,13])yoy(S,u,8.3,.5);const C=['#2f7fc8','#3a8fd0','#2a6fb0'];for(let i=0;i<7;i++)S.r(C[i%3],cyl(.55,.55,1.5,-5-i*1.5,0,3.4+(i%2)*.8,9));S.done()}
  {const S=uy(EPA,8.6,'epa',2,'#dda136',qiz,2.4);for(const u of[-8,8]){S.r('#e0a53a',box(5,9.2,1.4,u,0,.7));S.f(F('epm',5,9.2,u,0,1.44));S.r(qiz,mans(6.2,1.9,5,u,9.2,-.4,2.4))}for(const u of[-13,-3,3,13])yoy(S,u,8.9,.5);S.y(Y('epa',.9,-13,3.6,.2),Y('epa',.9,-2.8,3.6,.2));S.r('#8d8f8c',box(32,.7,2,0,0,1));S.yer(pav,32,9,0,5.5,.03,4);S.done()}

  /* ---------- g'isht ustunli temir panjaralar va daraxtlar ---------- */
  K.pan('q302',5984,-3440,6024,-3384,R.q302.hw+3.4);K.pan('q6',6140,-3384,6204,-3423,R.q6.hw+3.4);K.pan('q6',6232,-3441,6312,-3490,R.q6.hw+3.4);
  for(const[a,b,c,e]of[[6330,-3487,6274,-3452],[6258,-3442,6222,-3420],[6210,-3412,6170,-3388]])K.pan('q300',a,b,c,e,R.q300.hw+3.4);
  const nm=(s,j,y,k=1)=>[s,j.x,j.z,y,k];W.bzNames=[nm('Lola Jahon bozori',OLD.j,19),nm('Artel',joy(6100,-3400,0),37,0),nm('Jahon bozori avtoturargohi',TUR.j,31,0),nm('Doctor A shifoxonasi',DOK.j,21),nm('Samarqand gilamlari',SAM.j,16,0),nm('Yopiq bozor',joy(6165,-3588,0),17,0)];
  birlash(K,lowQ?220:150);K.tugat()}
