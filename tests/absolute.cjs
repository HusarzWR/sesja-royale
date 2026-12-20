const assert=require("node:assert/strict"),fs=require("node:fs");
const code=fs.readFileSync(__dirname+"/../app.js","utf8");
const state=Function(code.slice(code.indexOf("const BUTRYM_CHANCES"),code.indexOf("let evolutionFrame"))+";return storyState")();
for(const mode of ["guest","arcade","bounty"]){
 const s={mode,runId:"A",rounds:Array(30).fill([1,2,3])};
 const best=[1,2],worst=[2,1],neutral=[2,3];
 const votes=[neutral,best,worst,neutral,best,best,worst,worst,best,worst,...Array(9).fill(neutral),...Array(8).fill(best)];
 assert.equal(state(s,votes.slice(0,9),0).phase,0);
 assert.deepEqual(state(s,votes,0).events,[{index:9,phase:2}]);
 assert.equal(state(s,votes,10).phase,2);
 assert.deepEqual(state(s,votes,10).events,[]);
 for(const pair of [best,worst])assert.equal(state(s,Array(7).fill(pair),0).phase,2);
 assert.equal(state(s,Array(20).fill(neutral),0).phase,0);
}
const src=fs.readFileSync(__dirname+"/../askirka.js","utf8");
(async()=>{
 for(const skip of [0,1,2,3,4,5,7]){
  const log=[];
  const story=Function("scene","window","document","aftermath",src.slice(src.indexOf("async function story"),src.indexOf("window.askirkaScene="))+";return story")(
   async n=>{log.push(n);return skip===n},{A194:{random:()=>0,game:async()=>{log.push("game");return {win:true}}}},
   {createElement:()=>({showModal:true})},async()=>{log.push("result");return false});
  await story("full");
  const order=[1,2,3,4,"game","result",5,7];
  assert.deepEqual(log,skip?order.slice(0,order.indexOf(skip)+1):order);
 }
 console.log("Absolute Askirka OK");
})();
