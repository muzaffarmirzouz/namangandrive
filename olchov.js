/* O'yin telefonlarda qanchalik silliq yurayotganini nomsiz o'lchash: qaysi telefon turida sekin yoki to'xtab qolishini bilish uchun.
   Ism, raqam, akkaunt yoki joy yuborilmaydi: faqat videokarta nomi (iPhone'da ekran o'lchami, chunki u yerda nomi yashirin), xotira, sifat va kadrlar hisobi.
   Haydashning 2- va 12-daqiqasida bittadan qisqa yozuv: /qayta/silliq/... Javobi kerak emas, ilgari /qayta/ qanday yozilsa, shunday yoziladi. */
const VAQT=[120,720];
export function makeOlchov({manzil,tur,kim,hol}){let B=new Uint32Array(128),jami=0,n=0,kat=0,t3=0,t1=0,shd=0,rsm=0,mx=0,k=0,o=null,sakra=1,kor=performance.now();
  document.addEventListener('visibilitychange',()=>{sakra=2;if(!document.hidden)kor=performance.now()});
  const toza=()=>{B.fill(0);n=kat=t3=t1=shd=rsm=mx=0};
  const foiz=f=>{let s=0;for(let i=0;i<128;i++){s+=B[i];if(s>=n*f)return i*4+2}return 510};
  const yubor=()=>{const h=hol();const son=x=>Math.round(x)||0;fetch([manzil,'qayta/silliq',tur,son(jami/60)+'daq',son(1000/foiz(.5))+'fps',foiz(.95)+'ms95',t3+'t250',t1+'t1000',son(mx)+'max',shd+'shader',rsm+'rasm','q'+h.q,'pr'+son(h.pr*100),h.odam+'odam',encodeURIComponent(String(kim()).replace(/[^\w .()+-]/g,' ').replace(/\s+/g,' ').trim().slice(0,70)||'-'),(navigator.deviceMemory||0)+'gb',(navigator.hardwareConcurrency||0)+'yadro'].join('/'),{cache:'no-store',keepalive:true}).catch(()=>{})};
  return{
    // fondan (boshqa ilova, qulflangan ekran) qaytganiga necha soniya bo'lgani
    fon:()=>Math.min(9999,(performance.now()-kor)/1e3|0),
    // har kadrda: s - oldingi kadrdan beri soniya, oyin - haydash ketyaptimi, d - dasturlar soni, r - rasmlar soni
    kadr(s,oyin,d,r){if(k>=VAQT.length)return;if(!oyin){sakra=1;return}const o0=o;o=[d,r];if(sakra>0){sakra--;return}const ms=s*1e3;if(!(ms>0&&ms<2e4))return;jami+=s;n++;B[Math.min(127,ms>>2)]++;if(ms>mx)mx=ms;
      if(ms>250){t3++;if(ms>1e3)t1++;if(o0&&d>o0[0])shd++;else if(o0&&r>o0[1])rsm++}
      if(jami>=VAQT[k]){k++;try{if(n>60)yubor()}catch{}toza()}}}}
