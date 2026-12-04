
"use strict";
/* ---------- zhuyin (textbook style: right of each character) ---------- */
var ZY={"水":"ㄕㄨㄟˇ","豚":"ㄊㄨㄣˊ","貓":"ㄇㄠ","熊":"ㄒㄩㄥˊ","喜":"ㄒㄧˇ","歡":"ㄏㄨㄢ","隨":"ㄙㄨㄟˊ","時":"ㄕˊ","都":"ㄉㄡ","能":"ㄋㄥˊ","更":"ㄍㄥ","照":"ㄓㄠˋ","學":"ㄒㄩㄝˊ","步":"ㄅㄨˋ","方":"ㄈㄤ","勿":"ㄨˋ","選":"ㄒㄩㄢˇ","擇":"ㄗㄜˊ","朋":"ㄆㄥˊ","友":"ㄧㄡˇ","夥":"ㄏㄨㄛˇ","伴":"ㄅㄢˋ","兔":"ㄊㄨˋ","子":"˙ㄗ","狐":"ㄏㄨˊ","狸":"ㄌㄧˊ","恐":"ㄎㄨㄥˇ","龍":"ㄌㄨㄥˊ","校":"ㄒㄧㄠˋ","起":"ㄑㄧˇ","老":"ㄌㄠˇ","虎":"ㄏㄨˇ","蜜":"ㄇㄧˋ","蜂":"ㄈㄥ","生":"ㄕㄥ","日":"ㄖˋ","划":"ㄏㄨㄚˊ","船":"ㄔㄨㄢˊ","麥":"ㄇㄞˋ","當":"ㄉㄤ","勞":"ㄌㄠˊ","奇":"ㄑㄧˊ","異":"ㄧˋ","恩":"ㄣ","典":"ㄉㄧㄢˇ","洋":"ㄧㄤˊ","基":"ㄐㄧ","者":"ㄓㄜˇ","進":"ㄐㄧㄣˋ","行":"ㄒㄧㄥˊ","曲":"ㄑㄩˇ","布":"ㄅㄨˋ","姆":"ㄇㄨˇ","斯":"ㄙ","搖":"ㄧㄠˊ","籃":"ㄌㄢˊ","降":"ㄐㄧㄤˋ","書":"ㄕㄨ","館":"ㄍㄨㄢˇ","室":"ㄕˋ","準":"ㄓㄨㄣˇ","備":"ㄅㄟˋ","停":"ㄊㄧㄥˊ","止":"ㄓˇ","儲":"ㄔㄨˊ","存":"ㄘㄨㄣˊ","多":"ㄉㄨㄛ","分":"ㄈㄣ","鐘":"ㄓㄨㄥ","無":"ㄨˊ","法":"ㄈㄚˇ","使":"ㄕˇ","克":"ㄎㄜˋ","風":"ㄈㄥ","請":"ㄑㄧㄥˇ","檢":"ㄐㄧㄢˇ","查":"ㄔㄚˊ","權":"ㄑㄩㄢˊ","限":"ㄒㄧㄢˋ","朗":"ㄌㄤˇ","讀":"ㄉㄨˊ","提":"ㄊㄧˊ","示":"ㄕˋ","坐":"ㄗㄨㄛˋ","直":"ㄓˊ","肩":"ㄐㄧㄢ","膀":"ㄅㄤˇ","鬆":"ㄙㄨㄥ","右":"ㄧㄡˋ","其":"ㄑㄧˊ","他":"ㄊㄚ","四":"ㄙˋ","輕":"ㄑㄧㄥ","移":"ㄧˊ","動":"ㄉㄨㄥˋ","力":"ㄌㄧˋ","拉":"ㄌㄚ","啟":"ㄑㄧˇ","自":"ㄗˋ","由":"ㄧㄡˊ","低":"ㄉㄧ","不":"ㄅㄨˋ","同":"ㄊㄨㄥˊ","樣":"ㄧㄤˋ", "先":"ㄒㄧㄢ","發":"ㄈㄚ","拍":"ㄆㄞ","數":"ㄕㄨˇ","句":"ㄐㄩˋ","試":"ㄕˋ","習":"ㄒㄧˊ","練":"ㄌㄧㄢˋ","節":"ㄐㄧㄝˊ","奏":"ㄗㄡˋ","小":"ㄒㄧㄠˇ","鋼":"ㄍㄤ","琴":"ㄑㄧㄣˊ","家":"ㄐㄧㄚ","點":"ㄉㄧㄢˇ","一":"ㄧ","下":"ㄒㄧㄚˋ","開":"ㄎㄞ","始":"ㄕˇ","誰":"ㄕㄟˊ","要":"ㄧㄠˋ","彈":"ㄊㄢˊ",
"聲":"ㄕㄥ","音":"ㄧㄣ","清":"ㄑㄧㄥ","除":"ㄔㄨˊ","紀":"ㄐㄧˋ","錄":"ㄌㄨˋ","認":"ㄖㄣˋ","識":"ㄕˋ","歌":"ㄍㄜ","聽":"ㄊㄧㄥ","換":"ㄏㄨㄢˋ","你":"ㄋㄧˇ","找":"ㄓㄠˇ",
"到":"ㄉㄠˋ","譜":"ㄆㄨˇ","再":"ㄗㄞˋ","試":"ㄕˋ","次":"ㄘˋ","答":"ㄉㄚˊ","案":"ㄢˋ","是":"ㄕˋ","很":"ㄏㄣˇ","棒":"ㄅㄤˋ","關":"ㄍㄨㄢ","完":"ㄨㄢˊ","成":"ㄔㄥˊ",
"紅":"ㄏㄨㄥˊ","橘":"ㄐㄩˊ","黃":"ㄏㄨㄤˊ","綠":"ㄌㄩˋ","淺":"ㄑㄧㄢˇ","藍":"ㄌㄢˊ","紫":"ㄗˇ","色":"ㄙㄜˋ","熱":"ㄖㄜˋ","十":"ㄕˊ","字":"ㄗˋ","包":"ㄅㄠ","瑪":"ㄇㄚˇ",
"麗":"ㄌㄧˋ","有":"ㄧㄡˇ","隻":"ㄓ","羊":"ㄧㄤˊ","快":"ㄎㄨㄞˋ","樂":"ㄌㄜˋ","頌":"ㄙㄨㄥˋ","星":"ㄒㄧㄥ","聖":"ㄕㄥˋ","誕":"ㄉㄢˋ","鈴":"ㄌㄧㄥˊ","倫":"ㄌㄨㄣˊ",
"敦":"ㄉㄨㄣ","鐵":"ㄊㄧㄝˇ","橋":"ㄑㄧㄠˊ","這":"ㄓㄜˋ","個":"˙ㄍㄜ","跟":"ㄍㄣ","著":"˙ㄓㄜ","光":"ㄍㄨㄤ","走":"ㄗㄡˇ","的":"˙ㄉㄜ","看":"ㄎㄢˋ","出":"ㄔㄨ","來":"ㄌㄞˊ",
"好":"ㄏㄠˇ","顏":"ㄧㄢˊ","還":"ㄏㄞˊ","高":"ㄍㄠ","在":"ㄗㄞˋ","兩":"ㄌㄧㄤˇ","黑":"ㄏㄟ","鍵":"ㄐㄧㄢˋ","左":"ㄗㄨㄛˇ","邊":"ㄅㄧㄢ","接":"ㄐㄧㄝ","和":"ㄏㄜˊ","三":"ㄙㄢ",
"後":"ㄏㄡˋ","面":"ㄇㄧㄢˋ","然":"ㄖㄢˊ","又":"ㄧㄡˋ","中":"ㄓㄨㄥ","央":"ㄧㄤ","五":"ㄨˇ","線":"ㄒㄧㄢˋ","第":"ㄉㄧˋ","上":"ㄕㄤˋ","間":"ㄐㄧㄢ","二":"ㄦˋ","真":"ㄓㄣ",
"用":"ㄩㄥˋ","根":"ㄍㄣ","手":"ㄕㄡˇ","指":"ㄓˇ","大":"ㄉㄚˋ","拇":"ㄇㄨˇ","放":"ㄈㄤˋ","叫":"ㄐㄧㄠˋ","位":"ㄨㄟˋ","置":"ㄓˋ","唱":"ㄔㄤˋ","彎":"ㄨㄢ","像":"ㄒㄧㄤˋ",
"拿":"ㄋㄚˊ","球":"ㄑㄧㄡˊ","每":"ㄇㄟˇ","都":"ㄉㄡ","幾":"ㄐㄧˇ","給":"ㄍㄟˇ","人":"ㄖㄣˊ","月":"ㄩㄝˋ","最":"ㄗㄨㄟˋ","適":"ㄕˋ","合":"ㄏㄜˊ","先":"ㄒㄧㄢ","慢":"ㄇㄢˋ",
"地":"ㄉㄧˋ","圖":"ㄊㄨˊ","我":"ㄨㄛˇ","母":"ㄇㄨˇ","把":"ㄅㄚˇ","機":"ㄐㄧ","橫":"ㄏㄥˊ","過":"ㄍㄨㄛˋ","星":"ㄒㄧㄥ","關":"ㄍㄨㄢ","對":"ㄉㄨㄟˋ","了":"˙ㄌㄜ","就":"ㄐㄧㄡˋ"};
Object.assign(ZY,{"返":"ㄈㄢˇ","回":"ㄏㄨㄟˊ","頁":"ㄧㄝˋ","理":"ㄌㄧˇ","主":"ㄓㄨˇ","題":"ㄊㄧˊ","文":"ㄨㄣˊ","穩":"ㄨㄣˇ","定":"ㄉㄧㄥˋ","踏":"ㄊㄚˋ","腳":"ㄐㄧㄠˇ","門":"ㄇㄣˊ","雨":"ㄩˇ","敲":"ㄑㄧㄠ","窗":"ㄔㄨㄤ","散":"ㄙㄢˋ","早":"ㄗㄠˇ","安":"ㄢ","鼓":"ㄍㄨˇ","較":"ㄐㄧㄠˋ","強":"ㄑㄧㄤˊ","巡":"ㄒㄩㄣˊ","遊":"ㄧㄡˊ","靠":"ㄎㄠˋ","岸":"ㄢˋ","隊":"ㄉㄨㄟˋ","長":"ㄔㄤˊ","紙":"ㄓˇ","兵":"ㄅㄧㄥ","頭":"ㄊㄡˊ","圓":"ㄩㄢˊ","舞":"ㄨˇ","轉":"ㄓㄨㄢˇ","圈":"ㄑㄩㄢ","蒲":"ㄆㄨˊ","公":"ㄍㄨㄥ","英":"ㄧㄥ","鞦":"ㄑㄧㄡ","韆":"ㄑㄧㄢ","符":"ㄈㄨˊ","繼":"ㄐㄧˋ","續":"ㄒㄩˋ","雲":"ㄩㄣˊ","朵":"ㄉㄨㄛˇ","飄":"ㄆㄧㄠ","伸":"ㄕㄣ","懶":"ㄌㄢˇ","腰":"ㄧㄠ","池":"ㄔˊ","塘":"ㄊㄤˊ","倒":"ㄉㄠˋ","影":"ㄧㄥˇ","全":"ㄑㄩㄢˊ","空":"ㄎㄨㄥ","心":"ㄒㄧㄣ","沒":"ㄇㄟˊ","桿":"ㄍㄢˇ","裡":"ㄌㄧˇ","山":"ㄕㄢ","谷":"ㄍㄨˇ","燈":"ㄉㄥ","塔":"ㄊㄚˇ","亮":"ㄌㄧㄤˋ","晚":"ㄨㄢˇ","森":"ㄙㄣ","林":"ㄌㄧㄣˊ","箏":"ㄓㄥ","飛":"ㄈㄟ","遠":"ㄩㄢˇ","八":"ㄅㄚ","松":"ㄙㄨㄥ","鼠":"ㄕㄨˇ","咪":"ㄇㄧ","追":"ㄓㄨㄟ","珠":"ㄓㄨ","樓":"ㄌㄡˊ","梯":"ㄊㄧ","屋":"ㄨ","簷":"ㄧㄢˊ","級":"ㄐㄧˊ","與":"ㄩˇ","跳":"ㄊㄧㄠˋ","隔":"ㄍㄜˊ","壁":"ㄅㄧˋ","跨":"ㄎㄨㄚˋ","石":"ㄕˊ","路":"ㄌㄨˋ","青":"ㄑㄧㄥ","蛙":"ㄨㄚ","河":"ㄏㄜˊ","坡":"ㄆㄛ","滑":"ㄏㄨㄚˊ","鳥":"ㄋㄧㄠˇ","枝":"ㄓ","問":"ㄨㄣˋ","前":"ㄑㄧㄢˊ","旋":"ㄒㄩㄢˊ","律":"ㄌㄩˋ","信":"ㄒㄧㄣˋ","傘":"ㄙㄢˇ","話":"ㄏㄨㄚˋ","解":"ㄐㄧㄝˇ","弦":"ㄒㄧㄢˊ","爬":"ㄆㄚˊ","玻":"ㄅㄛ","璃":"ㄌㄧˊ","階":"ㄐㄧㄝ","花":"ㄏㄨㄚ","園":"ㄩㄢˊ","彩":"ㄘㄞˇ","虹":"ㄏㄨㄥˊ","拱":"ㄍㄨㄥˇ","木":"ㄇㄨˋ","馬":"ㄇㄚˇ","附":"ㄈㄨˋ","讓":"ㄖㄤˋ","原":"ㄩㄢˊ","半":"ㄅㄢˋ","短":"ㄉㄨㄢˇ","郵":"ㄧㄡˊ","差":"ㄔㄞ","嘉":"ㄐㄧㄚ","年":"ㄋㄧㄢˊ","華":"ㄏㄨㄚˊ","整":"ㄓㄥˇ","名":"ㄇㄧㄥˊ","物":"ㄨˋ","所":"ㄙㄨㄛˇ","首":"ㄕㄡˇ","雙":"ㄕㄨㄤ","連":"ㄌㄧㄢˊ","派":"ㄆㄞˋ","踢":"ㄊㄧ","躍":"ㄩㄝˋ","煙":"ㄧㄢ","火":"ㄏㄨㄛˇ","謝":"ㄒㄧㄝˋ","幕":"ㄇㄨˋ","太":"ㄊㄞˋ"});
var ZY_PHRASES={"差一":["ㄔㄚ","ㄧˋ"],"隊長":["ㄉㄨㄟˋ","ㄓㄤˇ"],"長音":["ㄔㄤˊ","ㄧㄣ"],"長歌":["ㄔㄤˊ","ㄍㄜ"],"旋轉":["ㄒㄩㄢˊ","ㄓㄨㄢˇ"],"一拍":["ㄧˋ","ㄆㄞ"],"一次":["ㄧˊ","ㄘˋ"],"一個":["ㄧˊ","˙ㄍㄜ"],"音樂":["ㄧㄣ","ㄩㄝˋ"],"快樂":["ㄎㄨㄞˋ","ㄌㄜˋ"],"樂句":["ㄩㄝˋ","ㄐㄩˋ"],"和弦":["ㄏㄜˊ","ㄒㄧㄢˊ"],"彈琴":["ㄊㄢˊ","ㄑㄧㄣˊ"],"彈珠":["ㄉㄢˋ","ㄓㄨ"],"名字":["ㄇㄧㄥˊ","˙ㄗ"]};
Object.assign(ZY,{"房":"ㄈㄤˊ","帶":"ㄉㄞˋ","獎":"ㄐㄧㄤˇ","盃":"ㄅㄟ","會":"ㄏㄨㄟˋ","創":"ㄔㄨㄤˋ","作":"ㄗㄨㄛˋ","復":"ㄈㄨˋ","清":"ㄑㄧㄥ","已":"ㄧˇ","或":"ㄏㄨㄛˋ","程":"ㄔㄥˊ","金":"ㄐㄧㄣ","課":"ㄎㄜˋ","己":"ㄐㄧˇ"});
Object.assign(ZY,{"速":"ㄙㄨˋ","度":"ㄉㄨˋ","休":"ㄒㄧㄡ","器":"ㄑㄧˋ","預":"ㄩˋ"});
ZY["播"]="ㄅㄛ";
Object.assign(ZY,{"探":"ㄊㄢˋ","險":"ㄒㄧㄢˇ","比":"ㄅㄧˇ","等":"ㄉㄥˇ","玩":"ㄨㄢˊ","可":"ㄎㄜˇ","以":"ㄧˇ"});
ZY["半"]="ㄅㄢˋ";
function zyHTML(s){var o="";for(var i=0;i<s.length;i++){var c=s[i],z=ZY[c],pair=ZY_PHRASES[s.slice(i,i+2)],prior=ZY_PHRASES[s.slice(Math.max(0,i-1),i+1)];if(pair)z=pair[0];else if(i&&prior)z=prior[1];if(!z){o+=c==="<"?"&lt;":c;continue;}
  var light=z[0]==="˙",body=light?z.slice(1):z,tone="",last=body[body.length-1];if("ˊˇˋ".indexOf(last)>=0){tone=last;body=body.slice(0,-1);}
  o+='<span class="zc">'+c+'<span class="zyb"><span class="zys">'+(light?'<span class="zyl">˙</span>':'')+body.split("").map(function(x){return"<span>"+x+"</span>";}).join("")+'</span>'+(tone?'<span class="zyt">'+tone+'</span>':'')+'</span></span>';}
  return o;}
