// Real plants for the open-country sites: trees, shrubs, bamboo, tall grass, tyre marks and loose soil.
// Plant shapes and leaf pictures come from ez-tree (MIT), bark from Poly Haven (CC0).
import * as THREE from 'three';
const url=n=>new URL('../img/'+n,import.meta.url).href;
export const windT={value:0};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const fr=v=>v-Math.floor(v),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
// the same noise as the ground shader, so grass grows where the ground is green
const gh=(x,y)=>{let a=fr(x*.1031),b=fr(y*.1031),c=fr(x*.1031);const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fr((a+b)*c);};
const gn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(gh(i,j),gh(i+1,j),f),mix(gh(i,j+1),gh(i+1,j+1),f),g);};
export const EDGE=[-62,-40]; // grass begins behind z and left of x
const edge=(x,z)=>Math.min(Math.max(EDGE[0]-z,EDGE[1]-x,x-36,z-15),Math.max(Math.abs(z+2.6)-5,x+36>0?9:-99))+(gn(x*.17,z*.17)-.5)*9+(gn(x*.9,z*.9)-.5)*2.2;
const bare=(x,z)=>gn(x*.12+17,z*.12+17),dry=(x,z)=>gn(x*.06,z*.06)*.65+gn(x*.35,z*.35)*.35;
// ground under the grass: green, straw and bare patches with a soft, broken edge
export function savanna(m){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vGr;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGr=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vGr;float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1.,0.)),f.x),mix(gh(i+vec2(0.,1.)),gh(i+vec2(1.,1.)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 w=vGr.xz;float fine=(gn(w*5.)-.5)*.9+(gn(w*19.)-.5)*.6;float d=min(max(max(${EDGE[0].toFixed(1)}-w.y,${EDGE[1].toFixed(1)}-w.x),max(w.x-36.,w.y-15.)),max(abs(w.y+2.6)-5.,w.x>-36.?9.:-99.))+(gn(w*.17)-.5)*9.+(gn(w*.9)-.5)*2.2+fine;if(d<0.)discard;
   float near=1.-smoothstep(60.,130.,distance(w,cameraPosition.xz));if(gn(w*.12+17.)+fine*.05>.80&&near>.02)discard;
   float dr=smoothstep(.50,.68,gn(w*.06)*.65+gn(w*.35)*.35+fine*.05);vec3 g=mix(vec3(.105,.17,.036),vec3(.30,.25,.115),dr*.8);float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));
   g=mix(g,vec3(.20,.125,.07),.30+.45*smoothstep(.45,.75,gn(w*2.3+7.)));diffuseColor.rgb=g*(.55+l*2.4)*(.82+.36*gn(w*.8+3.))*(1.+.3*(gn(w*7.)-.5));}`);};m.customProgramCacheKey=()=>'savanna';return m;}

let P=null;const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};
const tex=(n,wrap)=>new Promise((ok,no)=>new THREE.TextureLoader().load(url(n),t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;ok(t);},undefined,no));
// leaves: light the whole crown as one volume, and let the wind move it a little
function leafy(m,sway,key){m.onBeforeCompile=s=>{s.uniforms.uW=windT;s.vertexShader='uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  {vec3 o=instanceMatrix[3].xyz;float k=${sway};transformed.x+=k*sin(uW*1.7+o.x*.35+o.z*.21+position.y*.6);transformed.z+=k*.6*sin(uW*1.3+o.z*.4+position.x);}
  #endif`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));};m.customProgramCacheKey=()=>'leafy'+key;return m;}
