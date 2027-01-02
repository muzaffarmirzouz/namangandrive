// Birga o'ynash: boshqa o'yinchilar mashinasi, piyodasi va yaqindan eshitiladigan ovoz
import {qoy as tunQoy,yondir} from './tuning.js';
import * as T from 'three';
import {makeCar,yoqot} from './car.js';
import {qahramon,jinsi} from './ayol.js';
import {POZ,yarat} from './sahna.js';
import {SERVER} from './sozlama.js';
import {MOB} from './util.js';
import {Yol} from './silliq.js';
import {avBosh,avYur,avYon} from './urish.js';
const Q=new URLSearchParams(location.search),URL_=(location.hostname=='localhost'&&Q.get('srv'))||SERVER;
const lerpA=(a,b,k)=>{let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*k};
const enc=x=>{x=Math.max(-1,Math.min(1,x));const s=x<0?0x80:0;let v=Math.min(32635,Math.abs(x)*32767|0)+132,e=7;for(let m=0x4000;!(v&m)&&e>0;m>>=1)e--;return~(s|e<<4|v>>e+3&15)&255};
const DEC=new Float32Array(256).map((_,i)=>{i=~i&255;const e=i>>4&7,v=((i&15)<<3)+132<<e;return(i&0x80?-(v-132):v-132)/32768});
// piyodaning holati (li katagida keladi): do'st aynan shu holatda ko'rinadi. 63 - ko'rinmaydi (taksida, attraksionda)
export const OH=['','jump','land','walk','idle','type','sip','holdit','coffee','beg','text','phone','film','sit','wave','point','fold','write','hold','film2','ber','yot'];
// maxsus o'rinlar: 30 - egasi tushib qolgan mashina, 31 - moykada yuvilmoqda, 32 - klub ichida. Balandligi -2: eski sahifalarda yer ostida qoladi
// 38 - mashinasining jihozlari (disk, migalka, antenna, raqam; qiyaligida sirena turi va chalinayotgani (+0.5; server 4 dan oshirmagani uchun 4-turda manfiy), burilishida UZB raqami va chirog'i o'chiqligi). 40 - old bamper va orqa oynadagi migalkalar (old + 5*orqa) va tomdagi yangi turi (38 ga 5 dan kattasi sig'maydi). 39 - avto servisdagi navbati: holati, qachondan beri va yurak urishi
// 33 - do'stining mashinasida yo'lovchi: ikki bo'lakda haydovchi raqami (id) va o'rindiq. 34 - qamoqxona kamerasida: karavot raqami va joylashib bo'lgani
export const yolov=(x,z,id,o)=>[33,3,Math.round(x*100)/100,Math.round(z*100)/100,-2,(id%256)/100,(id>>8)/100,o,0];
// Qamoqxona kameralari: shahardan uzoqdagi ko'rinmas nuqtalar, oralari 60 metr. Har kamera o'z nuqtasida, shuning uchun server bitta kameradagilarnigina bir-biriga eshittiradi
// Ayollar qamoqxonasi alohida: kameralari xaritaning narigi chetida (z 5000 dan) va raqami AYQ dan boshlanadi. Personaji boshqa bo'limga to'g'ri kelmasa, server ham o'z bo'limiga suradi
const QX=-8940,QZ=-5940,QA=5000;export const AYQ=1000,QJ=k=>{const j=k%AYQ;return[QX+j%16*60,(k<AYQ?QZ:QA)+(j>>4)*60]},kamera=(x,z)=>{if(!(x>=QX-20&&x<=-7980))return-1;const a=z>0,o=z-(a?QA:QZ);return o<-20||o>540?-1:(a?AYQ:0)+Math.round((x-QX)/60)+Math.round(o/60)*16};
export const YER=-2,maxsus=(sl,x,z,h,rz=0,ps=0,v=0)=>[sl,3,Math.round(x*100)/100,Math.round(z*100)/100,YER,Math.round(Math.atan2(Math.sin(h),Math.cos(h))*100)/100,Math.round(rz*1000)/1000,ps,Math.round(v*100)/100];
const KOR=MOB?12:24;
const HOL=['','YPX quvmoqda','YPX to‘xtatdi','Qo‘lga olindi','Militsiya bo‘limida'];
// haqiqiy o'yinchining rangi: xaritada, yorlig'ida va ro'yxatda bir xil
export const RANG=['#7dff3c','#19d3ff','#b06bff','#ff7a1a','#00f0b0','#ff4d4d','#5b8cff','#ff8cf0'],rang=id=>RANG[id%RANG.length];
function tag(id){const col=rang(id),c=document.createElement('canvas');c.width=320;c.height=156;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,fog:false,toneMapped:false}));s.scale.set(2.7,1.316,1);s.renderOrder=20;let k='';
  s.userData.set=(n,talk,q9=0,m='')=>{const q=n+talk+'|'+q9+m;if(q==k)return;k=q;const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,320,156);if(q9||m){const y=q9?HOL[q9]:m;g.font='800 25px Archivo,Arial,sans-serif';const w=Math.min(316,g.measureText(y).width+30),x=(320-w)/2;g.fillStyle=q9?'rgba(200,24,40,.94)':'rgba(12,16,30,.80)';g.beginPath();g.roundRect(x,8,w,40,12);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(y,x+15,29,w-30)}
    g.translate(0,48);g.font='800 34px Archivo,Arial,sans-serif';const w=Math.min(312,g.measureText(n).width+72+(talk?38:0)),x=(320-w)/2;g.fillStyle=col;g.beginPath();g.roundRect(x-3,7,w+6,58,18);g.fill();g.beginPath();g.moveTo(140,64);g.lineTo(180,64);g.lineTo(160,92);g.fill();g.fillStyle=talk?'rgba(10,96,58,.96)':'rgba(16,20,36,.94)';g.beginPath();g.roundRect(x+2,12,w-4,48,14);g.fill();
    // odam belgisi: bu mashinani haqiqiy odam boshqaryapti
    g.fillStyle=col;g.beginPath();g.arc(x+26,28,8,0,7);g.fill();g.beginPath();g.arc(x+26,54,14,Math.PI,0);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(n,x+48,38,w-62-(talk?38:0));if(talk){const X=x+w-44;g.beginPath();g.moveTo(X,30);g.lineTo(X+8,30);g.lineTo(X+16,22);g.lineTo(X+16,52);g.lineTo(X+8,44);g.lineTo(X,44);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(X+17,37,10,-.8,.8);g.stroke()}t.needsUpdate=true};s.userData.qayta=()=>{k='';s.userData.yana=1};return s}

