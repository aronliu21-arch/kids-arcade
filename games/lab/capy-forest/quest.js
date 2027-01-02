/* Quests for two or three players for the capybara forest: the split treasure map, and the secret cave behind the two-player door.
   Plugs into window.CapyForest (F). Loaded after the main script; nothing here runs before F.start.
   Hunt: one tablet has the map (X marks, landmarks), the others share the picture clues. Two must stand on the X to dig.
   Cave: two stand on the two stones to open it, everybody near goes in. Three doors inside: colour code (one sees, the others step),
   two jump together, hold the plate for your friends. Then a chest. Whoever is outside can stand on a stone to come in later.
   H.ps and C.ps = the player numbers taking part. The lowest one decides where the tablets could disagree. One may leave, two go on.
   Messages (tell = to everybody in ps, k = kind): q_hunt start, q_dig, q_hend; q_cave with a = in, foot, step, bad, jump, n, g3, chest, out, let, more */
(function(){
"use strict";
var F=window.CapyForest;if(!F)return;
var T=F.THREE,$=function(id){return document.getElementById(id)};
F.zh({藏:"ㄘㄤˊ",寶:"ㄅㄠˇ",圖:"ㄊㄨˊ",線:"ㄒㄧㄢˋ",索:"ㄙㄨㄛˇ",尋:"ㄒㄩㄣˊ",挖:"ㄨㄚ",旁:"ㄆㄤˊ",邊:"ㄅㄧㄢ",靠:"ㄎㄠˋ",近:"ㄐㄧㄣˋ",箱:"ㄒㄧㄤ",空:"ㄎㄨㄥ",再:"ㄗㄞˋ",猜:"ㄘㄞ",洞:"ㄉㄨㄥˋ",穴:"ㄒㄩㄝˋ",秘:"ㄇㄧˋ",密:"ㄇㄧˋ",門:"ㄇㄣˊ",出:"ㄔㄨ",同:"ㄊㄨㄥˊ",時:"ㄕˊ",踩:"ㄘㄞˇ",顏:"ㄧㄢˊ",色:"ㄙㄜˋ",幫:"ㄅㄤ",忙:"ㄇㄤˊ",過:"ㄍㄨㄛˋ",告:"ㄍㄠˋ",訴:"ㄙㄨˋ",蘋:"ㄆㄧㄥˊ",床:"ㄔㄨㄤˊ",沙:"ㄕㄚ",營:"ㄧㄥˊ",雪:"ㄒㄩㄝˇ",橇:"ㄑㄧㄠ",貓:"ㄇㄠ",頭:"ㄊㄡˊ",鷹:"ㄧㄥ",月:"ㄩㄝˋ",稻:"ㄉㄠˋ",果:"ㄍㄨㄛˇ",凍:"ㄉㄨㄥˋ",紅:"ㄏㄨㄥˊ",藍:"ㄌㄢˊ",黃:"ㄏㄨㄤˊ",綠:"ㄌㄩˋ",對:"ㄉㄨㄟˋ",錯:"ㄘㄨㄛˋ",次:"ㄘˋ",給:"ㄍㄟˇ",先:"ㄒㄧㄢ",用:"ㄩㄥˋ",說:"ㄕㄨㄛ",聽:"ㄊㄧㄥ",拿:"ㄋㄚˊ",著:"ㄓㄜ˙",換:"ㄏㄨㄢˋ",怪:"ㄍㄨㄞˋ",這:"ㄓㄜˋ",裡:"ㄌㄧˇ",隻:"ㄓ",鞋:"ㄒㄧㄝˊ",蟲:"ㄔㄨㄥˊ",骨:"ㄍㄨˇ",屋:"ㄨ",場:"ㄔㄤˇ",腳:"ㄐㄧㄠˇ",可:"ㄎㄜˇ",以:"ㄧˇ",把:"ㄅㄚˇ",會:"ㄏㄨㄟˋ",襪:"ㄨㄚˋ",臭:"ㄔㄡˋ",關:"ㄍㄨㄢ",多:"ㄉㄨㄛ",都:"ㄉㄡ",結:"ㄐㄧㄝˊ",束:"ㄕㄨˋ",大:"ㄉㄚˋ",帶:"ㄉㄞˋ",們:"ㄇㄣ˙"});
function rnd(a,b){return a+Math.random()*(b-a)}
function dist(a,b,c,d){return Math.hypot(a-c,b-d)}
function tell(ps,o){ps.forEach(function(n){if(n!==F.n())F.sendTo(o,n)})}
function others(ps){return F.mates().filter(function(m){return ps.indexOf(m.n)>=0})}
function lowest(ps){return Math.min.apply(null,ps)===F.n()}
function okPs(l,n){return Array.isArray(l)&&l.length>1&&l.length<4&&l.indexOf(F.n())>=0&&l.indexOf(n)>=0}
function nearMe(d){var me=F.me();return F.mates().filter(function(m){return !m.busy&&dist(me.x,me.z,m.x,m.z)<d})}
var glow=new T.MeshBasicMaterial({vertexColors:true});
function burst(x,y,z,n,cols){for(var i=0;i<n;i++)F.puff(cols[i%cols.length],x,y,z,rnd(-1.8,1.8),rnd(1.2,3.2),rnd(-1.8,1.8),rnd(.07,.13),1.2,4)}
var PARTY=["#ffd34d","#ff8fc2","#8fc3ff","#8fe0a8"];
function emojiSprite(e,size,bg){var c=document.createElement("canvas");c.width=c.height=128;var g=c.getContext("2d");if(bg){g.fillStyle=bg;g.beginPath();g.arc(64,64,60,0,7);g.fill()}g.font="84px 'Apple Color Emoji','Noto Color Emoji',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#4a3a5a";g.fillText(e,64,70);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;var s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,fog:false}));s.scale.set(size,size,1);return s}

/* ---------- a treasure chest, used by the map and the cave ---------- */
function makeChest(x,z,parent){var g=F.group(x,z);if(parent)parent.add(g);
 F.model([["b","#a8693f",0,.32,0,1.3,.6,.85],["b","#ffd34d",0,.32,.43,.24,.3,.06],["b","#7a4b2a",-.55,.32,0,.1,.64,.9],["b","#7a4b2a",.55,.32,0,.1,.64,.9]],null,g);
 var lid=new T.Group();lid.position.set(0,.62,-.42);g.add(lid);F.model([["b","#c98f63",0,.12,.42,1.34,.24,.9],["b","#ffd34d",0,.12,.86,.26,.2,.06],["b","#7a4b2a",-.55,.13,.42,.1,.28,.94],["b","#7a4b2a",.55,.13,.42,.1,.28,.94]],null,lid);
 var gold=F.model([["s","#ffd34d",-.3,.6,0,.2],["s","#ffe48a",.05,.62,.1,.22],["s","#ffb347",.32,.6,-.1,.18],["s","#ff8fc2",0,.66,-.2,.14]],glow,g);gold.visible=false;
 return {g:g,lid:lid,gold:gold,open:0}}

/* =====================================================================================
   1. the split treasure map
   ===================================================================================== */
