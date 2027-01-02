// Kompyuterdagi bosh sahifa (index.html boshidagi BSH uni ochadi). Telefon, Telegram va kompyuter dasturida bu fayl yuklanmaydi.
// O'zgartirilsa, index.html dagi bosh.js?3 raqami oshiriladi.
// Windows dasturini yuklab olish. YOQISH: ochiq:1 qilinadi (avval GitHub'da reliz chiqarilib, url ochilishi tekshiriladi). Yopiq turganda sahifada dastur haqida hech narsa ko'rinmaydi.
// url doim eng oxirgi relizdagi shu nomli faylni beradi, shuning uchun yangi versiyada faqat ver va hajm o'zgaradi. imzo:1 - dastur rasmiy imzolangan, Windows ogohlantirishi haqidagi gap olinadi
const DASTUR={ochiq:1,ver:'1.0.0',hajm:'175 MB',imzo:0,url:'https://github.com/muzaffarmirzouz/namangandrive/releases/latest/download/NamanganDrive-ornatish.exe'};
import {SERVER} from './sozlama.js';
const S=document.querySelector('.b0'),B=window.BSH,$=q=>S.querySelector(q),$$=q=>[...S.querySelectorAll(q)],LOK=location.hostname=='localhost';

/* ---------- O'ynash ---------- */
// akkauntga kirgan o'yinchi uchun tugma «Davom etish» bo'ladi va o'yin fayllari fonda darrov yuklana boshlaydi
let nom='';try{const a=JSON.parse(localStorage.getItem('nd_akk'));if(a&&a.token)nom=String(a.nom||'')}catch{}
if(nom)for(const b of $$('[data-oyna]')){b.querySelector('b').textContent='Davom etish';b.querySelector('small').textContent=nom+' akkaunti bilan'}
const ish=new Set,och=()=>{for(const c of ish)c.abort();B.och()};
for(const b of $$('[data-oyna]'))b.onclick=och;
// klaviatura: sahifada hech narsa tanlanmagan bo'lsa, Enter ham o'yinni ochadi
addEventListener('keydown',e=>{if(!B.ket&&e.key=='Enter'&&(!document.activeElement||document.activeElement==document.body)){e.preventDefault();och()}});

/* ---------- O'yin fayllarini fonda olish ---------- */
// Sahifa to'liq ochilgach, past navbat bilan, ikkitadan. O'yin keyin ularni brauzer xotirasidan oladi (index.html dagi ol() baribir serverdan tekshiradi)
const OGIR=['cars/z/lo.js','cars/z/places.js','cars/z/sparkn.js','cars/z/gentra.js','cars/z/malibu.js','cars/z/evak.js','cars/ypx.js','shahar/ichki.js','lib/three.module.min.js','lib/three.core.min.js'];
async function fonda(){const c=navigator.connection||{};if(c.saveData||/2g|3g/.test(c.effectiveType||''))return;
  const bor=new Set,Q=[],qosh=u=>{if(!bor.has(u)){bor.add(u);Q.push(u)}};qosh('game.js');OGIR.forEach(qosh);
  const biri=async()=>{for(let u;!B.ket&&(u=Q.shift());){const a=new AbortController;ish.add(a);
      try{const r=await fetch('./'+u,{cache:'no-cache',credentials:'same-origin',priority:'low',signal:a.signal}),s=await r.text();
        if(r.ok&&!u.includes('/'))for(const m of s.matchAll(/(?:from|import)\s*['"]\.\/([^'"]+\.js)['"]/g))qosh(m[1])}catch{}
      ish.delete(a)}};
  // birinchisi game.js ni o'qib, qolgan fayllar ro'yxatini topadi
  await Promise.all([biri(),biri()])}
const keyin=f=>document.readyState=='complete'?f():addEventListener('load',f,{once:true});
keyin(()=>setTimeout(()=>{if(!B.ket)fonda()},nom?300:3500));

