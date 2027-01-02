/* ---------- the night market corner: a stall and a photo booth. The games themselves live in duo.js ---------- */
(function(o){for(var k in o)if(!ZY[k])ZY[k]=o[k]})({夜:"ㄧㄝˋ",市:"ㄕˋ",拍:"ㄆㄞ",照:"ㄓㄠˋ",相:"ㄒㄧㄤˋ",簿:"ㄅㄨˋ",找:"ㄓㄠˇ",朋:"ㄆㄥˊ",友:"ㄧㄡˇ",一:"ㄧˋ",起:"ㄑㄧˇ"});
var MKT=[-13,13],MA=2.356,mkG=grp(MKT[0],0,MKT[1]);mkG.rotation.y=MA;
function MW(x,z){return [MKT[0]+Math.cos(MA)*x+Math.sin(MA)*z,MKT[1]-Math.sin(MA)*x+Math.cos(MA)*z]}
var SHOP=MW(-1.75,1.9),BOOTH=MW(1.75,1.7);
[[-2.6,-.1,.75],[-1.75,-.1,.75],[-.9,-.1,.75],[1,-.9,.5],[1.75,-.9,.6],[2.5,-.9,.5]].forEach(function(q){var p=MW(q[0],q[1]);SOLID.push([p[0],p[1],q[2]])});
(function(){var L=[["b","#b8744a",-1.75,.45,.1,2.6,.9,.8],["b","#f7dcae",-1.75,.93,.1,2.8,.08,.95],["b","#a35f3c",-1.75,1.3,-.75,2.6,2.6,.08]],i,k;
 [-3.05,-.45].forEach(function(x){L.push(["c","#8d625c",x,1.4,.5,.06,2.8,.06])});
 for(i=0;i<7;i++)L.push(["b",i%2?"#ffffff":"#ef6a5a",-2.95+i*.4,2.75,.05,.4,.07,1.8,.2],["s",i%2?"#ffffff":"#ef6a5a",-2.95+i*.4,2.56,.93,.2,.14,.06]);
 /* a bucket of 地瓜球 and three cups of tea */
 L.push(["c","#ef6a5a",-2.6,1.12,.15,.24,.3,.24]);for(k=0;k<5;k++)L.push(["s","#f2a63a",-2.6+Math.cos(k*1.4)*.12,1.33,.15+Math.sin(k*1.4)*.12,.11]);
 ["#d9a878","#ff9db8","#8ecb7a"].forEach(function(c,k){L.push(["c",c,-1.55+k*.36,1.14,.15,.11,.36,.11],["c","#ff6fb0",-1.5+k*.36,1.42,.15,.02,.3,.02])});
 /* the photo booth: a painted sky in a frame, a small floor and a camera on legs */
 L.push(["b","#8fd0ff",1.75,1.35,-.9,2.5,2.1,.08],["b","#8fd6a0",1.75,.55,-.84,2.5,.5,.06],["s","#ffffff",1.2,1.9,-.84,.4,.16,.05],["s","#ffffff",2.4,1.65,-.84,.32,.13,.05],["s","#ffd34d",2.55,2.1,-.84,.2,.2,.05],
  ["b","#ffd34d",1.75,2.46,-.9,2.8,.16,.16],["b","#ffd34d",.42,1.3,-.9,.16,2.5,.16],["b","#ffd34d",3.08,1.3,-.9,.16,2.5,.16],["c","#ff9ccb",1.75,.04,.1,1.25,.08,1.25],
  ["b","#5b4a7a",3.2,1.15,1.1,.42,.32,.3,0,-2.5],["c","#2d2440",3.06,1.15,.92,.11,.2,.11,1.5708,0,.64],["c","#8d625c",3.2,.5,1.1,.04,1,.04],["c","#8d625c",3.08,.5,1.2,.03,1.05,.03,.2,0,-.2],["c","#8d625c",3.32,.5,1.2,.03,1.05,.03,.2,0,.2]);
 [-3.2,0,3.2].forEach(function(x){L.push(["c","#8d625c",x,1.7,-1.05,.05,3.4,.05])});
 model(L,vcM,mkG).castShadow=true;
 var N=[];for(i=0;i<9;i++)N.push(["s",i%2?"#ffc24a":"#ff6a4a",-3.1+i*.775,3.22-Math.abs(Math.sin((-3.1+i*.775)/3.2*Math.PI))*.3,-1.05,.17,.21,.17]);
 model(N.map(low),new THREE.MeshLambertMaterial({vertexColors:true,emissive:"#5a2a10"}),mkG)})();
PLACES.push({x:MKT[0],z:MKT[1],zh:"夜市",en:"Night market",emoji:"🏮",hop:MW(0,3.4)});
plugHint.push(function(){var h=[];if(near(SHOP[0],SHOP[1],1.9))h.push(["m_shop","夜市","Night market","🧋"]);if(near(BOOTH[0],BOOTH[1],1.9))h.push(["m_photo","拍照","Photo booth","📸"],["m_album","相簿","Album","🖼️"]);return h});
function mkGame(id){return function(){if(busy())return;if(!mate||!NET.live||!window.CapyDuo){say("找朋友一起玩","This one needs two players. Tap Together first.");return}if(mates.every(function(m){return m.busy})){say("朋友在忙","Your friend is busy.");return}stop();duoInit();CapyDuo.invite(id)}}
plugDo.m_shop=mkGame("market");plugDo.m_photo=mkGame("photo");plugDo.m_album=function(){if(window.CapyDuo){stop();CapyDuo.album()}};
plugStep.push(function(){mkG.visible=!room&&Math.hypot(cam.position.x-MKT[0],cam.position.z-MKT[1])<46});
