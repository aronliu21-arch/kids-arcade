/* One illustrated, race-linked lesson per school day in each chapter. */
var SCHOOL_SKILLS = {
  curve: ["彎道穩定", "corner stability", "+1%"],
  hill: ["爬坡力", "hill power", "+1%"],
  accel: ["加速度", "acceleration", "+1%"],
  speed: ["最高速度", "top speed", "+1%"],
  energy: ["續航力", "endurance", "+1%"],
  boost: ["加速時間", "boost duration", "+0.10 s"]
};
var CAMPAIGN_SCHOOL = [
  [
    [["馬達和電路","Motor and circuit"],["電池、開關和馬達要接成一圈。車子不動時，先查電池和開關。","A battery, switch, and motor must make a complete loop. If the car won't start, check the batteries and switch first."],["檢查電池和開關","Check the batteries and switch"],["先換尾翼","Change the wing first"],"accel","x_battery","x_motor"],
    [["軟硬輪胎","Soft and hard tires"],["軟胎在彎道抓地好。硬胎滾得快，適合直道多的跑道。","Soft tires grip in turns. Hard tires roll easily and suit tracks with long straights."],["急彎多就試軟胎","Try soft tires on a tight course"],["急彎多就只換馬達","Only change the motor for tight turns"],"curve","x_tires","track:twisty"],
    [["導輪貼牆","Rollers and track walls"],["導輪沿牆轉動，讓車子留在跑道裡。上車前用手轉轉看。","Rollers spin against the walls and guide the car. Check that they spin freely before racing."],["讓導輪自由轉動","Check that rollers spin freely"],["把導輪卡住","Keep the rollers from spinning"],"curve","x_rollers","track:twisty"],
    [["齒輪與爬坡","Gears and climbs"],["力量齒輪讓車比較容易上坡，但直道的最高速度可能較低。","Power gears make climbing easier, but can lower top speed on a straight."],["山坡多就試力量齒輪","Try power gears on a hilly course"],["山坡多就只換車殼顏色","Only repaint the shell for hills"],"hill","x_gears","track:hills"],
    [["直道加速","Boost on the straight"],["互動比賽看到加速提示時再按。直道加速比彎道加速更容易控制。","Watch for the boost cue in an interactive race. A straight is a better place to boost than a turn."],["等直道的加速提示","Wait for the straightaway boost cue"],["看到彎道就按","Tap as soon as the car turns"],"boost","c_blue","track:oval"]
  ],
  [
    [["零件預算","Parts budget"],["有 300 元，齒輪要 180 元，還剩 120 元。先買能解決跑道問題的零件。","A NT$180 gear set leaves NT$120 from NT$300. Spend first on the part that solves your track problem."],["先處理最慢的路段","Fix the biggest bottleneck first"],["只買最貴的零件","Buy whichever part costs the most"],"hill","x_gears","track:hills"],
    [["直道和風阻","Straights and drag"],["長直道可以試流線車殼，再用同一條跑道計時。彎道多時也要看穩定度。","On long straights, try a streamlined shell and time it on the same course. On a technical track, check stability too."],["試流線車殼再計時","Time a streamlined shell"],["只看車殼的顏色","Judge the shell by its color"],"speed","x_body","track:oval"],
    [["一次改一樣","Change one part at a time"],["用同一條跑道，只換輪胎。比較圈速和擦牆次數，就知道輪胎有沒有幫忙。","Keep the track the same and change only the tires. Compare lap times and wall scrapes to see what the tires changed."],["只換輪胎再比較","Swap only the tires and compare"],["一次換掉所有零件","Replace every part at once"],"curve","x_tires","track:twisty"],
    [["出彎再加速","Accelerate after the turn"],["出彎後車速較低。加速快的車能更早回到直道速度。","A car slows in a turn. Good acceleration helps it regain speed sooner after the turn."],["比較出彎後的加速度","Compare acceleration after turns"],["只看最高速度","Look only at top speed"],"accel","x_motor","track:twisty"],
    [["長賽與電力","Battery endurance"],["長賽要比較後半段圈速。短賽快的電池，跑到最後不一定也快。","Compare the later laps in a long race. The battery that wins a short sprint may fade before the finish."],["選後半段跑得穩的電池","Pick the battery that holds pace late"],["只看第一圈","Check only the first lap"],"energy","x_battery","track:oval"]
  ],
  [
    [["看懂地形圖","Read the terrain map"],["地圖上坡道和彎道的符號不同。先找最長的坡，再決定要不要換力量齒輪。","Map symbols distinguish slopes from turns. Find the longest climb before choosing power gears."],["找到坡再試力量齒輪","Locate the climb and test power gears"],["看地圖的顏色挑車","Choose a car by the map color"],"hill","x_gears","track:hills"],
    [["扭力與齒輪配對","Match torque and gearing"],["有扭力的馬達和力量齒輪能一起幫車爬坡。先在山道測試，再比較直道速度。","A torque motor and power gears can work together on a climb. Test them on the hill, then compare straight-line speed."],["在坡上測試馬達與齒輪","Test motor and gearing on a hill"],["只在平地測就決定","Decide after testing only on flat ground"],"hill","x_motor","x_gears"],
    [["海岸彎道抓地","Grip on coastal curves"],["海岸賽道的彎道可能很急。選抓地好的胎和穩定的導輪，再比圈速。","A coastal course can have tight bends. Compare grippy tires and stable rollers, then time the laps."],["檢查抓地和導輪","Compare grip and rollers"],["只追求直道最高速度","Chase only top speed"],"curve","x_tires","x_rollers"],
    [["固定車殼和底盤","Secure the body and chassis"],["出發前確認車殼、輪子和底盤不鬆動。穩定的底盤讓車比較不容易左右晃。","Before starting, check the shell, wheels, and chassis for loose parts. A stable chassis helps the car stay planted."],["檢查零件牢不牢","Check that the parts are secure"],["讓車殼保持鬆動","Leave the shell loose"],"curve","x_chassis","x_body"],
    [["長距離配速","Pace a long race"],["用每一圈的時間看車有沒有變慢。若後兩圈明顯變慢，就比較續航力。","Use lap times to see whether pace drops. If the last two laps slow down, compare endurance."],["比較最後兩圈","Compare the final two laps"],["只記最快的一圈","Record only the fastest lap"],"energy","x_battery","track:hills"]
  ],
  [
    [["同一把碼錶","Use the same stopwatch method"],["每趟都從起點計時，到終點停止，圈數相同才公平。選平均圈速較快的配法。","Start timing at the line and stop at the finish. Use the same lap count and compare average laps."],["用相同圈數和起終點","Use the same lap count and timing lines"],["一台跑一圈，另一台跑三圈","Time one build for one lap and another for three"],"speed","c_blue","track:oval"],
    [["選兩位隊友","Choose a pit crew"],["先看跑道再選隊友。彎道多可以選凱檢查導輪，長賽可以請花奈幫忙用電。","Pick teammates to suit the course. Kai helps with rollers for tight turns. Hana helps manage power for long races."],["按跑道需要搭配隊友","Choose the crew to match the course"],["每場只看隊友的名字","Pick by name alone for every race"],"curve","x_rollers","x_battery"],
    [["起跑與加速時機","Launch and boost timing"],["車回到直道後再按加速。先看下一個彎有多近，別在彎前浪費好機會。","Boost after the car reaches a straight. Look ahead so a bend doesn't cut the opportunity short."],["等到直道再加速","Boost on the straight"],["在彎道最急的地方加速","Boost at the tightest part of the turn"],"boost","c_blue","track:twisty"],
    [["快與穩的取捨","Trade speed for stability"],["尾翼可以讓車過彎更穩，卻可能降低直道速度。直接比較整場時間。","A wing can make cornering steadier while costing straight speed. Compare the whole race time."],["比較整場時間","Compare full race times"],["只量最長直道","Time only the longest straight"],"curve","L_rear_wing_big","track:twisty"],
    [["交流測試記錄","Share engineering logs"],["記下零件、跑道和圈速，別隊才能重做測試。把加速差異和彎道差異分開看。","Log parts, track, and lap time so another team can repeat the test. Compare acceleration separately from cornering."],["一起寫下零件、跑道和圈速","Record parts, track, and lap time"],["只留下勝負","Keep only whether you won or lost"],"accel","x_motor","track:oval"]
  ],
  [
    [["算出平均圈速","Calculate average lap time"],["三圈用了 36 秒，平均 12 秒。用總時間除以圈數，可以比較跑得穩不穩。","Three laps in 36 seconds average 12 seconds. Divide total time by lap count to compare pace."],["36 除以 3 等於 12","36 ÷ 3 = 12"],["36 減 3 等於 33","36 − 3 = 33"],"speed","c_blue","track:oval"],
    [["阻尼與回彈","Damping and bounce"],["過坡頂時車可能彈起。制震器能幫車較快穩下來，測完再比較彎道和坡道的結果。","A car can bounce at a crest. Dampers help it settle. Test the difference on both turns and hills."],["測試制震器能不能讓車更穩","Test whether dampers settle the car"],["車子彈跳就只加最高速度","Increase only top speed if the car bounces"],"curve","x_chassis","track:hills"],
    [["決賽電池策略","Finals battery strategy"],["比賽越長，後半段電力越重要。把兩種電池放在同一個配法上比較。","The second half matters more in a long final. Compare two batteries in the same build."],["用相同的車比較兩種電池","Compare two batteries in the same car"],["同時換電池、車殼和齒輪","Change battery, shell, and gears together"],"energy","x_battery","x_motor"],
    [["安排決賽加速","Plan a finals boost"],["先在練習記下最長的安全直道。互動比賽時等提示再加速，讓加速維持得更久。","Find the longest safe straight in practice. In an interactive race, wait for the cue to get more from the boost."],["先找安全直道再抓時機","Scout a safe straight and time the boost"],["起跑前一直按","Tap repeatedly before the race starts"],"boost","c_blue","track:oval"],
    [["全賽道調校","Tune for the whole track"],["用測試圈找出最慢路段，再試一項改變。爬坡慢就看扭力，出彎慢就比較加速度。","Find the slowest section in a test lap and try one change. Check torque for climbs and acceleration after turns."],["從最慢的路段找改法","Tune for the slowest section"],["只照別人的車買整套","Copy an entire build without testing"],"accel","x_motor","x_gears"]
  ]
].map(function (week, chapter) {
  return week.map(function (row, day) {
    var skill = SCHOOL_SKILLS[row[4]];
    return { id: "race-school-" + chapter + "-" + day, day: day, sub: ["賽車課", "Race school"], ic: "📘",
      title: row[0], skill: row[4], visual: row.slice(5),
      cards: [row[1], ["比賽應用：" + row[2][0] + "。答對可提高" + skill[0] + "。", "Race application: " + row[2][1] + ". A correct answer earns " + skill[2] + " " + skill[1] + "."]],
      quiz: [{ q: ["這場比賽，你會怎麼做？", "How would you prepare for this race?"], a: [row[2], row[3]], c: 0, why: row[1] }]
    };
  });
});