/* ---------- Joylar ---------- */
const JOY={aero:['Namangan aeroporti','Namangan aeroporti, kunduzi'],pah:['Uch pahlavon','Uch pahlavon yodgorligi, quyosh botayotgan payt'],mas:['Qosimxon masjidi','Qosimxon masjidi, quyosh botayotgan payt'],
  boz:['Yangi bozor','Yangi bozor darvozasi, kunduzi'],fav:['Favvora maydoni','favvora maydoni, quyosh botayotgan payt'],cho:['Chorsu','Chorsu, kunduzi']};
const X=$('.b-xar'),SAH=$('.b-sah'),rasm=k=>`rasm/bosh/${k}.${/\.webp/.test(($('.b-fon')||{}).currentSrc||'')?'webp':'avif'}`;let hoz='fav',no=0;
// yo'llar: o'yin xaritasidagi katta ko'chalar (OpenStreetMap), yasa/bosh_xarita.py bilan soddalashtirilgan
X.insertAdjacentHTML('afterbegin','<svg viewBox="0 60 1400 520" aria-hidden="true"><path class="k" d="M904,415 904,426 877,436 843,433 794,446 758,461 726,469 690,474 664,473M708,590 736,566 770,543 793,513 808,499 811,492 833,465 852,450 849,438 852,432 852,416M1030,242 1042,235 1050,220 1092,189 1105,186 1109,188 1148,180 1156,176 1176,160 1193,153 1205,150 1235,148M1239,476 1224,464 1203,434 1190,432 1180,427 1143,404 1128,392 1115,375 1096,358 1091,356 1072,356M1042,590 1036,565 1026,547 989,466 982,436 956,397M896,54 870,74 854,80 793,85 696,98M754,304 762,293 790,277 803,272 824,274 848,269 858,263 874,246 896,228 929,212M445,296 406,256 380,221 403,254 444,297M580,342 590,332 596,330 621,338 638,347 657,353 694,333 710,320 736,315 752,308M548,590 513,510 484,487 467,468 453,429M451,590 483,568 518,548 531,546 586,519 616,511M1000,200 1004,197 1004,172 1028,164 1086,136 1138,107M383,286 374,253 350,253 343,257 329,274 325,298 354,311 385,303M924,98 892,134 869,149 837,129 803,104 800,99 799,86M767,411 780,402 800,385 824,372 850,365 872,365 887,360 905,361 919,365M985,126 996,128 1009,135 1020,146 1034,149 1044,144 1061,139 1070,127 1112,110 1122,98M666,452 642,389 613,364 571,336M1149,486 1147,489 1149,496 1165,521 1183,538 1218,581 1244,603M1069,286 1104,318 1145,334 1166,350 1198,366M329,361 353,388 442,402 462,402M406,495 363,527 342,527 337,537 326,546 305,554 299,558 296,565 289,570M246,242 260,277 284,299 292,311 292,338 308,357 310,367M926,413 936,410 956,398 970,386 987,354 1006,326 1008,304M923,452 926,462 927,495 919,543 918,590M1008,231 1002,219 999,162 986,128 986,112 990,98M1269,242 1196,245 1138,262M703,441 718,455 727,474 741,485 744,493 766,504 766,511 771,527 770,543M530,395 517,361 505,339 470,319 451,302M464,428 459,329 456,326 432,315M603,98 594,128 596,149 608,169 639,198M1114,463 1117,458 1116,453 1106,432 1102,419 1093,409 1078,380 1072,356M654,455 705,442 764,416M642,286 624,303 602,303 596,306 591,305 580,299 572,284 550,267 554,250M121,453 145,377 146,358M1239,476 1264,498 1292,532 1310,543M606,93 617,94 622,93 627,87 632,76 640,73 647,74 671,89 678,89 687,84M675,500 681,521 680,537 691,560 699,590M621,6 621,43 603,98M1141,590 1148,551 1145,515 1148,504 1151,499M273,226 270,236 273,257 295,275 298,280 297,289 287,302M441,523 378,590M554,420 545,418 465,428M611,173 603,179 593,177 581,147 582,139 597,116M525,122 505,141 499,151 497,199M497,199 517,199 543,194 565,192 580,200M1085,195 1122,234 1137,256 1139,256M558,322 546,301 536,287 494,247M642,286 660,295 670,296 696,281 724,276 731,273M1067,306 1053,291 1028,249 1008,232M538,391 507,401 487,403 464,401M1198,366 1204,354 1204,350 1193,322 1180,296M560,250 566,222 571,213 581,200 595,191M943,293 932,223M511,508 519,495 539,478 567,471M286,220 304,247 323,255 337,264M1169,497 1206,437M120,454 110,489 140,500M935,588 868,588M1138,107 1148,125 1163,160 1168,166M640,460 632,443 622,437 619,430 610,421 605,408M926,470 936,470 941,472 967,472 990,469M1072,356 1048,295M617,511 634,506 645,505 667,493 673,500M1236,295 1204,292 1176,297M605,95 547,90M323,362 315,353 312,354 311,358 331,390M605,408 582,411 575,415 568,414 562,418 555,420M848,414 849,386 847,365M1176,297 1144,261M612,466 613,505 616,511M1058,278 1050,267 1040,259 1030,242M907,332 926,319 945,309M596,306 593,314 596,321 575,339M1205,620 1249,614M213,98 216,105 199,117 200,130M734,204 775,237M949,338 943,296M290,378 319,381 329,388M418,159 415,136 408,120M389,324 395,373M218,368 216,318M606,408 635,389 639,388M1194,153 1189,136 1198,131 1195,121M678,231 684,219 685,209 675,187M657,481 660,472 658,469 652,470 644,465 641,460M1310,543 1302,563 1301,577M275,375 279,340M669,371 639,388M746,560 764,590M673,500 683,494 680,474M1038,578 1024,581 1009,590M389,324 383,288M863,306 894,325M846,263 860,287M332,389 324,371 326,364M834,82 819,60M749,300 756,318 748,329M346,158 348,170 354,183M1187,249 1173,228M1067,307 1090,325M897,327 916,340 919,346M932,223 929,204 930,200M408,119 398,98M298,590 289,570M398,395 395,374M644,261 642,286M455,307 457,328M1194,117 1192,104 1189,98M852,81 865,98M1267,629 1276,646M926,414 920,429 919,436M936,351 949,338M1253,616 1266,628M953,588 936,588M758,181 769,167M737,336 734,339 737,343 741,340 737,336M472,320 457,328M330,388 340,404M919,341 932,349M1138,106 1151,98M404,111 405,105 413,98M664,494 657,481M920,438 921,450M859,303 852,299M1001,205 994,208M598,187 599,179M936,358 936,351M154,507 153,500M934,409 929,405"/><path class="n" d="M749,298 738,278 715,255 705,250 696,250 645,260 615,261 586,257 529,241 515,240 502,243 488,251 440,306 431,314 415,321 375,325 359,329 345,339 321,365 306,373 290,376 279,376 164,359M973,377 1383,630M61,98 76,198 86,207 149,244 154,249 173,327 173,340 164,358M414,138 703,98M200,365 151,493 144,498 153,502 152,491 200,367M340,405 371,447 444,529 480,590M703,98 725,124 825,221 831,230 845,262M929,203 889,225 849,261 824,268 808,265 798,266 749,292M344,181 286,220 248,237 229,251 218,287 216,317M465,429 474,439 485,444 544,445 612,466 637,461 654,455M1003,220 995,209 992,208 937,222 925,226 899,246 870,274 859,286 848,304M344,172 324,164 297,162 264,153 234,144 207,131 163,124M1091,325 1125,346 1171,365 1194,377 1204,384 1216,400 1231,408M5,335 162,360M921,456 905,475 897,492 889,542 881,565 868,590M768,416 925,413M865,98 932,189 933,193 930,199M1008,303 1042,282 1117,270 1137,264M620,50 643,55 663,62 686,60 689,54 686,25M896,326 914,311 944,295 975,293 1004,303M377,453 387,441 398,434 464,428M491,246 472,234 451,200 426,179 418,161M1173,228 1179,223 1180,215 1188,203 1232,177M1306,583 1274,619 1254,647M1222,532 1244,604 1248,610M162,124 116,116 102,110 88,98M964,292 960,216M695,246 757,182M557,323 569,334 570,342 561,368 555,381 538,393M779,320 820,308 863,306M352,98 350,142 352,164M331,98 337,113 346,158M698,250 641,198M670,372 718,347 734,342M739,343 764,411M919,350 921,380 928,398 928,409M354,183 380,221M775,237 740,280M776,236 804,201M956,396 938,366 936,359M741,339 746,333 779,320"/></svg>');
function joy(k){if(k==hoz)return;hoz=k;const n=++no;for(const b of X.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.r==k);$('.b-lavha b').textContent=JOY[k][0];
  const i=new Image;i.className='b-fon b-yangi';i.alt='Namangan Drive o‘yinidagi '+JOY[k][1];i.src=rasm(k);
  i.onload=()=>{if(n!=no)return;const E=[...SAH.querySelectorAll('.b-fon')],o=E[E.length-1];(o.closest('picture')||o).after(i);i.getBoundingClientRect();i.classList.remove('b-yangi');
    setTimeout(()=>{for(const e of E)(e.closest('picture')||e).remove()},500)}}