export class Net{
  constructor({scene,setObj,types,colors,snd,ui,toast,cam}){Object.assign(this,{scene,setObj,types,colors,snd,ui,toast,cam});this.pl=new Map();this.on=false;this.online=0;this.jon=0;this.muted=new Map();this.retry=0;this.seq=0;this.talkT=0;this.enabled=!!URL_;this.tks=0;this.sig=400;this.xona=Q.get('xona')||'';if(/^taksi(-\d+)?$/i.test(this.xona))this.xona=''/* bu nom taksi serveriniki: unga havola bilan emas, Taksi tugmasi orqali kiriladi */}
  // Taksi serveri: o'yin serveridagi alohida xona. U yerda boshqa o'yinchilarning mashinasi to'siq emas (game.js), shuning uchun hech kim urib ketolmaydi
  get taksi(){return !!this.tks&&!this.xona&&!this.mah}
  // mah: bitta tarmoqdagi kompyuterlar o'yini (mahalliy.js, faqat dasturda). Serverga emas, shu tarmoqdagi kompyuterga ulanadi
  mahal(m){if(this.mah===m)return;this.mah=m;clearTimeout(this.rt);this.retry=0;this.tola=false;if(this.ws){const w=this.ws;this.ws=null;this.on=false;w.close();this.clear()}if(this.want)this.open();this.ui()}
  // taksi serveri ham sig kishidan oshmaydi (umumiy shahar kabi): oxirgi kelganlar keyingisiga o'tadi (taksi, taksi-2, ...)
  sigmadi(F){if(!this.taksi||F.size<this.sig||performance.now()-this.kt>8000)return false;let k=0;for(const id of F.keys())if(id<this.id)k++;if(k<this.sig)return false;this.otish(this.tks+1);return true}
  // aloqani uzmasdan taksi serveri bilan umumiy shahar o'rtasida o'tish
  otish(v){this.tks=v;if(this.on&&this.ws.readyState==1){this.clear();this.hello();this.kut=1/* javob kelguncha eski joydagilar chizilmaydi */}this.ui()}
  join(name){if(!this.enabled)return;this.name=name;this.want=true;if(!this.ws)this.open();else if(this.on)this.hello()}
  leave(){this.want=false;this.mic(false);this.ws?.close();this.clear()}
  hello(){this.kt=performance.now();this.oxS='';this.far=null;this.ws.send(JSON.stringify({t:'in',n:this.name,r:this.xona||(this.tks>1?'taksi-'+this.tks:this.tks?'taksi':''),q:this.raqam||'',b:2,g:this.jins===2?2:1,...(this.mah?{}:{c:this.chipta?.()||''}),...(this.tola&&!this.mah&&this.kalit?.()?{k:this.kalit()}:{})/* server to'la bo'lsa, o'yin egasiga alohida joy bor */}));this.nom=new Map();this.sah=new Map()}
  // serverda hozir nechta odam o'ynayapti (o'yinga kirmasdan)
  async soni(){if(!URL_)return 0;const r=await fetch(URL_.replace(/^ws/,'http'));const j=await r.json();return this.jami=j.online|0}
  open(){let ws;try{ws=this.mah?this.mah.soket():new WebSocket(URL_)}catch{return this.fail()}this.ws=ws;ws.binaryType='arraybuffer';ws.onopen=()=>this.hello();ws.onerror=()=>{};
    ws.onclose=e=>{if(this.ws!=ws)return;const was=this.on,t0=this.tola;this.jon=0;this.tola=e.code==1013;this.ws=null;this.on=false;this.clear();this.ui();if(this.tola&&!t0)setTimeout(()=>this.tola&&this.want&&!this.kalit?.()&&this.toast('Server to‘la, hozircha yakka o‘ynayapsiz. Joy bo‘shashi bilan o‘zi ulanadi.'),6200)/* o'yin boshidagi xabarlar tugagach, aks holda ular ustidan yozib yuboradi */;if(this.mah)this.mah.uzildi(e.code,was);else if(was&&this.want)this.toast('Onlayn aloqa uzildi, qayta ulanmoqda');if(this.want)this.fail()};
    ws.onmessage=e=>{if(typeof e.data!='string'){const u=new Uint8Array(e.data);return u[0]==255&&u[1]==255?this.kut||this.kadr(new DataView(e.data)):this.voice(u)}let m;try{m=JSON.parse(e.data)}catch{return}
      if(m.t=='hi'){this.kut=0;this.id=m.id;this.now0=m.now;this.on=true;if(this.tola&&!this.kalit?.())this.toast('Joy bo‘shadi, onlaynga ulandingiz');this.tola=false;this.retry=0;this.off=m.now-performance.now();for(const id of this.muted.keys())ws.send(JSON.stringify({t:'m',id,on:1}));this.ui()}else if(m.t=='j'){this.jon=m.n|0;this.ui()}/* hamma shaharlardagi jami odam */else if(m.t=='w')this.world(m);else if(m.t=='n')for(const[id,n,r,g]of m.l){this.nom.set(id,[n,r,g]);const p=this.pl.get(id);if(p)this.jinsYoz(p,g)}else if(m.t=='e')for(const[id,s]of m.l)s?this.sah.set(id,s):this.sah.delete(id);else if(m.t=='x'||!this.mah&&(m.t=='a'||m.t=='sov'))this.xab?.(m)}}
  // o'yinchilar haqidagi xabar: militsiya sahnasi va so'roq paytida ekranga chiqmaydi
  xabar(s){if(!this.jim?.())this.toast(s)}
  yoz(o){if(this.mah&&o.t!='x')return false;if(this.on&&this.ws.readyState==1){this.ws.send(JSON.stringify(o));return true}return false}
  // mening mashinamdagi yo'lovchilar
  yolovlar(){return[...this.pl.values()].filter(p=>p.yl&&p.yl.d==this.id)}
  fail(){clearTimeout(this.rt);this.rt=setTimeout(()=>this.want&&!this.ws&&this.open(),Math.min(this.tola?this.kalit?.()?3000:10000:30000,2000*2**this.retry++)*(.8+Math.random()*.4))}
  // navbatni kutmasdan hozir ulanib ko'rish (admin kaliti kiritilganda)
  qayta(){if(!this.want||this.on)return;clearTimeout(this.rt);this.retry=0;if(!this.ws)this.open()}
  clock(){return this.on?(performance.now()+this.off)/1000:null}
  hamma(){const o=new Map(this.far||[]);for(const p of this.pl.values()){const b=p.b[p.b.length-1],k=performance.now()-(this.ut||0)<400&&p.x!==undefined?p:b;if(b)o.set(p.id,{id:p.id,n:p.n,x:k.x,z:k.z,h:k.h,q:p.q||0})}return this.on?[...o.values()]:[]}
  clear(){this.far=null;for(const p of this.pl.values())this.drop(p);this.pl.clear();this.online=0}
  drop(p){p.tag.removeFromParent();p.kd?.yo();p.kd=null;p.tag.material.map.dispose();p.tag.material.dispose();this.mashYo(p);if(p.man){this.scene.remove(p.man);p.man.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});if(p.cup){p.cup.geometry.dispose();p.cup.material.dispose();p.cup=null}p.man=null}p.g?.disconnect();this.sahna(p,null,0)}
  mashYo(p){if(p.car){this.scene.remove(p.car);yoqot(p.car);p.car=null}}
  // siqilgan kadr: 1 - yaqindagilar (21 baytdan), 2 - xaritadagi hamma (8 baytdan)
  kadr(d){const n=d.byteLength,g=(o,i)=>d.getInt16(o,true)/i;if(d.getUint8(2)>2)return this.kadr2(d);if(d.getUint8(2)==2){const p=[];for(let o=3;o+8<=n;o+=8){const id=d.getUint16(o,true),q=this.nom.get(id);p.push([id,q?.[0]||'',d.getInt16(o+2,true),d.getInt16(o+4,true),d.getInt8(o+6)/40,d.getUint8(o+7),q?.[1]||''])}this.xarita(p);return}
    const l=[];for(let o=13;o+21<=n;o+=21){const id=d.getUint16(o,true),f=d.getUint8(o+14);l.push([id,this.nom.get(id)?.[0]||'',d.getInt32(o+2,true)/100,d.getInt32(o+6,true)/100,g(o+10,1e4),g(o+12,100),f&1,d.getUint8(o+15),d.getUint8(o+16),d.getUint8(o+17),d.getInt8(o+18)/100,g(o+19,100),f>>1&1,this.sah.get(id)])}
    this.world({now:d.getFloat64(3,true),c:d.getUint16(11,true),l,b:1})}
  // 3 - yaqindagilar (14 baytdan, joylashuv kadr boshidagi nuqtadan 2 sm qadamda), 4 - xaritada o'zgarganlar va chiqib ketganlar
  kadr2(d){const n=d.byteLength,t=d.getUint8(2);if(t==4){const c=d.getUint16(3,true),F=new Map(this.far||[]);let o=5;for(let i=0;i<c;i++,o+=2)F.delete(d.getUint16(o,true));for(;o+8<=n;o+=8){const id=d.getUint16(o,true),q=this.nom.get(id),r=q?.[1]||'',p=this.pl.get(id);if(p&&r)p.rq=r;F.set(id,{id,n:q?.[0]||'',x:d.getInt16(o+2,true),z:d.getInt16(o+4,true),h:d.getInt8(o+6)/40,q:d.getUint8(o+7),r})}if(this.sigmadi(F))return;this.far=F;this.onfar?.();return}
    const l=[],ox=d.getInt32(9,true),oz=d.getInt32(13,true),t0=this.now0;for(let o=17;o+14<=n;o+=14){const id=d.getUint16(o,true),a=d.getUint16(o+6,true)|d.getUint8(o+8)<<16,f=d.getUint16(o+9,true)|d.getUint8(o+11)<<16,h=a&4095;l.push([id,this.nom.get(id)?.[0]||'',(ox+d.getInt16(o+2,true))/50,(oz+d.getInt16(o+4,true))/50,(h>2047?h-4096:h)/4096*2*Math.PI,(a>>12)/32-30,f&1,f>>2&31,f>>7&31,f>>18&63,(f>>12&63)/31-1,d.getInt16(o+12,true)/100,f>>1&1,this.sah.get(id)])}
    this.world({now:t0+(d.getUint32(3,true)-t0%4294967296+4294967296)%4294967296,c:d.getUint16(7,true),l,b:1})}
  xarita(l){this.far=new Map(l.map(([id,n,x,z,h,q,r])=>{const p=this.pl.get(id);if(p&&r)p.rq=r;return[id,{id,n,x,z,h,q,r}]}));this.onfar?.()}
  world(m){const now=performance.now(),seen=new Set();this.off+=(m.now-now-this.off)*.05;const c0=this.online+'/'+this.pl.size;this.online=m.c;if(Array.isArray(m.p))this.xarita(m.p);
    for(let[id,n,x,z,h,v,foot,ty,co,li,st,y,talk,e]of m.l){seen.add(id);let p=this.pl.get(id);if(!p){p={id,b:[],yo:new Yol,tag:tag(id),x,z,h,rq:this.nom?.get(id)?.[1]||this.far?.get(id)?.r||'',jins:this.nom?.get(id)?.[2]===2?2:1};this.scene.add(p.tag);this.pl.set(id,p);if(Math.hypot(x-(this.mx??x),z-(this.mz??z))<160&&kamera(x,z)<0)this.xabar(`${n} yaqiningizda`)}p.n=n;p.ts=now;{const j=this.muted.get(id);if(n&&j&&j!=n)this.mute(id,0)}/* raqam boshqa odamga o'tgan: uning ovozi o'chiq qolmasin */{const s={x,z,h,v,foot,ty,co,li,st,y};p.b=[s];p.yo.qosh(s,m.now-this.off,now)}p.talk=talk;const q=Array.isArray(e)?e[0]|0:0;{let k=null,c=null,w=null,yl=null,tn=null,tn2=null,sv=null;if(Array.isArray(e)&&e.length>1){e.forEach((a,i)=>{if(i&&a[4]<=YER+.01){if(a[0]==30)c=a;else if(a[0]==31)w=a;else if(a[0]==32||a[0]==34)k=a;else if(a[0]==38)tn=a;else if(a[0]==40)tn2=a;else if(a[0]==39)sv=a;else if(a[0]==33)yl={d:Math.round(a[5]*100)+Math.round(a[6]*100)*256,o:a[7]}}});{const y0=p.yl?.d;p.yl=yl;if(yl?.d!=y0){if(yl&&yl.d==this.id){this.toast(`${n} mashinangizga o‘tirdi`);this.ui()}else if(y0==this.id){this.toast(`${n} mashinangizdan tushdi`);this.ui()}}}if(k||c||w||yl||tn||tn2||sv)e=e.filter((a,i)=>!i||a[4]>YER+.01)}
      p.pc=c;p.yuv=w?w[8]:null;p.tun=tn?{d:tn[7]%9,r:tn[7]/9|0,m:Math.round(tn[8])%6,a:Math.round(tn[8])/6|0,...(tn2?{f:Math.round(tn2[7])%5,o:Math.round(tn2[7])/5|0,...(tn2[8]>5?{m:Math.round(tn2[8])}:{})}:{}),s:Math.abs(tn[6])|0,...(k=>({n:k%1000,och:k>999?1:0}))(Math.max(0,Math.round(tn[5]*300)))}:null;p.sirt=tn&&(tn[6]<0||tn[6]%1>.3)?Math.abs(tn[6])|0:0;if(!sv)p.srv=null;else{const y=Math.round(sv[8]);if(p.srv?.y!==y||p.srv.h!=sv[7])p.srv={h:sv[7],t:Math.round(sv[6]*1000),y,k:now}}if(!!k!=!!p.kl){p.yo.bosh(p.b[0],m.now-this.off);if((k||p.kl)[0]!=34)if(this.ich||k&&Math.hypot(x-(this.mx??1e9),z-(this.mz??1e9))<70)this.xabar(k?`${n} Namcity Games klubiga kirdi`:`${n} klubdan chiqdi`)}p.kl=k}
      p.e=Array.isArray(e)&&e.length>1?e:null;p.et=now;if(q!=(p.q||0)){p.q=q;const y=[0,`${n}: YPX ortidan quvmoqda`,`YPX ${n}ni to‘xtatdi`,`YPX ${n}ni qo‘lga oldi`][q];if(y)this.xabar(y)}}
    for(const[id,p]of this.pl)if(!seen.has(id)&&(!m.b||now-p.ts>700)){this.drop(p);this.pl.delete(id)}if(c0!=this.online+'/'+this.pl.size)this.ui()}
  send(s,e){const now=performance.now();if(!this.on||now-this.seq<95||this.ws.readyState!=1||this.ws.bufferedAmount>40000)return;this.seq=now;s.push(now-this.talkT<350?1:0);const o=JSON.stringify({t:'s',s:s.map(v=>Math.round(v*1000)/1000),...(e?{e}:{})});
    // hech narsa o'zgarmagan bo'lsa (mashina turibdi), yarim soniyada bir marta yetadi
    if(o==this.oxS&&now-this.oxT<480)return;this.oxS=o;this.oxT=now;this.ws.send(o)}
  update(dt,me,night,blink,kl=null){this.ich=!!kl;const jm=!!this.sokin?.();let qt=0;this.mx=me.x;this.mz=me.z;const t=this.ut=performance.now();this.acts=[];this.sir=0;this.yangi=0;this.tgT=(this.tgT||0)-1;
    for(const p of this.pl.values()){const b=p.b[p.b.length-1],q_=p.yo.ol(t,dt,p.jy??={});p.x=q_.x;p.z=q_.z;const y=this.past?this.past(p.x,p.z,q_.y):q_.y;/* ko'prik ostida: server balandlikni -1 dan pastga o'tkazmaydi, joyidan aniqlanadi */p.h=q_.h;p.v=q_.v;const d=Math.hypot(p.x-me.x,p.z-me.z);
      // birdaniga ko'p odam kelsa, bir kadrda ko'pi bilan ikkitasining mashinasi yasaladi: o'yin bir lahza to'xtab qolmaydi
      if(jm&&p.g)p.g.gain.value=0;if(this.yangi>1&&!p.car&&!p.man&&!p.kl&&!kl){p.d=d;p.tag.visible=false;continue}
      if(p.py!==undefined&&p.py!=b.foot&&p.car&&!p.kl&&!p.yl&&d<35)this.eshikOch?.(p.car,'FL',1,1.1);p.py=b.foot;
      if(b.foot){const o=OH[b.li]||'',yo=b.li==63;p.o=o;p.li=b.li;p.ty=b.ty;this.qoldi(p,night);
        if(p.kl){if(p.man)p.man.visible=false}else{if(p.kd){p.kd.yo();p.kd=null}if(!p.man){p.man=qahramon(rang(p.id),p.jins);this.yangi++;this.scene.add(p.man)}p.man.visible=d<220&&!yo;p.man.userData.uzoq(d>45);this.setObj(p.man,p.x,y,p.z,p.h);const v=Math.abs(b.v);p.man.userData.pose(o&&o!='walk'&&o!='idle'?o:b.st?'jump':v>.25?'walk':'idle',v,dt);if(o=='coffee'&&!p.cup){const h=p.man.userData.bones.find(q=>q.name=='RightHand');p.cup=new T.Mesh(new T.CylinderGeometry(.036,.028,.09,12).translate(.035,0,.09),new T.MeshStandardMaterial({color:0xf4f1ea,roughness:.4}));h.add(p.cup)}if(p.cup)p.cup.visible=o=='coffee'}}
      else{p.o='';p.li=0;if(p.kd){p.kd.yo();p.kd=null}this.mash(p,b.ty,b.co,y);if(p.man)p.man.visible=false;p.car.visible=true;this.setObj(p.car,p.x,y,p.z,p.h);{const B=p.car.userData.body;if(B&&dt>0){const u=1-Math.exp(-dt*6),yr=Math.atan2(Math.sin(p.h-(p.h0??p.h)),Math.cos(p.h-(p.h0??p.h)))/Math.max(dt,.004);p.h0=p.h;p.yr=(p.yr||0)+(Math.max(-1.5,Math.min(1.5,yr))-(p.yr||0))*u;const v0=p.vs||0;p.vs=v0+(b.v-v0)*u;const a=(p.vs-v0)/Math.max(dt,.004);p.ls=(p.ls||0)+(Math.max(-.09,Math.min(.09,-p.yr*p.vs*.0125))-(p.ls||0))*u;p.pc_=(p.pc_||0)+(Math.max(-.055,Math.min(.045,a*.0092))-(p.pc_||0))*u;B.rotation.set(p.ls,0,p.pc_)}}/* 4 bilan birga 8 yoki 16: urilgandagi avariyka, 5 marta yonadi */const L=b.li,A=L&4?L&24:0;if(A!=p.avB){p.avB=A;p.av=A?avBosh(p.av):undefined}else p.av=avYur(p.av,dt);p.car.userData.lights(!!(L&1),!!(L&2),A?avYon(p.av):blink?(L&4?true:L&8?1:L&16?2:0):0,L&32?1:0)}
      {const T_=p.tag,m=T_.material;if(p.kl&&kl)kl.dost(p,dt,b);else if(kl)T_.visible=false;else{if(T_.parent!=this.scene)this.scene.add(T_);T_.visible=d<460;m.depthTest=d<50;let tx=p.x,ty=y+(b.foot?2.05:2.0),tz=p.z;
        // klub ichidagi do'st: yorlig'i eshik tepasida turadi
        if(p.kl&&this.eshik){tx=this.eshik[0];tz=this.eshik[1];ty=y+4.1;m.depthTest=true}
        const c=this.cam,D=c?Math.hypot(c.position.x-tx,c.position.z-tz):d,s=D<48?Math.max(.2,D/(D<17?17:14+3*(1-(D-17)/31))):3.43+(D-48)/21;if(p.kl)ty+=1.05*s*qt++;// yo'lovchi: yorlig'i haydovchi mashinasining tepasida, bir-birining ustida turadi
        if(p.yl){const E=p.yl.d==this.id?this.egam?.():this.pl.get(p.yl.d);if(E&&E.x!==undefined){tx=E.x;tz=E.z;ty=(E.y||0)+2+(p.yl.d==this.id?0:1.05*s)+(p.yl.o-1)*.9*s}}
        T_.position.set(tx,ty+.49*s,tz);T_.scale.set(2.7*s,1.316*s,1)}
        // yorliq rasmi har yangilanganda videokartaga qaytadan o'tadi: chizilmaydigani yangilanmaydi, masofasi esa navbat bilan (uch kadrda bittasi)
        if(!(p.i>=KOR)||kl||p.yl){const ta=p.talk&&!this.muted.has(p.id)?1:0,mt=kl?'':p.kl?p.kl[0]==34?'Qamoqxonada':'Klub ichida':'',ms=!kl&&!p.kl&&d>70?Math.round(d/10)*10+' m':'',as=p.n+'|'+ta+'|'+(kl?0:p.q||0)+'|'+mt+'|'+(ms?1:0);
          if(p.tg!==as||T_.userData.yana||ms!==p.tm&&this.tgT<1){T_.userData.yana=0;T_.userData.set(p.n,ta,kl?0:p.q||0,mt||ms);p.tg=as;p.tm=ms;this.tgT=3}}}this.sahna(p,p.e,dt,night,me);if(p.q==1||p.q==3&&p.e)this.sir=Math.max(this.sir,1-d/190);p.d=d;
      if(p.g){const f=Math.max(0,1-Math.max(0,d-5)/38);p.g.gain.value=jm||this.muted.has(p.id)?0:f*f*(!!p.kl==!!kl?1.7:.12)}}
    this.olomon(kl)}
  // olomonda telefon qotmasin: faqat eng yaqin KOR kishi chiziladi, 45 metrdan uzoq mashinaning mayda qismlari (raqam, xrom, chiroq) chizilmaydi
  olomon(kl){const L=[...this.pl.values()].sort((a,b)=>a.d-b.d);L.forEach((p,i)=>{p.i=i;const c=p.car;if(c&&c.visible){const uz=p.d>45;if(c.userData.uz!==uz){c.userData.uz=uz;c.userData.mayda?.forEach(m=>m.visible=!uz)}}if(i>=KOR&&!kl&&!p.yl){if(c)c.visible=false;if(p.man)p.man.visible=false;p.tag.visible=false}})}
  // do'stning mashinasi: turi yoki rangi o'zgarsa yangilanadi
  mash(p,ty,co,y){this.mash_(p,ty,co,y);const t=p.tun,k=t?[t.d,t.m,t.a,t.f,t.o,t.r,t.s,t.n].join():0;if(p.tk!==k||p.tc!==p.car){if(k||p.tc===p.car)tunQoy(p.car,t);p.tk=k;p.tc=p.car}if(t)yondir(p.car,!t.och)}
  mash_(p,ty,co,y){const key=ty+'/'+co+'/'+(p.rq||'');if(p.key==key)return;this.mashYo(p);this.yangi++;p.key=key;p.car=makeCar(this.types[ty]||'cobalt',this.colors[co]??0xffffff,{route:this.types[ty]=='damas'?'4':'',name:p.rq||'',dost:p.rq?1:0});p.car.position.set(p.x,y,p.z);this.scene.add(p.car)}
  // do'st mashinasidan tushgan: mashinasi turgan joyida qoladi
  qoldi(p,night){const c=p.pc;if(!c){if(p.car)p.car.visible=false;p.cp=null;return}const[,,x,z,,h,yy,ty,co]=c,y=yy*10;this.mash(p,ty,Math.round(co),y);const q=p.cp;if(!q||Math.hypot(q.x-x,q.z-z)>12)p.cp={x,z,h,y};else{const k=.16;q.x+=(x-q.x)*k;q.z+=(z-q.z)*k;q.h=lerpA(q.h,h,k);q.y=y}p.car.visible=true;this.setObj(p.car,p.cp.x,p.cp.y,p.cp.z,p.cp.h);p.car.userData.lights(false,false,0,0);this.acts.push({x:p.cp.x,z:p.cp.z,h:p.cp.h,v:0,len:4.7,so:1,y:p.cp.y})}
  // moykada mashinasi yuvilayotgan do'st
  yuvish(){for(const p of this.pl.values())if(p.yuv!==null&&p.yuv!==undefined&&p.car&&p.car.visible)return{m:p.car,w:p.yuv,n:p.n};return null}
  // do'st atrofidagi militsiya mashinalari, xodimlar va qo'lga olish sahnasi
  sahna(p,e,dt,night,me){const A=p.act??=new Map,now=performance.now();if(e&&(now-p.et>1500||p.q==4&&this.bolim))e=null;for(const a of A.values())a.ok=0;if(e)for(let i=1;i<e.length;i++){const[sl,k_,x,z,y,h,rz,ps,v]=e[i];if(sl>19&&sl<23)continue;/* eski sahifalar yuboradigan kortej: endi u hammada bitta (karvon.js) */const k=k_==2&&sl>35?8:k_;let a=A.get(sl);if(!a||a.k!=k){if(a)this.qayt(a);const L=(this.pool??={})[k]??=[];a={k,m:L.pop()||yarat(k,this.scene),x,z,y,h,rz};a.m.visible=true;A.set(sl,a)}a.ok=1;if(k==3)jinsi(a.m,p.jins);
      const g=Math.min(.35,(now-p.et)/1000),tx=x+Math.cos(h)*v*g,tz=z+Math.sin(h)*v*g;if(Math.hypot(a.x-tx,a.z-tz)>14){a.tx_=0;a.x=tx;a.z=tz;a.h=h}const q=Math.min(1,dt*8);a.x+=Math.cos(h)*v*dt;a.z+=Math.sin(h)*v*dt;a.x+=(tx-a.x)*q;a.z+=(tz-a.z)*q;a.y+=(y-a.y)*q;a.h=lerpA(a.h,h,q);a.rz+=(rz-a.rz)*q;a.v=v;
      this.setObj(a.m,a.x,a.y,a.z,a.h);if(a.m.rotation.order!='YXZ')a.m.rotation.order='YXZ';a.m.rotation.z=a.rz;a.m.visible=Math.hypot(a.x-me.x,a.z-me.z)<380;const u=a.m.userData;if(u.pose){u.pose(POZ[ps]||'idle',Math.abs(v),dt);this.acts.push({x:a.x,z:a.z,h:a.h,v,len:.7,so:1,y:0,odam:true})}else{u.lights?.(night>0,false,0,0);if(u.bar)this.bars?.(a.m,sl*.17);if((a.eb||0)!=ps&&k<6&&Math.hypot(a.x-me.x,a.z-me.z)<45){['FL','FR','RL','RR'].forEach((e,i)=>{const b=1<<i;if((a.eb&b)!=(ps&b))this.eshikOch?.(a.m,e,ps&b?1:0)});a.eb=ps}this.acts.push({x:a.x,z:a.z,h:a.h,v,len:4.7,so:1,y:0})}}
    for(const[s,a]of A)if(!a.ok){this.qayt(a);A.delete(s)}}
  // o'yinchi personajini almashtirsa: ko'chada, klubda va kamerada turgan gavdasi joyida almashadi
  jinsYoz(p,g){g=g===2?2:1;if(p.jins===g)return;p.jins=g;if(p.man)jinsi(p.man,g);if(p.kd?.m)jinsi(p.kd.m,g)}
  qayt(a){if(a.eb)this.eshikYop?.(a.m);a.m.visible=false;a.m.rotation.z=0;(this.pool??={})[a.k]??=[];this.pool[a.k].push(a.m)}
  mute(id,on){on?this.muted.set(id,this.pl.get(id)?.n||''):this.muted.delete(id);if(this.on)this.ws.send(JSON.stringify({t:'m',id,on:on?1:0}));this.ui()}
  voice(u){const a=this.snd.a,p=this.pl.get(u[0]|u[1]<<8);if(!a||a.state!='running'||!p||this.muted.has(p.id))return;const n=u.length-2,b=a.createBuffer(1,n,16000),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=DEC[u[i+2]];if(!p.g){p.g=a.createGain();p.g.gain.value=0;p.g.connect(this.ovozY())}
    const s=a.createBufferSource();s.buffer=b;s.connect(p.g);const now=a.currentTime;if(!p.at||p.at<now)p.at=now+.12;if(p.at>now+.6)return;s.start(p.at);p.at+=b.duration}
  // boshqa o'yinchilar ovozining umumiy yo'li (mikrofon filtri undan ham namuna oladi)
  ovozY(){const a=this.snd.a;return this.vm??=(()=>{const c=a.createDynamicsCompressor();c.connect(a.destination);return c})()}
  /* Mikrofon. Karnayda: o'yin tovushi filtr uchun ikkinchi kirishga ulanadi.
     Quloqchinda (AirPods va boshqa Bluetooth) aks-sado yo'q, lekin Safari mikrofon chastotasi o'yinnikidan farq qilsa buzuq yoki jim tovush beradi:
     shuning uchun u mikrofon chastotasida ochilgan alohida ovoz tizimida o'qiladi. */
  async mic(on){if(!on){this.micN=(this.micN||0)+1;this.uz();this.live=false;this.ui();return}
    if(!this.on){this.toast(this.tola?'Server to‘la. Mikrofon onlaynga ulanganingizda ishlaydi.':'Avval onlayn aloqa ulanishi kerak');return}if(!navigator.mediaDevices?.getUserMedia){this.toast('Mikrofon faqat https manzilda ishlaydi');return}
    const n=this.micN=(this.micN||0)+1;
    try{const r=await this.ula(n,true);if(!r)return;this.live=true;this.toast(r=='q'?'Mikrofon yoqildi. Yaqiningizdagilar ovozingizni eshitadi.':'Mikrofon yoqildi. Yaqiningizdagilar faqat ovozingizni eshitadi, o‘yin tovushi sizda pasayib turadi.')}
    catch(e){if(n!=this.micN)return;this.uz();this.live=false;this.toast(e.name=='NotAllowedError'?'Mikrofonga ruxsat berilmadi':'Mikrofonni yoqib bo‘lmadi')}this.ui()}
  uz(){clearTimeout(this.dT);this.snd.mikDuk?.(0);this.gapT?.(0);if(this.wk){this.wk.port.postMessage(0);try{this.snd.duk.disconnect(this.wk)}catch{}try{this.vm?.disconnect(this.wk)}catch{}}this.src?.disconnect();this.src=null;if(this.qc){this.qc.close().catch(()=>{});this.qc=null}this.st?.getTracks().forEach(t=>t.stop());this.st=null}
  // ec: brauzerning aks-sado bosishi. Ba'zi quloqchinlarda u yoqiq bo'lsa mikrofon jim qoladi
  async ula(n,ec){const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:ec,noiseSuppression:ec,autoGainControl:true}}),yo=()=>{if(n==this.micN&&this.on)return false;st.getTracks().forEach(t=>t.stop());return true};if(yo())return'';this.uz();this.st=st;
    const a=this.snd.a,t=st.getAudioTracks()[0],R=t.getSettings?.().sampleRate||0;this.micNom=t.label||'';const q=/airpods|buds|headset|headphone|earphone|hands-?free|bluetooth|beats|наушник|гарнитур/i.test(this.micNom)||R>0&&R<=24000;a.resume?.().catch(()=>{});
    const quloq=async()=>{const A=window.AudioContext||window.webkitAudioContext;let c;try{c=R?new A({sampleRate:R}):new A()}catch{c=new A()}this.qc=c;c.resume().catch(()=>{});await c.audioWorklet.addModule('./mikrofon.js');if(yo()){c.close().catch(()=>{});return''}const w=new AudioWorkletNode(c,'mik',{numberOfInputs:2,numberOfOutputs:0});this.src=c.createMediaStreamSource(st);this.src.connect(w,0,0);this.tingla(w,n,1,ec);return'q'};
    if(q)return quloq();
    try{if(!this.wk){await a.audioWorklet.addModule('./mikrofon.js');this.wk=new AudioWorkletNode(a,'mik',{numberOfInputs:2,numberOfOutputs:0})}if(yo())return'';this.src=a.createMediaStreamSource(st)}catch(e){return quloq()}
    this.wk.port.postMessage(1);this.src.connect(this.wk,0,0);this.snd.duk.connect(this.wk,0,1);this.ovozY().connect(this.wk,0,1);this.snd.mikDuk(1);this.tingla(this.wk,n,0,ec);return'k'}
  tingla(w,n,q,ec){let jim=0,ayt=0;w.port.onmessage=e=>{if(n!=this.micN)return;const f=e.data;
      // mikrofondan umuman tovush kelmasa: quloqchinda boshqa rejim sinab ko'riladi, keyin o'yinchiga aytiladi
      if(f.xom!==undefined){jim=f.xom<1e-5?jim+1:0;if(jim==4&&!ayt){ayt=1;if(q&&ec){this.uz();this.ula(n,false).catch(()=>{if(n==this.micN)this.mic(false)})}else this.toast(`${this.micNom?`«${this.micNom.slice(0,40)}» mikrofonidan`:'Mikrofondan'} tovush kelmayapti. Qurilma sozlamasida mikrofonni tekshiring.`)}return}
      if(!this.live||!this.on||this.ws.readyState!=1||this.ws.bufferedAmount>30000)return;const u=new Uint8Array(f.length);for(let i=0;i<f.length;i++)u[i]=enc(f[i]);this.talkT=performance.now();if(!q)this.snd.mikDuk(2);this.gapT?.(1);clearTimeout(this.dT);this.dT=setTimeout(()=>{this.snd.mikDuk(this.live&&!q?1:0);this.gapT?.(0)},700);this.ws.send(u)};
    w.onprocessorerror=()=>{if(n==this.micN){this.wk=q?this.wk:null;this.mic(false);this.toast('Mikrofonda xato bo‘ldi, qayta yoqib ko‘ring')}}}
}
