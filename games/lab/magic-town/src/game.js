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

var PETS={puppy:['小ㄒㄧㄠˇ狗ㄍㄡˇ','Puppy'],sproutle:['葉ㄧㄝˋ子ㄗ˙鹿ㄌㄨˋ','Leaf deer'],shellby:['海ㄏㄞˇ螺ㄌㄨㄛˊ龜ㄍㄨㄟ','Shell turtle'],emberpup:['小ㄒㄧㄠˇ火ㄏㄨㄛˇ狐ㄏㄨˊ','Fire fox'],lampfly:['月ㄩㄝˋ光ㄍㄨㄤ蝶ㄉㄧㄝˊ','Moon moth'],pandaroo:['大ㄉㄚˋ熊ㄒㄩㄥˊ貓ㄇㄠ','Panda'],
  dragon:['龍ㄌㄨㄥˊ寶ㄅㄠˇ寶ㄅㄠ˙','Baby dragon'],deer:['小ㄒㄧㄠˇ鹿ㄌㄨˋ','Fawn'],monkey:['小ㄒㄧㄠˇ猴ㄏㄡˊ子ㄗ˙','Monkey'],parrot:['鸚ㄧㄥ鵡ㄨˇ','Parrot'],elephant:['小ㄒㄧㄠˇ象ㄒㄧㄤˋ','Elephant'],
  zebra:['斑ㄅㄢ馬ㄇㄚˇ','Zebra'],capy:['水ㄕㄨㄟˇ豚ㄊㄨㄣˊ','Capybara'],bear:['小ㄒㄧㄠˇ熊ㄒㄩㄥˊ','Bear cub'],owl:['貓ㄇㄠ頭ㄊㄡˊ鷹ㄧㄥ','Owl'],giraffe:['長ㄔㄤˊ頸ㄐㄧㄥˇ鹿ㄌㄨˋ','Giraffe'],
  lion:['小ㄒㄧㄠˇ獅ㄕ子ㄗ˙','Lion cub'],tiger:['小ㄒㄧㄠˇ老ㄌㄠˇ虎ㄏㄨˇ','Tiger cub'],panda:['貓ㄇㄠ熊ㄒㄩㄥˊ寶ㄅㄠˇ寶ㄅㄠ˙','Panda cub'],koala:['無ㄨˊ尾ㄨㄟˇ熊ㄒㄩㄥˊ','Koala'],fox:['小ㄒㄧㄠˇ狐ㄏㄨˊ狸ㄌㄧˊ','Little fox'],bunny:['小ㄒㄧㄠˇ兔ㄊㄨˋ子ㄗ˙','Bunny'],penguin:['企ㄑㄧˋ鵝ㄜˊ','Penguin']};
var TOTAL=Object.keys(PETS).length;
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
var FRIENDS={mia:['米ㄇㄧˇ米ㄇㄧˇ','Mia'],lily:['莉ㄌㄧˋ莉ㄌㄧˋ','Lily'],zoe:['柔ㄖㄡˊ柔ㄖㄡˊ','Zoe']};
function outfit(h,t,b,d,sh,col){return {hair:h,top:t,bottom:b,dress:d,shoes:sh,acc:[],col:col,pat:{}};}
var FRIENDS0={mia:outfit('bun','sweater','jeans',null,'boots',{hair:'#6b4226',top:'#ffd25e'}),lily:outfit('long','tee','skirt','sun','mary',{hair:'#2b2118',dress:'#7cc47f'}),zoe:outfit('braids','tank','shorts',null,'sandals',{hair:'#e8505b',top:'#5b8def'})};
var TALK={mia:[['嗨ㄏㄞ！我ㄨㄛˇ最ㄗㄨㄟˋ喜ㄒㄧˇ歡ㄏㄨㄢ小ㄒㄧㄠˇ狗ㄍㄡˇ。','Hi! I love puppies the most.'],['你ㄋㄧˇ的ㄉㄜ˙衣ㄧ服ㄈㄨˊ真ㄓㄣ好ㄏㄠˇ看ㄎㄢˋ！','I love your outfit!']],
  lily:[['我ㄨㄛˇ們ㄇㄣ˙一ㄧˋ起ㄑㄧˇ去ㄑㄩˋ海ㄏㄞˇ邊ㄅㄧㄢ吧ㄅㄚ˙！','Let’s go to the beach together!'],['我ㄨㄛˇ在ㄗㄞˋ畫ㄏㄨㄚˋ一ㄧˋ隻ㄓ龍ㄌㄨㄥˊ。','I am drawing a dragon.']],
  zoe:[['你ㄋㄧˇ看ㄎㄢˋ過ㄍㄨㄛˋ斑ㄅㄢ馬ㄇㄚˇ嗎ㄇㄚ˙？','Have you seen the zebra?'],['幫ㄅㄤ我ㄨㄛˇ打ㄉㄚˇ扮ㄅㄢˋ好ㄏㄠˇ不ㄅㄨˋ好ㄏㄠˇ？','Will you dress me up?']]};
var HOUSES=[['小ㄒㄧㄠˇ屋ㄨ','Cottage',0,'cottage'],['大ㄉㄚˋ房ㄈㄤˊ子ㄗ˙','Big house',40,'house1'],['高ㄍㄠ樓ㄌㄡˊ','Tall house',80,'house2'],['豪ㄏㄠˊ宅ㄓㄞˊ','Mansion',150,'house3']];
var WALLS=['#f6dfc4','#f9d0e0','#dccff5','#cfe6fb','#d5f0d0','#fff0b8'];
function svg(vb,b){return '<svg viewBox="'+vb+'" preserveAspectRatio="xMidYMax meet">'+b+'</svg>';}
var FURN={rug:['地ㄉㄧˋ毯ㄊㄢˇ','Rug',8,svg('0 0 200 50','<ellipse cx="100" cy="25" rx="98" ry="23" fill="#c2255c"/><ellipse cx="100" cy="25" rx="72" ry="16" fill="#faa2c1"/><ellipse cx="100" cy="25" rx="40" ry="8" fill="#fff0f6"/>')],
  sofa:['沙ㄕㄚ發ㄈㄚ','Sofa',20,svg('0 0 120 70','<rect x="10" y="8" width="100" height="40" rx="14" fill="#7048e8"/><rect x="4" y="30" width="112" height="28" rx="10" fill="#845ef7"/><rect x="0" y="24" width="18" height="36" rx="8" fill="#5f3dc4"/><rect x="102" y="24" width="18" height="36" rx="8" fill="#5f3dc4"/><path d="M14 58v10M106 58v10" stroke="#5a3a22" stroke-width="6"/>')],
  lamp:['檯ㄊㄞˊ燈ㄉㄥ','Lamp',10,svg('0 0 50 110','<circle cx="25" cy="26" r="24" fill="#fff3bf" opacity=".55"/><path d="M12 8h26l10 30H2Z" fill="#ffd43b"/><path d="M25 38v62" stroke="#868e96" stroke-width="5"/><ellipse cx="25" cy="103" rx="17" ry="6" fill="#495057"/>')],
  plant:['盆ㄆㄣˊ栽ㄗㄞ','Plant',8,svg('0 0 60 90','<g fill="#37b24d"><ellipse cx="18" cy="34" rx="11" ry="24" transform="rotate(-30 18 34)"/><ellipse cx="42" cy="34" rx="11" ry="24" transform="rotate(30 42 34)"/><ellipse cx="30" cy="26" rx="11" ry="26" fill="#51cf66"/></g><path d="M12 52h36l-6 36H18Z" fill="#d9480f"/>')],
  table:['茶ㄔㄚˊ几ㄐㄧ','Table',12,svg('0 0 100 60','<circle cx="50" cy="14" r="9" fill="#ff8787"/><path d="M45 14h10l-2 10h-6Z" fill="#74c0fc"/><rect x="4" y="22" width="92" height="10" rx="5" fill="#a9754f"/><path d="M18 32l-6 26M82 32l6 26" stroke="#8a5a3b" stroke-width="7"/>')],
  clock:['時ㄕˊ鐘ㄓㄨㄥ','Clock',10,svg('0 0 60 60','<circle cx="30" cy="30" r="27" fill="#fff" stroke="#e8590c" stroke-width="6"/><path d="M30 30V13M30 30l12 8" stroke="#333" stroke-width="4" stroke-linecap="round"/>')]};
