// Real pulga o'yin puli sotib olish (Click, Payme). Faqat akkaunti borlarga.
// To'lov qo'lda tekshirilsa (qol), Payme'da kartaning oxirgi 4 raqami to'lovdan OLDIN yoziladi (Payme boshqa oynada ochiladi, o'yinchi qaytmasligi mumkin), to'lagach "To'ladim" bosiladi. To'lovni guruhdagi xabar bo'yicha bot yoki o'yin egasi tasdiqlaydi.
// Server akkauntga jami qancha pul to'langanini aytadi (jami), save.xar=[akkaunt raqami, shundan qo'shilgani]. Farqi pulga qo'shiladi:
// pul va belgi bitta saqlashda yozilgani uchun ikki marta qo'shilmaydi ham, yo'qolmaydi ham.
import {AK} from './akkaunt.js';
const NOM={click:'Click',payme:'Payme'},KT='nd_tolov',MUD=36e5;
export function makeTolov({$,save,money,fmt,toast,snd}){
  const D=$('tld'),B=$('tlb'),X=$('tlx');let H=null,band=0,tm=0,ketdi=0,buy=null,kim=0,krt=''; // buy: ochilgan buyurtma raqami, kim: kartaning oxirgi 4 raqamini yozish kerakmi (1), krt: yozilgani
  // Natijasi kutilayotgan to'lov: {b: buyurtma, t: vaqt}
  const kutQ=b=>{try{b?localStorage.setItem(KT,JSON.stringify({b,t:Date.now()})):localStorage.removeItem(KT)}catch{}},kut=()=>{try{return JSON.parse(localStorage.getItem(KT))}catch{return null}};
  const navbat=()=>{clearTimeout(tm);const k=kut();if(k&&Date.now()-k.t<MUD&&AK.nom&&!AK.muz)tm=setTimeout(tekshir,15000)};
  const xato=t=>{X.hidden=!t;X.textContent=t||''};
  const ui=()=>{const b=!!H?.usul?.length;B.hidden=!b;if(!b)return;$('tlbt').textContent='Pul sotib olish: '+fmt(H.pul)+' so‘m';$('tln').textContent=fmt(H.pul)+' so‘m';$('tlr').textContent=fmt(H.narx)+' so‘m';$('tlp').textContent=fmt(save.money)+' so‘m'};
  const tanla=()=>{buy=null;krt='';$('tll').hidden=$('tlf').hidden=true;$('tlh').textContent='To‘lov usulini tanlang.';const e=$('tlu');e.hidden=false;e.innerHTML='';for(const u of H.usul){const b=document.createElement('button');b.type='button';b.textContent=NOM[u]||u;b.onclick=()=>och(u);e.append(b)}};
  function qosh(j){if(!AK.nom||AK.muz||!(j.jami>=0))return;const[id,bor]=Array.isArray(save.xar)?save.xar:[0,0],d=j.jami-(id==j.id?bor:0),k=kut();
    if(d){save.xar=[j.id,j.jami];money(d);if(d>0){kutQ();snd.cash?.();toast(`To‘lov qabul qilindi: +${fmt(d)} so‘m`);if(D.open&&!$('tlf').contains(document.activeElement))D.close()}else toast(`To‘lov bekor qilindi: −${fmt(-d)} so‘m`);ui()}
    else if(k&&j.oxirgi?.[0]==k.b&&j.oxirgi[1]==-1){kutQ();toast('To‘lovingiz topilmadi, o‘yin puli berilmadi')}}
  // Natija kutilayotgan bo'lsa, har 15 soniyada so'raladi (bir soatgacha), keyin esa o'yin har ochilganda
  // Javob kelmasa (o'yin yuklanayotganda sekin telefonda so'rov uzilib qoladi), yana bir necha marta so'raladi: aks holda tugma ham, to'langan pul ham ko'rinmaydi
  let xatoN=0;async function tekshir(){if(ketdi)return;ketdi=1;let ok=0;try{const j=await AK.sora('/tolov/holat');ok=1;xatoN=0;H=j;ui();qosh(j)}catch(e){if(ok)console.error(e)}finally{ketdi=0}if(ok)navbat();else if(xatoN<8){clearTimeout(tm);tm=setTimeout(tekshir,Math.min(60000,4000*2**xatoN++))}}
  async function och(u){if(band)return;band=1;xato();for(const b of $('tlu').children)b.disabled=true;
    try{const j=await AK.sora('/tolov/och',{usul:u}),a=$('tll');buy=j.buyurtma;$('tlu').hidden=true;$('tlf').hidden=!j.qol;kim=u=='payme'&&j.qol?1:0;$('tlkl').hidden=!kim;$('tlo').textContent=kim?'Davom etish':'To‘ladim';a.hidden=!!kim;a.href=j.havola;a.textContent=`${NOM[u]||u} orqali ${fmt(H.narx)} so‘m to‘lash`;
      $('tlh').textContent=kim?'Avval to‘laydigan kartangizning oxirgi 4 raqamini yozing: to‘lovingiz shu raqam bo‘yicha topiladi.':j.qol?`Tugmani bosib, ${fmt(H.narx)} so‘m to‘lang. Pul akkauntingizga o‘zi qo‘shiladi. Qo‘shilmasa, shu yerga qaytib «To‘ladim» ni bosing.`:'To‘lov yangi oynada ochiladi. To‘lagach, shu yerga qayting: pul bir daqiqa ichida qo‘shiladi.';if(!j.qol){kutQ(buy);navbat()}}
    catch(e){xato(e.message)}finally{band=0;for(const b of $('tlu').children)b.disabled=false}}
  const oyna=()=>{if(!AK.nom)return AK.och(()=>{if(AK.nom){tekshir();oyna()}});if(!H?.usul?.length)return;xato();ui();tanla();D.showModal()};
  $('tlf').addEventListener('submit',async e=>{e.preventDefault();const v=$('tli').value.trim();if(band||!buy)return;if(kim&&!/^\d{4}$/.test(v))return xato('Kartangizning oxirgi 4 raqamini yozing.');band=1;$('tlo').disabled=true;xato();
    try{if(kim){await AK.sora('/tolov/karta',{buyurtma:buy,karta:v});kim=0;krt=v;$('tlkl').hidden=true;$('tll').hidden=false;$('tlo').textContent='To‘ladim';
        $('tlh').textContent=`Tugmani bosing, summaga ${fmt(H.narx)} yozing va oxiri ${v} bo‘lgan karta bilan to‘lang. Pul akkauntingizga o‘zi qo‘shiladi. Qo‘shilmasa, shu yerga qaytib «To‘ladim» ni bosing.`}
      else{await AK.sora('/tolov/toladim',{buyurtma:buy,izoh:krt});kutQ(buy);D.close();toast('Xabar yuborildi. To‘lov tekshirilgach, pul qo‘shiladi');tekshir()}}catch(x){xato(x.message)}finally{band=0;$('tlo').disabled=false}});
  $('tll').addEventListener('click',()=>{if(buy){kutQ(buy);navbat()}});$('tli').addEventListener('keydown',e=>e.stopPropagation());B.onclick=oyna;$('tly').onclick=()=>D.close();D.addEventListener('click',e=>{if(e.target==D)D.close()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&kut())tekshir()});
  if(!AK.yoq)tekshir()}
