/* ===== Screens, profiles, story player, overlays ===== */
var BEST = { motor: "turbo", gear: "power", tire: "soft", roller: "yes", body: "sleek" };
var G = { kid: null, kd: null, tester: false };
var requestedProfile = new URLSearchParams(location.search).get("kid");
var activeProfile = ["nora","lucas","milo","tester"].includes(requestedProfile) ? requestedProfile : "tester";
var DB = KAKit.store(activeProfile === "tester" ? "mini4wd-tester-settings" : "mini4wd", { kids: {} });
var AVATARS = { B:["B1","B2","B3","B4","B5"], G:["G1","G2","G3","G4","G5"] };
var AVATAR_COLORS = { B1:"#1971c2",B2:"#d9480f",B3:"#2b8a3e",B4:"#c92a2a",B5:"#7048e8",G1:"#0b7285",G2:"#e67700",G3:"#c2255c",G4:"#5c940d",G5:"#6741d9" };
function validAvatar(id){return typeof id==="string" && /^[BG][1-5]$/.test(id);}
function cleanRacerName(value, limit) { return String(value || "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N} _'\-]/gu, "").replace(/\s+/g," ").trim().slice(0,limit); }
function heroName() { return G&&G.kd && cleanRacerName(G.kd.heroName,18) || "Racer"; }
function racerLabel(id, stacked) {
  if (id === "lucas") return G.kd && G.kd.heroName ? zh(heroName()) : bi("賽車手", "Racer");
  var racer = CAST[id];
  return zh(racer.zh) + (stacked ? "<small>" + esc(racer.en) + "</small>" : " " + esc(racer.en));
}
function teamName() { return G&&G.kd && G.kd.teamFormed && cleanRacerName(G.kd.teamName,24) || "Blue Bolt"; }
function heroAsset(mood,id){id=validAvatar(id)?id:G&&G.kd&&validAvatar(G.kd.avatar)?G.kd.avatar:"B1";return "hero-"+id+"_"+(["body","neutral","happy","determined"].includes(mood)?mood:"neutral");}
function personalText(value) {
  return String(value == null ? "" : value).replace(/藍色閃電隊|藍色閃電|Team Blue Bolt|Blue Bolt|陸晨|Lucas 6|Lucas/g, function(m) { return /藍色閃電|Blue Bolt/.test(m) ? teamName() : heroName(); });
}
function applyIdentity() {
  var id=G.kd&&G.kd.avatar;
  CAST.lucas.zh = G.kd&&G.kd.heroName ? heroName() : "賽車手"; CAST.lucas.en = heroName();
  CAST.lucas.img=heroAsset("neutral");CAST.lucas.col=AVATAR_COLORS[id]||"#1c7ed6";CAST.lucas.pitch=validAvatar(id)&&id[0]==="G"?1.35:1.2;
}
var AVATAR_PROFILES = {
  B1: ["藍色試車手", "Blue Test Driver", "放學後常到河邊試車。每次只換一個零件，再記下圈速。", "Tests cars by the river after school. Changes one part at a time and records the lap times."],
  B2: ["修車小幫手", "Workshop Helper", "從幫忙修腳踏車開始，練出一雙靈巧的手。最喜歡讓舊零件再派上用場。", "Learned to fix things by helping with bicycles. Loves giving old parts a second run."],
  B3: ["綠衣探險家", "Trail Scout", "愛把公園裡的小路畫成地圖。到新賽場，總會先去看看哪裡有急彎。", "Maps the little paths through the park. At a new track, scouts the tight corners first."],
  B4: ["紅衣衝刺手", "Red Sprinter", "喜歡在操場計時，也愛看車子衝過終點。輸了就回去找能快一點的方法。", "Times laps on the playground and loves a close finish. After a loss, looks for one way to get faster."],
  B5: ["銀髮零件迷", "Silver-Haired Tinkerer", "收藏各種齒輪，還會把壞掉的玩具拆開研究。常想到別人沒試過的組法。", "Collects gears and takes broken toys apart to see how they work. Often tries a build nobody else has considered."],
  G1: ["精準記錄員", "Lap-Time Detective", "把每次練習的圈速寫進小本子。最開心的是找到車子忽快忽慢的原因。", "Keeps every practice lap in a notebook. Loves solving the mystery of a car that changes speed."],
  G2: ["陽光設計師", "Sunny Designer", "先在紙上畫出喜歡的車殼，再想辦法做出來。也會幫隊友設計隊徽。", "Sketches car bodies before building them. Makes team logos for friends."],
  G3: ["彎道觀察家", "Corner Watcher", "喜歡觀察輪子在不同路面上怎麼轉。別人看直線，她常在彎道旁找到答案。", "Watches how wheels behave on different surfaces. Often finds the answer by watching a corner."],
  G4: ["公園尋寶家", "Park Explorer", "週末會去公園找有趣的小東西。遇到新零件，會先猜猜它能做什麼。", "Spends weekends looking for little discoveries in the park. Guesses what new parts do before testing them."],
  G5: ["耐心練習生", "Steady Racer", "喜歡跟朋友一起練習。就算第一圈不順，也會慢慢調整到車子跑穩。", "Likes practicing with friends. If the first lap goes poorly, keeps tuning until the car runs smoothly."]
};
var AvatarSelect={gender:null,draft:null,done:null};
function renderAvatarSelect(){
  var a=AvatarSelect;
  $("#selectTitle").innerHTML=bi("選擇角色","Choose your racer");
  $("#genderBoy").innerHTML=bi("男孩","Boy");$("#genderGirl").innerHTML=bi("女孩","Girl");
  $("#avatarCancel").innerHTML=bi("返回","Back");$("#avatarContinue").innerHTML=bi("繼續","Continue")+" ▶";
  $$("#genderRow [data-gender]").forEach(function(b){var on=b.dataset.gender===a.gender;b.classList.toggle("sel",on);b.setAttribute("aria-pressed",String(on));});
  $("#avatarGrid").innerHTML = a.gender ? AVATARS[a.gender].map(function (id) {
    var profile = AVATAR_PROFILES[id];
    return "<button type='button' class='avatarCard" + (id === a.draft ? " sel" : "") +
      "' data-avatar='" + id + "' aria-pressed='" + (id === a.draft) +
      "' style='--racer-accent:" + AVATAR_COLORS[id] + "'><img src='" + A(heroAsset("body", id)) +
      "' alt=''><span class='avatarLabel'>" + bi(profile[0], profile[1]) + "</span></button>";
  }).join("") : "";
  var profile = AVATAR_PROFILES[a.draft];
  var details = $("#selectHint");
  details.classList.toggle("avatarBio", !!profile);
  details.innerHTML = profile ?
    "<strong>" + bi(profile[0], profile[1]) + "</strong>" + readWords(profile[2], profile[3]) :
    a.gender ? bi("點選角色，看看他的故事。", "Choose a racer to read their story.") : bi("先選男孩或女孩", "Choose boy or girl first");
  $("#avatarContinue").disabled = !profile;
  $$("#avatarGrid [data-avatar]").forEach(function (button) {
    button.onclick = function (event) {
      a.draft = button.dataset.avatar;
      sfx("tap");
      renderAvatarSelect();
      if (event.detail === 0) $("#avatarGrid [data-avatar='" + a.draft + "']").focus();
    };
  });
}
function chooseAvatar(done){
  var id=G.kd.avatar;AvatarSelect={gender:validAvatar(id)?id[0]:null,draft:validAvatar(id)?id:null,done:done};
  closeOvl();show("sSelect");renderAvatarSelect();
  $$("#genderRow [data-gender]").forEach(function(b){b.onclick=function(){if(!AVATARS[b.dataset.gender])return;if(AvatarSelect.gender!==b.dataset.gender)AvatarSelect.draft=null;AvatarSelect.gender=b.dataset.gender;sfx("tap");renderAvatarSelect();};});
  $("#avatarCancel").onclick=function(){AvatarSelect.done=null;show("sMenu");refreshMenu();};
  $("#avatarContinue").onclick=function(){if(!validAvatar(AvatarSelect.draft))return;var cb=AvatarSelect.done;G.kd.avatar=AvatarSelect.draft;AvatarSelect.done=null;applyIdentity();save();show("sMenu");refreshMenu();if(cb)cb();};
}
function editIdentity(done, kind, required) {
  var k = G.kd, isTeam = kind === "team", isCar = kind === "car";
  var field = isCar ? "carName" : isTeam ? "teamName" : "heroName";
  var limit = isTeam || isCar ? 24 : 18;
  var title = isCar ? bi("替車子取名", "Name your car") : isTeam ? bi("建立隊伍", "Name your team") : bi("英雄名稱", "Name your hero");
  var label = isCar ? bi("車子名稱", "Car name") : isTeam ? bi("隊伍名稱", "Team name") : bi("英雄名稱", "Hero name");
  var spoken = isCar ? ["替車子取名", "Name your car"] : isTeam ? ["建立隊伍", "Name your team"] : ["英雄名稱", "Name your hero"];
  var preview="<div class='identityHero'><img src='"+A(heroAsset("body"))+"' alt=''></div>";
  ovl("<div class='identityTitle dialogueLine'>"+title+dialogueReplay(spoken[0], spoken[1])+"</div>"+preview+"<div class='identityForm'><label for='identityInput'>"+label+"<input type='text' inputmode='text' id='identityInput' maxlength='"+limit+"' autocomplete='off' autocapitalize='words' spellcheck='false'></label><div id='identityError' role='alert' style='color:#b42318'></div></div><div class='act'>"+(required?"":"<button class='btn white' id='identityCancel'>"+bi("取消","Cancel")+"</button>")+"<button class='btn blue' id='identityOK'>"+bi("儲存","Save")+" ▶</button></div>",true);
  Read.pair(spoken[0], spoken[1]);
  var input=$("#identityInput");input.value=k[field]||"";
  if($("#identityCancel"))$("#identityCancel").onclick=function(){closeOvl();refreshMenu();};
  function confirmName(){var name=cleanRacerName(input.value,limit);if(!name){$("#identityError").innerHTML=bi("請輸入名稱","Enter a name");return;}k[field]=name;if(isTeam)k.teamFormed=true;else if(!isCar)k.heroNamed=true;applyIdentity();save();input.blur();closeOvl();refreshMenu();if(done)done();}
  $("#identityOK").onclick=confirmName;
  input.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.isComposing){e.preventDefault();confirmName();}});
}
function ensureIdentity(done) {
  function nameThen(){if(!G.kd.heroNamed||!G.kd.heroName)editIdentity(done,"hero",false);else {applyIdentity();done();}}
  if(!validAvatar(G.kd.avatar))return chooseAvatar(function(){G.kd.heroNamed=false;nameThen();});
  nameThen();
}
function showTeamReveal(done){
  ovl("<div class='teamReveal'><div class='teamConfetti'></div><img src='"+A(heroAsset("happy"))+"' alt=''><div>"+bi("隊伍成立！","Team formed!")+"</div><b class='teamBadge'>"+esc(teamName())+"</b></div><div class='act'><button class='btn blue' id='teamRevealNext'>"+bi("繼續","Continue")+" ▶</button></div>",true);
  sfx("win");Read.pair("隊伍成立！"+teamName(),"Team formed! "+teamName());
  $("#teamRevealNext").onclick=function(){closeOvl();Read.stop();done();};
}


