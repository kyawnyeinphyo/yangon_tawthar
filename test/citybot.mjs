// Cycles the real street map headless and cleans neighbourhoods. usage: node test/citybot.mjs [seed] [neighbourhoods]
import fs from 'node:fs';import zlib from 'node:zlib';
import {MapData,resolvePlaces} from '../src/mapdata.js';import {World} from '../src/world.js';import {Graph} from '../src/vehicle.js';import {City} from '../src/city.js';import {cityEnv} from '../src/cityenv.js';
const seed=+process.argv[2]||1,goal=+process.argv[3]||4;let b=fs.readFileSync(new URL('../public/map.bin',import.meta.url));if(b[0]===31)b=zlib.gunzipSync(b);
const W=Object.create(World.prototype),M=W.M=new MapData(JSON.parse(b));resolvePlaces(M);W.edges=new Map();W.rects=[];for(const q of M.b)W.addPoly(q.q);for(const q of[M.hall,M.court,M.church])W.addPoly(q);for(const a of M.water)W.addPoly(a.q,1);
const env=cityEnv(W),G=new Graph(M),s=new City({seed,env}),{hypot,atan2,sin,cos}=Math;
if(seed===1)for(const h of s.hoods){const r=G.route(s.h.x,s.h.z,h.x,h.z);console.log(h.id.padEnd(9),h.x|0,h.z|0,'route',r?(r.reduce((a,p,i)=>i?a+hypot(p[0]-r[i-1][0],p[1]-r[i-1][1]):0,0)/1000).toFixed(1)+'km':'NONE')}
let path=null,pi=0,to=null,tgt=null,think=0,stuck=0,lx=s.h.x,lz=s.h.z,ride=0,T0=Date.now(),I={mx:0,mz:0},ev={},t=0,at=0,worst=0,side=0,way=1;const times=[];
while(s.cleaned<goal&&t<3000){t+=1/60;think-=1/60;const h=s.h;if(think<=0){think=.15;const q=s.next(),here=s.hood===q&&hypot(h.x-q.x,h.z-q.z)<160;let x,z;tgt=null;
    if(here){const L=s.n.filter(n=>n.mark&&s.free(n)&&!(n.skip>t)).sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z));tgt=L[0];if(tgt){x=tgt.x;z=tgt.z}else{const w=h.bag>=8?{x:s.bin(h.x,h.z)[0],z:s.bin(h.x,h.z)[1]}:s.trash.filter(q=>!q.claim).sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z))[0]||q;x=w.x;z=w.z}path=null;const D=hypot(x-h.x,z-h.z);if(D>9){const r=G.route(h.x,h.z,x,z);if(r)for(const p of r)if(hypot(p[0]-h.x,p[1]-h.z)>5){[x,z]=p;break}}}
    else{if(!path||to!==q){to=q;path=G.route(h.x,h.z,q.x,q.z)||[[q.x,q.z]];pi=0}while(pi<path.length-1&&hypot(path[pi][0]-h.x,path[pi][1]-h.z)<7)pi++;[x,z]=path[pi]}
    stuck=hypot(h.x-lx,h.z-lz)<.25&&h.st==='move'&&side<=0?stuck+1:0;lx=h.x;lz=h.z;if(stuck>5){side=8;way=-way;stuck=0;path=null;if(tgt)tgt.skip=t+15;worst++}const a=atan2(x-h.x,z-h.z)+(side-->0?1.9*way:0);I={mx:sin(a),mz:cos(a),run:!here,swing:!!tgt&&hypot(tgt.x-h.x,tgt.z-h.z)<(h.ride?5:2.8)}}
  s.step(1/60,I);I.swing=false;if(h.ride)ride+=1/60;for(const e of s.take()){ev[e.k]=(ev[e.k]||0)+1;if(e.k==='clean'){times.push(e.hood.id+' '+(t-at|0)+'s');at=t}}
  if(!Number.isFinite(h.x+h.z+s.meter)||env.inside(h.x,h.z))throw Error('bad hero position '+h.x+','+h.z+' t='+t);if(s.trash.length>400||s.n.length>30)throw Error('leak '+s.trash.length+' '+s.n.length)}
console.log('seed',seed,'cleaned',s.cleaned+'/'+goal,'game',(t|0)+'s','real',((Date.now()-T0)/1000).toFixed(1)+'s','ms/step',((Date.now()-T0)/t/60).toFixed(2),'|',times.join(', '),'| detours',worst,JSON.stringify(ev),'people',s.n.length,'trash',s.trash.length,'cells',s.cells.size);
const r=new City({seed,env,save:s.state()});if(r.cleaned!==s.cleaned||hypot(r.h.x-s.h.x,r.h.z-s.h.z)>1)throw Error('save does not restore');if(s.cleaned<goal)process.exitCode=1;
