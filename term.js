// Sesja nieskończona: simulation uses seconds and a fixed 800 × 500 viewport.
window.Term=(()=>{
 const weapons=["Pióra kinetyczne","Kondensator","Ekierka","Sprawozdanie","Lutownica","Oscyloskop"];
 const costs=[1,5,4,3,1,2],reach=[730,700,360,330,186,680];
 const descriptions=["Seria trzech piór, po 1 jedn.","Przytrzymaj, by wywołać eksplozję • 5 jedn.","Powrót zadaje obrażenia • koszt 4, złapanie zwraca 1","Pięć kartek • największa moc z bliska • 3 jedn.","Krótki płomień podpala grupę • 1 jedn.","Przebija i spowalnia przybory • 2 jedn."];
 const foes=["Skibko","Askirka","Gagan","Łukaszewicz","Angielka"];
 const colors=["#54e6b7","#cf91ff","#5aceff","#ff8c67","#f05289"];
 const attacks=["Turbiny i boczny wiatr","Orbity i zmienna grawitacja","Fale i cykl Carnota","Namierzanie i bryły CAD","Kartkówka i latające słowniki"];
 const forms=["Gołąb zwyczajny","Gołąb laboratoryjny","Gołąb elektryczny","Gołąb cybernetyczny","Gołąb termodynamiczny","Gołąb inżynierski","Inżynier Gołąb","Gołąb transcendentalny","Istota wszechpolitechniczna","Zięba-Zaręba"];
 const curses=["Śliska posadzka","Zajęcia w ciemnościach","Podwójne kolokwium","Przeciwnicy w pośpiechu"];
 const classes=["Student pierwszego roku","Sesja","Kampania wrześniowa","Doktorat"];
 const stages=["Ucieczka z wydziału","Oblężenie kampusu","Pierwsze starcie","Drugie starcie","Egzamin","Stratosfera","Wykład Zaręby"];
 const duration=[75,125,85,85,85,40,60];
 const cards=["Większa moc +30%","Szybszy lot +18%","Magnes +60 px","Szybkostrzelność +30%","Pancerz na etap","Większy magazynek +20 i zapas","Serce i leczenie +1","Pomocnik • dodatkowy ostrzał"];
 const risks=["Juwenalia • ×2 siły, opóźnienie ruchu","Piąta kawa • +70% szybkości, dryf","Ściąga • ∞ amunicji, −1 maks. ♥ i −25% obrażeń broni","Wiedza • dłuższe ostrzeżenia, −20% siły","Kebab • pełne leczenie, większy cel","Stypendium • dwie karty, +30% HP bossów"];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rand=n=>Math.floor(Math.random()*n),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function pick(list,n){let a=list.slice(),out=[];while(a.length&&out.length<n)out.push(a.splice(rand(a.length),1)[0]);return out}
 const form=n=>[1,2,3,4,5,6,7,10,15,20].filter(v=>v<=n).length-1;
 function plan(r){
  const n=r.semester,ids=pick([0,1,2,3,4],5);
  r.groups=n===7?[[4],[],[0,1,2,3]]:n>=4?[[ids[0]],[ids[1]],[ids[2],ids[3]]]:ids.slice(0,3).map(i=>[i]);
  r.curse=n>=3?rand(4):-1;r.anomaly=n>=11?(r.curse+1+rand(3))%4:-1;
  r.stage=0;r.beforeLoss=r.loss;r.kills=0;r.tab="ready";
  r.bag=pick([0,1,2,3,4,5,6,7,8],n>=5?5:9)
 }
 function fresh(weapon,mode,variants){
  const hp=[5,3,2,1][mode];
  const r={weapon,mode,variants,hp,max:hp,level:1,semester:1,bosses:0,ects:0,cash:0,seconds:0,conditions:0,
   perks:Array(8).fill(0),risks:[],revive:false,discount:false,loss:0,used:false,won:[],nextXP:16};
  plan(r);return r
 }
 function available(r){
  return [0,1,2,3,4,5,6,7].filter(i=>!(r.mode===3&&i===6)&&
   !(i===4&&r.perks[4]>=3)&&!(i===5&&r.risks.includes(2))&&
   !((i===1||i===2)&&r.perks[i]>=4))
 }
 function give(r,n){
  r.perks[n]++;
  if(r.live){
   if(n===4)r.live.shield++;
   if(n===5){r.live.maxAmmo+=20;r.live.ammo+=20}
  }
  if(n===6&&r.mode!==3){r.max++;r.hp++}
 }
 function risk(r,n){
  r.risks.push(n);
  if(n===2){r.max=Math.max(1,r.max-1);r.hp=Math.min(r.hp,r.max)}
  if(n===4)r.hp=r.max;
  if(n===5)pick(available(r),2).forEach(i=>give(r,i))
 }
 function credit(r,v){r.ects+=v;r.cash+=v}
 function stats(r){
  let n=r.semester;
  return {hp:([1,1.4,1.9,2.5,3.2,4,5][n-1]??(5+.85*(n-7)))*[.75,1,1.16,1.27][r.mode],
    speed:Math.min(1.8,1+.1*(n-1))*[.82,1,1.14,1.23][r.mode],
    count:Math.min(3,1+.25*(n-1))}
 }
 function init(r){
  const idx=r.stage,world=idx===1,ids=r.groups[idx-2]||[],n=r.semester;
  const s={r,t:0,idx,width:world?1440:800,height:world?900:500,p:{x:world?720:400,y:world?450:375,vx:0,vy:0},inv:1.75,fire:0,dash:0,boost:0,
    shots:[],enemies:[],bullets:[],marks:[],items:[],fx:[],ammo:36+r.perks[5]*20,maxAmmo:36+r.perks[5]*20,heat:0,shield:r.perks[4],charge:0,
    ids,scale:stats(r),spawn:0,supply:3,attack:2,hazard:3,helper:0,law:"",freeze:0,msg:"",until:0,wave:0,reason:"",id:0};
  const add=(x,y,k,hp,rad,boss=-1)=>{
   const a={x,y,k,rad,id:++s.id,boss,max:Math.ceil(hp*s.scale.hp),next:1+Math.random()*1.5,phase:1,vx:0,vy:0};a.hp=a.max;if(k>=5&&k<=7)a.hack=k===5?22:29;s.enemies.push(a);return a
  };
  s.add=add;
  if(world)[[235,207],[1170,218],[820,731]].forEach(([x,y],i)=>add(x,y,5+i,180,51));
  ids.forEach((b,i)=>{
   const multi=ids.length>1,x=multi?(i%2?676:124):400,y=i>1?395:112;
   const a=add(x,y,8,Math.round((multi?1250:2170)*(r.risks.includes(5)?1.3:1)),multi?54:69,b);
   a.base=x;a.slot=i;
   if(b===0)for(let j=0;j<3;j++)add(multi?150+j*76:210+j*190,multi?235:225,9,24,24)
  });
  if(idx===6)add(400,135,10,1,79);
  s.fireForm=r.variants.fire||n>=6;s.absolute=r.variants.absolute||n>=6;
  return s
 }
 function tell(s,msg){s.msg=msg;s.until=s.t+1.6}
 function hurt(s,cause){
  const r=s.r;if(s.inv>0||r.hp<=0)return;
  s.inv=[3.5,2.4,1.4,1][r.mode]+(s.idx===0&&r.mode<2?.55:0);
  if(s.shield){s.shield--;tell(s,"IMMUNITET");return}
  r.loss++;r.hp--;s.reason=cause;tell(s,"−1 ♥  "+cause);
  if(!r.hp&&r.revive&&r.mode!==3){r.revive=false;r.used=true;r.conditions++;r.hp=Math.min(r.max,2);tell(s,"Warunek zaliczony")}
 }
 function bullet(s,a,ang,v,k,life=5){
  if(s.bullets.length>240)return;
  const speed=v*s.scale.speed;
  s.bullets.push({x:a.x,y:a.y,vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed,k,life,time:0})
 }
 function ring(s,a,num,v,k){
  for(let i=0;i<num;i++)bullet(s,a,6.283*i/num+s.t*.7,v,k)
 }
 function warning(s,x,y,w,h,k,wait=.95,live=.38){
  s.marks.push({x,y,w,h,k,start:s.t+wait+(s.r.risks.includes(3)?.38:0),live})
 }
 function volley(s,a){
  const {p,r,t}=s,b=a.boss,ang=Math.atan2(p.y-a.y,p.x-a.x),f=a.phase>1,m=s.ids.length>1;
  const gap=r.semester>=2?.63:.5;
  if(b>=0&&a.phase===1&&a.hp<=a.max*(r.mode===3?.85:gap)||b===1&&s.absolute&&a.phase===2&&a.hp<=a.max*.24){
   a.phase++;s.freeze=1.55;s.rage=a;s.inv=1.25;s.bullets=[];s.marks=[];return
  }
  if(t<a.next)return;
  a.next=t+(m?3.4:2.05)*(f?.78:1);if(s.idx===1)a.next=t+(a.k===5?3.7:3.1)-.35*(3-s.enemies.filter(e=>e.k>=5).length);
  switch(b){
   case 0:
    if(f)ring(s,a,6,89,"iskra");
    for(let i=0;i<(f?3:1);i++)bullet(s,a,ang+(i-1)*.52,98,"tornado",5);
    if(f)warning(s,p.x,250,62,500,"sieć");break;
   case 1:
    ring(s,a,m?6:f?14:9,105,"pole");
    warning(s,p.x,250,54,500,"piorun");
    if(a.phase===3)warning(s,400,p.y,800,48,"piorun");break;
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
    if(f){warning(s,400,p.y,800,64,"HOMEWORK");if(r.variants.soul||r.semester>=6)bullet(s,a,ang,92,"McSoul",6)}
    break;
   default:
    if(a.k===10){
     const intense=t>50;
     a.next=t+(intense?.85:1.5);
     ring(s,a,intense?13:9,105,t%4<2?"linijka":"opornik");
     if(t>9)warning(s,p.x,p.y,145,124,"mm");
     if(t>21)bullet(s,a,ang,134,"sin");
     if(t>36)warning(s,400,p.y,800,40,"RAPORT");
    }else if(a.k===5)ring(s,a,7,82,"pole");
    else if(a.k===6){
     bullet(s,a,ang,124,"rakieta");
     for(const side of [-1,1])bullet(s,a,ang+side*.58,118,"radar",2.4)
    }
    else if(a.k===7)warning(s,p.x,p.y,142,142,"USOS");
    else if(a.k===2)bullet(s,a,ang,150,"7")
  }
 }
 function hit(s,a,power){
  if(a.dead||a.hack>0)return;
  if(a.k===10){if(s.t>s.until)tell(s,["Błąd pomiarowy","Brak strony tytułowej","Sprawozdanie odrzucone"][rand(3)]);return}
  if(a.boss===0&&s.enemies.some(b=>b.k===9&&!b.dead)){tell(s,"Najpierw generatory!");return}
  a.hp-=power;a.flash=s.t+.09;
  if(a.hp>0)return;
  a.dead=true;const r=s.r;
  credit(r,a.boss>=0?36:a.k>=5&&a.k<9?12:a.elite?5:1);
  if(a.k<5)r.kills++;
  if(a.boss>=0){r.bosses++;if(!r.won.includes(a.boss))r.won.push(a.boss)}
  if(a.k===4)ring(s,a,5,86,"kartka");
  if(a.k===7)tell(s,"USOS przestał odpowiadać. Jak zwykle.");
  if(r.semester>=2&&Math.random()<.2)ring(s,a,7,91,"iskra");
  if(!r.risks.includes(2)&&Math.random()<.035)s.items.push({x:a.x,y:a.y,k:"bread",life:12})
 }
 function targetable(s,a,w){
  return !a.dead&&!a.hack&&a.k!==10&&D(a,s.p)<=reach[w]+a.rad&&
    !(a.boss===0&&s.enemies.some(b=>b.k===9&&!b.dead))
 }
 function canFire(s){return s.enemies.some(a=>targetable(s,a,s.r.weapon))}
 function shoot(s,k,helper=false){
  const {r,p}=s,weapon=helper?0:r.weapon;
  const targets=s.enemies.filter(a=>targetable(s,a,weapon));
  if(!k.aim&&!targets.length)return;
  let target=k.aim||targets.sort((a,b)=>D(a,p)-D(b,p))[0]||{x:p.x,y:0};
  let ang=Math.atan2(target.y-p.y,target.x-p.x);
  const power=(1+.28*(r.level-1)+form(r.semester)*.055)*(1+.30*r.perks[0])*(r.risks.includes(2)?.75:1)*(r.risks.includes(0)?2:1)*(r.risks.includes(3)?.8:1);
  const dmg=[5,32,12,4.6,3.8,11][weapon]*power*(helper?.45:1);
  if(!helper){
   if(weapon===0)s.burst=((s.burst||0)+1)%3;
   s.fire=[s.burst ? .075 : .39,.48,.62,.61,.13,.44][weapon]/(1+.30*r.perks[3]);
   if(!r.risks.includes(2))s.ammo-=costs[weapon];
  }
  for(let i=weapon===3?-2:0;i<=(weapon===3?2:0);i++){
   const v=[595,480,455,545,400,560][weapon],dir=ang+i*.175;
   s.shots.push({x:p.x+(helper?25:0),y:p.y,dir,v,dmg,weapon,life:[1.6,2,1.45,.64,.49,1.7][weapon],time:0,hit:new Set()})
  }
 }
 function step(s,k,dt){
  const {r,p,idx,scale}=s,n=r.semester;
  if(s.freeze>0){s.freeze-=dt;return}
  r.seconds+=dt;s.t+=dt;
  const t=s.t,curse=i=>r.curse===i||r.anomaly===i;
  const alive=b=>s.enemies.find(a=>a.boss===b&&!a.dead);
  const sk=alive(0),ask=alive(1),gag=alive(2);
  const physics=ask&&ask.phase>=2?Math.floor(t/4)%4:-1;
  s.law=["g = 0","CZAS × 0,25","ODWRÓCENIE","TARCIE = 0"][physics]||"";
  const cycle=gag&&gag.phase>=2?Math.floor(t/5)%4:-1;
  s.carnot=["Rozprężanie T","Rozprężanie Q","Sprężanie T","Sprężanie Q"][cycle]||"";
  const d=dt*(physics===1?.25:1)*(curse(3)?1.15:1);
  s.inv-=dt;s.fire-=dt;s.dash-=dt;s.boost-=dt;
  const speed=220*(1+Math.min(.72,r.perks[1]*.18)+form(n)*.02)*(r.risks.includes(1)?1.7:1);
  let mx=k.target?k.target.x-p.x:k.x,my=k.target?k.target.y-p.y:k.y;
  let length=Math.hypot(mx,my);
  if(length>.1){mx/=length;my/=length;if(physics===2){mx=-mx;my=-my}}
  if(k.target&&length<5)mx=my=0;
  if(k.dash&&s.dash<=0){s.boost=.17;s.inv=Math.max(s.inv,.37);s.dash=3;s.bx=mx||(!my?1:0);s.by=my}
  k.dash=false;
  mx*=k.throttle??1;my*=k.throttle??1;
  const blend=Math.min(1,dt*(r.risks.includes(0)?4:curse(0)?6:24));
  if(physics===3||physics===0){p.vx=clamp(p.vx+mx*dt*450,-260,260);p.vy=clamp(p.vy+my*dt*450,-260,260)}
  else{p.vx+=(mx*speed-p.vx)*blend;p.vy+=(my*speed-p.vy)*blend}
  const dx=400-p.x,dy=250-p.y,dist=Math.hypot(dx,dy)||1;
  let force=ask?(ask.phase>1?97:28):0;
  if(cycle===1)force-=76;if(cycle===3)force+=93;
  p.x+=dt*((s.boost>0?s.bx*780:p.vx)+force*dx/dist+(sk?Math.sin(t*2)*96:0)+(r.risks.includes(1)?Math.sin(t*12)*58:0));
  p.y+=dt*((s.boost>0?s.by*780:p.vy)+force*dy/dist);
  s.border=cycle===2?65:0;
  p.x=clamp(p.x,24+s.border,s.width-24-s.border);p.y=clamp(p.y,59+s.border,s.height-51-s.border);
  if(ask&&ask.phase>1&&dist<31)hurt(s,"Osobliwość");
  if(gag&&s.fireForm){s.heat+=dt*(3.7-form(n)*.16);if(s.heat>=100){hurt(s,"Przegrzanie");s.heat=55}}
  const infinite=r.risks.includes(2),empty=!infinite&&s.ammo<costs[r.weapon];
  if(k.fire&&s.fire<=0&&!empty&&(k.aim||canFire(s))){
   if(r.weapon===1)s.charge+=dt*(1+.30*r.perks[3]);
   if(r.weapon!==1||s.charge>.65){shoot(s,k);s.charge=0}
  }else if(!k.fire)s.charge=0;
  if((r.perks[7]||form(n)>=6)&&t>s.helper){s.helper=t+.52/(1+r.perks[7]*.5);shoot(s,{},true) }
  // A small emergency ration cannot trigger extra health or cooling drops.
  if(empty){
   s.dry=(s.dry||0)+dt;
   if(s.dry>=2.4){s.ammo+=6;s.dry=0;tell(s,"Rezerwa +6")}
  }else s.dry=0;
  if(t>=s.supply){
   s.supply=t+4;
   if(!infinite)s.items.push({x:clamp(p.x+rand(410)-205,55,s.width-55),y:clamp(p.y+rand(350)-175,85,s.height-70),life:13,k:"bread"});
   if(gag&&s.fireForm)s.items.push({x:80+rand(640),y:110+rand(300),life:10,k:"ice"});
   if(rand(r.mode>1?8:4)===0||r.mode<2&&(Math.floor(t/4)%(r.mode===0?2:4)===0))s.items.push({x:clamp(p.x+25,40,s.width-40),y:p.y,life:8,k:"heart"});
   if(n>=5)s.items.push({x:80+rand(640),y:100+rand(310),life:9,k:"fake"})
  }
  for(const a of s.items){
   a.life-=dt;
   if(a.k==="bread"&&(infinite||s.ammo>=s.maxAmmo))continue;
   const dist=D(a,p);
   if(a.k!=="fake"&&r.perks[2]&&dist<35+Math.min(240,60*r.perks[2])&&dist>35){
    a.x+=(p.x-a.x)*dt*560/dist;a.y+=(p.y-a.y)*dt*560/dist
   }
   if(dist<(a.k==="fake"?22:35+form(n)*3)){
    if(a.k==="fake")hurt(s,"Fałszywy przedmiot");
    if(a.k==="heart"&&r.hp===r.max)continue;
    if(a.k==="heart")r.hp=Math.min(r.max,r.hp+1);
    if(a.k==="ice")s.heat=Math.max(0,s.heat-42);
    if(a.k==="bread")s.ammo=Math.min(s.maxAmmo,s.ammo+15);
    a.life=0
   }
  }
  s.items=s.items.filter(a=>a.life>0);
  if(t>=s.spawn&&(idx<=1||idx===5)){
   const strength=idx===1?3-s.enemies.filter(a=>a.k>=5).length:0;
   s.spawn=t+(idx===5?1.12:idx===1?2.45:1.12-.07*Math.min(4,Math.floor(t/15)))/(scale.count*(1+Math.min(1,t/280)+strength*.15));s.wave++;
   if(s.enemies.length<38){
    const ang=Math.random()*6.28,kind=idx===5?11:rand(5),elite=idx===0?s.wave%8===0:n>=2&&rand(6)===0;
    let x=clamp(p.x+Math.cos(ang)*395,20,s.width-20),y=clamp(p.y+Math.sin(ang)*395,68,s.height-60);
    if(Math.hypot(x-p.x,y-p.y)<165){x=p.x<s.width/2?s.width-33:33}
    let a=s.add(x,idx===5?33:y,kind,idx===0?(elite?30:[12,12,14,16,18][kind]):elite?24:8,elite?23:16);a.elite=elite;a.vx=75*Math.cos(ang);a.vy=75*Math.sin(ang)
   }
  }
  if(t>=s.hazard){
   if(s.ids.length>1){
    const tag=sk&&ask?"elektryczny wir":sk&&gag?"huragan":ask&&alive(3)?"rakieta EM":gag&&alive(3)?"nalot cieplny":"egzamin";
    warning(s,p.x,p.y,128,105,tag,1.3);
   }
   s.hazard=t+(curse(2)?2.7:5);
   if(n>=3||idx===0)warning(s,p.x,p.y,idx===0?215:90,34,"przewód");
   if(n>=6)bullet(s,{x:p.x,y:27},Math.PI/2,125,"linijka");
   if(ask&&ask.phase>=3)ring(s,{x:400,y:250},9,110,"pole")
  }
  for(const a of s.enemies){
   if(a.dead)continue;
   if(a.burn>t){
    hit(s,a,a.burnPower*dt);
    if(a.dead)continue
   }
   if(a.hack>0&&D(p,a)<178)a.hack=Math.max(0,a.hack-dt);
   if(a.k<5||a.k===11){
    const v=(a.elite?83:52)*scale.speed*(a.slow>t?.45:1),dist=D(p,a)||1;
    if(a.k===0){a.x+=a.vx*d;a.y+=a.vy*d;if(a.x<16||a.x>s.width-16)a.vx*=-1;if(a.y<60||a.y>s.height-55)a.vy*=-1}
    else if(a.k===11){a.y+=d*133;if(a.y>490)a.dead=true}
    else if(a.k!==2||dist>210){a.x+=(p.x-a.x)*d*v/dist;a.y+=(p.y-a.y)*d*v/dist}
    if(n>=3)a.hp=Math.min(a.max,a.hp+d*.45)
   }
   if(a.k===8&&s.ids.length===1)a.x=400+Math.sin(t*.87)*163;
   if(a.k===2||a.k>=5&&a.k!==11&&(a.k>=8||D(p,a)<510))volley(s,a);
   if(a.k===3&&a.next<t){warning(s,a.x,a.y,135,20,"kabel");a.next=t+4}
   if(a.elite&&n>=5&&a.next<t){bullet(s,a,Math.atan2(p.y-a.y,p.x-a.x),132,"7");a.next=t+2}
   if(D(p,a)<a.rad+(r.risks.includes(4)?18:10))hurt(s,a.boss>=0?foes[a.boss]:"Kolizja")
  }
  for(const b of s.shots){
   b.life-=dt;b.time+=dt;
   if(b.weapon===2&&b.time>.69){
    if(!b.returning){b.returning=true;b.hit.clear()}
    b.dir=Math.atan2(p.y-b.y,p.x-b.x);
    if(D(b,p)<20){if(!infinite)s.ammo=Math.min(s.maxAmmo,s.ammo+1);b.life=0;continue}
   }
   const v=b.dir+(b.weapon===5?Math.sin(b.time*23)*.75:0);
   b.x+=Math.cos(v)*dt*b.v;b.y+=Math.sin(v)*dt*b.v;
   for(const a of s.enemies){
    if(a.dead||a.hack||b.hit.has(a.id)||D(a,b)>a.rad+(b.weapon===4?24:9))continue;
    b.hit.add(a.id);hit(s,a,b.dmg);
    if(b.weapon===1){
     s.fx.push({x:a.x,y:a.y,end:t+.32});
     for(const e of s.enemies)if(e!==a&&D(a,e)<138)hit(s,e,b.dmg*.8)
    }
    if(b.weapon===4){a.burn=t+1.4;a.burnPower=b.dmg*2}
    if(b.weapon===5&&a.k<5)a.slow=t+1.5;
    if(b.weapon!==2&&b.weapon!==5&&b.weapon!==4){b.life=0;break}
   }
  }
  s.fx=s.fx.filter(a=>a.end>t);
  s.shots=s.shots.filter(b=>b.life>0);
  for(const b of s.bullets){
   b.life-=d;b.time+=d;
   if((b.k==="rakieta"&&b.time<1.6)||b.k==="McSoul"){
    const ang=Math.atan2(p.y-b.y,p.x-b.x),v=Math.hypot(b.vx,b.vy);b.vx=Math.cos(ang)*v;b.vy=Math.sin(ang)*v
   }
   if(b.k==="pole"){let a=d*1.1;[b.vx,b.vy]=[b.vx*Math.cos(a)-b.vy*Math.sin(a),b.vx*Math.sin(a)+b.vy*Math.cos(a)]}
   if(ask&&ask.phase>1){b.vx+=(400-b.x)*d*.32;b.vy+=(250-b.y)*d*.32}
   b.x+=b.vx*d+(b.k==="sin"?Math.sin(t*12)*d*194:0);b.y+=b.vy*d;
   if(D(p,b)<(b.k==="tornado"?34:16)+(r.risks.includes(4)?6:0)){hurt(s,b.k);b.life=0}
  }
  s.bullets=s.bullets.filter(b=>b.life>0);
  for(const a of s.marks)if(t>=a.start&&t<=a.start+a.live&&Math.abs(p.x-a.x)<a.w/2&&Math.abs(p.y-a.y)<a.h/2)hurt(s,a.k);
  s.marks=s.marks.filter(a=>t<a.start+a.live);
  s.enemies=s.enemies.filter(a=>!a.dead);
  if(idx===1&&s.enemies.filter(a=>a.k<5).length>20){
   const far=s.enemies.filter(a=>a.k<5).sort((a,b)=>D(a,p)-D(b,p)).slice(20);s.enemies=s.enemies.filter(a=>!far.includes(a))
  }
  if(idx===6&&t>49&&Math.floor(t*2)!==Math.floor((t-dt)*2))bullet(s,{x:rand(740)+30,y:46},Math.PI/2,135,"kartka");
  if(!r.hp)return "death";
  if(idx===0&&t>=duration[0]||idx===1&&!s.enemies.some(a=>a.k>=5)||idx>=2&&idx<=4&&!s.enemies.some(a=>a.k===8)||idx===5&&t>=40||idx===6&&t>=60)return "pass";
  if(idx<6&&r.ects>=r.nextXP){r.nextXP+=22+8*n;return "level"}
 }
 return {available,canFire,costs,weapons,descriptions,foes,colors,attacks,forms,curses,classes,stages,duration,form,fresh,plan,pick,stats,init,step,credit,give,risk,cards,risks,clamp}
})();
