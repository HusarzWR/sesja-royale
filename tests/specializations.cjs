const assert=require("node:assert/strict")
global.window={}
for(const file of ["study","routes","term"])require("../"+file+".js")
const {Study:U,Term:T}=window
function game(w=0,spec=null){
 const r=T.fresh(w,1,{})
 r.semester=4;r.spec=spec
 const s=T.init(r)
 s.inv=20;s.spawn=s.supply=s.hazard=Infinity
 return s
}
const tick=(s,k={})=>T.step(s,{x:0,y:0,...k},1/90)
const old=game().r;old.perks.length=40;old.live={t:7};old.perks[11]=2
U.migrate(old);assert.equal(old.live.t,7);assert.equal(old.perks[11],2);assert.equal(old.perks[61],0)
for(let w=0;w<6;w++)for(let spec of [0,1]){
 const s=game(w,spec)
 s.r.level=5;s.r.perks[U.needs[w]]=1
 assert(U.evolved(s.r))
 const enemy=s.add(500,375,2,2000,22)
 for(let i=0;i<130&&!s.shots.length;i++)tick(s,{fire:true})
 assert(s.shots.some(b=>b.style===w*2+spec),w+":"+spec)
 assert.equal(s.ammo,36-U.cost(s.r))
 for(let i=0;i<100;i++)tick(s)
 assert(enemy.hp<enemy.max,"miss "+w+":"+spec)
}
for(const phase of [1,2,3]){
 const r=T.fresh(0,1,{});r.groups=[[1]];r.stage=2
 const s=T.init(r);s.inv=100;s.enemies[0].phase=phase
 let bounced=false
 for(let i=0;i<1300;i++){
  const sign=i%2?1:-1
  Object.assign(s.p,{x:130,y:380,vx:0,vy:0})
  tick(s,{x:sign})
  assert(sign*s.p.vx>0)
  if(s.bullets.some(a=>a.k==="ładunek"))bounced=true
 }
 assert(bounced);assert(s.chargeLine.start>1)
 if(phase===3)assert(s.field)
}
{
 const s=game();s.r.perks[57]=1;s.r.perks[58]=1
 tick(s,{dash:true,x:1});for(let i=0;i<18;i++)tick(s)
 tick(s,{dash:true,x:-1})
 assert(s.dash>0&&s.dash2>s.dash&&s.afterburn>s.t)
}
{
 const s=game(),u=s.r.perks
 u[49]=u[53]=u[54]=u[51]=1;s.r.loaves=4;s.r.hp=1
 const a=s.add(480,375,1,200,20)
 s.items.push({...s.p,life:5,k:"bread"})
 const orig=Math.random
 try{
  Math.random=()=>0
  tick(s)
  assert.equal(s.items.length,2);assert.equal(s.shots.length,16)
  assert.equal(s.r.hp,2);assert(a.hp<a.max)
  for(const item of s.items)Object.assign(item,s.p)
  tick(s);assert(!s.items.length)
 }finally{Math.random=orig}
}
{
 const s=game(),u=s.r.perks
 u[13]=3;u[11]=u[43]=1
 for(let i=0;i<9;i++)s.add(460+30*i,375,1,1000,15)
 tick(s,{fire:true});assert.equal(s.shots.length,2)
 const orig=Math.random
 try{
  Math.random=()=>.4
  for(let i=0;i<7;i++)tick(s)
  assert(s.arcs.length>=8)
  assert(s.enemies.every(a=>a.stun>0))
  assert(s.shots.some(a=>a.jumps<2))
 }finally{Math.random=orig}
}
console.log("Save migration, 12 weapon paths, movement, 3 attacks, dash, bread, chain and ricochet OK")
