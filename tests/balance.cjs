const assert=require("node:assert/strict")
global.window={}
require("../study.js");require("../routes.js");require("../term.js")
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
const U=window.Study
for(let m=0;m<8;m++){
 const v=game(0,1);v.route=[m,m,m]
 for(let i=0;i<6500&&!v.complete;i++){
  v.inv=10
  const a=v.job?.points[0]
  if(a){v.p.x=a.x;v.p.y=a.y}
  tick(v,false)
 }
 assert(v.complete,"mission "+m)
}
for(let n of [1,8]){
 const r=T.fresh(0,1,{});r.semester=n
 for(const tier of [1,2,3]){
  let pool=U.eligible(r).filter(i=>U.tier(i)===tier)
  for(let i=0;i<U.limit(r,tier);i++)assert(T.give(r,pool[i]))
  const final=pool.at(-1)
  assert(!T.give(r,final));assert(T.give(r,final,pool[0]))
  assert(!r.perks[pool[0]])
 }
 for(let i=0;i<(n===1?5:7);i++)assert(T.give(r,0))
 assert(!U.eligible(r).includes(0))
 assert.equal(U.price(r,1),n===1?15:54)
}
for(let b=0;b<=5;b++){
 const v=game(0,b===5?6:2),boss=v.enemies[0]
 v.enemies=[boss];boss.boss=b
 if(b===5){T.hit(v,boss,1e9);assert.equal(boss.hp,25000);v.t=5}
 T.hit(v,boss,1e9);assert.equal(boss.phase,2)
 T.hit(v,boss,1e9);assert(!boss.dead)
 v.t+=1;T.hit(v,boss,1e9);assert.equal(boss.phase,3)
 v.t+=1;T.hit(v,boss,1e9);assert(boss.dead)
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
 if(w===2){assert.equal(s.ammo,33);assert(target.hp<=target.max-24)}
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
s.r.live={t:11,ammo:7,maxAmmo:36,shield:0};T.give(s.r,4);T.give(s.r,5)
assert.deepEqual(s.r.live,{t:11,ammo:22,maxAmmo:51,shield:1,protect:41})
console.log("Waves, campus, weapons, ammo, upgrades OK")
