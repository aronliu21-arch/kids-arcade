
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
/* spoken voice: Mandarin only (no Cantonese, no English); English stays on screen */
KAVoice.mandarinOnly(true);
var ZY={九:"ㄐㄧㄡˇ",縮:"ㄙㄨㄛ",次:"ㄘˋ",試:"ㄕˋ",這:"ㄓㄜˋ",換:"ㄏㄨㄢˋ",選:"ㄒㄩㄢˇ",五:"ㄨˇ",撿:"ㄐㄧㄢˇ",起:"ㄑㄧˇ",藏:"ㄘㄤˊ",直:"ㄓˊ",轉:"ㄓㄨㄢˇ",彎:"ㄨㄢ",橋:"ㄑㄧㄠˊ",溜:"ㄌㄧㄡ",滑:"ㄏㄨㄚˊ",梯:"ㄊㄧ",下:"ㄒㄧㄚˋ",完:"ㄨㄢˊ",成:"ㄔㄥˊ",隧:"ㄙㄨㄟˋ",道:"ㄉㄠˋ",果:"ㄍㄨㄛˇ",屋:"ㄨ",顆:"ㄎㄜ",集:"ㄐㄧˊ",全:"ㄑㄩㄢˊ",部:"ㄅㄨˋ",籃:"ㄌㄢˊ",裡:"ㄌㄧˇ",滿:"ㄇㄢˇ",哇:"ㄨㄚ",找:"ㄓㄠˇ",樹:"ㄕㄨˋ",收:"ㄕㄡ",的:"ㄉㄜ˙",小:"ㄒㄧㄠˇ",點:"ㄉㄧㄢˇ",地:"ㄉㄧˋ",瓜:"ㄍㄨㄚ",上:"ㄕㄤˋ",走:"ㄗㄡˇ",路:"ㄌㄨˋ",按:"ㄢˋ",一:"ㄧˊ",個:"ㄍㄜ˙",鈕:"ㄋㄧㄡˇ",做:"ㄗㄨㄛˋ",事:"ㄕˋ",今:"ㄐㄧㄣ",天:"ㄊㄧㄢ",好:"ㄏㄠˇ",咕:"ㄍㄨ",嚕:"ㄌㄨ",暖:"ㄋㄨㄢˇ",香:"ㄒㄧㄤ",噓:"ㄒㄩ",嗯:"ㄣ˙",晚:"ㄨㄢˇ",安:"ㄢ",呀:"ㄧㄚ˙",到:"ㄉㄠˋ",寶:"ㄅㄠˇ",石:"ㄕˊ",看:"ㄎㄢˋ",我:"ㄨㄛˇ",鬆:"ㄙㄨㄥ",頭:"ㄊㄡˊ",有:"ㄧㄡˇ",來:"ㄌㄞˊ",喔:"ㄛ˙",歡:"ㄏㄨㄢ",迎:"ㄧㄥˊ",太:"ㄊㄞˋ",慢:"ㄇㄢˋ",嘿:"ㄏㄟ",癢:"ㄧㄤˇ",水:"ㄕㄨㄟˇ",豚:"ㄊㄨㄣˊ",櫻:"ㄧㄥ",花:"ㄏㄨㄚ",森:"ㄙㄣ",林:"ㄌㄧㄣˊ",開:"ㄎㄞ",始:"ㄕˇ",吃:"ㄔ",飯:"ㄈㄢˋ",喝:"ㄏㄜ",溫:"ㄨㄣ",泉:"ㄑㄩㄢˊ",沖:"ㄔㄨㄥ",澡:"ㄗㄠˇ",尿:"ㄋㄧㄠˋ",便:"ㄅㄧㄢˋ",玩:"ㄨㄢˊ",球:"ㄑㄧㄡˊ",睡:"ㄕㄨㄟˋ",覺:"ㄐㄧㄠˋ",打:"ㄉㄚˇ",滾:"ㄍㄨㄣˇ",挖:"ㄨㄚ",土:"ㄊㄨˇ",站:"ㄓㄢˋ",立:"ㄌㄧˋ",洗:"ㄒㄧˇ",臉:"ㄌㄧㄢˇ",甩:"ㄕㄨㄞˇ",毛:"ㄇㄠˊ",趴:"ㄆㄚ",平:"ㄆㄧㄥˊ",橘:"ㄐㄩˊ",子:"ㄗ˙",朋:"ㄆㄥˊ",友:"ㄧㄡˇ",爬:"ㄆㄚˊ",高:"ㄍㄠ",快:"ㄎㄨㄞˋ",跑:"ㄆㄠˇ",視:"ㄕˋ",角:"ㄐㄧㄠˇ",顏:"ㄧㄢˊ",色:"ㄙㄜˋ",聲:"ㄕㄥ",音:"ㄧㄣ",靜:"ㄐㄧㄥˋ",棒:"ㄅㄤˋ",你:"ㄋㄧˇ",招:"ㄓㄠ",呼:"ㄏㄨ",分:"ㄈㄣ",享:"ㄒㄧㄤˇ",食:"ㄕˊ",物:"ㄨˋ",泡:"ㄆㄠˋ",跟:"ㄍㄣ",了:"ㄌㄜ˙",蹺:"ㄑㄧㄠ",板:"ㄅㄢˇ",疊:"ㄉㄧㄝˊ",潑:"ㄆㄛ",躲:"ㄉㄨㄛˇ",貓:"ㄇㄠ",鼻:"ㄅㄧˊ",碰:"ㄆㄥˋ",房:"ㄈㄤˊ",間:"ㄐㄧㄢ",遊:"ㄧㄡˊ",戲:"ㄒㄧˋ",加:"ㄐㄧㄚ",入:"ㄖㄨˋ",等:"ㄉㄥˇ",號:"ㄏㄠˋ",碼:"ㄇㄚˇ",兩:"ㄌㄧㄤˇ",要:"ㄧㄠˋ",傳:"ㄔㄨㄢˊ",離:"ㄌㄧˊ",連:"ㄌㄧㄢˊ",線:"ㄒㄧㄢˋ",在:"ㄗㄞˋ",哪:"ㄋㄚˇ",數:"ㄕㄨˇ",十:"ㄕˊ",被:"ㄅㄟˋ",沒:"ㄇㄟˊ",得:"ㄉㄜ˙",不:"ㄅㄨˊ",動:"ㄉㄨㄥˋ",推:"ㄊㄨㄟ",跳:"ㄊㄧㄠˋ",人:"ㄖㄣˊ",再:"ㄗㄞˋ",見:"ㄐㄧㄢˋ",蓮:"ㄌㄧㄢˊ",池:"ㄔˊ",草:"ㄘㄠˇ",雪:"ㄒㄩㄝˇ",山:"ㄕㄢ",蘑:"ㄇㄛˊ",菇:"ㄍㄨ",園:"ㄩㄢˊ",圖:"ㄊㄨˊ",鵝:"ㄜˊ",船:"ㄔㄨㄢˊ",荷:"ㄏㄜˊ",葉:"ㄧㄝˋ",餵:"ㄨㄟˋ",魚:"ㄩˊ",堆:"ㄉㄨㄟ",冰:"ㄅㄧㄥ",彈:"ㄊㄢˊ",樂:"ㄩㄝˋ",燈:"ㄉㄥ",盪:"ㄉㄤˋ",鞦:"ㄑㄧㄡ",韆:"ㄑㄧㄢ",搖:"ㄧㄠˊ",放:"ㄈㄤˋ",風:"ㄈㄥ",箏:"ㄓㄥ",四:"ㄙˋ",去:"ㄑㄩˋ",方:"ㄈㄤ",認:"ㄖㄣˋ",識:"ㄕˋ",三:"ㄙㄢ",位:"ㄨㄟˋ",熊:"ㄒㄩㄥˊ",鹿:"ㄌㄨˋ",企:"ㄑㄧˋ",青:"ㄑㄧㄥ",蛙:"ㄨㄚ",獺:"ㄊㄚˋ",狐:"ㄏㄨˊ",狸:"ㄌㄧˊ",刺:"ㄘˋ",蝟:"ㄨㄟˋ",豬:"ㄓㄨ",鴨:"ㄧㄚ",白:"ㄅㄞˊ",烏:"ㄨ",龜:"ㄍㄨㄟ",貝:"ㄅㄟˋ",殼:"ㄎㄜˊ",羽:"ㄩˇ",幸:"ㄒㄧㄥˋ",運:"ㄩㄣˋ",星:"ㄒㄧㄥ",橡:"ㄒㄧㄤˋ",鑰:"ㄧㄠˋ",匙:"ㄕ˙",鈴:"ㄌㄧㄥˊ",鐺:"ㄉㄤ",楓:"ㄈㄥ",珍:"ㄓㄣ",珠:"ㄓㄨ",松:"ㄙㄨㄥ",愛:"ㄞˋ",心:"ㄒㄧㄣ",亮:"ㄌㄧㄤˋ",飛:"ㄈㄟ",新:"ㄒㄧㄣ",烤:"ㄎㄠˇ",火:"ㄏㄨㄛˇ",鬼:"ㄍㄨㄟˇ",嚇:"ㄒㄧㄚˋ",凍:"ㄉㄨㄥˋ",丟:"ㄉㄧㄡ",住:"ㄓㄨˋ",啊:"ㄚ˙",圈:"ㄑㄩㄢ",坐:"ㄗㄨㄛˋ",掉:"ㄉㄧㄠˋ",接:"ㄐㄧㄝ",衝:"ㄔㄨㄥ"};
function zy(s){return '<span class="z">'+s.split("").map(function(c,i){var p=c==="一"&&s[i+1]==="起"?"ㄧˋ":c==="一"&&(s[i+1]==="下"||s[i+1]==="跳")?"ㄧˊ":ZY[c];if(!p)return c;var m=p.match(/[ˊˇˋ˙]/),t=m?m[0]:"",b=p.replace(/[ˊˇˋ˙]/,"");
 var col=(t==="˙"?"<i>˙</i>":"")+b.split("").map(function(x){return "<i>"+x+"</i>"}).join("");
 return '<span class="ch">'+c+'<span class="y">'+col+'</span><span class="t">'+(t==="˙"?"":t)+'</span></span>'}).join("")+'</span>'}