FURN.teddy=['小ㄒㄧㄠˇ熊ㄒㄩㄥˊ','Teddy',6,emo('🧸')];FURN.balloon=['氣ㄑㄧˋ球ㄑㄧㄡˊ','Balloons',5,emo('🎈')];FURN.tank=['魚ㄩˊ缸ㄍㄤ','Fish tank',15,emo('🐠')];
FURN.books=['書ㄕㄨ本ㄅㄣˇ','Books',6,emo('📚')];FURN.flower=['花ㄏㄨㄚ束ㄕㄨˋ','Flowers',6,emo('💐')];FURN.bow=['蝴ㄏㄨˊ蝶ㄉㄧㄝˊ結ㄐㄧㄝˊ','Ribbon',5,emo('🎀')];
var BEDC=['#f783ac','#9775fa','#4dabf7','#69db7c','#ffd43b'];
function bed(c){return svg('0 0 160 70','<rect x="4" y="6" width="22" height="58" rx="10" fill="#a9754f"/><rect x="14" y="30" width="142" height="30" rx="14" fill="'+c+'"/><ellipse cx="42" cy="32" rx="24" ry="12" fill="#fff"/><path d="M70 30h72q14 2 14 18H70Z" fill="#fff" opacity=".35"/><path d="M24 60v8M140 60v8" stroke="#8a5a3b" stroke-width="7"/>');}
function bowl(full){return svg('0 0 70 40',(full?'<g fill="#a9602b"><circle cx="22" cy="14" r="7"/><circle cx="35" cy="10" r="8"/><circle cx="48" cy="14" r="7"/></g>':'')+'<path d="M5 14h60l-9 22H14Z" fill="#e8505b"/><ellipse cx="35" cy="14" rx="30" ry="5" fill="'+(full?'#ffa8a8':'#c92a2a')+'" opacity="'+(full?'.4':'1')+'"/>');}
var TUFT=svg('0 0 100 70','<circle cx="22" cy="46" r="21" fill="#2b8a3e"/><circle cx="78" cy="46" r="21" fill="#2b8a3e"/><circle cx="50" cy="30" r="29" fill="#37b24d"/><circle cx="32" cy="44" r="22" fill="#40c057"/><circle cx="68" cy="44" r="22" fill="#40c057"/><circle cx="50" cy="52" r="24" fill="#51cf66"/><circle cx="40" cy="24" r="9" fill="#69db7c"/><circle cx="66" cy="36" r="7" fill="#69db7c"/><circle cx="24" cy="38" r="4" fill="#ffc9de"/><circle cx="24" cy="38" r="1.6" fill="#fab005"/><circle cx="55" cy="18" r="4" fill="#ffc9de"/><circle cx="55" cy="18" r="1.6" fill="#fab005"/><circle cx="76" cy="50" r="4" fill="#ffc9de"/><circle cx="76" cy="50" r="1.6" fill="#fab005"/><circle cx="46" cy="56" r="4" fill="#ffc9de"/><circle cx="46" cy="56" r="1.6" fill="#fab005"/>');
var SNACKS={apple:['蘋ㄆㄧㄥˊ果ㄍㄨㄛˇ','Apple',2,'🍎'],carrot:['紅ㄏㄨㄥˊ蘿ㄌㄨㄛˊ蔔ㄅㄛ˙','Carrot',2,'🥕'],cookie:['餅ㄅㄧㄥˇ乾ㄍㄢ','Cookie',3,'🍪'],fish:['小ㄒㄧㄠˇ魚ㄩˊ','Fish',3,'🐟'],milk:['牛ㄋㄧㄡˊ奶ㄋㄞˇ','Milk',3,'🥛'],cake:['蛋ㄉㄢˋ糕ㄍㄠ','Cake',5,'🧁'],donut:['甜ㄊㄧㄢˊ甜ㄊㄧㄢˊ圈ㄑㄩㄢ','Donut',4,'🍩'],icecream:['冰ㄅㄧㄥ淇ㄑㄧˊ淋ㄌㄧㄣˊ','Ice cream',4,'🍦'],
  pudding:['布ㄅㄨˋ丁ㄉㄧㄥ','Pudding',0,'🍮'],cheese:['起ㄑㄧˇ司ㄙ','Cheese',0,'🧀'],eggtart:['蛋ㄉㄢˋ塔ㄊㄚˇ','Egg tart',0,'🥧'],shake:['奶ㄋㄞˇ昔ㄒㄧ','Shake',0,'🥤']};
var CUTE={apple:'<path d="M50 30C20 10 6 46 18 70s22 24 32 16c10 8 20 8 32-16s-2-60-32-40Z" fill="#ff6b6b"/><path d="M50 30q0-14 8-20" stroke="#8a5a3b" stroke-width="5" fill="none"/><ellipse cx="66" cy="18" rx="13" ry="7" fill="#69db7c" transform="rotate(-25 66 18)"/><circle cx="39" cy="56" r="4" fill="#2b2140"/><circle cx="61" cy="56" r="4" fill="#2b2140"/><circle cx="40.4" cy="54.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="54.6" r="1.4" fill="#fff"/><path d="M45 62q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="63" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="63" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',carrot:'<path d="M24 34Q50 14 76 34Q66 70 50 96Q34 70 24 34Z" fill="#ff922b"/><path d="M50 26Q34 2 30 16M50 26Q50 0 56 8M50 26Q68 2 72 18" stroke="#40c057" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="39" cy="48" r="4" fill="#2b2140"/><circle cx="61" cy="48" r="4" fill="#2b2140"/><circle cx="40.4" cy="46.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="46.6" r="1.4" fill="#fff"/><path d="M45 54q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="55" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="55" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',cookie:'<circle cx="50" cy="54" r="40" fill="#e8b06a"/><g fill="#7a4a2a"><circle cx="28" cy="34" r="6"/><circle cx="68" cy="30" r="5"/><circle cx="76" cy="70" r="6"/><circle cx="34" cy="80" r="5"/><circle cx="52" cy="24" r="4"/></g><circle cx="39" cy="54" r="4" fill="#2b2140"/><circle cx="61" cy="54" r="4" fill="#2b2140"/><circle cx="40.4" cy="52.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="52.6" r="1.4" fill="#fff"/><path d="M45 60q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="61" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="61" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',fish:'<path d="M78 52l20-24v48Z" fill="#4dabf7"/><ellipse cx="46" cy="52" rx="40" ry="30" fill="#74c0fc"/><path d="M40 24q10-14 22-2" fill="#4dabf7"/><circle cx="29" cy="50" r="4" fill="#2b2140"/><circle cx="51" cy="50" r="4" fill="#2b2140"/><circle cx="30.4" cy="48.6" r="1.4" fill="#fff"/><circle cx="52.4" cy="48.6" r="1.4" fill="#fff"/><path d="M35 56q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="21" cy="57" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="59" cy="57" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',milk:'<path d="M28 30l8-18h28l8 18v62H28Z" fill="#fff" stroke="#a5d8ff" stroke-width="4"/><rect x="36" y="4" width="28" height="10" rx="3" fill="#4dabf7"/><rect x="28" y="70" width="44" height="14" fill="#a5d8ff"/><circle cx="39" cy="48" r="4" fill="#2b2140"/><circle cx="61" cy="48" r="4" fill="#2b2140"/><circle cx="40.4" cy="46.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="46.6" r="1.4" fill="#fff"/><path d="M45 54q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="55" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="55" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',cake:'<rect x="14" y="44" width="72" height="44" rx="12" fill="#ffd8a8"/><path d="M14 54q9 14 18 0t18 0t18 0t18 0V46q-36-20-72 0Z" fill="#ffa8c5"/><circle cx="50" cy="24" r="11" fill="#f03e3e"/><circle cx="39" cy="68" r="4" fill="#2b2140"/><circle cx="61" cy="68" r="4" fill="#2b2140"/><circle cx="40.4" cy="66.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="66.6" r="1.4" fill="#fff"/><path d="M45 74q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="75" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="75" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',donut:'<circle cx="50" cy="54" r="40" fill="#e8b06a"/><circle cx="50" cy="50" r="36" fill="#f783ac"/><circle cx="50" cy="34" r="10" fill="#fff4e6"/><g stroke-width="4" stroke-linecap="round"><path d="M24 34l6 4" stroke="#fff"/><path d="M74 32l-5 6" stroke="#4dabf7"/><path d="M80 58l-8 1" stroke="#ffd43b"/><path d="M20 56l8 1" stroke="#69db7c"/></g><circle cx="39" cy="62" r="4" fill="#2b2140"/><circle cx="61" cy="62" r="4" fill="#2b2140"/><circle cx="40.4" cy="60.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="60.6" r="1.4" fill="#fff"/><path d="M45 68q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="69" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="69" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',icecream:'<path d="M28 56h44L50 98Z" fill="#e8b06a"/><circle cx="50" cy="40" r="30" fill="#ffc9de"/><path d="M22 50q10 14 18 2q10 14 20 0q8 12 18-2" fill="#ffc9de"/><circle cx="50" cy="8" r="7" fill="#f03e3e"/><circle cx="39" cy="38" r="4" fill="#2b2140"/><circle cx="61" cy="38" r="4" fill="#2b2140"/><circle cx="40.4" cy="36.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="36.6" r="1.4" fill="#fff"/><path d="M45 44q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="45" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="45" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',pudding:'<ellipse cx="50" cy="84" rx="42" ry="10" fill="#d0bfff"/><path d="M24 40h52l10 42H14Z" fill="#ffe066"/><path d="M22 42q0-22 28-22t28 22q-8 10-14 0q-8 12-14 0q-8 12-14 0q-6 10-14 0Z" fill="#a9602b"/><circle cx="39" cy="62" r="4" fill="#2b2140"/><circle cx="61" cy="62" r="4" fill="#2b2140"/><circle cx="40.4" cy="60.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="60.6" r="1.4" fill="#fff"/><path d="M45 68q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="69" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="69" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',cheese:'<path d="M8 66L62 20q30 12 30 34v30H8Z" fill="#ffd43b"/><g fill="#f08c00" opacity=".5"><circle cx="24" cy="72" r="5"/><circle cx="66" cy="36" r="6"/><circle cx="82" cy="74" r="4"/></g><circle cx="41" cy="58" r="4" fill="#2b2140"/><circle cx="63" cy="58" r="4" fill="#2b2140"/><circle cx="42.4" cy="56.6" r="1.4" fill="#fff"/><circle cx="64.4" cy="56.6" r="1.4" fill="#fff"/><path d="M47 64q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="33" cy="65" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="71" cy="65" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',eggtart:'<path d="M10 46h80L74 86H26Z" fill="#e8a33d"/><ellipse cx="50" cy="46" rx="40" ry="18" fill="#ffe066" stroke="#f08c00" stroke-width="5"/><circle cx="39" cy="64" r="4" fill="#2b2140"/><circle cx="61" cy="64" r="4" fill="#2b2140"/><circle cx="40.4" cy="62.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="62.6" r="1.4" fill="#fff"/><path d="M45 70q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="71" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="71" rx="5" ry="3" fill="#ff8787" opacity=".7"/>',shake:'<path d="M26 32h48l-8 62H34Z" fill="#ffa8c5"/><path d="M22 32q6-18 28-16q22-2 28 16Z" fill="#fff"/><path d="M58 18l12-16" stroke="#4dabf7" stroke-width="6"/><circle cx="40" cy="14" r="8" fill="#f03e3e"/><circle cx="39" cy="56" r="4" fill="#2b2140"/><circle cx="61" cy="56" r="4" fill="#2b2140"/><circle cx="40.4" cy="54.6" r="1.4" fill="#fff"/><circle cx="62.4" cy="54.6" r="1.4" fill="#fff"/><path d="M45 62q5 6 10 0" fill="none" stroke="#2b2140" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="31" cy="63" rx="5" ry="3" fill="#ff8787" opacity=".7"/><ellipse cx="69" cy="63" rx="5" ry="3" fill="#ff8787" opacity=".7"/>'};
function cute(k){return svg('0 0 100 100',CUTE[k]);}
var SHELF=['apple','carrot','cookie','fish','milk','cake','donut','icecream'];
var ING={egg:['雞ㄐㄧ蛋ㄉㄢˋ','Egg','🥚'],milk:['牛ㄋㄧㄡˊ奶ㄋㄞˇ','Milk','🥛'],carrot:['紅ㄏㄨㄥˊ蘿ㄌㄨㄛˊ蔔ㄅㄛ˙','Carrot','🥕'],berry:['草ㄘㄠˇ莓ㄇㄟˊ','Strawberry','🍓']};
var MAKE={pudding:{egg:1,milk:1},cheese:{milk:2},eggtart:{egg:2},shake:{milk:1,berry:1},cake:{egg:2,milk:1},carrot:{carrot:1}};
var ready={},farmT=null,showSkin=false,dpage=0,mem=null,memT=null,cat=null,catT=null;
var THEMES=[['', '顏ㄧㄢˊ色ㄙㄜˋ','🎨'],['princess','公ㄍㄨㄥ主ㄓㄨˇ','👑'],['candy','糖ㄊㄤˊ果ㄍㄨㄛˇ','🍭'],['forest','森ㄙㄣ林ㄌㄧㄣˊ','🌳'],['space','太ㄊㄞˋ空ㄎㄨㄥ','🚀']];
var THEMEDECO={princess:['👑','💎','🦢'],candy:['🍭','🍬','🧁'],forest:['🌳','🍄','🦋'],space:['🚀','🪐','⭐']};
function emo(e){return '<span class="emo">'+e+'</span>';}
var SPOTS=[['house',13,31],['shop',38,31],['snack',62,31],['realty',87,31],['arcade',10,65],['butcher',30,65],['friends',50,65],['wild',70,65],['coins',90,65],['farm',13,99],['beach',38,99],['forest',62,99],['castle',87,99]];
var born=null,spot=[50,82],walkT=null,playing=false,full=null,pick=null,asleep=false;
function walk(to){var el=$('walker');if(!el){go(to[0]);return;}clearTimeout(walkT);
  var st=$('stage').getBoundingClientRect(),r=el.getBoundingClientRect(),cx=(r.left+r.width/2-st.left)/st.width*100,cy=(r.bottom-st.top)/st.height*100;
  var t=Math.max(.35,Math.hypot(to[1]-cx,to[2]-cy)/70);el.style.transition='left '+t+'s linear,top '+t+'s linear';el.classList.add('walking');el.classList.toggle('flip',to[1]<cx);
  spot=[to[1],to[2]];el.style.left=to[1]+'%';el.style.top=to[2]+'%';
  walkT=setTimeout(function(){el.classList.remove('walking');if(to[0])go(to[0]);},t*1000+80);}
