const $=i=>document.getElementById(i),mb=n=>(n/1e6).toFixed(n<1e7?1:0);let tur='';
KUT.hol(h=>{$('m').textContent=h.x||(h.jami?`Yangilik yuklanmoqda: ${mb(h.bor)} / ${mb(h.jami)} MB`:h.m||'Ochilmoqda…');$('y').hidden=!h.jami;if(h.jami)$('f').style.width=Math.round(h.bor/h.jami*100)+'%';tur=h.x?'chiq':'eski';$('b').hidden=!h.tugma;$('b').textContent=h.x?'Yopish':'Hozircha yangiliksiz ochish'});
$('b').onclick=()=>tur=='chiq'?KUT.chiq():KUT.eski();
