const assert=require("node:assert/strict")
global.window={}
require("../term.js")
const T=window.Term
const game=(weapon=0,stage=0)=>{
 const r=T.fresh(weapon,1,{})
 r.stage=stage
 const s=T.init(r)
 s.spawn=s.supply=s.hazard=Infinity
 return s
}
const tick=(s,fire=true)=>T.step(s,{x:0,y:0,fire},1/90)
let s=game()
s.t=74.995
assert.equal(tick(s),"pass")
s=game(0,1)
assert.deepEqual(s.enemies.map(a=>a.hack),[22,29,29])
for(const [kind,count] of [[5,7],[6,3]]){
 const v=game(0,1),a=v.enemies.find(a=>a.k===kind)
 v.p.x=a.x+120;v.p.y=a.y;a.next=0;tick(v,false)
 assert.equal(v.bullets.length,count)
}
for(let w=0;w<6;w++){
 s=game(w)
 const target=s.add(500,375,3,500,18)
 target.vx=target.vy=0
 for(let i=0;i<100&&!s.shots.length;i++)tick(s)
 assert.equal(s.ammo,36-T.costs[w])
 assert.equal(s.shots.length,w===3?5:1)
 for(let i=0;i<135;i++)tick(s,false)
 assert(target.hp<target.max)
 if(w===2){assert.equal(s.ammo,33);assert(target.hp<=476)}
 if(w===4)assert(target.burn>0)
 if(w===5)assert(target.slow>0)
 s.ammo=0
 for(let i=0;i<220;i++)tick(s,false)
 assert.equal(s.ammo,6)
 T.risk(s.r,2)
 assert.equal(s.r.max,2);assert(!T.available(s.r).includes(5))
 for(let i=0;i<100;i++)tick(s)
 assert.equal(s.ammo,6)
}
s=game(4);s.add(750,375,3,100,16);assert(!T.canFire(s))
s.r.live={ammo:7,maxAmmo:36,shield:0};T.give(s.r,4);T.give(s.r,5)
assert.deepEqual(s.r.live,{ammo:27,maxAmmo:56,shield:1})
console.log("Waves, campus, weapons, ammo, upgrades OK")
