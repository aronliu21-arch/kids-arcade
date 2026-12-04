// ================= YEAR 4 · EMBER'S TRUE FRIEND (the finale) =================
// Story data. The engine that runs it is in 22-Y4ENG.js. The same file runs in Lucas's copy:
// hero words come from N / H / CUR below, so never type the hero's name or pronouns directly.
const N=NAMES.nora, BOY=N!=='Nora';
const H=BOY?{she:'he',She:'He',her:'his',Her:'His',him:'him',herself:'himself',girl:'boy',GIRL:'BOY'}:{she:'she',She:'She',her:'her',Her:'Her',him:'her',herself:'herself',girl:'girl',GIRL:'GIRL'};
const CUR=BOY?'handwriting':'cursive';
NAMES.mirror=`Mirror ${N}`; NAMES.theo='Theo';
CAST.theo={cast:['Aaron','Tom','Alex','Evan','Daniel'],pitch:1.2,rate:.98};
Object.assign(HAIR,{theo:'#212529'}); Object.assign(ROBE,{theo:'#5f6f94'}); Object.assign(TRIM,{theo:'#ced4da'}); NAMES.echo='Echo'; NAMES.spirit=NAMES.spirit||'The Whisper';
CAST.echo=CAST.mirror;
const s4=(bg,list,x)=>sc(bg,list,x||'');
// big, grown-up Ember (painted art comes later; until then the Year 3 picture, bigger and glowing)
const BIGE=(x,y,s,o={})=>`<ellipse cx="${x}" cy="${y+40*s}" rx="${330*s}" ry="${200*s}" fill="url(#warm)" opacity="${o.dim?.2:.7}"/>`+D2(x,y,s*1.35,o);
// the Whisper's lavender lamp (from Year 2)
const LAMP=(x,y,s=1,o={})=>`<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-10" rx="120" ry="120" fill="#d0bfff" opacity="${o.dim?.2:.45}" filter="url(#glow)"/><rect x="-14" y="-150" width="28" height="30" rx="6" fill="#5c4a12"/><path d="M-60 -120h120l-20 150h-80z" fill="#e5dbff" stroke="#5c4a12" stroke-width="6"/><circle cx="0" cy="-40" r="${o.dim?10:22}" fill="#b197fc" filter="url(#glow)"/><rect x="-70" y="30" width="140" height="18" rx="8" fill="#5c4a12"/></g>`;
const Y4CARD=(top,big)=>Y3CARD(top,big);
// painted Year 4 pictures (Gemini), each game has its own copy with its own hero
const PIC4=(f,x='')=>svg(`<rect width="1024" height="640" fill="#1b1440"/><image href="art/y4-${f}.webp" x="0" y="0" width="1024" height="640" preserveAspectRatio="xMidYMid slice"/>`+x);
const Y4={};
Y4.INTRO=()=>[
 say(null,`On the last morning of summer, ${N} wakes up to a warm, rumbling purr. Ember is curled around the whole house like a giant golden cat.`,s4('home',[['nora',330,250,1,{expr:'happy',arm:'wave'}]],D2(720,320,.9,{expr:'happy'}))),
 say('gran',`Fourth year. Your last year at Inkwell. Do you remember the first day? You couldn't even find the great hall.`,s4('home',[['gran',300,270,1,{expr:'happy'}],['nora',700,250,1,{expr:'happy'}]])),
 say('nora',`I remember. I was so scared. And now I can't wait to go back.`,s4('home',[['gran',300,270,1,{expr:'happy'}],['nora',700,250,1,{expr:'happy'}]])),
 say(null,`Far away, in the library attic, an old dusty mirror glows. Inside it, a ${H.girl} with ${N}'s face is turning the pages of a purple diary, reading every word, again and again.`,s4('attic',[],MIRROR(512,250,1.05,{expr:'smirk'})+DIARY(820,360,.5)),{sfx:'dissolve'}),
 say('mirror',`Ember. Her favorite word in the whole diary. Soon, Ember will be mine.`,s4('attic',[],MIRROR(512,250,1.05,{expr:'smirk',arm:'wave'}))),
];
Y4.CH=[
 {n:1,title:'Fourth-Years',theme:'night',missions:[
  {id:'back4',icon:'🏰',name:'Academy Gate',bg:'gate',kind:'story',story:'y4back',title:'Fourth-Years at Last'},
  {id:'hello4',icon:'🎉',name:'Great Hall',bg:'hall',kind:'write',pool:'y4hello',title:'Capital Banners',goal:'Paint the welcome banners',done:'The banners are flying!',
   intro:'Fourth-years write like grown-up wizards. Every banner starts with a CAPITAL letter.',tip:'Try it today: make a welcome sign for your room, with capital letters.'},
  {id:'notes4',icon:'✉️',name:'Dorm Room',bg:'room',kind:'story',story:'y4notes',title:'Notes I Never Wrote'},
  {id:'letters4',icon:'📬',name:'Common Room',bg:'common',kind:'read',ask:'letters',title:'Summer Letters',goal:'Read every friend\'s letter',done:'You read every letter!',
   intro:`Everybody writes differently. Read each friend's letter, then tap the right answer.`,tip:'Try it today: read a card or letter that someone wrote by hand.'},
  {id:'shards4',icon:'🪞',name:'Great Hall',bg:'hall',kind:'battle',foe:'shards',pre:'y4shardsPre',post:'y4shardsPost',title:'The Mirror Shards',tip:'Try it today: look in a mirror and say one thing you like about yourself.'},
  {id:'lant5',icon:'🏮',name:'Sky Garden',bg:'peaks',kind:'mini',game:'lanterns',after:'letters4'},
 ]},
 {n:2,title:'Two Signatures',theme:'dusk',missions:[
  {id:'other4',icon:'👯',name:'Courtyard',bg:'courtyard',kind:'story',story:'y4other',title:'The Other Me'},
  {id:'real4',icon:'🔍',name:'Hallways',bg:'stairs',kind:'read',note:'real',title:'Which One Is Real?',goal:'Find every fake note',done:'You caught every fake!',
   intro:'Two notes, the same handwriting. One is a fake. Read them both very carefully. The copy makes little mistakes.',tip:'Try it today: read something twice before you believe it.'},
  {id:'prove4',icon:'🤝',name:'Common Room',bg:'common',kind:'story',story:'y4prove',title:'Prove It'},
  {id:'tags4',icon:'🏷️',name:'Common Room',bg:'common',kind:'write',pool:'y4tags',title:'Name Tags',goal:`Make name tags so friends know the real ${N}`,done:'Everyone has a name tag!',
   intro:'Write each name tag on your own. Start every word with a capital letter.',tip:'Try it today: write a name tag for everyone at your dinner table.'},
  {id:'duel4',icon:'⚔️',name:'Duel Ring',bg:'arena',kind:'battle',foe:'mirror1',pre:'y4duelPre',post:'y4duelPost',title:'Mirror Duel',tip:'Try it today: when someone copies you, take it as a compliment.'},
  {id:'fly5',icon:'✨',name:'Firefly Garden',bg:'courtyard',kind:'mini',game:'fireflies',after:'duel4'},
 ]},
 {n:3,title:'Ember Flies Away',theme:'violet',missions:[
  {id:'fooled4',icon:'🐉',name:'Dragon Field',bg:'field',kind:'story',story:'y4fooled',title:'The Perfect Note'},
  {id:'lamp4',icon:'🏮',name:'Common Room',bg:'common',kind:'story',story:'y4lamp',title:'The Lavender Lamp'},
  {id:'miss4',icon:'💌',name:'Griffin Roost',bg:'roost',kind:'write',pool:'y4miss',title:'Letters to Ember',goal:'Send Ember your letters',done:'The paper birds carry your letters into the sky.',
   intro:'Write to Ember. Only your real handwriting will reach her.',tip:'Try it today: write a little note to someone you miss.'},
  {id:'trail4',icon:'🧭',name:'Five Peaks',bg:'peaks',kind:'read',ask:'trail',title:'Clues in the Sky',goal:'Read the clues to follow Ember',done:'You know where Ember went!',
   intro:'People all over the valley saw Ember fly past. Read their notes and find out where she went.',tip:'Try it today: read a map or a sign and find your way.'},
  {id:'storm4',icon:'🌪️',name:'Five Peaks',bg:'peaks',kind:'battle',foe:'storm4',pre:'y4stormPre',post:'y4stormPost',title:'The Mirror Storm',tip:'Try it today: when you feel stormy inside, take three big breaths.'},
  {id:'broom5',icon:'🧹',name:'Broom Field',bg:'field',kind:'mini',game:'broom',after:'trail4'},
 ]},
 {n:4,title:'The Fading Signatures',theme:'night',missions:[
  {id:'fade4',icon:'📖',name:'Library',bg:'library',kind:'story',story:'y4fade',title:'Names Are Vanishing'},
  {id:'names4',icon:'✍️',name:'Library',bg:'library',kind:'write',pool:'y4names',title:'Write Their Names Back',goal:'Bring back every vanished name',done:'Every name is back where it belongs!',
   intro:'Names always start with a capital letter. Write each one back, carefully.',tip:'Try it today: write the names of three people you love.'},
  {id:'wick4',icon:'🗝️',name:'Deputy\'s Office',bg:'office',kind:'read',ask:'wick',title:'Ms. Wick\'s Old Letters',goal:'Read Ms. Wick\'s tiny handwriting',done:'Now you know how to catch a copy!',
   intro:`Ms. Wick writes very small and very slanted. Read her old letters slowly, then tap the answer.`,tip:'Try it today: ask a grown-up to write you a note, and read it.'},
  {id:'train4',icon:'⭐',name:'Duel Ring',bg:'arena',kind:'story',story:'y4train',title:'Be Yourself'},
  {id:'drill4',icon:'⚔️',name:'Duel Ring',bg:'arena',kind:'battle',foe:'celeste3',pre:'y4drillPre',post:'y4drillPost',title:'The Copycat Drill',tip:'Try it today: do something in your own, different way.'},
  {id:'potion5',icon:'🧪',name:'Potion Room',bg:'cellar',kind:'mini',game:'potion',after:'names4'},
 ]},
 {n:5,title:'The Mirror Castle',theme:'violet',missions:[
  {id:'flip4',icon:'🪞',name:'Mirror Hall',bg:'m-hall',kind:'story',story:'y4flip',title:'Everything Backwards'},
  {id:'back5',icon:'🔄',name:'Mirror Library',bg:'m-library',kind:'read',mirror:'back',title:'Backwards Words',goal:'Read the backwards writing',done:'Backwards is no problem for you!',
   intro:'All the writing here is backwards. Type each word the right way round.',tip:'Try it today: hold a word up to a mirror and read it.'},
  {id:'mquill4',icon:'🪶',name:'Mirror Tower',bg:'m-tower',kind:'battle',foe:'mquill',pre:'y4mquillPre',post:'y4mquillPost',title:'Mirror Hollow Quill',tip:'Try it today: remember something hard you got through.'},
  {id:'mwhisp4',icon:'🌫️',name:'Mirror Council',bg:'m-council',kind:'battle',foe:'mwhisper',pre:'y4mwhispPre',post:'y4mwhispPost',title:'Mirror Whisper',tip:'Try it today: share one secret worry with someone you trust.'},
  {id:'mpen4',icon:'🖋️',name:'Mirror Clock',bg:'m-clock',kind:'battle',foe:'mpen',pre:'y4mpenPre',post:'y4mpenPost',title:'Mirror Silver Pen',tip:'Try it today: write something in your own handwriting, wobbles and all.'},
  {id:'chose4',icon:'💔',name:'Mirror Gate',bg:'m-gate',kind:'story',story:'y4chose',title:'Ember Chose Me'},
 ]},
 {n:6,title:'Ember\'s True Friend',theme:'violet',missions:[
  {id:'why4',icon:'🪞',name:'Mirror Tower',bg:'m-tower',kind:'story',story:'y4why',title:'Why She Wants Ember'},
  {id:'mirrorB4',icon:'⚔️',name:'Mirror Tower',bg:'m-tower',kind:'battle',foe:'mirror2',pre:'y4mbPre',post:'y4mbPost',title:'Me Versus Me',tip:'Try it today: when you are upset, say how you feel instead of fighting.'},
  {id:'spell4',icon:'📜',name:'Mirror Tower',bg:'m-tower',kind:'read',ask:'spell',title:`Read ${H.Her} Spell`,goal:`Find what ${H.she} is missing`,done:`Now you understand ${H.him}.`,
   intro:`Echo's spell is written in your own ${CUR}. Read it carefully. What is ${H.she} missing?`,tip:'Try it today: listen to someone all the way to the end before you answer.'},
  {id:'mem4',icon:'💛',name:'Sky Bridge',bg:'peaks',kind:'write',pool:'y4mem',title:'Memories Only I Have',goal:'Call Ember with your memories',done:'Ember remembers!',
   intro:`Write memories that only the real you has. Ember isn't checking how neat it is. She's listening for YOU.`,tip:'Try it today: tell someone your favorite memory from this year.'},
  {id:'final4',icon:'🔥',name:'Sky Bridge',bg:'peaks',kind:'battle',foe:'cracked',pre:'y4finalPre',post:'y4finalPost',title:'The Breaking Mirror',tip:'Try it today: help someone who once made a mistake.'},
  {id:'grad4',icon:'🎓',name:'Great Hall',bg:'hall',kind:'story',story:'y4grad',title:'Graduation Day'},
 ]},
];
// battle helpers (when the foe's HP drops to `at` × max, someone joins in)
const HELP4=(who,line,o={})=>Object.assign({lines:()=>[say(who,line,s4(o.bg||'peaks',[['nora',300,250,1,{arm:'wand',expr:'wow'}],...(who&&!['mirror','spirit','ember','granite'].includes(who)?[[who,720,o.y||265,1,{arm:'wand',expr:'happy',flip:true}]]:[])],typeof o.x==='function'?o.x():(o.x||'')),{sfx:'gold'})]},o);
Y4.FOES={
 shards:{name:'Mirror Shards',hp:8,minCasts:6,weak:'earth',kind:'crystal',body:'#d0bfff',eye:'#7048e8',bg:'hall',mirror:true,
  helpers:[HELP4('mei',`Shards hate noise! EVERYBODY, STOMP!`,{at:.5,bg:'hall',el:'earth',emoji:'🥾',dmg:2,msg:'The whole school stomped! The shards are cracking! -2'})]},
 mirror1:{name:`${NAMES.mirror} (copycat duel)`,hp:6,weak:'light',kind:'echo',shield:'#b197fc',bg:'arena',duel:true},
 storm4:{name:'The Mirror Storm',hp:10,minCasts:7,weak:'wind',kind:'blob',body:'#5f3dc4',eye:'#e5dbff',bg:'peaks',mirror:true,
  helpers:[HELP4('opal',`Pip! Fly into the wind. Show it griffins are stronger!`,{at:.6,bg:'peaks',el:'wind',emoji:'🪶',dmg:2,msg:'Pip flew straight through the storm! -2',x:()=>PIP(512,400,.45,{expr:'happy',fly:true})}),
           HELP4('saffron',`Thunder tea, ${N}! One sip and the clouds go quiet.`,{at:.3,bg:'peaks',el:'bolt',emoji:'🍵',dmg:1,msg:'Aunt Saffron calmed the clouds! Hearts full again!'})]},
 celeste3:{name:'Celeste (copycat drill)',hp:6,weak:'fire',kind:'girl',who:'celeste',shield:'#74c0fc',bg:'arena',duel:true},
 mquill:{name:'Mirror Hollow Quill',hp:9,minCasts:6,weak:'light',kind:'girl',who:'wren',shield:'#5f3dc4',bg:'m-tower',mirror:true,
  helpers:[HELP4('wren',`That's what I looked like in first year? Oh no. Hey, copy! I'm not hollow anymore!`,{at:.5,bg:'m-tower',el:'light',emoji:'✏️',dmg:2,msg:'Wren wrote her name in pencil. The mirror quill fell apart! -2'})]},
 mwhisper:{name:'Mirror Whisper',hp:10,minCasts:7,weak:'light',kind:'spirit',body:'#2b2540',eye:'#b197fc',bg:'m-council',mirror:true,
  helpers:[HELP4('spirit',`That is not me. I am not alone anymore. ${N}, I'm right here!`,{at:.55,bg:'m-council',el:'light',emoji:'💜',dmg:3,msg:'The real Whisper flew out of its lamp to help! -3',x:()=>LAMP(760,330,.8)})]},
 mpen:{name:'Mirror Silver Pen',hp:11,minCasts:8,weak:'fire',kind:'pen2',body:'#495057',eye:'#e5dbff',bg:'m-clock',mirror:true,boss:true,armor:true,
  helpers:[HELP4('celeste',`Partner! Same plan as last time. I hold the shield, you keep writing!`,{at:.8,bg:'m-clock',el:'ice',emoji:'❄️',dmg:2,breakArmor:true,msg:'Celeste froze the armor and it shattered!'}),
           HELP4('wick',`I'm not running from a pen ever again. Not even a mirror one!`,{at:.35,bg:'m-clock',el:'light',emoji:'🌟',dmg:2,msg:'Ms. Wick blasted the pen! -2'})]},
 mirror2:{name:NAMES.mirror,hp:12,minCasts:8,weak:'light',kind:'echo',shield:'#9775fa',bg:'m-tower',boss:true,
  helpers:[HELP4('bree',`Nobody hurts my students! Not even a copy of one! Broom team, GO!`,{at:.6,bg:'m-tower',el:'wind',emoji:'🧹',dmg:2,msg:'Coach Bree and the broom team zoomed in! -2'}),
           HELP4('granite',`STONE REMEMBERS. STONE PROTECTS.`,{at:.3,bg:'m-tower',el:'earth',emoji:'🪨',dmg:1,msg:'Granite raised a stone wall! Hearts full again!',x:()=>D2(800,330,.55,{who:'granite'})})]},
 cracked:{name:'The Breaking Mirror',hp:14,minCasts:9,weak:'fire',kind:'crystal',body:'#9775fa',eye:'#fff3bf',bg:'peaks',mirror:true,boss:true,armor:true,
  helpers:[HELP4('mirror',`I made this mess. Let me help clean it up. ${N}, I'll hold the cracks. You hit it!`,{at:.85,bg:'peaks',el:'light',emoji:'🪞',dmg:2,breakArmor:true,msg:'Echo held the cracks together! The armor is gone!',x:()=>MIRROR(720,250,1,{arm:'wand'})}),
           HELP4('ember',`ROOOOAR!`,{at:.5,bg:'peaks',el:'fire',emoji:'🔥',dmg:3,msg:'Ember is back! Her fire hit the mirror! -3',x:()=>BIGE(760,230,.55,{fly:true,expr:'happy'})}),
           HELP4('mei',`Everybody's here! The whole school is with you, ${N}!`,{at:.2,y:280,bg:'peaks',el:'light',emoji:'💜',dmg:1,msg:'The whole school is cheering! Hearts full! Finish it!'})]},
};
// ---------- writing (Year 4: capitals, short sentences; nothing here was practiced in Years 1–3)
Y4.POOLS_W={
 y4hello:['Welcome Back','Hello Inkwell','Fourth Years','Go Team Blue','Happy Return','Best Year Yet','New Robes','Hi Professor','Last Year Here','Big Day Today'],
 y4tags:[`Real ${N}`,'Ask Me Anything','Look Closely','Read With Care','Trust Your Eyes','The Real One','Check My Words','Only One Me','Hello Friend','Not a Copy'],
 y4miss:['Come Home Ember','I Miss You','Love You Ember','Warm Nest Waiting','Your Best Friend','Sleep Safe','Wait for Me','Brave Ember','Fly Back Soon','Always Yours'],
 y4names:['Coach Bree','Aunt Saffron','Ms Wick','Professor Quill','Dear Opal','Dear Celeste','Dear Wren','Granite the Wise','Lola and Mei','Little Pip'],
 y4mem:['Pip Hatched','Silver Pen Gone','First Ride','Celeste Stayed','Wren Was Brave','Clock Tower','Fire at Dawn','Riddle Trail','Truth Ink','Our Duel Ring','Sky Lanterns','Your First Flame'],
};
// battle spells (capitalized phrases) and shields
Y4.SPELLS={
 fire:['Fire Comet','Flame Wave','Hot Pepper','Fire Arrow','Blaze Up','Fire Whirl','Red Rocket','Flame Kite','Fire Storm','Spark Rain','Fire Fox','Magma Ball'],
 ice:['Ice Comet','Snow Storm','Frost Bite','Ice Arrow','Polar Bear','Ice Castle','Snow Angel','Frozen Lake','Icicle Rain','Blue Frost','Ice Skate','Snow Flake'],
 water:['Water Comet','Rain Storm','Ocean Wave','Splash Down','River Rush','Bubble Pop','Water Fall','Puddle Jump','Fish Splash','Sea Shell','Wet Socks','Tide Pull'],
 wind:['Wind Comet','Tornado Spin','Kite Wind','Whirl Wind','Feather Gust','Cloud Push','Storm Cloud','Leaf Spin','Sky Sweep','Air Wave','Dust Devil','Gust Arrow'],
 light:['Light Comet','Star Storm','Sun Arrow','Moon Beam','Rainbow Ray','Glow Star','Torch Flash','Gold Sparkle','Dawn Light','Halo Ring','Shooting Star','Candle Glow'],
 earth:['Rock Comet','Earth Quake','Boulder Roll','Mud Slide','Pebble Rain','Mountain Push','Crystal Rock','Root Grab','Dirt Cloud','Iron Stone','Cave Rumble','Sand Castle'],
 bolt:['Bolt Comet','Thunder Storm','Spark Arrow','Static Pop','Electric Eel','Bolt Strike','Power Surge','Volt Wave','Thunder Drum','Charge Up','Spark Ring','Zigzag Zap'],
};
Y4.SHIELD=['Mirror Guard','Hold the Line','Safe and Sound','Shield of Stars','Cozy Blanket','Turtle Shell','Castle Wall','Umbrella Up','Strong Roots','Brave Friends','Calm Down','Steady Now','Bubble Wrap','Golden Dome','Feet on Ground','Breathe In','Snow Fort','Dragon Wing','Knight Armor','Hug Shield','Pillow Fort','Warm Mittens','Harbor Wall','Rock Solid'];
// ---------- reading. Each friend has their own handwriting (see HAND in 22-Y4ENG.js).
// ask: read a handwritten letter, tap the answer (first answer listed is right; buttons are shuffled)
Y4.ASK={
 letters:[
  {id:'l-bree',who:'bree',lines:[`Dear ${N},`,'I coached all summer.','The new brooms are fast!','Coach Bree'],q:'What is new this year?',a:['fast brooms','a new dragon','a bigger castle']},
  {id:'l-mei',who:'mei',lines:[`${N}!!`,'I learned to juggle.','Three balls, no drops!','Mei'],q:'What did Mei learn?',a:['to juggle','to swim','to paint']},
  {id:'l-opal',who:'opal',lines:[`Dear ${N},`,'Pip ate my sandal.','Griffins love shoes.','Opal'],q:'What did Pip eat?',a:['a sandal','a cookie','a feather']},
  {id:'l-cel',who:'celeste',lines:['Hi partner,','I am bringing a new','rope for the duel ring.','Celeste'],q:'What is Celeste bringing?',a:['a rope for the duel ring','a cake','her broom']},
  {id:'l-gran',who:'gran',lines:['My dear,','Do not forget your','warm socks this year.','Love, Grandma'],q:'What should you not forget?',a:['warm socks','your wand','your hat']},
  {id:'l-wren',who:'wren',lines:[`${N},`,'I still write with','my plain pencil.','It feels good. Wren'],q:'What does Wren write with now?',a:['a plain pencil','the silver pen','a feather']},
  {id:'l-lola',who:'lola',lines:['Hello!','The Whisper read me','four books today.','Lola'],q:'How many books did the Whisper read?',a:['four','two','ten']},
 ],
 trail:[
  {id:'t-saff',who:'saffron',lines:['I saw a gold dragon','fly over my hut,','going north.','Aunt Saffron'],q:'Which way did the dragon fly?',a:['north','south','west']},
  {id:'t-gran',who:'granite',lines:['DRAGON PASSED.','ONE RIDER.',`A ${H.GIRL}. ODD.`,'GRANITE'],q:'How many riders did Granite see?',a:['one','two','three']},
  {id:'t-bree',who:'bree',lines:['Ember flew past','the broom field.','She looked sleepy.','Bree'],q:'How did Ember look?',a:['sleepy','angry','hungry']},
  {id:'t-opal',who:'opal',lines:['Pip found a gold scale','under the old bridge.','Opal'],q:'Where was the scale?',a:['under the old bridge','in the great hall','on the roof']},
  {id:'t-mei',who:'mei',lines:['The mirror in the attic','is warm. It hums!','Mei'],q:'What does the attic mirror do?',a:['it hums','it sings','it cracks']},
  {id:'t-lola',who:'lola',lines:['Ember sneezed sparks','on my window.','Lola'],q:'What did Ember sneeze?',a:['sparks','water','snow']},
 ],
 wick:[
  {id:'w-hid',who:'wick',lines:['I hid the pen away.','I was afraid of it.'],q:'Why did young Ms. Wick hide the pen?',a:['she was afraid of it','she lost it','it was broken']},
  {id:'w-hate',who:'wick',lines:['The pen loves copies.','It hates real hands.'],q:'What does the pen hate?',a:['real hands','copies','ink']},
  {id:'w-wake',who:'wick',lines:['Ink that soaks into','old pages can wake up.'],q:'What can wake up?',a:['ink in old pages','the clock tower','a dragon egg']},
  {id:'w-know',who:'wick',lines:['A copy only knows','what was written down.'],q:'What does a copy know?',a:['only what was written down','everything','the future']},
  {id:'w-ask',who:'wick',lines:['Ask it about the','days you never wrote.'],q:'How can you catch a copy?',a:['ask about days you never wrote','shout at it','run away']},
  {id:'w-kind',who:'wick',lines:['Be kind. Copies','get lonely too.'],q:'What do copies get?',a:['lonely','hungry','bigger']},
 ],
 spell:[
  {id:'s-end',who:'mirror',lines:['My diary ends on','the last snowy day.'],q:`When does ${H.her} diary end?`,a:['on the last snowy day','yesterday','in summer']},
  {id:'s-pip',who:'mirror',lines:['I never met a griffin.','Who is this Pip?'],q:`Who has ${H.she} never met?`,a:['Pip the griffin','Ember','Ms. Wick']},
  {id:'s-letter',who:'mirror',lines:['Nobody ever wrote','me a letter.'],q:`What did nobody ever do for ${H.him}?`,a:[`write ${H.him} a letter`,`give ${H.him} a wand`,`cook ${H.him} dinner`]},
  {id:'s-real',who:'mirror',lines:['If Ember loves me,','I will be real.'],q:`What does ${H.she} think will make ${H.him} real?`,a:[`Ember loving ${H.him}`,'a new wand','a crown']},
  {id:'s-days',who:'mirror',lines:['I have your words,','but not your days.'],q:`What is ${H.she} missing?`,a:['real days, real memories','words','a dragon']},
 ],
};
// note: two notes in the same handwriting; the fake copies the OLD diary and makes little mistakes
Y4.NOTE={
 real:[
  {id:'n-lunch',real:['Meet you at lunch,','by the big window.'],fake:['Meet you at lunsh,','by the big window.'],why:`The fake wrote “lunsh”. It should be “lunch”.`},
  {id:'n-pip',real:['Pip is a griffin,','not a dragon!'],fake:['Pip is a dragon','with soft wings.'],why:`Pip is a griffin! The copy doesn't know about Year 3.`},
  {id:'n-cel',real:['Celeste is my','duel partner.'],fake:['Who is Celeste?','I never met her.'],why:`The real you knows Celeste. The copy only read the old diary.`},
  {id:'n-luv',real:['I love my','dragon Ember.'],fake:['I luv my','dragon Ember.'],why:`The fake wrote “luv”. It should be “love”.`},
  {id:'n-cook',real:['Thank you for','the cookies!'],fake:['Thank you for','the cookeys!'],why:`The fake wrote “cookeys”. It should be “cookies”.`},
  {id:'n-tonite',real:['See you in the','library tonight.'],fake:['See you in the','library tonite.'],why:`The fake wrote “tonite”. It should be “tonight”.`},
  {id:'n-brave',real:['Wren is brave','and kind.'],fake:['Wren is braev','and kind.'],why:`The fake wrote “braev”. It should be “brave”.`},
 ],
};
// backwards (mirror) reading: see the word backwards, type it the right way round
Y4.BACK=['reflection','backwards','opposite','puddle','window','spoon','shadow','twin','echo','glass','lake','silver'];
Y4.TREASURE={1:['hello4','notes4'],2:['real4','tags4'],3:['lamp4','trail4'],4:['names4','wick4'],5:['flip4','back5'],6:['why4','mem4']};
Y4.TREASURE_TXT=['a broken mirror chip','a golden dragon scale','a pencil stub from Wren','a lavender lamp key','a griffin feather','a star from the night sky','a ribbon from Celeste','a paper bird','a graduation tassel','a pressed snowdrop','a page from the old diary','a tiny silver bell'];

