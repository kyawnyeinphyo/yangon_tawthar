// Sule Pagoda, modelled from photographs: rolled octagonal terraces, plated bell with floral panels, lotus bands, banana bud, hti, gilded gates
import * as THREE from 'three';
import {V,rnd,rr,pick,Batch,canvasTex,clay} from './kit.js';
const TAU=Math.PI*2,G='#ffa91c',G2='#ffc647',G3='#c47a0a',RED='#9c1c14',WHITE='#f4ecdc';
const sph=(r,a=8,b=6)=>new THREE.SphereGeometry(r,a,b);
// n-gon solid of revolution: flat across each face, smooth down the profile, creased at hard corners
export function ngon(b,P,n,cx,cz,color,rot=Math.PI/n){const T=P.slice(1).map((p,i)=>{const dx=p[0]-P[i][0],dy=p[1]-P[i][1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]});const C=new THREE.Color(color);
  for(let f=0;f<n;f++){const a=f/n*TAU+rot,c=(f+1)/n*TAU+rot,m=(a+c)/2,fx=Math.sin(m),fz=Math.cos(m);for(let i=0;i<T.length;i++){const p=P[i],q=P[i+1],t=T[i],nn=(o)=>{let u=t;if(o&&o[0]*t[0]+o[1]*t[1]>.6){u=[t[0]+o[0],t[1]+o[1]];const l=Math.hypot(...u);u=[u[0]/l,u[1]/l]}return[fx*u[0],u[1],fz*u[0]]},n0=nn(T[i-1]),n1=nn(T[i+1]);
    const v=(p,a,n)=>{b.p.push(cx+Math.sin(a)*p[0],p[1],cz+Math.cos(a)*p[0]);b.n.push(...n);b.c.push(C.r,C.g,C.b)};v(p,a,n0);v(p,c,n0);v(q,c,n1);v(p,a,n0);v(q,c,n1);v(q,a,n1)}}}
export const roll=(P,r,y,R,k=7)=>{for(let i=0;i<=k;i++){const t=-Math.PI/2+i/k*Math.PI;P.push([r+Math.cos(t)*R,y+R+Math.sin(t)*R])}};
export const flameG=(()=>{const s=new THREE.Shape();s.moveTo(-.34,0);s.bezierCurveTo(-.5,.35,-.22,.5,-.3,.72);s.bezierCurveTo(-.12,.62,-.1,.8,0,1.35);s.bezierCurveTo(.1,.8,.12,.62,.3,.72);s.bezierCurveTo(.22,.5,.5,.35,.34,0);const g=new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.035,bevelThickness:.05,bevelSegments:1,curveSegments:3});g.translate(0,0,-.05);return g})();
export const petalG=(()=>{const g=sph(1,7,5);g.scale(.5,1,.32);return g})();
// put a locally-built batch into the world
export function place(dst,src,x,y,z,ry,s=1){const c=Math.cos(ry)*s,d=Math.sin(ry)*s,cn=Math.cos(ry),sn=Math.sin(ry);for(let i=0;i<src.p.length;i+=3){const[a,b,e]=[src.p[i],src.p[i+1],src.p[i+2]],[n,m,o]=[src.n[i],src.n[i+1],src.n[i+2]];dst.p.push(x+a*c+e*d,y+b*s,z-a*d+e*c);dst.n.push(n*cn+o*sn,m,-n*sn+o*cn);dst.c.push(src.c[i],src.c[i+1],src.c[i+2])}}
export function hti(b,dk,x,y,z,s,big){const R=(r,h,t,c,q=b)=>q.at(new THREE.TorusGeometry(r*s,t*s,5,big?28:12),x,y+h*s,z,c,Math.PI/2);
  const T=big?7:4;for(let i=0;i<T;i++){const r=1.32*(1-i*.115)*(i===0?.92:1),h=i*.42;R(r,h,.055,G2);R(r*.96,h+.18,.03,G3);const n=Math.round((big?26:9)*r);for(let k=0;k<n;k++){const a=k/n*TAU,px=x+Math.sin(a)*r*s,pz=z+Math.cos(a)*r*s;dk.at(new THREE.CylinderGeometry(.018*s,.018*s,.42*s,4),px,y+(h+.2)*s,pz,'#7a4a08');
      if(big||i===0)dk.at(new THREE.ConeGeometry(.06*s,.16*s,5),px*1,y+(h-.16)*s,pz,k%3?'#d99a1e':'#f6e6b0');if(big&&k%2===0)b.at(flameG,px,y+(h+.04)*s,pz,G2,0,a,0,.2*s)}}
  const h=T*.42;b.at(new THREE.LatheGeometry([[.62,0],[.56,.22],[.40,.5],[.34,.9],[.2,1.35],[.13,2],[.06,2.8],[0,2.85]].map(p=>new THREE.Vector2(p[0]*s,p[1]*s)),big?20:9),x,y+h*s,z,G2);for(let k=0;k<4;k++)R(.5-.1*k,h+.3+k*.42,.05,G3);
  b.limb(V(x,y+(h+2.7)*s,z),V(x,y+(h+5)*s,z),.045*s,.03*s,G2,6);if(big){b.box(x+.62*s,y+(h+3.7)*s,z,1.15*s,.5*s,.05*s,G2);b.at(flameG,x+1.1*s,y+(h+3.9)*s,z,G2,0,0,-1.2,.45*s);b.at(new THREE.ConeGeometry(.16*s,.6*s,4),x-.3*s,y+(h+3.7)*s,z,G2,0,0,1.57)}
  b.at(new THREE.OctahedronGeometry(.15*s,0),x,y+(h+5.1)*s,z,'#ffffff')}
