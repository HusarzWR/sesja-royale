const assert=require("node:assert/strict")
global.window={}
for(const file of ["study","routes","flock","term","flight-art","campus"])require("../"+file+".js")
const {Study:U,Term:T}=window
assert.equal(U.roster.length,16)
assert.equal(new Set(U.roster).size,16)
assert.equal(U.birds[T.fresh(0,1,{}).bird][0],"Zięba-Zaręba")
assert.equal(U.crit(T.fresh(0,1,{})),.05)
const gradient=()=>({addColorStop(){}})
const ctx=new Proxy({arc(x,y,r){assert(r>=0)},createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]||((...args)=>{for(const n of args)if(typeof n==="number")assert(Number.isFinite(n),k)})})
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
const chef=fresh(11);chef.flock.prizes=Array.from({length:5},()=>({...chef.p,kind:"🥕",end:10}));step(chef);assert.equal(chef.r.pantry,5)
const music=fresh(12);music.flock.charge=100;step(music);assert.equal(music.flock.rate,1.6)
const kiwi=fresh(13)
assert.equal(kiwi.r.max,6)
assert.equal(T.fresh(0,3,{},13).max,2)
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
const diva=fresh(15);diva.t=18;const e=diva.add(200,100,1,8,15);step(diva);assert(e.stun>20)
const crow=fresh(16);crow.fired=4;crow.add(400,200,1,80,10);step(crow,{fire:true});assert(crow.flock.echo.length)
for(const id of [13,15,16,17,18,19,20,21])window.drawTerm(ctx,fresh(id),{})
const owl=fresh(17);owl.r.confusion=100;step(owl);assert(owl.flock.glitch>=0)
const prof=fresh(18);step(prof);assert(prof.flock.units.length===1)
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

// Campaign 7.5 • deterministic ability triggers
const courier=fresh(9)
step(courier)
for(const toB of [false,true]){
 const job=courier.flock.job
 assert.equal(job.toB,toB)
 Object.assign(courier.p,{x:job.x,y:job.y});step(courier)
}
assert.equal(courier.r.cash,45)
assert.equal(U.price(courier.r,1),2*U.price(fresh(0).r,1))
const soul=fresh(10)
soul.ammo=0;soul.items.push({...soul.p,k:"bread",life:1})
for(let i=0;i<30;i++)T.hit(soul,soul.add(300,170,1,1,12),100)
step(soul,key);assert(!soul.r.breadCount);assert(soul.ammo>0&&soul.flock.until>3)
const cook=fresh(11),initial=cook.r.max
cook.r.ingredients=19;cook.flock.prizes=[{...cook.p,kind:"🥕",end:4}]
step(cook);assert.equal(cook.r.max,initial+1);assert(cook.flock.speed>1)
assert(music.enemies.some(e=>e.fan));step(music);assert(music.flock.rate>1.6)
const tank=fresh(13),base=[U.range,U.power,U.rate].map(fn=>fn(tank.r))
for(let i=0;i<10;i++){tank.items.push({...tank.p,k:"bread",life:1});step(tank)}
assert.equal(tank.r.level,1)
assert([U.range,U.power,U.rate].every((fn,i)=>fn(tank.r)>base[i]))
tank.add(470,375,1,1000,10);step(tank,{...key,fire:true});assert(tank.r.critHits)
puff.inv=0;puff.items.push({...puff.p,k:"fake",life:1});step(puff);assert.equal(puff.r.loss,0)
assert(puff.zones.some(z=>z.power>=9))
const star=fresh(15),fan=star.add(422,375,1,200,12)
step(star,key);assert(!fan.friend)
const boss=star.add(500,120,10,900,60,5)
boss.phase=2;boss.hp=1
const random=Math.random;Math.random=()=>.19;T.hit(star,boss,20);Math.random=random
assert.equal(boss.phase,3);assert(!star.flock.yielded);window.drawTerm(ctx,star,{})
const tv=fresh(16)
tv.flock.next=50
for(const [x,y] of [[100,100],[500,350],[100,350],[500,100]]){
 Object.assign(tv.p,{x,y});tv.dash=tv.boost=0;step(tv,key)
}
const inside=tv.add(230,220,1,120,10),outside=tv.add(712,240,1,120,10)
step(tv);assert(inside.hp<inside.max);assert.equal(outside.hp,outside.max)
window.drawTerm(ctx,tv,{})
tv.t=7;tv.boost=tv.dash=0;step(tv,key);assert(!tv.flock.dolls)
const air=fresh(20);air.r.won=[0]
air.shots.push({x:503,y:375});air.bullets.push({x:503,y:375})
step(air);assert(!air.shots.length&&!air.bullets.length&&air.flock.speed>1)
const sword=fresh(20);sword.r.won=[5]
const target=sword.add(450,375,1,500,18);step(sword);assert(target.stun>0)
const lift=fresh(21);step(lift);lift.p.x=lift.flock.car.x;lift.p.y=lift.flock.car.y
step(lift);assert(lift.flock.free)
const cd=U.dash(lift.r),pace=U.speed(lift.r)
for(let i=0;i<6;i++)T.hit(lift,Object.assign(lift.add(300,120,8,10,20,2),{phase:3}),1e5)
assert.equal(lift.r.won.length,1);assert.equal(lift.r.bosses,6)
assert.equal(U.dash(lift.r),cd-.5);assert(U.speed(lift.r)>pace)
console.log("7.5 • delivery, souls, meals, crowd, training, turbo, charm, surrender, radio, masks, rides OK")

