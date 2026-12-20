// Campaign simulation, independent of ballot data. Coordinates in a 720 × 480 arena.
window.Pigeon=(()=>{
 const bosses=[
  [14,"Skibko","Władca energetyki wiatrowej","Warunki wietrzne są dzisiaj wyjątkowo korzystne.","Rozbij trzy generatory. Kontroluj dryf.","#6ff6cf"],
  [1,"Askirka","Naruszenie praw fizyki","Gołąb nie powinien latać. Udowodnię to.","Unikaj piorunów. Uważaj na zmianę biegunów.","#e99aff"],
  [5,"Gagan","Katastrofa termodynamiczna","Proszę wyznaczyć parametry przemiany.","Znajdź lukę między falami.","#59ddff"],
  [9,"Łukaszewicz","Towarzysz lotnictwa","Towarzysz student, разрешения на взлёт нет.","Zejdź z celownika. Rakieta zawróci w stronę eskorty.","#ff697a"]
 ];
 const cards=[
  ["🥖","Bagietka francuska","Dodatkowe serce na stałe podczas lotu."],
  ["💩","Biegunka bojowa","Dwukrotnie szybszy ostrzał."],
  ["🪽","Skrzydła Erasmusa","Lot w bok szybszy o 40%."],
  ["🛡️","Immunitet studencki","Pierwsze trafienie w każdym etapie bez obrażeń."],
  ["🧲","Magnetyczny dziób","Przyciąga serca z większej odległości."],
  ["🐣","Gołąb pomocniczy","Drugi ptak sam ostrzeliwuje cele."],
  ["☕","Kawa z automatu","Świat zwalnia na pierwsze 6 sekund walki i wznoszenia."],
  ["📜","Warunek","Jednorazowy powrót z dwoma sercami."]
 ];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function sample(a){
  const pool=a.slice(),out=[];
  while(out.length<3)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  return out
 }
 function init(fire=false,absolute=false){
  return {fire,absolute,hp:3,max:3,damage:0,hits:0,bread:0,rings:0,ammo:4,dean:false,bonus:false,
   skills:[],used:false,won:[],order:sample([0,1,2,3]),round:0,seq:0};
 }
 function info(s){
  const a=bosses[s.id].slice();
  if(s.id===1&&s.absolute){a[1]="Absolute Askirka";a[2]="Fizyka absolutna";a[4]="Podwójne wyładowania. Szukaj przerwy!"}
  if(s.id===2&&s.fire){a[2]="Butrymska kotłownia";a[3]="Temperatura krytyczna. Gołąb przechodzi w stan pieczony.";a[4]="Unikaj tłoków i ognia.";a[5]="#ff9a42"}
  return a
 }
 const courses=[215,265,233,178,235,284,208,245];
 const cars=["AUTO","STUDENT","RAPORT","AUTO","STUDENT","RAPORT","AUTO","DZIEKAN"];
 const threats=["TORNADO","WYŁADOWANIE","TSUNAMI","NAMIERZANIE"];
 function enter(s,scene){
  Object.assign(s,{scene,t:0,x:360,y:360,v:0,inv:0,lock:0,shot:0,auto:0,helper:0,objects:[],bolts:[],msg:"",until:0,
   shield:s.skills.includes(3),timer:0,wind:0,reverse:false,freeze:0,burst:0,flash:0,warning:"",aim:null});
  const obj=(kind,at,x,y,extra={})=>s.objects.push({kind,at,x,y,...extra});
  if(scene==="fly"){
   s.x=150;s.y=230;
   courses.forEach((y,i)=>obj("gate",2.5+i*2.22,0,y,{i}));
  }
  if(scene==="raid"){
   s.y=310;
   cars.forEach((label,i)=>obj("target",0,[148,352,558,158,379,574,185,468][i],[125,130,130,243,235,241,348,356][i],{i,label,base:[148,352,558,158,379,574,185,468][i]}));
   for(let i=0;i<4;i++)obj("loaf",0,95+i*174,295);
  }
  if(scene==="boss"||scene==="space"){
   obj("heart",5,160,-20);obj("heart",12,560,-20);
  }
  if(scene==="boss"){
   s.id=s.order[s.round];s.life=s.id===0?36:35;s.total=s.life;
   s.returning=null;s.escort=2;
   for(let i=0;i<10;i++){
    const at=2.7+i*(2.15-.09*s.round),lane=[2,0,3,1,4,2,0,4,1,3][i],x=88+136*lane;
    if(s.id===0)obj("twister",at,x,0,{i});
    if(s.id===1){
     obj("bolt",at,x,0,{i});
     if(s.absolute||i%3===2)obj("bolt",at,88+136*((lane+2)%5),0,{i});
    }
    if(s.id===2){
     const gap=[232,444,320,520,308,178,388,540,315,198][i];
     obj("wall",at,gap,0,{i});
     if(s.fire&&i%2)obj("piston",at+.85,720-gap,0,{i});
    }
    if(s.id===3)obj("missile",at,x,0,{i});
   }
  }
  if(scene==="space"){
   for(let i=0;i<8;i++)obj("debris",2+i*1.55,[360,190,490,300,600,390,170,500][i],0,{i});
  }
 }
 function upgrade(s,n){
  s.skills.push(n);
  if(n===0){s.max++;s.hp++}
 }
 function choices(s){return sample(cards.map((_,n)=>n).filter(n=>!s.skills.includes(n)))}
 function alert(s,msg,hz,sound){s.msg=msg;s.until=s.t+1;sound(hz)}
 function hurt(s,sound){
  if(s.inv>0)return;
  s.inv=1.35;
  if(s.shield){s.shield=false;alert(s,"IMMUNITET!",740,sound);return}
  s.hp--;s.damage++;alert(s,"−1 ♥",82,sound);
  if(s.hp===0&&s.skills.includes(7)&&!s.used){s.used=true;s.hp=2;alert(s,"WARUNEK • +2 ♥",1046,sound)}
 }
 function act(s,sound){
  if(s.lock>0||s.freeze>0)return;
  if(s.scene==="fly"){s.v=-235;s.lock=.13;sound(530)}
  if(s.scene==="raid"){
   if(!s.ammo){alert(s,"ZBIERZ CHLEB",150,sound);return}
   s.ammo--;s.lock=.38;s.bolts.push({x:s.x,y:s.y-52,at:s.t+.55});sound(320)
  }
  if(s.scene==="boss"||s.scene==="space"||s.scene==="final"){
   if(s.scene==="final"&&s.t>=12)return;
   s.lock=s.scene==="boss"?(s.skills.includes(1)?.8:1.55):.42;shoot(s,s.x,1);sound(430)
  }
 }
 function shoot(s,x,power){
  const end=s.scene==="boss"?(s.id===0?[165,360,555][clamp(3-Math.ceil(s.life/12),0,2)]:bossX(s)):360;
  s.bolts.push({x,y:s.y-20,at:s.t+.39,start:s.t,end,power})
 }
 function bossX(s){return s.id===0?[165,360,555][clamp(3-Math.ceil(s.life/12),0,2)]:360+Math.sin(s.t*1.2)*94}
 function step(s,dt,k,sound){
  const skill=n=>s.skills.includes(n),scene=s.scene;
  s.timer+=dt;
  const slow=skill(6)&&s.timer<6&&["space","boss"].includes(scene);
  if(s.freeze>0){s.freeze-=dt;return}
  const d=slow?dt*.62:dt;
  s.t+=d;const t=s.t;
  s.inv-=d;s.lock-=dt;
  if(scene==="intro")return t>=8?"fly":null;
  if(scene==="alarm")return t>=5?"versus":null;
  if(scene==="versus")return t>=3?"boss":null;
  if(scene==="fly"){
   s.v=Math.min(305,s.v+470*dt);s.y+=s.v*dt;
   if(s.y<78||s.y>394){s.y=clamp(s.y,78,394);s.v=s.y===394?-218:70}
   for(const a of s.objects){
    a.x=150+(a.at-t)*210;
    if(!a.done&&t>=a.at){
     a.done=true;const e=Math.abs(s.y-a.y);
     if(e>94)hurt(s,sound);
     else{if(e<65){s.bread++;sound(860)}if(e<43)s.rings++}
    }
   }
   if(!s.hp)return "glass";
   if(t>=20)return "raid";
   return
  }
  if(scene==="raid"){
   if(k.point){s.x=clamp(k.point.x,44,676);s.y=clamp(k.point.y+52,105,414)}
   else{s.x=clamp(s.x+k.dx*dt*330,44,676);s.y=clamp(s.y+k.dy*dt*330,105,414)}
   for(const a of s.objects){
    if(a.done)continue;
    if(a.kind==="loaf"){
     if(t>=(a.ready||0)&&s.ammo<6&&Math.hypot(s.x-a.x,s.y-52-a.y)<40){a.ready=t+3;s.ammo=Math.min(6,s.ammo+3);alert(s,"+3 ŁADUNKI",760,sound)}
    }else{
     a.x=a.base+Math.sin(t*1.3+a.i)*(a.label==="RAPORT"?0:a.i===7?105:45);
     if(a.label==="STUDENT"&&Math.hypot(s.x-a.x,s.y-52-a.y)<92)a.x+=Math.sign(a.x-s.x)*20;
    }
   }
   for(const b of s.bolts){
    if(b.done||b.at>t)continue;b.done=true;
    const a=s.objects.find(a=>!a.done&&a.kind==="target"&&(a.i!==7||t>=16)&&Math.hypot(a.x-b.x,a.y-b.y)<48);
    if(a){a.done=true;s.hits++;if(a.i===7)s.dean=true;alert(s,s.dean&&a.i===7?"INCYDENT DYPLOMATYCZNY":"TRAFIONY!",880,sound)}
    else alert(s,"PUDŁO",170,sound)
   }
   if(t>=25)return "alarm";
   return
  }
  if(scene==="final"&&t>=25)return "flock";
  if(scene==="boss"){
   s.wind=s.id===0?Math.cos(t*2)*128:s.id===1?(360-s.x)*.31:0;
   s.reverse=s.id===1&&((t>5&&t<7.7)||(t>14&&t<16.6));
   if(s.id===1&&t>=9.55&&t-d<9.55)s.freeze=.6;
  }
  if(s.freeze<=0){
   const speed=skill(2)?560:395;
   const move=k.point?clamp((k.point.x-s.x)/dt,-speed,speed):k.dx*speed;
   s.x=clamp(s.x+move*dt*(s.reverse?-1:1)+s.wind*d,42,678);
  }
  if((scene==="boss"||scene==="space")&&s.freeze<=0){
   if(t>=s.auto){shoot(s,s.x,1);s.auto=t+(skill(1)?.31:.62)}
   if(skill(5)&&t>=s.helper){shoot(s,s.x+34,1);s.helper=t+.95}
  }
  for(const b of s.bolts){
   if(b.done||b.at>t)continue;b.done=true;
   if(scene==="boss"){s.life=Math.max(0,s.life-b.power);s.flash=t+.09}
   if(scene==="final")alert(s,["Odporność na obrażenia","Błąd pomiarowy","Brak strony tytułowej","Sprawozdanie odrzucone"][s.seq++%4],155,sound);
  }
  s.bolts=s.bolts.filter(b=>!b.done);
  if(scene==="final")return;
  for(const a of s.objects){
   if(a.done)continue;
   const left=a.at-t;
   if(a.kind==="heart"){
    a.y=360-left*155;
    if(Math.abs(left)<.3&&Math.abs(a.x-s.x)<(skill(4)?195:48)&&s.hp<s.max){a.done=true;s.hp++;alert(s,"+1 ♥",990,sound)}
    continue
   }
   if(left>1.55)continue;
   if(a.kind==="missile"&&left>.65)a.x=s.x;
   a.y=360-left*185;
   if(a.kind==="debris"){
    const b=s.bolts.find(b=>!b.done&&Math.abs(b.x-a.x)<55&&Math.abs(340-(t-b.start)*560-a.y)<28);
    if(b){b.done=true;a.done=true;sound(650);continue}
   }
   if(left>0)continue;
   a.done=true;
   const gap=Math.abs(a.x-s.x);
   if(a.kind==="wall"?gap>109:gap<(a.kind==="debris"?50:65))hurt(s,sound);
   else if(a.kind==="missile"&&s.escort>0){s.escort--;s.returning={at:t,x:a.x,to:s.escort===1?609:111};s.life=Math.max(0,s.life-3);alert(s,"ESKORTA −1",640,sound)}
  }
  if(!s.hp)return "glass";
  if(scene==="boss"&&s.life<=0){s.won.push(s.id);s.hp=Math.min(s.max,s.hp+1);return "upgrade"}
  if(scene==="space"&&t>=15)return "final";
 }
 return {init,enter,step,act,upgrade,choices,info,bosses,cards,bossX,threats,clamp};
})();