export function loadNature(){return P||=(async()=>{const[j,ash,oak,aspen,grass,bark,far]=await Promise.all([fetch(url('veg.json')).then(r=>r.json()),tex('v-ash.webp'),tex('v-oak.webp'),tex('v-aspen.webp'),tex('v-grass.webp'),tex('v-bark.jpg',1),tex('v-far.webp')]);
  const T={ash,oak,aspen},S=o=>new THREE.MeshStandardMaterial({roughness:.85,envMapIntensity:.7,...o}),L={},N={mesh:{}};for(const k in T)L[k]=leafy(S({map:T[k],alphaTest:.38,side:THREE.DoubleSide,vertexColors:true}),'.012*position.y','a');
  const B=S({map:bark,color:'#c9b7a4',roughness:1}),D=S({map:bark,color:'#a08c78',roughness:1}),G=S({map:bark,color:'#c5cc7a',roughness:.8});
  for(const k in j){const r=j[k],H=r.h,out=[];for(const w of['b','l']){const q=r[w];if(!q)continue;const p=Float32Array.from(b64(q.p,Int16Array),v=>v/1000),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(b64(q.n,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(b64(q.u,Int16Array),v=>v/1000),2));g.setIndex(new THREE.BufferAttribute(b64(q.i,Uint16Array),1));
     if(w==='l'){let R=0,y0=1e9;for(let i=0;i<p.length;i+=3){R=Math.max(R,Math.hypot(p[i],p[i+2]));y0=Math.min(y0,p[i+1]);}const c=new Float32Array(p.length),cy=(y0+H)/2,ry=(H-y0)/2;for(let i=0;i<p.length;i+=3){const d=Math.hypot(p[i]/R,(p[i+1]-cy)/ry,p[i+2]/R),v=mix(.38,1.12,ss(.15,.85,d))*mix(.78,1.08,(p[i+1]-y0)/(H-y0));c[i]=c[i+1]=c[i+2]=v;}g.setAttribute('color',new THREE.BufferAttribute(c,3));}
     g.computeBoundingSphere();out.push([g,w==='l'?L[r.leaf]:k==='dry'?D:k==='bamboo'?G:B]);}N.mesh[k]={h:H,out};}
  // one clump of tall grass: three crossed cards
  const g=new THREE.BufferGeometry(),p=[],n=[],u=[],x=[],c=[];for(let i=0;i<3;i++){const a=i*1.05+.2,C=Math.cos(a)*.62,Q=Math.sin(a)*.62,o=(i-1)*.14,b=p.length/3;for(const[s,y]of[[-1,0],[1,0],[-1,1],[1,1]]){p.push(s*C+o*Q,y,s*Q-o*C);n.push(s*C*.35,.93,s*Q*.35);u.push(s>0?1:0,y);const v=y?1.25:.42;c.push(v,v,v);}x.push(b,b+1,b+3,b,b+3,b+2);}
  const F=(A,k)=>new THREE.BufferAttribute(new Float32Array(A),k);g.setAttribute('position',F(p,3));g.setAttribute('normal',F(n,3));g.setAttribute('uv',F(u,2));g.setAttribute('color',F(c,3));g.setIndex(x);
  N.grass=[g,leafy(S({map:grass,alphaTest:.3,side:THREE.DoubleSide,vertexColors:true,roughness:1}),'.07*position.y*position.y','g')];
  // far plants: two crossed pictures of the same models
  N.far=[7,4.8,1.7,1.3].map((h,i)=>{const g=new THREE.BufferGeometry(),p=[],n=[],u=[],x=[],W=h*.6,U=i%2*.5,V=.5-(i>>1)*.5;for(const a of[0,1.57]){const b=p.length/3;for(const[s,y]of[[-1,0],[1,0],[-1,1],[1,1]]){p.push(s*W*Math.cos(a),y*h,s*W*Math.sin(a));n.push(s*Math.cos(a)*.4,.8,s*Math.sin(a)*.4);u.push(U+(s+1)/4*.992+.002,V+y*.496+.002);}x.push(b,b+1,b+3,b,b+3,b+2);}g.setAttribute('position',F(p,3));g.setAttribute('normal',F(n,3));g.setAttribute('uv',F(u,2));g.setIndex(x);return g;});N.farM=leafy(S({map:far,alphaTest:.35,side:THREE.DoubleSide}),'0.','f');
  return N;})().catch(e=>{P=null;throw e;});}

