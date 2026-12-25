# /// script
# requires-python = ">=3.10"
# dependencies = ["edge-tts", "praat-parselmouth", "numpy"]
# ///
# Makes the Burmese voice lines. Run: uv run tools/voices.py [out dir [line ...]]   (needs ffmpeg and internet)
# The TTS voices have no emotion setting, so each line is acted here: it is spoken phrase by phrase,
# then every phrase gets its own melody, drawn-out ending, tremble, breath and push.
import asyncio,subprocess,os,sys,tempfile,edge_tts,numpy as np,parselmouth
from parselmouth.praat import call
M,F='my-MM-ThihaNeural','my-MM-NilarNeural';SR=44100;OUT=sys.argv[1] if len(sys.argv)>1 else 'public/voice'
# who speaks: voice, base pitch, semitones, formant ratio (above 1 = smaller body)
WHO={'hero':(M,'+30Hz',1.5,1.10),'a':(M,'+8Hz',.5,1.03),'b':(M,'-18Hz',-.5,.95),'man':(M,'-6Hz',0,.98),'aunt':(F,'+10Hz',.5,1)}
# phrase: text + rate %, st shift, rng melody range, mel [(0..1, semitones)], end stretch of the last third,
#         shake tremble depth (st), push shouting 0..1, air breathiness 0..1, vol dB, gap silence after (s)
def P(t,rate=0,st=0,rng=1.2,mel=((0,0),(1,0)),end=1,shake=0,push=0,air=0,vol=0,gap=0):return dict(t=t,rate=rate,st=st,rng=rng,mel=mel,end=end,shake=shake,push=push,air=air,vol=vol,gap=gap)
PANT='*' # a gasp instead of words
UP=((0,-1),(.5,1),(1,3.5));DOWN=((0,2.5),(.5,.5),(1,-3));ARC=((0,0),(.45,3),(1,-1.5))
HERO={
 'chase0':[P('ဟေ့!',-15,3,1.3,((0,0),(.5,3),(1,1)),1.8,push=.8,gap=.07),P('မပြေးနဲ့!',-14,2.5,1.4,ARC,1.7,push=.8)],
 'chase1':[P('ဟေ့!',-12,2,1.3,DOWN,1.5,push=.8,gap=.06),P('ရပ်စမ်း!',-16,3.5,1.4,((0,0),(.4,1),(1,2)),1.7,push=.9)],
 'chase2':[P('မိတော့မယ်နော်!',-20,1.5,1.45,((0,-1),(.6,.5),(1,4)),1.8,push=.25)],          # teasing, sing-song
 'got':[P('မိပြီဟေ့!',-24,3,1.5,((0,-1),(.5,2),(1,4)),2.1,push=.6)],                        # triumph
 'sorry':[P('အယ်!',5,4,1.3,((0,2),(1,-1)),1.2,push=.3,gap=.16),P('ကန်တော့ပါ၊',8,.5,1.2,DOWN,1.1,shake=.25,air=.2,vol=-2,gap=.08),P('ကန်တော့ပါ!',-4,-.5,1.15,DOWN,1.5,shake=.35,air=.3,vol=-3)]}
BOTH={
 'flee0':[P('ပြေးပြီဟေ့!',-22,4,1.45,UP,2,push=.7)],                                       # cheeky yell
 'flee1':[P('မလုပ်ပါနဲ့!',-20,4,1.3,((0,2),(.5,3),(1,0)),1.9,shake=.6,push=.45,air=.15)],     # scared
 'flee2':[P('အမေရေ!',-4,4,1.35,((0,0),(.5,2.5),(1,4)),2.1,shake=.5,push=.7,gap=.1),P('ကယ်ပါဦး!',4,3,1.35,ARC,1.7,shake=.7,push=.6,air=.1)], # wailing
 'tired':[P(PANT,gap=.1),P('မောလိုက်တာ။',-6,1,1.2,DOWN,1.5,shake=.3,air=.7,vol=-1,gap=.05),P(PANT,gap=.06),P('မပြေးနိုင်တော့ဘူး။',2,-1,1.15,((0,2),(.6,0),(1,-3.5)),1.35,shake=.4,air=.8,vol=-3)],
 'free0':[P('ကျွန်တော်',-6,0,1.15,DOWN,1.25,shake=.2,air=.3,vol=-1,gap=.14),P('မှားသွားပါတယ်။',-12,-1,1.15,DOWN,1.5,shake=.35,air=.35,vol=-2)],      # ashamed
 'free1':[P('နောက်',-4,1,1.2,((0,1),(1,0)),1.2,air=.2,gap=.09),P('မလုပ်တော့ပါဘူး။',-6,.5,1.25,((0,2),(.6,1),(1,-2)),1.45,shake=.3,air=.25,vol=-1)], # pleading promise
 'free2':[P('ကိုယ့်ဟာကိုယ်',2,1.5,1.3,((0,0),(1,1.5)),1.15,gap=.06),P('ပြန်ရှင်းပါ့မယ်။',2,2,1.35,((0,0),(.5,2.5),(1,.5)),1.3,push=.2)]}             # brighter, willing
