// The hero's bicycle: turning wheels, pedals, handlebar and a litter basket. Also the riding pose.
import * as THREE from 'three';
import {V,Batch,clay} from './kit.js';
const {sin,cos,PI,min,max}=Math,TAU=PI*2,WR=.31,WB=.52,RED='#e23a3f',STEEL='#cfd4da',DK='#23252b';
const mat=()=>clay({roughness:.42,side:THREE.DoubleSide},.35);
function wheel(){const b=new Batch();b.at(new THREE.TorusGeometry(WR,.035,8,32),0,0,0,'#1c1d21',0,PI/2);b.at(new THREE.TorusGeometry(WR-.04,.012,6,32),0,0,0,'#fff2d6',0,PI/2);for(let i=0;i<10;i++){const a=i/10*TAU;b.limb(V(0,0,0),V(0,sin(a)*(WR-.04),cos(a)*(WR-.04)),.006,.006,STEEL,4)}b.at(new THREE.CylinderGeometry(.04,.04,.09,10),0,0,0,STEEL,0,0,PI/2);return b.mesh(mat())}
export class Bike{constructor(scene){const o=this.o=new THREE.Group(),b=new Batch(),L=(a,c,r,q)=>b.limb(V(...a),V(...c),r,r,q,8);
    const bb=[0,WR,-.04],seat=[0,.66,-.20],head=[0,.72,.33];L(bb,seat,.024,RED);L(bb,head,.028,RED);L([0,.60,-.17],[0,.66,.34],.024,RED);for(const s of[-1,1]){L([s*.05,WR,-WB],[s*.03,WR,-.04],.013,RED);L([s*.05,WR,-WB],[s*.02,.60,-.18],.013,RED)}
    b.at(new THREE.SphereGeometry(.12,16,10),0,.72,-.22,DK,0,0,0,[.85,.42,1.25]);
    b.at(new THREE.TorusGeometry(WR+.06,.02,6,18,PI*.75),0,WR,-WB,RED,0,PI/2,0,[1,1,1.9]);b.box(0,.70,-WB-.02,.24,.025,.34,STEEL);for(const s of[-1,1])L([s*.09,.70,-WB-.1],[s*.05,WR,-WB],.009,STEEL);b.at(new THREE.SphereGeometry(.035,10,8),0,.60,-WB-.33,'#ff3030');
    o.add(b.mesh(mat()));this.back=wheel();this.back.position.set(0,WR,-WB);o.add(this.back);
    // fork, bar and basket turn together about the head tube
    const f=this.fork=new THREE.Group(),c=new Batch(),K=(a,d,r,q)=>c.limb(V(...a),V(...d),r,r,q,8);f.position.set(0,0,.33);for(const s of[-1,1])K([s*.05,WR,WB-.33],[s*.05,.62,.03],.014,STEEL);c.box(0,.63,.03,.13,.03,.04,STEEL);K([0,.60,.03],[0,.94,-.04],.018,STEEL);for(const s of[-1,1]){K([s*.12,.94,-.03],[s*.25,1.0,-.12],.014,STEEL);K([s*.25,1.0,-.12],[s*.29,1.0,-.24],.014,STEEL)}K([-.12,.94,-.03],[.12,.94,-.03],.014,STEEL);for(const s of[-1,1])K([s*.29,1.0,-.24],[s*.31,.99,-.37],.024,DK);c.at(new THREE.SphereGeometry(.035,12,8),-.16,.985,-.06,'#ffc83d');c.at(new THREE.TorusGeometry(WR+.06,.02,6,18,PI*.55),0,WR,WB-.33,RED,0,PI/2,.35,[1,1,1.9]);
    const W='#c98a3f',y0=.68,y1=.92;for(let i=0;i<=5;i++){const y=y0+(y1-y0)*i/5,w=.15+.03*i/5,d=.10+.03*i/5;for(const s of[-1,1]){K([-w,y,.20+s*d],[w,y,.20+s*d],.011,i===5?'#8a5520':W);K([s*w,y,.20-d],[s*w,y,.20+d],.011,i===5?'#8a5520':W)}}c.box(0,y0,.20,.30,.015,.20,W);for(let i=-2;i<=2;i++)for(const s of[-1,1])K([i*.06,y0,.20+s*.10],[i*.072,y1,.20+s*.13],.007,W);c.at(new THREE.SphereGeometry(.05,14,10),0,.62,.10,'#fff6d6');
    f.add(c.mesh(mat()));this.front=wheel();this.front.position.set(0,WR,WB-.33);f.add(this.front);o.add(f);
    const p=new Batch();for(const s of[-1,1]){p.limb(V(s*.07,0,0),V(s*.07,s*.13,0),.012,.012,STEEL,6);p.box(s*.12,s*.13,0,.09,.022,.07,DK)}p.at(new THREE.TorusGeometry(.08,.012,6,20),.055,0,0,STEEL,0,PI/2);this.crank=p.mesh(mat());this.crank.position.set(...bb);o.add(this.crank);
    // rubbish that shows how full the basket is
    this.load=['#ff4f86','#9fdcf5','#fbfbf6','#2f8df0','#ff8a1f'].map((q,i)=>{const g=new Batch();g.at(new THREE.IcosahedronGeometry(.07,1),0,0,0,q,0,0,0,[1.1,.9,1]);const m=g.mesh(mat());m.position.set((i%3-1)*.09,.80+(i>2?.08:0)+i%2*.02,.15+(i%2)*.10);m.visible=false;f.add(m);return m});
    o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});o.scale.setScalar(.86);scene.add(o);this.u=0;this.r=0;this.lean=0;this.st=0;this.p=V(0,0,0);this.set(false)}
  set(v){this.o.visible=v}
  // y: height of the road or pavement under it. The tyres reach .03 below the wheel circle
  update(b,ride,v,steer,fill,dt,y){this.p.set(b.x,y+.045,b.z);if(!ride)v=b.v||0;this.r+=v*dt/WR;if(ride&&v>.4)this.u+=dt*min(1.75,.5+v*.115);this.st+=((ride?steer:.5)-this.st)*min(1,dt*10);this.lean+=((ride?-steer*min(.34,v*.03):.13)-this.lean)*min(1,dt*8);
    this.o.position.copy(this.p);this.o.rotation.set(0,b.ry,this.lean,'YXZ');this.front.rotation.x=this.back.rotation.x=this.r;this.fork.rotation.y=this.st*.45/(1+v*.09);this.crank.rotation.x=this.u*TAU;this.load.forEach((m,i)=>m.visible=fill>i/5)}}
