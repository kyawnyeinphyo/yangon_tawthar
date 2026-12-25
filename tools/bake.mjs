// Sculpts characters from signed distance fields and bakes them to one binary.
import fs from 'node:fs';import zlib from 'node:zlib';
const {sin,cos,abs,max,min,sqrt,hypot,PI,atan2,floor,round}=Math;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),nor=a=>mul(a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k),ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ell=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=sqrt(a*a+b*b+d*d),a2=a/r[0],b2=b/r[1],d2=d/r[2],k1=sqrt(a2*a2+b2*b2+d2*d2);return k1<1e-6?-min(...r):k0*(k0-1)/k1};
const cone=(a,b,r1,r2)=>{const d=sub(b,a),l=dot(d,d)||1e-9;return(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],t=min(1,max(0,(px*d[0]+py*d[1]+pz*d[2])/l));return hypot(px-d[0]*t,py-d[1]*t,pz-d[2]*t)-(r1+(r2-r1)*t)}};
const rbox=(c,h,r,ax)=>(x,y,z)=>{let p=[x-c[0],y-c[1],z-c[2]];if(ax)p=[dot(p,ax[0]),dot(p,ax[1]),dot(p,ax[2])];const q=p.map((v,i)=>abs(v)-h[i]+r);return hypot(max(q[0],0),max(q[1],0),max(q[2],0))+min(max(...q),0)-r};
class F{constructor(){this.o=[];this.disp=null}add(f,k=.02){this.o.push([0,f,k]);return this}cut(f,k=.01){this.o.push([1,f,k]);return this}
  get fn(){const o=this.o,D=this.disp;return(x,y,z)=>{let d=1;for(const[t,f,k]of o)d=t?smax(d,-f(x,y,z),k):smin(d,f(x,y,z),k);return D?d+D(x,y,z,d):d}}}
function mesh(f,bb,h){ // surface nets with coarse block culling
  const n=[0,1,2].map(i=>Math.ceil((bb[1][i]-bb[0][i])/h/4)*4+1),[nx,ny,nz]=n,G=new Float32Array(nx*ny*nz).fill(9),id=(i,j,k)=>i+nx*(j+ny*k),P=(i,a)=>bb[0][a]+i*h;
  for(let k=0;k<nz-1;k+=4)for(let j=0;j<ny-1;j+=4)for(let i=0;i<nx-1;i+=4){const d=f(P(i+2,0),P(j+2,1),P(k+2,2));const near=abs(d)<h*6.2;for(let c=0;c<=4;c++)for(let b=0;b<=4;b++)for(let a=0;a<=4;a++){const q=id(i+a,j+b,k+c);if(near)G[q]=f(P(i+a,0),P(j+b,1),P(k+c,2));else if(G[q]===9)G[q]=d;}}
  const V=[],I=[],M=new Int32Array(nx*ny*nz).fill(-1),e=h*.6;
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;const v=[];for(let c=0;c<8;c++){const q=G[id(i+(c&1),j+(c>>1&1),k+(c>>2))];v.push(q);if(q<0)m|=1<<c}if(!m||m===255)continue;let s=[0,0,0],t=0;
    for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)){const u=a|b;if((v[a]<0)!==(v[u]<0)){const w=v[a]/(v[a]-v[u]);s[0]+=(a&1)+(b===1?w:0);s[1]+=(a>>1&1)+(b===2?w:0);s[2]+=(a>>2)+(b===4?w:0);t++}}
    M[id(i,j,k)]=V.length;V.push([P(i+s[0]/t,0),P(j+s[1]/t,1),P(k+s[2]/t,2)])}
  const quad=(a,b,c,d,fl)=>{if(min(a,b,c,d)<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=G[id(i,j,k)]<0;
    if(s!==G[id(i+1,j,k)]<0)quad(M[id(i,j-1,k-1)],M[id(i,j,k-1)],M[id(i,j,k)],M[id(i,j-1,k)],s);
    if(s!==G[id(i,j+1,k)]<0)quad(M[id(i-1,j,k-1)],M[id(i-1,j,k)],M[id(i,j,k)],M[id(i,j,k-1)],s);
    if(s!==G[id(i,j,k+1)]<0)quad(M[id(i-1,j-1,k)],M[id(i,j-1,k)],M[id(i,j,k)],M[id(i-1,j,k)],s)}
  const N=V.map(([x,y,z])=>nor([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]));return{V,N,I}}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const lerpC=(a,b,t)=>mix(a,b,min(1,max(0,t)));
// grid surface P(u,v) -> mesh
function surf(nu,nv,fn,flip){const V=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){V.push(fn(i/nu,j/nv));U.push([i/nu,j/nv])}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
  const N=V.map(()=>[0,0,0]);for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]],n=cross(sub(V[b],V[a]),sub(V[c],V[a]));for(const q of[a,b,c])N[q]=add(N[q],n)}
  if(hypot(...sub(V[0],V[nu]))<1e-5)for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,s=add(N[a],N[b]);N[a]=N[b]=s}return{V,N:N.map(nor),U,I}}
