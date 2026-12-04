// ============ watercolor art (SVG) ============
const HAIR={nora:'#24232c',mei:'#6b3d1f',gran:'#c9c9d4',prof:'#8a8fa8',iris:'#e8b64a',wren:'#dee2e6',sunny:'#f08c00',juni:'#2b8a3e',lola:'#a5d8ff',bree:'#343a40'};
const ROBE={nora:'#1c7ed6',mei:'#2f9e44',gran:'#364fc7',prof:'#5c3d8f',iris:'#e03131',wren:'#495057',sunny:'#fcc419',juni:'#66a80f',lola:'#d0ebff',bree:'#0b7285'};
const TRIM={nora:'#f76707',mei:'#d3f9d8',gran:'#ced4da',prof:'#ffd43b',iris:'#ffe066',wren:'#b197fc',sunny:'#ffffff',juni:'#d8f5a2',lola:'#ffffff',bree:'#ffd43b'};
const DEFS=`<defs>
<filter id="soft"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<filter id="wash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".015" numOctaves="3" seed="5"/><feDisplacementMap in="SourceGraphic" scale="26"/><feGaussianBlur stdDeviation="3"/></filter>
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="warm"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
</defs>`;
const NORA_DIM={happy:[305,510],wow:[218,510],brave:[252,510],cast:[350,510],sad:[209,510],sleepy:[234,510],wave:[278,510]};
const KID_SETS=['nora','nora2','nora3','nora4'], KID_H=[310,330,346,368]; // kid grows each school year
const KID_DIM=/*KIDDIM*/{nora:{happy:[305,510],wow:[218,510],brave:[252,510],cast:[350,510],sad:[209,510],sleepy:[234,510],wave:[278,510]},nora2:{happy:[235,671],wow:[169,663],brave:[208,657],cast:[272,655],sad:[167,667],sleepy:[191,671],wave:[220,667]},nora3:{happy:[238,677],wow:[171,669],brave:[232,662],cast:[260,661],sad:[168,672],sleepy:[192,676],wave:[220,672]},nora4:{happy:[252,690],wow:[159,685],brave:[243,680],cast:[237,678],sad:[157,680],sleepy:[193,683],wave:[227,681]}};
function kidYr(){ return Math.min(4,Math.max(1,((typeof S!=='undefined'&&S&&S.year)||1))); }
const FOE_ART={blob:[261,244,300],imps:[271,231,280],crystal:[217,247,320],golem:[337,326,360]};
const DRAGON_ART={ember:[244,304,250],thistle:[295,357,300]};
const FRIEND_ART={mei:[105,190,300],sunny:[197,300,300],juni:[190,300,300],iris:[113,190,300],lola:[133,193,305],wren:[121,192,305],bree:[108,242,360],gran:[109,225,345],prof:[144,247,370]};
const FRIEND_EMO={'sunny-sad':[126,285],'sunny-wow':[177,285],'juni-sad':[135,285],'juni-wow':[179,285],'mei-sad':[159,285],'iris-sad':[157,283],'lola-sad':[171,277],'wren-sad':[151,284],'bree-sad':[149,315],'gran-sad':[150,310],'mei-wow':[168,287],'iris-wow':[188,286],'lola-wow':[172,279],'wren-wow':[152,284],'bree-wow':[190,316],'gran-wow':[174,310]};
// Lucas's own watercolor portraits (Gemini, 2026-11-27).
const LUCAS_ART=true;
const Y2ART={nora:{},f:{},femo:{},drag:{},foe:{}}; // filled in by the Year 2 art
// Shared Year 2 student portraits from Nora's existing watercolor artwork.
Object.assign(Y2ART.f,{"mei": [122, 251, 318], "iris": [109, 250, 318], "sunny": [176, 250, 318], "juni": [131, 230, 318], "wren": [103, 233, 323]});
Object.assign(Y2ART.femo,{"mei-sad": [122, 251], "iris-sad": [110, 251], "sunny-sad": [178, 250], "juni-sad": [133, 230], "wren-sad": [103, 233], "mei-wow": [122, 251], "iris-wow": [132, 251], "sunny-wow": [178, 251], "juni-wow": [132, 230], "wren-wow": [103, 233]});
function y2(){ return ((S&&S.year)||1)>=2; }
// Students use the newest available portrait for their current school year.
const STUDENT_H=[300,315,346,368];
const STUDENTS=new Set(['mei','iris','wren','sunny','juni','opal','celeste','finn','theo']);
const STUDENT_ART=[null,null,{"f":{"mei":[229,520,0],"iris":[231,520,0],"wren":[222,520,5],"sunny":[392,520,0],"juni":[291,520,0],"opal":[357,520,-3],"celeste":[279,520,12],"finn":[296,520,-8]},"femo":{"mei-sad":[230,520],"mei-wow":[228,520],"iris-sad":[231,520],"iris-wow":[231,520],"wren-sad":[217,520],"wren-wow":[218,520],"sunny-sad":[391,520],"sunny-wow":[392,520],"juni-sad":[291,520],"juni-wow":[291,520],"opal-sad":[352,520],"opal-wow":[353,520],"celeste-sad":[276,520],"celeste-wow":[279,520],"finn-sad":[295,520],"finn-wow":[294,520]}},{"f":{"mei":[188,520,0],"iris":[190,520,0],"wren":[186,520,5],"sunny":[293,520,0],"juni":[217,520,0],"opal":[258,520,-3],"celeste":[228,520,12],"finn":[226,520,-8],"theo":[199,520,-12]},"femo":{"mei-sad":[189,520],"mei-wow":[188,520],"iris-sad":[190,520],"iris-wow":[189,520],"wren-sad":[184,520],"wren-wow":[187,520],"sunny-sad":[293,520],"sunny-wow":[296,520],"juni-sad":[217,520],"juni-wow":[219,520],"opal-sad":[262,520],"opal-wow":[261,520],"celeste-sad":[228,520],"celeste-wow":[228,520],"finn-sad":[228,520],"finn-wow":[227,520],"theo-sad":[199,520],"theo-wow":[199,520]}}];
for(let i=2;i<STUDENT_ART.length;i++) for(const dim of Object.values(STUDENT_ART[i].f)) dim[2]+=STUDENT_H[i];
function friendSet(who){
 if(STUDENTS.has(who)) for(let i=kidYr()-1;i>=2;i--){
  const set=STUDENT_ART[i]; if(set&&set.f[who]) return [set.f,set.femo,'f'+(i+1)+'-'];
 }
 if((y2()||!FRIEND_ART[who])&&Y2ART.f[who]) return [Y2ART.f,Y2ART.femo,'f2-'];
 if(FRIEND_ART[who]) return [FRIEND_ART,FRIEND_EMO,'f-'];
 return null;
}
function fArt(who){ const set=friendSet(who); if(!set)return null; return [set[0][who],set[2]]; }
function fEmo(key){ const set=friendSet(key.split('-')[0]); return set&&set[1][key]?[set[1][key],set[2]]:null; }
function girl(who,x,y,s,o={}){
 const FA=fArt(who);
 if(FA&&window.NORA_ART!==false){ const ek=who+'-'+(o.expr==='sad'?'sad':o.expr==='wow'?'wow':''); const EM=fEmo(ek); const emo=EM&&EM[0]; const pre=EM?EM[1]:FA[1]; const [iw,ih,h]=emo?[emo[0],emo[1],FA[0][2]]:FA[0], w=h*iw/ih;
  const glow=o.glow?`<ellipse cx="0" cy="120" rx="110" ry="170" fill="url(#warm)" opacity=".8"/>`:'';
  return `<g transform="translate(${x},${y}) scale(${o.flip?-s:s},${s})">${glow}<ellipse cx="0" cy="252" rx="${w*.34}" ry="9" fill="#000" opacity=".16"/><image href="art/${pre}${emo?ek:who}.webp" x="${-w/2}" y="${252-h}" width="${w}" height="${h}"/></g>`; }
 if(who==='nora'&&window.NORA_ART!==false&&LUCAS_ART){ const ex=o.expr||'happy', arm=o.arm||'none';
  const pose=ex==='wow'?'wow':ex==='sad'?'sad':ex==='closed'?'sleepy':arm==='wand'?(o.glow?'happy':'cast'):arm==='wave'?'wave':ex==='smirk'?'brave':'happy';
  const yi=kidYr()-1, kset=KID_SETS[yi], R=(KID_DIM[kset]&&KID_DIM[kset][pose])||NORA_DIM[pose]; const h=KID_H[yi],w=h*R[0]/R[1]; const nsrc0=`art/${kset}-${pose}.webp`, nsrc=(typeof robeSrc==='function')?robeSrc(nsrc0):nsrc0;
  const glow=o.glow?`<ellipse cx="0" cy="120" rx="120" ry="180" fill="url(#warm)" opacity=".8"/>`:'';
  const badge=o.badge!==false?`<g transform="translate(-42,262)"><rect width="84" height="28" rx="14" fill="#f76707"/><text x="42" y="20" font-family="Poppins,system-ui" font-weight="700" font-size="16" fill="#fff" text-anchor="middle">Lucas</text></g>`:'';
  const sc=s*1.12;
  return `<g transform="translate(${x},${y}) scale(${o.flip?-sc:sc},${sc})">${glow}<ellipse cx="0" cy="262" rx="${w*.32}" ry="10" fill="#000" opacity=".18"/><image href="${nsrc}" x="${-w/2}" y="${262-h}" width="${w}" height="${h}"/>${badge}</g>`; }
 const hair=HAIR[who],robe=ROBE[who],trim=TRIM[who],skin=(who==='gran'||who==='prof')?'#f3d3bd':who==='lola'?'#eef6ff':'#f9dcc6';const g=[];
 const glow=o.glow?`<ellipse cx="0" cy="120" rx="110" ry="170" fill="url(#warm)" opacity=".8"/>`:'';
 g.push(glow);
 g.push(`<path d="M-66 250C-64 150 -42 106 0 102S64 150 66 250Z" fill="${robe}"/>`);
 g.push(`<path d="M-34 112L0 152L34 112" fill="none" stroke="${trim}" stroke-width="6"/>`);
 const arm=o.arm||'none';
 const armP=arm==='wand'?'M40 126q46 0 86-46':arm==='hold'?'M40 130q40 30 60 10':arm==='wave'?'M40 126q40-20 60-80':'M40 130q20 50 30 70';
 g.push(`<path d="${armP}" stroke="${skin}" stroke-width="15" stroke-linecap="round" fill="none"/>`);
 if(arm==='wand') g.push(`<path d="M124 82l52-42" stroke="#6b4a2b" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="38" r="10" fill="#fff59d" filter="url(#glow)"/>`);
 if(who==='nora'){g.push(`<path d="M-60 0L-70 -40L-40 -30L-36 -74L-10 -44L8 -86L22 -46L48 -72L46 -30L74 -36L60 4Z" fill="${hair}"/>`);}
 if(who==='iris')[-46,46].forEach(dx=>g.push(`<circle cx="${dx}" cy="-50" r="24" fill="${hair}"/>`));
 if(who==='gran'||who==='prof')g.push(`<circle cx="0" cy="-58" r="26" fill="${hair}"/>`);
 if(who==='mei')g.push(`<path d="M-64 40C-74 -40 -30 -60 0 -58S74 -40 64 40L60 80L-60 80Z" fill="${hair}"/>`);
 if(who==='sunny')[-56,-28,0,28,56].forEach(dx=>g.push(`<circle cx="${dx}" cy="${-40+Math.abs(dx)*.5}" r="22" fill="${hair}"/>`));
 if(who==='lola')g.push(`<path d="M-64 40C-74 -40 -30 -60 0 -58S74 -40 64 40L70 130L-70 130Z" fill="${hair}" opacity=".8"/>`);
 g.push(`<circle cx="0" cy="30" r="60" fill="${skin}"/>`);
 if(who==='gran'||who==='prof') g.push(`<path d="M-60 20C-64 -30 -20 -46 0 -44S64 -30 60 20C40 -4 20 -14 0 -14S-40 -4 -60 20Z" fill="${hair}"/>`);
 else g.push(`<path d="M-62 34C-70 -34 -22 -56 8 -54S70 -28 62 30C54 -2 32 -16 6 -18C-10 -2 -34 4 -54 2C-60 16 -60 26 -62 34Z" fill="${hair}"/>`);
 
 if(who==='juni') g.push(`<path d="M-20 -50q20-40 50-30q-20 10-50 30Z" fill="#8ce99a"/><circle cx="-40" cy="-30" r="8" fill="#ff8787"/>`);
 if(who==='bree') g.push(`<rect x="-60" y="-26" width="120" height="12" rx="6" fill="#5c4033"/><circle cx="-22" cy="-22" r="15" fill="#a5d8ff" stroke="#5c4033" stroke-width="5"/><circle cx="22" cy="-22" r="15" fill="#a5d8ff" stroke="#5c4033" stroke-width="5"/>`);
 if(who==='sunny') g.push(`<circle cx="30" cy="62" r="5" fill="#ffd43b"/>`);
 if(who==='prof') g.push(`<path d="M-80 -30L0 -150L80 -30Z" fill="${robe}"/><path d="M-90 -28h180" stroke="${robe}" stroke-width="14" stroke-linecap="round"/><path d="M20 -100l4 9 9 3-9 3-4 9-4-9-9-3 9-3Z" fill="#ffd43b"/>`);
 const ex=o.expr||'happy';
 if(ex==='closed') g.push(`<path d="M-32 40q12 10 22 0M12 40q12 10 22 0" stroke="#2b2b33" stroke-width="4" fill="none" stroke-linecap="round"/>`);
 else [-21,23].forEach(dx=>g.push(`<ellipse cx="${dx}" cy="38" rx="12" ry="${ex==='sad'?13:16}" fill="#6b3f22"/><circle cx="${dx+4}" cy="31" r="5" fill="#fff"/><circle cx="${dx-4}" cy="45" r="2.5" fill="#fff"/>`));
 if(who==='mei') g.push(`<circle cx="-21" cy="38" r="20" fill="none" stroke="#333" stroke-width="3.5"/><circle cx="23" cy="38" r="20" fill="none" stroke="#333" stroke-width="3.5"/><path d="M-1 38h4" stroke="#333" stroke-width="3.5"/>`);
 if(who==='gran'||who==='prof') g.push(`<circle cx="-21" cy="38" r="18" fill="none" stroke="#777" stroke-width="2.5"/><circle cx="23" cy="38" r="18" fill="none" stroke="#777" stroke-width="2.5"/>`);
 const br=ex==='sad'?'M-36 14q12 6 24 0M12 14q12 6 24 0':who==='iris'?'M-36 18q12-10 26-2M10 16q14-8 26 2':'M-36 16q12-8 26-4M10 12q14-4 26 4';
 g.push(`<path d="${br}" stroke="#2b2b33" stroke-width="4" fill="none" stroke-linecap="round"/>`);
 const m=ex==='sad'?'M-12 70q12-10 24 0':ex==='shy'?'M-8 66q8 4 16 0':ex==='smirk'?'M-10 66q14 6 22-6':ex==='wow'?'M-8 62a8 10 0 1 0 16 0a8 10 0 1 0-16 0':'M-14 62q14 18 28 0Z';
 g.push(`<path d="${m}" fill="${(m.endsWith('Z')||ex==='wow')?'#c2255c':'none'}" stroke="#b5524f" stroke-width="3.5" stroke-linecap="round"/>`);
 g.push(`<ellipse cx="-40" cy="56" rx="9" ry="5" fill="#f2a0a0" opacity=".6"/><ellipse cx="40" cy="56" rx="9" ry="5" fill="#f2a0a0" opacity=".6"/>`);
 if(who==='nora'&&o.badge!==false) g.push(`<g transform="translate(-42,176)"><rect width="84" height="28" rx="14" fill="#f76707"/><text x="42" y="20" font-family="Poppins,system-ui" font-weight="700" font-size="16" fill="#fff" text-anchor="middle">Lucas</text></g>`);
 const sc=who==='nora'?s*1.12:s;
 return `<g transform="translate(${x},${y}) scale(${o.flip?-sc:sc},${sc})" filter="url(#soft)"${who==='lola'?' opacity=".78"':''}>${g.join('')}</g>`;
}
const svg=(inner,vb='0 0 1024 640')=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${DEFS}${inner}</svg>`;
const BGS={
 room:()=>`<rect width="1024" height="640" fill="#e9dcc2"/><g filter="url(#wash)" opacity=".85"><rect x="-30" y="-30" width="1100" height="700" fill="#6a76ad"/><rect x="600" y="70" width="320" height="260" fill="#2b3566"/><circle cx="760" cy="170" r="60" fill="#fff6d8"/><rect x="-30" y="470" width="1100" height="200" fill="#8a6f55"/></g><path d="M600 70h320v260H600Z M760 70v260M600 200h320" stroke="#5a4632" stroke-width="10" fill="none" filter="url(#soft)"/><circle cx="300" cy="360" r="260" fill="url(#warm)" opacity=".7"/>`,
 gate:()=>`<rect width="1024" height="640" fill="#e9dcc2"/><g filter="url(#wash)" opacity=".85"><rect x="-30" y="-30" width="1100" height="420" fill="#8b9bd0"/><path d="M380 420V160l40-60 40 60V420ZM560 420V140l40-70 40 70V420ZM460 420V230h120V420Z" fill="#4d5b8f"/><path d="M-30 400C200 360 500 420 1060 380V680H-30Z" fill="#a9b98a"/><circle cx="880" cy="90" r="44" fill="#fff6d8"/></g><path d="M480 420V320q40-50 80 0V420Z" fill="#3b2a50" filter="url(#soft)"/><circle cx="520" cy="300" r="170" fill="url(#warm)" opacity=".6"/>`,
 library:()=>`<rect width="1024" height="640" fill="#efe2c8"/><g filter="url(#wash)" opacity=".85"><rect x="-30" y="-30" width="1100" height="480" fill="#b99c78"/>${[40,240,780].map(x=>`<rect x="${x}" y="60" width="180" height="360" fill="#7a5a40"/>`).join('')}${[40,240,780].flatMap(x=>[100,190,280,370].map(y=>`<rect x="${x+10}" y="${y-24}" width="160" height="22" fill="${['#c0392b','#2f6f9e','#3f8f4f','#8e44ad'][(x+y)%4]}"/>`)).join('')}<rect x="-30" y="440" width="1100" height="240" fill="#a88a6a"/></g><circle cx="540" cy="300" r="240" fill="url(#warm)" opacity=".55"/>`,
 hall:()=>`<rect width="1024" height="640" fill="#efe2c8"/><g filter="url(#wash)" opacity=".85"><rect x="-30" y="-30" width="1100" height="480" fill="#c7b79a"/><path d="M120 420V140q90-120 180 0V420ZM420 420V120q90-120 180 0V420ZM720 420V140q90-120 180 0V420Z" fill="#8fa0cf"/><rect x="-30" y="420" width="1100" height="260" fill="#a88a6a"/></g>`,
 courtyard:()=>`<rect width="1024" height="640" fill="#f3e3c8"/><g filter="url(#wash)" opacity=".85"><rect x="-30" y="-30" width="1100" height="420" fill="#f2a76b"/><circle cx="820" cy="140" r="70" fill="#ffd43b"/><path d="M60 400V160l50-70 50 70V400ZM820 400V200l40-60 40 60V400Z" fill="#8a6fb0"/><path d="M-30 380C200 350 600 400 1060 370V680H-30Z" fill="#a9b98a"/><ellipse cx="512" cy="470" rx="160" ry="40" fill="#8fa0cf"/></g>`,
 stairs:()=>`<rect width="1024" height="640" fill="#e7f5ff"/><g filter="url(#wash)" opacity=".85"><rect x="-30" y="-30" width="1100" height="700" fill="#a5d8ff"/>${[0,1,2,3,4,5].map(i=>`<rect x="${80+i*150}" y="${460-i*60}" width="190" height="40" fill="#d0ebff"/>`).join('')}<path d="M0 0L60 80L120 0L180 90L240 0L300 70L360 0" fill="#e7f5ff"/></g>`,
 tower:()=>`<rect width="1024" height="640" fill="#ced4da"/><g filter="url(#wash)" opacity=".9"><rect x="-30" y="-30" width="1100" height="700" fill="#495057"/><path d="M380 640V160l132-120 132 120V640Z" fill="#343a40"/><rect x="470" y="220" width="84" height="120" fill="#5f3dc4"/><path d="M-30 500C200 470 600 520 1060 490V680H-30Z" fill="#2b3a33"/></g><path d="M150 40l-30 80 40 0-40 90" stroke="#ffe066" stroke-width="6" fill="none" opacity=".7"/>`,
};
