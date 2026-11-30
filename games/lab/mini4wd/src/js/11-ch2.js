/* ===== Chapter 2: build your own car. Town map, day planner, store, home, school, job, cups ===== */
var C2S = { // state helpers
  fresh: function () { return { money: C2.START_MONEY, day: 0, slot: 0, hasKit: false, build: null, owned: {}, toolbox: [], trophies: [], lessons: {}, tests: {}, cups: {}, events: {}, coupon: 0, best: {}, gifts: [], intro: false, paid: {}, schoolFirst: true }; },
  get: function () { var k = G.kd; if (!k.c2) k.c2 = this.fresh(); return k.c2; },
  week: function (c) { return Math.floor(c.day / 7) + 1; },
  dow: function (c) { return c.day % 7; },
  has: function (c, slot, v) { return !!(c.owned[slot + ":" + v] || (v === "stock" && c.hasKit && C2.KIT.build[slot] === v)); },
  give: function (c, slot, v) { c.owned[slot + ":" + v] = (c.owned[slot + ":" + v] || 0) + 1; },
  part: function (slot, v) { return C2.PARTS[slot].filter(function (p) { return p.v === v; })[0]; },
  won: function (c, cup) {
    var result = c.cups[cup.id];
    return !!(result && result.place === 1 && !result.out);
  },
  unlocked: function (c, p) {
    return !!p && (!p.chapter || this.chapter(c) >= p.chapter || this.has(c, p.slot, p.v));
  },
  campaignChapter: function (c) { var next = this.nextCup(c); return next ? next.chapter : 5; },
  chapter: function (c) { return Math.max(2, this.campaignChapter(c)); },
  syncSchoolWeek: function (c) {
    var chapter = this.campaignChapter(c);
    if (chapter === c.schoolChapter) return false;
    if (c.schoolChapter && chapter > c.schoolChapter) {
      c.day = Math.max(c.day + (7 - this.dow(c)) % 7, (chapter - 1) * 7);
      c.slot = 0;
      c.schoolFirst = true; // each new chapter opens with Monday-morning school
    }
    c.schoolChapter = chapter;
    return true;
  },
  schoolEffects: function (c) {
    var earned = c.schoolSkills || {}, effects = {};
    CAMPAIGN_SCHOOL.flat().forEach(function (lesson) {
      if (earned[lesson.id]) effects[lesson.skill] = (effects[lesson.skill] || 0) + 1;
    });
    return effects;
  },
  raceBuild: function (c, build) {
    return Object.assign({}, Team.build(c, build), { schoolTune: this.schoolEffects(c) });
  },
  missingParts: function (c) {
    if (!c.hasKit || !c.build) return C2.SLOTS.filter(function (slot) { return slot[0] !== "wing" && slot[0] !== "damper"; });
    return C2.SLOTS.filter(function (slot) {
      var key = slot[0], value = c.build[key];
      if (c.pending && c.pending.indexOf(key) >= 0) return true;
      if (key === "wing" || key === "damper") return false;
      if (value == null && (key === "chassis" || key === "battery")) value = "stock";
      return value === "no" || !C2S.has(c, key, value) || !C2S.unlocked(c, C2S.part(key, value));
    });
  },
  nextCup: function (c) {
    return C2.CUPS.find(function (cup) { return !C2S.won(c, cup); });
  },
  sellPrice: function (p) { return Math.round(p.price * 0.8 / 5) * 5; },
  lvl: function (c, id) { return Math.min(4, this.week(c) - 1 + Math.floor(((c.shifts || {})[id] || 0) / 3)); }, // job level 0-4
  shiftDone: function (c, id, was) { c.shifts = c.shifts || {}; c.shifts[id] = (c.shifts[id] || 0) + 1; return this.lvl(c, id) > was; },
  testA: function (c) { var t = c.tests[this.week(c)]; return !!(t && t.a); }
};
function logCampaign(c, detail, cup) {
  if (G.tester || !window.KA) return;
  var wins = C2.CUPS.filter(function (race) { return C2S.won(c, race); }).length;
  var current = cup || C2S.nextCup(c) || C2.CUPS[C2.CUPS.length - 1];
  KA.progress({ where: "Chapter " + current.chapter + " · " + current.id, pct: wins / C2.CUPS.length * 100, detail: detail });
}
function clockSVG(t) { // "h:mm" -> analog clock face for the clock lessons
  var hm = t.split(":"), h = +hm[0] % 12, m = +hm[1], ha = (h + m / 60) * 30, ma = m * 6, n = "";
  for (var k = 1; k <= 12; k++) { var a = k * 30 * Math.PI / 180; n += "<text x='" + (50 + 37 * Math.sin(a)).toFixed(1) + "' y='" + (54 - 37 * Math.cos(a)).toFixed(1) + "' text-anchor='middle' font-size='11' font-weight='800'>" + k + "</text>"; }
  var hand = function (deg, len, w, col) { var a = deg * Math.PI / 180; return "<line x1='50' y1='50' x2='" + (50 + len * Math.sin(a)).toFixed(1) + "' y2='" + (50 - len * Math.cos(a)).toFixed(1) + "' stroke='" + col + "' stroke-width='" + w + "' stroke-linecap='round'/>"; };
  return "<div class='clockpic'><svg viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='#fff' stroke='#222' stroke-width='5'/>" + n + hand(ma, 34, 3.5, "#1c7ed6") + hand(ha, 22, 6, "#e03131") + "<circle cx='50' cy='50' r='4' fill='#222'/></svg></div>";
}
function schoolVisual(lesson, card, index) {
  if (lesson.visual) {
    var skill = SCHOOL_SKILLS[lesson.skill];
    return "<div class='schoolVisual schoolDiagram'>" + lesson.visual.map(function (name) {
      return "<div class='schoolExample'><img src='" + (name.indexOf("track:") === 0 ? trackMap(name.slice(6)) : A(name)) + "' alt=''></div>";
    }).join("") + "<div class='schoolExample'><strong class='schoolSign'>" + skill[2] + "</strong>" +
      bi(skill[0], skill[1]) + "</div></div>";
  }
  var title = lesson.title[1];
  function art(name) { return "<img src='" + A(name) + "' alt=''>"; }
  function item(content, z, e) { return "<div class='schoolExample'>" + content + (z ? bi(z, e) : "") + "</div>"; }
  function sign(value) { return "<strong class='schoolSign'>" + value + "</strong>"; }
  function steps(entries) { return entries.map(function (entry) { return item(sign(entry[0]), entry[1], entry[2]); }).join("<span class='schoolArrow' aria-hidden='true'>→</span>"); }
  function racingLine(missed, twoPaths) {
    return "<svg class='schoolTrack' viewBox='0 0 300 140' aria-label='賽道示意圖 · Track diagram'>" +
      "<defs><marker id='schoolArrow' markerWidth='6' markerHeight='6' refX='4' refY='3' orient='auto'><path d='M0 0L6 3L0 6Z' fill='context-stroke'/></marker></defs>" +
      "<path d='M35 101H143Q208 101 208 37' fill='none' stroke='#18334d' stroke-width='40' stroke-linecap='round'/>" +
      "<path d='M35 101H143Q208 101 208 37' fill='none' stroke='#e0edf4' stroke-width='35' stroke-linecap='round'/>" +
      (missed || twoPaths ? "<path d='M49 101H258' fill='none' stroke='#aa2529' stroke-width='5' stroke-dasharray='9 5' marker-end='url(#schoolArrow)'/>" : "") +
      (!missed || twoPaths ? "<path d='M49 101H143Q208 101 208 29' fill='none' stroke='#16734d' stroke-width='5' marker-end='url(#schoolArrow)'/>" : "") +
      "</svg>";
  }
  function gearGroups(size, groups) {
    if (index === 0) {
      return item("<svg viewBox='-43 -43 86 86' aria-label='Gear teeth'><path fill='#b5d8f2' stroke='#173654' stroke-width='2' d='" +
        gearSVG(10, 25) + "'/><circle cx='0' cy='0' r='7' fill='#173654'/><path d='M0 -41V-28' stroke='#a32628' stroke-width='4'/></svg>", "一個齒", "One tooth");
    }
    return Array.from({ length: groups }, function (_, group) {
      return item("<div class='schoolDots'>" + "<i></i>".repeat(size) + "</div>", String((group + 1) * size), String((group + 1) * size));
    }).join(sign("+"));
  }
  var graphic;
  switch (title) {
    case "Friction and tires":
      graphic = item(art("L_rear_tire_soft"), "軟輪胎", "Soft tire") + item(racingLine(index === 2, index === 0), "彎中的路線", "Path through a turn") + item(art("L_rear_tire_hard"), "硬輪胎", "Hard tire");
      break;
    case "How much do parts cost?":
      graphic = index === 0 ? item(art("x_tires"), "輪胎 160 元", "Tires · NT$160") + item(art("x_rollers"), "滾輪 140 元", "Rollers · NT$140") :
        index === 1 ? item(art("x_tires"), "160 元", "NT$160") + sign("+") + item(art("x_rollers"), "140 元", "NT$140") + sign("=") + item(sign("300"), "合計", "Total") :
        item(sign("500"), "付款", "Pay") + sign("−") + item(sign("300"), "花費", "Cost") + sign("=") + item(sign("200"), "找回", "Change");
      break;
    case "Part words in English":
    case "Part words in Chinese":
      graphic = index === 0 ? item(art("x_motor"), "馬達", "Motor") : index === 1 ? item(art("x_battery"), "電池", "Battery") :
        item(art("x_gears"), "齒輪", "Gear") + item(art("x_tires"), "輪胎", "Tire") + item(art("x_rollers"), "滾輪", "Roller");
      break;
    case "Batteries and circuits":
      graphic = item(art("x_battery"), "電池", "Battery") + item("<svg viewBox='0 0 120 66' aria-label='Circuit'><path d='M20 21V53H100V21H75 M45 21H20' fill='none' stroke='#173654' stroke-width='5'/><path d='" +
        (index === 2 ? "M45 21L72 6" : "M45 21H75") + "' stroke='#275a89' stroke-width='5'/><circle cx='61' cy='53' r='9' fill='" +
        (index === 2 ? "#adb5bd" : "#ffd43b") + "' stroke='#173654' stroke-width='3'/></svg>", index === 2 ? "電路斷開" : "完整電路", index === 2 ? "Open circuit" : "Closed circuit") +
        item(art("x_motor"), index === 2 ? "馬達停止" : "馬達轉動", index === 2 ? "Motor stops" : "Motor runs");
      break;
    case "Reading the clock":
      graphic = item(clockSVG(card[2]), card[2], card[2]) +
        (index === 0 ? item(sign("3:00"), "短針看小時，長針看分鐘", "Short hand: hours. Long hand: minutes.") :
          index === 1 ? item(sign("12 → 6"), "整點到半點", "O’clock to half past") :
          steps([["8:30", "到達", "Arrive"], ["9:00", "開賽", "Race starts"]]));
      break;
    case "Team colors":
      graphic = (index === 0 ? [["blue", "藍色"]] : index === 1 ? [["red", "紅色"], ["green", "綠色"], ["yellow", "黃色"]] :
        [["red", "紅色"], ["green", "綠色"]]).map(function (color) {
          return item(index === 2 ? art("c_" + color[0]) : "<i class='colorSample " + color[0] + "'></i>", color[1], color[0]);
        }).join("");
      break;
    case "Opposites":
      graphic = index === 0 ? item(sign("≫"), "快", "Fast") + item(sign("›"), "慢", "Slow") :
        index === 1 ? item("<i class='sampleBig'></i>", "大", "Big") + item("<i class='sampleSmall'></i>", "小", "Small") +
        item("<i class='schoolLength long'></i>", "長", "Long") + item("<i class='schoolLength'></i>", "短", "Short") :
        item(sign("↗"), "上坡", "Uphill") + item(sign("↘"), "下坡", "Downhill");
      break;
    case "Why cars fly off curves":
      graphic = item(racingLine(index !== 2, false), index === 2 ? "留在彎道" : "想直直走", index === 2 ? "Stays in the turn" : "Keeps moving straight") +
        item(art(index === 2 ? "x_tires" : "c_blue"), index === 2 ? "軟輪胎抓地" : "車子", index === 2 ? "Soft tire grip" : "Car");
      break;
    case "Rollers and walls":
      graphic = item(art("x_rollers"), "滾輪", "Roller") + item(racingLine(index === 2, false), index === 0 ? "跑道側牆" : index === 1 ? "沿著牆過彎" : "沒有滾輪", index === 0 ? "Track wall" : index === 1 ? "Follows the wall" : "Without rollers");
      break;
    case "Counting gear teeth":
      graphic = gearGroups(index === 1 ? 2 : 5, 4);
      break;
    case "Laps and distance":
      graphic = item("<img src='" + trackMap("oval") + "' alt=''>", "一圈 20 公尺", "One lap · 20 m") +
        (index === 0 ? "" : item(sign(index === 1 ? "20 + 20 + 20 = 60" : "20 × 3 = 60"), "三圈 60 公尺", "Three laps · 60 m"));
      break;
    case "Directions":
    case "Left, right, front, back":
      graphic = index === 0 ? item(sign("←"), "左", "Left") + item(art("c_blue")) + item(sign("→"), "右", "Right") :
        index === 1 ? (title === "Directions" ? item(sign("↑"), "直走", "Straight") + item(sign("↰"), "轉彎", "Turn") :
          item(sign("↑"), "前", "Front") + item(art("c_blue")) + item(sign("↓"), "後", "Back")) :
        item(sign(title === "Directions" ? "↰" : "↱"), title === "Directions" ? "左轉" : "右轉", title === "Directions" ? "Turn left" : "Turn right");
      break;
    case "fast, faster, fastest":
      graphic = ["Fast", "Faster", "Fastest"].slice(0, index + 1).map(function (word, rank) {
        return item(art(["c_blue", "c_green", "c_red"][rank]) + "<div class='schoolSpeed'><i style='width:" + (42 + rank * 27) + "%'></i></div>", ["快", "比較快", "最快"][rank], word);
      }).join("");
      break;
    case "City words":
      graphic = index === 0 ? item(art("travel/scene-2"), "大樓和馬路", "Buildings and roads") : index === 1 ?
        item("<i class='colorSample red'></i>", "紅燈停", "Red: stop") + item("<i class='colorSample green'></i>", "綠燈走", "Green: go") :
        item(sign("←"), "看左邊", "Look left") + item(sign("→"), "看右邊", "Look right");
      break;
  }
  return "<div class='schoolVisual schoolDiagram'>" + graphic + "</div>";
}
function R(n) { return (Math.random() * n) | 0; }
function stars(l) { return "⭐".repeat(l + 1); }
function lvlNote(up, id) { var l = C2S.lvl(C2S.get(), id); return up ? "<div class='tip lvup'>🆙 " + bi("升級了！現在是 " + stars(l) + "，工作變難，薪水多 10 元！", "Level up! Now " + stars(l) + ": harder work, NT$10 more pay!") + "</div>" : ""; }
function seqBind(order) { // tap buttons in a given order; a wrong tap counts as a try but the button stays
  var fn = function (cd, right, wrong) { var i = 0;
    $$("[data-a]", cd).forEach(function (b) { b.onclick = function () { if (b.classList.contains("ok")) return;
      if (b.dataset.a === String(order[i])) { b.classList.add("ok"); b.insertAdjacentHTML("beforeend", "<em class='ord'>" + (i + 1) + "</em>"); sfx("tap"); i++; if (i >= order.length) right(); }
      else { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 700); wrong(null); } }; }); };
  fn.order = order; return fn;
}
function seqReveal(order) { return function (cd) { $$("[data-a]", cd).forEach(function (b) { var k = order.map(String).indexOf(b.dataset.a); if (k >= 0 && !b.classList.contains("ok")) { b.classList.add("ok"); b.insertAdjacentHTML("beforeend", "<em class='ord'>" + (k + 1) + "</em>"); } }); }; }
function custFace(w) { return "<span class='cface'><img src='assets/cust/" + w.id + ".webp' alt='' onerror='this.remove()'><i>" + w.ic + "</i></span>"; }
function money(n) { return "NT$" + n; }
function chunks(items, n) { var out = ""; for (var i = 0; i < items.length; i += n) out += "<div class='c2parts compact'>" + items.slice(i, i + n).join("") + "</div>"; return out; }
function partCols() { var cd = $("#c2Card"); return Math.max(3, Math.floor(((cd && cd.clientWidth) || 600) - 40) / 128 | 0); } // one row per block
function partImg(slot, p) { return p.asset ? A(p.asset) : p.art ? A("b/" + p.v + "_orig") : slot === "body" ? A("L_top_body_" + p.v) : CarArt.icon(slot, p.v); }
function slotIcon(slot) { // v3.5.2: a small picture on each part-type tab
  var list = (C2.PARTS[slot] || []).filter(function (p) { return p.v !== "no" && p.v !== "none" && !(slot === "damper" && p.v === "stock"); });
  return list.length ? "<img class='slotIc' src='" + Assembly.img(slot, list[0]) + "' alt=''>" : "";
}
function byPrice(a, b) { return a.price - b.price; }
var PART_METRICS = [
  ["top", "最高速度", "Top speed"], ["accel", "加速度", "Acceleration"], ["hill", "爬坡力", "Hill power"],
  ["curve", "彎道穩定", "Corner stability"], ["grip", "輪胎抓地力", "Tire grip"], ["endurance", "續航力", "Endurance"]
];
function partComparison(base, next, compact) {
  var before = carStats(base), after = carStats(next);
  return PART_METRICS.map(function (metric) {
    var key = metric[0], first = before[key], second = after[key];
    var delta = Math.round((second / first - 1) * 100);
    if (compact && (!delta || Math.abs(delta) < 2)) return "";
    var change = (delta > 0 ? "+" : "") + delta + "%";
    return "<div class='partDelta " + (delta > 0 ? "gain" : delta < 0 ? "loss" : "") + "'>" +
      bi(metric[1], metric[2]) + (compact ? "" : "<span>" + first.toFixed(2) + " → " + second.toFixed(2) + "</span>") +
      "<strong>" + change + "</strong></div>";
  }).join("");
}
function storeBars(base, next) {
  var before = carStats(base), after = carStats(next), maxima = [32, 24, 2, 28, 1.6, 1.8];
  return PART_METRICS.map(function (metric, i) {
    var key = metric[0], pct = function (value) { return Math.min(100, value / maxima[i] * 100).toFixed(1); };
    var old = pct(before[key]), preview = pct(after[key]);
    return "<div class='storeStat'><span>" + bi(metric[1], metric[2]) + "</span><span class='bar'><i style='width:" +
      preview + "%'></i>" + (old !== preview ? "<em style='left:" + old + "%'></em>" : "") + "</span></div>";
  }).join("");
}
function partTags(slot, value) {
  var base = C2S.get().build;
  return base ? "<span class='tags readableTags'>" + partComparison(base, Object.assign({}, base, { [slot]: value }), true) + "</span>" : "";
}
function dish(m, big) { return "<img class='food" + (big ? " big" : "") + "' src='" + A("food/" + m.id) + "' alt=''>"; } // Gemini food art, each in its own bowl, plate, cup or steamer
function cash(v) { return v >= 100 ? "<span class='bill b" + v + "'>" + v + "</span>" : "<span class='coin c" + v + "'>" + v + "</span>"; }
/* track map picture: grey road, red curves (darker = tighter), orange hills, checkered start */
var TRACKNOTE = {
  oval: ["直線很長，彎道很寬：最高速度最重要！", "Long straights, wide curves: top speed matters most!"],
  twisty: ["很多急彎：要抓地力、滾輪和尾翼。", "Lots of tight curves: grip, rollers and a wing help."],
  hills: ["兩個大坡：要有力氣（扭力、齒輪）。", "Two big hills: you need push (torque, gears)."],
  classic: ["直線、彎道和一個坡。", "Straights, curves and one hill."] };
