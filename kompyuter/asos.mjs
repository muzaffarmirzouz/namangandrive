// Dastur ichiga qo'yiladigan boshlang'ich nusxani yig'adi: node asos.mjs <sayt papkasi> <chiqish papkasi> [shox]
// shox: sinov nusxasi uchun. Berilsa, dastur yangilikni main emas, shu shoxdan oladi; shox o'chirilgach, o'zi main ga o'tadi
// Fayllar ro'yxati git'dan olinadi, shuning uchun repoda bo'lmagan narsa ichiga tushib qolmaydi.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {kerakmi,royxatmi,xesh} from './nusxa.js';
const[sayt,chiq]=process.argv.slice(2,4).map(p=>path.resolve(p)),shox=process.argv[4]||'';
const git=(...a)=>execFileSync('git',['-C',sayt,...a],{maxBuffer:1<<28});
const c=git('rev-parse','HEAD').toString().trim(),t=+git('log','-1','--format=%ct').toString()*1000,f={};
fs.rmSync(path.join(chiq,'f'),{recursive:true,force:true});
const L=git('ls-tree','-r','-l','-z','HEAD').toString().split('\0').map(l=>/^(\d+) blob ([0-9a-f]{40}) +(\d+)\t([^]+)$/.exec(l)).filter(m=>m&&m[1]!='120000'&&kerakmi(m[4]));
// hamma fayl bitta so'rovda olinadi: "<xesh> blob <hajm>\n<mazmuni>\n"
const B=execFileSync('git',['-C',sayt,'cat-file','--batch'],{input:L.map(m=>m[2]).join('\n')+'\n',maxBuffer:1<<30});let i=0;
for(const m of L){const e=B.indexOf(10,i),n=+B.toString('latin1',i,e).split(' ')[2],b=B.subarray(e+1,e+1+n);i=e+n+2;if(xesh(b)!==m[2])throw new Error('xesh: '+m[4]);
  const q=path.join(chiq,'f',...m[4].split('/'));fs.mkdirSync(path.dirname(q),{recursive:true});fs.writeFileSync(q,b);f[m[4]]=[m[2],n]}
const r={v:1,c,t,f,...(shox?{shox}:{})};if(!royxatmi(r))throw new Error('ro‘yxat noto‘g‘ri chiqdi');fs.writeFileSync(path.join(chiq,'royxat.json'),JSON.stringify(r));
console.log(`${Object.keys(f).length} ta fayl, ${(Object.values(f).reduce((j,q)=>j+q[1],0)/1e6).toFixed(1)} MB, ${c.slice(0,7)}`);
