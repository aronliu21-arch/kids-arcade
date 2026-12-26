"""Which buttons two players see at each place, at four sizes (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/buttons.py"""
import sys
src=open(__file__.replace("buttons.py","together.py")).read()
exec(src[src.index("import sys"):src.index("    # each child alone first")]+'''
    hints=lambda g:g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)")
    FIT="""()=>{const r=[],H=[...document.querySelectorAll('#hint button')].map(e=>e.getBoundingClientRect()),o=['bMap','bCoop','bJump','bar','joy','top'].map(i=>[i,document.getElementById(i).getBoundingClientRect()]);
      H.forEach(b=>{if(b.left<0||b.right>innerWidth||b.bottom>innerHeight)r.push('off screen');if(b.height<47||b.width<47)r.push('small');o.forEach(([i,q])=>{if(i!='top'&&b.left<q.right-2&&b.right>q.left+2&&b.top<q.bottom-2&&b.bottom>q.top+2)r.push('over '+i)})});return [...new Set(r)]}"""
    A.evaluate("for(const p of['floor','wall','roof'])CapyForest.shared.add('h.'+p,1);CapyForest.shared.add('hit.floor',4);CapyForest.shared.add('hit.wall',4)")
    join()
    for name,x,z,want in(("treehouse",10.9,10.9,["z_ham","z_tea","h_plan"]),("baby",17.8,-14.8,["z_feed","z_rock"]),("stall",-10.4,12.9,["m_shop"]),("photo",-13,10.6,["m_photo","m_album"]),("meadow",3,1,["games","q_map","hs"]),("picnic",4.6,3.3,["eat","carry"]),("boat",16.2,2,["z_boat"])):
        A.evaluate(f"__test.go({x},{z})");L.evaluate(f"__test.go({x+1.2},{z+.9})");go(1.2);h=hints(A);ck(name,all(w in h for w in want),"");print("      ",h)
        for s,(w,k) in{"mac":(1280,800),"ipad":(1180,820),"up":(393,660),"side":(750,340)}.items():
            A.set_viewport_size({"width":w,"height":k});A.evaluate("__test.run(.1)");r=A.evaluate(FIT)
            if r:ck(name+" "+s,False,r);A.screenshot(path=f"/tmp/capy-btn-{name}-{s}.jpg",type="jpeg",quality=70)
            if name=="treehouse":A.screenshot(path=f"/tmp/capy-btn-{s}.jpg",type="jpeg",quality=70)
        A.set_viewport_size({"width":320,"height":240})
    A.evaluate("document.getElementById('mgift').click();document.querySelector('[data-g=\\"1\\"]').click();__test.go(10.9,10.9)");L.evaluate("__test.go(12,11.6)");go(1);h=hints(A);ck("carrying a present at the treehouse",h[:2]==["g_hide","g_no"],h)
'''+src[src.index('    print("errors"'):])
