// Level 1: Sule, the morning after Thingyan. sim.js decides, this file shows.
import * as THREE from 'three';
import {Engine} from './engine.js';
import {World} from './world.js';
import {Crowd,Hero,rowOf,skinned} from './chars.js';
import {buildCast,badge,badgeTex,GROUND} from './toy.js';
import {CLIPS,mixPose} from './anim.js';
import {Car} from './vehicle.js';
import {V,clay} from './kit.js';
import {Net,Butterfly,Field,litterMesh,bin,stains} from './tawthar.js';
import {Input} from './input.js';
import {Sfx} from './sfx.js';
import {Sim,BINS,ZONE,START,ACT,GOAL,BAG,TIME} from './sim.js';
import {READY,RUN,SNEAK,PRESS,LIFT,BOW,SLIP,CHEER} from './poses.js';
import {STORY,CARDS,TIPS,SAY} from './words.js';
const {sin,cos,atan2,hypot,PI,min,max,abs}=Math,$=q=>document.querySelector(q),ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(sin(a),cos(a)),mm=n=>String(n).replace(/\d/g,d=>'၀၁၂၃၄၅၆၇၈၉'[d]);
const Q=new URLSearchParams(location.search),base=new URL('./',location.href).href,touch=matchMedia('(pointer:coarse)').matches||Q.has('touch'),panel=$('#panel'),phase=p=>{document.body.dataset.ph=p};if(touch)document.body.classList.add('touch');
const show=(h,cl='')=>{panel.className='on '+cl;panel.innerHTML=h;panel.querySelector('button')?.focus({preventScroll:true})},hide=()=>{panel.className='';panel.innerHTML=''};
show('<div style="display:grid;gap:16px;justify-items:center;text-align:center"><h1>တောသားဖမ်းပွဲ</h1><div class="bar lbar"><i></i></div><p>ရန်ကုန်မြို့ကို ဆောက်နေပါတယ်…</p></div>','ld');
const bar=v=>{const b=panel.querySelector('.lbar i');if(b)b.style.width=v*100+'%'};
// ---- world
const E=new Engine($('#cv'),Q.get('q')||(touch?'low':'high')),S=E.scene,W=new World(S,E.lit,E.q);await W.init(p=>bar(p*.7));
const CAST=['aunt','girl','man','uncle','gran','cook','auntX'];for(const k of['litter','litterB','betel','betelB'])CAST.push(k,k+'Oh',k+'Ok');const chr=buildCast(['hero',...CAST]);bar(.85);
const crowd=new Crowd(chr,S,E.q),hero=new Hero('phothar',chr.hero,S),net=new Net(S);
hero.part('badge',badge(),skinned(clay({map:badgeTex(),transparent:true,roughness:.6,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},.15),hero.tex)).castShadow=false;
E.setHour(8);E.relight();E.cam.fov=50;BINS.forEach(b=>bin(S,...b));
for(const[k,c,x,z,y]of[['taxi','#ffffff',104,18.2,PI/2],['bus','#1fa9c9',122,17.9,PI/2],['pickup','#ff4d4d',88,18,PI/2],['taxi','#f4d35e',140,18.2,PI/2],['pickup','#ffb300',113,11.8,-PI/2],['trishaw','',96,18.6,PI/2]]){const q=new Car(E,k,c);q.p.set(x,0,z);q.yaw=y;q.sync(0)}
W.force=true;for(let i=0;i<900;i++){W.update(110,35);if(i>40&&W.settled)break;if(i%20===0)bar(min(.98,.85+i/2000));await new Promise(r=>setTimeout(r,8))}
const solids=[];for(const t of W.tiles.values())for(const[x,z]of t.trees||[])if(x>ZONE.x0-2&&x<ZONE.x1+2&&z>ZONE.z0-2&&z<ZONE.z1+2)solids.push([x,z,.45]);
const field=new Field(S),stainM=stains(S,[]),stainO=new Map(),flies={litter:[],betel:[]};for(let i=0;i<6;i++)for(const k in flies)flies[k].push(new Butterfly(S,k,.5));
const cup=litterMesh('cup');cup.scale.setScalar(1.6);cup.position.set(98.4,.055,22.4);cup.rotation.set(PI/2,0,.7);S.add(cup);
const thrown=[],spitM=new THREE.MeshStandardMaterial({color:'#b0101e',roughness:.2}),spitG=new THREE.SphereGeometry(.03,8,6);
const KEYS=['bag','bagB','cup','bottle','box','snack'];
const bursts=[];function burst(x,y,z,c,n=26,k=1){const g=new THREE.BufferGeometry(),d=Array.from({length:n},()=>V(Math.random()-.5,Math.random()*.9+.1,Math.random()-.5).normalize().multiplyScalar(k*(.6+Math.random()*1.4)));g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:.09,transparent:true,depthWrite:false}));m.frustumCulled=false;S.add(m);bursts.push({m,d,t:0,o:V(x,y,z)})}
// ---- state
const inp=new Input($('#cv'));if(touch)inp.bindTouch($('#touch'));const sfx=new Sfx(base);
let sim=new Sim({seed:1,solids}),mode='title',T=0,yaw=PI/2,pit=.22,seen=new Set(JSON.parse(localStorage.tw_cards||'[]')),pose=READY(0),from=pose,bl=1,tag='',catchFly=null,stepT=0,taught={},shake=0,queue=[],camP=V(0,0,0),camT=V(0,0,0),snap=true,U=0,tipT=0,sorryT=0;
const kinds={};// per-person drawing state
const tip=(s,t=4)=>{const e=$('#tip');e.textContent=s;e.classList.add('on');tipT=t},once=(k,s,t)=>{if(!taught[k]){taught[k]=1;tip(s,t)}};
// ---- html markers
const marks=$('#marks'),pv=V(0,0,0),says=[],pops=[],arrows=Array.from({length:6},()=>{const e=document.createElement('div');e.className='mk arrow';e.hidden=true;marks.append(e);return e});
const proj=(x,y,z)=>{pv.set(x,y,z).project(E.cam);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight,pv.z<1]};
const say=(n,s,t=1.6)=>{const o=says.find(q=>q.n===n);if(o){o.e.remove();says.splice(says.indexOf(o),1)}const e=document.createElement('div');e.className='mk say';e.textContent=s;e.style.visibility='hidden';marks.append(e);says.push({n,e,t})};
const pop=(s,x,z,bad,y=1.9)=>{const e=document.createElement('div');e.className='mk pop'+(bad?' bad':'');e.textContent=s;marks.append(e);pops.push({e,x,y,z,t:0})};
const npc=id=>sim.n.find(n=>n.id===id),near=(o,d=26)=>max(0,1-hypot(o.x-sim.h.x,o.z-sim.h.z)/d);
// a line is a bubble plus its voice, quieter with distance and panned to where the speaker stands
let shout=0,shoutN=0;const talk=(o,text,key,t=1.6,wait=0)=>{const me=o===sim.h,x=o.x-sim.h.x,z=o.z-sim.h.z,d=hypot(x,z);say(o,text,max(t,sfx.speak(me?'me':o.id,key,me?1:max(0,1-d/24)**1.3,me||d<.5?0:-(x*cos(yaw)-z*sin(yaw))/d*.8,wait)+.3))};
const vk=n=>n.type==='betel'||n.was==='betel'?'b':'a',FEM=['aunt','girl','gran','cook'],pickN=(n,k)=>{n._i=((n._i??n.id)+1)%k;return n._i};
// ---- events from the rules
function on(e){const h=sim.h;
  if(e.k==='score'){if(e.why!=='bad'||near(e,34))pop((e.v>0?'+':'−')+mm(Math.round(abs(e.v)*10)/10),e.x,e.z,e.v<0);const m=$('#meter');m.classList.remove('up','dn');void m.offsetWidth;m.classList.add(e.v>0?'up':'dn')}
  else if(e.k==='toss'||e.k==='spit'){sfx.play(e.k,near(e));const f=[sin(e.ry),cos(e.ry)];if(e.k==='toss'){const m=litterMesh(KEYS[e.kind]);m.scale.setScalar(1.25);S.add(m);thrown.push({m,t:0,d:.62,a:V(e.x0+f[1]*.45,1.3,e.z0-f[0]*.45),b:V(e.x,.05,e.z),h:.7})}else for(let i=0;i<9;i++){const m=new THREE.Mesh(spitG,spitM);m.scale.setScalar(.5+Math.random()*.7);S.add(m);thrown.push({m,t:-i*.02,d:.34,a:V(e.x0+f[0]*.42,1.02,e.z0+f[1]*.42),b:V(e.x+(Math.random()-.5)*.2,.02,e.z+(Math.random()-.5)*.2),h:.05})}}
  else if(e.k==='mark'){const n=npc(e.id);if(near(n,30)){sfx.play('flee',.6);once('mark',TIPS.mark,6)}}
  else if(e.k==='flee'){{const n=npc(e.id),i=pickN(n,3);talk(n,SAY.flee[i],'flee'+i+vk(n));shout=max(shout,1.1)}once('flee',TIPS.flee,5)}
  else if(e.k==='tired'){const n=npc(e.id);talk(n,SAY.tired,'tired'+vk(n),2.6)}
  else if(e.k==='swing')sfx.play('swing');else if(e.k==='miss')sfx.play('miss');
  else if(e.k==='catch'){sfx.hush(e.id);talk(sim.h,SAY.got,'got',1.2,.12);sfx.play(e.stealth?'stealth':'catch');shake=.22;const c=$('#combo');c.textContent=(e.stealth?'တိတ်တိတ်ကလေး မိပြီ! ':'')+(e.combo>1?'ဆက်တိုက် ×'+mm(e.combo):'');c._t=2.4;catchFly={type:e.type,t:0,id:e.id,b:flies[e.type].at(-1),popped:0};if(!seen.has(e.type)){seen.add(e.type);queue.push([4.2,e.type])}}
  else if(e.k==='free'){const n=npc(e.id),i=pickN(n,3);talk(n,SAY.free[i],'free'+i+vk(n),2.2)}
  else if(e.k==='fixed'){sfx.play('fixed',near(e));if(near(e))say(npc(e.id),SAY.fixed[e.id%SAY.fixed.length])}
  else if(e.k==='tidy'){if(near(e)){say(npc(e.id),SAY.tidy);once('tidy',TIPS.tidy,5)}}
  else if(e.k==='wrong'){sfx.play('wrong');{const n=npc(e.id);talk(n,SAY.wrong,FEM.includes(n.look)?'wrongf':'wrongm',2);sorryT=1.5}tip(e.guilty?TIPS.noproof:TIPS.wrong,4)}
  else if(e.k==='pick'){sfx.play('pick');once('pick',TIPS.pick,5);if(e.full)tip(TIPS.full,4)}
  else if(e.k==='bin'){sfx.play('bin');burst(e.x,1.1,e.z,'#8dff7a',18,.7);if(!seen.has('bin')){seen.add('bin');queue.push([.7,'bin'])}}
  else if(e.k==='slip'){sfx.play('slip');shake=.3;tip(TIPS.slip,3)}
  else if(e.k==='end'){mode='over';U=0;$('#tip').classList.remove('on');queue=[];sfx.play(e.r);inp.unlock();setTimeout(()=>result(e.r),e.r==='win'?2600:1400)}}