/* landmarks: picture, Chinese, English, x, z */
var LM={food:["🍎","蘋果","Apples",4.6,2.6],shower:["🚿","沖澡","Shower",4.6,-4.6],spring:["♨️","溫泉","Hot spring",-5.2,-3.2],bed:["🛏️","小床","Bed",-5.6,3],sand:["⛏️","沙地","Sand",-1.8,6.6],see:["⚖️","蹺蹺板","Seesaw",7.2,7.6],
 swan:["🦢","天鵝船","Swan boat",17.6,2],frog:["🐸","荷葉","Lily pads",20.4,8.2],fish:["🐟","小魚","Fish",20.4,-4],
 igloo:["🛖","雪屋","Igloo",-5,-28],fire:["🔥","營火","Campfire",-2.2,-26.4],man:["⛄","雪人","Snowman",-1.2,-22.4],rink:["⛸️","溜冰場","Ice rink",-7,-21.5],sled:["🛷","雪橇","Sled",4.2,-17.8],
 song:["🎵","音樂石頭","Music stones",-22,4.4],owl:["🦉","貓頭鷹","Owl",-27.4,-.4],moon:["🌙","月亮","Moon",-22.4,-3.8],
 jelly:["🍮","果凍","Jelly",6,26],swing:["🎠","鞦韆","Swing",7.4,20],tree:["🍊","橘子樹","Orange tree",-4.6,23.3],crow:["🧑‍🌾","稻草人","Scarecrow",-2.6,29]};
/* places to dig: always between two landmarks */
var SP=[["food","shower",4.9,-1.2],["spring","bed",-5.5,0],["bed","sand",-3.6,5],["sand","see",2.6,7.8],["food","see",5.7,5],
 ["swan","frog",16.8,6.2],["swan","fish",16.9,-2.2],["fire","man",-.3,-24.3],["man","rink",-3.4,-21],["man","sled",1.3,-20],["igloo","rink",-6.4,-25],
 ["owl","song",-25.2,2],["owl","moon",-25,-2.4],["song","moon",-22,.4],["jelly","swing",8.2,23.2],["tree","crow",-3.8,26.2],["swing","tree",1.2,21.4],["jelly","crow",1.9,27.6]];
/* an owl on a stump and a fallen moon give the mushroom woods two more landmarks */
(function(){var o=F.group(LM.owl[3],LM.owl[4]);F.model([["c","#8d625c",0,.4,0,.42,.8,.42],["c","#d9b48f",0,.81,0,.38,.03,.38],["s","#8a6bb0",0,1.25,0,.36,.46,.32],["s","#e6d3f5",0,1.16,.2,.22,.3,.16],["n","#8a6bb0",-.2,1.7,0,.1,.24,.1],["n","#8a6bb0",.2,1.7,0,.1,.24,.1],["n","#ff9f2e",0,1.33,.36,.06,.14,.06,1.9]],null,o);F.model([["s","#ffe97a",-.14,1.44,.24,.13,.13,.07],["s","#ffe97a",.14,1.44,.24,.13,.13,.07],["s","#2a1b45",-.14,1.44,.31,.05,.07,.03],["s","#2a1b45",.14,1.44,.31,.05,.07,.03]],glow,o);o.rotation.y=.9;F.solid(LM.owl[3],LM.owl[4],.45);
 var m=F.group(LM.moon[3],LM.moon[4]),L=[["s","#a79cb8",0,.1,0,.7,.2,.7]],G=[];for(var i=0;i<11;i++){var a=.7+i/10*4.9,r=.2+.1*Math.sin(i/10*3.1416)*1.2;G.push(["s","#fff0a8",Math.cos(a)*.62,.95+Math.sin(a)*.62,0,r,r,r*.8])}F.model(L,null,m);F.model(G,glow,m);m.rotation.y=.6;F.solid(LM.moon[3],LM.moon[4],.5)})();

/* clue cards for spot t among the marked spots X. level 1: next to both. 2: next to one, not the other(s). 3: only "not next to" */
function cards(t,X,lv){var a=SP[t],oth=X.filter(function(i){return i!==t});if(lv===1)return [[a[0],1],[a[1],1]];
 var out=[],left=oth;if(lv===2){var side=Math.random()<.5?0:1;[side,1-side].some(function(s){var q=oth.filter(function(i){return SP[i].slice(0,2).indexOf(a[s])>=0});if(!q.length)return false;out=[[a[s],1]];left=q;return true});if(!out.length)return null}
 while(left.length){var best=null,n=0;Object.keys(LM).forEach(function(k){if(k===a[0]||k===a[1])return;var c=left.filter(function(i){return SP[i][0]===k||SP[i][1]===k}).length;if(c>n||c&&c===n&&Math.random()<.5){n=c;best=k}});if(!best)return null;out.push([best,0]);left=left.filter(function(i){return SP[i][0]!==best&&SP[i][1]!==best})}
 return out.length>=(lv===2?2:3)&&out.length<=4?out:null}
function fits(i,cs){return cs.every(function(c){return (SP[i][0]===c[0]||SP[i][1]===c[0])===!!c[1]})}
function makeHunt(lv){for(var n=0;n<900;n++){var t=Math.floor(Math.random()*SP.length),X=[t],pool=SP.map(function(_,i){return i}).filter(function(i){return i!==t}).sort(function(){return Math.random()-.5});
  /* a look-alike first, so the clues are worth talking about */
  var twin=pool.filter(function(i){return SP[i][0]===SP[t][0]||SP[i][1]===SP[t][1]||SP[i][0]===SP[t][1]||SP[i][1]===SP[t][0]});if(!twin.length)continue;X.push(twin[0]);
  pool.forEach(function(i){if(X.length<3+lv&&X.indexOf(i)<0)X.push(i)});X.sort(function(a,b){return a-b});if(X.map(function(i){return area(SP[i][2],SP[i][3])}).filter(function(v,i,L){return L.indexOf(v)===i}).length>(lv===1?2:4))continue;var c=cards(t,X,lv);
  if(c&&X.filter(function(i){return fits(i,c)}).length===1)return {t:t,x:X,c:c}}
 return makeHunt(1)}

