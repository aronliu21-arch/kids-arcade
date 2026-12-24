const eastLines=[["Welcome to the Eastside! A blue heron has lost her way. Cross Lake Washington from Seattle to Bellevue. Turn the floating bridge pieces to make one road.","歡迎來到東岸！一隻大藍鷺迷路了。從西雅圖出發，轉動浮橋的橋段，把路接起來，越過華盛頓湖到貝爾維尤！"],["Follow the sound of falling water.","跟著嘩啦啦的水聲，找找瀑布。"],["Downtown Park has a waterfall 240 feet wide. People designed the canal and the pond. Our heron needs a quieter place where fish can hide.","市中心公園的瀑布有七十三公尺寬。水道和池塘都是人造的。大藍鷺想找個安靜、能讓小魚躲藏的地方。"],["Look for the glass towers above the trees.","找找看，樹梢上方的玻璃高樓。"],["Before these towers, families grew strawberries here. Japanese American farmers helped build the berry industry. In 1942 the government forced them from their homes. Many could not return to their farms.","高樓出現以前，這裡種滿了草莓。日裔美國農民幫助當地發展莓果產業。一九四二年，政府強迫他們離開家園，許多人再也沒能回到自己的農場。"],["Look for tall reeds beside a winding channel.","找找彎彎水道旁的蘆葦。"],["We’ve traveled south of downtown to Mercer Slough. Wetlands slow down water and trap bits of soil. See those reeds? Small fish can shelter there, and a hungry heron can hunt.","我們來到市中心南邊的默瑟濕地。濕地讓水流慢下來，留住泥沙。蘆葦能讓小魚躲藏，大藍鷺也能在這裡覓食。"],["She found her fishing spot! You connected two cities. Seattle lies west of Lake Washington, and Bellevue lies east.","大藍鷺找到捕魚的地方了！你把兩座城市連起來了。西雅圖在華盛頓湖西邊，貝爾維尤在東邊。"]];
eastLines.forEach(([a,b],i)=>{pair(a,b);recorded.add('0east'+i)});
addPairs(`Bellevue|貝爾維尤
Cross the lake|橫越華盛頓湖
Eastside|湖東區
Field notes|探險筆記
The missing heron|迷路的大藍鷺
Lake Washington|華盛頓湖
Downtown Park|市中心公園
Glass towers|玻璃高樓
Mercer Slough|默瑟濕地
Walk to the glow|走向光點
Return to Seattle|回西雅圖
Explore Bellevue|探索貝爾維尤
Find the heron|尋找大藍鷺
Tap to walk|輕點地面走動
Lake crossing|湖上浮橋
Two cities, one lake|一湖雙城
Seattle & Bellevue|西雅圖與貝爾維尤
Go to Bellevue|前往貝爾維尤
Read this page|朗讀本頁
Stop reading|停止朗讀
Next page|下一頁
Previous page|上一頁
Turn bridge|轉動橋面
Seattle waterfront|西雅圖海濱
Continue journey|繼續旅程
Story map|故事地圖
Start Seattle|從西雅圖開始
East bank|東岸
West bank|西岸
Walk along the waterfront|沿岸散步
Explore the park|探索公園
Lake explorer|湖畔探險家
Choose a city|選擇城市`);
function harbor(){
 let spokes='',cabins='';
 for(let i=0;i<24;i++){let a=i*Math.PI/12,x=100+90*Math.sin(a),y=100+90*Math.cos(a);spokes+='<path d="M100 100L'+x+' '+y+'"/>';cabins+='<g transform="translate('+x+' '+y+')"><g class="cab"><rect x="-6" y="-2" width="12" height="10" rx="3" fill="#226187" stroke="#fff" stroke-width="2"/><path d="M-5 6H5" stroke="#ffb64c" stroke-width="3"/></g></g>'}
 return '<svg class="wheel" viewBox="0 0 200 210"><path d="M55 206L100 100L145 206" stroke="#355967" stroke-width="10" fill="none"/><path d="M55 206L100 100L145 206" stroke="ivory" stroke-width="6" fill="none"/><g class="spin"><g fill="none" stroke="#fff" stroke-width="1.8"><circle cx="100" cy="100" r="90" stroke-width="5"/><circle cx="100" cy="100" r="79"/>'+spokes+'</g>'+cabins+'</g><circle cx="100" cy="100" r="9" fill="#e86233" stroke="#fff" stroke-width="3"/></svg><svg class="sail" viewBox="0 0 100 95"><path d="M4 78H95L79 90H19Z" fill="#9d3b24" stroke="#fff" stroke-width="3"/><path d="M53 4V80" stroke="#654430" stroke-width="3"/><path d="M49 7L48 72H8Q34 47 49 7" fill="#fffdf2"/><path d="M58 19Q81 40 89 72H58Z" fill="#ffce53"/></svg><div class="liner">'+gear(0)+'</div>'
}
function life(host,east=false){
 let el=document.createElement('div');el.className='life';el.setAttribute('aria-hidden','true');
 el.innerHTML=(east?'<i class="cascade"></i>':harbor())+Array.from({length:5},(_,j)=>'<div class="gull" style="top:'+(7+j*3)+'%;animation-delay:-'+j*6+'s;animation-duration:'+(19+j*3)+'s"><i></i><i></i></div>').join('')+Array.from({length:32},(_,i)=>'<i class="glint" style="left:'+(east?82+i%15:36+i*17%63)+'%;top:'+(east?54+i*11%24:62+i*7%26)+'%;animation-delay:-'+(i*.31)+'s"></i>').join('');host.append(el)
}
let walkKey=null;
window.addEventListener('keydown',e=>{if(!modal.classList.contains('open')&&!$('welcomeVoice')&&!stage.hidden&&walkKey&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();walkKey(e.key)}});
function roam(photo,pan,points,visitSpot,east=false){
 const hero=document.createElement('div');hero.className='walker';hero.innerHTML=avatarHtml();photo.append(hero);
 let x=points[0][0],y=92,tx=x,ty=y,frame=0,last=0,goal=-1;
 function paint(){hero.style.left=x+'%';hero.style.top=y+'%'}
 function frameMove(t){
 if(!photo.isConnected||stage.hidden)return;
 let dt=Math.max(1,t-last);last=t;let d=Math.hypot(tx-x,ty-y),m=Math.min(1,dt*.036/(d||1));
 x+=(tx-x)*m;y+=(ty-y)*m;paint();pan.scrollLeft=photo.clientWidth*x/100-pan.clientWidth/2;
 if(d>.08)frame=requestAnimationFrame(frameMove);else{hero.classList.remove('moving');frame=0;if(goal>=0&&!modal.classList.contains("open"))visitSpot(goal)}
 }
 function walk(a,b,id=-1){tx=Math.max(4,Math.min(96,a));ty=Math.max(80,Math.min(99,b));goal=id;hero.classList.toggle('reverse',tx<x);hero.classList.add('moving');if(!frame){last=performance.now();frame=requestAnimationFrame(frameMove)}}
 paint();let down;
 photo.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
 photo.addEventListener('click',e=>{if(e.target.closest('button')||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>10)return;let r=photo.getBoundingClientRect(),a=(e.clientX-r.left)/r.width*100;walk(a,(e.clientY-r.top)/r.height*100,points.findIndex(p=>Math.abs(p[0]-a)<4))});
 walkKey=k=>{if(photo.isConnected&&!$("launch")){let a=tx+(k==='ArrowRight'?5:k==='ArrowLeft'?-5:0);walk(a,ty+(k==='ArrowUp'?-6:k==='ArrowDown'?6:0),points.findIndex(p=>Math.abs(p[0]-a)<2.6))}};
 return i=>walk(points[i][0],94,i)
}
function startEast(phase='bridge'){
 ep=0;dest=places[0];inStory=true;getP().book??={};getP().book.wa??={};getP().book.wa.hometown=true;getP().book.wa.edition=4;getP().current=0;getP().eastPhase=phase;step=phase;save();stopVoice();stage.hidden=false;$('app').inert=true;stage.dataset.step='tour';stage.dataset.east='yes';
 stage.innerHTML='<section class="tour"><header><button id="atlasBack" class="glass">☰ Map</button><div>Bellevue</div><button class="glass" id="album">Album</button></header><div id="view" class="viewport"></div><footer><div class="narr"><button id="listen">▶</button><strong id="speaker"></strong><p id="line"></p></div><div id="tools"></div></footer></section>';
 $('album').onclick=album;$('atlasBack').onclick=leave;$('listen').onclick=narrate;
 const v=$('view'),tools=$('tools'),p=getP();
 function say(i,title){$('speaker').textContent=title;$('line').textContent=eastLines[i][0];cue('east'+i)}
 function act(title,fn){let b=document.createElement('button');b.className='btn primary';b.textContent=title;b.onclick=fn;tools.replaceChildren(b)}
 if(phase==='bridge'){
 v.classList.add('lake');v.innerHTML='<div class="bank">Seattle</div><div class="bank">Bellevue</div><div class="road"></div><strong>Lake Washington</strong>';
 let r=v.querySelector('.road');say(0,'Lake crossing');
 let angles=[1,3,2,1,3];angles.forEach((_,i)=>{let b=document.createElement('button');b.setAttribute('aria-label','Turn bridge '+(i+1));r.append(b);function update(){b.style.transform='rotate('+angles[i]*90+'deg)';b.classList.toggle('joined',angles[i]%2===0)}update();b.onclick=()=>{angles[i]++;update();ping();if(angles.every(x=>x%2===0)){r.classList.add('built');r.querySelectorAll('button').forEach(x=>x.disabled=true);ping(3);act('Explore Bellevue',()=>startEast('park'))}}});
 tools.textContent='West bank → East bank';return
 }
 let points=[[14,47,'Downtown Park'],[51,24,'Glass towers'],[86,57,'Mercer Slough']];
 v.innerHTML='<div id="pan"><div id="photo" class="east"></div></div><div class="meter"></div>';
 const pan=$('pan'),photo=$('photo');p.eastSeen??=[];
 let x=14;function size(){photo.style.width=Math.max(v.clientWidth,v.clientHeight*2)+'px';photo.style.height='100%';pan.scrollLeft=x*photo.clientWidth/100-pan.clientWidth/2}
 let ob=new ResizeObserver(()=>v.isConnected?size():ob.disconnect());ob.observe(v);size();
 let pins=points.map(([a,b,n],i)=>{let el=document.createElement('button');el.className='spot';el.style.left=a+'%';el.style.top=b+'%';el.setAttribute('aria-label',n);photo.append(el);el.onclick=()=>go(i);return el});
 life(photo,true);const go=roam(photo,pan,points,find,true);
 function meter(){v.querySelector('.meter').textContent=p.eastSeen.length+' / 3 discoveries';pins.forEach((b,i)=>{if(p.eastSeen.includes(i)){b.className='spot found';b.textContent='✓'}})}
 function find(i){if(!p.eastSeen.includes(i))p.eastSeen.push(i);meter();save();ping(2);say(i*2+2,points[i][2]);act(p.eastSeen.length===3?'Find the heron':'Another clue',search)}
 function search(){meter();let i=points.findIndex((_,j)=>!p.eastSeen.includes(j));if(i<0){p.eastDone=true;save();say(7,'Lake explorer');ping(3);if(!photo.querySelector('.heron'))photo.insertAdjacentHTML('beforeend','<svg class="heron" viewBox="0 0 120 160"><path stroke="#694e35" stroke-width="4" d="M45 90L44 154H60M57 90L64 149H79"/><path d="M9 106Q41 47 77 87Q94 81 71 57Q47 26 81 22" fill="#7699ae" stroke="#d6e2e9" stroke-width="10"/><path d="M12 105Q39 53 74 91L57 106Z" fill="#3c6280"/><circle cx="81" cy="21" r="11" fill="#f5f5e9"/><circle cx="84" cy="19" r="3"/><path d="M90 20L120 26L90 27Z" fill="#ff9e23"/></svg>');x=86;size();act('Return to Seattle',()=>{p.eastPhase=null;p.local7=true;enter(0,'scout')});return}
 say(i*2+1,'The missing heron');pins[i].classList.add('hint');act('Show me',()=>go(i))}
 search()
}
const notes=[["Before there was a skyline","高樓出現以前","Look at the water between the piers. For generations, Duwamish and other Coast Salish peoples traveled these waters in canoes. Villages near the river and bay were connected by water. Salmon runs brought food, and cedar supplied wood for homes and canoes. Today Coast Salish communities continue to fish, protect habitat and teach their languages. If the water were your main road, where would you build a village?","看看碼頭間的水面。杜瓦米什人和其他海岸薩利希族人世世代代划著獨木舟往來。河口和海灣的村落靠水路相連。鮭魚提供食物，雪松能蓋屋、造船。今天，族人仍在捕魚、保護棲地和傳承語言。如果河流就是大路，你會在哪裡蓋村子？"],["The city that rebuilt itself","大火後的西雅圖","In 1889 a fire spread through Seattle’s wooden business district. Wooden sidewalks helped the flames travel between buildings. When people rebuilt, they used more brick and stone and raised streets in low areas near the tideflats. Some old storefronts ended up below the new sidewalks. In Pioneer Square you can still find traces of that lower street level. Imagine looking out your old front window and seeing a wall!","一八八九年，西雅圖商業區發生大火。木造人行道讓火勢在房屋間蔓延。重建時，人們多用磚石，還墊高了潮灘旁低窪的街道。有些舊店面就這樣藏到人行道底下了。今天在先鋒廣場，還能找到舊街道的痕跡。想像一下，窗外突然變成一面牆！"],["Why build a flying saucer?","為什麼要蓋一艘飛碟？","In 1962 Seattle hosted a world’s fair about life in the future. Space travel was new and exciting. Designers gave the Space Needle a saucer-shaped top and put a turning restaurant inside. The tower stayed still while diners slowly saw the whole skyline. The monorail carried visitors from downtown to the fair. Both landmarks stayed when the fair ended. What would you build for a fair about the next century?","一九六二年，西雅圖舉辦以未來生活為主題的世界博覽會。那時大家對太空旅行充滿期待。設計師在太空針塔的飛碟裡放了一間旋轉餐廳。塔身不動，客人卻能看遍整座城市。單軌列車把遊客從市中心送到會場。這兩個地標都留了下來。換成你，會設計什麼？"],["Two kinds of water","兩種水，兩條路","Elliott Bay rises and falls with the tide. Lake Washington is fresh water and sits higher. At the Ballard Locks, gates close around a boat. Water enters or drains until the boat floats at the level on the other side. Then a gate opens. Salmon use a different route. Water spills through a stairway of pools, so fish can pause between short climbs. Which way would a boat going to sea move?","艾略特灣隨潮汐升降，淡水的華盛頓湖水位比較高。在巴拉德船閘，船進去後，閘門關起來。注水或排水讓船升降，等兩邊水位一樣，閘門才打開。鮭魚走的是另一條路。水順著一池池魚梯往下流，魚往上游時可以停下來休息。要出海的船會上升還是下降呢？"],["A road that floats","漂在水上的路","Seattle and Bellevue face each other across Lake Washington. Before the first floating highway bridge opened in 1940, people could ride a ferry or drive around the lake. The lake is deep and its bed is soft. Hollow concrete boxes called pontoons displace enough water to float and support the roadway. Anchors hold them in place. Today I-90 crosses by way of Mercer Island. A second route, State Route 520, crosses farther north.","西雅圖和貝爾維尤隔著華盛頓湖相望。一九四〇年第一座公路浮橋開通以前，大家可以坐渡船或繞著湖開車。湖水深，湖底又軟。中空的混凝土浮箱排開大量的水，靠浮力托起路面，再用錨固定。今天，九十號州際公路經過默瑟島，北邊還有五二〇號公路。"],["Strawberries beneath the skyline","高樓下的草莓田","Bellevue once had farms where streets and businesses stand today. Japanese American families cleared land, grew berries and sold fruit. During World War II, the U.S. government unjustly removed and imprisoned families because of their Japanese ancestry. Many lost farms or leases. After the war, new roads and housing changed the land again. Bellevue became a city in 1953. Whose stories would be missing if we only looked at the towers?","現在的街道和商店，以前有許多是農田。日裔美國家庭開墾土地、種莓果、賣水果。第二次世界大戰期間，美國政府因為他們的日本血統，不公平地強迫他們離家，並把他們關起來。許多人失去農場或租約。戰後道路和住宅增加，一九五三年貝爾維尤正式設市。只看高樓，會漏掉誰的故事？"],["A park or a wetland?","公園還是濕地？","At Downtown Park, water travels along a stepped canal and falls in a wide sheet into a reflecting pond. People planned that path. South of downtown, Mercer Slough is a wetland connected to Lake Washington. Water spreads between stems and roots. As it slows, soil settles out. Insects and small fish find shelter, and herons find food. Our picture joins two places. Look for a straight edge and a winding edge. Which did people design?","在市中心公園，水沿著階梯狀水道流下，形成一整片瀑布，落進倒影池。這條路是人設計的。市中心南邊的默瑟濕地連著華盛頓湖。水在植物的根和莖之間散開，流速變慢，泥沙沉下來。昆蟲和小魚找到藏身處，鷺鷥也有了食物。圖裡把兩地放在一起。找找筆直和彎曲的水岸，哪邊是人設計的？"]];
notes.forEach(([a,b,c,d])=>{pair(a,b);pair(c,d)});
function notesPage(n=0){
 stopVoice();open(notes[n][0],'<div class="bookpic '+(n>3?'belle':'')+'"></div><p class="passage">'+notes[n][2]+'</p><div class="turn"><button class="btn" id="prev" aria-label="Previous page">‹</button><button class="btn primary" id="readpage">Read this page</button><b>'+(n+1)+' / 7</b><button class="btn" id="next" aria-label="Next page">›</button></div>','note');
 $('prev').onclick=()=>notesPage((n+6)%7);$('next').onclick=()=>notesPage((n+1)%7);
 $('readpage').onclick=()=>{if(speechBusy){stopVoice();return}if(zh&&zhClips.has('0note'+n)){let token=++voiceId;player.src='zh/0note'+n+'.mp3';speechBusy=true;player.onended=player.onerror=()=>{if(token===voiceId)stopVoice()};player.play().catch(()=>{if(token===voiceId)stopVoice()})}else talk(notes[n][2]);$('readpage').textContent='Stop reading'}
}
function toolbar(){
 let bar=stage.querySelector('header,nav');if(!bar||bar.querySelector('.tools7'))return;
 let d=document.createElement('div');d.className='tools7';d.innerHTML='<button class="glass" data-raw data-switch>'+(zh?'English':'國語')+'</button>'+(ep===0?'<button class="glass notebook">Field notes</button>':'');
 d.firstChild.onclick=language;if(ep===0)d.lastChild.onclick=()=>notesPage(['bridge','park'].includes(step)?4:step==='home5'?3:step==='scout'?2:0);bar.append(d)
}
function titleScreen(){
 let cover=document.createElement('section');cover.id='launch';
 cover.innerHTML='<div class="titleart"></div><div class="front"><div class="crest">ATLAS QUEST</div><h1>Seattle & Bellevue</h1><p>Two cities, one lake</p><div class="modes" data-raw><button>English</button><button>繁體中文・國語</button></div><button class="btn primary" id="listenStart">▶ Listen to the story</button><button class="btn" id="readStart">Read on my own</button><button class="eastStart" id="skipLake">Go to Bellevue</button></div>';
 document.body.append(cover);stage.inert=true;
 let art=cover.firstChild;life(art);let modes=cover.querySelectorAll('.modes button');
 function mark(){modes.forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===zh))}
 modes.forEach((b,i)=>b.onclick=()=>{if(!!i!==zh){zh=!zh;storage.setItem('atlas.language',zh?'zh':'en');applyLang()}mark()});mark();
 function run(read,east){cover.remove();stage.inert=false;autoVoice=!read;if(east){getP().eastSeen=[];startEast()}else if(autoVoice&&hasVoice())playCue()}
 $('listenStart').onclick=()=>run(false,false);$('readStart').onclick=()=>run(true,false);$('skipLake').onclick=()=>run(false,true)
}
function flagArt(p){
 const name=p.country;
 return '<svg width="52" height="34" viewBox="0 0 60 38" role="img" aria-label="'+name+'"><rect width="60" height="38" fill="white"/>'+(name==='United States'?Array.from({length:7},(_,i)=>'<rect width="60" height="3" y="'+i*5.84+'" fill="#b3223b"/>').join('')+'<rect width="26" height="21" fill="#203865"/>'+Array.from({length:50},(_,i)=>'<circle r=".65" cx="'+(2+i%10*2.4)+'" cy="'+(2+Math.floor(i/10)*4)+'" fill="white"/>').join(''):name==='Canada'?'<path fill="#d02231" d="M0 0h15v38H0zM45 0h15v38H45zM30 6l3 8 5-2-2 7 6 1-10 6v6h-3v-6l-11-6 6-1-2-7 5 2z"/>':'<rect width="20" height="38" fill="#006747"/><rect x="40" width="20" height="38" fill="#c22"/><circle cx="30" cy="19" r="5" fill="#906741"/>')+'</svg>'
}
