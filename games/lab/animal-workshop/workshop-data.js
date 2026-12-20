const habitats = { forest: '森林', grassland: '草原', mountain: '山谷' };
const encounters = [
  '小狐狸從蕨葉後探出尖尖的耳朵。「我剛剛聽見叮鈴聲往小溪去了！」牠指了指露出水面的石頭。「洛明，幫我選落腳的地方。我們到對岸看看。」',
  '菜園邊的小兔子正在收星光節的點心。「我聽到兩聲鈴響，還看到上面一盞燈、水裡一盞燈！奇怪，森林明明只有一盞星星燈。」牠提起空籃子。「幫我收好兩根胡蘿蔔，我帶你去看。」',
  '河狸在河灣拍了拍扁扁的尾巴。「水漲高了，這裡沒有石頭可以踩。長木頭可以跨過小溪，短木頭可以補住空隙。洛明，你幫我挑木頭，我來搭橋！」',
  '松鼠從樹上咻地跳下來，尾巴蓬蓬的。「我的橡果全不見了！初雪前一定要找回來。洛明，幫我數一數、藏一藏！」',
  '竹林裡好安靜，只聽見喀滋喀滋。熊貓坐在雪地上啃竹子。「你們在找橡果嗎？我吃完這根竹子就幫你們看看。洛明，幫我挑竹子！」',
  '山羊站在陡陡的大石頭上，咩～地叫了一聲。「上山的路滑滑的，要踩平平的石頭。洛明，幫我挑石頭，我們一起爬上去！」',
  '樹洞裡亮起兩個圓圓的大眼睛。貓頭鷹咕咕叫：「獎牌的事我知道！昨晚我看見一個好高好高的影子，搬著亮晶晶的東西。洛明，先陪我在夜裡找一找！」',
  '運動場上，長頸鹿正在練習跳欄。牠低下長長的脖子：「獎牌嗎？呃……先陪我練習，等一下我再告訴你。」',
  '河邊的大象甩甩長鼻子，噗——噴出一道水柱。「要洗獎牌？交給我！洛明，先幫我準備好水。」'
];
const animalSoundHints = [
  '聽那一聲短短的叫聲。找找有尖耳朵和大尾巴的朋友。',
  '聽那兩下咚咚聲。哪個朋友有長耳朵，會用後腳踏地？',
  '聽那一聲啪啦！哪個朋友有扁扁的大尾巴，可以拍水？',
  '聽那一串吱吱喳喳。哪個朋友有蓬蓬的大尾巴，很會爬樹？',
  '聽那喀滋喀滋的聲音。是誰在啃竹子？牠黑白兩色，圓滾滾的。',
  '聽那一聲咩～。哪個朋友頭上有角，很會爬山？',
  '聽那咕咕、咕咕。哪個朋友晚上不睡覺，有圓圓的大眼睛？',
  '聽那輕輕的嗯嗯聲。哪個朋友的脖子最長最長？',
  '聽那響亮的嘟～！哪個朋友有長長的鼻子？'
];
const animalFacts = [
  '小狐狸也會像小狗一樣，發出短短的吠叫聲。聽到草叢有動靜，牠會豎起尖尖的耳朵，仔細聽。你也來聽聽看！',
  '小兔子看到危險時，有時會用後腳在地上咚咚地踩，提醒朋友小心。你也可以用手指輕輕敲兩下。',
  '河狸的尾巴像一片扁扁的槳。牠發現危險時，會用尾巴拍水，啪啦一聲，提醒其他河狸。',
  '松鼠會把橡果埋在好多地方，冬天肚子餓了再挖出來吃。牠緊張的時候，會吱吱喳喳地叫，尾巴一抖一抖。',
  '熊貓住在高山上的竹林裡。牠每天要吃好多好多竹子，喀滋喀滋，一吃就是大半天！',
  '山羊很會爬山，牠的腳底軟軟的，可以抓住石頭，不會滑倒。山羊的叫聲是：咩～咩～。',
  '貓頭鷹晚上醒著，白天睡覺。牠的頭可以轉好大一圈，往後面看！叫聲是：咕咕、咕咕。',
  '長頸鹿是最高的動物！牠的長脖子可以吃到樹頂的葉子。長頸鹿很少叫，有時候會輕輕地嗯嗯哼。',
  '大象是陸地上最大的動物。牠用長長的鼻子喝水、噴水，還會嘟～地大聲叫。'
];
const palettes = [
  [{ name: '橘色', paint: '#d58037' }, { name: '紫色', paint: '#946bad' }],
  [{ name: '粉紅色', paint: '#de99a6' }, { name: '藍色', paint: '#679dbb' }],
  [{ name: '棕色', paint: '#a56c46' }, { name: '綠色', paint: '#789a57' }],
  [{ name: '紅色', paint: '#b5553a' }, { name: '黃色', paint: '#d9a441' }],
  [{ name: '黑色', paint: '#3e3632' }, { name: '白色', paint: '#f3e6cc' }],
  [{ name: '灰色', paint: '#9a948a' }, { name: '米色', paint: '#e2cda6' }],
  [{ name: '褐色', paint: '#7d5a3c' }, { name: '金色', paint: '#c9a227' }],
  [{ name: '淺黃色', paint: '#e8c46a' }, { name: '咖啡色', paint: '#7a4a2a' }],
  [{ name: '灰藍色', paint: '#8796a8' }, { name: '淺灰色', paint: '#c4c0b8' }]
];
const workshopColors = palettes.flat();

