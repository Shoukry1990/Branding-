// The outside of the DRCC building: fin positions and depths come from the floor plans, materials, entrance side and surroundings from the site photos.
import { THREE } from './kit.js';
const FB=[[-.3,.9],[2.12,3],[3.02,3.95],[5.12,6.88],[6.9,8.65],[9.28,10.5],[11.7,12.92],[12.95,14.12],[15.33,17.05],[17.08,18.8],[18.88,20.5],[20.52,21.2],[21.22,21.93],[23.12,24.47],[24.5,26.38],[27.57,28.42],[29,30.25],[30.27,31.98],[32,32.68],[33.85,35.65],[35.68,36.52],[39.53,41.08],[41.1,42.92],[44.08,44.8],[44.82,45.87],[46.5,48.3]];
// Depth of each fin on the second, third and mezzanine sheets. Between them the depth changes in a straight line with the height,
// so the fins lean in and out and cross each other, exactly as on the real building. The same line gives the ground, the first floor and the top.
const FD={n:[[1.04,1.23,1.39],[.86,.99,1.07],[.95,.93,.89],[1.16,1,.84],[1.45,1.14,.8]],s:[[1.45,1.15,.84],[1.1,.9,.7],[.92,.85,.8],[.99,1.03,1.05],[.96,1.11,1.27]]};
// floor level and storey height. +10.3, +14.3 and +18.3 are written on the plans, the lower two are assumed
export const LV=[[0,5.3],[5.3,5],[10.3,4],[14.3,4],[18.3,4]];
const ROOF=22.3,CUT=y=>(y-15.5)/4;
const idx=i=>(i===9?1:i>9?i-1:i)%5;
export const depth=(q,i,y)=>{const d=FD[q][idx(i)],m=(d[2]-d[0])/2,c=(d[0]+d[1]+d[2])/3;return Math.max(.28,c+m*CUT(y));};
const top=(q,i)=>i===0||i===25?26.1:[24.6,25.5,24.2,25.9,24.9,25.2,24.4][(i*3+(q==='s'?2:0))%7];
// one flat piece between four corners, lit from the side it faces
function face(k,m,p,uv){const g=new THREE.BufferGeometry(),t=[0,1,2,0,2,3],P=t.flatMap(i=>p[i]);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(t.flatMap(i=>uv[i]),2));g.computeVertexNormals();k.add(m,g);}
// a wall of expanded metal between two heights. a and b give [x,z] at a height. `out` is the way it looks
function sheet(k,m,a,b,y0,y1,a0,flip){const A=a(y0),B=b(y0),C=b(y1),E=a(y1),L=Math.hypot(B[0]-A[0],B[1]-A[1]),p=[[A[0],y0-a0,A[1]],[B[0],y0-a0,B[1]],[C[0],y1-a0,C[1]],[E[0],y1-a0,E[1]]],w=[[0,y0],[L,y0],[L,y1],[0,y1]].map(q=>[q[0]/2,q[1]/2]);flip?face(k,m,[p[1],p[0],p[3],p[2]],[w[1],w[0],w[3],w[2]]):face(k,m,p,w);}

/* one storey of the skin. f: floor, y: where it stands in the model, h: how much of the floor to show */
export function storey(k,f,y,h,sides='nsew',o={}){const old=k.part;k.part='bld';const a0=LV[f][0],lo=!!k.inside;
  k.at(0,0,0,()=>{for(const q of['n','s']){if(!sides.includes(q))continue;const S=q==='s'?1:-1,Z=q==='s'?21:0;let e=-.3;
    const bx=(m,a,b,h0,h1,z0,z1)=>k.box(m,b-a,h1-h0,Math.abs(z1-z0),(a+b)/2,h0,Z+S*(z0+z1)/2);
    const dock=q==='s'&&f===0&&!o.head;
    // glass from slab to slab, with a deep white band at every floor
    const win=(a,b,n)=>{const bay=b-a>2.5,g0=f?.42:.04,g1=o.head?h-.05:h-.5;if(dock&&a<11&&b>10.6)return;bx('band',a-.02,b+.02,0,f?.42:.04,-.28,.3);if(!o.head)bx('band',a-.02,b+.02,h-.5,h,-.28,.3);
      if(!(bay&&o.open)){bx('glassf',a,b,g0,g1,-.17,-.155);if((n*7+f*5)%3!==1)bx('roll',a+.04,b-.04,g1-(g1-g0)*[.35,.7,.2,.55][(n+f)%4],g1,-.156,-.148);}
      const V=bay?[a,a+(b-a)/3,b-(b-a)/3,b]:[a,b];for(const x of V){const X=Math.min(b-.035,Math.max(a+.035,x));if(o.open&&bay&&x>a&&x<b)bx('alu',X-.03,X+.03,2.62,g1,-.2,-.07);else bx('alu',X-.035,X+.035,g0,g1,-.2,-.07);}for(const v of[g0,g1-.06,...(f?[]:[2.6]),...(f||!bay?[]:[3.75])])if(!(o.open&&bay&&v<1))bx('alu',a,b,v,v+.06,-.2,-.07);
      if(o.open&&bay)bx('glassc',a,b,2.66,g1,-.15,-.14);};
    FB.forEach(([a,b],i)=>{if(i===9&&q==='n')return;if(a-e>.25)win(e,a,i);
      const cutd=dock&&(i===6||i===7),y0=cutd?4.5:0,z=v=>Z+S*depth(q,i,v),P=[[a+.012,1],[b-.012,-1]];
      if(h>y0){const A=v=>[a+.012,z(v)],B=v=>[b-.012,z(v)],Y0=a0+y0,Y1=a0+h;
        sheet(k,'fin',A,B,Y0,Y1,a0,S<0);sheet(k,'fin2',()=>[a+.012,Z],A,Y0,Y1,a0,S<0);sheet(k,'fin2',B,()=>[b-.012,Z],Y0,Y1,a0,S<0);
        if(!lo)for(const[u]of P)k.bar('trim',.045,[u,y0,z(Y0)],[u,h,z(Y1)]);
        const seams=lo?[]:f?[0]:[0,2.65];for(const v of seams)if(v>=y0){k.bar('trim',.026,[a,v,z(a0+v)+S*.004],[b,v,z(a0+v)+S*.004]);}
        if(cutd){face(k,'fin2',S>0?[[a,y0,Z],[b,y0,Z],[b,y0,z(Y0)],[a,y0,z(Y0)]]:[[b,y0,Z],[a,y0,Z],[a,y0,z(Y0)],[b,y0,z(Y0)]],[[0,0],[1,0],[1,1],[0,1]]);}
        if(o.head)face(k,'fin2',S>0?[[a,h,Z],[a,h,z(Y1)],[b,h,z(Y1)],[b,h,Z]]:[[a,h,z(Y1)],[a,h,Z],[b,h,Z],[b,h,z(Y1)]],[[0,0],[0,1],[1,1],[1,0]]);}
      e=b;});}
  // the end walls: one tall plane of mesh with thin upright rails that follow its lean
  for(const q of['w','e']){if(!sides.includes(q))continue;const X=q==='e'?48.34:-.34,I=q==='e'?25:0,n=v=>-depth('n',I,v),s=v=>21+depth('s',I,v),A=v=>[X,n(v)],B=v=>[X,s(v)];sheet(k,'fin',A,B,a0,a0+h,a0,q==='e');
    if(!lo){const R=16;for(let i=0;i<=R;i++){const t=i/R,p=v=>n(v)+(s(v)-n(v))*t;k.bar('trim',.03,[X,0,p(a0)],[X,h,p(a0+h)]);}for(const v of f?[0]:[0,2.65])k.bar('trim',.026,[X,v,n(a0+v)],[X,v,s(a0+v)]);}}
  },y);k.part=old;}
