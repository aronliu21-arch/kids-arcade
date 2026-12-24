const homeText=["Welcome home! We live in Seattle, in Washington State. But which city is our capital? Look south of Seattle for Olympia.","There’s Olympia! Now look east. The Cascade Mountains catch rain and snow. Can you find Mount Rainier, the big volcano?","Beyond the mountains, the land gets much drier. Find Yakima, where farmers bring water to thirsty apple trees.","Aha! A tiny apple is drawn on the letter. In the Yakima Valley, farmers use irrigation to water their orchards. Pick three red apples for Seattle!","Back across the mountains to Pike Place Market! Farmers first sold food here in nineteen oh seven. Put apples on the scale until both sides balance.","A silver fish is hiding under the apples! At the Ballard Locks, salmon swim up a fish ladder. Help this one climb, one pool at a time.","The salmon made it! Now it can swim toward Lake Washington. Our letter has one last picture. A ferry! Find it on Elliott Bay.","The ferry is heading west from Seattle to Bainbridge Island. Steer through the glowing buoys to deliver the letter to Ben!"];
homeText.forEach((_,i)=>recorded.add('0home'+i));
function hometown(n){
 stopVoice();cancelAnimationFrame(tourFrame);
 const rec=getP().book.wa;step=rec.step='home'+n;save();
 stage.dataset.step='tour';stage.hidden=false;$('app').inert=true;
 const titles=['Our state capital','The Cascades','East of the mountains','Yakima Valley','Pike Place Market','Ballard Locks','Elliott Bay','Seattle → Bainbridge Island'];
 stage.innerHTML='<section class="tour hometown"><header><button class="glass" id="atlasBack">☰ Map</button><div>Washington &nbsp; / &nbsp; '+(n+1)+' of 8</div><button class="glass" id="album">Album</button></header><div id="field" class="viewport"></div><footer><div class="narr"><button id="listen">▶</button><strong>'+titles[n]+'</strong><p id="line"></p></div><div id="tools"></div></footer></section>';
 const f=$('field'),tools=$('tools'),line=$('line');line.textContent=homeText[n];
 $('atlasBack').onclick=leave;$('album').onclick=album;$('listen').onclick=narrate;
 cue(step);
 let done=false;
 function btn(name,cls,fn,parent=f){let b=document.createElement('button');b.className=cls;b.textContent=name;b.onclick=()=>{if(!done)fn(b)};parent.append(b);return b}
 function place(b,x,y){b.style.left=x+'%';b.style.top=y+'%';return b}
 function hint(s){tools.textContent=s}
 function win(info,next){
  done=true;ping(3);f.classList.add('solved');f.querySelectorAll('button').forEach(b=>b.disabled=true);
  let card=document.createElement('div');card.className='discovery';card.textContent=info;f.append(card);tools.replaceChildren();
  let b=document.createElement('button');b.className='btn primary';b.textContent=next;b.onclick=()=>{stopVoice();if(n===7){rec.harbor=true;save();winMission('You crossed Puget Sound from Seattle to Bainbridge Island!')}else hometown(n+1)};tools.append(b)
 }
 if(n<3){
  let c=document.createElement('canvas');f.append(c);
  let names=['Olympia','Mount Rainier','Yakima'],points=[[-122.9,47.04],[-121.76,46.85],[-120.5,46.6],[-122.33,47.61]];
  let pins=[...names,'Seattle'].map((name,i)=>btn(name,'town p'+i,b=>{
   if(i!==n){hint(['Look southwest of Seattle for the capital.','Find the peak between Olympia and Yakima.','Go east, to the right of the mountain.'][n]);f.querySelector('.p'+n).classList.add('tip');return}
   b.classList.add('tip');win(['Olympia is the capital. Seattle is Washington’s largest city.','Mount Rainier is a volcano. Snowmelt feeds rivers below.','Yakima lies east of the Cascades, in their rain shadow.'][n],['Find the volcano','Cross the Cascades','Visit the orchard'][n])
  }));
  function paint(){
   let w=f.clientWidth,h=f.clientHeight;chartAt(c,w,h,0,2);let k=Math.cos(47.5*Math.PI/180),s=Math.min((w-30)/9/k,(h-32)/5);
   points.forEach(([lon,lat],i)=>{let b=pins[i],x=w/2+(lon+120.5)*k*s,y=h/2+(47.5-lat)*s;
    let cx=[.19,.5,.81,.35][i]*w,cy=[.63,.79,.54,.23][i]*h;
    cx=Math.max(b.offsetWidth/2+4,Math.min(w-b.offsetWidth/2-4,cx));cy=Math.min(h-30,Math.max(30,cy));
    b.style.left=cx+'px';b.style.top=cy+'px';
    let ctx=c.getContext('2d');ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.strokeStyle='#123f49';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle='#bd3e21';ctx.fill();ctx.stroke()
   })
  }
  let ob=new ResizeObserver(()=>f.isConnected?paint():ob.disconnect());ob.observe(f);paint();hint('Find '+names[n]);return
 }
 let scene=document.createElement('div');scene.className='seaPic';f.append(scene);
 scene.style.backgroundPosition=[null,null,null,'left top','right top','left bottom','right bottom'][n]||'right bottom';
 if(n===3){
  let count=0;hint('Basket • 0 / 3');
  [[16,25],[44,42],[75,29]].forEach(([x,y],i)=>{
   let b=place(btn('','apple',b=>{b.disabled=true;b.classList.add('picked');ping(2);hint('Basket • '+(++count)+' / 3');if(count===3)win('The crate is addressed to Pike Place Market, Seattle.','Take the apples west')}),x,y);b.setAttribute('aria-label','Pick apple '+(i+1))
  })
 }else if(n===4){
  let qty=0,target=profile==='Nora'?7:profile==='Lucas'?5:3;
  scene.innerHTML='<div class="balance"><div class="beam"><div class="pan"></div><div class="pan fixed">'+target+'</div></div></div>';
  const draw=()=>{scene.querySelector('.beam').style.transform='rotate('+Math.max(-14,Math.min(14,(target-qty)*5))+'deg)';scene.querySelector('.pan').textContent=qty;hint(qty+' of '+target+' apples');if(qty===target)win('Balanced! A silver fish marks the next stop, the Ballard Locks.','Follow the fish')};
  [-1,1,2].forEach((v,i)=>place(btn(v<0?'− 1':'+'+v,'town',()=>{qty=Math.min(10,Math.max(0,qty+v));ping();draw()}),25+25*i,79));draw()
 }else if(n===5){
  let pool=0;const pts=[[12,83],[32,67],[52,51],[72,34],[89,16]];let fish=document.createElement('div');fish.className='salmon';scene.append(fish);place(fish,...pts[0]);
  pts.slice(1).forEach(([x,y],i)=>place(btn(''+(i+1),'pool',b=>{if(i!==pool){hint('Try pool '+(pool+1)+' first');return}b.disabled=true;b.style.opacity=.2;place(fish,x,y);fish.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(-50%,-115%) rotate(-20deg)'},{transform:'translate(-50%,-50%)'}],520);ping(2);hint('Pools • '+(++pool)+' / 4');if(pool===4)win('Salmon return from salt water to fresh water to lay eggs.','Back to the bay')}),x,y));hint('Swim up • 1 to 4')
 }else if(n===6){
  let b=place(btn('','spot hint',()=>win('Elliott Bay is part of Puget Sound. Bainbridge Island lies west of Seattle.','Board the ferry')),39,69);b.setAttribute('aria-label','Find the ferry');hint('Spot the green and white ferry')
 }else{
  f.classList.add('crossing');scene.remove();
  f.innerHTML='<div class="shore west">Bainbridge Island</div><div class="shore east">Seattle</div><div class="ship">'+gear(0)+'</div><small>Practice route · North ↑</small>';
  let ship=f.querySelector('.ship'),route=[[82,62],[67,39],[50,65],[32,44],[15,55]],j=0;place(ship,...route[0]);
  const buoys=route.slice(1).map(([x,y],i)=>place(btn(String(i+1),'pool buoy',()=>sail(i+1)),x,y));
  function sail(i){if(i!==j+1){hint('Steer to buoy '+(j+1));return}j++;ping(2);place(ship,...route[j]);buoys[j-1].hidden=true;hint('West ← '+j+' / 4');if(j===4)win('Letter delivered! You sailed west. To get home, sail east.','Open Ben’s letter');else buoys[j].classList.add('lit')}
  buoys[0].classList.add('lit');hint('Drag or tap • 1 to 4');
  ship.onpointerdown=e=>ship.setPointerCapture(e.pointerId);
  ship.onpointermove=e=>{if(!ship.hasPointerCapture(e.pointerId)||done)return;let r=f.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;place(ship,Math.max(6,Math.min(94,x/r.width*100)),Math.max(10,Math.min(90,y/r.height*100)));if(Math.hypot(x-route[j+1][0]*r.width/100,y-route[j+1][1]*r.height/100)<42)sail(j+1)};
  ship.onpointercancel=ship.onpointerup=()=>place(ship,...route[j])
 }
}