// 7.6 • test threshold values and campaign-only rewards.
assert.equal(U.birds[15][0],"Szpaczka")
assert.equal(U.birds[17][0],"Głuptak")
for(const [id,roll] of [[5,.2],[1,0],[4,0]]){
 const bird=fresh(15),a=bird.add(300,200,id===5?10:8,100,30,id)
 a.phase=2;a.hp=.32*a.max
 Math.random=()=>roll;T.hit(bird,a,1e4);Math.random=random
 assert.equal(a.phase,3);assert(!bird.flock.yielded)
}
const timed=fresh(9);step(timed)
Object.assign(timed.p,timed.flock.job);step(timed)
timed.t+=5;timed.r.seconds+=5;step(timed)
assert(!timed.flock.job);assert.equal(timed.r.cash,0)
timed.r.seconds+=11.9;step(timed);assert(!timed.flock.job)
timed.r.seconds+=.2;step(timed);assert(timed.flock.job)
timed.r.apple=true;window.drawTerm(ctx,timed,{})
const singer=fresh(10);singer.r.chord=29;step(singer,key);assert(!singer.flock.until)
const roast=T.fresh(0,1,{},11);roast.stage=6;roast.pantry=20;roast.perks[4]=1
const pot=T.init(roast),teacher=pot.enemies[0]
pot.t=5;pot.inv=99
for(let i=0;i<200;i++){step(pot,{meal:i===0?10:0});window.drawTerm(ctx,pot,{})}
assert(!pot.shield&&pot.flock.helper&&pot.r.stormLeft>0&&teacher.hp<teacher.max)
const quiz=fresh(13);quiz.r.seconds=20;step(quiz)
const tile=quiz.flock.tiles.find(a=>a.value===quiz.r.exam.value)
quiz.p.x=tile.x;quiz.p.y=tile.y
for(let i=0;i<42;i++)step(quiz)
assert(!quiz.r.exam);assert.equal(quiz.r.max,7);assert.equal(quiz.r.hp,7)
assert(Math.abs(quiz.r.nextExam-quiz.r.seconds-30)<.05)
quiz.r.seconds=quiz.r.nextExam-.1;step(quiz);assert(!quiz.r.exam)
quiz.r.seconds=quiz.r.nextExam;step(quiz)
assert(Math.abs(quiz.r.exam.end-quiz.r.seconds-50)<1e-8)
quiz.r.seconds+=26;step(quiz);assert(quiz.r.exam)
quiz.r.seconds=quiz.r.exam.end;step(quiz)
assert.equal(quiz.r.max,5);assert.equal(quiz.r.hp,5)
quiz.r.seconds+=21;step(quiz);assert(!quiz.r.exam)
quiz.r.seconds=quiz.r.nextExam;step(quiz)
const bad=quiz.flock.tiles.find(a=>a.value!==quiz.r.exam.value)
quiz.p.x=bad.x;quiz.p.y=bad.y
for(let i=0;i<42;i++)step(quiz)
assert.equal(quiz.r.max,3)
for(let i=0;i<2;i++){
 quiz.r.seconds=quiz.r.nextExam;step(quiz)
 quiz.r.seconds=quiz.r.exam.end;step(quiz)
}
assert.equal(quiz.r.max,1);assert.equal(quiz.r.hp,1)
quiz.r.xp=1e5;assert(!U.due(quiz.r))
const drift=fresh(14);drift.p.vx=175;drift.flock.until=4;step(drift)
assert.equal(drift.p.vx,175);step(drift,{y:1});assert(drift.p.vy>0)
for(const id of [14,16])assert(Math.abs(fresh(id).scale.count-fresh(0).scale.count*1.2)<1e-10)
const pool=fresh(19);pool.flock.soot=[{...pool.p,end:12}]
Math.random=()=>.19;step(pool,key);Math.random=random
const peacock=pool.enemies.find(a=>a.peacock);assert(peacock)
pool.p.x=85;pool.t=2;step(pool);assert(pool.bullets.some(b=>b.k.startsWith("pióro")))
window.drawTerm(ctx,pool,{})
T.hit(pool,peacock,1e6);assert(pool.r.peacock);assert(pool.flock.allyBird)
pool.t+=1;pool.add(600,150,1,100,15);step(pool);assert(pool.flock.feathers.length)
const cab=fresh(21);step(cab);cab.p.x=cab.flock.car.x;cab.p.y=cab.flock.car.y;step(cab)
assert(cab.flock.free);cab.t+=5;cab.r.seconds+=5;step(cab,key)
assert(!cab.flock.car&&!cab.flock.free);cab.r.seconds+=25;step(cab);assert(cab.flock.car)
const stationary=fresh(0);stationary.inv=0
for(let i=0;i<800&&stationary.r.hp;i++){
 stationary.bullets.push({...stationary.p,x:stationary.p.x-40,vx:8000,vy:0,life:1,time:0,k:"test"})
 step(stationary)
}
assert.equal(stationary.r.hp,0)
console.log("7.6 • surrender, timers, dish, quiz, drift, peacock, cooldown and collisions OK")

