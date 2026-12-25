// Original tunes for the game. Melody: note:length in eighths, written in C and transposed by `key`.
export const line=s=>{const n=[];let t=0;for(const w of s.trim().split(/\s+/)){if(w==='|')continue;const[p,d]=w.split(':'),L=+d;if(p!=='-')n.push([t,midi(p),L]);t+=L}return{n,len:t}};
const NN={c:0,d:2,e:4,f:5,g:7,a:9,b:11};export const midi=s=>NN[s[0]]+(s[1]==='#'?1:0)+12*(+s[s.length-1]+1);
export const TUNES={
// two-beat festival tune for the pavilions: harp and bamboo xylophone over soft hand drums
thingyan:{bpm:108,key:0,swing:.16,parts:{
 A:['C|C|FM|G7|C|Am7|Dm7 G7|C','e5:1 g5:1 e5:1 d5:1 c5:2 d5:1 e5:1 | g4:1 c5:1 d5:1 c5:1 e5:3 -:1 | a4:1 c5:1 d5:1 c5:1 a4:2 c5:2 | d5:1 e5:1 d5:1 b4:1 g4:3 -:1 | e5:1 g5:1 e5:1 d5:1 c5:2 d5:1 e5:1 | a5:2 g5:1 e5:1 c5:2 e5:2 | d5:1 e5:1 d5:1 c5:1 b4:1 d5:1 g4:2 | c5:3 g4:1 c5:2 -:2'],
 B:['FM|C|Dm7|G7|Em7|Am7|Dm7 G7|C','c5:2 a4:1 c5:1 e5:2 c5:2 | g4:2 c5:1 e5:1 g5:3 e5:1 | d5:1 e5:1 d5:1 c5:1 a4:2 d5:2 | b4:2 d5:1 e5:1 d5:4 | e5:1 g5:1 e5:1 d5:1 b4:2 e5:2 | c5:1 e5:1 d5:1 c5:1 a4:4 | a4:1 d5:1 c5:1 a4:1 b4:1 d5:1 e5:1 d5:1 | c5:6 -:2']},form:'A A B A'},
menu:{bpm:76,key:0,swing:0,parts:{
 A:['CM|Em7|FM|G7|Em7|A7|Dm7 G7|C','e5:3 d5:1 c5:2 b4:2 | d5:3 c5:1 b4:2 g4:2 | a4:3 b4:1 c5:2 e5:2 | d5:6 -:2 | g5:3 f5:1 e5:2 d5:2 | e5:3 d5:1 c#5:2 a4:2 | d5:3 c5:1 b4:2 d5:2 | c5:6 -:2'],
 B:['FM|G7|Em7|Am7|Dm7|E7|Am7|G7','a4:2 c5:2 f5:3 e5:1 | f5:3 e5:1 d5:2 b4:2 | g5:3 f5:1 e5:2 d5:2 | e5:3 d5:1 c5:4 | f5:3 e5:1 d5:2 c5:2 | b4:3 c5:1 d5:2 g#4:2 | a4:3 b4:1 c5:4 | b4:2 c5:2 d5:4']},form:'A A B A'},
street:{bpm:96,key:-3,swing:0.14,parts:{
 A:['C|G7|Am7|Em7|FM|C|Dm7|G7','g4:1 c5:1 e5:2 d5:1 c5:1 b4:2 | d5:1 f5:2 e5:1 d5:4 | c5:1 e5:2 d5:1 c5:2 b4:2 | b4:3 a4:1 g4:4 | a4:1 c5:1 f5:2 e5:1 d5:1 c5:2 | e5:3 d5:1 c5:2 g4:2 | f5:3 e5:1 d5:2 c5:2 | b4:2 d5:2 -:4'],
 E:['C|G7|Am7|Em7|FM|C|Dm7 G7|C','g4:1 c5:1 e5:2 d5:1 c5:1 b4:2 | d5:1 f5:2 e5:1 d5:4 | c5:1 e5:2 d5:1 c5:2 b4:2 | b4:3 a4:1 g4:4 | a4:1 c5:1 f5:2 e5:1 d5:1 c5:2 | e5:3 d5:1 c5:2 g4:2 | f5:2 d5:2 b4:2 d5:2 | c5:6 -:2'],
 B:['FM|Em7|Dm7|CM|FM|Em7|Dm7|G7','c5:3 d5:1 e5:2 c5:2 | b4:3 c5:1 d5:2 b4:2 | a4:3 b4:1 c5:2 a4:2 | g4:6 -:2 | c5:2 e5:2 g5:3 f5:1 | e5:3 d5:1 b4:4 | d5:2 f5:2 a5:2 f5:2 | e5:1 d5:3 b4:4']},form:'A E B E'},
fest:{bpm:116,key:2,swing:0,parts:{
 A:['C|Am7|FM|G7|C|Am7|Dm7 G7|C','e5:1 e5:1 f5:1 e5:2 d5:1 c5:2 | c5:1 c5:1 d5:1 c5:2 b4:1 a4:2 | a4:1 c5:1 f5:2 e5:1 d5:1 c5:2 | d5:3 b4:3 -:2 | e5:1 e5:1 f5:1 g5:2 f5:1 e5:2 | c5:1 d5:1 e5:1 d5:2 c5:1 a4:2 | f5:1 e5:1 d5:2 b4:1 c5:1 d5:2 | c5:4 -:4'],
 C:['FM|G7|Em7|Am7|Dm7|G7|C|C','f5:3 e5:1 c5:2 a4:2 | g5:3 f5:1 d5:2 b4:2 | g5:2 g5:1 f5:2 e5:1 d5:2 | e5:3 d5:1 c5:4 | f5:2 f5:1 e5:2 d5:1 c5:2 | d5:1 e5:1 f5:2 d5:2 b4:2 | c5:3 b4:1 c5:2 e5:2 | c5:4 -:4']},form:'A A C A C'},
night:{bpm:112,key:0,swing:0,parts:{
 A:['FM|G7|Em7|Am7|FM|G7|CM|CM','a4:1 c5:1 e5:2 d5:1 c5:1 c5:2 | b4:1 d5:1 f5:2 e5:1 d5:1 b4:2 | b4:1 d5:1 g5:2 f5:1 e5:1 d5:2 | c5:3 b4:1 a4:4 | a4:1 c5:1 f5:2 e5:1 d5:1 c5:2 | d5:1 e5:1 f5:2 d5:2 b4:2 | e5:3 d5:1 b4:2 c5:2 | g4:4 -:4'],
 C:['FM|G7|Em7|Am7|Dm7|G7|C|C','e5:3 f5:3 e5:2 | d5:3 b4:3 d5:2 | g5:3 f5:3 e5:2 | e5:3 d5:1 c5:4 | f5:3 e5:3 d5:2 | d5:3 f5:3 b4:2 | c5:6 b4:2 | c5:4 -:4']},form:'A A C C'},
drive:{bpm:104,key:3,swing:0,parts:{
 A:['C|CM|FM|FM|Dm7|G7|C|G7','g4:1 c5:1 d5:1 e5:3 d5:1 c5:1 | b4:3 c5:1 d5:2 e5:2 | f5:3 e5:1 c5:2 a4:2 | c5:6 -:2 | d5:1 e5:1 f5:2 e5:1 d5:1 c5:2 | b4:3 c5:1 d5:2 f5:2 | e5:3 d5:1 c5:4 | b4:2 d5:2 -:4'],
 B:['Am7|Em7|FM|C|Dm7|E7|Am7|G7','c5:3 b4:1 a4:2 c5:2 | b4:3 a4:1 g4:4 | a4:2 c5:2 e5:3 f5:1 | e5:6 -:2 | f5:3 e5:1 d5:2 f5:2 | e5:3 d5:1 b4:2 g#4:2 | a4:3 b4:1 c5:2 e5:2 | d5:4 -:4']},form:'A A B A'},
calm:{bpm:58,key:-2,swing:0,parts:{
 A:['FM|CM|Dm7|C|FM|Em7|Dm7 G7|C','a4:2 c5:2 e5:4 | d5:2 b4:2 g4:4 | a4:2 d5:2 f5:3 e5:1 | e5:6 -:2 | c5:2 e5:2 a5:3 g5:1 | g5:3 f5:1 d5:4 | f5:2 d5:2 b4:4 | c5:6 -:2'],
 B:['Am7|Em7|FM|Fm|C|Dm7 G7|C|C','c5:3 b4:1 a4:4 | b4:2 d5:2 g4:4 | a4:2 b4:2 c5:4 | c5:2 g#4:6 | g4:2 c5:2 e5:4 | f5:2 d5:2 b4:4 | c5:8 | -:8']},form:'A B'},
// opens with A three times: the dance minigame charts those 24 bars
dance:{bpm:108,key:-2,swing:0,parts:{
 A:['C|Am7|FM|G7|Em7|A7|Dm7 G7|C','e5:2 c5:1 d5:1 e5:2 g5:2 | e5:2 c5:1 b4:1 a4:2 c5:2 | f5:2 e5:1 d5:1 c5:2 a4:2 | b4:2 c5:1 d5:1 f5:4 | g5:2 f5:1 e5:1 d5:2 b4:2 | c#5:2 d5:1 e5:1 g5:4 | f5:1 e5:1 d5:2 b4:1 c5:1 d5:2 | c5:4 g4:2 c5:2'],
 B:['Am7|Em7|FM|C|Dm7|A7|Dm7|G7','c5:2 a4:1 b4:1 c5:2 e5:2 | b4:2 g4:1 a4:1 b4:4 | a4:2 c5:1 d5:1 e5:2 c5:2 | g4:2 e5:1 d5:1 c5:4 | d5:2 c5:1 d5:1 f5:2 a5:2 | g5:2 e5:1 d5:1 c#5:4 | d5:2 e5:1 f5:1 a5:2 f5:2 | e5:1 d5:1 b4:2 d5:4'],
 C:['FM|G7|Em7|Am7|FM|G7|C|C','a5:2 g5:1 f5:1 e5:2 c5:2 | b4:2 d5:1 e5:1 f5:2 d5:2 | g5:2 f5:1 e5:1 d5:2 e5:2 | c5:2 b4:1 c5:1 a4:4 | a4:2 c5:1 e5:1 f5:2 a5:2 | g5:2 f5:1 d5:1 b4:2 d5:2 | e5:2 d5:1 c5:1 g4:2 e5:2 | c5:6 -:2'],
 V:['C|Am7|FM|G7|Em7|A7|Dm7 G7|C','e5:1 d5:1 c5:1 d5:1 e5:2 g5:2 | e5:1 d5:1 c5:1 b4:1 a4:2 c5:2 | f5:3 e5:1 d5:1 c5:1 a4:2 | b4:1 c5:1 d5:1 f5:1 d5:4 | g5:3 f5:1 e5:1 d5:1 b4:2 | c#5:1 d5:1 e5:1 g5:1 a5:4 | f5:2 d5:2 b4:1 c5:1 d5:2 | c5:6 -:2']},form:'A A A B C V B C A'}};
for(const T of Object.values(TUNES)){T.form=T.form.split(' ');T.bars=0;for(const k in T.parts){const[c,m]=T.parts[k];T.parts[k]={ch:c.split('|').map(b=>b.trim().split(' ')),mel:line(m)}}for(const k of T.form)T.bars+=T.parts[k].ch.length;T.dur=T.bars*240/T.bpm}
