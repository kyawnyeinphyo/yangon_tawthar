// Tawthar's own cast: big-headed vinyl toys built from soft primitives on the shared 16-bone rig.
// Bones: 0 hips 1 spine 2 chest 3 head | 4-6 left arm 7-9 right arm | 10-12 left leg 13-15 right leg
import * as THREE from 'three';
import {V,canvasTex,FONT} from './kit.js';
import {HAND} from './chars.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
export const GROUND=.36;                       // sole height in rest space
const {sin,cos,abs,PI,max,min,sqrt}=Math,TAU=PI*2,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const HC=V(0,1.715,.005),HR=[.305,.285,.275],N=2.5;
let Q=1; // mesh detail
const q_=(n,m)=>Math.max(m,Math.round(n*Q)),sphere=(r=1,a=20,b=14)=>new THREE.SphereGeometry(r,q_(a,6),q_(b,5));
// superellipsoid head: rounder than a cube, squarer than a ball
const onHead=(d,k=1)=>{const l=(abs(d.x/HR[0])**N+abs(d.y/HR[1])**N+abs(d.z/HR[2])**N)**(-1/N)*k;return V(HC.x+d.x*l,HC.y+d.y*l,HC.z+d.z*l)};
const faceZ=(x,y)=>HC.z+HR[2]*max(0,1-abs(x/HR[0])**N-abs((y-HC.y)/HR[1])**N)**(1/N);
const face=(x,y,o=0)=>{const e=.004,n=V(-(faceZ(x+e,y)-faceZ(x-e,y))/(2*e),-(faceZ(x,y+e)-faceZ(x,y-e))/(2*e),1).normalize();return[V(x,y,faceZ(x,y)).addScaledVector(n,o),n]};
class Toy{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.w=[]}
  add(g,col,bone,m){const q=g.index?g.toNonIndexed():g,P=q.attributes.position,M=q.attributes.normal,v=V(0,0,0),C=new THREE.Color(),nm=m&&new THREE.Matrix3().getNormalMatrix(m);if(typeof col==='string')C.set(col);
    for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);if(m)v.applyMatrix4(m);this.p.push(v.x,v.y,v.z);if(typeof col==='function')C.set(col(v));this.c.push(C.r,C.g,C.b);let b=typeof bone==='function'?bone(v):[[bone,1]];b=b.filter(x=>x[1]>.004).slice(0,4);let t=255;const S=b.reduce((a,x)=>a+x[1],0);for(let j=0;j<4;j++){const x=b[j];const w=x?(j===b.length-1?t:Math.round(x[1]/S*255)):0;t-=w;this.i.push(x?x[0]:0);this.w.push(w)}
      v.fromBufferAttribute(M,k);if(nm)v.applyMatrix3(nm);v.normalize();this.n.push(Math.round(v.x*127),Math.round(v.y*127),Math.round(v.z*127),0)}return this}
  at(g,pos,col,bone,r=[0,0,0],s=1){return this.add(g,col,bone,new THREE.Matrix4().compose(pos,new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),typeof s==='number'?V(s,s,s):V(...s)))}
  // disc-like thing lying on the face
  on(g,x,y,o,col,s,roll=0){const[p,n]=face(x,y,o),q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),n).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),roll));return this.add(g,col,3,new THREE.Matrix4().compose(p,q,V(...s)))}
  cap(a,b,r1,r2,col,bone,seg=16){const d=b.clone().sub(a),L=d.length(),g=[],K=Q<.6?3:4;for(let i=0;i<=K;i++){const t=i/K*PI/2;g.push(new THREE.Vector2(r1*sin(t),-r1*cos(t)))}for(let i=0;i<=K;i++){const t=i/K*PI/2;g.push(new THREE.Vector2(max(1e-4,r2*cos(t)),L+r2*sin(t)))}return this.add(new THREE.LatheGeometry(g,q_(seg,7)),col,bone,new THREE.Matrix4().compose(a,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))}
  line(pts,r,col,bone,close=false){return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,close),pts.length*(Q<.6?2:3),r,q_(8,5),close),col,bone)}
  geo(){const g=new THREE.BufferGeometry(),n=this.p.length/3,A=(k,a,s,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,!!z));A('position',new Float32Array(this.p),3);A('normal',new Int8Array(this.n),4,1);A('color',new Float32Array(this.c),3);A('mk',new Float32Array(n),1);A('sI',new Uint8Array(this.i),4);A('sW',new Uint8Array(this.w),4,1);return mergeVertices(g,1e-5)}
}
const torsoW=v=>{const a=ss(.92,1.04,v.y),c=ss(1.08,1.24,v.y);return[[0,1-a],[1,a*(1-c)],[2,a*c]]};
const skirtW=v=>{const t=ss(.92,.72,v.y),k=ss(.70,.56,v.y),a=ss(-.10,.10,v.x);return[[0,1-t],[10,t*(1-a)*(1-k)],[13,t*a*(1-k)],[11,t*(1-a)*k],[14,t*a*k]]};
const S=.155,EL=[.2875,1.1241,-.01],WR=[.3862,.9126,.0182];
const DARK='#1c1420';

