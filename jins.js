// Personaj tanlash: erkak (1) yoki ayol (2). Bitta oynacha (#jnb) ikki joyda ishlatiladi: «Ism va mashina raqami» va «Akkaunt» oynalarida.
// Akkauntli o'yinchida tanlov va qolgan almashtirishlar soni serverda turadi (boshqa qurilmada ham o'sha). Akkauntsiz o'yinda shu qurilmada saqlanadi:
// yangi o'yinchi bir marta tanlaydi, shu yangilikdan oldin ham o'ynab yurganlarga BESH marta almashtirish beriladi.
const K='nd_jins',BESH=5,NOM={1:'erkak',2:'ayol'},ol=()=>{try{const m=JSON.parse(localStorage.getItem(K));return m&&(m.j===1||m.j===2)?{j:m.j,q:m.q>0?Math.min(BESH,m.q|0):0,s:m.s?1:0}:null}catch{return null}};
export function makeJins({$,AK,save,ozgardi}){
  let M=ol(),sel=0,sor=0,band=0,xb='',joy='',bor=0;const B=$('jnb'),T=[...B.querySelectorAll('[data-j]')],yoz=m=>{M=m;try{localStorage.setItem(K,JSON.stringify(m))}catch{}};
  if(!M&&!AK.nom&&save.nick)yoz({j:1,q:BESH,s:0});
  const joriy=()=>AK.nom?AK.jins||1:M?.j||1;
  // tanlov: hali hech narsa tanlanmagan (yoki yangi akkaunt), almash: almashtirish qolgan, qulf: qolmagan
  const holat=()=>joy=='yangi'?'tanlov':AK.nom?AK.jins?AK.jinsq>0?'almash':'qulf':'':!M?'tanlov':M.q>0?'almash':'qulf',qoldi=()=>AK.nom?AK.jinsq:M?.q||0;
  const chiz=()=>{const h=holat(),q=qoldi(),j=h=='tanlov'?sel:joriy();B.hidden=!h;B.dataset.h=h;if(!h)return;for(const t of T){const k=+t.dataset.j;t.setAttribute('aria-pressed',k==j);t.disabled=h=='qulf'||!!band;t.classList.toggle('sor',k==sor)}
    $('jni').textContent=xb?xb:h=='tanlov'?'Bir marta tanlanadi, keyin o‘zgartirib bo‘lmaydi.':h=='almash'?`Yana ${q} marta almashtirish mumkin.`:'Personaj tanlangan, uni o‘zgartirib bo‘lmaydi.';
    $('jnq').hidden=!sor;if(sor){$('jnqt').textContent=`${sor==2?'Ayol':'Erkak'} personajga o‘tasizmi? `+(q>1?`Shundan keyin yana ${q-1} marta almashtirish qoladi.`:'Bu oxirgi imkoniyat, keyin o‘zgartirib bo‘lmaydi.');$('jnq1').disabled=$('jnq2').disabled=!!band;$('jnq1').textContent=band?'Kuting…':'Almashtirish'}};
  for(const t of T)t.onclick=()=>{const k=+t.dataset.j,h=holat();xb='';if(h=='tanlov'){sel=k;xato?.()}else if(h=='almash')sor=k==joriy()?0:k;chiz();if(sor)$('jnq').scrollIntoView({block:'nearest'})};
  $('jnq2').onclick=()=>{sor=0;chiz()};B.addEventListener('keydown',e=>e.stopPropagation());
  $('jnq1').onclick=async()=>{if(band||!sor)return;const g=sor;band=1;chiz();try{if(AK.nom)await AK.jinsAlmash(g);else yoz({j:g,q:M.q-1,s:1});const q=qoldi();xb=`Endi ${NOM[g]} personajdasiz. `+(q?`Yana ${q} marta almashtirish mumkin.`:'Boshqa almashtirib bo‘lmaydi.')}catch(e){xb=(e.kod===undefined?'Xato bo‘ldi, qayta urinib ko‘ring.':e.message)}band=sor=0;chiz();ozgardi()};
  let xato=null;
  return{joriy,
    /** Oynachani shu joyga qo'yadi. j: 'ism' - ism oynasi, 'akk' - akkaunt (kirgan), 'yangi' - yangi akkaunt ochish, '' - ko'rinmaydi. x - tanlangach xabarni o'chirish */
    qoy(e,j,x){if(joy!=j||B.parentNode!=e){sor=0;xb='';if(j=='yangi'&&joy!=j)sel=M?.s?M.j:sel;else if(j=='ism'&&!M)sel=0}joy=j;xato=x;if(!j){B.hidden=true;return}if(!bor){bor=1;for(const i of B.querySelectorAll('img'))i.src=i.dataset.src}if(B.parentNode!=e)e.append(B);chiz()},
    /** Tanlash shart, lekin hali tanlanmagan */
    kerak:()=>holat()=='tanlov'&&!sel,tanlov:()=>sel,fokus:()=>T[0].focus(),
    /** Akkauntsiz o'yinchi birinchi marta tanladi */
    saqla(){if(!AK.nom&&!M&&sel){yoz({j:sel,q:0,s:1});ozgardi()}},tayyor:()=>!!(AK.nom||M)}}
