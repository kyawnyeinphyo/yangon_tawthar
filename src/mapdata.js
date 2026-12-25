// Map parsing + spatial queries, shared by the main thread and the world worker
export const LA0=16.77443,LO0=96.15872,KX=111320*Math.cos(16.81*Math.PI/180),KZ=110600;
export const ll=(la,lo)=>[(lo-LO0)*KX,-(la-LA0)*KZ];
export const SULE=[5,6.6],SHWE=[-960,-2650];
const pts=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]/10,a[i+1]/10]);return o};
export const area=q=>{let a=0;for(let i=0;i<q.length;i++){const p=q[(i+q.length-1)%q.length];a+=p[0]*q[i][1]-q[i][0]*p[1]}return a/2};
export const inPoly=(x,z,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
export class Hash{constructor(s){this.s=s;this.m=new Map()}k(i,j){return i*100003+j}
  add(x0,z0,x1,z1,v){const s=this.s;for(let i=Math.floor(x0/s);i<=Math.floor(x1/s);i++)for(let j=Math.floor(z0/s);j<=Math.floor(z1/s);j++){const k=this.k(i,j);let a=this.m.get(k);if(!a)this.m.set(k,a=[]);a.push(v)}}
  at(x,z){return this.m.get(this.k(Math.floor(x/this.s),Math.floor(z/this.s)))||NONE}}
const NONE=[];
export class MapData{constructor(json){
    this.names=json.names;this.roads=json.roads.map(([w,ow,n,p])=>({w,ow,n,p:pts(p)}));this.b=json.b.map(([l,p])=>({l,q:pts(p)}));this.areas=json.a.map(([k,n,p])=>({k,n,q:pts(p)}));this.hall=json.hall;this.court=json.court;this.church=json.church;
    for(const b of this.b){let x=0,z=0;for(const p of b.q){x+=p[0]/b.q.length;z+=p[1]/b.q.length}b.x=x;b.z=z}
    this.rh=new Hash(32);for(const r of this.roads)for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/28)||1,s={a,b,w:r.w,r,L,i};for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],m=r.w/2+9;this.rh.add(Math.min(p[0],q[0])-m,Math.min(p[1],q[1])-m,Math.max(p[0],q[0])+m,Math.max(p[1],q[1])+m,s)}}
    this.water=this.areas.filter(a=>a.k==='w').map(a=>this.bb(a));this.parks=this.areas.filter(a=>a.k==='p').map(a=>this.bb(a))}
  bb(a){a.x0=a.z0=1e9;a.x1=a.z1=-1e9;for(const p of a.q){a.x0=Math.min(a.x0,p[0]);a.x1=Math.max(a.x1,p[0]);a.z0=Math.min(a.z0,p[1]);a.z1=Math.max(a.z1,p[1])}return a}
  inWater(x,z){for(const a of this.water)if(x>a.x0&&x<a.x1&&z>a.z0&&z<a.z1&&inPoly(x,z,a.q))return a;return null}
  inPark(x,z){for(const a of this.parks)if(x>a.x0&&x<a.x1&&z>a.z0&&z<a.z1&&inPoly(x,z,a.q))return a;return null}
  // distance past the kerb: negative on tarmac. exact within ~9 m, else 9
  dist(x,z){let m=9;for(const s of this.rh.at(x,z)){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)-s.w/2)}return m}
  // height of what you stand on: pavement, or tarmac as world.worker.js lays it, with a short ramp at the kerb
  top(x,z){let y=.03;for(const s of this.rh.at(x,z)){const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-s.a[0]-t*dx,z-s.a[1]-t*dz)-s.w/2;if(d<.3)y=Math.max(y,.03+(.03+s.w*.004)*Math.min(1,(.3-d)/.3))}return y}
  near(x,z,minW=0,R=1){let m=1e9,o=null;const S=32,ci=Math.floor(x/S),cj=Math.floor(z/S);for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(const s of this.rh.m.get(this.rh.k(ci+i,cj+j))||NONE){if(s.w<minW)continue;const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((x-s.a[0])*dx+(z-s.a[1])*dz)/(dx*dx+dz*dz||1))),px=s.a[0]+t*dx,pz=s.a[1]+t*dz,d=Math.hypot(x-px,z-pz);if(d<m){m=d;o={s,t,x:px,z:pz,d,ux:dx/(s.L||1),uz:dz/(s.L||1)}}}return o}
  // choose a clear roadside plot for a W x D pavilion, front (+z local) to the road
  plot(x,z,W,D,minW=11){let best=null,bc=1e9;const n=this.near(x,z,minW,9);if(!n)return null;const seen=new Set();for(const r of[n.s.r,...this.roads.filter(r=>r.w>=minW&&r.p.some(p=>Math.hypot(p[0]-x,p[1]-z)<260))]){if(seen.has(r))continue;seen.add(r);for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<W*.7)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;for(let s=W*.4;s<=L-W*.35;s+=6)for(const sd of[-1,1]){const px=a[0]+ux*s,pz=a[1]+uz*s,c=Math.hypot(px-x,pz-z);if(c>=bc||c>320)continue;const off=r.w/2+3.2+D/2,cx=px-uz*sd*off,cz=pz+ux*sd*off;let ok=true;for(let u=-1;u<=1&&ok;u+=.25)for(const v of[-1,0,.92]){const X=cx+ux*u*W/2-uz*sd*v*D/2*-1*-1,Z=cz+uz*u*W/2+ux*sd*v*D/2*-1*-1;if(this.dist(X,Z)<(v===.92?1:1.6)||this.inWater(X,Z)){ok=false;break}}if(!ok)continue;bc=c;best={x:cx,z:cz,ry:Math.atan2(uz*sd,-ux*sd),rx:px,rz:pz,ux,uz,rw:r.w,road:this.names[r.n]}}}}return best}
}
export async function fetchMap(url){const b=await(await fetch(url)).arrayBuffer(),h=new Uint8Array(b,0,2);const t=h[0]===0x1f&&h[1]===0x8b?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(b);return JSON.parse(t)}
export const rectHit=(r,x,z,m=0)=>{const dx=x-r.x,dz=z-r.z,c=Math.cos(r.ry),s=Math.sin(r.ry);return Math.abs(dx*c-dz*s)<r.w/2+m&&Math.abs(dx*s+dz*c)<r.d/2+m};
export const local=(r,x,z)=>{const dx=x-r.x,dz=z-r.z,c=Math.cos(r.ry),s=Math.sin(r.ry);return[dx*c-dz*s,dx*s+dz*c]};
export const world=(r,x,z)=>{const c=Math.cos(r.ry),s=Math.sin(r.ry);return[r.x+x*c+z*s,r.z-x*s+z*c]};
export const PANDALS=[
 {id:'hall',name:'မြို့တော်ခန်းမ မဏ္ဍပ်',at:[16.77460,96.15972],w:40,theme:0,fix:{x:107,z:-7,ry:0}},
 {id:'china',name:'တရုတ်တန်း မဏ္ဍပ်',at:[16.7753,96.1495],w:30,theme:1},
 {id:'bogyoke',name:'ဗိုလ်ချုပ်ဈေး မဏ္ဍပ်',at:[16.7806,96.1553],w:32,theme:2},
 {id:'zoo',name:'ကန်တော်ကြီး မဏ္ဍပ်',xz:[638,-2071],mw:8.5,w:36,theme:3},
 {id:'park',name:'ပြည်သူ့ဥယျာဉ် မဏ္ဍပ်',at:[16.7985,96.1465],w:34,theme:4},
 {id:'myani',name:'မြေနီကုန်း မဏ္ဍပ်',at:[16.8045,96.1360],w:30,theme:1},
 {id:'hledan',name:'လှည်းတန်း မဏ္ဍပ်',at:[16.8250,96.1300],w:32,theme:2},
 {id:'inya',name:'အင်းယား မဏ္ဍပ်',at:[16.8375,96.1343],w:40,theme:5},
 {id:'bahan',name:'ဗဟန်း မဏ္ဍပ်',at:[16.8090,96.1560],w:28,theme:4},
 {id:'pansodan',name:'ပန်းဆိုးတန်း မဏ္ဍပ်',at:[16.7690,96.1640],w:30,theme:3},
 {id:'thein',name:'သိမ်ဖြူ မဏ္ဍပ်',at:[16.7790,96.1690],w:28,theme:0}];
