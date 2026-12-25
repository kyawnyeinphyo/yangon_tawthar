// Procedural clips baked to a bone-matrix texture. 16 bones x 3 texels per row.
import * as THREE from 'three';
const {sin,cos,abs,PI,max,min}=Math,TAU=PI*2;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const S=V(.155,1.352,-.01),E=V(.2875,1.1241,-.01),W=V(.3862,.9126,.0182),UL=S.distanceTo(E),FL=E.distanceTo(W);
const mir=v=>V(-v.x,v.y,v.z);
export const BAR=W.clone().sub(E).normalize();
const RIG=[-1,1].map(s=>{const f=s<0?mir:v=>v.clone();const o={s:f(S),e:f(E),w:f(W)};o.ub=basis(o.e.clone().sub(o.s),V(0,-.2,-1));o.fb=basis(o.w.clone().sub(o.e),V(0,-.2,-1));return o});
function basis(d,pole){const y=d.clone().normalize(),x=new THREE.Vector3().crossVectors(y,pole).normalize(),z=new THREE.Vector3().crossVectors(x,y);return new THREE.Matrix4().makeBasis(x,y,z)}
const M=()=>new THREE.Matrix4(),eu=new THREE.Euler(),t1=M(),t2=M(),t3=M();
const rotAt=(p,r,out)=>{eu.set(r[0]||0,r[1]||0,r[2]||0,'YXZ');return out.makeTranslation(p.x,p.y,p.z).multiply(t1.makeRotationFromEuler(eu)).multiply(t2.makeTranslation(-p.x,-p.y,-p.z))};
const Z=[0,0,0],B=Array.from({length:16},M),HP=V(0,.95,0),SP=V(0,1.02,0),CH=V(0,1.2,0),HD=V(0,1.46,0);
const hip=s=>V(s*.079,.9,0),kn=s=>V(s*.079,.66,.005),an=s=>V(s*.079,.44,-.01);
const L=[-1,1].map(s=>[hip(s),kn(s),an(s)]);
const Q=V(0,0,0),D=V(0,0,0),P=V(0,0,0),EL=V(0,0,0);
// pose -> bones. hands are targets in the chest's rest space
export function solve(p,out=B){
  const h=p.h||Z;eu.set(h[0],h[1],h[2],'YXZ');out[0].makeTranslation(p.x||0,.95+(p.y||0),p.z||0).multiply(t1.makeRotationFromEuler(eu)).multiply(t2.makeTranslation(0,-.95,0));
  out[1].multiplyMatrices(out[0],rotAt(SP,p.sp||Z,t3));out[2].multiplyMatrices(out[1],rotAt(CH,p.ch||Z,t3));out[3].multiplyMatrices(out[2],rotAt(HD,p.hd||Z,t3));
  for(let i=0;i<2;i++){const s=i?1:-1,R=RIG[i],b=4+i*3,T=(i?p.rh:p.lh)||[s*.24,.88,.06],pl=(i?p.rp:p.lp)||[s*.35,-.5,-.8],hr=(i?p.rr:p.lr)||Z;
    D.set(T[0],T[1],T[2]).sub(R.s);let d=D.length();const mx=UL+FL-.004;if(d>mx){D.multiplyScalar(mx/d);d=mx}if(d<.12){D.multiplyScalar(.12/d);d=.12}
    const a=(UL*UL-FL*FL+d*d)/(2*d),hh=Math.sqrt(max(0,UL*UL-a*a)),n=D.clone().normalize();P.set(...pl);P.addScaledVector(n,-P.dot(n)).normalize();
    EL.copy(R.s).addScaledVector(n,a).addScaledVector(P,hh);const w=R.s.clone().add(D),pole=P.clone();
    const up=basis(EL.clone().sub(R.s),pole).multiply(R.ub.clone().invert()),fo=basis(w.clone().sub(EL),pole).multiply(R.fb.clone().invert());
    out[b].makeTranslation(R.s.x,R.s.y,R.s.z).multiply(up).multiply(t2.makeTranslation(-R.s.x,-R.s.y,-R.s.z)).premultiply(out[2]);
    out[b+1].makeTranslation(EL.x,EL.y,EL.z).multiply(fo).multiply(t2.makeTranslation(-R.e.x,-R.e.y,-R.e.z)).premultiply(out[2]);
    if(i&&p.aim){const q=new THREE.Quaternion();if(p.aim!=='up')q.setFromUnitVectors(BAR,V(...p.aim).normalize());out[b+2].makeTranslation(w.x,w.y,w.z).multiply(t1.makeRotationFromQuaternion(q)).multiply(t2.makeTranslation(-R.w.x,-R.w.y,-R.w.z)).premultiply(out[2])}else{eu.set(hr[0],hr[1],hr[2],'YXZ');out[b+2].makeTranslation(w.x,w.y,w.z).multiply(fo).multiply(t1.makeRotationFromEuler(eu)).multiply(t2.makeTranslation(-R.w.x,-R.w.y,-R.w.z)).premultiply(out[2])}
    const l=(i?p.rl:p.ll)||Z,lb=10+i*3;out[lb].multiplyMatrices(out[0],rotAt(L[i][0],[l[0],0,l[3]||0],t3));out[lb+1].multiplyMatrices(out[lb],rotAt(L[i][1],[l[1],0,0],t3));out[lb+2].multiplyMatrices(out[lb+1],rotAt(L[i][2],[l[2]||0,0,0],t3));}
  return out}