// ---- hero animation: any state change blends out of the last pose
function heroPose(dt){const h=sim.h;let k,p,q=0;if(mode==='over'&&sim.over==='win'){k='win';p=CHEER(T)}
  else if(h.st==='swing'){k='swing';q=ss(.06,.22,h.t);p=mixPose(LIFT,PRESS(0),q)}else if(h.st==='held'){k='swing';const u=ss(1.75,2.1,h.t);q=1-u;p=mixPose(PRESS(T),READY(T),u)}
  else if(h.st==='bow'){k='bow';p=BOW(ss(0,.3,h.t)*(1-ss(1.15,1.5,h.t)))}else if(h.st==='slip'){k='slip';p=mixPose(SLIP,READY(T),ss(.62,1,h.t))}
  else if(h.v>.25){const sn=h.v<2.4;stepT+=dt*h.v/(sn?1.25:2.75);k=sn?'sneak':'run';p=(sn?SNEAK:RUN)(stepT);const s=Math.floor(stepT*2);if(s!==hero._s){hero._s=s;if(!sn&&mode==='play')sfx.play('step')}}else{k='idle';p=READY(T)}
  if(k!==tag){tag=k;from=pose;bl=0}bl=min(1,bl+dt/(k==='swing'||k==='slip'?.06:.16));pose=bl<1?mixPose(from,p,ss(0,1,bl)):p;hero.o.position.set(h.x,.02-GROUND,h.z);hero.o.rotation.y=h.ry;hero.pose(pose);
  const f=V(sin(h.ry),0,cos(h.ry));net.update(hero,f.multiplyScalar(-(1-q)).add(V(0,q,0)).add(V(cos(h.ry)*.25*(1-q),0,-sin(h.ry)*.25*(1-q))),q,dt,T)}
