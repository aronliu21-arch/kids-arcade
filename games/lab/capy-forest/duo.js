/* Two-player mini-games for Capybara Blossom Forest: 猜拳, 鬼臉 funny faces, 跳舞 dance battle, 圈叉 tic-tac-toe,
   一起抓 catch together, 夜市 night market (team games) and 拍照 photo booth.
   Needs THREE, CAPY_MODEL (capy-model.js) and KAKit (kit.js). Host page:
     CapyDuo.init({R, me, coats, names, send, speak, note, onClose})  each time two players are joined
       R renderer · me 0 or 1 · coats [[main,soft],[main,soft]] for player 0 and 1 · send(obj) reliable, in order, once
       speak(zh) Mandarin voice · note(freq,seconds,volume) must obey mute
       onPrize(n) optional: 地瓜球 won (8), given away (-1) or received (1), if the host wants to keep count
       names [{zh,en,color},{...}] optional, for player 0 and 1
     CapyDuo.receive(obj)  every object from the other player that has duo:1
     CapyDuo.menu()        open the list of games
     CapyDuo.left()        the other player disconnected
     CapyDuo.invite(id)    invite straight to one game: rps face dance ttt chase market photo
     CapyDuo.album()       show this device's photo album; works without a second player
     CapyDuo.isOpen()      while true the host skips its own step/render, movement keys and tune
   Messages: {duo:1,t,s,n,...}  s = session number, n = which game in the session (rematch adds 1).
     inv g · yes · no · bye · ag (again) · sh (share a 地瓜球) · and per game: p (猜拳 pick), f/d/c (face change/done/copied), sp/h/end (dance), x (tic-tac-toe), mv/got (一起抓: positions about 7 times a second, caught),
     k/give/no/back/tell (夜市: tray, served, wrong order, send back, show orders), ph/bg/snap (拍照: my look, place, take it) */
