// The home map: a globe with the countries the marcom team works in. Each country opens its own row of site cards.
import * as THREE from 'three';
import { STEP, SHAPES, LAND } from './world-data.js';
// To add a country: its shape in world-data.js and one line here. at: where its line lands [lon, lat]. see: the view when it opens [lon, lat, degrees across]
export const COUNTRIES=[
 {id:'EGY',n:'Egypt',at:[31.24,30.04],see:[30,27,11]},
 {id:'AGO',n:'Angola',at:[12.3,-5.2],see:[16.5,-11,15]},
 {id:'ZAF',n:'South Africa',at:[24.6,-29.2],see:[24.8,-28.8,16]},
 {id:'MAR',n:'Morocco',at:[-6.2,32.2],see:[-8.5,29,17]},
 {id:'TUN',n:'Tunisia',at:[9.5,34.4],see:[9.6,34.2,9]},
 {id:'BFA',n:'Burkina Faso',at:[-1.6,12.3],see:[-1.6,12.3,9]}];
export const landOf=a=>a.land||(a.id==='cabinda'?'AGO':'EGY');
const HUB=[31.24,30.04],R=Math.PI/180,V=(lo,la,r=1)=>new THREE.Vector3(Math.cos(la*R)*Math.sin(lo*R)*r,Math.sin(la*R)*r,Math.cos(la*R)*Math.cos(lo*R)*r),ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;

function countryGeo(polys){const top=[],side=[],sn=[],line=[],lo=.985,hi=1.02;
  for(const rings of polys){const P=rings.map(r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new THREE.Vector2(r[i],r[i+1]));return o;});
    if(!THREE.ShapeUtils.isClockWise(P[0]))P[0].reverse();P[0].reverse();for(const h of P.slice(1))if(!THREE.ShapeUtils.isClockWise(h))h.reverse();
    const all=P.flat();
    // long triangles are cut up so that the surface follows the curve of the globe
    const cut=(a,b,c,n)=>{const d=[a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)],m=Math.max(...d);if(m<2.5||n>14){for(const p of[a,b,c]){const v=V(p.x,p.y,hi);top.push(v.x,v.y,v.z);}return;}
      if(m===d[0]){const q=a.clone().add(b).multiplyScalar(.5);cut(a,q,c,n+1);cut(q,b,c,n+1);}else if(m===d[1]){const q=b.clone().add(c).multiplyScalar(.5);cut(a,b,q,n+1);cut(a,q,c,n+1);}else{const q=c.clone().add(a).multiplyScalar(.5);cut(a,b,q,n+1);cut(q,b,c,n+1);}};
    for(const t of THREE.ShapeUtils.triangulateShape(P[0],P.slice(1)))cut(all[t[0]],all[t[1]],all[t[2]],0);
    for(const r of P)r.forEach((p,i)=>{const q=r[(i+1)%r.length],a=V(p.x,p.y,lo),b=V(q.x,q.y,lo),c=V(q.x,q.y,hi),d=V(p.x,p.y,hi),n=b.clone().sub(a).cross(a).normalize();for(const v of[a,b,c,a,c,d]){side.push(v.x,v.y,v.z);sn.push(n.x,n.y,n.z);}for(const v of[V(p.x,p.y,hi+.0008),V(q.x,q.y,hi+.0008)])line.push(v.x,v.y,v.z);});}
  const g=(p,n)=>{const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(n)o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return o;};
  return{top:g(top,top.map((v)=>v/hi)),side:g(side,sn),line:g(line)};}

