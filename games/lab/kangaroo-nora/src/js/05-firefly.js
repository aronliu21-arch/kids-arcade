function renderFirefly(api){
  const host=api.host, older=!!api.older, goal=older?10:7, duration=older?42:50;
  host.innerHTML=`<style>
  .ff-game{height:100%;width:100%;display:flex;flex-direction:column;gap:7px;padding:6px;min-height:0;box-sizing:border-box;color:#fff9de;overflow:hidden;font-family:system-ui,sans-serif}
  .ff-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#223b43;border:2px solid #48676a;border-radius:15px;flex:none;box-shadow:0 3px 0 #10292e}
  .ff-title{font-size:clamp(16px,2.3vw,24px);font-weight:900;line-height:1.1}
  .ff-title small,.ff-count small{display:block;font-size:10px;color:#c5e7d7;font-weight:700}
  .ff-count{font-size:clamp(16px,2vw,22px);font-weight:900;color:#ffe399;text-align:right;white-space:nowrap}
  .ff-time{height:8px;border-radius:12px;background:#19383e;overflow:hidden;border:1px solid #416267;flex:none}
  .ff-time span{display:block;height:100%;width:100%;border-radius:12px;background:linear-gradient(90deg,#58ddbe,#f9dc84);transition:width .35s linear}
  .ff-field{flex:1;min-height:0;position:relative;isolation:isolate;overflow:hidden;border-radius:19px;border:2px solid #426772;background:radial-gradient(ellipse at 80% 15%,#486c65 0,transparent 40%),linear-gradient(165deg,#162b43,#153b3f 62%,#11332e);box-shadow:inset 0 0 28px #091c27}
  .ff-forest{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;z-index:-1;opacity:.59;pointer-events:none}
  .ff-dusk{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#0f354575,transparent 62%,#071a4275);z-index:0}
  .ff-ambient{position:absolute;background:#e2f4c6;width:3px;height:3px;box-shadow:0 0 10px #aeec97;border-radius:100%;opacity:.5;pointer-events:none;animation:fftwinkle 3s infinite alternate}
  .ff-buddy{position:absolute!important;bottom:6px!important;left:8px!important;width:clamp(45px,12vw,105px)!important;height:clamp(45px,15vh,105px)!important;z-index:1;pointer-events:none;opacity:.85;object-fit:contain}
  .ff-jar{position:absolute;bottom:7px;right:10px;width:48px;height:58px;background:#bce5df30;border:3px solid #a9d9c7;border-radius:13px 13px 17px 17px;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 12px #c1e8cd80,0 0 17px #90f4b34d;z-index:1;pointer-events:none}
  .ff-jar:before{content:"";position:absolute;top:-5px;width:34px;height:8px;background:#d4b47d;border-radius:4px;border:2px solid #f3d8a1}
  .ff-jar .ff-jewel{width:33px!important;height:33px!important;filter:drop-shadow(0 0 7px #f5ff90);animation:fftwinkle .9s alternate infinite}
  .ff-target{position:absolute;z-index:3;display:grid;place-items:center;width:64px;height:64px;min-height:48px;min-width:48px;border:0;padding:0;border-radius:50%;background:transparent;color:#ffffa3;cursor:pointer;touch-action:manipulation;transform:translate(-50%,-50%);transition:left 1.9s ease-in-out,top 1.9s ease-in-out;outline:none;-webkit-tap-highlight-color:transparent}
  .ff-target:focus-visible{outline:3px solid #fff7bd;outline-offset:1px}
  .ff-target:before{content:"";position:absolute;inset:3px;border-radius:50%;background:radial-gradient(circle,#ffffb5b3 0,#fff79d6d 24%,#dafa8c44 39%,#e1ff8c11 62%,transparent 76%);filter:blur(1px);animation:fftwinkle .95s infinite alternate}
  .ff-target:after{content:"";width:30px;height:30px;position:absolute;border:2px solid #f3fbbb75;border-radius:50%;animation:ffring 1.4s infinite ease-out}
  .ff-bug{position:relative;font-size:30px;line-height:1;filter:drop-shadow(0 0 9px #ffffb0);pointer-events:none;letter-spacing:0}
  .ff-bug:before,.ff-bug:after{content:"";position:absolute;top:5px;width:12px;height:15px;border-radius:70% 70% 30% 10%;background:#e6f9ceba;transform-origin:right bottom;animation:ffflutter .18s infinite alternate;z-index:-1}
  .ff-bug:before{left:-8px;transform:rotate(-25deg)}.ff-bug:after{right:-8px;transform:scaleX(-1) rotate(-25deg)}
  .ff-hit{position:absolute;z-index:5;color:#ffffa7;font-size:23px;font-weight:900;text-shadow:0 0 10px #e5ff5b;pointer-events:none;animation:ffpop .6s ease-out both;transform:translate(-50%,-50%)}
  .ff-help{font-size:clamp(11px,1.7vw,15px);flex:none;text-align:center;color:#e0f0dc;background:#253f44;border-radius:11px;padding:5px;line-height:1.13}
  @keyframes fftwinkle{from{opacity:.6}to{opacity:1}}@keyframes ffring{0%{scale:.6;opacity:.9}100%{scale:2;opacity:0}}@keyframes ffflutter{from{opacity:.5}to{opacity:1}}@keyframes ffpop{0%{opacity:1;translate:0 0;scale:.85}100%{opacity:0;translate:0 -34px;scale:1.45}}
  @media(max-height:400px){.ff-game{padding:3px;gap:3px}.ff-top{padding:3px 10px}.ff-help{padding:2px;font-size:10px}.ff-time{height:5px}.ff-target{width:54px;height:54px}.ff-jar{transform:scale(.8);transform-origin:bottom right}.ff-title small,.ff-count small{font-size:9px}}
  @media(max-width:450px){.ff-target{width:58px;height:58px}.ff-top{padding:5px 8px}.ff-game{gap:5px}.ff-jar{width:43px;height:50px}}
  @media(prefers-reduced-motion:reduce){.ff-target,.ff-time span{transition:none}.ff-target:before,.ff-target:after,.ff-ambient,.ff-jar .ff-jewel,.ff-bug:before,.ff-bug:after{animation:none}}
  </style><div class="ff-game"><div class="ff-top"><div class="ff-title">✦ Firefly Chase<small>追逐螢火蟲</small></div><div class="ff-count" aria-live="polite">0 / ${goal}<small>已收集 • Caught</small></div></div><div class="ff-time"><span></span></div><div class="ff-field" aria-label="Firefly playground 螢火蟲遊戲場">${api.forestSVG('ff-forest')}<div class="ff-dusk"></div>${api.pixelCompanion(older?4:3,'ff-buddy')}<div class="ff-jar">${api.pixelIcon(3,'ff-jewel')}</div><button class="ff-target" aria-label="Catch firefly 抓螢火蟲"><span class="ff-bug">✦</span></button></div><div class="ff-help">Tap the little light to guide it home! • 點亮光，帶螢火蟲回家！</div></div>`;
  const field=host.querySelector('.ff-field'), target=host.querySelector('.ff-target'), countEl=host.querySelector('.ff-count'), bar=host.querySelector('.ff-time span');
  for(let i=0;i<25;i++){const el=document.createElement('i');el.className='ff-ambient';el.style.left=((i*37+13)%100)+'%';el.style.top=((i*53+7)%100)+'%';el.style.animationDelay=-(i%5)*.7+'s';field.append(el)}
  let count=0,finished=false,cleaned=false,seq=0,remaining=duration,moveTimer=0,tickTimer=0,clockStart=performance.now();const transient=new Set();
  const points=[[.25,.30],[.74,.36],[.46,.67],[.16,.61],[.80,.63],[.52,.20],[.31,.5],[.64,.50],[.72,.18],[.43,.43],[.15,.2],[.84,.47]];
  target.style.transitionDuration=older?'1.18s':'2.15s';
  function position(immediate=false){
    if(finished||cleaned)return;
    const r=field.getBoundingClientRect(),tw=target.offsetWidth||60,th=target.offsetHeight||60,xpad=Math.min(.48,(tw/2+5)/Math.max(1,r.width)),ypad=Math.min(.48,(th/2+5)/Math.max(1,r.height));
    const point=points[seq++%points.length], x=xpad+point[0]*(1-2*xpad), y=ypad+point[1]*(1-2*ypad);
    if(immediate){
      target.style.transitionProperty='none';target.style.left=(x*100)+'%';target.style.top=(y*100)+'%';target.getBoundingClientRect();target.style.transitionProperty='left, top';
    }else{target.style.left=(x*100)+'%';target.style.top=(y*100)+'%'}
  }
  function finish(){
    if(finished||cleaned)return;finished=true;clearInterval(moveTimer);clearInterval(tickTimer);target.disabled=true;api.sound('win');
    api.onFinish({score:count,detail:count+' / '+goal+' fireflies • '+count+' 隻螢火蟲'});
  }
  function catchOne(){
    if(finished||cleaned)return;count++;
    const fieldRect=field.getBoundingClientRect(),targetRect=target.getBoundingClientRect(),hit=document.createElement('span');hit.className='ff-hit';hit.textContent='+1 ✦';hit.style.left=(targetRect.left-fieldRect.left+targetRect.width/2)+'px';hit.style.top=(targetRect.top-fieldRect.top+targetRect.height/2)+'px';field.append(hit);
    const timeout=setTimeout(()=>{hit.remove();transient.delete(timeout)},620);transient.add(timeout);
    countEl.innerHTML=count+' / '+goal+'<small>已收集 • Caught</small>';api.sound('discover');
    if(count>=goal){finish();return}
    position(true);
  }
  function onResize(){position(true)}
  target.addEventListener('click',catchOne);
  window.addEventListener('resize',onResize);
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(onResize):null;ro?.observe(field);
  position(true);
  moveTimer=setInterval(()=>position(),older?1150:2500);
  tickTimer=setInterval(()=>{if(finished||cleaned)return;remaining=Math.max(0,duration-(performance.now()-clockStart)/1000);bar.style.width=(remaining/duration*100)+'%';if(remaining<=0)finish()},120);
  return {
    cleanup(){if(cleaned)return;cleaned=true;clearInterval(moveTimer);clearInterval(tickTimer);transient.forEach(clearTimeout);transient.clear();window.removeEventListener('resize',onResize);ro?.disconnect();target.removeEventListener('click',catchOne)},
    state(){return {score:count,goal,remaining:Math.ceil(remaining),finished,cleaned}},
    solve(){if(!finished&&!cleaned)catchOne()}
  };
}
