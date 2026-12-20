// Offline integration check: mock all remote calls and the modal players.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.style={}}
 addEventListener(k,v){this[k]=v}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this[k]=v}
 focus(){}
}
const root=new Element("main"), rounds=[],answers=[],played=[],saves={};
for(let n=1;n<=81;n++){
 const pair=n>=11&&n<=17?[1,2]:n>=30&&n<=36?[4,0]:n>=50&&n<=55?[18,4]:[7,16];
 answers.push(pair);rounds.push([...pair,9]);
}
let sent,unlocked=false;
const fake={collection:()=>null,form:()=>null};
const ctx={
 Node:Element,Image:Element,URLSearchParams,console,AbortSignal,navigator:{},location:{search:""},
 document:{body:new Element("body"),createElement:t=>new Element(t),createTextNode:t=>new Element(t),getElementById:()=>root,querySelector:()=>null},
 localStorage:{getItem:k=>saves[k],setItem:(k,v)=>saves[k]=v,removeItem:k=>delete saves[k]},
 requestAnimationFrame:()=>{},matchMedia:()=>({matches:true}),scrollTo(){},
 A194:fake,LastShift:{...fake,play:()=>played.push("shift")},Flight:{...fake,play:()=>played.push("flight")},
 askirkaScene:stage=>played.push(stage),Infinite:{access:()=>({}),unlock:()=>{unlocked=true}},
 fetch:async(_,init)=>{
  const data=JSON.parse(init.body);
  if(data.action==="finish")sent=data.answers;
  return {ok:true,json:async()=>({catalog:[],rounds,runId:"mock",runToken:"test",unlocked:[],stability:100})};
 }
};
ctx.window=ctx;
const run=s=>vm.runInNewContext(s,ctx);
for(const name of ["portraits","events","app"])run(fs.readFileSync(__dirname+"/../"+name+".js","utf8"));
const wait=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 await wait();run('choose("guest");start(1)');await wait();
 assert.equal(run("run.storyVersion"),2);
 for(const [b,w] of answers){
   assert.equal(run('view'),"battle");
   await run("best="+b+";worst="+w+";next()");
   if(run("run.answers.length")===50)run('setRun({...run,checkpointSeen:true});move("battle")');
 }
 assert.equal(run("view"),"checkpoint");
 assert.deepEqual(played,["full","shift","flight"]);
 assert(!unlocked&&!sent);
 run("complete()");await wait();
 assert.equal(run("view"),"report");
 assert.equal(run("error"),"");assert(unlocked);
 assert.deepEqual(sent,answers);
 console.log("OK: 81 votes unchanged, 3 events, checkpoint, finish, unlock");
})().catch(err=>{console.error(err);process.exitCode=1});