CROSS=[P('ဟဲ့!',0,3.5,1.4,((0,3),(1,-1)),1.5,push=.8,gap=.14),P('ငါ',0,2,1.3,((0,0),(1,1)),1.35,push=.6,gap=.03),P('ဘာလုပ်လို့လဲ!',6,2.5,1.45,((0,0),(.6,2),(1,4)),1.45,push=.8)] # offended
L={k:('hero',v) for k,v in HERO.items()}|{k+w:(w,v) for w in'ab' for k,v in BOTH.items()}|{'wrongm':('man',CROSS),'wrongf':('aunt',CROSS)}

if sys.argv[2:]:L={k:L[k] for k in sys.argv[2:]}
rnd=np.random.default_rng(7)
def eq(x,pts): # gain curve in dB over log frequency
    f=np.fft.rfftfreq(len(x),1/SR);g=np.interp(np.log2(f+1),[np.log2(a+1) for a,_ in pts],[b for _,b in pts]);return np.fft.irfft(np.fft.rfft(x)*10**(g/20),len(x))
def hush(n):return eq(rnd.standard_normal(n),((150,-40),(500,-8),(1100,0),(1700,-6),(2600,-1),(4500,-12),(9000,-26)))
def env(x,ms=25):n=int(SR*ms/1000);return np.sqrt(np.convolve(x*x,np.ones(n)/n,'same'))
def trim(x):
    e=env(x,10);on=np.flatnonzero(e>e.max()*.02);a,b=max(0,on[0]-300),min(len(x),on[-1]+900);return x[a:b]
def gasp(ratio): # quick in, longer out
    o=[]
    for d,f,v in((.17,1.25,.5),(.24,1,.8)):
        n=int(SR*d);u=np.linspace(0,1,n);w=np.interp(u,(0,.3,1),(0,1,0))**1.4;s=hush(int(n*f*ratio)+2);o.append(np.interp(u*(len(s)-1),np.arange(len(s)),s)*w*v)
    x=np.concatenate(o);return x/np.abs(x).max()*.2
def act(x,p,st,fr):
    s=parselmouth.Sound(trim(x),SR)
    if fr!=1:s=call(s,'Change gender',75,600,fr,0,1,1)
    T=s.duration;m=call(s,'To Manipulation',.01,75,600);t0=call(m,'Extract pitch tier');n=call(t0,'Get number of points')
    if n>2:
        t=np.array([call(t0,'Get time from index',i+1) for i in range(n)]);v=12*np.log2(np.array([call(t0,'Get value at index',i+1) for i in range(n)]));c=np.median(v);v=c+np.clip(v-c,-9,9)
        u=(t-t[0])/max(1e-3,t[-1]-t[0]);y=c+(v-c)*p['rng']+st+p['st']+np.interp(u,*zip(*p['mel']))
        y+=p['shake']*np.sin(2*np.pi*6.3*t+rnd.random()*6)*(.4+.6*u)
        pt=call('Create PitchTier','p',0,T)
        for a,b in zip(t,y):call(pt,'Add point',a,float(2**(b/12)))
        call([pt,m],'Replace pitch tier')
    dt=call('Create DurationTier','d',0,T)
    for a,b in((0,1),(T*.62,1),(T*.72,p['end']),(T*.93,p['end']),(T,1)):call(dt,'Add point',a,b)
    call([dt,m],'Replace duration tier');y=call(m,'Get resynthesis (overlap-add)').values[0].copy()
    if p['air']:y=eq(y,((200,0),(2000,-4*p['air']),(6000,-5*p['air'])))+hush(len(y))*env(y)*.30*p['air']
    y/=np.sqrt(np.mean(y*y))/.12
    if p['push']:q=p['push'];y=eq(y,((150,-4*q),(700,0),(1500,3*q),(3200,5*q),(6000,1*q)));y=np.tanh(y*(1+1.4*q))/(1+.7*q)
    y*=10**(p['vol']/20);k=int(SR*.006);y[:k]*=np.linspace(0,1,k);k=int(SR*.03);y[-k:]*=np.linspace(1,0,k);return y
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],check=True,capture_output=True).stdout,np.float32).astype(float)
async def tts(t,v,rate,pitch):
    f=os.path.join(tmp,f'{abs(hash((t,v,rate,pitch)))}.mp3')
    async with sem:
        for i in range(3):
            try:await edge_tts.Communicate(t,v,rate=f'{rate:+d}%',pitch=pitch).save(f);break
            except Exception:
                if i==2:raise
                await asyncio.sleep(1+i)
    return load(f)
async def one(k,who,ps):
    v,hz,st,fr=WHO[who];raw=await asyncio.gather(*(tts(p['t'],v,p['rate'],hz) for p in ps if p['t']!=PANT));raw=iter(raw);o=[]
    for p in ps:o+=[gasp(1/fr) if p['t']==PANT else act(next(raw),p,st,fr),np.zeros(int(SR*p['gap']))]
    x=np.concatenate([*o,np.zeros(int(SR*.05))]);e=env(x);g=.13*10**(max(p['vol'] for p in ps)/20)/np.sqrt(np.mean(x[e>e.max()*.1]**2));x=x*g;x=np.where(np.abs(x)>.6,np.sign(x)*(.6+.28*np.tanh((np.abs(x)-.6)/.28)),x)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-b:a','96k',f'{OUT}/{k}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
async def main():
    global sem;sem=asyncio.Semaphore(4);os.makedirs(OUT,exist_ok=True);await asyncio.gather(*(one(k,*s) for k,s in L.items()))
with tempfile.TemporaryDirectory() as tmp:asyncio.run(main())
print(len(L),'lines')
