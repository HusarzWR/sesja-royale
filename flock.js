// One set of hooks per engine. Only plain data goes into a saved flight.
window.makeFlock=({hit,pulse,fragment,tell,bullet,clamp,D,rand,credit,foes})=>{
 const U=window.Study
 const live=(s,a)=>!a.dead&&!a.hack&&!(a.guard>s.t)
 const near=(s,p)=>s.enemies.filter(a=>live(s,a)).sort((a,b)=>D(a,p)-D(b,p))
 const heal=(r,n=1)=>r.hp=Math.min(r.max,r.hp+n)
 const ammo=(s,n)=>s.ammo=Math.min(s.maxAmmo,s.ammo+n)
 const scatter=(s,p,count,dmg)=>{
  for(let i=0;i<count;i++)fragment(s,p,i*Math.PI*2/count,dmg)
 }
 function push(s,a,p,n){
  if(a.boss>=0||a.k===9)return
  const d=D(a,p)||1
  a.x=clamp(a.x+n*(a.x-p.x)/d,20,s.width-20)
  a.y=clamp(a.y+n*(a.y-p.y)/d,56,s.height-50)
 }
 function zap(s,from,a,power){
  if(!a)return
  s.arcs.push({x:from.x,y:from.y,toX:a.x,toY:a.y,end:s.t+.15})
  hit(s,a,power)
 }
 function start(s){
  const {r}=s
  if(r.bird<8)return
  s.flock={next:0,beat:0,charge:0,stacks:0,until:0,kills:0,ingredients:0,prizes:[],echo:[],label:"",color:0,
   speed:1,rate:1,damage:1,crit:0,pierce:0}
  s.flock.beat=({10:12,15:18,17:18})[r.bird]||0
  if(r.bird===18){
   r.projects??=[1,0,0,0,0,0];r.patches??=[0,0,0,0,0]
   s.flock.units=[]
   r.copies??=r.projects.map(n=>n?1:0)
   for(let i=0;i<6;i++)for(let j=0;j<r.copies[i];j++)deploy(s,i)
  }
  if(r.bird===11&&s.ids.length)s.flock.helper=true
  if(r.bird===12&&r.encore){s.flock.charge=100;r.encore=false}
  if(r.bird===20&&s.ids.length&&rand(10)===0){
   for(const a of s.enemies)if(a.boss>=0){a.stun=5;a.next=5}
   tell(s,"Zastępstwo • dziś ja prowadzę!")
  }
 }
 function drop(s,a,kind){
  const list=s.flock.prizes
  if(list.length<30)list.push({x:clamp(a.x,30,s.width-30),y:clamp(a.y,68,s.height-60),kind,end:s.t+12})
 }
 function kill(s,a){
  const {flock:f,r,t}=s
  if(!f)return
  switch(r.bird){
   case 8:
    f.stacks=Math.min(15,f.stacks+1);f.reset=t+5
    if(f.stacks===15&&t>=f.next){f.until=t+4;f.next=t+20;tell(s,"PENTAKILL • pełna energia!")}
    break
   case 10:
    r.souls=(r.souls||0)+1;r.chord=Math.min(30,(r.chord||0)+1)
    ammo(s,4);(f.notes??=[]).push({x:a.x,y:a.y,end:t+.55})
    break
   case 11:
    if(a.boss===5){r.stormLevel=(r.stormLevel||0)+1;tell(s,"Burza +25% mocy")}
    if(rand(100)<40)drop(s,a,"🥕")
    break
   case 16:
    if(f.radioReady>t)f.radioReady=Math.max(t,f.broadcast||0,f.radioReady-.2)
    break
   case 17:r.confusion=(r.confusion||0)+4;break
   case 12:if(a.boss>=0)r.encore=true;break
   case 14:if(a.boss===5)r.tuning=(r.tuning??r.semester-1)+1;if(rand(100)<12)drop(s,a,["🐟","🐠","🐡","🦈"][rand(4)]);break
   case 18:
    if(a.boss>=0||rand(4)===0){r.parts=(r.parts||0)+(a.boss>=0?5:1);(f.scrap??=[]).push({x:a.x,y:a.y,end:t+.55})}
    break
   case 19:
    if(a.peacock){
     const again=r.peacockSeen||r.peacock
     r.peacockSeen=true;r.peacock=true
     f.allyBird={x:a.x,y:a.y,next:t+.3}
     if(again){
      r.max++;heal(r);tell(s,"Paw nawrócony • +1 maks. ♥")
     }else tell(s,"Paw nawrócony • walczy po twojej stronie")
    }else if(++f.kills%8===0)soot(s,a)
    break
   case 20:if(a.boss===5){r.ravenWins=(r.ravenWins||0)+1;r.max+=3;heal(r,3);tell(s,"Zaręba • +3 ♥ i +5 pkt proc. krytyka")}else if(a.boss>=0)tell(s,"Nowa maska • "+foes[a.boss]);break
  }
 }
 function rescue(s){
  const {r}=s
  if(r.hp||r.mode===3)return
  if(r.bird===19&&r.peacock){
   r.peacockSeen=true;r.peacock=false
   delete s.flock.allyBird;delete s.flock.feathers
   r.hp=r.max;s.inv=Math.max(s.inv,3);s.wound=0
   s.fx.push({x:s.p.x,y:s.p.y,rad:170,end:s.t+.32})
   tell(s,"Paw poświęcony • pełne HP!")
   return
  }
  if([18,21].includes(r.bird)&&r.rescue!==r.semester){
   r.rescue=r.semester
   if(r.bird===18){s.bullets=[];tell(s,"Poprawka kodu • HP = 1")}
   else{s.p.x=s.width/2;s.p.y=s.height/2;tell(s,"Asekuracja • lina trzyma!")}
  }else return
  r.hp=1;s.inv=Math.max(s.inv,2)
 }
 function shoot(s,first){
  const {r,flock:f}=s
  if(r.bird===17&&f.twins>s.t){
   const volley=s.shots.slice(first)
   for(const d of [-1,1])for(const b of volley){
    if(s.shots.length>=200)return
    s.shots.push({...b,x:b.x+d*50,y:b.y+25,hit:new Set(),dmg:b.dmg*.8,main:false})
   }
   return
  }
  if(r.bird!==16||s.fired%5)return
  // Save the volley without hit sets, which are rebuilt only on replay.
  for(const shot of s.shots.slice(first))if(f.echo.length<64){
   const {hit:seen,...data}=shot
   f.echo.push({at:s.t+.4,data})
  }
 }
 function soot(s,a){
  const pool=s.flock.soot??=[]
  if(pool.length>=3||s.flock.lastSoot+3>s.t||pool.some(b=>D(a,b)<68))return
  s.flock.lastSoot=s.t
  pool.push({x:clamp(a.x,50,s.width-50),y:clamp(a.y,85,s.height-85),end:s.t+13})
 }
 function rinse(s,radius){
  const {p,t,flock:f}=s
  f.clean??=0
  f.soot=(f.soot||[]).filter(a=>{
   if(D(p,a)>radius)return true
   s.fx.push({x:a.x,y:a.y,end:t+.32,rad:65})
   ammo(s,4)
   tell(s,"Zaliczona kałuża!")
   if(rand(5)===0){
    const peacock=s.add(a.x,a.y,16,480,32)
    peacock.peacock=true;peacock.next=t+1.4;peacock.stun=t+.85
    tell(s,"Zaliczona kałuża • Tęczowy paw-dziwadło!")
   }
   if(++f.clean===3){f.clean=0;f.rush=t+6;tell(s,"Basen czysty! • +50% tempa i ∞")}
   return false
  })
 }
 // Order by angle so crossing the arena diagonally still makes one field.
 function broadcast(s){
  const {flock:f,p,t}=s
  if(f.radioReady>t)return
  const v=f.dolls??=[]
  if(v.some(a=>D(a,p)<35)){tell(s,"Rozstaw matrioszki szerzej");return}
  v.push({x:p.x,y:p.y})
  if(v.length<4)return
  const x=v.reduce((n,a)=>n+a.x,0)/4,y=v.reduce((n,a)=>n+a.y,0)/4
  v.sort((a,b)=>Math.atan2(a.y-y,a.x-x)-Math.atan2(b.y-y,b.x-x))
  const area=Math.abs(v.reduce((n,a,i)=>n+a.x*v[(i+1)%4].y-a.y*v[(i+1)%4].x,0))/2
  if(area<1000){v.splice(v.findIndex(a=>a.x===p.x&&a.y===p.y),1);tell(s,"Postaw czwartą poza linią!");return}
  f.stand=0;f.rewarded=false;f.broadcast=t+6;f.radioReady=t+18;f.spark=t
  tell(s,"PROPAGANDA • 6 s wysokiego napięcia!")
 }
 function inside(v,p){
  let yes=false
  for(let i=0,j=v.length-1;i<v.length;j=i++){
   const a=v[i],b=v[j]
   if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)yes=!yes
  }
  return yes
 }
 function dash(s){
  const {r,p,t,flock:f}=s
  if(!f)return
  if(r.bird===18)deploy(s)
  if(r.bird===9)f.parcel={x:p.x,y:p.y,end:t+2}
  if(r.bird===14&&f.until>t)for(const e of s.enemies)if(D(e,p)<125)push(s,e,p,90)
  if(r.bird===10&&r.chord>=30){
   r.chord=0;f.until=t+4;f.hymn=t;s.bullets=[];tell(s,"REQUIEM • chór dusz")
  }
  if(r.bird===13)f.critical=true
  if(r.bird===11&&r.stormLeft>0){
   const radius=r.feast?245:155
   s.bullets=s.bullets.filter(b=>D(p,b)>radius)
   pulse(s,p,radius,(r.feast?105:45)*U.power(r)*(1+.25*(r.stormLevel||0)))
   tell(s,"GRZMOT!")
  }
  if(r.bird===16)broadcast(s)
  if(r.bird===17){
   f.twins=t+3;r.confusion=(r.confusion||0)+50
   pulse(s,p,145,30*U.power(r));tell(s,"To też ja?!")
  }
  if(r.bird===20){f.next=Math.max(t,f.next-1);f.beat=t}
  if(r.bird===19){
   f.silence=t+.03;f.dive=t+2;rinse(s,58)
   if(r.homeVisit!==r.semester&&r.hp<=r.max/2){
    r.homeVisit=r.semester;heal(r,Math.ceil(r.max/2));ammo(s,s.maxAmmo);tell(s,"Wpadam do domu po zapasy!")
   }
  }
  if(r.bird!==21)return
  const dx=s.bx,dy=s.by
  const projection=a=>(a.x-p.x)*dx+(a.y-p.y)*dy
  const lane=a=>Math.abs((a.y-p.y)*dx-(a.x-p.x)*dy)<a.rad+24
  const targets=near(s,p).filter(a=>projection(a)>0&&lane(a))
  const ride=f.car&&!(f.ride>t)&&!(r.liftReady>r.seconds)&&D(f.car,p)<250
  const anchor=ride?f.car:targets[0]
  const x=anchor?.x??clamp(p.x+dx*1600,25,s.width-25)
  const y=anchor?.y??clamp(p.y+dy*1600,60,s.height-52)
  f.rope={x:p.x,y:p.y,toX:x,toY:y,end:t+.32}
  if(ride){f.ride=t+5;r.liftReady=r.seconds+30;f.free=true}
  const power=U.power(r)*(1+.05*r.bosses)
  const before=r.total
  for(const e of targets)if(projection(e)<=projection({x,y})+12)hit(s,e,38*power)
  p.x=x;p.y=y;s.boost=0;s.inv=Math.max(s.inv,.55)
  pulse(s,p,88,16*power)
  if(r.total>before)s.dash=0
 }
 function pickup(s,a){
  const {r,t,flock:f,p}=s
  switch(a.kind){
   case "🥕":
    r.ingredients=(r.ingredients||0)+1
    r.pantry=(r.pantry||0)+1;f.sprint=t+2
    if(r.ingredients%20===0){r.max++;heal(r);tell(s,"20 marchewek • +1 maks. ♥")}
    break
   case "🐟":credit(r,3);tell(s,"Dorsz • +3 ECTS");break
   case "🐠":credit(r,5);tell(s,"Łosoś • +5 ECTS");break
   case "🐡":pulse(s,p,175,46*U.power(r));break
   case "🦈":f.shark=t+10;tell(s,"Rekin • +20% siły");break
   case "G":f.all=t+6;tell(s,"Wszystkie memy naraz!");break
  }
 }
 // Tablet locations alternate so chaining apps requires crossing the arena.
 function tablet(s,k){
  const {p,r,t,flock:f}=s,n=r.semester
  const pad=f.pad??={x:s.width*.70,y:s.height*.47,ready:0,combo:[],turn:0}
  if(t>pad.deadline)pad.combo=[]
  const app=k.app
  k.app=0
  if(app>=1&&app<=3){
   if(t<pad.ready)tell(s,"Tablet jeszcze się ładuje")
   else if(D(p,pad)>145)tell(s,"Podleć do tabletu")
   else{
    if(pad.combo.includes(app))pad.combo=[]
    pad.combo.push(app);pad.deadline=t+9
    pad.ready=t+Math.max(2,7-n)
    pad.turn++
    pad.x=s.width*(pad.turn%2?.30:.70)
    pad.y=s.height*[.47,.66,.36,.38,.64,.48][pad.turn%6]
    if(app===1){f.rapid=t+4; tell(s,"Arcade • szybki ogień")}
    if(app===2){s.bullets=[];s.inv=Math.max(s.inv,1.5+.25*n);tell(s,"Blokada • osłona")}
    if(app===3){f.lightning=t+3;f.bolt=t;tell(s,"Przeciążenie • pioruny")}
    if(pad.combo.length===3){
     pad.combo=[];f.turbo=t+4+n*.4
     tell(s,"TRZY APLIKACJE • moc ×"+(1+n))
    }
   }
  }
  if(t>=f.beat){
   f.beat=t+18
   for(const a of s.enemies){
    if(a.boss>=0)a.next+=2
    else if(a.k!==9)a.stun=t+5
   }
   s.bullets=s.bullets.filter(b=>D(p,b)>245)
   s.fx.push({x:p.x,y:p.y,end:t+.32,rad:245})
   tell(s,"Urok osobisty ♥")
  }
  if(f.rapid>t||f.turbo>t){f.free=true;f.rate=1.5+.3*n}
  if(f.lightning>t&&t>=f.bolt){
   f.bolt=t+.4
   for(const a of near(s,p).slice(0,3+n))zap(s,p,a,U.power(r)*(18+7*n))
  }
  f.label=f.turbo>t?"TURBO ×"+(n+1)+" • "+Math.ceil(f.turbo-t)+" s":pad.combo.length?"Seria "+pad.combo.length+"/3 • "+Math.ceil(pad.deadline-t)+" s":"Tablet • 1 / 2 / 3"
 }
 function algebra(s,dt){
  const {r,p,flock:f}=s
  const now=r.seconds
  if(!r.exam&&now>=(r.nextExam??20)){
   const a=4+rand(9),b=3+rand(8),d=2+rand(6),c=3+rand(7),value=a*b-c*d
   const values=[value-1-rand(6),value+1+rand(7)]
   values.splice(rand(3),0,value)
   r.exam={question:a+" × "+b+" − "+c+" × "+d,value,values,end:now+50,duration:50}
  }
  const q=r.exam
  if(!q)return
  // Extend an unfinished question saved by 7.6.2 once.
  if(!q.duration){q.duration=50;q.end+=25}
  if(!f.tiles){
   const x=clamp(p.x,220,s.width-220),y=p.y>s.height/2?p.y-125:p.y+125
   f.tiles=q.values.map((value,i)=>({x:x+(i-1)*155,y,value}))
  }
  const tile=f.tiles.find(a=>D(p,a)<40)
  for(const v of f.tiles)v.hold=v===tile?(v.hold||0)+dt:0
  if(now<q.end&&!(tile?.hold>=.4))return
  r.nextExam=now+30
  if(now<q.end&&tile.value===q.value){
   r.mathGain=(r.mathGain||0)+1;r.max++
   if(r.hp>0)heal(r)
   tell(s,"Dobrze! • "+q.value+" • +1 maks. ♥")
  }
  else{
   const before=r.max;r.max=Math.max(1,r.max-2);r.mathLoss=(r.mathLoss||0)+before-r.max
   if(r.hp>0)r.hp=Math.max(1,r.hp-2)
   tell(s,"Wynik "+q.value+" • −"+(before-r.max)+" maks. ♥")
  }
  delete f.tiles;delete r.exam
 }
 function plumage(s,dt){
  const {r,p,t,flock:f}=s
  for(const a of s.enemies){
   if(!a.peacock||a.dead||a.stun>t||a.friend>t)continue
   const dir=Math.atan2(p.y-a.y,p.x-a.x)
   const move=clamp(D(a,p)-200,-55,74)*dt
   a.x=clamp(a.x+move*Math.cos(dir),40,s.width-40)
   a.y=clamp(a.y+move*Math.sin(dir),100,s.height-68)
   if(t>=a.next){
    a.next=t+2.35
    for(let i=-3;i<=3;i++)bullet(s,a,dir+i*.22,135,"pióro"+(i+3))
   }
  }
  if(!r.peacock)return
  const a=f.allyBird??={x:p.x,y:p.y,next:t}
  a.x+=(p.x-51-a.x)*dt*6;a.y+=(p.y-36-a.y)*dt*6
  const e=near(s,a)[0]
  if(e&&t>=a.next){
   a.next=t+1.65
   for(let i=-3;i<=3;i++){
    const angle=Math.atan2(e.y-a.y,e.x-a.x)+i*.17
    ;(f.feathers??=[]).push({x:a.x,y:a.y,angle,end:t+2,red:i%2!==0})
   }
  }
  f.feathers=(f.feathers||[]).filter(b=>{
   b.x+=dt*420*Math.cos(b.angle);b.y+=dt*420*Math.sin(b.angle)
   const enemy=s.enemies.find(v=>live(s,v)&&D(v,b)<v.rad+6)
   if(enemy)hit(s,enemy,U.power(r)*16)
   return !enemy&&b.end>t
  })
 }
 function deploy(s,index){
  const {p,r,flock:f}=s,units=f.units??=[]
  if(index==null){
   if(!units.length)return
   const unit=units.shift()
   units.push({...unit,x:p.x,y:p.y})
   tell(s,U.machines[unit.i]+" • przeniesiono")
  }else{
   const theta=units.length*2.39996
   units.push({offset:theta,i:index,x:p.x+78*Math.cos(theta),y:p.y+78*Math.sin(theta),next:0})
  }
 }
 function workshop(s,dt){
  const {r,p,t,flock:f}=s,units=f.units??=[]
  const [damage,tempo,, ,range]=r.patches||[0,0,0,0,0]
  f.scrap=f.scrap?.filter(v=>v.end>t)
  const reactor=units.find(v=>v.i===3),shield=units.find(v=>v.i===2)
  const reach=.5*(1+.1*range)
  for(const a of units){
   const i=a.i,l=r.projects[i],eff=1+.35*(l-1)
   const scale=U.power(r)*.5*eff*(1+.1*damage)*(1+.2*r.projects[5]*units.filter(v=>v.i===5&&D(a,v)<240*reach).length)
   if(i===4){
    a.x=p.x+65*Math.cos(t*2+(a.offset||0));a.y=p.y+65*Math.sin(t*2+(a.offset||0))
   }
   a.radius=(i===2?95:i===5?240:i===1?290:420)*reach
   if(i===2){a.radius*=eff;s.bullets=s.bullets.filter(b=>D(a,b)>a.radius)}
   if(i===4&&shield)s.bullets=s.bullets.filter(b=>D(a,b)>50*reach)
   if(i===5||i===2||t<a.next)continue
   a.next=t+(i===3?1.2:.55)/(1+.1*tempo)
   if(i===3){a.reserve=(a.reserve||0)+1.5*l;ammo(s,Math.floor(a.reserve));a.reserve%=1;continue}
   const nearby=near(s,a).filter(e=>D(e,a)<a.radius)
   for(const e of nearby.slice(0,i===1?5:1))zap(s,a,e,scale*(i===0?22:i===1?11:14))
   if(i===1&&reactor){
    const dx=reactor.x-a.x,dy=reactor.y-a.y
    for(const e of near(s,a)){
     const u=clamp(((e.x-a.x)*dx+(e.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
     if(Math.hypot(e.x-a.x-u*dx,e.y-a.y-u*dy)<e.rad+12.5)zap(s,reactor,e,45*scale)
    }
   }
   if(i===0&&units.some(v=>v.i===4)&&nearby[0])pulse(s,nearby[0],47.5,12*scale)
  }
  f.label="Części "+(r.parts||0)+" • maszyny "+units.length
 }
 function pet(s,k,dt){
  const {p,r,t,flock:f}=s
  if(k.dish){
   k.dish=false
   const e=near(s,p)[0]
   if(!e||!r.cash||r.petReady>r.seconds||f.appleShot)tell(s,!r.cash?"Brak ECTS":!e?"Brak celu":"Apple Pet • ładowanie")
   else{
    const cost=Math.ceil(.3*r.cash)
    r.cash-=cost;r.petReady=r.seconds+5
    f.appleShot={x:p.x-40,y:p.y-36,id:e.id,cost}
    tell(s,"Apple Pet • −"+cost+" ECTS")
   }
  }
  const b=f.appleShot
  if(!b)return
  const e=s.enemies.find(a=>a.id===b.id&&live(s,a))||near(s,b)[0]
  if(!e){r.cash+=b.cost;delete f.appleShot;return}
  const dist=D(b,e)
  if(dist<e.rad+40+dt*620){
   delete f.appleShot;pulse(s,e,185,U.power(r)*(85+12*b.cost))
  }else{b.x+=dt*620*(e.x-b.x)/dist;b.y+=dt*620*(e.y-b.y)/dist}
 }
 function storm(s,dt,k){
  const {p,t,r,flock:f}=s
  if(f.carrot){r.pantry=(r.pantry||0)+f.carrot.n;delete f.carrot}
  f.helper=!!s.ids.length
  if(f.helper&&t>=(f.aid||0)){
   f.aid=t+2;pickup(s,{kind:"🥕"})
  }
  if(f.sprint>t)f.speed=1.35
  const cost=k.meal;k.meal=0
  if(!(r.stormLeft>0)&&(cost===5||cost===10)&&(r.pantry||0)>=cost){
   r.feast=cost===10
   r.pantry-=cost;r.stormLeft=r.feast?8:4;f.strike=0
   heal(r,r.feast?2:1);tell(s,r.feast?"NAWAŁNICA • +2 ♥":"ROSÓŁ Z PIORUNAMI • +1 ♥")
  }
  if(r.stormLeft>0){
   r.stormLeft=Math.max(0,r.stormLeft-dt)
   f.free=true;f.rate=r.feast?2.5:2;f.speed=1.35
   if(t>=(f.strike||0)){
    f.strike=t+(r.feast?.32:.5)
    for(const a of near(s,p).sort((a,b)=>b.hp-a.hp).slice(0,r.feast?8:4)){
     zap(s,{x:a.x-50,y:a.y-260},a,(r.feast?62:40)*U.power(r)*(1+.25*(r.stormLevel||0)))
     f.blast={x:a.x,y:a.y,end:t+.35}
    }
   }
  }
  f.label=(r.stormLeft>0?"⚡ "+Math.ceil(r.stormLeft)+" s • ":"")+"🥕 "+(r.pantry||0)
 }
 function tick(s,dt,k){
  const {flock:f,p,t,r}=s
  if(!f)return
  const id=r.bird,force=U.power(r),moving=Math.hypot(p.vx,p.vy)
  f.speed=f.rate=f.damage=1;f.free=false;f.pierce=f.crit=0
  if(id===8||id===10){
   const still=moving<4&&s.boost<=0&&!k.x&&!k.y&&!k.dash
   f.still=still&&(id===10||s.enemies.some(a=>!a.dead))?(f.still||0)+dt:0
   if(id===10){
    f.organ=f.still>=2
    if(f.organ&&t>=(f.pipe||0)){ammo(s,3);f.pipe=t+.35}
   }else{
    if(f.still>=1.5){
     const prev=f.copy||0
     f.copy=Math.min(100,prev+dt*(10+5*r.semester))
     if(prev<100&&f.copy===100){r.max++;heal(r);tell(s,"Spisano 100% • +1 maks. ♥")}
    }
    if(!still&&f.copy){
     f.copyBonus=Math.floor(f.copy)*(r.semester===1?1:2*r.semester)/100;f.copyEnd=t+10;f.copy=0
    }
   }
  }
  const beat=interval=>{if(t<f.beat)return false;f.beat=t+interval;return true}
  const chain=(n,dmg,origin=p)=>{
   let from=origin
   for(const a of near(s,origin).slice(0,n)){zap(s,from,a,force*dmg);from=a}
  }
  const repel=(radius,amount)=>{for(const a of s.enemies)if(D(a,p)<radius)push(s,a,p,amount)}
  const clear=radius=>{s.bullets=s.bullets.filter(b=>D(b,p)>radius)}
  for(let i=f.prizes.length-1;i>=0;i--){
   const a=f.prizes[i]
   if(t>a.end)f.prizes.splice(i,1)
   else if(D(a,p)<46){f.prizes.splice(i,1);pickup(s,a)}
  }
  switch(id){
   case 8:
    if(t>f.reset)f.stacks=0
    f.rate+=f.stacks*.03
    if(t<f.until){f.free=true;f.speed=1.25}
    else if(f.until&&t<f.until+2)f.rate*=.65
    f.label=f.free?"Szał • ∞":"Seria "+f.stacks+"/15"
    if(f.copy)f.label="Spisywanie z neta "+Math.floor(f.copy)+"%"
    else if(f.copyEnd>t)f.label="+"+Math.round(100*f.copyBonus)+"% • "+Math.ceil(f.copyEnd-t)+" s"
    break
   case 9:
    if(r.pet)pet(s,k,dt)
    if(f.parcel){
     if(t>=f.parcel.end){pulse(s,f.parcel,165,55*force);delete f.parcel}
     else for(const a of s.enemies)if(D(a,f.parcel)<225)push(s,a,f.parcel,-Math.min(D(a,f.parcel),dt*143))
    }
    if(f.job?.toB){
     f.job.deadline??=t+5
     if(t>=f.job.deadline){delete f.job;r.mailReady=r.seconds+12;tell(s,"Czas minął • zwrot do nadawcy")}
    }
    if(!f.job&&r.seconds>=(r.mailReady||0)){
     const left=p.x>s.width/2
     f.job={x:left?110:s.width-110,y:115+rand(s.height-210),toB:false}
    }
    if(f.job&&D(p,f.job)<45){
     if(!f.job.toB){
      const dx=s.width>800?570:580
      f.job={x:f.job.x+(f.job.x<s.width/2?dx:-dx),y:clamp(f.job.y+rand(321)-160,100,s.height-100),toB:true,deadline:t+5}
      r.mailReady=r.seconds+17
      tell(s,"Paczka odebrana • leć do B")
     }else{
      const before=r.cash;credit(r,45);tell(s,"Doręczono! +"+(r.cash-before)+" ECTS")
      delete f.job;r.mailReady=r.seconds+12
     }
    }
    f.label=f.job?(f.job.toB?"B • "+(f.job.deadline-t).toFixed(1)+" s":"A • odbierz"):"Trasa za "+Math.ceil(r.mailReady-r.seconds)+" s"
    break
   case 10:
    f.distance=Math.min(4400,(f.distance||0)+moving*dt)
    f.damage+=f.distance/11000
    if(beat(12)){f.waves=3;f.next=t}
    if(f.waves&&t>=f.next){
     if(f.waves===3)repel(245,82)
     if(f.waves===2)pulse(s,p,245,39*force)
     if(f.waves===1)clear(245)
     s.fx.push({x:p.x,y:p.y,end:t+.32,rad:245})
     f.waves--;f.next=t+.45
    }
    f.notes=f.notes?.filter(a=>a.end>t)
    if(t>=(f.drain||0)){
     f.drain=t+1.35
     const e=near(s,p)[0]
     if(e&&D(p,e)<e.rad+320){
      zap(s,p,e,7*force);ammo(s,3)
      if(e.boss>=0)r.chord=Math.min(30,(r.chord||0)+1)
     }
    }
    if(t<f.until&&t>=f.hymn){
     f.hymn=t+.42;chain(6,23)
     for(const e of near(s,p))if(e.boss<0)e.stun=t+.48
    }
    f.label=f.organ?"♫ Organy • spowolnienie":r.chord===30?"Unik • REQUIEM":"Dusze "+(r.chord||0)+"/30"
    break
   case 11:
    storm(s,dt,k)
    break
   case 12:
    if(f.solo&&t>=f.until){
     const fee=5+3*r.semester;credit(r,fee);tell(s,"Honorarium • "+fee+" ECTS")
    }
    if(f.solo&&t>=f.until&&r.semester>=4&&rand(4)===0){
     f.until=t+8;f.next=t+11;r.shows=(r.shows||0)+1;tell(s,"Show must go on!")
    }
    if(f.charge>=100&&t>=f.next){r.shows=(r.shows||0)+1;f.charge=0;f.until=t+8;f.next=t+11;f.beat=t;f.solo=true;tell(s,"Solo gitarowe!")}
    if(t<f.until){
     if(t>=(f.refill||0)){ammo(s,3);f.refill=t+.4}
     f.speed=1.6;f.damage=1.6
     const n=f.crowd=s.enemies.filter(e=>!e.dead).length
     f.rate=1.6+Math.min(16,n)*.045;f.pierce=1
     if(beat(1)){
      pulse(s,p,155+Math.min(120,n*7),(15+Math.min(20,n)*2)*force)
      const grade=Math.min(4,r.semester-1)
      for(let j=0;j<[3,3,2,2,1][grade]&&s.enemies.length<40;j++){
       if(grade===4&&s.enemies.filter(e=>e.fan&&!e.dead).length>=4)break
       const x=p.x<s.width/2?s.width-36:36
       const fan=s.add(x,80+rand(s.height-150),[1,4,3,2,15][grade],[10,22,55,110,650][grade],grade===4?32:15);fan.fan=true
      }
     }
    }
    else if(f.solo){f.solo=false;pulse(s,p,260,55*force)}
    if(t>=f.until&&t<f.next)f.damage=.75
    f.label=f.solo?"SOLO ♫ • tłum "+f.crowd:"Koncert "+f.charge+"%"
    break
   case 13:
    algebra(s,dt)
    f.label=(f.critical?"KRYT! ":s.guardUp?"Garda ":"")+"🍞 "+(r.breadCount||0)+" • "+((s.punches||0)%3+1)+"/3"
    break
   case 14:
    if(t>=f.next)f.charge=Math.min(100,f.charge+moving*dt/22.8)
    if(f.charge>=100){f.charge=0;f.until=t+7;f.next=t+10;tell(s,"TURBO!")}
    if(t<f.until){
     const tune=r.tuning??Math.max(0,r.semester-1)
     s.inv=Math.max(s.inv,.05)
     f.speed=1.45+.1*tune;f.rate=1.4;f.damage=1+.15*tune
     if(beat(.035)){
      const last=s.zones.at(-1)
      s.zones.push({x:p.x,y:p.y,x0:last?.kind==="exhaust"?last.x:p.x,y0:last?.kind==="exhaust"?last.y:p.y,kind:"exhaust",end:t+3.2,power:force*(9+2*tune)})
     }
    }else if(t<f.next)f.speed=.75
    if(t>=(f.smog||0)){
     f.smog=t+.28
     for(const a of near(s,p)){
      const z=s.zones.find(v=>v.kind==="exhaust"&&D(a,v)<a.rad+38)
      if(z)hit(s,a,z.power)
     }
    }
    if(f.shark>t)f.damage*=1.2
    f.label=t<f.until?"Turbo +"+(r.tuning??r.semester-1):t<f.next?"CHECK ENGINE":"Obroty "+Math.floor(f.charge)+"%"
    break
   case 15:tablet(s,k);break
   case 16:{
    if(f.broadcast>t&&!f.rewarded){
     f.stand=inside(f.dolls,p)&&moving<5&&!k.x&&!k.y&&s.boost<=0?(f.stand||0)+dt:0
     if(f.stand>=3){r.max++;heal(r);f.rewarded=true;tell(s,"NASZE zdrowie • +1 maks. ♥")}
    }
    if(f.broadcast>t&&t>=f.spark){
     f.spark=t+.22
     for(const e of near(s,p))if(inside(f.dolls,e))zap(s,f.dolls[rand(4)],e,force*36)
    }else if(f.broadcast<=t){delete f.dolls;delete f.broadcast}
    while(f.echo.length&&t>=f.echo[0].at){
     const b=f.echo.shift().data
     if(s.shots.length<200)s.shots.push({...b,x:p.x,y:p.y,main:false,ghost:true,dmg:b.dmg*.7,hit:new Set()})
    }
    if(!f.letter&&t>=14&&r.letter!==r.semester){
     f.letter=true
     if(rand(4)===0){drop(s,p,"G");f.prizes.at(-1).x=clamp(p.x+100,35,s.width-35);r.letter=r.semester}
    }
    const titles=["Matrioszka","Generał Mróz","Hardbass","W Rosji to pocisk…","NASZA amunicja","Łada na pych"]
    if(t>=f.next){
     f.film=f.film==null?rand(6):(f.film+1+rand(5))%6
     f.intro=t+1.5;f.until=t+8.5;f.next=t+20;f.beat=f.intro;f.verse=0
     tell(s,["W środku jest jeszcze jedna!","Zima znów zaskoczyła sesję.","Bas aż trzęsie dziekanatem!","W Rosji to pociski uciekają przed tobą.","Twoja amunicja? NASZA amunicja.","Nie odpala? Pchamy!"][f.film])
    }
    const all=f.all>t,show=t>=f.intro&&t<f.until
    if(t<f.intro&&!all)f.rate=.5
    if(show||all){
     const on=i=>all||f.film===i
     if(on(2))f.rate=1.65
     if(on(4))f.free=true
     if(beat(.6)){
      f.verse=(f.verse||0)+1
      if(on(0)){
       const size=3-(f.verse-1)%3
       scatter(s,p,size*4,5*size*force)
       pulse(s,p,52*size,6*size*force)
      }
      if(on(1)){
       for(const a of s.enemies)if(D(p,a)<290){a.slow=t+.85;if(a.boss<0)a.stun=t+.22}
       chain(2,7)
      }
      if(on(2))pulse(s,p,110,9*force)
      if(on(3)){
       const shots=s.bullets.filter(b=>D(p,b)<200).slice(0,8)
       for(const b of shots){
        fragment(s,b,Math.atan2(-b.vy,-b.vx),13*force);b.life=0
       }
       s.bullets=s.bullets.filter(b=>b.life>0)
      }
      if(on(4))ammo(s,1)
      if(on(5)&&f.verse%3===1)f.lada={x:0,y:p.y,seen:[]}
     }
    }
    if(f.lada){
     const car=f.lada
     car.x+=dt*670
     for(const a of s.enemies)if(live(s,a)&&!car.seen.includes(a.id)&&D(a,car)<a.rad+32){
      car.seen.push(a.id);push(s,a,car,55);hit(s,a,42*force)
     }
     if(car.x>s.width)delete f.lada
    }
    f.label=f.broadcast>t?(f.rewarded?"♥ zdobyte":"Postój "+(f.stand||0).toFixed(1)+"/3 s"):f.radioReady>t?"Radio "+Math.ceil(f.radioReady-t)+" s":f.dolls?.length?"Matrioszki "+f.dolls.length+"/4":all?"Wszystkie memy":t<f.intro?"Lektor…":show?titles[f.film]:"Audycja za "+Math.ceil(f.next-t)+" s"
    break
   }
   case 17:{
    if(f.twins>t)f.free=true
    if(r.yearXP>=2005){
     r.yearXP-=2005;r.years=(r.years||0)+1;heal(r,r.max);ammo(s,s.maxAmmo)
     s.bullets=[];f.year=t+1.6;pulse(s,p,1800,300*force);tell(s,"Rocznik 2005 • +5% obrażeń")
    }
    if(r.confusion>=100&&!(f.until>t)){
     r.confusion-=100;f.glitch=rand(6);f.until=t+2
     let msg=["Pomyliłem salę","Dzisiaj były zajęcia?!","To nie mój rok","A to tak można?","Nie wiem, ale działa","Gdzie ja jestem?"][f.glitch]
     if(f.glitch===0)f.mutiny=t+6
     if(f.glitch===1)f.timeStop=t+5
     if(f.glitch===2){for(const b of s.bullets)fragment(s,b,Math.atan2(-b.vy,-b.vx),13*force);s.bullets=[]}
     if(f.glitch===3)f.triple=t+8
     if(f.glitch===4){
      const pool=U.eligible(r).filter(i=>r.perks[i])
      if(pool.length){const i=pool[rand(pool.length)];U.upgrade(r,i);msg+=" • "+U.rows[i][1];s.maxAmmo=U.ammo(r);if(i===4)s.shield++}
      else{f.triple=t+8;msg+=" • ×3"}
     }
     if(f.glitch===5){
      pulse(s,p,200,60*force)
      const spots=Array.from({length:10},()=>({x:rand(s.width-180)+90,y:rand(s.height-220)+110}))
      const safe=a=>Math.min(500,...s.enemies.map(e=>D(e,a)),...s.bullets.map(e=>D(e,a)))
      Object.assign(p,spots.sort((a,b)=>safe(b)-safe(a))[0]);s.inv=Math.max(s.inv,1)
     }
     tell(s,msg)
    }
    if(f.mutiny>t&&t>=f.next){
     f.next=t+.6
     const team=near(s,p)
     for(const a of team.slice(0,12)){
      const e=team.find(b=>b!==a)
      if(e&&!e.dead){a.next=t+.7;zap(s,a,e,16*force)}
     }
    }
    f.label=f.twins>t?"TRZECH NAS • ∞":"Chaos "+Math.min(100,r.confusion||0)+"% • "+(r.yearXP||0)+"/2005"
    break
   }
   case 18:workshop(s,dt);break
   case 19:{
    plumage(s,dt);f.soot??=[];f.clean??=0
    f.soot=f.soot.filter(a=>a.end>t).slice(-3)
    if(t>=(f.smokeAt??5)){
     f.smokeAt=t+9
     const angle=rand(360)*Math.PI/180
     soot(s,{x:p.x+115*Math.cos(angle),y:p.y+115*Math.sin(angle)})
    }
    const diving=f.dive&&k.dashHeld&&t<f.dive
    if(f.dive){
     if(diving){f.silence=t+.03;s.inv=Math.max(.16,s.inv);f.speed=1.25}
     else{delete f.dive;pulse(s,p,150,28*force);repel(155,76);clear(155)}
     rinse(s,diving?58:150)
    }else if(f.soot.some(a=>D(p,a)<32))f.speed=.75
    if(f.rush>t){f.rate=1.5;f.free=true}
    f.label=f.free?"Płukanie • "+Math.ceil(f.rush-t)+" s":"Kałuże "+f.clean+"/3"
    break
   }
   case 20:
    if(t>=f.next){
     const options=r.won.filter(i=>i!==f.mask)
     f.mask=options.length?options[rand(options.length)]:(r.won[0]??6)
     f.until=t+7;f.next=t+Math.max(7,17-2*r.semester);f.beat=t;f.rush=t+1.5
    }
    f.label=t<f.until?"Maska • "+(foes[f.mask]||"Kreda"):"Zmiana za "+Math.ceil(f.next-t)+" s"
    if(f.rush>t){f.speed=1.45;f.rate=1.6}
    f.wind=[]
    if(t<f.until&&f.mask===0){
     for(const d of [-1,1]){
      const v={x:p.x+d*103*Math.cos(t*3),y:p.y+d*103*Math.sin(t*3)}
      f.wind.push(v)
      s.shots=s.shots.filter(b=>D(b,v)>58);s.bullets=s.bullets.filter(b=>D(b,v)>58)
     }
     f.speed=1.45
    }
    if(t<f.until&&f.mask===5)for(const e of near(s,p)){
     if(D(e,p)<=160+e.rad&&Math.abs((e.x-p.x)*Math.sin(t*4)-(e.y-p.y)*Math.cos(t*4))<=e.rad+4)e.stun=t+.65
    }
    if(t<f.until&&beat(.72)){
     const target=near(s,p)[0]
     switch(f.mask){
      case 0:for(const a of s.enemies)if(D(p,a)<250)push(s,a,p,-45);pulse(s,p,180,21*force);break
      case 1:chain(5,12);break
      case 2:scatter(s,p,14,18*force);pulse(s,p,130,17*force);break
      case 3:if(target){chain(1,20,{x:target.x,y:0});pulse(s,target,95,24*force)}break
      case 4:for(const e of near(s,p).slice(0,3))pulse(s,e,67,13*force);break
      case 5:for(const e of near(s,p))if(e.stun>t)zap(s,p,e,force*36);break
      default:if(target)fragment(s,p,Math.atan2(target.y-p.y,target.x-p.x),12*force)
     }
    }
    break
   case 21:
    if(!(f.ride>t)&&r.liftReady>r.seconds){
     delete f.car;f.label="Auto za "+Math.ceil(r.liftReady-r.seconds)+" s";break
    }
    if(!f.car)f.car={x:0,y:p.y,icon:["🚗","🚜","🚛","🚌","🚑"][rand(5)]}
    if(f.car){
     const car=f.car
     car.x=s.width/2+(s.width/2-95)*Math.cos(t*.74)
     car.y=s.height/2+(s.height/2-117)*Math.sin(t*.74)
     if(D(car,p)<45&&!(f.ride>t)&&!(r.liftReady>r.seconds)){f.ride=t+5;r.liftReady=r.seconds+30;tell(s,"Podwózka • 5 s bez limitu!")}
     if(D(car,p)<60&&!car.used){
      car.used=true
      if(car.icon==="🚑")heal(r)
      if(car.icon==="🚌")ammo(s,20)
     }
     if(f.ride>t){f.free=true;p.x=car.x;p.y=car.y;if(t>=f.next){chain(1,14);f.next=t+.22}}
     for(const e of s.enemies)if(!e.dead&&D(e,car)<45&&!(e.bump>t)){hit(s,e,45*force);e.bump=t+.65}

    }
    f.label=f.free?"∞ • "+Math.ceil(f.ride-t)+" s":"Szczyty "+r.bosses+" • +"+5*r.bosses+"%"
  }
 }
 return {start,tick,dash,kill,rescue,shoot}
}
