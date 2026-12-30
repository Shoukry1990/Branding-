// The site areas. Each one is modelled from its photo: `cam` matches the photo's viewpoint, `view` is the wider working view.
// Units are metres, estimated from the photos. spots = [x, z, facing] on the ground; walls = [x, y, z] hero points on banner surfaces.
import { drccAreas, DPARTS } from './drcc.js';
const D=Math.PI/180;

function trBay(k){ // shared by the two photos of the large power transformer
  k.slab('sand',-90,-90,90,90,-.04);k.slab('pebble',-34,-7.4,34,13,.03);k.slab('road',-60,-16,60,-7.8,.05);
  k.dunes(-46,60,4);
  const T=[];for(const dx of [-23,0,23])k.at(dx,0,0,()=>{const t=k.transformer({c:'khaki',c2:'khakiD',L:8.6,H:5.1,banks:8,bush:2.6,bushX:-1.4,bushGap:2.4,consX:3.1,consL:3});if(dx===0)T.push(...t);
    k.kerb(-6.3,-4,6.1,4.2);k.deluge(-6.1,-3.8,5.9,4,[1.9,4.6,6.9]);
    k.cyl('pipe',.17,7.1,-6.1,0,4);for(const y of [.55,1])k.cyl('coupling',.18,.08,-6.1,y,4);
    const tops=t.map(p=>p);[-5,-1.7,1.6].forEach((x,i)=>{const a=k.post(x,6.6,3.6,1.9,'steel'),g=k.gibPhase(x+1.8,10.2,19.5,{y:3.6,ring:['yellow','blue','red'][i],bl:2});k.sag(tops[i],a,.3);k.sag(a,g,.45);
      const m=k.post(x,-6,3.2,1.5,'steel',i<3);k.sag([tops[i][0],6.2,-1],m,.2);k.post(x+.8,-5,2.6,1.2);});});
  k.rod('pipe',.15,[-34,.5,5.4],[34,.5,5.4],14);k.rod('pipe',.15,[-6.1,.5,4],[-6.1,.5,5.4],14);k.rod('pipe',.05,[-34,.4,5.85],[34,.4,5.85],8);k.rod('pipe',.04,[-34,.4,6],[34,.4,6],8);
  for(let x=-33;x<34;x+=3.3){k.box('concrete',.6,.3,.7,x,0,5.5);k.box('steel',.06,.6,.06,x,.2,5.78);if(Math.abs(x%6)<3)k.rod('coupling',.18,[x+1,.5,5.4],[x+1.1,.5,5.4],14);}
  k.zone('pipe',-34,4.9,34,6.3,'Fire-water pipes');k.box('concrete',2.2,.28,1.8,-8.6,0,5.6-2);k.deck(-8.6,3.6,1.9,1.5,.1);
  for(const x of [-11.6,11.6])k.firewall(x,-1,10,8,90*D);
  k.box('concrete',60,.3,1.1,0,0,10.5);k.stones.push([-11,4.7,8,9.8],[-11.2,-4,-6.7,3.4],[-14,8,-10.5,12.6]);k.box('beige',1.7,.22,.3,-5,.05,4.9,.3);
  k.building(0,25.5,64,12,11,{name:'GIS building',ry:180*D,stone:1});
  k.fence([[-34,13.2],[-13.4,13.2],[-13.4,-7.4],[34,-7.4]],2.4,'Yard fence',-1);k.fence([[34,13.2],[7,13.2]],2.4,'Bus-duct fence',-1);
  k.building(4,-25,58,14,6,{name:'Control building',flood:5});
  k.slab('road',-60,13.4,60,17,.05);
  k.zone('live',-6.3,-7.2,6.3,12.4,'Transformer and live connections');k.zone('live',16.7,-7.2,30,12.4,'Next transformer bay');k.zone('live',-30,-7.2,-16.7,12.4,'Next transformer bay');
  k.zone('route',-60,-13.6,60,-10.2,'Site road');
}
function mvYard(k){ // shared by the two photos of the green transformer and cable frame
  k.slab('sand',-90,-90,90,90,-.04);k.slab('pebble',-30,-13,34,9.5,.03);k.stones.push([-2,1.6,3.6,9.4],[-6,-1.6,8,1.4],[3.6,6.8,10,9.4]);k.slab('road',-60,10,60,17,.05);k.dunes(-60,60,4);
  for(const dx of [-17,0,17])k.at(dx,0,0,()=>{
    k.at(1.6,-5.6,0,()=>{k.transformer({c:'teal',c2:'green',L:8.4,H:4,banks:7,bush:0,cab:'teal',cons:false});k.kerb(-5.2,-3.7,5.6,3.7);k.deluge(-5,-3.5,5.4,3.5,[1.7,4,5.4]);});
    k.at(-2.6,.2,0,()=>{ // steel cable frame with red busbars
      for(const x of [-1.5,1.5])for(const z of [-1.3,1.3]){k.box('steel',.26,5.1,.1,x,.3,z);k.box('steel',.1,5.1,.26,x,.3,z);k.box('concrete',.7,.3,.7,x,0,z);k.box('steel',.46,.05,.46,x,.3,z);}
      for(const y of [1.3,2.9,4.2,5.3]){for(const z of [-1.3,1.3])k.box('steel',3.2,.13,.09,0,y,z);for(const x of [-1.5,1.5])k.box('steel',.09,.13,2.7,x,y,0);}
      k.slab('pit',-1.3,-1.1,1.3,1.1,.06);
      for(let i=0;i<4;i++){const x=-1.15+i*.77;for(const z of [-.9,.3]){k.insulator([x,5.45,z],[x,6,z],.17,'black');k.cable('black',.055,[[x,5.4,z],[x,3,z],[x+.05,1.4,z],[x+.25,.05,z+.2]],12);k.cable('black',.05,[[x+.17,5.2,z],[x+.17,3,z],[x+.2,1.4,z],[x+.4,.05,z+.2]],12);
          k.rod(['red','yellow','blue','black'][i],.05,[x,4.7,z],[x,5.2,z],8);}
        k.bar('red',.1,[x,6.25,1.1],[x,6.25,-1.6]);k.bar('red',.1,[x,6.25,-1.6],[x+2.6+i*.5,5.4,-4.6]);k.insulator([x+2.6+i*.5,4.75,-4.9],[x+2.6+i*.5,5.3,-4.8],.13,'black');}});
    k.at(-7.4,1.6,4*D,()=>{k.box('galv',1.7,.95,1.3,0,.35,0);k.box('galv',1.9,1.75,1.4,0,1.3,0);k.box('galv',2,.1,1.5,0,3.05,0);k.box('white',.6,.3,.02,.1,2.45,.71);k.box('yellow',.2,.18,.02,.1,2.1,.71);k.box('concrete',2.3,.35,1.8,0,0,0);k.cyl('black',.05,.9,.3,.4,.6);});
    for(let i=0;i<3;i++){k.cyl(i<2?'blue':'black',.29,.88,-6.4+i*.72,0,-1.6-i*.2,18);k.cyl('white',.293,.3,-6.4+i*.72,.28,-1.6-i*.2,18);}
    k.firewall(-6.9,-6.2,9.4,7,90*D);
  });
  k.firewall(8.6,-5.2,11.4,7.6,90*D);k.box('white',.3,.42,.02,-2.2,1.05,3,.4,0,.1);
  k.slab('pit',-10,3,-3.6,6.6,.05);k.deck(-7,4.6,6.6,3.4,-.04);k.barrier(-11,3,-2.2,2.9);k.barrier(-2.2,2.9,-3,7);k.barrier(-11,7,-3,7);
  k.slab('pit',4.4,2.8,9.5,6,.05);k.deck(7,4.4,5,3,.1);k.barrier(3.9,2.3,10,2.3);k.barrier(3.9,2.3,3.7,6.6);k.barrier(3.7,6.6,10,6.6);
  k.building(4,-17.5,70,12,7.4,{name:'Switchgear building',flood:7,blank:1});
  k.rod('gis',.42,[14,4.4,-11.4],[14,4.4,-8],18);k.fence([[-30,9.7],[-12.5,9.7],[-12.5,-9]],2.3,'Yard fence',-1);k.fence([[34,9.7],[11.5,9.7]],2.3,'Yard fence',-1);
  for(const dx of [-17,0,17])k.zone('live',dx-4.4,-10,dx+7.4,1.8,'Transformer and cable frame');
  k.zone('route',-60,11.4,60,15.6,'Site road');k.zone('pit',-11,2.8,-2.2,7,'Open trench under timber');k.zone('pit',3.8,2.3,10,6.6,'Open trench under timber');
}

