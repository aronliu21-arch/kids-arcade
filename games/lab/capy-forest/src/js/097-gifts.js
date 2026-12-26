/* ---------- surprise gifts: hide a present, the other child finds it, now or another day ----------
   Shared key g.<kid>.<tablet>.<0-2> = "x|z|what|wrap|opened by". The one who hid it frees the place after hearing it was found. */
(function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]})({禮:"ㄌㄧˇ",物:"ㄨˋ",裡:"ㄌㄧˇ",給:"ㄍㄟˇ",打:"ㄉㄚˇ",開:"ㄎㄞ",王:"ㄨㄤˊ",冠:"ㄍㄨㄢ",派:"ㄆㄞˋ",對:"ㄉㄨㄟˋ",帽:"ㄇㄠˋ",圈:"ㄑㄩㄢ",魔:"ㄇㄛˊ",法:"ㄈㄚˇ",送:"ㄙㄨㄥˋ",你:"ㄋㄧˇ",有:"ㄧㄡˇ",戴:"ㄉㄞˋ",要:"ㄧㄠˋ",不:"ㄅㄨˋ",是:"ㄕˋ",滿:"ㄇㄢˇ",換:"ㄏㄨㄢˋ",地:"ㄉㄧˋ",瓜:"ㄍㄨㄚ",球:"ㄑㄧㄡˊ",朋:"ㄆㄥˊ",友:"ㄧㄡˇ",在:"ㄗㄞˋ",的:"ㄉㄜ˙",藏:"ㄘㄤˊ",找:"ㄓㄠˇ",到:"ㄉㄠˋ"});
var GIFTS=[["crown","王冠","Crown","👑",1],["party","派對帽","Party hat","🥳",2],["ring","花圈","Flower ring","🌼",3],["magic","魔法帽","Magic hat","🧙",4],["ball","地瓜球","3 treats","🍠",0],["wood","木頭","6 wood","🪵",0],["flower","花","6 flowers","🌸",0],["lamp","燈籠","2 lanterns","🏮",0]],
 WRAPC=["#ff6f91","#5aa9ff","#ffd34d","#8fd6a8"],GK=(KID||"nora").replace(/[^a-z]/g,"")||"nora",GME="g."+GK+"."+TG.dev+".",holding=null,giftG={},gWait=5,gTold={};
mem.hats=mem.hats||{};mem.hat=mem.hat||0;
function boxModel(p,c){var r=c==="#ffd34d"?"#ff6f91":"#ffffff";return model([["b",c,0,.25,0,.56,.46,.56],["b",r,0,.255,0,.14,.48,.58],["b",r,0,.255,0,.58,.48,.14],["b",c,0,.5,0,.62,.12,.62],["b",r,0,.505,0,.15,.13,.64],["b",r,0,.505,0,.64,.13,.15],["t",r,-.12,.66,0,.12,.1,.5,0,0,.5],["t",r,.12,.66,0,.12,.1,.5,0,0,-.5],["s",r,0,.6,0,.07]].map(low),vcM,p)}
/* what a capybara can wear on its head; 9 = carrying a present */
function hatFor(h){var p=grp(0,.4,-.05,h),L={1:[["c","#ffd34d",0,.08,0,.27,.16,.27],["s","#ff6f91",0,.09,.27,.05],["s","#5aa9ff",.2,.09,.18,.04],["s","#5aa9ff",-.2,.09,.18,.04]],2:[["n","#5aa9ff",0,.28,0,.24,.6,.24],["t","#ff8fc2",0,.12,0,.2,.2,.5,1.5708],["t","#ffd34d",0,.3,0,.13,.13,.4,1.5708],["s","#ffd34d",0,.6,0,.08]],3:[],4:[["c","#6a4ac2",0,.04,0,.42,.05,.42],["n","#7b5ad6",0,.4,0,.27,.76,.27],["t","#ffd34d",0,.1,0,.25,.25,.5,1.5708],["s","#ffd34d",.06,.34,.17,.05],["s","#ffffff",-.08,.24,.2,.035]]},i,a;
 for(i=0;i<6;i++){a=i*1.047;L[1].push(["n","#ffd34d",Math.cos(a)*.22,.24,Math.sin(a)*.22,.07,.2,.07])}
 for(i=0;i<9;i++){a=i*.698;L[3].push(["s",["#ff8fc2","#ffffff","#ffd34d"][i%3],Math.cos(a)*.31,.08,Math.sin(a)*.31,.1,.09,.1],["s",i%3===2?"#ff9f2e":"#ffd34d",Math.cos(a)*.31,.15,Math.sin(a)*.31,.045])}
 var M0={};for(i=1;i<5;i++){M0[i]=model(L[i].map(low),vcM,p);M0[i].castShadow=true}M0[9]=grp(0,.02,0,p);boxModel(M0[9],WRAPC[0]);return function(k,hide){for(var j in M0)M0[j].visible=+j===k&&!hide}}