var KEY='ka-magic-town-';
var kid='nora';
try{var q=new URLSearchParams(location.search).get('kid')||sessionStorage.getItem('ka-kid');if(q==='tester')kid='tester';}catch(e){}
function fresh(){return {meat:0,snacks:{},ing:{},love:{},babies:{},theme:'',house:0,decor:{own:{},on:{}},wall:0,art:null,beds:{},friends:copy(FRIENDS0),coins:10,own:{},pets:[],pet:null,look:{hair:'pony',top:'tee',bottom:'skirt',dress:null,shoes:'sneakers',acc:[],col:{},pat:{}}};}
var S;function load(){S=fresh();try{var j=JSON.parse(localStorage.getItem(KEY+kid));if(j&&j.look)for(var k in j)S[k]=j[k];}catch(e){}}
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
var who=null,friend='mia',talk=0,petAt=0,fed=false,houseAt=0,pen='#e8505b',drawn=0,hello=false;
function me(look,name,cls){return '<div class="me '+(cls||'')+'">'+DOLL.figure(look||S.look)+'<b>'+(name||'Nora')+'</b></div>';}
function lookOf(){return who?S.friends[who]:S.look;}
function room(extra,up){var h=S.house,w='';for(var i=0;i<Math.min(3,h+1);i++)w+='<i class="win" style="left:'+(h?12+i*(60/Math.min(2,h)):38)+'%"></i>';
  var deco=S.theme?THEMEDECO[S.theme].map(function(e,i){return '<i class="deco d'+i+'">'+e+'</i>'}).join(''):'';
  return '<div class="room lv'+h+(up?' two':'')+(S.theme?' th-'+S.theme:'')+'" style="--wall:'+WALLS[S.wall]+'">'+deco+(up?'':w)+'<i class="garland"></i>'+(h>=2?'<i class="lights"></i>':'')+(h>=3&&!up?'<i class="chand"></i>':'')+'<i class="floor"></i>'+(up?upstairs():'')+(extra||'')+'</div>';}
function upstairs(){var h=S.house,w='';for(var i=0;i<Math.min(2,h+1);i++)w+='<i class="win" style="left:'+(62+i*18)+'%"></i>';
  return '<div class="up">'+w+'<i class="upfloor"></i><button class="upbed" data-a="sleep" aria-label="bed upstairs">'+canopy()+(asleep?'<span class="zzz">💤</span>':'')+'</button></div><i class="stairs"></i>';}
function canopy(){return svg('0 0 200 120','<path d="M14 18V116M186 18V116" stroke="#e599f7" stroke-width="8" stroke-linecap="round"/><path d="M4 22Q100 -14 196 22L186 34Q170 22 156 36Q140 22 124 36Q108 22 92 36Q76 22 60 36Q44 22 30 36Q22 26 14 34Z" fill="#f783ac"/><rect x="18" y="52" width="30" height="52" rx="12" fill="#d0bfff"/><rect x="24" y="78" width="164" height="30" rx="14" fill="#faa2c1"/><ellipse cx="54" cy="78" rx="24" ry="12" fill="#fff"/><path d="M84 78h94q14 2 10 18H84Z" fill="#ffdeeb"/><path d="M112 82c-7-9-18 1 0 11c18-10 7-20 0-11Z" fill="#f06595"/>'+(asleep?sleeper():''));}
function sleeper(){var h=(S.look.col&&S.look.col.hair)||'#2b2118';return '<ellipse cx="52" cy="66" rx="24" ry="19" fill="'+h+'"/><circle cx="57" cy="70" r="15" fill="#ffd8b5"/><path d="M42 68Q46 48 72 62Q58 58 42 68Z" fill="'+h+'"/><path d="M49 70q4 4 8 0M62 70q4 4 8 0M55 79q4 3 8 0" fill="none" stroke="#2b2140" stroke-width="1.8" stroke-linecap="round"/><path d="M72 76H178q14 6 10 28H64Q60 84 72 76Z" fill="#ffdeeb" stroke="#faa2c1" stroke-width="3"/>';}
function furnished(){var h=Object.keys(FURN).filter(function(k){return S.decor.on[k]}).map(function(k){return '<span class="f f-'+k+'">'+FURN[k][3]+'</span>'}).join('');
  return '<div class="down">'+(S.art?'<img class="frame" alt="" src="'+S.art+'">':'')+h+'</div>';}
function pet(){return S.pet?'<img class="pet" alt="" src="art/'+S.pet+'.webp">':'';}
function line(zh,en){spoken=[plain(zh),en];return '<div class="line">'+ruby(zh)+'<small>'+en+'</small></div>';}
function bg(n){$('stage').style.backgroundImage='url(art/bg-'+n+'.webp)';}
function title(zh,en){$('title').innerHTML=ruby(zh)+'<small>'+en+'</small>';}
function head(){document.querySelector('main').classList.toggle('town',screen==='town');$('coins').querySelector('b').textContent=S.coins;$('stage').className='';$('back').style.visibility=screen==='town'?'hidden':'visible';}
function tile(act,img,zh,en,cls){return '<button class="tile '+(cls||'')+'" data-a="'+act+'">'+img+'<span>'+ruby(zh)+'</span><small>'+en+'</small></button>';}
function pic(n){return '<img alt="" src="art/'+n+'.webp">';}

var visit=null;
function go(s){clearTimeout(walkT);clearTimeout(farmT);clearTimeout(memT);clearInterval(catT);clearInterval(grillT);pos=null;grill=s==='grill'?{side:0,v:0,good:0,done:false,msg:null}:null;hunt=s==='wild'?newHunt():null;showSkin=false;dpage=0;mem=s==='memory'?newMem():null;cat=s==='catch'?{n:0,left:20,x:50,coins:[],t:0,done:false}:null;if(s==='house')asleep=false;if(s==='petrooms'){playing=false;full=null;pick=null;}screen=s;page=0;trying=null;visit=null;painting=false;hello=false;fed=false;if(s!=='closet')who=null;if(s==='realty')houseAt=Math.min(3,S.house+1);if(s==='art')drawn=0;
  if(s==='coins')visit=newCoins();
  if(PLACES[s])visit={msg:null,paid:false};
  try{KA.progress({where:s,pct:Math.round(S.pets.length/TOTAL*100),detail:S.pets.length+'/'+TOTAL+' pets'})}catch(e){}
  draw();}
function newCoins(){var spots=[[16,12],[42,30],[58,13],[76,36],[87,17],[62,56],[47,72],[86,50]].sort(function(){return Math.random()-.5});
  var left=Object.keys(PETS).filter(function(p){return S.pets.indexOf(p)<0}),all=Object.keys(PETS);
  var pool=left.length?left:all;
  return {coins:spots.slice(0,6),animal:pool[Math.random()*pool.length|0],grass:Math.random()*5|0,out:false,done:false,looked:{},msg:null};}

var PLACE_NAMES={butcher:['肉ㄖㄡˋ店ㄉㄧㄢˋ','Butcher'],wild:['野ㄧㄝˇ外ㄨㄞˋ','Wild field'],house:['我ㄨㄛˇ家ㄐㄧㄚ','Home'],shop:['服ㄈㄨˊ裝ㄓㄨㄤ店ㄉㄧㄢˋ','Clothes'],snack:['點ㄉㄧㄢˇ心ㄒㄧㄣ店ㄉㄧㄢˋ','Snacks'],realty:['房ㄈㄤˊ屋ㄨ店ㄉㄧㄢˋ','Houses'],arcade:['遊ㄧㄡˊ戲ㄒㄧˋ場ㄔㄤˇ','Arcade'],friends:['朋ㄆㄥˊ友ㄧㄡˇ','Friends'],coins:['傳ㄔㄨㄢˊ送ㄙㄨㄥˋ門ㄇㄣˊ','Portal'],farm:['農ㄋㄨㄥˊ場ㄔㄤˇ','Farm'],beach:['海ㄏㄞˇ邊ㄅㄧㄢ','Beach'],forest:['森ㄙㄣ林ㄌㄧㄣˊ','Forest'],castle:['城ㄔㄥˊ堡ㄅㄠˇ','Castle']};
function townMap(){var t='';[[2,44],[30,42],[70,42],[97,44],[2,78],[33,76],[67,78],[97,76],[51,9],[25,9],[75,9]].forEach(function(p,i){t+='<i class="tree" style="left:'+p[0]+'%;top:'+p[1]+'%">'+(i%3?'🌳':'🌷')+'</i>'});
  return '<div class="map"><i class="road h" style="top:31%"></i><i class="road h" style="top:65%"></i><i class="road v"></i>'+t+'</div>';}
