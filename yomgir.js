// Yomg'ir: tomchilar, ho'l asfalt, bulutli osmon, chaqmoq va ovozi.
// Avto rejimda Namangandagi haqiqiy ob-havoga qaraydi: uni o'yin serveri olib beradi, shuning uchun hammada bir xil.
import * as T from 'three';
import {HW} from './relyef.js';
import {U,clamp,lerp} from './util.js';
import {SERVER} from './sozlama.js';

const xsh=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
// chaqmoq: 24 soniyalik bo'laklarda ko'pi bilan bitta; momaqaldiroq ovozi masofaga qarab kechikadi
export function chaqmoq(t){const n=Math.floor(t/24);return xsh(n*1.7+.3)<.6?{n,t:n*24+3+xsh(n+.9)*17,uz:1.2+xsh(n+.2)*3.5}:null}

// halqa uzunligi (soniya): yasa/yomgir.sh shu uzunlikda tayyorlaydi
const HALQA={kocha:11,tom:9};
const OB={kun:{top:'#66737f',mid:'#8a96a1',hor:'#aab4bc',hill:'#76838d',fog:'#a3aeb7',sc:'#7d8890'},kech:{top:'#2c3445',mid:'#6a6670',hor:'#94857f',hill:'#464858',fog:'#85797a',sc:'#6d6462'},tun:{top:'#070a13',mid:'#10151f',hor:'#262830',hill:'#0a0d15',fog:'#171b25',sc:'#1c2130'}};

