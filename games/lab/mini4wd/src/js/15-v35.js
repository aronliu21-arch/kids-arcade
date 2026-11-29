/* ===== v3.5.0: drag-to-assemble garage, 30 cheers, auto read-aloud safety net, Chapter 1 hands-on labs ===== */

/* ---------- Assembly bench: drag each owned part onto its spot on the chassis ---------- */
var Assembly = {
  // v3.5.2 exploded view (bench is 4:3): chassis with its parts on the left, body and wing set aside on the right,
  // so nothing covers anything. x, y = centre (% of bench), w, h = size (% of bench)
  ZONES: {
    chassis: [[32, 50, 32, 80]],
    battery: [[32, 33, 15, 13]],
    motor: [[32, 55, 15, 13]],
    gear: [[32, 75, 15, 11]],
    tire: [[10, 25, 13, 17], [54, 25, 13, 17], [10, 75, 13, 17], [54, 75, 13, 17]],
    roller: [[5, 6, 9, 10], [59, 6, 9, 10], [5, 94, 9, 10], [59, 94, 9, 10]],
    damper: [[7, 50, 11, 13], [57, 50, 11, 13]],
    body: [[83, 40, 30, 62]],
    wing: [[83, 86, 30, 14]]
  },
  TABS: [["power", "動力", "Power", ["motor", "gear", "battery"]], ["wheels", "輪子", "Wheels", ["tire", "roller"]],
    ["frame", "底盤", "Chassis", ["chassis", "damper"]], ["shell", "車殼", "Body", ["body", "wing"]]],
  tabOf: function (slot) { return this.TABS.filter(function (t) { return t[3].indexOf(slot) >= 0; })[0][0]; },
  WHERE: {
    chassis: ["最底下", "at the very bottom"], battery: ["車子中間", "in the middle"], motor: ["車尾中間", "in the back middle"],
    gear: ["馬達後面", "right behind the motor"], tire: ["四個車輪的位置", "on the four wheel spots"], roller: ["四個角落", "on the four corners"],
    damper: ["左右兩側", "on the left and right sides"], body: ["蓋在最上面", "on top of everything"], wing: ["車尾最後面", "at the very back"]
  },
  img: function (slot, p) { // the big kit illustrations read better than the small icons
    var kit = { chassis: ["stock", "x_chassis"], motor: ["normal", "x_motor"], gear: ["speed", "x_gears"], tire: ["hard", "x_tires"], battery: ["stock", "x_battery"] }[slot];
    return kit && kit[0] === p.v ? A(kit[1]) : partImg(slot, p);
  },
  slotName: function (slot) { var e = C2.SLOTS.filter(function (s) { return s[0] === slot; })[0]; return e ? [e[1], e[2]] : [slot, slot]; },
  fitted: function (c, slot) {
    if (c.pending && c.pending.indexOf(slot) >= 0) return null;
    var v = c.build[slot] || C2.KIT.build[slot] || (slot === "chassis" || slot === "battery" ? "stock" : null);
    if (!v || v === "no" || v === "none" || (slot === "damper" && v === "stock")) return null;
    return C2S.part(slot, v) || null;
  },
  html: function (c, cur) {
    var self = this, missing = C2S.missingParts(c).map(function (s) { return s[0]; });
    var hint = missing.length ? bi("拖到車上，或點兩下零件就裝好。", "Drag a part onto the car, or double-tap it to install.") :
      bi("車子組好了！點車上的零件可以拆下來換。", "Your car is ready! Tap a part on the car to remove or swap it.");
    var zones = Object.keys(this.ZONES).map(function (slot) {
      var p = self.fitted(c, slot), nm = self.slotName(slot), need = missing.indexOf(slot) >= 0;
      return self.ZONES[slot].map(function (z, i) {
        var label = i === 0 || !p ? "<span class='zl'>" + bi(nm[0], nm[1]) + "</span>" : "";
        return "<div class='asmZone" + (p ? " filled" : "") + (need ? " need" : "") + "' data-zone='" + slot + "' style='left:" + z[0] + "%;top:" + z[1] + "%;width:" + z[2] + "%;height:" + z[3] + "%'>" +
          (p ? "<img src='" + self.img(slot, p) + "' alt=''>" : label) + "</div>";
      }).join("");
    }).join("");
    var owned = [];
    C2.SLOTS.forEach(function (entry) {
      var slot = entry[0];
      C2.PARTS[slot].forEach(function (p) {
        if (p.v === "no" || p.v === "none" || !C2S.has(c, slot, p.v) || !C2S.unlocked(c, p)) return;
        if (slot === "damper" && p.v === "stock") return;
        var f = self.fitted(c, slot);
        owned.push({ slot: slot, p: p, fitted: !!(f && f.v === p.v), need: missing.indexOf(slot) >= 0 });
      });
    });
    owned.sort(function (a, b) { return (b.need - a.need) || (a.fitted - b.fitted); });
    var tab = this._tab;
    if (!tab || !owned.some(function (o) { return self.tabOf(o.slot) === tab; })) {
      var needTab = owned.filter(function (o) { return o.need; })[0];
      tab = needTab ? this.tabOf(needTab.slot) : "power";
    }
    this._tab = tab;
    var tabs = this.TABS.map(function (t) {
      var n = owned.filter(function (o) { return t[3].indexOf(o.slot) >= 0; }).length, warn = t[3].some(function (s) { return missing.indexOf(s) >= 0; });
      return "<button type='button' class='asmTab" + (t[0] === tab ? " on" : "") + (warn ? " warn" : "") + "' data-tab='" + t[0] + "'>" + slotIcon(t[3][0]) + bi(t[1], t[2]) + "<small>" + n + "</small></button>";
    }).join("");
    var tray = owned.map(function (o) {
      return "<div class='asmPart" + (o.fitted ? " fitted" : "") + "' data-s='" + o.slot + "' data-t='" + self.tabOf(o.slot) + "' data-v='" + o.p.v + "' role='button' tabindex='0'" + (self.tabOf(o.slot) !== tab ? " hidden" : "") + ">" +
        "<img src='" + self.img(o.slot, o.p) + "' alt=''>" + bi(o.p.zh, o.p.en) + "</div>";
    }).join("");
    return "<div class='asm'><div class='asmHint'>" + hint + "</div><div class='asmSel' hidden></div><div class='asmWrap'><div class='asmBench'><div class='asmSplit'><span>" + zh("車殼") + " Body</span></div>" + zones + "</div>" +
      "<div><div class='asmTabs'>" + tabs + "</div><div class='asmTray'>" +
      (tray || "<i>" + bi("還沒有零件。到模型店買吧！", "No parts yet. Visit the hobby store!") + "</i>") + "</div></div></div></div>";
  },
  bind: function (cd, view) {
    var self = this, c = C2S.get(), bench = $(".asmBench", cd), picked = null, selBar = $(".asmSel", cd);
    if (!bench) return;
    var missing = C2S.missingParts(c);
    if (missing.length && c.pending && c.pending.length && !this._spoken) {
      this._spoken = true;
      Read.pair("零件都在桌上了！把每個零件拖到車上正確的位置，或點兩下零件。", "Your parts are on the bench! Drag each part to its spot on the car, or double-tap it.", CAST.max.pitch);
    }
    function setTab(t) {
      self._tab = t;
      $$(".asmTab", cd).forEach(function (b) { b.classList.toggle("on", b.dataset.tab === t); });
      $$(".asmPart", cd).forEach(function (p) { p.hidden = p.dataset.t !== t; });
    }
    $$(".asmTab", cd).forEach(function (b) { b.onclick = function () { sfx("tap"); setTab(b.dataset.tab); var t = self.TABS.filter(function (x) { return x[0] === b.dataset.tab; })[0]; Read.pair(t[1], t[2]); }; });
    function hot(slot, on) { $$(".asmZone", bench).forEach(function (z) { z.classList.toggle("hot", on && z.dataset.zone === slot); }); }
    function zoneAt(x, y, slot) {
      var zs = document.elementsFromPoint(x, y).filter(function (el) { return el.classList && el.classList.contains("asmZone"); });
      return zs.filter(function (z) { return z.dataset.zone === slot; })[0] || zs[0] || null;
    }
    function place(el, zone) {
      var slot = el.dataset.s, v = el.dataset.v, p = C2S.part(slot, v);
      if (!zone) { hot(slot, false); return; }
      if (zone.dataset.zone !== slot) {
        sfx("buzz"); hot(slot, true);
        var nm = self.slotName(slot), w = self.WHERE[slot];
        return Read.pair(p.zh + "不是裝在這裡。" + nm[0] + "要裝在" + w[0] + "。", "Not there! This part goes " + w[1] + ".");
      }
      self.install(c, slot, v, view);
    }
    function showSel(slot) { // a fitted part on the car was tapped: offer Remove
      var f = self.fitted(c, slot), nm = self.slotName(slot);
      $$(".asmZone.sel", bench).forEach(function (z) { z.classList.remove("sel"); });
      if (!f) { selBar.hidden = true; return; }
      $$(".asmZone[data-zone='" + slot + "']", bench).forEach(function (z) { z.classList.add("sel"); });
      selBar.hidden = false;
      selBar.innerHTML = "<span>" + bi(nm[0] + "：" + f.zh, nm[1] + ": " + f.en) + "</span><button type='button' class='btn red asmRm'>🔧 " + bi("拆下來", "Remove") + "</button><button type='button' class='btn white asmNo'>" + bi("留著", "Keep") + "</button>";
      $(".asmRm", selBar).onclick = function () { self.remove(c, slot, view); };
      $(".asmNo", selBar).onclick = function () { selBar.hidden = true; $$(".asmZone.sel", bench).forEach(function (z) { z.classList.remove("sel"); }); };
      Read.pair(nm[0] + "：" + f.zh + "。要拆下來嗎？", nm[1] + ": " + f.en + ". Remove it?");
    }
    $$(".asmPart", cd).forEach(function (el) {
      var start = null, ghost = null, lastTap = 0;
      el.addEventListener("pointerdown", function (e) {
        start = { x: e.clientX, y: e.clientY, id: e.pointerId }; el.setPointerCapture && el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", function (e) {
        if (!start) return;
        if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
          ghost = document.createElement("div"); ghost.className = "asmGhost"; ghost.innerHTML = $("img", el).outerHTML; document.body.append(ghost);
          hot(el.dataset.s, true); sfx("tap");
        }
        if (ghost) {
          ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY + "px";
          var z = zoneAt(e.clientX, e.clientY, el.dataset.s);
          $$(".asmZone.over", bench).forEach(function (o) { if (o !== z) o.classList.remove("over"); });
          if (z && z.dataset.zone === el.dataset.s) z.classList.add("over");
        }
      });
      function end(e) {
        if (!start) return;
        var wasDrag = !!ghost; start = null;
        if (ghost) { ghost.remove(); ghost = null; $$(".asmZone.over", bench).forEach(function (o) { o.classList.remove("over"); }); }
        if (wasDrag) return place(el, zoneAt(e.clientX, e.clientY, el.dataset.s));
        var now = Date.now();
        if (now - lastTap < 450) { lastTap = 0; return self.install(c, el.dataset.s, el.dataset.v, view); } // double-tap installs
        lastTap = now;
        // one tap picks the part up; tapping its spot on the car puts it down
        $$(".asmPart.on", cd).forEach(function (o) { o.classList.remove("on"); });
        picked = el; el.classList.add("on"); hot(el.dataset.s, true); sfx("tap");
        var p = C2S.part(el.dataset.s, el.dataset.v);
        Read.pair(p.zh + "。拖到車上，點車上的位置，或再點一下裝上去。", p.en + ". Drag it on, tap its spot, or tap again to install.");
      }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", function () { start = null; if (ghost) { ghost.remove(); ghost = null; } });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); self.install(c, el.dataset.s, el.dataset.v, view); } });
    });
    var lastZone = { t: 0, slot: null };
    bench.addEventListener("click", function (e) {
      var z = zoneAt(e.clientX, e.clientY, picked ? picked.dataset.s : "");
      if (picked) { var pk = picked; picked = null; $$(".asmPart.on", cd).forEach(function (o) { o.classList.remove("on"); }); return place(pk, z); }
      if (!z) return;
      var slot = z.dataset.zone, now = Date.now();
      if (self.fitted(c, slot)) {
        if (lastZone.slot === slot && now - lastZone.t < 450) { lastZone.t = 0; return self.remove(c, slot, view); } // double-tap on the car removes
        lastZone = { t: now, slot: slot };
        return showSel(slot);
      }
      setTab(self.tabOf(slot)); hot(slot, true); setTimeout(function () { hot(slot, false); }, 900);
      var nm = self.slotName(slot);
      Read.pair(nm[0] + "：還沒裝。", nm[1] + ": empty. Pick one below.");
    });
  },
  remove: function (c, slot, view) {
    var p = this.fitted(c, slot); if (!p) return;
    if (slot === "roller") c.build.roller = "no";
    else if (slot === "wing") c.build.wing = "none";
    else if (slot === "damper") c.build.damper = "stock";
    else { c.pending = (c.pending || []).filter(function (s) { return s !== slot; }); c.pending.push(slot); }
    save(); sfx("pop");
    view.shopSlot = slot; this._tab = this.tabOf(slot);
    view.shop("equip");
    Read.pair(p.zh + "拆下來了，放回零件盒。", p.en + " removed. It's back in your parts.");
  },
  install: function (c, slot, v, view) {
    var p = C2S.part(slot, v), wasPending = !!(c.pending && c.pending.length);
    if (!C2S.has(c, slot, v) || !C2S.unlocked(c, p)) return;
    if (slot === "body" && c.build.body !== v) c.build.paint = "orig";
    c.build[slot] = v;
    if (c.pending) { c.pending = c.pending.filter(function (s) { return s !== slot; }); if (!c.pending.length) delete c.pending; }
    c.toolbox = (c.toolbox || []).filter(function (k) { return k !== slot + ":" + v; });
    save(); sfx("win");
    view.shopSlot = slot;
    var done = !C2S.missingParts(c).length;
    if (!G.kd.carName && done) return editIdentity(function () { view.shop("equip"); }, "car", true);
    view.shop("equip");
    if (wasPending && done) Read.pair("車子組好了！可以去比賽了！", "Your car is built! Time to race!", CAST.max.pitch);
    else Read.pair(p.zh + "裝好了！", p.en + " installed!");
  }
};