const ball=(c,r,nu=14,nv=10)=>{const R=Array.isArray(r)?r:[r,r,r];return surf(nu,nv,(u,v)=>{const a=u*2*PI,b=v*PI;return[c[0]+R[0]*sin(b)*cos(a),c[1]-R[1]*cos(b),c[2]-R[2]*sin(b)*sin(a)]})};
const tube=(pts,rad,seg=8)=>{let nx=[0,0,0];return surf(seg,pts.length-1,(u,v)=>{const i=round(v*(pts.length-1)),t=nor(sub(pts[min(pts.length-1,i+1)],pts[max(0,i-1)])),a=nor(cross(t,abs(t[1])>.9?[1,0,0]:[0,1,0])),b=cross(a,t),r=typeof rad==='function'?rad(v):rad;return add(pts[i],add(mul(a,cos(u*2*PI)*r),mul(b,sin(u*2*PI)*r)))},true)};
const lathe=(pts,seg,m=(p=>p),fl)=>surf(seg,pts.length-1,(u,v)=>{const p=pts[round(v*(pts.length-1))],a=u*2*PI;return m([p[0]*cos(a),p[1],-p[0]*sin(a)])},fl);
const ptsCurve=(P,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n*(P.length-1),k=min(P.length-2,floor(t)),f=t-k,a=P[max(0,k-1)],b=P[k],c=P[k+1],d=P[min(P.length-1,k+2)];o.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*f+(2*a[q]-5*b[q]+4*c[q]-d[q])*f*f+(3*b[q]-a[q]-3*c[q]+d[q])*f*f*f)))}return o};
const HAIR=hex('#17100f');
function build(o,L){const lit=!!o.noTex; // o: character spec, L: 0 crowd, 1 mid, 2 hero
  const far=L<0;if(far)L=0;const parts={},H=far?.034:[.02,.0112,.0056][L],B=far?.056:[.034,.019,.0098][L],hero=L===2;let tag='head',mk=0;
  const SW=.155,Sj=[SW,1.352,-.01],Ej=[SW+.1325,1.1241,-.01],Wj=[SW+.1325+.0987,.9126,.0182],ua=nor(sub(Ej,Sj)),fa=nor(sub(Wj,Ej));
  const wgt=p=>{const o=[],A=(b,w)=>{if(w>.004)o.push([b,w])},[x,y,z]=p,s=x<0?0:1,q=[abs(x),y,z];const torso=k=>{const a=ss(.93,1.04,y),c=ss(1.10,1.24,y);A(0,k*(1-a));A(1,k*a*(1-c));A(2,k*a*c)};
    if(tag==='head'){const h=ss(1.43,1.51,y);A(3,h);A(2,1-h)}else if(tag==='head1')A(3,1);
    else if(tag==='shirt'||tag==='arm'){const d=sub(q,Sj),bx=y>1.22?.187-.052*ss(1.22,1.37,y):.187+.03*ss(1.1,.95,y),k=y>1.43&&tag==='arm'?0:ss(-.020,.032,q[0]-bx),e=ss(-.045,.045,dot(sub(q,Ej),nor(add(ua,fa)))),w=ss(-.02,.022,dot(sub(q,Wj),fa));torso(1-k);A(4+s*3,k*(1-e));A(5+s*3,k*e*(1-w));A(6+s*3,k*e*w)}
    else if(tag==='torso')torso(1);else if(tag==='hips')A(0,1);
    else if(tag==='longyi'){const t=ss(.93,.70,y),k=ss(.62,.38,y),a=ss(-.10,.10,x);A(0,1-t);A(10,t*(1-a)*(1-k));A(13,t*a*(1-k));A(11,t*(1-a)*k);A(14,t*a*k)}
    else if(tag==='foot'){const k=ss(.13,.07,y);A(11+s*3,1-k);A(12+s*3,k)}else if(tag==='hand')A(9,1);
    o.sort((a,b)=>b[1]-a[1]);o.length=min(4,o.length);const t=o.reduce((a,b)=>a+b[1],0);while(o.length<4)o.push([0,0]);return o.map(([b,w])=>[b,w/t])};
  const push=(g,m,col,ao=null,uv=null)=>{const T=parts[g]??={V:[],N:[],C:[],U:[],I:[],S:[],M:[]},b=T.V.length;m.V.forEach((p,i)=>{T.V.push(p);T.N.push(m.N[i]);T.S.push(wgt(p));T.M.push(mk);let c=typeof col==='function'?col(p,m.N[i],m.U&&m.U[i]):col;const a=ao?ao(p,m.N[i]):1;T.C.push([c[0]*a**.6,c[1]*a,c[2]*a**1.08]);T.U.push(uv?uv(p,m.U&&m.U[i]):[0,0])});for(const i of m.I)T.I.push(i+b)};
  const fem=!!o.fem,kid=!!o.kid,skinC=hex(o.skin),deep=lerpC(skinC,[120,28,20],.34),lip=lerpC(skinC,hex(fem?'#c02942':'#9d4038'),fem?.78:.5),THA=hex('#f2d590');
  // ---- HEAD
  const jw=kid?1.14:fem?.93:1.05,E={x:.0415,y:1.588,z:.079,r:.0275},hu=o.happy?.0125:.0148,hl=o.happy?.0062:.0098,ew=.0245;
  const Ru=(ew*ew+hu*hu)/(2*hu),Rl=(ew*ew+hl*hl)/(2*hl);
  const eyeOpen=(x,y)=>{const dx=abs(x)-E.x,dy=y-E.y-dx*(fem?.16:.08);return max(hypot(dx,dy+Ru-hu)-Ru,hypot(dx,dy-Rl+hl)-Rl)};
  const mY=1.5065,mw=o.grin??.033,op=o.open??.019,cu=.0055/(mw*mw),cl=(op+.0055)/(mw*mw);
  const mouth=(x,y)=>max((y-mY-cu*x*x),(cl*x*x-op-(y-mY)))*.8;
  const lipU=[],lipD=[];for(let i=0;i<=16;i++){const x=(i/8-1)*mw,z=.1165-x*x*17;lipU.push([x,mY+cu*x*x+.001-.0016*Math.exp(-((x/.006)**2)),z]);lipD.push([x,mY-op+cl*x*x-.001,z-.0045])}
  const h=new F();h.add(ell([0,1.607,-.014],[.106,.118,.121]),.01).add(ell([0,1.54,.018],[.079*jw,.084,.083]),.055).add(ell([0,1.474,.063],[.024*jw,.019,.024]),.04);
  for(const s of[-1,1]){h.add(ell([s*.05,1.541,.066],[.034,.031,.033]),.032).add(cone([s*.018,1.6155,.1],[s*.066,1.617,.076],.0095,.007),.028);
    h.cut(ell([s*E.x,E.y,.125],[.03,.022,.026]),.022)}
  h.add(cone([0,1.603,.101],[0,1.563,.121],.0072,.0112),.018).add(ell([0,1.5545,.1255],[fem?.0112:.0135,.0108,.0135]),.012);
  for(const s of[-1,1])h.add(ell([s*(fem?.0108:.0135),1.5515,.1145],[fem?.0072:.008,.0074,.0105]),.008).cut(ell([s*.0062,1.5435,.121],[.0036,.0034,.006]),.004);
  for(const s of[-1,1]){h.add(ell([s*.109,1.573,-.006],[.0125,.032,.0205]),.01);if(L)h.cut(ell([s*.123,1.577,.002],[.008,.019,.011]),.006)}
  h.add(cone([0,1.38,-.016],[0,1.53,-.02],fem?.043:.053,fem?.042:.052),.03);
  h.add((x,y,z)=>{const s=x<0?-1:1,d=hypot(x-s*E.x,y-E.y,z-E.z)-E.r-.0038;return max(d,-eyeOpen(x,y)*.9-(z<E.z?.05:0))},.007);
  if(L){for(let i=0;i<16;i++){h.add(cone(lipU[i],lipU[i+1],.0052-.0028*abs(i/8-1),.0052-.0028*abs((i+1)/8-1)),.0065);h.add(cone(lipD[i],lipD[i+1],.0066-.004*abs(i/8-1),.0066-.004*abs((i+1)/8-1)),.0065)}}
  h.cut((x,y,z)=>max(mouth(x,y),.068-z),.0035);
  if(o.old)h.disp=(x,y,z)=>z>.05?.0011*sin(y*620)*ss(1.635,1.645,y)*ss(1.69,1.66,y):0;
  const hf=h.fn,cheekBump=.01;
  const thk=(x,y,z)=>{if(z<.03)return 0;const ax=abs(x);let c=0;if(o.tha==='leaf'){const lx=(ax-.062),ly=(y-1.541),a=.42,u=lx*cos(a)+ly*sin(a),v=-lx*sin(a)+ly*cos(a),w=.024*sqrt(max(0,1-(u/.034)**2));c=ss(w+.0015,w-.0015,abs(v));if(abs(v)<.0011||abs(((u-abs(v)*.8)*85+9)%1-.5)<.09)c*=.45;}
      else if(o.tha==='swirl'){const r=hypot(ax-.06,y-1.541),t=atan2(y-1.541,ax-.06);c=ss(.03,.027,r)*(.62+.38*ss(-.2,.2,sin(r*620+t)))}
      else c=ss(.030,.026,hypot((ax-.06),(y-1.541)))*(.78+.22*sin(y*900+x*300));
      if(ax<.009&&y>1.555&&y<1.6&&z>.09)c=max(c,.75*ss(.0085,.006,ax));if(fem&&y>1.635&&y<1.668)c=max(c,.6*ss(.05,.03,ax)*ss(.017,.009,abs(y-1.651)));return c*.92};
  const headCol=(x,y,z)=>{const ax=abs(x);let c=skinC;c=lerpC(c,deep,.55*ss(.034,.004,hypot(ax-.062,(y-1.538)*1.1,(z-.085)*.5)));c=lerpC(c,deep,.4*ss(.02,.004,hypot(x,y-1.553,z-.13)));c=lerpC(c,deep,.6*ss(.095,.115,ax)*ss(.05,.02,abs(y-1.573)));
      if(!fem&&!kid)c=lerpC(c,[40,34,36],.16*ss(1.52,1.49,y)*ss(.03,.06,z));
      const eo=eyeOpen(x,y);if(z>.08)c=lerpC(c,fem?hex('#6b2f2c'):deep,.55*ss(.007,.0005,abs(eo))*(y>E.y?1:.4));
      c=lerpC(c,THA,thk(x,y,z));
      if(z>.075&&abs(x)<mw+.012){let d=9;for(const q of[lipU,lipD])for(let i=0;i<16;i++){const m=mix(q[i],q[i+1],.5);d=min(d,hypot(x-m[0],y-m[1],(z-m[2])*.6))}c=lerpC(c,lip,ss(.0088,.0058,d));if(mouth(x,y)<.0012&&z<.116)c=lerpC(c,hex('#4a0d14'),ss(.0015,-.001,mouth(x,y)))}return c};
  // hair
  const hr=new F(),g=o.hair;const lines=(a,f)=>(x,y,z,d)=>a*sin(atan2(x-(o.part??.03),z+.02)*f+y*14)*(d<.02?1:0);
  if(g!=='bald'){hr.add(ell([0,1.624,-.022],[.1145,.119,.127]),.01).add(ell([0,1.565,-.066],[.099,.085,.074]),.03);
    if(fem){const bk=g==='highbun'||g==='bun';if(!bk){hr.add(cone([.03,1.712,.075],[-.075,1.672,.078],.02,.012),.02).add(cone([-.075,1.672,.078],[-.107,1.585,.04],.013,.006),.02).add(cone([.035,1.712,.072],[.09,1.67,.066],.017,.011),.02).add(cone([.09,1.67,.066],[.109,1.59,.03],.012,.006),.02)}else hr.add(ell([0,1.69,.055],[.075,.03,.04]),.03);}
    else if(!o.wrapHead)for(let i=0;i<9;i++){const t=(i/8-.5);hr.add(cone([t*.15,1.695,.03],[t*.17+.028,1.722+.018*cos(t*3),.098-abs(t)*.06],.029,.007),.014)}
    hr.cut(ell([0,1.555,.118],[fem?.097:.1,fem?.128:.112,.092]),.012).cut((x,y,z)=>y-1.5-(fem?0:.045),.02);
    if(!fem)for(const s of[-1,1])hr.cut(ell([s*.115,1.565,.0],[.02,.04,.03]),.01);
    if(g==='bun'){hr.add(ell([0,1.722,-.075],[.056,.047,.052]),.012).add(ell([0,1.755,-.08],[.038,.026,.036]),.008)}
    if(g==='highbun'){hr.add(cone([0,1.73,-.03],[0,1.80,-.036],.05,.045),.015).add(ell([0,1.822,-.036],[.052,.03,.05]),.01)}
    if(g==='long'||g==='tail'){const q=g==='tail'?ptsCurve([[0,1.69,-.13],[0,1.70,-.19],[.02,1.60,-.225],[.03,1.45,-.2],[.02,1.30,-.18]],10):ptsCurve([[.06,1.60,-.09],[.10,1.50,-.06],[.115,1.41,.03],[.112,1.30,.10],[.10,1.17,.112]],10);for(let i=0;i<10;i++){const r=t=>.036*(1+.25*sin(t*9))*(1-t**4*.75);hr.add(cone(q[i],q[i+1],r(i/10),r((i+1)/10)),.018)}if(g==='long')hr.add(ell([0,1.48,-.07],[.092,.09,.045]),.03)}
    if(L)hr.disp=(x,y,z,d)=>d<.03?(hero?.0017:.001)*sin(atan2(x-.03,z+.03)*(hero?46:24)+y*9+sin(y*30))+(hero?.0009*sin(atan2(x+.02,z+.05)*101+y*25):0):0;}
  // ---- BODY
  const sw=SW,bf=new F(),sh=new F(),w=o.belly??0;
  const hs0=o.hs??1.13,slv=o.sleeve??.55,sk=o.stout??1;
  sh.add(ell([0,1.245,-.006],[sw*.97*sk,.15,.099*sk]),.01).add(ell([0,1.05,0],[(fem?.112:.134)*sk,.17,(.092+w)*sk]),.07).add(cone([-sw*.8,1.355,-.012],[sw*.8,1.355,-.012],.05,.05),.05);
  if(fem&&!kid)sh.add(ell([0,1.225,.052],[.108,.062,.054]),.045);
  const skn=new F();skn.add(cone([0,1.36,-.016],[0,1.5,-.018],(fem?.042:.052)*Math.min(1.16,hs0),(fem?.041:.051)*Math.min(1.16,hs0)),.01).add(ell([0,1.345,-.008],[.085,.05,.066]),.03);
  const props=[];const wr=[];
  const hand=(W,d,n,s,mode)=>{d=nor(d);let t=nor(cross(d,n));n=nor(cross(t,d));t=mul(t,s);const at=(a,b,c)=>add(W,add(mul(d,a),add(mul(t,b),mul(n,c))));const k=kid?.82:fem?.92:1.06;
    skn.add(rbox(at(.05*k,0,0),[.034*k,.044*k,.0145*k],.013*k,[t,d,n].map(nor)),.016).add(ell(at(.03*k,.022*k,.009*k),[.02,.02,.016]),.014);
    const Ln=[.058,.068,.064,.05];for(let i=0;i<4;i++){const b=at(.09*k,(.026-.0175*i)*k,0);const sp=mode==='open'?(1.5-i)*-.17*-1:0;let a1=mode==='hold'?.75:mode==='relax'?.3:mode==='grip'?1.15:mode==='flower'?(i===0?1.3:-.12*i):.12,a2=mode==='hold'?1.75:mode==='relax'?.75:mode==='grip'?2.5:mode==='flower'?(i===0?1.7:-.3):.3;const dir=a=>nor(add(mul(d,cos(a)),add(mul(n,sin(a)),mul(t,sp)))),L2=Ln[i]*k;const m=add(b,mul(dir(a1),L2*.52)),e=add(m,mul(dir(a2),L2*.52));skn.add(cone(b,m,.0098*k,.0088*k),.006).add(cone(m,e,.0088*k,.0068*k),.003)}
    const tb=at(.026*k,.036*k,.004),tm=at(mode!=='open'?.062*k:.058*k,mode!=='open'?.045*k:.066*k,mode==='hold'?.022*k:.010),te=at(.088*k,mode==='hold'?.034*k:mode==='relax'?.05*k:.083*k,mode==='grip'?.038*k:.018);skn.add(cone(tb,tm,.0135*k,.011*k),.012).add(cone(tm,te,.0105*k,.0078*k),.003);return at};
  const arm=(s,T,hint,hd,pn,mode)=>{const S=[s*sw,1.352,-.01],U=o.al??.265,D=.235;let v=sub(T,S),l=len(v);const a=(U*U-D*D+l*l)/(2*l),hh=sqrt(max(0,U*U-a*a)),dir=nor(v);let p=sub(hint,mul(dir,dot(hint,dir)));p=nor(p);const El=[s*Ej[0],Ej[1],Ej[2]];
    const r=(fem?.82:1.04)*(kid?.85:1);skn.add(cone(S,El,.046*r,.036*r),.03).add(cone(El,mix(El,T,.35),.037*r,.0375*r),.02).add(cone(mix(El,T,.35),T,.0375*r,.0225*r),.03);
    const e=mix(S,El,slv),dd=nor(sub(El,S)),ar=new F();if(slv>.05){const q=cone(S,e,.058*r,.057*r+.006),cutp=(x,y,z)=>(x-e[0])*dd[0]+(y-e[1])*dd[1]+(z-e[2])*dd[2];sh.add((x,y,z)=>smax(q(x,y,z),cutp(x,y,z),.006),.03);wr.push([S,e]);if(slv>1){const e2=mix(El,T,slv-1),q2=cone(El,e2,.05*r,.043*r),d2=nor(sub(T,El));sh.add((x,y,z)=>smax(q2(x,y,z),(x-e2[0])*d2[0]+(y-e2[1])*d2[1]+(z-e2[2])*d2[2],.006),.02)}}
    return{at:hand(T,hd,pn,s,mode),T,El}};
  let A={};const P='rest';for(const s of[-1,1]){const S=[s*sw,1.352,-.01],El=[s*Ej[0],Ej[1],Ej[2]],T=[s*Wj[0],Wj[1],Wj[2]];A[s<0?'l':'r']=arm(s,T,[s*.3,-.2,-1],[s*fa[0],fa[1],fa[2]],[-s*.95,-.1,.1],s>0?'hold':'relax')}
  if(P==='cheer'){A.l=arm(-1,[-.30,1.72,.10],[-1,-.2,.1],[-.12,1,.05],[0,0,1],'open');A.r=arm(1,[.27,1.75,.06],[1,-.2,.1],[.1,1,.1],[0,0,1],o.alt?'grip':'open')}
  if(P==='throw'){A.l=arm(-1,[-.105,1.17,.33],[-1,-.8,-.2],[.35,.05,1],[.3,1,0],'open');A.r=arm(1,[.115,1.185,.33],[1,-.8,-.2],[-.35,.05,1],[-.3,1,0],'open');props.push('bowl')}
  if(P==='gun'){A.r=arm(1,[.075,1.17,.27],[1,-.9,-.1],[-.1,.25,1],[-1,0,0],'grip');A.l=arm(-1,[-.075,1.15,.40],[-.9,-1,0],[.55,.15,.7],[.2,1,-.1],'grip');props.push('gun')}
  if(P==='hose'){A.r=arm(1,[.09,1.12,.26],[1,-.9,-.1],[-.2,.1,1],[-1,0,0],'grip');A.l=arm(-1,[-.07,1.13,.37],[-.9,-1,0],[.6,.1,.7],[.2,1,0],'grip');props.push('hose')}
  if(P==='dance'||P==='dance2'){const m=P==='dance'?1:-1;const u=arm(m,[m*.36,1.60,.17],[m,-.7,-.1],[m*.1,1,-.35],[0,.3,1],'flower'),dn=arm(-m,[-m*.34,1.13,.26],[-m,-.8,-.1],[-m*.75,.35,.5],[0,1,.1],'flower');A.l=m>0?dn:u;A.r=m>0?u:dn}
  if(P==='umbrella'){A.r=arm(1,[.25,1.40,.25],[1,-.9,0],[-.35,.9,.25],[-.7,-.2,.4],'grip');A.l=arm(-1,[-.43,1.30,.17],[-1,-.7,-.2],[-.8,.55,.3],[0,.4,1],'flower');props.push('umb')}
  if(P==='shy'){A.l=arm(-1,[-.36,1.22,.22],[-1,-.8,-.2],[-.8,.5,.3],[0,.6,.8],'flower');A.r=arm(1,[.15,1.46,.19],[1,-.8,0],[-.55,.75,.2],[-.3,0,-1],'flower')}
  sh.cut(ell([0,1.415,.022],[fem?.066:.07,.066,.075]),.012).cut((x,y,z)=>1.408-y,.012);const hem=o.hem??.93;sh.cut((x,y,z)=>y-hem-.006*sin(atan2(x,z)*5),.006);
  sh.disp=(x,y,z,d)=>{if(d>.03||!L)return 0;const t=ss(1.3,1.0,y),ax=abs(x);return -.0042*t*sin(y*66+ax*34+sin(x*22)*1.6)*(z>0?1:.7)-.003*ss(.09,.15,ax)*sin((ax-y)*95+z*30)-.0016*sin(x*120+y*40)*t};
  const shf=sh.fn,skf=skn.fn,hrf=g!=='bald'?hr.fn:null;
  // ---- LONGYI
  const hipw=fem?1.0:.96,K=[[1.015,.130,.104],[.96,.142,.116],[.88,.163,.136],[.76,.165,.139],[.55,.149,.134],[.3,.146,.136],[(o.hemL??.085),.158,.146]];
  const prof=y=>{let i=0;while(i<K.length-2&&y<K[i+1][0])i++;const t=ss(0,1,(K[i][0]-y)/(K[i][0]-K[i+1][0]));return[1,2].map(q=>(K[i][q]+(K[i+1][q]-K[i][q])*t)*hipw*sk)};
  const y1=K[K.length-1][0],y0=K[0][0],sway=0,wz=w;
  const lon=(u,v)=>{const a=u*2*PI,y=y0+(y1-y0)*v,[rx,rz]=prof(y),fz=cos(a),fx=sin(a);let r=1;
    r+=.05*ss(.1,1,v)*sin(a*7+sin(v*5)*1.2)*(.4+.6*v)+.022*sin(a*13+v*7)*v;
    const df=atan2(sin(a-(fem?.55:0)),cos(a-(fem?.55:0)));
    if(fem)r+=.075*ss(-.02,.05,df)*ss(.9,.1,df)*(.5+.5*v);else r+=(.10+.10*v)*Math.exp(-((df/.24)**2))+.05*Math.exp(-((df/.5)**2))*sin(df*34)*(1-v*.35);
    r-=.05*Math.exp(-(((abs(a>PI?a-2*PI:a)-1.57)/.5)**2))*ss(.15,.5,v)*ss(1,.6,v);
    return[fx*rx*r+sway*v*v,y+.012*v*sin(a*7+1),fz*(rz+wz*(1-v)**2)*r+0*v*fx]};
  const lm=surf(far?12:[24,60,150][L],far?6:[12,40,100][L],lon);
  const lc=hero||lit?(o.lon||['#7b1d5c','#f0b429','#ffffff']).map(hex):[[255,0,0],[0,255,0],[0,0,255]],patt=(p,n,uv)=>{const u=uv[0],v=uv[1],a=u*2*PI;let c=lc[0];if(o.lp==='check'){const x=abs((u*22)%1-.5),y=abs((v*17)%1-.5);if(x<.12)c=lerpC(c,lc[1],.8);if(y<.12)c=lerpC(c,lc[1],.7);if(x>.44||y>.44)c=lerpC(c,lc[2],.7)}else if(o.lp==='plain'){if(v>.93)c=lc[1]}else{if(v>.62){const q=v*30+.42*sin(a*16),f=q%1;c=f<.3?lc[1]:f<.45?lc[2]:lc[0]}else if((v*16)%1<.12)c=lerpC(c,lc[1],.65)}return c};
  // feet + sandals
  const ft=new F();for(const s of[-1,1]){const x=s*.075+sway,z0=s*0*.6;ft.add(cone([x,.17,z0-.01],[x,.06,z0-.012],.034,.036),.02).add(cone([x,.05,z0-.03],[x+s*.012,.038,z0+.10],.034,.026),.03);for(let i=0;i<5;i++)ft.add(ell([x+s*(-.026+.0148*i)+s*.012,.032,z0+.142-.009*i*(.5+i*.22)],[i?.0085:.013,i?.009:.0115,.0155]),.005)}ft.cut((x,y,z)=>y-.021,.004);
  // ---- AO + mesh
  const all=[hf,hrf].filter(Boolean),body=[shf,skf];const ao=(fs)=>(p,n)=>{let o2=0;const st=hero?[.008,.02,.045]:[.02,.05];for(const s of st){let d=1;for(const f of fs)d=min(d,f(p[0]+n[0]*s,p[1]+n[1]*s,p[2]+n[2]*s));o2+=max(0,1-max(d,0)/s)*.5/st.length*1.5}return max(.45,1-o2*.9)};
  const hs=o.hs??1.13,piv=[0,1.43,-.016],[ty,tx,tz]=o.head??[0,0,0];
  const rot=v=>{let[x,y,z]=v;let c=cos(tz),s=sin(tz);[x,y]=[x*c-y*s,x*s+y*c];c=cos(tx);s=sin(tx);[y,z]=[y*c-z*s,y*s+z*c];c=cos(ty);s=sin(ty);[x,z]=[x*c+z*s,-x*s+z*c];return[x,y,z]};
  const HT=m=>({...m,V:m.V.map(p=>add(piv,rot(kid?mul(sub(p,piv),hs).map((v,i)=>v*[1.07,.9,1.06][i]):mul(sub(p,piv),hs)))),N:m.N.map(rot)});
  const pushH=(k,m,col,a)=>{tag=k==='hair'||k==='skin'?'head':'head1';mk=k==='skin'&&!hero&&!lit?3:0;const T=HT(m),C=m.V.map((p,i)=>typeof col==='function'?col(p[0],p[1],p[2],m.U&&m.U[i]):col),AA=a?m.V.map((p,i)=>a(p,m.N[i])):null;let q=0;push(k,T,()=>AA?[C[q][0]*AA[q]**.6,C[q][1]*AA[q],C[q][2]*AA[q++]**1.08]:C[q++])};
  const cutB=(m,f)=>{const I=[];for(let i=0;i<m.I.length;i+=3)if([0,1,2].some(k=>f(m.V[m.I[i+k]])))I.push(m.I[i],m.I[i+1],m.I[i+2]);return{...m,I}};
  const compact=m=>{const M=new Map(),V=[],N=[];const I=m.I.map(i=>{if(!M.has(i)){M.set(i,V.length);V.push(m.V[i]);N.push(m.N[i])}return M.get(i)});return{V,N,I}};
  pushH('skin',compact(cutB(mesh(hf,[[-.15,1.40,-.16],[.15,1.76,.16]],H),p=>p[1]>1.42)),headCol,ao(all));
  if(hrf)pushH('hair',mesh(hrf,[[-.2,g==='long'?1.12:g==='tail'?1.26:1.44,-.27],[.2,1.88,.18]],H*1.12),(x,y,z)=>lerpC(o.hairC?hex(o.hairC):HAIR,[92,62,44],.22*ss(1.66,1.74,y)),ao(all));
  // eyes, lashes, brows, teeth
  for(const s of[-1,1]){const c=[s*E.x,E.y,E.z],gz=o.gaze??[0,0];const f=nor([gz[0]-s*.05,gz[1]+.0,1]),a=nor(cross([0,1,0],f)),b=cross(f,a);const nv=hero?48:L?24:8;
    if((!o.shades||hero)&&!far)pushH('eye',surf(hero?40:L?20:8,nv,(u,v)=>{const t=v*PI*.62,q=u*2*PI;return add(c,mul(add(mul(f,cos(t)),add(mul(a,sin(t)*cos(q)),mul(b,sin(t)*sin(q)))),E.r))}),(x,y,z,uv)=>{const t=uv[1]*PI*.62*E.r;const hl=hypot(x-c[0]+.0045,y-c[1]-.0052);if(hl<.0028&&z>c[2])return[255,255,255];if(t<.0062)return[10,7,8];if(t<.0137)return lerpC(hex('#7a4020'),hex('#24100a'),ss(.0085,.0137,t)+.25*sin(uv[0]*120)*(hero?1:0)+(y>c[1]+.004?.5:0));return lerpC([246,240,232],[205,170,160],ss(.018,.03,t)+(y>c[1]+.0085?.45:0))});
    if(L){const up=[],br=[];for(let i=0;i<=14;i++){const t=i/7-1,dx=t*ew*1.04,yy=sqrt(max(0,Ru*Ru-min(abs(dx),ew)**2))-Ru+hu,x=s*(E.x+dx),y=E.y+yy+dx*(fem?.16:.08)+(t>.93?.002:0),rr=E.r+.0046,z=E.z+sqrt(max(1e-6,rr*rr-dx*dx-(y-E.y)**2));up.push([x,y,z]);
        const bx=.0135+(i/14)*.055,by=1.6185+.0085*sin((i/14)*2.3+.25)+(o.browUp??0)-(fem?0:.0015);br.push([s*bx,by,0])}
      for(const q of br){let z=.16;for(let k=0;k<60&&hf(q[0],q[1],z)>.0008;k++)z-=max(.0007,hf(q[0],q[1],z)*.7);q[2]=z}
      pushH('hair',tube(up,v=>(fem?.0021:.0014)*(.45+.9*(s*1>0?v:v))+.0002,6),[14,8,8]);pushH('hair',tube(br,v=>(fem?.0027:.0042)*(1-.72*v**2)*min(1,.45+v*5),8),o.old?[120,112,108]:HAIR);}}
  if(L)pushH('eye',surf(hero?40:14,3,(u,v)=>{const x=(u*2-1)*(mw-.0035);return[x,mY+cu*x*x+.002-.0095*v,.1085-x*x*19+(hero?.0007*abs(sin(u*PI*8)):0)-.002*v]},true),(x,y,z,uv)=>hero&&abs(((uv[0]*8)%1)-.5)>.46?[205,190,175]:[250,246,236]);
  if(L)pushH('skin',ball([0,mY-op+.001,.086],[mw*.55,.0085,.02],16,10),hex('#c4545a'));
  if(o.stache){for(const s of[-1,1]){const q=ptsCurve([[s*.002,1.5335,.124],[s*.024,1.529,.119],[s*.052,1.525,.107],[s*.074,1.540,.092],[s*.069,1.560,.092],[s*.058,1.555,.1]],24);pushH('hair',tube(q,v=>.0088*(1-v)**.7+.0012,10),HAIR)}}
  if(o.shades){const u=o.shades==='up',Y=u?1.665:E.y+.002,Z=u?.118:.119,fr=[[0,0]];for(const s of[-1,1]){const T=(x,y,z)=>u?[x,Y+y*.8,Z-abs(y)*.0-.55*(y+.02)-x*x*3.2]:[x,Y+y,Z-x*x*4.2];pushH('gloss',surf(28,8,(a,b)=>{const t=a*2*PI,r=b;const n=2.6,cx=Math.sign(cos(t))*abs(cos(t))**(2/n)*.031*r,cy=Math.sign(sin(t))*abs(sin(t))**(2/n)*.0215*r;const q=T(s*.0405+cx,cy,0);q[2]+=.004*(1-r*r);return q}),hex(o.lens||'#1b1030'));
      const rim=[];for(let i=0;i<=32;i++){const t=i/16*PI,n=2.6;rim.push(T(s*.0405+Math.sign(cos(t))*abs(cos(t))**(2/n)*.032,Math.sign(sin(t))*abs(sin(t))**(2/n)*.0225,0))}pushH('gloss',tube(rim,.0029,8),hex('#ff2e74'));const e=T(s*.072,.009,0);pushH('gloss',tube(ptsCurve([e,[s*.108,u?1.668:1.602,.045],[s*.116,u?1.64:1.597,-.02]],10),.0028,6),hex('#ff2e74'))}pushH('gloss',tube([-1,-.5,0,.5,1].map(t=>[t*.01,Y+(u?-.0:.006),Z+(u?-.01:.001)]),.0028,6),hex('#ff2e74'))}
  // padauk sprays: five small ruffled petals per flower
  const flower=(k,c,n,r)=>{n=nor(n);const a=nor(cross(n,abs(n[1])>.9?[1,0,0]:[0,1,0])),b=cross(n,a),pet=hero?5:3,yl=[hex('#ffc400'),hex('#ffd931'),hex('#ffb000')][floor(abs(sin(c[0]*911+c[1]*517))*3)];for(let i=0;i<pet;i++){const t=i/pet*2*PI,d=add(mul(a,cos(t)),mul(b,sin(t))),e=cross(n,d);k(surf(hero?4:2,hero?4:2,(u,v)=>{const w=(u-.5)*r*1.15*sin(min(1,v*1.15+.12)*PI*.85);return add(c,add(mul(d,r*v),add(mul(e,w),mul(n,r*(.35*v*v+.12*sin(u*PI*4+i)*v+.06)))))}),lerpC(yl,[190,70,0],0))}k(ball(add(c,mul(n,r*.12)),r*.17,6,5),hex('#c4540a'))};
  const both=(m,c)=>{pushH('petal',m,c)},bothB=(m,c)=>{tag='torso';mk=0;push('petal',m,c)};
  if(o.flowers&&L){const n=hero?26:10,cc=g==='bun'?[0,1.722,-.075]:g==='highbun'?[0,1.765,-.034]:[.085,1.66,-.035];for(let i=0;i<n;i++){const t=i*2.4,y=1-2*(i+.5)/n;let d;if(g==='tail'||g==='long')d=nor([.8+.5*sin(t),y*.9+.1,cos(t)*.9]);else{const q=i/n*2*PI;d=nor([sin(q),.25*sin(t),cos(q)*.95])}const R=g==='bun'?.062:g==='highbun'?.062:.03+.018*abs(sin(t));flower(both,add(cc,mul(d,R)),d,hero?.0175:.026)}}
  else if(o.flowers)for(let i=0;i<5;i++)pushH('petal',ball([g==='bun'?sin(i*1.25)*.055:.09+.02*sin(i),g==='bun'?1.735:1.655+.02*cos(i*2),g==='bun'?-.07+cos(i*1.25)*.05:-.03+.02*sin(i*3)],.02,6,4),hex(i%2?'#ffc400':'#ffdb3a'));
  if(o.cap){const k=hex(o.cap);const q=new F();q.add((x,y,z)=>{const e=ell([0,1.655,-.012],[.124,.108,.136])(x,y,z);return max(abs(e)-.008,1.665-y)},.01).add(rbox([0,1.668,.145],[.075,.006,.055],.006),.012);pushH('cloth',mesh(q.fn,[[-.16,1.62,-.18],[.16,1.80,.23]],H*1.1),k)}
  if(o.wrapHead){const q=new F(),k=hex(o.wrapHead);q.add((x,y,z)=>{const e=ell([0,1.655,-.018],[.119,.094,.13])(x,y,z);return max(abs(e)-.009,1.648-y+z*-.22)},.01).add(cone([.10,1.70,-.03],[.155,1.775,-.06],.026,.008),.02).add(cone([.10,1.69,-.03],[.17,1.70,-.05],.024,.009),.02);q.disp=(x,y,z,d)=>d<.02?.0032*sin(y*170+x*40+sin(x*30)*2):0;pushH('cloth',mesh(q.fn,[[-.16,1.56,-.18],[.2,1.8,.14]],H*1.1),(x,y,z)=>lerpC(k,mul(k,.55),.5+.5*sin(y*170+x*40+sin(x*30)*2)))}
  if(o.ear&&L)for(const s of[-1,1])pushH('metal',ball([s*.112,1.541,.004],.0062,10,8),hex('#ffcf5a'));
  // body meshes
  tag='arm';mk=hero||lit?0:3;push('skin',mesh(skf,[[-.56,.66,-.2],[.56,1.62,.24]],hero?.0062:B*(far?.6:.82)),(p)=>{let c=skinC;if(o.tha&&p[1]<1.4)c=lerpC(c,THA,.0);return c},ao([...body,hf]));
  tag='shirt';mk=hero||lit?0:1;const ns=[hero?.0094:B];const sm=mesh(shf,[[-.64,.82,-.24],[.64,1.80,.40]],ns[0]);
  const s1=hero||lit?hex(o.shirt):[255,0,0],s2=hero||lit?hex(o.shirt2||o.shirt):[0,255,0];push(hero?'shirt':'cloth',sm,(p)=>{if(hero)return[255,255,255];if(o.band&&abs(p[1]-1.2)<.035)return s2;return s1},ao(body),p=>[p[0]*1.55+.5,(p[1]-.86)*1.55]);
  tag='torso';if(L&&o.collar!=='none'){const n=hero?48:20;push('cloth',tube(Array.from({length:n+1},(_,i)=>{const a=i/n*2*PI;const r=fem?.0635:.068;let q=[sin(a)*r,1.372-.017*cos(a),.004+cos(a)*(r+.001)];return q}),hero?.0062:.007,8),s2,null)}
  mk=0;if(o.jacket){for(let i=0;i<5;i++){const y=1.30-i*.075;let z=.3;for(let k=0;k<90&&shf(0,y,z)>.001;k++)z-=max(.001,shf(0,y,z)*.7);push('cloth',ball([.0,y,z+.004],.009,12,9),s2);for(const s of[-1,1])push('cloth',tube(ptsCurve([[0,y,z+.004],[s*.02,y+.007,z+.004],[s*.036,y,z+.0],[s*.02,y-.007,z+.004],[0,y,z+.004]],14),.003,6),s2)}}
  if(o.buttons&&hero)for(let i=0;i<5;i++){const x=.05-.012*i,y=1.325-i*.07;let z=.3;for(let k=0;k<90&&shf(x,y,z)>.001;k++)z-=max(.001,shf(x,y,z)*.7);push('metal',ball([x,y,z+.003],.0075,12,8),hex('#ffd56a'))}
  tag='longyi';mk=hero||lit?0:2;push(hero?'longyi':'cloth',lm,hero?(p,n)=>[255,255,255]:patt,(p,n)=>{const y=p[1];return .55+.45*ss(1.0,.86,y)*ss(-.05,.25,y)},(p,uv)=>[uv[0],1-uv[1]]);
  tag='hips';if(L)push('cloth',surf(hero?64:24,3,(u,v)=>{const q=lon(u,.004);return[q[0]*(1.035-.03*abs(v-.5)),1.012-.05*v,q[2]*(1.035-.03*abs(v-.5))]}),hero||lit?lc[0].map(v=>v*.55+20):[150,0,0]);
  tag='foot';mk=hero||lit?0:3;push('skin',mesh(ft.fn,[[-.2+sway,0,-.16],[.2+sway,.21,.26]],hero?.0058:B*.8),skinC,ao([ft.fn]));
  mk=0;for(const s of[-1,1]){const x=s*.079+sway,z0=s*0*.6;push('cloth',surf(hero?30:12,4,(u,v)=>{const a=u*2*PI,r=v===0?0:v===1?0:1,y=v<.5?.004:.022,t=cos(a);return[x+s*.006+sin(a)*(.043+.007*t)*r,y,z0+.036+t*.13*r]}),hex('#5c1220'));if(L)for(const q of[-1,1])push('cloth',tube(ptsCurve([[x+s*.002,.03,z0+.118],[x+q*.028,.062,z0+.075],[x+q*.042,.028,z0+.02]],8),hero?.0062:.008,7),hex(fem?'#c01746':'#7a1524'))}
  // props
  if(o.garland&&L){const n=hero?30:12;for(let i=0;i<n;i++){const a=(i/n)*2*PI,x=sin(a)*.088,y=1.31-.075*cos(a)-(cos(a)>0?.03*cos(a):0);let z=cos(a)>0?.35:-.35,s=cos(a)>0?1:-1;for(let k=0;k<120&&min(shf(x,y,z),skf(x,y,z))>.006;k++)z-=s*max(.0015,min(shf(x,y,z),skf(x,y,z))*.6);flower(bothB,[x,y,z],[x*3,.25,s],hero?.021:.032)}}
  tag='torso';mk=0;if(o.shawl){for(const s of[-1,1]){const pth=ptsCurve([[s*.03,1.40,-.095],[s*.12,1.405,-.03],[s*.115,1.33,.10],[s*.105,1.12,.128],[s*.12,.86,.165],[s*.125,.66,.185]],hero?60:14);const k=hex(o.shawl);push('cloth',surf(hero?14:4,pth.length-1,(u,v)=>{const p=pth[round(v*(pth.length-1))],w=.062;const x=(u-.5)*w*(1+.25*v);return[p[0]+x*(v<.25?.2:1),p[1]+(v<.25?(u-.5)*-.06:0),p[2]+.006*sin(u*14+v*7)*min(1,v*3)+.008]},s<0),(p,n,uv)=>uv[1]>.93?hex('#ffd35a'):(uv[1]*22%1<.12?lerpC(k,[255,230,150],.7):k))}}
  return parts}
