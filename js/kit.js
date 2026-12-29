// Modelling kit: every site part is built from these helpers and merged into one mesh per material.
import * as THREE from 'three';
import { savanna } from './nature.js';
export { THREE };

/* ---------- procedural textures ---------- */
function rng(s){return()=>((s=Math.imul(s^s>>>15,1|s),s^=s+Math.imul(s^s>>>7,61|s),(s^s>>>14)>>>0)/4294967296);}
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c;}
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
function noiseTex(base,vary,n,size=256,streak=false,seed=7){return tex(canvas(size,size,(g,w,h)=>{const r=rng(seed);g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<n;i++){const d=r()>.5;g.fillStyle=d?`rgba(255,255,255,${r()*vary})`:`rgba(0,0,0,${r()*vary})`;const s=1+r()*2.5;g.fillRect(r()*w,r()*h,s,streak?s*9:s);}}));}
function pebbleTex(bump){return tex(canvas(1024,1024,(g,w,h)=>{const r=rng(11);g.fillStyle=bump?'#000':'#3f3529';g.fillRect(0,0,w,h);
  const cols=['#a8977d','#8f7f69','#b9a78b','#978570','#7f7160','#c4b397','#a08a70','#8b7b6c','#b09a7e'];
  for(let i=0;i<4600;i++){const x=r()*w,y=r()*h,a=9+r()*13,b=a*(.6+r()*.3),t=r()*3.14,c=cols[r()*cols.length|0];
    for(const ox of [0,-w,w])for(const oy of [0,-h,h]){const X=x+ox,Y=y+oy;if(X<-24||X>w+24||Y<-24||Y>h+24)continue;
      g.save();g.translate(X,Y);g.rotate(t);
      if(bump){const q=g.createRadialGradient(0,0,0,0,0,a);q.addColorStop(0,'#fff');q.addColorStop(.7,'#999');q.addColorStop(1,'#111');g.fillStyle=q;}
      else{g.fillStyle='rgba(30,22,14,.55)';g.beginPath();g.ellipse(1.5,2,a+1.5,b+1.5,0,0,7);g.fill();g.fillStyle=c;}
      g.beginPath();g.ellipse(0,0,a,b,0,0,7);g.fill();
      if(!bump){g.fillStyle='rgba(255,245,225,.16)';g.beginPath();g.ellipse(-a*.2,-b*.25,a*.5,b*.4,0,0,7);g.fill();}
      g.restore();}}}),!bump);}
const meshTex=()=>tex(canvas(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.lineCap='round';const L=(x0,y0,x1,y1)=>{for(const[c,t,o]of[['#5d676d',21,3],['#aeb8bd',17,0],['#f2f6f8',6,-3]]){g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x0+o,y0+o);g.lineTo(x1+o,y1+o);g.stroke();}};for(let i=-1;i<3;i++)L(i*128,0,i*128+256,256);for(let i=-1;i<3;i++)L(i*128+256,0,i*128,256);}));
const signTex={};function signMat(kind){if(signTex[kind])return signTex[kind];const c=canvas(kind==='danger'?256:1024,256,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';
    if(kind==='danger'){g.fillStyle='#f6c417';g.fillRect(0,0,w,h);g.lineWidth=12;g.strokeStyle='#111';g.strokeRect(8,8,w-16,h-16);g.beginPath();g.moveTo(128,34);g.lineTo(206,160);g.lineTo(50,160);g.closePath();g.stroke();g.fillStyle='#111';g.beginPath();g.moveTo(138,66);g.lineTo(106,118);g.lineTo(126,118);g.lineTo(116,150);g.lineTo(152,102);g.lineTo(131,102);g.closePath();g.fill();g.font='800 34px Arial';g.fillText('خطر  DANGER',128,206,226);}
    else if(kind==='safety'){g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#c4141b';g.font='800 92px Arial';g.fillText('السلامة أولاً',512,78);g.font='800 86px Arial';g.fillText('Safety First',512,180);}
    else{g.fillStyle='#0F1114';g.fillRect(0,0,w,h);g.fillStyle='#D71920';g.fillRect(0,0,26,h);g.fillStyle='#fff';g.font='700 104px Poppins,Arial';g.fillText(kind,520,134,930);}});
  return signTex[kind]=new THREE.MeshStandardMaterial({map:tex(c,true,false),roughness:.5,side:THREE.DoubleSide});}
const gratTex=()=>tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#2c3338';g.fillRect(0,0,w,h);g.fillStyle='#8b9aa3';for(let i=0;i<8;i++){g.fillRect(i*16,0,5,h);}for(let i=0;i<4;i++)g.fillRect(0,i*32,w,4);}));

