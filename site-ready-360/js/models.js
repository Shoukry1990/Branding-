// Detailed models of real machines and site items, with photographed materials. Authors and licences: models/CREDITS.txt
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
const node={},parts={};
export async function loadModels(mats,step){const L=new GLTFLoader();let n=0;
  await Promise.all(['forklift','dump','props'].map(async f=>{const g=await L.loadAsync(`./models/${f}.glb`);
    for(const o of[...g.scene.children]){const ms=[];o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;const t=m.material;for(const q of[t.map,t.normalMap,t.roughnessMap])if(q)q.anisotropy=8;if(t.transparent){t.transparent=t.name.includes('glass');t.depthWrite=true;}if(/Cardboard/.test(t.name))t.color.setScalar(1.5);ms.push(m);});node[f+'/'+o.name]=o;
      if(f==='props')parts[o.name]=ms.map(m=>{const k='M_'+m.material.name;mats[k]=m.material;const s=m.geometry,q=new THREE.BufferGeometry(),fl=(a,c)=>{const r=new Float32Array(a.count*c);for(let i=0;i<a.count;i++)for(let j=0;j<c;j++)r[i*c+j]=a.getComponent(i,j);return new THREE.BufferAttribute(r,c);};q.setAttribute('position',fl(s.attributes.position,3));q.setAttribute('normal',fl(s.attributes.normal,3));q.setAttribute('uv',fl(s.attributes.uv,2));q.setIndex(s.index);return{k,g:q};});}
    step?.(++n/3);}));}
// a moving part: geometry is shared, the object is new
export const part=(f,n)=>{const o=node[f+'/'+n].clone();o.position.set(0,0,0);return o;};
// a fixed item, merged with everything else of the same material
const M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3();
export function put(k,n,x,y,z,ry=0,s=1,rx=0,rz=0){M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),Array.isArray(s)?S.set(...s):S.set(s,s,s));for(const p of parts[n])k.add(p.k,p.g,M.clone());}