function shopSVG(roof,wall,icon){return svg('0 0 100 90','<rect x="10" y="28" width="80" height="62" fill="'+wall+'"/><path d="M4 32L50 2L96 32Z" fill="'+roof+'"/><path d="M8 32h84v10q-7 9-14 0q-7 9-14 0q-7 9-14 0q-7 9-14 0q-7 9-14 0q-7 9-14 0Z" fill="'+roof+'"/><rect x="17" y="50" width="38" height="32" rx="5" fill="#e7f5ff" stroke="#fff" stroke-width="3"/><rect x="63" y="54" width="20" height="36" rx="9" fill="#8a5a3b"/><circle cx="68" cy="73" r="2" fill="#ffd43b"/><text x="36" y="76" text-anchor="middle" font-size="27">'+icon+'</text>');}
function building(k){if(k==='house')return pic(HOUSES[S.house][3]);if(k==='realty')return pic('house3');if(k==='coins')return pic('portal');
  if(k==='butcher')return shopSVG('#a61e4d','#ffe3e3','🥩');if(k==='wild')return shopSVG('#5c940d','#d8f5a2','🌾');
  if(k==='shop')return shopSVG('#e64980','#ffdeeb','👗');if(k==='snack')return shopSVG('#f08c00','#fff3bf','🧁');if(k==='arcade')return shopSVG('#7048e8','#e5dbff','🎮');
  if(k==='friends')return shopSVG('#0ca678','#c3fae8','💞');if(k==='farm')return shopSVG('#c92a2a','#ffa8a8','🐮');return '<img class="gate" alt="" src="art/bg-'+k+'.webp">';}
function draw(){
  head();var st=$('stage'),pn=$('panel');
  if(screen==='town'){title('魔ㄇㄛˊ法ㄈㄚˇ小ㄒㄧㄠˇ鎮ㄓㄣˋ','Magic Town');$('stage').style.backgroundImage='none';spoken=['點一下，想走到哪裡都可以','Tap anywhere to walk'];
    st.innerHTML=townMap()+SPOTS.map(function(p){var n=PLACE_NAMES[p[0]];return '<button class="bld" aria-label="'+n[1]+'" data-a="walk:'+p[0]+'" style="'+(p[2]===65?'width:18.6%;left:'+(p[1]-9.3):'left:'+(p[1]-11))+'%;top:'+(p[2]-28)+'%">'+building(p[0])+'<span class="sg">'+ruby(n[0])+'</span></button>'}).join('')+
      '<div id="walker" style="left:'+spot[0]+'%;top:'+spot[1]+'%">'+me()+pet()+'</div>';
    pn.innerHTML='';}
  else if(PLACES[screen]){var P=PLACES[screen];bg(screen);title(P.zh,P.en);st.innerHTML=me()+pet();var m=visit.msg||P.line;
    pn.innerHTML=line(m[0],m[1])+P.acts.map(function(a,i){return '<button class="btn" data-a="act:'+i+'">'+ruby(a[0])+' · '+a[1]+'</button>'}).join('');}
  else if(screen==='coins')drawCoins();
  else if(screen==='farm')drawFarm();
  else if(screen==='butcher')drawButcher();
  else if(screen==='grill')drawGrill();
  else if(screen==='wild')drawWild();
  else if(screen==='arcade')drawArcade();
  else if(screen==='memory')drawMemory();
  else if(screen==='catch')drawCatch();
  else if(screen==='snack')drawSnacks();
  else if(screen==='house'){$('stage').style.backgroundImage='none';title('我ㄨㄛˇ的ㄉㄜ˙家ㄐㄧㄚ',HOUSES[S.house][1]);st.innerHTML=room(furnished()+'<button class="closetbox" data-a="go:closet" aria-label="wardrobe">'+wardrobeSVG()+'</button>'+pet(),true);
    pn.innerHTML=line(asleep?'晚ㄨㄢˇ安ㄢ！好ㄏㄠˇ好ㄏㄠˇ睡ㄕㄨㄟˋ。':'歡ㄏㄨㄢ迎ㄧㄥˊ回ㄏㄨㄟˊ家ㄐㄧㄚ！床ㄔㄨㄤˊ在ㄗㄞˋ樓ㄌㄡˊ上ㄕㄤˋ。',asleep?'Good night! Sleep well.':'Welcome home! Your bed is upstairs.')+'<div class="grid two">'+tile('go:closet','<span class="big">👗</span>','衣ㄧ櫥ㄔㄨˊ','Closet')+tile('go:decor',FURN.sofa[3],'布ㄅㄨˋ置ㄓˋ','Decorate')+
      tile('go:petrooms',pic(S.pet||'puppy'),'寵ㄔㄨㄥˇ物ㄨˋ房ㄈㄤˊ','Pet rooms')+tile('go:art','<span class="big">🎨</span>','畫ㄏㄨㄚˋ畫ㄏㄨㄚˋ','Art corner')+'</div>';}
  else if(screen==='petrooms')drawPetRoom();
  else if(screen==='decor')drawDecor();
  else if(screen==='art')drawArt();
  else if(screen==='realty')drawRealty();
  else if(screen==='friends')drawFriends();
  else wardrobe();
  placeMe();
}
function drawCoins(){bg('coinworld');title('金ㄐㄧㄣ幣ㄅㄧˋ世ㄕˋ界ㄐㄧㄝˋ','Coin World');
  var G=[[40,72],[64,62],[87,72],[53,90],[79,91]];
  var h=me(null,null,'small')+visit.coins.map(function(c,i){return c?'<button class="thing" aria-label="coin" data-a="coin:'+i+'" style="left:'+c[0]+'%;top:'+(c[1]*.72)+'%">'+pic('coin')+'</button>':''}).join('');
  h+=G.map(function(g,i){return '<button class="thing grass" aria-label="grass" data-a="grass:'+i+'" style="left:'+g[0]+'%;top:'+g[1]+'%">'+TUFT+'</button>'}).join('');
  if(visit.out)h+='<button class="thing animal" aria-label="animal" data-a="catch" style="left:'+Math.min(78,G[visit.grass][0])+'%;top:'+(G[visit.grass][1]-14)+'%">'+pic(visit.animal)+'</button>';
  $('stage').innerHTML=h;
  var w=visit.msg||['動ㄉㄨㄥˋ物ㄨˋ躲ㄉㄨㄛˇ在ㄗㄞˋ樹ㄕㄨˋ叢ㄘㄨㄥˊ裡ㄌㄧˇ！找ㄓㄠˇ找ㄓㄠˇ看ㄎㄢˋ。','An animal is hiding in the bushes! Find it.'];
  $('panel').innerHTML=line(w[0],w[1])+'<div class="row"><button class="btn" data-a="go:coins">'+ruby('再ㄗㄞˋ進ㄐㄧㄣˋ去ㄑㄩˋ')+' · Go again</button><button class="btn main" data-a="go:town">'+ruby('回ㄏㄨㄟˊ小ㄒㄧㄠˇ鎮ㄓㄣˋ')+' · Town</button></div>';}
function snackRow(){return Object.keys(SNACKS).filter(function(k){return S.snacks[k]>0});}
function drawPetRoom(){var n=S.pets.length;$('stage').style.backgroundImage='none';title('寵ㄔㄨㄥˇ物ㄨˋ樂ㄌㄜˋ園ㄩㄢˊ','Pet playroom');
  if(!n){$('stage').innerHTML=room(me());$('panel').innerHTML=line('先ㄒㄧㄢ去ㄑㄩˋ傳ㄔㄨㄢˊ送ㄙㄨㄥˋ門ㄇㄣˊ找ㄓㄠˇ寵ㄔㄨㄥˇ物ㄨˋ！','Find a pet through the portal first!')+'<button class="btn main" data-a="go:coins">'+ruby('傳ㄔㄨㄢˊ送ㄙㄨㄥˋ門ㄇㄣˊ')+' · Portal</button>';return;}
  if(S.pets.indexOf(pick)<0)pick=S.pets[0];var c=S.beds.all||0,cols=n<3?n:n<7?3:n<13?4:6,wid=cols>4?15.6:23,rows=Math.ceil(n/cols);
  var h=S.pets.map(function(id,i){var x=(i%cols+.5)*100/cols,y=rows>1?28+Math.floor(i/cols)*(66/(rows-1)):80;
    return '<button class="mate'+(id===pick?' sel':'')+(playing?' play':'')+'" data-a="pick:'+id+'" aria-label="'+PETS[id][1]+'" style="'+(cols>4?'width:'+wid+'%;min-width:0;':'')+'left:'+(x-wid/2)+'%;top:'+(y-21)+'%;animation-delay:-'+(i*.37)+'s">'+bed(BEDC[c])+'<img alt="" src="art/'+id+'.webp">'+(S.babies[id]?'<img class="mom" alt="" src="art/'+id+'.webp"><img class="baby" alt="" src="art/'+id+'.webp">':'')+(full===id?'<span class="love">❤️</span>':'')+'</button>'}).join('');
  $('stage').innerHTML=room(h+(playing?'<span class="ball">⚽</span>':''));
  var left=3-(S.love[pick]||0);
  var m=born&&full===born?[PETS[born][0]+'有ㄧㄡˇ寶ㄅㄠˇ寶ㄅㄠ˙了ㄌㄜ˙！',PETS[born][1]+' has a baby now!']:full?[PETS[full][0]+'好ㄏㄠˇ開ㄎㄞ心ㄒㄧㄣ！',S.babies[full]?PETS[full][1]+' loved it!':PETS[full][1]+' loved it! '+Math.max(0,left)+' more for a baby.']:playing?['大ㄉㄚˋ家ㄐㄧㄚ一ㄧˋ起ㄑㄧˇ玩ㄨㄢˊ！','Everybody plays together!']:['點ㄉㄧㄢˇ一ㄧˋ隻ㄓ寵ㄔㄨㄥˇ物ㄨˋ，給ㄍㄟˇ牠ㄊㄚ點ㄉㄧㄢˇ心ㄒㄧㄣ。','Tap a pet, then give it a snack.'];
  var have=snackRow();
  $('panel').innerHTML=line(m[0],m[1])+(have.length?'<div class="snacks">'+have.map(function(k){return '<button class="btn" data-a="give:'+k+'" aria-label="'+SNACKS[k][1]+'">'+cute(k)+'<small>'+S.snacks[k]+'</small></button>'}).join('')+'</div>':'<button class="btn" data-a="go:snack">🧁 '+ruby('買ㄇㄞˇ點ㄉㄧㄢˇ心ㄒㄧㄣ')+' · Buy snacks</button>')+
    '<div class="row"><button class="btn main" data-a="play">⚽ '+ruby('一ㄧˋ起ㄑㄧˇ玩ㄨㄢˊ')+' · Play</button><button class="btn" data-a="bed">🛏 '+ruby('換ㄏㄨㄢˋ床ㄔㄨㄤˊ')+'</button></div>'+
    '<div class="row"><button class="btn" data-a="follow">'+(S.pet===pick?'❤️ '+PETS[pick][1]+' is following':PETS[pick][1]+', follow me')+'</button>'+(have.length?'<button class="btn" data-a="go:snack">🧁 '+ruby('商ㄕㄤ店ㄉㄧㄢˋ')+'</button>':'')+'</div>';}
