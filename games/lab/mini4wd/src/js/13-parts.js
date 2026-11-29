/* The expansion is additive. Legacy part IDs and default builds are preserved. */
var EXPANSION = {
  body: [
    ["dolphin", "海豚車殼", "Dolphin Shell", 320, 1.10, 0.97, 1.00],
    ["utility", "工務車殼", "Utility Shell", 340, 0.95, 1.13, 1.08],
    ["ray", "飛魟車殼", "Flying Ray Shell", 460, 1.09, 1.06, 0.98],
    ["bubble", "氣泡車殼", "Bubble Shell", 390, 0.99, 1.09, 1.07],
    ["wedge", "楔形車殼", "Wedge Shell", 510, 1.13, 0.95, 1.02],
    ["rail", "銀軌車殼", "Silver Rail Shell", 520, 1.13, 0.98, 0.98],
    ["mantis", "螳螂車殼", "Mantis Shell", 610, 1.04, 1.02, 1.12],
    ["heritage", "復古車殼", "Heritage Shell", 630, 0.99, 1.14, 1.07],
    ["rally", "越野車殼", "Rally Shell", 720, 0.97, 1.14, 1.12],
    ["stratos", "星際車殼", "Stratos Shell", 790, 1.16, 0.98, 1.01]
  ],
  motor: [
    ["commuter", "通勤馬達", "Commuter Motor", 240, 1.13, 1.19],
    ["copper", "銅線馬達", "Copper-Wound Motor", 410, 1.28, 1.16],
    ["flash", "閃光馬達", "Flash Motor", 490, 1.45, 0.94],
    ["hill", "登山馬達", "Hill Motor", 560, 1.16, 1.55],
    ["vent", "通風馬達", "Vented Motor", 630, 1.42, 1.13],
    ["bronze", "青銅馬達", "Bronze Motor", 760, 1.34, 1.49],
    ["turbine", "渦輪馬達", "Turbine Motor", 880, 1.59, 0.99]
  ],
  gear: [
    ["bluepair", "藍色雙齒輪", "Blue Gear Pair", 170, 1.08, 1.02],
    ["planet", "行星齒輪", "Planet Gears", 250, 0.96, 1.40],
    ["spur", "正齒輪組", "Spur Gear Set", 260, 1.13, 0.93],
    ["compound", "複合齒輪", "Compound Gears", 320, 0.93, 1.64],
    ["helix", "斜齒輪組", "Helical Gear Set", 410, 1.17, 0.87]
  ],
  tire: [
    ["ribbed", "細紋輪胎", "Ribbed Tires", 130, 0.94, 1.04, 1.03],
    ["rubber", "黏地輪胎", "Sticky Rubber Tires", 160, 1.16, 0.96, 1.03],
    ["block", "方紋輪胎", "Block Tread Tires", 220, 1.11, 0.94, 1.15],
    ["profile", "薄型輪胎", "Low Profile Tires", 240, 0.95, 1.12, 0.95],
    ["diagonal", "斜紋輪胎", "Diagonal Tread Tires", 300, 1.19, 1.01, 1.02],
    ["sprint", "競速光頭胎", "Sprint Slicks", 360, 0.89, 1.17, 0.91]
  ],
  roller: [
    ["silver", "銀色滾輪", "Silver Rollers", 125, 1.30, 1.00],
    ["gold", "金色軸承滾輪", "Gold Bearing Rollers", 220, 1.49, 0.98],
    ["slim", "薄型滾輪", "Slim Rollers", 245, 1.37, 1.025],
    ["flanged", "雙邊滾輪", "Double-Flange Rollers", 280, 1.63, 0.969],
    ["bevel", "斜邊滾輪", "Beveled Rollers", 350, 1.70, 0.973],
    ["titanium", "鈦合金滾輪", "Titanium Rollers", 475, 1.72, 0.981]
  ],
  chassis: [
    ["boxframe", "方形底盤", "Box Frame", 205, 1.04, 0.99, 0.955],
    ["ladder", "梯形底盤", "Ladder Frame", 310, 0.97, 1.05, 1.07],
    ["spine", "強化底盤", "Reinforced Spine", 440, 1.10, 1.01, 0.955],
    ["lattice", "網格底盤", "Lattice Frame", 580, 0.95, 1.045, 1.09]
  ],
  wing: [
    ["short", "短板尾翼", "Short Blade Wing", 135, 1.045, 1.00],
    ["arch", "弧形尾翼", "Arch Wing", 205, 1.10, 0.98],
    ["split", "分層尾翼", "Split Wing", 290, 1.17, 0.961],
    ["airfoil", "高架尾翼", "High Airfoil", 370, 1.23, 0.942]
  ],
  battery: [
    ["endurance", "耐久電池", "Endurance Batteries", 150, 0.98, 1.06, 1.09],
    ["burst", "爆發電池", "Burst Batteries", 195, 1.08, 1.03, 0.93],
    ["steady", "穩壓電池", "Steady Batteries", 275, 1.02, 1.04, 1.11],
    ["feather", "輕量電池", "Feather Batteries", 340, 1.04, 1.09, 0.96]
  ],
  damper: [
    ["post", "短柱穩定器", "Short Post Stabilizers", 130, 1.02, 1.00, 1.01],
    ["barrel", "圓筒制震器", "Barrel Dampers", 205, 1.09, 0.97, 0.99],
    ["spring", "彈簧制震器", "Spring Dampers", 280, 1.06, 0.98, 1.05],
    ["sideweight", "側掛制震器", "Side Weight Dampers", 360, 1.13, 0.95, 0.97]
  ]
};
var EXPANSION_TYPES = {
  body: ["車殼會改變風阻和重心。", "The shell changes air drag and the center of mass."],
  motor: ["轉速影響速度，扭力幫忙起步和爬坡。", "Motor speed affects top speed. Torque helps at the start and on hills."],
  gear: ["齒輪比可以交換速度與推力。", "Gear ratio trades speed for pulling force."],
  tire: ["胎面摩擦能增加抓地力，也會耗掉一些能量。", "Tread friction adds grip but can use more energy."],
  roller: ["滾輪沿著邊牆轉動，重量和接觸面會影響速度。", "Rollers spin along the lane wall. Weight and contact affect speed."],
  chassis: ["底盤的重量和剛性會影響起步與過彎。", "Chassis weight and stiffness change acceleration and cornering."],
  wing: ["尾翼增加穩定度，也會增加風阻。", "A wing can improve stability while adding aerodynamic drag."],
  battery: ["電池供應電能。輸出高的電池在長程比賽中可能較早變弱。", "Batteries supply energy. High-output cells can fade earlier in long races."],
  damper: ["制震器可以吸收震動，但額外重量會拖慢車子。", "Dampers absorb movement, but added weight can slow the car."]
};
var EXPANSION_RARITY = [["入門", "Starter"], ["進階", "Advanced"], ["專業", "Professional"], ["菁英", "Elite"], ["傳奇", "Legendary"]];
var EXTRA_PHYS = { chassis: {}, battery: {}, damper: {} };
var EXPANSION_PARTS = [];

