'use strict';
/* Messages between the two tablets that always arrive, once and in order, on top of CBNet (which may lose some
   when it goes through a meeting service). Long messages are cut into pieces.
   Every page load has its own name, so a tablet that was reloaded is noticed: both sides then start counting again and
   on('fresh') lets the game catch up. */
const Wire=(()=>{
const me=Math.random().toString(36).slice(2,10),PIECE=9000;
let peer=null,out=[],base=0,next=0,want=0,part='',moved=0,known=false;
const W={on(){},send(o){const t=JSON.stringify(o);for(let i=0;i<t.length||!i;i+=PIECE)out.push({q:next++,e:i+PIECE>=t.length?1:0,d:t.slice(i,i+PIECE)});push()},
 forget(){peer=null;known=false;out=[];base=next=want=0;part=''},waiting:()=>out.length};
let sent=0;
const post=p=>CBNet.send({t:'p',f:me,to:peer,...p}),span=()=>CBNet.relay?6:48;
function push(again){if(!CBNet.live||!peer)return;if(again)sent=base;for(const p of out){if(p.q<sent)continue;if(p.q>=base+span())break;post(p);sent=p.q+1}}
const hello=()=>CBNet.send({t:'h',f:me,to:peer});
setInterval(()=>{if(!CBNet.live)return;if(!known)hello();if(out.length&&Date.now()-moved>1600){moved=Date.now();push(true)}},800);
function got(m){
 if(m.t==='h'){const fresh=m.f!==peer;if(fresh){peer=m.f;known=false;out=[];base=next=sent=want=0;part=''}
  if(m.to===me)known=true;else hello();if(fresh)W.on('fresh');return}
 if(m.f!==peer||m.to!==me)return;known=true;
 if(m.t==='k'){if(m.q>base){base=m.q;moved=Date.now();out=out.filter(p=>p.q>=base);if(sent<base)sent=base;push()}return}
 if(m.t!=='p')return;
 if(m.q===want){want++;part+=m.d;if(m.e){const t=part;part='';let o;try{o=JSON.parse(t)}catch{}CBNet.send({t:'k',f:me,to:peer,q:want});if(o)W.on('msg',o);return}}
 CBNet.send({t:'k',f:me,to:peer,q:want})
}
CBNet.on=(kind,data)=>{if(kind==='msg')return got(data);if(kind==='live'){sent=base;moved=0;known=false;hello()}W.on(kind,data)};
return W
})();
