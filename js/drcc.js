// DRCC, the Delta regional control centre: entrance hall, second floor, third floor with the control room, and the management floor.
// Walls, doors and furniture follow the 1:50 floor plans (sheets 806, 807 and 808). Plan metres are used as written there:
// u runs from axis 1 to axis 7 (48 m), v from axis A to axis D (21 m). The entrance hall has no plan here, so it is sized from its photo.
import { THREE } from './kit.js';
import { storey, LV, pylon, lines, revolving, whole } from './facade.js';
const D=Math.PI/180,U0=-24,V0=-10.5,H=3.1;
export const DPARTS={
 dcr:['Control room','The operators watch the regional grid here day and night. Keep noise, flash and branding away from the desks.'],
 dvw:['Video wall','The live picture of the grid. Never cover it, and ask before anybody films it.'],
 dvip:['VIP viewing lounge','Guests sit here and see the whole control room through the glass. The best place for a short welcome.'],
 dmr:['Meeting room','A table for ten with a screen on the end wall.'],
 dmp:['Multipurpose room','A table for twenty with a glass wall above the control room.'],
 dhall:['Lift hall','Every guest arrives here from the lifts. Good for a welcome sign, but keep the way to the stairs open.'],
 dcaf:['Cafeteria','Has its own bar and a kitchen next door, so it is the natural place for catering.'],
 dlib:['Library','A quiet room for a small group.'],
 dcor:['Corridor','The way between the rooms. Keep at least 1.2 m free.'],
 dcrt:['Open court','An open shaft with glass on both sides that brings in daylight.'],
 drev:['Revolving door','The main way in. Keep both sides free.'],
 dgate:['Security gates','Every guest passes here with a card. Keep the lanes free.'],
 dlob:['Round lobby','Wood slats and a glowing ceiling: the first photo of the visit.'],
 dgr:['Main entrance','Revolving door in the glazed bay, with steps, rails and a canopy. Which side it is on is an assumption until we have a photo.','drcc-in'],
 df2:['Second floor','Meeting room, lift lobby, pantry and offices.','drcc-2'],
 df3:['Third floor','The control room and the VIP viewing lounge.','drcc-3'],
 df4:['Management floor','The 20-seat room above the control room, the library and the cafeteria.','drcc-4'],
 dbay:['Glazed bay','A 3 m wide strip of glass that runs up the building beside the lifts.'],
 dclad:['Cladding boxes','Boxes of five different depths. The rhythm shifts on every floor, as the plans show.'],
 dpan:['Pantry','Small kitchen point with bar stools, useful for coffee.'],
};
/* ---------- a small set of tools on top of the kit, all in plan metres ---------- */
function tools(k){
  const box=(m,u0,v0,u1,v1,h,y=0)=>k.box(m,Math.abs(u1-u0),h,Math.abs(v1-v0),(u0+u1)/2,y,(v0+v1)/2);
  const floor=(m,u0,v0,u1,v1,y=0)=>k.box(m,u1-u0,.05,v1-v0,(u0+u1)/2,y-.05,(v0+v1)/2);
  const ceil=(u0,v0,u1,v1,y=H,m='ceil')=>{const g=new THREE.PlaneGeometry(u1-u0,v1-v0);g.rotateX(Math.PI/2);k.add(m,g,new THREE.Matrix4().setPosition((u0+u1)/2,y,(v0+v1)/2));};
  const spot=(u,v,y=H,r=.09)=>{const g=new THREE.CircleGeometry(r,14);g.rotateX(Math.PI/2);k.add('glow',g,new THREE.Matrix4().setPosition(u,y-.006,v));};
  const spots=(u0,v0,u1,v1,du=2.4,dv=2.2,y=H)=>{const n=Math.max(1,Math.round((u1-u0)/du)),m=Math.max(1,Math.round((v1-v0)/dv));for(let i=0;i<n;i++)for(let j=0;j<m;j++)spot(u0+(u1-u0)*(i+.5)/n,v0+(v1-v0)*(j+.5)/m,y);};
  const part=(p,f)=>{const o=k.part;k.part=k.inside?'':p;f();k.part=o;};
  // a wall between two points. It is also a surface for wall branding, on both faces
  const wall=(u0,v0,u1,v1,o={})=>part('bld',()=>{const L=Math.hypot(u1-u0,v1-v0),ry=-Math.atan2(v1-v0,u1-u0),h=o.h||H,t=o.t||.2,y=o.y||0,m=o.m||'plas';k.at((u0+u1)/2,(v0+v1)/2,ry,()=>{k.box(m,L,h,t,0,y,0);if(m==='plas'&&!y)k.box('skirt',L,.1,t+.03,0,0,0);
      if(L>1.1&&o.p!==0&&!y){k.panel(o.n||'Wall',0,t/2+.012,L-.1,.25,Math.min(h,H)-.12,0);k.panel(o.n||'Wall',0,-t/2-.012,L-.1,.25,Math.min(h,H)-.12,Math.PI);}});
    if(!y)k.fences.push([...k.pt(u0,v0),...k.pt(u1,v1)]);});
  // glass wall with thin posts
  const glass=(u0,v0,u1,v1,h=H,y=0,step=1.6)=>part('bld',()=>{const L=Math.hypot(u1-u0,v1-v0),ry=-Math.atan2(v1-v0,u1-u0),n=Math.max(1,Math.round(L/step));k.at((u0+u1)/2,(v0+v1)/2,ry,()=>{k.box('clear',L,h-.1,.014,0,y+.05,0);k.box('blackg',L,.05,.06,0,y,0);k.box('blackg',L,.05,.06,0,y+h-.05,0);for(let i=0;i<=n;i++)k.box('blackg',.035,h,.05,-L/2+L*i/n,y,0);});if(!y)k.fences.push([...k.pt(u0,v0),...k.pt(u1,v1)]);});
  // a door in a gap: frame, wall above, and leaves that are closed or stand open
  const door=(u0,v0,u1,v1,o={})=>part('bld',()=>{const L=Math.hypot(u1-u0,v1-v0),ry=-Math.atan2(v1-v0,u1-u0),dh=2.2,m=o.m||'plas';k.at((u0+u1)/2,(v0+v1)/2,ry,()=>{k.box(m,L,(o.h||H)-dh,.2,0,dh,0);for(const s of[-1,1])k.box('doorw',.07,dh,.24,s*(L/2-.035),0,0);k.box('doorw',L,.07,.24,0,dh-.07,0);
      const two=L>1.25,w=(L-.14)/(two?2:1);for(const s of two?[-1,1]:[1]){const a=o.open?(o.in?-1:1)*s*84*D:0;k.at(s*(L/2-.07),0,a,()=>{k.box('doorw',w-.01,dh-.09,.045,-s*w/2,.01,0);for(const q of[-1,1])k.box('handle',.13,.025,.03,-s*(w-.13),1.03,q*.055);});}});
    if(!o.open)k.fences.push([...k.pt(u0,v0),...k.pt(u1,v1)]);});
  // surfaces that are only seen from inside, so the room stays visible from outside the building
  const inner=(u0,v0,u1,v1,cu,cv,y0,y1,m,o={})=>part('bld',()=>{const L=Math.hypot(u1-u0,v1-v0);let ry=-Math.atan2(v1-v0,u1-u0);const mu=(u0+u1)/2,mv=(v0+v1)/2;if(Math.sin(ry)*(cu-mu)+Math.cos(ry)*(cv-mv)<0)ry+=Math.PI;k.at(mu,mv,ry,()=>{const pl=(mt,x0,x1,a,b,z=0)=>{const g=new THREE.PlaneGeometry(x1-x0,b-a);k.add(mt,g,new THREE.Matrix4().setPosition((x0+x1)/2,(a+b)/2,z));};
      const W=(o.win||[]).slice().sort((a,b)=>a[0]-b[0]);if(!W.length)pl(m,-L/2,L/2,y0,y1);else{let x=-L/2;for(const[c,w]of W){const a=Math.max(-L/2,c-w/2),b=Math.min(L/2,c+w/2);if(b<=a)continue;if(a>x)pl(m,x,a,y0,y1);pl(m,a,b,y0,.85);pl(m,a,b,2.65,y1);k.box('clear',b-a,1.8,.012,(a+b)/2,.85,-.06);for(const q of[a,b])k.box('alu',.05,1.8,.1,q,.85,-.04);for(const q of[.85,2.6])k.box('alu',b-a,.05,.1,(a+b)/2,q,-.04);x=b;}if(x<L/2)pl(m,x,L/2,y0,y1);}
      if(!o.np&&y0<.3&&L>1.2)k.panel(o.n||'Wall',0,.02,L-.1,.3,Math.min(y1,y0+H)-.15,0);});if(!o.nf)k.fences.push([...k.pt(u0,v0),...k.pt(u1,v1)]);});
  const pt=(u,v)=>[u+U0,v+V0];
  const zone=(kind,u0,v0,u1,v1,n,msg)=>{k.zone(kind,u0+U0,v0+V0,u1+U0,v1+V0,n);const z=k.zones[k.zones.length-1];z.soft=1;if(msg)z.msg=msg;};
  /* furniture. Everything faces +z before it is turned */
  const at=(u,v,ry,f,y=0)=>k.at(u,v,ry*D,f,y);
  const chair=(u,v,ry,head=1)=>at(u,v,ry,()=>{k.cyl('iron',.035,.36,0,.08,0,10);for(let i=0;i<5;i++){const a=i*1.2566;k.bar('iron',.035,[0,.1,0],[Math.sin(a)*.29,.06,Math.cos(a)*.29]);k.ball('blackg',.032,Math.sin(a)*.29,.035,Math.cos(a)*.29);}k.box('chairb',.5,.07,.48,0,.43,.02);k.box('chairb',.46,.55,.035,0,.55,-.24,0,-.12);if(head)k.box('chairb',.28,.16,.035,0,1.12,-.32,0,-.1);for(const s of[-1,1]){k.box('iron',.03,.2,.03,s*.27,.45,-.02);k.box('blackg',.06,.03,.25,s*.27,.65,.02);}});
  const visitor=(u,v,ry)=>at(u,v,ry,()=>{k.box('chairb',.46,.06,.44,0,.43,0);k.box('chairb',.46,.42,.035,0,.5,-.22,0,-.12);for(const s of[-1,1]){k.rod('steel',.012,[s*.23,0,.2],[s*.23,.44,.2],6);k.rod('steel',.012,[s*.23,0,-.2],[s*.23,.5,-.22],6);}});
  const arm=(u,v,ry,n=1,m='leather')=>at(u,v,ry,()=>{const w=n>1?1.55:.86,W=w-.36;k.box(m,w,.06,.74,0,.16,0);for(const s of[-1,1]){k.box(m,.17,.48,.78,s*(w/2-.085),.17,0);for(const z of[-.3,.3])k.box('steel',.03,.17,.03,s*(w/2-.09),0,z);k.box('steel',.03,.02,.63,s*(w/2-.09),0,0);}k.box(m,W,.24,.6,0,.2,.08);for(let i=0;i<n;i++)k.box(m,W/n-.012,.05,.6,(i-(n-1)/2)*W/n,.43,.08);k.box(m,W,.4,.16,0,.36,-.3,0,-.08);for(let i=0;i<=n*6;i++)k.box('leatherd',.007,.34,.006,-W/2+W*i/(n*6),.42,-.214,0,-.08);});
  const tri=(u,v,ry,s=1)=>at(u,v,ry,()=>{const S=new THREE.Shape(),r=.5*s,p=[0,1,2].map(i=>[Math.sin(i*2.0944)*r,Math.cos(i*2.0944)*r]);S.moveTo((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2);for(let i=0;i<3;i++){const q=p[i],n=p[(i+1)%3];S.quadraticCurveTo(q[0]*1.35,q[1]*1.35,(q[0]+n[0])/2,(q[1]+n[1])/2);}const g=new THREE.ExtrudeGeometry(S,{depth:.03,bevelEnabled:false,curveSegments:14});g.rotateX(-Math.PI/2);k.add('oak',g,new THREE.Matrix4().setPosition(0,.45,0));for(const q of p)k.rod('blackg',.022,[q[0]*.95,0,-q[1]*.95],[q[0]*.55,.45,-q[1]*.55],8,.03);});
  const round=(u,v,r=.45,h=.74,m='oak')=>{k.cyl(m,r,.035,u,h-.035,v,36);k.cyl('iron',.045,h-.05,u,.02,v,14);k.cyl('iron',r*.55,.02,u,0,v,28);};
  const screen=(w,h,x,y,z,ry=0,rx=0,uv=[0,0,1,1],m='mon')=>{const g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,uv[0]+a.getX(i)*(uv[2]-uv[0]),uv[1]+a.getY(i)*(uv[3]-uv[1]));k.add(m,g,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,0,'YXZ')).setPosition(x,y,z));};
  const monitor=(x,z,ry,q)=>k.at(x,z,ry,()=>{k.box('blackg',.62,.37,.025,0,.93,0);screen(.6,.345,0,1.115,.0135,0,0,[q/4,0,(q+1)/4,1]);k.box('iron',.05,.2,.04,0,.76,-.03);k.box('iron',.24,.012,.18,0,.745,-.02);});
  const desk=(u,v,ry,o={})=>at(u,v,ry,()=>{const w=o.w||1.6,d=.8;k.box('oak',w,.035,d,0,.71,0);for(const s of[-1,1])k.box('blackg',.04,.71,d-.1,s*(w/2-.06),0,0);k.box('whiteg',w-.2,.4,.02,0,.3,-d/2+.06);if(!o.bare){monitor(.1,-.16,.1,o.q||1);k.box('blackg',.42,.015,.14,.05,.745,.17);k.box('paper',.21,.012,.3,-w*.32,.745,.1,.15);}if(o.ch!==0)chair(0,.75,180);if(o.vis)for(const s of[-1,1])visitor(s*.42,-.95,0);});
  const cabs=(u0,v0,u1,v1,h=2.1)=>part('bld',()=>{const alongU=Math.abs(u1-u0)>Math.abs(v1-v0),L=alongU?u1-u0:v1-v0,n=Math.max(1,Math.round(L/.85));box('whiteg',u0,v0,u1,v1,h-.06,.06);for(let i=1;i<n;i++){const q=L*i/n;alongU?box('skirt',u0+q-.008,v0-.006,u0+q+.008,v1+.006,h-.08,.07):box('skirt',u0-.006,v0+q-.008,u1+.006,v0+q+.008,h-.08,.07);}});
  const tv=(u,v,ry,w=1.5)=>part('bld',()=>at(u,v,ry,()=>{const h=w*.5625;k.box('blackg',w+.05,h+.05,.05,0,1.2,0);screen(w,h,0,1.225+h/2,.027,0,0,[0,0,1,1],'tvs');}));
  const lifts=(u,v0,v1)=>part('bld',()=>{const n=2,s=(v1-v0)/n;for(let i=0;i<n;i++){const v=v0+s*(i+.5);box('steel',u-.115,v-.62,u-.1,v+.62,2.2);box('iron',u-.12,v-.006,u-.1,v+.006,2.2);box('skirt',u-.13,v-.7,u-.1,v-.62,2.28);box('skirt',u-.13,v+.62,u-.1,v+.7,2.28);box('skirt',u-.13,v-.7,u-.1,v+.7,.08,2.2);box('blackg',u-.12,v+.82,u-.1,v+.92,.22,1.05);box('glow',u-.123,v+.855,u-.12,v+.885,.03,1.17);}});
  const conf=(u,v,L,W,n)=>{ // boat-shaped table with chairs all round
    const S=new THREE.Shape(),l=L/2,w=W/2;S.moveTo(-l,-w*.55);S.quadraticCurveTo(0,-w*1.32,l,-w*.55);S.lineTo(l,w*.55);S.quadraticCurveTo(0,w*1.32,-l,w*.55);S.closePath();const g=new THREE.ExtrudeGeometry(S,{depth:.045,bevelEnabled:false,curveSegments:24});g.rotateX(-Math.PI/2);k.add('oak',g,new THREE.Matrix4().setPosition(u,.7,v));k.box('blackg',L*.62,.004,W*.2,u,.745,v);for(let i=-1;i<2;i++)k.box('alu',.32,.006,.13,u+i*L*.2,.748,v);for(const s of[-1,1])k.box('blackg',L*.1,.7,W*.42,u+s*L*.27,0,v);k.box('blackg',.2,.06,.17,u-L*.06,.75,v+.02);const m=Math.floor((n-2)/2);for(let i=0;i<m;i++){const x=u-l+L*(i+.5)/m,q=Math.abs((x-u)/l),z=w*(1-.42*q*q)+.42;chair(x,v-z,0);chair(x,v+z,180);}chair(u-l-.5,v,90);chair(u+l+.5,v,-90);};
  const plant=(u,v,s=1)=>{k.cyl('whiteg',.19*s,.42*s,u,0,v,20,.23*s);k.cyl('soil',.2*s,.02,u,.41*s,v,16);k.bush(u,v,.55*s,Math.round(u*7+v));};
  return{box,floor,ceil,spot,spots,wall,glass,door,inner,pt,zone,at,chair,visitor,arm,tri,round,screen,desk,cabs,tv,lifts,conf,plant,part,monitor};
}
/* ---------- the building around a floor: outer walls seen from inside, columns and the storeys below ---------- */
const WIN=[[.9,1.24],[3.91,1.24],[8.65,.64],[10.48,1.24],[14.1,1.24],[17,1.84],[21.9,1.24],[26.4,1.24],[28.4,.64],[32.6,1.24],[36.5,3.04],[43,1.24],[45.8,.64]];
function shell(k,t,low,west){const w=WIN.filter(a=>a[0]>(west||0)).map(([a,b])=>[a+b/2-24,b]),u0=west||.3;
  const mid=(u0+47.7)/2,L=x=>x.map(([c,b])=>[c+24-mid,b]);t.inner(u0,.3,47.7,.3,mid,10,0,H,'plas',{win:L(w),n:'Outer wall'});t.inner(u0,20.7,47.7,20.7,mid,10,0,H,'plas',{win:L(w).map(([c,b])=>[-c,b]),n:'Outer wall'});t.inner(47.7,.3,47.7,20.7,24,10.5,0,H,'plas',{win:[[-6.5,1.24],[-3.4,1.24],[3.6,1.24],[7,1.24]],n:'Outer wall'});if(!west)t.inner(.3,.3,.3,20.7,24,10.5,0,H,'plas',{win:[[-7,1.24],[-3.4,1.24],[3.4,1.24],[7,1.24]],n:'Outer wall'});
  for(const u of[0,8,16,24,32,40,48])for(const v of[0,7,14,21]){if(west&&u<west||u===8&&v%21||u===24&&v===14||u===48&&(v===7||v===14))continue;const U=Math.min(47.65,Math.max(.35,u)),V=Math.min(20.65,Math.max(.35,v));t.part('bld',()=>k.box('plas',.62,H,.62,U,0,V));k.solids.push({x:U+U0,z:V+V0,hw:.31,hd:.31,ry:0});}
  // the storeys below, with the real façade
  k.box('facade',47.3,low.top-low.y-.02,20.4,24,low.y,10.5);k.box('asph',170,.1,150,24,low.y-.12,10.5);k.box('pave',64,.12,38,24,low.y-.08,10.5);LV.forEach(([y,h],f)=>{if(low.y+y+h<=low.top+.5)storey(k,f,low.y+y,h);});
}
/* ---------- the control room, used by the third floor and seen from above on the management floor ---------- */
const CRP=[[3.05,5.75],[4.9,5.1],[6.6,4.1],[11.5,4.1],[11.5,5.4],[13.35,5.9],[13.6,9.2],[13.6,14],[13.35,17.1],[11.5,17.7],[11.5,19.3],[6.6,19.3],[4.9,18.1],[3.05,17.5]];
const arcU=v=>2.35+.78*((v-11.65)/5.85)**2;
function control(k,t,hi){const C=[8,11.65],T=7;k.poly('plank',[...CRP,[2.35,11.65]],0);
  // slatted walls, dark strips where they meet, and doors
  const seg=(a,b,o={})=>t.inner(...CRP[a],...CRP[b],...C,o.y||0,T,'slat',{np:o.np||hi,nf:hi||o.nf,n:'Control room wall'});
  seg(0,1,{y:2.2,np:1,nf:1});seg(1,2);seg(2,3);seg(3,4);seg(4,5);seg(8,9);seg(9,10);seg(10,11);seg(11,12);seg(12,13,{y:2.2,np:1,nf:1});
  for(const[a,b]of[[0,1],[12,13]]){const p=CRP[a],q=CRP[b];if(!hi)t.door(...p,...q,{m:'plas',h:2.21});else t.inner(...p,...q,...C,0,2.2,'doorw',{np:1,nf:1});}
  const G=CRP.map((p,i)=>[p[0]+(8-p[0])*.012,p[1]+(11.65-p[1])*.012,i]);for(const i of[1,2,3,4,5,8,9,10,11,12]){const p=G[i];for(const j of[i-1,i+1]){const q=G[j],L=Math.hypot(q[0]-p[0],q[1]-p[1]),f=.17/L;t.inner(p[0],p[1],p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,...C,0,T,'dim',{np:1,nf:1});}}
  // the wall above and below the two viewing rooms
  if(!hi){t.inner(13.6,9.2,13.6,14,...C,H,4,'dim',{np:1,nf:1});t.inner(13.6,9.2,13.6,14,...C,6.9,T,'dim',{np:1,nf:1});t.glass(13.62,9.2,13.62,14,2.9,4,1.6);}
  else{t.glass(13.62,9.2,13.62,14,2.9,0,1.6);t.inner(13.6,9.2,13.6,14,...C,2.9,4,'dim',{np:1,nf:1});}
  for(const[a,b]of[[5,6],[7,8]])t.inner(...CRP[a],...CRP[b],...C,2.9,T,'slat',{np:1,nf:1});
  if(hi)for(const[a,b]of[[5,6],[7,8]])t.inner(...CRP[a],...CRP[b],...C,0,2.9,'slat',{np:1,nf:1});
  // black wall and the curved video wall
  const N=18,P=[...Array(N+1)].map((_,i)=>{const v=5.85+11.6*i/N;return[arcU(v),v];});for(let i=0;i<N;i++)t.inner(...P[i],...P[i+1],14,11.65,0,T,'blackw',{np:1,nf:hi});
  const M=8,q=[...Array(M+1)].map((_,i)=>{const v=6.9+9.5*i/M;return[arcU(v)+.16,v];});for(let i=0;i<M;i++){const a=q[i],b=q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);k.at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],-(b[0]-a[0])),()=>{k.box('blackg',L+.02,2.94,.1,0,1.23,-.06);t.screen(L,1.42,0,3.42,.002,0,0,[1-(i+1)/M,.5,1-i/M,1],'wallscr');t.screen(L,1.42,0,2,.002,0,0,[1-(i+1)/M,0,1-i/M,.5],'wallscr');});}
  for(const[v,w,a]of[[15.2,1.3,0],[13.3,1.3,1],[11.6,1.3,1],[9.7,.5,2],[8.7,.5,2],[7.7,.5,2]])k.at(arcU(v)+.2,v,90*D,()=>{k.box('blackg',w+.06,a===2?.46:.22,.05,0,4.42,-.03);t.screen(w,a===2?.42:.18,0,4.42+(a===2?.23:.11),0,0,0,[0,a===0?.75:a===1?.5:0,a===2?.5:1,a===0?1:a===1?.75:.5],'led');});
  // operator desks: a curved white desk with a glass top and three screens
  const cons=(u,v,ry,n=1,s=0)=>k.at(u,v,ry*D,()=>{const R=4.6,A=.4,Q=8;for(let i=0;i<Q;i++){const a=-A+2*A*(i+.5)/Q,x=Math.sin(a)*R,z=R-Math.cos(a)*R;k.box('whiteg',2*A*R/Q+.03,.05,.92,x,.7,z,-a);k.box('mint',2*A*R/Q+.02,.012,.9,x,.752,z,-a);k.box('whiteg',2*A*R/Q+.02,.55,.03,x,.15,z-.38,-a);}for(const a of[-A*.93,-.0,A*.93]){k.box('whiteg',.32,.7,.72,Math.sin(a)*R,0,R-Math.cos(a)*R,-a);}
      for(let i=-1;i<2;i++){const a=i*.145;k.at(Math.sin(a)*R,R-Math.cos(a)*R-.2,-a,()=>t.monitor(0,0,0,(i+1+s)%4));}k.box('blackg',.42,.02,.15,-.25,.765,.2);k.box('blackg',.42,.02,.15,.42,.765,.19);k.box('blackg',.2,.07,.2,-.85,.765,.25,.3);k.box('paper',.3,.012,.21,.95,.765,.28,-.2);k.ball('blackg',.035,.75,.775,.22,1,.5,1.5);
      for(let i=0;i<n;i++)t.chair((i-(n-1)/2)*.95+(n>1?0:.1),1.12,180+(i?12:-8));});
  cons(6.35,15.1,68,1,0);cons(5.85,11.65,90,2,1);cons(6.35,8.2,112,2,2);cons(9.35,11.65,90,1,3);t.chair(10.6,7.1,210);t.chair(8.2,16.6,300);k.cyl('blackg',.15,.34,5.9,0,13.7,16,.18);
  t.at(5.4,18,40,()=>{k.box('whiteg',.62,.9,.6);k.box('iron',.6,.14,.58,0,.9,0);});
  // ceiling: white bands that follow the curve, with light slots between them
  const cg=new THREE.ShapeGeometry(new THREE.Shape([...CRP,[2.35,11.65]].map(p=>new THREE.Vector2(p[0],p[1]))));cg.rotateX(Math.PI/2);k.part=k.inside?'':'bld';k.add('ceilp',cg,new THREE.Matrix4().setPosition(0,T,0));k.part='';
  for(const[r,y]of[[3.2,6.95],[6,6.95],[8.8,6.95]]){const g=new THREE.RingGeometry(r+4,r+4.13,40,1,-.72,1.44);g.rotateX(Math.PI/2);k.part=k.inside?'':'bld';k.add('glow',g,new THREE.Matrix4().setPosition(-3.6,y,11.65));k.part='';}
}
/* lifts, stairs, toilets and the open court are the same on every upper floor */
function core(k,t){const{wall,door,floor,ceil,box}=t;wall(41.9,9,41.9,14,{p:0});t.lifts(41.9,9.4,13.6);wall(41.9,9,47.7,9,{p:0});wall(44.8,9,44.8,14,{t:.3,p:0});wall(41.9,14.1,44.8,14.1);wall(44.8,14.1,44.8,15,{p:0});door(44.8,15,44.8,15.9);
  wall(39.7,16,41.2,16);wall(41.9,16,43.2,16,{p:0});wall(44.2,16,47.7,16,{p:0});door(41.2,16,41.9,16);door(43.2,16,44.2,16);wall(39.7,14.3,39.7,20.7,{n:'Hall wall'});
  floor('gtile',41.9,9,47.7,20.7,-.002);t.zone('live',41.9,9,47.7,14,'Lift shafts and stairs');t.zone('live',44.8,14,47.7,16,'Stairs');t.zone('live',39.8,16.1,47.7,20.7,'Toilets');
  for(let i=0;i<12;i++)box('concrete',45,9.3+i*.28,46.2,9.3+(i+1)*.28,.16*(i+1));box('steel',46.3,9.3,46.35,13,1);
  wall(24.1,9,24.1,14.2,{t:.3,n:'Court wall'});wall(30.5,9,30.5,14.2,{t:.3,n:'Court wall'});t.glass(24.2,9.15,30.4,9.15);t.glass(24.2,14.05,30.4,14.05);floor('pebble',24.2,9.2,30.4,14,-.02);t.zone('live',24.2,9.2,30.4,14,'Open court');for(const[u,v]of[[25.6,10.6],[27.4,12.4],[29,10.9]])t.plant(u,v,2.1);
  // stair 2, service lift and shafts
  wall(18.8,16,25.8,16,{n:'Service wall'});wall(25.8,16,25.8,20.7,{p:0});wall(18.9,17,18.9,20.7,{p:0});wall(15.7,17,18.9,17,{p:0});t.zone('live',15.7,16.1,25.8,20.7,'Stairs, service lift and shafts');floor('gtile',15.7,16.1,25.8,20.7);for(let i=0;i<11;i++)box('concrete',20.6+i*.28,17.6,20.6+(i+1)*.28,19,.16*(i+1));ceil(15.7,16,25.8,20.7);ceil(39.7,14.1,47.7,20.7);ceil(41.9,9,47.7,14.1);}