var myHat=hatFor(head),mateHat=null;
function wearing(){return holding?9:mem.hat}
function gRead(k){var v=shared.get(k);if(typeof v!=="string")return null;var q=v.split("|"),x=+q[0],z=+q[1];if(q.length<4||!isFinite(x)||!isFinite(z)||Math.hypot(x,z)>LIMIT||!GIFTS[+q[2]])return null;return {k:k,x:x,z:z,w:+q[2],c:WRAPC[(q[3]|0)%4],o:q[4]||"",from:k.split(".")[1],mine:k.indexOf(GME)===0}}
function gAll(){return shared.keys("g.").map(gRead).filter(Boolean)}
function kidName(n){return n==="nora"||n==="lucas"||n==="milo"?NAMES[n][0]:"朋友"}
function kidEn(n){n=kidName(n);return n==="朋友"?"Your friend":n}
/* boxes in the forest follow the shared save */
function gDraw(){var seen={};gAll().forEach(function(g){if(g.o)return;seen[g.k]=1;var B=giftG[g.k];if(B&&(B.x!==g.x||B.z!==g.z)){scene.remove(B.g);B=null}if(!B){B=giftG[g.k]={g:grp(g.x,landY(g.x,g.z),g.z),x:g.x,z:g.z,mine:g.mine};boxModel(B.g,g.c).castShadow=true;B.g.rotation.y=g.x*3;if(!g.mine&&!gTold[g.k]){gTold[g.k]=1;gWait=Math.max(gWait,1.2);gNew=g}}});
 for(var k in giftG)if(!seen[k]){scene.remove(giftG[k].g);delete giftG[k]}}
var gNew=null;
shared.on(function(k){if(k.indexOf("g.")===0)gDraw()});
function gOpen(k){var g=gRead(k);if(!g||g.o||g.mine)return;var it=GIFTS[g.w];shared.set(k,[g.x,g.z,g.w,WRAPC.indexOf(g.c),GK].join("|"));
 if(it[4]){mem.hats[it[4]]=1;mem.hat=it[4]}else if(it[0]==="ball")mem.balls=(mem.balls||0)+3;else earn(it[0],it[0]==="lamp"?2:6);save();KAKit.sfx("win");
 for(var n=0;n<30;n++)puff([g.c,"#ffd34d","#ffffff"][n%3],g.x,.5+landY(g.x,g.z),g.z,rnd(-1.8,1.8),rnd(1.6,3.6),rnd(-1.8,1.8),.1,1.4,4);
 say("禮物是"+it[1],kidEn(g.from)+" gave you: "+it[2]+" "+it[3]);hintKey=null}
function gHide(){if(holding===null)return;var fx=Math.sin(st.h),fz=Math.cos(st.h),x=st.x+fx*1.2,z=st.z+fz*1.2,k,i;
 function ok(x,z){return Math.hypot(x,z)<LIMIT-1&&landY(x,z)>=0&&!SOLID.some(function(o){return Math.hypot(x-o[0],z-o[1])<o[2]+.35})}
 if(!ok(x,z)){x=st.x;z=st.z}if(!ok(x,z)||room){say("不要藏這裡","Not here. Try another place!");return}
 for(i=0;i<3;i++){k=GME+i;if(!gRead(k))break}if(i===3){holding=null;return}
 x=Math.round(x*10)/10;z=Math.round(z*10)/10;gTold[k]=1;shared.set(k,[x,z,holding.w,Math.floor(Math.random()*4),""].join("|"));holding=null;KAKit.sfx("ding");cheer();say("藏好了","Hidden! Your friend can find it, today or another day.");hintKey=null}
