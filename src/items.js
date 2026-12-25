import * as THREE from 'three';
import {V,Batch,canvasTex,FONT} from './kit.js';
import {HAND} from './chars.js';
import {BAR} from './anim.js';
export const GUNS=[
 {id:'pistol',n:'ပစ္စတိုလေး',p:0,d:'ပေါ့ပါးပြီး သုံးရလွယ်',v:12.5,use:9,tank:100,pow:1,w:.42,c:['#ff7a00','#1c62e0']},
 {id:'pump',n:'ပန့်သေနတ်',p:150,d:'ပိုဝေးဝေး ပန်းနိုင်',v:15,use:11,tank:140,pow:1.25,w:.55,c:['#12b58a','#ffd23c']},
 {id:'fish',n:'ငါးရွှေဝါ',p:260,d:'ငါးပုံစံ ရေသေနတ်',v:14,use:9,tank:150,pow:1.3,w:.5,c:['#ffb400','#ff5a2a']},
 {id:'twin',n:'နှစ်ပြောင်းထိုး',p:420,d:'ပြောင်းနှစ်လုံး အားနှစ်ဆ',v:14.5,use:17,tank:180,pow:2,w:.8,c:['#e0196b','#4a1f8a']},
 {id:'pack',n:'ကျောပိုးရေတိုင်ကီ',p:650,d:'ရေအများကြီး သယ်နိုင်',v:16,use:12,tank:380,pow:1.6,w:.62,c:['#2467d6','#ffffff'],back:1},
 {id:'cannon',n:'ရေအမြောက်',p:950,d:'တစ်ချက်ဆို တစ်ပိုင်းလုံးစို',v:15.5,use:26,tank:260,pow:3,w:1.25,c:['#d3202f','#2a2c34']},
 {id:'naga',n:'ရွှေနဂါး',p:1600,d:'သင်္ကြန်ဘုရင်တို့၏ လက်နက်',v:19,use:15,tank:420,pow:3.2,w:.95,c:['#ffc020','#0f9d74']}];
export const BOWL={id:'bowl',n:'ငွေဖလား',v:7.5,use:14,tank:0,pow:1.4};
export const SHIRTS=[
 {id:'own',n:'မူရင်းဝတ်စုံ',p:0},{id:'tee',n:'သင်္ကြန်တီရှပ်',p:60,c:['#0b8f8a','#ffc21a']},{id:'flower',n:'ပန်းပွင့်ရှပ်',p:90,c:['#e0196b','#ffe07a','#ffffff']},{id:'padauk',n:'ပိတောက်ရောင်',p:120,c:['#ffc400','#ffffff','#e07800']},{id:'wave',n:'ရေလှိုင်းရှပ်',p:140,c:['#1c62e0','#7fe3ff','#ffffff']},{id:'stripe',n:'စင်းကျားရှပ်',p:80,c:['#ffffff','#d3202f','#12306b']},{id:'night',n:'ညပွဲတောက်ပ',p:260,c:['#2a0f5a','#ff4f93','#38d0ff']},{id:'gold',n:'ရွှေချည်ထိုး',p:480,c:['#a01224','#ffd257','#fff0b8']}];
export const LONGYIS=[
 {id:'own',n:'မူရင်းလုံချည်',p:0},{id:'ach1',n:'အမရပူရ အချိတ်',p:140,k:'acheik',c:['#0e6d74','#ffd257','#ffffff','#ff5a9d']},{id:'ach2',n:'ခရမ်းအချိတ်',p:180,k:'acheik',c:['#5a1a8a','#ffcf4a','#ffffff','#38d0ff']},{id:'kachin',n:'ကချင်ပုဆိုး',p:120,k:'check',c:['#0c1a4a','#0b7d3f','#c2264b','#3f2a8a']},{id:'red',n:'ပုဆိုးနီကွက်',p:90,k:'check',c:['#b01226','#5c0612','#ffffff','#ffcf4a']},{id:'gold',n:'ရွှေအချိတ်',p:420,k:'acheik',c:['#8a5a0a','#ffe07a','#ffffff','#d3202f']}];