var H=null,marks=[],chest=null,junk=null,lastMap=-1,fold=false,big=function(){return Math.min(innerWidth,innerHeight)>=600&&innerWidth>=700};
var css=document.createElement("style");css.textContent=
"#qcard{position:fixed;left:8px;top:calc(97px + env(safe-area-inset-top));z-index:3;background:#fffaf0;border:3px solid #e0b060;border-radius:18px;padding:6px;text-align:center;width:340px;box-shadow:0 4px 12px #7a5a3a44}"+
"#qcard h3{margin:0;font-size:19px;min-height:48px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 50px 0 4px}#qcard h3 small,#qend small{display:block;font-size:11px;font-weight:700}"+
"#qcard .qx{position:absolute;right:3px;top:3px;width:48px;height:48px;border-radius:50%;background:#f1e3c4;font-weight:800;font-size:18px}"+
"#qmap{display:block;width:100%;border-radius:12px}"+
"#qclues{display:grid;grid-template-columns:1fr 1fr;gap:6px}#qclues button{position:relative;background:#fff;border:3px solid #7fcf9a;border-radius:14px;min-height:104px;padding:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:17px}#qclues button.no{border-color:#ff8a8a}"+
"#qclues .em{font-size:40px}#qclues b.ck{position:absolute;right:2px;top:0;font-size:24px}#qclues small{font-size:11px;font-weight:700}#qclues .no .em{opacity:.75}"+
"#qtip{margin:5px 0 0;font-size:15px;font-weight:700}#qtip small{display:block;font-size:11px}"+
"#qbtn{position:fixed;left:8px;top:calc(97px + env(safe-area-inset-top));z-index:3;min-width:92px;min-height:52px;border-radius:26px;background:#ffd98a;box-shadow:0 3px 0 #d9a94a;display:flex;align-items:center;justify-content:center;gap:4px;padding:2px 10px;font-size:16px}#qbtn .em{font-size:24px}#qbtn small{display:block;font-size:10px;font-weight:700}"+
"#qshade{position:fixed;inset:0;background:#4a3a5a99;z-index:5;display:flex;align-items:center;justify-content:center}#qshade #qcard{position:relative;left:auto;top:auto;width:min(94vw,360px)}"+
"#qend{background:#fff;border-radius:20px;padding:14px 18px;text-align:center;width:min(94vw,420px);display:flex;flex-direction:column;align-items:center;gap:8px;font-size:22px;font-weight:800}#qend .em{font-size:58px}#qend .row{display:flex;gap:10px;width:100%}#qend button{flex:1;min-height:60px;border-radius:18px;background:#ff8fc2;color:#fff;font-size:20px;font-weight:800;box-shadow:0 4px 0 #d96aa0}#qend button.b2{background:#f1ecf6;color:#4a3a5a;box-shadow:none}"+
"body.q-on #hint{left:calc(50% + 174px);max-width:calc(100vw - 372px)}body.q-on #toast{left:360px}"+
"#qcode{position:fixed;left:50%;transform:translateX(-50%);top:calc(122px + env(safe-area-inset-top));display:flex;align-items:center;gap:5px;background:#fffaf0;border-radius:20px;padding:6px 10px;box-shadow:0 3px 10px #0005;pointer-events:none;color:#7a5a9a}#qcode b{width:54px;height:54px;border-radius:14px;background:#e6def2;display:flex;align-items:center;justify-content:center;font-size:32px}#qcode b.now{outline:4px solid #ffd34d}#qcode b.ok{opacity:.55}"+
"body.q-cave #hint{top:calc(200px + env(safe-area-inset-top))}body.q-cave #hint button:not([data-h^=q_]){display:none}@media (max-height:430px){#qcode{top:100px;padding:3px 8px}#qcode b{width:42px;height:42px;font-size:25px}body.q-cave #hint{top:158px}}"+
"@media (max-width:520px){#qcode{top:138px}body.q-cave #hint{top:216px}}"+
"body.duo-on #qcode,body.duo-on #qcard,body.duo-on #qbtn,body.duo-on #qshade{display:none!important}"+
"@media (max-height:430px){#qshade #qcard{width:auto;display:grid;grid-template-columns:auto 190px;align-items:center;gap:0 8px;padding:4px 6px}#qshade #qcard h3{grid-column:2;padding:0 50px 0 0;font-size:17px}#qshade #qmap,#qshade #qclues{grid-column:1;grid-row:1/4}#qshade #qmap{width:300px}#qshade #qclues{width:360px;grid-template-columns:1fr 1fr}#qclues button{min-height:92px}#qclues .em{font-size:32px}#qshade #qtip{grid-column:2}#qend{gap:4px;padding:8px 16px}#qend .em{font-size:40px}}";
document.head.appendChild(css);
var ui=document.createElement("div");document.body.appendChild(ui);
function em(e){return "<i class='em' aria-hidden='true'>"+e+"</i>"}
function btn(id,fn){var b=$(id);if(b)b.onclick=fn}
function draw(){ui.innerHTML="";document.body.classList.toggle("q-on",!!H&&!H.over&&!fold&&big());if(!H)return;var mapper=H.map,ttl=mapper?["藏寶圖","Treasure map","🗺️"]:["線索","Clues","🔎"];
 if(H.over){ui.innerHTML="<div id='qshade'><div id='qend'>"+em(H.prize?H.prize[3]:"🎁")+"<div>"+F.zy("找到寶物")+"<small>You found it together!"+(H.prize?" "+H.prize[2]:"")+"</small></div>"+(H.prize?F.zy(H.prize[1]):"")+"<div class='row'><button class='b2' id='qdone'>"+F.zy("好")+"<small>OK</small></button><button id='qmore'>"+F.zy("再玩一次")+"<small>Swap and play again</small></button></div></div></div>";
  btn("qdone",function(){hunt0()});btn("qmore",function(){var ps=others(H.ps).filter(function(m){return !m.busy}).map(function(m){return m.n}),all=H.ps.slice(),k=all.indexOf(H.m);if(!ps.length){F.say("等朋友","Wait for your friend");return}ps.push(F.n());ps.sort();do k=(k+1)%all.length;while(ps.indexOf(all[k])<0);startHunt(ps,all[k])});return}
 if(fold){ui.innerHTML="<button id='qbtn'>"+em(ttl[2])+"<span>"+F.zy(ttl[0])+"<small>"+ttl[1]+"</small></span></button>";btn("qbtn",function(){fold=false;draw()});return}
 var h="<div id='qcard'><h3>"+em(ttl[2])+"<span>"+F.zy(ttl[0])+"<small>"+ttl[1]+"</small></span></h3><button class='qx' id='qfold' aria-label='Close'>✕</button>";
 if(mapper)h+="<canvas id='qmap' width='600' height='600'></canvas><p id='qtip'>"+F.zy("聽朋友說線索")+"<small>Your friend"+(H.ps.length>2?"s have":" has")+" the clues. Which X?</small></p>";
 else h+="<div id='qclues'>"+H.c.map(function(c,i){if(H.my.indexOf(i)<0)return "";var l=LM[c[0]];return "<button data-c='"+i+"' class='"+(c[1]?"":"no")+"'>"+em(l[0])+"<b class='ck'>"+(c[1]?"✅":"🚫")+"</b>"+F.zy(l[1])+"<small>"+(c[1]?"Next to: ":"Not next to: ")+l[2]+"</small></button>"}).join("")+"</div><p id='qtip'>"+F.zy(H.show?"看亮亮的地方":"告訴朋友")+"<small>"+(H.show?"Look for the light!":"Your friend has the map. Tell them!")+"</small></p>";
 h+="</div>";ui.innerHTML=big()?h:"<div id='qshade'>"+h+"</div>";
 btn("qfold",function(){fold=true;draw()});
 [].forEach.call(ui.querySelectorAll("[data-c]"),function(b){b.onclick=function(){tellCard(H.c[+b.dataset.c])}});
 lastMap=-1}