function freshKid() { return { stage: "shop", step: 0, avatar:null, heroName:"", heroNamed:false, teamName:"", teamFormed:false, build: JSON.parse(JSON.stringify(DEFAULT_BUILD)), points: 0, quizDone: {}, ep1: false, races: 0, settings: {} }; }
function save() { if (!G.tester) DB.save(); }
function pickKid(kid) {
  G.tester = kid === "tester";
  if (G.tester) { G.kd = freshKid(); G.kid = "tester"; applyIdentity(); return; }
  DB.kids = DB.kids || {};
  if (!DB.kids[kid]) DB.kids[kid] = freshKid();
  G.kid = kid; G.kd = DB.kids[kid]; if(G.kd.ep1&&G.kd.teamName)G.kd.teamFormed=true; applyIdentity(); if(window.KA) KA.setKid(kid);
}

var CUR = "sTitle";
function show(id) {
  $$(".scr").forEach(function (s) { s.classList.toggle("on", s.id === id); });
  CUR = id;
  var home = id !== "sTitle" && id !== "sMenu";
  $("#bHome").style.display = home ? "" : "none";
  if (id !== "sC2") {
    Music.play(id === "sRace" ? "race" : home ? "story" : "anthem");
  }
  if (id !== "sRace") Engine.stop();
}