export function resolvePlaces(M){const out=[];for(const p of PANDALS){const D=9;let r=p.fix;if(!r){const[x,z]=p.xz||ll(...p.at);for(const k of[1,.8,.62])if(!r){r=M.plot(x,z,p.w*k+8,D+5,p.mw);if(r)p.w=Math.round(p.w*k/2)*2}}if(!r)continue;const o={...p,...r,w:p.w+7,d:D+4,pw:p.w,D};if(p.fix){o.rx=107;o.rz=13;o.ux=1;o.uz=0;o.rw=20;o.road='Maha Bandula Road'}out.push(o)}
  const cut=out.map(o=>({x:o.x,z:o.z,ry:o.ry,w:o.w+4,d:o.d+7}));cut.push({x:SHWE[0],z:SHWE[1],ry:0,w:380,d:380});M.b=M.b.filter(b=>!(b.l<0&&Math.hypot(b.x-60,b.z-20)<250)&&!cut.some(r=>rectHit(r,b.x,b.z,7)||b.q.some(p=>rectHit(r,p[0],p[1],0))));// nothing may stand on a street
  M.b=M.b.filter(b=>{const q=b.q;for(let i=0;i<q.length;i++){const p=q[i],n=q[(i+1)%q.length],L=Math.hypot(n[0]-p[0],n[1]-p[1]),k=Math.max(1,Math.ceil(L/5));for(let j=0;j<k;j++)if(M.dist(p[0]+(n[0]-p[0])*j/k,p[1]+(n[1]-p[1])*j/k)<-.8)return false}return true});M.pandals=out;return out}