function tellCard(c){var l=LM[c[0]];F.say((c[1]?"在":"不在")+l[1]+"旁邊",(c[1]?"Next to: ":"Not next to: ")+l[2])}
/* the picture map: one enlarged panel for each place that has an X (at most four). Only landmarks beside an X are drawn. */
var AREA=[["🌸","#ffd6ea",.7,1.8,8.8,0,0],["🦢","#a5e3ea",18.4,2.2,8,22,2],["⛄","#f4f9ff",-1.2,-23,7.6,0,-23],["🍄","#c3b3f5",-24.6,.4,6.6,-23,0],["🍊","#ffd9a0",1.8,24.6,8,0,23]];
function area(x,z){var b=0,d=11.5;AREA.forEach(function(a,k){if(k&&dist(x,z,a[5],a[6])<d){d=dist(x,z,a[5],a[6]);b=k}});return b}
function drawMap(now){var c=$("qmap");if(!c||now-lastMap<.12)return;lastMap=now;var g=c.getContext("2d"),me=F.me(),A=[];H.x.forEach(function(i){var a=area(SP[i][2],SP[i][3]);if(A.indexOf(a)<0)A.push(a)});A.sort();
 var n=A.length,wide=n===2,W=n===1?600:wide?600:300,Hh=n===1?600:300;g.fillStyle="#f6e3b8";g.fillRect(0,0,600,600);g.textAlign="center";g.textBaseline="middle";
 A.forEach(function(k,j){var a=AREA[k],ox=wide?0:j%2*300,oy=wide?j*300:Math.floor(j/2)*300,cx=ox+W/2,cy=oy+Hh/2,f=Hh/2/a[4]*.93,P=function(x,z){return [cx+(x-a[2])*f,cy+(z-a[3])*f]},p,q,done={},X=H.x.filter(function(i){return area(SP[i][2],SP[i][3])===k});
  g.save();g.beginPath();g.rect(ox+4,oy+4,W-8,Hh-8);g.clip();g.fillStyle=a[1];g.fillRect(ox,oy,W,Hh);
  if(k===1){p=P(22,2);g.fillStyle="#6fc6d6";g.beginPath();g.arc(p[0],p[1],5.4*f,0,7);g.fill()}
  g.font="34px 'Apple Color Emoji','Noto Color Emoji',sans-serif";g.fillStyle="#4a3a5a";g.globalAlpha=.55;g.fillText(a[0],ox+W-30,oy+30);g.globalAlpha=1;
  X.forEach(function(i){var s=SP[i];if(H.gone[i])return;p=P(s[2],s[3]);[s[0],s[1]].forEach(function(l){q=P(LM[l][3],LM[l][4]);g.strokeStyle="#a86a30";g.lineWidth=6;g.setLineDash([3,12]);g.lineCap="round";g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()})});g.setLineDash([]);
  X.forEach(function(i){SP[i].slice(0,2).forEach(function(l){if(done[l])return;done[l]=1;q=P(LM[l][3],LM[l][4]);g.fillStyle="#fffd";g.beginPath();g.arc(q[0],q[1],30,0,7);g.fill();g.fillStyle="#4a3a5a";g.font="44px 'Apple Color Emoji','Noto Color Emoji',sans-serif";g.fillText(LM[l][0],q[0],q[1]+4)})});
  X.forEach(function(i){p=P(SP[i][2],SP[i][3]);if(H.show&&i===H.t){g.fillStyle="rgba(255,190,40,"+(.6+Math.sin(now*6)*.35)+")";g.beginPath();g.arc(p[0],p[1],38,0,7);g.fill()}g.strokeStyle="#fff";g.lineCap="round";[16,10].forEach(function(w,u){if(u)g.strokeStyle=H.gone[i]?"#b8aa90":"#e03a4e";g.lineWidth=w;g.beginPath();g.moveTo(p[0]-14,p[1]-14);g.lineTo(p[0]+14,p[1]+14);g.moveTo(p[0]+14,p[1]-14);g.lineTo(p[0]-14,p[1]+14);g.stroke()})});
  others(H.ps).map(function(m){return [m,"#1c7ed6"]}).concat([[me,"#8a5a3a"]]).forEach(function(o){if(!o[0]||area(o[0].x,o[0].z)!==k)return;p=P(o[0].x,o[0].z);g.fillStyle=o[1];g.strokeStyle="#fff";g.lineWidth=5;g.beginPath();g.arc(p[0],p[1],15,0,7);g.fill();g.stroke();if(o[0]===me){g.beginPath();g.moveTo(p[0]+Math.sin(me.h)*34,p[1]+Math.cos(me.h)*34);g.lineTo(p[0]+Math.cos(me.h)*12,p[1]-Math.sin(me.h)*12);g.lineTo(p[0]-Math.cos(me.h)*12,p[1]+Math.sin(me.h)*12);g.fill()}});
  g.restore()})}
function clearWorld(){marks.forEach(function(m){m.g.visible=false});[chest&&chest.g,junk].forEach(function(o){if(o&&o.parent)o.parent.remove(o)});chest=junk=null}
function markAt(k,i){var m=marks[k];if(!m){var g=F.group(0,0);F.model([["b","#e03a4e",0,.05,0,1.3,.05,.26,0,.7854],["b","#e03a4e",0,.055,0,1.3,.05,.26,0,-.7854]],glow,g);m=marks[k]={g:g}}m.i=i;m.g.position.set(SP[i][2],0,SP[i][3]);m.g.visible=true}
function hunt0(){H=null;clearWorld();draw()}
/* prize = index in the treasure book. The one who starts makes the puzzle and sends all of it. m = who has the map, l = who plays. */
function startHunt(ps,m){var n=F.mine.hunts||0,h=makeHunt(n<2?1:n<5?2:3),L=F.finds(),low=Math.min.apply(null,L.map(function(f){return f[3]})),want=L.map(function(f,i){return i}).filter(function(i){return L[i][3]===low}),pz=want[Math.floor(Math.random()*want.length)];
 var o={k:"q_hunt",t:h.t,x:h.x,c:h.c,p:pz,m:m,l:ps};tell(ps,o);openHunt(o,F.n())}
function openHunt(o,by){hunt0();F.stop();H={t:o.t,x:o.x,c:o.c,p:o.p,ps:o.l.slice().sort(),m:o.m,by:by,gone:{},miss:0,show:false,dig:null,over:false,prize:null};fold=false;F.sfx("pop");roles(true)}
/* the clues are dealt out in turn to everybody without the map */
function roles(loud){var was=H.map,w=H.my?H.my.length:0,hand=H.ps.filter(function(n){return n!==H.m}),me=hand.indexOf(F.n());H.map=H.m===F.n();H.my=H.c.map(function(_,i){return i}).filter(function(i){return i%hand.length===me});
 if(H.map&&!was)H.x.forEach(function(i,k){if(!H.gone[i])markAt(k,i)});
 if(loud||was!==H.map){if(H.map)F.say("你拿著藏寶圖",hand.length>1?"You have the map! Listen to your friends.":"You have the map! Listen to your friend.");else F.say("你拿著線索","You have the clues! Tell your friend.")}else if(w!==H.my.length)F.sfx("pop");draw()}
F.on("q_hunt",function(o,n){var ok=okPs(o.l,n)&&o.l.indexOf(o.m)>=0&&Array.isArray(o.x)&&o.x.length<=7&&o.x.every(function(i){return !!SP[i]})&&o.x.indexOf(o.t)>=0&&Array.isArray(o.c)&&o.c.length<=4&&o.c.every(function(c){return Array.isArray(c)&&!!LM[c[0]]});
 var on=H&&!H.over;if(!ok||C.in||F.me().busy||on&&H.ps.indexOf(n)<0)return F.sendTo({k:"q_hend",b:1},n);
 if(on&&H.by<n){/* two started at once: the lower number's hunt stays */o.l.forEach(function(k){if(H.ps.indexOf(k)<0)F.sendTo({k:"q_hend"},k)});return}openHunt(o,n)});
function huntDrop(n,b){if(!H||H.over||H.ps.indexOf(n)<0)return;H.ps=H.ps.filter(function(k){return k!==n});if(H.ps.length<2){hunt0();if(b)F.say("朋友在忙","Your friend is busy");else F.say("尋寶結束","The treasure hunt is over.");return}if(H.m===n)H.m=H.ps[0];roles()}
F.on("q_hend",function(o,n){huntDrop(n,o.b)});
/* the X I am standing on, and whether a friend is there too */
function onX(){if(!H||H.over||H.dig)return null;var me=F.me(),L=others(H.ps),r=null;H.x.forEach(function(i){if(!H.gone[i]&&dist(me.x,me.z,SP[i][2],SP[i][3])<2)r={i:i,both:L.some(function(m){return dist(m.x,m.z,SP[i][2],SP[i][3])<2.6})}});return r}
function dig(i){if(!H||H.dig||H.over||H.gone[i]||H.x.indexOf(i)<0)return;if(dist(F.me().x,F.me().z,SP[i][2],SP[i][3])<3)F.stop();H.dig={i:i,t:0,k:0,hit:i===H.t};F.say("挖挖挖","Dig, dig, dig!");clearJunk()}
function clearJunk(){if(junk&&junk.parent)junk.parent.remove(junk);junk=null}
F.on("q_dig",function(o,n){if(H&&H.ps.indexOf(n)>=0)dig(o.i|0)});
var JUNK=[["👢","臭鞋子","An old boot!"],["🧦","臭襪子","A smelly sock!"],["🪱","小蟲","Just a worm!"],["🦴","大骨頭","A big bone!"]];
function digStep(dt){var d=H.dig,s=SP[d.i],x=s[2],z=s[3];d.t+=dt;
 if(d.t<1.8){if(Math.random()<dt*30)F.puff(Math.random()<.5?"#b9845c":"#e3c08f",x+rnd(-.4,.4),.15,z+rnd(-.4,.4),rnd(-1.4,1.4),rnd(1.4,3),rnd(-1.4,1.4),rnd(.07,.14),.8,7);if(Math.floor(d.t*4)!==d.k){d.k=Math.floor(d.t*4);F.note(150+d.k%2*50,.08,.07,"square")}return}
 if(!d.pop){d.pop=1;marks.forEach(function(m){if(m.i===d.i)m.g.visible=false});
  if(d.hit){chest=makeChest(x,z);chest.g.position.y=-.8;chest.g.rotation.y=.4;F.sfx("ding");F.say("寶箱","The treasure chest!")}
  else{H.gone[d.i]=1;H.miss++;var j=JUNK[(d.i+H.miss)%JUNK.length];junk=emojiSprite(j[0],1.1);junk.position.set(x,.2,z);F.scene.add(junk);F.note(300,.18,.06,"triangle");setTimeout(function(){F.note(200,.3,.06,"triangle")},170);F.say(j[1],j[2]+" Try another X.")}}
 if(d.hit){var u=Math.min(1,(d.t-1.8)/.7);chest.g.position.y=-.8+u*.8;if(d.t>2.9){chest.open=Math.min(1,chest.open+dt*2);chest.lid.rotation.x=-1.9*chest.open;chest.gold.visible=true;if(!d.b){d.b=1;burst(x,1,z,26,PARTY);F.sfx("win")}}if(d.t>4.4)win()}
 else{junk.position.y=.6+Math.abs(Math.sin((d.t-1.8)*4))*.7;if(d.t>4){clearJunk();H.dig=null;if(H.miss>=2&&!H.show){H.show=true;F.say("看亮亮的地方","Look for the light!");draw()}lastMap=-1}}}
