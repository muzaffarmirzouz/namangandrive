// Barcha tovushlar brauzerning o'zida hosil qilinadi
export class Sound{
  start(){if(this.a){this.a.resume();this.eng.gain.value=1;return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=this.a=new A();this.m=a.createGain();this.m.gain.value=this.mt?0:.55;this.m.connect(a.destination);
    const nb=this.nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const G=(v,to)=>{const g=a.createGain();g.gain.value=v;g.connect(to);return g},O=(t,f,to)=>{const o=a.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o},N=(f,q,to,ty='bandpass')=>{const s=a.createBufferSource();s.buffer=nb;s.loop=true;const b=a.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(to);s.start();return b};this.G=G;this.O=O;this.N=N;
    this.eng=G(1,this.m);this.ef=a.createBiquadFilter();this.ef.type='lowpass';this.ef.frequency.value=500;this.eg=G(.12,this.eng);this.ef.connect(this.eg);this.o1=O('sawtooth',30,this.ef);this.o2=O('square',15,G(.5,this.ef));this.o3=O('triangle',60,G(.8,this.ef));
    this.wg=G(0,this.eng);this.wf=N(420,.4,this.wg,'lowpass');this.sg=G(0,this.eng);N(1050,5,this.sg);this.cg=G(.02,this.m);N(210,.5,this.cg,'lowpass')}
  stop(){if(this.a)this.eng.gain.value=0;this.siren(0)}
  mute(v){this.mt=v;if(this.a)this.m.gain.setTargetAtTime(v?0:.55,this.a.currentTime,.05)}
  engine(r,g,v,sk){if(!this.a)return;const t=this.a.currentTime,s=(p,x)=>p.setTargetAtTime(x,t,.04),f=r/60*2;s(this.o1.frequency,f);s(this.o2.frequency,f/2);s(this.o3.frequency,f*2.01);s(this.ef.frequency,220+r*.17+(g?520:0));s(this.eg.gain,.07+(g?.075:0)+r/6500*.03);s(this.wg.gain,Math.min(.24,v*v*.00042+v*.0025));s(this.wf.frequency,260+v*26);s(this.sg.gain,sk*.32)}
  horn(v){if(!this.a)return;if(v&&!this.h){const g=this.G(.10,this.m);this.h=[this.O('sawtooth',415,g),this.O('sawtooth',523,g)]}else if(!v&&this.h){this.h.forEach(o=>o.stop());this.h=null}}
  burst(f,q,vol,len,ty){if(!this.a)return;const a=this.a,g=this.G(0,this.m),s=a.createBufferSource(),b=a.createBiquadFilter();s.buffer=this.nb;b.type=ty||'bandpass';b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.0008,a.currentTime+len);s.start(0,Math.random());s.stop(a.currentTime+len)}
  tone(f,t0,len,vol=.12,ty='sine'){if(!this.a)return;const a=this.a,g=this.G(0,this.m),o=this.O(ty,f,g),t=a.currentTime+t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.stop(t+len+.03)}
  crash(k){this.burst(320,.5,.8*k,.45,'lowpass');this.burst(2300,.8,.32*k,.28)}
  door(){this.burst(170,.7,.6,.17,'lowpass')}
  whistle(){for(let i=0;i<14;i++)this.tone(i%2?2350:2550,i*.045,.06,.09,'square')}
  cash(){this.tone(1320,0,.2);this.tone(1760,.09,.4)}
  tick(v){this.burst(v?1900:1500,3,.10,.03)}
  shutter(){this.burst(3200,1.2,.35,.05);setTimeout(()=>this.burst(2400,1.2,.3,.07),70)}
  pump(){for(let i=0;i<9;i++)setTimeout(()=>this.burst(300+i*20,2,.22,.16),i*150)}
  winch(){for(let i=0;i<16;i++)setTimeout(()=>this.burst(520,4,.16,.12),i*140)}
  stamp(){this.burst(140,.8,.7,.15,'lowpass')}
  pen(){for(let i=0;i<13;i++)setTimeout(()=>this.burst(3800,1.4,.07,.10),i*240)}
  siren(v){if(!this.a)return;if(v&&!this.s){const g=this.sgn=this.G(.07,this.m),o=this.O('sawtooth',760,g),l=this.O('sine',.42,this.G(320,o.frequency));this.s=[o,l]}else if(!v&&this.s){this.s.forEach(o=>o.stop());this.s=null}}
  sirenVol(v){if(this.s)this.sgn.gain.setTargetAtTime(.10*v,this.a.currentTime,.1)}
}
