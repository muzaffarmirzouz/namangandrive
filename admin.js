// O'yin egasi uchun imkoniyatlar. Kimligi serverda kalit bilan tekshiriladi, kalit faqat shu qurilmada saqlanadi
import {AK} from './akkaunt.js';
const K='nd_admin';
export function makeAdmin({$,net,save,store,money,fmt,toast,GAR,PRICE,ich,P,me,G}){
  const A={ha:false,tinch:false},ls=(v)=>{try{return v===undefined?localStorage.getItem(K)||'':v?localStorage.setItem(K,v):localStorage.removeItem(K)}catch{return''}};let L=[],sel=0,T=0,et;
  const D=$('admd'),yoz=o=>net.yoz({t:'a',...o})||(toast('Serverga ulanmagansiz'),false),nomi=()=>sel?(L.find(p=>p[0]==sel)?.[1]||'O‘yinchi'):'hammaga';
  // sovg'a akkauntlar serveriga ham yoziladi: o'yinchining puli birdan ko'payganda sababi ma'lum bo'ladi
  const ruxsat=(tur,qiymat)=>{if(!AK.yoq)AK.sora('/ruxsat',{kalit:ls(),tur,qiymat,nik:sel?L.find(p=>p[0]==sel)?.[1]||'':''}).catch(()=>{})};
  const son=s=>+String(s).replace(/\D/g,'');
  // ulanganda kalit o'zi yuboriladi
  A.ulandi=()=>{A.ha=false;rad='';const k=ls();if(k)net.yoz({t:'a',k:'kir',c:k});ui()};
  // panel hali ochilmagan bo'lsa, sababi: kalit kiritilmagan, o'yin boshlanmagan, ulanmagan yoki server to'la
  let rad='';const nega=k=>net.on?k?rad||'Kalit tekshirilmoqda…':'Admin kalitini kiriting. U faqat shu qurilmada saqlanadi.':(k?'Kalit saqlandi. ':'Kalitni kiriting. ')+(!net.want?'Panel o‘yin boshlanganda ochiladi.':net.tola?'Server to‘la. Joy ochilishi bilan panel shu yerda o‘zi ochiladi.':'Serverga ulanmoqda, ulanishi bilan panel shu yerda o‘zi ochiladi.');
  const ui=()=>{const k=!!ls();$('adb').hidden=!A.ha;$('adp').hidden=!A.ha&&!k;$('adk').hidden=A.ha;$('ada').hidden=!A.ha;if(!A.ha){const t=nega(k);if($('adh').textContent!=t)$('adh').textContent=t}if(A.ha){pulUI();royx()}};
  A.holat=()=>{if(!A.ha)ui()};net.kalit=()=>ls();
  const pulUI=()=>{$('adm').textContent=fmt(save.money)+' so‘m'};
  // admin kirishi bilan hamma mashina garajida ochiladi
  const hammasi=()=>{save.sovg=GAR.map((g,i)=>i);let n=0;for(const i of save.sovg)if(!save.own.includes(i)){save.own.push(i);n++}store.set(save);return n};
  const royx=()=>{const e=$('adl');e.innerHTML='';const qosh=(id,n,q)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',sel==id);const s=document.createElement('b'),t=document.createElement('span');s.textContent=n;t.textContent=q;b.append(s,t);b.onclick=()=>{sel=id;royx()};e.append(b)};qosh(0,'Hammaga',`${L.length} kishi`);for(const p of L)qosh(p[0],p[1]+(p[0]==net.id?' (siz)':''),[p[6],GAR[p[5]]?.[1],p[0]!=net.id&&p[2]?masofa(p):p[2]?'':'boshqa xonada'].filter(Boolean).join(', '));
    const p=L.find(p=>p[0]==sel);if(sel&&!p)sel=0;$('adt').textContent=sel?`Tanlandi: ${nomi()}`:'Tanlandi: hamma o‘yinchilar';for(const b of D.querySelectorAll('[data-y]'))b.disabled=!sel||sel==net.id||!p||!p[2]&&b.dataset.y!='chiqar';};
  const masofa=p=>{const m=me(),d=Math.hypot(p[3]-m.x,p[4]-m.z);return d>950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m'};
  A.och=()=>{ui();if(!D.open)D.showModal();if(A.ha)yangila();else $('adq').focus();clearInterval(T);T=setInterval(()=>D.open?A.ha&&yangila():clearInterval(T),2500)};const yangila=()=>net.yoz({t:'a',k:'royxat'});
  $('adc').innerHTML=GAR.map((g,i)=>`<button type="button" data-i="${i}"><b>${g[1]}</b><span>${PRICE[i]?fmt(PRICE[i]):"Bepul"}</span></button>`).join('');
  $('adc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,n=GAR[i][1];if(!sel&&!confirm(`${n} hamma o‘yinchiga sovg‘a qilinsinmi?`))return;ruxsat('mashina',i);yoz({k:'mashina',id:sel,i})};
  $('adf').addEventListener('submit',e=>{e.preventDefault();const v=$('adq').value.trim();if(v.length<20)return toast2('Kalit to‘liq emas');ls(v);$('adq').value='';rad='';if(net.on)net.yoz({t:'a',k:'kir',c:v});else net.qayta();ui()});
  $('adpf').addEventListener('submit',e=>{e.preventDefault();const s=son($('adpi').value);if(!(s>=1000))return toast2('Kamida 1 000 so‘m yozing');ruxsat('pul',Math.min(s,2e9));if(yoz({k:'pul',id:sel,s:Math.min(s,2e9)}))$('adpi').value=''});$('adpi').addEventListener('input',()=>{const s=son($('adpi').value);$('adpi').value=s?fmt(Math.min(s,2e9)):''});
  $('adef').addEventListener('submit',e=>{e.preventDefault();const m=$('adei').value.trim();if(!m)return;if(yoz({k:'elon',m}))$('adei').value=''});
  // parolini unutgan o'yinchiga yangi parol: faqat shu yerda bir marta ko'rinadi, o'yinchiga egasi aytadi
  $('adrf').addEventListener('submit',async e=>{e.preventDefault();const n=$('adri').value.trim(),x=$('adrn');if(!n)return;if(!confirm(`${n} akkauntiga yangi parol qo‘yilsinmi? Eski paroli ishlamay qoladi.`))return;x.hidden=false;x.textContent='Kuting…';try{const j=await AK.tikla(ls(),n);x.textContent=`${j.nom} uchun yangi parol: ${j.parol}`;$('adri').value=''}catch(v){x.textContent=v.message}});
  // havola bosiladigan bo'lib chiqadi: brauzerlar kutishdan keyin ochilgan yangi oynani to'sadi
  $('adbt').onclick=async()=>{const x=$('adbn');x.hidden=false;x.textContent='Kuting…';try{const j=await AK.ega(ls()),a=document.createElement('a');a.href=j.havola;a.target='_blank';a.rel='noopener';a.textContent='Telegram’da ochish va «Start» bosish';x.replaceChildren(a)}catch(v){x.textContent=v.message}};
  const toast2=t=>{const e=$('adx');e.textContent=t;e.hidden=false;clearTimeout(et);et=setTimeout(()=>e.hidden=true,4500)};
  D.addEventListener('click',e=>{const b=e.target.closest('[data-a],[data-y],[data-v],[data-o],[data-p]');if(!b||b.disabled)return;const d=b.dataset;
    if(d.a=='tamir')yoz({k:'tamir',id:sel});else if(d.v)yoz({k:'vaqt',v:d.v});
    else if(d.y=='chaqir')yoz({k:'chaqir',id:sel});
    else if(d.y=='bor'){const p=L.find(p=>p[0]==sel);if(p&&ich.bor(p[3],p[4])){D.close();toast(`${p[1]} yoniga keldingiz`)}else toast2('Hozir ko‘chib bo‘lmaydi')}
    else if(d.y=='chiqar'){if(confirm(`${nomi()} o‘yindan chiqarilsinmi? 10 daqiqa qayta kira olmaydi.`))yoz({k:'chiqar',id:sel})}
    else if(d.o=='tinch'){A.tinch=!A.tinch;b.setAttribute('aria-pressed',A.tinch);toast2(A.tinch?'YPX sizni to‘xtatmaydi':'YPX odatdagidek ishlaydi')}
    else if(d.p){money(Math.min(+d.p,Math.max(0,9999999999-save.money)),'g');G.snd.cash?.();pulUI();toast2(`Pulingiz: ${fmt(save.money)} so‘m`)}
    else if(d.o=='chiq'){ls('');A.ha=A.tinch=false;ui()}});
  for(const e of D.querySelectorAll('input'))e.addEventListener('keydown',v=>v.stopPropagation());D.querySelector('.yop').onclick=()=>D.close();$('adb').onclick=$('adp').onclick=$('ads').onclick=()=>A.och();
  // serverdan kelgan xabarlar: admin javobi va hammaga tegishli sovg'alar
  A.xab=m=>{if(m.t=='a'){if(m.k=='ok'){A.ha=true;if(!AK.yoq&&AK.nom)AK.sora('/ruxsat',{kalit:ls(),ozim:1}).catch(()=>{});const n=hammasi();ui();if(D.open){yangila();if(n)toast2('Hamma mashina garajingizda ochildi')}else toast(n?'Admin rejimi yoqildi, hamma mashina ochiq':'Admin rejimi yoqildi')}else if(m.k=='uz'){ls('');A.ha=A.tinch=false;ui();toast('Admin kaliti almashtirilgan')}else if(m.k=='yoq'){if(!A.ha){if(/kalit/i.test(m.s))ls('');else rad=m.s;ui()}D.open?toast2(m.s):toast(m.s)}else if(m.k=='royxat'){L=m.l;royx()}else if(m.k=='yetdi')toast2(m.s?({mashina:'Mashina sovg‘a qilindi',pul:'Pul yuborildi',tamir:'Ta’mirlandi, benzin to‘ldirildi',elon:'E’lon chiqdi',vaqt:'Vaqt hammada o‘zgardi',chaqir:'Yoningizga chaqirildi',chiqar:'O‘yindan chiqarildi'}[m.a]||'Bajarildi')+(m.s>1?`: ${m.s} kishi`:''):'Hech kimga yetmadi');return}
    if(m.k=='mashina'&&GAR[m.i]){const bor=save.own.includes(m.i);(save.sovg??=[]).includes(m.i)||save.sovg.push(m.i);if(!bor)save.own.push(m.i);store.set(save);ich.sovga(m.i,m.n,bor)}
    else if(m.k=='pul'&&m.s>0){money(m.s,'g');G.snd.stamp?.();toast(`${m.n} sizga ${fmt(m.s)} so‘m sovg‘a qildi`)}
    else if(m.k=='tamir'){ich.tamir();toast(`${m.n} mashinangizni tuzatib, bakni to‘ldirib berdi`)}
    else if(m.k=='elon'){const e=$('elon');e.lastElementChild.textContent=m.m;e.hidden=false;clearTimeout(A.et);A.et=setTimeout(()=>e.hidden=true,11000);G.snd.tone?.(660,0,.14,.07);G.snd.tone?.(880,.16,.2,.07)}
    else if(m.k=='vaqt')ich.vaqt(m.v);else if(m.k=='bor'){if(ich.bor(m.x,m.z))toast(`${m.n} sizni yoniga chaqirdi`)}
    else if(m.k=='chiqar')ich.chiqar()};
  ui();return A}
