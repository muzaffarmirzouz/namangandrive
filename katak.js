// Tez qidiruv: yaqin atrofdagi doiralar (binolar o'rni, shoxobchalar) butun ro'yxatdan emas, katakdan olinadi. Natijasi to'liq ro'yxatdagi bilan bir xil.
// get(): [{x,z,r}] ro'yxati, m: eng katta qo'shimcha masofa, r0: r berilmaganlar uchun radius. Ro'yxat o'zgarsa (uzaysa yoki almashsa), kataklar qayta tuziladi.
const BOSH=[];
export function doiralar(get,m,r0=0,C=40){let L=null,n=-1,K=null;const tuz=()=>{K=new Map;n=L.length;for(const f of L){const q=(f.r>0?f.r:r0)+m+.01;for(let i=Math.floor((f.x-q)/C),i1=Math.floor((f.x+q)/C);i<=i1;i++)for(let j=Math.floor((f.z-q)/C),j1=Math.floor((f.z+q)/C);j<=j1;j++){const k=i*8192+j,l=K.get(k);l?l.push(f):K.set(k,[f])}}};
  // R: shu safar kerak bo'lgan masofa. Chegaradan katta bo'lsa, to'liq ro'yxat qaytadi
  return(x,z,R=0)=>{const l=get();if(l!==L||l.length!==n){L=l;tuz()}return R>m?L:K.get(Math.floor(x/C)*8192+Math.floor(z/C))||BOSH}}
// Eng yaqin nuqtagacha masofa: atrofidagi kataklardan halqa-halqa qidiriladi
export function nuqtalar(P,C=100){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const K=new Map;for(const p of P){const i=Math.floor(p[0]/C),j=Math.floor(p[1]/C),k=i*8192+j;x0=Math.min(x0,i);x1=Math.max(x1,i);z0=Math.min(z0,j);z1=Math.max(z1,j);let l=K.get(k);if(!l)K.set(k,l=[]);l.push(p[0],p[1])}
  return(x,z)=>{const u=Math.floor(x/C),v=Math.floor(z/C),H=Math.max(Math.abs(u-x0),Math.abs(u-x1),Math.abs(v-z0),Math.abs(v-z1));let m=1e18;const kat=(i,j)=>{const l=K.get(i*8192+j);if(l)for(let q=0;q<l.length;q+=2){const a=l[q]-x,b=l[q+1]-z,d=a*a+b*b;if(d<m)m=d}};
    for(let h=0;h<=H;h++){if(h>1&&m<=((h-1)*C)**2)break;if(!h){kat(u,v);continue}for(let i=-h;i<=h;i++){kat(u+i,v-h);kat(u+i,v+h)}for(let j=1-h;j<h;j++){kat(u-h,v+j);kat(u+h,v+j)}}return m}}
