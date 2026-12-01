/* ================= sounds, voices and the microphone ================= */
// Built-in sound library (all made with Web Audio, no files). Each returns its length in seconds.
const SOUNDS=[['boing','🦘','Boing','彈跳'],['pop','🎈','Pop','啵'],['ding','🔔','Ding','叮'],['drum','🥁','Drum','鼓'],['boom','💥','Boom','轟'],
  ['whoosh','💨','Whoosh','咻'],['splash','💦','Splash','嘩啦'],['roar','🦖','Roar','吼'],['zap','⚡','Zap','滋滋'],['magic','✨','Magic','魔法'],
  ['beep','🤖','Beep','嗶嗶'],['clap','👏','Clap','拍手'],['steps','👣','Steps','腳步'],['snore','😴','Snore','打呼'],['tada','🎉','Ta-da','登登'],['knock','🚪','Knock','叩叩']];
let NOISE=null;
function noiseBuf(){ACX();if(NOISE)return NOISE;const n=AC.sampleRate*1.5,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISE=b}
function SFX(k){try{ACX();const t=AC.currentTime+.01,out=OUTN();
  const tone=(type,f0,f1,dur,vol=.3,at=0)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t+at);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+at+dur);
    g.gain.setValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+dur);o.connect(g).connect(out);o.start(t+at);o.stop(t+at+dur+.05)};
  const noise=(dur,vol,ftype,f0,f1,at=0)=>{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();f.type=ftype;f.frequency.setValueAtTime(f0,t+at);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+at+dur);
    g.gain.setValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.001,t+at+dur);s.connect(f).connect(g).connect(out);s.start(t+at);s.stop(t+at+dur+.05)};
  switch(k){
    case'boing':tone('sine',220,660,.12,.3);tone('sine',660,330,.25,.25,.12);return .45;
    case'pop':tone('sine',900,200,.08,.4);noise(.05,.3,'highpass',2000);return .2;
    case'ding':tone('sine',1320,0,.8,.25);tone('sine',2640,0,.4,.08);return .9;
    case'drum':tone('triangle',140,50,.3,.6);noise(.08,.2,'lowpass',800);tone('triangle',140,50,.3,.5,.35);return .7;
    case'boom':tone('sine',120,30,.9,.8);noise(1,.6,'lowpass',900,80);return 1.1;
    case'whoosh':noise(.6,.5,'bandpass',300,3000);return .7;
    case'splash':noise(.7,.6,'highpass',600,3000);[0,.08,.16].forEach(a=>tone('sine',1200,400,.15,.12,a));return .8;
    case'roar':{const o=AC.createOscillator(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.linearRampToValueAtTime(70,t+1.1);
      lf.frequency.value=28;lg.gain.value=25;lf.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.35,t+.15);g.gain.exponentialRampToValueAtTime(.001,t+1.2);
      const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=900;o.connect(f).connect(g).connect(out);o.start(t);lf.start(t);o.stop(t+1.3);lf.stop(t+1.3);noise(1.1,.15,'lowpass',500);return 1.3}
    case'zap':for(let i=0;i<3;i++)tone('square',1800,200,.12,.12,i*.13);return .45;
    case'magic':[1047,1319,1568,2093,2637].forEach((f,i)=>tone('sine',f,0,.5,.15,i*.09));return .9;
    case'beep':tone('square',880,0,.12,.12);tone('square',660,0,.12,.12,.16);tone('square',990,0,.15,.12,.32);return .5;
    case'clap':for(let i=0;i<4;i++)noise(.09,.6,'bandpass',1500,0,i*.22);return .9;
    case'steps':for(let i=0;i<4;i++){noise(.07,.5,'lowpass',400,0,i*.28);tone('sine',90,60,.08,.3,i*.28)}return 1.1;
    case'snore':noise(.9,.35,'lowpass',300,150);tone('sawtooth',70,60,.9,.08);noise(.5,.1,'highpass',2500,0,1);return 1.5;
    case'tada':tone('triangle',523,0,.15,.25);tone('triangle',659,0,.15,.25,.15);tone('triangle',784,0,.6,.28,.3);tone('triangle',1047,0,.6,.2,.3);return 1;
    case'knock':[0,.22,.44].forEach(a=>{tone('sine',180,90,.08,.5,a);noise(.04,.3,'bandpass',900,0,a)});return .6;
    default:tone('triangle',523,0,.3,.2);return .4}}catch(e){return .4}}