for(const b of X.querySelectorAll('button')){b.onclick=()=>joy(b.dataset.r);b.onpointerenter=()=>{new Image().src=rasm(b.dataset.r)}}

/* ---------- Garaj ---------- */
const M=[[13,'KOTTA BOLLA','Qulay sedan'],[14,'Toshbuloq','Kichkina shahar mashinasi'],[3,'Pul topar','Mikroavtobus'],[18,'Porshcha','Poyga mashinasi'],[0,'2 Legenda','Klassik sedan'],[17,'Boy Aka','Kvadrat yo‘ltanlamas'],
  [5,'Kobalit','Shahar sedani'],[1,'Onexo','Yangi sedan'],[4,'Kaptilo','Yo‘ltanlamas'],[7,'Pover bank','Yangi xetchbek'],[8,'Ekonks','Katta krossover'],[6,'Nekki','Eski sedan'],[2,'Sparto Tuning','Tyuning xetchbek']];
$('.b-yol').innerHTML=M.map(m=>`<figure><img src="rasm/bosh/m${m[0]}.webp" loading="lazy" width="640" height="380" alt="${m[1]}"><figcaption>${m[1]}<small>${m[2]}</small></figcaption></figure>`).join('')+'<p>Yana 7 ta mashina o‘yin garajida</p>';

