/* The three cups in each chapter share a destination and a story objective. */
var CHAPTERS = [
  {
    title: ["小小賽車手", "The Rookie Racer"],
    intro: [
      ["kai", "台北有三場比賽。我們先在社區試車，再到學校和台北盃。", "Taipei has three cups. Let's test the car in the neighborhood, then race at the school and the Taipei Final."],
      ["benny", "雷克斯在河岸留下了一張圈速表。我們可以記下每圈的時間，找出哪裡變慢。", "Rex left a lap chart at the riverside. Let's time our laps and find out where we slow down."],
      ["lucas", "第一站是台北盃。總有一天，我們要一起站上世界大賽的跑道！", "The Taipei Final is our first big goal. Someday we'll race in the World Championship together!"]
    ],
    end: [
      ["benny", "我們贏得了台北盃！從第一次裝輪胎到今天，每一圈都讓我們進步。", "We won the Taipei Final! From fitting our first tires to this race, every lap taught us something."],
      ["rex", "圈速表背面有一個陌生的符號。我在桃園也看過。下次見！", "There's an unfamiliar mark on the back of that chart. I've seen it in Taoyuan too. See you there!"]
    ]
  },
  {
    title: ["城市爭霸戰", "City Rivals"],
    intro: [
      ["max", "往南走，先到桃園，再去新竹、台中和台南。打工可以存錢，學校的知識也用得上。", "We're heading south through Taoyuan, Hsinchu, Taichung, and Tainan. Earn money at work and put your school lessons to use."],
      ["kai", "沿路的檢查站都有同一個符號。每次只換一個零件，就知道是什麼造成差異。", "The checkpoints along the route have the same mark. Change one part at a time so we know what caused the difference."],
      ["rex", "有人把數據藏在零件盒裡。我會先弄清楚！", "Someone hid test data in the parts boxes. I'll find out why!"]
    ],
    end: [
      ["kai", "城市盃的紀錄拼起來了。每張表都少了爬坡和海風的資料。", "The City Championship logs fit together. Each sheet is missing the hill and coastal-wind tests."],
      ["lucas", "我們去花蓮找線索，再上阿里山試試扭力。", "Let's look for clues in Hualien, then test torque in Alishan."]
    ]
  },
  {
    title: ["山海大冒險", "Mountains and Oceans"],
    intro: [
      ["benny", "花蓮靠近山和海。我們沿著東岸走，還要到阿里山、墾丁和高雄。", "Hualien is close to both mountains and sea. Our trip takes us to Alishan, Kenting, and Kaohsiung too."],
      ["kai", "爬坡時，扭力可以幫忙。到海邊以前，先把車殼和零件固定好。", "Torque helps on climbs. Before heading to the coast, make sure the body and parts are secure."],
      ["rex", "我以前輸在爬坡，才一直想找到最快的馬達。也許問題不只在馬達。", "I lost on a hill once, so I kept looking for the fastest motor. Maybe the motor wasn't the only problem."]
    ],
    end: [
      ["rex", "我找到一張藍圖。它記的是不同地形的測試方法。我願意跟你們一起研究。", "I found a blueprint. It shows how to test for different terrain. I'd like to study it with you."],
      ["lucas", "台灣大賽是我們一起完成的。帶著藍圖去日本，請別隊也試試看！", "We earned this Taiwan Championship together. Let's take the blueprint to Japan and ask other teams to test it."]
    ]
  },
  {
    title: ["亞洲冠軍之路", "Road to the Asian Championship"],
    intro: [
      ["benny", "第一站是日本，接著去南韓和新加坡。到新地方，先聽聽當地隊伍怎麼準備。", "Japan first, then South Korea and Singapore. At each stop, let's listen to how the local teams prepare."],
      ["kai", "大家用同樣的方式量時間，就能比較不同跑道的紀錄。", "If everyone measures time the same way, we can compare results across tracks."],
      ["rex", "我負責看跑道。你們調車，我幫忙記錄。", "I'll scout the track and log the results while you tune the car."]
    ],
    end: [
      ["rex", "以前我只想贏你們。現在我想看我們一起能跑多快。", "I used to just want to beat you. Now I want to see how fast we can go together."],
      ["kai", "亞洲大賽的隊伍有符號的最後一頁。寄件人請我們在世界大賽公開完整紀錄。", "The Asian Championship teams had the last page with the mark. The sender asked us to share the complete logs at Worlds."]
    ]
  },
  {
    title: ["世界傳奇", "World Racing Legends"],
    intro: [
      ["max", "從巴黎、倫敦到紐約，把每一隊的測試寫進同一本手冊。最後回到台北。", "From Paris and London to New York, put every team's tests into one handbook. Then we return to Taipei."],
      ["rex", "我會把自己輸掉的紀錄也放進去。看到失敗，大家才知道怎麼改。", "I'm including the races I lost. Seeing what failed helps everyone work out what to change."],
      ["lucas", "我們想拿下世界冠軍，也想讓下一位新手有一本可以用的手冊。", "We want to win Worlds and leave the next rookie a handbook they can actually use."]
    ],
    end: [
      ["max", "那個符號是一群志工的印記。他們把紀錄留給各地的小隊，想讓每個人都能學會調車。", "That mark belonged to a group of volunteers. They left records for teams everywhere so everyone could learn to tune a car."],
      ["rex", "手冊上有我們所有人的名字。我的好朋友，下一場還要一起跑！", "Everyone's name is in the handbook. You're my friend, and I want to race with you again!"],
      ["benny", "世界冠軍！回家看看獎盃，也可以重跑旅程裡的比賽。", "World champions! Visit the trophy shelf at home, or race any stop on the route again."]
    ]
  }
];
CHAPTERS.forEach(function (chapter, index) {
  ["intro", "end"].forEach(function (phase) {
    SCENES["cup-" + index + "-" + phase] = { bg: phase === "end" && index === 4 ? "travel/finale" : "travel/scene-" + (index + 1), lines: chapter[phase] };
  });
});

