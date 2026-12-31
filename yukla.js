// Rasm va shakllarni oldindan videokartaga o'tkazish: burilganda yoki yangi ko'chaga kirganda o'yin to'xtab qolmasligi uchun.
// O'yinchiga yaqinidan boshlab, bo'sh vaqtda birma-bir. Uzoqdagi hali tayyor bo'lmagan bino bir lahza keyin ko'rinadi.
import * as T from 'three';
const KL=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','alphaMap','bumpMap','aoMap'];
export function yuklovchi({ren,SM,LZT,touch,hammasi,chegara}){const Q=[],W0=new T.Scene,cam=new T.PerspectiveCamera,rt=new T.WebGLRenderTarget(1,1);let X=0,Z=0,i=0,mb=0,lz=0;W0.matrixWorldAutoUpdate=false;W0.overrideMaterial=new T.MeshBasicMaterial({colorWrite:false,depthTest:false,depthWrite:false});
  for(const s of SM){const L=[];for(const m of[s.o.material].flat())if(m)for(const k of KL){const t=m[k];if(t&&t.lzc&&!L.includes(t))L.push(t)}s.tx=L.length?L:null;if(!s.o._mb)Q.push(s)}
  const joy=s=>{const e=s.o.matrixWorld.elements;let x=e[12],z=e[14],q=1;if(s.c){const c=s.c;q=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));x+=e[0]*c.x+e[4]*c.y+e[8]*c.z;z+=e[2]*c.x+e[6]*c.y+e[10]*c.z}return Math.hypot(x-X,z-Z)-s.r*q};
  // shakllar bir pikselli ko'rinmas rasmga chiziladi: uchlari videokartaga o'tadi
  const isit=L=>{const K=L.map(o=>[o.frustumCulled,o.layers.mask,o.children,o.visible]);for(const o of L){o.frustumCulled=false;o.layers.mask=1;o.children=[];o.visible=true}W0.children=L;const r=ren.getRenderTarget();ren.setRenderTarget(rt);try{ren.render(W0,cam)}finally{L.forEach((o,j)=>{[o.frustumCulled,o.layers.mask,o.children,o.visible]=K[j]});W0.children=[];ren.setRenderTarget(r)}};
  const rasm=t=>{if(t._tay||!(t.version>0))return 0;const c=t.lzc;ren.initTexture(t);t._tay=1;if(t.nus)return 1;mb+=(c.width*c.s)*(c.height*c.s)*5.3e-6;return 1};
  const Y={get mb(){return mb},Q,
    markaz(x,z){X=x;Z=z;for(const s of Q)s._d=joy(s);Q.sort((a,b)=>a._d-b._d);i=0},
    get uzoq(){return Math.hypot},
    // R metr ichidagilar tayyorlanadi; bir chaqiruvda ko'pi bilan ms millisoniya. true: ish qoldi
    qadam(ms,R=1e9,son=1e9){const t0=performance.now();let n=0;const G=[];while(i<Q.length){const s=Q[i];if(s._d>R||!hammasi&&mb>chegara()&&s._d>250)break;let k=0;if(s.tx)for(const t of s.tx)if(!t._tay){k+=rasm(t);if(performance.now()-t0>ms||n+k>=son)break}n+=k;if(s.tx&&s.tx.some(t=>!t._tay&&t.version>0)){if(G.length)isit(G);return true}
        if(!s._yu){s._yu=1;if(s.o.isMesh&&s.o.geometry.attributes.position){G.push(s.o);if(G.length>=(son<9?6:24)){isit(G.splice(0));n++}}}i++;if(performance.now()-t0>ms||n>=son){if(G.length)isit(G);return true}}
      if(G.length)isit(G);
      // sahnaga bog'lanmagan rasmlar (mashina, belgi)
      if(hammasi&&i>=Q.length)while(lz<LZT.length){if(rasm(LZT[lz++])&&(performance.now()-t0>ms||++n>=son))return true}
      return false}};
  return Y}
export const tayyor=L=>{for(const t of L)if(!t._tay&&t.version>0)return false;return true};
