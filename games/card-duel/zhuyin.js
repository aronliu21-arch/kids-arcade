'use strict';

window.Zhuyin=(()=>{
const HAN=/[\u3400-\u9fff]/,key=t=>[...String(t||'')].filter(c=>HAN.test(c)).join('');
const known=new Map(Object.entries({充能:'ㄔㄨㄥ ㄋㄥˊ',加油:'ㄐㄧㄚ ㄧㄡˊ',換人:'ㄏㄨㄢˋ ㄖㄣˊ',結束回合:'ㄐㄧㄝˊ ㄕㄨˋ ㄏㄨㄟˊ ㄏㄜˊ',返回招式:'ㄈㄢˇ ㄏㄨㄟˊ ㄓㄠ ㄕˋ',特性:'ㄊㄜˋ ㄒㄧㄥˋ',一號:'ㄧ ㄏㄠˋ',二號:'ㄦˋ ㄏㄠˋ',三號:'ㄙㄢ ㄏㄠˋ',四號:'ㄙˋ ㄏㄠˋ',五號:'ㄨˇ ㄏㄠˋ',招式一:'ㄓㄠ ㄕˋ ㄧ',招式二:'ㄓㄠ ㄕˋ ㄦˋ',招式三:'ㄓㄠ ㄕˋ ㄙㄢ',招式四:'ㄓㄠ ㄕˋ ㄙˋ',你可以說:'ㄋㄧˇ ㄎㄜˇ ㄧˇ ㄕㄨㄛ',基本攻擊:'ㄐㄧ ㄅㄣˇ ㄍㄨㄥ ㄐㄧˊ',要:'ㄧㄠˋ',不要:'ㄅㄨˊ ㄧㄠˋ',換你了:'ㄏㄨㄢˋ ㄋㄧˇ ㄌㄜ˙',還沒換你:'ㄏㄞˊ ㄇㄟˊ ㄏㄨㄢˋ ㄋㄧˇ',等:'ㄉㄥˇ',幼晴:'ㄧㄡˋ ㄑㄧㄥˊ',陸晨:'ㄌㄨˋ ㄔㄣˊ'}));
function learn(stats){for(const [k,v] of Object.entries(stats?.zy||{}))if(typeof v==='string'&&v.split(' ').length===[...k].length)known.set(k,v)}
const one=(c,r)=>{const s=[...r.replace(/[ˊˇˋ˙]/g,'')];return '<z-y style="--n:'+s.length+'" data-z="'+esc(s.join('\n'))+'" data-t="'+(r.match(/[ˊˇˋ˙]/)||[''])[0]+'">'+esc(c)+'</z-y>'};
function html(t){t=String(t??'');const r=known.get(key(t))?.split(' ');if(!r)return esc(t);let i=0;return [...t].map(c=>HAN.test(c)?one(c,r[i++]):esc(c)).join('')}
return {html,learn,has:t=>known.has(key(t))}
})();