Y4.STORIES={
 // ---------- Chapter 1
 y4back:done=>playStory([
  say(null,`${N} doesn't ride Ember to school this year. Ember is so big now that ${N} rides on her back with Opal, Celeste AND Wren, and there is still room for Pip.`,s4('gate',[],BIGE(512,300,.7,{fly:true,expr:'happy'})),{sfx:'whoosh'}),
  say('opal',`Pip, sit DOWN. You're going to fall off. …Okay, you're flying. Never mind.`,s4('gate',[['opal',300,270,.95,{expr:'happy'}],['nora',650,250,1,{expr:'happy'}]],PIP(820,330,.35,{fly:true}))),
  say('celeste',`Last year at Inkwell. I only got here last year, and I'm already going to miss it.`,s4('gate',[['celeste',300,270,1,{expr:'sad'}],['nora',700,250,1,{expr:'happy'}]])),
  say('prof',`Welcome, fourth-years! This is your final year. In June you will graduate, and you will write your own names in the Great Book of Inkwell.`,s4('gate',[['prof',330,250,1,{arm:'wave'}],['wick',700,260,1,{expr:'happy'}]])),
  say('wren',`Our names in the Great Book? With our own hands? No silver pens this time.`,s4('gate',[['wren',300,270,1,{expr:'happy',arm:'hold'}],['nora',700,250,1,{expr:'happy'}]])),
  say(null,`Only Ms. Wick isn't smiling. She keeps looking up, toward the library attic window. Something up there is glowing.`,s4('gate',[['wick',512,260,1.05,{expr:'sad'}]])),
 ],done),
 y4notes:done=>{ const s=(n,x)=>s4('room',[['nora',380,250,1,n]],x); playStory([
  say(null,`That night, ${N} finds a note on ${H.her} pillow. It is written in ${H.her} own ${CUR}. Every loop. Every curl.`,s({arm:'hold',expr:'wow'},SILVER('Meet me in the attic',660,150,40)),{sfx:'dissolve'}),
  say('nora',`I didn't write this. I know I didn't. But it looks EXACTLY like mine.`,s({arm:'hold',expr:'sad'})),
  say(null,`Then another note slides under the door. And another. Each one is in ${N}'s handwriting.`,s({expr:'wow'},SILVER('Ember loves me more',660,150,40))),
  say(null,`Last year, the Silver Pen copied ${H.her} writing. But the pen is just an old pen now. So who wrote these? What should ${N} do?`,s({expr:'sad'}),{choices:[
   {t:`🤫 “Hide them. Nobody needs to know.”`,ok:false,why:`Remember Year 2? Heavy secrets aren't meant to be carried alone. Try again.`},
   {t:`📣 “Show my friends in the morning.”`,ok:true,reply:[
    say('nora',`I'm not carrying this alone. Tomorrow, I'm showing everyone.`,s({arm:'wand',expr:'smirk'})),
    ...(!Y2ART.f.theo?[]:(()=>{ const t=(n,o)=>s4('room',[['nora',300,250,1,n],['theo',720,270,.95,{...o,flip:true}]]); return [
    say(null,`Knock, knock. A quiet boy with neat black hair and round glasses peeks around the door. It's Theo, from the room across the hall. He's holding a little magnifying glass.`,t({expr:'wow'},{expr:'happy'})),
    say('theo',`Sorry. I saw the notes sliding under your door. Can I look at them? I'm good with handwriting. It's sort of my hobby.`,t({expr:'happy',arm:'hold'},{expr:'happy'})),
    say('theo',`Look closely. Your real letters lean forward, like they're walking. These ones lean backward. It's like somebody copied your writing… in a mirror.`,t({expr:'wow'},{expr:'wow'})),
    say('nora',`In a mirror? Theo, you're like a real handwriting detective!`,t({expr:'happy',arm:'wave'},{expr:'wow'})),
    say('theo',`…Nobody has ever called me that before. I like it. I'll help you find out who wrote them.`,t({expr:'happy'},{expr:'happy'})),
    ]; })()),
    say(null,`On the shelf, the lavender lamp flickers, as if the Whisper inside is nodding.`,s({expr:'happy'},LAMP(820,330,.6))),
   ]},
   {t:`🔥 “Burn them.”`,ok:false,why:`Burning them would also burn the clues. Try again.`},
  ]}),
 ],done); },
 y4shardsPre:done=>playStory([
  say(null,`In the morning, the great hall's tall windows crack. Thousands of tiny mirror shards swirl in the air like angry bees.`,s4('hall',[['nora',512,250,1.05,{arm:'wand',expr:'wow'}]]),{sfx:'boom'}),
  say('mei',`They're copying everybody's spells and throwing them back! ${N}, use earth! Mirrors can't copy rocks!`,s4('hall',[['nora',300,250,1,{arm:'wand'}],['mei',720,280,.9,{expr:'wow',flip:true}]])),
 ],done),
 y4shardsPost:done=>playStory([
  say(null,`The last shard falls to the floor and lies still. In every tiny piece, ${N} sees ${H.her} own face.`,s4('hall',[['nora',512,250,1.05,{expr:'wow'}]])),
  say(null,`But one reflection doesn't copy ${H.him}. It smiles when ${N} isn't smiling. Then it winks, and it is gone.`,s4('hall',[['nora',360,250,1,{expr:'sad'}]],MIRROR(760,260,.6,{expr:'smirk'})),{sfx:'dissolve'}),
 ],done),
 // ---------- Chapter 2
 y4other:done=>{ const s=(n,m,x)=>s4('courtyard',[['nora',260,250,1,n],['bree',540,270,.95,{expr:'wow'}]],MIRROR(800,250,1,m)+(x||'')); playStory([
  say(null,`At breakfast, someone walks into the courtyard. Black hair. A robe just like ${N}'s. ${N}'s face. Everyone gasps.`,s({expr:'wow'},{expr:'smirk',arm:'wave'}),{sfx:'dissolve'}),
  say('mirror',`Good morning, everyone! It's me. ${N}. The REAL ${N}.`,s({expr:'wow'},{expr:'smirk',arm:'wave'})),
  say('nora',`What? No! I'M ${N}!`,s({expr:'sad'},{expr:'smirk'})),
  say('mirror',`That's what a copy would say. I know everything about ${N}. I know ${H.she} was scared on the first day. I know ${H.she} cried when Ember got sick.`,s({expr:'sad'},{expr:'smirk'})),
  say('bree',`That's… that's all true. Which one of you is real?`,s({expr:'sad'},{expr:'smirk'})),
  say(null,`The copy laughs, steps backward into a puddle, and disappears into ${H.her} own reflection.`,s4('courtyard',[['nora',360,250,1,{expr:'sad'}],['bree',700,270,.95,{expr:'wow',flip:true}]]),{sfx:'dissolve'}),
 ],done); },
 y4prove:done=>{ const s=(n,x)=>s4('common',[['nora',260,250,1,n],['opal',520,270,.95,{expr:'sad'}],['celeste',780,270,.95,{expr:'sad',flip:true}]],x); playStory([
  say('opal',`${N}, I want to believe you. But ${H.she} knew everything. Even the stuff from your diary.`,s({expr:'sad'})),
  say('nora',`My diary! The purple one, from second year. ${H.She} must have read it.`,s({expr:'wow'})),
  say('celeste',`Then let's test you. Ask us anything, and we'll ask you something. Something that isn't in any diary.`,s({expr:'happy'})),
  say(null,`How can ${N} prove ${H.she} is real?`,s({expr:'happy'}),{choices:[
   {t:`😠 “You should just KNOW it's me!”`,ok:false,why:`Getting angry doesn't help friends who are confused. Show them instead. Try again.`},
   {t:`💜 “Ask me about this year. The diary stops at second year.”`,ok:true,reply:[
    say('celeste',`Okay. What did I tell you on the clock tower stairs, last year?`,s({expr:'happy'})),
    say('nora',`That you're scared of heights. And we counted the steps together. One, two, three…`,s({expr:'happy'})),
    say('celeste',`It's you. It's really you. That one wasn't in any diary.`,s({expr:'happy'})),
    ...(!Y2ART.f.theo?[]:(()=>{ const t=(n,o,c)=>s4('common',[['nora',240,250,1,n],['theo',520,270,.95,o],['celeste',800,270,.95,{...c,flip:true}]]); return [
    say('theo',`One more test. Not because I don't believe you. So we can ALWAYS tell. ${N}, write your name on this card.`,t({expr:'happy',arm:'hold'},{expr:'happy'},{expr:'happy'})),
    say(null,`${N} writes ${H.her} name. Theo holds it next to one of the fake notes and looks through his magnifying glass.`,t({arm:'hold'},{expr:'wow'},{expr:'wow'})),
    say('theo',`Same letters. But yours lean forward, like they're walking. The copy's lean backward. If we ever get a note, we check the lean.`,t({expr:'wow'},{expr:'happy'},{expr:'happy'})),
    say('celeste',`A secret handwriting test. Theo, that's genius.`,t({expr:'happy'},{expr:'wow'},{expr:'happy'})),
    ]; })()),
   ]},
   {t:`🏃 “Forget it. I'll catch ${H.him} by myself.”`,ok:false,why:`${N} learned this lesson three years in a row: don't do it alone. Try again.`},
  ]}),
 ],done); },
 y4duelPre:done=>playStory([
  say('mirror',`A duel, ${N}! Whoever wins is the real one. I know every spell you know!`,s4('arena',[['nora',300,250,1,{arm:'wand'}]],MIRROR(720,250,1,{arm:'wand',flip:true}))),
  say('nora',`You know my old spells. But I've learned a lot of new ones since that diary.`,s4('arena',[['nora',300,250,1,{arm:'wand',expr:'smirk'}]],MIRROR(720,250,1,{arm:'wand',flip:true}))),
 ],done),
 y4duelPost:done=>playStory([
  say('mirror',`Capital letters? Phrases? That's not fair! The diary didn't have those!`,s4('arena',[['nora',300,250,1,{arm:'wand',expr:'smirk'}]],MIRROR(720,250,1,{expr:'sad',flip:true}))),
  say(null,`The copy trips backward into the duel ring's mirror-bright floor, and sinks into it like water.`,s4('arena',[['nora',360,250,1,{expr:'wow'}]]),{sfx:'dissolve'}),
  say('mirror',`Fine. If I can't be you… I'll take the thing you love most.`,s4('arena',[],MIRROR(512,250,.8,{expr:'smirk',dim:true})),{sfx:'dissolve'}),
 ],done),
 // ---------- Chapter 3
 y4fooled:done=>{ const s=(n,x)=>s4('field',[['nora',260,250,1,n]],x); playStory([
  say(null,`The next morning, Ember isn't in her nest. A note is pinned to the gate, in ${N}'s perfect ${CUR}.`,s({expr:'wow'},SILVER('Ember, meet me by the lake',660,150,38)),{sfx:'dissolve'}),
  say(null,`${N} runs to the lake. Ember is there, and so is the copy, stroking Ember's nose. Ember is purring.`,s({expr:'sad'},BIGE(640,320,.5,{expr:'happy'})+MIRROR(860,250,.9,{arm:'wave',flip:true}))),
  say('nora',`Ember! It's me! Over here!`,s({expr:'sad',arm:'wave'},BIGE(640,320,.5,{expr:'wow'})+MIRROR(860,250,.9,{flip:true}))),
  say(null,`Ember looks at ${N}. Then at the copy. They look the same. They even smell the same, like old diary pages. Ember tilts her big head, confused.`,s({expr:'sad'},BIGE(640,320,.5,{expr:'wow'})+MIRROR(860,250,.9,{flip:true}))),
  say('mirror',`Come on, Ember. I wrote you a note. In MY handwriting. You know my handwriting.`,s({expr:'sad'},BIGE(640,320,.5,{expr:'happy'})+MIRROR(860,250,.9,{arm:'wave',flip:true}))),
  say(null,`And Ember spreads her golden wings, lets the copy climb on her back… and flies away. Into the sky. Away from ${N}.`,s({expr:'sad'},BIGE(700,180,.4,{fly:true})),{sfx:'whoosh'}),
  say('nora',`Ember… come back… EMBER!`,s({expr:'sad'})),
 ],done); },
 y4lamp:done=>{ const s=(n,x)=>s4('common',[['nora',300,250,1,n]],LAMP(760,330,.8)+(x||'')); playStory([
  say(null,`${N} sits alone in the common room, holding one golden scale. ${H.She} doesn't want to talk to anyone.`,s({expr:'sad',arm:'hold'})),
  say('spirit',`${N}. You helped me once. You told me heavy secrets aren't meant to be carried alone. Remember?`,s({expr:'sad'})),
  say('nora',`This isn't a secret. It's worse. Ember chose her. Ember chose a copy over me.`,s({expr:'sad'})),
  say('spirit',`Ember didn't choose. Ember was fooled. There's a difference. And sad things aren't meant to be carried alone either.`,s({expr:'sad'})),
  say(null,`What should ${N} do?`,s({expr:'sad'}),{choices:[
   {t:`😞 “Ember doesn't love me anymore. I give up.”`,ok:false,why:`Ember was tricked. Giving up now would leave her with someone who isn't you. Try again.`},
   {t:`🫂 “I'll tell my friends. Then we'll get her back. Together.”`,ok:true,reply:[
    say(null,`The door bursts open. Opal, Celeste, Wren, Mei and Lola are all there. Pip squeezes in last.`,s4('common',[['opal',180,270,.85,{expr:'happy'}],['celeste',370,270,.85,{expr:'happy'}],['nora',560,250,1,{expr:'happy'}],['wren',760,270,.85,{expr:'happy'}],['mei',920,280,.8,{expr:'happy',flip:true}]])),
    say('wren',`We heard. We're not letting you do this alone. Not this year. Not ever.`,s({expr:'happy'})),
   ]},
   {t:`😡 “It's Ember's fault. She should have known.”`,ok:false,why:`Ember couldn't tell. The handwriting was perfect. Being angry at Ember won't bring her home. Try again.`},
  ]}),
 ],done); },
 y4stormPre:done=>playStory([
  say(null,`High above the Five Peaks, a purple storm spins like a giant mirror. Every cloud reflects ${N}'s face.`,s4('peaks',[['nora',512,250,1.05,{arm:'wand',expr:'wow'}]]),{sfx:'boom'}),
  say('opal',`The trail goes right through it! Wind spells, ${N}! Blow it apart!`,s4('peaks',[['nora',300,250,1,{arm:'wand'}],['opal',720,270,1,{arm:'wand',flip:true}]],PIP(560,400,.4,{}))),
 ],done),
 y4stormPost:done=>playStory([
  say(null,`The storm breaks into a million glittering drops. Behind it, far away, ${N} can see the academy. And in the attic window, a light is glowing.`,s4('peaks',[['nora',512,250,1.05,{expr:'wow'}]])),
  say('nora',`The attic mirror. That's where ${H.she} came from. That's where ${H.she} took Ember.`,s4('peaks',[['nora',512,250,1.05,{arm:'wand',expr:'smirk'}]])),
 ],done),
 // ---------- Chapter 4
 y4fade:done=>{ const s=(n,w,x)=>s4('library',[['nora',280,250,1,n],['wick',720,260,1,Object.assign({flip:true},w)]],x); playStory([
  say(null,`Back at the library, something strange is happening. Names are fading out of every book. Out of the class lists. Out of the Great Book of Inkwell.`,s4('library',[['nora',512,250,1.05,{expr:'wow'}]])),
  say('nora',`This is like first year! When the letters faded! But now it's names.`,s({expr:'wow'},{expr:'sad'})),
  say('wick',`It's ${H.him}. The copy. ${H.She}'s collecting signatures, one name at a time. ${H.She} thinks that if ${H.she} has enough names, ${H.she}'ll become real.`,s({expr:'sad'},{expr:'sad'})),
  say('wick',`And it's my fault. Last year, I put the old silver pen in a box with your diary pages. I didn't see the last drop of ink soak in.`,s({expr:'sad'},{expr:'sad',arm:'hold'})),
  say(null,`What should ${N} say?`,s({expr:'sad'},{expr:'sad'}),{choices:[
   {t:`😠 “You should have been more careful!”`,ok:false,why:`Ms. Wick already feels terrible. Blaming her won't fix the names. Try again.`},
   {t:`💜 “It was an accident. Help us fix it?”`,ok:true,reply:[
    say('wick',`Thank you, ${N}. Yes. Let's fix it. First, the names. Then I'll show you my old letters. I learned a few things about copies, a long time ago.`,s({expr:'happy'},{expr:'happy'})),
   ]},
   {t:`🤷 “Whatever. It doesn't matter now.”`,ok:false,why:`It does matter, to Ms. Wick. Tell her how you really feel, kindly. Try again.`},
  ]}),
 ],done); },
 y4train:done=>{ const s=(n,c)=>s4('arena',[['nora',300,250,1,n],['celeste',720,270,1,Object.assign({flip:true},c)]]); playStory([
  say('celeste',`Here's the thing about copies. ${H.She} copies everything you've ever done. So ${H.she} knows what you'll do next.`,s({arm:'wand'},{arm:'wand'})),
  say('nora',`Then how do I beat ${H.him}?`,s({expr:'sad'},{arm:'wand'})),
  say('celeste',`Do something new. Something you've never done. ${H.She} can only copy the past. ${H.She} can't copy who you are becoming.`,s({expr:'wow'},{expr:'happy',arm:'wand'})),
  say('celeste',`Let's practice. I'll copy every move you make. You surprise me.`,s({arm:'wand',expr:'smirk'},{arm:'wand',expr:'smirk'})),
  ...(!Y2ART.f.theo?[]:(()=>{ const t=(n,c,o)=>s4('arena',[['nora',240,250,1,n],['celeste',530,270,.95,c],['theo',810,270,.95,{...o,flip:true}]]); return [
  say(null,`Theo is sitting at the edge of the duel ring with a notebook full of ${N}'s old spell cards.`,t({arm:'wand'},{arm:'wand'},{expr:'happy',arm:'hold'})),
  say('theo',`A detective tip. The copy learned your writing from the diary, from second year. But your letters have changed since then. Look how much rounder your loops are now.`,t({expr:'wow'},{expr:'happy'},{expr:'happy',arm:'hold'})),
  say('theo',`So write the way you write NOW. The copy has never seen that ${N}.`,t({expr:'smirk',arm:'wand'},{expr:'happy'},{expr:'happy'})),
  ]; })()),
 ],done); },
 y4drillPre:done=>playStory([
  say('celeste',`Copycat drill! Every spell you cast, I'll cast right back. Ready?`,s4('arena',[['nora',300,250,1,{arm:'wand'}],['celeste',720,270,1,{arm:'wand',flip:true}]])),
 ],done),
 y4drillPost:done=>playStory([
  say('celeste',`Okay, I could NOT keep up with that. You're ready, partner.`,s4('arena',[['nora',300,250,1,{expr:'happy'}],['celeste',720,270,1,{expr:'happy',flip:true}]])),
  say(null,`That night, the floor of the whole castle begins to shimmer like a lake. Then everything turns upside down.`,s4('m-hall',[['nora',512,250,1.05,{expr:'wow'}]]),{sfx:'dissolve'}),
 ],done),
 // ---------- Chapter 5
 y4flip:done=>{ const s=(n,x)=>s4('m-hall',[['nora',300,250,1,n],['wren',720,270,1,{flip:true,expr:'wow'}]],x); playStory([
  say(null,`${N} wakes up in the great hall. But the doors are on the wrong side. The candles burn downward. All the writing on the walls is backwards.`,s4('m-hall',[['nora',512,250,1.05,{expr:'wow'}]]),{sfx:'dissolve'}),
  say('wren',`We're inside the mirror. The whole castle, flipped. ${H.She} pulled us all in while we were asleep.`,s({expr:'wow'})),
  say('wren',`I brought this. The old silver pen. It's just a pen now. But it remembers how copying works.`,s({expr:'wow'},PEN(520,420,.4,{rot:80,dark:true}))),
  say('wren',`A copy can copy the outside of anything. Your face. Your handwriting. But never the inside.`,s({expr:'happy'})),
  say('nora',`Then I'll show Ember my inside. But first, we have to get through this place.`,s({arm:'wand',expr:'smirk'})),
 ],done); },
 y4mquillPre:done=>playStory([
  say(null,`At the top of the mirror tower waits something from long ago: the Hollow Quill, from ${N}'s very first year. But it's made of mirror glass now.`,s4('m-tower',[['nora',512,250,1.05,{arm:'wand',expr:'wow'}]]),{sfx:'boom'}),
  say('wren',`${H.She} built it out of your oldest memories. Your hardest ones. You beat it once. You can beat it again.`,s4('m-tower',[['nora',300,250,1,{arm:'wand'}],['wren',720,270,1,{arm:'hold',flip:true}]])),
 ],done),
 y4mquillPost:done=>playStory([
  say(null,`The mirror quill shatters into silver sand. ${N} remembers how scared ${H.she} was in first year, and how brave ${H.she} turned out to be.`,s4('m-tower',[['nora',512,250,1.05,{expr:'happy'}]])),
 ],done),
 y4mwhispPre:done=>playStory([
  say(null,`In the mirror council room, a cold shadow rises. It looks just like the Whisper did in second year, before it became a friend.`,s4('m-council',[['nora',512,250,1.05,{arm:'wand',expr:'wow'}]]),{sfx:'dissolve'}),
  say('nora',`That's not the Whisper. The real Whisper reads storybooks with Lola. This is just a copy of the old one!`,s4('m-council',[['nora',512,250,1.05,{arm:'wand',expr:'smirk'}]])),
 ],done),
 y4mwhispPost:done=>playStory([
  say('spirit',`I followed you into the mirror. I'm not hiding in a lamp when my friend needs me.`,s4('m-council',[['nora',300,250,1,{expr:'happy'}]],LAMP(720,330,.8))),
 ],done),
 y4mpenPre:done=>playStory([
  say(null,`At the mirror clock tower, the Silver Pen is awake again. But this one is backwards, and twice as big.`,s4('m-clock',[['nora',300,250,1,{arm:'wand',expr:'wow'}],['celeste',720,270,1,{arm:'wand',flip:true}]],PEN(512,200,.7,{eye:true})),{sfx:'boom'}),
  say('celeste',`I'm not scared of heights anymore. Okay, a little. Let's do this, partner!`,s4('m-clock',[['nora',300,250,1,{arm:'wand'}],['celeste',720,270,1,{arm:'wand',expr:'smirk',flip:true}]])),
 ],done),
 y4mpenPost:done=>playStory([
  say(null,`The mirror pen cracks and melts into a puddle of silver. Three monsters from three years, beaten. Only one thing is left.`,s4('m-clock',[['nora',512,250,1.05,{expr:'happy',arm:'wand'}]])),
 ],done),
 y4chose:done=>{ const s=(n,m,x)=>s4('m-gate',[['nora',260,250,1,n]],BIGE(640,300,.55,{expr:'wow'})+MIRROR(860,240,.9,Object.assign({flip:true},m))+(x||'')); playStory([
  say(null,`At the mirror gate, the copy is waiting. ${H.She} is sitting on Ember's back.`,s({arm:'wand',expr:'wow'},{expr:'smirk'})),
  say('mirror',`Look, ${N}. Ember chose me. She's MY dragon now.`,s({expr:'sad'},{expr:'smirk',arm:'wave'})),
  say('nora',`Ember! Please! It's me!`,s({expr:'sad',arm:'wave'},{expr:'smirk'})),
  say(null,`Ember looks down at ${N} for a long, long time. Her golden eyes are sad and confused. Then she turns away.`,s({expr:'sad'},{expr:'smirk'})),
  say('mirror',`See? Climb the mirror tower, if you want to say goodbye. I'll be waiting at the top.`,s({expr:'sad'},{expr:'smirk'})),
 ],done); },
 // ---------- Chapter 6
 y4why:done=>{ const s=(n,m)=>s4('m-tower',[['nora',260,250,1,n]],MIRROR(760,250,1,Object.assign({flip:true},m))); playStory([
  say(null,`At the top of the tower, the copy stands by a window. Ember is asleep behind ${H.him}, curled up on a pile of torn diary pages.`,s({arm:'wand'},{expr:'sad'})),
  say('nora',`Why? Why do you want Ember so much?`,s({expr:'sad'},{expr:'sad'})),
  say('mirror',`Because I'm made of your diary. And do you know which word is in it more than any other? Ember. Ember, Ember, Ember. Every page.`,s({expr:'wow'},{expr:'sad'})),
  say('mirror',`I'm made of all that love. So why doesn't anyone love ME? You got to live the story, ${N}. I only got the pages you left behind.`,s({expr:'sad'},{expr:'sad'})),
  say(null,`For the first time, ${N} doesn't feel angry. ${H.She} feels sorry for ${H.him}. What should ${H.she} do?`,s({expr:'sad'},{expr:'sad'}),{choices:[
   {t:`⚔️ “I'll never forgive you. Never!”`,ok:false,why:`${H.She} did something wrong. But ${H.she} is also very lonely. Can you be firm AND kind? Try again.`},
   {t:`💜 “Taking Ember was wrong. But you shouldn't be alone.”`,ok:true,reply:[
    say('nora',`Taking Ember was wrong. Fooling my friends was wrong. But you shouldn't have to be alone. Nobody should.`,s({arm:'wand',expr:'smirk'},{expr:'wow'})),
    say('mirror',`…You're just saying that so you can win. Prove it. Beat me first!`,s({arm:'wand'},{arm:'wand',expr:'smirk'})),
   ]},
   {t:`🤷 “Okay. Keep her, then.”`,ok:false,why:`Ember belongs with someone who really knows her. Giving up isn't kind to Ember. Try again.`},
  ]}),
 ],done); },
 y4mbPre:done=>playStory([
  say('mirror',`Every spell you know, I know! Every shield, every word!`,s4('m-tower',[['nora',300,250,1,{arm:'wand'}]],MIRROR(720,250,1,{arm:'wand',flip:true}))),
  say('nora',`Not every word. Not the new ones.`,s4('m-tower',[['nora',300,250,1,{arm:'wand',expr:'smirk'}]],MIRROR(720,250,1,{arm:'wand',flip:true}))),
 ],done),
 y4mbPost:done=>playStory([
  say(null,`The copy falls to ${H.her} knees. But ${H.she} isn't beaten. ${H.She} lifts ${H.her} wand and writes in the air. Glowing letters, in ${N}'s own ${CUR}.`,s4('m-tower',[['nora',300,250,1,{expr:'wow'}]],MIRROR(720,250,1,{expr:'sad',arm:'wand',flip:true})),{sfx:'dissolve'}),
  say('mirror',`If I can't win with spells… I'll win with words. Read them, ${N}. Read what I really am.`,s4('m-tower',[['nora',300,250,1,{expr:'wow'}]],MIRROR(720,250,1,{expr:'sad',flip:true}))),
 ],done),
 y4finalPre:done=>playStory([
  say(null,`Ember wakes up. She looks at ${N}, and her eyes go wide. She remembers. She REMEMBERS! She leaps off the tower and flies straight toward ${H.him}…`,s4('peaks',[['nora',300,250,1,{expr:'wow',arm:'wave'}]],BIGE(720,220,.5,{fly:true,expr:'happy'})),{sfx:'whoosh'}),
  say(null,`…and the whole mirror world begins to crack. The sky splits. Without Ember, it can't hold together. A giant broken mirror rises out of the clouds, shrieking.`,s4('peaks',[['nora',512,250,1.05,{arm:'wand',expr:'wow'}]]),{sfx:'boom'}),
  say('mirror',`I didn't mean for this to happen! It's going to swallow everyone!`,s4('peaks',[['nora',300,250,1,{arm:'wand'}]],MIRROR(720,250,1,{expr:'sad',flip:true}))),
  say('nora',`Then help me stop it. Together. Right now!`,s4('peaks',[['nora',300,250,1,{arm:'wand',expr:'smirk'}]],MIRROR(720,250,1,{arm:'wand',flip:true}))),
 ],done),
 y4finalPost:done=>playStory([
  say(null,`Golden fire and real ${CUR} light up the whole sky. With a sound like a thousand bells, the giant mirror breaks into sparkling dust.`,s4('peaks',[],BIGE(512,260,.7,{fly:true,expr:'happy'})),{sfx:'gold'}),
  say(null,`When ${N} opens ${H.her} eyes, ${H.she} is back in the real castle. The doors are on the right side. The writing goes the right way. And Ember…`,s4('hall',[['nora',360,250,1,{expr:'wow'}]])),
  say(null,`Ember is HUGE. Bigger than ever. Her scales shine like the sun. She lowers her giant head and very, very gently, nuzzles ${N}.`,PIC4('reunion'),{sfx:'chime'}),
  say('nora',`You came back. I knew you'd come back.`,PIC4('reunion')),
 ],done),
 y4grad:done=>{ const s=(list,x)=>s4('hall',list,x); playStory([
  say(null,`The copy stands alone in the corner of the great hall. ${H.Her} reflection-robe is fading. ${H.She} looks very small.`,s([],MIRROR(512,250,.95,{expr:'sad'}))),
  say('mirror',`I'm sorry, ${N}. For the notes. For your friends. For Ember. I just wanted to be someone.`,s([['nora',300,250,1,{expr:'sad'}]],MIRROR(720,250,1,{expr:'sad',flip:true}))),
  say('nora',`You can be someone. Just not me. You can be you. You should pick your own name.`,s([['nora',300,250,1,{expr:'happy'}]],MIRROR(720,250,1,{expr:'wow',flip:true}))),
  say('mirror',`My own name… Echo. Because I started as an echo of you. But echoes can sing their own songs, can't they?`,s([['nora',300,250,1,{expr:'happy'}]],MIRROR(720,250,1,{expr:'happy',arm:'wave',flip:true})),{sfx:'gold'}),
  say('echo',`I'm going to travel. Fill a brand new diary. With my own days, this time. Will you… write to me?`,s([['nora',300,250,1,{expr:'happy'}]],MIRROR(720,250,1,{arm:'wave',flip:true}))),
  say('nora',`Every week. In my own ${CUR}. So you'll always know it's really me.`,s([['nora',300,250,1,{expr:'happy',arm:'wave'}]],MIRROR(720,250,1,{arm:'wave',flip:true}))),
  say(null,`And so, one by one, the fourth-years step up to the Great Book of Inkwell, and write their names in their own real handwriting.`,s(Y2ART.f.theo?[['opal',130,270,.8,{expr:'happy'}],['celeste',290,270,.8,{expr:'happy'}],['nora',470,250,1,{expr:'happy',arm:'wand'}],['theo',650,270,.8,{expr:'happy'}],['wren',800,270,.8,{expr:'happy'}],['mei',940,280,.75,{expr:'happy',flip:true}]]:[['opal',180,270,.85,{expr:'happy'}],['celeste',370,270,.85,{expr:'happy'}],['nora',560,250,1,{expr:'happy',arm:'wand'}],['wren',760,270,.85,{expr:'happy'}],['mei',920,280,.8,{expr:'happy',flip:true}]]),{sfx:'fanfare'}),
  ...(!Y2ART.f.theo?[]:[
  say(null,`Theo writes his name very slowly and very neatly. Then he looks at ${N}'s name, just above his, and smiles.`,s([['nora',300,250,1,{expr:'happy'}],['theo',720,270,.95,{expr:'happy',flip:true}]])),
  say('theo',`Leaning forward. Like it's walking. That's how I know it's really you. Best case I ever solved, ${N}.`,s([['nora',300,250,1,{expr:'happy',arm:'wave'}],['theo',720,270,.95,{expr:'happy',arm:'hold',flip:true}]])),
  ]),
  say('prof',`Graduates of Inkwell Academy! Four years ago, some of you couldn't join two letters together. Today, you are wizards. Hats in the air!`,s([['prof',512,250,1.05,{arm:'wave',expr:'happy'}]]),{sfx:'fanfare'}),
  say('wick',`${N}. You learned that your handwriting is yours. That secrets are lighter when you share them. And that even a copy deserves kindness. I'm so proud of you.`,s([['nora',300,250,1,{expr:'happy'}],['wick',720,260,1,{expr:'happy',flip:true}]])),
 ],done); },
};
Y4.RESULT={
 y4back:['Welcome to fourth year!','🏰','Try it today: tell someone what you want to learn this year.'],
 y4notes:['You decided to share it.','✉️','Try it today: tell a grown-up about anything that worries you.'],
 y4shardsPost:['The mirror shards are gone!','🪞',''],
 y4other:['You met your copy.','👯','Try it today: notice how you are different from your friends, and how that is great.'],
 y4prove:['Your friends believe you!','🤝','Try it today: share a happy memory with a friend.'],
 y4duelPost:['You won the mirror duel!','⚔️',''],
 y4fooled:['Ember was fooled.','🐉','Try it today: hug someone you love.'],
 y4lamp:['You let your friends help.','🏮','Try it today: when you feel sad, tell someone.'],
 y4stormPost:['The mirror storm is gone!','🌪️',''],
 y4fade:['You forgave Ms. Wick.','📖','Try it today: when someone says sorry, be kind back.'],
 y4train:['Celeste taught you to be yourself.','⭐','Try it today: try something new you have never done.'],
 y4drillPost:['You out-surprised Celeste!','⚔️',''],
 y4flip:['You are inside the mirror castle!','🪞','Try it today: try writing your name backwards.'],
 y4mquillPost:['The mirror quill is sand!','🪶',''],
 y4mwhispPost:['The Whisper came to help!','🌫️',''],
 y4mpenPost:['The mirror pen melted!','🖋️',''],
 y4chose:['Ember turned away… for now.','💔','Try it today: do not give up on someone you love.'],
 y4why:['You were firm, and kind.','🪞','Try it today: say "that was wrong" and "I care about you" in the same breath.'],
 y4mbPost:['You beat your copy!','⚔️',''],
 y4finalPost:['Ember is back!','🔥',''],
 y4grad:['You graduated from Inkwell!','🎓','Try it today: write your name somewhere special, in your own handwriting.'],
};
Y4.TRANS={
 'c1:back4':()=>[ say(null,`In the great hall, long empty banners hang from the ceiling, waiting for words.`,s4('hall',[['nora',512,250,1.05,{arm:'wand'}]])) ],
 'c1:hello4':()=>[ say(null,`Tired and happy, ${N} climbs the stairs to ${H.her} dorm room.`,s4('room',[['nora',512,250,1.05,{expr:'happy'}]])) ],
 'c1:notes4':()=>[ say(null,`In the morning, ${N} shows everyone the notes. Then the post owls arrive, with letters from all ${H.her} friends' summers.`,s4('common',[['nora',512,250,1.05,{arm:'hold'}]])) ],
 'c2:other4':()=>[ say(null,`Fake notes are pinned up all over the halls now. Some are real. Some are not. ${N} has to tell them apart.`,s4('stairs',[['nora',512,250,1.05,{arm:'hold'}]])) ],
 'c2:prove4':()=>[ say('celeste',`Name tags! So everyone can check. The copy can't write the new things you know.`,s4('common',[['nora',300,250,1,{}],['celeste',720,270,1,{flip:true}]])) ],
 'c2:tags4':()=>[ say(null,`A crowd is gathering at the duel ring. The copy is standing in the middle, waiting.`,s4('arena',[['nora',512,250,1.05,{arm:'wand'}]])) ],
 'c3:fooled4':()=>[ say(null,`${N} walks back to the castle slowly, all alone.`,s4('common',[['nora',512,250,1.05,{expr:'sad'}]])) ],
 'c3:lamp4':()=>[ say('opal',`Paper birds can find anyone. Write to her, ${N}. Pip and I will send them.`,s4('roost',[['nora',300,250,1,{arm:'wand'}],['opal',720,270,1,{flip:true,expr:'happy'}]],PIP(560,400,.4,{}))) ],
 'c3:miss4':()=>[ say(null,`The paper birds fly toward the Five Peaks. ${N} and ${H.her} friends follow on brooms.`,s4('peaks',[['nora',512,250,1.05,{arm:'wand'}]])) ],
 'c4:fade4':()=>[ say(null,`Ms. Wick hands ${N} a quill and the Great Book. The empty spaces are waiting.`,s4('library',[['nora',512,250,1.05,{arm:'wand'}]])) ],
 'c4:names4':()=>[ say(null,`Ms. Wick unlocks a drawer and takes out a bundle of old letters, tied with a purple ribbon.`,s4('office',[['nora',300,250,1,{}],['wick',720,260,1,{flip:true,arm:'hold'}]])) ],
 'c4:wick4':()=>[ say(null,`Celeste is waiting in the duel ring, spinning her wand.`,s4('arena',[['celeste',512,270,1.05,{arm:'wand',expr:'smirk'}]])) ],
 'c5:flip4':()=>[ say(null,`In the mirror library, every book is written backwards.`,s4('m-library',[['nora',512,250,1.05,{expr:'wow'}]])) ],
 'c5:back5':()=>[ say(null,`A backwards sign points up the mirror tower: SEMIT DLO.`,s4('m-tower',[['nora',512,250,1.05,{arm:'wand'}]])) ],
 'c5:mpen4':()=>[ say(null,`Beyond the clock tower, a big mirror gate glows gold.`,s4('m-gate',[['nora',512,250,1.05,{arm:'wand'}]])) ],
 'c6:mirrorB4':()=>[],
 'c6:spell4':()=>[ say(null,`Now ${N} knows what to do. The copy has the diary. But ${N} has the days.`,s4('peaks',[['nora',512,250,1.05,{arm:'wand',expr:'smirk'}]])) ],
};
Y4.CH_TEXT={
 1:{end:()=>[ say(null,`That night, ${N} brushes ${H.her} teeth and looks in the mirror. ${H.Her} reflection is already smiling. But ${N} isn't.`,s4('room',[['nora',300,250,1,{expr:'wow'}]],MIRROR(720,250,1,{expr:'smirk',flip:true})),{sfx:'dissolve'}) ]},
 2:{start:()=>[ say(null,`Rumors fly around the castle. There are two ${N}s.`,s4('courtyard',[['nora',512,250,1.05,{expr:'wow'}]])) ],
    end:()=>[ say(null,`That night, ${N} can't sleep. Out the window, Ember is lying in the moonlight. Someone is sitting next to Ember, singing softly. Someone with ${N}'s voice.`,s4('field',[['nora',300,250,1,{expr:'sad'}]],BIGE(640,320,.45,{expr:'happy'})+MIRROR(860,250,.8,{flip:true}))) ]},
 3:{start:()=>[ say(null,`Early the next morning, there is a strange silence on the dragon field.`,s4('field',[['nora',512,250,1.05,{expr:'wow'}]])) ],
    end:()=>[ say('nora',`I'm coming, Ember. Wherever you are, I'm coming.`,s4('peaks',[['nora',512,250,1.05,{arm:'wand',expr:'smirk'}]])) ]},
 4:{start:()=>[ say(null,`Back at Inkwell, people are whispering. Their own names are disappearing.`,s4('library',[['nora',512,250,1.05,{expr:'wow'}]])) ],
    end:()=>[ say(null,`Everything is backwards. And somewhere above them, Ember is waiting.`,s4('m-hall',[['nora',300,250,1,{arm:'wand',expr:'wow'}],['wren',720,270,1,{expr:'wow',flip:true}]])) ]},
 5:{start:()=>[ say(null,`Everyone is here. Celeste, Wren, Opal, Mei, Lola and Pip. And they all look a little backwards.`,s4('m-hall',[['nora',512,250,1.05,{arm:'wand'}]])) ],
    end:()=>[ say('nora',`I'm going up. And this time, I know exactly what to say.`,s4('m-tower',[['nora',512,250,1.05,{arm:'wand',expr:'smirk'}]])) ]},
 6:{start:()=>[ say(null,`The last chapter. The last climb.`,s4('m-tower',[['nora',512,250,1.05,{arm:'wand'}]])) ],
    end:()=>[
   say(null,`After the party, Ember carries ${N} high above the castle. Up through the clouds, past the stars of four whole years.`,PIC4('flight'),{sfx:'whoosh',finale:true}),
   say(null,`Far below, a paper bird flies toward the mountains. On it, in brand new handwriting, is a name: Echo.`,PIC4('night',SILVER('Echo',300,520,56))),
   say(null,`The End`,Y4CARD('INKWELL ACADEMY','The End'),{sfx:'fanfare'}) ]},
};
