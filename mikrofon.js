/* Mikrofon: boshqalarga faqat o'yinchining o'z ovozi boradi.
   Ikki kirish bor: 0 - mikrofon, 1 - o'yindan karnayga chiqayotgan hamma tovush (sirena, radio, dvigatel, boshqa o'yinchilar ovozi).
   1) moslashuvchan filtr karnaydan mikrofonga qaytgan tovushni o'rganib, ayirib tashlaydi (320 ms gacha kechikish bilan);
   2) qolgan qoldiq har chastotada alohida bosiladi; 3) faqat gapirilganda 40 ms bo'laklar jo'natiladi. Hammasi 16 kHz da. */
const N=256,F=512,K=N+1,P=20;
const FFT=(()=>{const c=new Float64Array(F/2),s=new Float64Array(F/2),r=new Uint16Array(F);for(let i=0;i<F/2;i++){c[i]=Math.cos(6.283185307179586*i/F);s[i]=-Math.sin(6.283185307179586*i/F)}for(let i=0;i<F;i++){let v=0;for(let b=0;b<9;b++)if(i>>b&1)v|=1<<8-b;r[i]=v}
  return(a,b,inv)=>{for(let i=0;i<F;i++){const j=r[i];if(j>i){let t=a[i];a[i]=a[j];a[j]=t;t=b[i];b[i]=b[j];b[j]=t}}for(let L=2;L<=F;L<<=1){const h=L>>1,q=F/L;for(let i=0;i<F;i+=L)for(let j=0,k=0;j<h;j++,k+=q){const u=i+j,v=u+h,w=inv?-s[k]:s[k],x=a[v]*c[k]-b[v]*w,y=a[v]*w+b[v]*c[k];a[v]=a[u]-x;b[v]=b[u]-y;a[u]+=x;b[u]+=y}}if(inv)for(let i=0;i<F;i++){a[i]/=F;b[i]/=F}}})();
const WN=new Float64Array(F).map((_,i)=>Math.sin(Math.PI*(i+.5)/F));
const f64=n=>new Float64Array(n),toza=v=>v===v&&v>-1e6&&v<1e6?v:0;
// istalgan chastotadan 16 kHz ga (past chastota filtri bilan)
class Tush{constructor(sr){this.r=sr/16000;const T=this.T=Math.ceil(14*this.r)*2;this.H=[];for(let p=0;p<32;p++){const h=new Float32Array(T);let s=0;for(let i=0;i<T;i++){const x=(i-T/2+1-p/32)/this.r*.92;h[i]=(Math.abs(x)<1e-6?1:Math.sin(Math.PI*x)/(Math.PI*x))*(.5+.5*Math.cos(Math.PI*Math.max(-1,Math.min(1,(i-T/2+1-p/32)/(T/2)))));s+=h[i]}for(let i=0;i<T;i++)h[i]/=s;this.H.push(h)}this.b=new Float32Array(T*2);this.i=0;this.p=0}
  ish(x,out){const{T,b,r}=this;for(let k=0;k<x.length;k++){b[this.i]=b[this.i+T]=x[k];if(++this.i==T)this.i=0;this.p+=1;while(this.p>=r){this.p-=r;const h=this.H[Math.min(31,31-(this.p*32|0)%32)];let s=0;for(let j=0,q=this.i;j<T;j++)s+=b[q+j]*h[j];out(s)}}}}