var _tmap = {};
function trackMap(id) {
  if (_tmap[id]) return _tmap[id];
  var T = TRACKS[id], b = T.box, W = 320, H = 200, m = 16, sc = Math.min((W - 2 * m) / (b[2] - b[0] + 8), (H - 2 * m) / (b[3] - b[1] + 8));
  var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var x = cv.getContext("2d");
  function X(p) { return m + (p.x - b[0] + 4) * sc; } function Y(p) { return H - m - (p.y - b[1] + 4) * sc; }
  x.fillStyle = "#2f9e44"; rr(x, 2, 2, W - 4, H - 4, 18); x.fill(); x.lineJoin = x.lineCap = "round";
  function path(f, col, wid) { x.strokeStyle = col; x.lineWidth = wid; var on = false; x.beginPath();
    T.pts.forEach(function (p, i) { if (f(p)) { if (!on) x.moveTo(X(p), Y(p)); else x.lineTo(X(p), Y(p)); on = true; } else { if (on) { x.stroke(); x.beginPath(); } on = false; } }); if (on) x.stroke(); }
  path(function () { return true; }, "#111", 7.6 * sc + 6); path(function () { return true; }, "#dee2e6", 7.6 * sc);
  path(function (p) { return p.type === "C" || p.type === "R"; }, "rgba(224,49,49,.75)", 7.6 * sc * 0.55);
  path(function (p) { return (p.type === "C" || p.type === "R") && p.rad < 9; }, "#a61e1e", 7.6 * sc * 0.55);
  path(function (p) { return p.type === "H"; }, "#f76707", 7.6 * sc * 0.6);
  var s0 = T.pts[0]; x.save(); x.translate(X(s0), Y(s0)); x.fillStyle = "#fff"; x.fillRect(-3, -7.6 * sc / 2, 6, 7.6 * sc); x.fillStyle = "#111"; for (var i = 0; i < 4; i++) x.fillRect(i % 2 ? 0 : -3, -7.6 * sc / 2 + i * 7.6 * sc / 4, 3, 7.6 * sc / 4); x.restore();
  x.font = "900 13px system-ui"; x.fillStyle = "#fff"; x.textAlign = "left";
  x.fillText("🟥 彎道 curve  🟧 坡 hill  🏁", 10, H - 8);
  return (_tmap[id] = cv.toDataURL());
}
function trackCard(id, best) {
  var T = TRACKS[id];
  return "<div class='trk'><img src='" + trackMap(id) + "' alt=''><div><b>" + bi(T.zh, T.en) + "</b><div class='tn'>" + bi(TRACKNOTE[id][0], TRACKNOTE[id][1]) + "</div>" + (best ? "<div class='pr'>⏱ " + best.toFixed(1) + "s</div>" : "") + "</div></div>";
} // small blocks so the pager can split long lists

