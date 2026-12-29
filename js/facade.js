// The outside of the DRCC building. Box positions and depths are measured from the floor plans: five depths repeat along each long side
// and shift on every floor. The ground and first floors were not in the plans, so they continue the same rhythm. Colours are an assumption.
import { THREE } from './kit.js';
const FB=[[-.3,.9],[2.12,3],[3.02,3.95],[5.12,6.88],[6.9,8.65],[9.28,10.5],[11.7,12.92],[12.95,14.12],[15.33,17.05],[17.08,18.8],[18.88,20.5],[20.52,21.2],[21.22,21.93],[23.12,24.47],[24.5,26.38],[27.57,28.42],[29,30.25],[30.27,31.98],[32,32.68],[33.85,35.65],[35.68,36.52],[39.53,41.08],[41.1,42.92],[44.08,44.8],[44.82,45.87],[46.5,48.3]];
const FD=[{n:[.95,1.16,1.45,1.04,.86],s:[.92,.99,.96,1.45,1.1]},{n:[.89,1.2,1,1.4,1.07],s:[1.27,.84,.7,.8,1.05]},{n:[1.04,.86,.95,1.16,1.45],s:[1.45,1.1,.92,.99,.96]},{n:[1.23,.99,.93,1,1.14],s:[1.15,.9,.85,1.03,1.11]},{n:[1.39,1.07,.89,.84,.8],s:[.84,.7,.8,1.05,1.27]}];
// floor level and storey height. +10.3, +14.3 and +18.3 are written on the plans, the lower two are assumed
export const LV=[[0,5.3],[5.3,5],[10.3,4],[14.3,4],[18.3,4]];
const TONE=['clada','cladb','clada','cladc','cladb'];

