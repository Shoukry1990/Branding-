// DRCC, the Delta regional control centre: entrance hall, second floor, third floor with the control room, and the management floor.
// Walls, doors and furniture follow the 1:50 floor plans (sheets 806, 807 and 808). Plan metres are used as written there:
// u runs from axis 1 to axis 7 (48 m), v from axis A to axis D (21 m). The entrance hall has no plan here, so it is sized from its photo.
import { THREE } from './kit.js';
import { CAD } from './drcc-cad.js';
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
 df4:['Third floor mezzanine','The 20-seat room above the control room, the library and the cafeteria.','drcc-4'],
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
  const monitor=(x,z,ry,q,sc=1)=>k.at(x,z,ry,()=>{void sc;k.box('blackg',.62,.37,.025,0,.93,0);screen(.6,.345,0,1.115,.0135,0,0,[q/4,0,(q+1)/4,1]);k.box('iron',.05,.2,.04,0,.76,-.03);k.box('iron',.24,.012,.18,0,.745,-.02);});
  const desk=(u,v,ry,o={})=>at(u,v,ry,()=>{const w=o.w||1.6,d=.8;k.box('oak',w,.035,d,0,.71,0);for(const s of[-1,1])k.box('blackg',.04,.71,d-.1,s*(w/2-.06),0,0);k.box('whiteg',w-.2,.4,.02,0,.3,-d/2+.06);if(!o.bare){monitor(.1,-.16,.1,o.q||1);k.box('blackg',.42,.015,.14,.05,.745,.17);k.box('paper',.21,.012,.3,-w*.32,.745,.1,.15);}if(o.ch!==0)chair(0,.75,180);if(o.vis)for(const s of[-1,1])visitor(s*.42,-.95,0);});
  const cabs=(u0,v0,u1,v1,h=2.1)=>part('bld',()=>{const alongU=Math.abs(u1-u0)>Math.abs(v1-v0),L=alongU?u1-u0:v1-v0,n=Math.max(1,Math.round(L/.85));box('whiteg',u0,v0,u1,v1,h-.06,.06);for(let i=1;i<n;i++){const q=L*i/n;alongU?box('skirt',u0+q-.008,v0-.006,u0+q+.008,v1+.006,h-.08,.07):box('skirt',u0-.006,v0+q-.008,u1+.006,v0+q+.008,h-.08,.07);}});
  const tv=(u,v,ry,w=1.5)=>part('bld',()=>at(u,v,ry,()=>{const h=w*.5625;k.box('blackg',w+.05,h+.05,.05,0,1.2,0);screen(w,h,0,1.225+h/2,.027,0,0,[0,0,1,1],'tvs');}));
  const lifts=(u,v0,v1)=>part('bld',()=>{const n=2,s=(v1-v0)/n;for(let i=0;i<n;i++){const v=v0+s*(i+.5);box('steel',u-.115,v-.62,u-.1,v+.62,2.2);box('iron',u-.12,v-.006,u-.1,v+.006,2.2);box('skirt',u-.13,v-.7,u-.1,v-.62,2.28);box('skirt',u-.13,v+.62,u-.1,v+.7,2.28);box('skirt',u-.13,v-.7,u-.1,v+.7,.08,2.2);box('blackg',u-.12,v+.82,u-.1,v+.92,.22,1.05);box('glow',u-.123,v+.855,u-.12,v+.885,.03,1.17);}});
  const conf=(u,v,L,W,n)=>{ // boat-shaped table with chairs all round
    const S=new THREE.Shape(),l=L/2,w=W/2;S.moveTo(-l,-w*.55);S.quadraticCurveTo(0,-w*1.32,l,-w*.55);S.lineTo(l,w*.55);S.quadraticCurveTo(0,w*1.32,-l,w*.55);S.closePath();const g=new THREE.ExtrudeGeometry(S,{depth:.045,bevelEnabled:false,curveSegments:24});g.rotateX(-Math.PI/2);k.add('oak',g,new THREE.Matrix4().setPosition(u,.7,v));k.box('blackg',L*.62,.004,W*.2,u,.745,v);for(let i=-1;i<2;i++)k.box('alu',.32,.006,.13,u+i*L*.2,.748,v);for(const s of[-1,1])k.box('blackg',L*.1,.7,W*.42,u+s*L*.27,0,v);k.box('blackg',.2,.06,.17,u-L*.06,.75,v+.02);const m=Math.floor((n-2)/2);for(let i=0;i<m;i++){const x=u-l+L*(i+.5)/m,q=Math.abs((x-u)/l),z=w*(1-.42*q*q)+.42;chair(x,v-z,0);chair(x,v+z,180);}chair(u-l-.5,v,90);chair(u+l+.5,v,-90);};
  const plant=(u,v,s=1)=>{k.cyl('whiteg',.19*s,.42*s,u,0,v,20,.23*s);k.cyl('soil',.2*s,.02,u,.41*s,v,16);k.bush(u,v,.55*s,Math.round(u*7+v));};
  return{box,floor,ceil,spot,spots,wall,glass,door,inner,pt,zone,at,chair,visitor,arm,tri,round,screen,desk,cabs,tv,lifts,conf,plant,part,monitor};
}
/* ================= the floors, built from the CAD lines =================
   CAD holds the wall outlines, rooms, doors, glass, windows and cabinets exactly as drawn. Furniture stands where the plans show it. */
