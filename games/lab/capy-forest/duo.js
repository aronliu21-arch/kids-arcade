/* Two-player mini-games for Capybara Blossom Forest: 猜拳, 鬼臉 funny faces, 跳舞 dance battle, 圈叉 tic-tac-toe,
   一起抓 catch together (a team game).
   Needs THREE, CAPY_MODEL (capy-model.js) and KAKit (kit.js). Host page:
     CapyDuo.init({R, me, coats, names, send, speak, note, onClose})  each time two players are joined
       R renderer · me 0 or 1 · coats [[main,soft],[main,soft]] for player 0 and 1 · send(obj) reliable, in order, once
       speak(zh) Mandarin voice · note(freq,seconds,volume) must obey mute
       onPrize(n) optional: 地瓜球 won (8), given away (-1) or received (1), if the host wants to keep count
       names [{zh,en,color},{...}] optional, for player 0 and 1
     CapyDuo.receive(obj)  every object from the other player that has duo:1
     CapyDuo.menu()        open the list of games
     CapyDuo.left()        the other player disconnected
     CapyDuo.isOpen()      while true the host skips its own step/render, movement keys and tune
   Messages: {duo:1,t,s,n,...}  s = session number, n = which game in the session (rematch adds 1).
     inv g · yes · no · bye · ag (again) · sh (share a 地瓜球) · and per game: p (猜拳 pick), f/d/c (face change/done/copied), sp/h/end (dance), x (tic-tac-toe), mv/got (一起抓: positions about 7 times a second, caught) */
