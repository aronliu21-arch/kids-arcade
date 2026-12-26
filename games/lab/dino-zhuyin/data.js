/* Lesson data. To add a symbol: add it to SYM (strokes from the Ministry of Education stroke-order data, 0-100 box),
   its words to WORDS, its sound to art/s-<id>.mp3, then put it in a LAND. The activities read everything from here. */
"use strict";
// id: file key · st: strokes in writing order · pic: [picture, x, y, size] placed on the shape as a memory hook
// line: the memory line (left out = first word, then the sound) ({s}=symbol sound) · yes: words with this sound · no: words without it (left out = worked out from the words he has met)
const SYM = {
  "ㄅ": {id:"b", st:[[[32,10],[15,36],[74,31],[80,37],[62,78],[48,87],[39,80]]], pic:["dad",44,57,34], line:["爸爸躲在裡面!",{w:"dad"},"的",{s:1}], yes:["dad","nose","cup","cabbage"], no:["cat","fish","rabbit","shirt","tiger"], tip:["cup","找一找,家裡的杯子在哪裡?"]},
  "ㄚ": {id:"a", st:[[[17,11],[46,43]],[[77,8],[50,44]],[[49,44],[50,88]]], pic:["bird",48,15,34], line:["像小鳥站的樹枝!嘴巴張大大,",{s:1}], yes:["dad","mom","horse","flower"], no:["nose","dog","ball","fish","chair"], tip:["flower","出去玩的時候,找一朵花!"]},
  "ㄇ": {id:"m", st:[[[12,20],[15,79]],[[19,23],[50,18],[79,17],[82,21],[78,77]]], pic:["cat",47,56,50], line:["像一扇門,貓咪躲在裡面!",{w:"cat"},"的",{s:1}], yes:["mom","cat","horse","bread","bee","cap"], no:["fish","duck","chair","rabbit","nose"], tip:["cap","找一找,你的帽子在哪裡?"]},
  "ㄧ": {id:"i", st:[[[9,51],[85,45]]], pic:["shirt",47,70,44], line:["像一條繩子,上面掛衣服!",{w:"shirt"},"的",{s:1}], yes:["shirt","chair","duck","tooth"], no:["dad","cat","flower","rabbit","cake"], tip:["chair","坐在椅子上,說說看!"]},
  "ㄉ": {id:"d", st:[[[28,10],[14,35],[77,29],[80,33],[70,67],[53,88],[44,80]],[[43,37],[30,64],[16,78]]], pic:["cake",88,76,34], line:["蛋糕來了!",{w:"cake"},"的",{s:1}], yes:["cake","bulb","boy"], no:["fish","cat","horse","shirt","dad"], tip:["bulb","打開房間的燈,再關起來!"]},
  "ㄨ": {id:"u", st:[[[76,12],[55,49],[27,78],[9,85]],[[18,21],[56,50],[87,82]]], pic:["turtle",47,16,38], line:["烏龜爬到上面去了!",{w:"turtle"},"的",{s:1}], yes:["turtle","house","socks"], no:["cake","cat","duck","dad","fish"], tip:["socks","找一雙你最喜歡的襪子!"]},
  "ㄊ": {id:"t", st:[[[12,43],[82,36]],[[50,14],[25,82],[70,73]],[[67,63],[78,81]]], pic:["rabbit",51,60,28], line:["兔子躲在下面!",{w:"rabbit"},"的",{s:1}], yes:["rabbit","candy","sun","peach"], no:["cake","bulb","cat","fish","horse"], tip:["sun","看看窗戶外面,有太陽嗎?"]},
  "ㄋ": {id:"n", st:[[[20,17],[58,9],[64,11],[44,40],[73,36],[76,39],[64,70],[47,87],[36,81]]], pic:["milk",24,60,34], line:["我要喝牛奶!",{w:"milk"},"的",{s:1}], yes:["milk","cow","bird","grandma"], no:["tiger","pear","candle","cat","sun"], tip:["milk","喝牛奶的時候,說說看!"]},
  "ㄌ": {id:"l", st:[[[24,11],[15,35],[77,29],[81,32],[74,64],[61,86],[56,88],[48,82]],[[55,9],[45,41],[32,67],[16,82]]], pic:["tiger",90,80,36], line:["老虎來了!",{w:"tiger"},"的",{s:1}], yes:["tiger","dragon","candle","pear"], no:["milk","cow","bird","cake","sun"], tip:["dragon","學恐龍走路,說說看!"]},
  "ㄩ": {id:"v", st:[[[12,19],[11,80],[79,72]],[[82,13],[85,78],[77,74]]], pic:["fish",47,45,46], line:["像魚缸,小魚在裡面游!",{w:"fish"},"的",{s:1}], yes:["fish","rain","umbrella","moon"], no:["shirt","chair","socks","cat","turtle"], tip:["umbrella","找一找,家裡的雨傘在哪裡?"]},
  "ㄍ": {"id":"g","st":[[[36,9],[13,49],[37,85]],[[79,9],[56,48],[79,85]]],"pic":["dog",84,48,38],"yes":["dog","drum","dove","ghost"],"tip":["drum","用手拍拍肚子,咚咚咚,像打鼓!"]},
  "ㄜ": {"id":"e","st":[[[13,31],[83,24]],[[50,9],[50,47],[35,50],[24,58],[22,72],[30,83],[44,87],[66,85],[78,78]]],"pic":["goose",84,52,38],"yes":["goose","snake","carx","dove"],"tip":["carx","出門的時候,數一數車子!"]},
  "ㄏ": {"id":"h","st":[[[27,20],[83,16]],[[28,24],[25,58],[17,77],[10,81]]],"pic":["flower",84,84,38],"yes":["flower","monkey","fire","hippo"],"tip":["monkey","學猴子抓抓頭!"]},
  "ㄠ": {"id":"ao","st":[[[48,10],[17,41],[41,53]],[[71,28],[17,83],[20,86],[72,77]],[[68,64],[80,87]]],"pic":["cat",84,48,38],"yes":["cat","bird","cap","strawberry","peach"],"tip":["bird","看看窗外,有小鳥嗎?"]},
  "ㄎ": {"id":"k","st":[[[11,17],[45,13],[83,12]],[[39,20],[28,41],[64,39],[69,43],[64,67],[51,85],[42,80]]],"pic":["rex",16,68,38],"yes":["rex","cry","pants","chopsticks","peacock"],"tip":["pants","摸一摸你的褲子!"]},
  "ㄛ": {"id":"o","st":[[[12,17],[84,10]],[[52,21],[52,40],[36,42],[24,51],[21,64],[30,80],[50,86],[67,82],[80,73]]],"pic":["carrot",84,40,38],"yes":["carrot","apple","camel","fire","pot"],"tip":["apple","吃水果的時候,找一找蘋果!"]},
  "ㄆ": {"id":"p","st":[[[38,11],[24,33],[71,27],[75,31],[49,65],[19,84]],[[27,49],[79,79]]],"pic":["apple",84,56,38],"yes":["apple","grapes","crab","run"],"tip":["run","跟爸爸媽媽比賽跑步!"]},
  "ㄈ": {"id":"f","st":[[[12,20],[78,16]],[[15,26],[17,75],[23,81],[81,80]]],"pic":["plane",84,48,38],"yes":["plane","rice","home","wind"],"tip":["rice","吃飯的時候,說說看!"]},
  "ㄞ": {"id":"ai","st":[[[13,13],[83,7]],[[16,27],[12,48],[75,39],[79,43],[75,70],[63,87]],[[48,16],[42,51],[25,78],[16,85]]],"pic":["sun",44,84,33],"yes":["sun","milk","sea","chopsticks"],"tip":["chopsticks","找一找,筷子在哪裡?"]},
  "ㄢ": {"id":"an","st":[[[18,13],[70,7],[57,31]],[[26,22],[18,50],[70,43],[79,46],[55,88]]],"pic":["hill",20,84,38],"yes":["hill","bowl","boat","umbrella","cake"],"tip":["bowl","找一找,你的碗在哪裡?"]},
  "ㄐ": {"id":"j","st":[[[24,12],[24,60],[30,64],[67,51]],[[70,8],[71,87]]],"pic":["chicken",16,84,38],"yes":["chicken","orange","foot","sister","plane"],"tip":["foot","動一動你的小腳!"]},
  "ㄑ": {"id":"q","st":[[[66,8],[24,50],[70,86]]],"pic":["ball",84,48,38],"yes":["ball","frog","pencil","auto","coin"],"tip":["pencil","拿一支鉛筆,畫一畫!"]},
  "ㄒ": {"id":"x","st":[[[11,16],[83,12]],[[48,19],[48,83]]],"pic":["bear",84,48,38],"yes":["bear","stars","melon","shoe","shrimp"],"tip":["stars","晚上找一找星星!"]},
  "ㄟ": {"id":"ei","st":[[[9,18],[31,12],[38,35],[58,67],[76,83],[96,87]]],"pic":["cup",84,16,38],"yes":["cup","plane","strawberry","babygirl"],"tip":["strawberry","草莓是什麼顏色?"]},
  "ㄝ": {"id":"eh","st":[[[8,46],[86,38]],[[66,11],[63,64]],[[25,15],[27,69],[32,84],[40,87],[77,85]]],"pic":["shoe",84,64,36],"yes":["shoe","sister","butterfly","leaf","moon"],"tip":["leaf","出去玩,撿一片葉子!"]},
  "ㄕ": {"id":"sh","st":[[[29,14],[80,10],[77,32]],[[33,42],[77,36]],[[31,41],[26,72],[14,88]]],"pic":["lion",84,84,38],"yes":["lion","tree","palmhand","snake","book","water"],"tip":["book","找一本書,請爸爸媽媽唸!"]},
  "ㄓ": {"id":"zh","st":[[[16,21],[18,55],[22,58],[72,53]],[[77,21],[72,49]],[[45,9],[45,78]],[[12,86],[46,82],[82,81]]],"pic":["pig",84,64,28],"yes":["pig","spider","octopus","clock"],"tip":["clock","家裡的時鐘在哪裡?"]},
  "ㄔ": {"id":"ch","st":[[[61,7],[41,30],[30,37]],[[69,30],[37,58],[26,63]],[[55,52],[54,89]]],"pic":["carx",84,84,38],"yes":["carx","boat","eat","window","worm"],"tip":["window","找一找窗戶在哪裡!"]},
  "ㄖ": {"id":"r","st":[[[18,13],[18,83]],[[23,12],[77,8],[76,85],[70,85]],[[36,36],[53,54]],[[19,87],[66,84]]],"pic":["meat",56,28,31],"yes":["meat","hot","person"],"tip":["hot","摸摸看,洗澡水熱不熱?"]},
  "ㄡ": {"id":"ou","st":[[[19,14],[73,8],[74,14],[49,56],[12,83]],[[22,32],[87,82]]],"pic":["dog",84,48,38],"yes":["dog","monkey","palmhand","meat"],"tip":["palmhand","拍拍你的小手!"]},
  "ㄗ": {"id":"z","st":[[[15,14],[78,9],[80,13],[71,50],[62,57],[54,52]],[[37,20],[37,86]]],"pic":["mouth",84,84,38],"yes":["mouth","walk","soccer","gem"],"tip":["mouth","嘴巴在哪裡?指一指!"]},
  "ㄘ": {"id":"c","st":[[[12,33],[82,26]],[[43,8],[35,56],[68,52],[73,54],[65,75],[49,90]]],"pic":["strawberry",16,84,38],"yes":["strawberry","rainbow","veg","grass"],"tip":["veg","今天吃了什麼菜?"]},
  "ㄙ": {"id":"s","st":[[[50,11],[12,80],[14,83],[78,73]],[[75,59],[87,86]]],"pic":["three",84,24,38],"yes":["three","four","squirrel","umbrella"],"tip":["three","數到三:一、二、三!"]},
  "ㄣ": {"id":"en","st":[[[14,9],[11,45],[82,37],[83,42],[68,70],[52,87]]],"pic":["gate",16,84,38],"yes":["gate","person","needle","forest"],"tip":["gate","去敲敲門,叩叩叩!"]},
  "ㄤ": {"id":"ang","st":[[[18,42],[79,34]],[[48,8],[44,44],[26,75],[9,88]],[[54,44],[51,83],[55,88],[85,87]]],"pic":["candy",84,60,38],"yes":["candy","sheep","banana","crab","bed"],"tip":["bed","跳上你的小床!"]},
  "ㄥ": {"id":"eng","st":[[[47,14],[9,82],[11,83],[82,78]]],"pic":["bulb",84,36,38],"yes":["bulb","bee","wind","cold","stars"],"tip":["bulb","開燈,關燈,說說看!"]},
  "ㄦ": {"id":"er","st":[[[30,13],[31,34],[26,64],[9,86]],[[57,12],[55,77],[60,85],[86,82]]],"pic":["ear",84,52,38],"yes":["ear","two","phones"],"tip":["ear","摸一摸你的耳朵!"]}
};
const WORDS = { // [character+zhuyin, English]
  dad:["爸ㄅㄚˋ 爸˙ㄅㄚ","dad"],nose:["鼻ㄅㄧˊ 子˙ㄗ","nose"],cup:["杯ㄅㄟ 子˙ㄗ","cup"],cabbage:["白ㄅㄞˊ 菜ㄘㄞˋ","cabbage"],mom:["媽ㄇㄚ 媽˙ㄇㄚ","mom"],
  horse:["馬ㄇㄚˇ","horse"],flower:["花ㄏㄨㄚ","flower"],cat:["貓ㄇㄠ","cat"],bread:["麵ㄇㄧㄢˋ 包ㄅㄠ","bread"],bee:["蜜ㄇㄧˋ 蜂ㄈㄥ","bee"],cap:["帽ㄇㄠˋ 子˙ㄗ","cap"],
  shirt:["衣ㄧ 服ㄈㄨˊ","clothes"],chair:["椅ㄧˇ 子˙ㄗ","chair"],duck:["鴨ㄧㄚ 子˙ㄗ","duck"],tooth:["牙ㄧㄚˊ","tooth"],cake:["蛋ㄉㄢˋ 糕ㄍㄠ","cake"],bulb:["燈ㄉㄥ","light"],
  boy:["弟ㄉㄧˋ 弟˙ㄉㄧ","little brother"],turtle:["烏ㄨ 龜ㄍㄨㄟ","turtle"],house:["屋ㄨ 子˙ㄗ","house"],socks:["襪ㄨㄚˋ 子˙ㄗ","socks"],rabbit:["兔ㄊㄨˋ 子˙ㄗ","rabbit"],
  candy:["糖ㄊㄤˊ","candy"],sun:["太ㄊㄞˋ 陽ㄧㄤˊ","sun"],peach:["桃ㄊㄠˊ","peach"],milk:["牛ㄋㄧㄡˊ 奶ㄋㄞˇ","milk"],cow:["牛ㄋㄧㄡˊ","cow"],bird:["鳥ㄋㄧㄠˇ","bird"],
  grandma:["奶ㄋㄞˇ 奶˙ㄋㄞ","grandma"],tiger:["老ㄌㄠˇ 虎ㄏㄨˇ","tiger"],dragon:["龍ㄌㄨㄥˊ","dragon"],candle:["蠟ㄌㄚˋ 燭ㄓㄨˊ","candle"],pear:["梨ㄌㄧˊ","pear"],
  fish:["魚ㄩˊ","fish"],rain:["雨ㄩˇ","rain"],umbrella:["雨ㄩˇ 傘ㄙㄢˇ","umbrella"],moon:["月ㄩㄝˋ 亮ㄌㄧㄤˋ","moon"],ball:["球ㄑㄧㄡˊ","ball"],dog:["狗ㄍㄡˇ","dog"],
  // from v2.0
  drum:["鼓ㄍㄨˇ","drum"],dove:["鴿ㄍㄜ 子˙ㄗ","dove"],ghost:["鬼ㄍㄨㄟˇ","ghost"],brother:["哥ㄍㄜ 哥˙ㄍㄜ","big brother"],goose:["鵝ㄜˊ","goose"],
  carx:["車ㄔㄜ","car"],snake:["蛇ㄕㄜˊ","snake"],monkey:["猴ㄏㄡˊ 子˙ㄗ","monkey"],hippo:["河ㄏㄜˊ 馬ㄇㄚˇ","hippo"],fire:["火ㄏㄨㄛˇ","fire"],
  sea:["海ㄏㄞˇ","sea"],strawberry:["草ㄘㄠˇ 莓ㄇㄟˊ","strawberry"],rex:["恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ","dinosaur"],cry:["哭ㄎㄨ","cry"],pants:["褲ㄎㄨˋ 子˙ㄗ","pants"],
  chopsticks:["筷ㄎㄨㄞˋ 子˙ㄗ","chopsticks"],peacock:["孔ㄎㄨㄥˇ 雀ㄑㄩㄝˋ","peacock"],carrot:["蘿ㄌㄨㄛˊ 蔔˙ㄅㄛ","carrot"],apple:["蘋ㄆㄧㄥˊ 果ㄍㄨㄛˇ","apple"],pot:["鍋ㄍㄨㄛ","pot"],
  camel:["駱ㄌㄨㄛˋ 駝ㄊㄨㄛˊ","camel"],grapes:["葡ㄆㄨˊ 萄ㄊㄠˊ","grapes"],crab:["螃ㄆㄤˊ 蟹ㄒㄧㄝˋ","crab"],run:["跑ㄆㄠˇ","run"],plane:["飛ㄈㄟ 機ㄐㄧ","airplane"],
  rice:["飯ㄈㄢˋ","rice"],home:["房ㄈㄤˊ 子˙ㄗ","house"],wind:["風ㄈㄥ","wind"],hill:["山ㄕㄢ","mountain"],bowl:["碗ㄨㄢˇ","bowl"],
  chicken:["雞ㄐㄧ","chicken"],foot:["腳ㄐㄧㄠˇ","foot"],orange:["橘ㄐㄩˊ 子˙ㄗ","tangerine"],sister:["姐ㄐㄧㄝˇ 姐˙ㄐㄧㄝ","big sister"],frog:["青ㄑㄧㄥ 蛙ㄨㄚ","frog"],
  pencil:["鉛ㄑㄧㄢ 筆ㄅㄧˇ","pencil"],coin:["錢ㄑㄧㄢˊ","money"],auto:["汽ㄑㄧˋ 車ㄔㄜ","car"],bear:["熊ㄒㄩㄥˊ","bear"],stars:["星ㄒㄧㄥ 星˙ㄒㄧㄥ","star"],
  melon:["西ㄒㄧ 瓜ㄍㄨㄚ","watermelon"],shoe:["鞋ㄒㄧㄝˊ","shoe"],shrimp:["蝦ㄒㄧㄚ","shrimp"],babygirl:["妹ㄇㄟˋ 妹˙ㄇㄟ","little sister"],butterfly:["蝴ㄏㄨˊ 蝶ㄉㄧㄝˊ","butterfly"],
  leaf:["葉ㄧㄝˋ 子˙ㄗ","leaf"],lion:["獅ㄕ 子˙ㄗ","lion"],tree:["樹ㄕㄨˋ","tree"],palmhand:["手ㄕㄡˇ","hand"],book:["書ㄕㄨ","book"],
  water:["水ㄕㄨㄟˇ","water"],pig:["豬ㄓㄨ","pig"],spider:["蜘ㄓ 蛛ㄓㄨ","spider"],octopus:["章ㄓㄤ 魚ㄩˊ","octopus"],clock:["鐘ㄓㄨㄥ","clock"],
  boat:["船ㄔㄨㄢˊ","boat"],eat:["吃ㄔ","eat"],window:["窗ㄔㄨㄤ","window"],worm:["蟲ㄔㄨㄥˊ","bug"],meat:["肉ㄖㄡˋ","meat"],
  hot:["熱ㄖㄜˋ","hot"],person:["人ㄖㄣˊ","person"],mouth:["嘴ㄗㄨㄟˇ 巴˙ㄅㄚ","mouth"],walk:["走ㄗㄡˇ","walk"],soccer:["足ㄗㄨˊ 球ㄑㄧㄡˊ","soccer ball"],
  gem:["鑽ㄗㄨㄢˋ 石ㄕˊ","diamond"],rainbow:["彩ㄘㄞˇ 虹ㄏㄨㄥˊ","rainbow"],veg:["菜ㄘㄞˋ","vegetables"],grass:["草ㄘㄠˇ","grass"],four:["四ㄙˋ","four"],
  three:["三ㄙㄢ","three"],squirrel:["松ㄙㄨㄥ 鼠ㄕㄨˇ","squirrel"],gate:["門ㄇㄣˊ","door"],needle:["針ㄓㄣ","needle"],forest:["森ㄙㄣ 林ㄌㄧㄣˊ","forest"],
  sheep:["羊ㄧㄤˊ","sheep"],banana:["香ㄒㄧㄤ 蕉ㄐㄧㄠ","banana"],bed:["床ㄔㄨㄤˊ","bed"],cold:["冷ㄌㄥˇ","cold"],ear:["耳ㄦˇ 朵˙ㄉㄨㄛ","ear"],
  two:["二ㄦˋ","two"],phones:["耳ㄦˇ 機ㄐㄧ","headphones"],ma1:["媽ㄇㄚ","mom"],ma4:["罵ㄇㄚˋ","scold"],ba4:["爸ㄅㄚˋ","dad"],
  mi3:["米ㄇㄧˇ","rice"],mi4:["蜜ㄇㄧˋ","honey"],bi2:["鼻ㄅㄧˊ","nose"],ya1:["鴨ㄧㄚ","duck"],egg1:["蛋ㄉㄢˋ","egg"]
};
/* Each land: eggs, then a blending game, tone stops and a story. blend: [symbols, syllable file, character, picture, wrong last piece] */
const LANDS = [
  {"zh":"蛋ㄉㄢˋ 蛋ㄉㄢˋ 草ㄘㄠˇ 原ㄩㄢˊ","en":"Egg Meadow","bg":"grass","eggs":["ㄅ","ㄚ","ㄇ","ㄧ","ㄉ"],"game":"train","blend":[["ㄅㄚ","ba4","爸ㄅㄚˋ","dad",""],["ㄇㄚ","ma1","媽ㄇㄚ","mom",""],["ㄅㄧ","bi2","鼻ㄅㄧˊ","nose","ㄚ"],["ㄉㄧ","di4","弟ㄉㄧˋ","boy","ㄚ"]]},
  {"zh":"沙ㄕㄚ 灘ㄊㄢ","en":"Sunny Beach","bg":"sand","eggs":["ㄨ","ㄊ","ㄋ","ㄌ","ㄩ"],"game":"train","blend":[["ㄊㄨ","tu4","兔ㄊㄨˋ","rabbit",""],["ㄌㄧ","li2","梨ㄌㄧˊ","pear",""],["ㄇㄚ","ma3","馬ㄇㄚˇ","horse","ㄧ"],["ㄋㄩ","nv3","女ㄋㄩˇ","mom","ㄚ"]]},
  {"zh":"大ㄉㄚˋ 森ㄙㄣ 林ㄌㄧㄣˊ","en":"Big Forest","bg":"forest","eggs":["ㄍ","ㄜ","ㄏ","ㄠ","ㄎ"],"game":"pot","blend":[["ㄇㄠ","mao1","貓ㄇㄠ","cat",""],["ㄍㄨ","gu3","鼓ㄍㄨˇ","drum","ㄠ"],["ㄊㄠ","tao2","桃ㄊㄠˊ","peach","ㄜ"],["ㄎㄨ","ku1","哭ㄎㄨ","cry","ㄚ"]]},
  {"zh":"大ㄉㄚˋ 海ㄏㄞˇ","en":"Blue Sea","bg":"sea","eggs":["ㄛ","ㄆ","ㄈ","ㄞ","ㄢ"],"game":"train","blend":[["ㄈㄢ","fan4","飯ㄈㄢˋ","rice",""],["ㄏㄞ","hai3","海ㄏㄞˇ","sea","ㄜ"],["ㄨㄢ","wan3","碗ㄨㄢˇ","bowl","ㄛ"],["ㄏㄨㄛ","huo3","火ㄏㄨㄛˇ","fire","ㄞ"]]},
  {"zh":"彩ㄘㄞˇ 虹ㄏㄨㄥˊ 天ㄊㄧㄢ 空ㄎㄨㄥ","en":"Rainbow Sky","bg":"sky","eggs":["ㄐ","ㄑ","ㄒ","ㄟ","ㄝ"],"game":"pot","blend":[["ㄐㄧ","ji1","雞ㄐㄧ","chicken",""],["ㄈㄟ","fei1","飛ㄈㄟ","plane","ㄠ"],["ㄒㄧㄝ","xie2","鞋ㄒㄧㄝˊ","shoe","ㄚ"],["ㄐㄧㄠ","jiao3","腳ㄐㄧㄠˇ","foot","ㄝ"]]},
  {"zh":"火ㄏㄨㄛˇ 山ㄕㄢ","en":"Volcano Land","bg":"cave","eggs":["ㄕ","ㄓ","ㄔ","ㄖ","ㄡ"],"game":"train","blend":[["ㄓㄨ","zhu1","豬ㄓㄨ","pig",""],["ㄔㄜ","che1","車ㄔㄜ","carx","ㄡ"],["ㄍㄡ","gou3","狗ㄍㄡˇ","dog","ㄞ"],["ㄕㄨ","shu4","樹ㄕㄨˋ","tree","ㄜ"]]},
  {"zh":"下ㄒㄧㄚˋ 雪ㄒㄩㄝˇ 了˙ㄌㄜ","en":"Snow Land","bg":"snow","eggs":["ㄗ","ㄘ","ㄙ","ㄣ","ㄤ"],"game":"pot","blend":[["ㄇㄣ","men2","門ㄇㄣˊ","gate",""],["ㄘㄠ","cao3","草ㄘㄠˇ","grass","ㄣ"],["ㄊㄤ","tang2","糖ㄊㄤˊ","candy","ㄡ"],["ㄧㄤ","yang2","羊ㄧㄤˊ","sheep","ㄣ"]]},
  {"zh":"星ㄒㄧㄥ 星˙ㄒㄧㄥ 夜ㄧㄝˋ 晚ㄨㄢˇ","en":"Starry Night","bg":"night","eggs":["ㄥ","ㄦ"],"game":"train","blend":[["ㄉㄥ","deng1","燈ㄉㄥ","bulb",""],["ㄒㄧㄥ","xing1","星ㄒㄧㄥ","stars","ㄠ"],["ㄌㄨㄥ","long2","龍ㄌㄨㄥˊ","rex","ㄛ"],["ㄒㄩㄥ","xiong2","熊ㄒㄩㄥˊ","bear","ㄝ"]]}
];
/* Tone stops. land: comes after that land's blending game · ride: tones to slide on · words: single-syllable words for listening and tone hats (stop 3 uses doubled words for the light tone) */
const TSTOPS = [
  {"land":0,"ride":[1,4],"words":["ma1","ya1","ba4","mi4","egg1"]},
  {"land":0,"ride":[2,3],"words":["tooth","bi2","horse","mi3","fish","rain"]},
  {"land":1,"ride":[5],"words":["dad","mom","boy","grandma"]},
  {"land":3,"ride":[1,2,3,4],"words":["cat","peach","drum","rice","flower","fire","sea","bowl"]},
  {"land":5,"ride":[1,2,3,4],"words":["pig","carx","tree","dog","palmhand","meat","chicken","boat"]},
  {"land":7,"ride":[1,2,3,4],"words":["bulb","bear","sheep","gate","candy","grass","four","cold"]}
];
/* Stories: one per land, written only with zhuyin learned by then (checked by hand and by script).
   page: t = sentence · bg = scenery · cast = {name:[picture,x,y,size,flip]} in % of the scene · act:
   tap [who] · drag [who,to] · rub [who] · fill [index of the missing word, wrong word] · after = little animation that plays when it is done */