const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),w=new THREE.Vector3(),C=new THREE.Color();
function many(root,geo,mat,L,shade){if(!L.length)return;const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((a,i)=>{e.set(a.t||0,a.r||0,0);const s=a.s||1;M.compose(v.set(a.x,a.y||.05,a.z),q.setFromEuler(e),w.set(s*(a.w||1),s*(a.hy||1),s*(a.w||1)));m.setMatrixAt(i,M);m.setColorAt(i,C.set(a.c||'#ffffff'));});m.castShadow=!!shade;m.receiveShadow=true;m.userData.keep=true;m.name='nature';root.add(m);return m;}
const GREEN=['#ffffff','#e9f2c8','#f4ffd9','#d9e6b4','#f2ecc0'];
export async function plantCabinda(root,small){const N=await loadNature(),R=rng(41),pick=a=>a[R()*a.length|0],put=(k,L,sh=true)=>{for(const[g,m]of N.mesh[k].out)many(root,g,m,L,sh);};
  const T=(k,L)=>put(k,L.map(([x,z,h])=>({x,z,s:h/N.mesh[k].h,r:R()*6.28,c:pick(GREEN)})));
  T('tree1',[[-34,-70,6.2],[25,-74,6.8],[-62,-52,6],[52,-84,7],[-9,-108,7]]);T('tree2',[[-19.5,-67,4.6],[9,-71,4.2],[-46,-33,4.8],[-70,-78,5],[37,-96,5.4],[-44,-92,5]]);
  put('bamboo',[[-38,-104,7.6],[-34.8,-105,8.4],[-31.6,-103.6,7.2],[-29,-105.4,6.4],[-41,-105.6,6.2]].map(([x,z,h])=>({x,z,s:h/N.mesh.bamboo.h,w:.62,r:R()*6.28})),false);
  // shrubs: full models near the site, pictures further away
  const S1=[],S2=[],DR=[],F=[[],[],[],[]];let n=0;const want=small?26:46;for(let i=0;i<4000&&n<want;i++){const q=R(),side=q<.4,x=q<.2?-42-R()*26:q<.32?38+R()*24:side?-40+R()*90:-64+R()*134,z=q<.32?-60+R()*72:side?18+R()*20:-63-Math.pow(R(),1.5)*28;if(edge(x,z)<1.2)continue;n++;const a={x,z,s:.6+R()*.75,hy:.75+R()*.5,r:R()*6.28,c:pick(GREEN)};(R()<.55?S1:S2).push(a);if(R()<.5)DR.push({x:x+R()*3-1.5,z:z+R()*3-1.5,s:.55+R()*.6,r:R()*6});}
  S1.push({x:-31,z:-47,y:.55,s:.95,r:2},{x:-27.4,z:-46.4,y:.5,s:.7,r:4},{x:-33.6,z:-55,y:.6,s:1.1,r:1});DR.push({x:-29,z:-47.6,y:.5,s:.9},{x:-34.8,z:-54,y:.5,s:1});put('shrub1',S1);put('shrub2',S2);put('dry',DR,false);
  for(let i=0;i<(small?260:460);i++){const x=-145+R()*270,z=-88-Math.pow(R(),.8)*76;if(bare(x,z)>.8)continue;F[R()<.6?2:3].push({x,z,s:.8+R()*.9,hy:.7+R()*.5,r:R()*6.28,c:pick(['#dfe8c0','#c9d6a2','#eee6b8'])});}
  for(let i=0;i<150;i++){const l=R(),x=l<.6?-145+R()*80:60+R()*65,z=-85+R()*140;if(edge(x,z)<1)continue;F[R()<.5?2:3].push({x,z,s:1+R(),r:R()*6,c:pick(['#dfe8c0','#c9d6a2','#eee6b8'])});}
  for(let i=0;i<420;i++){const x=-148+i*.66+R()*2,k=gn(x*.045+4,2);if(k<.4)continue;const big=R()>.9;F[big?0:R()<.5?2:3].push({x,z:-167+R()*3,s:(big?.42+R()*.2:1.3+R()*1.3)*(.7+k*.6),hy:.85,r:R()*6,c:pick(['#6f7f66','#5f7060','#7b8a6e'])});}
  N.far.forEach((g,i)=>many(root,g,N.farM,F[i],false));
  // tall grass, thick at the edge and larger further back
  const A=[],G=small?6500:13000;for(let i=0;i<G*4&&A.length<G;i++){const k=R();let x,z;if(k<.62){x=-75+R()*150;z=-57-Math.pow(R(),1.7)*42;}else if(k<.76){x=-36-Math.pow(R(),1.5)*34;z=-64+R()*92;}else if(k<.88){if(R()<.5){x=33+Math.pow(R(),1.5)*40;z=-64+R()*92;}else{x=-40+R()*100;z=12+Math.pow(R(),1.5)*34;}}else{x=-130+R()*250;z=-85-R()*70;}const d=edge(x,z);if(d<0&&R()>.05*Math.exp(d*.5))continue;if(d>-.2&&bare(x,z)>.79)continue;const y=ss(.5,.68,dry(x,z)),far=Math.max(0,-z-85)/70,s=(d<1?.28+R()*.25:.42+R()*.46)*(1+far*1.1);C.setHSL(mix(.235,.125,y*(.55+R()*.45))+(R()-.5)*.03,mix(.62,.42,y),mix(.42,.6,y)+(R()-.5)*.1);A.push({x,z,s,w:1+R()*.7+far,hy:.9+R()*.7,r:R()*6.28,c:C.getHex()});}
  // small grass on the bare ground
  for(let i=0;i<(small?260:520);i++){const x=-36+R()*70,z=-58+R()*62;if(gn(x*.2+8,z*.2)<.55||x>-14&&x<4&&z>-52&&z<2||x>-20&&z>-24&&z<4||x>1&&x<27&&z>-24&&z<4)continue;A.push({x,z,s:.12+R()*.16,w:1.1,r:R()*6,c:pick(['#8a9a3c','#b7a860','#74883a'])});}
  many(root,...N.grass,A,false);
  // clods and stones on the red earth
  const cg=new THREE.IcosahedronGeometry(1,1),pp=cg.attributes.position;for(let i=0;i<pp.count;i++){const a=1+.35*(gh(Math.round(pp.getX(i)*9)+40,Math.round(pp.getY(i)*9+pp.getZ(i)*5)+40)-.5);pp.setXYZ(i,pp.getX(i)*a,pp.getY(i)*a*.6,pp.getZ(i)*a);}cg.computeVertexNormals();const K=[];
  for(let i=0;i<(small?700:1700);i++){const z=-60+R()*66,x=-38+R()*46;if(gn(x*.35,z*.35+30)<.45)continue;const ev=x>-20&&x<8&&z<-7;K.push({x,z,y:ev?.05:.055,s:ev?.008+R()*.007:.012+Math.pow(R(),4)*.07,r:R()*6,c:pick(['#7d5647','#8d6653','#6b493c','#a57a62'])});}
  many(root,cg,new THREE.MeshStandardMaterial({roughness:1}),K,false).userData.keep=false;
  tracks(root);return root;}
