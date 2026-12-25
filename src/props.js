import * as THREE from 'three';
import {V,rnd,rr,pick,Batch,canvasTex,FONT} from './kit.js';
const SKIN=['#c98a5e','#b9774c','#d79b6e','#a8683f'], HAIR='#231815', CREAM='#f6e3b0';
const SHIRT=['#ff5a5f','#ffb400','#14b8a6','#ffffff','#ff7ab8','#4f7cff','#8bd346','#ff8a3c','#fff1c9'];
const LONG=['#7b2d8b','#0d6e6e','#b3202c','#1f4e9e','#2e7d32','#c2410c','#8a1c4a'];
const sph=(r,a=10,b=8)=>new THREE.SphereGeometry(r,a,b);
// origin at feet, facing +z
export function person({pose='cheer',fem=false,skin=pick(SKIN),shirt=pick(SHIRT),longyi=pick(LONG),shades=false,uniform=false,detail=false}={}){
  const b=new Batch(),d=detail?2:1;
  const pts=[[.2,0.1],[.235,.3],[.245,.55],[.2,.8],[.19,.86]].map(p=>new THREE.Vector2(p[0],p[1]));
  b.at(new THREE.LatheGeometry(pts,12*d),0,0,0,longyi,0,0,0,[1,1,.78]);
  for(const [y,r] of fem?[[.16,.222],[.24,.236]]:[[.4,.247]]) b.at(new THREE.CylinderGeometry(r,r-.004,.035,12*d,1,true),0,y,0,'#ffe08a',0,0,0,[1,1,.8]);
  if(!fem)b.at(sph(.07),0,.83,.13,longyi,0,0,0,[1.2,.8,.6]);
  for(const s of[-1,1]){b.at(sph(.075,8,6),s*.09,.05,.05,skin,0,0,0,[.85,.6,1.5]);b.at(new THREE.BoxGeometry(.11,.03,.24),s*.09,.015,.05,'#5b2b1a');}
  const tor=[[.0,.8],[.19,.82],[.215,1.0],[.225,1.16],[.17,1.27],[.07,1.31]].map(p=>new THREE.Vector2(p[0],p[1]));
  b.at(new THREE.LatheGeometry(tor,12*d),0,0,0,shirt,0,0,0,[1,1,.74]);
  b.limb(V(0,1.26,0),V(0,1.36,0),.065,.065,skin);
  // head
  const hy=1.55; b.at(sph(.235,14*d,12*d),0,hy,0,skin,0,0,0,[1,.98,.95]);
  b.at(new THREE.SphereGeometry(.25,14*d,8*d,0,Math.PI*2,0,Math.PI*.52),0,hy+.025,-.03,HAIR,-.38);
  if(fem){b.at(sph(.12,10,8),0,hy+.2,-.17,HAIR);b.at(sph(.17,10,8),0,hy-.1,-.12,HAIR,0,0,0,[1.1,1.3,.7]);
    for(let i=0;i<7;i++){const a=i/7*6.28;b.at(sph(.045,6,5),Math.cos(a)*.1+.06,hy+.23+Math.sin(a)*.05,-.09+Math.sin(a)*.09,i%2?'#ffc20e':'#ffdd3c');}}
  else{b.at(sph(.09,8,6),.06,hy+.2,.08,HAIR,0,0,0,[1.6,.6,1]);}
  for(const s of[-1,1]){
    b.at(sph(.05,8,6),s*.235,hy-.02,0,skin,0,0,0,[.5,1,.8]);
    b.at(new THREE.CylinderGeometry(.058,.058,.012,12),s*.125,hy-.055,.182,CREAM,Math.PI/2-.1,0,-s*.55);
    if(!shades){b.at(sph(.03,8,6),s*.082,hy+.025,.212,'#1c1210',0,0,0,[.85,1.2,.5]);b.at(sph(.009,5,4),s*.082+.01,hy+.04,.228,'#ffffff');
      b.at(new THREE.BoxGeometry(.06,.012,.02),s*.085,hy+.088,.205,HAIR,0,0,s*.15);}
  }
  if(shades){for(const s of[-1,1])b.at(new THREE.BoxGeometry(.13,.075,.03),s*.078,hy+.03,.215,'#16181d',0,s*.25);b.at(new THREE.BoxGeometry(.44,.02,.02),0,hy+.055,.2,'#ff3d7f');}
  // open grin
  b.at(new THREE.CylinderGeometry(.055,.055,.02,12,1,false,-Math.PI/2,Math.PI),0,hy-.075,.205,'#7a1f1f',Math.PI/2+.12,0,0,[1,1,.8]);
  b.at(new THREE.BoxGeometry(.075,.016,.01),0,hy-.082,.222,'#ffffff');
  b.at(sph(.025,6,5),0,hy-.02,.228,skin);
  const sh=s=>V(s*.2,1.2,0);
  const arm=(s,e,h)=>{b.limb(sh(s),e,.068,.058,shirt);b.limb(e,h,.05,.042,skin);b.at(sph(.06,8,6),h.x,h.y,h.z,skin);};
  if(pose==='cheer'){arm(-1,V(-.4,1.38,.05),V(-.36,1.72,.08));arm(1,V(.42,1.36,.05),V(.42,1.72,.02));}
  if(pose==='throw'){arm(-1,V(-.33,1.08,.2),V(-.18,1.15,.46));arm(1,V(.3,1.18,.26),V(.16,1.25,.52));
    b.at(new THREE.SphereGeometry(.17,12,6,0,6.3,Math.PI/2,Math.PI/2),0,1.3,.56,'#d7dee6',.5);b.at(new THREE.CircleGeometry(.155,12),0,1.3,.56,'#6fd8ff',-Math.PI/2+.5);}
  if(pose==='gun'){arm(-1,V(-.27,1.02,.24),V(-.02,1.14,.56));arm(1,V(.3,1.0,.12),V(.1,1.1,.34));
    b.at(new THREE.BoxGeometry(.1,.14,.5),.05,1.18,.5,'#ff6a00');b.at(new THREE.CylinderGeometry(.08,.08,.3,10),.05,1.32,.42,'#39d4ff',Math.PI/2);b.at(new THREE.CylinderGeometry(.03,.04,.2,8),.05,1.2,.82,'#ffe14a',Math.PI/2);b.at(new THREE.BoxGeometry(.07,.17,.08),.05,1.06,.34,'#1fae62',.25);}
  if(pose==='hose'){arm(-1,V(-.3,1.02,.22),V(-.02,1.08,.55));arm(1,V(.3,1.0,.1),V(.06,1.0,.34));
    b.limb(V(.05,.98,.2),V(0,1.14,.82),.04,.035,'#2f7df6');b.limb(V(0,1.14,.8),V(0,1.18,.95),.05,.03,'#ffd54a');b.limb(V(.05,.98,.2),V(.22,.4,.12),.04,.04,'#2f7df6');}
  if(pose==='dance'){arm(-1,V(-.44,1.22,.1),V(-.56,1.48,.2));arm(1,V(.42,1.06,.14),V(.6,1.0,.34));}
  if(pose==='dance2'){arm(1,V(.44,1.22,.1),V(.56,1.48,.2));arm(-1,V(-.42,1.06,.14),V(-.6,1.0,.34));}
  if(pose==='drive'){arm(-1,V(-.24,1.0,.2),V(-.14,1.08,.45));arm(1,V(.24,1.0,.2),V(.14,1.08,.45));}
  if(fem&&(uniform||detail)){b.at(new THREE.TorusGeometry(.17,.028,6,14),0,1.22,.05,'#ffc20e',1.25);}
  return b.geo();
}
const wheel=(b,x,y,z,r=.42)=>{b.at(new THREE.CylinderGeometry(r,r,.3,16),x,y,z,'#23252b',0,0,Math.PI/2);b.at(new THREE.CylinderGeometry(r*.55,r*.55,.32,12),x,y,z,'#d9dde2',0,0,Math.PI/2);};
// vehicles face +z. returns {body, glass, deckY}
export function pickup(color){
  const b=new Batch(),g=new Batch(); const s=new THREE.Shape();
  s.moveTo(-2.55,.5);s.lineTo(2.35,.5);s.quadraticCurveTo(2.62,.55,2.6,.8);s.lineTo(2.55,1.1);s.quadraticCurveTo(2.5,1.24,2.2,1.28);s.lineTo(1.15,1.36);s.lineTo(-.55,1.36);s.lineTo(-.55,1.0);s.lineTo(-2.55,1.0);s.closePath();
  const ex=(sh,w,bev)=>{const q=new THREE.ExtrudeGeometry(sh,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:6});q.translate(0,0,-(w-bev*2)/2);q.rotateY(-Math.PI/2);return q;};
  b.at(ex(s,1.9,.07),0,0,0,color);
  const c=new THREE.Shape();c.moveTo(-.55,1.34);c.lineTo(1.15,1.34);c.lineTo(.5,2.0);c.quadraticCurveTo(.42,2.05,.3,2.05);c.lineTo(-.42,2.05);c.quadraticCurveTo(-.55,2.05,-.55,1.9);c.closePath();
  g.at(ex(c,1.6,.05),0,0,0,'#2b4a5c'); b.at(new THREE.BoxGeometry(1.6,.09,1.05),0,2.1,-.06,color);
  for(const x of[-.79,.79]){b.limb(V(x,1.34,1.18),V(x,2.06,.44),.045,.045,color);b.limb(V(x,1.34,.16),V(x,2.06,.1),.04,.04,color);b.limb(V(x,1.34,-.55),V(x,2.06,-.55),.05,.05,color);b.box(x*1.05,1.42,.95,.16,.14,.1,'#23252b');}
  for(const x of[-.93,.93]){b.box(x,1.16,-1.55,.09,.5,2.05,color);b.box(x,1.43,-1.55,.13,.06,2.1,'#f4f4f4');}
  b.box(0,1.16,-2.6,1.9,.5,.09,color);b.box(0,.92,-1.55,1.8,.06,2,'#3b3d42');
  b.box(0,.62,2.66,1.95,.22,.14,'#e9ecef');b.box(0,.62,-2.68,1.95,.18,.12,'#e9ecef');b.box(0,.95,2.63,1.0,.24,.06,'#2a2d33');
  for(const x of[-.7,.7]){b.box(x,.97,2.6,.34,.22,.1,'#fff6d6');b.box(x*1.2,1.05,-2.66,.16,.28,.05,'#e02b2b');}
  b.box(0,.62,2.75,.5,.14,.03,'#ffffff');
  for(const x of[-.86,.86])for(const z of[1.62,-1.62])wheel(b,x,.44,z);
  // roll bar with padauk garland, water drum
  for(const x of[-.85,.85])b.limb(V(x,1.4,-.72),V(x,2.55,-.72),.04,.04,'#f4f4f4'); b.limb(V(-.85,2.55,-.72),V(.85,2.55,-.72),.04,.04,'#f4f4f4');
  for(let i=0;i<16;i++){const t=i/15;b.at(sph(rr(.07,.11),6,5),-.85+1.7*t,2.55-.22*Math.sin(t*Math.PI*2)**2,-.68,i%3?'#ffc414':'#5aa63a');}
  for(let i=0;i<9;i++)b.at(sph(.08,6,5),-.6+i*.15,1.24-.1*Math.sin(i/8*3.14),2.62,i%3?'#ffc414':'#ff6fa8');
  b.at(new THREE.CylinderGeometry(.32,.3,.72,14),0,1.3,-1.2,'#1f6fe0');b.at(new THREE.CylinderGeometry(.33,.33,.05,14),0,1.5,-1.2,'#185ab8');b.at(new THREE.CircleGeometry(.29,14),0,1.665,-1.2,'#8be6ff',-Math.PI/2);
  // panel gaps, handles, grille, plate, tyres
  for(const x of[-.965,.965]){for(const z of[1.13,.2,-.56])b.box(x,1.0,z,.012,.66,.018,'#2a1a1a');b.box(x,.72,.3,.012,.014,1.7,'#2a1a1a');for(const z of[.36,-.4])b.box(x*1.012,1.2,z,.03,.045,.17,'#e8ebef');b.box(x,.56,0,.05,.09,2.2,'#26282d');for(const z of[1.62,-1.62])b.at(new THREE.TorusGeometry(.5,.06,6,18,Math.PI),x,.46,z,'#1d1f23',0,Math.PI/2);b.box(x,1.24,-1.55,.014,.05,1.9,'#ffd23c');}
  for(let k=0;k<5;k++)b.box(0,.87+k*.045,2.668,.95,.018,.02,'#c7ccd3');b.box(0,1.3,1.75,1.3,.02,.02,'#2a1a1a');for(const x of[-.35,.3])b.limb(V(x,1.41,1.16),V(x+.3,1.62,.98),.012,.012,'#111214',4);
  for(const x of[-.86,.86])for(const z of[1.62,-1.62])for(let k=0;k<6;k++){const a=k*1.047;b.at(new THREE.SphereGeometry(.03,5,4),x+Math.sign(x)*.165,.44+Math.sin(a)*.14,z+Math.cos(a)*.14,'#5b616a');}
  b.box(0,.62,-2.75,.5,.14,.03,'#ffffff');b.box(0,1.18,-2.655,.7,.12,.02,'#2a1a1a');
  return {body:b.geo(),glass:g.geo()};
}
export function bus(color){
  const b=new Batch(),g=new Batch();
  const s=new THREE.Shape();s.moveTo(-5,.5);s.lineTo(4.9,.5);s.lineTo(5,1.5);s.lineTo(4.85,2.9);s.quadraticCurveTo(4.8,3.15,4.5,3.15);s.lineTo(-4.8,3.15);s.quadraticCurveTo(-5,3.15,-5,2.9);s.closePath();
  const q=new THREE.ExtrudeGeometry(s,{depth:2.2,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:3});q.translate(0,0,-1.1);q.rotateY(-Math.PI/2);b.at(q,0,0,0,color);
  b.box(0,1.2,0,2.5,.3,9.8,'#ffffff');
  for(const x of[-1.23,1.23])for(let i=0;i<7;i++)g.box(x,2.2,-4.1+i*1.3,.06,.95,1.12,'#26465a');
  g.box(0,2.15,5.06,2.1,1.25,.06,'#26465a',0);g.box(0,2.3,-5.1,1.9,.8,.06,'#26465a');
  b.box(0,2.98,5.02,1.5,.3,.12,'#1a1a1a');b.box(0,.6,5.1,2.4,.25,.1,'#33363c');
  for(const x of[-.9,.9])b.box(x,1.0,5.1,.36,.22,.08,'#fff6d6');
  for(const x of[-1.05,1.05])for(const z of[3.2,-3])wheel(b,x,.5,z,.5);
  for(const x of[-.95,.95]){b.box(x,1.15,-5.13,.2,.6,.06,'#d31f2b');b.box(x,.8,-5.13,.2,.14,.06,'#ffb300');}b.box(0,1.0,-5.14,.6,.18,.03,'#ffffff');b.box(0,1.55,-5.12,2.1,.1,.04,'#ffffff');b.box(0,.62,-5.15,2.4,.22,.1,'#2b2e34');for(let k=0;k<6;k++)b.box(0,1.1+k*.05,-5.13,1.0,.02,.03,'#16323a');b.box(0,2.92,-5.1,1.0,.24,.08,'#15171b');
  for(const x of[-1.235,1.235]){b.box(x,1.75,0,.03,.12,9.6,'#ffd23c');for(let k=0;k<7;k++)b.at(new THREE.SphereGeometry(.13,8,6),x,1.62-.12*Math.sin(k*3.14/1),-4.2+k*1.4,k%2?'#ff3d86':'#ffc414');}
  return {body:b.geo(),glass:g.geo()};
}
const ico=(r,d=2)=>{const g=new THREE.IcosahedronGeometry(r,d);const p=g.attributes.position;return g;};
export function tree(kind){
  const b=new Batch(); const H=kind==='palm'?8:rr(3.4,4.4);
  if(kind==='palm'){let a=V(0,0,0);for(let i=1;i<=5;i++){const n=V(Math.sin(i*.25)*.7,H*i/5,0);b.limb(a,n,.2-.015*i,.19-.015*i,i%2?'#9b7a55':'#8b6c49');a=n;}
    for(let i=0;i<11;i++){const t=i/11*6.283,g=new THREE.ConeGeometry(.42,3.4,4,3);g.translate(0,1.7,0);const p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k);p.setZ(k,p.getZ(k)*.15-y*y*.16);}g.computeVertexNormals();
      const m=new THREE.Matrix4().makeRotationY(t).multiply(new THREE.Matrix4().makeRotationX(-1.15)).setPosition(a);b.add(g,m,i%2?'#4ca64c':'#3c8f45');}return b.geo();}
  b.limb(V(0,0,0),V(.1,H*.6,0),.32,.22,'#7a563c');const top=V(.1,H*.6,0);
  for(let i=0;i<4;i++){const t=i*1.57+.4;b.limb(top,V(Math.cos(t)*1.5,H,Math.sin(t)*1.5),.16,.08,'#7a563c');}
  const G=['#3f9a4a','#55b04e','#6fbf52'],Y=['#ffc61a','#ffd84a','#f7b500'];
  for(let i=0;i<13;i++){const t=i*2.4,r=i<9?rr(1.2,2.2):rr(0,.9),y=H+(i<9?rr(-.4,.8):rr(1.2,1.9)),c=kind==='padauk'?(i%4===3?pick(G):pick(Y)):pick(G);
    b.at(ico(rr(1.0,1.45)),Math.cos(t)*r,y,Math.sin(t)*r,c,rnd()*3,rnd()*3,0,[1,.8,1]);}
  if(kind==='padauk')for(let i=0;i<46;i++){const t=rnd()*6.28,r=rr(.6,3.1);b.at(ico(rr(.14,.3),0),Math.cos(t)*r,H+1.5-r*.42+rr(-.2,.5),Math.sin(t)*r,pick(['#fff08a','#ffd21f','#ffe35c']));}
  return b.geo();
}
export function lathe8(pts,seg=8){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);const q=g.toNonIndexed();q.computeVertexNormals();return q;}
// Burmese tiered roof
export function pyatthat(b,x,y,z,w,d,tiers,roof,trim){
  let W=w,D=d;for(let i=0;i<tiers;i++){const h=.26*Math.min(w,d)*(1-.1*i);
    const g=new THREE.CylinderGeometry(.5,.92,1,4,1);g.rotateY(Math.PI/4);const q=g.toNonIndexed();q.computeVertexNormals();
    b.at(q,x,y+h/2,z,roof,0,0,0,[W*.86,h,D*.86]);b.box(x,y+.03*w,z,W*1.13,.05*Math.min(w,8),D*1.13,trim);
    for(const sx of[-1,1])for(const sz of[-1,1])b.at(new THREE.ConeGeometry(.05*Math.min(w,8),.2*Math.min(w,8),5),x+sx*W*.56,y+.12*Math.min(w,8),z+sz*D*.56,trim,sz*.4,0,-sx*.4);
    b.box(x,y+h+.06*w,z,W*.6,.14*w,D*.6,i%2?'#fff3d8':'#ffe9b8');y+=h+.1*w;W*=.7;D*=.7;}
  b.at(lathe8([[W*.5,0],[W*.32,w*.12],[W*.16,w*.22],[W*.1,w*.4],[0,w*.62]]),x,y,z,trim);b.at(sph(w*.03),x,y+w*.62,z,trim);
}