// ---- everyone else
const O=new THREE.Object3D();
function people(dt){crowd.begin();const h=sim.h,cx=E.cam.position.x,cz=E.cam.position.z;for(const n of sim.n){const d=kinds[n.id]||={u:Math.random(),c:'',pr:0,m:0,x:n.x,z:n.z};let c=n.clip,u;if(!CLIPS[c])c='idle';if(c!==d.c){d.pr=d.row||0;d.m=1;d.c=c;d.u=0}
    d.u+=dt*(c==='walk'||c==='carry'?max(.35,n.v/1.25):1)/CLIPS[c][0];u=n.st==='act'?min(.999,n.t/ACT[c]):d.u;d.m=max(0,d.m-dt/.18);const row=d.row=rowOf(c,u);
    let look=n.look,x=n.x,z=n.z;if(n.st==='held'){look+=n.t<1.25?'Oh':'Ok';if(h.t>.05){const k=ss(0,.15,h.t);x=mix(n.x,net.c.x,k);z=mix(n.z,net.c.z,k);if(h.t<1.7){n.x=x;n.z=z}}}else if(n.type==='good')look+='Ok';else if(n.st==='upset'&&look==='aunt')look='auntX';
    if(mode!=='play'&&mode!=='card'&&(hypot(x-cx,z-cz)<3.2||hypot(x-h.x,z-h.z)<(mode==='over'?1.6:6)))continue;const s=.95+n.id%4*.025;O.position.set(x,.02-GROUND*s,z);O.rotation.set(0,n.ry,0);O.scale.setScalar(s);O.updateMatrix();const D=hypot(x-cx,z-cz);crowd.put(look,D<11?0:D<34?1:2,O.matrix.elements,d.pr,row,1-d.m,0,0)}crowd.end()}
