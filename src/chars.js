import * as THREE from 'three';
import {canvasTex,clay,FONT,Batch,V} from './kit.js';
import {bakeClips,START,FR,CLIPS,solve,write} from './anim.js';
const lin=new Float32Array(256).map((_,i)=>{const c=i/255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
export async function unzip(url,onp){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);const b=await r.arrayBuffer();onp?.();const h=new Uint8Array(b,0,2);if(h[0]!==0x1f||h[1]!==0x8b)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
export async function loadChars(urls,onp){const R={};await Promise.all(urls.map(async u=>{const buf=await unzip(u,onp),n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n;
  for(const c of h){const g={};for(const k in c.g){const d=c.g[k],G=new THREE.BufferGeometry(),p=new Int16Array(buf,o+d.p,d.n*4),P=new Float32Array(d.n*3),C=new Uint8Array(buf,o+d.c,d.n*4),c2=new Float32Array(d.n*3),mk=new Float32Array(d.n);
    for(let i=0;i<d.n;i++){for(let a=0;a<3;a++){P[i*3+a]=p[i*4+a]/12000;c2[i*3+a]=lin[C[i*4+a]]}mk[i]=C[i*4+3]}
    G.setAttribute('position',new THREE.BufferAttribute(P,3));const nn=new Int8Array(buf,o+d.q,d.n*4);G.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));G.setAttribute('color',new THREE.BufferAttribute(c2,3));G.setAttribute('mk',new THREE.BufferAttribute(mk,1));G.setAttribute('sI',new THREE.BufferAttribute(new Uint8Array(buf,o+d.s,d.n*4),4));G.setAttribute('sW',new THREE.BufferAttribute(new Uint8Array(buf,o+d.w,d.n*4),4,true));
    if(d.u!=null)G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(buf,o+d.u,d.n*2),2));G.setIndex(new THREE.BufferAttribute(new(d.n>65535?Uint32Array:Uint16Array)(buf,o+d.x,d.i),1));g[k]=G}R[c.name]=g}}));return R}
export function mergeAll(g){const ks=Object.keys(g).filter(k=>k!=='water');let n=0,m=0;ks.forEach(k=>{n+=g[k].attributes.position.count;m+=g[k].index.count});const A={position:[Float32Array,3],normal:[Int8Array,4,1],color:[Float32Array,3],mk:[Float32Array,1],sI:[Uint8Array,4],sW:[Uint8Array,4,1]},G=new THREE.BufferGeometry();
  for(const a in A){const[T,s,nr]=A[a],x=new T(n*s);let o=0;for(const k of ks){const q=g[k].attributes[a].array;x.set(q,o);o+=q.length}G.setAttribute(a,new THREE.BufferAttribute(x,s,!!nr))}
  const I=new Uint32Array(m);let a=0,b=0;for(const k of ks){const x=g[k].index.array;for(let i=0;i<x.length;i++)I[b+i]=x[i]+a;a+=g[k].attributes.position.count;b+=x.length}G.setIndex(new THREE.BufferAttribute(I,1));return G}
