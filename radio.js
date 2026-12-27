// Radio: kuylar shu yerning o'zida, tasodifiy naqshlardan tuziladi (hech qanday tayyor qo'shiq ishlatilmagan)
import {rng} from './util.js';
export const STN=[['O‘chiq',''],['Doira FM','raqs usullari'],['Rubob radiosi','sokin torli kuylar'],['Tungi Namangan','elektron ritm'],['O‘z musiqam','qurilmangizdagi fayl']];
const HJ=[0,1,4,5,7,8,10,12,13,16],DR=[0,2,3,5,7,9,10,12,14,15];
export class Radio{
  constructor(s){this.s=s;this.i=0;this.vol=.5;this.el=new Audio();this.el.loop=false;this.list=[];this.k=0;this.el.onended=()=>this.next()}
  files(f){this.list.forEach(u=>URL.revokeObjectURL(u));this.list=[...f].map(x=>URL.createObjectURL(x));this.k=-1;this.next()}
  next(){if(!this.list.length)return;this.k=(this.k+1)%this.list.length;this.el.src=this.list[this.k];if(this.i==4&&!this.s.mt)this.el.play().catch(()=>{})}
  set(i){this.i=i;clearInterval(this.t);this.el.pause();if(this.g){this.g.gain.setTargetAtTime(0,this.s.a.currentTime,.08);this.g=null}const a=this.s.a;if(!a||!i)return;if(i==4){this.el.volume=.6;if(this.list.length&&!this.s.mt)this.el.play().catch(()=>{});return}
    const g=this.g=a.createGain();g.gain.value=[0,.95,1.1,.9][i];const lp=a.createBiquadFilter();lp.type='highshelf';lp.frequency.value=5200;lp.gain.value=-7;g.connect(lp);lp.connect(this.s.mus||this.s.m);const d=a.createDelay(1);d.delayTime.value=[0,.19,.31,.34][i];const fb=a.createGain();fb.gain.value=.26;g.connect(d);d.connect(fb);fb.connect(d);fb.connect(lp);
    this.r=rng(Date.now()&65535);this.b=0;this.n=a.currentTime+.1;this.mk(i);this.t=setInterval(()=>this.tick(i),90);this.tick(i)}
  mk(i){const r=this.r,S=i==1?HJ:i==2?DR:DR;this.root=[0,196,174.6,110][i]*2**((r()*4|0)/12);const ph=()=>{let p=3+r()*3|0;return Array.from({length:16},(_,k)=>{if(r()<(k%4?.42:.12))return null;p=Math.max(0,Math.min(S.length-1,p+[-2,-1,-1,0,1,1,2][r()*7|0]));if(k==14)p=r()<.5?0:4;return S[p]})};const A=ph(),B=ph();this.f=[A,A,B,A]}
  tick(i){const a=this.s.a;if(this.s.mt)return;const sp=[0,.125,.21,.13][i];while(this.n<a.currentTime+.4){this.step(i,this.b,this.n);this.n+=sp;this.b++;if(this.b%128==0)this.mk(i)}}
  env(t,l,v,ty,f,to){const a=this.s.a,g=a.createGain(),o=a.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l*.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0006,t+l);o.connect(g);g.connect(this.g);o.start(t);o.stop(t+l+.02)}
  nz(t,l,v,f,q=1){const a=this.s.a,g=a.createGain(),n=a.createBufferSource(),b=a.createBiquadFilter();n.buffer=this.s.nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+l);n.connect(b);b.connect(g);g.connect(this.g);n.start(t,Math.random());n.stop(t+l)}
  dum(t,v=.5){this.env(t,.24,v,'sine',118,62);this.nz(t,.05,v*.25,400)}tak(t,v=.3){this.nz(t,.07,v,2500,1.6);this.env(t,.05,v*.3,'triangle',520,330)}
  pluck(t,f,v,l){const a=this.s.a,N=Math.round(a.sampleRate/f),L=Math.round(a.sampleRate*l),b=a.createBuffer(1,L,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<N;i++)d[i]=(Math.random()*2-1)*(1-.3*Math.sin(i/N*9));for(let i=N+1;i<L;i++)d[i]=(d[i-N]+d[i-N-1])*.4975;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(g);g.connect(this.g);s.start(t)}
  step(i,b,t){const s=b%16,bar=b>>4,F=this.f[bar%4],n=F[s],f=n==null?0:this.root*2**(n/12);
    if(i==1){if([0,6,8].includes(s))this.dum(t);if([3,4,10,12,14].includes(s))this.tak(t);else if(this.r()<.35)this.tak(t,.09);if(f&&bar%8>1){this.pluck(t,f*2,.42,.5);if(bar%4==3)this.pluck(t+.06,f*2,.2,.3)}if(s==0)this.env(t,1.7,.07,'triangle',this.root/2)}
    else if(i==2){if(f){this.pluck(t,f*2,.5,1.5);if(this.r()<.3)this.pluck(t+.09,f*2*1.0595,.2,.5)}if(s%8==0){this.pluck(t,this.root,.42,2.4);this.pluck(t+.03,this.root*1.5,.26,2.2)}if(bar%8>3){if(s==0||s==10)this.dum(t,.26);if(s==6||s==12)this.tak(t,.10)}}
    else{if(s%4==0)this.dum(t,.6);if(s%8==4)this.nz(t,.15,.24,1800,.7);if(s%2)this.nz(t,.03,.09,8200,2);const c=[0,0,-4,-2][(bar>>1)%4];if(s%4!=0)this.env(t,.12,.20,'sawtooth',this.root/2*2**(c/12));if(f&&bar%8>1)this.env(t,.3,.09,'square',f*4);if(s==0)for(const k of[0,3,7])this.env(t,1.8,.045,'sawtooth',this.root*2*2**((c+k)/12))}}
}
