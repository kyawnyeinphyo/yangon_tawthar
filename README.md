# တောသားဖမ်းပွဲ (Yangon Tawthar)

သင်္ကြန်ပြီးနောက်နေ့ ဆူးလေမှာ စည်းကမ်းမဲ့အကျင့်တွေကို ပိုက်ကွန်နဲ့ လိုက်ဖမ်းရတဲ့ 3D browser ဂိမ်းပါ။ [Three.js](https://threejs.org/) နဲ့ [Vite](https://vite.dev/) ကို သုံးထားပါတယ်။

> ဒီဂိမ်းထဲက “တောသား” ဆိုတာ ဘယ်ကလာလဲ မဟုတ်ဘဲ အကျင့်ကိုပဲ ပြောတာပါ။

*A 3D browser game set in downtown Yangon the morning after Thingyan: catch bad habits (littering, betel spitting) with a net, and clean up the streets.*

## စတင်ရန်

Node.js 20.19+ (20.x) သို့မဟုတ် 22.12+ လိုပါတယ်။

```sh
npm install
npm run dev
```

ပြီးရင် <http://localhost:5220> ကို ဖွင့်ပါ။

| Command | လုပ်ဆောင်ချက် |
| --- | --- |
| `npm run dev` | Dev server (port 5220) |
| `npm run build` | `dist/` ထဲ production build ထုတ်ရန် |
| `npm run preview` | Build ကို စမ်းကြည့်ရန် (port 5221) |
| `node test/bot.mjs` | Bot နဲ့ ပွဲတွေကို browser မပါဘဲ ကစားပြီး ဂိမ်းအခက်အခဲ စစ်ရန် |

## ကစားနည်း

၃ မိနစ်ခွဲအတွင်း **မြို့စည်းကမ်း** ကို ၃၅ ကနေ ၁၀၀ ရောက်အောင် တင်ပါ။ ၀ ဖြစ်သွားရင် ဒါမှမဟုတ် အချိန်ကုန်ရင် ရှုံးပါတယ်။ စောစောနိုင်လေ ကြယ်ပိုရလေပါ (အများဆုံး ၃ ပွင့်)။

- အမှိုက်ပစ်တာ၊ ကွမ်းထွေးတာကို လုပ်မိသူရဲ့ ခေါင်းပေါ်မှာ **လိပ်ပြာ** ပေါ်လာပါမယ်။ လိပ်ပြာရှိသူကိုပဲ အုပ်ပါ။
- လူမှားအုပ်ရင် ဒါမှမဟုတ် လိပ်ပြာမပေါ်ခင် အုပ်ရင် အမှတ်လျော့ပါတယ်။
- တိတ်တိတ်ကပ်ဖမ်းရင်၊ ဆက်တိုက်ဖမ်းရင် အမှတ်ပိုရပါတယ်။
- အမှိုက်ပေါ် ဖြတ်လျှောက်ရင် ကောက်ပြီးသားပါ (အများဆုံး ၁၀ ခု)။ အမှိုက်ပုံးနား သွားရင် ထည့်ပြီးသားပါ။
- ကွမ်းကွက်ပေါ် ပြေးရင် ချော်လဲတတ်ပါတယ်။

| | Keyboard + Mouse | ဖုန်း / Touch | Gamepad |
| --- | --- | --- | --- |
| သွားရန် | `W A S D` / မြှားခလုတ် | ဘယ်ဘက် ဖိဆွဲ | Left stick |
| ကြည့်ရန် | Mouse | ညာဘက် ဆွဲ | Right stick |
| ပိုက်ကွန်အုပ်ရန် | Click / `Space` | **အုပ်** ခလုတ် | A / RT |
| တိတ်တိတ်ကပ်ရန် | `Shift` | နည်းနည်းပဲ ဆွဲ | LT / L3 |
| ခဏနားရန် | `Esc` / `P` | **II** ခလုတ် | Start |

စက်နှေးရင် URL နောက်မှာ `?q=low` (ဒါမှမဟုတ် `?q=mid`) ထည့်ပြီး graphics လျှော့လို့ရပါတယ်။ ပုံမှန်က ကွန်ပျူတာမှာ `high`၊ ဖုန်းမှာ `low` ပါ။

## ဖိုင်ဖွဲ့စည်းပုံ

| နေရာ | အကြောင်းအရာ |
| --- | --- |
| `index.html`, `src/game.js` | ဂိမ်း (ပြသမှု၊ ကင်မရာ၊ HUD၊ menu) |
| `src/sim.js` | ဂိမ်းစည်းမျဉ်းတွေ။ Three.js နဲ့ DOM မပါလို့ Node ထဲမှာ run လို့ရပါတယ် |
| `src/words.js` | ဇာတ်လမ်း၊ အကြံပြုချက်၊ ပညာပေးကတ် စာသားတွေ |
| `src/engine.js`, `src/world.js`, `src/world.worker.js` | Rendering နဲ့ မြို့မြေပုံ |
| `src/toy.js`, `src/chars.js`, `src/anim.js`, `src/poses.js` | ဇာတ်ကောင်နဲ့ လှုပ်ရှားမှု |
| `src/input.js`, `src/sfx.js` | ထိန်းချုပ်မှုနဲ့ အသံ |
| `art.html`, `src/art.js` | Art style နမူနာစာမျက်နှာ (`/art.html`) |
| `src/main.js`, `src/story.js` စသည် | “ရန်ကုန်သင်္ကြန်” ဂိမ်းရဲ့ code။ လက်ရှိ HTML စာမျက်နှာတွေက မခေါ်သုံးပါ |
| `public/` | မြေပုံ၊ ဇာတ်ကောင်၊ တေးဂီတ၊ အသံဖိုင်များ |
| `tools/` | `public/` ထဲက ဖိုင်တွေ ထုတ်တဲ့ script များ |

## Asset ပြန်ထုတ်ရန်

ထုတ်ပြီးသား ဖိုင်တွေ `public/` ထဲမှာ ပါပြီးသားမို့ ကစားဖို့အတွက် မလိုပါ။

```sh
# တေးဂီတ (ffmpeg လို)
node tools/music.mjs dance win good

# မြန်မာအသံ၊ Gemini TTS (uv၊ ffmpeg၊ internet၊ Gemini API key လို)
uv run tools/voices_gemini.py

# မြန်မာအသံ၊ key မလိုတဲ့နည်း (uv၊ ffmpeg၊ internet လို)
uv run tools/voices.py

# လိုင်းတချို့ပဲ ပြန်ထုတ်ရန်
uv run tools/voices.py public/voice got flee0a
```

Script နှစ်ခုလုံးက `public/voice/` ထဲက ဖိုင်တွေကိုပဲ အစားထိုးတာမို့ နောက်ဆုံး run တဲ့ဟာက အတည်ဖြစ်ပါတယ်။ Gemini key ကို `GEMINI_API_KEY` ကနေ ယူပြီး မရှိရင် run တဲ့အချိန် မေးပါတယ်။ Key ကို repo ထဲ မထည့်ပါနဲ့။

`src/words.js` ထဲက `SAY` စာသားကို ပြင်ရင် script တွေမှာပါ လိုက်ပြင်ပြီး အသံပြန်ထုတ်ပါ။ လိုင်းတစ်ခုချင်းရဲ့ လေသံကိုလည်း script ထဲမှာ ချိန်လို့ရပါတယ်။

## Credits

- မြေပုံဒေတာ © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- 3D: [Three.js](https://threejs.org/)
- အသံ: [Gemini TTS](https://ai.google.dev/gemini-api/docs/speech-generation) / [edge-tts](https://github.com/rany2/edge-tts)