const lane=['Keep the way out clear','Lifts and stairs are the escape route. Leave this part free.'];

/* ================= the floors ================= */
function F2(k,t,sh=1){const {floor,ceil,spots,wall,glass,door,desk,cabs}=t;if(sh)shell(k,t,{y:-10.3,top:-.07});core(k,t);
  floor('marble',8.4,7.2,41.9,9);floor('marble',8.4,9,13.6,14.1);floor('marble',13.6,12.3,19,14.2);floor('marble',15.7,14.2,39.7,16);floor('marble',38,9,41.9,14.2);ceil(8.4,7.2,41.9,9);ceil(8.4,9,13.6,14.1);ceil(13.6,12.3,19,14.2);ceil(15.7,14.2,39.7,16);ceil(37,9,41.9,14.2);spots(8.6,7.2,41.5,9,2.2,2);spots(16,14.2,39.3,16,2.2,2);spots(37.8,9.3,41.7,14,2,2);spots(8.6,9.2,13.4,14,2.2,2);
  // meeting room F-289
  floor('gtile',30.65,9.2,37.05,14.1);ceil(30.65,9.2,37.05,14.1,H,'ceilp');wall(30.6,9.1,37.1,9.1,{n:'Meeting wall'});wall(30.6,14.15,37.1,14.15,{n:'Corridor wall'});door(37.1,9.25,37.1,10.2,{open:1,in:1});wall(37.1,10.2,37.1,14.15,{n:'Meeting wall'});cabs(31.1,13.55,36.4,14.04,2.45);t.box('plas',30.7,13.5,36.6,14.05,.62,2.47);t.conf(33.9,11.55,3.7,1.3,10);t.tv(30.78,11.35,90,1.35);k.box('whiteg',.5,.75,.7,31.05,0,11.5);k.box('blind',.03,2.5,.95,30.78,.25,9.95);
  for(const u of[32,33.9,35.8]){ceil(u-.31,10.05,u+.31,12.95,H-.02);k.part=k.inside?'':'bld';for(let i=0;i<4;i++){k.cyl('whiteg',.1,.16,u,H-.17,10.45+i*.7,18);t.spot(u,10.45+i*.7,H-.165,.075);}k.part='';}
  // offices and closed technical side
  floor('carpetg',8.4,.3,41.9,7.1,.001);floor('carpetg',41.9,.3,47.7,6.6);ceil(8.4,.3,47.7,7.1);for(const q of[12.3,16,20.2,24.2,28,32,35.9,40.2])wall(q,.3,q,7.1,{p:0});let u=8.5;for(const d of[9.2,14.7,16.6,22.7,25.3,30.4,32.5]){if(d-u>.3)glass(u,7.2,d,7.2);door(d,7.2,d+.95,7.2);u=d+.95;}glass(u,7.2,35.9,7.2);wall(35.9,7.15,39,7.15,{n:'Corridor wall'});door(39,7.15,40,7.15);wall(40,7.15,41.9,7.15,{p:0});wall(41.95,.3,41.95,5.4,{p:0});door(41.95,5.4,41.95,6.6);wall(41.95,6.65,47.7,6.65,{p:0});wall(41.95,6.65,41.95,7.6,{p:0});door(41.95,7.6,41.95,8.6);wall(41.95,8.6,41.95,9,{p:0});floor('gtile',42,6.7,47.7,8.9);
  for(const q of[11,14,19,26.8,29.4,34.8]){desk(q,1.7,180);desk(q,3.1,0);}desk(22.4,2.2,180,{vis:1});desk(38.4,2,180);desk(37.4,5.2,0);desk(44.6,1.9,180,{w:2,vis:1});t.arm(44.4,5.6,180,2);t.arm(46.6,4.8,-90);
  k.part=k.inside?'':'bld';k.box('dim',8,H,20.4,4.3,0,10.5);k.box('dim',5.4,H,3.1,16.3,0,10.65);k.box('dim',3.9,H,5,20.9,0,11.6);k.box('dim',7.2,H,6.5,12,0,17.4);k.part='';k.panel('Corridor wall',8.33,10.6,6.4,.25,2.9,90*D);k.panel('Corridor wall',16.3,9.08,5.2,.25,2.9,Math.PI);
  floor('carpetg',25.8,16.1,36.2,20.7);floor('gtile',36.3,16.1,39.6,20.7);ceil(25.8,16,39.7,20.7);u=25.9;for(const d of[28.8,31.8])u=(glass(u,16.05,d,16.05),door(d,16.05,d+.95,16.05),d+.95);glass(u,16.05,36.2,16.05);for(const q of[30.8,36.25])wall(q,16.05,q,20.7,{p:0});desk(28,18.6,0,{vis:1});desk(35,18.4,180);desk(35,19.8,0);
  // pantry
  wall(36.25,16.05,37.9,16.05);door(37.9,16.05,38.9,16.05,{open:1,in:1});wall(38.9,16.05,39.7,16.05,{p:0});t.box('whiteg',38.95,16.5,39.58,20.2,.88);t.box('dim',38.93,16.5,39.6,20.2,.04,.88);t.box('whiteg',38.97,16.6,39.58,17.3,1.9);k.box('iron',.4,.36,.4,39.2,.92,18.6);k.box('oak',.42,.05,4,36.6,1.02,18.4);for(let i=0;i<5;i++)t.at(37.15,16.9+i*.75,-90,()=>{k.cyl('chairb',.17,.05,0,.7,0,18);k.cyl('steel',.02,.7,0,0,0,8);k.cyl('steel',.18,.02,0,0,0,18);});
  const c=t.zone;c('live',0,0,8.35,21,'Restricted area');c('live',13.6,9.1,22.9,14.1,'Restricted area');c('live',8.4,14.1,15.7,20.7,'Closed rooms');c('live',8.4,.3,41.9,7.1,'Offices');c('live',41.9,.3,47.7,9,'Offices and technical room');c('live',25.8,16.1,36.2,20.7,'Offices');c('route',40.3,9.2,41.8,14.1,'Lifts and stairs',lane);}