/* ---------- Ko'p ko'rilgan videolar ---------- */
// Ro'yxat qo'lda yangilanadi: [surat rasm/bosh/v_*.webp, nomi, ko'rishlar, muallif, video kodi, o'ynatish belgisining joyi]. Tartib: ko'p ko'rilganidan kamiga, oxirgisi YouTube'dan.
// Sonlar videolarning o'z sahifasidan, 2027-yil 2-yanvar. Instagram sonni bepul bermaydi, shuning uchun o'zi yangilanmaydi: yangilaganda sarlavhadagi jami va pastdagi sana ham o'zgaradi
const VID=[['gai','GAI ushladi','1,2 mln','@namangandrive.uz','DhkFYyHoFd4','--x:50.7%;--y:44.5%'],
  ['namcity','O‘yindagi Namcity Games','562 ming','@namcitygames','DhhjXNIy5K3','--x:50.7%;--y:55%'],
  ['kotta','Katta ekranda Namangan Drive','292 ming','@muzaffarmirzo_uzb','DhkjQ6ts-oY','--x:50.7%;--y:55%'],
  ['sud','Ish viloyat sudida','151 ming','@namangandrive.uz','Dhk7P5GIOF9','--x:50.7%;--y:50.8%'],
  ['uzr','Butun Namangandan uzr so‘radi','135 ming','@namangandrive.uz','DhkGrwxI55z','--x:50.7%;--y:44.5%'],
  ['migalka','Migalkaga to‘xtatdi','118 ming','@namangandrive.uz','Dhpg2krsa-o','--x:50.7%;--y:57%'],
  ['odam','Odam urib qochgan haydovchi','107 ming','@byjamshidbek','DhhiiwdIpzm','--x:50.7%;--y:54.6%'],
  ['favvora','Namanganda chiqarmikin?','80 ming','@muzaffarmirzo_uzb','DhgLMkFoe-w','--x:25%;--y:53%'],
  ['benzin','Shu yerda ham benzinga navbat','73 ming','@namangandrive.uz','DhmrhseIJAj','--x:50.7%;--y:59%'],
  ['navbat','O‘yinda ham navbat','65 ming','@namangandrive.uz','DhqkT3KsqXV','--x:50.7%;--y:43.7%'],
  ['kamera','O‘yinda qamaldik','63 ming','@namangandrive.uz','Dhm9L52sdqb','--x:50.7%;--y:46%'],
  ['raqam','UZB raqam taqamiz','57 ming','@namangandrive.uz','Dhpf_h6sAhZ','--x:50%;--y:42%'],
  ['rul','Rul va pedal bilan','39 ming','@namcitygames','Dhlv1wySVy4','--x:50.7%;--y:62.6%'],
  ['ypx','Uzr so‘rash marosimi','34 ming','@namangandrive.uz','DhkF66GIC5l','--x:50.7%;--y:28.2%'],
  ['ayol','Ayollar qamoqxonasi','28 ming','@namangandrive.uz','DhsBnDjML54','--x:50.7%;--y:46.8%'],
  ['yt','Namangan GTA 6','9,2 ming','Namangandrive','lBW576DsOn0','--x:50%;--y:42%']];
