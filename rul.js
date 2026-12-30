// Rul va pedal (MOZA va boshqa o'yin rullari). Brauzerning Gamepad API'si orqali o'qiladi.
// MOZA bazalari (USB belgisi 346e) o'zi taniladi, boshqa rullar "Sozlash" oynasida bir marta o'rgatiladi.
// O'qlar va tugmalar raqami: docs.librecorsa.org/porting/wheel-hardware va R3 + ES rul egasining sozlamasi.
const VER=4; // «Rul va pedal» oynasida ko'rinadi: o'yinchi qaysi nusxada ekanini bilish uchun
const clamp=(v,a,b)=>v<a?a:v>b?b:v,KALIT='nd_rul';
const BAZA=['0000','0002','0004','0005','0006'],PEDAL=['0001','0003'];
// MOZA ruli tugmalarining yozuvi. Brauzer faqat birinchi 32 tugmani ko'radi (START, S2, BOX, PL ko'rinmaydi)
const YOZUV={0:'A',1:'B',2:'X',3:'Y',4:'Xoch tepaga',5:'Xoch o‘ngga',6:'Xoch pastga',7:'Xoch chapga',12:'Chap kurakcha',13:'O‘ng kurakcha',19:'WIP',20:'FL',21:'CAM',24:'HOME'};
// [nomi, yozuvi, klaviaturadagi tugmasi, MOZA'da boshlang'ich tugma]
export const ISH=[['orqa','Orqaga, yana bossa oldinga (R, D)',null,1],['old','Faqat oldinga (D)',null,13],['ish','Tushish, o‘tirish','KeyE',0],['qol','Qo‘l tormozi','Space',12],['sig','Signal','KeyH',2],['mik','Mikrofonni yoqish, o‘chirish','KeyV',20],['gap','Gaplashish','KeyY',3],['chap','Chapga burilish chirog‘i','KeyZ',7],['ong','O‘ngga burilish chirog‘i','KeyB',5],['far','Faralar','KeyL',4],['ava','Avariya chirog‘i','KeyX',6],['kam','Kamera','KeyC',21],['rad','Radio','KeyN',24],['pau','Pauza','KeyP'],['yol','Yo‘lga qaytish','KeyR',19],['tak','Taksi chaqirish','KeyT']];
// piyodada xoch bilan yuriladi, qo'l tormozi tugmasi sakratadi
const YUR={far:'ArrowUp',ava:'ArrowDown',chap:'ArrowLeft',ong:'ArrowRight'};
const belgi=id=>{let m=/Vendor:\s*([0-9a-f]{4}).*Product:\s*([0-9a-f]{4})/i.exec(id)||/^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(id);return m?(m[1].padStart(4,'0')+':'+m[2].padStart(4,'0')).toLowerCase():id};
const moza=k=>k.startsWith('346e:')?k.slice(5):null;
// i<100: o'q, 100 dan boshlab: tugmaning bosilish darajasi
const qiymat=(p,i)=>i<100?p.axes[i]:p.buttons[i-100]?.value;
export function makeRul({$,toast,oyinda,piyoda,tezlik,touch}){
  let S={};try{S=JSON.parse(localStorage.getItem(KALIT))||{}}catch{}S.t=S.t||{};
  const saqla=()=>{try{localStorage.setItem(KALIT,JSON.stringify(S))}catch{}};
  const jonli={},past={},bos={},bosK={};let kut=false,uzT=-1e3;let pads=[],aytildi='',ok=false,sz=null,tut=null;
  const RL={on:false,st:false,l:0,g:0,b:0,orqa:false,orqaBor:false,get S(){return S}};
  const ol=()=>{let L=[];try{L=[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.axes.length)}catch{}return L.map(p=>({p,k:belgi(p.id)}))};
  // kanal: st - rul, g - gaz, b - tormoz. Avval o'yinchi o'rgatgani, bo'lmasa MOZA'ning o'zinikilar
  const kanal=n=>{const s=S[n],q=s&&pads.find(a=>a.k==s.k);if(q)return{...s,q};const B=pads.find(a=>BAZA.includes(moza(a.k))),D=pads.find(a=>PEDAL.includes(moza(a.k)));if(n=='st')return B&&{q:B,i:0,s:1};if(D)return{q:D,i:n=='g'?3:4,r:-1,p:1};return B&&{q:B,i:n=='g'?2:5,r:-1,p:1}};
  // pedal birinchi marta qimirlamaguncha brauzer uni 0 deb ko'rsatishi mumkin: bu yarim bosilgan gaz emas
  const pedal=n=>{const c=kanal(n);if(!c)return 0;const v=qiymat(c.q.p,c.i),j=n+c.q.k+c.i;if(!Number.isFinite(v))return 0;if(v!==0||c.r===0)jonli[j]=1;if(!jonli[j])return 0;
    // qo'yib yuborilgan pedal to'liq nolga qaytmasa ham, eng past ko'rilgan joyi nol hisoblanadi (aks holda tormoz doim ozgina bosilgandek turadi)
    const x=clamp((v-c.r)/(c.p-c.r),0,1),m=past[j]=Math.min(past[j]??.5,x);return clamp(((x-m)/(1-m)-.03)/.94,0,1)};
  const tugma=n=>{if(S.t[n]!==undefined){const t=S.t[n];return t&&pads.some(a=>a.k==t.k)?t:null}const d=ISH.find(i=>i[0]==n)[3],B=pads.find(a=>BAZA.includes(moza(a.k)));return B&&d!==undefined?{k:B.k,i:d}:null};
  // bitta rul brauzerda ikkita qurilma bo'lib ko'rinishi mumkin: tugma ularning istalganida bosilgan bo'lsa bo'ldi
  const bosilgan=t=>!!t&&pads.some(a=>a.k==t.k&&a.p.buttons[t.i]?.pressed);
  const yubor=(n,code,v)=>{if(v){bosK[n]=code;dispatchEvent(new KeyboardEvent('keydown',{code}))}else if(bosK[n]){dispatchEvent(new KeyboardEvent('keyup',{code:bosK[n]}));bosK[n]=null}};
  const oqi=()=>{pads=touch?[]:ol();const st=kanal('st');ok=!!(st||kanal('g'));RL.on=ok&&!S.off&&document.hasFocus();RL.st=!!st;
    if(!RL.on){RL.l=RL.g=RL.b=0;if(S.off)RL.orqa=kut=false}else{const v=st?qiymat(st.q.p,st.i)*st.s||0:0;RL.l=clamp((Math.abs(v)<.006?0:v)*(S.sez||1),-1,1);RL.g=pedal('g')**.75;RL.b=pedal('b');if(RL.b<.3&&RL.g>RL.b)RL.b=0}
    RL.orqaBor=RL.on&&!!tugma('orqa')};
  RL.tick=()=>{oqi();const oyna=!!document.querySelector('dialog[open]');
    const k=pads.map(a=>a.k).join();if(k!=aytildi&&(!k||oyinda())){aytildi=k;if(ok&&!S.off)toast(RL.orqaBor?`Rul ulandi. Orqaga yurish: to‘xtab, ruldagi «${nomi(tugma('orqa'))}» tugmasini bosing. Yana bossangiz, oldinga.`:'Rul ulandi.');else if(!ok&&pads.some(a=>a.p.mapping!='standard'))toast('Rul topildi. Pauzadagi «Rul va pedal» oynasida bir marta sozlang.')}
    if(piyoda())RL.orqa=kut=false;
    // orqaga o'tish yurib ketayotganda so'ralsa, mashina to'xtagan zahoti o'tadi
    if(kut&&Math.abs(tezlik())<1.5){kut=false;RL.orqa=true;toast('Orqaga (R). Gazni bossangiz, mashina orqaga yuradi.')}
    for(const[n,,code]of ISH){const v=RL.on&&!oyna&&bosilgan(tugma(n));if(v==!!bos[n])continue;bos[n]=v;
      if(code){yubor(n,piyoda()&&YUR[n]||code,v);continue}
      if(!v||!oyinda()||piyoda()||performance.now()-uzT<250)continue;uzT=performance.now();if(n=='old'||RL.orqa||kut){if(RL.orqa||kut)toast('Oldinga (D). Gazni bossangiz, mashina oldinga yuradi.');RL.orqa=kut=false}else{kut=true;if(Math.abs(tezlik())>=1.5)toast('Mashina to‘xtagach, orqaga (R) o‘tadi.')}}};
  /* ---------- Sozlash oynasi ---------- */
  const QAD=[['st','Rulni chapga bir chorak burab, shunday ushlab turing.'],['g','Rulni qo‘yib yuboring. Gaz pedalini oxirigacha bosib turing.'],['b','Tormoz pedalini oxirigacha bosib turing.']];
  const hol=s=>{if($('rlh').textContent!=s)$('rlh').textContent=s};
  const nomi=t=>t?moza(t.k)&&YOZUV[t.i]||'Tugma '+(t.i+1):'yo‘q';
  const royxat=()=>{const d=$('rlt');d.textContent='';for(const[n,m]of ISH){const b=document.createElement('button'),s=document.createElement('span'),i=document.createElement('b');b.type='button';s.textContent=m;i.textContent=tut==n?'Ruldagi tugmani bosing':nomi(tugma(n));b.setAttribute('aria-pressed',tut==n);b.append(s,i);b.dataset.n=n;b.onclick=()=>{tut=tut==n?null:n;eski=hozir();royxat()};d.append(b)}};
  let eski=new Set;const hozir=()=>new Set(pads.flatMap(a=>a.p.buttons.map((b,i)=>b.pressed?a.k+'|'+i:0)).filter(Boolean));
  const boshla=q=>{sz={q,L:{},p:null,t:0,j:null}};
  // o'rgatish: eng ko'p qimirlagan o'q tanlanadi, pedal bosilgan va qo'yib yuborilgan joyi yozib olinadi
  function qadam(t){const[n]=QAD[sz.q];
    if(!sz.p){let e=null;for(const a of pads)for(let i=0;i<100+a.p.buttons.length;i==a.p.axes.length-1?i=100:i++){if(i>=100&&n=='st')break;if(n!='st'&&sz.st?.k==a.k&&sz.st.i==i)continue;const v=qiymat(a.p,i),j=a.k+'|'+i;if(!Number.isFinite(v))continue;const o=sz.L[j];if(!o){if(v!==0||i>=100||n=='st')sz.L[j]={v0:v,k:a.k,i};continue}o.v=v;o.d=Math.abs(v-o.v0);if(!e||o.d>e.d)e=o}
      hol(QAD[sz.q][1]);if(!e||!(e.d>(n=='st'?.2:.3))){sz.t=t;return}if(sz.j!=e||Math.abs(e.v-sz.o)>.02){sz.j=e;sz.o=e.v;sz.t=t}
      if(t-sz.t<700)return;if(n=='st'){sz.st={k:e.k,i:e.i,s:e.v<e.v0?1:-1};keyin({k:e.k,i:e.i,s:sz.st.s},n);return}sz.p={k:e.k,i:e.i,p:e.v,v0:e.v0};sz.t=t;sz.o=e.v;return}
    hol('Endi pedalni qo‘yib yuboring.');const a=pads.find(a=>a.k==sz.p.k);if(!a)return;const v=qiymat(a.p,sz.p.i);if(Math.abs(v-sz.o)>.02){sz.o=v;sz.t=t}if(Math.abs(v-sz.p.p)<.25||t-sz.t<450)return;keyin({k:sz.p.k,i:sz.p.i,r:v,p:sz.p.p},n)}
  function keyin(c,n){(sz.N=sz.N||{})[n]=c;const N=sz.N,st=sz.st;if(sz.q<QAD.length-1){boshla(sz.q+1);sz.N=N;sz.st=st;return}Object.assign(S,N);S.off=0;saqla();sz=null;ui();tayyorT=performance.now()+3500}
  let tayyorT=0;
  const ui=()=>{$('rls').textContent=sz?'Bekor qilish':'Sozlash';$('rlo').textContent=S.off?'Rulni yoqish':'Rulni o‘chirish';$('rlo').hidden=!ok;$('rlz').value=(S.sez||1)*10;royxat()};
  let kk='';function chiz(t){if(!$('ruld').open)return;requestAnimationFrame(chiz);oqi();const k=pads.map(a=>a.k).join()+ok;if(k!=kk){kk=k;ui()}
    if(sz)qadam(t);if(!sz){const nom=pads.map(a=>a.p.id.replace(/\s*\((?:STANDARD|Vendor|XINPUT).*$/i,'').replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i,'')).join(', ');hol(!pads.length?'Rul ko‘rinmayapti. Uni kompyuterga ulang va ruldagi istalgan tugmani bosing.':t<tayyorT?'Tayyor. Rul va pedallar sozlandi.':S.off?'Rul o‘chirib qo‘yilgan.':ok?'Ulangan: '+nom:'Topildi: '+nom+'. Endi «Sozlash»ni bosing.')}
    if(tut){const h=hozir();for(const x of h)if(!eski.has(x)){const c=x.lastIndexOf('|'),T={k:x.slice(0,c),i:+x.slice(c+1)};for(const[n]of ISH){const o=tugma(n);if(n!=tut&&o&&o.k==T.k&&o.i==T.i)S.t[n]=null}S.t[tut]=T;tut=null;saqla();royxat();break}eski=h}
    {const h=[...hozir()].map(x=>{const c=x.lastIndexOf('|');return nomi({k:x.slice(0,c),i:+x.slice(c+1)})+' ('+(+x.slice(c+1)+1)+')'}),s=`Uzatma: ${RL.orqa?'orqaga (R)':'oldinga (D)'}. Tezlik: ${Math.round(Math.abs(tezlik())*3.6)} km/soat. Bosilgan tugma: ${h.join(', ')||'yo‘q'}. Nusxa: ${VER}`;if($('rlv').textContent!=s)$('rlv').textContent=s}
    for(const b of $('rlt').children)b.classList.toggle('bos',bosilgan(tugma(b.dataset.n)));
    $('rlb1').style.transform=`translateX(${RL.l*50}%)`;$('rlb2').style.transform=`scaleX(${RL.g})`;$('rlb3').style.transform=`scaleX(${RL.b})`}
  RL.och=()=>{sz=tut=null;kk='';if(!$('ruld').open)$('ruld').showModal();requestAnimationFrame(chiz)};
  $('rls').onclick=()=>{if(sz)sz=null;else boshla(0);ui()};$('rlo').onclick=()=>{S.off=S.off?0:1;saqla();ui()};
  $('rlz').oninput=()=>{S.sez=+$('rlz').value/10;saqla()};$('rlq').onclick=()=>{S={t:{}};sz=tut=null;tayyorT=0;try{localStorage.removeItem(KALIT)}catch{}ui()};
  $('ruld').addEventListener('close',()=>{sz=tut=null});
  return RL}