const HALL=['F-284','F-281','F-318','F-317','F-449','F-446','F-450'],CH=3;
const inHall=n=>HALL.includes(n),ctrl=(n,t)=>t==='c';
const FLOOR=(n,t)=>t==='c'?'plank':inHall(n)||/^F-(201|202|2020|341|334|469|466|473)/.test(n)?'marble':'gtile';
const rad=a=>a*D;
function more(k,t){
  // an upright surface that looks to the left of a→b, as the CAD rings run
  const quad=(m,a,b,y0,y1,o=0)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.004||y1<=y0)return;const nx=dz/L,nz=-dx/L,p=[[a[0]+nx*o,a[1]+nz*o],[b[0]+nx*o,b[1]+nz*o]],g=new THREE.BufferGeometry(),A=[p[0][0],y0,p[0][1]],B=[p[1][0],y0,p[1][1]],C=[p[1][0],y1,p[1][1]],E=[p[0][0],y1,p[0][1]];
    g.setAttribute('position',new THREE.Float32BufferAttribute([...A,...C,...B,...A,...E,...C],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Array(6).fill([nx,0,nz]).flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,L,y1-y0,L,0,0,0,0,y1-y0,L,y1-y0],2));k.add(m,g);};
  const flat=(m,rings,y,down)=>{const S=new THREE.Shape(rings[0].map(p=>new THREE.Vector2(p[0],-p[1])));for(const h of rings.slice(1))S.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],-p[1]))));const g=new THREE.ShapeGeometry(S);g.rotateX(-Math.PI/2);if(down){const p=g.index.array;for(let i=0;i<p.length;i+=3){const q=p[i];p[i]=p[i+1];p[i+1]=q;}const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setY(i,-1);}k.add(m,g,new THREE.Matrix4().setPosition(0,y,0));};
  // a box with soft edges
  const soft=(m,w,h,d,x=0,y=0,z=0,r=.04,ry=0,rx=0)=>{if(k.inside)return k.box(m,w,h,d,x,y,z,ry,rx);const e=Math.min(r,h/2-.002,w/2-.002,d/2-.002),b=e*.6,W=w/2-b,Q=d/2-b,c=Math.max(.002,e-b+.004),S=new THREE.Shape();S.moveTo(-W+c,-Q);S.lineTo(W-c,-Q);S.quadraticCurveTo(W,-Q,W,-Q+c);S.lineTo(W,Q-c);S.quadraticCurveTo(W,Q,W-c,Q);S.lineTo(-W+c,Q);S.quadraticCurveTo(-W,Q,-W,Q-c);S.lineTo(-W,-Q+c);S.quadraticCurveTo(-W,-Q,-W+c,-Q);
    const g=new THREE.ExtrudeGeometry(S,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:3});g.translate(0,0,b);g.rotateX(-Math.PI/2);k.add(m,g,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,0,'YXZ')).setPosition(x,y,z));};
  const at=(u,v,ry,f,y=0)=>k.at(u,v,ry*D,f,y);
  /* -- furniture. Everything faces +z before it is turned -- */
  // office chair with a mesh back, as in the photos
  const chair=(u,v,ry,head=1)=>{if(k.inside)return at(u,v,ry,()=>{k.box('chairb',.46,.08,.44,0,.42,0);k.box('chairb',.44,.55,.04,0,.52,-.22);k.box('iron',.06,.4,.06,0,.02,0);});
    at(u,v,ry,()=>{for(let i=0;i<5;i++){const a=i*1.2566+.3,s=Math.sin(a),c=Math.cos(a);k.bar('blackg',.032,[0,.11,0],[s*.3,.075,c*.3]);k.ball('blackg',.03,s*.3,.032,c*.3);}k.cyl('blackg',.045,.05,0,.085,0,12);k.cyl('steel',.024,.3,0,.12,0,10);k.box('blackg',.2,.05,.2,0,.39,0);soft('chairb',.5,.085,.48,0,.43,.02,.05);
      const g=new THREE.PlaneGeometry(.46,.56,8,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)/.56;p.setZ(i,x*x*.85-.035*Math.cos(y*4.2)-.1*(y+.5));p.setX(i,x*(1-.16*Math.max(0,y)*Math.max(0,y)*2));}g.computeVertexNormals();k.add('meshb',g,new THREE.Matrix4().setPosition(0,.87,-.21));
      const R=[];for(const[x,y]of[[-.22,-.27],[-.225,0],[-.205,.27],[0,.285],[.205,.27],[.225,0],[.22,-.27],[0,-.285]])R.push([x,.87+y,-.21+x*x*.85-.035*Math.cos(y/.56*4.2)-.1*(y/.56+.5)]);R.push(R[0]);k.cable('blackg',.013,R,28);k.bar('blackg',.045,[0,.42,-.12],[0,.64,-.3]);k.bar('blackg',.035,[0,.62,-.3],[0,1.02,-.345]);
      if(head){k.bar('blackg',.022,[0,1.1,-.34],[0,1.24,-.35]);soft('chairb',.29,.13,.05,0,1.2,-.33,.03,0,-.12);}for(const s of[-1,1]){k.bar('blackg',.028,[s*.2,.42,0],[s*.285,.45,0]);k.bar('blackg',.032,[s*.285,.44,0],[s*.285,.655,-.02]);soft('blackg',.075,.028,.25,s*.285,.655,.02,.014);}});};
  const side=(u,v,ry,m='chairb')=>at(u,v,ry,()=>{soft(m,.48,.07,.46,0,.42,.01,.03);soft(m,.47,.42,.05,0,.47,-.22,.03,0,-.13);for(const s of[-1,1]){k.rod('steel',.011,[s*.24,.0,.2],[s*.24,.63,.2],6);k.rod('steel',.011,[s*.24,0,-.2],[s*.24,.6,-.24],6);k.rod('steel',.011,[s*.24,.01,.2],[s*.24,.01,-.2],6);k.box('blackg',.045,.025,.34,s*.24,.62,0);}});
  const cafe=(u,v,ry)=>at(u,v,ry,()=>{soft('whiteg',.44,.03,.42,0,.44,.01,.014);soft('whiteg',.42,.3,.022,0,.55,-.21,.01,0,-.14);for(const x of[-.17,.17])k.rod('oak',.011,[x,.43,-.17],[x,.62,-.22],6);for(const x of[-.18,.18])for(const z of[-.17,.17])k.rod('oak',.013,[x*1.12,0,z*1.12],[x*.8,.44,z*.8],6);});
  // lounge seating in tan leather, blocky with steel feet
  const arm=(u,v,ry,n=1,m='leather')=>at(u,v,ry,()=>{const w=n===1?.86:n===2?1.5:2.24,W=w-.3;soft(m,w-.02,.2,.7,0,.13,.01,.03);for(const s of[-1,1]){soft(m,.155,.47,.72,s*(w/2-.078),.13,.01,.035);for(const z of[-.28,.29])k.box('steel',.028,.13,.028,s*(w/2-.08),0,z);k.box('steel',.028,.018,.6,s*(w/2-.08),0,0);}
      for(let i=0;i<n;i++)soft(m,W/n-.008,.135,.56,(i-(n-1)/2)*W/n,.31,.085,.035);soft(m,W,.42,.17,0,.31,-.275,.04,0,-.07);if(!k.inside)for(let i=1;i<n*7;i++)k.box('leatherd',.005,.33,.004,-W/2+W*i/(n*7),.4,-.177,0,-.07);});
  const low=(u,v,w,d,h=.4)=>{soft('oak',w,.035,d,u,h-.035,v,.012);for(const x of[-1,1])for(const z of[-1,1])k.rod('blackg',.018,[u+x*(w/2-.05),0,v+z*(d/2-.05)],[u+x*(w/2-.12),h-.03,v+z*(d/2-.12)],8);};
  const round=(u,v,r=.45,h=.74,m='oak')=>{k.cyl(m,r,.03,u,h-.03,v,40);k.cyl('blackg',.04,h-.05,u,.02,v,14);k.cyl('blackg',r*.55,.018,u,0,v,30);};
  const keys=(x,z,r=0)=>{k.box('blackg',.44,.014,.13,x,.742,z,r);k.box('iron',.41,.004,.1,x,.756,z,r);k.box('blackg',.06,.02,.1,x+.33,.742,z+.01,r);};
  const drawers=(x,z,m='whiteg')=>{soft(m,.42,.58,.55,x,.03,z,.012);for(const y of[.21,.41])k.box('skirt',.421,.006,.551,x,y,z);for(const y of[.12,.32,.52])k.box('steel',.13,.012,.572,x,y,z);};
  // single desk with a side return, monitors, papers. s says on which hand the return stands
  const desk=(u,v,ry,s=0,q=1)=>at(u,v,ry,()=>{soft('oak',1.6,.032,.88,0,.708,0,.008);for(const x of[-.76,.76])k.box('blackg',.035,.7,.8,x,0,0);k.box('whiteg',1.46,.4,.018,0,.28,-.36);if(s){soft('oak',.55,.032,.78,s*.525,.708,.83,.008);k.box('blackg',.5,.7,.03,s*.525,0,1.19);drawers(s*.54,.86);}t.monitor(-s*.16,-.16,.1,q);keys(-s*.16,.16,.06);k.box('paper',.21,.008,.3,s*.42+(s?0:.45),.742,.1,.2);k.cyl('whiteg',.035,.09,-s*.6+(s?0:-.55),.742,-.1,14);});
  const pair=(u,v,s)=>{for(const z of[-1,1])at(u,v+z*.39,z>0?0:180,()=>{soft('oak',1.53,.032,.76,0,.708,0,.008);for(const x of[-.72,.72])k.box('blackg',.035,.7,.68,x,0,0);t.monitor(-.24,-.12,.24,z>0?1:2);t.monitor(.36,-.12,-.24,z>0?3:0);keys(.05,.18);k.box('paper',.21,.008,.29,-.55,.742,.18,-.2);});soft('skirt',1.5,.42,.035,u,.74,v,.01);k.box('blackg',1.52,.02,.045,u,1.16,v);
    // low storage along the wall beside the desks
    const x=u+s*1.0;soft('whiteg',.42,.72,3.04,x,0,v,.008);k.box('oak',.44,.03,3.06,x,.72,v);for(let i=1;i<4;i++)k.box('skirt',.426,.68,.006,x,.02,v-1.52+i*.76);};
  const exec=(u,v,ry,s=0)=>at(u,v,ry,()=>{soft('oak',1.95,.055,.93,0,.7,0,.012);for(const x of[-.9,.9])soft('oak',.06,.7,.86,x,0,0,.01);k.box('oak',1.74,.52,.03,0,.18,-.36);k.box('blackg',.7,.004,.42,0,.756,.12);t.monitor(-.45,-.1,.3,1);keys(-.05,.14);k.box('paper',.21,.008,.3,.5,.756,.12,-.1);if(s){soft('oak',.6,.62,.92,s*1.29,0,0,.012);k.box('whiteg',.4,.26,.38,s*1.29,.63,0);}});
  const copier=(u,v,ry)=>at(u,v,ry,()=>{soft('whiteg',.62,.86,.62,0,.04,0,.02);k.box('blackg',.63,.05,.63,0,.62,0);k.box('skirt',.5,.2,.02,0,.12,.31);k.box('skirt',.5,.2,.02,0,.36,.31);soft('blackg',.62,.13,.56,0,.93,-.03,.02);k.box('whiteg',.36,.03,.4,-.46,.72,0);t.screen(.2,.12,.18,.98,.27,0,-.7,[.25,0,.5,1]);});
  // full-height cabinets, white doors with fine joints and steel pulls
  const cab=(a,h=2.45)=>{const[u0,v0,u1,v1]=a,al=u1-u0>v1-v0,L=al?u1-u0:v1-v0,n=Math.max(1,Math.round(L/.5)),cu=(u0+u1)/2,cv=(v0+v1)/2;k.part=k.inside?'':'bld';k.box('whiteg',u1-u0,h-.08,v1-v0,cu,.08,cv);k.box('dim',u1-u0-.03,.08,v1-v0-.03,cu,0,cv);if(!k.inside){for(let i=1;i<n;i++){const q=L*i/n;al?k.box('dim',.007,h-.12,v1-v0+.006,u0+q,.1,cv):k.box('dim',u1-u0+.006,h-.12,.007,cu,.1,v0+q);}for(let i=0;i<n;i++){const q=L*(i+(i%2?.12:.88))/n;al?k.box('steel',.014,h<1.5?.13:.26,v1-v0+.05,u0+q,h<1.5?h-.24:1,cv):k.box('steel',u1-u0+.05,h<1.5?.13:.26,.014,cu,h<1.5?h-.24:1,v0+q);}}k.part='';};
  const kitchen=(u0,v0,u1,v1,m='whiteg',top='dim',h=.86)=>{const al=u1-u0>v1-v0,L=al?u1-u0:v1-v0,n=Math.max(1,Math.round(L/.6));k.box(m,u1-u0-.03,h-.08,v1-v0-.03,(u0+u1)/2,.08,(v0+v1)/2);k.box('dim',u1-u0-.1,.08,v1-v0-.1,(u0+u1)/2,0,(v0+v1)/2);soft(top,u1-u0,.04,v1-v0,(u0+u1)/2,h,(v0+v1)/2,.006);for(let i=1;i<n;i++){const q=L*i/n;al?k.box('dim',.006,h-.12,v1-v0-.022,u0+q,.1,(v0+v1)/2):k.box('dim',u1-u0-.022,h-.12,.006,(u0+u1)/2,.1,v0+q);}};
  const stool=(u,v,ry)=>at(u,v,ry,()=>{k.cyl('leather',.18,.06,0,.7,0,24);k.cyl('steel',.022,.68,0,.02,0,10);k.cyl('steel',.19,.016,0,0,0,24);k.ring('steel',.13,.009,0,.28,0);soft('leather',.3,.16,.03,0,.78,-.16,.014);});
  const fridge=(u,v,ry)=>at(u,v,ry,()=>{soft('steel',.7,1.9,.68,0,.02,0,.015);k.box('dim',.702,.012,.684,0,1.25,0);for(const y of[.75,1.32])k.box('iron',.02,.42,.03,-.28,y,.36);});
  const conf=(u,v,L,W,seats)=>{const S=new THREE.Shape(),l=L/2,w=W/2,N=48;for(let i=0;i<=N;i++){const a=i/N*6.2832,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.abs(c)**(L>5?.5:.8)*l,z=Math.sign(s)*Math.abs(s)**(L>5?.62:.8)*w;i?S.lineTo(x,z):S.moveTo(x,z);}const g=new THREE.ExtrudeGeometry(S,{depth:.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2});g.rotateX(-Math.PI/2);k.add('oak',g,new THREE.Matrix4().setPosition(u,.712,v));k.box('blackg',L*.66,.003,.26,u,.745,v);for(let i=0;i<Math.round(L/1.5);i++)k.box('alu',.3,.004,.12,u-L*.33+L*.66*(i+.5)/Math.round(L/1.5),.747,v);k.box('dim',L*.5,.012,.05,u,.4,v);for(const s of L>5?[-.62,0,.62]:[-.5,.5])k.box('blackg',.09,.7,W*.5,u+s*l,0,v);soft('blackg',.17,.05,.17,u+L*.08,.748,v,.02);for(const[a,b,r]of seats)chair(a,b,r);};
  return{...t,quad,flat,soft,chair,side,cafe,arm,low,round,desk,pair,exec,copier,cab,kitchen,stool,fridge,conf,keys,drawers};
}
/* walls, rooms, doors, glass, windows and lamps of one floor */
function plan(k,t,C,f,sh,o={}){const{quad,flat}=t,R=C.rooms,B=k.inside?'':'bld',H=CH,tag=i=>i<0?null:R[i],isC=i=>tag(i)?.[1]==='c',skip=o.skip||(()=>false);
  k.part=B;
  for(const w of C.walls){const all=w.flat(),mx=Math.max(...all.map(p=>p[0]));if(mx<3.6&&Math.min(...all.map(p=>p[0]))>1.6&&!o.fin)continue;flat('cut',w,H+.004);
    for(const r of w)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),mu=(a[0]+b[0])/2,mv=(a[1]+b[1])/2,nx=(b[1]-a[1])/L,nz=(a[0]-b[0])/L,edge=mu<.06&&nx<0||mu>47.94&&nx>0||mv<.06&&nz<0||mv>20.94&&nz>0;if(L<.02)continue;
      const c=isC(a[2]),fin=c&&mu<3.7;if(edge){if(!sh)continue;quad('plas',a,b,0,H);continue;}
      quad(fin?'blackw':c?'slat':'plas',a,b,0,H);if(!c&&L>.06)quad('skirt',a,b,0,.09,.012);
      if(L>.35&&!k.inside)k.fences.push([...k.pt(a[0],a[1]),...k.pt(b[0],b[1])]);
      const n=tag(a[2])?.[0]||'';if(L>1.1&&!k.inside&&(c&&!fin||!c&&(inHall(n)||PUB[n])))k.at(mu,mv,Math.atan2(nx,nz),()=>k.panel(PUB[n]||(c?'Control room wall':'Corridor wall'),0,.015,L-.08,.22,2.88,0));}}
  // floors and ceilings follow the room outlines
  R.forEach(([n,ty,p],i)=>{if(skip(n,ty))return;const court=ty==='x'&&n===''&&p.length<8&&Math.min(...p.map(q=>q[0]))>24&&Math.max(...p.map(q=>q[0]))<31;k.part='';flat(court?'pebble':FLOOR(n,ty),[p],court?-.03:0);k.part=B;if(ty!=='c'&&!court)flat(n==='F-289'?'ceilp':'ceil',[p],H,1);});
  // glass partitions in slim black frames
  for(const[a,b,c,d]of C.glass)t.glass(a,b,c,d,H,0,1.25);
  // doors
  const leaf=(w,s,m='doorw')=>{k.box(m,w-.012,2.12,.042,s*w/2,.012,0);for(const q of[-1,1]){k.box('handle',.014,.05,.05,s*(w-.075),1,q*.04);k.box('handle',.12,.016,.016,s*(w-.13),1.018,q*.065);k.box('handle',.045,.16,.006,s*(w-.075),.94,q*.024);}};
  const frame=(L,mt)=>{k.box(mt,L+.1,H-2.2,.18,0,2.2,0);for(const s of[-1,1])k.box('doorw',.05,2.2,.21,s*(L/2+.025),0,0);k.box('doorw',L+.1,.05,.21,0,2.15,0);};
  for(const[u,v,r,c,op,open]of C.doors){if(skip('',''))break;const cu=Math.cos(rad(c)),cv=Math.sin(rad(c)),wc=r<.76;k.at(u+cu*r/2,v+cv*r/2,-rad(c),()=>{if(!wc)frame(r,'plas');});k.at(u,v,-rad(open?op+(((op-c+540)%360-180)>0?-6:6):c),()=>wc?k.box('whiteg',r-.02,1.95,.03,r/2,.12,0):leaf(r,1));if(!open&&!k.inside)k.fences.push([...k.pt(u,v),...k.pt(u+cu*r,v+cv*r)]);}
  for(const[a,b,c,d,nx,nz,open]of C.dbl){const L=Math.hypot(c-a,d-b),ry=-Math.atan2(d-b,c-a),sl=isSl(C,a,b);k.at((a+c)/2,(b+d)/2,ry,()=>frame(L,sl?'slat':'plas'));for(const s of[0,1]){const x=s?c:a,z=s?d:b,ang=Math.atan2(s?b-d:d-b,s?a-c:c-a),to=Math.atan2(nz,nx),df=Math.atan2(Math.sin(to-ang),Math.cos(to-ang));k.at(x,z,-(open?ang+df*.95:ang),()=>leaf(L/2,1));}if(!open&&!k.inside)k.fences.push([...k.pt(a,b),...k.pt(c,d)]);}
  // lifts and access panels
  const lift=(u,v,s)=>{k.box('steel',.05,2.2,1.06,u,0,v);k.box('iron',.054,2.18,.008,u,0,v);for(const q of[-1,1])k.box('metal',.24,2.32,.09,u,0,v+q*.57);k.box('metal',.24,.12,1.23,u,2.2,v);k.box('plas',.18,H-2.32,1.23,u,2.32,v);k.box('blackg',.02,.24,.1,u-s*.125,1,v+.78);k.box('glow',.022,.03,.03,u-s*.127,1.14,v+.78);if(!k.inside)k.fences.push([...k.pt(u,v-.55),...k.pt(u,v+.55)]);};
  if(!skip('F-318')){lift(41.85,10.4,1);lift(41.85,12.5,1);lift(15.72,18.68,1);for(const[a,b,c,d]of[[20.98,15.98,21.64,15.98],[22.2,15.98,23.48,15.98],[24.95,15.98,25.75,15.98],[25.93,18.08,25.93,19.3],[25.93,19.8,25.93,20.47],[17.7,16.72,18.62,16.72]]){const al=Math.abs(c-a)>Math.abs(d-b);k.box('plas',al?c-a:.06,H,al?.06:d-b,(a+c)/2,0,(b+d)/2);if(al)k.box('skirt',.008,2.1,.066,(a+c)/2,.05,b);if(!k.inside)k.fences.push([...k.pt(a,b),...k.pt(c,d)]);}
    // glazed court
    for(const v of[9.25,13.95])t.glass(24.25,v,30.36,v,H,0,1.55);}
  // windows between the façade boxes
  if(!k.inside)C.win.forEach((W,q)=>{for(const[a,b]of W){const v=q?20.83:.17,L=b-a,c=(a+b)/2,bay=L>2.5;if(!bay){k.box('plas',L,.85,.3,c,0,v);k.box('plas',L,H-2.68,.3,c,2.68,v);k.box('whiteg',L,.03,.36,c,.85,v);}else k.box('plas',L,.3,.3,c,H-.3,v);const y0=bay?.02:.88,y1=bay?H-.3:2.68;if(!k.inside){const z=v+(q?-.045:.045);q?quad('sky',[a,z],[b,z],y0,y1):quad('sky',[b,z],[a,z],y0,y1);for(const x of[a+.025,b-.025,...(L>1?bay?[a+L/3,a+2*L/3]:[c]:[])])k.box('metalb',.05,y1-y0,.07,x,y0,v+(q?-.07:.07));for(const y of[y0,y1-.05])k.box('metalb',L,.05,.07,c,y,v+(q?-.07:.07));}if(!k.inside)k.fences.push([...k.pt(a,v),...k.pt(b,v)]);}});
  // lamps, only seen from below
  const down=(m,u,v,w,d,y)=>{const g=new THREE.PlaneGeometry(w,d);g.rotateX(Math.PI/2);k.add(m,g,new THREE.Matrix4().setPosition(u,y,v));};
  if(!k.inside){for(const[ty,u,v]of C.lights){if(skip('',''))break;if(ty==='s'){const g=new THREE.RingGeometry(.075,.1,22);g.rotateX(Math.PI/2);k.add('ceilf',g,new THREE.Matrix4().setPosition(u,H-.007,v));t.spot(u,v,H,.075);}else if(ty==='p'){down('ceilf',u,v,.63,.63,H-.004);down('glow',u,v,.57,.57,H-.008);}}}
  k.part='';for(const c of C.cabs)if(!(o.nocab&&o.nocab(c)))t.cab(c,o.cabh?.(c));
  // stairs, one step at a time, with a landing and glass balustrade
  if(!skip('F-316')){const st=k.inside?null:1;if(st){for(let i=0;i<11;i++){k.box('concrete',1.2,.165*(i+1),.285,45.3,0,13.45-i*.285-.14);k.box('dim',1.2,.006,.04,45.3,.165*(i+1),13.45-i*.285-.27+.25);}k.box('concrete',2.9,.16,1.15,46.15,1.66,9.72);for(let i=0;i<7;i++)k.box('concrete',1.2,.16,.285,47,1.82+i*.165,10.4+i*.285);k.box('clear',.012,1,3.2,46.15,1.2,11.9);k.rod('steel',.022,[45.98,1.05,13.5],[45.98,2.75,10.4],10);
      for(let i=0;i<10;i++)k.box('concrete',.285,.165*(i+1),1.25,20.95+i*.285,0,18.28);k.rod('steel',.022,[21,1.1,18.98],[23.8,2.7,18.98],10);}
    // washrooms
    for(const u of[41.47,42.33,44.43,45.17]){t.soft('whiteg',.56,.12,.36,u,.74,17.98,.05);k.cyl('steel',.014,.16,u,.86,17.84,8);}k.box('dim',1.7,.05,.42,41.9,.72,17.97);k.box('dim',1.5,.05,.42,44.8,.72,17.97);k.box('mirror',1.6,.9,.012,41.9,1.1,17.79);k.box('mirror',1.4,.9,.012,44.8,1.1,17.79);for(const[u,v,r]of[[47.05,17.85,-90],[47.2,19.45,-90],[47.2,20.25,-90],[40.8,20.3,180],[42,20.3,180]])t.at(u,v,r,()=>{t.soft('whiteg',.36,.4,.5,0,0,.1,.06);t.soft('whiteg',.38,.34,.17,0,.4,-.2,.03);});for(const v of[19.4,20.1])t.soft('whiteg',.3,.6,.34,43.12,.5,v,.05);}
}
const PUB={'F-289':'Meeting room wall','F-320':'Lounge wall','F-459':'Meeting room wall','F-460':'Library wall','F-467':'Cafeteria wall','F-203':'Pantry wall'};
const isSl=(C,a,b)=>C===CAD.f3&&a<4;
/* the storeys below a floor and the façade beside it */
function shell(k,f,low,o={}){k.part='bld';if(!o.none)storey(k,f,0,CH+.02,'nsew',{head:.34});k.part='';
  if(low){k.box('facade',47.3,-low-.09,20.4,24,low,10.5);let y=-0;LV.forEach(([a,h],i)=>{if(i<f)storey(k,i,low+a,h);});}
  if(low){k.box('facade',900,.1,900,24,low-.14,10.5);k.box('pave',64,.12,38,24,low-.08,10.5);}}