// Instagram va YouTube'dan hech narsa oldindan yuklanmaydi, rasmiy pleyer faqat bosilganda ochiladi
const MOZ=$('.b-moz'),yt=v=>v[3][0]!='@',manzil=v=>yt(v)?'https://www.youtube.com/watch?v='+v[4]:`https://www.instagram.com/reel/${v[4]}/`;
MOZ.innerHTML=VID.map((v,i)=>`<a href="${manzil(v)}" target="_blank" rel="noopener" data-i="${i}"><img src="rasm/bosh/v_${v[0]}.webp" loading="lazy" decoding="async" alt=""><i class="b-play" style="${v[5]}"></i><span><b>${v[1]}</b><i class="b-raq">${v[2]}</i><small>${yt(v)?'YouTube, ':''}${v[3]}</small></span></a>`).join('');
const KN=document.createElement('dialog');KN.className='b-kino';KN.innerHTML='<div class="b-ekr"></div><div class="b-tag"><p><b></b><small></small></p><a target="_blank" rel="noopener"></a><button type="button" data-q="-1">Oldingisi</button><button type="button" data-q="1" autofocus>Keyingisi</button><button type="button" data-q="0">Yopish</button></div>';S.append(KN);let kn=0;
function kino(i){kn=(i+VID.length)%VID.length;const v=VID[kn],f=document.createElement('iframe'),a=KN.querySelector('a');
  f.src=yt(v)?`https://www.youtube-nocookie.com/embed/${v[4]}?autoplay=1&rel=0`:`https://www.instagram.com/reel/${v[4]}/embed/`;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.title=v[1];
  KN.classList.toggle('b-keng',yt(v));KN.querySelector('.b-ekr').replaceChildren(f);KN.querySelector('p b').textContent=v[1];KN.querySelector('p small').textContent=`${v[2]} ko‘rish, ${v[3]}`;a.href=manzil(v);a.textContent=yt(v)?'YouTube’da ochish':'Instagram’da ochish';if(!KN.open)KN.showModal()}
MOZ.onclick=e=>{const a=e.target.closest('a');if(a&&KN.showModal&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();kino(+a.dataset.i)}};
KN.onclick=e=>{const b=e.target.closest('[data-q]');if(b)+b.dataset.q?kino(kn+ +b.dataset.q):KN.close();else if(e.target==KN)KN.close()};
KN.onkeydown=e=>{if(e.key=='ArrowRight')kino(kn+1);else if(e.key=='ArrowLeft')kino(kn-1)};KN.onclose=()=>KN.querySelector('.b-ekr').replaceChildren();

