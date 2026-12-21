const vm=require("vm"),fs=require("fs"),assert=require("node:assert")
let dlg,frame,now=0,locked=true,post,handlers={},save={},created=[]
const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||(()=>{})})
class E{
 click(){if(this.download)created.push(this.download)}toDataURL(){return "data:image/png;base64,abc"}
 style={};setPointerCapture(){}
 constructor(t){this.nodes={};this.children=[];if(t==="dialog")dlg=this}
 set innerHTML(v){this.nodes={};this.html=v;this.children=[]}
 get innerHTML(){return this.html}
 querySelector(k){return this.nodes[k]??=new E()}
 append(e){this.children.push(e)}
 showModal(){this.open=true}setAttribute(){}remove(){}focus(){}close(){this.open=false;this.onclose()}getContext(){return c}
}
const ctx={window:{SR_PORTRAITS:{},addEventListener:(k,v)=>handlers[k]=v,removeEventListener(){}},location:{search:""},URLSearchParams,document:{createElement:t=>new E(t),body:new E(),querySelector:()=>null,addEventListener(){},removeEventListener(){}},console,fetch:async(url,opt)=>({ok:true,json:async()=>{post=JSON.parse(opt.body);return locked?{locked:true}:{alias:"test",profile:false,scores:[]}}}),localStorage:{getItem:k=>save[k],setItem:(k,v)=>save[k]=v},Image:class{},AbortSignal,requestAnimationFrame:f=>frame=f,cancelAnimationFrame(){},performance:{now:()=>now}}
for(let n of ['pigeon','sky','flight','study','routes','term','flight-art','campus','infinite'])vm.runInNewContext(fs.readFileSync(require("path").join(__dirname,"..",n+".js"),"utf8"),ctx)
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
 I.unlock({runId:"A",runToken:"B"},{})
 I.open();await wait();assert(main().html.includes("ZABLOKOWANY"));dlg.close()
 locked=false
 I.open();await wait();click("Nowa");click("Sesja");click("Gołąb");main().children[0].onclick()
 let s;const init=T.init;T.init=r=>(s=init(r))
 ctx.window.matchMedia=()=>({matches:true})
 dlg.close();I.open();await wait();click("Wznów");click("Start")
 const pad=dlg.querySelector("#termPad"),fire=dlg.querySelector("#termFire"),toggle=dlg.querySelector("#termAuto")
 const finger=(x,id=1)=>({pointerType:"touch",pointerId:id,clientX:x,clientY:100})
 const step=T.step;let input
 T.step=(s,k,d)=>{input={...k};return step(s,k,d)}
 pad.onpointerdown(finger(80));tick();assert.equal(input.x,0)
 pad.onpointermove(finger(94));tick();assert(input.throttle>0&&input.throttle<1);assert.equal(input.x,1)
 pad.onpointerdown(finger(20,2));pad.onpointermove(finger(150));tick();assert.equal(input.throttle,1)
 dlg.querySelector("#termDash").onpointerdown();tick();assert(s.dash>0&&s.bx===1)
 pad.onpointercancel(finger(150));tick();assert.equal(input.x,0)
 assert(fire.hidden);toggle.onclick();assert(!fire.hidden)
 fire.onpointerdown(finger(40,3));tick();assert(input.fire);fire.onlostpointercapture(finger(40,3));tick();assert(!input.fire)
 toggle.onclick();s.enemies.push({hack:0,x:s.p.x+80,y:s.p.y,rad:15,k:0,hp:3,next:10});tick();assert(input.fire);s.enemies.pop()
 T.step=step
 for(let i=0;i<123;i++)tick()
 const before=s.t;dlg.close();I.open();await wait();click("Wznów");click("Wznów");assert.equal(s.t,before)
 handlers.keydown({code:"KeyP",preventDefault(){}})
 click("Indeks");assert(main().html.includes("INDEKS"));click("Wróć");click("Wznów")
 for(let sem=1;sem<=8;sem++){
  let shops=0
  for(let i=0;i<7;i++){
   if(sem===7&&i===3)continue
   assert.equal(s.idx,i)
   if(i===0)s.t=74.99
   else if(i===1)s.complete=true
   else if(i===5)s.t=59.99
   else {s.enemies=[];s.r.bosses++}
   tick()
   if(s.r.tab==="draft"){
    assert(s.r.options.some(x=>ctx.window.Study.tier(x)===2))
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
  click(sem===7?"Tak":"Semestr "+(sem+1));main().children[0].onclick()
  if(sem>=6)main().children[0].onclick()
  if(sem===3){assert(main().html.includes("SPECJALIZACJA"));main().children[1].onclick()}
  click("Start");assert.equal(s.r.semester,sem+1);assert.equal(s.r.pen.length,Math.min(5,sem))
  if(sem>=3)assert.equal(s.r.spec,1)
 }
 s.r.seconds+=31;s.r.xp=s.r.nextXP;tick();main().children[0].onclick();assert.equal(s.r.perks.reduce((a,b)=>a+b),1)
 s.r.hp=0;tick();click("Warunek");click("Wznów");assert(s.r.used)
 s.r.hp=0;tick();assert(main().html.includes("RAPORT LOTU"));click("Pobierz");assert.equal(created[0],"Raport-lotu-S9.png");click("Zakończ");assert.equal(JSON.parse(save['sr.release1.endless.["guest","local"]']).run,null)
 click('Ostatni raport');assert(main().html.includes('decree'));click('Zakończ');click('Nowa');click('Sesja');click('Zięba')
 console.log('20s mini, access, save/resume, shop, 8 semesters, draft, revival, death OK')
})()