var CUP_DISCOVERIES = [
  ["圈速表", "Lap chart"], ["彎道標記", "Corner marker"], ["齒輪筆記", "Gear notes"], ["河岸路線圖", "Riverside route"], ["台北檢查表", "Taipei checklist"],
  ["桃園零件盒", "Taoyuan parts box"], ["新竹測速表", "Hsinchu speed chart"], ["台中滾輪紀錄", "Taichung roller log"], ["台南坡度圖", "Tainan slope diagram"], ["城市測試資料", "City test data"],
  ["花蓮海岸圖", "Hualien coast map"], ["阿里山坡道藍圖", "Alishan ramp blueprint"], ["墾丁風向標", "Kenting wind marker"], ["高雄港口路線", "Kaohsiung port route"], ["台灣地形手冊", "Taiwan terrain handbook"],
  ["東京檢車表", "Tokyo inspection sheet"], ["大阪彎道圖", "Osaka corner map"], ["首爾扭力表", "Seoul torque chart"], ["新加坡圈速卡", "Singapore lap card"], ["亞洲隊伍筆記", "Asian team notes"],
  ["巴黎坡道筆記", "Paris ramp notes"], ["倫敦直線紀錄", "London straightaway log"], ["紐約賽道草圖", "New York course sketch"], ["世界測試藍圖", "World test blueprint"], ["四驅小隊手冊", "Mini 4WD team handbook"]
];