// u: pedal turns, s: steer -1..1, v: speed. Net in the right hand like a flag, left hand on the bar
export const RIDE=(u,s,v,t)=>{const f=q=>{const a=q*TAU;return[-1.22+.34*sin(a),1.25-.42*sin(a+.5),-.05,0]},go=min(1,v/9),b=sin(u*TAU*2)*.012*go;return{y:.165+b,z:-.30,h:[.10+.08*go,0,0],sp:[.06+.06*go,0,0],ch:[.10,-.10-s*.10,0],hd:[-.20-.12*go,.08+s*.35,0],aim:[.34,.90,-.30+sin(t*2)*.03],rh:[.40,1.40+b,.02],rp:[1,-.4,-.2],lh:[-.28,1.20-.02*go,.33],lp:[-1,-.5,-.2],ll:f(u),rl:f(u+.5)}};
// halfway off: standing on the left pedal, right leg swinging over the back wheel, left hand still on the bar
export const OVER={y:.10,z:-.16,h:[.30,-.10,-.10],sp:[.08,0,0],ch:[.10,0,0],hd:[-.30,.10,0],aim:[.42,.86,-.25],rh:[.42,1.42,.04],rp:[1,-.4,-.2],lh:[-.27,1.16,.34],lp:[-1,-.5,-.2],ll:[-.25,.22,0,0],rl:[.95,.75,.2,.75]};
// in the air on the way to a catch
export const JUMP={y:.05,h:[.10,-.10,0],ch:[-.08,-.12,0],hd:[-.06,.08,0],aim:[.14,.95,-.32],rh:[.43,1.56,.06],rp:[1,-.1,0],lh:[-.42,1.36,.10],lp:[-1,-.3,-.2],ll:[-.85,1.05,0,-.10],rl:[.35,.75,0,.12]};
