import * as THREE from 'three';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7; export const reseed=n=>{seed=(Math.imul(n^0x9e3779b9,2654435761)>>>0)||1;for(let i=0;i<4;i++)rnd()}; export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
export const rr=(a,b)=>a+(b-a)*rnd(); export const pick=a=>a[Math.floor(rnd()*a.length)];
const C=new THREE.Color(), M=new THREE.Matrix4(), v=new THREE.Vector3(), nm=new THREE.Matrix3();
export class Batch{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];}
  add(g,m,color,uv){
    const q=g.index?g.toNonIndexed():g; const P=q.attributes.position,N=q.attributes.normal,U=q.attributes.uv;
    C.set(color); if(m) nm.getNormalMatrix(m);
    for(let i=0;i<P.count;i++){
      v.fromBufferAttribute(P,i); if(m)v.applyMatrix4(m); this.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(N,i); if(m)v.applyMatrix3(nm).normalize(); this.n.push(v.x,v.y,v.z);
      this.c.push(C.r,C.g,C.b); if(uv)this.u.push(U.getX(i),U.getY(i));
    } return this;
  }
  box(x,y,z,w,h,d,c,ry=0){M.makeRotationY(ry).setPosition(x,y,z);return this.add(new THREE.BoxGeometry(w,h,d),M,c);}
  at(g,x,y,z,c,rx=0,ry=0,rz=0,s=1){
    const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?V(s,s,s):V(...s)); return this.add(g,m,c);}
  limb(a,b,r1,r2,c,seg=7){
    const d=b.clone().sub(a),L=d.length(); const g=new THREE.CylinderGeometry(r2,r1,L,seg,1); 
    const m=new THREE.Matrix4().compose(a.clone().addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1));
    this.add(g,m,c); this.at(new THREE.SphereGeometry(r2,seg,5),b.x,b.y,b.z,c); return this;}
  quad(a,b,c2,d,n,color,uvs){
    C.set(color); const A=[a,b,c2,a,c2,d],Q=uvs&&[uvs[0],uvs[1],uvs[2],uvs[0],uvs[2],uvs[3]];
    A.forEach((p,i)=>{this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(C.r,C.g,C.b);if(Q)this.u.push(Q[i][0],Q[i][1]);}); return this;}
  geo(){const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3)); if(this.u.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2)); return g;}
  mesh(mat,cast=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=cast;m.receiveShadow=true;return m;}
}
export function canvasTex(w,h,fn,rep=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
export const FONT='"Noto Sans Myanmar","Myanmar MN","Myanmar Sangam MN","Pyidaungsu",sans-serif';
// soft sky-coloured rim so every form reads like a glazed clay toy
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.15+n2(p*9.1)*.08;}\n`;
const SURF={wall:`{vec3 an=abs(vWN);vec2 q=an.y>.6?vWP.xz:vec2(an.x>an.z?vWP.z:vWP.x,vWP.y);vec3 c0=diffuseColor.rgb;float lum=dot(c0,vec3(.3,.6,.1));float wl=smoothstep(.12,.3,lum);
 float f=fb(q*.55),st=n2(vec2(q.x*2.3,q.y*.16))*.6+n2(vec2(q.x*7.,q.y*.3))*.4;vec3 c=c0*mix(.80,1.10,f);c*=1.-.30*smoothstep(.52,.85,st)*wl;c*=.93+.14*n2(q*26.);
 if(an.y<.6){float br=smoothstep(.735,.755,fb(q*.21+vec2(floor(vWP.x/37.),3.))+.10*n2(q*3.))*wl*uBrick*(1.-step(38.,vWP.x)*step(vWP.x,165.)*step(-114.,vWP.z)*step(vWP.z,-18.));vec2 b=q*vec2(3.6,9.);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);float m=step(e.x,.455)*step(e.y,.39);vec3 bc=mix(vec3(.55,.50,.44),mix(vec3(.42,.12,.07),vec3(.62,.22,.12),h2(floor(b))),m);float ed=smoothstep(.0,.6,br)*(1.-smoothstep(.6,1.,br));c=mix(c,bc*(.75+.4*n2(q*14.)),br)*(1.-.35*ed);c*=mix(.62,1.,smoothstep(0.,1.5,vWP.y));}
 else c*=mix(.72,1.06,fb(q*.3));diffuseColor.rgb=c;}`,
ground:`{vec2 q=vWP.xz;vec3 c=diffuseColor.rgb;float gr=step(c.r*1.15,c.g);float n=fb(q*.35);if(gr>.5){float bl=n2(q*vec2(9.,9.))*.5+n2(q*31.)*.5;c*=mix(.62,1.18,bl)*mix(.8,1.12,n);c=mix(c,vec3(.55,.42,.22),.35*smoothstep(.66,.8,fb(q*.16)));}else{vec2 t=q/.62;t.x+=.5*mod(floor(t.y),2.);vec2 e=abs(fract(t)-.5);float g=smoothstep(.465,.485,max(e.x,e.y));float r=h2(floor(t));vec3 tl=mix(vec3(1.),r>.8?vec3(1.05,.72,.55):vec3(.9),.75);c*=tl*(.82+.28*r)*mix(.78,1.08,n);c*=1.-.45*g*smoothstep(90.,25.,vD);c*=.94+.12*n2(q*24.);}diffuseColor.rgb=c;}`,
road:`{vec2 q=vWP.xz;vec3 c=diffuseColor.rgb;float n=fb(q*.22),s=n2(q*38.)*.55+n2(q*90.)*.45;c*=mix(.72,1.12,n)*mix(1.,.72+.56*s,smoothstep(70.,15.,vD));vec2 w=q+vec2(n2(q*.8),n2(q*.8+9.))*2.6;float cr=min(abs(n2(w*.33)-.5),abs(n2(w*.71+4.)-.5)*1.3);c*=1.-.5*smoothstep(.013,.002,cr)*smoothstep(80.,20.,vD);float pt=step(.86,h2(floor(q/7.3)))*step(abs(fract(q.x/7.3)-.5),.3)*step(abs(fract(q.y/7.3)-.5),.2);c*=1.-.22*pt;diffuseColor.rgb=c;}`,
gold:`{vec2 d=vWP.xz-vec2(5.,6.6);float an=atan(d.x,d.y),rad=length(d);float near=step(rad,14.8);vec3 aN=abs(vWN);float fa=floor(an/.7853982+.5)*.7853982;float u=dot(d,vec2(cos(fa),-sin(fa)));vec2 t=vec2(u/.62,vWP.y/.46);t.x+=.5*mod(floor(t.y),2.);vec2 e=abs(fract(t)-.5);float fade=smoothstep(95.,20.,vD);float seam=max(smoothstep(.455,.49,e.x),smoothstep(.44,.485,e.y));float id=h2(floor(t)+floor(fa*3.));float on=near*step(aN.y,.8)*step(13.6,vWP.y);diffuseColor.rgb*=mix(1.,mix(.86,1.12,id),on*(.35+.65*fade));diffuseColor.rgb*=1.-.42*seam*on*fade;diffuseColor.rgb*=mix(.84,1.06,fb(vec2(an*5.,vWP.y*.5)));}`,
prop:`{vec2 q=vWP.xz*.7+vWP.y*vec2(.9,1.3);diffuseColor.rgb*=mix(.86,1.08,fb(q*1.6))*(.95+.1*n2(q*30.));}`};
export function addSurface(s,surf,brick=1){if(!surf)return;s.uniforms.uBrick={value:brick};s.vertexShader='varying vec3 vWP,vWN;varying float vD;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;
 #endif
 wq=modelMatrix*wq;vWP=wq.xyz;vWN=normalize(mat3(modelMatrix)*wn);vD=distance(cameraPosition,wq.xyz);`);
 s.fragmentShader='varying vec3 vWP,vWN;varying float vD;uniform float uBrick;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+SURF[surf]);}
export function clay(opts={},rim=.35,surf='',brick=1){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0,...opts});
  m.onBeforeCompile=s=>{addSurface(s,surf,brick);s.uniforms.uRim=clay.rim;s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 uRim;\nvoid main() {')
    .replace('#include <opaque_fragment>',`float rf=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=uRim*rf*${rim.toFixed(2)}*(.35+.65*diffuseColor.rgb);\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'clay'+rim+surf; return m;}
clay.rim={value:new THREE.Color(0xbfe6ff)};
