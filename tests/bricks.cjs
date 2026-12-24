const assert=require("node:assert/strict")
global.window={}
require("../bricks.js")
const B=window.Bricks
const copy=v=>JSON.parse(JSON.stringify(v))
function shoot(g,x,y){
 B.aim(g,x,y)
 B.advance(g,{launch:true,echo:g.charge===100})
 for(let i=0;i<1500&&g.status==="play";i++)B.advance(g)
 assert.notEqual(g.status,"play")
}
for(let n=1;n<=5;n++){
 const a=B.board(n)
 for(let board=0;board<3;board++){
  assert.equal(a.round,board)
  while(a.status==="serve"){
   const target=a.blocks.filter(b=>b.hp).sort((a,b)=>b.y-a.y||b.hp-a.hp)[0]
   shoot(a,target.x,target.y)
  }
  console.log(n,board,a.status,a.turn,a.blocks.filter(v=>v.hp).length)
  assert.equal(a.status,"clear")
  assert.equal(B.advance(a,{launch:true}),board===2?"pass":undefined)
 }
}
const g=B.board(1)
B.aim(g,270,100)
B.advance(g,{launch:true,echo:true})
for(let i=0;i<42;i++)B.advance(g)
assert.equal(g.balls.length,8)
assert.equal(g.trail.length,43)
const snap=copy(g)
for(let i=0;i<100;i++){B.advance(g);B.advance(snap)}
assert.deepEqual(g,snap)
const lose=B.board(1)
lose.blocks=[{x:46,y:523,hp:4,k:"T"}]
shoot(lose,270,100)
assert.equal(lose.status,"retry")
B.advance(lose,{launch:true})
assert.deepEqual(lose.blocks,B.board(1).blocks)
const freeze=B.board(1)
freeze.blocks=[{x:270,y:361,hp:2,k:"P"},{x:46,y:523,hp:4,k:"T"}]
shoot(freeze,270,100)
assert.equal(freeze.status,"serve")
assert.equal(freeze.blocks[1].y,523)