function pieceVoiceKey(species, part, color) {
  const original = palettes[species].findIndex(item => item.name === color);
  const index = original >= 0 ? original : 2 + workshopColors.findIndex(item => item.name === color);
  return 'piece-' + species + '-' + part + '-' + index;
}

const animalParts = [
  { name: '身體', slot: 'body' },
  { name: '腳掌', slot: 'paws' },
  { name: '頭', slot: 'head' },
  { name: '耳朵', slot: 'ears' },
  { name: '尾巴', slot: 'tail' },
  { name: '胸口', slot: 'chest' },
  { name: '門牙', slot: 'teeth' },
  { name: '後腳', slot: 'hind-foot' },
  { name: '角', slot: 'horns' }
];

function recipeFor(species) {
  const [chest, teeth, hind, horns] = animalParts.slice(5);
  const base = animalParts.slice(0, 5);
  const parts = [base, [...base, chest], [...base, teeth, hind], [...base, chest], [...base, chest], [...base, horns], [...base, chest], [...base, horns], [...base, teeth]][species];
  const required = [
    ['長方形', '長方形', '圓形', '三角形', '橢圓形'],
    ['橢圓形', '長方形', '圓形', '橢圓形', '圓形', '半圓形'],
    ['長方形', '橢圓形', '圓形', '圓形', '橢圓形', '正方形', '梯形'],
    ['橢圓形', '長方形', '圓形', '三角形', '半圓形', '橢圓形'],
    ['圓形', '正方形', '圓形', '半圓形', '圓形', '橢圓形'],
    ['長方形', '長方形', '梯形', '三角形', '三角形', '三角形'],
    ['橢圓形', '三角形', '圓形', '三角形', '梯形', '半圓形'],
    ['長方形', '長方形', '橢圓形', '三角形', '長方形', '圓形'],
    ['圓形', '長方形', '圓形', '半圓形', '長方形', '三角形']
  ][species];
  return parts.map((part, index) => ({ ...part, shape: required[index] }));
}

