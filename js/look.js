// Final image pass: contact shading in corners and joints, plus a light edge definition, so parts read clearly and sit on the ground.
import { THREE } from './kit.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}';
export function makeLook(ren){
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(4,4,THREE.FloatType)}),ao=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),geo=new THREE.PlaneGeometry(2,2),sc=new THREE.Scene(),q=new THREE.Mesh(geo);q.frustumCulled=false;sc.add(q);
  const U={d:{value:rt.depthTexture},c:{value:rt.texture},a:{value:ao.texture},ip:{value:new THREE.Matrix4()},sz:{value:new THREE.Vector2()},az:{value:new THREE.Vector2()},f:{value:1},n:{value:.1},r:{value:700},k:{value:1}};
  const P='precision highp float;varying vec2 u;uniform sampler2D d,c,a;uniform mat4 ip;uniform vec2 sz,az;uniform float f,n,r,k;vec3 vp(vec2 t){float z=texture2D(d,t).x;vec4 p=ip*vec4(vec3(t,z)*2.-1.,1.);return p.xyz/p.w;}float lz(float z){return n*r/(r-z*(r-n));}\n';
  const mA=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:P+`void main(){vec2 c0=(floor(u*sz)+.5)/sz;float z=texture2D(d,c0).x;if(z>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=vp(c0);vec2 e=1./sz;
    vec3 l=vp(c0-vec2(e.x,0.)),R=vp(c0+vec2(e.x,0.)),b=vp(c0-vec2(0.,e.y)),t=vp(c0+vec2(0.,e.y));vec3 dx=abs(l.z-p.z)<abs(R.z-p.z)?p-l:R-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p;vec3 N=normalize(cross(dx,dy));
    float rnd=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;for(int i=0;i<16;i++){float s=(float(i)+.5)/16.,g=rnd+float(i)*2.39996,w=i<8?.35:1.15;vec2 q=(floor((c0+vec2(cos(g),sin(g))*sqrt(s)*w*f/-p.z*vec2(sz.y/sz.x,1.))*sz)+.5)/sz;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;vec3 v=vp(q)-p;float L=dot(v,v),D=dot(v,N)-.012-.0016*-p.z;o+=max(0.,D)/(L+.05)*smoothstep(w*w*2.2,0.,L)*w;}
    gl_FragColor=vec4(vec3(clamp(1.-o*.235,0.,1.)),1.);}`});
  const mC=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:P+`void main(){vec4 col=texture2D(c,u);float z0=texture2D(d,u).x,z=lz(z0),s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=u+(vec2(x,y)+.5)/az;float g=max(0.,1.-abs(lz(texture2D(d,q).x)-z)/(z*.03+.05))+.001;s+=texture2D(a,q).x*g;w+=g;}float A=s/w;
    vec2 e=1.1/sz;float zl=lz(texture2D(d,u-vec2(e.x,0.)).x),zr=lz(texture2D(d,u+vec2(e.x,0.)).x),zb=lz(texture2D(d,u-vec2(0.,e.y)).x),zt=lz(texture2D(d,u+vec2(0.,e.y)).x);float E=smoothstep(.012,.06,max(zl+zr-2.*z,zb+zt-2.*z)/z)*smoothstep(70.,12.,z);
    A=mix(1.,A,k*smoothstep(140.,50.,z));col.rgb*=mix(vec3(.10,.11,.15),vec3(1.),A);col.rgb*=1.-E*.34*k;vec2 v=u-.5;col.rgb*=1.-dot(v,v)*.28*k;gl_FragColor=vec4(col.rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
  return{size(w,h,px){const W=Math.max(2,w*px|0),H=Math.max(2,h*px|0),s=px>1.3?.5:.75;rt.setSize(W,H);ao.setSize(W*s|0,H*s|0);U.sz.value.set(W,H);U.az.value.set(W*s|0,H*s|0);},
    render(scene,c,night){ren.setRenderTarget(rt);ren.clear();ren.render(scene,c);U.ip.value.copy(c.projectionMatrixInverse);U.f.value=c.projectionMatrix.elements[5]*.5;U.n.value=c.near;U.r.value=c.far;U.k.value=night?.75:1;
      const cl=ren.autoClear;q.material=mA;ren.setRenderTarget(ao);ren.render(sc,cam);q.material=mC;ren.setRenderTarget(null);ren.render(sc,cam);ren.autoClear=cl;}};}
