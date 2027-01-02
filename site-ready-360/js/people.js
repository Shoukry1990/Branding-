// Real people for the site: rigged characters from the Microsoft Rocketbox library (MIT licence, see people/LICENSE.txt),
// with recorded movements. A Person is one body with its own pose; bodies and clothes are shared between copies.
import { THREE } from './kit.js';
export const CAST=[
 {id:'eng1',g:'m',n:'Site engineer',role:'eng'},{id:'lab1',g:'m',n:'Electrician',role:'lab'},{id:'eng3',g:'m',n:'Safety engineer',role:'eng'},{id:'lab2',g:'m',n:'Labourer',role:'lab'},
 {id:'tech',g:'m',n:'Senior engineer',role:'eng'},{id:'lab3',g:'m',n:'Fitter',role:'lab'},{id:'eng4',g:'m',n:'Electrical engineer',role:'eng'},{id:'weld',g:'m',n:'Welder',role:'lab'},
 {id:'mar1',g:'m',n:'Marcom manager',role:'mar'},{id:'mar2',g:'m',n:'Marcom specialist',role:'mar'},{id:'mar3',g:'m',n:'Marcom photographer',role:'mar'},{id:'mar4',g:'m',n:'Event coordinator',role:'mar'}];
const by=Object.fromEntries(CAST.map(c=>[c.id,c]));export const castOf=id=>by[id]||CAST[0];
const bytes=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};
let moves=null,mvP=null;const bodies={};
export function loadMoves(){return mvP||=fetch('./people/moves.json').then(r=>r.json()).then(j=>{moves={names:j.bones};for(const k in j)if(k!=='bones'){const c=j[k],r=bytes(c.r,Int16Array),tr=[];let o=0;for(const q of c.keep){const a=q&1;tr.push([q>>1,o,a]);o+=a?c.n*4:4;}moves[k]={d:c.d,n:c.n,sp:c.mv?Math.hypot(...c.mv)/100/c.d:0,p:bytes(c.p,Int16Array),r,tr};}return moves;}).catch(e=>{mvP=null;throw e;});}
// pictures are unpacked in the background and handed to the graphics chip one per frame, so a person who appears never stops the view
let send=null;export const sendTex=f=>{send=f;};
const tex=async(f,srgb)=>{const i=new Image();i.src='./people/'+f;try{await i.decode();}catch{if(!i.naturalWidth)return null;}const t=new THREE.Texture(i);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t;};
export function loadBody(id){return bodies[id]||=(async()=>{const[j]=await Promise.all([fetch(`./people/${id}.json`).then(r=>r.json()),loadMoves()]);
  const g=new THREE.BufferGeometry(),P=bytes(j.p,Int16Array),p=new Float32Array(P.length),U=bytes(j.uv,Int16Array),u=new Float32Array(U.length);for(let i=0;i<P.length;i++)p[i]=P[i]/100;for(let i=0;i<U.length;i++)u[i]=U[i]/8192;
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(bytes(j.n,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(bytes(j.si,Uint8Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(bytes(j.sw,Uint8Array),4,true));
  const ix=j.ix.map(x=>bytes(x,Uint16Array)),all=new Uint16Array(ix.reduce((a,b)=>a+b.length,0));let o=0;ix.forEach((x,i)=>{all.set(x,o);g.addGroup(o,x.length,i);o+=x.length;});g.setIndex(new THREE.BufferAttribute(all,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,90,0),160);
  const mats=await Promise.all(j.mats.map(async m=>{const[c,n]=await Promise.all([m.c?tex(m.c,true):null,m.n?tex(m.n,false):null]);const x=new THREE.MeshStandardMaterial({color:m.col||'#fff',map:c,normalMap:n,roughness:m.k==='head'?.62:m.k==='helmet'||m.k==='camera'?.32:.82,metalness:0});if(m.a){x.alphaTest=.35;x.side=THREE.DoubleSide;}if(m.k==='head')x.envMapIntensity=.8;return x;}));
  if(send)for(const m of mats)for(const t of[m.map,m.normalMap])if(t)await send(t);
  // rest pose, and where each body's own bones sit in the shared movement data
  const rest=j.bones.map(b=>({n:b[0],pa:b[1],p:new THREE.Vector3(b[2],b[3],b[4]),q:new THREE.Quaternion(b[5],b[6],b[7],b[8])})),map=moves.names.map(n=>/Caninus|Eye|[Ll]ip|Masseter|Mouth|Cheek|brow|Jaw|Tongue|Nose/.test(n)?-1:rest.findIndex(b=>b.n===n)),w=[],inv=rest.map((b,i)=>{const m=new THREE.Matrix4().compose(b.p,b.q,new THREE.Vector3(1,1,1));w[i]=b.pa<0?m:w[b.pa].clone().multiply(m);return w[i].clone().invert();});
  return{g,mats,rest,map,inv,h:j.h,lid:rest.findIndex(b=>b.n==='LEyeBlinkTop'),rid:rest.findIndex(b=>b.n==='REyeBlinkTop')};})().catch(e=>{delete bodies[id];throw e;});}
let blobG=null,blobM=null;
const ARM=/Clavicle|UpperArm|Forearm|Hand|Finger/;
const Q=new THREE.Quaternion(),Q2=new THREE.Quaternion();
export class Person{
  constructor(id,body){this.id=id;this.c=castOf(id);this.b=body;this.o=new THREE.Group();const s=new THREE.Group();s.scale.setScalar(.01);this.s=s;const bones=body.rest.map(r=>{const b=new THREE.Bone();b.position.copy(r.p);b.quaternion.copy(r.q);return b;});body.rest.forEach((r,i)=>(r.pa<0?s:bones[r.pa]).add(bones[i]));this.bones=bones;
    const m=new THREE.SkinnedMesh(body.g,body.mats);m.bind(new THREE.Skeleton(bones,body.inv),new THREE.Matrix4());m.boundingSphere=body.g.boundingSphere;m.castShadow=false;m.receiveShadow=true;s.add(m);this.m=m;this.o.add(s);this.o.userData.person=this;
    if(!blobG){blobG=new THREE.CircleGeometry(.52,28);blobG.rotateX(-Math.PI/2);const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(8,10,16,.62)');q.addColorStop(.45,'rgba(8,10,16,.34)');q.addColorStop(1,'rgba(8,10,16,0)');g.fillStyle=q;g.fillRect(0,0,64,64);blobM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3});}
    this.sh=new THREE.Mesh(blobG,blobM);this.sh.position.y=.075;this.sh.renderOrder=2;this.o.add(this.sh);
    this.x=0;this.z=0;this.y=0;this.ry=0;this.t=Math.random()*9;this.clip='idle';this.old=null;this.k=1;this.rate=1;this.blink=2+Math.random()*4;const i=moves[this.c.g+'_idle'];this.hr=body.rest[0].p.y*.988/(i.p[1]/100);this.pose(0);}
  play(c,o={}){const once=!!o.once;if(this.clip===c&&!once)return;this.old=this.clip;this.ot=this.t;this.oOnce=this.once;this.clip=c;this.once=once;this.then=o.then||null;this.t=once?0:(o.t??Math.random()*3);this.k=0;}
  has(c){return moves[this.c.g+'_'+c];}
  // armsOnly keeps a seated body in its chair while the hands clap
  lay(c,t,w,once,armsOnly){const m=moves[this.c.g+'_'+c],N=m.n,f0=once?Math.min(t/m.d*N,N-1.001):((t/m.d*N)%N+N)%N,a=f0|0,b=once?Math.min(a+1,N-1):(a+1)%N,k=f0-a,r=m.r,B=this.bones,map=this.b.map;
    for(const[j,o,an]of m.tr){const i=map[j];if(i<0||armsOnly&&!ARM.test(moves.names[j]))continue;const x=an?o+a*4:o;Q.set(r[x]/32767,r[x+1]/32767,r[x+2]/32767,r[x+3]/32767);if(an){const y=o+b*4;Q2.set(r[y]/32767,r[y+1]/32767,r[y+2]/32767,r[y+3]/32767);Q.slerp(Q2,k);}if(w>=1)B[i].quaternion.copy(Q).normalize();else B[i].quaternion.slerp(Q,w);}
    if(armsOnly)return;const p=m.p,h=this.hr,R=B[0].position,X=(p[a*3]+(p[b*3]-p[a*3])*k)/100*h,Y=(p[a*3+1]+(p[b*3+1]-p[a*3+1])*k)/100*h,Z=(p[a*3+2]+(p[b*3+2]-p[a*3+2])*k)/100*h;if(w>=1)R.set(X,Y,Z);else{R.x+=(X-R.x)*w;R.y+=(Y-R.y)*w;R.z+=(Z-R.z)*w;}}
  pose(dt){this.t+=dt*this.rate;const m=moves[this.c.g+'_'+this.clip];if(this.once&&this.t>=m.d-.25){const f=this.then;this.play('idle');f?.();}
    if(this.k<1&&this.old){this.ot+=dt;this.k=Math.min(1,this.k+dt*4);this.lay(this.old,this.ot,1,this.oOnce);const e=this.k*this.k*(3-2*this.k);this.lay(this.clip,this.t,e,this.once);}else this.lay(this.clip,this.t,1,this.once);
    if(this.arms>0)this.lay('clap',this.t+this.x,Math.min(1,this.arms),false,true);
    this.blink-=dt;if(this.blink<0)this.blink=2+Math.random()*4.5;}
  place(){this.o.position.set(this.x,this.y,this.z);this.o.rotation.y=this.ry;}
  dispose(){this.m.skeleton.dispose();this.o.parent?.remove(this.o);}
}
export const speedOf=(p,c)=>moves[p.c.g+'_'+c].sp;