export function write(bones,arr,o){for(let i=0;i<16;i++){const e=bones[i].elements;for(let r=0;r<3;r++){const k=o+(i*3+r)*4;arr[k]=e[r];arr[k+1]=e[4+r];arr[k+2]=e[8+r];arr[k+3]=e[12+r]}}}
const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const key=(u,ks)=>{for(let i=0;i<ks.length-1;i++)if(u<=ks[i+1][0])return lp(ks[i][1],ks[i+1][1],ss(ks[i][0],ks[i+1][0],u));return ks[ks.length-1][1]};
// knees stay soft on every landing: hop height -> leg fold
const hop=(y,k=1)=>({y:y>0?y:y*.6,ll:[-abs(min(0,y))*3*k-(y>0?y*.9:0),abs(min(0,y))*6*k+(y>0?y*1.9:0),y>0?y*1.5:abs(min(0,y))*-3],rl:[-abs(min(0,y))*3*k-(y>0?y*.5:0),abs(min(0,y))*6*k+(y>0?y*1.4:0),y>0?y*1.5:abs(min(0,y))*-3]});
export const legs=(u,amp,run)=>{const f=q=>{const s=sin(q*TAU),c=cos(q*TAU);const th=-s*amp,kn=max(0,c)*amp*(run?2.1:1.35)+(run?.18:.06);return[th,kn,-th*.35-kn*.25]};return{ll:f(u),rl:f(u+.5),y:(run?.05:.02)*cos(u*2*TAU)-(run?.05:.02)}};
const walkP=(u,a,run)=>{const s=sin(u*TAU),w=run?1:.62;return{...legs(u,a,run),h:[run?.10:.02,-s*.10,0],ch:[run?.05:0,s*.2,0],hd:[run?-.1:0,-s*.08,0],lh:[-.25,run?1.08+.05*s:.92,.10+s*.24*w],rh:[.25,run?1.08-.05*s:.92,.10-s*.24*w]}};
export const hold={aim:[0,.04,1],rh:[.12,1.22,.38],lh:[-.03,1.17,.40],rp:[.7,-.7,-.3],lp:[-.7,-.7,-.1]};
export const CLIPS={
 idle:[2.8,u=>{const s=sin(u*TAU);return{y:-.004+s*.004,x:s*.006,h:[0,0,s*.008],ch:[s*.02,s*.03,0],hd:[-s*.02,s*.12,0],lh:[-.25,.885+s*.006,.07],rh:[.25,.885+s*.006,.07]}}],
 talk:[3.2,u=>{const s=sin(u*TAU),c=sin(u*TAU*2);return{h:[0,s*.05,0],ch:[.02,s*.08,0],hd:[c*.07,s*.1,c*.04],lh:[-.22,1.05+.08*s,.22+.05*c],rh:[.22,1.16+.10*c,.30+.05*s],rr:[0,0,c*.3]}}],
 walk:[1.05,u=>walkP(u,.42,0)],run:[.66,u=>walkP(u,.78,1)],
 cheer:[.86,u=>{const y=sin(u*TAU);return{...hop(y*.11),ch:[-.10,0,sin(u*TAU)*.05],hd:[-.14,0,.05*y],lh:[-.27,1.78+.05*y,.08],rh:[.27,1.76-.05*y,.10],lp:[-1,-.1,.1],rp:[1,-.1,.1]}}],
 cheer2:[1.1,u=>{const s=sin(u*TAU),y=sin(u*TAU*2);return{...hop(y*.06),h:[0,s*.18,s*.05],ch:[-.04,s*.12,-s*.08],hd:[-.08,0,s*.1],lh:[-.25-.1*s,1.72,.10],rh:[.18,1.25+.06*y,.28],lp:[-1,-.2,.1]}}],
 clap:[.62,u=>{const o=.03+.13*max(0,sin(u*TAU)),y=cos(u*TAU)*.03;return{...hop(y),h:[0,0,sin(u*TAU)*.03],hd:[-.05,0,.06*sin(u*TAU)],lh:[-o,1.30,.33],rh:[o,1.30,.33],lp:[-1,-.4,0],rp:[1,-.4,0]}}],
 throw:[1.7,u=>{const r=key(u,[[0,[.26,1.0,.12]],[.34,[.34,1.02,-.14]],[.46,[.20,1.42,.42]],[.58,[-.02,1.52,.38]],[1,[.26,1.0,.12]]]),tw=key(u,[[0,[0]],[.34,[-.55]],[.46,[.25]],[.6,[.38]],[1,[0]]])[0],q=key(u,[[0,[.3]],[.34,[.5]],[.46,[-.9]],[.6,[-1.2]],[1,[.3]]])[0];return{y:-.02-.03*ss(.1,.34,u)*(1-ss(.36,.5,u)),h:[0,tw*.4,0],ch:[tw*.25,tw*.6,0],hd:[0,-tw*.7,0],rh:r,rr:[q,0,0],rp:[.8,-.4,-.5],lh:[-.30,1.05,.16-tw*.25],ll:[-.18-tw*.2,.12,0],rl:[.14+tw*.2,.12,0]}}],
 gun:[1.2,u=>{const s=sin(u*TAU),r=sin(u*TAU*3)*.006;return{y:-.03+.012*s,h:[0,-.25,0],ch:[.04,.22+s*.12,0],hd:[.02,.02-s*.1,0],...hold,rh:[.10,1.24+r,.37+r],lh:[-.06,1.19+r,.42+r],ll:[-.2,.16,0],rl:[.16,.16,0]}}],
 hose:[1.6,u=>{const s=sin(u*TAU);return{y:-.04,h:[-.02,s*.18,0],ch:[-.06,s*.14,0],hd:[.05,-s*.1,0],aim:[0,.35,1],rh:[.14,1.06,.36],lh:[-.10,1.02,.40],ll:[-.24,.2,0],rl:[.18,.2,0]}}],
 pour:[2.4,u=>{const t=.5-.5*cos(u*TAU);return{h:[.08,0,0],sp:[.08,0,0],ch:[.14,0,0],hd:[.18,0,0],rh:[.10,1.22+.03*t,.40],lh:[-.06,1.20+.03*t,.40],rr:[-.35-.55*t,0,0]}}],
 wai:[2.6,u=>{const t=ss(0,.25,u)*(1-ss(.75,1,u));return{h:[.10*t,0,0],sp:[.14*t,0,0],ch:[.10,0,0],hd:[.12+.2*t,0,0],lh:[-.022,1.32,.27],rh:[.022,1.32,.27],lp:[-1,-.5,0],rp:[1,-.5,0],lr:[-.9,0,0],rr:[-.9,0,0]}}],
 wave:[1.0,u=>{const s=sin(u*TAU);return{h:[0,0,.02*s],hd:[-.04,0,.1*s],rh:[.32+.08*s,1.68,.12],rp:[1,-.4,.1],rr:[0,0,s*.3]}}],
 dance1:[2.2,u=>{const s=sin(u*TAU),c=cos(u*TAU),y=sin(u*TAU*2);return{...hop(y*.035,1.4),x:s*.06,h:[0,s*.22,-s*.10],ch:[0,-s*.12,s*.14],hd:[0,s*.15,-s*.14],lh:[-.30-.06*s,1.45+.22*s,.16],rh:[.30-.06*s,1.45-.22*s,.16],lr:[-1.1,0,.5*c],rr:[-1.1,0,.5*c],lp:[-1,-.5,-.2],rp:[1,-.5,-.2]}}],
 dance2:[2.2,u=>{const s=sin(u*TAU),y=sin(u*TAU*2);return{...hop(y*.03,1.6),x:-s*.05,h:[0,-s*.25,s*.09],ch:[.02,s*.2,-s*.1],hd:[.02,-s*.2,s*.12],lh:[-.10+.12*s,1.34,.32],rh:[.42,1.25+.2*y,.05],lr:[-1,0,s*.5],rr:[-1.2,0,-s*.5],rp:[1,-.7,-.2]}}],
 dance3:[1.1,u=>{const s=sin(u*TAU),y=sin(u*TAU*2);return{...hop(y*.07),h:[0,s*.3,s*.06],ch:[.06,-s*.25,0],hd:[.1*y,0,0],lh:[-.26,1.2+.25*max(0,s),.24+.1*s],rh:[.26,1.2+.25*max(0,-s),.24-.1*s]}}],
 sit:[3,u=>{const s=sin(u*TAU);return{y:-.43,h:[-.05,0,0],ch:[.05,s*.05,0],hd:[0,s*.2,0],ll:[-1.5,1.42,0],rl:[-1.5,1.42,0],lh:[-.17,1.16,.42],rh:[.17,1.16,.42]}}],
 ride:[1.2,u=>{const s=sin(u*TAU);return{y:-.02+.015*s,h:[0,0,.03*s],ch:[-.05,s*.2,0],hd:[-.05,-s*.1,0],lh:[-.30,1.55+.12*s,.10],aim:[0,.1,1],rh:[.12,1.24,.36],ll:[-.12,.12,0],rl:[.1,.12,0],lp:[-1,-.4,0]}}],
 hit:[.8,u=>{const t=ss(0,.12,u)*(1-ss(.45,1,u)),s=sin(u*TAU*4)*t;return{y:-.07*t,h:[-.10*t,s*.2,0],ch:[.15*t,s*.25,0],hd:[.25*t,s*.5,0],lh:[-.25+.17*t,.9+.62*t,.07+.22*t],rh:[.25-.17*t,.9+.62*t,.07+.22*t],lp:[-1,-.6,.2],rp:[1,-.6,.2],ll:[-.25*t,.4*t,0],rl:[-.1*t,.35*t,0]}}],
 laugh:[1.0,u=>{const s=sin(u*TAU*3);return{y:-.02,h:[-.03,0,0],ch:[.10+.03*s,0,.02*s],hd:[-.22+.05*s,0,.05*s],lh:[-.10,1.10,.20],rh:[.10,1.08,.21],lp:[-1,-.2,0],rp:[1,-.2,0]}}],
 carry:[1.05,u=>{const s=sin(u*TAU);return{...legs(u,.30,0),lh:[-.10,1.06,.31],rh:[.10,1.06,.31],lp:[-1,-.5,-.2],rp:[1,-.5,-.2],hd:[.06,0,0],h:[0,-s*.05,0]}}],
 film:[2.4,u=>{const s=sin(u*TAU);return{h:[0,s*.1,0],ch:[-.02,s*.1,0],hd:[.02,0,.05],rh:[.10,1.52+.01*s,.36],lh:[-.14,1.30,.20],rp:[1,-.7,0],rr:[-.8,0,0]}}],
 drum:[.52,u=>{const s=sin(u*TAU);return{y:-.03+.01*s,h:[.04,s*.06,0],ch:[.08,s*.10,0],hd:[.1+.05*s,0,0],lh:[-.17,1.06+.10*max(0,s),.36],rh:[.17,1.06+.10*max(0,-s),.36],ll:[-.15,.15,0],rl:[.1,.15,0]}}],
 squat:[3,u=>{const s=sin(u*TAU);return{y:-.43,z:-.10,h:[.18,0,0],sp:[.1,0,0],ch:[.12,s*.05,0],hd:[-.05,s*.12,0],ll:[-1.65,2.05,-.42],rl:[-1.65,2.05,-.42],lh:[-.12,.96,.36+.04*s],rh:[.12,.96,.36-.04*s]}}],
 jump:[1,u=>({y:.02,h:[.06,0,0],ll:[-.55,.9,.4],rl:[.15,.7,.4],lh:[-.36,1.42,.10],rh:[.36,1.42,.10]})],
 drink:[2.4,u=>{const t=ss(.15,.35,u)*(1-ss(.7,.9,u));return{ch:[-.05*t,0,0],hd:[-.2*t,0,0],rh:[.18-.14*t,1.1+.38*t,.24],rp:[1,-.5,0],lh:[-.25,.89,.07]}}],
 toss:[1.9,u=>{const r=key(u,[[0,[.25,1.02,.24]],[.28,[.36,1.14,.12]],[.44,[.43,1.60,-.04]],[.60,[.40,1.30,-.24]],[1,[.25,1.02,.24]]]);const t=ss(.2,.44,u)*(1-ss(.62,.95,u));return{y:-.015,h:[0,.12-.2*t,.03],ch:[-.05*t,-.28*t,-.04],hd:[-.12,.34*t,.10],rh:r,rp:[1,-.3,-.3],lh:[-.13,1.20,.32],lp:[-1,-.5,0],lr:[-.5,0,0],ll:[-.10,.06,0],rl:[.12,.10,0]}}],
 spit:[2.6,u=>{const t=ss(.22,.42,u)*(1-ss(.62,.86,u)),b=ss(.05,.2,u)*(1-ss(.24,.34,u));return{y:-.02,h:[.05*t,0,.03],sp:[.12*t-.05*b,0,0],ch:[.22*t-.10*b,.05,0],hd:[.10*t-.16*b,0,0],lh:[-.27,.99,.02],lp:[-1,0,-.5],rh:[.17,1.12,.27],rp:[1,-.5,0],ll:[-.16,.10,0],rl:[.12,.10,0]}}],
 boom:[.92,u=>{const s=sin(u*TAU),y=sin(u*TAU*2);return{...hop(y*.045,1.3),h:[0,s*.16,s*.07],ch:[-.06,-s*.14,-s*.08],hd:[-.10+.12*y,0,s*.10],rh:[.44,1.66+.05*y,.10],rp:[1,-.1,.1],lh:[-.36,1.06,.12],lp:[-1,-.3,-.3]}}],
 ears:[1.3,u=>{const s=sin(u*TAU*2);return{y:-.05+.01*s,h:[.06,.05*s,0],ch:[.16,0,.03*s],hd:[.14,.10*s,.04*s],lh:[-.335,1.665,.05],rh:[.335,1.665,.05],lp:[-1,-.1,.25],rp:[1,-.1,.25],ll:[-.18,.28,0],rl:[-.02,.22,0]}}],
 trapped:[.9,u=>{const s=sin(u*TAU),c=cos(u*TAU*2);return{y:-.05+.015*c,h:[0,s*.14,s*.05],ch:[.05,s*.18,-s*.06],hd:[-.12,s*.22,.05*c],lh:[-.21,1.27+.06*s,.27],rh:[.21,1.27-.06*s,.27],lp:[-1,-.7,0],rp:[1,-.7,0],lr:[-1,0,0],rr:[-1,0,0],ll:[-.2,.3,0],rl:[.04,.22,0]}}],
};
export const FR=24;export const START={};
export function bakeClips(){const ks=Object.keys(CLIPS),H=ks.length*FR,a=new Float32Array(48*H*4);let r=0;for(const k of ks){START[k]=r;for(let i=0;i<FR;i++)write(solve(CLIPS[k][1](i/FR)),a,(r++)*48*4)}
  const t=new THREE.DataTexture(a,48,H,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t}
export const clipPose=(k,u)=>CLIPS[k][1](((u%1)+1)%1);
const PK=['h','sp','ch','hd','lh','rh','lr','rr','lp','rp','ll','rl'],DEF={h:Z,sp:Z,ch:Z,hd:Z,lh:[-.24,.88,.06],rh:[.24,.88,.06],lr:Z,rr:Z,lp:[-.35,-.5,-.8],rp:[.35,-.5,-.8],ll:Z,rl:Z};
export function mixPose(a,b,t){const o={x:(a.x||0)*(1-t)+(b.x||0)*t,y:(a.y||0)*(1-t)+(b.y||0)*t,z:(a.z||0)*(1-t)+(b.z||0)*t};for(const k of PK){const p=a[k]||DEF[k],q=b[k]||DEF[k];o[k]=[0,1,2].map(i=>(p[i]||0)*(1-t)+(q[i]||0)*t)}if(b.aim&&t>.4)o.aim=b.aim;else if(a.aim&&t<.6)o.aim=a.aim;return o}