function F3(k,t,sh=1){const {floor,ceil,spots,wall,glass,door,desk,cabs}=t;if(sh)shell(k,t,{y:-14.3,top:-.07});core(k,t);control(k,t);
  // corridors, lift hall
  floor('marble',13.6,7.2,41.9,9);floor('marble',13.6,14.2,39.7,16);floor('marble',37.4,9,41.9,14.2);ceil(13.6,7.2,41.9,9);ceil(13.6,14.2,39.7,16);ceil(37.4,9,41.9,14.2);spots(14.4,7.2,41.5,9,2.2,2);spots(14.4,14.2,39.3,16,2.2,2);spots(37.6,9.3,41.7,14,2,2);
  door(13.6,7.3,13.6,9.1,{open:1,m:'plas'});door(13.6,14.3,13.6,16,{open:1,m:'plas',in:1});wall(13.5,7.2,15.8,7.2,{p:0});wall(13.5,16.1,15.7,16.1,{p:0});door(15.7,16.05,17.2,16.05);wall(17.2,16.05,18.8,16.05,{p:0});door(36.4,7.3,36.4,9,{open:1});door(37.5,14.15,39.6,14.15,{open:1});
  // VIP lounge
  floor('gtile',13.7,9.2,22.4,14.1);ceil(13.7,9.2,22.4,14.1);spots(14,9.4,22.2,13.6,1.6,1.4);wall(13.6,9.1,19.8,9.1,{n:'Lounge wall'});door(19.8,9.1,21.4,9.1,{open:1});wall(21.4,9.1,22.5,9.1);wall(22.5,9.1,22.5,14.15,{n:'Lounge wall'});wall(13.6,14.15,22.5,14.15,{n:'Lounge wall'});glass(13.75,9.25,13.75,14.05,H,0,2.4);
  k.box('rug',3.9,.012,2.9,16.5,0,11.5);t.arm(14.75,10.4,55);t.arm(14.65,12.7,120);t.arm(16.3,9.85,0);t.arm(17.35,9.85,0);t.arm(18.6,11.6,-90,2);t.arm(16.9,13.1,180,2);t.tri(15.8,11.2,15);t.tri(17.1,11.9,200,.9);t.round(20.85,11.7,.55);for(const a of[45,135,225,315])t.chair(20.85+Math.sin(a*D)*.95,11.7+Math.cos(a*D)*.95,a+180);t.tv(22.36,11.7,-90,1.5);cabs(17.9,13.65,22.3,14.02,.85);t.plant(14.2,13.6,1.1);
  // glazed office room, north and south offices
  floor('carpetg',30.6,9.2,37.3,14.1);ceil(30.6,9.2,37.3,14.1);spots(30.8,9.4,37.2,14);wall(30.6,9.1,37.4,9.1,{n:'Hall wall'});wall(30.6,14.15,37.4,14.15,{n:'Corridor wall'});wall(37.35,9.1,37.35,10.6,{p:0});door(37.35,10.6,37.35,12.2);wall(37.35,12.2,37.35,14.1);t.zone('live',30.6,9.2,37.3,14.1,'Closed office');desk(32,11.6,90);desk(35.5,11.6,-90);
  floor('carpetg',11.7,.3,42,7.1,.001);floor('carpetg',42,.3,47.7,6.6);floor('gtile',.3,.3,11.5,4);floor('gtile',42,6.7,47.7,8.9);ceil(13.7,.3,47.7,7.1);ceil(.3,.3,6.6,4);floor('gtile',11.7,17.8,15.7,20.7);floor('carpetg',25.8,16.1,39.6,20.7);ceil(25.8,16,39.7,20.7);
  wall(11.65,.3,11.65,5.4,{p:0});wall(13.45,5.9,13.6,7.2,{p:0});for(const u of[15.9,19.4,24,27.7,30.3,36.1,40.2])wall(u,.3,u,7.1,{p:0});wall(41.95,.3,41.95,5.4,{p:0});door(41.95,5.4,41.95,6.6);wall(41.95,6.65,47.7,6.65,{p:0});wall(41.95,6.65,41.95,7.6,{p:0});door(41.95,7.6,41.95,8.6);wall(41.95,8.6,41.95,9,{p:0});
  let u=16;for(const d of[18.4,22.6,24.8]){glass(u,7.2,d,7.2);door(d,7.2,d+.95,7.2);u=d+.95;}glass(u,7.2,30.1,7.2);door(30.4,7.2,31.4,7.2);wall(31.4,7.2,39.1,7.2,{n:'Corridor wall'});door(39.1,7.2,40.1,7.2);wall(40.1,7.2,41.9,7.2,{p:0});wall(31.8,.3,31.8,5,{p:0});wall(30.3,5,31.8,5,{p:0});wall(40.2,5.1,41.9,5.1,{p:0});
  cabs(15.95,1,16.35,6.8);cabs(23.55,1,23.95,6.8);cabs(32.3,6.65,36,7.05);cabs(36.3,6.65,39,7.05);cabs(47.2,1,47.6,6.4);
  desk(14.6,2,180,{vis:1});desk(17.9,1.6,180);desk(17.9,3,0);desk(21,1.7,180,{vis:1});desk(21,5.6,0);desk(26.2,1.6,180);desk(26.2,3,0);desk(26.2,5.4,180);desk(28.8,1.7,180);desk(28.8,5.8,0);desk(34.7,1.9,-90,{vis:1});desk(38.6,1.9,180);desk(37.4,5,90);desk(44.6,1.8,180,{w:2,vis:1});t.arm(34,5.6,180);t.arm(43.5,5.6,180);t.arm(44.7,5.6,180);
  wall(25.8,16.05,26.6,16.05,{p:0});u=26.6;for(const d of[28.2,32.4,38])u=(glass(u,16.05,d,16.05),door(d,16.05,d+.95,16.05),d+.95);wall(u,16.05,39.7,16.05,{p:0});for(const q of[29.7,35.7])wall(q,16.05,q,20.7,{p:0});desk(27.6,18.6,0,{vis:1});desk(31.2,18.2,180);desk(31.2,19.6,0);desk(34.2,18.2,180);desk(34.2,19.6,0);desk(37.4,19,0);cabs(29.2,16.4,29.6,20.4);cabs(39.2,16.6,39.6,20.3);
  // rest area with a spiral stair, and the technical space behind the video wall
  wall(.3,5.7,3.05,5.75,{p:0});for(let i=0;i<15;i++){const a=i*.36;k.box('oak',.95,.05,.36,1.7+Math.sin(a)*.6,.2+i*.2,1.7+Math.cos(a)*.6,a+Math.PI/2);}k.cyl('steel',.07,3.2,1.7,0,1.7);t.arm(5.6,1.1,0,2,'leatherk');t.arm(4,2,90,1,'leatherk');t.arm(7.2,2,-90,1,'leatherk');k.box('oak',1.2,.35,.7,5.6,0,2.1);t.box('dim',8.4,1.7,11.4,2.2,1.05);t.box('dim',8,3.3,11,3.8,.9);
  const c=t.zone;c('live',.3,.3,13.6,3.9,'Operators’ rest area');c('live',11.7,3.9,13.4,5.8,'Closed office');c('live',.3,3.9,3,20.7,'Technical area');c('live',3,19.4,15.7,20.7,'Technical area');c('live',11.7,17.9,15.7,19.5,'Service area');c('live',2.4,6.4,10.9,16.9,'Operators’ desks and video wall');c('live',13.6,.3,41.9,7.1,'Offices');c('live',41.9,.3,47.7,9,'Offices and technical room');c('live',25.8,16.1,39.6,20.7,'Offices');
  c('route',40.3,9.2,41.8,14.1,'Lifts and stairs',lane);}
