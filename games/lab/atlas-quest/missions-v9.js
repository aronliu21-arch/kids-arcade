/* The local missions share accessible controls, but each has its own playfield. */
const v9short=[
[['This is Seattle! Salt water is west of us. Lake Washington is east. Bellevue is across the lake.','這裡是 Seattle！西邊是鹹水海灣，東邊是 Lake Washington。Bellevue 就在湖對岸。'],['Long ago, people traveled these waters in canoes. Native communities still live here today.','很久以前，人們划獨木舟往來這些水域。原住民族至今仍生活在這片土地上。'],['Find our two cities and the freshwater lake between them!','找出兩座城市，還有它們中間的淡水湖！']],
[['Seattle had a big fire in 1889. People rebuilt many buildings with brick and stone.','Seattle 在一八八九年發生大火。人們用磚和石頭重建許多房子。'],['Help rebuild the old street so neighbors can come back.','幫大家重建老街，讓鄰居可以回來。']],
[['Farmers bring food and flowers to Pike Place Market. Shoppers buy straight from them.','農夫把農產品和鮮花送到 Pike Place Market，大家可以直接向他們買東西。'],['Three customers need a basket of fresh produce. Can you pack their orders?','三位客人需要新鮮的農產品。你能幫他們裝好嗎？']],
[['Space Needle was built for a big fair in 1962. Its top looks like a round spaceship!','Space Needle 是為了一九六二年的大博覽會建造的。頂端像一個圓圓的太空船！'],['Visitors rode the Monorail to the fair. Today we can still see both!','遊客坐 Monorail 去博覽會。今天兩個地標都還在！'],['Find the three parts and build the tower.','找出三個零件，把塔組裝起來。']],
[['The lake is higher than the sea. A lock helps boats move up and down.','湖水比海水高。船閘可以幫船升高或降低。'],['A canal connects the sea and the lakes. Salmon have their own fish ladder.','運河把海和湖連起來。鮭魚有自己的魚梯。'],['Move our boat inside. Close one gate and let the water rise!','讓船進去，關上閘門，再讓水升高！']],
[['Ferries carry people and cars across Puget Sound to Bainbridge Island.','渡輪載人和汽車，穿過 Puget Sound，到 Bainbridge Island。'],['Our friend has the missing letter! Sail west to the island, then east to Seattle.','朋友找到遺失的信了！先往西開到島上，再往東回 Seattle。']],
[['The road across Lake Washington floats on giant concrete pontoons.','跨過 Lake Washington 的公路漂在巨大的混凝土浮筒上。'],['Let’s drive across I-90, through Mercer Island, and reach Bellevue.','我們開車走 I-90，經過 Mercer Island，到 Bellevue。']],
[['Before the tall buildings, Bellevue had many farms. Families grew berries.','高樓出現以前，Bellevue 有許多農田。許多家庭種莓果。'],['Put the farm, bridge and city pictures in the correct order.','把農場、橋梁和城市的圖片排好順序。']],
[['Downtown Park has a round path, a pond and a waterfall.','Downtown Park 有環形步道、池塘和瀑布。'],['Follow the heron south to the wetland.','跟著大藍鷺往南找到濕地。']],
[['Wetlands give fish and birds a place to live.','濕地讓小魚和鳥兒有家可住。'],['Reeds slow down the water. Small fish hide in shallow pools.','蘆葦讓水流慢下來。小魚躲在淺水池裡。'],['Plant reeds, help the fish, and pick up litter. Watch the heron come home!','種蘆葦、幫小魚、撿垃圾，看看大藍鷺回家！']]
];
const v9clues={
waters:[['Which city is between Puget Sound and Lake Washington?','哪座城市在 Puget Sound 和 Lake Washington 中間？'],['Find the freshwater lake between the cities.','找出兩座城市中間的淡水湖。'],['Which city is east of the lake?','哪座城市在湖的東邊？']],
park:[['Find the big park in downtown Bellevue.','找出 Bellevue 市中心的大公園。'],['Find the little bay west of Downtown Park.','找出 Downtown Park 西邊的小湖灣。'],['Follow the map south to the wetland.','沿著地圖往南找濕地。']]
};
const v9reasons={
waters:[['Seattle is on the west side of Lake Washington.','Seattle 位於 Lake Washington 西岸。'],['Lake Washington is fresh water; Puget Sound is salty.','Lake Washington 是淡水，Puget Sound 是鹹水。'],['Bellevue is on the east side of the lake.','Bellevue 位在湖的東岸。']],
park:[['Downtown Park is just inland from the bay.','Downtown Park 位在湖灣東邊，離岸邊不遠。'],['Meydenbauer Bay is connected to Lake Washington.','Meydenbauer Bay 和 Lake Washington 相通。'],['Mercer Slough is south of downtown near I-90.','Mercer Slough 位於市中心南邊，靠近 I-90。']]
};
const v9max={locate:3,build:3,market:3,tower:3,lock:4,ferry:6,bridge:3,timeline:3,habitat:3};
const v9mapFerry=['Ferry Terminal','Elliott Bay','Puget Sound','Eagle Harbor','Puget Sound','Elliott Bay','Ferry Terminal'];
const v9bridge=['Seattle','I-90','Mercer Island','Bellevue'];
const v9labels={apple:['Apple','蘋果'],pear:['Pear','梨子'],flower:['Flower','花朵']};
let v9TalkKey='',v9Error=false,v9Animate=false;
function v9Fruit(type){return '<i class="vfruit '+type+'" aria-hidden="true"></i>'}
function v9Pic(type){return '<i class="vpic '+type+'" aria-hidden="true"></i>'}
function v9Heron(){return '<div class="vheron" role="img" aria-label="'+bi('Great blue heron','大藍鷺')+'"><i class="hleg one"></i><i class="hleg two"></i><i class="hbody"></i><i class="hwing"></i><i class="hneck"></i><i class="hhead"></i><i class="hbeak"></i></div>'}
function v9Tile(label,kind,value){return {label,kind,value}}
function v9Mission(){
 const r=jr(),c=J[r.chapter],g=r.games[c.id]??={n:0,value:0,items:[]};
 if(!Number.isInteger(g.n)||g.n<0)g.n=0;g.value=Math.max(0,Math.min(12,Number(g.value)||0));
 const max=v9max[c.game],n=Math.min(g.n,max),finished=n===max,active=!finished;
 let title='',body='',hint='',choices=[],handler=null,extra=null;
 const guided=profile==='Milo'||v9Error||g.assist===n;
 const lesson=(a,b)=>bi(a,b);
 const ok=(msg)=>{if(!active)return;g.n++;g.assist=-1;g.value=0;v9Error=false;v9Animate=true;jFeedback=msg;jSave();ping(2);v9Mission()};
 const no=(msg)=>{if(!active)return;g.assist=n;v9Error=true;jFeedback=msg;jSave();v9Mission()};
 const select=(items,correct,reason)=>{choices=items;handler=val=>val===correct?ok(reason):no(bi('Let’s look again. ','再看看。')+reason)};
 if(c.game==='locate'){
  title=bi('Map detective','地圖小偵探');let tasks=c.tasks,target=tasks[n];let reason=finished?'':L(v9reasons[c.id][n]);
  hint=finished?bi('All three places found!','三個地點都找到了！'):profile==='Milo'?bi('Tap '+target+'.','點選 '+target+'。'):L(v9clues[c.id][n]);
  body=jMapArt({marks:tasks,active:guided?target:'',scale:c.city?'east':'wide',done:tasks.slice(0,n),interactive:active});
  if(active)select(tasks.map(x=>v9Tile(x,'pin',x)),target,reason);
 }
 if(c.game==='build'){
  title=bi('Rebuild Pioneer Square','重建 Pioneer Square');hint=finished?bi('The street has been rebuilt!','老街重建好了！'):[bi('Choose walls that resist fire better.','選擇比較耐火的牆面。'),bi('Choose strong sidewalks.','選擇堅固的人行道。'),bi('Give the low street a higher foundation.','把低窪的街道墊高。')][n];
  body='<div class="vscene rebuild9 '+(finished?'victory':'')+'"><div class="buildingrow">'+[0,1,2].map((i)=>'<div class="historicbuilding '+(n>=1?'brick':'ghost')+'"><div class="cornice"></div><div class="windows">'+Array.from({length:6},()=>'<i></i>').join('')+'</div><div class="shopdoor"></div></div>').join('')+'</div><div class="vsidewalk '+(n>=2?'stone':'')+'"></div><div class="vstreet '+(n>=3?'raised':'')+'"></div><div class="vtarget" id="vdrop">'+(finished?bi('Rebuilt!','重建完成！'):bi('Place material here','把材料放在這裡'))+'</div></div>';
  if(active){let opts=[[v9Tile(bi('Wood','木材'),'wood',1),v9Tile(bi('Brick','磚塊'),'brick',0)],[v9Tile(bi('Stone','石材'),'stone',0),v9Tile(bi('Dry boards','乾木板'),'wood',1)],[v9Tile(bi('Lower street','降低街道'),'lower',1),v9Tile(bi('Raise street','墊高街道'),'raise',0)]][n];select(opts,0,[bi('Brick does not burn as easily as wood.','磚塊不像木材那麼容易燃燒。'),bi('Stone is durable and less combustible.','石材耐用，也不容易燃燒。'),bi('Higher streets help protect low areas from water.','墊高街道可以幫助低窪處避開積水。')][n])}
 }
 if(c.game==='market'){
  title=bi('Pike Place Market orders','Pike Place Market 訂單');let types=['apple','pear','flower'],type=types[n]||'flower',qty=[3,profile==='Milo'?4:5,profile==='Nora'?9:6][n]||6;
  hint=finished?bi('Three happy customers!','三位客人都拿到訂單了！'):bi('Customer '+(n+1)+' needs '+qty+' '+v9labels[type][0].toLowerCase()+'s. Tap or drag them into the basket.','第 '+(n+1)+' 位客人需要 '+qty+(type==='flower'?' 朵':' 個')+v9labels[type][1]+'。點選或拖進籃子。');
  body='<div class="vscene market9"><div class="ordercard"><b>'+bi('Orders served','完成訂單')+' '+n+'/3</b><div class="orderdots">'+Array.from({length:finished?0:qty},(_,i)=>'<span class="'+(i<g.value?'filled':'')+'">'+v9Fruit(type)+'</span>').join('')+'</div></div><div class="produce9">'+(finished?'':Array.from({length:Math.max(0,12-g.value)},(_,i)=>'<button class="fruitpick" data-fruit="'+i+'" aria-label="'+bi('Pick '+v9labels[type][0],'拿'+v9labels[type][1])+'">'+v9Fruit(type)+'</button>').join(''))+'</div><div class="basket9" id="vdrop" role="group" aria-label="'+bi('Order basket','訂單籃子')+'">'+(finished?'<b>'+bi('All orders packed!','所有訂單完成！')+'</b>':Array.from({length:g.value},(_,i)=>'<button class="fruitremove" aria-label="'+bi('Remove item','拿出一個')+'">'+v9Fruit(type)+'</button>').join(''))+'</div><div class="counter9">'+(finished?'3 / 3':g.value+' / '+qty)+'</div></div>';
  if(active){const add=()=>{if(g.value<12){g.value++;jFeedback='';jSave();v9Mission()}},remove=()=>{if(g.value>0){g.value--;jFeedback='';jSave();v9Mission()}},pack=()=>g.value===qty?ok(bi('Perfect order! The customer is happy.','數量剛剛好！客人很開心。')):no(g.value<qty?bi('Add '+(qty-g.value)+' more.','還要再加 '+(qty-g.value)+' 個。'):bi('Take out '+(g.value-qty)+'.','要拿出 '+(g.value-qty)+' 個。'));
  choices=[v9Tile(bi('Add item','放入一個'),'plus','add'),v9Tile(bi('Remove item','拿出一個'),'minus','remove'),v9Tile(bi('Pack order','確認訂單'),'basket','pack')];handler=v=>({add,remove,pack}[v])();extra=()=>{stage.querySelectorAll('.fruitpick').forEach(b=>v9Drag(b,$('vdrop'),add));stage.querySelectorAll('.fruitremove').forEach(b=>b.onclick=remove)}}
 }
 if(c.game==='tower'){
  title=bi('Build Space Needle','組裝 Space Needle');hint=finished?bi('Your tower is complete!','高塔完成了！'):[bi('Start with the part that holds the tower to the ground.','先找出固定高塔的底部。'),bi('What holds the observation level high in the sky?','什麼支撐高空中的觀景台？'),bi('Finish with the round observation deck.','最後裝上圓形觀景台。')][n];
  body='<div class="vscene tower9"><div class="towerframe"><div class="tantenna '+(n>=3?'built':'')+'"></div><div class="tdeck '+(n>=3?'built':'')+'"></div><div class="tstem '+(n>=2?'built':'')+'"></div><div class="tbase '+(n>=1?'built':'')+'"></div></div><div class="vtarget" id="vdrop">'+(finished?bi('1962 World’s Fair','一九六二年世界博覽會'):bi('Drop the next part here','把下一個零件放在這裡'))+'</div></div>';
  if(active)select([v9Tile(bi('Observation deck','觀景台'),'deck',2),v9Tile(bi('Foundation','基座'),'base',0),v9Tile(bi('Supports','支柱'),'stem',1)],n,[bi('A strong foundation supports the whole tower.','穩固的基座支撐整座塔。'),bi('The tall supports carry the weight of the deck.','高聳的支柱承托觀景台的重量。'),bi('Visitors can look out over the city from the deck.','遊客可以從觀景台俯瞰城市。')][n]);
 }
 if(c.game==='lock'){
  title=bi('Operate Ballard Locks','操作 Ballard Locks');hint=finished?bi('The boat safely reached freshwater!','船安全抵達淡水端！'):[bi('Let the boat enter from the sea.','讓船從海水端進來。'),bi('Close the sea gate before changing the water level.','改變水位前先關海側閘門。'),bi('Raise the water until it matches the freshwater side.','讓閘室水位升到和淡水端一樣高。'),bi('Both sides match! Open the lake gate.','兩側水位一樣了！打開湖側閘門。')][n];
  const h=n>=3?62:30,x=n>=4?85:n>=1?50:14,px=n===1?14:n===4?50:x,ph=n===3?30:h;
  body='<div class="vscene locks9"><div class="locklabel l">'+bi('Sea / salt','海・鹹水')+'</div><div class="locklabel m">'+bi('Lock chamber','閘室')+'</div><div class="locklabel r">'+bi('Lake / fresh','湖・淡水')+'</div><div class="water9 salt9"></div><div class="water9 chamber9 '+(v9Animate&&n===3?'filling':'')+'" style="--level:'+h+'%"></div><div class="water9 fresh9"></div><div class="gate9 sea '+(n>=2?'closed':'')+'"></div><div class="gate9 lake '+(n<4?'closed':'')+'"></div><div class="boat9 '+(v9Animate?'move':'')+'" style="--x:'+x+'%;--y:'+h+'%;--px:'+px+'%;--py:'+ph+'%">'+gear(0)+'</div><div class="level9 '+(n>=3?'match':'')+'">'+(n>=3?bi('Water levels match','水位相同'):bi('Different water levels','水位不同'))+'</div></div>';
  if(active)select([v9Tile(bi('Move boat','開船進入'),'boat',0),v9Tile(bi('Close sea gate','關閉海側閘門'),'gate',1),v9Tile(bi('Fill chamber','注水'),'water',2),v9Tile(bi('Open lake gate','打開湖側閘門'),'open',3)],n,[bi('The sea gate is open at the same water level.','海側閘門開著，水位也相同。'),bi('The closed gate keeps water in the chamber.','關起來的閘門能把水留在閘室。'),bi('The boat rises as water fills the chamber.','水注入閘室後，船就上升了。'),bi('Matching water levels let the boat pass safely.','水位相同，船才能安全通過。')][n]);
 }
 if(c.game==='ferry'||c.game==='bridge'){
  let ferry=c.game==='ferry',path=ferry?v9mapFerry:v9bridge,target=path[n+1],choicesNames=ferry?path.slice(0,4):['SR 520','I-90','Mercer Island','Bellevue'];
  title=ferry?bi('Ferry captain','渡輪船長'):bi('Cross Lake Washington','橫越 Lake Washington');
  hint=finished?(ferry?bi('Back in Seattle, with the missing letter!','帶著失落的信回到 Seattle！'):bi('Welcome to Bellevue!','歡迎來到 Bellevue！')):ferry?bi((n===3?'Letter collected! Return east to ':n<3?'Sail west to ':'Return east to ')+target+'. Drag the ferry or tap the map.',''+(n===3?'拿到信了！':'')+'往'+(n<3?'西':'東')+'到 '+target+'。拖曳渡輪或點地圖。'):[bi('Find the southern floating highway.','找出南邊的浮橋公路。'),bi('Cross the island in the middle of the lake.','經過湖中央的島。'),bi('Drive east to the city.','往東開到城市。')][n];
  body='<div class="route9">'+jMapArt({route:ferry?path.slice(0,4):path,here:path[n],marks:choicesNames,active:guided||ferry?target:'',scale:ferry?'ferry':'east',interactive:active,vehicle:ferry?'boat':'car'})+'<div class="routebadge">'+(ferry&&n>=3?bi('Letter collected','信已拿到'):bi('You are here','目前位置'))+' · '+path[n]+'</div>'+(ferry&&active?'<div class="ferrydirection" role="status"><b>'+ (n<3?'←':'→')+'</b><span>'+ (n<3?bi('WEST · to Bainbridge Island','向西・前往 Bainbridge Island'):bi('EAST · back to Seattle','向東・返回 Seattle'))+'</span></div>':'')+'</div>';
  if(active){select(choicesNames.map(x=>v9Tile(x,'pin',x)),target,ferry?bi('Follow the water route. West is left; east is right.','沿著水路。左邊是西，右邊是東。'):bi('I-90 is the southern route across Mercer Island.','I-90 是通過 Mercer Island 的南側路線。'));extra=()=>{let boat=stage.querySelector('.mapboat'),svg=boat?.ownerSVGElement;if(!boat)return;let pos=jp[path[n]],goal=jp[target],move=(x,y)=>boat.setAttribute('transform','translate('+x+' '+y+')');if(v9Animate&&n>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let prev=jp[path[n-1]];boat.animate([{transform:'translate('+prev[0]+'px,'+prev[1]+'px)'},{transform:'translate('+pos[0]+'px,'+pos[1]+'px)'}],{duration:700,easing:'ease-out'})}
   let drag=false,coord=e=>{let p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};boat.style.touchAction='none';boat.style.cursor='grab';boat.onpointerdown=e=>{drag=true;boat.getAnimations().forEach(a=>a.cancel());boat.setPointerCapture(e.pointerId)};boat.onpointermove=e=>{if(drag){let p=coord(e);move(p.x,p.y)}};boat.onpointercancel=()=>{drag=false;move(pos[0],pos[1])};boat.onpointerup=e=>{if(!drag)return;drag=false;let p=coord(e);move(pos[0],pos[1]);if(Math.hypot(p.x-goal[0],p.y-goal[1])<33)handler(target);else no(bi('Try bringing the vehicle to the next map location.','試著把交通工具移到下一個地點。'))}}}
 }
 if(c.game==='timeline'){
  title=bi('Bellevue through time','Bellevue 時光旅行');let items=[v9Tile(bi('Berry farms','莓果農田'),'berries',0),v9Tile(bi('Floating bridge, 1940','一九四〇年浮橋'),'bridge',1),v9Tile(bi('Bellevue city, 1953','一九五三年 Bellevue 設市'),'city',2)];
  hint=finished?bi('History is in the correct order!','歷史順序完全正確！'):bi('Place the next event from earliest to latest.','依照事件發生的先後順序排列。');
  body='<div class="vscene timeline9">'+items.map((o,i)=>'<div class="historyslot '+(i<n?'filled':'')+'" '+(i===n?'id="vdrop"':'')+'>'+ (i<n?v9Pic(o.kind)+'<b>'+o.label+'</b>':'<b>'+ (i===n?bi('Place here','放在這裡'):'?')+'</b>')+'</div>').join('')+'</div>';
  if(active)select([items[2],items[0],items[1]].filter(o=>o.value>=n),n,[bi('Farms were here before the floating bridge.','浮橋以前這裡就有農場。'),bi('The first Lake Washington floating bridge opened in 1940.','第一座 Lake Washington 浮橋在一九四〇年開通。'),bi('Bellevue incorporated as a city in 1953.','Bellevue 在一九五三年正式成為城市。')][n]);
 }
 if(c.game==='habitat'){
  title=bi('Restore the heron habitat','修復大藍鷺棲地');hint=finished?bi('The heron has come home!','大藍鷺回家了！'):[bi('Plant native reeds near the water.','在水邊種原生蘆葦。'),bi('Create a shallow pool so small fish can hide.','營造淺水池，讓小魚躲藏。'),bi('Tap each piece of litter to remove it.','點一下垃圾，把它們一一撿起。')][n];
  let trash=Array.isArray(g.items)?g.items:[];body='<div class="vscene wetland9"><div class="pool9 '+(n>=2?'healthy':'')+'"></div>'+(n>=1?Array.from({length:16},(_,i)=>'<i class="reed9" style="left:'+(6+i*5.5)+'%;bottom:'+(14+(i%3)*8)+'%;--lean:'+(-19+i%7*6)+'deg"></i>').join(''):'')+(n>=2?'<div class="fish9"><i></i><i></i><i></i></div>':'')+(n===2?[0,1,2].filter(i=>!trash.includes(i)).map(i=>'<button class="trash9 trash'+i+'" data-trash="'+i+'" aria-label="'+bi('Pick up litter','撿垃圾')+'"><i></i></button>').join(''):'')+(finished?v9Heron():'')+'<div class="vtarget" id="vdrop">'+(finished?bi('Habitat restored!','棲地修復完成！'):n===2?trash.length+'/3 '+bi('litter collected','件垃圾已撿起'):bi('Restore the wetland here','在這裡修復濕地'))+'</div></div>';
  if(active&&n<2)select([v9Tile(bi('Native reeds','原生蘆葦'),'reeds',0),v9Tile(bi('Shallow pool','淺水池'),'pool',1),v9Tile(bi('Pavement','水泥地'),'stone',2)],n,n===0?bi('Plant roots slow the water and hold soil.','植物的根讓水流慢下來，也固定土壤。'):bi('Shallow water gives fish a hiding place.','淺水讓小魚有地方躲藏。'));
  if(active&&n===2){const collect=i=>{if(trash.includes(i))return;trash.push(i);g.items=trash;if(trash.length===3)ok(bi('Clean water and healthy plants bring the heron home.','乾淨水源和健康植物讓大藍鷺回家。'));else{jFeedback=bi('Great! '+(3-trash.length)+' pieces left.','太棒了！還有 '+(3-trash.length)+' 件。');jSave();v9Mission()}};choices=[v9Tile(bi('Pick up nearest litter','撿起最近的垃圾'),'basket','pick')];handler=()=>collect([0,1,2].find(i=>!trash.includes(i)));extra=()=>stage.querySelectorAll('[data-trash]').forEach(b=>b.onclick=()=>collect(+b.dataset.trash))}
 }
 if(c.game==='lock'&&n>0&&v9Animate)jFeedback+='';if(finished){v9Error=false;jFeedback=jFeedback||bi('Look at what you accomplished!','看看你完成的成果！')}
 jSet(jHeader(L(c.place))+'<main class="jgame v9game"><section class="jplay"><div class="vmissionbar"><span>'+title+'</span><b>'+n+' / '+max+'</b></div><div class="vminiprogress"><i style="width:'+n/max*100+'%"></i></div>'+body+'</section><section class="jcontrols"><div class="vguide"><div class="vguideface">'+avatarHtml()+'</div><div><b>'+bi('Jo’s mission','小喬的任務')+'</b><h2>'+title+'</h2></div></div><p class="v9hint">'+hint+'</p><div class="jchoices" id="jchoices"></div><p class="jfeedback '+(v9Error?'wrong':'')+'" role="status">'+jFeedback+'</p><div class="v9tools"><button id="jvoice" class="jsoft">'+bi('Listen','朗讀')+'</button><button id="jread" class="jsoft">'+bi('Review story','複習故事')+'</button>'+(finished?'':('<button id="jhelp" class="jsoft">'+bi('Hint','提示')+'</button>'))+'</div></section></main>');
 if(finished){$('jchoices').append(jAct(bi('Collect journal page','收集筆記'),()=>{jFeedback='';v9TalkKey='';jComplete()},'jprimary','jclaim'))}
 else {choices.forEach((o,i)=>{let b=jAct(o.label,()=>handler(o.value),'jchoice vcard','jc'+i);b.dataset.val=o.value;if(c.game==='lock'&&v9Animate&&Number(o.value)===n){b.classList.add('jnextcue');b.setAttribute('aria-description',bi('Next step','下一個步驟'))}b.innerHTML=v9Pic(o.kind)+'<span>'+o.label+'</span>';$('jchoices').append(b);if($('vdrop')&&['build','tower','timeline','habitat'].includes(c.game)&&c.game!=='habitat' || $('vdrop')&&c.game==='habitat'&&n<2)v9Drag(b,c.game==='timeline'?$('vdrop'):($('vdrop').closest('.vscene')||$('vdrop')),()=>handler(o.value))});
  stage.querySelectorAll('.jpin').forEach(pin=>{let action=()=>handler(pin.dataset.place);pin.onclick=action;pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}}});
  $('jhelp').onclick=()=>{g.assist=n;jSave();jFeedback=c.game==='locate'?L(v9reasons[c.id][n]):hint;v9Error=false;v9TalkKey='';v9Mission()};extra?.();
 }
 $('jread').onclick=()=>{r.screen=r.resume='story';r.page=c.pages.length-1;jSave();jStory()};
 $('jvoice').onclick=()=>jSpeak(zh?hint+(jFeedback?' '+jFeedback:''):hint);
 let key=profile+':'+c.id+':'+n+':'+zh+':'+(v9Error?jFeedback:'');if(r.voice&&v9TalkKey!==key){v9TalkKey=key;jSpeak(v9Error&&(zh||jClipMap.en.has(jFeedback))?jFeedback:hint,undefined,true)}v9Animate=false;
}
// Supports touch/mouse dragging and click/keyboard fallbacks without double firing.
function v9Drag(button,drop,apply){
 let start=null,moved=false,ghost=null;
 const clean=()=>{ghost?.remove();ghost=null;start=null};
 button.style.touchAction='none';
 button.onpointerdown=e=>{if(e.button!==0)return;start=[e.clientX,e.clientY];moved=false;button.setPointerCapture(e.pointerId)};
 button.onpointermove=e=>{if(!start)return;if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>8&&!moved){moved=true;ghost=button.cloneNode(true);ghost.removeAttribute('id');ghost.classList.add('dragghost9');document.body.append(ghost)}if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}};
 button.onpointerup=e=>{if(!start)return;let b=drop.getBoundingClientRect(),inside=e.clientX>=b.left-24&&e.clientX<=b.right+24&&e.clientY>=b.top-24&&e.clientY<=b.bottom+24;let go=moved&&inside;clean();if(go){apply()}};
 button.onpointercancel=()=>{moved=true;clean()};button.onclick=e=>{if(moved){moved=false;e.preventDefault();return}apply()};
}
