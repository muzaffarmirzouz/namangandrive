// Kirish mumkin bo'lgan joylar: yerda yonib turadigan halqa, tepasida suzib turgan yumaloq belgi
import * as T from 'three';
import {HW} from './relyef.js';
import {cv,tex,clamp} from './util.js';
const IK={
  gul(g){g.lineWidth=8;for(let i=0;i<6;i++){const a=i*Math.PI/3;g.beginPath();g.ellipse(Math.cos(a)*19,-22+Math.sin(a)*19,14,10,a,0,7);g.fill()}g.save();g.fillStyle='#e8384a';g.beginPath();g.arc(0,-22,9,0,7);g.fill();g.restore();g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(4,34,-2,60);g.stroke();for(const s of[-1,1]){g.beginPath();g.moveTo(0,44);g.quadraticCurveTo(s*30,40,s*34,16);g.quadraticCurveTo(s*8,18,0,44);g.fill()}},
  klub(g){g.lineWidth=11;g.beginPath();g.moveTo(-34,-26);g.lineTo(34,-26);g.bezierCurveTo(62,-26,70,14,64,34);g.bezierCurveTo(60,48,42,46,34,32);g.lineTo(24,18);g.lineTo(-24,18);g.lineTo(-34,32);g.bezierCurveTo(-42,46,-60,48,-64,34);g.bezierCurveTo(-70,14,-62,-26,-34,-26);g.closePath();g.stroke();g.lineWidth=9;g.beginPath();g.moveTo(-32,-14);g.lineTo(-32,8);g.moveTo(-43,-3);g.lineTo(-21,-3);g.stroke();for(const[x,y]of[[24,3],[40,-9]]){g.beginPath();g.arc(x,y,6.5,0,7);g.fill()}},
  moyka(g){g.lineWidth=10;g.beginPath();g.moveTo(-40,14);g.lineTo(-27,-12);g.lineTo(27,-12);g.lineTo(40,14);g.stroke();g.beginPath();g.roundRect(-52,14,104,30,9);g.stroke();for(const s of[-1,1]){g.beginPath();g.arc(s*33,29,6,0,7);g.fill();g.fillRect(s*36-9,44,18,13)}for(const[x,y]of[[-26,-30],[0,-38],[26,-30]]){g.beginPath();g.moveTo(x,y-22);g.bezierCurveTo(x+13,y-4,x+9,y+8,x,y+8);g.bezierCurveTo(x-9,y+8,x-13,y-4,x,y-22);g.fill()}}};
export const belgiIkon=(g,k,x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineJoin=g.lineCap='round';IK[k](g);g.restore()};
// har biri: {x,z,y,r,k:'klub'|'moyka'|'gul',c1,c2,t: yozuvi,ko(): ko'rinsinmi}
export function makeBelgi({scene,U,cam,L}){
  const G=new T.Group(),A=[];scene.add(G);
  const uz=Math.PI*2,vs=HW+'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*hW(modelMatrix*vec4(position,1.));}';
  for(const b of L){const r=b.r,u={time:U.time,night:U.night,a:{value:1},r:{value:r},c1:{value:new T.Color(b.c1)},c2:{value:new T.Color(b.c2)}};
    // yerdagi halqa: ikki rangli aylana, aylanib turgan bo'laklar va tashqariga tarqaluvchi to'lqin
    const disk=new T.Mesh(new T.CircleGeometry(r*1.32,48).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,uniforms:u,vertexShader:vs,fragmentShader:`uniform float time,night,a,r;uniform vec3 c1,c2;varying vec2 q;void main(){float d=length(q)/r,g=atan(q.y,q.x),w=fwidth(d);
      float ring=smoothstep(.075+w,.045,abs(d-.93)),ich=smoothstep(.035+w,.012,abs(d-.76))*step(.32,fract(g*1.273-time*.22)),tolq=fract(time*.42),to=smoothstep(.10,.0,abs(d-mix(.18,.90,tolq)))*(1.-tolq)*.55;
      float sham=exp(-pow(abs(d-.93)*5.2,2.))*.55,ost=(1.-smoothstep(.0,.93,d))*.10+smoothstep(.2,.93,d)*step(d,.93)*.20;vec3 c=mix(c1,c2,.5+.5*sin(g+time*.7));
      float k=max(max(ring,ich*.9),max(to,max(sham,ost)))*smoothstep(1.32,1.10,d);gl_FragColor=vec4(mix(c,vec3(1.),ring*.35)*mix(1.35,1.9,night),k*a);}`}));
    disk.renderOrder=3;disk.position.set(b.x,b.y+.02,b.z);
    // yengil yorug'lik ustuni
    const ust=new T.Mesh(new T.CylinderGeometry(r*.93,r*.93,1,40,1,true).translate(0,.5,0),new T.ShaderMaterial({transparent:true,side:2,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:HW+'uniform float r;varying float y;varying float g;void main(){y=position.y;g=atan(position.z,position.x);vec3 p=position;p.y*=mix(1.5,2.0,smoothstep(1.,2.,r));gl_Position=projectionMatrix*hW(modelMatrix*vec4(p,1.));}',fragmentShader:`uniform float time,night,a;uniform vec3 c1,c2;varying float y,g;void main(){float k=pow(1.-y,2.4)*(.75+.25*sin(g*9.+time*1.6));gl_FragColor=vec4(mix(c1,c2,.5+.5*sin(g+time*.7))*k*mix(.42,.8,night)*a,1.);}`}));
    ust.renderOrder=4;ust.position.set(b.x,b.y+.02,b.z);
    const t=tex(cv(320,300,(g,W)=>{const c='#'+new T.Color(b.c1).getHexString(),c2='#'+new T.Color(b.c2).getHexString(),q=g.createLinearGradient(70,20,250,200);q.addColorStop(0,c);q.addColorStop(1,c2);g.shadowColor=c;g.shadowBlur=26;g.fillStyle='rgba(14,16,32,.93)';g.beginPath();g.arc(160,112,88,0,7);g.fill();g.strokeStyle=q;g.lineWidth=13;g.stroke();g.shadowBlur=0;belgiIkon(g,b.k,160,b.k=='klub'?106:112,1.06,'#fff');
      g.fillStyle=q;g.beginPath();g.roundRect(46,216,228,62,31);g.fill();g.beginPath();g.moveTo(144,277);g.lineTo(176,277);g.lineTo(160,297);g.fill();g.fillStyle='#0d1022';g.font='900 41px Archivo,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(b.t||'KIRISH',160,249,210)}),{clamp:1});
    const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.renderOrder=19;s.center.set(.5,.02);s.position.set(b.sx??b.x,b.y+2.6,b.sz??b.z);G.add(disk,ust,s);A.push({...b,disk,ust,s,u})}
  return{A,G,tick(time){for(const b of A){const p=cam.position,d=Math.hypot(p.x-b.x,p.z-b.z),ko=d<230&&(!b.ko||b.ko());b.disk.visible=b.ust.visible=ko&&d<150;b.s.visible=ko&&d>2.4;if(!ko)continue;b.u.a.value=clamp((150-d)/40,0,1);const k=d<11?Math.max(.42,d/11):d<70?1+(d-11)/24:3.46+(d-70)/42;b.s.scale.set(1.6*k,1.5*k,1);b.s.position.y=b.y+2.25+Math.sin(time*1.9)*.07;b.s.material.opacity=clamp((d-2.4)/1.6,0,1)*clamp((230-d)/50,0,1)}}}}
