# /// script
# requires-python = ">=3.10"
# ///
# Makes the Burmese voice lines with Gemini TTS, which can act. Needs ffmpeg, internet and a Gemini API key.
#   uv run tools/voices_gemini.py            every line
#   uv run tools/voices_gemini.py got sorry  only these
# The key is read from GEMINI_API_KEY, or asked for (hidden) and kept only in memory.
import base64,getpass,json,os,subprocess,sys,threading,time,urllib.error,urllib.request
from concurrent.futures import ThreadPoolExecutor
URL='https://generativelanguage.googleapis.com/v1beta/interactions';MODEL='gemini-3.8-flash-tts';OUT='public/voice'
# who speaks: Gemini voice, character (joined to each line's own direction)
WHO={'hero':('Leda','A playful, mischievous ten-year-old Burmese boy'),
 'a':('Puck','A cheeky young Burmese man in his twenties'),
 'b':('Algenib','A gruff middle-aged Burmese uncle'),
 'man':('Charon','A Burmese man, a passer-by'),
 'aunt':('Kore','A feisty Burmese auntie, a passer-by')}
# key: exact words (plus <vocal event> tags), how to say them. Keep the words the same as SAY in src/words.js
HERO={
 'chase0':('ဟေ့! မပြေးနဲ့!','shouting while running after someone, urgent and excited'),
 'chase1':('ဟေ့! ရပ်စမ်း!','shouting a bold command at someone running away, out of breath'),
 'chase2':('မိတော့မယ်နော်!','teasing in a sing-song, giggly voice, about to catch someone'),
 'got':('မိပြီဟေ့!','a triumphant, joyful yell of victory'),
 'sorry':('<gasp> အယ်! ကန်တော့ပါ၊ ကန်တော့ပါ!','startled, then flustered and embarrassed, apologising quickly and sincerely')}
BOTH={
 'flee0':('ပြေးပြီဟေ့!','a cheeky, excited yell while starting to run away'),
 'flee1':('မလုပ်ပါနဲ့!','panicked and pleading, voice trembling while running'),
 'flee2':('အမေရေ ကယ်ပါဦး!','a comically desperate wail, crying for help, vowels drawn out'),
 'tired':('<breath> မောလိုက်တာ… မပြေးနိုင်တော့ဘူး','completely exhausted and out of breath, one short pant, then speaking without long pauses, voice weak and fading'),
 'free0':('ကျွန်တော် မှားသွားပါတယ်','ashamed and remorseful, quiet, head down'),
 'free1':('နောက် မလုပ်တော့ပါဘူး','a sheepish, earnest promise, a little pleading'),
 'free2':('ကိုယ့်ဟာကိုယ် ပြန်ရှင်းပါ့မယ်','willing and relieved, warm, a fresh start')}
CROSS=('ဟဲ့! ငါ ဘာလုပ်လို့လဲ!','shocked and offended, indignant, loudly demanding an answer')
L={k:('hero',*v) for k,v in HERO.items()}|{k+w:(w,*v) for w in 'ab' for k,v in BOTH.items()}|{'wrongm':('man',*CROSS),'wrongf':('aunt',*CROSS)}
stop=threading.Event() # set once the key or the quota is refused, so the rest is not tried in vain

def ask(key,who,text,how):
    voice,char=WHO[who];body={'model':MODEL,'input':[{'type':'user_input','content':[{'type':'text','text':text,'annotations':[{'type':'speech_metadata','style':f'{char}, {how}'}]}]}],'response_format':{'type':'audio'},'generation_config':{'speech_config':[{'voice':voice}]}}
    req=urllib.request.Request(URL,json.dumps(body).encode(),{'x-goog-api-key':key,'Content-Type':'application/json'})
    for i in range(4):
        if stop.is_set():raise RuntimeError('not tried')
        try:
            with urllib.request.urlopen(req,timeout=90) as r:d=json.load(r)
            a=[c['data'] for s in d.get('steps',[]) if s.get('type')=='model_output' for c in s.get('content',[]) if c.get('type')=='audio' and c.get('data')]
            if a:return base64.b64decode(a[-1])
            err='no audio in the answer'
        except urllib.error.HTTPError as e:
            b=e.read().decode('utf8','replace')
            try:b=json.loads(b)['error']['message']
            except Exception:pass
            err=f'HTTP {e.code}: {b[:300]}'
            if e.code in(400,401,403,404):stop.set();raise RuntimeError(err)
            if e.code==429 and i==3:stop.set()
        except OSError as e:err=str(e)
        if i<3:stop.wait(WAIT*2**i)
    raise RuntimeError(err)
WAIT=5
def one(key,k):
    try:
        wav=ask(key,*L[k]);tr='silenceremove=start_periods=1:start_threshold=-45dB';f=f'{OUT}/{k}.mp3';tmp=f'{OUT}/.{k}.tmp.mp3'
        try:
            subprocess.run(['ffmpeg','-v','error','-y','-i','-','-af',f'{tr},areverse,{tr},areverse,loudnorm=I=-16:TP=-1.5,apad=pad_dur=0.05','-ar','44100','-ac','1','-map_metadata','-1','-b:a','96k',tmp],input=wav,check=True);os.replace(tmp,f)
        finally:
            if os.path.exists(tmp):os.remove(tmp)
        print('ok  ',k,flush=True);return None
    except Exception as e:print('FAIL',k,'-',e,flush=True);return k
def main(names):
    bad=[k for k in names if k not in L]
    if bad:sys.exit(f'unknown: {" ".join(bad)}\nlines: {" ".join(L)}')
    key=(os.environ.get('GEMINI_API_KEY') or getpass.getpass('Gemini API key (hidden): ')).strip()
    if not key:sys.exit('no key given')
    os.makedirs(OUT,exist_ok=True)
    with ThreadPoolExecutor(2) as p:left=[k for k in p.map(lambda k:one(key,k),names or list(L)) if k]
    if left:sys.exit(f'{len(left)} not made, old files kept. Try again later:\nuv run tools/voices_gemini.py {" ".join(left)}')
    print('all done')
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf8',errors='replace');sys.stderr.reconfigure(encoding='utf8',errors='replace');main(sys.argv[1:])
