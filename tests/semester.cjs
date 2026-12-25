const vm=require("vm"),fs=require("fs"),assert=require("node:assert")
let dlg,frame,now=0,locked=true,post,handlers={},save={},created=[]
const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})})
class E{
 click(){if(this.download)created.push(this.download)}toDataURL(){return "data:image/png;base64,abc"}
 style={};setPointerCapture(){}
 getBoundingClientRect(){return {left:0,top:0,width:800,height:500}}
 closest(){return null}
 constructor(t){this.nodes={};this.children=[];if(t==="dialog")dlg=this}
 set innerHTML(v){this.nodes={};this.html=v;this.children=[]}
 get innerHTML(){return this.html}
 querySelector(k){return this.nodes[k]??=new E()}
 append(e){this.children.push(e)}
 showModal(){this.open=true}setAttribute(){}remove(){}focus(){}close(){this.open=false;this.onclose()}getContext(){return c}
}
const ctx={window:{SR_PORTRAITS:{},addEventListener:(k,v)=>handlers[k]=v,removeEventListener(){}},location:{search:""},URLSearchParams,document:{createElement:t=>new E(t),body:new E(),querySelector:()=>null,addEventListener(){},removeEventListener(){}},console,fetch:async(url,opt)=>({ok:true,json:async()=>{post=JSON.parse(opt.body);return locked?{locked:true}:{alias:"test",profile:false,scores:[]}}}),localStorage:{getItem:k=>save[k],setItem:(k,v)=>save[k]=v},Image:class{style={}},AbortSignal,requestAnimationFrame:f=>frame=f,cancelAnimationFrame(){},performance:{now:()=>now}}
for(let n of ['pigeon','sky','flight','study','routes','flock','term','flight-art','campus','bricks','infinite'])vm.runInNewContext(fs.readFileSync(require("path").join(__dirname,"..",n+".js"),"utf8"),ctx)
let {Term:T,Infinite:I,Pigeon:P}=ctx.window
for(let bot of [true,false]){
 let s=P.init(),result;
 while(!result){
  const a=s.objects.find(a=>!a.done)
  if(bot&&a&&s.y>a.y+24&&s.v>0)P.act(s)
  result=P.step(s,1/60);ctx.window.drawPigeon(c,s)
 }
 assert.equal(result,bot?"finish":"glass")
}
const wait=()=>new Promise(r=>setImmediate(r))
const main=()=>dlg.querySelector('main')
function click(l){let v=main().children.concat(dlg.querySelector(".flock").children).find(e=>e.textContent?.includes(l));if(!v)throw Error(l+" "+main().html);v.onclick()}
const tick=()=>{now+=50;frame(now)}
;(async()=>{
 I.open();assert(main().html.includes("ZABLOKOWANY"));dlg.close()
 const fetchGuest=ctx.fetch
 ctx.fetch=async(url,opt)=>{
  assert.deepEqual(JSON.parse(opt.body),{action:"check"})
  assert.equal(opt.headers.Authorization,"Bearer desktop")
  return {ok:true,json:async()=>({alias:"ana",profile:true,scores:[]})}
 }
 I.open({username:"ana",token:"desktop"});await wait()
 assert(main().children.some(e=>e.textContent?.includes("Nowa kampania")))
 dlg.close();ctx.fetch=fetchGuest
 I.unlock({runId:"A",runToken:"B"},{})
 I.open();await wait();assert(main().html.includes("ZABLOKOWANY"));dlg.close()
 locked=false
 I.open();await wait();click("Nowa");click("Sesja");assert.equal(dlg.querySelector(".flock").children.length,16);click("Zięba-Zaręba");main().children[0].onclick()
 let s;const init=T.init;T.init=r=>(s=init(r))
 ctx.window.matchMedia=()=>({matches:true})
 dlg.close()
 const doc=ctx.document
 doc.addEventListener=(name,fn)=>handlers[name]=fn
 E.prototype.requestFullscreen=async function(){doc.fullscreenElement=this;handlers.fullscreenchange()}
 doc.exitFullscreen=async()=>{doc.fullscreenElement=null;handlers.fullscreenchange()}
 I.open();await wait();click("Wznów");click("Pełny ekran")
 assert.equal(doc.fullscreenElement,dlg.querySelector(".flightShell"))
 click("Start")
 const pad=dlg.querySelector("#termPad"),fire=dlg.querySelector("#termFire"),toggle=dlg.querySelector("#termAuto")
 const field=dlg.querySelector(".flightField")
 const finger=(x,id=1,target=field)=>({target,pointerType:"touch",pointerId:id,clientX:x,clientY:100})
 const step=T.step;let input
 T.step=(s,k,d)=>{input={...k};return step(s,k,d)}
 const mouse={...finger(600,7),pointerType:"mouse"}
 field.onpointerdown(mouse);tick();assert.equal(input.aim.x,600)
 s.p.x=500;tick();tick();assert.equal(input.aim.x,700)
 field.onpointerup(mouse);s.p.x=400;tick();assert(!input.aim)
 field.onpointerdown(finger(560));tick();assert.equal(input.x,0)
 field.onpointerdown(finger(80));assert(!pad.hidden);assert.equal(pad.style.transform,"translate(80px,100px)");tick();assert.equal(input.x,0)
 field.onpointermove(finger(94));tick();assert(input.throttle>0&&input.throttle<1);assert.equal(input.x,1)
 field.onpointerdown(finger(20,2));field.onpointermove(finger(150));tick();assert.equal(input.throttle,1)
 assert.equal(pad.style.transform,"translate(124px,100px)")
 field.onpointermove(finger(120));tick();assert.equal(input.x,-1)
 field.onpointermove(finger(160));tick();assert.equal(input.x,1)
 dlg.querySelector("#termDash").onpointerdown();tick();assert(s.dash>0&&s.bx===1)
 field.onpointercancel(finger(150));tick();assert.equal(input.x,0)
 assert(pad.hidden)
 field.onpointerdown(finger(60));field.onpointermove(finger(100));handlers.resize();tick()
 assert.equal(input.x,0);assert(pad.hidden)
 const expand=dlg.querySelector(".termKeys").children[0]
 await expand.onclick();assert.equal(doc.fullscreenElement,null)
 await expand.onclick();assert(doc.fullscreenElement)
 assert(fire.hidden);toggle.onclick();assert(!fire.hidden)
 fire.closest=()=>fire
 field.onpointerdown(finger(90));field.onpointermove(finger(115))
 field.onpointerdown(finger(740,3,fire));tick();assert(input.fire);assert.equal(input.x,1)
 field.onlostpointercapture(finger(740,3));tick();assert(!input.fire);assert.equal(input.x,1)
 field.onpointerup(finger(115));tick();assert(pad.hidden);assert.equal(input.x,0)
 toggle.onclick();s.enemies.push({hack:0,x:s.p.x+80,y:s.p.y,rad:15,k:0,hp:3,next:10});tick();assert(input.fire);s.enemies.pop()
 T.step=step
 s.inv=8;for(let i=0;i<123;i++)tick()
 const before=s.t;dlg.close();assert.equal(doc.fullscreenElement,null);delete E.prototype.requestFullscreen;I.open();await wait();click("Wznów");click("Wznów");assert.equal(s.t,before)
 handlers.keydown({code:"KeyP",preventDefault(){}})
 click("Indeks");assert(main().html.includes("INDEKS"));click("Wróć");click("Wznów")
 for(let sem=1;sem<=5;sem++){
  let shops=0
  for(let i=0;i<7;i++){
   if(sem===5)assert.equal(new Set(s.r.groups.flat()).size,5)
   assert.equal(s.idx,i)
   if(i===0)s.t=74.99
   else if(i===1)s.complete=true
   else if(i===5)s.t=59.99
   else {for(const id of s.ids)if(!s.r.won.includes(id))s.r.won.push(id);s.enemies=[];s.r.bosses++}
   tick()
   if(s.r.tab==="draft"){
    assert(s.r.options.length);if([2,3,4,6].includes(i))assert(s.r.options.some(x=>ctx.window.Study.tier(x)===2))
    click("Odrzuć")
   }
   if(s.r.tab==="shop"){
    shops++;assert([1,4].includes(i))
    click("Indeks");click("Wróć");click("Dalej")
   }
   if(s.r.tab==="event")main().children[0].onclick()
   if(i<6)click("Start")
  }
  assert.equal(shops,2)
  if(sem===5)break
  click("Semestr "+(sem+1));main().children[0].onclick()
  assert(!main().html.includes("SPECJALIZACJA"))
  click("Start");assert.equal(s.r.semester,sem+1);assert.equal(s.r.pen.length,Math.min(5,sem))
  assert.equal(s.r.spec,null)
 }
 const key='sr.release2.endless.["guest","local"]'
 assert(main().html.includes("SEMESTR V — ZALICZONY"))
 assert.equal(dlg.querySelector(".memories").children.length,6)
 const victory=JSON.parse(save[key])
 assert.equal(victory.run,null);assert(victory.winners[0].won)
 click("Raport zwycięstwa");assert(!main().html.includes("skreśleniu"));click("Pobierz")
 assert.equal(created.shift(),"Raport-zwyciestwa-S5.png");click("Zakończ")
 click("Gablota");click("Zięba");click("Zakończ")
 dlg.close()
 const legacy={...s.r,semester:6,spec:1}
 save[key]=JSON.stringify({...victory,winners:{},run:legacy})
 I.open();await wait();assert.equal(JSON.parse(save[key]).legacyRun.semester,6);assert(!JSON.parse(save[key]).run)
 dlg.close()
 save[key]=JSON.stringify({...victory,run:{...legacy,semester:4,stage:0,tab:"ready",queue:[]}})
 I.open();await wait();click("Wznów");assert(!("spec" in JSON.parse(save[key]).run));click("Menu")
 click("Nowa");click("Wybierz poziom");click("Sesja");click("Zięba");main().children[0].onclick();click("Start")
 s.r.seconds+=31;s.r.xp=s.r.nextXP;tick();main().children[0].onclick();assert.equal(s.r.perks.reduce((a,b)=>a+b),1)
 s.r.hp=0;tick();click("Warunek");click("Wznów");assert(s.r.used)
 s.r.hp=0;tick();assert(main().html.includes("RAPORT LOTU"));click("Pobierz");assert.equal(created[0],"Raport-lotu-S1.png");click("Zakończ");assert.equal(JSON.parse(save['sr.release2.endless.["guest","local"]']).run,null)
 click('Ostatni raport');assert(main().html.includes('decree'));click('Zakończ');click('Nowa');click('Sesja');click('Zięba')
 for(const id of ctx.window.Study.roster){
  click("Wróć")
  click(ctx.window.Study.birds[id][0])
  assert(main().html.includes(ctx.window.Study.birds[id][0]))
 }
 dlg.close()
 const tank=T.fresh(0,1,{},13)
 tank.stage=1;tank.eventStage=3
 save[key]=JSON.stringify({...victory,run:tank})
 I.open();await wait();click("Wznów");click("Start");s.complete=true;tick()
 if(s.r.tab==="draft")click("Odrzuć")
 assert.equal(s.r.stage,2);assert.equal(s.r.tab,"ready")
 dlg.close()
 const shopRun=T.fresh(0,1,{},0)
 Object.assign(shopRun,{tab:"shop",cash:100,bag:[],refresh:0})
 for(const i of [4,6,7,11,12,13,14,15])assert(T.give(shopRun,i))
 save[key]=JSON.stringify({...victory,run:shopRun})
 I.open();await wait();click("Wznów");click("Ulepsz posiadaną");click("Porażenie")
 const upgraded=JSON.parse(save[key]).run
 assert.equal(upgraded.perks[13],2);assert.equal(upgraded.cash,70)
 assert.equal(ctx.window.Study.owned(upgraded,1).length,8)
 click("Dalej");click("Start")
 s.r.seconds+=31;s.r.xp=s.r.nextXP;tick();click("Ulepsz posiadaną");click("Porażenie")
 assert.equal(s.r.perks[13],3);assert.equal(s.r.cash,70)
 dlg.close()
 const kiwiSave=JSON.parse(JSON.stringify(victory))
 kiwiSave.winners[13]={won:true,build:{weapon:0,level:5,perks:[4],breadCount:105}}
 kiwiSave.mastery[13]={points:42,levels:[5,5,5,5,5]}
 save[key]=JSON.stringify(kiwiSave)
 I.open();await wait();click("Nowa");click("Sesja");click("Kiwiceps")
 assert(!main().children.some(e=>e.textContent?.includes("Rozwój ptaka")))
 click("Przenieś zwycięski trening");click("Start")
 assert.equal(s.r.breadCount,105);assert.equal(s.maxAmmo,141)
 assert(!s.r.trainingStats);assert.equal(s.r.level,1);assert(!s.r.perks.some(Boolean))
 dlg.close()
 const mail=T.fresh(0,1,{},9)
 Object.assign(mail,{tab:"shop",cash:500,bag:[],refresh:0})
 save[key]=JSON.stringify({...victory,run:mail})
 I.open();await wait();click("Wznów")
 const product=()=>dlg.querySelector(".supplies").children.find(b=>b.textContent.includes("Apple to miłość"))
 assert(product().textContent.includes("500"));const item=product();delete dlg.nodes[".supplies"];item.onclick()
 assert.equal(JSON.parse(save[key]).run.cash,0);assert(!product())
 dlg.close();I.open();await wait();click("Wznów");assert(!product())
 click("Dalej");click("Start");assert(s.r.apple);dlg.close()
 const phone=T.fresh(0,3,{},9)
 Object.assign(phone,{tab:"shop",cash:1000,bag:[],refresh:0})
 save[key]=JSON.stringify({...victory,run:phone})
 I.open();await wait();click("Wznów")
 for(const name of ["Maks. HP","Apple Pet","Odrodzenie","Odrodzenie"]){
  const button=dlg.querySelector(".supplies").children.find(b=>b.textContent.includes(name))
  assert(!button.disabled);delete dlg.nodes[".supplies"];button.onclick()
 }
 click("Dalej");click("Start")
 assert.equal(s.r.spares,2);assert.equal(s.r.max,3);assert(s.r.pet)
 for(let left=1;left>=0;left--){
  s.r.hp=1;s.inv=0;s.items.push({...s.p,k:"fake",life:1});tick()
  assert.equal(s.r.spares,left);assert.equal(s.r.hp,2)
 }
 dlg.close()
 save[key]=JSON.stringify({...victory,run:T.fresh(0,1,{},18)})
 I.open();await wait();click("Wznów");click("Optymalizacja");click("Biuro projektowe");click("Cewka");click("Gotowe");click("Start")
 assert.equal(s.r.parts,0);assert.equal(s.flock.units.length,2);assert.equal(s.r.patches[1],1)
 dlg.close()
 const eagle=T.fresh(0,1,{},18);eagle.parts=20
 save[key]=JSON.stringify({...victory,run:eagle})
 I.open();await wait();click("Wznów");click("Nowa funkcjonalność");click("Biuro projektowe")
 for(let j=0;j<3;j++)click("Wieżyczka ×")
 click("Gotowe");click("Start");tick()
 assert.equal(s.flock.units.length,4)
 const positions=JSON.stringify(s.flock.units.map(a=>[a.x,a.y]))
 dlg.close();I.open();await wait();click("Wznów");click("Wznów lot")
 assert.equal(JSON.stringify(s.flock.units.map(a=>[a.x,a.y])),positions);dlg.close()
 const brickRun=T.fresh(0,1,{},15)
 brickRun.stage=5;brickRun.hp=1;brickRun.perks[0]=8;brickRun.trainingStats=[120,80,0,0,0]
 save[key]=JSON.stringify({...victory,run:brickRun})
 I.open();await wait();click("Wznów");assert(main().html.includes("Rozbij sesję"));click("Start")
 const pressBrick=label=>dlg.querySelector(".termKeys").children.find(b=>b.textContent===label).onclick()
 const pitch=dlg.querySelector(".flightField")
 pressBrick("Ksero");tick()
 const touch={target:pitch,pointerType:"touch",pointerId:99,clientX:240,clientY:100}
 pitch.onpointerdown(touch);tick();pitch.onpointerup(touch);tick();tick()
 pressBrick("Ⅱ Pauza")
 const snap=JSON.parse(save[key]).run.live
 assert(snap.angle<0&&snap.volley&&snap.boost&&snap.trail.length>0&&snap.balls.length>=2)
 dlg.close();I.open();await wait();click("Wznów •");click("▶ Wznów");pressBrick("Ⅱ Pauza")
 assert.deepEqual(JSON.parse(save[key]).run.live,snap)
 dlg.close()
 snap.status="clear";snap.round=2;brickRun.live=snap
 save[key]=JSON.stringify({...victory,run:brickRun})
 I.open();await wait();click("Wznów •");click("▶ Wznów");pressBrick("Dalej");tick()
 assert(main().html.includes("Zięba-Zaręba"));click("Start")
 assert.equal(s.idx,6);assert.equal(s.r.hp,1);assert.equal(s.r.perks[0],8)
 dlg.close()
 const hen=T.fresh(0,1,{},11);hen.pantry=5
 save[key]=JSON.stringify({...victory,run:hen})
 I.open();await wait();click("Wznów");click("Start")
 s.add(140,90,1,100,16)
 tick();assert(!s.r.stormLeft)
 dlg.querySelector(".termKeys").children.find(b=>b.textContent.includes("E •")).onclick()
 tick();assert(s.r.stormLeft>0);assert.equal(s.r.pantry,0)
 dlg.close()
 const gamer=T.fresh(0,1,{},15);gamer.stage=1
 save[key]=JSON.stringify({...victory,run:gamer})
 I.open();await wait();click("Wznów");click("Start");tick()
 const tab=s.flock.pad
 Object.assign(s.p,{x:tab.x,y:tab.y+100});tick()
 dlg.querySelector(".flightField").onpointerdown({target:{closest:()=>null},pointerType:"touch",clientX:tab.x-s.camera.x+72,clientY:tab.y-s.camera.y})
 tick();assert(s.flock.lightning>s.t);assert.equal(tab.combo[0],3)
 dlg.close()
 assert.equal(victory.mastery[0].points,6)
 const record=JSON.parse(JSON.stringify(victory))
 const build=record.winners[0].build
 build.weapon=2;build.level=5;build.perks.fill(0)
 build.perks[6]=1;build.perks[12]=1;build.perks[17]=1
 save[key]=JSON.stringify(record)
 I.open();await wait();click("Nowa");click("Doktorat");click("Zięba")
 click("Rozwój ptaka");click("Obrażenia");click("Szybkostrzelność");click("Gotowe")
 click("Przenieś");click("Rozpocznij z buildem")
 const carried=JSON.parse(save[key]).run
 assert.deepEqual(carried.trainingStats,[1,1,0,0,0]);assert.equal(carried.level,5)
 assert.equal(carried.max,3);assert.equal(carried.perks[17],0)
 assert.equal(carried.weapon,2);assert(ctx.window.Study.evolved(carried))
 assert.equal(carried.semester,1);assert.equal(carried.cash,0)
 click("Start");s.t=74.99;tick();assert.equal(s.r.max,4)
 dlg.close()
 const old=JSON.parse(JSON.stringify(record))
 delete old.winners[0].build
 old.winners[0].weapon="Pióra kinetyczne 4/5";old.winners[0].gear=["Wydłużona sesja ×2"]
 save[key]=JSON.stringify(old)
 I.open();await wait();click("Nowa");click("Doktorat");click("Zięba")
 click("Przenieś");click("Rozpocznij z buildem");click("Start")
 assert.equal(s.r.max,4);assert.equal(s.r.level,4)
 s.r.hp=0;tick();assert.equal(JSON.parse(save[key]).mastery[0].points,7)
 assert.deepEqual(JSON.parse(save[key]).winners,old.winners)
 click("Rozwój ptaka");click("Maks. HP");click("Rozdaj od nowa");assert.equal(JSON.parse(save[key]).mastery[0].points,7);click("Pojemność");click("Maks. HP");click("Gotowe");click("Nowa");click("Doktorat");click("Zięba")
 main().children[0].onclick()
 const clean=JSON.parse(save[key]).run
 assert.equal(clean.level,1);assert.equal(clean.max,3);assert.equal(clean.trainingStats[3],1)
 assert.equal(clean.perks.reduce((a,b)=>a+b),0)
 console.log("7.7 • carry, old report recovery, persistent stats, fresh run, doctoral arena heart OK")
 console.log('20s mini, floating stick, multi-touch, fullscreen, rotation, access, save/resume, shop, 5 semesters, finale, victory PNG, gallery, migration, draft, revival, death OK')
})()