const keeper=fresh(19),initialMax=keeper.r.max
function defeatPeacock(arena){
 const bird=arena.add(150,120,16,480,32)
 bird.peacock=true;T.hit(arena,bird,1e6)
}
defeatPeacock(keeper);assert.equal(keeper.r.max,initialMax)
defeatPeacock(keeper);assert.equal(keeper.r.max,initialMax+1)
const savedKeeper=T.init(JSON.parse(JSON.stringify(keeper.r)))
savedKeeper.r.hp=1;savedKeeper.r.perks[17]=1
function lethal(arena){
 arena.inv=0;arena.items.push({...arena.p,k:"fake",life:1});return step(arena)
}
lethal(savedKeeper)
assert.equal(savedKeeper.r.hp,initialMax+1)
assert(!savedKeeper.r.peacock&&!savedKeeper.flock.allyBird&&!savedKeeper.r.pop)
savedKeeper.r.hp=1;lethal(savedKeeper);assert(savedKeeper.r.pop)
defeatPeacock(savedKeeper);assert.equal(savedKeeper.r.max,initialMax+2)
assert(savedKeeper.r.peacock)
const doctor=T.init(T.fresh(0,3,{},19))
defeatPeacock(doctor);defeatPeacock(doctor);assert.equal(doctor.r.max,3);doctor.r.hp=1
assert.equal(lethal(doctor),"death")
for(const mode of [0,1,2]){
 const arena=T.init(T.fresh(0,mode,{},0))
 arena.r.hp=1;arena.spawn=arena.supply=arena.hazard=Infinity
 for(let i=0;i<100*[5,6,7][mode]-2;i++)step(arena)
 assert.equal(arena.r.hp,1);step(arena);step(arena);step(arena)
 assert.equal(arena.r.hp,2)
}
console.log("7.6.1 • repeat peacock, rescue priority, persistence, recovery and Doctorate OK")

const hall=fresh(0)
assert.deepEqual([hall.width,hall.height],[960,600])
for(const x of [25,480,935])for(const y of [65,300,545]){
 Object.assign(hall.p,{x,y})
 window.drawTerm(ctx,hall,{})
 assert.equal(hall.camera.x,Math.max(0,Math.min(x-400,160)))
 assert.equal(hall.camera.y,Math.max(0,Math.min(y-250,100)))
}
for(const mode of [0,1,2,3]){
 const r=T.fresh(0,mode,{},0);r.stage=5
 const sky=T.init(r);step(sky)
 assert.equal(sky.corridor,mode===3?62:78)
 assert.equal(sky.width,800)
}
for(const group of [[0],[1],[2],[3],[4],[2,4]]){
 const r=T.fresh(0,1,{},0);r.stage=2;r.groups[0]=group
 const battle=T.init(r)
 for(const e of battle.enemies.filter(a=>a.boss>=0)){
  const hp=[7500,12000,14000,9000,10000][e.boss]
  assert.equal(e.max,Math.round(hp*(group.length===1?1.25:1.15)/Math.sqrt(group.length)))
 }
}
console.log("7.6.2 • camera bounds, orbit corridors, solo and duo boss HP OK")