// the part of the fins that rises above the roof
function crown(k,E){k.part='bld';k.at(0,0,0,()=>{const cap=(p,S)=>face(k,'fin2',S>0?p:[p[1],p[0],p[3],p[2]],[[0,0],[1,0],[1,1],[0,1]]);
  for(const q of['n','s']){const S=q==='s'?1:-1,Z=q==='s'?21:0;FB.forEach(([a,b],i)=>{if(i===9&&q==='n')return;const z=v=>Z+S*depth(q,i,v),t=top(q,i),A=v=>[a+.012,z(v)],B=v=>[b-.012,z(v)],I=Z-S*.02;
      sheet(k,'fin',A,B,ROOF,t,ROOF,S<0);sheet(k,'fin2',()=>[a+.012,I],A,ROOF,t,ROOF,S<0);sheet(k,'fin2',B,()=>[b-.012,I],ROOF,t,ROOF,S<0);sheet(k,'fin2',()=>[a+.012,I],()=>[b-.012,I],ROOF,t,ROOF,S>0);
      cap([[a+.012,t-ROOF,I],[a+.012,t-ROOF,z(t)],[b-.012,t-ROOF,z(t)],[b-.012,t-ROOF,I]],S);
      for(const u of[a+.012,b-.012])k.bar('trim',.045,[u,0,z(ROOF)],[u,t-ROOF,z(t)]);k.bar('trim',.045,[a,t-ROOF,z(t)],[b,t-ROOF,z(t)]);});}
  for(const q of['w','e']){const X=q==='e'?48.34:-.34,I=q==='e'?25:0,n=v=>-depth('n',I,v),s=v=>21+depth('s',I,v),t=26.1,A=v=>[X,n(v)],B=v=>[X,s(v)];sheet(k,'fin',A,B,ROOF,t,ROOF,q==='e');sheet(k,'fin2',()=>[X+(q==='e'?-.3:.3),.6],()=>[X+(q==='e'?-.3:.3),20.4],ROOF,t,ROOF,q==='w');for(let i=0;i<=16;i++){const p=v=>n(v)+(s(v)-n(v))*i/16;k.bar('trim',.03,[X,0,p(ROOF)],[X,t-ROOF,p(t)]);}k.bar('trim',.05,[X,t-ROOF,n(t)],[X,t-ROOF,s(t)]);}
  },ROOF+E);k.part='';}