const STORIES = [
  {"zh":"大ㄉㄚˋ 鴨ㄧㄚ 大ㄉㄚˋ 馬ㄇㄚˇ","en":"Big Duck, Big Horse","bg":"grass","pic":"ya1","pages":[
    {"t":"馬ㄇㄚˇ 。 大ㄉㄚˋ 馬ㄇㄚˇ !","cast":{"h":["horse",50,60,52]},"act":["tap","h"],"after":"h:jump"},
    {"t":"鴨ㄧㄚ 。 大ㄉㄚˋ 鴨ㄧㄚ !","cast":{"d":["ya1",50,62,48]},"act":["tap","d"],"after":"d:spin"},
    {"t":"大ㄉㄚˋ 鴨ㄧㄚ 壓ㄧㄚ 大ㄉㄚˋ 馬ㄇㄚˇ !","cast":{"h":["horse",60,66,46],"d":["ya1",22,34,34]},"act":["drag","d","h",-2,-26],"after":"h:squash d:hop"},
    {"t":"滴ㄉㄧ 、 滴ㄉㄧ 、 滴ㄉㄧ !","cast":{"c":["rain",50,20,40],"h":["horse",64,70,36],"d":["ya1",28,74,28]},"act":["tap","c"],"after":"c:rain h:shake d:hop"},
    {"t":"大ㄉㄚˋ 馬ㄇㄚˇ ! 大ㄉㄚˋ 鴨ㄧㄚ !","cast":{"h":["horse",30,62,40],"d":["ya1",72,66,34]},"act":["fill",4,"馬ㄇㄚˇ"],"after":"d:spin h:jump"}]},
  {"zh":"拉ㄌㄚ ! 拉ㄌㄚ ! 拉ㄌㄚ !","en":"Pull! Pull! Pull!","bg":"sea","pic":"fish","pages":[
    {"t":"弟ㄉㄧˋ 弟˙ㄉㄧ 拉ㄌㄚ 大ㄉㄚˋ 魚ㄩˊ 。","cast":{"f":["fish",14,68,30],"b":["boy",70,40,24]},"act":["drag","b","f",22,-6],"after":"b:pull f:shake"},
    {"t":"爸ㄅㄚˋ 爸˙ㄅㄚ 拉ㄌㄚ 弟ㄉㄧˋ 弟˙ㄉㄧ 。","cast":{"f":["fish",14,68,30],"b":["boy",36,62,22],"p":["dad",80,30,24]},"act":["drag","p","b",20,0],"after":"p:pull b:pull f:shake"},
    {"t":"媽ㄇㄚ 媽˙ㄇㄚ 拉ㄌㄚ 爸ㄅㄚˋ 爸˙ㄅㄚ 。","cast":{"f":["fish",14,68,30],"b":["boy",34,62,20],"p":["dad",52,62,22],"m":["mom",84,28,24]},"act":["drag","m","p",19,0],"after":"m:pull p:pull b:pull f:shake"},
    {"t":"兔ㄊㄨˋ 兔ㄊㄨˋ 拉ㄌㄚ 媽ㄇㄚ 媽˙ㄇㄚ 。","cast":{"f":["fish",13,68,28],"b":["boy",31,62,18],"p":["dad",47,62,20],"m":["mom",64,62,20],"r":["rabbit",84,26,20]},"act":["fill",2,"踢ㄊㄧ"],"after":"r:go80,64 m:pull p:pull b:pull f:shake"},
    {"t":"哇ㄨㄚ ! 大ㄉㄚˋ 魚ㄩˊ !","cast":{"f":["fish",50,72,40],"b":["boy",14,40,18],"p":["dad",86,40,18],"m":["mom",70,24,18],"r":["rabbit",30,24,18]},"act":["drag","f","f",0,-34],"after":"f:spin b:hop p:hop m:hop r:hop"}]},
  {"zh":"老ㄌㄠˇ 虎ㄏㄨˇ 哭ㄎㄨ 了˙ㄌㄜ","en":"Tiger Is Crying","bg":"forest","pic":"tiger","pages":[
    {"t":"老ㄌㄠˇ 虎ㄏㄨˇ 哭ㄎㄨ 了˙ㄌㄜ 。 哇ㄨㄚ !","cast":
    {"t":["tiger",50,60,50],"w":["water",34,54,12],"w2":["water",62,58,12]},"act":["tap","w"],"after":"w:drop w2:drop t:shake"},
    {"t":"貓ㄇㄠ 拿ㄋㄚˊ 花ㄏㄨㄚ 。 老ㄌㄠˇ 虎ㄏㄨˇ 哭ㄎㄨ 。","cast":
    {"t":["tiger",66,58,46],"c":["cat",18,30,24],"f":["flower",26,72,20]},"act":["drag","f","t",-24,4],"after":"c:hop t:shake"},
    {"t":"鳥ㄋㄧㄠˇ 拿ㄋㄚˊ 桃ㄊㄠˊ 。 老ㄌㄠˇ 虎ㄏㄨˇ 哭ㄎㄨ !","cast":
    {"t":["tiger",66,58,46],"c":["bird",18,28,22],"f":["peach",26,72,20]},"act":["drag","f","t",-24,4],"after":"c:hop t:shake"},
    {"t":"媽ㄇㄚ 媽˙ㄇㄚ 抱ㄅㄠˋ 老ㄌㄠˇ 虎ㄏㄨˇ 。","cast":
    {"t":["tiger",66,60,46],"m":["mom",20,44,32]},"act":["drag","m","t",-22,-2],"after":"m:hug t:heart"},
    {"t":"老ㄌㄠˇ 虎ㄏㄨˇ 好ㄏㄠˇ 了˙ㄌㄜ !","cast":
    {"t":["tiger",50,58,50],"m":["mom",86,34,20],"c":["cat",14,34,20],"b":["bird",80,80,16]},"act":["fill",2,"哭ㄎㄨ"],"after":"t:spin m:hop c:hop b:hop"},
    {"t":"哈ㄏㄚ ! 哈ㄏㄚ ! 哈ㄏㄚ !","cast":
    {"t":["tiger",50,56,50],"c":["cat",18,72,24],"b":["bird",84,34,20]},"act":["tap","t"],"after":"t:jump c:spin b:spin"}]},
  {"zh":"躲ㄉㄨㄛˇ 貓ㄇㄠ 貓ㄇㄠ","en":"Hide and Seek","bg":"grass","pic":"bush","pages":[
    {"t":"來ㄌㄞˊ 躲ㄉㄨㄛˇ 貓ㄇㄠ 貓ㄇㄠ !","cast":{"c":["cat",22,62,28],"r":["rabbit",50,66,26],"t":["tiger",80,60,30]},"act":["tap","t"],"after":"c:hop r:hop t:hop"},
    {"t":"貓ㄇㄠ 躲ㄉㄨㄛˇ 好ㄏㄠˇ 了˙ㄌㄜ 。 你ㄋㄧˇ 看ㄎㄢˋ !","cast":{"c":["cat",50,60,24],"b":["bush",50,64,46]},"act":["drag","b","b",34,0],"after":"c:jump"},
    {"t":"兔ㄊㄨˋ 兔ㄊㄨˋ 躲ㄉㄨㄛˇ 好ㄏㄠˇ 了˙ㄌㄜ 。 你ㄋㄧˇ 看ㄎㄢˋ !","cast":{"c":["rabbit",46,58,24],"b":["home",46,60,50]},"act":["drag","b","b",38,0],"after":"c:jump"},
    {"t":"大ㄉㄚˋ 老ㄌㄠˇ 虎ㄏㄨˇ 躲ㄉㄨㄛˇ 好ㄏㄠˇ 了˙ㄌㄜ ?","cast":
    {"t":["tiger",50,58,56],"b":["flower",50,68,14]},"act":["tap","t"],"after":"t:shake b:hop"},
    {"t":"哈ㄏㄚ 哈ㄏㄚ ! 我ㄨㄛˇ 看ㄎㄢˋ 到ㄉㄠˋ 你ㄋㄧˇ 了˙ㄌㄜ !","cast":
    {"t":["tiger",62,58,46],"c":["cat",16,70,22],"r":["rabbit",28,42,22]},"act":["fill",4,"跑ㄆㄠˇ"],"after":"t:jump c:hop r:hop"},
    {"t":"我ㄨㄛˇ 愛ㄞˋ 躲ㄉㄨㄛˇ 貓ㄇㄠ 貓ㄇㄠ !","cast":{"c":["cat",22,62,28],"r":["rabbit",50,66,26],"t":["tiger",80,60,30]},"act":["tap","c"],"after":"c:spin r:spin t:spin"}]},
  {"zh":"小ㄒㄧㄠˇ 雞ㄐㄧ 學ㄒㄩㄝˊ 飛ㄈㄟ","en":"Little Chick Learns to Fly","bg":"sky","pic":"chick","pages":[
    {"t":"小ㄒㄧㄠˇ 雞ㄐㄧ 要ㄧㄠˋ 飛ㄈㄟ 。","cast":{"c":["chick",50,74,30]},"act":["tap","c"],"after":"c:jump"},
    {"t":"小ㄒㄧㄠˇ 雞ㄐㄧ 飛ㄈㄟ 不ㄅㄨˋ 高ㄍㄠ 。","cast":{"c":["chick",50,78,30],"h":["hill",84,72,34]},"act":["fill",2,"黑ㄏㄟ"],"after":"c:jump h:shake"},
    {"t":"蝴ㄏㄨˊ 蝶ㄉㄧㄝˊ 飛ㄈㄟ 來ㄌㄞˊ 了˙ㄌㄜ 。","cast":{"c":["chick",62,74,28],"b":["butterfly",18,22,26]},"act":["drag","b","c",0,-26],"after":"b:hop c:hop"},
    {"t":"飛ㄈㄟ 起ㄑㄧˇ 來ㄌㄞˊ 了˙ㄌㄜ ! 好ㄏㄠˇ 高ㄍㄠ !","cast":{"k":["cloud",76,22,30],"c":["chick",36,74,26],"b":["butterfly",36,52,22]},"act":["drag","c","k",0,-2],"after":"c:spin b:go60,24 k:hop"},
    {"t":"謝ㄒㄧㄝˋ 謝˙ㄒㄧㄝ 蝴ㄏㄨˊ 蝶ㄉㄧㄝˊ !","cast":{"c":["chick",34,62,32],"b":["butterfly",72,46,32]},"act":["drag","c","b",-20,6],"after":"c:heart b:spin"}]},
  {"zh":"誰ㄕㄟˊ 吃ㄔ 了˙ㄌㄜ 西ㄒㄧ 瓜ㄍㄨㄚ ?","en":"Who Ate the Watermelon?","bg":"forest","pic":"melon","pages":[
    {"t":"小ㄒㄧㄠˇ 猴ㄏㄡˊ 找ㄓㄠˇ 西ㄒㄧ 瓜ㄍㄨㄚ 。","cast":{"m":["monkey",34,58,42],"t":["tree",82,50,46]},"act":["tap","t"],"after":"t:shake m:shake"},
    {"t":"誰ㄕㄟˊ 吃ㄔ 了˙ㄌㄜ 我ㄨㄛˇ 的˙ㄉㄜ 西ㄒㄧ 瓜ㄍㄨㄚ ?","cast":{"m":["monkey",50,58,48]},"act":["fill",1,"找ㄓㄠˇ"],"after":"m:jump"},
    {"t":"是ㄕˋ 狗ㄍㄡˇ ? 不ㄅㄨˊ 是ㄕˋ ! 狗ㄍㄡˇ 愛ㄞˋ 吃ㄔ 肉ㄖㄡˋ 。","cast":{"d":["dog",66,58,44],"f":["meat",20,72,24]},"act":["drag","f","d",0,18],"after":"f:eat d:hop"},
    {"t":"是ㄕˋ 雞ㄐㄧ ? 不ㄅㄨˊ 是ㄕˋ ! 雞ㄐㄧ 愛ㄞˋ 喝ㄏㄜ 水ㄕㄨㄟˇ 。","cast":{"d":["chicken",66,58,44],"f":["water",20,72,22]},"act":["drag","f","d",-16,6],"after":"f:eat d:hop"},
    {"t":"是ㄕˋ 豬ㄓㄨ ! 豬ㄓㄨ 笑ㄒㄧㄠˋ 了˙ㄌㄜ 。","cast":{"p":["pig",52,58,48],"x":["melon",52,80,20],"t":["bush",52,62,58]},"act":["drag","t","t",40,0],"after":"p:jump x:hop"},
    {"t":"來ㄌㄞˊ ! 都ㄉㄡ 來ㄌㄞˊ 吃ㄔ 西ㄒㄧ 瓜ㄍㄨㄚ !","cast":{"x":["melon",50,52,36],"m":["monkey",18,36,24],"d":["dog",82,36,22],"c":["chicken",18,78,22],"p":["pig",82,78,24]},"act":["tap","x"],"after":"x:eat m:hop d:hop c:hop p:hop"}]},
  {"zh":"一ㄧˋ 把ㄅㄚˇ 大ㄉㄚˋ 傘ㄙㄢˇ","en":"One Big Umbrella","bg":"snow","pic":"umbrella","pages":[
    {"t":"小ㄒㄧㄠˇ 羊ㄧㄤˊ 上ㄕㄤˋ 山ㄕㄢ 。","cast":{"h":["hill",70,56,58],"s":["sheep",18,78,26]},"act":["drag","s","h",0,-26],"after":"s:jump"},
    {"t":"下ㄒㄧㄚˋ 雨ㄩˇ 了˙ㄌㄜ ! 羊ㄧㄤˊ 沒ㄇㄟˊ 有ㄧㄡˇ 傘ㄙㄢˇ 。","cast":{"c":["rain",50,18,42],"s":["sheep",50,72,36]},"act":["tap","c"],"after":"c:rain s:shake"},
    {"t":"小ㄒㄧㄠˇ 猴ㄏㄡˊ 有ㄧㄡˇ 傘ㄙㄢˇ !","cast":{"c":["rain",80,14,26],"s":["sheep",38,74,32],"m":["monkey",82,72,28],"u":["umbrella",80,38,30]},"act":["drag","u","s",2,-28],"after":"s:hop m:hop"},
    {"t":"豬ㄓㄨ 來ㄌㄞˊ 了˙ㄌㄜ 。 坐ㄗㄨㄛˋ 下ㄒㄧㄚˋ !","cast":{"u":["umbrella",54,32,54],"s":["sheep",44,74,26],"m":["monkey",64,74,24],"p":["pig",12,78,22]},"act":["drag","p","s",-20,2],"after":"p:hop s:hop m:hop"},
    {"t":"傘ㄙㄢˇ 在ㄗㄞˋ 上ㄕㄤˋ 。 三ㄙㄢ 個˙ㄍㄜ 都ㄉㄡ 在ㄗㄞˋ 下ㄒㄧㄚˋ 。","cast":{"u":["umbrella",50,30,58],"s":["sheep",50,74,26],"m":["monkey",74,74,24],"p":["pig",26,76,24]},"act":["fill",2,"下ㄒㄧㄚˋ"],"after":"u:hop s:hop m:hop p:hop"},
    {"t":"好ㄏㄠˇ 香ㄒㄧㄤ 的˙ㄉㄜ 糖ㄊㄤˊ ! 謝ㄒㄧㄝˋ 謝˙ㄒㄧㄝ 你ㄋㄧˇ 們˙ㄇㄣ !","cast":{"k":["candy",50,30,26],"s":["sheep",50,74,30],"m":["monkey",80,70,26],"p":["pig",20,72,26]},"act":["drag","k","s",0,-22],"after":"k:eat s:heart m:spin p:spin"}]},
  {"zh":"恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ 找ㄓㄠˇ 星ㄒㄧㄥ 星˙ㄒㄧㄥ","en":"Dino Finds a Star","bg":"night","pic":"stars","pages":[
    {"t":"恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ 想ㄒㄧㄤˇ 要ㄧㄠˋ 星ㄒㄧㄥ 星˙ㄒㄧㄥ 。","cast":{"x":["stars",76,20,24],"d":["d0",36,70,44]},"act":["tap","x"],"after":"x:spin d:hop"},
    {"t":"他ㄊㄚ 跳ㄊㄧㄠˋ ! 跳ㄊㄧㄠˋ 不ㄅㄨˊ 到ㄉㄠˋ 。","cast":{"x":["stars",76,16,20],"d":["d0",40,74,40]},"act":["tap","d"],"after":"d:jump x:hop"},
    {"t":"長ㄔㄤˊ 頸ㄐㄧㄥˇ 鹿ㄌㄨˋ 說ㄕㄨㄛ : 上ㄕㄤˋ 來ㄌㄞˊ !","cast":{"x":["stars",86,12,18],"g":["giraffe",62,58,66],"d":["d0",16,80,28]},"act":["drag","d","g",12,-34],"after":"g:hop d:hop"},
    {"t":"小ㄒㄧㄠˇ 鳥ㄋㄧㄠˇ 兒ㄦ 也ㄧㄝˇ 來ㄌㄞˊ 幫ㄅㄤ 忙ㄇㄤˊ 。","cast":{"x":["stars",50,12,20],"b":["bird",16,40,22],"d":["d0",54,72,38]},"act":["fill",6,"門ㄇㄣˊ"],"after":"b:go50,30 d:hop x:hop"},
    {"t":"星ㄒㄧㄥ 星˙ㄒㄧㄥ 下ㄒㄧㄚˋ 來ㄌㄞˊ 了˙ㄌㄜ ! 好ㄏㄠˇ 亮ㄌㄧㄤˋ !","cast":{"x":["stars",50,14,24],"d":["d0",50,72,40],"b":["bird",16,52,18]},"act":["drag","x","d",-8,-24],"after":"x:spin d:heart b:hop"},
    {"t":"晚ㄨㄢˇ 安ㄢ , 恐ㄎㄨㄥˇ 龍ㄌㄨㄥˊ 。 晚ㄨㄢˇ 安ㄢ , 洛ㄌㄨㄛˋ 明ㄇㄧㄥˊ !","cast":{"m":["moon",80,18,24],"x":["stars",22,20,18],"d":["d0",44,68,36],"b":["bed",50,82,56]},"act":["tap","d"],"after":"d:sleep x:hop m:hop"}]}];
