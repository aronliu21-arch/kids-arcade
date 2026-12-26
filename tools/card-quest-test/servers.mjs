/* Local stand-ins for the meeting services, for duo.py. Run in a folder outside the repo that has: npm i aedes ws
   9000 is a STRICT PeerJS: like the real one seemed to (iPad log, 2026-12-26), it hangs up on messages that are not in the library's shape.
   9001-9003 are MQTT brokers. */
import {createRequire} from "module";
const require=createRequire(process.cwd()+"/");
const {WebSocketServer,createWebSocketStream}=require("ws");
const {Aedes}=await import(require.resolve("aedes"));
const peers=new Map();
new WebSocketServer({port:9000}).on("connection",(s,q)=>{const id=new URL(q.url,"http://x").searchParams.get("id");
 if(peers.has(id)){s.send('{"type":"ID-TAKEN"}');return s.close()}
 peers.set(id,s);s.send('{"type":"OPEN"}');s.on("close",()=>peers.delete(id));
 s.on("message",d=>{const m=JSON.parse(d);if(m.type==="HEARTBEAT")return;const p=m.payload||{};
  if(p.type!=="data"||!p.connectionId||p.g||(m.type==="CANDIDATE"?!p.candidate:!(p.sdp&&p.sdp.type))){console.log("strict: hung up on",m.type);return s.close(1000)}
  const t=peers.get(m.dst);if(t)t.send(JSON.stringify({type:m.type,src:id,payload:p}))})});
for(const port of [9001,9002,9003]){const a=await Aedes.createBroker();new WebSocketServer({port,handleProtocols:()=>"mqtt"}).on("connection",s=>a.handle(createWebSocketStream(s)))}
console.log("ready");