/* ---------- the control room: third floor, seen from above on the management floor ---------- */
const arcU=v=>2.36+.0347*(v-11.6)**2;
function control(k,t,hi){const{quad,flat,soft}=t,T=7,C=CAD.f3,ci=C.rooms.findIndex(r=>r[1]==='c'),P=C.rooms[ci][2],B=k.inside?'':'bld';
  if(hi)flat('plank',[P],0);k.part=B;
  // wooden slats run up over both storeys. Dark strips mark every bend, as in the photos
  for(const w of C.walls)for(const r of w)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(a[2]!==ci||L<.02)continue;const fin=(a[0]+b[0])/2<3.7,cx=8-(a[0]+b[0])/2,cz=11.6-(a[1]+b[1])/2;if(((b[1]-a[1])*cx-(b[0]-a[0])*cz)/L/Math.hypot(cx,cz)<.25&&!fin)continue;quad(fin?'blackw':'slat',a,b,hi?0:CH,hi?4:T);if(!fin&&L>1.3){const e=.13/L,d=[b[0]-a[0],b[1]-a[1]];for(const q of[0,1-e])quad('dim',[a[0]+d[0]*q,a[1]+d[1]*q],[a[0]+d[0]*(q+e),a[1]+d[1]*(q+e)],0,hi?4:T,.02);}}
  const inn=(a,b,y0,y1,m)=>{const cx=8-(a[0]+b[0])/2,cz=11.6-(a[1]+b[1])/2;(b[1]-a[1])*cx-(b[0]-a[0])*cz>0?quad(m,a,b,y0,y1):quad(m,b,a,y0,y1);},top=hi?4:T;
  for(const[a,b,y]of[[[3.4,5.55],[4.98,5.1],2.2],[[3.4,17.7],[4.98,18.14],2.2],[[11.85,5.38],[13.42,5.78],2.9],[[13.36,5.9],[13.42,6.95],2.2],[[13.46,7.2],[13.55,8.85],2.5],[[13.52,14.6],[13.36,16.15],2.5]])inn(a,b,y,top,'slat');
  if(hi){inn([3.4,5.55],[4.98,5.1],0,2.2,'doorw');inn([3.4,17.7],[4.98,18.14],0,2.2,'doorw');inn([11.85,5.38],[13.42,5.78],0,2.9,'glassd');inn([13.46,7.2],[13.55,8.85],0,2.5,'plas');inn([13.52,14.6],[13.36,16.15],0,2.5,'plas');inn([13.87,9.1],[13.87,14.05],2.92,4,'dim');}
  else{inn([13.87,9.1],[13.87,14.05],CH-.08,4,'dim');inn([13.87,9.1],[13.87,14.05],6.9,T,'dim');t.glass(13.87,9.15,13.87,14,2.9,4,1.65);k.box('plas',.95,.1,1.7,13.95,2.5,8.05);k.box('plas',.6,.1,1.6,13.8,2.5,15.4);}
  t.glass(13.87,9.15,13.87,14,CH-.05,0,1.65);
  // black wall and the curved video wall: two rows of eight screens
  const N=22,Q=[...Array(N+1)].map((_,i)=>{const v=6.35+10.5*i/N;return[arcU(v)-.02,v];});for(let i=0;i<N;i++)inn(Q[i],Q[i+1],0,top,'blackw');
  const M=8,q=[...Array(M+1)].map((_,i)=>{const v=7.45+8.3*i/M;return[arcU(v)+.16,v];});for(let i=0;i<M;i++){const a=q[i],b=q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);k.at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],-(b[0]-a[0])),()=>{k.box('blackg',L+.02,2.5,.1,0,1.24,-.06);t.screen(L,1.2,0,3.1,.002,0,0,[1-(i+1)/M,.5,1-i/M,1],'wallscr');t.screen(L,1.2,0,1.9,.002,0,0,[1-(i+1)/M,0,1-i/M,.5],'wallscr');});}
  for(const[v,w,a]of[[14.7,1.3,0],[12.9,1.3,1],[11.3,1.3,1],[9.7,.5,2],[8.8,.5,2],[7.9,.5,2]])k.at(arcU(v)+.2,v,90*D,()=>{k.box('blackg',w+.06,a===2?.46:.22,.05,0,3.98,-.03);t.screen(w,a===2?.42:.18,0,3.98+(a===2?.23:.11),0,0,0,[0,a===0?.75:a===1?.5:0,a===2?.5:1,a===0?1:a===1?.75:.5],'led');});k.part='';
  // the four operator desks of the plan: white bodies, pale glass tops with round corners, three screens each
  const cons=(u,v,ry,n=1,s=0)=>k.at(u,v,ry*D,()=>{const Rr=3.95,A=.365,sec=(r0,r1,a,y,h,m,c=.1)=>{const S=new THREE.Shape(),n=18,pt=(r,g)=>[Math.sin(g)*r,Rr-Math.cos(g)*r];const p=[];for(let i=0;i<=n;i++)p.push(pt(r1,-a+2*a*i/n));for(let i=n;i>=0;i--)p.push(pt(r0,-a+2*a*i/n));
        // soften the four corners
        const L=p.length,K=[0,n,n+1,L-1],o=[];p.forEach((q,i)=>{if(!K.includes(i))return o.push([q]);const a=p[(i+L-1)%L],b=p[(i+1)%L],f=(w)=>{const d=Math.hypot(w[0]-q[0],w[1]-q[1]);return[q[0]+(w[0]-q[0])*Math.min(1,c/d),q[1]+(w[1]-q[1])*Math.min(1,c/d)];};o.push([f(a),q,f(b)]);});
        let first=1;for(const e of o){const g=e[0];first?S.moveTo(g[0],-g[1]):S.lineTo(g[0],-g[1]);first=0;if(e.length>1)S.quadraticCurveTo(e[1][0],-e[1][1],e[2][0],-e[2][1]);}S.closePath();const g=new THREE.ExtrudeGeometry(S,{depth:h,bevelEnabled:false,curveSegments:5});g.rotateX(-Math.PI/2);k.add(m,g,new THREE.Matrix4().setPosition(0,y,0));};
      sec(Rr-.5,Rr+.5,A,.7,.035,'whiteg');sec(Rr-.48,Rr+.48,A-.005,.737,.012,'mint');sec(Rr+.3,Rr+.33,A-.05,.18,.52,'whiteg',.01);
      for(const a of[-A*.88,0,A*.88]){const S=new THREE.Shape();S.moveTo(-.38,0);S.lineTo(.26,0);S.lineTo(.44,.7);S.lineTo(-.46,.7);S.closePath();const g=new THREE.ExtrudeGeometry(S,{depth:.3,bevelEnabled:false});g.translate(0,0,-.15);g.rotateY(-Math.PI/2);k.add('whiteg',g,new THREE.Matrix4().makeRotationY(-a).setPosition(Math.sin(a)*Rr,0,Rr-Math.cos(a)*Rr));}
      for(let i=-1;i<2;i++){const a=i*.168;k.at(Math.sin(a)*(Rr+.17),Rr-Math.cos(a)*(Rr+.17),-a,()=>t.monitor(0,0,0,(i+1+s)%4,1.06));}
      t.keys(-.2,.18,.05);t.keys(.62,.2,-.14);soft('blackg',.2,.06,.2,-.95,.752,.24,.02,.3);k.box('paper',.3,.008,.21,1.1,.752,.3,-.2);k.box('red',.012,.006,.16,1.1,.76,.3,.5);
      for(let i=0;i<n;i++)t.chair((i-(n-1)/2)*.95,1.05,180+(i?14:-9));});
  cons(6.1,11.63,90,2,1);cons(6.58,8.52,66,1,2);cons(6.58,14.74,114,1,0);cons(9.2,11.63,90,1,3);
  if(!hi)for(const v of[10.67,11.66,12.76])t.chair(13.35,v,-90);t.copier(12.42,16.9,-105);t.copier(6.15,17.72,165);k.cyl('blackg',.15,.34,5.75,0,13.35,18,.18);
  t.at(5.8,5.42,16,()=>{soft('whiteg',1.25,.32,.38,0,.72,0,.05);k.box('blackg',1.1,.05,.3,0,1.03,0);for(const s of[-1,1])k.box('iron',.05,.72,.5,s*.5,0,.05);k.box('paper',.9,.5,.01,0,.25,.22,0,.1);});
  if(hi)for(const c of C.cabs)if(c[0]>7&&c[2]<12&&(c[1]>4&&c[1]<4.3||c[1]>18))t.cab(c,2.45);
  // white ceiling that follows the curve of the wall, with light slots and air grilles
  k.part=B;flat('ceil',[P],T,1);for(const[r,w,m]of[[7.2,.13,'glow'],[9.9,.13,'glow'],[12.6,.13,'glow'],[6.1,.1,'dim'],[8.5,.1,'dim'],[11.2,.1,'dim']]){const a=m==='glow'?.6:.3,g=new THREE.RingGeometry(r,r+w,48,1,-a,2*a);g.rotateX(Math.PI/2);k.add(m,g,new THREE.Matrix4().setPosition(-4.1,T-.02,11.6));}k.part='';}
