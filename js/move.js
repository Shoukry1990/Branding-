// Moving without mouse skill: one pad that drives like a car, in the design view and on foot.
import { THREE } from './kit.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),UP=V(0,1,0),svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ROWS=[['zoom','Zoom','Further away','Closer','M5 12h14','M12 5v14M5 12h14'],['lift','Height','Lower','Higher','M12 5v14M6 13l6 6 6-6','M12 19V5M6 11l6-6 6 6'],['side','Slide','Slide left','Slide right','M19 12H5M11 6l-6 6 6 6','M5 12h14M13 6l6 6-6 6']];
const VIEWS=[['front','Front',0],['back','Back',Math.PI],['top','Top',null],['left','Left',-Math.PI/2],['right','Right',Math.PI/2]];
export function makeMove(A){
  const $=A.$,st=$('studio'),el=document.createElement('div');el.id='nav';el.hidden=true;
  el.innerHTML=`<button id="nvO" class="btn">${svg('M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3')}Move</button>
<div id="nvB" role="group" aria-label="Move around"><div id="nvH"><b>Move</b><button id="nvX" aria-label="Close the move pad">${svg('M6 6l12 12M18 6L6 18')}</button></div>
<div id="nvP"><button data-k="f" aria-label="Forward">${svg('M6 15l6-6 6 6')}</button><button data-k="l" aria-label="Turn left">${svg('M15 6l-6 6 6 6')}</button><i></i><button data-k="r" aria-label="Turn right">${svg('M9 6l6 6-6 6')}</button><button data-k="b" aria-label="Back">${svg('M6 9l6 6 6-6')}</button></div>
<div id="nvR">${ROWS.map(r=>`<div><button data-r="${r[0]}" data-d="-1" aria-label="${r[2]}">${svg(r[4])}</button><span>${r[1]}</span><button data-r="${r[0]}" data-d="1" aria-label="${r[3]}">${svg(r[5])}</button></div>`).join('')}</div>
<button id="nvG" aria-pressed="false">Go to a spot</button><div id="nvV" role="group" aria-label="See the site from">${VIEWS.map(v=>`<button data-v="${v[0]}">${v[1]}</button>`).join('')}</div></div>`;
  st.append(el);
  let open=true;try{const s=localStorage.getItem('sbs-nav');open=s?s==='1':innerWidth>=900&&innerHeight>560;}catch{}
  const setOpen=(v,keep)=>{open=v;el.classList.toggle('on',v);if(!keep)try{localStorage.setItem('sbs-nav',v?1:0);}catch{}if(!v)arm(false);};
  /* what is being pressed */
  const I={f:0,t:0,zoom:0,lift:0,side:0},K=new Set(),v={f:0,t:0,zoom:0,lift:0,side:0};
  const pad=$('nvP'),knob=pad.querySelector('i');
  // a short press still makes a clear step
  let padT=0,padOff=0;
  const padAt=e=>{const r=pad.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}knob.style.transform=`translate(${x*34}px,${y*34}px)`;
    // close to an arrow means only that arrow; between two arrows means both
    const ax=Math.abs(x),ay=Math.abs(y),sx=ax<.2||ax<ay*.42?0:x,sy=ay<.2||ay<ax*.42?0:y;I.f=-Math.sign(sy)*Math.min(1,Math.abs(sy)*1.5);I.t=Math.sign(sx)*Math.min(1,Math.abs(sx)*1.4);
    for(const b of pad.querySelectorAll('button'))b.classList.toggle('hit',{f:I.f>0,b:I.f<0,l:I.t<0,r:I.t>0}[b.dataset.k]);};
  const padUp=()=>{pad.onpointermove=null;clearTimeout(padOff);padOff=setTimeout(()=>{I.f=I.t=0;knob.style.transform='';pad.querySelectorAll('.hit').forEach(b=>b.classList.remove('hit'));},Math.max(0,190-(performance.now()-padT)));};
  pad.onpointerdown=e=>{if(e.button)return;e.preventDefault();clearTimeout(padOff);try{pad.setPointerCapture(e.pointerId);}catch{}padT=performance.now();A.tap();padAt(e);pad.onpointermove=padAt;};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>{if(pad.onpointermove)padUp();};
  const offs={};const key=(k,d)=>{clearTimeout(offs[k]);A.tap();I[k]=d;},rel=(k,t)=>{clearTimeout(offs[k]);offs[k]=setTimeout(()=>I[k]=0,Math.max(0,t));};
  // the same buttons from a keyboard or a screen reader
  pad.onclick=e=>{const b=e.target.closest('button');if(!b||e.detail)return;const[k,d]={f:['f',1],b:['f',-1],l:['t',-1],r:['t',1]}[b.dataset.k];key(k,d);rel(k,350);};
  for(const b of el.querySelectorAll('#nvR button')){const k=b.dataset.r,d=+b.dataset.d;let t=0,on=false;b.onpointerdown=e=>{if(e.button)return;e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}t=performance.now();on=true;key(k,d);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(on){on=false;rel(k,190-(performance.now()-t));}};b.onclick=e=>{if(!e.detail){key(k,d);rel(k,350);}};}
  el.addEventListener('contextmenu',e=>e.preventDefault());
  const stopAll=()=>{K.clear();for(const k in I)I[k]=0;for(const k in v)v[k]=0;knob.style.transform='';pad.onpointermove=null;};addEventListener('blur',stopAll);
  /* keyboard in the design view. On foot the page already listens to W A S D */
  const MAP={ArrowUp:['f',1],KeyW:['f',1],ArrowDown:['f',-1],KeyS:['f',-1],ArrowLeft:['t',-1],ArrowRight:['t',1],KeyA:['side',-1],KeyD:['side',1],KeyQ:['t',-1],KeyE:['t',1],PageUp:['lift',1],PageDown:['lift',-1],Equal:['zoom',1],NumpadAdd:['zoom',1],Minus:['zoom',-1],NumpadSubtract:['zoom',-1]};
  const busy=e=>e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,select,textarea,[contenteditable],#card,[role=dialog]')||['lm','who','vf','up'].some(i=>$(i)&&!$(i).hidden);
  addEventListener('keydown',e=>{if(A.walk||!usable()||busy(e))return;if(e.code==='Home'){e.preventDefault();return view('front');}if(!MAP[e.code])return;if(!/^Key/.test(e.code))e.preventDefault();if(!e.repeat)A.tap();K.add(e.code);});
  addEventListener('keyup',e=>{K.delete(e.code);if(e.key==='Meta')K.clear();});
  /* where the pad makes sense */
  const usable=()=>!!A.cur&&!A.walk&&!A.vr&&['edit','draw','pick','cam'].includes(A.mode)&&(A.ctl.enabled||!!A.tween&&A.mode!=='cam');
  let shownAs='',hold=false,last=0;
  // is the middle part of the picture free, seen from the end of this line?
  function sight(L,d,r){const C=L.clone().addScaledVector(d,r),q=V();for(const w of[0,-.3,.3]){const D=d.clone().multiplyScalar(-1).applyAxisAngle(UP,w);for(let s=0;s<r*(w?.5:.68);s+=.4){q.copy(C).addScaledVector(D,s);const h=A.high(q.x,q.z);if(h<90&&h>q.y-.3)return false;}}return true;}
  function view(k){const c=A.cur;if(!c)return;stopAll();const L=V(...c.view.look),P=V(...A.vpos()),o=P.clone().sub(L);if(k==='front')return A.fly(P.toArray(),L.toArray(),A.viewFov(),1000);
    if(k==='top'){const h=Math.min(A.ctl.maxDistance*.96,o.length()*1.25),d=o.setY(0).normalize();return A.fly([L.x+d.x*h*.16,L.y+h*.98,L.z+d.z*h*.16],L.toArray(),A.viewFov(),1000);}
    const a=VIEWS.find(x=>x[0]===k)[2],r=Math.min(o.length(),A.ctl.maxDistance*.95),az=Math.atan2(o.x,o.z)+a;let el=Math.min(.6,Math.max(.16,Math.asin(o.y/o.length())));
    // rise until nothing tall stands between the camera and the middle of the site
    const open=el=>{const d=V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));return sight(L,d,r)?d:false;};let d=null;for(;el<1.25&&!(d=open(el));el+=.08);d||=open(1.25)||V(Math.sin(az)*.31,.95,Math.cos(az)*.31);
    A.fly(L.clone().addScaledVector(d,r).toArray(),L.toArray(),A.viewFov(),1100);}
  $('nvV').onclick=e=>{const b=e.target.closest('button');if(b)view(b.dataset.v);};
  let armed=false;function arm(x){armed=x;$('nvG').setAttribute('aria-pressed',x);$('nvG').textContent=x?'Now tap the spot':'Go to a spot';$('stage').style.cursor=x?'crosshair':'';}$('nvG').onclick=()=>arm(!armed);
  $('nvO').onclick=()=>setOpen(true);$('nvX').onclick=()=>setOpen(false);setOpen(open,true);
  const pulse=(x,y)=>{const p=document.createElement('i');p.className='nvp';p.style.left=x+'px';p.style.top=y+'px';st.append(p);setTimeout(()=>p.remove(),700);};
  // fly to what was tapped and stop a few metres in front of it
  const ray=new THREE.Raycaster();function goTo(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),A.cam);ray.far=260;const vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};let p=ray.intersectObjects([A.world,A.group],true).find(h=>vis(h.object)&&h.object.material?.opacity!==0)?.point;if(!p){p=V();if(!ray.ray.intersectPlane(new THREE.Plane(UP,0),p)||p.distanceTo(A.cam.position)>220)return A.toast('Tap the ground, a wall or a piece of equipment.');}
    arm(false);pulse(x,y);const D=p.distanceTo(A.cam.position),n=A.cur.indoor?[1.6,4]:[4.5,14],d=Math.min(D,Math.max(n[0],Math.min(n[1],D*.4))),c=p.clone().addScaledVector(ray.ray.direction,-d);c.y=Math.max(c.y,1.5);A.fly(c.toArray(),p.toArray(),A.viewFov(),900);}
  /* every frame */
  const f=V(),s=V(),o=V(),ease=(a,b,k)=>a+(b-a)*k;
  function step(now){const dt=Math.min(.12,(now-last)/1000);last=now;const foot=A.walk&&!A.vr,u=usable(),as=foot?'foot':u?'on':'';
    if(as!==shownAs){shownAs=as;el.hidden=!as;el.classList.toggle('foot',foot);if(!as)arm(false);stopAll();}
    if(!as)return;if(!foot){const C=A.cam.position,T=A.ctl.target;if(T.y<.15){T.y=.15;A.dirty();}if(C.y<.7){C.y=.7;A.dirty();}}const J={...I};if(!foot)for(const c of K){const[k,d]=MAP[c];J[k]=Math.max(-1,Math.min(1,J[k]+d));}
    if(foot){A.jv.y=-I.f;A.jv.x=0;const t=I.t+(A.keys.ArrowRight?1:0)-(A.keys.ArrowLeft?1:0);v.t=ease(v.t,t,Math.min(1,dt*9));if(Math.abs(v.t)>.02){A.G.yaw-=v.t*1.75*dt;A.G.look=now;}if(I.side)A.jv.x=I.side;return;}
    let any=false;for(const k in v){v[k]=ease(v[k],J[k],Math.min(1,dt*(J[k]?7:10)));if(Math.abs(v[k])<.012&&!J[k])v[k]=0;if(v[k])any=true;}
    if(any!==hold){hold=any;A.hold(any);}if(!any||A.tween)return;
    const cam=A.cam,T=A.ctl.target,C=cam.position;o.copy(T).sub(C);let D=o.length();f.copy(o).setY(0);if(f.lengthSq()<1e-4)f.set(0,0,-1).applyQuaternion(cam.quaternion).setY(0);f.normalize();s.crossVectors(f,UP);
    // higher up means faster, close to things means slower
    const ind=A.cur.indoor,sp=ind?Math.min(5,Math.max(1.6,D*.35)):Math.min(20,Math.max(3.2,D*.5)),mx=f.x*v.f*sp*dt+s.x*v.side*sp*dt*.8,mz=f.z*v.f*sp*dt+s.z*v.side*sp*dt*.8;
    const solid=(x,z)=>{const h=A.high(x,z);return h>=90||h>C.y-.25;},inAlready=solid(C.x,C.z),ok=(x,z)=>A.high(x,z)<90&&(inAlready||A.seeThrough||!solid(x,z));let dx=mx,dz=mz;
    if(mx||mz){const back=A.high(C.x,C.z)>=90&&(C.x+mx-T.x)**2+(C.z+mz-T.z)**2;if(!back&&!ok(C.x+mx,C.z+mz)){if(ok(C.x+mx,C.z))dz=0;else if(ok(C.x,C.z+mz))dx=0;else dx=dz=0;}C.x+=dx;C.z+=dz;T.x+=dx;T.z+=dz;}
    if(v.t){o.copy(T).sub(C).applyAxisAngle(UP,-v.t*1.15*dt);T.copy(C).add(o);}
    if(v.lift){const y=Math.min(C.y+v.lift*sp*.6*dt,A.ctl.maxDistance*.95),lo=ind?.9:1.3;C.y=Math.max(Math.min(lo,C.y),y);if(v.lift<0&&C.y-T.y<D*.06)T.y=Math.max(.6,C.y-D*.06);}
    if(v.zoom){o.copy(C).sub(T);D=o.length();const n=D*Math.exp(-v.zoom*1.1*dt),m=A.ctl.minDistance*1.25;if(n<m){// close enough: keep going forward instead of stopping
        o.normalize();const g=(D-n)+.02;if(!solid(C.x-o.x*g,C.z-o.z*g)||inAlready||A.seeThrough){T.addScaledVector(o,-g);C.addScaledVector(o,-g);C.y=Math.max(C.y,ind?.9:1.3);}}else C.copy(T).addScaledVector(o.normalize(),Math.min(n,A.ctl.maxDistance));}
    A.dirty();}
  // the wheel and a pinch also keep going when they come close, instead of getting stuck
  $('stage').addEventListener('wheel',e=>{if(!usable()||e.deltaY>=0)return;const C=A.cam.position,T=A.ctl.target;o.copy(T).sub(C);if(o.length()<A.ctl.minDistance*1.3)T.addScaledVector(o.normalize(),.9);},{capture:true,passive:true});
  let t0=0,x0=0,y0=0;
  // true when this tap was used to travel
  function tap(e,item){const n=performance.now(),two=n-t0<400&&Math.hypot(e.clientX-x0,e.clientY-y0)<28;t0=n;x0=e.clientX;y0=e.clientY;if(armed||two&&!item){t0=0;goTo(e.clientX,e.clientY);return true;}return false;}
  return{step,tap,view,goTo,pulse,setOpen,get armed(){return armed;},get v(){return v;},I};}