/* ---------- Namangan tepadan ---------- */
// rasm/bosh/tepa.* ni yasa/bosh_tepa.py o'yin xaritasidan chizadi. Dunyo nuqtasini suratga o'tkazish formulasi o'sha yerdagi bilan bir xil bo'lishi shart
const PX=(x,z)=>[1200+1776*(x+250)/(11000-z),70+1776*3400/(11000-z),11000-z];
const TJ=[['Yangi bozor',-191,47],['Favvora maydoni',514,789],['Afsonalar vodiysi',-2216,134],['Uch pahlavon',-2313,197],['Qosimxon masjidi',-1489,618],['Chorsu',3161,476],['Sardoba bozori',2247,1677],['Xamrox ko‘chasi',2790,-370],['Go‘zal dahasi',1251,-1570],['Oromgoh dahasi',-405,-1928],['Aeroport',-5524,2523]];
// eng uzun ko'chalar: nomi, o'yindagi uzunligi, suratdagi chizig'i
const TK=[['Islom Karimov ko‘chasi','6,9 km','M282,680 480,691 505,691 527,689 549,686 572,682 616,669 644,663 673,660 753,657 782,654 803,649 899,620 918,617 942,615 960,615 1055,623 1099,625 1152,625 1238,620 1250,620 1264,622 1304,634 1325,646M1325,645 1336,652 1339,655 1337,657 1328,662'],
  ['Kosonsoy ko‘chasi','5,9 km','M1239,552 1245,555 1272,562 1435,605 1447,609 1478,625M697,586 590,604 519,613 479,619 469,623 436,638 412,654M1232,617 1324,587M375,685 411,655M1479,626 1509,638M1326,586 1341,581'],
  ['To‘raqo‘rg‘on ko‘chasi','5,7 km','M794,726 809,733 828,736 943,737 1048,751 1073,753 1125,749 1158,745M1374,713 1398,707 1430,696 1456,690 1470,687 1515,683 1555,683 1580,680 1613,680 1625,682 1640,683M1159,744 1258,735 1357,718 1369,717M609,743 623,738 638,734 663,729 795,725'],
  ['G‘irvonsoy ko‘chasi','4,9 km','M1182,742 1138,698 1089,682 1018,665M904,617 877,611 854,595 823,586 817,581 816,578M997,657 982,646 968,638 908,617M742,552 723,570 716,579M816,577 819,574 819,568 814,561M814,561 808,552'],
  ['Shimoliy aylanma yo‘l','4,9 km','M817,568 1239,552M1503,536 1471,543 1450,546 1366,547 1229,552'],
  ['Boburshoh ko‘chasi','4,8 km','M1745,691 2947,909'],
  ['Alisher Navoiy ko‘chasi','3,9 km','M1376,717 1673,715M1675,714 1694,712 1725,705 1743,697 1756,676 1774,660 1773,656 1764,647M1313,670 1368,713M2657,907 2718,928'],
  ['Janubiy aylanma yo‘li','3,2 km','M571,709 581,721 602,739 702,805 745,865M2660,857 2655,896 2661,929']];
const KE=$('.b-kecha'),SU=$('.b-sur'),NUR=$('.b-nur'),CHIZ=KE.querySelector('path'),CHIP=$('.b-chip'),TAB=$$('.b-tab button'),CV=KE.querySelector('canvas'),sekin=matchMedia('(prefers-reduced-motion:reduce)').matches;let bol=0,tan=-1,qol=0,kor=0;
// surat oynaga sig'masa, tanlangan joy ko'rinadigan qilib yon tomonga suriladi
let olch=1;const joyla=()=>{const w=KE.clientWidth,k=olch=Math.max(w/2400,KE.clientHeight/880),x=bol?1200:PX(TJ[tan][1],TJ[tan][2])[0];SU.style.width=2400*k+'px';SU.style.height=880*k+'px';SU.style.transform=`translateX(${Math.round(Math.min(0,Math.max(w-2400*k,w/2-x*k)))}px)`};
function tanla(i){tan=i;for(const[n,b]of[...CHIP.children].entries())b.setAttribute('aria-pressed',n==i);NUR.hidden=true;CHIZ.removeAttribute('d');joyla();
  if(bol){CHIZ.setAttribute('d',TK[i][2]);if(!sekin&&CHIZ.animate){const L=CHIZ.getTotalLength();CHIZ.animate([{strokeDasharray:`${L} ${L}`,strokeDashoffset:L},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0}],{duration:900,easing:'ease-out'})}}
  else{const p=PX(TJ[i][1],TJ[i][2]);NUR.style.left=p[0]/24+'%';NUR.style.top=p[1]/8.8+'%';NUR.classList.toggle('b-chet',p[0]<200);NUR.firstChild.textContent=TJ[i][0];void NUR.offsetWidth;NUR.hidden=false}}