export function smallStupa(b,wh,dk,x,y,z,s){wh.box(x,y+.55*s,z,3.3*s,1.1*s,3.3*s,WHITE,Math.PI/8);wh.box(x,y+1.16*s,z,3.5*s,.16*s,3.5*s,RED,Math.PI/8);wh.box(x,y+1.5*s,z,2.7*s,.6*s,2.7*s,WHITE,Math.PI/8);
  const P=[];roll(P,1.25,1.8,.14,4);roll(P,1.12,2.08,.12,4);P.push([1.15,2.35],[1.1,2.7],[.98,3.1],[.8,3.5]);for(let i=0;i<5;i++)roll(P,.66-i*.085,3.6+i*.24,.09,3);P.push([.3,4.9],[.34,5.3],[.24,6.0],[.14,6.7]);b.at(new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0]*s,p[1]*s)),16),x,y,z,G);
  for(let k=0;k<14;k++){const a=k/14*TAU;b.at(petalG,x+Math.sin(a)*1.28*s,y+2.42*s,z+Math.cos(a)*1.28*s,G2,0,a,0,.17*s);if(k%2)b.at(petalG,x+Math.sin(a)*.36*s,y+5.0*s,z+Math.cos(a)*.36*s,G2,0,a,0,.14*s)}hti(b,dk,x,y+6.55*s,z,s*.36,false)}
// gilded multi-roof spire, every eave fringed with flame carving
export function spire(b,wd,w,d,y,n,top){for(let i=0;i<n;i++){const k=.76**i,W=w*k,D=d*k,h=Math.max(.75,1.5*k),R=[[1,0],[.93,.10],[.80,.36],[.70,.72],[.66,1]];
    for(let j=0;j<R.length-1;j++){const[a,ya]=R[j],[c,yc]=R[j+1];for(const[sx,sz]of[[0,1],[1,0],[0,-1],[-1,0]]){const Q=(r,yy,t)=>{const hx=W/2*r,hz=D/2*r;return sx?[sx*hx,y+yy*h,-sx*t*hz]:[sz*t*hx,y+yy*h,sz*hz]};const sl=new THREE.Vector3(sx,.8,sz).normalize();b.quad(Q(a,ya,-1),Q(a,ya,1),Q(c,yc,1),Q(c,yc,-1),sl.toArray(),j%2?G:G3)}}
    b.box(0,y-.06,0,W*1.02,.14,D*1.02,G2);const fs=Math.max(.32,.62*k);for(const[len,o,ry]of[[W,D/2,0],[W,-D/2,Math.PI],[D,W/2,Math.PI/2],[D,-W/2,-Math.PI/2]]){const m=Math.max(3,Math.round(len/(fs*.8)));for(let q=0;q<=m;q++){const t=q/m-.5,c=Math.abs(t)>.47,mid=Math.abs(t)<.01;const X=ry===0||ry===Math.PI?t*len:o,Z=ry===0||ry===Math.PI?o:t*len;b.at(flameG,X*1.01,y+.02,Z*1.01,q%2?G2:G,0,ry,0,fs*(c?1.7:mid?1.9:.8))}
      }
    y+=h;const bw=W*.62,bd=D*.62,bh=.62*k+.18;wd.box(0,y+bh/2-.05,0,bw,bh+.1,bd,i%2?RED:'#b8321e');for(const sx of[-1,1])for(const sz of[-1,1])b.box(sx*bw/2,y+bh/2,sz*bd/2,.14*k+.05,bh,.14*k+.05,G2);y+=bh}
  const s=top;b.at(new THREE.LatheGeometry([[1,0],[.86,.3],[.55,.6],[.5,1.1],[.3,1.7],[.24,2.6],[.1,3.6],[0,4]].map(p=>new THREE.Vector2(p[0]*s,p[1]*s)),12),0,y,0,G2);for(let k=0;k<4;k++)b.at(new THREE.TorusGeometry((.62-.1*k)*s,.06*s,5,12),0,y+(.5+k*.5)*s,0,G3,Math.PI/2);b.at(sph(.13*s),0,y+4.05*s,0,'#fff')}