// plain-language guide to the equipment, shown as pins on the model
export const PARTS={...DPARTS,
 fnc:['Site fence','Green panel fence on a concrete kerb. The first thing visitors pass, and the best place for boards.'],
 cab:['Site office','White cabin inside the fence.'],
 wtk:['Water tank','Clean water for the site.'],
 gnd:['Event ground','Flat red earth. Lay the grass carpet here, then the canopy.'],
 snd:['Sand heap','Building sand for the works. Keep guests away from it.'],
 tr:['Power transformer','Steps voltage up or down. The most valuable machine in the picture and always the hero of the shot.'],
 rad:['Cooling radiators','Oil runs through these plates and the fans underneath push air to cool it. Keep the air path open: no banners here.'],
 cons:['Oil conservator','The raised cylinder that gives the transformer oil room to expand.'],
 bush:['High-voltage bushings','The ribbed columns bring live conductors into the transformer. Nothing tall goes near them.'],
 post:['Insulator posts','Steel lattice posts that hold up the live conductors.'],
 gib:['Gas-insulated bus duct','Sealed pipes that carry high voltage out of the GIS building.'],
 fw:['Fire wall','Concrete wall that stops a fire reaching the next bay. A large, flat, very visible surface for branding.'],
 spray:['Fire-spray frame','Pipes that spray water over the transformer in a fire. Never cover the nozzles or hang anything on them.'],
 bus:['Red busbars','Medium-voltage conductors, live once the station is energised.'],
 frame:['Cable support frame','Holds the heavy cables that rise from the trench to the busbars.'],
 box:['Cable box','Where the underground cables connect to the transformer.'],
 trench:['Cable trench','Open pit under the covers or timber. No stands and no guests on top of it.'],
 fence:['Safety fence','Limit of the live area. Its outer face suits mesh banners that let wind through.'],
 road:['Site road','Access for trucks and visitors. Keep it clear, or span it with an arch.'],
 tank:['Fire-water tanks','Red tanks that feed the fire-fighting system.'],
 bld:['Building façade','Suits a large façade banner that can be read from the road.'],
 pipe:['Fire-water pipes','Feed the spray frames. A trip hazard for guests.'],
 cab:['Control cabinet','Runs the cooling and protection. The door must stay free to open.'],
};
const FD=[-.3109,-.9504],FR=Math.PI-Math.atan2(.9504,.3109);// the fence runs away from the camera, slightly to the left
export const AREAS=[...drccAreas(),
{id:'cabinda',geo:{n:'Cabinda, Angola',lat:-5.55,lon:12.2,tz:'Africa/Luanda'},plan:{big:'fboard',bs:1,bays:[[2.84,1.35,-11.4],[4.4,1.35,-6.6]],row:[[-1.6,-15],[-1.6,-19],[-1.6,-23],[-9.4,-15],[-9.4,-19],[-9.4,-23]],ry:0,focus:[.8,-21,-20*D],carpet:[-5.5,-17,0],people:[-3.2,-12,10*D]},arch:[-5.5,-12,0],sky:'clouds',ground:{at:[-6,-12],dir:'-z',w:[10,60,34],l:[10,70,48]},openNote:'Red earth. Level it before the grass carpet goes down.',event:{view:[[-6,13,4],[-6,0,-30]],tent:[-5.5,-38,0,12,20],route:[-5.5,-9,-5.5,-16,-5.5,-27.4]},
 labels:[['fnc',2.6,2.4,-12],['cab',8.2,3.2,-10],['wtk',5.9,2.4,-9.6],['gnd',-6,.4,-30],['snd',-22,2.2,-27]],photo:'cabinda.jpg',aspect:4/3,name:'Cabinda, Angola',text:'Solar project site: the green fence, bare earth, then the grass carpet and event canopy',
 cam:{pos:[0,1.6,0],look:[0,1.606,-10],fov:58.06},view:{pos:[-9.5,6.4,4],look:[.2,.2,-13]},
 sets:[
 {id:'cab-asis',n:'Cabinda event, as it was built',d:'Grass carpet, draped canopy, fabric wall, plants and the fence boards from the photos',t:'',sub:'',view:[[-13,4.2,-8],[-4.5,1.4,-32]],items:[
  ['turf',{x:-1,z:-31,W:9,L:36}],['turf',{x:-8.6,z:-37,W:6.2,L:24}],['turf',{x:-15,z:-31,W:6,L:14}],['turf',{x:-9,z:-17.5,W:7,L:9}],['canopy',{x:-7.5,z:-38,W:12,L:17,col:'white',opt:{name:'',screen:''}}],
  ['drape',{x:2.2,z:-39.5,col:'white'}],['drape',{x:2.2,z:-45.6,ry:0,col:'white'}],['drape',{x:5.2,z:-36.4,ry:-90*D,col:'white'}],['plant',{x:-1.9,z:-27.6}],['plant',{x:-14.6,z:-28}],['plinth',{x:.6,z:-29.5,ry:.2}],['plinth',{x:1.9,z:-30.6,ry:-.15}],['plinth',{x:1,z:-32,ry:.4}],['plinth',{x:2.9,z:-28.6,ry:.1}],
  ['fboard',{at:[2.84,1.35,-11.4],col:'white'}],['board',{x:-19,z:-24,ry:40*D,col:'white',t:'Central solar fotovoltaica',sub:'Elsewedy Electric T&D'}]]},
 {id:'cab-new',n:'Cabinda event, branded remotely',d:'The same ground with a branded route, canopy, foundation stone and solar display',t:'Energia para Cabinda',sub:'Elsewedy Electric T&D',view:[[-13.5,5.6,-3],[-4.6,1.3,-28]],items:[
  ['turf',{x:-5.5,z:-29,W:22,L:40}],['canopy',{x:-5.5,z:-38,W:14,L:18,col:'red'}],['route',{pts:[-5.5,-10,-5.5,-18,-5.5,-28.4],W:2,opt:{rope:'on',flags:'both'}}],['arch',{x:-5.5,z:-12.6}],
  ['fboard',{at:[1.55,1.35,-15.3],col:'white'}],['fboard',{at:[2.84,1.35,-11.4],col:'red'}],['fboard',{at:[4.1,1.35,-7.5],col:'white'}],['stone',{x:1.6,z:-24.5,ry:-30*D,col:'ink',t:'Primeira pedra'}],['pv',{x:2.4,z:-20.4,ry:-40*D}],
  ['backdrop',{x:-12.8,z:-24,ry:35*D,col:'white'}],['drape',{x:5,z:-31,ry:-60*D,col:'white'}],['totem',{x:-10.4,z:-15.6,ry:15*D,col:'ink'}],['plant',{x:-9.3,z:-28.2}],['plant',{x:-1.7,z:-28.2}],['plant',{x:-.9,z:-26.4}],['counter',{x:.6,z:-15.8,ry:-20*D,col:'white'}],['pole',{x:-15.5,z:-30}],['pole',{x:-15.5,z:-34}]]}],
 build(k){k.slab('earth',-150,-170,130,70,.05);k.slab('savan',-150,-170,130,-56,.075);k.slab('savan',-150,-56,-34,70,.075);k.slab('savan',30,-56,130,70,.075);k.slab('savan',-34,9,30,70,.075);k.nature='cabinda';
  for(const[x,z]of[[-34,-70],[25,-74],[-62,-52],[-46,-33],[-19.5,-67],[9,-71]])k.solids.push({x,z,hw:.25,hd:.25,ry:0});
  // the compound behind the green fence
  const at=t=>[1+FD[0]*-t,-17+FD[1]*-t],A=at(24),B=[1,-17],C=[19.1,-22.9];k.vfence([A,B],2.1,'Site fence',1);k.vfence([B,C],2.1,'Site fence, back',1);
  k.poly('field',[[A[0]+.3,A[1]],[1.4,-17],[18.6,-22.6],[26,0]],.075);k.tufts(520,1.5,-20,22,5,.16,21,(x,z)=>{const e=(x-1)*.9504-(z+17)*.3109;return e<.5||e>15;});
  k.at(9.3,-9.6,FR,()=>{k.box('concrete',12.4,.12,3.4,0,.02,0);k.box('cabin',12,2.55,2.9,0,.14,0);for(let i=0;i<48;i++){k.box('cabin',.09,2.4,.04,-11.8/2+i*.251,.2,1.46);k.box('cabin',.09,2.4,.04,-11.8/2+i*.251,.2,-1.46);}k.box('galv',12.2,.1,3.1,0,2.69,0);k.box('galv',.9,.6,.35,2.2,.9,-1.62);k.box('glass',1.1,.9,.05,-2,1.2,-1.47);k.box('cabin',.95,2.05,.06,.3,.16,-1.48);});k.solids.push({x:9.3,z:-9.6,hw:6.1,hd:1.6,ry:FR});
  // water tank
  k.cyl('concrete',1.15,.14,5.95,.02,-9.7,30);k.cyl('tankg',.84,1.72,5.95,.16,-9.7,36);for(let i=0;i<7;i++)k.ring('tankg',.845,.025,5.95,.4+i*.22,-9.7);k.cyl('tankg',.84,.22,5.95,1.88,-9.7,36,.45);k.cyl('black',.24,.08,5.95,2.1,-9.7,20);k.solids.push({x:5.95,z:-9.7,hw:.9,hd:.9,ry:0});
  // solar street lamps
  for(const[x,z]of[[2.3,-32],[-24,-10]]){k.cyl('white',.06,5.7,x,.02,z,12,.045);k.rod('white',.035,[x,5.6,z],[x+1.5,6.15,z],8);k.box('black',.75,.06,.3,x+1.5,6.1,z,0,0,.35);k.box('pv',.9,.04,.6,x+.35,6.15,z,0,0,-.35);k.lamps.push(k.v3(x+1.4,6,z));}
  // dark panels leaning on the kerb, heaps, container and a pick-up road
  k.at(3.05,-9.35,FR,()=>{k.box('pv',1.9,1.25,.05,0,.05,.55,0,-.38);k.box('black',1.94,1.29,.03,0,.03,.52,0,-.38);});
  k.heap('ochre',-22,-27,3.6,1.7,5);k.heap('ochre',-26.5,-25,2.4,1,9);k.heap('soil',-20,-9,2.6,.55,3);k.heap('soil',-24,-13,3,.5,8);k.heap('soil',-29,-46,4.4,1,12);k.heap('soil',-33.5,-53.5,4.2,1.15,17);k.heap('soil',-24.5,-50,2.6,.5,23);
  k.at(-31,-20,55*D,()=>{k.box('cont',6.06,2.6,2.44,0,.12,0);for(let i=0;i<24;i++)for(const s of[-1,1])k.box('cont',.13,2.35,.05,-2.9+i*.252,.24,s*1.24);for(const x of[-2.95,2.95])for(const z of[-1.15,1.15])k.box('cont',.18,2.6,.18,x,.12,z);});k.solids.push({x:-31,z:-20,hw:3.1,hd:1.3,ry:55*D});
  k.zone('route',-60,-6.5,1.6,-1.5,'Site road');k.worker(-9,-24,1);k.worker(-2,-20,-1);},
 spots:[[-2,-15,0],[-9,-15,0],[-2,-19,0],[-9,-19,0],[-2,-23,0],[-9,-23,0],[-12,-17,20*D],[0,-26,-15*D],[-13,-22,20*D],[-5.5,-22,0]],walls:[[2.84,1.35,-11.4],[4.1,1.35,-7.5],[1.55,1.35,-15.3],[5.4,1.35,-3.6]]},

{id:'aerial',plan:{big:'facade',bs:1.1,bays:[[-7.6,3.5,-16.6]],row:[[-1,-17.5],[3.5,-17.5],[-1,-23.5],[3.5,-23.5],[-1,-29.5],[3.5,-29.5]],ry:0,focus:[7.8,-14.5,0],carpet:[1.3,-19,0],people:[10.8,-14.2,-20*D]},arch:[1.3,-15.4,0],ground:{at:[1.3,-47.5],dir:'-z',w:[10,90,50],l:[10,35,33]},openNote:'Sand ground. It needs levelling and a floor.',event:{view:[[1.3,25,-3],[1.3,-2,-46]],tent:[1.3,-60.2,0,15,20],route:[1.3,-12.6,1.3,-24,1.3,-38,1.3,-49.4]},labels:[['tr',2.4,3,3.4],['cons',-2,7.3,1],['bush',4.6,8.4,1],['fw',-7,8.6,1.2],['road',-4,.3,-11.5],['bld',18,6.6,-15.6],['trench',-15,.4,-2]],photo:'aerial.jpg',aspect:2576/1449,name:'Site overview',text:'Transformer yard, control building and the central road from above',
 cam:{pos:[1.9,10.9,12.6],look:[1.5,5.7,-2],fov:62},view:{pos:[-10,21,14],look:[.8,0,-9.5]},
 build(k){k.slab('sand',-300,-96,300,70,-.04);k.dunes(-90,170,8,620);k.stones.push([-6.6,-7.4,11.4,-4.2],[-6.5,4.6,11,9.6],[-26,8.4,-7.5,11],[12,-7,20,8]);
  k.slab('pebble',-26,-7.5,32,13,.03);k.slab('grating',-22,.5,-8,8,.07);k.slab('road',-70,-14.5,60,-8.2,.05);k.slab('road',-1.5,-46,4,-14,.05);
  const t=[];k.at(2.4,1,0,()=>{t.push(...k.transformer({c:'khaki',c2:'khakiD',L:10,H:4,banks:10,bush:3,bushGap:2.7,bushX:.9,consX:-4.4,consL:4,bushLean:-.12}));k.kerb(-6.6,-3.9,6.9,4);k.deluge(-6.4,-3.7,6.7,3.8,[2.4,4.9]);});
  [[-1.3,'blue'],[2.4,'red'],[6.2,'yellow']].forEach(([x,c],i)=>{const a=k.post(x,6.2,3.1,2.4,'steel','',.17),b=k.post(x,9.4,1.8,2.2,c,'',.2),p=t[i];k.sag([p[0]+2.4,p[1],p[2]+1],a,.4,'coupling',3);k.sag(a,b,.3,'coupling',3);});
  [-1.5,1.2,3.9,6.6].forEach((x,i)=>{const a=k.post(x,-4.6,2.7,1.4,'steel'),b=k.post(x-.5,-6.6,3.8,1.4,'',1);k.sag(b,a,.2);k.post(x+.8,-6.9,3.6,1.3);});
  k.firewall(-7,1.2,9,8.4,90*D);k.firewall(11.6,1.2,9,8.4,90*D);k.firewall(-25,1.2,9,8.4,90*D);
  k.fence([[-26,-7.7],[-8.4,-7.7]],2.3,'Yard fence',-1);k.fence([[-3.8,-7.7],[11,-7.7]],2.3,'Yard fence',-1);k.fence([[13,-7.7],[32,-7.7]],2.3,'Yard fence',-1);
  for(let i=0;i<7;i++){k.firewall(-7.6,-17-i*4.2,8.4,6.4,0,.4);k.box('galv',1.6,1.9,1.4,-2.8,0,-19-i*4.2);}
  k.fence([[-1.9,-15],[-1.9,-44]],2.2,'Central road fence',-1);
  k.building(18.5,-30,28,29,6.4,{name:'Control building',roof:22,flood:3});k.building(-28,-27,20,22,8.4,{name:'Workshop building',door:[2],roof:6});
  for(let i=0;i<5;i++){k.box('steel',9,.12,.18,-17,.12,-5.5+i*1.5);}for(const x of [-21.4,-12.6])k.box('concrete',.3,.25,7.4,x,0,-2.5);
  for(let i=0;i<14;i++)k.box('white',11.6,2.8,.25,-80+i*12,.4+Math.abs(i-6)*.25,-84);for(const x of [-60,-20,42])k.box('white',2,6,2,x,2,-84);k.sign('safety',1.6,.4,6,1.55,-7.76,180*D);
  k.worker(-.4,-20,.4);k.worker(1.4,-30,0);k.worker(2.1,-30.2,1);k.worker(-14,-11,2);k.worker(9.4,-13,-1);k.worker(-.6,1.2,.6,4.75);
  k.zone('live',-4.4,-7.4,9.6,11,'Transformer and live connections');k.zone('live',-22,-7,-8,8,'Cable trenches and pits');k.zone('route',-70,-12.8,60,-9.8,'Site road');k.zone('route',.2,-46,2.8,-14,'Central road');},
 spots:[[-1,-14.9,0],[3.6,-14.9,0],[-5.2,-8.5,10*D],[7,-14.6,0],[11,-14.6,0],[-9,-14.8,0],[-13,-14.8,0],[1.3,-16,0],[15,-14.6,0],[-1,-24,0]],walls:[[18.5,4,-15.4],[-7.4,4.5,3],[3.5,1.3,-7.8],[12,4,5.7],[-28,5,-15.8]]},

{id:'road',plan:{big:'banner',bs:1,bays:[[-2,1.5,-12.7],[2.5,1.5,-15.2]],row:[[-2.3,-6.4],[-3.3,-9.8]],ry:40*D,focus:[3,-7.4,-8*D],carpet:null,people:[-.4,-5.4,10*D]},arch:[9.7,-17.8,20*D],ground:{at:[10.6,-18.2],dir:'+x',w:[6,16,15],l:[10,45,24]},event:{view:[[-4,14,5],[11,-1,-16]],tent:[20,-18,-90*D,10,15],route:[1.2,-3,3.4,-9.5,6.6,-15.4,11.8,-18]},labels:[['fence',.3,2.4,-14],['post',-5.4,6.6,-18.5],['road',6.6,.3,-20],['tank',19,3,-41],['bld',5.2,5,-5],['fw',-6,8.4,-33.4]],photo:'road.jpg',aspect:16/9,name:'Main road and switchyard',text:'The route every visitor drives, along the fenced switchyard',
 cam:{pos:[0,1.65,0],look:[0,2.35,-10],fov:46.7},view:{pos:[-.4,6.6,5.5],look:[.4,1.4,-12]},
 build(k){k.slab('sand',-120,-120,120,60,-.04);k.dunes(-90,60,3);k.slab('road',-30,-60,46,30,.04);k.poly('pebble',[[-22,-1],[-3.4,-6],[-4.7,-11.2],[5.2,-16.7],[4.4,-33],[-24,-33]],.07);k.stones.push([-12,-9,-5.6,-5.8],[-12,-13,-5,-9],[-10,-24,1,-15]);k.box('sand',3.4,.05,.6,-2.6,.02,-7.6,75*D);
  const F=[[-22,-1],[-3.4,-6],[-4.7,-11.2],[5.2,-16.7],[4.4,-33]];k.fence(F,2.5,'Switchyard fence',1);
  k.at((-4.7+5.2)/2+.1,(-11.2-16.7)/2+.25,0,()=>{});
  for(let i=0;i<9;i++){const t=i/9;k.box(i%2?'yellow':'black',.62,.24,.26,2.4+t*3+.3,0,-15.1-t*1.65+.15,29*D);}
  const row=(z,xs,h,ih,hd)=>{let p;xs.forEach(x=>{const a=k.post(x,z,h,ih,hd?'':'',hd);if(p)k.sag(p,a,.25);p=a;k.post(x+.75,z-.2,h-.05,ih,'','',.14);});};
  row(-13.4,[-9.5,-6.9,-4.6],4.6,1.6);row(-18.5,[-9,-5.4,-1.6,1.4],4.7,1.5,1);row(-23.5,[-9,-5,-1.5,2.2],4.4,1.5);row(-28.5,[-8,-4,0,3],4.4,1.4,1);row(-10.5,[-13,-10.6,-8],3.2,1.6,1);
  k.at(-14,-17,90*D,()=>k.transformer({c:'khaki',c2:'khakiD',L:8,H:4,bush:2.6}));k.firewall(-3,-33.5,10,8.5,0);k.firewall(-14,-33.5,8,8.5,0);k.firewall(-19.5,-17,12,8,90*D);
  k.building(-16,-43,30,12,8,{name:'Control building',flood:3});
  k.at(15.6,-8,-Math.atan2(.8,.6)-Math.PI*0-90*D*0,()=>{});k.building(9.7,4.7,26,11,9.5,{name:'GIS building',ry:-100*D,flood:4});k.part='bld';for(const[x,z]of[[5.3,-7.4],[5,-5.4],[4.6,-3.4]])k.cyl('wood',.05,5.4,x,0,z,8);for(const y of [1.2,2.5,3.9])k.rod('rust',.03,[5.4,y,-7.8],[4.5,y,-2.8],8);k.box('wood',.9,.06,5,5.3,2.6,-5.4,9*D);k.part='';
  k.fence([[9,-28],[15,-31],[18,-38]],2.2,'Fire-water yard fence',-1);k.tank(19,-41,8,1.5,-25*D);k.tank(23,-45,8,1.5,-25*D);
  k.at(33,-52,-30*D,()=>{for(let i=0;i<5;i++)k.box('white',7,3,.3,-28+i*7.4,0,0);k.box('dark',1.6,4,.8,9.4,0,0);k.box('dark',1.6,4,.8,18.2,0,0);k.box('black',3.4,3,.12,11.9,.1,0);k.box('black',3.4,3,.12,15.7,.1,0);k.box('white',10,.6,.7,13.8,3.4,0);k.panel('Main gate',13.8,.4,9,1,4,0);for(let i=0;i<5;i++)k.box('white',7,3,.3,23+i*7.4,0,0);});
  k.at(-.7,-13.2,.3,()=>{k.cyl('red',.17,1.15,0,.14,0,18);k.cyl('red',.17,.12,0,1.29,0,18,.06);k.cyl('black',.05,.12,0,1.4,0);k.box('black',.42,.12,.2,0,.05,0);k.cable('black',.02,[[0,1.4,0],[.25,1.2,.1],[.24,.6,.12]],8);});
  k.cyl('coupling',.17,.6,16,.06,-27,12,.03);k.box('coupling',.42,.05,.42,16,.05,-27);
  k.sign('safety',1.3,.42,-3.68,1.75,-7.6,1.816);k.worker(12,-30,.5);k.worker(12.8,-30.4,-.6);
  k.zone('live',-22,-33,-4.6,-7.6,'Live switchyard');k.zone('live',-4.6,-33,4.4,-17.6,'Live switchyard');k.zone('route',5.8,-26,9.4,-14,'Main road');},
 spots:[[-1.6,-11.6,20*D],[1.6,-13.4,25*D],[4.6,-14.9,25*D],[-2.5,-8,75*D],[7.6,-17,15*D],[8.8,-20,15*D],[-2.4,-5,40*D],[3,-7.5,-10*D],[11,-23,10*D],[5,-10,0]],walls:[[0,1.5,-13.9],[-4,1.5,-8.5],[-3,5,-33],[5.4,5,-4],[-10,1.5,-4]]},

{id:'tr-front',plan:{big:'facade',bs:1.15,bays:[[-12,4.3,-1]],row:[[-12.7,2.2],[-12.7,-.6],[-12.7,-3.4]],ry:-60*D,tight:1,focus:[-12.5,8,-50*D],carpet:null,people:[-15.4,5.4,-40*D]},labels:[['tr',-4.4,3.2,0],['rad',-1.4,3.6,2.6],['bush',-3.8,8,.5],['post',-5,5,6.6],['gib',-3.2,3.8,12],['spray',-6.1,6.9,4],['pipe',-8.2,.6,5.4]],photo:'tr-front.jpg',aspect:4/3,name:'Main transformer bay',text:'The large power transformer with its fire-spray frame and bus ducts',
 cam:{pos:[-10.4,1.75,8.3],look:[-3.7,2.3,1.6],fov:82},view:{pos:[-15.8,5.8,14],look:[-3.4,2.6,.8]},build:trBay,
 spots:[[-9.4,6.6,-40*D],[-7.6,7.9,-40*D],[-9.6,1.2,-50*D],[-13,9.4,-50*D],[-9,-8.2,0],[-7.7,10.4,-45*D],[-12.6,6,-50*D],[-10,8.6,-45*D],[-7.4,12.7,-35*D],[-9.4,-1.6,-60*D]],walls:[[-12,4,-1],[-11.6,4,4.5],[-24,1.4,13.2],[11.3,4,-1],[0,6,19.2]]},

{id:'tr-corner',plan:{big:'facade',bs:1.15,bays:[[-11.2,4.3,-1]],row:[[-10.5,1.8],[-10.5,-1],[-10.5,-3.8]],ry:50*D,tight:1,focus:[-10.3,4.1,30*D],carpet:null,people:[-9.6,7.7,20*D],show:[[-5.9,4.2,12.6],[-9.8,2.4,-1]]},labels:[['tr',-4.4,3.2,0],['cab',-4.7,2.6,.5],['rad',-2.4,3.6,2.6],['fw',-11.5,5,2],['spray',-6.1,4.6,4],['pipe',-8.4,.6,5.4],['gib',-3.2,3.8,12]],photo:'tr-corner.jpg',aspect:4/3,name:'Transformer fire-wall side',text:'The same transformer seen from the fire-wall corner',
 cam:{pos:[-10.7,1.75,7],look:[-6.3,3,.6],fov:82},view:{pos:[-9.4,4.2,13],look:[-7.6,2.5,0]},build:trBay,
 spots:[[-9.2,3.2,-20*D],[-7.7,6.3,-30*D],[-9.4,-.6,-20*D],[-9.4,-3.4,-10*D],[-13,8.6,-40*D],[-8,8.6,-30*D],[-9.5,5.4,-30*D],[-7.6,10.8,-30*D],[-13,5.5,-45*D],[-9.2,-8.3,0]],walls:[[-11.3,4,1.5],[-11.6,4,4.5],[-11.3,4,-4],[10,1.4,13],[11.3,4,0]]},

{id:'gib',plan:{big:'facade',bs:.72,bays:[[5.4,6.25,1.5],[5.4,6.25,11.5]],row:[[3.1,8.2],[3.1,4.9],[3.1,1.6],[3.1,-1.7]],ry:-8*D,tight:1,focus:[4.5,-4.9,-8*D],carpet:null,people:[4.3,10.6,-20*D],show:[[-3.4,5.6,16.4],[2.7,2.7,1]]},labels:[['gib',2.4,4.3,-6.6],['tr',-8.2,3,-5],['pipe',-2.6,1.1,6],['trench',-.7,.5,2.3],['bld',5.6,6.5,-3],['tank',0,2.6,-49],['post',-4,4.6,-6.6]],photo:'gib.jpg',aspect:4/3,name:'GIS bus-duct corridor',text:'Gas-insulated ducts leaving the GIS building towards the transformers',
 cam:{pos:[-.4,1.7,8],look:[-5.1,1.95,-.8],fov:80},view:{pos:[1.6,5.6,12.4],look:[-3.6,1.8,-3]},
 build(k){k.slab('sand',-90,-110,90,60,0);k.slab('pebble',-22,-44,2.6,14,.03);k.slab('road',-60,14.4,60,21,.05);k.dunes(-70,60,4);k.slab('concrete',2.6,-44,5.4,14,.12);
  for(const z of [-6.6,-22.6,-38])k.at(-9.2,z,90*D,()=>{const t=k.transformer({c:'teal',c2:'green',L:8.6,H:3.5,banks:7,bush:1.2,bushGap:1.7,cab:'teal',bushLean:.5,consX:2.6});k.kerb(-5.4,-3.7,5.6,3.8);k.deluge(-5.2,-3.5,5.4,3.6,[1.7,4.6]);
     [-2.6,0,2.6].forEach((x,i)=>{const a=k.post(x,5.2,2.8,1.5,'','',.17),g=k.gibPhase(x+.4,9.6,14.9,{y:3.9,bl:1.6});k.sag(t[i],a,.25);k.sag(a,g,.3);});});
  for(const z of [6.6,-14.6,-30.6])k.firewall(-10.8,z,9,7,0);k.stones.push([-1.9,3.6,2.5,13],[-6.2,2,-3.5,13],[-1.9,-12,2.5,1]);
  const P=(x,r,y=.95)=>k.rod('pipe',r,[x,y,13.5],[x,y,-44],14);P(-3.1,.16,1);P(-2.7,.11,.85);P(-2.45,.11,.85);P(-2.2,.04,.8);P(-2.05,.04,.8);
  for(let z=12;z>-43;z-=3.6){k.box('concrete',1.6,.4,.7,-2.6,0,z);for(const x of [-3.35,-1.9])k.box('steel',.07,1,.07,x,.3,z);k.box('steel',1.5,.06,.07,-2.6,.66,z);k.rod('coupling',.15,[-2.45,.85,z+1.1],[-2.45,.85,z+1.22],14);}
  k.box('concrete',1.9,.3,2.2,-.7,0,2.3);k.slab('pit',-1.45,1.4,.05,3.2,.33,.02);k.barrier(-1.7,1,.3,1);k.barrier(.3,1,.3,3.7);k.barrier(-1.7,3.7,.3,3.7);k.box('white',.3,.4,.02,.3,1.1,3.75,.5);
  k.building(11.6,-16,60,12,9.5,{name:'GIS building',ry:-90*D,stone:1,blank:1,flood:7});
  k.building(-26,-18,50,8,6.5,{name:'Workshop building',ry:90*D});
  k.at(4.6,1,0,()=>{k.box('louvre',.7,.75,1.3,0,.12,0);k.box('green',.02,.6,1.1,-.36,.2,0);});k.at(4.6,-5,0,()=>k.box('louvre',.7,.75,1.3,0,.12,0));
  k.tank(0,-49,7,1.6,20*D);k.tank(5,-54,7,1.6,20*D);k.fence([[2.4,-13],[5.4,-13]],2.4,'Corridor fence');k.fence([[-22,14.2],[-6,14.2]],2.4,'Yard fence',1);
  k.at(-18.4,-1,0,()=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)k.post(-1.6+i*1.7,-3+j*2.4,2.9,1.5,'',j===1);});k.fence([[-21.6,4],[-15.2,4],[-15.2,-6]],2.3,'Side yard fence',-1);
  k.zone('live',-13.4,-44,1.6,-1,'Transformers and live connections');k.zone('live',-21.6,-6,-15.2,4,'Side switchyard');k.zone('pit',-1.8,.9,.4,3.8,'Open cable pit');k.zone('pipe',-3.5,-44,-1.8,13.6,'Fire-water pipes');k.zone('route',-60,15.8,60,19.8,'Site road');},
 spots:[[-5.4,3.6,25*D],[-7.6,4,25*D],[3.8,3.4,-20*D],[3.8,-2.4,-20*D],[-4.4,7.4,20*D],[-9.6,4.2,20*D],[3.9,7,-30*D],[-4.6,9.8,20*D],[1,9.4,0],[-1,6,10*D]],walls:[[5.4,5,-6],[-10.8,4,7],[5.4,5,3],[4,1.4,-13],[-6,3,6.6]]},

