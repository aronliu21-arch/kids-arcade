/* Woodland Rune Match – standalone minigame, no dependencies beyond supplied API. */
function renderRuneMatch(api) {
  const host=api.host, pairs=api.older?6:4;
  let active=true,finished=false,locked=false,moves=0,matched=0,first=-1,second=-1,timer=0,lastFeedback='Find matching runes · 找出相同的符文';
  // Alternate animal and charm sprites, choosing one unique set per session.
  const pool=Array.from({length:16},(_,i)=>i);
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const icons=shuffle(pool).slice(0,pairs);
  const cards=shuffle(icons.flatMap(id=>[{id,found:false,flipped:false},{id,found:false,flipped:false}]));
  const style=document.createElement('style');
  style.textContent=`
.kangaRune{position:relative;isolation:isolate;flex:1;min-height:0;min-width:0;display:flex;flex-direction:column;color:#ffe9b8;border:2px solid #b38c52;border-radius:10px;overflow:hidden;background:#17372d;box-shadow:0 3px #26382a}
.kangaRune .runeBackdrop{position:absolute;inset:0;width:100%;height:100%;z-index:-2;opacity:.72;pointer-events:none;image-rendering:pixelated}.kangaRune:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#142f26d8,#152e2472)}
.kangaRune .runeHud{padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:6px;flex:none;background:#193a2fe8;box-shadow:inset 0 -1px #b38c52}
.kangaRune .runeTitle{font-weight:800;font-size:clamp(15px,2vw,24px);line-height:1.08;text-shadow:2px 2px #13231d;font-family:ui-monospace,monospace;letter-spacing:-.04em}.kangaRune .runeTitle small{display:block;font-family:system-ui,sans-serif;font-weight:600;color:#cde0b8;font-size:.65em}
.kangaRune .runeCounter{background:#f3d998;color:#69451f;border:2px solid #b88b4f;border-radius:6px;padding:5px 9px;font-weight:900;white-space:nowrap;text-align:center;line-height:1.1;font-size:clamp(13px,1.6vw,20px)}.kangaRune .runeCounter small{display:block;font-size:10px;font-weight:700}
.kangaRune .runeBoard{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(48px,1fr));grid-template-rows:repeat(var(--rune-rows),minmax(48px,1fr));gap:clamp(5px,1.3vw,13px);padding:clamp(5px,1.7vw,16px);width:min(100%,900px);align-self:center}
.kangaRune .runeCard{position:relative;isolation:isolate;display:grid;place-items:center;min-width:48px;min-height:48px;overflow:hidden;cursor:pointer;touch-action:manipulation;border:2px solid #bd9250;border-radius:8px;color:#fff1bc;background:repeating-linear-gradient(135deg,#315c49 0 8px,#3d6d50 8px 16px);box-shadow:0 3px #132d25,inset 0 0 0 3px #14372d66;transition:transform .15s,background .18s}
.kangaRune .runeCard:focus-visible{outline:3px solid #fff29b;outline-offset:1px}.kangaRune .runeCard:disabled{cursor:default}
.kangaRune .runeCard .runeBackMark{font-size:clamp(25px,4vw,53px);color:#f4c86c;text-shadow:2px 3px #725a34;line-height:1;transform:rotate(-10deg)}
.kangaRune .runeCard .runeBackMark:after{content:'';position:absolute;inset:0;border:1px solid #e2c27580;transform:rotate(45deg) scale(.6)}
.kangaRune .runeCard.revealed{background:linear-gradient(145deg,#fff7d8,#efcc8c);border-color:#cc9b54;box-shadow:0 3px #634f32,inset 0 0 0 2px #fff9df}
.kangaRune .runeFace{width:82%;height:82%;min-height:0;max-width:130px;max-height:130px;image-rendering:pixelated;filter:drop-shadow(0 2px #98744b66);pointer-events:none;display:block}
.kangaRune .runeCard.found{background:linear-gradient(145deg,#daedbb,#85b473);border-color:#a6d78d;box-shadow:0 3px #456c44,inset 0 0 0 2px #e7ffd4;animation:runeMatched .44s ease-out}.kangaRune .runeCard.found:after{position:absolute;right:4px;top:3px;content:'✓';color:#325b35;background:#f9f0bd;border:1px solid #7da568;border-radius:3px;font-weight:900;font-size:16px;padding:0 3px}
.kangaRune .runeFooter{flex:none;text-align:center;padding:5px 6px 7px;min-height:28px;background:#173a2fd9;font-weight:750;color:#fce7b0;font-size:clamp(11px,1.5vw,16px);line-height:1.15}.kangaRune .runeFooter.good{color:#c8f3ab}.kangaRune .runeFooter.retry{color:#ffe1a6}
@keyframes runeMatched{0%{transform:scale(.94)}50%{transform:scale(1.035)}100%{transform:scale(1)}}
@media(max-width:650px) and (orientation:portrait){.kangaRune .runeBoard{grid-template-columns:repeat(3,minmax(48px,1fr));grid-template-rows:repeat(var(--rune-rows-portrait),minmax(48px,1fr));gap:6px}.kangaRune.younger .runeBoard{grid-template-columns:repeat(2,minmax(48px,1fr))}.kangaRune .runeHud{padding:5px 6px}.kangaRune .runeCounter{padding:4px 6px}}
@media(max-height:460px) and (orientation:landscape){.kangaRune .runeHud{padding:3px 6px}.kangaRune .runeTitle{font-size:15px}.kangaRune .runeCounter{padding:3px 5px}.kangaRune .runeBoard{grid-template-columns:repeat(6,minmax(48px,1fr));grid-template-rows:repeat(2,minmax(48px,1fr));gap:4px;padding:4px}.kangaRune.younger .runeBoard{grid-template-columns:repeat(4,minmax(48px,1fr))}.kangaRune .runeFooter{min-height:20px;padding:3px 4px;font-size:11px}.kangaRune .runeFace{height:86%;width:80%}}
@media(prefers-reduced-motion:reduce){.kangaRune .runeCard{animation:none;transition:none}}
`;
  const wrap=document.createElement('section');wrap.className='kangaRune'+(api.older?'':' younger');
  wrap.style.setProperty('--rune-rows',String(api.older?3:2));wrap.style.setProperty('--rune-rows-portrait','4');
  wrap.innerHTML=(api.forestSVG?api.forestSVG('runeBackdrop'):'')+'<div class="runeHud"><div class="runeTitle">Woodland Rune Match<small>森林符文配對</small></div><div class="runeCounter"><span data-rune-counter></span><small>Pairs · 配對</small></div></div><div class="runeBoard" role="group" aria-label="Memory matching cards 記憶配對"></div><div class="runeFooter" aria-live="polite"></div>';
  host.append(style,wrap);
  const board=wrap.querySelector('.runeBoard'),counter=wrap.querySelector('[data-rune-counter]'),footer=wrap.querySelector('.runeFooter');
  function icon(id){return id<10?api.pixelIcon(id,'runeFace'):api.pixelCompanion(id-10,'runeFace')}
  function sound(kind){try{api.sound?.(kind)}catch(_){}}
  function draw(){
    counter.textContent=matched+' / '+pairs;footer.textContent=lastFeedback;
    board.replaceChildren();
    cards.forEach((card,i)=>{
      const b=document.createElement('button'); b.type='button';b.className='runeCard'+(card.flipped||card.found?' revealed':'')+(card.found?' found':'');
      b.dataset.runeIndex=i;b.disabled=card.found||locked||finished;
      b.setAttribute('aria-label',card.found?'Matched card 已配對':card.flipped?'Revealed card 已翻開':'Turn over rune '+(i+1)+' 翻開符文');
      b.innerHTML=card.flipped||card.found?icon(card.id):'<span class="runeBackMark" aria-hidden="true">✧</span>';board.append(b);
    });
  }
  function complete(){
    if(!active||finished)return; finished=true;locked=true;
    lastFeedback='All runes restored! · 全部符文已找到！';footer.className='runeFooter good';draw();sound('win');
    timer=setTimeout(()=>{if(active)api.onFinish({score:pairs,detail:matched+'/'+pairs+' pairs · '+moves+' moves'});},450);
  }
  function flip(i){
    if(!active||locked||finished||i===first||!cards[i]||cards[i].found)return;
    cards[i].flipped=true;
    if(first<0){first=i;lastFeedback='Find its twin · 找到另一個一樣的符文';footer.className='runeFooter';sound('discover');draw();return}
    moves++;second=i;locked=true;
    if(cards[first].id===cards[second].id){
      cards[first].found=cards[second].found=true;matched++;first=second=-1;locked=false;lastFeedback='Pair found! · 找到一對！';footer.className='runeFooter good';draw();
      if(matched===pairs)complete();else sound('discover');
    }else{
      lastFeedback='Remember these two! · 記住這兩個，再試試！';footer.className='runeFooter retry';draw();sound('retry');
      timer=setTimeout(()=>{if(!active||finished)return;cards[first].flipped=cards[second].flipped=false;first=second=-1;locked=false;lastFeedback='Try another pair · 再找另一對';draw()},850);
    }
  }
  function click(e){const b=e.target.closest('[data-rune-index]');if(b&&board.contains(b))flip(+b.dataset.runeIndex)}
  board.addEventListener('click',click); draw();
  return {
    cleanup(){if(!active)return;active=false;clearTimeout(timer);board.removeEventListener('click',click);wrap.remove();style.remove()},
    state(){return {pairs,matched,moves,finished,locked,first,second,cards:cards.map(c=>({...c}))}},
    solve(){
      if(!active||finished)return false;clearTimeout(timer);
      // Deterministic helper resolves any in-flight mismatch, then completes all remaining pairs by ID.
      if(first>=0)cards[first].flipped=false;if(second>=0)cards[second].flipped=false;first=second=-1;locked=false;
      const ids=[...new Set(cards.filter(c=>!c.found).map(c=>c.id))];
      for(const id of ids){const inds=cards.map((c,i)=>c.id===id&&!c.found?i:-1).filter(i=>i>=0);if(inds.length===2){flip(inds[0]);flip(inds[1])}}
      return finished;
    }
  };
}
