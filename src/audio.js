// Effects, crowd and water are synthesised live; music is pre-rendered from tunes.js by tools/music.mjs
import {TUNES} from './tunes.js';
const f=m=>440*2**((m-69)/12);
export class Audio2{constructor(){this.vol={m:.8,s:.9};this.ready=false;this.beat=0;this.tr={}}
  start(){if(this.ready){this.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.c=new C({latencyHint:'interactive'});c.resume();const G=v=>{const g=c.createGain();g.gain.value=v;return g};this.G=G;const lim=this.lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=5;lim.attack.value=.004;lim.release.value=.18;this.master=G(.9);lim.connect(this.master);this.master.connect(c.destination);
    this.mus=G(this.vol.m);this.mus.connect(lim);this.sfx=G(this.vol.s);this.sfx.connect(lim);
    const n=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // hall reverb
    const ir=c.createBuffer(2,c.sampleRate*1.8,c.sampleRate);for(let k=0;k<2;k++){const x=ir.getChannelData(k);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**3.2}this.rev=c.createConvolver();this.rev.buffer=ir;const rg=G(.32);this.rev.connect(rg);rg.connect(this.mus);this.srev=G(.25);this.srev.connect(this.rev);
    this.pl={};this.loops={};const wn=this.loop('spray',n,0,'bandpass',2600,.6);this.loop('water',n,0,'bandpass',900,.5);this.loop('wind',n,0,'lowpass',420,.4);this.loop('skid',n,0,'bandpass',1500,3);
    const o=c.createOscillator(),o2=c.createOscillator(),eg=this.eng=G(0),fl=this.engF=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=380;o.type='sawtooth';o2.type='square';o.frequency.value=55;o2.frequency.value=27;const og=G(.5);o.connect(fl);o2.connect(og);og.connect(fl);fl.connect(eg);eg.connect(this.sfx);o.start();o2.start();this.eo=[o,o2];
    this.ready=true;this.iv=setInterval(()=>this.tick(),90)}
  volume(m,s){this.vol={m,s};if(this.ready){this.mus.gain.setTargetAtTime(m,this.c.currentTime,.05);this.sfx.gain.setTargetAtTime(s,this.c.currentTime,.05)}}
  loop(k,b,g,ft,fr,q){const c=this.c,s=c.createBufferSource();s.buffer=b;s.loop=true;const v=this.G(g);let o=s;if(ft){const w=c.createBiquadFilter();w.type=ft;w.frequency.value=fr;w.Q.value=q;s.connect(w);o=w;v.f=w}o.connect(v);v.connect(this.sfx);s.start();return this.loops[k]=v}
  level(k,v,t=.12){if(this.ready)this.loops[k].gain.setTargetAtTime(v,this.c.currentTime,t)}
  engine(on,rpm=0,load=0){if(!this.ready)return;const t=this.c.currentTime;this.eng.gain.setTargetAtTime(on?.05+.05*load:0,t,.1);this.eo[0].frequency.setTargetAtTime(48+rpm*92,t,.07);this.eo[1].frequency.setTargetAtTime(24+rpm*46,t,.07);this.engF.frequency.setTargetAtTime(260+rpm*700+load*400,t,.08)}
  // soft wooden tick while a line of dialogue types out; deeper for older speakers
  blip(p=200,v=.16){if(!this.ready)return;const t=this.c.currentTime,q=p*2*(1+(Math.random()-.5)*.06);this.osc(t,'sine',q,q*.97,.055,v*.35,this.sfx,.004)}
  play(b,v=1,r=1,to=this.sfx,t=0){const s=this.c.createBufferSource();s.buffer=b;s.playbackRate.value=r;const g=this.G(v);s.connect(g);g.connect(to);s.start(t||0);return s}
  nz(t,d,v,ty,fr,q,to=this.sfx,fr2){const c=this.c,s=c.createBufferSource();s.buffer=this.noise;const w=c.createBiquadFilter();w.type=ty;w.frequency.setValueAtTime(fr,t);if(fr2)w.frequency.exponentialRampToValueAtTime(fr2,t+d);w.Q.value=q;const g=this.G(0);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(w);w.connect(g);g.connect(to);s.start(t,Math.random());s.stop(t+d+.02)}
  osc(t,ty,a,b,d,v,to=this.sfx,at=.004){const c=this.c,o=c.createOscillator(),g=this.G(0);o.type=ty;o.frequency.setValueAtTime(a,t);if(b!==a)o.frequency.exponentialRampToValueAtTime(Math.max(1,b),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g);g.connect(to);o.start(t);o.stop(t+d+.03);return o}
  sp(k,v=1){if(!this.ready||v<.02)return;const t=this.c.currentTime,r=Math.random;const S={
    splash:()=>{this.nz(t,.34,.34*v,'bandpass',1500+r()*900,.7,this.sfx,500);this.nz(t+.02,.22,.18*v,'highpass',3200,.5);for(let i=0;i<4;i++)this.osc(t+.05+r()*.16,'sine',500+r()*700,900+r()*900,.05,.05*v)},
    small:()=>{this.nz(t,.12,.16*v,'bandpass',2200+r()*1600,1);this.osc(t+.02,'sine',800+r()*900,1500+r()*900,.045,.04*v)},
    big:()=>{this.nz(t,.7,.5*v,'lowpass',2600,.4,this.sfx,300);this.nz(t+.04,.5,.24*v,'highpass',2600,.4);for(let i=0;i<9;i++)this.osc(t+.1+r()*.4,'sine',340+r()*600,800+r()*900,.07,.05*v)},
    step:()=>{this.nz(t,.07,.07*v,'lowpass',700+r()*400,.8);this.nz(t+.01,.05,.03*v,'highpass',3800,.5)},glug:()=>{const p=260+r()*120;this.osc(t,'sine',p,p*1.9,.09,.16*v)},jump:()=>this.osc(t,'sine',220,420,.12,.09*v),
    ui:()=>{this.osc(t,'triangle',880,1180,.07,.12*v)},back:()=>this.osc(t,'triangle',700,440,.09,.11*v),coin:()=>{this.osc(t,'sine',1318,1318,.12,.13*v);this.osc(t+.07,'sine',1976,1976,.3,.13*v)},combo:()=>{const p=700*2**(Math.min(12,this.cb||0)/12);this.osc(t,'triangle',p,p*1.01,.12,.14*v)},
    good:()=>this.sample('good',.7*v),win:()=>this.sample('win',.85*v),
    bad:()=>{this.osc(t,'sawtooth',220,150,.25,.10*v);this.osc(t+.16,'sawtooth',165,98,.4,.10*v)},gong:()=>this.gong(t,v),bell:()=>this.si(t,.5*v,this.sfx),horn:()=>{for(const p of[392,494])this.osc(t,'square',p,p,.34,.07*v)},whistle:()=>{const o=this.osc(t,'sine',2300,2500,.5,.10*v);for(let i=0;i<14;i++)o.frequency.setValueAtTime(i%2?2300:2650,t+i*.034)},
    bump:()=>{this.osc(t,'sine',120,45,.2,.5*v);this.nz(t,.12,.25*v,'lowpass',900,.6)},rocket:()=>{this.nz(t,.8,.05*v,'bandpass',900,2,this.sfx,3000)},boom:()=>{this.osc(t,'sine',95,30,.7,.5*v);this.nz(t,.9,.3*v,'lowpass',900,.4,this.sfx,120);for(let i=0;i<14;i++)this.nz(t+.25+r()*.8,.03,.08*v,'highpass',4000,1)},
    tick:()=>this.osc(t,'square',1200,1200,.03,.05*v),bird:()=>{const p=2600+r()*1500;for(let i=0;i<3;i++)this.osc(t+i*.11,'sine',p,p*(1+r()*.3),.07,.03*v)},pop:()=>this.osc(t,'sine',400,900,.06,.16*v)};S[k]?.()}
  // --- instruments
  gong(t,v,to=this.sfx){[1,1.48,2.02,2.74,3.6].forEach((r,i)=>this.osc(t,'sine',98*r,96*r,2.8/(1+i*.5),.22*v/(1+i*.6),to,.012))}
  si(t,v,to){[1,2.76,5.4].forEach((r,i)=>this.osc(t,'sine',1900*r/1.6,1900*r/1.6,.5/(i+1),.09*v/(i+1),to,.002))}
  // --- music player: one looping stream per tune, decoded when first needed
  async fetchBuf(k){const r=await fetch(`./music/${k}.mp3`);if(!r.ok)throw new Error(k+' '+r.status);return this.c.decodeAudioData(await r.arrayBuffer())}
  sample(k,v){const p=this.pl;if(p[k]===undefined){p[k]=null;this.fetchBuf(k).then(b=>{p[k]=b;this.play(b,v)},()=>{p[k]=undefined});return}if(p[k])this.play(p[k],v)}
  track(k){let T=this.tr[k];if(!T){const c=this.c,g=this.G(0),w=c.createBiquadFilter();w.type='lowpass';w.frequency.value=18000;g.connect(w);w.connect(this.mus);T=this.tr[k]={k,g,w,on:false,want:0,pos:0,used:0,len:TUNES[k].dur,beat:60/TUNES[k].bpm}}return T}
  // a short marker 0.1 s into each file cancels whatever delay this browser's mp3 decoder adds
  load(T){if(T.b)return Promise.resolve(T);return T.p||(T.p=this.fetchBuf(T.k).then(b=>{const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.3|0);let i=0;while(i<n&&Math.abs(d[i])<.3)i++;T.lead=(i<n?i/b.sampleRate-.1005:0)+.35;T.b=b;T.p=null;for(const q of Object.values(this.tr).filter(q=>q.b&&!q.on&&q!==T).sort((x,y)=>y.used-x.used).slice(2))q.b=null;return T},e=>{T.p=null;T.err=this.c.currentTime;console.warn('music',e)}))}
  // begin so that song time `pos` falls at clock time `at`
  begin(T,at,pos){T.on=true;T.t0=at-pos;const id=T.id=(T.id||0)+1;this.load(T).then(()=>{if(!T.b||T.id!==id||!T.on)return;const c=this.c,s=c.createBufferSource();s.buffer=T.b;s.loop=true;s.loopStart=T.lead;s.loopEnd=T.lead+T.len;const t=Math.max(c.currentTime+.03,at),o=(((t-T.t0)%T.len)+T.len)%T.len;s.connect(T.g);s.start(t,T.lead+o);T.s=s})}
  halt(T){if(T.on){T.pos=(((this.c.currentTime-T.t0)%T.len)+T.len)%T.len;T.used=this.c.currentTime}T.on=false;T.id=(T.id||0)+1;try{T.s?.stop()}catch{}T.s=null}
  mix(o){if(!this.ready)return;const t=this.c.currentTime;for(const k in TUNES){const v=o[k]?.[0]||0,l=o[k]?.[1]??18000;if(!v&&!this.tr[k])continue;const T=this.track(k);T.want=v;if(v>.01&&!T.on&&!(T.err>t-5))this.begin(T,t+.05,T.pos);if(v<=.01&&T.on&&T.g.gain.value<.004)this.halt(T);T.g.gain.setTargetAtTime(v,t,v?.45:.22);T.w.frequency.setTargetAtTime(l,t,.3)}}
  restart(k,at=.1){const T=this.track(k),t=this.c.currentTime+at;this.halt(T);this.begin(T,t,0);return t}
  tick(){if(this.c.state!=='running')return;let l=null;for(const k in this.tr){const T=this.tr[k];if(T.s&&(!l||T.want>l.want))l=T}this.lead=l}
  get pulse(){const T=this.lead;if(!T||!T.s)return 0;const p=(((this.c.currentTime-T.t0)/T.beat%1)+1)%1;return Math.pow(1-p,2.2)}
}
export const BEAT=k=>60/TUNES[k].bpm;
export const NOTES=k=>TUNES[k].parts.A.mel;