function T(en,zh){return '<span class="zh">'+zyHTML(zh)+'</span><span class="en">'+en+'</span>';}
function $(id){return document.getElementById(id);}
/* spoken language: "both" | "en" | "zh" (on-screen text stays bilingual) */
var LANG="zh";try{LANG=localStorage.getItem("ka-piano-lang")||"zh";}catch(e){} if(!["both","en","zh"].includes(LANG))LANG="zh";
var LANGS={both:"<i class=art-speaker></i> EN + 中文",en:"<i class=art-speaker></i> English",zh:"<i class=art-speaker></i> 中文"};ZY["文"]="ㄨㄣˊ";
function langLabel(){document.querySelectorAll(".langBtn").forEach(function(b){b.innerHTML=LANGS[LANG].replace(/中文/g,zyHTML("中文"));});}
function say(en,zh,onEnd){try{if(KAKit.muted()||!window.KAVoice)return onEnd&&onEnd();var p=[];if(en&&LANG!=="zh")p.push([en,"en-US"]);if(zh&&LANG!=="en")p.push([zh,"zh-TW"]);if(!p.length)return onEnd&&onEnd();KAVoice.sayParts(p,{onEnd:onEnd});}catch(e){onEnd&&onEnd();}}
function hush(){try{KAVoice.stop();}catch(e){}}

