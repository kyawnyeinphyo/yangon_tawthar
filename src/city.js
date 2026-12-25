// The whole city by bicycle. Same rules as sim.js, but people, litter and bins stream in around the hero.
// Still no three.js and no DOM: walls come in through env = {M, bump(o,r), free(x,z), cars()}.
import {Sim} from './sim.js';
import {ll} from './mapdata.js';
const {sin,cos,atan2,hypot,min,max,abs,PI,floor}=Math,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},cl=(x,a,b)=>max(a,min(b,x));
export const LEAP=.55,OFFT=.8,ON=.8,OFF=.62; // seconds, and metres beside the bicycle
export const CELL=64,FROM=40,GAIN=1.25;
export const HOODS=[
 {id:'sule',n:'ဆူးလေ',xz:[97,30]},{id:'pansodan',n:'ပန်းဆိုးတန်း',at:[16.7690,96.1640]},{id:'china',n:'တရုတ်တန်း',at:[16.7752,96.1500]},{id:'bogyoke',n:'ဗိုလ်ချုပ်ဈေး',at:[16.7800,96.1550]},
 {id:'thein',n:'သိမ်ဖြူ',at:[16.7790,96.1690]},{id:'kandaw',n:'ကန်တော်ကြီး',at:[16.7930,96.1620]},{id:'park',n:'ပြည်သူ့ဥယျာဉ်',at:[16.7985,96.1465]},{id:'bahan',n:'ဗဟန်း',at:[16.8090,96.1560]},
 {id:'tamwe',n:'တာမွေ',at:[16.8080,96.1720]},{id:'myay',n:'မြေနီကုန်း',at:[16.8050,96.1350]},{id:'hledan',n:'လှည်းတန်း',at:[16.8250,96.1300]},{id:'inya',n:'အင်းယား',at:[16.8375,96.1343]}];
