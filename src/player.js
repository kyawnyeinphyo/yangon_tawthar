import * as THREE from 'three';
import {V} from './kit.js';
import {Hero} from './chars.js';
import {clipPose,mixPose,legs,hold} from './anim.js';
import {GUNS,BOWL,SHIRTS,LONGYIS,CARS,MUZZLE,gunGeo,packGeo,hatGeo,shirtTex} from './items.js';
import {longyiTex} from './chars.js';
import {Car,wrap,cl} from './vehicle.js';
import {rectHit} from './mapdata.js';
const R=Math.random,rn=(a,b)=>a+(b-a)*R(),a1=V(0,0,0),a2=V(0,0,0),a3=V(0,0,0),a4=V(0,0,0),fw=V(0,0,0);
export class Player{constructor(G){this.G=G;this.p=V(95,0,28);this.yaw=Math.PI;this.vx=0;this.vz=0;this.vy=0;this.cy=0;this.cp=.12;this.air=false;this.car=null;this.tank=100;this.wet=0;this.u=0;this.mode='gun';this.mix=0;this.th=-1;this.emote=null;this.lock=false;this.shake=0;this.camD=3.6;this.camP=V(0,2,0);this.rib=[G.water.ribbon(),G.water.ribbon()];this.deck=null;this.h=1.75;this.stepT=0;this.fireT=0;this.me={me:true,x:0,y:0,z:0,r:.5,h:1.75}}
  get gun(){return this.mode==='bowl'?BOWL:GUNS.find(g=>g.id===this.G.save.gun)||GUNS[0]}
  get max(){const g=GUNS.find(g=>g.id===this.G.save.gun)||GUNS[0];return this.car?Math.max(300,g.tank):g.tank}
  get kid(){return this.name==='pholone'}
  setHero(name){if(this.name===name&&this.hero)return;if(this.hero){this.G.E.scene.remove(this.hero.o);this.hero.o.traverse(o=>{if(o.isMesh&&Object.values(this.hero.prop).includes(o))o.geometry.dispose()});this.hero.mats.forEach(m=>{m.map?.dispose();m.dispose()});this.hero.tex.dispose()}this.name=name;this.hero=new Hero(name,this.G.chr['h_'+name],this.G.E.scene);this.k=this.kid?.72:1;this.hero.o.scale.setScalar(this.k);this.me.h=this.h=this.kid?1.3:1.78;this.dress()}
  dress(){const s=this.G.save,H=this.hero;const g=GUNS.find(g=>g.id===s.gun)||GUNS[0];H.part('gun',gunGeo(g.id));H.part('pack',g.back?packGeo():null);H.part('hat',hatGeo(s.hat));const sh=SHIRTS.find(x=>x.id===s.shirt),lg=LONGYIS.find(x=>x.id===s.longyi);H.wear('shirt',sh?.c?shirtTex(sh.id):null);H.wear('longyi',lg?.k?longyiTex(lg.k,lg.c):null);this.tank=Math.min(this.tank,this.max)}
  place(x,z,yaw=0){this.leave(true);this.deck=null;this.p.set(x,this.G.W.groundY(x,z),z);this.yaw=yaw;this.cy=yaw;this.cp=.12;this.vx=this.vz=this.vy=0;this.camSnap=true;this.G.fresh=1.5;this.G.W.force=true}
  // ---- vehicle
  summon(x,z,yaw){const s=this.G.save;let c=this.own;if(!c){c=this.own=new Car(this.G.E,s.car,s.carColor)}else if(c.kind!==s.car||c.color!==s.carColor)c.set(s.car,s.carColor);if(x==null){const n=this.G.W.M.near(this.p.x,this.p.z,6,2);if(n){const off=Math.min(n.s.w*.3,3.2);x=n.x-n.uz*off;z=n.z+n.ux*off;yaw=Math.atan2(n.ux,n.uz)}else{x=this.p.x+3;z=this.p.z;yaw=this.yaw}}c.p.set(x,this.G.W.groundY(x,z),z);c.yaw=yaw;c.v=0;c.lat=0;c.sync(0);return c}
  enter(){const c=this.own;if(!c)return;this.car=c;c.v=0;this.cy=c.yaw;this.cp=.16;this.G.audio.sp('ui');this.G.crew(c)}
  leave(q){const c=this.car;if(!c)return;this.car=null;c.v=0;const sx=Math.cos(c.yaw),sz=-Math.sin(c.yaw);const w=c.r+.8;this.p.set(c.p.x+sx*w,c.p.y,c.p.z+sz*w);this.G.solid(this.p,.35);this.yaw=c.yaw;this.G.audio.engine(false);if(!q)this.G.audio.sp('back')}
  cam(){return this.G.E.cam}
  update(dt,look){const G=this.G,I=G.input,W=G.W;this.cy-=look[0];this.cp=cl(this.cp+look[1],-.75,1.15);const free=!this.lock&&!G.frozen;const[mx,my]=free?I.move:[0,0];this.wet=Math.max(0,this.wet-dt*.05);this.th=this.th>=0?this.th+dt/.62:-1;if(this.th>1)this.th=-1;
    if(this.car){this.drive(dt,mx,my,free,I);this.me.x=this.p.x;this.me.y=this.p.y;this.me.z=this.p.z;this.me.r=1.3;this.me.h=2.4}
    else{const sp=(I.run?6.1:3.1)*(this.kid?.92:1)*(G.boostT>0?1.3:1),c=Math.cos(this.cy),s=Math.sin(this.cy),f=-my,r=mx;const wx=(s*f-c*r)*sp,wz=(c*f+s*r)*sp,ac=1-Math.exp(-dt*(this.air?2.5:11));this.vx+=(wx-this.vx)*ac;this.vz+=(wz-this.vz)*ac;
      this.p.x+=this.vx*dt;this.p.z+=this.vz*dt;G.solid(this.p,.34);const gy=this.ground();if(this.air){this.vy-=17*dt;this.p.y+=this.vy*dt;if(this.p.y<=gy){this.p.y=gy;this.air=false;G.audio.sp('step');if(this.vy<-5&&this.G.W.dist(this.p.x,this.p.z)<0)G.water.splash(this.p.x,gy+.05,this.p.z,.7)}}else if(gy<this.p.y-.6){this.air=true;this.vy=0}else this.p.y+=(gy-this.p.y)*Math.min(1,dt*18);
      if(free&&!this.air&&I.hit('Space')){this.air=true;this.vy=6.1;this.p.y+=.05;G.audio.sp('jump')}
      const v=Math.hypot(this.vx,this.vz);const fire=this.firing=free&&I.firing&&!this.emote;if(v>.5&&this.emote&&free&&!this.emote.hold)this.emote=null;
      const face=fire||this.aimT>0?this.cy:v>.4?Math.atan2(this.vx,this.vz):this.yaw;this.yaw+=wrap(face-this.yaw)*Math.min(1,dt*(fire?16:10));
      this.u+=dt*(I.run&&v>4?v/6.1/.66:v/3.1/.86*1.25);this.speed=v;if(!this.air&&v>1){this.stepT+=v*dt;if(this.stepT>(v>4.2?1.75:1.1)){this.stepT=0;G.audio.sp('step',v>4?1:.6)}}
      this.me.x=this.p.x;this.me.y=this.p.y;this.me.z=this.p.z;this.me.r=.42;this.me.h=this.h;this.animate(dt,fire,v)}
    this.shoot(dt,free&&I.firing&&!this.emote);this.look(dt);this.hero.wet(Math.min(1,this.wet))}
  ground(){if(this.deck){const d=this.deck;return 3.27}return this.G.W.groundY(this.p.x,this.p.z)}
  animate(dt,fire,v){const H=this.hero,G=this.G;this.aimT=Math.max(0,(this.aimT||0)-dt);if(fire)this.aimT=.5;let P;const e=this.emote;
    if(e){e.u=(e.u||0)+dt/e.len;P=clipPose(e.k,e.u);if(e.once&&e.u>=1){this.emote=null;e.done?.()}}
    else{const id=clipPose('idle',G.E.t/2.8);if(this.air)P=clipPose('jump',0);else if(v>.35){const run=v>4.2;const back=(fire||this.aimT>0)&&(this.vx*Math.sin(this.yaw)+this.vz*Math.cos(this.yaw))<-.3;P=mixPose(id,clipPose(run?'run':'walk',back?1-this.u%1:this.u),Math.min(1,v/1.6))}else P=id;
      const up=this.th>=0||this.mode==='gun';if(up){const want=this.aimT>0||this.th>=0?1:this.mode==='gun'?.0:0;this.mix+=(want-this.mix)*Math.min(1,dt*13);const k=this.mix;if(this.th>=0){const t=clipPose('throw',.2+this.th*.55);P={...P,rh:t.rh,rr:t.rr,rp:t.rp,lh:t.lh,ch:t.ch}}
        else if(k>.01){const pt=-this.cp+.10,q=Math.sin(pt),c=Math.cos(pt);const A={...P,rh:[hold.rh[0],1.24+q*.22,.36-Math.abs(q)*.06],lh:[-.05,1.18+q*.22,.42-Math.abs(q)*.06],rp:hold.rp,lp:hold.lp,ch:[-.12*q,.12,0],hd:[-pt*.5,-.1,0],rr:[0,0,0],aim:[-.12,q,c]};if(v>.35){const m=Math.atan2(this.vx,this.vz),d=wrap(m-this.yaw),b=Math.abs(d)>1.9?wrap(d+Math.PI):d;const w=cl(b,-.8,.8);A.h=[0,w,0];A.ch=[-.12*q,.12-w,0]}P=mixPose(P,A,k);P.aim=k>.4?A.aim:undefined}}}
    this.setProps(e);H.o.position.copy(this.p);H.o.position.y+=.02;H.o.rotation.set(0,this.yaw,0);H.o.updateMatrixWorld();H.pose(P)}
  setProps(e){const h=this.hero,g=e?e.prop==='gun':this.mode==='gun';if(h.prop.gun)h.prop.gun.visible=g;h.prop.bowl.visible=e?e.prop==='bowl':this.mode==='bowl'}
  drive(dt,mx,my,free,I){const G=this.G,c=this.car,W=G.W,cd=G.carDef(c.kind);const boost=free&&I.run&&(this.nitro??1)>0;this.nitro=cl((this.nitro??1)+(boost&&Math.abs(c.v)>3?-dt*.28:dt*.09),0,1);const thr=free?-my:0;const hit=c.drive(dt,Math.abs(thr)<.1?0:thr,free?mx:0,free&&I.k.Space,boost,W,{k:cd.k});const q=a1.copy(c.p);if(G.solid(c.p,c.r,true)){c.v*=1-Math.min(.8,dt*10)}
    for(const o of G.traffic.cars){const dx=c.p.x-o.p.x,dz=c.p.z-o.p.z,d=Math.hypot(dx,dz),m=(c.len+o.len)*.55+1.4;if(d<m&&d>.01){const im=Math.abs(c.v-o.v);c.p.x+=dx/d*(m-d)*.6;c.p.z+=dz/d*(m-d)*.6;if(!o.keep||o.foe){o.p.x-=dx/d*(m-d)*.4;o.p.z-=dz/d*(m-d)*.4}if(im>4&&!(c.hc>0)){c.hc=.6;G.audio.sp('bump',Math.min(1,im/14));G.audio.sp('horn',.5);c.v*=.45;c.bump=.7;this.shake=.3;o.stop=1.2}}}c.hc=(c.hc||0)-dt;
    if(hit>4&&!(c.hw>0)){c.hw=.4;G.audio.sp('bump',Math.min(1,hit/16));this.shake=Math.min(.6,hit*.04)}c.hw=(c.hw||0)-dt;if(free&&I.hit('KeyH'))G.audio.sp('horn');
    const s=Math.abs(c.v);if(W.dist(c.p.x,c.p.z)<0&&s>8&&R()<dt*14)G.water.splash(c.p.x-Math.sin(c.yaw)*1.8+rn(-1,1),c.p.y+.1,c.p.z-Math.cos(c.yaw)*1.8+rn(-1,1),.6);G.audio.engine(true,Math.min(1.2,s/20),Math.abs(thr));G.audio.level('skid',Math.min(.16,Math.max(0,Math.abs(c.lat)-2)*.05));c.sync(G.E.t);this.p.copy(c.p);this.yaw=c.yaw;this.speed=s;
    // hero in the seat
    const S=cd.seat,H=this.hero;a2.set(S[0],S[1]+(this.kid?.22:0),S[2]).applyMatrix4(c.o.matrix);H.o.position.copy(a2);H.o.rotation.copy(c.o.rotation);H.o.updateMatrixWorld();const P=clipPose('sit',G.E.t/3);P.hd=[0,-c.steer*.4,0];P.lh=[-.17,1.16-c.steer*.08,.42];P.rh=[.17,1.16+c.steer*.08,.42];this.setProps({});H.pose(P);if(H.prop.pack)H.prop.pack.visible=false;
    // hands on wheel; recentre the camera behind the car when the player is not looking around
    this.lookT=(I._lk?1.6:Math.max(0,(this.lookT||0)-dt));if(!this.lookT&&s>2&&!I.firing)this.cy+=wrap((c.v<-1?c.yaw:c.yaw)-this.cy)*Math.min(1,dt*2.6)}
  // solve a lob that lands on the crosshair
  aimPoint(){const cam=this.cam();cam.getWorldDirection(fw);const o=cam.position;let D=17;if(fw.y<-.02){const g=this.p.y-(this.deck?3.2:0);D=Math.min(D,(o.y-g)/-fw.y)}let best=null,bs=1e9;for(const n of this.G.npc.targets){const dx=n.wx-o.x,dy=n.wy+n.h*.62-o.y,dz=n.wz-o.z,t=dx*fw.x+dy*fw.y+dz*fw.z;if(t<1.5||t>24)continue;const e=Math.hypot(dx-fw.x*t,dy-fw.y*t,dz-fw.z*t),lim=.55+t*(this.G.input.touch?.07:.035);const w=t+e*4+(n.cd>0?14:0);if(e<lim&&w<bs){bs=w;best=n}}
    if(best){this.tgt=best;return a3.set(best.wx,best.wy+best.h*.62,best.wz)}this.tgt=null;return a3.copy(o).addScaledVector(fw,D)}
  shoot(dt,on){const G=this.G,g=this.gun,r0=this.rib[0],r1=this.rib[1];this.fireT-=dt;const inCar=!!this.car;this.spray=false;const cut=()=>{r0.cut();r1.cut()};if(!on||this.emote){cut();if(!on)this.dry=false;return}
    if(this.mode==='bowl'&&!inCar){cut();if(this.th<0&&this.fireT<=0){if(this.tank<BOWL.use){this.empty();return}this.th=0;this.fireT=.72;this.tank-=BOWL.use;setTimeout(()=>{if(this.car||!this.hero)return;const T=this.aimPoint(),o=this.hero.hand(a2);const vl=this.lob(o,T,BOWL.v);a4.copy(vl).normalize();const s=vl.length();G.water.burst(o,a4,Math.round(26*G.E.q.crowd)+14,1.1,s,1,1.1);G.audio.sp('splash')},170)}return}
    if(this.tank<=0){this.empty();cut();return}
    this.tank=Math.max(0,this.tank-g.use*dt*(inCar?.6:1)*(G.freeWater?0:1));this.spray=true;const T=this.aimPoint();let o;if(inCar){const h=G.carDef(this.car.kind).hose;o=a2.set(...h).applyMatrix4(this.car.o.matrix)}else o=this.hero.hand(a2,MUZZLE);const v=this.lob(o,T,Math.max(g.v||12,inCar?16:0));v.x+=inCar?Math.sin(this.car.yaw)*this.car.v*.85:this.vx*.6;v.z+=inCar?Math.cos(this.car.yaw)*this.car.v*.85:this.vz*.6;
    const w=g.w||.6;r0.emit(o,v,w);if(g.id==='twin'){const sx=Math.cos(this.cy)*.12,sz=-Math.sin(this.cy)*.12;a4.set(o.x+sx,o.y,o.z+sz);r1.emit(a4,v,w)}else r1.cut();
    this.da=(this.da||0)+dt*(26+g.pow*9);while(this.da>1){this.da--;const j=.35+w*.4;G.water.drop(o.x,o.y,o.z,v.x+rn(-j,j),v.y+rn(-j,j),v.z+rn(-j,j),rn(.035,.09)*(1+w*.3),2.2,1)}if(R()<dt*7)G.water.mist(o.x+v.x*.05,o.y+v.y*.05,o.z+v.z*.05,.6+w,.12,.6)}
  lob(o,T,sp){const dx=T.x-o.x,dy=T.y-o.y,dz=T.z-o.z,h=Math.hypot(dx,dz)||.01,t=cl(Math.hypot(h,dy)/sp,.05,1.15);const vh=Math.min(h/t,sp);return a1.set(dx/h*vh,cl(dy/t+4.9*t,-sp,sp*.8),dz/h*vh)}
  empty(){if(!this.dry){this.dry=true;this.G.audio.sp('tick');this.G.ui.toast('ရေကုန်သွားပြီ! စည်ပိုင်း (💧) အနားမှာ ဖြည့်ပါ')}}
  look(dt){const cam=this.cam(),G=this.G,W=G.W;if(G.camHook){G.camHook(cam,dt);return}const car=this.car;let D,hy,sx;if(car){D=(car.kind==='bus'?12.5:car.kind==='float'?11.5:car.kind==='trishaw'?5.5:8.2)+car.v*.05;hy=car.kind==='bus'?3.4:car.kind==='float'?3.6:2.3;sx=0}else{D=this.kid?3.0:3.5;hy=this.kid?1.2:1.62;sx=.48}if(this.aimT>0&&!car)D*=.82;
    const c=Math.cos(this.cy),s=Math.sin(this.cy),cp=Math.cos(this.cp),sp=Math.sin(this.cp);const ox=this.p.x-c*sx,oz=this.p.z+s*sx,oy=this.p.y+hy;let d=D;const q=a4;for(let t=.5;t<=D;t+=.3){q.set(ox-s*cp*t,oy+sp*t,oz-c*cp*t);const x=q.x,z=q.z;if(q.y<W.groundY(x,z)+.22||W.collide(q,.22,{cam:1,deck:this.deck})){d=Math.max(car?4.4:.6,t-.35);break}}
    this.camD=d<this.camD?d:this.camD+(d-this.camD)*Math.min(1,dt*4);if(this.camSnap){this.camD=d;this.camSnap=false;this.cs=null}d=this.camD;this.shake=Math.max(0,this.shake-dt*1.6);const k=this.shake*.18;this.cs||=V(ox,oy,oz);const e=1-Math.exp(-dt*(car?16:24));this.cs.x+=(ox-this.cs.x)*e;this.cs.y+=(oy-this.cs.y)*(1-Math.exp(-dt*12));this.cs.z+=(oz-this.cs.z)*e;
    cam.position.set(this.cs.x-s*cp*d+rn(-k,k),Math.max(this.cs.y+sp*d+rn(-k,k),W.groundY(this.cs.x-s*cp*d,this.cs.z-c*cp*d)+.2),this.cs.z-c*cp*d);cam.rotation.set(-this.cp+(car?.06:0),this.cy+Math.PI,0,'YXZ');const fov=car?58+Math.min(16,this.speed*.7):this.aimT>0?50:I_run(this)?61:56;if(Math.abs(cam.fov-fov)>.05){cam.fov+=(fov-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix()}this.hero.o.visible=car?true:d>.75}
}
const I_run=p=>p.speed>4.4;