function win(){H.dig=null;H.over=true;var f=F.finds()[H.p];if(f){H.prize=[f[0],f[1],f[2],PIX[f[0]]||"🎁"];F.give(f[0])}F.mine.hunts=(F.mine.hunts||0)+1;F.save();
 if(lowest(H.ps))F.earn(["wood","flower","lamp"][F.mine.hunts%3],H.miss?2:3);draw()}
var PIX={shell:"🐚",feather:"🪶",clover:"🍀",star:"⭐",acorn:"🌰",key:"🔑",bell:"🔔",flake:"❄️",leaf:"🍁",pearl:"🦪",cone:"🌲",heart:"💖"};

/* =====================================================================================
   2. the two-player door and the secret cave
   ===================================================================================== */
var MX=-14,MZ=-14,U=Math.SQRT1_2,ST=[[MX+U*2.3-U*1.5,MZ+U*2.3+U*1.5],[MX+U*2.3+U*1.5,MZ+U*2.3-U*1.5]];
var CX=60,CZ=60,GATE=[8,15,22],END=29,HALF=3.3;
var COL=[["❤️","紅色","Red","#ff5a6e"],["💧","藍色","Blue","#4f9dff"],["⭐","黃色","Yellow","#ffc928"],["🍀","綠色","Green","#3fbf6a"]];
var PADS=[[-2,3.6],[2,3.6],[-2,5.8],[2,5.8]],DRUM=[[-1.7,12],[1.7,12]],PLATE=[[0,18.6],[0,24.6]];
/* C.gate = how many doors are open; code = 3 colours; sees = I see the colours, my friend steps */
var C={in:false,gate:0,code:[],ps:[],see:0,j:{},sees:false,got:0,bad:0,lit:0,air:false,chest:0,hold:0,wait:0,off:0},cave=null;
var mouth=F.group(MX,MZ),door,stone=[];mouth.rotation.y=.7854;
(function(){F.model([["s","#8f86a0",0,.7,-1.9,3.3,2.6,2.2],["s","#a79cb8",-2.1,.7,-.8,1.3,1.8,1.3],["s","#9a90ad",2.1,.7,-.8,1.3,1.8,1.3],["s","#b5abc6",0,2.4,-.7,1.6,.75,1],["s","#7fbf8a",-1.2,2.9,-1.6,1.3,.5,1.1],["s","#8fcf9a",1.1,3,-1.8,1.4,.45,1.1],["s","#ffb3d9",-1.4,3.35,-1.3,.16],["s","#ffe27a",.9,3.4,-1.2,.16],["s","#c8bfd6",-2.7,.2,.6,.5,.35,.5],["s","#c8bfd6",2.8,.2,.5,.6,.4,.5],["c","#3a3358",0,1.05,.1,1.15,.5,1.15,1.5708]],null,mouth);
 door=new T.Group();door.position.set(0,1.05,.42);mouth.add(door);F.model([["c","#cfc6dc",0,0,0,1.18,.26,1.18,1.5708],["c","#b9aecb",0,0,.12,.95,.06,.95,1.5708]],null,door);F.model([["s","#ff8fc2",-.36,.12,.18,.16,.2,.05],["s","#8fc3ff",.36,.12,.18,.16,.2,.05],["s","#ffd34d",0,-.36,.18,.12,.12,.05]],glow,door);
 [[MX,MZ,1.5],[MX-U*1.9-U*1.6,MZ-U*1.9+U*1.6,1.3],[MX-U*1.9+U*1.6,MZ-U*1.9-U*1.6,1.3],[MX-U*2,MZ-U*2,2]].forEach(function(q){F.solid(q[0],q[1],q[2])});
 stone=ST.map(function(q,k){var g=F.group(q[0],q[1]),m=new T.Mesh(new T.CylinderGeometry(.72,.8,.14,20),new T.MeshLambertMaterial({color:k?"#8fc3ff":"#ff8fc2",emissive:k?"#8fc3ff":"#ff8fc2",emissiveIntensity:.15}));m.position.y=.07;g.add(m);var s=emojiSprite("🐾",.7);s.material.rotation=0;s.position.y=.9;g.add(s);return {g:g,m:m,s:s}})})();
