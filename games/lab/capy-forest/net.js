/* Up to three devices, one forest: a room with a 4-digit number.
   The host has two seats (Link 0 and Link 1, each a complete link of its own) and passes messages between the two guests.
   Seat 1 opens as soon as somebody knocks on seat 0. A guest knocks on both seats and takes the first that answers.
   Player numbers: 0 the host, 1 and 2 the guests. CapyNet.send(o) goes to everybody, CapyNet.send(o,n) to player n.
   On the wire: _t = for whom, _f = from whom (stamped by the host). A guest with an older version never says hi3, so it
   hears nothing about a third player.
   Several free meeting services are tried at the same time, and the first one both tablets can reach is used:
     B  Eclipse's public MQTT broker (port 443)   C  EMQX's   D  HiveMQ's   A  PeerJS (0.peerjs.com), last resort
   The service only passes a few setup messages; then the two devices talk directly (WebRTC). If no direct link
   works within 9 seconds, game messages keep going through that service, a little slower (not on A).
   A trap (seen on a real iPad, 2026-12-26): 0.peerjs.com hung up (code 1000) on every joining player as soon as we sent
   our own message shapes. So A only ever gets messages shaped like the PeerJS library's, and is never used for game messages.
   Anyone can listen on a public MQTT broker, so on B, C and D the tablets first swap one-time keys (ECDH) and
   everything after that is encrypted (AES-GCM). Only positions and preset actions are sent: no names, no typing, no voice.
   CapyNet.host() / join("1234") / send({...}[,n]) / leave();  CapyNet.on = function(kind, data, from)
   CapyNet.me is my player number. kind "gone": player data.n left, the others play on
   CapyNet.info() is a short line such as "A✗1006 B✓ C…" that says how each service is doing
   kinds: room, waiting, linking, live, msg, retry, noroom, lost,
     step (still trying: data.n = which try), net (gave up: data.off = this device is offline) */
