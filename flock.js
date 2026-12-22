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
  if(r.bird===17)s.flock.memory=0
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
   case 11:if(rand(100)<24)drop(s,a,"🥕");break
   case 12:if(a.boss>=0)r.encore=true;break
   case 14:if(a.boss===5)r.tuning=(r.tuning??r.semester-1)+1;if(rand(100)<12)drop(s,a,["🐟","🐠","🐡","🦈"][rand(4)]);break
   case 17:
    if(r.total===2005){
     heal(r,r.max);ammo(s,s.maxAmmo)
     for(const e of s.enemies)if(e.boss<0&&e.k!==9)e.dead=true
     tell(s,"Rocznik 2005 • przywrócono system!")
    }break
   case 19:
    if(a.peacock){
     const again=r.peacockSeen||r.peacock
     r.peacockSeen=true;r.peacock=true
     f.allyBird={x:a.x,y:a.y,next:t+.3}
     if(again&&r.mode!==3){
      r.max++;heal(r);tell(s,"Paw nawrócony • +1 maks. ♥")
     }else tell(s,"Paw nawrócony • walczy po twojej stronie")
    }else if(++f.kills%8===0)soot(s,a)
    break
   case 20:if(a.boss>=0)tell(s,"Nowa maska • "+foes[a.boss]);break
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
  f.broadcast=t+6;f.radioReady=t+18;f.spark=t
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
  if(r.bird===9)f.parcel={x:p.x,y:p.y,end:t+2}
  if(r.bird===14&&f.until>t)for(const e of s.enemies)if(D(e,p)<125)push(s,e,p,90)
  if(r.bird===10&&r.chord>=30){
   r.chord=0;f.until=t+4;f.hymn=t;s.bullets=[];tell(s,"REQUIEM • chór dusz")
  }
  if(r.bird===13)f.critical=true
  if(r.bird===15){f.glide=t+.21;f.silence=t+.6}
  if(r.bird===16)broadcast(s)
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
    if(r.ingredients%25===0&&r.mode!==3){r.max++;heal(r);tell(s,"25 składników • +1 maks. ♥")}
    break
   case "🐟":credit(r,3);tell(s,"Dorsz • +3 ECTS");break
   case "🐠":credit(r,5);tell(s,"Łosoś • +5 ECTS");break
   case "🐡":pulse(s,p,175,46*U.power(r));break
   case "🦈":f.shark=t+10;tell(s,"Rekin • +20% siły");break
   case "G":f.all=t+6;tell(s,"Wszystkie memy naraz!");break
  }
 }
 function charm(s){
  const {t,p,flock:f}=s
  f.charm=t+5
  for(const a of s.enemies){
   if(a.boss>=0)a.next+=2
   else if(a.k!==9)a.friend=t+5
  }
  s.bullets=s.bullets.filter(b=>D(p,b)>245)
  s.fx.push({x:p.x,y:p.y,end:t+.32,rad:245})
  tell(s,"Urok osobisty ♥")
 }
 function dinner(s,dt,k){
  const {p,r,flock:f,t}=s
  const strongest=()=>s.enemies.reduce((a,e)=>!e.dead&&!e.hack&&(!a||e.hp>a.hp)?e:a,null)
  if(k.dish&&!f.carrot){
   const e=strongest()
   if(!e||!r.pantry)tell(s,e?"Zbierz składniki!":"Brak celu")
   else{
    f.carrot={x:p.x,y:p.y,id:e.id,n:r.pantry,angle:0}
    r.pantry=0
   }
  }
  k.dish=false
  const a=f.carrot
  if(!a)return
  const e=s.enemies.find(v=>v.id===a.id&&!v.dead&&!v.hack)||strongest()
  if(!e){r.pantry+=a.n;delete f.carrot;return}
  a.id=e.id;a.angle=Math.atan2(e.y-a.y,e.x-a.x)
  const d=D(a,e),step=780*dt
  if(d>step+e.rad){
   a.x+=step*Math.cos(a.angle);a.y+=step*Math.sin(a.angle);return
  }
  delete f.carrot
  f.blast={x:e.x,y:e.y,end:t+.55}
  const damage=U.power(r)*(45*a.n+2.5*a.n*a.n)
  for(const v of s.enemies.slice())if(D(v,e)<180+v.rad)hit(s,v,damage,false,true)
  tell(s,"Popisowe danie ×"+a.n)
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
   if(r.mode!==3){
    r.mathGain=(r.mathGain||0)+1;r.max++
    if(r.hp>0)heal(r)
   }
   tell(s,"Dobrze! • "+q.value+(r.mode===3?"":" • +1 maks. ♥"))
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
 function tick(s,dt,k){
  const {flock:f,p,t,r}=s
  if(!f)return
  const id=r.bird,force=U.power(r),moving=Math.hypot(p.vx,p.vy)
  f.speed=f.rate=f.damage=1;f.free=false;f.pierce=f.crit=0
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
    break
   case 9:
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
    f.label=r.chord===30?"Unik • REQUIEM":"Dusze "+(r.chord||0)+"/30"
    break
   case 11:
    dinner(s,dt,k)
    if(f.sprint>t){f.speed=1.38;f.rate=1.5}
    f.label="🥕 "+(r.pantry||0)+(r.mode===3?"":" • ♥ "+((r.ingredients||0)%25)+"/25")
    break
   case 12:
    if(f.charge>=100&&t>=f.next){f.charge=0;f.until=t+8;f.next=t+11;f.beat=t;f.solo=true;tell(s,"Solo gitarowe!")}
    if(t<f.until){
     const n=f.crowd=s.enemies.filter(e=>!e.dead).length
     f.rate=1.6+Math.min(16,n)*.045;f.pierce=1
     if(beat(1)){
      pulse(s,p,155+Math.min(120,n*7),(15+Math.min(20,n)*2)*force)
      for(let j=0;j<3&&s.enemies.length<40;j++){
       const x=p.x<s.width/2?s.width-36:36
       const fan=s.add(x,80+rand(s.height-150),1,10,14);fan.fan=true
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
     if(beat(.23))s.zones.push({x:p.x,y:p.y,kind:"smoke",end:t+1.4,fire:t,power:force*(9+2*tune)})
    }else if(t<f.next)f.speed=.75
    if(f.shark>t)f.damage*=1.2
    f.label=t<f.until?"Turbo +"+(r.tuning??r.semester-1):t<f.next?"CHECK ENGINE":"Obroty "+Math.floor(f.charge)+"%"
    break
   case 15:{
    f.color=Math.floor(t/12)%6;r.goldNails=f.color===4
    if(f.color===0)f.damage=1.3
    if(f.color===1)f.rate=1.25
    if(f.color===2)f.speed=1.25
    if(f.color===3)f.crit=.15
    if(f.color===5)f.pierce=1
    if(beat(18))charm(s)
    if(t>=(f.tablet||30)){
     f.tablet=t+30;f.game=rand(6);f.until=t+8
     if(f.game===2)for(const d of [-1,1])s.items.push({x:p.x+d*40,y:p.y,life:8,k:"bread"})
     if(f.game===3)credit(r,15)
     if(f.game===5)charm(s)
     tell(s,"Tablet • "+["Cukierki","Klocki","Farma","Diamenty","Wieżyczki","Ubieranki"][f.game])
    }
    if(t<f.until&&f.game===1)clear(77)
    if(t<f.until&&f.game===4&&t>=f.next){chain(2,12);f.next=t+.48}
    if(f.charm>t&&t>=(f.ally||0)){
     f.ally=t+.75
     const enemy=near(s,p).find(e=>!(e.friend>t))
     if(enemy)for(const a of s.enemies.filter(e=>e.friend>t).slice(0,5))zap(s,a,enemy,force*7)
    }
    f.label=["Siła","Tempo","Prędkość","Krytyki","ECTS","Przebicie"][f.color]+" ♥"
    break
   }
   case 16:{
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
    f.label=f.broadcast>t?"Prąd "+Math.ceil(f.broadcast-t)+" s":f.radioReady>t?"Radio "+Math.ceil(f.radioReady-t)+" s":f.dolls?.length?"Matrioszki "+f.dolls.length+"/4":all?"Wszystkie memy":t<f.intro?"Lektor…":show?titles[f.film]:"Audycja za "+Math.ceil(f.next-t)+" s"
    break
   }
   case 17:
    if(beat(18)){
     f.glitch=rand(6);f.until=t+6
     if(f.glitch===0){
      for(const a of s.enemies)if(a.past&&a.boss<0)Object.assign(a,a.past)
      for(const b of s.bullets){b.x-=b.vx*.6;b.y-=b.vy*.6}
     }
     if(f.glitch===1){
      pulse(s,p,183,45*force)
      const spots=Array.from({length:10},()=>({x:rand(s.width-180)+90,y:rand(s.height-220)+110}))
      const safe=a=>Math.min(500,...s.enemies.map(e=>D(e,a)),...s.bullets.map(e=>D(e,a)))
      Object.assign(p,spots.sort((a,b)=>safe(b)-safe(a))[0]);s.inv=Math.max(s.inv,1)
     }
     if(f.glitch===2){for(const b of s.bullets.slice(0,40))fragment(s,b,Math.atan2(-b.vy,-b.vx),8*force);s.bullets=[]}
     if(f.glitch===5){for(const a of s.enemies)a.stun=t+4;clear(150)}
     tell(s,["Rok 2005","Gdzie ja jestem?","Odwrotna logika","To ja?","Co się dzieje?","Pomyłka terminu"][f.glitch])
    }
    if(t>=f.memory){
     f.memory=t+2
     for(const a of s.enemies)a.past={x:a.x,y:a.y}
    }
    if(t<f.until&&t>=f.next){
     if(f.glitch===3)for(const d of [-1,0,1])chain(1,7,{x:p.x+d*62,y:p.y+45})
     if(f.glitch===4)for(const a of near(s,p).slice(0,5))zap(s,a,near(s,a)[1],force*8)
     f.next=t+.45
    }
    f.label="Anomalia "+Math.ceil(f.beat-t)+" s"
    break
   case 18:
    if(t>=f.next){f.next=t+22;f.until=t+17;f.build=t+2;f.machine=rand(6);f.base={x:p.x,y:p.y}}
    f.label=t<f.build?"Projekt…":t<f.until?["Wieżyczka","Cewka","Generator","Piekarnia","Dron","Kruszarka"][f.machine]:"Biuro projektowe"
    if(t>=f.build&&t<f.until){
     if(f.machine===2)s.bullets=s.bullets.filter(b=>D(f.base,b)>125)
     if(beat(f.machine===3?4:.6)){
      if(f.machine===0)chain(1,18,f.base)
      if(f.machine===1)chain(4,8,f.base)
      if(f.machine===3)s.items.push({...f.base,k:"bread",life:12})
      if(f.machine===4)for(const a of near(s,f.base).slice(0,4))a.marked=t+2
      if(f.machine===5){
       for(const a of s.enemies)if(D(a,f.base)<230)push(s,a,f.base,-44)
       pulse(s,f.base,110,24*force)
      }
     }
    }
    break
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
     f.mask=r.won.length?r.won[rand(r.won.length)]:6;f.until=t+7;f.next=t+18
    }
    f.label=t<f.until?"Maska • "+(foes[f.mask]||"Kreda"):"Zmiana za "+Math.ceil(f.next-t)+" s"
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