function rail(k,a,b,h=.95){const d=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(d/1.15)),at=(t,q)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+q,a[2]+(b[2]-a[2])*t];k.rod('chrome',.027,at(0,h),at(1,h),12);for(const q of[.25,.47,.69])k.rod('chrome',.011,at(0,q),at(1,q),8);for(let i=0;i<=n;i++){k.rod('chrome',.022,at(i/n,0),at(i/n,h-.03),12);const p=at(i/n,0);k.cyl('chrome',.05,.012,p[0],p[1],p[2],16);}}
// palms: arching fronds with leaflets, thin stems for the clumps beside the walls and thick trunks for the tall ones
export function palm(k,x,z,y,o={}){let sd=Math.round(Math.abs(x*31+z*17))+3;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;const st=o.stems||4,H=o.h||2,F=o.len||1.5,V=[],UV=[];let tone=0;const up=(p,q,s,a=.1,b=.1,c=.9)=>{V.push(...p,...q,...s);UV.push(tone,a,tone,b,tone,c);};
  for(let s=0;s<st;s++){const a=r()*6.28,R=st>1?.12+r()*.22:0,bx=x+Math.cos(a)*R,bz=z+Math.sin(a)*R,hh=H*(st>1?.35+r()*.65:1),lx=bx+Math.cos(a)*hh*.12,lz=bz+Math.sin(a)*hh*.12;if(hh>.2)k.rod(st>1?'cane':'bark',st>1?.028:o.r||.17,[bx,y,bz],[lx,y+hh,lz],st>1?7:14,st>1?.02:(o.r||.17)*.72);
    const n=o.fronds||6;for(let i=0;i<n;i++){tone=.02+r()*.96;const b=i/n*6.28+r()*.7,L=F*(.75+r()*.4),e=.75+r()*.6,c=Math.cos(b),d=Math.sin(b),N=9;let px=0,py=0,an=e;const P=[[lx,y+hh,lz]];for(let j=1;j<=N;j++){px+=Math.cos(an)*L/N;py+=Math.sin(an)*L/N;an-=.24+.05*j*.4;P.push([lx+c*px,y+hh+py,lz+d*px]);}
      for(let j=0;j<N;j++){const p=P[j],q=P[j+1];up([p[0]-d*.012,p[1],p[2]+c*.012],[p[0]+d*.012,p[1],p[2]-c*.012],q);if(j<1)continue;const w=L*.34*Math.sin(Math.PI*Math.min(1,(j+1.2)/(N+1)))+.05;for(const g of[-1,1])for(const m0 of[0,.25,.5,.75]){const m=m0+r()*.1,wv=.85+r()*.3,dr=.2+r()*.3;const t=[p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m,p[2]+(q[2]-p[2])*m],fx=c*.55-d*g*.85,fz=d*.55+c*g*.85;up(t,[t[0]+c*.036,t[1]+.004,t[2]+d*.036],[t[0]+fx*w*wv,t[1]-w*dr,t[2]+fz*w*wv]);}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++){if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));}k.add(o.mat||'palm',g);}
// a tensile car shade: one or two arms on a round column, with a cream membrane pushed up in the middle
function shades(k,x0,n,z,s,two,W=5.2,D=5){for(let i=0;i<=n;i++){const x=x0+i*W;k.cyl('cream',.2,2.75,x,0,z,22,.17);k.cyl('cream',.33,.03,x,0,z,22);for(let j=0;j<6;j++){const a=j*1.047;k.box('cream',.16,.2,.02,x+Math.cos(a)*.24,.02,z+Math.sin(a)*.24,-a);}k.cyl('cream',.3,.05,x,2.72,z,22);for(const q of two?[s,-s]:[s]){const a=[x,2.95,z-q*.5],b=[x,3.35,z+q*D];k.bar('cream',.2,a,b);k.bar('cream',.2,[x,2.8,z],[x,3.02,z+q*D*.45]);k.cyl('cream',.06,.42,x,3.35,z+q*D,10);}if(!i)continue;
    for(const q of two?[s,-s]:[s]){const X=x-W,za=z+q*.15,zb=z+q*D,m=[x-W/2,3.95,(za+zb)/2],c=[[X,3.12,za],[x,3.12,za],[x,3.72,zb],[X,3.72,zb]],V=[],N=6;for(let e=0;e<4;e++){const A=c[e],B=c[(e+1)%4],ed=t=>{const g=.32*4*t*(1-t),p=A.map((v,j)=>v+(B[j]-v)*t);return p.map((v,j)=>v+(m[j]-v)*(j===1?g*.12:g*.3));};for(let j=0;j<N;j++){const p=ed(j/N),r=ed((j+1)/N),h=u=>u.map((v,j)=>(v+m[j])/2-(j===1?.1:0));V.push(...p,...r,...h(r),...p,...h(r),...h(p),...h(p),...h(r),...m);}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(V.length/3*2).fill(0),2));g.computeVertexNormals();k.add('shade',g);const u=[m[0],3.82,m[2]];for(const p of c)k.rod('cream',.045,[p[0],p[1]-.12,p[2]],u,8);k.rod('cream',.05,[X,3.45,zb],[x,3.45,zb],10);}}}
// neighbours: plain blocks of flats with balconies
function flats(k,x,z,w,d,n,ry,m='flatw'){k.at(x,z,ry,()=>{const H=n*3+1;k.box(m,w,H,d);k.box('concrete',w+.2,.25,d+.2,0,H,0);const c=Math.round(w/3.6);for(let f=0;f<n;f++)for(let i=0;i<c;i++){const X=-w/2+w*(i+.5)/c,y=f*3+1.1;if(i%3!==1){k.box('white',w/c-.3,.95,1.1,X,y-.55,d/2+.5);k.box('dim',w/c-.7,1.4,.05,X,y+.45,d/2+.01);}else for(const q of[-.7,.7])k.box('shut',.9,1.3,.08,X+q,y+.3,d/2+.02);}for(let f=0;f<n;f++)for(const q of[-.25,.25])k.box('shut',.08,1.3,.9,w/2+.02,f*3+1.4,d*q);});}
function gate(k,x,z,ry,w=6){k.at(x,z,ry,()=>{k.box('dim',w,2.5,.1,0,.12,0);for(const y of[.12,2.5])k.box('gap',w,.12,.16,0,y,0);for(const s of[-1,1])k.box('gap',.12,2.5,.16,s*w/2,.12,0);});}

