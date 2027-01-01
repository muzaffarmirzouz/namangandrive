// Do'st taklif qilish: o'yinchining promokodi (akkaunt nomi), havolasi va taklif qilganlari. Mukofotni server hisoblaydi va sovg'a bo'lib beradi (sovga.js).
// Havola: namangandrive.uz/?promo=nom. Do'sti shu havoladan kirsa, akkaunt ochish oynasida promokod o'zi yozilib turadi (akkaunt.js).
import {AK} from './akkaunt.js';
export function makeTaklif({$,fmt,toast,touch}){
  const B=$('tkb'),D=$('tkd');if(!B||!D||AK.yoq)return;
  let H=null,xatoN=0,tm=0,ketdi=0,band=0;const SAYT='https://namangandrive.uz/';
  const havola=(h=SAYT)=>h+(h.includes('?')?'&':'?')+'promo='+encodeURIComponent(AK.nom.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''));
  // «Do'stlar» oynasidagi havola ham promokod bilan ketadi
  AK.taklif=h=>AK.nom&&H?.ochiq?havola(h):h;
  const matn=()=>`Namangan Drive o‘yinida birga haydaymiz! Akkaunt ochayotganda promokodga shuni yozing: ${AK.nom}`;
  const ui=()=>{const b=!!(AK.nom&&H?.ochiq);B.hidden=!b;if(!b)return;$('akbt').textContent=AK.nom;$('akb').setAttribute('aria-label','Akkaunt: '+AK.nom);
    $('tkh').textContent=`Do‘stingiz akkaunt ochayotganda promokodga nikingizni yozsin. U ${H.daqiqa} daqiqa onlayn o‘ynab, mashinada ${H.km} km yursa, sizga ${fmt(H.pul)} so‘m tushadi. Nechta do‘st olib kelsangiz, shuncha marta.`;
    $('tkn').textContent=AK.nom;$('tkt').href=`https://t.me/share/url?url=${encodeURIComponent(havola())}&text=${encodeURIComponent(matn())}`;
    $('tks').textContent=H.n?`Taklif qilganlaringiz: ${H.n} ta. Olgan mukofotingiz: ${fmt(H.b*H.pul)} so‘m.`:'Hali hech kimni taklif qilmagansiz.';
    $('tkl').replaceChildren(...(H.l||[]).map(([n,h,d,m])=>{const e=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');b.textContent=n;s.textContent=h?`+${fmt(H.pul)} so‘m`:`${d}/${H.daqiqa} daqiqa, ${(Math.floor(m/100)/10).toString().replace('.',',')}/${H.km} km`;if(h)e.className='bor';e.append(b,s);return e}));
    $('tkf').hidden=!H.yoz;$('tkm').hidden=!H.men;$('tkm').textContent=H.men?`Sizni ${H.men} taklif qilgan.`:''};
  const xato=t=>{const x=$('tkx');x.hidden=!t;x.textContent=t||''};
  // Server bu imkoniyatni bilmasa (404), tugma ko'rinmaydi. Internet uzilsa, yana bir necha marta so'raladi
  async function ol(){clearTimeout(tm);if(ketdi||!AK.nom||AK.muz)return;ketdi=1;const n=AK.nom;try{const j=await AK.sora('/taklif');xatoN=0;if(AK.nom==n){H=j;ui()}}catch(e){if(!e.kod&&xatoN<6)tm=setTimeout(ol,Math.min(60000,5000*2**xatoN++))}finally{ketdi=0}}
  AK.taklifYangi=ol;{const u=AK.ui;AK.ui=()=>{u();if(!AK.nom)H=null;ui();if(AK.nom&&!H)ol()}}
  B.onclick=()=>{xato();$('tki').value='';ui();D.showModal();ol()};$('tky').onclick=()=>D.close();
  $('tkc').onclick=async()=>{const c=$('tkc'),h=havola();try{if(touch&&navigator.share)await navigator.share({title:'Namangan Drive',text:matn(),url:h});else{await navigator.clipboard.writeText(h);c.textContent='Havola nusxalandi';setTimeout(()=>c.textContent='Havolani yuborish',2200)}}catch(e){if(e.name!='AbortError')xato('Shu havolani yuboring: '+h)}};
  $('tki').addEventListener('keydown',e=>e.stopPropagation());
  $('tkf').addEventListener('submit',async e=>{e.preventDefault();const v=$('tki').value.trim();if(band)return;if(!v)return xato('Do‘stingizning nikini yozing.');band=1;$('tkg').disabled=true;xato();
    try{const j=await AK.sora('/promo',{promo:v});toast(`Promokod qabul qilindi: sizni ${j.nom} taklif qildi`);await ol()}catch(x){xato(x.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':x.message)}finally{band=0;$('tkg').disabled=false}});
  ui();if(AK.nom)tm=setTimeout(ol,2500)}