var CREW = [
  { id: "kai", chapter: 1, name: ["凱", "Kai"], art: "p_kai", role: ["檢查滾輪，提升彎道穩定度。", "Checks rollers and improves corner stability."], invite: ["我喜歡慢慢找出原因。讓我幫你檢查滾輪。", "I like figuring out what went wrong. Let me check your rollers."] },
  { id: "benny", chapter: 1, name: ["班尼", "Benny"], art: "p_benny", role: ["完賽時增加獎金。", "Earns extra prize money when you finish."], invite: ["就算輸了，也有值得記住的地方。比完一起想想吧！", "Even a loss can teach us something. Let's talk it over after the race!"] },
  { id: "mei", chapter: 2, art: "crew/mei", name: ["小美", "Mei"], role: ["在維修區幫你立刻修好車子。", "Repairs your car immediately in the pit."], invite: ["我在桃園整理零件盒。脫軌後讓我幫你固定零件。", "I sort parts at the Taoyuan workshop. If you go off the track, I can secure the parts again."] },
  { id: "emma", chapter: 2, art: "crew/emma", name: ["艾瑪", "Emma"], role: ["買零件有折扣。", "Gets a discount on store parts."], invite: ["我在台南幫店裡記帳。買零件時，我可以幫你比價。", "I keep the books at the Tainan shop. I can help compare part prices."] },
  { id: "leo", chapter: 3, art: "crew/leo", name: ["里歐", "Leo"], role: ["探索時找到額外研究經費。", "Finds extra research funds when you log discoveries."], invite: ["我在花蓮畫地圖。一起找下一個測試地點吧！", "I make maps in Hualien. Let's scout the next test site together!"] },
  { id: "hana", chapter: 3, art: "crew/hana", name: ["花奈", "Hana"], role: ["在較長的比賽裡維持馬達推力。", "Keeps motor torque up late in longer races."], invite: ["我喜歡研究電池。我可以幫你安排長程比賽的用電方式。", "I study batteries. Let me help you manage power over long races."] },
  { id: "kenji", chapter: 4, art: "crew/kenji", name: ["健司", "Kenji"], role: ["調整馬達，提高直線速度。", "Tunes the motor for higher straightaway speed."], invite: ["我在大阪試馬達。每次只改一樣東西，才知道哪裡有效。", "I test motors in Osaka. Change only one thing at a time so we know what worked."] },
  { id: "sofia", chapter: 5, art: "crew/sofia", name: ["蘇菲亞", "Sofia"], role: ["安排加速時機，延長成功加速的時間。", "Plans timing windows and extends successful boosts."], invite: ["我在世界大賽幫隊伍看跑道。想一起規劃加速時機嗎？", "I scout tracks for teams at Worlds. Want to plan your boosts together?"] }
];
var Team = {
  active: function (c, id) {
    return !!(c.crew && c.crew[id] && c.activeCrew && c.activeCrew.includes(id));
  },
  level: function (c, id) {
    return Math.min(3, 1 + Math.floor((c.crew && c.crew[id] ? c.crew[id].races : 0) / 3));
  },
  build: function (c, build) {
    return Object.assign({}, build, {
      crewCurve: this.active(c, "kai") ? this.level(c, "kai") : 0,
      crewMotor: this.active(c, "kenji") ? this.level(c, "kenji") : 0,
      crewEnergy: this.active(c, "hana") ? this.level(c, "hana") : 0
    });
  },
  price: function (c, part) {
    var discount = this.active(c, "emma") ? 0.08 + (this.level(c, "emma") - 1) * 0.02 : 0;
    return Math.max(0, Math.floor(part.price * (1 - discount)) - (c.coupon || 0));
  }
};

var PIT_LESSONS = {
  oval: {
    teach: ["同樣的時間內，速度越高，車子跑得越遠。", "In the same amount of time, a faster car covers more distance."],
    questions: [
      [["哪一台車在同樣的時間內跑得更遠？", "Which car goes farther in the same time?"], [["比較快的車", "The faster car"], ["比較慢的車", "The slower car"]], ["跑得越快，每秒移動的距離越長。", "The faster car covers more distance each second."]],
      [["車子每秒跑三公尺，兩秒跑幾公尺？", "A car goes three meters each second. How far in two seconds?"], [["六公尺", "Six meters"], ["五公尺", "Five meters"]], ["三公尺加三公尺是六公尺。", "Three meters plus three meters equals six meters."]],
      [["車子用四秒跑了二十四公尺，平均速度是多少？", "A car covers 24 meters in 4 seconds. What is its average speed?"], [["每秒六公尺", "Six meters per second"], ["每秒八公尺", "Eight meters per second"]], ["用距離除以時間，二十四除以四等於六。", "Divide distance by time. 24 divided by 4 is 6."]]
    ]
  },
  twisty: {
    teach: ["滾輪沿著跑道邊牆轉動，幫車子留在車道裡。彎道越急，越需要注意速度。", "Rollers spin along the lane wall to help keep the car in its lane. A tighter corner calls for more care with speed."],
    questions: [
      [["什麼零件會沿著跑道邊牆轉動？", "Which part spins along the lane wall?"], [["滾輪", "Rollers"], ["電池", "Battery"]], ["滾輪碰到邊牆時會轉動。", "The rollers spin when they touch the wall."]],
      [["兩台車各裝四個滾輪，一共幾個？", "Two cars each have four rollers. How many rollers altogether?"], [["八個", "Eight"], ["六個", "Six"]], ["四加四等於八。", "Four plus four equals eight."]],
      [["四圈中有一圈擦到邊牆，占全部的幾分之幾？", "The car scraped the wall on one of four laps. What fraction of the laps was that?"], [["四分之一", "One quarter"], ["三分之一", "One third"]], ["四圈是全部，一圈是四分之一。", "Four laps make the whole. One lap is one quarter."]]
    ]
  },
  hills: {
    teach: ["扭力是轉動的力量。扭力較大的設定可以幫車子爬坡。", "Torque is turning force. A setup with more torque helps a car climb."],
    questions: [
      [["哪一種力量能幫車子爬坡？", "What kind of force helps a car climb?"], [["扭力", "Torque"], ["光線", "Light"]], ["扭力幫忙轉動輪子，讓車子往上爬。", "Torque helps turn the wheels to climb."]],
      [["第一座坡用了五秒，第二座用了三秒，一共幾秒？", "The first hill takes five seconds and the second takes three. How long altogether?"], [["八秒", "Eight seconds"], ["七秒", "Seven seconds"]], ["五秒加三秒是八秒。", "Five seconds plus three seconds equals eight seconds."]],
      [["換齒輪後，爬坡從十秒變成八秒，時間減少百分之幾？", "Changing gears cuts a ten-second climb to eight seconds. What percentage less time is that?"], [["百分之二十", "Twenty percent"], ["百分之十", "Ten percent"]], ["少了兩秒。兩除以十就是百分之二十。", "It took two seconds less. Two divided by ten is 20 percent."]]
    ]
  }
};

