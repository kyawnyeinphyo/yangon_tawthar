// Game rules only: no three.js, no DOM, so a bot can play it in node.
const {sin,cos,atan2,hypot,min,max,abs,PI,floor}=Math;
export const ZONE={x0:70,x1:156,z0:21.8,z1:56},START=[97,30],TIME=210,GOAL=100,BAG=10,REACH=1.95;
export const BINS=[[90.5,34.5,-.4],[110,22.9,PI],[126,23.2,PI],[142,23.2,PI],[80,44,.6],[118,46,PI*.9],[146,45,-1.6]];
export const ACT={toss:1.9,spit:2.6};
const CL=[[88,27,7,14],[101,25,7,12],[116,27,8,13],[134,28,9,12],[84,42,7,8],[108,45,8,9],[138,45,8,8]];
const STAINS=[[104,34,.9],[121,30,.8],[131,37,.7],[90,38,.75]];
const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},cl=(x,a,b)=>max(a,min(b,x));
export class Sim{
  constructor({seed=1,solids=[],bare}={}){this.zone=ZONE;this.bins=BINS;this.bagMax=BAG;this.wide=0;this.s=seed*7919%2147483647||1;this.solids=[...solids,...BINS.map(([x,z])=>[x,z,.42])];this.ev=[];this.t=0;this.left=TIME;this.meter=35;this.over=null;this.nid=1;this.combo=0;this.comboT=0;
    this.stats={catches:0,litter:0,betel:0,stealth:0,wrong:0,binned:0,best:0};this.trash=[];this.stains=STAINS.map(([x,z,s])=>({id:this.nid++,x,z,s}));
    this.h={x:START[0],z:START[1],ry:0,v:0,st:'move',t:0,bag:0,safe:0,cd:0};
    if(bare){this.stains=[];this.n=[];return}
    for(const[x,z,r,n]of CL)for(let i=0;i<n;i++){const a=this.r()*2*PI,d=r*this.r()**.7;this.drop(cl(x+cos(a)*d,ZONE.x0,ZONE.x1),cl(z+sin(a)*d,ZONE.z0,ZONE.z1))}
    this.n=[];for(const k of['aunt','girl','man','uncle','gran','cook'])this.spawn({look:k,type:'calm'});this.spawn({look:'litterB',type:'tidy'});this.spawn({look:'litter',type:'tidy'});
    for(const k of['litter','betel','litterB','betelB'])this.spawn({look:k,type:k.startsWith('litter')?'litter':'betel'});
    this.n.at(-4).x=104;this.n.at(-4).z=32;this.n.at(-4).act=3;this.refill=0}
  r(){return(this.s=this.s*16807%2147483647)/2147483647}
  rn(a,b){return a+(b-a)*this.r()} pk(a){return a[floor(this.r()*a.length)]}
  emit(k,o={}){this.ev.push({k,...o})}
  drop(x,z,owner=0){const o={id:this.nid++,x,z,kind:floor(this.r()*6),ry:this.r()*6.28,owner};this.trash.push(o);return o}
  spawn(o,edge){return this.make(o,edge?(this.r()<.5?this.zone.x0+.5:this.zone.x1-.5):this.rn(this.zone.x0+4,this.zone.x1-4),this.rn(this.zone.z0+2,this.zone.z1-4))}
  make(o,x,z){const n={id:this.nid++,x,z,ry:this.rn(-PI,PI),sp:this.rn(1.0,1.45),st:'walk',t:0,mark:false,act:this.rn(5,14),stam:3.2,wait:0,clip:'walk',...o};n.guilty=n.type==='litter'||n.type==='betel';this.aim(n);this.n.push(n);return n}
  aim(n){let k=0;do{n.tx=this.rn(this.zone.x0+2,this.zone.x1-2);n.tz=this.rn(this.zone.z0+1.5,this.zone.z1-3);k++}while(k<8&&(hypot(n.tx-n.x,n.tz-n.z)<9||this.solids.some(s=>hypot(s[0]-n.tx,s[1]-n.tz)<s[2]+.8)));n.stuck=0}
  bump(o,r){for(const[x,z,R]of this.solids){const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz),m=R+r;if(d<m&&d>1e-4){o.x=x+dx/d*m;o.z=z+dz/d*m}}o.x=cl(o.x,this.zone.x0,this.zone.x1);o.z=cl(o.z,this.zone.z0,this.zone.z1)}
  go(n,dt,sp,turn=6){const dx=n.tx-n.x,dz=n.tz-n.z,d=hypot(dx,dz);n.ry+=wrap(atan2(dx,dz)-n.ry)*min(1,dt*turn);const ox=n.x,oz=n.z,st=min(sp*dt,d);n.x+=sin(n.ry)*st;n.z+=cos(n.ry)*st;this.bump(n,.28);n.v=sp;if(hypot(n.x-ox,n.z-oz)<st*.4)n.stuck=(n.stuck||0)+dt;if(n.stuck>.5){n.stuck=0;const a=n.ry+(this.r()<.5?1.4:-1.4);n.x+=sin(a)*.25;n.z+=cos(a)*.25}return d}
  bin(x,z){return this.bins.reduce((a,b)=>hypot(b[0]-x,b[1]-z)<hypot(a[0]-x,a[1]-z)?b:a)}
  score(v,why,x,z){this.meter=cl(this.meter+v,0,GOAL);this.emit('score',{v,why,x,z})}
  step(dt,I){if(this.over)return;this.t+=dt;this.left-=dt;if((this.comboT-=dt)<=0)this.combo=0;this.hero(dt,I);for(const n of this.n)this.walk(n,dt);
    this.part();
    for(const n of this.n){n.x=cl(n.x,this.zone.x0,this.zone.x1);n.z=cl(n.z,this.zone.z0,this.zone.z1)}
    const g=this.n.filter(n=>n.guilty).length;if(g<5&&(this.refill+=dt)>4.5){this.refill=0;const k=this.pk(['litter','litterB','betel','betelB']);this.spawn({look:k,type:k.startsWith('litter')?'litter':'betel',act:this.rn(3,9)},1);const old=this.n.filter(n=>n.type==='good'&&n.st==='walk'&&hypot(n.x-this.h.x,n.z-this.h.z)>22);if(this.n.length>18&&old[0])this.n.splice(this.n.indexOf(old[0]),1)}
    if(this.meter>=GOAL)this.end('win');else if(this.meter<=0||this.left<=0)this.end('lose')}
  part(){for(let i=0;i<this.n.length;i++)for(let j=i+1;j<this.n.length;j++){const a=this.n[i],b=this.n[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);if(d<.6&&d>.001&&a.st!=='held'&&b.st!=='held'){const p=(.6-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p}}}
  end(k){this.over=k;this.stars=k==='win'?(this.left>115?3:this.left>60?2:1):0;this.emit('end',{r:k})}
  hero(dt,I){const h=this.h;h.t+=dt;h.safe-=dt;h.cd-=dt;const l=min(1,hypot(I.mx,I.mz));
    if(h.st==='move'){const sp=l<.05?0:I.sneak?2.1:5.2*max(.45,l);h.v+=(sp-h.v)*min(1,dt*(sp>h.v?9:13));h.sneak=!!I.sneak&&l>.05;if(l>.05)h.ry+=wrap(atan2(I.mx,I.mz)-h.ry)*min(1,dt*13);
      if(I.swing&&h.cd<=0){h.st='swing';h.t=0;h.did=0;let b=null,bd=3.7;for(const n of this.n){if(!this.free(n))continue;const dx=n.x-h.x,dz=n.z-h.z,d=hypot(dx,dz)+(n.mark?0:1.6);if(d<bd&&abs(wrap(atan2(dx,dz)-h.ry))<1.25){bd=d;b=n}}if(b)h.ry=atan2(b.x-h.x,b.z-h.z);h.lunge=b?cl(hypot(b.x-h.x,b.z-h.z)-REACH,0,1.5):.5;this.emit('swing')}}
    else if(h.st==='swing'){h.v=h.t<.22?h.lunge/.22:0;if(h.t>=.22&&!h.did){h.did=1;this.net()}if(h.st==='swing'&&h.t>.56){h.st='move';h.v=0;h.cd=h.miss?.55:.12;h.miss=0}}
    else{h.v*=max(0,1-dt*5);if(h.t>{held:2.1,bow:1.5,slip:1.0}[h.st]){if(h.st==='held')this.release();h.st='move';h.t=0;h.safe=1.6}}
    h.x+=sin(h.ry)*h.v*dt;h.z+=cos(h.ry)*h.v*dt;this.bump(h,.32);
    if(h.st==='move')this.sweep()}
  // slip on betel, sweep up litter, empty the bag
  sweep(bike){const h=this.h;{if(!bike&&h.v>3.2&&h.safe<=0)for(const s of this.stains)if(hypot(s.x-h.x,s.z-h.z)<s.s*.42){h.st='slip';h.t=0;h.v=3;this.emit('slip',{x:h.x,z:h.z});break}
      if(h.bag<this.bagMax)for(let i=this.trash.length-1;i>=0&&h.bag<this.bagMax;i--){const q=this.trash[i];if(q.claim)continue;if(hypot(q.x-h.x,q.z-h.z)<(bike?.95:.62)){this.trash.splice(i,1);h.bag++;this.emit('pick',{x:q.x,z:q.z,id:q.id,full:h.bag===this.bagMax})}}
      if(h.bag){const b=this.bin(h.x,h.z);if(hypot(b[0]-h.x,b[1]-h.z)<(bike?2.3:1.6)){this.stats.binned+=h.bag;this.score(Math.round(h.bag*.4*10)/10,'bin',b[0],b[1]);this.emit('bin',{n:h.bag,x:b[0],z:b[1]});h.bag=0}}}}
  block(x,z){let s=0;for(const o of this.solids)if(hypot(o[0]-x,o[1]-z)<o[2]+.9)s++;return s}
  free(n){return!['held','fix','pick','carry','scrub'].includes(n.st)}
  net(){const h=this.h,f=[sin(h.ry),cos(h.ry)];let b=null,bs=9;for(const n of this.n){if(!this.free(n))continue;const dx=n.x-h.x,dz=n.z-h.z,al=dx*f[0]+dz*f[1],si=abs(dx*f[1]-dz*f[0]);if(al<.35||al>2.95+this.wide||si>.85+this.wide*.6)continue;const s=abs(al-REACH)+si+(n.mark?0:n.guilty?3:5);if(s<bs){bs=s;b=n}}
    if(!b){this.emit('miss');h.miss=1;return}
    if(!b.mark){this.stats.wrong++;this.combo=0;this.score(b.guilty?-4:-7,'wrong',b.x,b.z);h.st='bow';h.t=0;b.st='upset';b.t=0;b.ry=atan2(h.x-b.x,h.z-b.z);this.emit('wrong',{id:b.id,guilty:b.guilty,x:b.x,z:b.z});return}
    const stealth=b.st!=='flee'&&b.st!=='tired';this.combo=this.comboT>0?this.combo+1:1;this.comboT=22;const S=this.stats;S.catches++;S[b.type]++;if(stealth)S.stealth++;S.best=max(S.best,this.combo);h.st='held';h.t=0;h.v=0;h.got=b;b.st='held';b.t=0;b.x=h.x+f[0]*REACH;b.z=h.z+f[1]*REACH;
    this.score(4+(stealth?3:0)+min(3,this.combo-1),stealth?'stealth':'catch',b.x,b.z);this.emit('catch',{id:b.id,type:b.type,stealth,combo:this.combo,x:b.x,z:b.z})}
  release(){const n=this.h.got;this.h.got=null;if(!n)return;n.mark=false;n.guilty=false;n.was=n.type;n.type='good';this.fix(n);this.emit('free',{id:n.id})}
  fix(n){const near=(L,f)=>L.filter(f).sort((a,b)=>hypot(a.x-n.x,a.z-n.z)-hypot(b.x-n.x,b.z-n.z))[0];
    n.job=n.was==='betel'?near(this.stains,q=>q.owner===n.id)||near(this.stains,q=>1):near(this.trash,q=>q.owner===n.id&&!q.claim)||near(this.trash,q=>!q.claim);
    if(!n.job){n.st='walk';this.aim(n);return}n.job.claim=n.id;n.st='fix';n.t=0;n.tx=n.job.x;n.tz=n.job.z}
  sees(n){const h=this.h,dx=h.x-n.x,dz=h.z-n.z,d=hypot(dx,dz),front=(dx*sin(n.ry)+dz*cos(n.ry))/(d||1);const loud=h.st==='move'&&h.v>3;return d<7&&front>.35||d<(loud?3.3:h.v>.3?1.25:.7)}
  walk(n,dt){n.t+=dt;const h=this.h;n.v=0;
    if(n.st==='walk'){n.act-=dt;if(n.mark&&this.sees(n)&&n.stam>1){n.st='flee';n.t=0;this.emit('flee',{id:n.id});return}n.stam=min(3.2,n.stam+dt*.5);
      if(n.wait>0){n.wait-=dt;n.clip='idle'}else{n.clip='walk';if(this.go(n,dt,n.sp)<.6){this.aim(n);if(this.r()<.35)n.wait=this.rn(1,3)}}
      if(n.act<=0){if(n.guilty){n.st='act';n.t=0;n.did=0;n.act=this.rn(15,24)}else if(n.type==='tidy'){const b=this.bin(n.x,n.z);n.tx=b[0]+(n.x>b[0]?.8:-.8);n.tz=b[1]+.5;n.st='tidy';n.t=0}else n.act=99}}
    else if(n.st==='act'){const k=n.type==='betel'?'spit':'toss',u=n.t/ACT[k];n.clip=k;const f=[sin(n.ry),cos(n.ry)];
      if(!n.did&&u>.45){n.did=1;const lit=k==='toss',x=cl(n.x+(lit?-1.75*f[0]+.6*f[1]:.95*f[0]),this.zone.x0,this.zone.x1),z=cl(n.z+(lit?-1.75*f[1]-.6*f[0]:.95*f[1]),this.zone.z0,this.zone.z1);n.land=[x,z];n.lk=floor(this.r()*6);this.emit(k,{id:n.id,x,z,x0:n.x,z0:n.z,ry:n.ry,kind:n.lk})}
      if(n.did===1&&u>(k==='toss'?.8:.62)){n.did=2;if(k==='toss')this.drop(...n.land,n.id).kind=n.lk;else{this.stains.push({id:this.nid++,x:n.land[0],z:n.land[1],s:this.rn(.65,.9),owner:n.id});if(this.stains.length>14){const i=this.stains.findIndex(q=>!q.claim);this.stains.splice(i,1)}}if(!n.mark){n.mark=true;this.emit('mark',{id:n.id,type:n.type,x:n.x,z:n.z})}this.score(-2,'bad',...n.land)}
      if(u>=1){n.st='walk';this.aim(n)}}
    else if(n.st==='flee'){n.clip='run';n.stam-=dt;const a=atan2(n.x-h.x,n.z-h.z);let best=a,bs=-9;for(let k=-3;k<=3;k++){const q=a+k*.45,x=n.x+sin(q)*4,z=n.z+cos(q)*4;let s=-abs(k)*.18;if(x<this.zone.x0+1||x>this.zone.x1-1)s-=2;if(z<this.zone.z0+.6||z>this.zone.z1-1)s-=2;s-=this.block(x,z);if(s>bs){bs=s;best=q}}n.tx=n.x+sin(best)*4;n.tz=n.z+cos(best)*4;this.go(n,dt,4.6,7);
      if(n.stam<=0){n.st='tired';n.t=0;this.emit('tired',{id:n.id})}else if(hypot(n.x-h.x,n.z-h.z)>13){n.st='walk';this.aim(n)}}
    else if(n.st==='tired'){n.clip='walk';n.tx=n.x+sin(n.ry)*3;n.tz=n.z+cos(n.ry)*3;this.go(n,dt,.9);if(n.t>3.2){n.stam=2.4;n.st='walk';this.aim(n)}}
    else if(n.st==='upset'){n.clip='talk';if(n.t>1.8){n.st='walk';this.aim(n)}}
    else if(n.st==='held'){n.clip=n.t<1.25?'trapped':'talk'}
    else if(n.st==='tidy'){n.clip='walk';if(this.go(n,dt,1.5)<.7||n.t>25){n.act=this.rn(22,34);n.st='walk';if(n.t<25){this.score(1,'tidy',n.x,n.z);this.emit('tidy',{id:n.id,x:n.x,z:n.z})}this.aim(n)}}
    else if(n.st==='fix'){n.clip='walk';if(this.go(n,dt,2.5)<.65||n.t>14){n.st=n.was==='betel'?'scrub':'pick';n.t=0}}
    else if(n.st==='pick'){n.clip='squat';if(n.t>.8){const i=this.trash.indexOf(n.job);if(i>=0)this.trash.splice(i,1);const b=this.bin(n.x,n.z);n.tx=b[0];n.tz=b[1]+.2;n.st='carry';n.t=0}}
    else if(n.st==='carry'){n.clip='carry';if(this.go(n,dt,2.5)<1.0||n.t>16)this.done(n)}
    else if(n.st==='scrub'){n.clip='squat';n.job.fade=max(0,1-n.t/2.4);if(n.t>2.4){const i=this.stains.indexOf(n.job);if(i>=0)this.stains.splice(i,1);this.done(n)}}}
  done(n){n.st='walk';n.job=null;n.act=99;this.aim(n);this.score(1,'fixed',n.x,n.z);this.emit('fixed',{id:n.id,x:n.x,z:n.z})}
  take(){const e=this.ev;this.ev=[];return e}
}
