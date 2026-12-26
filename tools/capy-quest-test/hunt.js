(async()=>{const t=await require('./lib').open();const {A,L,go,ck,q,hs,press,shot,pos}=t;
// puzzles are always solvable, at every level
const st=await A.evaluate(`(()=>{let r={};for(const lv of [1,2,3]){let bad=0,neg=0,n=0,near=0;for(let i=0;i<400;i++){const h=CapyQuest.make(lv),s=h.x.filter(i=>CapyQuest.fits(i,h.c));if(s.length!=1||s[0]!=h.t)bad++;n+=h.c.length;neg+=h.c.filter(c=>!c[1]).length;if(h.x.length!=3+lv)near++}r[lv]=[bad,n/400,neg/400,near]}return r})()`);ck("each puzzle has one answer",[1,2,3].every(l=>!st[l][0]),st);console.log(JSON.stringify(st));
const cl=await A.evaluate("CapyQuest.SP.map(s=>[s[0],s[1],Math.min(...__test.solid.map(o=>Math.hypot(o[0]-s[2],o[1]-s[3])-o[2]))]).filter(a=>a[2]<.9)");ck("dig spots are free",!cl.length,cl);
await pos(A,0,3);await pos(L,1.8,3);await go(1.5);ck("offered",(await hs(A)).includes("q_map"),await hs(A));await press(A,"q_map");await go(1);
let a=await q(A),l=await q(L);ck("both start, split",a.hunt&&l.hunt&&a.hunt.map!=l.hunt.map&&a.hunt.t==l.hunt.t,[a,l]);await shot("h1");
const S=await A.evaluate("CapyQuest.SP"),M=a.hunt.map?A:L,C=a.hunt.map?L:A,H=a.hunt;
const w=H.x.filter(i=>i!=H.t);await pos(M,S[w[0]][2],S[w[0]][3]);await go(1);ck("alone = wait",(await hs(M)).includes("q_wait")&&!(await hs(M)).includes("q_dig"),await hs(M));
for(let k=0;k<2;k++){await pos(M,S[w[k]][2],S[w[k]][3]);await pos(C,S[w[k]][2]+1.2,S[w[k]][3]);await go(1);ck("dig offered",(await hs(C)).includes("q_dig"),await hs(C));await press(k?C:M,"q_dig");await go(2.6);if(!k)await shot("h2");await go(2);a=await q(A);l=await q(L);ck("wrong counted on both "+(k+1),a.hunt.miss==k+1&&l.hunt.miss==k+1,[a,l])}
ck("shown after two",a.hunt.show&&l.hunt.show);
await pos(M,S[H.t][2],S[H.t][3]);await pos(C,S[H.t][2]+1.3,S[H.t][3]);await go(1);await shot("h3");await press(M,"q_dig");await C.evaluate("0");await go(3.8);await shot("h4");await go(1.2);a=await q(A);l=await q(L);ck("won on both",a.hunt.over&&l.hunt.over,[a,l]);await shot("h5");
ck("in both treasure books",(await A.evaluate("Object.values(__test.mem.finds).reduce((a,b)=>a+b,0)"))==1&&(await L.evaluate("Object.values(__test.mem.finds).reduce((a,b)=>a+b,0)"))==1);
await L.evaluate("document.querySelector('#qmore').click()");await go(1);const a2=await q(A),l2=await q(L);ck("roles swap",a2.hunt.map!=a.hunt.map&&l2.hunt.map==!l.hunt.map&&a2.hunt.t==l2.hunt.t,[a2,l2]);
await L.evaluate("CapyNet.leave()");await go(1);ck("friend leaves = hunt ends",!(await q(A)).hunt);await t.end()})()