{id:'mv-frame',plan:{big:'facade',bs:1.1,bays:[[8.3,4.4,-3.4]],row:[[-9.4,8.5],[-6.8,8.5],[-4.2,8.5]],ry:0,focus:[.9,4.9,0],carpet:null,people:[3.1,8.2,-10*D]},labels:[['tr',2.6,3.2,-3.4],['bus',-1,6.3,-1.2],['frame',-1.1,4.4,1.5],['fw',8.4,5,-2],['trench',-6.4,.5,4.6],['bld',4,6.4,-11.4],['cab',-7.4,3.1,1.6]],photo:'mv-frame.jpg',aspect:4/3,name:'Cable frame yard',text:'Green transformer, red busbars and the cable frame, still under work',
 cam:{pos:[-1.7,1.7,8.6],look:[-1.5,2.35,0],fov:82},view:{pos:[-5.4,5.4,15.5],look:[-.6,2.2,-2]},build:mvYard,
 spots:[[1.4,3.4,0],[-.9,3.6,0],[3,4.6,-10*D],[-1.8,8.3,0],[1.2,7.6,0],[-10.4,1.2,15*D],[3.1,2.9,-5*D],[-5.5,8.6,5*D],[5,8.5,-10*D],[-11.6,8.6,20*D]],walls:[[8.3,4,-4],[-6.6,4,-4],[-6.9,4,-1.5],[8.6,4,.6],[4,5,-11.3]]},

