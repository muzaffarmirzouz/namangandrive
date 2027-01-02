// Kirish: ism va mashina raqami. Raqam faqat davlat raqami qolipida: hudud, harf, uch raqam, ikki harf
import {raqamChiz,niqob,togri,tasodif,HUDUD} from './raqam.js';
export const tozaIsm=s=>String(s??'').normalize('NFC').replace(/[^\p{L}\p{N} ._'‘’-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
// Akkaunt nomidan o'yindagi ism: akkaunt nomi 20 belgigacha, ism 14 gacha. Chetida qolgan belgi va bo'shliqlar olinadi
const nomdan=s=>{s=String(s||'');const n=tozaIsm(s.replace(/^[^\p{L}\p{N}]+/u,'')).replace(/[^\p{L}\p{N}]+$/u,'');return n.replace(/[^\p{L}\p{N}]/gu,'').length>1?n:tozaIsm(s.replace(/[^\p{L}\p{N}]/gu,''))};
export const belgi=(c,r)=>{const w=c.clientWidth||+c.dataset.w||130,q=Math.min(3,devicePixelRatio||1);c.width=Math.round(w*q);c.height=Math.round(w*q*112/520);raqamChiz(c.getContext('2d'),c.width,c.height,r)};
export function makeKirish({$,save,store,yangi,turgan=()=>save.raqam,JN,nom=()=>''}){
  let keyin=null;const D=$('ismd'),I=$('nick'),R=$('rqi'),H=$('rqh');H.innerHTML=HUDUD.map(([k,n])=>`<option value="${k}">${k} ${n}</option>`).join('');
  const joriy=()=>H.value+' '+niqob(R.value),xato=(e,t)=>{const x=$('isx');x.hidden=!t;x.textContent=t||'';if(t)e.focus()};
  const chiz=()=>{const r=joriy(),t=niqob(R.value).replace(/ /g,''),n=(t+'').split('');belgi($('rqc'),togri(r)?r:H.value+' '+[n[0]||'_',((t.slice(1,4))||'').padEnd(3,'_'),(t.slice(4)||'').padEnd(2,'_')].join(' '))};
  R.addEventListener('input',()=>{const v=niqob(R.value);if(R.value!=v)R.value=v;xato();chiz()});H.onchange=chiz;I.addEventListener('input',()=>xato());$('rqt').onclick=()=>{R.value=tasodif();xato();chiz()};
  const chip=()=>{const b=$('ib');b.hidden=!save.nick;$('ibn').textContent=save.nick||'';b.setAttribute('aria-label',`Ism va raqam: ${save.nick||''}, ${turgan()||''}`);$('ibc').hidden=!save.raqam;if(save.raqam)belgi($('ibc'),turgan())};
  const och=f=>{keyin=f||null;I.value=save.nick||'';H.value=(save.raqam||'50').slice(0,2);R.value=(save.raqam||'').slice(3);xato();$('iso').textContent=f?'Boshlash':'Saqlash';JN.qoy($('jnj1'),'ism',()=>xato());D.showModal();chiz();if(!matchMedia('(pointer:coarse)').matches)I.focus()};
  const saqla=()=>{const n=tozaIsm(I.value);if([...n.replace(/[^\p{L}\p{N}]/gu,'')].length<2)return xato(I,'Ismingizni yozing: kamida ikki harf.');const r=joriy();if(!togri(r))return xato(R,niqob(R.value).length<8?'Raqamni to‘liq yozing: harf, uch raqam, ikki harf. Masalan: N 777 DR.':'Bunday raqam bo‘lmaydi, boshqasini yozing.');
    if(JN.kerak())return xato({focus:JN.fokus},'Personajingizni tanlang: erkak yoki ayol.');JN.saqla();
    const y=save.raqam!=r;save.nick=n;save.raqam=r;store.set(save);chip();if(y)yangi(r);D.close();const f=keyin;keyin=null;f?.()};
  $('iso').onclick=saqla;$('isf').addEventListener('submit',e=>{e.preventDefault();saqla()});for(const e of[I,R])e.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key=='Enter'){ev.preventDefault();e==I&&!togri(joriy())?R.focus():saqla()}});$('ib').onclick=()=>och();D.addEventListener('close',()=>{keyin=null});
  addEventListener('resize',()=>{if(D.open)chiz()});
  // Akkauntga kirgan o'yinchidan ism qayta so'ralmaydi: ismi bo'lmasa, akkaunt nomi, raqami bo'lmasa, tasodifiy raqam qo'yiladi. Bori o'zgarmaydi, menyudagi tugmadan istalgan payt almashtiriladi
  const toldir=()=>{const a=nom();if(a&&!D.open){const n=!save.nick&&nomdan(a),r=!save.raqam&&'50 '+tasodif();if(n)save.nick=n;if(r)save.raqam=r;if(n||r)store.set(save);if(r)yangi(r)}chip()};toldir();
  return{och,chip,toldir,tayyor:()=>tozaIsm(save.nick).length>1&&togri(save.raqam)&&JN.tayyor()}}