// ---- GPU skinning from a bone texture
const HEAD=`attribute vec4 sI;attribute vec4 sW;uniform highp sampler2D uBones;
#ifdef CROWD
attribute vec4 iR;
#else
const vec4 iR=vec4(0.);
#endif
mat4 bn(float i,float r){int x=int(i)*3,y=int(r+.5);vec4 a=texelFetch(uBones,ivec2(x,y),0),b=texelFetch(uBones,ivec2(x+1,y),0),c=texelFetch(uBones,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 skm(float r){mat4 m=bn(sI.x,r)*sW.x;if(sW.y>.0)m+=bn(sI.y,r)*sW.y;
#ifndef FAR
if(sW.z>0.)m+=bn(sI.z,r)*sW.z;if(sW.w>0.)m+=bn(sI.w,r)*sW.w;
#endif
return m;}
mat4 skAll(){
#if defined(CROWD)&&!defined(FAR)
return skm(iR.x)*(1.-iR.z)+skm(iR.y)*iR.z;
#else
return skm(iR.x);
#endif
}
`;
const NOR='#include <beginnormal_vertex>\nmat4 SK=skAll();objectNormal=mat3(SK)*objectNormal;\n',BEG='#include <begin_vertex>\ntransformed=(SK*vec4(transformed,1.)).xyz;\n';
export function skinned(m,tex,def={},pal=null){const prev=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'',wet={value:0};m.userData.wet=wet;m.defines={...m.defines,...def};
  m.onBeforeCompile=s=>{prev?.call(m,s);s.uniforms.uBones={value:tex};s.uniforms.uWet=wet;if(pal)s.uniforms.uPal={value:pal};
    s.vertexShader=HEAD+(pal?'attribute float mk;attribute float iW;uniform highp sampler2D uPal;varying float vWet;\n':'')+s.vertexShader.replace('#include <beginnormal_vertex>',NOR).replace('#include <begin_vertex>',BEG+(pal?'vWet=iW;':''))
      .replace('#include <color_vertex>','#include <color_vertex>\n'+(pal?`{int pr=int(iR.w+.5);vec3 q=color;if(mk>2.5)vColor.rgb=q*texelFetch(uPal,ivec2(0,pr),0).rgb/vec3(.651,.352,.162);else if(mk>1.5)vColor.rgb=q.r*texelFetch(uPal,ivec2(3,pr),0).rgb+q.g*texelFetch(uPal,ivec2(4,pr),0).rgb+q.b*texelFetch(uPal,ivec2(5,pr),0).rgb;else if(mk>.5)vColor.rgb=q.r*texelFetch(uPal,ivec2(1,pr),0).rgb+q.g*texelFetch(uPal,ivec2(2,pr),0).rgb;}`:''));
    s.fragmentShader=(pal?'varying float vWet;\n':'uniform float uWet;\n')+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
#ifdef CROWD
{float kp=smoothstep(.5,1.1,vViewPosition.z);if(kp<1.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>kp)discard;}
#endif`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nfloat wq=${pal?'vWet':'uWet'};diffuseColor.rgb*=1.-.30*wq;roughnessFactor=mix(roughnessFactor,.16,wq*.8);`)};
  m.customProgramCacheKey=()=>'sk'+key+(pal?'p':'')+JSON.stringify(def);return m}
export function depthMat(tex,def={}){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.defines={...m.defines,...def};m.onBeforeCompile=s=>{s.uniforms.uBones={value:tex};s.vertexShader=HEAD+s.vertexShader.replace('#include <begin_vertex>','mat4 SK=skAll();\n'+BEG)};m.customProgramCacheKey=()=>'skd'+JSON.stringify(def);return m}
// ---- crowd palette
const SKIN=['#d8a577','#c98d5e','#b9774c','#e2ad80','#a8683f'],SH=['#e0196b','#0b8f8a','#ff7a00','#ffc400','#ffffff','#2467d6','#7a2fc0','#d3202f','#38a13a','#ff6fae','#12b5d8','#fff1c9'],LG=[['#4c1268','#ffc02e','#ffffff'],['#1b2f78','#0c1a4a','#ffcf4a'],['#8a1226','#4f0616','#ffd257'],['#b3123f','#ffc941','#ffffff'],['#176b3a','#0b3f22','#ffd257'],['#0e6d74','#ffd257','#ffffff'],['#7a3410','#3d1705','#f0b429'],['#c2185b','#ffd1e3','#ffffff']];
export const PAL={rand:48,dance:48,monk:49,guard:50,cook:51,elder:52,red:53,blue:54,teamA:55};
function palette(){const N=64,a=new Float32Array(8*N*4),C=new THREE.Color();const set=(r,cs)=>cs.forEach((c,i)=>{C.set(c);a.set([C.r,C.g,C.b,1],(r*8+i)*4)});let s=9;const R=()=>(s=(s*16807)%2147483647)/2147483647,P=q=>q[Math.floor(R()*q.length)];
  for(let i=0;i<48;i++){const a=P(SH);let b=P(SH);if(b===a)b='#ffffff';set(i,[P(SKIN),a,b,...LG[i%8]])}
  set(48,['#e2ad80','#ff3f8e','#ffd257','#ffcf3f','#e0196b','#ffffff']);set(49,['#c98d5e','#8e2413','#8e2413','#8e2413','#7a1c0e','#5c1208']);set(50,['#b9774c','#8fb7e8','#8fb7e8','#17264d','#0d1838','#0d1838']);set(51,['#d8a577','#f7f3ea','#d8354a','#0b7d6f','#ffd257','#ffffff']);set(52,['#c98d5e','#fbf4e2','#e8dcc0','#6a2a1a','#3d1408','#e0b060']);set(53,['#c98d5e','#e01f2f','#ffffff','#5c0a14','#2e0408','#ffd257']);set(54,['#d8a577','#1c62e0','#ffffff','#0c1f56','#060f2c','#ffd257']);set(56,['#d8a577','#f4f1ea','#e2307a','#2b4f8f','#1c3563','#8fb0e0']);set(57,['#b9774c','#5f8f3a','#f3e2b0','#7a1420','#40060c','#e0a030']);set(58,['#c98d5e','#1d1b2e','#19d3e6','#3a1560','#19082e','#ff3fb4']);set(55,['#d8a577','#ffc400','#0b8f8a','#0b5c58','#05302e','#ffd257']);
  const t=new THREE.DataTexture(a,8,N,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t}
// ---- hand props, rigid to one bone
export const rigid=(b,bone)=>{const g=b.geo(),n=g.attributes.position.count,I=new Uint8Array(n*4),W=new Uint8Array(n*4);for(let i=0;i<n;i++){I[i*4]=bone;W[i*4]=255}g.setAttribute('sI',new THREE.BufferAttribute(I,4));g.setAttribute('sW',new THREE.BufferAttribute(W,4,true));g.setAttribute('mk',new THREE.BufferAttribute(new Float32Array(n),1));return g};
export const HAND=V(.418,.842,.035);
function gunGeo(c1='#ff7a00',c2='#1c62e0'){const b=new Batch();// built along the forearm (rest arm points down & out): barrel follows +forearm
  const o=new THREE.Object3D();o.position.copy(HAND);const f=V(.3862-.2875,.9126-1.1241,.0282).normalize();o.quaternion.setFromUnitVectors(V(0,0,1),f);o.updateMatrix();const A=(g,x,y,z,c,rx=0)=>{const m=new THREE.Matrix4().makeRotationX(rx).setPosition(x,y,z).premultiply(o.matrix);b.add(g,m,c)};
  A(new THREE.BoxGeometry(.055,.075,.34),0,.02,.10,c1);A(new THREE.CylinderGeometry(.055,.055,.26,14),0,.085,.03,c2,Math.PI/2);A(new THREE.SphereGeometry(.055,12,8),0,.085,-.10,c2);A(new THREE.CylinderGeometry(.018,.026,.16,10),0,.03,.34,'#ffd23c',Math.PI/2);A(new THREE.CylinderGeometry(.03,.03,.03,10),0,.03,.42,'#e01f2f',Math.PI/2);A(new THREE.CylinderGeometry(.034,.034,.12,12),0,-.035,.20,c2,Math.PI/2);A(new THREE.BoxGeometry(.04,.10,.05),0,-.04,-.01,'#2a2c34',.2);return b}
function bowlGeo(){const b=new Batch(),p=[[.0,0],[.07,.0],[.105,.03],[.13,.075],[.138,.09],[.125,.085],[.095,.035],[0,.02]].map(q=>new THREE.Vector2(...q));const m=new THREE.Matrix4().makeTranslation(HAND.x+.02,HAND.y-.06,HAND.z+.10);b.add(new THREE.LatheGeometry(p,20),m,'#e7eaf0');const w=new THREE.CircleGeometry(.12,18);w.rotateX(-Math.PI/2);w.translate(0,.072,0);b.add(w,m,'#7fdcff');return b}
function phoneGeo(){const b=new Batch();b.box(HAND.x,HAND.y-.05,HAND.z+.05,.08,.16,.012,'#16181d');return b}
export const PROPS={gun:()=>rigid(gunGeo(),9),bowl:()=>rigid(bowlGeo(),9),phone:()=>rigid(phoneGeo(),9),alms:()=>{const b=new Batch();b.at(new THREE.SphereGeometry(.15,16,12),0,1.12,.32,'#1b1512',0,0,0,[1,.85,1]);b.at(new THREE.CylinderGeometry(.12,.14,.04,16),0,1.23,.32,'#2b211b');return rigid(b,2)}};
export const gunMesh=(c1,c2)=>rigid(gunGeo(c1,c2),9);
// ---- instanced crowd
export class Crowd{constructor(chr,scene,q){this.tex=bakeClips();this.pal=palette();this.scene=scene;this.kinds={};this.q=q;const mk=(def)=>{const m=skinned(clay({roughness:.62,side:THREE.DoubleSide},.16),this.tex,{CROWD:'',...def},this.pal);return[m,depthMat(this.tex,{CROWD:'',...def})]};const near=mk({}),far=mk({FAR:''});
    const names=Object.keys(chr).filter(k=>k.endsWith('|0')).map(k=>k.slice(0,-2));this.names=names;
    const add=(name,l,g,mats,cap)=>{const im=new THREE.InstancedMesh(g,mats[0],cap);im.customDepthMaterial=mats[1];im.frustumCulled=false;im.castShadow=l<2;im.receiveShadow=l<2;im.count=0;im.instanceMatrix.setUsage(35048);const R=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),W=new THREE.InstancedBufferAttribute(new Float32Array(cap),1);R.setUsage(35048);W.setUsage(35048);g.setAttribute('iR',R);g.setAttribute('iW',W);scene.add(im);return{im,R,W,cap,n:0}};
    for(const n of names)this.kinds[n]=[add(n,0,mergeAll(chr[n+'|1']||chr[n+'|0']),near,12),add(n,1,mergeAll(chr[n+'|0']),near,90),add(n,2,mergeAll(chr[n+'|2']),far,220)];
    for(const p in PROPS)this.kinds['_'+p]=[add(p,1,PROPS[p](),near,260)]}
  begin(){for(const k in this.kinds)for(const e of this.kinds[k])e.n=0}
  // el: matrix elements; rows a,b mixed by m; pal row; wetness; lod 0..2
  put(kind,lod,el,a,b,m,pal,wet,prop){let e=this.kinds[kind][lod];if(e.n>=e.cap){e=this.kinds[kind][Math.min(2,lod+1)];if(e.n>=e.cap)return}this._w(e,el,a,b,m,pal,wet);if(prop&&lod<2)this._w(this.kinds['_'+prop][0],el,a,b,m,pal,0)}
  _w(e,el,a,b,m,pal,wet){if(e.n>=e.cap)return;const i=e.n++;e.im.instanceMatrix.array.set(el,i*16);const r=e.R.array,o=i*4;r[o]=a;r[o+1]=b;r[o+2]=m;r[o+3]=pal;e.W.array[i]=wet}
  end(){for(const k in this.kinds)for(const e of this.kinds[k]){e.im.count=e.n;e.im.visible=e.n>0;if(e.n){for(const x of[e.im.instanceMatrix,e.R,e.W]){x.clearUpdateRanges();x.addUpdateRange(0,e.n*x.itemSize);x.needsUpdate=true}}}}}
export const rowOf=(clip,u)=>START[clip]+(((u%1)+1)%1)*FR;
// ---- hero: textured, CPU posed
export const longyiTex=(kind,[a,b,c,d])=>canvasTex(2048,1024,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);
  if(kind==='acheik'){const band=(y,amp,cols,lw,n)=>cols.forEach((q,i)=>{g.strokeStyle=q;g.lineWidth=lw;g.lineJoin='round';g.beginPath();for(let x=-20;x<=w+20;x+=4){const t=x/w*n*2*Math.PI,v=Math.sin(t)*amp+Math.sin(t*3)*amp*.22;g.lineTo(x,y+i*(lw+3)+v)}g.stroke()});
    for(let y=70;y<h*.56;y+=74)for(let x=(y/74%2)*46;x<w;x+=92){g.fillStyle=b;for(let k=0;k<5;k++){const t=k*1.257;g.beginPath();g.ellipse(x+Math.cos(t)*9,y+Math.sin(t)*9,7,5,t,0,7);g.fill()}g.fillStyle=c;g.beginPath();g.arc(x,y,4,0,7);g.fill()}
    band(h*.62,16,[b,c,b],7,16);band(h*.70,20,[d,b,c,b,d],8,12);band(h*.82,18,[c,b,d,b,c],7,16);g.fillStyle=b;g.fillRect(0,h*.92,w,6)}
  else{const s=128;g.globalAlpha=.75;for(let x=0;x<w;x+=s){g.fillStyle=b;g.fillRect(x,0,30,h);g.fillStyle=c;g.fillRect(x+60,0,7,h);g.fillRect(x+92,0,4,h);g.fillStyle=d;g.fillRect(x+40,0,12,h)}g.globalAlpha=.6;for(let y=0;y<h;y+=86){g.fillStyle=b;g.fillRect(0,y,w,20);g.fillStyle=c;g.fillRect(0,y+42,w,5);g.fillStyle=d;g.fillRect(0,y+27,w,8)}g.globalAlpha=1}
  g.globalAlpha=.10;for(let x=0;x<w;x+=4){g.fillStyle=x%8?'#000':'#fff';g.fillRect(x,0,2,h)}for(let y=0;y<h;y+=4){g.fillStyle=y%8?'#000':'#fff';g.fillRect(0,y,w,2)}});
