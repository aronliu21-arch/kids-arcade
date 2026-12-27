/* ofp-zhuyin-fix 注音自動校正 v1.0.0
 * Google 注音字型（芫荽、粉圓、字嗨楷書）每個字預設只印一種讀音，破音字、輕聲、一和不的變調會印錯。
 * 這個零件依教育部《國語辭典簡編本》的讀音，在字後面加「讀音選擇記號」（U+E01E0 起）換成正確讀音。
 * 用法：先載入 ofp-zhuyin-fix-data.js，再載入本檔。
 *   const r = OFPZhuyinFix.transform("天黑了，一起聽音樂", "Iansui");
 *   r.text 用 textContent 放進用注音字型顯示的地方；r.changed 是換了讀音的字；r.missing 是字型沒有的讀音。
 *   font-family 用 OFPZhuyinFix.fontStack("Iansui")。字型代號：Iansui、Huninn、ZihiKai。
 * Copyright (c) 2026 歐的樂星球 O's Fun Planet. MIT License. 讀音資料與補丁字型的授權見 LICENSE.md。
 */
(function () {
  const D = window.OFPZhuyinFixData;
  if (!D) return;
  const SEL = 0xE01E0;
  // 查表一律用 Map：輸入「toString」「constructor」這類字時，一般物件會拿到內建函式而當掉（2026-11-21 AI-325 複審）
  const toMap = (o) => new Map(Object.entries(o || {}));
  const FONT_KEYS = ["Iansui", "Huninn", "ZihiKai"];
  const NAMES = { Iansui: "Bpmf Iansui", Huninn: "Bpmf Huninn", ZihiKai: "Bpmf Zihi Kai Std" };
  const keyOf = (font) => (FONT_KEYS.includes(font) ? font : "Iansui");
  const VM = new Map(FONT_KEYS.map((k) => [k, toMap(D.V && D.V[k])]));
  const BM = new Map(FONT_KEYS.map((k) => [k, toMap(D.B && D.B[k])]));
  const PM = toMap(D.P);
  // 某字在某字型的預設讀音（"" ＝這款字型沒有這個字；只有收進詞表的字查得到）
  const fontDefault = (k, c) => (BM.get(k).has(c) ? BM.get(k).get(c) : BM.get("Iansui").get(c));

  const toneOf = (r) => (r.startsWith("˙") ? 5 : r.endsWith("ˊ") ? 2 : r.endsWith("ˇ") ? 3 : r.endsWith("ˋ") ? 4 : 1);
  const isCJK = (c) => !!c && /[一-鿿]/.test(c);

  // ---- 教育部詞表：資料檔 E 是簡編本原樣的 [詞目, 音讀, 又音]，整理工作在這裡做 ----
  // 整理方式：詞目去掉空白、括號、逗號；音讀照空白切成音節，輕聲點移到前面，去掉括號註記；音節數跟字數不同的不用。
  // 一個詞有好幾種讀音時，選跟芫荽預設最接近的那一個；三款字型預設都已經正確的字不用換（存成 ""）。
  const normSyl = (x) => { x = x.trim(); return x.endsWith("˙") && !x.startsWith("˙") ? "˙" + x.slice(0, -1) : x; };
  const W = (() => {
    const cand = new Map();
    for (const e of D.E || []) {
      const w = String(e[0]).replace(/[\s（）()，,]/g, "");
      if (!/^[一-鿿]+$/.test(w)) continue;
      const list = cand.get(w) || [];
      for (const zz of e.slice(1)) {
        const syl = String(zz).trim().split(/[　 ]+/).filter(Boolean).map(normSyl).map((x) => x.replace(/（.*?）|\(.*?\)/g, ""));
        if (syl.length === [...w].length && !list.some((s) => s.join() === syl.join())) list.push(syl);
      }
      cand.set(w, list);
    }
    const out = new Map();
    for (const [w, readings] of cand) {
      const cs = [...w];
      if (!readings.length || cs.length < 2) continue;
      const diff = (r) => cs.reduce((n, c, k) => n + (c !== "一" && c !== "不" && r[k] !== fontDefault("Iansui", c) ? 1 : 0), 0);
      let best = readings[0];
      for (const r of readings) if (diff(r) < diff(best)) best = r;
      const row = cs.map((c, k) => (c === "一" || c === "不" || FONT_KEYS.every((f) => fontDefault(f, c) === best[k]) ? "" : best[k]));
      if (row.some(Boolean)) out.set(w, row);
    }
    return out;
  })();
  const MAXW = Math.max(2, ...[...W.keys()].map((w) => w.length));
  const TONE = new Map();
  for (const t of Object.keys(D.T || {})) for (const c of D.T[t]) TONE.set(c, +t);

  // ---- 補丁字型：字型沒有內建的讀音（例如 看一看、好不好 的輕聲），用私用區的補丁字來畫 ----
  const bin = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
  const ready = (typeof document !== "undefined" && document.fonts && typeof FontFace !== "undefined")
    ? Promise.all(Object.values(D.F || {}).map((f) => {
        const face = new FontFace(f.family, bin(f.ttf));
        document.fonts.add(face);
        return face.load();
      })).catch(() => {})
    : Promise.resolve();
  // 放在 CSS font-family 的寫法：補丁字型排前面（它只有補丁字），其他字交給原本的注音字型
  const fontStack = (font) => {
    const k = keyOf(font), f = D.F && Object.prototype.hasOwnProperty.call(D.F, k) ? D.F[k] : null;
    return (f ? `"${f.family}", ` : "") + `"${NAMES[k]}"`;
  };
  const PUA_BACK = new Map([...PM].map(([k, v]) => [v, k.split("|")[0]]));

  // ---- 規則用的詞（沿用 注音換音.js）----
  const HE_KEEP = ["和好", "和氣", "和平", "和諧", "和睦", "和善", "和藹", "和樂", "和尚", "溫和", "柔和", "緩和", "暖和", "總和", "共和", "附和", "應和", "和聲", "和麵", "和泥", "和藥", "和事"];
  const ZI_KEEP = ["棋子", "種子", "電子", "分子", "原子", "女子", "男子", "君子", "王子", "太子", "天子", "孔子", "母子", "父子", "因子", "粒子", "質子", "中子", "瓜子", "蓮子", "弟子", "才子", "老子", "學子", "士子", "赤子", "浪子", "孝子", "皇子", "骨子"];
  const ZI_NEXT_KEEP = "彈女孫音時宮夜民";
  const DE_VERB = "說唸看吃飛動長做跑走寫畫玩唱跳笑哭想聽讀數找拿放開睡吹爬游洗穿抓搶擠擺摔拼貼剪塗講問答猜念搭排推拉丟擲翻跟追比挑選揀裝畫變演寫玩踢";
  const DE_WORD = ["覺得", "記得", "認得", "曉得", "懂得", "捨得", "值得", "免得", "顯得", "省得", "巴不得", "恨不得"];
  const DI_ADV = ["禮貌", "開心", "怡然", "謹慎", "慢慢", "高興", "認真", "用力", "大聲", "快樂", "小心", "輕輕", "靜靜", "仔細", "努力", "安靜", "熱情", "耐心", "整齊", "開朗", "好奇", "生氣", "著急", "悄悄", "默默", "偏偏", "突然", "忽然", "當然", "果然", "居然", "竟然", "仍然", "依然", "緊緊", "深深", "小小", "大大", "高高", "長長", "圓圓", "亮亮", "滿滿", "直直", "好好", "快快", "乖乖", "專心", "盡情", "慢", "快"];
  const SHU_NOUN = ["數字", "數量", "數目", "數學", "次數", "人數", "日數", "分數", "個數", "張數", "件數", "位數", "整數", "天數", "倍數", "層數", "算數", "數據", "總數", "多數", "少數", "偶數", "奇數", "函數", "變數", "常數", "點數", "筆數", "題數", "頁數", "字數", "步數", "數值", "數碼", "數列", "數詞", "歲數", "年數", "月數", "時數", "級數", "指數", "負數", "正數", "複數", "小數", "底數", "戶數", "樓數", "格數"];
  const SHU_UNIT = "秒分時日天次回遍趟場局段層圈步年月週個張件位戶頁題字筆點行列總歲級倍整偶奇多少幾種";
  const ZHANG = ["長得", "長大", "長高", "長出", "長輩", "長者", "長進", "生長", "成長", "校長", "班長", "隊長", "家長", "村長", "增長", "年長", "滋長", "助長", "首長", "組長", "院長", "市長", "縣長", "部長", "局長", "會長", "館長", "店長", "團長", "社長", "艦長", "船長", "機長", "師長", "長官"];
  const CHONG_NEXT = "疊新複組來寫做玩讀逢拍整畫生唱演播試覆現排貼填選";
  const BU_VERB = "猜打做看找走拿吃聽說想寫放跑數讀玩畫擠買賣坐站睡爬吹洗穿抓搶擺貼剪塗講問答念搭推拉丟翻追比挑選揀裝變演踢躲藏跳飛游記忘懂分辨認";
  const BU_COMP = ["出來", "出去", "開", "到", "完", "了", "起", "下", "上", "過", "見", "清", "懂", "動", "住", "成", "好", "著", "得", "來", "去", "掉", "進", "回", "對", "夠", "通"];
  const SHAO_KEEP_NEXT = "年女爺壯林", SHAO_KEEP_PREV = "年老幼";
  const HANG_PREV = "一二兩三四五六七八九十每整這哪另換空首末銀";
  const DAN_KEEP = ["子彈", "炸彈", "飛彈", "砲彈", "槍彈", "導彈", "彈藥", "彈殼", "彈頭", "榴彈", "核彈"];
  const JIAO_NEXT = "我你他她牠它誰大";
  const YI_KEEP_PREV = "第唯統之專劃加減乘除";
  const YI_KEEP_PREV2 = ["星期", "禮拜", "週", "周"];

  function inWord(s, i, list) {
    for (const w of list) for (let j = 0; j < w.length; j++) if (s[i] === w[j] && s.substr(i - j, w.length) === w) return true;
    return false;
  }

  // 算出每個字該讀什麼（null＝照字型預設）
  function readings(s) {
    s = s == null ? "" : String(s);
    const n = s.length, rd = new Array(n).fill(null), lock = new Array(n).fill(false), word = new Array(n).fill("");
    // 1. 教育部詞表：左到右、最長的詞先配
    for (let i = 0; i < n;) {
      let hit = 0;
      for (let L = Math.min(MAXW, n - i); L >= 2; L--) {
        const row = W.get(s.substr(i, L));
        if (row) {
          row.forEach((r, k) => { if (r) { rd[i + k] = r; } if (s[i + k] !== "一" && s[i + k] !== "不") lock[i + k] = true; word[i + k] = s.substr(i, L); });
          hit = L; break;
        }
      }
      i += hit || 1;
    }
    const free = (i) => !lock[i] && rd[i] === null;
    const set = (i, r) => { if (free(i)) rd[i] = r; };
    // 2. 單字規則
    for (let i = 0; i < n; i++) {
      if (!free(i)) continue;
      const c = s[i], prev = s[i - 1], next = s[i + 1];
      if (c === "和" && !inWord(s, i, HE_KEEP)) set(i, "ㄏㄢˋ");
      else if (c === "子" && isCJK(prev) && !inWord(s, i, ZI_KEEP) && !(next && ZI_NEXT_KEEP.includes(next))) set(i, "˙ㄗ");
      else if (c === "得" && (DE_VERB.includes(prev || "?") || inWord(s, i, DE_WORD))) set(i, "˙ㄉㄜ");
      else if (c === "地" && DI_ADV.some((a) => s.substr(i - a.length, a.length) === a)) set(i, "˙ㄉㄜ");
      else if (c === "數" && !inWord(s, i, SHU_NOUN) && !(prev && SHU_UNIT.includes(prev))) set(i, "ㄕㄨˇ");
      else if (c === "長" && inWord(s, i, ZHANG)) set(i, "ㄓㄤˇ");
      else if (c === "少" && !(next && SHAO_KEEP_NEXT.includes(next)) && !(prev && SHAO_KEEP_PREV.includes(prev))) set(i, "ㄕㄠˇ");
      else if (c === "行" && prev && HANG_PREV.includes(prev) && next !== "人") set(i, "ㄏㄤˊ");
      else if (c === "彈" && !inWord(s, i, DAN_KEEP)) set(i, "ㄊㄢˊ");
      else if (c === "教" && next && JIAO_NEXT.includes(next)) set(i, "ㄐㄧㄠ");
      else if (c === "重" && (prev === "雙" || (next && CHONG_NEXT.includes(next)))) set(i, "ㄔㄨㄥˊ");
    }
    // 3. 一、不的變調：看後一個字的讀音
    const toneAt = (i) => (rd[i] ? toneOf(rd[i]) : TONE.get(s[i]) || 0);
    for (let i = 0; i < n; i++) {
      if (s[i] !== "一" || rd[i] !== null) continue;
      const prev = s[i - 1], next = s[i + 1];
      if (!isCJK(next) || next === "一" || "二三四五六七八九十零".includes(next)) continue;
      if (prev && (YI_KEEP_PREV.includes(prev) || /[0-9０-９]/.test(prev))) continue;
      if (YI_KEEP_PREV2.some((w) => s.substr(i - w.length, w.length) === w)) continue;
      if (prev && prev === next) { rd[i] = "˙ㄧ"; continue; }
      const t = toneAt(i + 1);
      if (t === 4) rd[i] = "ㄧˊ"; else if (t >= 1 && t <= 3) rd[i] = "ㄧˋ";
    }
    for (let i = 0; i < n; i++) {
      if (s[i] !== "不" || rd[i] !== null) continue;
      const prev = s[i - 1], next = s[i + 1];
      if (!isCJK(next)) continue;
      if (prev && prev === next) { rd[i] = "˙ㄅㄨ"; continue; }
      if (prev && BU_VERB.includes(prev) && BU_COMP.some((w) => s.startsWith(w, i + 1))) { rd[i] = "˙ㄅㄨ"; continue; }
      if (toneAt(i + 1) === 4) rd[i] = "ㄅㄨˊ";
    }
    return { rd, word };
  }

  function transform(text, font) {
    const k = keyOf(font), V = VM.get(k);
    const s = restore(text);
    const { rd, word } = readings(s);
    const missing = [], changed = [];
    let out = "";
    for (let i = 0; i < s.length; i++) {
      out += s[i];
      const r = rd[i];
      if (!r) continue;
      const list = V.get(s[i]);
      const idx = list ? list.indexOf(r) : -1;
      const ctx = word[i] || ("一不".includes(s[i]) ? s.substr(i, 2) : s.substr(Math.max(0, i - 1), 2));
      const pua = PM.get(s[i] + "|" + r);
      if (idx > 0) { out += String.fromCodePoint(SEL + idx); changed.push({ char: s[i], reading: r, word: ctx }); }
      else if (idx < 0 && pua) { out = out.slice(0, -1) + pua; changed.push({ char: s[i], reading: r, word: ctx, patch: true }); }
      else if (idx < 0) missing.push({ char: s[i], reading: r, word: ctx });
    }
    return { text: out, missing, changed };
  }

  // 換過的文字還原成原本的字（複製文字、存檔用）
  function restore(str) {
    if (str == null) return "";
    let o = "";
    for (const ch of String(str).replace(/[\u{E01E0}-\u{E01EF}]/gu, "")) o += PUA_BACK.get(ch) || ch;
    return o;
  }

  window.OFPZhuyinFix = { transform, readings, restore, fontStack, ready };
})();
