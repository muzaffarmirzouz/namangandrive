// Mashinani bo'sh joyga qo'yish: band o'rinlar, to'lib ketganda zaxira joylar, devor va to'siqlarni tekshirish
export function makeJoylash({W,P,net,near,project,at,elev}){
  const nuqta=(x,z,r,past)=>{for(const b of W.bNear(x,z)){if(past&&b.h<past)continue;const X=x-b.x,Z=z-b.z;if(Math.abs(X*b.c-Z*b.s)<b.w+r&&Math.abs(X*b.s+Z*b.c)<b.d+r)return false}return true};
  // kuzovning hamma joyi tekshiriladi, faqat markazi emas. l - yarim uzunligi, r - yarim eni
  const sigadi=(x,z,h,l=2.5,r=1.05)=>{const c=Math.cos(h),s=Math.sin(h),n=Math.max(2,Math.ceil((l-r)*2/1.1));for(let i=0;i<=n;i++){const f=(i/n*2-1)*(l-r);if(!nuqta(x+c*f,z+s*f,r))return false}return true};
  // boshqa o'yinchilarning mashinalari. Telefonda chizilmay turgani ham joyni band qiladi
  const mashina=function*(){for(const p of net.pl.values()){if(p.yl||p.kl)continue;const l=p.b[p.b.length-1],q=p.pc,c=l&&!l.foot?p:p.cp||(q?{x:q[2],z:q[3],h:q[5]}:null);if(c&&c.x!==undefined)yield[p,c]}};
  // uzoqdagilar xaritadan ma'lum: ko'chib kelishdan oldin ham qaysi o'rin bandligi ko'rinadi
  const yaqin=(x,z)=>{let m=1e9;for(const[,c]of mashina())m=Math.min(m,Math.hypot(c.x-x,c.z-z));for(const q of net.far?.values()||[])if(!net.pl.has(q.id))m=Math.min(m,Math.hypot(q.x-x,q.z-z));return m};
  const band=(x,z,m)=>yaqin(x,z)<m;
  // hovli to'lsa: atrofidagi tekis, devorsiz, yo'l va yo'lakdan tashqari joylar, yaqinidan boshlab
  function zaxira(y){const h=y.h,c=Math.cos(h),s=Math.sin(h),o=y.joy[0],L=[];for(let u=-54;u<=54;u+=6)for(let v=-54.4;v<=54.4;v+=3.4){const d=Math.hypot(u,v);if(d<=56)L.push([d,o[0]+c*u-s*v,o[1]+s*u+c*v])}L.sort((a,b)=>a[0]-b[0]);const B=[];
    for(const[,x,z]of L){if(y.joy.some(j=>Math.hypot(j[0]-x,j[1]-z)<5)||y.yol?.(x,z)||band(x,z,3)||!sigadi(x,z,h,2.7,1.2))continue;if([-2.4,0,2.4].some(f=>near(x+c*f,z+s*f).d<3.7)||W.inPark(x,z)||W.nope(x,z,4)||W.soyD(x,z)<8||elev(x,z,0)?.h>.05||Math.abs(W.hill(x+c*2,z+s*2)-W.hill(x-c*2,z-s*2))>.25)continue;B.push([x,z,y.odam?[x+c*3.4,z+s*3.4]:0,9,h]);if(B.length>5)break}return B}
  // o'rin: [x, z, piyoda joyi, navbat, burilish]
  function orin(y){let B=y.joy.filter(j=>!band(j[0],j[1],2.5));if(B.length){const m=Math.min(...B.map(j=>j[3]));B=B.filter(j=>j[3]==m)}else B=zaxira(y);if(!B.length)return y.joy.map(j=>[yaqin(j[0],j[1]),j]).sort((a,b)=>b[0]-a[0])[0][1];return B[Math.random()*B.length|0]}
  // qo'lga olish sahnasi sig'adigan joy: oldida va orqasida YPX mashinasi, chap yonida xodimlar turadi. Tor bo'lsa, eng yaqin ochiq yo'l bo'lagi
  const tor=(x,z,h,a=-13.5,b=8.5)=>{const c=Math.cos(h),s=Math.sin(h);let n=0;for(let f=a;f<=b;f+=1.4)for(const r of[-3.6,-1.8,0,1.6])if(!nuqta(x+c*f-s*r,z+s*f+c*r,.7,.6))n++;return n};
  function ochiq(a,b){const n0=tor(P.x,P.z,P.h,a,b);if(n0<3&&orqa([-10.4],.1))return null;const r=near(P.x,P.z,0,1).r;if(!r)return null;const q=project(r,P.x,P.z);let e=null,m=Math.max(n0,1);for(const d of[0,5,-5,10,-10,16,-16,23,-23,31,-31,40,-40]){const s=q.s+d;if(s<16||s>r.len-16)continue;const t=at(r,s),h0=Math.atan2(t.dz,t.dx),k=r.one||Math.cos(P.h-h0)>=0?1:-1,p=at(r,s,r.one?0:k*r.hw/2),h=k>0?h0:h0+Math.PI;if((p.e||0)>.05||W.brd(p.x,p.z))continue;const n=tor(p.x,p.z,h,a,b);if(n<m){m=n;e=[p.x,p.z,h];if(!n)break}}return e}
  // ortdagi mashina: P dan f metr orqada devorga tegmaydigan masofa; yol - orqasida nechta metr ochiq
  const Lp=(f,r=0)=>[P.x+Math.cos(P.h)*f-Math.sin(P.h)*r,P.z+Math.sin(P.h)*f+Math.cos(P.h)*r],orqa=(L,r,l)=>L.find(f=>sigadi(...Lp(f,r),P.h,l)),yol=(f,r,m,l)=>{let d=0;while(d<m&&sigadi(...Lp(f-d-2,r),P.h,l))d+=2;return Math.min(d,m)};
  // eshikdan chiqqan odam: boshqalar turgan nuqtaga emas, eng bo'sh joyga
  const eshik=y=>{let b=null,m=-1;for(let i=0;i<14&&m<1.4;i++){const q=y.eshik();let d=9;for(const p of net.pl.values())if(p.x!==undefined)d=Math.min(d,Math.hypot(p.x-q[0],p.z-q[1]));if(d>m){m=d;b=q}}return b};
  return{eshik,sigadi,mashina,yaqin,band,orin,zaxira,tor,ochiq,orqa,yol}}