export const HATS=[
 {id:'none',n:'မဆောင်းပါ',p:0},{id:'crown',n:'ပိတောက်ပန်းခွေ',p:70},{id:'kha',n:'ခမောက်',p:80},{id:'cap',n:'ဦးထုပ်နီ',p:60},{id:'shade',n:'နေကာမျက်မှန်',p:110},{id:'party',n:'ပွဲတော်သရဖူ',p:240},{id:'fish',n:'ငါးခေါင်းစွပ်',p:300},{id:'gar',n:'ပန်းကုံး',p:50}];
export const CARS=[
 {id:'pickup',n:'ပစ်ကပ်ကား',p:0,d:'သူငယ်ချင်းတွေနဲ့ ရေပက်ဖို့',k:1,seat:[.4,.42,.15],hose:[0,2.75,-.75]},
 {id:'trishaw',n:'ဆိုက်ကား',p:80,d:'နှေးပေမဲ့ ရိုးရာအရသာ',k:.5,seat:[-.3,.12,-.3],hose:[.4,2.1,.2]},
 {id:'taxi',n:'တက္ကစီ',p:220,d:'မြို့ထဲ သွက်သွက်လက်လက်',k:1.08,seat:[.36,.28,.05],hose:[0,2.0,-.2]},
 {id:'jeep',n:'ဂျစ်ကားအိုကြီး',p:450,d:'ခေါင်မိုးဖွင့် ဂျစ်ကား',k:1.14,seat:[.4,.5,-.05],hose:[0,2.1,-.9]},
 {id:'bus',n:'ပွဲတော်ဘတ်စ်ကား',p:700,d:'တစ်မဏ္ဍပ်လုံး တင်သွား',k:.86,seat:[.5,.95,4],hose:[0,3.5,0]},
 {id:'float',n:'ကရဝိက်အလှယာဉ်',p:1400,d:'ရွှေရောင်တောက်တဲ့ အလှပြယာဉ်',k:.95,seat:[.4,.42,1.0],hose:[0,3.3,1.6]}];
