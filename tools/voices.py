# Makes the Burmese voice lines. Run: uvx --from edge-tts python tools/voices.py
import asyncio,subprocess,os,tempfile,edge_tts
M,F='my-MM-ThihaNeural','my-MM-NilarNeural'
HERO=(M,'-8%','+45Hz')
L={'chase0':('ဟေ့! မပြေးနဲ့!',*HERO),'chase1':('ဟေ့! ရပ်စမ်း!',*HERO),'chase2':('မိတော့မယ်နော်!',M,'-22%','+45Hz'),'got':('မိပြီဟေ့!',M,'-30%','+45Hz'),'sorry':('အယ်! ကန်တော့ပါ၊ ကန်တော့ပါ!',*HERO)}
for v,(r,p) in {'a':('-14%','+8Hz'),'b':('-18%','-22Hz')}.items(): # a: litterers, b: betel uncles
    for k,t in {'flee0':'ပြေးပြီဟေ့!','flee1':'မလုပ်ပါနဲ့!','flee2':'အမေရေ! ကယ်ပါဦး!','tired':'မောလိုက်တာ။ မပြေးနိုင်တော့ဘူး။','free0':'ကျွန်တော် မှားသွားပါတယ်။','free1':'နောက် မလုပ်တော့ပါဘူး။','free2':'ကိုယ့်ဟာကိုယ် ပြန်ရှင်းပါ့မယ်။'}.items():
        L[k+v]=(t,M,'-25%' if k in('tired','flee0','flee1') else r,p)
L['wrongm']=('ဟဲ့! ငါ ဘာလုပ်လို့လဲ!',M,'-2%','-10Hz');L['wrongf']=('ဟဲ့! ငါ ဘာလုပ်လို့လဲ!',F,'-2%','+20Hz')
async def one(k,s):
    t,v,r,p=s
    async with sem:
        raw=os.path.join(tmp,k+'.mp3');await edge_tts.Communicate(t,v,rate=r,pitch=p).save(raw)
    # trim silence at both ends, even out loudness
    tr='silenceremove=start_periods=1:start_threshold=-45dB'
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f'{tr},areverse,{tr},areverse,loudnorm=I=-16:TP=-1.5,apad=pad_dur=0.05','-ar','44100','-ac','1','-b:a','80k',f'public/voice/{k}.mp3'],check=True)
async def main():
    global sem;sem=asyncio.Semaphore(4);await asyncio.gather(*(one(k,s) for k,s in L.items()))
with tempfile.TemporaryDirectory() as tmp: asyncio.run(main())
print(len(L),'lines')