/* id, Chinese, English, icon path, spot, seconds, line said */
var ACTS=[
["eat","吃飯","Eat","M3 12h18a9 8 0 0 1-18 0zM8 8c0-3 3-4 4-4M14 8l3-4","food",4,"好吃！","Yummy!"],
["drink","喝水","Drink","M12 3c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z","drink",3.5,"咕嚕咕嚕","Gulp gulp!"],
["bath","溫泉","Hot spring","M4 13h16c0 5-4 7-8 7s-8-2-8-7zM9 3c-2 3 2 4 0 7M15 3c-2 3 2 4 0 7","spring",7,"好溫暖～","So warm!"],
["shower","沖澡","Shower","M5 11a7 6 0 0 1 14 0zM8 14l-1 3M12 14v3M16 14l1 3M12 19v2","shower",5,"洗香香！","Squeaky clean!"],
["pee","尿尿","Pee","M12 4c3 5 5 7 5 9a5 5 0 0 1-10 0c0-2 2-4 5-9zM6 21h12","potty",3,"噓噓～","Tinkle tinkle!"],
["poop","便便","Poop","M6 19h12a3 3 0 0 0-2-5 3 3 0 0 0-2-4c0-3-2-4-2-5-1 2-4 2-4 5a3 3 0 0 0-2 4 3 3 0 0 0 0 5z","potty",3.5,"嗯…好了！","All done!"],
["play","玩球","Ball","M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M4 12h16M12 4c4 4 4 12 0 16","ball",5,"接住！","Catch!"],
["sleep","睡覺","Sleep","M15 4a8 8 0 1 0 5 11 7 7 0 0 1-5-11zM4 4h5l-5 5h5","bed",8,"晚安…","Zzz…"],
["roll","打滾","Roll","M5 12a7 7 0 1 1 3 6M5 12l-2-3M5 12l4-2",null,4,"滾呀滾！","Roly poly!"],
["dig","挖土","Dig","M14 3l7 7M17 7l-7 7M10 14l-2-2-4 5 3 3 5-4z","sand",4,"挖到寶石！","A gem!"],
["stand","站立","Stand","M12 6a2 2 0 1 0 0-.1M12 9v7M8 12l4-2 4 2M9 21l3-5 3 5",null,3,"看我！","Look at me!"],
["wash","洗臉","Wash face","M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M8 11h1M15 11h1M9 15c2 2 4 2 6 0",null,3,"洗洗臉","Wash wash!"],
["shake","甩毛","Shake","M8 6c-4 4-4 8 0 12M16 6c4 4 4 8 0 12M12 8v8",null,2,"甩甩甩！","Shake it!"],
["flop","趴平","Flop","M3 15c2-6 16-6 18 0zM3 19h18",null,4,"好放鬆～","So relaxed."],
["orange","橘子","Orange","M12 7a7 7 0 1 0 0 14 7 7 0 1 0 0-14M12 7c0-3 2-4 5-4-1 3-3 4-5 4",null,1,"頭上有橘子！","Orange on my head!"],
["friend","朋友","Friend","M12 20C2 13 4 5 9 6c2 0 3 2 3 3 0-1 1-3 3-3 5-1 7 7-3 14z",null,4,"朋友來了！","A friend is here!"],
["climb","爬高","Climb","M4 20h5v-5h5v-5h5V4M15 4h4v4","hut",5,"好高喔！","So high!"],
["run","快跑","Run","M14 5a2 2 0 1 0 0-.1M13 8l-4 5 4 3-1 5M9 13l-5 1M13 9l3 4h4",null,0,"跑快快！","Zoom!"]
];
var SPOT={food:[4.6,2.6],drink:[7,-.4],spring:[-5.2,-3.2],shower:[4.6,-4.6],potty:[-.6,-7.2],ball:[1.2,4.8],bed:[-5.6,3],sand:[-1.8,6.6],hut:[0,-2.8]};
var SOLID=[[0,-4.4,1.15],[8.9,-6.8,.5]];
/* corners kept free for the balloon, the Ferris wheel, the fountain and the radish (0985-builds.js) */
var SITES=[[21.5,-18.5,0],[-20.5,19.5,1.5708],[21,19.5,3.1416],[-21.5,-18,0]];
var STASH=[-8.6,-1.2],LIMIT=32,room=null;
var TASKS=ACTS.map(function(a){return [a[0],a[1],a[2]]}).concat([["t1","直走隧道","Tunnel: straight"],["t2","轉彎隧道","Tunnel: turn"],["bridge","上橋","Cross the bridge"],["slide","溜滑梯","Slide down"],["carry","撿起水果","Pick up fruit"],["stash","藏好三顆","Stash 3 fruit"],["gem1","找到寶石","Find a gem"],["gems","全部寶石","Find all 6 gems"],["v_hi","打招呼","Say hi"],["v_share","分享食物","Share food"],["v_play","一起玩球","Play together"],["v_soak","一起泡澡","Soak together"],["v_nap","一起睡覺","Nap together"],["jump","跳一跳","Jump"]]);
var NEWTASK=TASKS.length;
/* the four places around the meadow: position, sky, fog, light, tune */
var ZONES=[
 {id:"meadow",zh:"櫻花草地",en:"Blossom Meadow",x:0,z:0,sky:"#cfe4fb",fog:"#f7dbe9",sun:"#ffdfb8",hemi:"#e8f1ff",low:"#c79fc0",fall:["#ffc2dd","#fff0f7"],fv:1,tune:[523,659,784,659,880,784,659,587],beat:700,wave:"sine"},
 {id:"pond",zh:"蓮花池",en:"Lily Pond",x:22,z:2,sky:"#a5e3ea",fog:"#c9f2ec",sun:"#fff6d8",hemi:"#dcfbff",low:"#6fb8a8",fall:["#fff6a8","#ffffff"],fv:-.25,tune:[587,740,880,1109,988,880,740,659],beat:850,wave:"triangle"},
 {id:"snow",zh:"雪山",en:"Snow Hill",x:0,z:-23,sky:"#a9c4ee",fog:"#dfeaf9",sun:"#ffeef6",hemi:"#e6efff",low:"#9fb3e0",fall:["#ffffff","#e8f3ff"],fv:.8,tune:[1047,1319,1568,1319,1760,1568,1319,1175],beat:560,wave:"sine"},
 {id:"grove",zh:"蘑菇森林",en:"Mushroom Woods",x:-23,z:0,sky:"#4b4a86",fog:"#6a5b9c",sun:"#b9a6ff",hemi:"#a79cf0",low:"#4f7f94",fall:["#a8fff0","#ffb8f4"],fv:-.35,tune:[440,523,659,784,659,523,494,392],beat:1000,wave:"triangle"},
 {id:"orchard",zh:"橘子園",en:"Orange Orchard",x:0,z:23,sky:"#ffd9a0",fog:"#ffe4bd",sun:"#ffc070",hemi:"#fff0d2",low:"#c9a05a",fall:["#ff9a4a","#ffd04d"],fv:.7,tune:[392,494,587,784,659,587,494,440],beat:480,wave:"triangle"}];