export const COLORS=['#ff4d4d','#ffb300','#12b5b0','#ff6fae','#3f7df0','#7cc93f','#ffffff','#7a2fc0','#23252e'];
// ---- models
const rig=(b,bone)=>{const g=b.geo(),n=g.attributes.position.count,I=new Uint8Array(n*4),W=new Uint8Array(n*4);for(let i=0;i<n;i++){I[i*4]=bone;W[i*4]=255}g.setAttribute('sI',new THREE.BufferAttribute(I,4));g.setAttribute('sW',new THREE.BufferAttribute(W,4,true));return g};
export const MUZZLE=HAND.clone().addScaledVector(BAR,.46);
export function gunGeo(id){const G=GUNS.find(g=>g.id===id)||GUNS[0],[c1,c2]=G.c,b=new Batch(),o=new THREE.Object3D();o.position.copy(HAND);o.quaternion.setFromUnitVectors(V(0,0,1),BAR);o.updateMatrix();const cy=(a,c,h,n=14)=>new THREE.CylinderGeometry(a,c,h,n),sp=(r)=>new THREE.SphereGeometry(r,12,9),bx=(...a)=>new THREE.BoxGeometry(...a),H=Math.PI/2;
  const A=(g,x,y,z,c,rx=0,s=1,rz=0)=>{const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),typeof s==='number'?V(s,s,s):V(...s)).premultiply(o.matrix);b.add(g,m,c)};A(bx(.04,.10,.05),0,-.04,-.01,'#2a2c34',.2);
  if(id==='pistol'){A(bx(.055,.075,.34),0,.02,.10,c1);A(cy(.055,.055,.26),0,.085,.03,c2,H);A(sp(.055),0,.085,-.10,c2);A(cy(.018,.026,.16),0,.03,.34,'#ffd23c',H);A(cy(.03,.03,.03),0,.03,.43,'#e01f2f',H)}
  if(id==='pump'){A(bx(.06,.085,.46),0,.02,.08,c1);A(cy(.07,.07,.24),0,.12,.0,c2,H);A(sp(.07),0,.12,-.12,c2);A(sp(.07),0,.12,.12,c2);A(cy(.024,.03,.26),0,.03,.38,'#ffffff',H);A(cy(.045,.045,.15),0,-.045,.28,'#e07800',H);for(let k=0;k<4;k++)A(new THREE.TorusGeometry(.046,.007,5,12),0,-.045,.23+k*.033,'#2a2c34');A(cy(.036,.036,.04),0,.03,.51,'#e01f2f',H)}
  if(id==='fish'){A(sp(.11),0,.05,.10,c1,0,[.75,1,2.1]);A(new THREE.ConeGeometry(.10,.17,4),0,.06,-.20,c2,H,[.35,1,1.2]);A(new THREE.ConeGeometry(.07,.16,4),0,.17,.08,c2,-.3,[.25,1,1]);for(const s of[-1,1]){A(sp(.026),s*.07,.085,.22,'#ffffff');A(sp(.014),s*.09,.088,.232,'#111');A(new THREE.ConeGeometry(.045,.12,4),s*.09,.01,.08,c2,.6,[.3,1,1],s*1.2)}for(let k=0;k<3;k++)A(new THREE.TorusGeometry(.085-.01*k,.007,5,14,3.1),0,.05,.02+k*.055,'#fff0b0');A(cy(.03,.045,.10),0,.04,.36,'#e01f2f',H);A(cy(.018,.018,.10),0,.04,.42,'#fff',H)}
  if(id==='twin'){A(bx(.15,.07,.34),0,.02,.06,c1);for(const s of[-1,1]){A(cy(.05,.05,.28),s*.055,.095,.0,c2,H);A(sp(.05),s*.055,.095,-.14,c2);A(cy(.02,.028,.28),s*.05,.03,.34,'#ffd23c',H);A(cy(.034,.034,.03),s*.05,.03,.48,'#38d0ff',H)}A(bx(.16,.02,.10),0,.06,.20,'#ffd23c')}
  if(id==='pack'){A(cy(.032,.038,.40),0,.03,.24,c1,H);A(bx(.06,.08,.20),0,.02,.02,c1);A(cy(.05,.03,.07),0,.03,.47,'#ffd23c',H);A(bx(.03,.03,.18),0,.09,.08,'#e01f2f')}
  if(id==='cannon'){A(cy(.09,.10,.44),0,.05,.16,c1,H);A(cy(.115,.09,.10),0,.05,.42,'#ffd23c',H);A(cy(.07,.07,.02),0,.05,.475,'#111318',H);A(sp(.12),0,.08,-.10,c2,0,[1,1,1.1]);for(let k=0;k<3;k++)A(new THREE.TorusGeometry(.10,.012,6,18),0,.05,.04+k*.12,'#ffd23c');A(bx(.03,.09,.16),0,.18,.08,c2)}
  if(id==='naga'){A(cy(.045,.06,.42),0,.04,.14,c1,H);for(let k=0;k<7;k++)A(new THREE.TorusGeometry(.056-.002*k,.012,6,14),0,.04,-.04+k*.06,k%2?c2:'#ffe28a');A(sp(.08),0,.06,.38,c1,0,[.9,.9,1.2]);A(new THREE.ConeGeometry(.05,.10,8),0,.045,.47,'#ffe28a',H);for(const s of[-1,1]){A(sp(.018),s*.055,.10,.42,'#e01f2f');A(new THREE.ConeGeometry(.02,.12,6),s*.05,.16,.32,'#ffe28a',-.8)}for(let k=0;k<6;k++)A(new THREE.ConeGeometry(.024,.09,4),0,.13-.005*k,.30-k*.07,c2,-.5);A(cy(.07,.07,.20),0,.10,-.12,c2,H);A(sp(.07),0,.10,-.22,c2)}
  return rig(b,9)}