/* ---------- overlay ---------- */
function fitIdentityViewport(){var v=window.visualViewport,el=$("#ovl");if(!el||!el.classList.contains("identityMode"))return;el.style.setProperty("--vv-height",(v?v.height:window.innerHeight)+"px");el.style.setProperty("--vv-top",(v?v.offsetTop:0)+"px");}
if(window.visualViewport){window.visualViewport.addEventListener("resize",fitIdentityViewport);window.visualViewport.addEventListener("scroll",fitIdentityViewport);}
function ovl(html,identityMode) { var card=$("#ovlCard"),el=$("#ovl");card.innerHTML=html;card.classList.remove("paged");card.__pages=null;card.__act=null;card.__opt=null;el.classList.toggle("identityMode",!!identityMode);el.classList.add("on");el.scrollTop=0;card.scrollTop=0;if(identityMode)fitIdentityViewport();else setTimeout(function(){if(!el.classList.contains("identityMode"))Pager.fit(card);},0); }

/* ---------- Pager: on phones, split a too-tall card into pages (◀ ▶) instead of scrolling ---------- */
var FIT = window.matchMedia("all"); // page on every screen size, never scroll
var Pager = {
  fit: function (card, opt) {
    if(!card||card.classList.contains("c2Scroll")||card.closest(".ovl.identityMode"))return;
    opt = opt || {}; card.__opt = opt;
    var keep = opt.keep ? (card.__pg || 0) : 0;
    var nav = card.querySelector(".pgnav"), act = card.__act;
    if (nav) { if (act && act.__home) { act.__home.insertBefore(act, act.__next || null); act.style.display = ""; } nav.remove(); }
    var blocks = opt.blocks ? opt.blocks() : $$(":scope > *", card).filter(function (b) { return !b.classList.contains("act") && !b.classList.contains("pin"); }); // .pin blocks stay on every page
    act = opt.act ? opt.act() : card.querySelector(":scope > .act");
    blocks.forEach(function (b) { b.style.display = ""; b.style.zoom = ""; $$(":scope > *", b).forEach(function (k) { if (k.__pgHid) { k.style.display = ""; k.__pgHid = false; } }); });
    card.classList.remove("paged"); card.__pages = null; card.__act = null;
    if (!FIT.matches) return;
    $$("img", card).forEach(function (im) { if (!im.complete) im.addEventListener("load", function () { if (card.__opt === opt) Pager.fit(card, Object.assign({}, opt, { keep: true, find: null })); }, { once: true }); });
    if (card.scrollHeight <= card.clientHeight + 2) return;
    nav = document.createElement("div"); nav.className = "pgnav";
    nav.innerHTML = "<button class='btn white pgp' aria-label='Back'>◀</button><span class='pgd'></span><button class='btn blue pgn'>" + bi("下一頁", "Next") + " ▶</button>";
    if (act) { act.__home = act.parentNode; act.__next = act.nextSibling; nav.appendChild(act); card.__act = act; }
    card.appendChild(nav); card.classList.add("paged");
    var cs = getComputedStyle(card);
    var avail = card.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - nav.offsetHeight - 18;
    $$(":scope > .pin", card).forEach(function (pn) { avail -= pn.getBoundingClientRect().height + 6; });
    var pages = [[]], h = 0;
    // v3.5.2: a block taller than a page (a grid of options, a list of places) is split into its own items
    var flat = [];
    blocks.forEach(function (b) {
      var bh0 = b.getBoundingClientRect().height, kids = $$(":scope > *", b).filter(function (k) { return k.getClientRects().length; });
      if (bh0 > avail && kids.length > 1 && !b.matches(".asm,.asmWrap,.schoolLab,.lessonContent,.townMap,.townBox,svg,canvas")) {
        var rows = [], lastTop = null;
        kids.forEach(function (k) { var t = Math.round(k.getBoundingClientRect().top); if (t !== lastTop) { rows.push([]); lastTop = t; } rows[rows.length - 1].push(k); });
        rows.forEach(function (row) { flat.push({ row: row }); });
      } else flat.push(b);
    });
    blocks = flat;
    blocks.forEach(function (b) {
      if (b.row) {
        var rh = Math.max.apply(null, b.row.map(function (k) { var ks = getComputedStyle(k); return k.getBoundingClientRect().height + parseFloat(ks.marginTop) + parseFloat(ks.marginBottom); })) + 6;
        if (h + rh > avail && pages[pages.length - 1].length) { pages.push([]); h = 0; }
        b.row.forEach(function (k) { pages[pages.length - 1].push(k); }); h += rh; return;
      }
      var bs = getComputedStyle(b), bh = b.getBoundingClientRect().height + parseFloat(bs.marginTop) + parseFloat(bs.marginBottom);
      if (bh > avail && b.matches && b.matches(".townMap,.townBox")) { // v3.7: shrink the map's width, not zoom, so its spots stay 48px+
        var tm0 = b.matches(".townMap") ? b : b.querySelector(".townMap"), r0 = tm0.getBoundingClientRect(), side0 = b.classList.contains("side");
        var tw = side0 ? r0.width * avail / bh : Math.max(200, (r0.height - (bh - avail)) * 16 / 9); tm0.style.width = tw + "px"; bh = avail;
      } else if (bh > avail) b.style.zoom = Math.max(0.55, avail / bh).toFixed(3), bh = avail;
      if (h + bh > avail && pages[pages.length - 1].length) {
        // v3.5.6: don't leave a page with only a small header on it; shrink the block a little instead
        var room = avail - h;
        if (b.matches && b.matches(".lessonContent") && h < avail * 0.25 && room / bh >= 0.7) { b.style.zoom = ((parseFloat(b.style.zoom) || 1) * room / bh).toFixed(3); bh = room; }
        else { pages.push([]); h = 0; }
      }
      pages[pages.length - 1].push(b); h += bh;
    });
    card.__pages = pages;
    var self = this;
    $(".pgp", nav).onclick = function () { sfx("tap"); self.go(card, card.__pg - 1); };
    $(".pgn", nav).onclick = function () { sfx("tap"); self.go(card, card.__pg + 1); };
    var fd = opt.find && opt.find(), start = fd ? pages.findIndex(function (pg) { return pg.some(function (b) { return b === fd || (b.contains && b.contains(fd)); }); }) : keep;
    this.go(card, start < 0 ? 0 : start);
  },
  go: function (card, i) {
    var pages = card.__pages; if (!pages) return;
    i = Math.max(0, Math.min(pages.length - 1, i)); card.__pg = i;
    pages.forEach(function (pg, j) { pg.forEach(function (b) { b.style.display = j === i ? "" : "none"; b.__pgHid = j !== i; }); });
    var nav = card.querySelector(".pgnav"), last = i === pages.length - 1;
    $(".pgp", nav).style.visibility = i ? "" : "hidden";
    $(".pgn", nav).style.display = last ? "none" : "";
    if (card.__act) card.__act.style.display = last ? "" : "none";
    $(".pgd", nav).textContent = pages.length > 1 ? (i + 1) + " / " + pages.length : "";
  },
  refit: function () { $$(".card").forEach(function (c) { if (c.offsetParent || c.closest(".ovl.on")) Pager.fit(c, Object.assign({}, c.__opt || {}, { keep: true, find: null })); }); }
};
addEventListener("resize", function () { clearTimeout(Pager.t); Pager.t = setTimeout(Pager.refit, 150); });
function closeOvl() { $("#ovl").classList.remove("on","identityMode"); }