const lane=['Keep the way out clear','Lifts and stairs are the escape route. Leave this part free.'];
const LMW=[[41.9,.2,47.7,9]];void LMW;
function closed(k,t,L){for(const[a,b,c,d,n]of L)t.zone('live',a,b,c,d,n);}
const EAST=[[42,9.1,47.7,14,'Lift shafts and stairs'],[44.8,14,47.7,16,'Stairs'],[39.8,16.1,47.7,20.7,'Washrooms'],[24.2,9.2,30.4,14,'Open court'],[15.7,16.8,25.8,20.7,'Stairs, service lift and shafts']];
function plants(t){for(const[u,v,s]of[[25.5,10.4,2],[27.3,12.5,2.3],[29.2,10.8,1.9]])t.plant(u,v,s);}

function F2(k,t0,sh=1){const t=more(k,t0),{desk,pair,exec,side,chair,arm,copier,round}=t,C=CAD.f2;if(sh)shell(k,2,-10.3);plan(k,t,C,2,sh,{cabh:c=>c[0]>20.4&&c[2]<21.2?1.05:c[0]>39.7&&c[1]>14?2.45:undefined});plants(t);
  // north offices
  pair(11.13,2.5,1);pair(13.53,2.5,-1);pair(19,2.5,1);pair(26.8,2.5,1);pair(29.2,2.5,-1);pair(34.6,2.5,1);for(const u of[11.05,13.5,18.95,26.72,29.24,34.52]){chair(u,1.45,0);chair(u,3.5,180);}
  copier(12.85,5.7,90);copier(19.55,5.7,-90);desk(22.86,2.23,180,-1);chair(22.55,1.5,0);side(22.22,3.15,180);side(23.37,3.15,180);desk(21.2,5.82,0,-1,2);chair(21.5,6.62,180);
  desk(39.03,2.15,180,-1);chair(38.9,1.42,0);side(38.59,3.1,180);side(39.74,3.1,180);desk(37.3,5.03,-90,-1,2);chair(36.55,5.34,90);side(38.27,4.4,-90);side(38.27,5.55,-90);copier(39.4,4.4,-90);
  exec(44.8,2.02,180,-1);chair(44.9,1.2,0);side(43.95,2.89,90);side(45.67,2.89,-90);round(44.75,3.03,.27,.5);arm(44.82,5.68,180,2);arm(46.38,4.85,-90);round(44.8,4.67,.28,.42);
  // rooms along the south
  pair(11.13,18.48,1);chair(11.08,17.45,0);chair(11.08,19.5,180);desk(27.27,16.9,-90,-1);chair(26.53,17.23,90);side(28.13,16.37,-90);side(28.13,17.52,-90);desk(28,19.42,-90,1,2);chair(27.26,19.11,90);side(28.98,18.93,-90);side(28.98,20.08,-90);pair(35.25,18.48,1);chair(35.2,17.45,0);chair(35.2,19.5,180);
  copier(22.2,11,90);copier(22.2,12.4,90);
  // technical rooms on the west side
  if(!k.inside){for(const[u,v,w,d]of[[2.05,4.1,.6,2.4],[2.35,15.75,1.1,1.6],[2.6,17.4,.6,1.6]]){k.box('blackg',w,2.05,d,u,0,v);for(let i=1;i<d/.8;i++)k.box('iron',w+.01,2,.01,u,.02,v-d/2+i*.8);}for(const[u,v]of[[1.4,8.55],[2.9,8.55],[4.35,8.55],[1.4,12.4],[2.9,12.4],[4.35,12.4]])k.box('whiteg',.68,1.9,.66,u,0,v);for(const v of[9.75,10.25,10.75,11.25])for(const u of[13.83,15.58]){k.cyl('red',.15,1.45,u,0,v,16);k.cyl('iron',.05,.14,u,1.45,v,10);}k.box('blackg',.8,2.1,.8,17.55,0,9.6);k.box('beige',.8,1.9,.8,19.6,0,10.5);k.box('beige',.8,1.9,.8,19.6,0,11.6);k.box('blackg',.85,1,3.8,21.25,0,11.1);}
  // meeting room F-289: ten seats, screen on the end wall, three recessed light troughs
  k.part=k.inside?'':'bld';for(const[a,b]of[[30.72,31.62],[32.3,36.95]])k.box('plas',b-a,.53,.52,(a+b)/2,2.46,13.72);k.part='';t.conf(33.8,11.62,3,1.36,[[32.05,11.62,90],[35.6,11.62,-90],[32.72,10.86,24],[33.42,10.7,0],[34.17,10.7,0],[34.9,10.86,-24],[32.72,12.38,156],[33.42,12.54,180],[34.17,12.54,180],[34.9,12.38,-156]]);t.tv(30.72,11.6,90,1.5);t.soft('whiteg',.42,.62,.62,30.95,0,11.6,.015);k.part=k.inside?'':'bld';for(const u of[32,33.9,35.8]){{const g=new THREE.PlaneGeometry(.66,3.1);g.rotateX(Math.PI/2);k.add('ceilf',g,new THREE.Matrix4().setPosition(u,CH-.01,11.6));}for(let i=0;i<4;i++){k.cyl('whiteg',.1,.15,u,CH-.17,10.5+i*.72,20);t.spot(u,10.5+i*.72,CH-.165,.075);}}k.part='';
  // pantry F-203: high counter with six stools, kitchen line opposite
  t.soft('oak',.5,.05,4.3,36.75,1.0,18.35,.01);for(const v of[16.4,18.35,20.3])k.box('dim',.36,1,.05,36.7,0,v);for(const v of[16.56,17.26,17.97,18.67,19.38,20.08])t.stool(37.24,v,-90);t.kitchen(39.08,17.75,39.68,20.45);t.kitchen(39.08,16.25,39.68,17,'whiteg');t.fridge(39.34,17.37,-90);t.soft('blackg',.38,.28,.48,39.42,.9,18.3,.02);k.box('steel',.42,.02,.4,39.38,.9,19.3);k.cyl('steel',.012,.26,39.58,.9,19.3,8);k.cyl('steel',.08,.2,39.4,.9,20.1,18);t.kitchen(39.36,17.75,39.68,20.45,'whiteg','whiteg',.01);k.box('whiteg',.32,.6,2.7,39.52,1.5,19.1);
  if(sh){closed(k,t,[[0,0,8.3,21,'Data rooms, restricted area'],[13.3,9.1,22.4,14.1,'Batteries and technical rooms'],[8.4,14.1,15.7,20.7,'Closed rooms'],[8.4,.3,41.9,7.1,'Offices'],[41.9,.3,47.7,9,'Offices and technical room'],[25.9,16.1,36.2,20.7,'Offices'],...EAST]);t.zone('route',40.3,9.2,41.75,14.1,'Lifts and stairs',lane);}}

