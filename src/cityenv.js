// What the city rules need to know about the streets: walls, trees, water, who stands inside a building.
import {Hash,inPoly,rectHit,local,SHWE} from './mapdata.js';
export function cityEnv(W,cars){const M=W.M,H=new Hash(32);
  for(const q of[...M.b.map(b=>b.q),M.hall,M.court,M.church]){if(!q)continue;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of q){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}H.add(a,b,c,d,q)}
  // the pagoda hill stays a place to walk past, not to cycle on; so does the Karaweik jetty
  const shut=[{x:SHWE[0],z:SHWE[1],ry:0,w:322,d:322}];if(W.bridge)shut.push(W.bridge);
  const inside=(x,z)=>{for(const q of H.at(x,z))if(inPoly(x,z,q))return true;return false};
  const edge=(x,z)=>x<-3330||x>2480||z<-8570||z>980;
  return{M,cars,inside,free:(x,z)=>!edge(x,z)&&!inside(x,z)&&!M.inWater(x,z)&&!shut.some(r=>rectHit(r,x,z,.6)),
    bump(o,r){o.y=0;W.collide(o,r);const t=W.tiles?.get(Math.floor(o.x/240)+','+Math.floor(o.z/240));if(t?.trees)for(const[x,z]of t.trees){const dx=o.x-x,dz=o.z-z;if(dx>1.2||dx<-1.2||dz>1.2||dz<-1.2)continue;const d=Math.hypot(dx,dz),m=r+.4;if(d<m&&d>1e-4){o.x=x+dx/d*m;o.z=z+dz/d*m}}
      for(const R of shut){if(!rectHit(R,o.x,o.z,r))continue;const[lx,lz]=local(R,o.x,o.z),ax=R.w/2+r-Math.abs(lx),az=R.d/2+r-Math.abs(lz),c=Math.cos(R.ry),s=Math.sin(R.ry);let nx=0,nz=0;if(ax<az)nx=(Math.sign(lx)||1)*ax;else nz=(Math.sign(lz)||1)*az;o.x+=nx*c+nz*s;o.z+=-nx*s+nz*c}
      o.x=Math.max(-3335,Math.min(2485,o.x));o.z=Math.max(-8575,Math.min(985,o.z))}}}