export function storey(k,f,y,h,sides='nsew',o={}){const old=k.part;k.part='bld';
  for(const q of['n','s']){if(!sides.includes(q))continue;const S=q==='s'?1:-1;k.at(0,q==='s'?21:0,0,()=>{let i=0,e=-.3;
    const bx=(m,a,b,h0,h1,z0,z1)=>k.box(m,b-a,h1-h0,Math.abs(z1-z0),(a+b)/2,y+h0,S*(z0+z1)/2);
    // window between two boxes: dark sill and head, frame, glass set back
    const win=(a,b,n)=>{const w=b-a,g0=.86,g1=h-(o.head||1.02);bx('metal',a-.05,b+.05,0,.84,-.3,-.02);bx('metal',a-.05,b+.05,g1,h,-.3,-.02);for(const v of[.28,.56])bx('gap',a,b,v,v+.012,-.02,-.014);bx('metalb',a-.02,b+.02,.8,.86,-.2,.06);
      bx((n*7+f*5)%3?'glassf':'glassl',a,b,g0,g1,-.17,-.155);for(const x of[a+.03,b-.03])bx('metalb',x-.03,x+.03,g0,g1,-.2,-.06);for(const v of[g0,g1-.05])bx('metalb',a,b,v,v+.05,-.2,-.06);if(w>1)bx('metalb',(a+b)/2-.025,(a+b)/2+.025,g0,g1,-.19,-.08);bx('metalb',a,b,g1-.62,g1-.585,-.19,-.08);};
    // the glazed bay
    const bay=(a,b)=>{const R=Math.round(h/1.33);if(!o.open){bx('glassc',a+.04,b-.04,.02,h,-.17,-.15);bx('metal',a,b,h-.55,h-.02,-.2,-.165);}for(let j=0;j<=3;j++){const x=a+.04+(b-a-.08)*j/3,v0=o.open&&j%3?2.55:0;bx('alu',x-.035,x+.035,v0,h,-.24,.05);bx('metalb',x-.012,x+.012,v0,h,.05,.075);}for(let j=0;j<=R;j++){const v=Math.min(h-.06,h*j/R);if(o.open&&v<2.5)continue;bx('alu',a,b,v,v+.06,-.22,.03);}for(const x of[a,b])bx('metal',x-.05,x+.05,0,h,-.3,.12);};
    for(const[a,b]of FB){if(i===9&&q==='n'){i++;continue;}if(a-e>.25)e>36&&a<40?bay(e,a):win(e,a,i);else if(a>e)bx('gap',e,a,0,h,-.3,-.05);
      const n=i===9?1:i>9?i-1:i,d=FD[f][q][n%5],g=.035,F=.085,J=Math.max(2,Math.round(h/1.35));
      bx(TONE[(n+f*2)%5],a,b,g,h-g,-.3,d-.05);bx('gap',a+.04,b-.04,-g,g,-.3,d-.1);
      // face: a raised metal frame, fine joints and the panel set back inside it
      for(const[x0,x1,v0,v1]of[[a,b,g,g+F],[a,b,h-g-F,h-g],[a,a+F,g+F,h-g-F],[b-F,b,g+F,h-g-F]])bx('metalc',x0,x1,v0,v1,d-.05,d);
      for(let j=1;j<J;j++){const v=g+F+(h-2*g-2*F)*j/J;bx('gap',a+F,b-F,v-.007,v+.007,d-.052,d-.046);for(const x of[a-.001,b+.001])bx('gap',x-.002,x+.002,v-.007,v+.007,-.25,d-.06);}if(b-a>1.5)bx('gap',(a+b)/2-.007,(a+b)/2+.007,g+F,h-g-F,d-.052,d-.046);
      i++;e=b;}
    if(!o.head)bx('metalb',-.3,48.3,h-.03,h+.03,-.3,.03);});}
  // the plans show solid end walls without windows, so they are clad all the way
  for(const q of['w','e']){if(!sides.includes(q))continue;const S=q==='e'?1:-1,X=q==='e'?48:0,P=(m,z0,z1,h0,h1,a,b)=>k.box(m,Math.abs(b-a),h1-h0,z1-z0,X+S*(a+b)/2,y+h0,(z0+z1)/2);
    const Z=[-.05,2.6,4.1,7,9.4,10.9,13.8,15.4,18.3,21.05];for(let i=0;i<9;i++){const a=Z[(i+f)%2?i:i],b=Z[i+1],d=[.34,.62,.42,.8,.36,.58][(i*2+f*3)%6];P(TONE[(i+f*2)%5],a+.012,b-.012,.035,h-.035,-.02,d-.05);P('gap',a+.03,b-.03,-.035,.035,-.02,d-.1);const F=.085,J=Math.max(2,Math.round(h/1.35));
      for(const[z0,z1,v0,v1]of[[a+.012,b-.012,.035,.035+F],[a+.012,b-.012,h-.035-F,h-.035],[a+.012,a+.012+F,.12,h-.12],[b-.012-F,b-.012,.12,h-.12]])P('metalc',z0,z1,v0,v1,d-.05,d);for(let j=1;j<J;j++)P('gap',a+.1,b-.1,h*j/J-.007,h*j/J+.007,d-.052,d-.046);}}
  k.part=old;}

function rail(k,x,z0,z1,y0,y1){for(const h of[.5,.95])k.rod('steel',.022,[x,y0+h,z0],[x,y1+h,z1],10);const n=3;for(let i=0;i<=n;i++){const t=i/n;k.rod('steel',.024,[x,y0+(y1-y0)*t,z0+(z1-z0)*t],[x,y0+(y1-y0)*t+.95,z0+(z1-z0)*t],10);}}
export function pylon(k,x,z,h){const P=(s,y)=>{const w=2.7*(1-y/h*.84);return[x+s[0]*w,y,z+s[1]*w];},C=[[-1,-1],[1,-1],[1,1],[-1,1]],N=9;for(const c of C)k.bar('steel',.17,P(c,0),P(c,h));
  for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=C[j],b=C[(j+1)%4];k.bar('steel',.08,P(a,h*i/N),P(b,h*(i+1)/N));k.bar('steel',.08,P(b,h*i/N),P(a,h*(i+1)/N));k.bar('steel',.08,P(a,h*(i+1)/N),P(b,h*(i+1)/N));}
  for(const q of[.62,.76,.9]){const y=h*q;for(const s of[-1,1]){k.bar('steel',.13,[x,y,z-.5],[x+s*6,y,z]);k.bar('steel',.13,[x,y,z+.5],[x+s*6,y,z]);k.bar('steel',.1,[x+s*6,y,z],[x,y+1.7,z]);k.insulator([x+s*5.8,y-1.9,z],[x+s*5.8,y-.1,z],.13);}}}
