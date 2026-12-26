/* Two tablets, one forest: a room with a 4-digit number (same idea as Card Quest's duo battle).
   The free public PeerJS relay passes a few setup messages, then the two devices talk directly (WebRTC).
   If no direct link works within 9 seconds, game messages go through the relay, a little slower.
   Only positions and preset actions are sent: no names, no typing, no voice.
   CapyNet.host() / join("1234") / send({...}) / leave();  CapyNet.on = function(kind, data)
   kinds: room, waiting, linking, live, msg, retry, noroom, lost,
     step (still trying: data.n = which try), net (gave up: data.off = this device is offline) */
(function(){
"use strict";
var NS="liukidscapy-",N={on:function(){},live:false,relay:false,isHost:false,code:""},ws,pc,dc,peer,queue,got,hb,png,t1,t2,t3,seen,epoch=0,tries=0,ever=false,att=0,shown=false,again1=false,WAIT=[1000,2500,4500],TOK=Math.random().toString(36).slice(2,12);
function emit(k,d){try{N.on(k,d)}catch(e){if(window.console)console.error(e)}}
function close(){epoch++;[hb,png].forEach(clearInterval);[t1,t2,t3].forEach(clearTimeout);[dc,pc,ws].forEach(function(o){try{o&&o.close()}catch(e){}});ws=pc=dc=null;peer=queue=null;got=false;N.live=N.relay=false}
function sig(type,payload){try{ws&&ws.send(JSON.stringify({type:type,payload:payload,dst:peer}))}catch(e){}}
function open(id,ok,bad){var me=epoch,done=false;function fail(w){if(me===epoch&&!N.live&&!done){done=true;bad(w)}}
 if(window.__duoBC){var bc=new BroadcastChannel("capyduo");ws={send:function(s){var o=JSON.parse(s);if(o.type==="HEARTBEAT")return;o.src=id;bc.postMessage(o)},close:function(){bc.close()}};bc.onmessage=function(e){if(e.data.dst===id&&me===epoch)onSig(e.data)};setTimeout(function(){if(me===epoch)ok()},50);return}
 var s;try{s=ws=new WebSocket("wss://0.peerjs.com/peerjs?key=peerjs&id="+id+"&token="+TOK+"&version=1.5.4")}catch(e){setTimeout(function(){fail("net")},0);return}
 var slow=setTimeout(function(){fail("net")},9000);
 s.onmessage=function(e){if(me!==epoch)return;var m;try{m=JSON.parse(e.data)}catch(x){return}if(m.type==="OPEN"){clearTimeout(slow);att=0;ok()}else if(m.type==="ID-TAKEN")fail("taken");else if(m.type==="ERROR")fail("net");else onSig(m)};
 s.onerror=function(){fail("net")};s.onclose=function(){if(me!==epoch)return;if(N.live&&N.relay)lost();else fail("net")};
 hb=setInterval(function(){try{s.readyState===1&&s.send('{"type":"HEARTBEAT"}')}catch(e){}},5000)}
function mk(){var p=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}]}),me=epoch;queue=[];p.onicecandidate=function(e){if(e.candidate&&me===epoch)sig("CANDIDATE",{c:e.candidate.toJSON()})};p.onconnectionstatechange=function(){if(me===epoch&&(p.connectionState==="failed"||p.connectionState==="closed")&&N.live&&!N.relay)lost()};return p}
function wire(d){var me=epoch;dc=d;d.onopen=function(){if(me===epoch)live(false)};d.onmessage=function(e){if(me!==epoch)return;try{inn(JSON.parse(e.data))}catch(x){}};d.onclose=function(){if(me===epoch&&N.live&&!N.relay)lost()}}
function flush(){var q=queue||[];queue=null;q.forEach(function(c){pc.addIceCandidate(c).catch(function(){})})}
function onSig(m){var p=m.payload||{};
 if(m.type==="OFFER"&&N.isHost){if(peer&&peer!==m.src&&N.live)return;if(pc){try{pc.close()}catch(e){}}peer=m.src;pc=null;emit("linking");function plain(){sig("ANSWER",{});fallback(300)}if(window.__duoRelay||!p.sdp)return plain();
  try{pc=mk()}catch(e){return plain()}
  pc.ondatachannel=function(e){wire(e.channel)};pc.setRemoteDescription(p.sdp).then(function(){flush();return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(function(){sig("ANSWER",{sdp:pc.localDescription})}).catch(plain);fallback()}
 else if(m.src!==peer)return;
 else if(m.type==="ANSWER"&&!N.isHost){got=true;clearTimeout(t1);emit("linking");if(p.sdp&&pc){pc.setRemoteDescription(p.sdp).then(flush).catch(function(){});fallback()}else fallback(300)}
 else if(m.type==="CANDIDATE"){if(p.g){if(!N.live)live(true);inn(p.g);return}if(!p.c||!pc)return;if(queue)queue.push(p.c);else pc.addIceCandidate(p.c).catch(function(){})}
 else if(m.type==="EXPIRE"&&!N.isHost&&!got)noroom();
 else if(m.type==="LEAVE"&&N.live&&N.relay)lost()}
function fallback(ms){clearTimeout(t2);t2=setTimeout(function(){if(!N.live){live(true);N.send({t:"relay"})}},window.__duoRelay?300:ms||9000)}
function live(relay){if(N.live)return;N.live=true;N.relay=relay;ever=true;tries=0;seen=Date.now();clearTimeout(t1);clearTimeout(t2);png=setInterval(function(){N.send({t:"ping"});if(Date.now()-seen>15000)lost()},3000);emit("live",{relay:relay})}
function inn(m){seen=Date.now();if(!m||typeof m!=="object"||m.t==="ping")return;if(m.t==="relay"){N.relay=true;return}if(m.t==="bye"){close();ever=false;emit("lost",{bye:true});return}if(N.live)emit("msg",m)}
/* the link dropped (iPad asleep, Wi-Fi gone): both sides try the same number again for about a minute */
function lost(){close();again()}
function again(){if(!ever||tries++>14){ever=false;close();emit("lost",{});return}emit("retry");var me=epoch;t3=setTimeout(function(){if(me===epoch){if(N.isHost)host(N.code);else join(N.code)}},N.isHost?1500:3500)}
/* the meeting service refused or dropped us before the link was up: wait a moment and try again, four tries in all */
function redo(fn){var link=peer&&pc&&(N.isHost||got),me=epoch;
 if(link){t1=setTimeout(function(){if(me===epoch&&!N.live){close();redo(fn)}},4000);return} /* the direct link may still come up by itself */
 close();if(ever)return again();if(att>=WAIT.length){att=0;emit("net",{off:navigator.onLine===false});return}
 var w=WAIT[att++];emit("step",{n:att+1});me=epoch;t3=setTimeout(function(){if(me===epoch)fn()},w)}
function noroom(){close();if(ever)return again();if(!again1){again1=true;join(N.code);return}emit("noroom")}
function host(code){close();N.isHost=true;N.code=code||String(1000+Math.floor(Math.random()*9000));
 open(NS+N.code,function(){shown=true;emit(ever?"retry":"room",N.code)},function(w){if(!ever&&w==="taken"&&!shown&&tries++<5)return host();redo(function(){host(N.code)})})}
function join(code){close();N.isHost=false;N.code=code;peer=NS+code;if(!ever)emit("waiting");
 open(NS+"g"+Math.random().toString(36).slice(2,11),function(){function offer(sdp){sig("OFFER",{sdp:sdp,type:"data",connectionId:"dc_capy"})}
  t1=setTimeout(function(){if(!got)noroom()},8000);
  try{pc=mk();wire(pc.createDataChannel("capy"));pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){offer(pc.localDescription)}).catch(function(){offer()})}catch(e){pc=null;offer()}},
  function(){redo(function(){join(code)})})}
N.host=function(){tries=att=0;ever=shown=false;host()};N.join=function(c){tries=att=0;ever=again1=false;join(c)};
N.send=function(o){try{if(dc&&dc.readyState==="open"&&!N.relay)dc.send(JSON.stringify(o));else if(N.live)sig("CANDIDATE",{g:o})}catch(e){}};
N.leave=function(){if(N.live)N.send({t:"bye"});ever=false;var d=dc,w=ws,p=pc;dc=ws=pc=null;close();setTimeout(function(){[d,p,w].forEach(function(o){try{o&&o.close()}catch(e){}})},400)};
addEventListener("pagehide",function(){if(N.live)N.send({t:"bye"})});
window.CapyNet=N;
})();
