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
  s.flock.beat=({9:25,10:12,13:20,15:18,17:18,21:25})[r.bird]||0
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
   case 11:if(rand(100)<15)drop(s,a,"🥕");break
   case 12:if(a.boss>=0)r.encore=true;break
   case 14:if(rand(100)<12)drop(s,a,["🐟","🐠","🐡","🦈"][rand(4)]);break
   case 17:
    if(r.total===2005){
     heal(r,r.max);ammo(s,s.maxAmmo)
     for(const e of s.enemies)if(e.boss<0&&e.k!==9)e.dead=true
     tell(s,"Rocznik 2005 • przywrócono system!")
    }break
   case 19:
    if(++f.kills%3===0)soot(s,a)
    break
   case 20:if(a.boss>=0)tell(s,"Nowa maska • "+foes[a.boss]);break
  }
 }
 function rescue(s){
  const {r}=s
  if(r.hp||r.mode===3)return
  if(r.bird===13&&!r.attendance){
   r.attendance=true
   if(rand(2))return
   tell(s,"Brak obecności • brak skreślenia!")
  }else if([18,21].includes(r.bird)&&r.rescue!==r.semester){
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
  if(pool.length>=9)pool.shift()
  pool.push({x:clamp(a.x,50,s.width-50),y:clamp(a.y,85,s.height-85),end:s.t+16})
 }
 function rinse(s,radius){
  const {p,t,flock:f}=s
  f.clean??=0
  f.soot=(f.soot||[]).filter(a=>{
   if(D(p,a)>radius)return true
   s.fx.push({x:a.x,y:a.y,end:t+.32,rad:65})
   ammo(s,4)
   if(++f.clean===3){f.clean=0;f.rush=t+6;tell(s,"Basen czysty! • +50% tempa i ∞")}
   return false
  })
 }
 function dash(s){
  const {r,p,t,flock:f}=s
  if(!f)return
  if(r.bird===9)f.parcel={x:p.x,y:p.y,end:t+2}
  if(r.bird===14&&f.until>t)for(const e of s.enemies)if(D(e,p)<125)push(s,e,p,90)
  if(r.bird===15)f.silence=t+.6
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
  const ride=f.car&&D(f.car,p)<250
  const anchor=ride?f.car:targets[0]
  const x=anchor?.x??clamp(p.x+dx*1600,25,s.width-25)
  const y=anchor?.y??clamp(p.y+dy*1600,60,s.height-52)
  f.rope={x:p.x,y:p.y,toX:x,toY:y,end:t+.32}
  if(ride)f.ride=t+2
  const power=U.power(r)*(1+.05*r.won.length)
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
    if(++f.ingredients<5)return
    f.ingredients=0;f.meal=rand(5);f.until=t+12
    if(f.meal===0)heal(r)
    if(f.meal===4)ammo(s,s.maxAmmo)
    tell(s,["Rosół • +1 ♥","Pierogi • +40% siły","Ostra zupa • ogień","Sernik • podwójne XP","Kanapka • pełny magazynek"][f.meal])
    for(const e of near(s,p).slice(0,3))zap(s,{x:e.x,y:e.y-150},e,42*U.power(r))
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
    if(beat(25)){
     const gift=rand(4)
     if(gift===0)ammo(s,20)
     if(gift===1)credit(r,6)
     if(gift===2)heal(r)
     if(gift===3)f.until=t+9
     tell(s,["Przesyłka • amunicja","Przesyłka • ECTS","Przesyłka • leczenie","Przesyłka • siła"][gift])
    }
    if(t<f.until)f.damage=1.35
    f.label="Paczka "+Math.ceil(f.beat-t)+" s"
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
    f.label="Organy • +"+Math.floor(f.distance/110)+"%"
    break
   case 11:
    if(f.until>t&&f.meal===1)f.damage=1.4
    f.label="Składniki "+f.ingredients+"/5"
    break
   case 12:
    if(f.charge>=100&&t>=f.next){f.charge=0;f.until=t+8;f.next=t+11;f.beat=t;f.solo=true;tell(s,"Solo gitarowe!")}
    if(t<f.until){f.rate=1.6;f.pierce=1;if(beat(1))pulse(s,p,155,15*force)}
    else if(f.solo){f.solo=false;pulse(s,p,260,55*force)}
    if(t>=f.until&&t<f.next)f.damage=.75
    f.label=f.solo?"SOLO ♫":"Koncert "+f.charge+"%"
    break
   case 13:
    if(beat(20)){f.until=t+3;f.bench={x:p.x,y:p.y};tell(s,"NIE OPA")}
    if(t<f.until){s.inv=Math.max(.12,s.inv);f.label="Nieobecność"}
    else{
     if(t<f.until+8&&f.until){f.damage=1.5;f.rate=1.3}
     f.label="Masa +"+5*Math.min(10,Math.floor((r.breadCount||0)/5))+"%"
    }
    break
   case 14:
    if(t>=f.next)f.charge=Math.min(100,f.charge+moving*dt/19)
    if(f.charge>=100){f.charge=0;f.until=t+7;f.next=t+10;tell(s,"TURBO!")}
    if(t<f.until){
     f.speed=1.45;f.rate=1.4
     if(beat(.23))s.zones.push({x:p.x,y:p.y,kind:"smoke",end:t+1.4,fire:t,power:force*3})
    }else if(t<f.next)f.speed=.75
    if(f.shark>t)f.damage=1.2
    f.label=t<f.until?"Turbo":t<f.next?"CHECK ENGINE":"Obroty "+Math.floor(f.charge)+"%"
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
    while(f.echo.length&&t>=f.echo[0].at){
     const b=f.echo.shift().data
     if(s.shots.length<200)s.shots.push({...b,x:p.x,y:p.y,main:false,ghost:true,dmg:b.dmg*.7,hit:new Set()})
    }
    if(!f.letter&&t>=14&&r.letter!==r.semester){
     f.letter=true
     if(rand(4)===0){drop(s,p,"G");f.prizes.at(-1).x=clamp(p.x+100,35,s.width-35);r.letter=r.semester}
    }
    const titles=["Matrioszka","Generał Mróz","Hardbass","W Rosji to pocisk…","Nasza amunicja","Łada na pych"]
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
    f.label=all?"Wszystkie memy":t<f.intro?"Lektor…":show?titles[f.film]:"Audycja za "+Math.ceil(f.next-t)+" s"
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
    f.soot??=[];f.clean??=0
    f.soot=f.soot.filter(a=>a.end>t)
    if(t>=(f.smokeAt??2)){
     f.smokeAt=t+5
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
    f.label=f.free?"Płukanie • "+Math.ceil(f.rush-t)+" s":"Zmyte plamy "+f.clean+"/3"
    break
   }
   case 20:
    if(t>=f.next){
     f.mask=r.won.length?r.won[rand(r.won.length)]:6;f.until=t+7;f.next=t+18
    }
    f.label=t<f.until?"Maska • "+(foes[f.mask]||"Kreda"):"Zmiana za "+Math.ceil(f.next-t)+" s"
    if(t<f.until&&beat(.72)){
     const target=near(s,p)[0]
     switch(f.mask){
      case 0:for(const a of s.enemies)if(D(p,a)<250)push(s,a,p,-45);pulse(s,p,180,21*force);break
      case 1:chain(5,12);break
      case 2:scatter(s,p,14,18*force);pulse(s,p,130,17*force);break
      case 3:if(target){chain(1,20,{x:target.x,y:0});pulse(s,target,95,24*force)}break
      case 4:for(const e of near(s,p).slice(0,3))pulse(s,e,67,13*force);break
      case 5:for(const e of near(s,p))if(Math.abs((e.x-p.x)*Math.sin(t*4)-(e.y-p.y)*Math.cos(t*4))<72)zap(s,p,e,force*36);break
      default:if(target)fragment(s,p,Math.atan2(target.y-p.y,target.x-p.x),12*force)
     }
    }
    break
   case 21:
    if(beat(25))f.car={x:0,y:p.y,icon:["🚗","🚜","🚛","🚌","🚑"][rand(5)]}
    if(f.car){
     const car=f.car
     car.x+=dt*180
     if(D(car,p)<60&&!car.used){
      car.used=true
      if(car.icon==="🚑")heal(r)
      if(car.icon==="🚌")ammo(s,20)
     }
     if(f.ride>t){p.x=car.x;p.y=car.y;if(t>=f.next){chain(1,14);f.next=t+.22}}
     for(const e of s.enemies)if(!e.dead&&D(e,car)<45&&!(e.bump>t)){hit(s,e,45*force);e.bump=t+.65}
     if(car.x>s.width)delete f.car
    }
    f.label=f.car?"Złap okazję!":"Szczyty "+r.won.length+"/6"
  }
 }
 return {start,tick,dash,kill,rescue,shoot}
}
