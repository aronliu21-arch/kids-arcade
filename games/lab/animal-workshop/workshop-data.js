const habitats = { forest: '森林', grassland: '草原', mountain: '山谷' };
const encounters = [
  '小狐狸從蕨葉後探出尖尖的耳朵。「我剛剛聽見叮鈴聲往小溪去了！」牠指了指露出水面的石頭。「洛明，幫我選落腳的地方。我們到對岸看看。」',
  '菜園邊的小兔子正在收星光節的點心。「我聽到兩聲鈴響，還看到上面一盞燈、水裡一盞燈！奇怪，森林明明只有一盞星星燈。」牠提起空籃子。「幫我收好兩根胡蘿蔔，我帶你去看。」',
  '河狸在河灣拍了拍扁扁的尾巴。「水漲高了，這裡沒有石頭可以踩。長木頭可以跨過小溪，短木頭可以補住空隙。洛明，你幫我挑木頭，我來搭橋！」'
];
const palettes = [
  [{ name: '橘色', paint: '#d58037' }, { name: '紫色', paint: '#946bad' }],
  [{ name: '粉紅色', paint: '#de99a6' }, { name: '藍色', paint: '#679dbb' }],
  [{ name: '棕色', paint: '#a56c46' }, { name: '綠色', paint: '#789a57' }]
];
const recipe = [
  { name: '身體', slot: 'body', shape: '長方形' },
  { name: '腳掌', slot: 'paws', shape: '長方形' },
  { name: '頭', slot: 'head', shape: '圓形' },
  { name: '耳朵', slot: 'ears' },
  { name: '尾巴', slot: 'tail' }
];
const careActions = [
  { label: '餵食', icon: '♥', status: '吃飽了！', speech: '吃飽囉！謝謝洛明。', animation: 'eat' },
  { label: '一起玩', icon: '♪', status: '玩得好開心！', speech: '一起玩真開心！', animation: 'play' },
  { label: '洗澡', icon: '○', status: '洗乾淨了！', speech: '泡泡都沖乾淨囉！', animation: 'wash' },
  { label: '睡覺', icon: '☾', status: '睡著了。', speech: '輕輕地，動物朋友睡著囉。', animation: 'sleep' }
];
const workshopSpeech = {
  workshop: '選一張組裝圖和一種顏色。每隻動物要用五塊積木。',
  locked: '先去故事冒險，和動物一起玩，答對問題就能得到積木和組裝圖。',
  empty: '這裡還沒有動物。去組裝工坊蓋一隻動物，再帶牠來這裡玩吧！',
  home: '選一隻動物，就能餵牠吃東西、一起玩、幫牠洗澡，或讓牠睡覺。',
  move: '選一個新家，要把動物朋友搬到哪裡呢？',
  moved: '搬到新家囉！',
  done: '組裝完成！動物朋友可以去森林的新家囉。',
  short: '這個顏色的積木還不夠。回故事冒險答題，就能再收集積木。',
  ...Object.fromEntries(encounters.map((line, index) => ['encounter-' + index, line])),
  ...Object.fromEntries(careActions.map(action => [action.animation, action.speech]))
};
function pieceShape(species, index) {
  return recipe[index].shape || story.chapters[species].build[index - 3][2];
}
function pieceCue(species, index, color) {
  return '找一找' + color + '的' + pieceShape(species, index) + '，裝上' + recipe[index].name + '。';
}

const features = {
  forest: [
    { label: '到池塘玩水', icon: '≈', status: '在池塘裡踩出一圈圈水波！', animation: 'pond', x: 68, y: 77 },
    { label: '到果樹摘果子', icon: '●', status: '摘到一顆紅紅的果子！', animation: 'fruit', x: 26, y: 51 }
  ],
  grassland: [
    { label: '跑上小山丘', icon: '↗', status: '爬上小山丘，看到好遠好遠！', animation: 'hill', x: 27, y: 50 },
    { label: '在沙地挖洞', icon: '◌', status: '沙地裡多了一個小洞！', animation: 'sand', x: 72, y: 82 }
  ],
  mountain: [
    { label: '跳上大石頭', icon: '▲', status: '跳上大石頭，看到整座山谷！', animation: 'rocks', x: 26, y: 54 },
    { label: '泡暖暖的溫泉', icon: '♨', status: '泡在暖暖的溫泉裡，好舒服！', animation: 'spring', x: 73, y: 77 }
  ]
};
Object.assign(workshopSpeech, {
  'tutorial-build': '你拿到第一批積木了！點「去組裝動物」，選一個顏色，從身體開始組裝小狐狸。',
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
    "cue": "小狐狸落到對岸，甩了甩濕腳掌。咦，泥巴上早就有一串濕腳印！旁邊還有一小段藍緞帶，和大樹上那截一模一樣。",
    "item": "藍色緞帶",
    "style": "ribbon"
  },
  {
    "title": "水裡有第二盞燈？",
    "cue": "最後一根胡蘿蔔放進籃子，小兔子帶洛明撥開高高的蘆葦。對岸的樹根上有一點金光，水面也有一點。風吹來，水面上的光碎成一圈圈亮紋。",
    "item": "水中的亮光",
    "style": "reflection"
  },
  {
    "title": "橋那頭的鈴聲",
    "cue": "最後一根木頭放下去，橋搭好了。河狸正要向前走，忽然停下來：「等等，我們要先確定木頭放穩了。」對岸傳來輕輕一聲，叮鈴。",
    "item": "卡在樹根上的星星燈",
    "style": "trapped-light"
  }
];

const extraQuestions = [
  [
    { cue: '小狐狸要裝上尖尖的耳朵。哪一種形狀有三個角？', options: ['圓形', '三角形', '橢圓形'], answer: 1 },
    { cue: '小狐狸跳了兩塊石頭，再跳一塊，一共跳了幾塊？', options: ['三塊', '一塊', '兩塊'], answer: 0 },
    {
      cue: '小狐狸的尾巴是橘色的，形狀像一顆拉長的蛋。哪一塊積木最像牠的尾巴？',
      options: [
        { label: '紫色橢圓形', color: '紫色', shape: '橢圓形' },
        { label: '橘色三角形', color: '橘色', shape: '三角形' },
        { label: '橘色橢圓形', color: '橘色', shape: '橢圓形' }
      ],
      answer: 2
    }
  ],
  [
    { cue: '小兔子的尾巴圓圓的。下面哪樣東西和牠的尾巴形狀最像？', options: ['木板', '三角旗', '小圓球'], answer: 2 },
    { cue: '籃子裡有兩根胡蘿蔔，拿出一根，還剩幾根？', options: ['一根', '兩根', '三根'], answer: 0 },
    { cue: '小兔子看到兩道亮光。河水裡搖來晃去的光，最可能是什麼？', options: ['另一盞燈', '星星燈的倒影', '一根胡蘿蔔'], answer: 1 }
  ],
  [
    { cue: '河狸需要一根能跨過小溪的木頭，要先比木頭的什麼？', options: ['長短', '顏色', '味道'], answer: 0 },
    { cue: '一路帶來的藍色緞帶，現在可以怎麼幫忙？', options: ['拿來填滿小溪', '拿來當點心', '綁在星星燈上當提把'], answer: 2 },
    { cue: '星星燈要掛回大樹下。天變暗時，亮起的燈能幫大家做什麼？', options: ['讓小溪變深', '看清楚回家的路', '讓胡蘿蔔變大'], answer: 1 }
  ]
];