/* ---------- Cheering: 30 lines, none repeats until every line has been heard ---------- */
var Cheers = {
  LINES: [
    ["加油！加油！{car}衝啊！", "Go, go, {car}!"], ["{team}加油！", "Go, {team}!"], ["相信你的車！", "Trust your car!"],
    ["穩穩的過彎！", "Smooth through the turn!"], ["直道衝刺！", "Sprint down the straight!"], ["爬上去！爬上去！", "Climb, climb!"],
    ["你做得到！", "You can do it!"], ["{hero}，加油！", "Come on, {hero}!"], ["導輪貼著牆，好穩！", "Rollers on the wall, nice and steady!"],
    ["再快一點！", "A little faster!"], ["不要放棄！", "Don't give up!"], ["馬達轉起來了！", "The motor is spinning!"],
    ["大家一起喊加油！", "Everybody cheer!"], ["追上去！", "Catch them!"], ["好帥的車！", "What a cool car!"],
    ["一圈又一圈，繼續衝！", "Lap after lap, keep going!"], ["{car}最棒！", "{car} is the best!"], ["加油！終點在前面！", "Go! The finish is ahead!"],
    ["保持速度！", "Keep up the speed!"], ["好漂亮的直道！", "Beautiful straight!"], ["衝過山坡！", "Over the hill!"],
    ["我們是{team}！", "We are {team}!"], ["加油加油加油！", "Go, go, go!"], ["你的車組得真好！", "You built a great car!"],
    ["穩住，穩住！", "Steady, steady!"], ["超越他們！", "Pass them!"], ["好快喔！", "So fast!"],
    ["冠軍就是你！", "You're the champ!"], ["輪胎抓得好緊！", "Great tire grip!"], ["最後衝刺！", "Final sprint!"]
  ],
  next: function () {
    var k = G.kd || {}, bag = Array.isArray(k.cheerBag) ? k.cheerBag : [];
    if (!bag.length) { bag = this.LINES.map(function (_, i) { return i; }); for (var i = bag.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = bag[i]; bag[i] = bag[j]; bag[j] = t; } }
    var idx = bag.shift(); k.cheerBag = bag; try { save(); } catch (e) {}
    var car = G.kd && G.kd.carName, team = G.kd && G.kd.teamName, hero = G.kd && G.kd.heroName;
    var fill = function (s, zh) {
      return s.replace("{car}", car || (zh ? "我們的車" : "our car")).replace("{team}", team || (zh ? "我們的車隊" : "team")).replace("{hero}", hero || (zh ? "賽車手" : "racer"));
    };
    var L = this.LINES[idx]; return [fill(L[0], true), fill(L[1], false)];
  }
};