(function(){
"use strict";
var enc=new TextEncoder(),dec=new TextDecoder(),EC={name:"ECDH",namedCurve:"P-256"},myKey=null,HOLD=12000;
/* one link between two devices. slot 0 or 1 = which seat of the host; other() = who sits on the host's other seat */
function Link(slot,other){
var NS="liukidscapy-",MQ=[["B","wss://mqtt.eclipseprojects.io:443/mqtt"],["C","wss://broker.emqx.io:8084/mqtt"],["D","wss://broker.hivemq.com:8884/mqtt"]];
var N={on:function(){},live:false,relay:false,isHost:false,code:""},R=[],via=null,att="",pc,dc,peer,queue,mine,got,png,t1,t2,t3,t4,seen,epoch=0,tries=0,ever=false,shown=false,born=0,held=0;
function rid(){return Math.random().toString(36).slice(2,12)}
var TOK=rid();
function emit(k,d){try{N.on(k,d)}catch(e){if(window.console)console.error(e)}}
function close(){epoch++;clearInterval(png);clearInterval(t4);[t1,t2,t3].forEach(clearTimeout);[dc,pc].concat(R).forEach(function(o){try{o&&o.close()}catch(e){}});R=[];via=pc=dc=null;peer=queue=mine=null;att="";got=false;N.live=N.relay=false}

/* ---- meeting services. Each has open(), send(dst,type,payload), close() and up / why ---- */
function route(name,id,start){var me=epoch,r={name:name,up:false,why:"",n:0},stop=null,again=null,slow=null,dead=false;
 r.close=function(){dead=true;clearTimeout(again);clearTimeout(slow);if(stop)stop()};
 function go(){r.n++;var over=false;function down(why){if(over||dead||me!==epoch)return;over=true;clearTimeout(slow);if(stop)stop();var was=r.up;r.up=false;r.why=String(why||"?");
   if(was&&via===r&&N.live&&N.relay)return lost();
   if(why==="taken"&&N.isHost&&!shown&&!ever)return taken();
   if(!N.live)again=setTimeout(go,Math.min(6000,800*r.n));settled()}
  slow=setTimeout(function(){down("slow")},10000);
  try{stop=start(id,function(){if(over||dead||me!==epoch)return;clearTimeout(slow);r.up=true;r.why="";opened(r)},function(m){if(!over&&!dead&&me===epoch)onSig(m,r)},down,r)}catch(e){stop=null;setTimeout(function(){down("err")},0)}}
 r.go=go;return r}
function peerjs(id,ok,msg,down,r){var s=new WebSocket("wss://0.peerjs.com/peerjs?key=peerjs&id="+id+"&token="+TOK+"&version=1.5.4"),hb;
 s.onmessage=function(e){var m;try{m=JSON.parse(e.data)}catch(x){return}if(m.type==="OPEN")ok();else if(m.type==="ID-TAKEN")down("taken");else if(m.type==="ERROR")down("error");else{var p=m.payload||{};msg({type:m.type,src:m.src,payload:{sdp:p.sdp,c:p.candidate,a:String(p.connectionId||"").slice(3)}})}};
 s.onerror=function(){setTimeout(function(){down("1006")},50)};s.onclose=function(e){down(e.code)};
 hb=setInterval(function(){try{s.readyState===1&&s.send('{"type":"HEARTBEAT"}')}catch(e){}},5000);
 r.send=function(dst,type,p){if(p.g)return;var o={type:"data",connectionId:"dc_"+att};if(p.c)o.candidate=p.c;else{if(!p.sdp)return;o.sdp={type:p.sdp.type,sdp:p.sdp.sdp};if(type==="OFFER"){o.label=o.connectionId;o.reliable=true;o.serialization="json"}}try{s.send(JSON.stringify({type:type,payload:o,dst:dst}))}catch(e){}};
 return function(){clearInterval(hb);s.onmessage=s.onclose=s.onerror=null;s.close()}}
function local(id,ok,msg,down,r){var bc=new BroadcastChannel("capyduo");bc.onmessage=function(e){if(e.data.dst===id)msg(e.data)};setTimeout(ok,50);
 r.send=function(dst,type,p){bc.postMessage(JSON.parse(JSON.stringify({type:type,payload:p,dst:dst,src:id})))};return function(){bc.close()}}

/* a very small MQTT 3.1.1 client: connect, subscribe to one topic, publish (QoS 0), ping */
var TOP="liukids/capy1/";
function str(s){var b=enc.encode(s);return [b.length>>8,b.length&255].concat(Array.from(b))}
function pack(h,body){var n=body.length,l=[];do{var d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);return new Uint8Array([h].concat(l,Array.from(body)))}
function b64(u){var s="";new Uint8Array(u).forEach(function(c){s+=String.fromCharCode(c)});return btoa(s)}
function un64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function keys(){return myKey||(myKey=crypto.subtle.generateKey(EC,false,["deriveBits"]).then(function(k){return crypto.subtle.exportKey("raw",k.publicKey).then(function(p){return {k:k.privateKey,pub:b64(p)}})}))}
function mqtt(url){return function(id,ok,msg,down,r){if(!window.crypto||!crypto.subtle)throw 0;
 var s=new WebSocket(url,"mqtt"),buf=new Uint8Array(0),hb,know={},box={},chain=Promise.resolve();s.binaryType="arraybuffer";
 function out(a){try{if(s.readyState===1)s.send(a)}catch(e){}}
 function pub(dst,o){o.s=id;out(pack(0x30,str(TOP+dst).concat(Array.from(enc.encode(JSON.stringify(o))))))}
 function hello(dst,t){return keys().then(function(k){pub(dst,{t:t,k:k.pub})})}
 function learn(src,k){if(know[src]&&know[src].pub===k)return know[src].key;var key=keys().then(function(m){return crypto.subtle.importKey("raw",un64(k),EC,false,[]).then(function(p){return crypto.subtle.deriveBits({name:"ECDH",public:p},m.k,256)}).then(function(b){return crypto.subtle.importKey("raw",b,"AES-GCM",false,["encrypt","decrypt"])})});know[src]={pub:k,key:key};return key}
 function seal(dst,o){know[dst].key.then(function(key){var iv=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,enc.encode(JSON.stringify(o))).then(function(d){pub(dst,{t:"D",i:b64(iv),d:b64(d)})})}).catch(function(){})}
 function got(o){var src=o.s;if(typeof src!=="string"||src===id)return;
  if(o.t==="HI"){if(typeof o.k==="string")return learn(src,o.k).then(function(){return hello(src,"HEY")})}
  else if(o.t==="HEY"){if(box[src]&&typeof o.k==="string")return learn(src,o.k).then(function(){var q=box[src]||[];delete box[src];q.forEach(function(x){seal(src,x)})})}
  else if(o.t==="WHO"){if(know[src])delete know[src]}
  else if(o.t==="D"&&!know[src])pub(src,{t:"WHO"}); /* we reconnected and lost the key: swap keys again */
  else if(o.t==="D")return know[src].key.then(function(key){return crypto.subtle.decrypt({name:"AES-GCM",iv:un64(o.i)},key,un64(o.d))}).then(function(d){var m=JSON.parse(dec.decode(d));msg({type:m.y,payload:m.p,src:src})})}
 r.send=function(dst,type,p){var o={y:type,p:p};if(know[dst]&&!box[dst])return seal(dst,o);var q=box[dst]=(box[dst]||[]).filter(function(x){return x.y!==type||type==="CANDIDATE"});q.push(o);hello(dst,"HI").catch(function(){})};
 s.onopen=function(){out(pack(0x10,str("MQTT").concat([4,2,0,45],str("capy"+rid()+rid()))))};
 s.onmessage=function(e){var n=new Uint8Array(e.data),b=new Uint8Array(buf.length+n.length);b.set(buf);b.set(n,buf.length);buf=b;
  while(buf.length>1){var i=1,len=0,mul=1,d;do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*mul;mul*=128}while(d&128&&i<6);if(buf.length<i+len)return;
   var h=buf[0]>>4,q=buf[0]>>1&3,p=buf.slice(i,i+len);buf=buf.slice(i+len);
   if(h===2){if(p[1])return down("no"+p[1]);out(pack(0x82,[0,1].concat(str(TOP+id),[0])));hb=setInterval(function(){out(new Uint8Array([0xC0,0]))},20000)}
   else if(h===9){if(p[2]===128)return down("sub");ok()}
   else if(h===3)(function(b){var o;try{o=JSON.parse(dec.decode(b))}catch(x){return}if(o)chain=chain.then(function(){return got(o)}).catch(function(){})})(p.slice(2+(p[0]<<8|p[1])+(q?2:0)))}};
 s.onerror=function(){setTimeout(function(){down("1006")},50)};s.onclose=function(e){down(e.code)};
 return function(){clearInterval(hb);s.onmessage=s.onclose=s.onerror=s.onopen=null;if(s.readyState===1)out(new Uint8Array([0xE0,0]));s.close()}}}
function meet(id){R=window.__duoBC?[route("T",id,local)]:[route("A",id,peerjs)].concat(MQ.map(function(m){return route(m[0],id,mqtt(m[1]))}));if(window.__capyOnly)R=R.filter(function(r){return window.__capyOnly.indexOf(r.name)>=0});born=Date.now();R.forEach(function(r){r.go()})}
N.info=function(){return R.map(function(r){return r.name+(r.up?"✓":r.why?"✗"+r.why:"…")}).join(" ")};
function anyUp(){return R.some(function(r){return r.up})}

/* ---- finding each other ---- */
function opened(r){if(N.live)return;
 if(N.isHost){if(shown&&!ever)return;var me=epoch,a=R[0];
  if(a.up||a.why)return room();if(!t3)t3=setTimeout(function(){if(me===epoch)room()},3000)} /* A can say that a number is taken, so give it a moment */
 else knock(r)}
function room(){t3=0;if(N.live||(shown&&!ever))return;if(!shown||ever){shown=true;emit(ever?"retry":"room",N.code)}}
function taken(){if(tries++<6)host();else{close();emit("net",{off:false})}}
/* nothing is up and everything has failed at least once: say so, and give up after the third round */
function settled(){if(N.live||pc&&peer&&(got||N.isHost)&&via)return;if(N.isHost&&!shown&&anyUp())return opened(R[0]);
 if(ever||anyUp()||R.some(function(r){return !r.why}))return;
 var n=Math.min.apply(null,R.map(function(r){return r.n}));if(N.isHost&&shown)return;
 if(n>=3&&Date.now()-born>9000){var i=N.info();close();emit("net",{off:navigator.onLine===false,why:i})}else emit("step",{n:Math.min(3,n+1)})}
function knock(r){if(!got&&mine&&(r.name!=="A"||R.length===1||Date.now()-born>5000))[peer,peer+"b"].forEach(function(d){r.send(d,"OFFER",{sdp:mine.sdp,a:att})})}
function sig(type,p){if(via&&via.send)via.send(peer,type,p);else if(type==="CANDIDATE")mine.c.push(p)}
function mk(){var p=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}]}),me=epoch;queue=[];p.onicecandidate=function(e){if(e.candidate&&me===epoch&&p===pc)sig("CANDIDATE",{c:e.candidate.toJSON()})};p.onconnectionstatechange=function(){if(me===epoch&&p===pc&&(p.connectionState==="failed"||p.connectionState==="closed")&&N.live&&!N.relay)lost()};return p}
function wire(d){var me=epoch;dc=d;d.onopen=function(){if(me===epoch&&d===dc)live(false)};d.onmessage=function(e){if(me!==epoch)return;try{inn(JSON.parse(e.data))}catch(x){}};d.onclose=function(){if(me===epoch&&d===dc&&N.live&&!N.relay)lost()}}
function flush(){var q=queue||[];queue=null;q.forEach(function(c){pc.addIceCandidate(c).catch(function(){})})}
function onSig(m,r){var p=m.payload||{};if(!N.isHost&&!got&&m.type==="ANSWER"&&m.src===peer+"b")peer=m.src; /* the second seat answered */
 if(m.type==="OFFER"&&N.isHost){if(peer&&peer!==m.src&&(N.live||Date.now()-held<HOLD)||other()===m.src)return;if(p.a&&p.a===att&&peer===m.src)return; /* the same knock through another service */
  if(N.live&&!p.a)return;var o=pc;pc=dc=null;if(o)try{o.close()}catch(e){}clearTimeout(t2);N.live=N.relay=false;clearInterval(png);
  peer=m.src;held=Date.now();att=p.a||"";via=r;mine={c:[]};emit("linking");var me=epoch,at=att;function plain(){if(me!==epoch||at!==att)return;sig("ANSWER",{});fallback(300)}
  if(window.__duoRelay||!p.sdp)return plain();
  try{pc=mk()}catch(e){return plain()}
  var q=pc;q.ondatachannel=function(e){if(q===pc)wire(e.channel)};q.setRemoteDescription(p.sdp).then(function(){flush();return q.createAnswer()}).then(function(a){return q.setLocalDescription(a)}).then(function(){if(q===pc)sig("ANSWER",{sdp:q.localDescription})}).catch(plain);fallback()}
 else if(m.src!==peer)return;
 else if(m.type==="ANSWER"&&!N.isHost){if(got)return;got=true;via=r;clearTimeout(t1);clearInterval(t4);emit("linking");
  if(p.sdp&&pc){mine.c.forEach(function(c){sig("CANDIDATE",c)});pc.setRemoteDescription(p.sdp).then(flush).catch(function(){});fallback()}else fallback(300)}
 else if(r!==via)return;
 else if(m.type==="CANDIDATE"){if(p.g){if(!N.live)live(true);inn(p.g);return}if(!p.c||!pc)return;if(queue)queue.push(p.c);else pc.addIceCandidate(p.c).catch(function(){})}
 else if(m.type==="LEAVE"&&N.live&&N.relay)lost()}
