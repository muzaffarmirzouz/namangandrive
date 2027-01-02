// Bitta tarmoqdagi (kabel yoki Wi-Fi) kompyuterlar internetsiz birga o'ynashi: oynasi va ulanishi. Faqat kompyuter dasturida (dastur.js yuklaydi).
// Bitta kompyuter o'yinni ochadi, qolganlari uni o'zi topadi. Joylashuv va ovoz to'g'ridan-to'g'ri shu kompyuterga boradi, internet kerak emas.
// Bu yerda pul, sovg'a va admin xabarlari yo'q (net.js ham, dastur ham o'tkazmaydi), akkaunt ma'lumoti boshqa kompyuterga ketmaydi.
const KS='nd_tarmoq';
// net.js uchun WebSocket o'rnidagi ulanish
function soket(T,manzil){const s={readyState:0,bufferedAmount:0,binaryType:'arraybuffer',send(x){if(s.readyState==1)k.yubor(typeof x=='string'?x:new Uint8Array(x.buffer||x,x.byteOffset||0,x.byteLength))},close(){if(s.readyState<2){s.readyState=2;k.yop()}}};
  const k=T.ulan(manzil,(t,x)=>{if(t=='ochildi'){s.readyState=1;s.onopen?.()}else if(t=='xabar')s.onmessage?.({data:typeof x=='string'?x:x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength)});else{s.readyState=3;setTimeout(()=>s.onclose?.({code:4100+(x|0)}))}});return s}
