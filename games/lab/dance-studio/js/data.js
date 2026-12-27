/* Dance Studio data: every pose, move, song and lesson. One pose drives BOTH the coach and the camera check.
   Sides are as seen on the TV, like a mirror: L = left side of the screen = Nora's own left arm.
   Arm angles (degrees): 0 = hanging down, 90 = straight out to the side, 180 = straight up; past 180 or below 0 = across the body.
     u = upper arm, f = forearm, z = how far the arm reaches forward (0..1, coach only)
   Body: hx = hips shift (+ = screen right, metres), cr = bend knees, w = extra half stance, kL/kR = knee lift 0..1, ln = lean (+ = screen right, degrees)
   Checks: join = hands touch, x = arms crossed, kL/kR above .5 = knee up, w above .12 = feet wide */
(function () {
  var HIP = { u: 42, f: -52, z: -.15, fz: .05 }, FIST = { u: 22, f: 158, z: .1, fz: .35 }, UP = { u: 168, f: 176 }, OUT = { u: 90, f: 90 }, DOWN = { u: 14, f: 10 };
  function mir(p) { var q = Object.assign({}, p); q.L = p.R; q.R = p.L; q.hx = -(p.hx || 0); q.ln = -(p.ln || 0); q.kL = p.kR; q.kR = p.kL; q.en = p.mEn || p.en; q.zh = p.mZh || p.zh; q.call = p.mCall || p.call; return q; }
  var P = {
    ready: { en: "Ready", zh: "準備", call: "ready", L: HIP, R: HIP },
    // Lush Life
    armOut: { en: "Arm out", zh: "手臂伸出去", call: "out", L: HIP, R: OUT, hx: .04 },
    armUp: { en: "Arm up", zh: "一隻手舉高", call: "up", L: HIP, R: UP, hx: -.04 },
    vUp: { en: "Both up", zh: "兩手舉高", call: "both up", L: { u: 150, f: 160 }, R: { u: 150, f: 160 }, hx: .05 },
    swayL: { en: "Sway left", zh: "往左搖", mEn: "Sway right", mZh: "往右搖", call: "left", mCall: "right", L: OUT, R: { u: 38, f: -82, z: .3, fz: .35 }, hx: -.11, ln: -7, cr: .04, w: .06 },
    lArmL: { en: "L-arm left", zh: "左手折成直角", mEn: "L-arm right", mZh: "右手折成直角", call: "left L", mCall: "right L", L: { u: 90, f: 180 }, R: DOWN, hx: -.07, ln: -4 },
    behind: { en: "Hand behind head", zh: "右手放頭後面", call: "behind", L: HIP, R: { u: 122, f: 246, z: -.05, fz: -.12 }, cr: .05 },
    reach: { en: "Reach out", zh: "左手伸出去", call: "reach", L: OUT, R: { u: 122, f: 246, z: -.05, fz: -.12 }, hx: -.09, w: .06 },
    fists: { en: "Fists by your chest", zh: "拳頭放胸前", call: "hop", L: FIST, R: FIST, cr: .08 },
    fistsHop: { en: "Hop!", zh: "跳一下", call: "hop", L: FIST, R: FIST, cr: .02, hop: 1 },
    star: { en: "Star pose", zh: "星星姿勢", call: "star", L: { u: 135, f: 135 }, R: { u: 135, f: 135 }, w: .22, cr: .04 },
    // APT.
    jamR: { en: "Right hand up", zh: "右手舉高", mEn: "Left hand up", mZh: "左手舉高", call: "right", mCall: "left", R: UP, L: FIST, hx: .08, cr: .03, w: .05 },
    clap: { en: "Clap", zh: "拍手", call: "clap", L: { u: 26, f: -128, z: .45, fz: .55 }, R: { u: 26, f: -128, z: .45, fz: .55 }, join: 1, jh: .3, cr: .02 },
    wipeR: { en: "Wipe your brow", zh: "擦擦額頭", call: "wipe", R: { u: 98, f: 236, z: .25, fz: .3 }, L: HIP, hx: -.05 },
    flickR: { en: "Flick it away", zh: "甩出去", call: "flick", R: { u: 98, f: 100 }, L: HIP, hx: .08, w: .05 },
    stack1: { en: "Hands low", zh: "手放肚子前", call: "low", L: { u: 14, f: -66, z: .3, fz: .5 }, R: { u: 14, f: -66, z: .3, fz: .5 }, join: 1, jh: .8, cr: .1 },
    stack3: { en: "Hands on top", zh: "手放頭頂上", call: "high", L: { u: 150, f: 212 }, R: { u: 150, f: 212 }, join: 1, jh: -1 },
    tiltL: { en: "Lean left", zh: "往左彎", mEn: "Lean right", mZh: "往右彎", call: "left", mCall: "right", L: HIP, R: { u: 158, f: 212 }, hx: .1, ln: -18 },
    cross: { en: "Cross your arms", zh: "雙手交叉", call: "cross", L: { u: 14, f: -122, z: .5, fz: .3 }, R: { u: 14, f: -122, z: .36, fz: .2 }, x: 1 },
    kneeL: { en: "Left knee up", zh: "左膝抬高", mEn: "Right knee up", mZh: "右膝抬高", call: "left knee", mCall: "right knee", L: FIST, R: FIST, kL: 1, hx: .07 },
    armsUp: { en: "Arms up", zh: "手舉高", call: "up", L: UP, R: UP },
    armsDown: { en: "Arms down", zh: "手放下", call: "down", L: DOWN, R: DOWN, cr: .1 },
    dj: { en: "DJ time", zh: "當 DJ", call: "D J", R: { u: 78, f: 214, z: .05, fz: .05 }, L: { u: 62, f: 88, z: .25, fz: .2 }, hx: -.05, w: .06, cr: .03 },
    // Shivers
    open: { en: "Jump open", zh: "跳開站好", call: "open", L: { u: 48, f: 48 }, R: { u: 48, f: 48 }, w: .22, cr: .07, hop: 1 },
    hipL: { en: "Hips left", zh: "屁股往左", mEn: "Hips right", mZh: "屁股往右", call: "left", mCall: "right", L: { u: 92, f: 92 }, R: HIP, hx: -.13, ln: 5, w: .16, cr: .03 },
    rollUp: { en: "Roll up", zh: "轉上去", call: "roll up", L: { u: 165, f: 172 }, R: { u: 165, f: 172 }, w: .1 },
    stepL: { en: "Step left", zh: "往左踏", mEn: "Step right", mZh: "往右踏", call: "step", mCall: "step", L: { u: 132, f: 134 }, R: { u: 46, f: 46 }, hx: -.15, ln: -4 }
  };
  [["swayR", "swayL"], ["lArmR", "lArmL"], ["jamL", "jamR"], ["wipeL", "wipeR"], ["flickL", "flickR"], ["tiltR", "tiltL"], ["kneeR", "kneeL"], ["hipR", "hipL"], ["stepR", "stepL"]].forEach(function (m) { P[m[0]] = mir(P[m[1]]); });
  // stack2 = clap at the chest, hug = crossed arms
  P.stack2 = Object.assign({}, P.clap, { en: "Hands in the middle", zh: "手放胸前", call: "middle" });
  P.hug = Object.assign({}, P.cross, { en: "Brr, hug yourself", zh: "好冷，抱抱自己", call: "brr", shiver: 1, cr: .08 });
  Object.keys(P).forEach(function (k) { P[k].id = k; });

  /* seq: [pose, beats]. tip = what the coach says before the demo. zh pairs carry zhuyin for the screen. */
  var M = {
    ll1: { en: "Circle and up", zh: [["畫", "ㄏㄨㄚˋ"], ["圈", "ㄑㄩㄢ"], ["舉", "ㄐㄩˇ"], ["高", "ㄍㄠ"]], tip: "One hand on your hip. Swing the other arm out, then up. Next time, both hands go up!", tipZh: "一手叉腰。另一手往外甩，再往上。下一次，兩手一起舉高！", seq: [["armOut", 2], ["armUp", 2], ["armOut", 2], ["vUp", 2]] },
    ll2: { en: "Sunny sway", zh: [["陽", "ㄧㄤˊ"], ["光", "ㄍㄨㄤ"], ["搖", "ㄧㄠˊ"], ["擺", "ㄅㄞˇ"]], tip: "Sway side to side. Stretch the outside arm long, and bring the other hand to your tummy.", tipZh: "左右搖擺。外面的手伸長，另一隻手放到肚子前。", seq: [["swayL", 2], ["swayR", 2], ["swayL", 2], ["swayR", 2]] },
    ll3: { en: "L-arms and reach", zh: [["直", "ㄓˊ"], ["角", "ㄐㄧㄠˇ"], ["手", "ㄕㄡˇ"], ["臂", "ㄅㄧˋ"]], tip: "Bend your left arm like the letter L, then your right arm. Then one hand goes behind your head, and you reach out!", tipZh: "左手折成英文字母 L，再換右手。接著一手放頭後面，另一手伸出去！", seq: [["lArmL", 2], ["lArmR", 2], ["behind", 2], ["reach", 2]] },
    ll4: { en: "Hop, hop, star", zh: [["跳", "ㄊㄧㄠˋ"], ["跳", "ㄊㄧㄠˋ"], ["星", "ㄒㄧㄥ"], ["星", "˙ㄒㄧㄥ"]], tip: "Fists by your chest. Hop, hop! Then jump out into a big star and hold it.", tipZh: "拳頭放胸前。跳，跳！然後跳成一個大星星，停住。", seq: [["fists", 2], ["fistsHop", 2], ["star", 4]] },
    ap1: { en: "Jam, jam, jam, clap", zh: [["舉", "ㄐㄩˇ"], ["手", "ㄕㄡˇ"], ["拍", "ㄆㄞ"], ["手", "ㄕㄡˇ"]], tip: "Hands go right, left, right, clap! Then left, right, left, clap!", tipZh: "右，左，右，拍手！換邊，左，右，左，拍手！", seq: [["jamR", 2], ["jamL", 2], ["jamR", 2], ["clap", 2], ["jamL", 2], ["jamR", 2], ["jamL", 2], ["clap", 2]] },
    ap2: { en: "Wipe and flick", zh: [["擦", "ㄘㄚ"], ["汗", "ㄏㄢˋ"], ["甩", "ㄕㄨㄞˇ"], ["手", "ㄕㄡˇ"]], tip: "Phew! Wipe your brow, then flick it away. Then the other side.", tipZh: "呼！擦擦額頭，再甩出去。換另一邊。", seq: [["wipeR", 2], ["flickR", 2], ["wipeL", 2], ["flickL", 2]] },
    ap3: { en: "Stack it up", zh: [["疊", "ㄉㄧㄝˊ"], ["高", "ㄍㄠ"], ["高", "ㄍㄠ"]], tip: "Build a tower with your hands. Low, middle, high, then open into a star!", tipZh: "用手蓋一座高塔。低，中，高，然後打開變星星！", seq: [["stack1", 2], ["stack2", 2], ["stack3", 2], ["star", 2]] },
    ap4: { en: "Rainbow lean", zh: [["彩", "ㄘㄞˇ"], ["虹", "ㄏㄨㄥˊ"], ["彎", "ㄨㄢ"], ["腰", "ㄧㄠ"]], tip: "Make a rainbow over your head and lean. Left, right, left, then cross your arms.", tipZh: "手在頭上畫一道彩虹，彎腰。左，右，左，雙手交叉。", seq: [["tiltL", 2], ["tiltR", 2], ["tiltL", 2], ["cross", 2]] },
    ap5: { en: "Knee pops", zh: [["抬", "ㄊㄞˊ"], ["膝", "ㄒㄧ"], ["蓋", "ㄍㄞˋ"]], tip: "Left knee up, down, right knee up, down. Keep your fists by your chest.", tipZh: "左膝抬高，放下，右膝抬高，放下。拳頭放胸前。", seq: [["kneeL", 2], ["fists", 2], ["kneeR", 2], ["fists", 2]] },
    ap6: { en: "Pump it", zh: [["上", "ㄕㄤˋ"], ["上", "ㄕㄤˋ"], ["下", "ㄒㄧㄚˋ"], ["下", "ㄒㄧㄚˋ"]], tip: "Arms all the way up, then all the way down. Bend your knees when you go down!", tipZh: "手臂舉到最高，再放到最低。往下的時候膝蓋彎一彎！", seq: [["armsUp", 2], ["armsDown", 2], ["armsUp", 2], ["armsDown", 2]] },
    ap7: { en: "Cross and DJ", zh: [["交", "ㄐㄧㄠ"], ["叉", "ㄔㄚ"], ["刷", "ㄕㄨㄚ"], ["碟", "ㄉㄧㄝˊ"]], tip: "Cross your arms. Now be the DJ: one hand on your headphones, one hand on the record. Finish with a star!", tipZh: "雙手交叉。現在你是 DJ：一手扶耳機，一手轉唱片。最後變星星！", seq: [["cross", 2], ["dj", 4], ["star", 2]] },
    sh1: { en: "Jump and hips", zh: [["跳", "ㄊㄧㄠˋ"], ["開", "ㄎㄞ"], ["搖", "ㄧㄠˊ"], ["臀", "ㄊㄨㄣˊ"]], tip: "Jump your feet open. Hips left, hips right, then roll your arms up.", tipZh: "兩腳跳開。屁股往左，往右，然後兩手往上轉。", seq: [["open", 2], ["hipL", 2], ["hipR", 2], ["rollUp", 2]] },
    sh2: { en: "Cha-cha swing", zh: [["恰", "ㄑㄧㄚˋ"], ["恰", "ㄑㄧㄚˋ"], ["搖", "ㄧㄠˊ"], ["擺", "ㄅㄞˇ"]], tip: "Swing both arms to the left, cha cha cha. Then to the right, cha cha cha.", tipZh: "兩手往左甩，恰恰恰。再往右甩，恰恰恰。", seq: [["swayL", 2], ["fists", 2], ["swayR", 2], ["fists", 2]] },
    sh3: { en: "Step and shine", zh: [["踏", "ㄊㄚˋ"], ["步", "ㄅㄨˋ"], ["閃", "ㄕㄢˇ"], ["亮", "ㄌㄧㄤˋ"]], tip: "Step to the side and draw a long line with your arms, one up and one down. Then switch.", tipZh: "往旁邊踏一步，兩手拉成一條長長的斜線，一上一下。然後換邊。", seq: [["stepL", 2], ["stepR", 2], ["stepL", 2], ["stepR", 2]] },
    sh4: { en: "Brr, shiver!", zh: [["冷", "ㄌㄥˇ"], ["得", "˙ㄉㄜ"], ["發", "ㄈㄚ"], ["抖", "ㄉㄡˇ"]], tip: "Brr! Hug yourself and shiver. Burst up! Shiver again, and finish with a star.", tipZh: "好冷！抱住自己發抖。手舉高！再抖一次，最後變星星。", seq: [["hug", 2], ["armsUp", 2], ["hug", 2], ["star", 2]] }
  };
  Object.keys(M).forEach(function (k) { M[k].id = k; });

  /* Tempo and start times come from the caption timing of each video (they fit 98 / 149 / 141 bpm); the beat tap on the first show fixes the last bit.
     parts = the moves taught together before dancing them to the song, in the same order as the show.
     show = [move ids or "free"], start = second in the video where beat 1 of the show falls. */
  var SONGS = [
    { id: "lush", en: "Lush Life", by: "Zara Larsson", bpm: 98, color: "#e8590c", color2: "#ffd43b", yt: "5xjhNvbSkNU", ytBy: "Sarah Reilly Dance", start: 4.16,
      parts: [["ll1", "ll2"], ["ll3", "ll4"]], show: ["ll1", "ll2", "ll3", "ll4", "ll1", "ll2", "ll3", "ll4", "free", "ll1", "ll2", "ll3", "ll4"], chords: [57, 65, 60, 67] },
    { id: "apt", en: "APT.", by: "ROSÉ & Bruno Mars", bpm: 149, color: "#d6336c", color2: "#ff8fab", yt: "LPdrNeH05SQ", ytBy: "KIDZ BOP", start: 27.04,
      parts: [["ap1", "ap2"], ["ap3", "ap4"], ["ap5", "ap6", "ap7"]], show: ["ap1", "ap2", "ap3", "ap4", "ap5", "ap6", "ap7", "free", "free", "free", "free", "ap1", "ap2", "ap3", "ap4", "ap5", "ap6", "ap7"], chords: [60, 65, 57, 67] },
    { id: "shivers", en: "Shivers", by: "Ed Sheeran", bpm: 141, color: "#1c7ed6", color2: "#74c0fc", yt: "d3u1UokDo_o", ytBy: "KIDZ BOP", start: 28.19,
      parts: [["sh1", "sh2"], ["sh3", "sh4"]], show: ["sh1", "sh2", "sh3", "sh4", "sh1", "sh2", "sh3", "sh4", "sh1", "sh2", "sh3", "sh4", "sh1", "sh2", "sh3", "sh4"], chords: [59, 67, 62, 57] }
  ];
  /* one flat list of timed poses: [{pose, beat, len, move}] */
  function build(ids) { var b = 0, out = []; ids.forEach(function (id) { if (id === "free") { out.push({ pose: null, beat: b, len: 8, move: null }); b += 8; return; } M[id].seq.forEach(function (s) { out.push({ pose: P[s[0]], beat: b, len: s[1], move: M[id] }); b += s[1]; }); }); out.beats = b; return out; }
  SONGS.forEach(function (s) { s.moves = [].concat.apply([], s.parts); });
  window.DATA = { P: P, M: M, SONGS: SONGS, build: build };
})();