function lamb(c,e){return new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:e===undefined?.25:e})}
/* built the first time the door opens. Walls only show from inside, so the camera can stand behind them. */
function build(){if(cave)return;var g=F.group(CX,CZ),k,i,a;cave={g:g,gates:[],pads:[],code:[],drums:[],lamps:[],plates:[]};
 function rock(w,h){var c=document.createElement("canvas");c.width=c.height=256;var x=c.getContext("2d");x.fillStyle="#8d80c4";x.fillRect(0,0,256,256);for(var n=0;n<420;n++){x.fillStyle=["#9f93d2","#7a6db2","#b0a4de","#8174b8"][n%4];x.globalAlpha=.3+Math.random()*.4;x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,rnd(4,22),rnd(3,10),rnd(0,3),0,7);x.fill()}x.globalAlpha=1;var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w,h);return t}
 var fl=new T.Mesh(new T.PlaneGeometry(HALF*2+1.6,END+2),new T.MeshLambertMaterial({map:rock(2,7),color:"#ffffff"}));fl.rotation.x=-1.5708;fl.position.set(0,.02,END/2);fl.receiveShadow=true;g.add(fl);cave.floor=fl;
 function wall(len,x,z,ry){var p=new T.PlaneGeometry(len,5,Math.round(len),5),v=p.attributes.position;for(var n=0;n<v.count;n++)v.setZ(n,rnd(-.3,.3));p.computeVertexNormals();var m=new T.Mesh(p,new T.MeshLambertMaterial({map:rock(len/5,1),color:"#f4eeff"}));m.position.set(x,2.3,z);m.rotation.y=ry;g.add(m)}
 wall(END+2,-HALF-.7,END/2,1.5708);wall(END+2,HALF+.7,END/2,-1.5708);wall(HALF*2+2,0,END+.8,3.1416);
 var cr=[],cs=["#7ff0e0","#ff9df0","#b79cff","#8fd0ff","#ffd98a"];for(i=0;i<44;i++){a=i%2?1:-1;var z=rnd(-.3,END),h=rnd(.3,1.1);cr.push(["n",cs[i%5],a*(HALF+rnd(.1,.5)),h/2,z,h*.22,h,h*.22,rnd(-.3,.3),0,a*rnd(0,.4)])}
 for(i=0;i<36;i++)cr.push(["s",cs[i%5],rnd(-HALF,HALF),rnd(4,6.4),rnd(0,END),.05]);
 for(i=0;i<9;i++){a=.35+i/8*2.44;cr.push(["n",cs[i%5],Math.cos(a)*2.3,Math.sin(a)*1.7+.5,END+.35,.26,1,.26,0,0,a-1.5708])}
 F.model(cr,glow,g);
 GATE.forEach(function(z,n){F.model([["b","#a79adb",-HALF+.1,1.6,z,1.6,3.2,.7],["b","#a79adb",HALF-.1,1.6,z,1.6,3.2,.7],["b","#b8ace6",0,3.4,z,HALF*2+1.2,.6,.8]],null,g).castShadow=true;var q=new T.Group();q.position.set(0,0,z);g.add(q);F.model([["b","#a79cb8",0,1.55,0,5.1,3.1,.4],["b","#8f86a0",-1.3,1.55,.02,.08,3,.42],["b","#8f86a0",1.3,1.55,.02,.08,3,.42]],null,q);cave.gates.push(q)});
 PADS.forEach(function(p,n){var m=new T.Mesh(new T.CylinderGeometry(.68,.74,.12,20),lamb(COL[n][3]));m.position.set(p[0],.08,p[1]);g.add(m);var s=emojiSprite(COL[n][0],.62);s.position.set(p[0],.62,p[1]);g.add(s);cave.pads.push({m:m,s:s,in:false})});
 for(k=0;k<3;k++){var o=new T.Group();o.position.set((k-1)*-1.35,1.5,-.34);cave.gates[0].add(o);var m=new T.Mesh(new T.OctahedronGeometry(.46),lamb("#8f86a0",.5));o.add(m);var q=emojiSprite("❓",.6);q.position.z=-.5;o.add(q);var S=COL.map(function(c){var e=emojiSprite(c[0],.6);e.position.z=-.5;o.add(e);return e});cave.code.push({m:m,q:q,s:S})}
 DRUM.forEach(function(p){var m=new T.Mesh(new T.CylinderGeometry(.95,.85,.12,22),lamb("#ff9df0"));m.position.set(p[0],.07,p[1]);g.add(m);cave.drums.push(m)});
 for(k=0;k<3;k++){m=new T.Mesh(new T.SphereGeometry(.3,14,10),lamb("#6d619a",.1));m.position.set((k-1)*1.2,1.45,-.34);cave.gates[1].add(m);cave.lamps.push(m)}
 var up=emojiSprite("⬆️",.8);up.position.set(0,.7,-.4);cave.gates[1].add(up);
 PLATE.forEach(function(p){m=new T.Mesh(new T.BoxGeometry(2.2,.14,1.5),lamb("#ffd34d"));m.position.set(p[0],.09,p[1]);g.add(m);var s=emojiSprite("🐾",.7);s.position.set(p[0],.8,p[1]);g.add(s);cave.plates.push(m)});
 cave.chest=makeChest(0,0,g);cave.chest.g.position.set(0,0,END-1.6);cave.chest.g.rotation.y=3.1416;cave.chest.g.scale.setScalar(1.35);
 cave.room={id:"cave",zh:"秘密洞穴",en:"The secret cave",x:CX,z:CZ+END/2,sky:"#4a3f86",fog:"#5a4d98",sun:"#fff0ff",hemi:"#ece4ff",low:"#9a8ad0",fall:["#a8fff0","#ffb8f4"],fv:-.3,tune:[440,554,659,880,831,659,554,494],beat:950,wave:"triangle",clamp:clamp,floor:fl}}
/* walls and closed doors. A point far outside is left alone (the map can take you away). */
function plateOpen(){return others(C.ps).some(function(m){return PLATE.some(function(p){return Math.abs(m.x-CX-p[0])<1.4&&Math.abs(m.z-CZ-p[1])<1.05})})}
function open(n){return n<2?C.gate>n:C.gate>2||C.g3>.5}
function clamp(x,z){var lx=x-CX,lz=z-CZ;if(Math.abs(lx)>15||lz<-15||lz>END+15)return [x,z];var me=F.me(),mz=me.z-CZ;lx=Math.max(-HALF,Math.min(HALF,lx));lz=Math.max(-.2,Math.min(END-.2,lz));
 GATE.forEach(function(g,n){if(!open(n)){if(mz<=g&&lz>g-.95)lz=g-.95;else if(mz>g&&lz<g+.95)lz=g+.95}if(Math.abs(lz-g)<.9)lx=Math.max(-2.1,Math.min(2.1,lx))});return [CX+lx,CZ+lz]}
function paintCode(){cave.code.forEach(function(c,k){var see=C.sees||C.bad>=2,n=C.code[k];c.m.material.color.set(see?COL[n][3]:"#8f86a0");c.m.material.emissive.copy(c.m.material.color);c.m.material.emissiveIntensity=k<C.got?1:.3;c.q.visible=!see;c.s.forEach(function(s,j){s.visible=see&&j===n})});strip();
 cave.pads.forEach(function(p,n){var on=!C.sees;p.m.material.color.set(on?COL[n][3]:"#8f86a0");p.m.material.emissive.copy(p.m.material.color);p.s.visible=on})}
/* the colors also show large on the screen: the 3D stones are easy to miss */
var bar=document.createElement("div");bar.id="qcode";bar.className="hide";document.body.appendChild(bar);
function strip(){document.body.classList.toggle("q-cave",C.in);var on=C.in&&C.gate<2&&C.go===undefined&&C.hop===undefined,see=C.sees||C.bad>=2;bar.classList.toggle("hide",!on);if(on&&C.gate===1)bar.innerHTML=[0,1,2].map(function(k){return "<b class='"+(k===C.lit?"now":"")+"' style='"+(k<C.lit?"background:#ffd34d":"")+"'>"+em(k<C.lit?"🌟":"⬆️")+"</b>"}).join("");else if(on)bar.innerHTML=C.code.map(function(n,k){return "<b class='"+(k<C.got?"ok":k===C.got?"now":"")+"' style='"+(see?"background:"+COL[n][3]:"")+"'>"+em(see?COL[n][0]:k<C.got?"✅":"❓")+"</b>"}).join("<span>▸</span>")}
function say1(){if(C.sees)F.say("告訴朋友顏色","Tell your friend the colors, left to right!");else F.say("踩顏色","Your friend can see the colors. Step on them in order!")}
function seer(){C.sees=C.see===F.n()}
function enter(code,see,ps){if(H){tell(H.ps,{k:"q_hend"});hunt0()}build();C.in=true;C.gate=0;C.g3=0;C.code=code;C.ps=ps.slice().sort();C.see=see;seer();C.got=C.bad=C.lit=0;C.chest=0;C.hold=C.wait=0;C.j={};C.t=0;C.said=0;cave.gates.forEach(function(g){g.position.y=0});cave.chest.lid.rotation.x=0;cave.chest.gold.visible=false;cave.lamps.forEach(function(m){m.material.color.set("#6d619a");m.material.emissive.set("#6d619a");m.material.emissiveIntensity=.1});paintCode();cave.g.visible=true;
 F.sfx("win");F.say("秘密洞穴","The secret cave!");C.go=.9}