// ---------- cast
const HERO={
 padauk:{fem:1,lon:['#4c1268','#ffc02e','#ffffff'],skin:'#e2ad80',tha:'leaf',hair:'long',flowers:1,ear:1,pose:'throw',shirt:'#e0196b',shirt2:'#ffd257',buttons:1,sleeve:.8,garland:0,grin:.034,open:.017,lp:'acheik',sway:.02,step:.03},
 phothar:{lon:['#1b2f78','#0c1a4a','#ffcf4a'],skin:'#c98d5e',tha:'pat',hair:'short',pose:'gun',shirt:'#0b8f8a',shirt2:'#ffc400',shades:'up',sleeve:.6,grin:.036,open:.021,happy:1,browUp:.004,lp:'check',step:-.04},
 shweyoe:{lon:['#8a1226','#4f0616','#ffd257'],skin:'#ad7146',old:1,hair:'short',stache:1,wrapHead:'#ff4f8b',pose:'umbrella',shirt:'#f5b70a',shirt2:'#8a1322',jacket:1,sleeve:1.7,hem:.86,grin:.035,open:.015,happy:1,browUp:.008,belly:.03,stout:1.07,lp:'check',sway:-.03,step:.06,tha:'pat'},
 dawmoe:{lon:['#b3123f','#ffc941','#ffffff'],fem:1,skin:'#dba578',tha:'swirl',hair:'highbun',flowers:1,ear:1,pose:'shy',shirt:'#fff3dc',shirt2:'#e8b33a',buttons:1,sleeve:1.75,shawl:'#0f9d74',grin:.031,open:.012,happy:1,browUp:.005,lp:'acheik',sway:.035,step:-.03},
 pholone:{lon:['#176b3a','#0b3f22','#ffd257'],kid:1,skin:'#d49c6c',tha:'pat',hair:'short',pose:'hose',shirt:'#ff7a00',shirt2:'#ffffff',sleeve:.45,sw:.135,hs:1.42,scale:.72,grin:.036,open:.024,stout:.96,lp:'check',browUp:.006,garland:1}};

