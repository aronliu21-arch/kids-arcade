(()=>{
const pick=document.getElementById('bodyMotion'),puppets=new Map();let rigs={};
if(window.Rigs)rigs=window.Rigs;else fetch('/api/motion').then(r=>r.ok?r.json():{}).then(r=>{rigs=r}).catch(()=>{});
try{if(localStorage.getItem('bodyMotion')==='off')pick.value='off'}catch{}
pick.onchange=()=>{try{localStorage.setItem('bodyMotion',pick.value)}catch{}};
function get(id,card,img){
 const had=puppets.get(id);if(had?.key===card.binderKey)return had.p;
 const rig=rigs[card.binderKey];if(!rig||pick.value==='off'||!(img instanceof HTMLImageElement))return null;
 let p=null;try{p=Puppet.load(img,rig)}catch(e){console.warn('motion',e)}
 had?.p?.free();puppets.set(id,{key:card.binderKey,p});return p
}
setInterval(()=>{
 if(!window.CardArena||CardArena.isBusy())return;
 const cards=refereeState().players.flatMap(p=>[p.active,...p.bench]).filter(c=>c?.cutout),ids=new Set(cards.map(c=>c.id));
 for(const [id,x] of puppets)if(!ids.has(id)){x.p?.free();puppets.delete(id)}
 for(const c of cards)if(rigs[c.binderKey]&&puppets.get(c.id)?.key!==c.binderKey){const im=CardArena.cutout(c);if(im&&get(c.id,c,im))return}
},400);

function mood(card,t,role,a){
 if(role==='win')return['win',0];
 if(t!=null&&role==='from'&&a.damage){if(t<-1.5)return['ready',0];if(t<-.6)return['windup',(t+1.5)/.5];if(t<0)return['lunge',(t+.6)/.6]}
 if(t!=null&&role==='to'&&a.damage&&t>0){if(a.knockout&&t>.25)return['ko',(t-.25)/.8];if(t<.6)return['hit',t/.6]}
 return[card.damage>=card.hp*.7?'tired':'idle',0]
}
window.Motion={get:(id,card,img)=>pick.value==='off'?null:get(id,card,img),mood,has:id=>!!puppets.get(id)?.p,count:()=>puppets.size}
})();
