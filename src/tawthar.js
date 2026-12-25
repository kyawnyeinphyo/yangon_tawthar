// Everything new for "Tawthar": the net, the habit butterflies, litter, soundbox.
import * as THREE from 'three';
import {V,Batch,clay,canvasTex,FONT} from './kit.js';
import {HAND} from './chars.js';
import {BAR} from './anim.js';
const {sin,cos,PI,max,min}=Math,TAU=PI*2;
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const mat=(o={},rim=.25)=>clay({roughness:.5,side:THREE.DoubleSide,...o},rim);

// ---------- butterfly net: rigid pole + hoop, bag re-draped every frame
const RINGS=12,SEG=36,HR=.55,POLE=1.22;
export class Net{
  constructor(scene){
    const b=new Batch();
    b.limb(V(0,-.42,0),V(0,POLE,0),.021,.017,'#d9a94e',10);
    for(const y of[-.2,.22,.58,.94])b.at(new THREE.TorusGeometry(.019,.006,6,14),0,y,0,'#a87428',PI/2);
    b.at(new THREE.CylinderGeometry(.027,.027,.20,12),0,0,0,'#d3202f');b.at(new THREE.SphereGeometry(.032,12,8),0,-.43,0,'#d3202f');
    b.at(new THREE.CylinderGeometry(.028,.024,.13,12),0,POLE-.03,0,'#d3202f');
    b.at(new THREE.TorusGeometry(HR,.018,10,56),0,POLE+HR,0,'#ffc21a');
    for(let i=0;i<22;i++){const a=i/22*TAU;b.at(new THREE.TorusGeometry(.021,.006,5,10),cos(a)*HR,POLE+HR+sin(a)*HR,0,'#fff6e0',PI/2,0,a)}
    this.rig=b.mesh(mat({roughness:.38}));this.rig.matrixAutoUpdate=false;this.rig.frustumCulled=false;
    const tex=canvasTex(256,256,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='rgba(255,255,255,.13)';g.fillRect(0,0,w,w);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=13;g.beginPath();for(const k of[-w,0,w]){g.moveTo(k,0);g.lineTo(k+w,w);g.moveTo(k+w,0);g.lineTo(k,w)}g.stroke()});
    const n=(RINGS+1)*(SEG+1),g=this.g=new THREE.BufferGeometry();this.P=new Float32Array(n*3);const uv=new Float32Array(n*2),I=[];
    for(let i=0;i<=RINGS;i++)for(let j=0;j<=SEG;j++){const k=i*(SEG+1)+j;uv[k*2]=j/SEG*22;uv[k*2+1]=i*.85;if(i<RINGS&&j<SEG)I.push(k,k+1,k+SEG+1,k+1,k+SEG+2,k+SEG+1)}
    g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(35048));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(I);
    this.bag=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false,roughness:.8,emissive:0xffffff,emissiveIntensity:.10}));
    this.bag.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5,side:THREE.DoubleSide});
    this.bag.castShadow=true;this.bag.frustumCulled=false;this.bag.renderOrder=5;scene.add(this.rig,this.bag);
    this.c=V(0,0,0);this.pc=null;this.vel=V(0,0,0)}
  show(v){this.rig.visible=this.bag.visible=v}
  // n: which way the mouth of the hoop opens away from; trap 0..1 drapes the bag over a head
  update(hero,n,trap,dt,t){
    hero.o.updateMatrixWorld(true);const m=new THREE.Matrix4().multiplyMatrices(hero.o.matrixWorld,hero.bones[9]);
    const p=HAND.clone().applyMatrix4(m),y=BAR.clone().transformDirection(m),z=n.clone().addScaledVector(y,-n.dot(y)).normalize(),x=new THREE.Vector3().crossVectors(y,z);
    this.rig.matrix.makeBasis(x,y,z).setPosition(p);this.rig.matrixWorldNeedsUpdate=true;
    const c=this.c.copy(p).addScaledVector(y,POLE+HR);if(!this.pc)this.pc=c.clone();if(dt>0)this.vel.lerp(c.clone().sub(this.pc).divideScalar(dt),min(1,dt*7));this.pc.copy(c);
    const L=.98*(1-trap)+1.17*trap,st=L/RINGS,q=c.clone(),d=V(0,0,0),e1=V(0,0,0),e2=V(0,0,0),P=this.P;
    for(let i=0;i<=RINGS;i++){const u=i/RINGS;
      d.copy(z);if(trap<.5){d.y-=u*1.5;d.addScaledVector(this.vel,-.22*u);d.x+=sin(t*1.7+u*3)*.10*u}d.normalize();
      e2.crossVectors(d,x).normalize();e1.crossVectors(e2,d);
      const open=Math.sqrt(max(0,1-u**2.4)),drape=u<.66?1-.26*(u/.66)**1.5:.74*Math.sqrt(max(0,1-((u-.66)/.34)**2)),r=HR*(open*(1-trap)+drape*trap);
      for(let j=0;j<=SEG;j++){const a=j/SEG*TAU,w=r*(1+.045*sin(a*7+u*4)*u*(1-u)*4),k=(i*(SEG+1)+j)*3;P[k]=q.x+(e1.x*cos(a)+e2.x*sin(a))*w;P[k+1]=max(.03,q.y+(e1.y*cos(a)+e2.y*sin(a))*w);P[k+2]=q.z+(e1.z*cos(a)+e2.z*sin(a))*w}
      q.addScaledVector(d,st)}
    this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals()}
}