function fallback(ms){clearTimeout(t2);var me=epoch;t2=setTimeout(function(){if(me!==epoch||N.live)return;if(via&&via.name==="A"){if(N.isHost)return;var i=N.info();close();if(ever)again();else emit("net",{step:3,why:i});return}live(true);N.send({t:"relay"})},window.__duoRelay?300:ms||9000)}
function live(relay){if(N.live)return;N.live=true;N.relay=relay;ever=true;tries=0;seen=Date.now();clearTimeout(t1);clearTimeout(t2);clearInterval(t4);
 R.forEach(function(r){if(r!==via)r.close()});R=R.filter(function(r){return r===via});
 clearInterval(png);png=setInterval(function(){N.send({t:"ping"});if(Date.now()-seen>15000)lost()},3000);emit("live",{relay:relay})}
function inn(m){seen=Date.now();if(!m||typeof m!=="object"||m.t==="ping")return;if(m.t==="relay"){N.relay=true;return}if(m.t==="bye"){close();ever=false;emit("lost",{bye:true});return}if(N.live)emit("msg",m)}
/* the link dropped (iPad asleep, Wi-Fi gone): both sides try the same number again for about a minute */
function lost(){close();again()}
function again(){if(!ever||tries++>14){ever=false;close();emit("lost",{});return}emit("retry");var me=epoch;t3=setTimeout(function(){if(me===epoch){if(N.isHost)host(N.code);else join(N.code)}},N.isHost?1500:3500)}
function host(code){close();N.isHost=true;N.code=code||String(1000+Math.floor(Math.random()*9000));t3=0;meet(NS+N.code+(slot?"b":""));
 if(ever){var me=epoch;t1=setTimeout(function lone(){if(me!==epoch||N.live)return;if(tries++>14){ever=false;close();emit("lost",{})}else t1=setTimeout(lone,4500)},4500)}}
