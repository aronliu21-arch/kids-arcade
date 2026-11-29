const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const dir = require('node:path').join(__dirname, '../src/js/');
const context = vm.createContext({console, assert});
for(const file of ['00-zy','01-data','02-sim','09-ch2data','11-ch2']) {
  vm.runInContext(fs.readFileSync(dir + file + '.js','utf8'),context);
}
vm.runInContext(`
const record = C2S.fresh();
assert.equal(C2.CUPS.length, 25);
for (const cup of C2.CUPS) {
  assert.equal(C2S.nextCup(record).id, cup.id);
  record.cups[cup.id] = {place:2};
  assert.equal(C2S.nextCup(record).id, cup.id);
  setTrack(cup.track);
  const rivals = cup.rivals.map(r => simulate({...r.build, luck:1.045},cup.laps));
  assert(rivals.every(r => r.done && !r.out));
  const opponents = Math.min(...rivals.map(r=>r.t));
  const candidates = [];
  for(const gear of Object.keys(PHYS.gear)) for(const tire of Object.keys(PHYS.tire))
    for(const wing of Object.keys(PHYS.wing)) {
      const build = {motor:'mach',body:'aero',roller:'bearing',gear,tire,wing,luck:0.98};
      const driver = simulate(build,cup.laps);
      if(driver.done && !driver.out) candidates.push({build,time:driver.t});
    }
  const fastest = candidates.sort((a,b)=>a.time-b.time)[0];
  assert(fastest && fastest.time < opponents, cup.id);
  console.log(cup.id, cup.en, fastest.time.toFixed(2), opponents.toFixed(2), fastest.build.gear,fastest.build.tire,fastest.build.wing);
  record.cups[cup.id] = {place:1,out:false};
}
assert.equal(C2S.nextCup(record),undefined);
`,context);