export function makeMahalliy({$,T,net,toast,nick,oynayapti}){
  const d=document.createElement('dialog');d.id='mhd';d.className='oyn';d.setAttribute('aria-labelledby','mht');
  d.innerHTML=`<h2 id="mht">Bitta tarmoqda o‘ynash</h2><p id="mhh"></p><div id="mhl" class="mhl" role="status"></div><button type="button" id="mho" class="yop sar"></button><form id="mhf" novalidate><div class="akt"><label class="mt">Topilmasa, manzilini yozing<input id="mhm" maxlength="21" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="Masalan: 192.168.1.5"></label><button id="mhq">Ulanish</button></div></form><p id="mhx" role="alert" hidden></p><button type="button" id="mhy" class="yop ikk">Yopish</button>`;
  document.body.append(d);{const s=document.createElement('style');s.textContent='.mhl{display:grid;gap:8px;margin-top:12px}.mhl>div{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 8px 0 14px;border-radius:12px;background:rgba(255,255,255,.08)}.mhl span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mhl small{display:block;opacity:.72}.mhl button{min-height:40px;padding:0 16px;border-radius:10px;background:#fdc906;color:#17141f;font-weight:700}.mhl p{margin:0}#mhq{min-height:48px;padding:0 16px;border-radius:12px;background:rgba(255,255,255,.16);font-weight:700}#mhb.bor{border-color:#fdc906}';document.head.append(s)}
  let H={ochiq:null,tarmoq:true},L=[],M=null,tk=0,urin=0,ish=0,aytildi='';
  const eslab=()=>{try{M?sessionStorage.setItem(KS,JSON.stringify({h:M.h,nom:M.nom,manzil:M.manzil})):sessionStorage.removeItem(KS)}catch{}};
  // qo'shilish: m.manzil 'ozim' bo'lsa, shu kompyuter ochgan o'yin
  const kir=m=>{M=m;L=[];urin=0;eslab();net.muted.clear();
    net.mahal(m&&{nom:m.nom,soket:()=>soket(T,M?.manzil||''),uzildi:(kod,edi)=>{const s=kod-4100;if(!M)return;
      if(s==1){toast(M.manzil=='ozim'?'Tarmoqdagi o‘yin yopildi.':`${M.nom} o‘yinni yopdi. Siz yakka davom etyapsiz, pulingiz joyida.`);return chiq()}
      if(s==2){toast(`${M.nom} ochgan o‘yinda joy qolmagan.`);return chiq()}
      if(edi&&!urin)toast('Tarmoq aloqasi uzildi, qayta ulanmoqda');
      // aloqa uzilgan: manzili o'zgargan bo'lishi mumkin, shuning uchun qaytadan qidiriladi. 30 soniyada topilmasa, yakka davom etiladi
      urin++;if(s==3&&urin>1||urin>8){toast(`${M.nom} topilmayapti. Kompyuterlar bitta tarmoqdaligini tekshiring.`);return chiq()}
      if(M.h)T.qidir().then(l=>{const x=l.find(x=>x.h==M?.h);if(x)M.manzil=`${x.ip}:${x.p}`}).catch(()=>{})}});chiz()};
  const chiq=()=>{M=null;L=[];eslab();net.mahal(null);chiz()};
  const xato=t=>{$('mhx').hidden=!t;$('mhx').textContent=t||''};
  const qator=(nom,izoh,tug,f)=>{const q=document.createElement('div'),s=document.createElement('span'),k=document.createElement('small');s.textContent=nom;k.textContent=izoh;s.append(k);q.append(s);if(tug){const b=document.createElement('button');b.type='button';b.textContent=tug;b.onclick=f;q.append(b)}return q};
  const chiz=()=>{const o=H.ochiq,l=$('mhl');$('mhh').textContent=o?'O‘yin ochiq. Boshqa kompyuterlarda ham shu oynani ochib, «Qo‘shilish»ni bossin. Windows ruxsat so‘rasa, «Разрешить доступ»ni bosing.':M?'Shu kompyuterdagi o‘yin tarmoqqa ulangan. Internet kerak emas.':'Bitta kompyuter o‘yinni ochadi, qolganlari ro‘yxatdan qo‘shiladi. Hammasi bitta Wi-Fi yoki kabelda bo‘lsin, internet shart emas.';
    l.replaceChildren();if(o)l.append(qator(`Siz ochgan o‘yin: ${o.k||'hali hech'} kishi`.replace('hech kishi','hech kim'),o.ip.length?'Manzil: '+o.ip.join(' yoki '):'Kompyuter hech qanday tarmoqqa ulanmagan'));else if(M)l.append(qator(M.nom,net.on?`Ulangan, ${Math.max(1,net.jon)} kishi`:oynayapti()?'Ulanmoqda…':'«Boshlash»ni bossangiz, ulanadi','Chiqish',()=>{chiq();toast('Tarmoqdagi o‘yindan chiqdingiz.')}));
    else if(L.length)for(const x of L)l.append(qator(`${x.n} ochgan o‘yin`,x.mos?x.k?`${x.k} kishi o‘ynayapti`:'Hali hech kim boshlamagan':'Dasturi boshqa nusxada: ikkalangiz ham yangilang',x.mos?'Qo‘shilish':'',()=>{kir({h:x.h,nom:x.n,manzil:`${x.ip}:${x.p}`});d.close();toast(oynayapti()?`${x.n} ochgan o‘yinga ulanmoqda`:`${x.n} ochgan o‘yin tanlandi. Endi «Boshlash»ni bosing.`)}));
    else{const p=document.createElement('p');p.className='note';p.textContent=H.tarmoq?'Qidirilmoqda… Hozircha hech kim o‘yin ochmagan.':'Kompyuter tarmoqqa ulanmagan. Wi-Fi yoki kabelni ulang.';l.append(p)}
    $('mho').hidden=!o&&!!M;$('mho').textContent=o?'O‘yinni yopish':'Shu kompyuterda o‘yin ochish';$('mho').classList.toggle('sar',!o&&!L.length);$('mho').classList.toggle('ikk',!!o||L.length>0);$('mhf').hidden=!!(o||M);
    const b=$('mhb');if(b){b.classList.toggle('bor',!!(o||M||L.length));b.lastChild.textContent=o?`Tarmoq: ${o.k} kishi`:M?'Tarmoq: '+M.nom:L.length?`Tarmoq: ${L.length} ta o‘yin`:'Tarmoq'}};
  const yangila=async()=>{if(ish)return;ish=1;try{H=await T.hol();L=H.ochiq||M?[]:await T.qidir()}catch{L=[]}finally{ish=0}chiz();
    const k=L.map(x=>x.h).join();if(k&&k!=aytildi&&!d.open)toast(`${L[0].n} shu tarmoqda o‘yin ochdi. «Tarmoq» tugmasidan qo‘shiling.`);if(k)aytildi=k};
  $('mho').onclick=async()=>{const b=$('mho');b.disabled=true;xato();try{if(H.ochiq){H=await T.yop();if(M?.manzil=='ozim')chiq()}else{H=await T.och(nick());if(H.ochiq){kir({nom:H.ochiq.nom,manzil:'ozim'});toast(oynayapti()?'O‘yin ochildi. Endi boshqalar qo‘shilishi mumkin.':'O‘yin ochildi. Endi «Boshlash»ni bosing.')}else xato('O‘yinni ochib bo‘lmadi. Kompyuterni qayta yoqib, yana urinib ko‘ring.')}}catch{xato('O‘yinni ochib bo‘lmadi.')}finally{b.disabled=false}chiz()};
  $('mhf').addEventListener('submit',e=>{e.preventDefault();const v=$('mhm').value.trim();if(!/^\d{1,3}(\.\d{1,3}){3}(:\d{2,5})?$/.test(v))return xato('Manzil to‘rtta sondan iborat: masalan, 192.168.1.5. U o‘yinni ochgan kompyuterda ko‘rinadi.');xato();kir({nom:v,manzil:v});d.close();toast(oynayapti()?'Ulanmoqda…':'Manzil tanlandi. Endi «Boshlash»ni bosing.')});
  $('mhy').onclick=()=>d.close();
  const och=()=>{xato();chiz();d.showModal();yangila();clearInterval(tk);tk=setInterval(()=>d.open?yangila():clearInterval(tk),2000)};
  // tugmalar: menyuda va pauzada. Menyuda har 8 soniyada jim qidiriladi
  {const b=document.createElement('button');b.type='button';b.id='mhb';b.innerHTML='<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="6" rx="1"/><rect x="13" y="14" width="8" height="6" rx="1"/><path d="M7 10v4a3 3 0 0 0 3 3h3"/></svg><span>Tarmoq</span>';b.onclick=och;$('sb').after(b);const p=document.createElement('button');p.type='button';p.id='mhb2';p.textContent='Tarmoqda birga o‘ynash';p.onclick=och;$('res').after(p)}
  setInterval(()=>{if(!d.open&&!oynayapti()&&!document.hidden)yangila()},8000);
  // sahifa qayta ochilganda (sifat almashsa) tarmoqdagi o'yin saqlanib qoladi
  (async()=>{try{H=await T.hol();const m=JSON.parse(sessionStorage.getItem(KS));if(H.ochiq)kir({nom:H.ochiq.nom,manzil:'ozim'});else if(m?.manzil&&m.manzil!='ozim')kir(m)}catch{}yangila()})();
  return{och,get M(){return M}}}