function roadTex(bump){return tex(canvas(2048,2048,(g,w,h)=>{g.fillStyle=bump?'#999':'#ddd';g.fillRect(0,0,w,h);if(shots.road)for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.save();g.translate(i*1024+512,j*1024+512);g.drawImage(shots.road,-512,-512,1024,1024);g.restore();}
    const r=rng(31);if(!bump)for(let i=0;i<26;i++){const x=r()*w,y=r()*h,a=90+r()*260,q=g.createRadialGradient(x,y,0,x,y,a),c=r()>.4?'214,184,140':'84,86,90';q.addColorStop(0,`rgba(${c},.2)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-a,y-a,2*a,2*a);}
    g.strokeStyle=bump?'#111':'rgba(74,70,66,.55)';g.lineWidth=5;g.strokeRect(0,0,w,h);}),!bump);}
// surfaces cut from the site photos themselves: pebbles, wall render and road concrete
const shots={};export async function loadSurfaces(){await Promise.all(['pebble','stucco','road','earth','turf'].map(n=>new Promise(r=>{const i=new Image();i.onload=()=>{shots[n]=i;r();};i.onerror=r;i.src=`./img/tx-${n}.jpg`;})));}
function photo(n,srgb=true){const t=new THREE.Texture(shots[n]);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t;}
/* ---------- baked light for the plan-based floors ----------
   One small picture per floor holds contact shade (red), lamp pools (green) and daylight from the windows (blue).
   Every indoor surface reads it at its own place, so corners, walls and furniture sit in real light at no extra cost. */
const LM={t:{value:null},on:{value:0},h:{value:3}};let blank=null;
export function setLight(name,h=3){LM.h.value=h;blank||=(()=>{const t=new THREE.DataTexture(new Uint8Array([255,150,0,255]),1,1);t.needsUpdate=true;return t;})();LM.t.value=blank;LM.on.value=0;if(!name)return Promise.resolve();LM.on.value=1;return new Promise(r=>new THREE.TextureLoader().load(`./img/lm-${name}.png`,t=>{t.anisotropy=4;LM.t.value=t;r();},undefined,r));}
const BAKED=['plas','skirt','dim','slat','marble','gtile','plank','rug','whiteg','oak','doorw','leather','leatherd','leatherk','chairb','meshb','mint','blackg','blackw','iron','steel','alu','paper','ceil','ceilp'];
function baked(m,tall){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{lmT:LM.t,lmO:LM.on,lmH:LM.h});s.vertexShader='varying vec3 vLm,vLn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLm=(modelMatrix*vec4(transformed,1.)).xyz;vLn=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader='varying vec3 vLm,vLn;uniform sampler2D lmT;uniform float lmO,lmH;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`if(lmO>.5&&vLm.y>-.3){vec3 n=normalize(vLn);if(!gl_FrontFacing)n=-n;float side=1.-smoothstep(.3,.7,abs(n.y));vec2 q=(vLm.xz+n.xz*.3*side+vec2(25.,11.5))/vec2(50.,23.);vec3 t=texture2D(lmT,vec2(q.x,1.-q.y)).rgb;float y=vLm.y,G=t.g*1.6;
    float fl=smoothstep(.12,.02,y)*step(.5,n.y),wa=side*mix(1.,mix(.52,1.,smoothstep(0.,.55,y)),.9)*mix(1.,.8,smoothstep(lmH-.5,lmH,y)*step(y,lmH+.05)*${tall?'0.':'1.'});
    float ao=n.y>.5?mix(max(t.r,.9),mix(.3,1.,t.r),fl):n.y<-.5?mix(.62,1.,smoothstep(.0,.6,y)):wa*mix(mix(.5,.86,smoothstep(.5,1.3,y)),1.,smoothstep(.1,.72,t.r));
    float lamp=n.y<-.5?1.:mix(.6+.46*G,.64+.5*G*smoothstep(-.2,1.6,y),side);
    outgoingLight=outgoingLight*ao*(vec3(1.02,1.,.965)*lamp+vec3(.9,1.,1.13)*t.b*.55);}
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'baked'+!!tall;}
/* ---------- materials ---------- */
const S=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.75,metalness:0,...o});
export function makeMaterials(){
  const stucco=photo('stucco'),relief=photo('stucco',false),grain=noiseTex('#ffffff',.14,7000,256,false,5),sandT=noiseTex('#ffffff',.10,9000,512,false,9);
  const peb=photo('pebble'),pebB=photo('pebble',false);
  const all={
    white:S('#f0eced',{map:stucco,bumpMap:relief,bumpScale:.9,roughness:.95}), dark:S('#8f8082',{map:stucco,bumpMap:relief,bumpScale:.9,roughness:.95}), stone:S('#77777b',{map:grain,roughness:1}),
    concrete:S('#b5b0a6',{map:grain,roughness:.95}), road:grit(S('#c9c6bf',{map:roadTex(false),bumpMap:roadTex(true),bumpScale:1.2,roughness:.93}),.34), sand:grit(S('#e6c597',{map:sandT,roughness:1}),.26),
    earth:grit(S('#f3dccb',{map:photo('earth'),bumpMap:photo('earth',false),bumpScale:2.2,roughness:1}),.3,.5), turf:S('#ffffff',{map:photo('turf'),bumpMap:photo('turf',false),bumpScale:3,roughness:1}), field:grit(S('#8aa35c',{map:photo('turf'),roughness:1}),.3,.7),
    savan:savanna(S('#ffffff',{map:photo('turf'),roughness:1})),
    veg:S('#ffffff',{map:vegTex(),alphaTest:.45,side:THREE.DoubleSide,roughness:1}), leaf:S('#4f7d2f',{roughness:.75,side:THREE.DoubleSide}), bark:S('#7b6a58',{roughness:1}), soil:S('#a67a66',{map:photo('earth'),roughness:1}), ochre:S('#e3b061',{map:photo('earth'),roughness:1}),
    vgreen:S('#1f9a35',{roughness:.45,metalness:.1}), wire:S('#ffffff',{map:wireTex(),transparent:true,alphaTest:.1,depthWrite:false,side:THREE.DoubleSide,roughness:.5}), cabin:S('#eceff0',{roughness:.55}), tankg:S('#9fd3bd',{roughness:.35}), cont:S('#2f5f98',{roughness:.6,metalness:.2}), pv:S('#141c2c',{map:pvTex(),roughness:.18,metalness:.35}),
    pebble:S('#fff6ec',{map:peb,bumpMap:pebB,bumpScale:4,roughness:.92}),
    steel:S('#c6ccd0',{metalness:.35,roughness:.5}), pipe:S('#aeb6bc',{metalness:.6,roughness:.36}), iron:S('#6e7478',{metalness:.5,roughness:.5}),
    beige:S('#d3cfbd',{roughness:.5}), beigeD:S('#b9b5a4',{roughness:.6}), teal:S('#62bdbb',{roughness:.45}), green:S('#3c7a64',{roughness:.5}),
    gis:S('#dad3c0',{roughness:.42,metalness:.1}), ins:S('#33201c',{roughness:.28,metalness:.05}), alu:S('#d3d8db',{metalness:.55,roughness:.42}),
    red:S('#d02a22',{roughness:.45}), yellow:S('#e9b021',{roughness:.5}), blue:S('#1c86d8',{roughness:.45}), copper:S('#c98a72',{metalness:.5,roughness:.4}), coupling:S('#b4492f',{roughness:.6}),
    black:S('#17181a',{roughness:.55}), rust:S('#74503d',{roughness:.85,metalness:.2}), wood:S('#c19a6b',{map:noiseTex('#ffffff',.22,2500,256,true,21),roughness:.95}),
    fabric:S('#f3f1ec',{roughness:.9}), glass:S('#2f3a44',{roughness:.15,metalness:.6}), louvre:S('#8d959b',{roughness:.6}), cabinet:S('#5d6b68',{roughness:.55}), galv:S('#a7adb0',{metalness:.45,roughness:.5,map:grain}),
    pit:S('#2a2b2d',{roughness:1}), skin:S('#a9744f'), vest:S('#d6f03a',{emissive:'#7c8f10',emissiveIntensity:.25}), navy:S('#24344d'), helmet:S('#f4f5f5',{roughness:.35}),
    mesh:new THREE.MeshStandardMaterial({map:meshTex(),transparent:true,alphaTest:.12,depthWrite:false,side:THREE.DoubleSide,roughness:.42,metalness:.35}), fence:S('#cdd4d8',{metalness:.5,roughness:.36}),
    grating:S('#ffffff',{map:gratTex(),roughness:.5,metalness:.4}),
    lamp:S('#fffbe8',{emissive:'#fff2c4',emissiveIntensity:0}),
    // indoor finishes
    plas:S('#f1eee8',{roughness:.92}), skirt:S('#5d6064',{roughness:.7}), dim:S('#3b3e42',{roughness:.8}), facade:S('#d9d4ca',{roughness:.9}), pave:S('#c9c3b8',{map:paveTex(),roughness:.88}), asph:S('#6c6a66',{roughness:1}),
    slat:S('#ffffff',{map:slatTex(),roughness:.7}), marble:S('#e9e6e1',{map:marbleTex(),roughness:.16,metalness:.02}), gtile:S('#ffffff',{map:tileTex('#8f908e','#77787a',.5),roughness:.55}), plank:S('#ffffff',{map:plankTex(),roughness:.6}), carpetg:S('#8b8e94',{map:grain,roughness:1}), rug:S('#e3d8c8',{map:noiseTex('#ffffff',.3,1600,256,false,33),roughness:1}), oakf:S('#cfa777',{map:plankTex(),roughness:.6}),
    ceil:S('#f7f5f1',{roughness:.95,emissive:'#fff6e8',emissiveIntensity:.2}), ceilp:S('#ffffff',{map:dotTex(),roughness:.95,emissive:'#fff6e8',emissiveIntensity:.16}), glow:S('#fffaf0',{emissive:'#fff4dc',emissiveIntensity:1.5}), glowb:S('#fff3e6',{emissive:'#ffe9d2',emissiveIntensity:.8}),
    blackg:S('#111316',{roughness:.3,metalness:.1}), blackw:S('#17181c',{roughness:.4,side:THREE.FrontSide}), whiteg:S('#f3f3f1',{roughness:.35}), oak:S('#ffffff',{map:oakTex(),roughness:.5}), doorw:S('#f2d8b6',{map:oakTex(),roughness:.5}), leather:S('#c47c42',{roughness:.5}), leatherd:S('#8d5228',{roughness:.6}), leatherk:S('#1d1f22',{roughness:.45}), chairb:S('#2b2e33',{roughness:.7}), meshb:S('#3b3f46',{roughness:.9,side:THREE.DoubleSide,transparent:true,opacity:.8}), cut:S('#454a51',{roughness:.9}), sky:S('#dceaf5',{emissive:'#d5e8f8',emissiveIntensity:.75,roughness:1}), ceilf:S('#f4f3f0',{roughness:.6,emissive:'#fff6e8',emissiveIntensity:.25}), mirror:S('#cfd8dc',{roughness:.05,metalness:1}), mint:S('#d5e6de',{roughness:.12,metalness:.05}), paper:S('#fbfaf6',{roughness:.9}), blind:S('#b9bfbf',{roughness:.9}), glassd:S('#4d6474',{roughness:.12,metalness:.5}),
    clada:S('#ece7dc',{map:cladTex(3),roughness:.62}), cladb:S('#d8d0c2',{map:cladTex(9),roughness:.6}), cladc:S('#bdb3a3',{map:cladTex(14),roughness:.6}), metalc:S('#c9c4b9',{metalness:.45,roughness:.36}), metal:S('#4b5055',{metalness:.55,roughness:.42}), metalb:S('#2b2e32',{metalness:.5,roughness:.38}), gap:S('#1c1d1f',{roughness:1}), stonep:S('#a8a39a',{map:paveTex(),roughness:.7}),
    glassf:S('#61788a',{metalness:.92,roughness:.045,envMapIntensity:3.2,emissive:'#ffd7a0',emissiveIntensity:0}), glassl:S('#6e8493',{metalness:.9,roughness:.05,envMapIntensity:3.2,emissive:'#ffd7a0',emissiveIntensity:0}), glassc:new THREE.MeshStandardMaterial({color:'#7d98a8',metalness:.85,roughness:.04,envMapIntensity:3.2,transparent:true,opacity:.62,emissive:'#ffe0b0',emissiveIntensity:0}),
    clear:new THREE.MeshStandardMaterial({color:'#cfe4ea',transparent:true,opacity:.1,roughness:.05,metalness:.1,depthWrite:false,side:THREE.DoubleSide}),
    wallscr:scrMat(wallScr()), mon:scrMat(monScr()), tvs:scrMat(tvScr()), led:scrMat(ledScr(),1.3),
  };
  for(const n of BAKED)baked(all[n],['slat','blackw','dim'].includes(n));
  // the same looks, but people can pass: open doors, gate flaps, the revolving door
  return Object.assign(all,{handle:all.steel,reva:all.alu,revg:all.clear,revb:all.blackg});
}

/* ---------- builder ---------- */
const V=(x,y,z)=>new THREE.Vector3(x,y,z), UP=V(0,1,0);
// fine grain on roads and sand, so the ground stays sharp when the camera is close
function grit(m,amt,far=0){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vGr;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGr=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vGr;float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+vec2(1.,1.)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 w=vGr.xz;float e=max(length(dFdx(w)),length(dFdy(w)));float a=(gn(w*7.)-.5)*.35*(1.-smoothstep(.03,.14,e)),b=(gn(w*38.+3.)-.5)*.8*(1.-smoothstep(.006,.026,e)),c=(gn(w*140.)-.5)*(1.-smoothstep(.002,.007,e)),d=smoothstep(.80,.9,gn(w*85.+9.))*(1.-smoothstep(.003,.012,e));diffuseColor.rgb*=1.+${far.toFixed(2)}*((gn(w*.31)-.5)*.42+(gn(w*.083+5.)-.5)*.6);diffuseColor.rgb*=1.+${amt.toFixed(2)}*(a+b+c)-d*${(amt*.9).toFixed(2)};}`);};m.customProgramCacheKey=()=>'grit'+amt+'_'+far;return m;}
// grass blades, welded green fence wire and a solar module, drawn once
const vegTex=()=>tex(canvas(256,256,(g,w,h)=>{const r=rng(31);g.clearRect(0,0,w,h);g.lineCap='round';const cols=['#5f8a35','#7fa446','#4c7430','#9db45c','#b7b26d','#6d9440'];for(let i=0;i<120;i++){const x=20+r()*(w-40),l=h*(.35+r()*.6),b=(r()-.5)*70;g.strokeStyle=cols[r()*6|0];g.lineWidth=2.4+r()*3;g.beginPath();g.moveTo(x,h+4);g.quadraticCurveTo(x+b*.2,h-l*.6,x+b,h-l);g.stroke();}}));
const wireTex=()=>tex(canvas(250,500,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<5;i++){const x=i*50+25;g.fillStyle='#3f6b49';g.fillRect(x-1.6,0,3.2,h);}for(let j=0;j<2;j++){const y=j*250+125;g.fillStyle='#3f6b49';g.fillRect(0,y-2.5,w,5);}}));
export const pvTex=()=>tex(canvas(512,512,(g,w,h)=>{g.fillStyle='#e6ebf0';g.fillRect(0,0,w,h);for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=4+i*85,y=4+j*85,q=g.createLinearGradient(x,y,x+80,y+80);q.addColorStop(0,'#1b2a49');q.addColorStop(1,'#0d1730');g.fillStyle=q;g.fillRect(x,y,81,81);g.strokeStyle='rgba(200,215,235,.35)';g.lineWidth=1;for(let k=1;k<10;k++){g.beginPath();g.moveTo(x+k*8.1,y);g.lineTo(x+k*8.1,y+81);g.stroke();}}}));
/* indoor surfaces and screens, all drawn here. The figures on the screens are made up */
const cladTex=s=>tex(canvas(1024,1024,(g,w,h)=>{const r=rng(s);g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=r()*w,y=r()*h,R=60+r()*200,q=g.createRadialGradient(x,y,0,x,y,R),c=r()>.5?'255,252,244':'120,104,84';q.addColorStop(0,`rgba(${c},.022)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);}for(let i=0;i<42000;i++){g.fillStyle=r()>.5?`rgba(255,255,255,${r()*.26})`:`rgba(92,78,60,${r()*.2})`;g.fillRect(r()*w,r()*h,1+r()*1.4,1+r()*1.4);}for(let i=0;i<70;i++){g.fillStyle=`rgba(96,82,64,${r()*.05})`;g.fillRect(r()*w,0,1+r()*5,h);}}));
const paveTex=()=>tex(canvas(1024,1024,(g,w,h)=>{const r=rng(23);for(let j=0;j<4;j++)for(let i=-1;i<3;i++){const x=(i+(j%2)*.5)*512,y=j*256,l=222+r()*22|0;g.fillStyle=`rgb(${l},${l-5},${l-14})`;g.fillRect(x,y,512,256);}for(let i=0;i<60000;i++){g.fillStyle=r()>.5?`rgba(255,255,255,${r()*.3})`:`rgba(70,62,52,${r()*.26})`;g.fillRect(r()*w,r()*h,1+r()*1.6,1+r()*1.6);}g.fillStyle='rgba(74,68,60,.75)';for(let j=0;j<4;j++){g.fillRect(0,j*256-2,w,4);for(let i=0;i<3;i++)g.fillRect((i+(j%2)*.5)*512-2,j*256,4,256);}}));
const slatTex=()=>tex(canvas(256,256,(g,w,h)=>{g.fillStyle='#2b221b';g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<4;i++){const x=i*64+7,q=g.createLinearGradient(x,0,x+50,0);q.addColorStop(0,'#a87b50');q.addColorStop(.25,'#c89b6c');q.addColorStop(.8,'#bb8d5f');q.addColorStop(1,'#8d6440');g.fillStyle=q;g.fillRect(x,0,50,h);for(let j=0;j<16;j++){g.fillStyle=`rgba(80,48,22,${r()*.16})`;g.fillRect(x+r()*48,0,1+r()*1.6,h);}}}));
const marbleTex=()=>tex(canvas(1024,1024,(g,w,h)=>{const r=rng(12);g.fillStyle='#efedea';g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<46;i++){let x=r()*w,y=r()*h,a=.5+r()*.7;g.strokeStyle=`rgba(${120+r()*40|0},${118+r()*36|0},${120+r()*34|0},${.05+r()*.17})`;g.lineWidth=.8+r()*3.4;g.beginPath();g.moveTo(x,y);for(let j=0;j<9;j++){a+=(r()-.5)*.9;x+=Math.cos(a)*50;y+=Math.sin(a)*50;g.lineTo(x,y);}g.stroke();}g.strokeStyle='rgba(120,118,114,.5)';g.lineWidth=2;for(let i=0;i<2;i++)for(let j=0;j<2;j++)g.strokeRect(i*512,j*512,512,512);}));
const tileTex=(a,b,v)=>tex(canvas(512,512,(g,w,h)=>{const r=rng(17);g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=r()*w,y=r()*h,R=14+r()*70,q=g.createRadialGradient(x,y,0,x,y,R),c=r()>.5?'255,255,255':'0,0,0';q.addColorStop(0,`rgba(${c},.026)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);}g.strokeStyle=b;g.lineWidth=3;g.strokeRect(0,0,w,h);void v;}));
const plankTex=()=>tex(canvas(512,512,(g,w,h)=>{const r=rng(8);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const l=214+r()*12;g.fillStyle=`rgb(${l},${l-11},${l-25})`;g.fillRect(i*256,j*256,256,256);for(let q=0;q<130;q++){g.fillStyle=`rgba(${r()>.5?'120,96,72':'255,250,240'},${r()*.17})`;g.fillRect(i*256+r()*256,j*256+r()*256,1+r()*2,20+r()*90);}g.strokeStyle='rgba(120,104,86,.55)';g.lineWidth=1.6;g.strokeRect(i*256,j*256,256,256);}}));
const oakTex=()=>tex(canvas(256,256,(g,w,h)=>{const r=rng(4);g.fillStyle='#d2a576';g.fillRect(0,0,w,h);for(let i=0;i<240;i++){g.fillStyle=`rgba(${r()>.5?'130,82,40':'255,226,184'},${r()*.09})`;g.fillRect(0,r()*h,w,1+r()*1.6);}}));
const dotTex=()=>tex(canvas(128,128,(g,w,h)=>{g.fillStyle='#f3f1ed';g.fillRect(0,0,w,h);g.fillStyle='#9d9b97';for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(8+i*16,8+j*16,2.6,0,7);g.fill();}}));
const scrMat=(t,i=.95)=>new THREE.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:t,emissiveIntensity:i,roughness:.25});
const line1=(g,x,y,w,h,r,c)=>{g.strokeStyle=c;g.lineWidth=3;g.beginPath();for(let i=0;i<=60;i++){const q=y+h*(.95-.85*(i/60)-(r()-.5)*.05);i?g.lineTo(x+w*i/60,q):g.moveTo(x,q);}g.stroke();};
const sld=(g,x,y,w,h,r)=>{g.fillStyle='#0b0f14';g.fillRect(x,y,w,h);const n=5;for(let j=0;j<n;j++){const Y=y+h*(j+.7)/n;g.strokeStyle=['#e24b3c','#3fae5a','#d9b13a','#4a8fd8','#e24b3c'][j];g.lineWidth=2;g.beginPath();g.moveTo(x+w*.05,Y);g.lineTo(x+w*.95,Y);g.stroke();for(let i=0;i<9;i++){const X=x+w*(.09+i*.103);g.fillStyle=r()>.25?'#e24b3c':'#3fae5a';g.fillRect(X-3,Y-9,6,6);g.fillStyle='#cfd6dd';g.fillRect(X-.8,Y-9,1.6,18);}}};
const tab=(g,x,y,w,h,r,bg,cs,red)=>{g.fillStyle=bg;g.fillRect(x,y,w,h);const n=Math.round(h/15);for(let j=0;j<n;j++){const Y=y+j*15;if(red&&(j>n*.35&&j<n*.75)){g.fillStyle='#d9362c';g.fillRect(x,Y,w,14);}g.fillStyle=cs[(r()*cs.length)|0];for(let q=0;q<5;q++)g.fillRect(x+w*(.02+q*.2),Y+4,w*(.05+r()*.11),6);}};
const wallScr=()=>tex(canvas(2048,592,(g,w,h)=>{const r=rng(61),W=w/4,H=h/2;g.fillStyle='#c9d8ea';g.fillRect(0,0,w,h);const f=(i,j,d)=>{const x=i*W+5,y=j*H+(j?16:40),a=W-10,b=H-(j?24:48);g.save();g.beginPath();g.rect(x,y,a,b);g.clip();d(x,y,a,b);g.restore();};
  f(0,0,(x,y,a,b)=>{g.fillStyle='#22262c';g.fillRect(x,y,a,b);g.strokeStyle='#3b4149';g.lineWidth=1;for(let i=1;i<7;i++){g.beginPath();g.moveTo(x,y+b*i/7);g.lineTo(x+a,y+b*i/7);g.stroke();}line1(g,x+a*.05,y,a*.9,b,r,'#e02fd0');});
  f(1,0,(x,y,a,b)=>{g.fillStyle='#0b0d10';g.fillRect(x,y,a,b);tab(g,x+8,y+14,a*.36,90,r,'#0b0d10',['#55d66b','#cfd6dd']);g.fillStyle='#9fb0c4';g.fillRect(x+a*.42,y+10,a*.55,b*.86);g.fillStyle='#1a1d22';g.fillRect(x+a*.46,y+38,a*.47,b*.62);});
  f(2,0,(x,y,a,b)=>tab(g,x,y,a,b,r,'#0c0e11',['#4f7dff','#55d66b','#e24b3c'],1));f(3,0,(x,y,a,b)=>{tab(g,x,y,a,b,r,'#0e1013',['#c8d0d8','#e4c34a']);g.fillStyle='#e8c24a';g.fillRect(x,y+20,a,7);});
  f(0,1,(x,y,a,b)=>{g.fillStyle='#07090b';g.fillRect(x,y,a,b);for(let i=0;i<4;i++)for(let j=0;j<5;j++){if(r()<.12)continue;g.strokeStyle='#7f8a94';g.strokeRect(x+12+i*a*.24,y+12+j*b*.19,a*.2,b*.15);tab(g,x+15+i*a*.24,y+15+j*b*.19,a*.19,28,r,'#07090b',['#55d66b']);}});
  f(1,1,(x,y,a,b)=>{g.fillStyle='#0b0d10';g.fillRect(x,y,a,b);g.fillStyle='#eef1f5';g.fillRect(x+a*.05,y+b*.16,a*.5,b*.8);g.fillRect(x+a*.65,y+b*.16,a*.3,b*.8);let p=0;['#4f7dff','#55d66b','#f2d43c','#ef8f2f','#d9362c','#8ec7ea'].forEach(c=>{const q=p+1.047;g.fillStyle=c;g.beginPath();g.moveTo(x+a*.3,y+b*.46);g.arc(x+a*.3,y+b*.46,b*.24,p,q);g.fill();p=q;});g.fillStyle='#d9362c';g.fillRect(x+a*.76,y+b*.42,a*.08,b*.36);g.fillStyle='#e8b13a';g.fillRect(x+a*.85,y+b*.24,a*.06,b*.12);});
  f(2,1,(x,y,a,b)=>tab(g,x,y,a,b,r,'#0c0e11',['#55d66b','#3fae5a','#8fe29c']));f(3,1,(x,y,a,b)=>tab(g,x,y,a,b,r,'#0e1013',['#8f9aa6','#c8d0d8','#4f7dff']));}),true,false);
const monScr=()=>tex(canvas(1024,144,(g,w,h)=>{const r=rng(71);g.fillStyle='#262a30';g.fillRect(2,0,252,h);line1(g,14,0,226,h,r,'#e02fd0');sld(g,258,2,252,h-4,r);g.fillStyle='#0b0d10';g.fillRect(514,0,252,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++)tab(g,522+i*61,8+j*34,54,24,r,'#11151a',['#55d66b']);sld(g,770,2,252,h-4,r);}),true,false);
const tvScr=()=>tex(canvas(512,288,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#16181d');q.addColorStop(1,'#2a2e36');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#D71920';g.fillRect(0,0,14,h);g.fillStyle='#fff';g.font='700 44px Poppins,Arial';g.fillText('Welcome',46,128);g.font='500 23px Poppins,Arial';g.fillStyle='#c9ced6';g.fillText('Elsewedy Electric T&D',46,170);}),true,false);
const ledScr=()=>tex(canvas(512,256,(g,w,h)=>{g.fillStyle='#120304';g.fillRect(0,0,w,h);g.fillStyle='#ff3a30';g.textBaseline='middle';g.font='700 46px monospace';g.fillText('Load  0000 MW',40,34);g.fillText('DAY 00  00:00:00',40,98);g.font='700 40px monospace';g.fillText('50.00',60,160);g.fillText('00:00',60,222);}),true,false);
export const PASS=new Set(['doorw','handle','reva','revg','revb']);
const FLATS=new Set(['plas','slat','cut','blackw','whiteg','skirt','marblew']);
const DARK=new Set(['sky','meshb','plas','slat','cut','blackw','ceilf','revg','ceil','ceilp','glow','glowb','clear','wallscr','mon','tvs','led','marble','gtile','plank','carpetg','rug','oakf','pave','asph']);
const WORLD_UV={clada:.5,cladb:.5,cladc:.5,stonep:.8,slat:2.6,marble:.42,gtile:1.4,plank:.42,carpetg:.5,rug:.4,oakf:.6,oak:.8,doorw:.7,ceilp:2.6,pave:.5,earth:.244,turf:1.11,field:.4,savan:.4,soil:.4,ochre:.4,white:.42,dark:.42,concrete:.35,road:.1,sand:.09,pebble:.48,stone:.5,mesh:4,grating:1.6,wood:.6,galv:.5};
export class Kit{
  constructor(mats){this.m=mats;this.b={};this.panels=[];this.zones=[];this.stones=[];this.signs=[];this.people=[];this.fences=[];this.solids=[];this.lamps=[];this.stack=[new THREE.Matrix4()];}
  at(x,z,ry,fn,y=0){const m=new THREE.Matrix4().makeRotationY(ry||0).setPosition(x,y,z);this.stack.push(this.top.clone().multiply(m));fn();this.stack.pop();}
  get top(){return this.stack[this.stack.length-1];}
  add(mat,geo,m4){let g=geo.index?geo.toNonIndexed():geo;const m=m4?this.top.clone().multiply(m4):this.top.clone();if(g===geo)g=geo.clone();g.applyMatrix4(m);
    if(WORLD_UV[mat]){const k=WORLD_UV[mat],p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
      if(ay>ax&&ay>az)uv.setXY(i,p.getX(i)*k,p.getZ(i)*k);else{const len=Math.hypot(n.getX(i),n.getZ(i))||1;uv.setXY(i,(p.getX(i)*n.getZ(i)-p.getZ(i)*n.getX(i))/len*k,p.getY(i)*k);}}}
    (this.b[(this.part||'')+'|'+mat]||=[]).push(g);}
  box(mat,w,h,d,x=0,y=0,z=0,ry=0,rx=0,rz=0){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));m.setPosition(x,y+h/2,z);this.add(mat,new THREE.BoxGeometry(w,h,d),m);}
  cyl(mat,r,h,x=0,y=0,z=0,seg=16,r2=r){this.add(mat,new THREE.CylinderGeometry(r2,r,h,seg),new THREE.Matrix4().setPosition(x,y+h/2,z));}
  rod(mat,r,a,b,seg=10,r2=r){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();const m=new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1));this.add(mat,new THREE.CylinderGeometry(r2,r,L,seg),m);}
  bar(mat,t,a,b){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();const m=new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1));this.add(mat,new THREE.BoxGeometry(t,L,t),m);}
  cable(mat,r,pts,seg=16){this.add(mat,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,6,false));}
  sag(a,b,s=.35,mat='alu',n=2){for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.09;this.cable(mat,.022,[[a[0]+o,a[1],a[2]+o],[(a[0]*.7+b[0]*.3)+o,a[1]*.7+b[1]*.3-s*.8,(a[2]*.7+b[2]*.3)+o],[(a[0]*.3+b[0]*.7)+o,a[1]*.3+b[1]*.7-s,(a[2]*.3+b[2]*.7)+o],[b[0]+o,b[1],b[2]+o]]);}}
  ring(mat,R,r,x,y,z){this.add(mat,new THREE.TorusGeometry(R,r,8,28),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(x,y,z));}
  // sheds between two points
  insulator(a,b,r=.17,mat='ins'){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),n=Math.max(4,Math.round(L/.085)),pts=[];
    for(let i=0;i<n;i++){const y=i/n*L;pts.push(new THREE.Vector2(r*.62,y),new THREE.Vector2(r*(i%2?.86:1),y+L/n*.35),new THREE.Vector2(r*.62,y+L/n*.62));}pts.push(new THREE.Vector2(r*.6,L));
    this.add(mat,new THREE.LatheGeometry(pts,12),new THREE.Matrix4().compose(A,new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()),V(1,1,1)));
    const e=d.clone().multiplyScalar(.12);this.rod('alu',r*.75,[A.x-e.x,A.y-e.y,A.z-e.z],a,12);this.rod('alu',r*.7,b,[B.x+e.x*1.6,B.y+e.y*1.6,B.z+e.z*1.6],12);}
  lattice(x,z,h,w=.42,w2=.3,y=0){const c=[[-1,-1],[1,-1],[1,1],[-1,1]],P=(i,t)=>{const s=(w+(w2-w)*t)/2;return[x+c[i][0]*s,y+h*t,z+c[i][1]*s];};
    for(let i=0;i<4;i++)this.bar('steel',.055,P(i,0),P(i,1));const n=Math.round(h/.5);for(let k=0;k<n;k++)for(let i=0;i<4;i++)this.bar('steel',.03,P(k%2?i:(i+1)%4,k/n),P(k%2?(i+1)%4:i,(k+1)/n));
    this.box('steel',w2+.16,.04,w2+.16,x,y+h,z);this.box('concrete',w+.5,.25,w+.5,x,y-.02,z);for(const a of c)this.box('steel',.16,.03,.16,x+a[0]*w/2,y+.23,z+a[1]*w/2);this.bar('copper',.03,[x+w/2+.03,y+.05,z],[x+w2/2+.03,y+h,z]);this.box('galv',.2,.26,.12,x+w/2+.05,y+h*.42,z+.1);}
  // lattice support + post insulator, returns the terminal point
  post(x,z,h=2.5,ih=1.6,ring,head,r=.15){this.lattice(x,z,h);const t=h+ih+.2;this.insulator([x,h+.1,z],[x,h+.1+ih,z],r);if(ring)for(const q of [0,1.57,3.14,4.71])this.rod('alu',.01,[x,t+.02,z],[x+Math.cos(q)*.34,t+.02,z+Math.sin(q)*.34],5);if(ring)this.ring(ring,.34,.035,x,t+.02,z);this.box('alu',.2,.05,.1,x,t+.02,z);for(const q of [-.07,.07])this.cyl('iron',.014,.08,x+q,t+.03,z,6);if(head){this.cyl('alu',.2,.42,x,t,z,18);this.cyl('alu',.16,.08,x,t+.42,z,18,.08);this.box('alu',.6,.05,.06,x,t+.16,z);}else if(ring!=='')this.ring('alu',.24,.018,x,t+.02,z);return[x,t+(head?.45:.15),z];}

  poly(mat,pts,y=.05){const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);this.add(mat,g,new THREE.Matrix4().setPosition(0,y,0));}
  bolts(c,ax,R,n=12,len=.05,r=.02){for(let i=0;i<n;i++){const a=i/n*6.2832,u=Math.cos(a)*R,v=Math.sin(a)*R,p=ax==='x'?[c[0],c[1]+u,c[2]+v]:ax==='y'?[c[0]+u,c[1],c[2]+v]:[c[0]+u,c[1]+v,c[2]],q=[...p];q['xyz'.indexOf(ax)]+=len;this.rod('iron',r,p,q,6);}}
  valve(x,y,z,s=1,ax='z'){const d=ax==='z'?[0,0,.16*s]:[.16*s,0,0];this.rod('red',.075*s,[x,y,z],[x+d[0]*.12,y,z+d[2]*.12],12);this.rod('alu',.02*s,[x-d[0],y,z-d[2]],[x+d[0]*.3,y,z+d[2]*.3],6);this.box('iron',.1*s,.12*s,.1*s,x-d[0],y-.06*s,z-d[2]);}
  slab(mat,x0,z0,x1,z1,y=.02,h=.04){this.box(mat,x1-x0,h,z1-z0,(x0+x1)/2,y-h,(z0+z1)/2);}
  kerb(x0,z0,x1,z1,h=.22,t=.22,mat='concrete'){this.box(mat,x1-x0+t,h,t,(x0+x1)/2,0,z0);this.box(mat,x1-x0+t,h,t,(x0+x1)/2,0,z1);this.box(mat,t,h,z1-z0,x0,0,(z0+z1)/2);this.box(mat,t,h,z1-z0,x1,0,(z0+z1)/2);}
  // branding surface: centre x,z, facing angle ry (normal = +z rotated by ry)
  panel(name,x,z,w,y0,y1,ry,kind='wall'){const p=V(x,0,z).applyMatrix4(this.top),e=new THREE.Euler().setFromRotationMatrix(this.top,'YXZ');this.panels.push({name,x:p.x,z:p.z,w,y0,y1,ry:ry+e.y,kind,part:this.part||''});}
  zone(kind,x0,z0,x1,z1,name){this.zones.push({kind,x0,z0,x1,z1,name});}
  fence(pts,h=2.4,name='Fence',face=1,gate){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx),n=Math.max(1,Math.round(L/2.6)),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
      this.at(mx,mz,ry,()=>{this.box('concrete',L+.24,.24,.26);this.box('concrete',L+.3,.05,.32,0,.24,0);
        for(let k=0;k<=n;k++){const x=-L/2+L*k/n;this.cyl('fence',.052,h+.12,x,.2,0,12);this.ball('fence',.062,x,h+.33,0,1,.6,1);this.cyl('fence',.1,.02,x,.29,0,10);for(const q of [-.065,.065])this.cyl('iron',.012,.05,x+q,.3,.05,6);
          for(const y of [.55,h*.55,h+.02])this.cyl('iron',.062,.045,x,y,0,10);}
        for(let k=0;k<n;k++){const x0=-L/2+L*k/n+.085,x1=-L/2+L*(k+1)/n-.085,w=x1-x0,c=(x0+x1)/2;for(const y of [.4,h+.16])this.rod('fence',.03,[x0,y,0],[x1,y,0],8);for(const x of [x0,x1])this.rod('fence',.03,[x,.4,0],[x,h+.16,0],8);this.rod('fence',.016,[x0,h*.58,0],[x1,h*.58,0],6);
          this.add('mesh',new THREE.PlaneGeometry(w,h-.24),new THREE.Matrix4().setPosition(c,h/2+.28,0));}
        if(L>1.6)this.panel(name,0,0,L,.35,h,face>0?0:Math.PI,'fence');});this.fences.push([...this.pt(a[0],a[1]),...this.pt(b[0],b[1])]);}}
  pt(x,z){const p=V(x,0,z).applyMatrix4(this.top);return[p.x,p.z];}
  sign(kind,w,h,x,y,z,ry=0){this.signs.push({kind,w,h,part:this.part||'',m:this.top.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z))});}
  // fire wall running along local x, with dark ribs and floodlights
  firewall(x,z,len,h=7,ry=0,t=.45,name='Fire wall'){this.at(x,z,ry,()=>{this.box('white',len,h,t,0,0,0);const n=Math.max(2,Math.round(len/3));
      for(let i=0;i<=n;i++){const px=-len/2+len*i/n;this.box('dark',.55,h+.12,t+.32,px,0,0);}
      for(const s of [-1,1]){this.box('black',.42,.32,.16,s*(len/2-.7),h-.9,s*(t/2+.3));this.box('lamp',.34,.24,.02,s*(len/2-.7),h-.86,s*(t/2+.39));this.lamps.push(V(s*(len/2-.7),h-.8,s*(t/2+.5)).applyMatrix4(this.top));}
      for(const sd of [-1,1]){this.box('concrete',len+.5,.25,.3,0,0,sd*(t/2+.2));this.rod('pipe',.022,[len/2-.7,.3,sd*(t/2+.05)],[len/2-.7,h-.8,sd*(t/2+.05)],6);this.box('galv',.3,.4,.14,len/2-1.05,1.3,sd*(t/2+.07));this.bar('copper',.03,[-len/2+.6,.1,sd*(t/2+.03)],[-len/2+.6,h,sd*(t/2+.03)]);}
      this.box('alu',len+.2,.05,t+.4,0,h+.12,0);this.rod('black',.02,[len/2-.1,h,0],[len/2-.1,h+1.6,0],6);
      this.panel(name,0,t/2+.17,len-1.2,.5,h-.2,0);this.panel(name,0,-t/2-.17,len-1.2,.5,h-.2,Math.PI);
      this.panel(name+' end',len/2+.28,0,.75,.5,h-.2,Math.PI/2);this.panel(name+' end',-len/2-.28,0,.75,.5,h-.2,-Math.PI/2);});}
  building(x,z,w,d,h,o={}){const nm=o.name||'Building';this.at(x,z,o.ry||0,()=>{this.box('white',w,h,d);
      const sides=[[w,0,d/2,0],[w,0,-d/2,Math.PI],[d,w/2,0,Math.PI/2],[d,-w/2,0,-Math.PI/2]];
      for(const[L,px,pz,ry]of sides)this.at(px,pz,ry,()=>{this.box('dark',L+.1,h*.17,.14,0,h*.84,0);this.box('dark',L+.1,.5,.1,0,h*.42,0);if(o.stone)this.box('stone',L+.1,1.1,.12,0,0,0);else this.box('dark',L+.1,.5,.1,0,0,0);
        const n=Math.max(1,Math.round(L/5));for(let i=0;i<=n;i++)this.box('dark',.6,h+.25,.36,-L/2+L*i/n,0,.02);
        if(!o.blank)for(let i=0;i<n;i++){const cx=-L/2+L*(i+.5)/n;this.box('glass',Math.min(3,L/n-1.6),.75,.08,cx,h*.62,.02);this.box('dark',Math.min(3,L/n-1.6)+.16,.08,.16,cx,h*.62-.08,.02);}
        this.panel(nm+' wall',0,.24,L-1,.8,h*.98,0);});
      for(const[L,px,pz,ry]of sides)this.at(px,pz,ry,()=>{const n=Math.max(1,Math.round(L/5));this.box('alu',L+.5,.07,.5,0,h+.24,-.12);
        for(let i=0;i<=n;i+=2){const x=-L/2+L*i/n+.45;this.rod('pipe',.055,[x,.35,.2],[x,h*.98,.2],10);for(let y=1;y<h;y+=1.7)this.box('steel',.16,.04,.1,x,y,.15);this.rod('pipe',.055,[x,.35,.2],[x,.18,.36],10);}
        for(let i=0;i<n;i++){const cx=-L/2+L*(i+.5)/n,ww=Math.min(3,L/n-1.6);if(!o.blank){for(const q of [-.5,-.167,.167,.5])this.box('alu',.05,.75,.05,cx+q*(ww-.05),h*.62,.07);for(const y of [0,.71])this.box('alu',ww,.05,.05,cx,h*.62+y,.07);}
          if(i%3===1){this.box('iron',1.9,2.35,.1,cx,.12,.06);for(const q of [-.47,.47]){this.box('louvre',.88,2.2,.06,cx+q,.14,.12);this.box('black',.03,.2,.05,cx+q*.18,1.1,.17);for(let j=0;j<5;j++)this.box('iron',.6,.03,.02,cx+q,1.75+j*.07,.155);}this.box('dark',2.5,.12,1.1,cx,2.75,.55);this.box('concrete',2.4,.12,1.3,cx,0,.65);this.box('lamp',.3,.08,.12,cx,2.62,.5);}
          else if(i%3===2){this.box('white',.95,.72,.36,cx,.3,.3);this.add('black',new THREE.CircleGeometry(.27,20),new THREE.Matrix4().setPosition(cx-.12,.66,.485));for(const q of [.09,.18,.27])this.add('alu',new THREE.TorusGeometry(q,.006,5,20),new THREE.Matrix4().setPosition(cx-.12,.66,.49));this.cable('white',.025,[[cx+.4,.8,.3],[cx+.62,1.4,.2],[cx+.62,2.6,.16]],8);}}
        this.box('galv',L-1,.07,.22,0,h*.34,.22);for(let i=0;i<Math.round(L/1.6);i++)this.box('steel',.04,.05,.26,-L/2+.9+i*1.6,h*.34-.05,.2);for(let q=0;q<4;q++)this.box('black',L-1.2,.035,.035,0,h*.34+.05,.15+q*.045);});
      this.box('concrete',w-.6,.06,d-.6,0,h,0);
      if(o.roof)for(let i=0;i<o.roof;i++)this.at(-w/2+2+(i%7)*(w-4)/6,-d/2+2.5+Math.floor(i/7)*3,0,()=>{this.box('white',.9,.6,.9,0,h,0);this.cyl('alu',.34,.5,0,h+.6,0,12);});
      if(o.door)this.at(o.door[0],d/2+.02,0,()=>{this.box('louvre',3.6,4.2,.12);for(let i=0;i<14;i++)this.box('iron',3.6,.03,.14,0,.3*i,.01);});
      if(o.flood)for(let i=0;i<o.flood;i++){const px=-w/2+w*(i+.5)/o.flood;this.box('black',.42,.3,.2,px,h-.5,d/2+.35);this.box('lamp',.34,.22,.02,px,h-.46,d/2+.46);this.lamps.push(V(px,h-.5,d/2+.6).applyMatrix4(this.top));}});}
  // power transformer, long axis local x, radiators on +z
  transformer(o={}){const c=o.c||'beige',c2=o.c2||'beigeD',L=o.L||8,W=2.6,H=o.H||3.9,b=.75;
    this.box(c2,L*.92,1.1,W,0,b,0);this.box(c,L*.92,H-1.1,W,0,b+1.1,0);this.box(c,L*.95,.12,W+.2,0,b+1.05,0);this.box(c,L*.95,.12,W+.2,0,b+H,0);
    for(let i=0;i<9;i++){const x=-L*.44+i*L*.11;this.box(c,.13,H-1.2,W+.34,x,b+1.1,0);this.box(c2,.13,.95,W+.34,x,b,0);}
    for(let i=0;i<4;i++)for(const s of [-1,1])this.box(c,.22,H-1.2,.14,s*L*.47,b+1.1,-W*.4+i*W*.27);
    const banks=o.banks||8,bw=L*.98/banks,rad=(s)=>{for(let k=0;k<banks;k++){if(o.gap&&s>0&&o.gap.includes(k))continue;const bx=-L*.49+bw*(k+.5),pw=bw*.79,y0=b+.95,rh=H-.85,zi=W/2+.24;
        for(let f=0;f<13;f++)this.box(c,pw,rh,.028,bx,y0,s*(zi+f*.088));
        const zo=zi+12*.088;for(const e of [zi,zo])for(let i=0;i<6;i++)this.box(c,.05,rh-.16,.03,bx-pw*.42+i*pw*.168,y0+.08,s*(e+(e===zo?.02:-.02)));
        for(const y of [y0+.14,y0+rh-.14]){for(const q of [-.3,.3])this.rod(c,.075,[bx+q*pw,y,s*W/2],[bx+q*pw,y,s*(zo+.09)],10);}
        this.rod(c,.1,[bx-pw*.45,y0+rh+.04,s*(zi+.5)],[bx+pw*.45,y0+rh+.04,s*(zi+.5)],8);
        for(const y of [y0+rh*.25,y0+rh*.5,y0+rh*.75])for(const q of [-1,1])this.box('alu',.014,.03,zo-zi,bx+q*pw*.505,y,s*(zi+zo)/2);
        const R=Math.min(.42,bw*.4);this.cyl(c,R,.3,bx,b+.6,s*(zi+.55),22);this.cyl('black',R*.92,.02,bx,b+.585,s*(zi+.55),22);for(const q of [.35,.62,.85])this.ring('alu',R*q,.008,bx,b+.575,s*(zi+.55));this.cyl('iron',.1,.12,bx,b+.5,s*(zi+.55),10);
        this.cable('black',.014,[[bx+R*.7,b+.62,s*(zi+.8)],[bx+R*.9,b+.35,s*(zi+.6)],[bx+R*.6,b+.45,s*W/2]],8);this.box('yellow',.16,.09,.01,bx+.1,b+.7,s*(zi+.55+R+.005));}};
    // rim bolts, lifting lugs, nameplate, gauges, conduit, breather, earthing
    for(let i=0;i<Math.round(L*3.2);i++)for(const z of [-1,1])for(const y of [b+1.04,b+H-.02])this.cyl('iron',.025,.16,-L*.465+i/3.2*.955,y,z*(W/2+.07),6);
    for(const x of [-L*.42,L*.42])for(const z of [-1,1]){this.box(c,.08,.34,.3,x,b+H+.1,z*W*.38);this.rod('iron',.05,[x-.05,b+H+.3,z*W*.38],[x+.05,b+H+.3,z*W*.38],10);}
    for(const x of [-L*.4,L*.4])for(const z of [-1,1]){this.box(c2,.5,.16,.42,x,b+.05,z*(W/2+.18));this.box(c2,.06,.4,.36,x,b+.2,z*(W/2+.16));}
    this.box('alu',.02,.5,.7,-L*.47-.09,b+2.6,.35);this.box('white',.02,.14,.3,-L*.47-.09,b+3.25,-.7);
    for(let i=0;i<3;i++){this.rod('alu',.1,[-L*.47-.06,b+2.2,-1.05+i*.26],[-L*.47-.14,b+2.2,-1.05+i*.26],14);this.rod('white',.085,[-L*.47-.14,b+2.2,-1.05+i*.26],[-L*.47-.145,b+2.2,-1.05+i*.26],14);}
    this.box('galv',L*.9,.05,.16,0,b+.62,W/2+.14);this.box('galv',L*.9,.1,.012,0,b+.62,W/2+.22);
    for(let i=0;i<6;i++)this.cable('black',.016,[[-L*.4+i*L*.15,b+.7,W/2+.12],[-L*.4+i*L*.15,b+1.3,W/2+.06],[-L*.4+i*L*.15+.1,b+H+.12,W/2-.1],[-L*.4+i*L*.15+.2,b+H+.16,.5]],10);
    for(let i=0;i<4;i++)this.cable('black',.022,[[-L*.47-.6,1.55,.2+i*.16],[-L*.47-.6,.9,.2+i*.16],[-L*.47-.4,.3,.3+i*.16],[-L*.47-.4,-.05,.3+i*.16]],8);
    this.rod('alu',.1,[-L*.43,b+.2,W/2+.42],[-L*.43,b+.95,W/2+.42],14);this.rod('coupling',.085,[-L*.43,b+.3,W/2+.42],[-L*.43,b+.75,W/2+.42],14);this.rod('alu',.02,[-L*.43,b+.95,W/2+.42],[-L*.43,b+1.5,W/2+.1],6);
    this.valve(-L*.36,b+.45,W/2+.3,1.3);this.valve(L*.36,b+.45,W/2+.3,1.3);this.valve(-L*.47-.3,b+.5,-.9,1.3,'x');
    this.bar('copper',.045,[L*.44,b+.3,W/2+.1],[L*.44,.02,W/2+.3]);this.bar('copper',.045,[-L*.44,b+.3,-W/2-.1],[-L*.44,.02,-W/2-.3]);
    for(const x of [-L*.18,L*.2]){this.cyl(c,.26,.22,x,b+H+.1,-.75,18);this.cyl(c,.32,.05,x,b+H+.32,-.75,18);this.bolts([x,b+H+.37,-.75],'y',.27,10,.03,.018);}
    this.cyl('alu',.09,.3,L*.3,b+H+.1,.7,12);this.cyl('red',.05,.08,L*.3,b+H+.4,.7,10);
    for(let i=0;i<4;i++)this.cable(c,.035,[[L*.05+i*.22,b+H+.1,.95],[L*.05+i*.22,b+H+.55,.9],[L*.05+i*.22,b+H+.62,.2],[L*.05+i*.22,b+H+.1,-.3]],12);
    // walkway rail
    for(const z of [-1.1]){for(const y of [.5,1])this.rod('steel',.018,[-L*.44,b+H+y,z],[L*.44,b+H+y,z],6);for(let i=0;i<7;i++)this.rod('steel',.018,[-L*.44+i*L*.147,b+H+.1,z],[-L*.44+i*L*.147,b+H+1,z],6);}
    if(o.radFront!==false)rad(1);if(o.radBack!==false)rad(-1);
    for(const x of [-L*.3,L*.3])for(const z of [-.75,.75]){this.cyl('iron',.24,.2,x,.32,z,14);this.box('iron',.5,.4,.3,x,.4,z);}
    for(const z of [-.75,.75])this.box('iron',L+4,.14,.12,0,.16,z);
    if(o.cons!==false){const cr=o.consR||.72;const cx=(o.consX??-L*.36),cz=o.consZ??0,y=b+H+1.5,len=o.consL||3.4;for(const z of [-1,1])for(const dx of [-.35,.35])this.box(c,.16,1.25,.16,cx+dx,b+H,cz+z*.9);
      const ax=o.consAxis==='x';const p=(t)=>ax?[cx+t,y,cz]:[cx,y,cz+t];this.rod(c,cr,p(-len/2),p(len/2),24);for(const s of [-1,1])this.rod(c,cr+.08,p(s*len/2-.04),p(s*len/2+.04),24);
      const e=p(len/2+.05);if(!ax){for(let i=0;i<20;i++){const a=i/20*6.283;this.rod('iron',.03,[e[0]+Math.cos(a)*(cr+.03),y+Math.sin(a)*(cr+.03),e[2]],[e[0]+Math.cos(a)*(cr+.03),y+Math.sin(a)*(cr+.03),e[2]+.05],6);}this.rod('alu',.17,[cx,y+.1,e[2]],[cx,y+.1,e[2]+.09],16);this.rod('white',.14,[cx,y+.1,e[2]+.09],[cx,y+.1,e[2]+.1],16);this.box('red',.09,.12,.01,cx-.04,y+.08,e[2]+.1);this.rod('alu',.025,[cx,y-.1,e[2]+.05],[cx,y-cr-.4,e[2]+.05],6);this.box('alu',.16,.42,.05,cx+cr*.62,y-.2,e[2]+.05);this.rod(c,.3,[cx-.1,y-cr*.45,-len/2+cz-.06],[cx-.1,y-cr*.45,-len/2+cz-.1],18);}
      this.rod(c,.09,[cx+.7,y-.4,cz],[cx+1.6,b+H+.1,cz],8);this.box('alu',.26,.24,.2,cx+1.05,y-.95,cz);this.valve(cx+1.3,y-.85,cz+.22,.9);}
    const bc=o.cab||'cabinet';this.box(bc,.55,1.9,1.1,-L*.47-.55,1.5,.5);this.box(bc,.62,.05,1.18,-L*.47-.55,3.4,.5);this.box('black',.012,1.76,.015,-L*.47-.83,1.57,.5);this.box('black',.03,.2,.04,-L*.47-.84,2.35,.42);this.box('glass',.012,.3,.24,-L*.47-.83,2.75,.78);this.box('yellow',.012,.16,.16,-L*.47-.83,2.9,.25);for(const y of [1.8,2.4,3])for(const z of [-.03,1.03])this.box('iron',.04,.1,.03,-L*.47-.82,y,z);this.box(c,.5,1.2,.8,-L*.47-.5,1.5,-.8);
    for(const s of [-.2,.2])this.rod('steel',.02,[L*.47+.2,.7,s+.4],[L*.47+.2,b+H+.9,s+.4],6);for(let i=0;i<5;i++){const y=b+1.9+i*.6;for(let j=0;j<7;j++){const a=-1.4+j*.467,a2=a+.467;if(j<6)this.bar('steel',.02,[L*.47+.2+Math.cos(a)*.62,y,.4+Math.sin(a)*.38],[L*.47+.2+Math.cos(a2)*.62,y,.4+Math.sin(a2)*.38]);if(i<4&&j%2===0)this.rod('steel',.01,[L*.47+.2+Math.cos(a)*.62,y,.4+Math.sin(a)*.38],[L*.47+.2+Math.cos(a)*.62,y+.6,.4+Math.sin(a)*.38],5);}}for(let i=0;i<13;i++)this.rod('steel',.014,[L*.47+.2,.9+i*.32,.2],[L*.47+.2,.9+i*.32,.6],5);
    const T=[];if(o.bush!==0){const n=3,bl=o.bush||2.5;for(let i=0;i<n;i++){const x=(o.bushX??.3)+(i-1)*(o.bushGap||2),lean=(i-1)*.28,fz=o.bushLean??.25;this.rod(c,.42,[x,b+H,.3],[x+lean*.8,b+H+.8,.3+fz*.8],18);this.rod(c,.5,[x+lean*.8,b+H+.76,.3+fz*.8],[x+lean*.84,b+H+.84,.3+fz*.84],18);
        this.bolts([x,b+H+.06,.3],'y',.5,12,.05,.022);this.box('alu',.16,.12,.05,x+lean*.5,b+H+.45,.3+fz*.5+.42);const a=[x+lean*.9,b+H+.95,.3+fz*.95],e=[x+lean*(1+bl),b+H+.95+bl,.3+fz*(1+bl)];this.insulator(a,e,.2);T.push([e[0]+lean*.2,e[1]+.35,e[2]+.05]);}}
    return T;}
  // deluge (fire-spray) pipe frame around a rectangle
  deluge(x0,z0,x1,z1,hs=[1.9,4.2,6.2]){for(const y of hs){const t=.055;this.rod('pipe',t,[x0,y,z0],[x1,y,z0],8);this.rod('pipe',t,[x0,y,z1],[x1,y,z1],8);this.rod('pipe',t,[x0,y,z0],[x0,y,z1],8);this.rod('pipe',t,[x1,y,z0],[x1,y,z1],8);
      const n=Math.round((x1-x0)/1.8);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;for(const[z,s]of[[z0,1],[z1,-1]]){this.rod('pipe',.03,[x,y,z],[x+.05,y-.18,z+s*.5],6);this.cyl('red',.035,.07,x+.05,y-.24,z+s*.5,6);}}}
    for(const y of hs)for(const x of [x0,x1])for(const z of [z0,z1])this.rod('pipe',.075,[x-.001,y-.07,z],[x,y+.07,z],10);const top=hs[hs.length-1]+.25;const nx=Math.max(2,Math.round((x1-x0)/2.6)),nz=Math.max(1,Math.round((z1-z0)/3));
    for(let i=0;i<=nx;i++)for(const z of [z0,z1]){const x=x0+(x1-x0)*i/nx;this.cyl('steel',.05,top,x,0,z,8);this.box('steel',.24,.03,.24,x,.22,z);for(const a of [-.08,.08])for(const e of [-.08,.08])this.cyl('iron',.014,.06,x+a,.24,z+e,6);}
    for(let i=1;i<nz;i++)for(const x of [x0,x1])this.cyl('steel',.05,top,x,0,z0+(z1-z0)*i/nz,8);}
  gibPhase(x,z,wallZ,o={}){const y=o.y||3.7,s=Math.sign(z-wallZ),ring=o.ring,r=.3;this.rod('gis',r,[x,y,wallZ],[x,y,z],18);
    const L=Math.abs(z-wallZ),n=Math.max(1,Math.round(L/2.2));for(let i=0;i<=n;i++){const q=wallZ+(z-wallZ)*i/n;this.rod('gis',r+.12,[x,y,q-.06],[x,y,q+.06],18);this.rod('yellow',r+.05,[x,y,q+.075],[x,y,q+.1],18);this.bolts([x,y,q-.1],'z',r+.08,14,.2,.018);if(i<n)this.box('galv',.06,.02,.5,x+r+.1,y+.1,q+(z-wallZ)/n*.02);}this.cyl('gis',.16,.2,x,y+r-.04,wallZ+(z-wallZ)*.55,14);this.cyl('iron',.18,.03,x,y+r+.15,wallZ+(z-wallZ)*.55,14);this.box('gis',.3,.26,.36,x,y-r-.24,wallZ+(z-wallZ)*.7);this.cable('black',.02,[[x+.1,y-r-.2,wallZ+(z-wallZ)*.7],[x+.25,y-r-.5,wallZ+(z-wallZ)*.45],[x+.2,y-r-.1,wallZ+(z-wallZ)*.2],[x+.2,y-r+.05,wallZ]],14);this.valve(x-r-.12,y,z-s*.35,1,'x');this.bar('copper',.035,[x+.16,y-r,z-s*.3],[x+.16,.05,z-s*.3]);
    this.cyl('steel',.14,y-r,x,0,z-s*.3,14);this.box('steel',.5,.04,.5,x,.3,z-s*.3);this.box('steel',.5,.05,.4,x,y-r-.04,z-s*.3);this.bolts([x,.34,z-s*.3],'y',.21,4,.06,.018);for(const a of [-1,1])this.box('steel',.02,.3,.2,x+a*.17,.34,z-s*.3);if(L>4)this.cyl('steel',.14,y-r,x,0,wallZ+s*L*.42,14);
    const e=[x,y+.75,z+s*.55];this.rod('gis',r,[x,y,z-.0],e,18);this.rod('gis',r+.1,[x,y+.7,z+s*.52],[x,y+.82,z+s*.6],18);
    const k=o.bl||2.1,q=[x,y+.9+k*.85,z+s*(.65+k*.5)];this.insulator([x,y+.9,z+s*.65],q,.22);this.ring(ring||'steel',.36,.045,q[0],q[1]+.15,q[2]);return[q[0],q[1]+.4,q[2]+s*.1];}
  lampPost(x,z,ry=0){this.at(x,z,ry,()=>{this.box('concrete',.6,.35,.6);this.cyl('steel',.09,6.2,0,.35,0,14,.055);this.box('galv',.16,.4,.1,0,1,.09);this.rod('steel',.04,[0,6.4,0],[0,6.75,1.3],10);this.box('iron',.26,.09,.6,0,6.72,1.4);this.box('lamp',.2,.02,.48,0,6.7,1.4);this.lamps.push(V(0,6.6,1.4).applyMatrix4(this.top));});}
  bollard(x,z){this.cyl('yellow',.09,.95,x,.04,z,14);this.ball('yellow',.09,x,.99,z,1,.7,1);for(const y of [.35,.65])this.cyl('black',.092,.13,x,y,z,14);}
  manhole(x,z){this.cyl('iron',.36,.03,x,.045,z,24);for(let i=-2;i<3;i++)this.box('black',.5,.012,.03,x,.072,z+i*.1);}
  barrier(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,n=Math.max(1,Math.round(Math.hypot(dx,dz)/2.2));for(let i=0;i<=n;i++){const x=x0+dx*i/n,z=z0+dz*i/n;this.cyl('rust',.03,1.5+(i%2)*.5,x,0,z,8);for(const y of [.3,.8,1.3])this.cyl('rust',.05,.06,x,y,z,8);}for(const y of [.55,1.1])this.rod('rust',.03,[x0,y,z0],[x1,y,z1],8);}
  deck(x,z,w,d,ry=0){this.at(x,z,ry,()=>{const n=Math.round(d/.24);for(let i=0;i<n;i++)this.box('wood',w-(i*37%5)*.08,.05,.22,(i*53%7-3)*.03,.24,-d/2+.24*(i+.5));for(const s of [-.4,.4])this.box('wood',.12,.1,d,s*w,.14,0);});}
  tank(x,z,L,r,ry=0){this.at(x,z,ry,()=>{this.rod('red',r,[-L/2,r+.6,0],[L/2,r+.6,0],28);for(const s of [-1,1]){const g=new THREE.SphereGeometry(r,24,12);this.add('red',g,new THREE.Matrix4().makeScale(.35,1,1).setPosition(s*L/2,r+.6,0));this.box('concrete',.5,.9,r*1.7,s*L*.3,0,0);}});}
  oval(mat,pts,sz,x=0,y=0,z=0,seg=18){this.add(mat,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),new THREE.Matrix4().makeScale(1,1,sz).setPosition(x,y,z));}
  ball(mat,r,x,y,z,sx=1,sy=1,sz=1){this.add(mat,new THREE.SphereGeometry(r,16,12),new THREE.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z));}
  // where a person stands. Real characters are put here by the studio
  worker(x,z,ry=0,y=0){const p=V(x,y,z).applyMatrix4(this.top),e=new THREE.Euler().setFromRotationMatrix(this.top,'YXZ');this.people.push({x:p.x,y:p.y,z:p.z,ry:ry+e.y});}
  v3(x,y,z){return V(x,y,z);}
  // welded green panel fence on a concrete kerb
  vfence(pts,h=2.1,name='Site fence',face=1){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx),n=Math.max(1,Math.round(L/2.5));this.at((a[0]+b[0])/2,(a[1]+b[1])/2,ry,()=>{this.box('concrete',L+.2,.3,.2);for(let k=0;k<=n;k++){const x=-L/2+L*k/n;this.box('vgreen',.07,h,.07,x,.28,0);this.box('black',.08,.03,.08,x,.28+h,0);for(const y of[.6,1.2,1.8])this.box('alu',.09,.04,.02,x,y,.045);}
        for(let k=0;k<n;k++){const w=L/n-.07,c=-L/2+L*(k+.5)/n,g=new THREE.PlaneGeometry(w,h-.05,1,21),p=g.attributes.position,u=g.attributes.uv;for(let j=0;j<p.count;j++){const y=p.getY(j)+h/2;let z=0;for(const f of[.12,.72,1.32,h-.2])z+=Math.max(0,1-Math.abs(y-f)/.06)*.035;p.setZ(j,z);u.setXY(j,u.getX(j)*w/.25,y/.5);}g.computeVertexNormals();this.add('wire',g,new THREE.Matrix4().setPosition(c,.3+h/2,0));}
        this.panel(name,0,0,L,.45,h+.15,face>0?0:Math.PI,'fence');});this.fences.push([...this.pt(...a),...this.pt(...b)]);}}
  tufts(n,x0,z0,x1,z1,h=.45,seed=3,skip){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0);if(skip?.(x,z))continue;const s=h*(.6+r()*.8),a=r()*3.14;for(const q of[0,1.57]){const g=new THREE.PlaneGeometry(s*1.5,s);g.translate(0,s/2,0);g.rotateY(a+q);const N=g.attributes.normal;for(let k=0;k<4;k++)N.setXYZ(k,0,1,0);this.add('veg',g,new THREE.Matrix4().setPosition(x,.03,z));}}}
  bush(x,z,s=1,seed=1){const r=rng(seed*97+5);for(let i=0;i<34;i++){const a=r()*6.28,b=r()*1.3,R=s*(.35+r()*.5),g=new THREE.CircleGeometry(.16*s+.05,5);g.scale(1,.6,1);g.rotateX(r()*3);g.rotateY(r()*6);this.add('leaf',g,new THREE.Matrix4().setPosition(x+Math.cos(a)*Math.sin(b)*R,.1+Math.cos(b)*R*1.1,z+Math.sin(a)*Math.sin(b)*R));}}
  tree(x,z,h=4.5,seed=1){const r=rng(seed*53+9);this.rod('bark',h*.022,[x,0,z],[x+.2,h*.55,z],7,h*.014);for(let i=0;i<6;i++){const a=i*1.05+r(),l=h*(.25+r()*.15),t=[x+.2+Math.cos(a)*l,h*(.72+r()*.25),z+Math.sin(a)*l];this.rod('bark',h*.01,[x+.2,h*(.42+r()*.15),z],t,5,h*.004);for(let k=0;k<26;k++){const g=new THREE.CircleGeometry(.24+r()*.16,5);g.scale(1,.55,1);g.rotateX(r()*3);g.rotateY(r()*6);this.add('leaf',g,new THREE.Matrix4().setPosition(t[0]+(r()-.5)*h*.36,t[1]+(r()-.3)*h*.14,t[2]+(r()-.5)*h*.36));}}}
  heap(mat,x,z,R,h,seed=2){const r=rng(seed),g=new THREE.CircleGeometry(R,40);const q=new THREE.PlaneGeometry(R*2,R*2,26,26);q.rotateX(-Math.PI/2);const p=q.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),d=Math.hypot(X,Z)/R;p.setY(i,d<1?h*Math.pow(1-d*d,1.2)*(.8+.3*Math.sin(X*2.1+seed)*Math.cos(Z*1.7))+(r()-.5)*.07:-.2);}g.dispose();q.computeVertexNormals();this.add(mat,q,new THREE.Matrix4().setPosition(x,.03,z));}
  dunes(z0,depth=60,amp=5,w=320){const g=new THREE.PlaneGeometry(w,depth,60,14);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=(depth/2-z)/depth;p.setY(i,-.05+t*amp*(1+.45*Math.sin(x*.05+1)+.3*Math.sin(x*.13+z*.1)));}g.computeVertexNormals();this.add('sand',g,new THREE.Matrix4().setPosition(0,0,z0-depth/2));}

  build(nStone=5000){const group=new THREE.Group();
    if(this.stones.length){const A=this.stones.map(r=>(r[2]-r[0])*(r[3]-r[1])),T=A.reduce((a,b)=>a+b),R=rng(77),im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),S('#ffffff',{roughness:.85}),nStone),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),C=new THREE.Color(),cols=['#9b8371','#84705f','#a58d79','#8d7866','#75675b','#b09a84'];let i=0;
      this.stones.forEach((r,j)=>{const n=j===A.length-1?nStone-i:Math.round(nStone*A[j]/T);for(let k=0;k<n&&i<nStone;k++,i++){const a=.05+R()*.05;e.set(R()*.5,R()*6,R()*.5);M.compose(V(r[0]+R()*(r[2]-r[0]),.04+a*.22,r[1]+R()*(r[3]-r[1])),q.setFromEuler(e),V(a,a*.55,a*.78));im.setMatrixAt(i,M);im.setColorAt(i,C.set(cols[R()*6|0]));}});
      im.receiveShadow=true;group.add(im);}for(const key in this.b){const [part,k]=key.split('|'),gs=this.b[key];let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
      for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));
      const m=new THREE.Mesh(G,this.m[k]);m.name=k;m.userData.part=part;m.receiveShadow=!FLATS.has(k);m.castShadow=!['sand','pebble','road','grating','earth','turf','field','savan','veg','wire'].includes(k)&&!DARK.has(k);m.userData.cs=m.castShadow;group.add(m);}
    this.b={};for(const q of this.signs){const g=new THREE.PlaneGeometry(q.w,q.h);g.applyMatrix4(q.m);const m=new THREE.Mesh(g,signMat(q.kind));m.name='sign-'+q.kind;m.userData.part=q.part;m.castShadow=false;m.receiveShadow=true;group.add(m);}return group;}
}
// buildings and fire walls are kept as separate parts, so the studio can hide them or make them see-through
for(const [fn,part] of [['building','bld'],['firewall','fw']]){const f=Kit.prototype[fn];Kit.prototype[fn]=function(...a){const old=this.part;this.part=part;const[x,z]=a,ry=part==='bld'?a[5]?.ry||0:a[4]??0,p=this.pt(x,z),e=new THREE.Euler().setFromRotationMatrix(this.top,'YXZ');this.solids.push({x:p[0],z:p[1],hw:a[2]/2,hd:(part==='bld'?a[3]:.6)/2,ry:ry+e.y,part});f.apply(this,a);this.part=old;};}
