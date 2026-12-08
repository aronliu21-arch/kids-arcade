const habitats = { forest: '森林', grassland: '草原', mountain: '山谷' };
const encounters = [
  '小狐狸從蕨葉後探出尖尖的耳朵。「我剛剛聽見叮鈴聲往小溪去了！」牠指了指露出水面的石頭。「洛明，幫我選落腳的地方。我們到對岸看看。」',
  '菜園邊的小兔子正在收星光節的點心。「我聽到兩聲鈴響，還看到上面一盞燈、水裡一盞燈！奇怪，森林明明只有一盞星星燈。」牠提起空籃子。「幫我收好兩根胡蘿蔔，我帶你去看。」',
  '河狸在河灣拍了拍扁扁的尾巴。「水漲高了，這裡沒有石頭可以踩。長木頭可以跨過小溪，短木頭可以補住空隙。洛明，你幫我挑木頭，我來搭橋！」'
];
const animalSoundHints = [
  '聽那一聲短短的叫聲。找找有尖耳朵和大尾巴的朋友。',
  '聽那兩下咚咚聲。哪個朋友有長耳朵，會用後腳踏地？',
  '聽那一聲啪啦！哪個朋友有扁扁的大尾巴，可以拍水？'
];
const animalFacts = [
  '小狐狸也會像小狗一樣，發出短短的吠叫聲。聽到草叢有動靜，牠會豎起尖尖的耳朵，仔細聽。你也來聽聽看！',
  '小兔子看到危險時，有時會用後腳在地上咚咚地踩，提醒朋友小心。你也可以用手指輕輕敲兩下。',
  '河狸的尾巴像一片扁扁的槳。牠發現危險時，會用尾巴拍水，啪啦一聲，提醒其他河狸。'
];
const palettes = [
  [{ name: '橘色', paint: '#d58037' }, { name: '紫色', paint: '#946bad' }],
  [{ name: '粉紅色', paint: '#de99a6' }, { name: '藍色', paint: '#679dbb' }],
  [{ name: '棕色', paint: '#a56c46' }, { name: '綠色', paint: '#789a57' }]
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
  { name: '後腳', slot: 'hind-foot' }
];

function recipeFor(species) {
  const [chest, teeth, hind] = animalParts.slice(5);
  const base = animalParts.slice(0, 5);
  const parts = [base, [...base, chest], [...base, teeth, hind]][species];
  const required = [
    ['長方形', '長方形', '圓形', '三角形', '橢圓形'],
    ['橢圓形', '長方形', '圓形', '橢圓形', '圓形', '半圓形'],
    ['長方形', '橢圓形', '圓形', '圓形', '橢圓形', '正方形', '梯形']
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
  }
];

const animalNames = [
  ['小米', '🌾'], ['豆豆', '🫘'], ['小莓', '🍓'], ['木木', '🪵'],
  ['圓圓', '🟠'], ['小橘', '🍊'], ['月月', '🌙'], ['星星', '⭐'],
  ['小麥', '🌾'], ['小雨', '💧'], ['小花', '🌼'], ['雲雲', '☁️'],
  ['葉葉', '🍃'], ['小桃', '🍑'], ['亮亮', '✨'], ['果果', '🍎'],
  ['山山', '⛰️'], ['小雪', '❄️'], ['小松', '🌲'], ['泡泡', '🫧'],
  ['小竹', '🎋'], ['海海', '🌊'], ['小石', '🪨'], ['芽芽', '🌱']
];