/* knock on every service that is up, every 2.5 s, until the room answers */
function join(code){close();N.isHost=false;N.code=code;peer=NS+code;att=rid();if(!ever)emit("waiting");var me=epoch,up=0;
 function start(sdp){if(me!==epoch||mine.sdp!==undefined)return;mine.sdp=sdp||null;meet(NS+"g"+rid());
  t4=setInterval(function(){if(got)return;R.forEach(function(r){if(r.up)knock(r)});if(anyUp()&&(up+=2.5)>=10){close();if(ever)again();else emit("noroom")}},2500)}
 mine={c:[]};t1=setTimeout(function(){if(me===epoch&&mine.sdp===undefined){pc=null;start()}},3000);
 try{pc=mk();wire(pc.createDataChannel("capy"));pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){if(me===epoch)start(pc.localDescription)}).catch(function(){start()})}catch(e){pc=null;start()}}
N.host=function(){tries=0;ever=shown=false;host()};
/* a seat that waits quietly with a number that is already known */
N.open=function(c){tries=0;ever=false;shown=true;host(c)};N.close=function(){ever=false;close()};
N.who=function(){return peer&&N.isHost&&(N.live||Date.now()-held<HOLD)?peer:null};N.join=function(c){tries=0;ever=false;join(c)};
N.send=function(o){try{if(dc&&dc.readyState==="open"&&!N.relay)dc.send(JSON.stringify(o));else if(N.live)sig("CANDIDATE",{g:o})}catch(e){}};
N.leave=function(){if(N.live)N.send({t:"bye"});ever=false;var d=dc,p=pc,q=R;dc=pc=null;R=[];close();setTimeout(function(){[d,p].concat(q).forEach(function(o){try{o&&o.close()}catch(e){}})},400)};
return N}

