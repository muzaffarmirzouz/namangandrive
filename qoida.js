// Yo'l qoidalari: piyoda faqat yo'lka va o'tish joyidan yuradi, hamma o'z chirog'ida o'tadi
/* O'tish joylari (world.js dagi W.zeb). Bir tomonlama yo'lda odam ikki bosqichda o'tadi: avval o'z tomoni, keyin ajratgich bo'ylab
   narigi yo'lning o'tish joyigacha va undan. Shunda u zebradan chetga chiqib, yo'lni qiyalab kesib o'tmaydi. */
export function otishJoylari(W,{at,near,yoladi}){const sv=(r,s)=>W.signals.find(q=>q.r==r&&Math.abs(q.s-s)<7)||W.signals.find(q=>q.r==r&&q.nz&&(s-q.s)*q.dir>0&&(s-q.s)*q.dir<62)/* to'xtash chizig'i chorrahaning narigi tomonida */,ochiq=(r,s,o)=>{const a=at(r,s,o);return near(a.x,a.z).d>.5};
  // en: o'tish joyining qaysi qismidan yursa bo'ladi (ikkala uchi ham boshqa ko'cha asfaltiga tushmasin, narigi uchida yo'lka bo'lsin)
  const EN=[-1.3,-.65,0,.65,1.3],mos=(z,o)=>EN.filter(e=>ochiq(z.r,z.s+e,o*(z.r.hw+1.1))&&otishTugashi(z,o,e,{at,near,yoladi}));
  return W.zeb.map(([r,s])=>{const g=sv(r,s);if(at(r,s,0).e>=.05)return null;let z;
    if(!r.one)z={r,s,g,r2:r,s2:s,g2:g,kut:0};
    else{const a=at(r,s,-(r.hw+2));let m=30,b=null;for(const[q,t]of W.zeb){if(q==r||!q.one)continue;const p=at(q,t,0),dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz);if(d<m&&p.dx*a.dx+p.dz*a.dz<-.8&&Math.abs(dx*a.dx+dz*a.dz)<14){m=d;b=[q,t]}}
      if(!b)return null;const c=at(b[0],b[1],-b[0].hw),e=at(r,s,-r.hw),w=(c.x-e.x)*e.dz-(c.z-e.z)*e.dx,o=Math.min(.55,w/2)/* ajratgichdagi nuqta: bordyurdan .55 m ichkarida, tor bo'lsa o'rtasida */;z={r,s,g,r2:b[0],s2:b[1],g2:sv(...b),o,kut:w>1.3&&[at(r,s,-r.hw-o),at(b[0],b[1],-b[0].hw-o)].every(p=>near(p.x,p.z).d>.2)}}
    z.en={1:mos(z,1),[-1]:r.one?[]:mos(z,-1)};return z.en[1].length||z.en[-1].length?z:null}).filter(Boolean)}
// narigi chetga chiqqach yo'lka shu yerda bo'lmasa (chorraha burchagi), 10 metr ichida boshlanadigan joyi: [s, o] yoki null
export function otishTugashi(z,o,e,{at,near,yoladi}){const r=z.r2,s=r==z.r?z.s+e:z.s2-e,y=(r==z.r?-o:1)*(r.hw+1.7);for(const k of[1,-1])for(let j=0;j<=10;j+=1.25){const u=s+k*j,a=at(r,u,y);if(u<3||u>r.len-3||near(a.x,a.z).d<.5)break;if(yoladi(r,a))return[u,y,s]}return null}
/* Odamning yo'li: p.cr. i - hozir borayotgan nuqtasi (0 - o'tish joyi boshi), N - nuqtalar, kutish nuqtasi faqat keng ajratgichda */
export function otishYoli(z,o,en,a0,at){const b=z.r2==z.r?at(z.r,z.s+en,-o*(z.r.hw+1.7)):at(z.r2,z.s2-en,z.r2.hw+1.7),a=at(z.r,z.s+en,o*(z.r.hw+a0)),N=[a];if(z.r2!=z.r)N.push(at(z.r,z.s+en,-(z.r.hw+z.o)),at(z.r2,z.s2-en,-(z.r2.hw+z.o)));N.push(b);return N.map(p=>[p.x,p.z])}
// c.i nuqtada turgan odam yura oladimi: mashinalarga qizil yonib turgan vaqt ichida narigi chetga (yoki ajratgichga) chiqib olishi kerak
const uzun=(N,i,j)=>{let l=0;for(let k=i;k<j;k++)l+=Math.hypot(N[k+1][0]-N[k][0],N[k+1][1]-N[k][1]);return l},TEZ=1.9,yet=(g,l)=>!g||g.state==0&&g.left>l/TEZ+.5;
export function yursa(c){const z=c.z,N=c.N,n=N.length-1;return n<3||c.i?yet(z.g2,uzun(N,c.i,n)):yet(z.g,uzun(N,0,1))&&(z.kut||yet(z.g2,uzun(N,0,n)))}
// yo'l ustida: chiroq almashishiga oz qolgan bo'lsa, qadamini tezlatadi
export function tezlik(c,x,z,v){const q=c.z,N=c.N,n=N.length-1,d=Math.hypot(N[c.i][0]-x,N[c.i][1]-z),k=(g,l)=>!g?v:g.state?2.5:Math.min(2.5,Math.max(v,l/Math.max(.5,g.left-1.2)));return n==3&&c.i==1?Math.max(k(q.g,d),q.kut?0:k(q.g2,d+uzun(N,1,3))):k(q.g2,d+uzun(N,c.i,n))}
// yo'lka shu oraliqda uzluksizmi (yon ko'cha kesib o'tmaydimi)
export function yolkada(r,s0,s1,o,{at,near}){const n=Math.max(1,Math.ceil(Math.abs(s1-s0)/1.5));for(let i=0;i<=n;i++){const a=at(r,s0+(s1-s0)*i/n,o);if(near(a.x,a.z).d<.4)return false}return true}