export class Tozalagich{
  constructor(){const M=()=>Array.from({length:P},()=>f64(K));this.Xr=M();this.Xi=M();this.fr=M();this.fi=M();this.br=M();this.bi=M();this.h=0;this.x0=f64(N);this.S=f64(K);this.c=0;this.ef=this.eb=this.em=0;this.a=f64(F);this.b=f64(F);this.e0=f64(N);this.y0=f64(N);this.o0=f64(N);this.lk=f64(K).fill(.5);this.pe=f64(K);this.py=f64(K);this.cy=f64(K);this.cp=f64(K).fill(1e-9);this.g=f64(K).fill(1);this.ns=f64(K).fill(1e-4);this.pr=f64(K);this.n=0;this.nisbat=1;this.xe=0;this.tay=0}
  suz(Wr,Wi,d,e,y){const{a,b,Xr,Xi,h}=this;a.fill(0);b.fill(0);for(let p=0;p<P;p++){const x=Xr[(h+p)%P],z=Xi[(h+p)%P],w=Wr[p],v=Wi[p];for(let k=0;k<K;k++){a[k]+=x[k]*w[k]-z[k]*v[k];b[k]+=x[k]*v[k]+z[k]*w[k]}}for(let k=1;k<N;k++){a[F-k]=a[k];b[F-k]=-b[k]}b[0]=b[N]=0;FFT(a,b,1);let s=0;for(let i=0;i<N;i++){const v=a[N+i];if(y)y[i]=v;e[i]=d[i]-v;s+=e[i]*e[i]}return s}
  // d: mikrofon, x: karnay; natija shu joyda qaytadi
  blok(d,x){const{a,b,Xr,Xi,S}=this;this.n++;
    for(let i=0;i<N;i++){a[i]=this.x0[i];a[N+i]=x[i];this.x0[i]=x[i]}b.fill(0);FFT(a,b);const h=this.h=(this.h+P-1)%P;let xe=0,de=0;for(let k=0;k<K;k++){Xr[h][k]=a[k];Xi[h][k]=b[k]}for(let i=0;i<N;i++){xe+=x[i]*x[i];de+=d[i]*d[i]}this.xe=Math.max(xe,this.xe*.86);
    for(let k=0;k<K;k++){let s=0;for(let p=0;p<P;p++)s+=Xr[p][k]**2+Xi[p][k]**2;S[k]=s}
    const ef=this.E1??=f64(N),eb=this.E2??=f64(N),y=this.Y1??=f64(N),e1=this.suz(this.fr,this.fi,d,ef,y),e2=this.suz(this.br,this.bi,d,eb,null);
    this.ef=this.ef*.9+e1*.1;this.eb=this.eb*.9+e2*.1;this.em=this.em*.9+de*.1;
    // o'rganuvchi filtr yaxshiroq bo'lsa ishchisiga ko'chadi, adashsa orqaga qaytadi: gap paytida tozalash buzilmaydi
    const kop=(A,B,C,D)=>{for(let p=0;p<P;p++){C[p].set(A[p]);D[p].set(B[p])}};
    if(this.eb<this.ef*.88&&this.eb<this.em*.95&&e2<e1){if(++this.c>2){kop(this.br,this.bi,this.fr,this.fi);this.ef=this.eb;this.c=0}}else this.c=0;
    if(this.eb>this.ef*1.6&&this.eb>1e-6||!(e2<1e9)){kop(this.fr,this.fi,this.br,this.bi);this.eb=this.ef;if(!(e2<1e9))for(const w of[this.br,this.bi,this.fr,this.fi])for(const q of w)q.fill(0)}
    if(this.ef>this.em*2.5&&this.em>1e-7){for(const w of[this.br,this.bi,this.fr,this.fi])for(const q of w)q.fill(0);this.ef=this.eb=this.em}
    // o'rganish: karnay jim bo'lsa to'xtaydi; gap baland bo'lsa qadam kichrayadi
    if(xe>N*1e-7||this.xe>N*1e-6){a.fill(0);for(let i=0;i<N;i++)a[N+i]=eb[i];b.fill(0);FFT(a,b);let ms=0;for(let k=0;k<K;k++)ms+=S[k];ms/=K;const er=f64(K),ei=f64(K);for(let k=0;k<K;k++){const E=a[k]*a[k]+b[k]*b[k],w=.55/(S[k]+ms*.02+.5),lim=1/Math.sqrt(1+E/(S[k]*.02+1e-3));er[k]=a[k]*w*lim;ei[k]=b[k]*w*lim}
      for(let p=0;p<P;p++){const X=Xr[(h+p)%P],Z=Xi[(h+p)%P],w=this.br[p],v=this.bi[p];for(let k=0;k<K;k++){w[k]+=X[k]*er[k]+Z[k]*ei[k];v[k]+=X[k]*ei[k]-Z[k]*er[k]}}
      for(let q=0;q<3;q++){const p=(this.n*3+q)%P,w=this.br[p],v=this.bi[p];for(let k=0;k<K;k++){a[k]=w[k];b[k]=v[k]}for(let k=1;k<N;k++){a[F-k]=a[k];b[F-k]=-b[k]}b[0]=b[N]=0;FFT(a,b,1);for(let i=N;i<F;i++)a[i]=0;b.fill(0);FFT(a,b);for(let k=0;k<K;k++){w[k]=a[k];v[k]=b[k]}}}
    /* ---- qoldiqni bosish ---- */
    for(let i=0;i<N;i++){a[i]=this.y0[i]*WN[i];a[N+i]=y[i]*WN[N+i];this.y0[i]=y[i]}b.fill(0);FFT(a,b);const Y=this.Yp??=f64(K);for(let k=0;k<K;k++)Y[k]=Math.max(a[k]*a[k]+b[k]*b[k],Y[k]*.62);
    for(let i=0;i<N;i++){a[i]=this.e0[i]*WN[i];a[N+i]=ef[i]*WN[N+i];this.e0[i]=ef[i]}b.fill(0);FFT(a,b);
    let so=0,sr=0;const jon=this.xe>N*1e-6;
    for(let k=0;k<K;k++){const E=a[k]*a[k]+b[k]*b[k];
      // qoldiq ulushi: qoldiq va aks-sado birga o'zgarsa kattalashadi
      const u=this.py[k]+=(Y[k]-this.py[k])*.03,v=this.pe[k]+=(E-this.pe[k])*.03;if(jon){this.cy[k]+=((E-v)*(Y[k]-u)-this.cy[k])*.02;this.cp[k]+=((Y[k]-u)**2-this.cp[k])*.02;const l=Math.max(.01,Math.min(1.5,this.cy[k]/(this.cp[k]+1e-12)));this.lk[k]+=(l-this.lk[k])*(l<this.lk[k]?.05:.02)}
      this.ns[k]=E<this.ns[k]?this.ns[k]*.8+E*.2:this.ns[k]*1.004+1e-9;
      const R=jon?Y[k]*(this.lk[k]*2.2+.03):0,Q=R+this.ns[k]*1.6,sp=Math.max(E/(Q+1e-9)-1,0),pr=this.pr[k]=.85*this.pr[k]+.15*sp;let g=pr/(1+pr);g=Math.max(g*g,.02);if(k>4&&k<220){so+=E*g*g;sr+=R+(jon?Y[k]*.02:0)}this.g[k]=g}
    for(let k=0;k<K;k++){const g=(this.g[Math.max(0,k-1)]+2*this.g[k]+this.g[Math.min(N,k+1)])/4*(k<3?0:1);a[k]*=g;b[k]*=g}for(let k=1;k<N;k++){a[F-k]=a[k];b[F-k]=-b[k]}b[0]=b[N]=0;FFT(a,b,1);
    const o=new Float32Array(N);for(let i=0;i<N;i++){o[i]=toza(this.o0[i]+a[i]*WN[i]);this.o0[i]=toza(a[N+i]*WN[N+i])}
    // karnay tovushi hali o'rganilmagan birinchi lahzalarda hech narsa jo'natilmaydi
    if(jon&&this.tay<150)this.tay+=this.em>this.ef*6||this.em<this.xe*.002?3:.5;this.nisbat=!jon?99:this.tay<150?0:so/(sr+1e-9);return o}
}
class Mik extends AudioWorkletProcessor{
  constructor(){super();this.m=new Tush(sampleRate);this.r=new Tush(sampleRate);this.z=new Tozalagich();this.md=new Float32Array(N*4);this.rd=new Float32Array(N*4);this.mi=this.ri=0;this.b=new Float32Array(640);this.q=new Float32Array(640);this.i=0;this.h=0;this.pre=[];this.ov=0;this.s0=new Float32Array(128);this.xn=this.xm=0;this.port.onmessage=e=>{this.dam=!e.data;this.h=this.ov=0;this.pre=[]}}
  aral(t,n){const s=this.s0.length==n?this.s0:(this.s0=new Float32Array(n));s.fill(0);if(t)for(const c of t)for(let i=0;i<n;i++)s[i]+=c[i]/t.length;return s}
  // o'chirilganda o'rganilgan filtr saqlanib turadi: qayta yoqilganda darrov toza ishlaydi
  process(I){if(this.dam)return true;const x=I[0]?.[0],n=x?x.length:I[1]?.[0]?.length||128;
    // xom daraja: mikrofon umuman tovush beryaptimi (soniyada bir marta)
    if(x)for(let i=0;i<n;i+=4){const v=Math.abs(x[i]);if(v>this.xm)this.xm=v}if((this.xn+=n)>=sampleRate){this.port.postMessage({xom:this.xm});this.xn=this.xm=0}
    this.r.ish(this.aral(I[1]?.length?I[1]:null,n),v=>{this.rd[this.ri++]=v});this.m.ish(x||this.aral(null,n),v=>{this.md[this.mi++]=v});
    while(this.mi>=N&&this.ri>=N){const o=this.z.blok(this.md.subarray(0,N),this.rd.subarray(0,N));this.md.copyWithin(0,N,this.mi);this.rd.copyWithin(0,N,this.ri);this.mi-=N;this.ri-=N;this.chiq(o)}return true}
  chiq(o){let e=0;for(const v of o)e+=v*v;e=Math.sqrt(e/N);
    // gapmi: yetarlicha baland va karnay qoldig'idan aniq ustun
    const gap=e>.007&&this.z.nisbat>2.2;this.ov=gap?Math.min(6,this.ov+1):Math.max(0,this.ov-1);
    for(const v of o){this.b[this.i++]=v;if(this.i==640){this.i=0;const c=this.b.slice();if(this.ov>=3){if(this.h<=0){for(const p of this.pre)this.port.postMessage(p);this.pre=[]}this.h=8}if(this.h-->0)this.port.postMessage(c);else{this.pre.push(c);if(this.pre.length>3)this.pre.shift()}}}}
}
registerProcessor('mik',Mik);
