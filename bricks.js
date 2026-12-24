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
 function board(sem,round=0){
  const blocks=[],rows=sets[round].slice()
  if(sem>=3)rows.unshift(sem===3?"N..TT..N":sem===4?"NL.TT.LN":"TNLXXLNT")
  rows.forEach((row,j)=>[...row].forEach((symbol,i)=>{
   if(symbol===".")return
   const k=symbol==="N"&&(i+j*3+round)%7<sem-1?"T":symbol
   blocks.push({x:71+94*(sem%2?i:7-i),y:99+39*j,k,hp:types[k][1]})
  }))
  return {bricks:true,sem,round,blocks,tries:4,x:400,ball:{x:400,y:428,vx:0,vy:0},tick:0,
   speed:320+16*sem+18*round,charge:100,echo:0,wide:0,path:[],particles:[],status:"serve",combo:0,score:0}
 }
 function damage(g,b){
  if(!b||b.hp<=0)return
  b.flash=g.tick+10
  g.charge=Math.min(100,g.charge+7)
  if(--b.hp)return
  g.score+=100+10*Math.min(20,g.combo++)
  for(let i=0;i<8;i++)g.particles.push({x:b.x,y:b.y,color:types[b.k][2],born:g.tick,i})
  if(b.k==="L")for(const a of g.blocks)if(Math.abs(a.x-b.x)<=94&&Math.abs(a.y-b.y)<=39)damage(g,a)
  if(b.k==="X")g.charge=100
  if(b.k==="P")g.wide=g.tick+960
 }
 const half=g=>g.wide>g.tick?111:78
 const delays=[16,32,48]
 function advance(g,k){
  if(g.status==="clear"||g.status==="retry"){
   if(!k.launch)return
   if(g.status==="clear"&&g.round===2)return "pass"
   const next=board(g.sem,g.round+(g.status==="clear"?1:0))
   next.score=g.status==="clear"?g.score:g.startScore||0
   next.startScore=next.score
   Object.assign(g,next)
   return
  }
  const h=half(g),b=g.ball
  g.x=clamp(k.axis?g.x+k.axis*5.5:k.target??g.x,16+h,784-h)
  if(g.status==="serve"){
   b.x=g.x;b.y=428
   if(!k.launch)return
   b.vx=(g.x<400?1:-1)*g.speed*.38;b.vy=-Math.sqrt(g.speed*g.speed-b.vx*b.vx)
   g.status="play"
  }
  g.tick++
  if(k.echo&&g.charge>=100&&g.tick>=g.echo){g.echo=g.tick+600;g.charge=0}
  g.charge=Math.min(100,g.charge+.055)
  const px=b.x,py=b.y
  b.x+=b.vx/120;b.y+=b.vy/120
  if(b.x<23||b.x>777){b.x=clamp(b.x,23,777);b.vx*=-1}
  if(b.y<65){b.y=65;b.vy=Math.abs(b.vy)}
  if(b.vy>0&&py<=428&&b.y>=428&&Math.abs(b.x-g.x)<=h+7){
   g.combo=0;b.y=428
   const last=g.blocks.filter(v=>v.hp>0)
   let angle=clamp((b.x-g.x)/h,-1,1)*1.12
   // Prevent vertical loops and help finish isolated bricks.
   if(last.length<=3){
    const target=last.sort((a,c)=>Math.abs(a.x-b.x)-Math.abs(c.x-b.x))[0]
    if(target)angle=Math.atan2(target.x-b.x,b.y-target.y)
   }else if(Math.abs(angle)<.14)angle=b.vx>0?.16:-.16
   b.vx=g.speed*Math.sin(angle);b.vy=-g.speed*Math.cos(angle)
  }
  let hit=-1
  for(let i=0;i<g.blocks.length;i++){
   const a=g.blocks[i]
   if(!a.hp||Math.abs(b.x-a.x)>50||Math.abs(b.y-a.y)>23)continue
   if(Math.abs(py-a.y)>=23||Math.abs(px-a.x)<50){b.vy*=-1;b.y=a.y+Math.sign(py-a.y||1)*23.01}
   else{b.vx*=-1;b.x=a.x+Math.sign(px-a.x||1)*50.01}
   hit=i;damage(g,a);break
  }
  g.path.unshift({x:b.x,y:b.y,hit,copy:g.tick<g.echo})
  if(g.path.length>49)g.path.pop()
  for(const d of delays){
   const rec=g.path[d]
   if(!rec?.copy||rec.hit<0)continue
   const a=g.blocks[rec.hit]
   // A copied impact on an empty slot propagates to a touching brick.
   damage(g,a.hp?a:g.blocks.find(v=>v.hp&&Math.abs(v.x-a.x)<=94&&Math.abs(v.y-a.y)<=39))
  }
  g.particles=g.particles.filter(v=>g.tick-v.born<40)
  if(!g.blocks.some(v=>v.hp)){g.status="clear";return}
  if(b.y>488){
   g.path=[];g.echo=0;g.combo=0
   g.status=--g.tries?"serve":"retry"
   b.x=g.x;b.y=428
  }
 }
 function draw(c,g){
  function rect(x,y,w,h,col,r=0){
   c.fillStyle=col
   if(!r||!c.roundRect)return c.fillRect(x,y,w,h)
   c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function text(v,x,y,n,col="#fcf8ff"){
   c.fillStyle=col;c.textAlign="center";c.font="800 "+n+"px system-ui";c.fillText(v,x,y)
  }
  function orb(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  const mint="#69e7e0",pink="#ff89c5",gold="#ffd376",ink="#101528"
  const bg=c.createLinearGradient(0,0,0,500);bg.addColorStop(0,"#291635");bg.addColorStop(1,"#0a1a31")
  rect(0,0,800,500,bg)
  for(let i=0;i<800;i+=25){rect(i,58,1,411,"#bbadff10");rect(14,i+58,772,1,"#bbadff0d")}
  rect(0,0,800,57,"#101021")
  text("S"+g.sem+"   •   "+(g.round+1)+"/3",68,34,19,pink)
  text(names[g.round],247,34,19)
  text(g.score+" pkt",432,34,17,gold)
  text("● ".repeat(g.tries),546,34,16,mint)
  const active=g.echo>g.tick
  text(active?"KSERO  ×3":"KSERO  "+Math.floor(g.charge)+"%",695,24,16,"#dfbaff")
  rect(617,34,156,7,"#423552",3);rect(617,34,156*(active?(g.echo-g.tick)/600:g.charge/100),7,"#ce8aff",3)
  for(const x of [10,784])rect(x,56,6,412,"#ae83ee",3)
  rect(10,55,780,3,pink)
  for(const a of g.blocks){
   if(!a.hp)continue
   const [label,hp,col]=types[a.k]
   rect(a.x-43,a.y-13,86,33,"#060a17",6)
   rect(a.x-43,a.y-16,86,32,a.flash>g.tick?"white":col,6)
   rect(a.x-39,a.y-14,78,2,"#ffffff68")
   text(label,a.x,a.y+(hp>1?2:5),a.k==="L"?11:13,ink)
   if(hp>1)for(let j=0;j<hp;j++)rect(a.x-hp*7+j*14+1,a.y+7,11,4,j<a.hp?ink:"#20203944",2)
  }
  for(const v of g.particles){
   const t=g.tick-v.born
   rect(v.x+Math.cos(v.i*2.4)*t,v.y+Math.sin(v.i*2.4)*t+t*t*.015,5-t*.12,5-t*.12,v.color)
  }
  for(let i=0;i<g.path.length;i+=2){
   const a=g.path[i]
   if(a.copy||i<12)orb(a.x,a.y,2,a.copy?"#cb95ff9c":"#69e7e05a")
  }
  for(const i of delays){const a=g.path[i];if(a?.copy)orb(a.x,a.y,7,"#d393ff")}
  const b=g.ball,h=half(g)
  orb(b.x,b.y,12,"#69e7e035");orb(b.x,b.y,7,"#f5fffd")
  rect(g.x-h,436,2*h,16,"#18778c",8);rect(g.x-h,435,2*h,10,mint,5)
  rect(g.x-21,435,42,10,"#effffc",4)
  text(g.status==="serve"?"Ustaw paletkę i naciśnij Start lub spację":g.combo>1?"Seria ×"+g.combo:"Odbijaj krawędzią, żeby zmienić kierunek",400,486,16,mint)
  if(["clear","retry"].includes(g.status)){
   rect(112,189,576,126,"#101021f5",19)
   text(g.status==="retry"?"Poprawka":g.round===2?"Sesja rozbita!":"Plansza zaliczona!",400,242,31,gold)
   text(g.status==="retry"?"Powtórz tę planszę • HP pozostaje bez zmian":g.round===2?"Dalej • czas na Zarębę":"Dalej • "+names[g.round+1],400,281,18)
  }
 }
 return {board,advance,draw,names}
})()
