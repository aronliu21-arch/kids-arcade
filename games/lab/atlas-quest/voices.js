const player=new Audio(), recorded=new Set(["4ready", "1map0", "6find1", "4look0", "7map0", "7ready", "6ready", "6found", "4end", "3hunt0", "1hunt1", "0find1", "1look0", "7look2", "3end", "1hunt0", "7look1", "0hunt0", "7find0", "4meet", "3look0", "0hunt1", "3ready", "0meet", "7end", "3map2", "7map1", "4map1", "0retry", "7look0", "5ready", "6look0", "4found", "3hunt1", "1look1", "4find2", "4map2", "0ready", "3map1", "6map2", "7find2", "2retry", "3meet", "7retry", "1map1", "6map0", "6find2", "0look0", "0look1", "3find0", "3retry", "6map1", "5found", "3look1", "7meet", "0find0", "3map0", "4hunt0", "7found", "5hunt1", "7hunt0", "1map2", "6meet", "1find1", "6hunt1", "0map2", "7hunt1", "7map2", "0look2", "6look1", "0end", "4look1", "0found", "0map1", "6retry", "6hunt0", "4find0", "4look2", "0map0", "4hunt1", "6find0", "5end", "6end", "3look2", "4find1", "1retry", "3find2", "3found", "6look2", "4map0", "5hunt0", "5retry", "1find0", "5meet", "2hunt0", "7find1", "1find2", "4retry", "3find1", "2hunt1", "1look2", "0find2"]);
let activeCue='', autoVoice=false, pausedVoice=false, started=false;
function voiceUI(icon,label){
 const b=$('listen');if(!b)return;
 b.textContent=icon;b.title=label;b.setAttribute('aria-label',label);
 b.classList.toggle('playing',speechBusy);
}
function resetClip(){
 player.onended=player.onerror=null;player.pause();pausedVoice=false;
 if(player.readyState)player.currentTime=0;
 voiceUI('▶','Play voice');
}
const zhClips=new Set(['0note0','0note1','0note2','0note3','0note4','0note5','0note6',"4ready", "2find0", "1map0", "6find1", "4look0", "1ready", "7map0", "7ready", "6ready", "0home3", "2map0", "6found", "5map2", "4end", "0home7", "0east4", "3hunt0", "1hunt1", "0find1", "5map1", "1look0", "7look2", "5look0", "3end", "1hunt0", "7look1", "0hunt0", "7find0", "4meet", "3look0", "5map0", "0hunt1", "3ready", "0meet", "7end", "3map2", "7map1", "0home1", "4map1", "0retry", "7look0", "5ready", "6look0", "4found", "2map1", "2find2", "0east1", "3hunt1", "2found", "1look1", "4find2", "0home6", "4map2", "0ready", "3map1", "0east3", "6map2", "7find2", "2retry", "5look1", "2find1", "3meet", "1map1", "5find2", "6map0", "6find2", "2end", "0look0", "0look1", "3find0", "3retry", "0home2", "2look0", "6map1", "0east5", "5found", "3look1", "7meet", "0east6", "2look1", "0find0", "3map0", "7found", "0home5", "5find1", "1map2", "6meet", "0east2", "1find1", "5find0", "1meet", "0map2", "5look2", "0east0", "2look2", "0home4", "7map2", "0look2", "6look1", "0end", "4look1", "0found", "0map1", "2meet", "4find0", "4look2", "0map0", "6find0", "1found", "5end", "6end", "3look2", "4find1", "1retry", "3find2", "0east7", "0home0", "2map2", "3found", "6look2", "4map0", "1find0", "5meet", "2hunt0", "1end", "7find1", "1find2", "3find1", "2ready", "2hunt1", "1look2", "0find2"]);function hasVoice(){return (zh?zhClips:recorded).has(activeCue)}
function cue(key){toolbar();
 stopVoice();activeCue=ep+key;
 const b=$('listen');b.hidden=!hasVoice();
 b.parentElement.classList.toggle('silent',b.hidden);
 if(!b.hidden&&autoVoice)playCue();
}
function playCue(){
 if(!hasVoice())return;
 const token=++voiceId;
 if(!pausedVoice)player.src=(zh?'zh/':'voices/')+activeCue+'.mp3';
 pausedVoice=false;speechBusy=true;voiceUI('Ⅱ','Pause voice');
 if(stage.dataset.step==='hunt')stage.querySelector('.pet').dataset.mood='talk';
 function done(error){
  if(token!==voiceId)return;
  stopVoice();voiceUI(error?'↻':'▶',error?'Retry audio':'Replay voice');
 }
 player.onended=()=>done(false);player.onerror=()=>done(true);
 player.play().catch(()=>done(true));
}
function toggleClip(){
 if(speechBusy){
  player.pause();voiceId++;speechBusy=false;pausedVoice=true;voiceUI('▶','Resume voice');setMood('idle');return
 }
 autoVoice=true;playCue();
}
function welcome(){
 if(started)return;started=true;
 if(!hasVoice()){autoVoice=true;return}
 const choice=document.createElement('div');choice.id='welcomeVoice';
 choice.innerHTML='<div><small>'+(ep?'ATLAS QUEST':'USA • WASHINGTON • SEATTLE')+'</small><h2>'+episodes[ep][0]+'</h2><button class="btn primary">▶ &nbsp; Listen to the story</button><button class="btn">Read on my own</button></div>';
 if(!ep)choice.firstChild.className="localStart";document.body.append(choice);stage.inert=true;
 choice.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{choice.remove();stage.inert=false;autoVoice=!i;if(autoVoice)playCue()})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&speechBusy&&player.onended)toggleClip()})