function side(){return C.ps.indexOf(F.n())-(C.ps.length-1)/2}
function goIn(){var s=side()*(C.ps.length>2?1.9:2.2);C.hop=.8;F.hop(CX+s,CZ+.9,CX+s,CZ+9)}
function leave(tellIt){if(!C.in)return;C.in=false;if(tellIt)tell(C.ps,{k:"q_cave",a:"out"});C.off=2;strip();if(Math.hypot(F.me().x,F.me().z)>40)home();setTimeout(function(){if(!C.in&&cave)cave.g.visible=false},600)}
function home(){C.back=1;var s=side()*2;F.hop(-11.2+s*.9,-11.2-s*.9,0,0)}
function gateUp(n){C.gate=Math.max(C.gate,n);strip();F.sfx("win");burst(CX,2,CZ+GATE[n-1]-.6,20,PARTY);C.said=0;}
function stepOn(n){/* only the one who cannot see the code steps */if(C.gate===0&&!C.sees)F.sendTo({k:"q_cave",a:"foot",n:n},C.see)}
/* the one who sees the colours judges every step, so all tablets agree */
function foot(n){if(C.gate>0||!C.sees||C.ps.length>2&&C.code.slice(0,C.got).indexOf(n)>=0)return;var ok=C.code[C.got]===n;tell(C.ps,{k:"q_cave",a:ok?"step":"bad",n:n});stepped(n,ok)}
function stepped(n,ok){var p=PADS[n];if(ok){C.got++;F.note([523,659,784][C.got-1]||880,.5,.08);burst(CX+p[0],.4,CZ+p[1],10,[COL[n][3],"#ffffff"]);if(C.got>=3)gateUp(1)}
 else{/* with three, little feet wander: a wrong step does not undo the right ones */if(C.ps.length<3)C.got=0;C.bad++;F.note(180,.35,.08,"triangle");F.say(C.bad===2?"一起看顏色":"再試一次",C.bad===2?C.ps.length<3?"Now you can both see the colors!":"Now everybody can see the colors!": C.ps.length<3?"Oops! Start again from the first color.":"Oops! Try another color.")}paintCode()}
/* the lowest number counts the jumps, so the tablets always agree */
function count(){if(!lowest(C.ps)||C.gate!==1)return;var P=others(C.ps).concat([{n:F.n(),x:F.me().x,z:F.me().z}]);if(P.some(function(a){return at(a,DRUM[0],1.35)&&P.some(function(b){return b.n!==a.n&&at(b,DRUM[1],1.35)&&C.t-C.j[a.n]<1&&C.t-C.j[b.n]<1})})){C.j={};var n=C.lit+1;tell(C.ps,{k:"q_cave",a:"n",n:n});lit(n)}}
function lamp(k){var m=cave.lamps[Math.min(3,k)-1].material;m.color.set("#ffd34d");m.emissive.set("#ffd34d");m.emissiveIntensity=.9}
function lit(n){if(n<=C.lit||n>3)return;C.lit=n;strip();for(var k=1;k<=n;k++)lamp(k);F.note([523,659,880][n-1]||880,.5,.08);burst(CX,1.8,CZ+GATE[1]-.6,10,["#ffd34d","#ffffff"]);if(n>=3)gateUp(2)}
function at(o,p,r){return !!o&&dist(o.x-CX,o.z-CZ,p[0],p[1])<r}
function caveDrop(n){if(!C.in||C.ps.indexOf(n)<0)return;if(C.ps.length<3){leave(false);F.say("出去了","Back to the forest!");return}C.ps=C.ps.filter(function(k){return k!==n});if(C.see===n){C.see=C.ps[0];seer();paintCode();if(C.gate===0&&C.sees)say1()}}
function openChest(){if(C.chest)return;C.chest=.01;F.sfx("ding")}
function chestWin(){var L=F.finds(),i=(C.code[0]*16+C.code[1]*4+C.code[2]+(F.mine.cave||0))%L.length,f=L[i],day=new Date().toDateString(),first=F.mine.caveDay!==day;F.mine.cave=(F.mine.cave||0)+1;F.mine.caveDay=day;F.save();F.give(f[0]);if(lowest(C.ps))F.earn("lamp",first?4:1);burst(CX,1.4,CZ+END-1.8,30,PARTY);F.sfx("win");F.say("找到"+f[1],"You found it together: "+f[2]+"!")}
F.on("q_cave",function(o,w){var a=o.a,n=o.n|0;
 if(a==="in"){if(C.in)return;if(okPs(o.l,w)&&Array.isArray(o.c)&&o.c.length===3&&o.c.every(function(c){return !!COL[c]})&&o.l.indexOf(o.s)>=0&&!F.me().busy){enter(o.c,o.s,o.l);if(o.g){C.gate=o.g|0;C.said=0}C.got=o.q|0;C.bad=o.b|0;if(o.i)for(var k=1;k<=o.i;k++)lamp(k);C.lit=o.i|0;paintCode()}else if(Array.isArray(o.l))tell(o.l,{k:"q_cave",a:"out"});return}
 if(a==="let"){/* somebody outside stands on a stone */if(C.in&&C.go===undefined&&!C.chest&&lowest(C.ps)&&C.ps.indexOf(w)<0&&C.ps.length<3){tell(C.ps,{k:"q_cave",a:"more",n:w});C.ps.push(w);C.ps.sort();F.sendTo({k:"q_cave",a:"in",c:C.code,s:C.see,l:C.ps,g:C.gate,q:C.got,b:C.bad,i:C.lit},w)}return}
 if(!C.in||C.ps.indexOf(w)<0)return;
 if(a==="foot"){if(PADS[n])foot(n)}else if(a==="step"||a==="bad"){if(C.gate===0&&PADS[n])stepped(n,a==="step")}else if(a==="jump"){C.j[w]=C.t;count()}else if(a==="n")lit(n);else if(a==="g3"){if(C.gate<3)gateUp(3)}else if(a==="chest")openChest();else if(a==="more"){if(C.ps.indexOf(n)<0){C.ps.push(n);C.ps.sort()}}else if(a==="out")caveDrop(w)});
function outside(dt){if(C.back>0)C.back-=dt;else if(Math.hypot(F.me().x,F.me().z)>40)home();var me=F.me(),M=F.mates(),m=M.length,inn=M.some(function(q){return dist(q.x,q.z,CX,CZ+END/2)<30}),on=function(k){return M.filter(function(q){return !q.busy&&dist(q.x,q.z,ST[k][0],ST[k][1])<1.05})[0]},a=[0,1].map(function(k){return dist(me.x,me.z,ST[k][0],ST[k][1])<.95}),b=[on(0),on(1)],near=dist(me.x,me.z,MX,MZ)<7;
 stone.forEach(function(s,k){var on=a[k]||b[k];s.m.position.y=on?.03:.07;s.m.material.emissiveIntensity+=((on?.95:.15)-s.m.material.emissiveIntensity)*Math.min(1,dt*6);s.s.visible=near&&!on;s.s.position.y=.9+Math.sin(performance.now()/300+k)*.08});
 if(C.off>0&&C.off-dt>0)C.off-=dt;else if(!a[0]&&!a[1])C.off=0; /* step off the stones before the door opens again */
 var pal=a[0]&&b[1]||a[1]&&b[0],late=!pal&&inn&&(a[0]||a[1]),both=(pal||late)&&!C.off&&!me.busy;
 if((a[0]||a[1])&&!both){if(!C.wait&&!C.off)F.say(m?"等朋友踩":"要兩個人",m?"One more! Your friend stands on the other stone.":"This door needs two players!");C.wait=1}else if(!a[0]&&!a[1])C.wait=0;
 if(both){C.hold+=dt;var n=Math.floor(C.hold*4);if(n!==C.hn){C.hn=n;F.note(330+n*70,.2,.06);F.puff("#ffffff",MX,1,MZ,rnd(-1,1),rnd(1,2),rnd(-1,1),.08,1,0)}
  if(C.hold>1.4&&late){C.hold=-3;F.sendAll({k:"q_cave",a:"let"})}
  else if(C.hold>1.4&&F.n()<pal.n){C.hold=-3;var c=[0,1,2,3].sort(function(){return Math.random()-.5}).slice(0,3),ps=M.filter(function(q){return q===pal||!q.busy&&dist(q.x,q.z,MX,MZ)<14}).map(function(q){return q.n}).concat([F.n()]).sort(),see=ps[Math.floor(Math.random()*ps.length)];tell(ps,{k:"q_cave",a:"in",c:c,s:see,l:ps});enter(c,see,ps)}}
 else C.hold=0;
 door.position.x+=((C.in||C.hold>1?1.9:0)-door.position.x)*Math.min(1,dt*4);door.rotation.z=-door.position.x*.9}
