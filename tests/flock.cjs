const assert=require("node:assert/strict")
global.window={}
for(const file of ["study","routes","flock","term","flight-art","campus"])require("../"+file+".js")
const {Study:U,Term:T}=window
assert.equal(U.roster.length,16)
assert.equal(new Set(U.roster).size,16)
assert.equal(U.birds[T.fresh(0,1,{}).bird][0],"Zięba-Zaręba")
assert.equal(U.crit(T.fresh(0,1,{})),.05)
const gradient=()=>({addColorStop(){}})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]||((...args)=>{for(const n of args)if(typeof n==="number")assert(Number.isFinite(n),k)})})
let seed=72
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function fresh(id,w=0){return T.init(T.fresh(w,1,{},id))}
const key={x:1,y:0,dash:true}
for(const id of U.roster){
 for(const mode of [0,1,2,3])assert.equal(T.fresh(0,mode,{},id).bird,id)
 for(let w=0;w<6;w++){
  const r=T.fresh(w,1,{},id)
  r.semester=w===0?1:w<3?4:7
  T.plan(r)
  if(w>0)r.spec=w%2
  if(w>2){r.stage=2;r.groups[0]=[w-2];r.won=[0,1,2,3,4,5]}
  let s=T.init(r)
  if(id>=8)assert(s.flock)
  for(let i=0;i<1150;i++){
   s.inv=10
   const result=T.step(s,{x:Math.cos(i*.01),y:Math.sin(i*.01),fire:true,dash:i%103===0,dashHeld:i%103<28},1/30)
   if(i%53===0)window.drawTerm(ctx,s,{})
   assert(Number.isFinite(s.p.x+s.p.y+s.ammo+r.xp+r.hp+r.cash+r.ects))
   if(i===550){
    const {r:owner,add,shots,...rest}=s
    const saved=JSON.parse(JSON.stringify({...rest,shots:shots.map(b=>({...b,hit:[...b.hit]}))}))
    s=Object.assign(T.init(r),saved)
    for(const b of s.shots)b.hit=new Set(b.hit)
   }
   if(result==="pass")break
  }
 }
}
const step=(s,k={})=>T.step(s,{x:0,y:0,...k},.01)
const cz=fresh(8)
for(let i=0;i<15;i++)T.hit(cz,cz.add(100,100,1,1,10),200)
step(cz);assert(cz.flock.free)
const post=fresh(9);step(post,key);assert(post.flock.parcel)
const organ=fresh(10);organ.t=12;step(organ);assert.equal(organ.flock.waves,2)
const chef=fresh(11);chef.flock.prizes=Array.from({length:5},()=>({...chef.p,kind:"🥕",end:10}));step(chef);assert(chef.flock.until>10)
const music=fresh(12);music.flock.charge=100;step(music);assert.equal(music.flock.rate,1.6)
const kiwi=fresh(13)
assert.equal(kiwi.r.max,6)
assert.equal(T.fresh(0,3,{},13).max,1)
U.migrate(kiwi.r);assert.equal(kiwi.r.max,6)
const distant=kiwi.add(700,375,1,100,10)
assert(!T.canFire(kiwi))
const front=kiwi.add(470,375,1,1000,10),behind=kiwi.add(305,375,1,1000,10)
for(let i=1;i<=3;i++){
 kiwi.fire=0;step(kiwi,{fire:true})
 assert.equal(kiwi.shots.length,0);assert(front.hp<front.max)
 assert.equal(behind.hp<behind.max,i===3)
}
assert(kiwi.guardUp);assert.equal(distant.hp,distant.max)
kiwi.inv=0;kiwi.items.push({...kiwi.p,k:"fake",life:1});step(kiwi)
assert(!kiwi.guardUp);assert.equal(kiwi.r.hp,6)
for(let j=0;j<6;j++){
 const r=T.fresh(j,1,{},13);r.stage=j===5?6:2;r.groups[0]=[j]
 const s=T.init(r),boss=s.enemies[0];s.t=6;s.ammo=0
 if(j===0)for(const e of s.enemies)if(e.k===9)T.hit(s,e,1e6)
 s.p.x=boss.x;s.p.y=boss.y+boss.rad+80
 assert(T.canFire(s));step(s,{fire:true});assert(boss.hp<boss.max)
}
const clean=fresh(19)
for(let i=0;i<80;i++){
 T.hit(clean,clean.add(75+80*(i%9),90+i*3,1,1,10),100)
 clean.t+=.2;step(clean)
 assert(clean.flock.soot.length<=3)
}
assert(clean.flock.soot.length>0)
const puff=fresh(14);puff.flock.charge=100;step(puff);assert(puff.flock.speed>1)
const diva=fresh(15);diva.t=18;const e=diva.add(200,100,1,8,15);step(diva);assert(e.friend>20)
const crow=fresh(16);crow.fired=4;crow.add(400,200,1,80,10);step(crow,{fire:true});assert(crow.flock.echo.length)
for(const id of [13,15,16,17,18,19,20,21])window.drawTerm(ctx,fresh(id),{})
const owl=fresh(17);owl.t=18;step(owl);assert(owl.flock.glitch>=0)
const prof=fresh(18);step(prof);assert(prof.flock.base)
const diver=fresh(19)
diver.flock.soot=[-20,0,20].map(dx=>({x:diver.p.x+dx,y:diver.p.y,end:30}))
diver.ammo=0
step(diver,{...key,dashHeld:true});step(diver,{dashHeld:true})
assert.equal(diver.flock.soot.length,0);assert.equal(diver.ammo,12)
assert(diver.flock.free&&diver.flock.rate===1.5)
step(diver);assert(!diver.flock.dive)
diver.t=7;step(diver);assert(!diver.flock.free)
for(let film=0;film<6;film++){
 const radio=fresh(16)
 Object.assign(radio.flock,{film,intro:0,until:7,next:20,verse:0})
 const mob=radio.add(420,375,1,100,10)
 radio.bullets.push({...radio.p,vx:60,vy:0,life:5,time:0})
 step(radio)
 const words=[]
 window.drawTerm(new Proxy(ctx,{get:(o,k)=>k==="fillText"?v=>words.push(v):o[k]}),radio,{})
 assert.equal(words.includes("NASZA"),film===4)
 assert([radio.shots.length>0,mob.stun>0,radio.flock.rate>1,!radio.bullets.length,radio.flock.free,radio.flock.lada][film])
}
const mimic=fresh(20);mimic.r.won=[2];step(mimic);assert.equal(mimic.flock.mask,2)
const hook=fresh(21);hook.add(500,375,1,1,12);step(hook,key);assert(hook.flock.rope);assert.equal(hook.dash,0)
console.log("16 birds, 4 difficulties, 96 weapon combinations, rendering, resume and individual abilities OK")