const F1={fem:1,tha:'pat',ear:1},M1={tha:'pat'};
const CROWD={
 f_tail:{...F1,hair:'tail',flowers:1,lp:'acheik',sleeve:.55},f_bun:{...F1,tha:'swirl',hair:'bun',flowers:1,lp:'acheik',sleeve:.9,garland:1},f_long:{...F1,tha:'leaf',hair:'long',flowers:1,lp:'plain',sleeve:.5},f_dance:{...F1,hair:'highbun',flowers:1,lp:'acheik',sleeve:1.7,garland:1,shawl:'#ffd257'},f_shade:{...F1,hair:'tail',shades:'on',lp:'check',sleeve:.5},
 m_a:{...M1,hair:'short',lp:'check',sleeve:.55,band:1},m_b:{...M1,tha:'swirl',hair:'short',shades:'on',lens:'#0a2a3a',lp:'check',sleeve:.5},m_c:{...M1,hair:'short',wrapHead:'#e0a91a',lp:'check',sleeve:.6,garland:1},m_vest:{...M1,hair:'short',lp:'check',sleeve:.05},
 k_boy:{...M1,kid:1,hs:1.42,stout:.96,hair:'short',lp:'check',sleeve:.45,band:1},k_girl:{...F1,kid:1,hs:1.42,stout:.94,hair:'bun',flowers:1,lp:'acheik',sleeve:.5},
 e_f:{fem:1,old:1,hair:'bun',hairC:'#b9b4ae',lp:'plain',sleeve:1.75,shawl:'#8a5a34',tha:'pat',open:.010,stout:1.05},e_m:{old:1,hair:'short',hairC:'#a9a59f',lp:'check',sleeve:1.7,open:.010,belly:.03,stout:1.05,tha:'none'},
 monk:{hair:'bald',lp:'plain',sleeve:1.1,shawl:'#7a1f12',open:.004,grin:.028,tha:'none',collar:'none'},
 guard:{hair:'short',lp:'plain',sleeve:.6,cap:'#12306b',band:1,tha:'none',open:.010},cook:{...F1,hair:'bun',wrapHead:'#d8354a',lp:'acheik',sleeve:.6,stout:1.08}};