export function toy(o,detail=.8){Q=detail;const T=new Toy(),skin=o.skin||'#d99a63',shade=new THREE.Color(skin).multiplyScalar(.80).getStyle(),b=o.belly||0,w=(o.w||1);
  // --- torso: a soft bean
  const prof=[[.80,.150],[.83,.178],[.95,.188+b*.9],[1.08,.180+b],[1.22,.176+b*.35],[1.33,.150],[1.40,.085],[1.44,.050]],tw=y=>{let i=0;while(i<prof.length-2&&y>prof[i+1][0])i++;return prof[i][1]+(prof[i+1][1]-prof[i][1])*ss(prof[i][0],prof[i+1][0],y)};
  const lg=[[0.0001,.80]];for(let y=.80;y<=1.44;y+=.02)lg.push([tw(y)*w,y]);const body=new THREE.LatheGeometry(lg.map(p=>new THREE.Vector2(...p)),36);
  {const p=body.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);p.setZ(i,z*(z>0?.84+b*1.6*ss(1.3,1.05,y):.78))}body.computeVertexNormals()}
  T.add(body,v=>o.top2&&o.stripe&&o.stripe(v)?o.top2:v.y<.845&&o.hem?o.hem:o.top,torsoW);
  T.at(new THREE.TorusGeometry(.075,.022,10,28),V(0,1.405,0),o.collar||o.top2||o.top,2,[PI/2,0,0]);
  // --- arms, mitten hands
  for(const s of[-1,1]){const u=s<0?4:7,A=V(s*S,1.335,-.01),E=V(s*EL[0],EL[1],EL[2]),W=V(s*WR[0],WR[1],WR[2]),m=A.clone().lerp(E,o.sleeve??.72);
    T.cap(A,E,.056,.047,skin,u);T.cap(E,W,.048,.042,skin,u+1);if((o.sleeve??.72)>0){T.cap(A,m,.074,.082,o.arm||o.top,u,20);T.at(new THREE.TorusGeometry(.070,.014,8,22),m.clone().lerp(E,.10),o.collar||o.top2||o.top,u,[PI/2-.18,0,s*.52])}
    if(o.long){T.cap(E,E.clone().lerp(W,.8),.060,.058,o.arm||o.top,u+1)}
    const h=V(s*HAND.x,HAND.y+.025,HAND.z-.005);T.at(sphere(),h,skin,u+2,[0,0,s*.4],[.062,.070,.055]);T.cap(h.clone().add(V(-s*.03,.02,.03)),h.clone().add(V(-s*.045,-.012,.062)),.022,.020,skin,u+2,10);if(o.band&&s>0)T.at(new THREE.TorusGeometry(.047,.014,8,20),W,o.band,u+1,[PI/2,0,s*.4])}
  // --- legs, big shoes
  const lx=.088;for(const s of[-1,1]){const u=s<0?10:13,H=V(s*lx,.86,0),K=V(s*.082,.66,.005),F=V(s*.079,.44,-.01);T.cap(K,F,.052,.045,o.sock&&!o.longyi?skin:o.pants==='long'?o.bottom:skin,u+1);
    if(!o.longyi){T.cap(H,K,.098,.088,o.bottom,u);if(o.pants==='long')T.cap(K,V(F.x,.49,-.005),.086,.074,o.bottom,u+1);else T.at(new THREE.CylinderGeometry(.091,.099,.07,22),V(K.x,.645,.005),o.cuff||o.bottom,u)}else T.cap(H,K,.07,.06,skin,u);
    if(o.sock)T.at(new THREE.CylinderGeometry(.054,.052,.075,18),V(F.x,.475,-.008),o.sock,u+1);
    const f=u+2,z=.045,sh=sphere(1,24,14);{const p=sh.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<-.35)p.setY(i,-.35);sh.computeVertexNormals()}
    T.at(sh,V(s*.086,.405,z),o.shoe,f,[0,s*.10,0],[.075,.068,.128]);T.at(new THREE.CylinderGeometry(1,1,1,28),V(s*.086,.374,z),o.sole||'#fff8ec',f,[0,s*.10,0],[.080,.028,.134]);if(!o.slide){T.at(sphere(1,16,10),V(s*.092,.398,z+.095),o.sole||'#fff8ec',f,[0,s*.1,0],[.052,.034,.040]);for(const q of[0,1])T.at(new THREE.CapsuleGeometry(.007,.055,4,8),V(s*.087,.462-q*.017,z+.018+q*.035),'#ffffff',f,[0,s*.1,PI/2])}else T.at(new THREE.TorusGeometry(.066,.022,8,20,PI),V(s*.088,.400,z+.045),o.slide,f,[0,s*.1,0])}
  if(o.longyi){const[c1,c2,c3]=o.longyi,g=new THREE.CylinderGeometry(.176*w+b*.7,.205*w+b*.4,.44,44,16,true);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(x,z),k=1+.035*sin(a*8)*ss(.1,-.2,y)+.10*Math.exp(-((a/.28)**2));p.setXYZ(i,x*k,y,z*k*.90)}g.computeVertexNormals();T.at(g,V(0,.70,0),v=>v.y<.525?c2:v.y<.56?c3:v.y>.60&&v.y<.62?c2:c1,skirtW)}
  // --- head
  const hd=sphere(1,56,40);{const p=hd.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();v.copy(onHead(v));p.setXYZ(i,v.x,v.y,v.z)}hd.computeVertexNormals()}
  T.add(hd,skin,3);for(const s of[-1,1]){T.at(sphere(),V(s*.305,1.69,-.005),skin,3,[0,s*.35,0],[.035,.055,.045]);T.at(sphere(1,12,8),V(s*.325,1.69,.012),shade,3,[0,s*.35,0],[.016,.032,.026])}
  T.cap(V(0,1.36,0),V(0,1.46,0),.060,.060,skin,2);
  // face
  const ey=1.700,ex=.112,E=o.eye||'dot';
  for(const s of[-1,1]){if(E==='happy'){T.line([-1,-.5,0,.5,1].map(t=>face(s*ex+t*.042,ey+.032*(1-t*t)-.012,.006)[0]),.0105,DARK,3)}else{T.on(sphere(1,24,16),s*ex,ey,.001,'#ffffff',[.060,.070,.017]);T.on(sphere(1,22,14),s*(ex-.008)+(o.look||0),ey-(E==='sleepy'?.012:0),.011,o.iris||'#5a2f18',[.041,.051,.011]);T.on(sphere(1,18,12),s*(ex-.008)+(o.look||0),ey-(E==='sleepy'?.012:0),.017,'#140c12',[.029,.038,.008]);T.on(sphere(1,12,8),s*(ex-.008)-.012+(o.look||0),ey+.018,.0245,'#ffffff',[.0125,.0145,.004]);T.on(sphere(1,8,6),s*(ex-.008)+.013+(o.look||0),ey-.017,.0235,'#ffffff',[.006,.007,.003]);
      if(E==='sleepy'||E==='mean')T.on(new THREE.SphereGeometry(1,24,12,0,TAU,0,PI/2),s*ex,ey+(E==='mean'?.022:.004),.004,shade,[.067,.074,.030],E==='mean'?s*.30:0);
      if(o.lash)for(const q of[0,1])T.line([face(s*(ex+.045),ey+.040-q*.022,.010)[0],face(s*(ex+.078),ey+.062-q*.030,.008)[0]],.006,DARK,3)}
    if(!o.noBrow)T.on(new THREE.CapsuleGeometry(.012,.055,5,10),s*ex,ey+.104+(o.brow||0),.004,o.hairC||'#241618',[1,1,.7],PI/2+s*(E==='mean'?.42:o.tilt??-.12));
    if(o.thanaka)T.on(sphere(1,24,12),s*.178,1.612,-.002,'#f7dc93',[.046,.040,.009]);else T.on(sphere(1,20,12),s*.180,1.618,-.002,o.blush||'#f0866a',[.038,.026,.007])}
  T.on(sphere(1,18,12),0,1.655,.004,shade,[.024,.019,.020]);
  const my=1.590,mo=o.mouth||'smile';
  if(mo==='smile')T.line([-1,-.5,0,.5,1].map(t=>face(t*.045,my+.018*t*t,.005)[0]),.0085,'#6b2226',3);
  if(mo==='flat')T.line([-1,0,1].map(t=>face(t*.036+.012,my+t*.008,.005)[0]),.0085,'#6b2226',3);
  if(mo==='sad')T.line([-1,-.5,0,.5,1].map(t=>face(t*.036,my-.018*t*t+.005,.005)[0]),.0085,'#6b2226',3);
  if(mo==='grin'){const sh=new THREE.Shape();sh.moveTo(-1,.35);sh.quadraticCurveTo(0,.05,1,.35);sh.quadraticCurveTo(.75,-1,0,-1);sh.quadraticCurveTo(-.75,-1,-1,.35);const g=new THREE.ExtrudeGeometry(sh,{depth:.25,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:14});T.on(g,0,my+.010,-.004,'#6e1420',[.064,.052,.03]);T.on(sphere(1,18,10),0,my+.016,.010,'#ffffff',[.044,.011,.006]);T.on(sphere(1,14,10),0,my-.024,.009,'#f0626e',[.026,.013,.005])}
  if(mo==='betel'){T.on(sphere(1,24,14),0,my,.004,'#a5101c',[.060,.030,.016]);T.line([-1,0,1].map(t=>face(t*.044,my+.004*t*t,.020)[0]),.006,'#4a060c',3);T.on(sphere(1,12,8),.040,my-.034,.004,'#a5101c',[.009,.022,.007]);T.on(sphere(1,28,18),.168,1.610,-.004,skin,[.082,.074,.070])}
  if(mo==='shout'){T.on(sphere(1,24,14),0,my-.004,.002,'#6e1420',[.046,.052,.014]);T.on(sphere(1,16,10),0,my-.026,.012,'#f0626e',[.028,.018,.007]);T.on(sphere(1,16,10),0,my+.031,.011,'#ffffff',[.028,.009,.006])}
  if(o.stache)for(const s of[-1,1])T.on(sphere(1,18,10),s*.034,1.628,.006,o.hairC||'#241618',[.040,.015,.014],s*-.25);
  if(o.wrinkle)for(const s of[-1,1])T.line([0,1].map(t=>face(s*(.182+t*.03),ey-.010-t*.020,.003)[0]),.004,shade,3);
  // --- hair: one chunky shell plus sculpted locks
  const hc=o.hairC||'#241618',hi=new THREE.Color(hc).lerp(new THREE.Color('#ffffff'),.10).getStyle();
  const shell=(col,line,k=1.075)=>{const g=sphere(1,56,40),p=g.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const a=Math.atan2(v.x,v.z),q=onHead(v),e=ss(-.018,.022,q.y-line(abs(a),a));v.copy(onHead(v,.90+(k-.90)*e));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();T.add(g,col,3)};
  const lock=(a,b,r1,r2,c=hc)=>T.cap(V(...a),V(...b),r1,r2,c,3,14);
  const line0=a=>1.845-.145*ss(.75,1.45,a)-.17*ss(1.7,2.6,a);
  if(o.hair==='tousle'){shell(hc,line0);for(const[x,y,z,X,Y,Z,r]of[[-.16,1.90,.17,-.25,1.86,.27,.062],[-.06,1.93,.20,-.10,1.87,.31,.066],[.05,1.94,.20,.07,1.88,.315,.064],[.15,1.91,.17,.23,1.87,.28,.058],[-.12,1.98,.02,-.20,2.10,.03,.070],[.02,2.00,.02,.02,2.15,.05,.078],[.14,1.98,.0,.23,2.09,.01,.068],[-.06,1.98,-.12,-.11,2.09,-.17,.070],[.09,1.97,-.13,.15,2.07,-.20,.068],[-.24,1.86,-.05,-.33,1.92,-.06,.060],[.24,1.86,-.05,.33,1.91,-.07,.060],[0,1.75,-.25,0,1.66,-.32,.070],[-.14,1.78,-.22,-.19,1.68,-.28,.062],[.14,1.78,-.22,.19,1.68,-.28,.062]])lock([x,y,z],[X,Y,Z],r,r*.30)}
  if(o.hair==='crew')shell(hc,a=>line0(a)+.035,1.035);
  if(o.hair==='side'){shell(hc,line0);lock([.13,1.955,.16],[-.10,1.945,.215],.066,.058);lock([-.10,1.945,.215],[-.225,1.85,.20],.056,.022)}
  if(o.hair==='hawk'){shell('#2b2036',a=>line0(a)+.02,1.03);for(let i=0;i<7;i++){const t=i/6,a=.55-t*2.5,y=sin(a+PI/2),z=sin(a),q=onHead(V(0,cos(a*.92),sin(a*.92)).normalize(),.98),d=V(0,cos(a*.92),sin(a*.92)*.8+(-.15)).normalize();T.cap(q,q.clone().addScaledVector(d,.24-.08*abs(t-.4)),.062,.026,i%2?o.hawk2:o.hawk,3,14)}}
  if(o.hair==='bun'||o.hair==='tail'||o.hair==='bob'){shell(hc,a=>line0(a)-.02*ss(.9,1.5,a));lock([.10,1.955,.16],[-.17,1.905,.205],.060,.040);lock([-.17,1.905,.205],[-.29,1.76,.10],.040,.022);lock([.12,1.955,.15],[.27,1.80,.13],.055,.026);
    if(o.hair==='bun'){T.at(sphere(),V(0,2.045,-.07),hc,3,[0,0,0],[.115,.095,.110]);T.at(new THREE.TorusGeometry(.080,.020,8,24),V(0,1.985,-.055),o.tie||hi,3,[PI/2-.15,0,0])}
    if(o.hair==='tail'){lock([0,1.90,-.24],[0,1.88,-.38],.062,.085);lock([0,1.88,-.38],[.01,1.62,-.43],.085,.030);T.at(new THREE.TorusGeometry(.066,.018,8,20),V(0,1.895,-.30),o.tie||'#ff4f86',3)}
    if(o.hair==='bob')for(const s of[-1,1])lock([s*.29,1.78,-.04],[s*.285,1.57,.02],.070,.055)}
  if(o.flower){const c=o.flower;for(let i=0;i<5;i++){const t=i/5*TAU;T.at(sphere(1,12,8),V(.265+cos(t)*.012,1.885+sin(t)*.045,.10+cos(t)*.045),c,3,[0,0,0],[.022,.030,.030])}T.at(sphere(1,12,8),V(.285,1.885,.10),'#c4540a',3,[0,0,0],.018)}
  // --- signature kit
  const K=o.kit;
  if(K==='hero'){// goggles pushed up into the hair, Shan bag
    for(const s of[-1,1]){const q=V(s*.092,1.925,.262);T.at(new THREE.CylinderGeometry(.080,.086,.058,28),q,'#d3202f',3,[PI/2-.42,0,0]);T.at(new THREE.TorusGeometry(.076,.014,10,28),q.clone().add(V(0,.013,.029)),'#ffffff',3,[-.42,0,0]);T.at(sphere(1,24,12),q.clone().add(V(0,.010,.020)),'#38d6e8',3,[-.42,0,0],[.068,.068,.030]);T.at(sphere(1,10,8),q.clone().add(V(-.024,.045,.040)),'#ffffff',3,[-.42,0,.6],[.020,.010,.006])}
    const st=[];for(let i=0;i<=20;i++){const a=.55+i/20*(TAU-1.1),q=onHead(V(sin(a),.62,cos(a)).normalize(),1.10);st.push(q)}T.line(st,.017,'#7d1220',3);
    const A=[[.12,1.40,.02],[.125,1.30,.150],[.15,1.12,.165],[.20,.95,.09],[.225,.87,.02]],B=[[.12,1.40,.02],[.125,1.30,-.135],[.15,1.12,-.150],[.20,.95,-.09],[.225,.87,.02]];for(const L of[A,B])T.line(L.map(p=>V(...p)),.017,'#c81e2f',2);
    T.at(new THREE.BoxGeometry(.075,.21,.22,1,1,1),V(.250,.775,.02),'#c81e2f',0);for(let i=0;i<4;i++)T.at(new THREE.BoxGeometry(.081,.018,.226),V(.250,.705+i*.048,.02),['#ffc21a','#ffffff','#19a08a','#ffc21a'][i],0);for(let i=0;i<6;i++)T.cap(V(.250,.67,-.07+i*.036),V(.250,.625,-.07+i*.036),.010,.007,i%2?'#ffc21a':'#c81e2f',0,8)}
  if(K==='litter'){// bucket hat, headphones, phone
    const c=o.hat||'#ff4f93',g=new THREE.LatheGeometry([[.0001,2.045],[.15,2.040],[.235,2.005],[.285,1.93],[.318,1.850],[.420,1.785],[.424,1.772],[.318,1.828]].map(p=>new THREE.Vector2(...p)),44);T.add(g,v=>v.y>1.855&&v.y<1.895?'#ffffff':c,3);
    T.line(Array.from({length:13},(_,i)=>{const a=-PI/2+i/12*PI;return V(sin(a)*.345,1.72+cos(a)*.355,-.03)}),.022,'#2b2f55',3);for(const s of[-1,1]){T.at(new THREE.CylinderGeometry(.078,.078,.058,26),V(s*.340,1.69,-.005),'#2b2f55',3,[0,0,PI/2]);T.at(new THREE.CylinderGeometry(.050,.050,.066,22),V(s*.342,1.69,-.005),o.phones||'#35d3e6',3,[0,0,PI/2])}
    T.at(new THREE.BoxGeometry(.095,.18,.018),V(-HAND.x,HAND.y,HAND.z+.065),'#22263f',6);T.at(new THREE.BoxGeometry(.080,.155,.006),V(-HAND.x,HAND.y,HAND.z+.053),'#9ff0ff',6)}
  if(K==='betel'){// towel round the neck, betel packet
    const t=[];for(let i=0;i<=16;i++){const a=.45+i/16*(TAU-.9);t.push(V(sin(a)*.125,1.395-.02*cos(a),cos(a)*.115))}T.line(t,.036,'#f7f0dc',2);for(const s of[-1,1]){T.cap(V(s*.060,1.375,.110),V(s*.095,1.13,.190+b*.6),.036,.040,'#f7f0dc',2);T.at(new THREE.TorusGeometry(.036,.010,6,18),V(s*.090,1.165,.183+b*.6),'#d3202f',2,[PI/2-.25,0,0])}
    T.at(sphere(),V(HAND.x,HAND.y,HAND.z+.075),'#4f9e33',9,[0,0,0],[.055,.050,.042]);T.at(new THREE.ConeGeometry(.045,.085,12),V(HAND.x,HAND.y+.065,HAND.z+.075),'#8fd04a',9);T.at(new THREE.TorusGeometry(.036,.010,6,16),V(HAND.x,HAND.y+.032,HAND.z+.075),'#ffd23c',9,[PI/2,0,0])}
  if(K==='sound'){// one-piece visor, chain
    const g=new THREE.CylinderGeometry(.318,.318,.105,40,1,true,-.98,1.96),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),q=onHead(V(sin(a),-.035,cos(a)).normalize(),1.075);p.setXYZ(i,q.x,ey+p.getY(i)*(1-.35*abs(a)),q.z)}g.computeVertexNormals();T.add(g,v=>new THREE.Color('#ff3fb4').lerp(new THREE.Color('#ffc21a'),ss(-.25,.25,v.x)).getStyle(),3);for(const y of[-1,1])T.line(Array.from({length:13},(_,i)=>{const a=(i/12-.5)*1.96,q=onHead(V(sin(a),-.035,cos(a)).normalize(),1.08);return V(q.x,ey+y*.053*(1-.35*abs(a)),q.z)}),.010,'#17152a',3);for(const s of[-1,1])T.line([V(s*.27,ey,.17),V(s*.325,ey,.04),V(s*.32,ey,-.02)],.013,'#17152a',3);
    for(let i=0;i<24;i++){const a=i/24*TAU,f=cos(a);T.at(sphere(1,10,8),V(sin(a)*.125,1.385-(f>0?f*.19:0),f>0?.115+.050*sin(f*2.4):f*.105),'#ffc21a',2,[0,0,0],.020)}T.at(new THREE.CylinderGeometry(.050,.050,.020,24),V(0,1.165,.168),'#ffd95a',2,[PI/2,0,0]);T.on(sphere(1,8,6),0,1.5,0,skin,[.001,.001,.001]);T.at(sphere(1,14,10),V(-.327,1.645,.0),'#ffc21a',3,[0,0,0],.017)}
  if(K==='shawl')for(const s of[-1,1])T.line([V(s*.05,1.415,-.09),V(s*.15,1.395,-.01),V(s*.135,1.25,.150),V(s*.12,1.02,.178),V(s*.125,.80,.185)],.030,o.kitC,torsoW);
  if(K==='apron'){const g=new THREE.CylinderGeometry(.186,.205,.36,24,4,true,-.85,1.7);T.at(g,V(0,.93,.004),o.kitC,torsoW,[0,0,0],[1.02,1,.90])}
  return T.geo()}

