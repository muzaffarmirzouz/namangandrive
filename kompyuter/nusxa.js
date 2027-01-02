// O'yinning diskdagi to'liq nusxasi. Dastur saytni internetdan emas, shu nusxadan ochadi, shuning uchun internetsiz ham ishlaydi.
// Yangilanish: saytdagi fayllar ro'yxati (nomi, xeshi, hajmi) olinadi, faqat o'zgargan fayllar yuklanadi, har birining xeshi tekshiriladi.
// Hammasi joyiga tushgandan keyingina yangi ro'yxat kuchga kiradi: yarim kelgan yangilik hech qachon ochilmaydi, eski va yangi fayl aralashmaydi.
//
// Joylashuvi:  asos/royxat.json, asos/f/...  - dastur bilan birga kelgan nusxa (faqat o'qiladi)
//              joy/royxat.json               - hozirgi nusxa ro'yxati
//              joy/oldingi.json              - undan oldingisi (yangisi ochilmasa, shunga qaytiladi)
//              joy/b/<xesh>                  - yuklangan fayllar, nomi xeshining o'zi
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

const ENGKATTA=60e6,ENGKOP=6000,JAMI=900e6;
/** git hisoblaydigan xesh: ro'yxatni GitHub'ning o'zi beradi, alohida hisoblash shart emas */
export const xesh=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
/** Reponing o'yinga kerak bo'lmagan qismi nusxaga kirmaydi */
export const kerakmi=p=>!/^(yasa|kompyuter|\.github|\.git)\//.test(p)&&!/^(\.[^/]*|CNAME|README\.md|robots\.txt|sitemap\.xml|[0-9a-f]{32}\.txt|(google|yandex_)[^/]*\.html)$/.test(p);
const yolmi=p=>typeof p=='string'&&p.length<200&&/^[\w@+-][\w@+. -]*(\/[\w@+-][\w@+. -]*)*$/.test(p)&&!p.includes('..');
/** Ro'yxat to'g'rimi: buzuq yoki chala ro'yxat qabul qilinmaydi */
export function royxatmi(r){
  if(!r||r.v!==1||typeof r.c!='string'||!/^[0-9a-f]{40}$/.test(r.c)||!r.f||typeof r.f!='object'||Array.isArray(r.f))return false;
  const L=Object.entries(r.f);if(L.length<20||L.length>ENGKOP||!r.f['index.html']||!r.f['game.js'])return false;let j=0;
  for(const[p,q]of L){if(!yolmi(p)||!Array.isArray(q)||!/^[0-9a-f]{40}$/.test(q[0])||!Number.isSafeInteger(q[1])||q[1]<0||q[1]>ENGKATTA)return false;j+=q[1]}
  return j<JAMI}
/** GitHub'ning daraxt javobidan ro'yxat */
export const daraxtdan=(j,c=j?.sha)=>({v:1,c,f:Object.fromEntries((j?.tree||[]).filter(x=>x.type=='blob'&&x.mode!='120000'&&kerakmi(x.path)).map(x=>[x.path,[x.sha,x.size]]))});

const oqi=f=>{try{const r=JSON.parse(fs.readFileSync(f,'utf8'));return royxatmi(r)?r:null}catch{return null}};
const yoz=async(f,b)=>{const t=`${f}.${process.pid}.tmp`,h=await fsp.open(t,'w');try{await h.writeFile(b);await h.sync()}finally{await h.close()}
  // Windows'da antivirus faylni bir lahza ushlab turishi mumkin
  for(let i=0;;i++)try{await fsp.rename(t,f);return}catch(e){if(i>8||!['EPERM','EBUSY','EACCES'].includes(e.code)){await fsp.rm(t,{force:true}).catch(()=>{});throw e}await new Promise(r=>setTimeout(r,60*(i+1)))}};

