/* Lesson data. To add a symbol: add it to SYM (strokes from the Ministry of Education stroke-order data, 0-100 box),
   its words to WORDS, its sound to art/s-<id>.mp3, then put it in a LAND. The activities read everything from here. */
"use strict";
// id: file key · st: strokes in writing order · pic: [picture, x, y, size] placed on the shape as a memory hook
// say: the memory line ({s}=symbol sound) · yes: words with this sound · no: words without it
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
  "ㄩ": {id:"v", st:[[[12,19],[11,80],[79,72]],[[82,13],[85,78],[77,74]]], pic:["fish",47,45,46], line:["像魚缸,小魚在裡面游!",{w:"fish"},"的",{s:1}], yes:["fish","rain","umbrella","moon"], no:["shirt","chair","socks","cat","turtle"], tip:["umbrella","找一找,家裡的雨傘在哪裡?"]}
};
const WORDS = { // [character+zhuyin, English]
  dad:["爸ㄅㄚˋ 爸˙ㄅㄚ","dad"],nose:["鼻ㄅㄧˊ 子˙ㄗ","nose"],cup:["杯ㄅㄟ 子˙ㄗ","cup"],cabbage:["白ㄅㄞˊ 菜ㄘㄞˋ","cabbage"],mom:["媽ㄇㄚ 媽˙ㄇㄚ","mom"],
  horse:["馬ㄇㄚˇ","horse"],flower:["花ㄏㄨㄚ","flower"],cat:["貓ㄇㄠ","cat"],bread:["麵ㄇㄧㄢˋ 包ㄅㄠ","bread"],bee:["蜜ㄇㄧˋ 蜂ㄈㄥ","bee"],cap:["帽ㄇㄠˋ 子˙ㄗ","cap"],
  shirt:["衣ㄧ 服ㄈㄨˊ","clothes"],chair:["椅ㄧˇ 子˙ㄗ","chair"],duck:["鴨ㄧㄚ 子˙ㄗ","duck"],tooth:["牙ㄧㄚˊ","tooth"],cake:["蛋ㄉㄢˋ 糕ㄍㄠ","cake"],bulb:["燈ㄉㄥ","light"],
  boy:["弟ㄉㄧˋ 弟˙ㄉㄧ","little brother"],turtle:["烏ㄨ 龜ㄍㄨㄟ","turtle"],house:["屋ㄨ 子˙ㄗ","house"],socks:["襪ㄨㄚˋ 子˙ㄗ","socks"],rabbit:["兔ㄊㄨˋ 子˙ㄗ","rabbit"],
  candy:["糖ㄊㄤˊ","candy"],sun:["太ㄊㄞˋ 陽ㄧㄤˊ","sun"],peach:["桃ㄊㄠˊ","peach"],milk:["牛ㄋㄧㄡˊ 奶ㄋㄞˇ","milk"],cow:["牛ㄋㄧㄡˊ","cow"],bird:["鳥ㄋㄧㄠˇ","bird"],
  grandma:["奶ㄋㄞˇ 奶˙ㄋㄞ","grandma"],tiger:["老ㄌㄠˇ 虎ㄏㄨˇ","tiger"],dragon:["龍ㄌㄨㄥˊ","dragon"],candle:["蠟ㄌㄚˋ 燭ㄓㄨˊ","candle"],pear:["梨ㄌㄧˊ","pear"],
  fish:["魚ㄩˊ","fish"],rain:["雨ㄩˇ","rain"],umbrella:["雨ㄩˇ 傘ㄙㄢˇ","umbrella"],moon:["月ㄩㄝˋ 亮ㄌㄧㄤˋ","moon"],ball:["球ㄑㄧㄡˊ","ball"],dog:["狗ㄍㄡˇ","dog"]
};
// Each land: five eggs, then a train that joins two sounds. train: [first, second, syllable file, character, picture, wrong car]
const LANDS = [
  {eggs:["ㄅ","ㄚ","ㄇ","ㄧ","ㄉ"], train:[["ㄅ","ㄚ","ba4","爸ㄅㄚˋ","dad"],["ㄇ","ㄚ","ma1","媽ㄇㄚ","mom"],["ㄅ","ㄧ","bi2","鼻ㄅㄧˊ","nose","ㄚ"],["ㄉ","ㄧ","di4","弟ㄉㄧˋ","boy","ㄚ"]]},
  {eggs:["ㄨ","ㄊ","ㄋ","ㄌ","ㄩ"], train:[["ㄊ","ㄨ","tu4","兔ㄊㄨˋ","rabbit"],["ㄌ","ㄧ","li2","梨ㄌㄧˊ","pear"],["ㄇ","ㄚ","ma3","馬ㄇㄚˇ","horse","ㄧ"],["ㄋ","ㄩ","nv3","女ㄋㄩˇ","mom","ㄚ"]]}
];