export function lines(k,a,b){for(const q of[.62,.76,.9])for(const s of[-5.8,5.8]){const p=[a[0]+s,a[2]*q-1.9,a[1]],e=[b[0]+s,b[2]*q-1.9,b[1]],m=(t,d)=>p.map((v,i)=>v+(e[i]-v)*t-(i===1?d:0));k.cable('black',.028,[p,m(.25,2.2),m(.5,3),m(.75,2.2),e],26);}}
export function revolving(k,x,z,y=0){k.at(x,z,0,()=>{k.cyl('reva',1.12,.32,0,2.24,0,56);k.cyl('marble',1.12,.012,0,0,0,48);const W=(m,w,h,t,R,A,y0,r=0)=>k.box(m,w,h,t,Math.sin(A)*R,y0,Math.cos(A)*R,A+r);
  for(let i=0;i<12;i++)for(const s of[0,Math.PI])W('revg',.13,2.22,.012,1.08,-.62+i*.113+s+Math.PI/2,.02);for(const A of[.95,2.2,4.08,5.34])W('reva',.06,2.24,.06,1.08,A,0);
  for(let i=0;i<4;i++){const A=.42+i*Math.PI/2;W('revg',1.02,2.1,.012,.53,A,.06,Math.PI/2);W('revb',.05,2.2,.05,1.03,A,.02);W('revb',1.02,.07,.045,.53,A,.02,Math.PI/2);}k.cyl('revb',.04,2.24,0,0,0,12);},y);}