const careActions = [
  { label: '餵食', picture: '🥕', icon: '♥', status: '吃飽了！', speech: '吃飽囉！謝謝洛明。', animation: 'eat' },
  { label: '一起玩', picture: '🧸', icon: '♪', status: '玩得好開心！', speech: '一起玩真開心！', animation: 'play' },
  { label: '洗澡', picture: '🫧', icon: '○', status: '洗乾淨了！', speech: '泡泡都沖乾淨囉！', animation: 'wash' },
  { label: '睡覺', picture: '🌙', icon: '☾', status: '睡著了。', speech: '輕輕地，動物朋友睡著囉。', animation: 'sleep' }
];
const workshopSpeech = {
  workshop: '每張組裝圖都有不同的形狀。看看你有哪些積木，再選一隻動物。',
  locked: '先去故事冒險，和動物一起玩，答對問題就能得到積木和組裝圖。',
  empty: '這裡還沒有動物。去組裝工坊蓋一隻動物，再帶牠來這裡玩吧！',
  home: '點一下動物，牠就會跳起來。點想去的地方，帶牠過去玩。也可以把動物拖到上面的另一個家園。',
  move: '選一個新家，要把動物朋友搬到哪裡呢？',
  moved: '搬到新家囉！',
  done: '組裝完成！動物朋友可以去森林的新家囉。',
  short: '有些形狀的積木還不夠。回故事冒險答題，就能再收集積木。',
  ...Object.fromEntries(encounters.map((line, index) => ['encounter-' + index, line])),
  ...Object.fromEntries(careActions.map(action => [action.animation, action.speech]))
};
function pieceCue(species, index, color) {
  const { name, shape } = recipeFor(species)[index];
  return '找一找' + color + '的' + shape + '，裝上' + name + '。';
}

const features = {
  forest: [
    { label: '到池塘玩水', status: '在池塘裡踩出一圈圈水波！', animation: 'pond', width: 36, height: 36 },
    { label: '到果樹摘果子', status: '跳起來搆一搆，紅蘋果掉到腳邊了！', animation: 'fruit', width: 21, height: 36 }
  ],
  grassland: [
    { label: '溜滑梯', status: '爬上去，咻！滑下小山丘。', animation: 'hill', width: 33, height: 45 },
    { label: '玩沙蓋城堡', status: '挖一挖、拍一拍，一起蓋沙堡！', animation: 'sand', width: 33, height: 45 }
  ],
  mountain: [
    { label: '跳上大石頭', status: '跳上大石頭，搖一搖，站穩囉！', animation: 'rocks', width: 33, height: 45 },
    { label: '泡暖暖的溫泉', status: '戴上小毛巾，泡在暖暖的溫泉裡！', animation: 'spring', width: 24, height: 32 }
  ]
};

Object.assign(workshopSpeech, {
  'tutorial-build': '你拿到第一批積木了！點「去組裝動物」，選小狐狸。聽提示找出顏色和形狀，從身體開始裝。',
  'tutorial-care': '這裡是動物家園，你可以換到草原或山谷。先在森林點「餵食」，照顧你剛組好的動物。',
  'tutorial-return': '吃飽囉！現在點「繼續故事」，去找小兔子，再收集更多積木。',
  partner: '選一位住在這裡的動物朋友，一起玩吧！',
  chase: '兩隻動物你追我跑！',
  jump: '兩隻動物一起跳，好開心！',
  ...Object.fromEntries(Object.values(features).flat().map(feature => [feature.animation, feature.status]))
});

