// Art-style showcase: one Sule street set, seven shots.
import * as THREE from 'three';
import {Engine} from './engine.js';
import {World} from './world.js';
import {Crowd,Hero,rowOf,skinned} from './chars.js';
import {buildCast,badge,badgeTex,GROUND} from './toy.js';
import {clipPose,CLIPS,mixPose,legs} from './anim.js';
import {Car} from './vehicle.js';
import {V,clay} from './kit.js';
import {READY,RUN as RUNNET,PRESS,LIFT} from './poses.js';
import {Net,Butterfly,Soundbox,scatter,litterMesh,bin,stains} from './tawthar.js';
const {sin,cos,PI,min,max,abs}=Math,$=q=>document.querySelector(q),ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const Q=new URLSearchParams(location.search),base=new URL('./',location.href).href;
const E=new Engine($('#cv'),Q.get('q')||(matchMedia('(pointer:coarse)').matches?'low':'high')),S=E.scene,W=new World(S,E.lit,E.q);
const bar=v=>$('#load i').style.width=v*100+'%';await W.init(p=>bar(p*.8));const chr=buildCast();bar(.9);
const crowd=new Crowd(chr,S,E.q),hero=new Hero('phothar',chr.hero,S),net=new Net(S);
hero.part('badge',badge(),skinned(clay({map:badgeTex(),transparent:true,roughness:.6,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},.15),hero.tex)).castShadow=false;
E.relight();

// ---- set dressing: the morning after Thingyan
scatter(S,[[88,27,9,46],[101,24.5,8,40],[116,26,10,44],[134,27,11,40],[97,34,8,22],[84,22,4,16],[92.5,25.6,.8,9]]);
[[95.5,31.8,-.4],[110,22.4,PI],[126,23,PI],[142,23,PI]].forEach(p=>bin(S,...p));bin(S,94.35,25.35,.9);
stains(S,[[101.3,31.0,.9],[100.6,30.1,.6],[102.2,30.3,.45],[99.8,31.6,.5],[101.8,32.0,.38],[112,27,.7],[121,29,.8],[131,26,.6]]);
for(const[k,c,x,z,y]of[['taxi','#ffffff',104,18.6,PI/2],['bus','#1fa9c9',122,18.2,PI/2],['pickup','#ff4d4d',88,18.4,PI/2],['taxi','#f4d35e',138,18.6,PI/2],['pickup','#ffb300',113,11.8,-PI/2],['trishaw','',96,18.9,PI/2]]){const q=new Car(E,k,c);q.p.set(x,0,z);q.yaw=y;q.sync(0)}
const box=new Soundbox(S),fly={litter:new Butterfly(S,'litter',.52),betel:new Butterfly(S,'betel',.52),sound:new Butterfly(S,'sound',.52)};
const tossed=['snack','bottle','cup'].map(k=>{const m=litterMesh(k);m.scale.setScalar(1.3);S.add(m);return m});
const spitM=new THREE.MeshStandardMaterial({color:'#b0101e',roughness:.15}),spit=Array.from({length:14},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.017,10,8),spitM);m.castShadow=true;S.add(m);return m});
const burst=(()=>{const n=40,g=new THREE.BufferGeometry(),d=Array.from({length:n},()=>V(Math.random()-.5,Math.random()*.9+.1,Math.random()-.5).normalize().multiplyScalar(.7+Math.random()*1.5));g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:'#ffd95a',size:.075,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;S.add(m);return{m,at(c,u){m.visible=u>0&&u<1;const p=g.attributes.position;d.forEach((v,i)=>p.setXYZ(i,c.x+v.x*u*1.2,c.y+v.y*u*1.3-u*u*.8,c.z+v.z*u*1.2));p.needsUpdate=true;m.material.opacity=1-u}}})();

// ---- drawing people
const O=new THREE.Object3D();
function put(kind,clip,u,x,z,ry,{s=1,y=.02,lod=0}={}){O.position.set(x,y-GROUND*s,z);O.rotation.set(0,ry,0);O.scale.setScalar(s);O.updateMatrix();const r=rowOf(clip,u),e=O.matrix.elements;crowd.put(kind,lod,e,r,r,0,0,0)}
const T={litter:{kind:'litter'},betel:{kind:'betel'},sound:{kind:'sound',s:1.04}};
const clip=(k,t,o=0)=>((t/CLIPS[k][0]+o)%1+1)%1;
const setHero=(x,z,ry,p)=>{hero.o.visible=true;net.show(true);hero.o.position.set(x,.02-GROUND,z);hero.o.rotation.y=ry;hero.pose(p)};
const passers=(t,L)=>L.forEach(([k,c,x,z,ry],i)=>put(k,c,clip(c,t,i*.37),x,z,ry,{s:.96+i%3*.03,lod:1}));
const BACK=[['aunt','walk',86.5,23.2,-PI/2],['uncle','idle',90.5,35.2,1.2],['girl','talk',84.2,33,.9],['man','talk',85.4,33.9,-2.2],['girl','cheer2',82,28,1.6],['cook','idle',79,24.5,1.2]];