function royxat(b){bol=b;TAB.forEach((t,i)=>t.setAttribute('aria-pressed',i==b));CHIP.innerHTML=(b?TK:TJ).map(t=>`<button type="button">${t[0]}${b?`<small>${t[1]}</small>`:''}</button>`).join('');tanla(0)}
TAB.forEach((t,i)=>t.onclick=()=>{qol=1;royxat(i)});CHIP.onclick=e=>{const b=e.target.closest('button');if(b){qol=1;tanla([...CHIP.children].indexOf(b))}};royxat(0);
// odam tegmaguncha joylarni o'zi birma-bir ko'rsatadi
if(!sekin)setInterval(()=>{if(kor&&!qol&&!B.ket&&!document.hidden)tanla((tan+1)%TJ.length)},3200);
// yurgan chiroqlar: har biri - hozir o'ynayotgan bitta odam. Yo'llar tepadagi kichik xaritadan olinadi
const YO=[];let YJ=0;for(const p of X.querySelectorAll('svg path'))for(const s of p.getAttribute('d').slice(1).split('M')){const P=s.trim().split(' ').map(q=>{const[a,b]=q.split(',');return[a*10-7000,b*10-2500]}),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const u=L[L.length-1];if(u>300){YJ+=u*(p.classList.contains('n')?2:1);YO.push({P,L,u,j:YJ})}}
let CH=[],soni=0,kadr=0,oxir=0;const nuqta=r=>{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d'),q=g.createRadialGradient(12,12,0,12,12,12);q.addColorStop(0,'#fff');q.addColorStop(.22,`rgba(${r},.95)`);q.addColorStop(1,`rgba(${r},0)`);g.fillStyle=q;g.fillRect(0,0,24,24);return c},OQ=nuqta('255,246,222'),QZ=nuqta('255,74,58');
function yurgiz(t){kadr=0;if(B.ket)return;if(t-oxir<30)return sur();const dt=Math.min(.1,(t-oxir)/1e3);oxir=t;const k=olch*Math.min(2,devicePixelRatio||1),c=CV.getContext('2d'),w=Math.round(2400*k);if(CV.width!=w){CV.width=w;CV.height=Math.round(880*k)}
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,CV.width,CV.height);c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='lighter';
  while(CH.length>soni)CH.pop();while(CH.length<soni){const q=Math.random()*YJ,y=YO.find(o=>o.j>=q);CH.push({y,s:Math.random()*y.u,v:(Math.random()<.5?-1:1)*(90+Math.random()*80),i:1})}
  for(const a of CH){a.s+=a.v*dt;if(a.s<0||a.s>a.y.u){const q=Math.random()*YJ;a.y=YO.find(o=>o.j>=q);a.s=Math.random()*a.y.u;a.i=1}const{P,L}=a.y;while(a.i<L.length-1&&L[a.i]<a.s)a.i++;while(a.i>1&&L[a.i-1]>a.s)a.i--;
    const p=P[a.i-1],q=P[a.i],u=(a.s-L[a.i-1])/(L[a.i]-L[a.i-1]||1),n=a.v>0?1:-1,dx=(q[0]-p[0])*n,dz=(q[1]-p[1])*n,m=Math.hypot(dx,dz)||1,o=PX(p[0]+(q[0]-p[0])*u-dz/m*9,p[1]+(q[1]-p[1])*u+dx/m*9),r=95e3/o[2]+2,f=(880-o[1])/90;if(f<=.05)continue;c.globalAlpha=Math.min(1,f);c.drawImage(dz>=0?OQ:QZ,o[0]-r/2,o[1]-r/2,r,r)}
  sur()}
const sur=()=>{if(kor&&soni&&!kadr&&!sekin&&!document.hidden)kadr=requestAnimationFrame(yurgiz)};document.addEventListener('visibilitychange',sur);
new IntersectionObserver(e=>{kor=e[e.length-1].isIntersecting;sur()},{rootMargin:'80px'}).observe(KE);addEventListener('resize',()=>{if(!B.ket)joyla()});