/* ---------- Read-aloud safety nets ---------- */
(function () {
  // English lines that contain a typed Chinese name are read by the Chinese voice, so the name is pronounced
  var say0 = Read.say;
  Read.say = function (z, e, pitch, onEnd) { Read._t = Date.now(); return say0.call(Read, z, e, pitch, onEnd); };
  var speak0 = Read.speak;
  Read.speak = function (parts, opts) {
    Read._t = Date.now();
    parts = parts.map(function (p) { return p[1] === "en-US" && /[一-鿿]/.test(p[0]) ? [p[0], "zh-TW"] : p; });
    return speak0.call(Read, parts, opts);
  };
  function plain(el) {
    var z = $(".z", el), e = $(".e", el), zc = z ? z.cloneNode(true) : null;
    if (zc) $$(".zy,.zt", zc).forEach(function (n) { n.remove(); });
    return [zc ? zc.textContent.trim() : "", e ? e.textContent.trim() : ""];
  }
  window.textOf = function (root) {
    var zs = [], es = [];
    var line = $(".dialogueLine", root);
    var blocks = line ? [line] : $$(".bi", root).filter(function (b) { return !b.closest("button,.act,.btn") && !b.parentElement.closest(".bi"); });
    blocks.forEach(function (b) { var t = b.classList.contains("bi") ? plain(b) : plain($(".bi", b) || b); if (t[0]) zs.push(t[0]); if (t[1]) es.push(t[1]); });
    return [zs.join("。"), es.join(" ")];
  };
  // every dialog box reads itself aloud unless its own code already spoke
  var ovl0 = window.ovl;
  window.ovl = function (html, identityMode) {
    var t0 = Date.now(), r = ovl0.apply(this, arguments);
    if (!identityMode) setTimeout(function () {
      if ((Read._t || 0) >= t0 || !$("#ovl").classList.contains("on")) return;
      var t = textOf($("#ovlCard")); if (t[0] || t[1]) Read.pair(t[0], t[1]);
    }, 120);
    return r;
  };
  // every multiple-choice answer gets its own 🔊 button (listening never picks the answer)
  function addAnswerAudio() {
    $$(".ans > .btn").forEach(function (b) {
      if (b.dataset.aa || b.classList.contains("answerAudio") || b.closest(".spokenAnswer")) return;
      b.dataset.aa = "1";
      var t = b.querySelector(".bi") ? plain(b.querySelector(".bi")) : [b.textContent.trim(), ""];
      if (!t[0] && !t[1]) return;
      var wrap = document.createElement("div"); wrap.className = "spokenAnswer";
      b.parentNode.insertBefore(wrap, b); wrap.append(b);
      var a = document.createElement("button"); a.type = "button"; a.className = "btn white answerAudio"; a.textContent = "🔊";
      a.setAttribute("aria-label", "朗讀選項 · Read this answer");
      a.onclick = function (e) {
        e.stopPropagation();
        if (t[1]) Read.say(t[0], t[1]); else Read.speak([[t[0], /[一-鿿]/.test(t[0]) ? "zh-TW" : "en-US"]], {});
      };
      wrap.append(a);
    });
  }
  // v3.5.1: screens and cards that showed text without speaking read their opening lines aloud
  function autoRead(root, maxBlocks) {
    var t0 = Date.now();
    setTimeout(function () {
      if ((Read._t || 0) >= t0 || !root || !root.getClientRects().length || $("#ovl").classList.contains("on")) return;
      var bl = $$(".bi", root).filter(function (b) { return !b.closest("button,.act,.btn,.opt,.ans,.menu,.picks,.stat") && !b.parentElement.closest(".bi") && b.getClientRects().length; }).slice(0, maxBlocks || 3);
      var zs = [], es = [];
      bl.forEach(function (b) { var t = plain(b); if (t[0]) zs.push(t[0]); if (t[1]) es.push(t[1]); });
      if (zs.length || es.length) Read.pair(zs.join("。"), es.join(". "));
    }, 350);
  }
  var show0 = window.show;
  window.show = function (id) {
    var r = show0.apply(this, arguments);
    if (id === "sSelect") autoRead($("#sSelect"), 2);
    return r;
  };
  if (window.C2G && C2G.card) {
    var card0 = C2G.card;
    C2G.card = function () { var cd = card0.apply(this, arguments); autoRead(cd, 3); return cd; };
  }
  // tapping a part choice (garage / tune) reads its name and what it does
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest(".opt[data-k]");
    if (!o || o.closest("#sC2")) return;
    setTimeout(function () {
      var name = plain(o), sm = $("small", o);
      var lines = sm ? sm.innerHTML.split(/<br\s*\/?>/i).map(function (h) { var d = document.createElement("div"); d.innerHTML = h; $$(".zy,.zt,rt", d).forEach(function (n) { n.remove(); }); return d.textContent.trim(); }) : [];
      Read.pair(name[0] + "。" + (lines[0] || ""), name[1] + ". " + (lines[1] || ""));
    }, 0);
  });
  var pending = 0;
  new MutationObserver(function () { if (pending) return; pending = setTimeout(function () { pending = 0; addAnswerAudio(); }, 40); })
    .observe(document.body, { childList: true, subtree: true });
})();

/* ---------- Chapter 1 lessons (v3.5.6 review: educator + 7-year-old) ----------
   Card 1 = lab with a prediction. Card 2 = "use it in your race" + a try-at-home tip.
   Quiz = one idea question (3 choices, so the 2nd try is not a free answer) + one new-situation question with a track map. */