/* ---- the room: one link for a guest, two for the host ---- */
var L=[Link(0,function(){return L[1].who()}),Link(1,function(){return L[0].who()})],C={on:function(){},me:0,isHost:false},room3=false,hi=[false,false],last={};
function up(){return L.filter(function(l){return l.live}).length}
function emit(k,d,f){try{C.on(k,d,f)}catch(e){if(window.console)console.error(e)}}
/* to seat i, from player f. Positions are thinned out when they go through a meeting service. */
function pass(i,o,f){var l=L[i];if(!l.live||f&&!hi[i])return;if(l.relay&&o.t==="s"){var k=i+"-"+f,n=Date.now();if(n-(last[k]||0)<240)return;last[k]=n}
 if(f){o=Object.assign({},o,{_f:f});delete o._t}l.send(o)}
function gone(i,d){hi[i]=false;emit("gone",{n:i+1,bye:!!(d&&d.bye)});pass(1-i,{t:"gone",n:i+1},0)}
function seat(i){if(room3)L[i].open(L[0].code||L[1].code)}
function shut(){room3=false;hi=[false,false];L.forEach(function(l){l.was=l.again=false;l.close()})}
L.forEach(function(l,i){l.on=function(k,d){var o=L[1-i];
 if(!C.isHost){if(i)return;
  if(k==="live"){C.me=1;l.send({t:"hi3"})}
  if(k==="msg"){var f=d._f===1||d._f===2?d._f:0;if(!f&&d.t==="you"){C.me=d.n===2?2:1;return}if(!f&&d.t==="gone"){if(d.n===1||d.n===2)emit("gone",{n:d.n});return}if(f===C.me)return;emit("msg",d,f);return}
  emit(k,d,0);return}
 if(k==="msg"){if(d.t==="hi3"){hi[i]=true;return}if(d._t===undefined||d._t===0)emit("msg",d,i+1);if(d._t===undefined||d._t===2-i)pass(1-i,d,i+1);return}
 if(k==="linking"||k==="live"){if(!room3){room3=true;seat(1)}}
 if(k==="live"){l.was=true;l.again=false;l.send({t:"you",n:i+1});emit("live",d,i+1);return}
 /* retry: this player dropped out and may come back. lost: said goodbye, or did not come back. The room ends with the last one. */
 if(k==="retry"){if(l.was){l.was=false;l.again=true;if(o.live)gone(i,d);else{hi[i]=false;emit("retry")}}return}
 if(k==="lost"){var was=l.was;l.was=l.again=false;if(o.live||o.again){if(was)gone(i,d);seat(i)}else{shut();emit("lost",d)}return}
 if(!i&&!up())emit(k,d)}});
C.host=function(){L.forEach(function(l){l.close();l.was=l.again=false});room3=false;hi=[false,false];C.isHost=true;C.me=0;L[0].host()};
C.join=function(c){shut();C.isHost=false;C.me=1;L[0].join(c)};
C.send=function(o,to){if(!C.isHost){if(to!==undefined)o=Object.assign({_t:to},o);L[0].send(o)}else if(to===undefined){pass(0,o,0);pass(1,o,0)}else if(to===1||to===2)pass(to-1,o,0)};
C.leave=function(){room3=false;hi=[false,false];L.forEach(function(l){l.was=l.again=false;l.leave()})};
C.info=function(){return L[0].info()};
Object.defineProperties(C,{live:{get:function(){return up()>0}},relay:{get:function(){return L.some(function(l){return l.live&&l.relay})}},code:{get:function(){return L[0].code}}});
addEventListener("pagehide",function(){L.forEach(function(l){if(l.live)l.send({t:"bye"})})});
window.CapyNet=C;
})();