const discoveries = [
  {
    "title": "石頭上的線索",
    "cue": "小狐狸落到對岸，甩了甩濕腳掌。咦，樹枝上掛著一小段藍緞帶，和大樹上那截一模一樣！樹下的濕泥巴上，還有一串長長的兔子腳印，一路往菜園去。",
    "item": "藍色緞帶",
    "hints": ["看看對岸的樹。樹枝上有一樣東西跟天空一樣藍。", "看看樹下。軟軟的地面被踩過，會留下腳掌的形狀。"],
    "style": "ribbon",
    "feedback": "藍色緞帶跟樹上的一樣。我們可以用顏色和形狀來配對。",
    "art": "blue-ribbon",
    "picture": "🎀",
    "answers": [["leaf", "ribbon", "twig"], ["stone", "mud", "stream"]]
  },
  {
    "title": "水裡有第二盞燈？",
    "cue": "最後一根胡蘿蔔放進籃子，小兔子帶洛明撥開高高的蘆葦。對岸的樹根上有一點金光，水面也有一點。風吹來，水面上的光碎成一圈圈亮紋。",
    "item": "水中的亮光",
    "hints": ["看看水裡晃動的光，再找找另一道沒有動的光。", "想想剛才的咚咚聲。是小兔子的耳朵、腳，還是尾巴發出聲音？"],
    "style": "reflection",
    "feedback": "星星燈卡在樹根上，沒有跟著水動。水面那一道光，是燈的倒影。",
    "art": "water-light",
    "picture": "✨ 〰",
    "answers": [["water-light", "sky-star", "root-lantern"], ["ears", "hind-feet", "round-tail"]]
  },
  {
    "title": "橋那頭的鈴聲",
    "cue": "最後一根木頭放下去，橋搭好了。河狸正要向前走，忽然停下來：「等等，我們要先確定木頭放穩了。」對岸傳來輕輕一聲，叮鈴。",
    "item": "卡在樹根上的星星燈",
    "hints": ["看看星星燈前面的木橋。過去前，先想想怎麼檢查木頭會不會搖。", "想想哪一樣東西軟軟的，可以彎起來打個結。"],
    "style": "trapped-light",
    "feedback": "從岸邊輕輕按木頭，就能先看看它會不會搖。",
    "art": "bridge-light",
    "picture": "🪵 🏮",
    "answers": [["press-log", "eyes-closed-run", "jump-water"], ["short-log", "pebble", "ribbon"]]
  },
  {
    "title": "橡果小路",
    "cue": "橡果藏好了，松鼠卻皺起眉頭：「倉庫裡少了好多！」地上的雪，有一顆、兩顆、三顆橡果，一顆接一顆排成小路。小路旁邊，還有一隻紅色小手套。",
    "item": "紅色小手套",
    "hints": ["看看橡果小路的盡頭，那裡長著高高的綠色植物。", "想想冬天下雪，地上還找得到食物嗎？"],
    "feedback": "跟著一顆一顆的橡果走，就會走到竹林。線索排成一條路，可以帶我們找到答案。",
    "pictures": [["🎋", "🕳️", "🌊"], ["🍽️", "⚾", "🛏️"]],
    "answers": [["bamboo-grove", "tree-hole", "../story-items/stream"], ["../home-items/food", "../home-items/ball", "../home-items/bed"]]
  },
  {
    "title": "雪地上的小腳印",
    "cue": "熊貓吃飽了，帶洛明走到竹林邊。雪地上有一串小小的腳印，旁邊還掉了一顆橡果。腳印一步一步，往高高的山上走。",
    "item": "小小的腳印",
    "hints": ["看看腳印的方向。它們一步一步往高高的地方走。", "看看熊貓的毛，有兩種顏色。"],
    "feedback": "腳印往山上走。看腳印的方向，就知道是誰往哪裡去了。",
    "pictures": [["⛰️", "🌊", "🌳"], ["🐼", "🦊", "🐻"]],
    "answers": [["mountain", "../story-items/stream", "tree"], ["panda", "fox", "bear"]]
  },
  {
    "title": "山頂的小石洞",
    "cue": "山羊跳上最後一塊石頭，到山頂了！這裡有一個小石洞，洞口堆著好多橡果。洞裡傳來小小的聲音：咩～咩～。",
    "item": "石洞裡的橡果",
    "hints": ["剛才那一聲咩～，是哪一種動物的叫聲？", "下雪了好冷。哪一樣東西摸起來暖暖的？"],
    "feedback": "咩～是山羊的叫聲。用耳朵聽，也能找到線索。",
    "pictures": [["🐐", "🐻", "🦉"], ["🧤", "🧊", "🍦"]],
    "answers": [["goat", "bear", "owl"], ["mitten", "ice", "ice-cream"]]
  },
  {
    "title": "高高的影子",
    "cue": "貓頭鷹飛上最高的樹，轉一轉頭，大眼睛看向運動場。「就是那裡！昨晚有一個好高好高的影子，脖子長長的，搬著亮晶晶的獎牌往草原走。」",
    "item": "高高的影子",
    "hints": ["想想看，哪個朋友的脖子最長？", "貓頭鷹晚上醒著。那白天牠在做什麼呢？"],
    "feedback": "貓頭鷹晚上醒著，白天睡覺。牠的大眼睛在黑黑的晚上也看得見。",
    "pictures": [["🦒", "🐇", "🐿️"], ["😴", "🏊", "⛏️"]],
    "answers": [["giraffe", "rabbit", "squirrel"], ["sleep", "swim", "dig"]]
  },
  {
    "title": "最高的樹上",
    "cue": "長頸鹿抬頭看向最高的樹。「獎牌是我拿的！昨晚下雨，我把獎牌掛到最高的樹上，不想讓它們淋濕。可是風一吹，獎牌掉進泥巴，又被我掛回去……現在全都髒髒的。」",
    "item": "髒髒的獎牌",
    "hints": ["要把髒東西洗乾淨，我們洗手時用什麼？", "長頸鹿身上哪裡最長？"],
    "feedback": "長頸鹿的脖子好長，可以把東西放到好高的地方。",
    "pictures": [["💧", "🏖️", "🟤"], ["🦒", "👂", "🐾"]],
    "answers": [["water-drop", "../habitat-props/sand", "../story-items/mud"], ["giraffe", "ear", "paw"]]
  },
  {
    "title": "亮晶晶的獎牌",
    "cue": "大象把長鼻子伸進河裡，吸——滿滿一鼻子水，再噗——噴到樹上的獎牌！泥巴都沖掉了，九面獎牌亮晶晶。",
    "item": "亮晶晶的獎牌",
    "hints": ["大象吸水、噴水，用的是牠身上最長的地方。", "天氣好熱的時候，大大的耳朵搧一搧……"],
    "feedback": "大象的鼻子又長又靈活，可以吸水、噴水，還能拿東西。",
    "pictures": [["🐘", "👂", "〰️"], ["🌬️", "🍽️", "🎩"]],
    "answers": [["elephant", "ear", "trunk"], ["wind", "../home-items/food", "hat"]]
  }
];

