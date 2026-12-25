const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync(__dirname+"/../reset-preview.js","utf8");
const keep=["another-app","sr.release2.main.account","sr.release2.main.run","sr.release2.endless.test","sr.release2.flight.classic","sr.release2.fly.badges.test"];
const keys=[...keep,"sr.release1.main.account","sr.release1.main.pending","sr.release1.endless.test","sr.release1.flight.classic","sr4.season01.run","sr4.season01.pending","sr4.season01.account","sr.flight.classic","sr4.a194.null","sr.fly.run.x","sr.fly.badges.x","sr.shift.run.x","sr.shift.medals.x","sr.endless.1.x"];
const localStorage={get length(){return keys.length},key:i=>keys[i],removeItem:k=>keys.splice(keys.indexOf(k),1)};
for(let i=0;i<2;i++){
  vm.runInNewContext(code,{localStorage});
  assert.deepEqual(keys,keep);
  keys.push("sr4.season01.run");
}
vm.runInNewContext(code,{});
console.log("Reset OK: old keys removed, release and unrelated keys retained");