function drawSnacks(){$('stage').style.backgroundImage='none';title('點ㄉㄧㄢˇ心ㄒㄧㄣ店ㄉㄧㄢˋ','Pet snack shop');
  $('stage').innerHTML='<div class="shelves">'+[0,4].map(function(n){return '<div class="shelf">'+SHELF.slice(n,n+4).map(function(k){var x=SNACKS[k];return '<button class="item'+(S.coins<x[2]?' dim':'')+'" data-a="snackbuy:'+k+'" aria-label="'+x[1]+'">'+cute(k)+'<small>🪙'+x[2]+(S.snacks[k]?' ×'+S.snacks[k]:'')+'</small></button>'}).join('')+'</div>'}).join('')+'</div>';
  $('panel').innerHTML=line('從ㄘㄨㄥˊ架ㄐㄧㄚˋ子ㄗ˙上ㄕㄤˋ拿ㄋㄚˊ點ㄉㄧㄢˇ心ㄒㄧㄣ！','Tap a snack on the shelf to buy it!')+'<div class="row"><button class="btn main" data-a="go:petrooms">🐾 '+ruby('餵ㄨㄟˋ寵ㄔㄨㄥˇ物ㄨˋ')+'</button><button class="btn" data-a="go:farm">🐮 '+ruby('農ㄋㄨㄥˊ場ㄔㄤˇ')+'</button></div>';}
function cow(){return svg('0 0 120 90','<rect x="22" y="28" width="76" height="44" rx="22" fill="#fff"/><path d="M50 30q20-4 22 14q-18 12-30-2Z M84 52q12 4 10 18q-16 2-20-8Z" fill="#343a40"/><path d="M34 68v20M50 70v18M74 70v18M88 66v22" stroke="#dee2e6" stroke-width="8" stroke-linecap="round"/><circle cx="26" cy="34" r="24" fill="#fff"/><path d="M6 16l10 8M46 16l-10 8" stroke="#e8a33d" stroke-width="6" stroke-linecap="round"/><ellipse cx="26" cy="46" rx="17" ry="11" fill="#ffc9de"/><circle cx="17" cy="28" r="4" fill="#2b2140"/><circle cx="35" cy="28" r="4" fill="#2b2140"/><circle cx="20" cy="46" r="2.5" fill="#c2255c"/><circle cx="32" cy="46" r="2.5" fill="#c2255c"/>');}
function hen(){return svg('0 0 100 90','<ellipse cx="56" cy="56" rx="36" ry="28" fill="#fff"/><path d="M80 40q22-10 14 20Z" fill="#fff"/><circle cx="36" cy="34" r="22" fill="#fff"/><path d="M26 14q4-14 10-2q8-12 12 4Z" fill="#f03e3e"/><path d="M14 36l-12 6l13 5Z" fill="#ff922b"/><circle cx="28" cy="32" r="4" fill="#2b2140"/><circle cx="29.4" cy="30.6" r="1.4" fill="#fff"/><ellipse cx="36" cy="44" rx="6" ry="3" fill="#ffa8a8"/><path d="M50 56q18-10 26 6q-14 12-26-6Z" fill="#ffe8cc"/><path d="M46 82v8M66 82v8" stroke="#ff922b" stroke-width="5"/>');}
var FARM=[['h1','egg',hen,4,8],['h2','egg',hen,28,22],['c1','milk',cow,52,6],['c2','milk',cow,70,32],['r1','carrot',null,6,62],['r2','carrot',null,30,68],['b1','berry',null,54,62],['b2','berry',null,77,68]];
var grill=null,grillT=null,hunt=null;
var WILD=[['🐗','野ㄧㄝˇ豬ㄓㄨ','Wild boar'],['🦃','火ㄏㄨㄛˇ雞ㄐㄧ','Turkey'],['🐂','野ㄧㄝˇ牛ㄋㄧㄡˊ','Wild ox']];
function steakBtn(){return '<button class="btn main" data-a="go:grill">🔥 '+ruby('烤ㄎㄠˇ牛ㄋㄧㄡˊ排ㄆㄞˊ')+' · Grill (🥩'+S.meat+')</button>';}
function drawButcher(){$('stage').style.backgroundImage='none';title('肉ㄖㄡˋ店ㄉㄧㄢˋ','Butcher shop');
  $('stage').innerHTML='<div class="butch"><button data-a="meat" aria-label="meat counter" '+(S.coins<3?'disabled':'')+'>🥩🥩🥩</button><button data-a="go:grill" aria-label="grill" '+(S.meat?'':'disabled')+'>🔥🍳</button></div>';
  var w=(visit&&visit.msg)||['你ㄋㄧˇ有ㄧㄡˇ '+S.meat+' 塊ㄎㄨㄞˋ肉ㄖㄡˋ。','You have '+S.meat+' meat.'];
  $('panel').innerHTML=line(w[0],w[1])+'<button class="btn" data-a="meat" '+(S.coins<3?'disabled':'')+'>🥩 '+ruby('買ㄇㄞˇ肉ㄖㄡˋ')+' · Buy meat 🪙3</button>'+(S.meat?steakBtn():'');}
function steakSVG(v){var c=v<35?'#e8697a':v<55?'#c46a58':v<=82?'#8a4b2a':'#2b1a12';return svg('0 0 200 140','<path d="M22 66C20 26 84 12 130 24s58 36 46 66-62 44-104 36S24 100 22 66Z" fill="'+c+'" stroke="#fff3e0" stroke-width="9"/><path d="M62 50l34 50M96 40l40 58M134 48l22 30" stroke="#0003" stroke-width="7" stroke-linecap="round"/>');}
function drawGrill(){$('stage').style.backgroundImage='none';title('烤ㄎㄠˇ牛ㄋㄧㄡˊ排ㄆㄞˊ','Steak grill');
  $('stage').innerHTML='<div class="grill"><div id="steak">'+steakSVG(grill.v)+'</div><div class="meter"><i></i><b id="heat" style="left:'+grill.v+'%"></b></div></div>';
  var w=grill.msg||(grill.side===0?['按ㄢˋ開ㄎㄞ始ㄕˇ，線ㄒㄧㄢˋ到ㄉㄠˋ綠ㄌㄩˋ色ㄙㄜˋ就ㄐㄧㄡˋ翻ㄈㄢ面ㄇㄧㄢˋ。','Press start. Flip when the line is in the green.']:['看ㄎㄢˋ！到ㄉㄠˋ綠ㄌㄩˋ色ㄙㄜˋ就ㄐㄧㄡˋ按ㄢˋ！','Tap when the line is in the green!']);
  var h=line(w[0],w[1]);
  if(grill.done)h+=(S.meat?steakBtn():'<button class="btn main" data-a="go:butcher">🥩 '+ruby('肉ㄖㄡˋ店ㄉㄧㄢˋ')+' · Butcher</button>')+'<button class="btn" data-a="go:town">'+ruby('回ㄏㄨㄟˊ小ㄒㄧㄠˇ鎮ㄓㄣˋ')+' · Town</button>';
  else if(grill.side===0)h+='<button class="btn main" data-a="cook" '+(S.meat?'':'disabled')+'>🔥 '+ruby('開ㄎㄞ始ㄕˇ')+' · Start</button>';
  else h+='<button class="btn main" data-a="turn">'+(grill.side===1?'🔄 '+ruby('翻ㄈㄢ面ㄇㄧㄢˋ')+' · Flip':'🍽 '+ruby('上ㄕㄤˋ菜ㄘㄞˋ')+' · Serve')+'</button>';
  $('panel').innerHTML=h;}
function heat(){clearInterval(grillT);grill.v=0;grillT=setInterval(function(){if(screen!=='grill'){clearInterval(grillT);return;}
    grill.v=Math.min(100,grill.v+1.5);var e=$('heat');if(e)e.style.left=grill.v+'%';var s=$('steak');if(s)s.innerHTML=steakSVG(grill.v);if(grill.v>=100)clearInterval(grillT);},70);}
function cook(){if(grill.side||grill.done||!S.meat)return;S.meat--;save();grill.side=1;sfx('pop');draw();heat();}
function turn(){if(!grill.side||grill.done)return;clearInterval(grillT);if(grill.v>=55&&grill.v<=82)grill.good++;
  if(grill.side===1){grill.side=2;sfx('pop');draw();heat();return;}
  grill.done=true;var pay=[3,5,8][grill.good],who=['Mia','Lily','Zoe'][Math.random()*3|0];S.coins+=pay;save();sfx('win');
  grill.msg=grill.good===2?['太ㄊㄞˋ好ㄏㄠˇ吃ㄔ了ㄌㄜ˙！',who+' loves your perfect steak! +'+pay+' 🪙']:['好ㄏㄠˇ吃ㄔ！再ㄗㄞˋ練ㄌㄧㄢˋ習ㄒㄧˊ一ㄧˊ下ㄒㄧㄚˋ。',who+' enjoyed it. +'+pay+' 🪙'];draw();}
function newHunt(){var spots=[[24,34],[68,30],[46,68]].sort(function(){return Math.random()-.5});return {at:spots,got:[],msg:null};}
function drawWild(){bg('forest');title('野ㄧㄝˇ外ㄨㄞˋ','Wild field');
  $('stage').innerHTML=WILD.map(function(a,i){var x=hunt.at[i];return hunt.got[i]?'<span class="poof" style="left:'+x[0]+'%;top:'+x[1]+'%">💨🥩</span>':'<button class="thing wild" aria-label="'+a[2]+'" data-a="poof:'+i+'" style="left:'+x[0]+'%;top:'+x[1]+'%">'+a[0]+'</button>'}).join('');
  var w=hunt.msg||['點ㄉㄧㄢˇ野ㄧㄝˇ生ㄕㄥ動ㄉㄨㄥˋ物ㄨˋ，拿ㄋㄚˊ肉ㄖㄡˋ！','Tap a wild animal to get meat!'];
  $('panel').innerHTML=line(w[0],w[1])+(S.meat?steakBtn():'')+'<button class="btn" data-a="go:wild">'+ruby('再ㄗㄞˋ找ㄓㄠˇ一ㄧˊ次ㄘˋ')+' · Look again</button>';}