(function(){
"use strict";
var O=null,ui=null,open=false,mode="",sid=0,num=0,game=null,G=null,pend=null,inv=null,joined=null,ag={},out={},shared=0,carry={},timers=[],early=[];
/* Players. A slot is a player's number in the room (0, 1, 2), the same on every device. pl = the slots in this game, N = how many.
   On screen i = 0 is always me; the others follow in slot order. Every message carries the sender's slot in u. */
var pl=[0,1],N=2,me=0;
function party(l){pl=l.slice().sort();N=pl.length;me=Math.max(0,pl.indexOf(O.me));seats()}
function here(){var l=O.who?O.who().slice().sort():[0,1];return l.indexOf(O.me)<0?l.concat(O.me).sort():l}
function loc(u){var k=pl.indexOf(u);return k<0?-1:(k-me+N)%N}
function slot(i){return pl[(me+i)%N]}
function all(f){for(var i=0;i<N;i++)f(i)}
function every(f){for(var i=0;i<N;i++)if(!f(i))return false;return true}
function fr(i){var n=O.names&&O.names[slot(i)];return N<3||!n||!n.en?"Your friend":n.en}
function frs(){return N<3?"your friend":"your friends"}
var ZY={一:"ㄧˋ",起:"ㄑㄧˇ",玩:"ㄨㄢˊ",猜:"ㄘㄞ",拳:"ㄑㄩㄢˊ",鬼:"ㄍㄨㄟˇ",臉:"ㄌㄧㄢˇ",跳:"ㄊㄧㄠˋ",舞:"ㄨˇ",圈:"ㄑㄩㄢ",叉:"ㄔㄚ",離:"ㄌㄧˊ",始:"ㄕˇ",家:"ㄐㄧㄚ",隨:"ㄙㄨㄟˊ",便:"ㄅㄧㄢˋ",累:"ㄌㄟˋ",果:"ㄍㄨㄛˇ",找:"ㄓㄠˇ",每:"ㄇㄟˇ",開:"ㄎㄞ",朋:"ㄆㄥˊ",友:"ㄧㄡˇ",想:"ㄒㄧㄤˇ",好:"ㄏㄠˇ",不:"ㄅㄨˊ",要:"ㄧㄠˋ",等:"ㄉㄥˇ",在:"ㄗㄞˋ",忙:"ㄇㄤˊ",走:"ㄗㄡˇ",了:"ㄌㄜ˙",石:"ㄕˊ",頭:"ㄊㄡ˙",剪:"ㄐㄧㄢˇ",刀:"ㄉㄠ",布:"ㄅㄨˋ",選:"ㄒㄩㄢˇ",個:"ㄍㄜ˙",你:"ㄋㄧˇ",們:"ㄇㄣ˙",贏:"ㄧㄥˊ",平:"ㄆㄧㄥˊ",手:"ㄕㄡˇ",再:"ㄗㄞˋ",換:"ㄏㄨㄢˋ",遊:"ㄧㄡˊ",戲:"ㄒㄧˋ",做:"ㄗㄨㄛˋ",看:"ㄎㄢˋ",記:"ㄐㄧˋ",住:"ㄓㄨˋ",學:"ㄒㄩㄝˊ",的:"ㄉㄜ˙",樣:"ㄧㄤˋ",差:"ㄔㄚ",點:"ㄉㄧㄢˇ",對:"ㄉㄨㄟˋ",眼:"ㄧㄢˇ",大:"ㄉㄚˋ",瞇:"ㄇㄧ",眨:"ㄓㄚˇ",吐:"ㄊㄨˇ",舌:"ㄕㄜˊ",親:"ㄑㄧㄣ",笑:"ㄒㄧㄠˋ",鼓:"ㄍㄨˇ",豎:"ㄕㄨˋ",耳:"ㄦˇ",垂:"ㄔㄨㄟˊ",轉:"ㄓㄨㄢˇ",橘:"ㄐㄩˊ",子:"ㄗ˙",慢:"ㄇㄢˋ",快:"ㄎㄨㄞˋ",速:"ㄙㄨˋ",度:"ㄉㄨˋ",扭:"ㄋㄧㄡˇ",跟:"ㄍㄣ",著:"ㄓㄜ˙",拍:"ㄆㄞ",地:"ㄉㄧˋ",瓜:"ㄍㄨㄚ",球:"ㄑㄧㄡˊ",分:"ㄈㄣ",吃:"ㄔ",包:"ㄅㄠ",抓:"ㄓㄨㄚ",從:"ㄘㄨㄥˊ",兩:"ㄌㄧㄤˇ",邊:"ㄅㄧㄢ",圍:"ㄨㄟˊ",夜:"ㄧㄝˋ",市:"ㄕˋ",照:"ㄓㄠˋ",相:"ㄒㄧㄤˋ",簿:"ㄅㄨˋ",煮:"ㄓㄨˇ",客:"ㄎㄜˋ",人:"ㄖㄣˊ",給:"ㄍㄟˇ",告:"ㄍㄠˋ",訴:"ㄙㄨˋ",退:"ㄊㄨㄟˋ",回:"ㄏㄨㄟˊ",重:"ㄔㄨㄥˊ",奶:"ㄋㄞˇ",茶:"ㄔㄚˊ",草:"ㄘㄠˇ",莓:"ㄇㄟˊ",抹:"ㄇㄛˇ",賣:"ㄇㄞˋ",完:"ㄨㄢˊ",姿:"ㄗ",勢:"ㄕˋ",表:"ㄅㄧㄠˇ",情:"ㄑㄧㄥˊ",打:"ㄉㄚˇ",扮:"ㄅㄢˋ",背:"ㄅㄟˋ",景:"ㄐㄧㄥˇ",站:"ㄓㄢˋ",坐:"ㄗㄨㄛˋ",高:"ㄍㄠ",趴:"ㄆㄚ",下:"ㄒㄧㄚˋ",抱:"ㄅㄠˋ",身:"ㄕㄣ",倒:"ㄉㄠˋ",立:"ㄌㄧˋ",揮:"ㄏㄨㄟ",常:"ㄔㄤˊ",沒:"ㄇㄟˊ",有:"ㄧㄡˇ",皇:"ㄏㄨㄤˊ",冠:"ㄍㄨㄢ",墨:"ㄇㄛˋ",鏡:"ㄐㄧㄥˋ",花:"ㄏㄨㄚ",朵:"ㄉㄨㄛˇ",帽:"ㄇㄠˋ",蝴:"ㄏㄨˊ",蝶:"ㄉㄧㄝˊ",結:"ㄐㄧㄝˊ",巾:"ㄐㄧㄣ",櫻:"ㄧㄥ",雪:"ㄒㄩㄝˇ",海:"ㄏㄞˇ",空:"ㄎㄨㄥ",彩:"ㄘㄞˇ",虹:"ㄏㄨㄥˊ",還:"ㄏㄞˊ",張:"ㄓㄤ",二:"ㄦˋ",三:"ㄙㄢ",關:"ㄍㄨㄢ",片:"ㄆㄧㄢˋ",什:"ㄕㄣˊ",麼:"ㄇㄜ˙",謝:"ㄒㄧㄝˋ",珍:"ㄓㄣ",珠:"ㄓㄨ",棒:"ㄅㄤˋ",太:"ㄊㄞˋ",連:"ㄌㄧㄢˊ",線:"ㄒㄧㄢˋ",幫:"ㄅㄤ",顆:"ㄎㄜ",星:"ㄒㄧㄥ",拿:"ㄋㄚˊ",到:"ㄉㄠˋ",都:"ㄉㄡ",來:"ㄌㄞˊ",哈:"ㄏㄚ",準:"ㄓㄨㄣˇ",備:"ㄅㄟˋ"};
var missing={};
function zy(s){return '<span class="z">'+s.split("").map(function(c,i){var p=ZY[c],nx=s[i+1];if(c==="一"&&(nx==="個"||nx==="樣"))p="ㄧˊ";if(c==="一"&&nx==="二")p="ㄧ";if(c==="轉"&&nx==="圈")p="ㄓㄨㄢˋ";if(!p){if(/[\u4e00-\u9fff]/.test(c))missing[c]=1;return c}var m=p.match(/[ˊˇˋ˙]/),t=m?m[0]:"",b=p.replace(/[ˊˇˋ˙]/,"");
 return '<span class="ch">'+c+'<span class="y">'+(t==="˙"?"<i>˙</i>":"")+b.split("").map(function(x){return "<i>"+x+"</i>"}).join("")+'</span><span class="t">'+(t==="˙"?"":t)+"</span></span>"}).join("")+"</span>"}
function lab(zh,en){return zy(zh)+"<small>"+en+"</small>"}
function later(ms,fn){var g=G;timers.push(setTimeout(function(){if(open&&g===G)fn()},ms))}
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function send(t,o){var m={duo:1,t:t,s:sid,n:num,u:O.me};for(var k in o)m[k]=o[k];try{O.send(m)}catch(e){}}
function sfx(n){try{KAKit.sfx(n)}catch(e){}}
function note(f,d,v){try{O.note&&O.note(f,d,v)}catch(e){}}

/* ---------- screen ---------- */
var CSS=`
#duo{position:fixed;inset:0;z-index:30;font-family:system-ui,"PingFang TC",sans-serif;color:#4a3a5a;touch-action:none;display:none}
body.duo-on #duo{display:block}
body.duo-on #top,body.duo-on #bar,body.duo-on #joy,body.duo-on #hint,body.duo-on #say,body.duo-on #toast,body.duo-on #dof,body.duo-on #pick,body.duo-on #list{display:none!important}
:is(#duo,#duAlb) .z{display:inline-flex;align-items:center;justify-content:center;font-weight:800;line-height:1.1;white-space:nowrap}
:is(#duo,#duAlb) .ch{display:inline-flex;align-items:center}
:is(#duo,#duAlb) .y{display:inline-flex;flex-direction:column;align-items:center;font-size:.36em;line-height:1.02;font-weight:700;margin-left:1px}
:is(#duo,#duAlb) .y i{font-style:normal}
:is(#duo,#duAlb) .t{font-size:.42em;font-weight:800;width:.6em}
:is(#duo,#duAlb) small{font-size:10px;font-weight:700;line-height:1.1;white-space:nowrap}
:is(#duo,#duAlb) button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 6px;min-width:48px;min-height:48px;border-radius:18px;background:#fffffff0;box-shadow:0 3px 0 #e7a9c9;font-size:18px}
#duo button:active{transform:translateY(2px)}
#duo button.on{background:#ffd6ea;outline:3px solid #ff6fb0}
#duo button.pink,#duAlb button.pink{background:#ff8fc2;color:#fff;box-shadow:0 3px 0 #d96aa0;padding:2px 20px;font-size:20px}
#duo button[disabled],#duAlb button[disabled]{opacity:.4}
#duTop{position:absolute;left:8px;right:8px;top:calc(6px + env(safe-area-inset-top));display:flex;justify-content:space-between;align-items:flex-start;gap:6px}
#duTop button{border-radius:999px;font-size:16px;padding:2px 12px}
#duMsg{background:#fffffff0;border-radius:18px;padding:4px 16px;min-height:48px;font-size:21px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 2px 8px #7a5a9a33}
#duMsg:empty{visibility:hidden}
#duMsg small{font-size:12px}
#duR:not(:empty){min-width:48px}
#duPan{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:8px}
.duTag{position:absolute;transform:translate(-50%,-100%);background:#fffffff0;border-radius:14px;padding:2px 10px;font-size:15px;font-weight:800;display:flex;flex-direction:column;align-items:center;white-space:nowrap;pointer-events:none}
.duTag.me{background:#4a8fe0;color:#fff}
.duTag b{font-size:22px;line-height:1.1}
.row{display:flex;flex-wrap:wrap;max-width:96vw;gap:8px;justify-content:center;align-items:center}
.games{display:grid;grid-template-columns:repeat(4,132px);gap:10px}
#duo .games button{min-height:84px;font-size:26px}#duo .games small{font-size:12px}
#duo .hand{width:112px;height:112px;font-size:18px}.hand svg{width:58px;height:58px}
.faces{display:grid;grid-template-columns:repeat(4,82px);gap:6px}
#duo .faces button{min-height:52px;font-size:18px}
.f1{border-bottom:4px solid #8fc3ff!important}.f2{border-bottom:4px solid #ff9fc8!important}.f3{border-bottom:4px solid #8fd6a8!important}
#lane{position:relative;width:min(94vw,620px);height:58px;border-radius:30px;background:#ffffffcc;overflow:hidden}
#ring{position:absolute;left:14px;top:4px;width:50px;height:50px;border-radius:50%;border:4px solid #4a3a5a}
#ring.hit{background:#fff3a8;border-color:#ff6fb0}
.nt{position:absolute;left:0;top:8px;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
.nt svg{width:26px;height:26px}.nt.got{opacity:0}
.c0{background:#ff7fb4}.c1{background:#4a9bee}.c2{background:#45ad78}
#duo .pad{width:104px;height:84px;color:#fff;box-shadow:0 4px 0 #0002;font-size:19px}#duo .pad.c0{background:#ff7fb4}#duo .pad.c1{background:#4a9bee}#duo .pad.c2{background:#45ad78}.pad svg{width:30px;height:30px}.pl{display:flex;flex-direction:column;align-items:center}
#brd{display:grid;grid-template:repeat(3,minmax(0,1fr))/repeat(3,minmax(0,1fr));gap:6px;background:#f3b3d2;padding:6px;border-radius:20px;width:var(--b);height:var(--b)}
#duo #brd button{border-radius:12px;box-shadow:none;background:#fff;min-width:0;min-height:0;padding:0;transform:none}
#duo #brd button.win{background:#fff0a0}#duo #brd button.tip{background:#d8f5e2;outline:3px dashed #45ad78}
#brd.q4{grid-template:repeat(4,minmax(0,1fr))/repeat(4,minmax(0,1fr));gap:5px}#brd svg{width:76%;height:76%}
#stars{display:flex;gap:2px}#stars svg{width:26px;height:26px}
.duBub{position:absolute!important;transform:translate(-50%,-100%)!important;min-width:76px!important;font-size:22px!important;font-weight:800;gap:2px;border:3px solid #ffc9df!important}
.duBub.can{border-color:#35b56a!important;background:#eafff1!important}.duBub.bad{background:#ffd9d9!important}.duBub svg{width:32px;height:32px}.duBub .row{gap:3px}
#tray{min-width:250px;height:62px;border-radius:18px;background:#fff6e6;border:4px solid #d99a5a;display:flex;align-items:center;justify-content:center;gap:5px;padding:0 12px;color:#a07850}
#tray svg{width:42px;height:42px}#tray.go{border-color:#35b56a}#tray .raw{animation:duFry 1.3s linear forwards}@keyframes duFry{0%{filter:saturate(.25) brightness(1.35);transform:translateY(-14px)}15%{transform:none}30%{transform:rotate(8deg)}50%{transform:rotate(-8deg)}70%{transform:rotate(8deg)}100%{filter:none}}
.cook{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:96vw}#duo .cook button{width:84px;font-size:16px}.cook svg{width:34px;height:34px}
.tabs{display:flex;gap:6px}#duo .tabs button{font-size:16px;min-width:64px}
.opts{display:grid;grid-template-columns:repeat(8,82px);gap:6px;justify-content:center}#duo .opts button{font-size:17px;min-height:52px}
#cd{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font:900 150px system-ui;color:#fff;text-shadow:0 4px 0 #ff6fb0,0 0 24px #0005;pointer-events:none}
#flash{position:absolute;inset:0;background:#fff;pointer-events:none;animation:duFl .7s forwards}@keyframes duFl{to{opacity:0}}
#duAlb{position:fixed;inset:0;z-index:40;background:#4a3a5af0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:system-ui,"PingFang TC",sans-serif;color:#4a3a5a}
#duAlb img{max-width:92vw;max-height:calc(100vh - 100px);border-radius:8px;box-shadow:0 6px 30px #0006}#duAlb p{color:#fff;font-size:22px;margin:0;display:flex;flex-direction:column;align-items:center}
#duMsg{min-width:0;flex:0 1 auto}#duTag{flex:none}
@media (max-width:620px){.duBub{min-width:66px!important;padding:2px!important}.cook,.side .cook{max-width:290px}.opts{grid-template-columns:repeat(4,86px)}#duo .tabs button{min-width:58px;padding:2px 4px}.games{grid-template-columns:repeat(2,140px)}#duo .games button{min-height:74px}.games button:nth-child(7){grid-column:1/3}#duo .hand{width:104px;height:104px}#duTop button{font-size:14px;padding:2px 8px}#duMsg{font-size:16px;padding:4px 8px}#duMsg small{font-size:11px;white-space:normal;line-height:1.15;overflow-wrap:normal}#duTag{font-size:17px!important;padding:4px 8px!important}}
@media (max-height:430px){.side .cook{max-width:256px}.side .opts{grid-template-columns:repeat(4,78px)}#duo .side .opts button{font-size:15px}#tray{height:48px;min-width:200px}#tray svg{width:32px;height:32px}#duo .cook button{min-height:52px;width:78px}.cook svg{width:26px;height:26px}.duBub svg{width:24px;height:24px}.duBub{font-size:18px!important}#duPan{gap:5px!important}.games{grid-template-columns:repeat(4,120px);gap:6px}.games button:nth-child(7){grid-column:auto}#duo .games button{min-height:56px;font-size:20px}
 #duMsg{font-size:17px;padding:2px 12px}#duo .hand{width:92px;height:84px}.hand svg{width:42px;height:42px}
 #duPan.side{left:auto;right:8px;transform:none}.faces{grid-template-columns:repeat(4,72px)}#duo .faces button{min-height:50px;font-size:16px}
 #lane{height:50px;width:min(94vw,520px)}#ring{width:42px;height:42px;left:18px}.nt{top:7px;width:36px;height:36px}#duo .pad{width:112px;height:56px;flex-direction:row;gap:6px}.duTag{font-size:12px}.duTag b{font-size:17px}}`;
function svg(p,o){return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" '+(o||"")+">"+p+"</svg>"}
var SK="#ffe0c4",LN='stroke="#6b4650" stroke-width="2.4"';
function fing(x,y,h,r){return '<rect x="'+x+'" y="'+y+'" width="8" height="'+h+'" rx="4" fill="'+SK+'" '+LN+(r?' transform="rotate('+r+" "+(x+4)+" "+(y+h)+')"':"")+"/>"}
var HAND=[ /* rock, scissors, paper */
 '<rect x="9" y="17" width="31" height="25" rx="11" fill="'+SK+'" '+LN+'/>'+[10,17.5,25,32.5].map(function(x){return fing(x-.5,13,14)}).join("")+'<rect x="7" y="25" width="19" height="9" rx="4.5" fill="'+SK+'" '+LN+"/>",
 fing(15,4,26,-13)+fing(25,4,26,13)+'<rect x="11" y="23" width="26" height="21" rx="9" fill="'+SK+'" '+LN+'/>'+fing(28,25,11)+fing(21,25,11)+'<rect x="10" y="30" width="16" height="8" rx="4" fill="'+SK+'" '+LN+"/>",
 fing(9,10,24,-12)+fing(16.5,4,28,-3)+fing(24.5,4,28,3)+fing(32,9,24,12)+fing(3,24,17,-48)+'<rect x="10" y="23" width="28" height="21" rx="10" fill="'+SK+'" '+LN+"/>"];
function hand(i){return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">'+HAND[i]+"</svg>"}
var MOVE=[svg('<path d="M6 24h36M13 16l-8 8 8 8M35 16l8 8-8 8"/>'),svg('<path d="M24 42V8M12 20L24 7l12 13"/>'),svg('<path d="M39 24a15 15 0 1 1-5-11M35 4v10H25"/>')];
var MARK=['<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="17" fill="#ff9f2e" stroke="#c8701a" stroke-width="2"/><path d="M24 12c0-6 5-9 11-8-1 6-5 9-11 8z" fill="#5fb86a"/><circle cx="18" cy="22" r="4" fill="#ffc67a"/></svg>',
 '<svg viewBox="0 0 48 48"><g fill="#ff9fc8" stroke="#d9568f" stroke-width="1.6">'+[0,72,144,216,288].map(function(a){return '<ellipse cx="24" cy="13" rx="8.5" ry="11" transform="rotate('+a+' 24 24)"/>'}).join("")+'</g><circle cx="24" cy="24" r="5" fill="#ffd95a"/></svg>',
 '<svg viewBox="0 0 48 48"><path d="M24 26q1 10 6 17" fill="none" stroke="#3a8a50" stroke-width="3.5" stroke-linecap="round"/><g fill="#5fc27a" stroke="#3a8a50" stroke-width="1.6"><circle cx="24" cy="14" r="9"/><circle cx="14" cy="25" r="9"/><circle cx="34" cy="25" r="9"/></g></svg>'];
function star(on){return '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="'+(on?"#ffc93c":"#ffffffb0")+'" stroke="#d99a1c" stroke-width="1.2"/></svg>'}
function el(id){return document.getElementById(id)}
function build(){if(ui)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
 ui=document.createElement("div");ui.id="duo";ui.innerHTML='<div class="duTag me" id="tg0"></div><div class="duTag" id="tg1"></div><div class="duTag" id="tg2"></div><div id="duTop"><button id="duX">'+lab("離開","Leave")+'</button><div id="duMsg"></div><div id="duR"></div></div><div id="duPan"></div>';
 document.body.appendChild(ui);el("duX").onclick=function(){sfx("tap");quit()};
 addEventListener("resize",function(){if(open)layout()});
 /* keyboard: 1-9 press the panel's buttons in order; nothing reaches the forest while a game is open */
 addEventListener("keydown",function(e){if(!open)return;e.stopImmediatePropagation();if(e.repeat)return;var n=+e.key;if(n>0){var b=el("duPan").querySelectorAll("button")[n-1];if(b&&!b.disabled)tap(b)}else if(e.key==="Escape")quit();else if(G&&G.key)G.key(e.key.toLowerCase(),1)},true);
 addEventListener("keyup",function(e){if(open&&G&&G.key)G.key(e.key.toLowerCase(),0)});
 var held=null;ui.addEventListener("pointerdown",function(e){if(!G||!G.point||e.target.closest("button"))return;held=e.pointerId;G.point(e.clientX,e.clientY)});
 ui.addEventListener("pointermove",function(e){if(G&&G.point&&e.pointerId===held)G.point(e.clientX,e.clientY)});
 ["pointerup","pointercancel"].forEach(function(n){ui.addEventListener(n,function(e){if(e.pointerId===held)held=null})})}
function tap(b){if(b.onpointerdown)b.onpointerdown({preventDefault:function(){}});else b.click()}
function msg(zh,en,quiet){el("duMsg").innerHTML=zh?lab(zh,en):"";if(zh&&!quiet)try{O.speak(zh)}catch(e){}}
function panel(html,side){var p=el("duPan");p.className=side?"side":"";p.innerHTML=html;layout()}
function on(sel,fn){[].forEach.call(el("duPan").querySelectorAll(sel),function(b,i){b.onclick=function(){fn(i,b)}})}
function tag(i,extra){var m=O&&O.names&&O.names[slot(i)],t=el("tg"+i);t.style.border=m&&m.color?"3px solid "+m.color:"";t.innerHTML=(i?lab(m&&m.zh||"朋友",m&&m.en||"Friend"):lab("你",m&&m.en||"You"))+(extra===undefined?"":"<b>"+extra+"</b>")}
function tags(a){all(function(i){tag(i,a&&a[i])})}

/* ---------- the capybaras. Two: me on the left. Three: me in the middle ---------- */
function px(i){return N<3?(i?1:-1)*spread:[0,-1,1][i]*spread*1.72}
function seats(){while(cap.length<N&&S)cap.push(capy());rig=cap.slice(0,N);cap.forEach(function(C,i){C.g.visible=i<N;if(i>=N)C.sign.visible=false;else C.paint(O.coats[slot(i)]||O.coats[0])});[0,1,2].forEach(function(i){el("tg"+i).style.display=i<N?"":"none"})}
var cap=[],env={},S=null,rig=[],spread=1.05,tall=2.5,raf=0,last=0,T3=null,bits=[],sprites=[];
function mk3(){if(S)return;var T=THREE,i;S=new T.Scene();
 function tex(w,h,f){var c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 S.background=tex(16,256,function(g,w,h){var q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,"#b9dcff");q.addColorStop(.6,"#ffe3f0");q.addColorStop(1,"#ffd0e4");g.fillStyle=q;g.fillRect(0,0,w,h)});
 S.fog=new T.Fog("#ffd9ea",14,34);
 env.hemi=new T.HemisphereLight("#eef4ff","#d9a9c4",1.8);S.add(env.hemi);env.tex=tex;var sun=new T.DirectionalLight("#ffe6c8",1.8);sun.position.set(3,7,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var c=sun.shadow.camera;c.left=c.bottom=-5;c.right=c.top=5;c.near=1;c.far=20;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun);env.sun=sun;env.day=S.background;env.trees=new T.Group();S.add(env.trees);
 var gr=new T.Mesh(new T.CircleGeometry(24,64),new T.MeshLambertMaterial({color:"#b4dfc4"}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.add(gr);env.ground=gr.material;
 var st=new T.Mesh(new T.CylinderGeometry(1,1,.06,48),new T.MeshLambertMaterial({color:"#ffc9df"}));st.name="stage";st.receiveShadow=true;S.add(st);
 var bl=tex(128,128,function(g){for(var k=0;k<17;k++){var a=k*2.4,r=Math.sqrt(k/17)*42,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;g.fillStyle=["#ffc4de","#ffe3ef","#ff9fc9","#fff4f9","#f7b2d6"][k%5];for(var j=0;j<5;j++){var b=j*1.2566+k;g.beginPath();g.ellipse(x+Math.cos(b)*10,y+Math.sin(b)*10,10,7,b,0,7);g.fill()}g.fillStyle="#f7c65a";g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}});
 var bm=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:bl,alphaTest:.45,side:T.DoubleSide,emissive:"#5a2a44"}),420),d=new T.Object3D(),col=new T.Color();
 for(i=0;i<420;i++){var a=(i%14)/13*2.6-1.3,r=7+(i%3);d.position.set(Math.sin(a)*r+rn(-1,1),(i%14%3?rn(.1,1.3):rn(2.4,4.2)),-Math.cos(a)*r+rn(-.8,.8));d.rotation.set(rn(-.6,.6),rn(-.8,.8),rn(-2,2));var q=rn(.6,1.05);d.scale.set(q,q,q);d.updateMatrix();bm.setMatrixAt(i,d.matrix);bm.setColorAt(i,col.set(["#ffffff","#ffeaf4","#ffd3e8","#e9ecff"][i%4]))}env.trees.add(bm);for(i=0;i<14;i+=3){var ta=i/13*2.6-1.3,tk=new T.Mesh(new T.CylinderGeometry(.12,.24,3.4,9),new T.MeshLambertMaterial({color:"#8d625c"}));tk.position.set(Math.sin(ta)*8.6,1.7,-Math.cos(ta)*8.6);env.trees.add(tk)}
 T3=new T.PerspectiveCamera(30,1,.1,60);
 HAND.forEach(function(h,k){var im=new Image();im.onload=function(){sprites[k]=tex(256,256,function(g){g.beginPath();g.arc(128,128,122,0,7);g.fillStyle="#ffffffee";g.fill();g.drawImage(im,34,30,188,188)})};im.src="data:image/svg+xml,"+encodeURIComponent(hand(k).replace("<svg ",'<svg width="256" height="256" '))});
 cap=[capy(),capy()];rig=cap}
function rn(a,b){return a+Math.random()*(b-a)}
/* same sculpted model and fur as the forest capybara, plus eyes, mouth and ears that can pull faces */
function capy(){var T=THREE,C={},sph=new T.SphereGeometry(1,20,14);
 function geo(n){var d=window.CAPY_MODEL[n],g=new T.BufferGeometry(),p=new Float32Array(d.p.length);for(var i=0;i<p.length;i++)p[i]=d.p[i]/1000;g.setAttribute("position",new T.BufferAttribute(p,3));g.setIndex(d.i);g.computeVertexNormals();g.setAttribute("color",new T.BufferAttribute(new Float32Array(p.length),3));g.userData.m=d.m;return g}
 function grp(p,x,y,z){var g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 function ball(p,c,x,y,z,a,b,e){var m=new T.Mesh(sph,c.isMaterial?c:new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(a,b===undefined?a:b,e===undefined?a:e);m.castShadow=true;p.add(m);return m}
 var skin=new T.MeshLambertMaterial({vertexColors:true}),coat=new T.MeshLambertMaterial(),geos={t:geo("torso"),h:geo("head"),l:geo("leg"),e:geo("ear")};
 function part(g,p){var m=new T.Mesh(g,skin);m.castShadow=m.receiveShadow=true;p.add(m);return m}
 var hairG=new T.ConeGeometry(.024,.07,3);hairG.translate(0,.021,0);
 function fur(p,g,n,skip){var P=g.attributes.position,N=g.attributes.normal,I=g.index.array,m=g.userData.m,A=[],sum=0,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),k=0,i,up=new T.Vector3(0,1,0),d=new T.Object3D(),t=new T.Color();
  for(i=0;i<I.length;i+=3){a.fromBufferAttribute(P,I[i]);b.fromBufferAttribute(P,I[i+1]);c.fromBufferAttribute(P,I[i+2]);sum+=u.subVectors(b,a).cross(w.subVectors(c,a)).length();A.push(sum)}
  var f=new T.InstancedMesh(hairG,coat,n);
  for(i=0;i<n;i++){var r=(i+Math.random())/n*sum,lo=0,hi=A.length-1;while(lo<hi){var md=(lo+hi)>>1;if(A[md]<r)lo=md+1;else hi=md}
   var x=Math.random(),y=Math.random();if(x+y>1){x=1-x;y=1-y}var z=1-x-y,j=[I[lo*3],I[lo*3+1],I[lo*3+2]];if(+m[j[0]]*z+ +m[j[1]]*x+ +m[j[2]]*y>3.5)continue;
   d.position.set(0,0,0).addScaledVector(a.fromBufferAttribute(P,j[0]),z).addScaledVector(b.fromBufferAttribute(P,j[1]),x).addScaledVector(c.fromBufferAttribute(P,j[2]),y);if(skip&&skip(d.position))continue;
   u.set(0,0,0).addScaledVector(a.fromBufferAttribute(N,j[0]),z).addScaledVector(b.fromBufferAttribute(N,j[1]),x).addScaledVector(c.fromBufferAttribute(N,j[2]),y).normalize();
   w.set(0,-.45,-1);w.addScaledVector(u,-w.dot(u)).normalize().addScaledVector(u,.45).normalize();d.quaternion.setFromUnitVectors(up,w);var s=rn(.7,1.3);d.scale.set(s,s,s);d.updateMatrix();f.setMatrixAt(k,d.matrix);s=rn(.86,1.16);f.setColorAt(k,t.setRGB(s,s*.98,s*.95));k++}
  f.count=k;f.receiveShadow=true;f.frustumCulled=false;p.add(f)}
 function noFace(p){var x=Math.abs(p.x)-.29,y=p.y-.1,z=p.z-.31;return x*x+y*y+z*z<.03||(p.z>.34&&p.y<.08)}
 C.g=grp(S,0,0,0);C.b=grp(C.g,0,0,0);part(geos.t,C.b);C.head=grp(C.b,0,1.12,.62);part(geos.h,C.head);
 C.ears=[];C.eyes=[];C.legs=[];C.cheeks=[];
 [-1,1].forEach(function(s){var e=grp(C.head,s*.3,.34,-.08);part(geos.e,e);C.ears.push(e);
  var y=grp(C.head,s*.29,.1,.31),w=ball(y,"#ffffff",0,0,0,.115,.125,.1),p=ball(y,"#2a1b25",0,0,.02,.085,.1,.08),h=ball(y,"#ffffff",s*.025,.035,.085,.028);C.eyes.push({g:y,w:w,p:p,h:h,s:s});
  C.cheeks.push(ball(C.head,"#ff9fbc",s*.37,-.08,.27,.07,.05,.06));ball(C.head,"#6b4650",s*.1,-.02,.67,.035,.03,.025)});
 C.line=ball(C.head,"#7a3f50",0,-.19,.665,.07,.018,.02);C.open=ball(C.head,"#8a2f48",0,-.24,.6,.17,.14,.1);C.teeth=ball(C.head,"#ffffff",0,-.17,.68,.075,.04,.03);C.kiss=ball(C.head,"#ff5f8f",0,-.2,.7,.075,.07,.07);C.tongue=grp(C.head,0,-.21,.64);ball(C.tongue,"#ff7f9f",0,-.13,.06,.085,.17,.04);
 [[-.34,.38],[.34,.38],[-.36,-.55],[.36,-.55]].forEach(function(p){var l=grp(C.b,p[0],.45,p[1]);part(geos.l,l);C.legs.push(l)});
 C.orange=grp(C.head,0,.55,-.05);ball(C.orange,"#ff9f2e",0,0,0,.2,.18,.2);ball(C.orange,"#5fb86a",.05,.19,0,.12,.03,.07);
 fur(C.b,geos.t,2600);fur(C.head,geos.h,2200,noFace);C.legs.forEach(function(l){fur(l,geos.l,260)});
 C.sign=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false}));C.sign.scale.set(.85,.85,1);C.sign.visible=false;C.sign.renderOrder=5;S.add(C.sign);
 C.paint=function(c){coat.color.set(c[0]);["t","h","l","e"].forEach(function(k){var A=new T.Color(c[0]),B=new T.Color(k==="e"?"#f7a8c4":c[1]),q=new T.Color(),a=geos[k].attributes.color,m=geos[k].userData.m;for(var i=0;i<a.count;i++){q.copy(A).lerp(B,+m[i]/9);a.setXYZ(i,q.r,q.g,q.b)}a.needsUpdate=true})};
 C.wear=grp(C.head,0,0,0);C.neck=grp(C.b,0,0,0);C.pose="";C.f=[0,0,0];C.act="";C.at=0;C.turn=0;C.back=0;return C}
/* face = [eyes 0-4, mouth 0-4, ears 0-4], 0 is the ordinary one */
var FACE=[["對眼","Cross-eyed"],["大眼","Big eyes"],["瞇眼","Squint"],["眨眼","Wink"],["吐舌","Tongue"],["親親","Kiss"],["大笑","Laugh"],["鼓臉","Puff"],["豎耳","Tall ears"],["垂耳","Floppy"],["轉耳","Twirl"],["橘子","Orange"]];
function drawFace(C,now){var e=C.f[0],m=C.f[1],r=C.f[2],bl=(now+C.at0)%4<.12;
 C.eyes.forEach(function(y,i){var shut=e===3||(e===4&&i===1),k=e===2?1.6:e===1?1.4:(e===4?1.35:1);y.w.visible=(e===1||e===2)&&!shut;var goof=y.w.visible||(e===4&&!shut)?1:0;y.g.position.set(y.s*(.29-.09*goof),.1+.09*goof,.31+.13*goof);y.g.scale.set(shut?1.25:k,shut?.22:(bl&&!e?.12:k),k);y.g.rotation.z=shut?y.s*-.35:0;
  var px=e===1?-y.s*.05:0;y.p.position.set(px,e===1?-.02:0,y.w.visible?.075:.02);var q=y.w.visible?(e===1?.5:.62):1;y.p.scale.set(.085*q,.1*q,.08);y.h.position.set(px+y.s*.015,.03,y.w.visible?.125:.085);y.h.visible=!shut});
 C.line.visible=m===0||m===4;C.open.visible=C.teeth.visible=m===3;C.tongue.visible=m===1;C.kiss.visible=m===2;C.tongue.rotation.z=Math.sin(now*9)*.25;var kk=1+Math.sin(now*7)*.12;C.kiss.scale.set(.075*kk,.07*kk,.07);if(m===3)C.open.scale.y=.13+Math.abs(Math.sin(now*11))*.05;
 C.cheeks.forEach(function(c,i){var p=m===4,s=i?1:-1,w=p?.21+Math.sin(now*5)*.012:.07;c.scale.set(w,p?w:.05,p?w*.9:.06);c.position.set(s*(p?.3:.37),p?-.13:-.08,p?.4:.27)});
 C.ears.forEach(function(a,i){var s=i?1:-1;a.scale.set(1,r===1?2.6:1,1);a.rotation.set(0,0,r===2?-s*2.1:r===3?now*9*s:(Math.sin(now*2+i*2)>.96?Math.sin(now*30)*.25:0));a.position.y=r===2?.28:.34});
 C.orange.visible=r===4;C.orange.position.y=.55+(r===4?Math.abs(Math.sin(now*4))*.05:0)}
function doAct(i,a){var C=rig[i];C.act=a;C.at=0}
var LEN={hop:1.5,flop:2,laugh:2.2,shake:9,wig:.55,jump:.6,spin:.6,cheer:3,munch:1.8};
function pose(C,i,dt,now){var b=C.b,h=C.head,t=C.at+=dt,a=C.act,s=px(i)<-.1?1:px(i)>.1?-1:0,up=C.up?1:0;if(a&&t>LEN[a]){a=C.act="";}
 C.u=(C.u||0)+(up-(C.u||0))*Math.min(1,dt*7);C.bk=(C.bk||0)+(C.back-(C.bk||0))*Math.min(1,dt*6);
 var U=C.u;b.position.set(0,.45*U+Math.sin(now*2.4+i)*.012,-.35*U);b.rotation.set(-1.1*U,0,0);b.scale.set(1,1,1);h.rotation.set(.95*U,0,0);h.position.set(0,1.12,.62);C.legs.forEach(function(l,k){l.rotation.set(0,0,0);if(k<2)l.rotation.x=U*-.35});
 var ry=s*.32*(1-U*.6)+C.bk*Math.PI,r0=ry,y=0;
 if(C.groove){var g=Math.sin(now*Math.PI/BEAT);b.rotation.z+=g*.05;y+=Math.abs(g)*.05}
 if(a==="hop"||a==="cheer"){y+=Math.abs(Math.sin(t*7))*.38;h.rotation.z=Math.sin(t*9)*.16;if(U<.5)C.legs[0].rotation.x=C.legs[1].rotation.x=-.5;else{C.legs[0].rotation.z=-1;C.legs[1].rotation.z=1}}
 if(a==="flop"){var k=Math.min(1,t*5)*Math.min(1,(2-t)*4);y-=.32*k;b.scale.set(1+.14*k,1-.16*k,1);C.legs[0].rotation.x=C.legs[1].rotation.x=-1.4*k;h.position.y-=.3*k;h.rotation.z=Math.sin(t*3)*.1}
 if(a==="laugh"){b.rotation.z=Math.sin(t*22)*.06;y+=Math.abs(Math.sin(t*16))*.09;h.rotation.x-=.2+Math.sin(t*16)*.08}
 if(a==="munch"){h.rotation.x+=Math.sin(t*14)*.09;C.f=[3,Math.sin(t*14)>0?3:4,C.f[2]];if(t>1.7)C.f=[0,0,C.f[2]]}
 if(a==="shake"){C.legs[i?1:0].rotation.x=-1.2+Math.sin(t*10.5)*.5;y+=Math.max(0,Math.sin(t*10.5))*.12}
 if(C.pose==="jump"){var pj=Math.abs(Math.sin(now*3.4));y+=pj*.6;C.legs[0].rotation.x=C.legs[1].rotation.x=-.9*pj;C.legs[2].rotation.x=C.legs[3].rotation.x=.9*pj}
 if(C.pose==="flop"){y-=.32;b.scale.set(1.14,.84,1);C.legs[0].rotation.x=C.legs[1].rotation.x=-1.4;h.position.y-=.3}
 if(C.pose==="wave")C.legs[i?0:1].rotation.set(-.5,0,(i?-1:1)*(1.5+Math.sin(now*8)*.35));
 if(C.pose==="hug"){ry=s*(N<3?.75:.95);h.rotation.z=-s*.28;b.rotation.z=-s*.06}
 if(C.pose==="hand"){b.rotation.z+=Math.PI;y+=1.62+Math.sin(now*3)*.03;b.rotation.x=0;C.legs.forEach(function(l,k){l.rotation.x=Math.sin(now*5+k)*.3})}
 var L=LEN[a]||1,q=Math.min(1,t/L),e=q*q*(3-2*q);
 if(a==="wig"){b.rotation.z+=Math.sin(q*Math.PI*4)*.34;h.rotation.z=-Math.sin(q*Math.PI*4)*.25;C.legs[0].rotation.x=-1+Math.sin(q*12);C.legs[1].rotation.x=-1-Math.sin(q*12)}
 if(a==="jump"){y+=Math.sin(q*Math.PI)*.75;C.legs[0].rotation.z=-1.2*Math.sin(q*Math.PI);C.legs[1].rotation.z=1.2*Math.sin(q*Math.PI)}
 if(a==="spin"){ry+=e*Math.PI*2;y+=Math.sin(q*Math.PI)*.15}
 C.g.position.y=.06+y;C.g.rotation.y=ry;/* a standing capybara leans back from its feet, so turn it about its middle */C.g.position.x=(C.pose==="hug"?(N<3?(i?1:-1)*Math.min(spread,.92):[0,-1.2,1.2][i]):px(i))+U*(Math.sin(ry)-Math.sin(r0));C.g.position.z=U*(Math.cos(ry)-Math.cos(r0));if(C.free){var F=C.free,w=F.go?Math.sin(now*14)*.7:0;C.g.position.set(F.x,.06+y+(F.go?Math.abs(w)*.09:0),F.z);C.g.rotation.y=F.h;if(F.go)C.legs.forEach(function(l,k){l.rotation.x=k===0||k===3?w:-w})}drawFace(C,now);
 C.sign.position.set(C.g.position.x,2.42+Math.sin(now*3+i)*.03,1.1)}
/* prize: a paper bag of 地瓜球 (sweet potato balls) in front of the winner */
var bags=[],fly=[];
function bag(i){if(bags[i])return;var T=THREE,g=new T.Group(),k,m,L=function(c){return new T.MeshLambertMaterial({color:c})},bg=bag.g||(bag.g=new T.SphereGeometry(1,18,12));
 m=new T.Mesh(new T.CylinderGeometry(.34,.25,.56,4,1,true),new T.MeshLambertMaterial({color:"#fff4e2",side:T.DoubleSide}));m.rotation.y=Math.PI/4;m.position.y=.28;g.add(m);
 m=new T.Mesh(new T.CylinderGeometry(.312,.285,.17,4,1,true),L("#ef6a5a"));m.rotation.y=Math.PI/4;m.position.y=.27;g.add(m);
 g.balls=[];for(k=0;k<8;k++){m=new T.Mesh(bg,L(["#f2a63a","#eb9630","#f7b552"][k%3]));m.scale.setScalar(.115);m.position.set(k<7?Math.cos(k*.9)*.15:0,k<7?.53+(k%2)*.05:.68,k<7?Math.sin(k*.9)*.15:0);g.add(m);g.balls.push(m)}
 g.traverse(function(o){o.castShadow=true});g.position.set(N<3?(i?1:-1)*(spread-.78):px(i)+.62,.06,N<3||i?1.15:1.3);g.t=0;S.add(g);bags[i]=g}
function noBags(){bags.forEach(function(b){if(b)S.remove(b)});fly.forEach(function(f){S.remove(f.m)});bags=[];fly=[]}
/* one ball hops out of bag "from" into capybara "to" */
function munch(from,to){var b=bags[from],m=b&&b.balls.pop();if(!m)return;b.remove(m);m.position.add(b.position);S.add(m);fly.push({m:m,to:to,t:0,p:m.position.clone()});if(!rig[to].f[1])rig[to].f=[0,3,rig[to].f[2]]}
function prizeStep(dt){bags.forEach(function(b){if(b){b.t+=dt;var q=Math.min(1,b.t*2.5);b.scale.setScalar(Math.max(.01,q+Math.sin(q*Math.PI)*.3))}});
 for(var i=fly.length-1;i>=0;i--){var f=fly[i],C=rig[f.to],q=Math.min(1,(f.t+=dt)/.8),v=C.mouth||(C.mouth=new THREE.Vector3());v.set(0,-.2,.72);C.head.localToWorld(v);f.m.position.lerpVectors(f.p,v,q);f.m.position.y+=Math.sin(q*Math.PI)*.7;if(q>=1){S.remove(f.m);fly.splice(i,1);C.f=[3,3,C.f[2]];doAct(f.to,"munch");note(300,.08,.05)}}}
function sign(i,k){var s=cap[i].sign;s.visible=k!==null&&!!sprites[k];if(s.visible){s.material.map=sprites[k];s.material.needsUpdate=true}}
function burst(i,col){for(var k=0;k<(col?5:14);k++){var m=new THREE.Mesh(burst.g||(burst.g=new THREE.SphereGeometry(1,8,6)),new THREE.MeshBasicMaterial({color:col||["#ff8fc2","#6fb0ff","#ffd95a","#8fd6a8"][k%4]}));var at=burst.at;m.position.set(at?at.x:px(i),at?.8:1.5,at?at.z:.9);m.scale.setScalar(rn(.035,.065));S.add(m);bits.push({m:m,v:[rn(-1.6,1.6),rn(1.4,3.4),rn(-.4,.8)],l:1.4})}if(i===N-1)burst.at=null}
function meadow(W,H){var p=W<H?1.12:.94,t=Math.tan(Math.PI/12)*2,w=2*(FIELD+.75),d=Math.max(w/(t*W/H)+FIELD*Math.cos(p)*.45,(w*Math.sin(p)+.9)/(t*(H-66)/H)+FIELD*Math.cos(p)*.45);
 T3.aspect=W/H;T3.position.set(0,Math.sin(p)*d,Math.cos(p)*d);T3.lookAt(0,.2,0);T3.setViewOffset(W,H,0,-30,W,H);T3.updateProjectionMatrix();T3.updateMatrixWorld();S.fog.near=d+6;S.fog.far=d+32;S.getObjectByName("stage").scale.set(FIELD+.5,1,FIELD+.5)}
function layout(){if(!open||!T3)return;if(mode==="play"&&game==="chase"){meadow(innerWidth,innerHeight);return}S.fog.near=14;S.fog.far=34;var W=innerWidth,H=innerHeight,p=el("duPan"),top=62,x0=0,x1=W,y1=H;
 var cam=mode==="play"&&G&&G.cam;var wide=mode==="play"&&game==="ttt"&&W>H&&N<3,bside=mode==="play"&&game==="ttt"&&W>H&&N>2;if(mode==="play"&&game==="ttt"){var bs=Math.floor(wide||bside?Math.min(H-86,W*.46):Math.min(W-28,H*.5));p.style.setProperty("--b",bs+"px");if(wide)spread=null}
 var r=p.getBoundingClientRect();
 if(!wide&&p.innerHTML){if(p.className&&(H<=430||bside))x1=r.left-6;else y1=r.top-6}
 var rw=x1-x0,rh=Math.max(90,y1-top),HW,tl=mode==="play"&&game==="rps"?3.1:tall;
 if(wide){var pu=Math.min((W-r.width)/2/1.8,rh/2.9);spread=(r.width/2)/pu+.9;HW=W/2/pu;tl=2.9}else if(N>2){spread=Math.min(1.5,Math.max(.95,(rw/rh*tl/2-.9)/1.72));HW=spread*1.72+.88}else{spread=Math.min(1.9,Math.max(.98,rw/rh*tl/2-1.05));HW=spread+.92}if(cam){HW=cam.hw;tl=cam.tall;if(cam.spread)spread=cam.spread}rect=[x0,top,x1,y1];
 var tan=2*Math.tan(Math.PI/12),d=Math.max(tl*H/rh/tan,2*HW*(W/rw)/(W/H)/tan)+.6;
 T3.aspect=W/H;var cx=cam?cam.cx:0,cy=cam?cam.cy:1.12;S.fog.near=Math.max(14,d+5);S.fog.far=S.fog.near+20;T3.position.set(cx,cy+.03+d*.12,d);T3.lookAt(cx,cy,0);T3.setViewOffset(W,H,W/2-(x0+x1)/2,H/2-(top+y1)/2-(wide?0:rh*.03),W,H);T3.updateProjectionMatrix();T3.updateMatrixWorld();
 var st=S.getObjectByName("stage");st.scale.set((N<3?spread:spread*1.72)+1.3,1,1.7);
 rig.forEach(function(C,i){var v=new THREE.Vector3(px(i),0,.8).project(T3),t=el("tg"+i),lim=wide?H-6:Math.min(H-6,y1),y=Math.min(lim,(1-v.y)/2*H+34);t.style.left=(v.x+1)/2*W+"px";t.style.top=y+"px"});if(cam&&G.spots)G.spots()}
var rect=[0,0,0,0];
function loop(now){if(!open)return;raf=requestAnimationFrame(loop);var dt=Math.min(.05,(now-last)/1000);last=now;now/=1000;
 if(G&&G.tick)G.tick(dt);if(!open)return;
 rig.forEach(function(C,i){pose(C,i,dt,now)});
 prizeStep(dt);
 for(var i=bits.length-1;i>=0;i--){var q=bits[i];q.l-=dt;q.v[1]-=dt*5;q.m.position.x+=q.v[0]*dt;q.m.position.y+=q.v[1]*dt;q.m.position.z+=q.v[2]*dt;if(q.l<=0){S.remove(q.m);q.m.material.dispose();bits.splice(i,1)}}
 O.R.render(S,T3);if(G&&G.after)G.after()}
function calm(){place("day");props.forEach(function(g){g.visible=false});[].forEach.call(ui.querySelectorAll(".duBub,#cd,#flash"),function(e){e.remove()});if(foe){foe.visible=foe.shown=false;foe.p.forEach(function(m){m.visible=false})}[0,1,2].forEach(function(i){el("tg"+i).style.opacity=1});cap.forEach(function(C,i){C.f=[0,0,0];C.act="";C.back=0;C.up=0;C.groove=0;C.free=null;C.pose="";dress(i,0);C.g.scale.setScalar(1);C.at0=i*1.7;sign(i,null)})}

/* ---------- open, invite, play, leave ---------- */
var GAMES=[["rps","猜拳","Rock paper scissors"],["face","鬼臉","Funny faces"],["dance","跳舞","Dance battle"],["ttt","圈叉","Tic-tac-toe"],["chase","一起抓","Catch together"],["market","夜市","Night market"],["photo","拍照","Photo booth"]];
function info(id){return GAMES.filter(function(g){return g[0]===id})[0]}
function show(){build();mk3();if(!open){open=true;document.body.classList.add("duo-on");last=performance.now();raf=requestAnimationFrame(loop)}}
function hide(){if(!open)return;open=false;clearTimers();if(G&&G.wipe)G.wipe();calm();noBags();cancelAnimationFrame(raf);G=null;game=null;mode="";pend=inv=joined=null;el("duPan").innerHTML="";bits.forEach(function(b){S.remove(b.m)});bits=[];document.body.classList.remove("duo-on");try{O.onClose&&O.onClose()}catch(e){}}
function clean(m){clearTimers();if(G&&G.wipe)G.wipe();noBags();G=null;mode=m;calm();el("duR").innerHTML="";tags()}
function menu(){if(!O)return;if(mode==="end")send("ot");show();party(here());clean("menu");pend=inv=joined=null;msg("一起玩","Play together");
 panel('<div class="games">'+GAMES.map(function(g){return "<button>"+lab(g[1],g[2])+"</button>"}).join("")+"</div>");on(".games button",function(i){sfx("pop");invite(GAMES[i][0])})}
/* Starting a game. One player invites, the others answer yes or no, then the inviter sends "go" with the list of players.
   With three, nobody has to wait for a child who doesn't answer: after the first yes there is a Start button. */
function invite(id){party(here());clean("wait");sid=1+Math.floor(Math.random()*1e6);num=0;pend={g:id,s:sid,yes:[],no:[]};send("inv",{g:id});waiting()}
function waiting(){var g=info(pend.g),y=pend.yes.length;if(y&&N>2){msg("等朋友","Waiting for one more: "+g[2],true);panel('<button id="duGo" class="pink">'+lab("開始","Start now")+"</button>");el("duGo").onclick=function(){sfx("pop");if(pend)go(pend.g,[O.me].concat(pend.yes))}}
 else{msg("等朋友","Waiting for "+frs()+": "+g[2]);panel("")}}
function answered(){if(!pend)return;var o=here().filter(function(u){return u!==O.me}),p=pend;if(o.every(function(u){return p.yes.indexOf(u)>=0||p.no.indexOf(u)>=0})){if(p.yes.length)go(p.g,[O.me].concat(p.yes));else{pend=null;clean("menu");msg("朋友在忙",N<3?"Your friend is busy":"Your friends are busy");timers.push(setTimeout(function(){if(open&&mode==="menu")menu()},1800))}}else waiting()}
function go(id,l,first){var o=sid;l=l.slice().sort();pend=null;sid=1+Math.floor(Math.random()*1e6);num=0;if(first===undefined)first=sid%l.length;send("go",{g:id,l:l,o:o,c:first});start(id,l,first)}
function agree(m){joined={s:m.s,u:m.u};sid=m.s;num=0;send("yes",{to:m.u});clean("wait");msg("等朋友","Waiting for "+frs()+": "+info(m.g)[2],true);panel("")}
function asked(m){show();party(here());clean("ask");pend=joined=null;inv={g:m.g,s:m.s,u:m.u};var g=info(m.g);sfx("ding");msg("朋友想玩"+g[1],fr(Math.max(1,loc(m.u)))+" wants to play: "+g[2]);doAct(Math.max(1,loc(m.u)),"hop");
 panel('<div class="row"><button class="pink">'+lab("好","Yes")+"</button><button>"+lab("不要","Not now")+"</button></div>");
 on(".row button",function(i){sfx("pop");if(!inv)return;var v=inv;inv=null;if(i){send("no",{s:v.s});hide()}else agree(v)})}
function start(id,l,first){pend=inv=joined=null;carry=carry.g===id?carry:{g:id};carry.first=first;ag={};out={};shared=0;show();party(l);clean("play");game=id;G=PLAY[id]();if(G.start)G.start();layout();var q=early;early=[];q.forEach(function(m){if(m.s===sid)receive(m)})}
/* end screen. win = the players who won, as seen here (0 = me); an empty list is a tie with no prize. Winners get a bag of 地瓜球; a single winner can share. */
function prize(n){try{O.onPrize&&O.onPrize(n)}catch(e){}}
function result(zh,en,win){mode="end";msg(zh,en);sfx("win");var mine=win.indexOf(0)>=0,solo=win.length===1;win.forEach(function(i){doAct(i,"cheer");burst(i)});
 panel('<div class="row">'+(solo&&mine?'<button id="duS" class="pink">'+lab(N<3?"分一顆":"每人分一顆",N<3?"Share one":"Share with both")+"</button>":"")+'<button id="duA" class="pink">'+lab("再玩","Play again")+'</button><button id="duG">'+lab("換遊戲","Other games")+"</button></div>");
 el("duG").onclick=function(){sfx("pop");menu()};
 el("duA").onclick=function(){if(ag[O.me])return;sfx("pop");ag[O.me]=1;el("duA").disabled=true;send("ag");if(!ready())msg("等朋友","Waiting for "+frs());else rematch()};
 if(solo&&mine)el("duS").onclick=function(){if(shared)return;shared=1;el("duS").disabled=true;send("sh");prize(1-N);share(0)};
 win.forEach(bag);if(mine)prize(8);
 if(win.length)later(1900,function(){win.forEach(function(i){munch(i,i)});if(!solo)msg(mine?"你們贏了地瓜球":"朋友贏了地瓜球",mine?"A bag of sweet potato balls for each winner!":"Your friends win a bag of sweet potato balls");else if(!ag[O.me]&&!shared)msg(mine?"你贏了一包地瓜球":"朋友贏了地瓜球",mine?"You win a bag of sweet potato balls!":fr(win[0])+" wins a bag of sweet potato balls")});
 if(shared&&!mine)share(shared-1);
 rematch()}
/* g = who shares, as seen here */
function share(g){sfx("ding");all(function(i){if(i!==g)munch(g,i)});later(500,function(){munch(g,g)});msg(g?"朋友分你一顆地瓜球":"你們一起吃地瓜球",g?fr(g)+" shares a sweet potato ball with you!":"You share and eat together!");if(g)prize(1)}
/* play again: when everyone still here has tapped it, the lowest slot starts the next round */
function left(){return pl.filter(function(u){return !out[u]})}
function ready(){return left().every(function(u){return ag[u]})}
function rematch(){var l=left();if(mode==="end"&&l.length>1&&ready()&&l[0]===O.me)go(game,l,l.length===N?carry.first:0)}
function quit(){if(mode==="ask"&&inv)send("no",{s:inv.s});else if(mode!=="gone")send("bye");hide()}
function gone(){clean("gone");msg("朋友走了",N<3?"Your friend left":"Your friends left");panel("");timers.push(setTimeout(function(){if(mode==="gone")hide()},2200))}
/* one player leaves: two who remain start the same game again, a single one goes back to the forest */
function drop(u){if(pl.indexOf(u)<0||out[u])return;if(mode==="end"){out[u]=1;if(left().length<2)gone();else{var i=loc(u);el("tg"+i).style.opacity=.35;rematch()}return}
 var l=pl.filter(function(v){return v!==u});if(l.length<2)return gone();var g=game;party(l);clean("regroup");game=g;msg("朋友走了","One friend left. The two of you start again");panel("");if(l[0]===O.me)timers.push(setTimeout(function(){if(mode==="regroup")go(g,l)},1800))}
function lost(u){if(pend){if(pend.yes.indexOf(u)>=0)pend.yes.splice(pend.yes.indexOf(u),1);if(pend.no.indexOf(u)<0)pend.no.push(u);answered()}else if(inv&&inv.u===u||joined&&joined.u===u)hide();else if(mode==="play"||mode==="end"||mode==="regroup")drop(u)}
function receive(m){if(!O||!m||!m.duo)return;var t=m.t;if(m.u===undefined)m.u=O.me?0:1;if(m.u===O.me)return;
 if(t==="inv"){if(!info(m.g))return;if(mode==="play"||mode==="regroup"){send("no",{s:m.s});return}
  /* two invite at once: the lower slot wins and the others join that one */
  if(pend){if(O.me<m.u)return;pend=null;agree(m);return}if(joined){if(joined.u>m.u)agree(m);return}if(inv&&inv.u<m.u)return;asked(m);return}
 if(t==="yes"){if(m.to!==O.me)return;if(pend&&pend.s===m.s){if(pend.yes.indexOf(m.u)<0)pend.yes.push(m.u);answered()}else if(m.s!==sid||!open)send("bye",{s:m.s});return}
 if(t==="no"){if(pend&&pend.s===m.s){if(pend.no.indexOf(m.u)<0)pend.no.push(m.u);answered()}return}
 if(t==="go"){if(!info(m.g)||!Array.isArray(m.l)||!m.l.every(function(v){return v>=0&&v<3}))return;var mine=m.l.indexOf(O.me)>=0&&m.l.length>1;
  if(mine&&open&&(joined&&joined.s===m.o||sid===m.o&&mode!=="wait")){sid=m.s;num=0;start(m.g,m.l,(m.c|0)%m.l.length)}else if(!mine&&inv&&inv.s===m.o){inv=null;hide()}return}
 if(t==="bye"){if(inv&&inv.s===m.s&&inv.u===m.u||joined&&joined.s===m.s&&joined.u===m.u)hide();else if(pend&&pend.s===m.s)lost(m.u);else if(open&&m.s===sid&&(mode==="play"||mode==="end"||mode==="regroup"))drop(m.u);return}
 /* a game message can overtake the "go" that it belongs to */
 if(m.s!==sid){if(joined||mode==="end"||mode==="regroup"){early.push(m);if(early.length>30)early.shift()}return}
 var w=loc(m.u);if(m.n!==num||!open||w<1)return;
 if(t==="sh"){if(!shared&&(mode==="play"||mode==="end")){shared=w+1;if(mode==="end")share(w)}return}
 if(t==="ag"){ag[m.u]=1;rematch();return}
 if(t==="ot"){if(mode==="end")msg("朋友在選遊戲",fr(w)+" is choosing a game",true);return}
 if(G&&G.on)G.on(m,w)}

/* ---------- the games ---------- */
var PLAY={},BEAT=.6,FIELD=4.3,foe=null;
/* 猜拳: all pick in secret, then show together. First to 3. With three players, one hand can beat two, or two can beat one; all the same or all different is a tie. */
PLAY.rps=function(){var r=0,pk=[{},{},{}],sc=[0,0,0],busy=false,N3=["石頭","剪刀","布"],E=["Rock","Scissors","Paper"];
 function ask(){busy=false;calm();msg("選一個","Pick one");panel('<div class="row">'+[0,1,2].map(function(i){return '<button class="hand">'+hand(i)+lab(N3[i],E[i])+"</button>"}).join("")+"</div>");
  on(".hand",function(i,b){if(pk[0][r]!==undefined)return;pk[0][r]=i;sfx("pop");b.classList.add("on");send("p",{r:r,v:i});if(!full())msg("等朋友","Waiting for "+frs());go()})}
 function full(){return every(function(i){return pk[i][r]!==undefined})}
 function go(){if(busy||!full())return;busy=true;panel("");all(function(i){doAct(i,"shake")});msg("剪刀石頭布","Rock, paper, scissors!");
  [0,600,1200].forEach(function(t,i){later(t,function(){note(392+i*65,.25,.06)})});
  later(1900,function(){var v=[],win=[],i,top=-1;for(i=0;i<N;i++)v.push(pk[i][r]);for(i=0;i<3;i++)if(v.indexOf(i)>=0&&v.indexOf((i+1)%3)>=0&&v.indexOf((i+2)%3)<0)top=i;
   all(function(i){rig[i].act="";sign(i,v[i]);if(top<0){rig[i].f=[2,0,1];doAct(i,"laugh")}else if(v[i]===top){win.push(i);sc[i]++;doAct(i,"hop");burst(i);rig[i].f=[0,3,0]}else{doAct(i,"flop");rig[i].f=[3,0,2]}});
   var mine=win.indexOf(0)>=0;tags(sc);sfx(win.length&&!mine?"pop":"ding");msg(!win.length?"平手":mine?"你贏了":"朋友贏了",!win.length?(N>2&&v[0]!==v[1]?"All different! Go again":"Same! Go again"):mine?(win.length>1?"You and "+fr(win[1])+" win this one":"You win this one"):win.length>1?"Your friends win this one":fr(win[0])+" wins this one");
   later(2600,function(){if(sc.some(function(q){return q>=3}))end();else{r++;ask();go()}})})}
 function end(){var win=[];all(function(i){if(sc[i]>=3)win.push(i)});calm();win.forEach(function(i){rig[i].f=[0,3,4]});var mine=win.indexOf(0)>=0;result(mine?"你贏了":"朋友贏了",mine?(win.length>1?"You and "+fr(win[1])+" win the game!":"You win the game!"):(win.length>1?"Your friends win the game! Good game":fr(win[0])+" wins the game! Good game"),win)}
 return{start:function(){tags([0,0,0]);ask()},on:function(m,w){if(m.t==="p"&&m.v>=0&&m.v<3&&pk[w][m.r]===undefined){pk[w][m.r]=m.v;go()}}}};
/* 鬼臉: one makes a face, the others remember and copy it; each player makes the face equally often and the stars are shared. */
PLAY.face=function(){var k=0,ph="",tot=0,made={},copied={},live={},TURNS=N<3?4:3,MAX=TURNS*3*(N-1);
 function maker(){return ((k+carry.first)%N-me+N)%N} /* 0 = me */
 function pad(cb){panel('<div class="faces">'+FACE.map(function(f,i){return '<button class="f'+(1+(i>>2))+'">'+lab(f[0],f[1])+"</button>"}).join("")+'</div><button class="pink" id="fd">'+lab("好了","Done")+"</button>",true);
  var bs=el("duPan").querySelectorAll(".faces button");on(".faces button",function(i){var s=i>>2,v=i%4+1,f=rig[0].f.slice();f[s]=f[s]===v?0:v;rig[0].f=f;sfx("pop");[].forEach.call(bs,function(b,j){b.classList.toggle("on",f[j>>2]===j%4+1)});send("f",{k:k,f:f})});
  el("fd").onclick=function(){sfx("tap");cb(rig[0].f.slice())}}
 function stars(){el("duR").innerHTML='<div class="duTag" style="position:static;transform:none"><b>'+tot+" / "+MAX+"</b>"+star(1).replace("<svg",'<svg width="22" height="22"')+"</div>"}
 function make(){ph="make";calm();stars();var m=maker();if(m===0){msg("做鬼臉","Make a funny face!");pad(function(f){if(ph!=="make")return;send("d",{k:k,f:f});made[k]=f;look()})}
  else{msg("朋友在做鬼臉",fr(m)+" is making a face");panel("");if(live[k+"/"+m])rig[m].f=live[k+"/"+m];if(made[k])look()}}
 function look(){ph="look";panel("");var m=maker();rig[m].f=made[k];doAct(m,"laugh");msg("看好記住","Look and remember!");
  later(4200,function(){if(ph!=="look")return;ph="copy";rig[m].back=1;if(m){msg("學朋友的臉",N<3?"Copy your friend's face":"Copy "+fr(m)+"'s face");pad(function(f){if(ph!=="copy")return;got(0,f);send("c",{k:k,f:f});panel("");if(ph==="copy")msg("等朋友","Waiting for "+frs(),true)})}else{msg("朋友在學你",N<3?"Your friend is copying you":"Your friends are copying you")}check()})}
 function got(w,f){copied[k+"/"+w]=f;check()}
 function check(){if(ph!=="copy")return;var m=maker();if(every(function(i){return i===m||copied[k+"/"+i]}))reveal()}
 function reveal(){ph="show";panel("");var m=maker(),a=made[k],n=0;rig[m].back=0;rig[m].f=a;all(function(i){doAct(i,"laugh");if(i===m)return;var b=copied[k+"/"+i],q=0;rig[i].f=b;a.forEach(function(v,j){if(v===b[j])q++});n+=q;if(q===3)burst(i)});tot+=n;stars();var top=3*(N-1);if(n===top)burst(m);sfx(n>top/2?"ding":"pop");
  msg(n===top?"一樣":n>top/2?"差一點":"哈哈哈",(n===top?"Exactly the same! ":n>top/2?"So close! ":"Ha ha ha! ")+"+"+n);
  later(4200,function(){k++;if(k<TURNS)make();else{calm();var w=[];all(function(i){w.push(i);rig[i].f=[[2,1,3],[1,1,3],[4,1,2]][i]});result("你們太棒了","You got "+tot+" of "+MAX+" stars together!",w)}})}
 function ok(f){return Array.isArray(f)&&f.length===3&&f.every(function(v){return v>=0&&v<5})}
 return{start:make,on:function(m,w){if(!ok(m.f))return;
  if(m.t==="f"){live[m.k+"/"+w]=m.f;if(m.k===k&&(ph==="make"&&maker()===w||ph==="copy"&&maker()===0))rig[w].f=m.f}
  if(m.t==="d"){made[m.k]=m.f;if(m.k===k&&ph==="make"&&maker()===w)look()}
  if(m.t==="c"){copied[m.k+"/"+w]=m.f;if(m.k===k)check()}}}};
/* 跳舞: each player picks a speed, so different ages can battle. Tap the matching move when it reaches the ring. */
PLAY.dance=function(){var sp=[null,null,null],ch=null,t=0,end=0,pts=0,beat=0,on_=false,fin=[null,null,null],lastSend=0,WIN=[.38,.26,.62],M=["wig","jump","spin"],NM=["扭扭","跳跳","轉圈"],E=["Wiggle","Jump","Spin"];
 var TUNE=[523,0,659,784,880,784,659,0,587,0,698,880,784,659,587,523],BASS=[131,196,147,196];
 function rng(s){return function(){s=(s*1103515245+12345)%2147483648;return s/2147483648}}
 function wait(a){return !every(function(i){return a[i]!==null})}
 function go(){if(on_||wait(sp))return;on_=true;var r=rng(sid*7+num*131),fast=sp[0]===1,i,b=4;ch=[];
  /* slow: every 2nd beat. fast: every beat, some doubles. Same song length for both. */
  while(b<36){ch.push({t:b*BEAT,m:Math.floor(r()*3)});b+=fast?(r()<.22?.5:1):2}
  end=37.5*BEAT;rig.forEach(function(C){C.up=1;C.groove=1});msg("跟著拍子","Tap when it reaches the ring");tags(["0%","0%","0%"]);
  panel('<div id="lane"><div id="ring"></div></div><div class="row">'+[0,1,2].map(function(i){return '<button class="pad c'+i+'">'+MOVE[i]+"<span class=\"pl\">"+lab(NM[i],E[i])+"</span></button>"}).join("")+"</div>");
  var L=el("lane");ch.forEach(function(n){var d=document.createElement("div");d.className="nt c"+n.m;d.innerHTML=MOVE[n.m];L.appendChild(d);n.e=d});
  [].forEach.call(el("duPan").querySelectorAll(".pad"),function(b,i){b.onpointerdown=function(e){e.preventDefault();hit(i)}})}
 function pct(){return Math.round(pts/(ch.length*2)*100)}
 function hit(i){if(!on_||fin[0]!==null)return;doAct(0,M[i]);var any=sp[0]===2,w=WIN[sp[0]],best=null,bd=w;ch.forEach(function(n){var d=Math.abs(n.t-t);if(!n.g&&!n.x&&(any||n.m===i)&&d<bd){bd=d;best=n}});
  if(best){best.g=1;pts+=bd<w*.5?2:1;best.e.classList.add("got");var g=el("ring");g.classList.add("hit");later(130,function(){g.classList.remove("hit")});tag(0,pct()+"%");note([523,659,784][i],.2,.07);if(bd<w*.5)burst(0,["#ff7fb4","#4a9bee","#45ad78"][i])}
  if(performance.now()-lastSend>190){lastSend=performance.now();send("h",{v:i,p:pct()})}}
 function done(){if(wait(fin))return;var top=Math.max.apply(null,fin.slice(0,N)),win=[];all(function(i){rig[i].groove=1;rig[i].up=1;rig[i].f=[0,3,0];if(top-fin[i]<=5)win.push(i)});tags(fin.map(function(q){return q+"%"}));var mine=win.indexOf(0)>=0;
  result(win.length>1?"你們都好棒":mine?"你贏了":"朋友贏了",win.length===N?"You all dance the same! All great":win.length>1?(mine?"You and "+fr(win[1])+" win the dance battle!":"Your friends win the dance battle! Great moves"):mine?"You win the dance battle!":fr(win[0])+" wins the dance battle! Great moves",win)}
 /* 隨便跳: any button counts for any move, with a wide window. For the youngest. */
 return{start:function(){tags();rig.forEach(function(C){C.up=1});msg("選速度","Pick your speed");panel('<div class="row"><button class="pink spd">'+lab("隨便跳","Any button")+'</button><button class="pink spd">'+lab("慢","Slow")+'</button><button class="pink spd">'+lab("快","Fast")+"</button></div>");
   on(".spd",function(i,b){if(sp[0]!==null)return;sfx("pop");sp[0]=[2,0,1][i];b.classList.add("on");send("sp",{v:sp[0]});if(wait(sp))msg("等朋友","Waiting for "+frs());go()})},
  on:function(m,w){if(m.t==="sp"&&sp[w]===null){sp[w]=m.v|0;go()}if(m.t==="h"&&M[m.v]&&mode==="play"){if(on_)tag(w,(+m.p||0)+"%");doAct(w,M[m.v])}if(m.t==="end"&&fin[w]===null){fin[w]=Math.max(0,Math.min(100,+m.p||0));if(on_)tag(w,fin[w]+"%");done()}},
  tick:function(dt){if(!on_||fin[0]!==null)return;t+=dt;var h=Math.floor(t/BEAT*2);if(h>beat){beat=h;var f=TUNE[(h>>1)%16];if(h%2===0){if(f)note(f,.32,.035);note(BASS[(h>>3)%4],.3,.05)}else note(1568,.04,.012)}
   var L=el("lane"),W=L.clientWidth,rg=el("ring"),x0=rg.offsetLeft+rg.offsetWidth/2,v=W/(4*BEAT);
   ch.forEach(function(n){var x=x0+(n.t-t)*v,hw=n.e.offsetWidth/2;if(!n.g&&!n.x&&t-n.t>WIN[sp[0]]){n.x=1}n.e.style.transform="translateX("+(x-hw)+"px)";n.e.style.visibility=x<-30||x>W+30?"hidden":"visible";if(n.x)n.e.style.opacity=.3});
   if(t>=end){fin[0]=pct();send("end",{p:fin[0]});if(wait(fin)){panel("");msg("等朋友","Waiting for "+frs())}done()}}}};
/* 圈叉: orange against blossom, and clover for a third player on a board of 4 by 4 (still three in a row). The loser starts next time. 幫忙 shows a good square on your own screen only. */
PLAY.ttt=function(){var Q=N<3?3:4,b=[],n=0,over=false,LINES=[],i,x,y;for(i=0;i<Q*Q;i++)b.push(-1);
 for(y=0;y<Q;y++)for(x=0;x<Q;x++)[[1,0],[0,1],[1,1],[-1,1]].forEach(function(d){var X=x+d[0]*2,Y=y+d[1]*2;if(X>=0&&X<Q&&Y<Q)LINES.push([0,1,2].map(function(k){return (y+d[1]*k)*Q+x+d[0]*k}))});
 if(carry.help===undefined)carry.help=!!(O.names&&O.names[O.me]&&O.names[O.me].en==="Milo");
 /* on screen 0 = me. Marks belong to the seat in the game, so they are the same on every device. */
 function turn(){return ((carry.first+n)%N-me+N)%N}
 function mark(w){return MARK[(me+w)%N]}
 function line(w){return LINES.filter(function(l){return l.every(function(c){return b[c]===w})})[0]}
 function tip(){var i,w,c,p=[];for(w=0;w<N;w++)for(i=0;i<b.length;i++)if(b[i]<0){b[i]=w;c=line(w);b[i]=-1;if(c)return i}
  for(i=0;i<b.length;i++)if(b[i]<0){var v=0;LINES.forEach(function(l){if(l.indexOf(i)>=0&&l.every(function(c){return b[c]<=0}))v+=1+l.filter(function(c){return b[c]===0}).length*3});p.push([v,i])}p.sort(function(q,z){return z[0]-q[0]});return p.length?p[0][1]:-1}
 function draw(){var bs=el("brd").children,t=!over&&carry.help&&turn()===0?tip():-1;for(var i=0;i<b.length;i++){bs[i].innerHTML=b[i]<0?"":mark(b[i]);bs[i].classList.toggle("tip",i===t)}all(function(i){el("tg"+i).style.outline=N>2&&!over&&i===turn()?"4px solid #ffc93c":""})}
 function say(){var w=turn();if(w===0)msg("換你","Your turn");else msg("換朋友",N<3?"Your friend's turn":fr(w)+"'s turn",true)}
 function put(c,w){b[c]=w;n++;note([587,440,494][w],.2,.07);doAct(w,"hop");var l=line(w);if(l||n===b.length){over=true;draw();if(l)l.forEach(function(q){el("brd").children[q].classList.add("win")});
   carry.first=((l?(me+w)%N:carry.first)+1)%N;
   if(l){msg("連線了","Three in a row!");all(function(i){rig[i].f=i===w?[0,3,0]:[2,0,2]})}else msg("平手","Nobody wins, nobody loses");
   later(2600,function(){el("duR").innerHTML="";result(l?(w?"朋友贏了":"你贏了"):"平手",l?(w?fr(w)+" wins!":"You win!"):"A tie! All great",l?[w]:[])})}
  else{draw();say()}}
 return{wipe:function(){[0,1,2].forEach(function(i){el("tg"+i).style.outline=""})},start:function(){tags();all(function(i){el("tg"+i).insertAdjacentHTML("beforeend",mark(i).replace("<svg",'<svg width="26" height="26"'))});
   el("duR").innerHTML='<button id="duH">'+lab("幫忙","Help")+"</button>";el("duH").classList.toggle("on",!!carry.help);el("duH").onclick=function(){carry.help=!carry.help;sfx("tap");el("duH").classList.toggle("on",carry.help);draw()};
   panel('<div id="brd"'+(Q>3?' class="q4"':"")+">"+b.map(function(){return "<button></button>"}).join("")+"</div>",N>2);on("#brd button",function(i){if(over||b[i]>=0||turn()!==0)return;send("x",{i:n,c:i});put(i,0)});draw();say()},
  info:function(){return{b:b,turn:turn(),tip:tip()}},
  on:function(m,w){if(m.t!=="x")return;if(!over&&m.i===n&&turn()===w&&b[m.c]===-1){put(m.c,w);var q=wait2;wait2=null;if(q)this.on(q[0],q[1])}else if(m.i===n+1)wait2=[m,w]}};
 var wait2};
/* 一起抓: a giant 地瓜球 runs away faster than one capybara can run. It is caught only when two are beside it (three for the last one when three play),
   and it slows down when they come from two sides. No clock and no losing; it tires after a few seconds, so two small children who both run straight at it still get it.
   The first player's device moves the ball. All devices use the same meadow and directions (the first player starts on the left). */
function mkFoe(){if(foe)return;var T=THREE,L=function(c){return new T.MeshLambertMaterial({color:c})},sp=new T.SphereGeometry(1,24,16);foe=new T.Group();foe.b=new T.Group();foe.add(foe.b);
 function b(p,c,x,y,z,a,e,f){var m=new T.Mesh(sp,L(c));m.position.set(x,y,z);m.scale.set(a,e||a,f||a);m.castShadow=true;p.add(m);return m}
 b(foe.b,"#f2a63a",0,.62,0,.46,.43,.46);[[.2,.85,.2],[-.25,.8,-.1],[.1,.6,-.42],[-.38,.6,.12],[.36,.55,-.12]].forEach(function(q){b(foe.b,"#f9bd5c",q[0],q[1],q[2],.1)});
 foe.e=[-1,1].map(function(s){b(foe.b,"#ffffff",s*.16,.74,.36,.12,.14,.1);return b(foe.b,"#2a1b25",s*.15,.74,.44,.06,.08,.04)});foe.m=b(foe.b,"#8a2f48",0,.52,.43,.08,.05,.04);
 foe.l=[-1,1].map(function(s){var g=new T.Group();g.position.set(s*.2,.28,0);b(g,"#c9772a",0,-.12,.03,.09,.15,.12);foe.add(g);return g});
 foe.r=[0,1,2].map(function(i){var m=new T.Mesh(new T.RingGeometry(.72,.92,28,1,-1.35,2.7),new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.7,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.09+i*.005;foe.add(m);return m});
 foe.p=[0,1,2].map(function(i){var m=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:i?"#ffffff":"#2f7fe0",transparent:true,opacity:i?.8:1,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;S.add(m);return m});
 S.add(foe)}
PLAY.chase=function(){var NEAR=1.85,RUN=3.1,got=0,A=[],ME,ht=[],want=null,keys={},still=0,b={x:0,z:-1.6,h:0,go:0},bt=null,sent=0,tired=0,rest=1.2,alone=0,told=0,age=0,v3=null,ray=null,done=false,wob=Math.random()*6;
 function d(p,q){return Math.hypot(p.x-q.x,p.z-q.z)}
 function keep(p,m){var l=Math.hypot(p.x,p.z);if(l>m){p.x*=m/l;p.z*=m/l}}
 function turn(p,x,z,dt){var a=Math.atan2(x,z)-p.h;p.h+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*11)}
 /* fewer messages when they go through the public relay */
 function slow(){return !!(window.CapyNet&&CapyNet.relay)}
 function count(){el("duR").innerHTML='<div class="duTag" style="position:static;transform:none"><b>'+got+" / 3</b></div>"}
 /* two players catch it; with three, the last one is big and needs all three. Nobody has to wait forever: it gets tired, sits down, and after a while two are enough. */
 function big(){return N>2&&got===2}
 function need(){return big()&&still<14?3:2}
 function near(r){return A.filter(function(p){return d(p,b)<r})}
 /* the ball's own thinking, only on the first player's device */
 function flee(dt){var fx=0,fz=0,n=0,ang=0,sp,L=[];tired+=dt;
  if(N>2&&tired>(big()?16:24)){if(!b.sit){b.sit=1;still=0;msg("球累了",big()?"The big one is tired! Everybody go to it":"It is tired! Go to it together")}still+=dt;b.go=0;b.slow=true;return}
  A.forEach(function(p){var q=d(p,b);if(q<3.1){n++;L.push(Math.atan2(p.x-b.x,p.z-b.z));var k=1/Math.max(.3,q*q);fx+=(b.x-p.x)/q*k||0;fz+=(b.z-p.z)/q*k||0}});
  if(!n){wob+=dt*.9;fx=Math.cos(wob)*.5;fz=Math.sin(wob*1.3)*.5;sp=.9}
  else{L.forEach(function(u){L.forEach(function(v){ang=Math.max(ang,Math.abs(Math.atan2(Math.sin(u-v),Math.cos(u-v))))})});sp=Math.max(2,3.7-Math.max(0,tired-4)*.2);if(n>1&&ang>1.15)sp*=.3}
  var l=Math.hypot(fx,fz)||1,r=Math.hypot(b.x,b.z);fx/=l;fz/=l;
  /* at the edge it slides along the fence instead of stopping there */
  if(r>FIELD-.9){var ox=b.x/r,oz=b.z/r,o=fx*ox+fz*oz;if(o>0){var tx=-oz,tz=ox,s=fx*tx+fz*tz>=0?1:-1,k=Math.min(1,(r-FIELD+.9)/.6);fx+=(tx*s-ox*.35-fx)*k;fz+=(tz*s-oz*.35-fz)*k}}
  b.x+=fx*sp*dt;b.z+=fz*sp*dt;keep(b,FIELD-.25);b.go=sp>1.5;b.slow=n>1&&sp<1.5;turn(b,n?fx:ME.x-b.x,n?fz:ME.z-b.z,dt)}
 function caught(){got++;rest=2.4;tired=still=0;b.sit=0;alone=0;count();foe.visible=false;burst.at=b;all(function(i){burst(i);doAct(i,"hop");rig[i].f=[0,3,0]});sfx(got<3?"ding":"win");
  if(got<3){msg("抓到了","Caught it together! "+got+" of 3");later(1500,function(){rig.forEach(function(C){C.f=[0,0,0]});if(big())msg("大地瓜球來了","Here comes a big one! It takes all three of you")})}
  else{done=true;msg("抓到了","Caught all three together!");later(1600,function(){calm();var w=[];all(function(i){w.push(i);rig[i].f=[0,3,0]});el("duR").innerHTML="";result("你們太棒了","You caught them all together!",w)})}}
 function fresh(){var X=0,Z=0;A.forEach(function(p){X-=p.x;Z-=p.z});var a=Math.atan2(X,Z);b.x=Math.sin(a)*2.2;b.z=Math.cos(a)*2.2;bt=null}
 /* one arc points at each player and turns green when that player is near enough */
 function rings(){foe.r.forEach(function(m,i){m.visible=i<N;if(i>=N)return;var p=A[i],on=d(p,b)<NEAR;m.rotation.z=Math.atan2(b.z-p.z,p.x-b.x);m.material.color.set(on?"#35b56a":"#ffffff");m.material.opacity=on?1:.65})}
 /* name tags show for the first seconds, then only the ring on the ground, so nothing hides the ball */
 function put(){all(function(i){var p=A[i],t=el("tg"+i),R=foe.p[i];R.visible=true;R.position.set(p.x,.085,p.z);R.scale.setScalar(i?1:1+Math.sin(performance.now()/250)*.05);t.style.opacity=age<6?1:0;v3.set(p.x,1.75,p.z).project(T3);t.style.left=(v3.x+1)/2*innerWidth+"px";t.style.top=Math.max(96,(1-v3.y)/2*innerHeight)+"px"})}
 return{start:function(){mkFoe();v3=new THREE.Vector3();ray=new THREE.Raycaster();var X0=N<3?[-2.6,2.6]:[-2.9,0,2.9];A=[];all(function(i){var p={x:X0[(me+i)%N],z:N>2&&(me+i)%N===1?2.9:2,h:Math.PI,go:0};A.push(p);rig[i].free=p;rig[i].g.scale.setScalar(.78)});ME=A[0];count();msg("一起抓地瓜球","Catch it together! Tap where to run");panel("")},
  point:function(x,y){var o=new THREE.Vector3(x/innerWidth*2-1,1-y/innerHeight*2,.5);ray.setFromCamera(o,T3);var t=-ray.ray.origin.y/ray.ray.direction.y;if(t>0){want={x:ray.ray.origin.x+ray.ray.direction.x*t,z:ray.ray.origin.z+ray.ray.direction.z*t};keep(want,FIELD)}},
  aim:function(x,z){want={x:x,z:z};keep(want,FIELD)},info:function(){return{me:A[0],he:A[1],all:A,need:need(),sit:!!b.sit,b:b,got:got,vis:foe.visible,slow:!!b.slow}},
  key:function(k,on){k={arrowup:"u",w:"u",arrowdown:"d",s:"d",arrowleft:"l",a:"l",arrowright:"r",d:"r"}[k];if(k)keys[k]=on},
  on:function(m,w){function ok(v){return typeof v==="number"&&isFinite(v)&&Math.abs(v)<9}
   if(m.t==="mv"&&ok(m.x)&&ok(m.z)){ht[w]={x:m.x,z:m.z};if(slot(w)!==pl[0])return;if(ok(m.bx)&&ok(m.bz)){if(!bt&&!foe.visible){b.x=m.bx;b.z=m.bz}bt={x:m.bx,z:m.bz};b.slow=!!m.w;if(m.w===2&&!b.sit)msg("球累了","It is tired! Go to it together");b.sit=m.w===2;foe.shown=1}else foe.shown=0}
   if(m.t==="got"&&slot(w)===pl[0]&&!done&&m.c===got+1)caught()},
  tick:function(dt){if(done){foe.visible=false;return}age+=dt;
   var kx=(keys.r?1:0)-(keys.l?1:0),kz=(keys.d?1:0)-(keys.u?1:0);if(kx||kz)want={x:ME.x+kx,z:ME.z+kz};
   ME.go=0;if(want){var q=d(want,ME);if(q<.08)want=null;else{var s=Math.min(q,RUN*dt),x=(want.x-ME.x)/q,z=(want.z-ME.z)/q;ME.x+=x*s;ME.z+=z*s;turn(ME,x,z,dt);ME.go=1;keep(ME,FIELD);if(kx||kz)want=null}}
   A.forEach(function(he,i){var h=ht[i];if(!i||!h)return;var g=d(h,he);he.go=g>.12;if(g>.02){turn(he,h.x-he.x,h.z-he.z,dt*(g>.1?1:0));var e=Math.min(1,dt*(slow()?5:9));he.x+=(h.x-he.x)*e;he.z+=(h.z-he.z)*e}});
   /* nobody stands inside the ball or the other player */
   if(foe.visible){var c=d(ME,b);if(c<.95&&c>.01){ME.x=b.x+(ME.x-b.x)/c*.95;ME.z=b.z+(ME.z-b.z)/c*.95}}A.forEach(function(he,i){if(!i)return;var c=d(ME,he);if(c<.9&&c>.01){var X=(ME.x-he.x)/c,Z=(ME.z-he.z)/c;ME.x+=(X*.6-Z*.5)*(.9-c);ME.z+=(Z*.6+X*.5)*(.9-c)}});keep(ME,FIELD);
   if(!me){if(rest>0){rest-=dt;if(rest<=0){fresh();foe.visible=true}}else{flee(dt);var far=slow()?NEAR+.4:NEAR,cn=0;A.forEach(function(p,i){if(d(p,b)<(i?far:NEAR)+(big()?.35:0))cn++});if(cn>=need()){send("got",{c:got+1});caught()}}}
   else{if(rest>0)rest-=dt;foe.visible=!!(foe.shown&&bt&&rest<=1.6);if(bt){var u=Math.min(1,dt*(slow()?6:10)),ux=bt.x-b.x,uz=bt.z-b.z,ul=Math.hypot(ux,uz);b.go=ul>.12;if(ul>.05)turn(b,ux,uz,dt);b.x+=ux*u;b.z+=uz*u}}
   if(foe.visible){rings();var n=performance.now()/1000,w=Math.sin(n*(b.go?20:6));foe.scale.setScalar(big()?1.45:1);foe.position.set(b.x+(b.slow?Math.sin(n*50)*.03:0),.03,b.z);foe.b.rotation.set(-.45,Math.sin(b.h)*.7,0);foe.b.position.y=Math.abs(w)*(b.go?.12:.03);foe.b.rotation.z=b.go?w*.12:0;foe.l.forEach(function(l,i){l.rotation.x=b.go?(i?w:-w)*.9:0;l.position.x=Math.cos(b.h)*(i?.2:-.2);l.position.z=-Math.sin(b.h)*(i?.2:-.2);l.rotation.y=b.h});foe.m.scale.y=b.go||b.slow?.09:.03;
    var cl=near(NEAR+.5).length;alone=cl===1?alone+dt:Math.max(0,alone-dt);told-=dt;if(alone>2.5&&told<=0){told=14;alone=0;msg("從兩邊圍住","One on each side!")}}
   put();sent+=dt;if(sent>(slow()?.25:.14)){sent=0;var o={x:+ME.x.toFixed(2),z:+ME.z.toFixed(2)};if(!me&&foe.visible){o.bx=+b.x.toFixed(2);o.bz=+b.z.toFixed(2);if(b.slow)o.w=b.sit?2:1}send("mv",o)}}}};
/* ---------- places, clothes and animal friends for the market and the photo booth ---------- */
var props=[],stall=null,PL={};
function mesh(p,kind,c,x,y,z,a,b,d,glow){var T=THREE,g={s:"SphereGeometry",b:"BoxGeometry",c:"CylinderGeometry",n:"ConeGeometry",t:"TorusGeometry"}[kind],k="g"+kind;
 mesh[k]=mesh[k]||(kind==="s"?new T[g](1,20,14):kind==="b"?new T[g](1,1,1):kind==="t"?new T[g](1,.16,10,30):kind==="n"?new T[g](1,1,20):new T[g](1,1,1,20));
 var m=new T.Mesh(mesh[k],new T.MeshLambertMaterial({color:c,emissive:glow||"#000000"}));m.position.set(x,y,z);m.scale.set(a,b===undefined?a:b,d===undefined?a:d);m.castShadow=!glow;p.add(m);return m}
function prop(){var g=new THREE.Group();g.visible=false;S.add(g);props.push(g);return g}
var SKY={day:null,night:["#1c2050","#4a3a78","#7a4f86"],snow:["#a9c9ee","#dcebfa","#f7fbff"],beach:["#6fc4f2","#c9ecfb","#ffe9c4"],stars:["#0c1036","#2a2166","#5b3a8c"],rainbow:["#8fd0ff","#dff3ff","#fff3f8"]};
function place(n){if(!SKY.hasOwnProperty(n))n="day";var q=SKY[n],e=env;if(PL.on===n)return;PL.on=n;
 if(q&&!PL[n])PL[n]=e.tex(256,256,function(g,w,h){var l=g.createLinearGradient(0,0,0,h);q.forEach(function(c,i){l.addColorStop(i/2,c)});g.fillStyle=l;g.fillRect(0,0,w,h);if(n==="night"||n==="stars")for(var i=0;i<(n==="stars"?150:60);i++){g.globalAlpha=Math.random()*.7+.3;g.fillStyle=i%5?"#ffffff":"#ffe9a0";g.fillRect(Math.random()*w,Math.random()*h*.7,i%7?1:2,i%7?1:2)}g.globalAlpha=1});
 S.background=q?PL[n]:e.day;S.fog.color.set({night:"#4a3a70",stars:"#3a2a70",snow:"#eaf3fc",beach:"#d8f0f8"}[n]||"#ffd9ea");
 e.ground.color.set({night:"#4d6a72",stars:"#5a4a90",snow:"#f4f9ff",beach:"#f5dfae"}[n]||"#b4dfc4");var dark=n==="night"||n==="stars";e.hemi.intensity=dark?1.25:1.8;e.hemi.color.set(dark?"#b9b4ff":"#eef4ff");e.sun.intensity=dark?1.5:1.8;e.sun.color.set(dark?"#ffd2a0":"#ffe6c8");e.trees.visible=n==="day"||n==="night"||n==="rainbow";
 if(!PL.x){PL.x={};var g=PL.x.snow=prop(),i,a;for(i=0;i<9;i++){a=(i/8-.5)*2.3;[0,1,2].forEach(function(k){mesh(g,"n",k%2?"#ffffff":"#e6f1fb",Math.sin(a)*8,.9+k*.75,-Math.cos(a)*8,1.1-k*.28,1.1,1.1-k*.28)})}mesh(g,"s","#ffffff",0,.55,-2.8,.62);mesh(g,"s","#ffffff",0,1.4,-2.8,.42);mesh(g,"n","#ff9f43",0,1.42,-2.36,.07,.3,.07).rotation.x=1.5;[-1,1].forEach(function(d){mesh(g,"s","#2a1b25",d*.14,1.52,-2.42,.05)});
  g=PL.x.beach=prop();mesh(g,"b","#58bfe6",0,.05,-12,44,.1,14);mesh(g,"b","#ffffff",0,.07,-4.95,44,.1,.22);mesh(g,"s","#ffd95a",3.4,4.4,-18,1.3,1.5,1.5,"#c89020");[-1,1].forEach(function(d){mesh(g,"c","#ffffff",d*3.4,1.2,-3,.05,2.4,.05);mesh(g,"n",d>0?"#ff8fc2":"#6fb0ff",d*3.4,2.5,-3,1.3,.6,1.3)});
  g=PL.x.stars=prop();mesh(g,"s","#ffe9a8",-3.6,5.2,-10,1.2,1.2,1.2,"#a08030");[[2.6,4.2,"#ff9fc8"],[4.4,2.6,"#7fd0ff"]].forEach(function(o){mesh(g,"s",o[2],o[0],o[1],-9,.6,.6,.6,"#40304a");mesh(g,"t","#ffe9c0",o[0],o[1],-9,1,1,.4,"#40304a").rotation.x=1.2});
  g=PL.x.rainbow=prop();["#ff6f7f","#ffb04a","#ffe45a","#6fd08a","#5fb0ff","#b08cff"].forEach(function(c,i){var m=new THREE.Mesh(new THREE.TorusGeometry(6.2-i*.36,.18,8,60,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));m.position.set(0,-.4,-8);g.add(m)});
  g=PL.x.night=prop();for(i=0;i<11;i++){a=(i-5)*.95;mesh(g,"s",i%2?"#ff7a5a":"#ffc24a",a,3.35-Math.cos(a*.9)*.18,-2.2,.2,.24,.2,i%2?"#c03a20":"#c08010")}mesh(g,"b","#6b4650",0,3.6,-2.2,10,.03,.03)}
 for(var k in PL.x)PL.x[k].visible=k===n}
var DRESS=[["沒有","Nothing"],["皇冠","Crown"],["墨鏡","Sunglasses"],["花朵","Flower"],["帽子","Party hat"],["橘子","Orange"],["蝴蝶結","Bow"],["圍巾","Scarf"]];
function dress(i,n){var C=cap[i],g=C.wear,k;if(C.wn===n)return;C.wn=n;while(g.children.length)g.remove(g.children[0]);while(C.neck.children.length)C.neck.remove(C.neck.children[0]);
 if(n===1){mesh(g,"c","#ffd34d",0,.52,-.02,.27,.16,.27,"#6a4a00");for(k=0;k<6;k++){var a=k*1.047;mesh(g,"n","#ffd34d",Math.cos(a)*.23,.68,-.02+Math.sin(a)*.23,.07,.2,.07,"#6a4a00");mesh(g,"s",k%2?"#ff5f8f":"#5aa9ff",Math.cos(a)*.27,.52,-.02+Math.sin(a)*.27,.04)}}
 if(n===2){[-1,1].forEach(function(d){var m=mesh(g,"s","#2a2438",d*.21,.14,.48,.18,.14,.07);m.rotation.y=d*.35;mesh(g,"s","#8f86c0",d*.16,.19,.54,.035,.025,.02)});mesh(g,"b","#2a2438",0,.17,.54,.16,.035,.04)}
 if(n===3){for(k=0;k<5;k++)mesh(g,"s","#ff8fc2",.3+Math.cos(k*1.257)*.12,.46+Math.sin(k*1.257)*.12,.12,.09,.09,.05);mesh(g,"s","#ffd95a",.3,.46,.16,.06)}
 if(n===4){mesh(g,"n","#6fb0ff",0,.72,-.02,.24,.6,.24);[.52,.68,.84].forEach(function(y,q){mesh(g,"t",q%2?"#ffd95a":"#ff8fc2",0,y,-.02,.225-q*.062,.225-q*.062,.12).rotation.x=1.5708});mesh(g,"s","#ffd95a",0,1.03,-.02,.08)}
 if(n===5){mesh(g,"s","#ff9f2e",0,.55,-.05,.2,.18,.2);mesh(g,"s","#5fb86a",.05,.74,-.05,.12,.03,.07)}
 if(n===6){[-1,1].forEach(function(d){var m=mesh(g,"n","#ff5f8f",d*.16,.5,.12,.13,.24,.08);m.rotation.z=d*1.57});mesh(g,"s","#ff8fb4",0,.5,.14,.065)}
 if(n===7){var m=mesh(C.neck,"t","#ef5f5f",0,.86,.5,.47,.42,.75);m.rotation.x=.75;mesh(C.neck,"b","#ef5f5f",.2,.55,.86,.17,.46,.07).rotation.z=.12;mesh(C.neck,"b","#ffffff",.225,.37,.87,.175,.06,.075).rotation.z=.12}}
/* a customer: pig, two ducks, turtle or bunny */
function animal(t){var g=new THREE.Group(),b=new THREE.Group(),c=[["#f4a9c4","#ffd3e2"],["#ffd95a","#fff0b0"],["#9fcf8e","#e8dcae"],["#fff6ee","#ffd6e4"],["#c9b8f0","#efe6ff"]][t],y=t===1||t===3&&0?1:1.05,z=.42;g.add(b);function m(k,q,x,yy,zz,a,e,f){return mesh(b,k,q,x,yy,zz,a,e,f)}
 m("s",c[0],0,.6,0,.5,.52,.46);m("s",c[1],0,.55,.2,.36,.38,.32);m("s",c[0],0,y+.15,.12,.42,.39,.38);
 [-1,1].forEach(function(d){m("s","#2a1b25",d*.17,y+.22,z+.04,.06,.075,.04);m("s","#ffffff",d*.16,y+.25,z+.08,.02);m("s","#ff9fbc",d*.27,y+.08,z-.02,.07,.05,.04);m("s",c[0],d*.24,.12,.12,.16,.12,.2);
  if(t===0){m("n",c[0],d*.26,y+.55,.08,.14,.24,.08).rotation.z=-d*.4;m("s","#b85a7c",d*.06,y+.08,z+.17,.025,.04,.02)}if(t===3||t===4){m("s",c[0],d*.17,y+.72,.05,.1,.34,.08);m("s","#ffb0cb",d*.17,y+.72,.12,.05,.25,.03)}if(t===1)m("s",c[0],d*.48,.62,.02,.12,.28,.3)});
 if(t===0)m("c","#ee8fae",0,y+.08,z+.08,.15,.14,.12).rotation.x=1.5708;if(t===1){m("s","#ff9f2e",0,y+.08,z+.1,.18,.07,.16)}else if(t!==0)m("s","#7a3f50",0,y+.06,z+.04,.06,.02,.02);
 if(t===2){m("s","#6f9a6a",0,.62,-.22,.56,.56,.4)}g.b=b;g.t=0;return g}

/* ---------- 夜市: the server sees the orders, the cook makes them, so they have to talk. Swap after three customers. ---------- */
var BALL='<svg viewBox="0 0 48 48"><circle cx="24" cy="25" r="17" fill="#f2a63a" stroke="#b8701a" stroke-width="2"/><circle cx="18" cy="19" r="5" fill="#ffd48a"/><path d="M30 33q4-2 5-7" stroke="#c98020" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>';
var TEAS=[["奶茶","Milk tea","#d9a878"],["草莓","Strawberry","#ff9fbe"],["抹茶","Matcha","#9ccf7a"]];
function tea(i){return '<svg viewBox="0 0 48 48"><path d="M28 14L33 2" stroke="#ff6fb0" stroke-width="4" stroke-linecap="round"/><path d="M11 13h26l-4 31H15z" fill="'+TEAS[i][2]+'" stroke="#7a5a4a" stroke-width="2"/><path d="M9 13h30" stroke="#7a5a4a" stroke-width="4" stroke-linecap="round"/><g fill="#4a2a20"><circle cx="19" cy="39" r="3"/><circle cx="25" cy="40" r="3"/><circle cx="30" cy="38" r="3"/><circle cx="22" cy="33" r="3"/><circle cx="28" cy="32" r="3"/></g></svg>'}
function food(o){return '<span class="row">'+(o.b?BALL+"<span>"+o.b+"</span>":"")+"</span>"+(o.c?'<span class="row">'+tea(o.c-1)+"</span>":"")}
PLAY.market=function(){var ord=[],half=0,served=0,nxt=0,cus=[null,null],tray={b:0,c:0,r:0},fry=0,cook=false,job="",PER=6/N,bub=[],cust=[null,null],busy=false,GAP=[1.75,3.15];
 (function(){var x=sid*13+num*77;function r(n){x=(x*1103515245+12345)%2147483648;return Math.floor(x/65536)%n}var last="";for(var i=0;i<6;i++){var o;do{o={b:i===1&&N<3?0:1+r(i<3?3:4),c:i===0&&N<3?0:1+r(3)}}while(o.b+"/"+o.c===last);last=o.b+"/"+o.c;o.a=(i*2+sid)%5;ord.push(o)}})();
 function SX(){return N<3?[-2,-.45]:[-1.2,-2.35,-.05]}
 function build(){if(!stall){stall=prop();var i;mesh(stall,"b","#b8744a",-1.2,.4,.95,3.5,.8,.7);mesh(stall,"b","#f7dcae",-1.2,.83,.95,3.7,.08,.85);for(i=0;i<8;i++){var a=mesh(stall,"b",i%2?"#ffffff":"#ef6a5a",-2.75+i*.443,2.62,.75,.443,.06,1.5);a.rotation.x=.28;mesh(stall,"s",i%2?"#ffffff":"#ef6a5a",-2.75+i*.443,2.4,1.47,.22,.14,.05)}
   [-2.9,.5].forEach(function(x){mesh(stall,"c","#8d625c",x,1.4,.2,.06,2.8,.06)});[-2.6,-1.2,.2].forEach(function(x,k){mesh(stall,"s",k%2?"#ffc24a":"#ff6a4a",x,2.12,1.35,.17,.21,.17,k%2?"#c08010":"#b03018")});
   var bk=mesh(stall,"c","#ef6a5a",-2.5,1.02,1,.22,.32,.2);[0,1,2,3].forEach(function(k){mesh(stall,"s","#f2a63a",-2.5+Math.cos(k*1.6)*.1,1.22,1+Math.sin(k*1.6)*.1,.1)});TEAS.forEach(function(t,k){mesh(stall,"c",t[2],-.35+k*.3,1.05,1,.1,.36,.1);mesh(stall,"c","#ff6fb0",-.32+k*.3,1.3,1,.02,.3,.02)})}
  stall.visible=true;rig.forEach(function(C,i){C.free={x:SX()[i],z:-.15,h:0,go:0};if(N>2)C.g.scale.setScalar(.8)})}
 function enter(s){var o=nxt<(half+1)*PER?ord[nxt++]:null;cus[s]=o;if(cust[s]){S.remove(cust[s]);cust[s]=null}if(o){var g=cust[s]=animal(o.a);g.scale.setScalar(.95);g.position.set(6,.06,.75);g.to=GAP[s];S.add(g)}draw()}
 function draw(){bub.forEach(function(e,s){var o=cus[s];e.style.visibility=o?"visible":"hidden";if(!o)return;e.innerHTML=cook&&!e.tell?"<span>?</span>":food(o);e.disabled=false;e.classList.toggle("can",!cook&&full())});
  var t=el("tray");if(t){t.classList.toggle("go",full());var h="";for(var i=0;i<tray.b;i++)h+=BALL.replace("<svg",'<svg class="'+(cook&&i>=tray.b-fry?"raw":"")+'"');if(tray.c)h+=tea(tray.c-1);t.innerHTML=h||lab(cook?"煮什麼":"朋友在煮",cook?"What did they order?":N<3?"Your friend is cooking":"Your friends are cooking")}
  var d=el("mkR");if(d)d.disabled=mine()||fry>0||!(job==="b"?tray.b:job==="c"?tray.c:tray.b||tray.c);var q=el("mkB");if(q)q.style.display=full()?"":"none";[].forEach.call(el("duPan").querySelectorAll(".mk"),function(b){b.disabled=mine()})}
 /* tray.r: 1 = the balls are ready, 2 = the tea is ready. With two players one cook does both; with three each has one. */
 function bits3(){return job==="b"?1:job==="c"?2:3}
 function mine(){return !!(tray.r&bits3())&&cook}
 function full(){return tray.r===3}
 function jobOf(i){var k=((me+i-half-carry.first)%N+2*N)%N;return k===0?"":N<3?"bc":k===1?"b":"c"}
 function push(){send("k",{h:half,b:tray.b,c:tray.c,r:tray.r&bits3()})}
 function count(){el("duR").innerHTML='<div class="duTag" style="position:static;transform:none"><b>'+served+" / 6</b></div>"}
 function role(){busy=false;job=jobOf(0);cook=!!job;tray={b:0,c:0,r:0};fry=0;count();
  if(cook){panel('<div id="tray"></div><div class="cook">'+(job==="c"?"":'<button class="mk">'+BALL+"<small>+1</small></button>")+(job==="b"?[]:TEAS).map(function(t,i){return '<button class="mk">'+tea(i)+lab(t[0],t[1])+"</button>"}).join("")+'<button id="mkC" class="mk">'+lab("重來","Start over")+'</button><button id="mkR" class="pink">'+lab("好了","Ready")+"</button></div>",true);
   var K=[].concat(job==="c"?[]:[0],job==="b"?[]:[1,2,3],[4]);
   on(".mk",function(i){if(mine())return;i=K[i];if(i===0){if(tray.b>=5)return;tray.b++;fry++;note(200,.25,.03);later(1300,function(){if(fry>0)fry--;note(700,.08,.05);draw()})}else if(i<4){tray.c=tray.c===i?0:i;note(500+i*60,.2,.05)}else{if(job!=="c")tray.b=fry=0;if(job!=="b")tray.c=0;sfx("tap")}draw();push()});
   el("mkR").onclick=function(){if(mine())return;tray.r|=bits3();sfx("ding");draw();push();if(full())msg("給朋友了",fr(server())+" serves it now");else msg("等朋友","The other cook is not ready yet")};
   if(N<3)msg("你來煮","You cook! Ask your friend what to make");else if(job==="b")msg("你來做地瓜球","You fry the sweet potato balls! Ask "+fr(server())+" how many");else msg("你來做奶茶","You make the tea! Ask "+fr(server())+" which one")}
  else{panel('<div id="tray"></div><div class="row"><button id="mkB">'+lab("退回","Send back")+'</button><button id="mkT">'+lab("告訴朋友","Show the cook")+"</button></div>",true);
   el("mkB").onclick=function(){if(!full())return;tray.r=0;sfx("tap");send("back",{h:half});draw()};el("mkT").onclick=function(){sfx("pop");send("tell",{});el("mkT").disabled=true;later(4000,function(){var b=el("mkT");if(b)b.disabled=false})};msg("你來賣","You serve! Tell "+frs()+" the orders")}
  bub.forEach(function(e){e.tell=0});enter(0);enter(1);layout()}
 function server(){var w=0;all(function(i){if(!jobOf(i))w=i});return w}
 function ok(s){return cus[s]&&cus[s].b===tray.b&&cus[s].c===tray.c}
 function serve(s){var g=cust[s],n=++served;tray={b:0,c:0,r:0};fry=0;cus[s]=null;count();sfx("win");if(g){g.happy=1;burst.at=g.position;burst(1)}all(function(i){doAct(i,"hop")});msg("對了","Yum! Just what they ordered");draw();
  later(1700,function(){cust[s]&&(cust[s].to=7);if(n===6)end();else if(n%PER===0){msg(N<3?"換你"+(cook?"賣":"煮"):"大家換","Swap jobs!");busy=true;later(1700,function(){half++;role()})}else{enter(s);if(cook&&!tray.r)msg("你來煮","What's next? Ask "+fr(server())+"",true)}})}
 function wrong(s){var g=cust[s];if(g)g.no=.9;sfx("buzz");msg("不對","Not what they ordered!");var e=bub[s];e.classList.add("bad");later(900,function(){e.classList.remove("bad")})}
 function end(){busy=true;later(900,function(){wipe();calm();var w=[];all(function(i){w.push(i);rig[i].f=[0,3,0]});el("duR").innerHTML="";result("你們賣完了","Sold out! You fed all 6 customers together",w)})}
 function wipe(){cust.forEach(function(g){if(g)S.remove(g)});cust=[null,null];bub.forEach(function(e){e.remove()});bub=[]}
 return{cam:{hw:3.75,tall:3.25,cx:.45,cy:1.35},wipe:wipe,start:function(){place("night");build();bub=[0,1].map(function(s){var e=document.createElement("button");e.className="duBub";ui.appendChild(e);e.onclick=function(){if(cook||busy||!full()||!cus[s])return;if(ok(s)){send("give",{h:half,w:s});serve(s)}else{send("bad",{w:s});wrong(s)}};return e});role()},
  spots:function(){[0,1].forEach(function(s){var v=new THREE.Vector3(GAP[s],1.95,.75).project(T3);if(bub[s]){bub[s].style.left=(v.x+1)/2*innerWidth+"px";bub[s].style.top=Math.max(150,(1-v.y)/2*innerHeight)+"px"}});all(function(i){var v=new THREE.Vector3(SX()[i],.5,1.4).project(T3),t=el("tg"+i);t.style.left=(v.x+1)/2*innerWidth+"px";t.style.top=Math.min(rect[3],(1-v.y)/2*innerHeight+18)+"px"})},
  info:function(){return{cook:cook,job:job,slot:cus,tray:tray,fry:fry,served:served,half:half}},
  on:function(m,w){var j=jobOf(w);if(m.t==="k"&&j&&m.h===half&&!busy){var was=full(),k=j==="b"?1:j==="c"?2:3;if(k&1)tray.b=Math.max(0,Math.min(5,m.b|0));if(k&2)tray.c=Math.max(0,Math.min(3,m.c|0));tray.r=tray.r&~k|m.r&k;if(full()&&!was){sfx("ding");if(!cook)msg("給客人","Tap the customer who ordered this");else msg("給朋友了",fr(server())+" serves it now")}draw()}
   if(m.t==="back"&&cook&&m.h===half){tray.r=0;msg("重來","Sent back. Ask what to change");draw()}
   if(m.t==="tell"&&cook){bub.forEach(function(e){e.tell=1});sfx("pop");draw();later(4000,function(){bub.forEach(function(e){e.tell=0});draw()})}
   if(m.t==="give"&&cook&&m.h===half&&cus[m.w])serve(m.w);if(m.t==="bad"&&cook&&cust[m.w])wrong(m.w)},
  tick:function(dt){cust.forEach(function(g){if(!g)return;g.t+=dt;var dx=g.to-g.position.x,mv=Math.abs(dx)>.03;g.position.x+=dx*Math.min(1,dt*3.2);if(g.no>0)g.no-=dt;var hop=g.happy?Math.abs(Math.sin(g.t*8))*.3:mv?Math.abs(Math.sin(g.t*9))*.12:0;g.position.y=.06+hop;g.rotation.y=(mv?-.8:-.3)+(g.no>0?Math.sin(g.no*24)*.5:0);g.b.scale.y=1+Math.sin(g.t*2.4)*.015})}}};

/* ---------- 拍照: both dress up and pose, then one tap takes the picture on both tablets ---------- */
var POSES=[["站好","Stand",""],["坐高","Sit up","up"],["跳跳","Jump","jump"],["趴下","Lie down","flop"],["抱抱","Hug","hug"],["轉身","Turn around","back"],["倒立","Upside down","hand"],["揮手","Wave","wave"]];
var LOOKS=[["平常","Normal",[0,0]],["大笑","Laugh",[0,3]],["吐舌","Tongue",[0,1]],["親親","Kiss",[3,2]],["鼓臉","Puff",[0,4]],["對眼","Cross-eyed",[1,1]],["大眼","Big eyes",[2,0]],["眨眼","Wink",[4,3]]];
var PLACES=[["櫻花","Blossoms","day"],["夜市","Night market","night"],["雪地","Snow","snow"],["海邊","Beach","beach"],["星空","Stars","stars"],["彩虹","Rainbow","rainbow"]];
PLAY.photo=function(){var shots=0,my=[0,0,0],tab=0,bg=0,cd=0,want=0,TABS=[["姿勢","Pose",POSES],["表情","Face",LOOKS],["打扮","Dress up",DRESS],["背景","Place",PLACES]];
 function wear(i,l){var C=rig[i],p=POSES[l[0]][2];C.pose=p==="wave"?"wave":p==="up"||p==="back"?"":p;C.up=p==="up"||p==="wave"?1:0;C.back=p==="back"?1:0;var f=LOOKS[l[1]][2];C.f=[f[0],f[1],0];dress(i,l[2])}
 function draw(){panel('<div class="tabs">'+TABS.map(function(t,i){return '<button class="tb'+(i===tab?" on":"")+'">'+lab(t[0],t[1])+"</button>"}).join("")+'</div><div class="opts">'+TABS[tab][2].map(function(o,i){return '<button class="op'+(i===(tab===3?bg:my[tab])?" on":"")+'">'+lab(o[0],o[1])+"</button>"}).join("")+'</div><div class="row"><button id="phA">'+lab("相簿","Album")+'</button><button id="phS" class="pink">'+lab("拍照","Take the picture")+"</button></div>",true);
  on(".tb",function(i){tab=i;sfx("tap");draw()});on(".op",function(i){sfx("pop");if(tab===3){bg=i;place(PLACES[i][2]);send("bg",{v:i})}else{my[tab]=i;wear(0,my);send("ph",{l:my})}draw()});
  el("phA").onclick=function(){sfx("tap");album()};el("phS").onclick=function(){if(cd)return;send("snap");snap()}}
 function snap(){if(cd)return;cd=1;shut();cam.tall=3.2;cam.cy=1.35;panel("");msg("一二三","Hold still...");[3,2,1].forEach(function(n,k){later(k*850,function(){var e=el("cd")||ui.appendChild(document.createElement("div"));e.id="cd";e.textContent=n;note(520,.15,.06)})});
  later(2550,function(){var e=el("cd");if(e)e.remove();want=1;note(1200,.08,.08);var f=document.createElement("div");f.id="flash";ui.appendChild(f);later(800,function(){f.remove()})});later(4700,function(){cd=0;cam.tall=2.5;cam.cy=1.12;var v=el("shot");if(v)v.remove();msg("再拍一張","One more?",true);draw()})}
 function grab(){want=0;O.R.render(S,T3);var W=innerWidth,H=innerHeight,cv=O.R.domElement,k=cv.width/W,h=Math.min(H-8,W*.75),w=h*4/3;if(w>W){w=W;h=w*.75}var v=new THREE.Vector3(0,1.4,0).project(T3),cy=(1-v.y)/2*H,x=(W-w)/2,y=Math.max(0,Math.min(H-h,cy-h*.5));
  var c=document.createElement("canvas");c.width=840;c.height=700;var g=c.getContext("2d");g.fillStyle="#fffdf8";g.fillRect(0,0,840,700);g.drawImage(cv,x*k,y*k,w*k,h*k,20,20,800,600);var d=new Date(),n=O.names||[];g.fillStyle="#7a5a9a";g.font="800 32px system-ui,'PingFang TC'";g.textBaseline="middle";g.fillText("♥ "+rig.map(function(C,i){return n[slot(i)]}).map(function(q){return q&&q.en||"Capybara"}).join(" & "),30,660);g.textAlign="right";g.font="700 26px system-ui";g.fillText(d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate(),812,660);
  shots++;var j=c.toDataURL("image/jpeg",.8);PHOTO.add(j,function(ok){msg(ok?"拍好了":"沒有相簿",ok?"Saved in your album!":"This device can't keep pictures")});var im=new Image();im.id="shot";im.src=j;im.style.cssText="position:absolute;left:50%;top:54%;height:62%;max-width:88vw;object-fit:contain;transform:translate(-50%,-50%) rotate(-3deg);border-radius:6px;box-shadow:0 8px 30px #0006;pointer-events:none";ui.appendChild(im)}
 function good(l){return Array.isArray(l)&&l.length===3&&l.every(function(v){return Number.isInteger(v)&&v>=0&&v<8})}
 var cam=N<3?{hw:2.1,tall:2.5,cx:0,cy:1.12,spread:1.12}:{hw:2.75,tall:2.5,cx:0,cy:1.12,spread:1.02};
 return{cam:cam,start:function(){tags();all(function(i){wear(i,my)});msg("一起拍照","Pick a pose and a place, then take the picture");draw()},wipe:function(){var v=el("shot");if(v)v.remove();shut()},info:function(){return{shots:shots,cd:cd}},
  on:function(m,w){if(m.t==="ph"&&good(m.l))wear(w,m.l);if(m.t==="bg"&&PLACES[m.v]){bg=m.v;place(PLACES[bg][2]);if(tab===3&&!cd)draw()}if(m.t==="snap")snap()},after:function(){if(want)grab()}}};
/* the album lives on this device only (IndexedDB), newest first, up to 200 pictures */
var PHOTO={db:null,mem:[],open:function(fn){if(PHOTO.db)return fn(PHOTO.db);try{var q=indexedDB.open("ka-capy-album",1);q.onupgradeneeded=function(){q.result.createObjectStore("p",{autoIncrement:true})};q.onsuccess=function(){PHOTO.db=q.result;fn(PHOTO.db)};q.onerror=function(){fn(null)}}catch(e){fn(null)}},
 add:function(j,fn){PHOTO.open(function(db){if(!db){PHOTO.mem.unshift(j);return fn(false)}try{var t=db.transaction("p","readwrite"),s=t.objectStore("p");s.add({j:j,t:Date.now()});var c=s.count();c.onsuccess=function(){if(c.result>200){var k=s.openKeyCursor();k.onsuccess=function(){if(k.result)s.delete(k.result.key)}}};t.oncomplete=function(){fn(true)};t.onerror=t.onabort=function(){fn(false)}}catch(e){fn(false)}})},
 all:function(fn){PHOTO.open(function(db){if(!db)return fn(PHOTO.mem);try{var q=db.transaction("p").objectStore("p").getAll();q.onsuccess=function(){fn(q.result.map(function(o){return o.j}).reverse())};q.onerror=function(){fn([])}}catch(e){fn([])}})}};
function shut(){var a=el("duAlb");if(a)a.remove()}
function album(){build();shut();var a=document.createElement("div"),n=0;a.id="duAlb";document.body.appendChild(a);["pointerdown","touchstart","click"].forEach(function(e){a.addEventListener(e,function(v){v.stopPropagation()})});
 PHOTO.all(function(L){function draw(){a.innerHTML=(L.length?'<img alt="" src="'+L[n]+'">':"<p>"+lab("還沒有相片","No pictures yet. Take one in the photo booth!")+"</p>")+'<div class="row">'+(L.length>1?'<button id="alP" aria-label="Newer">◀</button><button id="alN" aria-label="Older">▶</button>':"")+(L.length?'<p style="font-size:16px">'+(n+1)+" / "+L.length+"</p>":"")+'<button id="alX" class="pink">'+lab("關","Close")+"</button></div>";
   el("alX").onclick=function(){sfx("tap");shut()};if(L.length>1){el("alP").disabled=n===0;el("alN").disabled=n===L.length-1;el("alP").onclick=function(){n--;draw()};el("alN").onclick=function(){n++;draw()}}}draw()})}

window.CapyDuo={init:function(o){O=o;build()},receive:receive,menu:menu,album:album,invite:function(id){if(!O||!info(id)||open)return;show();invite(id)},
 /* u = the slot of the player who went away; nothing = everybody */
 left:function(u){if(!open)return;if(u!==undefined&&(mode==="menu"||here().length>1))return lost(u);if(mode==="ask")hide();else gone()},isOpen:function(){return open},asking:function(){return open&&mode==="ask"},
 __test:{state:function(){return{open:open,mode:mode,game:game,num:num,sid:sid,n:N,pl:pl,slot:O&&O.me,msg:ui&&el("duMsg").innerText,faces:rig.map(function(r){return r.f}),missing:Object.keys(missing)}},play:function(){return G}}};
})();
