
/* ---------- Milo: spoken instructions while he plays (Mandarin, like every voice here) ----------
   1. a pink button shows up: say what it does, once in a while (each button again after 90 seconds)
   2. nothing happens for a while: say one thing to do and point at its button. Waits longer each time, then keeps quiet until he plays again.
   Never while something else is being said, during an activity, or before the first-visit hand (guide) is done. */
var CO={eat:"按一下，吃蘋果",drink:"按一下，喝水",bath:"按一下，泡溫泉",shower:"按一下，洗澡",pee:"按一下，尿尿",poop:"按一下，去便便",play:"按一下，玩球",sleep:"按一下，睡覺",dig:"按一下，挖寶石",climb:"按一下，爬高高",tube:"按一下，鑽隧道",up:"按一下，走上橋",down:"按一下，走下橋",slide:"按一下，溜下去",see:"按一下，坐蹺蹺板",
 z_boat:"按一下，坐天鵝船",z_hop:"按一下，跳荷葉",z_fish:"按一下，餵小魚",z_sled:"按一下，滑雪",z_man:"按一下，堆雪人",z_skate:"按一下，溜冰",z_fire:"按一下，烤火",z_jump:"按一下，彈果凍",z_swing:"按一下，盪鞦韆",z_shake:"按一下，搖橘子樹",z_kite:"按一下，放風箏",z_ham:"按一下，敲敲敲",z_tea:"按一下，上樹屋",z_feed:"按一下，餵寶寶",z_rock:"按一下，搖搖寶寶",z_cud:"按一下，抱抱寶寶",
 z_train:"按一下，坐火車",z_fly:"按一下，坐熱氣球",z_wheel:"按一下，坐摩天輪",z_wet:"按一下，甩甩水",z_pull:"按一下，用力拔",b_rail:"按一下，鋪鐵路",b_cloth:"按一下，搭氣球",b_pump:"一直按，把氣球吹大",b_seed:"按一下，種蘿蔔",
 v_hi:"按一下，打招呼",v_follow:"按一下，帶朋友一起走",v_share:"按一下，分朋友吃",v_play:"按一下，跟朋友玩球",v_soak:"按一下，一起泡溫泉",d_boop:"按一下，碰碰鼻子",d_ball:"按一下，傳球給朋友",d_splash:"按一下，潑水",stack:"按一下，坐到朋友背上",push:"按一下，用力推",off:"按一下，下來",w_snow:"按一下，丟雪球",hs:"按一下，玩躲貓貓",games:"按一下，一起玩遊戲",t1:"按一下，直直走",t2:"按一下，轉彎",q_dig:"按一下，一起挖"};
/* what to say when he stops: [button to point at, Mandarin, English, only if] */
var COI=[["joy","推這個圓圈，走一走","Push this circle to walk"],["bFollow","按這裡，跟著朋友走","Tap here to walk with your friend",function(){return mate&&!fol}],["bMap","按地圖，去別的地方玩","Tap the map to go somewhere new"],["eat","肚子餓了，按這裡吃飯","Hungry? Tap here to eat"],["bJump","按這裡，跳高高","Tap here to jump high"],["bath","按這裡，泡溫泉","Tap here for the hot spring"],["bCoop","按這裡，找朋友","Tap here to find your friend",function(){return mate&&gap()>6}],["play","按這裡，玩球","Tap here to play ball"]];
if(EASY)(function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]})({別:"ㄅㄧㄝˊ",力:"ㄌㄧˋ",圓:"ㄩㄢˊ",圈:"ㄑㄩㄢ",就:"ㄐㄧㄡˋ",己:"ㄐㄧˇ",粉:"ㄈㄣˇ",肚:"ㄉㄨˋ",背:"ㄅㄟˋ",自:"ㄗˋ",變:"ㄅㄧㄢˋ",鑽:"ㄗㄨㄢ",囉:"ㄌㄨㄛ˙"});
var coT=0,coN=0,coI=0,coAt={},coSaid=0,coMap=false,coHand=0,coLog=[],coPos=[0,0];
function coSay(zh,en){coSaid=fNow;coLog.push(zh);say(zh,en)}
/* quiet = nobody is talking right now */
function coQuiet(){try{if(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending))return false}catch(e){}return fNow-coSaid>3.5&&!$("say").classList.contains("show")}
function coReset(){coT=0;coN=0;if(coHand>0){coHand=0;$("hand").classList.add("hide")}}
function coPoint(e){var H=$("hand"),r=e.getBoundingClientRect();if(!r.width)return;H.style.left=(r.left+r.width/2)+"px";H.style.top=(r.top+r.height*.45)+"px";H.classList.remove("hide");coHand=4}
function coEl(id){return $(id)||$("bar").querySelector("[data-id="+id+"]:not(.off)")}
function coachStep(dt){if(!EASY||!st.started)return;if(coHand>0&&(coHand-=dt)<=0)$("hand").classList.add("hide");
 var open=!$("map").classList.contains("hide");if(open&&!coMap){coReset();coSay("想去哪裡？按一個地方","Where to go? Tap a place")}coMap=open;
 if((mem.tut||0)<GUIDE.length)return;
 var busyNow=st.act||st.ride||hs||hopping||open||fol||!$("cpanel").classList.contains("hide")||!$("pick").classList.contains("hide");
 if(st.mv||jn||busyNow||Math.hypot(st.x-coPos[0],st.z-coPos[1])>.3){coPos=[st.x,st.z];coReset()}if(busyNow)return;
 if(!coQuiet())return;
 var b=$("hint").querySelector("button"),id=b&&b.dataset.h;if(id&&CO[id]&&!st.mv&&!(fNow-coAt[id]<90)){coAt[id]=fNow;coPoint(b);coSay(CO[id],b.querySelector("small").textContent);coT=0;return}
 coT+=dt;if(coN>3||coT<[9,14,22,35][coN])return;coT=0;coN++;
 if(id&&CO[id]&&coN%2){coPoint(b);coSay(CO[id],b.querySelector("small").textContent);return}
 for(var i=0;i<COI.length;i++){var c=COI[coI++%COI.length],e=coEl(c[0]);if(!e||!e.offsetWidth||c[3]&&!c[3]())continue;coPoint(e);coSay(c[1],c[2]);return}}
plugStep.push(coachStep);