function F4(k,t,sh=1){const {floor,ceil,spots,wall,glass,door,desk,cabs}=t;if(sh)k.at(0,0,0,()=>control(k,t,1),-4);
  // slab and storeys below stop at the control room
  if(sh){k.box('facade',34,4,20.4,30.7,-4.12,10.5);storey(k,3,-4,4);shell(k,t,{y:-18.3,top:-4.12},13.6);}core(k,t);floor('gtile',.3,.3,11.5,3.9);t.inner(.3,.3,11.6,.3,6,3,0,H,'plas',{win:[[-3.8,1.24],[.6,.64],[4.4,1.24]],np:1});t.inner(.3,.3,.3,3.9,5,2,0,H,'plas',{np:1});wall(.3,4,11.6,4,{p:0});wall(11.6,.3,11.6,4,{p:0});
  floor('marble',13.8,7.2,41.9,9);floor('marble',13.8,14.2,39.7,16);floor('marble',37.4,9,41.9,14.2);ceil(13.8,7.2,41.9,9);ceil(13.8,14.2,39.7,16);ceil(37.4,9,41.9,14.2);spots(19.4,7.2,41.5,9,2.2,2);spots(19.4,14.2,39.3,16,2.2,2);spots(37.6,9.3,41.7,14,2,2);
  // multipurpose room
  floor('carpetg',13.8,9.2,22.4,14.1);ceil(13.8,9.2,22.4,14.1);spots(14.2,9.4,22.2,13.9,1.7,1.5);wall(13.7,9.1,20,9.1,{n:'Meeting wall'});door(20,9.1,21.5,9.1,{open:1});wall(21.5,9.1,22.5,9.1);wall(22.5,9.1,22.5,14.15,{n:'Screen wall'});wall(13.7,14.15,20,14.15,{n:'Meeting wall'});door(20,14.15,21.5,14.15,{open:1,in:1});wall(21.5,14.15,22.5,14.15);t.conf(17.9,11.65,5.7,1.7,18);t.tv(22.36,11.65,-90,2.1);k.fences.push([...k.pt(13.7,9.1),...k.pt(13.7,14.2)]);
  // management offices
  floor('carpetg',11.7,.3,41.9,7.1,.001);floor('carpetg',41.9,.3,47.7,8.9);ceil(11.7,.3,47.7,7.1);wall(13.6,7.1,18.9,7.1,{p:0});wall(13.7,7.2,13.7,9.1,{p:0});wall(18.95,7.2,18.95,7.5,{p:0});door(18.95,7.5,18.95,8.5);wall(18.95,8.5,18.95,9.1,{p:0});wall(18.95,.3,18.95,5.4,{p:0});door(18.95,5.6,18.95,6.5);wall(18.95,5.1,20.7,5.1,{p:0});wall(20.7,.3,20.7,5.4,{p:0});wall(20.7,7.1,30.1,7.1,{n:'Corridor wall'});for(const q of[24.1,30.1,36.1,40])wall(q,.3,q,7,{p:0});wall(31.7,.3,31.7,5.2,{p:0});wall(30.1,5.1,31.7,5.1,{p:0});glass(30.2,7.15,31.6,7.15);wall(31.6,7.1,40.2,7.1,{n:'Corridor wall'});wall(41.95,.3,41.95,5.4,{p:0});door(41.95,5.5,41.95,6.4);wall(41.95,6.4,41.95,9,{n:'Hall wall'});wall(40,5.1,41.9,5.1,{p:0});door(19.05,7.15,20.6,7.15);door(40.4,7.15,41.8,7.15);
  desk(16.3,2.1,180,{w:2,vis:1});t.arm(12.8,3,90,2);t.arm(13.8,1.5,0);t.arm(13.8,4.8,180);desk(22,1.8,180);desk(22.6,5.4,90);desk(27.2,1.7,180,{w:2,vis:1});t.arm(27.2,5.6,180,2);t.arm(25.6,4.4,90);desk(35.2,1.8,180);desk(34.8,5.2,-90);desk(37.4,1.8,180);desk(37.6,5.2,90);desk(46.2,3.8,-90,{w:2,vis:1});t.arm(42.8,3.8,90,2);t.arm(43.8,2.2,0);t.arm(43.8,5.4,180);t.round(45,7.1,.6);for(let i=0;i<5;i++)t.visitor(45+Math.sin(i*1.257)*1.05,7.1+Math.cos(i*1.257)*1.05,i*72+180);cabs(20.9,6.6,24,7);cabs(24.3,6.6,29.9,7);cabs(32,6.6,36,7);cabs(36.3,6.6,39.6,7);
  // library
  floor('oakf',30.6,9.2,37.3,14.1);ceil(30.6,9.2,37.3,14.1);spots(30.8,9.4,37.2,14);wall(30.6,9.1,37.4,9.1,{n:'Hall wall'});wall(30.6,14.15,37.4,14.15,{n:'Corridor wall'});door(37.35,9.2,37.35,10.2,{open:1});glass(37.35,10.2,37.35,14.05);for(const[u,v]of[[34.2,10.2],[36.2,12.2]]){k.box('oak',1.5,.04,.8,u,.71,v);for(const s of[-.65,.65])k.box('blackg',.04,.71,.6,u+s,0,v);for(const s of[-.4,.4]){t.visitor(u+s,v-.75,0);t.visitor(u+s,v+.75,180);}}desk(32.1,12.1,90);cabs(31,13.6,35.6,14.02);
  // cafeteria with its bar, kitchen and stores
  floor('gtile',31.9,16.1,39.6,20.7);floor('marble',25.8,16.1,31.9,20.7);ceil(25.8,16,39.7,20.7);spots(32.6,16.3,39.4,20.5,1.8,1.6);wall(25.8,16.05,37.6,16.05,{n:'Cafeteria wall'});door(37.6,16.05,39.3,16.05,{open:1,in:1});wall(39.3,16.05,39.7,16.05,{p:0});wall(32.05,16.05,32.05,19.1,{n:'Cafeteria wall'});door(32.05,19.1,32.05,20.1);wall(32.05,20.1,32.05,20.7,{p:0});wall(28.1,16.05,28.1,20.7,{p:0});
  t.box('whiteg',32.2,16.5,32.75,19,.88);t.box('oak',32.18,16.45,32.8,19.02,.04,.88);k.box('iron',.4,.42,.34,32.45,.92,17,Math.PI/2);k.cyl('steel',.09,.26,32.45,.92,17.8,14);t.box('oak',34,16.2,34.5,19.1,.05,1.02);t.box('dim',34.05,16.3,34.45,19,1.02);for(const v of[16.8,17.5,18.2])t.at(34.95,v,-90,()=>{k.cyl('chairb',.17,.05,0,.7,0,18);k.cyl('steel',.02,.7,0,0,0,8);k.cyl('steel',.18,.02,0,0,0,18);});
  k.box('oak',.9,.04,1.5,36.1,.71,17.8);for(const s of[-.6,.6])k.box('oak',.7,.7,.05,36.1,0,17.8+s);for(const s of[-.38,.38]){t.visitor(35.35,17.8+s,90);t.visitor(36.85,17.8+s,-90);}
  t.box('steel',28.3,16.4,28.9,19.4,.88);t.box('steel',31.2,16.4,31.85,19.4,.88);t.box('steel',29.7,17.1,30.5,19,.88);t.box('whiteg',28.3,19.6,29,20.4,1.9);
  const c=t.zone;c('live',0,0,13.6,21,'Open space above the control room');c('live',11.7,.3,41.9,7.1,'Management offices');c('live',41.9,.3,47.7,9,'Chairman’s office');c('live',13.7,7.1,19,9.1,'Archives');c('live',25.8,16.1,32,20.7,'Kitchen and stores');wall(13.7,14.2,13.7,20.7,{p:0});wall(13.7,16.1,15.7,16.1,{p:0});floor('gtile',13.7,16.1,15.7,20.7);c('live',13.7,14.2,18.6,20.7,'Service hall');
  c('route',40.3,9.2,41.8,14.1,'Lifts and stairs',lane);}