(function(){
"use strict";
var shared=0,O=null,ui=null,open=false,mode="",sid=0,num=0,game=null,G=null,pend=null,inv=null,again=[0,0],carry={},timers=[];
var ZY={一:"ㄧˋ",起:"ㄑㄧˇ",玩:"ㄨㄢˊ",猜:"ㄘㄞ",拳:"ㄑㄩㄢˊ",鬼:"ㄍㄨㄟˇ",臉:"ㄌㄧㄢˇ",跳:"ㄊㄧㄠˋ",舞:"ㄨˇ",圈:"ㄑㄩㄢ",叉:"ㄔㄚ",離:"ㄌㄧˊ",開:"ㄎㄞ",朋:"ㄆㄥˊ",友:"ㄧㄡˇ",想:"ㄒㄧㄤˇ",好:"ㄏㄠˇ",不:"ㄅㄨˊ",要:"ㄧㄠˋ",等:"ㄉㄥˇ",在:"ㄗㄞˋ",忙:"ㄇㄤˊ",走:"ㄗㄡˇ",了:"ㄌㄜ˙",石:"ㄕˊ",頭:"ㄊㄡ˙",剪:"ㄐㄧㄢˇ",刀:"ㄉㄠ",布:"ㄅㄨˋ",選:"ㄒㄩㄢˇ",個:"ㄍㄜ˙",你:"ㄋㄧˇ",們:"ㄇㄣ˙",贏:"ㄧㄥˊ",平:"ㄆㄧㄥˊ",手:"ㄕㄡˇ",再:"ㄗㄞˋ",換:"ㄏㄨㄢˋ",遊:"ㄧㄡˊ",戲:"ㄒㄧˋ",做:"ㄗㄨㄛˋ",看:"ㄎㄢˋ",記:"ㄐㄧˋ",住:"ㄓㄨˋ",學:"ㄒㄩㄝˊ",的:"ㄉㄜ˙",樣:"ㄧㄤˋ",差:"ㄔㄚ",點:"ㄉㄧㄢˇ",對:"ㄉㄨㄟˋ",眼:"ㄧㄢˇ",大:"ㄉㄚˋ",瞇:"ㄇㄧ",眨:"ㄓㄚˇ",吐:"ㄊㄨˇ",舌:"ㄕㄜˊ",親:"ㄑㄧㄣ",笑:"ㄒㄧㄠˋ",鼓:"ㄍㄨˇ",豎:"ㄕㄨˋ",耳:"ㄦˇ",垂:"ㄔㄨㄟˊ",轉:"ㄓㄨㄢˇ",橘:"ㄐㄩˊ",子:"ㄗ˙",慢:"ㄇㄢˋ",快:"ㄎㄨㄞˋ",速:"ㄙㄨˋ",度:"ㄉㄨˋ",扭:"ㄋㄧㄡˇ",跟:"ㄍㄣ",著:"ㄓㄜ˙",拍:"ㄆㄞ",地:"ㄉㄧˋ",瓜:"ㄍㄨㄚ",球:"ㄑㄧㄡˊ",分:"ㄈㄣ",吃:"ㄔ",包:"ㄅㄠ",抓:"ㄓㄨㄚ",從:"ㄘㄨㄥˊ",兩:"ㄌㄧㄤˇ",邊:"ㄅㄧㄢ",圍:"ㄨㄟˊ",棒:"ㄅㄤˋ",太:"ㄊㄞˋ",連:"ㄌㄧㄢˊ",線:"ㄒㄧㄢˋ",幫:"ㄅㄤ",顆:"ㄎㄜ",星:"ㄒㄧㄥ",拿:"ㄋㄚˊ",到:"ㄉㄠˋ",都:"ㄉㄡ",來:"ㄌㄞˊ",哈:"ㄏㄚ",準:"ㄓㄨㄣˇ",備:"ㄅㄟˋ"};
var missing={};
function zy(s){return '<span class="z">'+s.split("").map(function(c,i){var p=ZY[c],nx=s[i+1];if(c==="一"&&(nx==="個"||nx==="樣"))p="ㄧˊ";if(c==="轉"&&nx==="圈")p="ㄓㄨㄢˋ";if(!p){if(/[\u4e00-\u9fff]/.test(c))missing[c]=1;return c}var m=p.match(/[ˊˇˋ˙]/),t=m?m[0]:"",b=p.replace(/[ˊˇˋ˙]/,"");
 return '<span class="ch">'+c+'<span class="y">'+(t==="˙"?"<i>˙</i>":"")+b.split("").map(function(x){return "<i>"+x+"</i>"}).join("")+'</span><span class="t">'+(t==="˙"?"":t)+"</span></span>"}).join("")+"</span>"}
function lab(zh,en){return zy(zh)+"<small>"+en+"</small>"}
function later(ms,fn){var g=G;timers.push(setTimeout(function(){if(open&&g===G)fn()},ms))}
function clearTimers(){timers.forEach(clearTimeout);timers=[]}
function send(t,o){var m={duo:1,t:t,s:sid,n:num};for(var k in o)m[k]=o[k];try{O.send(m)}catch(e){}}
function sfx(n){try{KAKit.sfx(n)}catch(e){}}
function note(f,d,v){try{O.note&&O.note(f,d,v)}catch(e){}}

/* ---------- screen ---------- */
var CSS=`
#duo{position:fixed;inset:0;z-index:30;font-family:system-ui,"PingFang TC",sans-serif;color:#4a3a5a;touch-action:none;display:none}
body.duo-on #duo{display:block}
body.duo-on #top,body.duo-on #bar,body.duo-on #joy,body.duo-on #hint,body.duo-on #say,body.duo-on #toast,body.duo-on #dof,body.duo-on #pick,body.duo-on #list{display:none!important}
#duo .z{display:inline-flex;align-items:center;justify-content:center;font-weight:800;line-height:1.1;white-space:nowrap}
#duo .ch{display:inline-flex;align-items:center}
#duo .y{display:inline-flex;flex-direction:column;align-items:center;font-size:.36em;line-height:1.02;font-weight:700;margin-left:1px}
#duo .y i{font-style:normal}
#duo .t{font-size:.42em;font-weight:800;width:.6em}
#duo small{font-size:10px;font-weight:700;line-height:1.1;white-space:nowrap}
#duo button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 6px;min-width:48px;min-height:48px;border-radius:18px;background:#fffffff0;box-shadow:0 3px 0 #e7a9c9;font-size:18px}
#duo button:active{transform:translateY(2px)}
#duo button.on{background:#ffd6ea;outline:3px solid #ff6fb0}
#duo button.pink{background:#ff8fc2;color:#fff;box-shadow:0 3px 0 #d96aa0;padding:2px 20px;font-size:20px}
#duo button[disabled]{opacity:.4}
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
.row{display:flex;gap:8px;justify-content:center;align-items:center}
.games{display:grid;grid-template-columns:repeat(5,132px);gap:10px}
#duo .games button{min-height:96px;font-size:26px}#duo .games small{font-size:12px}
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
#brd svg{width:76%;height:76%}
#stars{display:flex;gap:2px}#stars svg{width:26px;height:26px}
@media (max-width:620px){.games{grid-template-columns:repeat(2,140px)}.games button:nth-child(5){grid-column:1/3}#duo .hand{width:104px;height:104px}#duTop button{font-size:14px;padding:2px 8px}#duMsg{font-size:17px;padding:4px 10px}#duMsg small{font-size:11px}}
@media (max-height:430px){.games{grid-template-columns:repeat(5,120px)}.games button:nth-child(5){grid-column:auto}#duo .games button{min-height:78px;font-size:22px}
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
 '<svg viewBox="0 0 48 48"><g fill="#ff9fc8" stroke="#d9568f" stroke-width="1.6">'+[0,72,144,216,288].map(function(a){return '<ellipse cx="24" cy="13" rx="8.5" ry="11" transform="rotate('+a+' 24 24)"/>'}).join("")+'</g><circle cx="24" cy="24" r="5" fill="#ffd95a"/></svg>'];
function star(on){return '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="'+(on?"#ffc93c":"#ffffffb0")+'" stroke="#d99a1c" stroke-width="1.2"/></svg>'}
function el(id){return document.getElementById(id)}
function build(){if(ui)return;var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
 ui=document.createElement("div");ui.id="duo";ui.innerHTML='<div class="duTag me" id="tg0"></div><div class="duTag" id="tg1"></div><div id="duTop"><button id="duX">'+lab("離開","Leave")+'</button><div id="duMsg"></div><div id="duR"></div></div><div id="duPan"></div>';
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
function tag(i,extra){var m=O&&O.names&&O.names[i?1-O.me:O.me],t=el("tg"+i);t.style.border=m&&m.color?"3px solid "+m.color:"";t.innerHTML=(i?lab(m&&m.zh||"朋友",m&&m.en||"Friend"):lab("你",m&&m.en||"You"))+(extra===undefined?"":"<b>"+extra+"</b>")}
function tags(a,b){tag(0,a);tag(1,b)}

/* ---------- the two capybaras. Index 0 is always "me" on the left, 1 the friend on the right ---------- */
var S=null,rig=[],spread=1.05,tall=2.5,raf=0,last=0,T3=null,bits=[],sprites=[];
function mk3(){if(S)return;var T=THREE,i;S=new T.Scene();
 function tex(w,h,f){var c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 S.background=tex(16,256,function(g,w,h){var q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,"#b9dcff");q.addColorStop(.6,"#ffe3f0");q.addColorStop(1,"#ffd0e4");g.fillStyle=q;g.fillRect(0,0,w,h)});
 S.fog=new T.Fog("#ffd9ea",14,34);
 S.add(new T.HemisphereLight("#eef4ff","#d9a9c4",1.8));var sun=new T.DirectionalLight("#ffe6c8",1.8);sun.position.set(3,7,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var c=sun.shadow.camera;c.left=c.bottom=-5;c.right=c.top=5;c.near=1;c.far=20;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun);
 var gr=new T.Mesh(new T.CircleGeometry(24,64),new T.MeshLambertMaterial({color:"#b4dfc4"}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.add(gr);
 var st=new T.Mesh(new T.CylinderGeometry(1,1,.06,48),new T.MeshLambertMaterial({color:"#ffc9df"}));st.name="stage";st.receiveShadow=true;S.add(st);
 var bl=tex(128,128,function(g){for(var k=0;k<17;k++){var a=k*2.4,r=Math.sqrt(k/17)*42,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;g.fillStyle=["#ffc4de","#ffe3ef","#ff9fc9","#fff4f9","#f7b2d6"][k%5];for(var j=0;j<5;j++){var b=j*1.2566+k;g.beginPath();g.ellipse(x+Math.cos(b)*10,y+Math.sin(b)*10,10,7,b,0,7);g.fill()}g.fillStyle="#f7c65a";g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}});
 var bm=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:bl,alphaTest:.45,side:T.DoubleSide,emissive:"#5a2a44"}),420),d=new T.Object3D(),col=new T.Color();
 for(i=0;i<420;i++){var a=(i%14)/13*2.6-1.3,r=7+(i%3);d.position.set(Math.sin(a)*r+rn(-1,1),(i%14%3?rn(.1,1.3):rn(2.4,4.2)),-Math.cos(a)*r+rn(-.8,.8));d.rotation.set(rn(-.6,.6),rn(-.8,.8),rn(-2,2));var q=rn(.6,1.05);d.scale.set(q,q,q);d.updateMatrix();bm.setMatrixAt(i,d.matrix);bm.setColorAt(i,col.set(["#ffffff","#ffeaf4","#ffd3e8","#e9ecff"][i%4]))}S.add(bm);for(i=0;i<14;i+=3){var ta=i/13*2.6-1.3,tk=new T.Mesh(new T.CylinderGeometry(.12,.24,3.4,9),new T.MeshLambertMaterial({color:"#8d625c"}));tk.position.set(Math.sin(ta)*8.6,1.7,-Math.cos(ta)*8.6);S.add(tk)}
 T3=new T.PerspectiveCamera(30,1,.1,60);
 HAND.forEach(function(h,k){var im=new Image();im.onload=function(){sprites[k]=tex(256,256,function(g){g.beginPath();g.arc(128,128,122,0,7);g.fillStyle="#ffffffee";g.fill();g.drawImage(im,34,30,188,188)})};im.src="data:image/svg+xml,"+encodeURIComponent(hand(k).replace("<svg ",'<svg width="256" height="256" '))});
 rig=[capy(),capy()]}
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
 C.f=[0,0,0];C.act="";C.at=0;C.turn=0;C.back=0;return C}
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
function pose(C,i,dt,now){var b=C.b,h=C.head,t=C.at+=dt,a=C.act,s=i?-1:1,up=C.up?1:0;if(a&&t>LEN[a]){a=C.act="";}
 C.u=(C.u||0)+(up-(C.u||0))*Math.min(1,dt*7);C.bk=(C.bk||0)+(C.back-(C.bk||0))*Math.min(1,dt*6);
 var U=C.u;b.position.set(0,.45*U+Math.sin(now*2.4+i)*.012,-.35*U);b.rotation.set(-1.1*U,0,0);b.scale.set(1,1,1);h.rotation.set(.95*U,0,0);h.position.set(0,1.12,.62);C.legs.forEach(function(l,k){l.rotation.set(0,0,0);if(k<2)l.rotation.x=U*-.35});
 var ry=s*.32*(1-U*.6)+C.bk*Math.PI,r0=ry,y=0;
 if(C.groove){var g=Math.sin(now*Math.PI/BEAT);b.rotation.z+=g*.05;y+=Math.abs(g)*.05}
 if(a==="hop"||a==="cheer"){y+=Math.abs(Math.sin(t*7))*.38;h.rotation.z=Math.sin(t*9)*.16;if(U<.5)C.legs[0].rotation.x=C.legs[1].rotation.x=-.5;else{C.legs[0].rotation.z=-1;C.legs[1].rotation.z=1}}
 if(a==="flop"){var k=Math.min(1,t*5)*Math.min(1,(2-t)*4);y-=.32*k;b.scale.set(1+.14*k,1-.16*k,1);C.legs[0].rotation.x=C.legs[1].rotation.x=-1.4*k;h.position.y-=.3*k;h.rotation.z=Math.sin(t*3)*.1}
 if(a==="laugh"){b.rotation.z=Math.sin(t*22)*.06;y+=Math.abs(Math.sin(t*16))*.09;h.rotation.x-=.2+Math.sin(t*16)*.08}
 if(a==="munch"){h.rotation.x+=Math.sin(t*14)*.09;C.f=[3,Math.sin(t*14)>0?3:4,C.f[2]];if(t>1.7)C.f=[0,0,C.f[2]]}
 if(a==="shake"){C.legs[i].rotation.x=-1.2+Math.sin(t*10.5)*.5;y+=Math.max(0,Math.sin(t*10.5))*.12}
 var L=LEN[a]||1,q=Math.min(1,t/L),e=q*q*(3-2*q);
 if(a==="wig"){b.rotation.z+=Math.sin(q*Math.PI*4)*.34;h.rotation.z=-Math.sin(q*Math.PI*4)*.25;C.legs[0].rotation.x=-1+Math.sin(q*12);C.legs[1].rotation.x=-1-Math.sin(q*12)}
 if(a==="jump"){y+=Math.sin(q*Math.PI)*.75;C.legs[0].rotation.z=-1.2*Math.sin(q*Math.PI);C.legs[1].rotation.z=1.2*Math.sin(q*Math.PI)}
 if(a==="spin"){ry+=e*Math.PI*2;y+=Math.sin(q*Math.PI)*.15}
 C.g.position.y=.06+y;C.g.rotation.y=ry;/* a standing capybara leans back from its feet, so turn it about its middle */C.g.position.x=(i?1:-1)*spread+U*(Math.sin(ry)-Math.sin(r0));C.g.position.z=U*(Math.cos(ry)-Math.cos(r0));if(C.free){var F=C.free,w=F.go?Math.sin(now*14)*.7:0;C.g.position.set(F.x,.06+y+(F.go?Math.abs(w)*.09:0),F.z);C.g.rotation.y=F.h;if(F.go)C.legs.forEach(function(l,k){l.rotation.x=k===0||k===3?w:-w})}drawFace(C,now);
 C.sign.position.set(C.g.position.x,2.42+Math.sin(now*3+i)*.03,1.1)}
/* prize: a paper bag of 地瓜球 (sweet potato balls) in front of the winner */
var bags=[],fly=[];
function bag(i){if(bags[i])return;var T=THREE,g=new T.Group(),k,m,L=function(c){return new T.MeshLambertMaterial({color:c})},bg=bag.g||(bag.g=new T.SphereGeometry(1,18,12));
 m=new T.Mesh(new T.CylinderGeometry(.34,.25,.56,4,1,true),new T.MeshLambertMaterial({color:"#fff4e2",side:T.DoubleSide}));m.rotation.y=Math.PI/4;m.position.y=.28;g.add(m);
 m=new T.Mesh(new T.CylinderGeometry(.312,.285,.17,4,1,true),L("#ef6a5a"));m.rotation.y=Math.PI/4;m.position.y=.27;g.add(m);
 g.balls=[];for(k=0;k<8;k++){m=new T.Mesh(bg,L(["#f2a63a","#eb9630","#f7b552"][k%3]));m.scale.setScalar(.115);m.position.set(k<7?Math.cos(k*.9)*.15:0,k<7?.53+(k%2)*.05:.68,k<7?Math.sin(k*.9)*.15:0);g.add(m);g.balls.push(m)}
 g.traverse(function(o){o.castShadow=true});g.position.set((i?1:-1)*(spread-.78),.06,1.15);g.t=0;S.add(g);bags[i]=g}
function noBags(){bags.forEach(function(b){if(b)S.remove(b)});fly.forEach(function(f){S.remove(f.m)});bags=[];fly=[]}
/* one ball hops out of bag "from" into capybara "to" */
function munch(from,to){var b=bags[from],m=b&&b.balls.pop();if(!m)return;b.remove(m);m.position.add(b.position);S.add(m);fly.push({m:m,to:to,t:0,p:m.position.clone()});if(!rig[to].f[1])rig[to].f=[0,3,rig[to].f[2]]}
function prizeStep(dt){bags.forEach(function(b){if(b){b.t+=dt;var q=Math.min(1,b.t*2.5);b.scale.setScalar(Math.max(.01,q+Math.sin(q*Math.PI)*.3))}});
 for(var i=fly.length-1;i>=0;i--){var f=fly[i],C=rig[f.to],q=Math.min(1,(f.t+=dt)/.8),v=C.mouth||(C.mouth=new THREE.Vector3());v.set(0,-.2,.72);C.head.localToWorld(v);f.m.position.lerpVectors(f.p,v,q);f.m.position.y+=Math.sin(q*Math.PI)*.7;if(q>=1){S.remove(f.m);fly.splice(i,1);C.f=[3,3,C.f[2]];doAct(f.to,"munch");note(300,.08,.05)}}}
function sign(i,k){var s=rig[i].sign;s.visible=k!==null&&!!sprites[k];if(s.visible){s.material.map=sprites[k];s.material.needsUpdate=true}}
function burst(i,col){for(var k=0;k<(col?5:14);k++){var m=new THREE.Mesh(burst.g||(burst.g=new THREE.SphereGeometry(1,8,6)),new THREE.MeshBasicMaterial({color:col||["#ff8fc2","#6fb0ff","#ffd95a","#8fd6a8"][k%4]}));var at=burst.at;m.position.set(at?at.x:(i?1:-1)*spread,at?.8:1.5,at?at.z:.9);m.scale.setScalar(rn(.035,.065));S.add(m);bits.push({m:m,v:[rn(-1.6,1.6),rn(1.4,3.4),rn(-.4,.8)],l:1.4})}if(i)burst.at=null}
function meadow(W,H){var p=W<H?1.12:.94,t=Math.tan(Math.PI/12)*2,w=2*(FIELD+.75),d=Math.max(w/(t*W/H)+FIELD*Math.cos(p)*.45,(w*Math.sin(p)+.9)/(t*(H-66)/H)+FIELD*Math.cos(p)*.45);
 T3.aspect=W/H;T3.position.set(0,Math.sin(p)*d,Math.cos(p)*d);T3.lookAt(0,.2,0);T3.setViewOffset(W,H,0,-30,W,H);T3.updateProjectionMatrix();T3.updateMatrixWorld();S.fog.near=d+6;S.fog.far=d+32;S.getObjectByName("stage").scale.set(FIELD+.5,1,FIELD+.5)}
function layout(){if(!open||!T3)return;if(mode==="play"&&game==="chase"){meadow(innerWidth,innerHeight);return}S.fog.near=14;S.fog.far=34;var W=innerWidth,H=innerHeight,p=el("duPan"),top=62,x0=0,x1=W,y1=H;
 var wide=mode==="play"&&game==="ttt"&&W>H;if(mode==="play"&&game==="ttt"){var bs=Math.floor(wide?Math.min(H-86,W*.46):Math.min(W-28,H*.5));p.style.setProperty("--b",bs+"px");if(wide)spread=null}
 var r=p.getBoundingClientRect();
 if(!wide&&p.innerHTML){if(p.className&&H<=430)x1=r.left-6;else y1=r.top-6}
 var rw=x1-x0,rh=Math.max(90,y1-top),HW,tl=mode==="play"&&game==="rps"?3.1:tall;
 if(wide){var pu=Math.min((W-r.width)/2/1.8,rh/2.9);spread=(r.width/2)/pu+.9;HW=W/2/pu;tl=2.9}else{spread=Math.min(1.9,Math.max(.98,rw/rh*tl/2-1.05));HW=spread+.92}
 var tan=2*Math.tan(Math.PI/12),d=Math.max(tl*H/rh/tan,2*HW*(W/rw)/(W/H)/tan)+.6;
 T3.aspect=W/H;T3.position.set(0,1.15+d*.12,d);T3.lookAt(0,1.12,0);T3.setViewOffset(W,H,W/2-(x0+x1)/2,H/2-(top+y1)/2-(wide?0:rh*.03),W,H);T3.updateProjectionMatrix();T3.updateMatrixWorld();
 var st=S.getObjectByName("stage");st.scale.set(spread+1.3,1,1.7);
 [0,1].forEach(function(i){var v=new THREE.Vector3((i?1:-1)*spread,0,.8).project(T3),t=el("tg"+i),lim=wide?H-6:Math.min(H-6,y1),y=Math.min(lim,(1-v.y)/2*H+34);t.style.left=(v.x+1)/2*W+"px";t.style.top=y+"px"})}
function loop(now){if(!open)return;raf=requestAnimationFrame(loop);var dt=Math.min(.05,(now-last)/1000);last=now;now/=1000;
 if(G&&G.tick)G.tick(dt);if(!open)return;
 rig.forEach(function(C,i){pose(C,i,dt,now)});
 prizeStep(dt);
 for(var i=bits.length-1;i>=0;i--){var q=bits[i];q.l-=dt;q.v[1]-=dt*5;q.m.position.x+=q.v[0]*dt;q.m.position.y+=q.v[1]*dt;q.m.position.z+=q.v[2]*dt;if(q.l<=0){S.remove(q.m);q.m.material.dispose();bits.splice(i,1)}}
 O.R.render(S,T3)}
function calm(){if(foe){foe.visible=foe.shown=false;foe.p.forEach(function(m){m.visible=false})}[0,1].forEach(function(i){el("tg"+i).style.opacity=1});rig.forEach(function(C,i){C.f=[0,0,0];C.act="";C.back=0;C.up=0;C.groove=0;C.free=null;C.g.scale.setScalar(1);C.at0=i*1.7;sign(i,null)})}

/* ---------- open, invite, play, leave ---------- */
var GAMES=[["rps","猜拳","Rock paper scissors"],["face","鬼臉","Funny faces"],["dance","跳舞","Dance battle"],["ttt","圈叉","Tic-tac-toe"],["chase","一起抓","Catch together"]];
function info(id){return GAMES.filter(function(g){return g[0]===id})[0]}
function show(){build();mk3();if(!open){open=true;document.body.classList.add("duo-on");[0,1].forEach(function(i){rig[i].paint(O.coats[i?1-O.me:O.me])});last=performance.now();raf=requestAnimationFrame(loop)}}
function hide(){if(!open)return;open=false;clearTimers();noBags();cancelAnimationFrame(raf);G=null;game=null;mode="";pend=inv=null;el("duPan").innerHTML="";bits.forEach(function(b){S.remove(b.m)});bits=[];document.body.classList.remove("duo-on");try{O.onClose&&O.onClose()}catch(e){}}
function clean(m){clearTimers();noBags();G=null;mode=m;calm();el("duR").innerHTML="";tags()}
function menu(){if(!O)return;show();clean("menu");pend=inv=null;msg("一起玩","Play together");
 panel('<div class="games">'+GAMES.map(function(g){return "<button>"+lab(g[1],g[2])+"</button>"}).join("")+"</div>");on(".games button",function(i){sfx("pop");invite(GAMES[i][0])})}
function invite(id){clean("wait");sid=1+Math.floor(Math.random()*1e6);num=0;pend={g:id,s:sid};var g=info(id);send("inv",{g:id});msg("等朋友","Waiting for your friend: "+g[2]);panel("");}
function asked(m){show();clean("ask");pend=null;inv={g:m.g,s:m.s};var g=info(m.g);sfx("ding");msg("朋友想玩"+g[1],"Your friend wants to play: "+g[2]);doAct(1,"hop");
 panel('<div class="row"><button class="pink">'+lab("好","Yes")+"</button><button>"+lab("不要","Not now")+"</button></div>");
 on(".row button",function(i){sfx("pop");if(!inv)return;var v=inv;inv=null;sid=v.s;num=0;if(i){send("no");hide()}else{send("yes");start(v.g)}})}
function start(id){pend=inv=null;carry=carry.s===sid&&carry.g===id?carry:{s:sid,g:id,first:sid%2};again=[0,0];shared=0;show();clean("play");game=id;G=PLAY[id]();if(G.start)G.start();layout()}
/* end screen: win = 0 me, 1 friend, 2 both of us, 3 a tie with no prize. Winners get a bag of 地瓜球; a single winner can share one. */
function prize(n){try{O.onPrize&&O.onPrize(n)}catch(e){}}
function result(zh,en,win){mode="end";msg(zh,en);sfx("win");[0,1].forEach(function(i){if(win===i||win>1){doAct(i,"cheer");burst(i)}});
 panel('<div class="row">'+(win===0?'<button id="duS" class="pink">'+lab("分一顆","Share one")+"</button>":"")+'<button id="duA" class="pink">'+lab("再玩","Play again")+'</button><button id="duG">'+lab("換遊戲","Other games")+"</button></div>");
 el("duG").onclick=function(){sfx("pop");menu()};
 el("duA").onclick=function(){if(again[0])return;sfx("pop");again[0]=1;el("duA").disabled=true;send("ag");if(!again[1])msg("等朋友","Waiting for your friend");both()};
 if(win===0)el("duS").onclick=function(){if(shared)return;shared=1;el("duS").disabled=true;send("sh");prize(-1);share(0)};
 if(win<3){if(win!==1){bag(0);prize(8)}if(win!==0)bag(1);
  later(1900,function(){if(win===2){munch(0,0);munch(1,1);msg("你們贏了地瓜球","A bag of sweet potato balls for each of you!")}else{munch(win,win);if(!again[0]&&!shared)msg(win?"朋友贏了地瓜球":"你贏了一包地瓜球",win?"Your friend wins a bag of sweet potato balls":"You win a bag of sweet potato balls!")}})}
 if(win===1&&shared)share(1);
 if(again[1])both()}
/* giver 0 = me, 1 = friend */
function share(g){sfx("ding");munch(g,1-g);later(500,function(){munch(g,g)});msg(g?"朋友分你一顆地瓜球":"你們一起吃地瓜球",g?"Your friend shares a sweet potato ball with you!":"You share one and eat together!");if(g)prize(1)}
function both(){if(mode==="end"&&again[0]&&again[1]){num++;start(game)}}
function quit(){if(mode==="wait"||mode==="play"||mode==="end")send("bye");else if(mode==="ask"&&inv){sid=inv.s;num=0;send("no")}hide()}
function gone(){clean("gone");msg("朋友走了","Your friend left");panel("");timers.push(setTimeout(function(){if(mode==="gone")hide()},2200))}
function receive(m){if(!O||!m||!m.duo)return;var t=m.t;
 if(t==="inv"){if(!info(m.g))return;if(pend){if(O.me===0)return;pend=null;sid=m.s;num=0;send("yes");start(m.g);return}asked(m);return}
 if(t==="yes"){if(pend&&pend.s===m.s)start(pend.g);else if(m.s!==sid||!open)try{O.send({duo:1,t:"bye",s:m.s,n:0})}catch(e){}return}
 if(t==="no"){if(pend&&pend.s===m.s){pend=null;clean("menu");msg("朋友在忙","Your friend is busy");timers.push(setTimeout(function(){if(open&&mode==="menu")menu()},1800))}return}
 if(t==="bye"){if(inv&&inv.s===m.s){inv=null;hide()}else if(open&&m.s===sid&&(mode==="play"||mode==="end"))gone();return}
 if(m.s!==sid||m.n!==num||!open)return;
 if(t==="sh"){if(!shared&&(mode==="play"||mode==="end")){shared=1;if(mode==="end")share(1)}return}
 if(t==="ag"){again[1]=1;both();return}
 if(G&&G.on)G.on(m)}

/* ---------- the games ---------- */
var PLAY={},BEAT=.6,FIELD=4.3,foe=null;
/* 猜拳: both pick in secret, then show together. First to 3. */
PLAY.rps=function(){var r=0,pk=[{},{}],sc=[0,0],busy=false,N=["石頭","剪刀","布"],E=["Rock","Scissors","Paper"];
 function ask(){busy=false;sign(0,null);sign(1,null);calm();msg("選一個","Pick one");panel('<div class="row">'+[0,1,2].map(function(i){return '<button class="hand">'+hand(i)+lab(N[i],E[i])+"</button>"}).join("")+"</div>");
  on(".hand",function(i,b){if(pk[0][r]!==undefined)return;pk[0][r]=i;sfx("pop");b.classList.add("on");send("p",{r:r,v:i});if(pk[1][r]===undefined)msg("等朋友","Waiting for your friend");go()})}
 function go(){if(busy||pk[0][r]===undefined||pk[1][r]===undefined)return;busy=true;panel("");doAct(0,"shake");doAct(1,"shake");msg("剪刀石頭布","Rock, paper, scissors!");
  [0,600,1200].forEach(function(t,i){later(t,function(){note(392+i*65,.25,.06)})});
  later(1900,function(){var a=pk[0][r],b=pk[1][r],w=a===b?2:((b-a+3)%3===1?0:1);rig[0].act=rig[1].act="";sign(0,a);sign(1,b);
   if(w<2){sc[w]++;doAct(w,"hop");doAct(1-w,"flop");burst(w);rig[1-w].f=[3,0,2];rig[w].f=[0,3,0]}else{rig[0].f=rig[1].f=[2,0,1];doAct(0,"laugh");doAct(1,"laugh")}
   tags(sc[0],sc[1]);sfx(w===1?"pop":"ding");msg(w===2?"平手":w?"朋友贏了":"你贏了",w===2?"Same! Go again":w?"Your friend wins this one":"You win this one");
   later(2600,function(){if(sc[0]===3||sc[1]===3)end();else{r++;ask();go()}})})}
 function end(){var w=sc[0]===3?0:1;calm();rig[w].f=[0,3,4];result(w?"朋友贏了":"你贏了",w?"Your friend wins the game! Good game":"You win the game!",w)}
 return{start:function(){tags(0,0);ask()},on:function(m){if(m.t==="p"&&m.v>=0&&m.v<3&&pk[1][m.r]===undefined){pk[1][m.r]=m.v;go()}}}};
/* 鬼臉: one makes a face, the other remembers and copies it; four turns, stars are shared. */
PLAY.face=function(){var k=0,ph="",tot=0,made={},copied={},live={};
 function maker(){return (k+carry.first+O.me)%2} /* 0 = me */
 function pad(cb){panel('<div class="faces">'+FACE.map(function(f,i){return '<button class="f'+(1+(i>>2))+'">'+lab(f[0],f[1])+"</button>"}).join("")+'</div><button class="pink" id="fd">'+lab("好了","Done")+"</button>",true);
  var bs=el("duPan").querySelectorAll(".faces button");on(".faces button",function(i){var s=i>>2,v=i%4+1,f=rig[0].f.slice();f[s]=f[s]===v?0:v;rig[0].f=f;sfx("pop");[].forEach.call(bs,function(b,j){b.classList.toggle("on",f[j>>2]===j%4+1)});send("f",{k:k,f:f})});
  el("fd").onclick=function(){sfx("tap");cb(rig[0].f.slice())}}
 function stars(){el("duR").innerHTML='<div class="duTag" style="position:static;transform:none"><b>'+tot+" / 12</b>"+star(1).replace("<svg",'<svg width="22" height="22"')+"</div>"}
 function make(){ph="make";calm();stars();if(maker()===0){msg("做鬼臉","Make a funny face!");pad(function(f){if(ph!=="make")return;send("d",{k:k,f:f});made[k]=f;look()})}
  else{msg("朋友在做鬼臉","Your friend is making a face");panel("");if(live[k])rig[1].f=live[k];if(made[k])look()}}
 function look(){ph="look";panel("");var m=maker();rig[m].f=made[k];doAct(m,"laugh");msg("看好記住","Look and remember!");if(copied[k]){reveal();return}
  later(4200,function(){if(ph!=="look")return;ph="copy";rig[m].back=1;if(m===1){msg("學朋友的臉","Copy your friend's face");pad(function(f){if(ph!=="copy")return;copied[k]=f;send("c",{k:k,f:f});reveal()})}else msg("朋友在學你","Your friend is copying you")})}
 function reveal(){ph="show";panel("");var m=maker(),a=made[k],b=copied[k],n=0;rig[m].back=0;rig[m].f=a;rig[1-m].f=b;a.forEach(function(v,i){if(v===b[i])n++});tot+=n;stars();doAct(0,"laugh");doAct(1,"laugh");if(n===3){burst(0);burst(1)}sfx(n>1?"ding":"pop");
  msg(n===3?"一樣":n===2?"差一點":"哈哈哈",(n===3?"Exactly the same! ":n===2?"So close! ":"Ha ha ha! ")+"+"+n);
  later(4200,function(){k++;if(k<4)make();else{calm();rig[0].f=[2,1,3];rig[1].f=[1,1,3];result("你們太棒了","You two got "+tot+" of 12 stars together!",2)}})}
 function ok(f){return Array.isArray(f)&&f.length===3&&f.every(function(v){return v>=0&&v<5})}
 return{start:make,on:function(m){if(!ok(m.f))return;
  if(m.t==="f"){live[m.k]=m.f;if(m.k===k&&((ph==="make"&&maker()===1)||(ph==="copy"&&maker()===0)))rig[1].f=m.f}
  if(m.t==="d"){made[m.k]=m.f;if(m.k===k&&ph==="make"&&maker()===1)look()}
  if(m.t==="c"){copied[m.k]=m.f;if(m.k===k&&(ph==="look"||ph==="copy")&&maker()===0)reveal()}}}};
/* 跳舞: each player picks a speed, so different ages can battle. Tap the matching move when it reaches the ring. */
PLAY.dance=function(){var sp=[null,null],ch=null,t=0,end=0,pts=0,beat=0,on_=false,fin=[null,null],lastSend=0,his=0,M=["wig","jump","spin"],N=["扭扭","跳跳","轉圈"],E=["Wiggle","Jump","Spin"];
 var TUNE=[523,0,659,784,880,784,659,0,587,0,698,880,784,659,587,523],BASS=[131,196,147,196];
 function rng(s){return function(){s=(s*1103515245+12345)%2147483648;return s/2147483648}}
 function go(){if(on_||sp[0]===null||sp[1]===null)return;on_=true;var r=rng(sid*7+num*131),fast=sp[0],i,b=4;ch=[];
  /* slow: every 2nd beat. fast: every beat, some doubles. Same song length for both. */
  while(b<36){ch.push({t:b*BEAT,m:Math.floor(r()*3)});b+=fast?(r()<.22?.5:1):2}
  end=37.5*BEAT;rig.forEach(function(C){C.up=1;C.groove=1});msg("跟著拍子","Tap when it reaches the ring");tags("0%","0%");
  panel('<div id="lane"><div id="ring"></div></div><div class="row">'+[0,1,2].map(function(i){return '<button class="pad c'+i+'">'+MOVE[i]+"<span class=\"pl\">"+lab(N[i],E[i])+"</span></button>"}).join("")+"</div>");
  var L=el("lane");ch.forEach(function(n){var d=document.createElement("div");d.className="nt c"+n.m;d.innerHTML=MOVE[n.m];L.appendChild(d);n.e=d});
  [].forEach.call(el("duPan").querySelectorAll(".pad"),function(b,i){b.onpointerdown=function(e){e.preventDefault();hit(i)}})}
 function pct(){return Math.round(pts/(ch.length*2)*100)}
 function hit(i){if(!on_||fin[0]!==null)return;doAct(0,M[i]);var w=sp[0]?.26:.38,best=null,bd=w;ch.forEach(function(n){var d=Math.abs(n.t-t);if(!n.g&&!n.x&&n.m===i&&d<bd){bd=d;best=n}});
  if(best){best.g=1;pts+=bd<w*.5?2:1;best.e.classList.add("got");var g=el("ring");g.classList.add("hit");later(130,function(){g.classList.remove("hit")});tag(0,pct()+"%");note([523,659,784][i],.2,.07);if(bd<w*.5)burst(0,["#ff7fb4","#4a9bee","#45ad78"][i])}
  if(performance.now()-lastSend>190){lastSend=performance.now();send("h",{v:i,p:pct()})}}
 function done(){if(fin[0]===null||fin[1]===null)return;var a=fin[0],b=fin[1],w=Math.abs(a-b)<=5?2:a>b?0:1;tags(a+"%",b+"%");rig.forEach(function(C){C.groove=1;C.up=1});rig[0].f=rig[1].f=[0,3,0];result(w===2?"你們都好棒":w?"朋友贏了":"你贏了",w===2?"You two dance the same! Both great":w?"Your friend wins the dance battle! Great moves":"You win the dance battle!",w)}
 return{start:function(){tags();rig.forEach(function(C){C.up=1});msg("選速度","Pick your speed");panel('<div class="row"><button class="pink spd">'+lab("慢","Slow")+'</button><button class="pink spd">'+lab("快","Fast")+"</button></div>");
   on(".spd",function(i,b){if(sp[0]!==null)return;sfx("pop");sp[0]=i;b.classList.add("on");send("sp",{v:i});if(sp[1]===null)msg("等朋友","Waiting for your friend");go()})},
  on:function(m){if(m.t==="sp"&&sp[1]===null){sp[1]=m.v?1:0;go()}if(m.t==="h"&&M[m.v]&&mode==="play"){his=+m.p||0;if(on_)tag(1,his+"%");doAct(1,M[m.v])}if(m.t==="end"&&fin[1]===null){fin[1]=Math.max(0,Math.min(100,+m.p||0));if(on_)tag(1,fin[1]+"%");done()}},
  tick:function(dt){if(!on_||fin[0]!==null)return;t+=dt;var h=Math.floor(t/BEAT*2);if(h>beat){beat=h;var f=TUNE[(h>>1)%16];if(h%2===0){if(f)note(f,.32,.035);note(BASS[(h>>3)%4],.3,.05)}else note(1568,.04,.012)}
   var L=el("lane"),W=L.clientWidth,rg=el("ring"),x0=rg.offsetLeft+rg.offsetWidth/2,v=W/(4*BEAT);
   ch.forEach(function(n){var x=x0+(n.t-t)*v,hw=n.e.offsetWidth/2;if(!n.g&&!n.x&&t-n.t>(sp[0]?.26:.38)){n.x=1}n.e.style.transform="translateX("+(x-hw)+"px)";n.e.style.visibility=x<-30||x>W+30?"hidden":"visible";if(n.x)n.e.style.opacity=.3});
   if(t>=end){fin[0]=pct();send("end",{p:fin[0]});if(fin[1]===null){panel("");msg("等朋友","Waiting for your friend")}done()}}}};
/* 圈叉: orange against blossom. The loser starts next time. 幫忙 shows a good square on your own tablet only. */
PLAY.ttt=function(){var b=[-1,-1,-1,-1,-1,-1,-1,-1,-1],first=(carry.first+O.me)%2,n=0,over=false,LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 /* 0 = me. Marks belong to the player, not the turn: player 0 is always the orange. */
 function turn(){return (first+n)%2}
 function mark(who){return MARK[who?1-O.me:O.me]}
 function line(w){return LINES.filter(function(l){return l.every(function(c){return b[c]===w})})[0]}
 function tip(){var i,w,c;for(w=0;w<2;w++)for(i=0;i<9;i++)if(b[i]<0){b[i]=w;c=line(w);b[i]=-1;if(c)return i}return [4,0,2,6,8,1,3,5,7].filter(function(q){return b[q]<0})[0]}
 function draw(){var bs=el("brd").children,t=!over&&carry.help&&turn()===0?tip():-1;for(var i=0;i<9;i++){bs[i].innerHTML=b[i]<0?"":mark(b[i]);bs[i].classList.toggle("tip",i===t)}}
 function say(){if(turn()===0)msg("換你","Your turn");else msg("換朋友","Your friend's turn",true)}
 function put(c,w){b[c]=w;n++;note(w?440:587,.2,.07);doAct(w,"hop");var l=line(w);if(l||n===9){over=true;draw();if(l)l.forEach(function(q){el("brd").children[q].classList.add("win")});
   carry.first=l?(w?O.me:1-O.me):1-(carry.first||0);
   /* carry.first is kept as a shared value: it is 0 or 1 such that (first+me)%2===0 for the player who starts */
   if(l){msg("連線了","Three in a row!");rig[w].f=[0,3,0];rig[1-w].f=[2,0,2]}else msg("平手","Nobody wins, nobody loses");
   later(2600,function(){el("duR").innerHTML="";result(l?(w?"朋友贏了":"你贏了"):"平手",l?(w?"Your friend wins! You start next time":"You win! Your friend starts next time"):"A tie! Both great",l?w:3)})}
  else{draw();say()}}
 return{start:function(){tags();[0,1].forEach(function(i){el("tg"+i).insertAdjacentHTML("beforeend",mark(i).replace("<svg",'<svg width="26" height="26"'))});
   el("duR").innerHTML='<button id="duH">'+lab("幫忙","Help")+"</button>";el("duH").classList.toggle("on",!!carry.help);el("duH").onclick=function(){carry.help=!carry.help;sfx("tap");el("duH").classList.toggle("on",carry.help);draw()};
   panel('<div id="brd">'+b.map(function(){return "<button></button>"}).join("")+"</div>");on("#brd button",function(i){if(over||b[i]>=0||turn()!==0)return;send("x",{i:n,c:i});put(i,0)});draw();say()},
  on:function(m){if(m.t==="x"&&!over&&m.i===n&&turn()===1&&b[m.c]===-1)put(m.c,1)}}};
/* 一起抓: a giant 地瓜球 runs away faster than one capybara can run. It is caught only when both are beside it,
   and it slows down when they come from two sides. No clock and no losing; it tires after a few seconds, so two small children who both run straight at it still get it.
   Player 0's tablet moves the ball. Both tablets use the same meadow and directions (player 0 starts on the left). */
function mkFoe(){if(foe)return;var T=THREE,L=function(c){return new T.MeshLambertMaterial({color:c})},sp=new T.SphereGeometry(1,24,16);foe=new T.Group();foe.b=new T.Group();foe.add(foe.b);
 function b(p,c,x,y,z,a,e,f){var m=new T.Mesh(sp,L(c));m.position.set(x,y,z);m.scale.set(a,e||a,f||a);m.castShadow=true;p.add(m);return m}
 b(foe.b,"#f2a63a",0,.62,0,.46,.43,.46);[[.2,.85,.2],[-.25,.8,-.1],[.1,.6,-.42],[-.38,.6,.12],[.36,.55,-.12]].forEach(function(q){b(foe.b,"#f9bd5c",q[0],q[1],q[2],.1)});
 foe.e=[-1,1].map(function(s){b(foe.b,"#ffffff",s*.16,.74,.36,.12,.14,.1);return b(foe.b,"#2a1b25",s*.15,.74,.44,.06,.08,.04)});foe.m=b(foe.b,"#8a2f48",0,.52,.43,.08,.05,.04);
 foe.l=[-1,1].map(function(s){var g=new T.Group();g.position.set(s*.2,.28,0);b(g,"#c9772a",0,-.12,.03,.09,.15,.12);foe.add(g);return g});
 foe.r=[0,1].map(function(i){var m=new T.Mesh(new T.RingGeometry(.72,.92,28,1,-1.35,2.7),new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.7,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.09+i*.005;foe.add(m);return m});
 foe.p=[0,1].map(function(i){var m=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:i?"#ffffff":"#2f7fe0",transparent:true,opacity:i?.8:1,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;S.add(m);return m});
 S.add(foe)}
PLAY.chase=function(){var NEAR=1.85,RUN=3.1,got=0,me,he,want=null,keys={},ht=null,b={x:0,z:-1.6,h:0,go:0},bt=null,sent=0,tired=0,rest=1.2,alone=0,told=0,age=0,v3=null,ray=null,done=false,wob=Math.random()*6;
 function d(p,q){return Math.hypot(p.x-q.x,p.z-q.z)}
 function keep(p,m){var l=Math.hypot(p.x,p.z);if(l>m){p.x*=m/l;p.z*=m/l}}
 function turn(p,x,z,dt){var a=Math.atan2(x,z)-p.h;p.h+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*11)}
 /* fewer messages when they go through the public relay */
 function slow(){return !!(window.CapyNet&&CapyNet.relay)}
 function count(){el("duR").innerHTML='<div class="duTag" style="position:static;transform:none"><b>'+got+" / 3</b></div>"}
 /* the ball's own thinking, only on player 0's tablet */
 function flee(dt){var P=[me,he],fx=0,fz=0,n=0,ang,sp;tired+=dt;P.forEach(function(p){var q=d(p,b);if(q<3.1){n++;var k=1/Math.max(.3,q*q);fx+=(b.x-p.x)/q*k||0;fz+=(b.z-p.z)/q*k||0}});
  if(!n){wob+=dt*.9;fx=Math.cos(wob)*.5;fz=Math.sin(wob*1.3)*.5;sp=.9}
  else{ang=Math.abs(Math.atan2(Math.sin(Math.atan2(me.x-b.x,me.z-b.z)-Math.atan2(he.x-b.x,he.z-b.z)),Math.cos(Math.atan2(me.x-b.x,me.z-b.z)-Math.atan2(he.x-b.x,he.z-b.z))));sp=Math.max(2,3.7-Math.max(0,tired-4)*.2);if(n===2&&ang>1.15)sp*=.3}
  var l=Math.hypot(fx,fz)||1,r=Math.hypot(b.x,b.z);fx/=l;fz/=l;
  /* at the edge it slides along the fence instead of stopping there */
  if(r>FIELD-.9){var ox=b.x/r,oz=b.z/r,o=fx*ox+fz*oz;if(o>0){var tx=-oz,tz=ox,s=fx*tx+fz*tz>=0?1:-1,k=Math.min(1,(r-FIELD+.9)/.6);fx+=(tx*s-ox*.35-fx)*k;fz+=(tz*s-oz*.35-fz)*k}}
  b.x+=fx*sp*dt;b.z+=fz*sp*dt;keep(b,FIELD-.25);b.go=sp>1.5;b.slow=n===2&&sp<1.5;turn(b,n?fx:me.x-b.x,n?fz:me.z-b.z,dt)}
 function caught(){got++;rest=2.4;tired=0;alone=0;count();foe.visible=false;burst.at=b;[0,1].forEach(function(i){burst(i);doAct(i,"hop");rig[i].f=[0,3,0]});sfx(got<3?"ding":"win");
  if(got<3){msg("抓到了","Caught it together! "+got+" of 3");later(1500,function(){rig[0].f=[0,0,0];rig[1].f=[0,0,0]})}
  else{done=true;msg("抓到了","Caught all three together!");later(1600,function(){calm();rig[0].f=rig[1].f=[0,3,0];el("duR").innerHTML="";result("你們太棒了","You two caught them all together!",2)})}}
 function fresh(){var a=Math.atan2(-(me.x+he.x),-(me.z+he.z));b.x=Math.sin(a)*2.2;b.z=Math.cos(a)*2.2;bt=null}
 /* one arc points at each player and turns green when that player is near enough */
 function rings(){foe.r.forEach(function(m,i){var p=i?he:me,on=d(p,b)<NEAR;m.rotation.z=Math.atan2(b.z-p.z,p.x-b.x);m.material.color.set(on?"#35b56a":"#ffffff");m.material.opacity=on?1:.65})}
 /* name tags show for the first seconds, then only the ring on the ground, so nothing hides the ball */
 function put(){[0,1].forEach(function(i){var p=i?he:me,t=el("tg"+i),R=foe.p[i];R.visible=true;R.position.set(p.x,.085,p.z);R.scale.setScalar(i?1:1+Math.sin(performance.now()/250)*.05);t.style.opacity=age<6?1:0;v3.set(p.x,1.75,p.z).project(T3);t.style.left=(v3.x+1)/2*innerWidth+"px";t.style.top=Math.max(96,(1-v3.y)/2*innerHeight)+"px"})}
 return{start:function(){mkFoe();v3=new THREE.Vector3();ray=new THREE.Raycaster();var s=O.me?1:-1;me={x:s*2.6,z:2,h:Math.PI,go:0};he={x:-s*2.6,z:2,h:Math.PI,go:0};[me,he].forEach(function(p,i){rig[i].free=p;rig[i].g.scale.setScalar(.78)});count();msg("一起抓地瓜球","Catch it together! Tap where to run");panel("")},
  point:function(x,y){var o=new THREE.Vector3(x/innerWidth*2-1,1-y/innerHeight*2,.5);ray.setFromCamera(o,T3);var t=-ray.ray.origin.y/ray.ray.direction.y;if(t>0){want={x:ray.ray.origin.x+ray.ray.direction.x*t,z:ray.ray.origin.z+ray.ray.direction.z*t};keep(want,FIELD)}},
  aim:function(x,z){want={x:x,z:z};keep(want,FIELD)},info:function(){return{me:me,he:he,b:b,got:got,vis:foe.visible,slow:!!b.slow}},
  key:function(k,on){k={arrowup:"u",w:"u",arrowdown:"d",s:"d",arrowleft:"l",a:"l",arrowright:"r",d:"r"}[k];if(k)keys[k]=on},
  on:function(m){function ok(v){return typeof v==="number"&&isFinite(v)&&Math.abs(v)<9}
   if(m.t==="mv"&&ok(m.x)&&ok(m.z)){ht={x:m.x,z:m.z};if(O.me&&ok(m.bx)&&ok(m.bz)){if(!bt&&!foe.visible){b.x=m.bx;b.z=m.bz}bt={x:m.bx,z:m.bz};b.slow=!!m.w;foe.shown=1}else if(O.me)foe.shown=0}
   if(m.t==="got"&&O.me&&!done&&m.c===got+1)caught()},
  tick:function(dt){if(done){foe.visible=false;return}age+=dt;
   var kx=(keys.r?1:0)-(keys.l?1:0),kz=(keys.d?1:0)-(keys.u?1:0);if(kx||kz)want={x:me.x+kx,z:me.z+kz};
   me.go=0;if(want){var q=d(want,me);if(q<.08)want=null;else{var s=Math.min(q,RUN*dt),x=(want.x-me.x)/q,z=(want.z-me.z)/q;me.x+=x*s;me.z+=z*s;turn(me,x,z,dt);me.go=1;keep(me,FIELD);if(kx||kz)want=null}}
   if(ht){var g=d(ht,he);he.go=g>.12;if(g>.02){turn(he,ht.x-he.x,ht.z-he.z,dt*(g>.1?1:0));var e=Math.min(1,dt*(slow()?5:9));he.x+=(ht.x-he.x)*e;he.z+=(ht.z-he.z)*e}}
   /* nobody stands inside the ball or the other player */
   if(foe.visible){var c=d(me,b);if(c<.95&&c>.01){me.x=b.x+(me.x-b.x)/c*.95;me.z=b.z+(me.z-b.z)/c*.95}}c=d(me,he);if(c<.9&&c>.01){var X=(me.x-he.x)/c,Z=(me.z-he.z)/c;me.x+=(X*.6-Z*.5)*(.9-c);me.z+=(Z*.6+X*.5)*(.9-c)}keep(me,FIELD);
   if(!O.me){if(rest>0){rest-=dt;if(rest<=0){fresh();foe.visible=true}}else{flee(dt);var far=slow()?NEAR+.4:NEAR;if(d(me,b)<NEAR&&d(he,b)<far){send("got",{c:got+1});caught()}}}
   else{if(rest>0)rest-=dt;foe.visible=!!(foe.shown&&bt&&rest<=1.6);if(bt){var u=Math.min(1,dt*(slow()?6:10)),ux=bt.x-b.x,uz=bt.z-b.z,ul=Math.hypot(ux,uz);b.go=ul>.12;if(ul>.05)turn(b,ux,uz,dt);b.x+=ux*u;b.z+=uz*u}}
   if(foe.visible){rings();var n=performance.now()/1000,w=Math.sin(n*(b.go?20:6));foe.position.set(b.x+(b.slow?Math.sin(n*50)*.03:0),.03,b.z);foe.b.rotation.set(-.45,Math.sin(b.h)*.7,0);foe.b.position.y=Math.abs(w)*(b.go?.12:.03);foe.b.rotation.z=b.go?w*.12:0;foe.l.forEach(function(l,i){l.rotation.x=b.go?(i?w:-w)*.9:0;l.position.x=Math.cos(b.h)*(i?.2:-.2);l.position.z=-Math.sin(b.h)*(i?.2:-.2);l.rotation.y=b.h});foe.m.scale.y=b.go||b.slow?.09:.03;
    var a=d(me,b)<NEAR+.5,h=d(he,b)<NEAR+.5;alone=a!==h?alone+dt:Math.max(0,alone-dt);told-=dt;if(alone>2.5&&told<=0){told=14;alone=0;msg("從兩邊圍住","One on each side!")}}
   put();sent+=dt;if(sent>(slow()?.25:.14)){sent=0;var o={x:+me.x.toFixed(2),z:+me.z.toFixed(2)};if(!O.me&&foe.visible){o.bx=+b.x.toFixed(2);o.bz=+b.z.toFixed(2);if(b.slow)o.w=1}send("mv",o)}}}};

window.CapyDuo={init:function(o){O=o;build()},receive:receive,menu:menu,left:function(){if(!open)return;if(mode==="play"||mode==="end"||mode==="wait"||mode==="menu")gone();else hide()},isOpen:function(){return open},
 __test:{state:function(){return{open:open,mode:mode,game:game,num:num,sid:sid,msg:ui&&el("duMsg").innerText,faces:rig.map(function(r){return r.f}),missing:Object.keys(missing)}},play:function(){return G}}};
})();
