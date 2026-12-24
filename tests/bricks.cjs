const assert=require("node:assert/strict")
global.window={}
require("../bricks.js")
const B=window.Bricks
const copy=v=>JSON.parse(JSON.stringify(v))
for(let n=1;n<=5;n++){
 const a=B.board(n)
 for(let board=0;board<3;board++){
  assert.equal(a.round,board);assert.equal(a.tries,4)
  for(let i=0;i<24000&&a.status!=="clear";i++){
   const k={launch:true,target:a.ball.x+50*Math.cos(i*.006),echo:true}
   if(i===90){
    const b=copy(a)
    B.advance(b,k);B.advance(a,k);assert.deepEqual(a,b)
   }else B.advance(a,k)
   assert(Number.isFinite(a.ball.x+a.ball.y))
  }
  assert.equal(a.status,"clear")
  assert.equal(B.advance(a,{launch:true}),board===2?"pass":undefined)
 }
}
const a=B.board(1,2),brick=a.blocks.find(v=>v.k==="E")
a.blocks=a.blocks.filter(v=>v.y<=brick.y)
a.status="play";Object.assign(a.ball,{x:brick.x,y:brick.y+24,vx:0,vy:-330})
B.advance(a,{echo:true})
assert.equal(brick.hp,3)
for(let i=1;i<=48;i++){
 B.advance(a,{})
 assert.equal(brick.hp,3-Math.floor(i/16))
}
const b=B.board(2,1)
for(let i=0;i<4;i++){
 b.status="play";Object.assign(b.ball,{x:50,y:487,vx:0,vy:360});B.advance(b,{})
}
assert.equal(b.status,"retry");B.advance(b,{launch:true});assert.equal(b.round,1);assert.equal(b.tries,4)
console.log("15 boards cleared, echo contacts at ticks 16/32/48, snapshot and retry OK")