// ---------- habit butterflies: the wings are made of the bad habit itself
const wingPath=(g,part)=>{g.beginPath();if(part==='up'){g.moveTo(8,300);g.bezierCurveTo(40,140,190,10,390,18);g.bezierCurveTo(520,24,510,150,440,220);g.bezierCurveTo(360,300,160,320,8,300)}else{g.moveTo(8,292);g.bezierCurveTo(150,290,350,290,380,370);g.bezierCurveTo(400,450,290,505,200,480);g.bezierCurveTo(110,455,40,370,8,292)}g.closePath()};
const ART={
  litter:{edge:'#c81e5b',up:g=>{g.fillStyle='#fff7f2';g.fillRect(0,0,512,512);const C=['#ff4f86','#fff7f2','#2f8df0','#fff7f2'];for(let i=0;i<22;i++){g.fillStyle=C[i%4];g.save();g.translate(0,300);g.rotate(-1.25+i*.095);g.fillRect(0,0,640,30);g.restore()}},
    low:g=>{g.fillStyle='#bfe9ff';g.fillRect(0,0,512,512);g.fillStyle='#fff';for(let i=0;i<14;i++){g.beginPath();g.arc(70+(i*83)%320,320+(i*47)%160,10+i%3*7,0,7);g.fill()}}},
  betel:{edge:'#17401c',up:g=>{const q=g.createLinearGradient(0,300,460,40);q.addColorStop(0,'#2f7d2b');q.addColorStop(1,'#8fd04a');g.fillStyle=q;g.fillRect(0,0,512,512);g.strokeStyle='#d8f3a0';g.lineCap='round';g.lineWidth=11;g.beginPath();g.moveTo(8,300);g.quadraticCurveTo(210,190,440,60);g.stroke();g.lineWidth=6;for(let i=0;i<5;i++){const t=.2+i*.15,x=8+432*t,y=300-240*t;for(const s of[-1,1]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+50,y+s*26-10,x+92,y+s*74-34);g.stroke()}}},
    low:g=>{g.fillStyle='#d8202a';g.fillRect(0,0,512,512);g.fillStyle='#8d0b16';for(let i=0;i<16;i++){g.beginPath();g.ellipse(40+(i*97)%330,310+(i*61)%175,8+i%4*7,7+i%3*6,i,0,7);g.fill()}g.fillStyle='#ffe7c2';for(let i=0;i<7;i++){g.beginPath();g.arc(80+(i*71)%260,340+(i*37)%120,7,0,7);g.fill()}}},
  sound:{edge:'#120c26',up:g=>{g.fillStyle='#2a1a5c';g.fillRect(0,0,512,512);const cone=(x,y,r,c)=>{for(const[k,q]of[[1,c],[.84,'#15102c'],[.62,'#3b2d78'],[.36,c],[.22,'#fff']]){g.fillStyle=q;g.beginPath();g.arc(x,y,r*k,0,7);g.fill()}};cone(335,128,96,'#19e3f2');cone(175,222,58,'#ff3fb4')},
    low:g=>{g.fillStyle='#1b1340';g.fillRect(0,0,512,512);for(let i=0;i<9;i++){const h=40+((i*53)%110);g.fillStyle=i%2?'#ff3fb4':'#19e3f2';g.fillRect(50+i*36,480-h-20,24,h)}}},
};
const wingTex={};
function wings(type){return wingTex[type]||=canvasTex(512,512,g=>{g.clearRect(0,0,512,512);for(const p of['low','up']){g.save();wingPath(g,p);g.clip();ART[type][p](g);g.restore();wingPath(g,p);g.lineWidth=22;g.lineJoin='round';g.strokeStyle=ART[type].edge;g.stroke();g.save();g.clip();g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.55)';g.translate(6,6);g.stroke();g.restore()}},false)}
const GLOW={litter:'#ff7fb0',betel:'#b8ff5a',sound:'#3fe9ff'};
export class Butterfly{
  constructor(scene,type,size=.5){this.type=type;const o=this.o=new THREE.Group(),t=wings(type),m=new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.45,emissive:0xffffff,emissiveMap:t,emissiveIntensity:type==='sound'?.75:.32});
    this.w=[1,-1].map(s=>{const g=new THREE.PlaneGeometry(1,1,10,6);g.translate(.5,.08,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.13*sin(x*PI)*.9)}g.computeVertexNormals();const w=new THREE.Mesh(g,m);w.castShadow=true;w.scale.x=s;const h=new THREE.Group();h.add(w);o.add(h);return h});
    const b=new Batch(),dk='#2a1b20';b.at(new THREE.CapsuleGeometry(.055,.42,6,12),0,-.02,.02,dk);b.at(new THREE.SphereGeometry(.085,16,12),0,.30,.03,dk);for(const s of[-1,1]){b.at(new THREE.SphereGeometry(.036,12,8),s*.05,.32,.09,'#ffffff');b.at(new THREE.SphereGeometry(.018,8,6),s*.052,.318,.122,'#111');b.limb(V(s*.03,.36,.03),V(s*.17,.60,.06),.011,.008,dk,6);b.at(new THREE.SphereGeometry(.028,10,8),s*.17,.60,.06,GLOW[type])}
    for(let i=0;i<3;i++)b.at(new THREE.TorusGeometry(.056,.012,6,16),0,.10-i*.12,.02,GLOW[type],PI/2);
    o.add(b.mesh(mat({},.4)));
    const N=26;this.sp=new Float32Array(N*3);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(this.sp,3));this.dust=new THREE.Points(sg,new THREE.PointsMaterial({color:GLOW[type],size:.05,map:dot(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));this.dust.frustumCulled=false;this.N=N;this.i=0;this.lt=0;
    o.scale.setScalar(size);scene.add(o,this.dust);this.ph=Math.random()*6}
  set(v){this.o.visible=this.dust.visible=v}
  update(x,y,z,ry,t,dt,flap=1,tilt=-.5){const o=this.o;o.position.set(x,y+sin(t*2.6+this.ph)*.05,z);o.rotation.set(tilt,ry,sin(t*1.8+this.ph)*.10,'YXZ');const a=.12+.62*(.5+.5*sin(t*9*flap+this.ph));this.w[0].rotation.y=-a;this.w[1].rotation.y=a;
    const s=this.sp;for(let i=0;i<this.N;i++)s[i*3+1]-=dt*.22;this.lt+=dt;if(this.lt>.05){this.lt=0;const k=(this.i++%this.N)*3,q=o.scale.x;s[k]=x+(Math.random()-.5)*q*1.4;s[k+1]=y+(Math.random()-.5)*q*.6;s[k+2]=z+(Math.random()-.5)*q*.8}this.dust.geometry.attributes.position.needsUpdate=true}
}
let _dot;const dot=()=>_dot||=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.35,'rgba(255,255,255,.7)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)},false);

// ---------- litter
const vec=a=>a.map(p=>new THREE.Vector2(...p));
function bagGeo(stripe){const g=new THREE.SphereGeometry(.17,28,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.10*sin(x*34+y*21)+.08*sin(z*41-y*17);p.setXYZ(i,x*k,max(-.10,y*k*.82)+.10,z*k*.85)}g.computeVertexNormals();const b=new Batch();b.add(g,null,'#ffffff');
  const c=new THREE.Color();for(let i=0;i<b.p.length;i+=3){const a=Math.floor((Math.atan2(b.p[i+2],b.p[i])+PI)*3.2)%2;c.set(a?stripe:'#fff4ee');b.c[i]=c.r;b.c[i+1]=c.g;b.c[i+2]=c.b}
  for(const s of[-1,1])b.at(new THREE.TorusGeometry(.055,.013,6,16,PI*1.1),s*.055,.235,0,stripe,.3,.4,s*.35,[1,1.35,1]);return b.geo()}
function cupGeo(){const b=new Batch();b.at(new THREE.LatheGeometry(vec([[0,0],[.045,0],[.062,.15],[.067,.152]]),18),0,0,0,'#f7efe2');b.at(new THREE.CylinderGeometry(.054,.050,.05,18,1,true),0,.075,0,'#d3202f');b.at(new THREE.CylinderGeometry(.068,.068,.012,18),0,.155,0,'#ffffff');b.at(new THREE.CylinderGeometry(.006,.006,.17,6),.015,.22,0,'#19a7d8',0,0,-.2);return b.geo()}
function bottleGeo(){const b=new Batch();b.at(new THREE.LatheGeometry(vec([[0,0],[.045,0],[.048,.03],[.043,.09],[.048,.15],[.044,.20],[.018,.245],[.018,.27]]),16),0,0,0,'#9fdcf5');b.at(new THREE.CylinderGeometry(.0485,.0465,.06,16,1,true),0,.12,0,'#1c62e0');b.at(new THREE.CylinderGeometry(.021,.021,.025,12),0,.28,0,'#1c62e0');return b.geo()}
function boxGeo(){const b=new Batch();b.box(0,.035,0,.24,.07,.18,'#fbfbf6');b.box(0,.072,0,.20,.006,.14,'#e6b24a');b.at(new THREE.BoxGeometry(.24,.02,.18),0,.14,-.12,'#ffffff',-1.15);for(let i=0;i<5;i++)b.at(new THREE.SphereGeometry(.018,8,6),-.07+i*.035,.082,(i%2)*.05-.02,i%2?'#d8432a':'#4a9a35');return b.geo()}
function snackGeo(){const g=new THREE.BoxGeometry(.17,.24,.05,8,10,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),e=1-Math.abs(y/.12)**6;p.setZ(i,p.getZ(i)*(.15+1.5*e*(1-(x/.10)**2)))}g.computeVertexNormals();const b=new Batch();b.add(g,null,'#ff7a00');const c=new THREE.Color();for(let i=0;i<b.p.length;i+=3){const x=b.p[i],y=b.p[i+1];c.set(Math.abs(y)>.10?'#ffe07a':(x*x+y*y<.0032?'#ffffff':y<-.02?'#d3202f':'#ff8a1f'));b.c[i]=c.r;b.c[i+1]=c.g;b.c[i+2]=c.b}return b.geo()}
export const LITTER={bag:()=>bagGeo('#ff4f86'),bagB:()=>bagGeo('#2f8df0'),cup:cupGeo,bottle:bottleGeo,box:boxGeo,snack:snackGeo};
export function scatter(scene,spots,seed=5){const R=rng(seed),ks=Object.keys(LITTER),m=mat({roughness:.42},.3),by=Object.fromEntries(ks.map(k=>[k,[]])),o=new THREE.Object3D();
  for(const[cx,cz,r,n]of spots)for(let i=0;i<n;i++){const a=R()*TAU,d=r*R()**.8,k=ks[Math.floor(R()*ks.length)],lie=k==='cup'||k==='bottle'?(R()<.75):0;o.position.set(cx+cos(a)*d,lie?.055:k==='snack'?.03:0,cz+sin(a)*d);o.rotation.set(lie?PI/2:k==='snack'?-PI/2:0,k==='snack'?0:R()*TAU,lie||k==='snack'?R()*TAU:0,'YXZ');o.scale.setScalar(.85+R()*.35);o.updateMatrix();by[k].push(o.matrix.clone())}
  for(const k of ks){const im=new THREE.InstancedMesh(LITTER[k](),m,max(1,by[k].length));by[k].forEach((q,i)=>im.setMatrixAt(i,q));im.count=by[k].length;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}}
