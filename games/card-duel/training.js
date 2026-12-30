(()=>{
const dlg=document.createElement('dialog');dlg.className='guide18';document.body.append(dlg);
dlg.oncancel=()=>window.speechSynthesis?.cancel();
const cache=new Map();
const auto=new Map();
function autoCut(c){
 if(!c.cutout)return null;
 if(!auto.has(c.binderKey)){const im=new Image();auto.set(c.binderKey,im);im.src=window.cutoutURL?window.cutoutURL(c.binderKey):'/api/cutout?key='+encodeURIComponent(c.binderKey)}
 const im=auto.get(c.binderKey);return im.naturalWidth?im:null
}
window.cut18=(c,im)=>{
 if(!c.binderKey||!im?.naturalWidth)return null;
 if(cache.has(c.binderKey))return cache.get(c.binderKey)||autoCut(c);
 let pts;try{pts=JSON.parse(localStorage.getItem('trace18:'+c.binderKey))}catch{}
 if(!pts?.length){cache.set(c.binderKey,null);return autoCut(c)}
 const w=im.naturalWidth,h=im.naturalHeight,xs=pts.map(p=>p[0]*w),ys=pts.map(p=>p[1]*h),x=Math.min(...xs),y=Math.min(...ys),cv=document.createElement('canvas');cv.width=Math.ceil(Math.max(...xs)-x);cv.height=Math.ceil(Math.max(...ys)-y);const g=cv.getContext('2d');g.beginPath();pts.forEach((p,i)=>g.lineTo(xs[i]-x,ys[i]-y));g.closePath();g.clip();g.drawImage(im,-x,-y);cache.set(c.binderKey,cv);return cv
};
function trace(card){
 dlg.innerHTML='<div class="row"><b>角色剪影</b><button id="cancel18">取消</button></div><p>沿角色外圍畫一圈，放開就會自動連起來。可以重畫。</p><canvas id="trace18"></canvas><div class="controls"><button id="clear18">恢復整張卡</button><button id="save18" class="primary" disabled>儲存角色</button></div><small id="warn18"></small>';dlg.showModal();
 const cv=$('trace18'),g=cv.getContext('2d'),im=new Image(),key='trace18:'+card.binderKey;let pts=[],drawing=false;
 function paint(){g.drawImage(im,0,0);g.beginPath();pts.forEach(([x,y])=>g.lineTo(x*cv.width,y*cv.height));if(!drawing)g.closePath();g.lineWidth=3;g.strokeStyle='#42fff0';g.stroke();if(!drawing&&pts.length){g.fillStyle='#06142ca8';g.rect(0,0,cv.width,cv.height);g.fill('evenodd')}}
 im.onload=()=>{cv.width=im.width;cv.height=im.height;paint()};im.src=card.photo;
 function point(e){const r=cv.getBoundingClientRect(),clamp=v=>Math.max(0,Math.min(1,v));pts.push([clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]);paint()}
 cv.onpointerdown=e=>{if(!im.naturalWidth)return;cv.setPointerCapture(e.pointerId);pts=[];drawing=true;$('save18').disabled=true;point(e)};
 cv.onpointermove=e=>{if(drawing)point(e)};
 cv.onpointerup=e=>{drawing=false;point(e);let a=0;pts.forEach(([x,y],i)=>{let q=pts[(i+1)%pts.length];a+=x*q[1]-y*q[0]});$('save18').disabled=pts.length<4||Math.abs(a)<.01};
 cv.onpointercancel=()=>{drawing=false;pts=[];paint()};
 function save(reset){try{if(reset)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(pts.map(p=>p.map(v=>+v.toFixed(4)))));cache.delete(card.binderKey);dlg.close()}catch{$('warn18').textContent='無法儲存，請確認儲存空間。'}}
 $('clear18').onclick=()=>save(true);$('save18').onclick=()=>save(false);$('cancel18').onclick=()=>dlg.close()
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.trace!==undefined)trace(s.players[+b.dataset.trace].active);if(b.dataset.slottrace){const [i,j]=b.dataset.slottrace.split(',');const c=queue(+i)[+j];trace({photo:c.photo,binderKey:c.binder.key})}})
})();