// tyre marks pressed into the soil
let trk=null;function tracks(root){if(!trk){const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),r=rng(5);for(let y=0;y<256;y+=11){for(const s of[0,1]){g.fillStyle=`rgba(46,26,18,${.3+r()*.25})`;g.beginPath();const x=s?66:22;g.moveTo(x,y+(s?0:7));g.lineTo(x+40,y+(s?7:0));g.lineTo(x+40,y+(s?12:5));g.lineTo(x,y+(s?5:12));g.fill();}}g.fillStyle='rgba(70,42,30,.2)';g.fillRect(18,0,92,256);const f=g.createLinearGradient(0,0,128,0);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(.25,'#000');f.addColorStop(.75,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=f;g.fillRect(0,0,128,256);trk=new THREE.CanvasTexture(c);trk.colorSpace=THREE.SRGBColorSpace;trk.wrapT=THREE.RepeatWrapping;trk.anisotropy=8;}
  const p=[],u=[],x=[],a=[],lane=(P,W=.34)=>{const c=new THREE.CatmullRomCurve3(P.map(([X,Z])=>new THREE.Vector3(X,0,Z))),n=70,L=c.getLength();for(const s of[-.82,.82]){const b=p.length/3;for(let i=0;i<=n;i++){const t=i/n,o=c.getPointAt(t),d=c.getTangentAt(t),k=(.45+.55*gn(t*L*.4+s*9,3))*ss(0,.08,t)*(1-ss(.92,1,t));for(const h of[-1,1]){const m=s+h*W/2;p.push(o.x-d.z*m,.0565,o.z+d.x*m);u.push((h+1)/2,t*L/.7);a.push(1,1,1,k);}if(i<n){const j=b+i*2;x.push(j,j+2,j+1,j+1,j+2,j+3);}}}};
  lane([[-60,-4.6],[-36,-3.6],[-14,-4.4],[1.5,-3]]);lane([[-60,-1.2],[-34,-1.8],[-15,-.6],[1.5,-1]]);lane([[-14,-5],[-17,-16],[-22,-34],[-37,-50],[-60,-58]]);lane([[-36,-6],[-25,-18],[-16,-34],[-15,-52],[-8,-64]]);lane([[-14,-56],[2,-46],[22,-44],[50,-52]]);
  const g=new THREE.BufferGeometry(),F=(A,k)=>new THREE.BufferAttribute(new Float32Array(A),k);g.setAttribute('position',F(p,3));g.setAttribute('uv',F(u,2));g.setAttribute('color',F(a,4));g.setIndex(x);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:trk,transparent:true,vertexColors:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;m.renderOrder=1;m.name='nature';m.userData.flat=true;root.add(m);}

