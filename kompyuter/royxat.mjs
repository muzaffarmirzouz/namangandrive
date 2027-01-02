// Saytning hozirgi fayllari ro'yxati (.github/workflows/nusxa.yml ishlatadi): node royxat.mjs <sayt papkasi> <chiqish fayli>
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {kerakmi,royxatmi} from './nusxa.js';
const[sayt,chiq]=process.argv.slice(2),git=(...a)=>execFileSync('git',['-C',sayt,...a],{maxBuffer:1<<28}).toString(),c=git('rev-parse','HEAD').trim();
const f=Object.fromEntries(git('ls-tree','-r','-l','-z','HEAD').split('\0').map(l=>/^(\d+) blob ([0-9a-f]{40}) +(\d+)\t([^]+)$/.exec(l)).filter(m=>m&&m[1]!='120000'&&kerakmi(m[4])).map(m=>[m[4],[m[2],+m[3]]]));
const r={v:1,c,f};if(!royxatmi(r))throw new Error('ro‘yxat noto‘g‘ri chiqdi');fs.writeFileSync(chiq,JSON.stringify(r));console.log(Object.keys(f).length+' ta fayl, '+c.slice(0,7));