/* ---------- notes ---------- */
var NOTES=["C","D","E","F","G","A","B","c"];            // c = high C
var SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11,c:12,"C#":1,"D#":3,"F#":6,"G#":8,"A#":10};
var COL={C:"#ff6b6b",D:"#ff922b",E:"#ffd43b",F:"#51cf66",G:"#66d9e8",A:"#4c6ef5",B:"#cc5de8",c:"#ff6b6b","A#":"#b784e8"};
var CNAME={C:["red","紅色"],D:["orange","橘色"],E:["yellow","黃色"],F:["green","綠色"],G:["light blue","淺藍色"],A:["blue","藍色"],B:["purple","紫色"],c:["high red","高音紅色"]};
function label(n){return n==="c"?"C↑":n==="A#"?"B♭":n;}
function freq(n){return 261.63*Math.pow(2,SEMI[n]/12);}

/* ---------- piano sound + menu music (Web Audio) ---------- */
/* Audio rules (v3.17, after the iPhone tests and the ChatGPT + Gemini review):
   - navigator.audioSession "playback" (keys sound with the silent switch on) is set ONCE, at the first tap;
   - the context is only resumed from real taps (kit.js wakes it on every touch release); no timers ever rebuild it;
   - the voice never touches the audio session, and key presses never stop the voice. */