const shirt=(base,fn)=>canvasTex(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);fn(g,w,h)},false);
const SHT={
 h_padauk:()=>shirt('#dd1467',(g,w,h)=>{for(let y=0;y<h;y+=64)for(let x=(y/64%2)*32;x<w;x+=64){for(let k=0;k<5;k++){const t=k*1.257;g.fillStyle='#ff7fb0';g.beginPath();g.ellipse(x+Math.cos(t)*9,y+Math.sin(t)*9,7,4.5,t,0,7);g.fill()}g.fillStyle='#ffd257';g.beginPath();g.arc(x,y,4,0,7);g.fill()}}),
 h_phothar:()=>shirt('#087f80',(g,w,h)=>{const cx=w*.5,cy=h*.40;g.fillStyle='#ffc21a';g.beginPath();g.arc(cx,cy,150,0,7);g.fill();for(let i=0;i<20;i++){const t=i/20*6.283;g.beginPath();g.moveTo(cx+Math.cos(t-.07)*165,cy+Math.sin(t-.07)*165);g.lineTo(cx+Math.cos(t)*205,cy+Math.sin(t)*205);g.lineTo(cx+Math.cos(t+.07)*165,cy+Math.sin(t+.07)*165);g.fill()}for(let k=0;k<3;k++){g.fillStyle=['#1177d6','#2fb4ee','#fff'][k];g.beginPath();g.moveTo(cx-190,cy+190);for(let x=-190;x<=190;x+=6)g.lineTo(cx+x,cy+45+k*32+Math.sin(x*.045+k)*15);g.lineTo(cx+190,cy+190);g.fill()}
   g.textAlign='center';g.textBaseline='middle';g.font=`900 96px ${FONT}`;g.lineWidth=22;g.lineJoin='round';g.strokeStyle='#8c1035';g.strokeText('သင်္ကြန်',cx,cy-20);g.fillStyle='#fff';g.fillText('သင်္ကြန်',cx,cy-20)}),
 h_shweyoe:()=>shirt('#f0ad00',(g,w,h)=>{for(let y=0;y<h;y+=44)for(let x=(y/44%2)*22;x<w;x+=44){g.fillStyle='#d98a00';g.beginPath();g.moveTo(x,y-12);g.lineTo(x+12,y);g.lineTo(x,y+12);g.lineTo(x-12,y);g.fill();g.fillStyle='#ffe28a';g.beginPath();g.arc(x,y,3,0,7);g.fill()}}),
 h_dawmoe:()=>shirt('#fbeccd',(g,w,h)=>{for(let y=0;y<h;y+=52)for(let x=(y/52%2)*26;x<w;x+=52){g.strokeStyle='#e0b877';g.lineWidth=2.5;for(let k=0;k<6;k++){const t=k*1.047;g.beginPath();g.ellipse(x+Math.cos(t)*8,y+Math.sin(t)*8,7,3.6,t,0,7);g.stroke()}}}),
 h_pholone:()=>shirt('#ff6f00',(g,w,h)=>{g.fillStyle='#fff';for(let y=0;y<h;y+=120)g.fillRect(0,y,w,38);g.fillStyle='#0a56c4';for(let y=52;y<h;y+=120)g.fillRect(0,y,w,14)})};
