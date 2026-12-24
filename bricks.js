// Fixed 120 Hz physics. Echoes replay positions and contacts, never re-simulate bounces.
window.Bricks=(()=>{
 const names=["Notatki z wykładu","Laboratorium","Egzamin końcowy"]
 const sets=[
  ["..NNNN..",".NNTTNN.","NNXNNXNN","N..PP..N"],
  ["N.NNNN.N","TNL..LNT",".NXTTXN.","NP.NN.PN"],
  [".TTXXTT.","N.LNNL.N","NT.ET.TN",".PNNNNP."]
 ]
 const types={
  N:["Notatki",1,"#69e7e0"],T:["Kolokwium",2,"#f4b655"],L:["Laboratorium",1,"#ff7862"],
  X:["Ksero",1,"#cb95ff"],P:["Przerwa",1,"#83df87"],E:["Egzamin",4,"#ff82b9"]
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 const floor=601,limit=1.28
 function board(sem,round=0){
  const blocks=[],rows=sets[round].slice()
  if(sem>=3)rows.unshift(sem===3?"N..TT..N":sem===4?"NL.TT.LN":"TNLXXLNT")
  rows.forEach((row,j)=>[...row].forEach((symbol,i)=>{
   if(symbol===".")return
   const k=symbol==="N"&&(i+j*3+round)%7<sem-1?"T":symbol
   const hp=types[k][1]*2+(sem>=4&&"TE".includes(k)?2:0)
   blocks.push({x:46+64*(sem%2?i:7-i),y:91+54*j,k,hp})
  }))
  return {bricks:true,volley:true,sem,round,blocks,x:270,angle:-.28,tick:0,turn:1,
   count:14+round*2,charge:100,armed:false,balls:[],trail:[],particles:[],status:"serve",score:0}
 }
 function damage(g,b){
  if(!b?.hp)return
  b.flash=g.tick+8
  g.charge=Math.min(100,g.charge+3)
  if(--b.hp)return
  g.score+=100
  for(let i=0;i<8;i++)g.particles.push({x:b.x,y:b.y,color:types[b.k][2],born:g.tick,i})
  if(b.k==="L")for(const a of g.blocks)if(Math.abs(a.x-b.x)<=64&&Math.abs(a.y-b.y)<=54)damage(g,a)
  if(b.k==="X")g.charge=100
  if(b.k==="P")g.freeze=true
 }
 function ball(g){
  return {x:g.x,y:floor,vx:5*Math.sin(g.angle),vy:-5*Math.cos(g.angle)}
 }
 // Same fixed step for the dotted sight and every live ball.
 function move(g,b){
  const x=b.x,y=b.y
  b.x+=b.vx;b.y+=b.vy
  if(b.x<20||b.x>520){b.x=clamp(b.x,20,520);b.vx*=-1}
  if(b.y<70){b.y=70;b.vy=Math.abs(b.vy)}
  for(let i=0;i<g.blocks.length;i++){
   const a=g.blocks[i]
   if(!a.hp||Math.abs(b.x-a.x)>35||Math.abs(b.y-a.y)>30)continue
   if(Math.abs(y-a.y)>=30||Math.abs(x-a.x)<35){b.vy*=-1;b.y=a.y+Math.sign(y-a.y||1)*30.01}
   else{b.vx*=-1;b.x=a.x+Math.sign(x-a.x||1)*35.01}
   return i
  }
  return -1
 }
 function advance(g,k={}){
  if(g.status==="clear"||g.status==="retry"){
   if(!k.launch)return
   if(g.status==="clear"&&g.round===2)return "pass"
   const next=board(g.sem,g.round+(g.status==="clear"?1:0))
   next.score=g.status==="clear"?g.score:g.startScore||0
   next.startScore=next.score
   Object.assign(g,next,{freeze:false,boost:false,land:null})
   return
  }
  g.tick++
  g.particles=g.particles.filter(p=>g.tick-p.born<32)
  if(g.status==="serve"){
   g.angle=clamp(g.angle+(k.axis||0)*.013,-limit,limit)
   if(k.echo&&g.charge===100)g.armed=!g.armed
   if(!k.launch)return
   g.boost=g.armed;g.armed=false
   if(g.boost)g.charge=0
   g.status="play";g.land=null;g.age=0;g.trail=[]
  }
  const t=g.age++
  if(t%6===0&&t<g.count*6)g.balls.push({...ball(g),lead:t===0})
  for(const b of g.balls){
   const hit=move(g,b)
   if(hit>=0)damage(g,g.blocks[hit])
   if(b.lead&&g.boost)g.trail.push({x:b.x,y:b.y,hit})
   if(b.y>=floor&&g.land===null)g.land=b.x
  }
  g.balls=g.balls.filter(b=>b.y<floor)
  // Six copies follow the lead shot exactly, even after a brick disappears.
  if(g.boost)for(let d=3;d<=18;d+=3){
   const p=g.trail[t-d]
   if(!p||p.hit<0)continue
   const a=g.blocks[p.hit]
   damage(g,a.hp?a:g.blocks.find(v=>v.hp&&Math.abs(v.x-a.x)<=64&&Math.abs(v.y-a.y)<=54))
  }
  if(!g.blocks.some(b=>b.hp)){g.status="clear";return}
  if(t<1440&&(t<g.count*6||g.balls.length||g.boost&&t<g.trail.length+18))return
  g.x=g.land??g.x;g.angle=g.x>270?-.28:.28
  g.balls=[];g.trail=[];g.boost=false;g.turn++
  if(!g.freeze)for(const a of g.blocks)a.y+=54
  g.freeze=false
  g.status=g.blocks.some(a=>a.hp&&a.y+24>=550)?"retry":"serve"
 }
 function aim(g,x,y){
  if(g.status==="serve")g.angle=clamp(Math.atan2(x-g.x,Math.max(15,floor-y)),-limit,limit)
 }
 function draw(c,g){
  function box(x,y,w,h,color,r=0){
   c.fillStyle=color
   if(!r||!c.roundRect)return c.fillRect(x,y,w,h)
   c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function dot(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function label(msg,x,y,n,color="#fff"){
   c.fillStyle=color;c.font="bold "+n+"px system-ui";c.textAlign="center";c.fillText(msg,x,y)
  }
  c.save()
  const bg=c.createLinearGradient(0,0,0,680)
  bg.addColorStop(0,"#241743");bg.addColorStop(1,"#08182e")
  box(0,0,540,680,bg)
  label(names[g.round],152,37,23)
  label((g.round+1)+"/3   •   Salwa "+g.turn,418,37,19,"#ffd787")
  box(11,60,518,555,"#52648c",14);box(14,63,512,549,"#09142b",12)
  for(let y=91;y<550;y+=27)for(let x=30;x<520;x+=32)dot(x,y,1,"#24334e")
  for(let x=18;x<520;x+=16)box(x,550,9,2,g.freeze?"#8bffbd":"#ff6179")
  for(const a of g.blocks){
   if(!a.hp)continue
   const {x,y,k}=a
   box(x-30,y-24,60,48,a.flash>g.tick?"white":types[k][2],7)
   box(x-27,y-22,54,4,"#ffffff66",2)
   box(x-28,y+18,56,5,"#0002",3)
   label(({N:"NOT",T:"KOLO",L:"LAB",X:"KSERO",P:"LUZ",E:"EGZ"})[k],x,y-6,13,"#171830")
   label(a.hp,x,y+16,23,"#10152c")
  }
  for(const p of g.particles){
   const t=g.tick-p.born
   dot(p.x+Math.sin(p.i*2.4)*t,p.y+Math.cos(p.i*2.4)*t,4-t/9,p.color)
  }
  const violet="#dc98ff",ice="#87f3ff"
  if(g.status==="serve"){
   const b=ball(g)
   let hits=0
   for(let i=0;i<260;i++){
    if(move(g,b)>=0&&++hits===2)break
    if(b.y>=floor)break
    if(i%3===0)dot(b.x,b.y,3.8,g.armed?violet:ice)
   }
  }
  c.shadowBlur=10;c.shadowColor=ice
  for(const b of g.balls)dot(b.x,b.y,6,"white")
  if(g.boost)for(let d=3;d<=18;d+=3){
   const p=g.trail[g.age-1-d]
   if(p)dot(p.x,p.y,6,violet)
  }
  c.shadowBlur=0
  if(g.land!=null&&g.status==="play")dot(g.land,floor,7,"#ffcf6a")
  c.save();c.translate(g.x,floor);c.rotate(g.angle)
  box(-8,-30,16,30,g.armed?violet:ice,4);dot(0,0,12,"white");dot(0,0,7,"#40426d");c.restore()
  label(g.freeze?"Przerwa!":"×"+g.count,89,654,21,ice)
  label(g.boost?"Ksero ×6":g.armed?"Ksero ✓":"Ksero "+g.charge+"%",269,654,20,violet)
  label(g.score+" pkt",450,654,19)
  if(["clear","retry"].includes(g.status)){
   box(40,261,460,130,"#080e23f5",20)
   label(g.status==="retry"?"Poprawka":g.round===2?"Sesja rozbita!":"Plansza zaliczona!",270,319,31,"#ffdb85")
   label(g.status==="retry"?"Cegiełki przekroczyły linię":g.score+" pkt",270,358,20)
  }
  c.restore()
 }
 return {board,advance,draw,aim}
})()