/* ---------- menu ---------- */
function refreshMenu() {
  var k = activeProfile === "tester" ? (G.tester ? G.kd : null) : DB.kids && DB.kids[activeProfile];
  $("#heroMenuName").textContent = k && k.heroName ? k.heroName : "Racer · 賽車手";
  $("#heroMenuArt").innerHTML=k&&validAvatar(k.avatar)?"<img src='"+A(heroAsset("neutral",k.avatar))+"' alt=''>":"<img src='"+A(heroAsset("neutral","B1"))+"' alt=''><img src='"+A(heroAsset("neutral","G1"))+"' alt=''>";
  $("#bAppearance").innerHTML="🎨 "+bi("選擇角色","Character");$("#bIdentity").innerHTML="✏️ "+bi("名稱","Names");
  var sub = !k ? bi("新的冒險！", "A new adventure!") : bi("繼續", "Continue");
  $("#lucasSub").innerHTML = sub;
  $("#bRead").innerHTML = (Read.on ? "🔊 " : "🔇 ") + bi("讀出來", "Read aloud");
}
var STAGES = [["shop", "故事：模型店", "Story: hobby shop"], ["garage", "組車", "Build the car"], ["test", "測試跑道", "Test run"], ["park", "比賽日", "Race day"], ["race", "暖身賽", "Warm-up race"], ["win", "結局", "Ending"], ["c2", "第二章", "Chapter 2"], ["c2pm", "第二章：下課後", "Ch 2: after school (Mon PM)"], ["c2cup", "第二章：比賽日", "Ch 2: cup day"], ["c2w2", "第二章：第二週", "Ch 2: week 2 (Mon)"]];
function testerMenu() {
  var j = $("#jump");
  var chapters = CHAPTERS.map(function (chapter, index) {
    var n = index + 1;
    return ["campaign-" + n, "第" + n + "章 · " + chapter.title[0], "Chapter " + n + " · " + chapter.title[1]];
  });
  j.innerHTML = chapters.concat(STAGES).map(function (s) { return "<button class='btn white' data-s='" + s[0] + "'>" + bi(s[1], s[2]) + "</button>"; }).join("");
  j.classList.add("on");
  $$("button", j).forEach(function (b) { b.onclick = function () { sfx("tap"); if(!G.tester||!G.kd)pickKid("tester"); ensureIdentity(function(){if (b.dataset.s !== "shop" && b.dataset.s !== "garage") G.kd.build = JSON.parse(JSON.stringify(BEST)); go(b.dataset.s);}); }; });
}

