// Bosh sahifadagi garaj rasmlari (rasm/bosh/m*.webp): qora ko'rinish + rang ulushi, index.html dagi RASM.mash bilan bir xil hisob. Repo ildizida: node yasa/bosh_mashina.mjs (sharp kerak)
import sharp from 'sharp';const D='rasm/',F=[[.973,.968,.955],[.859,.131,.239],[0,.184,.401],[.019,.019,.023],[.583,.019,0],[.728,.744,.756]];
for(const[i,c]of[[13,0],[14,1],[3,0],[0,2],[5,5],[18,1],[17,3],[1,4],[4,5],[8,0],[7,1],[6,2],[2,0]]){
 const k=sharp(D+`m${i}_k.webp`).ensureAlpha(),{width:w,height:h}=await k.metadata(),K=await k.raw().toBuffer(),d=await sharp(D+`m${i}_d.webp`).resize(w,h,{fit:'fill'}).removeAlpha().raw().toBuffer(),f=F[c],O=Buffer.alloc(w*h*4);
 for(let p=0;p<w*h;p++){for(let q=0;q<3;q++)O[p*4+q]=Math.min(255,K[p*4+q]+d[p*3+q]*f[q]);O[p*4+3]=K[p*4+3]}
 const r=await sharp(O,{raw:{width:w,height:h,channels:4}}).extract({left:0,top:Math.round(h*.16),width:w,height:h-Math.round(h*.16)}).resize(640).webp({quality:80,alphaQuality:70,effort:6}).toFile(D+`bosh/m${i}.webp`);console.log(i,r.width,r.height,r.size)}