function F3(k,t0,sh=1){const t=more(k,t0),{desk,pair,exec,side,chair,arm,copier,round}=t,C=CAD.f3;if(sh)shell(k,3,-14.3);plan(k,t,C,3,sh,{fin:1,nocab:c=>c[1]<4&&c[0]<12,cabh:c=>c[0]>16&&c[2]<22.5&&c[1]>13?.85:undefined});plants(t);control(k,t);
  // operators' rest area F-337
  arm(5.6,1.08,0,3);t.low(5.6,2.07,1.15,.72,.38);arm(3.99,2.04,90);arm(7.2,2.04,-90);round(4.07,1.13,.27,.48);round(7.18,1.14,.27,.48);arm(.86,4.27,90);arm(1.7,5.12,180);round(.75,5.2,.27,.45);t.kitchen(8.4,1.67,11.62,2.27,'oak','whiteg',1.02);for(const u of[8.86,9.47,10.07,10.66,11.26])t.stool(u,1.38,0);t.kitchen(7.9,3.28,10.95,3.86);t.fridge(11.32,3.54,180);k.box('steel',.5,.02,.42,9.87,.9,3.56);t.soft('blackg',.5,.28,.36,8.4,.9,3.6,.02);
  // north offices
  desk(14.84,1.81,180,-1);chair(14.5,1.08,0);side(14.16,2.74,180);side(15.3,2.74,180);copier(12.35,3.35,90);pair(18.25,2.19,1);chair(18.28,1.15,0);chair(18.28,3.2,180);desk(20.38,1.81,180,1,2);chair(20.72,1.08,0);side(19.93,2.74,180);side(21.08,2.74,180);desk(20.97,6.05,-90,1);chair(20.24,5.72,90);side(21.88,5.52,-90);side(21.84,6.6,-90);copier(18.88,4.9,-90);
  for(const v of[2.19,5.55]){pair(26.5,v,1);chair(26.5,v-1.04,0);chair(26.5,v+1.02,180);}desk(28.62,1.81,180,1);chair(28.95,1.08,0);side(28.17,2.74,180);side(29.32,2.74,180);desk(28.62,5.92,0,-1,2);chair(28.95,6.66,180);side(28.17,5,0);side(29.32,5,0);copier(28.25,4,90);
  exec(34.73,1.7,90,-1);chair(35.52,1.63,-90);side(33.8,1.08,90);side(33.8,2.76,90);round(33.78,1.92,.27,.5);arm(35.62,4.96,-90);arm(33.87,5.72,180);arm(34.84,5.72,180);round(34.32,4.9,.27,.42);
  desk(39.03,1.81,180,-1);chair(38.9,1.08,0);side(39.65,2.76,-90);side(39.65,3.53,-90);desk(37.4,5,-90,-1,2);chair(36.84,5.34,90);side(38.54,4.54,-90);side(38.54,5.7,-90);copier(36.8,3.42,90);
  exec(44.6,1.98,180,-1);chair(44.76,1.15,0);side(43.79,2.93,90);side(45.43,2.93,-90);round(44.63,2.95,.27,.5);arm(43.9,5.23,90);arm(44.84,5.98,180);arm(45.82,5.98,180);round(44.9,5.16,.27,.42);
  // office F-324 with two three-screen desks
  for(const[u,s]of[[31.25,1],[35,-1]])t.at(u,11.52,s*90,()=>{t.soft('oak',1.7,.032,.8,0,.708,0,.008);for(const x of[-.8,.8])k.box('blackg',.035,.7,.72,x,0,0);for(let i=-1;i<2;i++)t.monitor(i*.58,-.18+Math.abs(i)*.07,-i*.28,i+2);t.keys(0,.16);});chair(32.05,11.51,-90);chair(34.2,11.51,90);
  // south offices
  desk(27.33,18.85,-90,1);chair(26.56,18.6,90);side(28.24,18.4,-90);side(28.24,19.55,-90);pair(31.07,18.7,-1);chair(31.1,17.66,0);chair(31.1,19.74,180);copier(30.9,16.55,0);pair(34.36,18.7,1);chair(34.36,17.66,0);chair(34.36,19.74,180);copier(34.47,16.55,0);desk(36.62,19.3,0,-1,2);chair(36.95,20.02,180);side(36.17,18.45,0);side(37.3,18.45,0);
  // VIP viewing lounge F-320, placed as on the plan
  k.box('rug',2.9,.012,2.2,15.5,0,11.75);k.box('rug',2.5,.0125,2.1,17.05,0,11.75);arm(16.31,10.5,0);arm(17.24,10.5,0);arm(18.2,11.77,-90,2);arm(14.66,12.92,180);arm(15.58,12.92,180);arm(16.98,12.92,180,2);t.tri(15.02,11.88,15);t.tri(17.05,11.88,200,.95);k.cyl('oak',.17,.03,15.1,.36,11.35,28);k.rod('blackg',.015,[15.1,0,11.35],[15.1,.36,11.35],8);round(20.88,11.65,.6);for(const[u,v,r]of[[20.1,10.92,45],[21.62,10.92,-45],[20.1,12.38,135],[21.62,12.38,-135]])chair(u,v,r);t.tv(22.22,11.65,-90,1.75);t.soft('blackg',.6,1.1,.55,21.98,0,9.5,.01);
  if(sh){closed(k,t,[[.3,.3,11.6,3.9,'Operators’ rest area'],[11.9,.3,41.9,5.3,'Offices'],[13.6,5.3,41.9,7.1,'Offices'],[.3,3.9,2.4,20.7,'Technical area'],[2.4,19.4,11.7,20.7,'Technical area'],[11.9,17.7,15.7,20.7,'Service hall'],[2.4,6.6,10.9,16.8,'Operators’ desks and video wall'],[30.6,9.2,37.2,14.1,'Closed office'],[41.9,.3,47.7,9,'Offices and technical room'],[25.9,16.1,39.6,20.7,'Offices'],...EAST]);t.zone('route',40.3,9.2,41.75,14.1,'Lifts and stairs',lane);}}