["chassis", "battery", "damper"].forEach(function (slot) {
  var labels = { chassis: ["底盤", "Chassis"], battery: ["電池", "Battery"], damper: ["制震器", "Dampers"] }[slot];
  C2.SLOTS.push([slot, labels[0], labels[1]]);
  C2.KIT.build[slot] = "stock";
  C2.PARTS[slot] = [{ v: "stock", price: 0, zh: "入門" + labels[0], en: "Stock " + labels[1], d: EXPANSION_TYPES[slot] }];
});
// Interleave slots so each collection contains different kinds of upgrades.
for (var index = 0; index < 10; index++) {
  Object.keys(EXPANSION).forEach(function (slot) {
    var row = EXPANSION[slot][index];
    if (!row) return;
    var i = EXPANSION_PARTS.length, tier = i % 5, n = Math.floor(i / 5);
    var gate = tier ? (tier - 1) * 5 + Math.floor(n / 2) + 1 : 0;
    var id = "x-" + slot + "-" + row[0];
    var p = { v: id, slot: slot, zh: row[1], en: row[2], price: row[3],
      tier: tier, gate: gate ? "c" + gate : null, discovery: tier >= 2 && n % 4 === 1 ? "c" + gate : null,
      asset: "exp/" + id, d: EXPANSION_TYPES[slot], stats: row.slice(4) };
    var a = row[4], b = row[5], c = row[6];
    if (slot === "body") {
      p.art = true; p.st = { v: a, c: b, a: c }; p.cols = ["orig"];
      C2BODIES.push(p);
    } else if (slot === "motor") PHYS.motor[id] = { v: a, t: b };
    else if (slot === "gear") PHYS.gear[id] = { top: a, tq: b };
    else if (slot === "tire") PHYS.tire[id] = { grip: a, roll: b, tq: c };
    else if (slot === "roller") PHYS.roller[id] = a;
    else if (slot === "wing") PHYS.wing[id] = { c: a, v: b };
    else EXTRA_PHYS[slot][id] = { a: a, b: b, c: c };
    if (slot === "roller") p.speedFactor = b;
    C2.PARTS[slot].push(p);
    EXPANSION_PARTS.push(p);
  });
}
var ROLLER_SPEED = {};
EXPANSION_PARTS.filter(function (part) { return part.slot === "roller"; }).forEach(function (part) { ROLLER_SPEED[part.v] = part.speedFactor; });

// Rank upgrades within their own category so inexpensive tires and dampers
// can still appear among the late-game parts.
var ratedUpgrades = Object.keys(EXPANSION).flatMap(function (slot) {
  var parts = EXPANSION_PARTS.filter(function (p) { return p.slot === slot; }).sort(byPrice);
  return parts.map(function (part, i) { return { part: part, rank: (i + 1) / parts.length }; });
});
ratedUpgrades.sort(function (a, b) { return a.rank - b.rank || a.part.price - b.part.price; });
ratedUpgrades.forEach(function (entry, i) {
  entry.part.chapter = i < 25 ? 2 : i < 35 ? 3 : i < 45 ? 4 : 5;
});