const LGT={h_padauk:['acheik',['#4c1268','#ffc02e','#ffffff','#ff5a9d']],h_phothar:['check',['#1b2f78','#0c1a4a','#ffcf4a','#c2264b']],h_shweyoe:['check',['#8a1226','#4f0616','#ffd257','#0c7f6b']],h_dawmoe:['acheik',['#b3123f','#ffc941','#ffffff','#0c8f7c']],h_pholone:['check',['#176b3a','#0b3f22','#ffd257','#ffffff']]};
export class Hero{constructor(name,geo,scene){this.name=name;this.arr=new Float32Array(48*4);this.tex=new THREE.DataTexture(this.arr,48,1,THREE.RGBAFormat,THREE.FloatType);this.o=new THREE.Group();this.mats=[];const dep=depthMat(this.tex),M=heroMats('h_'+name);
    for(const k in geo){if(k==='water')continue;const m=skinned(M[k]||M.cloth,this.tex);this.mats.push(m);const me=new THREE.Mesh(geo[k],m);me.castShadow=me.receiveShadow=true;me.customDepthMaterial=dep;me.frustumCulled=false;this.o.add(me)}
    this.prop={};this.dep=dep;this.M=M;const pm=this.pm=skinned(clay({roughness:.35,side:THREE.DoubleSide},.3),this.tex);for(const p of['gun','bowl']){const me=new THREE.Mesh(PROPS[p](),pm);me.castShadow=true;me.customDepthMaterial=dep;me.frustumCulled=false;me.visible=false;this.o.add(me);this.prop[p]=me}scene?.add(this.o);this.bones=Array.from({length:16},()=>new THREE.Matrix4())}
  part(k,g,mat){const o=this.prop[k];if(o){this.o.remove(o);o.geometry.dispose()}delete this.prop[k];if(!g)return;const me=new THREE.Mesh(g,mat||this.pm);me.castShadow=true;me.customDepthMaterial=this.dep;me.frustumCulled=false;this.o.add(me);this.prop[k]=me;return me}
  // swap cloth textures; null restores the character's own
  wear(k,tex){const m=this.M[k];if(!m)return;this.own||={};this.own[k]??=m.map;if(m.map!==this.own[k])m.map?.dispose();m.map=tex||this.own[k];m.needsUpdate=true}
  pose(p){solve(p,this.bones);write(this.bones,this.arr,0);this.tex.needsUpdate=true}
  wet(w){for(const m of this.mats)m.userData.wet.value=w}
  hand(v,off=HAND){return v.copy(off).applyMatrix4(this.bones[9]).applyMatrix4(this.o.matrixWorld)}}