function F4(k,t0,sh=1){const t=more(k,t0),{desk,exec,side,chair,arm,copier,round}=t,C=CAD.f4,V=(n,ty)=>ty==='c';
  if(sh){k.at(0,0,0,()=>control(k,t,1),-4);shell(k,4,0,{});for(const[a,b,c,d]of[[11.7,.2,13.6,5.2],[0,.2,11.7,3.9],[13.7,.2,47.8,20.8],[11.7,17.8,13.8,20.8]])k.box('facade',c-a,3.9,d-b,(a+c)/2,-4.02,(b+d)/2);for(let i=0;i<4;i++)storey(k,i,-18.3+LV[i][0],LV[i][1]);k.box('facade',47.3,14.2,20.4,24,-18.3,10.5);k.box('facade',900,.1,900,24,-18.44,10.5);k.box('pave',64,.12,38,24,-18.38,10.5);}
  plan(k,t,C,4,sh,{skip:V,fin:1,nocab:c=>c[0]>29&&c[0]<30&&c[1]>13});plants(t);t.glass(13.87,9.15,13.87,14,CH-.05,0,1.65);t.glass(11.8,5.4,13.25,5.45,CH,0,1.4);
  // Head of DRCC F-451
  arm(13.57,1.5,0);arm(13.57,4.65,180);arm(12.53,3.08,90,2);t.low(13.58,3.08,.74,1.15,.38);exec(16.2,2.4,180);chair(16.21,1.55,0);side(15.41,3.37,90);side(17.05,3.37,-90);round(16.23,3.37,.27,.5);
  desk(21.75,1.92,180,1);chair(22.04,1.18,0);side(21.19,2.86,180);side(22.26,2.86,180);copier(23.58,3.95,-90);desk(22.84,5.3,90,1,2);chair(23.55,5.6,-90);side(22.02,4.74,90);side(22.02,5.81,90);
  exec(27.25,1.83,180);chair(27.28,1.05,0);side(26.44,2.8,90);side(28.09,2.8,-90);round(27.3,2.82,.27,.5);arm(25.69,4.39,90);t.low(27.26,4.36,1.15,.72,.38);arm(27.26,5.55,180,2);
  copier(32.5,1.77,90);desk(35.26,1.92,180,-1);chair(34.92,1.18,0);side(34.74,2.87,180);side(35.81,2.87,180);desk(34.77,5.05,90,1,2);chair(35.55,5.36,-90);side(33.84,4.5,90);side(33.84,5.58,90);desk(37.18,1.92,180,1);chair(37.5,1.18,0);side(36.66,2.87,180);side(37.71,2.87,180);desk(37.63,5.05,-90,-1,2);chair(36.86,5.36,90);side(38.59,4.49,-90);side(38.59,5.56,-90);copier(39.5,1.77,-90);
  // Chairman F-452
  arm(42.5,3.74,90,2);t.low(43.66,3.74,.74,1.15,.38);arm(43.65,2.16,0);arm(43.65,5.31,180);exec(46.3,3.7,90);chair(47.15,3.7,-90);side(45.35,2.89,0);side(45.35,4.53,180);round(45.35,3.7,.27,.5);round(45.12,7.07,.6);for(const[u,v]of[[45.13,6.06],[44.17,6.73],[46.08,6.74],[44.51,7.9],[45.72,7.9]])side(u,v,Math.atan2(45.12-u,7.07-v)/D);
  // multipurpose room F-459: twenty seats, screen on the end wall, glass above the control room
  const S=[[14.35,11.65,90],[21.75,11.65,-90]];for(const s of[-1,1]){for(const u of[15.79,16.55,17.3,18.05,18.8,19.55,20.3])S.push([u,11.65+s*1.05,s<0?0:180]);S.push([15,11.65+s*.88,s<0?24:156],[21.1,11.65+s*.88,s<0?-24:-156]);}t.conf(18.05,11.65,6.7,1.36,S);t.tv(22.22,11.65,-90,2.2);t.soft('blackg',.6,1.1,.55,21.98,0,9.5,.01);
  // library F-460
  copier(31.7,9.8,-90);for(const[u,v,w,d]of[[34.17,10.07,.9,1.6],[36.38,12.2,1.6,.9]]){t.soft('oak',w,.035,d,u,.705,v,.01);for(const x of[-1,1])for(const z of[-1,1])k.box('blackg',.04,.705,.04,u+x*(w/2-.08),0,v+z*(d/2-.08));}for(const[u,v,r]of[[33.33,9.69,90],[33.33,10.5,90],[35,9.69,-90],[35,10.5,-90],[35.97,11.35,0],[36.8,11.35,0],[35.97,13.05,180],[36.8,13.05,180]])side(u,v,r);exec(31.93,12.2,-90);chair(31.12,12.2,90);
  for(const[a,b]of[[30.7,31.55],[32.42,36.45]]){k.box('oak',b-a,2.3,.03,(a+b)/2,0,14.02);const n=Math.round((b-a)/.8);for(let i=0;i<=n;i++)k.box('oak',.03,2.3,.4,a+(b-a)*i/n,0,13.8);for(let j=0;j<=6;j++)k.box('oak',b-a,.028,.4,(a+b)/2,Math.min(2.27,j*.375),13.8);if(!k.inside)for(let j=0;j<6;j++)for(let x=a+.06,i=0;x<b-.1;i++){const w=.025+((i*7+j*5)%5)*.008,h=.2+((i*3+j)%4)*.03;if((i+j*3)%11<9)k.box(['navy','red','paper','leatherd','skirt','whiteg'][(i*5+j)%6],w-.003,h,.2,x+w/2,.03+j*.375,13.72);x+=w;}}
  // kitchen F-468 and cafeteria F-467
  t.fridge(28.8,16.6,90);t.kitchen(28.42,17,29,19.35,'steel','steel');k.box('blackg',.5,.02,.6,28.7,.9,18.15);t.soft('blackg',.4,.3,.5,28.75,.9,17.4,.02);t.soft('steel',.8,.04,1.95,30.28,.86,18.15,.01);for(const x of[-.36,.36])for(const z of[-.92,.92])k.box('steel',.04,.86,.04,30.28+x,0,18.15+z);k.box('steel',.74,.03,1.86,30.28,.25,18.15);t.fridge(31.75,16.55,-90);t.kitchen(31.5,17,32.05,19.1,'steel','steel');k.box('iron',.4,.015,.45,31.78,.9,18.35);
  t.kitchen(32.33,16.25,32.97,19.1,'whiteg','oak');t.soft('steel',.5,.42,.85,32.62,.9,16.75,.03);k.box('blackg',.05,.2,.7,32.89,1.02,16.75);k.cyl('steel',.085,.22,32.62,.9,17.62,18);k.box('steel',.42,.02,.45,32.62,.9,18.35);k.cyl('steel',.012,.28,32.42,.9,18.35,8);
  t.kitchen(33.98,16.25,34.6,19.2,'slat','whiteg',1.04);t.kitchen(34.4,20.02,36.55,20.62,'whiteg','oak');k.cyl('whiteg',.15,1.05,34,0,20.4,18);k.cyl('steel',.16,.3,34,1.05,20.4,18);k.box('steel',.45,.7,.45,31.12,0,20.4);
  t.soft('oak',.72,.035,1.4,35.98,.705,17.7,.01);for(const z of[-.55,.55])k.box('blackg',.5,.705,.05,35.98,0,17.7+z);for(const[u,v,r]of[[35.33,17.35,90],[35.33,18.02,90],[36.63,17.35,-90],[36.63,18.02,-90],[35.97,16.68,0],[35.97,18.72,180]])t.cafe(u,v,r);
  for(const[u,v]of[[38.74,18.06],[38.08,19.75]]){t.at(u,v,45,()=>{t.soft('oak',.72,.03,.72,0,.71,0,.01);k.cyl('blackg',.035,.7,0,.02,0,14);k.cyl('blackg',.24,.018,0,0,0,26);});for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])t.cafe(u+a*.47,v+b*.45,Math.atan2(-a,-b)/D);}
  t.cab([26,18.8,28.1,19.4],2.2);k.box('blackg',.6,2,.8,26.35,0,17.3);
  // rest area F-457 with its spiral stair and the leaning shelf
  if(!k.inside){for(let i=0;i<14;i++){const a=i*.4+2.2;k.box('oak',.85,.05,.4,1.7+Math.cos(a)*.58,-.1-(13-i)*.2+2.6,1.76+Math.sin(a)*.58,-a);}k.cyl('steel',.07,3,1.7,0,1.76,16);for(const[a,b,c,d]of[[1.8,4.98,2.8,4.98],[2.8,4.98,6.7,3.9]])k.bar('oak',.06,[a,1.05,b],[c,1.05,d]);t.cab([.35,4.5,1.7,5.55],1.9);for(const[a,b]of[[2.2,4.4],[3.4,4.15],[4.5,3.9]])t.stool(a,b,180);}
  if(sh){closed(k,t,[[0,0,13.7,21,'Open space above the control room'],[11.9,.3,41.9,7.1,'Management offices'],[41.9,.3,47.7,9,'Chairman’s office'],[13.7,7.1,19,9.1,'Archives'],[25.9,16.1,32.1,20.7,'Kitchen and stores'],[13.7,14.2,19,20.7,'Service hall'],...EAST]);t.zone('route',40.3,9.2,41.75,14.1,'Lifts and stairs',lane);}}