/* The town round the DRCC site: real trees along the walls, short grass on the lawns, and blocks of flats fading into the haze. */
const flatTex=()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d'),r=rng(19);g.fillStyle='#e9dccb';g.fillRect(0,0,1024,1024);for(let i=0;i<9000;i++){g.fillStyle=r()>.5?`rgba(255,250,240,${r()*.12})`:`rgba(90,66,46,${r()*.12})`;g.fillRect(r()*1024,r()*1024,2+r()*4,3+r()*16);}
  for(let j=0;j<4;j++){const y=j*256;g.fillStyle='rgba(120,100,84,.35)';g.fillRect(0,y+244,1024,12);for(let i=0;i<4;i++){const x=i*256,b=(i+j)%2===0;g.fillStyle=['#4b4038','#5d4636','#39404a','#54483e'][r()*4|0];if(b){g.fillStyle='#2d2b2b';g.fillRect(x+36,y+54,184,140);g.fillStyle='#5f4a3a';g.fillRect(x+60,y+66,52,128);g.fillStyle='#d8cbb9';g.fillRect(x+24,y+150,208,58);g.fillStyle='rgba(60,46,36,.35)';g.fillRect(x+24,y+206,208,18);if(r()>.4)for(let k=0;k<5;k++){g.fillStyle=['#b9c7d6','#c05f4c','#e8e4da','#5b7ba0','#d9b04f'][r()*5|0];g.fillRect(x+34+k*38,y+140,26,30+r()*30);}}
    else{g.fillRect(x+82,y+72,92,108);g.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<8;k++)g.fillRect(x+84,y+78+k*13,88,3);g.fillStyle='#b9ab99';g.fillRect(x+74,y+180,108,9);if(r()>.5){g.fillStyle='#d9d9d6';g.fillRect(x+194,y+110,44,34);}}}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;};