export function pylon(k,x,z,h){const P=(s,y)=>{const w=2.7*(1-y/h*.84);return[x+s[0]*w,y,z+s[1]*w];},C=[[-1,-1],[1,-1],[1,1],[-1,1]],N=9;for(const c of C)k.bar('steel',.17,P(c,0),P(c,h));
  for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=C[j],b=C[(j+1)%4];k.bar('steel',.08,P(a,h*i/N),P(b,h*(i+1)/N));k.bar('steel',.08,P(b,h*i/N),P(a,h*(i+1)/N));k.bar('steel',.08,P(a,h*(i+1)/N),P(b,h*(i+1)/N));}
  for(const q of[.62,.76,.9]){const y=h*q;for(const s of[-1,1]){k.bar('steel',.13,[x,y,z-.5],[x+s*6,y,z]);k.bar('steel',.13,[x,y,z+.5],[x+s*6,y,z]);k.bar('steel',.1,[x+s*6,y,z],[x,y+1.7,z]);k.insulator([x+s*5.8,y-1.9,z],[x+s*5.8,y-.1,z],.13);}}}
export function lines(k,a,b){for(const q of[.62,.76,.9])for(const s of[-5.8,5.8]){const p=[a[0]+s,a[2]*q-1.9,a[1]],e=[b[0]+s,b[2]*q-1.9,b[1]],m=(t,d)=>p.map((v,i)=>v+(e[i]-v)*t-(i===1?d:0));k.cable('black',.028,[p,m(.25,2.2),m(.5,3),m(.75,2.2),e],26);}}
export function revolving(k,x,z,y=0){k.at(x,z,0,()=>{k.cyl('reva',1.12,.32,0,2.24,0,56);k.cyl('marble',1.12,.012,0,0,0,48);const W=(m,w,h,t,R,A,y0,r=0)=>k.box(m,w,h,t,Math.sin(A)*R,y0,Math.cos(A)*R,A+r);
  for(let i=0;i<12;i++)for(const s of[0,Math.PI])W('revg',.13,2.22,.012,1.08,-.62+i*.113+s+Math.PI/2,.02);for(const A of[.95,2.2,4.08,5.34])W('reva',.06,2.24,.06,1.08,A,0);
  for(let i=0;i<4;i++){const A=.42+i*Math.PI/2;W('revg',1.02,2.1,.012,.53,A,.06,Math.PI/2);W('revb',.05,2.2,.05,1.03,A,.02);W('revb',1.02,.07,.045,.53,A,.02,Math.PI/2);}k.cyl('revb',.04,2.24,0,0,0,12);},y);}

/* The whole building on its site, as seen in the photos. The front, with the revolving door, is the side of axis A. `floors` puts the real
   floors inside. The road is at 0, the building stands on a platform. Watch posts, guard rooms and cameras are left out on purpose. */
