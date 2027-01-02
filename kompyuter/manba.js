// Yangilik qayerdan olinadi. Ro'yxat: har bir chiqarishdan keyin GitHub'dagi alohida shoxga yoziladigan royxat.json, u bo'lmasa GitHub'ning o'zidan.
// Fayllar: avval sayt, mos kelmasa (sayt hali yangilanib ulgurmagan bo'lsa) repo. Ikkalasida ham xesh tekshiriladi (nusxa.js).
import {daraxtdan} from './nusxa.js';
export const SAYT='https://namangandrive.uz',REPO='muzaffarmirzouz/namangandrive',XOM=`https://raw.githubusercontent.com/${REPO}`;
/** olish(url,{ms,eng}) -> Buffer; tarmoq xatosida yoki 200 dan boshqa javobda xato */
export const manba=(olish,{sayt=SAYT,xom=XOM,api=`https://api.github.com/repos/${REPO}/git/trees`,shox=''}={})=>{let sh=shox,kom='main';return{
  async royxat(){
    // sinov nusxasi o'z shoxidan yangilanadi. Shox yo'q bo'lsa (chiqarilgan), bundan keyin hammanikidek
    if(sh)try{const j=JSON.parse(await olish(`${api}/${encodeURIComponent(sh)}?recursive=1`,{ms:10000,eng:5e6}));return daraxtdan(j)}catch(e){if(!/^javob 404/.test(e.message))throw e;sh=''}
    try{const j=JSON.parse(await olish(`${xom}/nusxa/royxat.json?t=${Math.floor(Date.now()/6e4)}`,{ms:8000,eng:2e6}));kom=/^[0-9a-f]{40}$/.test(j?.c)?j.c:'main';return j}
    catch(e){if(e.tarmoq)throw e;kom='main';const j=JSON.parse(await olish(`${api}/main?recursive=1`,{ms:10000,eng:5e6}));if(j.truncated)throw new Error('ro‘yxat chala');return daraxtdan(j)}},
  fayl:(p,x,i)=>{const u=p.split('/').map(encodeURIComponent).join('/');return olish(sh?`${xom}/${sh}/${u}?x=${x.slice(0,8)}`:i%2?`${xom}/${kom}/${u}?x=${x.slice(0,8)}`:`${sayt}/${u}?x=${x.slice(0,8)}`,{ms:60000,eng:61e6})}}};
