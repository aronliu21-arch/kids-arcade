"""Tests camera.js with simulated cameras, then Spell Battle and TV Party with a stand-in body tracker.
Run from the repo root: python3 tools/camera-test/test.py [screenshot folder]"""
import sys,subprocess,time
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else None
srv=subprocess.Popen([sys.executable,'-m','http.server','8791'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
B='http://localhost:8791/'
MOCK='''window.__cam=KIND;window.__asks=[];window.__live=0;
const room=document.createElement('canvas');room.width=1440;room.height=1080;(()=>{const x=room.getContext('2d');let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;
x.fillStyle='#789';x.fillRect(0,0,1440,1080);for(let i=0;i<60;i++){x.fillStyle='hsl('+R()*360+',50%,'+(15+R()*70)+'%)';x.fillRect(R()*1400,R()*1040,60+R()*260,60+R()*220);}})();
navigator.mediaDevices.getUserMedia=async c=>{const k=window.__cam,v=c.video,w=v.width.ideal,h=v.height.ideal;__asks.push(w+'x'+h);
 let W=w,H=h;if(k==='low'){W=640;H=480;}if(k==='portrait'){W=h;H=w;}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');let t=0;
 const crop=(k==='crop'&&w>640)||(k==='crop1440'&&w===1440);
 const paint=()=>{t++;if(k==='dark'){x.fillStyle='#000';x.fillRect(0,0,W,H);return;}
  if(crop)x.drawImage(room,180,135,1080,810,0,0,W,H);else x.drawImage(room,0,0,W,H);
  x.fillStyle='#fc8';x.fillRect(W*(.42+.05*Math.sin(t/9)),H*.2,W*.12,H*.75);};
 paint();const s=cv.captureStream(30),iv=setInterval(paint,33);__live++;const tr=s.getVideoTracks()[0],st=tr.stop.bind(tr);let on=1;tr.stop=()=>{if(on){on=0;__live--;clearInterval(iv);}st();};return s;};
'''
FAKE='''export const FilesetResolver={forVisionTasks:async()=>({})};
const pose=cx=>Array.from({length:33},(_,i)=>({x:cx+(i%2?-.04:.04),y:.15+i*.024,z:0,visibility:1}));
export const PoseLandmarker={createFromOptions:async()=>({setOptions:async()=>{},close(){},detectForVideo(src,t,cb){window.__in=(src.videoWidth||src.width)+'x'+(src.videoHeight||src.height);window.__dn=(window.__dn||0)+1;cb({landmarks:[pose(.3),pose(.7)]});}})};'''
fails=0
def ck(name,ok,extra=''):
    global fails;fails+=not ok;print(('ok   ' if ok else 'FAIL ')+name,extra)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    def page(kind,w=1280,h=720,touch=False):
        cx=br.new_context(viewport={'width':w,'height':h},has_touch=touch);pg=cx.new_page();pg.errs=[]
        pg.on('pageerror',lambda e:pg.errs.append(str(e)))
        pg.add_init_script(MOCK.replace('KIND',repr(kind)))
        pg.route('**/vision_bundle.mjs',lambda r:r.fulfill(body=FAKE,content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'}))
        return pg
    H="document.body.innerHTML='<video id=v muted playsinline></video>';"
    for kind,want in [('good','1440x1080'),('crop','640x480'),('crop1440','1280x960'),('low','640x480'),('dark','640x480'),('portrait','480x640')]:
        pg=page(kind);pg.goto(B+'tools/voicetest.html');pg.evaluate(H);pg.add_script_tag(url=B+'camera.js')
        r=pg.evaluate("async()=>{await KACam.open(v);await new Promise(r=>setTimeout(r,300));const a=v.videoWidth+'x'+v.videoHeight,why=KACam.info.why,n=__asks.length;__asks=[];v.srcObject.getTracks().forEach(t=>t.stop());await KACam.open(v);const i=KACam.input(v);return [a,why,n,__asks.join(' '),__live,(i.videoWidth||i.width)+'x'+(i.videoHeight||i.height)]}")
        ck('camera '+kind,r[0]==want and r[4]==1,r)
        if kind=='good':
            ck('second start goes straight to the saved mode',r[3]=='1440x1080');ck('tracking copy is 640x480',r[5]=='640x480')
            r=pg.evaluate("async()=>{const o=performance.now.bind(performance);let f=0;performance.now=()=>f;for(let i=0;i<150;i++){f+=60;KACam.tick(v);}performance.now=o;await new Promise(r=>setTimeout(r,900));return [v.videoWidth,KACam.info.why,__live]}")
            ck('slow computer steps down one level',r[0]==1280 and r[2]==1,r)
            r=pg.evaluate("async()=>{const o=performance.now.bind(performance);let f=1e6;performance.now=()=>f;for(let i=0;i<900;i++){f+=33;KACam.tick(v);}performance.now=o;await new Promise(r=>setTimeout(r,500));return v.videoWidth}")
            ck('30 fps never steps down',r==1280,r)
            r=pg.evaluate("async()=>{KACam.forget();v.srcObject.getTracks().forEach(t=>t.stop());let on=true;setTimeout(()=>{on=false;v.srcObject.getTracks().forEach(t=>t.stop());v.srcObject=null;},900);const s=await KACam.open(v,()=>on);return [s,__live]}")
            ck('leaving while the camera starts turns it off',r==[None,0],r)
        pg.context.close()
    for g,ready in [('move-party',"S.camOK"),('tv-party',"window.TV&&TV.camState==='ok'")]:
        for w,h,t in [(1280,800,0),(1180,820,0),(393,660,1),(750,340,1)]:
            pg=page('good',w,h,bool(t));pg.goto(B+f'games/lab/{g}/index.html?kid=tester');pg.wait_for_timeout(1500)
            if g=='tv-party':
                pg.mouse.click(w/2,h/2);pg.evaluate("TV.startCamera&&TV.startCamera()")
            try: pg.wait_for_function(ready+"&&window.__dn>5",timeout=20000);ok=True
            except Exception as e: ok=False
            r=pg.evaluate("[document.getElementById('vid').videoWidth,window.__in,__live,document.documentElement.scrollHeight-innerHeight]")
            if g=='move-party' and ok:
                if OUT and w in(393,1280): pg.screenshot(path=f'{OUT}/{g}-menu-{w}.jpg',type='jpeg',quality=60)
                pg.evaluate("goCamera('battle')");pg.wait_for_timeout(2500)
                ck('Spell Battle is playing',pg.evaluate("S.mode")=='play',pg.evaluate("document.getElementById('pl').innerText"))
            ck(f'{g} {w}x{h}',ok and r[0]==1440 and r[1]=='640x480' and r[2]==1 and r[3]<=0 and not pg.errs,(r,pg.errs[:3]))
            if OUT: pg.screenshot(path=f'{OUT}/{g}-{w}.jpg',type='jpeg',quality=60)
            pg.context.close()
    br.close()
srv.terminate();print('FAILS',fails);sys.exit(bool(fails))