// voice: the shared arcade voice (voice.js); a plain fallback when this book is opened as a file elsewhere
function SAY(text,opts={}){try{if(window.KAVoice)return KAVoice.say(text,opts);const u=new SpeechSynthesisUtterance(String(text).replace(/["“”「」『』*#~]/g,''));
  u.lang=/[一-鿿]/.test(text)?'zh-TW':'en-US';u.rate=u.lang==='zh-TW'?.8:.88;u.pitch=opts.pitch||1.15;u.onend=()=>opts.onEnd&&opts.onEnd();u.onerror=u.onend;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){opts.onEnd&&opts.onEnd()}}
function hushVoice(){try{window.KAVoice?KAVoice.stop():speechSynthesis.cancel()}catch(e){}}

// recorded clips → AudioBuffers (decoded once) → the shared output
const ABUF={};const live=new Set();
function dataToArr(u){const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer}
function decodeClip(mid){if(ABUF[mid])return ABUF[mid];const src=book&&book.media[mid];if(!src)return Promise.reject('none');ACX();
  return ABUF[mid]=new Promise((res,rej)=>{try{const p=AC.decodeAudioData(dataToArr(src),res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}})}
function playClip(mid,done){decodeClip(mid).then(buf=>{const s=AC.createBufferSource();s.buffer=buf;s.connect(OUTN());live.add(s);s.onended=()=>{live.delete(s);done&&done()};s.start()}).catch(()=>{done&&done()})}
function stopLines(){live.forEach(s=>{try{s.onended=null;s.stop()}catch(e){}});live.clear();hushVoice()}
// one story step's sound: recording > typed words (read aloud) > library sound
function playLine(b,done,opts={}){let fin=false;const end=()=>{if(fin)return;fin=true;done&&done()};
  const guard=setTimeout(end,b.rec?16000:b.t?Math.min(12000,2500+[...b.t].length*(/[\u4e00-\u9fff]/.test(b.t)?380:110)):4000);const end2=()=>{clearTimeout(guard);end()};
  if(b.rec){playClip(b.rec,()=>setTimeout(end2,150));return}
  if(b.snd){const len=SFX(b.snd);setTimeout(end2,(len||.5)*1000+150);return}
  if(b.t&&opts.voice!==false){SAY(b.t,{pitch:b.pitch||1.15,onEnd:()=>setTimeout(end2,250)});return}
  setTimeout(end2,b.t?Math.min(6000,1200+b.t.length*90):600)}

/* ---- microphone: tap to record (up to 10 s), tap to stop ---- */
const REC={mr:null,chunks:[],stream:null,t0:0,timer:0};
function recSupported(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)}
async function recStart(onTick,onDone,max=10){if(!recSupported())throw new Error('no mic');stopLines();
  const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
  const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||'';
  const mr=new MediaRecorder(stream,mime?{mimeType:mime,audioBitsPerSecond:64000}:undefined);REC.mr=mr;REC.stream=stream;REC.chunks=[];REC.t0=Date.now();
  mr.ondataavailable=e=>{if(e.data&&e.data.size)REC.chunks.push(e.data)};
  mr.onstop=()=>{clearInterval(REC.timer);stream.getTracks().forEach(t=>t.stop());const blob=new Blob(REC.chunks,{type:(mr.mimeType||mime||'audio/mp4').split(';')[0]});
    const fr=new FileReader();fr.onload=()=>onDone(fr.result,(Date.now()-REC.t0)/1000);fr.readAsDataURL(blob);REC.mr=null};
  mr.start(250);REC.timer=setInterval(()=>{const s=(Date.now()-REC.t0)/1000;onTick&&onTick(s);if(s>=max)recStop()},200)}
function recStop(){try{REC.mr&&REC.mr.state!=='inactive'&&REC.mr.stop()}catch(e){}}