var playbackSet=false;function playbackSession(){if(playbackSet)return;playbackSet=true;try{if(navigator.audioSession)navigator.audioSession.type="playback";}catch(e){}}
function keysAudio(fromTap){if(fromTap)playbackSession();try{return KAKit.ac();}catch(e){return null;}}
["pointerup","touchend","click","keydown"].forEach(function(ev){document.addEventListener(ev,function(e){if(e.isTrusted!==false)keysAudio(true);},true);});
var musicOn=false,musicT=null, audioNodes=new Set(), timers=new Set(); function schedule(fn,ms){var id=setTimeout(function(){timers.delete(id);fn();},ms);timers.add(id);return id;} var rec=null,recRequest=0,recordings={};function stopMission(){stopMetro();document.querySelectorAll(".noteTrail").forEach(e=>e.remove());recRequest++;stopRecording();var player=$("recordAudio");if(player)player.pause();timers.forEach(clearTimeout);timers.clear();audioNodes.forEach(function(o){try{o.stop();}catch(e){}});audioNodes.clear();hush();glow([]);Object.values(KEYS).forEach(function(k){k.classList.remove("down","ok","bad");});P=null;}
function tone(n,when,dur,vol,release){try{if(KAKit.muted())return;var ac=KAKit.ac();if(!ac)return;
  // not running yet (iPhone: the context wakes on touch release): play once it is awake, if that is within 0.5 s
  if(ac.state!=="running"){var asked=performance.now(),m=P;KAKit.acReady().then(function(a){if(a&&P===m&&performance.now()-asked<500)tone(n,when,dur,vol,release);});return;}
  var tail=release===undefined?.9:release,t=ac.currentTime+(when||0),f=freq(n),g=ac.createGain(),lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3200;
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.45,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+(dur||0.6)+tail);
  g.connect(lp);lp.connect(ac.destination);if(rec&&rec.dest&&rec.recorder.state==="recording")lp.connect(rec.dest);
  [[1,"triangle",1],[2,"sine",.35],[3,"sine",.12]].forEach(function(h){var o=ac.createOscillator(),gg=ac.createGain();o.type=h[1];o.frequency.value=f*h[0];gg.gain.value=h[2];o.connect(gg);gg.connect(g);audioNodes.add(o);o.onended=function(){audioNodes.delete(o);};o.start(t);o.stop(t+(dur||0.6)+tail+.05);});
}catch(e){}}
var THEME="C:1 E:1 G:1 c:2 G:1 A:1 G:1 E:2 F:1 E:1 D:1 C:3".split(" ");
function music(on){musicOn=on;clearTimeout(musicT);if(!on)return;var i=0;
  (function step(){if(!musicOn)return;var p=THEME[i%THEME.length].split(":");tone(p[0],0,0.4,0.16);if(i%4===0)tone(i%8===0?"C":"F",0,1.2,0.08);i++;musicT=setTimeout(step,p[1]*300);})();}

