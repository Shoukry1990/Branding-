// The realistic picture. While the camera moves, one quick picture is drawn. When it rests, the light is
// worked out properly: many pictures, each lit from another point of the sun or of the sky, are averaged into one.
import { THREE } from './kit.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}';
const hal=(i,b)=>{let f=1,r=0;for(;i>0;i=Math.floor(i/b)){f/=b;r+=f*(i%b);}return r;};
export function makeStill(ren,paint){
  const T=m=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:!!m,minFilter:m?THREE.LinearMipmapLinearFilter:THREE.LinearFilter});
  const base=T(1),acc=T(1),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
  const U={a:{value:base.texture},b:{value:acc.texture},m:{value:0},z:{value:0},s:{value:1},w:{value:.35},g:{value:1},t:{value:new THREE.Vector3(1,1,1)}};
  // glow around bright parts, a soft film curve, a little warmth in the light and a little depth in the shade
  const fin=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D a,b;uniform float m,s,w,g,z;uniform vec3 t;
    vec3 at(vec2 p,float l){return mix(textureLod(a,p,max(0.,l-z)).rgb,textureLod(b,p,l).rgb,m);}
    float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){vec3 c=at(u,0.);vec2 e=1./vec2(textureSize(b,0));vec3 B=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,i==0||i==3?-1.:1.);B+=max(at(u+d*e*6.,3.5)-.75,0.)+max(at(u+d*e*22.,5.5)-.75,0.);}
      c+=B*.125*.16*w;float L=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(L),c,s)*t;vec2 v=u-.5;c*=1.-dot(v,v)*.3;gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb=mix(gl_FragColor.rgb,smoothstep(0.,1.,gl_FragColor.rgb),.22*g)+(h(gl_FragCoord.xy)-.5)/255.;}`});
  let n=0,W=4,H=4;
  const show=k=>{U.m.value=k;q.material=fin;const o=ren.autoClear;ren.setRenderTarget(null);ren.render(sc,cam);ren.autoClear=o;};
  return{get n(){return n;},reset(){n=0;},grade(o){U.s.value=o.sat??1;U.w.value=o.bloom??1;U.g.value=o.con??1;U.t.value.set(...(o.tint||[1,1,1]));},
    // lo: how sharp the picture is while the camera moves. The resting picture is always at full sharpness
    size(w,h,px,lo=px){W=Math.max(2,w*px|0);H=Math.max(2,h*px|0);base.setSize(Math.max(2,w*lo|0),Math.max(2,h*lo|0));U.z.value=Math.log2(px/lo);acc.setSize(W,H);n=0;},
    live(scene,c,night){n=0;paint(scene,c,night,base,1,0,1);show(0);},
    // one more light sample. light(i,N) moves the lamp first and returns what puts it back
    step(scene,c,night,N,light){const i=n,back=light(i,N),v=c.view&&{...c.view};c.setViewOffset(W,H,hal(i+1,2)-.5,hal(i+1,3)-.5,W,H);paint(scene,c,night,acc,1/(i+1),i);if(v&&v.enabled)c.setViewOffset(v.fullWidth,v.fullHeight,v.offsetX,v.offsetY,v.width,v.height);else c.clearViewOffset();back();n++;
      const k=Math.min(1,Math.max(0,(n-N*.1)/(N*.4)));if(k>0)show(k*k*(3-2*k));return n>=N;}};}