const backFix=m=>{const p=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=s=>{p.call(m,s);s.vertexShader='varying float vBk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBk=normal.z;');s.fragmentShader='varying float vBk;\n'+s.fragmentShader.replace('#include <map_fragment>','vec2 bu=vMapUv;if(vBk<0.)bu.x=1.-bu.x;diffuseColor*=texture2D(map,bu);')};m.customProgramCacheKey=()=>k+'bk';return m};
function heroMats(n){const cloth=map=>clay({map,vertexColors:true,roughness:.78,side:THREE.DoubleSide},.18);const P=o=>new THREE.MeshPhysicalMaterial({vertexColors:true,...o});
  return{skin:P({roughness:.55,clearcoat:.1,clearcoatRoughness:.35,sheen:.35,sheenColor:new THREE.Color('#ff7a55'),sheenRoughness:.5}),hair:P({roughness:.36,clearcoat:.35,clearcoatRoughness:.3,side:2}),eye:P({roughness:.12,clearcoat:1,clearcoatRoughness:.04,side:2}),cloth:clay({roughness:.75,side:2},.2),petal:clay({roughness:.6,side:2},.25),metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2,metalness:.92,envMapIntensity:3,side:2}),gloss:P({roughness:.25,clearcoat:.7,side:2}),shirt:backFix(cloth(SHT[n]())),longyi:cloth(longyiTex(...LGT[n])),umb:cloth(null)}}