export function packGeo(){const b=new Batch();for(const s of[-1,1]){b.at(new THREE.CylinderGeometry(.085,.085,.34,16),s*.09,1.18,-.22,'#2467d6');b.at(new THREE.SphereGeometry(.085,14,8),s*.09,1.35,-.22,'#7fe3ff');b.at(new THREE.SphereGeometry(.085,14,8),s*.09,1.01,-.22,'#2467d6');b.at(new THREE.TorusGeometry(.088,.012,6,18),s*.09,1.18,-.22,'#ffd23c',Math.PI/2);b.limb(V(s*.10,1.36,-.12),V(s*.11,1.38,.05),.016,.016,'#2a2c34',6);b.limb(V(s*.11,1.38,.05),V(s*.12,1.18,.13),.016,.016,'#2a2c34',6)}return rig(b,2)}
export function hatGeo(id,k=1){const b=new Batch(),o=V(0,1.47,0),A=(g,x,y,z,c,rx=0,ry=0,rz=0,s=1)=>{const q=(typeof s==='number'?[s,s,s]:s).map(v=>v*k);b.at(g,o.x+x*k,o.y+(y)*k,o.z+z*k,c,rx,ry,rz,q)};
  if(id==='crown')for(let i=0;i<16;i++){const a=i/16*6.283;for(let q=0;q<4;q++)A(new THREE.SphereGeometry(.018,7,5),Math.sin(a)*.128+Math.cos(q*1.57)*.012,.235+Math.sin(q*1.57)*.012-Math.cos(a)*.012,Math.cos(a)*.142-.012,i%4===3?'#3fa535':q%2?'#ffb300':'#ffd84a')}
  if(id==='kha'){A(new THREE.ConeGeometry(.30,.19,28,1,true),0,.30,-.01,'#d9b36a');for(let i=0;i<5;i++)A(new THREE.TorusGeometry(.06+i*.055,.004,5,30),0,.372-i*.036,-.01,'#a8803c',Math.PI/2)}
  if(id==='cap'){A(new THREE.SphereGeometry(.142,22,12,0,6.3,0,1.5),0,.205,-.012,'#d3202f',-.1,0,0,[.94,1,1.05]);A(new THREE.CylinderGeometry(.11,.11,.012,20,1,false,-1.4,2.8),0,.215,.10,'#a01224',.12,0,0,[.95,1,1.05]);A(new THREE.SphereGeometry(.014,8,6),0,.345,-.02,'#ffd23c')}
  if(id==='shade'){for(const s of[-1,1]){A(new THREE.CylinderGeometry(.036,.036,.012,20),s*.043,.158,.128,'#0a1a2a',Math.PI/2);A(new THREE.TorusGeometry(.037,.006,6,20),s*.043,.158,.132,'#ff4f93');A(new THREE.BoxGeometry(.006,.01,.13),s*.10,.163,.068,'#ff4f93')}A(new THREE.BoxGeometry(.03,.007,.007),0,.163,.135,'#ff4f93')}
  if(id==='party'){A(new THREE.CylinderGeometry(.125,.118,.05,22,1,true),0,.265,-.012,'#ffc020',0,0,0,[1,1,1.08]);for(let i=0;i<9;i++){const a=i/9*6.283,h=i===0?.13:.08;A(new THREE.ConeGeometry(.03,h,5),Math.sin(a)*.12,.285+h/2,Math.cos(a)*.13-.012,'#ffd257');A(new THREE.SphereGeometry(.013,7,5),Math.sin(a)*.127,.27,Math.cos(a)*.137-.012,['#e01f2f','#38d0ff','#12b58a'][i%3])}}
  if(id==='fish'){A(new THREE.SphereGeometry(.165,24,14,0,6.3,0,1.45),0,.20,-.015,'#ff8a2b',0,0,0,[.95,1.05,1.1]);for(const s of[-1,1]){A(new THREE.SphereGeometry(.035,12,8),s*.085,.31,.10,'#fff');A(new THREE.SphereGeometry(.018,8,6),s*.095,.315,.127,'#111');A(new THREE.ConeGeometry(.06,.14,4),s*.18,.24,-.02,'#ffd23c',0,0,-s*1.3,[1,1,.3])}A(new THREE.ConeGeometry(.07,.17,4),0,.42,-.05,'#ffd23c',-.4,0,0,[.3,1,1])}
  if(id==='gar'){const g=new Batch();for(let i=0;i<30;i++){const a=i/30*6.283,x=Math.sin(a)*.115,f=Math.cos(a),y=1.40-(f>0?f*.26:0),z=f>0?.09+.045*Math.sin(f*2.6):f*.075;g.at(new THREE.IcosahedronGeometry(.024,1),x*(f>0?1.05:.8),y,z,i%5===2?'#ff4f93':i%5===4?'#fff':'#ffc414')}return rig(g,2)}
  if(id==='none'||!b.p.length)return null;return rig(b,3)}