/* the whole building on its site. `floors` puts the three real floors inside, seen when Buildings is see-through or hidden */
export function whole(k,floors){const E=.3,T=22.3+E;
  // plaza, road, wall and lines, as seen through the lobby glass
  k.box('asph',260,.1,220,0,-.22,0);k.slab('sand',-130,-110,130,-34,-.08);k.slab('sand',-130,41,130,110,-.08);k.box('pave',58,.14,17.4,0,-.12,9.9);k.box('pave',58,.14,8,0,-.12,-26.4);for(const x of[-27.4,27.4])k.box('pave',5,.14,29,x,-.12,-10);
  k.box('concrete',58.2,.2,.18,0,-.12,18.7);for(let i=0;i<20;i++)k.box('whiteg',2.2,.012,.14,-57+i*6,-.118,25);for(let i=0;i<9;i++)k.box('whiteg',.1,.012,5,-24+i*2.6,-.118,21.4);
  k.box('plas',120,2.7,.3,0,-.1,38);k.box('dim',120,.1,.42,0,2.6,38);for(let i=0;i<25;i++){k.box('plas',.55,3,.55,-60+i*5,-.1,38);k.box('dim',.66,.1,.66,-60+i*5,2.9,38);}
  const Y=[[-30,58,27],[16,64,31],[62,60,27],[-78,70,29]];for(const p of Y)pylon(k,...p);lines(k,Y[0],Y[1]);lines(k,Y[1],Y[2]);lines(k,Y[3],Y[0]);
  for(const x of[-22,-9,4,24])k.lampPost(x,17.6,0);
  for(const[a,b]of[[-23,9],[19,25]]){k.box('concrete',b-a,.42,1.1,(a+b)/2,0,3.2);k.box('soil',b-a-.2,.02,.9,(a+b)/2,.42,3.2);const R=(b-a)/.42|0;for(let i=0;i<R;i++)for(const q of[-.24,.24])k.bush(a+.3+i*.42,3.2+q,.5,i*2+7+q*4);}
  k.at(-24,-21,0,()=>{k.box('stonep',49.2,.32,22.2,24,0,10.5);LV.forEach(([y,h],f)=>storey(k,f,y+E,h,'nsew',f?{}:{open:1}));
    k.part='bld';for(const[w,d,x,z]of[[49,.3,24,-.35],[49,.3,24,21.35],[.3,21.7,-.35,10.5],[.3,21.7,48.35,10.5]]){k.box('cladb',w,1.25,d,x,T,z);k.box('metalc',w+.3,.07,d+.2,x,T+1.25,z);}
    k.box('concrete',48,.2,21,24,T-.2,10.5);for(const[w,h,d,x,z]of[[7,2.9,6.6,44.4,11.7],[5,2.6,5,17.5,18.2]]){k.box('cladc',w,h,d,x,T,z);k.box('metalc',w+.2,.08,d+.2,x,T+h,z);}k.box('glassc',6.4,.5,5,27.3,T,11.6);for(let i=0;i<5;i++)k.box('alu',.07,.56,5.1,24.1+i*1.6,T,11.6);
    for(let i=0;i<6;i++){const x=6+(i%3)*3.4,z=6+(i/3|0)*5;k.box('white',2.5,1.5,2,x,T+.25,z);k.box('louvre',2.52,1,1.6,x,T+.45,z);for(const q of[-.6,.6]){k.cyl('iron',.48,.12,x+q,T+1.75,z,26);for(const[r,t]of[[.48,.03],[.16,.012],[.32,.012]])k.ring('alu',r,t,x+q,T+1.88,z);}for(const q of[-1,1])k.box('steel',.12,.25,2,x+q,T,z);}for(const z of[4,13.5])k.rod('galv',.22,[4,T+.5,z],[15,T+.5,z],14);k.part='';
    const N=[k.panels,k.zones,k.fences,k.solids,k.people].map(a=>a.length);k.inside=1;for(const y of[5.3,10.3,14.3])k.box('facade',47.2,.28,20.4,24,y+E-.36,10.5);k.box('facade',34,.28,20.4,30.7,18.3+E-.36,10.5);k.box('marble',47.2,.02,20.4,24,E,10.5);floors(E);k.inside=0;[k.panels,k.zones,k.fences,k.solids,k.people].forEach((a,i)=>a.length=N[i]);
    k.part='bld';k.panel('Front façade, left',12,22.52,23,6,22.2,0);k.panel('Front façade, middle',30.5,22.52,11.4,6,22.2,0);k.panel('Front façade, right',44.2,22.52,8.4,6,22.2,0);k.panel('Front façade, ground floor',18,22.52,34,.7,5.4,0);k.panel('Side façade',-.34,10.5,20,1,22.4,-Math.PI/2);k.panel('Side façade',48.34,10.5,20,1,22.4,Math.PI/2);k.part='';});
  k.solids.push({x:0,z:-10.5,hw:24.6,hd:12.1,ry:0,part:'bld'});
  // the entrance: two steps with rails, a canopy and the revolving door in the glazed bay
  const X=14.03;k.box('stonep',8.4,.16,4.1,X,0,1.9);k.box('stonep',7.6,.32,3.4,X,0,1.55);k.part='bld';k.box('metal',5.4,.34,2.7,X,3.35,1.2);k.box('glow',4.6,.012,.06,X,3.335,1.9);for(const x of[-2.1,-.7,.7,2.1]){const g=new THREE.CircleGeometry(.08,16);g.rotateX(Math.PI/2);k.add('glow',g,new THREE.Matrix4().setPosition(X+x,3.345,.9));}for(const x of[-2.4,2.4])k.rod('steel',.03,[X+x,3.6,2.4],[X+x,5.2,.35],10);
  for(const s of[-1,1]){k.box('clear',.36,2.4,.012,X+s*1.31,.34,-.16);}k.box('alu',3,.09,.14,X,2.82,-.16);k.box('glassc',2.9,2.4,.02,X,2.92,-.16);k.part='';revolving(k,X,.05,.32);rail(k,10.4,.4,3.8,.32,0);rail(k,17.7,.4,3.8,.32,0);
  k.zone('route',-60,19.4,60,32,'Site road');k.zone('route',12.2,.2,15.9,4.2,'Main door');k.zones.at(-1).msg=['Keep the door free','Leave the steps and the door open for guests.'];k.zone('live',-60,42,60,74,'High-voltage lines');}