function effects(dt){let used={litter:0,betel:0};for(const k in flies)for(const b of flies[k])b._on=false;
  if(catchFly){const c=catchFly,b=c.b;c.t+=dt;if(c.t>.45){if(!c.popped){c.popped=1;const n=net.c;burst(n.x,1.6,n.z,'#ffd95a',34,1.1)}const r=ss(.45,1.3,c.t),g=ss(1.7,2.5,c.t),h=sim.h;b._on=true;b.o.scale.setScalar(mix(.2+.6*r,.12,g));b.update(mix(net.c.x,h.x,g),mix(1.55+.95*r,.6,g),mix(net.c.z,h.z,g),yaw+PI,T,dt,1.2,-.3)}if(c.t>2.5)catchFly=null}
  for(const n of sim.n)if(n.mark&&n.st!=='held'&&used[n.type]<5){const b=flies[n.type][used[n.type]++];b._on=true;b.o.scale.setScalar(.5);b.update(n.x,2.12,n.z,n.ry,T,dt,n.st==='flee'?1.7:1)}
  for(const k in flies)for(const b of flies[k])b.set(b._on);
  for(let i=thrown.length-1;i>=0;i--){const q=thrown[i];q.t+=dt;const u=max(0,q.t/q.d);q.m.visible=q.t>=0;if(u>=1){S.remove(q.m);if(q.m.geometry!==spitG)q.m.geometry.dispose();thrown.splice(i,1);continue}q.m.position.lerpVectors(q.a,q.b,u);q.m.position.y+=4*q.h*u*(1-u);q.m.rotation.set(u*9,u*4,u*6)}
  for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.t+=dt/1.1;if(b.t>=1){S.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();bursts.splice(i,1);continue}const p=b.m.geometry.attributes.position,u=b.t;b.d.forEach((v,j)=>p.setXYZ(j,b.o.x+v.x*u*1.3,max(.03,b.o.y+v.y*u*1.5-u*u*1.4),b.o.z+v.z*u*1.3));p.needsUpdate=true;b.m.material.opacity=1-u}
  field.sync(sim.trash);for(const s of sim.stains){let m=stainO.get(s.id);if(!m){m=stainM.make([s.x,s.z,s.s*1.15]);stainO.set(s.id,m)}m.material.opacity=s.fade??1;m._k=T}for(const[id,m]of stainO)if(m._k!==T){S.remove(m);m.material.dispose();stainO.delete(id)}}
