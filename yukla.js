// Rasm va shakllarni oldindan videokartaga o'tkazish: burilganda yoki yangi ko'chaga kirganda o'yin to'xtab qolmasligi uchun.
// O'yinchiga yaqinidan boshlab, bo'sh vaqtda birma-bir. Uzoqdagi hali tayyor bo'lmagan bino bir lahza keyin ko'rinadi.
import * as T from 'three';
import {SIQ,ochil,vaqtincha} from './siq.js';
const KL=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','alphaMap','bumpMap','aoMap'];
export function yuklovchi({ren,SM,LZT,touch,hammasi,chegara,lod}){const Q=[],W0=new T.Scene,cam=new T.PerspectiveCamera,rt=new T.WebGLRenderTarget(1,1);let X=0,Z=0,i=0,mb=0,lz=0;W0.matrixWorldAutoUpdate=false;W0.overrideMaterial=new T.MeshBasicMaterial({colorWrite:false,depthTest:false,depthWrite:false});
  for(const s of SM){const L=[];for(const m of[s.o.material].flat())if(m)for(const k of KL){const t=m[k];if(t&&t.lzc&&!L.includes(t))L.push(t)}s.tx=L.length?L:null;if(!s.o._mb)Q.push(s)}
  const joy=s=>{const e=s.o.matrixWorld.elements;let x=e[12],z=e[14],q=1;if(s.c){const c=s.c;q=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));x+=e[0]*c.x+e[4]*c.y+e[8]*c.z;z+=e[2]*c.x+e[6]*c.y+e[10]*c.z}return Math.hypot(x-X,z-Z)-s.r*q};
  // shakllar bir pikselli ko'rinmas rasmga chiziladi: uchlari videokartaga o'tadi
  const isit=L=>{const K=L.map(o=>[o.frustumCulled,o.layers.mask,o.children,o.visible]);for(const o of L){o.frustumCulled=false;o.layers.mask=1;o.children=[];o.visible=true}W0.children=L;const r=ren.getRenderTarget();ren.setRenderTarget(rt);try{ren.render(W0,cam)}finally{L.forEach((o,j)=>{[o.frustumCulled,o.layers.mask,o.children,o.visible]=K[j]});W0.children=[];ren.setRenderTarget(r)}};
  const rasm=t=>{if(t._tay||!(t.version>0))return 0;const c=t.lzc;ren.initTexture(t);t._tay=1;if(t.nus)return 1;mb+=(c.width*c.s)*(c.height*c.s)*5.3e-6;return 1};
  // Telefonda xotira o'sib ketmasin: chegaradan oshsa, eng uzoqdagi binolarning rasmlari videokartadan bo'shatiladi. O'yinchi qaytib borsa, ular
  // odatdagidek oldindan qayta chiziladi. Mashina, odam va shu kabi umumiy narsalarning rasmiga tegilmaydi
  let O_=null;const boshat=(min=650)=>{if(!touch)return 0;if(!O_){O_=new Set;for(const s of SM)O_.add(s.o)}const G=new Map,B=chegara();let jami=0;
    for(const s of SM)if(s.tx){const d=s._d??0;for(const t of s.tx){let g=G.get(t.lzc);if(!g)G.set(t.lzc,g={d:1e9,t:new Set,mb:0});g.d=Math.min(g.d,d);g.t.add(t)}}
    for(const[c,g]of G){for(const t of g.t)if(t._tay)g.bor=1;if(g.bor){g.mb=c.width*c.s*c.height*c.s*5.3e-6;jami+=g.mb}}mb=jami;if(jami<=B)return 0;
    let L=[...G.values()].filter(g=>g.bor&&g.d>min);if(!L.length)return 0;const kr=new Set;let R=SM[0].o;while(R.parent)R=R.parent;R.traverse(o=>{if(o.material&&!O_.has(o))for(const m of[o.material].flat())for(const k of KL)if(m[k]?.lzc)kr.add(m[k].lzc)});
    let n=0;for(const g of L.sort((a,b)=>b.d-a.d)){if(mb<=B*.85)break;const T_=[...g.t];if(kr.has(T_[0].lzc))continue;for(const t of T_){t.dispose();t._tay=0}mb-=g.mb;n++}return n};
  // iPhone: shakllar ham xuddi shunday. Ilgari borilgan hamma joyning shakllari videokartada to'planib borardi va telefon oxiri tasvirni tortib olardi.
  // Bitta massivni bir necha shakl bo'lishsa, ular birga bo'shatiladi; ro'yxatda yo'q narsa (mashina, yo'l, odam) ishlatadiganiga tegilmaydi
  let SG=null;const sgTuz=()=>{const A=new Map,K=new Set,M=new Map,at=G=>G.index?[...Object.values(G.attributes),G.index]:Object.values(G.attributes),bor=new Set(SM.map(s=>s.o));let R=SM[0].o;while(R.parent)R=R.parent;
    const og=new Map,top=G=>{let r=G;while(og.get(r)!==r)r=og.get(r);og.set(G,r);return r};
    R.traverse(o=>{const G=o.geometry;if(!G)return;if(!og.has(G)){og.set(G,G);for(const a of at(G)){const b=A.get(a);if(b)og.set(top(G),top(b));else A.set(a,G);if(a.isInterleavedBufferAttribute||a.usage!==T.StaticDrawUsage||!a.array&&a._k!==0)K.add(G)}}if(!bor.has(o)||lod?.has(o))K.add(G)});
    for(const s of SM){const G=s.o.geometry;if(!G||!og.has(G))continue;const k=top(G);let g=M.get(k);if(!g)M.set(k,g={S:[],G:new Set});g.S.push(s);g.G.add(G)}
    for(const G of K)if(og.has(G))M.delete(top(G));SG=[...M.values()]};
  const boshatS=(min=700,son=160)=>{if(!SIQ)return 0;if(!SG)sgTuz();let n=0;for(const g of SG){let yu=0,uz=1;for(const s of g.S){if(s._yu)yu=1;if(!(s._d>min)||s.o.layers.mask){uz=0;break}}if(!yu||!uz)continue;for(const G of g.G)vaqtincha(G);for(const s of g.S)s._yu=0;if(++n>=son)break}return n};
  const Y={get mb(){return mb},Q,boshat,boshatS,
    // tasvir yo'qolib qaytgan: videokartada hech narsa yo'q, hammasi boshidan o'tkaziladi
    qayta(){for(const t of LZT)t._tay=0;for(const s of Q)s._yu=0;mb=lz=i=0},
    markaz(x,z){X=x;Z=z;for(const s of Q)s._d=joy(s);Q.sort((a,b)=>a._d-b._d);i=0},
    get uzoq(){return Math.hypot},
    // R metr ichidagilar tayyorlanadi; bir chaqiruvda ko'pi bilan ms millisoniya. true: ish qoldi
    qadam(ms,R=1e9,son=1e9){const t0=performance.now();let n=0;const G=[];while(i<Q.length){const s=Q[i];if(s._d>R||!hammasi&&mb>chegara()&&s._d>250)break;let k=0;if(s.tx)for(const t of s.tx)if(!t._tay){k+=rasm(t);if(performance.now()-t0>ms||n+k>=son)break}n+=k;if(s.tx&&s.tx.some(t=>!t._tay&&t.version>0)){if(G.length)isit(G);return true}
        if(!s._yu){if(SIQ&&s.o.isMesh&&ochil(s.o.geometry,t0,ms)){if(G.length)isit(G);return true}s._yu=1;if(s.o.isMesh&&s.o.geometry.attributes.position){G.push(s.o);if(G.length>=(son<9?6:24)){isit(G.splice(0));n++}}}i++;if(performance.now()-t0>ms||n>=son){if(G.length)isit(G);return true}}
      if(G.length)isit(G);
      // sahnaga bog'lanmagan rasmlar (mashina, belgi)
      if(hammasi&&i>=Q.length)while(lz<LZT.length){if(rasm(LZT[lz++])&&(performance.now()-t0>ms||++n>=son))return true}
      return false}};
  return Y}
export const tayyor=L=>{for(const t of L)if(!t._tay&&t.version>0)return false;return true};