// steep carved gable
export function gable(b,wd,w,h,y,z,dp){for(const s of[-1,1]){const L=Math.hypot(w/2,h),a=Math.atan2(h,w/2);b.at(new THREE.BoxGeometry(L+.5,.24,dp),s*w/4,y+h/2,z-dp/2,s>0?G:G,0,0,-s*a);const n=Math.round(L/.42);for(let i=0;i<=n;i++){const t=i/n;b.at(flameG,s*w/2*(1-t),y+h*t+.08,z+.06,i%2?G2:G,0,0,-s*(.25+.2*(1-t)),i===0?1.3:.52+.12*(i%2))}}
  const tri=[[-w/2+.3,y+.05,z-.12],[w/2-.3,y+.05,z-.12],[0,y+h-.25,z-.12]];wd.quad(tri[0],tri[1],tri[2],tri[2],[0,0,1],'#7d140f');for(const e of[-1,1]){const N=Math.round(w/1.15);for(let i=1;i<=N;i++){const X=i/N*w*.40,top=h*(1-X/(w/2))-.55;for(let q=0;q*.52<top;q++){const r=.21,yy=y+.34+q*.52;b.at(new THREE.TorusGeometry(r,.05,5,14,4.7),e*X,yy,z-.05,(i+q)%2?G2:G,0,0,e>0?q*1.6:3.14-q*1.6);b.at(petalG,e*(X+.02),yy,z-.03,G2,0,0,-e*.6,.13)}}}for(let k=0;k<=Math.round(w/.4);k++)b.at(sph(.075,6,5),(k/Math.round(w/.4)-.5)*(w-.7),y+.12,z-.02,G2);b.at(flameG,0,y+h*.3,z-.03,G2,0,0,0,h*.3);b.at(flameG,0,y+h-.1,z+.08,G2,0,0,0,1.5)}
export function chinthe(b,x,z,ry){const L=new Batch();L.box(0,.35,0,1.5,.7,2.2,WHITE);L.box(0,.74,0,1.65,.12,2.35,RED);const c='#fff3d8';L.at(sph(.62,12,9),0,1.55,-.45,c,0,0,0,[.9,1,1.05]);L.at(sph(.6,12,9),0,1.95,.2,c,.5,0,0,[.85,1.25,.85]);L.at(sph(.5,12,9),0,2.85,.5,c);L.at(new THREE.BoxGeometry(.5,.3,.45),0,2.7,.9,c);L.box(0,2.56,.95,.42,.07,.42,'#b3131d');for(const s of[-1,1]){L.limb(V(s*.33,1.9,.45),V(s*.36,.85,.75),.2,.16,c);L.at(sph(.2),s*.36,.88,.88,c,0,0,0,[1,.6,1.3]);L.at(sph(.36,10,8),s*.45,1.15,-.55,c,0,0,0,[.6,1,1.2]);L.at(sph(.085),s*.2,2.98,.93,'#111');L.at(sph(.11),s*.2,2.99,.88,'#ffd23c');for(let k=0;k<2;k++)L.at(new THREE.ConeGeometry(.05,.18,5),s*(.1+k*.09),2.5+.12,1.1,'#fff',Math.PI)}
  for(let k=0;k<13;k++){const a=(k/12-.5)*4.4;L.at(flameG,Math.sin(a)*.5,2.8+Math.cos(a)*.42,.32,k%2?G2:'#1f9a55',-.1,0,-a,.42)}for(let k=0;k<5;k++)L.at(flameG,0,1.9+k*.25,-.55-.35*Math.sin(k),G2,0,Math.PI/2,.4,.45);place(b,L,x,0,z,ry,1.15)}
