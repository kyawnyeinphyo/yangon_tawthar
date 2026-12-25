// Plays whole matches headless. skill: reaction delay + aim error. usage: node test/bot.mjs
import {Sim,ZONE,BINS} from '../src/sim.js';
const trees=[[82,24,.45],[100,23,.45],[118,23.5,.45],[136,24,.45]];
export function play(seed,skill){const s=new Sim({seed,solids:trees});let tgt=null,think=0,I={mx:0,mz:0},ev={},t=0;const R=()=>s.r();
  while(!s.over&&t<260){t+=1/60;think-=1/60;const h=s.h;if(think<=0){think=skill.delay*(.6+R()*.8);const L=s.n.filter(n=>n.mark&&s.free(n)).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z));tgt=L[0]||null;let x,z;if(skill.idle){x=h.x;z=h.z}else if(tgt){x=tgt.x;z=tgt.z}else if(h.bag>=6){const b=s.bin(h.x,h.z);x=b[0];z=b[1]}else{const q=s.trash.filter(q=>!q.claim).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];x=q?.x??110;z=q?.z??35}
      const d=Math.hypot(x-h.x,z-h.z),a=Math.atan2(x-h.x,z-h.z)+(R()-.5)*skill.err;I={mx:d<.2?0:Math.sin(a),mz:d<.2?0:Math.cos(a)};if(skill.random)I.swing=R()<.5;else I.swing=!!tgt&&d<skill.range}
    s.step(1/60,I);if(h.st!=='move')I.swing=false;for(const e of s.take())ev[e.k]=(ev[e.k]||0)+1;
    for(const o of[h,...s.n])if(!(o.x>=ZONE.x0-.01&&o.x<=ZONE.x1+.01&&o.z>=ZONE.z0-.01&&o.z<=ZONE.z1+.01))throw Error('out of zone '+JSON.stringify(o));if(!Number.isFinite(s.meter))throw Error('NaN')}
  return{r:s.over,left:s.left|0,stars:s.stars,meter:s.meter|0,...s.stats,slip:ev.slip||0,miss:ev.miss||0,fixed:ev.fixed||0,flee:ev.flee||0}}
const SK={good:{delay:.12,err:.15,range:3.0},casual:{delay:.38,err:.6,range:2.7},clumsy:{delay:.8,err:1.3,range:2.4},spam:{delay:.4,err:.8,random:1},idle:{delay:1,err:0,idle:1}};
for(const k in SK){const L=Array.from({length:16},(_,i)=>play(i+1,SK[k])),av=q=>(L.reduce((a,b)=>a+b[q],0)/L.length).toFixed(1);console.log(k.padEnd(7),'win',L.filter(x=>x.r==='win').length+'/16','stars',av('stars'),'left',av('left'),'meter',av('meter'),'catch',av('catches'),'stealth',av('stealth'),'wrong',av('wrong'),'miss',av('miss'),'slip',av('slip'),'bin',av('binned'),'fixed',av('fixed'))}