/* one-button fun in the new places: id, Chinese, English, -, -, seconds, line said, x, z, reach */
var FUN=[
["z_boat","天鵝船","Swan boat","",null,11,"坐船去！","All aboard!",16.2,2,1.7],
["z_hop","跳荷葉","Lily hop","",null,6,"跳跳跳！","Hop hop hop!",20.4,8.2,1.7],
["z_fish","餵魚","Feed the fish","",null,5,"魚來了！","Here come the fish!",20.4,-4,1.7],
["z_sled","滑雪","Sled","",null,6.4,"衝啊！","Whoosh!",5.2,-17.6,1.9],
["z_man","堆雪人","Snowman","",null,6,"堆雪人！","Build a snowman!",-1.2,-20.6,1.6],
["z_skate","溜冰","Ice skate","",null,7,"轉圈圈！","Round and round!",-6.4,-20.2,2.4],
["z_fire","烤火","Campfire","",null,7,"好溫暖～","Cozy and warm!",-2.2,-24.9,1.6],
["z_jump","彈果凍","Jelly bounce","",null,6.3,"彈彈彈！","Boing boing!",6,23.6,1.7],
["z_swing","盪鞦韆","Swing","",null,8,"盪高高！","Swing up high!",6.4,18.6,1.7],
["z_shake","搖樹","Shake tree","",null,3.4,"橘子掉下來！","Oranges!",-4.6,21.6,2.2],
["z_kite","放風箏","Fly a kite","",null,8,"飛高高！","Up it goes!",0,26.6,2]];
TASKS=TASKS.concat(FUN.map(function(f){return [f[0],f[1],f[2]]}),[["z_song","音樂石頭","Play all 8 music stones"],["z_lamp","點亮燈","Light all 6 lanterns"],["z_boo","找小鬼","Find 3 shy ghosts"],["places","去四個地方","Visit all 4 new places"],["met","認識三位新朋友","Meet 3 new friends"],["v_follow","跟我走","Take a friend along"],["find","找到寶物","Find a treasure"]]);
var FINDS=[["shell","貝殼","Shell"],["feather","羽毛","Feather"],["clover","幸運草","Lucky clover"],["star","星星","Star"],["acorn","橡果","Acorn"],["key","鑰匙","Key"],["bell","鈴鐺","Bell"],["flake","雪花","Snowflake"],["leaf","楓葉","Maple leaf"],["pearl","珍珠","Pearl"],["cone","松果","Pine cone"],["heart","愛心","Heart"]];