/* ---------- story ---------- */
var Story = { key: null, i: 0, done: null };
function playScene(key, done) {
  Story.key = key; Story.i = 0; Story.done = done;
  var sc = SCENES[key];
  $("#sStory .bg").src = A(sc.bg);
  $$(".por").forEach(function (p) { p.classList.remove("on", "talk", "dim", "hero"); p.removeAttribute("src"); delete p.dataset.who; });
  var hero=$(".por.L");hero.src=A(heroAsset("body"));hero.classList.add("on","hero");
  show("sStory");
  storyLine();
}
function storyLine() {
  var sc = SCENES[Story.key], ln = sc.lines[Story.i], who = ln[0], c = CAST[who];
  var L = $(".por.L"), R = $(".por.R"), d = $("#dlg");
  var speaking = who === "lucas";
  if (speaking) { L.src = A(heroAsset("body")); L.classList.add("on", "hero"); }
  else if (who !== "narr") {
    var portrait = c.img;
    var chapter = /^cup-(\d)-/.exec(Story.key);
    if (who === "rex" && chapter) {
      var phase = +chapter[1];
      portrait = "travel/rex-" + (phase >= 3 ? "friendly" : phase === 2 ? "reflective" : "focused");
    }
    if (R.dataset.who !== portrait) {
      R.src = A(portrait);
      R.dataset.who = portrait;
    }
    R.classList.add("on");
  }
  L.classList.toggle("talk", who === "lucas"); R.classList.toggle("talk", who !== "lucas" && who !== "narr");
  L.classList.toggle("dim", who !== "lucas" && who !== "narr"); R.classList.toggle("dim", who === "lucas");
  d.classList.toggle("narr", who === "narr");
  var nm = $(".nm", d); nm.innerHTML = who === "narr" ? "" : racerLabel(who); nm.style.background = c.col;
  $(".zh", d).innerHTML = zh(personalText(ln[1]), true); $(".en", d).innerHTML = englishWords(personalText(ln[2]));
  Read.pair(ln[1], ln[2], c.pitch);
}
function storyNext() {
  if($("#ovl").classList.contains("on"))return;
  Read.stop(); sfx("tap");
  var sc = SCENES[Story.key];
  if(Story.key==="win" && Story.i===3 && !G.kd.teamFormed){editIdentity(function(){showTeamReveal(storyNext);},"team",true);return;}
  if (++Story.i >= sc.lines.length) { var f = Story.done; Story.done = null; if (f) f(); return; }
  storyLine();
}