var C2G = {
  /* ---------- screen frame ---------- */
  // which music each place plays
  LOCS: { town: "town", calendarScreen: "town", schoolReview: "school", school: "school", lesson: "school", test: "school", quiz: "school", home: "home", sleep: "home", store: "store", shop: "store", event: "store", testResult: "store", work: "work", noodle: "work", job: "work", deliver: "work", bank: "work", wash: "work", books: "work", cup: "story", pit: "story", cupResult: "story", route: "story", scout: "story", crew: "story", fieldLesson: "story", pitLesson: "story" },
  frame: function (title) {
    $("#sC2").classList.remove("fullLesson", "catalogOpen", "kitShowcase", "plannerOpen", "asmOpen");
    var c = C2S.get(), d = C2.DAYS[C2S.dow(c)], sl = C2.SLOTNAMES[Math.min(2, c.slot)];
    var chapter = C2S.campaignChapter(c);
    $("#c2When").innerHTML = "<span aria-hidden='true'>📅</span>" + bi("第" + chapter + "章 · " + d[0] + " " + (c.slot > 2 ? "晚上" : sl[0]),
      "Chapter " + chapter + " · " + d[1] + " · " + (c.slot > 2 ? "Night" : sl[1]));
    $("#c2When").onclick = function () { Read.stop(); C2G.calendarScreen(); };
    $("#c2Money").textContent = "💰 " + money(c.money);
    $("#c2Title").innerHTML = title ? bi(title[0], title[1]) : "";
    var exit = $("#workExit"), self = this;
    exit.hidden = this.loc !== "work" || !this.jobId;
    exit.innerHTML = bi("回城鎮地圖", "Back to town");
    exit.onclick = function () { self.workSession++; Read.stop(); self.town(); };
    show("sC2"); this.drawCar(); // show first: a hidden canvas has no size
  },
  drawCar: function (b) {
    var c = C2S.get(), cv = $("#c2Car"), st = $("#c2Stats"); b = b || c.build;
    var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(10, r.width * d); cv.height = Math.max(10, r.height * d);
    var x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height);
    var W = cv.width, H = cv.height, s = Math.min(W * 0.42, H * 0.5);
    if (!b) { // no car yet: show the starter kit faded, with where to get it
      x.globalAlpha = 0.28; CarArt.draw(x, C2.KIT.build, "rear", W * 0.3, H * 0.8, s * 0.9, { col: "blue" }); CarArt.draw(x, C2.KIT.build, "top", W * 0.76, H * 0.45, Math.min(W * 0.2, H * 0.45), { col: "blue", center: true });
      x.globalAlpha = 1; x.textAlign = "center"; x.fillStyle = "#1864ab"; x.font = "900 " + Math.round(H * 0.11) + "px system-ui,sans-serif";
      x.fillText("入門底盤 · " + money(C2.KIT.price), W / 2, H * 0.94, W * 0.94);
      st.innerHTML = "<b>" + bi("入門底盤套件", "Starter chassis kit") + " · " + money(C2.KIT.price) + "</b><div>" +
        bi("到模型店用遊戲幣購買。", "Buy it at the hobby store with game money.") + "</div>"; return;
    }
    if (c.pending && c.pending.length && b === c.build) x.globalAlpha = 0.3; // kit still in pieces on the bench
    CarArt.draw(x, b, "rear", W * 0.3, H * 0.88, s, { col: "blue" });   // chase-cam view
    CarArt.draw(x, b, "top", W * 0.76, H * 0.5, Math.min(W * 0.22, H * 0.5), { col: "blue", center: true }); // top view
    x.globalAlpha = 1;
    if (this.loc === "store") st.innerHTML = storeBars(b, b);
    else renderStats(st, b);
    if (G.kd.carName) {
      var name = document.createElement("b");
      name.className = "garageCarName";
      name.textContent = G.kd.carName;
      st.prepend(name);
    }
  },
  card: function (html, opt) {
    var cd = $("#c2Card");
    $("#storeCompare").hidden = true;
    $("#storeCompare").replaceChildren();
    cd.classList.remove("paged");
    cd.classList.remove("hasLab");
    cd.classList.toggle("c2Scroll", false); // v3.5.2: never scroll; Pager splits long cards into pages
    cd.__pages = cd.__act = null;
    cd.innerHTML = (this.loc === "work" && this.jobId ? "<img class='jobBanner pin' src='" + A(this.jobArt || "school-work/" + this.jobId) + "' alt=''>" : "") + html;
    cd.classList.toggle("dialogFit", !!cd.querySelector(".c2say") && !cd.querySelector(".lessonContent,.kitDisplay,.quiz,.join,.c2town,.menu,.jobBanner") && cd.children.length <= 3);
    cd.scrollTop = 0;
    setTimeout(function () { Pager.fit(cd, opt || {}); }, 0);
    return cd;
  },
  say: function (who, z, e, hideReplay) {
    var c = CAST[who];
    if (!hideReplay) Read.pair(z, e, c.pitch);
    return "<div class='c2say'>" + (c.img ? "<img src='" + A(c.img) + "' alt=''>" : "<span class='ic'>" + c.ic + "</span>") +
      "<div><b style='color:" + c.col + "'>" + zh(c.zh) + " " + esc(c.en) + "</b>" + readWords(z, e) + "</div>" +
      (hideReplay ? "" : dialogueReplay(z, e, c.pitch)) + "</div>";
  },
  advance: function () { var c = C2S.get(); c.slot++; save(); this.town(); },

  /* ---------- start ---------- */
  start: function () {
    var c = C2S.get();
    if (!c.intro) return playScene("c2intro", function () {
      c.intro = true;
      c.schoolFirst = false; // Chapter 2 opens on the hometown map first; School is the open place on Monday morning
      save();
      C2G.town();
    });
    if (c.resumeRace && c.hasKit) {
      var next = C2S.nextCup(c), self = this;
      if (next) {
        var previous = C2.CUPS[C2.CUPS.indexOf(next) - 1];
        if (previous && previous.chapter !== next.chapter && !(c.chapterEndings && c.chapterEndings[previous.chapter])) {
          return this.chapterEnding(previous.chapter, function () { self.town(); });
        }
        return this.enterCup(next);
      }
      if (!(c.chapterEndings && c.chapterEndings[5])) {
        return this.chapterEnding(5, function () { self.route(5); });
      }
      return this.route(5);
    }
    this.town();
  },
  joinList: function () {
    var c = C2S.get(), cup = C2S.nextCup(c);
    if (!cup) return "";
    return "<div class='join'><b>" + bi(cup.zh, cup.en) + "</b><div>" +
      bi(cup.location[0], cup.location[1]) + "</div><div>" +
      bi("準備一台車就可以參賽。", "Bring a car to enter.") + "</div></div>";
  },
  /* ---------- town map ---------- */
  town: function () {
    var c = C2S.get(), dow = C2S.dow(c), school = dow < 5 && c.slot === 0, night = c.slot > 2, cup = C2S.nextCup(c);
    if (C2S.syncSchoolWeek(c)) { dow = C2S.dow(c); school = dow < 5 && c.slot === 0; night = c.slot > 2; save(); }
    if (c.resumeRace) { c.resumeRace = false; save(); }
    if (c.schoolFirst && C2S.dow(c) === 0 && c.slot === 0 && this.weekLessons(C2S.campaignChapter(c))) { c.schoolFirst = false; save(); return this.school(); }
    function loc(id, ic, z, e, sub, ok) { return "<button class='loc" + (ok ? "" : " off") + "' data-l='" + id + "'" + (ok ? "" : " aria-disabled='true'") + "><span class='ic'>" + ic + "</span>" + bi(z, e) + "<small>" + sub + "</small></button>"; }
    var lockS = bi("上學時間", "School time"), lockN = bi("太晚了", "Too late");
    var schoolLesson = CAMPAIGN_SCHOOL[C2S.campaignChapter(c) - 1][dow];
    var schoolSub = school && schoolLesson ? bi(schoolLesson.title[0], schoolLesson.title[1]) : bi("自由複習", "Review lessons");
    // v3.6: illustrated hometown map (Riverside Bikeway, ChatGPT art) with 8 tappable spots at the art's numbered badges
    function spot(id, ic, z, e, sub, ok, x, y) {
      return "<button class='tSpot" + (ok ? "" : " off") + (x > 80 ? " r" : x < 20 ? " l" : "") + "' data-l='" + id + "' style='left:" + x + "%;top:" + y + "%'" +
        (ok ? "" : " aria-disabled='true'") + " aria-label='" + e + "'><span class='tIc'><b class='tEm'>" + ic + "</b>" + (ok ? "" : "<i class='tLock'>🔒</i>") + "</span><span class='tNm'>" + bi(z, e) +
        (ok ? "" : "<small>" + sub + "</small>") + "</span></button>";
    }
    // v3.8: phone name list (shown only when the map is small): what each place is, greyed + 🔒 when locked
    function leg(id, ic, z, e, sub, ok) {
      return "<button class='tLeg" + (ok ? "" : " off") + "' data-l='" + id + "'" + (ok ? "" : " aria-disabled='true'") + "><span class='tIc'><b class='tEm'>" + ic + "</b>" +
        (ok ? "" : "<i class='tLock'>🔒</i>") + "</span><span class='tLn'>" + bi(z, e) + "</span></button>";
    }
    var P = [["school", "🏫", "學校", "School", schoolSub, true, 16.1, 9.5],
      ["store", "🏪", "模型店", "Hobby store", night ? lockN : lockS, !school && !night, 35.2, 25.3],
      ["workbench", "🔧", "組裝車庫", "Garage", "", true, 51, 23.3],
      ["work", "💼", "打工", "Work", night ? lockN : lockS, !school && !night, 67.3, 28],
      ["home", "🏠", "家", "Home", lockS, !school, 16, 42.4],
      ["cup", "🏆", "比賽場", "Race arena", "", true, 53.7, 53.3],
      ["crew", "🛠", "隊友", "Teammates", "", true, 85.6, 14],
      ["route", "🗺", "旅行地圖", "Race route", "", true, 91.1, 38.4]];
    var html = "<div class='townBox'><div class='townMap'><img src='" + A("town/riverside") + "' alt='' draggable='false'>" +
      P.map(function (q) { return spot.apply(null, q); }).join("") + "</div><div class='tLegend'>" +
      P.map(function (q) { return leg.apply(null, q); }).join("") + "</div>" +
      "</div>" + this.joinList() + this.calendar(c);
    this.frame(["小鎮地圖", "Town map"]);
    var cd = this.card(html), tm = cd.querySelector(".townMap");
    if (tm) { // size the map so it fits the card without scrolling (room left for the page buttons)
      var cs = getComputedStyle(cd), w = cd.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
        h = cd.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 78;
      var box = cd.querySelector(".townBox"), full = Math.min(w, h * 16 / 9), small = full < 560, side = false;
      if (small) { side = w - 320 > Math.min(w, (h - 170) * 16 / 9); full = side ? Math.min(w - 320, h * 16 / 9) : Math.min(w, (h - 170) * 16 / 9); }
      w = Math.max(200, full); tm.style.width = w + "px"; tm.classList.toggle("small", small);
      box.classList.toggle("small", small); box.classList.toggle("side", side);
    }
    $$(".loc,.tSpot,.tLeg", cd).forEach(function (b) { b.onclick = function () { if (b.classList.contains("off")) { sfx("buzz"); return; } sfx("tap"); Read.stop(); C2G[b.dataset.l](); }; });
    if (school) Read.pair("早上要去上學喔！", "Morning: time for school!");
    else if (night) Read.pair("晚上了，回家睡覺吧。", "It's night. Go home to sleep.");
  },
  calendar: function (c) {
    var chapter = C2S.campaignChapter(c), lessons = CAMPAIGN_SCHOOL[chapter - 1], today = C2S.dow(c);
    var races = C2.CUPS.filter(function (race) { return race.chapter === chapter; });
    return "<div class='weekPlanner'>" + C2.DAYS.map(function (day, i) {
      var lesson = lessons[i], race = races.find(function (entry) { return entry.raceDay === i; });
      var current = i === today, done = lesson && c.schoolSkills && c.schoolSkills[lesson.id];
      return "<article class='weekDay" + (current ? " isToday" : "") + "'" + (current ? " aria-current='date'" : "") + "><b>" +
        bi(day[0], day[1]) + (current ? "<span class='todayStamp'>" + bi("今天", "Today") + "</span>" : "") + "</b>" +
        "<div class='weekMorning'><small>" + bi("早上", "Morning") + "</small>" +
        (lesson ? (done ? "✓ " : "") + bi(lesson.title[0], lesson.title[1]) : bi("自由複習", "Optional review")) + "</div>" +
        "<div class='weekAfternoon'><small>" + bi("下午", "Afternoon") + "</small>" +
        (race ? (C2S.won(c, race) ? "✓ " : "🏁 ") + bi(race.zh, race.en) : bi("練車、打工或探索", "Tune, work, or explore")) +
        "</div></article>";
    }).join("") + "</div><p class='weekNote'>" + bi("賽程是建議時間。贏得前一場就能參加下一場。", "Race days are suggested. Win the previous race to enter the next one.") + "</p>";
  },
  calendarScreen: function () {
    var c = C2S.get(), self = this;
    this.frame(["本週行程", "Weekly calendar"]);
    $("#sC2").classList.add("plannerOpen");
    var lesson = CAMPAIGN_SCHOOL[C2S.campaignChapter(c) - 1][C2S.dow(c)], next = C2S.nextCup(c);
    var now = c.slot > 2 ? bi("回家休息，明天再出發。", "Rest at home and start again tomorrow.") :
      c.slot === 0 && lesson ? bi("上課：" + lesson.title[0], "School: " + lesson.title[1]) :
      next && next.raceDay === C2S.dow(c) ? bi("準備參加" + next.zh, "Prepare for the " + next.en) :
      bi("可以練車、打工、探索或到學校複習。", "Tune, work, explore, or review at School.");
    this.card("<div class='weekNow'><b>" + bi("現在可以做什麼？", "What to do now") + "</b>" + now + "</div>" + this.calendar(c) + "<div class='act'><button class='btn white' id='calendarTown'>" + bi("回小鎮", "Back to town") +
      "</button><button class='btn white' id='calendarArena'>" + bi("比賽場", "Race arena") + "</button><button class='btn blue' id='calendarSchool'>" + bi("學校", "School") + "</button></div>", { scroll: true });
    $("#calendarTown").onclick = function () { self.town(); };
    $("#calendarArena").onclick = function () { self.cup(); };
    $("#calendarSchool").onclick = function () { self.school(); };
  },
  school: function () {
    var c = C2S.get(), today = CAMPAIGN_SCHOOL[C2S.campaignChapter(c) - 1][C2S.dow(c)], self = this;
    if (!today || c.slot !== 0 || (c.lessons && c.lessons[today.id])) return this.schoolReview();
    this.lesson(today, function () { self.advance(); }, today.id);
  },
  schoolReview: function (back) {
    var c = C2S.get(), chapter = C2S.campaignChapter(c), self = this;
    var review = CAMPAIGN_SCHOOL.slice(0, chapter).flat().concat(C2.LESSONS, C2.LESSONS_W[2]);
    this.frame(["自由複習", "Review lessons"]);
    var card = this.card("<div class='c2parts'>" + review.map(function (lesson, i) {
      var learned = lesson.id && c.schoolSkills && c.schoolSkills[lesson.id];
      return "<button class='btn white' data-review='" + i + "'>" + (learned ? "✓ " : "") + bi(lesson.title[0], lesson.title[1]) + "</button>";
    }).join("") + "</div><div class='act'><button class='btn white' id='reviewTown'>" +
      (typeof back === "function" ? bi("返回比賽", "Back to race") : C2S.dow(c) < 5 && c.slot === 0 ? bi("下課", "Class over") : bi("回城鎮地圖", "Back to town")) +
      "</button></div>", { scroll: true });
    $("#reviewTown").onclick = function () { Read.stop(); if (typeof back === "function") back(); else if (C2S.dow(c) < 5 && c.slot === 0) self.advance(); else self.town(); };
    $$("[data-review]", card).forEach(function (button) {
      button.onclick = function () { self.lesson(review[+button.dataset.review], function () { self.schoolReview(back); }, null, true); };
    });
  },
  weekLessons: function (w) { return CAMPAIGN_SCHOOL[Math.min(w, CAMPAIGN_SCHOOL.length) - 1]; },
  lesson: function (L, then, key, review) {
    var c = C2S.get(), i = 0, self = this;
    this.frame([L.sub[0] + "：" + L.title[0], L.sub[1] + ": " + L.title[1]]);
    $("#sC2").classList.add("fullLesson");
    var labIntro = false; // small screens: teacher's line first, then the lab on its own page
    function card() {
      if (i >= L.cards.length) return quiz();
      var cd = L.cards[i];
      var small = innerHeight < 500 || (innerWidth < 700 && innerHeight < 760);
      var labNow = L.lab && i === 0 && (!small || labIntro);
      self.card("<div class='c2sub'>" + L.ic + " " + bi(L.sub[0], L.sub[1]) + "</div>" + "<div class='wclk lessonContent" + (L.lab && i === 0 && small && labIntro ? " labOnly" : "") + "'>" + self.say("teacher", cd[0], cd[1], true) + (labNow ? "<div class='schoolLab'></div>" : L.lab && i === 0 ? "" : cd[2] || schoolVisual(L, cd, i)) + "</div>" + "<div class='act'><button class='btn white' id='lAgain' aria-label='再聽一次 · Read lesson aloud'>🔊</button><button class='btn blue' id='lNext'>" + bi("下一張", "Next") + " ▶</button></div>", { scroll: true });
      $("#c2Card").classList.toggle("hasLab", !!labNow);
      if (labNow) mountSchoolLab($(".schoolLab"), L.lab);
      $("#lNext").onclick = function () { sfx("tap"); Read.stop(); if (L.lab && i === 0 && small && !labIntro) labIntro = true; else i++; card(); };
      var instruction = $(".labInstruction .dialogueAudio");
      var lo = $(".labOnly"), z = (lo ? "" : cd[0]) + (instruction ? (lo ? "" : " ") + instruction.dataset.dialogueZh : "");
      var e = (lo ? "" : cd[1]) + (instruction ? (lo ? "" : " ") + instruction.dataset.dialogueEn : "");
      Read.pair(z, e, CAST.teacher.pitch);
      $("#lAgain").onclick = function () { Read.say(z, e, CAST.teacher.pitch); };
    }
    function quiz() {
      self.quiz(L.quiz, ["小考", "Quick quiz"], function (pts, max) {
        var reward = null;
        if (!review) c.lessons[key || L.day] = true;
        if (L.skill) {
          c.schoolSkills = c.schoolSkills || {};
          if (pts > 0 && !c.schoolSkills[L.id]) {
            c.schoolSkills[L.id] = true;
            var skill = SCHOOL_SKILLS[L.skill];
            reward = ["獲得 " + skill[0] + " " + skill[2], "Earned " + skill[2] + " " + skill[1]];
          } else if (!c.schoolSkills[L.id]) reward = ["可以複習並再試一次。", "Review and try again to earn this skill."];
        }
        save();
        if (L.bonus) self.quiz([L.bonus], ["加分想一想", "Bonus challenge"], finish, { bonus: true });
        else finish();
        function finish() {
          self.card(self.say("teacher", "上完課了！你得到 " + pts + " / " + max + " 分。" + (reward ? " " + reward[0] : ""),
            "Lesson done! You got " + pts + " / " + max + "." + (reward ? " " + reward[1] : "")) +
            "<div class='act'><button class='btn blue' id='lDone'>" + (review ? bi("返回", "Back") : then ? bi("下一節課", "Next lesson") : bi("下課", "Class over")) + " ▶</button></div>");
          sfx("win");
          $("#lDone").onclick = function () { Read.stop(); if (then) then(); else C2G.advance(); };
        }
      });
    }
    card();
  },
  testQs: function () { return shuffle(this.weekLessons(C2S.campaignChapter(C2S.get())).flatMap(function (lesson) { return lesson.quiz; })); },
  test: function (retake) {
    var c = C2S.get(), w = C2S.week(c), self = this;
    this.frame(retake ? ["在家複習再考", "Study at home: retake"] : ["星期五考試", "Friday test"]);
    this.card(this.say("teacher", "考試開始！拿到 90 分以上就是 A。", "Test time! 90% or more is an A.") + "<div class='act'><button class='btn red' id='tGo'>" + bi("開始", "Start") + " ▶</button></div>");
    $("#tGo").onclick = function () {
      Read.stop();
      self.quiz(self.testQs(), ["考試", "Test"], function (pts, max) {
        var pct = pts / max, a = pct >= C2.A_LINE, old = c.tests[w];
        if (!old || pct > old.pct) c.tests[w] = { pct: pct, a: a || (old && old.a) }; save();
        var msg = a ? ["拿到 A 了！爸爸以你為榮！", "You got an A! Dad is proud of you!"] : ["這次 " + Math.round(pct * 100) + " 分，還不是 A。回家可以複習再考一次。", "You got " + Math.round(pct * 100) + "%, not an A yet. Study at home and retake it."];
        self.card("<div class='big'>" + (a ? "🅰️" : "📝") + " " + Math.round(pct * 100) + "%</div>" + self.say(a ? "dad" : "teacher", msg[0], msg[1]) +
          "<div class='act'><button class='btn blue' id='tDone'>" + bi("好", "OK") + " ▶</button></div>");
        sfx(a ? "win" : "pop"); $("#tDone").onclick = function () { Read.stop(); C2G.advance(); };
      });
    };
  },
  /* two tries: 2 points first try, 1 point second try, then show the answer with a reason */
  quiz: function (qs, title, done, opt) {
    var i = 0, pts = 0, self = this;
    function one() {
      if (i >= qs.length) return done(pts, qs.length * 2);
      var q = qs[i], tries = 0, order = q.a.map(function (_, j) { return j; }).sort(function () { return Math.random() - 0.5; });
      var spokenQuestion = "<div class='dialogueLine'>" + readWords(q.q[0], q.q[1]) + dialogueReplay(q.q[0], q.q[1], CAST.teacher.pitch) + "</div>";
      var cd = self.card("<div class='c2sub teacherHeader'><img src='" + A(CAST.teacher.img) + "' alt=''>" + bi(title[0], title[1]) + " " + (i + 1) + " / " + qs.length + "</div><div class='quiz'>" + (q.clock || q.map ? "<div class='wclk'><div class='qq'>" + spokenQuestion + "</div>" + (q.clock ? clockSVG(q.clock) : "<img class='qmap' src='" + trackMap(q.map) + "' alt=''>") + "</div>" : "<div class='qq'>" + spokenQuestion + "</div>") + "<div class='ans'>" +
        order.map(function (j) { return "<div class='spokenAnswer'><button class='btn' data-j='" + j + "'>" + bi(q.a[j][0], q.a[j][1]) +
          "</button><button class='btn white answerAudio' data-read-answer='" + j + "' aria-label='朗讀選項 · Read this answer'>🔊</button></div>"; }).join("") + "</div><div class='why'></div></div><div class='act'>" + (opt && opt.bonus ? "<button class='btn white' id='bonusSkip'>" + bi("先跳過", "Skip for now") + "</button>" : "") + "</div>", { scroll: true });
      $$("[data-read-answer]", cd).forEach(function (button) {
        button.onclick = function () { var answer = q.a[+button.dataset.readAnswer]; Read.say(answer[0], answer[1], CAST.teacher.pitch); };
      });
      if ($("#bonusSkip")) $("#bonusSkip").onclick = function () { Read.stop(); done(pts, qs.length * 2); };
      Read.pair(q.q[0], q.q[1], CAST.teacher.pitch);
      if (!G.tester && window.KA) KA.shown();
      $$(".ans [data-j]", cd).forEach(function (b) {
        b.onclick = function () {
          if (b.disabled) return; var j = +b.dataset.j; tries++;
          if (!G.tester && window.KA) KA.answer({ qid: "school-" + q.q[1], q: q.q[1], given: q.a[j][1],
            expected: q.a[q.c][1], correct: j === q.c, tryNo: tries, topic: "School" });
          if (j === q.c) { b.classList.add("ok"); sfx("ding"); pts += tries === 1 ? 2 : 1; return next(); }
          b.classList.add("no"); b.disabled = true; sfx("buzz");
          if (tries >= 2) { $$(".ans [data-j]", cd).forEach(function (x) { if (+x.dataset.j === q.c) x.classList.add("ok"); }); next(true); }
          else Read.pair("再試一次！", "Try again!");
        };
      });
      function next(reveal) {
        $$(".ans [data-j]", cd).forEach(function (x) { x.disabled = true; });
        $(".why", cd).innerHTML = "<div class='tip dialogueLine'>" + readWords(q.why[0], q.why[1]) + dialogueReplay(q.why[0], q.why[1], CAST.teacher.pitch) + "</div>";
        var cheers = [["答對了！太棒了！", "That's right! Great job!"], ["做得好！", "Well done!"], ["你想對了！", "You figured it out!"]];
        var cheer = cheers[i % cheers.length];
        if (!reveal) $(".why", cd).insertAdjacentHTML("afterbegin", "<strong>" + bi(cheer[0], cheer[1]) + "</strong>");
        Read.pair((reveal ? "" : cheer[0]) + q.why[0], (reveal ? "" : cheer[1] + " ") + q.why[1], CAST.teacher.pitch);
        $(".act", cd).innerHTML = "<button class='btn blue' id='qNext2'>" + bi("下一題", "Next") + " ▶</button>";
        // v3.5.6: never scroll; re-page the card and open the page with the explanation and the Next button
        cd.scrollTop = 0; Pager.fit(cd, { find: function () { return $(".why", cd); } });
        $("#qNext2").onclick = function () { sfx("tap"); Read.stop(); i++; one(); };
      }
    }
    one();
  },

  /* ---------- home ---------- */
  home: function () {
    var c = C2S.get(), w = C2S.week(c), dow = C2S.dow(c), t = c.tests[w], self = this;
    var night = c.slot > 2, canRetake = t && !t.a && dow === 4;
    var shelf = c.trophies.length ? c.trophies.map(function (tr) { return "<span class='tro' title='" + esc(tr.en) + "'>" + (tr.art ? "<img src='" + A(tr.art) + "' alt=''>" : tr.ic) + "<small>" + zh(tr.zh) + "</small></span>"; }).join("") : "<i>" + bi("還沒有獎盃，加油！", "No trophies yet. You can do it!") + "</i>";
    var inv = Object.keys(c.owned).filter(function (k) { return c.owned[k] > 0; }).map(function (k) { var a = k.split(":"), p = C2S.part(a[0], a[1]); return p ? "<span class='chip'>" + zh(p.zh) + " ×" + c.owned[k] + "</span>" : ""; }).join(" ");
    var dadMsg = t && t.a ? ["這週考試拿 A，爸爸很驕傲！比賽加油！", "An A this week. Dad is proud! Good luck at the race!"] : t ? ["考試還沒拿 A。你可以複習並再考一次。", "You can study and retake the test."] : ["學校學到的知識也能用在比賽上。", "What you learn at school can help you on the track."];
    this.frame(["家", "Home"]);
    var cd = this.card(this.say("dad", dadMsg[0], dadMsg[1]) +
      "<div class='box'><b>🏆 " + bi("獎盃架", "Trophy shelf") + "</b><div class='shelf'>" + shelf + "</div></div>" +
      this.joinList() +
      "<div class='act'>" + (canRetake && !night ? "<button class='btn red' id='hStudy'>📖 " + bi("複習再考", "Study & retake") + "</button>" : "") +
      (!night ? "<button class='btn white' id='hRest'>🛋 " + bi("休息一下", "Rest a while") + "</button>" : "") +
      "<button class='btn blue' id='hSleep'>🛏 " + bi("睡覺（明天）", "Sleep (next day)") + "</button>" +
      "<button class='btn white' id='hBack'>🗺 " + bi("出門", "Go out") + "</button></div>");
    if ($("#hStudy")) $("#hStudy").onclick = function () { Read.stop(); self.test(true); };
    if ($("#hRest")) $("#hRest").onclick = function () { Read.stop(); self.advance(); };
    $("#hSleep").onclick = function () { Read.stop(); self.sleep(); };
    $("#hBack").onclick = function () { Read.stop(); if (c.slot > 2) return self.sleep(); self.town(); };
  },
  sleep: function () {
    var c = C2S.get(), self = this; c.day++; c.slot = 0; save();
    if (C2S.dow(c) === 6) { // Sunday: allowance if last week's test was an A
      var t = c.tests[C2S.week(c)], got = t && t.a && !c.paid[C2S.week(c)];
      if (got) { c.money += C2.ALLOWANCE; c.paid[C2S.week(c)] = true; save(); }
      this.frame(["星期日", "Sunday"]);
      this.card(this.say("dad", got ? "這週表現很好，零用錢 100 元給你！" : "今天星期日，好好休息，也可以去打工喔。", got ? "Great week! Here's your NT$100 allowance!" : "It's Sunday. Rest, or go to work if you like.") + "<div class='act'><button class='btn blue' id='zOk'>" + bi("好", "OK") + " ▶</button></div>");
      if (got) sfx("win"); $("#zOk").onclick = function () { Read.stop(); self.town(); }; return;
    }
    this.town();
  },

  /* ---------- store ---------- */
  store: function () {
    var c = C2S.get(), self = this;
    this.shopRuns = C2.SHOP_TESTS;
    // surprise event?
    var evs = C2.EVENTS.filter(function (e) { return !(e.once && c.events[e.id]); });
    this.shopSlot = null; this.sel = null;
    if (c.hasKit && Math.random() < 0.4 && evs.length) { var ev = evs[Math.random() * evs.length | 0]; c.events[ev.id] = (c.events[ev.id] || 0) + 1; save(); return this.event(ev, function () { self.shop("buy"); }); }
    this.shop("buy");
  },
  event: function (ev, done) {
    var c = C2S.get(), self = this;
    this.frame(["驚喜！", "Surprise!"]);
    if (ev.q) {
      var cd = this.card(this.say(ev.who, ev.zh, ev.en) + "<div class='quiz'><div class='ans'>" + ev.q.a.map(function (a, j) { return "<button class='btn' data-j='" + j + "'>" + bi(a[0], a[1]) + "</button>"; }).join("") + "</div><div class='why'></div></div><div class='act'></div>");
      var tries = 0;
      $$(".ans [data-j]", cd).forEach(function (b) { b.onclick = function () {
        if (b.disabled) return; tries++; var ok = +b.dataset.j === ev.q.c;
        if (!ok && tries < 2) { b.classList.add("no"); b.disabled = true; sfx("buzz"); return; }
        $$(".ans [data-j]", cd).forEach(function (x) { x.disabled = true; if (+x.dataset.j === ev.q.c) x.classList.add("ok"); });
        if (ok) { sfx("ding"); self.gift(ev.gift); } else sfx("buzz");
        $(".why", cd).innerHTML = "<div class='tip'>" + (ok ? "🎁 " + bi("答對了！得到 50 元！", "Correct! You get NT$50!") + "<br>" : "") + bi(ev.q.why[0], ev.q.why[1]) + "</div>";
        $(".act", cd).innerHTML = "<button class='btn blue' id='eOk'>" + bi("謝謝", "Thanks") + " ▶</button>"; Pager.fit(cd, { keep: true });
        $("#eOk").onclick = function () { Read.stop(); done(); };
      }; });
      return;
    }
    var g = ev.gift ? this.gift(ev.gift) : null;
    this.card(this.say(ev.who, ev.zh, ev.en) + (g ? "<div class='tip'>🎁 " + bi("得到：" + g.zh, "You got: " + g.en) + "</div>" : "") + "<div class='act'><button class='btn blue' id='eOk'>" + bi("謝謝", "Thanks") + " ▶</button></div>");
    sfx("win"); $("#eOk").onclick = function () { Read.stop(); done(); };
  },
  gift: function (g) {
    var c = C2S.get();
    if (g.t === "money") { c.money += g.n; save(); return { zh: g.n + " 元", en: money(g.n) }; }
    if (g.t === "sticker") { c.sticker = true; if (c.build) c.build.sticker = true; save(); return { zh: "閃亮星星貼紙", en: "Star sticker" }; }
    if (g.t === "part") { C2S.give(c, g.slot, g.v); save(); var p = C2S.part(g.slot, g.v); return { zh: p.zh, en: p.en }; }
  },
  workbench: function (slot) {
    var c = C2S.get(), missing = C2S.missingParts(c);
    this.shopSlot = slot || (missing[0] && missing[0][0]) || "body";
    this.fitTrack = null;
    this.shop(c.hasKit ? "equip" : "kit");
  },
  shop: function (tab) {
    var c = C2S.get(), self = this; tab = tab || (c.hasKit ? "buy" : "kit");
    if (tab === "design") tab = "equip";
    this.frame(tab === "equip" ? ["組裝車庫", "Assembly garage"] : ["模型店", "Hobby store"]);
    var tabs = "<div class='c2tabs'>" + [["buy", "🛒", "買零件", "Buy"], ["equip", "🔧", "組裝車庫", "Assembly garage"], ["test", "🏁", "測試", "Test"]].map(function (t) {
      return "<button class='btn " + (tab === t[0] ? "blue" : "white") + "' data-t='" + t[0] + "'>" + t[1] + " " + bi(t[2], t[3]) + "</button>"; }).join("") + "</div>";
    var body = "";
    if (!c.hasKit) {
      var K = C2.KIT;
      body = this.say("max", "從頭做一台自己的車吧！先買入門底盤套件，裡面有底盤、車殼、普通馬達、高速齒輪和硬輪胎。", "Let's build your own car from scratch! First get the starter chassis kit: chassis, body, stock motor, speed gears and hard tires.") +
        "<div class='act'><button class='btn yellowBuy' id='bKit'>" + bi("買 " + K.zh, "Buy " + K.en) + " " + money(K.price) + "</button><button class='btn white' id='bOut'>🗺 " + bi("離開", "Leave") + "</button></div>";
      var kitParts = [["x_chassis", "底盤", "Chassis"], ["x_body", "車殼", "Body"],
        ["x_motor", "馬達", "Motor"], ["x_gears", "齒輪", "Gears"], ["x_tires", "輪胎", "Tires"]];
      var kitDisplay = "<div class='kitDisplay'><div class='kitCar'><img src='" + A("c_blue") + "' alt=''>" +
        "<b>" + bi(K.zh, K.en) + " · " + money(K.price) + "</b></div><div class='kitParts'>" +
        kitParts.map(function (part) { return "<figure><img src='" + A(part[0]) + "' alt=''><figcaption>" + bi(part[1], part[2]) +
          "</figcaption></figure>"; }).join("") + "<div class='kitRoller'>" + bi("滾輪需另外選購。", "Choose rollers separately before racing.") + "</div></div></div>";
      if (c.kitSeen) { // the big showcase is shown only on the first visit
        body = "<div class='kitMini'><img src='" + A("c_blue") + "' alt=''><div>" + bi(K.zh, K.en) + " · <b>" + money(K.price) + "</b><div>" +
          bi("滾輪需另外選購。", "Rollers are sold separately.") + "</div></div></div>" +
          "<div class='act'><button class='btn yellowBuy' id='bKit'>" + bi("買 " + K.zh, "Buy " + K.en) + " " + money(K.price) + "</button><button class='btn white' id='bOut'>🗺 " + bi("離開", "Leave") + "</button></div>";
        this.card(body, { scroll: true });
        Read.pair("先買" + K.zh + "。", "Buy the " + K.en + " first.");
      } else {
        c.kitSeen = true; save();
        $("#sC2").classList.add("kitShowcase");
        this.card(body.replace("<div class='act'>", kitDisplay + "<div class='act'>"), { scroll: true });
      }
      $("#bKit").onclick = function () {
        if (c.money < K.price) { sfx("buzz"); return Read.pair("錢不夠喔。", "Not enough money."); }
        c.money -= K.price; c.hasKit = true; c.build = JSON.parse(JSON.stringify(K.build)); if (c.sticker) c.build.sticker = true;
        Object.keys(K.build).forEach(function (s) { C2S.give(c, s, K.build[s]); });
        c.pending = ["body", "motor", "gear", "tire"]; save(); sfx("win"); Read.stop();
        self.workbench("motor");
      };
      $("#bOut").onclick = function () { Read.stop(); self.advance(); };
      return;
    }
    var firstMissing = C2S.missingParts(c)[0];
    var cur = this.shopSlot || (firstMissing && !(c.pending && c.pending.length) ? firstMissing[0] : "body");
    if (cur === "all") cur = "body";
    var slots = C2.SLOTS;
    var slotBar = "<div class='c2slots'>" + slots.map(function (sl) {
      return "<button class='chip" + (sl[0] === cur ? " on" : "") + "' data-sl='" + sl[0] + "'>" + slotIcon(sl[0]) + bi(sl[1], sl[2]) + "</button>";
    }).join("") + "</div>";
    if (tab === "buy") {
      $("#sC2").classList.add("catalogOpen");
      var entries = (cur === "all" ? C2.SLOTS.map(function (entry) { return entry[0]; }) : [cur]).flatMap(function (slot) {
        return C2.PARTS[slot].slice().sort(byPrice).map(function (part) { return { slot: slot, part: part }; });
      });
      var available = entries.filter(function (entry) { return C2S.unlocked(c, entry.part); });
      var locked = entries.filter(function (entry) { return !C2S.unlocked(c, entry.part); });
      function partTile(entry, isLocked) {
        var slot = entry.slot, p = entry.part, key = slot + ":" + p.v;
        var own = C2S.has(c, slot, p.v), on = self.sel === key;
        var fitted = p.v === (c.build[slot] || C2.KIT.build[slot]);
        var tag = isLocked ? "🔒 " + bi("第" + p.chapter + "章", "Chapter " + p.chapter) :
          own ? "<span class='ownTag'>✓ " + bi("已擁有", "Owned") + "</span>" : money(Team.price(c, p));
        return "<button class='opt" + (isLocked ? " lockedPart compactLock" : "") + (own ? " own" : "") +
          (on ? " sel" : "") + "' data-s='" + slot + "' data-v='" + p.v + "'><img class='thumb' loading='lazy' src='" +
          partImg(slot, p) + "' alt=''><span class='shopPartName'>" + bi(p.zh, p.en) + "</span><span class='pr'>" + tag + "</span></button>";
      }
      body = slotBar + "<div class='shopGrid'>" + available.map(function (entry) { return partTile(entry, false); }).join("") + "</div>" +
        (locked.length ? "<div class='c2sub'>" + bi("未解鎖零件", "Locked parts") + "</div><div class='shopGrid'>" +
          locked.map(function (entry) { return partTile(entry, true); }).join("") + "</div>" : "");
    } else if (tab === "equip") {
      $("#sC2").classList.add("asmOpen");
      body = (this.fitTrack ? "<div class='c2sub'>🗺 " + bi("調整給：" + TRACKS[this.fitTrack].zh, "Tuning for: " + TRACKS[this.fitTrack].en) + " — " + bi(TRACKNOTE[this.fitTrack][0], TRACKNOTE[this.fitTrack][1]) + "</div>" : "") +
        (function (self) { // v3.5.2: Assemble / Design / Build records are separate views so each fits one screen
          var ev = self.eqView || "asm", sub = "<div class='eqTabs'>" + [["asm", "🔧", "組裝", "Assemble"], ["design", "🎨", "外觀", "Design"], ["builds", "💾", "組裝紀錄", "Build records"]].map(function (t) {
            return "<button type='button' class='eqTab" + (ev === t[0] ? " on" : "") + "' data-eq='" + t[0] + "'>" + t[1] + " " + bi(t[2], t[3]) + "</button>"; }).join("") + "</div>";
          return sub + (ev === "asm" ? Assembly.html(c, cur) : "<div class='asmDesign eq-" + ev + "'>" + self.designHTML(c, ev) + "</div>");
        })(this);
    } else if (tab === "test") {
      body = "<div class='c2sub'>" + bi("選一條跑道測試（這次還能測 " + this.shopRuns + " 次）", "Pick a track to test (" + this.shopRuns + " runs left this visit)") + "</div>" + ["oval", "twisty", "hills"].map(function (id) {
        return "<button class='opt trkopt' data-tr='" + id + "'>" + trackCard(id, c.best[id]) + "</button>";
      }).join("");
    } else if (tab === "box") {
      var spares = Object.keys(c.owned).filter(function (k) { var a = k.split(":"); return c.owned[k] > 0 && c.build[a[0]] !== a[1] && C2S.part(a[0], a[1]).price > 0; });
      body = "<div class='c2sub'>" + bi("選最多 " + C2.TOOLBOX + " 個備用零件帶去比賽，比賽前可以換。", "Pick up to " + C2.TOOLBOX + " spare parts to bring to the cup. You can swap them in before the race.") + "</div><div class='c2parts'>" +
        (spares.length ? spares.map(function (k) { var a = k.split(":"), p = C2S.part(a[0], a[1]); return "<button class='opt" + (c.toolbox.indexOf(k) >= 0 ? " sel" : "") + "' data-k='" + k + "'>" + bi(p.zh, p.en) + "</button>"; }).join("") : "<i>" + bi("沒有備用零件（裝在車上的不算）", "No spare parts (parts on the car don't count)") + "</i>") + "</div>";
    }
    var pinned = body.indexOf("<div class='c2slots'>") === 0 ? body.slice(0, body.indexOf("</div>") + 6) : "";
    if (pinned) body = body.slice(pinned.length);
    var same = self._shopAt === tab + ":" + cur; self._shopAt = tab + ":" + cur; // stay on the same page when re-drawing the same list
    var rename = "<button class='btn white' id='renameCar'>" + bi("車子名稱", "Car name") + "</button>";
    var cd = this.card("<div class='pin'>" + tabs + pinned + "</div>" + body +
      "<div class='act'>" + rename + "<button class='btn white' id='bOut'>🗺 " + (tab === "equip" ? bi("回小鎮", "Back to town") : bi("離開模型店", "Leave the store")) + "</button></div>",
      { keep: same, scroll: tab === "buy" || tab === "equip" });
    $$(".eqTab", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); self.eqView = b.dataset.eq; self.shop("equip"); }; });
    if ($("#designSticker", cd) || $("[data-save-build]", cd)) {
      $$(".btn[data-livery]", cd).forEach(function (button) {
        button.onclick = function () {
          c.build.livery = button.dataset.livery;
          save();
          self.shop("equip");
        };
      });
      if ($("#designSticker", cd)) $("#designSticker").onchange = function () { c.build.sticker = this.checked; save(); self.drawCar(); };
      var logo = $("#designLogo", cd) || document.createElement("input");
      logo.value = c.build.logo || "";
      logo.onchange = function () {
        c.build.logo = cleanRacerName(logo.value, 4);
        logo.value = c.build.logo;
        save();
        self.drawCar();
      };
      $$("[data-save-build]", cd).forEach(function (button) {
        button.onclick = function () {
          c.savedBuilds = c.savedBuilds || {};
          c.savedBuilds[button.dataset.saveBuild] = Object.assign({}, c.build);
          save();
          self.shop("equip");
        };
      });
      $$("[data-name-build]", cd).forEach(function (input) {
        input.onchange = function () { c.buildNames = c.buildNames || {}; c.buildNames[input.dataset.nameBuild] = cleanRacerName(input.value, 14); input.value = c.buildNames[input.dataset.nameBuild]; save(); };
      });
      $$("[data-build-pic]", cd).forEach(function (cv) {
        var snap = c.savedBuilds[cv.dataset.buildPic], d = Math.min(2, devicePixelRatio || 1);
        function paint() { var r = cv.getBoundingClientRect(); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; var x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height); CarArt.draw(x, snap, "top", cv.width / 2, cv.height / 2, Math.min(cv.width * 0.62, cv.height * 0.5), { col: "blue", center: true }); }
        setTimeout(paint, 0); setTimeout(paint, 600);
      });
      $$("[data-load-build]", cd).forEach(function (button) {
        button.onclick = function () {
          var snapshot = c.savedBuilds[button.dataset.loadBuild];
          if (!snapshot) return;
          var loaded = Object.assign({}, snapshot);
          C2.SLOTS.forEach(function (entry) {
            var slot = entry[0], value = loaded[slot];
            if (!C2S.has(c, slot, value) || !C2S.unlocked(c, C2S.part(slot, value))) loaded[slot] = C2.KIT.build[slot];
          });
          c.build = loaded;
          save();
          self.shop("equip");
        };
      });
    }
    $("#renameCar").onclick = function () {
      editIdentity(function () { self.shop(tab); }, "car", false);
    };
    if (tab === "buy" && $(".shopGrid .sel", cd)) self.showPick();
    $$(".c2paint .paint", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); c.build.paint = b.dataset.p; save(); self.shop("equip"); }; });
    $$(".c2slots .chip", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); self.shopSlot = b.dataset.sl; self.shop(tab); }; });
    $$(".c2tabs .btn", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); Read.stop(); self.sel = null; self.shop(b.dataset.t); }; });
    if (tab === "equip") Assembly.bind(cd, self, cur);
    $$("[data-bench-slot]", cd).forEach(function (button) {
      button.onclick = function () { self.shopSlot = button.dataset.benchSlot; self.shop("equip"); };
    });
    $("#bOut").onclick = function () { Read.stop(); if (tab === "equip") self.town(); else self.advance(); };
    $$(".opt", cd).forEach(function (b) {
      if (tab === "buy") b.onclick = function () {
        sfx("tap"); self.sel = b.dataset.s + ":" + b.dataset.v;
        $$(".opt.sel", cd).forEach(function (p) { p.classList.remove("sel"); });
        b.classList.add("sel"); self.showPick(); };
      if (tab === "equip") b.onclick = function () { if (!C2S.has(c, b.dataset.s, b.dataset.v) || !C2S.unlocked(c, C2S.part(b.dataset.s, b.dataset.v))) return; sfx("tap");
        if (b.dataset.s === "body" && c.build.body !== b.dataset.v) c.build.paint = "orig";
        c.build[b.dataset.s] = b.dataset.v; c.toolbox = c.toolbox.filter(function (k) { return k !== b.dataset.s + ":" + b.dataset.v; }); save();
        if (!G.kd.carName && !C2S.missingParts(c).length) return editIdentity(function () { self.shop("equip"); }, "car", true);
        self.shop("equip"); };
      if (tab === "box") b.onclick = function () { var k = b.dataset.k, i = c.toolbox.indexOf(k); if (i >= 0) c.toolbox.splice(i, 1); else if (c.toolbox.length < C2.TOOLBOX) c.toolbox.push(k); else { sfx("buzz"); return; } sfx("tap"); save(); self.shop("box"); };
      if (tab === "test") b.onclick = function () {
        if (self.shopRuns <= 0) { sfx("buzz"); return Read.pair("今天測試次數用完了。", "No test runs left this visit."); }
        self.shopRuns--; var id = b.dataset.tr; Read.stop();
        Race.start("practice", { track: id, laps: 1, build: Object.assign({ luck: 1 }, c.build), rivals: [], onDone: function (res) { self.testResult(id, res); }, onQuit: function () { self.shop("test"); } });
      };
    });
  },
  designHTML: function (c, part) {
      var paints = [["orig", "原色", "Original"], ["red", "紅色", "Red"], ["green", "綠色", "Green"], ["purple", "紫色", "Purple"]];
      var championshipColors = [
        ["#8ca8c5", "巴黎銀", "Paris Silver"], ["#9f3b52", "倫敦紅", "London Red"],
        ["#12a3b4", "紐約藍", "New York Blue"], ["#7948cc", "挑戰紫", "Challenge Violet"], ["#e3ae26", "冠軍金", "Champion Gold"]
      ];
      var paintRaces = ["c21", "c21", "c23", "c23", "c25"];
      championshipColors.forEach(function (entry, index) {
        if (C2S.won(c, { id: "c" + (21 + index) }) || C2S.won(c, { id: paintRaces[index] })) paints.push(entry);
      });
      var cb = C2S.part("body", c.build.body);
      var paintRow = cb && cb.art ? "<div class='c2sub'>🎨 " + bi("車殼顏色（免費換）", "Body color (free to change)") + "</div><div class='c2paint'>" + cb.cols.map(function (k) {
        return "<button class='paint" + ((c.build.paint || "orig") === k ? " on" : "") + "' data-p='" + k + "'><img src='" + A("b/" + cb.v + "_" + k) + "' alt='" + k + "'></button>"; }).join("") + "</div>" : "";
      var looks = paintRow + "<div class='box'><b>" + bi("車隊配色", "Team paint") + "</b><div class='act'>" + paints.map(function (paint) {
        return "<button class='btn white' data-livery='" + paint[0] + "' aria-pressed='" + ((c.build.livery || "orig") === paint[0]) + "'>" +
          bi(paint[1], paint[2]) + "</button>";
      }).join("") + "</div></div>" +
      "<div class='box'><label><input id='designSticker' type='checkbox'" + (c.build.sticker ? " checked" : "") + "> " + bi("星星貼紙", "Star sticker") + "</label>" +
      "<label for='designLogo'>" + bi("隊徽文字", "Team logo letters") + "</label><input id='designLogo' maxlength='4' autocomplete='off'></div>";
      var builds = "<div class='buildSlots'>" +
      [0, 1, 2].map(function (index) { // v3.5.2: each record shows its car and performance, and has its own name
        var snap = c.savedBuilds && c.savedBuilds[index], nm = (c.buildNames && c.buildNames[index]) || "";
        return "<div class='box buildSlot'><input class='buildName' data-name-build='" + index + "' maxlength='14' autocomplete='off' placeholder='組裝 " + (index + 1) + " · Build " + (index + 1) + "' value=\"" + esc(nm) + "\">" +
          (snap ? "<div class='buildPic'><canvas data-build-pic='" + index + "'></canvas></div><div class='buildBars'>" + storeBars(snap, snap) + "</div>" :
            "<div class='buildEmpty'>" + bi("還沒儲存", "Empty") + "</div>") +
          "<div class='act'><button class='btn blue' data-save-build='" + index + "'>" + bi("儲存", "Save") + "</button>" +
          "<button class='btn white' data-load-build='" + index + "'" + (snap ? "" : " disabled") + ">" + bi("載入", "Load") + "</button></div></div>";
      }).join("") + "</div>";
      return part === "builds" ? builds : part === "design" ? looks : looks + builds;
  },
  showPick: function () { // side panel: the car with this part, stats, what changes, and the Buy button
    var c = C2S.get(), self = this, a = this.sel.split(":"), sl = a[0], v = a[1], p = C2S.part(sl, v), own = C2S.has(c, sl, v), price = Team.price(c, p);
    var unlocked = C2S.unlocked(c, p);
    var nb = Object.assign({}, c.build); nb[sl] = v; if (sl === "body") nb.paint = "orig";
    var fitted = C2S.part(sl, c.build[sl] || C2.KIT.build[sl]);
    var diff = partComparison(c.build, nb, true);
    this.drawCar(nb);
    $("#c2Stats").innerHTML = storeBars(c.build, nb);
    var selected = $("#c2Card .opt.sel"), box = document.createElement("div"); box.className = "pick compareParts";
    if (!selected) return;
    box.innerHTML = "<b>" + (fitted ? bi(fitted.zh, fitted.en) + " → " : "") + bi(p.zh, p.en) +
      "</b><div class='pd'>" + bi(p.d[0], p.d[1]) + "</div><div class='compareMetrics'>" + diff + "</div>" +
      (!unlocked ? "<div class='pr'>🔒 " + bi("第" + p.chapter + "章解鎖", "Unlocks in Chapter " + p.chapter) + "</div>" :
        !own && p.price ? "<button class='btn yellowBuy' id='buyPreview'>" + bi("購買", "Buy") + " " + money(price) + "</button>" :
        own && p.price && C2.KIT.build[sl] !== v ? "<button class='btn white' id='sellPreview'>" + bi("賣出", "Sell") + " " + money(C2S.sellPrice(p)) + "</button>" : "");
    if (own && c.build[sl] !== v) box.insertAdjacentHTML("beforeend", "<button type='button' class='btn blue' id='previewBench'>" + bi("到組裝車庫", "Open assembly garage") + "</button>");
    $("#storeCompare").replaceChildren(box);
    $("#storeCompare").hidden = false;

    if ($("#previewBench")) $("#previewBench").onclick = function () { Read.stop(); self.workbench(sl); };
    if ($("#buyPreview")) $("#buyPreview").onclick = function () { self.buy(sl, v); };
    if ($("#sellPreview")) $("#sellPreview").onclick = function () { self.sell(sl, v); };
    Read.pair(p.zh + "。" + p.d[0], p.en + ". " + p.d[1]);
  },
  buy: function (sl, v) {
    var c = C2S.get(), p = C2S.part(sl, v);
    if (!c.hasKit || !C2S.unlocked(c, p) || !p.price || C2S.has(c, sl, v)) return;
    var price = Team.price(c, p);
    if (c.money < price) { sfx("buzz"); return Read.pair("錢不夠，去打工賺錢吧！還差 " + (price - c.money) + " 元。", "Not enough money. Work to earn " + money(price - c.money) + " more!"); }
    c.money -= price; c.coupon = 0; C2S.give(c, sl, v); save(); logCampaign(c, "Purchased " + p.en); sfx("win"); this.shop("buy");
    Read.pair("買好了！到組裝車庫安裝。", "Added to your owned parts. Install it in the assembly garage!");
  },
  sell: function (sl, v) { // sell an owned part back for 80%; if it was on the car, the kit part goes back on
    var c = C2S.get(), self = this, p = C2S.part(sl, v);
    if (!p || !C2S.has(c, sl, v) || C2.KIT.build[sl] === v) return;
    var get = C2S.sellPrice(p);
    var question = ["把" + p.zh + "賣回給店裡，拿回 " + get + " 元？（買的價錢的八成）", "Sell the " + p.en + " back to the store for " + money(get) + "? (80% of the price)"];
    ovl("<div class='big'>💰</div><div class='dialogueLine'>" + readWords(question[0], question[1]) + dialogueReplay(question[0], question[1]) + "</div><div class='act'><button class='btn white' id='slN'>" + bi("先不要", "Not now") + "</button><button class='btn red' id='slY'>" + bi("賣！", "Sell!") + "</button></div>");
    Read.pair(question[0], question[1]);
    $("#slN").onclick = function () { closeOvl(); Read.stop(); };
    $("#slY").onclick = function () { closeOvl(); Read.stop();
      var k = sl + ":" + v; c.owned[k] = Math.max(0, (c.owned[k] || 1) - 1); c.money += get; c.toolbox = c.toolbox.filter(function (x) { return x !== k; });
      if (c.build[sl] === v && !C2S.has(c, sl, v)) { c.build[sl] = C2.KIT.build[sl]; if (sl === "body") c.build.paint = "orig"; }
      save(); sfx("win"); self.shop("buy"); Read.pair("賣掉了，拿回 " + get + " 元。", "Sold! You got NT$" + get + " back."); };
  },
  confirm: function (q, yes, no, extra) {
    ovl((extra || "<div class='big'>🛒</div>") + "<div class='dialogueLine'>" + readWords(q[0], q[1]) + dialogueReplay(q[0], q[1]) + "</div><div class='act'><button class='btn white' id='cfN'>" + bi("先不要", "Not now") + "</button><button class='btn red' id='cfY'>" + bi("買！", "Buy!") + "</button></div>");
    Read.pair(q[0], q[1]);
    $("#cfY").onclick = function () { closeOvl(); Read.stop(); yes(); }; $("#cfN").onclick = function () { closeOvl(); Read.stop(); no(); };
  },
  testResult: function (id, res) {
    var c = C2S.get(), self = this, t = res.r.t, old = c.best[id];
    if (!res.out && (!old || t < old)) { c.best[id] = t; save(); }
    var hint = res.out ? ["衝出跑道了！彎道太快，要裝滾輪。", "Course out! Too fast in a curve. It needs rollers."] :
      res.r.log.hillSlow > 4 ? ["上坡變很慢。試試扭力馬達或力量齒輪。", "Very slow up the hills. Try a torque motor or power gears."] :
      res.r.log.scrape > 3 ? ["彎道一直擦牆。軟輪胎、四個滾輪或尾翼會更穩。", "Lots of wall scraping in curves. Soft tires, 4 rollers or a wing are steadier."] :
      ["跑得很順！想更快可以換馬達、車殼或低摩擦輪胎。", "Smooth run! For more speed try a motor, body or low-friction tires."];
    this.frame(["測試結果", "Test result"]);
    this.card("<div class='big'>⏱ " + (res.out ? "—" : t.toFixed(1) + "s") + "</div><div style='text-align:center'>" + bi(TRACKS[id].zh + (old && !res.out && t < old ? "　新紀錄！" : ""), TRACKS[id].en + (old && !res.out && t < old ? " · New best!" : "")) + "</div>" +
      this.say("max", hint[0], hint[1]) + trackCard(id) + "<div class='act'><button class='btn white' id='trBack'>🏁 " + bi("再測一次", "Test again") + "</button><button class='btn blue' id='trFit'>🔧 " + bi("看著跑道換零件", "Adjust parts for this track") + "</button></div>");
    $("#trBack").onclick = function () { Read.stop(); self.shop("test"); };
    $("#trFit").onclick = function () { Read.stop(); self.fitTrack = id; self.shop("equip"); };
  },

  /* ---------- work ---------- */
  work: function () {
    var self = this;
    this.jobId = this.jobArt = null;
    this.frame(["打工", "Work"]);
    var c = C2S.get(), wk = C2S.week(c);
    function isOpen(j) { return j.chapter ? C2S.chapter(c) >= j.chapter : j.open || wk >= j.week; }
    function unlockText(j) { return j.chapter ? ["第" + j.chapter + "章開放", "Opens in Chapter " + j.chapter] : ["第" + j.week + "週開放", "Opens week " + j.week]; }
    var cd = this.card("<div class='c2sub'>" + bi("完成工作會用掉一段時間，中途離開不計薪。", "Finishing a shift uses one time slot. Leaving early ends the shift without pay.") + "</div><div class='c2jobs'>" + C2.JOBS.map(function (j) {
      var unlock = unlockText(j);
      return "<button class='opt" + (isOpen(j) ? "" : " off") + "' data-j='" + j.id + "'><img class='jobThumb' src='" + A(j.art || "school-work/" + j.id) + "' alt=''>" + bi(j.zh, j.en) + "<span class='pr'>" + (isOpen(j) ? money(j.pay + 10 * C2S.lvl(c, j.id)) + "+ " + stars(C2S.lvl(c, j.id)) : "🔒 " + bi(unlock[0], unlock[1])) + "</span></button>";
    }).join("") + "</div><div class='act'><button class='btn white' id='wBack'>🗺 " + bi("回地圖", "Back to map") + "</button></div>", { scroll: true });
    $$(".opt", cd).forEach(function (b) { b.onclick = function () {
      var job = C2.JOBS.find(function (entry) { return entry.id === b.dataset.j; });
      if (!isOpen(job)) { var unlock = unlockText(job); sfx("buzz"); return Read.pair(unlock[0], unlock[1]); }
      sfx("tap");
      if (!job.questions) return self[job.id]();
      self.job(job, job.questions.length, job.questions.map(function (q) {
        return { min: 0, f: function () {
          var html = shuffle(q[1].map(function (answer, i) {
            return "<button class='btn white' data-a='" + i + "'>" + bi(answer[0], answer[1]) + "</button>";
          })).join("");
          return { say: q[0], ans: 0, why: q[2], html: "<div class='ans'>" + html + "</div>" };
        } };
      }), job.tip);
    }; });
    $("#wBack").onclick = function () { Read.stop(); self.town(); };
  },
  /* noodle shop: make the tray for each order, then pick the right total */
  /* noodle shop: the customer talks in a bubble on the same page as the menu and the till */
  noodle: function () {
    var self = this, c = C2S.get(), n = 0, tips = 0, N = 5, last = [], lastC = "", lvl = C2S.lvl(c, "noodle");
    var MW = { bowl: ["碗", "bowl"], plate: ["盤", "plate"], cup: ["杯", "cup"], steamer: ["籠", "basket"] };
    this.jobId = "noodle"; this.jobArt = null;
    var session = this.workSession = (this.workSession || 0) + 1;
    this.frame(["麵店幫忙", "Noodle shop"]);
    function customer() {
      if (self.loc !== "work" || self.workSession !== session) return;
      if (n >= N) return pay();
      var cu = C2.CUST.filter(function (x) { return x.id !== lastC; }), who = cu[R(cu.length)]; lastC = who.id;
      // more dishes as Lucas levels up; level 2+ can order two of one dish; level 1+ can pay with a big bill and want change
      var k = [[2, 3], [2, 4], [3, 4], [3, 5], [4, 5]][lvl], cnt = k[0] + R(k[1] - k[0] + 1);
      var pool = C2.MENU.filter(function (m) { return last.indexOf(m.id) < 0; }).sort(function () { return Math.random() - 0.5; });
      var kinds = pool.slice(0, cnt), dbl = lvl >= 2 && Math.random() < 0.45 ? kinds[0] : null; if (dbl && cnt >= 5) kinds.pop();
      var want = kinds.slice(); if (dbl) want.push(dbl);
      last = kinds.map(function (m) { return m.id; });
      var change = lvl >= 1 && Math.random() < 0.5, tray = [], tries = 0, perfect = true; self._want = want; // for automated tests
      var line = function (m) { var two = dbl && m.id === dbl.id; return { z: (two ? "2 " + MW[m.d][0] : "") + m.zh, e: (two ? "2 × " : "") + m.en }; };
      var oz = kinds.map(function (m) { return line(m).z; }).join("、"), oe = kinds.map(function (m) { return line(m).e; }).join(", ");
      var face = function (sm, z, e) { return "<div class='pin c2say cust" + (sm ? " sm" : "") + "'>" + custFace(who) + "<div class='bubble'><small>🍜 " + (n + 1) + " / " + N + " · " + bi(who.zh, who.en) + "</small><br>" + bi(z, e) + "</div></div>"; };
      var say = [who.hi[0] + "我要" + oz + "，謝謝！", who.hi[1] + " I'd like " + oe + ", please!"];
      draw(say, true);
      function draw(msg, speak) {
        var cd = self.card(face(true, msg[0], msg[1]) +
          "<div class='menu'>" + C2.MENU.map(function (m) { return "<button class='opt' data-m='" + m.id + "'>" + dish(m) + "<span class='mn'>" + zh(m.zh) + "<small>" + esc(m.en) + "</small></span><span class='pr'>" + m.p + "</span></button>"; }).join("") + "</div>" +
          "<div class='pin tray'>" + (tray.length ? tray.map(function (m, i) { return "<button class='tchip' data-i='" + i + "' aria-label='remove'>" + dish(m, true) + "<b>✕</b></button>"; }).join("") : bi("點菜單，把菜放到托盤上", "Tap the menu to put food on the tray")) + "</div>" +
          "<div class='act'><button class='btn white' id='nAgain'>🔊</button><button class='btn blue' id='nDone'>" + bi("送餐", "Serve") + " ▶</button></div>");
        if (speak) Read.pair(msg[0], msg[1], who.pitch);
        $$(".menu .opt", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); if (tray.length < 6) tray.push(C2.MENU.filter(function (m) { return m.id === b.dataset.m; })[0]); draw(msg); }; });
        $$(".tray .tchip", cd).forEach(function (b) { b.onclick = function () { tray.splice(+b.dataset.i, 1); draw(msg); }; });
        $("#nAgain").onclick = function () { Read.pair(say[0], say[1], who.pitch); };
        $("#nDone").onclick = function () {
          var a = want.map(function (m) { return m.id; }).sort().join(), t = tray.map(function (m) { return m.id; }).sort().join();
          if (a === t) { sfx("ding"); return bill(); }
          tries++; perfect = false; sfx("buzz");
          if (tries >= 2) { tray = want.slice(); return bill(["我要的是：" + oz + "。沒關係！", "I wanted: " + oe + ". That's OK! "]); }
          draw(["不太對喔，我要：" + oz, "Not quite. I'd like: " + oe], true);
        };
      }
      function bill(pre) { // exact money, or (level 1+) the customer pays with a big bill and Lucas gives change
        var sum = want.reduce(function (s, m) { return s + m.p; }, 0), giv = sum <= 100 ? 100 : sum <= 500 ? 500 : 1000;
        if (giv === sum) change = false;
        var target = change ? giv - sum : sum, paid = [], bt = 0, over = false;
        var ask = change ? ["一共 " + sum + " 元對嗎？我付 " + giv + " 元，請找錢。", "That's NT$" + sum + ", right? Here's NT$" + giv + ". My change, please."] : ["看起來好好吃！一共多少錢？", "Looks yummy! How much is it?"];
        if (pre) ask = [pre[0] + ask[0], pre[1] + ask[1]];
        function draw2(msg, talkNow, end) {
          var got = paid.reduce(function (a, b) { return a + b; }, 0);
          var cd = self.card(face(true, (end || ask)[0], (end || ask)[1]) +
            "<div class='bill2 pin'>" + (change ? "<b>" + giv + "</b> − (" + want.map(function (m) { return m.p; }).join(" + ") + ") = ?" : want.map(function (m) { return "<b>" + m.p + "</b>"; }).join(" + ") + " = ?") + "</div>" +
            (end ? "" : "<div class='c2sub cashq'>🧾 " + (change ? bi("找錢：用錢幣和鈔票湊出要找多少", "Give change: make the change with bills and coins") : bi("收錢：用錢幣和鈔票湊出一共多少", "Collect the money: make the total with bills and coins")) + "</div>" +
            "<div class='cashbar pin'>" + C2.CASH.map(function (v) { return "<button class='cashb' data-v='" + v + "' aria-label='" + v + "'>" + cash(v) + "</button>"; }).join("") + "</div>") +
            "<div class='till pin'>💰 " + (paid.length ? paid.map(function (v, i) { return "<button class='tchip' data-i='" + i + "'>" + cash(v) + "</button>"; }).join("") : bi("點上面的錢放進收銀台", "Tap the money to put it in the till")) + "<span class='got'>= " + got + "</span></div>" +
            (msg ? "<div class='tip'>" + msg + "</div>" : "") +
            (end ? "<div class='act'><button class='btn blue' id='cNext'>" + (n >= N ? bi("下班", "Finish shift") : bi("謝謝光臨！下一位", "Thank you! Next")) + " ▶</button></div>"
              : "<div class='act'><button class='btn white' id='cClr'>↺ " + bi("清空", "Clear") + "</button><button class='btn blue' id='cOk'>" + bi(change ? "找好了" : "收好了", "Done") + " ▶</button></div>"));
          if (talkNow) Read.pair(talkNow[0], talkNow[1], who.pitch);
          if (end) { $("#cNext").onclick = function () { sfx("tap"); Read.stop(); customer(); }; return; }
          $$(".cashb", cd).forEach(function (b) { b.onclick = function () { if (paid.length < 14) { paid.push(+b.dataset.v); sfx("tap"); draw2(); } }; });
          $$(".till .tchip", cd).forEach(function (b) { b.onclick = function () { paid.splice(+b.dataset.i, 1); draw2(); }; });
          $("#cClr").onclick = function () { paid = []; draw2(); };
          $("#cOk").onclick = function () {
            if (over) return; bt++;
            if (got === target) { sfx("ding"); over = true; return thanks(perfect && bt === 1); }
            sfx("buzz");
            if (bt >= 2) { over = true; var left = target, ans = []; C2.CASH.forEach(function (v) { while (left >= v) { ans.push(v); left -= v; } }); paid = ans;
              var w = change ? giv + " − " + sum + " = " + target : want.map(function (m) { return m.p; }).join(" + ") + " = " + sum; draw2("👉 " + w, ["答案是 " + target + " 元。", "The answer is NT$" + target + "."]); return setTimeout(function () { thanks(false); }, 2400); }
            var hint = got < target ? ["還不夠，再加一點。", "Not enough yet. Add more."] : ["太多了，拿掉一些。", "Too much. Take some away."];
            draw2(bi(hint[0], hint[1]), hint);
          };
        }
        function thanks(tip) { // thanks + small talk in the same bubble
          if (self.loc !== "work" || self.workSession !== session) return;
          var t = C2.TALK[R(C2.TALK.length)]; n++; if (tip) tips += C2.TIP;
          var e = [(change ? "謝謝你找錢！" : "給你 " + sum + " 元。") + (tip ? "這 10 元小費給你！" : "") + t[0], (change ? "Thanks for the change!" : "Here's NT$" + sum + ".") + (tip ? " And NT$10 tip for you!" : "") + " " + t[1]];
          draw2(tip ? "💰 +" + money(C2.TIP) + " " + bi("小費", "tip") : "", e, e);
        }
        draw2("", ask);
      }
    }
    function pay() {
      var job = C2.JOBS[0], pay = job.pay + 10 * lvl, got = pay + tips, up = C2S.shiftDone(c, "noodle", lvl); c.money += got; save(); sfx("win");
      self.frame(["下班了", "Shift done"]); $("#workExit").hidden = true;
      self.card("<div class='big'>💰 +" + money(got) + "</div>" + self.say("boss", "做得很好！薪水 " + pay + " 元，小費 " + tips + " 元。", "Great work! Pay NT$" + pay + ", tips NT$" + tips + ".") + lvlNote(up, "noodle") +
        "<div class='tip'>💡 " + bi("生活小技巧：去店裡買東西時，先算算看總共多少錢！", "Try it next time you shop: add up the total before you pay!") + "</div><div class='act'><button class='btn blue' id='pOk'>" + bi("回家路上", "Head out") + " ▶</button></div>");
      $("#pOk").onclick = function () { Read.stop(); self.advance(); };
    }
    customer();
  },
  /* a job made of N rounds. Each job has several round kinds ({min: level, f(lvl)}); a random one is picked each round, never the same kind twice in a row.
     f returns {say, ans, why, html} (tap [data-a]); or adds bind(cd, right, wrong) for its own controls and reveal(cd) for the answer. */
  job: function (job, N, kinds, tip) {
    var self = this, c = C2S.get(), n = 0, bonus = 0, lvl = C2S.lvl(c, job.id), lastK = -1;
    this.jobId = job.id; this.jobArt = job.art;
    var session = this.workSession = (this.workSession || 0) + 1;
    this.frame([job.zh, job.en]);
    function one() {
      if (self.loc !== "work" || self.workSession !== session) return;
      if (n >= N) {
        var pay = job.pay + 10 * lvl, got = pay + bonus, up = C2S.shiftDone(c, job.id, lvl); c.money += got; save(); sfx("win"); self.frame(["下班了", "Shift done"]); $("#workExit").hidden = true;
        self.card("<div class='big'>💰 +" + money(got) + "</div><div style='text-align:center'>" + bi("薪水 " + pay + " 元，獎金 " + bonus + " 元", "Pay NT$" + pay + ", bonus NT$" + bonus) + "</div>" + lvlNote(up, job.id) + "<div class='tip'>💡 " + bi(tip[0], tip[1]) + "</div><div class='act'><button class='btn blue' id='jOk'>" + bi("回家路上", "Head out") + " ▶</button></div>");
        $("#jOk").onclick = function () { Read.stop(); self.advance(); }; return;
      }
      var av = kinds.map(function (k, i) { return k.min <= lvl ? i : -1; }).filter(function (i) { return i >= 0; });
      var ok = av.length > 1 ? av.filter(function (i) { return i !== lastK; }) : av, ki = ok[R(ok.length)]; lastK = ki;
      var q = kinds[ki].f(lvl), tries = 0, done = false; self._q = q; // for automated tests
      var cd = self.card("<div class='pin c2sub'>" + job.ic + " " + (n + 1) + " / " + N + " <span class='lv'>" + stars(lvl) + "</span>　" + readWords(q.say[0], q.say[1]) + dialogueReplay(q.say[0], q.say[1]) + "</div>" + q.html + "<div class='why'></div>");
      Read.pair(q.say[0], q.say[1]);
      function right(b) { if (done) return; done = true; if (b) b.classList.add("ok"); sfx("ding"); if (tries === 0) bonus += 10; n++; Read.pair("答對了！", "Right!"); setTimeout(one, 1000); }
      function wrong(b, hint) {
        if (done) return; tries++; if (b) { b.classList.add("no"); b.disabled = true; } sfx("buzz");
        if (tries >= 2) { done = true; if (q.reveal) q.reveal(cd); else $$("[data-a]", cd).forEach(function (x) { if (x.dataset.a === String(q.ans)) x.classList.add("ok"); });
          $(".why", cd).innerHTML = "<div class='tip'>👉 " + readWords(q.why[0], q.why[1]) + "</div>"; Read.pair(q.why[0], q.why[1]); n++; setTimeout(one, 3000); }
        else { var h = hint || ["再試一次！", "Try again!"]; if (hint) $(".why", cd).innerHTML = "<div class='tip'>" + bi(h[0], h[1]) + "</div>"; Read.pair(h[0], h[1]); }
      }
      if (q.bind) q.bind(cd, right, wrong);
      else $$("[data-a]", cd).forEach(function (b) { b.onclick = function () { if (b.disabled) return; if (b.dataset.a === String(q.ans)) right(b); else wrong(b); }; });
    }
    one();
  },
  deliver: function () { // house numbers: clues with + and −, across the street, next door, and routes in order
    var cols = ["#ff8787", "#74c0fc", "#8ce99a", "#ffd43b", "#b197fc", "#ffa94d"];
    function street(lvl) { var big = lvl >= 3 ? 100 + 2 * R(140) : lvl >= 1 ? 20 + 2 * R(30) : 2 + 2 * R(10), odd = [], even = [];
      for (var k = 0; k < 6; k++) { odd.push(big + 1 + 2 * k); even.push(big + 2 * k); } return { odd: odd, even: even, all: odd.concat(even) }; }
    function draw(s, mark) { var row = function (list) { return "<div class='street'>" + list.map(function (h, k) { return "<button class='house' data-a='" + h + "' style='background:" + cols[(h + k) % cols.length] + "'><span>" + (mark && mark[h] ? mark[h] : "🏠") + "</span><b>" + h + "</b></button>"; }).join("") + "</div>"; };
      return row(s.odd) + "<div class='road'>🚚 · · · · · · · · · ·</div>" + row(s.even); }
    this.job(C2.JOBS[1], 6, [
      { min: 0, f: function (lvl) { // math clue
        var s = street(lvl), ans = s.all[R(12)], d = [3, 4, 6, 8, 10][Math.min(4, lvl + R(2))] + (lvl >= 2 ? R(5) : 0), base, say, why;
        if (R(2)) { base = ans + d; say = ["送到比 " + base + " 號小 " + d + " 號的房子。", "Deliver to the house " + d + " less than number " + base + "."]; why = [base + " − " + d + " = " + ans, base + " − " + d + " = " + ans]; }
        else { base = ans - d; say = ["送到比 " + base + " 號大 " + d + " 號的房子。", "Deliver to the house " + d + " more than number " + base + "."]; why = [base + " + " + d + " = " + ans, base + " + " + d + " = " + ans]; }
        return { say: say, ans: ans, why: why, html: draw(s) }; } },
      { min: 0, f: function (lvl) { // across the street
        var s = street(lvl), k = R(6), ans = s.even[k], from = s.odd[k], m = {};
        if (R(2)) { ans = s.odd[k]; from = s.even[k]; } m[from] = "⭐";
        return { say: ["送到 " + from + " 號⭐對面的房子。", "Deliver to the house across the street from number " + from + " ⭐."], ans: ans, why: [from + " 號對面是 " + ans + " 號。", "Across from " + from + " is " + ans + "."], html: draw(s, m) }; } },
      { min: 0, f: function (lvl) { // next door, same side: ± 2
        var s = street(lvl), side = R(2) ? s.odd : s.even, k = 1 + R(4), from = side[k], dir = R(2) ? 1 : -1, ans = side[k + dir];
        return { say: ["送到 " + from + " 號隔壁，號碼比較" + (dir > 0 ? "大" : "小") + "的那一家。", "Deliver next door to number " + from + ", the " + (dir > 0 ? "bigger" : "smaller") + " number."], ans: ans, why: ["同一邊的門牌差 2：" + from + (dir > 0 ? " + 2 = " : " − 2 = ") + ans, "Same-side numbers go up by 2: " + from + (dir > 0 ? " + 2 = " : " − 2 = ") + ans], html: draw(s) }; } },
      { min: 0, f: function (lvl) { // route: tap 3-4 houses from smallest to biggest
        var s = street(lvl), m = 3 + (lvl >= 2 ? 1 : 0), pick = s.all.slice().sort(function () { return Math.random() - 0.5; }).slice(0, m), order = pick.slice().sort(function (a, b) { return a - b; }), mark = {};
        pick.forEach(function (h) { mark[h] = "📦"; });
        return { say: ["有 " + m + " 個包裹📦。從最小的號碼送到最大的號碼！", "You have " + m + " packages 📦. Deliver from the smallest number to the biggest!"], why: ["順序：" + order.join(" → "), "Order: " + order.join(" → ")], html: draw(s, mark), bind: seqBind(order), reveal: seqReveal(order) }; } },
      { min: 2, f: function (lvl) { // two-step clue
        var s = street(lvl), ans = s.all[R(12)], a = 10 + R(10), b = a - (2 + R(6)), base = ans - a + b;
        return { say: ["從 " + base + " 號開始，先加 " + a + "，再減 " + b + "。送到哪一家？", "Start at number " + base + ". Add " + a + ", then take away " + b + ". Which house?"], ans: ans, why: [base + " + " + a + " − " + b + " = " + ans, base + " + " + a + " − " + b + " = " + ans], html: draw(s) }; } }
    ], ["看門牌：一邊是單數，一邊是雙數！", "Look at house numbers: odd on one side, even on the other!"]);
  },
  bank: function () { // count piles, make an amount, swap bills, compare piles
    function pile(lvl) { var p = [], kinds = lvl >= 2 ? [1000, 500, 100, 50, 10, 5, 1] : lvl >= 1 ? [500, 100, 50, 10, 5] : [100, 50, 10, 5], k = 3 + R(2 + lvl);
      for (var j = 0; j < k; j++) p.push(kinds[R(kinds.length)]); return p.sort(function (a, b) { return b - a; }); }
    var sumOf = function (p) { return p.reduce(function (a, b) { return a + b; }, 0); };
    var opts3 = function (v, d) { var o = [v, v + d, v - d > 0 ? v - d : v + 2 * d]; return o.sort(function () { return Math.random() - 0.5; }).map(function (x) { return "<button class='btn' data-a='" + x + "'>" + money(x) + "</button>"; }).join(""); };
    this.job(C2.JOBS[2], 5, [
      { min: 0, f: function (lvl) { var p = pile(lvl), s = sumOf(p);
        return { say: ["客人要存錢，一共有多少？", "A customer is saving money. How much is it?"], ans: s, why: [p.join(" + ") + " = " + s, p.join(" + ") + " = " + s], html: "<div class='till pile'>" + p.map(cash).join("") + "</div><div class='quiz'><div class='ans'>" + opts3(s, lvl >= 2 ? 5 : 10) + "</div></div>" }; } },
      { min: 0, f: function (lvl) { // make an amount with the cash buttons
        var t = (lvl >= 2 ? 100 + R(18) * 50 + R(2) * 5 : lvl >= 1 ? 50 + R(15) * 25 : 30 + R(12) * 10), paid = [], few = lvl >= 2, greedy = [], left = t;
        C2.CASH.forEach(function (v) { while (left >= v) { greedy.push(v); left -= v; } });
        return { say: ["客人要領 " + t + " 元。" + (few ? "用最少張數湊出來！" : "湊出來給他！"), "A customer wants NT$" + t + "." + (few ? " Make it with the fewest pieces!" : " Make it for him!")],
          why: ["可以這樣：" + greedy.join(" + "), "Like this: " + greedy.join(" + ")],
          html: "<div class='cashbar'>" + C2.CASH.map(function (v) { return "<button class='cashb' data-v='" + v + "'>" + cash(v) + "</button>"; }).join("") + "</div><div class='till' id='bTill'></div><div class='act'><button class='btn white' id='bClr'>↺</button><button class='btn blue' id='bOk'>" + bi("給客人", "Hand over") + " ▶</button></div>",
          bind: function (cd, right, wrong) {
            function show() { $("#bTill", cd).innerHTML = "💰 " + paid.map(function (v, i) { return "<button class='tchip' data-i='" + i + "'>" + cash(v) + "</button>"; }).join("") + "<span class='got'>= " + sumOf(paid) + "</span>"; $$("#bTill .tchip", cd).forEach(function (b) { b.onclick = function () { paid.splice(+b.dataset.i, 1); show(); }; }); }
            $$(".cashb", cd).forEach(function (b) { b.onclick = function () { if (paid.length < 14) { paid.push(+b.dataset.v); sfx("tap"); show(); } }; });
            $("#bClr", cd).onclick = function () { paid = []; show(); };
            $("#bOk", cd).onclick = function () { var g = sumOf(paid); if (g === t && (!few || paid.length <= greedy.length)) return right(); wrong(null, g !== t ? (g < t ? ["還不夠，再加一點。", "Not enough yet."] : ["太多了，拿掉一些。", "Too much."]) : ["金額對了，但可以用更少張！", "Right amount, but you can use fewer pieces!"]); };
            show(); },
          reveal: function (cd) { $("#bTill", cd).innerHTML = "💰 " + greedy.map(cash).join("") + "<span class='got'>= " + t + "</span>"; } }; } },
      { min: 0, f: function (lvl) { // swap a bill for smaller money
        var sw = [[100, 10], [50, 10], [100, 50], [500, 100], [100, 5], [1000, 100], [500, 50], [1000, 500]][Math.min(7, R(3) + lvl)], ans = sw[0] / sw[1];
        return { say: ["一張 " + sw[0] + " 元可以換幾個 " + sw[1] + " 元？", "One NT$" + sw[0] + " can be swapped for how many NT$" + sw[1] + "?"], ans: ans, why: [ans + " 個 " + sw[1] + " 元是 " + sw[0] + " 元。", ans + " × " + sw[1] + " = " + sw[0]],
          html: "<div class='till pile'>" + cash(sw[0]) + " ➡️ ❓ × " + cash(sw[1]) + "</div><div class='quiz'><div class='ans'>" + [ans, ans * 2, ans + 5].sort(function () { return Math.random() - 0.5; }).map(function (v) { return "<button class='btn' data-a='" + v + "'>" + v + "</button>"; }).join("") + "</div></div>" }; } },
      { min: 1, f: function (lvl) { // which pile is more?
        var a = pile(lvl), b = pile(lvl); while (sumOf(a) === sumOf(b)) b = pile(lvl); var big = sumOf(a) > sumOf(b) ? "A" : "B";
        return { say: ["哪一堆錢比較多？", "Which pile has more money?"], ans: big, why: ["A = " + sumOf(a) + "，B = " + sumOf(b), "A = " + sumOf(a) + ", B = " + sumOf(b)],
          html: "<div class='quiz'><div class='ans'><button class='btn' data-a='A'><b>A</b> " + a.map(cash).join("") + "</button><button class='btn' data-a='B'><b>B</b> " + b.map(cash).join("") + "</button></div></div>" }; } }
    ], ["數錢時，先數大的鈔票，再數小的錢幣。", "When counting money, start with the big bills, then the small coins."]);
  },
  wash: function () { // scrub mud, wash steps, price board, waiting time
    var W = C2.WASH, P = W.price, mix = function (a) { return a.filter(function (v, x) { return a.indexOf(v) === x; }).sort(function () { return Math.random() - 0.5; }); };
    var board = "<div class='wboard'><b>🧽 " + bi("價目表", "Prices") + "</b><span>🚗 " + bi("小車", "Small car") + " " + money(P.small) + "</span><span>🚙 " + bi("大車", "Big car") + " " + money(P.big) + "</span><span>✨ " + bi("打蠟", "Wax") + " +" + money(P.wax) + "</span></div>";
    var nums = function (opts, fmt) { return "<div class='quiz'><div class='ans'>" + opts.map(function (v) { return "<button class='btn' data-a='" + v + "'>" + (fmt ? fmt(v) : v) + "</button>"; }).join("") + "</div></div>"; };
    var stepBtn = function (x) { var s = W.steps[x]; return "<button class='btn' data-a='" + x + "'>" + s[0] + " " + bi(s[1], s[2]) + "</button>"; };
    this.job(C2.JOBS[3], 5, [
      { min: 0, f: function (lvl) { // scrub every mud spot, then say how many
        var k = 4 + R(3 + lvl * 2), spots = "", cells = []; for (var cc = 0; cc < 15; cc++) cells.push(cc); cells.sort(function () { return Math.random() - 0.5; });
        for (var j = 0; j < k; j++) spots += "<button class='mud' style='left:" + (10 + (cells[j] % 5) * 15 + R(3)) + "%;top:" + (40 + ((cells[j] / 5) | 0) * 13 + R(2)) + "%' aria-label='mud'></button>";
        return { say: ["把泥巴全部刷掉！刷完說說看，一共刷了幾個？", "Scrub off every mud spot! Then: how many did you scrub?"], ans: k, why: ["一共 " + k + " 個泥巴點。", "There were " + k + " mud spots."],
          html: "<div class='wcar'><span>🚙</span>" + spots + "</div><div class='mudq' style='visibility:hidden'>" + nums(mix([k, k + 1, k - 1])) + "</div>",
          bind: function (cd, right, wrong) {
            var left = k; $$(".mud", cd).forEach(function (m) { m.onclick = function () { if (m.classList.contains("clean")) return; m.classList.add("clean"); sfx("pop"); left--; if (!left) { $(".mudq", cd).style.visibility = "visible"; Read.pair("刷好了！一共幾個？", "All clean! How many?"); } }; });
            $$("[data-a]", cd).forEach(function (b) { b.onclick = function () { if (b.disabled) return; if (b.dataset.a === String(k)) right(b); else wrong(b); }; }); },
          reveal: function (cd) { $(".mudq", cd).style.visibility = "visible"; $$("[data-a]", cd).forEach(function (x) { if (x.dataset.a === String(k)) x.classList.add("ok"); }); } }; } },
      { min: 0, f: function (lvl) { // next step / missing step
        var at = 1 + R(W.steps.length - 1), others = []; W.steps.forEach(function (s, x) { if (x !== at) others.push(x); }); others.sort(function () { return Math.random() - 0.5; });
        var miss = lvl >= 1 && R(2), row = W.steps.map(function (s, x) { return x === at ? "<span class='q'>" + (x + 1) + ". ❓</span>" : (!miss && x > at) ? "" : "<span>" + (x + 1) + ". " + s[0] + " " + bi(s[1], s[2]) + "</span>"; }).join("");
        return { say: miss ? ["哪一個步驟不見了？", "Which wash step is missing?"] : ["洗車的下一步是什麼？", "What is the next wash step?"], ans: at, why: ["順序：" + W.steps.map(function (s) { return s[1]; }).join("、"), "Order: " + W.steps.map(function (s) { return s[2]; }).join(", ")],
          html: "<div class='wsteps'>" + row + "</div><div class='quiz'><div class='ans'>" + mix([at, others[0], others[1]]).map(stepBtn).join("") + "</div></div>" }; } },
      { min: 1, f: function (lvl) { // put the steps in order
        var order = [0, 1, 2, 3, 4].slice(0, 3 + Math.min(2, lvl - 1)), shown = order.slice().sort(function () { return Math.random() - 0.5; });
        return { say: ["照順序點洗車的步驟！", "Tap the wash steps in the right order!"], why: ["順序：" + order.map(function (x) { return W.steps[x][1]; }).join(" → "), "Order: " + order.map(function (x) { return W.steps[x][2]; }).join(" → ")],
          html: "<div class='quiz'><div class='ans'>" + shown.map(stepBtn).join("") + "</div></div>", bind: seqBind(order), reveal: seqReveal(order) }; } },
      { min: 0, f: function (lvl) { // price board math
        var big = R(2), wax = R(2), car = big ? P.big : P.small, cz = big ? "大車" : "小車", ce = big ? "big car" : "small car", cost = car + (wax ? P.wax : 0);
        if (lvl >= 1 && R(2)) { var m = 2 + R(lvl >= 3 ? 3 : 2), tot = cost * m;
          return { say: [m + " 台" + cz + (wax ? "都要打蠟" : "") + "，一共多少錢？", m + " " + ce + "s" + (wax ? ", all with wax" : "") + ". How much in all?"], ans: tot, why: [cost + " × " + m + " = " + tot, cost + " × " + m + " = " + tot], html: board + nums(mix([tot, tot + cost, tot - 30]), money) }; }
        if (lvl >= 1) { var paid = cost > 100 ? 500 : 100, ch = paid - cost;
          return { say: ["洗" + cz + (wax ? "加打蠟" : "") + "，客人付 " + paid + " 元，要找多少？", "Wash a " + ce + (wax ? " with wax" : "") + ". The customer pays NT$" + paid + ". How much change?"], ans: ch, why: [paid + " − " + cost + " = " + ch, paid + " − " + cost + " = " + ch], html: board + "<div class='till pile'>" + cash(paid) + "</div>" + nums(mix([ch, ch + 10, ch + 30]), money) }; }
        return { say: ["客人要洗" + cz + (wax ? "，還要打蠟" : "") + "。要多少錢？", "Wash a " + ce + (wax ? " with wax" : "") + ". How much?"], ans: cost, why: [wax ? car + " + " + P.wax + " = " + cost : cz + "是 " + car + " 元。", wax ? car + " + " + P.wax + " = " + cost : "A " + ce + " is NT$" + car + "."], html: board + nums(mix([cost, cost + 20, cost === P.small ? 110 : cost - 30]), money) }; } },
      { min: 2, f: function (lvl) { // waiting time
        var per = [5, 10, 15][R(3)], q = 2 + R(3), t = per * q;
        return { say: ["洗一台車要 " + per + " 分鐘。前面有 " + q + " 台車，要等幾分鐘？", "Each wash takes " + per + " minutes. There are " + q + " cars ahead. How long is the wait?"], ans: t, why: [per + " × " + q + " = " + t, per + " × " + q + " = " + t],
          html: "<div class='wsteps'>" + Array(q + 1).join("<span>🚗 ⏱" + per + "</span>") + "<span class='q'>🚙 ❓</span></div>" + nums(mix([t, t + per, t - per]), function (v) { return v + " min"; }) }; } }
    ], ["洗東西要照順序：先沖水、抹肥皂、刷一刷，最後沖乾淨！", "Try it when you wash your hands: water, soap, scrub, then rinse!"]);
  },
  books: function () { // number shelves, A-Z shelves, gaps, ABC order, counting books
    var B = C2.BOOKS, AZ = C2.SHELF_AZ, cols = ["#ffc9c9", "#a5d8ff", "#b2f2bb", "#ffec99"];
    var shelves = function (labels) { return "<div class='shelves'>" + labels.map(function (t, x) { return "<button class='bshelf' data-a='" + x + "' style='background:" + cols[x] + "'><span>📚</span><b>" + t + "</b></button>"; }).join("") + "</div>"; };
    this.job(C2.JOBS[4], 5, [
      { min: 0, f: function (lvl) { var w = [20, 25, 50, 50, 100][lvl], n = 1 + R(w * 4), s = Math.floor((n - 1) / w), lab = [0, 1, 2, 3].map(function (x) { return (x * w + 1) + "–" + (x * w + w); });
        return { say: ["這本書是 " + n + " 號，要放哪一層？", "This is book number " + n + ". Which shelf?"], ans: s, why: [n + " 在 " + lab[s] + " 中間。", n + " is between " + lab[s].replace("–", " and ") + "."], html: "<div class='bookc'>📕 <b>#" + n + "</b></div>" + shelves(lab) }; } },
      { min: 0, f: function (lvl) { var t = B[R(B.length)], L = t[0], s2 = 0; AZ.forEach(function (r, x) { if (L >= r[0] && L <= r[1]) s2 = x; });
        return { say: lvl >= 2 ? ["這本書叫 " + t + "。要放哪一層？", "This book is called " + t + ". Which shelf?"] : ["這本書叫 " + t + "，第一個字母是 " + L + "。要放哪一層？", "This book is called " + t + ". It starts with " + L + ". Which shelf?"], ans: s2, why: [L + " 在 " + AZ[s2][0] + " 到 " + AZ[s2][1] + " 中間。", L + " comes between " + AZ[s2][0] + " and " + AZ[s2][1] + "."],
          html: "<div class='bookc'>📘 <b>" + (lvl >= 2 ? t : "<u>" + L + "</u>" + t.slice(1)) + "</b></div>" + shelves(AZ.map(function (r) { return r[0] + "–" + r[1]; })) }; } },
      { min: 0, f: function (lvl) { var step = [1, 2, 5, 10, 25][Math.min(4, lvl + R(2))], st = step * (2 + R(20)), gap = 1 + R(3), ans = st + gap * step;
        var row = [0, 1, 2, 3, 4].map(function (x) { return x === gap ? "<span class='q'>❓</span>" : "<span>📗 " + (st + x * step) + "</span>"; }).join("");
        return { say: ["書要照號碼排。缺了哪一本？", "The books are in number order. Which one is missing?"], ans: ans, why: [step > 1 ? "每本多 " + step + "：" + (ans - step) + " + " + step + " = " + ans : (ans - 1) + " 的下一個是 " + ans + "。", step > 1 ? "Count by " + step + "s: " + (ans - step) + " + " + step + " = " + ans : "After " + (ans - 1) + " comes " + ans + "."],
          html: "<div class='wsteps'>" + row + "</div><div class='quiz'><div class='ans'>" + [ans, ans + 1, ans - 1].sort(function () { return Math.random() - 0.5; }).map(function (v) { return "<button class='btn' data-a='" + v + "'>📗 " + v + "</button>"; }).join("") + "</div></div>" }; } },
      { min: 1, f: function (lvl) { // ABC order: tap 3-4 titles
        var m = lvl >= 3 ? 4 : 3, pick = B.slice().sort(function () { return Math.random() - 0.5; }).slice(0, m), order = pick.slice().sort();
        return { say: ["照 ABC 的順序，把書排上架！", "Put the books on the shelf in ABC order!"], why: ["ABC 順序：" + order.join(" → "), "ABC order: " + order.join(" → ")],
          html: "<div class='quiz'><div class='ans'>" + pick.map(function (t) { return "<button class='btn' data-a='" + t + "'>📘 " + t + "</button>"; }).join("") + "</div></div>", bind: seqBind(order), reveal: seqReveal(order) }; } },
      { min: 1, f: function (lvl) { var per = 3 + R(lvl >= 3 ? 7 : 4), sh = 2 + R(3), t = per * sh;
        return { say: ["每一層放 " + per + " 本書，" + sh + " 層一共幾本？", "Each shelf holds " + per + " books. How many on " + sh + " shelves?"], ans: t, why: [per + " × " + sh + " = " + t, per + " × " + sh + " = " + t],
          html: "<div class='bshelfs'>" + Array(sh + 1).join("<div>" + Array(per + 1).join("📕") + "</div>") + "</div><div class='quiz'><div class='ans'>" + [t, t + per, t - per].sort(function () { return Math.random() - 0.5; }).map(function (v) { return "<button class='btn' data-a='" + v + "'>" + v + "</button>"; }).join("") + "</div></div>" }; } }
    ], ["去圖書館時，看看書背上的號碼和字母，就知道書放在哪裡！", "Next time you're at the library, look at the numbers and letters on the book spines!"]);
  },
  crew: function (cup) {
    var c = C2S.get(), self = this, next = C2S.nextCup(c);
    var chapter = next ? next.chapter : 5;
    c.crew = c.crew || {};
    c.activeCrew = c.activeCrew || [];
    this.frame(["隊友", "Teammates"]);
    var roster = CREW.map(function (person) {
      var active = Team.active(c, person.id), joined = c.crew[person.id];
      var action = active ? bi("休息", "Rest") : joined ? bi("上場", "Select") : bi("交談", "Talk");
      return "<div class='crewCard'>" + (person.art ? "<img src='" + A(person.art) + "' alt=''>" : "") +
        "<div><b>" + bi(person.name[0], person.name[1]) + "</b><div>" + bi(person.role[0], person.role[1]) +
        "</div>" + (joined ? "<small>" + bi("友誼", "Friendship") + " " + Team.level(c, person.id) + " / 3</small>" : "") +
        "</div><button class='btn " + (active ? "blue" : "white") + "' data-crew='" + person.id + "'" +
        (person.chapter > chapter ? " disabled" : "") + ">" + (person.chapter > chapter ?
        bi("第 " + person.chapter + " 章", "Chapter " + person.chapter) : action) + "</button></div>";
    }).join("");
    var card = this.card("<div class='tip'>" + bi("最多選兩位隊友。", "Select up to two teammates.") + " " + c.activeCrew.length + " / 2</div>" +
      roster + "<div class='act'><button class='btn white' id='crewBack'>" + bi("返回", "Back") + "</button></div>", { scroll: true });
    $("#crewBack").onclick = function () { if (cup) self.pit(cup); else self.town(); };
    $$("[data-crew]", card).forEach(function (button) {
      button.onclick = function () {
        var person = CREW.find(function (entry) { return entry.id === button.dataset.crew; });
        if (Team.active(c, person.id)) {
          c.activeCrew = c.activeCrew.filter(function (id) { return id !== person.id; });
        } else if (c.crew[person.id]) {
          if (c.activeCrew.length === 2) {
            button.innerHTML = bi("先讓一位隊友休息", "Rest one teammate first");
            return;
          }
          c.activeCrew.push(person.id);
        } else {
          ovl("<div class='crewSpeech'>" + (person.art ? "<img src='" + A(person.art) + "' alt=''>" : "") +
            "<div><b>" + bi(person.name[0], person.name[1]) + "</b><div class='tip dialogueLine'>" + readWords(person.invite[0], person.invite[1]) + dialogueReplay(person.invite[0], person.invite[1]) +
            "</div></div></div><div class='act'><button class='btn white' id='crewLater'>" + bi("稍後", "Later") +
            "</button><button class='btn blue' id='crewJoin'>" + bi("加入隊伍", "Join the team") + "</button></div>");
          Read.pair(person.invite[0], person.invite[1]);
          $("#crewLater").onclick = function () { Read.stop(); closeOvl(); };
          $("#crewJoin").onclick = function () {
            c.crew[person.id] = { races: 0 };
            if (c.activeCrew.length < 2) c.activeCrew.push(person.id);
            save();
            logCampaign(c, "Recruited " + person.name[1], cup);
            Read.stop();
            closeOvl();
            self.crew(cup);
          };
          return;
        }
        save();
        self.crew(cup);
      };
    });
  },
  chapterEnding: function (chapter, done) {
    var c = C2S.get();
    playScene("cup-" + (chapter - 1) + "-end", function () {
      c.chapterEndings = c.chapterEndings || {};
      c.chapterEndings[chapter] = true;
      save();
      done();
    });
  },
  route: function (chapter) {
    var c = C2S.get(), self = this, next = C2S.nextCup(c);
    chapter = chapter || (next || C2.CUPS[C2.CUPS.length - 1]).chapter;
    var current = CHAPTERS[chapter - 1];
    this.frame(["旅行地圖", "Race route"]);
    var tabs = CHAPTERS.map(function (entry, index) {
      return "<button class='chip' data-chapter='" + (index + 1) + "' aria-pressed='" + (index + 1 === chapter) + "'>" +
        bi(entry.title[0], entry.title[1]) + "</button>";
    }).join("");
    var stops = C2.CUPS.filter(function (cup) { return cup.chapter === chapter; }).map(function (cup) {
      var open = cup === next || C2S.won(c, cup);
      var found = c.discoveries && c.discoveries[cup.id];
      var record = CUP_DISCOVERIES[cup.week - 1];
      var status = found ? bi(record[0], record[1]) : open ? bi("可以探索", "Explore this stop") : bi("先贏前一場", "Win the previous race");
      return "<div class='routeStop'><button class='btn white' data-stop='" + cup.id + "'" + (open ? "" : " disabled") + ">" +
        bi(cup.zh, cup.en) + " · " + bi(cup.location[0], cup.location[1]) + "</button><div>" + status + "</div></div>";
    }).join("");
    var finale = C2.CUPS.find(function (cup) { return cup.chapter === chapter && cup.finale; });
    var ending = C2S.won(c, finale) ? "<button class='btn white' id='routeEnding'>" + bi("觀看章節結局", "Watch chapter ending") + "</button>" : "";
    var card = this.card("<div class='c2slots'>" + tabs + "</div><h2>" + bi(current.title[0], current.title[1]) + "</h2>" + ending + stops +
      "<div class='act'><button class='btn white' id='routeBack'>" + bi("回小鎮", "Back to town") + "</button></div>", { scroll: true });
    $$("[data-chapter]", card).forEach(function (b) { b.onclick = function () { self.route(+b.dataset.chapter); }; });
    $$("[data-stop]", card).forEach(function (b) {
      b.onclick = function () { self.scout(C2.CUPS.find(function (cup) { return cup.id === b.dataset.stop; })); };
    });
    if (ending) $("#routeEnding").onclick = function () {
      self.chapterEnding(chapter, function () { self.route(chapter); });
    };
    $("#routeBack").onclick = function () { self.town(); };
  },
  scout: function (cup) {
    var c = C2S.get(), self = this, record = CUP_DISCOVERIES[cup.week - 1], tip = TRACKNOTE[cup.track];
    var found = c.discoveries && c.discoveries[cup.id];
    this.frame([cup.zh, cup.en]);
    this.card("<div class='walkScene' id='walkScene' tabindex='0' aria-label='Walk with the left and right arrows'>" +
      "<img class='walkBackground' src='" + A("travel/scene-" + cup.chapter) + "' alt=''>" +
      "<img class='walkHero' id='walkHero' src='" + A(heroAsset("body")) + "' alt=''>" +
      (found ? "" : "<img class='walkClue' src='" + A("travel/" + (cup.chapter === 3 ? "blueprint" : cup.chapter === 5 ? "handbook" : "chart")) + "' alt=''>") +
      "</div><div class='walkControls'><button class='btn white' aria-label='Walk left' id='walkLeft'>◀</button>" +
      "<button class='btn white' aria-label='Walk right' id='walkRight'>▶</button>" +
      (found ? "<b>" + bi(record[0], record[1]) + "</b>" :
      "<button class='btn blue' id='walkCollect' disabled>" + bi("記下發現", "Log discovery") + "</button>") + "</div>" +
      this.say("kai", tip[0], tip[1]) + "<div class='act'><button class='btn white' id='scoutBack'>" + bi("旅行地圖", "Race route") +
      "</button><button class='btn white' id='scoutLesson'>" + bi("旅行筆記", "Travel lesson") + "</button><button class='btn blue' id='scoutRace'>" + bi("前往比賽", "Go to race") + "</button></div>", { scroll: true });
    var position = found ? 80 : 15;
    function move(amount) {
      position = Math.max(10, Math.min(91, position + amount));
      $("#walkHero").style.left = position + "%";
      $("#walkHero").classList.toggle("walkLeft", amount < 0);
      if ($("#walkCollect")) $("#walkCollect").disabled = position < 72;
    }
    move(0);
    $("#walkLeft").onclick = function () { move(-12); };
    $("#walkRight").onclick = function () { move(12); };
    $("#walkScene").onkeydown = function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -12 : 12);
    };
    if ($("#walkCollect")) $("#walkCollect").onclick = function () {
      c.discoveries = c.discoveries || {};
      if (c.discoveries[cup.id]) return;
      c.discoveries[cup.id] = true;
      c.money += Team.active(c, "leo") ? 50 + 25 * Team.level(c, "leo") : 50;
      save();
      sfx("win");
      logCampaign(c, "Discovered " + record[1], cup);
      self.scout(cup);
    };
    $("#scoutBack").onclick = function () { self.route(cup.chapter); };
    $("#scoutLesson").onclick = function () { self.fieldLesson(cup); };
    $("#scoutRace").onclick = function () {
      if (c.hasKit) self.enterCup(cup);
      else self.cup();
    };
  },
  fieldLesson: function (cup) {
    var self = this, lesson = FIELD_LESSONS[cup.chapter - 1], attempts = 0;
    var options = shuffle(lesson.a.map(function (answer, index) { return { text: answer, correct: index === 0 }; }));
    this.frame(["旅行筆記", "Travel lesson"]);
    var card = this.card(this.say("benny", lesson.teach[0], lesson.teach[1]) +
      "<div class='box'><div class='dialogueLine'>" + readWords(lesson.q[0], lesson.q[1]) + dialogueReplay(lesson.q[0], lesson.q[1]) + "</div><div class='act'>" + options.map(function (option, index) {
        return "<div class='spokenAnswer'><button class='btn white' data-field-answer='" + index + "'>" + bi(option.text[0], option.text[1]) + "</button>" + dialogueReplay(option.text[0], option.text[1]) + "</div>";
      }).join("") + "</div><div id='fieldFeedback' role='status'></div></div>" +
      "<div class='act'><button class='btn blue' id='fieldBack'>" + bi("返回探索", "Back to scouting") + "</button></div>", { scroll: true });
    if (!G.tester && window.KA) KA.shown();
    $("#fieldBack").onclick = function () { Read.stop(); self.scout(cup); };
    $$("[data-field-answer]", card).forEach(function (button) {
      button.onclick = function () {
        var answer = options[+button.dataset.fieldAnswer];
        attempts++;
        if (!G.tester && window.KA) KA.answer({ qid: "travel-" + cup.chapter, q: lesson.q[1], given: answer.text[1],
          expected: lesson.a[0][1], correct: answer.correct, tryNo: attempts, topic: lesson.topic });
        $("#fieldFeedback").innerHTML = "<div class='dialogueLine'>" + readWords(lesson.why[0], lesson.why[1]) + dialogueReplay(lesson.why[0], lesson.why[1]) + "</div>";
        Read.pair(lesson.why[0], lesson.why[1]);
        if (answer.correct) $$("[data-field-answer]", card).forEach(function (choice) { choice.disabled = true; });
        else button.disabled = true;
      };
    });
  },
  enterCup: function (cup) {
    var c = C2S.get(), self = this, chapter = cup.chapter - 1;
    c.chapterIntroductions = c.chapterIntroductions || {};
    if (c.chapterIntroductions[chapter]) return this.pit(cup);
    playScene("cup-" + chapter + "-intro", function () {
      c.chapterIntroductions[chapter] = true;
      save();
      self.pit(cup);
    });
  },
  pitLesson: function (cup, slot) {
    var c = C2S.get(), self = this, lesson = PIT_LESSONS[cup.track];
    var knowledge = c.pitLessons || (c.pitLessons = {});
    var attempts = knowledge[cup.track] || { correct: 0 };
    var base = G.kid === "milo" ? 0 : G.kid === "nora" ? 2 : 1;
    var level = Math.min(2, base + Math.floor(attempts.correct / 3));
    var question = lesson.questions[level];
    var answers = shuffle(question[1].map(function (answer, index) { return { text: answer, correct: index === 0 }; }));
    this.frame(["賽前練習", "Pit lesson"]);
    var card = this.card(this.say("kai", lesson.teach[0], lesson.teach[1]) +
      "<div class='box'><div class='dialogueLine'>" + readWords(question[0][0], question[0][1]) + dialogueReplay(question[0][0], question[0][1]) + "</div><div class='act'>" + answers.map(function (answer, index) {
        return "<div class='spokenAnswer'><button class='btn white' data-lesson-answer='" + index + "'>" + bi(answer.text[0], answer.text[1]) + "</button>" + dialogueReplay(answer.text[0], answer.text[1]) + "</div>";
      }).join("") + "</div></div><div class='act'><button class='btn white' id='lessonSkip'>" + bi("回維修區", "Back to pit") + "</button></div>");
    if (!G.tester && window.KA) KA.shown();
    $("#lessonSkip").onclick = function () { Read.stop(); self.pit(cup, slot); };
    $$("[data-lesson-answer]", card).forEach(function (button) {
      button.onclick = function () {
        var chosen = answers[+button.dataset.lessonAnswer];
        if (!G.tester && window.KA) KA.answer({ qid: "pit-" + cup.track + "-" + level, q: question[0][1], given: chosen.text[1],
          expected: question[1][0][1], correct: chosen.correct, tryNo: 1, topic: level ? "Mathematics" : "Engineering" });
        if (chosen.correct && attempts.lastCup !== cup.id) {
          attempts.correct++;
          attempts.lastCup = cup.id;
          c.lessonBoost = cup.id;
        }
        knowledge[cup.track] = attempts;
        save();
        self.card("<div class='tip'>" + (chosen.correct ? bi("答對了！互動比賽的加速可以更久。", "Correct! Timing boosts last longer.") :
          bi("看看解答，再試試看。", "Read the explanation and try again.")) + "</div>" +
          self.say("kai", question[2][0], question[2][1]) +
          "<div class='act'><button class='btn blue' id='pitLessonDone'>" + bi("回維修區", "Back to pit") + "</button></div>");
        $("#pitLessonDone").onclick = function () { Read.stop(); self.pit(cup, slot); };
      };
    });
  },
  /* ---------- the cup ---------- */
  cup: function () {
    var c = C2S.get(), cup = C2S.nextCup(c) || C2.CUPS[C2.CUPS.length - 1], self = this;
    this.frame([cup.zh, cup.en]);
    if (!c.hasKit) {
      this.card(this.say("max", "你還沒有車！先去模型店。", "You don't have a car yet! Visit the store first.") +
        "<div class='act'><button class='btn blue' id='cuB'>" + bi("模型店", "Hobby store") + "</button></div>");
      $("#cuB").onclick = function () { Read.stop(); self.store(); };
      return;
    }
    this.enterCup(cup);
  },
  pit: function (cup, slot) { // prep before the race: every part he owns, the track, and how the car will do
    var c = C2S.get(), self = this; slot = slot || this.pitSlot || "motor"; this.pitSlot = slot;
    if (cup === C2S.nextCup(c) && !c.resumeRace) { c.resumeRace = true; save(); }
    this.frame(["比賽前準備", "Get ready to race"]);
    var est = this.estimate(C2S.raceBuild(c, c.build), cup.track, cup.laps);
    var skills = C2S.schoolEffects(c);
    var gains = Object.keys(skills).map(function (key) {
      var skill = SCHOOL_SKILLS[key], amount = key === "boost" ? "+" + (skills[key] / 10).toFixed(2) + " s" : "+" + skills[key] + "%";
      return "<span>" + bi(skill[0], skill[1]) + " " + amount + "</span>";
    }).join("");
    var schoolTime = "";
    if (Object.keys(skills).some(function (key) { return key !== "boost"; })) {
      var baseline = this.estimate(Team.build(c, c.build), cup.track, cup.laps);
      if (!baseline.out && !est.out) schoolTime = "<span class='schoolTime'>" +
        bi("課程調校前後", "Before and after school tuning") + " " + baseline.t.toFixed(2) + " s → " + est.t.toFixed(2) + " s</span>";
    }
    var schoolNote = "<div class='pitSchool'>" + (gains || bi("答對學校小考可提升賽車能力。", "Answer correctly in school to earn race bonuses.")) + schoolTime +
      "<button class='btn white' id='puSchool'>" + bi("複習課程", "Review lessons") + "</button></div>";
    var slotBar = "<div class='c2slots'>" + C2.SLOTS.map(function (sl) { return "<button class='chip" + (sl[0] === slot ? " on" : "") + "' data-sl='" + sl[0] + "'>" + slotIcon(sl[0]) + bi(sl[1], sl[2]) + "</button>"; }).join("") + "</div>";
    var items = C2.PARTS[slot].filter(function (p) { return C2S.has(c, slot, p.v) && C2S.unlocked(c, p); }).sort(byPrice).map(function (p) {
      return "<button class='opt" + ((c.build[slot] || "stock") === p.v ? " sel" : "") + "' data-v='" + p.v + "'><img class='thumb' src='" + partImg(slot, p) + "' alt=''>" + bi(p.zh, p.en) + partTags(slot, p.v) + "</button>"; });
    var cd = this.card("<div class='pin'><b>" + bi(cup.location[0] + " · " + cup.zh, cup.location[1] + " · " + cup.en) + "</b>" + trackCard(cup.track) + "<div class='est'>⏱ " + bi("預估 " + cup.laps + " 圈：", "Estimated " + cup.laps + " laps: ") + "<b>" + (est.out ? bi("會飛出去！", "Flies off!") : est.t.toFixed(1) + "s") + "</b>" +
      (est.out ? " — " + bi("要裝滾輪", "fit rollers") : "") + "</div>" + schoolNote + slotBar + "</div>" + chunks(items, partCols()) +
      "<div class='act'><button class='btn red' id='puGo'>🏁 " + bi("自動比賽", "Auto race") + "</button><button class='btn white' id='puTown'>" + bi("回城鎮地圖", "Back to town") + "</button><button class='btn white' id='puCrew'>" + bi("隊友", "Teammates") + "</button><button class='btn white' id='puLesson'>" + bi("賽前練習", "Pit lesson") + "</button><button class='btn blue' id='puTiming'>" + bi("互動比賽", "Timing race") + "</button></div>");
    $$(".c2slots .chip", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); self.pit(cup, b.dataset.sl); }; });
    $$(".opt", cd).forEach(function (b) { b.onclick = function () { if (!C2S.unlocked(c, C2S.part(slot, b.dataset.v))) return; c.build[slot] = b.dataset.v; save(); sfx("tap"); self.pit(cup, slot); }; });
    $("#puSchool").onclick = function () { Read.stop(); self.schoolReview(function () { self.pit(cup, slot); }); };
    $("#puTown").onclick = function () { Read.stop(); self.town(); };
    $("#puCrew").onclick = function () { self.crew(cup); };
    $("#puLesson").onclick = function () { self.pitLesson(cup, slot); };
    $("#puGo").onclick = function () { start(false); };
    $("#puTiming").onclick = function () { start(true); };
    function start(interactive) {
      Read.stop();
      var missing = C2S.missingParts(c);
      if (missing.length) {
        self.shopSlot = missing[0][0];
        var msg = ["比賽前先裝好：" + missing.map(function (p) { return p[1]; }).join("、"),
          "Fit these before racing: " + missing.map(function (p) { return p[2]; }).join(", ")];
        ovl("<div class='tip dialogueLine'>" + readWords(msg[0], msg[1]) + dialogueReplay(msg[0], msg[1]) + "</div><div class='act'><button class='btn blue' id='missingFit'>" +
          bi("去裝零件", "Fit parts") + "</button><button class='btn white' id='missingShop'>" + bi("去模型店", "Hobby store") + "</button></div>");
        Read.pair(msg[0], msg[1]);
        $("#missingFit").onclick = function () { closeOvl(); self.shop("equip"); };
        $("#missingShop").onclick = function () { closeOvl(); self.shop("buy"); };
        return;
      }
      if (c.needsRepair && Team.active(c, "mei")) {
        c.needsRepair = false;
        save();
      }
      if (c.needsRepair) {
        var repair = ["車子脫軌了。檢查滾輪，再重新固定零件。", "The car left its lane. Check the rollers and secure the parts before trying again."];
        ovl("<div class='tip dialogueLine'>" + readWords(repair[0], repair[1]) + dialogueReplay(repair[0], repair[1]) +
          "</div><div class='act'><button class='btn blue' id='repairCar'>" + bi("免費修理", "Repair for free") + "</button></div>");
        Read.pair(repair[0], repair[1]);
        $("#repairCar").onclick = function () {
          c.needsRepair = false;
          save();
          closeOvl();
          self.pit(cup, slot);
        };
        return;
      }
      var luck = function (a) { return 1 + (Math.random() * 2 - 1) * a; };
      var boostTime = 1.5 + (Team.active(c, "sofia") ? 0.3 * Team.level(c, "sofia") : 0);
      if (c.lessonBoost === cup.id) boostTime += 0.5;
      boostTime += (skills.boost || 0) * 0.1;
      Race.start("race", { interactive: interactive, boostTime: boostTime, backdrop: "travel/scene-" + cup.chapter, track: cup.track, laps: cup.laps, build: C2S.raceBuild(c, Object.assign({}, c.build, { luck: luck(0.02) })),
        rivals: cup.rivals.map(function (r) { return { who: r.who, col: C2.KIDS[r.who].col, car: "c_red", build: Object.assign({}, r.build, { luck: CUP_RIVAL_PACE * luck(0.045) }) }; }),
        onDone: function (res) { self.cupResult(cup, res); } });
    }
  },
  estimate: function (b, track, laps) { // quick simulated run for the prep screen
    var old = TRACK; setTrack(track); var R = new Racer(Object.assign({}, b, { luck: 1 }), { laps: laps, lane: 0 }), t = 0;
    while (!R.done && !R.out && t < 400) { R.step(1 / 30); t += 1 / 30; }
    TRACK = old; return { t: R.t, out: R.out };
  },
  retryTip: function (c, cup, res) {
    if (res.out) return { slot: "roller", copy: ADVICE.crash };
    var baseline = this.estimate(C2S.raceBuild(c, c.build), cup.track, cup.laps).t;
    var choices = [["motor", "turbo"], ["gear", "power"], ["gear", "super"], ["tire", "soft"], ["roller", "bearing"], ["body", "sleek"]];
    var best = null;
    choices.forEach(function (choice) {
      var slot = choice[0], id = choice[1];
      if (c.build[slot] === id) return;
      var build = Object.assign({}, c.build, { [slot]: id });
      var trial = this.estimate(C2S.raceBuild(c, build), cup.track, cup.laps);
      if (!trial.out && trial.t < baseline - 0.15 && (!best || trial.t < best.time)) {
        best = { slot: slot, part: C2S.part(slot, id), time: trial.t };
      }
    }, this);
    if (!best) return { copy: TRACKNOTE[cup.track] };
    var gain = (baseline - best.time).toFixed(1);
    var owned = C2S.has(c, best.slot, best.part.v);
    best.copy = [
      "試試" + best.part.zh + "。在這條跑道上，預估可以快 " + gain + " 秒。" + (owned ? "你已經有這個零件。" : "模型店有賣。"),
      "Try " + best.part.en + ". The practice estimate is " + gain + " seconds faster on this track. " +
        (owned ? "You already own this part." : "Find it in the hobby store.")
    ];
    best.shop = !owned;
    return best;
  },
  cupResult: function (cup, res) {
    var c = C2S.get(), self = this, place = res.place, prize = !res.out && place <= 3 ? cup.prize[place - 1] : 0;
    if (prize && Team.active(c, "benny")) prize += 30 * Team.level(c, "benny");
    if (!res.out) (c.activeCrew || []).forEach(function (id) {
      if (Team.active(c, id)) c.crew[id].races++;
    });
    var g = C2.GIFTS[Math.random() * C2.GIFTS.length | 0], gift = this.gift(g);
    if (res.out) c.needsRepair = true;
    var previous = c.cups[cup.id];
    var won = place === 1 && !res.out;
    var last = !res.out && place > 1 && place >= res.order.length; // v3.5.4: last place gets effort praise
    c.money += prize;
    if (!previous || previous.place !== 1 || previous.out) c.cups[cup.id] = { place: place, out: !!res.out };
    var next = C2S.nextCup(c);
    logCampaign(c, res.out ? "Course out" : "Place " + place + (res.timing ?
      " · " + res.timing.hits + "/" + res.timing.tries + " boosts" : ""), cup);
    if (prize && (!previous || previous.out || place < previous.place)) c.trophies.push({ art: won && cup.finale ? "travel/trophy-" + cup.chapter : null, ic: cup.trophy[place - 1], zh: cup.zh + " 第" + place + "名", en: cup.en + " #" + place });
    save();
    var winner = res.order[0], friend = winner === "lucas" ? (res.order[1] || "kai") : winner;
    var line = winner === "lucas" ? [CAST[friend].zh + "：「恭喜你！下次我會更快喔！」", CAST[friend].en + ": \"Congrats! I'll be faster next time!\""] : [CAST[winner].zh + "：「好精彩的比賽！你的車也很快！」", CAST[winner].en + ": \"What a great race! Your car is fast too!\""];
    var retry = won ? null : this.retryTip(c, cup, res);
    var ending = won && cup.finale && !(c.chapterEndings && c.chapterEndings[cup.chapter]);
    var nextLabel = won && next && next.chapter > cup.chapter ?
      bi("繼續第 " + next.chapter + " 章", "Continue to Chapter " + next.chapter) : bi("下一場", "Next race");
    this.frame([cup.zh + " 結果", cup.en + " results"]);
    this.card("<div class='act cupResultActions'><button class='btn white' id='crOk'>" + bi("回小鎮", "Back to town") +
      "</button>" + (retry && retry.shop ? "<button class='btn white' id='crShop'>" + bi("查看推薦零件", "View suggested part") + "</button>" : "") +
      "<button class='btn blue' id='crNext'>" + (won && next ? nextLabel :
        won ? bi("旅行地圖", "Race route") : bi("調整再試", "Tune and retry")) + "</button></div>" +
      "<div class='big'>" + (res.out ? "💥" : last ? "🏅" : cup.trophy[place - 1] || "🏁") + " " + bi(res.out ? "脫軌" : last ? "完賽獎！" : "第 " + place + " 名", res.out ? "Course out" : last ? "Finisher!" : "Place " + place) + "</div>" +
      (last ? "<div class='tip'>" + bi("你跑完全程了！下次換一個零件試試看。", "You finished the whole race! Try a new part next time.") + "</div>" : "") +
      (retry ? "<div class='tip'>" + readWords(retry.copy[0], retry.copy[1]) + "</div>" : "") +
      "<div class='c2sub'>" + res.order.map(function (w, i) { return (i + 1) + ". " + racerLabel(w); }).join(" · ") + "</div>" +
      "<img class='resultHero' src='"+A(heroAsset(won?"happy":"determined"))+"' alt=''><div class='tip'>" + bi(line[0], line[1]) + "</div>" +
      (prize ? "<div class='tip'>💰 " + bi("獎金 " + prize + " 元，獎盃放在家裡的獎盃架！", "Prize NT$" + prize + ". The trophy goes on your shelf at home!") + "</div>" : "") +
      "<div class='tip' style='background:#fff4e6'>🎁 " + bi("神秘禮物：" + gift.zh, "Mystery gift: " + gift.en) + "</div>" +
      (res.timing ? "<div class='tip'>" + bi("成功加速 " + res.timing.hits + " 次，共嘗試 " + res.timing.tries + " 次。",
        res.timing.hits + " successful boosts in " + res.timing.tries + " attempts.") + "</div>" : "") +
      (won ? "<div class='tip'>" + (next ? bi("下一場：" + next.zh, "Next race: " + next.en) :
        bi("你是世界冠軍！", "You're the World Champion!")) + "</div>" : ""), { scroll: true });
    var spoken = retry ? retry.copy : line;
    Read.pair(spoken[0], spoken[1]); sfx(won ? "win" : "pop");
    function leave(done) {
      Read.stop();
      if (ending) self.chapterEnding(cup.chapter, done);
      else done();
    }
    $("#crOk").onclick = function () { leave(function () { self.town(); }); };
    $("#crNext").onclick = function () {
      leave(function () {
        if (!won) return self.pit(cup, retry.slot);
        if (next) return next.chapter !== cup.chapter ? self.town() : self.enterCup(next);
        self.route(cup.chapter);
      });
    };
    if (retry && retry.shop) $("#crShop").onclick = function () {
      Read.stop();
      self.shopSlot = retry.slot;
      self.sel = retry.slot + ":" + retry.part.v;
      self.shop("buy");
    };
  }
};
// each place sets its own music when you go there
Object.keys(C2G.LOCS).forEach(function (k) {
  var f = C2G[k]; if (typeof f !== "function") return;
  C2G[k] = function () { C2G.loc = C2G.LOCS[k]; Music.play(C2G.loc); return f.apply(this, arguments); };
});
