// A 360° site photo with real-size 3D people and machines standing on its ground, lit by the photo's own sky and sun.
import { THREE, Kit } from './kit.js';
import { mk, forklift, tipper, pallet, cartons } from './machines.js';
import { put } from './models.js';
import { Person, loadBody, speedOf } from './people.js';
import { PL } from './hazards.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,PW=2576,PH=1288,ez=k=>k*k*(3-2*k),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
Kit.prototype.put??=function(...a){put(this,...a);};
export const yawOf=x=>-(x/PW-.5)*2*PI,pitOf=y=>(.5-y/PH)*PI;
export const dirOf=(x,y)=>{const a=(x/PW-.5)*2*PI,e=pitOf(y),c=Math.cos(e);return V(Math.sin(a)*c,Math.sin(e),-Math.cos(a)*c);};
export const pxOf=d=>{const n=d.clone().normalize();return[(Math.atan2(n.x,-n.z)/2/PI+.5)*PW,(.5-Math.asin(n.y)/PI)*PH];};
export function makePano(ren,mats,o){
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,300);cam.rotation.order='YXZ';const rig=new THREE.Group();rig.add(cam);S.add(rig);const DOME=17,MID=V(0,0,0);let inVR=false,dark=0;
  const P=[],U=[],I=[],N=240,M=160;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const d=dirOf(i/N*PW,j/M*PH);P.push(d.x,d.y,d.z);U.push(i/N,1-j/M);}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i;I.push(q,q+1,q+N+2,q,q+N+2,q+N+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const dirs=Float32Array.from(P),shape=h=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const y=dirs[i*3+1],t=y<-.001?Math.min(DOME,h/-y):DOME;a.setXYZ(i,dirs[i*3]*t,y*t,dirs[i*3+2]*t);}a.needsUpdate=true;g.computeBoundingSphere();};
  const ball=(ord,t)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:2,toneMapped:false,depthWrite:false,depthTest:false,transparent:t,opacity:t?0:1}));m.renderOrder=ord;m.frustumCulled=false;S.add(m);return m;};const A=ball(-10,false),B=ball(-9,true);B.visible=false;
  const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.setScalar(o.small?1024:2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:70});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;S.add(sun,sun.target);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90).rotateX(-PI/2),new THREE.ShadowMaterial({opacity:.5,color:'#0b0d14'}));floor.receiveShadow=true;floor.renderOrder=1;S.add(floor);
  // small plate under the viewer's feet, where the photo has no picture
  const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d'),disc=new THREE.Mesh(new THREE.CircleGeometry(.5,64).rotateX(-PI/2),new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false}));const li=new Image();li.onload=()=>{q.fillStyle='#0F1114';q.beginPath();q.arc(256,256,250,0,7);q.fill();q.strokeStyle='#D71920';q.lineWidth=10;q.beginPath();q.arc(256,256,238,0,7);q.stroke();const w=300,h=w*li.height/li.width;q.drawImage(li,256-w/2,256-h/2,w,h);disc.material.map=new THREE.CanvasTexture(c);disc.material.map.colorSpace=THREE.SRGBColorSpace;disc.material.needsUpdate=true;};li.src='./img/logo-white.png';disc.renderOrder=0;S.add(disc);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.945,1,90),new THREE.MeshBasicMaterial({color:'#ff2a22',transparent:true,depthTest:false,toneMapped:false,side:2})),ring2=new THREE.Mesh(ring.geometry,ring.material.clone());for(const r of[ring,ring2]){r.renderOrder=50;r.visible=false;S.add(r);}
  const tex={},env={},pm=new THREE.PMREMGenerator(ren);let id=null,p=null,act=null,jobs=[],men=[],things=new THREE.Group(),fade=1,T=0,W=1,H=1;S.add(things);
  const load=k=>tex[k]||=new Promise((r,j)=>new THREE.TextureLoader().load(`./pano/${k}${o.small?'-s':''}.webp`,t=>{t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.anisotropy=4;r(t);},undefined,e=>{delete tex[k];j(e);}));
  const EYE=()=>p.h,gr=(x,y)=>{const d=dirOf(x,y),t=EYE()/Math.max(.03,-d.y);return V(d.x*t,0,d.z*t);};
  const C={yaw:0,pit:0,fov:70,ty:0,tp:0,tf:70,k:1.4,free:false,base:70};
  // on a tall screen the same view needs a taller angle
  const fv=f=>W<H?clamp(f*1.16,34,88):f;
  function aim(x,y,f=70,k=1.4,cut=false){let a=yawOf(x);while(a-C.yaw>PI)a-=2*PI;while(a-C.yaw<-PI)a+=2*PI;C.ty=a;C.tp=clamp(pitOf(y),-1.02,.9);C.tf=f;C.k=k;if(cut){C.yaw=C.ty;C.pit=C.tp;C.fov=f;if(inVR){rig.rotation.y=yawOf(x)-headYaw();rig.updateMatrixWorld(true);o.onTurn?.();}}}
  // which way the headset looks, measured inside the rig
  const hv=new THREE.Vector3(),headYaw=()=>{const e=cam.matrix.elements;return Math.atan2(e[8],e[10]);};
  async function go(k,cut){const t=await load(k);clear();const same=!id||cut;if(inVR)dark=1;if(!same&&!inVR){B.material.map=A.material.map;B.material.needsUpdate=true;B.visible=true;B.material.opacity=1;fade=0;}A.material.map=t;A.material.needsUpdate=true;id=k;p=PL[k];
    if(!env[k]){const s2=new THREE.Scene(),m=new THREE.Mesh(g,A.material);s2.add(m);env[k]=pm.fromScene(s2,0,.1,300).texture;}S.environment=env[k];S.environmentIntensity=1.4;
    rig.position.y=p.h;MID.set(0,p.h,0);shape(p.h);A.position.y=B.position.y=p.h;const s=dirOf(...p.sun);s.y=Math.max(s.y,.33);s.normalize();sun.userData.d=s;sun.intensity=p.li;floor.material.opacity=p.sh;sun.color.set(s.y<.45?'#ffe6c4':'#fff3e0');focus(V(0,0,-6));}
  const focus=v=>{sun.target.position.copy(v);sun.position.copy(v).addScaledVector(sun.userData.d,34);};
  function clear(){act=null;jobs=[];for(const m of men){m.dead=1;m.p?.dispose();}men=[];S.remove(things);things=new THREE.Group();S.add(things);mark(null);}
  const turnTo=(m,a,k)=>{let d=(a-m.ry)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;m.ry+=d*Math.min(1,k);};
  function man(body,px,py,clip,q={}){const v=q.at||gr(px,py),m={x:v.x,z:v.z,y:q.y||0,ry:q.ry||0,clip,p:null,path:null};men.push(m);m.act=c=>{m.clip=c;if(m.p){m.p.play(c);m.p.rate=1;}};m.face=(x,y)=>{const u=gr(x,y);m.ty=Math.atan2(u.x-m.x,u.z-m.z);};m.me=()=>{m.ty=Math.atan2(-m.x,-m.z);};
    m.walk=(pts,w={})=>{m.path=pts.map(a=>gr(...a));m.v=w.v||1.2;m.then=w.then;m.ty=undefined;m.clip='walk';if(m.p){m.p.play('walk');m.p.rate=m.v/speedOf(m.p,'walk');}};
    if(q.face){const u=gr(...q.face);m.ry=Math.atan2(u.x-m.x,u.z-m.z);}
    loadBody(body).then(b=>{if(m.dead)return;const r=new Person(body,b);r.sh.visible=!q.y;r.sh.material=r.sh.material.clone();r.sh.material.opacity=.55;r.sh.position.y=.012;r.m.castShadow=true;r.play(m.clip);r.k=1;r.old=null;if(m.clip==='walk')r.rate=m.v/speedOf(r,'walk');m.p=r;r.x=m.x;r.z=m.z;r.y=m.y;r.ry=m.ry;r.place();(q.to||things).add(r.o);}).catch(()=>{});return m;}
  const step=(m,dt)=>{if(m.path){const a=m.path[0],dx=a.x-m.x,dz=a.z-m.z,l=Math.hypot(dx,dz),k=m.v*dt;turnTo(m,Math.atan2(dx,dz),dt*7);if(l<=k){m.path.shift();if(!m.path.length){m.path=null;const f=m.then;m.then=null;f?.();}}else{m.x+=dx/l*k;m.z+=dz/l*k;}}else if(m.ty!==undefined)turnTo(m,m.ty,dt*5);if(m.p){m.p.x=m.x;m.p.z=m.z;m.p.ry=m.ry;m.p.pose(dt);m.p.place();}};
  const later=(s,f)=>jobs.push({s,f}),over=(s,f,then)=>jobs.push({s,d:s,f,then,run:1});
  const away=(x,y)=>{const u=gr(x,y).normalize();return Math.atan2(u.x,u.z);};
  // the live moments. bad(): somebody breaks the rule. calm(): the same start, and nothing goes wrong
  const LV={
    lift(){const m=man('eng1',560,930,'idle',{face:[800,900]});act.at=()=>V(m.x,1.05,m.z);act.r=1.08;return{bad:()=>m.walk([[740,915],[872,868]],{v:1.05,then:()=>{m.face(900,1000);m.act('text');act.live();}}),calm:()=>m.walk([[640,960],[700,1010]],{v:1,then:()=>{m.me();m.act('docs');}})};},
    truck(){const t=tipper(mats);things.add(t);const u=gr(2235,720).normalize(),ry=away(2235,720);let d=25,go=0;const m=man('eng1',2520,815,'text',{face:[2240,800]});t.rotation.y=ry;act.snd='truck';act.rev=()=>go&&d>11.8;act.at=()=>V(u.x*(d-4.4),1.15,u.z*(d-4.4));act.r=1.9;const pl=()=>t.position.set(u.x*d,0,u.z*d);pl();act.tick=dt=>{if(go&&d>11.8)d-=dt*(d>17?1.7:.75);pl();};
      return{bad:()=>{go=1;later(2.2,()=>m.walk([[2380,805],[2238,800]],{v:1,then:()=>{m.face(2100,800);m.act('text');act.live();}}));},calm:()=>{later(1,()=>{m.me();m.act('docs');});}};},
    fork(){const f=forklift(mats),ld=mk(mats,k=>{pallet(k,0,0,0);cartons(k,4);});ld.position.set(0,.1,f.loadZ+.03);f.car.add(ld);f.lift(.12);things.add(f);man('lab1',0,0,'sit',{at:V(f.seat[0],0,f.seat[2]),y:f.seat[1],to:f});const u=gr(1212,720).normalize(),a=away(1212,720);let d=24,go=0,ry=a+PI;act.snd='fork';act.at=()=>V(u.x*(d-1.3),1.15,u.z*(d-1.3));act.r=1.5;const m=man('lab2',1470,815,'idle',{face:[1230,800]});const pl=()=>{f.position.set(u.x*d,0,u.z*d);f.rotation.y=ry;};pl();
      act.tick=dt=>{if(go===1&&d>7.6)d-=dt*(d>14?2.1:1.25);if(go===2&&d<30)d+=dt*1.5;pl();};return{bad:()=>{go=1;later(3.4,()=>{act.live();m.walk([[1370,812],[1262,808]],{v:.95,then:()=>{m.face(1100,800);m.act('text');}});});},calm:()=>{go=2;later(1,()=>m.act('docs'));}};},
    helmet(){const m=man('eng1',1085,748,'idle',{face:[960,800]});let hat=null;const hp=V(0,0,0);act.at=()=>V(m.x,1.35,m.z);act.r=.8;act.tick=()=>{if(hat&&m.p){o.hand(m.p,hp);hat.position.set(hp.x,hp.y-.14,hp.z);hat.rotation.set(.5,m.ry,2.5);}};const w=f=>m.walk([[1010,790],[940,812]],{v:1.05,then:()=>{m.me();m.act('talk');f();}});
      return{bad:()=>w(()=>later(1.5,()=>{const f=()=>{if(!m.p){later(.3,f);return;}hat=o.hat(m.p);things.add(hat);o.helmet(m.p,false);m.act('idle2');act.live();};f();})),calm:()=>w(()=>later(2,()=>m.act('docs')))};}};
  function stage(k){act={id:k,isLive:false,tick(){},r:1,live(){if(act.isLive)return;act.isLive=true;act.t=performance.now();o.onLive?.(k);}};Object.assign(act,LV[k]());focus(act.at().setY(0));return act;}
  // ring round a hazard: a fixed spot of the photo or the live one
  let mk0=null;function mark(h){mk0=h;ring.visible=ring2.visible=!!h;}
  const where=h=>{if(act?.id===h){const a=act.at(),d=a.clone().sub(MID),n=d.length();return{d:d.normalize(),r:act.r/n,n,pos:a};}const s=p.spots.find(s=>s.h===h);if(!s)return null;const d=dirOf(s.b[0],s.b[1]),n=d.y<-.01?Math.min(DOME-1,p.h/-d.y):DOME-1;return{d,r:Math.max(s.b[2],s.b[3])/PW*2*PI*.95,n,pos:d.clone().multiplyScalar(n).add(MID)};};
  function at(x,y){return atRay(MID,new THREE.Vector3(x/W*2-1,1-y/H*2,.5).unproject(cam).sub(MID).normalize());}
  // a pointer that does not start in the middle: follow it to the ground or the dome first
  function atRay(o,d){let best=null,bv=1;if(act?.isLive){const w=where(act.id),v=d.angleTo(w.pos.clone().sub(o))/Math.max(.09,w.r*1.25);if(v<bv){bv=v;best=act.id;}}const t=d.y<-.02?Math.min(DOME,(o.y)/-d.y):DOME,q=pxOf(d.clone().multiplyScalar(t).add(o).sub(MID));for(const s of p.spots)for(const b of[s.b,s.b2])if(b){let dx=Math.abs(q[0]-b[0]);dx=Math.min(dx,PW-dx);const v=Math.hypot(dx/(b[2]*1.2),(q[1]-b[1])/(b[3]*1.25));if(v<bv){bv=v;best=s.h;}}return best;}
  const toScreen=d=>{const v=d.clone().multiplyScalar(10).add(MID).project(cam);return v.z>1?null:[(v.x+1)/2*W,(1-v.y)/2*H];};
  let vy=0,vp=0;function drag(dx,dy){const k=cam.fov*PI/180/H;C.free=true;C.yaw+=dx*k;C.pit=clamp(C.pit+dy*k,-1.15,1.2);C.ty=C.yaw;C.tp=C.pit;}
  const fling=(a,b)=>{const k=cam.fov*PI/180/H;vy=a*k;vp=b*k;};
  function tick(dt,run=true){T+=dt;if(!p)return;if(fade<1){fade=Math.min(1,fade+dt/.9);B.material.opacity=1-ez(fade);if(fade===1)B.visible=false;}
    if(run){for(const j of[...jobs]){j.s-=dt;if(j.run)j.f(clamp(1-j.s/j.d,0,1));if(j.s<=0){jobs.splice(jobs.indexOf(j),1);j.run?j.then?.():j.f();}}for(const m of men)step(m,dt);act?.tick(dt);if(act?.snd||men.length)ren.shadowMap.needsUpdate=true;if(act)focus(act.at().setY(0));}
    if(Math.abs(vy)+Math.abs(vp)>.005){C.yaw+=vy*dt;C.pit=clamp(C.pit+vp*dt,-1.15,1.2);C.ty=C.yaw;C.tp=C.pit;const e=Math.exp(-dt*4.5);vy*=e;vp*=e;}
    const e=1-Math.exp(-dt*C.k);C.yaw+=(C.ty-C.yaw)*e;C.pit+=(C.tp-C.pit)*e;C.fov+=(C.tf-C.fov)*e;if(!inVR){cam.fov=fv(C.fov);cam.aspect=W/H;cam.updateProjectionMatrix();cam.position.set(0,0,0);cam.rotation.set(C.pit,C.yaw,0);rig.updateMatrixWorld(true);}else dark=Math.max(0,dark-dt*1.1);
    if(mk0){const w=where(mk0);if(w){const R=w.n,a=(T*.75)%1;for(const[r,z]of[[ring,0],[ring2,a]]){r.position.copy(w.d).multiplyScalar(R).add(MID);r.lookAt(MID);r.scale.setScalar(Math.tan(Math.min(w.r,.5))*R*(1+z*.3));r.material.opacity=z?(1-z)*.8:.95;}}}}
  return{S,cam,rig,MID,headYaw,atRay,get dark(){return dark;},set vr(v){inVR=v;rig.rotation.y=0;dark=v?1:0;if(!v){cam.scale.set(1,1,1);}},get vr(){return inVR;},C,go,load,clear,stage,mark,where,at,toScreen,aim,drag,fling,tick,render(){ren.render(S,cam);},zoom(f){C.tf=clamp(C.tf*f,28,82);C.k=8;},size(w,h){W=w;H=h;},get act(){return act;},get id(){return id;},get p(){return p;},off:(x,y)=>{if(x||y)cam.setViewOffset(W,H,x,y,W,H);else cam.clearViewOffset();}};}