export function buildSule(scene,lit,[sx,sz],dist){
  const g=new Batch(),s=new Batch(),dk=new Batch(),lamp=new Batch(),Y=5.6;
  // --- stupa
  let P=[[14.4,Y]];for(let i=0;i<8;i++){const r=13.9-i*.62,y=Y+.3+i*1.02;P.push([r+.22,y-.3],[r+.22,y]);roll(P,r,y,.36,7);P.push([r-.05,y+.74])}
  ngon(g,P,8,sx,sz,G);const y1=Y+8.25;P=[];for(let i=0;i<=16;i++){const t=i/16;P.push([7.35+1.75*(1-t)**1.9,y1+t*5])}ngon(g,P,8,sx,sz,G);
  const y2=y1+5;P=[];roll(P,7.35,y2,.16,5);P.push([7.45,y2+.36],[7.5,y2+.95]);roll(P,7.4,y2+.95,.15,5);ngon(g,P,8,sx,sz,G2);
  const y3=y2+1.25,bellR=t=>7.3-2.05*Math.max(0,t)**1.75;P=[];for(let i=0;i<=18;i++)P.push([bellR(i/18),y3+i/18*4.7]);ngon(g,P,8,sx,sz,G);
  const y4=y3+4.7;P=[];for(let i=0;i<9;i++){const r=5.2-2.55*(i/8)**.8;P.push([r+.06,y4+i*.58]);roll(P,r-.02,y4+i*.58+.05,.2,6)}ngon(g,P,8,sx,sz,G);
  const y5=y4+5.25;P=[[2.45,y5]];roll(P,2.45,y5,.18,5);P.push([2.3,y5+.7],[2.18,y5+2.5]);roll(P,2.15,y5+2.5,.18,5);P.push([2.1,y5+3.1],[1.98,y5+4.8]);roll(P,1.95,y5+4.8,.2,5);ngon(g,P,8,sx,sz,G);
  const y6=y5+5.2;P=[];for(let i=0;i<=22;i++){const t=i/22;P.push([1.72+.30*Math.sin(t*2.1)-.95*t*t,y6+t*6.4])}ngon(g,P,8,sx,sz,G2);for(let i=1;i<6;i++){const t=i/6,r=1.72+.30*Math.sin(t*2.1)-.95*t*t;const Q=[];roll(Q,r-.02,y6+t*6.4,.055,4);ngon(g,Q,8,sx,sz,G3)}
  const per=(r,y,m,fn)=>{for(let f=0;f<8;f++){const a=f*TAU/8,ap=r*Math.cos(Math.PI/8),hw=r*Math.sin(Math.PI/8);for(let k=0;k<m;k++){const t=((k+.5)/m-.5)*2*hw;fn(sx+Math.sin(a)*ap+Math.cos(a)*t,y,sz+Math.cos(a)*ap-Math.sin(a)*t,a,k,f)}}};
  per(7.62,y2+.66,13,(x,y,z,a,k)=>g.at(petalG,x,y,z,k%2?G2:G,0,a,0,[.44,.34,.5]));
  for(const[r,y,m,q]of[[2.72,y5+.1,6,.26],[2.55,y5+.55,6,.2],[2.36,y5+2.55,6,.22],[2.26,y5+2.95,6,.17],[2.2,y5+4.85,5,.25],[2.02,y5+5.25,5,.18]])per(r,y,m,(x,y,z,a)=>g.at(petalG,x,y,z,G2,.15,a,0,[q*1.05,q,q*1.2]));
  per(2.22,y5+1.5,1,(x,y,z,a)=>{g.at(new THREE.BoxGeometry(1.05,1.35,.08),x,y,z,G3,-.06,a);g.at(flameG,x+Math.sin(a)*.06,y-.5,z+Math.cos(a)*.06,G2,-.06,a,0,.75)});per(2.02,y5+3.9,1,(x,y,z,a)=>{g.at(new THREE.BoxGeometry(.95,1.2,.08),x,y,z,G3,-.06,a);g.at(flameG,x+Math.sin(a)*.06,y-.42,z+Math.cos(a)*.06,G2,-.06,a,0,.65)});
  // floral relief panels on each bell face, following its slope
  for(let f=0;f<8;f++){const a=f*TAU/8,on=(u,t,off=.05)=>{const r=bellR(t)*Math.cos(Math.PI/8)+off;return[sx+Math.sin(a)*r+Math.cos(a)*u,y3+t*4.7,sz+Math.cos(a)*r-Math.sin(a)*u]},tl=t=>-Math.atan((bellR(t-.03)-bellR(t+.03))/(4.7*.06));
    const put=(geo,u,t,c,rz=0,q=1,off=.05)=>{const p=on(u,t,off),m=new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(tl(t),a,rz,'YXZ')),V(q,q,q));g.add(geo,m,c)};
    for(const e of[-1,1]){for(let k=0;k<9;k++)put(new THREE.BoxGeometry(.1,.52,.1),e*1.12,.06+k*.105,G2);for(let k=0;k<4;k++){put(new THREE.TorusGeometry(.32,.075,5,16,4.7),e*.46,.17+k*.21,G2,e>0?k:3.14-k,1,.07);put(new THREE.TorusGeometry(.15,.06,5,12,5),e*.5,.17+k*.21,G2,e*k*1.3,1,.09);put(petalG,e*.85,.26+k*.2,G2,-e*.7,.26,.06)}
      for(let k=0;k<7;k++)put(new THREE.BoxGeometry(.05,.42,.05),e*(1.35+k*.0+.55*(k>3?0:1)*0),.08+k*.13,G3)}
    for(let k=0;k<3;k++){for(let q=0;q<8;q++)put(petalG,Math.sin(q*.785)*.24,.2+k*.27+Math.cos(q*.785)*.05,G2,-q*.785,.2,.1);put(sph(.13),0,.2+k*.27,'#fff0b8',0,1,.16)}put(flameG,0,.02,G2,0,.75,.08);put(flameG,0,.88,G2,0,.8,.08);put(new THREE.BoxGeometry(2.34,.12,.12),0,.03,G2);put(new THREE.BoxGeometry(2.1,.12,.12),0,.95,G2)}
  hti(g,dk,sx,y6+5.9,sz,1.05,true);
  // --- terrace and small stupas
  ngon(s,[[34,0],[34,Y],[0,Y]],8,sx,sz,'#e9dcc6');for(let i=0;i<16;i++){const a=(i+.5)*TAU/16,r=17.6;smallStupa(g,s,dk,sx+Math.sin(a)*r,Y,sz+Math.cos(a)*r,i%2?.92:1.1)}
  for(let i=0;i<4;i++){const a=i*TAU/4+TAU/8,x=sx+Math.sin(a)*24,z=sz+Math.cos(a)*24;s.box(x,Y+.9,z,5.4,1.8,5.4,WHITE,a);s.box(x,Y+1.9,z,5.7,.22,5.7,RED,a);P=[];for(let k=0;k<5;k++){roll(P,2.5-k*.2,Y+2+k*.42,.17,4)}P.push([1.7,Y+4.3],[1.42,Y+5.3],[1.42,Y+5.6],[1.25,Y+6.4],[.95,Y+7.1]);for(let k=0;k<5;k++)roll(P,.82-k*.1,Y+7.2+k*.27,.1,4);P.push([.42,Y+8.8],[.45,Y+9.3],[.2,Y+10.8]);ngon(g,P,8,x,z,G);for(let k=0;k<24;k++){const b=k/24*TAU;g.at(petalG,x+Math.sin(b)*1.5,Y+5.45,z+Math.cos(b)*1.5,G2,0,b,0,.18)}hti(g,dk,x,Y+10.5,z,.44,false)}
  // --- two-storey ring: shops below, canted white bays above, carved crest on the roof line
  const ap=34*Math.cos(Math.PI/8),hw=34*Math.sin(Math.PI/8);
  for(let f=0;f<8;f++){const a=f*TAU/8,L=new Batch(),LG=new Batch(),card=f%2===0;L.box(0,3.62,ap+.15,hw*2,.42,1.0,'#8c2a1c');L.box(0,7.35,ap-2.6,hw*2-1.6,.3,6,'#c9ced2');
    for(let k=0;k<12;k++){const u=(k+.5)/12*2*hw-hw,w=2*hw/12;if(card&&Math.abs(u)<5.6)continue;const z0=ap+.55,z1=ap-.25;L.quad([u-w*.44,3.85,z0+.75],[u+w*.44,3.85,z0+.75],[u+w*.44,7.1,z1+.35],[u-w*.44,7.1,z1+.35],[0,.36,.93],'#f3f1ea');
      for(const e of[-1,1]){L.quad([u+e*w*.47,3.83,ap-.4],[u+e*w*.47,3.83,z0+.95],[u+e*w*.47,7.2,z1+.55],[u+e*w*.47,7.2,ap-.4],[e,0,0],'#ffffff');L.box(u+e*w*.47,3.9,z0+.45,.1,.16,1.1,'#ffffff')}
      const Z=y=>z0+.79-(y-3.85)/3.25*1.2;for(let q=0;q<2;q++){const yy=4.75+q*.0;const x=u+(q-.5)*w*.42;L.quad([x-w*.18,4.55,Z(4.55)],[x+w*.18,4.55,Z(4.55)],[x+w*.18,6.5,Z(6.5)],[x-w*.18,6.5,Z(6.5)],[0,.36,.93],'#2c4a55');for(let j=0;j<4;j++){const y=4.75+j*.48;L.at(new THREE.BoxGeometry(w*.36,.05,.06),x,y,Z(y)+.02,'#dfe6e6',-.35)}L.at(new THREE.BoxGeometry(.05,2,.06),x,5.5,Z(5.5)+.02,'#dfe6e6',-.35)}
      for(let j=0;j<9;j++)L.box(u-w*.4+j*w*.1,4.15,z0+1.0,.035,.62,.035,'#2f7d6b');L.box(u,4.48,z0+1.0,w*.88,.05,.06,'#2f7d6b');
      // shop sign bracket and air-con
      if(k%2)L.box(u,2.95,ap+.75,.9,.6,.08,pick(['#c81e2c','#0d7a6c','#1a4fb0','#d98200']));if(k%3===0){L.box(u+.5,7.75,ap-1,.9,.6,.5,'#eef0ee')}}
    LG.box(0,7.55,ap+.1,hw*2,.35,.35,G);LG.box(0,7.95,ap+.1,hw*2,.12,.28,G2);const m=42;for(let k=0;k<=m;k++){const u=(k/m-.5)*2*hw;if(card&&Math.abs(u)<5)continue;LG.at(flameG,u,7.95,ap+.1,k%2?G2:G,0,0,0,k%7===0?1.25:.62);if(k%2)LG.at(new THREE.ConeGeometry(.12,.35,4),u,7.25,ap+.2,G,Math.PI)}
    LG.box(hw,7.9,ap-.1,.7,1.4,.7,G);LG.at(flameG,hw,8.6,ap-.1,G2,0,Math.PI/8,0,1.7);
    if(card){ // gilded gateway
      const z=ap+1.1;L.box(0,3.1,z-1.5,9.4,6.2,3.4,'#7f1711');L.box(0,2.3,z+.25,4,4.4,.2,'#2a0f0a');lamp.at(sph(.01),sx,3,sz,'#fff');const LP=new Batch();LP.box(0,2.6,z+.38,2.6,3.2,.06,'#ffcf73');place(lamp,LP,sx,0,sz,a);
      for(const x of[-4.6,-2.6,2.6,4.6])for(const dz of[.55,1.9]){LG.at(new THREE.CylinderGeometry(.27,.31,5.9,12),x,3.1,z+dz,G);for(let q=0;q<6;q++)LG.at(new THREE.TorusGeometry(.31,.06,5,12),x,.6+q*1.02,z+dz,q%2?G2:'#c0261c',Math.PI/2);for(let q=0;q<6;q++){const b=q/6*TAU;LG.at(petalG,x+Math.sin(b)*.32,5.9,z+dz+Math.cos(b)*.32,G2,0,b,0,.26)}}
      for(let q=0;q<4;q++)L.box(0,.12+q*.16,z+2.6-q*.42,5.4,.24,1.5-q*.1,q%2?'#c9c0b2':'#efe6d6');
      LG.box(0,6.15,z+.9,10.6,.4,3.4,G);for(let k=0;k<=22;k++){LG.at(new THREE.ConeGeometry(.16,.5,4),(k/22-.5)*10.4,5.75,z+2.62,k%2?G2:G,Math.PI)}
      gable(LG,L,11.4,3.2,6.4,z+2.55,3.2);gable(LG,L,8.2,3.0,8.3,z+1.4,3);gable(LG,L,5.4,2.7,10.2,z+.3,2.6);
      const SP=new Batch(),SW=new Batch();SW.box(0,9.6,0,5.4,4,4.6,'#8d1a12');spire(SP,SW,7.2,6.2,11.4,6,.95);place(LG,SP,0,0,z-2.6,0);place(L,SW,0,0,z-2.6,0);
      for(const e of[-1,1]){const S2=new Batch(),W2=new Batch();W2.box(0,8.2,0,2.4,1.6,2.4,'#8d1a12');spire(S2,W2,3.4,3.2,8.9,4,.5);place(LG,S2,e*6.2,0,z-1.6,0);place(L,W2,e*6.2,0,z-1.6,0);const C=new Batch();chinthe(C,e*6.3,z+2.2,0);place(L,C,0,0,0,0)}
    }else{ // corner pavilion on the terrace
      const S2=new Batch(),W2=new Batch();W2.box(0,Y+1.6,0,3.6,3.2,3.6,'#8d1a12');for(const x of[-2.1,2.1])for(const d of[-2.1,2.1]){S2.at(new THREE.CylinderGeometry(.17,.2,3.4,10),x,Y+1.7,d,G)}spire(S2,W2,5.4,5.4,Y+3.4,5,.75);place(LG,S2,0,0,ap-5,0);place(L,W2,0,0,ap-5,0)}
    place(s,L,sx,0,sz,a);place(g,LG,sx,0,sz,a)}
  // tagundaing: white prayer columns with gilded capitals and a hintha bird
  for(const[a,r]of[[.55,27],[3.7,27]]){const x=sx+Math.sin(a)*r,z=sz+Math.cos(a)*r;s.at(new THREE.CylinderGeometry(.34,.46,15,16),x,Y+7.5,z,'#fbf7ee');for(const h of[2,8,14.6]){g.at(new THREE.TorusGeometry(.46,.12,6,18),x,Y+h,z,G2,Math.PI/2);for(let k=0;k<9;k++){const b=k/9*TAU;g.at(flameG,x+Math.sin(b)*.46,Y+h+.1,z+Math.cos(b)*.46,G2,0,b,0,.5)}}g.at(new THREE.CylinderGeometry(.8,.4,.7,12),x,Y+15.4,z,G);g.at(sph(.5,12,8),x,Y+16.3,z,G2,0,0,0,[.7,.7,1.2]);g.limb(V(x,Y+16.4,z+.4),V(x,Y+17.3,z+.6),.16,.1,G2);g.at(sph(.2),x,Y+17.4,z+.65,G2);g.at(flameG,x,Y+16.3,z-.5,G2,-.7,0,0,.8)}
  // red-and-white kerb all round the island
  let pv=null;for(let i=0;i<=230;i++){const a=i/230*TAU;let r=36;while(r<62&&dist(sx+Math.sin(a)*r,sz+Math.cos(a)*r)>.25)r+=.12;const p=[sx+Math.sin(a)*r,sz+Math.cos(a)*r];if(pv){const L=Math.hypot(p[0]-pv[0],p[1]-pv[1]);if(L<2.4)s.box((p[0]+pv[0])/2,.17,(p[1]+pv[1])/2,.32,.3,L+.02,i%2?'#d11f2a':'#f6f3ea',Math.atan2(p[0]-pv[0],p[1]-pv[1]))}pv=p}
  // floodlit shrine lamps
  per(33.2,8.2,7,(x,y,z)=>lamp.at(sph(.11),x,y,z,'#ffe9a8'));for(let i=0;i<16;i++){const a=i*TAU/16;lamp.at(sph(.16),sx+Math.sin(a)*15.2,Y+.4,sz+Math.cos(a)*15.2,'#ffe9a8')}
  const gm=clay({roughness:.24,metalness:.86,envMapIntensity:.5,emissive:0xff8a10,emissiveIntensity:.05},.12,'gold');gm.envMap=buildSule.env;lit.push([gm,.17,.05]);const gmesh=g.mesh(gm);scene.add(gmesh);
  scene.add(s.mesh(clay({roughness:.7},.12,'prop')));scene.add(dk.mesh(clay({roughness:.4,metalness:.5,envMapIntensity:1.6},.2)));const lm=clay({emissive:0xffb84a,emissiveIntensity:.3},0);lit.push([lm,3,.3]);scene.add(lamp.mesh(lm,false));
}