// poses for the net





const NOZ=V(0,0,1);
const SHOTS=[
 {id:'chase',n:'လိုက်ဖမ်း',h:'လမ်းမပေါ်က လိုက်ဖမ်းပွဲ',d:'ခေါင်းကြီး၊ ခြေတိုနဲ့ အရုပ်ကလေးပုံစံ၊ အရောင်တောက်တောက်။ သင်္ကြန်ပြီးနောက်နေ့ မနက်ခင်း၊ အမှိုက်တွေ ကျန်နေတဲ့ ဆူးလေလမ်း။',c:['#ffb81c','#0f5b54','#e2307a','#19c8dc','#7a1420'],hr:8,fov:36,run(t,dt){
   const k=t*3.5%44,x=88+k,z=28.4,u=clip('run',t);cam(x+7.4,1.55,z+2.9,x-.6,1.12,z-.1);
   setHero(x-1.55,z+.1,PI/2,RUNNET(u));net.update(hero,V(.75,0,.65),0,dt,t);
   put(T.litter.kind,'run',clip('run',t,.3),x+1.0,z+1.25,PI/2,T.litter);put(T.betel.kind,'run',clip('run',t,.62),x+1.5,z-.25,PI/2,T.betel);put(T.sound.kind,'run',clip('run',t,.1),x+.55,z-1.65,PI/2,T.sound);
   fly.litter.update(x+.85,2.12,z+1.25,PI/2,t,dt);fly.betel.update(x+1.35,2.16,z-.25,PI/2,t,dt);fly.sound.update(x+.4,2.20,z-1.65,PI/2,t,dt);passers(t,BACK)}},
 {id:'hero',n:'ဖိုးသား',h:'ဖိုးသား၊ လိပ်ပြာဖမ်းသမား',d:'အဘိုးရဲ့ ဝါးရိုးပိုက်ကွန်၊ ခေါင်းပေါ်တင် မျက်မှန်ကြီး၊ ရှမ်းလွယ်အိတ်၊ လိပ်ပြာတံဆိပ်အင်္ကျီ။ အဝေးကနေ အဝါရောင်နဲ့ ပိုက်ကွန်ကွင်းကို ချက်ချင်း သိသာအောင် လုပ်ထားတယ်။',c:['#ffb81c','#0b8f8a','#0f5b54','#d3202f','#fff8e4'],hr:8,fov:30,run(t,dt){
   cam(104.6,1.55,31.0,97.9,1.52,27.75);setHero(98,28,PI/2-.38,READY(t));net.update(hero,V(-.55,0,-.3),0,dt,t);fly.litter.update(98.9,2.05+.08*sin(t),29.0,PI/2,t,dt);passers(t,BACK)}},
 {id:'litter',n:'အမှိုက်ပစ်',h:'အမှိုက်ပစ် တောသား',d:'ဖုန်းပဲကြည့်ပြီး နောက်ကို ဖြတ်ခနဲ ပစ်တယ်။ ဘေးမှာ အမှိုက်ပုံး ရှိလျက်သား။ လိပ်ပြာတောင်ပံက ကြွပ်ကြွပ်အိတ် အစင်းရောင်။',c:['#e2307a','#f4f1ea','#2b4f8f','#ff4f86','#2f8df0'],hr:8,fov:30,run(t,dt){
   cam(98.4,1.35,30.6,93.4,1.12,26.55);const u=clip('toss',t),x=93.5,z=26.6,ry=.92;put(T.litter.kind,'toss',u,x,z,ry,T.litter);
   const n=Math.floor(t/CLIPS.toss[0])%3;tossed.forEach((m,i)=>{m.visible=i===n;if(i!==n)return;const f=V(sin(ry),0,cos(ry)),r=V(cos(ry),0,-sin(ry));let y,q,sd;if(u<.46){const k=ss(.28,.44,u);q=mix(.24,-.04,k);y=mix(.72,1.27,k);sd=mix(.27,.46,k)}else{const k=(u-.46)/.54;q=-.06-1.9*k;y=max(.05,1.27+1.7*k-3.4*k*k);sd=.46+.35*k}m.position.set(x+f.x*q+r.x*sd,y,z+f.z*q+r.z*sd);m.rotation.set(u>.46?u*13:0,ry,u>.46?u*8:.2)});
   fly.litter.update(93.35,2.14,26.6,ry,t,dt);passers(t,BACK)}},
 {id:'betel',n:'ကွမ်းထွေး',h:'ကွမ်းထွေး တောသား',d:'ပါးဖောင်းဖောင်း၊ နှုတ်ခမ်းနီနီ။ ကြမ်းပေါ်က အနီကွက်တွေက ဂိမ်းထဲမှာ ချော်လဲစေတဲ့ နေရာတွေ။ တောင်ပံက ကွမ်းရွက်။',c:['#5f8f3a','#f3e2b0','#7a1420','#a50f1c','#8fd04a'],hr:15.5,fov:30,run(t,dt){
   cam(105.9,1.40,32.6,100.7,1.05,30.2);const u=clip('spit',t),x=100.2,z=30.2,ry=1.05;put(T.betel.kind,'spit',u,x,z,ry,T.betel);const f=V(sin(ry),0,cos(ry));
   spit.forEach((m,i)=>{const k=(u-.44-i*.012)/.17;m.visible=k>0&&k<1;if(!m.visible)return;const q=.42+k*(.72+(i%5)*.06),y=.98+.08*k-1.06*k*k,w=(i%3-1)*.05*k;m.position.set(x+f.x*q+f.z*w,max(.03,y),z+f.z*q-f.x*w);m.scale.setScalar(.8+(i*7%5)*.28)});
   fly.betel.update(100.0,2.18,30.2,ry,t,dt);passers(t,BACK)}},
 {id:'sound',n:'Soundbox',h:'ဆောင်းဘောက်စ်ဘုရင် (boss)',d:'ညဘက်မှာ နီယွန်ရောင်နဲ့ သီချင်းအကျယ်ကြီး။ အသံလှိုင်းကွင်းတွေက ကစားသမားကို တွန်းထုတ်တယ်။ ဘေးက အဒေါ်ကြီး နားပိတ်နေပြီ။',c:['#1d1b2e','#19d3e6','#ff3fb4','#3a1560','#ffc21a'],hr:19.6,fov:32,run(t,dt){
   cam(120.0,1.5,31.4,113.1,1.25,27.6);E.fill.position.set(116.2,2.6,28.6);E.fill.color.set('#ffc4c8');E.fill.intensity=13;box.o.visible=true;box.o.position.set(113.3,.02,28.25);box.o.rotation.y=1.02;box.update(t);put(T.sound.kind,'boom',clip('boom',t),113.9,26.75,1.15,T.sound);
   put('gran','ears',clip('ears',t),113.4,25.1,1.2,{s:.94});put('auntX','ears',clip('ears',t,.4),111.6,30.4,1.3);put('man','ears',clip('ears',t,.7),112.4,23.9,1.2);fly.sound.update(113.7,2.36,26.75,1.05,t,dt,1.6)}},
 {id:'catch',n:'ဖမ်းမိပြီ',h:'အုပ်လိုက်ပြီ!',d:'ပိုက်ကွန်အုပ်လိုက်တာနဲ့ တောကျင့်လိပ်ပြာ ထွက်သွားတယ်။ ပြီးရင် လူက စည်းကမ်းရှိသူ ပြန်ဖြစ်တယ်။',c:['#ffb81c','#fff8e4','#ff7fb0','#d3202f','#ffd95a'],hr:8,fov:34,run(t,dt){
   cam(104.6,1.75,33.6,98.1,1.5,28.25);const u=t%6.4,p=ss(.55,.85,u)*(1-ss(5.9,6.3,u)),hx=97.0,hz=29.35,ry=1.92;setHero(hx,hz,ry,mixPose(LIFT,PRESS(t),p));
   const f=V(sin(ry),0,cos(ry)),n=f.clone().multiplyScalar(1-p).add(V(0,p,0));net.update(hero,n,p,dt,t);
   if(!net.end){hero.pose(PRESS(0));net.update(hero,V(0,1,0),1,0,0);net.end=V(net.c.x,0,net.c.z);hero.pose(mixPose(LIFT,PRESS(t),p));net.update(hero,n,p,0,t);net.pc=null}const c=net.end;put(p<.5?'litter':u<2.6?'litterOh':'litterOk',p>.5&&u<2.6?'trapped':'talk',clip(p>.5&&u<2.6?'trapped':'talk',t),c.x,c.z,1.05);
   const r=ss(1.2,2.6,u);fly.litter.set(u>1.15&&u<6);fly.litter.o.scale.setScalar(.25+.45*r);fly.litter.update(c.x+.25*r,1.75+.80*r,c.z+.35*r,PI/2-.35,t,dt,1.1,-.35);burst.at(V(c.x,1.7,c.z),(u-1.15)/1.3);passers(t,BACK)}},
 {id:'wings',n:'လိပ်ပြာများ',h:'တောကျင့်လိပ်ပြာများ',d:'မကောင်းတဲ့အကျင့်တစ်ခုစီက လိပ်ပြာတစ်မျိုးစီ။ ဖမ်းမိတိုင်း အယ်လ်ဘမ်ထဲ ဗဟုသုတကတ် တစ်ကတ် ရမယ်။',c:['#ff4f86','#2f8df0','#8fd04a','#d8202a','#19e3f2'],hr:18,fov:36,run(t,dt){
   cam(105,1.75,29.6,98,1.72,28.1);[['litter',29.72],['betel',28.28],['sound',26.86]].forEach(([k,z],i)=>{fly[k].o.scale.setScalar(.98);fly[k].update(99.3,1.72+(i===1?.12:-.06),z,PI/2+.15,t+i*.8,dt,.55,-.12)});passers(t,BACK)}},
];
// ---- camera: each shot sets a base view, dragging orbits it
let yaw=0,pit=0,zoom=1,drag=null,cur=0,t0=0,hour=null;const tgt=V(0,0,0),off=V(0,0,0),sph=new THREE.Spherical();
function cam(x,y,z,a,b,c){tgt.set(a,b,c);sph.setFromVector3(off.set(x-a,y-b,z-c));sph.theta+=yaw;sph.phi=min(1.62,max(.35,sph.phi+pit));sph.radius*=zoom*(E.cam.aspect<1?1.25:1);off.setFromSpherical(sph);E.cam.position.copy(tgt).add(off);E.cam.position.y=max(.25,E.cam.position.y);E.cam.lookAt(tgt)}
const cv=$('#cv');cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pit=min(.3,max(-1,pit-(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>drag=null;cv.addEventListener('wheel',e=>{e.preventDefault();zoom=min(1.8,max(.6,zoom*Math.exp(e.deltaY*.001)))},{passive:false});
const HOURS=[['မနက်',8],['ညနေ',18],['ည',19.6]],bt=(p,n,f)=>{const q=document.createElement('button');q.type='button';q.textContent=n;q.onclick=f;$(p).append(q);return q};
const sb=SHOTS.map((s,i)=>bt('#shots',s.n,()=>go(i))),hb=HOURS.map(([n,h])=>bt('#hours',n,()=>setH(h)));
function setH(h){hour=h;E.setHour(h);hb.forEach((q,i)=>q.setAttribute('aria-pressed',HOURS[i][1]===h))}
function hide(){E.fill.intensity=0;hero.o.visible=false;net.show(false);box.o.visible=false;burst.m.visible=false;for(const k in fly)fly[k].set(false);[...tossed,...spit].forEach(m=>m.visible=false)}
function go(i){cur=i;const s=SHOTS[i];yaw=pit=0;zoom=1;t0=E.t;hide();for(const k in fly)fly[k].o.scale.setScalar(.52);net.pc=null;net.vel.set(0,0,0);E.cam.fov=s.fov;E.size();setH(s.hr);const F={chase:Object.keys(fly),hero:['litter'],litter:['litter'],betel:['betel'],sound:['sound'],catch:[],wings:Object.keys(fly)}[s.id];F.forEach(k=>fly[k].set(true));
  $('#cap h2').textContent=s.h;$('#cap p').textContent=s.d;$('.pal').innerHTML=s.c.map(c=>`<i style="background:${c}"></i>`).join('');sb.forEach((q,j)=>q.setAttribute('aria-pressed',i===j));sb[i].scrollIntoView({block:'nearest',inline:'center'})}
function frame(dt){const s=SHOTS[cur],t=E.t-t0;crowd.begin();s.run(t,dt);crowd.end();W.update(tgt.x,tgt.z);E.render(tgt,s.id==='chase'?26:20,dt)}
go(max(0,SHOTS.findIndex(s=>s.id===Q.get('shot'))));W.force=true;for(let i=0;i<900;i++){W.update(98,28);if(i>40&&W.settled)break;await new Promise(r=>setTimeout(r,8))}bar(1);
window.art={go,E,SHOTS,seek(i,t){go(i);for(let k=0;k<30;k++){E.t=t0+t-(30-k)/60;const s=SHOTS[i];crowd.begin();s.run(E.t-t0,1/60);crowd.end()}frame(1/60)}};
let last=performance.now(),frozen=Q.has('still');function loop(n){const dt=min(.05,(n-last)/1000);last=n;if(!frozen)frame(dt);requestAnimationFrame(loop)}
frame(.016);$('#load').classList.add('off');window.ready=1;requestAnimationFrame(loop);