(function () {
  var C = [
    { use: ["比賽前：車子不動，先查電池、開關和電線。", "Before a race: if the car won't move, check the batteries, switch and wires."],
      home: ["在家試試：手電筒不亮時，也是先查電池和開關！", "Try at home: if a flashlight won't turn on, check its batteries and switch too!"],
      q: [[["電路斷開時，馬達會怎樣？", "When the loop is broken, what does the motor do?"], [["停下來", "It stops"], ["轉得更快", "It spins faster"], ["轉得慢一點", "It spins a little slower"]],
        ["電要繞一整圈才能讓馬達轉。少一段，馬達就停。", "Electricity must flow all the way around. One gap and the motor stops."]],
        [["開關是好的，車子還是不動。要查什麼？", "The switch is fine, but the car won't move. What do you check?"], [["電池", "The batteries"], ["車殼的顏色", "The body color"], ["尾翼", "The wing"]],
        ["電池沒電，電就不能繞一圈。", "Flat batteries break the loop."]]] },
    { use: ["比賽前：先看跑道。彎道多用軟胎，長直道用硬胎。", "Before a race: look at the track first. Lots of turns: soft tires. Long straights: hard tires."],
      home: ["在家試試：穿襪子和穿球鞋跑跑看，哪個停得比較快？球鞋就像軟胎，抓得住！", "Try at home: run and stop in socks, then in sneakers. Sneakers grip like soft tires!"],
      q: [[["彎道很多的跑道，哪種輪胎比較快？", "On a track with lots of turns, which tires are faster?"], [["軟輪胎", "Soft tires"], ["硬輪胎", "Hard tires"], ["都一樣", "No difference"]],
        ["軟胎在彎道抓地好，不容易滑。", "Soft tires grip in the turns, so the car doesn't slide."]],
        [["這條跑道直道很長，彎道很少。哪種輪胎比較快？", "This track has very long straights and only a few turns. Which tires are faster?"], [["硬輪胎", "Hard tires"], ["軟輪胎", "Soft tires"], ["都一樣", "No difference"]],
        ["直道多，硬胎滾得比較快。剛剛在超長直道上，硬胎贏了！", "On long straights, hard tires roll faster. On the Long Straight, hard tires won!"], "drag"]] },
    { use: ["比賽前：用手指轉轉導輪，要能自由轉動。", "Before a race: spin each roller with your finger. It must turn freely."],
      home: ["在家試試：讓球沿著牆滾。牆會帶著球走，就像牆帶著導輪。", "Try at home: roll a ball along a wall. The wall guides it, like the wall guides the rollers."],
      q: [[["沒有導輪的車，在彎道會怎樣？", "What happens to a car with no rollers in a turn?"], [["飛出跑道", "It flies off the track"], ["跑得更快", "It goes faster"], ["轉得更順", "It turns more smoothly"]],
        ["導輪貼著牆，把車留在跑道裡。", "Rollers roll along the wall and keep the car on the track."]],
        [["這條跑道只有四個彎。還需要導輪嗎？", "This track has only four turns. Does the car still need rollers?"], [["需要，每個彎都需要", "Yes, every turn needs them"], ["不需要，彎很少", "No, there are only a few turns"], ["只有直道需要", "Only on the straights"]],
        ["只要有一個彎，沒有導輪就會飛出去。", "Even one turn is enough to fly off without rollers."], "oval"]] },
    { use: ["比賽前：跑道有山坡就試力量齒輪，平的長直道就試高速齒輪。", "Before a race: hills? Try power gears. Flat with long straights? Try speed gears."],
      home: ["在家試試：騎腳踏車上坡用輕的檔，平路用重的檔跑得快。", "Try at home: on a bike, an easy gear helps you up a hill. A hard gear is fast on flat road."],
      q: [[["上坡的時候，哪種齒輪比較有力？", "Which gears are stronger going uphill?"], [["力量齒輪", "Power gears"], ["高速齒輪", "Speed gears"], ["都一樣", "No difference"]],
        ["力量齒輪讓輪子轉得慢一點，但更有力。", "Power gears turn the wheels a little slower, but with more push."]],
        [["這條跑道是平的，直道很長。哪種齒輪比較快？", "This track is flat with long straights. Which gears are faster?"], [["高速齒輪", "Speed gears"], ["力量齒輪", "Power gears"], ["都一樣", "No difference"]],
        ["沒有坡就不需要多的力量。高速齒輪在直道跑得快。", "With no hills, extra push isn't needed. Speed gears are faster on straights."], "oval"]] },
    { use: ["比賽時：等車子到直道再按加速，彎道裡不要按。", "In a race: wait until the car is on a straight to boost. Never in a turn."],
      home: ["在家試試：學校賽跑時，在直的地方衝最快，轉彎時慢一點才不會滑倒。", "Try at home: in a school race, sprint hardest on the straight part and slow down a little in the turns."],
      q: [[["什麼時候按加速最好？", "When is the best time to boost?"], [["在直道上", "On a straight"], ["在急彎裡", "In a tight turn"], ["隨時都可以", "Any time is fine"]],
        ["直道上沒有彎，加速的力量不會浪費。", "A straight has no turn, so none of the boost is wasted."]],
        [["在這條彎道很多的跑道上，哪裡加速最好？", "On this twisty track, where is the best place to boost?"], [["彎道中間短短的直道", "The short straights between turns"], ["彎道的正中間", "Right in the middle of a turn"], ["都不要加速", "Never boost"]],
        ["就算直道很短，也比在彎道裡加速好。", "Even a short straight is better than boosting in a turn."], "twisty"]] }
  ];
  function q(x) { return { q: x[0], a: x[1], c: 0, why: x[2], map: x[3] }; }
  CAMPAIGN_SCHOOL[0].forEach(function (L, i) {
    var c = C[i];
    // one idea per screen: "use it in your race", then "try at home" with its own picture
    L.cards = [L.cards[0], c.use, [c.home[0], c.home[1], "<div class='schoolVisual homeTip'><span>🏠</span><span>" + ["🔦", "👟", "⚽", "🚲", "🏃"][i] + "</span></div>"]];
    L.tip = c.home;
    L.quiz = c.q.map(q);
  });
  SCHOOL_LABS[0] = [
    { mode: "circuit2" },
    { mode: "duel", slot: "tire", parts: ["hard", "soft"], tracks: ["twisty", "drag"],
      take: ["軟胎在彎道多的跑道贏，硬胎在長直道贏。看跑道選輪胎！", "Soft tires win on twisty tracks. Hard tires win on long straights. Pick tires for the track!"] },
    { mode: "duel", slot: "roller", parts: ["no", "yes"], tracks: ["twisty", "oval"],
      take: ["沒有導輪，車子一進彎就飛出去。導輪靠著牆滾，把車留在跑道上。", "Without rollers the car flies off at the first turn. Rollers roll along the wall and keep it on the track."] },
    { mode: "duel", slot: "gear", parts: ["speed", "power"], tracks: ["hills", "oval"],
      take: ["力量齒輪爬坡比較快，高速齒輪在平的直道比較快。", "Power gears are faster up hills. Speed gears are faster on flat straights."] },
    { mode: "timing2" }
  ];
  CAMPAIGN_SCHOOL[0].forEach(function (L, i) { L.lab = SCHOOL_LABS[0][i]; });
})();

/* ---------- Chapter 1 hands-on labs ---------- */
var mountSchoolLab0 = mountSchoolLab;
mountSchoolLab = function (host, config) {
  if (["circuit2", "duel", "timing2"].indexOf(config.mode) < 0) return mountSchoolLab0(host, config);
  host.innerHTML = "<div class='labHead'><b>" + bi("動手試試看", "Try it") + "</b><div class='labInstruction'></div></div><div class='labBody'></div><div class='labBtns'></div><div class='labResult' role='status' aria-live='polite'></div>";
  var body = $(".labBody", host), btns = $(".labBtns", host), result = $(".labResult", host);
  var api = {
    prompt: function (z, e) { $(".labInstruction", host).innerHTML = readWords(z, e) + dialogueReplay(z, e, CAST.teacher.pitch); },
    say: function (z, e, speak) { result.innerHTML = "<div class='duelTake'>" + readWords(z, e) + "</div>"; if (speak) Read.pair(z, e, CAST.teacher.pitch); },
    button: function (z, e, fn, cls) { var b = document.createElement("button"); b.type = "button"; b.className = "btn " + (cls || "white"); b.innerHTML = bi(z, e); b.onclick = fn; btns.append(b); return b; },
    press: function (el, on) { el.setAttribute("aria-pressed", on ? "true" : "false"); el.classList.toggle("blue", on); el.classList.toggle("white", !on); }
  };
  if (config.mode === "circuit2") return Labs.circuit(host, body, api);
  if (config.mode === "duel") return Labs.duel(host, body, api, config);
  return Labs.timing(host, body, api);
};