/* ---------- songs (public-domain tunes; number = beats) ---------- */
var SONGS={
 hcb:"E D C2 E D C2 C.5 C.5 C.5 C.5 D.5 D.5 D.5 D.5 E D C2",
 mary:"E D C D E E E2 D D D2 E G G2 E D C D E E E E D D E D C4",
 ode:"E E F G G F E D C C D E E1.5 D.5 D2 E E F G G F E D C C D E D1.5 C.5 C2",
 twinkle:"C C G G A A G2 F F E E D D C2 G G F F E E D2 G G F F E E D2 C C G G A A G2 F F E E D D C2",
 jingle:"E E E2 E E E2 E G C1.5 D.5 E4 F F F1.5 F.5 F E E E.5 E.5 E D D E D2 G2",
 london:"G1.5 A.5 G F E F G2 D E F2 E F G2 G1.5 A.5 G F E F G2 D2 G E C2"
};
Object.assign(SONGS,{tiger:"C D E C C D E C E F G2 E F G2 G.5 A.5 G.5 F.5 E C G.5 A.5 G.5 F.5 E C C G C2 C G C2",bee:"G E E2 F D D2 C D E F G G G2 G E E2 F D D2 C E G G C4 D D D D D E F2 E E E E E F G2 G E E2 F D D2 C E G G C4",birthday:"C.5 C.5 D C F E2 C.5 C.5 D C G F2 C.5 C.5 c A F E D2 A#.5 A#.5 A F G F2",row:"C2 C2 C D E2 E D E F G4 c.5 c.5 c.5 G.5 G.5 G.5 E.5 E.5 E.5 C.5 C.5 C.5 G F E D C4",farm:"F F F C D D C2 A A G G F2 C F F F C D D C2 A A G G F2 C C F F F C C F F F F F F F F F F F C D D C2 A A G G F4",grace:"C F2 A.5 F.5 A2 G F2 D C2 C F2 A.5 F.5 A2 G c4 A c.5 A.5 F2 C D.5 F.5 F D C2 C F2 A.5 F.5 A2 G F4",clair:"C C C D E2 D2 C E D D C4 C C C D E2 D2 C E D D C4",yankee:"F F G A F A G C F F G A F E C2 F F G A A G F E C F E G F F2",saints:"C E F G4 C E F G4 C E F G2 E2 C2 E2 D4 E E D C4 C E G G F4 F E F G2 E2 C2 D2 C4",lullaby:"E E G2 E E G2 E G c B A A G2 D E F2 D D E F2 D F B A G B c4"});function parse(s){return s.split(" ").map(function(t){var m=t.match(/^([A-Gc]#?)([\d.]*)$/);return{n:m[1],d:m[2]?+m[2]:1};});}

/* ---------- missions ---------- */
var M=[
 {id:"m1",kind:"drill",set:"CDE",fresh:"CDE",ic:"<i class=art-piano></i>",en:"Meet C D E",zh:"認識 C D E",
  tip:["On a real piano, find Middle C: the white key just left of the two black keys in the middle.","在真的鋼琴上，找到中間兩個黑鍵左邊的 C。"]},
 {id:"m2",kind:"song",song:"hcb",ic:"<i class=art-bun></i>",en:"Hot Cross Buns",zh:"熱十字包",
  tip:["Play it with three fingers: thumb on C, finger 2 on D, finger 3 on E.","用三根手指彈：大拇指放在 C。"]},
 {id:"m3",kind:"drill",set:"CDEFG",fresh:"FG",ic:"<i class=art-piano></i>",en:"Meet F G",zh:"認識 F G",
  tip:["Put one finger on each key C D E F G. That is called C position.","五根手指放在 C D E F G，這叫 C 位置。"]},
 {id:"m4",kind:"song",song:"mary",ic:"<i class=art-lamb></i>",en:"Mary Had a Little Lamb",zh:"瑪麗有隻小羊",
  tip:["Sing the song while you play. It helps your ears learn the notes.","一邊彈一邊唱。"]},
 {id:"m5",kind:"song",song:"ode",ic:"<i class=art-notes></i>",en:"Ode to Joy",zh:"快樂頌",
  tip:["Keep your fingers curved, like holding a small ball.","手指彎彎的，像拿著小球。"]},
 {id:"m6",kind:"drill",set:"CDEFGABc",fresh:"ABc",ic:"<i class=art-piano></i>",en:"Meet A B C",zh:"認識 A B C",
  tip:["Every C sits just left of two black keys. How many Cs can you find on a real piano?","每個 C 都在兩個黑鍵左邊。你找到幾個？"]},
 {id:"m7",kind:"song",song:"twinkle",ic:"<i class=art-star></i>",en:"Twinkle Twinkle",zh:"小星星",
  tip:["Play Twinkle Twinkle for someone at home!","彈小星星給家人聽！"]},
 {id:"m8",kind:"song",song:"jingle",ic:"<i class=art-bell></i>",en:"Jingle Bells",zh:"聖誕鈴聲",
  tip:["It's December: play Jingle Bells for the family!","十二月最適合彈聖誕鈴聲！"]},
 {id:"m9",kind:"song",song:"london",ic:"<i class=art-bridge></i>",en:"London Bridge",zh:"倫敦鐵橋",
  tip:["Play it slowly first, then a little faster.","先慢慢彈，再彈快一點。"]}
];