// ---- camera
function camera(dt){const h=sim.h,port=E.cam.aspect<1;let D=port?6.6:5.4,y=1.35,yy=yaw,pp=pit;if(mode==='title'||mode==='story'){yy=h.ry+PI-.42+sin(T*.15)*.10;pp=.05;D=port?5.6:4.6;y=1.2}else if(mode==='over'){yy=h.ry+PI+sin(T*.5)*.3;pp=.12;D=4.6;y=1.15}else if(h.st==='held')D-=1.0*ss(0,.4,h.t)*(1-ss(1.7,2.1,h.t));
  const side=mode==='title'&&!port?1.25:0,tx=h.x-cos(yy)*-side,tz=h.z+sin(yy)*-side;camT.lerp(pv.set(tx,y,tz),snap?1:1-Math.exp(-dt*11));const c={x:camT.x-sin(yy)*cos(pp)*D,y:camT.y+sin(pp)*D,z:camT.z-cos(yy)*cos(pp)*D};W.collide(c,.35,{cam:1});c.y=max(.35,c.y);camP.lerp(pv.set(c.x,c.y,c.z),snap?1:1-Math.exp(-dt*13));snap=false;E.cam.position.copy(camP);if(shake>0){shake-=dt;E.cam.position.x+=(Math.random()-.5)*shake*.25;E.cam.position.y+=(Math.random()-.5)*shake*.25}E.cam.lookAt(camT)}