const phd=T.init(T.fresh(0,3,{},13))
phd.r.seconds=20;step(phd)
const correct=phd.flock.tiles.find(a=>a.value===phd.r.exam.value)
phd.p.x=correct.x;phd.p.y=correct.y
for(let i=0;i<42;i++)step(phd)
assert(!phd.r.exam);assert.equal(phd.r.max,3)
const legacy=fresh(13)
legacy.r.exam={question:"2 + 2",values:[3,4,5],value:4,end:15}
step(legacy);step(legacy);assert.equal(legacy.r.exam.end,40)
console.log("7.6.3 • quiz deadline, cooldown, HP gain, Doctorate and old question OK")
for(let mode=0;mode<4;mode++){
 const r=T.fresh(0,mode,{},0);r.stage=5
 const a=T.init(r)
 for(const t of [3,20,30,40,52]){
  a.t=t;const {x,y}=a.p
  window.Routes.orbit(a,.1,{warning(){},bullet(){},hurt(){}})
  assert.equal(a.p.x,x);assert.equal(a.p.y,y)
 }
 r.semester=5
 const sky=T.init(r)
 for(let i=0;i<600;i++){
  sky.inv=20
  T.step(sky,{x:0,y:0},.05)
  assert(sky.enemies.filter(e=>e.k===11).length<=(mode===3?7:5))
 }
}
const doc=T.fresh(0,3,{},0)
assert(U.upgrade(doc,6));assert.equal(doc.max,3)
assert(!U.upgrade(doc,17));assert(!U.upgrade(doc,31))
const raw=[U.power(doc),U.rate(doc),U.reload(doc),U.ammo(doc)]
doc.trainingStats=[10,20,2,5]
assert.equal(U.power(doc),raw[0]*1.5);assert.equal(U.rate(doc),raw[1]*2)
assert.equal(U.reload(doc),raw[2]*.95**2);assert.equal(U.ammo(doc),Math.round(raw[3]*1.25))
doc.trainingStats=[2000,2000,2000,2000]
assert(U.power(doc)>100&&U.rate(doc)>100&&U.reload(doc)>0&&U.ammo(doc)>3600)
console.log("7.7 • no orbital drift, spawn limits, doctoral HP, unlimited bird growth OK")
for(const id of U.roster){
 const arena=fresh(id)
 for(const semester of [1,2,3,4,5,5,1]){
  arena.r.semester=semester
  const target=arena.add(300,120,1,1000,10)
  const before=target.hp
  T.hit(arena,target,100)
  assert.equal(before-target.hp,100+20*(semester-1))
 }
}
console.log("7.7.1 • semester damage for all birds OK")
{
 const boxer=fresh(13),r=boxer.r
 boxer.spawn=Infinity
 assert.deepEqual(U.eligible(r),[])
 assert(!U.upgrade(r,0))
 const stats=()=>[U.power(r),U.rate(r),U.range(r),U.knockback(r),U.ammo(r),-U.guardDelay(r),-U.dash(r)]
 for(let i=1;i<=121;i++){
  const before=stats()
  boxer.items.push({...boxer.p,k:"bread",life:1})
  assert.notEqual(step(boxer),"level")
  assert.equal(r.breadCount,i);assert.equal(r.level,1)
  assert(stats().every((n,j)=>n>before[j]))
  assert.equal(boxer.maxAmmo,U.ammo(r))
 }
 assert.equal(r.xp,0)
 console.log("7.8 • Kiwiceps, 121 loaves, seven continuous bonuses, no draft OK")
}
{
 const bake=fresh(7);bake.r.breadCount=49
 const hp=bake.r.max;step(bake,{dash:true});assert.equal(bake.r.max,hp+1)
 const kiwi=fresh(13).r;kiwi.breadCount=102;const radius=U.range(kiwi)
 kiwi.semester=4;assert.equal(U.range(kiwi),50);kiwi.semester=5;kiwi.breadCount=555;assert.equal(U.range(kiwi),50)
 const raven=fresh(20),max=raven.r.max
 for(let i=0;i<2;i++)T.hit(raven,Object.assign(raven.add(100,80,10,1,18,5),{phase:3}),99999)
 assert.equal(raven.r.max,max+6);assert(Math.abs(U.crit(raven.r)-.15)<1e-8)
 const bird=fresh(8);bird.r.semester=3;bird.spawn=999;bird.inv=99
 bird.add(650,150,1,10000,18);const h=bird.r.max
 for(let n=0;n<820;n++)step(bird)
 assert.equal(bird.r.max,h+1);step(bird,{x:1});assert.equal(bird.flock.copyBonus,6)
 const sparrow=fresh(10);sparrow.ammo=0;sparrow.flock.still=2.5
 step(sparrow);assert(sparrow.flock.organ&&sparrow.ammo>0);step(sparrow,{x:1});assert(!sparrow.flock.organ)
 const apple=fresh(9);apple.r.pet=true;apple.r.cash=100
 apple.add(670,270,1,1000,18);step(apple,{dish:true});assert.equal(apple.r.cash,70)
 window.drawTerm(ctx,apple,{})
 step(apple,{dish:true});assert.equal(apple.r.cash,70)
 const music=fresh(12);music.flock.charge=100;music.ammo=0
 step(music);assert.equal(music.r.shows,1);assert(music.ammo>0)
 const owl=fresh(17);U.gainXP(owl.r,2010);step(owl);assert.equal(owl.r.yearXP,5);assert.equal(owl.r.years,1)
 const prof=T.fresh(0,1,{},18);prof.projects=[1,1,1,1,1,1]
 const arena=T.init(prof);step(arena,{dash:true});assert.equal(arena.flock.units.length,6);window.drawTerm(ctx,arena,{})
 console.log("7.9 • bird abilities OK")
}
{
 const crow=fresh(16),f=crow.flock
 Object.assign(f,{dolls:[{x:200,y:200},{x:600,y:200},{x:600,y:500},{x:200,y:500}],broadcast:6,radioReady:18,spark:0})
 const max=crow.r.max;crow.spawn=999
 T.hit(crow,crow.add(60,60,1,1,8),100);assert.equal(f.radioReady,17.8)
 for(let i=0;i<510;i++)step(crow)
 assert.equal(crow.r.max,max+1)
 for(const [id,time] of [[8,1.5],[10,2]]){
  const a=fresh(id);a.add(200,100,1,1000,15);a.flock.still=time-.02
  step(a);assert(!a.flock.copy&&!a.flock.organ)
  step(a);step(a);assert(a.flock.copy||a.flock.organ)
 }
 const ghost=fresh(17);ghost.add(620,375,1,1000,10)
 step(ghost,{dash:true,x:1});step(ghost,{fire:true})
 assert.equal(ghost.shots.length,3);assert.equal(ghost.ammo,ghost.maxAmmo)
 for(let i=1;i<=5;i++){
  const a=fresh(12);a.r.semester=i;a.flock.charge=100;step(a)
  assert.equal(a.enemies.find(e=>e.fan).k,[1,4,3,2,15][i-1]);assert(a.flock.speed>1&&a.flock.damage>1)
  a.t=8.1;step(a);assert(a.r.cash>=5+i*3)
  const mimic=fresh(20);mimic.r.semester=i;step(mimic)
  assert.equal(Math.round(mimic.flock.next),17-2*i)
 }
 const testHen=fresh(11);testHen.r.pantry=20;testHen.add(460,340,1,9999,10)
 step(testHen,{meal:10});assert(testHen.flock.free);window.drawTerm(ctx,testHen,{})
 console.log("7.10 • concert, mask, twins, storm, dolls and charge timers OK")
}
{
 for(const semester of [1,3,5]){
  const a=fresh(15);a.r.semester=semester;a.spawn=999
  step(a,{app:1});const pad=a.flock.pad;assert.equal(pad.combo.length,0)
  function use(app){
   a.t=Math.max(a.t,pad.ready)
   Object.assign(a.p,{x:pad.x,y:pad.y});step(a,{app})
  }
  use(1);assert(a.flock.free);assert(Math.abs(pad.ready-a.t-(7-semester))<1e-8)
  use(1);assert.deepEqual(pad.combo,[1])
  use(2);assert(a.inv>1);use(3);assert(a.flock.turbo>a.t);assert.equal(pad.combo.length,0)
  const target=a.add(700,300,1,10000,10),initial=target.hp
  T.hit(a,target,100)
  assert.equal(initial-target.hp,100*(semester+1)*(1+.2*(semester-1)))
  use(2);a.t+=10;use(1);assert.deepEqual(pad.combo,[1])
 }
 for(const cost of [5,10]){
  const a=fresh(11);a.r.pantry=20;a.r.hp=1;step(a);assert(!a.r.stormLeft)
  step(a,{meal:cost});assert.equal(a.r.hp,1+cost/5)
  assert.equal(a.r.pantry,20-cost);assert(Math.abs(a.r.stormLeft-cost*.8)<.02)
  const b=a.add(a.p.x+70,a.p.y,1,500,12)
  step(a,{dash:true,meal:cost});assert(b.hp<b.max);assert.equal(a.r.pantry,20-cost)
 }
 console.log("7.11 • tablet chain, cooldown, turbo damage, manual storms and thunder OK")
}