/* ---------- who is playing: each kid keeps their own capybara ---------- */
var KID="";try{KID=(new URLSearchParams(location.search).get("kid")||sessionStorage.getItem("ka-kid")||"").toLowerCase()}catch(e){}
/* Milo gets fewer, bigger buttons and a Follow button */
var EASY=KID==="milo";if(EASY)document.documentElement.classList.add("easy");
var OWNER={lucas:"Lucas",milo:"Milo"}[KID]||"Nora",KEY="ka-capy-forest"+({lucas:"-lucas",milo:"-milo",tester:"-tester"}[KID]||"");
/* ---------- save ---------- */
var mem={done:{},color:KID==="lucas"?2:EASY?3:0},TODAY=new Date().toDateString();
try{var sv=JSON.parse(localStorage.getItem(KEY));if(sv&&sv.done)mem=sv}catch(e){}
if(mem.day!==TODAY){mem.day=TODAY;mem.done={};mem.gems={};mem.stash=0;mem.vis={};mem.fd={}}mem.vis=mem.vis||{};mem.fd=mem.fd||{};mem.finds=mem.finds||{};mem.met=mem.met||{};mem.gems=mem.gems||{};mem.stash=mem.stash||0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}}

/* ---------- scene ---------- */
var R,scene,cam;
R=new THREE.WebGLRenderer({canvas:$("c"),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,navigator.maxTouchPoints>0?1.6:2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
scene=new THREE.Scene();scene.background=new THREE.Color("#cfe4fb");scene.fog=new THREE.Fog("#f7dbe9",16,40);
cam=new THREE.PerspectiveCamera(45,1,.1,100);
var hemi=new THREE.HemisphereLight("#e8f1ff","#c79fc0",1.75);scene.add(hemi);
var sun=new THREE.DirectionalLight("#ffdfb8",1.9);sun.position.set(6,9,4);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var sc=sun.shadow.camera;sc.left=sc.bottom=-10;sc.right=sc.top=10;sc.near=1;sc.far=34;sc.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=4;
var REAL=/[?&]look=real/.test(location.search),realSun=[1,1];
var MC={};function mat(c,o){var k=c+(o||1);return MC[k]||(MC[k]=new THREE.MeshLambertMaterial({color:c,transparent:!!o,opacity:o||1}))}
var G={s:new THREE.SphereGeometry(1,20,14),c:new THREE.CylinderGeometry(1,1,1,16),b:new THREE.BoxGeometry(1,1,1),n:new THREE.ConeGeometry(1,1,16),t:new THREE.TorusGeometry(1,.09,8,28),thin:new THREE.TorusGeometry(1,.035,8,32)};
function M(geo,color,p,x,y,z,sx,sy,sz,op){var m=new THREE.Mesh(G[geo],mat(color,op));m.position.set(x,y,z);m.scale.set(sx,sy===undefined?sx:sy,sz===undefined?sx:sz);(p||scene).add(m);return m}
function rnd(a,b){return a+Math.random()*(b-a)}
function grp(x,y,z,p){var g=new THREE.Group();g.position.set(x,y,z);(p||scene).add(g);return g}

function tex(w,h,draw,rx,ry){var c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);return t}
function speck(g,w,h,cols,n,r0,r1){for(var k=0;k<n;k++){g.fillStyle=cols[k%cols.length];g.globalAlpha=.25+Math.random()*.6;g.beginPath();g.arc(Math.random()*w,Math.random()*h,r0+Math.random()*(r1-r0),0,7);g.fill()}g.globalAlpha=1}
function lam(o){return new THREE.MeshLambertMaterial(o)}
var grassT=tex(256,256,function(g,w,h){g.fillStyle="#a9d9bd";g.fillRect(0,0,w,h);speck(g,w,h,["#8fcaa6","#c4e8d0","#9ad1c4"],700,2,9);
 for(var k=0;k<1400;k++){var x=Math.random()*w,y=Math.random()*h;g.strokeStyle=["#7dbb92","#d5f0d8","#93cbb0"][k%3];g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(3,8));g.stroke()}},21,21);
var woodT=tex(128,128,function(g,w,h){g.fillStyle="#d9a679";g.fillRect(0,0,w,h);for(var k=0;k<46;k++){g.strokeStyle=k%3?"#b9845c":"#ecc49b";g.lineWidth=rnd(.6,2.6);var y=Math.random()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-7,7),w*.6,y+rnd(-7,7),w,y);g.stroke()}g.strokeStyle="#9a6a48";for(k=1;k<9;k++){g.lineWidth=1;g.beginPath();g.ellipse(80,60,k*3,k*1.4,0,0,7);g.stroke()}});
var barkT=tex(64,256,function(g,w,h){g.fillStyle="#8d625c";g.fillRect(0,0,w,h);for(var k=0;k<130;k++){g.strokeStyle=k%2?"#6b4642":"#b08680";g.lineWidth=rnd(1,4);var x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-4,4),y+rnd(10,50));g.stroke()}},2,1);