/* ---------- flow ---------- */
function testChapter(chapter) {
  if (!G.tester || chapter < 1 || chapter > CHAPTERS.length) return;
  var k = G.kd, c = k.c2 = C2S.fresh(), first = (chapter - 1) * RACE_DAYS.length;
  k.stage = "done";
  c.intro = true;
  c.day = (chapter - 1) * 7;
  c.schoolChapter = chapter;
  c.money = 3500;
  c.hasKit = true;
  c.build = Object.assign({}, C2.KIT.build, BEST);
  Object.keys(C2.KIT.build).forEach(function (slot) {
    C2S.give(c, slot, C2.KIT.build[slot]);
    if (c.build[slot] !== C2.KIT.build[slot]) C2S.give(c, slot, c.build[slot]);
  });
  C2.CUPS.slice(0, first).forEach(function (cup) { c.cups[cup.id] = { place: 1 }; });
  c.chapterEndings = {};
  for (var i = 1; i < chapter; i++) c.chapterEndings[i] = true;
  playScene("cup-" + (chapter - 1) + "-intro", function () {
    c.chapterIntroductions = {};
    c.chapterIntroductions[chapter - 1] = true;
    C2G.route(chapter);
  });
}
function go(stage) {
  var checkpoint = /^campaign-([1-5])$/.exec(stage);
  if (checkpoint) return testChapter(+checkpoint[1]);
  var k = G.kd; k.stage = stage; save(); closeOvl();
  if (stage === "shop") playScene("shop", function () { k.step = 0; go("garage"); });
  else if (stage === "garage") {
    if (k.step >= PARTS.length) return go("nameCar");
    Garage.start(k.step || 0, function () { go("nameCar"); });
  }
  else if (stage === "nameCar") {
    if (k.carName) return go("test");
    editIdentity(function () { go("test"); }, "car", true);
  }
  else if (stage === "test") playScene("test", function () { Race.start("practice"); });
  else if (stage === "park") playScene("park", function () { go("race"); });
  else if (stage === "race") {
    if (!G.tester && k.step < PARTS.length) return go("garage");
    if (!G.tester && k.build.roller !== "yes") {
      Tune.open(function () { go("race"); });
      if (!k.build.roller || k.build.roller === "no") Read.pair("先裝上滾輪，再去比賽。", "Fit rollers before racing.");
      return;
    }
    Race.start("race");
  }
  else if (stage === "win") playScene("win", finishEpisode);
  else if (stage === "c2") { k.stage = "done"; save(); C2G.start(); }
  else if (stage === "c2pm" || stage === "c2cup" || stage === "c2w2") { // test shortcuts: skip Monday's class
    k.stage = "done"; k.c2 = C2S.fresh(); var c = k.c2; c.intro = true; c.lessons[0] = true; c.slot = 1;
    if (stage === "c2cup") { c.day = 5; c.slot = 0; c.tests[1] = { pct: 1, a: true }; c.money = 1500; c.hasKit = true; c.build = JSON.parse(JSON.stringify(C2.KIT.build)); Object.keys(C2.KIT.build).forEach(function (s2) { C2S.give(c, s2, C2.KIT.build[s2]); }); C2S.give(c, "roller", "yes"); c.build.roller = "yes"; C2S.give(c, "tire", "soft"); c.toolbox = ["tire:soft"]; c.build.tire = "hard"; }
    if (stage === "c2w2") { c.day = 7; c.slot = 0; c.tests[1] = { pct: 1, a: true }; c.cups.c1 = { place: 1 }; c.money = 800; c.hasKit = true; c.build = JSON.parse(JSON.stringify(C2.KIT.build)); Object.keys(C2.KIT.build).forEach(function (s2) { C2S.give(c, s2, C2.KIT.build[s2]); }); }
    save(); C2G.town();
  }
}
function maxSays(adv, buttons) {
  var a = ADVICE[adv];
  ovl("<div class='who dialogueLine'><img src='" + A("p_max") + "' alt=''><div>" + readWords(a[0], a[1]) + "</div>" + dialogueReplay(a[0], a[1], CAST.max.pitch) + "</div><div class='act'>" + buttons + "</div>");
  Read.pair(a[0], a[1], CAST.max.pitch);
}
function finishEpisode() {
  var k = G.kd; k.ep1 = true; k.stage = "done"; save();
  var pts = k.points || 0, max = PARTS.length * 2, stars = pts >= max - 1 ? 3 : pts >= max - 5 ? 2 : 1;
  ovl("<div class='big title-font'>EPISODE 1 CLEAR!</div><img class='resultHero' src='"+A(heroAsset("happy"))+"' alt=''>" +
    "<div style='text-align:center'>" + bi("第一集完成！藍色閃電隊誕生了！", "Episode 1 complete! Team Blue Bolt is born!") + "</div>" +
    "<div class='big stars'>" + "⭐".repeat(stars) + "☆".repeat(3 - stars) + "</div>" +
    "<div style='text-align:center'>" + bi("科學問題：" + pts + " / " + max + " 分", "Science quiz: " + pts + " / " + max + " points") + "</div>" +
    "<div class='tip'>💡 " + bi(TIP[0], TIP[1]) + "</div>" +
    "<div class='tip' style='background:#fff4e6'>🚧 " + bi("賽車旅程開放了：第一站是台北！", "The racing campaign is open. First stop: Taipei!") + "</div>" +
    "<div class='act'><button class='btn blue' id='rContinue'>" + bi("開始賽車旅程", "Start the racing campaign") + "</button></div>");
  sfx("win");
  var all = textOf($("#ovlCard")); Read.pair(all[0], all[1]); // read the whole result card, not only the tip
  $("#rContinue").onclick = function () { Read.stop(); go("c2"); };
}
