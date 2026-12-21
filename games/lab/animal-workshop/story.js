const story = {
  intro: '洛明，今晚是森林的星光節。每年第一顆星星出來時，大家都會提著小燈，跟著大樹上的星星燈回家。可是剛才一陣風吹過，叮鈴一聲，星星燈不見了！樹枝上只留下一小截藍色緞帶。',
  retry: '再試一次，看看提示。',
  finish: '第一顆星星冒了出來。洛明把星星燈掛回大樹，叮鈴！整條回家的路都亮了。草叢裡亮起一盞、兩盞、好多盞小燈，晚到的朋友終於找到大家。小狐狸問：「明年還一起掛燈嗎？」大家笑著說：「當然！」',
  chapters: [
    {
      name: '小狐狸', style: 'fox-look',
      arrival: '先來組裝小狐狸。牠鼻子靈、眼睛尖，能找到星星燈留下的線索。',
      build: [
        ['耳朵', '橘色', '三角形', 'ears', '綠色', '圓形'],
        ['尾巴', '橘色', '橢圓形', 'tail', '黃色', '三角形']
      ],
      play: '找腳印', rounds: [
        { cue: '找沒有尖角、圓圓像車輪的石頭。點一下，讓小狐狸跳上去！', shape: '圓形', hint: '手指沿著石頭邊邊繞一圈。哪塊石頭沒有尖角？' },
        { cue: '找有三個角的石頭。我們一起數：一、二、三。小狐狸要跳到哪一塊？', shape: '三角形', hint: '看看哪塊石頭像小狐狸的耳朵，有三個尖角。' },
        { cue: '找有四個角、長長像門的石頭。點一下，小狐狸就能跳到對岸！', shape: '長方形', hint: '哪塊石頭像一扇躺著的門，有四個角，兩邊長、兩邊短？' }
      ],
      question: '看看掛在樹枝上的藍色緞帶。下面哪一樣東西和它一樣？',
      answers: ['一片綠葉', '藍色緞帶', '一根小樹枝'], correct: 1,
      solved: '濕泥巴軟軟的，踩過就會留下腳印。這串長長的腳印是小兔子的，一路通到菜園。小狐狸說：「這段緞帶是星星燈的提把，被風吹斷了，燈才會掉下來。」牠把緞帶交給洛明：「好好收著！小兔子剛剛跳過這裡，去問問牠吧。牠的長耳朵，連風裡的鈴聲都聽得見。」'
    },
    {
      name: '小兔子', style: 'rabbit-look',
      arrival: '小兔子正在菜園幫忙收菜。組裝小兔子，再和牠一起把胡蘿蔔放進籃子。',
      build: [
        ['耳朵', '粉紅色', '橢圓形', 'ears', '橘色', '三角形'],
        ['尾巴', '白色', '圓形', 'tail', '粉紅色', '長方形']
      ],
      play: '菜園幫手', rounds: [
        { cue: '小兔子想找橘色、尖尖長長的菜。你看見哪一樣？', choices: ['紅番茄', '胡蘿蔔', '地瓜'], answer: 1 },
        { cue: '籃子裡有一根了。再放一根一樣的，就有兩根。找找看！', choices: ['胡蘿蔔', '樹葉', '小花'], answer: 0 }
      ],
      question: '風一吹，水裡的光就搖搖晃晃。哪一盞燈一動也不動？',
      answers: ['水裡搖晃的光', '天上的星星', '樹根上的燈'], correct: 2,
      solved: '後腳踏地的聲音，能提醒看不到小兔子的朋友。小兔子指著河對岸：「樹根上的亮光沒有動，水裡的亮光卻一直晃。那是倒影！真的星星燈卡在樹根上。」牠帶洛明去找會搭橋的河狸。'
    },
    {
      name: '河狸', style: 'beaver-look',
      arrival: '最後組裝河狸。牠會用木頭搭一座小橋，讓大家到對岸拿星星燈。',
      build: [
        ['耳朵', '棕色', '圓形', 'ears', '白色', '三角形'],
        ['尾巴', '棕色', '橢圓形', 'tail', '黃色', '圓形']
      ],
      play: '河狸搭橋', rounds: [
        { cue: '橋的第一根木頭要橫跨小溪。選最長的木頭。', choices: ['短木頭', '長木頭', '中等木頭'], answer: 1 },
        { cue: '旁邊有個小空隙。選最短的木頭補上。', choices: ['中等木頭', '長木頭', '短木頭'], answer: 2 }
      ],
      question: '河狸還站在岸邊。過橋前，牠怎麼看看木頭會不會搖？',
      answers: ['從岸邊輕輕按木頭', '閉上眼睛跑過去', '先跳進水裡'], correct: 0,
      solved: '緞帶柔軟，可以彎成圈、打個結。河狸踏過穩穩的橋，輕輕拉起樹根上的星星燈。叮鈴，鈴聲又響了！洛明拿出一路帶著的藍色緞帶，替星星燈綁了一個新提把。現在可以帶它回大樹了。'
    },
    {
      name: '松鼠', style: 'squirrel-look', art: 'snow-forest', clueArt: 'snow-forest',
      play: '數橡果', rounds: [
        { cue: '松鼠要找三顆橡果。我們一起數：一、二、三。哪一堆剛好有三顆？', choices: ['兩顆橡果', '三顆橡果', '一顆橡果'], icons: [['home-items/acorn.png', 2], ['home-items/acorn.png', 3], ['home-items/acorn.png', 1]], pictures: ['🌰🌰', '🌰🌰🌰', '🌰'], answer: 1 },
        { cue: '橡果要藏進最大的樹洞。哪一個樹洞最大？', choices: ['小樹洞', '大樹洞', '中樹洞'], icons: [['story-items/tree-hole.png', 1, .7], ['story-items/tree-hole.png', 1, 1.6], ['story-items/tree-hole.png', 1, 1.1]], pictures: ['🕳️', '🕳️', '🕳️'], scales: [.7, 1.6, 1.1], answer: 1 }
      ],
      question: '橡果一顆接一顆，排成一條小路。小路通到哪裡？',
      answers: ['綠綠的竹林', '小樹洞', '小河邊'], correct: 0,
      solved: '松鼠說：「原來橡果被搬走了，一路掉在地上！」牠把紅手套交給洛明：「這隻小手套是誰的呢？我們跟著橡果小路，去竹林問問熊貓吧。」'
    },
    {
      name: '熊貓', style: 'panda-look', art: 'bamboo', clueArt: 'bamboo',
      play: '熊貓吃竹子', rounds: [
        { cue: '竹子、橡果、竹子、橡果……下一個是什麼？', sequence: ['home-items/bamboo.png', 'home-items/acorn.png', 'home-items/bamboo.png', 'home-items/acorn.png'], choices: ['竹子', '橡果', '雪花'], icons: [['home-items/bamboo.png'], ['home-items/acorn.png'], ['story-items/snowflake.png']], pictures: ['🎋', '🌰', '❄️'], answer: 0 },
        { cue: '熊貓肚子好餓，想吃最長的竹子。哪一根最長？', choices: ['短竹子', '長竹子', '中等竹子'], answer: 1 }
      ],
      question: '雪地上的小腳印，往哪裡走？',
      answers: ['往山上走', '往河裡走', '回森林去'], correct: 0,
      solved: '熊貓說：「下雪前，小動物都在找暖暖的地方。」牠指著山上：「山羊最會走山路，請牠帶你們上去吧！」'
    },
    {
      name: '山羊', style: 'goat-look', art: 'snow-peak', clueArt: 'snow-cave',
      play: '山羊爬山', rounds: [
        { cue: '山路滑滑的。找一塊平平的正方形石頭，四邊一樣長，山羊才站得穩！', shapes: ['三角形', '正方形', '圓形'], answer: 1, hint: '哪塊石頭有四個角，每一邊都一樣長？' },
        { cue: '再往上一步！找有三個角、像屋頂的石頭。', shapes: ['圓形', '長方形', '三角形'], answer: 2, hint: '一起數角：一、二、三。' }
      ],
      question: '洞裡傳來咩咩聲。洞裡是誰呢？',
      answers: ['小山羊', '大黑熊', '貓頭鷹'], correct: 0,
      solved: '小山羊探出頭：「我想在初雪的晚上請大家吃點心，就把橡果搬來了。可是我忘了先問松鼠……對不起！」松鼠笑著說：「沒關係，我們一起分享！」洛明把紅手套還給小山羊。'
    },
    {
      name: '貓頭鷹', style: 'owl-look', art: 'night-forest', clueArt: 'night-forest',
      play: '貓頭鷹夜裡找', rounds: [
        { cue: '晚上黑黑的，貓頭鷹的大眼睛看得好清楚。哪一堆剛好有四顆星星？我們一起數：一、二、三、四。', choices: ['三顆星星', '四顆星星', '兩顆星星'], icons: [['story-items/sky-star.png', 3], ['story-items/sky-star.png', 4], ['story-items/sky-star.png', 2]], pictures: ['⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐'], answer: 1 },
        { cue: '貓頭鷹要停在最高的樹上，看得最遠。哪一棵樹最高？', choices: ['中等的樹', '矮矮的樹', '最高的樹'], icons: [['story-items/tree.png', 1, 1.1], ['story-items/tree.png', 1, .7], ['story-items/tree.png', 1, 1.7]], pictures: ['🌲', '🌲', '🌲'], scales: [1.1, .7, 1.7], answer: 2 }
      ],
      question: '那個影子好高好高，脖子長長的。是誰呢？',
      answers: ['長頸鹿', '小兔子', '松鼠'], correct: 0,
      solved: '貓頭鷹說：「我晚上醒著，白天才睡覺，所以只有我看見了！」牠拍拍翅膀：「長頸鹿住在草原上。我們去運動場找牠吧！」'
    },
    {
      name: '長頸鹿', style: 'giraffe-look', art: 'sports-field', clueArt: 'tall-tree',
      play: '長頸鹿跳欄', rounds: [
        { cue: '跳高架是長方形的，有四個角，兩邊長、兩邊短。找一找長方形！', shapes: ['圓形', '長方形', '三角形'], answer: 1, hint: '哪一塊像一扇躺著的門？' },
        { cue: '長頸鹿要跳過兩個欄架。哪一排剛好有兩個？', choices: ['一個欄架', '兩個欄架', '三個欄架'], icons: [['story-items/hurdle.png', 1], ['story-items/hurdle.png', 2], ['story-items/hurdle.png', 3]], pictures: ['🚧', '🚧🚧', '🚧🚧🚧'], answer: 1 }
      ],
      question: '獎牌髒髒的，沾滿了泥巴。要用什麼洗乾淨？',
      answers: ['清清的水', '沙子', '泥巴'], correct: 0,
      solved: '長頸鹿說：「洗九面獎牌，要好多好多水。大象的長鼻子最會噴水了！我們去河邊找大象吧。」'
    },
    {
      name: '大象', style: 'elephant-look', art: 'river-field', clueArt: 'river-field',
      play: '大象噴水', rounds: [
        { cue: '金牌、銀牌、金牌、銀牌……下一面是什麼？', sequence: ['story-items/medal-gold.png', 'story-items/medal-silver.png', 'story-items/medal-gold.png', 'story-items/medal-silver.png'], choices: ['金牌', '銀牌', '銅牌'], icons: [['story-items/medal-gold.png'], ['story-items/medal-silver.png'], ['story-items/medal-bronze.png']], pictures: ['🥇', '🥈', '🥉'], answer: 0 },
        { cue: '大象要吸好多水。哪一桶的水最多？', choices: ['一點點水', '滿滿的水', '半桶水'], icons: [['story-items/bucket-little.png'], ['story-items/bucket-full.png'], ['story-items/bucket-half.png']], pictures: ['💧', '💧💧💧', '💧💧'], answer: 1 }
      ],
      question: '大象用什麼噴水，洗乾淨獎牌？',
      answers: ['長長的鼻子', '大大的耳朵', '短短的尾巴'], correct: 0,
      solved: '長頸鹿伸長脖子，把九面獎牌一面一面拿下來。大象說：「獎牌亮晶晶，大家都到齊了。運動會頒獎囉！」'
    }
  ],
  medalFinish: '九位朋友都有獎牌了！大家一起歡呼：「運動會最好玩！」小狐狸跑過來，也幫洛明掛上一面獎牌：最佳小幫手獎！',
  books: [
    { title: '星星燈不見了', start: 0, end: 3, done: '第一章完成', finishTitle: '星星燈亮了！', finishArt: 'festival' },
    { title: '初雪大準備', start: 3, end: 6, done: '第二個故事完成', finishTitle: '初雪的夜晚，暖暖的！', finishArt: 'snow-cave',
      intro: '洛明，風變冷了，天空灰灰的。森林裡的大家都說：「今晚要下初雪囉！」動物們忙著準備過冬。可是松鼠的橡果倉庫空空的，地上只留下一隻紅色小手套。',
      finish: '雪花一片一片飄下來。大家在山頂的石洞裡，一起分橡果、啃竹子、喝熱熱的湯。小山羊戴著紅手套說：「謝謝大家！」初雪的夜晚，暖暖的。' },
    { title: '動物運動會', start: 6, end: 9, done: '第三個故事完成', finishTitle: '每位朋友都有獎牌！', finishArt: 'podium',
      intro: '洛明，今天是森林的動物運動會！九位動物朋友都要上場，最後每位朋友都能拿到一面獎牌。可是頒獎台上的獎牌盒空空的，只剩一根軟軟的羽毛。',
      finish: '九位朋友排排站在頒獎台上。洛明，請你幫每位朋友掛上獎牌吧！' }
  ]
};

// Which story (book) a chapter belongs to.
function bookOf(index) {
  return story.books.find(book => index >= book.start && index < book.end) || story.books[story.books.length - 1];
}
function buildCue(chapter, index) {
  const [part, color, shape] = chapter.build[index];
  return '找一找' + color + '的' + shape + '，裝上' + chapter.name + '的' + part + '。';
}