const LOOKS=['aunt','girl','man','uncle','gran','cook'],BAD=['litter','litterB','betel','betelB'];
export class City extends Sim{
  constructor({seed=1,env,save}={}){super({seed,bare:true});this.env=env;this.city=true;this.zone={x0:-1e6,x1:1e6,z0:-1e6,z1:1e6};this.bagMax=20;this.cells=new Map();this.live=new Set();this.near=[];this.pt=0;
    this.hoods=HOODS.map(h=>{const[x,z]=h.xz||ll(...h.at),q=h.xz?{x,z}:env.M.near(x,z,9,5)||{x,z};return{...h,x:q.x,z:q.z,p:cl(save?.p?.[h.id]??FROM,0,100)}});
    if(save?.stats)Object.assign(this.stats,save.stats);const h=this.h;if(Number.isFinite(save?.x)&&Number.isFinite(save?.z)&&this.clear(save.x,save.z)){h.x=save.x;h.z=save.z}
    h.ride=true;h.steer=0;h.hop=0;h.bike={x:h.x,z:h.z,ry:h.ry};this.hood=this.hoodAt(h.x,h.z);this.meter=this.hood.p;this.stream();for(let i=0;i<16;i++)this.populate(14,55)}
  state(){const p={};for(const h of this.hoods)p[h.id]=Math.round(h.p*10)/10;return{p,x:this.h.x,z:this.h.z,stats:{...this.stats}}}
  hoodAt(x,z){return this.hoods.reduce((a,b)=>hypot(b.x-x,b.z-z)<hypot(a.x-x,a.z-z)?b:a)}
  get cleaned(){return this.hoods.filter(h=>h.p>=100).length}
  next(){const h=this.h;return this.hoods.filter(q=>q.p<100).sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z))[0]||null}
  // ---- places
  clear(x,z,r=.4){const o={x,z,y:0};if(!this.env.free(x,z))return false;this.env.bump(o,r);return hypot(o.x-x,o.z-z)<.02}
  // a spot on the pavement, d0..d1 from here; with a heading, somewhere ahead
  place(x,z,d0,d1,ry,rnd=()=>this.r()){for(let i=0;i<10;i++){const a=ry===undefined?rnd()*2*PI:ry+(rnd()-.5)*2.4,d=d0+(d1-d0)*rnd(),q=this.env.M.near(x+sin(a)*d,z+cos(a)*d,0,1);if(!q)continue;const s=rnd()<.5?-1:1,o=q.s.w/2+.6+rnd()*1.8,X=q.x-q.uz*s*o,Z=q.z+q.ux*s*o,e=hypot(X-x,Z-z);if(e<d0*.7||e>d1*1.4||this.env.M.dist(X,Z)<.3||!this.clear(X,Z))continue;return{x:X,z:Z,ry:atan2(q.uz*s,-q.ux*s)}}return null}
  bump(o,r){this.env.bump(o,r)}
  block(x,z){return this.clear(x,z,.5)?0:2}
  aim(n){n.stuck=0;const p=this.place(n.x,n.z,5,17);if(p){n.tx=p.x;n.tz=p.z}else{const a=this.rn(-PI,PI);n.tx=n.x+sin(a)*6;n.tz=n.z+cos(a)*6}}
  bin(x,z){let b=null,m=1e9;for(const q of this.near){const d=hypot(q[0]-x,q[1]-z);if(d<m){m=d;b=q}}return b||[x+8,z+8,0]}
  // ---- streaming: each cell has its own bin and litter, and remembers what was cleaned
  cell(i,j){const k=i+','+j;let c=this.cells.get(k);if(c)return c;let s=abs((i*73856093^j*19349663)|0)%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647;for(let q=0;q<4;q++)r();
    const x=(i+.5)*CELL,z=(j+.5)*CELL,b=this.place(x,z,0,CELL*.45,undefined,r);c={i,j,trash:[],stains:[],bin:b&&hypot(b.x-x,b.z-z)<CELL*.7?[b.x,b.z,b.ry]:null};
    const h=this.hoodAt(x,z),n=h.p>=100?1:2+floor(r()*5);for(let q=0;q<n;q++){const p=this.place(x,z,0,CELL*.5,undefined,r);if(p)c.trash.push({id:this.nid++,x:p.x,z:p.z,kind:floor(r()*6),ry:r()*6.28,owner:0})}
    if(h.p<100&&r()<.25){const p=this.place(x,z,0,CELL*.5,undefined,r);if(p)c.stains.push({id:this.nid++,x:p.x,z:p.z,s:.65+r()*.2})}this.cells.set(k,c);return c}
  stream(){const ci=floor(this.h.x/CELL),cj=floor(this.h.z/CELL);if(this._ci===ci&&this._cj===cj)return;this._ci=ci;this._cj=cj;const want=new Set();for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)want.add(this.cell(ci+i,cj+j));
    const out=q=>abs(floor(q.x/CELL)-ci)>2||abs(floor(q.z/CELL)-cj)>2;for(const L of['trash','stains']){const keep=[];for(const q of this[L])if(out(q)){delete q.claim;const c=this.cells.get(floor(q.x/CELL)+','+floor(q.z/CELL));if(c&&c[L].length<12)c[L].push(q)}else keep.push(q);this[L]=keep}
    this.live=want;for(const c of want){this.trash.push(...c.trash.splice(0));this.stains.push(...c.stains.splice(0))}this.near=[...want].map(c=>c.bin).filter(Boolean)}
  populate(d0,d1){const h=this.h;for(let i=this.n.length-1;i>=0;i--){const n=this.n[i];if(n.st!=='held'&&hypot(n.x-h.x,n.z-h.z)>95){if(n.job)delete n.job.claim;this.n.splice(i,1)}}
    const bad=this.n.filter(n=>n.guilty).length,want=this.hood.p>=100?2:7,need=bad<want;if(this.n.length>=26||!need&&this.n.length>=20)return;
    const p=this.place(h.x,h.z,d0,d1,h.v>5?h.ry:undefined);if(!p)return;if(need){const k=this.pk(BAD);this.make({look:k,type:k.startsWith('litter')?'litter':'betel',act:this.rn(.5,6)},p.x,p.z)}else if(this.r()<.2)this.make({look:this.pk(['litter','litterB']),type:'tidy'},p.x,p.z);else this.make({look:this.pk(LOOKS),type:'calm'},p.x,p.z)}
  // ---- scoring goes to the neighbourhood you are in; what happens out of sight costs nothing
  score(v,why,x,z){if(why==='bad'){if(hypot(x-this.h.x,z-this.h.z)>28)return;v=-1}const q=this.hood;if(q.p<100){q.p=cl(q.p+(v>0?v*GAIN:v),10,100);if(q.p>=100){this.emit('clean',{hood:q,done:this.cleaned});if(this.cleaned===this.hoods.length)this.end('win')}}this.meter=q.p;this.emit('score',{v,why,x,z})}
  end(k){this.over=k;this.stars=3;this.emit('end',{r:k})}
  step(dt,I){if(this.over)return;this.t+=dt;if((this.comboT-=dt)<=0)this.combo=0;this.hero(dt,I);this.stream();for(const n of this.n)this.walk(n,dt);this.part();if((this.pt+=dt)>.12){this.pt=0;this.populate(40,72);const q=this.hoodAt(this.h.x,this.h.z);if(q!==this.hood&&!(this.h.st==='held')){this.hood=q;this.meter=q.p;this.emit('enter',{hood:q})}}}
  // ---- the bicycle. On foot around it: leap (jump off to catch), off, back (run to it), on
  side(b,k){return[b.x-cos(b.ry)*k,b.z+sin(b.ry)*k]}
  park(){const h=this.h;h.ride=false;h.bike={x:h.x,z:h.z,ry:h.ry,v:h.v};h.steer=0}
  go2(st){this.h.st=st;this.h.t=0}
  roll(dt){const b=this.h.bike,h=this.h;if(!(b.v>0))return;b.v=max(0,b.v-dt*17);const ox=b.x,oz=b.z;b.x+=sin(b.ry)*b.v*dt;b.z+=cos(b.ry)*b.v*dt;this.bump(b,.42);const d=hypot(h.x-b.x,h.z-b.z);if(d<1.25&&h.t>.25&&d<hypot(h.x-ox,h.z-oz)){b.x=ox;b.z=oz;b.v=0}}
  mount(){const h=this.h,b=h.bike;if(h.ride){h.stop=1;return}if(hypot(b.x-h.x,b.z-h.z)>12){b.ry=h.ry;b.v=0;b.x=h.x+cos(h.ry)*OFF;b.z=h.z-sin(h.ry)*OFF;this.emit('call')}this.go2('back')}
  prey(R){const h=this.h;let b=null,bd=R;for(const n of this.n){if(!this.free(n))continue;const dx=n.x-h.x,dz=n.z-h.z,d=hypot(dx,dz)+(n.mark?0:1.6);if(d<bd&&abs(wrap(atan2(dx,dz)-h.ry))<1.25){bd=d;b=n}}return b}
  hero(dt,I){const h=this.h,b=h.bike;if(!h.ride)this.roll(dt);if(I.mount&&h.st==='move'){h.hop=0;this.mount()}else if(I.mount&&h.st==='back'){h.hop=0;h.st='move'}
    if(h.ride&&h.st==='move')return this.cycle(dt,I);
    if(h.st==='leap'){h.t+=dt;const n=h.prey&&this.free(h.prey)?h.prey:null,left=max(.02,LEAP-h.t);if(n){const a=atan2(n.x-h.x,n.z-h.z);h.dir=a;h.v=min(11,max(0,hypot(n.x-h.x,n.z-h.z)-(n.st==='flee'?1.05:1.85))/left)}else h.v=2.4;h.ry=wrap(h.ry+wrap(h.dir-h.ry)*min(1,dt*9));h.x+=sin(h.dir)*h.v*dt;h.z+=cos(h.dir)*h.v*dt;this.bump(h,.32);this.cars(h);if(h.t>=LEAP){h.st='move';h.v=0;h.cd=0;h.prey=null;this.wide=.7;super.hero(dt,{mx:0,mz:0,swing:true})}return}
    if(h.st==='off'||h.st==='on'){const on=h.st==='on',T=on?ON:OFFT;h.t+=dt;h.v=0;const u=min(1,h.t/T),q=on?1-u:u,k=cl((q-.3)/.6,0,1),[x,z]=this.side(b,OFF*k*k*(3-2*k));h.x=x;h.z=z;h.ry=wrap(h.ry+wrap(b.ry-h.ry)*min(1,dt*12));if(u<1)return;h.st='move';h.t=0;if(on){h.ride=true;h.ry=b.ry;h.hop=0;h.cd=max(h.cd,.15);this.emit('on')}else{this.bump(h,.32);this.emit('off')}return}
    if(h.st==='back'){h.t+=dt;h.cd-=dt;if(I.swing&&h.cd<=0)h.st='move';else{const[x,z]=this.side(b,OFF),dx=x-h.x,dz=z-h.z,d=hypot(dx,dz);if(d<.12&&!(b.v>0)){h.x=x;h.z=z;this.go2('on');return}if(h.t>2.6){b.ry=h.ry;b.v=0;b.x=h.x+cos(h.ry)*OFF;b.z=h.z-sin(h.ry)*OFF;this.go2('on');return}h.v+=(min(4.6,.8+d*4)-h.v)*min(1,dt*9);h.ry=wrap(h.ry+wrap(atan2(dx,dz)-h.ry)*min(1,dt*11));const st=min(d,h.v*dt);h.x+=dx/(d||1)*st;h.z+=dz/(d||1)*st;if(d>.6){this.bump(h,.3);this.cars(h)}return}}
    super.hero(dt,I);this.cars(h);if(h.st!=='swing')this.wide=0;if(h.st==='move'&&h.hop)this.go2('back')}
  cycle(dt,I){const h=this.h;if(I.swing&&h.cd<=0){h.stop=0;h.hop=1;h.prey=this.prey(6.5);h.dir=h.prey?atan2(h.prey.x-h.x,h.prey.z-h.z):h.ry;this.park();this.go2('leap');this.emit('leap');return}
      h.t+=dt;h.safe-=dt;h.cd-=dt;const l=h.stop?0:min(1,hypot(I.mx,I.mz)),da=l>.05?wrap(atan2(I.mx,I.mz)-h.ry):0,back=abs(da)>2.3&&h.v>2.5;let want=l<.05?0:(I.run?14.5:9.5)*max(.35,l)*(1-min(.55,abs(da)*.32));if(back)want=0;
      h.v+=cl(want-h.v,-dt*(h.stop?15:l<.05?4.5:back?16:9),dt*(I.run?6.5:5));const rate=(3.3/(1+h.v*.07))*(h.v<.6?.8:1),turn=cl(da*4,-rate,rate)*(back?.35:1);h.ry=wrap(h.ry+turn*dt);h.steer+=(turn/rate-h.steer)*min(1,dt*9);
      const ox=h.x,oz=h.z;h.x+=sin(h.ry)*h.v*dt;h.z+=cos(h.ry)*h.v*dt;const px=h.x,pz=h.z;this.bump(h,.42);this.cars(h);const lost=hypot(h.x-px,h.z-pz);if(lost>1e-4){const k=hypot(h.x-ox,h.z-oz)/max(1e-5,h.v*dt);if(k<.55&&h.v>5)this.emit('crash');h.v*=max(.2,min(1,k))}
      h.bike.x=h.x;h.bike.z=h.z;h.bike.ry=h.ry;this.sweep(1);if(h.stop&&h.v<.4){h.stop=0;this.park();h.bike.v=0;h.v=0;this.go2('off')}}
  cars(h){for(const c of this.env.cars?.()||[]){for(const e of[-c.len,0,c.len]){const x=c.x+sin(c.ry)*e,z=c.z+cos(c.ry)*e,dx=h.x-x,dz=h.z-z,d=hypot(dx,dz),m=c.r+.38;if(d<m&&d>1e-4){h.x=x+dx/d*m;h.z=z+dz/d*m}}}}
}