function inside(dt,now){C.t+=dt;var me=F.me(),M=others(C.ps),z=me.z-CZ,k;
 if(C.go!==undefined){door.position.x+=(1.9-door.position.x)*Math.min(1,dt*4);door.rotation.z=-door.position.x*.9;C.go-=dt;if(C.go<=0){C.go=undefined;goIn()}return}
 if(C.hop!==undefined){C.hop-=dt;if(Math.hypot(me.x,me.z)>40){C.hop=undefined;F.room(cave.room);F.view(Math.PI,.4,7.5);C.talk=.7;strip()}else if(C.hop<=0)goIn();return}
 if(dist(me.x,me.z,CX,CZ+END/2)>30){leave(true);return}
 if(C.talk>0){C.talk-=dt;if(C.talk<=0)say1()}
 cave.gates.forEach(function(g,n){g.position.y+=((n===2&&C.gate<3?-3.3*C.g3:C.gate>n?-3.3:0)-g.position.y)*Math.min(1,dt*3)});
 /* door 1 */
 if(C.gate===0)cave.pads.forEach(function(p,n){var on=dist(me.x-CX,z,PADS[n][0],PADS[n][1])<.8;if(on&&!p.in&&me.y<.4)stepOn(n);p.in=on;p.m.position.y=on?.04:.08});
 /* door 2: jump at the same time */
 cave.drums.forEach(function(d,n){var on=at(me,DRUM[n],1.25)||M.some(function(m){return at(m,DRUM[n],1.35)});d.material.emissiveIntensity+=((on?.8:.2)-d.material.emissiveIntensity)*Math.min(1,dt*6)});
 if(C.gate===1){if(C.said<1&&z>GATE[0]+.8){C.said=1;F.say("同時跳","Stand on the two drums and jump at the same time!")}var up=me.y>.25;if(up&&!C.air&&(at(me,DRUM[0],1.25)||at(me,DRUM[1],1.25))){C.j[F.n()]=C.t;tell(C.ps,{k:"q_cave",a:"jump"});count()}C.air=up}
 /* door 3: one holds the plate, the other walks through */
 var po=plateOpen(),mePlate=PLATE.some(function(p){return Math.abs(me.x-CX-p[0])<1.3&&Math.abs(z-p[1])<.95});cave.plates.forEach(function(p,n){p.position.y=.09;p.material.emissiveIntensity=.25});
 if(C.gate===2){var want=po||mePlate||Math.abs(z-GATE[2])<.85||M.some(function(m){return Math.abs(m.z-CZ-GATE[2])<.85})?1:0;C.g3+=(want-C.g3)*Math.min(1,dt*4);if(po||mePlate)cave.plates.forEach(function(p){p.position.y=.05;p.material.emissiveIntensity=.9});
  if(C.said<1&&z>GATE[1]+.8){C.said=1;F.say("踩著門會開","One stands on the plate and holds the door. The other goes through!")}
  if(z>GATE[2]+1&&M.some(function(m){return m.z-CZ>GATE[2]+1})){tell(C.ps,{k:"q_cave",a:"g3"});gateUp(3)}}
 if(C.chest){C.chest+=dt;cave.chest.lid.rotation.x=-1.9*Math.min(1,C.chest*1.6);cave.chest.gold.visible=true;if(C.chest>.7&&C.chest-dt<=.7)chestWin()}
 if(Math.random()<dt*3)F.puff(["#7ff0e0","#ff9df0","#b79cff"][Math.floor(rnd(0,3))],me.x+rnd(-3,3),rnd(.3,2.5),me.z+rnd(-2,6),0,.3,0,.04,2,0)}

/* ---------- buttons, frame loop, people coming and going ---------- */
F.hint(function(){var me=F.me(),h=[],x;
 if(C.in){if(C.go!==undefined)return h;var z=me.z-CZ;if(C.gate>2&&!C.chest&&at(me,[0,END-1.6],2.6)&&others(C.ps).some(function(m){return at(m,[0,END-1.6],3.6)}))h.push(["q_chest","開寶箱","Open together","🎁"]);if(z<2.2||C.chest)h.push(["q_out","出去","Go out","🚪"]);return h}
 x=onX();if(x&&x.both)h.push(["q_dig","一起挖","Dig together","⛏️"]);else if(x&&H.map)h.push(["q_wait","等朋友","Your friend must come too","🐾"]);
 if(H&&!H.over&&!x&&others(H.ps).some(function(m){return dist(me.x,me.z,m.x,m.z)<3.4}))h.push(["q_quit","不找了","Stop the hunt","✋"]);
 if(!H&&nearMe(3.4).length)h.push(["q_map","一起尋寶","Treasure hunt","🗺️"]);return h});
F.place({x:MX,z:MZ,zh:"秘密洞穴",en:"Secret cave",emoji:"🚪",hop:[-11,-11]});
F.onHint("q_map",function(){if(H||!nearMe(4).length)return;var ps=nearMe(9).map(function(m){return m.n}).concat([F.n()]).sort();startHunt(ps,ps[Math.floor(Math.random()*ps.length)])});
F.onHint("q_dig",function(){var x=onX();if(x&&x.both){tell(H.ps,{k:"q_dig",i:x.i});dig(x.i)}});
F.onHint("q_wait",function(){F.say("等朋友","Call your friend over!")});
F.onHint("q_quit",function(){if(H)tell(H.ps,{k:"q_hend"});hunt0()});
F.onHint("q_out",function(){leave(true)});
F.onHint("q_chest",function(){tell(C.ps,{k:"q_cave",a:"chest"});openChest()});
F.step(function(dt,now){if(H){if(H.dig)digStep(dt);if(H&&!H.over){if(H.map&&!fold)drawMap(now);marks.forEach(function(q){if(q.g.visible)q.g.scale.setScalar(1+Math.sin(now*4+q.i)*.08)});if(H.show&&Math.random()<dt*14){var s=SP[H.t];F.puff("#ffd34d",s[2]+rnd(-.4,.4),rnd(.1,2.4),s[3]+rnd(-.4,.4),0,1.4,0,.09,1.2,0)}}}
 if(C.in)inside(dt,now);else outside(dt)});
F.onGone(function(n){huntDrop(n);caveDrop(n)});
F.onLeave(function(){if(F.live())return;if(H&&!H.over)hunt0();if(C.in)leave(false)});
addEventListener("resize",function(){if(H)draw()});
window.CapyQuest={state:function(){return {hunt:H&&{t:H.t,x:H.x,c:H.c,map:H.map,ps:H.ps,m:H.m,my:H.my,miss:H.miss,show:H.show,over:H.over,dig:!!H.dig,gone:Object.keys(H.gone)},cave:{in:C.in,going:C.go!==undefined,gate:C.gate,code:C.code,ps:C.ps,sees:C.sees,got:C.got,bad:C.bad,lit:C.lit,chest:C.chest}}},SP:SP,LM:LM,ST:ST,make:makeHunt,fits:fits,start:startHunt};
})();