export function whole(k,floors){const E=.85,T=ROOF+E;
  // ground: road all round, sand and town beyond the walls
  k.nature='drcc';k.slab('dust',-430,-430,430,430,-.1);k.slab('conc',-31,-54,37.5,14.2,0,.1);k.slab('conc',25.3,14.2,37.5,19.6,0,.1);k.slab('conc',-1,19.6,46,31,0,.1);k.slab('conc',-31,21.6,-1,31,0,.1);k.slab('asph',46,22.5,190,30.5,-.01,.08);
  // platform with its grey retaining wall and rounded corners
  const plat=(m,g,y,h)=>{const S=new THREE.Shape(),x0=-27.4+g,x1=27.6-g,z0=-25.4+g,z1=5.2-g,r=3.6-g*.8;const P=(x,z)=>[x,-z];S.moveTo(...P(x0,z0+1));S.lineTo(...P(x0,z1));S.lineTo(...P(x1-r,z1));S.quadraticCurveTo(...P(x1,z1),...P(x1,z1-r));S.lineTo(...P(x1,z0+r));S.quadraticCurveTo(...P(x1,z0),...P(x1-r,z0));S.lineTo(...P(x0+1,z0));S.quadraticCurveTo(...P(x0,z0),...P(x0,z0+1));const e=new THREE.ExtrudeGeometry(S,{depth:h,bevelEnabled:false,curveSegments:14});e.rotateX(-Math.PI/2);k.add(m,e,new THREE.Matrix4().setPosition(0,y,0));};
  // the front of the platform stops before the steps: the pavement there is level with the road
  const front=[[-8.2,27.6]];void front;
  const strip=(m,x0,z0,x1,z1,y,h)=>k.box(m,x1-x0,h,z1-z0,(x0+x1)/2,y,(z0+z1)/2);
  {const S=new THREE.Shape(),r=3.6,P=[[-24.9,0],[-9.6,0]];void P;const L=(g,y,h,m)=>{const S=new THREE.Shape(),x1=27.6-g,z0=-25.4+g,z1=5.2-g,R=r-g*.7,q=(x,z)=>[x,-z];S.moveTo(...q(-9.9+g,z1));S.lineTo(...q(x1-R,z1));S.quadraticCurveTo(...q(x1,z1),...q(x1,z1-R));S.lineTo(...q(x1,z0+R));S.quadraticCurveTo(...q(x1,z0),...q(x1-R,z0));S.lineTo(...q(-24.9+g,z0));S.lineTo(...q(-24.9+g,.2));S.lineTo(...q(-9.9+g,.2));S.closePath();const e=new THREE.ExtrudeGeometry(S,{depth:h,bevelEnabled:false,curveSegments:14});e.rotateX(-Math.PI/2);k.add(m,e,new THREE.Matrix4().setPosition(0,y,0));};void S;
    L(0,0,E-.05,'rend');L(.22,E-.052,.03,'paver');}void plat;
  for(let x=-4;x<24;x+=5.4)k.box('gap',.012,E-.06,.012,x,0,5.206);for(let z=-20;z<2;z+=5.4)k.box('gap',.012,E-.06,.012,27.606,0,z);
  // pebble beds with palms along both long sides
  strip('pebw',-9.4,.3,24.6,3.5,E-.03,.05);strip('pebw',-24.6,-24,24.6,-21.3,E-.03,.05);strip('pebw',24.9,.6,26.2,3.2,E-.03,.05);strip('lawn',24.6,-18.5,26,-16,E-.03,.04);strip('lawn',24.6,-3.6,26,-.6,E-.03,.04);
  const stones=(x0,x1,z0,z1,y,n)=>{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const q=.05+r()*.07,g=new THREE.IcosahedronGeometry(q,0);g.scale(1.25,.62,1);g.rotateY(r()*6);k.add(r()>.3?'whiteg':'beige',g,new THREE.Matrix4().setPosition(x0+r()*(x1-x0),y+q*.25,z0+r()*(z1-z0)));}};stones(-9.2,24.4,.5,3.4,E+.02,620);stones(-23.8,-19.2,.5,3.6,.1,130);
  [-7.4,-5.2,-2.6,-.4,2.4,4.6,8,11.2,14.2,18.3,22.6].forEach((x,i)=>palm(k,x,1.7+(i%3)*.35,E,i%3===1?{stems:1,h:.12,len:1.25,fronds:15,r:.1}:{h:2+(i%4)*.45,stems:4+i%2,len:1.35}));[20.6,16.4,12.6,-8,-11.5,-14,-19].forEach((x,i)=>palm(k,x,-22.6,E,i%2?{stems:1,h:.12,len:1.2,fronds:14,r:.1}:{h:2.1,stems:4,len:1.3}));for(const x of[-12.4,-15.2])for(let i=0;i<5;i++)k.bush(x+i*.35,-24.1,.42,i+3);
  // low grey bollard lights along the edge
  const bol=(x,z,ry,y)=>k.at(x,z,ry,()=>{k.box('iron',.17,.5,.13);k.box('iron',.17,.13,.36,0,.42,.115);k.box('glow',.1,.008,.18,0,.415,.16);},y);for(let x=-7;x<24;x+=3.4)bol(x,4.75,0,E-.02);for(let z=-1;z>-22;z-=3.6)bol(27.1,z,Math.PI/2,E-.02);for(let x=22;x>-24;x-=3.6)if(x>14||x<8)bol(x,-24.9,Math.PI,E-.02);for(const x of[-18.8,-21.6,-24.4])bol(x,5,0,.12);
  // north side of the road: service building with grey steel doors, then car shades, wall and gate
  const Z=15.4,ZO=19.7;strip('paver',-6,14.2,21.4,Z,-.02,.16);strip('paver',21.4,11.2,25.3,ZO,-.02,.16);k.box('concrete',27.4,.17,.16,7.7,0,14.2);k.box('concrete',.16,.17,3,21.4,0,12.7);
  for(const[a,b,z,h]of[[17.2,21.4,.35,4.9],[3,17.2,0,4.6],[-1,3,.35,4.9]]){const d=ZO-Z+z;k.box('rend',b-a,h,d,(a+b)/2,0,ZO-d/2);k.box('concrete',b-a+.06,.1,d+.06,(a+b)/2,h,ZO-d/2);}
  const dd=(x,z,w=2.4,h=2.6,ry=0,y=.12)=>k.at(x,z,ry,()=>{k.box('metal',w+.2,h+.1,.08,0,0,0);for(const s of w>1.5?[-1,1]:[0]){k.box('gdoor',(w>1.5?w/2:w)-.02,h,.1,s*w/4,.02,.012);}k.box('steel',.05,.2,.05,w>1.5?.1:w/2-.12,1.02,.09);k.box('red',.34,.11,.12,0,h+.32,.05);k.box('whiteg',.16,.13,.14,0,h+.31,.06);k.box('red',.12,.16,.05,w/2+.35,1.35,.03);},y);
  dd(19.1,Z-.37,2.6,2.7,Math.PI);dd(15,Z-.02,2.6,2.7,Math.PI);dd(11.4,Z-.02,1,2.2,Math.PI);dd(9.8,Z-.02,1,2.2,Math.PI);dd(6.4,Z-.02,2,2.4,Math.PI);dd(1,Z-.37,2,2.4,Math.PI);dd(21.42,17.2,1.1,2.2,Math.PI/2);for(const[x,z]of[[21.1,Z-.47],[13.2,Z-.12],[-.4,Z-.47]]){k.rod('skirt',.05,[x,.1,z],[x,4.2,z],12);}
  const wall=(x0,z0,x1,z1,h=3.2)=>{const L=Math.hypot(x1-x0,z1-z0),ry=-Math.atan2(z1-z0,x1-x0);k.at((x0+x1)/2,(z0+z1)/2,ry,()=>{k.box('rend',L,h,.28);k.box('rend2',L+.02,1,.3);for(let x=-L/2+4;x<L/2;x+=8)k.box('gap',.014,h,.292,x,0,0);for(let x=-L/2+2;x<L/2-.5;x+=3.2)k.box('blackg',.16,.16,.3,x,.62,0);});k.fences.push([x0,z0,x1,z1]);};
  wall(-1,21.6,-18.4,21.6);wall(-18.4,21.6,-18.4,15);wall(-25.4,15,-31,15);wall(-31,15,-31,-54);wall(-31,-54,37.5,-54);wall(37.5,-54,37.5,19.7);k.box('rend',.5,3.3,.5,37.35,0,11.1);wall(-1,19.7,-1,21.6);k.slab('conc',-18.4,14.2,-1,21.6,0,.1);k.slab('asph',-31,14.2,-18.4,190,-.01,.08);
  shades(k,-17,3,20.4,-1,0,5,5.2);gate(k,-26.8,14.7,0,5.4);
  for(const[x,z]of[[-19.1,14.2],[-20,14]])k.box('yellow',.1,1.15,.1,x,0,z);k.box('yellow',.14,2.5,.14,-25.1,0,13.9);k.box('blackg',.3,.32,.2,-25.1,2.2,13.8);k.at(-25.1,13.68,0,()=>k.ball('red',.1,0,2.36,0));
  // main entrance, as in the photos: it faces the street in line with the service building. From the wall inwards: way out with a
  // sliding gate, the gatehouse on its island, way in with the gate slid open, then the low lodge with the turnstile for people on foot
  const GZ=11.2,OZ=19.7,groove=(m,x0,x1,z,ry)=>{const L=Math.abs(x1-x0),n=Math.round(L/.62);for(let i=0;i<=n;i++){const q=x0+(x1-x0)*i/n;ry?k.box('skirt',.014,1.05,.014,z,1.5,q):k.box('skirt',.014,1.05,.014,q,1.5,z);}for(const y of[1.48,2.55])ry?k.box('skirt',.014,.014,L,z,y,(x0+x1)/2):k.box('skirt',L,.014,.014,(x0+x1)/2,y,z);};
  // gatehouse
  k.box('rend',4.6,3.25,2.2,31,0,GZ+1.1);k.box('rend',2.7,4.1,2.2,30.75,0,GZ+1.1);k.box('rend',4.5,4.1,OZ-GZ-2.2,31.05,0,(OZ+GZ+2.2)/2);k.box('concrete',4.56,.08,OZ-GZ-2.14,31.05,4.1,(OZ+GZ+2.2)/2);k.box('rend2',4.62,.95,2.22,31,0,GZ+1.1);
  k.box('alu',3.2,1.75,.1,31.2,1.15,OZ);k.box('glassc',3.04,1.59,.06,31.2,1.23,OZ+.035);for(const s of[-1,1])k.box('alu',.07,1.75,.13,31.2+s*1.56,1.15,OZ);k.box('blackg',.3,.32,.03,30.1,2.55,GZ-.005);k.box('red',.14,.18,.08,31.1,2.75,GZ-.03);
  k.solids.push({x:31.05,z:(GZ+OZ)/2,hw:2.3,hd:(OZ-GZ)/2,ry:0});
  // sliding gates on the inside: the way out is closed, the way in is slid open behind the gatehouse
  gate(k,35.35,GZ-.14,0,4.1);gate(k,30.9,GZ-.14,0,4.1);for(const x of[33.1,28.75]){k.box('metal',.36,.42,.26,x,.1,GZ-.4);}k.box('iron',12,.025,.07,31.4,.005,GZ-.14);
  // round island with the traffic light
  {const S=new THREE.Shape();S.moveTo(-2.35,0);S.lineTo(2.35,0);S.quadraticCurveTo(2.2,2.5,0,2.5);S.quadraticCurveTo(-2.2,2.5,-2.35,0);const isl=(m,sc,h)=>{const g=new THREE.ExtrudeGeometry(S,{depth:h,bevelEnabled:false,curveSegments:16});g.scale(sc,sc,1);g.rotateX(-Math.PI/2);k.add(m,g,new THREE.Matrix4().setPosition(31,0,GZ-.2));};isl('concrete',1,.15);isl('paver',.94,.156);}
  k.box('yellow',.13,2.4,.13,30.2,.14,9.9);k.box('blackg',.3,.32,.2,30,2.2,9.86);k.at(30,9.74,0,()=>k.ball('red',.1,0,2.36,0));
  // lodge for people on foot: low walls, the opening faces the way in
  const lw=(x0,z0,x1,z1,h=3.3)=>{k.box('rend',Math.max(.35,Math.abs(x1-x0)),h,Math.max(.35,Math.abs(z1-z0)),(x0+x1)/2,0,(z0+z1)/2);k.fences.push([x0,z0,x1,z1]);};
  lw(25.2,GZ+.18,23.5,GZ+.18,3.25);lw(25.2,GZ+.2,25.2,14.6);lw(25.2,17,25.2,OZ-.18);lw(21.4,OZ-.18,25.37,OZ-.18);k.box('rend',.35,.75,2.4,25.2,2.55,15.8);k.box('rend',1.5,.18,2.8,24.6,3.12,15.8);
  groove(0,11.4,14.5,25.38,1);groove(0,17.1,19.6,25.38,1);groove(0,-1,25.3,OZ+.24);k.box('rend',22.4,3.3,.22,10.2,0,OZ+.1);k.box('concrete',22.4,.05,.24,10.2,3.3,OZ+.1);
  // the turnstile: a steel frame, a turning post with bars and a fixed comb
  k.at(25.1,15.8,Math.PI/2,()=>{for(const x of[-1.12,.2,1.12])k.box('steel',.07,2.5,.07,x,.1,.1);k.box('metal',2.34,.22,1.2,0,2.33,-.3);k.cyl('steel',.05,2.2,-.45,.1,-.35,14);for(let i=0;i<10;i++){const y=.3+i*.2;for(const a of[.4,2.5,4.6])k.rod('steel',.018,[-.45,y,-.35],[-.45+Math.cos(a)*.62,y,-.35+Math.sin(a)*.62],6);k.rod('steel',.018,[.2,y,.1],[1.12,y,.1],6);k.rod('steel',.018,[-1.12,y,.1],[-.98,y,.1],6);}});
  for(const[x,z]of[[25.9,18.6],[25.95,12]])k.box('yellow',.1,1.15,.1,x,0,z);k.box('concrete',.16,.15,OZ-GZ,25.55,0,(OZ+GZ)/2);k.box('concrete',.16,.15,OZ-GZ,28.65,0,(OZ+GZ)/2);
  for(const x of[27.1,35.4])k.box('grating',2.4,.014,.5,x,.003,OZ+1.6);
  // garden and pavement along the west wall
  strip('paver',32.6,-24,34.2,1.4,-.02,.15);k.box('concrete',.16,.16,25.4,32.55,0,-11.3);strip('lawn',34.2,-24,37.3,1.4,-.02,.17);[-22,-19.4,-16.4,-13,-9.6,-6.4,-3,-.2].forEach((z,i)=>{palm(k,35.8,z,.12,{h:1.7+(i%3)*.4,stems:5,len:1.6});if(i%3===1)palm(k,36.2,z+1.3,.12,{stems:1,h:7+i*.3,len:2.2,fronds:14,r:.2});});
  // car park behind the building: shades along the wall and one double row in the middle
  shades(k,-26,9,-52.3,1,0);shades(k,-20,4,-39.5,1,1);for(const x of[-28,-14,0,14,28])k.box('grate2',.28,.012,14,x,.002,-46);for(const[x,z]of[[18,-29],[4,-30.5],[30,-8],[16,9.6],[-4,8.4]])k.box('grating',1.5,.014,.75,x,.003,z);
  // the town: flats, a mosque, trees and the high-voltage lines
  flats(k,14,-72,20,13,5,0);flats(k,38,-74,26,13,5,0);flats(k,-14,-86,22,13,5,0,'beige');flats(k,56,-34,24,13,6,-Math.PI/2,'plas');flats(k,58,-62,20,13,5,-Math.PI/2);flats(k,-40,-84,22,13,5,0);
  k.box('white',46,6.4,13,33,-.05,44.5);k.box('concrete',46.2,.2,13.2,33,6.35,44.5);for(let i=0;i<10;i++){const x=12.4+i*4.6;k.box('white',.4,5.2,.4,x-2.3+.0,-.05,37.9);k.box('dim',3.8,.85,.1,x,3.7,37.98);k.box('alu',3.8,.05,.12,x,4.1,37.97);if(i===4||i===7)k.box('louvre',3.6,3,.1,x,0,37.97);else k.box('dim',3,1.1,.1,x,1.2,37.98);}
  for(const[x,z]of[[-72,6],[-66,-6]]){k.cyl('sandw',1.5,9,x,0,z,14);k.cyl('sandw',1.9,.5,x,9,z,14);k.cyl('sandw',1.05,6,x,9.5,z,14);k.cyl('sandw',1.5,.4,x,15.5,z,14);k.cyl('sandw',.65,3,x,15.9,z,12);k.ball('sandw',.8,x,19.4,z,1,1.3,1);k.rod('metal',.06,[x,20,z],[x,21.6,z],6);}k.box('sandw',13,6,13,-73,0,-1);k.ball('sandw',4.6,-73,6.4,-1);
  const Y=[[-8,38,27],[4,70,27],[13,96,27],[100,98,27],[-60,56,28]];for(const p of Y)pylon(k,...p);lines(k,Y[4],Y[0]);lines(k,Y[0],Y[1]);lines(k,Y[1],Y[2]);
  // the building itself, turned so that its front faces the road
  k.at(24,0,Math.PI,()=>{LV.forEach(([y,h],f)=>{storey(k,f,y+E,h,'sew',{});storey(k,f,y+E,h,'n',f?{}:{open:1});});crown(k,E);
    k.part='bld';for(const[w,d,x,z]of[[48,.3,24,.15],[48,.3,24,20.85],[.3,21,.15,10.5],[.3,21,47.85,10.5]])k.box('band',w,1.35,d,x,T,z);
    k.box('concrete',48,.2,21,24,T-.2,10.5);for(const[w,h,d,x,z]of[[7,2.4,6.6,44,11.7],[5,2.2,5,17.5,18]]){k.box('band',w,h,d,x,T,z);}k.box('glassc',6.4,.5,5,27.3,T,11.6);for(let i=0;i<5;i++)k.box('alu',.07,.56,5.1,24.1+i*1.6,T,11.6);
    for(let i=0;i<6;i++){const x=6+(i%3)*3.4,z=6+(i/3|0)*5;k.box('white',2.5,1.5,2,x,T+.25,z);k.box('louvre',2.52,1,1.6,x,T+.45,z);for(const q of[-.6,.6]){k.cyl('iron',.48,.12,x+q,T+1.75,z,26);for(const[r,t]of[[.48,.03],[.16,.012],[.32,.012]])k.ring('alu',r,t,x+q,T+1.88,z);}for(const q of[-1,1])k.box('steel',.12,.25,2,x+q,T,z);}k.part='';
    const N=[k.panels,k.zones,k.fences,k.solids,k.people].map(a=>a.length);k.inside=1;for(const y of[5.3,10.3,14.3])k.box('facade',47.2,.28,20.4,24,y+E-.36,10.5);k.box('facade',34,.28,20.4,30.7,18.3+E-.36,10.5);k.box('marble',47.2,.02,20.4,24,E,10.5);floors(E);k.inside=0;[k.panels,k.zones,k.fences,k.solids,k.people].forEach((a,i)=>a.length=N[i]);
    k.part='bld';
    // steel doors in the west end wall
    for(const z of[5.2,15.2]){dd(-.42,z,2.3,2.7,-Math.PI/2,E);}
    // goods entrance on the car park side: roller shutter under a flat canopy
    k.box('gdoor',4.3,4.4,.1,13,E,21.02);k.box('metal',2.6,3.2,.08,12.2,E,21.09);for(let i=0;i<21;i++)k.box('louvre',2.4,.13,.05,12.2,E+.05+i*.15,21.14);dd(14.4,21.1,1,2.2,0,E);k.box('band',5.4,.32,3.2,13,E+4.15,22.7);
    k.part='';});
  k.part='bld';k.panel('Front façade, right',12,1.95,22,8,22.4,0);k.panel('Front façade, middle',-4,1.95,9,8,22.4,0);k.panel('Front façade, left',-20.4,1.95,6,8,22.4,0);k.panel('West end wall',24.5,-10.5,19,4.4,24.5,Math.PI/2);k.panel('East end wall',-24.5,-10.5,19,4.4,24.5,-Math.PI/2);k.panel('Car park façade, left',14,-23,18,8,22.4,Math.PI);k.panel('Car park façade, right',-10,-23,24,8,22.4,Math.PI);k.part='';
  k.box('gdoor',2.4,.5,.1,9.4,.18,-25.46);k.box('blackg',.12,.62,.14,8,.1,-25.48);k.box('blackg',.12,.62,.14,10.8,.1,-25.48);
  k.solids.push({x:0,z:-10.5,hw:24.6,hd:12.4,ry:0,part:'bld'});
  // the main entrance: five granite steps, the ramp beside them and the revolving door in the glazed bay
  const X=-14.03;strip('paver',-28,5,-9.9,6.6,-.02,.14);k.box('concrete',18.1,.15,.14,-19,0,6.6);k.part='';strip('gran',X-3.3,.2,X+3.3,2.6,0,E);for(let i=0;i<4;i++)strip('gran',X-2.35,2.6+i*.34,X+2.35,2.6+(i+1)*.34,0,E-(i+1)*E/5);for(let i=0;i<5;i++)strip('dim',X-2.3,2.58+i*.34,X+2.3,2.61+i*.34,E-i*E/5-.004,.006);for(const s of[-1,1])k.at(0,0,0,()=>{const S=new THREE.Shape();S.moveTo(-2.5,0);S.lineTo(-2.5,E+.06);S.lineTo(-4.35,.14);S.lineTo(-4.35,0);const g=new THREE.ExtrudeGeometry(S,{depth:.42,bevelEnabled:false});g.rotateY(Math.PI/2);k.add('gran',g,new THREE.Matrix4().setPosition(X+s*2.56-.21,0,0));});
  strip('pebw',X+3.3,.2,-9.9,4.9,.02,.2);strip('pebw',-24.9,.2,X-3.3,1.2,.02,.22);palm(k,-10.7,2.8,.2,{stems:1,h:.12,len:1.2,fronds:14,r:.1});
  // ramp: up from the steps to the turn, then back to the landing
  const ramp=(x0,x1,z0,z1,h0,h1)=>{const S=new THREE.Shape();S.moveTo(x0,0);S.lineTo(x0,h0);S.lineTo(x1,h1);S.lineTo(x1,0);const g=new THREE.ExtrudeGeometry(S,{depth:z1-z0,bevelEnabled:false});k.add('gran',g,new THREE.Matrix4().setPosition(0,0,z0));const n=Math.round(Math.abs(x1-x0)/.9);for(let i=0;i<n;i+=2){const t=i/n,q=(i+1)/n,a=[x0+(x1-x0)*t,h0+(h1-h0)*t+.006],b=[x0+(x1-x0)*q,h0+(h1-h0)*q+.006];face(k,'gran2',x1<x0?[[b[0],b[1],z1-.05],[a[0],a[1],z1-.05],[a[0],a[1],z0+.05],[b[0],b[1],z0+.05]]:[[a[0],a[1],z1-.05],[b[0],b[1],z1-.05],[b[0],b[1],z0+.05],[a[0],a[1],z0+.05]],[[0,0],[1,0],[1,1],[0,1]]);}};
  ramp(X-3.3,-25.6,1.3,2.7,E,.48);strip('gran',-27.2,1.3,-25.6,4.3,0,.48);ramp(X-3.6,-25.6,2.9,4.3,.12,.48);
  rail(k,[X-3.3,E,1.35],[-25.6,.48,1.35]);rail(k,[X-3.3,E,2.75],[-25.6,.48,2.75]);rail(k,[X-3.6,.12,4.3],[-25.6,.48,4.3]);rail(k,[-27.15,.48,1.35],[-27.15,.48,4.3]);rail(k,[-25.6,.48,1.35],[-27.15,.48,1.35]);rail(k,[-25.6,.48,4.3],[-27.15,.48,4.3]);for(const s of[-1,1]){rail(k,[X+s*2.56,E,.6],[X+s*2.56,E,2.5]);rail(k,[X+s*2.56,E,2.5],[X+s*2.56,.14,4.3]);}
  revolving(k,X,.05,E);k.part='bld';for(const s of[-1,1])k.box('clear',.36,2.6,.012,X+s*1.31,E,-.16);k.box('alu',3,.09,.14,X,E+2.6,-.16);k.part='';
  for(const p of[[17,8,13.6],[0,8,13.6],[-15,7.5,12.5],[35,9,-8]])k.lamps.push(new THREE.Vector3(...p));
  k.zone('route',-31,6.8,37,14,'Site road');k.zones.at(-1).soft=1;k.zones.at(-1).msg=['Keep the road open','Leave at least 4 m free for cars and the fire engine.'];k.zone('route',X-1.9,.2,X+1.9,4.4,'Main door');k.zones.at(-1).msg=['Keep the door free','Leave the steps and the door open for guests.'];k.zone('live',-90,31.5,120,75,'High-voltage lines');k.zone('live',-1,Z-.6,21.4,ZO,'Service rooms');k.zone('route',25.6,8,28.6,21,'Way in');k.zones.at(-1).msg=['Keep the gate open','Cars come in here. Leave the lane free.'];k.zone('route',33.4,8,37.3,21,'Way out');k.zones.at(-1).msg=['Keep the gate free','Cars leave here. Leave the lane free.'];}