const S=1024;
export function shirtTex(id){const it=SHIRTS.find(s=>s.id===id),[a,b,c]=it.c;return canvasTex(S,S,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);const fl=(x,y,r,q,m)=>{for(let k=0;k<5;k++){const t=k*1.257+x;g.fillStyle=q;g.beginPath();g.ellipse(x+Math.cos(t)*r,y+Math.sin(t)*r,r*.8,r*.5,t,0,7);g.fill()}g.fillStyle=m;g.beginPath();g.arc(x,y,r*.4,0,7);g.fill()};
  if(id==='tee'){const X=w*.5,Y=h*.42;g.fillStyle=b;g.beginPath();g.arc(X,Y,150,0,7);g.fill();for(let k=0;k<3;k++){g.fillStyle=['#1177d6','#2fb4ee','#fff'][k];g.beginPath();g.moveTo(X-190,Y+190);for(let x=-190;x<=190;x+=6)g.lineTo(X+x,Y+45+k*32+Math.sin(x*.045+k)*15);g.lineTo(X+190,Y+190);g.fill()}g.textAlign='center';g.textBaseline='middle';g.font=`900 96px ${FONT}`;g.lineWidth=22;g.lineJoin='round';g.strokeStyle='#8c1035';g.strokeText('သင်္ကြန်',X,Y-20);g.fillStyle='#fff';g.fillText('သင်္ကြန်',X,Y-20)}
  if(id==='flower'||id==='padauk')for(let y=0;y<h;y+=120)for(let x=(y/120%2)*60;x<w;x+=120){fl(x,y,id==='padauk'?22:30,b,c);fl(x+58,y+52,13,c,b)}
  if(id==='wave')for(let y=0;y<h;y+=46){g.strokeStyle=(y/46)%3?b:c;g.lineWidth=(y/46)%3?12:7;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x*.038+y)*14);g.stroke()}
  if(id==='stripe')for(let y=0;y<h;y+=110){g.fillStyle=b;g.fillRect(0,y,w,46);g.fillStyle=c;g.fillRect(0,y+62,w,12)}
  if(id==='night')for(let i=0;i<260;i++){const x=(i*197)%w,y=(i*331)%h,r=4+(i*7)%16;g.fillStyle=i%2?b:c;g.beginPath();for(let k=0;k<10;k++){const t=k*.628,q=k%2?r*.4:r;g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.fill()}
  if(id==='gold')for(let y=0;y<h;y+=64)for(let x=(y/64%2)*32;x<w;x+=64){g.strokeStyle=b;g.lineWidth=4;g.beginPath();g.moveTo(x,y-26);g.lineTo(x+26,y);g.lineTo(x,y+26);g.lineTo(x-26,y);g.closePath();g.stroke();g.fillStyle=c;g.beginPath();g.arc(x,y,6,0,7);g.fill()}},false)}