let townM=null;
export async function plantDrcc(root,small){const N=await loadNature(),R=rng(87),pick=a=>a[R()*a.length|0],put=(k,L,sh=true)=>{for(const[g,m]of N.mesh[k].out)many(root,g,m,L,sh);},TG=['#cfd8b4','#dfe4c4','#bcc8a0','#e6e2c0'];
  const T=(k,L)=>put(k,L.filter((_,i)=>!small||i%(k==='tree1'?3:2)===0).map(([x,z,h])=>({x,z,y:-.12,s:h/N.mesh[k].h,r:R()*6.28,c:pick(TG)})));
  T('tree1',[[-37,25,6.8],[-38.5,8,6],[-37,-32,7],[-39,-46,6.4],[12,29,6.2],[44,-20,7],[45,-44,6.4],[6,-61,6.6],[-22,-62,7.2],[48,24,6]]);T('tree2',[[-41,17,6.6],[-43,-6,5.8],[-38,-18,6],[-8,29,6],[25,30,5.6],[43,-6,5.6],[24,-60,5.8],[-6,-64,6],[-36,-60,6.4],[36,30,6]]);
  const S1=[],S2=[];for(let i=0;i<(small?14:46);i++){const s=R()*4|0,t=R(),a=s===0?[-33-R()*9,-54+t*70]:s===1?[-31+t*66,-56-R()*7]:s===2?[40+R()*8,-54+t*54]:[-14+t*60,24+R()*7];(R()<.5?S1:S2).push({x:a[0],z:a[1],y:-.1,s:.5+R()*.7,r:R()*6.28,c:pick(TG)});}put('shrub1',S1,false);put('shrub2',S2,false);
  // lawns: short blades, denser when seen from close
  const A=[],lawn=(x0,z0,x1,z1,y,n)=>{for(let i=0;i<n;i++){C.setHSL(.19+R()*.05,.42+R()*.15,.5+R()*.12);A.push({x:x0+R()*(x1-x0),z:z0+R()*(z1-z0),y,s:.10+R()*.09,w:1.1+R()*.5,r:R()*6.28,c:C.getHex()});}};lawn(34.3,-23.8,37.2,1.2,.14,small?1500:4200);lawn(24.7,-18.4,25.9,-16.1,.85,small?160:420);lawn(24.7,-3.5,25.9,-.7,.85,small?200:480);many(root,...N.grass,A,false);
  // the town
  if(!townM){const t=flatTex();townM=new THREE.MeshStandardMaterial({map:t,roughness:.95,vertexColors:true});}
  const P=[],Q=[],U=[],K=[],col=new THREE.Color(),box=(x,z,w,d,h,ry,c)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cs=Math.cos(ry),sn=Math.sin(ry),o=R()*4|0;col.set(c);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i)+h/2,Z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);P.push(x+X*cs+Z*sn,Y-.1,z-X*sn+Z*cs);Q.push(nx*cs+nz*sn,ny,-nx*sn+nz*cs);const top=Math.abs(ny)>.5;U.push(top?.02:((Math.abs(nx)>.5?Z:X)+o*3.2)/12.8,top?.045:Y/12.4);const v=top?.8:1;K.push(col.r*v,col.g*v,col.b*v);}g.dispose();};
  const cols=['#e8c9a2','#d9b48c','#f0e0cc','#cfa684','#e4d5c2','#d8c0a4','#c79a78'];const used=[[3,-16,62,66],[14,-72,14,10],[38,-74,16,10],[-14,-86,14,10],[56,-34,10,14],[58,-62,10,13],[-40,-84,14,10],[78,22,34,10],[-72,0,12,14]];
  let n=0;for(let i=0;i<4000&&n<(small?170:300);i++){const a=R()*6.283,q=62+Math.pow(R(),.75)*300,x=3+Math.cos(a)*q,z=-16+Math.sin(a)*q;if(x>37&&z>-4&&z<22||x>-37&&x<-12&&z>14)continue;const w=11+R()*13,d=10+R()*8;if(z>30&&z<62&&R()<.8)continue;if(used.some(b=>Math.abs(b[0]-x)<b[2]+w/2+3&&Math.abs(b[1]-z)<b[3]+d/2+3))continue;used.push([x,z,w/2,d/2]);n++;const f=2+(R()*5|0),ry=pick([0,0,Math.PI/2])+(R()-.5)*.12,c=pick(cols);box(x,z,w,d,f*3.1+.8,ry,c);if(R()>.35)box(x+R()*3-1.5,z+R()*3-1.5,4,4,f*3.1+3.6,ry,c);}
  const g=new THREE.BufferGeometry(),F=(A,k)=>new THREE.BufferAttribute(new Float32Array(A),k);g.setAttribute('position',F(P,3));g.setAttribute('normal',F(Q,3));g.setAttribute('uv',F(U,2));g.setAttribute('color',F(K,3));const m=new THREE.Mesh(g,townM);m.name='town';m.castShadow=m.receiveShadow=true;root.add(m);
  const B=[[],[],[],[]];for(let i=0;i<(small?320:620);i++){const a=R()*6.283,q=66+Math.pow(R(),.8)*290,x=3+Math.cos(a)*q,z=-16+Math.sin(a)*q;if(x>37&&z>0&&z<18||x>-34&&x<-15&&z>14)continue;if(used.some(b=>Math.abs(b[0]-x)<b[2]+1&&Math.abs(b[1]-z)<b[3]+1))continue;B[R()<.55?0:R()<.5?1:2].push({x,z,y:-.1,s:.8+R()*.6,r:R()*6.28,c:pick(['#b4c08e','#a3b07c','#c6caa0'])});}N.far.forEach((g,i)=>many(root,g,N.farM,B[i],false));return root;}
