const assert=require("node:assert/strict")
global.window={}
for(const name of ["study","routes","term","flight-art","campus"])require("../"+name+".js")
const {Study:U,Term:T,FlightArt:A}=window
const fresh=(id,mode=1)=>T.fresh(0,mode,{},id)
const base=fresh(0),hawk=fresh(1),owl=fresh(2),tank=fresh(3),chick=fresh(4)
assert.equal(hawk.max,2);assert.equal(U.power(hawk),1.3)
assert.equal(tank.max,5);assert(U.speed(tank)<U.speed(base))
assert.equal(U.power(chick),.85);chick.semester=12;assert.equal(U.power(chick),1.45)
for(let i=0;i<4;i++)U.award(owl,{k:1,boss:-1})
assert.equal(owl.xp,5)
for(const id of [1,3,5])assert.equal(fresh(id,3).bird,0)
for(const id of [0,7]){
 const run=fresh(id),game=T.init(run)
 const dash=()=>T.step(game,{x:1,y:0,dash:true},.01)
 game.ammo=0;dash()
 assert.equal(game.ammo,id===7?15:0)
 game.boost=0;dash()
 assert.equal(game.ammo,id===7?15:0)
 if(id===0)continue
 assert.equal(run.breadCount,1)
 run.perks[57]=1;run.perks[33]=1;run.perks[51]=1
 game.ammo=0;dash();assert.equal(game.ammo,18);assert.equal(run.loaves,1)
 game.boost=0;game.dash=0;game.ammo=game.maxAmmo-1;dash()
 assert.equal(game.ammo,game.maxAmmo)
 game.boost=0;game.dash=0;game.ammo=0;run.perks[32]=1;dash()
 assert.equal(game.ammo,0)
}
const s=T.init(fresh(5)),k={x:0,y:0}
function hurt(){
 s.inv=0;s.r.hp=1;s.items.push({...s.p,k:"fake",life:1})
 return T.step(s,k,.01)
}
hurt();assert(s.r.reborn&&s.r.hp===1);assert.equal(hurt(),"death")
const v=T.init(base),a=v.add(100,100,0,500,10),rand=Math.random
try{
 Math.random=()=>.04;T.hit(v,a,10,true);assert.equal(a.max-a.hp,20)
 Math.random=()=>.10;T.hit(v,a,10,true);assert.equal(a.max-a.hp,30)
 v.r.bird=6;T.hit(v,a,10,true);assert.equal(a.max-a.hp,50)
 T.hit(v,a,10);assert.equal(a.max-a.hp,60)
 assert.equal(base.critHits,2);assert.equal(base.maxHit,20)
}finally{Math.random=rand}
const z=fresh(0);z.stage=6
const arena=T.init(z),boss=arena.enemies[0]
arena.t=6;boss.phase=3;T.hit(arena,boss,1e9)
assert(arena.finale);assert.equal(T.step(arena,k,.1),undefined)
assert.equal(T.step(arena,k,.9),"pass")
const c=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,key)=>o[key]||((...args)=>{for(const n of args)if(typeof n==="number")assert(Number.isFinite(n),key)})})
for(let i=1;i<=8;i++){
 v.r.semester=i;v.r.bird=i%8
 v.marks=["nalot","CAD","fala","sieć","tłok","mm","RAPORT","HOMEWORK","kabel","huragan"].map(k=>({x:300,y:200,k,w:100,h:90,born:0,start:1,live:.4}))
 for(const t of [.5,1.2]){v.t=t;window.drawTerm(c,v,{})}
}
assert.equal(A.theme(9),A.theme(8))
console.log("Classes, XP, phoenix, crit thresholds, boss finale, 8 themes and telegraphs OK")
