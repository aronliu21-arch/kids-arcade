var CORE=M.length;var NEW_SONGS=[["tiger","<i class=art-tiger></i>","Two Tigers","兩隻老虎","★"],["bee","<i class=art-bee></i>","Little Bee","小蜜蜂","★"],["birthday","<i class=art-cake></i>","Happy Birthday","生日快樂","★★★"],["row","<i class=art-boat></i>","Row Your Boat","划船歌","★★"],["farm","<i class=art-cow></i>","Old MacDonald","老麥當勞","★★"],["grace","<i class=art-star></i>","Amazing Grace","奇異恩典","★★★"],["clair","<i class=art-moon></i>","Au Clair de la Lune","月光下","★★"],["yankee","<i class=art-trumpet></i>","Yankee Doodle","洋基歌","★★"],["saints","<i class=art-sax></i>","When the Saints Go Marching In","聖者進行曲","★★"],["lullaby","<i class=art-moon></i>","Brahms Lullaby","布拉姆斯搖籃曲","★★★"]];NEW_SONGS.forEach(function(x){M.push({id:"lib-"+x[0],kind:"song",song:x[0],ic:x[1],en:x[2],zh:x[3],level:x[4],tip:["Play slowly, then try singing along.","先慢慢彈，再一邊唱。"]});});M[CORE+2].tip=["Find B flat: the black key immediately left of B.","找到 B 左邊的黑鍵，降 B。"];
var theoryUnits=[
 {
  "zh": "穩定拍",
  "en": "Steady beat",
  "meter": 4,
  "tip": [
   "Play one note on each beat.",
   "每拍彈一個音。"
  ],
  "simple": [
   "Step with the dots.",
   "跟著點點踏步。"
  ],
  "pieces": [
   [
    "小腳出門",
    "Little Footsteps",
    "C C D E/E D C D/E G E D/C D C C"
   ],
   [
    "雨點敲窗",
    "Window Raindrops",
    "E E D C/D D E G/G E D E/D C D C"
   ],
   [
    "水豚散步",
    "Capybara Walk",
    "C E D C/D F E D/E G F E/D E D C"
   ],
   [
    "早安小鼓",
    "Morning Drum",
    "G G E G/F F D F/E G E D/C D E C"
   ]
  ]
 },
 {
  "zh": "二拍子",
  "en": "March in two",
  "meter": 2,
  "tip": [
   "Count ONE, two in each bar.",
   "每小節數一、二，第一拍較強。"
  ],
  "simple": [
   "Left foot, right foot.",
   "左腳、右腳。"
  ],
  "pieces": [
   [
    "狐狸巡遊",
    "Fox Parade",
    "C E/G E/D F/E C"
   ],
   [
    "小船靠岸",
    "Dockside March",
    "G D/E G/F D/C2"
   ],
   [
    "恐龍隊長",
    "Dino Captain",
    "C C/E G/G F/E C"
   ],
   [
    "紙兵出發",
    "Paper Soldiers",
    "D F/A F/E D/D2"
   ]
  ]
 },
 {
  "zh": "三拍子",
  "en": "Waltz in three",
  "meter": 3,
  "tip": [
   "Count ONE, two, three. Nod on one.",
   "每小節數一、二、三，第一拍輕輕點頭。"
  ],
  "simple": [
   "Sway and count to three.",
   "搖一搖，數到三。"
  ],
  "pieces": [
   [
    "月光圓舞曲",
    "Moon Waltz",
    "C E G/A G E/F D G/E D C"
   ],
   [
    "兔子轉圈",
    "Bunny Turns",
    "E G E/F A F/G E D/C3"
   ],
   [
    "蒲公英",
    "Dandelion Waltz",
    "G2 E/F2 D/E G D/C3"
   ],
   [
    "星星鞦韆",
    "Star Swing",
    "C G E/D A F/E G B/c3"
   ]
  ]
 },
 {
  "zh": "二分音符",
  "en": "Half notes",
  "meter": 4,
  "tip": [
   "A quarter note lasts one beat here. Count two for a half note.",
   "四分音符一拍，二分音符兩拍。長音時繼續數。"
  ],
  "simple": [
   "Sing the long sound.",
   "唱長音，再彈下一個。"
  ],
  "pieces": [
   [
    "小鐘大鐘",
    "Little Bell Big Bell",
    "C C G2/D D A2/E F G2/E D C2"
   ],
   [
    "雲朵飄過",
    "Passing Clouds",
    "E2 G2/A G F2/D2 F2/E D C2"
   ],
   [
    "熊貓伸懶腰",
    "Panda Stretch",
    "C2 D E/G2 F E/D2 G2/E2 C2"
   ],
   [
    "池塘倒影",
    "Pond Reflection",
    "G2 E D/C2 E G/F2 D2/G2 C2"
   ]
  ]
 },
 {
  "zh": "全音符",
  "en": "Whole notes",
  "meter": 4,
  "tip": [
   "A whole note has an open head and no stem. Sing it for four beats here.",
   "空心又沒有符桿的全音符，在這裡唱四拍。"
  ],
  "simple": [
   "Sing all the way to four.",
   "長長唱到四。"
  ],
  "pieces": [
   [
    "山谷長歌",
    "Valley Song",
    "C E G E/G4/F E D G/C4"
   ],
   [
    "燈塔亮了",
    "Lighthouse Glow",
    "E G A c/A4/G E D F/E4"
   ],
   [
    "晚安森林",
    "Forest Goodnight",
    "G2 E2/F4/E D E G/C4"
   ],
   [
    "風箏飛遠",
    "Distant Kite",
    "C D E F/G4/A G F D/C4"
   ]
  ]
 },
 {
  "zh": "八分音符",
  "en": "Eighth notes",
  "meter": 4,
  "tip": [
   "Two eighth notes share one beat. Count one-and.",
   "兩個八分音符合起來是一拍，唱「一、和」。"
  ],
  "simple": [
   "Fit two taps in one beat.",
   "一拍裡彈兩下。"
  ],
  "pieces": [
   [
    "小松鼠",
    "Quick Squirrel",
    "C.5 D.5 E G E/D.5 E.5 F A F/E.5 F.5 G E D/C2 D C"
   ],
   [
    "貓咪追球",
    "Kitten Chase",
    "G E.5 F.5 G A/G E D.5 E.5 F/E G.5 A.5 G D/C4"
   ],
   [
    "彈珠樓梯",
    "Marble Steps",
    "C.5 D.5 E.5 F.5 G2/F.5 E.5 D.5 C.5 D2/E.5 F.5 G A G/F E D C"
   ],
   [
    "屋簷小雨",
    "Eaves in the Rain",
    "E E.5 D.5 C C/D D.5 E.5 F F/G.5 A.5 G E D/C4"
   ]
  ]
 },
 {
  "zh": "級進與跳進",
  "en": "Steps and skips",
  "meter": 4,
  "tip": [
   "Step to a neighboring scale note. Skip over a note to leap.",
   "走到隔壁音是級進，跨過中間的音就是跳進。"
  ],
  "simple": [
   "Take a step, then jump.",
   "走一步，再跳一下。"
  ],
  "pieces": [
   [
    "石頭小路",
    "Stepping Stones",
    "C D E G/F E D F/E G A G/E D C2"
   ],
   [
    "青蛙過河",
    "Frog Crossing",
    "C E G E/D F A F/E G F D/C4"
   ],
   [
    "山坡滑梯",
    "Hillside Slide",
    "c B A G/A F D F/G E D E/C4"
   ],
   [
    "小鳥飛枝",
    "Branch to Branch",
    "C G F E/D A G F/E B A G/F D C2"
   ]
  ]
 },
 {
  "zh": "問句與答句",
  "en": "Question and answer",
  "meter": 4,
  "tip": [
   "Hear the first two bars ask a question. Answer with the last two.",
   "前兩小節像問句，後兩小節用旋律回答。"
  ],
  "simple": [
   "Sing back to me.",
   "你唱一句，我唱一句。"
  ],
  "pieces": [
   [
    "誰在敲門",
    "Who's Knocking",
    "C C E G/D D G2/E E G E/D D C2"
   ],
   [
    "山谷回信",
    "Valley Reply",
    "G E D E/F D G2/G E D F/E D C2"
   ],
   [
    "兩把小傘",
    "Two Umbrellas",
    "C D E A/G E D2/C D F G/E D C2"
   ],
   [
    "晚風對話",
    "Evening Chat",
    "E G A G/F E D2/F A G F/E D C2"
   ]
  ]
 },
 {
  "zh": "分解和弦",
  "en": "Broken chords",
  "meter": 3,
  "tip": [
   "Play the notes of a chord one at a time. Listen for C, E, G.",
   "把和弦的音一個一個彈。聽聽 C、E、G。"
  ],
  "simple": [
   "Hear three notes climb.",
   "聽三個音爬樓梯。"
  ],
  "pieces": [
   [
    "玻璃階梯",
    "Glass Staircase",
    "C E G/F A c/D G B/C3"
   ],
   [
    "風鈴花園",
    "Wind Chime Garden",
    "G E C/A F C/B G D/c G E"
   ],
   [
    "彩虹拱門",
    "Rainbow Arch",
    "C E G/c G E/F A c/G E C"
   ],
   [
    "旋轉木馬",
    "Carousel Chords",
    "E G c/F A c/D G B/c3"
   ]
  ]
 },
 {
  "zh": "附點節奏",
  "en": "Dotted rhythm",
  "meter": 4,
  "tip": [
   "A dot adds half the original value. A dotted quarter lasts one and a half beats here.",
   "附點讓音多出原來的一半。附點四分音符是一拍半。"
  ],
  "simple": [
   "Listen for long, short.",
   "聽長、短，再跟著彈。"
  ],
  "pieces": [
   [
    "跳跳郵差",
    "Skipping Postman",
    "C1.5 D.5 E G/E1.5 F.5 G E/D1.5 E.5 F D/E D C2"
   ],
   [
    "小馬回家",
    "Pony Home",
    "G1.5 E.5 D E/F1.5 D.5 C D/E1.5 G.5 A G/E D C2"
   ],
   [
    "紙飛機",
    "Paper Glider",
    "C1.5 E.5 G A/G1.5 F.5 E D/F1.5 A.5 G D/C4"
   ],
   [
    "節奏嘉年華",
    "Rhythm Carnival",
    "E1.5 G.5 c B/A1.5 F.5 D F/G1.5 E.5 D G/E D C2"
   ]
  ]
 }
];
theoryUnits.forEach(function(unit,u){
 unit.pieces.forEach(function(piece,j){
  var id="theory-"+(u+1)+"-"+(j+1);
  SONGS[id]=piece[2].replace(/\//g," ");
  M.push({id:id,kind:"song",song:id,unit:u,zh:piece[0],en:piece[1],ic:"<i class=art-notes></i>",level:u<3?"★":u<7?"★★":"★★★",tip:unit.tip});
 });
});
function theoryIntro(){
 var p=P,unit=theoryUnits[p.m.unit],words=kid==="milo"?unit.simple:unit.tip;
 p.phase="theory";prompt(words[0],words[1],true);
 $("show").innerHTML='<div class="theoryControls"><strong id="beatCount"></strong><button id="hearBeats">'+T("Hear the beats","聽拍子")+'</button><button id="playPiece">'+T("Play the song","換我彈")+'</button></div>';
 $("beatCount").innerHTML=zyHTML(unit.zh)+" · "+unit.meter+"/4";
 var beat=kid==="milo"?720:600;
 $("hearBeats").onclick=function(){
  if(p.busy)return;p.busy=true;hush();this.disabled=true;
  var notes=parse(SONGS[p.m.song]),total=0;
  notes.forEach(function(x){var offset=total;later(function(){tone(x.n,0,x.d*beat/1000*.86,.48,.07);glow([x.n]);},offset*beat);total+=x.d;});
  for(let b=0;b<total;b++)later(function(){var count=b%unit.meter+1;$("beatCount").textContent=count+" / "+unit.meter;tone(count===1?"c":"G",0,.035,count===1?.17:.09,.025);if(count===1)petDance();},b*beat);
  later(function(){glow([]);p.busy=false;$("hearBeats").disabled=false;$("beatCount").innerHTML=zyHTML(unit.zh)+" · "+unit.meter+"/4";},total*beat);
 };
 $("playPiece").onclick=function(){stopMission();P=p;p.busy=false;song();};
}

var COACH={m1:["Relax shoulders; find C left of two black keys.","坐直，肩膀放鬆。找到兩個黑鍵和左邊的 C。"],m3:["Right thumb on C; fingers 2–5 on D E F G.","在真的鋼琴上，右手大拇指放在 C，其他四指放在 D E F G。"],m6:["Move your hand to reach A B and high C.","輕輕移動整隻手，彈 A B 和高音 C。不要用力拉開手指。"]};var TEACH={
 milo:{m1:["Meet the colors! Red C, orange D, yellow E.","認識顏色！紅色 C，橘色 D，黃色 E。"],m3:["Green F and light blue G!","綠色 F，淺藍色 G！"],m6:["Blue A, purple B, and red high C!","藍色 A，紫色 B，還有紅色的高 C！"]},
 lucas:{m1:["C is the white key just left of the two black keys. Then come D and E.","C 在兩個黑鍵的左邊。接著是 D 和 E。"],m3:["F is just left of the three black keys. G comes next.","F 在三個黑鍵的左邊，接著是 G。"],m6:["After G come A and B. Then C again, one step higher!","G 後面是 A 和 B，然後又是 C！"]},
 nora:{m1:["Middle C sits on a little line below the staff. D hangs under the bottom line. E sits on the bottom line.","中央 C 在五線譜下面的小線上。D 在第一線下面，E 在第一線上。"],m3:["F is in the first space. G sits on the second line.","F 在第一間，G 在第二線。"],m6:["A is in the second space, B on the middle line, and high C in the third space.","A 在第二間，B 在第三線，高音 C 在第三間。"]}
};

/* ---------- save data ---------- */
var TEST=new URLSearchParams(location.search).get("kid")==="tester";var db=KAKit.store(TEST?"ka-piano-test-v2":"ka-piano-v1",{kids:{}});
var KIDN={nora:"Nora",lucas:"Lucas",milo:"Milo"},KIDC={nora:"#7048e8",lucas:"#f76707",milo:"#2f9e44"};
var kid=null,kd=null;
function kidd(){kd=KAKit.kidData(db,kid);kd.best=kd.best||{};kd.seen=kd.seen||[];kd.master=kd.master||{};return kd;}
function unlocked(i){return i>=CORE||i===0||(kid==="milo"&&i===1&&kd.firstStepsDone===true)||!!kd.master[M[i-1].id]||kd.best[M[i-1].id]>=2;}

/* ---------- screens ---------- */
function show(id){if(id!=="sPlay")stopMetro();if(id!=="sPlay"&&id!=="sRes")document.body.classList.remove("concertMode");$("stage").classList.remove("guidedLayout","fixedNotes");document.querySelectorAll(".scr").forEach(function(s){s.classList.toggle("on",s.id===id);});document.body.classList.toggle("playing",id==="sPlay");}
$("ttl").innerHTML=T("Piano Pals","小小鋼琴家");$("schoolRibbon").innerHTML=T("Music school","音樂學校");$("welcomeSub").innerHTML=T("Play and sing!","彈琴、唱歌！");$("profileRibbon").innerHTML=T("Music school","音樂學校");$("profileSub").innerHTML=T("Tap your name","點選你的名字");
$("goBtn").innerHTML="<i class=art-play></i> "+T("Tap to start","點一下開始");
$("toy").innerHTML=NOTES.map(function(n,i){return '<i style="--c:'+COL[n]+';animation-delay:'+(i*.12)+'s"></i>';}).join("");
$("whoT").innerHTML=T("Who's playing?","誰要彈琴？");
$("voiceBtn").innerHTML="<i class=art-speaker></i> "+T("Voice","聲音");
$("resetBtn").innerHTML=T("Reset records","清除紀錄");
$("hint").innerHTML="Turn your phone sideways ↻ "+zyHTML("把手機橫過來");
function muteLabel(){$("muteBtn").innerHTML=KAKit.muted()?"<i class=art-mute></i>":"<i class=art-speaker></i>";}
muteLabel();
var PETS={rabbit:["Rabbit","兔子"],fox:["Fox","狐狸"],dino:["Dinosaur","恐龍"],capybara:["Capybara","水豚"],cat:["Kitten","小貓"],panda:["Panda","熊貓"]};
function petFor(k){var data=db.kids&&db.kids[k];return data&&Object.prototype.hasOwnProperty.call(PETS,data.companion)?data.companion:null;}
function petArt(p,extra){if(!p)return '';return '<i class="petPortrait pet-'+p+(extra?' '+extra:'')+'" aria-hidden="true"></i>';}
function renderKids(){$("kids").innerHTML=["nora","lucas","milo"].map(function(k){var p=petFor(k),details=PETS[p];return '<button class="kid '+k+'" data-k="'+k+'"><div class="profilePortrait '+(p?'petPortrait pet-'+p:'emptyPortrait')+'" aria-hidden="true"></div><div class="profileName">'+KIDN[k]+'</div><div class="profileType">'+(details?T(details[0],details[1]):'')+'</div></button>';}).join("");}
renderKids();
var petReturn="sKids";
function chooseCompanion(fromMap){petReturn=fromMap?"sMap":KIDN[urlKid]?"sIntro":"sKids";show("sPets");$("petTitle").innerHTML=T("Choose a music pal","選擇音樂夥伴");$("petKid").textContent=KIDN[kid];$("petHelp").innerHTML=T("Pick your favorite! You can change it anytime.","選你最喜歡的動物！隨時都能更換。");var current=petFor(kid);$("petGrid").innerHTML=Object.keys(PETS).map(function(p){var d=PETS[p];return '<button class="petCard'+(p===current?" chosen":"")+'" data-pet="'+p+'" aria-pressed="'+(p===current)+'">'+petArt(p,"petLarge")+'<span class="petName">'+T(d[0],d[1])+'</span></button>';}).join("");}
$("petGrid").onclick=function(e){var b=e.target.closest("[data-pet]");if(!b||!PETS[b.dataset.pet])return;kd.companion=b.dataset.pet;db.save();renderKids();map();};
$("petBack").onclick=function(){if(petReturn==="sMap")map();else{renderKids();show(petReturn);}};
$("mapKid").onclick=function(){chooseCompanion(true);};