function hud(dt){const v=sim.meter;$('.bar i').style;const b=$('#meter .bar i');b.style.width=v+'%';$('#mv').textContent=mm(Math.round(v))+'%';$('#meter').classList.toggle('low',v<25);$('#meter').classList.toggle('hi',v>70);$('#ct').textContent=mm(sim.stats.catches);$('#bg').textContent=mm(sim.h.bag)+'/'+mm(BAG);$('#bg').classList.toggle('warn',sim.h.bag>=BAG);const s=max(0,Math.ceil(sim.left));$('#tm').textContent=mm(Math.floor(s/60))+':'+mm(String(s%60).padStart(2,'0'));$('#tm').classList.toggle('warn',s<30);
  if(tipT>0&&(tipT-=dt)<=0)$('#tip').classList.remove('on');const c=$('#combo');if(c._t>0&&(c._t-=dt)<=0)c.textContent='';
  for(let i=says.length-1;i>=0;i--){const q=says[i];q.t-=dt;if(q.t<=0||q.n!==sim.h&&!sim.n.includes(q.n)){q.e.remove();says.splice(i,1);continue}const[x,y,ok]=proj(q.n.x,q.n.mark?2.5:1.95,q.n.z);q.e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;q.e.style.visibility=ok?'':'hidden'}
  for(let i=pops.length-1;i>=0;i--){const q=pops[i];q.t+=dt;if(q.t>1.2){q.e.remove();pops.splice(i,1);continue}const[x,y,ok]=proj(q.x,q.y+q.t*.7,q.z);q.e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;q.e.style.opacity=1-ss(.7,1.2,q.t);q.e.style.visibility=ok?'':'hidden'}
  let a=0;const w=innerWidth,H=innerHeight;if(mode==='play')for(const n of sim.n){if(!n.mark||n.st==='held'||a>=arrows.length)continue;const[x,y,ok]=proj(n.x,1.6,n.z);if(ok&&x>20&&x<w-20&&y>20&&y<H-20)continue;const r=wrap(atan2(n.x-sim.h.x,n.z-sim.h.z)-yaw),dx=-sin(r),dy=-cos(r),k=min((w/2-46)/max(.01,abs(dx)),(H/2-120)/max(.01,abs(dy))),e=arrows[a++];e.hidden=false;e.className='mk arrow '+n.type;e.style.transform=`translate(${w/2+dx*k}px,${H/2+dy*k}px) rotate(${atan2(dy,dx)}rad)`}for(;a<arrows.length;a++)arrows[a].hidden=true}
// ---- loop
function tick(dt){T+=dt;const lk=inp.poll();if(mode==='play'){yaw-=lk[0];pit=min(.85,max(-.08,pit+lk[1]));if(inp.hit('Escape')||inp.hit('KeyP')){pause();return}
    const[mx,my]=inp.move,l=hypot(mx,my),f=[sin(yaw),cos(yaw)],I={mx:-f[1]*mx-f[0]*my,mz:f[0]*mx-f[1]*my,sneak:inp.touch&&inp.tm?l<.62:inp.run,swing:inp.firing||!!inp.k.Space||inp.hit('Space')};if(touch&&l>.1&&!lk[0])yaw+=wrap(sim.h.ry-yaw)*dt*.7*max(0,cos(sim.h.ry-yaw)+.6);
    let r=dt;while(r>1e-6){const s=min(r,1/60);sim.step(s,I);r-=s}for(const e of sim.take())on(e);
    if(sorryT>0&&(sorryT-=dt)<=0)talk(sim.h,SAY.sorry,'sorry',1.8);
    shout-=dt;if(shout<=0&&sim.h.st==='move'&&sim.h.v>3){const n=sim.n.find(n=>n.st==='flee'&&hypot(n.x-sim.h.x,n.z-sim.h.z)<11);if(n){const i=hypot(n.x-sim.h.x,n.z-sim.h.z)<4&&shoutN%2?2:shoutN%2;shoutN++;talk(sim.h,SAY.chase[i],'chase'+i,1.4);shout=3.2+Math.random()*1.4}}
    for(const q of queue)q[0]-=dt;if(queue[0]?.[0]<=0&&sim.h.st==='move'&&mode==='play')card(queue.shift()[1])}
  else if(mode==='over')U+=dt;
  heroPose(dt);people(dt);effects(dt);camera(dt);W.update(sim.h.x,sim.h.z);if(mode==='play'||mode==='over')hud(dt)}