/** manba: {royxat():Promise<ro'yxat>, fayl(yo'l,xesh,urinish):Promise<Buffer>} */
export class Nusxa{
  constructor({asos,joy,manba,parallel=6}){this.asosP=asos;this.joyP=joy;this.manba=manba;this.parallel=parallel;this.bp=path.join(joy,'b');fs.mkdirSync(this.bp,{recursive:true});
    this.asos=oqi(path.join(asos,'royxat.json'));this.A=new Map;if(this.asos)for(const[p,[x]]of Object.entries(this.asos.f))this.A.set(x,path.join(asos,'f',...p.split('/')));
    this.holP=path.join(joy,'hol.json');try{this.hol=JSON.parse(fs.readFileSync(this.holP,'utf8'))||{}}catch{this.hol={}}
    this.faol=null;this.ish=null;this.tanla()}
  /** xeshi x bo'lgan fayl diskda qayerda: {f, n: hajmi} */
  top(x,n){for(const f of[path.join(this.bp,x),this.A.get(x)])if(f)try{const s=fs.statSync(f);if(s.isFile()&&s.size===n)return f}catch{}return null}
  toliq(r){return!!r&&Object.values(r.f).every(([x,n])=>this.top(x,n))}
  /** Hozir ochiladigan nusxa: eng yangi to'liq nusxa. Sahifa ochilgandan keyin u qayta ochilguncha almashmaydi */
  tanla(){const h=this.hol,L=[oqi(path.join(this.joyP,'royxat.json')),oqi(path.join(this.joyP,'oldingi.json'))].filter(Boolean);
    // dasturning yangisi o'rnatilgan bo'lsa, ichidagi nusxa yuklanganidan yangiroq bo'lishi mumkin
    if(this.asos)L.push(this.asos);L.sort((a,b)=>(b.t||0)-(a.t||0));
    this.faol=L.find(r=>r.c!==h.yomon&&this.toliq(r))||L.find(r=>this.toliq(r))||null;return this.faol}
  holYoz(o){Object.assign(this.hol,o);try{fs.writeFileSync(this.holP,JSON.stringify(this.hol))}catch{}}
  /** Ochilish boshlandi. Yangi nusxa ketma-ket ikki marta ochilmay qolsa, oldingisiga qaytiladi va o'sha nusxa boshqa ochilmaydi */
  ochila(){const r=this.faol;if(!r)return;if(this.hol.yaxshi===r.c)return;const n=this.hol.sinov===r.c?(this.hol.n|0):0;if(n>=2&&this.hol.yaxshi&&this.hol.yaxshi!==r.c){this.holYoz({yomon:r.c,sinov:'',n:0});this.tanla();return}this.holYoz({sinov:r.c,n})}
  /** O'yin ochilmadi deb hisoblanadi: sahifaning o'zi aytgan yoki juda uzoq ochilmagan */
  ochilmadi(){const r=this.faol;if(r&&this.hol.yaxshi!==r.c)this.holYoz({sinov:r.c,n:(this.hol.sinov===r.c?this.hol.n|0:0)+1})}
  ochildi(){const r=this.faol;if(r&&this.hol.yaxshi!==r.c)this.holYoz({yaxshi:r.c,sinov:'',n:0})}
  /** Sahifa so'ragan fayl: {f: diskdagi joyi, n: hajmi} yoki null */
  fayl(p){const q=this.faol&&Object.hasOwn(this.faol.f,p)?this.faol.f[p]:null;if(!q)return null;const f=this.top(q[0],q[1]);return f?{f,n:q[1],x:q[0]}:null}
  /** Yangilik bormi: {r, kerak:[[yo'l,xesh,hajm]], hajm} yoki null */
  async tekshir(){const r=await this.manba.royxat();if(!royxatmi(r))throw new Error('ro‘yxat noto‘g‘ri');const h=oqi(path.join(this.joyP,'royxat.json')),eng=[h,this.asos].filter(Boolean).sort((a,b)=>(b.t||0)-(a.t||0))[0];
    const bir=(a,b)=>!!a&&Object.keys(a.f).length===Object.keys(b.f).length&&Object.entries(b.f).every(([p,q])=>a.f[p]?.[0]===q[0]);
    if(bir(eng,r)&&this.toliq(eng))return null;if(r.c===this.hol.yomon)return null;
    const bor=new Set,kerak=[];let hajm=0;for(const[p,[x,n]]of Object.entries(r.f)){if(bor.has(x)||this.top(x,n))continue;bor.add(x);kerak.push([p,x,n]);hajm+=n}return{r,kerak,hajm}}
  /** Kerakli fayllarni yuklaydi va hammasi tayyor bo'lgach ro'yxatni almashtiradi. f(olingan, jami) */
  yukla(y,f=()=>{},signal){return this.ish||=this._yukla(y,f,signal).finally(()=>{this.ish=null})}
  async _yukla({r,kerak,hajm},f,signal){const Q=[...kerak].sort((a,b)=>b[2]-a[2]);let bor=0,xato=null;f(0,hajm);
    const bir=async([p,x,n])=>{let e0;for(let i=0;i<4;i++){if(signal?.aborted)throw new Error('to‘xtatildi');try{const b=await this.manba.fayl(p,x,i);if(b.length!==n||xesh(b)!==x)throw new Error('xeshi mos emas: '+p);await yoz(path.join(this.bp,x),b);bor+=n;f(bor,hajm);return}catch(e){e0=e;if(['ENOSPC','EROFS'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,400*2**i))}}throw e0};
    await Promise.all(Array.from({length:this.parallel},async()=>{while(Q.length&&!xato)try{await bir(Q.shift())}catch(e){xato||=e}}));if(xato)throw xato;
    if(!this.toliq(r))throw new Error('nusxa to‘liq emas');
    const jp=path.join(this.joyP,'royxat.json'),h=oqi(jp);if(h&&this.toliq(h))await yoz(path.join(this.joyP,'oldingi.json'),JSON.stringify(h));
    // kompyuter soati orqada bo'lsa ham, yuklangan nusxa oldingilaridan yangi hisoblanadi
    await yoz(jp,JSON.stringify({v:1,c:r.c,t:Math.max(Date.now(),(this.asos?.t||0)+1,(h?.t||0)+1),f:r.f}));return true}
  /** Hech bir nusxaga kerak bo'lmagan fayllar o'chiriladi. Faqat dastur ochilishida, yuklash boshlanmasdan */
  async tozala(){if(this.ish)return 0;const K=new Set;for(const r of[oqi(path.join(this.joyP,'royxat.json')),oqi(path.join(this.joyP,'oldingi.json')),this.faol])if(r)for(const[x]of Object.values(r.f))K.add(x);
    let n=0;for(const q of await fsp.readdir(this.bp).catch(()=>[]))if(!K.has(q)){await fsp.rm(path.join(this.bp,q),{force:true}).catch(()=>{});n++}return n}
}