for(const k in CROWD){const c=CROWD[k];c.skin='#d3a070';c.shirt=c.shirt2='#ffffff';c.happy=c.old?1:0;c.grin??=.033;c.open??=.018}
const only=process.argv[3],jobs=[];for(const k in HERO)jobs.push(['h_'+k,HERO[k],2],['h_'+k+'|1',{...HERO[k],noTex:1},1]);for(const k in CROWD)jobs.push([k+'|1',CROWD[k],1],[k+'|0',CROWD[k],0],[k+'|2',CROWD[k],-1]);
const sel=jobs.filter((_,i)=>!only||i%+only.split('/')[1]===+only.split('/')[0]);
const head=[],buf=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;buf.push(b,Buffer.alloc(pad));const o=off;off+=b.length+pad;return o};
for(const[name,o,L]of sel){const P=build(o,L),e={name,g:{}};for(const k in P){const p=P[k],n=p.V.length,s=12000,pos=new Int16Array(n*4),nn=new Int8Array(n*4),c=new Uint8Array(n*4),si=new Uint8Array(n*4),sw=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let a=0;a<3;a++){pos[i*4+a]=round(p.V[i][a]*s);nn[i*4+a]=round(p.N[i][a]*127)||0;c[i*4+a]=min(255,max(0,round(p.C[i][a])))}c[i*4+3]=p.M[i];let t=255;for(let a=3;a>=0;a--){si[i*4+a]=p.S[i][a][0];const w=a?round(p.S[i][a][1]*255):t;sw[i*4+a]=w;t-=w}}
    const d={n,i:p.I.length,p:put(pos),q:put(nn),c:put(c),s:put(si),w:put(sw),x:put(n>65535?new Uint32Array(p.I):new Uint16Array(p.I))};if(['shirt','longyi','umb'].includes(k))d.u=put(new Float32Array(p.U.flat()));e.g[k]=d}head.push(e)}
const js=Buffer.from(JSON.stringify(head));const pad=Buffer.alloc((4-js.length%4)%4,32);const hd=Buffer.alloc(4);hd.writeUInt32LE(js.length+pad.length);const all=zlib.gzipSync(Buffer.concat([hd,js,pad,...buf]),{level:9});fs.writeFileSync(process.argv[2],all);
console.log(process.argv[2],(all.length/1e6).toFixed(2)+'MB',head.map(h=>h.name+':'+Object.values(h.g).reduce((a,b)=>a+b.i/3,0)).join(' '));