var FIELD_LESSONS = [
  { topic: "Geography", teach: ["台北在台灣北部。隊伍往南前往桃園、新竹、台中和台南。", "Taipei is in northern Taiwan. The team travels south to Taoyuan, Hsinchu, Taichung, and Tainan."],
    q: ["從台北出發，要往哪個方向去台南？", "Which direction is Tainan from Taipei?"], a: [["南方", "South"], ["北方", "North"]], why: ["台南在台北的南方。", "Tainan is south of Taipei."] },
  { topic: "Budgeting", teach: ["先保留需要的錢，再把剩下的錢用來買零件。", "Set aside the money you need before spending the rest on parts."],
    q: ["有三百元，要留下兩百元，可以花多少錢？", "You have NT$300 and want to save NT$200. How much can you spend?"], a: [["一百元", "NT$100"], ["五百元", "NT$500"]], why: ["三百減兩百等於一百。", "300 minus 200 equals 100."] },
  { topic: "Geography", teach: ["花蓮在台灣東部，東邊是太平洋。阿里山在山區。", "Hualien sits on Taiwan's east side by the Pacific Ocean. Alishan is in the mountains."],
    q: ["這兩個地方之中，哪裡可以到太平洋海邊？", "Which of these stops is by the Pacific Ocean?"], a: [["花蓮", "Hualien"], ["阿里山", "Alishan"]], why: ["花蓮靠太平洋，阿里山在內陸山區。", "Hualien is on the Pacific coast. Alishan is inland in the mountains."] },
  { topic: "Language", teach: ["在國際賽場，想問能不能看看對方的車，可以說：May I see your car?", "At an international race, you can politely say, “May I see your car?”"],
    q: ["你想禮貌地問別隊能不能看車。要怎麼說？", "How would you ask politely to see another team's car?"], a: [["可以看看你的車嗎？", "May I see your car?"], ["把車給我。", "Give me your car."]], why: ["先詢問對方，就能尊重對方的選擇。", "Asking first gives the other team a choice."] },
  { topic: "Sportsmanship", teach: ["每隊都能從測試結果學到東西。分享失敗的紀錄，可以幫別人修正問題。", "Every team can learn from test results. Sharing a failed run can help someone solve a problem."],
    q: ["你找到別隊車子脫軌的原因。你會怎麼做？", "You spot why another team's car left the track. What can you do?"], a: [["問他們想不想一起檢查。", "Offer to help them check it."], ["笑他們跑得不好。", "Laugh at their result."]], why: ["尊重對手，也能一起進步。", "Respecting competitors helps everyone improve."] }
];