/* ---------- Jonli: o'ynayotganlar, Namangan vaqti va ob-havosi ---------- */
// quyosh balandligi game.js dagi quyosh() bilan bir xil hisob: o'yinda ham shu payt kun yoki tun bo'ladi
function payt(d=Date.now()){const R=Math.PI/180,n=d/864e5-10957.5,g=(357.528+.9856003*n)*R,l=(280.46+.9856474*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R,s=Math.asin(Math.sin(e)*Math.sin(l)),H=(280.46062+360.98564737*n+71.673)*R-Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),f=40.998*R,a=Math.asin(Math.sin(f)*Math.sin(s)+Math.cos(f)*Math.cos(s)*Math.cos(H))/R;return a<-4.5?'tun':a<7.5?Math.sin(H)<0?'tong':'shom':'kun'}
let hv=null;function soat(){const d=new Date(Date.now()+18e6),n=v=>String(v).padStart(2,'0'),E=$('.b-soat');E.querySelector('b').textContent=n(d.getUTCHours())+':'+n(d.getUTCMinutes());const o=hv?', '+(hv[0]==2?'qor yog‘yapti':hv[0]==1?'yomg‘ir':hv[2]>.6?'bulutli':'havo ochiq'):'';E.querySelector('span').textContent=payt()+o+'. O‘yinda ham shunday'}
soat();setInterval(()=>{if(!B.ket)soat()},5000);
function jonli(n,h){const o=$('[data-onl]');o.hidden=n<10;o.querySelector('dd').textContent=String(n).replace(/\B(?=(\d{3})+$)/g,' ');hv=Array.isArray(h)&&h.length==4?h:null;soat();soni=n<10?0:Math.min(2500,n);$('[data-nur]').hidden=!soni||sekin;sur()}
// sinov: localhost da ?bosh&son=1342&havo=0,0,.8,0
if(LOK){const q=new URLSearchParams(location.search);if(q.has('son'))jonli(+q.get('son'),(q.get('havo')||'').split(',').map(Number))}

/* ---------- Bo'limlar, mualliflar, onlayn soni ---------- */
const tinch=matchMedia('(prefers-reduced-motion:reduce)').matches;
for(const b of $$('[data-kor]'))b.onclick=()=>$('.b-'+b.dataset.kor).scrollIntoView({behavior:tinch?'auto':'smooth'});
$('[data-crd]').onclick=()=>document.getElementById('crd').showModal();
if(SERVER&&!LOK){const o=$('.b-onl'),son=async()=>{if(B.ket||document.hidden)return;try{const d=await(await fetch(SERVER.replace(/^ws/,'http'))).json(),n=d.online|0;o.hidden=n<10;o.textContent=n+' kishi o‘ynayapti';jonli(n,d.h)}catch{}};
  keyin(son);const t=setInterval(()=>B.ket?clearInterval(t):son(),30000)}

/* ---------- Windows dasturi ---------- */
// sinov: localhost da ?bosh&dastur tugmani yoqilgandek ko'rsatadi, &tizim=mac boshqa kompyuterni
const q=new URLSearchParams(location.search);
if(DASTUR.ochiq||LOK&&q.has('dastur')){const win=/Windows NT 1\d/.test(LOK&&q.get('tizim')||navigator.userAgent);
  for(const e of $$('[data-d]'))e.hidden=false;
  for(const e of $$('[data-w]')){e.hidden=!win;if(e.tagName=='A')e.href=DASTUR.url}
  for(const e of $$('[data-hajm]'))e.textContent=`${DASTUR.ver} versiya, ${DASTUR.hajm}, Windows 10 va 11`;
  for(const e of $$('[data-wyoq]'))e.hidden=win;
  const g=$('.b-ogoh');if(DASTUR.imzo)g.hidden=true;
  else g.textContent='Dastur hali rasmiy imzolanmagan, shuning uchun Windows birinchi ochilishda ogohlantirishi mumkin. Shu saytdan yuklab olgan bo‘lsangiz, «Подробнее» (More info), keyin «Выполнить в любом случае» (Run anyway) ni bosing.'}
