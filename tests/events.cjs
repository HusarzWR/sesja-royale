const assert=require("node:assert/strict");
global.window={};
require("../events.js");
const state=window.SRStory;
const session={mode:"guest",storyVersion:2,runId:"mock"};
function run(answers,from=0){
  session.rounds=answers.map(([b,w])=>[b,w,3]);
  return state(session,answers,from);
}
const votes=(n,b=2,w=4)=>Array(n).fill([b,w]);
const ask=[...votes(10),...votes(7,1,2)];
assert.deepEqual(run(ask).events,[{index:16,phase:2}]);
assert.equal(run(ask,17).events.length,0);
assert.equal(run(votes(17)).phase,0);
assert(run([...votes(10),...votes(6,4,5)]).transformed);
assert(run([...votes(29),...votes(7,4,0)]).events.some(e=>e.shift));
assert(run([...votes(49),...votes(6,18,4)]).events.some(e=>e.flight));
assert(!run(votes(29,4,0)).events.length);
assert(!run(votes(49,18,4)).events.length);
assert(!run(votes(10,4,5)).events.length);
let seed=121,rectors=0;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let k=0;k<1000;k++){
  session.runId="mock"+k;
  if(run(votes(55)).events.some(e=>e.rector))rectors++;
  const answers=Array.from({length:81},()=>[[1,2],[4,5],[2,0],[18,4],[4,1],[9,6]][Math.floor(rand()*6)]);
  const {events}=run(answers);
  assert(events.length<=3);
  assert.equal(new Set(events.map(e=>Object.keys(e)[1])).size,events.length);
  events.forEach((e,i)=>{
    assert(e.index>=10&&e.index<76);
    if(i)assert(e.index-events[i-1].index>=9);
    assert.deepEqual(run(answers.slice(0,e.index+1),e.index).events,[e]);
  });
  assert.deepEqual(run(answers,39).events,events.filter(e=>e.index>=39));
}
assert(rectors>330&&rectors<480);
console.log("1000 simulated runs OK; rector at first eligible round:",rectors);
