const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const dir = require('node:path').join(__dirname, '../src/js/');
const context = vm.createContext({console, assert});
for(const file of ['00-zy','01-data','02-sim','09-ch2data','11-ch2','14-school']) {
  vm.runInContext(fs.readFileSync(dir + file + '.js','utf8'),context);
}
vm.runInContext(`
setTrack("classic");
const rookieRival = Math.min(...RIVALS.map(r => simulate({...r.build, luck:CUP_RIVAL_PACE}, 3).t));
const rookieWins = [];
for (const motor of ["normal", "turbo"]) for (const gear of ["speed", "power"])
  for (const tire of ["hard", "soft"]) for (const body of ["boxy", "sleek"]) {
    const car = simulate({motor, gear, tire, body, roller:"yes"}, 3);
    if (car.done && car.t < rookieRival) rookieWins.push({motor, gear, tire, body});
  }
assert(rookieWins.length >= 3, "opening race should allow multiple builds");
console.log("Opening race:", rookieWins.length, "winning starter builds");
const record = C2S.fresh();
assert.equal(CAMPAIGN_SCHOOL.length, 5);
CAMPAIGN_SCHOOL.forEach((week,i) => {
  assert.deepEqual(week.map(l=>l.day),[0,1,2,3,4]);
  const races = C2.CUPS.filter(c=>c.chapter===i+1);
  assert.deepEqual(races.map(c=>c.raceDay),[2,4,5]);
  assert(races[2].finale);
});
const skills = C2S.fresh();
for (const l of CAMPAIGN_SCHOOL.flat()) (skills.schoolSkills ||= {})[l.id]=true;
const effects = C2S.schoolEffects(skills);
const tuned = carStats({...DEFAULT_BUILD, roller:'yes',schoolTune:effects});
const stock = carStats({...DEFAULT_BUILD, roller:'yes'});
for (const key of ['top','curve','hill','endurance','accel']) assert(tuned[key] > stock[key]);
assert.equal(effects.boost,3);
const oldSave = C2S.fresh();
for (let i=1;i<=10;i++) oldSave.cups['c'+i]={place:1};
assert.equal(C2S.nextCup(oldSave).id,'c11');
assert.equal(Object.keys(oldSave.cups).length,10);
assert.equal(C2.CUPS.length, 15);
for (const cup of C2.CUPS) {
  assert.equal(C2S.nextCup(record).id, cup.id);
  record.cups[cup.id] = {place:2};
  assert.equal(C2S.nextCup(record).id, cup.id);
  setTrack(cup.track);
  const rivals = cup.rivals.map(r => simulate({...r.build, luck:CUP_RIVAL_PACE*1.045},cup.laps));
  assert(rivals.every(r => r.done && !r.out));
  const opponents = Math.min(...rivals.map(r=>r.t));
  const winners = [];
  const motors = cup.chapter <= 2 ? ['rev', 'turbo', 'torque', 'light'] : ['torque', 'light', 'hyper', 'mach'];
  for (const motor of motors) for (const gear of ['speed', 'power', 'mid', 'super'])
    for (const tire of ['soft', 'low', 'sponge', 'large']) {
      const build = {motor, gear, tire, body:cup.chapter <= 2 ? 'sleek' : 'aero',
        roller:cup.chapter <= 2 ? 'four' : 'bearing', wing:cup.chapter <= 2 ? 'small' : 'big', luck:0.98};
      const driver = simulate(build,cup.laps);
      if (driver.done && !driver.out && driver.t < opponents) winners.push(build);
    }
  const motorCount = new Set(winners.map(b => b.motor)).size;
  const gearCount = new Set(winners.map(b => b.gear)).size;
  const tireCount = new Set(winners.map(b => b.tire)).size;
  console.log(cup.id, cup.en, winners.length + ' winning builds', motorCount + ' motors', gearCount + ' gears', tireCount + ' tires');
  assert(motorCount >= 3 && gearCount >= 2 && tireCount >= 2, cup.id);
  record.cups[cup.id] = {place:1,out:false};
}
assert.equal(C2S.nextCup(record),undefined);
`,context);