const draw=dt=>E.render(camT,26,dt);
let last=performance.now();function loop(n){requestAnimationFrame(loop);const dt=min(.05,(n-last)/1000);last=n;if(frozen)return;if(mode!=='pause'&&mode!=='card')tick(dt);draw(mode==='pause'||mode==='card'?0:dt)}let frozen=Q.has('still');
// ---- screens
const bind=o=>{for(const k in o){const b=panel.querySelector('#'+k);if(b)b.onclick=o[k]}};
function title(){mode='title';snap=true;phase('title');show(`<div class="title"><h1>တောသားဖမ်းပွဲ</h1><p>သင်္ကြန်ပြီးနောက်နေ့ ဆူးလေ။ စည်းကမ်းမဲ့အကျင့်တွေကို ပိုက်ကွန်နဲ့ လိုက်ဖမ်းရအောင်။</p><p><small>ဒီဂိမ်းထဲက “တောသား” ဆိုတာ ဘယ်ကလာလဲ မဟုတ်ဘဲ အကျင့်ကိုပဲ ပြောတာပါ။</small></p><div class="row"><button id="go">စကစားမယ်</button><button id="how" class="alt">ကစားနည်း</button><button id="mu" class="alt">${sfx.on?'အသံပိတ်':'အသံဖွင့်'}</button></div></div>`);bind({go:()=>{sfx.start();story(0)},how:()=>howto(title),mu:()=>{sfx.mute(sfx.on);title()}})}
const HOW=()=>touch?`<b>ဘယ်ဘက်ဖိဆွဲ</b><span>သွား (နည်းနည်းဆွဲရင် တိတ်တိတ်ကပ်)</span><b>ညာဘက်ဆွဲ</b><span>ကြည့်</span><b>အုပ်</b><span>ပိုက်ကွန်အုပ်</span>`:`<b>W A S D</b><span>ပြေး</span><b>Mouse</b><span>ကြည့်</span><b>Click / Space</b><span>ပိုက်ကွန်အုပ်</span><b>Shift</b><span>တိတ်တိတ်ကပ်</span><b>Esc</b><span>ခဏနား</span>`;
function howto(back){show(`<div class="card"><h2>ကစားနည်း</h2><div class="keys">${HOW()}</div><p>အကျင့်ဆိုး လုပ်တာ မျက်မြင်မိမှ ခေါင်းပေါ်မှာ လိပ်ပြာ ပေါ်လာမယ်။ လိပ်ပြာရှိတဲ့သူကိုပဲ အုပ်ပါ။</p><p>အမှိုက်ပေါ် ဖြတ်လျှောက်ရင် ကောက်ပြီးသား။ အမှိုက်ပုံးနား သွားရင် ထည့်ပြီးသား။ မြို့စည်းကမ်း ၁၀၀ ပြည့်ရင် နိုင်ပြီ။</p><div class="row"><button id="ok">နားလည်ပြီ</button></div></div>`);bind({ok:back})}
function story(i){mode='story';if(i>=STORY.length)return start();const s=STORY[i];sfx.play('talk');show(`<div class="card story"><div class="who">${s.who}</div><p>${s.t}</p><div class="row"><button id="nx">${s.b||'ဆက်ရန်'}</button><button id="sk" class="alt">ကျော်မယ်</button></div></div>`);bind({nx:()=>story(i+1),sk:()=>start()})}
function start(seed=Math.floor(Math.random()*9999)+1){sim=new Sim({seed,solids});for(const k in kinds)delete kinds[k];says.splice(0).forEach(q=>q.e.remove());pops.splice(0).forEach(q=>q.e.remove());queue=[];sfx.hush();shout=sorryT=0;catchFly=null;net.pc=null;yaw=PI/2;pit=.22;snap=true;taught={};tag='';hide();mode='play';phase('play');inp.flush();inp.fire=false;if(!touch)inp.lock();tip(TIPS.start,7)}
function pause(){if(mode!=='play')return;mode='pause';inp.unlock();sfx.pause(1);show(`<div class="card"><h2>ခဏနား</h2><div class="keys">${HOW()}</div><div class="row"><button id="rs">ဆက်ကစားမယ်</button><button id="mu" class="alt">${sfx.on?'အသံပိတ်':'အသံဖွင့်'}</button><button id="re" class="alt">အစကပြန်စ</button></div></div>`);const res=()=>{hide();mode='play';inp.flush();inp.fire=false;sfx.pause(0);if(!touch)inp.lock()};bind({rs:res,re:()=>{sfx.pause(0);start()},mu:()=>{sfx.mute(sfx.on);mode='play';pause()}})}
function card(k){const c=CARDS[k];mode='card';inp.unlock();localStorage.tw_cards=JSON.stringify([...seen]);sfx.play('card');show(`<div class="card"><small>လိပ်ပြာအယ်လ်ဘမ် · ကတ်အသစ်</small><h2>${c.n}</h2>${c.p.map(x=>`<p>${x}</p>`).join('')}<small>အရင်းအမြစ်: ${c.src}</small><div class="row"><button id="ok">အယ်လ်ဘမ်ထဲ ထည့်မယ်</button></div></div>`);bind({ok:()=>{hide();mode='play';inp.flush();inp.fire=false;if(!touch)inp.lock()}})}
function result(r){if(mode!=='over')return;const s=sim.stats,w=r==='win';let best=+localStorage.tw_best||0;if(w&&sim.stars>best)localStorage.tw_best=best=sim.stars;show(`<div class="card"><h2>${w?'ဆူးလေ သန့်သွားပြီ!':sim.meter<=0?'မြို့စည်းကမ်း ကုန်သွားပြီ':'အချိန်ကုန်သွားပြီ'}</h2><div class="stars" role="img" aria-label="ကြယ် ${mm(sim.stars)} ပွင့်">${[1,2,3].map(i=>i<=sim.stars?'★':'<s>★</s>').join('')}</div><div class="res"><span>ဖမ်းမိသူ</span><b>${mm(s.catches)}</b><span>တိတ်တိတ်မိတာ</span><b>${mm(s.stealth)}</b><span>အများဆုံး ဆက်တိုက်</span><b>${mm(s.best)}</b><span>ပုံးထဲရောက်တဲ့ အမှိုက်</span><b>${mm(s.binned)}</b><span>လူမှားအုပ်မိတာ</span><b>${mm(s.wrong)}</b><span>အယ်လ်ဘမ်</span><b>${mm(seen.size)}/${mm(Object.keys(CARDS).length)}</b></div><p>${w?'ဒါပေမဲ့ မြောင်းဘေးမှာ လက်ဖက်ရည်ခွက်လေးတစ်ခွက် ကျန်နေသေးတယ်။ ဘယ်သူ့ခွက်ပါလိမ့်…':'လိပ်ပြာရှိတဲ့သူကို အရင်လိုက်ပါ။ နောက်ကနေ တိတ်တိတ်ကပ်ရင် ပိုလွယ်တယ်။'}</p><div class="row"><button id="re">ထပ်ကစားမယ်</button><button id="hm" class="alt">ပင်မစာမျက်နှာ</button></div></div>`);bind({re:()=>start(),hm:()=>{sim=new Sim({seed:1,solids});title()}})}
$('#bPause').onclick=pause;inp.onUnlock=()=>{if(mode==='play')pause()};document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.game={sfx,get sim(){return sim},get mode(){return mode},start,pause,card,result,on,tick,draw,E,inp,solids,set frozen(v){frozen=v},set yaw(v){yaw=v},get yaw(){return yaw}};
// draw every kind of thing once behind the loading screen, so nothing compiles mid-chase
{for(const k in flies)for(const b of flies[k]){b.set(true);b.update(100,1.5,31,0,0,.016)}burst(100,1,31,'#ffffff');const m=new THREE.Mesh(spitG,spitM);m.position.set(100,1,31);S.add(m);const st=stainM.make([100,31,1]);const L=litterMesh('cup');S.add(L);field.sync(sim.trash);tick(.016);for(const k in flies)for(const b of flies[k])b.set(true);
for(let i=0;i<8;i++){const a=i*PI/4;E.cam.position.set(100-sin(a)*4,2,31-cos(a)*4);E.cam.lookAt(100+sin(a)*9,1.4,31+cos(a)*9);const c=[];if(!i)S.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;c.push(o)}});camT.set(100,1,31);draw(.016);c.forEach(o=>o.frustumCulled=true);bar(.98);await new Promise(r=>setTimeout(r,0))}S.remove(m,st,L);st.material.dispose();snap=true}
bar(1);title();tick(.016);draw(.016);requestAnimationFrame(loop);window.ready=1;
