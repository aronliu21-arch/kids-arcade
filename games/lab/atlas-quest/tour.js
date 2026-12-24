const stops=[
['Washington','Seattle','Start on the Pacific coast. A letter with no address has turned up in the northwestern United States.','Washington is the state just south of Canada. Look west of the mountains for Seattle, a city beside Puget Sound.','Jo found a letter folded into a boat. It says “Find the flying saucer that never leaves the ground.”',[
[26,14,'Space Needle','A saucer on a tall thin stem','The Space Needle was built for the 1962 World’s Fair. From up here, Jo spots something round that turns instead of flying.'],
[65,34,'Great Wheel','A wheel on the waterfront','The Great Wheel stands on a pier. From the very top you could see over the water. A scrap of yellow just sailed past!'],
[86,70,'Puget Sound','A white sail on blue water','That boat moves with the wind. The same gust swept a tiny paper boat away from Jo. Can we get it back?']]],
['California','San Francisco','Ben’s letter opens into a drawing of a tree. Follow the Pacific coast south from Washington, past Oregon.','California stretches along the ocean. San Francisco sits by a bay where ships pass under a giant bridge.','Bea has half a drawing and a riddle. “I have two towers, wear orange, and let ships sail under my feet.”',[
[63,25,'Golden Gate Bridge','Two orange towers joined by cables','The Golden Gate Bridge crosses the opening from the bay to the Pacific. The towers hold up the main cables. Look beneath them.'],
[78,55,'Pacific coast','White waves breaking against rocks','Waves crash on the coast. Cool fog rolls inland and brings moisture to the forests. Bea hears a soft thump behind us.'],
[21,32,'Coast redwoods','A giant trunk on the left','Coast redwoods can grow taller than any other trees. Our picture brings the forest close to the bridge. A tiny cone has fallen at our feet.']]],
['Arizona','Grand Canyon','The back of the drawing shows a blue ribbon cutting through a cake of many colors. Head inland into the Southwest.','Arizona is east of California. Our stop in northern Arizona is a canyon, a deep valley, rather than a city.','Eli’s museum model is upside down. “The river is in the sky! Can you find where it really belongs?”',[
[46,29,'Canyon walls','Stacked pink and orange stripes','The layers are rock. Many formed from sand or mud that piled up over time. The oldest layers in this stack lie at the bottom.'],
[66,59,'Colorado River','A blue ribbon far below','The river and erosion carved into these rocks over millions of years. The blue ribbon belongs deep inside the canyon.'],
[85,81,'Canyon rim','A plant with sword-shaped leaves','Some desert plants hold water in thick leaves. Eli points to a spiral shape on his museum card. Was there once a sea here?']]],
['New York','New York City','Eli’s model train has a silent whistle. Its next concert is across the United States on the Atlantic coast.','New York is both a state and a city. Albany is the state capital. New York City is at the southern tip of the state.','Lou’s musicians lost the directions to their concert. The ticket says “Meet the lady who holds a light above the water.”',[
[86,23,'Statue of Liberty','A raised torch in the harbor','France gave this statue to the United States. She stands on Liberty Island. The musicians must play on shore, across the water.'],
[51,20,'Manhattan','A skyscraper topped by a spire','Manhattan is an island and one of the five boroughs of New York City. There are train tracks beneath its busy streets.'],
[18,56,'Subway entrance','Stairs going underground','Subway trains run below many streets. Lou hears a little metallic clink on the steps. His whistle!']]],
['British Columbia','Vancouver','A reply to the concert comes from Canada. Cross the continent back to the Pacific. Something out at sea is singing along.','British Columbia is Canada’s westernmost province. Vancouver sits just north of Washington. Victoria is the provincial capital.','Mei recorded a squeak, a click, then a splash. “Was it a ship? Those white sails haven’t moved all morning.”',[
[69,43,'Canada Place','Pointed white sails along the pier','Those sails are part of a building! Canada Place stays put. Mei turns the microphone toward the mountains.'],
[62,15,'North Shore Mountains','Snow above the forest','The mountains rise north of the harbor. Water runs downhill toward the sea. Another click comes from below the dock.'],
[81,61,'The harbor','Blue water below the white sails','Orcas use clicks and listen for echoes to find food. Mei spots a fin. We need a closer look from shore.']]],
['Ontario','Toronto','Mei sends her recording east across Canada. A boy in Ontario insists he can see the same animal from his window.','Ontario touches four Great Lakes. Toronto is on Lake Ontario. Ottawa, also in Ontario, is Canada’s capital.','Noah saw a dark triangle glide across the lake. “An orca? In fresh water? Something about this feels fishy.”',[
[45,21,'CN Tower','A needle with a round lookout','The CN Tower rises above Toronto. Noah can see far across Lake Ontario from the observation deck.'],
[67,59,'Lake Ontario','Water at the foot of the skyline','Lake Ontario is fresh water. Orcas usually live in salt water. What else could have a fin that never bends?'],
[86,39,'Niagara Falls','A white curtain of falling water','This picture brings two places together. Niagara Falls is south of Toronto, along the US border. A red canoe is waiting back by the lake.']]],
['Québec','Québec City','The canoe carries an invitation written in French. Follow the water northeast into the province of Québec.','Québec City is the capital of Québec. It overlooks the St. Lawrence River, which carries water from the Great Lakes toward the Atlantic.','A feast starts at sunset. Rose left the recipe in a castle, but the castle has no king. Where should we look?',[
[51,24,'Château Frontenac','Green roofs and pointed towers','It looks like a castle, but it’s a hotel! The kitchen window is open. A red leaf blows toward the river.'],
[89,45,'St. Lawrence River','Tiny sails below the hill','Ships follow this river toward the Atlantic. The wind carried the recipe back uphill. Listen for rustling leaves.'],
[17,11,'Autumn canopy','A blaze of orange above the street','Maples can turn brilliant colors in autumn. Rose wrote the recipe on a leaf. Which one has pointed lobes?']]],
['Mexico City','Mexico City','One last envelope flutters south to Mexico. It has wings instead of a stamp. Who could have sent it?','Mexico City is the national capital. It is a federal entity of its own, surrounded on most sides by the separate State of Mexico.','Luz needs help with the parade. “One of my butterflies escaped! How can I tell a paper one from a real one?”',[
[49,29,'Cathedral towers','Two matching bell towers','The Metropolitan Cathedral faces the Zócalo, the main square. Bells ring above the crowd and orange wings flutter up.'],
[78,20,'Mountain skyline','A high snowy peak','Mexico City sits high in a valley. Many monarchs spend winter in mountain forests west of the city. The paper one should stay here.'],
[52,70,'The plaza','Open paving below the towers','A plaza is a public square. Dancers are gathering. A flash of orange trails a string. That must be Luz’s puppet!']]]
];
const codes=['US','CA','MX'],nation=['United States','Canada','Mexico'],palette=['#d5bf90','#84bd89','#ef956e'];
function chartAt(c,w,h,idx,level,t=1){
 const ctx=c.getContext('2d'),D=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*D)||c.height!==Math.round(h*D)){c.width=Math.round(w*D);c.height=Math.round(h*D)}
 ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,w,h);
 let place=places[idx],iso=codes[nation.indexOf(place.country)],nm=idx===7?'Distrito Federal':place.name;
 let boxes=[[-169,14,-49,78],iso==='CA'?[-141,40,-51,73]:iso==='MX'?[-119,13,-85,34]:[-128,23,-65,51],[[ -125,45,-116,50],[-125,32,-113,43],[-115,31,-108,38],[-81,40,-71,46],[-140,48,-113,61],[-96,41,-73,57],[-80,44,-56,63],[-99.42,19.02,-98.88,19.68]][idx]];
 function view(n){let [l,b,r,u]=boxes[n],k=Math.cos((b+u)*Math.PI/360),s=Math.min((w-30)/(r-l)/k,(h-32)/(u-b));return [s*k,s,(l+r)/2,(b+u)/2]}
 let p=view(Math.max(0,level-1)),q=view(level),[sx,sy,x,y]=q.map((z,i)=>p[i]+(z-p[i])*t),pt=(a,b)=>[w/2+(a-x)*sx,h/2+(y-b)*sy];
 ctx.lineJoin='round';for(let f of regions.features){let {name,iso_a2:key}=f.properties,hot=level===0?key===iso:name===nm;ctx.fillStyle=hot?'#ffcc59':level===0?palette[codes.indexOf(key)]:key===iso?'#97c99e':'#caddbf';ctx.strokeStyle=hot?'#93552b':'#528979';ctx.lineWidth=hot?1.7:.65;
 for(let poly of f.geometry.coordinates){ctx.beginPath();for(let ring of poly){let first=true;for(let [a,b] of ring){if(a>0)a-=360;let [X,Y]=pt(a,b);first?ctx.moveTo(X,Y):ctx.lineTo(X,Y);first=false}ctx.closePath()}ctx.fill('evenodd');ctx.stroke()}}
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#163d42';if(!level){nation.forEach((n,i)=>{if(n!==place.country||c===canvas)ctx.fillText(tr(n),...pt(...[[-99,38],[-112,57],[-103,23]][i]))})}
 return pt(...(level===2?[place.lon,place.lat]:level===1?[[-120,47],[-120,37],[-112,34],[-75,43],[-125,54],[-87,50],[-71,52],[-99.13,19.43]][idx]:[[-99,38],[-110,58],[-102,23]][nation.indexOf(place.country)]))
}
for(let f of regions.features)if(f.geometry.type==='Polygon')f.geometry.coordinates=[f.geometry.coordinates];
let tourFrame=0;
function visit(phase){
 let rec=getP().book[dest.id],s=stops[ep],e=episodes[ep],level=['country','region','city'].indexOf(phase);
 stopVoice();cancelAnimationFrame(tourFrame);stage.hidden=false;$('app').inert=true;stage.dataset.step='tour';step=phase;rec.step=phase;getP().current=ep;rec.views??=[];save();
 let labels=[dest.country,s[0],s[1]],scope=ep===7?['Country','Federal entity','Capital city']:['Country',ep<4?'State':'Province',ep===2?'National park':'City'];
 stage.innerHTML='<section class="tour"><header><button class="glass" id="atlasBack">☰ Map</button><div id="trail"></div><button class="glass" id="album">Album</button></header><div class="viewport" id="view"></div><footer><div class="narr"><button id="listen" aria-label="Read story aloud">▶</button><strong id="speaker"></strong><p id="line"></p></div><div id="tools"></div></footer></section>';
 let view=$('view'),tools=$('tools'),trail=$('trail');$('atlasBack').onclick=leave;$('album').onclick=album;$('listen').onclick=narrate;
 trail.textContent=[...new Set(labels.slice(0,level<0?3:level+1))].join('  ›  ');
 function say(name,text,key){stopVoice();$('speaker').textContent=name;$('line').textContent=text;phrase=name+'. '+text;cue(key)}
 function action(label,fn){let b=document.createElement('button');b.className='btn primary';b.textContent=label;b.onclick=fn;tools.append(b);return b}
 if(level>=0){
 let name=labels[level];view.innerHTML='<canvas></canvas><button class="pin">'+name+'</button><small>Natural Earth · N ↑</small>';let pin=view.querySelector('button'),c=view.querySelector('canvas');let start=performance.now();
 say(scope[level]+' · '+name,[s[2],s[3],s[4]][level],'map'+level);
 function paint(now){if(!view.isConnected||stage.hidden)return;let t=level?Math.min(1,(now-start)/1200):1;if(matchMedia('(prefers-reduced-motion: reduce)').matches)t=1;
 let [x,y]=chartAt(c,view.clientWidth,view.clientHeight,ep,level,t*t*(3-2*t));pin.hidden=t<1;let half=pin.offsetWidth/2+5;pin.style.setProperty('--half',half+'px');pin.style.setProperty('--x',x+'px');pin.style.setProperty('--offset',(x-Math.max(half,Math.min(view.clientWidth-half,x)))+'px');pin.style.top=y+'px';pin.classList.toggle('below',y<52);if(t<1)tourFrame=requestAnimationFrame(paint)}
 paint(start);let ob=new ResizeObserver(()=>{if(!view.isConnected)ob.disconnect();else if(performance.now()-start>1200)paint(start+1400)});ob.observe(view);
 tools.textContent=['Find the country on the map','Find the region in gold','Land on the marked spot'][level];pin.onclick=()=>{ping(2);visit(['region','city','scout'][level])};return}
 let scenes=s[5],selected=-1,focus=0;
 view.innerHTML='<div id="pan"><div id="photo"></div></div><div class="meter"></div>';let pan=$('pan'),photo=$('photo');
 function layout(){let w=Math.max(view.clientWidth,view.clientHeight*1.95),h=ep?view.clientHeight:w/2;photo.style.width=w+'px';photo.style.height=h+'px';photo.style.top=-(h-view.clientHeight)*.27+'px';if(!ep){photo.style.height=view.clientHeight+'px';photo.style.top='0'};pan.scrollLeft=w*focus/100-view.clientWidth/2}
 function meter(){view.querySelector('.meter').textContent=rec.views.length+' / 3 discoveries'}
 function search(){selected=-1;tools.replaceChildren();let n=scenes.findIndex((_,i)=>!rec.views.includes(i));if(n<0){say(e[1],'You found all three clues. Let’s solve the mystery together.','found');action('Meet '+e[1],()=>show('meet'));return}
 let x=scenes[n];say(s[1]+' · Look for…',x[3]+'. Drag the lens to inspect it, or tap the spot.','look'+n);action('Show me',()=>{focus=x[0];layout();lx=.5;ly=.77;zoom();go(n);photo.children[n].classList.add('hint');ping()});tools.prepend('Tap to walk  ')}
 function discover(i){lens.hidden=true;let x=scenes[i];focus=x[0];layout();selected=i;ping(2);if(!rec.views.includes(i))rec.views.push(i);photo.children[i].className='spot found';photo.children[i].textContent='✓';save();meter();say(x[2],x[4],'find'+i);tools.replaceChildren();if(rec.views.length===3)action('Meet '+e[1],()=>show('meet'));else action('Another clue',()=>{lens.hidden=false;lx=.48;ly=.74;search();zoom()})}
 scenes.forEach(([x,y,name],i)=>{let b=document.createElement('button');b.className='spot';b.setAttribute('aria-label',name);b.style.left=x+'%';b.style.top=y+'%';if(rec.views.includes(i)){b.classList.add('found');b.textContent='✓'}b.onclick=()=>go(i);photo.append(b)});
 if(!ep){photo.classList.add('sea');life(photo);let dock=document.createElement('div');dock.className='dock';photo.append(dock)}
 const go=roam(photo,pan,scenes,discover);
 let observer=new ResizeObserver(()=>{if(!view.isConnected)observer.disconnect();else {layout();zoom()}});observer.observe(view);focus=scenes[0][0];layout();meter();search();
  let lens=document.createElement('button');lens.id='lens';lens.setAttribute('aria-label','Magnifying glass');view.append(lens);
 let lx=.48,ly=.74,holding=false;
 function zoom(){
 let w=view.clientWidth,h=view.clientHeight,W=photo.clientWidth,H=photo.clientHeight,x=lx*w,y=ly*h;
 if(!ep){lens.style.backgroundImage='url(harbor.webp)';lens.style.backgroundSize=W*1.7+'px '+H*1.7+'px';lens.style.backgroundPosition=(lens.clientWidth/2-1.7*(pan.scrollLeft+x))+'px '+(lens.clientHeight/2-1.7*y)+'px';lens.style.left=x+'px';lens.style.top=y+'px';return}
 lens.style.left=x+'px';lens.style.top=y+'px';lens.style.backgroundSize=W*3.4+'px '+H*6.8+'px';lens.style.backgroundPosition=(lens.clientWidth/2-1.7*(ep%2*W+pan.scrollLeft+x))+'px '+(lens.clientHeight/2-1.7*(Math.floor(ep/2)*H+y))+'px'
 }
 function aim(v){let r=view.getBoundingClientRect();lx=Math.min(.98,Math.max(.02,(v.clientX-r.left)/r.width));ly=Math.min(.98,Math.max(.02,(v.clientY-r.top)/r.height));zoom()}
 lens.onpointerdown=v=>{holding=true;lens.setPointerCapture(v.pointerId);aim(v)};
 lens.onpointermove=v=>{if(holding)aim(v)};
 lens.onpointercancel=()=>holding=false;
 lens.onpointerup=v=>{if(!holding)return;holding=false;aim(v);let best=Infinity,idx=-1;
 scenes.forEach(([x,y],i)=>{let d=Math.hypot(x*photo.clientWidth/100-pan.scrollLeft-lx*view.clientWidth,y*photo.clientHeight/100-ly*view.clientHeight);if(d<best){idx=i;best=d}});
 if(best<lens.offsetWidth*.64)go(idx);else{tools.firstChild?.nodeType===3&&(tools.firstChild.textContent='Try a glowing spot. ')}};
 lens.onclick=v=>{if(!v.detail){let i=scenes.findIndex((_,i)=>!rec.views.includes(i));if(i>=0){focus=scenes[i][0];layout();photo.children[i].classList.add('hint');zoom()}}};
 pan.onscroll=zoom;zoom();

 let drag;pan.onpointerdown=v=>{if(v.pointerType==='mouse'&&v.target===photo){pan.setPointerCapture(v.pointerId);drag=[v.clientX,pan.scrollLeft]}};pan.onpointermove=v=>{if(drag)pan.scrollLeft=drag[1]+drag[0]-v.clientX};pan.onlostpointercapture=()=>drag=null
}
function overview(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const q=places.indexOf(dest);chartAt(canvas,w,h,q,0);
 const k=Math.cos(46*Math.PI/180),scale=Math.min((w-30)/120/k,(h-32)/64);
 let points=places.map((v,i)=>({v,p:[w/2+(v.lon+109)*scale*k,h/2+(46-v.lat)*scale]}));canvas.markerData=points;
 for(let {v,p} of [...points].sort((a,b)=>Number(a.v===dest)-Number(b.v===dest))){
 ct.fillStyle=v===dest?'#cc4828':'#174848';ct.strokeStyle='#fff';ct.lineWidth=2;ct.beginPath();ct.arc(...p,v===dest?9:6,0,Math.PI*2);ct.fill();ct.stroke()}
}
