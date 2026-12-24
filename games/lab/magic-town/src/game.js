(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var C=DOLL.CAT;
/* 中文 strings: each 漢字 is followed by its zhuyin */
function parse(s){var out=[],m,re=/([\u4e00-\u9fff])([\u3105-\u312f˙ˊˇˋ]*)|([^\u4e00-\u9fff])/g;while((m=re.exec(s)))out.push(m[1]?[m[1],m[2]]:[m[3],'']);return out;}
function ruby(s){return parse(s).map(function(p){if(!p[1])return p[0];var z=p[1],light=z.charAt(0)==='˙',tone=/[ˊˇˋ]$/.test(z)?z.slice(-1):'';z=z.replace(/[˙ˊˇˋ]/g,'');
  return '<span class="c">'+p[0]+'<span class="z"><i>'+(light?'<span>˙</span>':'')+z.split('').map(function(x){return '<span>'+x+'</span>'}).join('')+'</i>'+(tone?'<u>'+tone+'</u>':'')+'</span></span>';}).join('');}
function plain(s){return parse(s).map(function(p){return p[0]}).join('');}
function itemZh(it){var k=0,zy=it.zy.split(' ');return it.zh.split('').map(function(ch){var z=zy[k++]||'';return /[\u4e00-\u9fff]/.test(ch)?ch+z:ch;}).join('');}

var PETS={puppy:['小ㄒㄧㄠˇ狗ㄍㄡˇ','Puppy'],sproutle:['葉ㄧㄝˋ子ㄗ˙鹿ㄌㄨˋ','Leaf deer'],shellby:['海ㄏㄞˇ螺ㄌㄨㄛˊ龜ㄍㄨㄟ','Shell turtle'],emberpup:['小ㄒㄧㄠˇ火ㄏㄨㄛˇ狐ㄏㄨˊ','Fire fox'],lampfly:['月ㄩㄝˋ光ㄍㄨㄤ蝶ㄉㄧㄝˊ','Moon moth'],pandaroo:['大ㄉㄚˋ熊ㄒㄩㄥˊ貓ㄇㄠ','Panda']};
var PRICE={tank:8,sweater:10,shirt:10,jacket:12,tutu:15,shorts:8,pants:8,jeans:10,sun:15,gown:40,qipao:30,space:40,rain:15,boots:10,sandals:8,mary:10,rainboots:8,
  hat:10,crown:30,glasses:8,bag:10,wings:40,catears:15,bunnyears:15,flowercrown:20,wand:20,balloon:8,icecream:5,swimring:10};
var FREE={hair:['pony','bun','long','bob','braids'],top:['tee'],bottom:['skirt'],shoes:['sneakers'],dress:[],acc:[]};
var TABS=[['hair','頭ㄊㄡˊ髮ㄈㄚˇ','Hair'],['top','上ㄕㄤˋ衣ㄧ','Top'],['bottom','下ㄒㄧㄚˋ身ㄕㄣ','Bottom'],['dress','洋ㄧㄤˊ裝ㄓㄨㄤ','Dress'],['shoes','鞋ㄒㄧㄝˊ子ㄗ˙','Shoes'],['acc','配ㄆㄟˋ件ㄐㄧㄢˋ','Extra']];
var PLACES={
 beach:{zh:'海ㄏㄞˇ邊ㄅㄧㄢ',en:'Beach',line:['海ㄏㄞˇ水ㄕㄨㄟˇ好ㄏㄠˇ藍ㄌㄢˊ！你ㄋㄧˇ想ㄒㄧㄤˇ做ㄗㄨㄛˋ什ㄕㄣˊ麼ㄇㄜ˙？','The sea is so blue! What will you do?'],
  acts:[['撿ㄐㄧㄢˇ貝ㄅㄟˋ殼ㄎㄜˊ','Pick up shells','你ㄋㄧˇ找ㄓㄠˇ到ㄉㄠˋ一ㄧˊ個ㄍㄜ˙亮ㄌㄧㄤˋ晶ㄐㄧㄥ晶ㄐㄧㄥ的ㄉㄜ˙貝ㄅㄟˋ殼ㄎㄜˊ！','You found a sparkly shell!'],['踩ㄘㄞˇ浪ㄌㄤˋ花ㄏㄨㄚ','Jump the waves','嘩ㄏㄨㄚ啦ㄌㄚ！水ㄕㄨㄟˇ花ㄏㄨㄚ濺ㄐㄧㄢˋ得ㄉㄜ˙好ㄏㄠˇ高ㄍㄠ！','Splash! The water flies high!']]},
 forest:{zh:'森ㄙㄣ林ㄌㄧㄣˊ',en:'Forest',line:['樹ㄕㄨˋ林ㄌㄧㄣˊ裡ㄌㄧˇ有ㄧㄡˇ聲ㄕㄥ音ㄧㄣ。','There is a sound in the trees.'],
  acts:[['去ㄑㄩˋ看ㄎㄢˋ看ㄎㄢˋ','Go and look','一ㄧˋ隻ㄓ小ㄒㄧㄠˇ鳥ㄋㄧㄠˇ在ㄗㄞˋ唱ㄔㄤˋ歌ㄍㄜ給ㄍㄟˇ你ㄋㄧˇ聽ㄊㄧㄥ。','A little bird sings for you.'],['摘ㄓㄞ野ㄧㄝˇ莓ㄇㄟˊ','Pick berries','好ㄏㄠˇ甜ㄊㄧㄢˊ！籃ㄌㄢˊ子ㄗ˙裝ㄓㄨㄤ滿ㄇㄢˇ了ㄌㄜ˙。','So sweet! Your basket is full.']]},
 castle:{zh:'城ㄔㄥˊ堡ㄅㄠˇ',en:'Castle',line:['歡ㄏㄨㄢ迎ㄧㄥˊ來ㄌㄞˊ到ㄉㄠˋ城ㄔㄥˊ堡ㄅㄠˇ！','Welcome to the castle!'],
  acts:[['跳ㄊㄧㄠˋ舞ㄨˇ','Dance','你ㄋㄧˇ轉ㄓㄨㄢˋ了ㄌㄜ˙一ㄧˋ個ㄍㄜ˙漂ㄆㄧㄠˋ亮ㄌㄧㄤˋ的ㄉㄜ˙圈ㄑㄩㄢ！','You do a beautiful spin!'],['看ㄎㄢˋ噴ㄆㄣ水ㄕㄨㄟˇ池ㄔˊ','See the fountain','你ㄋㄧˇ許ㄒㄩˇ了ㄌㄜ˙一ㄧˊ個ㄍㄜ˙願ㄩㄢˋ望ㄨㄤˋ。','You make a wish.']]}
};
var KEY='ka-magic-town-';
var kid='nora';
try{var q=new URLSearchParams(location.search).get('kid')||sessionStorage.getItem('ka-kid');if(q==='tester')kid='tester';}catch(e){}
function fresh(){return {coins:10,own:{},pets:[],pet:null,look:{hair:'pony',top:'tee',bottom:'skirt',dress:null,shoes:'sneakers',acc:[],col:{},pat:{}}};}
var S;function load(){S=fresh();try{var j=JSON.parse(localStorage.getItem(KEY+kid));if(j&&j.look)S=j;}catch(e){}}
function save(){try{localStorage.setItem(KEY+kid,JSON.stringify(S));}catch(e){}}
load();
var COLORS=[['#e8505b','紅ㄏㄨㄥˊ','Red'],['#f7a1c4','粉ㄈㄣˇ紅ㄏㄨㄥˊ','Pink'],['#9b7fd4','紫ㄗˇ','Purple'],['#5b8def','藍ㄌㄢˊ','Blue'],['#7cc47f','綠ㄌㄩˋ','Green'],['#ffd25e','黃ㄏㄨㄤˊ','Yellow'],['#6b4226','咖ㄎㄚ啡ㄈㄟ','Brown'],['#2b2118','黑ㄏㄟ','Black']];
var painting=false,swish=false;
var screen='town',tab='top',page=0,trying=null,spoken=['',''];
function sfx(n){try{KAKit.sfx(n)}catch(e){}}
function owns(cat,id){return FREE[cat].indexOf(id)>=0||!!S.own[cat+':'+id];}
function wearing(look,cat,id){return cat==='acc'?look.acc.indexOf(id)>=0:look[cat]===id;}
function put(look,cat,id){
  if(cat==='acc'){var i=look.acc.indexOf(id);if(i>=0){look.acc.splice(i,1);return;}var z=DOLL.find('acc',id).z;look.acc=look.acc.filter(function(a){return DOLL.find('acc',a).z!==z});look.acc.push(id);return;}
  if(cat==='dress'){look.dress=look.dress===id?null:id;return;}
  look[cat]=id;if(cat==='top'||cat==='bottom')look.dress=null;}
function copy(o){return JSON.parse(JSON.stringify(o));}
function me(look){return '<div class="me">'+DOLL.figure(look||S.look)+'<b>Nora</b></div>';}
function pet(){return S.pet?'<img class="pet" alt="" src="art/'+S.pet+'.webp">':'';}
function line(zh,en){spoken=[plain(zh),en];return '<div class="line">'+ruby(zh)+'<small>'+en+'</small></div>';}
function bg(n){$('stage').style.backgroundImage='url(art/bg-'+n+'.webp)';}
function title(zh,en){$('title').innerHTML=ruby(zh)+'<small>'+en+'</small>';}
function head(){$('coins').querySelector('b').textContent=S.coins;$('back').style.visibility=screen==='town'?'hidden':'visible';}
function tile(act,img,zh,en,cls){return '<button class="tile '+(cls||'')+'" data-a="'+act+'">'+img+'<span>'+ruby(zh)+'</span><small>'+en+'</small></button>';}
function pic(n){return '<img alt="" src="art/'+n+'.webp">';}

var visit=null;
function go(s){screen=s;page=0;trying=null;visit=null;painting=false;
  if(s==='coins')visit=newCoins();
  if(PLACES[s])visit={msg:null,paid:false};
  try{KA.progress({where:s,pct:Math.round(S.pets.length/6*100),detail:S.pets.length+'/6 pets'})}catch(e){}
  draw();}
function newCoins(){var spots=[[16,12],[42,30],[58,13],[76,36],[87,17],[62,56],[47,72],[86,50]].sort(function(){return Math.random()-.5});
  var left=Object.keys(PETS).filter(function(p){return S.pets.indexOf(p)<0});
  return {coins:spots.slice(0,6),animal:left.indexOf('puppy')>=0?'puppy':left.length?left[Math.random()*left.length|0]:null,at:[48,68],msg:null};}

function draw(){
  head();var st=$('stage'),pn=$('panel');
  if(screen==='town'){bg('town');title('魔ㄇㄛˊ法ㄈㄚˇ小ㄒㄧㄠˇ鎮ㄓㄣˋ','Magic Town');st.innerHTML=me()+pet();
    pn.innerHTML=line('今ㄐㄧㄣ天ㄊㄧㄢ想ㄒㄧㄤˇ去ㄑㄩˋ哪ㄋㄚˇ裡ㄌㄧˇ？','Where do you want to go today?')+'<div class="grid">'+
      tile('go:house',pic('cottage'),'我ㄨㄛˇ的ㄉㄜ˙家ㄐㄧㄚ','My house')+tile('go:shop',pic('quay-cottage'),'服ㄈㄨˊ裝ㄓㄨㄤ店ㄉㄧㄢˋ','Shop')+tile('go:coins',pic('portal'),'傳ㄔㄨㄢˊ送ㄙㄨㄥˋ門ㄇㄣˊ','Portal')+
      ['beach','forest','castle'].map(function(k){return tile('go:'+k,pic('bg-'+k),PLACES[k].zh,PLACES[k].en)}).join('')+'</div>';}
  else if(PLACES[screen]){var P=PLACES[screen];bg(screen);title(P.zh,P.en);st.innerHTML=me()+pet();var m=visit.msg||P.line;
    pn.innerHTML=line(m[0],m[1])+P.acts.map(function(a,i){return '<button class="btn" data-a="act:'+i+'">'+ruby(a[0])+' · '+a[1]+'</button>'}).join('');}
  else if(screen==='coins'){bg('coinworld');title('金ㄐㄧㄣ幣ㄅㄧˋ世ㄕˋ界ㄐㄧㄝˋ','Coin World');
    st.innerHTML=me().replace('class="me"','class="me small"')+visit.coins.map(function(c,i){return c?'<button class="thing" aria-label="coin" data-a="coin:'+i+'" style="left:'+c[0]+'%;top:'+c[1]+'%">'+pic('coin')+'</button>':''}).join('')+
      (visit.animal?'<button class="thing animal" aria-label="animal" data-a="catch" style="left:72%;top:68%">'+pic(visit.animal)+'</button>':'');
    var w=visit.msg||(visit.animal?['點ㄉㄧㄢˇ金ㄐㄧㄣ幣ㄅㄧˋ，也ㄧㄝˇ去ㄑㄩˋ找ㄓㄠˇ小ㄒㄧㄠˇ動ㄉㄨㄥˋ物ㄨˋ！','Tap the coins, and find the animal!']:['點ㄉㄧㄢˇ金ㄐㄧㄣ幣ㄅㄧˋ！','Tap the coins!']);
    pn.innerHTML=line(w[0],w[1])+'<div class="row"><button class="btn" data-a="go:coins">再ㄗㄞˋ進ㄐㄧㄣˋ去ㄑㄩˋ · Go again</button><button class="btn main" data-a="go:town">回ㄏㄨㄟˊ小ㄒㄧㄠˇ鎮ㄓㄣˋ · Town</button></div>'.replace(/[\u4e00-\u9fff][\u3105-\u312f˙ˊˇˋ]+/g,function(x){return ruby(x)});}
  else wardrobe();
}
function wardrobe(){
  var shop=screen==='shop';if(shop&&(!C[tab]||tab==='hair'))tab='top';bg(shop?'shop':'house');title(shop?'服ㄈㄨˊ裝ㄓㄨㄤ店ㄉㄧㄢˋ':'我ㄨㄛˇ的ㄉㄜ˙家ㄐㄧㄚ',shop?'Clothing shop':'My house');
  var look=copy(S.look);if(trying&&!wearing(look,trying[0],trying[1]))put(look,trying[0],trying[1]);
  $('stage').innerHTML=shop?'<div class="booth'+(swish?' swish':'')+'"><span class="sign">'+ruby('試ㄕˋ衣ㄧ間ㄐㄧㄢ')+'</span>'+me(look)+'<i></i><i></i></div><img class="npc" alt="" src="art/rosa.webp">':me(look)+pet();
  swish=false;
  var pets=!shop&&tab==='pets',list;
  if(pets)list=S.pets;else list=C[tab].items.map(function(i){return i.id}).filter(function(id){return shop?PRICE[id]&&!owns(tab,id):owns(tab,id)});
  var per=6,pages=Math.max(1,Math.ceil(list.length/per));page=Math.min(page,pages-1);
  if(tab==='pets')painting=false;
  var tabs=shop?TABS.slice(1):TABS.concat([['pets','寵ㄔㄨㄥˇ物ㄨˋ','Pets']]);
  var h='<div class="tabs" style="grid-template-columns:repeat('+tabs.length+',1fr)">'+tabs.map(function(t){return '<button data-a="tab:'+t[0]+'" class="'+(t[0]===tab?'on':'')+'">'+t[2]+'</button>'}).join('')+'</div>';
  if(painting){
    var none=(tab==='dress'&&!look.dress)||(tab==='acc'&&!look.acc.length)||((tab==='top'||tab==='bottom')&&look.dress);
    h+=none?line('先ㄒㄧㄢ穿ㄔㄨㄢ上ㄕㄤˋ才ㄘㄞˊ能ㄋㄥˊ換ㄏㄨㄢˋ顏ㄧㄢˊ色ㄙㄜˋ。','Put one on first, then change its color.'):'<div class="grid sw">'+COLORS.map(function(c,i){return '<button class="tile" data-a="color:'+i+'"><b style="background:'+c[0]+'"></b><span>'+ruby(c[1])+'</span></button>'}).join('')+'</div>';
    list=[];pages=1;
  } else h+='<div class="grid shop">';
  if(!painting){
  h+=list.slice(page*per,page*per+per).map(function(id){
    if(pets)return tile('pet:'+id,pic(id),PETS[id][0],PETS[id][1],S.pet===id?'on':'');
    var it=DOLL.find(tab,id),on=shop?(trying&&trying[1]===id):wearing(S.look,tab,id);
    return tile((shop?'try:':'wear:')+id,DOLL.thumb(tab,id),itemZh(it),it.en+(shop?' · 🪙'+PRICE[id]:''),on?'on':'');}).join('')+'</div>';
  }
  if(!painting&&!list.length)h+=pets?line('去ㄑㄩˋ傳ㄔㄨㄢˊ送ㄙㄨㄥˋ門ㄇㄣˊ找ㄓㄠˇ寵ㄔㄨㄥˇ物ㄨˋ！','Find pets through the portal!'):line(shop?'都ㄉㄡ買ㄇㄞˇ完ㄨㄢˊ了ㄌㄜ˙！':'去ㄑㄩˋ商ㄕㄤ店ㄉㄧㄢˋ看ㄎㄢˋ看ㄎㄢˋ！',shop?'You bought them all!':'Visit the shop!');
  h+='<div class="row"><button class="btn pg" aria-label="previous page" data-a="pg:-1" '+(page?'':'disabled')+'>◀</button>';
  if(tab!=='pets')h+='<button class="btn pg'+(painting?' main':'')+'" aria-label="change color" data-a="paint">🎨</button>';
  if(shop){var p=trying?PRICE[trying[1]]:0,short=p-S.coins;
    h+='<button class="btn main" data-a="buy" '+(trying&&short<=0?'':'disabled')+'>'+(!trying?'Tap to try on':short>0?'Need '+short+' more 🪙':'Buy · 🪙'+p)+'</button>';
    spoken=trying?[plain(itemZh(DOLL.find(trying[0],trying[1]))),DOLL.find(trying[0],trying[1]).en]:['點一下試穿','Tap to try on'];}
  else {h+='<button class="btn main" data-a="go:shop">🛍 Shop</button>';spoken=['換衣服','Change your outfit'];}
  h+='<button class="btn pg" aria-label="next page" data-a="pg:1" '+(page<pages-1?'':'disabled')+'>▶</button></div>';
  $('panel').innerHTML=h;
  /* crop each clothing picture to the item itself so hats and glasses are not tiny */
  Array.prototype.forEach.call(document.querySelectorAll('#panel .tile svg'),function(v){try{var x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;
    Array.prototype.forEach.call(v.children,function(k){if(k.tagName==='defs')return;var b=k.getBBox();if(!b.width&&!b.height)return;x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);x2=Math.max(x2,b.x+b.width);y2=Math.max(y2,b.y+b.height);});
    if(x2>x1)v.setAttribute('viewBox',(x1-3)+' '+(y1-3)+' '+(x2-x1+6)+' '+(y2-y1+6));}catch(e){}});
}
function act(a){
  var p=a.split(':'),k=p[0],v=p[1];
  if(k==='go'){sfx('tap');if(v==='shop')tab='top';if(v==='house')tab='top';go(v);return;}
  if(k==='paint'){painting=!painting;sfx('tap');}
  else if(k==='color'){var c=COLORS[+v][0];if(tab==='acc')S.look.acc.forEach(function(id){S.look.col['acc:'+id]=c});else S.look.col[tab]=c;sfx('pop');save();}
  else if(k==='tab'){tab=v;page=0;trying=null;}
  else if(k==='pg'){page+=+v;}
  else if(k==='try'){trying=[tab,v];swish=true;sfx('pop');}
  else if(k==='buy'){if(!trying||PRICE[trying[1]]>S.coins)return;S.coins-=PRICE[trying[1]];S.own[trying[0]+':'+trying[1]]=1;if(!wearing(S.look,trying[0],trying[1]))put(S.look,trying[0],trying[1]);trying=null;sfx('win');save();}
  else if(k==='wear'){if(tab!=='acc'&&tab!=='dress'&&wearing(S.look,tab,v)&&!S.look.dress)return;put(S.look,tab,v);sfx('pop');save();}
  else if(k==='pet'){S.pet=S.pet===v?null:v;sfx('pop');save();}
  else if(k==='act'){var A=PLACES[screen].acts[+v];if(!visit.paid){visit.paid=true;S.coins+=2;save();visit.msg=[A[2],A[3]+' +2 🪙'];sfx('ding');}else{visit.msg=[A[2],A[3]];sfx('pop');}}
  else if(k==='coin'){if(!visit.coins[+v])return;visit.coins[+v]=null;S.coins++;sfx('ding');save();}
  else if(k==='catch'){if(!visit.animal)return;var id=visit.animal;visit.animal=null;S.pets.push(id);S.pet=id;S.coins+=10;sfx('win');save();visit.msg=[PETS[id][0]+'是ㄕˋ你ㄋㄧˇ的ㄉㄜ˙寵ㄔㄨㄥˇ物ㄨˋ了ㄌㄜ˙！',PETS[id][1]+' is your pet now! +10 🪙'];}
  draw();
}
function speak(){try{KAVoice.stop();KAVoice.sayParts([[spoken[0],'zh-TW'],[spoken[1].replace(/\+\d+ 🪙/,''),'en-US']]);}catch(e){}}
document.querySelector('main').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.getAttribute('data-a'));});
$('back').onclick=function(){sfx('tap');go('town');};
$('say').onclick=speak;
$('stTitle').innerHTML=ruby('幼ㄧㄡˋ晴ㄑㄧㄥˊ的ㄉㄜ˙魔ㄇㄛˊ法ㄈㄚˇ小ㄒㄧㄠˇ鎮ㄓㄣˋ');
$('go').innerHTML='▶ '+ruby('開ㄎㄞ始ㄕˇ')+' Start';
$('go').onclick=function(){$('start').hidden=true;$('kaVer').hidden=true;sfx('win');go('town');};
$('voicePick').onclick=function(){try{KAVoice.picker()}catch(e){}};
$('reset').onclick=function(){try{KAKit.resetGate({kids:['nora','tester'],onReset:function(ks){(ks||[]).forEach(function(k){try{localStorage.removeItem(KEY+String(k).toLowerCase())}catch(e){}});load();}});}catch(e){}};
window.__test={state:function(){return {screen:screen,coins:S.coins,pets:S.pets.length,done:false}},act:act,go:go,
  solve:function(){if(screen==='coins'){visit.coins.forEach(function(c,i){if(c)act('coin:'+i)});act('catch');}}};
go('town');
})();