export function makeMap({host,labels,list,onPick,calm}){
  let ren=null,scene,cam,ball,spin,parts={},arcs=[],hubR,raf=0,seen=false,on=true,w=0,h=0,cur=null,t0=0,fly=null,idle=performance.now(),W=null;
  const HOME=()=>({lo:16,la:1,d:home(),t:0}),home=()=>{const a=w/h;return Math.max(4.75,.9+1.34/a/2/Math.tan(14*R));};
  let v={lo:-70,la:12,d:6.4,t:0};
  const lab={};for(const c of list){const b=document.createElement('button');b.className='mpl'+(c.k?' on':'');b.dataset.c=c.id;b.innerHTML=`<b></b><i></i>`;b.querySelector('b').textContent=c.n;b.querySelector('i').textContent=c.k||'';if(!c.k)b.querySelector('i').remove();b.setAttribute('aria-label',c.n+(c.k?`, ${c.k} ${c.k>1?'sites':'site'} in 3D`:', not in 3D yet'));b.tabIndex=-1;b.onclick=()=>onPick(c.id);labels.append(b);lab[c.id]=b;}
  function build(){ren=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;host.append(ren.domElement);
    scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(28,1,.1,20);scene.add(new THREE.HemisphereLight('#cfdcf0','#20242c',1.5));const s=new THREE.DirectionalLight('#fff',3.2);s.position.set(-2.2,2.6,3.2);scene.add(s);const s2=new THREE.DirectionalLight('#ff8a80',1.1);s2.position.set(3,-1,1);scene.add(s2);
    ball=new THREE.Group();spin=new THREE.Group();ball.add(spin);scene.add(ball);
    // land: soft ground colour on the ball, and rows of dots over it
    const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#0c1016';x.fillRect(0,0,1024,512);x.fillStyle='#232a34';const at=[];
    for(const[k,...r]of LAND){const la=k*STEP,n=Math.max(1,Math.round(360*Math.cos(la*R)/STEP)),st=360/n;for(let i=0;i<r.length;i+=2)for(let j=0;j<r[i+1];j++){const lo=-180+(r[i]+j+(Math.abs(k%2))*.5)*st;at.push([lo,la]);x.beginPath();x.ellipse(((lo+450)%360)/360*1024,(90-la)/180*512,2.3/Math.cos(la*R),2.3,0,0,7);x.fill();}}
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;spin.add(new THREE.Mesh(new THREE.SphereGeometry(1,96,64),new THREE.MeshStandardMaterial({map:tx,roughness:.62,metalness:.1})));
    const dot=new THREE.InstancedMesh(new THREE.CircleGeometry(.0054,10),new THREE.MeshBasicMaterial({toneMapped:false}),at.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),z=new THREE.Vector3(0,0,1),o=new THREE.Vector3(1,1,1),col=new THREE.Color(),c0=V(20,5);
    at.forEach(([lo,la],i)=>{const p=V(lo,la,1.003),n=p.clone().normalize();m.compose(p,q.setFromUnitVectors(z,n),o);dot.setMatrixAt(i,m);const f=THREE.MathUtils.smoothstep(n.dot(c0),.62,.86);dot.setColorAt(i,col.set('#3d4654').lerp(new THREE.Color('#a9b3c1'),f));});spin.add(dot);
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(1.15,64,48),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,p;void main(){float f=pow(clamp(dot(normalize(n),normalize(p))*1.02,0.,1.),2.4)*1.1;gl_FragColor=vec4(mix(vec3(.28,.42,.66),vec3(.9,.22,.2),smoothstep(-.3,1.3,n.x-n.y))*f,f);}'})));
    for(const k of list){const g=countryGeo(SHAPES[k.id]),G=new THREE.Group(),T=new THREE.MeshStandardMaterial({color:k.k?'#e01b22':'#e6e9ee',roughness:.42,metalness:.05,side:2,emissive:k.k?'#5c0508':'#1c1f24'}),S=new THREE.MeshStandardMaterial({color:k.k?'#7d0c10':'#8d949f',roughness:.6,side:2}),L=new THREE.LineBasicMaterial({color:k.k?'#ff9a95':'#ffffff',transparent:true,opacity:.9});
      const tm=new THREE.Mesh(g.top,T);tm.userData.c=k.id;G.add(tm,new THREE.Mesh(g.side,S),new THREE.LineSegments(g.line,L));spin.add(G);
      // where the line lands: a thin light and a ring that opens
      const p=V(...k.at),B=new THREE.Group();B.position.copy(p).multiplyScalar(1.021);B.quaternion.setFromUnitVectors(z,p);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,.07,8).rotateX(Math.PI/2).translate(0,0,.035),new THREE.MeshBasicMaterial({color:'#fff'})),tip=new THREE.Mesh(new THREE.SphereGeometry(.0085,16,12),new THREE.MeshBasicMaterial({color:'#fff'})),ring=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({color:k.k?'#fff':'#D71920',transparent:true,side:2,depthWrite:false}));tip.position.z=.07;B.add(pole,tip,ring);G.add(B);
      parts[k.id]={G,T,ring,pin:B,lift:0,p};
      if(k.id!=='EGY'){const a=V(...HUB),ang=a.angleTo(p),pts=[];for(let i=0;i<=48;i++){const e=i/48,s=Math.sin(ang);pts.push(a.clone().multiplyScalar(Math.sin((1-e)*ang)/s).add(p.clone().multiplyScalar(Math.sin(e*ang)/s)).multiplyScalar(1.022+Math.sin(e*Math.PI)*(.05+ang*.24)));}
        const cv=new THREE.CatmullRomCurve3(pts),tu=new THREE.TubeGeometry(cv,90,.0026,8),me=new THREE.Mesh(tu,new THREE.MeshBasicMaterial({color:k.k?'#ff5a5f':'#ffffff',transparent:true,opacity:k.k?.95:.5}));spin.add(me);const run=[0,1,2].map(()=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.0068,12,10),new THREE.MeshBasicMaterial({color:'#fff'}));spin.add(o);return o;});arcs.push({o:k.k?.95:.5,cv,me,n:tu.index.count,run,d:arcs.length*.22,sp:.16/Math.max(.35,ang)});}}
    size();}
  function size(){w=host.clientWidth;h=host.clientHeight;if(!ren||!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;if(!fly&&!cur&&t0)v={...v,d:home()};draw(performance.now());}
  function go(to,ms,then){const a={...v};if(calm){v={...to};fly=null;draw(performance.now());then?.();return;}fly={a,b:to,t:performance.now(),ms,then};kick();}
  const P3=new THREE.Vector3(),N3=new THREE.Vector3();
  function draw(now){if(!ren)return;if(fly){const k=Math.min(1,(now-fly.t)/fly.ms),e=ease(k),{a,b}=fly;for(const i of['lo','la','d','t'])v[i]=a[i]+(b[i]-a[i])*e;if(k>=1){const f=fly.then;fly=null;idle=now;f?.();}}
    const sw=calm||fly?0:Math.sin((now-idle)/5200)*(cur?1:3.2);ball.rotation.x=v.la*R;spin.rotation.y=-(v.lo+sw)*R;
    const d=v.d-1;cam.position.set(0,-Math.sin(v.t)*d,(1+Math.cos(v.t)*d));cam.lookAt(0,0,v.t>0?1*Math.min(1,v.t*2):0);
    // beside the text when the whole globe shows, in the middle when a country is open. Pins keep their size on screen
    const f=Math.min(1,v.t/.5);w>=900?cam.setViewOffset(w,h,-w*(.19-.13*f),-h*(.02-.06*f),w,h):cam.setViewOffset(w,h,0,-h*(.07-.11*f),w,h);const near=Math.min(1,(v.d-1)/(HOME().d-1)*1.35);
    const g=t0?(calm?9:(now-t0)/1000):0;
    for(const k of list){const p=parts[k.id],go=cur===k.id?.034:0;p.lift+=(go-p.lift)*(calm?1:.12);p.G.scale.setScalar(1+p.lift);const r=calm?.6:(now/2200+k.at[0]*.13)%1;p.pin.scale.setScalar(near);p.ring.scale.setScalar(.006+r*.034);p.ring.material.opacity=(1-r)*.9;p.T.emissiveIntensity=cur===k.id?1.5:1;}
    for(const a of arcs){const k=Math.max(0,Math.min(1,(g-.9-a.d)/1.1));a.me.geometry.setDrawRange(0,Math.floor(k*a.n/6)*6);a.me.material.opacity=a.o*(1-.72*f);a.run.forEach((o,i)=>{const u=(g*a.sp+i/3)%1;o.visible=k>=1&&!calm;if(o.visible)o.scale.setScalar(near),o.position.copy(a.cv.getPointAt(i===1?1-u:u));});}
    scene.updateMatrixWorld();cam.updateMatrixWorld();
    for(const k of list){const e=lab[k.id];P3.copy(parts[k.id].p).multiplyScalar(1.021+.082*near).multiplyScalar(1+parts[k.id].lift).applyMatrix4(spin.matrixWorld);const s=N3.copy(P3).normalize().dot(P3.clone().sub(cam.position).normalize())<-.12;P3.project(cam);const X=(P3.x+1)/2*w,Y=(1-P3.y)/2*h;e.classList.toggle('sh',s&&g>.7&&(!cur||cur===k.id)&&X>-30&&X<w+30);e.classList.toggle('cu',cur===k.id);e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`;}
    ren.render(scene,cam);}
  const loop=n=>{raf=0;if(!seen||!on||!ren)return;draw(n);if(!calm||fly)raf=requestAnimationFrame(loop);};
  const kick=()=>{if(!raf&&seen&&on&&ren)raf=requestAnimationFrame(loop);};
  function wake(){if(!seen||!on)return;if(!ren){try{build();}catch(e){console.warn('map',e);host.closest('section')?.classList.add('no3');seen=false;return;}}
    if(!t0){t0=performance.now();go(HOME(),2400);}else kick();if(calm)draw(performance.now());}
  function off(){cancelAnimationFrame(raf);raf=0;if(!ren)return;scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose();}o.dispose?.();});ren.dispose();ren.forceContextLoss();ren.domElement.remove();ren=null;parts={};arcs=[];}
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;seen?wake():(cancelAnimationFrame(raf),raf=0);},{rootMargin:'80px'}).observe(host);new ResizeObserver(size).observe(host);
  // drag to turn, tap a country to open it. Up and down still scrolls the page
  let dn=null;const ray=new THREE.Raycaster(),hit=e=>{if(!ren)return null;const b=host.getBoundingClientRect(),q=new THREE.Vector2((e.clientX-b.left)/w*2-1,1-(e.clientY-b.top)/h*2);ray.setFromCamera(q,cam);return ray.intersectObjects(spin.children.filter(o=>o.isMesh||o.isGroup),true).find(o=>!o.object.material.transparent)?.object.userData.c||null;};
  host.addEventListener('pointerdown',e=>{if(e.button)return;dn={x:e.clientX,y:e.clientY,lo:v.lo,la:v.la,m:0};});
  addEventListener('pointermove',e=>{if(!dn){if(e.pointerType==='mouse'&&e.target===ren?.domElement)host.style.cursor=hit(e)?'pointer':'grab';return;}const x=e.clientX-dn.x,y=e.clientY-dn.y;dn.m=Math.max(dn.m,Math.hypot(x,y));if(dn.m<6||fly)return;const f=(v.d-1)*22/h*2;v.lo=dn.lo-x*f;if(e.pointerType==='mouse')v.la=Math.max(-50,Math.min(60,dn.la+y*f));idle=performance.now();if(calm)draw(idle);});
  addEventListener('pointerup',e=>{const d=dn;dn=null;if(d&&d.m<6&&host.contains(e.target)){const c=hit(e);if(c)onPick(c);else if(cur)onPick(null);}});addEventListener('pointercancel',()=>dn=null);
  return{pick(id,then){cur=id;const c=list.find(x=>x.id===id);if(!c)return go(HOME(),1300,then);const a=w/h,d=1+c.see[2]*R*(w>=900?2.3:2.5)/2/Math.tan(14*R)/Math.min(1,a*1.15);go({lo:c.see[0],la:c.see[1],d,t:.5},1500,then);},
    set(id){cur=id;const c=list.find(x=>x.id===id);if(c&&t0)v={...HOME()};cur=null;},
    awake(x){on=x;x?wake():off();},get v(){return v;},get ready(){return!!ren&&!fly&&!!t0;}};}
