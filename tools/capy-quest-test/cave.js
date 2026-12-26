(async()=>{const t=await require('./lib').open(...(process.argv[2]||"1180x820").split("x").map(Number));const {A,L,P,go,ck,q,hs,press,shot,pos}=t;
const ST=await A.evaluate("CapyQuest.ST");console.log("stone clearance",JSON.stringify(await A.evaluate("CapyQuest.ST.map(s=>Math.min(...__test.solid.map(o=>Math.hypot(o[0]-s[0],o[1]-s[1])-o[2])))")));
await A.evaluate("__test.view(.785,.35,7)");await pos(A,ST[0][0],ST[0][1]);await go(1);ck("one alone does not open",!(await q(A)).cave.in);await shot("c0");await L.evaluate("__test.view(.785,.35,7)");await pos(L,ST[1][0],ST[1][1]);await go(1.2);
await go(2.6);let a=(await q(A)).cave,l=(await q(L)).cave;ck("both inside",a.in&&l.in&&a.sees!=l.sees&&a.code+""==l.code+"",[a,l]);
const xy=g=>g.evaluate("(({x,z,y,zone})=>[+(x-60).toFixed(2),+(z-60).toFixed(2),y,zone])(__test.state())");console.log(JSON.stringify([await xy(A),await xy(L)]));await go(1);await shot("c1");
const S=a.sees?L:A,E=a.sees?A:L,PAD=[[-2,3.6],[2,3.6],[-2,5.8],[2,5.8]],code=a.code,W=(g,x,z)=>g.evaluate(([x,z])=>__test.walk(60+x,60+z),[x,z]),at=(g,x,z)=>pos(g,60+x,60+z);
// gate blocks
await W(E,0,12);await go(4);ck("door 1 blocks",(await xy(E))[1]<7.2,await xy(E));
const wrong=[0,1,2,3].find(n=>n!=code[0]);
const step=async n=>{await at(S,0,4.7);await go(.5);await at(S,...PAD[n]);await go(.6)};
await at(E,...PAD[code[0]]);await go(.6);ck("the one who sees can't step",(await q(E)).cave.got==0);await at(E,0,1);
await step(wrong);ck("wrong step counted on both",(await q(A)).cave.bad==1&&(await q(L)).cave.bad==1);
await step(code[0]);await step(code[1]);ck("two right",(await q(E)).cave.got==2);await shot("c2");await step(code[2]);await go(1.5);a=(await q(A)).cave;l=(await q(L)).cave;ck("door 1 opens on both",a.gate==1&&l.gate==1,[a,l]);
await at(S,0,6);await W(S,-1.7,12);await go(4);ck("walk through the door",Math.abs((await xy(S))[1]-12)<.5,await xy(S));await at(E,1.7,12);await go(1);await shot("c3");
await A.evaluate("__test.jump()");await go(1.5);ck("one jump alone is not enough",(await q(A)).cave.lit==0,(await q(A)).cave);
for(let i=0;i<3;i++){for(const g of P)await g.evaluate("__test.jump()");await go(1.6)}a=(await q(A)).cave;l=(await q(L)).cave;ck("three jumps open door 2",a.gate==2&&l.gate==2,[a,l]);await go(1);
await at(S,0,17);await W(S,0,27);await go(4);ck("door 3 blocks",(await xy(S))[1]<21.2,await xy(S));
await at(E,0,18.6);await go(1.5);await shot("c4");await at(S,0,20.2);await W(S,0,24.6);await go(3);ck("friend holds, I pass",Math.abs((await xy(S))[1]-24.6)<.6,await xy(S));
await at(E,0,20.2);await W(E,1.5,25.5);await go(3.5);a=(await q(A)).cave;l=(await q(L)).cave;ck("both through",a.gate==3&&l.gate==3,[a,l,await xy(E)]);
await at(S,-1,26);await at(E,1,26);await go(1);ck("chest offered",(await hs(A)).includes("q_chest"),await hs(A));await press(A,"q_chest");await go(1.4);await shot("c5");await go(1);
ck("treasure for both",(await A.evaluate("Object.keys(__test.mem.finds)+''"))==(await L.evaluate("Object.keys(__test.mem.finds)+''"))&&(await A.evaluate("Object.keys(__test.mem.finds).length"))==1);
await press(L,"q_out");await go(2);a=(await q(A)).cave;l=(await q(L)).cave;const sa=await A.evaluate("__test.state()"),sl=await L.evaluate("__test.state()");ck("both back outside",!a.in&&!l.in&&Math.hypot(sa.x,sa.z)<25&&Math.hypot(sl.x,sl.z)<25,[sa,sl]);
await go(3);ck("does not reopen by itself",!(await q(A)).cave.in);await pos(A,-8,-8);await pos(L,-9,-7);await go(1);await pos(A,...ST[1]);await pos(L,...ST[0]);await go(4.5);ck("opens again",(await q(A)).cave.in&&(await q(L)).cave.in);
await A.evaluate("CapyNet.leave()");await go(2);ck("friend leaves = back in the forest",!(await q(L)).cave.in&&Math.hypot(...Object.values(await L.evaluate("(({x,z})=>({x,z}))(__test.state())")))<25);await t.end()})()