/* walking inside the house and shops: x,y are where her feet are, in % of the picture */
var ROAM={house:{h:38,lo:78,hi:98,at:[40,95]},shop:{h:62,lo:90,hi:98,at:[62,97]},snack:{h:40,lo:84,hi:98,at:[50,97]},butcher:{h:46,lo:80,hi:98,at:[50,97]},realty:{h:40,lo:82,hi:98,at:[18,97]}},pos=null;
function wardrobeSVG(){return svg('0 0 60 100','<rect x="3" y="4" width="54" height="88" rx="8" fill="#a9754f"/><path d="M30 10v78" stroke="#7a4f30" stroke-width="3"/><circle cx="24" cy="50" r="3.5" fill="#ffd43b"/><circle cx="36" cy="50" r="3.5" fill="#ffd43b"/><path d="M10 92v6M50 92v6" stroke="#7a4f30" stroke-width="6"/>');}
function placeMe(){var R=ROAM[screen];if(!R||(screen==='house'&&asleep)||(screen==='shop'&&(trying||painting)))return;
  if(!pos)pos=R.at.slice();
  $('stage').insertAdjacentHTML('beforeend','<div id="walker" class="in" style="height:'+R.h+'%;left:'+pos[0]+'%;top:'+pos[1]+'%">'+me()+'</div>');}
function stride(x,y,then){var el=$('walker');if(!el)return;clearTimeout(walkT);
  var t=Math.max(.25,Math.hypot(x-pos[0],y-pos[1])/100);el.style.transition='left '+t+'s linear,top '+t+'s linear';el.classList.add('walking');el.classList.toggle('flip',x<pos[0]);
  pos=[x,y];el.style.left=x+'%';el.style.top=y+'%';
  walkT=setTimeout(function(){el.classList.remove('walking');if(then)then();},t*1000+60);}
function roam(x,y,then){var R=ROAM[screen],c=function(v,a,b){return Math.max(a,Math.min(b,v));};
  if(screen!=='house')return stride(c(x,7,93),c(y,R.lo,R.hi),then);
  var up=y<52,isUp=pos[1]<52;x=c(x,7,up?80:93);y=up?43:c(y,R.lo,R.hi);
  if(up===isUp)return stride(x,y,then);
  if(up)stride(90,80,function(){stride(84,43,function(){stride(x,y,then);});});
  else stride(84,43,function(){stride(90,80,function(){stride(x,y,then);});});}
function drawFarm(){$('stage').style.backgroundImage='none';title('農ㄋㄨㄥˊ場ㄔㄤˇ','Farm');var now=Date.now(),next=0;
  $('stage').innerHTML='<div class="meadow"><i class="fence"></i><i class="soil"></i></div>'+FARM.map(function(f){var ok=!ready[f[0]]||ready[f[0]]<=now;if(!ok)next=next?Math.min(next,ready[f[0]]):ready[f[0]];
    return '<button class="farm'+(f[2]?'':' crop')+(ok?'':' wait')+'" data-a="pickup:'+f[0]+'" aria-label="'+ING[f[1]][1]+'" style="left:'+f[3]+'%;top:'+f[4]+'%">'+(f[2]?f[2]():'<span class="big">'+(ok?ING[f[1]][2]:'🌱')+'</span>')+(ok&&f[2]?'<b>'+ING[f[1]][2]+'</b>':'')+'</button>'}).join('');
  if(next)farmT=setTimeout(function(){if(screen==='farm')draw();},next-now+50);
  $('panel').innerHTML=line('撿ㄐㄧㄢˇ雞ㄐㄧ蛋ㄉㄢˋ、擠ㄐㄧˇ牛ㄋㄧㄡˊ奶ㄋㄞˇ，做ㄗㄨㄛˋ點ㄉㄧㄢˇ心ㄒㄧㄣ！','Get eggs and milk, then make snacks!')+
    '<div class="have">'+Object.keys(ING).map(function(k){return '<span>'+ING[k][2]+' '+(S.ing[k]||0)+'</span>'}).join('')+'</div>'+
    '<div class="grid">'+Object.keys(MAKE).map(function(k){var need=MAKE[k],can=Object.keys(need).every(function(i){return (S.ing[i]||0)>=need[i]});
      return tile('make:'+k,cute(k),SNACKS[k][0],Object.keys(need).map(function(i){return ING[i][2]+need[i]}).join(' ')+(S.snacks[k]?' · ×'+S.snacks[k]:''),can?'':'dim')}).join('')+'</div>'+
    '<button class="btn main" data-a="go:petrooms">🐾 '+ruby('餵ㄨㄟˋ寵ㄔㄨㄥˇ物ㄨˋ')+' · Feed pets</button>';}
function drawArcade(){bg('castle');title('遊ㄧㄡˊ戲ㄒㄧˋ場ㄔㄤˇ','Arcade');$('stage').innerHTML=me()+pet();
  $('panel').innerHTML=line('想ㄒㄧㄤˇ玩ㄨㄢˊ哪ㄋㄚˇ一ㄧˊ個ㄍㄜ˙？','Which game do you want?')+'<div class="grid two">'+tile('go:memory','<span class="big">🃏</span>','翻ㄈㄢ翻ㄈㄢ樂ㄌㄜˋ','Memory match')+tile('go:catch','<span class="big">🧺</span>','接ㄐㄧㄝ金ㄐㄧㄣ幣ㄅㄧˋ','Coin catch')+'</div>';}
function newMem(){var pool=Object.keys(PETS).slice().sort(function(){return Math.random()-.5}).slice(0,4);return {cards:pool.concat(pool).sort(function(){return Math.random()-.5}),up:[],got:{},done:false};}
function drawMemory(){bg('house');title('翻ㄈㄢ翻ㄈㄢ樂ㄌㄜˋ','Memory match');
  $('stage').innerHTML='<div class="cards">'+mem.cards.map(function(id,i){var f=mem.got[id]||mem.up.indexOf(i)>=0;return '<button class="card2'+(f?' face':'')+'" data-a="flip:'+i+'" aria-label="card">'+(f?pic(id):'⭐')+'</button>'}).join('')+'</div>';
  $('panel').innerHTML=line(mem.done?'全ㄑㄩㄢˊ部ㄅㄨˋ找ㄓㄠˇ到ㄉㄠˋ了ㄌㄜ˙！':'找ㄓㄠˇ出ㄔㄨ兩ㄌㄧㄤˇ張ㄓㄤ一ㄧˊ樣ㄧㄤˋ的ㄉㄜ˙。',mem.done?'You found them all! +5 🪙':'Find the matching pairs.')+(mem.done?'<button class="btn main" data-a="go:memory">'+ruby('再ㄗㄞˋ玩ㄨㄢˊ一ㄧˊ次ㄘˋ')+' · Play again</button>':'');}
function drawCatch(){bg('coinworld');title('接ㄐㄧㄝ金ㄐㄧㄣ幣ㄅㄧˋ','Coin catch');
  $('stage').innerHTML='<div id="rain"></div><span id="basket" style="left:'+cat.x+'%">🧺</span>';
  $('panel').innerHTML=line('點ㄉㄧㄢˇ一ㄧˊ下ㄒㄧㄚˋ或ㄏㄨㄛˋ滑ㄏㄨㄚˊ一ㄧˊ下ㄒㄧㄚˋ，移ㄧˊ動ㄉㄨㄥˋ籃ㄌㄢˊ子ㄗ˙。','Tap or slide to move the basket.')+'<div class="have"><span id="got">🪙 0</span><span id="time">⏱ 20</span></div>'+(cat.done?'':'<button class="btn main" data-a="start">'+ruby('開ㄎㄞ始ㄕˇ')+' · Start</button>');
  if(cat.done){$('got').textContent='🪙 '+cat.n;$('time').textContent='⏱ 0';$('panel').insertAdjacentHTML('beforeend','<button class="btn main" data-a="go:catch">'+ruby('再ㄗㄞˋ玩ㄨㄢˊ一ㄧˊ次ㄘˋ')+' · Play again</button>');}}
function startCatch(){clearInterval(catT);var tick=0;document.querySelector('[data-a="start"]').disabled=true;
  catT=setInterval(function(){if(screen!=='catch'){clearInterval(catT);return;}tick++;
    if(tick%9===1){var c=document.createElement('img');c.src='art/coin.webp';c.className='drop';var x=10+Math.random()*80;c.style.left=x+'%';$('rain').appendChild(c);cat.coins.push({el:c,x:x,y:0});}
    cat.coins=cat.coins.filter(function(c){c.y+=2.6;c.el.style.top=c.y+'%';if(c.y>=78&&c.y<90&&Math.abs(c.x-cat.x)<13){cat.n++;S.coins++;sfx('pop');c.el.remove();$('got').textContent='🪙 '+cat.n;$('coins').querySelector('b').textContent=S.coins;return false;}if(c.y>100){c.el.remove();return false;}return true;});
    if(tick%10===0){cat.left--;$('time').textContent='⏱ '+Math.max(0,cat.left);}
    if(cat.left<=0){clearInterval(catT);cat.done=true;cat.coins=[];save();sfx('win');draw();}},100);}
function drawDecor(){$('stage').style.backgroundImage='none';title('布ㄅㄨˋ置ㄓˋ','Decorate');$('stage').innerHTML=room(furnished()+me(null,null,'home')+pet(),true);
  spoken=['布置你的家','Decorate your home'];var keys=Object.keys(FURN);
  $('panel').innerHTML='<div class="grid">'+keys.slice(dpage*6,dpage*6+6).map(function(k){var f=FURN[k],o=S.decor.own[k];return tile('furn:'+k,f[3],f[0],f[1]+(o?'':' · 🪙'+f[2]),S.decor.on[k]?'on':(!o&&S.coins<f[2]?'dim':''));}).join('')+'</div>'+
    '<div class="row themes">'+THEMES.map(function(t){return '<button class="btn'+(S.theme===t[0]?' picked':'')+'" data-a="theme:'+t[0]+'">'+t[2]+' '+ruby(t[1])+'</button>'}).join('')+'</div>'+
    '<div class="row walls">'+WALLS.map(function(c,i){return '<button class="btn'+(S.wall===i&&!S.theme?' picked':'')+'" aria-label="wall color" data-a="wall:'+i+'" style="background:'+c+'"></button>'}).join('')+'<button class="btn more" aria-label="more decorations" data-a="dpage">▶</button></div>';}