const stack=k=>E=>{for(const[f,y]of[[F2,10.3],[F3,14.3],[F4,18.3]])k.at(0,0,0,()=>f(k,tools(k),0),y+E);};
/* ================= the areas ================= */
export function drccAreas(){return[
{id:'drcc',nophoto:1,sh:44,mid:[0,0],grp:'DRCC',geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc.jpg',aspect:4/3,name:'DRCC, whole building',text:'All five storeys from outside, with the second floor, the third floor and its mezzanine inside',
 cam:{pos:[-24,7,34],look:[1,10.2,-4],fov:46},view:{pos:[-25,8.5,34],look:[1.5,9.6,-4]},
 plan:{big:'facade',bs:1.7,bays:[[-15.5,13.4,1.52],[-5.5,13.4,1.52],[6.5,13.4,1.52]],row:[[9.2,8],[9.2,11.4],[9.2,14.8],[18.9,8],[18.9,11.4],[18.9,14.8]],ry:0,focus:[3.6,7.2,0],carpet:[14.03,8,0],people:[12,10,180*D]},arch:[14.03,16.6,0],
 cater:[[-22,5,5,16.6]],labels:[['dgr',14,3.4,1.6],['df2',-20,12.6,1.6],['df3',-12,16.6,1.6],['df4',-2,20.6,1.6],['dbay',14,14,1],['dclad',22,9,1.6]],
 sets:[{id:'dr-day',n:'Inauguration day',d:'Large façade banners, red carpet to the door, stage, seats and a coffee point',t:'The Delta is connected',sub:'Delta regional control centre',view:[[-22,9,36],[3,6.4,-2]],items:[['facade',{at:[-14,14.6,1.52],s:2.3}],['drop',{at:[1,14.6,1.52],s:2,col:'white'}],['drop',{at:[8.6,14.6,1.52],s:2,col:'white'}],['route',{pts:[14.03,17.6,14.03,11,14.03,4.4],W:2.4,opt:{rope:'on',flags:'both'}}],['arch',{x:14.03,z:17.2}],['stage',{x:-11,z:7.4,W:10,L:4}],['chairs',{x:-11,z:14.2,W:11,L:6}],['coffee',{x:2.6,z:6.2,ry:0,col:'white',t:'Coffee break',sub:'Help yourself'}],['juice',{x:5.6,z:6.2,ry:0,t:'Fresh and cold'}],['cocktail',{x:1.8,z:9.8,col:'white'}],['cocktail',{x:4.4,z:10.6,col:'white'}],['cocktail',{x:6.8,z:9.6,col:'white'}],['cocktail',{x:3,z:13,col:'white'}],['pole',{x:20.6,z:9}],['pole',{x:22.8,z:9}],['pole',{x:25,z:9}]]}],
 build(k){whole(k,stack(k));},spots:[[3.6,7.2,0],[-4,7.2,0],[-12,7.2,0],[9.2,8,0],[18.9,8,0],[9.2,13,0],[18.9,13,0],[-18,8,0],[-18,13,0],[-6,13,0]],walls:[[-15.5,13.4,1.52],[-5.5,13.4,1.52],[6.5,13.4,1.52],[20,13.4,1.52],[-10,3,1.52],[0,3,1.52],[-24.3,12,-10.5]]},

{id:'drcc-in',indoor:1,ceil:(x,z)=>z<-3.4?0:Math.hypot(x,z)<3.7?4.3:3.3,mid:[0,-2],inside:[-9.4,-20.6,9.4,12.4],grp:'DRCC',geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-in.jpg',aspect:4/3,name:'DRCC, ground floor entrance',text:'The first impression: steps, revolving door, round wooden lobby and security gates',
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
  {const c=new THREE.CircleGeometry(R-.42,56);c.rotateX(Math.PI/2);k.part='bld';k.add('glowb',c,new THREE.Matrix4().setPosition(0,4.62,0));const r=new THREE.RingGeometry(R-.42,R+.05,56);r.rotateX(Math.PI/2);k.add('ceil',r,new THREE.Matrix4().setPosition(0,4.35,0));for(let i=0;i<48;i++){const a=i/48*6.2832,b=(i+1)/48*6.2832,q=R-.42;t.inner(Math.sin(a)*q,Math.cos(a)*q,Math.sin(b)*q,Math.cos(b)*q,0,0,4.35,4.63,'ceil',{np:1,nf:1});}k.part='';}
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

{id:'drcc-2',lm:'f2',indoor:1,mid:[0,0],inside:[-23.6,-10.1,23.6,10.1],grp:'DRCC',ceil:3,geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-2.jpg',aspect:4/3,name:'DRCC, second floor',text:'Meetings and offices: the lift lobby, the ten-seat meeting room and the pantry',
 cam:{pos:[12.8,1.72,.15],look:[6.8,1.15,1.25],fov:73},view:{pos:[9,23,19],look:[6.8,0,.8]},
 plan:{big:'facade',bs:.66,bays:[[10.2,1.6,-1.52],[10.2,1.6,3.74]],row:[[13.7,-2.7],[13.7,.7],[13.7,1.9],[13.7,3.1]],ry:90*D,focus:[15.4,4.75,180*D],carpet:null,people:[14.6,1.4,-90*D]},
 cater:[[13.5,-3.1,17.4,3.4]],labels:[['dmr',9.8,2.4,1.2],['dhall',15.6,2.4,1],['dpan',14,2.4,8],['dcrt',3.3,2.4,1],['dcor',-4,2.4,-2.4]],
 sets:[{id:'dr-meet',n:'Client meeting day',d:'Welcome sign at the lifts, branded meeting room, coffee outside the door',t:'Welcome',sub:'Delta regional control centre',view:[[12.5,8.2,11],[11.6,.4,1.2]],items:[['rollup',{x:14,z:-2.75,ry:20*D}],['coffee',{x:13.9,z:3,ry:90*D,s:.8,t:'Coffee break',sub:'Help yourself'}],['cocktail',{x:15.6,z:1.6,col:'white'}],['totem',{x:17.2,z:4.4,ry:200*D,col:'ink',s:.9}],['banner',{at:[10,1.9,-1.35],s:.75,col:'white'}]]}],
 build(k){k.at(U0,V0,0,()=>F2(k,tools(k)));},
 spots:[[14.2,-.8,90*D],[14.2,1,90*D],[14.2,3,90*D],[15.4,4.7,180*D],[9,4.7,180*D],[3,4.7,180*D],[-1,-2.4,0],[6,-2.4,0],[-13,-2.4,0],[12,.9,-90*D]],walls:[[10.2,1.9,-1.35],[10.2,1.6,-1.52],[10.2,1.6,3.74],[13.2,1.6,1.6],[13.6,1.6,-3.2],[15.6,1.6,7.6],[-15.6,1.6,.1]]},

{id:'drcc-3',lm:'f3',indoor:1,mid:[0,0],inside:[-23.6,-10.1,23.6,10.1],grp:'DRCC',ceil:(x,z)=>x<-10.4?6.6:3,geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-3.jpg',aspect:4/3,name:'DRCC, third floor',text:'Control room floor: the double-height control room, the VIP viewing lounge and the offices',
 cam:{pos:[-11.2,1.5,3.7],look:[-20,2.2,1.5],fov:84},view:{pos:[-4,23,19],look:[-7,0,.6]},
 plan:{big:'facade',bs:.68,bays:[[-14.9,1.6,-6.35],[-14.9,1.6,8.75]],row:[[-12.2,-3.4],[-12.2,-1.9],[-12.2,3.6],[-12.2,5.1]],ry:-90*D,focus:[-14.6,7.6,155*D],carpet:null,people:[-11.7,4.4,-90*D]},
 cater:[[13.5,-3.1,17.4,3.4]],labels:[['dcr',-15,3,1],['dvw',-21.4,5,1],['dvip',-6,2.2,1],['dcor',4,2.2,-2.4],['dcrt',3.3,2.4,1],['dhall',15.6,2.4,1]],
 sets:[{id:'dr-vip',n:'VIP visit to the control room',d:'Welcome at the lifts, VIP lounge with coffee, one clear logo wall, desks untouched',t:'One centre. One grid.',sub:'Delta regional control centre',view:[[-1.5,9.5,10.5],[-10,.6,1]],items:[['totem',{x:14.3,z:-1.1,ry:90*D,col:'ink',s:.9}],['rollup',{x:-12.3,z:-3.5,ry:-90*D}],['rollup',{x:-12.3,z:5.1,ry:-90*D,col:'white'}],['logo',{x:-14.6,z:7.4,ry:155*D,col:'white',s:.8}],['coffee',{x:-6.6,z:-1.95,ry:180*D,s:.75,t:'Welcome',sub:'Coffee and tea'}],['floor',{x:15.4,z:.9,ry:90*D,s:.7}],['counter',{x:14.1,z:2.75,ry:90*D,col:'white'}]]}],
 build(k){k.at(U0,V0,0,()=>F3(k,tools(k)));},
 spots:[[-12.2,-3.4,-90*D],[-12.2,5.2,-90*D],[-14.6,7.6,155*D],[-14.5,-5.4,25*D],[14.4,-.6,90*D],[14.4,3,90*D],[-3.6,-1,180*D],[0,-2.4,0],[6,-2.4,0],[0,4.6,180*D],[9,4.6,180*D],[14.6,4.6,180*D]],walls:[[-4.8,1.6,-1.5],[-4.8,1.6,3.5],[10,1.6,-1.52],[-14.9,1.6,-6.35],[11,1.6,-3.2],[-14.9,1.6,8.75],[10,1.6,3.75],[15.6,1.6,6.5]]},

{id:'drcc-4',lm:'f4',indoor:1,mid:[0,0],inside:[-23.6,-10.1,23.6,10.1],grp:'DRCC',ceil:3,geo:{n:'the Nile Delta',lat:30.8,lon:31,tz:'Africa/Cairo'},photo:'drcc-4.jpg',aspect:4/3,name:'DRCC, third floor mezzanine',text:'Management level: the 20-seat room above the control room, the management hall and the cafeteria',
 cam:{pos:[-11.2,1.75,1.1],look:[-19,-3.4,.9],fov:66},view:{pos:[9,23,19],look:[6.8,0,.8]},
 plan:{big:'facade',bs:.66,bays:[[10.2,1.6,-1.52],[10.2,1.6,3.74]],row:[[14,-2.7],[14,.7],[14,1.9],[14,3.1]],ry:90*D,focus:[15.4,4.75,180*D],carpet:null,people:[14.6,1.4,-90*D]},
 cater:[[13.5,-3.1,17.4,3.4]],labels:[['dmp',-6,2.4,1],['dcr',-15,-1,1],['dcaf',12,2.4,8],['dhall',15.6,2.4,1],['dlib',10,2.4,1],['dcrt',3.3,2.4,1]],
 sets:[{id:'dr-cat',n:'Reception with catering',d:'Buffet, coffee and standing tables in the management hall, seats in the cafeteria',t:'Welcome to DRCC',sub:'Powering the Delta',view:[[19.5,9.5,11],[14.6,.2,.6]],items:[['buffet',{x:13.95,z:1.9,ry:90*D,s:.85}],['coffee',{x:14.3,z:-2.85,ry:0,s:.8}],['cocktail',{x:15.6,z:-.7}],['cocktail',{x:15.6,z:2.9,col:'white'}],['rollup',{x:17.3,z:-2.3,ry:-60*D}],['totem',{x:17.2,z:4.5,ry:200*D,col:'ink',s:.9}],['sweets',{x:12.8,z:5.05,ry:180*D,s:.75}]]}],
 build(k){k.at(U0,V0,0,()=>F4(k,tools(k)));},
 spots:[[14.2,-.8,90*D],[14.2,1,90*D],[14.2,3,90*D],[15.4,4.7,180*D],[9,4.7,180*D],[3,4.7,180*D],[-1,-2.4,0],[6,-2.4,0]],walls:[[10.2,1.6,-1.52],[10.2,1.6,3.74],[-1.4,1.6,.9],[11,1.6,5.65],[1.4,1.6,-3.3],[11,1.6,-3.3],[8.2,1.6,7.2],[15.6,1.6,7.6]]},

];}
