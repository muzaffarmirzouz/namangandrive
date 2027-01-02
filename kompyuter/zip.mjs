// O'rnatgichni zip ichiga soladi: yuklab olishda .exe nomi .bin ga aylanib qolsa ham, zip ichidagi fayl nomi o'zgarmaydi
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const D=import.meta.dirname,ch=path.join(D,'chiqish'),v=JSON.parse(fs.readFileSync(path.join(D,'package.json'))).version,t=path.join(ch,'zip'),z=path.join(ch,`NamanganDrive-${v}-ornatish.zip`),e='NamanganDrive-ornatish.exe';
fs.rmSync(t,{recursive:true,force:true});fs.mkdirSync(t);fs.copyFileSync(path.join(ch,`NamanganDrive-${v}-ornatish.exe`),path.join(t,e));
fs.copyFileSync(path.join(D,'ornatgich','OQING.txt'),path.join(t,'OQING.txt'));fs.rmSync(z,{force:true});
process.platform=='win32'?execFileSync(path.join(process.env.SystemRoot,'System32','tar.exe'),['-a','-c','-f',z,'-C',t,e,'OQING.txt'],{stdio:'inherit'}):execFileSync('zip',['-q','-X','-1',z,e,'OQING.txt'],{cwd:t,stdio:'inherit'});
fs.rmSync(t,{recursive:true,force:true});