export const litterMesh=k=>{const m=new THREE.Mesh(LITTER[k](),mat({roughness:.42},.3));m.castShadow=true;return m};
export function bin(scene,x,z,ry){const b=new Batch();b.at(new THREE.CylinderGeometry(.34,.28,.86,24,1,true),0,.52,0,'#1f9a4c');b.at(new THREE.CylinderGeometry(.27,.27,.02,24),0,.70,0,'#16351f');for(const y of[.16,.92])b.at(new THREE.TorusGeometry(y<.5?.30:.345,.028,8,30),0,y,0,'#0f6b33',PI/2);b.at(new THREE.SphereGeometry(.36,24,10,0,TAU,0,1.1),-.0,.86,-.36,'#27b35b',-1.25,0,0,[1,.75,1]);for(const a of[-.25,.25])b.box(a,.05,0,.07,.10,.4,'#2a2c34');
  const o=new THREE.Group();o.add(b.mesh(mat({roughness:.45})));const t=canvasTex(512,256,g=>{g.fillStyle='#fff';g.beginPath();g.roundRect(6,6,500,244,40);g.fill();g.fillStyle='#0f6b33';g.font=`900 92px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('အမှိုက်ပုံး',256,128,460)},false);const l=new THREE.Mesh(new THREE.CylinderGeometry(.328,.312,.30,24,1,true,-.62,1.24),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.5}));l.position.y=.55;o.add(l);o.position.set(x,0,z);o.rotation.y=ry;scene.add(o);return o}

// litter that can be added and taken away while playing
export class Field{constructor(scene,cap=70){const m=mat({roughness:.42},.3);this.ks=Object.keys(LITTER);this.im=this.ks.map(k=>{const q=new THREE.InstancedMesh(LITTER[k](),m,cap);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.count=0;scene.add(q);return q});this.cap=cap;this.o=new THREE.Object3D()}
  sync(L,top){const n=this.ks.map(()=>0),o=this.o;for(const q of L){const i=q.kind%this.ks.length,k=this.ks[i];if(n[i]>=this.cap)continue;const lie=(k==='cup'||k==='bottle')&&q.id%4;o.position.set(q.x,(lie?.055:k==='snack'?.03:0)+(q.y??=top?top(q.x,q.z):0),q.z);o.rotation.set(lie?PI/2:k==='snack'?-PI/2:0,k==='snack'?0:q.ry,lie||k==='snack'?q.ry:0,'YXZ');o.scale.setScalar(1+(q.id%5)*.08);o.updateMatrix();this.im[i].setMatrixAt(n[i]++,o.matrix)}this.im.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true})}}
// ---------- betel stains
export function stains(scene,list){const R=rng(41),t=canvasTex(512,512,g=>{g.clearRect(0,0,512,512);const bl=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,k=r*(1+.16*sin(a*5+1)+.10*sin(a*9+2));g.lineTo(x+cos(a)*k,y+sin(a)*k)}g.fill()};bl(256,256,112,'#a81a0a');bl(262,250,74,'#7a1006');for(let i=0;i<46;i++){const a=R()*TAU,d=130+R()*105,r=3+R()*14*(1-(d-130)/160);bl(256+cos(a)*d,256+sin(a)*d,r,'#a81a0a')}},false);
  const m=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.6,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-900});const make=([x,z,s])=>{const g=new THREE.PlaneGeometry(1,1);g.rotateX(-PI/2);const q=new THREE.Mesh(g,m.clone());q.position.set(x,.012,z);q.rotation.y=R()*TAU;q.scale.setScalar(s);q.receiveShadow=true;q.renderOrder=1;scene.add(q);return q};const out=list.map(make);out.make=make;return out}

// ---------- the soundbox
export class Soundbox{constructor(scene){const o=this.o=new THREE.Group(),b=new Batch(),B=(...a)=>b.box(...a);B(0,.74,0,.62,1.16,.44,'#17152a');for(const x of[-.325,.325])for(const y of[.17,1.31])B(x*.97,y,0,.07,.08,.47,'#ff3fb4');for(const s of[-1,1]){b.at(new THREE.CylinderGeometry(.10,.10,.06,18),s*.30,.10,-.20,'#0c0c12',0,0,PI/2);b.limb(V(s*.19,1.30,-.24),V(s*.19,1.76,-.32),.014,.014,'#c8ccd2',8)}b.limb(V(-.19,1.76,-.32),V(.19,1.76,-.32),.022,.022,'#22222c',8);B(0,1.36,.02,.30,.05,.20,'#2b2850');for(let i=0;i<4;i++)b.at(new THREE.CylinderGeometry(.018,.018,.03,10),-.09+i*.06,1.39,.06,['#ffc21a','#19e3f2','#ff3fb4','#ffffff'][i]);o.add(b.mesh(mat({roughness:.42},.4)));
    this.neon=['#19e3f2','#ff3fb4'].map(c=>new THREE.MeshStandardMaterial({color:'#111',emissive:c,emissiveIntensity:2.4}));this.cones=[];for(const[y,r,k]of[[.50,.235,0],[.99,.165,1]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.024,10,40),this.neon[k]);ring.position.set(0,y,.225);o.add(ring);const c=new Batch();c.at(new THREE.LatheGeometry(vec([[r*.98,0],[r*.90,.018],[r*.42,-.075],[r*.36,-.06],[0,-.005]]),34),0,0,0,'#34305a',PI/2);c.at(new THREE.SphereGeometry(r*.32,20,10,0,TAU,0,1.3),0,0,-.045,'#d9dcf2',PI/2);const q=c.mesh(mat({roughness:.35},.3));q.position.set(0,y,.235);o.add(q);this.cones.push(q)}
    this.waves=[];for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.TorusGeometry(1,.020,8,64),new THREE.MeshBasicMaterial({color:i%2?'#ff6ac8':'#5cf0ff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.add(w);this.waves.push(w)}
    this.notes=[];for(let i=0;i<6;i++){const c=['#ffd23c','#ff3fb4','#19e3f2'][i%3],t=canvasTex(128,128,g=>{g.clearRect(0,0,128,128);g.lineJoin=g.lineCap='round';const d=()=>{g.beginPath();g.ellipse(38,98,19,14,-.4,0,7);g.ellipse(92,86,19,14,-.4,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(54,94);g.lineTo(54,32);g.lineTo(108,20);g.lineTo(108,82);g.stroke()};g.strokeStyle='#1b1340';g.fillStyle='#1b1340';g.lineWidth=22;d();g.strokeStyle=g.fillStyle=c;g.lineWidth=9;d()},false);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));o.add(s);this.notes.push(s)}scene.add(o)}
  update(t){const b=max(0,sin(t*TAU*1.087*2))**3;this.cones.forEach((c,i)=>c.scale.set(1,1,1+b*(i?.6:1.1)));this.neon.forEach((m,i)=>m.emissiveIntensity=1.5+2.2*(i?1-b:b));this.o.children[0].scale.set(1+b*.018,1-b*.012,1+b*.018);
    this.waves.forEach((w,i)=>{const u=(t*.55+i/5)%1;w.position.set(0,.72,.3+u*2.1);w.scale.setScalar(.22+u*.98);w.material.opacity=.75*(1-u)*min(1,u*6)});
    this.notes.forEach((n,i)=>{const u=(t*.32+i/6)%1;n.position.set((i%2?1:-1)*(.35+u*.55)+sin(t*3+i)*.08,1.3+u*1.25,.2+u*.3);n.scale.setScalar(.30*min(1,u*5)*(1-u*.3));n.material.opacity=min(1,(1-u)*3);n.material.rotation=sin(t*4+i)*.25})}}

