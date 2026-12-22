const assert=require("node:assert/strict")
global.window={}
for(const file of ["study","routes","term","flight-art","campus"])require("../"+file+".js")
const {Study:U,Term:T}=window
const gradient=()=>({addColorStop(){}})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]||((...args)=>{for(const n of args)if(typeof n==="number")assert(Number.isFinite(n),k)})})
const fresh=()=>T.fresh(0,1,{})
const old=fresh()
delete old.version;old.perks=[12,10,5,4,3,7,0,1];old.live={t:35};old.semester=4
U.migrate(old)
assert(old.migrated&&!old.live&&old.semester===4&&old.perks.length===62)
for(let n=1;n<11;n++){
 const r=fresh();r.semester=n;T.plan(r);r.xp=1e6
 for(let j=0;j<20;j++){
  if(U.due(r))U.level(r)
  assert(!U.due(r));r.seconds+=31
 }
 assert.equal(r.adv,[6,5,4,3,3,2][n-1]||2)
 const pool=U.eligible(r)
 for(let i=0;i<30;i++){
  const list=U.draw(r,3,true);assert.equal(new Set(list).size,3)
  assert.equal(U.tier(list[0]),2)
 }
 for(let i=0;i<100;i++)U.award(r,{boss:-1,k:15})
 assert(r.cash<=39)
}
for(let w=0;w<6;w++){
 const r=T.fresh(w,1,{});r.level=5;T.give(r,U.needs[w])
 assert(U.evolved(r));U.remove(r,U.needs[w]);assert(!U.evolved(r))
}
for(let i=0;i<U.rows.length;i++){
 const r=fresh()
 assert(T.give(r,i));assert.equal(r.perks[i],1)
 while(T.give(r,i)){}
 assert.equal(r.perks[i],U.max(r,i))
 assert(!U.eligible(r).includes(i))
}
for(let i=0;i<12;i++){
 const r=T.fresh(i%6,1,{})
 r.semester=4;T.plan(r);r.stage=i%7;r.level=5
 for(const j of [U.needs[r.weapon],i,11+i,22+i,28+i])T.give(r,j)
 const s=T.init(r)
 for(let f=0;f<1450;f++){
  s.inv=10
  const out=T.step(s,{x:Math.cos(f/45),y:Math.sin(f/45),fire:true,dash:!(f%130)},1/60)
  if(f%30===0)window.drawTerm(ctx,s,{})
  if(out==="pass")break
 }
 assert(s.ammo>=0&&s.ammo<=s.maxAmmo)
 assert(Number.isFinite(s.p.x+s.p.y))
}
console.log("Migration, XP caps, ECTS, 62 cards, 6 evolutions, simulation and drawing OK")
{
 const r=fresh()
 r.level=5
 for(const i of [11,12,13,14,15,16,18,33])assert(T.give(r,i))
 assert(U.evolved(r))
 const stored=JSON.parse(JSON.stringify(r))
 assert(U.replace(stored,7))
 assert(T.give(stored,7,11))
 assert(!U.evolved(stored))
 assert(U.owned(stored,1).length===8)
 U.remove(stored,7);assert(!U.replace(stored,11))
 const s=T.init(r)
 r.hp=1;T.give(r,31);r.cash=100
 s.inv=0;s.spawn=Infinity;s.add(s.p.x,s.p.y,1,1,30)
 T.step(s,{x:0,y:0,fire:false},1/60)
 assert(r.seal&&r.hp===r.max&&r.cash===0)
 assert(!U.eligible(r).includes(31))
}
console.log("Save, replacement, removal and resurrection OK")
for(const id of U.roster.filter(i=>i!==13)){
 const r=T.fresh(0,1,{},id)
 const base=U.power(r),rate=U.rate(r)
 for(const i of [0,3,11,13,16,40,42]){
  while(U.eligible(r).includes(i))assert(U.upgrade(r,i))
  assert.equal(r.perks[i], [8,5,3,1][U.tier(i)])
 }
 assert(U.power(r)>base*2.88&&U.rate(r)>rate*6.49)
 assert.equal(U.owned(r,1).length,3)
}
console.log("7.8 • offensive builds for 15 card users OK")