var Labs = {
  /* Tap the real parts of the circuit: switch, battery and a loose wire. The motor only spins when the loop is complete. */
  circuit: function (host, body, api) {
    var st = { sw: false, bat: true, wire: true }, step = 0;
    api.prompt("點電路上的開關，讓電繞一整圈。", "Tap the switch on the circuit so electricity can go all the way around.");
    function svg() {
      var on = st.sw && st.bat && st.wire;
      return "<div class='circuitBoard" + (on ? " on" : "") + "'><svg viewBox='0 0 520 290' role='img' aria-label='circuit'>" +
        "<rect x='0' y='0' width='520' height='290' rx='14' fill='#eef6ff'/>" +
        "<path class='wire' d='M90 120V70H230'/><path class='wire' d='" + (st.sw ? "M230 70H300" : "M230 70L292 34") + "'/>" +
        "<path class='wire' d='M300 70H430V116'/><path class='wire' d='M430 184V230H290'/>" +
        "<path class='wire' d='" + (st.wire ? "M290 230H240" : "M290 230H278M252 230H240") + "'/><path class='wire' d='M240 230H90V180'/>" +
        (on ? "<path class='flow' d='M90 120V70H430V230H90Z'/>" : "") +
        // battery
        (st.bat ? "<rect x='64' y='118' width='52' height='64' rx='8' fill='#ffd43b' stroke='#222' stroke-width='3'/><text x='90' y='142' font-size='20' text-anchor='middle' font-weight='900'>+</text><text x='90' y='172' font-size='22' text-anchor='middle' font-weight='900'>−</text>" :
          "<rect x='64' y='118' width='52' height='64' rx='8' fill='none' stroke='#e03131' stroke-width='3' stroke-dasharray='6 5'/><text x='90' y='156' font-size='13' text-anchor='middle' fill='#e03131' font-weight='900'>?</text>") +
        // switch
        "<circle cx='230' cy='70' r='7' fill='#222'/><circle cx='300' cy='70' r='7' fill='#222'/>" +
        // motor
        "<circle cx='430' cy='150' r='36' fill='#ced4da' stroke='#222' stroke-width='3'/><g class='rotor'><path d='M430 122V178M402 150H458' stroke='#c92a2a' stroke-width='7' stroke-linecap='round'/></g>" +
        (!st.wire ? "<text x='265' y='222' font-size='22' text-anchor='middle'>⚡</text>" : "") +
        "<text x='90' y='205' font-size='15' text-anchor='middle' font-weight='800'>電池 Battery</text>" +
        "<text x='265' y='24' font-size='15' text-anchor='middle' font-weight='800'>開關 Switch</text>" +
        "<text x='430' y='208' font-size='15' text-anchor='middle' font-weight='800'>馬達 Motor</text>" +
        "<text x='265' y='262' font-size='15' text-anchor='middle' font-weight='800'>電線 Wire</text>" +
        "<text x='265' y='160' font-size='34' text-anchor='middle'>" + (on ? "🏎️💨" : "🏎️") + "</text>" +
        "<rect class='hit" + (step === 0 ? " tapme" : "") + "' data-hit='sw' x='214' y='20' width='100' height='72' fill='" + (step === 0 ? "rgba(255,212,59,.35)" : "transparent") + "'/>" +
        "<rect class='hit" + (step === 1 ? " tapme" : "") + "' data-hit='wire' x='228' y='206' width='76' height='48' fill='" + (step === 1 ? "rgba(255,212,59,.35)" : "transparent") + "'/>" +
        "<rect class='hit" + (step === 2 || step === 3 ? " tapme" : "") + "' data-hit='bat' x='52' y='108' width='76' height='84' fill='" + (step === 2 || step === 3 ? "rgba(255,212,59,.35)" : "transparent") + "'/>" +
        "</svg></div>";
    }
    function draw() {
      body.innerHTML = svg();
      $$("[data-hit]", body).forEach(function (h) { h.onclick = function () { tap(h.dataset.hit); }; });
    }
    function tap(what) {
      if (step >= 4) return fixTap(what);
      sfx("tap");
      if (what === "sw") st.sw = !st.sw;
      if (what === "wire") st.wire = true;
      if (what === "bat") st.bat = !st.bat;
      var on = st.sw && st.bat && st.wire;
      if (step === 0 && on) {
        step = 1; draw();
        api.say("馬達轉了！電從電池出來，繞一圈再回到電池。", "The motor spins! Electricity leaves the battery, goes all the way around and comes back.", true);
        setTimeout(function () {
          if (!host.isConnected) return;
          st.wire = false; draw();
          api.prompt("糟糕！有一條電線鬆了。找到斷掉的地方，點一下接回去。", "Oh no! A wire came loose. Find the break and tap it to fix it.");
          api.say("馬達停了。電路斷了一段，電就過不去。", "The motor stopped. With a gap in the loop, electricity can't get through.", true);
        }, 3200);
        return;
      }
      if (step === 1 && what === "wire") {
        step = 2; draw();
        api.prompt("修好了！現在點電池，把它拿出來看看。", "Fixed! Now tap the battery to take it out and see what happens.");
        return api.say("接好了，馬達又轉了！", "Fixed. The motor spins again!", true);
      }
      if (step === 3 && what === "bat") { st.bat = true; return fixRound(); }
      if (step === 2 && what === "bat" && !st.bat) {
        step = 3; draw();
        api.prompt("沒有電池，就沒有電。再點一次把電池放回去。", "No battery, no electricity. Tap again to put it back.");
        return api.say("車子不動時，先查電池、開關和電線！", "If the car won't move, check the battery, switch and wires first!", true);
      }
      draw();
      api.say(on ? "電路接通，馬達轉動。" : "電路斷開，馬達停止。", on ? "Closed loop: the motor runs." : "Open loop: the motor stops.");
    }
    // v3.5.6 fix-it game: two broken cars, the kid finds which part is wrong (switch, wire or battery)
    var fault = null, rounds = 0, miss = 0, NAME = { sw: ["開關", "the switch"], wire: ["電線", "the wire"], bat: ["電池", "the battery"] };
    function fixRound() {
      step = 4; miss = 0; var opts2 = ["sw", "wire", "bat"].filter(function (f) { return f !== fault; });
      fault = opts2[Math.random() * opts2.length | 0];
      st = { sw: fault !== "sw", bat: fault !== "bat", wire: fault !== "wire" }; draw();
      api.prompt("修車小幫手 " + (rounds + 1) + "/2：車子不動了！找出壞掉的地方，點一下修好它。", "Pit mechanic " + (rounds + 1) + "/2: the car won't move! Find the broken part and tap it to fix it.");
      api.say("看看電池、開關和電線，哪裡讓電過不去？", "Look at the battery, switch and wire. Where can't electricity get through?", true);
    }
    function fixTap(what) {
      if (step > 4) return;
      if (what !== fault) {
        miss++; sfx("buzz");
        return api.say(NAME[what][0] + "是好的。" + (miss > 1 ? "提示：找找看有沒有斷開、⚡或虛線。" : "再找找看！"), NAME[what][1].replace(/^t/, "T") + " is fine. " + (miss > 1 ? "Hint: look for a gap, a ⚡ or a dashed line." : "Keep looking!"), true);
      }
      st = { sw: true, bat: true, wire: true }; rounds++; sfx("win"); draw();
      if (rounds < 2) { api.say("修好了！問題是" + NAME[fault][0] + "。", "Fixed! The problem was " + NAME[fault][1] + ".", true); return setTimeout(function () { if (host.isConnected) fixRound(); }, 2400); }
      step = 5; api.prompt("你是修車小幫手了！", "You're a pit mechanic!");
      api.say("兩台車都修好了！車子不動時，就照順序查：電池、開關、電線。", "Both cars fixed! When a car won't move, check in order: battery, switch, wire.", true);
    }
    draw();
    api.say("現在開關是打開的，所以馬達不轉。", "The switch is open, so the motor isn't spinning.");
  },

  /* Two cars race on the real track with the real physics. Only one part is different. */
  duel: function (host, body, api, cfg) {
    var tracks = cfg.tracks, track = tracks[0], laps = cfg.laps || 1, anim = null, pick = null, raced = {}, fm = null, NB = 72, banner = null;
    var base = Object.assign({}, C2.KIT.build, { motor: "turbo", gear: "mid", tire: "soft", roller: "yes", luck: 1 });
    var opts = cfg.parts.map(function (v) { var p = C2S.part(cfg.slot, v); var b = Object.assign({}, base); b[cfg.slot] = v; return { v: v, name: [p.zh, p.en], build: b }; });
    var COL = ["#1c7ed6", "#e03131"];
    // v3.5.6: predict first (tap a car), then race, then see where each car was faster
    function askPick() {
      var T = TRACKS[track];
      api.prompt("兩台車只有" + opts[0].name[0] + "和" + opts[1].name[0] + "不一樣。在" + T.zh + "，你猜哪台會贏？點一台車。",
        "The cars differ only in " + opts[0].name[1] + " vs " + opts[1].name[1] + ". Which one will win on " + T.en + "? Tap a car.");
    }
    askPick();
    var CN = ["blue", "red"], ICO = opts.map(function (o) { var im = new Image(); im.src = CarArt.icon(cfg.slot, o.v); return im; });
    // v3.5.4: each car is shown as a real picture with its part, so kids see which car has which part
    body.innerHTML = "<div class='duelLegend'>" + opts.map(function (o, i) { return "<span class='duelCar' role='button' tabindex='0' data-pick='" + i + "' style='border-color:" + COL[i] + "'><canvas class='dcCar' width='72' height='100'></canvas><img class='dcPart' alt='' src='" + ICO[i].src + "'>" + bi(o.name[0], o.name[1]) + "</span>"; }).join("") +
      "<span class='dKey'><b class='sw' style='background:#adb5bd'></b>" + bi("直道", "Straight") + "</span><span class='dKey'><b class='sw' style='background:#ffa94d'></b>" + bi("彎道", "Turn") + "</span>" +
      (TRACKS[track].hills.length || tracks.some(function (t) { return TRACKS[t].hills.length; }) ? "<span class='dKey'><b class='sw' style='background:#a0522d'></b>" + bi("上坡", "Uphill") + "</span>" : "") +
      "</div><canvas class='duelCv'></canvas>";
    var cv = $(".duelCv", body), trackBtns = [];
    $$("[data-pick]", body).forEach(function (el) { el.onclick = function () { if (anim) return; setPick(+el.dataset.pick); }; });
    function setPick(i) {
      pick = i; sfx("tap"); go.disabled = false;
      $$("[data-pick]", body).forEach(function (el) { el.classList.toggle("picked", +el.dataset.pick === i); });
      api.say("你猜" + opts[i].name[0] + "會贏。按「開始比賽」看看！", "You picked " + opts[i].name[1] + ". Press Start to see!", true);
    }
    function clearPick() { pick = null; go.disabled = true; $$("[data-pick]", body).forEach(function (el) { el.classList.remove("picked"); }); }
    if (tracks.length > 1) trackBtns = tracks.map(function (t) {
      return api.button(TRACKS[t].zh, TRACKS[t].en, function () { if (anim) return; track = t; trackBtns.forEach(function (b, i) { api.press(b, tracks[i] === t); }); geom = shape(); fm = null; banner = null; clearPick(); askPick(); draw(null); result.innerHTML = ""; });
    });
    trackBtns.forEach(function (b, i) { api.press(b, i === 0); });
    var go = api.button("開始比賽", "Start the race", function () { if (pick === null) return; run(); }, "red");
    go.disabled = true;
    var result = $(".labResult", host);
    function withTrack(fn) { var old = TRACK; setTrack(track); try { return fn(); } finally { TRACK = old; } }
    function shape() {
      return withTrack(function () {
        var pts = [], n = 360;
        for (var i = 0; i < n; i++) { var s = TRACK.len * i / n, p = trackAt(s), hp = hillPhase(s); pts.push({ x: p.x, y: p.y, z: Race.zAt(s), k: hp >= 0 && hp < 0.5 ? "up" : hp >= 0.5 ? "down" : isCurve(s) ? "c" : "s" }); }
        var b = TRACK.box; return { pts: pts, box: b };
      });
    }
    var geom = shape();
    function fit() {
      var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.max(10, r.width * d); cv.height = Math.max(10, r.height * d);
      // 2.5D: the ground is tilted (y squashed by K) and hills rise up by z, like the race view
      var b = geom.box, K = Race.K, hz = geom.pts.some(function (p) { return p.z > 0; }) ? Race.HZ : 0;
      var y0 = b[1] * K - hz, y1 = b[3] * K, pad = 22 * d, sc = Math.min((cv.width - pad * 2) / (b[2] - b[0] || 1), (cv.height - pad * 2) / (y1 - y0 || 1));
      return { d: d, sc: sc, K: K, ox: (cv.width - (b[2] - b[0]) * sc) / 2 - b[0] * sc, oy: (cv.height - (y1 - y0) * sc) / 2 - y0 * sc };
    }
    function draw(rs) {
      var f = fit(), x = cv.getContext("2d"), P = function (p, z) { return [f.ox + p.x * f.sc, f.oy + (p.y * f.K - (z === undefined ? p.z || 0 : z)) * f.sc]; };
      x.fillStyle = "#2f7d32"; x.fillRect(0, 0, cv.width, cv.height);
      var COLS = { s: "#adb5bd", c: "#ffa94d", up: "#a0522d", down: "#d9a066" };
      x.lineCap = "round";
      // hills: a shadow on the grass, then a solid grassy bank under the raised road (no pillars)
      var hp = geom.pts.map(function (p, i) { return [p, geom.pts[(i + 1) % geom.pts.length]]; }).filter(function (q) { return q[0].z > 0.01 || q[1].z > 0.01; });
      x.lineWidth = 14 * f.d; x.strokeStyle = "rgba(0,0,0,.22)";
      hp.forEach(function (q) { var a = P(q[0], 0), c = P(q[1], 0); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(c[0], c[1]); x.stroke(); });
      hp.forEach(function (q) {
        var a = P(q[0], 0), c = P(q[1], 0), A = P(q[0]), C = P(q[1]);
        x.fillStyle = "#4f8a3a"; x.strokeStyle = "#3c6e2b"; x.lineWidth = 7 * f.d;
        x.beginPath(); x.moveTo(a[0], a[1] + 5 * f.d); x.lineTo(c[0], c[1] + 5 * f.d); x.lineTo(C[0], C[1]); x.lineTo(A[0], A[1]); x.closePath(); x.fill(); x.stroke();
      });
      x.lineWidth = 16 * f.d; x.strokeStyle = "#1b4d1d";
      x.beginPath(); geom.pts.forEach(function (p, i) { var q = P(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.stroke();
      x.lineWidth = 11 * f.d;
      for (var i = 0; i < geom.pts.length; i++) {
        var a = P(geom.pts[i]), b = P(geom.pts[(i + 1) % geom.pts.length]);
        x.strokeStyle = COLS[geom.pts[i].k]; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      }
      if (fm) { // after a race: a colored line shows which car was faster on each piece of track
        x.lineWidth = 5 * f.d;
        for (var j = 0; j < geom.pts.length; j++) { var k = Math.floor(j / geom.pts.length * NB); if (fm[k] < 0) continue;
          var a2 = P(geom.pts[j]), b2 = P(geom.pts[(j + 1) % geom.pts.length]); x.strokeStyle = COL[fm[k]]; x.beginPath(); x.moveTo(a2[0], a2[1]); x.lineTo(b2[0], b2[1]); x.stroke(); }
        var u2 = Math.min(f.d, cv.width / 420); x.font = "800 " + 12 * u2 + "px system-ui"; x.textAlign = "right"; x.lineWidth = 3 * u2; x.strokeStyle = "#fff";
        x.strokeText("顏色線＝誰在這裡比較快  Color = faster here", cv.width - 8 * u2, cv.height - 8 * u2); x.fillStyle = "#111"; x.fillText("顏色線＝誰在這裡比較快  Color = faster here", cv.width - 8 * u2, cv.height - 8 * u2);
      }
      var s0 = P(geom.pts[0]); x.fillStyle = "#fff"; x.fillRect(s0[0] - 2 * f.d, s0[1] - 9 * f.d, 4 * f.d, 18 * f.d);
      if (banner) { var ub = Math.min(f.d, cv.width / 300), bt = banner[0] + " " + banner[1].trim(); x.font = "900 " + 15 * ub + "px system-ui"; x.textAlign = "center";
        var bw = x.measureText(bt).width + 16 * ub;
        if (bw > cv.width * 0.94) { ub *= cv.width * 0.94 / bw; x.font = "900 " + 15 * ub + "px system-ui"; bw = cv.width * 0.94; } x.fillStyle = "rgba(255,243,191,.95)"; x.fillRect(cv.width / 2 - bw / 2, cv.height / 2 - 14 * ub, bw, 26 * ub); x.fillStyle = "#111"; x.fillText(bt, cv.width / 2, cv.height / 2 + 5 * ub); }
      $$(".dcCar", body).forEach(function (c, i) { var g = c.getContext("2d"), tc = CarArt.topCanvas(opts[i].build, CN[i]); g.clearRect(0, 0, c.width, c.height); g.drawImage(tc, 0, 0, c.width, c.height); });
      if (!rs) { // before the race: both cars wait on the start line
        rs = opts.map(function (o) { return { s: 0, v: 0, st: carStats(o.build) }; });
        withTrack(function () { rs.forEach(function (r, i) { var t = trackAt(0), q = P(t, 0), off = (i ? 4 : -4) * f.d, cx = q[0] - Math.sin(t.h) * off, cy = q[1] + Math.cos(t.h) * f.K * off, L = 30 * f.d;
          x.save(); x.translate(cx, cy); x.rotate(Math.atan2(Math.sin(t.h) * f.K, Math.cos(t.h)) + Math.PI / 2); x.drawImage(CarArt.topCanvas(opts[i].build, CN[i]), -L * 0.36, -L / 2, L * 0.72, L); x.restore(); }); });
        return;
      }
      withTrack(function () {
        rs.forEach(function (r, i) {
          var p, h;
          var z = 0;
          if (r.out && r.outPos) { p = { x: r.outPos.x, y: r.outPos.y }; h = r.outPos.rot; } else { var t = trackAt(r.s); p = t; h = t.h; z = Race.zAt(r.s); }
          var q = P(p, z), off = (i ? 4 : -4) * f.d, nx = -Math.sin(h), ny = Math.cos(h) * f.K;
          var cx = q[0] + nx * off, cy = q[1] + ny * off, ha = Math.atan2(Math.sin(h) * f.K, Math.cos(h));
          var tc = CarArt.topCanvas(opts[i].build, CN[i]), L = 30 * f.d;
          x.save(); x.translate(cx, cy); x.rotate(ha + Math.PI / 2);
          x.fillStyle = "rgba(0,0,0,.3)"; x.beginPath(); x.ellipse(2 * f.d, 3 * f.d, L * 0.3, L * 0.45, 0, 0, 7); x.fill();
          x.drawImage(tc, -L * 0.36, -L / 2, L * 0.72, L); x.restore();
          var tag = r.out ? "💥 飛出去了 Off!" : r.scraping ? "擦牆變慢 Scrape" : (hillPhase(r.s) >= 0 && hillPhase(r.s) < 0.5 && r.v < r.st.top * 0.75) ? "爬坡變慢 Slow climb" : "";
          if (tag) { x.font = "800 " + 12 * f.d + "px system-ui"; x.textAlign = "center"; x.lineWidth = 3 * f.d; x.strokeStyle = "#fff"; x.strokeText(tag, cx, cy - 12 * f.d - i * 13 * f.d); x.fillStyle = COL[i]; x.fillText(tag, cx, cy - 12 * f.d - i * 13 * f.d); }
        });
        // speed bars
        rs.forEach(function (r, i) {
          var u = Math.min(f.d, cv.width / 420);
          var w = Math.min(1, r.v / 32) * 90 * u, y = (6 + i * 22) * u;
          x.fillStyle = "rgba(255,255,255,.88)"; x.fillRect(6 * u, y, 122 * u, 20 * u);
          if (ICO[i].complete && ICO[i].naturalWidth) x.drawImage(ICO[i], 8 * u, y + 1 * u, 18 * u, 18 * u);
          x.fillStyle = COL[i]; x.fillRect(32 * u, y + 5 * u, w, 10 * u);
        });
      });
    }
    function run() {
      if (anim) return; result.innerHTML = ""; go.disabled = true; sfx("pop"); fm = null; banner = null;
      var rs = opts.map(function (o) { var r = new Racer(o.build, { laps: laps, lane: 0 }); r.bt = []; return r; });
      var seg = rs.map(function () { return { s: 0, c: 0, up: 0 }; });
      var est = withTrack(function () { return Math.max.apply(null, opts.map(function (o) { var t = C2G.estimate(o.build, track, laps); return t.out ? 6 : t.t; })); });
      var speed = Math.max(1, est / 8), last = performance.now();
      function frame(now) {
        if (!host.isConnected) { anim = null; return; }
        var simDt = Math.min(0.1, (now - last) / 1000) * speed; last = now;
        withTrack(function () {
          for (var t = 0; t < simDt; t += 1 / 60) rs.forEach(function (r, i) {
            if (r.done || r.out) return;
            var hp = hillPhase(r.s), k = hp >= 0 && hp < 0.5 ? "up" : isCurve(r.s) ? "c" : "s";
            r.step(1 / 60); seg[i][k] += 1 / 60;
            if (!r.lap && !r.done) { var bn = Math.floor(r.s / TRACK.len * NB); if (bn < NB && r.bt[bn] === undefined) r.bt[bn] = r.t; }
          });
        });
        draw(rs);
        if (rs.every(function (r) { return r.done || r.out; })) { anim = null; go.disabled = false; return finish(rs, seg); }
        anim = requestAnimationFrame(frame);
      }
      anim = requestAnimationFrame(frame);
    }
    function finish(rs, seg) {
      var A = opts[0].name, B = opts[1].name, guess = pick;
      raced[track] = true; clearPick();
      var left = tracks.filter(function (t) { return !raced[t]; });
      function tell(m) { api.say(m[0], m[1], !m[2]); if (m[2]) Read.pair(m[2], m[3], CAST.teacher.pitch); draw(rs); } // the box shows the short line; the voice also reads the big idea
      function verdict(win) { return guess === win ? ["你猜對了！", "You guessed right! "] : ["跟你猜的不一樣！", "Surprise! Not what you guessed. "]; }
      var vd = null;
      function after(z, e) { // next step: try the other track, or the big idea once every track was tried
        if (left.length) { var T = TRACKS[left[0]]; api.prompt("換到" + T.zh + "再比一次。同一台車還會贏嗎？先點選跑道。", "Now switch to " + T.en + ". Will the same car win? Tap that track first.");
          return [z + "換跑道再試試！", e + " Try another track!"]; }
        // experiment done: the big idea goes in the instruction line at the top (more room than the result box)
        // experiment done: the box shows the big idea; the right/surprise verdict goes on the track as a banner
        api.prompt("你做完實驗了！", "Experiment done!");
        z = z.split("看顏色線")[0]; e = e.split(" The colored line")[0];
        if (!cfg.take) return [z, e];
        banner = vd; return ["💡 " + cfg.take[0], "💡 Big idea: " + cfg.take[1], z + cfg.take[0], e + " " + cfg.take[1]];
      }
      if (rs[0].out || rs[1].out) {
        var o = rs[0].out ? 0 : 1, nm = opts[o].name, ok = opts[1 - o].name, v = verdict(1 - o); vd = v;
        sfx("buzz");
        var m1 = after(v[0] + nm[0] + "在彎道飛出跑道了！" + ok[0] + "把車留在跑道上。", v[1] + nm[1] + " flew off in a turn! " + ok[1] + " kept the car on the track.");
        return tell(m1);
      }
      fm = [];
      for (var k = 0; k < NB; k++) {
        var d0 = (rs[0].bt[k + 1] !== undefined ? rs[0].bt[k + 1] : rs[0].t) - rs[0].bt[k], d1 = (rs[1].bt[k + 1] !== undefined ? rs[1].bt[k + 1] : rs[1].t) - rs[1].bt[k];
        fm.push(isNaN(d0) || isNaN(d1) || Math.abs(d0 - d1) < 0.004 ? -1 : d0 < d1 ? 0 : 1);
      }
      draw(rs);
      var win = rs[0].t < rs[1].t ? 0 : 1, gap = Math.abs(rs[0].t - rs[1].t).toFixed(1);
      var parts = [["s", "直道", "the straights"], ["c", "彎道", "the turns"], ["up", "上坡", "the climbs"]].map(function (k) {
        var d = seg[1][k[0]] - seg[0][k[0]]; if (Math.abs(d) < 0.15) return null;
        var f = d > 0 ? A : B; return [f[0] + "在" + k[1] + "快了 " + Math.abs(d).toFixed(1) + " 秒", f[1] + ": " + Math.abs(d).toFixed(1) + " s faster on " + k[2]];
      }).filter(Boolean);
      sfx("win");
      // short on purpose: the colored line on the track shows where each car was faster
      var v2 = verdict(win); vd = v2; var m2 = after(v2[0] + opts[win].name[0] + "贏了 " + gap + " 秒！",
        v2[1] + opts[win].name[1] + " won by " + gap + " s!");
      tell(m2);
    }
    requestAnimationFrame(function () { draw(null); });
  },

  /* Boost practice on the real oval: tap Boost only while the car is on a green straight */
  timing: function (host, body, api) {
    var track = "oval", s = 0, boostUntil = 0, skidUntil = 0, tries = 0, hits = 0, running = false, msg = null;
    api.prompt("車子在綠色直道上時按加速。在彎道按就浪費了！三次機會。", "Tap Boost while the car is on a green straight. Boosting in a turn is wasted! You get 3 tries.");
    body.innerHTML = "<canvas class='duelCv'></canvas>";
    var cv = $(".duelCv", body);
    function withTrack(fn) { var old = TRACK; setTrack(track); try { return fn(); } finally { TRACK = old; } }
    var pts = withTrack(function () { var a = []; for (var i = 0; i < 300; i++) { var q = TRACK.len * i / 300; a.push({ x: trackAt(q).x, y: trackAt(q).y, c: isCurve(q) }); } return a; });
    var box = TRACKS.oval.box, len = TRACKS.oval.len;
    function draw() {
      var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(10, r.width * d); cv.height = Math.max(10, r.height * d);
      var x = cv.getContext("2d"), pad = 24 * d, sc = Math.min((cv.width - pad * 2) / (box[2] - box[0]), (cv.height - pad * 2) / (box[3] - box[1]));
      var ox = (cv.width - (box[2] - box[0]) * sc) / 2 - box[0] * sc, oy = (cv.height - (box[3] - box[1]) * sc) / 2 - box[1] * sc;
      x.fillStyle = "#2f7d32"; x.fillRect(0, 0, cv.width, cv.height); x.lineCap = "round"; x.lineWidth = 14 * d;
      for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; x.strokeStyle = a.c ? "#ffa94d" : "#69db7c"; x.beginPath(); x.moveTo(ox + a.x * sc, oy + a.y * sc); x.lineTo(ox + b.x * sc, oy + b.y * sc); x.stroke(); }
      var p = withTrack(function () { return trackAt(s); }), cx = ox + p.x * sc, cy = oy + p.y * sc, now = performance.now();
      // v3.5.6: a boost in a turn makes the car skid wide and slow down, so the kid sees why it's wasted
      if (now < skidUntil) { var wob = Math.sin(now / 40) * 0.25; cx += Math.cos(p.h + Math.PI / 2) * 12 * d; cy += Math.sin(p.h + Math.PI / 2) * 12 * d; x.save(); x.translate(cx, cy); x.rotate(p.h + wob);
        x.font = "900 " + 18 * d + "px system-ui"; x.fillText("💨", -26 * d, 6 * d); } else { x.save(); x.translate(cx, cy); x.rotate(p.h); }
      if (now < boostUntil) { x.fillStyle = "#ff922b"; x.beginPath(); x.moveTo(-10 * d, -4 * d); x.lineTo(-24 * d, 0); x.lineTo(-10 * d, 4 * d); x.fill(); }
      x.rotate(Math.PI / 2); var L = 30 * d; x.drawImage(CarArt.topCanvas(C2.KIT.build, "blue"), -L * 0.36, -L / 2, L * 0.72, L); x.restore();
      x.fillStyle = "#fff"; x.font = "900 " + 16 * d + "px system-ui"; x.textAlign = "left";
      x.fillText("加速 Boost: " + hits + " / " + tries + " (3)", 10 * d, 22 * d);
      if (msg && now < msg.until) { x.textAlign = "center"; x.font = "900 " + 20 * d + "px system-ui"; x.lineWidth = 4 * d; x.strokeStyle = "#000"; x.strokeText(msg.t, cv.width / 2, cv.height / 2); x.fillStyle = msg.col; x.fillText(msg.t, cv.width / 2, cv.height / 2); }
    }
    var last = 0;
    function loop(now) {
      if (!host.isConnected || !running) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var curve = withTrack(function () { return isCurve(s); }), boosting = now < boostUntil;
      s = (s + dt * len / 7 * (curve ? 0.75 : 1.1) * (boosting && !curve ? 1.6 : 1) * (now < skidUntil ? 0.45 : 1)) % len;
      draw(); requestAnimationFrame(loop);
    }
    var start = api.button("開始練習", "Start practice", function () {
      if (running) return; try { cv.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} running = true; tries = 0; hits = 0; boost.disabled = false; start.disabled = true; last = performance.now(); requestAnimationFrame(loop);
    }, "blue");
    var boost = api.button("🔥 加速！", "Boost!", function () {
      if (!running) return; tries++;
      var curve = withTrack(function () { return isCurve(s); });
      if (!curve) { hits++; sfx("win"); boostUntil = performance.now() + 1400; msg = { t: "好時機！ Great!", col: "#69db7c", until: performance.now() + 900 }; }
      else { sfx("buzz"); skidUntil = performance.now() + 1000; msg = { t: "打滑了！ Skid in the turn!", col: "#ffa94d", until: performance.now() + 1100 }; }
      if (tries >= 3) {
        boost.disabled = true;
        setTimeout(function () {
          running = false; start.disabled = false;
          api.say(hits === 3 ? "三次都在直道加速，太棒了！" : "你有 " + hits + " 次在直道加速。直道才是加速的好地方！",
            hits === 3 ? "All three boosts on the straight. Excellent!" : hits + " of your boosts were on a straight. Straights are the place to boost!", true);
          if (hits < 3) api.prompt("在彎道加速，車子會打滑變慢。再練一次，三次都在綠色直道按！", "Boosting in a turn makes the car skid and slow down. Practice again: all three on the green straights!");
        }, 1500);
      }
    });
    boost.disabled = true;
    requestAnimationFrame(draw);
  }
};
