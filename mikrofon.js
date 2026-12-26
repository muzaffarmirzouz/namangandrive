// Mikrofonni 16 kHz ga tushiradi va faqat gapirilganda 40 ms bo'laklab beradi
class Mik extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.p=0;this.s=0;this.n=0;this.b=new Float32Array(640);this.i=0;this.h=0;this.pre=null}
  process(I){const x=I[0][0];if(!x)return true;for(let k=0;k<x.length;k++){this.s+=x[k];this.n++;if(++this.p>=this.r){this.p-=this.r;this.b[this.i++]=this.s/this.n;this.s=this.n=0;if(this.i==640){let e=0;for(const v of this.b)e+=v*v;e=Math.sqrt(e/640);const c=this.b.slice();this.i=0;if(e>.012){if(this.h<=0&&this.pre)this.port.postMessage(this.pre);this.h=10}if(this.h-->0){this.port.postMessage(c);this.pre=null}else this.pre=c}}}return true}}
registerProcessor('mik',Mik);