const SK=['#e0a673','#cf8f5a','#b87546','#d99a63'];
export const CAST={
  hero:{skin:SK[3],hair:'tousle',hairC:'#2a1a1c',mouth:'grin',top:'#ffb81c',top2:'#fff3d6',collar:'#0b8f8a',bottom:'#0f7a74',cuff:'#0a5651',shoe:'#e0303c',sock:'#ffffff',band:'#e0303c',kit:'hero',thanaka:1,iris:'#6a3a1c'},
  litter:{skin:SK[0],hair:'crew',eye:'sleepy',look:-.014,mouth:'flat',top:'#fdfaf2',top2:'#2f8df0',stripe:v=>v.y>1.06&&v.y<1.14,sleeve:.95,bottom:'#3b63b5',cuff:'#88a8e4',shoe:SK[0],slide:'#ff4f93',sole:'#ff4f93',kit:'litter'},
  betel:{skin:SK[2],hair:'crew',eye:'mean',mouth:'betel',stache:1,belly:.075,top:'#6aa83a',top2:'#6aa83a',collar:'#3f7424',sleeve:.42,longyi:['#7a1c2c','#4a0c18','#f0b23a'],shoe:SK[2],slide:'#5b3a24',sole:'#3a2416',kit:'betel'},
  sound:{skin:SK[1],hair:'hawk',hawk:'#19e3f2',hawk2:'#ff3fb4',mouth:'grin',noBrow:1,w:.94,top:'#221c3d',top2:'#ff3fb4',hem:'#ff3fb4',sleeve:.18,bottom:'#5b2a9c',pants:'long',shoe:'#19e3f2',sole:'#ffffff',band:'#ffc21a',kit:'sound'},
  aunt:{skin:SK[0],hair:'bun',tie:'#ff4f86',flower:'#ffc414',lash:1,thanaka:1,top:'#19a7b8',collar:'#0d7a88',longyi:['#8a2a6e','#ffc83d','#ffffff'],shoe:SK[0],slide:'#c01746',sole:'#7a1524'},
  girl:{skin:SK[3],hair:'tail',flower:'#ffc414',lash:1,thanaka:1,top:'#ff7a59',top2:'#ffd9a8',stripe:v=>v.y%.10<.045,bottom:'#7a4fc0',shoe:'#ffffff',sole:'#ffc83d',sock:'#ffd9a8'},
  man:{skin:SK[2],hair:'side',top:'#e9eef5',collar:'#2f5f9f',mouth:'smile',longyi:['#24508a','#12305c','#a8c8f0'],shoe:SK[2],slide:'#3a2416',sole:'#2a1a10',thanaka:1},
  uncle:{skin:SK[1],hair:'side',hairC:'#a7a29c',stache:1,wrinkle:1,belly:.035,top:'#f4e6c4',collar:'#b98a3c',long:1,sleeve:1,longyi:['#6a3a1c','#3d1d0a','#e0b060'],shoe:SK[1],slide:'#5b3a24',sole:'#3a2416'},
  gran:{skin:SK[1],hair:'bun',hairC:'#cfcac4',tie:'#8a5a34',wrinkle:1,eye:'dot',mouth:'sad',tilt:-.45,top:'#fff6e4',collar:'#d8b070',long:1,sleeve:1,longyi:['#7a4a2a','#4a2814','#ffd890'],shoe:SK[1],slide:'#7a1524',sole:'#4a0c14',kit:'shawl',kitC:'#b5713c'},
  cook:{skin:SK[0],hair:'bob',thanaka:1,eye:'happy',mouth:'smile',top:'#d8354a',collar:'#ffffff',longyi:['#0b7d6f','#ffd257','#ffffff'],shoe:SK[0],slide:'#c01746',sole:'#7a1524',kit:'apron',kitC:'#fff6e4'},
};
const vary=(k,o)=>({...CAST[k],...o});
CAST.litterB=vary('litter',{skin:SK[2],shoe:SK[2],hat:'#35c4a0',phones:'#ffc21a',top:'#ffd95a',top2:'#ff7a3c',bottom:'#4a4f6e',cuff:'#8a90b5',slide:'#35c4a0',sole:'#35c4a0'});
CAST.betelB=vary('betel',{skin:SK[1],shoe:SK[1],top:'#e0783a',top2:'#e0783a',collar:'#a04a18',longyi:['#234a86','#122b56','#a8c8f0'],hair:'side'});
// caught people get a new face: a gasp in the net, a grin once the habit has flown off
for(const k of['litter','litterB','betel','betelB']){CAST[k+'Oh']=vary(k,{eye:'dot',mouth:k[0]==='b'?'betel':'shout',brow:.02});CAST[k+'Ok']=vary(k,{eye:'happy',mouth:'grin',bulge:0})}
CAST.auntX=vary('aunt',{mouth:'shout',eye:'dot',tilt:-.45});
export const buildCast=(names=Object.keys(CAST))=>{const r={};for(const k of names){if(k==='hero'){r.hero={cloth:toy(CAST[k],.85)};continue}r[k+'|1']={body:toy(CAST[k],.8)};r[k+'|0']=r[k+'|2']={body:toy(CAST[k],.42)}}return r};
// chest and back badge
export function badge(){const T=[];const g=new THREE.BufferGeometry(),P=[],U=[],I=[],n=16;for(const f of[1,-1])for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n-.5,v=j/n-.5,a=u*1.55,y=1.13+v*.25,r=.186;P.push(sin(a)*r*f*1.01,y,cos(a)*r*(f>0?.84:.78)*f*1.03+f*.002);U.push(i/n,j/n)}for(const b of[0,(n+1)*(n+1)])for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=b+j*(n+1)+i;I.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const c=P.length/3,si=new Uint8Array(c*4),sw=new Uint8Array(c*4);for(let i=0;i<c;i++){const y=P[i*3+1],a=ss(1.08,1.24,y);si[i*4]=2;si[i*4+1]=1;sw[i*4]=Math.round(a*255);sw[i*4+1]=255-sw[i*4]}g.setAttribute('sI',new THREE.BufferAttribute(si,4));g.setAttribute('sW',new THREE.BufferAttribute(sw,4,true));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(c*3).fill(1),3));return g}
export const badgeTex=()=>canvasTex(512,512,g=>{g.clearRect(0,0,512,512);const X=256,Y=236;g.fillStyle='#fff8e4';g.beginPath();g.arc(X,Y,212,0,7);g.fill();g.lineWidth=26;g.strokeStyle='#0b8f8a';g.stroke();for(const s of[-1,1]){g.fillStyle='#0b8f8a';g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+s*36,Y-150,X+s*184,Y-140,X+s*156,Y-34);g.bezierCurveTo(X+s*130,Y+16,X+s*60,Y+10,X,Y);g.fill();g.fillStyle='#ff4f86';g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+s*80,Y+8,X+s*132,Y+30,X+s*96,Y+76);g.bezierCurveTo(X+s*58,Y+104,X+s*20,Y+60,X,Y);g.fill()}g.fillStyle='#23252e';g.beginPath();g.ellipse(X,Y-4,12,70,0,0,7);g.fill();g.font=`900 104px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=30;g.strokeStyle='#0b5651';g.strokeText('စည်းကမ်း',X,418,470);g.fillStyle='#ffd95a';g.fillText('စည်းကမ်း',X,418,470)},false);
