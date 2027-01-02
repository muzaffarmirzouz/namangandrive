// O'yin Telegram ichida (mini ilova) ochilganda: to'liq ekran, tasodifan yopilib ketmaslik, yotiq holat va Telegram tugmalari ostida qolmaslik.
// Faqat Telegram'da yuklanadi (index.html boshidagi TGM). Oddiy saytda bu fayl ham, Telegram skripti ham so'ralmaydi.
// O'yinchini tanitish bunga bog'liq emas (akkaunt.js): Telegram skripti kelmasa ham o'yin ochiladi, faqat to'liq ekran bo'lmaydi.
const D=document.documentElement,tel=/^(android|ios)/.test(window.TGM?.p||''),kor=e=>!!e&&!e.hidden,$=i=>document.getElementById(i);
let w=null;const bor=v=>{try{return w.isVersionAtLeast(v)}catch{return false}},qil=(v,f)=>{if(w&&(!v||bor(v)))try{f()}catch(e){console.warn('tg',e)}};
// Chetlar: telefon kesigi va to'liq ekranda Telegram'ning o'z tugmalari (yopish va menyu) egallagan joy. Sahifa ularni --et, --er, --eb, --el dan oladi
function chet(){const s=w?.safeAreaInset||{},c=w?.contentSafeAreaInset||{};for(const[k,n]of[['t','top'],['r','right'],['b','bottom'],['l','left']]){const v=(+s[n]||0)+(+c[n]||0);if(v>0)D.style.setProperty('--e'+k,Math.round(v)+'px');else D.style.removeProperty('--e'+k)}}
// Haydash paytida: yopishdan oldin so'raladi va ekran yotiq turganda aylanib ketmaydi. Pauza va menyuda ikkalasi ham bo'sh
let yop=null,qulf=null;function hol(){if(!w)return;const o=document.body.classList.contains('play'),p=kor($('pause')),q=o&&!p&&tel&&innerWidth>innerHeight;
  if(o!==yop){yop=o;qil('6.2',()=>o?w.enableClosingConfirmation():w.disableClosingConfirmation())}
  if(q!==qulf){qulf=q;qil('8.0',()=>q?w.lockOrientation():w.unlockOrientation())}}
const toliq=()=>{if(tel)qil('8.0',()=>{if(!w.isFullscreen)w.requestFullscreen()})};
function ula(){w=window.Telegram?.WebApp;if(!w)return;
  qil('',()=>w.ready());qil('',()=>w.expand());qil('6.9',()=>w.setHeaderColor('#0b0e1a'));qil('6.1',()=>w.setBackgroundColor('#0b0e1a'));
  qil('7.7',()=>w.disableVerticalSwipes()); // rul va kamerani pastga surish ilovani yopib qo'ymasin
  for(const h of['safeAreaChanged','contentSafeAreaChanged','fullscreenChanged','viewportChanged'])qil('',()=>w.onEvent(h,chet));
  // ilova yig'ib qo'yildi: iPhone'da sahifa buni o'zi sezmasligi mumkin, o'yin pauzaga qo'yiladi
  qil('8.0',()=>w.onEvent('deactivated',()=>{if(document.body.classList.contains('play')&&!kor($('pause')))$('bp')?.click()}));
  toliq();chet();hol();new MutationObserver(hol).observe(document.body,{attributes:true,attributeFilter:['class']});if($('pause'))new MutationObserver(hol).observe($('pause'),{attributes:true,attributeFilter:['hidden']});addEventListener('resize',hol)}
// «Haydash» bosilganda oddiy saytda brauzerning to'liq ekrani so'raladi, bu yerda Telegram'niki
window.yotqiz=async()=>toliq();
// Havolalar: t.me Telegram'ning o'zida, qolganlari brauzerda ochiladi. Skript kelmagan bo'lsa, odatdagidek
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!w||!a||e.defaultPrevented||!/^https?:$/.test(a.protocol))return;const t=a.hostname=='t.me';if(!t&&a.target!='_blank')return;
  try{t?w.openTelegramLink(a.href):w.openLink(a.href);e.preventDefault()}catch{}});
const s=document.createElement('script');s.src='https://telegram.org/js/telegram-web-app.js';s.async=true;s.onload=ula;s.onerror=()=>{console.warn('tg: skript kelmadi');s.remove()};document.head.append(s);