export function makeYomgir({scene,snd,sun,hemi,W,ao,save,touch,lowQ,toast,qoy,gm,yangi}){
  const N=lowQ?450:touch?900:1700,g=new T.InstancedBufferGeometry(),K=new Float32Array(N*4);for(let i=0;i<N*4;i++)K[i]=Math.random();
  // bitta chizish: x - eni, y - bo'yi; k.w<.24 bo'lsa tomchi emas, yerdagi halqa
  g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('k',new T.InstancedBufferAttribute(K,4));g.instanceCount=N;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:U.time,night:U.night,gm:{value:gm},c:{value:new T.Vector3},v:{value:new T.Vector3(1.2,-13,.6)},cv:{value:new T.Vector3},r:{value:0}},
    vertexShader:HW+`attribute vec4 k;uniform float time,r;uniform vec3 c,v,cv;uniform vec4 gm;varying vec3 q;
void main(){vec3 B=vec3(26.,13.,26.);float al=0.;vec4 a;bool h=k.w<.24;
 if(h){float s=time*(1.7+k.y*1.3)+k.z*9.,n=mod(floor(s),97.),f=fract(s);vec2 x=vec2(k.x,k.z)*B.xz+vec2(n*7.31,n*11.7);x=mod(x-c.xz,B.xz)-B.xz*.5+c.xz;
  float R=.025+f*.10;a=hW(vec4(x.x+position.x*2.*R,.075,x.y+(position.y*2.-1.)*R,1.));q=vec3(position.x*2.,position.y*2.-1.,1.);al=(1.-f)*.6*(1.-smoothstep(9.,16.,-a.z));}
 else{vec3 p=k.xyz*B+v*time*(.86+k.w*.3);p=mod(p-c,B)-B*.5+c;a=hW(vec4(p,1.));float d=-a.z;vec3 w=v-cv*.55;vec3 D=mat3(viewMatrix)*normalize(w);float L=(.30+.30*k.w)*clamp(length(w)/13.,1.,1.7);
  vec3 S=cross(D,normalize(a.xyz));S/=max(length(S),.05);q=vec3(position.x*2.,position.y,0.);al=.62*smoothstep(1.,2.6,d)*(1.-smoothstep(12.,18.,d))*step(.1,p.y);
  a.xyz+=S*position.x*max(.012,d*.0030)-D*L*position.y;
  vec2 e=p.xz-gm.xy;e=vec2(e.x*gm.z-e.y*gm.w,e.x*gm.w+e.y*gm.z);if(p.y<5.&&abs(e.x+.5)<9.8&&abs(e.y+4.9)<5.4)al=0.;}
 al*=step(k.y*.98,r)*min(1.,r*2.);q.z+=al*.99;gl_Position=al<.004?vec4(2.,2.,2.,1.):projectionMatrix*a;}`,
    fragmentShader:`uniform float night;varying vec3 q;void main(){float a;if(q.z>=1.){float l=length(q.xy);a=(q.z-1.)*smoothstep(.55,.82,l)*(1.-smoothstep(.86,1.,l));}else a=q.z*(1.-abs(q.x))*smoothstep(0.,.35,q.y)*(1.-smoothstep(.6,1.,q.y));if(a<.01)discard;gl_FragColor=vec4(vec3(.80,.87,.95)*mix(1.,.40,night),a);}`});
  const M=new T.Mesh(g,m);M.frustumCulled=false;M.renderOrder=8;M.visible=false;M.userData.keep=1;g.userData.keep=1;scene.add(M);

  let r=0,bl=0,blA=0,hol=0,oldin=null,ch=0,chN=-1,hB=0,px=null,pz=0,py=0;const q=[],C1=new T.Color,tinch=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const soat=()=>Date.now()/1000;
  // k - yomg'ir kuchi, b - bulut. Ob-havo noma'lum bo'lsa, ochiq osmon
  const holat=()=>{const w=save.yomgir||'avto',o=Y.havo;if(w=='ha')return{k:1,b:1,momo:1};if(!o||Y.qish)return{k:0,b:0};const k=w=='yoq'||o[0]!=1?0:o[1];return{k,b:Math.max(k&&Math.min(1,.45+k*.6),o[2]>.5?(o[2]-.5)*1.1:0),momo:k&&o[3]}};
  const srv=(location.hostname=='localhost'&&new URLSearchParams(location.search).get('srv')||SERVER).replace(/^ws/,'http');
  const havoOl=async()=>{if(!srv||document.hidden)return;try{const h=(await(await fetch(srv,{signal:AbortSignal.timeout?.(20000)})).json()).h;Y.havo=Array.isArray(h)&&h.length==4&&h.every(Number.isFinite)?h:null;hT=soat();yangi?.()}catch{if(soat()-hT>5400&&Y.havo){Y.havo=null;yangi?.()}clearTimeout(qT);qT=setTimeout(havoOl,hT?2e4:5e3)}};let hT=0,qT=0;

  /* ---- Ovoz: yomg'ir boshlanganda yuklanadi, tingach xotiradan bo'shatiladi ---- */
  const L={},buf=k=>L[k]??=(async()=>{const b=await(await fetch(`./yomgir/${k}.mp3`)).arrayBuffer();return new Promise((y,x)=>snd.a.decodeAudioData(b,y,x))})().catch(()=>{setTimeout(()=>delete L[k],2e4);return null});
  let S=null,jim=0;
  const och=()=>{if(S||!snd.a)return;const s=S={g:{},src:[]};for(const k of['kocha','tom']){const w=s.g[k]=snd.a.createGain();w.gain.value=0;w.connect(snd.m);buf(k).then(b=>{if(!b||S!=s)return;const o=snd.a.createBufferSource();o.buffer=b;o.loop=true;
      // faylning boshi va oxiri bir xil: ulanish joyi eshitilmaydi
      o.loopStart=.2;o.loopEnd=.2+HALQA[k];o.connect(w);o.start(0,.2+Math.random()*5);s.src.push(o)})}};
  const yop=()=>{if(!S)return;for(const o of S.src)try{o.stop();o.disconnect()}catch{}for(const k in S.g)S.g[k].disconnect();S=null;for(const k in L)delete L[k]};
  const guldur=uz=>{if(!snd.a||!S)return;const k='momo'+(1+(Math.random()*2|0));buf(k).then(b=>{if(!b||!S||jim)return;const o=snd.a.createBufferSource(),w=snd.a.createGain();o.buffer=b;o.playbackRate.value=.9+Math.random()*.2;w.gain.value=.75-uz*.09;o.connect(w);w.connect(snd.m);o.onended=()=>w.disconnect();o.start()})};
  const kuch=(k,v,t=.35)=>S.g[k].gain.setTargetAtTime(v,snd.a.currentTime,t);

  const Y={qish:false,havo:null,get r(){return r},get hol(){return hol},get bl(){return bl},N,M,
    // osmon va yorug'lik: setTime() asosiy qiymatlarni qo'ygandan keyin ustiga tushadi
    osmon(k){blA=bl;hB=hemi.intensity;if(bl<=0)return;const r=bl;const o=OB[k]||OB.kun,u=W.sky.material.uniforms,w=r*.88;for(const n of['top','mid','hor','hill','sc'])u[n].value.lerp(C1.set(o[n]),w);u.st.value*=1-r;scene.fog.color.lerp(C1.set(o.fog),w);scene.fog.density*=1+.8*r;sun.intensity*=1-.70*r;hB=hemi.intensity*=1+(k=='kun'?.10:.04)*r;scene.environmentIntensity*=1-.25*r;W.asphalt.envMapIntensity=lerp(W.asphalt.envMapIntensity,k=='kun'?.35:.7,r);if(ao&&ao.shC)ao.shC.multiplyScalar(1-r)},
    // har kadr; ich - ofis yoki klub ichida
    tick(dt,cp,ct,oyin){const h=holat(),y=h.k>0,t=oyin?1:8,yur=(a,b,s)=>a+clamp(b-a,-dt*s*t,dt*s*t);if(oldin!==null&&oyin&&y!=oldin)toast(y?'Yomg‘ir yog‘a boshladi':'Yomg‘ir tindi');oldin=y;
      r=yur(r,h.k,.1);bl=yur(bl,h.b,.1);hol=clamp(hol+(r>.2?dt/22:-dt/55)*t,0,1);U.fasl.value.w=hol;
      if(Math.abs(bl-blA)>.07||bl!=blA&&bl==h.b)qoy();
      M.visible=r>.02;if(M.visible){const c=m.uniforms.c.value,f=m.uniforms.cv.value;c.set(cp.x+clamp(ct.x-cp.x,-8,8),cp.y+1.5,cp.z+clamp(ct.z-cp.z,-8,8));m.uniforms.r.value=r;if(px!==null&&dt>.001){const a=1-Math.exp(-dt*6),lim=v=>clamp(v,-45,45);f.x+=(lim((cp.x-px)/dt)-f.x)*a;f.y+=(lim((cp.y-py)/dt)-f.y)*a;f.z+=(lim((cp.z-pz)/dt)-f.z)*a}px=cp.x;py=cp.y;pz=cp.z}else px=null;
      // chaqmoq: bitta yumshoq yorug'lik, lipillamaydi
      if(h.momo&&r>.3){const s=soat(),e=chaqmoq(s);if(e&&e.n!=chN&&s>=e.t){chN=e.n;if(s-e.t<1.5){ch=1;q.push([s+e.uz,e.uz])}}}
      if(ch>0){ch=Math.max(0,ch-dt*2.6);hemi.intensity=hB+(tinch?0:ch*ch*(1.1+hB*.5))}
      if(q.length&&soat()>q[0][0])guldur(q.shift()[1])},
    // har kadr, pauzada ham; piyoda - ko'chada, aks holda mashina ichida
    ovoz(on,piyoda,gap){jim=!on;if(r<=0||!snd.a){if(S&&r<=0)yop();return}och();if(!S)return;const v=on?r*(gap?.55:1):0;kuch('kocha',v*(piyoda?.62:.20));kuch('tom',v*(piyoda?0:.50))},
    // xona ichida yer ho'l bo'lib ko'rinmasin
    ichkari(){U.fasl.value.w=0},tomda(){M.visible=false}};
  addEventListener('visibilitychange',()=>{if(document.hidden&&S)for(const k in S.g){S.g[k].gain.cancelScheduledValues(0);S.g[k].gain.value=0}});
  havoOl();setInterval(havoOl,3e5);addEventListener('visibilitychange',()=>{if(!document.hidden&&soat()-hT>300)havoOl()});
  return Y}