plugDo.g_hide=gHide;plugDo.g_no=function(){holding=null;hintKey=null;KAKit.sfx("tap")};
plugHint.push(function(){return holding&&!room?[["g_hide","藏這裡","Hide it here","🎁"],["g_no","不要","Not now","✖️"]]:[]});
/* the card: pick a present to hide, or a hat to wear */
var gCard=document.createElement("div");gCard.id="gift";gCard.className="hide";document.body.insertBefore(gCard,$("start"));
function giftCard(){var left=3-[0,1,2].filter(function(i){return gRead(GME+i)}).length,own=Object.keys(mem.hats).length,h="<div class='gbox'><p class='gt'>"+zy(left?"藏禮物給朋友":"藏滿了")+"<small>"+(left?"Pick a gift, then hide it in the forest":"3 gifts are waiting to be found")+"</small></p><div class='gg'>";
 GIFTS.forEach(function(g,i){h+="<button data-g='"+i+"'"+(left?"":" class='no'")+"><i class='em'>"+g[3]+"</i>"+zy(g[1])+"<small>"+g[2]+"</small></button>"});h+="</div>";
 if(own){h+="<p class='gt'>"+zy("戴帽子")+"<small>Wear a hat</small></p><div class='gw'><button data-w='0' class='"+(mem.hat?"":"on")+"' aria-label='No hat'>✖️</button>";GIFTS.slice(0,4).forEach(function(g){if(mem.hats[g[4]])h+="<button data-w='"+g[4]+"' class='"+(mem.hat===g[4]?"on":"")+"' aria-label='"+g[2]+"'>"+g[3]+"</button>"});h+="</div>"}
 gCard.innerHTML=h+"<button class='gx'>OK 好</button></div>";gCard.classList.remove("hide");
 [].forEach.call(gCard.querySelectorAll("[data-g]"),function(b){b.onclick=function(){if(!left){KAKit.sfx("tap");return}holding={w:+b.dataset.g};gCard.classList.add("hide");KAKit.sfx("pop");hintKey=null;say("藏在哪裡","Walk to a good place, then tap Hide it here.")}});
 [].forEach.call(gCard.querySelectorAll("[data-w]"),function(b){b.onclick=function(){mem.hat=+b.dataset.w;save();KAKit.sfx("pop");giftCard()}});
 gCard.querySelector(".gx").onclick=function(){gCard.classList.add("hide")}}
$("mgift").innerHTML="<i class='em'>🎁</i><span>"+zy("藏禮物")+"<small>Hide a gift</small></span>";$("mgift").onclick=function(){$("map").classList.add("hide");giftCard()};
plugStep.push(function(dt,now){myHat(wearing(),orange.visible&&!holding);if(mate){if(!mateHat)mateHat=hatFor(mate.head);mateHat(mate.hat||0,mate.orange.visible&&mate.hat!==9)}
 for(var k in giftG){var B=giftG[k],d=Math.hypot(st.x-B.x,st.z-B.z);B.g.visible=!room;B.g.position.y=landY(B.x,B.z)+Math.abs(Math.sin(now*2.4+B.x))*.07;if(d<9&&!B.mine&&Math.random()<dt*7)puff("#fff3a8",B.x+rnd(-.5,.5),B.g.position.y+rnd(.2,.8),B.z+rnd(-.5,.5),0,.7,0,.05,.9,0);
  if(st.started&&!st.ride&&!st.act&&!playing()&&d<1.15){if(!B.mine){gOpen(k);break}if(!B.said){B.said=1;say("給朋友的","This one is for your friend. Shh!")}}}
 if(!st.started||hs||playing())return;if(gWait>0){gWait-=dt;return}
 if(gNew){var g=gRead(gNew.k);gNew=null;if(g&&!g.o){gWait=4;say("有禮物給你",kidEn(g.from)+" hid a gift for you! Look for 🎁 on the map.");return}}
 for(var i=0;i<3;i++){var q=gRead(GME+i);if(q&&q.o){gWait=4;say("朋友找到禮物",kidEn(q.o)+" found your gift: "+GIFTS[q.w][2]+"!");shared.set(GME+i,null);KAKit.sfx("ding");break}}});
gDraw();
