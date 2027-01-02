// «Eng yuqori» sifat: kuchli videokartasi bor kompyuter uchun. Telefonda hech qachon yoqilmaydi, boshqa darajalarda bu fayl hech narsani o'zgartirmaydi.
// Nimalar qo'shiladi: ekran o'lchamidan yuqori aniqlikda chizish, uzoqqacha tushadigan ikkinchi soya xaritasi, uzoqroq ko'rinish, ko'proq mashina va odam,
// aniqroq devor va yozuv rasmlari, aniqroq burchak soyasi va ho'l yo'l aksi, mashina bo'yog'ida atrofning haqiqiy aksi.
// Xarita o'zgarmaydi: faqat bor narsa aniqroq va uzoqdan ko'rinadi.
import * as T from 'three';
export const Y3=(()=>{try{return typeof matchMedia!='undefined'&&!matchMedia('(pointer:coarse)').matches&&JSON.parse(localStorage.getItem('namangandrive')||'{}').q===3}catch{return false}})();
// ekran nuqtasiga nechta chizilgan nuqta: 1.5 gacha, lekin jami 8,3 million nuqtadan (4K) oshmaydi
export const zich=(dp,w,h)=>Math.max(1,Math.min(Math.max(dp,1.5),Math.sqrt(83e5/Math.max(1,w*h))));
// devor, peshtoq va yozuv rasmlari ikki baravar aniq chiziladi. Nuqtalab o'qiladigan rasmlar o'z o'lchamida qoladi
export const rasmK=(w,h,f)=>Y3&&f&&w*h<=524288&&!/ImageData|keskin\(|\.filter/.test(f+'')?2:1;

/* ---- Ikkinchi, uzoq soya: yaqin xarita (62 m) tugagan joydan 250 metrgacha ----
   Ikkinchi yo'nalishli chiroq yorug'lik bermaydi, faqat soya xaritasini beradi. Birinchi chiroqning soyasi chetiga borib, shunga silliq o'tadi */
if(Y3){const K=T.ShaderChunk,k='lights_fragment_begin',a=K[k].indexOf('directionalLightShadow = directionalLightShadows[ i ];'),b=K[k].lastIndexOf('#if',a),e=K[k].indexOf('RE_Direct(',a),o=K[k].indexOf(';',e)+1;
  if(a>0&&b>0&&e>0){const eski=K[k].slice(b,e),chiz=K[k].slice(e,o),s=i=>`getShadow( directionalShadowMap[ ${i} ], directionalLightShadows[ ${i} ].shadowMapSize, directionalLightShadows[ ${i} ].shadowIntensity, directionalLightShadows[ ${i} ].shadowBias, directionalLightShadows[ ${i} ].shadowRadius, vDirectionalShadowCoord[ ${i} ] )`;
    K[k]=K[k].slice(0,b)+`#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2 && UNROLLED_LOOP_INDEX == 0
		if ( directLight.visible && receiveShadow ) { vec2 cS = abs( vDirectionalShadowCoord[ 0 ].xy / vDirectionalShadowCoord[ 0 ].w - .5 ); float kS = smoothstep( .43, .495, max( cS.x, cS.y ) ); float sS = 1.;
			if ( kS < 1. ) sS = ${s(0)}; if ( kS > 0. ) sS = mix( sS, ${s(1)}, kS ); directLight.color *= sS; }
		${chiz}
		#elif defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2 && UNROLLED_LOOP_INDEX == 1
		#else
		${eski}${chiz}
		#endif
`+K[k].slice(o)}}
const X=new T.Vector3,Y=new T.Vector3,UP=new T.Vector3(0,1,0);
// soya xaritasi faqat butun nuqtaga siljiydi: haydaganda soya cheti qimirlab turmaydi. TH - yer balandligi (hookRender uni keyin qo'shadi)
export function butunla(l,V,olcham,TH){const p=l.target.position,h=TH(p.x,p.z),t=olcham*2/l.shadow.mapSize.x;X.crossVectors(UP,V).normalize();Y.crossVectors(V,X);const a=p.x*X.x+(p.y+h)*X.y+p.z*X.z,b=p.x*Y.x+(p.y+h)*Y.y+p.z*Y.z;p.addScaledVector(X,Math.round(a/t)*t-a).addScaledVector(Y,Math.round(b/t)*t-b)}
export function uzoqSoya(scene,R=250){const l=new T.DirectionalLight(0x000000,0),s=l.shadow,c=s.camera;l.castShadow=true;s.mapSize.set(4096,4096);c.left=c.bottom=-R;c.right=c.top=R;c.near=20;c.far=1100;s.bias=-.0006;s.normalBias=.22;s.autoUpdate=false;scene.add(l,l.target);let n=0;
  return{l,R,
    // (x,z) - o'yinchi, h - qaragan tomoni. Uzoqdagi soya har uchinchi kadrda yangilanadi: farqi sezilmaydi
    qoy(x,z,h,V,TH){if(n++%3)return;l.target.position.set(x+Math.cos(h)*170,0,z+Math.sin(h)*170);butunla(l,V,R,TH);l.position.copy(l.target.position).addScaledVector(V,520);s.needsUpdate=true},
    // chiroqni olib tashlash hamma dasturni qayta tayyorlashga majbur qiladi va o'yin to'xtab qoladi, shuning uchun u qoladi, faqat xaritasi kichrayib, soyasi so'nadi
    ochir(){s.intensity=0;s.map?.dispose();s.map=null;s.mapSize.set(16,16);l.position.y+=5e3;l.target.position.y+=5e3;s.needsUpdate=true;this.qoy=()=>{}}}}

/* ---- Mashina bo'yog'idagi aks: atrofdagi binolar, daraxtlar va osmon haqiqatan chiziladi ----
   Har uchinchi kadrda kubning bitta tomoni yangilanadi, olti tomoni to'lgach aks almashadi */
export function makeAks3({ren,scene,pm,GR}){const rt=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:false}),cc=new T.CubeCamera(.7,280,rt);cc.coordinateSystem=ren.coordinateSystem;cc.updateCoordinateSystem();
  let n=0,i=0,env=null,eski=null,M=[],ochiq=true;const hid=[];
  const yech=()=>{for(const[m,k]of M){m.envMap=null;m.envMapIntensity=k}M=[];eski=null};
  const kiy=car=>{yech();eski=car;const S=new Set;car.traverse(o=>{if(o.isMesh)for(const m of[o.material].flat())if(m.isMeshStandardMaterial&&!m.transparent&&!m.map&&(m.roughness<.5||m.metalness>.3)&&m.envMap===null)S.add(m)});for(const m of S){M.push([m,m.envMapIntensity]);m.envMap=env.texture}};
  return{yech,ochir(){ochiq=false;yech();rt.dispose();env?.dispose();env=null},
    tick(car,bor,kuch){if(!ochiq)return;if(!bor){if(M.length)yech();return}
      if(env&&eski!==car)kiy(car);for(const[m]of M)m.envMapIntensity=kuch;if(n++%3)return;
      const p=car.position;cc.position.set(p.x,p.y+1,p.z);cc.updateMatrixWorld(true);hid.length=0;for(const g of GR)if(g.o.visible&&Math.hypot(g.x-p.x,g.z-p.z)-g.r>190){g.o.visible=false;hid.push(g.o)}
      const a0=ren.shadowMap.autoUpdate,r0=ren.getRenderTarget(),v=car.visible;ren.shadowMap.autoUpdate=false;car.visible=false;
      try{ren.setRenderTarget(rt,i);ren.render(scene,cc.children[i])}finally{ren.setRenderTarget(r0);ren.shadowMap.autoUpdate=a0;car.visible=v;for(const o of hid)o.visible=true}
      if(++i>5){i=0;env=pm.fromCubemap(rt.texture,env)}}}}