{id:'mv-wide',plan:{big:'facade',bs:1.1,bays:[[8.3,4.4,-3.4]],row:[[-9.4,8.5],[-6.8,8.5],[-4.2,8.5]],ry:10*D,focus:[1,5.2,5*D],carpet:null,people:[2.6,7.4,0]},labels:[['tr',3,3.2,-3.4],['bus',-1,6.3,-1.2],['frame',-1.1,4.4,1.5],['fw',8.4,5,-2],['trench',6.8,.5,4.4],['bld',2,6.4,-11.4]],photo:'mv-wide.jpg',aspect:4/3,name:'Cable trench side',text:'The same yard from the trench, with room in front of the fire walls',
 cam:{pos:[-.6,1.7,6.9],look:[-.35,2.55,0],fov:82},view:{pos:[5.6,4.6,13.5],look:[-.4,2.4,-3]},build:mvYard,
 spots:[[1.6,3,0],[.2,4.4,0],[2.7,5,-10*D],[.6,7.6,0],[-1.6,7.9,5*D],[2.9,2.5,-5*D],[3,8.4,-10*D],[-5.5,8.6,5*D],[6,8.6,-10*D],[-1,5.6,0]],walls:[[8.6,4,.6],[-6.6,4,-4],[4,5,-11.3],[8.3,4,-4],[-6.9,4,-1.5]]},