const stack=k=>E=>{for(const[f,y]of[[F2,10.3],[F3,14.3],[F4,18.3]])k.at(0,0,0,()=>f(k,tools(k),0),y+E);};
/* ================= the areas ================= */
export function drccAreas(){return[
{id:'drcc',nophoto:1,sh:44,mid:[0,0],grp:'DRCC',geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc.jpg',aspect:4/3,name:'DRCC, whole building',text:'All five storeys from outside, with the second, third and management floors inside',
 cam:{pos:[-24,7,34],look:[1,10.2,-4],fov:46},view:{pos:[-25,8.5,34],look:[1.5,9.6,-4]},
 plan:{big:'facade',bs:1.7,bays:[[-15.5,13.4,1.52],[-5.5,13.4,1.52],[6.5,13.4,1.52]],row:[[9.2,8],[9.2,11.4],[9.2,14.8],[18.9,8],[18.9,11.4],[18.9,14.8]],ry:0,focus:[3.6,7.2,0],carpet:[14.03,8,0],people:[12,10,180*D]},arch:[14.03,16.6,0],
 cater:[[-22,5,5,16.6]],labels:[['dgr',14,3.4,1.6],['df2',-20,12.6,1.6],['df3',-12,16.6,1.6],['df4',-2,20.6,1.6],['dbay',14,14,1],['dclad',22,9,1.6]],
 sets:[{id:'dr-day',n:'Inauguration day',d:'Large façade banners, red carpet to the door, stage, seats and a coffee point',t:'The Delta is connected',sub:'Delta regional control centre',view:[[-22,9,36],[3,6.4,-2]],items:[['facade',{at:[-14,14.6,1.52],s:2.3}],['drop',{at:[1,14.6,1.52],s:2,col:'white'}],['drop',{at:[8.6,14.6,1.52],s:2,col:'white'}],['route',{pts:[14.03,17.6,14.03,11,14.03,4.4],W:2.4,opt:{rope:'on',flags:'both'}}],['arch',{x:14.03,z:17.2}],['stage',{x:-11,z:7.4,W:10,L:4}],['chairs',{x:-11,z:14.2,W:11,L:6}],['coffee',{x:2.6,z:6.2,ry:0,col:'white',t:'Coffee break',sub:'Help yourself'}],['juice',{x:5.6,z:6.2,ry:0,t:'Fresh and cold'}],['cocktail',{x:1.8,z:9.8,col:'white'}],['cocktail',{x:4.4,z:10.6,col:'white'}],['cocktail',{x:6.8,z:9.6,col:'white'}],['cocktail',{x:3,z:13,col:'white'}],['pole',{x:20.6,z:9}],['pole',{x:22.8,z:9}],['pole',{x:25,z:9}]]}],
 build(k){whole(k,stack(k));},spots:[[3.6,7.2,0],[-4,7.2,0],[-12,7.2,0],[9.2,8,0],[18.9,8,0],[9.2,13,0],[18.9,13,0],[-18,8,0],[-18,13,0],[-6,13,0]],walls:[[-15.5,13.4,1.52],[-5.5,13.4,1.52],[6.5,13.4,1.52],[20,13.4,1.52],[-10,3,1.52],[0,3,1.52],[-24.3,12,-10.5]]},

{id:'drcc-in',indoor:1,ceil:(x,z)=>z<-3.4?0:Math.hypot(x,z)<3.7?4.3:3.3,mid:[0,-2],inside:[-9.4,-20.6,9.4,12.4],grp:'DRCC',geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-in.jpg',aspect:4/3,name:'DRCC, entrance hall',text:'The first impression: steps, revolving door, round wooden lobby and security gates',
 note:'No plan of this floor was sent, so sizes here come from the photo.',
 cam:{pos:[-.15,1.62,6.1],look:[-.1,1.93,-3],fov:59},view:{pos:[-5.6,3.4,-12.6],look:[-.2,1.75,-3.6]},
 plan:{big:'facade',bs:.72,bays:[[-6.9,1.7,7.5],[6.9,1.7,7.5]],row:[[-2.6,-6.4],[2.6,-6.4],[-2.6,-9.4],[2.6,-9.4],[-2.6,-12.4],[2.6,-12.4]],ry:180*D,focus:[-4.4,4.1,25*D],carpet:[0,-8.6,0],people:[1.2,6.6,180*D]},arch:[0,-14.5,180*D],
 cater:[[-6.4,6.4,6.4,10.4]],labels:[['drev',0,2.9,-3.6],['dlob',-2.6,3.2,-.4],['dgate',.2,1.3,3]],
 sets:[{id:'dr-in',n:'Opening day arrival',d:'Red carpet to the door, flags in line, media wall and welcome drinks inside',t:'Welcome to DRCC',sub:'Delta regional control centre',view:[[-9,6.2,-17],[0,.8,-2]],items:[['route',{pts:[0,-18,0,-12,0,-5.4],W:2,opt:{rope:'on',flags:'both'}}],['arch',{x:0,z:-19.4,ry:180*D,s:.9}],['backdrop',{x:-4.6,z:5,ry:25*D,col:'white'}],['rollup',{x:3.1,z:4,ry:-20*D}],['rollup',{x:4.2,z:4.1,ry:-28*D,col:'white'}],['coffee',{x:4.9,z:8.6,ry:-90*D,t:'Welcome',sub:'Coffee and water'}],['cocktail',{x:-1.6,z:8.4}],['cocktail',{x:1.4,z:9}],['cocktail',{x:-4.4,z:8.9,col:'white'}],['plant',{x:-2.3,z:-4.9}],['plant',{x:2.3,z:-4.9}]]}],
 build(k){const t=tools(k),R=3.7,g=3.35;
  // outside: paving, steps, road, boundary wall and the lines beyond
  k.box('asph',160,.1,120,0,-.5,-60);k.box('pave',34,.4,16.4,0,-.42,-11.8);k.box('pave',34,.38,1.2,0,-.42,-20.4);k.box('beige',90,2.6,.4,0,-.4,-34);for(let i=0;i<19;i++)k.box('plas',.6,2.9,.6,-45+i*5,-.4,-34);
  pylon(k,-22,-52,26);pylon(k,6,-60,30);pylon(k,38,-54,26);lines(k,[-22,-52,26],[6,-60,30]);lines(k,[6,-60,30],[38,-54,26]);
  // façade, the same as on the whole building. The door stands in the glazed bay
  k.at(38.03,-3.5+21,Math.PI,()=>{storey(k,0,-.02,5.3,'s',{open:1});storey(k,1,5.28,5,'s');});k.part='bld';for(const q of[-1,1])k.box('dim',8.3,5.2,.2,q*5.75,0,-3.3);k.panel('Entrance façade',-7,-5.1,10.6,.5,9.8,Math.PI);k.panel('Entrance façade',6.6,-5.1,9.6,.5,9.8,Math.PI);k.fences.push([-9.9,-4.2,-1.5,-4.2],[1.5,-4.2,9.9,-4.2]);
  // glazing above and beside the revolving door
  for(const x of[-1.48,-.72,.72,1.48])Math.abs(x)<1?k.box('alu',.07,2,.12,x,2.5,-g-.2):k.box('alu',.07,4.5,.12,x,0,-g-.2);for(const y of[2.5,3.5,4.46])k.box('alu',3,.07,.12,0,y,-g-.2);k.box('clear',2.96,1.95,.012,0,2.55,-g-.2);for(const s of[-1,1])k.box('clear',.74,2.45,.012,s*1.1,.03,-g-.2);k.part='';
  revolving(k,0,-g-.25);
  // round lobby
  k.poly('marble',[...Array(48)].map((_,i)=>[Math.sin(i/48*6.2832)*R,Math.cos(i/48*6.2832)*R]),0);const a0=27*D,a1=152*D,N=14;for(const s of[-1,1])for(let i=0;i<N;i++){const A=a0+(a1-a0)*i/N,B=a0+(a1-a0)*(i+1)/N;const p=[s*Math.sin(A)*R,Math.cos(A)*R],q=[s*Math.sin(B)*R,Math.cos(B)*R];t.inner(...p,...q,0,0,0,4.35,'slat',{np:1});}
  {const c=new THREE.CircleGeometry(R-.42,56);c.rotateX(Math.PI/2);k.part='bld';k.add('glowb',c,new THREE.Matrix4().setPosition(0,4.62,0));const r=new THREE.RingGeometry(R-.42,R+.05,56);r.rotateX(Math.PI/2);k.add('ceil',r,new THREE.Matrix4().setPosition(0,4.35,0));k.part='';}
  // portal, gates and hall
  t.wall(-1.95,3.2,-8,3.2,{h:3.4,n:'Hall wall'});t.wall(1.95,3.2,8,3.2,{h:3.4,n:'Hall wall'});t.box('plas',-1.95,3.1,1.95,3.3,.55,3.4);for(const s of[-1,1]){k.box('plas',.3,3.9,.7,s*2.05,0,3.35);k.part='';}
  k.box('marble',16,.05,9.6,0,-.052,7.9);t.wall(-8,3.2,-8,12.6,{h:3.4,n:'Hall wall'});t.wall(8,3.2,8,12.6,{h:3.4,n:'Hall wall'});t.inner(-8,12.6,8,12.6,0,6,0,3.4,'plas',{n:'Hall wall'});t.ceil(-8,3.3,8,12.6,3.4);t.spots(-7.4,4,7.4,12,2.6,2.3,3.4);k.ring('glow',.75,.05,0,3.28,5.4);k.ring('blackg',.8,.05,0,3.31,5.4);
  k.box('skirt',.12,.17,.07,-2.24,1.2,3.73);k.box('red',.14,.19,.06,-2.62,1.25,3.34);k.box('red',.13,.17,.06,-2.55,2.15,3.34);
  for(const x of[-1.72,-.6,.52,1.64])k.at(x,2.35,0,()=>{k.box('blackg',.16,.95,1.3,0,0,0);k.box('steel',.12,.9,.2,0,.02,.56);k.box('mint',.17,.02,1.34,0,.95,0);k.box('glow',.05,.004,.16,0,.972,.45);});for(const x of[-1.38,-.94,-.26,.18,.86,1.3])k.box('revg',.34,.82,.012,x,.28,2.3);
  t.zone('route',-1.9,1.2,1.9,3.4,'Security gates',['Keep the gates free','Guests pass here one by one with a card.']);k.zones.at(-1).x0-=U0;k.zones.at(-1).x1-=U0;k.zones.at(-1).z0-=V0;k.zones.at(-1).z1-=V0;
  const z=(a,b,c,d,n,m)=>{k.zone('route',a,b,c,d,n);Object.assign(k.zones.at(-1),{soft:1,msg:m});};z(-1.4,-5,1.4,-1.7,'Revolving door',['Keep the door free','Leave both sides of the revolving door open.']);
  // reception and seats
  t.at(5.9,6.3,-90,()=>{k.box('whiteg',2.6,1.05,.7);k.box('oak',2.7,.05,.85,0,1.05,0);k.box('slat',2.5,.8,.02,0,.12,.36);});t.chair(7.1,6.3,-90);t.arm(-6.9,9.2,90);t.arm(-6.9,10.3,90);t.tri(-5.8,9.8,20);t.plant(-7.3,4.1,1.3);t.plant(7.3,4,1.3);t.plant(7.3,11.8,1.3);},
 spots:[[-3.4,-7,180*D],[3.4,-7,180*D],[-4.4,4.4,20*D],[4.4,4.4,-20*D],[-5.6,6.4,60*D],[-3.4,-10,180*D],[3.4,-10,180*D],[-5,-6.4,180*D],[5,-6.4,180*D],[0,11,180*D]],walls:[[-7.85,1.7,8],[7.85,1.7,9],[-5.7,4,-5.1],[5.7,4,-5.1],[-5,1.7,3.32]]},

{id:'drcc-3',indoor:1,mid:[0,0],inside:[-23.6,-10.1,23.6,10.1],grp:'DRCC',ceil:(x,z)=>x<-10.4?6.6:3,geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-3.jpg',aspect:4/3,name:'DRCC, control room floor',text:'Third floor: the double-height control room, the VIP viewing lounge and the offices',
 cam:{pos:[-11.2,1.5,3.7],look:[-20,2.2,1.5],fov:84},view:{pos:[-1.5,12.5,12.5],look:[-11.8,.4,.8]},
 plan:{big:'facade',bs:.68,bays:[[-14.9,1.6,-6.35],[-14.9,1.6,8.75]],row:[[-12.2,-3.4],[-12.2,-1.9],[-12.2,3.6],[-12.2,5.1]],ry:-90*D,focus:[-14.6,7.6,155*D],carpet:null,people:[-11.7,4.4,-90*D]},
 cater:[[12.6,-1.3,17.6,3.4],[-9.4,-1.2,-1.8,3.3]],labels:[['dcr',-15,3,1],['dvw',-21.4,5,1],['dvip',-6,2.2,1],['dcor',4,2.2,-2.4],['dcrt',3.3,2.4,1],['dhall',15.6,2.4,1]],
 sets:[{id:'dr-vip',n:'VIP visit to the control room',d:'Welcome at the lifts, VIP lounge with coffee, one clear logo wall, desks untouched',t:'One centre. One grid.',sub:'Delta regional control centre',view:[[-1.5,9.5,10.5],[-10,.6,1]],items:[['totem',{x:14.3,z:-1.1,ry:90*D,col:'ink',s:.9}],['rollup',{x:-12.3,z:-3.5,ry:-90*D}],['rollup',{x:-12.3,z:5.1,ry:-90*D,col:'white'}],['logo',{x:-14.6,z:7.4,ry:155*D,col:'white',s:.8}],['coffee',{x:-6.4,z:-.78,ry:0,s:.8,t:'Welcome',sub:'Coffee and tea'}],['floor',{x:14.6,z:2.6,ry:90*D,s:.7}],['counter',{x:16.6,z:4.6,ry:180*D,col:'white'}]]}],
 build(k){k.at(U0,V0,0,()=>F3(k,tools(k)));},
 spots:[[-12.2,-3.4,-90*D],[-12.2,5.2,-90*D],[-14.6,7.6,155*D],[-14.5,-5.4,25*D],[14.4,-.6,90*D],[14.4,3,90*D],[-3.6,-1,180*D],[0,-2.4,0],[6,-2.4,0],[0,4.6,180*D],[9,4.6,180*D],[14.6,4.6,180*D]],walls:[[-4.8,1.6,-1.5],[-4.8,1.6,3.5],[10,1.6,-1.52],[-14.9,1.6,-6.35],[11,1.6,-3.2],[-14.9,1.6,8.75],[10,1.6,3.75],[15.6,1.6,6.5]]},

{id:'drcc-4',indoor:1,mid:[0,0],inside:[-23.6,-10.1,23.6,10.1],grp:'DRCC',ceil:3,geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-4.jpg',aspect:4/3,name:'DRCC, management floor',text:'Fourth level: the 20-seat room above the control room, the management hall and the cafeteria',
 cam:{pos:[-11.2,1.75,1.1],look:[-19,-3.4,.9],fov:66},view:{pos:[5.5,12.5,17.5],look:[10.6,.2,3.4]},
 plan:{big:'facade',bs:.66,bays:[[10.2,1.6,-1.52],[10.2,1.6,3.74]],row:[[12.4,-1],[12.4,.4],[12.4,1.8],[12.4,3.2]],ry:90*D,focus:[15.4,4.75,180*D],carpet:null,people:[14.6,1.4,-90*D]},
 cater:[[8.7,5.9,15.4,9.9],[13.2,-1.4,17.4,3.4]],labels:[['dmp',-6,2.4,1],['dcr',-15,-1,1],['dcaf',12,2.4,8],['dhall',15.6,2.4,1],['dlib',10,2.4,1],['dcrt',3.3,2.4,1]],
 sets:[{id:'dr-cat',n:'Reception with catering',d:'Buffet and coffee in the cafeteria, standing tables in the hall, welcome wall at the lifts',t:'Welcome to DRCC',sub:'Powering the Delta',view:[[6,10.5,17.5],[13,.3,3.6]],items:[['buffet',{x:13.2,z:9.5,ry:180*D,s:.95}],['coffee',{x:9.3,z:6.5,ry:0,s:.8}],['cocktail',{x:15.6,z:-.7}],['cocktail',{x:15.6,z:2.9,col:'white'}],['backdrop',{x:13.95,z:1.1,ry:90*D,col:'white',s:.75}],['rollup',{x:17.3,z:-2.3,ry:-60*D}],['totem',{x:17.2,z:4.5,ry:200*D,col:'ink',s:.9}],['sweets',{x:15.08,z:7.6,ry:-90*D}]]}],
 build(k){k.at(U0,V0,0,()=>F4(k,tools(k)));},
 spots:[[14.2,-.8,90*D],[14.2,1,90*D],[14.2,3,90*D],[15.4,4.7,180*D],[9,4.7,180*D],[3,4.7,180*D],[-1,-2.4,0],[6,-2.4,0],[12.8,9.3,180*D],[14.4,6.6,-90*D],[-2.6,-.8,-45*D],[-9.6,-.9,40*D]],walls:[[10.2,1.6,-1.52],[10.2,1.6,3.74],[-1.4,1.6,.9],[11,1.6,5.65],[1.4,1.6,-3.3],[11,1.6,-3.3],[8.2,1.6,7.2],[15.6,1.6,7.6]]},

{id:'drcc-2',indoor:1,mid:[0,0],inside:[-23.6,-10.1,23.6,10.1],grp:'DRCC',ceil:3,geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-2.jpg',aspect:4/3,name:'DRCC, meeting floor',text:'Second floor: the lift lobby, the ten-seat meeting room and the pantry',
 cam:{pos:[12.8,1.72,.15],look:[6.8,1.15,1.25],fov:73},view:{pos:[12,12,15.5],look:[10.5,.2,1.6]},
 plan:{big:'facade',bs:.66,bays:[[10.2,1.6,-1.52],[10.2,1.6,3.74]],row:[[13.6,-1],[13.6,.4],[13.6,1.8],[13.6,3.2]],ry:90*D,focus:[15.4,4.75,180*D],carpet:null,people:[14.6,1.4,-90*D]},
 cater:[[13.7,-1.4,17.4,3.4]],labels:[['dmr',9.8,2.4,1.2],['dhall',15.6,2.4,1],['dpan',14,2.4,8],['dcrt',3.3,2.4,1],['dcor',-4,2.4,-2.4]],
 sets:[{id:'dr-meet',n:'Client meeting day',d:'Welcome sign at the lifts, branded meeting room, coffee outside the door',t:'Welcome',sub:'Delta regional control centre',view:[[12.5,8.2,11],[11.6,.4,1.2]],items:[['rollup',{x:13.6,z:-1.1,ry:90*D}],['coffee',{x:13.9,z:3,ry:90*D,s:.8,t:'Coffee break',sub:'Help yourself'}],['cocktail',{x:15.6,z:1.6,col:'white'}],['totem',{x:17.2,z:4.4,ry:200*D,col:'ink',s:.9}],['banner',{at:[10,1.9,-1.35],s:.75,col:'white'}]]}],
 build(k){k.at(U0,V0,0,()=>F2(k,tools(k)));},
 spots:[[14.2,-.8,90*D],[14.2,1,90*D],[14.2,3,90*D],[15.4,4.7,180*D],[9,4.7,180*D],[3,4.7,180*D],[-1,-2.4,0],[6,-2.4,0],[-13,-2.4,0],[12,.9,-90*D]],walls:[[10.2,1.9,-1.35],[10.2,1.6,-1.52],[10.2,1.6,3.74],[13.2,1.6,1.6],[13.6,1.6,-3.2],[15.6,1.6,7.6],[-15.6,1.6,.1]]},
];}
