// Kampania: simulation uses seconds and a fixed 800 × 500 viewport.
window.Term=(()=>{
 const U=window.Study;
 const weapons=["Pióra kinetyczne","Kondensator","Ekierka","Sprawozdanie","Lutownica","Oscyloskop"];
 const costs=[1,5,4,3,1,2];
 const descriptions=["Seria trzech piór, po 1 jedn.","Przytrzymaj, by wywołać eksplozję • 5 jedn.","Powrót zadaje obrażenia • koszt 4, złapanie zwraca 1","Pięć kartek • największa moc z bliska • 3 jedn.","Krótki płomień podpala grupę • 1 jedn.","Przebija i spowalnia przybory • 2 jedn."];
 const foes=["Skibko","Askirka","Gagan","Łukaszewicz","Angielka","Zięba-Zaręba"];
 const colors=["#54e6b7","#cf91ff","#5aceff","#ff8c67","#f05289"];
 const attacks=["Turbiny i boczny wiatr","Ładunki elektryczne i lokalna osobliwość","Fale i cykl Carnota","Namierzanie i bryły CAD","Kartkówka i latające słowniki"];
 const forms=["Gołąb zwyczajny","Gołąb laboratoryjny","Gołąb elektryczny","Gołąb cybernetyczny","Gołąb termodynamiczny","Gołąb inżynierski","Inżynier Gołąb","Gołąb transcendentalny","Istota wszechpolitechniczna","Zięba-Zaręba"];
 const curses=["Śliska posadzka","Zajęcia w ciemnościach","Podwójne kolokwium","Przeciwnicy w pośpiechu"];
 const classes=["Student pierwszego roku","Sesja","Kampania wrześniowa","Doktorat"];
 const stages=["Ucieczka z wydziału","Operacja Dziekanat","Pierwsze starcie","Drugie starcie","Egzamin","Stratosfera","Wykład Zaręby"];
 const duration=[75,75,60,60,60,60,90];
 const cards=U.rows.map(a=>a[1]);
 const risks=["Juwenalia • ×2 siły, opóźnienie ruchu","Piąta kawa • +70% szybkości, dryf","Ściąga • ∞ amunicji, −1 maks. ♥ i −25% obrażeń broni","Wiedza • dłuższe ostrzeżenia, −20% siły","Kebab • pełne leczenie, większy cel","Stypendium • dwie karty, +30% HP bossów"];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rand=n=>Math.floor(Math.random()*n),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function pick(list,n){let a=list.slice(),out=[];while(a.length&&out.length<n)out.push(a.splice(rand(a.length),1)[0]);return out}
 const form=n=>[1,2,3,4,5,6,7,10,15,20].filter(v=>v<=n).length-1;
 function plan(r){
  const n=r.semester,ids=pick([0,1,2,3,4],5);
  r.groups=n===5?[[ids[0]],[ids[1],ids[2]],[ids[3],ids[4]]]:n===7?[[4],[],[0,1,2,3]]:n>=4?[[ids[0]],[ids[1]],[ids[2],ids[3]]]:ids.slice(0,3).map(i=>[i]);
  r.curse=n>=3?rand(4):-1;r.anomaly=n>=11?(r.curse+1+rand(3))%4:-1;
  r.route=pick([0,1,2,3,4,5,6,7],3);r.adv=0;r.xp=0;r.nextXP=18+7*n;
  r.stageLoss=r.loss;r.eventStage=1+rand(4);r.stage=0;r.beforeLoss=r.loss;r.kills=0;r.tab="ready";
  r.mobCash=0
 }
 function fresh(weapon,mode,variants,bird=0){
  if(!U.birds[bird]||mode===3&&[1,3,5].includes(bird))bird=0
  const hp=[5,3,3,2][mode]+(bird===1?-1:bird===3?2:0);
  const r={bird,weapon,mode,variants,hp,max:hp,level:1,semester:1,bosses:0,ects:0,cash:0,seconds:0,conditions:0,
   doctorV2:true,version:7,perks:Array(U.rows.length).fill(0),risks:[],revive:false,discount:false,loss:0,used:false,won:[],nextXP:16};
  U.migrate(r);plan(r);return r
 }
 const flock=window.makeFlock?.({hit,pulse,fragment,tell,bullet,clamp,D,rand,credit:U.money,foes})
 const available=U.eligible,give=U.upgrade,credit=U.money;
 function risk(r,n){
  r.risks.push(n)
  if(n===2){r.max=Math.max(1,r.max-1);r.hp=Math.min(r.hp,r.max);if(r.live)r.live.ammo=r.live.maxAmmo}
  if(n===4)r.hp=r.max
  if(n===5)U.draw(r,2).forEach(i=>{if(!give(r,i))credit(r,5)})
 }
 function stats(r){
  const n=r.semester,m=[.75,1,1.16,1.24][r.mode]
  return {hp:([1.4,2,3,4.5,6,8,11][n-1]||11+(n-7)*.9)*m,
   boss:([1,1.8,3,4.5,6,8,10][n-1]||10+1.25*(n-7))*m*(r.pen.includes(3)?1.25:1)*(r.risks.includes(5)?1.3:1),
   speed:Math.min(1.7,1+.1*n)*[.72,.82,.92,1.08][r.mode],
   count:[.72,.79,.87,.94][r.mode]*([14,16].includes(r.bird)?1.2:1)*Math.min(3.5,1+.3*n)*(r.pen.includes(2)?1.28:1)}
 }
 function init(r){
  U.migrate(r);const idx=r.stage,world=idx===1,ids=idx===6?[5]:r.groups[idx-2]||[],n=r.semester;
  const s={r,route:r.route||pick([0,1,2,3,4,5,6,7],3),done:0,arcs:[],zones:[],dash2:0,mines:[],trail:[],path:[],orbs:[],t:0,idx,width:world?1440:idx===0?960:800,height:world?900:idx===0?600:500,p:{x:world?720:400,y:world?450:375,vx:0,vy:0},inv:1.75,fire:0,dash:0,boost:0,
    shots:[],enemies:[],bullets:[],marks:[],items:[],fx:[],ammo:U.ammo(r),maxAmmo:U.ammo(r),heat:0,shield:r.bird===11?0:r.perks[4],charge:0,
    ids,scale:stats(r),spawn:0,supply:3,attack:2,hazard:3,helper:0,law:"",freeze:0,msg:"",until:0,wave:0,reason:"",id:0};
  const add=(x,y,k,hp,rad,boss=-1)=>{
   const a={x,y,k,rad,id:++s.id,boss,max:Math.ceil(hp*s.scale.hp),next:1+Math.random()*1.5,phase:1,vx:0,vy:0};a.hp=a.max;s.enemies.push(a);return a
  };
  s.add=add;

  ids.forEach((b,i)=>{
   const multi=ids.length>1,x=multi?(i%2?676:124):400,y=i>1?370:112
   const a=add(x,y,b===5?10:8,1,multi?54:b===5?76:69,b)
   const adapt=1+.09*Math.max(0,Math.log2(U.power(r)*U.rate(r)/U.bonus(r,0)/U.bonus(r,1)))
   const resilience=b===5?1:multi?1.15:1.25
   a.hp=a.max=Math.round([7500,12000,14000,9000,10000,25000][b]*resilience*s.scale.boss*adapt/Math.sqrt(ids.length))
   a.base=x;a.slot=i;a.next=b===5?1:.85;a.guard=b===5?5:0
   if(b===0)for(let j=0;j<3;j++)add(multi?150+j*76:210+j*190,multi?235:225,9,24,24)
  })
  flock?.start(s)
  s.fireForm=r.variants.fire||n>=5;s.absolute=r.variants.absolute||n>=5;
  return s
 }
 function tell(s,msg){s.msg=msg;s.until=s.t+1.6}
 function hurt(s,cause){
  const r=s.r;if(s.inv>0||s.flock?.timeStop>s.t||r.hp<=0||r.bird===14&&s.flock.until>s.t)return;
  if(r.bird===17&&rand(5)===0){r.confusion=(r.confusion||0)+45;s.inv=.65;tell(s,"CO?");return}
  s.inv=[3.75,3.25,2.8,2.1][r.mode]+(s.idx===0&&r.mode<3?.35:0);
  if(r.bird===13&&s.guardUp){s.guardUp=false;s.inv=.85;tell(s,"Garda • blok!");return}
  if(r.bird!==11&&s.brake&&r.perks[60]){s.brake=false;tell(s,"Hamowanie odzyskowe");return}
  if(r.bird!==11&&s.shield){s.shield--;s.protect=s.t+(r.perks[35]?20:30);tell(s,"IMMUNITET");return}
  s.protect=s.t+(r.perks[35]?20:30);s.inv+=.35*r.perks[35];s.slowUntil=r.perks[24]?s.t+2+2*r.perks[24]:0;
  s.recovery=0;s.wound=s.t+.4;r.loss++;r.hp--;if(r.bird===17)r.confusion=(r.confusion||0)+30;s.reason=cause;tell(s,"−1 ♥  "+cause);
  if(r.hp>0){
   const radius=[195,165,140,105][r.mode]
   for(const b of s.bullets)if(D(s.p,b)<radius)b.life=0
   for(const a of s.enemies){
    if(a.boss>=0||a.k===9||a.dead||D(a,s.p)>radius)continue
    const angle=Math.atan2(a.y-s.p.y,a.x-s.p.x)
    a.x=clamp(s.p.x+radius*Math.cos(angle),25,s.width-25)
    a.y=clamp(s.p.y+radius*Math.sin(angle),68,s.height-55)
    a.stun=Math.max(a.stun||0,s.t+.8)
   }
   s.fx.push({x:s.p.x,y:s.p.y,rad:radius,end:s.t+.32})
  }
  if(!r.hp&&r.bird===19&&r.peacock)flock?.rescue(s)
  if(!r.hp&&r.mode!==3){
   if(r.perks[17]&&!r.pop){r.pop=true;r.hp=1;s.inv+=r.perks[17];tell(s,"Poprawka!")}
   else if(r.perks[31]&&!r.seal){r.seal=true;r.hp=r.max;r.cash=0;tell(s,"Pieczęć Rektora")}
  }
  if(!r.hp&&r.bird===5&&!r.reborn&&r.mode!==3){
   r.reborn=true;r.hp=1;s.inv+=1;tell(s,"Feniks • powrót z popiołów")
   burst(s,s.p,"#ff6c22",false)
  }
  if(!r.hp)flock?.rescue(s)
  if(!r.hp&&r.spares>0&&r.bird===9){r.spares--;r.hp=Math.min(r.max,2);r.conditions++;s.bullets=[];tell(s,"iCloud • pozostałe życia "+r.spares)}
  if(!r.hp&&r.revive&&r.mode!==3){r.revive=false;r.used=true;r.conditions++;r.hp=Math.min(r.max,2);tell(s,"Warunek zaliczony")}
 }
 function bullet(s,a,ang,v,k,life=5){
  if(s.bullets.length>240)return;
  const speed=v*s.scale.speed*(s.r.pen.includes(6)?1.16:1);
  s.bullets.push({x:a.x,y:a.y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,k,life,time:0})
 }
 function ring(s,a,num,v,k){
  for(let i=0;i<num;i++)bullet(s,a,6.283*i/num+s.t*.7,v,k)
 }
 function warning(s,x,y,w,h,k,wait=.95,live=.38){
  s.marks.push({x,y,w,h,k,born:s.t,start:s.t+wait+(s.r.risks.includes(3)?.38:0),live})
 }
 function volley(s,a){
  const {r,t,p}=s
  const b=a.boss,ang=Math.atan2(p.y-a.y,p.x-a.x),f=a.phase>1,m=s.ids.length>1;
  if(a.guard>t)return
  if(t<a.next)return;
  const tempo=b>=0&&b!==5&&!m?.92:1
  a.next=t+(m?3.4:2.05)*(f?.78:1)*tempo;if(s.idx===1)a.next=t+(a.k===5?3.7:3.1)-.35*(3-s.enemies.filter(e=>e.k>=5).length);
  if(b>=0&&r.bird===15&&rand(100)<15){tell(s,"To tylko notatki!");return}
  if(b===1)return experiment(s,a,ang)
  if(a.phase===3){a.next=t+(m?2.45:1.35)*tempo;ring(s,a,m?4:8,112,"iskra")}
  switch(b){
   case 5:{
    ring(s,a,7+2*a.phase,100,"opornik")
    bullet(s,a,ang,146,"sin")
    if(s.enemies.length<9)s.add(a.x,a.y+70,1,8,15)
    if(f){
     for(let i=0;i<3;i++)warning(s,80+i*260+rand(100),250,32,500,"mm",1.3)
     warning(s,p.x,p.y,148,92,"RAPORT",1)
    }
    if(a.phase===3)for(let i=0;i<5;i++)bullet(s,{x:rand(740)+30,y:46},1.57,165,"linijka")
    break
   }
   case 0:
    if(f)ring(s,a,6,89,"iskra");
    for(let i=0;i<(f?3:1);i++)bullet(s,a,ang+(i-1)*.52,98,"tornado",5);
    if(f)warning(s,p.x,250,62,500,"sieć");break;
   case 2:{
    const cycle=Math.floor(t/5)%4;
    if(f&&cycle===0)ring(s,a,13,134,s.fireForm?"ogień":"woda");
    else{let x=115+rand(570);warning(s,(x-94)/2,p.y,x-94,96,"fala");warning(s,(x+94+800)/2,p.y,800-x-94,96,"fala")}
    if(s.fireForm&&f)warning(s,p.x,250,65,500,"tłok",1.3);break
   }
   case 3:
    bullet(s,a,ang,134,"rakieta",4);
    if(f)warning(s,p.x,p.y,170,135,"CAD",1.55,3.4);
    else warning(s,p.x,250,40,500,"nalot");break;
   case 4:
    for(let i=-2;i<=2;i++)bullet(s,a,ang+i*.27,145,"B2");
    if(f&&s.enemies.length<13)s.add(a.x,a.y+70,1,10,16).homework=t+5;
    if(f){warning(s,400,p.y,800,64,"HOMEWORK");if(r.variants.soul||r.semester>=5)bullet(s,a,ang,92,"McSoul",6)}
    break;
   default:
    if(a.k===2)bullet(s,a,ang,150,"7")
  }
 }
 function burst(s,a,color,boss){
  const pool=s.bursts??=[]
  if(pool.length>=22)pool.shift()
  pool.push({x:a.x,y:a.y,color,boss,t:s.t})
 }
 function impact(s,a,amount,crit){
  const r=s.r
  r.maxHit=Math.max(r.maxHit||0,amount)
  if(crit){r.critHits=(r.critHits||0)+1
   if(!(s.nextStop>s.t)){s.stopFrame=.035;s.nextStop=s.t+.45}
  }
  const pool=s.hits??=[],last=pool[pool.length-1]
  if(!crit&&last&&!last.crit&&last.id===a.id&&s.t-last.t<.09){last.amount+=amount;return}
  if(pool.length>=32)pool.shift()
  pool.push({id:a.id,x:a.x,y:a.y,t:s.t,amount,crit})
 }
 const semesterBonus=r=>20*(r.semester-1)
 function hit(s,a,power,direct=false,dish=false){
  if(a.dead||a.hack>0)return;
  if(!dish&&a.guard>s.t)return;
  if(!dish&&a.boss===0&&s.enemies.some(b=>b.k===9&&!b.dead)){tell(s,"Najpierw generatory!");return}
  const f=s.flock
  if(direct&&f){
   if(s.r.bird===12&&s.t>=f.next)f.charge=Math.min(100,f.charge+3)

  }
  power*=1+semesterBonus(s.r)/100
  if(s.r.bird===8&&f?.copyEnd>s.t)power*=1+f.copyBonus
  if(s.r.bird===12)power*=1+.05*(s.r.shows||0)
  if(s.r.bird===17)power*=(1+.05*(s.r.years||0))*(f?.triple>s.t?3:1)
  if(a.marked>s.t)power*=1.35
  if(s.r.bird===20&&s.r.won.includes(a.boss))power*=1.2
  const crit=direct&&(f?.critical||Math.random()<U.crit(s.r)+(f?.crit||0))
  if(crit)power*=2
  if(a.boss>=0){
   const ratio=U.power(s.r)*U.rate(s.r)/U.bonus(s.r,0)/U.bonus(s.r,1)
   // Convert weapon units to boss HP. Strong builds keep an advantage with diminishing returns.
   power*=(a.k===10?13:9)*Math.pow(s.scale.boss,.67)/Math.pow(Math.max(1,ratio),.50)
   if(!dish){
   // Damage compression prevents one volley erasing a phase on stacked builds.
   const elapsed=s.t-(a.damageTime||0)
   a.recent=Math.max(0,(a.recent||0)-elapsed*a.max/19)
   a.damageTime=s.t
   power/=1+Math.max(0,a.recent/a.max-.07)*20
   a.recent+=Math.min(power,a.max*.1)
   }
   const floor=a.max*(a.phase===1?.65:.30)
   if(dish){
    a.phase=Math.max(a.phase,a.hp-power<=.3*a.max?3:a.hp-power<=.65*a.max?2:1)
   }else if(a.boss===5&&s.r.bird===15&&a.phase===2&&a.hp-power<=floor&&rand(5)===0){
    power=a.hp
    f.yielded={x:a.x,y:a.y,end:s.t+2,name:foes[5]}
    tell(s,"No dobrze, niech będzie trzy…")
   }else if(a.phase<3&&a.hp-power<=floor){
    impact(s,a,a.hp-floor,crit)
    a.phase++;a.hp=floor;a.guard=s.t+.55;a.next=a.guard;s.freeze=.52;s.rage=a;s.inv=1.1
    s.bullets=[];s.marks=[];delete s.field;delete s.chargeLine
    if(a.k===10)tell(s,a.phase===2?"A GDZIE STRONA TYTUŁOWA?!":"Chcę być taki jak Andrzej!")
    return
   }
  }
  impact(s,a,Math.min(a.hp,power),crit)
  a.hp-=power;a.flash=s.t+.09;
  if(a.hp>0)return;
  a.dead=true;const r=s.r;
  U.award(r,a)
  flock?.kill(s,a)
  s.combo=s.comboEnd>s.t?s.combo+1:1;s.comboEnd=s.t+2
  r.bestCombo=Math.max(r.bestCombo||0,s.combo)
  burst(s,a,colors[a.boss]||"#ffb54b",a.boss>=0)
  if(a.boss>=0&&!s.enemies.some(e=>!e.dead&&e.boss>=0)){
   s.finale=Math.max(s.t+.94,f?.yielded?.end||0);s.inv=2;s.bullets=[];s.marks=[]
  }
  if(a.boss>=0){r.bosses++;if(!r.won.includes(a.boss))r.won.push(a.boss)}
  if(a.k===4&&rand(6)===0)ring(s,a,4,86,"kartka");
  if(a.k===7)tell(s,"USOS przestał odpowiadać. Jak zwykle.");
  if(r.semester>=2&&Math.random()<.07)ring(s,a,7,91,"iskra");
  if(r.perks[45])for(const e of s.enemies)if(!e.dead&&e.boss<0&&e.k!==9&&D(a,e)<65+60*r.perks[45]){
   e.x+=(a.x-e.x)*.55;e.y+=(a.y-e.y)*.55
  }
  if(r.perks[50]&&!r.risks.includes(2)&&Math.random()<.1+.1*r.perks[50])s.items.push({x:a.x,y:a.y,k:"crumb",life:7})
  if((!r.risks.includes(2)||hasBread(r.perks))&&Math.random()<.035*(1+.5*U.gain(r.perks[48])))s.items.push({x:a.x,y:a.y,k:"bread",life:12})
 }
 const hasBread=u=>!!(u[49]||u[51]||u[52]||u[53])
 function targetable(s,a,w){
  return !a.dead&&!a.hack&&!(a.guard>s.t)&&D(a,s.p)<=(w===s.r.weapon?U.range(s.r):730)+a.rad&&
    !(a.boss===0&&s.enemies.some(b=>b.k===9&&!b.dead))
 }
 function canFire(s){return s.enemies.some(a=>targetable(s,a,s.r.weapon))}
 // The selected weapon changes the gloves. Primary attacks never spawn shots.
 function strike(s,targets,angle,power){
  const {r,p,t}=s,u=r.perks,w=r.weapon
  const cost=U.cost(r),free=r.risks.includes(2),charged=free||s.ammo>=cost
  const count=(s.punches||0)+1,slam=count%3===0
  const half=slam||r.spec===1?Math.PI:(r.spec===0?.85:w===2?1.55:1.15)+.15*u[40]+(u[25]&&Math.floor(t/4)%2===0?.45:0)
  const victims=targets.filter(a=>{
   const dx=a.x-p.x,dy=a.y-p.y
   return slam||r.spec===1||dx*Math.cos(angle)+dy*Math.sin(angle)>=D(p,a)*Math.cos(half)-a.rad
  })
  if(!victims.length)return
  if(charged&&!free)s.ammo-=cost
  s.punches=count;s.fired=(s.fired||0)+1
  s.fire=U.interval(r)/(U.rate(r)*(s.afterburn>t?1.5:1))
  s.swing={angle,half,slam,x:p.x,y:p.y,t,range:U.range(r)}
  if(slam&&u[12])s.bullets=s.bullets.filter(b=>D(p,b)>65+30*u[12])
  if(u[22]){
   s.temp=(s.temp||0)+U.interval(r)*21
   if(s.temp>=100){s.fire=3;s.temp=0;tell(s,"Przegrzanie • 3 s")}
  }
  if(slam&&!s.guardUp&&!(s.guardReady>t)){s.guardUp=true;s.guardReady=t+U.guardDelay(r)}
  const damage=U.punch(r,power)*(u[20]&&t%5<1.6?1.4:1)*(charged?1:.5)*(slam?1.65:1)*(1+.18*u[11])
  for(const a of victims){
   hit(s,a,damage,true)
   if(u[15]&&Math.random()<.07*u[15])s.ammo=Math.min(s.maxAmmo,s.ammo+1)
   if(a.dead)continue
   if(w===1&&a.boss<0)a.stun=t+.32
   if(w===4){a.burn=t+1.3;a.burnPower=damage*.4}
   if(w===5)a.slow=t+1.4
   if((slam||w===3||r.breadCount)&&a.boss<0&&a.k!==9){
    const d=D(a,p)||1,kick=(slam||w===3?24:3)+U.knockback(r)
    a.x=clamp(a.x+kick*(a.x-p.x)/d,20,s.width-20)
    a.y=clamp(a.y+kick*(a.y-p.y)/d,58,s.height-50)
   }
  }
  s.flock.critical=false
  discharge(s,victims[0],damage)
  if(u[16]&&s.fired%(12-2*u[16])===0)pulse(s,p,u[19]?260:180,18*power)
 }
 function shoot(s,k,helper=false){
  const {r,p}=s,weapon=helper?0:r.weapon;
  const targets=s.enemies.filter(a=>targetable(s,a,weapon));
  if(!k.aim&&!targets.length)return;
  const priority=a=>D(a,p)+(a.k>=12&&D(a,p)>95?170:0)
  let target=k.aim||targets.sort((a,b)=>priority(a)-priority(b))[0]||{x:p.x,y:0};
  let ang=Math.atan2(target.y-p.y,target.x-p.x);
  const u=r.perks,evo=!helper&&U.evolved(r),star=u[25]&&Math.floor(s.t/4)%2
  const power=U.power(r)*(1+(s.moving||0)*u[18]*.03)*(1+(s.temp||0)*.007*u[22])*(star?1+.2*u[25]:1)
  if(!helper&&r.bird===13)return strike(s,targets,ang,power)
  const style=helper?-1:U.style(r),charge=helper?1:U.multiplier(r)
  const first=s.shots.length
  const dmg=(s.flock?.damage||1)*charge*[5,32,12,4.6,3.8,11][weapon]*power*(helper?.45:1);
  if(!helper){
   if(weapon===0)s.burst=((s.burst||0)+1)%3;
   const cycle=style===3?.6:style>=0?U.interval(r):[s.burst ? .075 : .39,.48,.62,.61,.13,.44][weapon]
   s.fire=cycle/((s.flock?.rate||1)*U.rate(r)*(s.afterburn>s.t?1.5:1))
   if(!r.risks.includes(2)&&!s.flock?.free)s.ammo-=U.cost(r);
   s.fired=(s.fired||0)+1
   if(u[16]&&s.fired%(12-2*u[16])===0)pulse(s,p,u[19]?260:180,18*power)
   if(u[22]){
    s.temp=(s.temp||0)+[6,24,16,16,5,12][weapon]
    if(s.temp>=100){s.fire=3;s.temp=0;tell(s,"Przegrzanie • 3 s")}
   }
  }
  const width=style===1&&s.fired%3===0?2:style===9||style===11?1:weapon===3?(evo?4:2):0
  function emit(dir,mul,offset=0,main=false){
   if(!main&&s.shots.length>=200)return
   const v=(style===0?985:style===6?780:style===8?850:[595,480,455,545,400,560][weapon])*(u[26]?.8:1)
   const life=style===4?1.1:style===6?1.15:[1.6,2,1.45,.64,.49,1.7][weapon]
   const jumps=style===5?5:style===11?2:0
   s.shots.push({x:p.x-Math.sin(dir)*offset,y:p.y+Math.cos(dir)*offset,dir,v,dmg:dmg*mul,weapon,evo,style,main,
    pierce:(s.flock?.pierce||0)+u[36]+(u[9]&&u[36]?1:0)+(evo&&weapon===0?5:0)+(style===0?6:style===6?3:0),
    bounce:u[12],jumps:Math.max(jumps,u[43]?1+u[43]:0),life:life*(u[26]?1.25:1),time:0,hit:new Set()})
  }
  if(style===4||style===7){
   const count=style===4?2:evo?32:16
   for(let i=0;i<count;i++)emit(ang+i*2*Math.PI/count,1,0,i===0)
  }else for(let i=-width;i<=width;i++)emit(ang+i*(style===6?.036:style===9?.42:.175),style===1&&width?.53:1,helper?25:u[11]?-7:0,!i)
  if(helper)return
  if(u[11])emit(ang,.45+.15*u[11],7)
  if(u[40])for(const d of [-.35,.35])emit(ang+d,.3+.2*u[40]+(u[25]&&Math.floor(t/4)%2===0?.45:0))
  if(u[46])emit(ang+Math.PI,.3+.2*u[46])
  if(u[20]&&s.t%5<1.6)emit(ang,.4*u[20],36)
  if(u[25]&&!star)for(const d of [-.26,.26])emit(ang+d,.3*u[25])
  if(evo&&weapon===5)emit(ang-.14,.75)
  flock?.shoot(s,first)
 }
 function pulse(s,p,rad,dmg){
  s.fx.push({x:p.x,y:p.y,end:s.t+.32,rad})
  for(const a of s.enemies)if(D(a,p)<rad+a.rad)hit(s,a,dmg)
 }
 function spawn(s){
  const {idx,t,p,scale}=s
  s.spawn=t+(idx===5?.49:idx===1?1.38:.83-.045*Math.min(4,Math.floor(t/15)))/(scale.count*(1+t/220));s.wave++
  if(idx===5){
   s.spawn=t+(s.spawn-t)*(s.r.mode===3?1.6:1.95)
   if(s.enemies.filter(a=>a.k===11&&!a.dead).length>=(s.r.mode===3?7:5))return
  }
  if(idx===0)s.spawn=t+(s.spawn-t)*[1.32,1.26,1.21,1.23][s.r.mode]
  if(s.enemies.length>=50)return
  const heavy=s.enemies.filter(a=>a.k>=12).length
  const roll=rand(100),k=idx===5?11:roll<65?pick([1,4],1)[0]:roll<(idx===0?(s.r.mode===3?92:93):87)||heavy>=3?pick([0,2,3],1)[0]:roll<97?12+rand(3):15
  const ang=Math.random()*6.28
  let x=clamp(p.x+Math.cos(ang)*395,35,s.width-35),y=clamp(p.y+Math.sin(ang)*395,82,s.height-78)
  if(Math.hypot(x-p.x,y-p.y)<165)x=p.x<s.width/2?s.width-43:43
  if(k===11){x=35+rand(730);y=36}
  const a=s.add(x,y,k,[30,8,55,90,15,0,0,0,0,0,0,12,250,400,750,1200][k],k>=12?29+(k-12)*4:16)
  a.elite=k===15;a.vx=75*Math.cos(ang);a.vy=75*Math.sin(ang)
 }
 function special(s,a,d){
  const {p,t}=s,dist=D(p,a)||1,ang=Math.atan2(p.y-a.y,p.x-a.x)
  if(a.homework&&t>a.homework&&s.enemies.length<14){a.homework=t+6;s.add(a.x,a.y,1,8,14)}
  if(a.k===4&&t>a.next){a.next=t+3.6;a.rush=t+.47;a.dx=Math.cos(ang);a.dy=Math.sin(ang)}
  if(a.rush>t){a.x=clamp(a.x+a.dx*230*d,20,s.width-20);a.y=clamp(a.y+a.dy*230*d,60,s.height-50)}
  if(a.k>=12&&!a.peacock){
   const v=d*(a.k===14?19:31)*s.scale.speed*(a.slow>t?.45:1)
   a.x+=v*(p.x-a.x)/dist;a.y+=v*(p.y-a.y)/dist
   if(t>a.next){
    a.next=t+4
    if(a.k===13&&s.enemies.length<45)for(let i=-1;i<=1;i++)s.add(a.x+i*23,a.y,1,8,15)
    if(a.k===15){ring(s,a,8,105,"pole");warning(s,p.x,p.y,110,110,"§")}
   }
  }
  if(a.boss<0||a.guard>t)return
  if(a.boss===0||a.boss===5){
   const theta=t*(.61+.13*a.phase),dx=p.x-a.x,dy=p.y-a.y
   a.blade=theta
   if(dist<174&&Math.abs(dx*Math.sin(theta)-dy*Math.cos(theta))<10)hurt(s,"Obrót")
  }
  if(a.boss===1&&a.phase>1){
   for(const b of s.shots)if(Math.hypot(b.x-400,b.y-250)<34)b.life=0
  }
  if(a.boss===5){
   a.y=145+Math.sin(t*1.6)*45
   if(t>5&&t%8<1.6)a.y+=185*Math.sin(t%8*1.9635)
  }
 }
 function abilities(s,dt,mx,my,firing){
  const {p,r,t}=s,u=r.perks,power=U.power(r)
  s.moving=mx||my?Math.min(4,(s.moving||0)+dt):0
  if(!firing||u[37])s.temp=Math.max(0,(s.temp||0)-dt*((firing?0:30)+u[37]*(u[3]?9:5)))
  if(r.bird!==11&&u[4]&&s.shield<u[4]&&t>=(s.protect||(u[35]?20:30))){s.shield++;s.protect=t+(u[35]?20:30)}
  if(u[30]&&!s.task&&t>=(s.homework||20)){
   s.task={x:clamp(p.x+(p.x<400?164:-164),45,s.width-45),y:clamp(p.y+70,90,s.height-75),end:t+6}
   s.homework=t+20;tell(s,"Złap zadanie B2!")
  }
  if(s.task){
   if(D(p,s.task)<44)delete s.task
   else if(s.task.end<t){hurt(s,"Brak pracy domowej");delete s.task}
  }
  if(u[29]&&t>=(s.turret||0)&&canFire(s)){
   s.turret=t+.9
   for(const side of [-1,1])if(s.ammo>0||r.risks.includes(2)){
    shoot(s,{},true);const b=s.shots.at(-1);if(b)b.x=p.x+side*56
    if(!r.risks.includes(2)&&!s.flock?.free)s.ammo--
   }
  }
  if(s.well?.end>t)for(const e of s.enemies)if(e.boss<0&&D(e,s.well)<190){
   e.x+=(s.well.x-e.x)*dt*3;e.y+=(s.well.y-e.y)*dt*3
  }
  if(u[19]||u[28]){
   s.orbs=[]
   for(let i=0;i<3;i++)if(u[19])s.orbs.push({x:p.x+74*Math.cos(3*t+i*2.094),y:p.y+74*Math.sin(3*t+i*2.094),size:13})
   if(u[28])s.orbs.push({x:p.x+110*Math.cos(-2*t),y:p.y+110*Math.sin(-2*t),size:32})
   for(const o of s.orbs){
    for(const b of s.bullets)if(D(b,o)<o.size+6)b.life=0
    for(const a of s.enemies)if(D(a,o)<o.size+a.rad)hit(s,a,dt*power*12*(u[19]||1))
   }
  }else s.orbs=[]
  if(u[32])for(const b of s.bullets)if(!b.checked&&D(p,b)<88){
   b.checked=true;if(Math.abs(b.x-p.x)<30||Math.abs(b.y-p.y)<30)b.life=0
  }
  s.mines=s.mines.filter(m=>{
   if(s.enemies.some(e=>D(m,e)<60)){pulse(s,m,u[27]?185:120,power*24*u[14]);return false}
   return m.end>t
  })
  if(t>=(s.sample||0)){
   s.sample=t+.1
   if(u[27])s.trail.push({x:p.x,y:p.y,end:t+1})
   s.trail=s.trail.filter(v=>v.end>t)
   for(const a of s.enemies)if(s.trail.some(v=>D(a,v)<a.rad+18))hit(s,a,2*power)
   if(u[23]&&(!s.path.length||D(p,s.path.at(-1))>12)){
    const path=s.path
    path.push({x:p.x,y:p.y})
    if(path.length>(u[26]?95:60))path.shift()
    if(path.length>9&&D(p,path[0])<35){
     for(const a of s.enemies){
      let inside=false,b=path.at(-1)
      for(const v of path){
       if((v.y>a.y)!==(b.y>a.y)&&a.x<(b.x-v.x)*(a.y-v.y)/(b.y-v.y)+v.x)inside=!inside
       b=v
      }
      if(inside)hit(s,a,power*115*u[23])
     }
     s.path=[];tell(s,"∫ Obszar zamknięty")
    }
   }
  }
 }
 // Secondary projectiles cannot recursively trigger ordinary on-hit effects.
 function fragment(s,from,dir,dmg,depth=0,skip){
  if(s.shots.length>=155)return
  s.shots.push({x:from.x,y:from.y,weapon:0,child:true,depth,dir,dmg,v:440,time:0,life:.63,hit:new Set(skip?[skip]:[])})
 }
 function nearest(s,a,seen,range){
  let target
  for(const e of s.enemies){
   if(e.dead||e.guard>s.t||seen.has(e.id))continue
   const d=D(a,e)
   if(d<range){range=d;target=e}
  }
  return target
 }
 function discharge(s,a,damage){
  const u=s.r.perks,l=u[13],seen=new Set([a.id])
  if(!l||Math.random()>[0,.5,.65,.8,.9,1][l])return
  for(let i=0;i<=(2+2*l);i++){
   if(a.boss<0)a.stun=s.t+.22
   if(i===(2+2*l))break
   const b=nearest(s,a,seen,u[2]?245:170)
   if(!b)break
   if(s.arcs.length<48)s.arcs.push({x:a.x,y:a.y,toX:b.x,toY:b.y,end:s.t+.18})
   hit(s,b,damage*.65*.92**i)
   seen.add(b.id);a=b
  }
 }
 function bread(s,item={}){
  s.r.breadCount=(s.r.breadCount||0)+1
  if(s.r.bird===7&&s.r.breadCount%50===0){s.r.max++;s.r.hp++;tell(s,"50 bochenków • +1 maks. ♥")}
  if(s.r.bird===13){
   s.maxAmmo=U.ammo(s.r)
   if(s.r.hp<s.r.max&&s.t>=(s.healReady||0)){s.r.hp++;s.healReady=s.t+12}
  }
  const {p,r,t}=s,u=r.perks,power=U.power(r)
  if(u[49])pulse(s,p,100+25*u[49],power*(12+9*u[49]))
  if(u[51]){
   r.loaves=(r.loaves||0)+1
   if(r.loaves>=6-u[51]){r.loaves=0;r.hp=Math.min(r.max,r.hp+1);tell(s,"Chleb święcony +1 ♥")}
  }
  if(u[52]){
   s.fx.push({x:p.x,y:p.y,end:t+.32,rad:210})
   for(const a of s.enemies)if(a.boss<0&&a.k!==9&&D(p,a)<210){
    const ang=Math.atan2(a.y-p.y,a.x-p.x),push=35+50*u[52]
    a.x=clamp(a.x+Math.cos(ang)*push,25,s.width-25);a.y=clamp(a.y+Math.sin(ang)*push,70,s.height-60)
   }
  }
  if(u[53])for(let i=0;i<16;i++)fragment(s,p,i*Math.PI/8,5*power*(.25+.2*u[53]))
  if(u[54]&&!item.copy&&Math.random()<.25)for(const d of [-1,1]){
   s.items.push({x:clamp(p.x+105*d,35,s.width-35),y:p.y,k:"bread",life:10,copy:true})
  }
  if(u[21]&&s.ammo===s.maxAmmo&&r.hp<r.max){
   s.food=(s.food||0)+1;if(s.food>=Math.max(1,3-u[21])){s.food=0;r.hp=Math.min(r.max,r.hp+(u[21]===3?2:1))}
  }else s.ammo=Math.min(s.maxAmmo,s.ammo+(r.pen.includes(5)?10:15)+3*u[33]+(u[33]&&u[5]?5:0))
 }
 function defense(s,mx,my){
  const {p,r,t}=s,u=r.perks
  s.arcs=s.arcs.filter(v=>v.end>t)
  s.zones=s.zones.filter(z=>{
   if(z.kind==="exhaust")return z.end>t
   if(z.fire<=t){
    if(z.kind==="wave")pulse(s,z,205,z.power)
    else for(const a of s.enemies)if(D(a,z)<a.rad+48)hit(s,a,z.power)
    z.fire=t+.28
   }
   return z.end>t
  })
  if(r.bird!==11&&u[60]&&(mx||my)){
   if(t>=(s.turnAt||0)&&mx*s.prevX+my*s.prevY<-.55){
    s.turnAt=t+.35;s.turns=(s.turns||0)+1
    if(s.turns>=6-u[60]){s.brake=true;s.turns=0}
   }
   s.prevX=mx;s.prevY=my
  }
  s.cage=r.bird!==11&&u[59]&&t%12<1+u[59]
  if(s.cage)for(const b of s.bullets)if(D(p,b)<70)b.life=0
  if(r.bird!==11&&u[56]&&t>=(s.breaker||0)&&s.bullets.some(b=>b.life>0&&D(p,b)<78)){
   s.breaker=t+23-3*u[56]
   for(const b of s.bullets)if(D(p,b)<185)b.life=0
   s.fx.push({x:p.x,y:p.y,end:t+.32,rad:185})
  }
 }
 function experiment(s,a,ang){
  const {t,p}=s
  a.next=t+(s.ids.length>1?4.7:a.phase===3?3:3.5)
  a.test=(a.test||0)+1
  if(a.phase===3&&a.test%3===0){
   s.field={angle:ang,start:t+1.25,end:t+3.8}
   tell(s,"Absolut fizyczny • omiń ramiona")
  }else if(a.test%2){
   s.chargeLine={x:p.x,y:p.y,dir:ang+.5,start:t+1.25,end:t+1.62}
   tell(s,"Prawo Coulomba • zejdź z linii")
  }else{
   for(let j=-1;j<=1;j++)bullet(s,a,ang+j*.74,100,"ładunek",5)
   tell(s,"Eksperyment • kule odbijają się od ścian")
  }
 }
 function electricity(s,ask,dt){
  if(!ask){delete s.field;delete s.chargeLine;return}
  const {p,t}=s,c=s.chargeLine,f=s.field
  if(c&&t>=c.start&&t<c.end){
   const x=p.x-c.x,y=p.y-c.y
   if(Math.abs(x*Math.sin(c.dir)-y*Math.cos(c.dir))<16&&Math.abs(x*Math.cos(c.dir)+y*Math.sin(c.dir))<228)hurt(s,"Prawo Coulomba")
  }
  if(f&&t>=f.start&&t<f.end){
   f.angle+=dt*.68
   const x=p.x-400,y=p.y-250
   if(Math.hypot(x,y)<198&&Math.abs(x*Math.sin(f.angle)-y*Math.cos(f.angle))<14)hurt(s,"Absolut fizyczny")
  }
 }
 function step(s,k,dt){
  const {r,p,idx,scale}=s,n=r.semester;
  if(s.finale){s.t+=dt;return s.t>=s.finale?"pass":undefined}
  if(s.freeze>0){s.freeze-=dt;return}
  r.seconds+=dt;s.t+=dt;
  const t=s.t,curse=i=>r.curse===i||r.anomaly===i;
  const alive=b=>s.enemies.find(a=>a.boss===b&&!a.dead);
  const sk=alive(0),ask=alive(1),gag=alive(2);
  s.law=ask&&ask.phase>=2?"Osobliwość • omiń środek":""
  electricity(s,ask,dt)
  const cycle=gag&&gag.phase>=2?Math.floor(t/5)%4:-1;
  s.carnot=["Rozprężanie T","Rozprężanie Q","Sprężanie T","Sprężanie Q"][cycle]||"";
  let d=dt*(s.slowUntil>t?.38:1)*(curse(3)?1.15:1);
  s.inv-=dt;s.fire-=dt;s.dash-=dt;s.dash2-=dt;s.boost-=dt;
  flock?.tick(s,dt,k)
  if(s.flock?.organ)d*=.5
  if(s.flock?.timeStop>t){d=0;s.inv=Math.max(s.inv,.3)}
  // Recover one heart after a sustained stretch without taking damage.
  if(r.mode<3&&r.hp>0&&r.hp<r.max){
   s.recovery=(s.recovery||0)+dt
   if(s.recovery>=[5,6,7][r.mode]){
    r.hp++;s.recovery=0;s.recovered=t+.65
   }
  }else s.recovery=0
  const speed=U.speed(r)*(s.flock?.speed||1),u=r.perks;
  let mx=k.target?k.target.x-p.x:k.x,my=k.target?k.target.y-p.y:k.y;
  let length=Math.hypot(mx,my);
  if(length>.1){mx/=length;my/=length}
  if(k.target&&length<5)mx=my=0;
  defense(s,mx,my)
  if(k.dash&&!u[32]&&s.boost<=0&&(s.dash<=0||u[57]&&s.dash2<=0)){
   if(s.dash<=0)s.dash=U.dash(r);else s.dash2=U.dash(r)*(1-.15*(u[57]-1))
   if(r.bird===7){
    const before=s.ammo
    bread(s)
    s.bake={x:p.x,y:p.y,t,gain:s.ammo-before}
   }
   if(u[58])s.afterburn=t+1+.5*u[58]
   if(u[14])s.mines.push({x:p.x,y:p.y,end:t+8})
   if(u[27])pulse(s,p,158,35*U.power(r))
   s.boost=.17;s.inv=Math.max(s.inv,.37);s.bx=mx||(!my?1:0);s.by=my;flock?.dash(s)}
  k.dash=false;
  mx*=k.throttle??1;my*=k.throttle??1;
  const blend=Math.min(1,dt*(r.risks.includes(0)?4:curse(0)?6:24));
  if(r.bird===14&&s.flock.until>t){
   const v=Math.hypot(p.vx,p.vy),turn=Math.abs(p.vx*my-p.vy*mx)/(v||1)
   const acc=dt*speed*(2.2+turn*3.4)
   p.vx+=mx*acc;p.vy+=my*acc
   const scale=Math.min(1,speed*(1.15+.34*turn)/(Math.hypot(p.vx,p.vy)||1))
   p.vx*=scale;p.vy*=scale
   if(p.x<=24+s.border&&p.vx<0||p.x>=s.width-24-s.border&&p.vx>0)p.vx*=-.65
   if(p.y<=59+s.border&&p.vy<0||p.y>=s.height-51-s.border&&p.vy>0)p.vy*=-.65
  }else{p.vx+=(mx*speed-p.vx)*blend;p.vy+=(my*speed-p.vy)*blend}
  const dx=400-p.x,dy=250-p.y,dist=Math.hypot(dx,dy)||1;
  let force=ask&&ask.phase>1?39*Math.max(0,1-dist/165):0;
  if(cycle===1)force-=76;if(cycle===3)force+=93;
  p.x+=dt*((s.boost>0?s.bx*780:p.vx)+force*dx/dist+(sk?Math.sin(t*2)*96:0)+(r.risks.includes(1)?Math.sin(t*12)*58:0));
  p.y+=dt*((s.boost>0?s.by*780:p.vy)+force*dy/dist);
  s.border=gag&&gag.phase>=2?(cycle===2?65:gag.phase===3?46:22):0;
  p.x=clamp(p.x,24+s.border,s.width-24-s.border);p.y=clamp(p.y,59+s.border,s.height-51-s.border);
  if(ask&&ask.phase>1&&dist<31)hurt(s,"Osobliwość");
  if(u[27]||gag&&s.fireForm){s.heat+=dt*(3.7-form(n)*.16)/(1+u[37]);if(s.heat>=100){hurt(s,"Przegrzanie");s.heat=55}}
  abilities(s,dt,mx,my,k.fire);
  if(r.bird===15&&s.flock.glide>t)for(const e of s.enemies){
   if(e.k===9||D(e,p)>e.rad+40||e.charmed===s.flock.glide)continue
   e.charmed=s.flock.glide;s.flock.charm=t+5
   if(e.boss>=0){e.next=Math.max(e.next,t)+.8;e.marked=t+2}
   else e.friend=t+5
  }
  const infinite=r.risks.includes(2)||s.flock?.free,empty=!infinite&&s.ammo<U.cost(r);
  if(!(s.flock?.silence>t)&&k.fire&&s.fire<=0&&(!empty||r.bird===13)&&(k.aim||canFire(s))){
   if(r.bird!==13&&r.weapon===1)s.charge+=dt*(s.flock?.rate||1)*U.rate(r)*(s.afterburn>t?1.5:1);
   if(r.bird===13||r.weapon!==1||r.spec===0||s.charge>(r.spec===1?1.2:.65)){shoot(s,k);s.charge=0}
  }else if(!k.fire)s.charge=0;
  if((r.perks[7]||form(n)>=6)&&t>s.helper){s.helper=t+(u[20]?.35:.52)/(1+r.perks[7]*.5);shoot(s,{},true) }
  // A small emergency ration cannot trigger extra health or cooling drops.
  if(empty){
   s.dry=(s.dry||0)+dt;
   if(s.dry>=U.reload(r)){s.ammo+=u[15]&&u[39]?10:6;s.dry=0;tell(s,"Dostawa rezerwowa")}
  }else s.dry=0;
  if(r.mode===3&&idx===0&&t>=(s.aidAt||15)&&t<74){
   s.aidAt=t+15
   s.items.push({x:p.x,y:p.y+(p.y<s.height/2?83:-83),life:10,k:"heart"})
  }
  if(t>=s.supply){
   s.supply=t+4;
   if(r.bird===7||r.bird===13||!infinite||u[21]||hasBread(u))s.items.push({x:clamp(p.x+rand(410)-205,55,s.width-55),y:clamp(p.y+rand(350)-175,85,s.height-70),life:13,k:"bread"});
   if(u[27]||gag&&s.fireForm)s.items.push({x:clamp(p.x+rand(410)-205,55,s.width-55),y:clamp(p.y+rand(350)-175,85,s.height-70),life:10,k:"ice"});
   if((!r.pen.includes(7)||rand(2))&&(rand([2,3,4,5][r.mode])===0||r.mode===3&&Math.floor(t/4)%3===0||r.mode<3&&Math.floor(t/4)%(r.mode+2)===0))s.items.push({x:p.x+(p.x<s.width/2?1:-1)*[85,95,105,100][r.mode],y:clamp(p.y+rand(161)-80,80,s.height-70),life:8,k:"heart"});
   if(n>=5)s.items.push({x:80+rand(640),y:100+rand(310),life:9,k:"fake"})
  }
  if(r.bird===10)s.items=s.items.filter(a=>a.k!=="bread"&&a.k!=="crumb")
  for(const a of s.items.slice()){
   a.life-=dt;
   if(r.bird!==13&&r.bird!==7&&a.k==="bread"&&!hasBread(u)&&(infinite||s.ammo>=s.maxAmmo)&&(!u[21]||r.hp>=r.max))continue;
   const dist=D(a,p);
   if(a.k!=="fake"&&r.perks[2]&&dist<35+80*U.gain(u[2])&&dist>35){
    a.x+=(p.x-a.x)*dt*560/dist;a.y+=(p.y-a.y)*dt*560/dist
   }
   if(dist<(a.k==="fake"?22:a.k==="heart"?[72,68,62,63][r.mode]:35+form(n)*3)){
    if(a.k==="fake")hurt(s,"Fałszywy przedmiot");
    if(a.k==="heart"&&r.hp===r.max)continue;
    if(a.k==="heart")r.hp=Math.min(r.max,r.hp+1);
    if(a.k==="ice")s.heat=Math.max(0,s.heat-42);
    if(a.k==="crumb")s.ammo=Math.min(s.maxAmmo,s.ammo+3)
    if(a.k==="bread")bread(s,a)
    a.life=0
   }
  }
  s.items=s.items.filter(a=>a.life>0);
  if(idx===1&&window.Routes.campus(s,dt,{warning,bullet,hurt,credit}))s.complete=true
  if(idx===5)window.Routes.orbit(s,dt,{warning,bullet,hurt})
  if(!(s.flock?.timeStop>t)&&t>=s.spawn&&(idx<=1||idx===5))spawn(s)
  if(!(s.flock?.timeStop>t)&&t>=s.hazard){
   if(idx===6&&t<5)s.hazard=5;
   if(s.ids.length>1){
    const tag=sk&&ask?"elektryczny wir":sk&&gag?"huragan":ask&&alive(3)?"rakieta EM":gag&&alive(3)?"nalot cieplny":"egzamin";
    warning(s,p.x,p.y,128,105,tag,1.3);
   }
   s.hazard=t+(curse(2)?2.7:5)+(idx===0?(r.mode===3?1:2):0);
   if(r.quiz)warning(s,p.x,p.y,93,105,"TEST");
   if((n>=3||idx===0)&&!(idx===6&&t<5))warning(s,p.x,p.y,idx===0?215:90,34,"przewód");
   if(n>=5)bullet(s,{x:p.x,y:27},Math.PI/2,125,"linijka");

  }
  for(const a of s.enemies){
   if(a.dead)continue;
   if(a.burn>t){
    hit(s,a,a.burnPower*dt);
    if(a.dead)continue
   }
   if(a.stun>t||a.friend>t||s.flock?.timeStop>t)continue
   const motion=d*(u[61]&&r.hp===1&&a.boss<0&&D(a,p)<179?.8-.2*u[61]:1)
   special(s,a,motion);
   if(a.k<5||a.k===11){
    const v=(a.elite?83:52)*scale.speed*(a.slow>t?.45:1),dist=D(p,a)||1;
    if(a.k===0){a.x+=a.vx*motion;a.y+=a.vy*motion;if(a.x<16||a.x>s.width-16)a.vx*=-1;if(a.y<60||a.y>s.height-55)a.vy*=-1;a.x=clamp(a.x,16,s.width-16);a.y=clamp(a.y,60,s.height-55)}
    else if(a.k===11){a.y+=motion*(r.mode===3?133:115);if(a.y>490)a.dead=true}
    else if(a.k!==2||dist>210){a.x+=(p.x-a.x)*motion*v/dist;a.y+=(p.y-a.y)*motion*v/dist}
    if(n>=3)a.hp=Math.min(a.max,a.hp+d*.45)
   }
   if(a.boss>=0&&s.ids.length===1){
    a.flightTime=(a.flightTime??(t-dt))+(s.flock?.organ?.5:1)*dt
    a.x=400+Math.sin(a.flightTime*.87)*163
   }
   if(!a.dead&&(a.k===2||a.boss>=0))volley(s,a);
   if(a.k===3&&a.next<t){warning(s,a.x,a.y,135,20,"kabel");a.next=t+4}
   if(a.elite&&n>=5&&a.next<t){bullet(s,a,Math.atan2(p.y-a.y,p.x-a.x),132,"7");a.next=t+2}
   if(D(p,a)<a.rad+(r.risks.includes(4)?18:10)){
    if(u[55]&&!(a.thorns>t)){a.thorns=t+1;hit(s,a,(5+10*u[55])*U.power(r))}
    hurt(s,a.boss>=0?foes[a.boss]:"Kolizja")
   }
  }
  for(const b of s.shots.slice()){
   if(b.life<=0)continue;
   b.life-=dt;b.time+=dt;
   if(b.weapon===2&&b.style!==4&&b.time>(b.style===5?1.05:.69)){
    if(!b.returning){b.returning=true;b.hit.clear()}
    b.dir=Math.atan2(p.y-b.y,p.x-b.x);
    if(D(b,p)<20){if(!infinite&&b.main)s.ammo=Math.min(s.maxAmmo,s.ammo+1);b.life=0;continue}
   }
   if(u[26]&&!b.returning&&!b.relay){
    const target=s.enemies.find(a=>!a.dead&&!b.hit.has(a.id)&&D(a,b)<260)
    if(target){const delta=Math.atan2(target.y-b.y,target.x-b.x)-b.dir;b.dir+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*5,dt*5)}
   }
   if(b.bounce&& (b.x<0||b.x>s.width||b.y<44||b.y>s.height-44)){
    b.dir=b.x<0||b.x>s.width?Math.PI-b.dir:-b.dir;b.bounce--;b.hit.clear()
    b.x=clamp(b.x,0,s.width);b.y=clamp(b.y,44,s.height-44)
   }
   const v=b.dir+(b.weapon===5&&b.style!==10&&!b.relay?Math.sin(b.time*23)*.75:0);
   if(b.style===4){
    b.dir+=dt*7.5;b.x=p.x+97*Math.cos(b.dir);b.y=p.y+97*Math.sin(b.dir)
    if(b.time>.55&&!b.returning){b.returning=true;b.hit.clear()}
   }else{b.x+=Math.cos(v)*dt*b.v;b.y+=Math.sin(v)*dt*b.v}
   if(b.style===9&&b.main&&b.time>.24&&!b.patch){
    b.patch=true;s.zones.push({x:b.x,y:b.y,fire:t,end:t+1.8,power:b.dmg*.47,kind:"fire"})
   }
   for(const a of s.enemies){
    if(a.dead||a.hack||b.hit.has(a.id)||D(a,b)>a.rad+U.gain(u[9])*4+(b.weapon===4?24:9))continue;
    b.hit.add(a.id)
    if(b.style===10&&b.main){
     s.lockPower=s.lockId===a.id&&s.lockTime>t?Math.min(2,s.lockPower+.15):1
     s.lockTime=t+.45;s.lockId=a.id
    }
    hit(s,a,b.dmg*(b.style===10&&b.main?s.lockPower:1),true)
    if(r.bird===15&&s.flock?.game===0&&s.flock.until>t&&!b.child)pulse(s,a,62,b.dmg*.32)
    if(b.child){
     if(b.depth>0)for(const side of [-.52,.52])fragment(s,a,b.dir+side,b.dmg*.38,b.depth-1,a.id)
     b.life=0;break
    }
    if(u[15]&&Math.random()<.07*u[15])s.ammo=Math.min(s.maxAmmo,s.ammo+1)
    discharge(s,a,b.dmg)
    if(!b.split){
     b.split=true
     if(u[44])for(const d of [-.87,0,.87])fragment(s,a,b.dir+d,b.dmg*(.12+.1*u[44]),0,a.id)
     if(u[47])for(const side of [-.52,.52])fragment(s,a,b.dir+side,b.dmg*.38,2,a.id)
    }
    if(b.style===3)s.zones.push({x:a.x,y:a.y,fire:t+.42,end:t+.55,power:b.dmg*.55,kind:"wave"})
    if(b.evo&&b.weapon===1)s.well={x:a.x,y:a.y,end:t+1.5}
    if(b.evo&&b.weapon===2&&b.returning)pulse(s,a,80,b.dmg*.55)
    if(b.evo&&b.weapon===4)pulse(s,a,65,b.dmg*.3)
    if(b.evo&&b.weapon===5)a.slow=t+3

    if(b.weapon===1){
     s.fx.push({x:a.x,y:a.y,end:t+.32,rad:b.style===2?76:b.style===3?193:138});
     for(const e of s.enemies)if(e!==a&&D(a,e)<(b.style===2?76:b.style===3?193:138))hit(s,e,b.dmg*.8)
    }
    if(b.weapon===4){a.burn=t+1.4;a.burnPower=b.dmg*2}
    if(b.weapon===5&&!b.evo&&a.k<5)a.slow=t+1.5;
    if(b.jumps&&!b.returning&&b.style!==4){
     const other=nearest(s,a,b.hit,310)
     if(other){
      b.jumps--;b.relay=true;b.dir=Math.atan2(other.y-b.y,other.x-b.x);b.life=Math.max(.65,b.life)
      b.dmg*=.74;b.v=Math.max(650,b.v);break
     }
    }
    if(b.pierce>0){b.pierce--;continue}
    if(b.weapon!==2&&b.weapon!==5&&b.weapon!==4){b.life=0;break}
   }
  }
  s.fx=s.fx.filter(a=>a.end>t);
  s.shots=s.shots.filter(b=>b.life>0);
  for(const b of s.bullets){
   const prevX=b.x,prevY=b.y
   b.life-=d;b.time+=d;
   if((b.k==="rakieta"&&b.time<(idx===5?(r.mode===3?1.12:.95):1.6))||b.k==="McSoul"){
    const ang=Math.atan2(p.y-b.y,p.x-b.x),v=Math.hypot(b.vx,b.vy);b.vx=Math.cos(ang)*v;b.vy=Math.sin(ang)*v
   }
   if(b.k==="ładunek"){
    if((b.x<15&&b.vx<0)||(b.x>785&&b.vx>0))b.vx*=-1
    if((b.y<60&&b.vy<0)||(b.y>440&&b.vy>0))b.vy*=-1
   }
   if(b.k==="pole"){let a=d*1.1;[b.vx,b.vy]=[b.vx*Math.cos(a)-b.vy*Math.sin(a),b.vx*Math.sin(a)+b.vy*Math.cos(a)]}
   const move=d*(u[61]&&r.hp===1&&D(p,b)<178?.8-.2*u[61]:1)
   b.x+=b.vx*move+(b.k==="sin"?Math.sin(t*12)*move*194:0);b.y+=b.vy*move;
   const sx=b.x-prevX,sy=b.y-prevY
   const uHit=clamp(((p.x-prevX)*sx+(p.y-prevY)*sy)/(sx*sx+sy*sy||1),0,1)
   const miss=Math.hypot(p.x-prevX-uHit*sx,p.y-prevY-uHit*sy)
   if(r.bird===17&&b.life>0&&!b.grazed&&miss<42&&(miss>=26||s.boost>0)){
    b.grazed=true;r.confusion=(r.confusion||0)+12
   }
   if(b.life>0&&miss<(b.k==="tornado"?36:20)+(r.risks.includes(4)?6:0)){hurt(s,b.k);b.life=0}
  }
  s.bullets=s.bullets.filter(b=>b.life>0);
  for(const a of s.marks)if(t>=a.start&&t<=a.start+a.live&&Math.abs(p.x-a.x)<a.w/2&&Math.abs(p.y-a.y)<a.h/2)hurt(s,a.k);
  s.marks=s.marks.filter(a=>t<a.start+a.live);
  s.enemies=s.enemies.filter(a=>!a.dead);
  if(!r.hp)return "death";
  if(s.finale)return;
  if(idx===0&&t>=duration[0]||idx===1&&s.complete||s.ids.length&&!s.enemies.some(a=>a.boss>=0)||idx===5&&t>=60)return "pass"

  if(!s.ids.length&&U.due(r)){U.level(r);return "level"}
 }
 return {semesterBonus,hit,available,canFire,costs,weapons,descriptions,foes,colors,attacks,forms,curses,classes,stages,duration,form,fresh,plan,pick,stats,init,step,credit,give,risk,cards,risks,clamp}
})();