{id:'cablebox',plan:{big:'facade',bs:1.15,bays:[[-7.4,4.8,-.8],[7.4,4.8,-.8]],row:[[-6.3,7],[6.3,7],[-4.5,7],[4.5,7]],ry:0,focus:[0,7,0],carpet:[0,11,0],people:[2.9,8.4,-15*D]},labels:[['box',-.5,5.5,1.8],['tr',2.6,2.6,1.6],['cons',3.5,7.2,1.6],['rad',-2.8,3.4,1.6],['fw',-7.3,5.4,1],['spray',1.6,4.3,3.2],['trench',-1,.5,4.6]],photo:'cablebox.jpg',aspect:2576/1449,name:'Cable-box transformer',text:'Transformer between two tall fire walls, the widest clean surfaces on site',
 cam:{pos:[-1.1,2,7.6],look:[-.35,3.05,0],fov:62},view:{pos:[-7,6.4,18.5],look:[.2,2.2,1]},
 build(k){k.slab('sand',-90,-90,90,90,-.04);k.dunes(-60,60,4);k.slab('road',-60,8.4,60,15,.05);k.slab('concrete',-34,-6,34,8.2,.04);
  for(const dx of [-15.4,0,15.4])k.at(dx,0,0,()=>{k.slab('grating',-6.5,-4.4,6.5,4,.08);
    k.at(.4,-.8,0,()=>{k.transformer({L:7.4,H:3.9,banks:7,gap:[1,2,3,6],bush:0,consX:3.1,consZ:.3,consL:3.6,consR:.95,cab:'beige'});
      k.box('beige',3.3,1.55,1.7,-.9,4.45,1.5);k.box('beige',3.5,.08,1.9,-.9,6,1.5);k.box('beigeD',2.8,.95,.05,-.9,4.9,2.36);for(let i=0;i<14;i++)for(const y of [4.93,5.78])k.rod('iron',.018,[-2.22+i*.203,y,2.38],[-2.22+i*.203,y,2.41],6);k.box('copper',.9,.05,.06,.35,5.1,1.5);k.box('black',.05,1,1.1,.77,4.75,1.5);for(const x of [-1.9,.1])k.box('iron',.05,.3,.08,x,5.2,2.42);
      for(let i=0;i<4;i++)k.box('alu',.24,.2,.03,-2.1+i*.72,4.52,2.37);
      for(let i=0;i<4;i++)for(const o of [-.12,.12]){const x=-2+i*.72+o;k.cable('black',.05,[[x,4.45,1.75],[x-.02,3,1.95],[x,1.6,1.9],[x+.2,.6,2.4],[x+.25,-.1,3]],14);}
      for(const y of [1.6,3])k.box('steel',3,.06,.08,-.9,y,1.82);
      k.box('cabinet',1.2,2.1,.8,4.7,1.3,1.2);k.box('beige',.5,1.8,.7,3.9,1.4,1.3);k.insulator([2,4.7,.3],[2,5.6,.3],.2);k.gibPhase(4.4,-2.6,-9,{y:3.4,bl:1});k.gibPhase(2.4,-2.6,-9,{y:3.4,bl:1});k.gibPhase(.4,-2.6,-9,{y:3.4,bl:1});});
    k.deluge(-5.4,-3.6,5.7,3.2,[1.5,4.3]);k.rod('pipe',.055,[5.7,4.3,3.2],[5.7,8,3.2],8);k.rod('pipe',.055,[4.2,8,3.2],[5.7,8,3.2],8);
    k.box('concrete',7,.55,.28,-1,0,4);k.slab('pit',-4.6,4.15,2.6,5.1,.1);k.box('concrete',7.4,.5,.24,-1,0,5.2);
    k.at(-6.2,4.7,0,()=>{k.box('galv',1.9,1.5,1.1,0,.2,0);k.box('galv',1.7,1.3,.7,-.1,1.7,0);k.box('galv',2,.08,1.2,0,3,0);k.box('pit',.7,1,.05,.3,1.85,.36);});
    k.firewall(-7.7,-.8,9.6,8.6,90*D,.5);});
  k.firewall(7.7,-.8,9.6,8.6,90*D,.5);k.firewall(23,-.8,9.6,8.6,90*D,.5);
  k.building(0,-14.6,62,11,8.8,{name:'GIS building',flood:6});k.deck(4.6,5.2,2.6,1.6,.2);
  k.fence([[-34,8.2],[-12,8.2]],2.3,'Bay fence',-1);k.fence([[12,8.2],[34,8.2]],2.3,'Bay fence',-1);
  for(const dx of [-15.4,0,15.4])k.zone('live',dx-5.6,-6,dx+5.9,3.4,'Transformer and cable box');k.zone('pit',-4.7,3.8,2.7,5.4,'Cable trench');k.zone('route',-60,9.8,60,13.6,'Site road');},
 spots:[[-6.8,7,15*D],[4.4,6.8,-10*D],[-4.2,7,8*D],[6.4,6.6,-15*D],[-1.6,7.2,0],[1.4,7.2,0],[-9.6,7,15*D],[9.4,7,-15*D],[0,9,0],[6.4,4.6,-20*D]],walls:[[-7.4,4.4,-.8],[7.4,4.4,-.8],[-7.7,4.4,4.2],[7.7,4.4,4.2],[0,7,-8.8]]},
];
// every project gets the realistic picture, with its own sky and sun where its photo shows a different one
const AZURE={top:'#3f82d8',mid:'#86b8f2',bot:'#d2e4f3',fog:'#d6dfe4'},SKY={aerial:{...AZURE,bot:'#e2e6ea',fog:'#e6ddce'},road:{top:'#23548f',mid:'#6d9bc9',bot:'#dde6ee',cl:1.5,fog:'#dcd9d0'},'tr-front':AZURE,'tr-corner':AZURE,gib:AZURE,'mv-frame':AZURE,'mv-wide':AZURE,cablebox:AZURE,cabinda:{top:'#4a88d8',mid:'#94bdee',bot:'#d8e6f1',gnd:'#b98f76',fog:'#cfdbe2',cl:.8}};
for(const a of AREAS)a.real??={day:SKY[a.id]};
// in the two cable-frame photos the sun stands ahead of the camera
for(const a of AREAS)if(a.id==='mv-frame'||a.id==='mv-wide')a.sunp=[4,27,-25];