function drawArt(){bg('house');title('畫ㄏㄨㄚˋ畫ㄏㄨㄚˋ','Art corner');
  $('stage').innerHTML='<canvas id="paper" width="480" height="360"></canvas>';
  $('panel').innerHTML=line('畫ㄏㄨㄚˋ一ㄧˋ張ㄓㄤ圖ㄊㄨˊ，可ㄎㄜˇ以ㄧˇ賺ㄓㄨㄢˋ金ㄐㄧㄣ幣ㄅㄧˋ！','Draw a picture and earn coins!')+
    '<div class="row walls">'+COLORS.map(function(c,i){return '<button class="btn'+(pen===c[0]?' picked':'')+'" aria-label="'+c[2]+'" data-a="pen:'+i+'" style="background:'+c[0]+'"></button>'}).join('')+'</div>'+
    '<div class="row"><button class="btn" data-a="clear">'+ruby('重ㄔㄨㄥˊ畫ㄏㄨㄚˋ')+' · Clear</button><button class="btn main" id="hang" data-a="hang">'+ruby('掛ㄍㄨㄚˋ起ㄑㄧˇ來ㄌㄞˊ')+' · +5 🪙</button></div>';
  paper();}
function paper(){var cv=$('paper'),x=cv.getContext('2d'),last=null;var st=$('stage'),pw=Math.min(st.clientWidth*.94,st.clientHeight*.94*4/3);cv.style.width=pw+'px';cv.style.height=pw*.75+'px';x.fillStyle='#fff';x.fillRect(0,0,480,360);x.lineCap=x.lineJoin='round';
  function at(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)*480/r.width,(e.clientY-r.top)*360/r.height];}
  cv.onpointerdown=function(e){e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}last=at(e);x.fillStyle=pen;x.beginPath();x.arc(last[0],last[1],7,0,7);x.fill();};
  cv.onpointermove=function(e){if(!last)return;var p=at(e);x.strokeStyle=pen;x.lineWidth=14;x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke();drawn+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;};
  cv.onpointerup=cv.onpointercancel=function(){last=null;};}
function drawRealty(){bg('town');title('房ㄈㄤˊ屋ㄨ店ㄉㄧㄢˋ','House shop');var H=HOUSES[houseAt];
  $('stage').innerHTML='<img class="bighouse" alt="" src="art/'+H[3]+'.webp">';
  var own=houseAt<=S.house,short=H[2]-S.coins;
  spoken=[plain(H[0]),H[1]];
  $('panel').innerHTML='<div class="grid two">'+HOUSES.map(function(h,i){return tile('house:'+i,pic(h[3]),h[0],h[1]+(i<=S.house?' ✓':' · 🪙'+h[2]),i===houseAt?'on':'')}).join('')+'</div>'+
    '<button class="btn main" data-a="move" '+(!own&&short<=0?'':'disabled')+'>'+(own?(houseAt===S.house?'You live here':'Already yours'):short>0?'Need '+short+' more 🪙':'Move in · 🪙'+H[2])+'</button>';}
function drawFriends(){bg('town');title('朋ㄆㄥˊ友ㄧㄡˇ','Friends');
  $('stage').innerHTML=Object.keys(FRIENDS).map(function(k,i){return '<div class="pal'+(k===friend?' sel':'')+'" style="left:'+(4+i*32)+'%">'+me(S.friends[k],FRIENDS[k][1],'friend')+'</div>'}).join('');
  var m=TALK[friend][talk%2];
  $('panel').innerHTML=line(m[0],m[1])+'<div class="grid">'+Object.keys(FRIENDS).map(function(k){return '<button class="tile'+(k===friend?' on':'')+'" data-a="pal:'+k+'"><span>'+ruby(FRIENDS[k][0])+'</span><small>'+FRIENDS[k][1]+'</small></button>'}).join('')+'</div>'+
    '<button class="btn main" data-a="dressup">👗 '+ruby('幫ㄅㄤ她ㄊㄚ打ㄉㄚˇ扮ㄅㄢˋ')+' · Dress her up</button>';}