const extraQuestions = [
  {
    "cue": "小狐狸踩一下，哪種地面最容易留下清楚的腳印？",
    "options": [
      "硬硬的石頭",
      "軟軟的濕泥巴",
      "流動的溪水"
    ],
    "answer": 1
  },
  {
    "cue": "小兔子想提醒朋友小心。牠會用哪裡發出咚咚聲？",
    "options": [
      "長耳朵",
      "後腳",
      "圓尾巴"
    ],
    "answer": 1
  },
  {
    "cue": "還記得被風吹斷的緞帶提把嗎？星星燈需要一個新提把。哪樣東西可以彎成圈，綁在燈上？",
    "options": [
      "短木頭",
      "小石頭",
      "藍色緞帶"
    ],
    "answer": 2
  },
  { "cue": "下雪以前，松鼠為什麼要先藏好橡果？", "options": ["冬天找不到食物時可以吃", "拿來丟著玩", "當作枕頭睡覺"], "answer": 0 },
  { "cue": "熊貓的毛是什麼顏色？", "options": ["黑色和白色", "橘色和白色", "全身都是棕色"], "answer": 0 },
  { "cue": "下雪了，小山羊好冷。哪一樣東西可以讓牠暖暖的？", "options": ["紅手套", "冰塊", "冰淇淋"], "answer": 0 },
  { "cue": "貓頭鷹晚上醒著。那白天牠在做什麼？", "options": ["睡覺", "游泳", "挖洞"], "answer": 0 },
  { "cue": "長頸鹿為什麼能把獎牌掛得那麼高？", "options": ["脖子很長", "耳朵很大", "腳很短"], "answer": 0 },
  { "cue": "天氣好熱，大象會用大大的耳朵做什麼？", "options": ["搧一搧，涼快", "拿來吃", "當帽子戴"], "answer": 0 }
];

const animalNames = [
  ['小米', '🌾'], ['豆豆', '🫘'], ['小莓', '🍓'], ['木木', '🪵'],
  ['圓圓', '🟠'], ['小橘', '🍊'], ['月月', '🌙'], ['星星', '⭐'],
  ['小麥', '🌾'], ['小雨', '💧'], ['小花', '🌼'], ['雲雲', '☁️'],
  ['葉葉', '🍃'], ['小桃', '🍑'], ['亮亮', '✨'], ['果果', '🍎'],
  ['山山', '⛰️'], ['小雪', '❄️'], ['小松', '🌲'], ['泡泡', '🫧'],
  ['小竹', '🎋'], ['海海', '🌊'], ['小石', '🪨'], ['芽芽', '🌱']
];
