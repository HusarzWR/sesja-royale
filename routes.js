window.Routes=(()=>{
 const missions=["WE • dotknij kolejno 1, 2, 3","Radar • zbierz 3 nadajniki poza wiązką","USOS • złap trzy pakiety","Linia 3 • leć obok autobusu","Kolokwium • weź arkusz i leć do wyjścia","Juwenalia • przetrwaj tłum","Remont • unikaj gruzu","Parking • zajmij wolne miejsce przed autem"]
 const sky=["Troposfera • burza","Stratosfera • rakiety","Mezosfera • meteory","Termosfera • lasery orbitalne","Egzosfera • grawitacja"]
 const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function start(s){
  const m=s.route[s.done],x=s.done===1?1010:380,y=s.done===2?660:240
  s.job={m,x,y,time:0,progress:0,event:0,cool:0,points:[]}
  const j=s.job
  for(let i=0;i<([3,3,3,1,2,0,0,1][m]);i++){
   const a=i*2.094+s.done
   j.points.push({x:x+Math.cos(a)*185,y:y+Math.sin(a)*150,tag:[""+(i+1),"📡","💾","🚌",i?"🚪":"📄","","","P"][m]})
  }
  if(m===3)j.points[0]={x:170,y:680,tag:"🚌"}
  if(m===4)j.points[1]={x:1200,y:740,tag:"🚪"}
 }
 function campus(s,dt,{warning,bullet,hurt,credit}){
  if(!s.job)start(s)
  const j=s.job,{p,r,t}=s,{m,points}=j,n=Math.min(7,r.semester),a=points[0]
  j.time+=dt;j.cool-=dt
  const near=D(p,j)<275
  if(j.time>=j.event){
   j.event=j.time+Math.max(.9,2.4-.14*n)
   if(m===6||n>=3&&s.done===2)warning(s,p.x,p.y,110,110,"gruz",1)
   if(m===5&&s.enemies.length<34)for(let i=0;i<3;i++)s.add(p.x<720?1380:60,p.y+i*35,1,8,17)
   if(m===4&&j.progress)bullet(s,j,Math.atan2(p.y-j.y,p.x-j.x),137,"rakieta")
  }
  if(m===1){
   j.angle=j.time*(1.15+.09*n)
   const dx=p.x-j.x,dy=p.y-j.y
   if(near&&j.cool<=0&&Math.abs(dx*Math.sin(j.angle)-dy*Math.cos(j.angle))<15&&dx*Math.cos(j.angle)+dy*Math.sin(j.angle)>0){
    j.cool=1.6;warning(s,p.x,p.y,166,140,"nalot",.9)
   }
  }
  if(m===2)points.forEach((v,i)=>{v.x+=Math.cos(t*2+i)*dt*113;v.y+=Math.sin(t*2+i)*dt*113})
  if(m===3){
   if(D(p,a)<164)j.progress+=dt
   a.x=170+66*j.progress;a.y=600+Math.cos(j.progress*.7)*80
  }else if(m===5||m===6)j.progress+=dt
  else{
   if(m===7){
    const limit=10-.45*n
    j.car={x:a.x+(j.x>700?-600:600)*(1-j.time/limit),y:a.y}
    if(j.time>limit){hurt(s,"Zajęty parking");j.time=0;j.event=0;a.y=900-a.y}
   }
   if(a&&D(p,a)<52&&!(m===1&&j.cool>0)){points.shift();j.progress++}
  }
  const goal=[3,3,3,16,2,18,17,1][m]
  s.tip=missions[m]+" • "+Math.floor(j.progress)+"/"+goal
  if(j.progress>=goal){
   credit(r,3);if(r.bird!==13)r.xp+=12;s.done++;s.job=null
   if(s.done===3)return true
   start(s)
  }
  return false
 }
 function orbit(s,dt,{warning,bullet,hurt}){
  const {p,t,r}=s,k=Math.min(4,Math.floor(t/12)),n=Math.min(7,r.semester)
  s.tip=sky[k]+" • "+Math.floor(t/60*100)+" km"
  const hard=r.mode===3
  s.wall=hard?408-2.45*t+10*Math.sin(t*2):427-1.85*t+7*Math.sin(t*2)
  s.corridor=hard?48:78
  const breeze=hard?1:.65
  s.tunnel=400+Math.sin(t*(hard?.81:.59))*248+Math.sin(t*1.52)*(hard?51:25)
  const safe=Math.abs(p.x-s.tunnel)<s.corridor
  if(p.y>s.wall&&!safe)hurt(s,"Sprawozdania")
  if(k===0)p.x+=Math.sin(t*3)*dt*90*breeze
  if(k===4){p.x+=dt*115*breeze*Math.sin(t*2);p.y+=dt*66*breeze*Math.cos(t*2)}
  if(t>=(s.storm||0)){
   s.storm=t+(hard?1.25-n*.075:1.52-n*.06)
   if(k===0||k===3)warning(s,p.x,250,k===3?92:58,500,k===3?"LASER":"⚡",1)
   if(k===1||k===4)bullet(s,{x:Math.random()*740+30,y:44},1.57,141,"rakieta")
   for(let i=0;i<(hard?4:3)+k;i++)bullet(s,{x:Math.random()*760+20,y:36},1.3+Math.random()*.54,hard?158+21*k:135+17*k,"meteor")
  }
  if(t>=(s.crossfire||2)){
   s.crossfire=t+(hard?3.6-.23*n:5.2-.18*n)
   const x=p.x>400?0:800
   for(let j=-1;j<=1;j++)bullet(s,{x,y:p.y},(x?Math.PI:0)+j*.17,hard?184+8*n:158+7*n,"plazma")
   if(hard||k===2||k===4)warning(s,p.x,p.y,110,95,"BURZA",hard?.9:1.2,.45)
  }
 }
 function draw(s,{dot,line,text,box}){
  const j=s.job
  if(j){
   if(j.m===1)line(j.x,j.y,j.x+275*Math.cos(j.angle),j.y+275*Math.sin(j.angle),"#ff5454",7)
   if(j.m===3)dot(j.points[0].x,j.points[0].y,164,"#67ffb5",3)
   if(j.car)text("🚗",j.car.x,j.car.y,36)
   j.points.forEach((v,i)=>{dot(v.x,v.y,34,i?"#1a2636":"#096955");dot(v.x,v.y,34,i?"#aaa":"#6cffde",3);text(v.tag,v.x,v.y+10,29)})
   const a=j.points[0]
   if(a&&D(s.p,a)>90){const d=Math.atan2(a.y-s.p.y,a.x-s.p.x);text("🎯",s.p.x+84*Math.cos(d),s.p.y+84*Math.sin(d)+7,22)}
  }
  if(s.idx===5&&s.wall){
   const w=s.corridor||48
   box(s.tunnel-w,44,2*w,415,"#5affc523")
   for(let x=14;x<800;x+=28)if(Math.abs(x-s.tunnel)>w)text("📄",x,s.wall+10,28)
   box(0,s.wall,s.tunnel-w,470-s.wall,"#ff4c4977");box(s.tunnel+w,s.wall,800,470-s.wall,"#ff4c4977")
  }
 }
 return {campus,orbit,draw,missions}
})()