function wardrobe(){
  var shop=screen==='shop';if(shop&&(!C[tab]||tab==='hair'))tab='top';bg(shop?'shop':'house');title(shop?'服ㄈㄨˊ裝ㄓㄨㄤ店ㄉㄧㄢˋ':who?FRIENDS[who][0]+'的ㄉㄜ˙衣ㄧ服ㄈㄨˊ':'衣ㄧ櫥ㄔㄨˊ',shop?'Clothing shop':who?'Dress up '+FRIENDS[who][1]:'Closet');
  var mine=lookOf(),look=copy(mine);if(trying&&!wearing(look,trying[0],trying[1]))put(look,trying[0],trying[1]);
  $('stage').innerHTML=shop?'<div class="booth'+(swish?' swish':'')+'"><span class="sign">'+ruby('試ㄕˋ衣ㄧ間ㄐㄧㄢ')+'</span>'+(trying?me(look):'')+'<i></i><i></i></div><button class="npc" data-a="hello" aria-label="Talk to Rosa"><img alt="" src="art/rosa.webp"></button>'+(hello?'<div class="bubble">'+ruby('歡ㄏㄨㄢ迎ㄧㄥˊ！試ㄕˋ試ㄕˋ看ㄎㄢˋ！')+'<small>Welcome! Try it on!</small></div>':''):who?me(look,FRIENDS[who][1],'friend'):me(look)+pet();
  swish=false;
  var pets=!shop&&tab==='pets',list;
  if(pets)list=S.pets;else list=C[tab].items.map(function(i){return i.id}).filter(function(id){return shop?PRICE[id]&&!owns(tab,id):owns(tab,id)||(who&&FRIENDS0[who][tab]===id)});
  var per=6,pages=Math.max(1,Math.ceil(list.length/per));page=Math.min(page,pages-1);
  if(tab==='pets')painting=false;
  var tabs=shop?TABS.slice(1):who?TABS:TABS.concat([['pets','寵ㄔㄨㄥˇ物ㄨˋ','Pets']]);
  var h='<div class="tabs" style="grid-template-columns:repeat('+tabs.length+',1fr)">'+tabs.map(function(t){return '<button data-a="tab:'+t[0]+'" class="'+(t[0]===tab?'on':'')+'">'+t[2]+'</button>'}).join('')+'</div>';
  if(painting){
    var none=(tab==='dress'&&!look.dress)||(tab==='acc'&&!look.acc.length)||((tab==='top'||tab==='bottom')&&look.dress);
    h+=none?line('先ㄒㄧㄢ穿ㄔㄨㄢ上ㄕㄤˋ才ㄘㄞˊ能ㄋㄥˊ換ㄏㄨㄢˋ顏ㄧㄢˊ色ㄙㄜˋ。','Put one on first, then change its color.'):'<div class="grid sw">'+COLORS.map(function(c,i){return '<button class="tile" data-a="color:'+i+'"><b style="background:'+c[0]+'"></b><span>'+ruby(c[1])+'</span></button>'}).join('')+'</div>';
    list=[];pages=1;
  } else if(showSkin){h+=line('選ㄒㄩㄢˇ一ㄧˊ個ㄍㄜ˙膚ㄈㄨ色ㄙㄜˋ。','Pick a skin color.')+'<div class="grid">'+DOLL.skins.map(function(c,i){return '<button class="tile'+((mine.skin!=null?mine.skin:1)===i?' on':'')+'" data-a="skin:'+i+'" aria-label="skin '+(i+1)+'"><i class="dot" style="background:'+c+'"></i></button>'}).join('')+'</div>';list=[];pages=1;
  } else h+='<div class="grid shop'+(shop?' shelfed':'')+'">';
  if(!painting&&!showSkin){
  h+=list.slice(page*per,page*per+per).map(function(id){
    if(pets)return tile('pet:'+id,pic(id),PETS[id][0],PETS[id][1],S.pet===id?'on':'');
    var it=DOLL.find(tab,id),on=shop?(trying&&trying[1]===id):wearing(mine,tab,id);
    return tile((shop?'try:':'wear:')+id,DOLL.thumb(tab,id),itemZh(it),it.en+(shop?' · 🪙'+PRICE[id]:''),on?'on':'');}).join('')+'</div>';
  }
  if(!painting&&!showSkin&&!list.length)h+=pets?line('去ㄑㄩˋ傳ㄔㄨㄢˊ送ㄙㄨㄥˋ門ㄇㄣˊ找ㄓㄠˇ寵ㄔㄨㄥˇ物ㄨˋ！','Find pets through the portal!'):line(shop?'都ㄉㄡ買ㄇㄞˇ完ㄨㄢˊ了ㄌㄜ˙！':'去ㄑㄩˋ商ㄕㄤ店ㄉㄧㄢˋ看ㄎㄢˋ看ㄎㄢˋ！',shop?'You bought them all!':'Visit the shop!');
  h+='<div class="row"><button class="btn pg" aria-label="previous page" data-a="pg:-1" '+(page?'':'disabled')+'>◀</button>';
  if(tab!=='pets')h+='<button class="btn pg'+(painting?' main':'')+'" aria-label="change color" data-a="paint">🎨</button>';
  if(!shop&&tab!=='pets')h+='<button class="btn pg'+(showSkin?' main':'')+'" aria-label="skin color" data-a="skinmode">🖐</button>';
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
  if(k==='walk'){sfx('tap');var to=SPOTS.filter(function(p){return p[0]===v})[0];walk([to[0],to[1],Math.min(100,to[2]+3)]);return;}
  if(k==='go'){sfx('tap');if(v==='shop'||v==='closet')tab='top';if(v==='closet')who=null;go(v);return;}
  if(k==='dressup'){sfx('tap');who=friend;tab='top';go('closet');return;}
  if(k==='pen'){pen=COLORS[+v][0];Array.prototype.forEach.call(document.querySelectorAll('.walls .btn'),function(b,i){b.classList.toggle('picked',i===+v)});return;}
  if(k==='clear'){drawn=0;paper();sfx('tap');return;}
  if(k==='hang'){if(drawn<250){spoken=['再多畫一點','Draw a little more first.'];document.querySelector('.line').innerHTML=ruby('再ㄗㄞˋ多ㄉㄨㄛ畫ㄏㄨㄚˋ一ㄧˋ點ㄉㄧㄢˇ！')+'<small>Draw a little more first.</small>';return;}
    var t=document.createElement('canvas');t.width=200;t.height=150;t.getContext('2d').drawImage($('paper'),0,0,200,150);S.art=t.toDataURL('image/jpeg',.7);S.coins+=5;save();sfx('win');go('house');return;}
  if(k==='pal'){friend=v;talk++;sfx('pop');}
  else if(k==='hello'){hello=!hello;sfx('pop');}
  else if(k==='pick'){pick=v;full=null;sfx('pop');}
  else if(k==='play'){playing=!playing;full=null;sfx('win');}
  else if(k==='give'){if(!(S.snacks[v]>0))return;S.snacks[v]--;full=pick;S.love[pick]=(S.love[pick]||0)+1;born=null;if(S.love[pick]>=3&&!S.babies[pick]){S.babies[pick]=1;born=pick;sfx('win');}else sfx('ding');save();}
  else if(k==='snackbuy'){var sn=SNACKS[v];if(S.coins<sn[2]){sfx('tap');return;}S.coins-=sn[2];S.snacks[v]=(S.snacks[v]||0)+1;sfx('ding');save();}
  else if(k==='sleep'){if(screen!=='house')return;asleep=!asleep;sfx('pop');}
  else if(k==='bed'){S.beds.all=((S.beds.all||0)+1)%BEDC.length;sfx('pop');save();}
  else if(k==='follow'){S.pet=S.pet===pick?null:pick;sfx('pop');save();}
  else if(k==='furn'){var F=FURN[v];if(!S.decor.own[v]){if(S.coins<F[2]){sfx('tap');return;}S.coins-=F[2];S.decor.own[v]=1;S.decor.on[v]=1;sfx('win');}else{S.decor.on[v]=!S.decor.on[v];sfx('pop');}save();}
  else if(k==='wall'){S.wall=+v;sfx('pop');save();}
  else if(k==='house'){houseAt=+v;sfx('tap');}
  else if(k==='move'){var Hs=HOUSES[houseAt];if(houseAt<=S.house||S.coins<Hs[2])return;S.coins-=Hs[2];S.house=houseAt;sfx('win');save();}
  else if(k==='grass'){if(visit.done||visit.out)return;if(+v===visit.grass){visit.out=true;visit.msg=['找ㄓㄠˇ到ㄉㄠˋ了ㄌㄜ˙！點ㄉㄧㄢˇ牠ㄊㄚ！','You found it! Tap it!'];sfx('win');}else{visit.msg=['這ㄓㄜˋ裡ㄌㄧˇ只ㄓˇ有ㄧㄡˇ葉ㄧㄝˋ子ㄗ˙。','Only leaves here.'];sfx('tap');}}
  else if(k==='paint'){painting=!painting;showSkin=false;sfx('tap');}
  else if(k==='skinmode'){showSkin=!showSkin;painting=false;sfx('tap');}
  else if(k==='skin'){lookOf().skin=+v;sfx('pop');save();}
  else if(k==='theme'){S.theme=v;sfx('pop');save();}
  else if(k==='dpage'){dpage=(dpage+1)%Math.ceil(Object.keys(FURN).length/6);sfx('tap');}
  else if(k==='pickup'){var f=FARM.filter(function(x){return x[0]===v})[0];if(ready[v]>Date.now())return;ready[v]=Date.now()+8000;S.ing[f[1]]=(S.ing[f[1]]||0)+1;sfx('pop');save();}
  else if(k==='make'){var need=MAKE[v];if(!Object.keys(need).every(function(i){return (S.ing[i]||0)>=need[i]})){sfx('tap');return;}Object.keys(need).forEach(function(i){S.ing[i]-=need[i]});S.snacks[v]=(S.snacks[v]||0)+1;sfx('win');save();}
  else if(k==='flip'){var i=+v;if(mem.done||mem.up.length>1||mem.up.indexOf(i)>=0||mem.got[mem.cards[i]])return;mem.up.push(i);sfx('tap');
    if(mem.up.length===2){if(mem.cards[mem.up[0]]===mem.cards[mem.up[1]]){mem.got[mem.cards[i]]=1;mem.up=[];sfx('ding');if(Object.keys(mem.got).length===4){mem.done=true;S.coins+=5;sfx('win');save();}}
      else memT=setTimeout(function(){mem.up=[];draw();},900);}}
  else if(k==='start'){startCatch();return;}
  else if(k==='color'){var c=COLORS[+v][0],L=lookOf();if(tab==='acc')L.acc.forEach(function(id){L.col['acc:'+id]=c});else L.col[tab]=c;sfx('pop');save();}
  else if(k==='tab'){tab=v;page=0;trying=null;}
  else if(k==='pg'){page+=+v;}
  else if(k==='meat'){if(S.coins<3)return;S.coins-=3;S.meat++;save();sfx('ding');visit={msg:null};}
  else if(k==='cook'){cook();return;}
  else if(k==='turn'){turn();return;}
  else if(k==='poof'){if(hunt.got[+v])return;hunt.got[+v]=true;S.meat++;save();sfx('pop');hunt.msg=['噗ㄆㄨ！拿ㄋㄚˊ到ㄉㄠˋ一ㄧˊ塊ㄎㄨㄞˋ肉ㄖㄡˋ。','Poof! You got one meat.'];}
  else if(k==='try'){trying=[tab,v];swish=true;sfx('pop');}
  else if(k==='buy'){if(!trying||PRICE[trying[1]]>S.coins)return;S.coins-=PRICE[trying[1]];S.own[trying[0]+':'+trying[1]]=1;if(!wearing(S.look,trying[0],trying[1]))put(S.look,trying[0],trying[1]);trying=null;sfx('win');save();}
  else if(k==='wear'){var L2=lookOf();if(tab!=='acc'&&tab!=='dress'&&wearing(L2,tab,v)&&!L2.dress)return;put(L2,tab,v);sfx('pop');save();}
  else if(k==='pet'){S.pet=S.pet===v?null:v;sfx('pop');save();}
  else if(k==='act'){var A=PLACES[screen].acts[+v];if(!visit.paid){visit.paid=true;S.coins+=2;save();visit.msg=[A[2],A[3]+' +2 🪙'];sfx('ding');}else{visit.msg=[A[2],A[3]];sfx('pop');}}
  else if(k==='coin'){if(!visit.coins[+v])return;visit.coins[+v]=null;S.coins++;sfx('ding');save();}
  else if(k==='catch'){if(!visit.out)return;var id=visit.animal,isNew=S.pets.indexOf(id)<0;visit.out=false;visit.done=true;if(isNew){S.pets.push(id);S.pet=id;}S.coins+=isNew?10:5;sfx('win');save();
    visit.msg=isNew?[PETS[id][0]+'是ㄕˋ你ㄋㄧˇ的ㄉㄜ˙寵ㄔㄨㄥˇ物ㄨˋ了ㄌㄜ˙！',PETS[id][1]+' is your pet now! +10 🪙']:[PETS[id][0]+'來ㄌㄞˊ打ㄉㄚˇ招ㄓㄠ呼ㄏㄨ！',PETS[id][1]+' says hello! +5 🪙'];}
  draw();
}
function speak(){try{KAVoice.stop();KAVoice.sayParts([[spoken[0],'zh-TW'],[spoken[1].replace(/\+\d+ 🪙/,''),'en-US']]);}catch(e){}}
document.querySelector('main').addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.getAttribute('data-a'));});
$('back').onclick=function(){sfx('tap');var up={grill:'butcher',closet:who?'friends':'house',memory:'arcade',catch:'arcade',decor:'house',petrooms:'house',art:'house',snack:'town'};go(up[screen]||'town');};
$('say').onclick=speak;
function slide(e){if(screen!=='catch'||!cat||(e.type==='pointermove'&&!e.buttons))return;var r=$('stage').getBoundingClientRect();cat.x=Math.max(8,Math.min(92,(e.clientX-r.left)/r.width*100));var bk=$('basket');if(bk)bk.style.left=cat.x+'%';}
$('stage').addEventListener('click',function(e){if(!ROAM[screen]||!$('walker'))return;var r=$('stage').getBoundingClientRect(),b=e.target.closest('[data-a]');
  if(!b){roam((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);return;}
  if(b.disabled)return;e.stopPropagation();var q=b.getBoundingClientRect(),a=b.getAttribute('data-a'),here=screen;
  roam((q.left+q.width/2-r.left)/r.width*100,(q.bottom-r.top)/r.height*100,function(){if(screen===here)act(a);});});
$('stage').addEventListener('pointerdown',slide);$('stage').addEventListener('pointermove',slide);
$('stage').addEventListener('click',function(e){if(screen!=='town'||e.target.closest('[data-a]'))return;var r=$('stage').getBoundingClientRect();
  walk([null,Math.max(4,Math.min(96,(e.clientX-r.left)/r.width*100)),Math.max(16,Math.min(100,(e.clientY-r.top)/r.height*100))]);});
$('stTitle').innerHTML=ruby('幼ㄧㄡˋ晴ㄑㄧㄥˊ的ㄉㄜ˙魔ㄇㄛˊ法ㄈㄚˇ小ㄒㄧㄠˇ鎮ㄓㄣˋ');
$('go').innerHTML='▶ '+ruby('開ㄎㄞ始ㄕˇ')+' Start';
$('go').onclick=function(){$('start').hidden=true;$('kaVer').hidden=true;sfx('win');go('town');};
$('voicePick').onclick=function(){try{KAVoice.picker()}catch(e){}};
$('reset').onclick=function(){try{KAKit.resetGate({kids:['nora','tester'],onReset:function(ks){(ks||[]).forEach(function(k){try{localStorage.removeItem(KEY+String(k).toLowerCase())}catch(e){}});load();}});}catch(e){}};
window.__test={state:function(){return {screen:screen,coins:S.coins,pets:S.pets.length,done:false}},act:act,go:go,
  solve:function(){if(screen==='grill'){cook();grill.v=70;turn();grill.v=70;turn();return;}if(screen==='wild'){act('poof:0');return;}if(screen==='coins'){visit.coins.forEach(function(c,i){if(c)act('coin:'+i)});act('grass:'+visit.grass);act('catch');}},rich:function(){S.coins=999;draw();}};
go('town');
})();
